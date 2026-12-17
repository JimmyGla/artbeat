import { describe, it, expect } from 'vitest'
import { execFileSync } from 'child_process'
import { mkdtempSync, readFileSync, writeFileSync } from 'fs'
import { tmpdir } from 'os'
import * as path from 'path'
import { alertCount, findAlerts, formatAlerts } from './auditAlerts'

// Shaped like the 2026-12 data the task (R18) was written against.
const venues = [
  { venue: 'Palazzo Reale',             currentShows: 6 },
  { venue: 'Rotonda della Besana',      currentShows: 0 },
  { venue: 'GióMARCONI',                currentShows: 0 },
  { venue: 'MUDEC',                     currentShows: 3 },
  { venue: 'Galleria Crédit Agricole',  currentShows: 0 },
  { venue: 'Deodato Arte',              currentShows: 0 },
]
const shows = [
  { title: 'Picabia',          venue: 'Palazzo Reale', artFormCount: 0 },
  { title: 'Leonardo',         venue: 'Palazzo Reale', artFormCount: 2 },
  { title: 'SOIL',             venue: 'MUDEC',         artFormCount: 0 },
  { title: 'Matisse',          venue: 'MUDEC',         artFormCount: 0 },
  { title: 'Fotografia oggi',  venue: 'MUDEC',         artFormCount: 1 },
]

describe('findAlerts', () => {
  it('lists real venues with zero current shows, sorted', () => {
    expect(findAlerts(venues, shows).venuesWithoutShows).toEqual([
      'Deodato Arte', 'Galleria Crédit Agricole', 'GióMARCONI', 'Rotonda della Besana',
    ])
  })

  it('lists current shows missing artForms, by venue then title', () => {
    const a = findAlerts(venues, shows)
    expect(a.showsWithoutArtForm).toEqual([
      { title: 'Matisse', venue: 'MUDEC' },
      { title: 'SOIL',    venue: 'MUDEC' },
      { title: 'Picabia', venue: 'Palazzo Reale' },
    ])
    expect(a.currentShowCount).toBe(5)
    expect(alertCount(a)).toBe(7)
  })

  it('has nothing to say when every venue has a show and every show a form', () => {
    const a = findAlerts([{ venue: 'PAC', currentShows: 1 }], [{ title: 'X', venue: 'PAC', artFormCount: 1 }])
    expect(alertCount(a)).toBe(0)
    expect(formatAlerts('Milano', a)).toEqual(['Audit alerts — Milano', '   ✓ no alerts'])
  })
})

describe('formatAlerts', () => {
  const lines = formatAlerts('Milano', findAlerts(venues, shows))

  it('names every venue and show under a greppable ALERT line', () => {
    expect(lines).toEqual([
      'Audit alerts — Milano',
      '   ⚠ ALERT venues with zero current shows: 4',
      '       - Deodato Arte',
      '       - Galleria Crédit Agricole',
      '       - GióMARCONI',
      '       - Rotonda della Besana',
      '   ⚠ ALERT shows missing artForms: 3 of 5',
      '       - Matisse (MUDEC)',
      '       - SOIL (MUDEC)',
      '       - Picabia (Palazzo Reale)',
    ])
  })

  // The nightly job runs refresh.sh; this runs the exact sed it uses to copy
  // the alert block from the log file into the job output.
  it('is what refresh.sh extracts from the nightly log', () => {
    const script = readRefreshSed()
    const dir = mkdtempSync(path.join(tmpdir(), 'artbeat-alerts-'))
    const log = path.join(dir, 'refresh.log')
    writeFileSync(log, [
      '[03:00:00] ── audit',
      '📊 ArtBeat data audit',
      '   events               79',
      '',
      ...lines,
      '',
      '✓ All metrics within threshold',
      '',
    ].join('\n'))
    const out = execFileSync('sed', ['-n', script, log], { encoding: 'utf8' })
    expect(out.trimEnd().split('\n')).toEqual(lines)
  })
})

function readRefreshSed(): string {
  const src = readFileSync(path.join(__dirname, 'refresh.sh'), 'utf8')
  const m = src.match(/ALERTS="\$\(sed -n '([^']+)' "\$LOG"\)"/)
  if (!m) throw new Error('alert extraction not found in refresh.sh')
  return m[1]
}
