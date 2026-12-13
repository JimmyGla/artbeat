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
 * shown is the notice. It never blocks the app: a bar above the bottom nav,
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

  return (
    <div
      role="region"
      aria-label={copy.label}
      className="fixed left-0 right-0 z-[1500] px-3 pb-2"
      style={{ bottom: 'var(--nav-h)' }}
    >
      <div className="max-w-md mx-auto bg-gray-900 text-white rounded-2xl shadow-lg px-4 py-3">
        <p className="text-sm leading-snug">{turnedOff ? copy.off : copy.text}</p>
        <div className="mt-2.5 flex items-center gap-2">
          <Link
            to={PRIVACY_PATH}
            className="text-sm font-semibold text-white/80 underline underline-offset-2 hover:text-white mr-auto py-1"
          >
            {copy.privacy}
          </Link>
          {!turnedOff && (
            <button
              type="button"
              onClick={turnOff}
              className="h-9 px-3 rounded-lg text-sm font-semibold text-white border border-white/30 hover:bg-white/10"
            >
              {copy.turnOff}
            </button>
          )}
          <button
            type="button"
            onClick={() => setVisible(false)}
            className="h-9 px-4 rounded-lg text-sm font-semibold bg-white text-gray-900 hover:bg-gray-100"
          >
            {copy.ok}
          </button>
        </div>
      </div>
    </div>
  )
}
