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

---

## Friday update (measured 2026-12-11)

Sources: GitHub REST API (`gh api repos/jimmygla/artbeat/...`, Actions runs and PRs, read 2026-12-11), public API `artbeat-server.onrender.com` (`/health`, `/exhibitions`, `/venues`, read 2026-12-11, 200 OK), the 04:15 UTC 11 Dec refresh log, `company/coverage.md` and `company/master-list-tracking.md`. Telemetry is **not reachable from this session** (no `DATABASE_URL`). `artbeat-api.onrender.com` and `*.pages.dev` are blocked by the egress proxy: **not reachable**, not retried.

| Target | Goal | This week (Fri 11 Dec) | Last week (Mon 7 Dec, above) | Trend | Source |
|---|---|---|---|---|---|
| T1 Web app live, PWA, shareable | live by 14 Dec | Not confirmed live: `pages.dev` not reachable from here. Merged this week: R34 (#44, Discover opens on what's on) and the CI fix (#45). R3b (Cloudflare connect) is still a CEO step as of the last report; no newer evidence | PWA, share, reminders merged; not live | flat (live status unknown) | PR list, git |
| T2 Weekly active users | >= 100 | not reachable from this session | not reachable | n/a | none |
| T3 Week-2 return | >= 25% | not reachable; no retention metric yet (R13) | not reachable | n/a | none |
| T4 Coverage, top 40 venues | >= 80% | **Official baseline: 25/49 = 51%** (`coverage.md`, 4 Dec; the 9 Dec refresh re-counted ArtBeat only). **Indicative, not a re-count: 27/49 = 55%** (numerator from today's API, denominator carried from 4 Dec, venue sites not re-checked) | 25/49 = 51% | up, unverified (+2 shows at Brera) | `coverage.md`, API 11 Dec |
| T5 Nightly refresh | >= 6 of 7 nights | 7 of 7 nights green, 5 to 11 Dec (see note) | 6 of 7 (30 Nov to 6 Dec) | up | Actions: `refresh-data.yml` |
| T5 Expired shows | 0 | 0 of 86 (`endsOn` before 11 Dec) | 0 of 82 | flat | `GET /api/cities/milan/exhibitions` |
| Uptime (supports T5) | no target | 1 failed run in the window: 11 Dec 11:00 UTC `/health + /ready` check; the next run (11:30) passed. Cause not investigated (logs not read) | no failure seen | new, watch | Actions: `uptime.yml` |

**T5 note.** Refresh runs (all success): 5 Dec 13:17, 6 Dec 13:25, 7 Dec 15:11, 8 Dec 15:28, 9 Dec 17:53, 10 Dec 19:38 (all `schedule`) and 11 Dec 04:15 (`workflow_dispatch`, started by the CEO account; not a scheduled run). The 4 Dec 05:10 run falls just outside the 7 days. The schedule still fires late and drifting (13:17 to 19:38 UTC, not 04:15) until the scheduler Worker (R19) exists. Strictly, 6 of 7 nights were scheduled runs. `uptime.yml` shows about 33 manual-dispatch runs on 10 to 11 Dec at 30-minute spacing, plus scheduled runs only every 8 to 12 hours, so the scheduler is not firing every 30 minutes either.

**T4 note (R7a and R7b merged 10 Dec, 19:24 and 19:49 UTC).**
- Brera: R7a works. The 11 Dec refresh log shows `pinacotecabrera` 3 events, `palazzocitterio` 3 and `bibliotecabraidense` 1. The API now lists Brera with 3 temporary shows (was 1 on 9 Dec; on-site count 3 on 4 Dec), Citterio 3 temporary, Braidense 2 temporary. Brera's gap closes from 2 to 0.
- Ambrosiana: R7b does not deliver yet. The `ambrosiana` source returned **0 events** in the 11 Dec run, and no Ambrosiana venue exists in the API (60 venues). On-site count was 2 on 4 Dec (not re-checked). The cause is unknown (selector, page change, or a block); needs the data-editor.
- Not re-counted: the venue side (denominator 49) is the 4 Dec reading and every venue site is blocked from this sandbox. The 55% is therefore indicative. To reach 80% (40 of 49) about 13 more matched shows are still needed: Ambrosiana 2, Scala 3, ADI 4, Rovati 4 (R7c, R7d and R7e are not merged).
- Master list (`master-list-tracking.md`, 4 Dec): 37 of 377 unique places in ArtBeat, 339 planned, 1 blocked. Not re-counted since R7a and R7b (neither adds a master-list venue); the file's totals are stale only if R21 to R23 have landed, which I did not check.

**Merged this week (10 Dec, all by the CEO):** #41 R7a, #40 R7b, #43 sprint plan w50, #42 w50 visible-work plan, #38 master-list base (R20 to R33), #39 R7g civic sources, #37 R7f artaround verdict, #44 R34 Discover, #45 CI never cancels main runs. Nine merged, which clears the open-PR backlog flagged on Monday.

Other: `/health` returns 200, live commit `151ec9b` (unchanged since Monday; `main` is `cd46242`). That is expected for scraper and client PRs, but any server change from #44 or #45 is not deployed. 86 shows (71 temporary, 15 permanent), 60 venues, 25 venues with at least one show, 51 shows lack `artForms`. Last week's 22 lacking `artForms` came from 82 shows: the gap is up, cause not checked.

**What moved:** nine PRs merged; Brera and Citterio coverage up through R7a; refresh 7 of 7; shows 82 to 86.
**What didn't:** T2 and T3 still unmeasurable (no telemetry access, no R13); T1 live status unconfirmed; Ambrosiana still has no shows; the scheduler still drifts.
**What I'd change:** (1) data-editor to debug the `ambrosiana` source (0 events) before R7c; (2) the CEO to set up the R19 scheduler Worker and confirm R3b before the 14 Dec M1 date; (3) re-count T4 from a networked machine (R43) so the 55% stops being indicative; (4) look at the 11:00 uptime failure and the 51 shows without `artForms`.
