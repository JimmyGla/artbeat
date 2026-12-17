import { describe, it, expect, vi, beforeEach } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter } from 'react-router-dom'
import {
  track, reportError, markNoticeSeen, hasSeenNotice, NOTICE_SEEN_KEY, __resetForTests,
} from '../../lib/telemetry'
import DiagnosticsNotice, { noticeEn } from '../DiagnosticsNotice'
import { it as itDict } from '../../locales/it'
import { en } from '../../locales/en'

/**
 * The first-run notice is what makes diagnostics fair: nothing may be sent,
 * and no install id created, before it has been shown.
 *
 * Vitest runs in Node with no DOM, so two seams are used:
 *  - `useEffect` runs inline during the server render, so the notice's real
 *    "mark as shown" effect executes;
 *  - the JSX runtime is wrapped to capture the "Turn off" button's onClick,
 *    which is then called directly.
 */

vi.mock('react', async (importOriginal) => {
  const mod = await importOriginal<typeof import('react')>()
  return { ...mod, useEffect: (fn: () => void) => { fn() } }
})

const captured: { turnOff?: () => void } = {}

function capture(props: unknown) {
  const p = props as { onClick?: () => void; children?: unknown } | null
  if (p?.children === noticeEn.turnOff && typeof p.onClick === 'function') captured.turnOff = p.onClick
}

vi.mock('react/jsx-dev-runtime', async (importOriginal) => {
  const mod = await importOriginal<typeof import('react/jsx-dev-runtime')>()
  return {
    ...mod,
    jsxDEV: (type: unknown, props: unknown, ...rest: unknown[]) => {
      capture(props)
      return (mod.jsxDEV as (...a: unknown[]) => unknown)(type, props, ...rest)
    },
  }
})

vi.mock('react/jsx-runtime', async (importOriginal) => {
  const mod = await importOriginal<typeof import('react/jsx-runtime')>()
  const wrap = (fn: (...a: unknown[]) => unknown) =>
    (type: unknown, props: unknown, ...rest: unknown[]) => { capture(props); return fn(type, props, ...rest) }
  return {
    ...mod,
    jsx:  wrap(mod.jsx as (...a: unknown[]) => unknown),
    jsxs: wrap(mod.jsxs as (...a: unknown[]) => unknown),
  }
})

const INSTALL_ID_KEY = 'artbeat.installId'
const OPT_OUT_KEY    = 'artbeat.telemetryOptOut'
const store = new Map<string, string>()
const fetchMock = vi.fn(async () => new Response(null, { status: 202 }))

beforeEach(() => {
  store.clear()
  captured.turnOff = undefined
  fetchMock.mockClear()
  __resetForTests()
  vi.stubGlobal('fetch', fetchMock)
  vi.stubGlobal('localStorage', {
    getItem:    (k: string) => store.get(k) ?? null,
    setItem:    (k: string, v: string) => { store.set(k, v) },
    removeItem: (k: string) => { store.delete(k) },
    clear:      () => store.clear(),
  })
  vi.spyOn(console, 'error').mockImplementation(() => {})
})

const render = () => renderToStaticMarkup(<MemoryRouter><DiagnosticsNotice /></MemoryRouter>)

describe('telemetry before the notice', () => {
  it('sends nothing and creates no install ID until the notice has been shown', () => {
    expect(hasSeenNotice()).toBe(false)
    track('app_opened')
    reportError(new Error('boom'))
    expect(fetchMock).not.toHaveBeenCalled()
    expect(store.has(INSTALL_ID_KEY)).toBe(false)
  })

  it('starts sending once the notice has been shown', () => {
    markNoticeSeen()
    track('app_opened')
    expect(fetchMock).toHaveBeenCalledTimes(1)
    expect(store.has(INSTALL_ID_KEY)).toBe(true)
  })
})

describe('first-run notice', () => {
  it('renders on first launch and records that it was shown', () => {
    const html = render()
    expect(html).toContain('role="region"')
    expect(html).toContain(`aria-label="${noticeEn.label}"`)
    expect(html).toContain(noticeEn.text)
    expect(html).toContain('href="/privacy"')
    expect(store.get(NOTICE_SEEN_KEY)).toBe('1')
  })

  it('does not render once it has been shown', () => {
    store.set(NOTICE_SEEN_KEY, '1')
    expect(render()).toBe('')
  })

  it('"Turn off" opts out and removes the install ID', () => {
    render()
    store.set(INSTALL_ID_KEY, 'existing-id')
    expect(captured.turnOff).toBeTypeOf('function')

    captured.turnOff!()

    expect(store.get(OPT_OUT_KEY)).toBe('1')
    expect(store.has(INSTALL_ID_KEY)).toBe(false)
    track('app_opened')
    expect(fetchMock).not.toHaveBeenCalled()
  })
})

describe('notice size (R38)', () => {
  // It used to be a card with a second row of buttons covering the bottom
  // third of the map. Layout can't be measured in Node, so this pins what
  // keeps it under ~10% of a 375x812 screen: one row, small text, short copy.
  // At 12 px a line holds ~35 characters beside the two buttons, so the text
  // plus "Privacy" is 3-4 lines (measured 60-76 px in Chrome at 375x812).
  it('is a single-row strip in small text', () => {
    const html = render()
    expect(html).toContain('data-notice="strip"')
    expect(html).toContain('text-xs')
    expect(html).not.toContain('mt-2.5') // the old second row of buttons
    expect(html).not.toContain('text-sm')
  })

  it('gives Privacy, Turn off and OK each a 44 px hit area without a taller strip', () => {
    const html = render()
    expect(html.match(/data-hit="44"/g)).toHaveLength(3)
    expect(html).not.toMatch(/min-h-\[44px\]/) // visual height stays 32 px
    // "Turn off" is a button as prominent as OK, not a text link.
    expect(html).toMatch(/<button[^>]*border[^>]*>Turn off<\/button>/)
    expect(html).toMatch(/<button[^>]*>OK<\/button>/)
  })

  it('keeps the copy short in both languages', () => {
    for (const dict of [en, itDict]) {
      const line = `${dict['notice.text']} ${dict['notice.privacy']}`
      expect(line.length, line).toBeLessThanOrEqual(115)
    }
  })

  it('still says what is sent, why, and that there are no cookies or ads', () => {
    expect(en['notice.text']).toMatch(/we send anonymous diagnostics/i)
    expect(itDict['notice.text']).toMatch(/^Inviamo dati anonimi/)
    expect(en['notice.text']).toMatch(/fix bugs/i)
    expect(en['notice.text']).toMatch(/come back/i)
    expect(en['notice.text']).toMatch(/no cookies, no ads/i)
  })
})
