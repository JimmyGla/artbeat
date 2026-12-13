import { describe, it, expect, vi } from 'vitest'
import { readFileSync } from 'node:fs'
import {
  DEFAULT_DESCRIPTION,
  DEFAULT_IMAGE_PATH,
  DEFAULT_TEXT,
  DEFAULT_TITLE,
  HUMAN_LOOKUP_TIMEOUT_MS,
  LOOKUP_TIMEOUT_MS,
  PUBLIC_WEB_ORIGIN,
  escapeHtml,
  exhibitionMeta,
  isValidId,
  lookupMeta,
  lookupTimeoutFor,
  langFromAcceptLanguage,
  previewLang,
  renderMetaTags,
  sharePath,
  shareUrl,
  venueMeta,
  type LookupFetch,
} from '../shareMeta'

/**
 * R8: a pasted /e/:id or /v/:id link must preview in WhatsApp and Telegram.
 * Their crawlers read only the HTML, so these tests pin what the Pages
 * Function puts in <head> — and that it never breaks or stalls the page.
 */

const ORIGIN = 'https://artbeat.pages.dev'
const ID     = '0370a565-c128-42d2-bf34-31488733c3d1'
const URL_E  = `${ORIGIN}/e/${ID}`

const show = {
  id:       ID,
  title:    'Lucio Fontana. Spatial concepts',
  run:      'TEMPORARY',
  startsOn: '2026-10-10T00:00:00.000Z',
  endsOn:   '2027-02-01T00:00:00.000Z',
  imageUrl: 'https://example.org/fontana.jpg',
  venue:    { id: 'v1', name: 'Palazzo Reale' },
}

describe('share links', () => {
  it('are short paths', () => {
    expect(sharePath('exhibition', ID)).toBe(`/e/${ID}`)
    expect(sharePath('venue', 'abc')).toBe('/v/abc')
  })

  it('sit on the public web origin, never capacitor://', () => {
    expect(shareUrl(ORIGIN, 'exhibition', ID)).toBe(URL_E)
    expect(shareUrl(`${ORIGIN}/`, 'venue', 'abc')).toBe(`${ORIGIN}/v/abc`)
    expect(PUBLIC_WEB_ORIGIN).toMatch(/^https:\/\//)
  })

  it("carry the sharer's language when given one", () => {
    expect(shareUrl(ORIGIN, 'exhibition', ID, 'it')).toBe(`${URL_E}?lang=it`)
    expect(shareUrl(ORIGIN, 'venue', 'abc', 'en')).toBe(`${ORIGIN}/v/abc?lang=en`)
  })

  it('accept only id-shaped ids', () => {
    expect(isValidId(ID)).toBe(true)
    for (const bad of ['', '../admin', 'a/b', 'a?b', 'x'.repeat(65), undefined, ['a']]) {
      expect(isValidId(bad), String(bad)).toBe(false)
    }
  })
})

describe('escapeHtml', () => {
  it('escapes everything that could end an attribute or open a tag', () => {
    expect(escapeHtml(`<script>"x" & 'y'</script>`))
      .toBe('&lt;script&gt;&quot;x&quot; &amp; &#39;y&#39;&lt;/script&gt;')
  })
})

describe('exhibitionMeta', () => {
  it('says what, when and where', () => {
    expect(exhibitionMeta(show, ORIGIN, URL_E, 'en')).toEqual({
      lang:        'en',
      title:       'Lucio Fontana. Spatial concepts',
      description: '10 Oct 2026 – 1 Feb 2027 · Palazzo Reale',
      image:       'https://example.org/fontana.jpg',
      url:         URL_E,
    })
  })

  it('handles permanent collections and missing parts', () => {
    const m = exhibitionMeta({ title: 'Collection', run: 'PERMANENT', startsOn: null, endsOn: null, venue: null }, ORIGIN, URL_E, 'en')
    expect(m?.description).toBe('Permanent collection')
    expect(exhibitionMeta({ title: 'X', run: 'TEMPORARY', startsOn: null, endsOn: null }, ORIGIN, URL_E, 'en')?.description)
      .toBe(DEFAULT_TEXT.en.description)
  })

  it('falls back to the site image when the show has none or a bad one', () => {
    const fallback = `${ORIGIN}${DEFAULT_IMAGE_PATH}`
    for (const imageUrl of [null, '', '/relative.jpg', 'javascript:alert(1)', 'not a url']) {
      expect(exhibitionMeta({ ...show, imageUrl }, ORIGIN, URL_E, 'en')?.image, String(imageUrl)).toBe(fallback)
    }
  })

  it('clips very long titles', () => {
    const m = exhibitionMeta({ ...show, title: 'A'.repeat(500) }, ORIGIN, URL_E, 'en')
    expect(m?.title.length).toBe(120)
    expect(m?.title.endsWith('…')).toBe(true)
  })

  it('rejects bodies that are not a show', () => {
    for (const body of [null, 'x', [], {}, { title: '' }, { error: 'Not found' }]) {
      expect(exhibitionMeta(body, ORIGIN, URL_E, 'en')).toBeNull()
    }
  })
})

describe('venueMeta', () => {
  it('says what kind of place and where', () => {
    const m = venueMeta({ name: 'Fondazione Prada', kind: 'FOUNDATION', address: 'Largo Isarco 2, Milano', imageUrl: null }, ORIGIN, `${ORIGIN}/v/x`, 'en')
    expect(m).toEqual({
      lang:        'en',
      title:       'Fondazione Prada',
      description: 'Foundation · Largo Isarco 2, Milano',
      image:       `${ORIGIN}${DEFAULT_IMAGE_PATH}`,
      url:         `${ORIGIN}/v/x`,
    })
    expect(venueMeta({ kind: 'MUSEUM' }, ORIGIN, ORIGIN, 'en')).toBeNull()
  })
})

describe('renderMetaTags', () => {
  it('writes the Open Graph and Twitter tags', () => {
    const html = renderMetaTags(exhibitionMeta(show, ORIGIN, URL_E, 'en')!)
    expect(html).toContain('<title>Lucio Fontana. Spatial concepts · ArtBeat</title>')
    expect(html).toContain('<meta property="og:title" content="Lucio Fontana. Spatial concepts" />')
    expect(html).toContain('<meta property="og:description" content="10 Oct 2026 – 1 Feb 2027 · Palazzo Reale" />')
    expect(html).toContain('<meta property="og:image" content="https://example.org/fontana.jpg" />')
    expect(html).toContain(`<meta property="og:url" content="${URL_E}" />`)
    expect(html).toContain('<meta name="twitter:card" content="summary_large_image" />')
  })

  it('escapes scraped text so it cannot break out of the tag', () => {
    const html = renderMetaTags({
      lang:        'en',
      title:       '"><script>alert(1)</script>',
      description: `Rock & roll <b>'n'</b>`,
      image:       'https://example.org/a.jpg?x="y"',
      url:         URL_E,
    })
    expect(html).not.toContain('<script>')
    expect(html).not.toContain('<b>')
    expect(html).toContain('content="&quot;&gt;&lt;script&gt;alert(1)&lt;/script&gt;"')
    expect(html).toContain('content="Rock &amp; roll &lt;b&gt;&#39;n&#39;&lt;/b&gt;"')
    expect(html).toContain('a.jpg?x=&quot;y&quot;')
  })
})

describe('lookupMeta', () => {
  const ok = (body: unknown): LookupFetch => async () => ({ ok: true, json: async () => body })
  const opts = (fetch: LookupFetch, timeoutMs = 1000, lang: 'it' | 'en' = 'en') =>
    ({ fetch, timeoutMs, origin: ORIGIN, apiOrigin: 'https://api.test/', lang })

  it('fetches the show from the public API', async () => {
    const fetch = vi.fn(ok(show))
    const m = await lookupMeta('exhibition', ID, opts(fetch))
    expect(fetch).toHaveBeenCalledWith(`https://api.test/api/exhibitions/${ID}`, expect.objectContaining({ signal: expect.any(AbortSignal) }))
    expect(m?.url).toBe(`${URL_E}?lang=en`)
    expect(m?.description).toContain('Palazzo Reale')
  })

  it('fetches venues from /api/venues', async () => {
    const fetch = vi.fn(ok({ name: 'Pirelli HangarBicocca', kind: 'FOUNDATION', address: 'Via Chiese 2' }))
    const m = await lookupMeta('venue', 'abc', opts(fetch))
    expect(fetch.mock.calls[0][0]).toBe('https://api.test/api/venues/abc')
    expect(m?.url).toBe(`${ORIGIN}/v/abc?lang=en`)
  })

  it('does not call the API for a bad id', async () => {
    const fetch = vi.fn(ok(show))
    expect(await lookupMeta('exhibition', '../users', opts(fetch))).toBeNull()
    expect(fetch).not.toHaveBeenCalled()
  })

  it('gives up (null) on 404, network error or a bad body', async () => {
    expect(await lookupMeta('exhibition', ID, opts(async () => ({ ok: false, json: async () => ({}) })))).toBeNull()
    expect(await lookupMeta('exhibition', ID, opts(async () => { throw new Error('ECONNRESET') }))).toBeNull()
    expect(await lookupMeta('exhibition', ID, opts(async () => ({ ok: true, json: async () => { throw new SyntaxError('html') } })))).toBeNull()
  })

  it('stops waiting at the timeout when the API is asleep, and aborts the request', async () => {
    let signal: AbortSignal | undefined
    const asleep: LookupFetch = (_url, init) => {
      signal = init.signal
      return new Promise(() => { /* a Render cold start: never answers in time */ })
    }
    const started = Date.now()
    expect(await lookupMeta('exhibition', ID, opts(asleep, 50))).toBeNull()
    expect(Date.now() - started).toBeLessThan(1000)
    expect(signal?.aborted).toBe(true)
  })
})

describe('lookupTimeoutFor', () => {
  it('gives link-preview crawlers the long wait and people the short one', () => {
    for (const ua of ['WhatsApp/2.23.20.0 A', 'TelegramBot (like TwitterBot)', 'facebookexternalhit/1.1', 'Twitterbot/1.0', 'Mozilla/5.0 (compatible; Discordbot/2.0)']) {
      expect(lookupTimeoutFor(ua), ua).toBe(LOOKUP_TIMEOUT_MS)
    }
    expect(lookupTimeoutFor('Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148 Safari/604.1')).toBe(HUMAN_LOOKUP_TIMEOUT_MS)
    expect(lookupTimeoutFor(null)).toBe(HUMAN_LOOKUP_TIMEOUT_MS)
    expect(LOOKUP_TIMEOUT_MS).toBeLessThanOrEqual(3000)
  })
})

describe('index.html', () => {
  const html = readFileSync(new URL('../../../index.html', import.meta.url), 'utf-8')

  it('carries the same generic tags the function falls back to, in Italian', () => {
    expect(html).toContain('<html lang="it">')
    expect(html).toContain('<meta property="og:locale" content="it_IT" />')
    expect(html).toContain('<meta property="og:locale:alternate" content="en_GB" />')
    expect(DEFAULT_TITLE).toBe(DEFAULT_TEXT.it.title)
    expect(html).toContain(`<title>${DEFAULT_TITLE}</title>`)
    expect(html).toContain(`<meta property="og:title" content="${DEFAULT_TITLE}" />`)
    expect(html).toContain(`<meta name="description" content="${DEFAULT_DESCRIPTION}" />`)
    expect(html).toContain(`<meta property="og:image" content="${PUBLIC_WEB_ORIGIN}${DEFAULT_IMAGE_PATH}" />`)
  })
})

describe('preview language (R14)', () => {
  const at = (q: string) => new URL(`${URL_E}${q}`)

  it('takes ?lang= first, whatever the browser says', () => {
    expect(previewLang(at('?lang=en'), 'it-IT,it;q=0.9')).toBe('en')
    expect(previewLang(at('?lang=it'), 'en-GB')).toBe('it')
    expect(previewLang(at('?lang=EN'), null)).toBe('en')
  })

  it('ignores unknown ?lang= values and falls back to Accept-Language, then Italian', () => {
    for (const q of ['?lang=de', '?lang=', '?lang=en-US', '?lang=<script>', '?lang=it&lang=en', '']) {
      const lang = previewLang(at(q), null)
      expect(['it', 'en'], q).toContain(lang)
    }
    expect(previewLang(at('?lang=de'), 'en-US,en;q=0.9')).toBe('en')
    expect(previewLang(at('?lang=xx'), null)).toBe('it')
    expect(previewLang(at(''), 'de-DE,fr;q=0.8')).toBe('it')
  })

  it('reads Accept-Language by q-value', () => {
    expect(langFromAcceptLanguage('de-DE,en;q=0.5,it;q=0.8')).toBe('it')
    expect(langFromAcceptLanguage('en-GB,it;q=0.9')).toBe('en')
    expect(langFromAcceptLanguage('it;q=0,en;q=0.1')).toBe('en')
    expect(langFromAcceptLanguage('fr')).toBeNull()
    expect(langFromAcceptLanguage('')).toBeNull()
    expect(langFromAcceptLanguage(null)).toBeNull()
  })

  it('says dates and generic parts in Italian; show data stays as it is', () => {
    const m = exhibitionMeta(show, ORIGIN, `${URL_E}?lang=it`, 'it')
    expect(m?.title).toBe('Lucio Fontana. Spatial concepts')
    expect(m?.description).toBe('10 ott 2026 – 1 feb 2027 · Palazzo Reale')
    expect(exhibitionMeta({ title: 'Collezione', run: 'PERMANENT', venue: { name: 'Pinacoteca di Brera' } }, ORIGIN, URL_E, 'it')?.description)
      .toBe('Collezione permanente · Pinacoteca di Brera')
    expect(exhibitionMeta({ title: 'X', run: 'TEMPORARY', startsOn: null, endsOn: '2027-02-14T00:00:00.000Z' }, ORIGIN, URL_E, 'it')?.description)
      .toBe('Fino al 14 feb 2027')
    expect(exhibitionMeta({ title: 'X', run: 'TEMPORARY' }, ORIGIN, URL_E, 'it')?.description).toBe(DEFAULT_TEXT.it.description)
    expect(venueMeta({ name: 'Fondazione Prada', kind: 'FOUNDATION', address: 'Largo Isarco 2' }, ORIGIN, URL_E, 'it')?.description)
      .toBe('Fondazione · Largo Isarco 2')
  })

  it('sets og:locale to the preview language, with the other as alternate', () => {
    const it = renderMetaTags(exhibitionMeta(show, ORIGIN, URL_E, 'it')!)
    expect(it).toContain('<meta property="og:locale" content="it_IT" />')
    expect(it).toContain('<meta property="og:locale:alternate" content="en_GB" />')
    const en = renderMetaTags(exhibitionMeta(show, ORIGIN, URL_E, 'en')!)
    expect(en).toContain('<meta property="og:locale" content="en_GB" />')
    expect(en).toContain('<meta property="og:locale:alternate" content="it_IT" />')
  })

  it('keeps the language in og:url, so a re-fetch gets the same language', async () => {
    const fetch: LookupFetch = async () => ({ ok: true, json: async () => show })
    const m = await lookupMeta('exhibition', ID, { fetch, timeoutMs: 1000, origin: ORIGIN, apiOrigin: 'https://api.test', lang: 'it' })
    expect(m?.url).toBe(`${URL_E}?lang=it`)
    expect(m?.description).toBe('10 ott 2026 – 1 feb 2027 · Palazzo Reale')
  })
})
