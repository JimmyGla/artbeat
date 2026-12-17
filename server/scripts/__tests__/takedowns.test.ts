import { describe, it, expect } from 'vitest'
import { shouldRestore, type SourceHealth } from '../takedowns'

// The three real cases of 2026-12: arte.it dropped a show for three runs, so
// reconcile withdrew it, then listed it again, and it stayed hidden for good.

const RAN_AT = '2026-12-17T04:16:00.000Z'
const before = new Date('2026-12-16T04:23:00Z')
const during = new Date('2026-12-17T04:23:00Z')

const source = (over: Partial<SourceHealth> = {}): SourceHealth =>
  ({ label: 'arte.it', linkCount: 70, events: 70, capped: false, ranAt: RAN_AT, ...over })

/** Enrico Cattaneo, Castello Sforzesco: withdrawn by reconcile on 4 Dec. */
const withdrawn = {
  sourceName: 'arte.it', lastSeenAt: during,
  withdrawnAt: new Date('2026-12-04T05:17:56Z'), hiddenAt: null,
}

describe('shouldRestore', () => {
  it('restores an automatically withdrawn row its source lists again', () => {
    expect(shouldRestore(withdrawn, [source()])).toBe(true)
  })

  it('keeps a deliberately hidden row hidden, though its source still lists it', () => {
    const olmi = { ...withdrawn, withdrawnAt: new Date('2026-12-04T19:56:28Z'), hiddenAt: new Date('2026-12-04T19:56:28Z') }
    expect(shouldRestore(olmi, [source()])).toBe(false)
  })

  it('restores nothing from a source with no links or no events', () => {
    expect(shouldRestore(withdrawn, [source({ linkCount: 0, events: 0 })])).toBe(false)
    expect(shouldRestore(withdrawn, [source({ events: 0 })])).toBe(false)
  })

  it('does not take another source working as evidence', () => {
    const triennale = source({ label: 'triennale', linkCount: 13, events: 6 })
    expect(shouldRestore(withdrawn, [source({ linkCount: 0, events: 0 }), triennale])).toBe(false)
    expect(shouldRestore({ ...withdrawn, sourceName: null }, [triennale])).toBe(false)
  })

  it('leaves a row this run did not see withdrawn', () => {
    expect(shouldRestore({ ...withdrawn, lastSeenAt: before }, [source()])).toBe(false)
    expect(shouldRestore({ ...withdrawn, lastSeenAt: null }, [source()])).toBe(false)
  })

  // A capped listing says nothing about the shows it leaves out, but a show it
  // does include was read from its own page this run.
  it('restores a row seen on a truncated listing, but not one missing from it', () => {
    const capped = source({ linkCount: 150, events: 150, capped: true })
    expect(shouldRestore(withdrawn, [capped])).toBe(true)
    expect(shouldRestore({ ...withdrawn, lastSeenAt: before }, [capped])).toBe(false)
  })

  it('has nothing to do for a row that is not withdrawn', () => {
    expect(shouldRestore({ ...withdrawn, withdrawnAt: null }, [source()])).toBe(false)
  })
})
