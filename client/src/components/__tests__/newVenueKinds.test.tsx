import { describe, it, expect, vi, afterEach } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter } from 'react-router-dom'
import { formatLabel, venueKindLabel } from '../../lib/format'
import { setLang } from '../../lib/i18n'
import ExhibitionCard, { type ExhibitionCardData } from '../ExhibitionCard'
import VenueCard from '../VenueCard'

// The save button needs a signed-in session (Supabase env vars), which CI has not.
vi.mock('../SaveButton', () => ({ default: () => null }))

/** R20: the kinds added for the master list have their own label, icon and colour. */

const KINDS = [
  { kind: 'PUBLIC_ART',   en: 'Public art',   it: 'Arte pubblica', icon: '🗿', color: '#15803D' },
  { kind: 'ARCHITECTURE', en: 'Architecture', it: 'Architettura',  icon: '🏢', color: '#4338CA' },
]

const venueCard = (kind: string) => renderToStaticMarkup(
  <MemoryRouter>
    <VenueCard venue={{ id: 'v1', name: 'A place', address: 'Via Test 1', kind, upcomingEventCount: 0 }} />
  </MemoryRouter>,
)

const exhibition = (kind: string, format = 'EXHIBITION'): ExhibitionCardData => ({
  id: 'e1', title: 'A show', run: 'TEMPORARY', format,
  startsOn: '2026-01-01', endsOn: '2026-02-01',
  admission: 'UNKNOWN', priceCents: null, artForms: [],
  venue: { id: 'v1', name: 'A place', kind },
})

const exhibitionCard = (e: ExhibitionCardData) => renderToStaticMarkup(
  <MemoryRouter><ExhibitionCard exhibition={e} /></MemoryRouter>,
)

afterEach(() => setLang('en', { persist: false }))

describe('new venue kinds', () => {
  it.each(KINDS)('$kind has a label in both languages', ({ kind, en, it: italian }) => {
    expect(venueKindLabel(kind, 'en')).toBe(en)
    expect(venueKindLabel(kind, 'it')).toBe(italian)
  })

  it.each(KINDS)('$kind shows its label, icon and colour on the venue card', ({ kind, en, it: italian, icon, color }) => {
    setLang('en', { persist: false })
    const html = venueCard(kind)
    expect(html).toContain(`${icon} ${en}`)
    expect(html).toContain(`color:${color}`)

    setLang('it', { persist: false })
    expect(venueCard(kind)).toContain(`${icon} ${italian}`)
  })

  it.each(KINDS)('$kind shows its icon and label on the exhibition card', ({ kind, en, icon }) => {
    setLang('en', { persist: false })
    const html = exhibitionCard(exhibition(kind))
    expect(html).toContain(icon)
    expect(html).toContain(`aria-label="${en}: A place"`)
  })

  it('still falls back for a kind this build does not know', () => {
    expect(venueKindLabel('SPACESHIP', 'en')).toBe('Venue')
    expect(exhibitionCard(exhibition('SPACESHIP'))).toContain('📍')
  })
})

describe('FAIR format', () => {
  it('has a label in both languages', () => {
    expect(formatLabel('FAIR', 'en')).toBe('Fair')
    expect(formatLabel('FAIR', 'it')).toBe('Fiera')
  })

  it('tags the card of a fair with no art form', () => {
    setLang('en', { persist: false })
    expect(exhibitionCard(exhibition('OTHER', 'FAIR'))).toContain('>Fair</span>')
  })
})
