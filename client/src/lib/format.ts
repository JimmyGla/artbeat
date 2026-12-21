/**
 * Display helpers for the new event shape.
 *
 * Kept together because admission and dates are exactly the places where the
 * old model lied: `price = null` meant both free and unknown, and a missing
 * end date meant both "permanent" and "we could not read it". These functions
 * are the only place that vocabulary gets turned into words.
 */

import { getLang, translate, localeOf, formatNumber, type Lang, type MessageKey } from './i18n'

export type Admission = 'FREE' | 'PAID' | 'UNKNOWN'
export type RunKind   = 'PERMANENT' | 'TEMPORARY'

export interface EventDates {
  run:      RunKind
  startsOn: string | null
  endsOn:   string | null
}

/**
 * What to show where a price goes.
 *
 * `UNKNOWN` deliberately does not say "Free" — that was the bug. It says the
 * price is not listed, which is true and lets the user decide to check.
 */
export function admissionLabel(
  admission: Admission,
  priceCents: number | null,
  lang: Lang = getLang(),
): string {
  if (admission === 'FREE') return translate(lang, 'format.free')
  if (admission === 'PAID' && priceCents != null) {
    const euros = priceCents / 100
    // Whole euros are the common case; only show cents when they exist.
    // "€12" in English, "12 €" in Italian.
    const digits = Number.isInteger(euros) ? 0 : 2
    return formatNumber(lang, euros, {
      style: 'currency', currency: 'EUR', minimumFractionDigits: digits, maximumFractionDigits: digits,
    })
  }
  if (admission === 'PAID') return translate(lang, 'format.ticketed')
  return translate(lang, 'format.priceNotListed')
}

/**
 * What the call-to-action says when a show has no ticket link. Only free
 * entry may promise "just show up": a missing link says nothing about the
 * price, and calling a paid show free sends people to a till they didn't
 * expect.
 */
export function noTicketLinkNote(admission: Admission, lang: Lang = getLang()): string {
  if (admission === 'FREE') return translate(lang, 'format.noLink.free')
  if (admission === 'PAID') return translate(lang, 'format.noLink.paid')
  return translate(lang, 'format.noLink.unknown')
}

/** True when the admission line is a statement of ignorance, not a price. */
export function admissionIsUnknown(admission: Admission): boolean {
  return admission === 'UNKNOWN'
}

const fmtDay = (iso: string, lang: Lang) =>
  new Date(iso).toLocaleDateString(localeOf(lang), { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' })

const fmtDayShort = (iso: string, lang: Lang) =>
  new Date(iso).toLocaleDateString(localeOf(lang), { day: 'numeric', month: 'short', timeZone: 'UTC' })

/**
 * The date line for an event.
 *
 * Dates are stored as calendar days, so they are formatted in UTC — reading
 * them in local time is what shifted them by a day.
 */
export function dateLabel({ run, startsOn, endsOn }: EventDates, lang: Lang = getLang()): string {
  if (run === 'PERMANENT') return translate(lang, 'format.permanentCollection')
  // Some venues list a show that is already on by its closing date alone.
  if (!startsOn) return endsOn ? translate(lang, 'format.until', { date: fmtDay(endsOn, lang) }) : ''
  if (!endsOn) return fmtDay(startsOn, lang)

  const sameYear = new Date(startsOn).getUTCFullYear() === new Date(endsOn).getUTCFullYear()
  return `${sameYear ? fmtDayShort(startsOn, lang) : fmtDay(startsOn, lang)} – ${fmtDay(endsOn, lang)}`
}

/** Whole days from today until closing. Negative once it has ended. */
export function daysUntilClose(endsOn: string | null, now: Date = new Date()): number | null {
  if (!endsOn) return null
  const end   = Date.UTC(new Date(endsOn).getUTCFullYear(), new Date(endsOn).getUTCMonth(), new Date(endsOn).getUTCDate())
  const today = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate())
  return Math.round((end - today) / 86_400_000)
}

/**
 * Urgency copy for the "To see" list — the reason a bookmark is worth having.
 * Returns null when there is nothing pressing to say.
 */
export function closingLabel(
  endsOn: string | null,
  now: Date = new Date(),
  lang: Lang = getLang(),
): string | null {
  const days = daysUntilClose(endsOn, now)
  if (days === null) return null
  if (days < 0)  return translate(lang, 'format.closed')
  if (days === 0) return translate(lang, 'format.lastDay')
  if (days === 1) return translate(lang, 'format.closesTomorrow')
  if (days <= 30) return translate(lang, 'format.closesInDays', { n: days })
  return null
}

/** Closing soon enough to warrant visual emphasis. */
export function isClosingSoon(endsOn: string | null, now: Date = new Date()): boolean {
  const days = daysUntilClose(endsOn, now)
  return days !== null && days >= 0 && days <= 14
}

const VENUE_KINDS = [
  'MUSEUM', 'GALLERY', 'HOUSE_MUSEUM', 'ARTIST_RESIDENCY', 'CHURCH',
  'HISTORIC_BUILDING', 'FOUNDATION', 'THEATER', 'PUBLIC_ART', 'ARCHITECTURE', 'OTHER',
] as const

export function venueKindLabel(kind: string, lang: Lang = getLang()): string {
  const known = (VENUE_KINDS as readonly string[]).includes(kind) ? kind : 'OTHER'
  return translate(lang, `venueKind.${known}` as MessageKey)
}

const EVENT_FORMATS = ['EXHIBITION', 'OPENING', 'PERFORMANCE', 'WORKSHOP', 'TALK', 'SCREENING', 'FAIR'] as const

export function formatLabel(format: string, lang: Lang = getLang()): string {
  const key = (EVENT_FORMATS as readonly string[]).includes(format) ? format : 'other'
  return translate(lang, `eventFormat.${key}` as MessageKey)
}

/**
 * Colour for a card or pin. Art form beats format: "what medium is this" is
 * more useful to a visitor than "is this an opening", and it is why ArtForm
 * carries a colour at all.
 */
export function accentColor(
  // Optional on purpose: an API response missing the field must cost the
  // colour, not crash the page.
  artForms: { color: string }[] | null | undefined,
  fallback = '#7C3AED',
): string {
  return artForms?.[0]?.color ?? fallback
}

/**
 * Credit for a description taken from another site: the excerpt is theirs, so
 * the page names and links them. Only http(s) links, so a bad stored value
 * can't become a javascript: href. Null when there is nothing to credit
 * (curated shows have no source page).
 */
export function sourceCredit(
  sourceUrl: string | null | undefined,
): { href: string; label: string } | null {
  if (!sourceUrl) return null
  try {
    const url = new URL(sourceUrl)
    if (url.protocol !== 'https:' && url.protocol !== 'http:') return null
    return { href: url.href, label: url.hostname.replace(/^www\./, '') }
  } catch {
    return null
  }
}
