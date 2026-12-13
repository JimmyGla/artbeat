/**
 * Discover's compact header (R35).
 *
 * The header used to stack title, search, every medium, six date chips and
 * Near me: about 520 px of a 812 px phone before the first card. Now it is one
 * row of quick chips, with medium, date and Near me behind a Filters sheet
 * like the map's, and it slides away while the list scrolls down.
 *
 * The rules live here, out of the component, so they can be tested in Node.
 */

export type DateFilter = 'today' | 'weekend' | 'closing' | 'week' | 'month' | 'all'

/** The date chips that sit in the header's quick row; the rest are in the sheet. */
export const QUICK_DATE_CHIPS = ['weekend', 'closing'] as const satisfies readonly DateFilter[]

/** A quick date chip toggles: tapping the active one goes back to "All". */
export function toggleQuickDate(current: DateFilter, chip: DateFilter): DateFilter {
  return current === chip ? 'all' : chip
}

/**
 * How many filters are set in the sheet, for the badge on the Filters button.
 * Medium, a date other than "All", and Near me each count once.
 */
export function sheetFilterCount(f: { category: string | null; dateFilter: DateFilter; nearMe: boolean }): number {
  return (f.category ? 1 : 0) + (f.dateFilter !== 'all' ? 1 : 0) + (f.nearMe ? 1 : 0)
}

// ─── Hide on scroll ──────────────────────────────────────────────────────────

export interface HideState {
  hidden:  boolean
  /** Where the current run of scrolling in one direction started. */
  anchorY: number
}

/** Near the top the header always shows. */
export const SHOW_NEAR_TOP = 64
/** Scrolling down this far hides it… */
export const HIDE_AFTER    = 8
/** …and scrolling back up this far brings it back. */
export const REVEAL_AFTER  = 24

/**
 * Whether focus pins the header in place. Only the search box does: typing
 * with the keyboard open must not lose the field. A button that keeps focus
 * after a tap (a chip, or the Filters button when its sheet closes) must not,
 * or the header would never hide again after using it.
 */
export function focusHoldsHeader(active: unknown, searchInput: unknown): boolean {
  return searchInput != null && active === searchInput
}

export const INITIAL_HIDE_STATE: HideState = { hidden: false, anchorY: 0 }

/**
 * The header's next state after the list scrolled to `y`.
 *
 * `atBottom` matters because hiding the header makes the list taller: at the
 * end of the list the browser then clamps the scroll position upwards, which
 * looks like the user scrolling up. Without this the header would flicker in
 * and out at the bottom of every list.
 */
export function nextHideState(s: HideState, y: number, atBottom: boolean): HideState {
  if (y <= SHOW_NEAR_TOP) return { hidden: false, anchorY: y }

  if (!s.hidden) {
    if (y - s.anchorY >= HIDE_AFTER) return { hidden: true, anchorY: y }
    // Still visible: remember the highest point, so a slow scroll down counts.
    return y < s.anchorY ? { hidden: false, anchorY: y } : s
  }

  // Hidden: remember the lowest point, so the way back up is measured from it.
  if (y >= s.anchorY) return { hidden: true, anchorY: y }
  if (atBottom)       return { hidden: true, anchorY: y }
  if (s.anchorY - y >= REVEAL_AFTER) return { hidden: false, anchorY: y }
  return s
}
