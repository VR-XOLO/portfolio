import { Suspense, useEffect, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Float, Trail } from '@react-three/drei'
import * as THREE from 'three'
import { rig } from './rig'
import Gojo from './Gojo'

const damp = THREE.MathUtils.damp

// Moves Gojo toward the values ScrollTrigger writes into `rig` (the "travels
// through sections" effect), leans into the motion, and adapts to screen size.
function GojoRig() {
  const group = useRef()
  const lean = useRef()
  const prevX = useRef(rig.x)
  const { viewport } = useThree()

  useFrame((_, dt) => {
    const g = group.current
    const mobile = viewport.aspect < 0.9
    // stops are designed for a 16:9 screen; squeeze x on narrower screens
    const xf = mobile ? 0.12 : THREE.MathUtils.clamp(viewport.width / 10.4, 0.55, 1.25)
    const sf = mobile ? 0.62 : THREE.MathUtils.clamp(viewport.width / 10.4, 0.8, 1.1)
    const tx = rig.x * xf
    const ty = mobile ? Math.max(rig.y, -1.75) * 0.6 + 0.9 : rig.y

    g.position.x = damp(g.position.x, tx, 3.5, dt)
    g.position.y = damp(g.position.y, ty, 3.5, dt)
    // turn toward a hovered card, otherwise follow the mouse a little
    const toCard = (rig.focusAmt ?? 0) * Math.atan2(rig.focusWorldX - g.position.x, 6) * 0.9
    g.rotation.y = damp(g.rotation.y, rig.rotY + rig.pointerX * 0.18 + toCard, 3.5, dt)
    g.scale.setScalar(damp(g.scale.x, rig.scale * sf, 3.5, dt))

    // lean into horizontal motion, like flying between sections
    const vx = (g.position.x - prevX.current) / Math.max(dt, 1e-3)
    prevX.current = g.position.x
    lean.current.rotation.z = damp(lean.current.rotation.z, THREE.MathUtils.clamp(-vx * 0.06, -0.35, 0.35), 6, dt)
    lean.current.rotation.x = damp(lean.current.rotation.x, rig.pointerY * 0.06, 3, dt)
  })

  return (
    <group ref={group}>
      <FlightTrails />
      <group ref={lean}>
        <Float speed={1.6} rotationIntensity={0.08} floatIntensity={0.35} floatingRange={[-0.04, 0.06]}>
          <Gojo />
        </Float>
      </group>
    </group>
  )
}

// Two energy ribbons that stream behind Gojo while he flies between sections.
// When he's standing still the trail collapses to nothing.
const trailFade = (t) => t * t
function FlightTrails() {
  return (
    <>
      <Trail width={1.6} length={5} color="#7dd3fc" attenuation={trailFade} decay={1.5}>
        <mesh position={[0.28, 1.2, -0.15]} visible={false}>
          <boxGeometry args={[0.01, 0.01, 0.01]} />
        </mesh>
      </Trail>
      <Trail width={1.6} length={5} color="#a78bfa" attenuation={trailFade} decay={1.5}>
        <mesh position={[-0.28, 0.9, -0.15]} visible={false}>
          <boxGeometry args={[0.01, 0.01, 0.01]} />
        </mesh>
      </Trail>
    </>
  )
}

// Gojo lives on a canvas that lets clicks pass through to the page, so we pick
// him ourselves: raycast on click (and, throttled, on hover for the cursor).
const NOT_GOJO = 'a, button, input, textarea, select, [role="tab"], .panel, .magic-bento__card, .nav, .loader'
function isPoseMesh(o) {
  let pose = false
  for (let n = o; n && n !== rig.gojo; n = n.parent) {
    if (!n.visible) return false
    if (n.userData?.pose) pose = true
  }
  return pose && o.isMesh
}
function GojoPicker() {
  const { camera } = useThree()
  useEffect(() => {
    const ray = new THREE.Raycaster()
    const ndc = new THREE.Vector2()
    const hit = (e) => {
      if (!rig.gojo?.visible || e.target.closest?.(NOT_GOJO)) return false
      ndc.set((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1)
      ray.setFromCamera(ndc, camera)
      return ray.intersectObject(rig.gojo, true).some((i) => isPoseMesh(i.object))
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

// Rim light that takes the section's accent colour
function HueLight() {
  const l = useRef()
  useFrame(() => l.current.color.setHSL(rig.hue % 1, 0.85, 0.6))
  return <pointLight ref={l} position={[-3, 3, -2.5]} intensity={60} distance={14} />
}

// Resolution for the 3D canvas: sharp on laptops/phones, but never more than
// ~1920 device pixels wide (a 1920px screen at 125% was rendering 2400×1350).
const CANVAS_DPR = Math.max(0.9, Math.min(window.devicePixelRatio || 1, 1.5, 1920 / window.innerWidth))

export default function Scene() {
  return (
    <div className="canvas-wrap">
      <Canvas camera={{ position: [0, 0, 8], fov: 40 }} dpr={CANVAS_DPR} gl={{ antialias: true, alpha: true }}>
        <hemisphereLight args={['#c9d6ff', '#1b1533', 1.4]} />
        <directionalLight position={[2.5, 4, 5]} intensity={2.6} color="#fff4ea" />
        <directionalLight position={[-4, 2, -3]} intensity={1.6} color="#7c8cff" />
        <HueLight />
        <Suspense fallback={null}>
          <GojoRig />
        </Suspense>
        <GojoPicker />
      </Canvas>
    </div>
  )
}
