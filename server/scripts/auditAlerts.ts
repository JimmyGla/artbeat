/**
 * Named alerts for the nightly audit.
 *
 * The audit's percentages say *how much* is wrong; these say *what*, so the
 * nightly log points straight at the venue or show to fix. Two checks:
 *
 *   • a real venue with zero current shows (a source stopped matching, or the
 *     venue is between shows and someone should confirm it);
 *   • a current show with no `artForms` (it gets no colour, no pin icon and
 *     never matches an art-form filter).
 *
 * "Current" is whatever `stillOn` lets through, i.e. what the app shows. The
 * caller does that filtering in the query; this module stays pure so it can be
 * tested without a database. Alerts are warnings: they never fail the run —
 * the thresholds in `auditData.ts` do that.
 */

export interface VenueShowCount {
  venue: string
  /** Shows visible in the app right now (`stillOn`). */
  currentShows: number
}

export interface CurrentShow {
  title: string
  venue: string
  artFormCount: number
}

export interface AuditAlerts {
  /** Venue names, sorted. */
  venuesWithoutShows: string[]
  /** Shows without an art form, sorted by venue then title. */
  showsWithoutArtForm: { title: string; venue: string }[]
  /** Size of the population the art-form alert was checked against. */
  currentShowCount: number
}

export const ALERTS_HEADER = 'Audit alerts'

export function findAlerts(venues: VenueShowCount[], shows: CurrentShow[]): AuditAlerts {
  const byName = (a: string, b: string) => a.localeCompare(b)
  return {
    venuesWithoutShows: venues
      .filter((v) => v.currentShows === 0)
      .map((v) => v.venue)
      .sort(byName),
    showsWithoutArtForm: shows
      .filter((s) => s.artFormCount === 0)
      .map(({ title, venue }) => ({ title, venue }))
      .sort((a, b) => byName(a.venue, b.venue) || byName(a.title, b.title)),
    currentShowCount: shows.length,
  }
}

export function alertCount(alerts: AuditAlerts): number {
  return alerts.venuesWithoutShows.length + alerts.showsWithoutArtForm.length
}

/**
 * Log lines for one city. Every alert line starts with `⚠ ALERT` so it can be
 * grepped out of the log; the block starts with `ALERTS_HEADER`.
 */
export function formatAlerts(city: string, alerts: AuditAlerts): string[] {
  const lines = [`${ALERTS_HEADER} — ${city}`]
  if (alertCount(alerts) === 0) {
    lines.push('   ✓ no alerts')
    return lines
  }
  const { venuesWithoutShows: venues, showsWithoutArtForm: shows } = alerts
  if (venues.length) {
    lines.push(`   ⚠ ALERT venues with zero current shows: ${venues.length}`)
    venues.forEach((v) => lines.push(`       - ${v}`))
  }
  if (shows.length) {
    lines.push(`   ⚠ ALERT shows missing artForms: ${shows.length} of ${alerts.currentShowCount}`)
    shows.forEach((s) => lines.push(`       - ${s.title} (${s.venue})`))
  }
  return lines
}
