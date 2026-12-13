import { VenueKind } from '@prisma/client'
import { MILAN_VENUES, type ResolvedVenue } from './venues'
import { parseGrandeBreraDetail, parseBraidenseDetail, type DetailFields } from './siteParsers'
import { readAmbrosianaListing, parseAmbrosianaDetail } from './ambrosiana'

/**
 * One entry per source, with its own selectors.
 *
 * The scraper used a single generic listing crawler and a single detail parser
 * for every site, which is exactly why the failures looked the way they did:
 * mudec found 20 links and produced 1 event, Fondazione Prada found 6 and
 * produced 0. Those pages parse fine — the *selectors* did not fit them. A
 * shared parser can only ever fit the site it was written against.
 *
 * `detail` overrides are optional: when a site exposes good JSON-LD the generic
 * path already works, and adding selectors would be noise. Fill them in only
 * for sites that actually need it.
 */

export interface SourceDetailHints {
  /** CSS selectors tried in order for the exhibition title. */
  title?: string[]
  /** Selectors for real prose. Checked before the generic body-paragraph scan. */
  description?: string[]
  /** Selectors for the element containing the run dates. */
  dates?: string[]
  /** Selectors for ticket price text. */
  price?: string[]
  /**
   * Parse the page's HTML directly (see siteParsers.ts). Runs before the
   * selectors; whatever it leaves empty falls through to them. Testable on a
   * saved fixture, which a selector is not. Return null when the page is not
   * a show at all: the page is then skipped.
   */
  parse?: (html: string) => DetailFields | null
  /**
   * Don't store the page's og:image. For sites whose terms reserve image
   * reproduction, until legal-privacy has decided whether showing it is fine.
   */
  skipImage?: boolean
}

/** One show a listing page links to, with whatever the listing says about it. */
export interface ListingItem {
  url: string
  title?: string
  start?: Date
  end?: Date
}

export interface Source {
  label: string
  url: string
  /** Matches detail-page URLs on the listing page. */
  linkRe: RegExp
  /**
   * Pick the shows from the listing's server HTML, instead of taking every
   * link that matches `linkRe`. For listings that mix shows with concerts,
   * talks and tours under the same URL pattern, where only the listing says
   * which is which. Pure, so it is tested on a saved page. `linkRe` still
   * applies to what it returns.
   */
  readListing?: (html: string) => ListingItem[]
  /** Single-venue sites: every listing belongs to this venue. */
  venue?: ResolvedVenue
  /** Per-site selector hints; the generic extractors are the fallback. */
  detail?: SourceDetailHints
  /**
   * Most detail pages to crawl from the listing (default 20). Set it above the
   * size of the source's whole programme: a run that reaches the cap is marked
   * truncated, and takedown detection then ignores the source.
   */
  maxLinks?: number
  /**
   * Why this source is here, and anything known about how it behaves. Written
   * down because "why are we crawling this" is the first question when a source
   * starts failing.
   */
  note: string
}

// Single-venue sources: their listing pages only ever show their own programme,
// so the venue is known without resolving anything.
const TRIENNALE_VENUE: ResolvedVenue = {
  name: 'Triennale Milano', address: 'Viale Alemagna 6, 20121 Milano', type: VenueKind.MUSEUM,
}

/**
 * A venue from the curated list, by exact name. The name must match the venue
 * row already in production, or the scrape creates a second venue beside it.
 */
function knownVenue(name: string): ResolvedVenue {
  const v = MILAN_VENUES.find((entry) => entry.name === name)
  if (!v) throw new Error(`sources.ts: "${name}" is not in MILAN_VENUES`)
  return { name: v.name, address: v.address, type: v.type }
}

export const SOURCES: Source[] = [
  {
    label: 'arte.it',
    url: 'https://www.arte.it/calendario-arte/milano',
    // Milan only. The listing's sidebar and footer link to other cities'
    // shows (calendario-arte/bari/mostra-…) and to news articles whose slug
    // contains "mostra-"; the old /arte\.it\/.*mostra-/ matched those too.
    linkRe: /arte\.it\/calendario-arte\/milano\/mostra-/,
    // The listing's first page already links every current Milan show (63 on
    // 2026-11-27); its ?p=2… pages only show slices of the same set, so there
    // is nothing to paginate. The old cap of 20 was ours, not arte.it's.
    maxLinks: 150,
    note:
      'The aggregator carrying almost all coverage. Good JSON-LD for dates, but ' +
      'no og:description; the show text is a full press release in ' +
      'div.mostra-cnt-par, used to classify the show and stored only as an ' +
      'excerpt. robots.txt allows all.',
    detail: {
      // The press text is the <div> of that class; the <p> of the same class
      // above it is the opening hours. The old selectors here (.testo-scheda,
      // .scheda-testo, #descrizione) matched nothing on any page, so the
      // generic paragraph scan stored the legal footer or the hours instead,
      // and 52 of 61 shows had no art form. Checked on all 61 on 2026-11-29.
      description: ['div.mostra-cnt-par'],
      dates: ['.date-scheda', '.scheda-date', '[itemprop="startDate"]'],
      price: ['.prezzo', '.biglietti', '[itemprop="price"]'],
    },
  },
  {
    label: 'triennale',
    // The Italian exhibitions page. The old /en/events URL is a 404, which is
    // why this source found 0 links; the English /en/program/mostre errors.
    url: 'https://triennale.org/program/mostre',
    // Shows live at /eventi/<slug>. The listing also links the permanent
    // collections (Museo del Design Italiano …); their pages carry no dates,
    // so the scraper skips them and the curated seed covers them.
    linkRe: /triennale\.org\/eventi\/[a-z0-9-]+$/,
    venue: TRIENNALE_VENUE,
    note:
      'Next.js site, no JSON-LD; og:title/description/image are good. A show ' +
      'already on gives only its closing date ("Fino al 14 febbraio 2027"), so ' +
      "those rows have no start date; reconcile merges them with arte.it's " +
      'copy and keeps its start. robots.txt: none (the path serves the app).',
    detail: {
      // Name and subtitle are two lines of one <h1>.
      title: ['main h1'],
      // The red date line under the red "MOSTRA" label (which is uppercase).
      // Never the page body: a "fino al 30 novembre" promo banner is on every page.
      dates: ['main div.space-y-3 > div.text-fire:not(.uppercase)'],
    },
  },
  {
    label: 'ambrosiana',
    // The site's own "all events" calendar (WordPress + Modern Events
    // Calendar, monthly view of the current month, server-rendered).
    url: 'https://www.ambrosiana.it/eventi/tutti-gli-eventi/',
    // Every event, show or not, lives at /events/<slug>/, so the URL cannot
    // tell a show from a concert: readListing does that.
    linkRe: /ambrosiana\.it\/events\/[a-z0-9-]+\/?$/,
    readListing: readAmbrosianaListing,
    // Same name and address as venues.ts, so arte.it's copy of a show lands on
    // the same venue row and reconcile can merge the two.
    venue: knownVenue('Pinacoteca Ambrosiana'),
    detail: {
      // Title, and the run when the page gives it with years; null for a page
      // whose type line is not "Mostra", which is then skipped.
      parse: parseAmbrosianaDetail,
      skipImage: true,   // robots.txt marks an artwork-image folder sensitive; legal-privacy R7a-R7b note
      // The run line of the page's facts strip. Only read when neither the
      // listing nor parse had dates; named so the whole page body, full of
      // unrelated dates ("3 ottobre 1226"), is never scanned instead.
      dates: ['.et_pb_blurb_1 h4.et_pb_module_header'],
    },
    note:
      'Pinacoteca Ambrosiana, ~500k visits a year, not on arte.it (R7b). The ' +
      'calendar mixes shows with concerts, talks, guided tours and notices; ' +
      'each entry\'s tooltip opens with its type, and only "Mostra" is taken. ' +
      'The tooltip also has the run with years ("Inizia da: 27 Novembre 2026"); ' +
      'detail pages may not ("27 novembre - 9 febbraio"). No JSON-LD Event. ' +
      'Shows in the Cripta di San Sepolcro (same ticket, entrance on Piazza San ' +
      'Sepolcro) are pinned to the Pinacoteca. Only the current month is ' +
      'listed, so a show opening next month appears when its month starts. ' +
      'Price is left unknown on purpose: pages say "inclusa nel biglietto ' +
      'd\'ingresso" without a figure, and the ticket price is not the show\'s. ' +
      'robots.txt allows all but /wp-content/immagini-opere/; the footer ' +
      'forbids using the content to train generative AI (we do not).',
  },
  {
    label: 'pinacotecabrera',
    // The listing renders the "In corso" tab server-side; "In programmazione"
    // and "Archivio" load by AJAX, so only current shows are linked here.
    url: 'https://pinacotecabrera.org/mostre-ed-eventi/mostre/',
    // Show pages are /news/mostra/<slug>/. Events (/mostre-ed-eventi/eventi/)
    // and the English mirror (/en/news/mostra/) never match.
    linkRe: /pinacotecabrera\.org\/news\/mostra\/[a-z0-9-]+\/?$/,
    venue: knownVenue('Pinacoteca di Brera'),
    maxLinks: 30,
    note:
      'Grande Brera WordPress theme (shared with palazzocitterio.org). No Event ' +
      'JSON-LD; title and "Dal … al …" run are in the #mostre-title hero, ' +
      'og:description is a good summary. Ticket prices are on a separate page, ' +
      'so admission stays unknown. robots.txt (Yoast): allow all. Note legali ' +
      '(2026-12-04): links need no permission; images, logos and third-party ' +
      'content may not be reproduced without consent; nothing on automated ' +
      'access. arte.it’s "Mantegna e Bellini visti da Ermanno Olmi" (2013–2030) ' +
      'is not a /news/mostra/ page and is not listed here.',
    detail: {
      parse: parseGrandeBreraDetail,
      skipImage: true,   // Note legali reserve images; pending legal-privacy
      title: ['#mostre-title h1'],
      dates: ['#mostre-title h1 + span'],
    },
  },
  {
    label: 'palazzocitterio',
    url: 'https://palazzocitterio.org/mostre-ed-eventi/mostre/',
    linkRe: /palazzocitterio\.org\/news\/mostra\/[a-z0-9-]+\/?$/,
    venue: knownVenue('Palazzo Citterio'),
    maxLinks: 30,
    note:
      'Same theme and markup as pinacotecabrera; only the "In corso" tab is in ' +
      'the HTML, so upcoming shows arrive when they open (arte.it lists some ' +
      'earlier). robots.txt (Yoast): allow all. The site has no legal-notes ' +
      'page; it has an image-request form (/richiesta-immagini/), so images are ' +
      'licensed on request.',
    detail: {
      parse: parseGrandeBreraDetail,
      skipImage: true,   // images licensed on request; pending legal-privacy
      title: ['#mostre-title h1'],
      dates: ['#mostre-title h1 + span'],
    },
  },
  {
    label: 'bibliotecabraidense',
    // ?filter=progress is the site's own "in corso" view; the bare listing is
    // the whole archive back to 2023 (22 shows on 2026-12-04).
    url: 'https://bibliotecabraidense.org/attivita-culturali/mostre/?filter=progress',
    linkRe: /bibliotecabraidense\.org\/mostra\/[a-z0-9-]+\/?$/,
    venue: knownVenue('Biblioteca Nazionale Braidense'),
    maxLinks: 30,
    note:
      'The library of the Grande Brera, by the same agency but a different ' +
      'theme: run as "02.10 2026 - 10.01 2027" in div.dates, name in the hero ' +
      'h1 (og:title prefixes the author, "Umberto Eco. …"). Mostly documentary ' +
      'and book exhibitions. robots.txt (Yoast): allow all. No legal-notes page.',
    detail: {
      parse: parseBraidenseDetail,
      skipImage: true,   // same owner (MiC) and agency; pending legal-privacy
      title: ['.mostre-archive-content h1'],
      dates: ['.mostre-archive-content .dates'],
    },
  },

  // ── Removed ────────────────────────────────────────────────────────────────
  //
  // mudec and fondazioneprada — dropped 2026-11-28: both block this scraper.
  // mudec.it puts every page, robots.txt included, behind a Cloudflare
  // challenge for our bot; fondazioneprada.org serves its home page but answers
  // its /project/ pages with "Sorry, you have been blocked". Both produced 0
  // events. Getting past that means pretending to be a browser, which we
  // decided against (see USER_AGENT in scrapeEvents.ts). arte.it lists both
  // venues' shows. To bring them back, ask each press office to allow-list
  // ArtBeatBot, then restore the entries from git history.
  //
  // milanotoday — dropped deliberately. It supplied 1 of 36 rows, and its
  // robots.txt opens with a copyright notice prohibiting scraping "for any
  // commercial purposes" and for "development of any software, machine
  // learning, artificial intelligence" without written permission from Citynews
  // SpA. A single row is not worth that exposure. Ask Citynews for permission if
  // the coverage ever matters.
]
