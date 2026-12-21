# Roadmap

Owned by `product-manager`. Each task fits one Claude Code session and says how
"done" is verified. `/build-task` picks the first `ready` task from the top.

Status: `ready` · `in-progress (PR link)` · `review (PR link)` · `blocked (why)` · `done (PR link)` · `ceo` (needs the CEO, not code)

> **Re-verified 2026-12-21 (week 52 sprint plan).** Checked against `gh api repos/JimmyGla/artbeat/pulls?state=all`, `git log origin/main` (`edb2c24`) and the live API. `/health` 200, live commit `cc61963`; `git diff cc61963 origin/main -- server/ client/` is empty, so the API runs current code. `/ready` 200 (database up). `/api/cities/milan/exhibitions`: 87 entries, 0 past their end date. Open PRs, all CI green and mergeable: #66 (R54), #67 (R58), #68 (w51 review, docs), #69 (R61, docs). No PR or branch exists for R13. Metrics: `reports/2026-w52-metrics.md`.
> **M2 (T4 at 80% by 21 Dec) is missed today:** T4 is 51% official, 59% indicative (29 of 49), a gap of 11 shows, as expected after the 17 Dec decision. The new date waits on the CEO (inbox item 4 in #68: 31 Jan 2027 recommended). T5: the workflow was green 7 of 7 nights, but Ambrosiana returned 0 links on 16, 17 and 19 Dec, so that source made 4 of 7 (not met on a strict reading; R49, R56). T2 and T3 are still unknown (R53 not pasted; R13 not built).
> Changes this week: R13 moves up to #4 now, not on 23 Dec, because the holidays leave no review slot between 24 and 26 Dec and it must merge by 27 Dec (the exception written into R13 on 17 Dec). R59 is split into R59a (crawler, run in GitHub Actions, which reaches venue sites) and R59b (confirm addresses). New from the R61 review: **R63** robots.txt and per-host rate limit in code (before R59a), **R64** geocoder user agent (before R21), **R65** privacy page line (before R21). New from the data report: **R66** snapshot workflow, so agents get venue HTML for fixtures and the T4 re-count without a CEO laptop session. **R62** (count first visits, proposed in #68) is recorded as waiting on the CEO. R55 and R49 join "Now" after the list's ready rows. IDs continue after R62 (reserved in #68).
> 2026-12-17: **CEO decision, her list comes first** (`DECISIONS.md`). R58 to R61 added. Older notes (w49 to w51) are in git history.
> Strategy: **web app first, €0 budget** (`CHARTER.md`).

## Now — her list first (CEO, 2026-12-17), week 52

Goal this week: get the list's foundations merged (R54, R58, R61 in review now; then R20, R63, R64), R13 merged by 27 Dec, and the address crawl (R59a) ready to run.

Her list ([`luoghi.md`](luoghi.md), 377 places) is what ArtBeat is built from.
Progress is **N of 377 live**: 39 on 17 Dec (10%, not re-counted since).
`/build-task` takes the rows in this order, skipping `review`, `blocked` and
`done` ones. The 3-open-code-PR limit applies: #66 and #67 are open, so one
more code PR can start before the CEO merges. `/sprint-plan` must not put other
feature or coverage work above the list without asking the CEO; the one
exception is R13 (agreed on 17 Dec). Production breakage still comes first.

| # | ID | Task (size) | Done when | Verified by | Status |
|---|---|---|---|---|---|
| 1 | R54 | `reconcile`: when a healthy source lists an automatically withdrawn row again, clear `withdrawnAt`; deliberate hides (Brera's Olmi row) get their own new nullable marker column, added first and backfilled for Olmi, so they stay hidden (add-before-remove: new column only, nothing dropped in this release). Test first (S) | after the next nightly, Cattaneo, Nanda Vigo and Sol Levante appear in `/api/cities/milan/exhibitions` and Olmi does not | `reconcile` unit test (auto-withdrawn row seen again is restored; deliberately hidden row stays hidden; unhealthy source restores nothing) + CI + live `/exhibitions` check after the nightly | review (#66, open since 17 Dec, CI green; merging deploys the API) |
| 2 | R58 | Her list as data: `server/data/places.json` with **all 377 unique entries** of `luoghi.md`. Each row: `masterId` (as in `master-list-tracking.md`), name, kind, website, section, `wave`, and `address`, which stays `null` until confirmed. No database change (S) | the file holds 377 rows; every `ML-` id that isn't a duplicate is there once; nothing is dropped or guessed | registry test against `master-list-tracking.md`: same ids, unique, valid kind, https URL or an explained gap | review (#67, CI green; changes nothing live) |
| 3 | R61 | **legal-privacy:** the rule for visiting the ~377 websites on her list: robots.txt, terms, request rate, which facts we store, and what makes a site OK, ASK FIRST or NO (S) | `company/legal/R61-master-list-crawl.md` states the rule R59 and R60 must follow | review by `product-manager` | review (#69). `product-manager` review passed 21 Dec: the five-line rule, the verdict criteria and the storage table are clear enough to build from. Its code follow-ups are R63 and R64, its privacy line is R65, and its proposed `crawl` field goes into `places.json` in R59b. Done when #69 merges |
| 4 | R13 | Retention metric in `telemetry:report`: of the installs first seen in week N, how many send an event in week N+1 (aggregate counts only) (S). Telemetry keeps 90 days and stores `installId`, so the 14 Dec cohort can be read once this ships. **Must merge by 27 Dec**, for the first week-2 reading on 28 Dec | the report prints "week-2 return: x of y installs (z%)" for each complete cohort | server test with seeded events across two weeks + the CEO's 28 Dec report line | ready (**build tonight**; the PR says "merge by 23 Dec") |
| 5 | R20 | Schema, add only: `VenueKind` gains `PUBLIC_ART` and `ARCHITECTURE`; `ExhibitionFormat` gains `FAIR`. One migration, no data change, nothing uses them yet (Postgres cannot use a new enum value in the transaction that adds it). Add labels, icons and colours for the new kinds in `format.ts`, `VenueCard.tsx` and `ExhibitionCard.tsx` (unknown kinds already fall back to a pin) (S) | migration applies on a fresh DB and on a copy of production; `/ready` still ok after deploy; the new kinds render with a label | server tests + typecheck; CI Docker boot; client test for the labels; live `/ready` after deploy | ready (after R13, or as soon as a PR slot is free) |
| 6 | R63 | Polite fetching in code, from R61 §2: a `server/scripts/lib/politeFetch.ts` that every R59a and R66 request goes through. It reads and caches robots.txt per host (group `ArtBeatBot`, then `*`; 404/410 allowed; 401/403, 5xx, timeout or challenge page means "don't crawl"), keeps one request at a time per host at least 3 s apart (or `Crawl-delay` if higher), stops a host for the run on 403/429 and honours `Retry-After`, and sends the `ArtBeatBot` user agent. No network in tests (S) | the module exists and refuses a disallowed path, a host whose robots.txt returns 403, and a second request inside the delay | unit tests with a mocked fetch (allow, disallow, 403 robots, Crawl-delay, 429 stop) + `botIdentity.test.ts` covers it + CI | ready |
| 7 | R24 | **designer:** spec the places layer so ~300 permanent places never bury the shows. Decide: default map = what's on now (as today); a "Places" toggle adds quiet pins for places with no current show, clustered; pin style per group (exhibition spaces, churches, architecture, public art); Venues tab group chips; what a venue page shows with zero shows (address, description, website, no hours); IT/EN labels; 375 px phone layout. No code, so it runs alongside the rows above | `company/design/places-layer.md` with a screen-by-screen spec an engineer can build without questions | review by `product-manager`; CEO sees one text wireframe | ready (designer, not an engineer PR) |
| 8 | R64 | Geocoder identity, from R61 §2: `geocode.ts` sends `ArtBeatBot/1.0 (+https://github.com/JimmyGla/artbeat; geocoding)` instead of a GitHub URL that isn't ours, and `botIdentity.test.ts` checks it. Nominatim's 1 request/s limit is kept (XS) | `geocode.ts` uses our repository URL; the test fails on any other | `botIdentity.test.ts` + CI | ready |
| 9 | R59a | Address crawler. `scripts/crawlPlaces.ts` reads `places.json` and, through R63 only, fetches robots.txt, the home page and at most 3 contact/"dove siamo" pages per site, with plain `fetch` (no browser). It reads the **stated** address from schema.org `PostalAddress` or the contact page and writes a report (JSON + CSV), never the database: per `masterId`, the URL, robots result, proposed verdict (OK, ASK FIRST, NO per R61 §4; social networks, TripAdvisor, artaround and the flagged domain are hard-coded), and an address with its source page and the address line as stated, or the reason there is none. Runs from a manual `crawl-places.yml` workflow (`workflow_dispatch`, optional `section` input, no secrets, no database), which uploads the report as an artifact: GitHub's runners reach the venue sites, the agents' sandbox does not (S/M: if over one session, split the workflow off as R59c) | one run covers all 377 rows, each with an address or a reason, and the PR (or a follow-up comment) gives the totals per verdict and reason | parser tests on small hand-written HTML/JSON-LD fixtures (stated address, contact page, none, robots disallow, social URL) + CI + the artifact from one run | blocked (needs R58, R61 and R63 merged; the CEO or, if she allows it, an agent presses Run) |
| 10 | R59b | **data-editor:** from the R59a report, confirm addresses into `places.json`, wave 1 first (the 16 rows tagged R21), and record each row's crawl verdict in a new `crawl` field (`ok` / `ask-first` / `no`, reason, date) that R60 will read. A row with no stated address keeps `address: null` and its reason (S) | the 16 R21 rows have a confirmed address or a stated reason; every row has a `crawl` verdict; registry test checks the new field | registry test + 10 addresses checked against the report's stated address line and OpenStreetMap | blocked (needs the R59a report) |
| 11 | R21 | Places seeder. `scripts/seedPlaces.ts` reads `server/data/places.json`, modelled on `seedPermanent.ts`: idempotent, matches an existing venue by normalized name or website host, geocodes only new or changed addresses with `geocode.ts`, **skips and lists** any place with no confirmed address or whose geocode fails (no placeholder pins), never sets opening hours, never overwrites fields a scraper already filled. Constant `PLACES_WAVE = 1`; wave-2 rows stay unseeded. New `refresh.sh` stage after "seed permanent". Content: the 16 wave-1 rows tagged R21 (12 museums, 4 house museums) (S) | `npm run db:seed-places -- --dry` lists the 16; after the next nightly all 16 (or each missing one explained) are in `/venues` with real coordinates and `isPlaceholder=false`; the Venues tab still loads fast on a phone | seeder unit test (matching, wave filter, geocode-failure path, mocked geocoder) + registry test + live `/venues` check + phone check | blocked (needs R20, R59b, R64; R65 merged first) |
| 12 | R60 | Show pass: the nightly scraper also visits the places whose `crawl` verdict is `ok` and reads exhibitions published as structured data (title, stated start and end, link), through R63, with `skipImage` and no description (R61 §3). Same checks as today's sources: no guessed dates, duplicates with arte.it merged. A site with no readable shows is listed, not failed. Must fit the 45-min nightly limit (M: `product-manager` splits it once the R59a report shows how many sites are `ok`) | the per-source report shows places visited, shows found and sites with nothing readable; new shows from her list are live after a nightly | parser tests on saved pages; dry run on 20 sites; `/data-health` | blocked (needs R59b; split first) |
| 13 | R66 | Venue page snapshots for agents: a manual `snapshot-pages.yml` workflow (`workflow_dispatch`, input = a key from an allowlist in `server/scripts/snapshotTargets.ts`) fetches the listed pages through R63 and uploads the HTML as an artifact kept 7 days. No secrets, no database. First keys: `scala`, `rovati`, `adi` (the R7c/e/d listing pages) and `t4` (the 40 venues' exhibition pages in `coverage.md`, for R43). This is how the adapter fixtures and the T4 re-count get their HTML (S) | one run with key `scala` yields an artifact with the "Mostre in corso" HTML, and an agent session downloads it with `gh run download` | unit test for the allowlist and robots gating + CI + one run's artifact downloaded from an agent session | blocked (needs R63 merged) |
| 14 | R55 | Skip the double crawl: moved to "Now", #14 | — | — | see "Now" |
| 15 | R7c | Museo Teatrale alla Scala adapter (`museoscala.org/it/mostre.html`, "Mostre in corso"; `/api/` is disallowed); fixture from an R66 snapshot and test first; sets `artForms` (S) | the adapter returns Scala's current shows (3 on 4 Dec); listed live after the nightly | fixture test + live API check | blocked (needs an R66 snapshot; first after "Now") |
| R7e | Fondazione Luigi Rovati adapter (`/it/appuntamenti-e-mostre/mostre/`), respecting `Crawl-delay: 3` (R63 does this); `legal-privacy` checks robots and terms first; fixture from an R66 snapshot and test before the adapter; sets `artForms` (S) | the adapter returns Rovati's current shows (4 on 4 Dec) with dates and art forms; after the next nightly they are in `/api/cities/milan/exhibitions` | fixture test + live API check after the nightly | blocked (needs an R66 snapshot) |
| R7d | ADI Design Museum adapter (`/mostre/mostre-temporanee/`); fixture from an R66 snapshot and test first; sets `artForms` (S) | the adapter returns ADI's current temporary shows (4 on 4 Dec); listed live after the nightly | fixture test + live API check | blocked (needs an R66 snapshot) |
| R43 | Re-count T4 against the venues' own sites, from the R66 `t4` snapshot, including R7c to R7e once live, so T4 has an official number again (the last is 4 Dec). Civic venues count only if R7g gives permission (S) | `coverage.md` "On site" column dated with the snapshot day and a T4 figure stated | `/data-health` on the snapshot; `product-manager` checks 3 venues against the HTML | blocked (needs R66; best after R7c to R7e are live) |
| R49 | Zero-row sources flagged as `WARN`: moved to "Now", #15 | — | — | see "Now" |
| R62 | Count first visits: today nothing is sent until the user has seen the diagnostics notice, so a first open is never recorded and T2 undercounts. Send one first-open event with the existing scalar-only schema, and update the privacy page with it; `legal-privacy` reviews (the telemetry schema is a privacy boundary) (S) | a first open before the notice is counted once per install; `telemetrySchema.test.ts` still passes unchanged or is tightened, never loosened | client test + `telemetrySchema.test.ts` + `legal-privacy` review | ceo (inbox item 5 in #68; build only on a yes) |

After these, in order: **R7c** (Scala), **R7e** (Rovati), **R7d** (ADI), each
built from an R66 snapshot; then **R43** (T4 re-count from the `t4` snapshot);
then **R56** (Ambrosiana zeros), then the rest of her list (R22, R23, R25, R26a
to R30, R32). R7c, R7e and R7d add exactly the 11 shows T4 needs to reach 80%
(Scala 3, Rovati 4, ADI 4 on 4 Dec). Scala, Rovati and ADI are on her list too.

Adapter fixtures need the venue's HTML. If a build session can't get it (no
R66 snapshot and no direct access), the task stops and says so in its PR or
report; it never writes an adapter without a fixture.

### CEO this week

Minutes are estimates. Defaults apply if you do nothing. The holidays leave
few review slots, so the PRs are listed in merge order.

| ID | What | Minutes | Default if no answer |
|---|---|---|---|
| — | Merge #66 (R54) first: it brings back 5 hidden shows and deploys the API. Then #67 (R58), #69 (R61, docs) and #68 (w51 review, docs) | 10 + 10 + 5 + 10 | shows stay hidden; R59a stays blocked; the PR limit stops new code at 3 |
| R13 | Review and merge the R13 PR **by 23 Dec** (it opens tonight or tomorrow) | 10 | no week-2 return reading on 28 Dec; T3 stays unknown another week |
| — | Then the week's other PRs as they come (R20, R63, R64; each sized for 10 min) | ~10 each, ~30 | the PR limit stops new work at 3 open |
| R53 | Today: `npm run telemetry:report -- 7` in `server/`, paste only the "Distinct installs" line into `reports/2026-w52-metrics.md` | 3 | T2 stays "unknown" for a second week |
| R53b | Sun 27 or Mon 28 Dec, after R13 merges: the same command, paste the "week-2 return" line | 3 | T3 stays "unknown" |
| R50 | https://artbeat.pages.dev in a phone-sized Chrome window, DevTools > Lighthouse (mobile) and Application > Manifest; paste whether it is installable and the scores | 5 | T1 stays "met on your word" |
| R7g, R7f | Send the Comune di Milano and Art Around emails (drafts in `company/legal/`) | 10 | Castello, Novecento, GAM and gallery shows stay out |
| — | Inbox items in #68: new M2 date and mission wording (4 min), count first visits R62 (3 min), week-52 outreach (20 min, then ~10 a day) | 27 | M2 reported as missed; T2 undercounts; nothing is posted |
| R59a, R66 | Decide who presses "Run workflow" for the two read-only workflows (`crawl-places.yml`, `snapshot-pages.yml`: they fetch public pages through R63 and upload an artifact, no secrets, no database). Recommend: let agents dispatch them. Then about 1 min per run | 2 | you press Run yourself when a task asks (about 1 min, 4 to 6 times in January) |
| R52 | Optional: Render > `artbeat-server` > Settings: is the build filter on `company/` (or similar) intended? Also confirm the external `workflow_dispatch` scheduler is the intended trigger (`DEPLOY.md` §6) | 3 | the team checks deploys by "no `server/` diff between the live commit and `main`" |

Total without the daily posts: about 2 hours, most of it PR review.

## Launch — M1 met 2026-12-13

All launch blockers are done. Kept for the record.

| ID | Task | Done when | Verified by | Status |
|---|---|---|---|---|
| R3b | **CEO:** Cloudflare Pages connect (`DEPLOY.md` §2b), `CLIENT_URL` on Render | the pages.dev URL loads the map with data on a phone | phone check; no CORS errors | done (CEO phone check 13 Dec, launch check GO; CORS for pages.dev confirmed) |
| R16 | Post-deploy smoke check: pages.dev 200, `/privacy` 200, API CORS header for that origin | smoke check passes | `/launch-check` | done (launch check 13 Dec, `reports/2026-12-13-launch-check-web.md`; STATUS is refreshed by `/sprint-plan`) |
| R4 | Installable PWA: manifest, icons, service worker, saved list for cold starts | installable on Android Chrome and iOS Safari | Lighthouse PWA + client test + phone check | done (PR #24; installs per CEO phone check 13 Dec; Lighthouse not yet run, R50; "map never blank on a cold API" reopened as R38a) |
| R8 | Shareable links with previews (Cloudflare Pages Function injecting OG tags) | pasting a show link in WhatsApp/Telegram shows title, description, image | function unit test + manual paste on the live URL | done (PR #27; WhatsApp user-agent check passed 13 Dec) |
| R10 | Web reminders via "add to calendar" (.ics) | a user can get reminded of a closing show on web | client test + phone check | done (PR #29; phone check pending) |
| R3 | Cloudflare Pages config, `DEPLOY.md` §2b, API CORS change | config merged | PR #22 merged | done (PR #22) |
| R9 | Privacy page at `/privacy` + first-run diagnostics notice | page linked from the app | PR #21 merged | done (PR #21; controller and contact filled in #53) |
| R1 | Nightly refresh green on its schedule | 3 consecutive green scheduled runs | Actions history | done (7 of 7 nights 8 to 14 Dec) |
| R2 | Render auto-deploy; live API = `main` | live `/health.commit` has no `server/` diff with `main` | `curl /health` + `git diff <live> origin/main -- server/` | done (14 Dec: live `0d46e24`, no `server/` diff with `4753140`; why the commit lags is R52) |
| R5 | Hide shows past their end date | none with `endsOn < today` | server test + live check | done (14 Dec: 0 expired of 87) |

## Data correctness — week 2026-w51 (added 2026-12-16)

From the w51 data-health run (`reports/2026-w51-data.md`). **R54 ranks ahead of everything below the launch blockers.** It is the cheapest show-count gain this week: a bug hides Castello Sforzesco's only temporary show (Cattaneo, ~500k visits/yr), plus Nanda Vigo (Sant'Ambrogio) and Sol Levante (Matalon). SOIL (MUDEC) and Schifano (Citterio) are next, at `missedRuns` 2. R55 to R57 are small and follow in order. IDs continue after R53 (the highest on the unmerged w51 branch).

| ID | Task (size) | Done when | Verified by | Status |
|---|---|---|---|---|
| R54 | Restore wrongly withdrawn shows: in "Now", #1 | — | — | review (#66) |
| R55 | `refresh-data.yml` gate: skip the fallback cron when a successful refresh already ran today (UTC) or in the last 23 h (today 20 h, which let a 20-h-late cron crawl every source twice on 16 Dec); `reconcile` counts at most one miss per row per UTC day (XS) | a late cron after a 04:15 dispatch prints "Skipped"; no source is crawled twice on the same UTC day | `reconcile` unit test for same-day runs + Actions history over the next 7 nights | ready (after R54: same file) |
| R56 | Ambrosiana returned 0 links on 11 Dec, and on 16, 17 and 19 Dec at 04:15 (links per night 15 to 21 Dec: 3, 0, 0, 3, 0, 3, 3), with no error. Find the cause (timeout, empty render, rate limit after an earlier crawl) without raising request rates; fix it or document it. Pairs with R49 (WARN on 0-row sources) (S) | 7 nights in a row with Ambrosiana rows, or the cause documented in `coverage.md` with a fix task | Actions logs (per-source report) + fixture test if the parser changes | ready (after R49, which makes the zeros visible; diagnose from the Actions logs and an R66 snapshot) |
| R57 | Placeholder venues: "Piero Dorazio, Geometrie cromatiche" sits at the placeholder "Galleria Lombardi Roma" (arte.it), and a "Milan" placeholder holds 2 hidden rows. Resolve the real venue from the arte.it page, or leave it unconfirmed and hidden from the map; never guess (XS) | 0 visible rows at placeholder venues (`isPlaceholder`) | server test on the venue mapping + live `/exhibitions` check after the nightly | ready |

## Visible work (from w50; remaining rows)

From the designer's review of the live app at 375x812. R44 (below) may replace parts of R36 to R41; R46 amends them instead of duplicating.

| ID | Task (size) | Done when | Verified by | Status |
|---|---|---|---|---|
| R34 | Discover opens on what's on: temporary shows first, permanent behind a chip; count matches what's shown (S) | first screen shows only temporary shows; count matches | client test + phone check | done (#44, merged 2026-12-10) |
| R35 | Compact Discover header: one row of quick chips; Filters sheet; header hides on scroll; placeholder fits; 44 px targets (S) | sticky header under ~200 px at 375x812; filters still work | client test + phone screenshot | done (#60, merged 2026-12-17) |
| R36 | Cards are real links (`<a href>` to `/exhibition/:id`); Save is its own 44 px target and doesn't navigate (S). Helps sharing and R15 | a card is an `<a href>` in the DOM; Save toggles without leaving the list | client test (role link, href) + phone check | ready |
| R38 | Map never blank on a cold API. **Split 2026-12-14** into R38a and R38b | — | — | split |
| R38a | Cold-start map, core only: with the API asleep, paint the cached shows (or a pin skeleton) within 1 s plus a "waking up" line (S) | with a mocked API delayed 30 s, the map shows cached shows or a skeleton within 1 s, then real data | client test with a mocked slow API + phone check on a cold Render | done (#62, merged 2026-12-17; phone check on a cold Render still to do; #62 also added grey pins and an "Other" legend entry) |
| R38b | Map polish from R38: "Tap a pin" hint, pin labels or a small legend, diagnostics notice shrunk to a non-blocking strip under ~10% of the screen (S) | on 375x812 the notice covers under 10% and the hint and legend show on first open | client test + phone screenshot | ready (after R38a) |
| R39 | Compact map pin sheet: thumbnail, title, dates, price, distance, Save and "View details" in view (sheet under ~40% of the screen) (S) | on 375x812 dates, price and "View details" are in view; Save works | client test + phone screenshot | ready (after R38b) |
| R40 | i18n part 2: venue, event, saved, settings and error strings in Italian (R14 already covered Discover, map, cards, detail, first-run screens and privacy) (S) | no English string left on those screens in Italian mode | client test for missing keys | ready |
| R41 | Login-free saving: saves stored on the device, sign-in optional (sync later; CEO decision 2026-12-04) (M: split before building) | a signed-out user saves a show and finds it after reload | client test + phone check | ready (PM splits it before it is picked) |
| R12 | "This weekend" and "Closing soon" chips on Discover | both chips filter correctly | client tests with fixed dates | done (#56, merged 2026-12-13) |
| R37 | Map "Today" / "This weekend" / "Closing soon" chips | chips filter the map | client test | done (#57, merged 2026-12-13) |
| R14 | Italian UI, part 1 | switching language changes those screens; `lang` updates | client test for missing keys | done (#56, #58, merged 2026-12-13) |

## Post-launch — design the core flow (week of 2026-12-15; added 2026-12-11)

CEO decision 2026-12-11: now that the web app is launched, the designer builds a clickable prototype of the core flow with Claude Design, the CEO approves it once, and the team builds it in small PRs. **Not before launch:** the launch blockers and w50 visible work above come first. Scope is the core flow only (open the app → see a show this weekend → open it → save or share), not every screen.

| ID | Task (size) | Done when | Verified by | Status |
|---|---|---|---|---|
| R44 | **Designer:** clickable prototype of the core flow in Claude Design, at 375x812, Italian and English. Start from screenshots of the live app and the existing colours and type in `client/src/index.css`, so it can be built in this codebase. Use first-week usage numbers if the analyst has them. Mark which screens change versus R35 to R41 (M) | prototype link plus a one-page note (what changes, why, which charter target) in `CEO_INBOX.md` | CEO opens the prototype on a phone | ready (designer, this week; not an engineer task) |
| R45 | **CEO:** approve, change or reject the R44 prototype | decision recorded in `DECISIONS.md` | the decision entry | ceo (after R44) |
| R46 | **Product manager:** slice the approved prototype into tasks of one session each, with the designer. Replace or amend any unbuilt R35 to R41 task it covers instead of duplicating it. Each build task names the prototype screen it matches (S) | new tasks in this file, ordered, each reviewable in 10 minutes | designer checks each build PR against the prototype | blocked (needs R45) |

If the designer subagent can't reach the Claude Design tools, it says so in its report and the main session builds the prototype from the designer's spec.

## Next — content you can trust (M2 = 2026-12-21) and worth opening twice

The rows in "Now" (R54, R13, R55, R49 and the list's foundations) are in the table at the top. Below, the rest, in order: R7c, R7e, R7d and R43 come first after "Now".

| ID | Task | Done when | Verified by | Status |
|---|---|---|---|---|
| R49 | Scrape report flags any source that returns 0 rows as `WARN` and lists it in the job summary, so a silent zero (Ambrosiana, 11 Dec) counts against T5 instead of as success (S) | a source with 0 rows prints `WARN` and appears in the summary; the run still passes | script test with a 0-row source + the next nightly log | ready |
| R42a | Set `artForms` in our own adapters (Brera, Citterio, Braidense, Ambrosiana): 9 of the 28 entries without art forms on 14 Dec come from them, so those shows drop out of medium filters (S) | after the nightly, no entry from those 4 sources lacks `artForms` | fixture tests assert `artForms` + live API count | ready |
| R42b | The other ~19 entries without `artForms` (mostly arte.it: Gallerie d'Italia, MUDEC, GAM, Novecento...): fix the mapper where a medium is stated, leave empty where it isn't (never guessed) (S) | each remaining case is fixed or listed with "no medium stated" in the PR | server test for the mapper + live count | ready (after R42a) |
| R42c | **data-editor:** decide T4 formats and long runs: the MUDEC Matisse "workshop", Brera's "Cento anni" as OPENING, 2 performances, 1 talk; multi-year "temporary" shows (Morandini 2023-2028, Metrologia 2025-2028, Women for Women 2026-2029). Write the rule in `coverage.md` (S) | each case decided; `coverage.md` says which formats count for T4 | review by `product-manager` | ready |
| R18 | `auditData` alerts: venues with zero current shows and shows missing `artForms` (S) | alerts appear in the nightly log | server test | done (#63, merged 2026-12-17) |
| R11b | Add the T4 re-count to `/data-health`, using the `coverage.md` method, so R43 becomes routine | `/data-health` prints T4 with the coverage.md method | `/data-health` output | ready |
| R15 | SEO basics: sitemap of current shows and venues; meaningful HTML for them (can share the R8 function) | sitemap lists current shows | build check | ready (R8 is done; after R36) |
| R7 | Per-venue source adapters, one venue per task (R7a to R7e so far). Thin today: Palazzo Reale, Fondazione Prada, Hangar, MUDEC (MUDEC and Prada block us, PR #16). Still 0 after R7c to R7e: ICA 2, MEET 1, De Carlo 1, Marconi 1 | source returns its venue's current shows | `/data-health` + fixture test | umbrella; next rows come from R43's ranking |
| R7f | **legal-privacy:** may we take gallery show facts from artaround.info? Verdict: ASK FIRST. Note and draft: `company/legal/R7f-artaround.md` (PR #37 merged) | written yes/no in `coverage.md`; adapter task only if yes | `legal-privacy` note | ceo (send the email, paste the reply into the note) |
| R7g | Comune di Milano civic venues return 403 to ArtBeatBot. No permitted feed found; request drafted, `company/legal/R7g-comune-milano-request.md` (PR #39 merged 2026-12-10) | a permitted source, or a documented "no" | `coverage.md` update | ceo (send the request) |
| R7a | Grande Brera adapters (Brera, Citterio, Braidense) | current shows listed | fixture test + `/data-health` | done (#41; Brera 3, Citterio 3, Braidense 1 live on 14 Dec) |
| R7b | Pinacoteca Ambrosiana adapter | both current shows listed | fixture test | done (#40; 2 live on 12 to 14 Dec; `skipImage` in #53) |
| R11 | Coverage list of the top venues; T4 baseline | `company/coverage.md` exists | review by `data-editor` | done (PR #31; baseline 25/49 = 51%) |
| R6 | Per-source scrape report | each nightly run shows per-source counts | workflow log | done (PR #34) |
| R17 | Permanent vs temporary counted separately | report prints both per venue | server test | done (PR #35) |
| R19 | Schedules on time via the Cloudflare Worker `ops/scheduler` (code PR #30, CEO setup `DEPLOY.md` §6) | uptime every ~30 min, refresh at ~04:15 UTC | Actions: `workflow_dispatch` runs on schedule | done (refresh dispatched 04:15:15 UTC on 11, 12, 13, 14 Dec; uptime ~every 30 min since 12 Dec) |
| R42 | Data quality from the w50 audit. **Split 2026-12-14** into R42a, R42b, R42c | — | — | split |

## Next — the master list: every place on it lives in ArtBeat

CEO decision 2026-12-04 (`DECISIONS.md`): ArtBeat holds every place on
[`luoghi.md`](luoghi.md) (the master list, 387 lines, 377 unique places and
dated events), not only dated shows. The row-by-row proof that nothing is
dropped is [`master-list-tracking.md`](master-list-tracking.md): 39 in ArtBeat
on 17 Dec, 337 planned, 1 blocked, 10 duplicates merged.

How it works, checked in the code on 2026-12-04:

- **The map draws pins from shows, not from venues** (`MapPage.tsx` groups
  `/exhibitions` by venue). A venue with no current show is in the Venues tab
  (`GET /venues` lists every non-placeholder venue) but has no pin. Galleries
  would be invisible on the map, so R25 adds a places layer.
- **Do not model churches, buildings or murals as `PERMANENT` shows.** A
  `PERMANENT` run counts as "on now" (`stillOn`), so ~300 of them would flood
  What's on and the map. Permanent places are **venue records** with a kind and
  a short description; `PERMANENT` stays for collections inside museums
  (R32). An outdoor work is not a venue, so it gets its own kind
  (`PUBLIC_ART`) in R20.
- **The master list has websites but no addresses.** Every data task finds the
  address on the place's own site (robots checked, facts only, own words). No
  address, no pin: rows are never guessed onto the map.
- **Galleries (145) scale in two steps.** First as places (R26a-c), so they are
  findable and on the map. Their shows come from their own sites where R60 can
  read them, and from artaround if it says yes (R7f). A custom adapter is only
  worth it for the busiest places. Venue self-submission is the fallback (see
  Later).

**Update 2026-12-17 (CEO): this list comes first.** It replaces the 10 Dec order
and the note that queued it behind the w51 coverage work. The foundations (R58
registry, R61 crawl rules, R20 schema, R63 polite fetching, R64 geocoder identity,
R59a/R59b addresses, R21 seeder, R60 shows, R24 design) are in "Now" at the top. Below is the rest, in order: wave 1 data, the
places layer, wave 2 data, fairs, metrics. Wave 2 data can be confirmed any time;
it goes live when R25 raises the wave in the seeder.

| ID | Task | Done when | Verified by | Status |
|---|---|---|---|---|
| R22 | **data-editor:** add the 34 Fondazioni and archivi rows tagged R22 to `places.json` (wave 1): address from the place's own site, kind, website, description; update their rows in `master-list-tracking.md`. A row with no findable address stays `planned` with the reason. | 34 rows (or each missing one explained); registry test passes; after nightly they are in `/venues` | registry test; spot-check 5 coordinates against the address; tracking table updated | blocked (needs R59a's report; live once R21 is deployed) |
| R23 | **data-editor:** same for the 25 Centri culturali e spazi indipendenti rows tagged R23 (kinds: `ARTIST_RESIDENCY` for Viafarini, Casa degli artisti, Open Care; `OTHER` otherwise). | 25 rows confirmed (or each missing one explained); registry test passes; in `/venues` after nightly | registry test; spot-check 5 coordinates; tracking table updated | blocked (needs R59a's report; live once R21 is deployed) |
| R25 | Client places layer per R24: map pins for venues with no current show (from `GET /venues`, which already returns `lat`, `lng`, `kind`), distinct style and marker clustering, a Places toggle, group filter on the Venues tab, venue page with no shows. Raises `PLACES_WAVE` to 2 in the same PR. **After launch** | with wave 2 seeded, the default map looks like today's; toggling Places shows churches, architecture, galleries and public art; a venue with no show opens a useful page | client tests + phone check on a 375 px screen; map still usable at 1 000 pins | blocked (needs R24, R20, R21) |
| R26a | **data-editor:** galleries 1 of 3, the 45 Gallerie rows tagged R26a (wave 2): address from the gallery's own contact page (robots checked), kind `GALLERY`, website, description. Two Secci rows are two addresses of one gallery: keep both. Skip any row outside the Milan comune and flag it | 45 rows in `places.json`; registry test passes | registry test; 5 coordinate spot-checks; tracking table updated | blocked (needs R59a's report: confirmed addresses) |
| R26b | **data-editor:** galleries 2 of 3, the 46 rows tagged R26b | 46 rows in `places.json` | same | blocked (needs R59a's report: confirmed addresses) |
| R26c | **data-editor:** galleries 3 of 3, the 48 rows tagged R26c, including Pananti Atelier (the list gives only its site) | 48 rows in `places.json` | same | blocked (needs R59a's report: confirmed addresses) |
| R27a | **data-editor:** churches, the 34 Chiese rows tagged R27a (`CHURCH`; includes the Duomo, Santa Maria delle Grazie, San Satiro...). Visiting hours are not recorded (never guessed) | 34 rows in `places.json` | registry test; spot-checks | blocked (needs R59a's report: confirmed addresses) |
| R27b | **data-editor:** architecture, the 33 Architetture rows tagged R27b (`HISTORIC_BUILDING`; Torre Velasca, Bosco Verticale, Cascina Merlata and Bocconi as `ARCHITECTURE`; Teatro alla Scala as `THEATER`). Needs R20 merged for the new kind | 33 rows in `places.json` | registry test; spot-checks | blocked (needs R59a's report, and R20 for the new kinds) |
| R27c | **data-editor:** public and street art, the 29 rows tagged R27c (`PUBLIC_ART`). Needs the **location** of each work (the list gives only an article URL, often on mudec.it, which blocks our bot: use Lombardia Beni Culturali, ArtBonus, OpenStreetMap or the artists' own pages). Murals without a findable location stay `planned`. Museo dei Giovani Artisti (Idroscalo, outside Milan) waits for the CEO's scope answer | 28 rows in `places.json`, each pinned to a verifiable spot | registry test; spot-checks | blocked (needs R59a's report, and R20 for the new kinds) |
| R27d | **data-editor:** the 10 modern buildings at the end of the Chiese section (Sormani library, Monte Amiata, Pirelli 35, Marsotto Showroom, Montedoria, Torre Unipol, four modern churches) and the 4 shops with art (Gucci Flagship, Galleria Campari, Apple Piazza Liberty, Gucci Hub). Kind per place (`ARCHITECTURE`, `CHURCH`, `OTHER`) | 14 rows in `places.json` | registry test; spot-checks | blocked (needs R59a's report, and R20 for the new kinds) |
| R28 | Dated fairs, prizes and festivals. `server/data/curated-events.json` plus `scripts/seedEvents.ts`, modelled on `seedPermanent.ts`: each row is a `TEMPORARY` run with the official `startsOn`/`endsOn`, venue, `format: FAIR` (or `EXHIBITION` for prizes), `sourceName: 'curated'`, link to the organiser. Citywide events with no single venue (Fuorisalone, Design Week, Museo City, Drawing Week) attach to one `isPlaceholder` venue "Milano (various venues)": listed in Discover, never pinned. Past editions are never shown (existing `stillOn`) | `--dry` run prints the rows; a fair with dates appears in What's on and shares by link; an ended edition disappears | seeder unit test + live check after the nightly | blocked (needs R20) |
| R29 | **data-editor:** fill `curated-events.json` for the 14 fairs and prizes (REA, miart, MIA Photo Fair, (un)fair, Brocantage, Salone del Mobile, Fuorisalone, AMART, Milano Fashion&Jewels, Premio Cairo, Premio ACACIA, Milano Design Week, Milano Drawing Week, Museo City). Only dates the organiser has **published**; no dates yet means no row, plus a "check again on" date in the tracking table. Fairs held outside Milan (Salone at Rho, Brocantage at Novegro) wait for the CEO's scope answer | every fair with published 2027 dates is in the file with a source link; the rest have a re-check date | registry test + each date checked against the organiser's page | blocked (needs R28) |
| R30 | Master-list coverage metric: `/data-health` prints "master list: N of 377 places live in ArtBeat" (registry rows matched to venues by `masterId`/name) and lists registry rows that failed to geocode | the line appears in `/data-health` and the nightly log | server test + `/data-health` output | blocked (needs R21) |
| R31 | **data-editor:** from the live wave-1 venues, find which still have temporary shows we do not list (same method as `coverage.md`, robots and terms flagged to `legal-privacy`), rank them and open R7h, R7i... one venue each | ranked list in `coverage.md`; new R7 rows in this file | review by `product-manager` | blocked (needs R60: rank the sites its report lists as unreadable) |
| R32 | **data-editor:** permanent-collection entries (`permanent-collections.json`) for wave-1 museums and house museums that lack one (Ambrosiana, Poldi Pezzoli, Bagatti Valsecchi, Cenacolo, Diocesano, GAM, Castello museums...): first 12 per session, short, factual. Repeat as R32b if needed | 12 new entries; each venue shows a "permanent collection" card | `db:seed-permanent --dry`; data-health counts them as permanent (R17) | blocked (needs R21) |
| R33 | **CEO:** decide the metro-area rule for the few master-list places just outside the comune (MUNAF in Cinisello Balsamo, Museo dei Giovani Artisti at the Idroscalo, Salone del Mobile at Rho, Brocantage at Novegro). Recommendation: Milan comune only, except fairs that are marketed as Milan events (listed with the real venue) | one line in `DECISIONS.md` | CEO answer in `CEO_INBOX.md` | ceo (inbox #9) |
| R65 | Privacy page, from R61's risk table: one line in IT and EN, "we list public venue information (name, address, website, shows) from venues' own sites and remove it on request", with the contact address. `legal-privacy` writes the wording, the CEO approves it in the PR (XS) | `/privacy` shows the line in both languages | client test for both strings + live `/privacy` check after deploy | ready (must merge before R21) |

## Later

- Google Play release — only at the store trigger in `CHARTER.md`. iOS after. **Blocked by R48.**
- **R48** **CEO:** decide the product name before the first store submission, domain, logo or trademark (added 2026-12-13; aim for the week of 2026-12-15, using first-week signals).
  - Name clearance (2026-12-13, not legal advice) rated the risk low for the web app, medium for store listings, and medium for an EU filing of our own.
  - Tokyo Art Beat (Art Beat, Inc., owned by Sony Music Entertainment Japan since 2025-05) and NYArtBeat are exhibition-listing apps in the same store category.
  - "Art Beat Milano" is a Milan event venue (Via Savona 97). ARTBEAT is a K-pop group.
  - EUIPO checks found only ARTBEAT EUTM 018114892 (class 15) live. Not checked: Madrid designations covering the EU, UIBM, USPTO, J-PlatPat.
  - Options, each with its cost:
    1. Keep "ArtBeat" and pay for a lawyer's clearance search (~€300–1,500).
    2. Keep it with a distinctive coined qualifier (€0; not "Milano").
    3. Rename (cheapest before any store submission).
  - Done when the decision is in `DECISIONS.md`. A rename becomes its own engineer + growth task: UI strings, manifest, share tags, store listing draft, email.
- Venue self-submission form (galleries add their own shows) — the fallback for gallery shows if R7f is a "no". Becomes the next task once R26a-c put ~145 galleries on the map and fewer than a quarter have shows.
- **R47** Web push closing reminders (CEO asked 2026-12-13, after launch). Today the web offers "Remind me before it closes" as a calendar (.ics) event (R10), and the native apps schedule a local notification. Real web push needs VAPID keys, a push-subscription table (personal data: RLS, privacy page update, `legal-privacy` review), a nightly sender, and a permission prompt. On iOS it works only for an installed PWA. **Trigger:** first-week usage shows people use the calendar reminder (`analyst`, R13). Then `product-manager` splits it into session-sized tasks: schema and privacy, subscribe UI, sender job.
- **R51** **CEO:** move the Render API to Frankfurt (suggested in the 13 Dec launch check; the current region is not recorded in the repo, so the gain is unknown). Render can't change a service's region: it means a new service, a new API URL, `VITE_API_URL` and `CLIENT_URL` changes, and about an hour of CEO time during the launch push. **Trigger:** after R38a, if a phone on a warm API still takes over 1 s per screen. Not this week.
- Custom domain — a CEO cost decision (~€10/yr); the free `*.pages.dev` URL is fine to launch.
- Second city — not this quarter.
