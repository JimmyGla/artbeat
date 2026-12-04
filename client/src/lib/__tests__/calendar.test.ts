import { describe, it, expect, vi } from 'vitest'

vi.mock('@capacitor/core', () => ({ Capacitor: { isNativePlatform: () => false } }))

import { buildIcs, canAddToCalendar, calendarSupported } from '../calendar'
import { fireDateFor } from '../reminders'

const input = {
  exhibitionId: 'a3f1c2d4-0000-4000-8000-000000000001',
  title: 'I Macchiaioli, tra luce e ombra',
  venueName: 'Palazzo Reale',
  address: 'Piazza Duomo, 12, Milano',
  endsOn: '2026-09-15T00:00:00.000Z',
  url: 'https://artbeat.example/exhibition/a3f1',
}
const now = new Date('2026-09-01T12:00:00Z')

describe('buildIcs', () => {
  const ics = buildIcs(input, now)!

  it('is a CRLF-terminated calendar with one event', () => {
    expect(ics.startsWith('BEGIN:VCALENDAR\r\n')).toBe(true)
    expect(ics.endsWith('END:VCALENDAR\r\n')).toBe(true)
    expect(ics.match(/BEGIN:VEVENT/g)).toHaveLength(1)
    expect(ics).toContain('UID:closing-a3f1c2d4-0000-4000-8000-000000000001@artbeat')
  })

  it('is an all-day event on the closing date, not shifted by time zone', () => {
    expect(ics).toContain('DTSTART;VALUE=DATE:20260915')
    expect(ics).toContain('DTEND;VALUE=DATE:20260916')
  })

  it('crosses a month end correctly', () => {
    const e = buildIcs({ ...input, endsOn: '2026-09-30T00:00:00.000Z' }, now)!
    expect(e).toContain('DTEND;VALUE=DATE:20261001')
  })

  it('escapes text and carries the venue', () => {
    expect(ics).toContain('SUMMARY:Last day: I Macchiaioli\\, tra luce e ombra')
    expect(ics).toContain('LOCATION:Palazzo Reale\\, Piazza Duomo\\, 12\\, Milano')
  })

  it('alarms 3 days before at 10:00, matching the native reminder', () => {
    expect(ics).toContain('TRIGGER:-P2DT14H')
    // all-day start is 00:00 on the 15th; minus 2d14h = 12th at 10:00
    const at = fireDateFor(input, now)!
    expect([at.getDate(), at.getHours()]).toEqual([12, 10])
  })

  it('omits LOCATION without a venue and gives nothing without a date', () => {
    expect(buildIcs({ ...input, venueName: null, address: null }, now)).not.toContain('LOCATION')
    expect(buildIcs({ ...input, endsOn: null }, now)).toBeNull()
    expect(buildIcs({ ...input, endsOn: 'nope' }, now)).toBeNull()
  })

  it('keeps every line within 75 characters', () => {
    const long = buildIcs({ ...input, title: 'x'.repeat(300) }, now)!
    for (const l of long.split('\r\n')) expect(l.length).toBeLessThanOrEqual(75)
  })
})

describe('canAddToCalendar', () => {
  it('is true up to and including the closing day', () => {
    expect(canAddToCalendar(input.endsOn, now)).toBe(true)
    expect(canAddToCalendar(input.endsOn, new Date('2026-09-15T20:00:00Z'))).toBe(true)
  })
  it('is false once closed, or with no date', () => {
    expect(canAddToCalendar(input.endsOn, new Date('2026-09-16T08:00:00Z'))).toBe(false)
    expect(canAddToCalendar(null, now)).toBe(false)
    expect(canAddToCalendar('nope', now)).toBe(false)
  })
})

describe('calendarSupported', () => {
  it('is on for the web build', () => {
    expect(calendarSupported()).toBe(true)
  })
})
