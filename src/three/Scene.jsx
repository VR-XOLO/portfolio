import { Suspense, useEffect, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Environment, Lightformer, Trail } from '@react-three/drei'
import * as THREE from 'three'
import { STOPS } from '../config'
import { rig } from './rig'
import Gojo from './Gojo'

const { damp, clamp } = THREE.MathUtils

// Gojo stays hidden until his shaders are compiled, but never waits longer than
// this (ms): on some devices the browser never reports that they are done.
const MAX_COMPILE = 2500

// Moves Gojo toward the values ScrollTrigger writes into `rig`, leans slightly
// into the motion, and adapts his position to the screen size.
function GojoRig() {
  const group = useRef()
  const lean = useRef()
  const s = useRef({ x: rig.x, y: rig.y, prev: rig.x, vx: 0, intro: 0, w: rig.x * 0.55, walkX: rig.x * 0.55 })
  const { viewport, gl, scene, camera } = useThree()

  // While the intro still covers the page: compile his shaders in the background,
  // then draw him for a few frames so textures and shadows are on the GPU too.
  // He has to be visible for this, as his lights are part of every shader.
  const warm = useRef(0)
  // opacity of the canvas: without the intro he fades in, and with reduced
  // motion he fades between places instead of travelling
  const fade = useRef(rig.reducedMotion || rig.introSkipped ? 0 : 1)
  useEffect(() => {
    let alive = true
    const g = group.current
    const was = g.visible
    g.visible = true
    const compiled = gl.compileAsync(scene, camera)
    g.visible = was
    const show = () => {
      clearTimeout(timer)
      if (alive && !rig.ready && !warm.current) warm.current = 3
    }
    const timer = setTimeout(show, MAX_COMPILE)
    compiled.then(show, show)
    return () => { alive = false; clearTimeout(timer) }
  }, [gl, scene, camera])

  useFrame(({ clock }, delta) => {
    const dt = Math.min(delta, 0.05)
    const g = group.current
    const m = s.current
    const on = rig.loaderDone && rig.ready
    const f = Math.min(1, Math.max(0, fade.current + (on && rig.shown === rig.stop ? dt : -dt) / 0.16))
    if (f !== fade.current || gl.domElement.style.opacity === '') gl.domElement.style.opacity = fade.current = f
    let snap = false
    if (f === 0 && rig.shown !== rig.stop) {
      rig.shown = rig.stop
      const { x, y, rotY, scale, hue } = STOPS[rig.stop]
      Object.assign(rig, { x, y, rotY, scale, hue })
      snap = true
    }
    const ease = (from, to, speed) => (snap || (rig.reducedMotion && !on) ? to : damp(from, to, speed, dt))
    const at = rig.goal ?? rig
    const mobile = viewport.aspect < 0.9
    // stops are designed for a 16:9 screen; squeeze x on narrower screens
    const xf = mobile ? 0.12 : clamp(viewport.width / 10.4, 0.55, 1.25)
    const sf = mobile ? 0.62 : clamp(viewport.width / 10.4, 0.8, 1.1)
    const tx = at.x * xf
    const ty = mobile ? Math.max(at.y, -1.75) * 0.6 + 0.9 + clamp((at.scale - 1.85) / 0.45, 0, 1) * 0.4 : at.y

    // two damped steps in a row: starts and stops are both soft
    m.x = ease(m.x, tx, 7)
    m.y = ease(m.y, ty, 7)
    // entrance: he rises into place and out of the dark once the intro has cleared
    if (on) m.intro = rig.reducedMotion ? 1 : damp(m.intro, 1, 2.2, dt)
    const hover = rig.reducedMotion ? 0 : Math.sin(clock.elapsedTime * 0.9) * 0.014
    g.visible = on || warm.current > 0
    if (warm.current > 0 && --warm.current === 0) rig.ready = true
    g.position.x = ease(g.position.x, m.x, 7)
    g.position.y = ease(g.position.y, m.y, 7)
    const toCard = (rig.focusAmt ?? 0) * Math.atan2((rig.focusWorldX ?? 0) - g.position.x, 6) * 0.35
    g.rotation.y = ease(g.rotation.y, at.rotY + rig.pointerX * 0.06 + toCard, 3.5)
    g.scale.setScalar(ease(g.scale.x, (mobile ? Math.min(at.scale, 1.75) : at.scale) * sf, 4))

    // his stride follows the choreography, so narrow phone screens get steps too
    m.w = damp(m.w, at.x * Math.max(xf, 0.55), 7, dt)
    const w = damp(m.walkX, m.w, 7, dt)
    rig.speed = rig.loaderDone ? (w - m.walkX) / Math.max(dt, 1e-3) / g.scale.x : 0
    m.walkX = w

    const vx = (g.position.x - m.prev) / Math.max(dt, 1e-3)
    m.prev = g.position.x
    m.vx = damp(m.vx, clamp(vx, -5, 5), 4, dt)
    lean.current.rotation.z = -m.vx * 0.022
    lean.current.position.y = hover - (1 - m.intro) * 0.35
  })

  return (
    <group ref={group} position={[rig.x, rig.y, 0]} scale={rig.scale}>
      <FlightTrails />
      <group ref={lean}>
        <Gojo />
      </group>
    </group>
  )
}

// Two ribbons of energy that stream behind him while he flies between sections.
// A resting trail collapses into a visible speck, so they only show in flight.
const trailFade = (t) => t * t
const RIBBONS = [['#7dd3fc', [0.26, 1.2, -0.15]], ['#a78bfa', [-0.26, 0.85, -0.15]]]
function FlightTrails() {
  const trails = useRef([])
  const speed = useRef(0)
  const anchor = useRef()
  const now = useRef(new THREE.Vector3())
  const prev = useRef(new THREE.Vector3())
  useFrame((_, dt) => {
    anchor.current.getWorldPosition(now.current)
    speed.current = damp(speed.current, now.current.distanceTo(prev.current) / Math.max(dt, 1e-3), 6, dt)
    prev.current.copy(now.current)
    trails.current.forEach((t) => t && (t.visible = rig.loaderDone && !rig.reducedMotion && speed.current > 0.6))
  })
  return (
    <>
      <group ref={anchor} />
      {RIBBONS.map(([color, position], i) => (
        <Trail key={color} ref={(t) => { trails.current[i] = t }} width={1.5} length={5} color={color} attenuation={trailFade} decay={1.5}>
          <mesh position={position} visible={false}><boxGeometry args={[0.01, 0.01, 0.01]} /></mesh>
        </Trail>
      ))}
    </>
  )
}

// Gojo lives on a canvas that lets clicks pass through to the page, so we pick
// him ourselves: raycast on click (and, throttled, on hover for the cursor).
const NOT_GOJO = 'a, button, input, textarea, select, .project, .nav, .loader'
function GojoPicker() {
  const { camera } = useThree()
  useEffect(() => {
    // a simple capsule around him is plenty, and far cheaper than 40k triangles
    const ray = new THREE.Raycaster()
    const ndc = new THREE.Vector2()
    const box = new THREE.Box3()
    const hit = (e) => {
      if (!rig.gojo || !rig.loaderDone || e.target.closest?.(NOT_GOJO)) return false
      ndc.set((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1)
      ray.setFromCamera(ndc, camera)
      box.min.set(-0.28, 0, -0.2)
      box.max.set(0.28, 1.9, 0.2)
      box.applyMatrix4(rig.gojo.matrixWorld)
      return ray.ray.intersectsBox(box)
    }
    const onClick = (e) => hit(e) && (rig.reactAt = performance.now())
    let last = 0
    const onMove = (e) => {
      const now = performance.now()
      if (now - last < 120) return
      last = now
      document.body.classList.toggle('over-gojo', hit(e))
    }
    window.addEventListener('click', onClick)
    window.addEventListener('pointermove', onMove, { passive: true })
    return () => {
      window.removeEventListener('click', onClick)
      window.removeEventListener('pointermove', onMove)
    }
  }, [camera])
  return null
}

// Studio lighting: a soft key that casts shadows, two rims that cut him out of
// the dark page, and one kicker that takes the section's colour.
function Lights() {
  const kicker = useRef()
  const key = useRef()
  const color = useRef(new THREE.Color())
  useFrame((_, dt) => {
    kicker.current.color.lerp(color.current.setHSL((rig.goal ?? rig).hue % 1, 0.8, 0.6), 1 - Math.exp(-3 * dt))
    const x = rig.gojo ? rig.gojo.matrixWorld.elements[12] : 0
    // the rig of lights travels with him, so he is lit the same everywhere
    key.current.position.set(x + 3.2, 3.6, 3.4)
    key.current.target.position.set(x, 0, 0)
    key.current.target.updateMatrixWorld()
    kicker.current.position.set(x - 2.2, 1.6, -1.8)
  })
  return (
    <>
      <directionalLight
        ref={key}
        intensity={2.9}
        color="#fff1e4"
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-bias={-0.0004}
        shadow-normalBias={0.012}
        shadow-radius={5}
        shadow-camera-left={-2.6}
        shadow-camera-right={2.6}
        shadow-camera-top={2.6}
        shadow-camera-bottom={-3.2}
        shadow-camera-near={0.5}
        shadow-camera-far={12}
      />
      <directionalLight position={[-3.5, 2.5, -4]} intensity={6} color="#a9c1ff" />
      <directionalLight position={[4, 2, -3.5]} intensity={4.5} color="#dfe6ff" />
      <pointLight ref={kicker} intensity={14} distance={7} decay={1.8} />
      <Environment resolution={128} frames={1} environmentIntensity={0.8}>
        <Lightformer form="rect" intensity={2.2} color="#fff4ea" position={[3, 3, 4]} scale={[4, 3, 1]} />
        <Lightformer form="rect" intensity={1.1} color="#8fa6e0" position={[-5, 1, 1]} scale={[2, 6, 1]} />
        <Lightformer form="rect" intensity={2.4} color="#c4d2ff" position={[4, 1, -4]} scale={[1, 7, 1]} />
        <Lightformer form="rect" intensity={0.5} color="#5a6280" position={[0, -4, 0]} rotation-x={Math.PI / 2} scale={[8, 8, 1]} />
      </Environment>
    </>
  )
}

// Sharp on laptops/phones, but capped so large high-density screens stay smooth.
const CANVAS_DPR = Math.max(1, Math.min(Math.max(window.devicePixelRatio || 1, 1.25), 2, 2400 / window.innerWidth))

export default function Scene() {
  return (
    <div className="canvas-wrap">
      <Canvas shadows={{ type: THREE.PCFShadowMap }} camera={{ position: [0, 0, 8], fov: 40 }} dpr={CANVAS_DPR} gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}>
        <Lights />
        <Suspense fallback={null}>
          <GojoRig />
        </Suspense>
        <GojoPicker />
      </Canvas>
    </div>
  )
}
