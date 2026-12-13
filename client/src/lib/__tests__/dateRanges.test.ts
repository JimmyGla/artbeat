import { describe, it, expect } from 'vitest'
import {
  addDays, closingSoon, closingSoonRange, isClosingSoon, isOnDuring, onThisWeekend, romeDate, weekendRange,
  type DatedItem,
} from '../dateRanges'

/**
 * R12: "This weekend" and "Closing soon", in Milan time. Every `now` below is
 * a UTC instant; the comment says what the clock reads in Milan.
 */

const at = (iso: string) => new Date(iso)

describe('romeDate', () => {
  it('is the calendar day in Milan, not in UTC', () => {
    expect(romeDate(at('2026-12-13T22:30:00Z'))).toBe('2026-12-13') // Sun 23:30
    expect(romeDate(at('2026-12-13T23:30:00Z'))).toBe('2026-12-14') // Mon 00:30
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01')
  })
})

describe('weekendRange', () => {
  it('on a Friday is the coming Saturday and Sunday', () => {
    expect(weekendRange(at('2026-12-11T11:00:00Z'))).toEqual({ from: '2026-12-12', to: '2026-12-13' })
  })

  it('on a Saturday is this Saturday and Sunday', () => {
    expect(weekendRange(at('2026-12-12T09:00:00Z'))).toEqual({ from: '2026-12-12', to: '2026-12-13' })
  })

  it('on Sunday at 23:30 is still the weekend under way', () => {
    expect(weekendRange(at('2026-12-13T22:30:00Z'))).toEqual({ from: '2026-12-12', to: '2026-12-13' })
  })

  it('half an hour later, on Monday, is the next weekend', () => {
    expect(weekendRange(at('2026-12-13T23:30:00Z'))).toEqual({ from: '2026-12-19', to: '2026-12-20' })
    expect(weekendRange(at('2026-12-14T08:00:00Z'))).toEqual({ from: '2026-12-19', to: '2026-12-20' })
  })

  it('is right across the spring clock change (Sunday 29 March 2026)', () => {
    // Sun 01:30 CET, half an hour before the clocks go forward.
    expect(weekendRange(at('2026-03-29T00:30:00Z'))).toEqual({ from: '2026-03-28', to: '2026-03-29' })
    // Sun 23:30 CEST.
    expect(weekendRange(at('2026-03-29T21:30:00Z'))).toEqual({ from: '2026-03-28', to: '2026-03-29' })
    // Mon 00:30 CEST.
    expect(weekendRange(at('2026-03-29T22:30:00Z'))).toEqual({ from: '2026-04-04', to: '2026-04-05' })
  })

  it('is right across the autumn clock change (Sunday 25 October 2026)', () => {
    // Fri 23:30 UTC = Sat 01:30 CEST.
    expect(weekendRange(at('2026-10-23T23:30:00Z'))).toEqual({ from: '2026-10-24', to: '2026-10-25' })
    // Sun 23:30 CET, after the clocks went back.
    expect(weekendRange(at('2026-10-25T22:30:00Z'))).toEqual({ from: '2026-10-24', to: '2026-10-25' })
    // Mon 00:30 CET.
    expect(weekendRange(at('2026-10-25T23:30:00Z'))).toEqual({ from: '2026-10-31', to: '2026-11-01' })
  })
})

const temp = (startsOn: string | null, endsOn: string | null): DatedItem =>
  ({ run: 'TEMPORARY', startsOn: startsOn && `${startsOn}T00:00:00.000Z`, endsOn: endsOn && `${endsOn}T00:00:00.000Z` })
const permanent: DatedItem = { run: 'PERMANENT', startsOn: null, endsOn: null }

describe('isOnDuring (the weekend chip)', () => {
  const weekend = { from: '2026-12-12', to: '2026-12-13' }

  it('matches any run that overlaps the weekend', () => {
    expect(isOnDuring(temp('2026-11-01', '2027-01-31'), weekend)).toBe(true) // spans it
    expect(isOnDuring(temp('2026-12-13', '2027-01-31'), weekend)).toBe(true) // opens Sunday
    expect(isOnDuring(temp('2026-10-01', '2026-12-12'), weekend)).toBe(true) // closes Saturday
    expect(isOnDuring(temp(null, '2026-12-20'), weekend)).toBe(true)         // closing date only
    expect(isOnDuring(temp('2026-12-12', null), weekend)).toBe(true)         // one-day event
  })

  it('does not match runs outside it', () => {
    expect(isOnDuring(temp('2026-10-01', '2026-12-11'), weekend)).toBe(false) // closed Friday
    expect(isOnDuring(temp('2026-12-14', '2027-01-31'), weekend)).toBe(false) // opens Monday
    expect(isOnDuring(temp('2026-12-20', null), weekend)).toBe(false)
  })

  it('always matches permanent collections; never a show with no dates', () => {
    expect(isOnDuring(permanent, weekend)).toBe(true)
    expect(isOnDuring(temp(null, null), weekend)).toBe(false)
  })

  it('filters a list, keeping its order', () => {
    const list = [temp('2026-12-14', '2027-01-31'), permanent, temp('2026-11-01', '2027-01-31')]
    expect(onThisWeekend(list, at('2026-12-11T11:00:00Z'))).toEqual([permanent, list[2]])
  })
})

describe('closing soon', () => {
  const now = at('2026-12-13T10:00:00Z') // Sunday 11:00 in Milan

  it('is today through seven days ahead', () => {
    expect(closingSoonRange(now)).toEqual({ from: '2026-12-13', to: '2026-12-20' })
  })

  it('matches shows ending today up to in 7 days, nothing else', () => {
    expect(isClosingSoon(temp('2026-10-01', '2026-12-13'), now)).toBe(true)  // ends today
    expect(isClosingSoon(temp('2026-10-01', '2026-12-20'), now)).toBe(true)  // ends in 7 days
    expect(isClosingSoon(temp('2026-10-01', '2026-12-21'), now)).toBe(false) // ends in 8 days
    expect(isClosingSoon(temp('2026-10-01', '2026-12-12'), now)).toBe(false) // ended yesterday
    expect(isClosingSoon(temp('2026-10-01', null), now)).toBe(false)         // no end date
    expect(isClosingSoon(permanent, now)).toBe(false)                         // permanent
  })

  it('uses the day in Milan: late Sunday evening UTC is already Monday there', () => {
    const lateSunday = at('2026-12-13T23:30:00Z') // Mon 00:30 in Milan
    expect(isClosingSoon(temp('2026-10-01', '2026-12-13'), lateSunday)).toBe(false)
    expect(isClosingSoon(temp('2026-10-01', '2026-12-21'), lateSunday)).toBe(true)
  })

  it('sorts soonest first and leaves the input alone', () => {
    const a = temp('2026-10-01', '2026-12-19')
    const b = temp('2026-10-01', '2026-12-13')
    const c = temp('2026-10-01', '2026-12-30')
    const list = [a, permanent, b, c]
    expect(closingSoon(list, now)).toEqual([b, a])
    expect(list).toEqual([a, permanent, b, c])
  })
})
