# Metrics 2026-w50 (measured 2026-12-07)

Measured from the planning sandbox with public endpoints, the GitHub REST API and read-only Render/Supabase views. No `.env`, so telemetry is not reachable.

| Target | Goal | This week | Last week (w49) | Source |
|---|---|---|---|---|
| T1 Web app live, PWA, shareable | live by 14 Dec | PWA (R4), share links (R8) and web reminders (R10) merged. Live site not confirmed: `artbeat.pages.dev` is blocked from this sandbox (403 from the egress proxy), and R3b (Cloudflare connect) is still a CEO step | config merged, not live | git log, PR list |
| T2 Weekly active users | ≥ 100 | not reachable (telemetry needs DATABASE_URL) | not reachable | none |
| T3 Week-2 return | ≥ 25% | not reachable; no retention metric yet (R13) | not reachable | none |
| T4 Coverage, top 40 venues | ≥ 80% | 25/49 = 51% baseline (coverage.md, 2026-12-04) | unknown | `company/coverage.md` |
| T5 Nightly refresh | ≥ 6 of 7 nights | 6 scheduled runs in the last 7 days, all green (30 Nov, 1, 3, 4, 5, 6 Dec); no run on 2 Dec | last 5 green | Actions history |
| T5 Expired shows | 0 | 0 of 82 | 0 of 79 | `GET /api/cities/milan/exhibitions` |

Other: API `/health` 200 and `/ready` database up. Live commit `151ec9b` (Render deploy "live"). `main` is `03bacef`; the difference touches only CI, client, ops and docs files, so no server redeploy was needed. 82 shows, 59 venues; 22 shows lack `artForms`. Supabase project ACTIVE_HEALTHY. Security advisors: no new findings; the PostGIS `spatial_ref_sys` table has no RLS (owned by the extension, low risk) and leaked-password protection is off (auth is not used by the web launch).

Watch: refresh ran at 03:46, 05:10, 13:17 and 13:25 UTC, not 04:15, until the scheduler Worker (R19) is set up by the CEO (`DEPLOY.md` §6). Seven agent PRs are open (limit is 3 code PRs; 2 are code: #40, #41).
