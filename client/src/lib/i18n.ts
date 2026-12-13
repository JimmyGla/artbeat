import { en, type MessageKey } from '../locales/en'
import { it } from '../locales/it'

/**
 * The UI language (R14): a small typed dictionary, not a library.
 *
 * Two languages, Italian and English. The words live in src/locales/; this
 * module picks the language, remembers it, keeps `<html lang>` in step and
 * fills `{name}` placeholders. React components read it through `useT()`
 * (hooks/useT.ts), which re-renders them when the language changes; plain
 * modules (format.ts, coldStart.ts, api.ts) call `t()` directly.
 *
 * No DOM types are used here on purpose: format.ts imports this module, and
 * format.ts is also bundled into the Cloudflare Pages Functions (functions/),
 * which run in the Workers runtime. There every browser global is missing, so
 * the current language is never relied on: the share-preview function picks
 * its language per request (?lang=, then Accept-Language, then Italian; see
 * previewLang in shareMeta.ts) and passes it to the format helpers explicitly.
 *
 * Show data from the API (titles, descriptions, venue names) is never
 * translated: it is shown as the source wrote it. The fixed labels the API
 * sends as data (art forms, cities, countries) get Italian names in
 * lib/dataNames.ts.
 */

export type Lang = 'it' | 'en'
export type { MessageKey }

/** Order of the switch: Italian first, it is a Milan app. */
export const LANGS: readonly Lang[] = ['it', 'en']

/**
 * localStorage key for the chosen language. Strictly necessary, like the
 * city: listed on the privacy page ("What is stored on your device").
 */
export const LANG_KEY = 'artbeat.lang'

const DICTIONARIES: Record<Lang, Record<MessageKey, string>> = { en, it }

/** Intl locale for dates and numbers. en-GB: day-first dates, as before. */
export function localeOf(lang: Lang): string {
  return lang === 'it' ? 'it-IT' : 'en-GB'
}

/**
 * Italian when the browser's preference list puts Italian ahead of English,
 * otherwise English. `['de', 'it']` is Italian; `['en-US', 'it']` and
 * `['fr']` are English.
 */
export function detectLang(languages: readonly string[] | undefined | null): Lang {
  for (const tag of languages ?? []) {
    const base = tag.toLowerCase().split('-')[0]
    if (base === 'it') return 'it'
    if (base === 'en') return 'en'
  }
  return 'en'
}

export function isLang(value: unknown): value is Lang {
  return value === 'it' || value === 'en'
}

// ─── Browser globals, typed loosely so this compiles without the DOM lib ──────

interface StorageLike {
  getItem(key: string): string | null
  setItem(key: string, value: string): void
}

interface BrowserGlobals {
  localStorage?: StorageLike
  navigator?:    { languages?: readonly string[]; language?: string }
  document?:     { documentElement?: { lang: string } }
}

const browser = globalThis as unknown as BrowserGlobals

function readStoredLang(): Lang | null {
  try {
    const v = browser.localStorage?.getItem(LANG_KEY)
    return isLang(v) ? v : null
  } catch {
    return null // storage disabled (private mode, sandboxed iframe)
  }
}

function browserLanguages(): readonly string[] | undefined {
  const nav = browser.navigator
  if (!nav) return undefined
  if (nav.languages && nav.languages.length > 0) return nav.languages
  return nav.language ? [nav.language] : undefined
}

/** The saved choice if there is one, else the browser's preference. */
export function initialLang(): Lang {
  return readStoredLang() ?? detectLang(browserLanguages())
}

// ─── Current language (a tiny external store for useSyncExternalStore) ────────

let current: Lang = initialLang()
const listeners = new Set<() => void>()

export function getLang(): Lang {
  return current
}

export function subscribe(listener: () => void): () => void {
  listeners.add(listener)
  return () => { listeners.delete(listener) }
}

/** Point `<html lang>` at the language, for screen readers and hyphenation. */
export function applyDocumentLang(lang: Lang = current): void {
  const root = browser.document?.documentElement
  if (root) root.lang = lang
}

/**
 * Switch language. Saved on the device unless `persist` is false (tests, and
 * nothing else: a choice the user made should survive a reload).
 */
export function setLang(lang: Lang, { persist = true }: { persist?: boolean } = {}): void {
  if (persist) {
    try { browser.localStorage?.setItem(LANG_KEY, lang) } catch { /* not saved; still switches */ }
  }
  applyDocumentLang(lang)
  if (lang === current) return
  current = lang
  listeners.forEach((l) => l())
}

/**
 * `?lang=it` / `?lang=en` from a URL query string, or null for anything else.
 * Shared links carry the sharer's language (see shareMeta.ts), so the
 * preview and the page the recipient opens agree.
 */
export function parseLangParam(search: string | null | undefined): Lang | null {
  if (!search) return null
  try {
    const v = new URLSearchParams(search).get('lang')?.trim().toLowerCase()
    return isLang(v) ? v : null
  } catch {
    return null
  }
}

/**
 * Honour `?lang=` on load: used for this visit, but saved only when the
 * device has no choice of its own yet — a link someone sent must not undo a
 * language the user picked.
 */
export function adoptUrlLang(search: string | null | undefined): void {
  const fromUrl = parseLangParam(search)
  if (fromUrl) setLang(fromUrl, { persist: readStoredLang() === null })
}

// ─── Lookup ───────────────────────────────────────────────────────────────────

export type Params = Record<string, string | number>

/** Keys that come in a `_one` / `_other` pair, named without the suffix. */
export type PluralKey = {
  [K in MessageKey]: K extends `${infer Base}_one` ? Base : never
}[MessageKey]

function fill(text: string, params?: Params): string {
  if (!params) return text
  return text.replace(/\{(\w+)\}/g, (whole, name: string) =>
    name in params ? String(params[name]) : whole,
  )
}

/**
 * The text for `key` in `lang`. Falls back to English, never to the key: a
 * raw key on screen is worse than the other language. TypeScript makes a
 * missing Italian key a compile error, so the fallback is a safety net only.
 */
export function translate(lang: Lang, key: MessageKey, params?: Params): string {
  const text = DICTIONARIES[lang][key] ?? en[key]
  return fill(text, params)
}

/** Count-dependent text; `{n}` is filled with the count. */
export function translatePlural(lang: Lang, key: PluralKey, n: number, params?: Params): string {
  const form = (n === 1 ? `${key}_one` : `${key}_other`) as MessageKey
  return translate(lang, form, { n: formatNumber(lang, n), ...params })
}

export function formatNumber(lang: Lang, n: number, options?: Intl.NumberFormatOptions): string {
  return new Intl.NumberFormat(localeOf(lang), options).format(n)
}

/** `translate` in the current language, for code outside React. */
export function t(key: MessageKey, params?: Params): string {
  return translate(current, key, params)
}

/** `translatePlural` in the current language. */
export function tn(key: PluralKey, n: number, params?: Params): string {
  return translatePlural(current, key, n, params)
}

/** Both dictionaries, for tests. */
export const __dictionaries = DICTIONARIES
