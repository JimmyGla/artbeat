import { useState, useEffect, useMemo, useRef, useCallback } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useVirtualizer } from '@tanstack/react-virtual'
import ExhibitionCard, { ExhibitionCardData } from '../components/ExhibitionCard'
import VenueCard, { VenueCardData } from '../components/VenueCard'
import CitySelector  from '../components/CitySelector'
import { SkeletonGrid, SkeletonList } from '../components/Skeleton'
import { useCity }   from '../context/CityContext'
import { useToast }  from '../context/ToastContext'
import { useDebounce } from '../hooks/useDebounce'
import { useTitle }  from '../hooks/useTitle'
import { MemCache }  from '../lib/memCache'
import { API_BASE, connectionError }  from '../lib/api'
import { useUserLocation } from '../hooks/useUserLocation'
import { track } from '../lib/telemetry'
import { whatsOnList, exhibitionCountLabel } from '../lib/discoverList'
import { applyDateChip } from '../lib/dateRanges'
import { useT } from '../hooks/useT'
import { useHideOnScroll } from '../hooks/useHideOnScroll'
import { cityName } from '../lib/dataNames'
import type { MessageKey } from '../lib/i18n'
import DiscoverFilters, { type ArtFormData } from '../components/DiscoverFilters'
import { QUICK_DATE_CHIPS, sheetFilterCount, toggleQuickDate, type DateFilter } from '../lib/discoverHeader'

// ─── Types ────────────────────────────────────────────────────────────────────

type ViewTab    = 'onNow' | 'venues'

const QUICK_DATE_LABEL: Record<(typeof QUICK_DATE_CHIPS)[number], MessageKey> = {
  weekend: 'discover.date.weekend',
  closing: 'discover.date.closing',
}

/** Header chips: 44 px tall, one style for every chip in the quick row. */
const chipClass = (active: boolean) =>
  `shrink-0 whitespace-nowrap min-h-[44px] px-4 rounded-full text-sm font-semibold transition-colors ${
    active ? 'bg-brand-600 text-white shadow-sm' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
  }`

/**
 * "This weekend" and "Closing soon" (R12) are applied here, on the full list,
 * by lib/dateRanges.ts — the same module the map's chips use — so they fetch
 * what "All" fetches. The other chips still narrow on the server.
 */
const isClientDateFilter = (f: DateFilter): f is 'weekend' | 'closing' => f === 'weekend' || f === 'closing'

const API = API_BASE

// ─── Module-level cache (survives re-renders, expires after 5 min) ────────────

const eventsCache = new MemCache<ExhibitionCardData[]>()
const venuesCache = new MemCache<VenueCardData[]>()

// ─── Helpers ──────────────────────────────────────────────────────────────────

function getDateRange(filter: DateFilter): { dateFrom?: string; dateTo?: string } {
  const now   = new Date()
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  switch (filter) {
    case 'today': {
      const end = new Date(today); end.setHours(23, 59, 59, 999)
      return { dateFrom: today.toISOString(), dateTo: end.toISOString() }
    }
    case 'week': {
      const end = new Date(today); end.setDate(today.getDate() + 7)
      return { dateFrom: today.toISOString(), dateTo: end.toISOString() }
    }
    case 'month': {
      const start = new Date(now.getFullYear(), now.getMonth(), 1)
      const end   = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999)
      return { dateFrom: start.toISOString(), dateTo: end.toISOString() }
    }
    default: return {}
  }
}

function buildEventsCacheKey(slug: string, category: string | null, dateFilter: DateFilter): string {
  return `${slug}:${category ?? ''}:${dateFilter}`
}

// ─── Pull-to-refresh indicator ────────────────────────────────────────────────

function PullIndicator({ distance, refreshing }: { distance: number; refreshing: boolean }) {
  const THRESHOLD = 60
  const progress  = Math.min(distance / THRESHOLD, 1)
  const opacity   = Math.min(progress * 2, 1)

  if (distance === 0 && !refreshing) return null

  return (
    <div
      className="absolute left-0 right-0 z-10 flex justify-center pointer-events-none"
      style={{ top: `${distance - 48}px`, opacity }}
    >
      <div className={`w-9 h-9 rounded-full bg-white shadow-md flex items-center justify-center ${refreshing ? 'animate-spin' : ''}`}>
        <svg
          className="w-5 h-5 text-brand-600"
          fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"
          style={{ transform: refreshing ? undefined : `rotate(${Math.round(progress * 360)}deg)` }}
          aria-hidden="true"
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
        </svg>
      </div>
    </div>
  )
}

// ─── Empty state ──────────────────────────────────────────────────────────────

function EmptyState({ view }: { view: ViewTab }) {
  const { t } = useT()
  return (
    <div className="flex flex-col items-center justify-center py-20 px-8 text-center">
      <svg viewBox="0 0 120 100" className="w-36 h-28 mb-5 opacity-50" fill="none" aria-hidden="true">
        <circle cx="60" cy="50" r="42" stroke="#E5E7EB" strokeWidth="2" />
        <circle cx="60" cy="50" r="28" stroke="#E5E7EB" strokeWidth="1.5" />
        <circle cx="54" cy="44" r="14" stroke="#9CA3AF" strokeWidth="3" />
        <line x1="64" y1="54" x2="76" y2="66" stroke="#9CA3AF" strokeWidth="3" strokeLinecap="round" />
        <circle cx="86" cy="22" r="2.5" fill="#D1D5DB" />
        <circle cx="32" cy="74" r="2"   fill="#D1D5DB" />
        <circle cx="90" cy="70" r="1.5" fill="#D1D5DB" />
      </svg>
      <p className="font-bold text-gray-700 text-base mb-1">
        {t(view === 'onNow' ? 'discover.empty.onNow.title' : 'discover.empty.venues.title')}
      </p>
      <p className="text-sm text-gray-400 max-w-xs">
        {t(view === 'onNow' ? 'discover.empty.onNow.body' : 'discover.empty.venues.body')}
      </p>
    </div>
  )
}

// ─── Virtualised exhibitions grid ──────────────────────────────────────────────────
// Groups exhibitions into rows of 2 for useVirtualizer, avoiding DOM nodes for
// off-screen rows.

const COLUMNS     = 2
const ROW_HEIGHT  = 240  // px estimate per card row (image ~90 + content ~120 + gap)

function VirtualExhibitionsGrid({
  events,
  scrollRef,
  distances,
}: {
  events:    ExhibitionCardData[]
  scrollRef: React.RefObject<HTMLDivElement>
  /** Present only in Near-me mode; keyed by exhibition id. */
  distances?: Map<string, number> | null
}) {
  const rowCount = Math.ceil(events.length / COLUMNS)

  const virtualizer = useVirtualizer({
    count:            rowCount,
    getScrollElement: () => scrollRef.current,
    estimateSize:     () => ROW_HEIGHT,
    overscan:         3,
  })

  return (
    <div
      className="px-4 pt-0 pb-[calc(var(--nav-h)+1.5rem)]"
      style={{ height: virtualizer.getTotalSize(), position: 'relative' }}
    >
      {virtualizer.getVirtualItems().map((virtualRow) => {
        const startIdx = virtualRow.index * COLUMNS
        const items    = events.slice(startIdx, startIdx + COLUMNS)

        return (
          <div
            key={virtualRow.key}
            data-index={virtualRow.index}
            ref={virtualizer.measureElement}
            style={{
              position:  'absolute',
              top:        0,
              left:       0,
              width:      '100%',
              transform: `translateY(${virtualRow.start}px)`,
            }}
          >
            <div className="grid grid-cols-2 gap-3 py-1.5">
              {items.map((event) => (
                <ExhibitionCard
                  key={event.id}
                  exhibition={event}
                  distanceM={distances?.get(event.id)}
                />
              ))}
              {/* Padding cell when last row has only 1 item */}
              {items.length < COLUMNS && <div />}
            </div>
          </div>
        )
      })}
    </div>
  )
}

// ─── Main Component ───────────────────────────────────────────────────────────

export default function DiscoverPage() {
  const { city, citySlug } = useCity()
  const { showToast }      = useToast()
  const [searchParams]     = useSearchParams()
  const { t, tn, lang }    = useT()

  useTitle(city ? t('discover.titleIn', { city: cityName(city, lang) }) : t('discover.title'))

  // ── Filter state ──────────────────────────────────────────────────────────
  const [search,           setSearch]           = useState('')
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null)
  const [dateFilter,       setDateFilter]       = useState<DateFilter>('all')
  const [showPermanent,    setShowPermanent]    = useState(false)
  const [view,             setView]             = useState<ViewTab>(searchParams.get('tab') === 'venues' ? 'venues' : 'onNow')

  const debouncedSearch = useDebounce(search, 300)

  // Searching is worth measuring — whether people search at all, and whether
  // they find anything. The query text itself is never recorded: it is
  // free-form user input, which is the single most likely place for personal
  // data to enter analytics. Length and result count answer the question
  // without carrying the content.
  useEffect(() => {
    const q = debouncedSearch.trim()
    if (q.length < 2) return
    track('search_performed', { length: q.length, results: filteredCount.current })
  }, [debouncedSearch])

  // ── Data state ────────────────────────────────────────────────────────────
  const [events,        setEvents]        = useState<ExhibitionCardData[]>([])
  const [venues,        setVenues]        = useState<VenueCardData[]>([])
  const [artForms,      setArtForms]      = useState<ArtFormData[]>([])
  const [eventsLoading, setEventsLoading] = useState(true)
  const [venuesLoading, setVenuesLoading] = useState(false)
  const [venuesFetched, setVenuesFetched] = useState(false)

  // ── Pull-to-refresh state ─────────────────────────────────────────────────
  // ── Near me ───────────────────────────────────────────────────────────────
  //
  // A separate result set rather than a client-side sort of `events`: distance
  // is computed by PostGIS against the venue coordinates, and the endpoint also
  // excludes placeholder venues, which have city-centre coordinates and would
  // otherwise all rank as "200 m away".
  const { locate, status: locStatus, clear: clearLocation } = useUserLocation()
  const [nearMe,        setNearMe]        = useState(false)
  const [nearbyIds,     setNearbyIds]     = useState<Map<string, number> | null>(null)
  const [nearbyLoading, setNearbyLoading] = useState(false)
  // Bumped by "Clear filters": a lookup still pending when the filters are
  // cleared must not switch Near me back on when it answers.
  const nearbyRequest = useRef(0)

  const [pullDistance, setPullDistance] = useState(0)
  const [refreshing,   setRefreshing]   = useState(false)
  const touchStartY    = useRef(0)
  const isPulling      = useRef(false)
  const PULL_THRESHOLD = 60

  // ── Scroll container ref ──────────────────────────────────────────────────
  const listRef = useRef<HTMLDivElement>(null)

  // ── Compact header (R35) ──────────────────────────────────────────────────
  // Medium, date and Near me live in a sheet; the header slides away while
  // the list scrolls down and comes back on the way up.
  const filtersBtnRef = useRef<HTMLButtonElement>(null)
  const searchRef     = useRef<HTMLInputElement>(null)
  const [filtersOpen, setFiltersOpen] = useState(false)
  const { hidden: headerHidden, reveal: revealHeader } = useHideOnScroll(listRef, searchRef)
  const closeFilters = useCallback(() => {
    setFiltersOpen(false)
    filtersBtnRef.current?.focus()
  }, [])

  // ── Fetch categories once ─────────────────────────────────────────────────
  useEffect(() => {
    fetch(`${API}/api/art-forms`)
      .then((r) => r.json())
      .then((data: ArtFormData[]) => setArtForms(data))
      .catch(() => showToast(t('error.categories'), 'error'))
  }, [])  // eslint-disable-line react-hooks/exhaustive-deps

  // ── Fetch / cache events ──────────────────────────────────────────────────
  const fetchEvents = useCallback(
    async (bustCache = false) => {
      if (!citySlug) return
      const serverFilter: DateFilter = isClientDateFilter(dateFilter) ? 'all' : dateFilter
      const cacheKey = buildEventsCacheKey(citySlug, selectedCategory, serverFilter)

      if (!bustCache) {
        const cached = eventsCache.get(cacheKey)
        if (cached) { setEvents(cached); setEventsLoading(false); return }
      } else {
        eventsCache.invalidate(cacheKey)
      }

      setEventsLoading(true)
      try {
        const params = new URLSearchParams()
        if (selectedCategory) params.set('artForm', selectedCategory)
        const { dateFrom, dateTo } = getDateRange(serverFilter)
        if (dateFrom) params.set('dateFrom', dateFrom)
        if (dateTo)   params.set('dateTo',   dateTo)

        const data: ExhibitionCardData[] = await fetch(
          `${API}/api/cities/${citySlug}/exhibitions?${params}`,
        ).then((r) => {
          if (!r.ok) throw new Error(`HTTP ${r.status}`)
          return r.json()
        })

        eventsCache.set(cacheKey, data)
        setEvents(data)
        listRef.current?.scrollTo({ top: 0 })
      } catch {
        showToast(connectionError(t('error.what.whatsOn')), 'error')
      } finally {
        setEventsLoading(false)
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps -- t only words the toast; a language switch must not refetch
    [citySlug, selectedCategory, dateFilter, showToast],
  )

  useEffect(() => { fetchEvents() }, [fetchEvents])

  // ── Lazy-fetch venues ─────────────────────────────────────────────────────
  useEffect(() => {
    if (view !== 'venues' || venuesFetched || !citySlug) return
    setVenuesLoading(true)

    const cached = venuesCache.get(citySlug)
    if (cached) { setVenues(cached); setVenuesFetched(true); setVenuesLoading(false); return }

    fetch(`${API}/api/cities/${citySlug}/venues`)
      .then((r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`)
        return r.json()
      })
      .then((data: VenueCardData[]) => {
        venuesCache.set(citySlug, data)
        setVenues(data)
        setVenuesFetched(true)
      })
      .catch(() => showToast(connectionError(t('error.what.venues')), 'error'))
      .finally(() => setVenuesLoading(false))
  }, [view, venuesFetched, citySlug, showToast])  // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => { setVenuesFetched(false) }, [citySlug])

  // ── Pull-to-refresh handlers ──────────────────────────────────────────────
  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    if ((listRef.current?.scrollTop ?? 1) > 0) return
    touchStartY.current = e.touches[0].clientY
    isPulling.current   = true
  }, [])

  const handleTouchMove = useCallback((e: React.TouchEvent) => {
    if (!isPulling.current) return
    const delta = e.touches[0].clientY - touchStartY.current
    if (delta > 0) setPullDistance(Math.min(delta * 0.5, 100))
  }, [])

  const handleTouchEnd = useCallback(async () => {
    if (!isPulling.current) return
    isPulling.current = false

    if (pullDistance >= PULL_THRESHOLD) {
      setRefreshing(true)
      await fetchEvents(true)
      if (view === 'venues') { venuesCache.invalidatePrefix(citySlug ?? ''); setVenuesFetched(false) }
      setRefreshing(false)
    }
    setPullDistance(0)
  }, [pullDistance, fetchEvents, view, citySlug])

  // ── Client-side search filter ─────────────────────────────────────────────
  const toggleNearMe = useCallback(async () => {
    if (nearMe) {
      setNearMe(false)
      setNearbyIds(null)
      clearLocation()
      return
    }

    const request = ++nearbyRequest.current
    setNearbyLoading(true)
    try {
      const at = await locate()
      if (request !== nearbyRequest.current) return
      if (!at) {
        // Distinguish refusal from failure: the fix differs, and "try again"
        // is useless advice for a denied permission.
        showToast(
          t(locStatus === 'denied' ? 'location.denied' : 'location.failed'),
          'error',
        )
        return
      }

      const params = new URLSearchParams({
        lat: String(at.lat), lng: String(at.lng), radius: '5',
      })
      const rows: { id: string; distanceM: number }[] = await fetch(
        `${API}/api/cities/${citySlug}/exhibitions/nearby?${params}`,
      ).then((r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`)
        return r.json()
      })
      if (request !== nearbyRequest.current) return

      setNearbyIds(new Map(rows.map((r) => [r.id, r.distanceM])))
      setNearMe(true)
      // Result count, never the coordinates: where the user is, is not ours.
      track('near_me_used', { results: rows.length })
      listRef.current?.scrollTo({ top: 0 })
    } catch {
      if (request === nearbyRequest.current) showToast(t('location.nearbyFailed'), 'error')
    } finally {
      if (request === nearbyRequest.current) setNearbyLoading(false)
    }
  }, [nearMe, locate, locStatus, citySlug, showToast, clearLocation, t])

  const filteredEvents = useMemo(() => {
    let list = whatsOnList(events, showPermanent)
    // Same helper as the map's chips (R37), so the two screens agree.
    if (isClientDateFilter(dateFilter)) list = applyDateChip(list, dateFilter)
    if (debouncedSearch.trim()) {
      const q = debouncedSearch.toLowerCase()
      list = list.filter((e) => e.title.toLowerCase().includes(q))
    }
    if (nearMe && nearbyIds) {
      // Intersect rather than replace, so the art-form and date filters still
      // apply — "near me" narrows the current view, it does not escape it.
      list = list
        .filter((e) => nearbyIds.has(e.id))
        .sort((a, b) => nearbyIds.get(a.id)! - nearbyIds.get(b.id)!)
    }
    return list
  }, [events, showPermanent, dateFilter, debouncedSearch, nearMe, nearbyIds])

  // Read by the search event above. A ref rather than state: this feeds
  // telemetry only, and making it state would re-render on every keystroke.
  const filteredCount = useRef(0)
  filteredCount.current = filteredEvents.length

  const filteredVenues = useMemo(() => {
    if (!debouncedSearch.trim()) return venues
    const q = debouncedSearch.toLowerCase()
    return venues.filter((v) =>
      v.name.toLowerCase().includes(q) || v.address.toLowerCase().includes(q),
    )
  }, [venues, debouncedSearch])

  const resultCount = view === 'onNow' ? filteredEvents.length : filteredVenues.length
  const sheetCount  = sheetFilterCount({ category: selectedCategory, dateFilter, nearMe })
  const isLoading   = view === 'onNow' ? eventsLoading : venuesLoading

  const handleTabChange = (tab: ViewTab) => {
    setView(tab)
    listRef.current?.scrollTo({ top: 0 })
  }

  // ─────────────────────────────────────────────────────────────────────────

  return (
    <div className="flex flex-col bg-gray-50 h-dvh">

      {/* ── STICKY HEADER (R35: compact) ────────────────────────────── */}
      {/* The outer strip keeps the status-bar inset; only the rows inside
          collapse (grid rows 1fr → 0fr) when the list scrolls down. */}
      <div
        data-testid="discover-header"
        onFocus={revealHeader}
        className="sticky top-0 z-20 bg-white border-b border-gray-100 shadow-sm"
        style={{ paddingTop: 'env(safe-area-inset-top, 0px)' }}
      >
        <div
          className="grid transition-[grid-template-rows] duration-200 ease-out"
          style={{ gridTemplateRows: headerHidden ? '0fr' : '1fr' }}
        >
        <div className="min-h-0 overflow-hidden">
        <h1 className="sr-only">{t('discover.title')}</h1>

        {/* Row 1: view tabs + city */}
        <div className="px-4 pt-2 flex items-center justify-between gap-3">
          <div role="tablist" aria-label={t('discover.viewMode')} className="flex bg-gray-100 rounded-xl">
            {([['onNow', 'discover.tab.onNow'], ['venues', 'discover.tab.venues']] as [ViewTab, MessageKey][]).map(([tab, label]) => (
              <button
                key={tab}
                role="tab"
                aria-selected={view === tab}
                onClick={() => handleTabChange(tab)}
                className={`px-4 rounded-xl text-sm font-semibold whitespace-nowrap transition-all min-h-[44px] ${
                  view === tab
                    ? 'bg-white text-gray-900 shadow-sm ring-1 ring-gray-200'
                    : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                {t(label)}
              </button>
            ))}
          </div>
          <CitySelector variant="row" />
        </div>

        {/* Row 2: search, full width so the placeholder fits, + Filters */}
        <div className="px-4 pt-2 flex items-center gap-2">
          <div className="relative flex-1 min-w-0">
            <svg
              className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none"
              fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            <input
              ref={searchRef}
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t('discover.searchPlaceholder')}
              aria-label={t('discover.searchLabel')}
              className="w-full h-11 pl-9 pr-11 text-sm bg-gray-100 rounded-xl border-0 focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
            {search && (
              <button
                onClick={() => setSearch('')}
                aria-label={t('discover.clearSearch')}
                className="absolute right-0 top-1/2 -translate-y-1/2 w-11 h-11 flex items-center justify-center text-gray-400 hover:text-gray-600"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            )}
          </div>

          {/* Filters: medium, date and Near me only narrow What's on. */}
          {view === 'onNow' && (
            <button
              ref={filtersBtnRef}
              type="button"
              onClick={() => setFiltersOpen(true)}
              aria-haspopup="dialog"
              aria-expanded={filtersOpen}
              aria-label={sheetCount > 0 ? `${t('map.filters')}, ${tn('map.filtersActive', sheetCount)}` : t('map.filters')}
              className={`relative shrink-0 w-11 h-11 flex items-center justify-center rounded-xl transition-colors ${
                sheetCount > 0 ? 'bg-brand-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2a1 1 0 01-.293.707L13 13.414V19a1 1 0 01-.553.894l-4 2A1 1 0 017 21v-7.586L3.293 6.707A1 1 0 013 6V4z" />
              </svg>
              {sheetCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-white text-brand-600 ring-1 ring-brand-600 rounded-full w-5 h-5 flex items-center justify-center text-xs font-bold leading-none" aria-hidden="true">
                  {sheetCount}
                </span>
              )}
            </button>
          )}
        </div>

        {/* Row 3: one row of quick chips (What's on only) */}
        {view === 'onNow' && (
          <div role="group" aria-label={t('discover.quickFilters')} className="flex gap-2 px-4 pt-2 overflow-x-auto scrollbar-none">
            {QUICK_DATE_CHIPS.map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => setDateFilter((d) => toggleQuickDate(d, key))}
                aria-pressed={dateFilter === key}
                className={chipClass(dateFilter === key)}
              >
                {t(QUICK_DATE_LABEL[key])}
              </button>
            ))}
            <button
              type="button"
              onClick={() => setShowPermanent((v) => !v)}
              aria-pressed={showPermanent}
              className={chipClass(showPermanent)}
            >
              {t('discover.permanent')}
            </button>
          </div>
        )}

        {/* Result count */}
        <p className="px-4 pt-1.5 pb-2 text-xs leading-4 text-gray-400 font-medium truncate" aria-live="polite">
          {isLoading ? (
            <span className="animate-pulse">{t('common.loading')}</span>
          ) : (
            <>
              {view === 'onNow'
                ? <span className="text-gray-700 font-bold">{exhibitionCountLabel(resultCount)}</span>
                : <><span className="text-gray-700 font-bold">{resultCount}</span> {tn('discover.venueWord', resultCount)}</>}
              {city ? ` ${t('discover.inCity', { city: cityName(city, lang) })}` : ''}
              {view === 'onNow' && nearMe ? ` · ${t('discover.closestFirst')}` : ''}
            </>
          )}
        </p>
        </div>
        </div>
      </div>

      <DiscoverFilters
        open={filtersOpen && view === 'onNow'}
        onClose={closeFilters}
        artForms={artForms}
        selectedCategory={selectedCategory}
        onCategory={setSelectedCategory}
        dateFilter={dateFilter}
        onDate={setDateFilter}
        nearMe={nearMe}
        nearbyLoading={nearbyLoading}
        onToggleNearMe={toggleNearMe}
        onClear={() => {
          setSelectedCategory(null)
          setDateFilter('all')
          // Never through toggleNearMe: while a lookup is pending, nearMe is
          // still false and toggling would start a second one.
          nearbyRequest.current++
          setNearbyLoading(false)
          setNearMe(false)
          setNearbyIds(null)
          clearLocation()
        }}
        resultLabel={exhibitionCountLabel(filteredEvents.length)}
      />

      {/* ── SCROLLABLE LIST ─────────────────────────────────────────── */}
      <div
        ref={listRef}
        className="flex-1 overflow-y-auto relative"
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
      >
        {/* Pull-to-refresh indicator */}
        <PullIndicator distance={pullDistance} refreshing={refreshing} />

        {/* Loading skeletons */}
        {isLoading && (
          view === 'onNow' ? <SkeletonGrid count={6} /> : <SkeletonList count={4} />
        )}

        {/* What's on — virtualised 2-column grid */}
        {!isLoading && view === 'onNow' && (
          filteredEvents.length === 0
            ? <EmptyState view="onNow" />
            : <VirtualExhibitionsGrid
                events={filteredEvents}
                scrollRef={listRef}
                distances={nearMe ? nearbyIds : null}
              />
        )}

        {/* Venues — standard list (rarely has 100+ items) */}
        {!isLoading && view === 'venues' && (
          filteredVenues.length === 0
            ? <EmptyState view="venues" />
            : (
              <div className="flex flex-col gap-3 p-4 pb-6">
                {filteredVenues.map((venue) => (
                  <VenueCard key={venue.id} venue={venue} />
                ))}
              </div>
            )
        )}
      </div>
    </div>
  )
}
