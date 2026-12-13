import { describe, it, expect, vi, beforeAll } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter } from 'react-router-dom'
import { EVENTS } from '../../lib/telemetry'
import {
  PRIVACY_PATH, PRIVACY_LAST_UPDATED, RENDER_REGION, TO_BE_CONFIRMED,
  PRIVACY_CONTACT, SUPABASE_REGION, privacyRegions,
} from '../../lib/privacy'
import { privacyEn, privacyIt, type PrivacyCopy } from '../privacyContent'
import { setLang } from '../../lib/i18n'

/**
 * The privacy page is a legal statement about what the code does, so these
 * tests tie it to the code: it must render at its route, every link must
 * reach it, and it must name every telemetry event the app can send.
 */

// lib/supabase throws at import without VITE_SUPABASE_* env; nothing here
// signs in, so a stand-in is enough to let App's providers load.
vi.mock('../../lib/supabase', () => ({
  supabase: {
    auth: {
      onAuthStateChange: () => ({ data: { subscription: { unsubscribe: () => {} } } }),
      signOut: async () => ({}),
    },
  },
}))

// Vitest runs in Node, which has no localStorage; the providers read it while rendering.
beforeAll(() => {
  const store = new Map<string, string>()
  vi.stubGlobal('localStorage', {
    getItem:    (k: string) => store.get(k) ?? null,
    setItem:    (k: string, v: string) => { store.set(k, v) },
    removeItem: (k: string) => { store.delete(k) },
    clear:      () => store.clear(),
  })
})

/**
 * Render the whole App at `path`. Pages are React.lazy, so the first pass
 * only starts loading the chunk; once `preload` has resolved the same module,
 * the second pass renders it synchronously.
 */
async function renderAppAt(path: string, preload: () => Promise<unknown>): Promise<string> {
  const { default: App } = await import('../../App')
  const tree = (
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>
  )
  renderToStaticMarkup(tree)
  await preload()
  await new Promise((r) => setTimeout(r, 0))
  return renderToStaticMarkup(tree)
}

describe('privacy route', () => {
  it(`renders the privacy page at ${PRIVACY_PATH}`, async () => {
    const html = await renderAppAt(PRIVACY_PATH, () => import('../PrivacyPage'))
    expect(html).toContain(`<h1 class="text-2xl font-bold text-gray-900">${privacyEn.title}</h1>`)
    expect(html).toContain(PRIVACY_LAST_UPDATED)
    expect(html).not.toContain('Page not found')
  })
})

describe('privacy page content', () => {
  it('covers every required topic', async () => {
    const { default: PrivacyPage } = await import('../PrivacyPage')
    const html = renderToStaticMarkup(<MemoryRouter><PrivacyPage /></MemoryRouter>)
    for (const heading of [
      'Who we are',
      'What we collect and why',
      'What we do not collect',
      'What is stored on your device',
      'Where your data is stored',
      'How long we keep it',
      'Your rights',
      'Content from other websites',
    ]) {
      expect(html).toContain(heading)
    }
  })

  it('shows each CEO input when set, and a visible placeholder when not', async () => {
    const { default: PrivacyPage } = await import('../PrivacyPage')
    const html = renderToStaticMarkup(<MemoryRouter><PrivacyPage /></MemoryRouter>)
    for (const value of [PRIVACY_CONTACT.controller, PRIVACY_CONTACT.email, SUPABASE_REGION]) {
      // renderToStaticMarkup escapes text, so compare against the escaped form.
      const shown = value === null ? TO_BE_CONFIRMED : value.replace(/&/g, '&amp;').replace(/'/g, '&#x27;')
      expect(html).toContain(shown)
    }
    expect(html).toContain(`Region: ${RENDER_REGION}.`)
    // No placeholder token may leak through unfilled.
    expect(html).not.toMatch(/\{(controller|email|supabaseRegion)\}/)
  })

  it('tells source websites how to ask for removal, at the contact address', () => {
    const section = privacyEn.sections.find((s) => s.id === 'content-sources')
    const text = JSON.stringify(section)
    expect(text).toContain('removed')
    expect(text).toContain('{email}')
  })

  it('names every telemetry event the app is allowed to send', () => {
    // If this fails, an event was added to lib/telemetry.ts EVENTS without
    // telling users about it. Update privacyContent.ts in the same PR.
    const text = JSON.stringify(privacyEn)
    for (const name of EVENTS) expect(text).toContain(name)
  })

  it('offers the diagnostics switch to everyone, signed in or not', async () => {
    const { default: PrivacyPage } = await import('../PrivacyPage')
    const html = renderToStaticMarkup(<MemoryRouter><PrivacyPage /></MemoryRouter>)
    expect(html).toContain('role="switch"')
    expect(html).toContain(`aria-label="${privacyEn.diagnosticsLabel}"`)
  })
})

describe('privacy links', () => {
  const sources = import.meta.glob('../../**/*.{ts,tsx}', {
    query: '?raw', import: 'default', eager: true,
  }) as Record<string, string>

  it('no longer points anywhere outside the app', () => {
    for (const [file, src] of Object.entries(sources)) {
      if (file.includes('__tests__')) continue
      expect(src, file).not.toMatch(/https?:\/\/[^'"`\s]*\/privacy/)
    }
  })

  it('never sends anyone to the artbeat.app domain, which we do not own', () => {
    for (const [file, src] of Object.entries(sources)) {
      if (file.includes('__tests__')) continue
      // The io.artbeat.app:// URL scheme is ours; web and mail addresses on the domain are not.
      expect(src, file).not.toMatch(/(@|\/\/)artbeat\.app/)
    }
    // Suggestions go to the confirmed contact address, or nowhere.
    expect(sources['../ProfilePage.tsx']).toContain('mailto:${contactEmail}')
  })

  it('points the Profile rows at the in-app route', () => {
    const profile = sources['../ProfilePage.tsx']
    expect(profile).toContain('navigate(PRIVACY_PATH)')   // signed-in row
    expect(profile).toContain('to={PRIVACY_PATH}')        // signed-out screen
  })

  it('links the register screen to the in-app route', async () => {
    const html = await renderAppAt('/register', () => import('../RegisterPage'))
    expect(html).toContain(`href="${PRIVACY_PATH}"`)
  })
})

// ─── Italian (R14) ──────────────────────────────────────────────────────────

describe('Italian privacy policy', () => {
  const COPIES: [string, PrivacyCopy][] = [['en', privacyEn], ['it', privacyIt]]
  const placeholders = (c: PrivacyCopy) =>
    [...JSON.stringify(c).matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort()

  it('has the same sections, in the same order, with the same kinds of block', () => {
    expect(privacyIt.sections.map((s) => s.id)).toEqual(privacyEn.sections.map((s) => s.id))
    privacyEn.sections.forEach((section, i) => {
      const it = privacyIt.sections[i]
      expect(it.blocks.map((b) => b.kind), section.id).toEqual(section.blocks.map((b) => b.kind))
      section.blocks.forEach((block, j) => {
        const other = it.blocks[j]
        if (block.kind === 'list' && other.kind === 'list') expect(other.items.length, section.id).toBe(block.items.length)
        if (block.kind === 'rows' && other.kind === 'rows') expect(other.rows.length, section.id).toBe(block.rows.length)
      })
    })
  })

  it('uses the same placeholders as the English, as often', () => {
    expect(placeholders(privacyIt)).toEqual(placeholders(privacyEn))
  })

  for (const [lang, copy] of COPIES) {
    it(`names every telemetry event the app is allowed to send (${lang})`, () => {
      const text = JSON.stringify(copy)
      for (const name of EVENTS) expect(text, name).toContain(name)
    })

    it(`renders in ${lang} with every placeholder filled`, async () => {
      setLang(lang as 'it' | 'en', { persist: false })
      try {
        const { default: PrivacyPage } = await import('../PrivacyPage')
        const html = renderToStaticMarkup(<MemoryRouter><PrivacyPage /></MemoryRouter>)
        expect(html).toContain(`<h1 class="text-2xl font-bold text-gray-900">${copy.title}</h1>`)
        for (const section of copy.sections) {
          expect(html).toContain(section.heading.replace(/'/g, '&#x27;'))
        }
        expect(html).not.toMatch(/\{(controller|email|supabaseRegion|renderRegion)\}/)
        const regions = privacyRegions(lang as 'it' | 'en')
        expect(html).toContain(regions.render)
        if (regions.supabase) expect(html).toContain(regions.supabase)
        if (lang === 'it') expect(html).not.toContain(RENDER_REGION)
        expect(html).toContain('role="switch"')
        expect(html).toContain(`aria-label="${copy.diagnosticsLabel}"`)
      } finally {
        setLang('en', { persist: false })
      }
    })
  }

  it('cites the legal bases as "art. 6, par. 1, lett. x) GDPR"', () => {
    const text = JSON.stringify(privacyIt)
    expect(text).not.toContain('lett. b)).')
    expect(text).toContain('lett. b) GDPR)')
    expect(text).toContain('lett. f) GDPR)')
  })

  it('says the stored language can come from a shared link, in both languages', () => {
    for (const copy of [privacyEn, privacyIt]) {
      const row = JSON.stringify(copy).match(/artbeat\.lang","([^"]+)"/)?.[1] ?? ''
      expect(row).toMatch(/link/)
    }
  })

  it('uses the Italian legal terms', () => {
    const text = JSON.stringify(privacyIt)
    for (const term of [
      'titolare del trattamento', 'legittimo interesse', 'Garante per la protezione dei dati personali',
      'Clausole Contrattuali Standard', 'EU-US Data Privacy Framework',
    ]) expect(text, term).toContain(term)
  })

  it('tells source websites how to ask for removal, at the contact address (it)', () => {
    const text = JSON.stringify(privacyIt.sections.find((s) => s.id === 'content-sources'))
    expect(text).toContain('rimoss')
    expect(text).toContain('{email}')
  })
})
