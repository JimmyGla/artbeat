/**
 * Per-site detail parsers that work on the page's HTML string.
 *
 * Selector hints (sources.ts) run inside the browser, so a test can only check
 * them with a browser. These run on `page.content()` at scrape time and on a
 * saved fixture in tests: the same function either way, so a passing test says
 * something about the nightly crawl. Use one only where a site's template is
 * fixed and simple; the generic path stays the fallback for anything missed.
 */

import { joinTitleLines } from './extractors'

/** What a site parser can establish. Empty fields fall through to the generic path. */
export interface DetailFields {
  /** The show's name, lines already joined. */
  title?: string
  /** The raw run text ("Dal 6 ottobre 2026 al 14 febbraio 2027"), for the date parser. */
  dates?: string
}

const NAMED_ENTITIES: Record<string, string> = {
  amp: '&', quot: '"', apos: "'", nbsp: ' ', lt: '<', gt: '>',
  rsquo: '’', lsquo: '‘', rdquo: '”', ldquo: '“', ndash: '–', mdash: '—', hellip: '…',
}

function decodeEntities(s: string): string {
  return s.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (whole, code: string) => {
    if (code[0] === '#') {
      const n = code[1].toLowerCase() === 'x' ? parseInt(code.slice(2), 16) : parseInt(code.slice(1), 10)
      return Number.isFinite(n) ? String.fromCodePoint(n) : whole
    }
    return NAMED_ENTITIES[code.toLowerCase()] ?? whole
  })
}

/** Visible text of an HTML fragment: <br> becomes a line break, other tags go. */
function textOf(fragment: string): string {
  return decodeEntities(
    fragment
      .replace(/<br\s*\/?>/gi, '\n')
      .replace(/<[^>]+>/g, ''),
  )
    .split('\n')
    .map((line) => line.replace(/\s+/g, ' ').trim())
    .filter(Boolean)
    .join('\n')
}

/**
 * Pinacoteca di Brera and Palazzo Citterio: one WordPress theme (by VIVA!) for
 * both sites. A show page opens with
 *
 *   <div id="mostre-title"> … <h1>Name</h1>
 *     <span class="font-bold block">Dal 6 ottobre 2026 al 14 febbraio 2027</span>
 *
 * No Event JSON-LD, and og:title carries " | Pinacoteca di Brera", so the hero
 * block is the reliable source for both fields.
 */
export function parseGrandeBreraDetail(html: string): DetailFields {
  const at = html.indexOf('id="mostre-title"')
  if (at < 0) return {}
  const hero = html.slice(at, at + 4000)
  const m = hero.match(/<h1[^>]*>([\s\S]*?)<\/h1>\s*<span[^>]*>([\s\S]*?)<\/span>/i)
  if (!m) return {}
  return {
    title: joinTitleLines(textOf(m[1])) || undefined,
    dates: textOf(m[2]).replace(/\n/g, ' ') || undefined,
  }
}

/**
 * Biblioteca Nazionale Braidense (bibliotecabraidense.org, same agency, a
 * different theme). The hero box reads
 *
 *   <div class="mostre-archive-content"> <div>In corso</div>
 *     <div class="dates font-bold">02.10 2026 - 10.01 2027</div>
 *     <div class="location">Sala Maria Teresa</div> <h1>Name</h1>
 */
export function parseBraidenseDetail(html: string): DetailFields {
  const at = html.indexOf('mostre-archive-content')
  if (at < 0) return {}
  const hero = html.slice(at, at + 4000)
  const dates = hero.match(/<div class="dates[^"]*"[^>]*>([\s\S]*?)<\/div>/i)
  const title = hero.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i)
  return {
    title: title ? joinTitleLines(textOf(title[1])) || undefined : undefined,
    dates: dates ? textOf(dates[1]).replace(/\n/g, ' ') || undefined : undefined,
  }
}
