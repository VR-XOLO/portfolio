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
  shown: 0, // the stop the 3D scene is showing (lags `stop` only while it fades, see Scene.jsx)
  goal: null, // during a nav jump: the stop he heads straight for
  pointerX: 0,
  pointerY: 0,
  // set when the intro loader has closed → Gojo appears
  loaderDone: false,
  introSkipped: false, // already seen in this browser session
  // set when his shaders are compiled and he can appear without a hitch
  ready: false,
  speed: 0, // sideways travel in body units per second, drives his stride
  raised: 0, // how far the active arm is up (0–1)
  orb: 0, // strength of the energy in his hand (0–1)
  // Hollow Purple: the core only exists once Red and Blue have met (see Fusion)
  core: 1, // how much of the orb is there (0–1), always 1 for the other techniques
  fusions: 0, // goes up by one at every collision
  reducedMotion: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  // hovered card (screen NDC) → Gojo turns to it and his technique reaches toward it
  focus: { active: false, x: 0, y: 0 },
  focusWorldX: 0,
  // click on Gojo → quick reaction (timestamp in seconds, performance.now based)
  reactAt: -1,
  // the visible Gojo object, for click picking
  gojo: null,
}

if (import.meta.env.DEV) window.__rig = rig // handy for debugging in the console
// Editing config.js or this file would hot-swap `rig` for a blank one that nobody
// marks as ready, and Gojo would vanish: reload the page instead (dev only).
if (import.meta.hot) import.meta.hot.accept(() => window.location.reload())

export const currentStop = () => STOPS[rig.shown] ?? first

// Tiny store for the active stop, so only components that care (nav, galaxy)
// re-render when the section changes — not the whole page.
const listeners = new Set()
let latest = 0 // the section actually on screen
let holding = 0 // timer id while a nav jump is under way
let goalTimer = 0
function apply(i) {
  if (rig.stop === i) return
  rig.stop = i
  if (!rig.reducedMotion) rig.shown = i
  listeners.forEach((l) => l())
}
export function setStop(i) {
  latest = i
  if (holding) return
  if (rig.goal && rig.goal !== STOPS[i]) rig.goal = null
  apply(i)
}

// A nav jump scrolls past every section in between. Only the destination may
// become active, and Gojo goes straight there. `ms` = length of the scroll.
const SCRUB = 1200 // ScrollTrigger's smoothing needs this long to catch up
export function jumpTo(id, ms) {
  const i = STOPS.findIndex((s) => s.id === id)
  if (i < 0) return
  clearTimeout(holding)
  clearTimeout(goalTimer)
  rig.goal = STOPS[i]
  apply(i)
  holding = setTimeout(endJump, ms + 150)
  goalTimer = setTimeout(() => { rig.goal = null }, ms + SCRUB)
}
function endJump() {
  clearTimeout(holding)
  holding = 0
  setStop(latest)
}
// the visitor takes over mid-jump
const interrupt = () => { if (holding) endJump() }
window.addEventListener('wheel', interrupt, { passive: true })
window.addEventListener('touchmove', interrupt, { passive: true })
const subscribe = (l) => (listeners.add(l), () => listeners.delete(l))
export const useStop = () => useSyncExternalStore(subscribe, () => rig.stop)
