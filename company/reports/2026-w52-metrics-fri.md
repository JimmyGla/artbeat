# Metrics 2026-w52, Friday update (measured 2026-12-25)

Measured on Friday 25 Dec, 16:03 to 16:15 UTC, for the weekly review. It updates `2026-w52-metrics.md` (Monday 21 Dec). Sources:
- The public API `artbeat-server.onrender.com`: `/health`, `/ready`, `/api/cities/milan/exhibitions` (with and without `includeEnded=true`) and `/venues`. All returned 200 with no cold start (0.3 to 1.9 s).
- The GitHub REST API: Actions runs for `refresh-data.yml` and `uptime.yml` since 21 Dec, the job logs of the nightly refreshes, and the PR list.
- `company/coverage.md` (venue side: 4 Dec reading), `company/ROADMAP.md`, `reports/2026-w52-data.md` (23 Dec).

Not reachable from this session:
- Telemetry report: no `server/.env` or `DATABASE_URL`, and no R53 line from the CEO in the repo. The T2 row uses only the total row count that the nightly prune step prints in the refresh log.
- Render and Supabase dashboards, and `artbeat.pages.dev`.
- The `refresh-log` artifacts (the proxy refuses GitHub's artifact storage), so the reconcile detail (which rows were withdrawn, and when) was not read. The job logs were readable.
- The venue sites: not tried.

| Target | Goal | Fri 25 Dec | Mon 21 Dec | Trend | Source |
|---|---|---|---|---|---|
| T1 Web app live, PWA, shareable | live by 14 Dec (M1) | **Met on the CEO's evidence, still not verified from here.** No Lighthouse PWA run recorded (R50). Nothing merged since 17 Dec | same | flat | launch-check report, PR list |
| T2 Weekly active users | >= 100 | **Exact number unknown** (no telemetry report). **Upper bound: at most 1 recorded install** from 18 Dec 04:25 to 25 Dec 04:25 UTC, because the table gained only 1 row (125 to 126). Undercounts real visitors, see T2 note | unknown (same method, 14 to 21 Dec: at most 11) | down (on the bound) | refresh logs, "Rows: N total" |
| T3 Week-2 return | >= 25% | **unknown**: R13 is not built, no branch and no PR. No telemetry row was added from 21 Dec 04:25 to 25 Dec 04:25, so no return is recorded yet for the 14 Dec cohort | unknown | n/a | refresh logs, branch and PR list |
| T4 Coverage, top 40 venues | >= 80% (M2 was 21 Dec, missed) | **Official 25/49 = 51%** (4 Dec). **Indicative 29/49 = 59.2%.** Gap to 80%: 11 shows. Master list: 39 of 377 live (17 Dec, not re-counted) | 51% / 59.2% | flat | `coverage.md`, API 25 Dec |
| T5 Nightly refresh | >= 6 of 7 nights, every source | **Workflow 7 of 7 nights green (19 to 25 Dec). Ambrosiana 4 of 7: not met.** It returned 0 links on 19, 22 and 24 Dec. The other five sources returned rows every night | 7 of 7; Ambrosiana 4 of 7 | flat (not met) | Actions: `refresh-data.yml` + logs |
| T5 Expired shows | 0 | **0 of 86** (`endsOn` before 25 Dec) | 0 of 87 | flat (met) | API 25 Dec |
| Entries without art forms | no target | **23 of 86 (27%)** | 25 of 87 (29%) | flat: nothing was fixed, see Content | API 25 Dec, audit in the log |
| Uptime (supports T5) | no target | **225 runs since Monday's reading (07:50 UTC), 0 failures** (209 dispatches, 16 cron) | 362 runs, 0 failures | flat | Actions: `uptime.yml` |

## T5: links per source, per night

Rows kept are in brackets where they differ from links. `failed` was 0 for every source every night.

| Source | Mon 21 | Tue 22 | Wed 23 | Thu 24 | Fri 25 |
|---|---|---|---|---|---|
| arte.it | 69 | 70 | 70 | 69 | 69 |
| triennale | 13 (6) | 14 (6) | 14 (6) | 14 (6) | 14 (6) |
| **ambrosiana** | 3 | **0** | 3 | **0** | 3 |
| pinacotecabrera | 3 | 3 | 3 | 3 | 3 |
| palazzocitterio | 3 | 3 | 3 | 3 | 3 |
| bibliotecabraidense | 1 | 1 | 1 | 1 | 1 |
| **Total links (kept)** | 92 (85) | 91 (83) | 94 (86) | 90 (82) | 93 (85) |

- **Run times.** Every refresh started at 04:15:15 UTC and finished by 04:26. The later cron runs on 22 to 25 Dec all printed "Skipped: data was already refreshed in the last 20 hours", so nothing was crawled twice.
- **Ambrosiana flaps.** Links per night, 15 to 25 Dec: 3, 0, 0, 3, 0, 3, 3, 0, 3, 0, 3. That is 5 misses in 11 nights. The zeros still count as success, so nothing alerted. The cause is unknown (R56); the WARN is R49. Neither is built.
- **No show was lost to the flaps.** All 3 Ambrosiana shows are visible. `reconcile` ignores a source that returned nothing.

## T2 note: what the row count can and cannot say

- **Rows in the telemetry table at each nightly prune:** 14 Dec 115, 15 to 17 Dec 118, 18 Dec 125, 19 to 25 Dec 126. No row was old enough to prune, and nothing else in the code deletes rows.
- **Why it is an upper bound.** "Distinct installs" in the report counts installs with at least one row created in the window, so it cannot exceed the rows added. Rows include errors as well as events.
- **Why it undercounts visitors.** Nothing is sent until the first-run notice has been shown, so the first `app_opened` is dropped. Opted-out users send nothing. In the client, only opening the app, searching, "near me", saving and reminders are wired up; viewing a show is not. Someone who visits once and browses may leave no row.
- **Not ruled out:** a fault in sending or storing. The client ignores send errors, and the endpoint answers 202 even when the write fails. I did not send a test event to production.

## T4 note

Same method as Monday: temporary shows open today, capped at the 4 Dec on-site count.
- **Unchanged:** Palazzo Reale 5, Triennale 4 (5 in ArtBeat), Brera 3, Citterio 3, Gallerie d'Italia 3, Ambrosiana 2 (3 in ArtBeat since "Tramaturgie artistiche" opened on 22 Dec), Diocesano 2, Permanente, MUNAF, Duomo, PAC, Poldi, Bagatti and Pomodoro 1 each. Total 29.
- **Still 0:** Scala 3, ADI 4, Rovati 4, ICA 2, MEET 1, De Carlo 1, Marconi 1 (Butzer opens 14 Jan).
- The venue side is three weeks old (R43 not done), so the real figure may differ.

## Content

- **86 entries:** 71 temporary and 15 permanent. 67 temporary shows are open (Monday 67) and 4 are upcoming (Monday 5). 64 venues (Monday 63), 50 with a visible entry (same).
- **Net change since Monday, 87 to 86:**
  - Added, both upcoming: Cannarella at Casa Museo Spazio Tadini (13 Jan), Yuval Avital at BUILDING (20 Jan).
  - Ended: "De Sanguine" at BKV Fine Art (23 Dec).
  - Newly hidden, although they open on 21 Jan: Wade Guyton at Fondazione Prada and Michele Ciacciofera at Biblioteca Braidense.
- **Hidden shows with a future end date: 10** (the 23 Dec data run listed 8). One is the deliberate Olmi hide. The other nine are the seven in the data report plus Guyton and Ciacciofera. I could not check whether arte.it still lists those two; #66 (R54) restores a row only once its source lists it again.
- **Art forms: 25 to 23 is not an improvement.** One of the two ended (De Sanguine) and the other was hidden (Ciacciofera). The 23 left include Matisse (MUDEC), Picabia (Palazzo Reale), Sheila Hicks (PAC) and all 3 Ambrosiana shows.
- **Ending soon:** Alex Da Corte at Fondazione Prada (31 Dec), then three on 6 Jan (Building Gallery, GAM, Ambrosiana).
- **Formats:** 82 exhibitions, 2 performances, 1 workshop, 1 talk.

## Delivery

- **Nothing has merged since 17 Dec.** `main` is `edb2c24`. The live API is `cc61963`, and only `company/` files differ between them, so the API runs current code. `/ready` reports the database up.
- **6 open PRs, all with green CI.** Code: #66 (R54), #67 (R58), #71 (R20). Company and docs: #68, #69, #70. The 3-code-PR limit is reached.
- **R13 has not started**, two days before its 27 Dec merge deadline.

**What moved:** uptime stayed clean (225 of 225) and every nightly run was on time. Two upcoming shows were added, but two others were hidden.

**What didn't:** T4 is flat, Ambrosiana still misses T5, nothing merged, and telemetry gained no rows after 19 Dec 04:24.

**What I'd change:**
1. **Check telemetry before reading T2 or T3.** The CEO opens the live app twice, accepts the notice, searches once, then runs R53. If the table does not grow, sending is broken; if it does, recorded use really is close to zero and M3 (the launch push) is the priority, not measurement.
2. **Merge #66 first.** The hidden list grew from 8 to 10 in two days, and the merge also frees a code PR slot.
3. **Decide on R13 now.** If it cannot merge by 27 Dec, the 28 Dec reading slips. The data is not lost (90-day retention), so the 14 Dec cohort can be read later.
4. **Build R49, then R56.** Ambrosiana has missed 5 of 11 nights without an alert.
5. **Add one line to R62** (count first visits), through the product-manager: also wire up the already allowed `exhibition_viewed` event, so that one-visit users count in T2. The privacy page already lists it and the schema does not change; `legal-privacy` still reviews.
