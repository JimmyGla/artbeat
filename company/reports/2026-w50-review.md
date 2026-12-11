# Weekly review, 2026-w50 (Fri 11 Dec 2026)

## Shipped (merged 10 Dec, nine PRs)

- **Data:** R7a Grande Brera adapters (#41): Brera, Palazzo Citterio and Braidense now list shows. R7b Ambrosiana adapter (#40) merged but delivers 0 events so far.
- **Visible:** R34 Discover opens on what's on, with permanent collections behind a chip (#44).
- **Plans and research:** w50 visible-work plan R34 to R41 (#42), sprint plan (#43), master list as the base of ArtBeat, R20 to R33 (#38), artaround verdict "ask first" (#37), civic sources: no permitted feed, request drafted (#39).
- **CI:** main runs are never cancelled (#45).
- Still open: none. #36 (w49 review) was closed without merge; its content is superseded by this review.

## Metrics (details: `2026-w50-metrics.md`)

| Target | Goal | Now | |
|---|---|---|---|
| T1 Web app live, shareable | live by 14 Dec | PWA, share links, reminders merged; production URL not confirmed (R3b, CEO; pages.dev not reachable from here) | 🔴 |
| T2 Weekly active users | ≥ 100 | unknown: telemetry not reachable | ⚪ |
| T3 Week-2 return | ≥ 25% | unknown; no retention metric (R13) | ⚪ |
| T4 Coverage, top 40 venues | ≥ 80% | official 25/49 = 51% (4 Dec); indicative 27/49 = 55%, not a re-count | 🔴 |
| T5 Fresh nightly | 6 of 7 | 7 of 7 green (5 to 11 Dec); 0 expired of 86 shows | 🟢 |

## What we learned

- Scraping works for the Brera group; Ambrosiana does not yet (0 events, cause unknown).
- Shows missing `artForms` jumped from 22 to 51; nobody has looked at why.
- The scheduler drifts (refresh 13:00 to 20:00 UTC; uptime every 8 to 12 h), and one uptime run failed on 11 Dec 11:00 UTC (the next passed).
- Legal: privacy page matches the telemetry code; no launch blocker. Ambrosiana needs `skipImage: true` (its robots excludes the image folder). Note: `company/legal/R7a-R7b-brera-ambrosiana.md`. The legal check could not run diffs or re-fetch Ambrosiana's site.
- The live API commit is still `151ec9b`; later merges touch no server code.

## Next week's focus (w51, launch week)

1. CEO: R3b and R19 (inbox items 1 and 2). Then R16 smoke check.
2. Engineer: Ambrosiana 0 events plus `skipImage`; R35 compact Discover header.
3. Growth: the three actions in `company/growth/launch-plan-w51.md`, all after the URL works.
4. Data: look into the `artForms` jump and the uptime failure (R42/R18).
