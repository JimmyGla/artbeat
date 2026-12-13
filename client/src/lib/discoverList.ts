import type { RunKind } from './format'
import { tn } from './i18n'

/**
 * What Discover's "What's on" list shows (R34).
 *
 * It opens on temporary shows, the ones with a clock on them: closing soonest
 * first, ties broken by the newest start. Permanent collections are always
 * there, so they only appear behind their own chip, never mixed into the
 * default list. The count in the header is the length of this list.
 */

export interface RunItem {
  run:      RunKind
  startsOn: string | null
  endsOn:   string | null
}

const day = (iso: string | null): string | null => (iso ? iso.slice(0, 10) : null)

/** Closing soonest first (no end date last), then newest start first. */
export function compareTemporary(a: RunItem, b: RunItem): number {
  const ea = day(a.endsOn), eb = day(b.endsOn)
  if (ea !== eb) {
    if (ea === null) return 1
    if (eb === null) return -1
    return ea < eb ? -1 : 1
  }
  const sa = day(a.startsOn), sb = day(b.startsOn)
  if (sa === sb) return 0
  if (sa === null) return 1
  if (sb === null) return -1
  return sa > sb ? -1 : 1
}

/** The list for the chosen view; does not mutate its input. */
export function whatsOnList<T extends RunItem>(items: T[], showPermanent: boolean): T[] {
  if (showPermanent) return items.filter((e) => e.run === 'PERMANENT')
  return items.filter((e) => e.run !== 'PERMANENT').sort(compareTemporary)
}

/** "68 exhibitions", "1 exhibition" — "68 mostre" in Italian. */
export function exhibitionCountLabel(n: number): string {
  return tn('discover.exhibitionCount', n)
}
