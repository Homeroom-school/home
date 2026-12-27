#!/usr/bin/env bash
# Shows whether a pull request is ready to merge: the state of `verify`, review
# comments, and which files the account signed in to `gh` has marked as viewed.
# Reads only. It never merges or marks a file as viewed.
#
# Usage: review-status.sh <pull request number>
# Exit code: 0 if every line is "ok", 1 if any is "NO", 2 if it couldn't check.
set -euo pipefail

pr="${1:-}"
if ! [[ "$pr" =~ ^[0-9]+$ ]]; then
  echo "Usage: $0 <pull request number>" >&2
  exit 2
fi

# macOS ships bash 3.2, where a failed [[ ]] doesn't stop the script even with
# `set -e`. Every guard below calls this instead of relying on that.
give_up() {
  echo "Could not check pull request $pr: $1. Treat it as not reviewed." >&2
  exit 2
}

# Both lists can be longer than one page, so --paginate follows every page.
ask() {
  gh api graphql --paginate -F owner='{owner}' -F repo='{repo}' -F pr="$pr" -f query="$1" --jq "$2"
}

fields=state,headRefOid,changedFiles,mergeStateStatus,latestReviews
before=$(gh pr view "$pr" --json "$fields" --jq '[.state, .headRefOid, .changedFiles, .mergeStateStatus,
  ([.latestReviews[] | select(.state == "CHANGES_REQUESTED")] | length)] | join(" ")') || give_up "GitHub didn't answer"
read -r state commit total merge_state rejected <<<"$before"
if [[ -z "${rejected:-}" ]]; then give_up "GitHub's answer was incomplete"; fi

# A rerun that hasn't finished counts as not passed, even if an older run passed.
verify=$(gh api "repos/{owner}/{repo}/commits/$commit/check-runs?check_name=verify" \
  --jq '[.check_runs[] | select(.app.slug == "github-actions")]
    | if length == 0 then "missing"
      elif any(.status != "completed") then "still running"
      else sort_by(.started_at) | last | .conclusion end') || give_up "couldn't read verify"

threads=$(ask 'query($owner:String!,$repo:String!,$pr:Int!,$endCursor:String){
  repository(owner:$owner,name:$repo){pullRequest(number:$pr){
    reviewThreads(first:100,after:$endCursor){nodes{isResolved} pageInfo{hasNextPage endCursor}}}}}' \
  '.data.repository.pullRequest.reviewThreads.nodes[] | select(.isResolved | not) | "open"') || give_up "couldn't read comments"

files=$(ask 'query($owner:String!,$repo:String!,$pr:Int!,$endCursor:String){
  repository(owner:$owner,name:$repo){pullRequest(number:$pr){
    files(first:100,after:$endCursor){nodes{path viewerViewedState} pageInfo{hasNextPage endCursor}}}}}' \
  '.data.repository.pullRequest.files.nodes[] | "\(.viewerViewedState) \(.path)"') || give_up "couldn't read files"

listed=$(grep -c . <<<"$files" || true)
if [[ "$listed" != "$total" ]]; then give_up "GitHub listed $listed of $total files"; fi

# A push while this script was running would mix two versions of the change.
latest=$(gh pr view "$pr" --json headRefOid --jq .headRefOid) || give_up "GitHub didn't answer"
if [[ "$latest" != "$commit" ]]; then give_up "it changed during the check"; fi

ready=0
report() { # <ok|NO> <message>
  echo "$1: $2"
  if [[ "$1" == NO ]]; then ready=1; fi
}

echo "Pull request $pr, commit $commit"
if [[ "$state" == OPEN ]]; then report ok "open"; else report NO "$state, not open"; fi
if [[ "$verify" == success ]]; then report ok "verify passed"; else report NO "verify is $verify"; fi
if [[ "$merge_state" == BEHIND ]]; then report NO "behind the branch it merges into"; fi
if [[ "$merge_state" == DIRTY ]]; then report NO "conflicts with the branch it merges into"; fi

open=$(grep -c . <<<"$threads" || true)
if [[ "$open" == 0 ]]; then report ok "no unresolved comments"; else report NO "$open unresolved comments"; fi
if [[ "$rejected" != 0 ]]; then report NO "$rejected reviewers asked for changes"; fi

unviewed=$(grep -v '^VIEWED ' <<<"$files" || true)
if [[ -z "$unviewed" ]]; then
  report ok "all $total files viewed"
else
  report NO "$(grep -c . <<<"$unviewed") of $total files not viewed"
  sed -e 's/^UNVIEWED /  not viewed: /' -e 's/^DISMISSED /  changed since viewed: /' <<<"$unviewed"
fi
exit "$ready"
