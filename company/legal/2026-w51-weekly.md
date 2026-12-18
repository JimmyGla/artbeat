# Legal/privacy weekly note, week 51 (Fri 18 Dec 2026)

Owner: `legal-privacy`. Not legal advice; nothing here needs a lawyer yet.

## What I could check

This session had no shell. That meant no `git log` and no `gh api`, and the
public GitHub API returned 403. I could **not** read the diffs of PRs #66 and #67
or this week's commits. I checked the working tree on `main`, the roadmap and
`luoghi.md`. Someone with `gh` access should repeat the PR check (5 min).

## Findings

1. **R61 is not written yet.** `company/legal/R61-master-list-crawl.md` does not
   exist. R59 (address crawl) and R60 (show pass) are blocked on it. It's the
   next thing `legal-privacy` should do.
2. **`server/data/places.json` is not on `main` yet.** R58 seems to be on the
   `agent/engineer/R58-places-json` branch, maybe as PR #66 or #67. I did not
   review it.
3. **Instagram rows in her list (new risk for R59/R60).** Four entries in
   `luoghi.md` list only an Instagram page as their website: Gluck 50,
   Raucci/Santamaria, ATTERRAGE, Aedicola Lambrate. Meta's terms don't allow
   automated collection without permission. Rule for R61/R58: rows whose
   `website` host is a social network (instagram.com, facebook.com) are
   **never crawled**. Their address and shows are entered by hand by
   `data-editor` or skipped with the reason "social-only". We store only a link
   to the page.
4. Telemetry, `sources.ts` and the privacy page: I saw no change on `main`, but I
   couldn't confirm this against the git history (see above).

## Risk table

| Area | Risk | Likelihood | Impact | Action | Owner |
|---|---|---|---|---|---|
| Scraping (R59/R60) | Crawler hits Instagram/Facebook URLs from `places.json` | High if no rule | Medium (ToS breach, IP block) | Skip social hosts in crawler; reason "social-only" | engineer (R59), legal-privacy (R61) |
| Scraping (R59/R60) | Crawl starts before R61 rules exist | Low (blocked in roadmap) | Medium | Write R61 next | legal-privacy |
| Process | PR #66/#67 not reviewed for privacy this week | n/a | Low | Re-run the PR file check with `gh` | engineer or CEO session |
