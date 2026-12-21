import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Sparkles } from '@react-three/drei'
import * as THREE from 'three'
import { rig, currentStop } from './rig'

// Energy effects ("techniques"). Every effect is always mounted; each frame it
// fades its own intensity toward 1 when the current stop asks for it, else 0,
// so switching sections blends one technique out and the next one in.
// All positions are in the model's local space (feet = origin, ~1.9 tall), so
// effects follow Gojo's position, scale and mirroring automatically.

const damp = THREE.MathUtils.damp
const color = new THREE.Color()

let glowTexture
function getGlowTexture() {
  if (glowTexture) return glowTexture
  const c = document.createElement('canvas')
  c.width = c.height = 128
  const g = c.getContext('2d')
  const grd = g.createRadialGradient(64, 64, 0, 64, 64, 64)
  grd.addColorStop(0, 'rgba(255,255,255,1)')
  grd.addColorStop(0.2, 'rgba(255,255,255,0.75)')
  grd.addColorStop(0.5, 'rgba(255,255,255,0.18)')
  grd.addColorStop(1, 'rgba(255,255,255,0)')
  g.fillStyle = grd
  g.fillRect(0, 0, 128, 128)
  glowTexture = new THREE.CanvasTexture(c)
  return glowTexture
}

const additive = { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }

// Soft additive glow that always faces the camera
function Glow({ size = 1, color = '#4f8cff', opacity = 1, innerRef, ...props }) {
  const map = useMemo(getGlowTexture, [])
  return (
    <sprite ref={innerRef} scale={size} {...props}>
      <spriteMaterial map={map} color={color} opacity={opacity} {...additive} />
    </sprite>
  )
}

// Shared intensity logic: returns a ref whose .current is 0..1
function useIntensity(action, speed = 5) {
  const k = useRef(0)
  useFrame((_, dt) => {
    const on = currentStop().action === action && !rig.bursting
    k.current = damp(k.current, on ? 1 : 0, speed, dt)
  })
  return k
}

function Orb({ coreColor, glowColor, size = 0.08, glow = 0.7, innerRef, glowRef }) {
  return (
    <group ref={innerRef}>
      <mesh>
        <sphereGeometry args={[size, 24, 24]} />
        <meshBasicMaterial color={coreColor} toneMapped={false} />
      </mesh>
      <Glow innerRef={glowRef} size={glow} color={glowColor} />
    </group>
  )
}

// ── aura: idle cursed energy around the body + a glint at the raised hand
export function Aura({ hand }) {
  const g = useRef()
  const k = useIntensity('aura')
  useFrame((s) => {
    g.current.scale.setScalar(Math.max(k.current, 0.0001))
    g.current.visible = k.current > 0.01
    g.current.children[1].position.set(...hand.current)
    g.current.children[1].scale.setScalar(0.35 + Math.sin(s.clock.elapsedTime * 3) * 0.05)
  })
  return (
    <group ref={g}>
      <Sparkles count={45} scale={[1.3, 2.2, 1.1]} position={[0, 1.05, 0]} size={3} speed={0.5} color="#7aa8ff" />
      <Glow size={0.35} color="#8fb6ff" />
    </group>
  )
}

// ── red: "Reversal Red" orb pulsing at the fingertip
export function Red({ hand }) {
  const g = useRef()
  const ring = useRef()
  const glow = useRef()
  const k = useIntensity('red')
  useFrame((s) => {
    const t = s.clock.elapsedTime
    g.current.position.set(hand.current[0] + 0.12, hand.current[1], hand.current[2])
    g.current.scale.setScalar(Math.max(k.current, 0.0001) * (1 + Math.sin(t * 6) * 0.08))
    g.current.visible = k.current > 0.01
    ring.current.rotation.set(t * 2, t * 1.3, 0)
    glow.current.scale.setScalar(0.9 + Math.sin(t * 6) * 0.12)
  })
  return (
    <group ref={g}>
      <Orb coreColor="#ffd2d2" glowColor="#ff2a3d" size={0.07} glow={0.9} glowRef={glow} />
      <mesh ref={ring}>
        <torusGeometry args={[0.17, 0.006, 8, 48]} />
        <meshBasicMaterial color="#ff4757" {...additive} />
      </mesh>
      <Sparkles count={14} scale={0.5} size={2.5} speed={1.4} color="#ff6b6b" />
    </group>
  )
}

// ── blue: "Lapse Blue" — energy gathering into the open palm
export function Blue({ hand, action = 'blue' }) {
  const g = useRef()
  const swirl = useRef()
  const glow = useRef()
  const k = useIntensity(action)
  useFrame((s) => {
    const t = s.clock.elapsedTime
    g.current.position.set(hand.current[0] - 0.08, hand.current[1] + 0.08, hand.current[2])
    g.current.scale.setScalar(Math.max(k.current, 0.0001))
    g.current.visible = k.current > 0.01
    swirl.current.rotation.z = -t * 3
    swirl.current.rotation.y = t * 1.2
    glow.current.scale.setScalar(0.8 + Math.sin(t * 4) * 0.1)
  })
  return (
    <group ref={g}>
      <Orb coreColor="#d6ecff" glowColor="#2f7bff" size={0.075} glow={0.8} glowRef={glow} />
      <group ref={swirl}>
        {[0, 1, 2].map((i) => (
          <mesh key={i} rotation={[0, 0, (i / 3) * Math.PI * 2]}>
            <torusGeometry args={[0.16 + i * 0.05, 0.004, 6, 40, Math.PI * 1.2]} />
            <meshBasicMaterial color="#5fb0ff" {...additive} />
          </mesh>
        ))}
      </group>
      <Sparkles count={18} scale={0.6} size={2.5} speed={2} color="#8cc8ff" />
    </group>
  )
}

// ── infinity: barrier rings orbiting the whole body (+ blue glint in the palm)
export function InfinityFx({ hand }) {
  const g = useRef()
  const rings = useRef()
  const shell = useRef()
  const k = useIntensity('infinity')
  useFrame((s) => {
    const t = s.clock.elapsedTime
    const kk = Math.max(k.current, 0.0001)
    g.current.scale.setScalar(kk)
    g.current.visible = kk > 0.01
    rings.current.children.forEach((r, i) => {
      r.rotation.x = Math.PI / 2 + Math.sin(t * 0.4 + i) * 0.6
      r.rotation.y = t * (0.5 + i * 0.25) * (i % 2 ? -1 : 1)
    })
    shell.current.rotation.y = t * 0.15
    shell.current.rotation.x = t * 0.08
  })
  return (
    <group ref={g}>
      <group ref={rings} position={[0, 1.0, 0]}>
        {[1.05, 1.2, 1.35].map((r, i) => (
          <mesh key={r}>
            <torusGeometry args={[r, 0.007, 8, 128]} />
            <meshBasicMaterial color={['#7dd3fc', '#a5b4fc', '#c4b5fd'][i]} {...additive} opacity={0.85} />
          </mesh>
        ))}
      </group>
      <mesh ref={shell} position={[0, 1.0, 0]}>
        <icosahedronGeometry args={[1.5, 1]} />
        <meshBasicMaterial color="#6d8bff" wireframe {...additive} opacity={0.12} />
      </mesh>
      <Glow size={0.5} color="#4f8cff" position={[-0.64, 1.25, 0.2]} />
      <Sparkles count={30} scale={[2.6, 2.4, 2.6]} position={[0, 1, 0]} size={2} speed={0.3} color="#a5b4fc" />
    </group>
  )
}

// ── lightning: crackling arcs leaping off the fingertip
export function Lightning({ hand }) {
  const g = useRef()
  const lines = useRef()
  const glow = useRef()
  const k = useIntensity('lightning')
  const SEGS = 3 * 8 // 3 bolts × 8 segments
  const positions = useMemo(() => new Float32Array(SEGS * 2 * 3), [SEGS])
  const next = useRef(0)
  useFrame((s) => {
    const t = s.clock.elapsedTime
    g.current.position.set(...hand.current)
    g.current.scale.setScalar(Math.max(k.current, 0.0001))
    g.current.visible = k.current > 0.01
    glow.current.scale.setScalar(0.6 + Math.random() * 0.25)
    if (t > next.current) {
      next.current = t + 0.06 + Math.random() * 0.06
      let p = 0
      for (let b = 0; b < 3; b++) {
        let x = 0, y = 0, z = 0
        const dirY = (Math.random() - 0.5) * 0.8
        for (let i = 0; i < 8; i++) {
          const nx = x + 0.07 + Math.random() * 0.05
          const ny = y + dirY * 0.07 + (Math.random() - 0.5) * 0.09
          const nz = z + (Math.random() - 0.5) * 0.08
          positions.set([x, y, z, nx, ny, nz], p)
          p += 6
          x = nx; y = ny; z = nz
        }
      }
      lines.current.geometry.attributes.position.needsUpdate = true
    }
  })
  return (
    <group ref={g}>
      <lineSegments ref={lines}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        </bufferGeometry>
        <lineBasicMaterial color="#9fd4ff" {...additive} />
      </lineSegments>
      <Glow innerRef={glow} size={0.6} color="#5aa9ff" />
      <Sparkles count={12} scale={[0.8, 0.4, 0.4]} position={[0.3, 0, 0]} size={2} speed={3} color="#cfe8ff" />
    </group>
  )
}

// ── purple: Red + Blue spiral together and fuse into "Hollow Purple"
export function Purple({ hand }) {
  const g = useRef()
  const red = useRef()
  const blue = useRef()
  const purple = useRef()
  const purpleGlow = useRef()
  const k = useIntensity('purple')
  useFrame((s) => {
    const t = s.clock.elapsedTime
    g.current.position.set(hand.current[0] + 0.35, hand.current[1] + 0.05, hand.current[2])
    g.current.scale.setScalar(Math.max(k.current, 0.0001))
    g.current.visible = k.current > 0.01
    const cycle = 3.4
    const p = (t % cycle) / cycle
    const merge = THREE.MathUtils.smoothstep(p, 0, 0.55) // 0 → 1 as they spiral in
    const radius = 0.55 * (1 - merge)
    const a = t * (3 + merge * 8)
    red.current.position.set(Math.cos(a) * radius, Math.sin(a) * radius * 0.6, Math.sin(a) * radius * 0.4)
    blue.current.position.set(-Math.cos(a) * radius, -Math.sin(a) * radius * 0.6, -Math.sin(a) * radius * 0.4)
    const fuse = THREE.MathUtils.smoothstep(p, 0.5, 0.65) * (1 - THREE.MathUtils.smoothstep(p, 0.9, 1))
    red.current.scale.setScalar(Math.max(1 - fuse, 0.0001))
    blue.current.scale.setScalar(Math.max(1 - fuse, 0.0001))
    purple.current.scale.setScalar(Math.max(fuse * (1 + Math.sin(t * 10) * 0.05), 0.0001))
    purpleGlow.current.material.opacity = fuse
  })
  return (
    <group ref={g}>
      <Orb innerRef={red} coreColor="#ffe0e0" glowColor="#ff2a3d" size={0.06} glow={0.6} />
      <Orb innerRef={blue} coreColor="#e0f0ff" glowColor="#2f7bff" size={0.06} glow={0.6} />
      <group ref={purple}>
        <mesh>
          <sphereGeometry args={[0.2, 32, 32]} />
          <meshBasicMaterial color="#f3e8ff" toneMapped={false} />
        </mesh>
        <Glow size={1.4} color="#9d4dff" />
      </group>
      <Glow innerRef={purpleGlow} size={3} color="#7c3aed" opacity={0} />
    </group>
  )
}

// ── domain: "Domain Expansion" — a black sun with a burning rim behind Gojo
export function Domain() {
  const g = useRef()
  const rim = useRef()
  const outer = useRef()
  const k = useIntensity('domain', 2.5)
  useFrame((s) => {
    const t = s.clock.elapsedTime
    const kk = Math.max(k.current, 0.0001)
    g.current.scale.setScalar(THREE.MathUtils.lerp(0.15, 0.78, kk))
    g.current.visible = kk > 0.01
    g.current.children.forEach((c) => c.material && (c.material.opacity = kk * (c.userData.o ?? 1)))
    rim.current.rotation.z = t * 0.2
    outer.current.rotation.z = -t * 0.1
    color.setHSL(rig.hue % 1, 0.9, 0.6)
    rim.current.material.color.copy(color)
  })
  return (
    <group ref={g} position={[0, 1.25, -1.4]}>
      <mesh renderOrder={-2}>
        <circleGeometry args={[1.5, 96]} />
        <meshBasicMaterial color="#02010a" transparent depthWrite={false} />
      </mesh>
      <mesh ref={rim} renderOrder={-1} userData={{ o: 1 }}>
        <ringGeometry args={[1.5, 1.58, 128]} />
        <meshBasicMaterial {...additive} />
      </mesh>
      <mesh ref={outer} userData={{ o: 0.5 }}>
        <ringGeometry args={[2.1, 2.12, 6]} />
        <meshBasicMaterial color="#c4b5fd" {...additive} />
      </mesh>
      <Glow size={6} color="#6d28d9" opacity={0.6} position={[0, 0, -0.05]} renderOrder={-3} />
      <Sparkles count={80} scale={[6, 4, 1]} size={2.5} speed={0.6} color="#c4b5fd" />
    </group>
  )
}

// ── sparks: friendly goodbye — energy fireflies + glow at the waving hand
export function SparksFx({ hand }) {
  const g = useRef()
  const glow = useRef()
  const k = useIntensity('sparks')
  useFrame((s) => {
    g.current.scale.setScalar(Math.max(k.current, 0.0001))
    g.current.visible = k.current > 0.01
    glow.current.position.set(...hand.current)
    glow.current.scale.setScalar(0.5 + Math.sin(s.clock.elapsedTime * 5) * 0.08)
  })
  return (
    <group ref={g}>
      <Sparkles count={70} scale={[2.4, 2.8, 1.6]} position={[0, 1.3, 0]} size={3} speed={0.8} color="#c7d2fe" />
      <Glow innerRef={glow} size={0.5} color="#8b9dff" />
    </group>
  )
}

// ── burst: the "teleport" flash that hides a pose swap
export function Burst({ state }) {
  const flash = useRef()
  const ring = useRef()
  const ring2 = useRef()
  useFrame(() => {
    const t = state.current.t // 0..1 while bursting, >1 when idle
    const on = t <= 1
    flash.current.visible = ring.current.visible = ring2.current.visible = on
    if (!on) return
    color.setHSL(rig.hue % 1, 0.85, 0.65)
    const flashA = Math.sin(Math.min(t / 0.45, 1) * Math.PI) * (state.current.light ? 0.55 : 1)
    flash.current.scale.setScalar(0.5 + flashA * 3.2)
    flash.current.material.opacity = flashA
    flash.current.material.color.copy(color)
    ring.current.scale.setScalar(0.2 + t * 3.5)
    ring.current.material.opacity = 1 - t
    ring.current.material.color.copy(color)
    ring2.current.scale.setScalar(0.1 + Math.max(t - 0.15, 0) * 4.5)
    ring2.current.material.opacity = Math.max(0, 0.7 - t)
  })
  const map = useMemo(getGlowTexture, [])
  return (
    <group position={[0, 1.05, 0.3]}>
      <sprite ref={flash}>
        <spriteMaterial map={map} {...additive} />
      </sprite>
      <mesh ref={ring}>
        <ringGeometry args={[0.95, 1, 96]} />
        <meshBasicMaterial {...additive} side={THREE.DoubleSide} />
      </mesh>
      <mesh ref={ring2}>
        <ringGeometry args={[0.97, 1, 6]} />
        <meshBasicMaterial color="#ffffff" {...additive} side={THREE.DoubleSide} />
      </mesh>
    </group>
  )
}
