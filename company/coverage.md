# Coverage list: top 40 Milan venues (R11)

Owner: `data-editor`. Written 2026-12-01 by an unattended cloud run.

## Read this first: what was and was not verified

| Verified (public API + repo, 2026-12-01) | Not verified |
|---|---|
| Shows per venue in ArtBeat (`/api/cities/milan/exhibitions`, `/venues`) | Everything on the venues' own sites: shows on site, site URLs, robots.txt, terms |
| Sources in `server/scripts/sources.ts` and why MUDEC, Prada, milanotoday were dropped | Visitor ranking (no visitor data was available) |

This session's network policy blocks every venue site and arte.it
(proxy 403 on CONNECT; WebFetch: host not resolvable). So **no robots.txt or
terms were read for any venue**, and the "on site" column is empty. Per the
rules, those cells say "not verified" and are not guessed. A re-run with these
hosts allowed (or a local run) fills them in: it needs about 40 robots.txt
fetches and 40 listing-page reads.

The 40 venues are a proposed list chosen by `data-editor` from knowledge of
Milan museums, foundations and galleries and from the API venue list. It is
**not ranked by real visit counts**. The order is rough prominence. The CEO
or `product-manager` should confirm or swap names before T4 is measured.
Site addresses are not listed for the same reason: none could be fetched.

## T4 baseline

T4 = at least 80% of current shows at the 40 venues (`CHARTER.md`). The
denominator ("shows on the venue's site") could not be read, so **the T4
percentage is not measurable yet**. The ArtBeat side (numerator ceiling):

- Public API, 2026-12-01: 79 current shows (64 temporary, 15 permanent),
  55 venues listed, 51 venues with at least one show, 4 with zero current
  shows (Deodato Arte, Galleria Crédit Agricole, GióMARCONI, Rotonda della Besana).
  `company/STATUS.md` says "39 venues"; the live API shows 51 (not reconciled).
- Of the 40 below, **28 have at least one entry in ArtBeat** and **12 have
  none** (a venue with none is a certain gap, whatever its site says). Those
  28 hold **41 temporary shows** (25 of the 28 have at least one temporary
  show; Scienza e Tecnologia, Villa Necchi and ADI have permanent only) plus
  permanent entries. T = temporary, P = permanent in the table.
- Permanent entries (15 across all venues) pad the count, see R17.
- Baseline, stated carefully: ArtBeat holds 41 temporary shows at the top-40
  venues; coverage against their sites is **not verified**.

## Sources today

`server/scripts/sources.ts` has two: **arte.it** (Milan aggregator, robots.txt
allows all per the source note, which also covers almost all rows) and
**triennale** (own site, no robots.txt). MUDEC (Cloudflare challenge) and
Fondazione Prada (blocks the bot) were removed on 2026-11-28; milanotoday was
removed because its robots.txt forbids commercial/AI scraping. Every venue
other than Triennale therefore reaches ArtBeat only if arte.it lists it.

## Table

Columns: ArtBeat = shows in the API now (T/P). Source = how it gets in today.
On site = shows on the venue's own page (not verified for all). Robots/terms =
not verified for all unless a repo note says otherwise.

| # | Venue | ArtBeat (T/P) | Source today | On site | Gap | Robots / terms |
|---|---|---|---|---|---|---|
| 1 | Palazzo Reale | 4/0 | arte.it | not verified | not verified (R7 notes it as thin) | not verified |
| 2 | Castello Sforzesco | 1/1 | arte.it | not verified | not verified | not verified |
| 3 | Triennale Milano | 5/1 | triennale + arte.it | not verified | not verified | repo note: no robots.txt; terms not verified |
| 4 | Pinacoteca di Brera | 2/1 | arte.it | not verified | not verified | not verified |
| 5 | Museo del Novecento | 1/1 | arte.it | not verified | not verified | not verified |
| 6 | Gallerie d'Italia | 1/0 | arte.it | not verified | unverified gap (R11 asked): present, completeness unknown | not verified |
| 7 | MUDEC | 1/1 | arte.it | not verified | direct source blocked (Cloudflare) | blocks our bot; terms not verified. Likely "none" for direct adapter |
| 8 | Fondazione Prada | 2/1 | arte.it | not verified | direct source blocked | blocks our bot; terms not verified. Likely "none" |
| 9 | Pirelli HangarBicocca | 2/1 | arte.it | not verified | not verified (R7 notes thin) | not verified |
| 10 | PAC Padiglione d'Arte Contemporanea | 1/0 | arte.it | not verified | unverified gap (R11 asked): present, completeness unknown | not verified |
| 11 | GAM Galleria d'Arte Moderna | 1/1 | arte.it | not verified | not verified | not verified |
| 12 | Museo Poldi Pezzoli | 1/1 | arte.it | not verified | not verified | not verified |
| 13 | Museo Nazionale Scienza e Tecnologia | 0/1 | arte.it | not verified | no temporary show in ArtBeat; check site | not verified |
| 14 | Palazzo Citterio | 3/1 | arte.it | not verified | not verified | not verified |
| 15 | Fabbrica del Vapore | 4/0 | arte.it | not verified | not verified | not verified |
| 16 | Museo Diocesano Carlo Maria Martini | 2/1 | arte.it | not verified | not verified | not verified |
| 17 | Villa Necchi Campiglio | 0/1 | arte.it | not verified | permanent only | not verified |
| 18 | Museo Bagatti Valsecchi | 1/1 | arte.it | not verified | not verified | not verified |
| 19 | Armani/Silos | 1/0 | arte.it | not verified | not verified | not verified |
| 20 | ADI Design Museum | 0/1 | arte.it | not verified | permanent only | not verified |
| 21 | Museo del Duomo | 1/0 | arte.it | not verified | not verified | not verified |
| 22 | Acquario Civico | 1/0 | arte.it | not verified | not verified | not verified |
| 23 | Museo della Permanente | 1/0 | arte.it | not verified | not verified | not verified |
| 24 | Casa Museo Spazio Tadini | 1/0 | arte.it | not verified | not verified | not verified |
| 25 | BASE Milano | 1/0 | arte.it | not verified | not verified | not verified |
| 26 | Fondazione Arnaldo Pomodoro | 1/0 | arte.it | not verified | not verified | not verified |
| 27 | Leica Galerie Milano | 1/0 | arte.it | not verified | not verified | not verified |
| 28 | GióMARCONI | 0/0 | none (venue exists, 0 shows) | not verified | zero current shows (R18) | not verified |
| 29 | Galleria San Fedele | 1/0 | arte.it | not verified | not verified | not verified |
| 30 | Fondazione Giangiacomo Feltrinelli | 0/0 | none | not verified | not in ArtBeat; unverified gap (R11 asked) | not verified |
| 31 | Pinacoteca Ambrosiana | 0/0 | none | not verified | not in ArtBeat; unverified gap (R11 asked) | not verified |
| 32 | Fondazione Stelline | 0/0 | none | not verified | not in ArtBeat; unverified gap (R11 asked) | not verified |
| 33 | Museo Archeologico | 0/0 | none | not verified | not in ArtBeat | not verified |
| 34 | Cenacolo Vinciano (Last Supper) | 0/0 | none | not verified | not in ArtBeat (permanent, may be out of scope) | not verified |
| 35 | Museo Teatrale alla Scala | 0/0 | none | not verified | not in ArtBeat | not verified |
| 36 | Casa Museo Boschi Di Stefano | 0/0 | none | not verified | not in ArtBeat | not verified |
| 37 | Fondazione Elpis | 0/0 | none | not verified | not in ArtBeat | not verified |
| 38 | Fondazione Mazzotta | 0/0 | none | not verified | not in ArtBeat | not verified |
| 39 | Galleria Carla Sozzani | 0/0 | none | not verified | not in ArtBeat | not verified |
| 40 | Massimo De Carlo | 0/0 | none | not verified | not in ArtBeat | not verified |

## Proposed roadmap tasks for `product-manager`

1. R11b: re-run this audit with venue hosts allowed (or locally) to fill "on
   site", robots and terms; then compute T4.
2. Get a ranked top-40 from a real source (visitor statistics) or have the CEO
   approve this list.
3. R7: after R11b, adapters for the busiest gaps; ask `legal-privacy` about
   MUDEC and Prada allow-listing (ArtBeatBot) instead of evading blocks.
4. Add Feltrinelli, Ambrosiana, Stelline, Archeologico and the 7 other absent
   venues as venues with a "check on site" flag until a source exists.
5. R17 and R18 already cover permanent padding and zero-show alerts.
