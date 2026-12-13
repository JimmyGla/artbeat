import { getLang, translate, type Lang, type MessageKey } from './i18n'

/**
 * What to tell the user when sign-in or sign-up fails.
 *
 * The API answers in English, sometimes with Supabase's own wording ("A user
 * with this email address has already been registered"). The cases a person
 * can act on are recognised and said in the UI language; anything else is
 * shown as the server wrote it in English, and as a plain "failed" in Italian
 * rather than an English sentence in the middle of an Italian screen.
 */
export function authErrorMessage(
  kind: 'login' | 'register',
  status: number,
  serverMessage: string | undefined,
  lang: Lang = getLang(),
): string {
  const msg = serverMessage ?? ''
  let key: MessageKey | null = null

  if (status === 401 || /invalid (login credentials|email or password)/i.test(msg)) {
    key = 'auth.error.invalidCredentials'
  } else if (/already (been )?registered|already exists/i.test(msg)) {
    key = 'auth.error.emailTaken'
  } else if (/password/i.test(msg) && /(8|least|short)/i.test(msg)) {
    key = 'auth.error.passwordShort'
  } else if (/email/i.test(msg) && /invalid|valid/i.test(msg)) {
    key = 'auth.error.invalidEmail'
  }

  if (key) return translate(lang, key)
  if (lang === 'en' && msg) return msg
  return translate(lang, kind === 'login' ? 'auth.loginFailed' : 'auth.registerFailed')
}
