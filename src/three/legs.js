import * as THREE from 'three'

// Legs: the feet are placed first, then each knee is solved so the leg reaches
// its foot (two-bone IK). Two things decide where the feet go, and they blend:
//   • a stance per section (`legs` in STOPS), with slow weight shifts on top
//   • a stride while he travels between sections, paced by his speed
const { damp, clamp, smoothstep, lerp } = THREE.MathUtils
const X = new THREE.Vector3(1, 0, 0)
const Y = new THREE.Vector3(0, 1, 0)
const Z = new THREE.Vector3(0, 0, 1)
const TAU = Math.PI * 2
const BALL = 0.085 // ball of the foot, ahead of the ankle
const HEEL = -0.05

// Written for a raised right arm and mirrored for the left.
// lead = foot on the raised-arm side, rest = the other one.
// [out, up, forward, heel lift (rad)], hips: [toward rest foot, up, forward]
const STANCES = {
  relaxed: { hips: [0.018, -0.012, 0], lead: [0.025, 0, 0.055, 0.12], rest: [0, 0, -0.01, 0], shift: 1, hover: 0 },
  braced: { hips: [0, -0.045, 0.01], lead: [0.055, 0, 0.13, 0], rest: [0.07, 0, -0.1, 0.16], shift: 0.35, hover: 0 },
  hover: { hips: [0, 0.03, 0], lead: [0, 0.2, -0.1, 0.75], rest: [0, 0.03, 0.05, 0.5], shift: 0, hover: 1 },
}
export const makeStances = (eased) =>
  Object.entries(STANCES).flatMap(([name, d]) => ['R', 'L'].map((side) => ({ name, side, d, w: eased() })))

export function makeLegs(data, pelvis, hips) {
  return ['R', 'L'].map((side) => {
    const [hip, knee, ankle] = ['hip', 'knee', 'ankle'].map((k) => new THREE.Vector3(...data[side][k]))
    const bones = [hip, knee, ankle].map((p) => {
      const b = new THREE.Bone()
      b.position.copy(p)
      hips.add(b)
      return b
    })
    const leg = { side, sign: side === 'R' ? -1 : 1, hip, knee, ankle, bones, lu: hip.distanceTo(knee), lf: knee.distanceTo(ankle), restU: new THREE.Quaternion(), restF: new THREE.Quaternion() }
    frame(leg.restU, hip, knee, Z).invert()
    frame(leg.restF, knee, ankle, Z).invert()
    return leg
  })
}

const m4 = new THREE.Matrix4()
const bx = new THREE.Vector3(), by = new THREE.Vector3(), bz = new THREE.Vector3()
// bone frame: y along the bone, z toward the front of the knee
function frame(out, from, to, front) {
  by.subVectors(from, to).normalize()
  bx.crossVectors(by, front).normalize()
  bz.crossVectors(bx, by)
  return out.setFromRotationMatrix(m4.makeBasis(bx, by, bz))
}

const hipAt = new THREE.Vector3(), foot = new THREE.Vector3(), kneeAt = new THREE.Vector3()
const d = new THREE.Vector3(), front = new THREE.Vector3(), pole = new THREE.Vector3()
const q = new THREE.Quaternion()

function solve(leg, pelvis, pitch) {
  hipAt.copy(leg.hip).applyQuaternion(pelvis.quaternion).add(pelvis.position)
  d.subVectors(foot, hipAt)
  // never quite straight: a locked knee pops when it bends again
  const reach = clamp(d.length(), 0.3, (leg.lu + leg.lf) * 0.9985)
  d.normalize()
  foot.copy(hipAt).addScaledVector(d, reach)
  front.set(leg.sign * 0.12, 0, 1)
  pole.copy(front).addScaledVector(d, -front.dot(d)).normalize()
  const along = (leg.lu ** 2 - leg.lf ** 2 + reach ** 2) / (2 * reach)
  kneeAt.copy(hipAt).addScaledVector(d, along).addScaledVector(pole, Math.sqrt(Math.max(0, leg.lu ** 2 - along ** 2)))
  const [thigh, shin, sole] = leg.bones
  thigh.position.copy(hipAt)
  shin.position.copy(kneeAt)
  sole.position.copy(foot)
  frame(thigh.quaternion, hipAt, kneeAt, pole).multiply(leg.restU)
  frame(shin.quaternion, kneeAt, foot, pole).multiply(leg.restF)
  sole.quaternion.setFromAxisAngle(X, pitch)
}

// One foot through a stride: on the ground it moves back, then swings forward.
const GROUND = 0.58
const gait = { z: 0, y: 0, pitch: 0 }
function stride(phase) {
  const p = phase - Math.floor(phase)
  if (p < GROUND) {
    const k = p / GROUND
    gait.z = 1 - 2 * k
    gait.y = 0
    gait.pitch = -0.24 * (1 - smoothstep(k, 0, 0.22)) + 0.62 * smoothstep(k, 0.55, 1)
  } else {
    const k = (p - GROUND) / (1 - GROUND)
    gait.z = -1 + 2 * smoothstep(k, 0, 1)
    gait.y = Math.sin(k * Math.PI)
    gait.pitch = lerp(0.62, -0.24, smoothstep(k, 0.1, 0.95))
  }
}

const PIVOT = new THREE.Vector3(0, 0.88, 0)
const off = new THREE.Vector3()
const acc = { R: [0, 0, 0, 0], L: [0, 0, 0, 0] }

// state: { phase, walk, turn }; poses pelvis and leg bones.
export function updateLegs({ legs, pelvis, stances, state, speed, t, dt, still }) {
  // ── how much he is walking, and where to
  const v = still ? 0 : speed
  state.walk = damp(state.walk, smoothstep(Math.abs(v), 0.12, 0.9), 7, dt)
  state.turn = damp(state.turn, clamp(v / 0.9, -1, 1) * 0.95, 5, dt)
  const walk = state.walk
  const reach = 0.17 + 0.09 * clamp(Math.abs(v) / 2, 0, 1)
  state.phase = (state.phase + dt * clamp((Math.abs(v) * GROUND) / (2 * reach), 0.7, 1.75) * smoothstep(walk, 0.01, 0.1)) % 1

  // ── blend the stances
  off.set(0, 0, 0)
  acc.R.fill(0)
  acc.L.fill(0)
  let sum = 0, shift = 0, hover = 0
  for (const s of stances) sum += s.w.v
  for (const s of stances) {
    const w = s.w.v / (sum || 1)
    if (w < 1e-4) continue
    const other = s.side === 'R' ? 'L' : 'R'
    off.x += s.d.hips[0] * w * (other === 'L' ? 1 : -1)
    off.y += s.d.hips[1] * w
    off.z += s.d.hips[2] * w
    for (let i = 0; i < 4; i++) {
      acc[s.side][i] += s.d.lead[i] * w
      acc[other][i] += s.d.rest[i] * w
    }
    shift += s.d.shift * w
    hover += s.d.hover * w
  }

  // ── standing: weight drifts from one leg to the other and rests there
  const stand = still ? 0 : 1 - walk
  const sway = Math.tanh(Math.sin(t * 0.62) * 2.2) * shift * stand
  const bob = still ? 0 : Math.sin(t * 1.15) * hover * stand
  const phase = state.phase * TAU
  off.multiplyScalar(still ? 1 : stand)
  off.x += sway * 0.026 + Math.cos(phase) * 0.012 * walk
  off.y += -Math.abs(sway) * 0.006 + bob * 0.022 + (Math.cos(phase * 2 - 0.9) * -0.013 - 0.018) * walk
  pelvis.quaternion.setFromAxisAngle(Z, sway * 0.035 + Math.cos(phase) * 0.03 * walk)
  pelvis.quaternion.multiply(q.setFromAxisAngle(Y, Math.cos(phase) * -0.12 * walk))
  pelvis.quaternion.multiply(q.setFromAxisAngle(X, 0.05 * walk))
  pelvis.position.copy(PIVOT).applyQuaternion(pelvis.quaternion).negate().add(PIVOT).add(off)

  // ── feet
  for (const leg of legs) {
    const a = acc[leg.side]
    const free = Math.max(0, -sway * leg.sign) // this leg carries no weight
    let pitch = a[3] + free * 0.26
    // now and then the free foot taps
    const beat = (t + (leg.sign > 0 ? 5.07 : 0)) % 10.13
    if (beat < 1.8 && !still) pitch -= free * Math.max(0, Math.sin((beat / 1.8) * TAU * 3)) * 0.3 * Math.sin((beat / 1.8) * Math.PI)
    // hanging legs swing a little
    const swing = still ? 0 : Math.sin(t * 1.15 - 0.9 + leg.sign * 0.7) * hover
    stride(state.phase + (leg.sign > 0 ? 0.5 : 0))
    pitch = lerp(pitch + swing * 0.1, gait.pitch, walk)
    const x = a[0] * leg.sign * (1 - walk) - leg.sign * 0.02 * walk
    const y = lerp(a[1] + bob * 0.014, gait.y * 0.1, walk)
    const z = lerp(a[2] + free * 0.02 + swing * 0.03, gait.z * reach, walk)
    // the foot rolls over its ball (heel up) or its heel (toes up)
    const pivot = pitch > 0 ? BALL : HEEL
    const up = leg.ankle.y
    foot.set(leg.ankle.x + x, y + up * Math.cos(pitch) + pivot * Math.sin(pitch), leg.ankle.z + z + pivot + up * Math.sin(pitch) - pivot * Math.cos(pitch))
    solve(leg, pelvis, pitch)
  }
}
