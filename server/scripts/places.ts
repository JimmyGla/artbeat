/**
 * The master list as data: `data/places.json` (R58).
 *
 * One row per unique place on the hand-made list in `company/luoghi.md`, keyed
 * by the `ML-` id from `company/master-list-tracking.md`. The address pass
 * (R59), the places seeder (R21) and the show pass (R60) start from here.
 * `scripts/__tests__/places.test.ts` keeps it in step with the tracking table.
 */
import * as fs from 'fs'
import * as path from 'path'

/** Today's `VenueKind` values in prisma/schema.prisma. */
export const VENUE_KINDS = [
  'MUSEUM', 'GALLERY', 'HOUSE_MUSEUM', 'ARTIST_RESIDENCY', 'CHURCH',
  'HISTORIC_BUILDING', 'FOUNDATION', 'THEATER', 'OTHER',
] as const

/**
 * Kinds a registry row may have: today's `VenueKind`, the two R20 adds, and
 * `EVENT` for dated fairs and prizes (not places; R28 and R29 handle them).
 */
export const PLACE_KINDS = [...VENUE_KINDS, 'PUBLIC_ART', 'ARCHITECTURE', 'EVENT'] as const
export type PlaceKind = (typeof PLACE_KINDS)[number]

export interface Place {
  masterId: string
  name: string
  kind: PlaceKind
  section: string
  /** 1 goes live first, 2 after the places layer (R25), null for events. */
  wave: 1 | 2 | null
  /** First link the master list gives, tracking parameters removed; null when none. */
  website: string | null
  /** Why `website` is null or not plain https, or what else the list says about it. */
  websiteNote: string | null
  /** Confirmed from the place's own site (R59); null until then, never guessed. */
  address: string | null
  /** What the master list itself says about the location: a lead for R59, never an address. */
  addressHint: string | null
  /** Tracking-table ids marked `duplicate` and merged into this row. */
  mergedIds: string[]
}

export const PLACES_FILE = path.resolve(__dirname, '../data/places.json')

export function loadPlaces(file = PLACES_FILE): Place[] {
  const { places } = JSON.parse(fs.readFileSync(file, 'utf8')) as { places: Place[] }
  return places
}
