# CEO inbox

Rewritten every Friday by `/weekly-review`. Everything the team needs from the
CEO, in one place, so a week's decisions take one sitting.

Each item: what's asked · the team's recommendation · **what happens if you
don't answer** · time it takes you.

_Last rewritten: 2026-12-04 (week 49)._

## Open

1. **Confirm the Cloudflare Pages site (R3b) and `CLIENT_URL` on Render.**
   Update 4 Dec: the Pages project `artbeat` appears connected (a preview
   deploy for PR #36 succeeded), so the connect may already be done. Still
   unverified: that the production URL loads with data, and `CLIENT_URL` on
   Render (CORS). See `DEPLOY.md` §2b. We can't confirm the site is
   live: our sandbox can't reach `artbeat.pages.dev`.
   · Recommend: do it this weekend, then phone-check the installed app (R4) and
   paste one show link into WhatsApp (R8 preview).
   · **Default:** M1 slips; all growth posts stay unsent. · 20 min.
2. **Agent PRs.** #28, #29, #30 and #31 were merged on 4 Dec, so no agent
   code PRs are open and the nightly engineer can resume. Only this review
   (#36) waits.
   · **Default:** merge #36 when convenient; nothing else. · 5 min.
3. **Free external pinger and dashboards (R19).** GitHub's cron runs the
   uptime check every ~6 h, not 30 min, and no refresh ran on 2 Dec. A free
   UptimeRobot-style pinger on `/health` fixes the first without code. Also
   glance at the Render and Supabase dashboards (we can't see them).
   · Recommend: create the pinger (5 min) and skip #30 if it feels heavy.
   · **Default:** nothing changes. · 10 min.
4. **Telemetry numbers (T2, T3).** No `DATABASE_URL` in routines. Run
   `npm run telemetry:report` in `server/` once a week and paste the output.
   · **Default:** T2 and T3 stay "unknown". · 3 min/week.
5. **Small confirmations.** (a) The top-40 venue list in `company/coverage.md`
   is a judgment list; skim and correct it. (b) Confirm the privacy page shows
   a real controller name and email on the live site. (c) Nominatim contact in
   `server/scripts/geocode.ts` is still the placeholder
   `https://github.com/artbeat`.
   · **Default:** the engineer uses `https://github.com/JimmyGla/artbeat`
   and the list stands as is. · 5 min.

Waiting (not needed this week): gallery emails and student posts, drafted in
`company/growth/`, need item 1 first.

## Being watched (no action yet)

- **Nightly refresh:** green on 3 and 4 Dec; no scheduled run on 2 Dec (see item 3).
- **Deploy:** `/health` reports `94b402c` = `main` HEAD on 4 Dec; `/ready` ok.

## Answered

- 2026-12-04 — Save shows without an account (decision A): yes, local-first saves; sign-in sync later (R41).
- 2026-12-04: Privacy page (R9), Cloudflare Pages config (R3), PWA (R4), share links (R8), R6 scrape report and R17 permanent-vs-temporary: all merged (PRs #21, #22, #24, #27, #34, #35).
- 2026-11-27 — Charter targets T1–T5: confirmed as proposed.
- 2026-11-27 — Web host: Cloudflare Pages.
- 2026-11-27 — Merge the `agent-team` PR and create the routines: done (PR #6, five routines live).
- 2026-11-27 — Faster plan (web launch by 14 Dec, PR limit 3): merged (PR #9).
