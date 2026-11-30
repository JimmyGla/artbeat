import { describe, it, expect, vi } from 'vitest'
import { readFileSync } from 'node:fs'
import {
  DEFAULT_DESCRIPTION,
  DEFAULT_IMAGE_PATH,
  DEFAULT_TITLE,
  HUMAN_LOOKUP_TIMEOUT_MS,
  LOOKUP_TIMEOUT_MS,
  PUBLIC_WEB_ORIGIN,
  escapeHtml,
  exhibitionMeta,
  isValidId,
  lookupMeta,
  lookupTimeoutFor,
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
    expect(exhibitionMeta(show, ORIGIN, URL_E)).toEqual({
      title:       'Lucio Fontana. Spatial concepts',
      description: '10 Oct 2026 – 1 Feb 2027 · Palazzo Reale',
      image:       'https://example.org/fontana.jpg',
      url:         URL_E,
    })
  })

  it('handles permanent collections and missing parts', () => {
    const m = exhibitionMeta({ title: 'Collection', run: 'PERMANENT', startsOn: null, endsOn: null, venue: null }, ORIGIN, URL_E)
    expect(m?.description).toBe('Permanent collection')
    expect(exhibitionMeta({ title: 'X', run: 'TEMPORARY', startsOn: null, endsOn: null }, ORIGIN, URL_E)?.description)
      .toBe(DEFAULT_DESCRIPTION)
  })

  it('falls back to the site image when the show has none or a bad one', () => {
    const fallback = `${ORIGIN}${DEFAULT_IMAGE_PATH}`
    for (const imageUrl of [null, '', '/relative.jpg', 'javascript:alert(1)', 'not a url']) {
      expect(exhibitionMeta({ ...show, imageUrl }, ORIGIN, URL_E)?.image, String(imageUrl)).toBe(fallback)
    }
  })

  it('clips very long titles', () => {
    const m = exhibitionMeta({ ...show, title: 'A'.repeat(500) }, ORIGIN, URL_E)
    expect(m?.title.length).toBe(120)
    expect(m?.title.endsWith('…')).toBe(true)
  })

  it('rejects bodies that are not a show', () => {
    for (const body of [null, 'x', [], {}, { title: '' }, { error: 'Not found' }]) {
      expect(exhibitionMeta(body, ORIGIN, URL_E)).toBeNull()
    }
  })
})

describe('venueMeta', () => {
  it('says what kind of place and where', () => {
    const m = venueMeta({ name: 'Fondazione Prada', kind: 'FOUNDATION', address: 'Largo Isarco 2, Milano', imageUrl: null }, ORIGIN, `${ORIGIN}/v/x`)
    expect(m).toEqual({
      title:       'Fondazione Prada',
      description: 'Foundation · Largo Isarco 2, Milano',
      image:       `${ORIGIN}${DEFAULT_IMAGE_PATH}`,
      url:         `${ORIGIN}/v/x`,
    })
    expect(venueMeta({ kind: 'MUSEUM' }, ORIGIN, ORIGIN)).toBeNull()
  })
})

describe('renderMetaTags', () => {
  it('writes the Open Graph and Twitter tags', () => {
    const html = renderMetaTags(exhibitionMeta(show, ORIGIN, URL_E)!)
    expect(html).toContain('<title>Lucio Fontana. Spatial concepts · ArtBeat</title>')
    expect(html).toContain('<meta property="og:title" content="Lucio Fontana. Spatial concepts" />')
    expect(html).toContain('<meta property="og:description" content="10 Oct 2026 – 1 Feb 2027 · Palazzo Reale" />')
    expect(html).toContain('<meta property="og:image" content="https://example.org/fontana.jpg" />')
    expect(html).toContain(`<meta property="og:url" content="${URL_E}" />`)
    expect(html).toContain('<meta name="twitter:card" content="summary_large_image" />')
  })

  it('escapes scraped text so it cannot break out of the tag', () => {
    const html = renderMetaTags({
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
  const opts = (fetch: LookupFetch, timeoutMs = 1000) => ({ fetch, timeoutMs, origin: ORIGIN, apiOrigin: 'https://api.test/' })

  it('fetches the show from the public API', async () => {
    const fetch = vi.fn(ok(show))
    const m = await lookupMeta('exhibition', ID, opts(fetch))
    expect(fetch).toHaveBeenCalledWith(`https://api.test/api/exhibitions/${ID}`, expect.objectContaining({ signal: expect.any(AbortSignal) }))
    expect(m?.url).toBe(URL_E)
    expect(m?.description).toContain('Palazzo Reale')
  })

  it('fetches venues from /api/venues', async () => {
    const fetch = vi.fn(ok({ name: 'Pirelli HangarBicocca', kind: 'FOUNDATION', address: 'Via Chiese 2' }))
    const m = await lookupMeta('venue', 'abc', opts(fetch))
    expect(fetch.mock.calls[0][0]).toBe('https://api.test/api/venues/abc')
    expect(m?.url).toBe(`${ORIGIN}/v/abc`)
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

  it('carries the same generic tags the function falls back to', () => {
    expect(html).toContain(`<title>${DEFAULT_TITLE}</title>`)
    expect(html).toContain(`<meta property="og:title" content="${DEFAULT_TITLE}" />`)
    expect(html).toContain(`<meta name="description" content="${DEFAULT_DESCRIPTION}" />`)
    expect(html).toContain(`<meta property="og:image" content="${PUBLIC_WEB_ORIGIN}${DEFAULT_IMAGE_PATH}" />`)
  })
})
