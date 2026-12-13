import { describe, it, expect, vi, beforeAll, afterEach } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter } from 'react-router-dom'
import type { ReactElement } from 'react'
import {
  __dictionaries, adoptUrlLang, detectLang, getLang, parseLangParam, setLang,
  translate, translatePlural, LANG_KEY, type Lang, type MessageKey,
} from '../i18n'
import { en } from '../../locales/en'
import { admissionLabel, closingLabel, dateLabel, formatLabel, noTicketLinkNote, venueKindLabel } from '../format'
import { distanceLabel } from '../../hooks/useUserLocation'
import { privacyEn, privacyIt } from '../../pages/privacyContent'

/**
 * R14: the UI in Italian and English.
 *
 *  - both dictionaries have the same keys and the same {placeholders};
 *  - no screen shows a raw key, in either language;
 *  - switching language changes the screens and <html lang>;
 *  - the default comes from the browser, a saved choice wins, ?lang= is honoured.
 */

vi.mock('../supabase', () => ({
  supabase: {
    auth: {
      onAuthStateChange: () => ({ data: { subscription: { unsubscribe: () => {} } } }),
      getSession: async () => ({ data: { session: null } }),
      signOut: async () => ({}),
    },
  },
}))

const store = new Map<string, string>()
const documentStub = { documentElement: { lang: '' } }

beforeAll(() => {
  vi.stubGlobal('localStorage', {
    getItem:    (k: string) => store.get(k) ?? null,
    setItem:    (k: string, v: string) => { store.set(k, v) },
    removeItem: (k: string) => { store.delete(k) },
    clear:      () => store.clear(),
  })
  vi.stubGlobal('document', documentStub)
})

afterEach(() => {
  store.clear()
  setLang('en', { persist: false })
})

const KEYS = Object.keys(en) as MessageKey[]
const placeholders = (s: string) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort()

describe('dictionaries', () => {
  it('have exactly the same keys', () => {
    expect(Object.keys(__dictionaries.it).sort()).toEqual(Object.keys(__dictionaries.en).sort())
  })

  it('use the same placeholders for every key', () => {
    for (const key of KEYS) {
      expect(placeholders(__dictionaries.it[key]), key).toEqual(placeholders(__dictionaries.en[key]))
    }
  })

  it('have no empty text', () => {
    for (const lang of ['it', 'en'] as Lang[]) {
      for (const key of KEYS) expect(__dictionaries[lang][key].trim(), `${lang} ${key}`).not.toBe('')
    }
  })

  it('come in complete _one / _other pairs', () => {
    for (const key of KEYS) {
      if (key.endsWith('_one'))   expect(KEYS, key).toContain(key.replace(/_one$/, '_other'))
      if (key.endsWith('_other')) expect(KEYS, key).toContain(key.replace(/_other$/, '_one'))
    }
  })

  it('fill placeholders and pick the plural by count', () => {
    expect(translate('it', 'format.closesInDays', { n: 3 })).toBe('Chiude tra 3 giorni')
    expect(translatePlural('it', 'discover.exhibitionCount', 1)).toBe('1 mostra')
    expect(translatePlural('it', 'discover.exhibitionCount', 68)).toBe('68 mostre')
    expect(translatePlural('en', 'discover.exhibitionCount', 0)).toBe('0 exhibitions')
  })
})

describe('choosing the language', () => {
  it('is Italian when the browser puts Italian before English, otherwise English', () => {
    expect(detectLang(['it-IT', 'en'])).toBe('it')
    expect(detectLang(['de-DE', 'it'])).toBe('it')
    expect(detectLang(['en-US', 'it'])).toBe('en')
    expect(detectLang(['fr-FR'])).toBe('en')
    expect(detectLang([])).toBe('en')
    expect(detectLang(undefined)).toBe('en')
  })

  it('saves the choice and points <html lang> at it', () => {
    setLang('it')
    expect(getLang()).toBe('it')
    expect(store.get(LANG_KEY)).toBe('it')
    expect(documentStub.documentElement.lang).toBe('it')
    setLang('en')
    expect(store.get(LANG_KEY)).toBe('en')
    expect(documentStub.documentElement.lang).toBe('en')
  })

  it('reads ?lang= and ignores anything it does not know', () => {
    expect(parseLangParam('?lang=it')).toBe('it')
    expect(parseLangParam('?x=1&lang=EN')).toBe('en')
    for (const bad of ['', '?lang=de', '?lang=', '?lang=itt', '?lang=<b>', null, undefined]) {
      expect(parseLangParam(bad), String(bad)).toBeNull()
    }
  })

  it('uses ?lang= for the visit, saving it only when nothing was chosen before', () => {
    adoptUrlLang('?lang=it')
    expect(getLang()).toBe('it')
    expect(store.get(LANG_KEY)).toBe('it') // nothing stored: the link sets it

    store.set(LANG_KEY, 'it')
    adoptUrlLang('?lang=en')
    expect(getLang()).toBe('en')            // this visit follows the link…
    expect(store.get(LANG_KEY)).toBe('it')  // …but the user's own choice stays

    adoptUrlLang('?lang=fr')
    expect(getLang()).toBe('en')            // unknown value: no change
  })

  it('is listed on the privacy page in both languages, like every other stored item', () => {
    expect(JSON.stringify(privacyEn)).toContain(LANG_KEY)
    expect(JSON.stringify(privacyIt)).toContain(LANG_KEY)
  })
})

describe('format.ts in Italian', () => {
  it('says prices, dates and closing the Italian way', () => {
    expect(admissionLabel('FREE', null, 'it')).toBe('Gratuito')
    expect(admissionLabel('PAID', 1200, 'it')).toMatch(/^12\s€$/)
    expect(admissionLabel('PAID', 1250, 'it')).toMatch(/^12,50\s€$/)
    expect(admissionLabel('PAID', 1200, 'en')).toBe('€12')
    expect(admissionLabel('UNKNOWN', null, 'it')).toBe('Prezzo non indicato')
    expect(noTicketLinkNote('PAID', 'it')).not.toMatch(/gratuit/i)
    expect(dateLabel({ run: 'TEMPORARY', startsOn: null, endsOn: '2027-02-14' }, 'it')).toBe('Fino al 14 feb 2027')
    expect(dateLabel({ run: 'PERMANENT', startsOn: null, endsOn: null }, 'it')).toBe('Collezione permanente')
    const now = new Date('2026-12-13T10:00:00Z')
    expect(closingLabel('2026-12-16', now, 'it')).toBe('Chiude tra 3 giorni')
    expect(closingLabel('2026-12-14', now, 'it')).toBe('Chiude domani')
    expect(closingLabel('2026-12-13', now, 'it')).toBe('Ultimo giorno')
    expect(venueKindLabel('MUSEUM', 'it')).toBe('Museo')
    expect(venueKindLabel('SOMETHING_NEW', 'it')).toBe('Luogo')
    expect(formatLabel('TALK', 'it')).toBe('Incontro')
    expect(formatLabel('???', 'en')).toBe('Event')
    expect(distanceLabel(1234, 'it')).toBe('1,2 km')
    expect(distanceLabel(1234, 'en')).toBe('1.2 km')
  })

  it('follows the current language when none is passed', () => {
    setLang('it', { persist: false })
    expect(admissionLabel('FREE', null)).toBe('Gratuito')
    setLang('en', { persist: false })
    expect(admissionLabel('FREE', null)).toBe('Free')
  })
})

// ─── Rendered screens ────────────────────────────────────────────────────────

/** Render the App at `path`; lazy pages need a second pass once loaded. */
async function renderAppAt(path: string, preload: () => Promise<unknown>): Promise<string> {
  const { default: App } = await import('../../App')
  const tree = <MemoryRouter initialEntries={[path]}><App /></MemoryRouter>
  renderToStaticMarkup(tree)
  await preload()
  await new Promise((r) => setTimeout(r, 0))
  return renderToStaticMarkup(tree)
}

/** A component inside the app's providers. */
async function renderInProviders(el: ReactElement): Promise<string> {
  const { ToastProvider } = await import('../../context/ToastContext')
  const { AuthProvider }  = await import('../../context/AuthContext')
  const { SavedProvider } = await import('../../context/SavedContext')
  const { CityProvider }  = await import('../../context/CityContext')
  return renderToStaticMarkup(
    <MemoryRouter>
      <ToastProvider><AuthProvider><SavedProvider><CityProvider>{el}</CityProvider></SavedProvider></AuthProvider></ToastProvider>
    </MemoryRouter>,
  )
}

/** No dictionary key may appear as text or as an attribute value. */
function expectNoRawKeys(html: string, where: string) {
  for (const key of KEYS) {
    expect(html, `${where}: ${key}`).not.toContain(`>${key}<`)
    expect(html, `${where}: ${key}`).not.toContain(`"${key}"`)
  }
  // Nor an unfilled placeholder.
  expect(html, where).not.toMatch(/\{(n|city|venue|title|what|date|time|day|word|version|host)\}/)
}

const show = {
  id: 'e1', title: 'Lucio Fontana', run: 'TEMPORARY' as const, format: 'EXHIBITION',
  startsOn: '2026-10-10', endsOn: '2099-02-01', admission: 'PAID' as const, priceCents: 1500,
  imageUrl: null, artForms: [], venue: { id: 'v1', name: 'Palazzo Reale', kind: 'MUSEUM' },
}

const SCREENS: [string, () => Promise<unknown>][] = [
  ['/discover',   () => import('../../pages/DiscoverPage')],
  ['/favorites',  () => import('../../pages/FavoritesPage')],
  ['/profile',    () => import('../../pages/ProfilePage')],
  ['/login',      () => import('../../pages/LoginPage')],
  ['/register',   () => import('../../pages/RegisterPage')],
  ['/privacy',    () => import('../../pages/PrivacyPage')],
  ['/nowhere',    () => import('../../pages/NotFoundPage')],
]

describe('rendered screens', () => {
  for (const lang of ['it', 'en'] as Lang[]) {
    for (const [path, preload] of SCREENS) {
      it(`${path} in ${lang} shows no raw keys`, async () => {
        setLang(lang, { persist: false })
        expectNoRawKeys(await renderAppAt(path, preload), `${lang} ${path}`)
      })
    }

    it(`cards and the language switch in ${lang} show no raw keys`, async () => {
      setLang(lang, { persist: false })
      const { default: ExhibitionCard } = await import('../../components/ExhibitionCard')
      const { default: VenueCard }      = await import('../../components/VenueCard')
      const { default: LanguageSwitch } = await import('../../components/LanguageSwitch')
      const html = await renderInProviders(
        <>
          <ExhibitionCard exhibition={show} distanceM={1234} />
          <VenueCard venue={{ id: 'v1', name: '', address: 'Piazza Duomo 12', kind: 'MUSEUM', upcomingEventCount: 2 }} />
          <LanguageSwitch />
          <LanguageSwitch variant="segmented" />
        </>,
      )
      expectNoRawKeys(html, `${lang} cards`)
    })
  }

  it('switching language changes what the screens say', async () => {
    setLang('en', { persist: false })
    const enHtml = await renderAppAt('/discover', () => import('../../pages/DiscoverPage'))
    setLang('it', { persist: false })
    const itHtml = await renderAppAt('/discover', () => import('../../pages/DiscoverPage'))

    expect(enHtml).toContain('>Discover<')
    expect(enHtml).toContain('This weekend')
    expect(itHtml).toContain('>Esplora<')
    expect(itHtml).toContain('Questo weekend')
    expect(itHtml).toContain('In chiusura')
    expect(itHtml).toContain('Vicino a me')
    expect(itHtml).toContain('aria-label="Navigazione principale"')
    expect(itHtml).not.toContain('>Discover<')
  })

  it('cards say price, closing and kind in the current language', async () => {
    const { default: ExhibitionCard } = await import('../../components/ExhibitionCard')
    setLang('it', { persist: false })
    const itHtml = await renderInProviders(<ExhibitionCard exhibition={show} distanceM={1234} />)
    expect(itHtml).toContain('aria-label="Vedi i dettagli di Lucio Fontana"')
    expect(itHtml).toContain('Museo: Palazzo Reale')
    expect(itHtml).toContain('1,2 km')
    expect(itHtml).toMatch(/15\s€/)
    // Show data is never translated.
    expect(itHtml).toContain('Lucio Fontana')
  })

  it('the language switch names the language it switches to, in that language', async () => {
    const { default: LanguageSwitch } = await import('../../components/LanguageSwitch')
    setLang('en', { persist: false })
    expect(await renderInProviders(<LanguageSwitch />)).toContain(`aria-label="Passa all&#x27;italiano"`)
    setLang('it', { persist: false })
    const html = await renderInProviders(<LanguageSwitch />)
    expect(html).toContain('aria-label="Switch to English"')
    expect(html).toContain('lang="en"')
    expect(html).toMatch(/min-h-\[44px\]/)
  })
})
