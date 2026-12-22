# Mohammad Sahil · 3D Portfolio

React + Vite portfolio in which a 3D Gojo-style character travels through the page as you scroll, changing pose and casting a different "technique" in each section. Inspired by drone.riotters.com.

```
npm install
npm run dev
```

## Stack

React Three Fiber (Three.js), GSAP ScrollTrigger, Lenis smooth scroll, and the ScrollVelocity, Galaxy, ElectricBorder and ClickSpark components from [React Bits](https://reactbits.dev). Other React Bits components are still in `src/components/reactbits/` but are not used by the page.

## Look

A dark studio: the page is neutral (`src/index.css`), and the colour comes from the 3D lighting and the energy Gojo is holding. Headings are General Sans (Fontshare) in tight capitals and text is Quicksand (Google Fonts). The logo files are `public/logo*.svg`, `logo.png`, `favicon.svg` and `apple-touch-icon.png`; the nav draws the same mark from `src/sections/ui.jsx`. Anything passed as a section's `backdrop` renders behind the 3D canvas, so he stands in front of it.

## How it works

| Piece | File | Role |
|---|---|---|
| Content + choreography | `src/config.js` | All text, links and projects; `STOPS` (pose, position, technique per section) |
| Scroll wiring | `src/App.jsx` | Each `[data-stop]` element scrubs Gojo toward its stop, and becomes the active stop at mid-screen |
| Shared state | `src/three/rig.js` | Plain object written by GSAP, read every frame by the 3D scene |
| Character | `src/three/Gojo.jsx` | One rigged model. Every pose has an eased weight and the skeleton is the blend; breathing, looking at the cursor and waving are layered on top |
| Legs | `src/three/legs.js` | Foot placement and knee IK: a stance per section (`legs` in `STOPS`: relaxed, braced or hover), weight shifts, and steps while he travels |
| Materials | `src/three/materials.js` | One physically based shader for cloth, skin, hair and leather |
| Lighting | `src/three/Scene.jsx` | Key light with shadows, two rim lights, one light in the section's colour |
| Techniques | `src/three/Effects.jsx` | Energy orb (red, blue, purple…), lightning, Infinity barrier, Domain Expansion, sparks, arrival shockwave. The star field is `GalaxyBg` in `src/App.jsx` |
| Sections | `src/sections/*.jsx` | Hero, About, Skills (+ Stack), Experience, Projects, AI & Automation, Contact |

### The model

`public/models/gojo-rig.glb` is generated from the three static sculpts next to it (`gojo-wave`, `gojo-point`, `gojo-present`). The site only loads the rig; the sculpts are its source. To rebuild:

```
npm i --no-save @gltf-transform/core @gltf-transform/extensions @gltf-transform/functions meshoptimizer
node scripts/build-rig.mjs
```

## To do before going live

- Gojo is a copyrighted character (Jujutsu Kaisen). Fine for a personal mockup; think about it before using it on a public or commercial site.
