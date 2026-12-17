/**
 * Does each venue's pin lie in the town its address names?
 *
 * Coordinates are written once and then trusted forever, so a bad geocode used
 * to stay on the map until a person noticed. This runs nightly (from
 * repairVenues.ts) and compares every pin with the real boundary of the town
 * in its address.
 *
 * Why a boundary and not a distance from the centre: Pirelli HangarBicocca is
 * 6 km out and right, Monza and Cinisello Balsamo are further and right, while
 * Trezzano sul Naviglio is wrong for a Milan address yet inside Milan's
 * bounding box.
 *
 * Costs one Nominatim request per distinct town, not per venue; only a pin
 * that fails the check is geocoded again. It cannot see a pin on the wrong
 * street of the right town.
 */

import type { PrismaClient } from '@prisma/client'
import { geocodeVenue, normTown, searchNominatim, townOf, type Coords } from './geocode'

/** Slack for venues on the town line and for the simplified outline (~100 m). */
export const TOLERANCE_KM = 0.5

/** Towns are looked up within this many degrees (~60 km) of the city. */
const SEARCH_DEGREES = 0.6

/** Closed rings of [lng, lat] points, holes included. */
export type Boundary = [number, number][][]

/** 0 inside the boundary, otherwise the distance to its nearest edge. */
export function kmOutside(p: Coords, boundary: Boundary): number {
  // Flat projection centred on the point: exact enough over a few kilometres.
  const kx = 111.2 * Math.cos((p.lat * Math.PI) / 180)
  let inside = false
  let nearest = Infinity
  for (const ring of boundary) {
    for (let i = 1; i < ring.length; i++) {
      const ax = (ring[i - 1][0] - p.lng) * kx, ay = (ring[i - 1][1] - p.lat) * 111.2
      const bx = (ring[i][0] - p.lng) * kx,     by = (ring[i][1] - p.lat) * 111.2
      const dx = bx - ax, dy = by - ay
      // Even-odd rule, so a point in a hole counts as outside.
      if ((ay > 0) !== (by > 0) && ax - (ay * dx) / dy > 0) inside = !inside
      const len2 = dx * dx + dy * dy
      const t = len2 ? Math.max(0, Math.min(1, -(ax * dx + ay * dy) / len2)) : 0
      nearest = Math.min(nearest, Math.hypot(ax + t * dx, ay + t * dy))
    }
  }
  return inside ? 0 : nearest
}

/** The outline of a town near a city. Null when there is no such town there. */
async function fetchTownBoundary(town: string, near: Coords): Promise<Boundary | null> {
  const d = SEARCH_DEGREES
  const hit = await searchNominatim({
    city: town, country: 'Italy',
    viewbox: [near.lng - d, near.lat + d, near.lng + d, near.lat - d].join(','),
    bounded: '1',
    polygon_geojson: '1', polygon_threshold: '0.001',
  })
  // "Duomo" is a quarter and "Roma" a farm near here; neither is a town.
  const kind = hit?.addresstype
  if (!kind || !['city', 'town', 'village'].includes(kind)) return null
  if (normTown(hit.address?.[kind] ?? '') !== normTown(town)) return null

  if (hit.geojson?.type === 'Polygon') return hit.geojson.coordinates as Boundary
  if (hit.geojson?.type === 'MultiPolygon') return (hit.geojson.coordinates as Boundary[]).flat()
  return null
}

export interface LocationReport {
  moved:     string[]
  hidden:    string[]
  /** No boundary found for the stated town, so nothing was concluded. */
  unchecked: string[]
}

/**
 * Check one city's pins. A pin outside its stated town is geocoded again; if
 * that finds nothing, the venue becomes a placeholder: off the map, still
 * listed. We know the stored pin is wrong, and we never guess another.
 */
export async function recheckVenueLocations(
  prisma: PrismaClient,
  city: { id: string; lat: number; lng: number },
): Promise<LocationReport> {
  const venues = await prisma.venue.findMany({
    where:  { cityId: city.id, isPlaceholder: false },
    select: { id: true, name: true, address: true, lat: true, lng: true },
  })

  const boundaries = new Map<string, Boundary | null>()
  const boundaryOf = async (town: string) => {
    const key = normTown(town)
    if (!boundaries.has(key)) boundaries.set(key, await fetchTownBoundary(town, city))
    return boundaries.get(key)!
  }

  const report: LocationReport = { moved: [], hidden: [], unchecked: [] }

  for (const v of venues) {
    // arte.it sometimes ends an address with the quarter ("Piazza del Duomo,
    // 12, Milano, Duomo"), so drop trailing parts until one is a real town.
    let address = v.address
    let town = townOf(address)
    let boundary: Boundary | null = null
    while (town && !(boundary = await boundaryOf(town))) {
      address = address.slice(0, address.lastIndexOf(',')).trim()
      town = townOf(address)
    }
    if (!boundary) { report.unchecked.push(v.name); continue }

    const off = kmOutside(v, boundary)
    if (off <= TOLERANCE_KM) continue

    const coords = await geocodeVenue({ name: v.name, address })
    await prisma.venue.update({
      where: { id: v.id },
      data:  coords ? { lat: coords.lat, lng: coords.lng } : { isPlaceholder: true },
    })
    report[coords ? 'moved' : 'hidden'].push(v.name)
    console.log(
      `  ⚠ ALERT venue location: ${v.name} was pinned ${off.toFixed(1)} km outside ${town} ("${v.address}") — ` +
      (coords ? `moved to ${coords.lat}, ${coords.lng}` : 'could not be located, hidden from the map'),
    )
  }

  if (report.unchecked.length) console.log(`  location not checked (no town found): ${report.unchecked.join(', ')}`)
  return report
}
