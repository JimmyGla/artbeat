import { useMemo, useSyncExternalStore } from 'react'
import {
  getLang, subscribe, translate, translatePlural, localeOf,
  type Lang, type MessageKey, type Params, type PluralKey,
} from '../lib/i18n'

/** The current UI language; re-renders the caller when it changes. */
export function useLang(): Lang {
  // Third argument: the same snapshot when rendering on the server (tests).
  return useSyncExternalStore(subscribe, getLang, getLang)
}

export interface Translator {
  lang:   Lang
  /** Intl locale for the language: 'it-IT' or 'en-GB'. */
  locale: string
  t:  (key: MessageKey, params?: Params) => string
  tn: (key: PluralKey, n: number, params?: Params) => string
}

/**
 * Words for the current language.
 *
 *   const { t, tn } = useT()
 *   t('nav.map')                       // "Mappa"
 *   tn('discover.exhibitionCount', 3)  // "3 mostre"
 *
 * A component that shows any UI text should call this, even when the text
 * comes from a helper in lib/format.ts: calling it is what makes the
 * component re-render when the language is switched.
 */
export function useT(): Translator {
  const lang = useLang()
  return useMemo(() => ({
    lang,
    locale: localeOf(lang),
    t:  (key, params) => translate(lang, key, params),
    tn: (key, n, params) => translatePlural(lang, key, n, params),
  }), [lang])
}
