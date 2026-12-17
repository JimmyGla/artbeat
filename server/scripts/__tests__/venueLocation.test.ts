import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import type { PrismaClient } from '@prisma/client'
import { geocodeVenue } from '../geocode'
import { seedPermanentCollections } from '../seedPermanent'
import { kmOutside, recheckVenueLocations, TOLERANCE_KM, type Boundary } from '../venueLocation'

// Museo Poldi Pezzoli was pinned in Cusano Milanino and Villa Necchi Campiglio
// in Trezzano sul Naviglio: "Milano" also names the province, and the seeder
// took the first match without checking the town. Coordinates and address
// blocks below are Nominatim's real answers of 2026-12-17.

/** Milan's outline, cut down to 22 points of the OpenStreetMap boundary. */
const MILANO: Boundary = [[
  [9.0409, 45.4474], [9.0794, 45.4384], [9.099, 45.447], [9.1386, 45.4179], [9.1706, 45.4029],
  [9.1955, 45.3872], [9.2092, 45.3968], [9.2506, 45.4146], [9.2664, 45.435], [9.2602, 45.4714],
  [9.261, 45.5045], [9.2688, 45.5088], [9.2344, 45.5173], [9.1585, 45.5334], [9.1091, 45.524],
  [9.099, 45.532], [9.0988, 45.5065], [9.073, 45.5061], [9.0614, 45.489], [9.0729, 45.4703],
  [9.0664, 45.4638], [9.0409, 45.4474],
]]
const MONZA: Boundary = [[[9.23, 45.555], [9.32, 45.555], [9.32, 45.63], [9.23, 45.63], [9.23, 45.555]]]

const CENTRE = { id: 'milan', lat: 45.4654, lng: 9.1859 }
const POLDI_WRONG  = { lat: 45.5477706, lng: 9.175727 }
const POLDI_RIGHT  = { lat: 45.4684748, lng: 9.1917804 }
const NECCHI_WRONG = { lat: 45.4159579, lng: 9.0475197 }
const NECCHI_RIGHT = { lat: 45.4682217, lng: 9.2018277 }

const hit = (p: { lat: number; lng: number }, address: Record<string, string>, extra = {}) =>
  ({ lat: String(p.lat), lon: String(p.lng), address, ...extra })

/** Answers keyed by the `q` or `city` parameter; anything else finds nothing. */
const NOMINATIM: Record<string, unknown> = {
  'Via Manzoni 12, 20121 Milano, Italy': hit(POLDI_WRONG, { town: 'Cusano Milanino', city: 'Cusano Milanino', county: 'Milano' }),
  'Via Mozart 14, 20122 Milano, Italy':  hit(NECCHI_WRONG, { town: 'Trezzano sul Naviglio', county: 'Milano' }),
  'Museo Poldi Pezzoli, Milano':         hit(POLDI_RIGHT, { city: 'Milano', county: 'Milano' }),
  'Villa Necchi Campiglio, Milano':      hit(NECCHI_RIGHT, { city: 'Milano', county: 'Milano' }),
  Milano: hit(CENTRE, { city: 'Milano' }, { addresstype: 'city', geojson: { type: 'Polygon', coordinates: MILANO } }),
  Monza:  hit(CENTRE, { city: 'Monza' }, { addresstype: 'city', geojson: { type: 'MultiPolygon', coordinates: [MONZA] } }),
  Duomo:  hit(CENTRE, { quarter: 'Duomo', city: 'Milano' }, { addresstype: 'quarter', geojson: { type: 'Polygon', coordinates: MILANO } }),
}

let asked: string[] = []

beforeEach(() => {
  vi.useFakeTimers()
  vi.spyOn(console, 'log').mockImplementation(() => {})
  asked = []
  vi.stubGlobal('fetch', async (url: string) => {
    const params = new URL(url).searchParams
    const key = params.get('q') ?? params.get('city') ?? ''
    asked.push(key)
    return { ok: true, json: async () => (NOMINATIM[key] ? [NOMINATIM[key]] : []) }
  })
})

afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

/** Skips the one-request-per-second wait. */
async function run<T>(p: Promise<T>): Promise<T> {
  await vi.runAllTimersAsync()
  return p
}

describe('geocodeVenue', () => {
  it('rejects the same street in another town of the province', async () => {
    expect(await run(geocodeVenue({ name: 'Museo Poldi Pezzoli', address: 'Via Manzoni 12, 20121 Milano' }))).toEqual(POLDI_RIGHT)
    expect(await run(geocodeVenue({ name: 'Villa Necchi Campiglio', address: 'Via Mozart 14, 20122 Milano' }))).toEqual(NECCHI_RIGHT)
  })
})

describe('seedPermanentCollections', () => {
  function fakePrisma(venueRow: (name: string) => unknown) {
    const create = vi.fn(async ({ data }) => ({ id: data.name, ...data }))
    const update = vi.fn(async ({ where, data }) => ({ id: where.id, ...data }))
    const prisma = {
      city:         { upsert: async () => CENTRE },
      artForm:      { findMany: async () => [] },
      venue:        { findFirst: async ({ where }: { where: { name: { equals: string } } }) => venueRow(where.name.equals), create, update },
      exhibition:   { findFirst: async () => null, create: async () => ({ id: 'e' }), update: async () => ({ id: 'e' }) },
      exhibitionArtForm: { deleteMany: async () => ({}), createMany: async () => ({}) },
      $transaction: async (ops: unknown) => ops,
    } as unknown as PrismaClient
    return { prisma, create, update }
  }
  const NEW = ['Museo Poldi Pezzoli', 'Villa Necchi Campiglio']

  it('creates both museums where they are, not at the first street match', async () => {
    const { prisma, create } = fakePrisma((name) => (NEW.includes(name) ? null : { id: name, isPlaceholder: false }))
    await run(seedPermanentCollections(prisma))
    expect(create.mock.calls.map(([{ data }]) => ({ name: data.name, lat: data.lat, lng: data.lng }))).toEqual([
      { name: 'Museo Poldi Pezzoli', ...POLDI_RIGHT },
      { name: 'Villa Necchi Campiglio', ...NECCHI_RIGHT },
    ])
  })

  it('puts a hidden venue back once it can be located', async () => {
    const { prisma, create, update } = fakePrisma((name) => ({ id: name, isPlaceholder: name === 'Museo Poldi Pezzoli' }))
    await run(seedPermanentCollections(prisma))
    expect(create).not.toHaveBeenCalled()
    expect(update).toHaveBeenCalledTimes(1)
    expect(update.mock.calls[0][0]).toMatchObject({ where: { id: 'Museo Poldi Pezzoli' }, data: { ...POLDI_RIGHT, isPlaceholder: false } })
  })
})

describe('kmOutside', () => {
  it('is zero in Milan, however far from the centre', () => {
    expect(kmOutside(POLDI_RIGHT, MILANO)).toBe(0)
    expect(kmOutside({ lat: 45.520379, lng: 9.2186275 }, MILANO)).toBe(0) // Pirelli HangarBicocca
  })

  it('measures the two wrong pins as outside Milan', () => {
    expect(kmOutside(POLDI_WRONG, MILANO)).toBeGreaterThan(TOLERANCE_KM)
    // Inside Milan's bounding box, so a box check would have missed it.
    expect(kmOutside(NECCHI_WRONG, MILANO)).toBeGreaterThan(TOLERANCE_KM)
  })

  it('measures the distance to the edge, and treats a hole as outside', () => {
    const square = (r: number): [number, number][] => [[-r, -r], [r, -r], [r, r], [-r, r], [-r, -r]]
    expect(kmOutside({ lat: 0, lng: 1.1 }, [square(1)])).toBeCloseTo(11.12, 1)
    expect(kmOutside({ lat: 0, lng: 0 }, [square(1), square(0.1)])).toBeCloseTo(11.12, 1)
  })
})

describe('recheckVenueLocations', () => {
  async function recheck(venues: { name: string; address: string; lat: number; lng: number }[]) {
    const update = vi.fn(async () => ({}))
    const prisma = {
      venue: { findMany: async () => venues.map((v) => ({ id: v.name, ...v })), update },
    } as unknown as PrismaClient
    return { report: await run(recheckVenueLocations(prisma, CENTRE)), update }
  }

  it('leaves venues alone when they are in the town their address names', async () => {
    const { report, update } = await recheck([
      { name: 'Pirelli HangarBicocca', address: 'Via Chiese 2, 20126 Milano', lat: 45.520379, lng: 9.2186275 },
      { name: 'Musei Civici di Monza', address: 'Via Teodolinda 4, Monza', lat: 45.5827476, lng: 9.2746049 },
      { name: 'Palazzo Reale', address: 'Piazza del Duomo, 12, Milano, Duomo', lat: 45.4631707, lng: 9.1911184 },
    ])
    expect(report).toEqual({ moved: [], hidden: [], unchecked: [] })
    expect(update).not.toHaveBeenCalled()
    expect(asked).toEqual(['Milano', 'Monza', 'Duomo']) // one request per town
  })

  it('moves a pin that is outside its stated town', async () => {
    const { report, update } = await recheck([
      { name: 'Villa Necchi Campiglio', address: 'Via Mozart 14, 20122 Milano', ...NECCHI_WRONG },
    ])
    expect(report.moved).toEqual(['Villa Necchi Campiglio'])
    expect(update).toHaveBeenCalledWith({ where: { id: 'Villa Necchi Campiglio' }, data: NECCHI_RIGHT })
  })

  it('hides a wrong pin it cannot locate, rather than guessing', async () => {
    const { report, update } = await recheck([
      { name: 'Galleria Ignota', address: 'Via Ignota 1, Milano', ...POLDI_WRONG },
    ])
    expect(report.hidden).toEqual(['Galleria Ignota'])
    expect(update).toHaveBeenCalledWith({ where: { id: 'Galleria Ignota' }, data: { isPlaceholder: true } })
  })

  it('concludes nothing when the town boundary is unavailable', async () => {
    vi.stubGlobal('fetch', async () => { throw new Error('offline') })
    const { report, update } = await recheck([
      { name: 'Museo Poldi Pezzoli', address: 'Via Manzoni 12, 20121 Milano', ...POLDI_WRONG },
    ])
    expect(report).toEqual({ moved: [], hidden: [], unchecked: ['Museo Poldi Pezzoli'] })
    expect(update).not.toHaveBeenCalled()
  })
})
