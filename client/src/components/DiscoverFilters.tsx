import { useRef } from 'react'
import { useFocusTrap } from '../hooks/useFocusTrap'
import { useT } from '../hooks/useT'
import { artFormName } from '../lib/dataNames'
import type { DateFilter } from '../lib/discoverHeader'
import type { MessageKey } from '../lib/i18n'

export interface ArtFormData { id: string; name: string; slug: string; color: string }

/** Every date choice; the header's quick row repeats two of them. */
export const DATE_FILTERS: { key: DateFilter; label: MessageKey }[] = [
  { key: 'all',     label: 'discover.date.all'     },
  { key: 'today',   label: 'discover.date.today'   },
  { key: 'weekend', label: 'discover.date.weekend' },
  { key: 'closing', label: 'discover.date.closing' },
  { key: 'week',    label: 'discover.date.week'    },
  { key: 'month',   label: 'discover.date.month'   },
]

interface Props {
  open:             boolean
  onClose:          () => void
  artForms:         ArtFormData[]
  selectedCategory: string | null
  onCategory:       (slug: string | null) => void
  dateFilter:       DateFilter
  onDate:           (f: DateFilter) => void
  nearMe:           boolean
  nearbyLoading:    boolean
  onToggleNearMe:   () => void
  onClear:          () => void
  /** "68 exhibitions": what the list shows with these filters. */
  resultLabel:      string
}

const SECTION = 'text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2.5'

/**
 * Discover's Filters sheet (R35): medium, date and Near me, moved out of the
 * header. Same sections and chip styles as the map's filter panel, as a
 * bottom sheet so it sits under the thumb. It stays in the page while closed
 * (with `hidden`), like the map's panel, so its text is checked by the i18n
 * tests in both languages.
 */
export default function DiscoverFilters(p: Props) {
  const { t, lang } = useT()
  const sheetRef = useRef<HTMLDivElement>(null)
  useFocusTrap(sheetRef, p.open, p.onClose)

  return (
    <div hidden={!p.open}>
      <div
        className="fixed inset-0 z-[2000] bg-black/50 flex items-end"
        onClick={p.onClose}
      >
        <div
          ref={sheetRef}
          role="dialog"
          aria-modal="true"
          aria-labelledby="discover-filters-title"
          onClick={(e) => e.stopPropagation()}
          className="w-full bg-white rounded-t-3xl px-5 pt-4 max-h-[85dvh] overflow-y-auto"
          style={{ paddingBottom: 'calc(1.25rem + env(safe-area-inset-bottom, 0px))' }}
        >
          <div className="flex items-center justify-between mb-3">
            <h2 id="discover-filters-title" className="text-xl font-bold text-gray-900">{t('map.filters')}</h2>
            <button
              type="button"
              onClick={p.onClose}
              aria-label={t('discover.filters.close')}
              className="w-11 h-11 flex items-center justify-center rounded-full bg-gray-100 hover:bg-gray-200 transition-colors"
            >
              <svg className="w-4 h-4 text-gray-600" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* When */}
          <p className={SECTION}>{t('discover.filters.when')}</p>
          <div role="group" aria-label={t('discover.filterDate')} className="flex flex-wrap gap-2 mb-5">
            {DATE_FILTERS.map(({ key, label }) => (
              <button
                key={key}
                type="button"
                onClick={() => p.onDate(key)}
                aria-pressed={p.dateFilter === key}
                className={`px-4 rounded-full text-sm font-semibold whitespace-nowrap transition-colors min-h-[44px] ${
                  p.dateFilter === key
                    ? 'bg-brand-600 text-white shadow-sm'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {t(label)}
              </button>
            ))}
          </div>

          {/* Medium */}
          <p className={SECTION}>{t('map.medium')}</p>
          <div role="group" aria-label={t('discover.filterMedium')} className="flex flex-wrap gap-2 mb-5">
            <button
              type="button"
              onClick={() => p.onCategory(null)}
              aria-pressed={p.selectedCategory === null}
              className={`px-4 rounded-full text-sm font-semibold border-2 transition-colors min-h-[44px] ${
                p.selectedCategory === null
                  ? 'bg-gray-900 text-white border-gray-900'
                  : 'bg-transparent text-gray-600 border-gray-200 hover:border-gray-400'
              }`}
            >
              {t('discover.allMedia')}
            </button>
            {p.artForms.map((cat) => {
              const active = p.selectedCategory === cat.slug
              return (
                <button
                  key={cat.slug}
                  type="button"
                  onClick={() => p.onCategory(active ? null : cat.slug)}
                  aria-pressed={active}
                  className="px-4 rounded-full text-sm font-semibold border-2 transition-all active:scale-95 min-h-[44px]"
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

          {/* Near me — a switch, like the map's "Free only" */}
          <div className="flex items-center justify-between gap-3 py-3 border-t border-gray-100">
            <div>
              <p className="text-sm font-medium text-gray-700" id="discover-nearme-label">
                {t(p.nearbyLoading ? 'discover.locating' : 'discover.nearMe')}
              </p>
              <p className="text-xs text-gray-400">{t('discover.filters.nearMeHint')}</p>
            </div>
            <button
              type="button"
              onClick={p.onToggleNearMe}
              role="switch"
              aria-checked={p.nearMe}
              aria-labelledby="discover-nearme-label"
              disabled={p.nearbyLoading}
              className="shrink-0 min-h-[44px] min-w-[44px] flex items-center justify-center disabled:opacity-60 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 rounded-full"
            >
              <span className={`relative block w-11 h-6 rounded-full transition-colors duration-200 ${p.nearMe ? 'bg-brand-600' : 'bg-gray-200'}`}>
                <span className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform duration-200 ${p.nearMe ? 'translate-x-5' : 'translate-x-0'}`} />
              </span>
            </button>
          </div>

          <div className="flex items-center gap-3 pt-3">
            <button
              type="button"
              onClick={p.onClear}
              className="min-h-[44px] px-4 rounded-xl text-sm font-semibold text-gray-600 hover:bg-gray-100"
            >
              {t('discover.filters.clear')}
            </button>
            <button
              type="button"
              onClick={p.onClose}
              className="flex-1 min-h-[44px] bg-brand-600 hover:bg-brand-700 text-white font-semibold rounded-xl text-sm transition-colors active:scale-[0.98]"
            >
              {t('discover.filters.show', { what: p.resultLabel })}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
