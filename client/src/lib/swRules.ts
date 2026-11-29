/**
 * What the web service worker may keep on the device, and how it marks a
 * saved answer. Used by vite.config.ts (built into sw.js) and by the page.
 *
 * The two functions are copied into sw.js as source text by workbox-build
 * (`fn.toString()`), so they must be self-contained: no imports, no reference
 * to anything outside their own body — not even the constants below, which is
 * why their values are repeated inside. swRules.test.ts checks both that the
 * rules are right and that the functions still work when rebuilt from text.
 */

/** Cache Storage bucket for the last public lists. Also read by the page. */
export const API_LIST_CACHE = 'artbeat-api-lists-v1'

/** Set on an API answer that the service worker served from the device. */
export const FROM_CACHE_HEADER = 'x-artbeat-from-cache'

interface MatchArgs {
  url:     URL
  request: { method: string; headers: { has(name: string): boolean } }
}

/**
 * Only public, account-free lists are saved: the cities, the art forms, and a
 * city's exhibitions and venues. Never anything signed in (/api/auth,
 * /api/users, /api/saved), never telemetry, never a request carrying an
 * Authorization header, and never "Near me" — its query is the user's position.
 */
export function isCacheableListRequest({ url, request }: MatchArgs): boolean {
  if (request.method !== 'GET') return false
  if (request.headers.has('authorization')) return false
  return /^\/api\/(cities|art-forms|cities\/[^/]+\/(exhibitions|venues))$/.test(url.pathname)
}

/**
 * Workbox plugin hook: when the network failed and NetworkFirst falls back to
 * the saved copy, tag it so the page can say "showing saved list".
 *
 * The API is on another origin, so the page only sees response headers that
 * are CORS-exposed; the tag is added to Access-Control-Expose-Headers too.
 */
export async function markFromCache({ cachedResponse }: { cachedResponse?: Response | null }): Promise<Response | null | undefined> {
  if (!cachedResponse) return cachedResponse
  const headers = new Headers(cachedResponse.headers)
  headers.set('x-artbeat-from-cache', '1')
  const exposed = headers.get('access-control-expose-headers')
  headers.set('access-control-expose-headers', exposed ? `${exposed}, x-artbeat-from-cache` : 'x-artbeat-from-cache')
  return new Response(await cachedResponse.blob(), {
    status:     cachedResponse.status,
    statusText: cachedResponse.statusText,
    headers,
  })
}
