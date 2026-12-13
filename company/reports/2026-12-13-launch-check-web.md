# Launch check: web, 2026-12-13

Launch is planned for 2026-12-14 at https://artbeat.pages.dev.

## Verdict: NO-GO

One blocker needs input that only the CEO can give (privacy contact). Two
more blockers need a CEO decision: launch without Italian, and waive the
coverage target. One small engineer fix is also needed. After those, the
verdict is GO.

| Area | Verdict | Notes |
|---|---|---|
| SRE | GO | `/health` and `/ready` return 200. Server code on prod matches `main`. Last 5 refresh and uptime runs are green. |
| QA | GO | Both packages pass typecheck, lint, test and build. CI on `main` is green. No blocker findings. |
| Product | GO, if R3b is closed | Now items R1–R5, R8, R9 and R10 are merged. R3b still needs the phone check. |
| Growth | GO (rechecked) | Launch drafts are ready. A real show link previews with its own og:title and og:description (checked with a WhatsApp user agent). |
| Legal/privacy | NO-GO | The privacy page has no controller or contact. Ambrosiana images are not skipped. |
| Data | NO-GO, waivable | T5 is met. T4 coverage is 51% against a target of 80%, but T4 belongs to M2 (2026-12-21). |
| Design | NO-GO | No Italian, no "This weekend" filter, and a cramped first screen on Discover. |

## Blockers, in order

1. **Privacy page controller and contact.** Owner: CEO, then engineer. ID: new, a follow-up to R9.
   - `client/src/lib/privacy.ts` has `controller: null`, `email: null` and `SUPABASE_REGION = null`, and the live page shows "[to be confirmed]".
   - GDPR Arts. 13 and 14 require them.
   - The CEO supplies a legal name, a monitored email and the Supabase region. The engineer fills them in and bumps `PRIVACY_LAST_UPDATED`.
2. **R3b phone check.** Owner: CEO. ID: R3b, then R16.
   - CORS for pages.dev is confirmed, so `CLIENT_URL` is set.
   - Still to do on a real phone: the map loads with data, and the PWA installs on Android Chrome and iOS Safari. The in-app browser couldn't register the service worker.
3. **Ambrosiana `skipImage: true`.** Owner: engineer. ID: R7b follow-up.
   - This is a one-line change in `sources.ts`.
   - Its robots.txt marks artwork images as sensitive.
4. **Italian UI.** Owner: CEO decision. ID: R14.
   - The UI is English-only (`lang="en"`), while show descriptions are in Italian.
   - R14 can't ship by tomorrow. Either launch English-only (posts are in IT and EN) or delay.
5. **T4 coverage at 51% against 80%.** Owner: CEO decision. ID: R43, R7c–R7e.
   - T4 is an M2 target, so waiving it as a launch gate is recommended.

## Not blocking (post-launch)

- **R38:** the map spins for about 20 s on a cold Render start. This is the biggest first-impression risk. Ping `/health` before posting.
- **R12:** add a "This weekend" chip.
- **R35 and R36:** fix the Discover header height, the cut-off placeholder, cards that aren't links, and the large diagnostics banner.
- **R19:** the scheduler is unreliable. Most uptime and refresh runs are manual dispatches, not cron.
- **arte.it** supplies 70 of 84 scraped rows, so one source is a single point of failure.
- Ambrosiana found 0 links on 12-11 and the run was not flagged as a failure. 28 of 88 shows have no art form (R42).
- **Roadmap drift:** R34 and R7b say "review" but are merged. R3b and R16 should be updated after the phone check.
- **Open PRs:** merge #50 (bot contact URL) first. #49 and #51 are drafts and don't block.
- **Privacy:** the privacy page is English-only. Confirm the US-hosting DPAs.
- Instagram and newsletter launch drafts don't exist yet.

## Update, 2026-12-13 evening: GO

- **Blocker 1 (privacy controller and contact):** done in #53, merged and live on /privacy.
- **Blocker 2 (R3b phone check):** done by the CEO. The map loads with data and the PWA installs.
- **Blocker 3 (Ambrosiana `skipImage`):** done in #53.
- **Blocker 4 (Italian UI):** the launch goes ahead in English only, as recommended. R14 is the first post-launch item.
- **Blocker 5 (T4 coverage):** waived as a launch gate, as recommended. T4 stays the M2 target for 2026-12-21.

Before posting, warm the API with https://artbeat-server.onrender.com/health.

Post-launch week:
- R14 (Italian UI)
- Move the Render service to Frankfurt
- R38 (cold-start map fix)
- R12 (weekend chip)
- R35 and R36 (Discover screen)
- R19 (scheduler)
- Mark R3b and R16 done in the roadmap
