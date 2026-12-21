// ─────────────────────────────────────────────────────────────
//  Portfolio config — edit this file to personalise the mockup.
// ─────────────────────────────────────────────────────────────

// Want a real character model instead of the built-in voxel hero?
// 1. Drop a .glb file in /public/models (e.g. /public/models/hero.glb)
// 2. Set MODEL_URL to '/models/hero.glb'
// Only use models you have the rights to (your own, CC0, or properly licensed).
export const MODEL_URL = null
export const MODEL_SCALE = 1 // tweak if your GLB is too big / small
export const MODEL_Y_OFFSET = 0 // model is auto-centred; nudge up(+)/down(-) if needed
export const MODEL_ANIMATION = 'Idle' // clip name from Blender's NLA/Action editor; falls back to the first clip
export const MODEL_TOON = true // convert the model's materials to cel-shading (anime look)
// Full walkthrough: docs/BLENDER_MODEL_GUIDE.md

export const PROFILE = {
  name: 'Your Name',
  role: 'Creative Frontend Developer',
  tagline: 'I build interfaces that feel like stepping into another dimension.',
  email: 'hello@yourdomain.dev',
  socials: [
    { label: 'GitHub', href: '#' },
    { label: 'LinkedIn', href: '#' },
    { label: 'Twitter / X', href: '#' },
  ],
}

// Where the character goes for each section (in 3D world units).
// x: left(-) / right(+), y: down(-) / up(+), rotY: spin in radians, scale, hue: aura colour (0-1)
// The GSAP ScrollTrigger timeline tweens between these as you scroll.
// clip: animation played in that section. With your own .glb it's the clip name from Blender
//       (missing names fall back to MODEL_ANIMATION). The built-in voxel hero knows:
//       'Idle', 'Point', 'Cast', 'Wave'.
export const KEYFRAMES = [
  { id: 'hero', x: 2.3, y: -0.1, rotY: -0.45, rotX: 0.05, scale: 0.85, hue: 0.55, clip: 'Idle' },
  { id: 'about', x: -2.3, y: 0.1, rotY: 0.7, rotX: 0, scale: 0.8, hue: 0.62, clip: 'Point' },
  { id: 'skills', x: 2.3, y: 0.3, rotY: -6.78, rotX: -0.1, scale: 0.72, hue: 0.78, clip: 'Cast' },
  { id: 'projects', x: -2.1, y: -0.1, rotY: 0.5, rotX: 0.05, scale: 0.8, hue: 0.95, clip: 'Point' },
  { id: 'contact', x: 0, y: -2.3, rotY: 6.28, rotX: -0.1, scale: 0.8, hue: 0.52, clip: 'Wave' },
]

export const SKILLS = [
  'React', 'Three.js', 'React Three Fiber', 'GSAP', 'Framer Motion',
  'TypeScript', 'Next.js', 'Node.js', 'GLSL Shaders', 'Blender', 'Tailwind', 'WebGL',
]

export const PROJECTS = [
  { title: 'Infinite Void', tag: 'WebGL · Shaders', desc: 'A scroll-driven particle galaxy with 200k GPU particles.', color: '#38bdf8' },
  { title: 'Hollow Purple', tag: 'E-commerce · 3D', desc: 'Product configurator with real-time materials and AR preview.', color: '#a855f7' },
  { title: 'Reversal Red', tag: 'Dashboard · Motion', desc: 'Data platform with physics-based micro-interactions.', color: '#f43f5e' },
  { title: 'Six Eyes', tag: 'AI · Vision', desc: 'Camera-based gesture control for a 3D web experience.', color: '#22d3ee' },
]
