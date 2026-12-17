import 'leaflet/dist/leaflet.css'
import { useState, useEffect, useMemo, useCallback, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  MapContainer,
  TileLayer,
  Marker,
  useMap,
  useMapEvents,
} from 'react-leaflet'
import L from 'leaflet'
import { useUserLocation } from '../hooks/useUserLocation'
import { useCity } from '../context/CityContext'
import { useToast } from '../context/ToastContext'
import CitySelector from '../components/CitySelector'
import LanguageSwitch from '../components/LanguageSwitch'
import { useT } from '../hooks/useT'
import { artFormName, cityName } from '../lib/dataNames'
import { useTitle } from '../hooks/useTitle'
import { API_BASE, connectionError } from '../lib/api'
import { dropEnded, isWaiting, loadList, readSavedList, type ListStatus } from '../lib/coldStart'
import type { DateChip } from '../lib/dateRanges'
import { mapEvents, NO_FORM_COLOR, pinLegend } from '../lib/mapFilters'
import {
  MapLegend, MapLoadingLayer, MapStatusLine, TapPinHint, isPinHintDone, markPinHintDone,
} from '../components/MapOverlays'
import type { MessageKey } from '../lib/i18n'
import {
  accentColor, admissionLabel, dateLabel, formatLabel,
  type Admission, type RunKind,
} from '../lib/format'

// ─── Types ────────────────────────────────────────────────────────────────────

/** The map's date chips (R37), same labels and rules as Discover's. */
const DATE_CHIPS: { key: DateChip; label: MessageKey }[] = [
  { key: 'all',     label: 'discover.date.all'     },
  { key: 'today',   label: 'discover.date.today'   },
  { key: 'weekend', label: 'discover.date.weekend' },
  { key: 'closing', label: 'discover.date.closing' },
]

const EMPTY_FOR_CHIP: Record<DateChip, MessageKey> = {
  all:     'map.empty',
  today:   'map.empty.today',
  weekend: 'map.empty.weekend',
  closing: 'map.empty.closing',
}

interface ArtFormData { id: string; name: string; slug: string; color: string }

interface ExhibitionData {
  id:         string
  title:      string
  run:        RunKind
  format:     string
  startsOn:   string | null
  endsOn:     string | null
  admission:  Admission
  priceCents: number | null
  imageUrl?:  string | null
  artForms:   { name: string; slug: string; color: string }[]
  venue:      { id: string; name: string; lat: number; lng: number; kind: string; isPlaceholder?: boolean }
}

interface VenueGroup {
  key:        string
  venueName:  string
  lat:        number
  lng:        number
  nextExhibition: ExhibitionData
  exhibitionCount: number
}

// ─── Config ───────────────────────────────────────────────────────────────────

const API = API_BASE
const DRAG_DISMISS_THRESHOLD = 100 // px

// ─── Leaflet icon factories ───────────────────────────────────────────────────

function venueIcon(color: string): L.DivIcon {
  return L.divIcon({
    className: '',
    html: `<div style="width:28px;height:28px;background:${color};border:3px solid #fff;border-radius:50%;box-shadow:0 2px 8px rgba(0,0,0,0.3);cursor:pointer;"></div>`,
    iconSize:   [28, 28],
    iconAnchor: [14, 14],
  })
}

const userLocationIcon = L.divIcon({
  className: '',
  html: '<div class="user-location-dot"></div>',
  iconSize:   [18, 18],
  iconAnchor: [9, 9],
})

// ─── Helpers ──────────────────────────────────────────────────────────────────

// ─── Sub-components (inside MapContainer) ─────────────────────────────────────

function MapController({ center, zoom }: { center: [number, number]; zoom: number }) {
  const map = useMap()
  useEffect(() => { map.setView(center, zoom, { animate: true, duration: 0.6 }) }, [center, zoom, map])
  return null
}

function MapTapHandler({ onTap }: { onTap: () => void }) {
  useMapEvents({ click: onTap })
  return null
}

// ─── Main component ───────────────────────────────────────────────────────────

const MapPage = () => {
  const navigate   = useNavigate()
  const { citySlug, city } = useCity()
  const { showToast }      = useToast()
  const { t, tn, lang }    = useT()

  useTitle(city ? t('map.titleIn', { city: cityName(city, lang) }) : t('map.title'))

  // ── Local map view state ───────────────────────────────────────────────
  const [mapCenter, setMapCenter] = useState<[number, number]>([45.4654, 9.1859])
  const [mapZoom,   setMapZoom]   = useState(13)

  // ── Data ──────────────────────────────────────────────────────────────
  const [events,     setEvents]     = useState<ExhibitionData[]>([])
  const [artForms,   setArtForms]   = useState<ArtFormData[]>([])
  const [listStatus, setListStatus] = useState<ListStatus>('loading')
  const loading = isWaiting(listStatus)

  // ── Filters ───────────────────────────────────────────────────────────
  const [filterOpen,         setFilterOpen]         = useState(false)
  const [selectedCategories, setSelectedCategories] = useState<string[]>([])
  const [freeOnly,           setFreeOnly]           = useState(false)
  const [dateChip,           setDateChip]           = useState<DateChip>('all')

  // ── UI state ──────────────────────────────────────────────────────────
  const [selectedGroup, setSelectedGroup] = useState<VenueGroup | null>(null)
  const [userLocation,  setUserLocation]  = useState<[number, number] | null>(null)
  const [pinHintDone,   setPinHintDone]   = useState(isPinHintDone)
  const { locate, status: locStatus } = useUserLocation()

  // ── Draggable bottom sheet ────────────────────────────────────────────
  const [sheetDragY,    setSheetDragY]    = useState(0)
  const sheetDragStart  = useRef(0)
  const isDraggingSheet = useRef(false)

  // ── Sync map to city ──────────────────────────────────────────────────
  useEffect(() => {
    if (city) { setMapCenter([city.lat, city.lng]); setMapZoom(city.zoomLevel) }
  }, [city])

  // ── Fetch events ──────────────────────────────────────────────────────
  // The API sleeps when idle (Render free tier) and can take a minute to
  // answer. loadList shows the list saved on this device meanwhile, or says
  // the server is waking up, so the map is never just empty: skeleton pins
  // until then (R38). See coldStart.ts.
  useEffect(() => {
    if (!citySlug) return
    setEvents([])
    setSelectedCategories([])
    setFreeOnly(false)
    setSelectedGroup(null)

    return loadList<ExhibitionData[]>(
      `${API}/api/cities/${citySlug}/exhibitions`,
      { fetch: (url) => fetch(url), readSaved: readSavedList },
      ({ status, data }) => {
        setListStatus(status)
        // A saved copy may predate some closings; don't pin shows that ended.
        if (data) setEvents(status === 'fresh' ? data : dropEnded(data))
        if (status === 'failed') showToast(connectionError(t('error.what.mapData')), 'error')
      },
    )
  }, [citySlug, showToast])  // eslint-disable-line react-hooks/exhaustive-deps -- a language switch must not reload the map

  // ── Fetch categories ──────────────────────────────────────────────────
  // Only the filter panel needs these, so a failure doesn't hide the map.
  useEffect(() => {
    fetch(`${API}/api/art-forms`)
      .then((r) => { if (!r.ok) throw new Error(`HTTP ${r.status}`); return r.json() })
      .then((forms: ArtFormData[]) => setArtForms(forms))
      .catch(() => {})
  }, [])

  // ── Derived venue groups ──────────────────────────────────────────────
  const venueGroups = useMemo<VenueGroup[]>(() => {
    // Venues with nothing matching get no marker at all.
    const filtered = mapEvents(events, { chip: dateChip, freeOnly, categories: selectedCategories })
    const map = new Map<string, { events: ExhibitionData[]; venue: ExhibitionData['venue'] }>()
    filtered.forEach((event) => {
      const key = `${event.venue.name}|${event.venue.lat}|${event.venue.lng}`
      if (!map.has(key)) map.set(key, { events: [event], venue: event.venue })
      else               map.get(key)!.events.push(event)
    })
    return Array.from(map.entries()).map(([key, { events: evts, venue }]) => {
      // Under "Closing soon" the venue leads with the show closing first,
      // the order mapEvents already gives.
      const sorted = dateChip === 'closing' ? evts : [...evts].sort((a, b) => {
        // A permanent collection is always on, so it leads.
        if (!a.startsOn) return -1
        if (!b.startsOn) return 1
        return +new Date(a.startsOn) - +new Date(b.startsOn)
      })
      return { key, venueName: venue.name, lat: venue.lat, lng: venue.lng, nextExhibition: sorted[0], exhibitionCount: evts.length }
    })
  }, [events, selectedCategories, freeOnly, dateChip])

  // What the pin colours mean (R38): only the colours on the map right now.
  const legend = useMemo(
    () => pinLegend(venueGroups.map((g) => g.nextExhibition), NO_FORM_COLOR),
    [venueGroups],
  )

  // A chip change can leave the open sheet pointing at a hidden venue.
  useEffect(() => {
    setSelectedGroup((g) => (g && !venueGroups.some((v) => v.key === g.key) ? null : g))
  }, [venueGroups])

  // ── Handlers ──────────────────────────────────────────────────────────
  // Permission handling lives in useUserLocation so this and Discover's
  // "Near me" cannot drift into treating a denial differently.
  const handleLocateMe = useCallback(async () => {
    const at = await locate()
    if (!at) {
      showToast(
        t(locStatus === 'denied' ? 'location.denied' : 'location.failed'),
        'error',
      )
      return
    }
    const coords: [number, number] = [at.lat, at.lng]
    setUserLocation(coords); setMapCenter(coords); setMapZoom(16)
  }, [locate, locStatus, showToast, t])

  const toggleCategory = useCallback((slug: string) => {
    setSelectedCategories((prev) => prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug])
  }, [])

  const dismissPinHint = useCallback(() => {
    markPinHintDone()
    setPinHintDone(true)
  }, [])

  const handlePinClick = useCallback((group: VenueGroup) => {
    dismissPinHint()
    setSelectedGroup(group)
    setSheetDragY(0)
    setFilterOpen(false)
  }, [dismissPinHint])

  const closeSheet = useCallback(() => {
    setSelectedGroup(null)
    setSheetDragY(0)
  }, [])

  // ── Sheet drag handlers ────────────────────────────────────────────────
  const handleSheetTouchStart = useCallback((e: React.TouchEvent) => {
    sheetDragStart.current = e.touches[0].clientY
    isDraggingSheet.current = true
  }, [])

  const handleSheetTouchMove = useCallback((e: React.TouchEvent) => {
    if (!isDraggingSheet.current) return
    const delta = e.touches[0].clientY - sheetDragStart.current
    if (delta > 0) setSheetDragY(delta)
  }, [])

  const handleSheetTouchEnd = useCallback(() => {
    isDraggingSheet.current = false
    if (sheetDragY >= DRAG_DISMISS_THRESHOLD) {
      closeSheet()
    } else {
      setSheetDragY(0) // snap back
    }
  }, [sheetDragY, closeSheet])

  const activeFilterCount = selectedCategories.length + (freeOnly ? 1 : 0)

  // ─────────────────────────────────────────────────────────────────────

  return (
    <div className="fixed inset-0 z-0 overflow-hidden">

      {/* ── MAP ─────────────────────────────────────────────────────── */}
      <MapContainer
        center={mapCenter} zoom={mapZoom}
        className="w-full h-full"
        zoomControl={false} attributionControl={false}
      >
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        />
        <MapController center={mapCenter} zoom={mapZoom} />
        <MapTapHandler onTap={closeSheet} />

        {venueGroups.map((group) => (
          <Marker
            key={group.key}
            position={[group.lat, group.lng]}
            icon={venueIcon(accentColor(group.nextExhibition.artForms, NO_FORM_COLOR))}
            eventHandlers={{ click: () => handlePinClick(group) }}
          />
        ))}
        {userLocation && <Marker position={userLocation} icon={userLocationIcon} />}
      </MapContainer>

      {/* ── TOP BAR ─────────────────────────────────────────────────── */}
      <div className="absolute left-0 right-0 px-3 z-[1000] flex items-start gap-2 pointer-events-none" style={{ top: 'calc(0.5rem + env(safe-area-inset-top, 0px))' }}>
        <div className="pointer-events-auto">
          <CitySelector variant="pill" />
        </div>
        <div className="flex-1" />

        {/* Language: the map is the first screen a visitor sees. */}
        <div className="pointer-events-auto">
          <LanguageSwitch variant="pill" />
        </div>

        {/* Filter button */}
        <button
          onClick={() => setFilterOpen((o) => !o)}
          aria-expanded={filterOpen}
          aria-label={t('map.toggleFilters')}
          className={`pointer-events-auto flex items-center gap-1.5 rounded-full pl-3 pr-4 py-2 shadow-md text-sm font-semibold transition-all active:scale-95 min-h-[44px] ${
            filterOpen || activeFilterCount > 0
              ? 'bg-brand-600 text-white'
              : 'bg-white text-gray-800 hover:bg-gray-50'
          }`}
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2a1 1 0 01-.293.707L13 13.414V19a1 1 0 01-.553.894l-4 2A1 1 0 017 21v-7.586L3.293 6.707A1 1 0 013 6V4z" />
          </svg>
          {t('map.filters')}
          {activeFilterCount > 0 && (
            <span className="bg-white text-brand-600 rounded-full w-5 h-5 flex items-center justify-center text-xs font-bold leading-none" aria-label={tn('map.filtersActive', activeFilterCount)}>
              {activeFilterCount}
            </span>
          )}
        </button>
      </div>

      {/* ── DATE CHIPS (R37) ────────────────────────────────────────── */}
      {/* The outer strip lets the map be dragged around the chips; the inner
          row takes touches itself so it can be scrolled sideways, and is only
          as wide as its chips (or the screen, when they overflow). */}
      <div
        className="absolute left-0 right-0 z-[999] pointer-events-none"
        style={{ top: 'calc(3.75rem + env(safe-area-inset-top, 0px))' }}
      >
        <div
          role="group"
          aria-label={t('discover.filterDate')}
          className="pointer-events-auto w-fit max-w-full flex gap-2 px-3 overflow-x-auto overscroll-x-contain scrollbar-none"
        >
        {DATE_CHIPS.map(({ key, label }) => (
          <button
            key={key}
            type="button"
            onClick={() => setDateChip(key)}
            aria-pressed={dateChip === key}
            className={`shrink-0 whitespace-nowrap min-h-[44px] px-4 rounded-full shadow-md text-sm font-semibold transition-all active:scale-95 ${
              dateChip === key ? 'bg-brand-600 text-white' : 'bg-white text-gray-700'
            }`}
          >
            {t(label)}
          </button>
        ))}
        </div>
      </div>

      {/* ── FILTER PANEL ────────────────────────────────────────────── */}
      <div
        className="absolute left-3 right-3 z-[1000] transition-all duration-300 ease-out"
        style={{
          top: filterOpen
            ? `calc(env(safe-area-inset-top, 0px) + 4rem)`
            : `calc(env(safe-area-inset-top, 0px) + 3rem)`,
          opacity:        filterOpen ? 1 : 0,
          pointerEvents:  filterOpen ? 'auto' : 'none',
        }}
        role="region"
        aria-label={t('map.filters')}
        aria-hidden={!filterOpen}
      >
        <div className="bg-white rounded-2xl shadow-xl p-4">
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2.5">{t('map.medium')}</p>
          <div className="flex flex-wrap gap-2 mb-4" role="group" aria-label={t('map.mediumFilters')}>
            {artForms.map((cat) => {
              const active = selectedCategories.includes(cat.slug)
              return (
                <button
                  key={cat.slug}
                  onClick={() => toggleCategory(cat.slug)}
                  aria-pressed={active}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium border-2 transition-all active:scale-95 min-h-[36px]"
                  style={{
                    backgroundColor: active ? cat.color : 'transparent',
                    borderColor:     cat.color,
                    color:           active ? '#fff' : cat.color,
                  }}
                >
                  {artFormName(cat, lang)}
                </button>
              )
            })}
          </div>

          <div className="flex items-center justify-between pt-3 border-t border-gray-100">
            <span className="text-sm font-medium text-gray-700" id="free-toggle-label">{t('map.freeOnly')}</span>
            <button
              onClick={() => setFreeOnly((f) => !f)}
              role="switch"
              aria-checked={freeOnly}
              aria-labelledby="free-toggle-label"
              className={`relative w-11 h-6 rounded-full transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 ${freeOnly ? 'bg-brand-600' : 'bg-gray-200'}`}
            >
              <span className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform duration-200 ${freeOnly ? 'translate-x-5' : 'translate-x-0'}`} />
            </button>
          </div>
        </div>
      </div>

      {/* ── LOCATE ME ───────────────────────────────────────────────── */}
      <button
        onClick={handleLocateMe}
        aria-label={t('map.locateMe')}
        className="absolute right-4 z-[1000] w-12 h-12 bg-white rounded-full shadow-lg flex items-center justify-center hover:bg-gray-50 active:scale-95 transition-all"
        style={{ bottom: 'calc(1.25rem + env(safe-area-inset-bottom, 0px))' }}
      >
        <svg className="w-5 h-5 text-brand-600" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="12" cy="12" r="3" />
          <path strokeLinecap="round" d="M12 2v3m0 14v3M2 12h3m14 0h3" />
          <circle cx="12" cy="12" r="7" />
        </svg>
      </button>

      {/* ── OSM attribution ─────────────────────────────────────────── */}
      <a
        href="https://www.openstreetmap.org/copyright"
        target="_blank"
        rel="noreferrer"
        className="absolute bottom-1 left-1 z-[1000] text-[10px] text-gray-400 bg-white/70 px-1 rounded"
      >
        © OpenStreetMap
      </a>

      {/* ── LOADING: skeleton pins, no blocking overlay (R38) ─────────── */}
      <MapLoadingLayer status={listStatus} />

      {/* ── STATUS LINE + "TAP A PIN" HINT ──────────────────────────── */}
      {/* Under the date chips. The status says "Loading shows…", then that
          the server is waking up or the list shown is the saved one. */}
      <div
        className="absolute left-0 right-0 z-[999] flex flex-col items-center gap-1.5 px-3 pointer-events-none"
        style={{ top: 'calc(7rem + env(safe-area-inset-top, 0px))' }}
      >
        <MapStatusLine status={listStatus} />
        {!loading && !pinHintDone && venueGroups.length > 0 && !selectedGroup && (
          <TapPinHint onDismiss={dismissPinHint} />
        )}
      </div>

      {/* ── LEGEND ──────────────────────────────────────────────────── */}
      {/* High enough to clear the first-run diagnostics strip (~60 px). */}
      {!selectedGroup && (
        <div
          className="absolute left-3 z-[999] pointer-events-none"
          style={{ bottom: 'calc(var(--nav-h) + 5rem)' }}
        >
          <MapLegend entries={legend} />
        </div>
      )}

      {/* ── EMPTY STATE ─────────────────────────────────────────────── */}
      {!loading && venueGroups.length === 0 && (
        <div className="absolute bottom-20 left-1/2 -translate-x-1/2 z-[1000] pointer-events-none" role="status">
          <div className="bg-white rounded-2xl shadow-lg px-5 py-3 text-sm text-gray-500 whitespace-nowrap flex items-center gap-3">
            {t(EMPTY_FOR_CHIP[dateChip])}
            {dateChip !== 'all' && (
              <button
                type="button"
                onClick={() => setDateChip('all')}
                className="pointer-events-auto min-h-[44px] -my-2 px-3 rounded-full text-brand-600 font-semibold"
              >
                {t('map.showAll')}
              </button>
            )}
          </div>
        </div>
      )}

      {/* ── EVENT BOTTOM SHEET (draggable) ──────────────────────────── */}
      <div
        className={`absolute bottom-0 left-0 right-0 z-[1001] bg-white rounded-t-3xl shadow-2xl ${
          selectedGroup ? '' : 'pointer-events-none'
        }`}
        style={{
          transform:  selectedGroup
            ? `translateY(${sheetDragY}px)`
            : 'translateY(100%)',
          transition: isDraggingSheet.current
            ? 'none'
            : 'transform 0.3s cubic-bezier(0.32, 0.72, 0, 1)',
          willChange: 'transform',
        }}
        role={selectedGroup ? 'dialog' : undefined}
        aria-modal={selectedGroup ? true : undefined}
        aria-label={selectedGroup ? t('map.sheetLabel', { venue: selectedGroup.venueName }) : undefined}
      >
        {selectedGroup && (
          <>
            {/* ── Drag handle ───────────────────────────────────────── */}
            <div
              className="flex justify-center pt-3 pb-1 cursor-grab active:cursor-grabbing touch-none"
              onTouchStart={handleSheetTouchStart}
              onTouchMove={handleSheetTouchMove}
              onTouchEnd={handleSheetTouchEnd}
              aria-label={t('map.dragToDismiss')}
            >
              <div className="w-10 h-1 rounded-full bg-gray-200" />
            </div>

            {/* Exhibition image */}
            {selectedGroup.nextExhibition.imageUrl ? (
              <img
                src={selectedGroup.nextExhibition.imageUrl}
                alt=""
                loading="lazy"
                width="600"
                height="240"
                className="w-full h-40 object-cover mt-2"
              />
            ) : (
              <div
                className="w-full h-28 mt-2 flex items-center justify-center"
                style={{ backgroundColor: accentColor(selectedGroup.nextExhibition.artForms, NO_FORM_COLOR) + '18' }}
                aria-hidden="true"
              >
                <span className="text-5xl select-none">🎨</span>
              </div>
            )}

            {/* Content */}
            <div className="px-5 pt-4 pb-[calc(var(--nav-h)+1.5rem)]">
              <span
                className="inline-block text-xs font-semibold px-2.5 py-1 rounded-full mb-2"
                style={{
                  backgroundColor: accentColor(selectedGroup.nextExhibition.artForms, NO_FORM_COLOR) + '20',
                  color:           accentColor(selectedGroup.nextExhibition.artForms, NO_FORM_COLOR),
                }}
              >
                {selectedGroup.nextExhibition.artForms[0] ? artFormName(selectedGroup.nextExhibition.artForms[0], lang) : formatLabel(selectedGroup.nextExhibition.format, lang)}
              </span>

              <h3 className="text-lg font-bold text-gray-900 leading-snug mb-2">
                {selectedGroup.nextExhibition.title}
              </h3>

              <div className="flex items-center gap-2 text-sm text-gray-500 mb-1.5">
                <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.75" viewBox="0 0 24 24" aria-hidden="true">
                  <rect x="3" y="4" width="18" height="18" rx="2" />
                  <line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" />
                  <line x1="3"  y1="10" x2="21" y2="10" />
                </svg>
                {dateLabel({
                  run:      selectedGroup.nextExhibition.run,
                  startsOn: selectedGroup.nextExhibition.startsOn,
                  endsOn:   selectedGroup.nextExhibition.endsOn,
                }, lang)}
              </div>

              <div className="flex items-center gap-2 text-sm text-gray-500 mb-5">
                <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.75" viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
                <span className="truncate">{selectedGroup.venueName}</span>
                {selectedGroup.exhibitionCount > 1 && (
                  <span className="shrink-0 text-xs bg-gray-100 px-1.5 py-0.5 rounded-full text-gray-600">
                    {t('map.more', { n: selectedGroup.exhibitionCount - 1 })}
                  </span>
                )}
              </div>

              <div className="flex items-center gap-3">
                <div className="shrink-0">
                  <span className={`text-sm font-bold ${
                    selectedGroup.nextExhibition.admission === 'FREE'    ? 'text-emerald-600'
                    : selectedGroup.nextExhibition.admission === 'UNKNOWN' ? 'text-gray-400'
                    : 'text-gray-800'
                  }`}>
                    {admissionLabel(selectedGroup.nextExhibition.admission, selectedGroup.nextExhibition.priceCents, lang)}
                  </span>
                </div>
                <button
                  onClick={() => navigate(`/exhibition/${selectedGroup.nextExhibition.id}`)}
                  className="flex-1 py-3 bg-brand-600 hover:bg-brand-700 text-white font-semibold rounded-xl text-sm transition-colors active:scale-[0.98]"
                >
                  {t('map.viewDetails')}
                </button>
                <button
                  onClick={closeSheet}
                  aria-label={t('map.closeDetails')}
                  className="shrink-0 w-11 h-11 flex items-center justify-center rounded-xl bg-gray-100 hover:bg-gray-200 transition-colors"
                >
                  <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  )
}

export default MapPage
