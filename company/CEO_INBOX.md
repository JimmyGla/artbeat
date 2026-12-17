# CEO inbox

Rewritten every Friday by `/weekly-review`. Everything the team needs from the
CEO, in one place, so a week's decisions take one sitting.

Each item: what's asked · the team's recommendation · **what happens if you
don't answer** · time it takes you.

_Last rewritten: 2026-12-11 (week 50). Updated 2026-12-14 (sprint plan): items 1 and 2 are done; new items below._

## Open

Most important first. Launch is Mon 14 Dec.

1. **Done 14 Dec:** web launch (R3b) and scheduler (R19) are finished; thank you.
2. **Small checks this week (see ROADMAP "CEO this week"):** Lighthouse on pages.dev (R50, 5 min) · Render build filter (R52, 3 min, optional) · telemetry line on 21 Dec (R53, 3 min). Defaults: T1 stays "met on your word", T2 stays unknown.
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

6. **New date for M2 (added 17 Dec).** With her list first, T4 at 80% by 21 Dec will almost certainly be missed.
   · Recommend: move M2 to 31 Jan 2027, and add "places from her list live, N of 377" next to T4. The 28 Feb deadline for all targets stays.
   · **Default:** the charter keeps 21 Dec and the weekly review reports it as missed. · 2 min.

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
