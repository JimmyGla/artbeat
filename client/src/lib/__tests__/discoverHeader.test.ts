import { describe, it, expect } from 'vitest'
import {
  INITIAL_HIDE_STATE, HIDE_AFTER, REVEAL_AFTER, SHOW_NEAR_TOP,
  focusHoldsHeader, nextHideState, sheetFilterCount, toggleQuickDate, type HideState,
} from '../discoverHeader'

const last = <T,>(xs: T[]): T => xs[xs.length - 1]

/** Feed a run of scroll positions; return whether the header was hidden after each. */
function run(ys: number[], atBottomAt: number[] = []): boolean[] {
  let s: HideState = INITIAL_HIDE_STATE
  return ys.map((y, i) => (s = nextHideState(s, y, atBottomAt.includes(i))).hidden)
}

describe('header hides on scroll down (R35)', () => {
  it('stays visible near the top of the list', () => {
    expect(run([0, 20, 40, SHOW_NEAR_TOP])).toEqual([false, false, false, false])
  })

  it('hides once the list scrolls down past the top', () => {
    expect(run([0, 100, 100 + HIDE_AFTER, 300]).slice(-2)).toEqual([true, true])
  })

  it('a slow scroll down still hides it', () => {
    const ys = Array.from({ length: 30 }, (_, i) => 100 + i)
    expect(last(run(ys))).toBe(true)
  })

  it('comes back when scrolling up, but not on a small jiggle', () => {
    expect(last(run([0, 200, 400, 400 - (REVEAL_AFTER - 1)]))).toBe(true)
    expect(last(run([0, 200, 400, 400 - REVEAL_AFTER]))).toBe(false)
  })

  it('comes back at the top', () => {
    expect(last(run([0, 200, 400, 10]))).toBe(false)
  })

  it('ignores the upward clamp at the bottom of the list', () => {
    // Hiding makes the list taller; the browser pulls scrollTop back by up
    // to the header's height. That is not the user scrolling up.
    expect(last(run([0, 500, 1000, 820], [3]))).toBe(true)
    // A real scroll up from there still brings it back.
    expect(last(run([0, 500, 1000, 820, 820 - REVEAL_AFTER], [3]))).toBe(false)
  })
})

describe('quick date chips toggle', () => {
  it('tapping a chip selects it; tapping it again goes back to All', () => {
    expect(toggleQuickDate('all', 'weekend')).toBe('weekend')
    expect(toggleQuickDate('weekend', 'weekend')).toBe('all')
    expect(toggleQuickDate('weekend', 'closing')).toBe('closing')
    expect(toggleQuickDate('month', 'closing')).toBe('closing')
  })
})

describe('Filters badge', () => {
  it('counts medium, a date other than All, and Near me', () => {
    expect(sheetFilterCount({ category: null, dateFilter: 'all', nearMe: false })).toBe(0)
    expect(sheetFilterCount({ category: 'painting', dateFilter: 'all', nearMe: false })).toBe(1)
    expect(sheetFilterCount({ category: 'painting', dateFilter: 'month', nearMe: true })).toBe(3)
  })
})

describe('focus and hiding', () => {
  const search = { tag: 'input' }
  const chip   = { tag: 'button' }

  it('only the search box keeps the header shown', () => {
    expect(focusHoldsHeader(search, search)).toBe(true)
  })

  it('a focused header button (a tapped chip, the Filters button after the sheet closes) still lets it hide', () => {
    expect(focusHoldsHeader(chip, search)).toBe(false)
    expect(focusHoldsHeader(null, search)).toBe(false)
    expect(focusHoldsHeader(null, null)).toBe(false)
  })
})
