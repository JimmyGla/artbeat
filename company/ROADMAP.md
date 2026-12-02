# Roadmap

Owned by `product-manager`. Each task fits one Claude Code session and says how
"done" is verified. `/build-task` picks the first `ready` task from the top.

Status: `ready` · `in-progress (PR link)` · `review (PR link)` · `blocked (why)` · `done (PR link)` · `ceo` (needs the CEO, not code)

> Re-planned 2026-11-30 (week 49) against `origin/main` and the live API.
> Strategy: **web app first, €0 budget** (`CHARTER.md`).

## Now — web launch blockers (M1 = 2026-12-14)

Order for week 2026-w49 is the order below. Verified 2026-11-30: `origin/main` = `14ab0eb` = live `/health.commit`; `/ready` ok. Public site liveness could not be checked from the planning sandbox (proxy blocks `artbeat.pages.dev`).

| ID | Task | Done when | Verified by | Status |
|---|---|---|---|---|
| R3b | **CEO:** one-time Cloudflare Pages "connect repo" following `DEPLOY.md` §2b, then set `CLIENT_URL` on Render to the pages.dev URL | the pages.dev URL loads the map with data on a phone | phone check; `curl -I` on the URL; no CORS errors | ceo (inbox #2) |
| R4 | Installable PWA: manifest, icons, service worker, saved list for Render cold starts | installable on Android Chrome and iOS Safari; map never blank on a cold API | Lighthouse PWA + client test + phone check | done (PR #24, merged 2026-11-30; phone check still pending) |
| R8 | Shareable links with previews. Routes `/exhibition/:id`, `/event/:id`, `/venue/:id` already exist; missing are per-page title/description/OG tags that WhatsApp/Telegram can read (the SPA serves one static `index.html`). Use a Cloudflare Pages Function (or equivalent, free) that injects OG tags for those routes | pasting a show link in WhatsApp/Telegram shows title, description, image | function unit test + manual paste on the live URL | review (PR #27; CEO merges) |
| R10 | Web reminders: check whether current local reminders work on the web; if not, fall back to "add to calendar" (.ics) | a user can get reminded of a closing show on web | client test + phone check | ready |
| R16 | Refresh `company/STATUS.md` (still lists R3 as next up) and run a post-deploy smoke check: pages.dev URL 200, `/privacy` 200, API CORS header for that origin | STATUS matches ROADMAP; smoke check passes | `/launch-check` from a session with network access | blocked (needs R3b) |
| R3 | Cloudflare Pages config, `DEPLOY.md` §2b, API CORS change | config merged | PR #22 merged | done (PR #22; the connect step is R3b) |
| R9 | Privacy page at `/privacy` + first-run diagnostics notice, matching what telemetry collects | page linked from the app | PR #21 merged (reviewed by `legal-privacy`) | done (PR #21) |
| R1 | Nightly refresh green on its schedule | 3 consecutive green scheduled runs | Actions history | done (#66, #68, #70; last 5 runs green, latest 29 Nov) |
| R2 | Render auto-deploy; `/health.commit` = `main` | commit matches | `curl /health` | done (2026-11-30: `14ab0eb` = `main` HEAD) |
| R5 | Hide shows past their end date | none with `endsOn < today` | server test + live check | done (2026-11-30 metrics: 0 expired of 79) |

## Next — content you can trust (M2 = 2026-12-21) and worth opening twice

R11 and R6 are the first agent tasks after R8/R10 this week if capacity allows; neither needs the CEO.

| ID | Task | Done when | Verified by | Status |
|---|---|---|---|---|
| R11 | Coverage list: the 40 most-visited Milan venues, each with its site, a source (or "none") and a robots/terms note. Check the unverified gaps: Gallerie d'Italia, PAC, Feltrinelli, Ambrosiana, Stelline | `company/coverage.md` exists; T4 baseline stated | review by `data-editor` | ready |
| R11b | Store `website` for the top 40 venues in `coverage.md`/venue data (all 55 are null today), then add a scheduled GitHub Action (public egress; the agent sandbox proxy 403s venue sites) that compares each venue's current-exhibitions page with ArtBeat and writes a T4 report. One PR: website data + workflow | `website` set for the 40; one workflow run posts "on site vs in ArtBeat" per venue and a T4 percentage | workflow run log + `company/coverage.md` refreshed from it, reviewed by `data-editor` | ready (website list may need CEO confirmation of the 40) |
| R6 | Per-source scrape report: rows found / upserted / failed per source, printed by `refresh.sh`. Also print per-source `sourceName` counts and a description-quality line (missing description, description echoes title) so T5 and quality checks work without DB secrets | each nightly run shows per-source counts plus description-quality counts | workflow log | ready |
| R17 | Count permanent collection entries separately from temporary shows in `/data-health` and `auditData`, so T4 isn't padded | report prints temporary vs permanent per venue | server test | ready |
| R18 | `auditData` alerts: venues with zero current shows (2026-12-02: six, Cinema Anteo, Deodato Arte, Galleria Crédit Agricole, GióMARCONI, Gruppo Gattinoni, Rotonda della Besana) and share of shows missing `artForms` (23 of 82, 28%), plus a one-off tagging pass on those 23 | alerts appear in the nightly log; the 23 shows have an art form or are listed as not art | server test + `/data-health` count of untagged drops | ready |
| R7 | Per-venue source adapters, one venue per task (R7a, R7b ... created from R11's ranked gaps). Each: check robots/terms and flag to `legal-privacy` before writing; saved HTML fixture + unit test. Thin today: Palazzo Reale 4, Fondazione Prada 3, Hangar 3, MUDEC 2 (MUDEC and Prada block us, PR #16, so likely "none") | source returns at least its venue's current shows | `/data-health` + fixture test | blocked (needs R11) |
| R7a | Palazzo Reale adapter (4 shows today, busiest venue). First `legal-privacy` checks robots/terms; then saved HTML fixture, then adapter. For MUDEC and Fondazione Prada (block our crawler), ask `legal-privacy` whether an official feed or listing is permitted; no adapter until answered | `legal-privacy` note in the PR; fixture test passes; source returns Palazzo Reale's current shows | fixture unit test + `/data-health` after one nightly run | blocked (needs legal-privacy check; fixture work can start after R11b shows the real gap) |
| R12 | "This weekend" and "Closing soon" views | both filters in list and on map | client tests + phone check | ready |
| R13 | Retention metric in `telemetry:report` (week-1 to week-2 return) | report prints T3 | server test | ready |
| R14 | Italian/English UI parity | every string in both languages | client test for missing keys | ready |
| R15 | SEO basics: sitemap of current shows and venues; meaningful HTML for them (can share the R8 function) | sitemap lists current shows | build check | blocked (needs R8) |
| R19 | Uptime: GitHub's cron runs `uptime.yml` about every 6 h, not 30 min, and `refresh-data` fires about 13:00 UTC, not 04:15. Set up a free external pinger on `/health` (CEO account) and decide whether the refresh time matters | pinger shows checks every 5-15 min | pinger dashboard | ceo (inbox #6) |

## Later

- Google Play release — only at the store trigger in `CHARTER.md`. iOS after.
- Venue self-submission form (galleries add their own shows) — if coverage stalls.
- Custom domain — a CEO cost decision (~€10/yr); the free `*.pages.dev` URL is fine to launch.
- Second city — not this quarter.
