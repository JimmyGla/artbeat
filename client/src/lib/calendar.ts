import { Capacitor } from '@capacitor/core'
import { daysUntilClose } from './format'
import { t } from './i18n'

/**
 * "Add to calendar" for a closing show: the web's stand-in for closing
 * reminders.
 *
 * Local notifications (`reminders.ts`) are native-only, and a browser tab can't
 * fire anything once it's closed. A calendar event can: the user's own calendar
 * app does the reminding, on every device, with no account, push service or
 * server. The file is generated in the browser, so nothing is sent anywhere.
 *
 * The event is an all-day event on the closing date (a DATE, never shifted by
 * time zone) with one alarm three days before at 10:00 local, mirroring the
 * native reminder's lead time and hour.
 */

export interface CalendarInput {
  exhibitionId: string
  title: string
  venueName: string | null
  address: string | null
  /** DATE from the API: an ISO string pinned to UTC midnight. */
  endsOn: string | null
  /** Link back to the exhibition. */
  url: string
}

/** Escape a TEXT value (RFC 5545 3.3.11). */
function esc(s: string): string {
  return s
    .replace(/\\/g, '\\\\')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,')
    .replace(/\r?\n/g, '\\n')
}

/** Fold long lines at 75 octets-ish (RFC 5545 3.1); we fold by characters. */
function fold(line: string): string {
  if (line.length <= 73) return line
  const parts: string[] = []
  for (let i = 0; i < line.length; i += 73) parts.push(line.slice(i, i + 73))
  return parts.join('\r\n ')
}

/** YYYYMMDD from the UTC calendar parts, matching how DATEs are read elsewhere. */
function ymd(d: Date): string {
  const p = (n: number, w = 2) => String(n).padStart(w, '0')
  return `${p(d.getUTCFullYear(), 4)}${p(d.getUTCMonth() + 1)}${p(d.getUTCDate())}`
}

/**
 * Whether there is a closing day still worth putting in a calendar.
 * No end date (permanent runs, unknown) or a show already closed gives false:
 * we don't invent a deadline.
 */
export function canAddToCalendar(endsOn: string | null, now: Date = new Date()): boolean {
  const days = daysUntilClose(endsOn, now)
  return days !== null && days >= 0
}

/** The .ics text, or null when there is no valid closing date. */
export function buildIcs(input: CalendarInput, now: Date = new Date()): string | null {
  if (!input.endsOn) return null
  const end = new Date(input.endsOn)
  if (Number.isNaN(end.getTime())) return null

  const next = new Date(Date.UTC(end.getUTCFullYear(), end.getUTCMonth(), end.getUTCDate() + 1))
  const stamp = now.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '')
  const where = [input.venueName, input.address].filter(Boolean).join(', ')
  const summary = t('calendar.summary', { title: input.title })

  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//ArtBeat//Closing reminder//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:closing-${input.exhibitionId}@artbeat`,
    `DTSTAMP:${stamp}`,
    `DTSTART;VALUE=DATE:${ymd(end)}`,
    `DTEND;VALUE=DATE:${ymd(next)}`,
    `SUMMARY:${esc(summary)}`,
    ...(where ? [`LOCATION:${esc(where)}`] : []),
    `DESCRIPTION:${esc(t('calendar.description', { url: input.url }))}`,
    `URL:${input.url}`,
    'TRANSP:TRANSPARENT',
    'BEGIN:VALARM',
    'ACTION:DISPLAY',
    `DESCRIPTION:${esc(summary)}`,
    // Three days before the closing date, at 10:00 (all-day events start 00:00).
    'TRIGGER:-P2DT14H',
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
  ]
  return lines.map(fold).join('\r\n') + '\r\n'
}

/** Calendar files are a browser download; the native apps use real reminders. */
export function calendarSupported(): boolean {
  return !Capacitor.isNativePlatform()
}

/** Hand the .ics to the browser; the OS opens it in the user's calendar. */
export function downloadIcs(input: CalendarInput): boolean {
  const ics = buildIcs(input)
  if (!ics) return false
  const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' })
  const href = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = href
  a.download = 'artbeat-closing.ics'
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(href), 10_000)
  return true
}
