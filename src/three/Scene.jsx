import { Suspense, useEffect, useMemo, useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Float, Sparkles, Stars, useGLTF, useAnimations, Center } from '@react-three/drei'
import * as THREE from 'three'
import { rig, sectionClip } from './rig'
import VoxelHero from './VoxelHero'
import { MODEL_URL, MODEL_SCALE, MODEL_Y_OFFSET, MODEL_ANIMATION, MODEL_TOON } from '../config'

const damp = THREE.MathUtils.damp
const CLIP_FADE = 0.5 // seconds to blend between section animations

// Loads your Blender export, plays a different animation clip per section, and can
// convert its materials to cel-shading so it matches the anime look.
function GLBModel({ url }) {
  const root = useRef()
  const { scene, animations } = useGLTF(url)
  const { actions, names } = useAnimations(animations, root)

  // Toon-shade every mesh while keeping its colour and texture
  useMemo(() => {
    scene.traverse((o) => {
      if (!o.isMesh) return
      o.castShadow = true
      if (!MODEL_TOON || o.userData.toonified) return
      const mats = Array.isArray(o.material) ? o.material : [o.material]
      const toon = mats.map(
        (m) =>
          new THREE.MeshToonMaterial({
            color: m.color,
            map: m.map,
            emissive: m.emissive,
            emissiveMap: m.emissiveMap,
            emissiveIntensity: m.emissiveIntensity ?? 1,
            transparent: m.transparent,
            alphaTest: m.alphaTest,
            side: m.side,
          }),
      )
      o.material = Array.isArray(o.material) ? toon : toon[0]
      o.userData.toonified = true
    })
  }, [scene])

  // Each section asks for a clip (KEYFRAMES[i].clip). When the scroll enters a
  // new section, cross-fade from the current clip to that one.
  const current = useRef(null)
  const warned = useRef(new Set())

  // Turn a requested clip name into one this file actually has:
  // requested → MODEL_ANIMATION → first clip in the file
  const resolve = (wanted) => {
    if (names.includes(wanted)) return wanted
    if (wanted && !warned.current.has(wanted)) {
      warned.current.add(wanted)
      console.warn(`[model] clip "${wanted}" not found. Available clips:`, names)
    }
    return names.includes(MODEL_ANIMATION) ? MODEL_ANIMATION : names[0]
  }

  useFrame(() => {
    if (!names.length) return
    const name = resolve(sectionClip(MODEL_ANIMATION))
    if (name === current.current) return
    const prev = current.current && actions[current.current]
    const next = actions[name]
    next.reset().setEffectiveWeight(1).fadeIn(CLIP_FADE).play()
    if (prev) prev.fadeOut(CLIP_FADE)
    current.current = name
    if (import.meta.env.DEV) console.debug('[model] clip →', name)
  })

  useEffect(() => () => {
    if (current.current) actions[current.current]?.stop()
    current.current = null
  }, [actions])

  return (
    <Center position={[0, MODEL_Y_OFFSET, 0]}>
      <group ref={root} scale={MODEL_SCALE}>
        <primitive object={scene} />
      </group>
    </Center>
  )
}

// Moves the character toward the values GSAP writes into `rig` — this is the
// "product travelling through sections" effect from the reference site.
function CharacterRig() {
  const group = useRef()
  const tilt = useRef()

  useFrame((_, dt) => {
    const g = group.current
    g.position.x = damp(g.position.x, rig.x, 4, dt)
    g.position.y = damp(g.position.y, rig.y, 4, dt)
    g.rotation.y = damp(g.rotation.y, rig.rotY, 4, dt)
    g.rotation.x = damp(g.rotation.x, rig.rotX, 4, dt)
    const s = damp(g.scale.x, rig.scale, 4, dt)
    g.scale.setScalar(s)
    // subtle parallax from the mouse
    tilt.current.rotation.y = damp(tilt.current.rotation.y, rig.pointerX * 0.25, 3, dt)
    tilt.current.rotation.x = damp(tilt.current.rotation.x, -rig.pointerY * 0.12, 3, dt)
  })

  return (
    <group ref={group}>
      <group ref={tilt}>
        <Float speed={2} rotationIntensity={0.15} floatIntensity={0.6}>
          {MODEL_URL ? <GLBModel url={MODEL_URL} /> : <VoxelHero />}
        </Float>
        <AuraRing />
      </group>
    </group>
  )
}

// Glowing "domain" rings under the character
function AuraRing() {
  const a = useRef()
  const b = useRef()
  useFrame((state) => {
    const t = state.clock.elapsedTime
    a.current.rotation.z = t * 0.6
    b.current.rotation.z = -t * 0.4
    a.current.material.color.setHSL(rig.hue % 1, 0.9, 0.6)
    b.current.material.color.setHSL((rig.hue + 0.1) % 1, 0.9, 0.55)
    const pulse = 1 + Math.sin(t * 2) * 0.04
    a.current.scale.setScalar(pulse)
  })
  return (
    <group position={[0, -1.85, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <mesh ref={a}>
        <torusGeometry args={[1.1, 0.025, 8, 64]} />
        <meshBasicMaterial toneMapped={false} />
      </mesh>
      <mesh ref={b}>
        <ringGeometry args={[1.35, 1.38, 6]} />
        <meshBasicMaterial toneMapped={false} side={THREE.DoubleSide} transparent opacity={0.6} />
      </mesh>
    </group>
  )
}

// Rim light whose colour follows the section hue
function HueLight() {
  const l = useRef()
  useFrame(() => l.current.color.setHSL(rig.hue % 1, 0.9, 0.6))
  return <pointLight ref={l} position={[-3, 2, -2]} intensity={40} distance={12} />
}

// Camera drifts slightly forward through the page for depth
function CameraDrift() {
  useFrame((state, dt) => {
    const cam = state.camera
    cam.position.z = damp(cam.position.z, 8 - rig.progress * 1.2, 3, dt)
    cam.lookAt(0, 0, 0)
  })
  return null
}

export default function Scene() {
  return (
    <div className="canvas-wrap">
      <Canvas camera={{ position: [0, 0, 8], fov: 40 }} dpr={[1, 2]} gl={{ antialias: true }}>
        <ambientLight intensity={0.6} />
        <directionalLight position={[3, 5, 4]} intensity={2.2} />
        <HueLight />
        <Stars radius={60} depth={40} count={2500} factor={3} fade speed={0.6} />
        <Sparkles count={70} scale={[12, 8, 4]} size={2.5} speed={0.4} color="#9bdcff" />
        <Suspense fallback={null}>
          <CharacterRig />
        </Suspense>
        <CameraDrift />
      </Canvas>
    </div>
  )
}
