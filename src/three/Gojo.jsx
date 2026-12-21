import { useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { useGLTF } from '@react-three/drei'
import * as THREE from 'three'
import { POSES, MODEL_TOON, STOPS } from '../config'
import { rig, currentStop } from './rig'
import { Aura, Red, Blue, InfinityFx, Lightning, Purple, Domain, SparksFx, Burst } from './Effects'

const POSE_NAMES = Object.keys(POSES)
Object.values(POSES).forEach((p) => useGLTF.preload(p.url))

const SWAP_AT = 0.32 // point in the burst (0..1) where the pose is swapped
const BURST_TIME = 0.75 // seconds
const FLIP_TIME = 0.9 // full spin on long flights
const HOP_TIME = 0.7 // click reaction
const LONG_FLIGHT = 4 // world units of x travel that earn a spin

const smooth = THREE.MathUtils.smoothstep
const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)
const easeOutBack = (u) => 1 + 2.2 * Math.pow(u - 1, 3) + 1.2 * Math.pow(u - 1, 2)

// Give the vertex-coloured materials a nicer look (or flat toon shading)
function prepare(scene) {
  scene.traverse((o) => {
    if (!o.isMesh || o.userData.prepared) return
    o.userData.prepared = true
    const hasColors = !!o.geometry.attributes.color
    const m = o.material
    if (MODEL_TOON) {
      o.material = new THREE.MeshToonMaterial({ color: m.color, vertexColors: hasColors })
    } else {
      m.vertexColors = hasColors
      m.envMapIntensity = 0
      m.needsUpdate = true
    }
  })
}

const tmp = new THREE.Vector3()
const dir = new THREE.Vector3()

// Gojo: three static pose models; only one is visible at a time.
//  • entrance: hidden until the loader closes, then teleports in with a burst
//  • pose change: shrink into a flash, swap pose at the peak, spring back
//  • same pose, new section: a lighter "arrival" flash
//  • long flight across the screen: a full spin
//  • click: hop + spin + flash
//  • hovered card: the technique on his hand reaches toward it
export default function Gojo() {
  const gltfs = POSE_NAMES.map((n) => useGLTF(POSES[n].url)) // eslint-disable-line react-hooks/rules-of-hooks
  useMemo(() => gltfs.forEach((g) => prepare(g.scene)), [gltfs])
  const { camera } = useThree()

  const poseGroup = useRef() // mirrored via scale.x
  const punch = useRef() // burst scale punch, spins, hop
  const shown = useRef({ pose: currentStop().pose, mirror: currentStop().mirror })
  const burst = useRef({ t: 2, swapped: true, light: false })
  const hand = useRef([...POSES[shown.current.pose].hand]) // where effects attach (local)
  const anim = useRef({ intro: -1, lastStop: rig.stop, flip: 2, flipDir: 1, hop: 2, lastReact: -1, focusAmt: 0 })
  const focusLocal = useRef(new THREE.Vector3())

  useFrame((_, dt) => {
    const a = anim.current
    const b = burst.current
    const want = currentStop()

    // ── entrance
    if (a.intro < 0 && rig.loaderDone) {
      a.intro = 0
      Object.assign(b, { t: SWAP_AT, swapped: true, light: false })
    }
    if (a.intro >= 0) a.intro += dt
    const introScale = a.intro < 0 ? 0 : smooth(a.intro, 0, 0.3)

    // ── section changed
    if (a.lastStop !== rig.stop) {
      const from = STOPS[a.lastStop]
      a.lastStop = rig.stop
      if (Math.abs(want.x - from.x) >= LONG_FLIGHT) {
        a.flip = 0
        a.flipDir = want.x > from.x ? 1 : -1
      }
      const samePose = want.pose === shown.current.pose && want.mirror === shown.current.mirror
      if (samePose && b.t > 1 && a.intro > 0.5) Object.assign(b, { t: SWAP_AT, swapped: true, light: true })
    }

    // ── click reaction
    if (rig.reactAt !== a.lastReact) {
      a.lastReact = rig.reactAt
      a.hop = 0
      if (b.t > 1) Object.assign(b, { t: SWAP_AT, swapped: true, light: true })
    }

    // ── pose swap burst
    const differs = want.pose !== shown.current.pose || want.mirror !== shown.current.mirror
    if (b.t > 1 && differs && a.intro > 0.5) Object.assign(b, { t: 0, swapped: false, light: false })
    if (b.t <= 1) {
      b.t += dt / BURST_TIME
      if (!b.swapped && b.t >= SWAP_AT) {
        shown.current = { pose: want.pose, mirror: want.mirror }
        b.swapped = true
      }
    }
    if (a.intro < 0.5) shown.current = { pose: want.pose, mirror: want.mirror }
    rig.bursting = b.t <= 0.85 && !b.light

    let s = 1
    if (b.t <= 1) {
      if (b.t < SWAP_AT) s = 1 - 0.55 * smooth(b.t, 0, SWAP_AT)
      else {
        const u = (b.t - SWAP_AT) / (1 - SWAP_AT)
        s = b.light ? 0.85 + 0.15 * easeOutBack(u) : 0.45 + 0.55 * easeOutBack(u)
      }
    }
    const p = punch.current
    p.scale.setScalar(s * introScale)
    p.visible = introScale > 0.001

    // spins: burst wobble + long-flight flip + click spin
    if (a.flip <= 1) a.flip += dt / FLIP_TIME
    if (a.hop <= 1) a.hop += dt / HOP_TIME
    const wobble = b.t <= 1 && !b.light ? Math.sin(b.t * Math.PI) * 1.2 : 0
    const flip = a.flip <= 1 ? easeInOut(a.flip) * Math.PI * 2 * a.flipDir : 0
    const hopSpin = a.hop <= 1 ? easeInOut(a.hop) * Math.PI * 2 : 0
    p.rotation.y = wobble + flip + hopSpin
    p.position.y = a.hop <= 1 ? Math.sin(a.hop * Math.PI) * 0.35 : 0

    // pose visibility + mirror
    poseGroup.current.scale.x = shown.current.mirror ? -1 : 1
    poseGroup.current.children.forEach((c) => {
      if (c.userData.pose) c.visible = c.userData.pose === shown.current.pose
    })

    // hovered card → project its screen centre onto the z=0 plane, into local space
    a.focusAmt = THREE.MathUtils.damp(a.focusAmt, rig.focus.active ? 1 : 0, 5, dt)
    if (rig.focus.active) {
      tmp.set(rig.focus.x, rig.focus.y, 0.5).unproject(camera)
      dir.copy(tmp).sub(camera.position).normalize()
      tmp.copy(camera.position).addScaledVector(dir, -camera.position.z / dir.z)
      rig.focusWorldX = tmp.x
      focusLocal.current.copy(poseGroup.current.worldToLocal(tmp))
    }
    const target = POSES[shown.current.pose].hand
    const reach = a.focusAmt * 0.6
    hand.current[0] = THREE.MathUtils.lerp(target[0], focusLocal.current.x, reach)
    hand.current[1] = THREE.MathUtils.lerp(target[1], focusLocal.current.y, reach)
    hand.current[2] = target[2]
    rig.focusAmt = a.focusAmt
  })

  return (
    <group>
    <group ref={(o) => ((punch.current = o), (rig.gojo = o))} visible={false}>
      <group ref={poseGroup}>
        {gltfs.map((g, i) => (
          <primitive key={POSE_NAMES[i]} object={g.scene} userData={{ pose: POSE_NAMES[i] }} />
        ))}
        <Aura hand={hand} />
        <Red hand={hand} />
        <Blue hand={hand} />
        <InfinityFx hand={hand} />
        <Lightning hand={hand} />
        <Purple hand={hand} />
        <SparksFx hand={hand} />
      </group>
    </group>
    {/* outside the punch group so the entrance flash isn't scaled to zero */}
    <Domain />
    <Burst state={burst} />
    </group>
  )
}
