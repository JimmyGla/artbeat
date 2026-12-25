# Weekly review 2026-w52 (Fri 25 Dec)

Numbers and sources: `2026-w52-metrics-fri.md` (public endpoints only). Telemetry, Render, Supabase and pages.dev were not reachable. Legal note: `company/legal/2026-w52-weekly.md`. Growth plan: `company/growth/launch-plan-w53.md`.

## Shipped

Nothing merged this week (last merge 17 Dec, `main` is `edb2c24`). Six PRs wait, all with green CI: #66 (R54), #67 (R58), #71 (R20) are code; #68, #69, #70 are docs. The live API (`cc61963`) matches `main` for `server/` and `client/`. Production was healthy: uptime 225 of 225 since Monday, every nightly refresh on time.

## Metrics

| Target | Now | Trend |
|---|---|---|
| T1 live, PWA | met on the launch check; Lighthouse not run | flat |
| T2 weekly users | unknown; at most 1 telemetry row added in 7 days | down |
| T3 week-2 return | unknown; R13 not started | n/a |
| T4 coverage | official 51%, indicative 59% (29 of 49); M2 missed on 21 Dec | flat |
| T5 freshness | 7 of 7 nights; 0 of 86 expired; Ambrosiana 4 of 7 (not met) | flat |
| Her list | 39 of 377 live (17 Dec, not re-counted) | flat |

## What we learned

- Recorded use is near zero, or sending is broken; the CEO test in inbox item 3 tells which.
- The app shows wrong prices on arte.it shows (the day of the month the show opened). Found by growth, confirmed by the chief of staff on the live API. Proposed R67.
- The hidden-show bug grew from 8 to 10 shows while #66 waits.
- Legal: no blocker on the open PRs. Before crawling: the snapshot artifact must not hold full venue HTML (public repo), and R62 must send after the notice, not before.
- With the 3-PR limit reached and nothing merged, the team cannot move; the holiday is the likely reason.

## Next week's focus (w53)

If #66 merges: R67 (price fix) first, then R13 and R63. Outreach per `launch-plan-w53.md` once R67 is accepted. R43, R59 and the adapters wait for the snapshot workflow.
