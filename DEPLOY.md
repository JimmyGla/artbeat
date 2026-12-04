# Deploying ArtBeat

Current, verified-where-possible checklist. The long-form walkthrough in
[docs/deployment-walkthrough.md](docs/deployment-walkthrough.md) covers platform
signup in more detail; this file is the accurate short path and takes
precedence where the two disagree.

Steps marked **[you]** need an account, a payment method, or a browser
session, so they can't be automated.

---

## What is already prepared

| Piece | State |
|---|---|
| `.github/workflows/ci.yml` | On push/PR: typecheck, ESLint, tests, production dependency audit, client build. Also builds the API image and boots it (see below). |
| Render auto-deploy | After CI passes on `main`, Render builds, runs `prisma migrate deploy`, and switches over once `/health` answers. Needs the two settings in section 2. |
| `.github/workflows/uptime.yml` | Every 30 min: `/health` and `/ready`. Fails (and emails you) when either is down; also keeps the free Supabase project from pausing. Started on time by `ops/scheduler` (section 6); GitHub's own schedule is the fallback. |
| `.github/workflows/refresh-data.yml` | Nightly scrape → repair → audit. Needs `DATABASE_URL` secret. |
| `ops/scheduler` | Cloudflare Worker that starts `uptime` and `refresh-data` on time, since GitHub's own schedule runs them hours late. Needs the one-time setup in section 6. |
| `server/Dockerfile` | Multi-stage, non-root, API-only. CI builds it and smoke-tests `/health`, `/ready` and the Prisma CLI on every PR. |
| `server/.dockerignore` | Excludes `scripts/`, `logs/`, `.env`. |
| `docker-compose.yml` | Local Postgres + PostGIS and the API image. Reads `server/.env`; migrate and seed from the host (see the file's header). |
| `GET /health` | Liveness. No DB access, safe for restart probes. Reports the deployed `commit`. |
| `GET /ready` | Readiness. Verifies Postgres. Verified against live Supabase. |
| `npm test` | Server: parsers, filters, opening hours, and the app's health/ready/404/CORS behaviour. Client: reminders, telemetry. |

Playwright was moved to `devDependencies` — the API never imports it, and it
was pulling ~15MB plus a Chromium download into the production image.

---

## 1 · Database

Already on Supabase. The only trap is the connection string:

- Use the **pooler** host, **Session mode**, port **5432**.
- The direct host `db.<ref>.supabase.co` is **IPv6-only**; an IPv4 address is a
  paid add-on. CI runners and most container hosts can't reach it.
- Username must include the project ref: `postgres.<project-ref>`.

---

## 2 · Deploy the API **[you, once]**

The API runs on Render (`artbeat-server`, native Node runtime, root dir
`server`). Render deploys `main` itself, but only after GitHub CI passes. Its
build command ends with `npx prisma migrate deploy`, so migrations run before
the new code goes live, and the old instance keeps serving if the build or
the health check fails.

Build command (set in the dashboard):
`npm ci && npm run build && npx prisma generate && npx prisma migrate deploy`.
Start command: `node dist/index.js`. The `Dockerfile` is checked in CI but not
used by Render.

**On Render** (service → Settings / Environment):

1. **Auto-Deploy: On, trigger "After CI Checks Pass".** "On Commit" would ship
   code even when CI fails.
2. **Health Check Path:** `/health`. Not `/ready`: a database blip would
   restart-loop the service.
3. **Environment:**
   ```
   DATABASE_URL              = <supabase pooler URI, session mode>
   CLIENT_URL                = <your web origin, for CORS>
   SUPABASE_URL              = https://<project-ref>.supabase.co
   SUPABASE_SERVICE_ROLE_KEY = <service-role key>
   ADMIN_SECRET              = <openssl rand -hex 32>
   NODE_ENV                  = production
   ```
   `PORT` and `RENDER_GIT_COMMIT` are set by Render.

**On GitHub** (repo → Settings → Secrets and variables → Actions):

| Kind | Name | Value |
|---|---|---|
| Secret | `DATABASE_URL` | Same pooler URI. Used only by the nightly refresh. |

Every merge to `main` then deploys itself once CI is green.

- **Rollback:** Render dashboard → Deploys → pick an earlier one → Rollback.
  Migrations aren't rolled back, which is why they must stay compatible with
  the previous release (CLAUDE.md).
- **Verify by hand:** `curl https://<host>/health` shows the live `commit`;
  `curl https://<host>/ready` → `{"status":"ready","database":"up"}`.

CORS already allows `capacitor://localhost` and `https://localhost`, so the
native app works without extra configuration. Set `CLIENT_URL` for the web
build's origin.

---

## 2b · Deploy the web app (Cloudflare Pages) **[you, once]**

Free, and like the API it deploys itself from `main` — nothing is uploaded
from a laptop.

1. Cloudflare dashboard → **Workers & Pages → Create → Pages → Connect to
   Git** → pick this repo. Project name `artbeat` (gives
   `https://artbeat.pages.dev`; if the name is taken, use the URL you get
   everywhere below).
2. **Build settings:**
   ```
   Production branch      = main
   Framework preset       = None
   Root directory         = client
   Build command          = npm run build
   Build output directory = dist
   ```
3. **Environment variables** (Production):
   ```
   NODE_VERSION           = 20
   VITE_API_URL           = https://artbeat-server.onrender.com
   VITE_SUPABASE_URL      = https://<project-ref>.supabase.co
   VITE_SUPABASE_ANON_KEY = <anon key — never the service-role key>
   VITE_SHARE_BASE_URL    = https://artbeat.pages.dev
   ```
   They are baked in at build time: after changing one, **Retry deployment**.
4. **Save and Deploy.** Optional: Settings → Builds → **Build watch paths**,
   include `client/*`, so scraper and server changes don't rebuild the site.
5. **Render** → `artbeat-server` → Environment →
   `CLIENT_URL = https://artbeat.pages.dev` (comma-separate to add a custom
   domain later). Without it every API call from the site fails CORS.
6. **Supabase** → Authentication → URL Configuration: Site URL
   `https://artbeat.pages.dev`, and add
   `https://artbeat.pages.dev/auth/callback` to Redirect URLs, or sign-in
   returns to localhost.

What the repo already does for this: `client/public/_redirects` sends every
path to `index.html` (so `/exhibition/123` opens directly), and
`vite.config.ts` uses absolute asset paths when `CF_PAGES` is set. Native
builds are unchanged.

Branch previews (`<hash>.artbeat.pages.dev`) build too, but their API calls
fail CORS — only the production URL is in `CLIENT_URL`.

**Share-link previews (R8).** `client/functions/` holds two Cloudflare Pages
Functions, `/e/:id` and `/v/:id`. They fetch the show or venue from the
public API (no key) and put its title, dates · venue and image into the
Open Graph tags of `index.html`, so a link pasted into WhatsApp or Telegram
previews properly. Pages finds `functions/` in the root directory (`client`)
and deploys it with the site — no setting to change. They read
`VITE_API_URL` from the same environment variables at runtime (falling back
to `https://artbeat-server.onrender.com`). Only those two paths run a
function; everything else stays static. Free plan: 100,000 function
requests/day. If the API is asleep the page still loads at once with the
generic tags (lookup gives up after 3 s for crawlers, 1 s for people).
Try it locally: `npm run build` then `npx wrangler pages dev dist` in
`client/`, and `curl -A WhatsApp http://127.0.0.1:8788/e/<id>`.

**Verify:** open `https://artbeat.pages.dev/discover` directly (not via the
home page) — shows load. The first load after ~15 min idle can take ~50 s
while the free Render instance wakes up.

---

## 3 · Point the app at production

In `client/.env`:

```
VITE_PROD_API_URL=https://<your-api-host>
```

Then `npm run build:mobile`. This value is **inlined at build time** — changing
it means rebuilding, and an app built against the LAN IP will keep trying
`192.168.x.x` forever.

---

## 4 · Before shipping to the App Store

Two things added for local development must be reconsidered:

**Remove the ATS exception.** `client/ios/App/App/Info.plist` contains
`NSAppTransportSecurity → NSAllowsLocalNetworking`, which permits plain HTTP to
LAN addresses. It was needed to reach the dev server at `192.168.1.18:3001`.
Once `VITE_PROD_API_URL` is HTTPS, delete the key — it is not needed and
reviewers may ask about it.

**Rotate the Supabase keys.** The anon key ships inside the bundle, which is
fine by design. The *service-role* key must never appear in the client, and the
one in `server/.env` was pasted into a chat transcript during development —
rotate it under **Settings → API**.

---

## 5 · Turn on the scheduled refresh **[you]**

Uses the same `DATABASE_URL` repository secret as the deploy (section 2). The
workflow fails fast with a clear message if it's missing rather than
half-running.

Then trigger it manually once (**Actions → Refresh data → Run workflow**) to
confirm before trusting the 04:15 UTC schedule. Logs upload as an artifact even
on failure.

---

## 6 · Make the schedules run on time (Cloudflare Worker) **[you, once]**

GitHub's `schedule:` is best-effort. For this repo it ran `uptime.yml` about
every 6 hours instead of every 30 minutes, and started `refresh-data.yml`
around 13:00–15:30 UTC instead of 04:15. `ops/scheduler` is a small Cloudflare
Worker whose cron triggers fire on time and start both workflows through
`workflow_dispatch`, which GitHub runs straight away. The free Workers plan
covers it. The workflows keep their own schedule as a fallback, and
`refresh-data` skips a fallback run when one already succeeded in the last
20 hours.

1. **GitHub token.** GitHub → Settings → Developer settings → Fine-grained
   tokens → Generate. Repository access: only `JimmyGla/artbeat`. Permissions:
   **Actions: Read and write** (Metadata: read is added automatically).
   Expiry: up to a year; put the date in your calendar. Alert emails for
   dispatched runs go to this token's owner, so create it on your own account.
2. **Connect the Worker.** Cloudflare dashboard → Workers & Pages → Create →
   Import a repository → `JimmyGla/artbeat`. Root directory: `ops/scheduler`.
   Build command: none. Deploy command: `npx wrangler deploy`. Production
   branch: `main`. Like the API, it then redeploys only from merges to `main`.
3. **Secret.** The Worker → Settings → Variables and Secrets → Add → type
   *Secret*, name `GITHUB_TOKEN`, value: the token from step 1.

**Verify:** the Worker's Settings → Trigger events lists both crons. Within
30 minutes, **Actions → Uptime** shows a run whose event is
`workflow_dispatch`, and from then on one every 30 minutes. The next morning,
**Refresh data** has a `workflow_dispatch` run starting at about 04:15 UTC, and
the late scheduled run says "Skipped: data was already refreshed".

**If it breaks** (an expired token, say), the Worker's cron runs show as
failed in its logs, and both workflows fall back to GitHub's late schedule.
Nothing else stops.

---

## Known gaps

- **The image is only checked in CI.** The smoke test boots it without a
  database, so it proves Prisma's engine loads and the CLI is present, not that
  migrations apply. Run `/ready` against a real database after the first deploy.
- **ESLint warnings are allowed.** Errors fail CI; six `no-explicit-any`
  warnings remain in the server and are reported, not enforced.
- **Two of five scrape sources are degraded** (`triennale` 0 links, `mudec`
  20 links → 1 event). Run `npm run db:audit` after deploying to see current
  coverage.
