/**
 * Pure extraction helpers used by the scraper.
 *
 * Kept in their own module because `scrapeEvents.ts` calls `main()` at import
 * time — importing it from a test would launch a browser and start crawling.
 * These functions have no I/O, so they are the cheapest and most valuable
 * things in the pipeline to test: every one of them decides what ends up in
 * the database.
 */

/**
 * Parse a ticket price out of free text.
 *
 * Returns `undefined` for "free" — the schema uses `price: null` to mean free,
 * so a missing price and a free event are the same value. That ambiguity is
 * pre-existing; see the note in the tests.
 */
export function parsePrice(raw: string): number | undefined {
  if (!raw) return undefined
  const lower = raw.toLowerCase().trim()
  if (['free', 'gratuito', 'ingresso libero', 'gratis', '0'].includes(lower)) return undefined

  const match = raw.match(/€?\s*(\d{1,4}[.,]?\d{0,2})/)
  if (match) {
    const val = parseFloat(match[1].replace(',', '.'))
    return isNaN(val) ? undefined : val
  }
  return undefined
}

export type Format = 'EXHIBITION' | 'OPENING' | 'PERFORMANCE' | 'WORKSHOP' | 'TALK' | 'SCREENING'

/**
 * Classify how you encounter the thing.
 *
 * Order matters, and fixes a real misclassification: aggregator titles embed
 * the venue ("… - Mostra - Milano - Teatro alla Scala - Arte.it"), and the word
 * "teatro" used to match the performance rule — filing an exhibition held at a
 * theatre as a performance. An explicit exhibition marker now wins first,
 * because "mostra" describes the thing itself while a venue name does not.
 */
export function matchFormat(title: string, description: string): Format {
  const text = `${title} ${description}`.toLowerCase()

  // Explicit self-description beats any keyword that might be a venue name.
  if (/\b(mostra|mostre|exhibition|esposizione|retrospettiva)\b/.test(text)) return 'EXHIBITION'

  if (/\b(vernissage|inaugurazione|finissage|opening)\b/.test(text))                     return 'OPENING'
  if (/\b(screening|proiezione|film|cinema|cortometraggi)\b/.test(text))                 return 'SCREENING'
  if (/\b(workshop|laboratorio|masterclass|corso)\b/.test(text))                         return 'WORKSHOP'
  if (/\b(talk|conferenza|lecture|incontro|presentazione|dialogo)\b/.test(text))         return 'TALK'
  if (/\b(performance|concerto|concert|spettacolo|danza|dance|recital)\b/.test(text))    return 'PERFORMANCE'

  return 'EXHIBITION'
}

/**
 * Did a source actually say admission is free?
 *
 * Distinct from `parsePrice` returning undefined, which only means "no number
 * found". Treating those as the same is what advertised unparseable prices as
 * free.
 */
export function looksFree(raw: string): boolean {
  if (!raw) return false
  return /\b(ingresso libero|ingresso gratuito|entrata libera|gratuito|gratis|free admission|free entry)\b/i
    .test(raw)
}

/**
 * Split arte.it's page title into its parts.
 *
 * arte.it has no JSON-LD, so the title comes from og:title, which reads
 * "<show> - Mostra - <city> - <venue> - Arte.it". Every arte.it row was stored
 * with that whole string as its name. The show title itself may contain " - ",
 * and so may the venue ("MIC - Museo Interattivo del Cinema"), so split on the
 * last " - Mostra - " and take the city as the next segment. Titles without
 * the pattern come back unchanged.
 */
export function splitListingTitle(raw: string): { title: string; city?: string; venue?: string } {
  const t = raw.replace(/\s+/g, ' ').trim()
  const m = t.match(/^(.*) - Mostra - (.*?) - (.*) - Arte\.it$/i)
  if (!m || !m[1].trim()) return { title: t }
  return { title: m[1].trim(), city: m[2].trim() || undefined, venue: m[3].trim() || undefined }
}

/**
 * The run a source's own pages stated for a show, kept as a pair: the
 * listing's when it gives either date, otherwise the detail page's. When
 * `stated`, a missing end stays missing: filling it from the page body (or
 * from the other page) would mix two sources, and on a page without years
 * parseDate falls back to the current year — a guess.
 */
export function statedRun(
  listed?: { start?: Date; end?: Date },
  page?: { start?: Date; end?: Date },
): { start?: Date; end?: Date; stated: boolean } {
  const from = listed?.start || listed?.end ? listed : page?.start || page?.end ? page : undefined
  return from ? { start: from.start, end: from.end, stated: true } : { stated: false }
}

/** Reject listing-page headings that are not actually event titles. */
export function isValidEventTitle(title: string): boolean {
  if (!title || title.length < 8) return false
  const t = title.toLowerCase()
  const bad = ['cosa fare', 'tutti gli eventi', 'weekend', 'plan your visit', 'mostre in corso', 'calendario', 'faq']
  return !bad.some(term => t.includes(term))
}

/**
 * Is this description actually saying something, or just echoing the title?
 *
 * 92% of stored descriptions were a copy of the title, because the extraction
 * chain ended in `|| title`. Many sites also set og:description to the title,
 * so the check has to compare content, not merely whether a value exists.
 */
export function isUsefulDescription(desc: string, title: string): boolean {
  const d = desc.trim()
  if (d.length < 60) return false

  const norm = (s: string) => s.toLowerCase().replace(/\s+/g, ' ').trim()
  const dn = norm(d)
  const tn = norm(title)

  if (dn === tn) return false
  if (restatesTitle(dn, tn)) return false
  return true
}

/**
 * A description that merely restates the title ("Name - Mostra - Milano -
 * Venue - Arte.it") adds nothing. But a press text may open with the show's
 * name and go on for pages, so only a short one counts as a restatement.
 * Shared with the nightly description repair, which must agree with this.
 */
export function restatesTitle(desc: string, title: string): boolean {
  const norm = (s: string) => s.toLowerCase().replace(/\s+/g, ' ').trim()
  const d = norm(desc)
  const t = norm(title)
  if (!t) return false
  return d.startsWith(t.slice(0, Math.min(40, t.length))) && d.length < t.length + 80
}

/** Text that is about the page, not the show. */
const BOILERPLATE = /testata giornalistica|registro della stampa|tutti i diritti (sono )?riservati|^orari\s*:/i

/**
 * A stored description the nightly repair should clear: the title again, a
 * restatement of it, or page boilerplate (arte.it's legal footer and opening
 * hours were stored as descriptions before its selector was right). Uses the
 * scraper's own restatement rule, so the two never fight over a row.
 */
export function saysNothing(desc: string, title: string): boolean {
  const d = desc.replace(/\s+/g, ' ').trim()
  if (!d) return false
  if (d.toLowerCase() === title.replace(/\s+/g, ' ').trim().toLowerCase()) return true
  return BOILERPLATE.test(d) || restatesTitle(d, title)
}

/** Longest description we store. About two sentences; the same order as og:description. */
export const EXCERPT_MAX = 320

/**
 * The opening of a long text, cut at a sentence end when there is one in
 * reach, otherwise at a word with an ellipsis. Short text comes back as is.
 */
export function excerpt(text: string, max = EXCERPT_MAX): string {
  const t = text.replace(/\s+/g, ' ').trim()
  if (t.length <= max) return t
  const head = t.slice(0, max + 1)
  // Last sentence end at least a third of the way in, so a stray early "Ca."
  // doesn't leave a ten-character excerpt.
  const ends = [...head.matchAll(/[.!?](?=\s)/g)].map((m) => m.index!)
  const end = ends.filter((i) => i >= max / 3).pop()
  if (end !== undefined) return t.slice(0, end + 1)
  const cut = head.lastIndexOf(' ', max - 1)
  return t.slice(0, cut > 0 ? cut : max - 1).replace(/[\s,;:–—-]+$/, '') + '…'
}

/**
 * Flatten a multi-line heading into one title.
 *
 * Venue sites set a show's name and subtitle on two lines of one <h1>
 * ("Costantino Nivola\nScolpire il vento"). Collapsing the break to a space
 * runs them together; aggregators write them as "Name. Subtitle", and matching
 * that keeps the venue's row and arte.it's row recognisably the same show.
 */
export function joinTitleLines(raw: string): string {
  return raw
    .split(/\s*\n+\s*/)
    .map((line) => line.replace(/\s+/g, ' ').trim())
    .filter(Boolean)
    .reduce((acc, line) => (!acc ? line : /[.:!?]$/.test(acc) ? `${acc} ${line}` : `${acc}. ${line}`), '')
}
