import { applyDateChip, type DateChip, type DatedItem } from './dateRanges'
import type { Admission } from './format'

/**
 * Which shows the map pins (R37). Pure, so a test can hold it against
 * Discover: the date chip goes through the same `applyDateChip` Discover
 * uses, before the map's own medium and free-entry filters.
 */

export interface MapItem extends DatedItem {
  admission: Admission
  artForms:  { slug: string }[]
  venue:     { isPlaceholder?: boolean }
}

export interface MapFilters {
  chip:       DateChip
  freeOnly:   boolean
  categories: string[]
}

export function mapEvents<T extends MapItem>(events: T[], f: MapFilters, now: Date = new Date()): T[] {
  return applyDateChip(events, f.chip, now).filter((e) => {
    // Events whose venue could not be resolved carry city-centre coordinates
    // as a placeholder.  Pinning them would put a cluster on the city centre
    // that claims to be real locations — worse than omitting them.  They are
    // still listed in Discover.
    if (e.venue.isPlaceholder) return false
    // "Free" means free, not "no price recorded" — an unlisted price is not
    // evidence of free entry.
    if (f.freeOnly && e.admission !== 'FREE') return false
    if (f.categories.length > 0 &&
        !e.artForms.some((a) => f.categories.includes(a.slug))) return false
    return true
  })
}
