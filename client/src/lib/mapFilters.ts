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

// ─── Legend (R38) ─────────────────────────────────────────────────────────────

/**
 * Pins whose show has no art form. A dark slate that no art form uses: with
 * Painting's purple (accentColor's default) the legend would call them paintings.
 */
export const NO_FORM_COLOR = '#334155'

export interface LegendArtForm { slug: string; name: string; color: string }

export interface LegendEntry {
  color: string
  /** The art form behind the colour; null for pins with no art form. */
  form:  LegendArtForm | null
}

/**
 * What the pin colours mean, for the map's legend. A pin takes the colour of
 * its lead show's first art form (`accentColor`), so the legend lists exactly
 * those, once each, in the order the pins first use them. Pins with no art
 * form get `fallbackColor` and one "Other" entry at the end. Colours shared by
 * two art forms are listed under the first one only, so no swatch repeats.
 */
export function pinLegend(
  leads: { artForms?: LegendArtForm[] | null }[],
  fallbackColor: string,
): LegendEntry[] {
  const out: LegendEntry[] = []
  const seen = new Set<string>()
  let other = false
  for (const lead of leads) {
    const form = lead.artForms?.[0]
    if (!form) { other = true; continue }
    if (seen.has(form.color)) continue
    seen.add(form.color)
    out.push({ color: form.color, form })
  }
  if (other && !seen.has(fallbackColor)) out.push({ color: fallbackColor, form: null })
  return out
}
