# Weekly review 2026-w49 (4 Dec 2026)

## Shipped (merged to `main` since 28 Nov)

- R9 privacy page (#21), R3 Cloudflare Pages config (#22), R4 installable PWA (#24), R8 share links (#27)
- R6 per-source scrape report (#34), R17 permanent vs temporary count (#35)
- Fixes: source credit (#23), removal requests (#26), audit findings (#32), page titles (#33), plus the Nov 29 batch (#13 to #20)

Also merged on 4 Dec, after this review was drafted: #28 seed fix, #29 R10 reminders, #30 R19 Worker, #31 R11 coverage list. No agent code PRs are open.
Launch items: 8 of 10 built or merged; R3b (CEO connect) and R10 (in review) remain.

## Metrics

Full table: [2026-w49-metrics.md](2026-w49-metrics.md). Summary, 4 Dec:

| Target | Now |
|---|---|
| T1 Web live | not reachable from the sandbox; unconfirmed |
| T2, T3 | not reachable (no `DATABASE_URL`) |
| T4 | no percentage: venue sites unreachable; 27 of 40 listed venues have a temporary show |
| T5 | refresh green 3 and 4 Dec; none on 2 Dec; 0 of 84 shows expired |

API: 84 shows (69 temporary, 15 permanent), 59 venues; `/health` `94b402c` = `main`.

## What we learned

- The sandbox can't see the live site or venue sites, so T1 and T4 need a CEO check or a public-egress workflow (R11b).
- Scheduled GitHub cron drifts (a missed refresh on 2 Dec).
- Legal: no new risk. Add one line to the privacy page that link-preview crawlers and Cloudflare Functions fetch share pages; check PR #29 sends no show titles in telemetry.

## Growth: next week's 3 actions (drafts only)

1. Now, no URL needed: CEO sends moderator asks (r/milano, Polimi, Bocconi, IULM, NABA, expat groups), one a day: `company/growth/outreach/mods-prelaunch.md`.
2. After R3b and a real WhatsApp/Telegram preview check: email 10 small galleries: `company/growth/outreach/galleries.md`.
3. After R3b: "Cosa vedere questo weekend" (19-20 Dec) and first-Sunday (3 Jan) posts: `company/growth/moments-dec-jan.md`.

Gap for product-manager: telemetry doesn't record `?ref=`, so per-channel attribution isn't possible; we compare visits in the 48 h after each post.

## Next week's focus

Get R3b done and verify the site, merge #29/#31, then R11b, R18, R12. Growth drafts (`company/growth/moments-dec-jan.md`, `outreach/mods-prelaunch.md`) go out only after the live check.
