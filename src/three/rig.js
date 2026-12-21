import { useSyncExternalStore } from 'react'
import { STOPS } from '../config'

// A plain mutable object shared between GSAP / ScrollTrigger (writes) and the
// R3F render loop (reads). Keeping it outside React state = zero re-renders while scrolling.
const first = STOPS[0]
export const rig = {
  // continuous values, scrubbed by scroll between stops
  x: first.x,
  y: first.y,
  rotY: first.rotY,
  scale: first.scale,
  hue: first.hue,
  // discrete: index of the stop currently on screen (decides pose + action)
  stop: 0,
  pointerX: 0,
  pointerY: 0,
  // set when the intro loader has closed → Gojo teleports in
  loaderDone: false,
  // hovered card (screen NDC) → Gojo turns to it and his technique reaches toward it
  focus: { active: false, x: 0, y: 0 },
  focusWorldX: 0,
  // click on Gojo → quick reaction (timestamp in seconds, performance.now based)
  reactAt: -1,
  // the visible Gojo object, for click picking
  gojo: null,
}

if (import.meta.env.DEV) window.__rig = rig // handy for debugging in the console

export const currentStop = () => STOPS[rig.stop] ?? first

// Tiny store for the active stop, so only components that care (nav, galaxy)
// re-render when the section changes — not the whole page.
const listeners = new Set()
export function setStop(i) {
  if (rig.stop === i) return
  rig.stop = i
  listeners.forEach((l) => l())
}
const subscribe = (l) => (listeners.add(l), () => listeners.delete(l))
export const useStop = () => useSyncExternalStore(subscribe, () => rig.stop)
