/**
 * Per-source scrape report: rows found / upserted / failed for each source.
 *
 * Pure so it can be tested without a browser or a database. `scrapeEvents.ts`
 * collects the outcomes and prints this block; `refresh.sh` echoes it into the
 * workflow log.
 */

export type UpsertOutcome = 'inserted' | 'updated' | 'failed'

export interface SourceReportRow {
  label: string
  /** Listing links matched on the source's index page. */
  links: number
  /** Events parsed from detail pages ("found"). */
  found: number
  /** Found events dropped as duplicates of another event in the same run. */
  duplicates: number
  /** Inserted or updated in the database. */
  upserted: number
  /** Upsert threw and the row was skipped. */
  failed: number
}

export interface SourceReportInput {
  label: string
  linkCount: number
  events: { source: string }[]
}

/**
 * @param sources   what each source's scrape returned
 * @param outcomes  upsert result per source label, one entry per unique event
 */
export function buildSourceReport(
  sources: SourceReportInput[],
  outcomes: ReadonlyMap<string, UpsertOutcome[]>,
): SourceReportRow[] {
  return sources.map(({ label, linkCount, events }) => {
    const results = outcomes.get(label) ?? []
    const failed = results.filter(o => o === 'failed').length
    return {
      label,
      links: linkCount,
      found: events.length,
      duplicates: events.length - results.length,
      upserted: results.length - failed,
      failed,
    }
  })
}

/** Fixed-width table, one line per source plus a total. */
export function formatSourceReport(rows: SourceReportRow[]): string {
  const width = Math.max(18, ...rows.map(r => r.label.length))
  const num = (n: number) => String(n).padStart(8)
  const line = (label: string, r: Omit<SourceReportRow, 'label'>) =>
    `   ${label.padEnd(width)}${num(r.links)}${num(r.found)}${num(r.duplicates)}${num(r.upserted)}${num(r.failed)}`
  const total = rows.reduce(
    (t, r) => ({
      links: t.links + r.links,
      found: t.found + r.found,
      duplicates: t.duplicates + r.duplicates,
      upserted: t.upserted + r.upserted,
      failed: t.failed + r.failed,
    }),
    { links: 0, found: 0, duplicates: 0, upserted: 0, failed: 0 },
  )
  return [
    'Per-source scrape report',
    `   ${'source'.padEnd(width)}${'links'.padStart(8)}${'found'.padStart(8)}${'dupes'.padStart(8)}${'upserted'.padStart(8)}${'failed'.padStart(8)}`,
    ...rows.map(r => line(r.label, r)),
    line('TOTAL', total),
  ].join('\n')
}
