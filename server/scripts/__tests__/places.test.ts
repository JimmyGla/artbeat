import { describe, it, expect } from 'vitest'
import * as fs from 'fs'
import * as path from 'path'
import { loadPlaces, PLACE_KINDS, type Place } from '../places'

// Registry test (R58): data/places.json against company/master-list-tracking.md.
// Both files are in the repo; nothing here touches the network.

interface TrackingRow {
  id: string
  name: string
  kind: string
  status: string
  task: string
  note: string
  section: string
}

const squash = (s: string) => s.replace(/\s+/g, ' ').trim()

function readTracking(): TrackingRow[] {
  const file = path.resolve(__dirname, '../../../company/master-list-tracking.md')
  const lines = fs.readFileSync(file, 'utf8').split('\n')
  const rows: TrackingRow[] = []
  let section = ''
  let inRows = false
  for (const line of lines) {
    if (line.startsWith('## Rows')) { inRows = true; continue }
    if (!inRows) continue
    const heading = line.match(/^### (.+?)\s*(\(.*\))?\s*$/)
    if (heading) { section = heading[1]; continue }
    // Names may contain " | " (ML-120), so the name column is matched greedily.
    const m = line.match(/^\| (ML-\d{3}) \| (.+) \| ([A-Z_]+) \| ([A-Za-z ]+?) \| ([^|]+?) \| (.*?) ?\|$/)
    if (m) rows.push({ id: m[1], name: m[2], kind: m[3], status: m[4], task: m[5].trim(), note: m[6].trim(), section })
  }
  return rows
}

const WAVE_BY_SECTION: Record<string, 1 | 2 | null> = {
  'Musei': 1,
  'Case Museo': 1,
  'Fondazioni e archivi': 1,
  'Centri culturali e spazi indipendenti': 1,
  'Gallerie': 2,
  'Chiese con arte': 2,
  'Architetture': 2,
  'Arte in città': 2,
  'Street Art': 2,
  'Negozi con opere d’arte': 2,
  'Fiere e Premi': null,
}

const tracking = readTracking()
const places = loadPlaces()
const byId = new Map<string, Place>(places.map((p) => [p.masterId, p]))
const unique = tracking.filter((r) => r.status !== 'duplicate')
const duplicates = tracking.filter((r) => r.status === 'duplicate')

describe('places.json registry (R58)', () => {
  it('reads the whole tracking table', () => {
    expect(tracking).toHaveLength(387)
    expect(duplicates).toHaveLength(10)
  })

  it('holds 377 rows with unique ids', () => {
    expect(places).toHaveLength(377)
    expect(new Set(places.map((p) => p.masterId)).size).toBe(places.length)
  })

  it('has exactly the non-duplicate ids of the tracking table', () => {
    expect(places.map((p) => p.masterId).sort()).toEqual(unique.map((r) => r.id).sort())
  })

  it('lists each duplicate under the row it was merged into, and nowhere else', () => {
    for (const dup of duplicates) {
      expect(byId.has(dup.id), dup.id).toBe(false)
      const target = dup.note.match(/merged into (ML-\d{3})/)?.[1]
      expect(target, `${dup.id} names the row it merged into`).toBeDefined()
      expect(byId.get(target as string)?.mergedIds, dup.id).toContain(dup.id)
    }
    const merged = places.flatMap((p) => p.mergedIds).sort()
    expect(merged).toEqual(duplicates.map((r) => r.id).sort())
  })

  it('keeps name, kind and section as in the tracking table', () => {
    for (const row of unique) {
      const p = byId.get(row.id) as Place
      expect(p.name, row.id).toBe(squash(row.name))
      expect(p.kind, row.id).toBe(row.kind)
      expect(p.section, row.id).toBe(row.section)
    }
  })

  it('uses only valid kinds', () => {
    for (const p of places) expect(PLACE_KINDS, p.masterId).toContain(p.kind)
  })

  it('sets the wave by section, matching the tasks in the tracking table', () => {
    for (const row of unique) {
      const p = byId.get(row.id) as Place
      expect(p.wave, row.id).toBe(WAVE_BY_SECTION[row.section])
      if (/^R2[123]$/.test(row.task)) expect(p.wave, row.id).toBe(1)
      if (/^R2[67][a-d]$/.test(row.task)) expect(p.wave, row.id).toBe(2)
      if (p.kind === 'EVENT') expect(p.wave, row.id).toBeNull()
    }
  })

  it('has an https website or an explained gap', () => {
    for (const p of places) {
      const note = p.websiteNote?.trim() ?? ''
      if (p.website === null || !p.website.startsWith('https://')) {
        expect(note, `${p.masterId} needs a websiteNote`).not.toBe('')
      }
      if (p.website !== null) {
        const url = new URL(p.website)
        expect(['https:', 'http:'], p.masterId).toContain(url.protocol)
        expect(url.search, `${p.masterId} keeps a tracking parameter`).not.toMatch(/[?&](utm_|srsltid)/)
      }
    }
  })

  it('has an address that is null or a non-empty string', () => {
    // R59 fills addresses from the places' own sites; until then they are null.
    for (const p of places) {
      if (p.address !== null) expect(p.address.trim(), p.masterId).not.toBe('')
      if (p.addressHint !== null) expect(p.addressHint.trim(), p.masterId).not.toBe('')
    }
  })

  it('keeps what the list says about a location as a hint, not an address', () => {
    const merini = byId.get('ML-037') as Place
    expect(merini.address).toBeNull()
    expect(merini.addressHint).toContain('via Magolfa 30')
  })
})
