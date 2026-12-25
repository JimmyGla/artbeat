# ArtBeat — where we are

**Start here.** One page, rewritten by `/sprint-plan` (Monday) and
`/weekly-review` (Friday). Details live in the files linked below.

_Last updated: 2026-12-25 (weekly review, week 52)_

## Where we're going

**Web launch ~14 Dec 2026 · user targets by late Jan 2027 · deadline 28 Feb 2027.**

**Goal:** real people in Milan using ArtBeat as a free web app
(details: [CHARTER.md](CHARTER.md)).

| Target | Goal | Now | |
|---|---|---|---|
| T1 Web app live & shareable | public URL, installable | live: launch check GO (13 Dec), your phone check passed. Not verifiable from our sandbox; Lighthouse not run yet (R50) | 🟢 |
| T2 Weekly active users | ≥ 100 | unknown: only 1 telemetry row was added in the last 7 days, so use is near zero or sending is broken. Needs your 5-minute check (inbox item 3) | ⚪ |
| T3 Week-2 return rate | ≥ 25% | not measured: R13 has not started and its 27 Dec deadline will likely pass; the data stays readable later | ⚪ |
| T4 Coverage of the top 40 venues | ≥ 80% | official 51% (4 Dec), about 59% now (29 of 49); 11 shows short. The 21 Dec goal (M2) is missed: her list came first. Scala 3, ADI 4, Rovati 4 still missing | 🟡 |
| T5 Fresh data every night | 6 of 7 nights | workflow green 7 of 7 (15 to 21 Dec), 0 expired of 87 shows. But Ambrosiana returned nothing on 3 nights and nobody was alerted (R49, R56) | 🟢 |

🟢 on track · 🟡 at risk · 🔴 not started / blocked · ⚪ unknown

## Launch progress

`██████████` **10 of 10** launch items done (web launched 13 Dec; milestone M1 met). Her list: 39 of 377 places live (17 Dec). The week 52 "Now" list has 15 items, 0 done, 3 in review.

| Done | In progress | Next up |
|---|---|---|
| All launch items; map never blank (R38a) | In review, ready to merge: #66 restore wrongly hidden shows (R54), #67 the list as data (R58), #69 crawl rules (R61), #68 week 51 review | R13 retention (build now, must merge by 27 Dec) · R20 new place types · R63 polite fetch module · R24 · R64 geocoder user agent · then R59a address crawler, R21, R55, R49; after that the Scala, Rovati and ADI adapters |

**Week goal:** merge the foundations of her list (R54, R58, R61), get retention measured by 27 Dec, and have the address crawler ready.

## What happened recently

- **25 Dec:** weekly review. Nothing merged since 17 Dec; six PRs wait (#66 to #71). Production healthy. New: the app shows wrong ticket prices on arte.it shows (proposed fix R67). Telemetry shows almost no use. Details: `reports/2026-w52-review.md`.
- **21 Dec:** sprint plan. Production healthy, uptime 362 of 362 checks. Goal M2 (80% coverage) missed because her list came first; a new date is waiting on you. Telemetry still unread, so T2 and T3 are unknown.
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

About 2 hours, see [CEO_INBOX.md](CEO_INBOX.md) and "CEO this week" in [ROADMAP.md](ROADMAP.md):
- **Today (3 min):** run the telemetry report and paste the "Distinct installs" line (R53).
- **Merge** #66 first (restores 5 hidden shows), then #67, #69, #68 (about 35 min), and the R13 PR by 23 Dec.
- Lighthouse run (5 min, R50); Comune and Art Around emails (10 min); new M2 date and a few answers from #68 (27 min).
- Decide whether agents may press "Run" on two read-only crawl workflows (2 min; recommended yes).
- Optional: confirm Render's build filter and the external scheduler are intended (3 min).

## Production right now

API 🟢 up (21 Dec) · live commit `cc61963`; `main` is `edb2c24` but only `company/` files differ, so the API is current · /ready ok · 87 shows, 63 venues · last data refresh 21 Dec 04:15 UTC ✅ · uptime checks green · Render and Supabase dashboards not reachable from this run · site on pages.dev not reachable from here
