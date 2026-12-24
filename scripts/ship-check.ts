/**
 * Proves a change works, the same way on a laptop and in CI: `npm run ship-check`.
 * Stops at the first failure. Nothing is ever skipped: a missing tool is a failure.
 *
 * @module
 */
import { execFileSync, spawnSync } from "node:child_process";

/** One check, run as its own process from the project root. */
type Step = { name: string; command: string; args: string[] };
/** How a step ended. A step with no outcome was never run. */
type Outcome = { kind: "passed" } | { kind: "failed"; output: string };

/** A step that runs an npm command, such as `npm run lint`. */
const npm = (name: string, ...args: string[]): Step => ({
  name,
  command: "npm",
  args,
});

/** Fastest first, so a typo fails in seconds. */
const steps: Step[] = [
  npm("Lint", "run", "lint"),
  npm("Type check and build", "run", "build"),
  npm("Demo-mode tests", "test"),
  {
    name: "Local Supabase",
    command:
      ".claude/skills/verify-against-local-supabase/scripts/check-backend.sh",
    args: ["--backend-only"],
  },
  npm("Database tests", "run", "test:supabase"),
  npm("AI function tests", "run", "test:ai"),
  npm("Browser tests", "run", "test:browser"),
];

/**
 * Runs a step and waits for it to finish.
 *
 * @returns On failure, everything the step printed, plus the reason if it
 * couldn't start or was killed.
 */
function run({ command, args }: Step): Outcome {
  const { status, signal, error, stdout, stderr } = spawnSync(command, args, {
    encoding: "utf8",
    maxBuffer: 100 * 1024 * 1024,
  });
  if (status === 0) return { kind: "passed" };
  // A command that can't start has no output, only an error.
  const reason = error?.message ?? (signal && `Stopped by ${signal}`);
  return {
    kind: "failed",
    output: [stdout, stderr, reason].filter(Boolean).join("\n"),
  };
}

/** Runs a git command and returns what it printed. */
const git = (...args: string[]) =>
  execFileSync("git", args, { encoding: "utf8" }).trim();
const commit = git("rev-parse", "--short", "HEAD");
const changes = git("status", "--porcelain")
  ? "with uncommitted changes"
  : "no uncommitted changes";

const outcomes = new Map<Step, Outcome>();

for (const step of steps) {
  process.stdout.write(`${step.name}... `);
  const started = Date.now();
  const outcome = run(step);
  const seconds = ((Date.now() - started) / 1000).toFixed(1);
  outcomes.set(step, outcome);
  if (outcome.kind === "failed") {
    console.log(`FAILED after ${seconds}s\n\n${outcome.output}`);
    break;
  }
  console.log(`passed in ${seconds}s`);
}

const passed = steps.every((step) => outcomes.get(step)?.kind === "passed");
const rows = steps.map(
  (step) => `| ${step.name} | ${outcomes.get(step)?.kind ?? "not run"} |`,
);

console.log(`
### Ship check: ${passed ? "passed" : "FAILED"}

Commit ${commit}, ${changes}

| Step | Result |
| --- | --- |
${rows.join("\n")}`);

process.exitCode = passed ? 0 : 1;
