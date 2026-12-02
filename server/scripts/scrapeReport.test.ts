import { describe, it, expect } from 'vitest'
import { buildSourceReport, formatSourceReport, type UpsertOutcome } from './scrapeReport'

const ev = (source: string) => ({ source })

describe('buildSourceReport', () => {
  it('counts found, duplicates, upserted and failed per source', () => {
    const outcomes = new Map<string, UpsertOutcome[]>([
      ['A', ['inserted', 'updated', 'failed']],
      ['B', ['updated']],
    ])
    const rows = buildSourceReport(
      [
        { label: 'A', linkCount: 5, events: [ev('A'), ev('A'), ev('A'), ev('A')] },
        { label: 'B', linkCount: 2, events: [ev('B')] },
      ],
      outcomes,
    )
    expect(rows).toEqual([
      { label: 'A', links: 5, found: 4, duplicates: 1, upserted: 2, failed: 1 },
      { label: 'B', links: 2, found: 1, duplicates: 0, upserted: 1, failed: 0 },
    ])
  })

  it('reports a dead source as all zeros instead of omitting it', () => {
    const rows = buildSourceReport([{ label: 'Dead', linkCount: 0, events: [] }], new Map())
    expect(rows).toEqual([{ label: 'Dead', links: 0, found: 0, duplicates: 0, upserted: 0, failed: 0 }])
  })
})

describe('formatSourceReport', () => {
  it('prints a header, one line per source and a total', () => {
    const out = formatSourceReport([
      { label: 'A', links: 5, found: 4, duplicates: 1, upserted: 2, failed: 1 },
      { label: 'B', links: 2, found: 1, duplicates: 0, upserted: 1, failed: 0 },
    ])
    const lines = out.split('\n')
    expect(lines[0]).toBe('Per-source scrape report')
    expect(lines).toHaveLength(5)
    expect(lines[2]).toMatch(/^\s+A\s+5\s+4\s+1\s+2\s+1$/)
    expect(lines[4]).toMatch(/^\s+TOTAL\s+7\s+5\s+1\s+3\s+1$/)
  })
})
