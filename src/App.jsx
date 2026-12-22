import { Suspense, lazy, useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import Lenis from 'lenis'
import { rig, setStop, useStop } from './three/rig'
import { STOPS } from './config'
import Galaxy from './components/reactbits/Galaxy/Galaxy'
import ClickSpark from './components/reactbits/ClickSpark/ClickSpark'
import Loader from './sections/Loader'
import Nav from './sections/Nav'
import Hero from './sections/Hero'
import About from './sections/About'
import Skills from './sections/Skills'
import Experience from './sections/Experience'
import Projects from './sections/Projects'
import AiWork from './sections/AiWork'
import Contact from './sections/Contact'

// Three.js + the Gojo scene are the bulk of the JS: load them in parallel with
// the intro so the page itself appears without waiting for the 3D engine.
const Scene = lazy(() => import('./three/Scene'))

gsap.registerPlugin(ScrollTrigger, useGSAP)

const pick = ({ x, y, rotY, scale, hue }) => ({ x, y, rotY, scale, hue })

export default function App() {
  const main = useRef()

  // Smooth scrolling (Lenis) driven by GSAP's ticker so ScrollTrigger stays in sync
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const lenis = new Lenis({ lerp: 0.09 })
    lenis.on('scroll', ScrollTrigger.update)
    const raf = (time) => lenis.raf(time * 1000)
    gsap.ticker.add(raf)
    gsap.ticker.lagSmoothing(0)
    window.__lenis = lenis
    return () => {
      gsap.ticker.remove(raf)
      lenis.destroy()
      window.__lenis = undefined
    }
  }, [])

  useEffect(() => {
    const onMove = (e) => {
      rig.pointerX = (e.clientX / window.innerWidth) * 2 - 1
      rig.pointerY = (e.clientY / window.innerHeight) * 2 - 1
      // hovering a project: Gojo turns to it and his technique reaches toward it
      const card = e.target.closest?.('.project')
      rig.focus.active = !!card
      if (card) {
        const r = card.getBoundingClientRect()
        rig.focus.x = ((r.left + r.width / 2) / window.innerWidth) * 2 - 1
        rig.focus.y = -((r.top + Math.min(r.height, window.innerHeight) / 2) / window.innerHeight) * 2 + 1
      }
    }
    window.addEventListener('pointermove', onMove)
    return () => window.removeEventListener('pointermove', onMove)
  }, [])

  // Scroll choreography. Each element with data-stop="<id>" is a stop in STOPS.
  //  • continuous: while a stop scrolls in, Gojo flies from the previous stop's
  //    position/scale/turn to this one (scrubbed, so it follows the scrollbar)
  //  • discrete: when a stop reaches the middle of the screen it becomes active,
  //    which picks Gojo's pose (with a burst) and his energy technique
  useGSAP(
    () => {
      const els = gsap.utils.toArray('[data-stop]')
      els.forEach((el) => {
        const i = STOPS.findIndex((s) => s.id === el.dataset.stop)
        if (i < 0) return console.warn('[stops] no STOPS entry for', el.dataset.stop)
        // reduced motion: no flight, Scene.jsx fades him over to the next place
        if (i > 0 && !rig.reducedMotion) {
          gsap.fromTo(rig, pick(STOPS[i - 1]), {
            ...pick(STOPS[i]),
            ease: 'power1.inOut',
            immediateRender: false,
            scrollTrigger: { trigger: el, start: 'top bottom', end: 'top 25%', scrub: 1 },
          })
        }
        ScrollTrigger.create({
          trigger: el,
          start: 'top 55%',
          end: 'bottom 55%',
          onToggle: (self) => {
            if (self.isActive) setStop(i)
          },
        })
      })

      // opening or filtering projects changes the page height: re-measure the stops
      let t
      const ro = new ResizeObserver(() => {
        clearTimeout(t)
        t = setTimeout(() => ScrollTrigger.refresh(), 150)
      })
      ro.observe(main.current)
      return () => (clearTimeout(t), ro.disconnect())
    },
    { scope: main },
  )

  return (
    <ClickSpark sparkColor={['#a5b4fc', '#7dd3fc', '#c4b5fd']} sparkCount={10} sparkRadius={28} shape="streak" glow={0.6}>
      <Loader />
      <GalaxyBg />
      <Suspense fallback={null}>
        <Scene />
      </Suspense>
      <Nav />
      <main ref={main}>
        <Hero />
        <About />
        <Skills />
        <Experience />
        <Projects />
        <AiWork />
        <Contact />
      </main>
    </ClickSpark>
  )
}

// Background galaxy: its hue follows the active stop; it speeds up during Domain Expansion.
// Rendered at half resolution: full-res it was the main cause of scroll lag.
function GalaxyBg() {
  const s = STOPS[useStop()]
  const domain = s.action === 'domain'
  return (
    <div className="galaxy-bg" aria-hidden="true">
      <Galaxy
        hueShift={200 + s.hue * 120}
        saturation={0.55}
        density={0.9}
        glowIntensity={domain ? 0.6 : 0.3}
        starSpeed={domain ? 1.6 : 0.4}
        speed={domain ? 1.8 : 0.8}
        twinkleIntensity={0.4}
        rotationSpeed={0.05}
        repulsionStrength={1.5}
        transparent
        dpr={0.35}
        layers={2}
        maxFps={30}
        mouseInteraction={false}
        disableAnimation={rig.reducedMotion}
      />
    </div>
  )
}
