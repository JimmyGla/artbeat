import type { RunKind } from './format'

/**
 * Date ranges for the quick chips (R12): "This weekend" and "Closing soon".
 *
 * Shared on purpose: Discover uses it now and the map's chips (R37) must give
 * exactly the same answers, so neither screen gets its own copy of the rules.
 *
 * Everything is in calendar days in Milan (Europe/Rome), as YYYY-MM-DD
 * strings. Show dates are calendar days too (stored at UTC midnight), so
 * comparing the first ten characters compares days, with no time zone or
 * daylight-saving arithmetic anywhere — only "what day is it in Milan now"
 * depends on the clock. Opening hours play no part: they are never guessed.
 */

export interface DayRange {
  /** First day, inclusive. */
  from: string
  /** Last day, inclusive. */
  to:   string
}

export interface DatedItem {
  run:      RunKind
  startsOn: string | null
  endsOn:   string | null
}

/** Today's date in Milan as YYYY-MM-DD. en-CA formats that way. */
export function romeDate(now: Date = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Rome' }).format(now)
}

/** `ymd` plus `days` calendar days. */
export function addDays(ymd: string, days: number): string {
  const [y, m, d] = ymd.split('-').map(Number)
  return new Date(Date.UTC(y, m - 1, d + days)).toISOString().slice(0, 10)
}

/** 0 = Sunday … 6 = Saturday. */
function weekday(ymd: string): number {
  const [y, m, d] = ymd.split('-').map(Number)
  return new Date(Date.UTC(y, m - 1, d)).getUTCDay()
}

const day = (iso: string | null): string | null => (iso ? iso.slice(0, 10) : null)

/**
 * Saturday and Sunday of this week in Milan. On a Saturday or Sunday that is
 * the weekend under way; Monday to Friday it is the coming one.
 */
export function weekendRange(now: Date = new Date()): DayRange {
  const today = romeDate(now)
  const dow   = weekday(today)
  if (dow === 6) return { from: today, to: addDays(today, 1) }
  if (dow === 0) return { from: addDays(today, -1), to: today }
  const saturday = addDays(today, 6 - dow)
  return { from: saturday, to: addDays(saturday, 1) }
}

/** Today, in Milan. */
export function todayRange(now: Date = new Date()): DayRange {
  const today = romeDate(now)
  return { from: today, to: today }
}

/** Today through seven days from now, in Milan. */
export function closingSoonRange(now: Date = new Date()): DayRange {
  const today = romeDate(now)
  return { from: today, to: addDays(today, 7) }
}

/**
 * Is the show on at some point during `range`?
 *
 * Permanent collections are always on. Otherwise this is the server's
 * `onDuring` rule (server/src/lib/eventFilters.ts), which the Today / This
 * week / This month chips use, so every chip treats a show the same way:
 *  - with an end date: it ends on or after the first day, and starts (if a
 *    start is known) on or before the last day;
 *  - with no end date: only its start day counts, and it must fall inside;
 *  - with no dates at all: it does not match — there is nothing to go on.
 */
export function isOnDuring(item: DatedItem, range: DayRange): boolean {
  if (item.run === 'PERMANENT') return true
  const start = day(item.startsOn)
  const end   = day(item.endsOn)
  if (end !== null) return end >= range.from && (start === null || start <= range.to)
  return start !== null && start >= range.from && start <= range.to
}

/**
 * A temporary show whose last day is today or within the next seven days.
 * Permanent collections and shows with no end date never close soon.
 */
export function isClosingSoon(item: DatedItem, now: Date = new Date()): boolean {
  if (item.run === 'PERMANENT') return false
  const end = day(item.endsOn)
  if (end === null) return false
  const { from, to } = closingSoonRange(now)
  return end >= from && end <= to
}

/** On this weekend, in the list's order. */
export function onThisWeekend<T extends DatedItem>(items: T[], now: Date = new Date()): T[] {
  const range = weekendRange(now)
  return items.filter((e) => isOnDuring(e, range))
}

/** Closing within seven days, soonest first. Does not mutate its input. */
export function closingSoon<T extends DatedItem>(items: T[], now: Date = new Date()): T[] {
  return items
    .filter((e) => isClosingSoon(e, now))
    .sort((a, b) => (day(a.endsOn)! < day(b.endsOn)! ? -1 : day(a.endsOn)! > day(b.endsOn)! ? 1 : 0))
}

/**
 * The date chips both screens can apply on the device (R37). Discover's
 * Today / This week / This month go to the server instead; the map has no
 * server filter, so its Today uses the same `onDuring` rule here.
 */
export type DateChip = 'all' | 'today' | 'weekend' | 'closing'

/** `items` narrowed to `chip`. Closing soon comes soonest first. */
export function applyDateChip<T extends DatedItem>(items: T[], chip: DateChip, now: Date = new Date()): T[] {
  switch (chip) {
    case 'all':     return items
    case 'today':   { const range = todayRange(now); return items.filter((e) => isOnDuring(e, range)) }
    case 'weekend': return onThisWeekend(items, now)
    case 'closing': return closingSoon(items, now)
  }
}
