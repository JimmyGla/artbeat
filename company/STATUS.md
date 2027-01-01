# ArtBeat — where we are

**Start here.** One page, rewritten by `/sprint-plan` (Monday) and
`/weekly-review` (Friday). Details live in the files linked below.

_Last updated: 2027-01-01 (weekly review, week 53)_

## Where we're going

**Web launch ~14 Dec 2026 · user targets by late Jan 2027 · deadline 28 Feb 2027.**

**Goal:** real people in Milan using ArtBeat as a free web app
(details: [CHARTER.md](CHARTER.md)).

| Target | Goal | Now | |
|---|---|---|---|
| T1 Web app live & shareable | public URL, installable | live: launch check GO (13 Dec), your phone check passed. Not verifiable from our sandbox; Lighthouse not run yet (R50) | 🟢 |
| T2 Weekly active users | ≥ 100 | unknown: at most 3 installs recorded 25 Dec to 1 Jan, so use is near zero or sending is broken. Needs your 5-minute check (inbox item 3) | ⚪ |
| T3 Week-2 return rate | ≥ 25% | not measured: R13 missed 27 Dec and moves below her list; the 14 Dec data stays readable until about 14 Mar | ⚪ |
| T4 Coverage of the top 40 venues | ≥ 80% | official 51% (4 Dec), about 59% now (29 of 49), flat; 11 shows short (Scala 3, ADI 4, Rovati 4). M2 missed; new date 31 Jan awaits you | 🟡 |
| T5 Fresh data every night | 6 of 7 nights | workflow green 7 of 7 nights, 0 expired of 88 shows; all sources returned rows 7 of 7 nights (Ambrosiana's earlier gaps are unexplained, R49, R56) | 🟢 |

🟢 on track · 🟡 at risk · 🔴 not started / blocked · ⚪ unknown

## Launch progress

`██████████` **10 of 10** launch items done (web launched 13 Dec; milestone M1 met). Her list: 39 of 377 places live (17 Dec; the total rises, 27 entries had no id, R68). Week 53 "Now" list: 15 items, 0 done, 3 PRs in review.

| Done | In progress | Next up |
|---|---|---|
| All launch items; map never blank (R38a) | In review, ready to merge: #66 restore wrongly hidden shows (R54), #67 the list as data (R58), #69 crawl rules (R61), #71 new place types (R20), #68 and #70 docs. Nothing has merged since 17 Dec | R67 wrong prices (live bug) · R63 polite fetch module · R24 · R64 · R68 · R59a/b addresses · R21 · R60 · R66 · then R13 retention and the Scala, Rovati, ADI adapters |

**Week goal:** clear the merge queue, get false prices out of the app (R67), and put the polite fetcher (R63) in review.

## What happened recently

- **1 Jan:** weekly review. Still nothing merged since 17 Dec (15 days); seven PRs wait. Wrong prices now on 61 of 65 priced shows and also outside arte.it. Two uptime checks failed this morning (HTTP 429), then recovered. Outreach drafts for 4 to 10 Jan are ready. Details: `reports/2026-w53-review.md`.
- **28 Dec:** sprint plan. Production healthy. Nothing merged since 17 Dec, so the code-PR limit (3) blocks new work. New: R67 (59 of 63 priced shows show the day of the month as the price) and R68 (27 list entries without id). Details: `reports/2026-w53-metrics.md`.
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

About 1 hour, see [CEO_INBOX.md](CEO_INBOX.md) and "CEO this week" in [ROADMAP.md](ROADMAP.md):
- **Merge #66 first** (restores 9 hidden shows, deploys the API), then check `/health` (10 min). Do it well before 05:15 Milan time.
- **Telemetry check** on your phone plus the report line (5 min).
- Merge #71, then #67 and #69 once their `ROADMAP.md` conflicts are fixed, then #68 and #70 (25 min).
- Approve M2 to 31 Jan, the mission wording and R62 (5 min).
- Optional: Lighthouse (R50), Render build filter, the two permission emails.

## Production right now

API 🟢 up (1 Jan, 16:00 UTC) · /ready ok · live commit `cc61963`; `main` is `edb2c24` but only `company/` files differ, so the API is current · 88 shows · last data refresh 1 Jan 04:15 UTC ✅ · uptime: 2 failures on 1 Jan (06:30, 07:00 UTC, HTTP 429), all other checks green · Render and Supabase dashboards not reachable from this run · site on pages.dev not reachable from here
