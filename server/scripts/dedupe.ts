/**
 * How reconcile decides two rows are the same show: same venue (the caller
 * groups by it), similar title, coinciding run. Kept apart from reconcile.ts,
 * which runs on import, so the rules can be tested without a database.
 */

import { normalizeForMatch } from './venues'

/** Aggregators append their own name and boilerplate; strip it before comparing. */
export function titleKey(title: string): string {
  return normalizeForMatch(title)
    .replace(/\s*-\s*(mostra|mostre|exhibition)\s*-\s*/g, ' ')
    .replace(/\s*-\s*milano\s*-\s*/g, ' ')
    .replace(/\s*-\s*(arte\.it|milanotoday)\s*$/g, '')
    .replace(/[^a-z0-9 ]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .split(' ')
    .slice(0, 6)          // first six words carry the identity
    .join(' ')
}

/**
 * Do two runs coincide?
 *
 * Permanent runs have no dates by definition, so a date test can never group
 * them — which is how a typo fix in the seed file produced two copies of the
 * Castello Sforzesco collection that nothing could merge. Two permanent runs at
 * the same venue with the same title ARE the same thing; date overlap only
 * makes sense between temporary ones.
 */
export const overlaps = (
  a: { run: string; startsOn: Date | null; endsOn: Date | null },
  b: { run: string; startsOn: Date | null; endsOn: Date | null },
) => {
  if (a.run === 'PERMANENT' && b.run === 'PERMANENT') return true
  if (a.run !== b.run) return false
  // A run listed by its closing date only ("Fino al …", Triennale) began at
  // some unknown point before it ends, so treat its start as open.
  const OPEN = new Date(0)
  const aStart = a.startsOn ?? (a.endsOn ? OPEN : null)
  const bStart = b.startsOn ?? (b.endsOn ? OPEN : null)
  if (!aStart || !bStart) return false
  const aEnd = a.endsOn ?? aStart
  const bEnd = b.endsOn ?? bStart
  return aStart <= bEnd && bStart <= aEnd
}

/**
 * Similarity of two normalised titles, 0–1, by edit distance.
 *
 * Key-based grouping cannot catch a typo: fixing "Castelo" → "Castello" in the
 * seed file produced two rows whose keys differed by one character and so were
 * never compared. Edit distance handles that, while still keeping genuinely
 * different shows apart — they differ by far more than a character or two.
 */
export function similarity(a: string, b: string): number {
  if (a === b) return 1
  if (!a.length || !b.length) return 0

  // Iterative Levenshtein with a single row; titles are short.
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i)
  for (let i = 1; i <= a.length; i++) {
    const curr = [i]
    for (let j = 1; j <= b.length; j++) {
      curr[j] = Math.min(
        prev[j] + 1,
        curr[j - 1] + 1,
        prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1),
      )
    }
    prev = curr
  }
  return 1 - prev[b.length] / Math.max(a.length, b.length)
}

/** Above this, two titles at the same venue are the same show. */
export const TITLE_SIMILARITY = 0.9

/** Words that say nothing about which show it is. */
const STOPWORDS = new Set([
  'il', 'lo', 'la', 'le', 'gli', 'un', 'una', 'uno', 'di', 'da', 'in', 'su', 'per', 'con', 'tra', 'fra',
  'del', 'dello', 'della', 'dei', 'degli', 'delle', 'al', 'allo', 'alla', 'ai', 'agli', 'alle',
  'dal', 'dalla', 'dai', 'dagli', 'nel', 'nella', 'nei', 'negli', 'sul', 'sulla', 'ed', 'od',
  'the', 'of', 'and', 'an', 'to', 'at', 'on', 'for',
])

/** Numbers written either way ("100 anni" / "Cento anni") compare equal. */
const NUMERALS: Record<string, string> = {
  '1': 'uno', '2': 'due', '3': 'tre', '4': 'quattro', '5': 'cinque', '6': 'sei', '7': 'sette',
  '8': 'otto', '9': 'nove', '10': 'dieci', '20': 'venti', '50': 'cinquanta', '100': 'cento', '1000': 'mille',
}

/** Content words of a title: normalised, numerals spelled out, no stopwords or one-letter words. */
function titleWords(title: string): Set<string> {
  return new Set(
    normalizeForMatch(title)
      .replace(/[^a-z0-9 ]/g, ' ')
      .split(/\s+/)
      .map((w) => NUMERALS[w] ?? w)
      .filter((w) => w.length > 1 && !STOPWORDS.has(w)),
  )
}

/**
 * Does the longer title contain every content word of the shorter one?
 * Word order is free (a venue and an aggregator reorder subtitles), but a
 * single different content word ("ritratto" / "paesaggio") keeps two shows
 * apart. Titles of fewer than three content words never match this way.
 */
export function wordsContained(a: string, b: string): boolean {
  const wa = titleWords(a)
  const wb = titleWords(b)
  const [small, large] = wa.size <= wb.size ? [wa, wb] : [wb, wa]
  if (small.size < 3) return false
  for (const w of small) if (!large.has(w)) return false
  return true
}

const DAY_MS = 86_400_000

type Run = { run: string; startsOn: Date | null; endsOn: Date | null }

/**
 * Do two temporary runs (nearly) coincide: same closing day, openings at most
 * a week apart? Stricter than `overlaps`, to make up for the looser title test
 * it guards.
 */
export function sameRun(a: Run, b: Run): boolean {
  if (a.run !== 'TEMPORARY' || b.run !== 'TEMPORARY') return false
  if (!a.endsOn || !b.endsOn || a.endsOn.getTime() !== b.endsOn.getTime()) return false
  // One side may know only the closing date ("Fino al …").
  if (!a.startsOn || !b.startsOn) return true
  return Math.abs(a.startsOn.getTime() - b.startsOn.getTime()) <= 7 * DAY_MS
}

type ShowRow = Run & { title: string }

/**
 * Are two rows at the same venue the same show?
 *
 * Near-identical titles with overlapping runs, as before; or, when the runs
 * coincide almost to the day, one title containing every content word of the
 * other. A venue and
 * an aggregator word a show differently: Brera's "100 ANNI PER BRERA. Doni e
 * acquisti degli Amici" is arte.it's "Cento anni per Brera. Acquisti e doni
 * degli Amici", and the Braidense's "L’isola del giorno prima" is arte.it's
 * "L’isola del giorno prima. Libri, mari e macchine del sapere". Edit distance
 * keeps both pairs apart; contained words plus the same dates do not.
 */
export function sameShow(a: ShowRow, b: ShowRow): boolean {
  if (!overlaps(a, b)) return false
  if (similarity(titleKey(a.title), titleKey(b.title)) >= TITLE_SIMILARITY) return true
  return sameRun(a, b) && wordsContained(a.title, b.title)
}

/**
 * Group one venue's rows into shows: a row joins a group when it is the same
 * show as any row already in it, and a row that matches two groups joins them.
 */
export function clusterShows<T extends ShowRow>(rows: T[]): T[][] {
  const clusters: T[][] = []
  for (const row of rows) {
    const hits = clusters.filter((c) => c.some((x) => sameShow(x, row)))
    if (!hits.length) { clusters.push([row]); continue }
    const [first, ...rest] = hits
    first.push(row)
    for (const other of rest) {
      first.push(...other)
      clusters.splice(clusters.indexOf(other), 1)
    }
  }
  return clusters
}
