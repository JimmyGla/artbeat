import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { hasSeenNotice, markNoticeSeen, setOptedOut } from '../lib/telemetry'
import { PRIVACY_PATH } from '../lib/privacy'
import { en } from '../locales/en'
import { useT } from '../hooks/useT'

/**
 * Invisible hit boxes that make a 32 px button or a 16 px link line 44+ px
 * tall to a finger (WCAG 2.5.5) without changing how it looks. Buttons sit
 * 8 px apart, so their boxes (4 px wider each side) never overlap.
 */
const HIT_BUTTON = "relative after:absolute after:-inset-y-2 after:-inset-x-1 after:content-['']"
const HIT_LINK   = "relative after:absolute after:-inset-y-3.5 after:-inset-x-1 after:content-['']"

/** The English copy, for tests. The words live in src/locales/. */
export const noticeEn = {
  label:   en['notice.label'],
  text:    en['notice.text'],
  turnOff: en['notice.turnOff'],
  privacy: en['notice.privacy'],
  ok:      en['notice.ok'],
  off:     en['notice.off'],
}

/**
 * One-time, non-blocking first-run notice about diagnostics.
 *
 * Telemetry sends nothing until this has been shown (lib/telemetry.ts
 * `allowed()`), so the flag is set as soon as the notice has rendered — being
 * shown is the notice. It never blocks the app: a thin strip above the bottom nav,
 * no accept wall, dismissed with OK or by turning diagnostics off.
 */
export default function DiagnosticsNotice() {
  const { t } = useT()
  const copy = {
    label:   t('notice.label'),
    text:    t('notice.text'),
    turnOff: t('notice.turnOff'),
    privacy: t('notice.privacy'),
    ok:      t('notice.ok'),
    off:     t('notice.off'),
  }
  const [visible, setVisible] = useState(() => !hasSeenNotice())
  const [turnedOff, setTurnedOff] = useState(false)

  useEffect(() => {
    if (visible) markNoticeSeen()
  }, [visible])

  if (!visible) return null

  const turnOff = () => {
    setOptedOut(true)
    setTurnedOff(true)
  }

  // A thin strip (R38): it used to be a card with a row of buttons that
  // covered the bottom third of the map. Now the sentence and the Privacy
  // link are small text, with "Turn off" (outlined) and OK as equal small
  // buttons beside them: about 60 px, under 10% of a 375x812 screen. Same
  // choices as before, nothing hidden. Every control gets a 44 px hit area
  // from an invisible ::after box (data-hit), so the strip stays this thin.
  return (
    <div
      role="region"
      aria-label={copy.label}
      className="fixed left-0 right-0 z-[1500] px-2 pb-1.5 pointer-events-none"
      style={{ bottom: 'var(--nav-h)' }}
      data-notice="strip"
    >
      <div className="pointer-events-auto max-w-md mx-auto bg-gray-900/95 text-white rounded-xl shadow-lg pl-3 pr-1.5 py-1.5 flex items-center gap-2">
        <p className="flex-1 min-w-0 text-xs leading-4">
          {turnedOff ? copy.off : copy.text}{' '}
          <Link
            to={PRIVACY_PATH}
            data-hit="44"
            className={`font-semibold text-white/80 underline underline-offset-2 hover:text-white ${HIT_LINK}`}
          >
            {copy.privacy}
          </Link>
        </p>
        {!turnedOff && (
          <button
            type="button"
            onClick={turnOff}
            data-hit="44"
            className={`shrink-0 h-8 px-2.5 rounded-lg text-xs font-semibold text-white border border-white/50 hover:bg-white/10 ${HIT_BUTTON}`}
          >
            {copy.turnOff}
          </button>
        )}
        <button
          type="button"
          onClick={() => setVisible(false)}
          data-hit="44"
          className={`shrink-0 h-8 px-3 rounded-lg text-xs font-semibold bg-white text-gray-900 hover:bg-gray-100 ${HIT_BUTTON}`}
        >
          {copy.ok}
        </button>
      </div>
    </div>
  )
}
