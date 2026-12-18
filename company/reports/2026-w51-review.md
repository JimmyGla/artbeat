# Weekly review 2026-w51 (Fri 18 Dec)

Numbers and sources: `2026-w51-metrics-fri.md` (measured 18 Dec, public endpoints only). Telemetry, Render, Supabase and pages.dev were not reachable from this run.

## Shipped (merged 11 to 17 Dec)

- Web launch (M1) met on 13 Dec; privacy controller (#53), Italian UI (#56, #58), map date chips (#57).
- 17 Dec: compact Discover header (#60), map never blank on a cold API (#62), data alerts (#63), three wrong pins fixed (#64), sprint plan and "her list first" (#61, #65).
- Earlier in the week: bot contact (#50), launch check, store listing draft, permission email fixes, design prototype.

## Waiting for the CEO

- #66 R54 restore wrongly hidden shows (5 hidden now) · #67 R58 `places.json`. Both clean, CI green.

## Metrics

| Target | Now | Trend |
|---|---|---|
| T1 live, PWA | met on the 13 Dec launch check; API healthy; Lighthouse not run | flat |
| T2 weekly users | unknown; the telemetry table grew by only 10 rows in 4 days after launch, and first visits are never recorded | unknown, probably far below 100 |
| T3 week-2 return | unknown; R13 must merge by 27 Dec | unknown |
| T4 coverage | official 51%, indicative 59% | flat; M2 (21 Dec) will be missed |
| T5 freshness | 7 of 7 nights; 0 of 89 expired; uptime 353 of 353; 5 current shows wrongly hidden | met, with the R54 bug |
| Her list | 39 of 377 live | flat |

## What we learned

- Launch week brought almost no measurable use; outreach has to start for real (w52 plan).
- Telemetry misses first visits (needs a privacy-reviewed fix).
- The R54 bug is growing (3 to 5 hidden shows) until #66 merges.
- Four places on her list have only Instagram pages; the crawler will not visit social sites.
- Legal check was limited (no shell in that session); R61 is not started.

## Next week's focus (w52)

Merge #66 and #67; R61 and R20; R13 before 27 Dec; outreach per `growth/launch-plan-w52.md`; telemetry reading on 21 Dec. Venue-site work (R59, R60, R7c to R7e, R43) needs a session that can reach the sites.
