import { setLang } from '../lib/i18n'

// Tests run in English unless a test switches language itself. Not saved:
// Node has no localStorage, and tests stub their own.
setLang('en', { persist: false })
