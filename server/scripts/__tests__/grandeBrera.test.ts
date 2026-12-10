import { describe, it, expect } from 'vitest'
import * as fs from 'fs'
import * as path from 'path'
import { SOURCES, type Source } from '../sources'
import { parseDateRange } from '../dateParser'
import { parseGrandeBreraDetail, parseBraidenseDetail } from '../siteParsers'

// Pages saved from the three Grande Brera sites on 2026-12-04 (trimmed; see the
// comment at the top of each file). Nothing here touches the network.
const fixture = (name: string) => fs.readFileSync(path.join(__dirname, 'fixtures', name), 'utf8')

const source = (label: string): Source => {
  const s = SOURCES.find((x) => x.label === label)
  if (!s) throw new Error(`no source ${label}`)
  return s
}

/** The links scrapeGeneric would follow: every href, query and hash cut, matched, deduplicated. */
function showLinks(html: string, linkRe: RegExp): string[] {
  const re = new RegExp(linkRe.source)          // the scraper passes `.source` into the page
  const seen = new Set<string>()
  for (const [, href] of html.matchAll(/<a\b[^>]*\bhref="([^"]+)"/gi)) {
    const clean = href.split('?')[0].split('#')[0]
    if (re.test(clean)) seen.add(clean)
  }
  return [...seen]
}

const day = (d?: Date) => d?.toISOString().slice(0, 10)

describe('pinacotecabrera', () => {
  const src = source('pinacotecabrera')

  it("links exactly the three current shows from the listing's 'In corso' tab", () => {
    expect(showLinks(fixture('pinacotecabrera-listing.html'), src.linkRe).sort()).toEqual([
      'https://pinacotecabrera.org/news/mostra/100-anni-per-brera-doni-e-acquisti-degli-amici/',
      'https://pinacotecabrera.org/news/mostra/la-bellezza-e-lideale/',
      'https://pinacotecabrera.org/news/mostra/pinacoteca-viaggiante/',
    ])
  })

  it("never follows the English mirror, events, or arte.it's stale Olmi display", () => {
    expect(src.linkRe.test('https://pinacotecabrera.org/en/news/mostra/la-bellezza-e-lideale/')).toBe(false)
    expect(src.linkRe.test('https://pinacotecabrera.org/mostre-ed-eventi/eventi/')).toBe(false)
    expect(showLinks(fixture('pinacotecabrera-listing.html'), src.linkRe).join(' ')).not.toMatch(/olmi|mantegna/i)
  })

  it('reads the title and run from the show page', () => {
    const got = parseGrandeBreraDetail(fixture('pinacotecabrera-detail.html'))
    expect(got.title).toBe('100 ANNI PER BRERA. Doni e acquisti degli Amici')
    expect(got.dates).toBe('Dal 6 ottobre 2026 al 14 febbraio 2027')
    const run = parseDateRange(got.dates)
    expect(day(run?.start)).toBe('2026-10-06')
    expect(day(run?.end)).toBe('2027-02-14')
  })

  it("attaches to production's existing venue", () => {
    expect(src.venue?.name).toBe('Pinacoteca di Brera')
    expect(src.detail?.parse).toBe(parseGrandeBreraDetail)
  })
})

describe('palazzocitterio', () => {
  const src = source('palazzocitterio')

  it('links exactly the three current shows', () => {
    expect(showLinks(fixture('palazzocitterio-listing.html'), src.linkRe).sort()).toEqual([
      'https://palazzocitterio.org/news/mostra/carlo-maria-mariani-leternita-della-pittura/',
      'https://palazzocitterio.org/news/mostra/i-maestri-di-brera-insegnare-larte/',
      'https://palazzocitterio.org/news/mostra/mae-marina-abramovic-element/',
    ])
  })

  it('reads the title and run from the show page', () => {
    const got = parseGrandeBreraDetail(fixture('palazzocitterio-detail.html'))
    expect(got.title).toBe('MAE – Marina Abramović Element')
    const run = parseDateRange(got.dates)
    expect(day(run?.start)).toBe('2026-11-19')
    expect(day(run?.end)).toBe('2027-02-17')
  })

  it("attaches to production's existing venue, at the site's own address", () => {
    expect(src.venue).toMatchObject({ name: 'Palazzo Citterio', address: 'Via Brera 14, 20121 Milano' })
  })
})

describe('bibliotecabraidense', () => {
  const src = source('bibliotecabraidense')

  it('links only the show in progress', () => {
    expect(showLinks(fixture('bibliotecabraidense-listing.html'), src.linkRe)).toEqual([
      'https://bibliotecabraidense.org/mostra/lisola-del-giorno-prima/',
    ])
  })

  it('reads the title and the numeric run from the show page', () => {
    const got = parseBraidenseDetail(fixture('bibliotecabraidense-detail.html'))
    expect(got.title).toBe('L’isola del giorno prima')
    expect(got.dates).toBe('02.10 2026 - 10.01 2027')
    const run = parseDateRange(got.dates)
    expect(day(run?.start)).toBe('2026-10-02')
    expect(day(run?.end)).toBe('2027-01-10')
  })

  it("attaches to production's existing venue", () => {
    expect(src.venue?.name).toBe('Biblioteca Nazionale Braidense')
  })
})

describe('images', () => {
  it('are not stored for any Grande Brera source until legal-privacy decides', () => {
    for (const label of ['pinacotecabrera', 'palazzocitterio', 'bibliotecabraidense']) {
      expect(source(label).detail?.skipImage).toBe(true)
    }
  })
})

describe('site parsers on a page from another template', () => {
  it('return nothing, leaving the generic path to decide', () => {
    expect(parseGrandeBreraDetail(fixture('bibliotecabraidense-detail.html'))).toEqual({})
    expect(parseBraidenseDetail(fixture('pinacotecabrera-detail.html'))).toEqual({})
  })
})
