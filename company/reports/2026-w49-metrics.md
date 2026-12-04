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

---

## Re-measured 2026-12-04

Prior numbers above (measured 2026-11-30) are kept unchanged.

| Target | Goal | 2026-11-30 | Re-measured 2026-12-04 | Trend | Source |
|---|---|---|---|---|---|
| T1 Web app live, PWA, shareable | live by 2026-12-14 (M1) | Live status unknown; no PWA manifest | Not reachable: https://artbeat.pages.dev is blocked by the sandbox proxy, so live status, Lighthouse PWA and share links are unverified from this session. API side: /health 200, commit 94b402c (= main HEAD per caller), /ready 200 with database "up". | Unknown (API current, front end unverified) | /health and /ready, 2026-12-04. R4 (PWA) status not re-checked in this pass. |
| T2 Weekly active users | >= 100 | not reachable | not reachable (needs DATABASE_URL) | n/a | none |
| T3 Week-2 return | >= 25% | not reachable | not reachable (needs DATABASE_URL) | n/a | none |
| T4 Coverage at top 40 venues | >= 80% | unknown (no checklist) | Not measurable: company/coverage.md (R11, data-editor, refreshed 2026-12-02; PR #31 still open) compared 0 of 40 venues with their own sites, because the venue sites were blocked, so no percentage is stated. Context only, not coverage: 27 of the 40 listed venues have at least one temporary show in ArtBeat, 2 are listed with no current show, 8 candidates are absent from the venue list. | Baseline exists, value unknown | company/coverage.md "T4 baseline" (API snapshot 2026-12-02) |
| T5 Freshness: scrape success | every source >= 6 of 7 nights | unknown | Workflow level only: "Refresh data" succeeded on all scheduled runs 28 Nov, 29 Nov, 30 Nov, 1 Dec, 3 Dec and 4 Dec (runs #68, #70, #73, #74, #75, #76). No scheduled run is listed for 2 Dec, so 6 of the last 7 nights have a scheduled run, all green. Manual dispatches on 28 and 29 Nov also green. Per-source results: unknown (not in public endpoints). | Improved from "partial" to 6/7 at workflow level; per-source still unknown | `gh api repos/jimmygla/artbeat/actions/workflows/refresh-data.yml/runs`, 2026-12-04 |
| T5 Freshness: expired shows | 0 listed past end date | 0 of 79 | 0 of 84 have endsOn before 2026-12-04. The earliest endsOn is 2026-12-04 itself (ends today, not yet past); 15 permanent shows have no end date. | Flat on expired; +5 shows | GET /api/cities/milan/exhibitions, 2026-12-04 |

Other checks, 2026-12-04:
- Exhibitions: 84 shows (69 temporary, 15 permanent) vs 79 on 2026-11-30 and 82 on 2026-12-02 (coverage.md). Venues: 59 vs 55 on 2026-11-30 (coverage.md reported 55 on 2026-12-02). 51 distinct venues have at least one show. These are content counts, not coverage.
- CI success on 94b402c (2026-12-04 10:18Z). Uptime success 2026-12-04 13:58Z.
- Merged since last measurement per caller: R6 (#34, per-source report) and R17 (#35, permanent-collection handling).

What moved: the API is on 94b402c (was 14ab0eb2), and Refresh data is green on every scheduled run since 28 Nov except one missing night (2 Dec). Shows rose from 79 to 84 and venues from 55 to 59, still with 0 expired. R6 and R17 merged, and coverage.md now exists (PR #31 open).
What didn't: T2 and T3 are still unreachable. T1 can't be verified because the Pages host is blocked here. T4 still has no percentage because venue sites were unreachable. Per-source T5 is still unknown, and the 2 Dec gap is unexplained.
What I'd change:
- Have the CEO check artbeat.pages.dev from an unrestricted session, with Lighthouse PWA, before M1 (2026-12-14).
- Re-run the T4 comparison from a session with open egress, and merge #31.
- Find out why no scheduled Refresh data run appears on 2 Dec. Read the R6 per-source report for the real T5 number.
- Run `npm run telemetry:report` from a session with server/.env for T2 and T3.
