# Home

A homeschool tracker: students see what to do and where to do it, parents check and verify the work, and an AI assistant helps new homeschooling parents build a plan.

## Set up Home on a Mac

Follow these steps to run the same local stack we tested on December 12, 2026. You’ll have a fresh database on your Mac. Each developer creates their own test accounts and uses their own local keys.

OrbStack provides Docker on macOS. The Supabase CLI uses it to run PostgreSQL, authentication, the API and supporting services. Vite serves the React app on your Mac. You can skip Docker Desktop and you don’t need a hosted Supabase account.

### 1. Get the code and start OrbStack

Install [OrbStack](https://orbstack.dev/), [Node.js 24 LTS](https://nodejs.org/) (24.15 or newer; 22.22.2 or newer on Node 22 also works) and Git. Make sure your GitHub account has access to the repository. For a fresh checkout, run the following in Terminal.

```bash
git clone https://github.com/Homeroom-school/home.git
cd home
```

If you already have the project, open its folder in Terminal and run `git pull --ff-only` on `main`. Run all remaining commands from that folder.

```bash
open -a OrbStack
npm ci
npx --yes supabase@3.6.0 --version
```

Wait for OrbStack to finish starting, then check which engine Docker is using.

```bash
docker info --format '{{.OperatingSystem}}'
```

Docker should report `OrbStack`. If another engine is active, run `docker context use orbstack` and check again. The repository already contains `supabase/config.jsonc`, so skip `supabase init`.

### 2. Start and check the backend

If you set this up when the project was called Homeroom, stop the old containers first, because both use the same ports. Your new database starts empty. The old accounts and students stay in the `supabase_db_homeroom` Docker volume. Skip this on a new Mac.

```bash
npx supabase@3.6.0 stop --project-id homeroom
```

Create a Docker network once so published ports bind to this Mac even when OrbStack allows LAN access. Use the network flag on every start.

```bash
docker network create --opt com.docker.network.bridge.host_binding_ipv4=127.0.0.1 home-local
npx supabase@3.6.0 start --network-id home-local
docker ps --filter 'name=_home$' --format 'table {{.Names}}\t{{.Status}}\t{{.Ports}}'
npx supabase@3.6.0 migration list
```

The first start downloads the images and can take several minutes. Check for ports published on `127.0.0.1`, running containers and matching local and remote migration versions. Version `20261113000000` creates the family tables and row-level security policies. Version `20261113000100` adds the parent PIN table and functions. Version `20261223000000` adds the function that saves assignment edits. After pulling new migrations, run `npx supabase@3.6.0 migration up` and check the list again. Both commands default to the local database in CLI 3.6.0.

### 3. Point Vite at the local API

Create the local settings file without overwriting existing settings, then display your local keys.

```bash
cp -n .env.example .env.development.local
npx supabase@3.6.0 status
```

Open `.env.development.local` in your editor and set these two values. Replace the placeholder with the publishable key printed above.

```dotenv
VITE_SUPABASE_URL=http://127.0.0.1:54321
VITE_SUPABASE_ANON_KEY=<paste the local publishable key here>
```

The existing variable name says `ANON_KEY`, but the browser client accepts the publishable key. Keep the file untracked. Anything prefixed with `VITE_` is visible in the browser. Never put a secret key, service role key, database password or Anthropic key there. Keep the full CLI output private.

### 4. Test a family account

Run `npm run dev` and open the URL Vite prints (normally http://localhost:5173). Restart Vite after changing environment files.

1. Select **Create an account** with a test email and a unique password of at least eight characters. Local email confirmation is disabled.
2. Set a four-digit parent PIN, add a student and reload. Sign out and back in to check that the student persists.
3. In [local Studio](http://127.0.0.1:54323), check Authentication for the account and Table Editor for the student in `public.students`. A second family should see an empty list in Home. Studio has administrative access and can see both families.

The [local inbox](http://127.0.0.1:54324) captures test email. The AI assistant requires a separate server-side Anthropic key and sends prompts to an external service. Leave it unconfigured for local-only work.

If you see sample students instead of the sign-in screen, check the two settings above and restart Vite. A student you created appearing in Studio confirms the app is using your local database.

### Optional sample families for local development

With local Supabase running and migrations applied, run `npm run db:seed` from the project folder. Run `npm ci` first if you just pulled the updated dependencies. The script reads the local admin key from the Supabase CLI and only connects to `http://127.0.0.1:54321`.

Sign in as `river@example.test` or `forest@example.test` with the shared test password `Home-local-42!`. Use these credentials only on your Mac. Each family should see its own two students, six assignments and two resource links. Use separate browser profiles to compare both families at once.

Faker generates repeatable names and IDs. Due dates are relative to the day each assignment is created. Rerunning fills in missing sample records, including deleted ones, and preserves existing edits, dates and passwords. The script stops if either email belongs to an unrelated account. Seeding is manual and never runs during normal startup.

### Before opening a pull request

With local Supabase running, install the test browser once, then run the full check from the project root:

```bash
npx playwright install chromium
npm run ship-check
```

It stops at the first failure and ends with a summary to paste into the pull request. CI runs the same command. To run one part on its own:

| Command | What it covers | Needs local Supabase |
| --- | --- | --- |
| `npm run lint` | Code style | No |
| `npm run build` | TypeScript checks and the production bundle in `dist/` | No |
| `npm test` | Demo mode | No |
| `npm run test:supabase` | Family isolation, PIN lockout, editing | Yes |
| `npm run test:ai` | The AI function, with a fake model. No API key or cost. | Yes |
| `npm run test:browser` | The main parent and student flow in Chromium | Yes |

These tests create throwaway accounts and delete them afterwards, leaving seeded families and your own accounts alone. If a browser test fails, its screenshot and trace are in `test-results/`.

To inspect that bundle locally, run `npm run preview`. Vite skips `.env.development.local` during production builds, so expect demo mode if that file is your only source of Supabase settings. To test against your local database, use `npm run dev`.

## Stop and restart Home on a Mac

On a new Mac, complete [first-time setup](#set-up-home-on-a-mac) first. For daily use, open Terminal in the Home folder containing `package.json` and `supabase/`. Your test accounts and students stay on your Mac. Each developer has a separate database.

### Shut down

Stop after any step. To close just the website, do step 1. To free up Home’s database resources too, continue through step 2.

1. **Stop the website (Vite).** In the Terminal tab running `npm run dev`, press **Control+C** once. Wait for the shell prompt. If Vite is already stopped, skip this step. Closing the browser alone leaves Vite running.
2. **Stop local Supabase.** Leave OrbStack running while you run the following commands. Wait for the stop command to finish. The list should contain no Home containers.

   ```sh
   npx supabase@3.6.0 stop
   docker ps --filter 'name=_home$'
   ```

   The normal stop preserves local data. Avoid `stop --no-backup`, `supabase db reset` and deleting Docker volumes. These can erase local accounts and student records.
3. **Optional — stop OrbStack.** Run `docker ps` and `orbctl list` to check for other containers and Linux machines. Leave OrbStack running if anything else needs it. Otherwise run the following and confirm OrbStack is stopped.

   ```sh
   orbctl stop
   orbctl status
   ```

### Start again

If you stopped only Vite, jump to step 3.

1. **Start OrbStack** if needed. Wait until Docker responds and reports OrbStack.

   ```sh
   orbctl start
   docker info --format '{{.OperatingSystem}}'
   ```

2. **Start local Supabase** on the network created during setup. Wait for startup to finish and confirm [Studio](http://127.0.0.1:54323) opens.

   ```sh
   npx supabase@3.6.0 start --network-id home-local
   ```

   If Docker cannot find the network, run the network creation command in step 2 of first-time setup and retry. Keep terminal output private because it can include keys.
3. **Start the website** and leave this Terminal tab open.

   ```sh
   npm run dev
   ```

4. **Verify you're on local Supabase.** Run `.claude/skills/verify-against-local-supabase/scripts/check-backend.sh`. Every line should start with `ok:`. If it reports demo mode, follow its message and restart Vite. Then open the URL Vite prints (usually http://localhost:5173) and check for a student you created earlier.

### Demo mode without OrbStack or Supabase

Run `npm run dev -- --mode demo` for browser-only sample data and canned AI responses. This skips `.env.development.local`. Keep the two Supabase variables out of shared files like `.env.local` and your shell so demo mode stays disconnected. Press **Control+C** to stop.

## App screens

| Path | What it is |
| --- | --- |
| `/` | Student view: today's work, links out to each platform, "I finished this" |
| `/parent` | Parent overview: review queue (verify or send back), add and edit students |
| `/parent/assignments` | All assignments, filters, form to add or edit an assignment and its links |
| `/parent/assistant` | AI planning assistant; turns a plan into assignments |
| `/welcome` | Public welcome page. Not linked from the app yet, and its button is off |
| `/login` | Sign in / sign up (only used once Supabase is connected) |

## How it fits together

- **Accounts.** One Supabase Auth user per family (the parent). Students are rows owned by that parent, not separate logins.
- **Database** (`supabase/migrations`). `students`, `assignments`, `assignment_links`, `ai_conversations`, `ai_messages`. Every table has row-level security: a signed-in parent only sees their own family's rows.
- **Parent PIN** (`supabase/migrations/*_parent_pin.sql`, `src/components/ParentGate.tsx`). The parent portal asks for a 4-digit PIN, set the first time it is opened. It locks again on reload or when you go back to the student view. The PIN is hashed in the database and checked there; five wrong tries lock it for five minutes. Forgot it? Sign out, sign back in, and you can set a new one for 10 minutes. The PIN keeps students out of the parent screens; it is not a second login, so it does not stop someone using browser developer tools.
- **Assignment lifecycle.** `todo` -> `in_progress` -> `submitted` (student says it's done) -> `verified` or `needs_changes` (parent decides).
- **Data layer** (`src/lib/types.ts` -> `Api`). The UI talks to one interface with two implementations: `api.supabase.ts` and `api.demo.ts`.
- **AI assistant** (`supabase/functions/ai-assistant`). A Supabase Edge Function that calls the Claude API (`claude-opus-5-5`) with web search, streams the answer to the browser, and stores the conversation. A second mode returns the plan as structured JSON so it can be saved as assignments. The API key stays on the server. Each parent is limited to 40 questions a day (`AI_DAILY_MESSAGE_LIMIT` secret).
- **Design** (`src/index.css`). All colours are tokens at the top of that file, with light and dark themes that follow the system setting.

## Not built yet

- Reopening past assistant conversations (they are stored, but the screen only shows the current one).
- Password reset.

## Development methodology

Development is spec-driven. Product, technology, structure, curriculum-accuracy,
privacy, and workflow guidance live in `.kiro/steering/`; every feature or
bugfix gets a spec under `.kiro/specs/<feature>/` (`requirements.md`,
`design.md`, `tasks.md`) before implementation begins. Branch naming follows
AGENTS.md. What agents may do without asking, and the rule for merging, are in
`.kiro/steering/workflow.md`.
