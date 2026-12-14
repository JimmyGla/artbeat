import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import {
  loadList, statusMessage, isWaiting, readSavedList, dropEnded, romeToday,
  SLOW_AFTER_MS, WAKING_AFTER_MS, type ListLoad, type ResponseLike,
} from '../coldStart'
import { FROM_CACHE_HEADER, SAVED_AT_HEADER } from '../swRules'

/**
 * R4's promise is "the map is never blank on a cold API". The API sleeps on
 * Render's free tier and the first request can take a minute, so these walk
 * through the timelines that actually happen: warm, cold with a saved list,
 * cold on a first visit, offline, and the service worker answering for an
 * unreachable server.
 */

const URL_ = 'https://api.example/api/cities/milan/exhibitions'
const SAVED = [{ id: 'saved' }]
const FRESH = [{ id: 'fresh' }]

function response(body: unknown, { ok = true, fromCache = false } = {}): ResponseLike {
  return {
    ok,
    headers: { get: (n: string) => (fromCache && n === FROM_CACHE_HEADER ? '1' : null) },
    json:    async () => body,
  }
}

const last = <T,>(xs: T[]): T => xs[xs.length - 1]

/** A fetch whose answer the test releases by hand. */
function deferredFetch() {
  let resolve!: (r: ResponseLike) => void
  let reject!:  (e: unknown) => void
  const fetch = vi.fn(() => new Promise<ResponseLike>((res, rej) => { resolve = res; reject = rej }))
  return { fetch, resolve: (r: ResponseLike) => resolve(r), reject: (e: unknown) => reject(e) }
}

function run(fetch: (u: string) => Promise<ResponseLike>, saved: unknown) {
  const states: ListLoad<typeof FRESH>[] = []
  const readSaved = vi.fn(async () => saved)
  const cancel = loadList<typeof FRESH>(URL_, { fetch, readSaved }, (s) => states.push(s))
  return { states, readSaved, cancel, statuses: () => states.map((s) => s.status) }
}

beforeEach(() => { vi.useFakeTimers() })
afterEach(() => { vi.useRealTimers() })

describe('loadList — warm API', () => {
  it('shows the fresh list and never mentions the server or the saved copy', async () => {
    const net = deferredFetch()
    const r = run(net.fetch, SAVED)
    net.resolve(response(FRESH))
    await vi.advanceTimersByTimeAsync(SLOW_AFTER_MS * 2)

    expect(r.statuses()).toEqual(['loading', 'fresh'])
    expect(last(r.states).data).toEqual(FRESH)
    expect(r.readSaved).not.toHaveBeenCalled()
  })
})

describe('loadList — cold API (Render waking up)', () => {
  it('shows the saved list once the request is slow, then replaces it with the fresh one', async () => {
    const net = deferredFetch()
    const r = run(net.fetch, SAVED)

    await vi.advanceTimersByTimeAsync(SLOW_AFTER_MS - 1)
    expect(r.statuses()).toEqual(['loading'])

    await vi.advanceTimersByTimeAsync(1)
    expect(last(r.states)).toEqual({ status: 'saved-updating', data: SAVED })

    // 40 s later the server is up.
    await vi.advanceTimersByTimeAsync(40_000)
    net.resolve(response(FRESH))
    await vi.advanceTimersByTimeAsync(0)
    expect(r.statuses()).toEqual(['loading', 'saved-updating', 'fresh'])
    expect(last(r.states).data).toEqual(FRESH)
  })

  it('says the server is waking up when nothing is saved (first visit)', async () => {
    const net = deferredFetch()
    const r = run(net.fetch, null)
    // A slowish warm API is not called a cold start: still "loading" here.
    await vi.advanceTimersByTimeAsync(WAKING_AFTER_MS - 1)
    expect(r.statuses()).toEqual(['loading'])
    await vi.advanceTimersByTimeAsync(1)

    expect(last(r.states)).toEqual({ status: 'waking', data: null })
    expect(isWaiting('waking')).toBe(true)
    expect(statusMessage('waking')).toMatch(/waking up/i)

    net.resolve(response(FRESH))
    await vi.advanceTimersByTimeAsync(0)
    expect(r.statuses()).toEqual(['loading', 'waking', 'fresh'])
  })

  it('keeps the saved list when the slow request finally fails', async () => {
    const net = deferredFetch()
    const r = run(net.fetch, SAVED)
    await vi.advanceTimersByTimeAsync(SLOW_AFTER_MS)
    net.resolve(response(null, { ok: false })) // e.g. a 502 from the platform
    await vi.advanceTimersByTimeAsync(0)

    expect(last(r.states)).toEqual({ status: 'saved-offline', data: SAVED })
  })

  it('does not flash the saved list if the network answers while it is being read', async () => {
    const net = deferredFetch()
    let releaseRead!: (v: unknown) => void
    const states: string[] = []
    loadList(URL_, {
      fetch:     net.fetch,
      readSaved: () => new Promise((res) => { releaseRead = res }),
    }, (s) => states.push(s.status))

    await vi.advanceTimersByTimeAsync(SLOW_AFTER_MS) // starts reading the saved copy
    net.resolve(response(FRESH))
    await vi.advanceTimersByTimeAsync(0)
    releaseRead(SAVED)
    await vi.advanceTimersByTimeAsync(0)

    expect(states).toEqual(['loading', 'fresh'])
  })
})

describe('loadList — offline', () => {
  it('falls back to the saved list at once when the request fails fast', async () => {
    const r = run(() => Promise.reject(new TypeError('Failed to fetch')), SAVED)
    await vi.advanceTimersByTimeAsync(0)

    expect(r.statuses()).toEqual(['loading', 'saved-offline'])
    expect(last(r.states).data).toEqual(SAVED)
    expect(statusMessage('saved-offline')).toMatch(/saved list/i)
    // The slow timer must not fire afterwards and overwrite the state.
    await vi.advanceTimersByTimeAsync(SLOW_AFTER_MS * 2)
    expect(r.statuses()).toEqual(['loading', 'saved-offline'])
  })

  it('treats the service worker\'s saved answer as saved, not as fresh', async () => {
    const r = run(async () => response(SAVED, { fromCache: true }), null)
    await vi.advanceTimersByTimeAsync(0)
    expect(last(r.states)).toEqual({ status: 'saved-offline', data: SAVED })
  })

  it('reports failure when there is nothing saved', async () => {
    const r = run(() => Promise.reject(new TypeError('Failed to fetch')), null)
    await vi.advanceTimersByTimeAsync(0)
    expect(last(r.states)).toEqual({ status: 'failed', data: null })
    expect(isWaiting('failed')).toBe(false)
  })

  it('treats an unreadable saved copy as none', async () => {
    const states: string[] = []
    loadList(URL_, {
      fetch:     () => Promise.reject(new TypeError('offline')),
      readSaved: () => Promise.reject(new Error('quota')),
    }, (s) => states.push(s.status))
    await vi.advanceTimersByTimeAsync(0)
    expect(states).toEqual(['loading', 'failed'])
  })

  it('treats a body that is not JSON as a failure', async () => {
    const bad: ResponseLike = { ok: true, headers: { get: () => null }, json: () => Promise.reject(new SyntaxError('html')) }
    const r = run(async () => bad, SAVED)
    await vi.advanceTimersByTimeAsync(0)
    expect(last(r.states)).toEqual({ status: 'saved-offline', data: SAVED })
  })
})

describe('loadList — waking timer', () => {
  it('never says "waking" after the network has answered', async () => {
    const net = deferredFetch()
    const r = run(net.fetch, null)
    await vi.advanceTimersByTimeAsync(SLOW_AFTER_MS)
    net.resolve(response(FRESH))
    await vi.advanceTimersByTimeAsync(WAKING_AFTER_MS * 2)
    expect(r.statuses()).toEqual(['loading', 'fresh'])
  })

  it('stays silent after cancel between the two timers', async () => {
    const net = deferredFetch()
    const r = run(net.fetch, null)
    await vi.advanceTimersByTimeAsync(SLOW_AFTER_MS)
    r.cancel()
    await vi.advanceTimersByTimeAsync(WAKING_AFTER_MS * 2)
    expect(r.statuses()).toEqual(['loading'])
  })
})

describe('loadList — cancel', () => {
  it('stays silent after cancel (city changed, page left)', async () => {
    const net = deferredFetch()
    const r = run(net.fetch, SAVED)
    r.cancel()
    await vi.advanceTimersByTimeAsync(SLOW_AFTER_MS)
    net.resolve(response(FRESH))
    await vi.advanceTimersByTimeAsync(0)
    expect(r.statuses()).toEqual(['loading'])
  })
})

describe('statusMessage', () => {
  it('says nothing for a normal load', () => {
    expect(statusMessage('loading')).toBeNull()
    expect(statusMessage('fresh')).toBeNull()
    expect(statusMessage('failed')).toBeNull() // the toast covers it
  })

  it('says the list is updating while the server wakes', () => {
    expect(statusMessage('saved-updating')).toMatch(/saved list.*updating/i)
    expect(isWaiting('saved-updating')).toBe(false) // the map shows pins
  })
})

describe('readSavedList — age', () => {
  const NOW = Date.parse('2026-12-20T10:00:00Z')
  const DAY = 24 * 60 * 60 * 1000

  function stubCache(headers: Record<string, string>) {
    vi.stubGlobal('caches', {
      match: async () => new Response(JSON.stringify(SAVED), { headers }),
    })
  }
  afterEach(() => { vi.unstubAllGlobals() })

  it('returns a copy saved within 14 days', async () => {
    stubCache({ [SAVED_AT_HEADER]: String(NOW - 13 * DAY) })
    expect(await readSavedList(URL_, NOW)).toEqual(SAVED)
  })

  it('refuses a copy older than 14 days, as the worker\'s expiration would', async () => {
    stubCache({ [SAVED_AT_HEADER]: String(NOW - 15 * DAY) })
    expect(await readSavedList(URL_, NOW)).toBeNull()
  })

  it('falls back to the Date header, and refuses an undated copy', async () => {
    stubCache({ date: new Date(NOW - 15 * DAY).toUTCString() })
    expect(await readSavedList(URL_, NOW)).toBeNull()
    stubCache({ date: new Date(NOW - 1 * DAY).toUTCString() })
    expect(await readSavedList(URL_, NOW)).toEqual(SAVED)
    stubCache({})
    expect(await readSavedList(URL_, NOW)).toBeNull()
  })

  it('is null without Cache Storage (native apps, old browsers)', async () => {
    vi.stubGlobal('caches', undefined)
    expect(await readSavedList(URL_, NOW)).toBeNull()
  })
})

describe('dropEnded — saved lists', () => {
  const shows = [
    { id: 'ended-yesterday', endsOn: '2026-12-19T00:00:00.000Z' },
    { id: 'ends-today',      endsOn: '2026-12-20T00:00:00.000Z' },
    { id: 'later',           endsOn: '2027-01-31' },
    { id: 'permanent',       endsOn: null },
  ]

  it('drops shows that closed before today and keeps the rest', () => {
    const ids = dropEnded(shows, new Date('2026-12-20T10:00:00Z')).map((s) => s.id)
    expect(ids).toEqual(['ends-today', 'later', 'permanent'])
  })

  it('uses the calendar day in Milan, not UTC', () => {
    // 23:30 UTC on the 19th is already 00:30 on the 20th in Rome.
    expect(romeToday(new Date('2026-12-19T23:30:00Z'))).toBe('2026-12-20')
    const ids = dropEnded(shows, new Date('2026-12-19T23:30:00Z')).map((s) => s.id)
    expect(ids).not.toContain('ended-yesterday')
  })
})
