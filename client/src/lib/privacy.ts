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
export const PRIVACY_LAST_UPDATED = '2026-11-29'

/** Shown wherever a fact is still waiting on the CEO. Never guess these. */
export const TO_BE_CONFIRMED = '[to be confirmed]'

/**
 * Who is responsible for the data (GDPR "controller") and how to reach them.
 *
 * TODO(CEO): fill in the legal name of the data controller (person or
 * company) and a contact email that is actually read. Until then the page
 * renders "[to be confirmed]" in both places — deliberately visible, so it
 * cannot ship looking finished.
 */
export const PRIVACY_CONTACT: { controller: string | null; email: string | null } = {
  controller: null,
  email:      null,
}

/**
 * Where the API server (Render) runs. Verified 2026-11-29 from the Render
 * service settings: service `artbeat-server`, region "oregon".
 */
export const RENDER_REGION = 'Oregon, USA'

/**
 * Where the database and sign-in service (Supabase) run.
 *
 * TODO(CEO): confirm the Supabase project's region (Project settings →
 * General). Not stated anywhere in the repo, so it is not guessed here.
 */
export const SUPABASE_REGION: string | null = null
