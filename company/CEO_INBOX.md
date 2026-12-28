# CEO inbox

Rewritten every Friday by `/weekly-review`. Everything the team needs from the
CEO, in one place, so a week's decisions take one sitting.

Each item: what's asked · the team's recommendation · **what happens if you
don't answer** · time it takes you.

_Last rewritten: 2026-12-25 (week 52 review); sprint plan 28 Dec added the note below. Nothing has merged since 17 Dec._

> **28 Dec update:** the false-price bug (item 2) is confirmed on 59 of 63 priced temporary shows and is task R67, ranked right after R54. #67 and #69 conflict with neighbouring PRs only in `ROADMAP.md`; the team will drop their roadmap edits. Merge order: #66, #71, then the rest.

## Open

Most important first. Max 5; the rest wait.

1. **Merge #66 (R54), then #67, #69, #68, #70, #71.** #66 brings back shows the nightly withdrew when their source skipped them; hidden shows with a future end date grew from 8 to 10 this week (Wade Guyton at Prada and a Braidense show; not yet checked whether they are wrongly hidden). It also deploys the API. All six PRs have green CI and are mergeable. The 3-code-PR limit is reached (#66, #67, #71), so no new code starts until you merge.
   · Recommend: #66 today, the rest after a skim. · **Default:** everything stays open; shows stay hidden; R13 and the price fix cannot start. · 10 min each, about 1 hour in all.
2. **Wrong ticket prices in the app (new, checked by us on 25 Dec).** All 14 arte.it shows closing between 27 Dec and 17 Jan show a price equal to the day of the month they opened (Mattia Preti, opened 2 Dec, shows 2 €; Carla Cerati, opened 26 Sep, shows 26 €). The likely cause is the price fallback in `server/scripts/scrapeEvents.ts` (lines 303 to 313). Visitors could see false prices. Proposed task R67: stop guessing a price, clear the stored ones, and show "price on the venue's site" when unknown.
   · Recommend: approve R67 as the first code task after #66 merges. · **Default:** the team still starts R67 once a PR slot frees (a wrong fact in the app outranks new features); outreach that links to shows waits for it. · 1 min.
3. **Is telemetry working? (2 min, then 3 min)** Only 1 row was added to the telemetry table in the last 7 days, and none since 19 Dec. Either almost nobody uses the app, or sending is broken. Test: open the live app on your phone, accept the notice, search once, then on 28 Dec run `npm run telemetry:report -- 7` in `server/` and paste the "Distinct installs" line. If it grew, usage really is near zero and outreach is the lever.
   · Recommend: do it. · **Default:** T2 and T3 stay "unknown"; R13 (retention) is not built and its 27 Dec deadline will pass (data is kept 90 days, so the 14 Dec cohort can be read later). · 5 min.
4. **Outreach for 28 Dec to 3 Jan, and the two permission emails.** Plan `company/growth/launch-plan-w53.md`: 10 WhatsApp messages Mon to Wed, two stories, one r/milano post on Sun 3 Jan (ask the mods first). Send the messages only after R67 is accepted, because the drafts promise a fix. Legal says Art Around can go once its contact line is filled in; the Comune email needs one sentence replaced (text in `company/legal/2026-w52-weekly.md`).
   · Recommend: send the messages and both emails. · **Default:** nothing is sent. · 20 min plus 10 for the emails.
5. **Three 2-minute approvals.** (a) New M2 date: 31 Jan 2027, and report "her list: N of 377 live" next to T4 (M2 was missed on 21 Dec). (b) Charter mission wording: "Be the app people in Milan open to decide what art to see: which exhibition this week, and which museums, galleries, churches and public works are worth a visit." (c) First visits (R62): legal says send the existing `app_opened` just after the notice shows, not before it; no schema change.
   · Recommend: approve all three. · **Default:** the charter keeps 21 Dec and the old wording; M2 is reported as missed; first visits stay uncounted. · 6 min.

## Small checks

- Lighthouse on pages.dev (R50, 5 min). Default: T1 stays "met on your word".
- Who presses "Run workflow" for `crawl-places.yml` and `snapshot-pages.yml` (2 min). Legal's conditions: the snapshot workflow uploads trimmed markup, kept 1 day (the repo is public); the crawl report leaves out residential addresses. Default: you press Run when asked.
- Render build filter (R52, 3 min, optional).

## Waiting (defaults apply, no action needed)

- **Metro-area rule (R33):** places outside the Milan comune stay `blocked`.
- **Nominatim contact:** the team uses `https://github.com/JimmyGla/artbeat` (R64 will make the user agent ours).
- **Social-only sites:** the crawler never visits social networks.
- **WhatsApp contact log:** keep it in a private note, not in the public repo.

## Being watched (no action yet)

- **Ambrosiana** returned 0 links on 5 of 11 nights (15 to 25 Dec); no show was lost, but nothing alerts (R49, R56).
- **Alex Da Corte at Prada** is listed as ending 31 Dec but press describes it as part of the permanent Atlas project; data-editor to check.
- **23 of 86 shows without `artForms`.**
- **Venue sites are blocked from the agents' sandbox**, so R59, R60, R43 and the Scala, ADI and Rovati adapters wait for the snapshot workflow.

## Answered

- 2026-12-17 — Her list comes first (R58 to R61): see `DECISIONS.md`.
- 2026-12-14 — Web launch (R3b) and scheduler (R19): done; launch check GO 13 Dec.
- 2026-12-04 — Save shows without an account (decision A): yes, local-first saves; sign-in sync later (R41).
- 2026-11-27 — Charter targets T1–T5: confirmed as proposed.
- 2026-11-27 — Web host: Cloudflare Pages.
- 2026-11-27 — Merge the `agent-team` PR and create the routines: done (PR #6, five routines live).
- 2026-11-27 — Faster plan (web launch by 14 Dec, PR limit 3): merged (PR #9).
