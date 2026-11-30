# Metrics 2026-w49 (measured 2026-11-30)

| Target | Goal | This week | Last week (w48) | Trend | Source |
|---|---|---|---|---|---|
| T1 Web app live, PWA, shareable | live by 2026-12-14 (M1) | Hosting config merged (R3, PR #22), but live status is unknown. https://artbeat.pages.dev could not be checked (egress proxy refused the host). PWA not started: `client/public` has no manifest (R4 still "ready"). Shareable links unverified. | Not live | Hosting config merged, still not verifiably live | git log and `client/public` listing, 2026-11-30; DEPLOY.md for the expected URL |
| T2 Weekly active users | >= 100 | not reachable (telemetry needs DATABASE_URL) | not reachable | n/a | none |
| T3 Week-2 return | >= 25% | not reachable (telemetry) | not reachable | n/a | none |
| T4 Coverage at top 40 venues | >= 80% | unknown. company/coverage.md still does not exist. For context only: the API lists 55 venues, and 51 of them have at least one show among the 79 current shows. This is not a coverage measure. | unknown | n/a | GET /api/cities/milan/venues and /exhibitions, 2026-11-30 |
| T5 Freshness: scrape success | every source >= 6 of 7 nights | unknown. Per-source nightly results are not available from public endpoints, and `gh` has no repo context here. R6 (per-source report) is not done. | Partial (run #66 ok on 27 Nov, per caller) | n/a | none |
| T5 Freshness: expired shows | 0 listed past end date | 0 of 79 have endsOn before 2026-11-30 | 0 of 78 | Flat on expired shows; 1 more show listed | GET /api/cities/milan/exhibitions, 2026-11-30 (w48 figure from last report) |

Other checks, 2026-11-30:
- API /health: 200, commit 14ab0eb2 (matches the repo head at the latest merge, PR #23).
- /ready: 200. The exhibitions call took about 20 s (cold start).
- Exhibitions: 79 shows. Venues: 55, none flagged as placeholder.

What moved: R3 (Cloudflare Pages config) and R9 (privacy page) merged. The API redeployed to the latest commit. The show count went from 78 to 79, with 0 expired.
What didn't: T2 and T3 are still unmeasurable here. T4 still has no checklist. T1 still has no PWA, and a live site can't be confirmed from this session. M1 is 14 days away.
What I'd change:
- Ask the data-editor to create company/coverage.md this week, since M2 depends on it.
- Do R4 (PWA) and R6 first among the remaining launch items.
- Have the CEO complete the Pages connect, then re-check the URL from an unrestricted session.
- Run `npm run telemetry:report` from a session with server/.env.
- company/STATUS.md is stale. It still shows R3 as next up and 3 of 10 blockers done.
