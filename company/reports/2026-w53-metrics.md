# Metrics 2026-w53 (measured 2026-12-28)

Measured on Monday 28 Dec, 07:33 to 07:35 UTC, from the planning sandbox. Sources:
- The public API `artbeat-server.onrender.com`: `/health`, `/ready`, `/api/cities/milan/exhibitions` (with and without `includeEnded=true`) and `/venues`. All returned 200 with no cold start (0.2 to 2.4 s).
- The public GitHub REST API, without a token: Actions runs for `refresh-data.yml` and `uptime.yml`, the logs of the eight nightly refreshes from 21 to 28 Dec, and the PR list.
- `company/coverage.md` (refresh of 16 Dec; venue side read on 4 Dec).
- Last week's numbers: `2026-w52-metrics.md` and `2026-w52-metrics-fri.md`. Both are only in PR #70, which is not merged.

Not reachable from this session:
- Telemetry report: there is no `server/.env` or `DATABASE_URL`. T2 and T3 use only the total row count that the nightly prune step prints in the public log.
- `artbeat.pages.dev`: the egress proxy returns 403 (`connect_rejected`). It was tried once and not retried.
- The venue sites: not tried this week. The w51 data run found the venue hosts it tested refused.

| Target | Goal | This week (Mon 28 Dec) | Last week (Mon 21 Dec, w52) | Trend | Source |
|---|---|---|---|---|---|
| T1 Web app live, PWA, shareable | live by 14 Dec (M1) | **Met on the CEO's evidence (13 Dec), still not verified from here.** `pages.dev` is not reachable. No Lighthouse PWA run is recorded on `main` (R50) | same | flat | launch-check report |
| T2 Weekly active users | >= 100 | **Exact number not reachable. Upper bound: at most 1 recorded install** from 21 to 28 Dec, because the telemetry table gained 1 row (126 to 127). This undercounts visitors, see the T2 note | not reachable; at most 11 by the same method (115 to 126) | down (on the bound) | refresh logs, "Rows: N total" |
| T3 Week-2 return | >= 25% | **Percentage not reachable.** R13 (retention metric) has no PR and missed its 27 Dec date. **At most 1 install** can have returned in week 2, from a 14 Dec cohort of at most 11 | not reachable | n/a (first week-2 reading) | refresh logs, PR list |
| T4 Coverage, top 40 venues | >= 80% (M2 was 21 Dec, missed) | **Official: 25/49 = 51%** (4 Dec count; R43 not done). **Indicative: 29/49 = 59.2%.** The gap to 80% is 11 shows. Master list: not re-counted (39 of 377 live on 17 Dec) | Official 51%, indicative 59.2% | flat | `coverage.md`, API 28 Dec |
| T5 Nightly refresh | >= 6 of 7 nights, every source | **Workflow 7 of 7 nights green, 22 to 28 Dec. `ambrosiana` 5 of 7: not met for that source** (0 links on 22 and 24 Dec). The other five sources returned rows on 7 of 7 | 7 of 7; Ambrosiana 4 of 7 | up (still not met) | Actions: `refresh-data.yml` + logs |
| T5 Expired shows | 0 | 0 of 86 (`endsOn` before 28 Dec) | 0 of 87 | flat (met) | `GET /api/cities/milan/exhibitions` |
| Uptime (supports T5) | no target | **363 runs since 21 Dec 07:50 UTC, all successful** (336 dispatches) | 362 runs, 0 failures | flat | Actions: `uptime.yml` |

**T2 and T3 note.**
- **Rows at each nightly prune:** 126 on every night from 21 to 27 Dec, then 127 on 28 Dec. Nothing was old enough to be pruned.
- **Why it is an upper bound.** An install counts as active only if it adds a row, so active installs cannot exceed the rows added. One row may also be an error report or the CEO's own test (w52 inbox item 3).
- **Why it undercounts visitors.** Nothing is sent before the first-run notice is shown, and opted-out users send nothing (w52 Friday report). A fault in sending is not ruled out.
- **What this supports.** Recorded use is near zero. It does not show that real use is near zero.

**T5 note.**
- **Run times.** Every nightly refresh started at 04:15:15 UTC by `workflow_dispatch`. The later cron runs on 21 to 27 Dec all skipped the scrape, so no source was crawled twice.
- **28 Dec took longer.** It finished at 04:30, against 04:24 to 04:26 on the other nights. Installing Chromium took 5.5 minutes of that. The scrape itself was normal.
- **Ambrosiana.** Links per night, 22 to 28 Dec: 0, 3, 0, 3, 3, 3, 3. The last four nights are clean, but nothing was changed, so the cause is still unknown (R56). A 0 still counts as success and alerts nobody (R49).

**T4 note.** Today's API per-venue counts (temporary shows open today), each capped at the 4 Dec on-site count:
- **Unchanged:** Palazzo Reale 5, Triennale 4 (5 in ArtBeat), Brera 3, Citterio 3, Gallerie d'Italia 3, Ambrosiana 2 (3 in ArtBeat), Diocesano 2, Permanente 1, MUNAF 1, Duomo 1, PAC 1, Poldi 1, Bagatti 1, Pomodoro 1. Total 29.
- **Still 0:** Scala 3, ADI 4, Rovati 4, ICA 2, MEET 1, De Carlo 1, Marconi 1 (Butzer opens 14 Jan).
- **Why "indicative".** The venue side is 24 days old, so shows that opened or closed since 4 Dec are not reflected.
- **Hidden shows: 10 with a future end date**, the same as on 25 Dec. One is a deliberate hide (Olmi). Five of the others have stored dates that include today: Cattaneo (Castello), Nanda Vigo (Sant'Ambrogio), Sol Levante (Matalon), Hayez (Brera) and Rotella (Fabbrica del Vapore). The other four open in January. #66 (R54) restores a row only if its source lists it again; I did not check which ones are listed.

**Content:**
- 86 entries: 71 temporary and 15 permanent. 67 temporary shows are open today and 4 are upcoming (Tadini 13 Jan, Marconi 14 Jan, BUILDING 20 Jan, Triennale 1 Apr). w52: 87 entries, 67 open, 5 upcoming.
- **Prices that look wrong are still live.** 59 of the 63 temporary shows that have both a price and a start date show a price in euros equal to the day of the month they opened. The w52 review checked 14 shows and found it on all of them. A few of the 59 could be right by chance; I did not check them against the venues. The likely cause is the price fallback in `server/scripts/scrapeEvents.ts`. The task proposed for it is R67.
- Ending soon: Da Corte at Prada (31 Dec), then Building Gallery, GAM and Ambrosiana (6 Jan). 12 open shows end by 11 Jan.
- 23 of 86 entries lack `artForms` (w52: 25). The Friday report found that this drop came from shows leaving, not from fixes.
- 64 venues (w52: 63), 50 with a visible entry (same). 1 visible show is at a placeholder venue (Dorazio, R57).
- Formats: 82 exhibitions, 2 performances, 1 workshop and 1 talk.
- 28 Dec scrape by source: arte.it 69, triennale 6, Ambrosiana 3, Brera 3, Citterio 3, Braidense 1. arte.it is 81% of scraped rows (same).

**Other:**
- `/health` returns 200 and the live commit is `cc61963`. `main` is `edb2c24`; only `company/` files differ, so the API is up to date. `/ready` reports the database up.
- **Nothing has merged since 17 Dec.** 6 PRs are open. Code: #66 (R54), #67 (R58), #71 (R20), which is the 3-PR limit. Company and docs: #68, #69, #70.

**What moved:** Ambrosiana went from 4 to 5 of 7 nights, uptime stayed clean, and recorded telemetry fell from 11 new rows to 1.

**What didn't:** T4 is flat at 51% official and 59% indicative, T3 still has no metric, and no PR has merged in 11 days, so the hidden shows and wrong prices are still live.

**What I'd change:** in this order:
1. The CEO merges #66. It frees a code slot and lets wrongly hidden shows come back.
2. Use that slot for R67 (prices). Up to 59 shows display a false price, so it should land before any outreach that links to shows.
3. The CEO does the 5-minute telemetry check (w52 inbox item 3), to tell "no users" from "broken sending". Then build R13; the 14 Dec cohort stays readable for 90 days.
