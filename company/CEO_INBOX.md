# CEO inbox

Rewritten every Friday by `/weekly-review`. Everything the team needs from the
CEO, in one place, so a week's decisions take one sitting.

Each item: what's asked · the team's recommendation · **what happens if you
don't answer** · time it takes you.

_Last rewritten: 2026-12-11 (week 50)._

## Open

Most important first. Launch is Mon 14 Dec.

1. **Finish the web launch (R3b), ~15 min, before Monday.** Set `CLIENT_URL`
   on Render to the production pages.dev URL, then open that URL on a phone and
   check the map loads with data and the privacy page opens. The team can't
   reach pages.dev or the API host from its sandbox, so T1 is unconfirmed.
   · Recommend: do it this weekend; then tell the team the URL so the smoke check (R16) and the growth drafts can run.
   · **Default:** launch slips until it is done. · 15 min.
2. **Scheduler setup (R19), `DEPLOY.md` §6, ~10 min.** Without it the nightly
   refresh runs at 13:00 to 20:00 UTC instead of 04:15, and the 30-minute
   uptime check runs every 8 to 12 hours (one failed uptime run on 11 Dec, 11:00 UTC; the next passed). Also add a free external pinger on `/health`.
   · Recommend: do it with item 1.
   · **Default:** schedules keep drifting; nothing breaks. · 10 min.
3. **Week-51 outreach: approve and send (drafts ready).** Plan in
   `company/growth/launch-plan-w51.md`: (a) 10 to 20 personal WhatsApp messages Mon to Wed; (b) at most one community post per day from Tue (r/milano, one student group, one expat group); (c) 5 gallery emails Thu to Fri, after we check each listing. All need item 1 first.
   · Recommend: approve (a) now; send (b) and (c) yourself once the URL works and a WhatsApp link preview is checked.
   · **Default:** nothing is sent. · 20 min.
4. **Two permission emails from you.** Art Around (draft `company/legal/R7f-artaround.md`, ~34 gallery shows we lack) and the Comune di Milano bot request (`company/legal/R7g-comune-milano-request.md`; PR #39 found no permitted feed). Castello, Novecento, GAM are blocked until the Comune answers, which holds T4 down.
   · Recommend: send both next week; no reply is expected before launch.
   · **Default:** both stay out. · 10 min.
5. **Charter wording (carried from 4 Dec).** Mission becomes "Be the app people in Milan open to decide what art to see: which exhibition this week, and which museums, galleries, churches and public works are worth a visit." T1 to T5 unchanged.
   · Recommend: approve.
   · **Default:** the charter keeps the old wording; the plan still runs. · 2 min.

## Waiting (defaults apply, no action needed)

- **Telemetry numbers (T2, T3):** still unmeasured; run `npm run telemetry:report` in `server/` weekly if you can (3 min). Default: both stay "unknown".
- **Metro-area rule (R33):** places outside the Milan comune stay `blocked` in `master-list-tracking.md`.
- **Nominatim contact:** the team uses `https://github.com/JimmyGla/artbeat`.
- **Phone-check the PWA (PR #24)**: fold into item 1.

## Being watched (no action yet)

- **Ambrosiana adapter (R7b):** merged, but the 11 Dec refresh log shows 0 events from it and no Ambrosiana venue in the API. Engineer task next week, along with `skipImage: true` for it (legal note).
- **Shows without `artForms`:** 22 on 7 Dec, 51 on 11 Dec; cause not checked yet (R42).
- **Live API commit** is still `151ec9b`; later `main` commits touch no server code, so no redeploy was expected.

## Answered


- 2026-12-04 — Save shows without an account (decision A): yes, local-first saves; sign-in sync later (R41).
- 2026-11-27 — Charter targets T1–T5: confirmed as proposed.
- 2026-11-27 — Web host: Cloudflare Pages.
- 2026-11-27 — Merge the `agent-team` PR and create the routines: done (PR #6, five routines live).
- 2026-11-27 — Faster plan (web launch by 14 Dec, PR limit 3): merged (PR #9).
