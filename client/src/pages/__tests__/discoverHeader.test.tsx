import { describe, it, expect, vi, beforeAll, beforeEach } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter } from 'react-router-dom'
import { setLang, type Lang } from '../../lib/i18n'

/**
 * R35: Discover's header is one row of quick chips, with medium, date and
 * Near me behind a Filters sheet.
 *
 * Vitest runs in Node with no DOM, so nothing is measured or clicked here
 * (the height is checked on a phone screenshot). Instead: the header's
 * markup holds only what the compact design allows, every button in it is a
 * 44 px target, the sheet holds the moved filters, and the sheet's buttons
 * call the page back with the right values. Handlers are captured the way
 * privacySwitch.test.tsx does it, by wrapping the JSX runtime.
 */

vi.mock('../../lib/supabase', () => ({
  supabase: {
    auth: {
      onAuthStateChange: () => ({ data: { subscription: { unsubscribe: () => {} } } }),
      getSession: async () => ({ data: { session: null } }),
      signOut: async () => ({}),
    },
  },
}))

type Props = { onClick?: () => void; children?: unknown; role?: string; 'aria-pressed'?: boolean }
const clicks: Props[] = []

function capture(props: unknown) {
  const p = props as Props | null
  if (p && typeof p.onClick === 'function') clicks.push(p)
}

vi.mock('react/jsx-dev-runtime', async (importOriginal) => {
  const mod = await importOriginal<typeof import('react/jsx-dev-runtime')>()
  return {
    ...mod,
    jsxDEV: (type: unknown, props: unknown, ...rest: unknown[]) => {
      capture(props)
      return (mod.jsxDEV as (...a: unknown[]) => unknown)(type, props, ...rest)
    },
  }
})

vi.mock('react/jsx-runtime', async (importOriginal) => {
  const mod = await importOriginal<typeof import('react/jsx-runtime')>()
  const wrap = (fn: (...a: unknown[]) => unknown) =>
    (type: unknown, props: unknown, ...rest: unknown[]) => { capture(props); return fn(type, props, ...rest) }
  return {
    ...mod,
    jsx:  wrap(mod.jsx as (...a: unknown[]) => unknown),
    jsxs: wrap(mod.jsxs as (...a: unknown[]) => unknown),
  }
})

const store = new Map<string, string>()
beforeAll(() => {
  vi.stubGlobal('localStorage', {
    getItem:    (k: string) => store.get(k) ?? null,
    setItem:    (k: string, v: string) => { store.set(k, v) },
    removeItem: (k: string) => { store.delete(k) },
    clear:      () => store.clear(),
  })
})
beforeEach(() => { clicks.length = 0; setLang('en', { persist: false }) })

async function renderDiscover(): Promise<string> {
  const { ToastProvider } = await import('../../context/ToastContext')
  const { AuthProvider }  = await import('../../context/AuthContext')
  const { SavedProvider } = await import('../../context/SavedContext')
  const { CityProvider }  = await import('../../context/CityContext')
  const { default: DiscoverPage } = await import('../DiscoverPage')
  return renderToStaticMarkup(
    <MemoryRouter>
      <ToastProvider><AuthProvider><SavedProvider><CityProvider>
        <DiscoverPage />
      </CityProvider></SavedProvider></AuthProvider></ToastProvider>
    </MemoryRouter>,
  )
}

/** The header's markup: from its opening tag to the Filters sheet after it. */
function headerOf(html: string): string {
  const start = html.indexOf('data-testid="discover-header"')
  const end   = html.indexOf('role="dialog"')
  expect(start).toBeGreaterThan(-1)
  expect(end).toBeGreaterThan(start)
  return html.slice(start, end)
}

const buttons = (html: string) => html.match(/<button[^>]*>/g) ?? []
const groups  = (html: string) => html.match(/role="group"/g) ?? []

describe('Discover header (R35)', () => {
  for (const lang of ['en', 'it'] as Lang[]) {
    it(`has one row of quick chips and no medium, date or Near me rows (${lang})`, async () => {
      setLang(lang, { persist: false })
      const header = headerOf(await renderDiscover())

      expect(groups(header)).toHaveLength(1)
      const chips = header.slice(header.indexOf('role="group"'))
      const chipLabels = [...chips.matchAll(/aria-pressed="(?:true|false)"[^>]*>([^<]+)</g)].map((m) => m[1])
      expect(chipLabels).toEqual(lang === 'en'
        ? ['This weekend', 'Closing soon', 'Permanent collections']
        : ['Questo weekend', 'In chiusura', 'Collezioni permanenti'])

      // Medium, the other dates and Near me are not in the header any more.
      for (const gone of lang === 'en'
        ? ['>This month<', '>This week<', '>Today<', '>Near me<']
        : ['>Questo mese<', '>Questa settimana<', '>Oggi<', '>Vicino a me<']) {
        expect(header).not.toContain(gone)
      }
    })

    it(`search placeholder is short and has the row to itself (${lang})`, async () => {
      setLang(lang, { persist: false })
      const header = headerOf(await renderDiscover())
      const placeholder = header.match(/placeholder="([^"]+)"/)?.[1] ?? ''
      // ~290 px of input at 14 px fits about 30 characters; the old row gave
      // it ~80 px next to the title and city, which cut it to "Search wha".
      expect(placeholder.length).toBeGreaterThan(0)
      expect(placeholder.length).toBeLessThanOrEqual(26)
      // The title no longer takes a row's width, and the search row holds
      // only the input and the Filters button.
      expect(header).toContain('<h1 class="sr-only">')
      const row = header.slice(header.indexOf('<div class="px-4 pt-2 flex items-center gap-2">'), header.indexOf('role="group"'))
      expect(row).toContain('type="search"')
      expect(buttons(row)).toHaveLength(1)
      expect(row).toContain('aria-haspopup="dialog"')
    })
  }

  it('every button on the page, header and sheet, is a 44 px tap target', async () => {
    const all = buttons(await renderDiscover())
    expect(all.length).toBeGreaterThan(10)
    for (const b of all) expect(b, b).toMatch(/min-h-\[44px\]|h-11|w-11 h-11/)
  })

  it('the Filters button opens a dialog and the sheet starts closed', async () => {
    const html = await renderDiscover()
    expect(headerOf(html)).toMatch(/<button[^>]*aria-haspopup="dialog"[^>]*aria-expanded="false"[^>]*aria-label="Filters"/)
    // The sheet is in the page, hidden, like the map's panel.
    expect(html).toMatch(/<div hidden=""><div class="fixed inset-0[^"]*"><div role="dialog"/)
  })
})

describe('Filters sheet (R35)', () => {
  const forms = [{ id: 'a', name: 'Painting', slug: 'painting', color: '#f00' }]

  async function renderSheet(over: Partial<Record<string, unknown>> = {}) {
    const { default: DiscoverFilters } = await import('../../components/DiscoverFilters')
    const props = {
      open: true, onClose: vi.fn(), artForms: forms,
      selectedCategory: null as string | null, onCategory: vi.fn(),
      dateFilter: 'all' as const, onDate: vi.fn(),
      nearMe: false, nearbyLoading: false, onToggleNearMe: vi.fn(),
      onClear: vi.fn(), resultLabel: '12 exhibitions',
      ...over,
    }
    const html = renderToStaticMarkup(<DiscoverFilters {...props} />)
    return { html, props }
  }
  const byText = (text: string) => clicks.find((p) => p.children === text)

  it('holds date, medium and Near me, in Italian too', async () => {
    const { html } = await renderSheet()
    for (const s of ['Today', 'This weekend', 'Closing soon', 'This week', 'This month', 'Painting', 'Near me', 'Show 12 exhibitions']) {
      expect(html).toContain(s)
    }
    setLang('it', { persist: false })
    const it = (await renderSheet({ resultLabel: '12 mostre' })).html
    for (const s of ['Oggi', 'Questo mese', 'Vicino a me', 'Entro 5 km, dal più vicino', 'Mostra 12 mostre', 'Filtri']) {
      expect(it).toContain(s)
    }
  })

  it('choosing a date, a medium or Near me calls the page back', async () => {
    const { props } = await renderSheet()
    byText('This month')!.onClick!()
    expect(props.onDate).toHaveBeenCalledWith('month')
    byText('Painting')!.onClick!()
    expect(props.onCategory).toHaveBeenCalledWith('painting')
    clicks.find((p) => p.role === 'switch')!.onClick!()
    expect(props.onToggleNearMe).toHaveBeenCalled()
    byText('Clear filters')!.onClick!()
    expect(props.onClear).toHaveBeenCalled()
  })

  it('shows what is selected', async () => {
    const { html } = await renderSheet({ dateFilter: 'month', selectedCategory: 'painting', nearMe: true })
    expect(html).toMatch(/aria-pressed="true"[^>]*>This month</)
    expect(html).toMatch(/aria-pressed="true"[^>]*>Painting</)
    expect(html).toContain('aria-checked="true"')
  })

  it('tapping the selected medium again clears it', async () => {
    const { props } = await renderSheet({ selectedCategory: 'painting' })
    byText('Painting')!.onClick!()
    expect(props.onCategory).toHaveBeenCalledWith(null)
  })
})
