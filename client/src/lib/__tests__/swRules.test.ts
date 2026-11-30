import { describe, it, expect } from 'vitest'
import { isCacheableListRequest, markFromCache, stampSavedAt, FROM_CACHE_HEADER, SAVED_AT_HEADER } from '../swRules'
import { shouldRegisterServiceWorker } from '../serviceWorker'

/**
 * The service worker stores responses on the user's device, so what it may
 * store is a privacy rule: public lists yes; anything signed in, telemetry, or
 * a request carrying the user's position, never.
 */

const API = 'https://artbeat-api.onrender.com'

function req(path: string, { method = 'GET', auth = false } = {}) {
  return {
    url:     new URL(path, API),
    request: { method, headers: { has: (n: string) => auth && n.toLowerCase() === 'authorization' } },
  }
}

describe('isCacheableListRequest', () => {
  it('saves the public lists', () => {
    for (const p of [
      '/api/cities',
      '/api/art-forms',
      '/api/cities/milan/exhibitions',
      '/api/cities/milan/exhibitions?',
      '/api/cities/milan/exhibitions?artForm=painting&dateFrom=2026-12-01',
      '/api/cities/milan/venues',
    ]) expect(isCacheableListRequest(req(p)), p).toBe(true)
  })

  it('never saves account, saved-items, auth or telemetry endpoints', () => {
    for (const p of [
      '/api/auth/me', '/api/auth/login',
      '/api/users/me',
      '/api/saved', '/api/saved/reminders',
      '/api/telemetry',
    ]) expect(isCacheableListRequest(req(p)), p).toBe(false)
  })

  it('never saves "Near me" — its query is the user\'s position', () => {
    expect(isCacheableListRequest(req('/api/cities/milan/exhibitions/nearby?lat=45.46&lng=9.18&radius=5'))).toBe(false)
  })

  it('never saves anything sent with an Authorization header', () => {
    expect(isCacheableListRequest(req('/api/cities/milan/exhibitions', { auth: true }))).toBe(false)
  })

  it('only saves GETs', () => {
    expect(isCacheableListRequest(req('/api/cities', { method: 'POST' }))).toBe(false)
  })

  it('leaves map tiles and single records alone', () => {
    expect(isCacheableListRequest(req('https://a.tile.openstreetmap.org/13/4300/2900.png'))).toBe(false)
    expect(isCacheableListRequest(req('/api/exhibitions/abc'))).toBe(false)
    expect(isCacheableListRequest(req('/api/venues/abc'))).toBe(false)
  })

  it('still works when rebuilt from source text, as workbox copies it into sw.js', () => {
    const rebuilt = new Function(`return (${isCacheableListRequest.toString()})`)() as typeof isCacheableListRequest
    expect(rebuilt(req('/api/cities/milan/exhibitions'))).toBe(true)
    expect(rebuilt(req('/api/saved'))).toBe(false)
  })
})

describe('markFromCache', () => {
  it('tags the saved answer and exposes the tag to a cross-origin page', async () => {
    const saved = new Response('[{"id":"x"}]', {
      status: 200,
      headers: { 'content-type': 'application/json', 'access-control-allow-origin': '*' },
    })
    const out = (await markFromCache({ cachedResponse: saved }))!
    expect(out.headers.get(FROM_CACHE_HEADER)).toBe('1')
    expect(out.headers.get('access-control-expose-headers')).toContain(FROM_CACHE_HEADER)
    expect(out.headers.get('access-control-allow-origin')).toBe('*')
    expect(await out.json()).toEqual([{ id: 'x' }])
  })

  it('keeps headers the API already exposes', async () => {
    const saved = new Response('[]', { headers: { 'access-control-expose-headers': 'x-total' } })
    const out = (await markFromCache({ cachedResponse: saved }))!
    expect(out.headers.get('access-control-expose-headers')).toBe(`x-total, ${FROM_CACHE_HEADER}`)
  })

  it('passes "nothing saved" through', async () => {
    expect(await markFromCache({ cachedResponse: undefined })).toBeUndefined()
    expect(await markFromCache({ cachedResponse: null })).toBeNull()
  })

  it('still works when rebuilt from source text', async () => {
    const rebuilt = new Function(`return (${markFromCache.toString()})`)() as typeof markFromCache
    const out = (await rebuilt({ cachedResponse: new Response('[]') }))!
    expect(out.headers.get(FROM_CACHE_HEADER)).toBe('1')
  })
})

describe('stampSavedAt', () => {
  it('stamps the save time and exposes it to a cross-origin page', async () => {
    const before = Date.now()
    const out = (await stampSavedAt({ response: new Response('[]', { headers: { 'access-control-allow-origin': '*' } }) }))!
    expect(Number(out.headers.get(SAVED_AT_HEADER))).toBeGreaterThanOrEqual(before)
    expect(out.headers.get('access-control-expose-headers')).toContain(SAVED_AT_HEADER)
    expect(out.headers.get('access-control-allow-origin')).toBe('*')
    expect(await out.json()).toEqual([])
  })

  it('passes "not cacheable" through, and survives being rebuilt from text', async () => {
    expect(await stampSavedAt({ response: null })).toBeNull()
    const rebuilt = new Function(`return (${stampSavedAt.toString()})`)() as typeof stampSavedAt
    const out = (await rebuilt({ response: new Response('[]') }))!
    expect(out.headers.get(SAVED_AT_HEADER)).toMatch(/^\d+$/)
  })
})

describe('shouldRegisterServiceWorker', () => {
  it('registers on the production web build', () => {
    expect(shouldRegisterServiceWorker({ isNative: false, hasSW: true, isProd: true })).toBe(true)
  })

  it('never registers inside the native apps', () => {
    expect(shouldRegisterServiceWorker({ isNative: true, hasSW: true, isProd: true })).toBe(false)
  })

  it('skips dev builds and browsers without service workers', () => {
    expect(shouldRegisterServiceWorker({ isNative: false, hasSW: true, isProd: false })).toBe(false)
    expect(shouldRegisterServiceWorker({ isNative: false, hasSW: false, isProd: true })).toBe(false)
  })
})
