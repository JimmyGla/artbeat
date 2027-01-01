# Metrics 2026-w53, Friday update (measured 2027-01-01)

Measured on Friday 1 Jan from 16:03 UTC, for the weekly review. It updates `2026-w53-metrics.md` (Monday 28 Dec); what did not change is not repeated. Sources:
- The public API `artbeat-server.onrender.com`: `/health`, `/ready`, `/api/cities/milan/exhibitions` (with and without `includeEnded=true`) and `/venues`. All returned 200 with no cold start (under 1 s for the four timed).
- The GitHub REST API: Actions runs for `refresh-data.yml` and `uptime.yml`, the logs of the eight nightly refreshes from 25 Dec to 1 Jan and of the two failed uptime runs, and the PR list.
- `company/coverage.md` (venue side: 4 Dec reading) and `2026-w53-data.md` (30 Dec).

Not reachable: the telemetry report (no `DATABASE_URL`). Not tried: `artbeat.pages.dev`, the venue sites, and the Render dashboard.

| Target | Goal | Fri 1 Jan | Mon 28 Dec | Trend | Source |
|---|---|---|---|---|---|
| T1 Web app live, PWA, shareable | live by 14 Dec (M1) | **Met on the CEO's evidence (13 Dec), not verified from here.** No Lighthouse PWA run recorded (R50) | same | flat | launch-check report |
| T2 Weekly active users | >= 100 | **Unknown** (telemetry not reachable). Upper bound: at most 3 recorded installs, 25 Dec to 1 Jan (table rows 126 to 129). Undercounts visitors | unknown; at most 1 | bound up by 2 rows; not evidence of growth | refresh logs, "Rows: N total" |
| T3 Week-2 return | >= 25% | **Unknown.** R13 (the metric) has no PR and missed its 27 Dec date | unknown | n/a | PR list |
| T4 Coverage, top 40 venues | >= 80% (M2 was 21 Dec, missed) | **Official 25/49 = 51%** (4 Dec). **Indicative 29/49 = 59.2%.** Gap to 80%: 11 shows | 51% / 59.2% | flat | `coverage.md`, API 1 Jan |
| T5 Nightly refresh | >= 6 of 7 nights, every source | **Met: 7 of 7 nights green, 26 Dec to 1 Jan, and all six sources returned rows on 7 of 7** | 7 of 7; Ambrosiana 5 of 7 (not met) | up, now met | Actions: `refresh-data.yml` + logs |
| T5 Expired shows | 0 | **0 of 88** (`endsOn` before 1 Jan) | 0 of 86 | flat (met) | API 1 Jan |
| Entries without art forms | no target | **24 of 88 (27%)** | 23 of 86 (27%) | flat | API 1 Jan, audit in the log |
| Prices that look wrong | no target | **61 of 65** temporary shows with a price and a start date | 59 of 63 | worse | API 1 Jan |
| Uptime (supports T5) | no target | **223 runs since Monday 07:33 UTC, 2 failures** (1 Jan, 06:30 and 07:00 UTC) | 363 runs, 0 failures | down | Actions: `uptime.yml` |

## T5: the 1 Jan refresh ran on time

- **The scrape ran at 04:15:15 UTC and finished at 04:24:31**, started by `workflow_dispatch` like every other night. 0 rows failed.
- **The 12:44 UTC run is GitHub's fallback cron, not the refresh.** It took 6 seconds and logged "Skipped: data was already refreshed in the last 20 hours". The same fallback ran and ended within 20 seconds on each of the previous seven days, between 10:56 and 13:00 UTC.
- **Ambrosiana** returned 3 links on all seven nights. Its last zero was 24 Dec. Nothing was changed, so the cause is still unknown (R56) and a new zero would still alert nobody (R49).
- **Links, 1 Jan:** arte.it 68 (69 on the seven nights before), triennale 14 (6 kept), Ambrosiana 3, Brera 3, Citterio 3, Braidense 1.

## Uptime: two failed checks on 1 Jan

- The checks at 06:30 and 07:00 UTC got **HTTP 429** ("too many requests") from both `/health` and `/ready`. Each run tried `/health` twice. The checks at 06:00 and 07:30 passed, so the problem lasted less than 90 minutes.
- **The cause is unknown.** In `server/src`, the only code that returns 429 is the telemetry route, so these replies probably came from something in front of the app. The Render dashboard or logs could confirm it.
- Whether visitors were affected is also unknown. The refresh had already finished.

## Live commit

- `/health` reports `cc61963`; `main` is `edb2c24`. **`cc61963` is on `main`**: it is the merge of #64 (17 Dec), and `main` is 9 commits ahead of it, 0 behind.
- Those 9 commits change only 8 files, all in `company/`. **The live API therefore runs the current server code**, and no fix is waiting for a deploy. Why Render did not deploy the later commit was not checked.

## Content

- **88 entries:** 73 temporary (66 open, 7 upcoming) and 15 permanent. Monday: 86 entries, 67 open, 4 upcoming. 64 venues, 50 with a visible entry.
- **Net change, +2.** Added, all upcoming: Shelter Alive (HangarBicocca, 18 Feb), Giacometti (Palazzo Reale, 25 Feb), Doris Salcedo (PAC, 25 Mar). Ended: Alex Da Corte (Prada, 31 Dec).
- **Prices.** "Looks wrong" means the price in euros equals the day of the month the show opens. All three new shows have it (18 €, 25 €, 25 €), so **the bug is still writing new prices**. A few of the 61 could be right by chance; none were checked against the venues. The rule misses other errors: Paolo Tilche (Triennale) is marked free but also carries 21 €. R67 has no PR.
- **Art forms.** The extra entry is Doris Salcedo. The other 23 are not fixed.
- **Hidden shows with a future end date: 10**, the same as on Monday. The 30 Dec data run found that #66 would restore five; four others open on 21 and 29 Jan; one is hidden on purpose.
- **Ending soon:** 11 open shows end by 11 Jan, three of them on 6 Jan (GAM, Ambrosiana, Building Gallery).
- **T4 method:** unchanged, temporary shows open today capped at the 4 Dec on-site count. That count is now 28 days old, so the real figure may differ.

## Delivery

Nothing has merged since 17 Dec (15 days). 7 PRs are open. Code: #66 (R54), #67 (R58), #71 (R20), all mergeable with green CI; this is the 3-PR limit. Company and docs: #68, #69, #70, #72.

**What moved:** T5 is met for every source, with Ambrosiana at 7 of 7. Uptime had its first two failures in the period these reports cover since 21 Dec.

**What didn't:** T4 is flat, T2 and T3 are still unknown, and nothing merged. False prices grew from 59 to 61.

**What I'd change:** in this order:
1. The CEO merges #66. It restores five shows and frees the code slot that R67 needs.
2. Start R67 (prices) in that slot. Each new arte.it show can add another false price.
3. The CEO does the 5-minute telemetry check (inbox item 3), then R13 is built. Until then T2 and T3 stay unknown.
