import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Edges } from '@react-three/drei'
import * as THREE from 'three'
import { rig, sectionClip } from './rig'

// An original, blocky "anime sorcerer" built only from boxes (Minecraft-style),
// with a cel-shaded look: toon material + black outlines.

const COLORS = {
  skin: '#f6d7c3',
  hair: '#eef2ff',
  coat: '#141a2e',
  coatLight: '#1f2847',
  pants: '#0d1120',
  shoe: '#05070d',
}

function Block({ size, position, color, rotation, emissive, emissiveIntensity = 0, outline = true }) {
  return (
    <mesh position={position} rotation={rotation} castShadow>
      <boxGeometry args={size} />
      <meshToonMaterial color={color} emissive={emissive || '#000'} emissiveIntensity={emissiveIntensity} />
      {outline && <Edges color="#05060a" lineWidth={1.5} threshold={15} />}
    </mesh>
  )
}

// Spiky hair tufts: [x, y, z, rotX, rotZ, height]
const HAIR = [
  [0, 0.52, 0, 0, 0, 0.5],
  [-0.28, 0.48, 0.1, 0.2, 0.45, 0.42],
  [0.28, 0.48, 0.1, 0.2, -0.45, 0.42],
  [-0.22, 0.5, -0.22, -0.35, 0.3, 0.45],
  [0.22, 0.5, -0.22, -0.35, -0.3, 0.45],
  [0, 0.5, -0.3, -0.55, 0, 0.42],
  [0, 0.45, 0.3, 0.55, 0, 0.32],
  [-0.38, 0.3, 0, 0, 0.9, 0.32],
  [0.38, 0.3, 0, 0, -0.9, 0.32],
]

// Hand-made "animation clips" for the built-in hero, picked per section by
// KEYFRAMES[i].clip in config.js (the same names a Blender model would use).
// Each returns target values; the hero blends smoothly between them.
// Arm angles: x < 0 swings the arm forward, z swings it sideways.
const POSES = {
  Idle: (t) => ({
    lx: Math.sin(t * 1.1) * 0.12, lz: 0.25 + Math.sin(t * 1.4) * 0.08,
    rx: -Math.sin(t * 1.1) * 0.12, rz: -0.25 - Math.sin(t * 1.4) * 0.08,
    orbZ: 0, orbScale: 1, orbSpeed: 1.2,
  }),
  // Right arm points forward, toward the section text
  Point: (t) => ({
    lx: Math.sin(t * 1.1) * 0.1, lz: 0.2,
    rx: -1.45 + Math.sin(t * 2) * 0.05, rz: 0.25,
    orbZ: 0, orbScale: 1, orbSpeed: 1.6,
  }),
  // Both hands forward, orbs gather and spin fast between them
  Cast: (t) => ({
    lx: -1.35 + Math.sin(t * 9) * 0.03, lz: 0.3,
    rx: -1.35 - Math.sin(t * 9) * 0.03, rz: -0.3,
    orbZ: 0.9, orbScale: 0.35, orbSpeed: 6,
  }),
  // Right arm up, waving
  Wave: (t) => ({
    lx: Math.sin(t * 1.1) * 0.1, lz: 0.25,
    rx: 0, rz: 2.5 + Math.sin(t * 7) * 0.3,
    orbZ: 0, orbScale: 1.1, orbSpeed: 2,
  }),
}

export default function VoxelHero() {
  const armL = useRef()
  const armR = useRef()
  const legL = useRef()
  const legR = useRef()
  const head = useRef()
  const orbs = useRef()
  const visorMat = useRef()
  const orbMats = useRef([])
  const color = new THREE.Color()
  // Current (blended) pose values; damped toward the active clip's targets each frame
  const pose = useRef({ lx: 0, lz: 0.25, rx: 0, rz: -0.25, orbZ: 0, orbScale: 1, orbSpeed: 1.2 })
  const orbAngle = useRef(0)

  useFrame((state, dt) => {
    const t = state.clock.elapsedTime
    const target = POSES[sectionClip('Idle')] ?? POSES.Idle
    const goal = target(t)
    const c = pose.current
    for (const k in goal) c[k] = THREE.MathUtils.damp(c[k], goal[k], 6, dt)

    armL.current.rotation.set(c.lx, 0, c.lz)
    armR.current.rotation.set(c.rx, 0, c.rz)
    legL.current.rotation.x = Math.sin(t * 1.2) * 0.1
    legR.current.rotation.x = -Math.sin(t * 1.2) * 0.1

    // Head follows the mouse a little
    head.current.rotation.y = THREE.MathUtils.lerp(head.current.rotation.y, rig.pointerX * 0.5, 0.08)
    head.current.rotation.x = THREE.MathUtils.lerp(head.current.rotation.x, -rig.pointerY * 0.3, 0.08)

    // Energy orbs orbit the body (or gather between the hands when casting)
    orbAngle.current += dt * c.orbSpeed
    orbs.current.rotation.y = orbAngle.current
    orbs.current.rotation.z = Math.sin(t * 0.5) * 0.3
    orbs.current.position.z = c.orbZ
    orbs.current.scale.setScalar(c.orbScale)
    color.setHSL(rig.hue % 1, 0.95, 0.5)
    visorMat.current.emissive.copy(color)
    orbMats.current.forEach((m, i) => {
      if (!m) return
      m.color.setHSL((rig.hue + i * 0.12) % 1, 0.95, 0.5)
      m.emissive.copy(m.color)
    })
  })

  return (
    <group position={[0, -0.2, 0]}>
      {/* Head */}
      <group ref={head} position={[0, 1.15, 0]}>
        <Block size={[0.8, 0.8, 0.8]} position={[0, 0, 0]} color={COLORS.skin} />
        {/* Glowing visor */}
        <mesh position={[0, 0.06, 0.41]}>
          <boxGeometry args={[0.84, 0.2, 0.04]} />
          <meshToonMaterial ref={visorMat} color="#0b1020" emissive="#38bdf8" emissiveIntensity={1} />
          <Edges color="#05060a" />
        </mesh>
        {/* Mouth */}
        <Block size={[0.18, 0.04, 0.02]} position={[0, -0.22, 0.41]} color="#9a5a4a" outline={false} />
        {/* Hair */}
        <Block size={[0.86, 0.2, 0.86]} position={[0, 0.42, 0]} color={COLORS.hair} />
        {HAIR.map(([x, y, z, rx, rz, h], i) => (
          <Block key={i} size={[0.26, h, 0.26]} position={[x, y + h / 2 - 0.05, z]} rotation={[rx, 0, rz]} color={COLORS.hair} />
        ))}
      </group>

      {/* Body / coat */}
      <Block size={[0.9, 1.1, 0.5]} position={[0, 0.15, 0]} color={COLORS.coat} />
      {/* High collar */}
      <Block size={[0.7, 0.28, 0.56]} position={[0, 0.78, 0]} color={COLORS.coatLight} />
      {/* Zip line */}
      <Block size={[0.04, 1.0, 0.02]} position={[0, 0.15, 0.26]} color="#3b4a7a" outline={false} />

      {/* Arms (pivot at the shoulder) */}
      <group ref={armL} position={[-0.6, 0.62, 0]}>
        <Block size={[0.3, 1.0, 0.32]} position={[0, -0.45, 0]} color={COLORS.coat} />
        <Block size={[0.26, 0.2, 0.28]} position={[0, -1.02, 0]} color={COLORS.skin} />
      </group>
      <group ref={armR} position={[0.6, 0.62, 0]}>
        <Block size={[0.3, 1.0, 0.32]} position={[0, -0.45, 0]} color={COLORS.coat} />
        <Block size={[0.26, 0.2, 0.28]} position={[0, -1.02, 0]} color={COLORS.skin} />
      </group>

      {/* Legs (pivot at the hip) */}
      <group ref={legL} position={[-0.22, -0.4, 0]}>
        <Block size={[0.36, 1.0, 0.38]} position={[0, -0.5, 0]} color={COLORS.pants} />
        <Block size={[0.38, 0.16, 0.48]} position={[0, -1.06, 0.05]} color={COLORS.shoe} />
      </group>
      <group ref={legR} position={[0.22, -0.4, 0]}>
        <Block size={[0.36, 1.0, 0.38]} position={[0, -0.5, 0]} color={COLORS.pants} />
        <Block size={[0.38, 0.16, 0.48]} position={[0, -1.06, 0.05]} color={COLORS.shoe} />
      </group>

      {/* Orbiting energy orbs */}
      <group ref={orbs} position={[0, 0.3, 0]}>
        {[0, 1, 2].map((i) => {
          const a = (i / 3) * Math.PI * 2
          return (
            <mesh key={i} position={[Math.cos(a) * 1.2, Math.sin(a * 2) * 0.3, Math.sin(a) * 1.2]}>
              <icosahedronGeometry args={[0.12, 1]} />
              <meshStandardMaterial ref={(m) => (orbMats.current[i] = m)} emissiveIntensity={1.4} />
            </mesh>
          )
        })}
      </group>
    </group>
  )
}
