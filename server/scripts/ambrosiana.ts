/**
 * Pinacoteca Ambrosiana (ambrosiana.it): which calendar entries are shows, and
 * what their pages say. Pure functions over the server's HTML, so they are
 * tested on saved pages (scripts/__tests__/fixtures/ambrosiana-*.html).
 *
 * The site is WordPress with Modern Events Calendar (MEC). Its "all events"
 * page is a month grid; every entry links to /events/<slug>/ whatever it is —
 * an exhibition, a concert, a talk, a guided tour, a closure notice — so the
 * link alone cannot tell a show from anything else. Each entry has a hidden
 * tooltip (div#mec-tooltip-…) that the link points to with
 * data-tooltip-content. The tooltip's text opens with the entry's type
 * ("Mostra", "Concerto", "Conferenza", "Visite guidate") and carries the run
 * with years ("Inizia da: 27 Novembre 2026 - 10:00"). Detail pages repeat the
 * type but may drop the years ("27 novembre - 9 febbraio"), so the listing's
 * dates are the ones to trust.
 */

import { parseDate } from './dateParser'
import type { ListingItem } from './sources'
import type { DetailFields } from './siteParsers'

const NAMED: Record<string, string> = {
  amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ',
  ldquo: '“', rdquo: '”', lsquo: '‘', rsquo: '’', laquo: '«', raquo: '»',
  ndash: '–', mdash: '—', hellip: '…', deg: '°',
  agrave: 'à', egrave: 'è', eacute: 'é', igrave: 'ì', ograve: 'ò', ugrave: 'ù',
  Agrave: 'À', Egrave: 'È', Eacute: 'É', Igrave: 'Ì', Ograve: 'Ò', Ugrave: 'Ù',
}

/** Visible text of an HTML fragment: tags dropped, entities decoded, spaces collapsed. */
export function htmlText(fragment: string): string {
  return fragment
    .replace(/<[^>]*>/g, ' ')
    .replace(/&#x([0-9a-f]+);/gi, (_, h: string) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d: string) => String.fromCodePoint(+d))
    .replace(/&([a-z]+);/gi, (m, n: string) => NAMED[n] ?? m)
    // Icon-font glyphs (private use area): the tooltip text opens with one,
    // before "Mostra".
    .replace(/[\uE000-\uF8FF]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

const attr = (tag: string, name: string) => tag.match(new RegExp(`\\s${name}="([^"]*)"`))?.[1]

/** The first "1 Ottobre 2026" in a text, as a UTC calendar day. Never guesses a year. */
function dayIn(text: string | undefined): Date | undefined {
  const m = text?.match(/(\d{1,2})\s+([a-z\u00E0-\u00F9]+)\s+(\d{4})/i)
  return m ? parseDate(`${m[1]} ${m[2]} ${m[3]}`) : undefined
}

/** An entry is a show when its own text says so first: "Mostra …". */
const IS_SHOW = /^mostr[ae]\b/i

/**
 * The shows on the calendar page, one per detail URL, with the run the
 * calendar gives. Concerts, talks, tours and notices are left out.
 */
export function readAmbrosianaListing(html: string): ListingItem[] {
  // Tooltips by id. Each runs until the next one.
  const starts = [...html.matchAll(/<div id="(mec-tooltip-[\w-]+)">/g)]
  const tooltips = new Map<string, string>()
  starts.forEach((m, i) => {
    const end = starts[i + 1]?.index ?? Math.min(html.length, m.index! + 20000)
    tooltips.set(m[1], html.slice(m.index!, end))
  })
  const field = (tip: string, cls: string) =>
    tip.match(new RegExp(`class="${cls}">([\\s\\S]*?)</div>`))?.[1]

  const items = new Map<string, ListingItem>()
  for (const [tag] of html.matchAll(/<a\s[^>]*data-tooltip-content="[^"]*"[^>]*>/g)) {
    const url = attr(tag, 'href')
    const tip = tooltips.get((attr(tag, 'data-tooltip-content') ?? '').replace(/^#/, ''))
    if (!url || !tip || items.has(url)) continue

    const desc = htmlText(field(tip, 'mec-tooltip-event-desc') ?? '')
    if (!IS_SHOW.test(desc)) continue

    items.set(url, {
      url,
      title: htmlText(field(tip, 'mec-tooltip-event-title') ?? '') || undefined,
      start: dayIn(field(tip, 'mec-detailed-time-start')),
      end:   dayIn(field(tip, 'mec-detailed-time-end')),
    })
  }
  return [...items.values()]
}

/**
 * A show's own page (the source's `detail.parse`): its title, and its run as
 * text when the page states it with years. Returns null for a page whose type
 * line is not "Mostra", so a concert can never be stored as a show even if the
 * listing changes.
 */
export function parseAmbrosianaDetail(html: string): DetailFields | null {
  const from = html.indexOf('class="mec_event-title"')
  if (from < 0) return null
  const to = html.indexOf('<footer', from)
  const body = html.slice(html.lastIndexOf('<h1', from), to < 0 ? undefined : to)

  const title = htmlText(body.match(/<h1[^>]*>([\s\S]*?)<\/h1>/)?.[1] ?? '')
  // The facts strip under the title: type, run, place, ticket — in that order.
  const lines = [...body.matchAll(/<h4 class="et_pb_module_header">([\s\S]*?)<\/h4>/g)].map((m) => htmlText(m[1]))
  if (!title || !IS_SHOW.test(lines[0] ?? '')) return null

  // "1 ottobre 2026 - 12 gennaio 2027". A run without years stays unknown here.
  const run = lines
    .map((l) => l.match(/(\d{1,2}\s+[a-z\u00E0-\u00F9]+\s+\d{4})\s*[-\u2013\u2014]\s*(\d{1,2}\s+[a-z\u00E0-\u00F9]+\s+\d{4})/i))
    .find(Boolean)
  // Rejoined with an en dash, the separator parseDateRange reads.
  return { title, dates: run ? `${run[1]} \u2013 ${run[2]}` : undefined }
}
