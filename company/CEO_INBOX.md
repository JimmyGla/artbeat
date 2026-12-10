# CEO inbox

Rewritten every Friday by `/weekly-review`. Everything the team needs from the
CEO, in one place, so a week's decisions take one sitting.

Each item: what's asked · the team's recommendation · **what happens if you
don't answer** · time it takes you.

_Last rewritten: 2026-11-28 (week 48); watch list refreshed 2026-11-29._

## Open

1. **Privacy page before launch (R9).** The app links to
   `https://artbeat.app/privacy`, but no privacy page exists in the client or
   in `company/legal/`. Needs to be live by ~14 Dec.
   · Recommend: let `legal-privacy` draft it and the engineer serve it at
   `/privacy` on the free `*.pages.dev` URL (and point the in-app link there).
   · **Default:** the team does exactly that; you review the PR. · 10 min.
2. **Cloudflare Pages "connect repo" (R3).** Nobody has built R3 yet, so the
   web launch (14 Dec) is the tightest item. When the R3 PR lands, the
   one-time connect takes you ~10 min following `DEPLOY.md`.
   · Recommend: merge R3 as soon as it's reviewed.
   · **Default:** nothing for you to do until the PR exists; the nightly
   engineer builds R3 next. · 10 min (later).
3. **Gallery outreach and student-group posts (drafts ready).** Drafts are in
   `company/growth/`. They need the public URL, so earliest send is ~10 Dec;
   emails go from you.
   · Recommend: approve sending the gallery emails once R3 + R8 are live.
   · **Default:** nothing is sent. · 5 min to read.
4. **Telemetry numbers (T2, T3).** Routines have no `DATABASE_URL`, so weekly
   active users and return rate can't be measured by the team.
   · Recommend: once a week run `npm run telemetry:report` in `server/` on
   your machine and paste the output in a PR comment or to the team.
   · **Default:** T2 and T3 stay "unknown". · 3 min/week.
5. **Replace the Nominatim contact (engineer task).** The geocoder's
   User-Agent contact is the placeholder `https://github.com/artbeat`; the
   Nominatim policy wants a real contact. Recommend using a real project
   contact (your choice of email or repo URL). **Default:** the team uses the
   repo URL `https://github.com/JimmyGla/artbeat`. · 1 min.

6. **(2026-11-30) Pinger and dashboards.** (a) Create a free external pinger
   (UptimeRobot or similar) on `/health`: GitHub's cron runs `uptime.yml` about
   every 6 h, not every 30 min. (b) Glance at the Render and Supabase
   dashboards and advisors; the team can't reach them.
   · **Default:** nothing changes. · 10 min.
7. **(2026-11-30) Phone-check the PWA (PR #24, merged) and do the Cloudflare connect (R3b).**
   R3 and R9 are merged; these two are what stand between us and M1 (14 Dec).
   · **Default:** M1 slips. · 10 min each.

8. **(2026-12-04) Charter wording after the master-list decision.** The
   charter's mission says "decide which exhibition to see this week"; ArtBeat
   now also holds permanent places (churches, architecture, public art...).
   · Proposed edit to `CHARTER.md` Mission: "Be the app people in Milan open to
   decide what art to see: which exhibition this week, and which museums,
   galleries, churches and public works are worth a visit." Targets T1 to T5
   unchanged. (`CLAUDE.md`'s first line, "Map of art exhibitions in Milan",
   would follow.)
   · Recommend: approve.
   · **Default:** the charter keeps its old wording; the plan in `ROADMAP.md`
   still runs. · 2 min.
9. **(2026-12-04) Metro-area rule (R33).** A few master-list places are just
   outside Milan: MUNAF (Cinisello Balsamo), Museo dei Giovani Artisti
   (Idroscalo), and fairs at Rho (Salone del Mobile) and Novegro (Brocantage).
   · Recommend: Milan comune only for places; fairs marketed as Milan events
   are listed with their real venue.
   · **Default:** as recommended; those rows stay `blocked` in
   `master-list-tracking.md` until you say otherwise. · 1 min.
10. **(2026-12-04) Send a permission email to Art Around (R7f).** Its Milan
   list has ~34 gallery shows we lack. It has no terms page, but its curated
   archive may carry database rights, so we ask before copying. The draft
   (Italian + English) is in `company/legal/R7f-artaround.md`. Send it from an
   ArtBeat address to contact@artaround.info, then paste the reply into that note.
   · Recommend: send it this week; a reply before launch isn't expected.
   · **Default:** artaround stays out; we launch without its gallery shows. · 5 min.

## Being watched (no action yet)

- **Nightly data refresh (R1):** done. Scheduled runs #66, #68 and #70
  succeeded on 27, 28 and 29 Nov (3 in a row). The standup keeps watching.
- **Auto-deploy (R2):** done. `/health` reported `cdbe6c8`, the same as
  `main` HEAD, on 29 Nov.
- **Can routines open PRs themselves?** This run has GitHub tools, so yes.

## Answered

- 2026-12-04 — Save shows without an account (decision A): yes, local-first saves; sign-in sync later (R41).
- 2026-11-27 — Charter targets T1–T5: confirmed as proposed.
- 2026-11-27 — Web host: Cloudflare Pages.
- 2026-11-27 — Merge the `agent-team` PR and create the routines: done (PR #6, five routines live).
- 2026-11-27 — Faster plan (web launch by 14 Dec, PR limit 3): merged (PR #9).
