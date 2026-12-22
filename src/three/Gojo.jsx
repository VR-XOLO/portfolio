import { useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { useGLTF } from '@react-three/drei'
import * as THREE from 'three'
import { MODEL_URL } from '../config'
import { rig, currentStop } from './rig'
import { createCharacterMaterial, variant, shared } from './materials'
import { makeLegs, makeStances, updateLegs } from './legs'
import { EnergyOrb, InfinityRings, Domain, Motes, Lightning, Swirl, Fusion, Barrier, Shockwave } from './Effects'

useGLTF.preload(MODEL_URL)

// Gojo: one rigged character (see scripts/build-rig.mjs).
//
//   hips ─ thigh, shin, foot ×2 (see legs.js)
//    └ pelvis ─ chest ─ head
//            ├ right arm: sleeve skinned to upper arm + forearm, cuff, hand
//            └ left arm:  the same, mirrored
//
// Poses are never "switched". Every pose has a weight that eases toward 0 or 1,
// and the skeleton is the weighted blend, so any change can be interrupted by
// the next one without a jump. Breathing, looking at the cursor and the wave
// are layered on top.
const { damp, smoothstep, clamp } = THREE.MathUtils
const POSE_SPEED = 4.2
const NECK = new THREE.Vector3(0, 1.55, 0)
const WAIST = 0.95
const X = new THREE.Vector3(1, 0, 0)
const Y = new THREE.Vector3(0, 1, 0)
const Z = new THREE.Vector3(0, 0, 1)
const v3 = (a) => new THREE.Vector3(...a)
const quat = (a) => new THREE.Quaternion(...a)
const mirrorQ = (q) => new THREE.Quaternion(q.x, -q.y, -q.z, q.w)

// Which arm is raised: the point pose was sculpted with the left, the others the right
const sideOf = (stop) => ((stop.pose === 'point') !== stop.mirror ? 'L' : 'R')

// A value that eases in and out: a damped follower chasing a damped target.
function ease(s, target, dt, speed = POSE_SPEED) {
  s.mid = damp(s.mid, target, speed * 1.6, dt)
  s.v = damp(s.v, s.mid, speed * 1.6, dt)
  return s.v
}
const eased = (v = 0) => ({ mid: v, v })

// Weighted quaternion average (fine for the < 180° arcs used here)
const ref = new THREE.Quaternion()
function blendQ(out, list) {
  let top = list[0]
  for (const e of list) if (e.w > top.w) top = e
  ref.copy(top.q)
  let x = 0, y = 0, z = 0, w = 0
  for (const e of list) {
    const k = e.q.dot(ref) < 0 ? -e.w : e.w
    x += e.q.x * k; y += e.q.y * k; z += e.q.z * k; w += e.q.w * k
  }
  return out.set(x, y, z, w).normalize()
}

// The file stores compact integers plus a transform; expand to plain floats.
function toGeometry(mesh) {
  const g = mesh.geometry.clone()
  const flat = (a) => {
    const out = new Float32Array(a.count * a.itemSize)
    for (let i = 0; i < a.count; i++) for (let k = 0; k < a.itemSize; k++) out[i * a.itemSize + k] = a.getComponent(i, k)
    return new THREE.BufferAttribute(out, a.itemSize)
  }
  for (const n of ['position', 'normal']) g.setAttribute(n, flat(g.attributes[n]))
  mesh.updateMatrix()
  const scale = mesh.scale.x
  for (const [n, list] of Object.entries(g.morphAttributes)) {
    g.morphAttributes[n] = list.map((a) => {
      const f = flat(a)
      if (n === 'position') f.array.forEach((v, i) => (f.array[i] = v * scale))
      return f
    })
  }
  g.attributes.position.applyMatrix4(mesh.matrix)
  g.computeBoundingSphere()
  return g
}

function buildCharacter(gltf) {
  const { armPoses, poses, arms: data, legs: legData } = gltf.scene.userData
  const geo = {}
  let source
  gltf.scene.traverse((o) => {
    if (!o.isMesh) return
    source ??= o.material
    geo[o.name] = toGeometry(o)
  })
  const base = createCharacterMaterial(source)
  const mats = { body: variant(base, 'IS_BODY'), head: variant(base, 'IS_HEAD'), arm: base }
  const solid = (m) => Object.assign(m, { castShadow: true, receiveShadow: true, frustumCulled: false })

  const root = new THREE.Group()
  const hips = new THREE.Bone()
  const pelvis = new THREE.Bone()
  const chest = new THREE.Bone()
  chest.position.y = WAIST
  pelvis.add(chest)
  hips.add(pelvis)
  const legs = makeLegs(legData, pelvis, hips)
  root.add(hips)
  root.updateMatrixWorld(true)

  // body: skinned in the file to pelvis, chest and both legs
  const body = solid(new THREE.SkinnedMesh(geo.body, mats.body))
  root.add(body)
  body.bind(new THREE.Skeleton([pelvis, chest, ...legs.flatMap((l) => l.bones)]))

  const head = new THREE.Group()
  head.position.copy(NECK).setY(NECK.y - WAIST)
  const headMesh = solid(new THREE.Mesh(geo.head, mats.head))
  headMesh.position.copy(NECK).negate()
  head.add(headMesh)
  chest.add(head)

  const armData = armPoses.map((name) => {
    const a = data[name]
    const s = v3(a.shoulder), e = v3(a.elbow)
    const hand = geo[`hand-${name}`]
    hand.computeBoundingBox()
    // where energy gathers, in the forearm's space: fingertip or palm
    const fx = new THREE.Vector3()
    if (name === 'point') {
      const p = hand.attributes.position, t = new THREE.Vector3()
      for (let i = 0; i < p.count; i++) if (t.fromBufferAttribute(p, i).length() > fx.length()) fx.copy(t)
      fx.multiplyScalar(1.2)
    } else hand.boundingBox.getCenter(fx)
    return { name, shoulder: s, upper: quat(a.qu), fore: quat(a.qf), length: s.distanceTo(e), foreLength: a.fore, fx }
  })

  const makeArm = (side) => {
    const space = new THREE.Group() // chest-space, y measured from the feet
    space.position.y = -WAIST
    if (side === 'L') space.scale.x = -1
    chest.add(space)
    const upper = new THREE.Bone(), fore = new THREE.Bone()
    const wrist = new THREE.Group() // follows the forearm but never stretches with it
    space.add(upper, fore, wrist)
    const bind = data[armPoses[0]]
    const inverse = (p, q) => new THREE.Matrix4().compose(v3(p), quat(q), new THREE.Vector3(1, 1, 1)).invert()
    const sleeve = solid(new THREE.SkinnedMesh(geo.sleeve, mats.arm))
    space.add(sleeve)
    space.updateWorldMatrix(true, true)
    sleeve.bind(new THREE.Skeleton([upper, fore], [inverse(bind.shoulder, bind.qu), inverse(bind.elbow, bind.qf)]), new THREE.Matrix4())
    const cuff = solid(new THREE.Mesh(geo.cuff, mats.arm))
    wrist.add(cuff)
    const hands = armPoses.map((n) => {
      const h = solid(new THREE.Mesh(geo[`hand-${n}`], mats.arm))
      wrist.add(h)
      return h
    })
    return { side, upper, fore, wrist, cuff, sleeve, hands, weights: armPoses.map((n) => eased(n === 'pocket' ? 1 : 0)), list: armData.map((d) => ({ q: d.upper, w: 0 })), listF: armData.map((d) => ({ q: d.fore, w: 0 })) }
  }
  const arms = [makeArm('R'), makeArm('L')]

  // whole-body turn and head turn for each pose, for either raised arm
  const stances = Object.entries(poses).flatMap(([pose, p]) => {
    const b = quat(p.body), h = quat(p.head)
    return [{ pose, side: 'R', body: b, head: h, w: eased() }, { pose, side: 'L', body: mirrorQ(b), head: mirrorQ(h), w: eased() }]
  })
  return { root, hips, pelvis, legs, legStances: makeStances(eased), chest, head, arms, armData, stances }
}

const q1 = new THREE.Quaternion()
const q2 = new THREE.Quaternion()
const tmp = new THREE.Vector3()
const dir = new THREE.Vector3()

export default function Gojo() {
  const gltf = useGLTF(MODEL_URL)
  const c = useMemo(() => buildCharacter(gltf), [gltf])
  const { camera } = useThree()
  const group = useRef()
  const hand = useRef(new THREE.Vector3(0, 1.3, 0.4)) // energy anchor, in Gojo's space
  const s = useRef({ ready: false, look: { x: 0, y: 0 }, focus: 0, nod: 9, lastReact: -1, legs: { phase: 0, walk: 0, turn: 0 }, prevX: null, vx: 0, sway: new THREE.Vector2() })

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05)
    const t = state.clock.elapsedTime
    const a = s.current
    const stop = currentStop()
    const side = sideOf(stop)
    const still = rig.reducedMotion

    // ── pose weights
    const first = !a.ready
    a.ready = true
    const step = (e, target) => (first || still ? (e.mid = e.v = target) : ease(e, target, dt))
    for (const st of c.stances) step(st.w, st.pose === stop.pose && st.side === side ? 1 : 0)
    blendQ(q1, c.stances.map((e) => ({ q: e.body, w: e.w.v })))
    // ── legs, and turning the way he walks
    for (const st of c.legStances) step(st.w, st.name === stop.legs && st.side === side ? 1 : 0)
    updateLegs({ legs: c.legs, pelvis: c.pelvis, stances: c.legStances, state: a.legs, speed: rig.speed, t, dt, still })
    const { walk, turn, phase } = a.legs
    c.hips.quaternion.setFromAxisAngle(Y, turn).multiply(q1)
    blendQ(q2, c.stances.map((e) => ({ q: e.head, w: e.w.v })))

    // ── head: pose, then a glance toward the cursor
    a.look.x = damp(a.look.x, still ? 0 : rig.pointerX * 0.32, 3, dt)
    a.look.y = damp(a.look.y, still ? 0 : rig.pointerY * 0.16, 3, dt)
    if (rig.reactAt !== a.lastReact) { a.lastReact = rig.reactAt; a.nod = 0 }
    a.nod += dt
    const nod = a.nod < 1.1 ? Math.sin((a.nod / 1.1) * Math.PI) ** 2 * 0.24 : 0
    c.head.quaternion.setFromAxisAngle(Y, a.look.x - turn * 0.45).multiply(q2)
    c.head.quaternion.multiply(q1.setFromAxisAngle(X, a.look.y + nod + Math.sin(t * 0.7) * 0.012))

    // ── torso: breathing and a slow shift of weight
    const breath = still ? 0 : Math.sin(t * 1.5)
    shared.uTime.value = still ? 0 : t
    shared.uBreath.value = 0.0035 + breath * 0.0035
    c.chest.position.y = WAIST + breath * 0.0022
    c.chest.quaternion.setFromAxisAngle(Z, still ? 0 : Math.sin(t * 0.55) * 0.012)
    c.chest.quaternion.multiply(q1.setFromAxisAngle(X, breath * 0.006 + nod * 0.12))
    // shoulders counter the hips while walking
    c.chest.quaternion.multiply(q1.setFromAxisAngle(Y, a.look.x * 0.18 + Math.cos(phase * Math.PI * 2) * 0.17 * walk - turn * 0.15))

    // ── hair trails behind movement
    group.current.getWorldPosition(tmp)
    const vx = a.prevX === null ? 0 : (tmp.x - a.prevX) / Math.max(dt, 1e-3)
    a.prevX = tmp.x
    a.vx = damp(a.vx, clamp(vx, -6, 6), 5, dt)
    shared.uSway.value.set(-a.vx * 0.006, 0)

    // ── arms
    for (const arm of c.arms) {
      const pose = arm.side === side ? stop.pose : 'pocket'
      let top = 0
      arm.weights.forEach((e, i) => {
        const w = step(e, c.armData[i].name === pose ? 1 : 0)
        arm.list[i].w = arm.listF[i].w = w
        if (w > arm.weights[top].v) top = i
      })
      const sum = arm.weights.reduce((n, e) => n + e.v, 0)
      blendQ(arm.upper.quaternion, arm.list)
      blendQ(arm.fore.quaternion, arm.listF)
      const raised = 1 - arm.weights[3].v / sum
      // a relaxed drift, so the raised arm is never frozen
      if (!still) {
        arm.upper.quaternion.premultiply(q1.setFromAxisAngle(X, Math.sin(t * 0.9) * 0.018 * raised))
        arm.fore.quaternion.premultiply(q1.setFromAxisAngle(X, Math.sin(t * 0.9 - 0.5) * 0.028 * raised))
        // the wave: a few swings from the elbow, then a rest
        const w = arm.weights[0].v
        const phase = t % 6.5
        const env = smoothstep(phase, 0.2, 0.9) * (1 - smoothstep(phase, 2.6, 3.6))
        arm.fore.quaternion.premultiply(q1.setFromAxisAngle(Z, Math.sin(phase * 5.2) * 0.2 * env * w * w))
      }
      arm.upper.position.set(0, 0, 0)
      let length = 0, foreLength = 0
      c.armData.forEach((d, i) => {
        arm.upper.position.addScaledVector(d.shoulder, arm.weights[i].v / sum)
        length += (d.length * arm.weights[i].v) / sum
        foreLength += (d.foreLength * arm.weights[i].v) / sum
        if (i) arm.sleeve.morphTargetInfluences[i - 1] = arm.weights[i].v / sum
        arm.hands[i].visible = i === top
      })
      arm.fore.position.copy(Y).multiplyScalar(length).applyQuaternion(arm.upper.quaternion).add(arm.upper.position)

      arm.upper.scale.y = length / c.armData[0].length
      arm.fore.scale.y = foreLength / c.armData[0].foreLength
      arm.wrist.position.copy(arm.fore.position)
      arm.wrist.quaternion.copy(arm.fore.quaternion)
      // the cuff sits at the end of the sleeve, the hands were sculpted in place
      arm.cuff.position.y = foreLength - c.armData[0].foreLength
      arm.hands.forEach((h, i) => (h.position.y = foreLength - c.armData[i].foreLength))

      // energy anchor on whichever arm is raised
      if (arm.side === side) {
        tmp.set(0, 0, 0)
        c.armData.forEach((d, i) => tmp.addScaledVector(d.fx, arm.weights[i].v / sum))
        arm.wrist.updateWorldMatrix(true, false)
        arm.wrist.localToWorld(tmp)
        group.current.worldToLocal(tmp)
        if (stop.pose === 'present') tmp.y += 0.13
        // hovered project: the energy drifts toward it
        a.focus = damp(a.focus, rig.focus.active ? 1 : 0, 4, dt)
        rig.focusAmt = a.focus
        if (rig.focus.active) {
          dir.set(rig.focus.x, rig.focus.y, 0.5).unproject(camera).sub(camera.position).normalize()
          a.target ??= new THREE.Vector3()
          a.target.copy(camera.position).addScaledVector(dir, -camera.position.z / dir.z)
          rig.focusWorldX = a.target.x
          group.current.worldToLocal(a.target)
        }
        if (a.target) tmp.lerp(a.target, a.focus * 0.16)
        rig.raised = raised
        const k = first || rig.orb < 0.06 ? 1 : 1 - Math.exp(-14 * dt)
        hand.current.lerp(tmp, k)
      }
    }
  })

  return (
    <group ref={(o) => ((group.current = o), (rig.gojo = o))}>
      <primitive object={c.root} />
      <EnergyOrb hand={hand} />
      <InfinityRings />
      <Domain />
      <Barrier />
      <Motes />
      <Swirl hand={hand} />
      <Fusion hand={hand} />
      <Lightning hand={hand} />
      <Shockwave />
    </group>
  )
}
