import { describe, it, expect } from 'vitest'
import { mapEvents, NO_FORM_COLOR, pinLegend, type MapItem } from '../mapFilters'
import { applyDateChip, isOnDuring, todayRange, type DateChip } from '../dateRanges'
import { whatsOnList } from '../discoverList'

/**
 * R37: the map's date chips must give the same shows as Discover's. Discover
 * splits temporary shows and permanent collections across its "Permanent
 * collections" chip; the map pins both, so the map's answer is the union of
 * Discover's two lists.
 */

interface Item extends MapItem { id: string }

const now = at('2026-12-11T11:00:00Z') // Friday 12:00 in Milan
function at(iso: string) { return new Date(iso) }

const mk = (id: string, run: 'TEMPORARY' | 'PERMANENT', startsOn: string | null, endsOn: string | null, extra: Partial<Item> = {}): Item => ({
  id, run,
  startsOn: startsOn && `${startsOn}T00:00:00.000Z`,
  endsOn:   endsOn && `${endsOn}T00:00:00.000Z`,
  admission: 'PAID', artForms: [{ slug: 'painting' }], venue: {},
  ...extra,
})

const FIXTURE: Item[] = [
  mk('long-run',      'TEMPORARY', '2026-10-01', '2027-02-01'),
  mk('ends-today',    'TEMPORARY', '2026-10-01', '2026-12-11'),
  mk('ends-sat',      'TEMPORARY', '2026-10-01', '2026-12-12'),
  mk('ends-in-7',     'TEMPORARY', '2026-10-01', '2026-12-18'),
  mk('ends-in-8',     'TEMPORARY', '2026-10-01', '2026-12-19'),
  mk('opens-sun',     'TEMPORARY', '2026-12-13', '2027-01-10'),
  mk('opens-mon',     'TEMPORARY', '2026-12-14', '2027-01-10'),
  mk('one-day-sat',   'TEMPORARY', '2026-12-12', null),
  mk('no-dates',      'TEMPORARY', null, null),
  mk('permanent',     'PERMANENT', null, null),
  mk('free-perm',     'PERMANENT', null, null, { admission: 'FREE' }),
  mk('placeholder',   'TEMPORARY', '2026-10-01', '2026-12-12', { venue: { isPlaceholder: true } }),
  mk('sculpture',     'TEMPORARY', '2026-10-01', '2026-12-13', { artForms: [{ slug: 'sculpture' }] }),
]

const ids = (xs: { id: string }[]) => xs.map((x) => x.id)
const pinned = (chip: DateChip, extra: Partial<{ freeOnly: boolean; categories: string[] }> = {}) =>
  ids(mapEvents(FIXTURE, { chip, freeOnly: false, categories: [], ...extra }, now))

/** What Discover lists for a client-side chip, permanent chip off and on. */
function discover(chip: 'weekend' | 'closing'): string[] {
  const usable = FIXTURE.filter((e) => !e.venue.isPlaceholder) // the map can't pin these
  return [
    ...ids(applyDateChip(whatsOnList(usable, false), chip, now)),
    ...ids(applyDateChip(whatsOnList(usable, true), chip, now)),
  ]
}

describe('map date chips (R37)', () => {
  it('"This weekend" pins exactly what Discover lists', () => {
    expect(new Set(pinned('weekend'))).toEqual(new Set(discover('weekend')))
    expect(pinned('weekend').sort()).toEqual(
      ['ends-sat', 'free-perm', 'long-run', 'one-day-sat', 'opens-sun', 'permanent', 'sculpture', 'ends-in-7', 'ends-in-8'].sort(),
    )
  })

  it('"Closing soon" pins exactly what Discover lists, soonest first', () => {
    expect(pinned('closing')).toEqual(discover('closing'))
    expect(pinned('closing')).toEqual(['ends-today', 'ends-sat', 'sculpture', 'ends-in-7'])
  })

  it('"Today" is the onDuring rule Discover\'s Today chip gets from the server', () => {
    const range = todayRange(now)
    const expected = ids(FIXTURE.filter((e) => !e.venue.isPlaceholder && isOnDuring(e, range)))
    expect(pinned('today')).toEqual(expected)
    expect(pinned('today')).not.toContain('opens-sun')
    expect(pinned('today')).not.toContain('no-dates')
    expect(pinned('today')).toContain('ends-today')
    expect(pinned('today')).toContain('permanent')
  })

  it('"All" leaves everything pinnable', () => {
    expect(pinned('all')).toEqual(ids(FIXTURE.filter((e) => !e.venue.isPlaceholder)))
  })

  it('combines with the medium and free-entry filters', () => {
    expect(pinned('weekend', { freeOnly: true })).toEqual(['free-perm'])
    expect(pinned('closing', { categories: ['sculpture'] })).toEqual(['sculpture'])
    expect(pinned('today', { categories: ['nothing'] })).toEqual([])
  })
})

describe('pinLegend (R38)', () => {
  const painting = { slug: 'painting', name: 'Painting', color: '#E11D48' }
  const photo    = { slug: 'photography', name: 'Photography', color: '#0EA5E9' }
  const drawing  = { slug: 'drawing', name: 'Drawing', color: '#E11D48' } // same colour as painting
  const FALLBACK = NO_FORM_COLOR

  it('lists each pin colour once, by the lead art form, in order of first use', () => {
    const legend = pinLegend(
      [{ artForms: [photo] }, { artForms: [painting, photo] }, { artForms: [photo] }],
      FALLBACK,
    )
    expect(legend).toEqual([
      { color: '#0EA5E9', form: photo },
      { color: '#E11D48', form: painting },
    ])
  })

  it('never repeats a swatch when two art forms share a colour', () => {
    const legend = pinLegend([{ artForms: [painting] }, { artForms: [drawing] }], FALLBACK)
    expect(legend.map((e) => e.color)).toEqual(['#E11D48'])
  })

  it('adds one "Other" entry at the end for pins with no art form', () => {
    const legend = pinLegend([{ artForms: [] }, { artForms: null }, { artForms: [painting] }], FALLBACK)
    expect(legend).toEqual([
      { color: '#E11D48', form: painting },
      { color: FALLBACK, form: null },
    ])
  })

  it('does not call pins with no art form paintings', () => {
    // Painting's live colour, which is also accentColor's default.
    const livePainting = { ...painting, color: '#7C3AED' }
    const legend = pinLegend([{ artForms: [livePainting] }, { artForms: [] }], NO_FORM_COLOR)
    expect(legend).toEqual([
      { color: '#7C3AED', form: livePainting },
      { color: NO_FORM_COLOR, form: null },
    ])
  })

  it('is empty with no pins', () => {
    expect(pinLegend([], FALLBACK)).toEqual([])
  })
})
