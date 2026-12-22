import { useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'motion/react'
import { PROFILE } from '../config'
import { rig } from '../three/rig'
import { VERTEX, FRAGMENT } from './introShader'

// Timeline (seconds)
const T_HOLD = 0.8 // the orbit waits here if the 3D scene is still loading…
const MAX_HOLD = 2.5 // …but never longer than this
const T_HIT = 2.0 // Red and Blue meet
const T_GOJO = T_HIT + 0.12 // hidden by the flash, he is put on stage
const T_END = T_HIT + 1.25 // the shock front has left the screen
const MAX_PIXELS = 1.1e6 // smoke is soft: more pixels cost a lot and show nothing

// The intro plays once per browser session, not on every refresh
const SEEN = 'intro-seen'
const seen = () => { try { return sessionStorage.getItem(SEEN) === '1' } catch { return false } }
const remember = () => { try { sessionStorage.setItem(SEEN, '1') } catch { /* storage blocked: it just plays again */ } }
rig.introSkipped = seen()

const clamp01 = (v) => Math.min(1, Math.max(0, v))
const smooth = (v) => ((v = clamp01(v)), v * v * (3 - 2 * v))

function createRenderer(canvas) {
  const gl = canvas.getContext('webgl', { antialias: false, depth: false, powerPreference: 'high-performance' })
  if (!gl) return null
  const program = gl.createProgram()
  for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]]) {
    const shader = gl.createShader(type)
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    gl.attachShader(program, shader)
  }
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    console.warn('[intro] shader failed, skipping the intro', gl.getAttachedShaders(program).map((s) => gl.getShaderInfoLog(s)).join('\n'))
    return null
  }
  gl.useProgram(program)
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  const a = gl.getAttribLocation(program, 'a')
  gl.enableVertexAttribArray(a)
  gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0)
  const at = Object.fromEntries(['uRes', 'uTime', 'uIn', 'uNear', 'uAngle', 'uSep', 'uTau', 'uFront'].map((n) => [n, gl.getUniformLocation(program, n)]))

  return {
    resize() {
      const w = window.innerWidth
      const h = window.innerHeight
      const dpr = Math.min(window.devicePixelRatio || 1, Math.sqrt(MAX_PIXELS / (w * h)))
      canvas.width = Math.round(w * dpr)
      canvas.height = Math.round(h * dpr)
      gl.viewport(0, 0, canvas.width, canvas.height)
      gl.uniform2f(at.uRes, canvas.width, canvas.height)
    },
    // t: place on the timeline. held: seconds spent waiting at T_HOLD.
    draw(t, held) {
      // An inspiral: the closer they get, the faster they turn
      const left = 1 - clamp01(t / T_HIT)
      const reach = Math.hypot(canvas.width, canvas.height) / Math.min(canvas.width, canvas.height) / 2
      const tau = t - T_HIT
      gl.uniform1f(at.uTime, t + held)
      gl.uniform1f(at.uIn, smooth(t / 0.7))
      gl.uniform1f(at.uNear, 1 - left ** 0.7)
      gl.uniform1f(at.uSep, 0.4 * left ** 0.6)
      gl.uniform1f(at.uAngle, 2.6 + 11 * (1 - left ** 0.42) + held * 2.9)
      gl.uniform1f(at.uTau, tau)
      // a blast wave: fastest at the start, slowing as it spreads
      gl.uniform1f(at.uFront, reach * 1.6 * clamp01(tau / (T_END - T_HIT)) ** 0.62)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    },
    dispose: () => gl.deleteProgram(program),
  }
}

// Intro: Red and Blue circle each other in dark smoke, spiral in and collide.
// The Hollow Purple shock front sweeps the dark away and uncovers the site.
export default function Loader() {
  const [done, setDone] = useState(rig.reducedMotion || rig.introSkipped)
  const [hit, setHit] = useState(false)
  const canvas = useRef()

  useEffect(() => {
    const cv = canvas.current
    if (!cv) return // reduced motion or already seen: no intro
    const view = createRenderer(cv)
    if (!view) {
      setDone(true)
      return
    }
    let raf
    let last
    let t = 0
    let held = 0
    const frame = (now) => {
      // a busy main thread pauses the film instead of skipping part of it
      const dt = Math.min((now - (last ?? now)) / 1000, 0.034)
      last = now
      if (t >= T_HOLD && t < T_HIT && !rig.ready && held < MAX_HOLD) held += dt
      else t += dt
      if (t >= T_HIT) setHit(true)
      if (t >= T_GOJO) rig.loaderDone = true
      view.draw(t, held)
      if (t >= T_END) setDone(true)
      else raf = requestAnimationFrame(frame)
    }
    view.resize()
    window.addEventListener('resize', view.resize)
    raf = requestAnimationFrame(frame)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', view.resize)
      view.dispose()
    }
  }, [])

  // tell the 3D scene the stage is clear → Gojo appears (also after a skip)
  useEffect(() => {
    if (!done) return
    rig.loaderDone = true
    if (!rig.reducedMotion) remember()
  }, [done])

  return (
    <AnimatePresence>
      {!done && (
        <motion.div
          className={hit ? 'loader is-open' : 'loader'}
          role="status"
          aria-label={`Loading ${PROFILE.name} portfolio`}
          exit={{ opacity: 0, transition: { duration: 0.3, ease: [0.23, 1, 0.32, 1] } }}
        >
          <canvas ref={canvas} aria-hidden="true" />
          <button className="loader-skip" onClick={() => setDone(true)} disabled={hit}>
            Skip intro
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
