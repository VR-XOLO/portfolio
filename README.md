# 3D Scroll Portfolio (mockup)

React + Three.js (React Three Fiber) + GSAP ScrollTrigger + Framer Motion + Lenis.
A 3D character travels across the page as you scroll, in the style of drone.riotters.com.

```
npm install
npm run dev
```

## How it works

| Piece | File | Role |
|---|---|---|
| Keyframes | `src/config.js` → `KEYFRAMES` | Where the character sits/rotates/scales + aura colour for each section |
| Shared state | `src/three/rig.js` | Plain object GSAP writes to and the 3D loop reads from (no React re-renders) |
| Scroll timeline | `src/App.jsx` | One scrubbed GSAP timeline over the whole page, one tween per section |
| 3D scene | `src/three/Scene.jsx` | Fixed canvas behind the page; damps the character toward `rig` values every frame |
| Character | `src/three/VoxelHero.jsx` | Original blocky anime sorcerer (toon shading + outlines) |
| UI / text | `src/sections/Sections.jsx` | Framer Motion reveals, loader, nav progress bar, hover cards |

## Using your own 3D model

Full step-by-step guide (VRoid / Blender / Mixamo → export → compress): **[docs/BLENDER_MODEL_GUIDE.md](docs/BLENDER_MODEL_GUIDE.md)**

Quick version:
1. Put a `.glb` in `public/models/`.
2. In `src/config.js` set `MODEL_URL = '/models/your-model.glb'`, then adjust `MODEL_SCALE`, `MODEL_ANIMATION` (clip name) and `MODEL_TOON`.

Only use models you have the rights to use. Fan models of copyrighted anime characters are usually not licensed for a public site.

## Adding a section

Add a section component in `Sections.jsx`, render it in `App.jsx`, and add a matching entry to `KEYFRAMES`, in the same order.
