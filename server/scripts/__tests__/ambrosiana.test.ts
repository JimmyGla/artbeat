import { describe, it, expect } from 'vitest'
import * as fs from 'fs'
import * as path from 'path'
import { readAmbrosianaListing, parseAmbrosianaDetail, htmlText } from '../ambrosiana'
import { parseDateRange } from '../dateParser'
import { SOURCES } from '../sources'
import { matchKnownVenue } from '../venues'
import { statedRun } from '../extractors'

// Pages saved from ambrosiana.it on 2026-12-04 (see the comment at the top of
// each file). The adapter must never depend on the live site in tests.
const fixture = (name: string) =>
  fs.readFileSync(path.join(__dirname, 'fixtures', name), 'utf8')

const day = (d: Date | undefined) => d?.toISOString().slice(0, 10)

const SAN_FRANCESCO = 'https://www.ambrosiana.it/events/pinacoteca-ambrosiana-il-segno-di-san-francesco-immagini-di-una-vita/'
const PRESEPE = 'https://www.ambrosiana.it/events/un-giro-del-mondo-nel-presepe-un-viaggio-tra-le-nativita-del-mondo/'

describe('readAmbrosianaListing', () => {
  const items = readAmbrosianaListing(fixture('ambrosiana-listing.html'))

  it('takes the two shows on the calendar, once each', () => {
    expect(items.map((i) => i.url).sort()).toEqual([SAN_FRANCESCO, PRESEPE].sort())
  })

  it('leaves out concerts, talks, guided tours and notices', () => {
    // All on the same calendar, all at /events/<slug>/.
    const urls = items.map((i) => i.url).join('\n')
    for (const slug of [
      'voci-di-natale-2026',                                     // Concerto
      'christmas-brass-quintet-2026',                            // Concerto
      'concerto-di-capodanno',                                   // Concerto
      'lectura-boccaccii',                                       // Conferenza
      'antonio-sartori-e-lambrosiana',                           // talk, no type line
      'la-meraviglia-del-natale-visite-guidate-con-i-dottori-dellambrosiana', // Visite guidate
      'visite-per-adulti-le-meraviglie-dellambrosiana',          // tours
      '9-dicembre-avviso-per-gli-utenti-della-sala-lettura',     // notice
      'domenica-6-dicembre-apertura-serale-pinacoteca-ambrosiana-e-cripta',
      'santambrogio-in-ambrosiana-il-7-dicembre-ingresso-gratuito-per-i-residenti-a-milano',
    ]) {
      expect(urls).not.toContain(slug)
    }
  })

  it("reads each show's run, with years, as calendar days", () => {
    const bySlug = new Map(items.map((i) => [i.url, i]))
    expect(day(bySlug.get(SAN_FRANCESCO)?.start)).toBe('2026-10-01')
    expect(day(bySlug.get(SAN_FRANCESCO)?.end)).toBe('2027-01-12')
    // The detail page says only "27 novembre - 9 febbraio"; the calendar has the years.
    expect(day(bySlug.get(PRESEPE)?.start)).toBe('2026-11-27')
    expect(day(bySlug.get(PRESEPE)?.end)).toBe('2027-02-09')
  })

  it('every show it returns passes the source link pattern', () => {
    const src = SOURCES.find((s) => s.label === 'ambrosiana')!
    expect(src.readListing).toBe(readAmbrosianaListing)
    for (const i of items) expect(src.linkRe.test(i.url)).toBe(true)
  })

  it('returns nothing for a page without the calendar', () => {
    expect(readAmbrosianaListing('<html><body><a href="https://www.ambrosiana.it/events/x/">x</a></body></html>')).toEqual([])
  })
})

describe('parseAmbrosianaDetail', () => {
  it("is the source's detail.parse hook", () => {
    const src = SOURCES.find((s) => s.label === 'ambrosiana')!
    expect(src.detail?.parse).toBe(parseAmbrosianaDetail)
  })

  it("reads a show's title and run, which parse to the right calendar days", () => {
    const fields = parseAmbrosianaDetail(fixture('ambrosiana-detail-mostra.html'))
    expect(fields?.title).toBe('Il “segno” di San Francesco: immagini di una vita')
    // What scrapeDetailPage does with it.
    const range = parseDateRange(fields?.dates)
    expect(day(range?.start)).toBe('2026-10-01')
    expect(day(range?.end)).toBe('2027-01-12')
  })

  it('leaves the run unknown when the page gives no years', () => {
    const fields = parseAmbrosianaDetail(fixture('ambrosiana-detail-mostra-no-year.html'))
    expect(fields?.title).toBe('Un giro del mondo nel Presepe. Un viaggio tra le Natività del mondo.')
    expect(fields?.dates).toBeUndefined()
  })

  it('rules out a page whose type line is not "Mostra"', () => {
    // Its og:description wrongly opens with "Mostra"; the type line says Concerto.
    expect(parseAmbrosianaDetail(fixture('ambrosiana-detail-concerto.html'))).toBeNull()
  })
})

describe('statedRun', () => {
  const d = (s: string) => new Date(`${s}T00:00:00Z`)

  it('keeps a listing that gives only a start as start-only: no end is borrowed or looked for', () => {
    const run = statedRun({ start: d('2026-11-27') }, { start: d('2026-11-01'), end: d('2027-02-09') })
    expect(day(run.start)).toBe('2026-11-27')
    expect(run.end).toBeUndefined()
    // `stated` is what stops scrapeDetailPage reading the page body for an end.
    expect(run.stated).toBe(true)
  })

  it("uses the detail page's pair when the listing gives no date", () => {
    const run = statedRun({}, { start: d('2026-10-01'), end: d('2027-01-12') })
    expect([day(run.start), day(run.end), run.stated]).toEqual(['2026-10-01', '2027-01-12', true])
  })

  it('states nothing when neither page gave a date, so the generic fallbacks run', () => {
    expect(statedRun(undefined, {})).toEqual({ stated: false })
  })
})

describe('ambrosiana venue', () => {
  it("is the venue an aggregator's copy resolves to, so reconcile can merge", () => {
    const src = SOURCES.find((s) => s.label === 'ambrosiana')!
    expect(matchKnownVenue('Pinacoteca Ambrosiana')).toEqual(src.venue)
    expect(matchKnownVenue('Cripta di San Sepolcro')).toEqual(src.venue)
  })
})

describe('htmlText', () => {
  it('decodes the entities the site uses and collapses spaces', () => {
    expect(htmlText('Il &ldquo;segno&rdquo; di <b>San</b>&#8239;Francesco &#8211; l&#8217;Ambrosiana')).toBe('Il “segno” di San Francesco – l’Ambrosiana')
  })
})
