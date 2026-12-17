import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { loadList, SLOW_AFTER_MS, WAKING_AFTER_MS, type ListLoad, type ListStatus, type ResponseLike } from '../../lib/coldStart'
import { setLang } from '../../lib/i18n'
import { en } from '../../locales/en'
import { it as itDict } from '../../locales/it'
import {
  MapLegend, MapLoadingLayer, MapStatusLine, TapPinHint,
  __resetPinHint, isPinHintDone, markPinHintDone,
} from '../MapOverlays'

/**
 * R38: the map is never blank on a cold API. The API (Render free tier)
 * sleeps and can take a minute to answer; within 1 s the map must show the
 * saved shows or skeleton pins with "Loading shows…", never a bare spinner;
 * after ~2.5 s with nothing saved, a friendly "waking up" line. MapPage needs Leaflet and a real browser, so this drives the same
 * loadList → overlay path it uses, with a mocked slow API.
 */

const URL_ = 'https://api.example/api/cities/milan/exhibitions'
const SAVED = [{ id: 'saved' }]

/** An API that never answers during the test: asleep. */
const asleep = () => new Promise<ResponseLike>(() => {})

function overlay(status: ListStatus): string {
  return renderToStaticMarkup(
    <>
      <MapLoadingLayer status={status} />
      <MapStatusLine status={status} />
    </>,
  )
}

const SKELETON = 'data-skeleton="map-pins"'

beforeEach(() => { vi.useFakeTimers() })
afterEach(() => {
  vi.useRealTimers()
  setLang('en', { persist: false })
})

describe('map on a cold API (mocked slow API)', () => {
  function start(saved: unknown) {
    const states: ListLoad<typeof SAVED>[] = []
    loadList<typeof SAVED>(URL_, { fetch: asleep, readSaved: async () => saved }, (s) => states.push(s))
    return () => states[states.length - 1]
  }

  it('paints skeleton pins and "Loading shows…" at once, with no spinner', () => {
    const now = start(null)
    const html = overlay(now().status)
    expect(html).toContain(SKELETON)
    expect(html).toContain(en['map.loadingShows'])
    expect(html).not.toContain('animate-spin')
  })

  it('first visit: skeleton pins and "Loading shows…" within 1 s, then a friendly "waking up" line', async () => {
    expect(SLOW_AFTER_MS).toBeLessThan(1000)
    const now = start(null)
    await vi.advanceTimersByTimeAsync(1000)

    expect(now().status).toBe('loading')
    let html = overlay(now().status)
    expect(html).toContain(SKELETON)
    expect(html).toContain(en['map.loadingShows'])
    expect(html).not.toContain('animate-spin')

    await vi.advanceTimersByTimeAsync(WAKING_AFTER_MS - 1000)
    expect(now().status).toBe('waking')
    html = overlay(now().status)
    expect(html).toContain(SKELETON)
    expect(html).toMatch(/waking up/i)
    expect(html).toContain('role="status"')
    expect(html).not.toContain('animate-spin')
  })

  it('returning visit: within 1 s, the saved shows replace the skeleton', async () => {
    const now = start(SAVED)
    await vi.advanceTimersByTimeAsync(1000)

    expect(now()).toEqual({ status: 'saved-updating', data: SAVED })
    const html = overlay(now().status)
    expect(html).not.toContain(SKELETON)
    expect(html).toContain(en['coldStart.savedUpdating'])
  })

  it('says nothing once the list is fresh', () => {
    expect(overlay('fresh')).toBe('')
  })

  it('says it in Italian too', () => {
    setLang('it', { persist: false })
    expect(overlay('waking')).toContain(itDict['coldStart.waking'])
    expect(overlay('loading')).toContain(itDict['map.loadingShows'])
  })
})

describe('"Tap a pin" hint', () => {
  beforeEach(() => { __resetPinHint() })

  it('shows the hint in both languages', () => {
    expect(renderToStaticMarkup(<TapPinHint onDismiss={() => {}} />)).toContain("Tap a pin to see what&#x27;s on")
    setLang('it', { persist: false })
    const html = renderToStaticMarkup(<TapPinHint onDismiss={() => {}} />)
    expect(html).toContain('Tocca un segnaposto')
    expect(html).toContain(`aria-label="${itDict['map.dismissHint']}"`)
    expect(html).toContain('data-hit="44"') // 32 px × with a 44 px hit box
  })

  it('is done for the rest of the session once a pin is tapped, without storing anything', () => {
    const setItem = vi.fn()
    vi.stubGlobal('localStorage', { getItem: () => null, setItem, removeItem: setItem })
    expect(isPinHintDone()).toBe(false)
    markPinHintDone()
    expect(isPinHintDone()).toBe(true)
    expect(setItem).not.toHaveBeenCalled()
    vi.unstubAllGlobals()
  })
})

describe('legend', () => {
  const entries = [
    { color: '#E11D48', form: { slug: 'painting', name: 'Painting', color: '#E11D48' } },
    { color: '#0EA5E9', form: { slug: 'photography', name: 'Photography', color: '#0EA5E9' } },
    { color: '#7C3AED', form: null },
  ]

  it('is a small pill with the pin colours when collapsed', () => {
    const html = renderToStaticMarkup(<MapLegend entries={entries} />)
    expect(html).toContain('aria-expanded="false"')
    expect(html).toContain('Legend')
    expect(html).toContain('background-color:#E11D48')
    expect(html).toContain('data-hit="44"') // 36 px pill with a 44 px hit box
    expect(html).not.toContain('Photography')
  })

  it('names each colour when open, art forms in the UI language', () => {
    const html = renderToStaticMarkup(<MapLegend entries={entries} defaultOpen />)
    expect(html).toContain('aria-expanded="true"')
    expect(html).toContain('Painting')
    expect(html).toContain('Photography')
    expect(html).toContain(en['map.legendOther'])

    setLang('it', { persist: false })
    const itHtml = renderToStaticMarkup(<MapLegend entries={entries} defaultOpen />)
    expect(itHtml).toContain('Legenda')
    expect(itHtml).toContain('Pittura')
    expect(itHtml).toContain('Fotografia')
    expect(itHtml).toContain(itDict['map.legendOther'])
  })

  it('renders nothing without pins', () => {
    expect(renderToStaticMarkup(<MapLegend entries={[]} />)).toBe('')
  })
})
