/**
 * Share links and their link previews (R8).
 *
 * Two consumers, so this module must stay free of DOM, React and Capacitor:
 *
 * - the app, which builds the short URL a Share button sends (`shareUrl`);
 * - the Cloudflare Pages Functions in `client/functions/e` and `client/functions/v`,
 *   which answer `/e/:id` and `/v/:id` with index.html plus per-show
 *   Open Graph tags. WhatsApp and Telegram fetch the page without running
 *   JavaScript, so the tags have to be in the HTML the server sends.
 *
 * Everything that decides *what* the preview says lives here and is unit
 * tested; the functions only do the I/O.
 */

import { dateLabel, venueKindLabel, type RunKind } from './format'
import { isLang, type Lang } from './i18n'

/** Where the web app lives. Used when VITE_SHARE_BASE_URL is not set. */
export const PUBLIC_WEB_ORIGIN = 'https://artbeat.pages.dev'

/** Where the functions read show and venue details from. Public, no key. */
export const PUBLIC_API_ORIGIN = 'https://artbeat-server.onrender.com'

export const SITE_NAME           = 'ArtBeat'
export const DEFAULT_IMAGE_PATH  = '/og-default.png'

/**
 * The generic preview, per language. Italian is the default: index.html
 * carries it, and a preview with no other clue is in Italian (Milan audience).
 */
export const DEFAULT_TEXT: Record<Lang, { title: string; description: string }> = {
  it: {
    title:       "ArtBeat – mostre d'arte a Milano",
    description: 'Le mostre nei musei e nelle gallerie di Milano, su una mappa.',
  },
  en: {
    title:       'ArtBeat – art exhibitions in Milan',
    description: "What's on in Milan's museums and galleries, on a map.",
  },
}
export const PREVIEW_DEFAULT_LANG: Lang = 'it'
export const DEFAULT_TITLE       = DEFAULT_TEXT[PREVIEW_DEFAULT_LANG].title
export const DEFAULT_DESCRIPTION = DEFAULT_TEXT[PREVIEW_DEFAULT_LANG].description

/** Open Graph locale for a language. */
export const OG_LOCALE: Record<Lang, string> = { it: 'it_IT', en: 'en_GB' }

/**
 * How long a preview lookup may take. The API is on Render's free tier and
 * sleeps; a cold start takes 30–60 s, which no crawler or person will wait
 * for. Past this the page is served with the generic tags instead.
 */
export const LOOKUP_TIMEOUT_MS = 3000

/**
 * A person opening the link gets a shorter wait: the tags are for crawlers,
 * and the page loads the show itself once React is up.
 */
export const HUMAN_LOOKUP_TIMEOUT_MS = 1000

export type ShareKind = 'exhibition' | 'venue'

const SHORT_PREFIX: Record<ShareKind, string> = { exhibition: 'e', venue: 'v' }
const API_PATH:     Record<ShareKind, string> = { exhibition: 'exhibitions', venue: 'venues' }

/** `/e/<id>` or `/v/<id>`. */
export function sharePath(kind: ShareKind, id: string): string {
  return `/${SHORT_PREFIX[kind]}/${encodeURIComponent(id)}`
}

/**
 * The public link for a show or venue, on `base` (an origin). With `lang`
 * it carries `?lang=it|en`: preview crawlers rarely send Accept-Language, so
 * the sharer's language travels in the link, and the app opens in it too.
 */
export function shareUrl(base: string, kind: ShareKind, id: string, lang?: Lang): string {
  const url = `${base.replace(/\/+$/, '')}${sharePath(kind, id)}`
  return lang ? `${url}?lang=${lang}` : url
}

/** First of it/en in an Accept-Language header, by q-value; null if neither. */
export function langFromAcceptLanguage(header: string | null | undefined): Lang | null {
  if (!header) return null
  const ranked = header.split(',')
    .map((part, i) => {
      const [tag, ...attrs] = part.trim().split(';')
      const q = attrs.map((a) => a.trim()).find((a) => a.startsWith('q='))
      const weight = q ? Number(q.slice(2)) : 1
      return { base: tag.trim().toLowerCase().split('-')[0], weight: Number.isFinite(weight) ? weight : 0, i }
    })
    .filter((x) => x.weight > 0)
    .sort((a, b) => b.weight - a.weight || a.i - b.i)
  for (const { base } of ranked) if (isLang(base)) return base
  return null
}

/**
 * The language of a link preview: `?lang=` if it is one we have, else the
 * Accept-Language header, else Italian. Unknown `?lang=` values are ignored.
 */
export function previewLang(url: URL, acceptLanguage: string | null | undefined): Lang {
  const q = url.searchParams.get('lang')?.trim().toLowerCase()
  if (isLang(q)) return q
  return langFromAcceptLanguage(acceptLanguage) ?? PREVIEW_DEFAULT_LANG
}

/**
 * Ids are UUIDs. Anything else is not looked up: the id goes into an API URL,
 * and a crafted one must not be able to reach a different endpoint.
 */
export function isValidId(id: unknown): id is string {
  return typeof id === 'string' && /^[A-Za-z0-9-]{1,64}$/.test(id)
}

/** Escapes text for use in HTML content and double-quoted attributes. */
export function escapeHtml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

export interface PageMeta {
  lang:        Lang
  title:       string
  description: string
  /** Absolute URL. */
  image:       string
  /** Absolute canonical URL of the page. */
  url:         string
}

/** The generic tags, in `lang`, when nothing better is known. */
export function defaultMeta(origin: string, url = `${origin}/`, lang: Lang = PREVIEW_DEFAULT_LANG): PageMeta {
  return {
    lang,
    title:       DEFAULT_TEXT[lang].title,
    description: DEFAULT_TEXT[lang].description,
    image:       `${origin}${DEFAULT_IMAGE_PATH}`,
    url,
  }
}

// ─── Building the preview ────────────────────────────────────────────────────

const str = (v: unknown): string | null =>
  typeof v === 'string' && v.trim() ? v.replace(/\s+/g, ' ').trim() : null

const record = (v: unknown): Record<string, unknown> | null =>
  v && typeof v === 'object' && !Array.isArray(v) ? v as Record<string, unknown> : null

/** Only absolute http(s) images: a crawler cannot resolve anything else. */
function imageOr(v: unknown, fallback: string): string {
  const s = str(v)
  if (!s) return fallback
  try {
    const u = new URL(s)
    return u.protocol === 'https:' || u.protocol === 'http:' ? u.toString() : fallback
  } catch {
    return fallback
  }
}

/** Previews cut long text anyway; keep it to something they show whole. */
export function clip(s: string, max = 200): string {
  return s.length <= max ? s : `${s.slice(0, max - 1).trimEnd()}…`
}

const joinParts = (parts: (string | null | undefined)[]) =>
  parts.filter((p): p is string => !!p).join(' · ')

/**
 * Preview for a show, from the body of GET /api/exhibitions/:id.
 * Description is "dates · venue". Null when the body is not a show.
 */
export function exhibitionMeta(body: unknown, origin: string, url: string, lang: Lang): PageMeta | null {
  const ex = record(body)
  const title = str(ex?.title)
  if (!ex || !title) return null

  const run: RunKind = ex.run === 'PERMANENT' ? 'PERMANENT' : 'TEMPORARY'
  const dates = dateLabel({
    run,
    startsOn: str(ex.startsOn),
    endsOn:   str(ex.endsOn),
  }, lang)
  const venue = str(record(ex.venue)?.name)

  return {
    lang,
    title:       clip(title, 120),
    description: clip(joinParts([dates, venue]) || DEFAULT_TEXT[lang].description),
    image:       imageOr(ex.imageUrl, `${origin}${DEFAULT_IMAGE_PATH}`),
    url,
  }
}

/**
 * Preview for a venue, from the body of GET /api/venues/:id.
 * Description is "kind · address". Null when the body is not a venue.
 */
export function venueMeta(body: unknown, origin: string, url: string, lang: Lang): PageMeta | null {
  const v = record(body)
  const name = str(v?.name)
  if (!v || !name) return null

  const kind    = typeof v.kind === 'string' ? venueKindLabel(v.kind, lang) : null
  const address = str(v.address)

  return {
    lang,
    title:       clip(name, 120),
    description: clip(joinParts([kind, address]) || DEFAULT_TEXT[lang].description),
    image:       imageOr(v.imageUrl, `${origin}${DEFAULT_IMAGE_PATH}`),
    url,
  }
}

/**
 * The head tags that replace index.html's generic ones. Every value is
 * escaped: titles and venue names come from scraped pages.
 */
export function renderMetaTags(meta: PageMeta): string {
  const t = escapeHtml(meta.title)
  const d = escapeHtml(meta.description)
  const i = escapeHtml(meta.image)
  const u = escapeHtml(meta.url)
  return [
    `<title>${t} · ${SITE_NAME}</title>`,
    `<meta name="description" content="${d}" />`,
    `<link rel="canonical" href="${u}" />`,
    `<meta property="og:site_name" content="${SITE_NAME}" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:locale" content="${OG_LOCALE[meta.lang]}" />`,
    `<meta property="og:locale:alternate" content="${OG_LOCALE[meta.lang === 'it' ? 'en' : 'it']}" />`,
    `<meta property="og:title" content="${t}" />`,
    `<meta property="og:description" content="${d}" />`,
    `<meta property="og:image" content="${i}" />`,
    `<meta property="og:url" content="${u}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${t}" />`,
    `<meta name="twitter:description" content="${d}" />`,
    `<meta name="twitter:image" content="${i}" />`,
  ].join('\n    ')
}

/**
 * The elements in index.html that `renderMetaTags` replaces. The function
 * removes these and appends the rendered block to <head>, so a page never
 * carries two og:title tags (crawlers disagree on which one wins).
 */
export const REPLACED_HEAD_SELECTORS = [
  'title',
  'meta[name="description"]',
  'link[rel="canonical"]',
  'meta[property^="og:"]',
  'meta[name^="twitter:"]',
] as const

// ─── Fetching ────────────────────────────────────────────────────────────────

/** The subset of fetch the lookup needs, so tests can pass a fake. */
export type LookupFetch = (
  url: string,
  init: { signal: AbortSignal; headers: Record<string, string> },
) => Promise<{ ok: boolean; json(): Promise<unknown> }>

export interface LookupOptions {
  fetch:     LookupFetch
  apiOrigin: string
  /** Origin the page is served from, for absolute image and page URLs. */
  origin:    string
  timeoutMs: number
  /** Language of the preview's own words; show data stays as it is. */
  lang:      Lang
}

/**
 * Looks up a show or venue and builds its preview.
 *
 * Returns null — meaning "serve the generic tags" — on a bad id, a 404, any
 * error, an unexpected body, or when the API takes longer than `timeoutMs`.
 * Never throws, never waits past the timeout.
 */
export async function lookupMeta(kind: ShareKind, id: unknown, opts: LookupOptions): Promise<PageMeta | null> {
  if (!isValidId(id)) return null

  const apiUrl = `${opts.apiOrigin.replace(/\/+$/, '')}/api/${API_PATH[kind]}/${id}`
  // The language stays in og:url: crawlers that re-fetch the canonical URL
  // must get the same language back.
  const url    = shareUrl(opts.origin, kind, id, opts.lang)
  const ctrl   = new AbortController()
  let timer: ReturnType<typeof setTimeout> | undefined

  const timedOut = new Promise<null>((resolve) => {
    timer = setTimeout(() => { ctrl.abort(); resolve(null) }, opts.timeoutMs)
  })

  const load = async (): Promise<PageMeta | null> => {
    const res = await opts.fetch(apiUrl, { signal: ctrl.signal, headers: { accept: 'application/json' } })
    if (!res.ok) return null
    const body = await res.json()
    return kind === 'exhibition'
      ? exhibitionMeta(body, opts.origin, url, opts.lang)
      : venueMeta(body, opts.origin, url, opts.lang)
  }

  try {
    return await Promise.race([load(), timedOut])
  } catch {
    return null
  } finally {
    if (timer !== undefined) clearTimeout(timer)
  }
}

/**
 * Link-preview crawlers. They get the full timeout; anyone else gets the
 * short one. Missing a crawler here only shortens its wait, it never drops
 * the tags.
 */
const PREVIEW_BOT = /WhatsApp|TelegramBot|facebookexternalhit|Facebot|Twitterbot|Slackbot|Discordbot|LinkedInBot|SkypeUriPreview|Applebot|redditbot|Embedly|Pinterest|vkShare|Viber|Signal|bot|crawler|spider/i

export function lookupTimeoutFor(userAgent: string | null | undefined): number {
  return userAgent && PREVIEW_BOT.test(userAgent) ? LOOKUP_TIMEOUT_MS : HUMAN_LOOKUP_TIMEOUT_MS
}
