# Weekly review 2026-w53 (Fri 1 Jan 2027)

Numbers and sources: `2026-w53-metrics-fri.md` (public endpoints and GitHub API only). Telemetry, Render, Supabase and pages.dev were not reachable. Legal note: `company/legal/2026-w53-weekly.md`. Growth drafts: `company/growth/w02-*.md`.

## Shipped

Nothing merged this week, or since 17 Dec (15 days). Seven PRs wait: #66 (R54), #67 (R58), #71 (R20) are code, all green; #68, #69, #70, #72 are docs. The live API (`cc61963`, the merge of #64) matches `main` for code; `main` only added `company/` files. Production was healthy: refresh 7 of 7 nights, 0 of 88 shows expired; uptime 223 runs since 28 Dec with 2 failures (1 Jan, 06:30 and 07:00 UTC, HTTP 429), cause unknown.

## Metrics

| Target | Now | Trend |
|---|---|---|
| T1 live, PWA | met on the CEO's 13 Dec check; Lighthouse not run | flat |
| T2 weekly users | unknown; at most 3 installs recorded 25 Dec to 1 Jan | flat, near zero |
| T3 week-2 return | unknown; R13 not built, missed 27 Dec | n/a |
| T4 coverage | official 51% (4 Dec), indicative 59% (29 of 49) | flat |
| T5 freshness | 7 of 7 nights; 0 of 88 expired | met |
| Her list | 39 of 377 live (not re-counted) | flat |

## What we learned

- The wrong-price bug is live and growing: 61 of 65 priced temporary shows (59 of 63 on Monday). Legal: it also hits other sources (Mariani) and possibly scraped `FREE` rows.
- Delivery is stalled by the merge queue, not by the team: the 3-code-PR limit blocks R67 and R13.
- Usage is near zero by what we can see; outreach has not started because the drafts waited on R67. Growth now proposes actions that do not depend on it.
- Hidden shows with a future end date stay at 10; #66 would restore 5.

## Next week's focus (w01, 4 to 10 Jan)

After #66 merges: R67 (all sources, `FREE` rows) first, then R13 and R63. Outreach per the three `w02` drafts. The CEO telemetry check decides whether usage is really near zero.
