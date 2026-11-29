import { describe, it, expect } from 'vitest'
import { stillOn, hasClosed, onDuring } from '../lib/eventFilters'

/**
 * `stillOn` decides what the whole app shows.  Getting it wrong is not
 * hypothetical: the original filter used `startDate >= now`, which excluded
 * every currently-open exhibition and made all 15 venues report zero events.
 *
 * It returns a Prisma `where` fragment, so these tests assert its shape rather
 * than running queries — no database required, which keeps them fit for CI.
 */

describe('stillOn', () => {
  const now = new Date('2026-08-21T00:00:00.000Z')
  const branches = (d = now) => (stillOn(d) as { OR: any[] }).OR

  it('offers three alternatives: permanent, running, or not yet started', () => {
    expect(branches()).toHaveLength(3)
  })

  it('excludes exhibitions confirmed taken down', () => {
    // A withdrawn row is kept for history but must never appear in a listing,
    // and this sits outside the OR so it applies to permanent runs too.
    expect(stillOn(now)).toMatchObject({ withdrawnAt: null })
  })

  it('includes permanent runs unconditionally', () => {
    // The branch whose absence was the original bug: a permanent collection
    // has no dates to compare, so any date-based filter excluded it.
    expect(branches()).toContainEqual({ run: 'PERMANENT' })
  })

  it('keeps runs whose end date has not passed', () => {
    expect(branches()).toContainEqual({ endsOn: { gte: now } })
  })

  it('keeps undated runs only before they start', () => {
    expect(branches()).toContainEqual({ endsOn: null, startsOn: { gte: now } })
  })

  it('never gates a running event on its start date alone', () => {
    // A lone `startsOn >= now` condition is the regression. `startsOn` may
    // legitimately appear alongside `endsOn: null`, but never by itself.
    const startOnly = branches().filter(
      (b) => 'startsOn' in b && !('endsOn' in b) && !('run' in b),
    )
    expect(startOnly).toHaveLength(0)
  })

  it('uses the supplied clock so results are deterministic', () => {
    expect(JSON.stringify(stillOn(new Date('2020-01-01'))))
      .not.toBe(JSON.stringify(stillOn(new Date('2030-01-01'))))
  })
})

/**
 * `hasClosed` is the line between "To see" and "Closed".
 *
 * It exists because the rule was written inline in `GET /saved` and simply
 * absent from `GET /saved/ids`, so the Saved screen counted 3 bookmarks while
 * Profile counted 5 — the same five bookmarks, two different answers. Any
 * screen that counts them now calls this.
 */
describe('hasClosed', () => {
  const now = new Date('2026-08-27T12:00:00.000Z')

  it('treats a run that ended in the past as closed', () => {
    expect(hasClosed(new Date('2026-06-06T00:00:00.000Z'), now)).toBe(true)
  })

  it('keeps a run ending in the future open', () => {
    expect(hasClosed(new Date('2026-09-13T00:00:00.000Z'), now)).toBe(false)
  })

  it('keeps an undated run open', () => {
    // A bookmark with no end date has no deadline to have passed, so it can
    // never archive itself. Treating null as closed would silently empty the
    // list.
    expect(hasClosed(null, now)).toBe(false)
  })

  it('is not fooled by a run ending later the same day', () => {
    // endsOn is a DATE at UTC midnight, so a show closing *today* compares as
    // earlier than a midday `now`. This is the boundary the two screens have to
    // agree on, whichever way it falls.
    const today = new Date('2026-08-27T00:00:00.000Z')
    expect(hasClosed(today, now)).toBe(true)
    expect(hasClosed(today, new Date('2026-08-26T23:00:00.000Z'))).toBe(false)
  })
})

/**
 * `onDuring` backs Discover's Today / This week / This month chips. It used to
 * be `startsOn` in range, which hid every show already running and every show
 * listed by closing date alone. A tiny evaluator checks the fragment against
 * real rows, so the test is about which shows appear, not the query's shape.
 */
describe('onDuring', () => {
  type Row = { run: 'PERMANENT' | 'TEMPORARY'; startsOn: Date | null; endsOn: Date | null }
  const d = (s: string) => new Date(`${s}T00:00:00.000Z`)

  // Just enough of Prisma's where semantics for this fragment.
  type Range = { gte?: Date; lte?: Date; not?: null }
  type Where = Record<string, unknown>
  const cmp = (v: Date | null, f: Range | null): boolean => {
    if (f === null) return v === null
    if ('not' in f) return v !== null
    if (v === null) return false
    return (f.gte === undefined || v >= f.gte) && (f.lte === undefined || v <= f.lte)
  }
  const matches = (row: Row, w: Where): boolean =>
    Object.entries(w).every(([k, f]) => {
      if (k === 'OR') return (f as Where[]).some((s) => matches(row, s))
      if (k === 'run') return row.run === f
      return cmp(row[k as 'startsOn' | 'endsOn'], f as Range | null)
    })

  const from = d('2026-12-05')
  const to   = d('2026-12-06')
  const on = (row: Row) => matches(row, onDuring(from, to) as Where)

  it('includes a show that opened before the range and closes after it', () => {
    expect(on({ run: 'TEMPORARY', startsOn: d('2026-10-01'), endsOn: d('2027-01-17') })).toBe(true)
  })

  it('includes a show listed by its closing date alone', () => {
    expect(on({ run: 'TEMPORARY', startsOn: null, endsOn: d('2027-01-17') })).toBe(true)
  })

  it('includes a show that opens or closes inside the range', () => {
    expect(on({ run: 'TEMPORARY', startsOn: d('2026-12-06'), endsOn: d('2027-03-01') })).toBe(true)
    expect(on({ run: 'TEMPORARY', startsOn: d('2026-11-01'), endsOn: d('2026-12-05') })).toBe(true)
  })

  it('excludes a show that closed before or opens after the range', () => {
    expect(on({ run: 'TEMPORARY', startsOn: d('2026-11-01'), endsOn: d('2026-12-04') })).toBe(false)
    expect(on({ run: 'TEMPORARY', startsOn: d('2026-12-07'), endsOn: d('2027-01-10') })).toBe(false)
  })

  it('treats a show with no end date as a one-off on its single date', () => {
    expect(on({ run: 'TEMPORARY', startsOn: d('2026-12-05'), endsOn: null })).toBe(true)
    expect(on({ run: 'TEMPORARY', startsOn: d('2026-12-01'), endsOn: null })).toBe(false)
  })

  it('leaves permanent collections out of a date chip', () => {
    expect(on({ run: 'PERMANENT', startsOn: null, endsOn: null })).toBe(false)
  })

  it('adds nothing when no range is given', () => {
    expect(onDuring()).toEqual({})
  })
})
