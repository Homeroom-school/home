// Proves a change works, the same way on a laptop and in CI: `npm run ship-check`.
// Stops at the first failure. Nothing is ever skipped: a missing tool is a failure.
import { execFileSync, spawnSync } from 'node:child_process'

const steps: Array<[name: string, command: string, ...args: string[]]> = [
  ['Lint', 'npm', 'run', 'lint'],
  ['Type check and build', 'npm', 'run', 'build'],
  ['Demo-mode tests', 'npm', 'test'],
  ['Local Supabase', '.claude/skills/verify-against-local-supabase/scripts/check-backend.sh', '--backend-only'],
  ['Database tests', 'npm', 'run', 'test:supabase'],
  ['AI function tests', 'npm', 'run', 'test:ai'],
  ['Browser tests', 'npm', 'run', 'test:browser'],
]

const git = (...args: string[]) => execFileSync('git', args, { encoding: 'utf8' }).trim()
const commit = git('rev-parse', '--short', 'HEAD')
const changes = git('status', '--porcelain') ? 'with uncommitted changes' : 'no uncommitted changes'

const results: string[] = []
let failed: string | null = null

for (const [name, command, ...args] of steps) {
  if (failed) {
    results.push(`| ${name} | not run |`)
    continue
  }
  process.stdout.write(`${name}... `)
  const started = Date.now()
  const { status, error, stdout, stderr } = spawnSync(command, args, { encoding: 'utf8', maxBuffer: 100 * 1024 * 1024 })
  const seconds = ((Date.now() - started) / 1000).toFixed(1)
  if (status === 0) {
    console.log(`passed in ${seconds}s`)
    results.push(`| ${name} | passed |`)
  } else {
    failed = name
    console.log(`FAILED after ${seconds}s\n`)
    console.log(stdout ?? '', stderr ?? '', error?.message ?? '')
    results.push(`| ${name} | **failed** |`)
  }
}

console.log(`
### Ship check: ${failed ? 'FAILED' : 'passed'}

Commit ${commit}, ${changes}

| Step | Result |
| --- | --- |
${results.join('\n')}`)

process.exitCode = failed ? 1 : 0
