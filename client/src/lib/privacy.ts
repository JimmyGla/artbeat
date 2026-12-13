/**
 * Privacy page constants.
 *
 * The page is an in-app route rather than an external URL: ArtBeat owns no
 * domain yet, and an in-app route works the same on the web build and inside
 * the Capacitor WebView (where there is no address bar to fall back on).
 * Every link to the policy uses `PRIVACY_PATH`, so moving it is one change.
 */

export const PRIVACY_PATH = '/privacy'

/** Bump whenever the policy text changes in substance. ISO date. */
export const PRIVACY_LAST_UPDATED = '2026-12-13'

/** Shown wherever a fact is still waiting on the CEO. Never guess these. */
export const TO_BE_CONFIRMED = '[to be confirmed]'

/**
 * Who is responsible for the data (GDPR "controller") and how to reach them.
 *
 * Filled in by the CEO on 2026-12-13.
 */
export const PRIVACY_CONTACT: { controller: string | null; email: string | null } = {
  controller: 'Alberto Balboni',
  email:      'artbeatmilano@proton.me',
}

/**
 * Where the API server (Render) runs. Verified 2026-11-29 from the Render
 * service settings: service `artbeat-server`, region "oregon".
 */
export const RENDER_REGION = 'Oregon, USA'

/**
 * Where the database and sign-in service (Supabase) run.
 *
 * Verified 2026-12-13 from the Supabase project: region eu-west-1 (Ireland).
 */
export const SUPABASE_REGION: string | null = 'Ireland, EU (eu-west-1)'

/**
 * The same regions in the policy's language (R14). English is the two
 * constants above; Italian names the same places.
 */
export function privacyRegions(lang: 'it' | 'en'): { render: string; supabase: string | null } {
  if (lang === 'it') {
    return {
      render:   'Oregon, Stati Uniti',
      supabase: SUPABASE_REGION === null ? null : 'Irlanda, UE (eu-west-1)',
    }
  }
  return { render: RENDER_REGION, supabase: SUPABASE_REGION }
}
