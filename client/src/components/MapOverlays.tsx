import { useState } from 'react'
import { useT } from '../hooks/useT'
import { artFormName } from '../lib/dataNames'
import { isWaiting, statusMessage, type ListStatus } from '../lib/coldStart'
import type { LegendEntry } from '../lib/mapFilters'
import { SkeletonPins } from './Skeleton'

/**
 * The small pieces floating over the map (R38): what shows while the list
 * loads, the "Tap a pin" hint, and the colour legend. Kept out of MapPage so
 * they render without Leaflet, which needs a real browser.
 */

// ─── Loading: skeleton pins, never a bare spinner ────────────────────────────

/**
 * While there is nothing to pin yet: placeholder pins over the map. The map
 * itself stays visible and usable; there is no blocking overlay. The words go
 * in `MapStatusLine`.
 */
export function MapLoadingLayer({ status }: { status: ListStatus }) {
  if (!isWaiting(status)) return null
  return <SkeletonPins className="z-[450]" />
}

/**
 * The one-line status under the date chips: "Loading shows…" at first, then
 * "Waking up the server…" or "Showing saved list…" once the request is slow.
 * Null when there is nothing to say (the list is fresh, or failed: the toast
 * says so).
 */
export function MapStatusLine({ status }: { status: ListStatus }) {
  const { t } = useT()
  const text = statusMessage(status) ?? (status === 'loading' ? t('map.loadingShows') : null)
  if (!text) return null
  return (
    <p
      role="status"
      aria-live="polite"
      className="bg-white/95 rounded-full shadow-md px-3.5 py-1.5 text-xs font-medium text-gray-700 text-center max-w-full"
    >
      {text}
    </p>
  )
}

// ─── "Tap a pin" hint ─────────────────────────────────────────────────────────

/**
 * Has a pin been tapped (or the hint dismissed) since the app opened? Kept in
 * memory only, so nothing new is stored on the device (the privacy page lists
 * what is). Shared across visits to the map within one app session.
 */
let hintDone = false

export function markPinHintDone(): void { hintDone = true }
export function isPinHintDone(): boolean { return hintDone }
/** For tests. */
export function __resetPinHint(): void { hintDone = false }

/**
 * Small controls below get a 44 px hit area (WCAG 2.5.5) from an invisible
 * ::after box (marked data-hit), so they look as small as before.
 */
export function TapPinHint({ onDismiss }: { onDismiss: () => void }) {
  const { t } = useT()
  return (
    <div className="pointer-events-auto flex items-center gap-1 bg-gray-900/85 text-white rounded-full shadow-md pl-3.5 pr-1 text-xs font-medium">
      <span className="py-1.5">{t('map.tapPinHint')}</span>
      <button
        type="button"
        onClick={onDismiss}
        aria-label={t('map.dismissHint')}
        data-hit="44"
        className="relative w-8 h-8 -my-1 flex items-center justify-center rounded-full hover:bg-white/10 after:absolute after:-inset-1.5 after:content-['']"
      >
        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24" aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
        </svg>
      </button>
    </div>
  )
}

// ─── Legend ──────────────────────────────────────────────────────────────────

/**
 * What the pin colours mean. Collapsed it is a small pill with the colours;
 * tapped it lists each art form on the map. Entries come from `pinLegend`.
 */
export function MapLegend({ entries, defaultOpen = false }: { entries: LegendEntry[]; defaultOpen?: boolean }) {
  const { t, lang } = useT()
  const [open, setOpen] = useState(defaultOpen)
  if (entries.length === 0) return null

  return (
    <div className="pointer-events-auto flex flex-col items-start gap-1.5">
      {open && (
        <ul
          id="map-legend-list"
          className="bg-white/95 rounded-2xl shadow-md px-3 py-2 space-y-1 max-h-48 overflow-y-auto text-xs text-gray-700"
        >
          {entries.map((e) => (
            <li key={e.color} className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full border-2 border-white shadow-sm shrink-0" style={{ backgroundColor: e.color }} aria-hidden="true" />
              {e.form ? artFormName(e.form, lang) : t('map.legendOther')}
            </li>
          ))}
        </ul>
      )}
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-controls="map-legend-list"
        data-hit="44"
        className="relative flex items-center gap-1.5 bg-white/95 rounded-full shadow-md pl-2.5 pr-3 min-h-[36px] text-xs font-semibold text-gray-700 active:scale-95 transition-transform after:absolute after:-inset-y-1 after:inset-x-0 after:content-['']"
      >
        <span className="flex -space-x-1" aria-hidden="true">
          {entries.slice(0, 4).map((e) => (
            <span key={e.color} className="w-3 h-3 rounded-full border-2 border-white" style={{ backgroundColor: e.color }} />
          ))}
        </span>
        {t('map.legend')}
      </button>
    </div>
  )
}
