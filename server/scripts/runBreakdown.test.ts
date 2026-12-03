import { describe, it, expect } from 'vitest'
import { countRunsByVenue, formatRunBreakdown } from './runBreakdown'

describe('countRunsByVenue', () => {
  it('counts temporary and permanent separately per venue', () => {
    const counts = countRunsByVenue([
      { venue: 'Brera', run: 'PERMANENT' },
      { venue: 'Brera', run: 'TEMPORARY' },
      { venue: 'Brera', run: 'PERMANENT' },
      { venue: 'Triennale', run: 'TEMPORARY' },
      { venue: 'Triennale', run: 'TEMPORARY' },
    ])
    expect(counts).toEqual([
      { venue: 'Triennale', temporary: 2, permanent: 0 },
      { venue: 'Brera', temporary: 1, permanent: 2 },
    ])
  })

  it('keeps a permanent-only venue at zero temporary shows', () => {
    expect(countRunsByVenue([{ venue: 'Poldi Pezzoli', run: 'PERMANENT' }]))
      .toEqual([{ venue: 'Poldi Pezzoli', temporary: 0, permanent: 1 }])
  })

  it('returns nothing for no rows', () => {
    expect(countRunsByVenue([])).toEqual([])
  })
})

describe('formatRunBreakdown', () => {
  it('prints a per-venue table with totals', () => {
    const out = formatRunBreakdown([
      { venue: 'Triennale', temporary: 2, permanent: 0 },
      { venue: 'Brera', temporary: 1, permanent: 2 },
    ]).join('\n')
    expect(out).toMatch(/Triennale\s+2\s+0/)
    expect(out).toMatch(/Brera\s+1\s+2/)
    expect(out).toMatch(/total\s+3\s+2/)
  })
})
