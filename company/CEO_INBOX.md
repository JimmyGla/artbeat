# CEO inbox

Rewritten every Friday by `/weekly-review`. Everything the team needs from the
CEO, in one place, so a week's decisions take one sitting.

Each item: what's asked · the team's recommendation · **what happens if you
don't answer** · time it takes you.

_Last rewritten: 2026-12-18 (week 51 review)._

## Open

Most important first. Max 5; the rest wait.

1. **Merge the two open PRs, #66 first.** #66 (R54) brings back 5 shows the nightly wrongly hid, including Castello's only temporary show (Cattaneo), SOIL at MUDEC and Schifano at Citterio. #67 (R58) is her list as `places.json` (377 rows); it changes nothing live. Both pass CI and are mergeable. Merging #66 deploys the API.
   · Recommend: merge #66 today or tomorrow, #67 after a skim. · **Default:** both stay open and 5 shows stay hidden; the PR limit stops new work at 3. · 10 min each.
2. **Week-52 outreach (21 to 27 Dec), drafts ready.** Plan `company/growth/launch-plan-w52.md`: (a) 10 to 20 WhatsApp messages Mon to Wed, (b) two community posts on 26 and 27 Dec if each group's rules allow, (c) two stories. Gallery emails move to 7 Jan and student groups to about 11 Jan, because of the holidays. Launch week showed 10 stored telemetry events in 4 days, so outreach is the main lever for T2.
   · Recommend: approve and send (a) first. · **Default:** nothing is sent. · 20 min, then about 10 a day.
3. **Two permission emails (carried from 11 Dec).** Art Around (`company/legal/R7f-artaround.md`) and the Comune di Milano (`company/legal/R7g-comune-milano-request.md`). Castello, Novecento and GAM stay out until the Comune answers.
   · Recommend: send both before the holidays. · **Default:** both stay out. · 10 min.
4. **Two 2-minute approvals.** (a) New date for M2: 31 Jan 2027, plus "places from her list live, N of 377" next to T4 (21 Dec at 80% will be missed: no PR exists for Scala, ADI or Rovati). (b) Charter mission wording: "Be the app people in Milan open to decide what art to see: which exhibition this week, and which museums, galleries, churches and public works are worth a visit."
   · Recommend: approve both. · **Default:** the charter keeps 21 Dec and the old wording; the review reports M2 as missed. · 4 min.
5. **Count first visits?** Today nothing is sent until the user has seen the diagnostics notice, so a first open is never recorded. T2 undercounts and the T3 cohort misses one-time visitors. The fix is a telemetry change; the telemetry schema is a privacy boundary, so `legal-privacy` reviews it and the privacy page changes with it.
   · Recommend: yes, as a small task (R62) reviewed by `legal-privacy`. · **Default:** not built; T2 stays an undercount and is reported as such. · 3 min.

## Small checks (from ROADMAP "CEO this week")

- Mon 21 Dec: `npm run telemetry:report -- 7` in `server/`, paste only the "Distinct installs" line (R53, 3 min). Default: T2 stays "unknown".
- Lighthouse on pages.dev (R50, 5 min). Default: T1 stays "met on your word".
- Render build filter (R52, 3 min, optional).

## Waiting (defaults apply, no action needed)

- **Metro-area rule (R33):** places outside the Milan comune stay `blocked`.
- **Nominatim contact:** the team uses `https://github.com/JimmyGla/artbeat`.
- **Social-only sites:** four places on her list give only an Instagram page. Proposed rule in R61: the crawler never visits social networks; `data-editor` enters those addresses by hand or skips them as "social-only". Applies unless you object.

## Being watched (no action yet)

- **R13 retention metric** must merge by 27 Dec for the 28 Dec reading.
- **Ambrosiana** returned 0 links on 16 and 17 Dec (3 shows stayed visible); the run report counts that as success (R49).
- **28 of 89 shows without `artForms`.**
- **Venue sites are blocked from the agents' sandbox**, so R59, R60, R43 and the Scala, ADI and Rovati adapters need a session that can reach them.

## Answered

- 2026-12-17 — Her list comes first (R58 to R61): done, see `DECISIONS.md`.
- 2026-12-14 — Web launch (R3b) and scheduler (R19): done; launch check GO 13 Dec.


- 2026-12-04 — Save shows without an account (decision A): yes, local-first saves; sign-in sync later (R41).
- 2026-11-27 — Charter targets T1–T5: confirmed as proposed.
- 2026-11-27 — Web host: Cloudflare Pages.
- 2026-11-27 — Merge the `agent-team` PR and create the routines: done (PR #6, five routines live).
- 2026-11-27 — Faster plan (web launch by 14 Dec, PR limit 3): merged (PR #9).
