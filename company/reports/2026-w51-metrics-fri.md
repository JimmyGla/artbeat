# Metrics 2026-w51, Friday update (measured 2026-12-18)

Measured on Friday 18 Dec 2026, 16:02 to 16:20 UTC, from a cloud session. Baseline ("last week" column) is the Monday report `2026-w51-metrics.md` (measured 14 Dec). Sources:
- Public API `artbeat-server.onrender.com`: `/health`, `/ready`, `/api/cities/milan/exhibitions` (with and without `includeEnded=true`) and `/venues`. All returned 200 in under 2 s (no cold start), 18 Dec 16:02 UTC.
- GitHub REST API (`gh api repos/JimmyGla/artbeat/...`): Actions runs of `refresh-data.yml` (11 to 18 Dec) and `uptime.yml` (11 Dec 16:00 to 18 Dec 16:00 UTC), the per-source scrape table and `telemetry:prune` line printed in each refresh log, and PRs #66 and #67.
- `company/coverage.md` (T4 baseline 4 Dec, indicative 16 Dec), `company/master-list-tracking.md` (17 Dec), `company/ROADMAP.md`.

Not reachable from this session:
- Telemetry report: no `server/.env` / `DATABASE_URL` here. **Telemetry not reachable from this session.** The only telemetry figure below is the aggregate total row count that the nightly `telemetry:prune` step prints in the public Actions log.
- `artbeat.pages.dev`: the egress proxy refused it (`connect_rejected`, HTTP 403), tried once.
- Venue websites: not tried (blocked in every earlier session; see `2026-w51-data.md`).

| Target | Goal | This week (Fri 18 Dec) | Last week (Mon 14 Dec) | Trend | Source |
|---|---|---|---|---|---|
| T1 Web app live, PWA, shareable | live by 14 Dec | Met on the CEO's 13 Dec launch check (unchanged). Not verifiable from here: `pages.dev` returned 403 via the proxy. API side healthy: `/health` 200, live commit `cc61963` (#64); `/ready` database up. No Lighthouse run recorded yet (R50, CEO task) | GO 13 Dec, not independently verified | flat | launch-check report; API 18 Dec; ROADMAP R50 |
| T2 Weekly active users | >= 100 | **unknown** (telemetry not reachable). Proxy only: the telemetry table held 115 rows on 14 Dec 04:25 and 125 rows on 18 Dec 04:25 UTC, so **10 events were stored in the first 4 days after launch** (all event types, all users). Not a user count; see note | not reachable | n/a (proxy suggests far below 100) | `telemetry:prune` line in refresh logs, runs 49210964357 and 50223261728 |
| T3 Week-2 return | >= 25% | **unknown.** R13 (retention in `telemetry:report`) is not built; the roadmap says it must merge by 27 Dec for the 28 Dec reading | not reachable | n/a | ROADMAP R13 |
| T4 Coverage, top 40 venues | >= 80% | **Official: 25/49 = 51%** (4 Dec venue-side count, still not re-counted, R43). **Indicative: 29/49 = 59%**, recomputed from today's API with the same caps: Palazzo Reale 5, Triennale 4 (5 capped), Brera 3, Citterio 3, Gallerie d'Italia 3, Ambrosiana 2, Diocesano 2, and 1 each at Permanente, MUNAF, Duomo, PAC, Poldi, Bagatti, Pomodoro. Scala, ADI, Rovati still 0 temporary | official 51%, indicative 59% | flat | `coverage.md`; API 18 Dec |
| T5 Nightly refresh | >= 6 of 7 nights | **7 of 7 nights green, 12 to 18 Dec.** Each night a `workflow_dispatch` started at 04:15:15 UTC and took 8 m 35 s to 10 m 23 s. 0 failed rows in every source every night. **Strict per-source reading:** `ambrosiana` returned 0 links in the 04:15 run on 16 and 17 Dec (2 links on 12 to 14 Dec, 3 on 15 and 18 Dec), so 5 of 7 nightly runs; 6 of 7 UTC days if the 16 Dec 00:19 fallback crawl (3 rows) is counted. All other sources 7 of 7 | 7 of 7 | flat overall; ambrosiana at or below the threshold | Actions `refresh-data.yml`, per-source tables in run logs |
| T5 Expired shows | 0 | **0 of 89** visible entries have `endsOn` before 18 Dec (1 ends today) | 0 of 87 | flat (met) | `GET /api/cities/milan/exhibitions` 18 Dec |
| T5 Wrongly hidden shows (R54 bug) | 0 | **5 current or upcoming shows hidden**: Cattaneo (Castello), Nanda Vigo (Sant'Ambrogio), Sol Levante (Matalon), and now also SOIL (MUDEC, from 21 Jan) and Schifano (Citterio, from 29 Jan). All five are in `includeEnded=true` but not in the default list. Fix is PR #66, open | 3 hidden + 2 at risk (data report 16 Dec) | worse (+2, as predicted on 16 Dec) | API with/without `includeEnded=true`; `2026-w51-data.md` |
| Uptime (supports T5) | no target | **353 of 353 runs succeeded**, 11 Dec 16:00 to 18 Dec 16:00 UTC (337 dispatches, 16 GitHub cron); 49 to 53 runs per full day, i.e. about every 30 min | 179 runs, 1 failure (11 Dec 11:00, before this window) | better (0 failures) | Actions `uptime.yml` |
| Master list ("N of 377 live") | all 377 (CEO 17 Dec) | **39 of 377 live (10%)**, last counted 17 Dec. `/venues` still returns 62 venues on 18 Dec, the same total as the 17 Dec name check, so no new list place has gone live since. Not re-matched by name today | 39 on 17 Dec (first count) | flat | `master-list-tracking.md`; API `/venues` 18 Dec |

**T2 note (telemetry proxy).** The table count is the only telemetry number visible without credentials. It counts stored events of every kind, not people, and it understates use in two ways I checked in the client code: `track()` sends nothing until the user has seen the diagnostics notice, so a visitor's first `app_opened` is never recorded (`client/src/lib/telemetry.ts`, `allowed()`), and opted-out users send nothing. So one-time visitors are invisible to T2 and T3 as built. Even so, 10 stored events in 4 days (14 to 18 Dec 04:25 UTC) means returning, opted-in use was very small in launch week. Daily row counts: 88 (12 Dec), 89 (13), 115 (14), 118 (15, 16, 17), 125 (18). The 26-row jump on 14 Dec covers the 13 Dec launch check. I did not read any rows.

**T5 note.**
- The GitHub cron fallback ran a full second crawl at 00:19 UTC on 16 Dec (already reported on 16 Dec; R55 is the fix). The three other cron runs this week (16 Dec 15:21, 17 Dec 10:56, 18 Dec 10:30) printed "Skipped: data was already refreshed in the last 20 hours."
- Ambrosiana's 0-link nights are still counted as success by the run report. Its 3 shows stayed visible because reconcile did not withdraw them (they are in today's list).
- triennale lists 13 links but upserts 6 since 16 Dec (was 6 links, 5 rows). Not checked further.
- The audit in the 18 Dec log flags 10 venues with zero current shows and 28 of 89 shows without `artForms`; both match the API count today (28 of 89 without `artForms`, 53 of 62 venues with an entry).

**Content (API, 18 Dec 16:02 UTC):** 89 entries: 74 temporary (69 open, 5 upcoming) and 15 permanent. Formats: 85 exhibitions, 2 performances, 1 workshop, 1 talk. 62 venues, 53 with a visible entry. 138 rows including hidden (unchanged from 16 Dec). 14 Dec: 87 entries, 72 temporary.

**Open PRs (GitHub REST, 18 Dec):** 2 open, both mergeable (`clean`), both from 17 Dec.
- **#66** `fix(server): bring back wrongly withdrawn shows [R54]`, +185/-19, 8 files. Merging it should bring back the 5 hidden shows after the next nightly, including Castello's only temporary show.
- **#67** `feat(server): her list as data, places.json [R58]`, +4757/-1, 4 files. It is the base for the master list. It makes no live change, so "N of 377" won't move when it merges.
- No PRs for R7c, R7d, R7e (Scala, ADI, Rovati), R13 or R43 are open.

**What moved:**
- Uptime had 353 of 353 runs green.
- The refresh ran at 04:15 every night, 7 of 7.
- The first telemetry signal arrived: 10 stored events in the 4 days after launch.

**What didn't:**
- T4 is flat at 51% official and 59% indicative. M2 (21 Dec, 80%) will be missed: there is no PR for R7c to R7e, and the roadmap already expects the slip after the 17 Dec decision.
- T2 and T3 are still unmeasured.
- 5 real shows are now hidden by the reconcile bug (up from 3).
- The master list is at 39 of 377.

**What I'd change:**
- Merge #66 first. It is the cheapest content gain this week: 5 shows, and one of them is Castello's.
- The CEO runs `npm run telemetry:report -- 7` on 21 Dec and pastes the aggregate into the w52 report.
- The product-manager adds the smallest task to make first visits countable, with `legal-privacy` review. Today a visitor's first open is never recorded, so T2 undercounts and the T3 cohort misses everyone who came once.
- R13 still has to merge by 27 Dec.
