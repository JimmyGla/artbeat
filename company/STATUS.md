# ArtBeat — where we are

**Start here.** One page, rewritten by `/sprint-plan` (Monday) and
`/weekly-review` (Friday). Details live in the files linked below.

_Last updated: 2026-12-18 (weekly review, week 51)_

## Where we're going

**Web launch ~14 Dec 2026 · user targets by late Jan 2027 · deadline 28 Feb 2027.**

**Goal:** real people in Milan using ArtBeat as a free web app
(details: [CHARTER.md](CHARTER.md)).

| Target | Goal | Now | |
|---|---|---|---|
| T1 Web app live & shareable | public URL, installable | live: launch check said GO (13 Dec) and your phone check passed (map loads, app installs). Lighthouse not run yet (R50) | 🟢 |
| T2 Weekly active users | ≥ 100 | unknown; only 10 telemetry events stored in 4 days after launch, and first visits aren't counted. First reading 21 Dec (R53, 3 min from you) | ⚪ |
| T3 Week-2 return rate | ≥ 25% | not measured yet; R13 ships it before the first reading on 28 Dec | ⚪ |
| T4 Coverage of the top 40 venues | ≥ 80% | official 25 of 49 = 51% (4 Dec); about 59% now by our estimate (18 Dec). 5 current shows are wrongly hidden until #66 merges. Missing: Scala 3, Rovati 4, ADI 2 shows (R7c to R7e); civic venues wait on the Comune | 🟡 |
| T5 Fresh data every night | 6 of 7 nights | 7 of 7 nights green (12 to 18 Dec); 0 expired of 89 shows | 🟢 |

🟢 on track · 🟡 at risk · 🔴 not started / blocked · ⚪ unknown

## Launch progress

`██████████` **10 of 10** launch items done ([ROADMAP.md](ROADMAP.md), "Launch"). Milestone M1 met on 13 Dec. Next: her list, 39 of 377 places live (17 Dec). M2 (T4 at 80% by 21 Dec) is expected to slip.

| Done | In progress | Next up |
|---|---|---|
| All launch items: web app live, installable, share links, privacy page, reminders, nightly refresh on time (R19), ended shows hidden, launch check GO | Nothing open; #60, #62 and #63 merged on 17 Dec | Her list first: R54 restore wrongly withdrawn shows · R58 the list as data, R61 crawl rules · R20 new place types · R59 addresses · R21 put places in the app · R60 shows from their sites. Then R13 retention, and the Scala, Rovati and ADI adapters |

## What happened recently

- **18 Dec:** weekly review (`reports/2026-w51-review.md`). Two PRs wait for you: #66 (5 wrongly hidden shows come back, including Castello's) and #67 (her list as data). Nightly refresh 7 of 7, uptime 353 of 353. Launch week shows almost no measurable use (10 telemetry events in 4 days; first visits are not counted). Week-52 outreach drafts are ready.

- **17 Dec:** CEO decision: her list comes first (`DECISIONS.md`). Merged: compact Discover header (#60), map never blank (#62), data alerts (#63), three wrong map pins fixed (#64).
- **14 Dec:** sprint plan. Launch day. The 13 Dec launch check was GO and the refresh and uptime checks now run on time. Brera (3 shows) and Ambrosiana (2) are listed. Shows without art form fell from 51 to 28. Week goal: keep launch visitors (T2, T3) and add the 11 missing shows so T4 can reach 80% by 21 Dec.
- **11 Dec:** weekly review. Nine PRs merged on 10 Dec (Brera adapters, Ambrosiana adapter, Discover redesign start, master-list plan, civic and artaround legal notes, CI fix). No open PRs. Legal: no launch blocker. Risks: production URL unconfirmed, scheduler drifting, Ambrosiana shows 0, `artForms` gaps rose to 51.

- **7 Dec:** sprint plan. Merged since last week: scrape report, coverage list, permanent-vs-temporary count, share links, reminders, and the code for an on-time scheduler (PRs #27 to #35; the scheduler is not live yet, it needs your setup in `DEPLOY.md` §6, R19). Seven agent PRs waited for you (#36 to #42); #42 and #41 have since merged.
- **4 Dec:** weekly review; coverage list shows we cover 51% of the top venues.
- **30 Nov:** sprint plan. R3 and R9 merged; R4 PWA merged (PR #24). Site liveness couldn't be checked from the planning sandbox. GitHub's schedule runs the 30-minute uptime check only about every 6 hours.
- **29 Nov:** show-page crash, "free entry" label, Discover date chips and Triennale scraping fixed (PRs #13 to #18). Nightly refresh green 3 days in a row; deploy matches `main`.
- **28 Nov:** weekly review. Arte.it venue and geocoding fixes merged (PRs #10, #11); a scheduled data refresh ran green on 27 Nov. Risks: no privacy page yet, web host not set up (R3).
- **27 Nov:** the agent team was set up (PRs #6, #7). Strategy: web app first, €0 budget. Targets confirmed; Cloudflare Pages chosen.
- **Earlier:** the arte.it scraper now crawls the whole Milan listing (PR #5); the refresh workflow fixed (PRs #3, #4).

## What we need from you

See [CEO_INBOX.md](CEO_INBOX.md) and the "CEO this week" table in [ROADMAP.md](ROADMAP.md). PR reviews as they come (about 10 min each), plus: launch outreach (20 min to set up), send the Comune and Art Around emails (5 min each), a Lighthouse check (5 min), and on 21 Dec one telemetry number (3 min). Optional: check Render's build filter (3 min).

## Production right now

API 🟢 up (18 Dec, 16:02 UTC) · live commit `cc61963` · 89 shows, 62 venues · last data refresh 18 Dec 04:15 UTC ✅ · uptime 353 of 353 runs green · Render and Supabase dashboards not reachable from this run · site on pages.dev not reachable from here
