import { describe, it, expect } from 'vitest'
import { whatsOnList, compareTemporary, exhibitionCountLabel, type RunItem } from '../discoverList'

type T = RunItem & { id: string }
const t = (id: string, startsOn: string | null, endsOn: string | null): T => ({ id, run: 'TEMPORARY', startsOn, endsOn })
const p = (id: string): T => ({ id, run: 'PERMANENT', startsOn: null, endsOn: null })

const ITEMS: T[] = [
  p('perm-1'),
  t('late',        '2026-11-01', '2027-03-01'),
  t('soon-old',    '2026-09-01', '2026-12-20'),
  t('soon-new',    '2026-12-01', '2026-12-20'),
  p('perm-2'),
  t('no-end',      '2026-12-05', null),
]

describe('whatsOnList', () => {
  it('shows only temporary shows by default, closing soonest then newest start', () => {
    expect(whatsOnList(ITEMS, false).map((e) => e.id)).toEqual(['soon-new', 'soon-old', 'late', 'no-end'])
  })

  it('shows only permanent collections behind the chip', () => {
    expect(whatsOnList(ITEMS, true).map((e) => e.id)).toEqual(['perm-1', 'perm-2'])
  })

  it('does not mutate its input', () => {
    const copy = [...ITEMS]
    whatsOnList(ITEMS, false)
    expect(ITEMS).toEqual(copy)
  })

  it('compares on the calendar day, ignoring time of day', () => {
    expect(compareTemporary(t('a', null, '2026-12-20T00:00:00Z'), t('b', null, '2026-12-20T23:00:00Z'))).toBe(0)
  })
})

describe('count', () => {
  it('matches the list length in both views', () => {
    expect(exhibitionCountLabel(whatsOnList(ITEMS, false).length)).toBe('4 exhibitions')
    expect(exhibitionCountLabel(whatsOnList(ITEMS, true).length)).toBe('2 exhibitions')
  })
  it('singularises', () => expect(exhibitionCountLabel(1)).toBe('1 exhibition'))
})
