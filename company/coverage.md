# Coverage: top 40 Milan venues (T4)

Refreshed 2026-12-02 by data-editor (unattended run, no secrets).

## How to read this

- **Venue list.** The repo has no visitor data, so the 40 are a judgment list (major museums, foundations, galleries), not ranked by visits. The CEO or growth should confirm it. Rows are ordered by importance as judged, with the 8 candidates absent from ArtBeat's venue list last.
- **In ArtBeat** = current shows from `GET /api/cities/milan/exhibitions` on 2026-12-02 (82 shows), as total (temporary + permanent). Permanent-collection entries are not coverage (see R17).
- **On site** = shows on the venue's own current-exhibitions page. **Not reachable this run**: the agent egress proxy returns 403 for every venue site tried (triennale.org, palazzorealemilano.it, fondazioneprada.org, mudec.it, hangarbicocca.org, pinacotecabrera.org, gallerieditalia.com and 13 more) and for arte.it. Nothing is guessed, so every gap is "unknown".
- **Source.** The public API does not expose `sourceName`, so per-venue source is not reachable. `server/scripts/sources.ts` has arte.it (aggregator, carries almost all coverage) and a single-venue Triennale adapter. MUDEC and Fondazione Prada block our crawler (ROADMAP R7, PR #16).
- **Venue website.** The API returns `website: null` for all 55 venues, so no site URL is stored for any venue.

## Table

| # | Venue | On site | In ArtBeat (total / temporary) | Gap | Source / health |
|---|---|---|---|---|---|
| 1 | Palazzo Reale | not reachable | 4 / 4 | unknown | arte.it presumed; not reachable |
| 2 | Triennale Milano | not reachable | 6 / 5 | unknown | arte.it presumed; not reachable |
| 3 | Pinacoteca di Brera | not reachable | 3 / 2 | unknown | arte.it presumed; not reachable |
| 4 | Fondazione Prada | not reachable | 3 / 2 | unknown | arte.it presumed; not reachable |
| 5 | Pirelli HangarBicocca | not reachable | 3 / 2 | unknown | arte.it presumed; not reachable |
| 6 | Gallerie d'Italia | not reachable | 3 / 3 | unknown | arte.it presumed; not reachable |
| 7 | MUDEC – Museo delle Culture | not reachable | 3 / 2 | unknown | arte.it presumed; not reachable |
| 8 | Museo del Novecento | not reachable | 2 / 1 | unknown | arte.it presumed; not reachable |
| 9 | Castello Sforzesco | not reachable | 2 / 1 | unknown | arte.it presumed; not reachable |
| 10 | Museo Poldi Pezzoli | not reachable | 2 / 1 | unknown | arte.it presumed; not reachable |
| 11 | GAM – Galleria d'Arte Moderna | not reachable | 2 / 1 | unknown | arte.it presumed; not reachable |
| 12 | PAC – Padiglione d'Arte Contemporanea | not reachable | 1 / 1 | unknown | arte.it presumed; not reachable |
| 13 | Museo Diocesano Carlo Maria Martini | not reachable | 3 / 2 | unknown | arte.it presumed; not reachable |
| 14 | Museo Nazionale Scienza e Tecnologia | not reachable | 1 / 0 | unknown | arte.it presumed; not reachable |
| 15 | Palazzo Citterio | not reachable | 5 / 4 | unknown | arte.it presumed; not reachable |
| 16 | Fabbrica del Vapore | not reachable | 4 / 4 | unknown | arte.it presumed; not reachable |
| 17 | Museo del Duomo di Milano | not reachable | 1 / 1 | unknown | arte.it presumed; not reachable |
| 18 | Villa Necchi Campiglio | not reachable | 1 / 0 | unknown | arte.it presumed; not reachable |
| 19 | Museo Bagatti Valsecchi | not reachable | 2 / 1 | unknown | arte.it presumed; not reachable |
| 20 | ADI Design Museum | not reachable | 1 / 0 | unknown | arte.it presumed; not reachable |
| 21 | Armani/Silos | not reachable | 1 / 1 | unknown | arte.it presumed; not reachable |
| 22 | Fondazione Arnaldo Pomodoro | not reachable | 1 / 1 | unknown | arte.it presumed; not reachable |
| 23 | BASE Milano | not reachable | 1 / 1 | unknown | arte.it presumed; not reachable |
| 24 | Galleria San Fedele | not reachable | 1 / 1 | unknown | arte.it presumed; not reachable |
| 25 | Leica Galerie Milano | not reachable | 1 / 1 | unknown | arte.it presumed; not reachable |
| 26 | MIC - Museo Interattivo del Cinema | not reachable | 1 / 1 | unknown | arte.it presumed; not reachable |
| 27 | Museo della Permanente | not reachable | 1 / 1 | unknown | arte.it presumed; not reachable |
| 28 | Acquario Civico I Museo di Storia Naturale | not reachable | 1 / 1 | unknown | arte.it presumed; not reachable |
| 29 | Museo Nazionale di Fotografia | not reachable | 1 / 1 | unknown | arte.it presumed; not reachable |
| 30 | Biblioteca Nazionale Braidense | not reachable | 2 / 2 | unknown | arte.it presumed; not reachable |
| 31 | Rotonda della Besana | not reachable | 0 (venue is in ArtBeat, no current show) | unknown | not reachable |
| 32 | GióMARCONI | not reachable | 0 (venue is in ArtBeat, no current show) | unknown | not reachable |
| 33 | Pinacoteca Ambrosiana | not reachable | not in ArtBeat venue list | possible gap, unverified | none known |
| 34 | Fondazione Giangiacomo Feltrinelli | not reachable | not in ArtBeat venue list | possible gap, unverified | none known |
| 35 | Fondazione Stelline | not reachable | not in ArtBeat venue list | possible gap, unverified | none known |
| 36 | Cenacolo Vinciano (Santa Maria delle Grazie) | not reachable | not in ArtBeat venue list | possible gap, unverified | none known |
| 37 | Museo Teatrale alla Scala | not reachable | not in ArtBeat venue list | possible gap, unverified | none known |
| 38 | Museo Archeologico di Milano | not reachable | not in ArtBeat venue list | possible gap, unverified | none known |
| 39 | Museo Astronomico di Brera | not reachable | not in ArtBeat venue list | possible gap, unverified | none known |
| 40 | Fondazione ICA Milano | not reachable | not in ArtBeat venue list | possible gap, unverified | none known |

## T4 baseline

- **T4 coverage of sampled venues: not measurable this run.** 0 of 40 venues could be compared with their own site, so no percentage is stated. Re-run from a session with open egress.
- Context only, not coverage: 27 of the 40 listed venues have at least one temporary show in ArtBeat. 2 listed venues are in ArtBeat with no current show (Rotonda della Besana, GióMARCONI) and 8 candidates are absent from the venue list.
- Venues in the API with zero current shows (6): Cinema Anteo, Deodato Arte, Galleria Crédit Agricole, GióMARCONI, Gruppo Gattinoni, Rotonda della Besana.
- R11 unverified gaps: Gallerie d'Italia (3 shows) and PAC (1) are present. Feltrinelli, Ambrosiana and Stelline are absent from the venue list: probable gap, unverified.
- robots.txt and terms per site: not checked (unreachable). Flag to `legal-privacy` before any new adapter.
