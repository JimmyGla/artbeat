import type { Lang } from './i18n'

/**
 * Italian names for the few fixed labels that come from the API as data:
 * art forms, cities and countries. The API stores them in English; the app
 * shows them in the UI language, keyed by slug (or by the English country
 * name). A slug or country not listed here is shown as the API wrote it, so
 * a new art form or city never disappears, it just stays English until it is
 * added below.
 *
 * Show titles, descriptions and venue names are not in this list: they are
 * shown as the source wrote them.
 */

const ART_FORMS_IT: Record<string, string> = {
  architecture: 'Architettura',
  design:       'Design',
  drawing:      'Disegno',
  installation: 'Installazione',
  painting:     'Pittura',
  performance:  'Performance',
  photography:  'Fotografia',
  sculpture:    'Scultura',
  textile:      'Tessile',
  video:        'Video',
}

const CITIES_IT: Record<string, string> = {
  milan: 'Milano',
  rome:  'Roma',
}

const COUNTRIES_IT: Record<string, string> = {
  Italy: 'Italia',
}

function pick(table: Record<string, string>, key: string | undefined, fallback: string, lang: Lang): string {
  if (lang !== 'it' || !key) return fallback
  return Object.prototype.hasOwnProperty.call(table, key) ? table[key] : fallback
}

/** The art form's name in `lang`; the API's name when there's no Italian one. */
export function artFormName(form: { slug?: string; name: string }, lang: Lang): string {
  return pick(ART_FORMS_IT, form.slug, form.name, lang)
}

/** The city's name in `lang`; the API's name when there's no Italian one. */
export function cityName(city: { slug?: string; name: string }, lang: Lang): string {
  return pick(CITIES_IT, city.slug, city.name, lang)
}

/** The country's name in `lang`; the API's (English) name otherwise. */
export function countryName(country: string, lang: Lang): string {
  return pick(COUNTRIES_IT, country, country, lang)
}
