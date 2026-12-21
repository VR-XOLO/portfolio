import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import Lenis from 'lenis'
import Scene from './three/Scene'
import { rig } from './three/rig'
import { KEYFRAMES } from './config'
import { Nav, Loader, Hero, About, Skills, Projects, Contact } from './sections/Sections'

gsap.registerPlugin(ScrollTrigger, useGSAP)

export default function App() {
  const main = useRef()

  // Smooth scrolling (Lenis) driven by GSAP's ticker so ScrollTrigger stays in sync
  useEffect(() => {
    const lenis = new Lenis({ lerp: 0.09 })
    lenis.on('scroll', ScrollTrigger.update)
    const raf = (time) => lenis.raf(time * 1000)
    gsap.ticker.add(raf)
    gsap.ticker.lagSmoothing(0)
    window.__lenis = lenis
    return () => {
      gsap.ticker.remove(raf)
      lenis.destroy()
    }
  }, [])

  // Mouse position → rig (used for head-tracking + parallax)
  useEffect(() => {
    const onMove = (e) => {
      rig.pointerX = (e.clientX / window.innerWidth) * 2 - 1
      rig.pointerY = (e.clientY / window.innerHeight) * 2 - 1
    }
    window.addEventListener('pointermove', onMove)
    return () => window.removeEventListener('pointermove', onMove)
  }, [])

  // The core trick: one scrubbed timeline across the whole page.
  // Each section = one tween that moves the character to that section's keyframe.
  useGSAP(
    () => {
      const tl = gsap.timeline({
        defaults: { ease: 'power2.inOut', duration: 1 },
        scrollTrigger: {
          trigger: main.current,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 1.2,
          onUpdate: (self) => (rig.progress = self.progress),
        },
      })
      KEYFRAMES.slice(1).forEach(({ id, clip, ...k }) => { // clip is handled in the 3D loop, not tweened
        tl.to(rig, k, id)
      })

      // Background colour shifts per section
      gsap.utils.toArray('[data-bg]').forEach((el) => {
        ScrollTrigger.create({
          trigger: el,
          start: 'top 55%',
          end: 'bottom 55%',
          onToggle: (self) =>
            self.isActive && gsap.to(document.body, { '--bg': el.dataset.bg, duration: 1, ease: 'power2.out' }),
        })
      })

      // Big outlined section numbers parallax
      gsap.utils.toArray('.section-index').forEach((el) => {
        gsap.fromTo(el, { yPercent: 40 }, {
          yPercent: -40, ease: 'none',
          scrollTrigger: { trigger: el.parentElement, start: 'top bottom', end: 'bottom top', scrub: true },
        })
      })
    },
    { scope: main },
  )

  return (
    <>
      <Loader />
      <Scene />
      <Nav />
      <main ref={main}>
        <Hero />
        <About />
        <Skills />
        <Projects />
        <Contact />
      </main>
    </>
  )
}
