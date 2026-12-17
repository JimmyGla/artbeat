# Master list tracking

Owner: `product-manager`. Source: [`luoghi.md`](luoghi.md), "the master list",
kept verbatim. CEO decision 2026-12-04 (see `DECISIONS.md`): **every place on
the master list ends up in ArtBeat.** This file is the proof that nothing is
silently dropped: every line of the master list has one row here, with a
status, and the task that closes it.

Checked 2026-12-04 against the production API
(`/api/cities/milan/venues`, 59 venues) and the code on `main`. Compared by name
again on 2026-12-17 (62 venues): Ambrosiana and Stecca3 have gone live since.

## Status key

| Status | Meaning |
|---|---|
| `in ArtBeat` | a venue record with this name or address exists on the live API today. If it has no current show it is in the Venues tab but has **no map pin**, because pins come from shows (fixed by R25) |
| `planned` | not in ArtBeat yet; the Task column says which roadmap task adds it |
| `blocked` | cannot be added until a decision or a source exists (reason in Note) |
| `duplicate` | the same place is listed twice in the master list; merged into the row named in Note. Not dropped: it gets the same record |

Kinds are `VenueKind` values. `PUBLIC_ART` and `ARCHITECTURE` do not exist yet
(added by R20). `EVENT` rows are dated fairs and prizes, not places (R28, R29).

**Waves.** Wave 1 (R21, R22, R23: Musei, Case Museo, Fondazioni, Centri)
reuses today's kinds and the existing Venues tab, so it goes live first. Wave 2 (R26a-c, R27a-d: galleries, churches,
architecture, public and street art, shops) goes live only after R25 gives
the client a places layer and a group filter, so ~270 extra places cannot
bury the shows. The seeder holds wave 2 back (R21).

**Names.** Names are cleaned (tracking parameters and aggregator links
removed, typos fixed: Rossana Orlandi, Spazio Cabinet, Terzo Paesaggio,
Tony Cragg; the unnamed `atelier.pananti.com` line is "Pananti Atelier",
and the unnamed MIA line is the MIA Photo Fair). The list gives websites but
**no addresses**: each data task finds the address on the place's own site
and records it. No address means the row stays `planned` and the place is
never guessed onto the map.

**Not in the master list's own sections but already in ArtBeat** (so no
row): Armani/Silos, Casa Museo Spazio Tadini, Acquario Civico, Biblioteca
Braidense, MIC, Museo Scienza e Tecnologia, Osservatorio Prada and about 20
other venues scraped from listings. They stay.

## Totals (2026-12-17)

| Section | Rows in list | Unique places | In ArtBeat | Planned | Blocked | Duplicates merged |
|---|---|---|---|---|---|---|
| Musei | 30 | 28 | 16 | 12 | 0 | 2 |
| Case Museo | 9 | 7 | 3 | 4 | 0 | 2 |
| Fondazioni e archivi | 42 | 40 | 6 | 34 | 0 | 2 |
| Gallerie | 145 | 145 | 6 | 139 | 0 | 0 |
| Centri culturali e spazi indipendenti | 29 | 29 | 4 | 25 | 0 | 0 |
| Chiese con arte | 46 | 46 | 2 | 44 | 0 | 0 |
| Fiere e Premi | 15 | 14 | 0 | 14 | 0 | 1 |
| Architetture | 38 | 35 | 2 | 33 | 0 | 3 |
| Arte in città | 22 | 22 | 0 | 21 | 1 | 0 |
| Street Art | 7 | 7 | 0 | 7 | 0 | 0 |
| Negozi con opere d’arte | 4 | 4 | 0 | 4 | 0 | 0 |
| **Total** | **387** | **377** | **39** | **337** | **1** | **10** |

Of the `planned` rows, the fairs and prizes (14 unique) are dated events, not
places. Places only: see the per-section tables.

## Rows

### Musei

| ID | Place | Kind | Status | Task | Note |
|---|---|---|---|---|---|
| ML-001 | Museo del Novecento | MUSEUM | in ArtBeat | - | live as "Museo del Novecento" |
| ML-002 | Pinacoteca Ambrosiana | MUSEUM | in ArtBeat | - | live as "Pinacoteca Ambrosiana" (R7b, seen 17 Dec) |
| ML-003 | Pinacoteca di Brera | MUSEUM | in ArtBeat | - | live as "Pinacoteca di Brera" |
| ML-004 | Palazzo Reale | MUSEUM | in ArtBeat | - | live as "Palazzo Reale" |
| ML-005 | Museo civico Archeologico | MUSEUM | planned | R21 |  |
| ML-006 | Museo Teatrale alla Scala | MUSEUM | planned | R21 |  |
| ML-007 | Casa Museo Boschi di Stefano | MUSEUM | planned | R21 |  |
| ML-008 | MUDEC | MUSEUM | in ArtBeat | - | live as "MUDEC – Museo delle Culture" |
| ML-009 | Museo Diocesano | MUSEUM | in ArtBeat | - | live as "Museo Diocesano Carlo Maria Martini" |
| ML-010 | Museo Bagatti Valsecchi | MUSEUM | in ArtBeat | - | live as "Museo Bagatti Valsecchi" |
| ML-011 | Museo del Duomo di Milano | MUSEUM | in ArtBeat | - | live as "Museo del Duomo di Milano" |
| ML-012 | Museo del Risorgimento | MUSEUM | planned | R21 |  |
| ML-013 | Palazzo Morando | MUSEUM | planned | R21 |  |
| ML-014 | GAM - Galleria d’Arte Moderna | MUSEUM | in ArtBeat | - | live as "GAM – Galleria d'Arte Moderna" |
| ML-015 | Triennale Milano | MUSEUM | in ArtBeat | - | live as "Triennale Milano" |
| ML-016 | Pinacoteca Castello Sforzesco | MUSEUM | in ArtBeat | - | shares the "Castello Sforzesco" venue today (same address); own record via R21 |
| ML-017 | Museo d’Arte e Scienza | MUSEUM | planned | R21 |  |
| ML-018 | Pirelli HangarBicocca | MUSEUM | in ArtBeat | - | live as "Pirelli HangarBicocca" |
| ML-019 | Museo d’Arte Antica - Castello Sforzesco | MUSEUM | in ArtBeat | - | shares the "Castello Sforzesco" venue today (same address); own record via R21 |
| ML-020 | Museo Popoli e Culture | MUSEUM | planned | R21 |  |
| ML-021 | Gallerie d’Italia | MUSEUM | in ArtBeat | - | live as "Gallerie d'Italia" |
| ML-022 | Museo Martinitt e Stelline | MUSEUM | planned | R21 |  |
| ML-023 | Museo Archeologico | MUSEUM | duplicate | - | merged into ML-005 (Museo civico Archeologico) |
| ML-024 | ADI Design Museum | MUSEUM | in ArtBeat | - | live as "ADI Design Museum" |
| ML-025 | Museo teatrale alla Scala | MUSEUM | duplicate | - | merged into ML-006 (Museo Teatrale alla Scala) |
| ML-026 | Museo del Cenacolo Vinciano | MUSEUM | planned | R21 |  |
| ML-027 | Museo Nazionale di Fotografia Contemporanea | MUSEUM | in ArtBeat | - | live as "Museo Nazionale di Fotografia"; Cinisello Balsamo, outside the comune |
| ML-028 | Museo Francesco Messina (ex Chiesa di San Sisto al Carrobbio) | MUSEUM | planned | R21 |  |
| ML-029 | Mediateca Santa Teresa | OTHER | planned | R21 |  |
| ML-030 | Istituto Svizzero | OTHER | planned | R21 |  |

### Case Museo

| ID | Place | Kind | Status | Task | Note |
|---|---|---|---|---|---|
| ML-031 | Villa Necchi Campiglio | HOUSE_MUSEUM | in ArtBeat | - | live as "Villa Necchi Campiglio" |
| ML-032 | Casa Museo del Manzoni | HOUSE_MUSEUM | planned | R21 |  |
| ML-033 | Museo Poldi Pezzoli | HOUSE_MUSEUM | in ArtBeat | - | live as "Museo Poldi Pezzoli" |
| ML-034 | Casa Boschi di Stefano | HOUSE_MUSEUM | duplicate | - | merged into ML-007 (Casa Museo Boschi di Stefano) |
| ML-035 | Museo Mangini Bonomi | HOUSE_MUSEUM | planned | R21 |  |
| ML-036 | Casa Manzoni | HOUSE_MUSEUM | duplicate | - | merged into ML-032 (Casa Museo del Manzoni) |
| ML-037 | Casa Spazio Alda Merini | HOUSE_MUSEUM | planned | R21 |  |
| ML-038 | Studio Museo Achille Castiglioni | HOUSE_MUSEUM | planned | R21 |  |
| ML-039 | Casa Gregotti | HOUSE_MUSEUM | in ArtBeat | - | live as "Casa Gregotti Modern and Contemporary Art" |

### Fondazioni e archivi

| ID | Place | Kind | Status | Task | Note |
|---|---|---|---|---|---|
| ML-040 | Fondazione Stelline | FOUNDATION | planned | R22 |  |
| ML-041 | Fondazione memoriale della Shoa | FOUNDATION | planned | R22 |  |
| ML-042 | Fondazione Marconi | FOUNDATION | planned | R22 |  |
| ML-043 | Fondazione Arnaldo Pomodoro | FOUNDATION | in ArtBeat | - | live as "Fondazione Arnaldo Pomodoro" |
| ML-044 | Fondazione Giangiacomo Feltrinelli | FOUNDATION | planned | R22 |  |
| ML-045 | Fondazione Adolfo Pini | FOUNDATION | planned | R22 |  |
| ML-046 | Fondazione Mudima | FOUNDATION | planned | R22 |  |
| ML-047 | Fondazione Achille Castiglioni | FOUNDATION | duplicate | - | merged into ML-038 (Studio Museo Achille Castiglioni) |
| ML-048 | Fondazione Prada | FOUNDATION | in ArtBeat | - | live as "Fondazione Prada" |
| ML-049 | Fondazione Nicola Trussardi | FOUNDATION | planned | R22 |  |
| ML-050 | Fondazione Sozzani | FOUNDATION | planned | R22 |  |
| ML-051 | Fondazione ICA Milano | FOUNDATION | planned | R22 |  |
| ML-052 | Fondazione Luigi Rovati | FOUNDATION | planned | R22 |  |
| ML-053 | Fondazione Galleria Milano | FOUNDATION | planned | R22 |  |
| ML-054 | Fondazione Antonio Mazzotta | FOUNDATION | planned | R22 |  |
| ML-055 | Fondazione Corriere della Sera | FOUNDATION | planned | R22 |  |
| ML-056 | Fondazione Pirelli | FOUNDATION | planned | R22 |  |
| ML-057 | Triennale Milano | FOUNDATION | duplicate | - | merged into ML-015 (Triennale Milano) |
| ML-058 | Fondazione Forma per la Fotografia | FOUNDATION | planned | R22 |  |
| ML-059 | Fondazione Franco Albini | FOUNDATION | planned | R22 |  |
| ML-060 | Fondazione Studio Museo Vico Magistretti | FOUNDATION | planned | R22 |  |
| ML-061 | Fondazione Aem | FOUNDATION | planned | R22 |  |
| ML-062 | Fondazione Villa Mirabello | FOUNDATION | planned | R22 |  |
| ML-063 | OPOS | FOUNDATION | planned | R22 |  |
| ML-064 | Fondazione Luciana Matalon | FOUNDATION | in ArtBeat | - | live as "Fondazione Luciana Matalon" |
| ML-065 | Fondazione Elpis | FOUNDATION | planned | R22 |  |
| ML-066 | Archivio Vincenzo Agnetti | FOUNDATION | planned | R22 |  |
| ML-067 | Gabinetto dei Disegni del Castello Sforzesco | FOUNDATION | in ArtBeat | - | shares the "Castello Sforzesco" venue today (same address); own record via R22 |
| ML-068 | Fondazione Terzoluogo | FOUNDATION | planned | R22 |  |
| ML-069 | PAC Milano | MUSEUM | in ArtBeat | - | live as "PAC – Padiglione d'Arte Contemporanea" |
| ML-070 | Museo della Permanente | MUSEUM | in ArtBeat | - | live as "Museo della Permanente" |
| ML-071 | Archivio Storico Civico e Biblioteca Trivulziana | FOUNDATION | planned | R22 |  |
| ML-072 | Fototeca Storica Nazionale Ando Gilardi | FOUNDATION | planned | R22 |  |
| ML-073 | Archivio Piero Bottoni | FOUNDATION | planned | R22 |  |
| ML-074 | Archivio Aldo Mondino | FOUNDATION | planned | R22 |  |
| ML-075 | Archivio Bonalumi | FOUNDATION | planned | R22 |  |
| ML-076 | Fondazione Enrico Castellani | FOUNDATION | planned | R22 |  |
| ML-077 | Fondazione Lucio Fontana | FOUNDATION | planned | R22 |  |
| ML-078 | Fondazione Fausto Melotti | FOUNDATION | planned | R22 |  |
| ML-079 | Archivio Storico Ricordi | FOUNDATION | planned | R22 |  |
| ML-080 | Fondazione Marcello Morandini | FOUNDATION | planned | R22 |  |
| ML-081 | Fondazione Cariplo - MEET Digital Arts Center | FOUNDATION | planned | R22 |  |

### Gallerie

| ID | Place | Kind | Status | Task | Note |
|---|---|---|---|---|---|
| ML-082 | 29 Arts In Progress gallery | GALLERY | planned | R26a |  |
| ML-083 | A arte Invernizzi | GALLERY | planned | R26a |  |
| ML-084 | A.MORE a-more.gallery | GALLERY | planned | R26a |  |
| ML-085 | ABC–ARTE  ONE OF | GALLERY | planned | R26a |  |
| ML-086 | Aa29 Project Room | GALLERY | planned | R26a |  |
| ML-087 | Alessandro Albanese (via Stoppani) | GALLERY | planned | R26a |  |
| ML-088 | Amy d Arte Spazio | GALLERY | planned | R26a |  |
| ML-089 | Antonia Jannone | GALLERY | planned | R26a |  |
| ML-090 | Antonio Battaglia | GALLERY | planned | R26a |  |
| ML-091 | Antonio Colombo | GALLERY | planned | R26a |  |
| ML-092 | Area 35 Art Gallery | GALLERY | planned | R26a |  |
| ML-093 | Area B | GALLERY | in ArtBeat | - | live as "galleria AreaB" |
| ML-094 | ArtNoble | GALLERY | planned | R26a |  |
| ML-095 | Arte Cortina | GALLERY | planned | R26a |  |
| ML-096 | BKV Fine Art | GALLERY | in ArtBeat | - | live as "BKV Fine Art" |
| ML-097 | Babs Art Gallery | GALLERY | planned | R26a |  |
| ML-098 | Barbara Frigerio | GALLERY | planned | R26a |  |
| ML-099 | Boccanera | GALLERY | planned | R26a |  |
| ML-100 | Building Gallery | GALLERY | in ArtBeat | - | live as "Building Gallery" |
| ML-101 | C+N Gallery Canepaneri | GALLERY | planned | R26a |  |
| ML-102 | Ca' di Fra' | GALLERY | planned | R26a |  |
| ML-103 | Cadogan Gallery | GALLERY | planned | R26a |  |
| ML-104 | Candy Snake Gallery | GALLERY | planned | R26a |  |
| ML-105 | Cardi | GALLERY | planned | R26a |  |
| ML-106 | Carlocinque gallery | GALLERY | planned | R26a |  |
| ML-107 | Cassina Projects | GALLERY | planned | R26a |  |
| ML-108 | Castiglioni | GALLERY | planned | R26a |  |
| ML-109 | Christian Stein | GALLERY | planned | R26a |  |
| ML-110 | Ciaccia Levi | GALLERY | planned | R26a |  |
| ML-111 | Clima | GALLERY | planned | R26a |  |
| ML-112 | Consonni Radziszewski | GALLERY | planned | R26a |  |
| ML-113 | Cortesi gallery | GALLERY | planned | R26a |  |
| ML-114 | Dellupi Arte | GALLERY | planned | R26a |  |
| ML-115 | Dep Art | GALLERY | planned | R26a |  |
| ML-116 | Design gallery Milano | GALLERY | planned | R26a |  |
| ML-117 | Eastcontemporary | GALLERY | planned | R26a |  |
| ML-118 | Eduardo Secci contemporary (via Zenale) | GALLERY | planned | R26a |  |
| ML-119 | Era Gallery | GALLERY | planned | R26a |  |
| ML-120 | FL GALLERY | WIZARD | GALLERY | planned | R26a |  |
| ML-121 | Fanta–MLN | GALLERY | planned | R26a |  |
| ML-122 | Federico Rui | GALLERY | planned | R26a |  |
| ML-123 | Federico Vavassori | GALLERY | planned | R26a |  |
| ML-124 | Francesca Minini | GALLERY | planned | R26a |  |
| ML-125 | Francesco Pantaleone | GALLERY | planned | R26a |  |
| ML-126 | Gaburro Boxart | GALLERY | planned | R26a |  |
| ML-127 | Galera San Soda | GALLERY | planned | R26a |  |
| ML-128 | Galerie Gregor Staiger | GALLERY | planned | R26a |  |
| ML-129 | Galleria 10 A.M. Art | GALLERY | planned | R26a |  |
| ML-130 | Galleria Photology | GALLERY | planned | R26b |  |
| ML-131 | Galleria 70 | GALLERY | planned | R26b |  |
| ML-132 | Galleria Clivio | GALLERY | planned | R26b |  |
| ML-133 | Galleria Conceptual | GALLERY | planned | R26b |  |
| ML-134 | Galleria Fumagalli | GALLERY | planned | R26b |  |
| ML-135 | Galleria Giampaolo Abbondio | GALLERY | planned | R26b |  |
| ML-136 | Galleria Gracis | GALLERY | planned | R26b |  |
| ML-137 | Galleria Il Milione | GALLERY | planned | R26b |  |
| ML-138 | Galleria Rubin | GALLERY | planned | R26b |  |
| ML-139 | Galleria Six | GALLERY | planned | R26b |  |
| ML-140 | Galleria Tonelli | GALLERY | planned | R26b |  |
| ML-141 | Galleria d'Arte Frediano Farsetti | GALLERY | planned | R26b |  |
| ML-142 | Giovanni Bonelli | GALLERY | planned | R26b |  |
| ML-143 | Giò Marconi | GALLERY | in ArtBeat | - | live as "GióMARCONI"; venue only, no current show so no map pin |
| ML-144 | Gluck 50 | GALLERY | planned | R26b |  |
| ML-145 | Il Mappamondo | GALLERY | planned | R26b |  |
| ML-146 | Ipercubo (Nuova sede) | GALLERY | planned | R26b |  |
| ML-147 | Kaufmann Repetto | GALLERY | planned | R26b |  |
| ML-148 | LIS10gallery | GALLERY | planned | R26b |  |
| ML-149 | LUPO Gallery | GALLERY | planned | R26b |  |
| ML-150 | Lattuada Studio | GALLERY | planned | R26b |  |
| ML-151 | Le Case d'Arte | GALLERY | planned | R26b |  |
| ML-152 | Lia Rumma | GALLERY | planned | R26b |  |
| ML-153 | Loom gallery | GALLERY | planned | R26b |  |
| ML-154 | Lorenzelli Arte | GALLERY | planned | R26b |  |
| ML-155 | Luca Tommasi Project Room | GALLERY | planned | R26b |  |
| ML-156 | M77 | GALLERY | in ArtBeat | - | live as "Galleria M77" |
| ML-157 | MATTA | GALLERY | planned | R26b |  |
| ML-158 | ML Fine Art – Matteo Lampertico | GALLERY | planned | R26b |  |
| ML-159 | Maab gallery | GALLERY | planned | R26b |  |
| ML-160 | Marcorossi artecontemporanea | GALLERY | planned | R26b |  |
| ML-161 | Martina Simeti | GALLERY | planned | R26b |  |
| ML-162 | Massimo De Carlo | GALLERY | planned | R26b |  |
| ML-163 | Mazzoleni (Milano) | GALLERY | planned | R26b |  |
| ML-164 | Menhir | GALLERY | planned | R26b |  |
| ML-165 | Mimmo Scognamiglio | GALLERY | planned | R26b |  |
| ML-166 | Monica De Cardenas | GALLERY | planned | R26b |  |
| ML-167 | Monopoli | GALLERY | planned | R26b |  |
| ML-168 | Montrasio Arte | GALLERY | planned | R26b |  |
| ML-169 | NOVO – Milano | GALLERY | planned | R26b |  |
| ML-170 | Nashira Gallery | GALLERY | planned | R26b |  |
| ML-171 | Ncontemporary | GALLERY | planned | R26b |  |
| ML-172 | Nilufar | GALLERY | planned | R26b |  |
| ML-173 | Nowhere gallery | GALLERY | planned | R26b |  |
| ML-174 | Nuova galleria Morone | GALLERY | planned | R26b |  |
| ML-175 | Officine Saffi | GALLERY | planned | R26b |  |
| ML-176 | Officine dell'immagine | GALLERY | planned | R26b |  |
| ML-177 | Osart gallery | GALLERY | planned | R26b |  |
| ML-178 | Other Size Gallery | GALLERY | planned | R26c |  |
| ML-179 | Otto Zoo | GALLERY | planned | R26c |  |
| ML-180 | Patricia Armocida | GALLERY | planned | R26c |  |
| ML-181 | Paula Seegy Gallery | GALLERY | planned | R26c |  |
| ML-182 | Peres Projects | GALLERY | planned | R26c |  |
| ML-183 | Plain Gallery | GALLERY | planned | R26c |  |
| ML-184 | Poggiali | GALLERY | planned | R26c |  |
| ML-185 | Primo Marella | GALLERY | planned | R26c |  |
| ML-186 | Progettoarte Elm | GALLERY | planned | R26c |  |
| ML-187 | Prometeo gallery | GALLERY | planned | R26c |  |
| ML-188 | Raffaella Cortese | GALLERY | planned | R26c |  |
| ML-189 | Raffaella De Chirico (Via Monte di Pietà) | GALLERY | planned | R26c |  |
| ML-190 | Raucci/Santamaria Studio Project | GALLERY | planned | R26c |  |
| ML-191 | Renata Fabbri | GALLERY | planned | R26c |  |
| ML-192 | Ribot | GALLERY | planned | R26c |  |
| ML-193 | Riccardo Crespi | GALLERY | planned | R26c |  |
| ML-194 | Rita Urso-Artopia | GALLERY | planned | R26c |  |
| ML-195 | Robilant+Voena | GALLERY | planned | R26c |  |
| ML-196 | Salamon Fine Art | GALLERY | planned | R26c |  |
| ML-197 | Scaramouche loves Aline | GALLERY | planned | R26c |  |
| ML-198 | Schiavo Zoppelli gallery | GALLERY | planned | R26c |  |
| ML-199 | Secci - Milano (via Olmetto) | GALLERY | planned | R26c |  |
| ML-200 | Studio Gariboldi | GALLERY | planned | R26c |  |
| ML-201 | Studio Guastalla Arte Moderna e Contemporanea | GALLERY | planned | R26c |  |
| ML-202 | Studio Visconti | GALLERY | planned | R26c |  |
| ML-203 | Studio d'arte Cannaviello | GALLERY | planned | R26c |  |
| ML-204 | Studiolo Project | GALLERY | planned | R26c |  |
| ML-205 | Tega | GALLERY | planned | R26c |  |
| ML-206 | Tempesta gallery | GALLERY | planned | R26c |  |
| ML-207 | Thaddaeus Ropac | GALLERY | planned | R26c |  |
| ML-208 | The Flat - Massimo Carasi | GALLERY | planned | R26c |  |
| ML-209 | The Lone T | GALLERY | planned | R26c |  |
| ML-210 | Theca gallery | GALLERY | planned | R26c |  |
| ML-211 | Tommaso Calabro | GALLERY | planned | R26c |  |
| ML-212 | Tornabuoni Arte | GALLERY | in ArtBeat | - | live as "Tornabuoni Arte Milano" |
| ML-213 | Twenty 14 | GALLERY | planned | R26c |  |
| ML-214 | Viasaterna | GALLERY | planned | R26c |  |
| ML-215 | Vistamare | GALLERY | planned | R26c |  |
| ML-216 | Wunderkammern | GALLERY | planned | R26c |  |
| ML-217 | Galleria Zero | GALLERY | planned | R26c |  |
| ML-218 | Pananti Atelier | GALLERY | planned | R26c |  |
| ML-219 | Galleria Rossana Orlandi | GALLERY | planned | R26c |  |
| ML-220 | Galleria Luisa delle piane | GALLERY | planned | R26c |  |
| ML-221 | Galleria Michela Cattai Art + Design | GALLERY | planned | R26c |  |
| ML-222 | Galleria Rossella Colombari | GALLERY | planned | R26c |  |
| ML-223 | Dimoregallery | GALLERY | planned | R26c |  |
| ML-224 | Moiré Gallery | GALLERY | planned | R26c |  |
| ML-225 | Oxilia Gallery | GALLERY | planned | R26c |  |
| ML-226 | ATTERRAGE Gallery | GALLERY | planned | R26c |  |

### Centri culturali e spazi indipendenti

| ID | Place | Kind | Status | Task | Note |
|---|---|---|---|---|---|
| ML-227 | Viafarini | ARTIST_RESIDENCY | planned | R23 |  |
| ML-228 | Casa degli artisti | ARTIST_RESIDENCY | planned | R23 |  |
| ML-229 | BASE Milano | OTHER | in ArtBeat | - | live as "BASE Milano"; venue only, no current show so no map pin |
| ML-230 | Residenza Open Care | ARTIST_RESIDENCY | planned | R23 |  |
| ML-231 | Fabbrica del Vapore | OTHER | in ArtBeat | - | live as "Fabbrica del Vapore" |
| ML-232 | MASADA MILANO centro culturale | OTHER | planned | R23 |  |
| ML-233 | Assab One | OTHER | planned | R23 |  |
| ML-234 | Careof (sede: Fabbrica del Vapore) | OTHER | in ArtBeat | - | shares the "Fabbrica del Vapore" venue today (same address); own record via R23 |
| ML-235 | OPA | OTHER | planned | R23 |  |
| ML-236 | FM Centro per l’Arte Contemporanea | OTHER | planned | R23 |  |
| ML-237 | ORDET | OTHER | planned | R23 |  |
| ML-238 | Zona K Associazione Culturale | OTHER | planned | R23 |  |
| ML-239 | Terzo Paesaggio - Padiglione Chiaravalle | OTHER | planned | R23 |  |
| ML-240 | Mare Culturale Urbano | OTHER | planned | R23 |  |
| ML-241 | Cascina Cuccagna | OTHER | planned | R23 |  |
| ML-242 | Aedicola Lambrate | OTHER | planned | R23 |  |
| ML-243 | Fucine Vulcano | OTHER | planned | R23 |  |
| ML-244 | Fondazione CASVA | OTHER | planned | R23 |  |
| ML-245 | Raccolta delle Stampe Achille Bertarelli | OTHER | planned | R23 |  |
| ML-246 | Stecca3 | OTHER | in ArtBeat | - | live as "Stecca3" (seen 17 Dec) |
| ML-247 | MARS Milan Artist Run Space | OTHER | planned | R23 |  |
| ML-248 | FuturDome | OTHER | planned | R23 |  |
| ML-249 | Spazio Cabinet | OTHER | planned | R23 |  |
| ML-250 | CURRENT | OTHER | planned | R23 |  |
| ML-251 | Pelagica | OTHER | planned | R23 |  |
| ML-252 | Spazio Nour | OTHER | planned | R23 |  |
| ML-253 | Spazio Serra | OTHER | planned | R23 |  |
| ML-254 | Settantaventidue | OTHER | planned | R23 |  |
| ML-255 | Spazio Maiocchi | OTHER | planned | R23 |  |

### Chiese con arte (le ultime 10 righe sono architetture moderne)

| ID | Place | Kind | Status | Task | Note |
|---|---|---|---|---|---|
| ML-256 | Duomo di Milano | CHURCH | planned | R27a |  |
| ML-257 | Chiesa di San Maurizio al Monastero Maggiore | CHURCH | planned | R27a |  |
| ML-258 | Chiesa di Santa Maria delle Grazie (Cenacolo Vinciano) | CHURCH | planned | R27a |  |
| ML-259 | Chiesa di San Fedele | CHURCH | planned | R27a |  |
| ML-260 | Sant’Eustorgio | CHURCH | planned | R27a |  |
| ML-261 | Sant’Ambrogio | CHURCH | in ArtBeat | - | live as "Basilica di Sant’Ambrogio"; venue only, no current show so no map pin |
| ML-262 | Santa Maria della Passione | CHURCH | planned | R27a |  |
| ML-263 | Santa Maria presso San Satiro | CHURCH | planned | R27a |  |
| ML-264 | San Pietro in Gessate | CHURCH | planned | R27a |  |
| ML-265 | San Marco | CHURCH | planned | R27a |  |
| ML-266 | San Lorenzo Maggiore | CHURCH | planned | R27a |  |
| ML-267 | Sant’Alessandro in Zebedia | CHURCH | planned | R27a |  |
| ML-268 | Sant’Antonio Abate | CHURCH | planned | R27a |  |
| ML-269 | San Giuseppe | CHURCH | planned | R27a |  |
| ML-270 | Santa Maria presso San Celso | CHURCH | planned | R27a |  |
| ML-271 | San Bernardino alle Ossa | CHURCH | planned | R27a |  |
| ML-272 | San Simpliciano | CHURCH | planned | R27a |  |
| ML-273 | San Nazaro in Brolo | CHURCH | planned | R27a |  |
| ML-274 | Santa Maria del Carmine | CHURCH | planned | R27a |  |
| ML-275 | San Cristoforo sul Naviglio | CHURCH | planned | R27a |  |
| ML-276 | San Vittore al Corpo | CHURCH | planned | R27a |  |
| ML-277 | Cripta di San Sepolcro | CHURCH | planned | R27a |  |
| ML-278 | San Babila | CHURCH | planned | R27a |  |
| ML-279 | Santa Maria Incoronata | CHURCH | planned | R27a |  |
| ML-280 | Sant’Eufemia | CHURCH | planned | R27a |  |
| ML-281 | Ex Chiesa San Paolo Converso (sconsacrata) - Galleria Deloitte | CHURCH | planned | R27a |  |
| ML-282 | Santa Maria della Pace | CHURCH | planned | R27a |  |
| ML-283 | Certosa di Garegnano | CHURCH | planned | R27a |  |
| ML-284 | Abbazia di Chiaravalle | CHURCH | planned | R27a |  |
| ML-285 | Abbazia di San Lorenzo in Monluè | CHURCH | planned | R27a |  |
| ML-286 | Santa Maria Bianca della Misericordia | CHURCH | planned | R27a |  |
| ML-287 | Santa Maria alla Fonte (Chiesa Rossa) | CHURCH | planned | R27a |  |
| ML-288 | Ex Chiesa di San Carpoforo | CHURCH | planned | R27a |  |
| ML-289 | Rotonda della Besana | CHURCH | in ArtBeat | - | live as "Rotonda della Besana"; venue only, no current show so no map pin |
| ML-290 | Ex chiesa di San Pietro dei Pellegrini - luogo privato occasionalmente aperto al pubblico | CHURCH | planned | R27a |  |
| ML-291 | Chiesa di Sant’Angelo | CHURCH | planned | R27a |  |
| ML-292 | Biblioteca Sormani by Arrigo Arrighetti | ARCHITECTURE | planned | R27d |  |
| ML-293 | Monte Amiata | ARCHITECTURE | planned | R27d |  |
| ML-294 | Pirelli 35 | ARCHITECTURE | planned | R27d |  |
| ML-295 | Marsotto Showroom | ARCHITECTURE | planned | R27d |  |
| ML-296 | Palazzo Montedoria by Gio Ponti | ARCHITECTURE | planned | R27d |  |
| ML-297 | Torre Unipol | ARCHITECTURE | planned | R27d |  |
| ML-298 | Chiesa di San Francesco d’Assisi al Fopponino by Gio Ponti | CHURCH | planned | R27d |  |
| ML-299 | Chiesa di San Nicolao della Flue | CHURCH | planned | R27d |  |
| ML-300 | Chiesa San Giovanni Bono | CHURCH | planned | R27d |  |
| ML-301 | Chiesa S. Ildefonso | CHURCH | planned | R27d |  |

### Fiere e Premi (eventi datati, non luoghi)

| ID | Place | Kind | Status | Task | Note |
|---|---|---|---|---|---|
| ML-302 | REA | EVENT | planned | R29 | dated event, not a place |
| ML-303 | MIART | EVENT | planned | R29 | dated event, not a place |
| ML-304 | MIA Photo Fair | EVENT | planned | R29 | dated event, not a place |
| ML-305 | (un)fair | EVENT | planned | R29 | dated event, not a place |
| ML-306 | Brocantage | EVENT | planned | R29 | dated event, not a place |
| ML-307 | Salone del Mobile | EVENT | planned | R29 | dated event, not a place |
| ML-308 | Fuorisalone | EVENT | planned | R29 | dated event, not a place |
| ML-309 | AMART Milano Antiquaria | EVENT | planned | R29 | dated event, not a place |
| ML-310 | Milano Fashion&Jewels | EVENT | planned | R29 | dated event, not a place |
| ML-311 | MIA Photo Fair BnP Paribas | EVENT | duplicate | - | merged into ML-304 (MIA Photo Fair) |
| ML-312 | Premio Cairo | EVENT | planned | R29 | dated event, not a place |
| ML-313 | Premio ACACIA | EVENT | planned | R29 | dated event, not a place |
| ML-314 | Milano Design Week | EVENT | planned | R29 | dated event, not a place |
| ML-315 | Milano Drawing Week | EVENT | planned | R29 | dated event, not a place |
| ML-316 | Museo City | EVENT | planned | R29 | dated event, not a place |

### Architetture

| ID | Place | Kind | Status | Task | Note |
|---|---|---|---|---|---|
| ML-317 | Palazzo Brera | HISTORIC_BUILDING | duplicate | - | merged into ML-003 (Pinacoteca di Brera); same building, Via Brera 28 |
| ML-318 | Palazzo Clerici | HISTORIC_BUILDING | planned | R27b |  |
| ML-319 | Palazzo Serbelloni | HISTORIC_BUILDING | planned | R27b |  |
| ML-320 | Palazzo Belgioioso | HISTORIC_BUILDING | planned | R27b |  |
| ML-321 | Palazzo Litta | HISTORIC_BUILDING | planned | R27b |  |
| ML-322 | Palazzo Dugnani | HISTORIC_BUILDING | planned | R27b |  |
| ML-323 | Palazzo Arese Borromeo | HISTORIC_BUILDING | planned | R27b |  |
| ML-324 | Palazzo dei Giureconsulti | HISTORIC_BUILDING | planned | R27b |  |
| ML-325 | Palazzo Marino | HISTORIC_BUILDING | in ArtBeat | - | live as "Palazzo Marino" |
| ML-326 | Palazzo del Senato | HISTORIC_BUILDING | planned | R27b |  |
| ML-327 | Palazzo Castiglioni | HISTORIC_BUILDING | planned | R27b |  |
| ML-328 | Palazzo Rocca Saporiti | HISTORIC_BUILDING | planned | R27b |  |
| ML-329 | Teatro alla Scala e Museo teatrale alla Scala | THEATER | planned | R27b |  |
| ML-330 | Casa degli Atellani, Corso Magenta 65 | HISTORIC_BUILDING | planned | R27b |  |
| ML-331 | Cimitero Monumentale | HISTORIC_BUILDING | planned | R27b |  |
| ML-332 | Casa Fontana Silvestri, Corso Venezia 10 | HISTORIC_BUILDING | planned | R27b |  |
| ML-333 | Casa Parravicini, via Cino del Duca 4 | HISTORIC_BUILDING | planned | R27b |  |
| ML-334 | Casa dei Meravigli, via Meravigli 2 e 4 | HISTORIC_BUILDING | planned | R27b |  |
| ML-335 | Casa Radice Fossati, via Cappuccio 13 | HISTORIC_BUILDING | planned | R27b |  |
| ML-336 | Casina Boscaiola, via Edoardo Porro 8 e 14 | HISTORIC_BUILDING | planned | R27b |  |
| ML-337 | Bicocca degli Arcimboldi | HISTORIC_BUILDING | planned | R27b |  |
| ML-338 | Villa Simonetta | HISTORIC_BUILDING | planned | R27b |  |
| ML-339 | Cascina Bolla | HISTORIC_BUILDING | planned | R27b |  |
| ML-340 | Torre Velasca | ARCHITECTURE | planned | R27b |  |
| ML-341 | Ca’ Granda – Ospedale Maggiore | HISTORIC_BUILDING | planned | R27b |  |
| ML-342 | Palazzo della Ragione | HISTORIC_BUILDING | planned | R27b |  |
| ML-343 | Loggia degli Osii | HISTORIC_BUILDING | planned | R27b |  |
| ML-344 | Palazzo degli Omenoni | HISTORIC_BUILDING | planned | R27b |  |
| ML-345 | Palazzo Anguissola Antona Traversi | HISTORIC_BUILDING | duplicate | - | merged into ML-021 (Gallerie d’Italia); part of the Gallerie d’Italia complex |
| ML-346 | Palazzo Citterio | HISTORIC_BUILDING | in ArtBeat | - | live as "Palazzo Citterio" |
| ML-347 | Palazzo Borromeo | HISTORIC_BUILDING | planned | R27b |  |
| ML-348 | Palazzo della Banca Commerciale Italiana | HISTORIC_BUILDING | duplicate | - | merged into ML-021 (Gallerie d’Italia); part of the Gallerie d’Italia complex |
| ML-349 | Palazzo Turati | HISTORIC_BUILDING | planned | R27b |  |
| ML-350 | Palazzo del Touring Club Italiano | HISTORIC_BUILDING | planned | R27b |  |
| ML-351 | Bosco Verticale | ARCHITECTURE | planned | R27b |  |
| ML-352 | Cascina Merlata | ARCHITECTURE | planned | R27b |  |
| ML-353 | Bocconi University Campus | ARCHITECTURE | planned | R27b |  |
| ML-354 | Casa Galimberti | HISTORIC_BUILDING | planned | R27b |  |

### Arte in città

| ID | Place | Kind | Status | Task | Note |
|---|---|---|---|---|---|
| ML-355 | L.O.V.E. di Maurizio Cattelan | PUBLIC_ART | planned | R27c |  |
| ML-356 | Disco Grande di Arnaldo Pomodoro | PUBLIC_ART | planned | R27c |  |
| ML-357 | Ago Filo e Nodo di Claes Oldenburg & Coosje van Bruggen | PUBLIC_ART | planned | R27c |  |
| ML-358 | I bagni misteriosi di Giorgio de Chirico | PUBLIC_ART | planned | R27c |  |
| ML-359 | Teatro Continuo di Alberto Burri | PUBLIC_ART | planned | R27c |  |
| ML-360 | Il Cavallo di Leonardo di Nina Akamu | PUBLIC_ART | planned | R27c |  |
| ML-361 | Museo a Cielo Aperto di Ortica | PUBLIC_ART | planned | R27c |  |
| ML-362 | MAUA - Museo di Arte Urbana Aumentata | PUBLIC_ART | planned | R27c |  |
| ML-363 | Museo dei Giovani Artisti | PUBLIC_ART | blocked | R27c | outside the Milan comune (Idroscalo (Segrate)); CEO to decide metro-area scope (inbox) |
| ML-364 | Sculture di Pietro Consagra | PUBLIC_ART | planned | R27c |  |
| ML-365 | Paradosso di Tony Cragg | PUBLIC_ART | planned | R27c |  |
| ML-366 | La Mela Reintegrata di Michelangelo Pistoletto | PUBLIC_ART | planned | R27c |  |
| ML-367 | Monumento a Sandro Pertini di Aldo Rossi | PUBLIC_ART | planned | R27c |  |
| ML-368 | Danza di Gianfranco Pardi | PUBLIC_ART | planned | R27c |  |
| ML-369 | Mu 765 Goccia/Colloquio di Kengiro Azuma e Anri Ambrogio Azuma | PUBLIC_ART | planned | R27c |  |
| ML-370 | Grande cancellatura per Giovanni Testori di Emilio Isgrò | PUBLIC_ART | planned | R27c |  |
| ML-371 | Monumento ai caduti dell’Isola di Carlo Ramous | PUBLIC_ART | planned | R27c |  |
| ML-372 | Concetto Geologico - Rappresentazione Tempo di Franco Zazzeri | PUBLIC_ART | planned | R27c |  |
| ML-373 | I sette savi di Fausto Melotti | PUBLIC_ART | planned | R27c |  |
| ML-374 | Chiosco Scultura di Giorgio Amelio Roccamonte | PUBLIC_ART | planned | R27c |  |
| ML-375 | Accumulazione Musicale Seduta di Arman | PUBLIC_ART | planned | R27c |  |
| ML-376 | Atrio dello sguardo sul futuro – Mario Airò (2023) | PUBLIC_ART | planned | R27c |  |

### Street Art

| ID | Place | Kind | Status | Task | Note |
|---|---|---|---|---|---|
| ML-377 | Skip Ordinary Beauty di Orticanoodles (murales) | PUBLIC_ART | planned | R27c |  |
| ML-378 | Miracolo a Milano di Smoe (murales) | PUBLIC_ART | planned | R27c |  |
| ML-379 | Transversal Movement di Elian Chali (murales) | PUBLIC_ART | planned | R27c |  |
| ML-380 | Lost and Found di Millo (murales) | PUBLIC_ART | planned | R27c |  |
| ML-381 | Foresta di Magnolie di Orticanoodles | PUBLIC_ART | planned | R27c |  |
| ML-382 | Attenti al Lupo di Lucamaleonte (murales) | PUBLIC_ART | planned | R27c |  |
| ML-383 | Travelogue Mural di Agus Rùcula & Elena Mistrello | PUBLIC_ART | planned | R27c |  |

### Negozi con opere d’arte

| ID | Place | Kind | Status | Task | Note |
|---|---|---|---|---|---|
| ML-384 | Gucci Flagship | OTHER | planned | R27d |  |
| ML-385 | Galleria Campari | OTHER | planned | R27d |  |
| ML-386 | Apple Store Piazza Liberty | OTHER | planned | R27d |  |
| ML-387 | Gucci Hub | OTHER | planned | R27d |  |
