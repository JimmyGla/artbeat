import { API_LIST_CACHE, FROM_CACHE_HEADER, SAVED_AT_HEADER, SAVED_MAX_AGE_MS } from './swRules'
import { t } from './i18n'

/**
 * Loading a public list when the API may be asleep.
 *
 * The API runs on Render's free tier, which sleeps after ~15 minutes idle; the
 * first request then takes 30–60 s. A map that sits empty for a minute looks
 * broken, so: ask the network, and if it has not answered within a second
 * show the list saved on this device (the service worker keeps the
 * last good copy) with a note that it is updating. If there is no saved copy,
 * say the server is waking up instead of spinning silently.
 *
 * Kept free of React and the DOM so the timing rules are unit-tested.
 */

/**
 * How long a request may take before we show the saved list. Under a second
 * (R38): within 1 s of opening, the map shows the saved shows, or skeleton
 * pins with "Loading shows…". A warm API that is merely slow may briefly show
 * the saved list first, which is harmless: the fresh one replaces it.
 */
export const SLOW_AFTER_MS = 900

/**
 * With nothing saved, how long before we say the server is waking up. Later
 * than SLOW_AFTER_MS so a warm but slowish API never claims a cold start;
 * until then the status stays 'loading' ("Loading shows…").
 */
export const WAKING_AFTER_MS = 2500

export type ListStatus =
  | 'loading'         // asked, nothing to show yet, not slow yet
  | 'waking'          // very slow and nothing saved: "the server is waking up"
  | 'saved-updating'  // slow; showing the saved copy while the network catches up
  | 'saved-offline'   // the network failed; showing the saved copy
  | 'fresh'           // the network answered
  | 'failed'          // the network failed and nothing was saved

export interface ListLoad<T> {
  status: ListStatus
  data:   T | null
}

/** The parts of a fetch Response this needs, so tests can pass plain objects. */
export interface ResponseLike {
  ok:      boolean
  headers: { get(name: string): string | null }
  json():  Promise<unknown>
}

export interface LoadDeps {
  fetch:     (url: string) => Promise<ResponseLike>
  /** The saved copy of `url`, or null. Must not throw. */
  readSaved: (url: string) => Promise<unknown>
}

/**
 * Load `url`, reporting every change of state to `onChange`.
 * Returns a cancel function; after it is called `onChange` is never called again.
 */
export function loadList<T>(
  url:      string,
  deps:     LoadDeps,
  onChange: (state: ListLoad<T>) => void,
  slowAfterMs = SLOW_AFTER_MS,
  wakingAfterMs = WAKING_AFTER_MS,
): () => void {
  let settled   = false
  let cancelled = false
  let shown: T | null = null
  let wakeTimer: ReturnType<typeof setTimeout> | undefined

  const emit = (state: ListLoad<T>) => { if (!cancelled) onChange(state) }
  const read = async (): Promise<T | null> => {
    try { return ((await deps.readSaved(url)) as T | null) ?? null } catch { return null }
  }

  emit({ status: 'loading', data: null })

  const timer = setTimeout(async () => {
    if (settled || cancelled) return
    const saved = await read()
    if (settled || cancelled) return // the network won while we were reading
    if (saved !== null) {
      shown = saved
      emit({ status: 'saved-updating', data: saved })
    } else {
      // Nothing saved: keep "Loading shows…" until the request is really slow.
      wakeTimer = setTimeout(() => {
        if (!settled && !cancelled) emit({ status: 'waking', data: null })
      }, Math.max(0, wakingAfterMs - slowAfterMs))
    }
  }, slowAfterMs)

  const fail = async () => {
    settled = true
    clearTimeout(timer)
    clearTimeout(wakeTimer)
    const saved = shown ?? await read()
    emit(saved !== null ? { status: 'saved-offline', data: saved } : { status: 'failed', data: null })
  }

  deps.fetch(url).then(
    async (res) => {
      if (!res.ok) return fail()
      let data: T
      try { data = (await res.json()) as T } catch { return fail() }
      settled = true
      clearTimeout(timer)
      clearTimeout(wakeTimer)
      // The service worker answers from the device when the network failed;
      // it tags that answer so we don't present it as current.
      emit({ status: res.headers.get(FROM_CACHE_HEADER) ? 'saved-offline' : 'fresh', data })
    },
    fail,
  )

  return () => { cancelled = true; clearTimeout(timer); clearTimeout(wakeTimer) }
}

/** True while there is nothing to show yet. */
export function isWaiting(status: ListStatus): boolean {
  return status === 'loading' || status === 'waking'
}

/** The short note shown with the list, or null when there is nothing to say. */
export function statusMessage(status: ListStatus): string | null {
  switch (status) {
    case 'waking':         return t('coldStart.waking')
    case 'saved-updating': return t('coldStart.savedUpdating')
    case 'saved-offline':  return t('coldStart.savedOffline')
    default:               return null
  }
}

/**
 * The service worker's saved copy of `url`, read straight from Cache Storage.
 * Null when there is none, when Cache Storage is unavailable (old browsers,
 * the native apps, which register no service worker) or on any error.
 */
export async function readSavedList(url: string, now: number = Date.now()): Promise<unknown> {
  try {
    if (typeof caches === 'undefined') return null
    // ignoreVary: the API varies on Origin, and a bare URL has none.
    const res = await caches.match(url, { cacheName: API_LIST_CACHE, ignoreVary: true })
    // Reading Cache Storage directly skips the worker's expiration check,
    // so the age rule is applied here too.
    if (!res || !isSavedFresh(res.headers, now)) return null
    return await res.json()
  } catch {
    return null
  }
}

/**
 * Was this copy saved within SAVED_MAX_AGE_MS? Uses the worker's own stamp,
 * falling back to the server's Date header. No date at all counts as stale:
 * an undated list could be from any time.
 */
export function isSavedFresh(headers: { get(name: string): string | null }, now: number = Date.now()): boolean {
  const stamped = Number(headers.get(SAVED_AT_HEADER))
  const savedAt = stamped > 0 ? stamped : Date.parse(headers.get('date') ?? '')
  if (!Number.isFinite(savedAt)) return false
  return now - savedAt <= SAVED_MAX_AGE_MS
}

/** Today's date in Milan as YYYY-MM-DD. */
export function romeToday(now: Date = new Date()): string {
  // en-CA formats as YYYY-MM-DD.
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Rome' }).format(now)
}

/**
 * A saved list can be days old; leave out shows that have closed since.
 * A show is still on through its end date, judged by the calendar in Milan.
 * No end date (permanent, or unknown) is kept.
 */
export function dropEnded<T extends { endsOn: string | null }>(items: T[], now: Date = new Date()): T[] {
  const today = romeToday(now)
  return items.filter((e) => !e.endsOn || e.endsOn.slice(0, 10) >= today)
}
