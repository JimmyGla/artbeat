# Metrics 2026-w51 (measured 2026-12-14)

Measured on Monday 14 Dec, 07:40 to 08:00 UTC, from the planning sandbox. Sources:
- The public API `artbeat-server.onrender.com`: `/health`, `/ready`, `/api/cities/milan/exhibitions` and `/venues`. All four returned 200 with no cold start.
- The GitHub REST API: Actions runs for `refresh-data.yml` and `uptime.yml`, and the PR list.
- The 8 Dec to 14 Dec refresh logs (per-source scrape report).
- `company/coverage.md` and `company/reports/2026-12-13-launch-check-web.md`.

Not reachable from this session:
- Telemetry: there is no `.env` or `DATABASE_URL`.
- `artbeat.pages.dev`: the egress proxy returns 403. It was tried once and not retried.

| Target | Goal | This week (Mon 14 Dec) | Last week (Fri 11 Dec, w50 update) | Trend | Source |
|---|---|---|---|---|---|
| T1 Web app live, PWA, shareable | live by 14 Dec | **Launch check GO (13 Dec evening).** The CEO did the R3b phone check: the map loads with data and the PWA installs. Share previews were checked with a WhatsApp user agent. Not confirmed from here, because `pages.dev` is not reachable. No Lighthouse PWA run is recorded. Merged on 13 Dec: privacy controller (#53), Italian UI (R14, #56, #58), date chips (R37, #57) | Not confirmed live | up (M1 met on the CEO's evidence; not independently verified) | launch-check report, PR list |
| T2 Weekly active users | >= 100 | not reachable from this session. Launch day is today, so w51 is the first week that counts | not reachable | n/a | none |
| T3 Week-2 return | >= 25% | not reachable. No retention metric yet (R13, ready) | not reachable | n/a | none |
| T4 Coverage, top 40 venues | >= 80% | **Official: 25/49 = 51%.** This is the 4 Dec count; the venue side has not been re-counted (R43). **Indicative: 29/49 = 59%.** This uses today's API, the 4 Dec denominator and capped per-venue matches. Ambrosiana and Brera both moved from 0 or 1 to 2 or 3 | Official 51%, indicative 55% | up, unverified (+2 Ambrosiana) | `coverage.md`, API 14 Dec |
| T5 Nightly refresh | >= 6 of 7 nights | **7 of 7 nights green, 8 to 14 Dec.** Since 11 Dec the run is at 04:15 every night. Every source reported 0 failed. Exception: `ambrosiana` found 0 links on 11 Dec, its first night. It found 2 on each of 12, 13 and 14 Dec | 7 of 7 | flat (met) | Actions: `refresh-data.yml` + logs |
| T5 Expired shows | 0 | 0 of 87 (`endsOn` before 14 Dec) | 0 of 86 | flat (met) | `GET /api/cities/milan/exhibitions` |
| Uptime (supports T5) | no target | 179 runs since 7 Dec. The only failure is the one already reported (11 Dec 11:00 UTC; it passed on the next run). Since 12 Dec the checks run about every 30 min | 1 failure | better | Actions: `uptime.yml` |

**T5 note.**
- **Run times.** The refresh started at exactly 04:15:15 UTC by `workflow_dispatch` on 11, 12, 13 and 14 Dec. Uptime has run about every 30 minutes since 12 Dec: 100 runs in about 48 h, 97 of them dispatches. This matches the R19 scheduler Worker doing its job. However, the triggering account is the CEO's, so the Worker itself is not confirmed. If it is the Worker, R19 meets its "done when" and the roadmap should say so.
- **Evening runs.** GitHub's own cron still fires in the evening (19:01 to 20:48 UTC). Those runs print no per-source report, which looks like the "already refreshed today" skip. I did not check this further.
- **Strict reading.** "Every source on 6 of 7 nights" is not yet measurable for the sources added on 10 Dec (Brera, Citterio, Braidense and Ambrosiana): they have only 4 or 5 nights of history. Ambrosiana's 0 on 11 Dec was not flagged as a failure. The run report counts 0 links as success.
- **8 Dec.** I did not read the per-source log for 8 Dec. The run was green.

**T4 note.** Today's API gives these per-venue counts (temporary shows open today). Each is capped at the 4 Dec on-site count.
- **Changed since the 4 Dec baseline:** Brera 3 (was 1), Ambrosiana 2 (was 0; "Il segno di San Francesco" and "Un giro del mondo nel Presepe").
- **Unchanged:** Palazzo Reale 5, Triennale 4 (5 in ArtBeat, capped at 4), Citterio 3, Gallerie d'Italia 3, Diocesano 2, Permanente 1, MUNAF 1, Duomo 1, PAC 1, Poldi 1, Bagatti 1, Pomodoro 1.
- **Still 0:** Scala 3, ADI 4, Rovati 4, ICA 2, MEET 1, De Carlo 1, Marconi 1.
- **Gap to 80%.** 40 of 49 is needed, so 11 more. Scala, ADI and Rovati (R7c to R7e) together would give exactly 11.
- **Civic venues.** Castello Sforzesco still has only its permanent entry. The Cattaneo show (reported to open 11 Dec, unverified) is not in ArtBeat. arte.it has not picked it up, and R7g has no answer yet.
- **Why "indicative".** The denominator and the show titles are not re-checked against the venue sites, which are all blocked from here. R43 is the fix.

**Content:**
- 87 entries: 72 temporary and 15 permanent. 69 temporary shows are open today and 3 are upcoming.
- Formats: 83 exhibitions, 2 performances, 1 workshop and 1 talk.
- 62 venues. 52 have at least one entry, permanent or temporary. This counts distinct venues in `/exhibitions`; the w50 "25" used a different count, so the two are not comparable.
- **28 of 87 entries lack `artForms`, down from 51 of 86 on 11 Dec.** The 13 Dec launch check also counted 28, so this happened before #58. The cause was not checked.
- 14 Dec scrape by source: arte.it 69, triennale 5, Brera 3, Citterio 3, Ambrosiana 2, Braidense 1. arte.it is still 83% of scraped rows.

**Other:**
- `/health` returns 200 and the live commit is `0d46e24` (#50, the scraper bot contact). `main` is `4753140`. Everything changed since then is in `client/` and `company/`, so the API is up to date.
- `/ready` reports the database up.
- Open agent PRs: 1 (#60, R35 Discover header).

**What moved:**
- The web launch got a GO on 13 Dec, so M1 is on time on the CEO's evidence.
- Italian UI shipped.
- Ambrosiana now delivers 2 shows (T4 indicative 55% to 59%).
- The refresh runs at 04:15 every night, and uptime checks run every 30 minutes.
- Entries without art forms fell from 51 to 28.

**What didn't:**
- T2 and T3 are still unmeasured on launch week: no telemetry access from here, and R13 is not built.
- T4's official number is still the 4 Dec 51% (no R43).
- Scala, ADI and Rovati are still 0.
- Castello's new show is missing.

**What I'd change:**
1. The CEO runs `npm run telemetry:report -- 7` on 21 Dec and pastes only the aggregate into the w52 report. This gives the first T2 reading.
2. Move R13 (retention metric) ahead of polish work. The week-1 cohort starts today, and T3 needs it measured by early January.
3. Build R7c to R7e. Together they close exactly the 11-show gap for M2 on 21 Dec. Run R43 in the same week so the number becomes official.
4. Make the refresh flag a source that returns 0 links, as Ambrosiana did on 11 Dec.
5. Confirm that the 04:15 dispatches come from the R19 Worker, then mark R19 done.
