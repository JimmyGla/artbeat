# Coverage list: top 40 Milan venues (R11)

Owner: `data-editor`. Checked 2026-12-04 from a machine with network access.
Replaces the 2026-12-01 sandbox draft, in which nothing on the venues' own sites
could be checked.

## Refresh 2026-12-23 (week 52, unattended run)

Full report: `reports/2026-w52-data.md`. API re-counted: 89 visible (74
temporary, 15 permanent), live commit `cc61963`. Venue side still not
re-checked (proxy refuses venue hosts). T4 indicative unchanged at 59% (29 / 49);
official stays 51%. Seven wrongly withdrawn shows are still hidden until R54
(#66) merges, including Castello Sforzesco's only one.

## Refresh 2026-12-30 (week 53, unattended run)

Full report: `reports/2026-w53-data.md`.

- **ArtBeat side re-counted today** from the production API (live commit
  `cc61963`; `/ready` says the database is up). 86 visible entries: 71
  temporary (67 open today, 4 upcoming) and 15 permanent. 64 venues, 49 with at
  least one visible entry. By source: arte.it 55, curated 15, triennale 6,
  ambrosiana 3, pinacotecabrera 3, palazzocitterio 3, bibliotecabraidense 1.
- **Venue side NOT re-checked.** The egress proxy refused all 15 hosts tried
  (HTTP 403), once each. "On site" is still the 2026-12-04 reading, now 26 days
  old, so T4 is **indicative** and the official figure stays 51%.
- Rows changed in the top-40 table are marked "w53". Rows marked "w51" did not
  change since.

### T4, indicative (2026-12-04 denominator, ArtBeat counted 2026-12-30)

Same method as w51: temporary shows open today, capped at the on-site count.

| Sample | In ArtBeat / on site | % | w51 |
|---|---|---|---|
| All 21 countable rows of the 12-04 baseline | 29 / 49 | **59.2%** | 59.2% |
| Top-15 sample (same venues as w50 and w51) | 27 / 41 | **65.9%** | 65.9% |
| The 15 busiest by the ranking below: only 7 can be counted | 21 / 21 | 100% (7 of 15 venues) | same |

80% of 49 needs 40, so still **11 more**: Scala 3, ADI 4, Rovati 4. If R42c
rules out Brera's two multi-year displays, T4 is 27 / 49 = 55.1%.

### The 15 busiest venues: temporary vs permanent (30 Dec)

| # | Venue | On site (12-04) | Temp open (+ upcoming) | Perm | Gap | Source / health |
|---|---|---|---|---|---|---|
| 1 | Museo del Duomo | 1 | 1 | 0 | 0 | arte.it |
| 2 | MUDEC | n/v | 2 | 1 | n/v | arte.it. SOIL (opens 21 Jan) hidden since 17 Dec |
| 3 | Triennale | 4 | 5 (+1) | 1 | 0 | triennale |
| 4 | Museo Scienza e Tecnologia | n/v | 0 | 1 | n/v | curated only |
| 5 | Palazzo Reale | 5 | 5 | 0 | 0 | arte.it |
| 6 | Pinacoteca di Brera | 3 | 3 | 1 | 0 | pinacotecabrera. arte.it also lists Hayez (22 Dec to 31 Mar), hidden |
| 7 | Castello Sforzesco | n/v (403) | **0** | 1 | **at least 1** | arte.it lists Cattaneo, hidden (R54) |
| 8 | Pinacoteca Ambrosiana | 2 | 3 | 0 | 0 | ambrosiana. 0 links on 17, 19, 22 and 24 Dec; fine 25 to 30 Dec |
| 9 | Gallerie d'Italia | 3 | 3 | 0 | 0 | arte.it |
| 10 | Palazzo Citterio | 3 | 3 | 1 | 0 | palazzocitterio. Schifano (opens 29 Jan) hidden since 17 Dec |
| 11 | Museo del Novecento | n/v (403) | 1 | 1 | n/v | arte.it |
| 12 | Fondazione Prada | n/v | 2 | 1 | n/v | arte.it. Osservatorio 1 more. Guyton (opens 21 Jan) hidden since 24 Dec. Da Corte ends 31 Dec |
| 13 | Pirelli HangarBicocca | n/v | 2 | 1 | n/v | arte.it |
| 14 | Fabbrica del Vapore | n/v (403) | 4 | 0 | **at least 1** | arte.it lists Rotella (19 Dec to 28 Mar), hidden (R54) |
| 15 | GAM | n/v (403) | 1 | 1 | n/v | arte.it |

### Hidden shows with a future end date: 10

- **5 are open and arte.it listed them last night.** #66 (R54) restores them:
  Cattaneo (Castello), Rotella (Fabbrica), Hayez (Brera), Nanda Vigo
  (Sant'Ambrogio), Sol Levante (Matalon).
- **4 have not opened, and arte.it doesn't list them now.** #66 alone does not
  restore them until arte.it lists them again: SOIL (MUDEC), Schifano
  (Citterio), Guyton (Prada), Ciacciofera (Braidense). See R69.
- **1 is hidden on purpose:** Brera's Olmi display.

## Refresh 2026-12-16 (week 51, unattended run)

Full report: `reports/2026-w51-data.md`.

- **ArtBeat side re-counted today** from the production API (live commit
  `0d46e24`; `/ready` says the database is up). 91 visible entries: 76
  temporary (69 open today, 7 upcoming) and 15 permanent. 62 venues, 52 with
  at least one visible entry. Visible entries by source: arte.it 60, curated
  15, triennale 6, ambrosiana 3, pinacotecabrera 3, palazzocitterio 3,
  bibliotecabraidense 1. arte.it is 60 of the 76 temporary entries (79%).
- **Venue side NOT re-checked, again.** The egress proxy still refuses every
  venue host from this sandbox (`connect_rejected`, HTTP 403, "this session's
  network settings don't allow this host"). Re-tested today on the robots.txt
  of Brera, Ambrosiana, Scala, ADI, Palazzo Reale and arte.it. We did not try
  another route. "On site" is still the 2026-12-04 reading, so every T4 number
  below is **indicative**. R43 (a networked re-count) is still needed.
- **The rows changed in the top-40 table** below are marked "w51". The other
  rows' ArtBeat counts did not change.

### T4, indicative (2026-12-04 denominator, ArtBeat counted 2026-12-16)

Each venue's ArtBeat count is capped at its on-site count. Only temporary
shows open today are counted. Permanent entries and shows that have not opened
yet are excluded.

| Sample | In ArtBeat / on site | % | w50 |
|---|---|---|---|
| All 21 countable rows of the 12-04 baseline | 29 / 49 | **59.2%** | 51.0% |
| w50's top-15 sample (Duomo, Triennale, Brera, Ambrosiana, Palazzo Reale, Gallerie d'Italia, Citterio, Diocesano, Poldi, PAC, ADI, Scala, Bagatti, Permanente, Rovati) | 27 / 41 | **65.9%** | 56.1% |
| The 15 busiest by the ranking below: only 7 can be counted | 21 / 21 | 100% (7 of 15 venues) | n/a |

What moved: Brera went from 1 to 3 (R7a adapter) and Ambrosiana from 0 to 2
(R7b adapter). To reach 80% of 49 we need 40, so **11 more**. Scala (3), ADI
(4) and Rovati (4) are exactly 11 (R7c, R7d, R7e).

Caveat on Brera: two of its three rows ("La Bellezza e l'Ideale" and
"Pinacoteca viaggiante", both 16 May 2025 to 17 May 2027) may be collection
rehangs rather than temporary shows. If R42c rules them out, Brera drops to 1
and the full-sample figure to 27/49 = 55.1%.

### The 15 busiest venues: temporary vs permanent

"Temp" means open today, with upcoming shows in brackets. "Perm" means a
permanent or collection entry, which doesn't count toward T4.

| # | Venue | On site (12-04) | Temp | Perm | Gap | Source / health |
|---|---|---|---|---|---|---|
| 1 | Museo del Duomo | 1 | 1 | 0 | 0 | arte.it, healthy |
| 2 | MUDEC | n/v | 2 (+1) | 1 | n/v | arte.it. Matisse is listed as a WORKSHOP. SOIL (opens 21 Jan) has `missedRuns` 2 and will be auto-withdrawn on the next run |
| 3 | Triennale | 4 | 5 (+1) | 1 | 0 | triennale 6 rows, healthy. Hugh Hayden (opens 1 Apr) has no end date, which is correct because none was published |
| 4 | Museo Scienza e Tecnologia | n/v | 0 | 1 | n/v | curated only |
| 5 | Palazzo Reale | 5 | 5 | 0 | 0 | arte.it, healthy |
| 6 | Pinacoteca di Brera | 3 | 3 | 1 | 0 | pinacotecabrera, 3 links every night. Lead: arte.it once listed "Hayez. Il pittore di Brera" (22 Dec to 31 Mar). The row was seen once, then withdrawn on 27 Nov, and the Brera adapter doesn't list it. Check in R43 |
| 7 | Castello Sforzesco | n/v (403) | **0** | 1 | **at least 1** | arte.it lists "Enrico Cattaneo. Fotografia, arte, sperimentazione" (11 Dec to 2 May; seen 16 Dec 04:23). ArtBeat hides it because the row was withdrawn on 4 Dec and is never restored (R54) |
| 8 | Pinacoteca Ambrosiana | 2 | 2 (+1) | 0 | 0 | ambrosiana. **Flaky:** 0 links on 11 Dec and in the 16 Dec 04:15 run, with no error printed |
| 9 | Gallerie d'Italia | 3 | 3 | 0 | 0 | arte.it, healthy |
| 10 | Palazzo Citterio | 3 | 3 (+1) | 1 | 0 | palazzocitterio, healthy. One of the 3 is MAE, listed as a PERFORMANCE. Schifano (opens 29 Jan, arte.it) has `missedRuns` 2 |
| 11 | Museo del Novecento | n/v (403) | 1 | 1 | n/v | arte.it |
| 12 | Fondazione Prada | n/v | 2 (+1) | 1 | n/v | arte.it. Osservatorio has 1 more |
| 13 | Pirelli HangarBicocca | n/v | 2 | 1 | n/v | arte.it. One of the 2 is Sasamoto, listed as a PERFORMANCE |
| 14 | Fabbrica del Vapore | n/v (403) | 3 | 0 | n/v | arte.it. "Mimmo Rotella. On the road" (19 Dec) was withdrawn on 4 Dec after arte.it stopped listing it |
| 15 | GAM | n/v (403) | 1 | 1 | n/v | arte.it |

### Found this week: withdrawn shows are never restored

`reconcile.ts` withdraws a row after 3 missed runs. When the source lists the
show again, `missedRuns` goes back to 0 but `withdrawnAt` stays set.
`eventFilters.ts` hides rows with `withdrawnAt` set, so the show stays hidden.
These rows are open or upcoming, are listed by arte.it today (`lastSeenAt` is
16 Dec), and are still hidden:

- Enrico Cattaneo, Castello Sforzesco, 11 Dec to 2 May. This is the show w50
  said arte.it had "not picked up". It had.
- Nanda Vigo, Basilica di Sant'Ambrogio, 15 Dec to 31 Jan.
- Verso il Sol Levante, Fondazione Luciana Matalon, 6 Nov to 30 Jan.
- Brera's 2013 to 2030 Olmi row, also seen today. Its withdrawal on 4 Dec was
  deliberate (see the 12-09 refresh). So the fix must keep deliberate
  suppressions apart from automatic takedowns.

Two shows that haven't opened yet are at `missedRuns` 2 and will be withdrawn,
for good, on the next healthy arte.it run: SOIL (MUDEC) and Schifano
(Citterio). Both were missed twice on 16 Dec alone, because two full crawls ran
4 hours apart (see the report).

## Refresh 2026-12-09 (week 50, unattended run)

- **ArtBeat side re-counted today** from the production API (live commit
  `151ec9b`): 82 entries open or upcoming (67 TEMPORARY, 15 PERMANENT), 59
  venues, 49 with at least one entry. 63 temporary shows are open today (4 more
  start 2026-12-11 to 2027-01-29). Sources: arte.it 62, triennale 5, curated 15.
- **Venue side NOT re-checked.** Every venue site is blocked from this sandbox
  (egress proxy 403, "no rule allows this host"), so "On site" below is the
  2026-12-04 reading, carried forward, and may be stale. We did not try to get
  around the block. Re-count from a networked machine (R43).
- **T4 on the sampled venues: 25 / 49 = 51.0%, unchanged** (carried-forward
  denominator; today's ArtBeat numerator re-counted with the same method).
  Top-15 sample (Duomo, Triennale, Brera, Ambrosiana, Palazzo Reale, Gallerie
  d'Italia, Citterio, Diocesano, Poldi Pezzoli, PAC, ADI, Scala, Bagatti
  Valsecchi, Permanente, Rovati): 23 of 41 = 56.1%.
- **Change since 12-04:** Brera's stale "Mantegna e Bellini visti da Ermanno
  Olmi" row (2013 to 2030) is gone from the API. Brera now shows 1 entry,
  "Cento anni per Brera", whose format is OPENING (R42 asks whether that counts
  as a show). Citterio still lists 3 open plus "Mario Schifano" (opens
  2027-01-29). ADI Design Museum has only its permanent entry.
- Per venue today (temporary open / permanent): Triennale 4/1, Palazzo Reale
  5/0, Citterio 3/1, Gallerie d'Italia 3/0, MUDEC 2/1 (+SOIL upcoming),
  Fabbrica del Vapore 4/0, Diocesano 2/1, Prada 2/1 (+Osservatorio 1/0),
  HangarBicocca 2/1, GAM 1/1, Novecento 1/1, Brera 1/1, Poldi 1/1, Bagatti
  1/1, Duomo 1/0, PAC 1/0, Permanente 1/0, Castello 0/1, Scienza 0/1, ADI 0/1,
  Villa Necchi 0/1. Venues with zero entries: 10 of 59.

## How this was checked

- **ArtBeat side:** the production API
  (`https://artbeat-server.onrender.com/api/cities/milan/exhibitions` and
  `/venues`, live commit `94b402c`). 84 entries, 59 venues. "ArtBeat" below
  counts **temporary shows open today**. Permanent collections and shows that
  have not opened yet are left out (R17).
- **Venue side:** each venue's own current-exhibitions page, fetched with
  `curl` as our bot (`ArtBeatBot/1.0`, the `USER_AGENT` in
  `scrapeEvents.ts`). That's 1 to 4 requests per site, 1.5 s apart, with no
  browser and no attempt to get past a block. "On site" means shows open on
  2026-12-04 by the dates the page gives. Pages whose shows could only be read in a
  browser were not counted.
- **robots.txt:** fetched for every venue. "Terms" means the site's terms of
  use. They were **not** reviewed one by one. `legal-privacy` reviews them
  before each R7 adapter, as R7 requires.
- **MUDEC and Fondazione Prada:** one polite request each (robots.txt), as
  agreed. Source "none". Their on-site counts are not verified.

## Ranking: how the top 40 was chosen

No public source ranks Milan venues by visits. Figures exist only per
institution, cover different years, and none exist for most foundations and
galleries. The order below therefore uses:

1. Published visit figures where they exist (table below, newest found).
2. Otherwise, stated reasoning: a venue's role as a city exhibition venue,
   its size, how many shows it runs and its press weight. Rows ranked this
   way say "no figure" and should be read as a judgment call.

| Venue | Figure | Year | Source |
|---|---|---|---|
| Museo del Duomo | ~765,000 (includes the cathedral roof circuit) | 2023 | [Il Giorno](https://www.ilgiorno.it/musei-lombardi-visitatori-dieci-milioni-in-un-anno-milano-brescia-garda-db7cu3on) |
| MUDEC | ~660,000 | 2023 | same |
| Triennale Milano | ~600,000 | 2023 | same |
| Museo Scienza e Tecnologia | >600,000 | 2024 | [Il Giorno](https://www.ilgiorno.it/cultura/milano-e-brera-le-mete-6f23887e) |
| Pinacoteca di Brera + Palazzo Citterio | >500,000 | 2024 | [Brera press release](https://pinacotecabrera.org/wp-content/uploads/2025/01/Cs_-Brera-un-anno-da-record.pdf) |
| Castello Sforzesco museums | ~500,000 | 12 months to Jul 2026 | Il Giorno (castello-sforzesco-orario-prolungato) |
| Pinacoteca Ambrosiana | ~500,000 (+50% on 2024) | 2025 | [Il Giorno, 3 Jan 2026](https://www.ilgiorno.it/cultura/ora-lambrosiana-vola-mezzo-milione-54d9f8a1) |
| Gallerie d'Italia | ~750,000 across 4 cities (no Milan split) | 2025 | Intesa Sanpaolo sustainability report |
| Palazzo Reale | no venue total; Casorati 79,607, Art Déco 73,984 | 2025 | [Comune Annual Report via Finestre sull'Arte](https://www.finestresullarte.info/attualita/milano-presenta-primo-report-cultura-2025) |
| Fabbrica del Vapore | Tim Burton's Labyrinth 152,849 (one show) | 2025 | same |
| Museo del Novecento | Rauschenberg 75,322 (one show) | 2025 | same |
| Museo Diocesano | >91,000 | 2025 | [Il Giorno](https://www.ilgiorno.it/cultura/il-record-del-museo-diocesano-e0bff281) |
| Civic system total | 1,774,510 museums + 949,812 at 72 temporary shows | 2025 | Comune Annual Report (headline only) |

Not found: per-venue totals for Fondazione Prada, HangarBicocca, GAM, PAC and
every smaller venue. Regione Lombardia's per-museum PDF (2024) is image-based,
and the Comune's 2025 Annual Report PDF is behind the same firewall that
blocks our bot (see Castello below). Both are worth asking for directly.

**Out of scope (one line):** churches, architecture, public and street art,
and shops in the partner's list. They don't run dated temporary shows. The
Cenacolo Vinciano (483,231 visits in 2023, per MiC) is left out for the same
reason: it shows one permanent work.

## T4 baseline (2026-12-04)

T4 = at least 80% of current shows at the 40 venues listed in ArtBeat.

The denominator uses only venues whose own page could be read and counted (24
of 40, three of them with zero shows). The other 16 are blocked, time out or
render only in a browser. Their ArtBeat shows (for example Fondazione Prada 3,
MUDEC 2, Fabbrica del Vapore 3, HangarBicocca 2) are **not** in the
numerator either, so nothing is counted that couldn't be checked.

| Venue | On site | Also in ArtBeat |
|---|---|---|
| Palazzo Reale | 5 | 5 |
| Triennale Milano | 4 | 4 |
| Pinacoteca di Brera | 3 | 1 |
| Palazzo Citterio | 3 | 3 |
| Gallerie d'Italia | 3 | 3 |
| Museo Diocesano | 3 | 2 |
| Museo Teatrale alla Scala | 3 | 0 |
| Museo della Permanente | 3 | 1 |
| ADI Design Museum | 4 | 0 |
| Fondazione Luigi Rovati | 4 | 0 |
| Pinacoteca Ambrosiana | 2 | 0 |
| MUNAF | 2 | 1 |
| Fondazione ICA | 2 | 0 |
| Museo del Duomo | 1 | 1 |
| PAC | 1 | 1 |
| Museo Poldi Pezzoli | 1 | 1 |
| Museo Bagatti Valsecchi | 1 | 1 |
| Fondazione Arnaldo Pomodoro | 1 | 1 |
| MEET | 1 | 0 |
| Massimo De Carlo | 1 | 0 |
| Giò Marconi | 1 | 0 |
| Villa Necchi, Feltrinelli, Stelline | 0 | 0 |
| **Total** | **49** | **25** |

**T4 baseline = 25 / 49 = 51.0%** (target 80%; 15 more shows are needed at
these venues alone: 0.8 × 49 = 39.2, so 40).

- Where arte.it covers a venue well, ArtBeat is complete (Palazzo Reale,
  Triennale, Citterio, Gallerie d'Italia, PAC: 16 of 16). Most misses are
  venues arte.it does not carry at all (Scala, ADI, Rovati, Ambrosiana, ICA,
  MEET, two galleries: 0 of 18).
- Two ArtBeat entries at these venues don't appear on the venue's current
  list: Brera's "Mantegna e Bellini visti da Ermanno Olmi" (2013 to 2030, a
  permanent display labelled as a temporary show) and Palazzo Citterio's
  "Mario Schifano. The Ultimate" (opens 2027-01-29, correctly upcoming).

## Table: the top 40

Columns: **On site** = current temporary shows on the venue's page today (n/v
= not verified, with the reason). **ArtBeat** = temporary shows open today in
the API (permanent entries noted as +P). **Source** = how ArtBeat gets them
today, or "none". **robots.txt** = what the fetched file says for `*` (our bot
has no named rules anywhere).

| # | Venue | Own site (loads) | Current-shows page | On site | ArtBeat | Gap | Source | robots.txt / note |
|---|---|---|---|---|---|---|---|---|
| 1 | Museo del Duomo | duomomilano.it | duomomilano.it/duomottocento-mostra-museo-del-duomo/ (home page links the one show) | 1 | 1 | 0 | arte.it | Yoast, allow all |
| 2 | MUDEC | mudec.it (robots only) | not fetched | n/v (one request only) | 2 +P (w51: Chamekh; Matisse listed as WORKSHOP; w53: SOIL, opens 21 Jan, was withdrawn on 17 Dec and is hidden, see R69) | n/v | arte.it; direct "none" | robots.txt now served: `*` with `Crawl-delay: 20`, no disallow. Earlier pages were behind a Cloudflare challenge (sources.ts). Ask `legal-privacy` before any retry |
| 3 | Triennale Milano | triennale.org | triennale.org/program/mostre (renders in browser; shows read from the page payload) | 4 | 5 +P (w51: Tilche opened 11 Dec; Hugh Hayden upcoming, no end date) | 0 (capped at 4) | triennale + curated | robots.txt path serves the app (no rules) |
| 4 | Museo Nazionale Scienza e Tecnologia | museoscienza.org | (Angular app) | n/v: browser-only page | 0 +P | n/v | none | robots.txt path serves the app (no rules) |
| 5 | Palazzo Reale | palazzorealemilano.it | /mostre/mostre-in-corso | 5 | 5 | 0 | arte.it | allow all |
| 6 | Pinacoteca di Brera | pinacotecabrera.org | /mostre-ed-eventi/mostre/ | 3 (12-04) | 3 +P (w51, R7a adapter; 2 of the 3 run 2025 to 2027, see R42c) | 0 | pinacotecabrera | Yoast, allow all |
| 7 | Castello Sforzesco | milanocastello.it | blocked | n/v: 403 | 0 +P (w51: arte.it lists "Enrico Cattaneo", 11 Dec to 2 May, but the row is stuck withdrawn and hidden, see R54; w53: unchanged) | **at least 1** | arte.it (row hidden) | **403 to our bot on robots.txt** (Comune di Milano Azure gateway). Treat as no permission |
| 8 | Pinacoteca Ambrosiana | ambrosiana.it | /eventi/tutti-gli-eventi/ (type "Mostra") | 2 | 3 (w53: Tramaturgie opened 22 Dec; R7b adapter) | 0 (capped at 2) | ambrosiana (w53: 0 links on 17, 19, 22 and 24 Dec, rows on 25 to 30 Dec) | allow all except `/wp-content/immagini-opere/` |
| 9 | Gallerie d'Italia (Milano) | gallerieditalia.com/it/milano/ | /it/milano/mostre-e-iniziative/ | 3 | 3 | 0 | arte.it | allows listings; disallows ticket and search paths |
| 10 | Palazzo Citterio | palazzocitterio.org | /mostre-ed-eventi/mostre/ | 3 | 3 +P (w53: Schifano, opens 29 Jan, was withdrawn on 17 Dec and is hidden, see R69) | 0 | palazzocitterio (R7a) + arte.it | Yoast, allow all (same site build as Brera) |
| 11 | Museo del Novecento | museodelnovecento.org | blocked | n/v: 403 | 1 +P | n/v | arte.it | 403 (Comune gateway) |
| 12 | Fondazione Prada (+ Osservatorio) | fondazioneprada.org (robots only) | not fetched | n/v (one request only) | 2 +P (w51: Da Corte, Global Antiquity; Osservatorio 1; w53: Guyton, opens 21 Jan, was withdrawn on 24 Dec and is hidden, see R69) | n/v | arte.it; direct "none" | robots allows all but `/wp-admin/`; the site still answers our bot "you have been blocked" on /project/ (sources.ts) |
| 13 | Pirelli HangarBicocca | pirellihangarbicocca.org | not reached | n/v: timeout (2 tries) | 2 +P | n/v | arte.it | not reached (connection timed out, twice) |
| 14 | Fabbrica del Vapore | fabbricadelvapore.org | blocked | n/v: 403 | 4 (w53: The Chanting Mothers added; Rotella hidden, see R54) | **at least 1** | arte.it | 403 (Comune gateway) |
| 15 | GAM | gam-milano.com | blocked | n/v: 403 | 1 +P | n/v | arte.it | 403 (Comune gateway) |
| 16 | PAC (named gap) | pacmilano.it | /mostre/mostre-in-corso/ | 1 | 1 | 0, **settled** | arte.it | allow all except `/wp-admin/` |
| 17 | Museo Diocesano | museodiocesano.it | /mostre/ | 3 | 2 +P | **1** | arte.it | allow all except filter query strings |
| 18 | Museo Poldi Pezzoli | museopoldipezzoli.it | /scopri/mostre-ed-eventi/ | 1 | 1 +P | 0 | arte.it | Yoast, allow all |
| 19 | Museo Archeologico | museoarcheologicomilano.it | blocked | n/v: 403 | 0 | n/v (likely gap) | none | 403 (Comune gateway) |
| 20 | ADI Design Museum | adidesignmuseum.org | /mostre/mostre-temporanee/ | 4 | 0 +P | **4** | none | allow all except `/bin/`, `/web/`, `/static/template/` |
| 21 | Museo Teatrale alla Scala | museoscala.org | /it/mostre.html ("Mostre in corso") | 3 | 0 | **3** | none | allow all except `/api/`, `/web/` |
| 22 | Villa Necchi Campiglio (FAI) | fondoambiente.it/luoghi/villa-necchi-campiglio | same page | 0 (last show ended 18 Oct) | 0 +P | 0 | arte.it | allow all except `/laravel/`, `/wordpress/` |
| 23 | Museo Bagatti Valsecchi | museobagattivalsecchi.org | /en/exhibitions (renders in browser; home page links the one show) | 1 | 1 +P | 0 | arte.it | Cloudflare content-signals preamble, no rules or signals set |
| 24 | Armani/Silos | armanisilos.com | not read | n/v: redirect loop without cookies | 0 (w53: Armani Privé ended 20 Dec) | n/v | arte.it | allow all |
| 25 | Museo della Permanente | lapermanente.it | /category/mostre/ | 3 | 1 | **2** | arte.it | Yoast, allow all |
| 26 | Fondazione Luigi Rovati | fondazioneluigirovati.org | /it/appuntamenti-e-mostre/mostre/ | 4 | 0 | **4** | none | allow all, `Crawl-delay: 3` |
| 27 | MUNAF Museo Nazionale di Fotografia (Cinisello Balsamo) | munaf.it | /mostre/ | 2 at the museum (+2 touring elsewhere) | 1 | **1** | arte.it | no standard rules (one `ATmap:` line) |
| 28 | Palazzo Morando | comune.milano.it | blocked | n/v: 403 | 0 | n/v | none | 403 (Comune gateway) |
| 29 | Casa Museo Boschi Di Stefano | casamuseoboschidistefano.it | blocked | n/v: 403 | 0 | n/v | none | 403 (Comune gateway) |
| 30 | Fondazione Giangiacomo Feltrinelli (named gap) | fondazionefeltrinelli.it | home and /i-contenuti/ | 0 physical shows (only online "mostre digitali") | 0 | 0, **settled** | none | Yoast, allow all |
| 31 | Fondazione Stelline (named gap) | stelline.it | /mostre/mostre-in-corso/ | 0 ("Non ci sono mostre in corso"; closed for works until mid-2027) | 0 | 0, **settled** | none | Yoast, allow all |
| 32 | Fondazione Arnaldo Pomodoro | fondazionearnaldopomodoro.it | /mostre-eventi/ | 1 | 1 | 0 | arte.it | Yoast, allow all |
| 33 | MEET Digital Culture Center | meetcenter.it | /it/agenda/ + event page | 1 | 0 | **1** | none | allow all except `/wp-admin/` |
| 34 | BASE Milano | base.milano.it | /agenda/ (renders in browser) | n/v | 0 (venue listed) | n/v | none | Yoast, allow all |
| 35 | Fondazione Sozzani | fondazionesozzani.org | not reached | n/v: blocked as malicious by local antivirus; not retried | 0 | n/v | none | not read. Check the domain is clean before anyone adds it |
| 36 | Fondazione Pirelli | fondazionepirelli.org | not reached | n/v: timeout | 0 | n/v | none | not reached (same as HangarBicocca) |
| 37 | Fondazione ICA Milano | icamilano.it | /it/mostre | 2 | 0 | **2** | none | Drupal default, listings allowed |
| 38 | Massimo De Carlo | massimodecarlo.com | /exhibitions (current) | 1 in Milan | 0 | **1** | none | allow all (blocks MJ12bot only) |
| 39 | Lia Rumma | liarumma.com | /mostre | n/v: HTTP 500 (artaround lists 1) | 0 | n/v | none | no robots.txt (404) |
| 40 | Giò Marconi | giomarconi.com | /en/exhibitions/current | 1 | 0 (w53: Butzer opens 14 Jan) | **1** | none | allow all |

### The five named gaps, settled

- **Gallerie d'Italia:** 3 of 3 current shows are in ArtBeat via arte.it. No
  gap.
- **PAC:** 1 of 1 (Sheila Hicks) is in ArtBeat. No gap.
- **Feltrinelli:** runs no physical temporary shows right now (only online
  "mostre digitali"). No gap. Keep it on the list in case that changes.
- **Ambrosiana:** a real gap. 2 current shows, 0 in ArtBeat, about 500,000
  visits a year. robots.txt allows it. Adapter candidate (R7b).
- **Stelline:** "no current exhibitions". The venue is closed for works until
  mid-2027. No gap until it reopens.

### Comune di Milano venues: our bot is blocked

Seven civic venues (Castello Sforzesco, Museo del Novecento, GAM, Fabbrica del
Vapore, Museo Archeologico, Boschi Di Stefano, and comune.milano.it for
Palazzo Morando) answer `403 Forbidden` to ArtBeatBot from a Microsoft Azure
Application Gateway, **robots.txt included**. Palazzo Reale, also civic but on
its own domain, is open. Together these are some of the busiest venues in the
city (Castello about 500,000 visits), and ArtBeat has no temporary show at
Castello, Archeologico, Morando or Boschi Di Stefano. We don't work around
the block. What we found and the route chosen: "R7g: civic sources" below.

## R7g: civic sources (checked 2026-12-04)

Owner: `data-editor`, for `legal-privacy` to confirm. Research only, no
scraper code. Every request below was made with our honest `USER_AGENT`
(`ArtBeatBot/1.0`), 1.5 to 2 s apart. No browser, no other user agent, no
proxy, and nothing on a host that blocks us.

**Verdict: no permitted source for now. Request drafted, not sent**
(`company/legal/R7g-comune-milano-request.md`, to `c.mostre@comune.milano.it`).
arte.it stays the only route for civic shows, and it doesn't cover
Castello, Archeologico, Morando or Boschi Di Stefano.

### What was checked

| Route | Reachable by our bot? | What it has | Licence / terms | Verdict |
|---|---|---|---|---|
| Civic museum sites (milanocastello.it, museodelnovecento.org, gam-milano.com, fabbricadelvapore.org, museoarcheologicomilano.it, casamuseoboschidistefano.it, comune.milano.it incl. `/eventi`) | **No.** `403`, `Server: Microsoft-Azure-Application-Gateway/v2`, robots.txt included (re-checked today; same as R11). planetariodimilano.it is behind the same gateway | n/v | n/v (can't read the terms either) | Blocked. Ask (drafted) |
| **dati.comune.milano.it**, Comune open-data portal (CKAN) | Web pages and robots.txt: **403** (same gateway). CKAN API (`/api/3/action/package_search`): **200** | All **2,624** datasets searched by title and description (mostre, esposizioni, eventi, palinsesto, agenda, calendario, Castello, Novecento, Vapore...). **No exhibitions or events calendar.** Museum datasets are statistics or collections only: visitors per museum up to 2017 (`ds575`, frequency "never"), Milano Musei Card (`ds2727`), works and finds in civic museums (`ds617`, `ds609`). The only events set is Milano Digital Week 2023 (`ds2468`) | CC BY 4.0 / CC0 per dataset | **No dataset to use.** Even if one appears, robots.txt is unreadable (403) on that host, so `legal-privacy` must say whether the API counts as permitted before we use it |
| **dati.lombardia.it**, Regione open data (Socrata) | **Yes** (200). robots.txt: `*` with `Crawl-delay: 1`, only `/browse?...` filter pages disallowed | Catalog API searched (mostre, eventi, musei, esposizioni, manifestazioni, turismo). Event sets exist only for small comuni (Bianzano, Pavia 2019, Barzio...) and Villa Monastero (Lecco). **Nothing for Milan exhibitions.** Useful as venue registries only: "Musei riconosciuti da Regione Lombardia" (`3syc-54zf`), "CITTA METROPOLITANA MILANO - Musei riconosciuti" (`seen-dpws`), "Beni culturali siti nel Comune di Milano" (`c23i-gtvh`) | Mostly CC0 | No show data |
| **E015** (`e015.regione.lombardia.it`, Regione's API catalog) | **Yes** (200). robots.txt allows all | ~165 APIs across 14 catalog pages. No Comune di Milano or YesMilano API. **"EDT - Eventi in Lombardia v2.1"** (Regione Lombardia's tourism events API, `api-detail?id=376`) says it is "richiedibile unicamente da enti pubblici e DMO" | Restricted | **Not open to us** (we're neither a public body nor a DMO). Milan-related APIs are other organisations' event feeds (MIND, MiCo) |
| **YesMilano** (`www.yesmilano.it`, Milano&Partners for the Comune) | **No.** `403` on `/`, `/robots.txt`, `/sitemap.xml`, `/rss.xml`, `/jsonapi`, `/eventi`, `/en/events`, same Azure gateway | n/v | Terms not readable as our bot; not found by web search | Blocked. Search results also show a `yesmilano-test.ecaas.comune.milano.it` host. It's a test site, **not** a sanctioned route, and we didn't touch it |
| museicivici feeds | `museicivicimilano.it` and `museicivici.comune.milano.it` don't resolve (DNS) | none | n/a | No such feed |
| milanocastello.it feeds | 403 (whole host) | n/v | n/v | Blocked |
| palazzorealemilano.it | **Yes** (200), robots allow all | `/mostre/mostre-in-corso` page and `/sitemap.xml`. `/feed` and `/rss.xml` are 404. Lists only Palazzo Reale's own shows. Publishes `c.mostre@comune.milano.it` | n/a | Palazzo Reale only (already 5 of 5 via arte.it). Source of the contact address |
| arte.it (existing source) | Yes, robots allow all | See per-venue table | as R11 | Covers 4 civic venues. See below |

### Does arte.it carry these venues' shows, and does ArtBeat drop any?

The arte.it Milan listing (`/calendario-arte/milano`, fetched today) was
compared with the production API (`/api/cities/milan/exhibitions`, 83 entries
today). For every civic venue, **ArtBeat lists exactly what arte.it lists:
reconcile drops nothing.** The gap is upstream: arte.it carries nothing for
Castello, Archeologico, Morando or Boschi Di Stefano.

### Per-venue table: what each route covers

"Opens/known" comes from web search results, not the venue's own site
(blocked), so it is **unverified**.

| Venue | Own site | dati.comune | dati.lombardia | E015 / EDT | YesMilano | arte.it today | ArtBeat today (temporary) | Opens/known (unverified) |
|---|---|---|---|---|---|---|---|---|
| Castello Sforzesco | 403 | no shows | venue only | closed to us | 403 | 0 | 0 (+P) | Enrico Cattaneo retrospective, 11 Dec 2026 to 2 May 2027 (finestresullarte.info). Not on arte.it yet |
| Museo del Novecento | 403 | no shows | venue only | closed to us | 403 | 1 | 1 (+P), Tommaso Trini | n/v |
| GAM | 403 | no shows | venue only | closed to us | 403 | 1 | 1 (+P), Shilpa Gupta | n/v |
| Fabbrica del Vapore | 403 | no shows | no | closed to us | 403 | 3 | 3 | n/v |
| Museo Archeologico | 403 | no shows (finds dataset only) | venue only | closed to us | 403 | 0 | 0 | none found |
| Palazzo Morando | 403 (comune.milano.it) | no shows | venue only | closed to us | 403 | 0 | 0 | none found. Last show seen ("Fata Morgana") ended 4 Jan 2026 |
| Casa Museo Boschi Di Stefano | 403 | no shows | venue only | closed to us | 403 | 0 | 0 | none found |
| Palazzo Reale (control) | **200** | no shows | venue only | closed to us | 403 | 5 | 5 | covered |
| Acquario Civico / Storia Naturale | robots 200 (not used) | no shows | venue only | closed to us | 403 | 1 | 1 | covered via arte.it |
| PAC | 200 (aruba) | no shows | venue only | closed to us | 403 | 1 | 1 | covered via arte.it |

So the "likely gap" in R11 is smaller than feared right now. Searches found
no current show at Archeologico, Morando or Boschi, and Castello's next show
opens on 11 Dec. But we can't **see** any of these four, so the next show at
each will also be missed unless arte.it picks it up.

### Route chosen

1. **Now:** keep arte.it. Nothing changes in the scraper. No R7h: there is no
   permitted feed to build an adapter for.
2. **Ask** (drafted, CEO sends): the Comune's exhibitions office
   (`c.mostre@comune.milano.it`, public on palazzorealemilano.it), asking
   them to forward it to the museum-sites team and the open-data portal
   (Direzione Innovazione Tecnologica e Digitale runs dati.comune.milano.it).
   We ask either to allow ArtBeatBot on the "mostre in corso" pages, or to
   publish the civic exhibitions calendar as open data (CC BY 4.0). If they
   allow the bot, add per-venue adapter tasks. If they publish a dataset, add
   R7h (CKAN adapter).
3. **Meanwhile (manual, optional):** for each new civic show that arte.it
   misses (first one: Castello, Cattaneo, 11 Dec), the CEO could tell arte.it
   or add it by hand from the Comune's press release. Unknown hours stay
   unknown.

### Not verified

- The civic sites' own current-show lists and their terms (403).
- YesMilano's terms of use and whether it offers a partner feed (403; not
  found by search). Its privacy notice gives `info@yesmilano.it`, seen only
  in a search result.
- An open-data office mailbox for dati.comune.milano.it: its contact page is
  403 to our bot. A person has to look it up in a browser.
- The Cattaneo dates (one secondary source).

## Gaps worth an R7 adapter (ranked)

> **w51 status:** ranks 1 and 2 are done. R7a (Brera, Citterio and Braidense, #41) and R7b (Ambrosiana, #40) are live. Ranks 3 to 5 (R7c to R7e) are still `ready` and would close exactly the 11-show gap to 80%.

Ranked by missing shows × visits, and only where robots.txt allows. Terms are
checked by `legal-privacy` before each adapter is written.

| Rank | Venue | Missing today | Why this rank | robots.txt |
|---|---|---|---|---|
| 1 | Pinacoteca di Brera + Palazzo Citterio (one WordPress build, likely Braidense too) | 2 (+ 1 stale entry to drop) | >500,000 visits; one adapter covers 2 or 3 venues; also replaces arte.it's stale Olmi row | allow all |
| 2 | Pinacoteca Ambrosiana | 2 | ~500,000 visits; 0 in ArtBeat | allow all |
| 3 | Museo Teatrale alla Scala | 3 | major tourist museum; 0 in ArtBeat | allowed (`/api/` off limits) |
| 4 | ADI Design Museum | 4 | design city; frequent short shows | allowed |
| 5 | Fondazione Luigi Rovati | 4 | 4 shows, 0 in ArtBeat | allowed, crawl-delay 3 |
| 6 | Museo della Permanente | 2 | popular shows (Wildlife Photographer) | allow all |
| 7 | Fondazione ICA Milano | 2 | contemporary; 0 in ArtBeat | allowed |
| 8 | Museo Diocesano | 1 | 91,000 visits; arte.it misses some shows | allowed |

Not adapter material yet: Comune venues (blocked, R7g), MUDEC and Prada
(they block us), HangarBicocca and Fondazione Pirelli (timeouts: find out
whether that's a block before trying again), Museo Scienza, BASE and
Triennale-style browser-only pages (Playwright can read them, but check
robots and terms first).

## Galleries (~145 in the partner's list): aggregator candidates

ArtBeat has 7 gallery shows open today (Building Gallery, M77, Tornabuoni,
BKV Fine Art, AreaB, Studio Del Lauro, Casa Gregotti). artaround.info lists
**37 current Milan gallery shows** today across about 35 galleries. Only 3 of
those (Building Gallery, M77, Tornabuoni) are in ArtBeat, so 34 are missing.
This is the largest single gap,
but writing one adapter per gallery doesn't scale.

| Aggregator | robots.txt (fetched) | Terms | Lists current Milan gallery shows? | Verdict |
|---|---|---|---|---|
| artaround.info | Drupal default: listings allowed (`/search/`, `/admin/` etc. disallowed) | No terms-of-use page found (only privacy and "chi siamo"). It's an independent editorial project with its own texts and installation photos | **Yes.** `/mostre-d-arte-moderna-contemporanea/milano`, 2 pages, 42 rows today, 37 current, with dates and gallery names | **ASK FIRST** (2026-12-04, `legal-privacy`). Best candidate, but don't scrape until the editors say yes in writing. See the note below and `company/legal/R7f-artaround.md` |
| exibart.com | `*` allowed except search; **disallows GPTBot, ClaudeBot, Google-Extended, Amazonbot** | Terms page not found in the home page links | Not as a Milan list. It's a news magazine with show reviews and a national "mostre in città" page | Not a fit. The AI-bot disallow signals intent; leave it alone |
| museomilano.org | Yoast, allow all | not checked | **No.** It's a directory of museums and works, with no exhibition calendar | Not a show source |
| luoghidelcontemporaneo.cultura.gov.it | not reached (connection failed twice) | not checked | not verified (MiC map of contemporary spaces, no dates expected) | Retry from another network; likely a venue directory, not a calendar |

**artaround.info (`legal-privacy`, 2026-12-04): ASK FIRST.** The facts we want
(title, dates, gallery, link) aren't copyrightable. But a nightly crawl of its
curated list could count as "repeated and systematic" extraction under the
sui generis database right (Dir. 96/9/EC; art. 102-bis/102-ter L. 633/1941).
There's no terms page, so the default rights apply. Until the editors answer
(contact@artaround.info), we don't scrape it and we launch without it. A human
can still use it as a lead list for per-gallery R7 adapters. The conditions
to propose and the draft permission email are in
`company/legal/R7f-artaround.md`; the CEO sends it.

## Recurring events (not in the top 40)

Fairs and festivals that bring temporary shows and gallery openings: miart and
Milano Art Week (April), MIA Photo Fair (spring), Salone del Mobile /
Fuorisalone and Milano Design Week (April), Milano Drawing Week, AMART
antiques (November), REA! fair, (un)fair, Museo City, Premio Cairo (October,
at the Permanente). They're best handled as dated events, not venues.
Brocantage and Milano Fashion&Jewels are trade fairs and out of scope.

## Proposed roadmap tasks (for `product-manager`)

> **w53 addition** (proposed in `reports/2026-w53-data.md`; R62 to R68 are taken on unmerged branches):
> - **R69:** don't withdraw a show before its opening day.
>
> **w51 additions** (proposed in `reports/2026-w51-data.md`, IDs after R53):
> - **R54:** restore auto-withdrawn rows when their source lists them again, and keep deliberate suppressions such as Brera's Olmi row apart.
> - **R55:** make the refresh gate stop a second full crawl on the same day.
> - **R56:** find out why Ambrosiana returns 0 links on some runs.
> - **R57:** review placeholder venues (Dorazio at "Galleria Lombardi Roma").

Added to `ROADMAP.md` as R7a to R7g and R11b:

- **R7a** Grande Brera adapter (Pinacoteca + Citterio + Braidense).
- **R7b** Ambrosiana adapter.
- **R7c** Museo Teatrale alla Scala adapter.
- **R7d** ADI Design Museum adapter.
- **R7e** Fondazione Luigi Rovati adapter.
- **R7f** `legal-privacy`: may we use artaround.info for gallery shows (or ask
  its editors)? If yes, build a facts-only adapter.
- **R7g** `legal-privacy` + `data-editor`: ask the Comune di Milano
  (c.mostre@comune.milano.it is public on palazzorealemilano.it) to allow
  ArtBeatBot, or find an open-data or YesMilano feed for civic shows.
- **R11b** Re-run this table monthly in `/data-health`, re-counting T4, and
  ask Regione Lombardia and the Comune for their per-venue visit figures to
  firm up the ranking.

## Appendix: in-scope venues from the partner's list (cleaned)

> Status of every master-list row (all 387, not only these 250) now lives in
> [`master-list-tracking.md`](master-list-tracking.md).

250 places in the categories that host temporary shows (Musei, Case Museo,
Fondazioni, Gallerie, Centri culturali e spazi indipendenti). Duplicates were
merged (Archeologico, Museo Teatrale alla Scala, Boschi Di Stefano, Casa del
Manzoni, Triennale, Castiglioni). Names were fixed (Rossana Orlandi, Spazio
Cabinet, Terzo Paesaggio). Cuccagna and Pantera Studio are split into two
rows. Tracking parameters (`utm_source=chatgpt.com`, `srsltid`) were removed.
Rows marked "aggregator link" or "Instagram only" still need the venue's own
site. **Sites in this appendix are as given in the list. Only the top-40 rows
above were checked to load.**

**Museo**

| Name | Site | Note |
|---|---|---|
| Museo del Novecento | www.museodelnovecento.org |  |
| Pinacoteca Ambrosiana | www.ambrosiana.it |  |
| Pinacoteca di Brera | pinacotecabrera.org |  |
| Palazzo Reale | www.palazzorealemilano.it |  |
| Museo Civico Archeologico | www.museoarcheologicomilano.it |  |
| Museo Teatrale alla Scala | www.museoscala.org |  |
| Casa Museo Boschi Di Stefano | www.casamuseoboschidistefano.it | also fondazioneboschidistefano.it (listed twice) |
| MUDEC | www.mudec.it |  |
| Museo Diocesano | museodiocesano.it |  |
| Museo Bagatti Valsecchi | museobagattivalsecchi.org |  |
| Museo del Duomo di Milano | www.duomomilano.it/cultura-e-arte/museo-del-duomo |  |
| Museo del Risorgimento | www.comune.milano.it/web/civiche-raccolte-storiche/museo-del-risorgimento |  |
| Palazzo Morando | www.comune.milano.it/web/palazzo-morando |  |
| GAM - Galleria d’Arte Moderna | www.gam-milano.com |  |
| Triennale Milano | triennale.org |  |
| Pinacoteca Castello Sforzesco | www.milanocastello.it/i-musei/pinacoteca |  |
| Museo d’Arte e Scienza | www.museoartescienza.com |  |
| Pirelli HangarBicocca | pirellihangarbicocca.org |  |
| Museo d’Arte Antica - Castello Sforzesco | www.milanocastello.it/i-musei/museo-d-arte-antica-e-armeria |  |
| Museo Popoli e Culture | museopopolieculture.it |  |
| Gallerie d’Italia | gallerieditalia.com/it/milano |  |
| Museo Martinitt e Stelline | museomartinittestelline.it |  |
| ADI Design Museum | www.adidesignmuseum.org |  |
| Museo del Cenacolo Vinciano | cenacolovinciano.org |  |
| MUNAF Museo Nazionale di Fotografia | munaf.it | Cinisello Balsamo |
| Museo Francesco Messina ex Chiesa di San Sisto al Carrobbio | www.studiomuseofrancescomessina.it |  |
| Mediateca Santa Teresa | www.arte.it/guida-arte/milano/in-citta/libreria/mediateca-santa-teresa-1466 | aggregator link; own site not in list |
| Istituto Svizzero | www.istitutosvizzero.it/it |  |

**Casa museo**

| Name | Site | Note |
|---|---|---|
| Villa Necchi Campiglio | fondoambiente.it/luoghi/villa-necchi-campiglio |  |
| Casa del Manzoni | www.casadelmanzoni.it | listed twice |
| Museo Poldi Pezzoli | museopoldipezzoli.it |  |
| Museo Mangini Bonomi | www.museomanginibonomi.it |  |
| Casa delle Arti - Spazio Alda Merini (via Magolfa 30) | www.spazioaldamerini.com |  |
| Fondazione Achille Castiglioni (Studio Museo) | www.fondazioneachillecastiglioni.it | listed twice |
| Casa Gregotti | casagregotti.com |  |

**Fondazione/archivio**

| Name | Site | Note |
|---|---|---|
| Fondazione Stelline | stelline.it |  |
| Memoriale della Shoah | memorialeshoah.it |  |
| Fondazione Marconi | www.fondazionemarconi.org/en |  |
| Fondazione Arnaldo Pomodoro | www.fondazionearnaldopomodoro.it |  |
| Fondazione Giangiacomo Feltrinelli | fondazionefeltrinelli.it |  |
| Fondazione Adolfo Pini | fondazionepini.it |  |
| Fondazione Mudima | www.mudima.net |  |
| Fondazione Prada | www.fondazioneprada.org |  |
| Fondazione Nicola Trussardi | www.fondazionenicolatrussardi.com/en |  |
| Fondazione Sozzani | fondazionesozzani.org/it |  |
| Fondazione ICA Milano | www.icamilano.it |  |
| Fondazione Luigi Rovati | www.fondazioneluigirovati.org/it |  |
| Fondazione Galleria Milano | www.fondazionegalleriamilano.it |  |
| Fondazione Antonio Mazzotta | www.museionline.info/musei/fondazione-antonio-mazzotta | aggregator link; own site not in list |
| Fondazione Corriere della Sera | www.fondazionecorriere.corriere.it |  |
| Fondazione Pirelli | www.fondazionepirelli.org/it |  |
| Fondazione Forma per la Fotografia | museomilano.org/museo/fondazione-forma-per-la-fotografia | aggregator link; own site not in list |
| Fondazione Franco Albini | www.fondazionefrancoalbini.com |  |
| Fondazione Studio Museo Vico Magistretti | www.vicomagistretti.it/it/homepage |  |
| Fondazione Aem | fondazioneaem.it |  |
| Fondazione Villa Mirabello | fondazionevillamirabello.it |  |
| OPOS | opos.it |  |
| Fondazione Luciana Matalon | www.fondazionematalon.org |  |
| Fondazione Elpis | fondazioneelpis.org |  |
| Archivio Vincenzo Agnetti | www.vincenzoagnetti.com |  |
| Gabinetto dei Disegni del Castello Sforzesco | www.milanocastello.it/gli-archivi-e-le-biblioteche/gabinetto-dei-disegni |  |
| Fondazione Terzoluogo | terzoluogo.org |  |
| PAC Milano | www.pacmilano.it |  |
| Museo della Permanente | www.lapermanente.it/en |  |
| Archivio Storico Civico e Biblioteca Trivulziana | www.milanocastello.it/gli-archivi-e-le-biblioteche/archivio-storico-civico-e-biblioteca-trivulziana |  |
| Fototeca Storica Nazionale Ando Gilardi | archivio.fototeca-gilardi.com/home |  |
| Archivio Piero Bottoni | www.archiviobottoni.polimi.it |  |
| Archivio Aldo Mondino | www.aldomondino.it |  |
| Archivio Bonalumi | www.archiviobonalumi.com |  |
| Fondazione Enrico Castellani | www.fondazioneenricocastellani.it/fondazione/archivio |  |
| Fondazione Lucio Fontana | www.fondazioneluciofontana.it/en |  |
| Fondazione Fausto Melotti | www.fondazionefaustomelotti.org/it/fondazione |  |
| Archivio Storico Ricordi | www.archivioricordi.com/en |  |
| Fondazione Marcello Morandini | www.fondazionemarcellomorandini.com/collezione |  |
| Fondazione Cariplo - MEET Digital Arts Center | www.meetcenter.it/en |  |

**Galleria**

| Name | Site | Note |
|---|---|---|
| 29 Arts In Progress gallery | 29artsinprogress.com |  |
| A arte Invernizzi | aarteinvernizzi.it |  |
| A.MORE | www.a-more.gallery |  |
| ABC–ARTE ONE OF | www.abc-arte.com |  |
| Aa29 Project Room | aa29.it |  |
| Alessandro Albanese via Stoppani | alessandroalbanese.it |  |
| Amy d Arte Spazio | www.amyd.it |  |
| Antonia Jannone | antoniajannone.it |  |
| Antonio Battaglia | galleriaantoniobattaglia.com |  |
| Antonio Colombo | colomboarte.com |  |
| Area 35 Art Gallery | area35artgallery.com |  |
| Area B | areab.org |  |
| ArtNoble | artnoble.it |  |
| Arte Cortina | www.artaround.info/gallerie/arte-cortina/milano/731 | aggregator link; own site not in list |
| BKV Fine Art | bkvfineart.com |  |
| Babs Art Gallery | babsartgallery.it |  |
| Barbara Frigerio | barbarafrigeriogallery.com |  |
| Boccanera | boccaneragallery.com |  |
| Building Gallery | building-gallery.com |  |
| C+N Gallery Canepaneri | www.canepaneri.com/it/index.html |  |
| Ca' di Fra' | cadifra.weebly.com |  |
| Cadogan Gallery | cadogangallery.com |  |
| Candy Snake Gallery | candysnakegallery.com |  |
| Cardi | cardigallery.com |  |
| Carlocinque gallery | carlocinquegallery.com |  |
| Cassina Projects | cassinaprojects.com |  |
| Castiglioni | castiglionifinearts.com |  |
| Christian Stein | galleriachristianstein.it |  |
| Ciaccia Levi | ciaccialevi.com |  |
| Clima | climagallery.com |  |
| Consonni Radziszewski | www.artaround.info/gallerie/consonni-radziszewski/milano/13881 | aggregator link; own site not in list |
| Cortesi gallery | cortesigallery.com |  |
| Dellupi Arte | dellupi.com |  |
| Dep Art | depart.it |  |
| Design gallery Milano | www.designgallerymilano.com |  |
| Eastcontemporary | www.east-contemporary.org |  |
| Eduardo Secci contemporary via Zenale | eduardosecci.com |  |
| Era Gallery | eragallery.it |  |
| FL Gallery (Wizard) | wizardgallery.com |  |
| Fanta–MLN | fanta-mln.it |  |
| Federico Rui | federicorui.com |  |
| Federico Vavassori | federicovavassori.com |  |
| Francesca Minini | francescaminini.it |  |
| Francesco Pantaleone | fpac.it |  |
| Gaburro Boxart | galleriagaburro.com |  |
| Galera San Soda | www.exibart.com/museo-galleria-arte/galera-san-soda | aggregator link; own site not in list |
| Galerie Gregor Staiger | galerie.gregorstaiger.com |  |
| Galleria 10 A.M. Art | 10amart.it |  |
| Galleria Photology | www.photology.com |  |
| Galleria 70 | galleria70.eu |  |
| Galleria Clivio | galleriaclivio.it |  |
| Galleria Conceptual | www.conceptualfinearts.com/cfa/it |  |
| Galleria Fumagalli | galleriafumagalli.com |  |
| Galleria Giampaolo Abbondio | giampaoloabbondio.com |  |
| Galleria Gracis | galleriagracis.com |  |
| Galleria Il Milione | galleriailmilione.it |  |
| Galleria Rubin | galleriarubin.com |  |
| Galleria Six | galleriasix.it |  |
| Galleria Tonelli | galleriatonelli.it |  |
| Galleria d'Arte Frediano Farsetti | galleriafredianofarsetti.it |  |
| Giovanni Bonelli | galleriagiovannibonelli.com |  |
| Giò Marconi | giomarconi.com |  |
| Gluck 50 | www.instagram.com/gluck50_milano | Instagram only |
| Il Mappamondo | ilmappamondo.com |  |
| Ipercubo Nuova sede | ipercubo.eu |  |
| Kaufmann Repetto | kaufmannrepetto.com |  |
| LIS10gallery | lis10gallery.com |  |
| LUPO Gallery | lupo.gallery |  |
| Lattuada Studio | www.lattuadagallery.com/it |  |
| Le Case d'Arte | lecasedarte.com |  |
| Lia Rumma | liarumma.com |  |
| Loom gallery | loomgallery.com |  |
| Lorenzelli Arte | lorenzelliarte.com |  |
| Luca Tommasi Project Room | www.lucatommasi.it |  |
| M77 | m77gallery.com |  |
| MATTA | mattamatta.it |  |
| ML Fine Art – Matteo Lampertico | mlfineart.com |  |
| Maab gallery | maabgallery.com |  |
| Marcorossi artecontemporanea | marcorossiartecontemporanea.net |  |
| Martina Simeti | martinasimeti.com |  |
| Massimo De Carlo | massimodecarlo.com |  |
| Mazzoleni Milano | mazzoleniart.com |  |
| Menhir | menhirarte.com |  |
| Mimmo Scognamiglio | mimmoscognamiglio.com |  |
| Monica De Cardenas | monicadecardenas.com |  |
| Monopoli | galleriamonopoli.com |  |
| Montrasio Arte | montrasioarte.it |  |
| NOVO – Milano | www.artaround.info/gallerie/novo-%E2%80%93-milano/milano/9236 | aggregator link; own site not in list |
| Nashira Gallery | nashiragallery.com |  |
| Ncontemporary | ncontemporary.com |  |
| Nilufar | nilufar.com |  |
| Nowhere gallery | www.artaround.info/gallerie/nowhere-gallery/milano/768 | aggregator link; own site not in list |
| Nuova galleria Morone | nuovagalleriamorone.com |  |
| Officine Saffi | officinesaffi.org |  |
| Officine dell'immagine | officinedellimmagine.com |  |
| Osart gallery | osartgallery.com |  |
| Other Size Gallery | workness.it/en/services/other-size-gallery-art-culture-events | aggregator link; own site not in list |
| Otto Zoo | ottozoo.com |  |
| Patricia Armocida | galleriapatriciaarmocida.com |  |
| Paula Seegy Gallery | paulaseegygallery.com |  |
| Peres Projects | peresprojects.com |  |
| Plain Gallery | www.artaround.info/gallerie/plain-gallery/milano/9688 | aggregator link; own site not in list |
| Poggiali | galleriapoggiali.com |  |
| Primo Marella | primomarellagallery.com |  |
| Progettoarte Elm | progettoarte-elm.com |  |
| Prometeo gallery | prometeogallery.com |  |
| Raffaella Cortese | raffaellacortese.com |  |
| Raffaella De Chirico Via Monte di Pietà | dechiricogalleriadarte.com |  |
| Raucci/Santamaria Studio Project | www.instagram.com/galleriarauccisantamaria | Instagram only |
| Renata Fabbri | renatafabbri.it |  |
| Ribot | ribotgallery.com |  |
| Riccardo Crespi | riccardocrespi.com |  |
| Rita Urso-Artopia | artopiagallery.net |  |
| Robilant+Voena | robilantvoena.com |  |
| Salamon Fine Art | salamonfineart.com |  |
| Scaramouche loves Aline | scaramouchegallery.com |  |
| Schiavo Zoppelli gallery | schiavozoppelli.com |  |
| Secci - Milano via Olmetto | seccigallery.com |  |
| Studio Gariboldi | studiogariboldi.com |  |
| Studio Guastalla Arte Moderna e Contemporanea | guastalla.com |  |
| Studio Visconti | www.artaround.info/gallerie/studio-visconti/milano/780 | aggregator link; own site not in list |
| Studio d'arte Cannaviello | cannaviello.net |  |
| Studiolo Project | studioloproject.com |  |
| Tega | galleriatega.it |  |
| Tempesta gallery | tempestagallery.com/it |  |
| Thaddaeus Ropac | ropac.net |  |
| The Flat - Massimo Carasi | theflatbymassimocarasi.it |  |
| The Lone T | www.artaround.info/gallerie/lone-t/milano/2516 | aggregator link; own site not in list |
| Theca gallery | www.theca.gallery |  |
| Tommaso Calabro | www.tommasocalabro.com |  |
| Tornabuoni Arte | tornabuoniart.com |  |
| Twenty 14 | www.twenty14contemporary.com/projects |  |
| Viasaterna | viasaterna.it |  |
| Vistamare | vistamare.com |  |
| Wunderkammern | www.wunderkammern.art/ita |  |
| Galleria Zero | galleriazero.it |  |
| Pananti Atelier | atelier.pananti.com |  |
| Galleria Rossana Orlandi | www.rossanaorlandi.com |  |
| Galleria Luisa delle piane | www.gallerialuisadellepiane.it |  |
| Galleria Michela Cattai Art + Design | www.michelacattai.it |  |
| Galleria Rossella Colombari | www.galleriarossellacolombari.com |  |
| Dimoregallery | www.dimoregallery.com |  |
| Moiré Gallery | www.moiregallery.com |  |
| Oxilia Gallery | www.oxiliagallery.com |  |
| ATTERRAGE Gallery | www.instagram.com/atterragegallery | Instagram only |

**Centro/spazio indipendente**

| Name | Site | Note |
|---|---|---|
| Viafarini | viafarini.org |  |
| Casa degli artisti | www.casadegliartisti.org |  |
| BASE Milano | base.milano.it/residenze |  |
| Residenza Open Care | opencare.it/it/residenza-per-artisti |  |
| Fabbrica del Vapore | www.fabbricadelvapore.org |  |
| MASADA MILANO centro culturale | www.masadamilano.it |  |
| Assab One | www.assab-one.org |  |
| Careof sede: Fabbrica del Vapore | careof.org |  |
| OPA | www.opaopaopa.it |  |
| FM Centro per l’Arte Contemporanea | www.fmcca.it/en |  |
| ORDET | www.ordet.org |  |
| Zona K Associazione Culturale | www.zonak.it |  |
| Terzo Paesaggio - Padiglione Chiaravalle | terzopaesaggio.org |  |
| Mare Culturale Urbano | maremilano.org |  |
| Cascina Cuccagna | www.cuccagna.org |  |
| Pantera Studio | www.panterastudio.it |  |
| Aedicola Lambrate | www.instagram.com/aedicola_lambrate | Instagram only |
| Fucine Vulcano | www.fucinevulcano.org |  |
| Fondazione CASVA | www.fondazioneamicidelcasva.it |  |
| Raccolta delle Stampe Achille Bertarelli | www.milanocastello.it/gli-archivi-e-le-biblioteche/raccolta-delle-stampe-achille-bertarelli |  |
| Stecca3 | www.lastecca.org |  |
| MARS Milan Artist Run Space | luoghidelcontemporaneo.cultura.gov.it/esplora/mars-milan-artist-run-space | aggregator link; own site not in list |
| FuturDome | www.futurdome.org |  |
| Spazio Cabinet | www.spaziocabinet.com |  |
| CURRENT | www.currentproject.it/about.html |  |
| Pelagica | www.pelagica.org |  |
| Spazio Nour | www.spazionour.com |  |
| Spazio Serra | www.spazioserra.org |  |
| Settantaventidue | www.settantaventidue.net |  |
| Spazio Maiocchi | www.spaziomaiocchi.com |  |
