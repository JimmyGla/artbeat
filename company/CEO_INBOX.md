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
2. **Review and merge open agent PRs, in this order:** #29 reminders (R10,
   clean), #31 coverage list (R11), #30 Cloudflare Worker for uptime and
   refresh timing (R19, large: 3,739 lines, mostly generated?), #28 seed
   script fix. Three code PRs is the cap; the nightly engineer is paused.
   · Recommend: #29 and #31 first; #30 only if you want the Worker.
   · **Default:** they wait; no new code PRs start. · 30 min.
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

- 2026-12-04: Privacy page (R9), Cloudflare Pages config (R3), PWA (R4), share links (R8), R6 scrape report and R17 permanent-vs-temporary: all merged (PRs #21, #22, #24, #27, #34, #35).
- 2026-11-27: Charter targets T1–T5 confirmed; web host Cloudflare Pages; agent team and routines created; faster plan merged (PRs #6, #9).
