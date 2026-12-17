import { useCallback, useEffect, useRef, useState, RefObject } from 'react'
import { INITIAL_HIDE_STATE, focusHoldsHeader, nextHideState, type HideState } from '../lib/discoverHeader'

/**
 * True while a header should be tucked away: the list in `scrollRef` is
 * scrolling down. Scrolling back up, or reaching the top, brings it back.
 *
 * It never hides while `keepRef` itself has focus (someone typing in the
 * search box; see focusHoldsHeader), and `reveal()` brings it back on demand, e.g. when a keyboard
 * user tabs into it.
 */
export function useHideOnScroll(
  scrollRef: RefObject<HTMLElement>,
  keepRef:   RefObject<HTMLElement>,
): { hidden: boolean; reveal: () => void } {
  const [hidden, setHidden] = useState(false)
  const state = useRef<HideState>(INITIAL_HIDE_STATE)

  useEffect(() => {
    const el = scrollRef.current
    if (!el) return
    const onScroll = () => {
      const y        = el.scrollTop
      const atBottom = y + el.clientHeight >= el.scrollHeight - 2
      let next = nextHideState(state.current, y, atBottom)
      if (next.hidden && focusHoldsHeader(document.activeElement, keepRef.current)) {
        next = { hidden: false, anchorY: y }
      }
      state.current = next
      setHidden(next.hidden)
    }
    el.addEventListener('scroll', onScroll, { passive: true })
    return () => el.removeEventListener('scroll', onScroll)
  }, [scrollRef, keepRef])

  const reveal = useCallback(() => {
    state.current = { hidden: false, anchorY: scrollRef.current?.scrollTop ?? 0 }
    setHidden(false)
  }, [scrollRef])

  return { hidden, reveal }
}
