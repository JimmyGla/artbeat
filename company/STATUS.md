# ArtBeat — where we are

**Start here.** One page, rewritten by `/sprint-plan` (Monday) and
`/weekly-review` (Friday). Details live in the files linked below.

_Last updated: 2026-12-04 (weekly review, week 49)_

## Where we're going

**Web launch ~14 Dec 2026 · user targets by late Jan 2027 · deadline 28 Feb 2027.**

**Goal:** real people in Milan using ArtBeat as a free web app
(details: [CHARTER.md](CHARTER.md)).

| Target | Goal | Now | |
|---|---|---|---|
| T1 Web app live & shareable | public URL, installable | hosting config and privacy page merged; PWA (PR #24) merged; waiting on your Cloudflare connect (R3b); not confirmed live | 🔴 |
| T2 Weekly active users | ≥ 100 | unknown: telemetry not read yet | ⚪ |
| T3 Week-2 return rate | ≥ 25% | not measured yet (R13) | ⚪ |
| T4 Coverage of the top 40 venues | ≥ 80% | not measured yet (R11); 79 shows at 39 venues (55 venues listed) | ⚪ |
| T5 Fresh data every night | 6 of 7 nights | 0 expired of 79 shows; last 5 refreshes green (latest 29 Nov); per-source report still missing (R6) | 🟡 |

🟢 on track · 🟡 at risk · 🔴 not started / blocked · ⚪ unknown

## Launch progress

`██████░░░░` **6 of 10** launch items done ([ROADMAP.md](ROADMAP.md), "Now")

| Done | In progress | Next up |
|---|---|---|
| R1 nightly refresh · R2 auto-deploy · R3 hosting config · R4 installable app (PR #24) · R5 ended shows hidden · R9 privacy page | R8 share links (PR #27, waiting for your merge) | R3b Cloudflare connect (you) · R10 reminders · R11 coverage list · R6 scrape report |

## What happened recently

- **30 Nov:** sprint plan. R3 and R9 merged; R4 PWA merged (PR #24). Site liveness couldn't be checked from the planning sandbox. GitHub's schedule runs the 30-minute uptime check only about every 6 hours.
- **29 Nov:** show-page crash, "free entry" label, Discover date chips and Triennale scraping fixed (PRs #13 to #18). Nightly refresh green 3 days in a row; deploy matches `main`.
- **28 Nov:** weekly review. Arte.it venue and geocoding fixes merged (PRs #10, #11); a scheduled data refresh ran green on 27 Nov. Risks: no privacy page yet, web host not set up (R3).
- **27 Nov:** the agent team was set up (PRs #6, #7). Strategy: web app first, €0 budget. Targets confirmed; Cloudflare Pages chosen.
- **Earlier:** the arte.it scraper now crawls the whole Milan listing (PR #5); the refresh workflow fixed (PRs #3, #4).

## What we need from you

See [CEO_INBOX.md](CEO_INBOX.md): 7 items, about 40 minutes in all, mostly defaults. The two that decide the 14 Dec launch: do the Cloudflare Pages connect (R3b, ~10 min) and try the installed app on a phone. Also: a free external uptime pinger, and a look at the Render and Supabase dashboards (we can't see them).

## Production right now

API 🟢 up · DB 🟢 ready · last data refresh 29 Nov 15:57 UTC ✅ · deployed `14ab0eb` = `main` · Render and Supabase dashboards not checked (not reachable)
