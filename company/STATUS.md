# ArtBeat — where we are

**Start here.** One page, rewritten by `/sprint-plan` (Monday) and
`/weekly-review` (Friday). Details live in the files linked below.

_Last updated: 2026-12-11 (weekly review, week 50)_

## Where we're going

**Web launch ~14 Dec 2026 · user targets by late Jan 2027 · deadline 28 Feb 2027.**

**Goal:** real people in Milan using ArtBeat as a free web app
(details: [CHARTER.md](CHARTER.md)).

| Target | Goal | Now | |
|---|---|---|---|
| T1 Web app live & shareable | public URL, installable | PWA, share links and reminders merged; Cloudflare Pages is connected (a preview build of PR #43 deployed 7 Dec); still to confirm: production URL on a phone and `CLIENT_URL` on Render (R3b) | 🔴 |
| T2 Weekly active users | ≥ 100 | unknown: telemetry not reachable by the team | ⚪ |
| T3 Week-2 return rate | ≥ 25% | not measured yet (R13) | ⚪ |
| T4 Coverage of the top 40 venues | ≥ 80% | official 25 of 49 = 51% (4 Dec); about 55% now if Brera counts (not a re-count) | 🔴 |
| T5 Fresh data every night | 6 of 7 nights | 7 of 7 nights green (5 to 11 Dec); 0 expired of 86 shows | 🟢 |

🟢 on track · 🟡 at risk · 🔴 not started / blocked · ⚪ unknown

## Launch progress

`████████░░` **8 of 10** launch items done ([ROADMAP.md](ROADMAP.md), "Now")

| Done | In progress | Next up |
|---|---|---|
| R1 nightly refresh · R2 auto-deploy · R3 hosting config · R4 installable app · R5 ended shows hidden · R8 share links · R9 privacy page · R10 reminders · also R6, R11, R17, R7a Brera adapter and R34 Discover opens on what's on (10 Dec) | R7b Ambrosiana adapter merged but returns 0 shows (to debug) | R3b last steps (you) · R19 scheduler setup, `DEPLOY.md` §6 (you; code merged in PR #30, not deployed) · then R16 launch smoke check · week-50 visible work R34 to R41 (plan merged in PR #42) |

## What happened recently

- **11 Dec:** weekly review. Nine PRs merged on 10 Dec (Brera adapters, Ambrosiana adapter, Discover redesign start, master-list plan, civic and artaround legal notes, CI fix). No open PRs. Legal: no launch blocker. Risks: production URL unconfirmed, scheduler drifting, Ambrosiana shows 0, `artForms` gaps rose to 51.

- **7 Dec:** sprint plan. Merged since last week: scrape report, coverage list, permanent-vs-temporary count, share links, reminders, and the code for an on-time scheduler (PRs #27 to #35; the scheduler is not live yet, it needs your setup in `DEPLOY.md` §6, R19). Seven agent PRs waited for you (#36 to #42); #42 and #41 have since merged.
- **4 Dec:** weekly review; coverage list shows we cover 51% of the top venues.
- **30 Nov:** sprint plan. R3 and R9 merged; R4 PWA merged (PR #24). Site liveness couldn't be checked from the planning sandbox. GitHub's schedule runs the 30-minute uptime check only about every 6 hours.
- **29 Nov:** show-page crash, "free entry" label, Discover date chips and Triennale scraping fixed (PRs #13 to #18). Nightly refresh green 3 days in a row; deploy matches `main`.
- **28 Nov:** weekly review. Arte.it venue and geocoding fixes merged (PRs #10, #11); a scheduled data refresh ran green on 27 Nov. Risks: no privacy page yet, web host not set up (R3).
- **27 Nov:** the agent team was set up (PRs #6, #7). Strategy: web app first, €0 budget. Targets confirmed; Cloudflare Pages chosen.
- **Earlier:** the arte.it scraper now crawls the whole Milan listing (PR #5); the refresh workflow fixed (PRs #3, #4).

## What we need from you

See [CEO_INBOX.md](CEO_INBOX.md). Launch is Mon 14 Dec and one thing decides it: finish R3b (set `CLIENT_URL` on Render, open the production URL on a phone), about 15 min. Then the scheduler setup in `DEPLOY.md` §6 (~10 min), approve the week-51 outreach drafts, send two permission emails (Art Around, Comune), and approve the charter wording.

## Production right now

API 🟢 up (public API host, 11 Dec) · live commit `151ec9b`, no server changes since · 86 shows, 60 venues · last data refresh 11 Dec 04:15 UTC ✅ (manual run) · one uptime check failed 11 Dec 11:00 UTC, next passed · site on pages.dev not reachable from here · Supabase and Render dashboards not checked this run
