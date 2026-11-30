/**
 * Serves index.html for a share link, with that show's or venue's Open Graph
 * tags in <head> (R8). Used by functions/e/[id].ts and functions/v/[id].ts.
 *
 * Link-preview crawlers (WhatsApp, Telegram, …) do not run JavaScript, so the
 * SPA's own <head> can't describe one show. This puts the right tags in the
 * HTML, then the SPA boots as usual and routes /e/:id to the detail page.
 *
 * Never fails the page: if the API is asleep, slow, down or says 404, the
 * generic index.html goes out unchanged. Decisions live in src/lib/shareMeta.ts.
 */

import {
  PUBLIC_API_ORIGIN,
  REPLACED_HEAD_SELECTORS,
  lookupMeta,
  lookupTimeoutFor,
  renderMetaTags,
  type ShareKind,
} from '../../src/lib/shareMeta'

export interface ShareEnv {
  ASSETS: Fetcher
  /** Set in the Pages project for the build; Functions see it at runtime too. */
  VITE_API_URL?: string
}

/** Edge-cache API answers briefly: a link shared in a group is fetched by every member's app. */
const CACHE_TTL_BY_STATUS = { '200-299': 600, '404': 60, '500-599': 0 }

export async function sharePage(kind: ShareKind, ctx: EventContext<ShareEnv, 'id', unknown>): Promise<Response> {
  const { request, env, params } = ctx
  const origin = new URL(request.url).origin

  // Always the SPA shell. Fetching "/" rather than "/index.html": Pages
  // redirects the latter.
  const shell = await env.ASSETS.fetch(new URL('/', request.url))
  if (!shell.ok) return shell

  const apiOrigin = env.VITE_API_URL && /^https:\/\//.test(env.VITE_API_URL) ? env.VITE_API_URL : PUBLIC_API_ORIGIN

  const meta = await lookupMeta(kind, params.id, {
    origin,
    apiOrigin,
    timeoutMs: lookupTimeoutFor(request.headers.get('user-agent')),
    fetch: (url, init) => fetch(url, {
      ...init,
      cf: { cacheEverything: true, cacheTtlByStatus: CACHE_TTL_BY_STATUS },
    }),
  })
  if (!meta) return shell

  const tags = renderMetaTags(meta)
  let rewriter = new HTMLRewriter()
  for (const selector of REPLACED_HEAD_SELECTORS) {
    rewriter = rewriter.on(selector, { element: (el) => { el.remove() } })
  }
  rewriter = rewriter.on('head', { element: (el) => { el.append(tags, { html: true }) } })

  const res = rewriter.transform(shell)
  const out = new Response(res.body, res)
  // The body changed, so the shell's validator no longer describes it.
  out.headers.delete('etag')
  return out
}
