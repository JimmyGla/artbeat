# Roadmap

Owned by `product-manager`. Each task fits one Claude Code session and says how
"done" is verified. `/build-task` picks the first `ready` task from the top.

Status: `ready` · `in-progress (PR link)` · `review (PR link)` · `blocked (why)` · `done (PR link)` · `ceo` (needs the CEO, not code)

> Re-verified 2026-12-07 (week 50): R6, R8, R10, R11, R17 merged (R19 code merged, not deployed: needs the CEO, DEPLOY.md §6); R7a merged 2026-12-10 (PR #41). The w50 visible-work plan (R34 to R41, PR #42) is merged; the master venue list R20 to R33 is in open PR #38. Open agent PRs #36 to #40 and #43 wait for the CEO.

> Top 3 gaps, week 50 (by venue visits x missing shows): (1) Grande Brera + Ambrosiana, 4 current shows missing at ~1M visits a year combined: build R7a then R7b; (2) Comune di Milano civic venues (Castello ~500k visits, Novecento, GAM, Fabbrica): blocked, R7g; (3) Scala, ADI, Rovati, 11 current shows, 0 listed: R7c, R7d, R7e. T4 stays at 51% until these ship.
> w50 visible work added 2026-12-04 (see below).
> Re-planned 2026-11-30 (week 49) against `origin/main` and the live API.
> Strategy: **web app first, €0 budget** (`CHARTER.md`).

## Now — web launch blockers (M1 = 2026-12-14)

Order for week 2026-w49 is the order below. Verified 2026-11-30: `origin/main` = `14ab0eb` = live `/health.commit`; `/ready` ok. Public site liveness could not be checked from the planning sandbox (proxy blocks `artbeat.pages.dev`).

| ID | Task | Done when | Verified by | Status |
|---|---|---|---|---|
| R3b | **CEO:** one-time Cloudflare Pages "connect repo" following `DEPLOY.md` §2b, then set `CLIENT_URL` on Render to the pages.dev URL | the pages.dev URL loads the map with data on a phone | phone check; `curl -I` on the URL; no CORS errors | connected (PR #43 preview deployed 2026-12-07 at agent-company-2026-w50.artbeat.pages.dev); still ceo: set `CLIENT_URL` on Render, phone check of the production URL (inbox #2) |
| R4 | Installable PWA: manifest, icons, service worker, saved list for Render cold starts | installable on Android Chrome and iOS Safari; map never blank on a cold API | Lighthouse PWA + client test + phone check | done (PR #24, merged 2026-11-30); the "map never blank on a cold API" part is not met in practice (designer, 2026-12-04: ~20 s spinner), reopened as R38 |
| R8 | Shareable links with previews. Routes `/exhibition/:id`, `/event/:id`, `/venue/:id` already exist; missing are per-page title/description/OG tags that WhatsApp/Telegram can read (the SPA serves one static `index.html`). Use a Cloudflare Pages Function (or equivalent, free) that injects OG tags for those routes | pasting a show link in WhatsApp/Telegram shows title, description, image | function unit test + manual paste on the live URL | done (PR #27, merged 2026-11-30; live paste check pending R3b) |
| R10 | Web reminders: check whether current local reminders work on the web; if not, fall back to "add to calendar" (.ics) | a user can get reminded of a closing show on web | client test + phone check | done (PR #29, merged 2026-12-04; phone check pending) |
| R16 | Refresh `company/STATUS.md` (still lists R3 as next up) and run a post-deploy smoke check: pages.dev URL 200, `/privacy` 200, API CORS header for that origin | STATUS matches ROADMAP; smoke check passes | `/launch-check` from a session with network access | blocked (needs R3b) |
| R3 | Cloudflare Pages config, `DEPLOY.md` §2b, API CORS change | config merged | PR #22 merged | done (PR #22; the connect step is R3b) |
| R9 | Privacy page at `/privacy` + first-run diagnostics notice, matching what telemetry collects | page linked from the app | PR #21 merged (reviewed by `legal-privacy`) | done (PR #21) |
| R1 | Nightly refresh green on its schedule | 3 consecutive green scheduled runs | Actions history | done (#66, #68, #70; last 5 runs green, latest 29 Nov) |
| R2 | Render auto-deploy; `/health.commit` = `main` | commit matches | `curl /health` | done (2026-11-30: `14ab0eb` = `main` HEAD) |
| R5 | Hide shows past their end date | none with `endsOn < today` | server test + live check | done (2026-11-30 metrics: 0 expired of 79) |

## Visible work — week 2026-w50 (added 2026-12-04)

The CEO opened the live app and saw little change from w49: that sprint shipped mostly invisible work. These tasks come from the designer's review of the live app at 375x812 and are what a first-time visitor sees. **They rank ahead of everything under "Next" for w50; the launch blockers above still come first** (R8 and R10 are merged, #27 and #29; R3b is the CEO's, R16 follows it). Same-file tasks are ordered to avoid conflicts: build R34, R35, R36 in sequence. Each is one session, one small PR.

| ID | Task (size) | Done when | Verified by | Status |
|---|---|---|---|---|
| R34 | Discover opens on what's on: sort temporary shows first (closing soonest, then newest start), permanent collections behind a "Permanent collections" chip/section; the count counts what's shown, e.g. "68 exhibitions" (S) | first screen of Discover on a 375 px viewport shows only temporary shows with photos; permanent ones appear only after choosing the chip; count matches the list | client test on the sort and count + phone check against live data | ready |
| R35 | Compact Discover header: one row of quick chips; medium, date and Near me move into a Filters sheet like the map's; header hides on scroll down; search placeholder fits (not "Search wha"); tap targets 44 px (S) | sticky header is under ~200 px tall at 375x812 (today ~520 of 1015); filters still reachable and work; no truncated placeholder | client test + phone screenshot | ready (after R34) |
| R36 | Cards are real links: each card an anchor to `/exhibition/:id` (long-press, open in new tab, crawlers can follow); Save is its own 44 px target and doesn't navigate (S). Supports R8 and R15 | a card is an `<a href>` in the DOM; Save toggles without leaving the list; keyboard focus order sane | client test (role link, href) + phone check | ready (after R35) |
| R12 | "This weekend" and "Closing soon" quick chips on Discover (Sat-Sun of the current week, Milan time; ends within 7 days); put the date-range helper in a shared module for R37 (M) | both chips filter the list correctly; weekend logic tested at Friday, Sunday and Monday | client tests with fixed dates + phone check | ready (after R35: chips live in its chip row) |
| R38 | Map never blank on a cold API (reopens R4's promise): paint cached shows or a skeleton at once; "Tap a pin" hint; label pins or add a small legend; shrink the diagnostics notice to a small non-blocking strip (it covers the bottom third today) (M) | with the API asleep, the map shows cached shows or a skeleton within 1 s and a friendly "waking up" line, never an empty spinner; the notice covers under ~10% of the screen | client test with a mocked slow API + phone check on a cold Render | ready |
| R39 | Compact map pin sheet: photo as a thumbnail, title, dates, price, distance if known, Save and "View details" all visible without scrolling (sheet under ~40% of the screen) (S) | on 375x812 the sheet shows dates, price and "View details" in view; Save works from it | client test + phone screenshot | ready (after R38) |
| R14 | Italian UI, part 1: i18n layer, language switch (default from the browser), `<html lang>` follows, every string on Discover, map, cards and exhibition detail in both languages (M) | switching language changes those screens; no raw keys visible; `lang` attribute updates | client test for missing keys + phone check | ready (after R36 so new strings are not translated twice) |

Not in w50, queued behind it: **R37** map "This weekend" / "Closing soon" chips (S, after R12 and R38; map has no date filter today); **R40** i18n part 2: venue, event, saved, settings, privacy, error strings (M, after R14); **R41** login-free saving: local-first saves on the device, sign-in optional (sync is a later task); ready after R14 (CEO decided 2026-12-04, `DECISIONS.md`).

**What w50 displaces:** R13 (retention metric: needed for T3 only at M4, late Jan; the CEO can run `telemetry:report` meanwhile), R18, R11b and the remaining R7c-R7e adapters (content tasks that keep their order, but start after the visible work unless the CEO says otherwise). R7a, R11, R6 and R17 are merged and R7b is in review (PR #40); they are unaffected. The places work (R20-R33, PR #38) is not scheduled against these; R25 (places layer) should wait for R38 and R39 so the map files are not changed twice.

## Next — content you can trust (M2 = 2026-12-21) and worth opening twice

R11 and R6 are merged; the content tasks below follow the w50 visible work unless the CEO says otherwise.

| ID | Task | Done when | Verified by | Status |
|---|---|---|---|---|
| R11 | Coverage list: the 40 most-visited Milan venues, each with its site, a source (or "none") and a robots/terms note. Check the unverified gaps: Gallerie d'Italia, PAC, Feltrinelli, Ambrosiana, Stelline | `company/coverage.md` exists; T4 baseline stated | review by `data-editor` | done (PR #31, merged 2026-12-04; baseline 25/49 = 51%) |
| R6 | Per-source scrape report: rows found / upserted / failed per source, printed by `refresh.sh` | each nightly run shows per-source counts | workflow log | done (PR #34, merged 2026-12-02) |
| R17 | Count permanent collection entries separately from temporary shows in `/data-health` and `auditData`, so T4 isn't padded | report prints temporary vs permanent per venue | server test | done (PR #35, merged 2026-12-04) |
| R18 | `auditData` alerts: venues with zero current shows (today Deodato Arte, Galleria Crédit Agricole, GióMARCONI, Rotonda della Besana) and shows missing `artForms` (20 of 79) | alerts appear in the nightly log | server test | ready |
| R7 | Per-venue source adapters, one venue per task (R7a, R7b ... created from R11's ranked gaps). Each: check robots/terms and flag to `legal-privacy` before writing; saved HTML fixture + unit test. Thin today: Palazzo Reale 4, Fondazione Prada 3, Hangar 3, MUDEC 2 (MUDEC and Prada block us, PR #16, so likely "none") | source returns at least its venue's current shows | `/data-health` + fixture test | ready (ranked gaps in `coverage.md`; R7a done, R7b in review) |
| R7a | Grande Brera adapter: pinacotecabrera.org + palazzocitterio.org `/mostre-ed-eventi/mostre/` (same WordPress build; check Braidense too). Today 2 of Brera's 3 current shows missing, and arte.it's "Mantegna e Bellini visti da Olmi" (2013–2030) is a stale non-show | adapter returns the 3 + 3 current shows; stale row gone | fixture test + `/data-health` | done (PR #41, merged 2026-12-10; live data check pending the next nightly refresh) |
| R7b | Pinacoteca Ambrosiana adapter (`/eventi/tutti-gli-eventi/`, items of type "Mostra"). 2 current shows, 0 in ArtBeat, ~500k visits/yr | both current shows listed | fixture test | review (PR #40) |
| R7c | Museo Teatrale alla Scala adapter (`museoscala.org/it/mostre.html`, "Mostre in corso"; `/api/` is disallowed). 3 current, 0 in ArtBeat | 3 shows listed | fixture test | ready |
| R7d | ADI Design Museum adapter (`/mostre/mostre-temporanee/`). 4 current, 0 temporary in ArtBeat | 4 shows listed | fixture test | ready |
| R7e | Fondazione Luigi Rovati adapter (`/it/appuntamenti-e-mostre/mostre/`, robots crawl-delay 3). 4 current, 0 in ArtBeat | 4 shows listed | fixture test | ready |
| R7f | **legal-privacy:** may we take gallery show facts (title, dates, gallery, link) from artaround.info (37 current Milan gallery shows, 3 in ArtBeat)? No terms page found; it's an independent editorial project, so likely ask the editors | written yes/no in `coverage.md`; adapter task only if yes | `legal-privacy` note | review (PR #37: verdict "ask first") |
| R7g | **legal-privacy + data-editor:** Comune di Milano sites (Castello, Novecento, GAM, Fabbrica del Vapore, Archeologico, Boschi Di Stefano, comune.milano.it) return 403 to ArtBeatBot, robots.txt included. Ask the Comune to allow the bot, or find an open-data / YesMilano feed of civic shows | a permitted source for civic shows, or a documented "no" | `coverage.md` update | review (PR #39: no permitted feed, request drafted) |
| R11b | Add the T4 re-count to `/data-health`, using the `coverage.md` method (baseline 2026-12-04: 25/49 = 51%). Asking Regione Lombardia and the Comune for per-venue visit figures is a separate `ceo` call | `/data-health` prints T4 with the coverage.md method | `/data-health` output | ready |
| R13 | Retention metric in `telemetry:report` (week-1 to week-2 return) | report prints T3 | server test | ready |
| R15 | SEO basics: sitemap of current shows and venues; meaningful HTML for them (can share the R8 function) | sitemap lists current shows | build check | blocked (needs R8) |
| R19 | Uptime: GitHub's cron runs `uptime.yml` about every 6 h, not 30 min, and `refresh-data` fires about 13:00 UTC, not 04:15. Fix: Cloudflare Worker `ops/scheduler` dispatches both on time (PR pending); the CEO then does the one-time setup in `DEPLOY.md` §6 (token + connect, ~10 min) | Uptime runs every 30 min, refresh at ~04:15 UTC | Actions tab: `workflow_dispatch` runs on schedule | ceo (DEPLOY.md §6 setup); code merged in PR #30 |
| R42 | Data quality from the w50 audit (`reports/2026-w50-data.md`): 22 of 82 shows lack `artForms` (R18 alerts on it; this fixes the data or the mapper); 5 entries are not EXHIBITION format (a Matisse "workshop" at MUDEC, Brera's "Cento anni" as OPENING, 2 performances, 1 talk) and count in T4 only if they are shows; 3 multi-year "temporary" shows (Morandini 2023-2028, Metrologia 2025-2028, Women for Women 2026-2029) may be permanent | each case decided and fixed or documented; `coverage.md` states which formats count for T4 | server test + `/data-health` | ready |
| R43 | Re-count T4 from a machine that can reach the venue sites (the w50 sandbox blocks all of them, so on-site counts are still the 12-04 reading). Include Castello, Novecento, GAM and the other blocked venues only if R7g gives permission | `coverage.md` "On site" column dated within 7 days | `/data-health` from a networked session | ready |

## Later

- Google Play release — only at the store trigger in `CHARTER.md`. iOS after.
- Venue self-submission form (galleries add their own shows) — if coverage stalls.
- Custom domain — a CEO cost decision (~€10/yr); the free `*.pages.dev` URL is fine to launch.
- Second city — not this quarter.
