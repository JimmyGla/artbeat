import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { hasSeenNotice, markNoticeSeen, setOptedOut } from '../lib/telemetry'
import { PRIVACY_PATH } from '../lib/privacy'
import { en } from '../locales/en'
import { useT } from '../hooks/useT'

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

  // A one-line strip (R38): it used to be a card with a row of buttons that
  // covered the bottom third of the map. Now the sentence, the Privacy link
  // and "Turn off" share small text, with OK beside them: on a 375 px wide
  // phone it is about 3 lines, under 10% of the screen. Same choices as
  // before, nothing hidden.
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
            className="inline-block py-1.5 -my-1.5 font-semibold text-white/80 underline underline-offset-2 hover:text-white"
          >
            {copy.privacy}
          </Link>
          {!turnedOff && (
            <>
              {' · '}
              <button
                type="button"
                onClick={turnOff}
                className="inline-block py-1.5 -my-1.5 font-semibold text-white/80 underline underline-offset-2 hover:text-white"
              >
                {copy.turnOff}
              </button>
            </>
          )}
        </p>
        <button
          type="button"
          onClick={() => setVisible(false)}
          className="shrink-0 h-8 px-3 rounded-lg text-xs font-semibold bg-white text-gray-900 hover:bg-gray-100"
        >
          {copy.ok}
        </button>
      </div>
    </div>
  )
}
