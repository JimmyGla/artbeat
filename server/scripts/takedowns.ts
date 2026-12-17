/**
 * What one run's source health says about a row. Kept apart from reconcile.ts,
 * which runs on import, so the rules can be tested without a database.
 */

export interface SourceHealth {
  label: string
  linkCount: number
  events: number
  /** The listing hit the per-source cap, so we saw a page, not everything. */
  capped?: boolean
  ranAt: string
}

/** Did the source work at all this run? Zero links or zero events is our failure. */
const worked = (h: SourceHealth) => h.linkCount > 0 && h.events > 0

/**
 * Is a show missing from this source probably gone? Only if the source both
 * worked AND showed us its whole programme. A capped listing is a slice: when
 * the scraper stopped at its link cap, a show past the cut would otherwise look
 * withdrawn within three runs even though it is still open.
 */
export const absenceCounts = (h: SourceHealth) => worked(h) && !h.capped

/**
 * Should an automatic takedown be undone? Yes, once the row's own source worked
 * and listed it again this run.
 *
 * A capped listing is enough here. What it leaves out proves nothing, but a
 * show it does include was read from its own page this run.
 *
 * `hiddenAt` marks a row a person hid on purpose. Its source usually still
 * lists it (that is why it had to be hidden), so being seen changes nothing.
 */
export function shouldRestore(
  row: { sourceName: string | null; lastSeenAt: Date | null; withdrawnAt: Date | null; hiddenAt: Date | null },
  health: SourceHealth[],
): boolean {
  if (!row.withdrawnAt || row.hiddenAt || !row.lastSeenAt) return false
  const source = health.find((h) => h.label === row.sourceName)
  return !!source && worked(source) && row.lastSeenAt >= new Date(source.ranAt)
}
