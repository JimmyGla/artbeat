# Legal and privacy, week 52

`legal-privacy`, Fri 25 Dec 2026. Not a lawyer's opinion.

**Verdict:** nothing in PRs #66 to #71 needs to be held for legal reasons.
Two things must be fixed before the planned workflows run, one before R62 is
built, and one before the Comune email goes out.

**How this was checked:** no shell this session, so PR contents were read from
the public GitHub API and raw files through a summarising fetch tool, not as
raw diffs. `places.json` was read that way in two parts. Local code was read
directly. No venue site was visited. `main` has no commits since 18 Dec.

## Blockers (each blocks only the item named)

1. **R66 `snapshot-pages.yml`: do not upload full venue pages.** Our repo is
   public, and GitHub lets anyone with read access download workflow
   artifacts. Seven days of full HTML would republish venues' texts and any
   staff contacts on the page. It also contradicts R61 (#69), which says not
   to store full HTML.
   - Cheapest fix for `scala`, `rovati`, `adi`: upload only the listing markup
     the parser needs, with descriptions, images, emails and phones removed,
     and keep it 1 day.
   - For `t4`: upload titles, dates and links as JSON, no HTML.
   - `rovati` also waits for the robots and terms check R7e already requires.
2. **R59a `crawl-places.yml`: the report is public too.** The roadmap has it
   record "the address line as stated". For homes, studios and "su
   appuntamento" places, R61 says store nothing and mark ASK FIRST. The crawler
   must leave that address out of the artifact, not only out of
   `places.json`. No emails, phones or personal contacts in the report.
3. **R62 (count first visits): not as written.** It would send an event before
   the notice. The privacy page promises nothing is sent, and no ID created,
   until the notice has been shown.
   - Cheapest fix: send the existing `app_opened` once, right after the notice
     renders. No new event, no schema change, and the promise stays true.
4. **R7g email to the Comune: correct one sentence before sending.** It says
   every listing has only title, dates and venue, and always links to the
   museum's official page. The app also shows excerpts and some images, and
   shows taken from arte.it credit arte.it. Replace that sentence with:
   > Per le mostre dei musei civici riporteremmo solo i dati essenziali
   > (titolo, date, sede), con un link alla pagina ufficiale del museo.

## Open PRs

| PR | Legal/privacy view |
|---|---|
| #66 R54 | OK. `hiddenAt` is about shows, not people. Use it for any takedown request, so the nightly run does not restore the show |
| #67 `places.json` | OK. No emails, phones or copied descriptions seen, and no address filled in. It does hold links the crawler must not fetch: Instagram (ML-144, 190, 226, 242), TripAdvisor (ML-267), artaround (ML-095, 112, 169, 173, 183, 202, 209), Wikipedia (ML-333, 334, 335, 355, 356) |
| #68 w51 review | OK to merge. The WhatsApp contact log is empty; keep it that way, because the repo is public. The CEO keeps replies in a private note and shares totals only |
| #69 R61 crawl rules | OK, and needed before any crawl. It does not cover redirects; see R63 below |
| #70 sprint plan | OK. The workflow points above apply to its R59a and R66 rows |
| #71 R20 schema | OK. Three enum values, no table and no personal data, so no RLS needed |

## Planned crawl code

- **R63 (before the first crawl):** re-check the rules and robots.txt when a
  redirect leads to another host, or a venue link could land on Instagram.
- **R59a (before the first crawl):** add Wikipedia to the hard-coded skips; the
  roadmap row lists the others but not this one.
- **R65 (before R21):** the privacy page already offers removal and says how to
  ask. Extend that section to cover places and addresses, and correct "once a
  night" if it no longer fits.

## Permission emails

- Both are recorded as unsent. Until a written yes: no artaround crawl and no
  workaround for the civic sites' 403.
- **Art Around (R7f):** ready once the contact address is filled in.
- **Comune (R7g):** ready after blocker 4 and the reply-to address.
- `artbeatmilano@proton.me`, already on the privacy page, fits both. The old
  "merge PR #50 first" condition is met: the scrapers' user agent links to our
  repository.
- Both promise at most one visit a day. R55 (double crawl on 16 Dec) and R63
  must be live before any adapter built on a yes.

## Telemetry

- **Collection:** nothing new. No open PR changes the endpoint, its schema or
  the 90-day retention.
- **R13 (retention metric):** no PR yet. Fine as specified: totals only, and
  the privacy page already says we look at whether people come back. Print no
  install IDs.
- **R53:** paste only the "Distinct installs" line. The report also prints an
  error sample, which does not belong in a public repo.

## No change

Cookies and consent banner: nothing new. Processors and regions: nothing new.
User rights: nothing new. App stores: nothing new.

## Risk table

| Area | Risk | Likelihood | Impact | Action | Owner | Class |
|---|---|---|---|---|---|---|
| R66 snapshots | Venue pages republished in a public artifact | Certain as written | Medium | Trimmed markup or JSON, 1 day | engineer | Blocker for R66 |
| R59a report | Private address in a public artifact | Low to medium | Medium | Omit it and mark ASK FIRST | engineer | Blocker for R59a |
| R62 | Event sent before the notice, against the privacy page | Certain as written | Medium | Send `app_opened` after the notice renders | CEO decides, engineer | Blocker for R62 |
| R7g email | Inaccurate statement to a public body | Certain if sent as is | Low to medium | Replace the sentence | CEO | Blocker for sending |
| R59a crawl | Redirect or Wikipedia link fetched against R61 | Medium | Low to medium | Host check on redirects, Wikipedia skip | engineer | Before first crawl |
| Geocoder | User agent links to an account that is not known to be ours | Certain today | Low | Merge R64 before R21 | engineer | Before R21 |
| Privacy page | Places and addresses not described | Certain once R21 runs | Low | R65 | legal-privacy, CEO | Before R21 |
| Outreach log | Contacts' initials and replies in a public repo | Medium if used | Low to medium | Private note, totals only | CEO | Before use |
| Takedowns | Restore logic brings back a removed show | Low | Medium | Write "set `hiddenAt`" into the takedown steps | engineer | Nice to have |
