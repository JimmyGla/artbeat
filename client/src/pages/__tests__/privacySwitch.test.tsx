import { describe, it, expect, vi, beforeEach } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter } from 'react-router-dom'
import { setOptedOut, hasOptedOut } from '../../lib/telemetry'

/**
 * The privacy page promises that switching diagnostics off also deletes the
 * diagnostics ID from the device. These tests hold both the library and the
 * page's switch to that promise.
 *
 * Vitest runs in Node with no DOM, so the page's switch cannot be clicked.
 * Instead the JSX runtime is wrapped to capture the `onClick` the page gives
 * its `role="switch"` button during a server render, and that handler — the
 * page's real one — is then called directly.
 */

const captured: { onClick?: () => void } = {}

function capture(props: unknown) {
  const p = props as { role?: string; onClick?: () => void } | null
  if (p?.role === 'switch' && typeof p.onClick === 'function') captured.onClick = p.onClick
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

beforeEach(() => {
  store.clear()
  captured.onClick = undefined
  vi.stubGlobal('localStorage', {
    getItem:    (k: string) => store.get(k) ?? null,
    setItem:    (k: string, v: string) => { store.set(k, v) },
    removeItem: (k: string) => { store.delete(k) },
    clear:      () => store.clear(),
  })
})

describe('setOptedOut', () => {
  it('deletes the install ID when diagnostics are switched off', () => {
    store.set(INSTALL_ID_KEY, 'existing-id')
    setOptedOut(true)
    expect(store.has(INSTALL_ID_KEY)).toBe(false)
    expect(store.get(OPT_OUT_KEY)).toBe('1')
    expect(hasOptedOut()).toBe(true)
  })

  it('only clears the opt-out flag when switched back on', () => {
    setOptedOut(true)
    setOptedOut(false)
    expect(store.has(OPT_OUT_KEY)).toBe(false)
    expect(store.has(INSTALL_ID_KEY)).toBe(false) // a fresh one is made on the next report
  })
})

describe('privacy page diagnostics switch', () => {
  it('switching off opts out and deletes the install ID', async () => {
    store.set(INSTALL_ID_KEY, 'existing-id')
    const { default: PrivacyPage } = await import('../PrivacyPage')
    const html = renderToStaticMarkup(<MemoryRouter><PrivacyPage /></MemoryRouter>)

    // Diagnostics start on, so the switch reads checked.
    expect(html).toContain('aria-checked="true"')
    expect(captured.onClick).toBeTypeOf('function')

    captured.onClick!()

    expect(store.get(OPT_OUT_KEY)).toBe('1')
    expect(store.has(INSTALL_ID_KEY)).toBe(false)
  })
})
