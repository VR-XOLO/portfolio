import { useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'motion/react'
import { PROFILE } from '../config'
import { rig } from '../three/rig'

// Timeline (ms)
const T_START = 250 // short dark beat before the orbs appear
const T_HIT = 1500 // red and blue collide
const T_FILL = 2500 // purple blast has filled the screen → reveal the site
const COLS = ['#ff3b5c', '#3b7bff', '#b44dff', '#e2b8ff', '#ffffff', '#8a2be2']
const easeIn = (p) => p * p * p

// Intro: Red rushes in from the left, Blue from the right; they smash together
// in the middle and burst into Hollow Purple (shockwaves, sparks, white flash).
// The purple blast fills the screen, then fades away to reveal the site.
export default function Loader() {
  const [done, setDone] = useState(false)
  const [hit, setHit] = useState(false)
  const canvas = useRef()
  const pct = useRef()

  useEffect(() => {
    const cv = canvas.current
    const x = cv.getContext('2d')
    let W, H, raf
    const size = () => {
      const D = Math.min(window.devicePixelRatio || 1, 2)
      W = window.innerWidth
      H = window.innerHeight
      cv.width = W * D
      cv.height = H * D
      x.setTransform(D, 0, 0, D, 0, 0)
    }
    size()
    window.addEventListener('resize', size)

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const t = setTimeout(() => setDone(true), 600)
      return () => (clearTimeout(t), window.removeEventListener('resize', size))
    }

    const parts = []
    const rings = []
    let boomed = false
    let last = 0

    const ball = (px, py, r, c1, c2, c3) => {
      const g = x.createRadialGradient(px, py, 0, px, py, r * 2.4)
      g.addColorStop(0, c3 + '88')
      g.addColorStop(1, c3 + '00')
      x.fillStyle = g
      x.beginPath()
      x.arc(px, py, r * 2.4, 0, 7)
      x.fill()
      const b = x.createRadialGradient(px - r * 0.35, py - r * 0.35, r * 0.05, px, py, r)
      b.addColorStop(0, '#ffffff')
      b.addColorStop(0.25, c1)
      b.addColorStop(0.75, c2)
      b.addColorStop(1, c3)
      x.fillStyle = b
      x.beginPath()
      x.arc(px, py, r, 0, 7)
      x.fill()
    }
    const trail = (px, py, r, dir, col, k) => {
      for (let i = 1; i <= 7; i++) {
        x.globalAlpha = 0.12 * (1 - i / 8) * k
        x.fillStyle = col
        x.beginPath()
        x.arc(px - dir * i * r * 0.38, py, r * (1 - i * 0.06), 0, 7)
        x.fill()
      }
      x.globalAlpha = 1
    }
    const boom = (cx, cy, r) => {
      boomed = true
      setHit(true)
      for (let i = 0; i < 180; i++) {
        const a = Math.random() * Math.PI * 2
        const s = Math.random() ** 0.6 * r * 0.22 + 2
        parts.push({ x: cx, y: cy, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 1, d: 0.008 + Math.random() * 0.016, sz: 1 + Math.random() * 4, c: COLS[i % COLS.length] })
      }
      rings.push({ r: r * 0.5, w: r * 0.5, a: 1, v: r * 0.28 }, { r: r * 0.3, w: r * 0.2, a: 0.8, v: r * 0.18 }, { r: r * 0.2, w: r * 0.12, a: 0.6, v: r * 0.11 })
    }

    const t0 = performance.now() + T_START
    const frame = (now) => {
      const t = now - t0
      // physics in the sample is per-frame; scale it so 120 Hz screens aren't 2× faster
      const step = last ? Math.min((now - last) / 16.67, 3) : 1
      last = now
      const cx = W / 2
      const cy = H / 2
      const r = Math.min(W, H) * 0.13
      const span = W / 2 + r * 1.2

      let shake = 0
      if (boomed) shake = Math.max(0, 1 - (t - T_HIT) / 600) * r * 0.12
      x.save()
      x.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake)
      x.fillStyle = boomed ? '#07040f' : 'rgba(7,4,15,.55)'
      x.fillRect(-40, -40, W + 80, H + 80)

      if (t < 0) {
        // dark beat
      } else if (t < T_HIT) {
        const p = easeIn(Math.min(1, t / T_HIT))
        const off = span - (span - r * 0.55) * p
        const wob = Math.sin(t / 180) * r * 0.05 * (1 - p)
        trail(cx - off, cy + wob, r, 1, '#ff3b5c', p)
        trail(cx + off, cy - wob, r, -1, '#3b7bff', p)
        ball(cx - off, cy + wob, r, '#ff8a9a', '#ff2d4f', '#a0001f')
        ball(cx + off, cy - wob, r, '#8fb4ff', '#2d6bff', '#0a1f9e')
        if (pct.current) pct.current.textContent = `${Math.round(Math.min(1, t / T_HIT) * 100)}%`
      } else {
        if (!boomed) boom(cx, cy, r)
        const k = (t - T_HIT) / (T_FILL - T_HIT)
        // core flash that grows to fill the screen
        const fr = r * (1 + k * 12)
        const fa = Math.max(0, 1 - k * 0.6)
        const g = x.createRadialGradient(cx, cy, 0, cx, cy, fr)
        g.addColorStop(0, `rgba(255,255,255,${fa})`)
        g.addColorStop(0.15, `rgba(214,150,255,${fa})`)
        g.addColorStop(0.5, `rgba(155,61,255,${fa * 0.7})`)
        g.addColorStop(1, 'rgba(90,20,180,0)')
        x.fillStyle = g
        x.beginPath()
        x.arc(cx, cy, fr, 0, 7)
        x.fill()
        // shockwave rings
        for (const q of rings) {
          q.r += q.v * step
          q.v *= 0.985 ** step
          q.a *= 0.965 ** step
          q.w *= 0.97 ** step
          x.strokeStyle = `rgba(190,120,255,${q.a})`
          x.lineWidth = Math.max(1, q.w * 0.25)
          x.shadowColor = '#b44dff'
          x.shadowBlur = 30
          x.beginPath()
          x.arc(cx, cy, q.r, 0, 7)
          x.stroke()
          x.shadowBlur = 0
        }
        // sparks
        x.globalCompositeOperation = 'lighter'
        for (const s of parts) {
          if (s.life <= 0) continue
          s.x += s.vx * step
          s.y += s.vy * step
          s.vx *= 0.97 ** step
          s.vy *= 0.97 ** step
          s.life -= s.d * step
          x.globalAlpha = Math.max(0, s.life)
          x.fillStyle = s.c
          x.beginPath()
          x.arc(s.x, s.y, s.sz, 0, 7)
          x.fill()
        }
        x.globalAlpha = 1
        x.globalCompositeOperation = 'source-over'
        // white-out at the moment of impact
        if (t - T_HIT < 160) {
          x.fillStyle = `rgba(240,220,255,${0.85 * (1 - (t - T_HIT) / 160)})`
          x.fillRect(-40, -40, W + 80, H + 80)
        }
        if (t > T_FILL) setDone(true)
      }
      x.restore()
      raf = requestAnimationFrame(frame)
    }
    raf = requestAnimationFrame(frame)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', size)
    }
  }, [])

  // tell the 3D scene the stage is clear → Gojo teleports in
  useEffect(() => {
    if (done) rig.loaderDone = true
  }, [done])

  return (
    <AnimatePresence>
      {!done && (
        <motion.div
          className="loader"
          role="status"
          aria-label={`Loading ${PROFILE.name} portfolio`}
          exit={{ opacity: 0, transition: { duration: 0.8, ease: 'easeOut' } }}
        >
          <canvas ref={canvas} className="loader-canvas" aria-hidden="true" />
          <motion.div className="loader-hud" animate={{ opacity: hit ? 0 : 1 }} transition={{ duration: 0.25 }}>
            <span className="loader-name">{PROFILE.name}</span>
            <span className="loader-sub">
              <span className="t-red">Red</span> · <span className="t-blue">Blue</span> · <span className="t-purple">Hollow Purple</span>
              <span className="loader-pct" ref={pct}>0%</span>
            </span>
          </motion.div>
          <button className="loader-skip" onClick={() => setDone(true)}>
            Skip intro
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
