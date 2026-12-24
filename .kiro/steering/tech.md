---
inclusion: always
---

# Local setup and debugging

Run everything from the project root. The README has the full walkthrough.

## First-time setup

Install [OrbStack](https://orbstack.dev/), Git, and Node.js 24 LTS (24.15 or newer).

```bash
git clone https://github.com/Homeroom-school/home.git
cd home
npm ci
open -a OrbStack
```

Once OrbStack is running, start the backend:

```bash
docker network create --opt com.docker.network.bridge.host_binding_ipv4=127.0.0.1 home-local
npx supabase@3.6.0 start --network-id home-local
cp -n .env.example .env.development.local
npx supabase@3.6.0 status
```

Set these in `.env.development.local`, using the publishable key that `status` printed:

```dotenv
VITE_SUPABASE_URL=http://127.0.0.1:54321
VITE_SUPABASE_ANON_KEY=<publishable key>
```

Seed the database and start the app:

```bash
npm run db:seed
npm run dev
```

Open http://localhost:5173 and sign in as `river@example.test` with password `Home-local-42!`.

## After pulling changes

With OrbStack running:

```bash
npm ci
npx supabase@3.6.0 start --network-id home-local
npx supabase@3.6.0 migration up
npm run dev
```

## Check your work

With local Supabase running, `npm run ship-check` runs every check that CI runs. Install its browser once with `npx playwright install chromium`.

## Debugging

Start with `.claude/skills/verify-against-local-supabase/scripts/check-backend.sh`. Every line should start with `ok:`.

| Problem | Fix |
| --- | --- |
| Sample students appear instead of the sign-in screen | The app is in demo mode. Check `.env.development.local`, then restart `npm run dev`. |
| Docker isn't responding or uses another engine | Run `orbctl start`, then `docker context use orbstack`. |
| Network `home-local` not found | Run the `docker network create` command above. |
| `ship-check` says migration files and the database differ | This branch has a new migration: run `npx supabase@3.6.0 migration up`. If the database has extra ones, another branch applied them; switch back to it or ask before resetting. |
| Ports are taken by the old Homeroom containers | Run `npx supabase@3.6.0 stop --project-id homeroom`. |
| A Supabase service is failing | Find it with `docker ps -a --filter 'name=_home$'`, then run `docker logs --tail 50 <container>`. |
| You need to inspect the data | Open Studio at http://127.0.0.1:54323. |

Don't run `supabase db reset` or `supabase stop --no-backup`, or delete Docker volumes. These erase your local data.
