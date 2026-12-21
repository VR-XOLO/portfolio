import { KEYFRAMES } from '../config'

// A plain mutable object shared between GSAP (writes) and the R3F render loop (reads).
// GSAP tweens these numbers on scroll; useFrame smoothly damps the 3D objects toward them.
// Keeping it outside React state means zero re-renders while scrolling.
const first = KEYFRAMES[0]
export const rig = {
  x: first.x,
  y: first.y,
  rotY: first.rotY,
  rotX: first.rotX,
  scale: first.scale,
  hue: first.hue,
  progress: 0, // 0 → 1 over the whole page
  pointerX: 0,
  pointerY: 0,
}

// Which section the scroll is in right now (0 = first). Sections are evenly
// spaced on the timeline, so we round progress to the nearest keyframe.
export function sectionIndex() {
  return Math.round(rig.progress * (KEYFRAMES.length - 1))
}

// The clip name for the current section (or `fallback` if that section has none)
export function sectionClip(fallback) {
  return KEYFRAMES[sectionIndex()]?.clip ?? fallback
}
