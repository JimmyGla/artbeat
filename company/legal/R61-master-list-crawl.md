# R61: the rule for visiting the master-list websites (R59, R60)

`legal-privacy`, 2026-12-20. This is not a lawyer's opinion. It is one general
rule for the ~377 sites linked from [`luoghi.md`](../luoghi.md), not a review
of each site. R59 (addresses) and R60 (shows) must follow it.
`product-manager` reviews it.

**What I checked:** the scraper code on disk (`server/scripts/scrapeEvents.ts`,
`scrapeHours.ts`, `geocode.ts`, `sources.ts`, `__tests__/botIdentity.test.ts`),
`luoghi.md`, `master-list-tracking.md`, and the earlier notes R7a/R7b, R7f and
R7g. **What I could not check:** no venue site. This session cannot reach them
(`lombardiabeniculturali.it` and `tripadvisor.it` both failed DNS here). Every
per-site fact below is therefore "unknown until the crawler reads it". That is
the point of the rule: the crawler applies it and reports what it finds.

## The rule in five lines

1. **Visit only the place's own site** (or its operator's: parish, foundation,
   Comune). Never visit social networks or review platforms. Visit no URL
   that is flagged as unsafe.
2. **Read robots.txt first, in code, for every host.** Obey it for
   `ArtBeatBot` and `*`. A 401/403, a challenge page or an unreachable
   robots.txt means "don't crawl". We never work around a block.
3. **Go slowly and honestly.** Use the `ArtBeatBot` user agent. Send one
   request at a time per host, at least 3 s apart (longer if `Crawl-delay` asks
   for it). Read a few pages per site. Stop for the run at the first 403/429.
4. **Store facts only:** name, stated address, website link, and for shows
   the title, stated dates and link. Store no images, no copied text, no
   emails, no phone numbers and no people's names (other than as part of a
   place or show name).
5. **Each site gets a verdict: OK, ASK FIRST or NO**, using the criteria
   below. ASK FIRST and NO stop the *crawler*. They do not drop the place: a
   person can still look up one address by hand, so the place still reaches
   the map.

## 1. Which URL we visit

The list's link is a starting point, not a permission. These counts are lines
in `luoghi.md`, duplicates included, counted 2026-12-20.

| Link type on the list | Lines | Default |
|---|---|---|
| The place's own site, or its operator's (most rows) | most | **OK**, subject to sections 2 to 4 |
| `instagram.com` (Gluck 50, Raucci/Santamaria, ATTERRAGE, Aedicola Lambrate) | 4 | **NO.** We don't crawl social networks: their terms ban automated collection without permission (I did not re-read them in this session). The data-editor looks for the gallery's own site, or reads the address by hand |
| `tripadvisor.it` (Sant'Alessandro in Zebedia) | 1 | **NO**, same reason. Use the parish's own site, or look it up by hand |
| `artaround.info` (7 galleries) | 7 | **ASK FIRST**, already decided in R7f. No crawling until they say yes in writing. Use it as a lead list for the gallery's own site |
| `it.wikipedia.org` (3 buildings, 2 public artworks) | 5 | **Don't crawl the article pages.** Take the address or coordinates from Wikidata, which is CC0, or by hand. Three of these lines already give the address in the list itself |
| `lombardiabeniculturali.it` (Regione Lombardia catalogue) | 27 | **OK for the address only**, if the crawler finds its robots.txt allows us. Its terms and licence are **unknown** (unreachable from here). Take no catalogue text and no photos |
| Guides, architects' and companies' project pages (milanoguida, visitmilano, parkassociati, mcarchitects, deloitte, ...) | some | The general rule, address only. Prefer the place's own site if one exists |
| No URL (ML-298 San Francesco al Fopponino) | 1 | No crawl; find it by hand |
| `fondazionesozzani[.]org`: local antivirus flagged it (`luoghi.md` header) | 1 | **NO automated visit** until a person has checked the domain. Find the right site by hand |

Public art and street art rows (R27c) are locations, not websites. They need
no crawling.

## 2. How we visit: the rule and what the code does today

| Rule (default) | Code today | Change needed (owner: engineer) |
|---|---|---|
| User agent `ArtBeatBot/1.0 (+https://github.com/JimmyGla/artbeat; <purpose>)` | Done in `scrapeEvents.ts` and `scrapeHours.ts`, enforced by `botIdentity.test.ts` | Add `crawlPlaces.ts` (R59) and any R60 script to `SCRAPERS` in that test |
| Same honesty for the geocoder | `geocode.ts` sends `ArtBeat-Scraper/1.0 (+https://github.com/artbeat)`. `github.com/artbeat` is not our repository (who owns it is unknown) | Point it at our repository before R21 geocodes ~340 new addresses. Nominatim's usage policy asks for an identifying user agent and at most 1 request a second; the 1.1 s interval already meets the second part |
| robots.txt fetched and obeyed **in code**, per host, cached for the run. Group `ArtBeatBot`, then `*`. 2xx: obey it. 404/410: allowed (RFC 9309). 401/403, 5xx, timeout, challenge page: **don't crawl**, record `blocked` or `unreachable` | **Not done.** No script reads robots.txt. It was checked by hand per source and written into the `sources.ts` notes. That works for 7 sources, not for 377 | A small robots.txt check with unit tests (allow, disallow, a 403 on robots.txt, Crawl-delay) that every R59/R60 request goes through. Our handling of 401/403 is stricter than RFC 9309, on purpose: it matches R7g ("we don't work around a block") |
| Rate: one request at a time per host. At least 3 s between requests to the same host, or `Crawl-delay` if higher. At most 4 hosts in parallel | Fully sequential. 2 s `DELAY_MS` plus 1.5 s settle on detail pages (about 3.5 s in practice), but less on listing pages. No Crawl-delay handling | A per-host limiter that honours Crawl-delay. Fondazione Luigi Rovati asks for 3 s (roadmap R7e) |
| Pages per site. R59: robots.txt, home page, then at most 3 contact/about/"dove siamo" pages (5 requests). R60: one listing and at most 20 show pages (today's `MAX_PER_SOURCE`) | n/a (R59 and R60 are new) | Caps in code, and the report says when a cap was hit |
| How often. R59: once, by hand; re-run only failed rows, at most monthly per site. R60: at most once a night | Nightly refresh at 04:15 UTC with a 45-min job timeout (`refresh-data.yml`) | R60 visits only sites R59 marked OK and found shows on. At 3 s a request, one robots.txt plus one listing for all 377 hosts is already about 38 min sequential |
| Fetch only what we read. R59 uses plain HTTP GET, no browser. If R60 needs a browser, block image, media and font requests | Playwright loads every image, font and third-party script on each page. It does not store images when `skipImage` is set, but it still downloads them | R59: `fetch`. R60, and cheaply today's scraper: `page.route` to abort images, media and fonts |
| Never: log in, submit forms, use site search (`/search`, `?s=`), solve CAPTCHAs or Cloudflare challenges, change the user agent or IP to get in, or fetch disallowed paths | Followed in practice: MUDEC, Prada and milanotoday were dropped rather than worked around (`sources.ts`) | Write it into the R59/R60 code as stop conditions |
| On 403, 429 or a challenge page: stop that host for the run, honour `Retry-After`, record `blocked` | `scrapeHours` records `blocked` on 4xx. `scrapeEvents` only logs a warning | Same outcome in R59/R60 reports |
| If a site asks us to stop: stop at once, everywhere | No deny list exists | A `crawl` field per row in `places.json` (`ok` / `ask-first` / `no`, plus a reason and a date), read by R59 and R60. Proposed for R58's schema; `product-manager` decides |

## 3. What we store

| Store (default) | Don't store |
|---|---|
| Place name, kind (our classification), website link | Images, logos, og:image (R60 sources run with `skipImage: true`) |
| The address **as the site states it**, plus the URL of the page it came from and the date read (in the R59 report; `data-editor` confirms it into `places.json`) | Descriptions or any copied prose. This is stricter than the existing 7 sources, which keep a 320-character excerpt. Today `scrapeDetailPage` stores `og:description` or an excerpt for every source, so R60 needs a per-source "no description" switch |
| Show title, start and end date as stated, link to the show page (the "Source" link) | Emails, phone numbers, staff or contact names, social handles |
| Opening hours only from structured data, as in `scrapeHours.ts` (never guessed) | Full HTML. Test fixtures keep only the markup the parser reads, as the existing fixtures do |

**Addresses that may be someone's home.** Some list entries are artists'
archives, studio-houses, appointment-only galleries, or "luogo privato
occasionalmente aperto al pubblico" (ML-290). A private home address is
personal data (GDPR). The default:

- Store an address only if the site publishes it as the place's address for
  visitors.
- If the site says "su appuntamento" and gives no public address, or the
  address looks residential, store nothing. Mark the row ASK FIRST.

Lawful basis for the rest: legitimate interest in listing public venues. The
risk is low because these are business addresses the venues publish
themselves. See the risk table for the privacy page.

## 4. Verdict per site: what makes it OK, ASK FIRST or NO

The crawler sets the verdict from what it reads. Where a reading takes judgement
(terms text), it proposes a verdict and the `data-editor` confirms it, flagging
doubtful cases to `legal-privacy`.

**OK** (crawl, facts only): all of these hold.
- robots.txt allows the paths we need.
- The terms say nothing about automated access, or only reserve images and
  texts (the Brera pattern, R7a).
- The site is the place's own or a public body's.
- No login is needed.
- An "AI training" ban alone (the Ambrosiana pattern) does not change this:
  we don't train AI.

**ASK FIRST** (no data from this site until a written yes; the CEO sends the
email). Any one of these:
- The terms, footer or robots.txt comments forbid scraping or automated
  access, or require permission to reuse "contents" in general, not just
  images.
- A text-and-data-mining reservation covers all automated reading, not
  only AI training (Directive (EU) 2019/790 art. 4; L. 633/1941 art.
  70-quater).
- The site is an editorial database or aggregator we would take many rows
  from (database right, L. 633/1941 art. 102-bis and 102-ter; the
  artaround case, R7f).
- The site blocks `ArtBeatBot` (403 or challenge) and matters for shows
  (the R7g Comune pattern).
- The address may be a private home (section 3).

**NO** (never crawl). Any one of these:
- Social networks and review or map platforms (Instagram, Facebook,
  TripAdvisor, Google Maps).
- robots.txt disallows everything for `*` or `ArtBeatBot`, and the site is
  not worth an email.
- The site asked us to stop.
- The terms forbid scraping with no route to permission, or for
  "commercial" or "software" use (the milanotoday precedent in
  `sources.ts`).
- The domain is flagged unsafe.
- The site is behind a login or paywall.

ASK FIRST and NO apply to the crawler. A person reading one address on a
public page by hand is not a crawl. That keeps the CEO's "every place on the
list" decision intact for addresses. Shows from ASK FIRST and NO sites wait for
permission.

**The R59 report** has one row per `masterId`: the URL visited, the robots.txt
result, the verdict, the reason, and either the address with its source page
or why there is none. The PR gives totals per verdict and per reason.

## Risks

| Area | Risk | Likelihood | Impact | Recommended action | Owner |
|---|---|---|---|---|---|
| Scraping | robots.txt ignored on some of 377 hosts, because the code doesn't check it today | High if R59 is built on today's code | Medium: complaints and blocks across the Milan scene | Robots check in code with tests, before R59 runs | engineer |
| Scraping | Load or "bot" complaints from small gallery sites | Low | Low to medium | 3 s per host, Crawl-delay, page caps, stop on 403/429 | engineer |
| Scraping | Crawling Instagram, TripAdvisor or artaround against their terms or R7f | Medium (they are on the list) | Medium | Verdicts in section 1, hard-coded as NO or ASK FIRST | engineer |
| Copyright | Copying descriptions or images from 300+ new sites | Medium, because the current code keeps excerpts and og:image by default | Medium: takedowns | R60 sources: `skipImage` and no description | engineer |
| Database right | Systematic extraction from an aggregator or catalogue | Low (one address per record) | Medium | Address only; artaround stays ASK FIRST | data-editor |
| GDPR | A home or appointment-only address published on the map | Low to medium (archives, studio-houses) | Medium | Section 3 default, ASK FIRST | data-editor |
| GDPR | Venue and owner data collected without telling them (art. 14) | Low | Low | Add one line to the privacy page: "we list public venue information from venues' own sites and remove it on request". If a gallery owner objects, ask a lawyer | CEO (approve wording), engineer |
| Identity | The geocoder's user agent points at a GitHub account that isn't ours | Certain today | Low | Fix in `geocode.ts` before R21 | engineer |
| Operations | Blocks land on the IP of the machine running R59 by hand (a home connection) | Low | Low | The caps above; R59 runs once | CEO / engineer |
| Time | R60 overruns the 45-min nightly limit | Medium | Low (a partial night) | Only R59-OK sites with shows; split R60 as planned | product-manager |

## Unknowns (stated, not guessed)

- The robots.txt and terms of every list site. The crawler reports them; I
  have not read any of them in this session.
- The terms and licence of `lombardiabeniculturali.it`.
- How many list addresses are private homes. R59's report will show it.

## Sources

- RFC 9309, Robots Exclusion Protocol (2022), for how to read robots.txt and
  what 4xx and 5xx mean. `Crawl-delay` is not in the RFC; we honour it anyway.
- Directive (EU) 2019/790, art. 4 (text-and-data-mining opt-out), and
  L. 633/1941 art. 70-quater (Italian implementation); art. 102-bis and
  102-ter (database right).
- GDPR art. 6(1)(f) (legitimate interest) and art. 14 (data not collected
  from the person).
- Nominatim usage policy (operations.osmfoundation.org/policies/nominatim),
  as already cited in `server/scripts/geocode.ts`.
- Earlier ArtBeat notes: `company/legal/R7a-R7b-brera-ambrosiana.md`,
  `R7f-artaround.md`, `R7g-comune-milano-request.md`; the removed-source
  notes in `server/scripts/sources.ts`; `company/DECISIONS.md` 2026-12-17
  ("robots.txt and terms are respected").
