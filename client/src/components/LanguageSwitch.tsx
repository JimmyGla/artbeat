import { setLang, LANGS, type Lang } from '../lib/i18n'
import { useT } from '../hooks/useT'

/** Each language named in itself, so it can be found by someone who reads only that one. */
const NAME: Record<Lang, string> = { it: 'Italiano', en: 'English' }

/**
 * The IT / EN switch.
 *
 *  - `pill`: one floating 44 px button on the map, showing both codes with the
 *    current one highlighted; a tap switches to the other. Its accessible name
 *    is written in the target language ("Passa all'italiano").
 *  - `segmented`: two buttons on Profile, "Italiano" and "English".
 *
 * Switching saves the choice on the device (artbeat.lang) and updates
 * `<html lang>`; see lib/i18n.ts.
 */
export default function LanguageSwitch({ variant = 'pill' }: { variant?: 'pill' | 'segmented' }) {
  const { t, lang } = useT()
  const other: Lang = lang === 'it' ? 'en' : 'it'

  if (variant === 'segmented') {
    return (
      <div role="group" aria-label={t('lang.label')} className="flex bg-gray-100 rounded-xl p-0.5 gap-0.5">
        {LANGS.map((l) => (
          <button
            key={l}
            type="button"
            lang={l}
            aria-pressed={lang === l}
            onClick={() => setLang(l)}
            className={`min-h-[44px] px-3 rounded-lg text-sm font-semibold transition-colors ${
              lang === l ? 'bg-white text-brand-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            {NAME[l]}
          </button>
        ))}
      </div>
    )
  }

  return (
    <button
      type="button"
      onClick={() => setLang(other)}
      lang={other}
      aria-label={t('lang.switchTo')}
      title={t('lang.switchTo')}
      className="flex items-center gap-1 bg-white rounded-full px-3 min-h-[44px] min-w-[44px] shadow-md text-sm font-semibold hover:bg-gray-50 active:scale-95 transition-all"
    >
      {LANGS.map((l, i) => (
        <span key={l} aria-hidden="true" className="flex items-center gap-1">
          {i > 0 && <span className="text-gray-300">/</span>}
          <span className={lang === l ? 'text-brand-600' : 'text-gray-400'}>{l.toUpperCase()}</span>
        </span>
      ))}
    </button>
  )
}
