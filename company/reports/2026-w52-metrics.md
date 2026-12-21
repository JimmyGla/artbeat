# Metrics 2026-w52 (measured 2026-12-21)

Measured on Monday 21 Dec, 07:33 to 07:50 UTC, from the planning sandbox. Sources:
- The public API `artbeat-server.onrender.com`: `/health`, `/ready`, `/api/cities/milan/exhibitions` and `/venues`. All four returned 200 with no cold start (0.2 to 0.9 s).
- The GitHub REST API: Actions runs for `refresh-data.yml` (15 to 21 Dec) and `uptime.yml` (since 14 Dec 08:00 UTC), and the PR list.
- The per-source scrape report in the logs of the eight full refresh runs from 15 to 21 Dec.
- `company/coverage.md` (refresh of 16 Dec), `company/master-list-tracking.md`, `company/ROADMAP.md`, `company/DECISIONS.md`.

Not reachable from this session:
- Telemetry: there is no `server/.env` or `DATABASE_URL`, and the CEO's R53 line is not in the repo yet.
- `artbeat.pages.dev`: the egress proxy returns 403 (`connect_rejected`). It was tried once and not retried.
- The venue sites (for an official T4 re-count): not tried again this week; the w51 data run found every venue host refused.

| Target | Goal | This week (Mon 21 Dec) | Last week (Mon 14 Dec, w51) | Trend | Source |
|---|---|---|---|---|---|
| T1 Web app live, PWA, shareable | live by 14 Dec (M1) | **Met on the CEO's evidence, still not verified from here.** `pages.dev` is not reachable from this session. No Lighthouse PWA run is recorded (R50 still open). Merged this week: R38 "map never blank on a cold API" (#62), R35 Discover header (#60) | Launch check GO (13 Dec), not confirmed from here | flat | launch-check report, PR list |
| T2 Weekly active users | >= 100 | **unknown**: telemetry not reachable from this session, and R53 (CEO pastes the "Distinct installs" line) is not recorded yet. This was the first full week after launch | unknown | n/a | none |
| T3 Week-2 return | >= 25% | **unknown**: not reachable, and R13 (retention metric) is not built; no PR is open for it. The first week-2 reading is due 28 Dec, so R13 must merge by 27 Dec | unknown | n/a | none |
| T4 Coverage, top 40 venues | >= 80% by M2 (**today**) | **Official: 25/49 = 51%** (4 Dec count; R43 not done). **Indicative: 29/49 = 59.2%**, unchanged. **M2 is missed today.** R7c to R7e (Scala, ADI, Rovati) were not built: the CEO put the master list first on 17 Dec. Master list: **39 of 377 live** (17 Dec, product-manager count; not re-counted here) | Official 51%, indicative 59.2% | flat (missed M2) | `coverage.md`, API 21 Dec, `DECISIONS.md` |
| T5 Nightly refresh | >= 6 of 7 nights, every source | **Workflow 7 of 7 nights green, 15 to 21 Dec**, 0 failed in every per-source report. **But `ambrosiana` returned 0 links on 3 of the 7 nightly 04:15 runs (16, 17, 19 Dec).** Counting 0 links as a miss, Ambrosiana made 4 of 7 (5 of 7 if the extra 16 Dec 00:19 run counts): **not met for that source.** The other five sources returned rows on 7 of 7 | 7 of 7 (Ambrosiana 0 links once, 11 Dec) | down (strict reading) | Actions: `refresh-data.yml` + logs |
| T5 Expired shows | 0 | 0 of 87 (`endsOn` before 21 Dec) | 0 of 87 | flat (met) | `GET /api/cities/milan/exhibitions` |
| Uptime (supports T5) | no target | **362 runs since 14 Dec 08:00 UTC, 0 failures** (336 dispatches, 26 GitHub cron) | 179 runs, 1 failure | better | Actions: `uptime.yml` |

**T5 note.**
- **Run times.** Every nightly refresh started at 04:15:15 UTC by `workflow_dispatch` (15 to 21 Dec). The later GitHub cron runs on 17 to 20 Dec printed "Skipped: data was already refreshed in the last 20 hours", as intended.
- **Double crawl.** On 16 Dec the cron fired at 00:19 UTC, 20 h after the 15 Dec dispatch, so the gate let it through and every source was crawled twice that day (00:19 and 04:15). This is the case R55 fixes; R55 is not built yet.
- **Ambrosiana flaps.** Its nightly links went 3, 0, 0, 3, 0, 3, 3 (15 to 21 Dec). The run still counts 0 links as success, so nothing alerted. The API today still shows its 2 open shows and 1 upcoming (22 Dec), so the misses did not yet withdraw anything. R18's empty-venue alert (#63, merged 17 Dec) runs in the audit, not in the per-source gate.
- **Triennale.** It now finds 13 links and keeps 6 (was 6 links, 5 kept, on 15 Dec). This is not a failure.

**T4 note.** Today's API per-venue counts (temporary shows open today), each capped at the 4 Dec on-site count:
- **Unchanged from w51:** Palazzo Reale 5, Triennale 4 (5 in ArtBeat, capped), Brera 3, Citterio 3, Gallerie d'Italia 3, Ambrosiana 2, Diocesano 2, Permanente 1, MUNAF 1, Duomo 1, PAC 1, Poldi 1, Bagatti 1, Pomodoro 1. Total 29.
- **Still 0:** Scala 3, ADI 4, Rovati 4, ICA 2, MEET 1, De Carlo 1, Marconi 1 (Marconi has André Butzer listed as upcoming, 14 Jan).
- **Castello Sforzesco** still shows only its permanent entry. The Cattaneo show stays hidden: the R54 fix is in PR #66 (open since 17 Dec), not merged. Nanda Vigo and Sol Levante are hidden for the same reason.
- **Gap to 80%** is still 11 shows (40 of 49).
- **Why "indicative".** The venue side is still the 4 Dec reading (R43 not done), so any show that opened or closed on a venue's site since then is not counted.

**Content:**
- 87 entries: 72 temporary and 15 permanent. 67 temporary shows are open today and 5 are upcoming (Ambrosiana 22 Dec, Marconi 14 Jan, Braidense and Prada 21 Jan, Triennale 1 Apr). w51: 69 open, 3 upcoming.
- One open show ends this week: "De Sanguine" at BKV Fine Art (23 Dec).
- Formats: 83 exhibitions, 2 performances, 1 workshop and 1 talk (unchanged).
- `/venues` returns 63 venues (w51: 62). 50 venues have at least one visible entry (w51: 52). I did not check which venue was added or which two lost their entries.
- **25 of 87 entries lack `artForms`** (w51: 28). The nightly audit counts 60 of 140 rows without an art form, but it includes ended and withdrawn rows, so the two numbers are not comparable.
- 21 Dec scrape by source: arte.it 69, triennale 6, Brera 3, Citterio 3, Ambrosiana 3, Braidense 1. arte.it is 81% of scraped rows (w51: 83%).

**Other:**
- `/health` returns 200 and the live commit is `cc61963` (#64, wrong-town pins). `main` is `edb2c24`; nothing under `server/` changed since `cc61963`, so the API is up to date.
- `/ready` reports the database up.
- Open PRs: 4. Agent code PRs: #66 (R54), #67 (R58). Company/docs: #68 (w51 review), #69 (R61 crawl rules). Merged since 14 Dec: #60, #61, #62, #63, #64, #65.

**What moved:**
- Uptime was clean all week (362 of 362), and the nightly refresh was on time every night with the cron fallback now skipping correctly.
- Entries without art forms fell from 28 to 25.
- R38 (no blank map on a cold API) and R18 (audit alerts) shipped.

**What didn't:**
- **M2 is missed today:** T4 is still 51% official, 59% indicative. The CEO's 17 Dec decision put the master list first, and CEO_INBOX item 6 (new M2 date) is unanswered.
- T2 and T3 are still unknown after the first full post-launch week. R13 has no PR, with a 27 Dec deadline.
- Ambrosiana returned nothing on 3 of 7 nights, and Castello's show is still hidden while #66 waits for review.

**What I'd change:**
1. The CEO runs R53 (`npm run telemetry:report -- 7`, 3 min) and pastes the one aggregate line. Without it T2 stays unknown for a second week.
2. Start R13 now, so it merges by 27 Dec; otherwise the 14 Dec cohort's week-2 return cannot be read on 28 Dec.
3. Review and merge #66 (R54). It is the cheapest T4 gain on the table: Castello plus two more shows.
4. Make the refresh treat 0 links from a source that normally returns rows as a failure (warn in the run, count it in T5). Ambrosiana's misses on 16, 17 and 19 Dec were invisible. This could be a small XS task next to R55.
5. Answer CEO_INBOX item 6, so that the weekly review reports T4 against a real date and next week's table can add "master list: N of 377" as its own row.
