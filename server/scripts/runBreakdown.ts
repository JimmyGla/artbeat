/**
 * Temporary vs permanent counts per venue.
 *
 * Permanent collections are curated and never expire, so counting them with
 * the temporary shows pads coverage (T4). Pure so it can be tested without a
 * database; `auditData.ts` prints the result.
 */

export interface RunRow {
  venue: string
  run: 'TEMPORARY' | 'PERMANENT'
}

export interface VenueRunCounts {
  venue: string
  temporary: number
  permanent: number
}

/** One row per venue; most temporary shows first, then by name. */
export function countRunsByVenue(rows: RunRow[]): VenueRunCounts[] {
  const byVenue = new Map<string, VenueRunCounts>()
  for (const { venue, run } of rows) {
    const c = byVenue.get(venue) ?? { venue, temporary: 0, permanent: 0 }
    if (run === 'PERMANENT') c.permanent++
    else c.temporary++
    byVenue.set(venue, c)
  }
  return [...byVenue.values()].sort(
    (a, b) => b.temporary - a.temporary || a.venue.localeCompare(b.venue),
  )
}

export function formatRunBreakdown(counts: VenueRunCounts[]): string[] {
  const temporary = counts.reduce((n, c) => n + c.temporary, 0)
  const permanent = counts.reduce((n, c) => n + c.permanent, 0)
  const width = Math.max(5, ...counts.map((c) => c.venue.length))
  return [
    `   temporary vs permanent (coverage counts temporary only)`,
    `   ${'venue'.padEnd(width)}  temp  perm`,
    ...counts.map((c) => `   ${c.venue.padEnd(width)}  ${String(c.temporary).padStart(4)}  ${String(c.permanent).padStart(4)}`),
    `   ${'total'.padEnd(width)}  ${String(temporary).padStart(4)}  ${String(permanent).padStart(4)}`,
  ]
}
