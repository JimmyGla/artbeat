# Roadmap

Owned by `product-manager`. Each task fits one Claude Code session and says how
"done" is verified. `/build-task` picks the first `ready` task from the top.

Status: `ready` · `in-progress (PR link)` · `review (PR link)` · `blocked (why)` · `done (PR link)` · `ceo` (needs the CEO, not code)

> Re-planned 2026-11-30 (week 49) against `origin/main` and the live API.
> Strategy: **web app first, €0 budget** (`CHARTER.md`).
> 2026-12-04: CEO decision to put every place on the master list in ArtBeat; see "Next — the master list" below (R20 to R33).

## Now — web launch blockers (M1 = 2026-12-14)

Order for week 2026-w49 is the order below. Verified 2026-11-30: `origin/main` = `14ab0eb` = live `/health.commit`; `/ready` ok. Public site liveness could not be checked from the planning sandbox (proxy blocks `artbeat.pages.dev`).

| ID | Task | Done when | Verified by | Status |
|---|---|---|---|---|
| R3b | **CEO:** one-time Cloudflare Pages "connect repo" following `DEPLOY.md` §2b, then set `CLIENT_URL` on Render to the pages.dev URL | the pages.dev URL loads the map with data on a phone | phone check; `curl -I` on the URL; no CORS errors | ceo (inbox #2) |
| R4 | Installable PWA: manifest, icons, service worker, saved list for Render cold starts | installable on Android Chrome and iOS Safari; map never blank on a cold API | Lighthouse PWA + client test + phone check | done (PR #24, merged 2026-11-30; phone check still pending) |
| R8 | Shareable links with previews. Routes `/exhibition/:id`, `/event/:id`, `/venue/:id` already exist; missing are per-page title/description/OG tags that WhatsApp/Telegram can read (the SPA serves one static `index.html`). Use a Cloudflare Pages Function (or equivalent, free) that injects OG tags for those routes | pasting a show link in WhatsApp/Telegram shows title, description, image | function unit test + manual paste on the live URL | review (PR #27; CEO merges) |
| R10 | Web reminders: check whether current local reminders work on the web; if not, fall back to "add to calendar" (.ics) | a user can get reminded of a closing show on web | client test + phone check | review (PR #29) |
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
| R11 | Coverage list: the 40 most-visited Milan venues, each with its site, a source (or "none") and a robots/terms note. Check the unverified gaps: Gallerie d'Italia, PAC, Feltrinelli, Ambrosiana, Stelline | `company/coverage.md` exists; T4 baseline stated | review by `data-editor` | review (PR #31; CEO merges) |
| R6 | Per-source scrape report: rows found / upserted / failed per source, printed by `refresh.sh` | each nightly run shows per-source counts | workflow log | review (PR #34; CEO merges) |
| R17 | Count permanent collection entries separately from temporary shows in `/data-health` and `auditData`, so T4 isn't padded | report prints temporary vs permanent per venue | server test | review (PR #35; CEO merges) |
| R18 | `auditData` alerts: venues with zero current shows (today Deodato Arte, Galleria Crédit Agricole, GióMARCONI, Rotonda della Besana) and shows missing `artForms` (20 of 79) | alerts appear in the nightly log | server test | ready |
| R7 | Per-venue source adapters, one venue per task (R7a, R7b ... created from R11's ranked gaps). Each: check robots/terms and flag to `legal-privacy` before writing; saved HTML fixture + unit test. Thin today: Palazzo Reale 4, Fondazione Prada 3, Hangar 3, MUDEC 2 (MUDEC and Prada block us, PR #16, so likely "none") | source returns at least its venue's current shows | `/data-health` + fixture test | ready (ranked gaps in `coverage.md`; start with R7a) |
| R7a | Grande Brera adapter: pinacotecabrera.org + palazzocitterio.org `/mostre-ed-eventi/mostre/` (same WordPress build; check Braidense too). Today 2 of Brera's 3 current shows missing, and arte.it's "Mantegna e Bellini visti da Olmi" (2013–2030) is a stale non-show | adapter returns the 3 + 3 current shows; stale row gone | fixture test + `/data-health` | ready |
| R7b | Pinacoteca Ambrosiana adapter (`/eventi/tutti-gli-eventi/`, items of type "Mostra"). 2 current shows, 0 in ArtBeat, ~500k visits/yr | both current shows listed | fixture test | ready |
| R7c | Museo Teatrale alla Scala adapter (`museoscala.org/it/mostre.html`, "Mostre in corso"; `/api/` is disallowed). 3 current, 0 in ArtBeat | 3 shows listed | fixture test | ready |
| R7d | ADI Design Museum adapter (`/mostre/mostre-temporanee/`). 4 current, 0 temporary in ArtBeat | 4 shows listed | fixture test | ready |
| R7e | Fondazione Luigi Rovati adapter (`/it/appuntamenti-e-mostre/mostre/`, robots crawl-delay 3). 4 current, 0 in ArtBeat | 4 shows listed | fixture test | ready |
| R7f | **legal-privacy:** may we take gallery show facts (title, dates, gallery, link) from artaround.info (37 current Milan gallery shows, 3 in ArtBeat)? No terms page found; it's an independent editorial project, so likely ask the editors | written yes/no in `coverage.md`; adapter task only if yes | `legal-privacy` note | ready |
| R7g | **legal-privacy + data-editor:** Comune di Milano sites (Castello, Novecento, GAM, Fabbrica del Vapore, Archeologico, Boschi Di Stefano, comune.milano.it) return 403 to ArtBeatBot, robots.txt included. Ask the Comune to allow the bot, or find an open-data / YesMilano feed of civic shows | a permitted source for civic shows, or a documented "no" | `coverage.md` update | ready |
| R11b | Add the T4 re-count to `/data-health`, using the `coverage.md` method (baseline 2026-12-04: 25/49 = 51%). Asking Regione Lombardia and the Comune for per-venue visit figures is a separate `ceo` call | `/data-health` prints T4 with the coverage.md method | `/data-health` output | ready |
| R12 | "This weekend" and "Closing soon" views | both filters in list and on map | client tests + phone check | ready |
| R13 | Retention metric in `telemetry:report` (week-1 to week-2 return) | report prints T3 | server test | ready |
| R14 | Italian/English UI parity | every string in both languages | client test for missing keys | ready |
| R15 | SEO basics: sitemap of current shows and venues; meaningful HTML for them (can share the R8 function) | sitemap lists current shows | build check | blocked (needs R8) |
| R19 | Uptime: GitHub's cron runs `uptime.yml` about every 6 h, not 30 min, and `refresh-data` fires about 13:00 UTC, not 04:15. Fix: Cloudflare Worker `ops/scheduler` dispatches both on time (PR pending); the CEO then does the one-time setup in `DEPLOY.md` §6 (token + connect, ~10 min) | Uptime runs every 30 min, refresh at ~04:15 UTC | Actions tab: `workflow_dispatch` runs on schedule | review (PR pending), then ceo (`DEPLOY.md` §6) |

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

**Before 14 Dec (M1), only what cannot hurt the launch:** R20 (invisible
schema), R21 (seeder + 17 museums and house museums), and R22/R23 if capacity
allows (wave 1: existing kinds, Venues tab only). **After 14 Dec:** the
designer spec and places layer (R24, R25), then wave 2 data (galleries,
churches, architecture, public and street art, shops), fairs, metrics. Why not
more before launch: R25 is client work on the map and Venues tab ten days
before launch, and the PR queue is already full (#27, #29, #31, #34, #35, #37).
Wave 2 data can be written and reviewed any time; it only goes live when
R25 raises the wave in the seeder.

| ID | Task | Done when | Verified by | Status |
|---|---|---|---|---|
| R20 | Schema, add only: `VenueKind` gains `PUBLIC_ART` and `ARCHITECTURE`; `ExhibitionFormat` gains `FAIR`. One migration, no data change, nothing uses them yet (Postgres cannot use a new enum value in the transaction that adds it). Add labels, icons and colours for the new kinds in `format.ts`, `VenueCard.tsx` and `ExhibitionCard.tsx` (unknown kinds already fall back to a pin). **Before launch** | migration applies on a fresh DB and on a copy of production; `/ready` still ok after deploy; the new kinds render with a label | server tests + typecheck; CI Docker boot; client test for the labels | ready |
| R21 | Places registry and seeder. `server/data/places.json` (`masterId` from `master-list-tracking.md`, name, kind, address, website, one-line description in our own words, `wave`) and `scripts/seedPlaces.ts`, modelled on `seedPermanent.ts`: idempotent, matches an existing venue by normalized name or website host, geocodes only new or changed addresses with `geocode.ts`, **skips and lists** any place whose geocode fails (no placeholder pins), never sets opening hours, never overwrites fields a scraper already filled. Constant `PLACES_WAVE = 1`; wave-2 rows stay unseeded. New `refresh.sh` stage after "seed permanent". Content: the 17 wave-1 rows tagged R21 in the tracking table (13 museums, 4 house museums). **Before launch** | `npm run db:seed-places -- --dry` lists the 17; after the next nightly all 17 are in `/venues` with real coordinates and `isPlaceholder=false`; the Venues tab still loads fast on a phone | seeder unit test (matching, wave filter, geocode-failure path, mocked geocoder) + registry validation test (unique `masterId`, valid kind, https URL, non-empty address, id exists in tracking file) + live `/venues` check + phone check | ready |
| R22 | **data-editor:** add the 34 Fondazioni and archivi rows tagged R22 to `places.json` (wave 1): address from the place's own site, kind, website, description; update their rows in `master-list-tracking.md`. A row with no findable address stays `planned` with the reason. May slip past M1 | 34 rows (or each missing one explained); registry test passes; after nightly they are in `/venues` | registry test; spot-check 5 coordinates against the address; tracking table updated | blocked (needs R21: the registry file format) |
| R23 | **data-editor:** same for the 26 Centri culturali e spazi indipendenti rows tagged R23 (kinds: `ARTIST_RESIDENCY` for Viafarini, Casa degli artisti, Open Care; `OTHER` otherwise). May slip past M1 | 26 rows in `places.json`; registry test passes; in `/venues` after nightly | registry test; spot-check 5 coordinates; tracking table updated | blocked (needs R21: the registry file format) |
| R24 | **designer:** spec the places layer so ~300 permanent places never bury the shows. Decide: default map = what's on now (as today); a "Places" toggle adds quiet pins for places with no current show, clustered; pin style per group (exhibition spaces, churches, architecture, public art); Venues tab group chips; what a venue page shows with zero shows (address, description, website, no hours); IT/EN labels; 375 px phone layout. **Start now, ships after launch** | `company/design/places-layer.md` with a screen-by-screen spec an engineer can build without questions | review by `product-manager`; CEO sees one mock or text wireframe | ready |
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

- Google Play release — only at the store trigger in `CHARTER.md`. iOS after.
- Venue self-submission form (galleries add their own shows) — the fallback for gallery shows if R7f is a "no". Becomes the next task once R26a-c put ~145 galleries on the map and fewer than a quarter have shows.
- Custom domain — a CEO cost decision (~€10/yr); the free `*.pages.dev` URL is fine to launch.
- Second city — not this quarter.
