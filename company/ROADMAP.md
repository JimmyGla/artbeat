# Roadmap

Owned by `product-manager`. Each task fits one Claude Code session and says how
"done" is verified. `/build-task` picks the first `ready` task from the top.

Status: `ready` · `in-progress (PR link)` · `review (PR link)` · `blocked (why)` · `done (PR link)` · `ceo` (needs the CEO, not code)

> Re-verified 2026-12-07 (week 50): R6, R8, R10, R11, R17 merged (R19 code merged, not deployed: needs the CEO, DEPLOY.md §6); R7a merged 2026-12-10 (PR #41). The w50 visible-work plan (R34 to R41, PR #42) is merged; the master venue list R20 to R33 is in open PR #38. Open agent PRs #36 to #40 and #43 wait for the CEO.

> Top 3 gaps, week 50 (by venue visits x missing shows): (1) Grande Brera + Ambrosiana, 4 current shows missing at ~1M visits a year combined: build R7a then R7b; (2) Comune di Milano civic venues (Castello ~500k visits, Novecento, GAM, Fabbrica): blocked, R7g; (3) Scala, ADI, Rovati, 11 current shows, 0 listed: R7c, R7d, R7e. T4 stays at 51% until these ship.
> w50 visible work added 2026-12-04 (see below).
> Re-planned 2026-11-30 (week 49) against `origin/main` and the live API.
> Strategy: **web app first, €0 budget** (`CHARTER.md`).
> 2026-12-04: CEO decision to put every place on the master list in ArtBeat; see "Next — the master list" below (R20 to R33).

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
| R34 | Discover opens on what's on: sort temporary shows first (closing soonest, then newest start), permanent collections behind a "Permanent collections" chip/section; the count counts what's shown, e.g. "68 exhibitions" (S) | first screen of Discover on a 375 px viewport shows only temporary shows with photos; permanent ones appear only after choosing the chip; count matches the list | client test on the sort and count + phone check against live data | review (PR pending) |
| R35 | Compact Discover header: one row of quick chips; medium, date and Near me move into a Filters sheet like the map's; header hides on scroll down; search placeholder fits (not "Search wha"); tap targets 44 px (S) | sticky header is under ~200 px tall at 375x812 (today ~520 of 1015); filters still reachable and work; no truncated placeholder | client test + phone screenshot | review (PR #60) |
| R36 | Cards are real links: each card an anchor to `/exhibition/:id` (long-press, open in new tab, crawlers can follow); Save is its own 44 px target and doesn't navigate (S). Supports R8 and R15 | a card is an `<a href>` in the DOM; Save toggles without leaving the list; keyboard focus order sane | client test (role link, href) + phone check | ready (after R35) |
| R12 | "This weekend" and "Closing soon" quick chips on Discover (Sat-Sun of the current week, Milan time; ends within 7 days); put the date-range helper in a shared module for R37 (M) | both chips filter the list correctly; weekend logic tested at Friday, Sunday and Monday | client tests with fixed dates + phone check | done (#56, merged 2026-12-13) |
| R38 | Map never blank on a cold API (reopens R4's promise): paint cached shows or a skeleton at once; "Tap a pin" hint; label pins or add a small legend; shrink the diagnostics notice to a small non-blocking strip (it covers the bottom third today) (M) | with the API asleep, the map shows cached shows or a skeleton within 1 s and a friendly "waking up" line, never an empty spinner; the notice covers under ~10% of the screen | client test with a mocked slow API + phone check on a cold Render | review (PR #62) |
| R39 | Compact map pin sheet: photo as a thumbnail, title, dates, price, distance if known, Save and "View details" all visible without scrolling (sheet under ~40% of the screen) (S) | on 375x812 the sheet shows dates, price and "View details" in view; Save works from it | client test + phone screenshot | ready (after R38) |
| R14 | Italian UI, part 1: i18n layer, language switch (default from the browser), `<html lang>` follows, every string on Discover, map, cards and exhibition detail in both languages (M) | switching language changes those screens; no raw keys visible; `lang` attribute updates | client test for missing keys + phone check | done (#56, merged 2026-12-13; R40's first-user screens and the privacy policy included. Follow-up #58, merged: art-form, city and country names from the API shown in Italian via `client/src/lib/dataNames.ts`) |

Not in w50, queued behind it: **R37** map "Today" / "This weekend" / "Closing soon" chips (done: #57, merged 2026-12-13); **R40** i18n part 2: venue, event, saved, settings, privacy, error strings (M, after R14); **R41** login-free saving: local-first saves on the device, sign-in optional (sync is a later task); ready after R14 (CEO decided 2026-12-04, `DECISIONS.md`).

**What w50 displaces:** R13 (retention metric: needed for T3 only at M4, late Jan; the CEO can run `telemetry:report` meanwhile), R18, R11b and the remaining R7c-R7e adapters (content tasks that keep their order, but start after the visible work unless the CEO says otherwise). R7a, R11, R6 and R17 are merged and R7b is in review (PR #40); they are unaffected. The places work (R20-R33, PR #38) is not scheduled against these; R25 (places layer) should wait for R38 and R39 so the map files are not changed twice.

## Post-launch — design the core flow (week of 2026-12-15; added 2026-12-11)

CEO decision 2026-12-11: after the web launch, the designer builds a clickable prototype of the core flow with Claude Design, the CEO approves it once, and the team builds it in small PRs. **Not before launch:** the launch blockers and w50 visible work above come first. Scope is the core flow only (open the app → see a show this weekend → open it → save or share), not every screen.

| ID | Task (size) | Done when | Verified by | Status |
|---|---|---|---|---|
| R44 | **Designer:** clickable prototype of the core flow in Claude Design, at 375x812, Italian and English. Start from screenshots of the live app and the existing colours and type in `client/src/index.css`, so it can be built in this codebase. Use first-week usage numbers if the analyst has them. Mark which screens change versus R35 to R41 (M) | prototype link plus a one-page note (what changes, why, which charter target) in `CEO_INBOX.md` | CEO opens the prototype on a phone | ready (after M1, 2026-12-14) |
| R45 | **CEO:** approve, change or reject the R44 prototype | decision recorded in `DECISIONS.md` | the decision entry | ceo (after R44) |
| R46 | **Product manager:** slice the approved prototype into tasks of one session each, with the designer. Replace or amend any unbuilt R35 to R41 task it covers instead of duplicating it. Each build task names the prototype screen it matches (S) | new tasks in this file, ordered, each reviewable in 10 minutes | designer checks each build PR against the prototype | blocked (needs R45) |

If the designer subagent can't reach the Claude Design tools, it says so in its report and the main session builds the prototype from the designer's spec.

## Next — content you can trust (M2 = 2026-12-21) and worth opening twice

R11 and R6 are merged; the content tasks below follow the w50 visible work unless the CEO says otherwise.

| ID | Task | Done when | Verified by | Status |
|---|---|---|---|---|
| R11 | Coverage list: the 40 most-visited Milan venues, each with its site, a source (or "none") and a robots/terms note. Check the unverified gaps: Gallerie d'Italia, PAC, Feltrinelli, Ambrosiana, Stelline | `company/coverage.md` exists; T4 baseline stated | review by `data-editor` | done (PR #31, merged 2026-12-04; baseline 25/49 = 51%) |
| R6 | Per-source scrape report: rows found / upserted / failed per source, printed by `refresh.sh` | each nightly run shows per-source counts | workflow log | done (PR #34, merged 2026-12-02) |
| R17 | Count permanent collection entries separately from temporary shows in `/data-health` and `auditData`, so T4 isn't padded | report prints temporary vs permanent per venue | server test | done (PR #35, merged 2026-12-04) |
| R18 | `auditData` alerts: venues with zero current shows (today Deodato Arte, Galleria Crédit Agricole, GióMARCONI, Rotonda della Besana) and shows missing `artForms` (20 of 79) | alerts appear in the nightly log | server test | review (PR pending) |
| R7 | Per-venue source adapters, one venue per task (R7a, R7b ... created from R11's ranked gaps). Each: check robots/terms and flag to `legal-privacy` before writing; saved HTML fixture + unit test. Thin today: Palazzo Reale 4, Fondazione Prada 3, Hangar 3, MUDEC 2 (MUDEC and Prada block us, PR #16, so likely "none") | source returns at least its venue's current shows | `/data-health` + fixture test | ready (ranked gaps in `coverage.md`; R7a done, R7b in review) |
| R7a | Grande Brera adapter: pinacotecabrera.org + palazzocitterio.org `/mostre-ed-eventi/mostre/` (same WordPress build; check Braidense too). Today 2 of Brera's 3 current shows missing, and arte.it's "Mantegna e Bellini visti da Olmi" (2013–2030) is a stale non-show | adapter returns the 3 + 3 current shows; stale row gone | fixture test + `/data-health` | done (PR #41, merged 2026-12-10; live data check pending the next nightly refresh) |
| R7b | Pinacoteca Ambrosiana adapter (`/eventi/tutti-gli-eventi/`, items of type "Mostra"). 2 current shows, 0 in ArtBeat, ~500k visits/yr | both current shows listed | fixture test | review (PR #40) |
| R7c | Museo Teatrale alla Scala adapter (`museoscala.org/it/mostre.html`, "Mostre in corso"; `/api/` is disallowed). 3 current, 0 in ArtBeat | 3 shows listed | fixture test | ready |
| R7d | ADI Design Museum adapter (`/mostre/mostre-temporanee/`). 4 current, 0 temporary in ArtBeat | 4 shows listed | fixture test | ready |
| R7e | Fondazione Luigi Rovati adapter (`/it/appuntamenti-e-mostre/mostre/`, robots crawl-delay 3). 4 current, 0 in ArtBeat | 4 shows listed | fixture test | ready |
| R7f | **legal-privacy:** may we take gallery show facts (title, dates, gallery, link) from artaround.info (37 current Milan gallery shows, 3 in ArtBeat)? Verdict 2026-12-04: **ASK FIRST**, no scraping until the editors reply in writing. Note and draft email: `company/legal/R7f-artaround.md` | written yes/no in `coverage.md`; adapter task only if yes | `legal-privacy` note | ceo (send the email to contact@artaround.info, then paste the reply into the note) |
| R7g | **legal-privacy + data-editor:** Comune di Milano sites (Castello, Novecento, GAM, Fabbrica del Vapore, Archeologico, Boschi Di Stefano, comune.milano.it) return 403 to ArtBeatBot, robots.txt included. Ask the Comune to allow the bot, or find an open-data / YesMilano feed of civic shows | a permitted source for civic shows, or a documented "no" | `coverage.md` update | review (PR #39: no permitted feed, request drafted) |
| R11b | Add the T4 re-count to `/data-health`, using the `coverage.md` method (baseline 2026-12-04: 25/49 = 51%). Asking Regione Lombardia and the Comune for per-venue visit figures is a separate `ceo` call | `/data-health` prints T4 with the coverage.md method | `/data-health` output | ready |
| R13 | Retention metric in `telemetry:report` (week-1 to week-2 return) | report prints T3 | server test | ready |
| R15 | SEO basics: sitemap of current shows and venues; meaningful HTML for them (can share the R8 function) | sitemap lists current shows | build check | blocked (needs R8) |
| R19 | Uptime: GitHub's cron runs `uptime.yml` about every 6 h, not 30 min, and `refresh-data` fires about 13:00 UTC, not 04:15. Fix: Cloudflare Worker `ops/scheduler` dispatches both on time (PR pending); the CEO then does the one-time setup in `DEPLOY.md` §6 (token + connect, ~10 min) | Uptime runs every 30 min, refresh at ~04:15 UTC | Actions tab: `workflow_dispatch` runs on schedule | ceo (DEPLOY.md §6 setup); code merged in PR #30 |
| R42 | Data quality from the w50 audit (`reports/2026-w50-data.md`): 22 of 82 shows lack `artForms` (R18 alerts on it; this fixes the data or the mapper); 5 entries are not EXHIBITION format (a Matisse "workshop" at MUDEC, Brera's "Cento anni" as OPENING, 2 performances, 1 talk) and count in T4 only if they are shows; 3 multi-year "temporary" shows (Morandini 2023-2028, Metrologia 2025-2028, Women for Women 2026-2029) may be permanent | each case decided and fixed or documented; `coverage.md` states which formats count for T4 | server test + `/data-health` | ready |
| R43 | Re-count T4 from a machine that can reach the venue sites (the w50 sandbox blocks all of them, so on-site counts are still the 12-04 reading). Include Castello, Novecento, GAM and the other blocked venues only if R7g gives permission | `coverage.md` "On site" column dated within 7 days | `/data-health` from a networked session | ready |

## Next — the master list: every place on it lives in ArtBeat

CEO decision 2026-12-04 (`DECISIONS.md`): ArtBeat holds every place on
[`luoghi.md`](luoghi.md) (the master list, 387 lines, 377 unique places and
dated events), not only dated shows. The row-by-row proof that nothing is
dropped is [`master-list-tracking.md`](master-list-tracking.md): 37 in ArtBeat
today, 339 planned below, 1 blocked, 10 duplicates merged.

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
- **Galleries (145) scale in two steps.** First as places (R26a-c, no scraping),
  so they are findable and on the map. Their shows come from the artaround
  decision (R7f); a gallery's own site is not worth an adapter each. Venue
  self-submission is the fallback (see Later).

**Nothing in R20-R23 ships before 14 Dec (M1).** CEO decision 2026-12-10: no
migration and no new seeder before launch; launch scope stays as is. **After
14 Dec, in this order:** R20 (schema), R21 (seeder + 17 museums and house
museums), R22/R23 (wave 1 data), with the designer spec R24 in parallel (it
changes no code and may start now); then the places layer (R25), wave 2 data
(galleries, churches, architecture, public and street art, shops), fairs,
metrics. Why: a migration and a new nightly stage ten days before launch add
risk for no launch gain, and the PR queue is already full. Wave 2 data can be
written and reviewed any time; it only goes live when R25 raises the wave in
the seeder.

| ID | Task | Done when | Verified by | Status |
|---|---|---|---|---|
| R20 | Schema, add only: `VenueKind` gains `PUBLIC_ART` and `ARCHITECTURE`; `ExhibitionFormat` gains `FAIR`. One migration, no data change, nothing uses them yet (Postgres cannot use a new enum value in the transaction that adds it). Add labels, icons and colours for the new kinds in `format.ts`, `VenueCard.tsx` and `ExhibitionCard.tsx` (unknown kinds already fall back to a pin). **After launch (CEO 2026-12-10), first of the master-list work** | migration applies on a fresh DB and on a copy of production; `/ready` still ok after deploy; the new kinds render with a label | server tests + typecheck; CI Docker boot; client test for the labels | later (after 14 Dec; CEO 2026-12-10) |
| R21 | Places registry and seeder. `server/data/places.json` (`masterId` from `master-list-tracking.md`, name, kind, address, website, one-line description in our own words, `wave`) and `scripts/seedPlaces.ts`, modelled on `seedPermanent.ts`: idempotent, matches an existing venue by normalized name or website host, geocodes only new or changed addresses with `geocode.ts`, **skips and lists** any place whose geocode fails (no placeholder pins), never sets opening hours, never overwrites fields a scraper already filled. Constant `PLACES_WAVE = 1`; wave-2 rows stay unseeded. New `refresh.sh` stage after "seed permanent". Content: the 17 wave-1 rows tagged R21 in the tracking table (13 museums, 4 house museums). **After launch (CEO 2026-12-10), after R20** | `npm run db:seed-places -- --dry` lists the 17; after the next nightly all 17 are in `/venues` with real coordinates and `isPlaceholder=false`; the Venues tab still loads fast on a phone | seeder unit test (matching, wave filter, geocode-failure path, mocked geocoder) + registry validation test (unique `masterId`, valid kind, https URL, non-empty address, id exists in tracking file) + live `/venues` check + phone check | later (after 14 Dec; needs R20 merged and deployed first; CEO 2026-12-10) |
| R22 | **data-editor:** add the 34 Fondazioni and archivi rows tagged R22 to `places.json` (wave 1): address from the place's own site, kind, website, description; update their rows in `master-list-tracking.md`. A row with no findable address stays `planned` with the reason. After launch (CEO 2026-12-10) | 34 rows (or each missing one explained); registry test passes; after nightly they are in `/venues` | registry test; spot-check 5 coordinates against the address; tracking table updated | later (after 14 Dec; needs R21: the registry file format) |
| R23 | **data-editor:** same for the 26 Centri culturali e spazi indipendenti rows tagged R23 (kinds: `ARTIST_RESIDENCY` for Viafarini, Casa degli artisti, Open Care; `OTHER` otherwise). After launch (CEO 2026-12-10) | 26 rows in `places.json`; registry test passes; in `/venues` after nightly | registry test; spot-check 5 coordinates; tracking table updated | later (after 14 Dec; needs R21: the registry file format) |
| R24 | **designer:** spec the places layer so ~300 permanent places never bury the shows. Decide: default map = what's on now (as today); a "Places" toggle adds quiet pins for places with no current show, clustered; pin style per group (exhibition spaces, churches, architecture, public art); Venues tab group chips; what a venue page shows with zero shows (address, description, website, no hours); IT/EN labels; 375 px phone layout. **Start now (no code), ships after launch** | `company/design/places-layer.md` with a screen-by-screen spec an engineer can build without questions | review by `product-manager`; CEO sees one mock or text wireframe | ready |
| R25 | Client places layer per R24: map pins for venues with no current show (from `GET /venues`, which already returns `lat`, `lng`, `kind`), distinct style and marker clustering, a Places toggle, group filter on the Venues tab, venue page with no shows. Raises `PLACES_WAVE` to 2 in the same PR. **After launch** | with wave 2 seeded, the default map looks like today's; toggling Places shows churches, architecture, galleries and public art; a venue with no show opens a useful page | client tests + phone check on a 375 px screen; map still usable at 1 000 pins | blocked (needs R24, R20, R21) |
| R26a | **data-editor:** galleries 1 of 3, the 45 Gallerie rows tagged R26a (wave 2): address from the gallery's own contact page (robots checked), kind `GALLERY`, website, description. Two Secci rows are two addresses of one gallery: keep both. Skip any row outside the Milan comune and flag it | 45 rows in `places.json`; registry test passes | registry test; 5 coordinate spot-checks; tracking table updated | blocked (needs R21: the registry file format) |
| R26b | **data-editor:** galleries 2 of 3, the 46 rows tagged R26b | 46 rows in `places.json` | same | blocked (needs R21: the registry file format) |
| R26c | **data-editor:** galleries 3 of 3, the 48 rows tagged R26c, including Pananti Atelier (the list gives only its site) | 48 rows in `places.json` | same | blocked (needs R21: the registry file format) |
| R27a | **data-editor:** churches, the 34 Chiese rows tagged R27a (`CHURCH`; includes the Duomo, Santa Maria delle Grazie, San Satiro...). Visiting hours are not recorded (never guessed) | 34 rows in `places.json` | registry test; spot-checks | blocked (needs R21: the registry file format) |
| R27b | **data-editor:** architecture, the 33 Architetture rows tagged R27b (`HISTORIC_BUILDING`; Torre Velasca, Bosco Verticale, Cascina Merlata and Bocconi as `ARCHITECTURE`; Teatro alla Scala as `THEATER`). Needs R20 merged for the new kind | 33 rows in `places.json` | registry test; spot-checks | blocked (needs R20 and R21) |
| R27c | **data-editor:** public and street art, the 29 rows tagged R27c (`PUBLIC_ART`). Needs the **location** of each work (the list gives only an article URL, often on mudec.it, which blocks our bot: use Lombardia Beni Culturali, ArtBonus, OpenStreetMap or the artists' own pages). Murals without a findable location stay `planned`. Museo dei Giovani Artisti (Idroscalo, outside Milan) waits for the CEO's scope answer | 28 rows in `places.json`, each pinned to a verifiable spot | registry test; spot-checks | blocked (needs R20 and R21) |
| R27d | **data-editor:** the 10 modern buildings at the end of the Chiese section (Sormani library, Monte Amiata, Pirelli 35, Marsotto Showroom, Montedoria, Torre Unipol, four modern churches) and the 4 shops with art (Gucci Flagship, Galleria Campari, Apple Piazza Liberty, Gucci Hub). Kind per place (`ARCHITECTURE`, `CHURCH`, `OTHER`) | 14 rows in `places.json` | registry test; spot-checks | blocked (needs R20 and R21) |
| R28 | Dated fairs, prizes and festivals. `server/data/curated-events.json` plus `scripts/seedEvents.ts`, modelled on `seedPermanent.ts`: each row is a `TEMPORARY` run with the official `startsOn`/`endsOn`, venue, `format: FAIR` (or `EXHIBITION` for prizes), `sourceName: 'curated'`, link to the organiser. Citywide events with no single venue (Fuorisalone, Design Week, Museo City, Drawing Week) attach to one `isPlaceholder` venue "Milano (various venues)": listed in Discover, never pinned. Past editions are never shown (existing `stillOn`) | `--dry` run prints the rows; a fair with dates appears in What's on and shares by link; an ended edition disappears | seeder unit test + live check after the nightly | blocked (needs R20) |
| R29 | **data-editor:** fill `curated-events.json` for the 14 fairs and prizes (REA, miart, MIA Photo Fair, (un)fair, Brocantage, Salone del Mobile, Fuorisalone, AMART, Milano Fashion&Jewels, Premio Cairo, Premio ACACIA, Milano Design Week, Milano Drawing Week, Museo City). Only dates the organiser has **published**; no dates yet means no row, plus a "check again on" date in the tracking table. Fairs held outside Milan (Salone at Rho, Brocantage at Novegro) wait for the CEO's scope answer | every fair with published 2027 dates is in the file with a source link; the rest have a re-check date | registry test + each date checked against the organiser's page | blocked (needs R28) |
| R30 | Master-list coverage metric: `/data-health` prints "master list: N of 377 places live in ArtBeat" (registry rows matched to venues by `masterId`/name) and lists registry rows that failed to geocode | the line appears in `/data-health` and the nightly log | server test + `/data-health` output | blocked (needs R21) |
| R31 | **data-editor:** from the live wave-1 venues, find which still have temporary shows we do not list (same method as `coverage.md`, robots and terms flagged to `legal-privacy`), rank them and open R7h, R7i... one venue each | ranked list in `coverage.md`; new R7 rows in this file | review by `product-manager` | blocked (needs R22, R23) |
| R32 | **data-editor:** permanent-collection entries (`permanent-collections.json`) for wave-1 museums and house museums that lack one (Ambrosiana, Poldi Pezzoli, Bagatti Valsecchi, Cenacolo, Diocesano, GAM, Castello museums...): first 12 per session, short, factual. Repeat as R32b if needed | 12 new entries; each venue shows a "permanent collection" card | `db:seed-permanent --dry`; data-health counts them as permanent (R17) | blocked (needs R21) |
| R33 | **CEO:** decide the metro-area rule for the few master-list places just outside the comune (MUNAF in Cinisello Balsamo, Museo dei Giovani Artisti at the Idroscalo, Salone del Mobile at Rho, Brocantage at Novegro). Recommendation: Milan comune only, except fairs that are marketed as Milan events (listed with the real venue) | one line in `DECISIONS.md` | CEO answer in `CEO_INBOX.md` | ceo (inbox #9) |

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
- Custom domain — a CEO cost decision (~€10/yr); the free `*.pages.dev` URL is fine to launch.
- Second city — not this quarter.
