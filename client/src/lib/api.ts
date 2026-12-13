import { Capacitor } from '@capacitor/core'
import { PUBLIC_WEB_ORIGIN, shareUrl, type ShareKind } from './shareMeta'
import { t, type Lang } from './i18n'

const devUrl  = import.meta.env.VITE_API_URL      || 'http://localhost:3001'
const prodUrl = import.meta.env.VITE_PROD_API_URL || devUrl

export const API_BASE: string = Capacitor.isNativePlatform() ? prodUrl : devUrl

/**
 * Public web origin for shareable links.
 *
 * Sharing used to send `window.location.href`, which inside the Capacitor
 * WebView is `capacitor://localhost/...` — a dead link for whoever receives it.
 * VITE_SHARE_BASE_URL overrides it (e.g. a custom domain); unset, links go to
 * the deployed web app, so native builds share working links too.
 */
export const SHARE_BASE: string =
  (import.meta.env.VITE_SHARE_BASE_URL as string | undefined) || PUBLIC_WEB_ORIGIN

/**
 * The link to share for a show or venue: the short `/e/:id` or `/v/:id` on
 * the public web origin, which previews in WhatsApp and Telegram (R8).
 * Never a capacitor:// URL. With `lang`, the link carries `?lang=` so its
 * preview and the app it opens use the sharer's language.
 */
export function shareTarget(kind: ShareKind, id: string, lang?: Lang): string {
  return shareUrl(SHARE_BASE, kind, id, lang)
}

/**
 * A connection-failure message that says where we were trying to reach.
 * `what` is already translated, e.g. `t('error.what.venues')`.
 *
 * On a dev build the API base is the machine's LAN address, baked in at build
 * time. DHCP reassigns that address, and when it does every request fails with
 * a generic "check your connection" — which reads as a bug in the app and has
 * cost real debugging time more than once. Naming the host turns that into an
 * immediate diagnosis.
 *
 * Only private addresses are named, so this never leaks a production hostname
 * into a user-facing message: for a deployed API the message stays generic.
 */
export function connectionError(what: string): string {
  const isPrivateHost = /\/\/(10\.|127\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|localhost)/.test(API_BASE)
  return isPrivateHost
    ? t('error.loadFailedDev', { what, host: API_BASE.replace(/^https?:\/\//, '') })
    : t('error.loadFailed', { what })
}
