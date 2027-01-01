# CEO inbox

Rewritten every Friday by `/weekly-review`. Everything the team needs from the
CEO, in one place, so a week's decisions take one sitting.

Each item: what's asked · the team's recommendation · **what happens if you
don't answer** · time it takes you.

_Last rewritten: 2027-01-01 (week 53 review)._

## Open

Most important first. Max 5; the rest wait. Nothing has merged for 15 days (since 17 Dec); that is the main blocker.

1. **Merge #66 (R54), then #71, #67, #69, #68, #70.** #66 restores wrongly hidden shows (10 hidden with a future end date; 5 would return) and deploys the API. All CI is green. The 3-code-PR limit (#66, #67, #71) stops new code, so R67 and R13 cannot start until one merges.
   · Recommend: #66 today, well before 05:15 Milan time, then check `/health`; the rest after a skim. · **Default:** everything stays open. · 10 min each, about 1 hour in all.
2. **Wrong ticket prices, now worse (R67).** 61 of 65 priced temporary shows show the day of the month they opened as the price (59 of 63 on 28 Dec); all 3 new shows have it. Legal adds: it is not only arte.it (Mariani, Palazzo Citterio: 9 € shown, search says 12 €), and some scraped `FREE` rows may be false (Tilche shows FREE with 21 €). Fix should stop guessing for all sources and show "price on the venue's site".
   · Recommend: approve R67 as the first code task once #66 merges, covering all sources and `FREE`. · **Default:** the team starts R67 when a PR slot frees. · 1 min.
3. **Telemetry check (T2, T3 unknown).** At most 3 installs recorded 25 Dec to 1 Jan. Open the live app on your phone, accept the notice, search once, then run `npm run telemetry:report -- 7` in `server/` and paste the "Distinct installs" line. R13 (retention) is not built and missed 27 Dec.
   · Recommend: do it this weekend. · **Default:** T2 and T3 stay "unknown". · 5 min.
4. **Outreach 4 to 10 Jan (drafts ready, nothing sent).** Growth's plan, in priority order: (a) Mon 4 or Tue 5 Jan: 5 WhatsApp messages linking to an Ambrosiana show that shows no false price (`company/growth/w02-personal-messages.md`); (b) Tue 5 Jan: an Epiphany story on Carla Cerati, no app link (`w02-epiphany-story.md`); (c) Thu 7 Jan: ask the r/milano and one expat group mods, post Sun 10 Jan only if R67 is live (`w02-community-post.md`). Legal: **skip or change the existing w53 story 2 (2 Jan)**, hold the 3 Jan post and the Comune email until R67 is live, and fix the gallery-email line that says data came from the gallery's own site. Check last days on the venues' sites first.
   · Recommend: send (a) and (b); ask the mods. · **Default:** nothing is sent. · 30 min.
5. **Three 2-minute approvals (carried).** (a) M2 moves to 31 Jan 2027, with "her list: N of 377 live" next to T4. (b) Charter mission wording: "Be the app people in Milan open to decide what art to see: which exhibition this week, and which museums, galleries, churches and public works are worth a visit." (c) First visits (R62): send `app_opened` just after the notice shows.
   · Recommend: approve all three. · **Default:** the charter keeps 21 Dec and the old wording; M2 is reported as missed. · 6 min.

## Small checks

- Two uptime checks failed on 1 Jan (06:30 and 07:00 UTC, HTTP 429 on `/health` and `/ready`); the next ones passed. Cause unknown; the Render logs could tell (2 min, optional).
- Lighthouse on pages.dev (R50, 5 min). Default: T1 stays "met on your word".
- Who presses "Run workflow" for `crawl-places.yml` and `snapshot-pages.yml` (2 min), when they exist. Default: you press Run when asked.
- Render build filter (R52, 3 min, optional).
- Send the Art Around and Comune emails when legal's conditions are met (Comune after R67). Default: not sent.

## Waiting (defaults apply, no action needed)

- **Metro-area rule (R33):** places outside the Milan comune stay `blocked`.
- **Nominatim contact:** the team uses `https://github.com/JimmyGla/artbeat`.
- **Social-only sites:** the crawler never visits social networks.
- **WhatsApp contact log:** keep it in a private note, not in the public repo.

## Being watched (no action yet)

- **Ambrosiana** returned 0 links on some nights in December (7 of 7 this week); cause unknown, nothing alerts (R49, R56).
- **24 of 88 shows without `artForms`** (new: Doris Salcedo, PAC).
- **Venue sites are blocked from the agents' sandbox**, so R59, R60, R43 and the Scala, ADI and Rovati adapters wait for the snapshot workflow.

## Answered

- 2026-12-17 — Her list comes first (R58 to R61): see `DECISIONS.md`.
- 2026-12-14 — Web launch (R3b) and scheduler (R19): done; launch check GO 13 Dec.
- 2026-12-04 — Save shows without an account (decision A): yes, local-first saves; sign-in sync later (R41).
- 2026-11-27 — Charter targets T1–T5: confirmed as proposed.
- 2026-11-27 — Web host: Cloudflare Pages.
- 2026-11-27 — Merge the `agent-team` PR and create the routines: done (PR #6, five routines live).
- 2026-11-27 — Faster plan (web launch by 14 Dec, PR limit 3): merged (PR #9).
