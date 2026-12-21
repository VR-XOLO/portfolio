# Mohammad Sahil · 3D Portfolio

React + Vite portfolio in which a 3D Gojo-style character travels through the page as you scroll, changing pose and casting a different "technique" in each section. Inspired by drone.riotters.com.

```
npm install
npm run dev
```

## Stack

React Three Fiber (Three.js), GSAP ScrollTrigger, Lenis smooth scroll, `motion` (Framer Motion), and [React Bits](https://reactbits.dev) components copied into `src/components/reactbits/`: Galaxy, PillNav, SplitText, BlurText, TextType, DecryptedText, ShinyText, GradientText, RotatingText, CountUp, ScrollVelocity, LogoLoop, MagicBento, SpotlightCard, ElectricBorder, GlareHover, StarBorder, Magnet, AnimatedContent, ClickSpark.

## How it works

| Piece | File | Role |
|---|---|---|
| Content + choreography | `src/config.js` | All text, links and projects; `POSES` (pose models + hand anchors); `STOPS` (pose, position, technique per section) |
| Scroll wiring | `src/App.jsx` | Each `[data-stop]` element scrubs Gojo toward its stop, and becomes the active stop at mid-screen |
| Shared state | `src/three/rig.js` | Plain object written by GSAP, read every frame by the 3D scene |
| Character | `src/three/Gojo.jsx` | Loads the 3 static poses and swaps them with a burst (shrink → flash → spring back) |
| Techniques | `src/three/Effects.jsx` | Aura, Red, Blue, Infinity, Lightning, Hollow Purple, Domain Expansion, Sparks, Burst |
| Sections | `src/sections/*.jsx` | Hero, About, Skills (+ Stack), Experience, Projects, AI & Automation, Contact |

The original pose files are in `design-ref/`. The web copies in `public/models/` are meshopt-compressed (1.6 MB → 350 KB each):

```powershell
npx @gltf-transform/cli optimize design-ref/Gojo-Wave.glb public/models/gojo-wave.glb --compress meshopt --simplify false --texture-compress false
```

Adding poses, hand anchors and stops: see [docs/BLENDER_MODEL_GUIDE.md](docs/BLENDER_MODEL_GUIDE.md).

## To do before going live

- Put your resume at `public/resume.pdf` (the Contact button links to it).
- Gojo is a copyrighted character (Jujutsu Kaisen). Fine for a personal mockup; think about it before using it on a public or commercial site.
