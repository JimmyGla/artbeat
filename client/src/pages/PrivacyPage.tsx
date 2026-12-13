import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useTitle } from '../hooks/useTitle'
import { hasOptedOut, setOptedOut } from '../lib/telemetry'
import {
  PRIVACY_CONTACT,
  PRIVACY_LAST_UPDATED,
  TO_BE_CONFIRMED,
  privacyRegions,
} from '../lib/privacy'
import { privacyCopy, type PrivacyBlock } from './privacyContent'
import { useT } from '../hooks/useT'
import type { Lang } from '../lib/i18n'

/** Replace `{name}` placeholders; anything the CEO has not supplied stays visibly unconfirmed. */
function fill(text: string, lang: Lang): string {
  const regions = privacyRegions(lang)
  return text
    .replace(/\{controller\}/g,     PRIVACY_CONTACT.controller ?? TO_BE_CONFIRMED)
    .replace(/\{email\}/g,          PRIVACY_CONTACT.email      ?? TO_BE_CONFIRMED)
    .replace(/\{supabaseRegion\}/g, regions.supabase           ?? TO_BE_CONFIRMED)
    .replace(/\{renderRegion\}/g,   regions.render)
}

function Block({ block, lang }: { block: PrivacyBlock; lang: Lang }) {
  switch (block.kind) {
    case 'p':
      return <p className="text-sm text-gray-700 leading-relaxed mb-3">{fill(block.text, lang)}</p>
    case 'list':
      return (
        <ul className="list-disc pl-5 mb-3 space-y-1.5">
          {block.items.map((item) => (
            <li key={item} className="text-sm text-gray-700 leading-relaxed">{fill(item, lang)}</li>
          ))}
        </ul>
      )
    case 'rows':
      return (
        <dl className="mb-3 divide-y divide-gray-100 border border-gray-100 rounded-xl bg-white">
          {block.rows.map(([term, detail]) => (
            <div key={term} className="px-3 py-2.5">
              <dt className="text-xs font-semibold text-gray-900 break-all">{term}</dt>
              <dd className="text-sm text-gray-600 leading-relaxed mt-0.5">{fill(detail, lang)}</dd>
            </div>
          ))}
        </dl>
      )
    case 'link':
      return (
        <p className="mb-3">
          <a
            href={block.href}
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm text-brand-600 font-semibold hover:underline"
          >
            {block.label}
          </a>
        </p>
      )
  }
}

/**
 * The privacy policy, as an in-app route so it works on the web and inside
 * the native app alike. The copy lives in privacyContent.ts.
 *
 * It carries the diagnostics switch as well as describing it: the Profile
 * screen only shows that switch to signed-in users, and a policy that says
 * "you can object" has to offer a way to do it to everyone who can read it.
 */
export default function PrivacyPage() {
  const { lang } = useT()
  const copy     = privacyCopy(lang)
  const navigate = useNavigate()
  const location = useLocation()
  useTitle(copy.title)

  const [diagnosticsOn, setDiagnosticsOn] = useState(() => !hasOptedOut())

  const toggleDiagnostics = () => {
    const next = !diagnosticsOn
    setOptedOut(!next)
    setDiagnosticsOn(next)
  }

  // Opened from a shared link there is no in-app history to go back to.
  const goBack = () => (location.key === 'default' ? navigate('/') : navigate(-1))

  return (
    <div className="bg-gray-50 min-h-dvh">
      <div
        className="px-4 pb-8 max-w-2xl mx-auto"
        style={{ paddingTop: 'calc(1rem + env(safe-area-inset-top, 0px))' }}
      >
        <button
          onClick={goBack}
          className="mb-3 -ml-1 flex items-center gap-1 text-sm font-semibold text-gray-600 hover:text-gray-900"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
          </svg>
          {copy.back}
        </button>

        <h1 className="text-2xl font-bold text-gray-900">{copy.title}</h1>
        <p className="text-xs text-gray-400 mt-1 mb-5">
          {copy.lastUpdated}: <time dateTime={PRIVACY_LAST_UPDATED}>{PRIVACY_LAST_UPDATED}</time>
        </p>

        <div className="flex items-center gap-3.5 px-4 py-3 mb-6 bg-white rounded-2xl border border-gray-100 shadow-sm">
          <span className="flex-1 min-w-0">
            <span className="block text-sm font-medium text-gray-800">{copy.diagnosticsLabel}</span>
            <span className="block text-xs text-gray-500">{copy.diagnosticsHint}</span>
          </span>
          <button
            role="switch"
            aria-checked={diagnosticsOn}
            aria-label={copy.diagnosticsLabel}
            onClick={toggleDiagnostics}
            className={`shrink-0 w-11 h-6 rounded-full transition-colors relative ${
              diagnosticsOn ? 'bg-brand-500' : 'bg-gray-300'
            }`}
          >
            <span
              className={`absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-all ${
                diagnosticsOn ? 'left-[1.375rem]' : 'left-0.5'
              }`}
            />
          </button>
        </div>

        {copy.sections.map((section) => (
          <section key={section.id} id={section.id} className="mb-6">
            <h2 className="text-base font-bold text-gray-900 mb-2">{section.heading}</h2>
            {section.blocks.map((block, i) => <Block key={i} block={block} lang={lang} />)}
          </section>
        ))}
      </div>
    </div>
  )
}
