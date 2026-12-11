# R7f: artaround.info as a gallery-show source

`legal-privacy`, 2026-12-04. **Verdict: ASK FIRST.** Don't scrape until the
editors say yes in writing. This is not a lawyer's opinion. If we go beyond a
permission email, a Milan IP lawyer should check it.

## What we found (fetched 2026-12-04)

- **robots.txt:** the Drupal default, with one `User-agent: *` block and no
  named bots or copyright/AI wording. It disallows `/admin/`, `/search/`,
  comment, user, node-add, `/core/` and `/profiles/`. The Milan list
  `/mostre-d-arte-moderna-contemporanea/milano` is allowed. The
  `/events/search` filter may fall under `/search/`, so never use it.
- **Terms:** there's no terms-of-use page and no copyright notice in the
  footer. The privacy, chi siamo, contatti and suggerisci-un-aggiornamento
  pages say nothing about reuse. Silence isn't a licence, so the default
  rights apply.
- **Publisher:** "un progetto editoriale indipendente", an "archivio in
  progress", run by its founder (a journalist and art historian) with a small
  editorial team. Its privacy page names the founder as data controller, with
  a Milan address. The only public contact is **contact@artaround.info**
  (there's no form or phone).
- **Listings:** each row has a cover image, "Artist – Title", the dates
  (DD.MM.YYYY), the gallery and the city, and links to `/eventi/…` and
  `/gallerie/…` pages. The staff write the gallery descriptions, and the
  site calls its data "il nostro database".

## Reasoning

- **Facts:** titles, dates, gallery names and gallery links aren't
  copyrightable, and each gallery publishes them first-hand.
- **Protected:** artaround's texts, #Mag articles, photos, and the selection
  and arrangement as a creative work. We take none of these.
- **Sui generis database right** (Dir. 96/9/EC; art. 102-bis ff. L. 633/1941):
  - This is plausible here: it's a long-running national archive that its
    editors maintain.
  - The right is infringed by taking a substantial part, or by "repeated and
    systematic" extraction of insubstantial parts that conflicts with normal
    exploitation (art. 102-ter).
  - One run of about 40 Milan rows is probably insubstantial. A nightly mirror
    of their curated list is the risky pattern.
- **Likelihood and impact:** a claim is unlikely, since they're a small
  project, we're non-commercial, and we'd link back. The impact would be
  moderate: a takedown and a bad relationship with the Milan gallery scene.
  One email settles the question.
- **Until they say yes:** no scraping, and we launch without it. A human can
  still use artaround as a lead list. Gallery shows can come from each
  gallery's own site via R7 adapters, after checking that site's robots.txt
  and terms.

## Conditions to propose (if they agree)

- **What we take:** title, start and end date, gallery name and the gallery's
  own link, plus the artist name if they allow it.
- **Attribution:** a visible link back to the artaround event page on every
  row: "Fonte: Art Around".
- **What we don't take:** descriptions, images or #Mag text.
- **How we fetch:**
  - the Milan list only, at most one run a day;
  - our honest `ArtBeatBot` user agent;
  - never `/search/` or `/events/search`;
  - stop at once if they ask.

## Draft email (not sent; the CEO sends it)

**Before sending (checked 2026-12-11):** merge PR #50 first, so our bot's user agent links to `https://github.com/JimmyGla/artbeat` and no longer to `artbeat.app`, which isn't ours. Fill in the sender/reply-to address the CEO chooses; it's the same decision as the privacy page contact. ArtBeat is not a registered non-profit, so the email says "free and ad-free" instead.

To: contact@artaround.info · From: an ArtBeat address the CEO controls

**Oggetto:** Richiesta di permesso: citare le mostre milanesi di Art Around in ArtBeat

Gentile redazione di Art Around,

siamo ArtBeat, una piccola mappa gratuita e senza pubblicità delle mostre
d'arte a Milano (web app, appena lanciata, a dicembre 2026). Ammiriamo il
vostro lavoro: Art Around è l'archivio più completo delle gallerie italiane, e
molte gallerie milanesi che vorremmo far conoscere ai visitatori le troviamo
solo da voi.

Vorremmo chiedervi il permesso di usare, per le sole mostre in corso a Milano,
questi dati essenziali: titolo, date, nome della galleria e link. Ci
impegniamo a:

- mostrare su ogni scheda un link visibile alla vostra pagina ("Fonte: Art
  Around"), così da portarvi traffico;
- non copiare testi, descrizioni, articoli del #Mag, fotografie o immagini;
- consultare le vostre pagine una sola volta al giorno, senza usare le pagine
  escluse dal vostro robots.txt, e identificandoci con uno user-agent
  riconoscibile ("ArtBeatBot");
- fermarci subito se ce lo chiedete.

Se preferite un'altra modalità (un feed, un accordo diverso, o nessun
utilizzo), ci basta una vostra risposta scritta: rispetteremo ciò che
deciderete. Siamo felici anche di spiegarvi meglio il progetto.

Grazie per l'attenzione,
ArtBeat
[INDIRIZZO DI CONTATTO ARTBEAT]

*English gloss.* We're ArtBeat, a small, free, ad-free map of Milan art
shows (a web app that launched in December 2026), and we admire Art Around's
archive. For current Milan shows only, may we use the basic facts: title,
dates, gallery name and link? We would:

- show a visible "Source: Art Around" link on every entry;
- copy no texts, descriptions, #Mag articles or images;
- fetch your pages at most once a day, avoid the pages your robots.txt
  excludes, and identify ourselves as ArtBeatBot;
- stop at once if you ask.

If you'd prefer another arrangement, or no use at all, a written reply is
enough and we'll follow it.

## If they say yes

Paste their reply here and in `coverage.md`, then add this roadmap row:

| R7h | Facts-only adapter for artaround.info (Milan current shows: title, dates, gallery, link-back "Fonte: Art Around"), in `server/scripts/sources.ts`; no descriptions or images; one run a day; never `/search/` paths | adapter returns the ~37 current Milan gallery shows, each with a link back to its artaround page and no description or image | saved HTML fixture + unit test, `/data-health` | ready |

(Renumber the row if R7h is already taken by then.)

## Risks

| Area | Risk | Likelihood | Impact | Action | Owner |
|---|---|---|---|---|---|
| Scraping artaround | Database right / systematic extraction | Low to medium | Medium (takedown, hostile gallery scene) | Ask by email; no scraping until a written yes | CEO |
| Scraping artaround | Hitting disallowed `/search/` paths | Low | Low | The adapter reads only the Milan list path | engineer |
| Attribution | Missing link-back breaks the conditions | Low | Low | A fixture test asserts a source link on every row | engineer |
| Coverage | ~34 gallery shows missing at launch | Certain | Medium | Use artaround as a lead list; per-gallery R7 adapters | data-editor |
