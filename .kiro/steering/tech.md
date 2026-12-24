---
inclusion: always
---

# Technology stack and rules

## Committed stack

- **Frontend:** React 19 + TypeScript + Vite. No second frontend framework is introduced.
- **Backend:** Supabase (PostgreSQL, Auth, Edge Functions) and the Claude API.
- **Local containers:** OrbStack provides Docker. Supabase CLI 3.6.0 starts and stops the containers, so there is no compose file.
- **Tests:** Vitest, colocated as `*.test.ts` beside the code they test. `*.supabase.test.ts` files need local Supabase and are skipped by CI.
- **Lint:** Oxlint; treat warnings as failures. TypeScript checks run in `npm run build`.

## Local setup

Each developer has their own local database, test accounts, and keys. Run everything from the project root. The README has the full walkthrough.

The commands below have comments beside them. macOS Terminal doesn't ignore pasted comments by default, so run this first in each new tab, or add it to `~/.zshrc` to make it permanent:

```bash
setopt interactivecomments
```

### First time on a Mac

Install [OrbStack](https://orbstack.dev/), Git, and Node.js 24 LTS (24.15 or newer; 22.22.2 or newer on Node 22 also works). You also need access to the GitHub repository.

```bash
git clone https://github.com/Homeroom-school/home.git   # Download the code
cd home                                                 # Go to the project root
npm ci                                                  # Install the exact package versions
open -a OrbStack                                        # Start OrbStack, which provides Docker
```

Wait for OrbStack to finish starting, then set up the backend:

```bash
docker info --format '{{.OperatingSystem}}'             # Should print "OrbStack"
docker network create --opt com.docker.network.bridge.host_binding_ipv4=127.0.0.1 home-local   # Create the network once; keeps ports on this Mac only
npx supabase@3.6.0 start --network-id home-local        # Start Supabase; first run downloads images and applies migrations
cp -n .env.example .env.development.local               # Create your settings file without overwriting one
npx supabase@3.6.0 status                               # Print your local URLs and keys
```

Set these in `.env.development.local`. Without them the app silently runs in demo mode.

```dotenv
VITE_SUPABASE_URL=http://127.0.0.1:54321
VITE_SUPABASE_ANON_KEY=<publishable key from the status command>
```

Then start the app:

```bash
npm run db:seed   # Add the sample families
npm run dev       # Start the app
```

Open http://localhost:5173 and sign in as `river@example.test` with password `Home-local-42!`.

### Catching up after time away

```bash
open -a OrbStack   # Start OrbStack; wait for it to finish
```

```bash
git switch main                                    # Go to the main branch
git pull --ff-only                                 # Get the latest code
npm ci                                             # Install any changed packages
npx supabase@3.6.0 start --network-id home-local   # Start Supabase
npx supabase@3.6.0 migration up                    # Apply new database migrations
npm run dev                                        # Start the app
```

Your local accounts and data are still there. For what changed, read the merged pull requests and `.kiro/specs/`.

If your setup dates from when the project was called Homeroom, run these once after `npm ci`, before starting Supabase. The new database starts empty, so also run `npm run db:seed` before `npm run dev`.

```bash
npx supabase@3.6.0 stop --project-id homeroom   # Stop the old containers; keeps their data
docker network create --opt com.docker.network.bridge.host_binding_ipv4=127.0.0.1 home-local   # Create the new network
```

## Commands

### App

```bash
npm run dev                  # Start the app against local Supabase
npm run dev -- --mode demo   # Browser-only sample data, no OrbStack needed
npm run lint                 # Lint
npm test                     # Demo-mode tests
npm run build                # Type check and production build
npm run test:supabase        # Tests that need local Supabase
npm run db:seed              # Add or refill the sample families
```

### OrbStack and Docker

```bash
open -a OrbStack                                    # Start OrbStack from the Mac app
orbctl start                                        # Start OrbStack from Terminal
orbctl status                                       # Check whether OrbStack is running
docker context use orbstack                         # Point Docker at OrbStack
docker ps --filter 'name=_home$'                    # List Home containers
docker logs --tail 50 supabase_auth_home            # Read one container's recent logs
docker exec -it supabase_db_home psql -U postgres   # Open the database; \q to quit
orbctl stop                                         # Stop OrbStack and everything in it
```

### Supabase

```bash
npx supabase@3.6.0 start --network-id home-local   # Start; always pass the network
npx supabase@3.6.0 status                          # Show URLs and keys; keep output private
npx supabase@3.6.0 migration up                    # Apply new migrations
npx supabase@3.6.0 stop                            # Stop and keep local data
```

Never run `supabase db reset`, `supabase stop --no-backup`, or delete Docker volumes unless you mean to erase your local data.

### Local addresses

| Service | URL |
| --- | --- |
| App | http://localhost:5173 |
| Supabase API | http://127.0.0.1:54321 |
| Studio (database browser) | http://127.0.0.1:54323 |
| Test email inbox | http://127.0.0.1:54324 |

## Hard rules

- **Auth model:** exactly one Supabase Auth user per family (the parent). Students are rows owned by that parent, not separate logins. Any change to this rule goes through privacy.md's COPPA checklist first.
- **Database:** row-level security is enabled on every public table in the same migration that creates it, with policies granting access only to the owning parent. Migrations are timestamped and forward-only; never edit an applied migration.
- **AI access:** all Claude/Anthropic API calls happen server-side in Supabase Edge Functions (Deno), never from the browser. The browser only talks to Supabase.
- **Secrets:** `ANTHROPIC_API_KEY`, service-role keys, and database passwords live only in Edge Function secrets/environment variables. They must never appear in code, logs, or anything prefixed `VITE_` — that prefix is visible in the browser.
- **Data layer:** the frontend talks to a single `Api` interface defined in `src/lib/types.ts`, implemented by `src/lib/api.supabase.ts` and `src/lib/api.demo.ts`. New backend capabilities extend that interface **and both implementations**, keeping demo mode a first-class path rather than an afterthought.

## Styling (open decision)

Styling is **not** a committed long-term choice. Today the app uses utility classes plus CSS design tokens in `src/index.css` (a Tailwind toolchain is present in devDependencies to support this). The desired direction is a warm, sketchbook/sketch-layout aesthetic — calm, hand-drawn feeling, generous whitespace, quiet copy, friendly to children and parents — inspired by the feel of https://www.whichai.dev/with-design-skill/gpt-6.3-astra/3. Deciding to keep, replace, or extend the current approach is a spec-driven change, never an incidental refactor.
