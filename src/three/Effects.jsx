import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { currentStop, rig } from './rig'

// Energy effects ("techniques"). Everything stays mounted and eases its own
// strength, colour and size toward what the current stop asks for, so one
// technique turns into the next instead of being swapped.
const { damp } = THREE.MathUtils

// colour, size and turbulence of the energy held in the hand
const ORBS = {
  red: { color: '#ff2b36', size: 0.075, speed: 1.1 },
  blue: { color: '#2f7dff', size: 0.085, speed: 0.8 },
  infinity: { color: '#4c8dff', size: 0.055, speed: 0.6 },
  lightning: { color: '#58b4ff', size: 0.06, speed: 2.2 },
  purple: { color: '#8a3dff', size: 0.115, speed: 1.3 },
}

const NOISE = /* glsl */ `
  float hash(vec3 p) { p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
  float noise(vec3 x) {
    vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
    return mix(mix(mix(hash(i), hash(i + vec3(1,0,0)), f.x), mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y),
               mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x), mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y), f.z);
  }
  float fbm(vec3 p) { return noise(p) * 0.55 + noise(p * 2.1) * 0.3 + noise(p * 4.3) * 0.15; }`
// Light that adds to the page: colour is added, the canvas' transparency is left alone
const additive = {
  transparent: true, depthWrite: false, toneMapped: false, blending: THREE.CustomBlending,
  blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor,
}
const VERTEX = /* glsl */ `varying vec2 vP; void main() { vP = uv * 2.0 - 1.0; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`

const ORB_FRAGMENT = /* glsl */ `
            varying vec2 vP; uniform float uTime, uK; uniform vec3 uColor; ${NOISE}
            void main() {
              float r = length(vP) * 4.5;                       // 1.0 = surface of the ball
              float z = sqrt(max(1.0 - r * r, 0.0));
              vec3 n = vec3(vP * 4.5, z);
              float c = cos(uTime * 0.5), s = sin(uTime * 0.5);
              n.xz = mat2(c, -s, s, c) * n.xz;
              float f = fbm(n * 2.6 + vec3(0.0, -uTime * 0.7, uTime * 0.3));
              float veins = pow(1.0 - abs(f * 2.0 - 1.0), 5.0);
              float ball = smoothstep(1.02, 0.9, r);
              float core = exp(-r * r * 3.2);
              float rim = ball * pow(1.0 - z, 1.6);
              float wisp = 0.75 + 0.5 * fbm(vec3(vP * 5.0, uTime * 0.5));
              float halo = exp(-max(r - 0.8, 0.0) * 1.9) * 0.34 * wisp * smoothstep(4.5, 2.6, r);
              vec3 col = uColor * (halo + ball * (0.32 + veins * 1.1) + rim * 0.9) + vec3(1.0) * core * 0.95 * (0.8 + veins * 0.4);
              gl_FragColor = vec4(col * uK, 1.0);
              #include <colorspace_fragment>
            }`

const DOMAIN_FRAGMENT = /* glsl */ `
          varying vec2 vP; uniform float uTime, uK; ${NOISE}
          void main() {
            float r = length(vP), R = 0.6;
            vec2 d = vP / max(r, 1e-4);
            float flow = fbm(vec3(d * 2.4, uTime * 0.12)) ;
            float fine = fbm(vec3(d * 9.0, r * 5.0 - uTime * 0.35));
            float outside = max(r - R, 0.0), inside = max(R - r, 0.0);
            float lean = 0.55 + 0.45 * dot(d, normalize(vec2(-0.5, 0.85)));   // brighter toward the upper left
            float line = exp(-outside * 95.0) * exp(-inside * 210.0);
            float corona = exp(-outside * (13.0 + 12.0 * flow)) * step(R, r) * fine * 0.85;
            float fade = smoothstep(1.0, 0.8, r);
            vec3 col = (mix(vec3(0.42, 0.20, 1.0), vec3(1.0), 0.72) * line * (0.35 + lean) + vec3(0.36, 0.17, 0.95) * corona * (0.25 + lean)) * fade;
            float disc = smoothstep(R + 0.002, R - 0.002, r);
            gl_FragColor = vec4(col * uK, disc * uK);
            #include <colorspace_fragment>
          }`

// A camera-facing disc shaded as a ball of plasma: hot core, turbulent
// filaments, light falling off around it. It also lights Gojo for real.
export function EnergyOrb({ hand }) {
  const g = useRef()
  const light = useRef()
  const state = useRef({ k: 0, size: 0.07, speed: 1, clock: 0, pulse: 0, last: -1, fusions: 0 })
  const target = useMemo(() => new THREE.Color(), [])
  const material = useMemo(() => new THREE.ShaderMaterial({
    ...additive, vertexShader: VERTEX, fragmentShader: ORB_FRAGMENT,
    uniforms: { uTime: { value: 0 }, uK: { value: 0 }, uColor: { value: new THREE.Color(ORBS.blue.color) } },
  }), [])
  useFrame(({ camera }, dt) => {
    const s = state.current
    const { uniforms } = material
    const orb = ORBS[currentStop().action]
    // only burns in a raised hand: it goes out while he changes arms
    const on = orb && rig.raised > 0.8
    s.k = damp(s.k, on ? 1 : 0, on ? 3 : 9, dt)
    rig.orb = s.k
    if (orb) {
      s.size = damp(s.size, orb.size, 3, dt)
      s.speed = damp(s.speed, orb.speed, 3, dt)
      uniforms.uColor.value.lerp(target.set(orb.color), 1 - Math.exp(-3.5 * dt))
    }
    if (rig.reactAt !== s.last) { s.last = rig.reactAt; s.pulse = 1 }
    if (rig.fusions !== s.fusions) { s.fusions = rig.fusions; s.pulse = 1.6 } // Purple is born in a flash
    s.pulse = damp(s.pulse, 0, 3, dt)
    const k = s.k * rig.core
    s.clock += dt * s.speed
    uniforms.uTime.value = s.clock
    uniforms.uK.value = k
    g.current.visible = k > 0.01
    g.current.position.copy(hand.current)
    g.current.scale.setScalar(s.size * (0.4 + 0.6 * k) * (1 + s.pulse * 0.35) * 9)
    g.current.parent.getWorldQuaternion(g.current.quaternion).invert().multiply(camera.quaternion)
    light.current.position.copy(hand.current).add({ x: 0, y: 0, z: 0.12 })
    light.current.color.copy(uniforms.uColor.value)
    light.current.intensity = k * (1.1 + s.size * 9) * (1 + s.pulse + Math.sin(s.clock * 5) * 0.05)
  })
  return (
    <>
      <mesh ref={g} renderOrder={5} material={material}>
        <planeGeometry args={[1, 1]} />
      </mesh>
      <pointLight ref={light} distance={3.2} decay={1.7} intensity={0} />
    </>
  )
}

// ── infinity: thin rings turning slowly around the body
export function InfinityRings() {
  const g = useRef()
  const k = useRef(0)
  useFrame((s, dt) => {
    k.current = damp(k.current, currentStop().action === 'infinity' ? 1 : 0, currentStop().action === 'infinity' ? 2.4 : 7, dt)
    const v = k.current
    const t = rig.reducedMotion ? 0 : s.clock.elapsedTime
    g.current.visible = v > 0.01
    g.current.scale.setScalar(0.86 + 0.14 * v)
    g.current.children.forEach((r, i) => {
      r.rotation.set(Math.PI / 2 + 0.28 * Math.sin(t * 0.25 + i * 2.1), 0.22 * Math.cos(t * 0.2 + i * 1.7), 0)
      r.material.color.set('#9cc4ff').multiplyScalar(v * [0.75, 0.45, 0.28][i])
    })
  })
  return (
    <group ref={g} position={[0, 1.0, 0]}>
      {[0.92, 1.08, 1.24].map((r) => (
        <mesh key={r}>
          <torusGeometry args={[r, 0.0032, 8, 200]} />
          <meshBasicMaterial color="#000000" {...additive} />
        </mesh>
      ))}
    </group>
  )
}

// ── domain: a black sun. The disc hides everything behind it; its edge burns.
export function Domain() {
  const mesh = useRef()
  const material = useMemo(() => new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, toneMapped: false,
    blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
    vertexShader: VERTEX, fragmentShader: DOMAIN_FRAGMENT,
    uniforms: { uTime: { value: 0 }, uK: { value: 0 } },
  }), [])
  useFrame((s, dt) => {
    const { uniforms } = material
    uniforms.uK.value = damp(uniforms.uK.value, currentStop().action === 'domain' ? 1 : 0, 2.2, dt)
    uniforms.uTime.value = rig.reducedMotion ? 0 : s.clock.elapsedTime
    mesh.current.visible = uniforms.uK.value > 0.01
    mesh.current.scale.setScalar(3.9 * (0.82 + 0.18 * uniforms.uK.value))
  })
  return (
    <mesh ref={mesh} position={[0, 1.22, -1.2]} renderOrder={-2} material={material}>
      <planeGeometry args={[1, 1]} />
    </mesh>
  )
}

// Eases 0 → 1 while the current stop uses one of `actions`
function useStrength(actions, up = 3, down = 6) {
  const k = useRef(0)
  useFrame((_, dt) => {
    const on = actions.includes(currentStop().action)
    k.current = damp(k.current, on ? 1 : 0, on ? up : down, dt)
  })
  return k
}

// ── energy motes: loose sparks in the air around him, in the section's colour
const MOTES = {
  aura: '#8fb2ff', red: '#ff6b6b', blue: '#8cc8ff', infinity: '#a5b4fc',
  lightning: '#cfe8ff', purple: '#c08cff', domain: '#c4b5fd', sparks: '#c7d2fe',
}
export function Motes() {
  const mat = useMemo(() => new THREE.ShaderMaterial({
    ...additive,
    uniforms: { uTime: { value: 0 }, uColor: { value: new THREE.Color(MOTES.aura) }, uScale: { value: 1 } },
    vertexShader: /* glsl */ `
      attribute vec4 seed; uniform float uTime, uScale; varying float vA;
      void main() {
        float life = fract(uTime * (0.05 + seed.w * 0.07) + seed.x);
        float a = seed.y * 6.2831 + uTime * (0.12 + seed.z * 0.25);
        float r = 0.34 + seed.z * 0.75;
        vec3 p = vec3(cos(a) * r, life * 2.3 - 0.1, sin(a) * r * 0.7);
        vA = sin(life * 3.1416) * (0.55 + 0.45 * sin(uTime * (2.0 + seed.w * 4.0) + seed.x * 40.0));
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = uScale * (0.012 + 0.024 * seed.w * seed.w) / -mv.z;
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor; varying float vA;
      void main() {
        float d = length(gl_PointCoord - 0.5) * 2.0;
        gl_FragColor = vec4((uColor * exp(-d * d * 5.0) + vec3(0.8) * exp(-d * d * 30.0)) * max(vA, 0.0) * (1.0 - smoothstep(0.8, 1.0, d)), 1.0);
        #include <colorspace_fragment>
      }`,
  }), [])
  const geometry = useMemo(() => {
    const n = 90
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3))
    g.setAttribute('seed', new THREE.BufferAttribute(Float32Array.from({ length: n * 4 }, Math.random), 4))
    return g
  }, [])
  const target = useMemo(() => new THREE.Color(), [])
  useFrame(({ size, viewport, camera }, dt) => {
    const u = mat.uniforms
    if (!rig.reducedMotion) u.uTime.value += dt
    u.uColor.value.lerp(target.set(MOTES[currentStop().action] ?? MOTES.aura), 1 - Math.exp(-3 * dt))
    u.uScale.value = ((size.height * viewport.dpr) / (2 * Math.tan((camera.fov * Math.PI) / 360))) * rig.scale
  })
  return <points geometry={geometry} material={mat} frustumCulled={false} renderOrder={4} />
}

// ── lightning: jagged bolts, each a white-hot core inside a blue sheath.
// Built as flat ribbons, because GL lines are always one hairline wide.
const BOLTS = 7
const SEGMENTS = 14
const Z = new THREE.Vector3(0, 0, 1)
export function Lightning({ hand }) {
  const mesh = useRef()
  const light = useRef()
  const k = useStrength(['lightning'], 4, 8)
  const next = useRef(0)
  const flash = useRef(0)
  const { geometry, pos, power } = useMemo(() => {
    const verts = BOLTS * SEGMENTS * 6
    const g = new THREE.BufferGeometry()
    const pos = new THREE.BufferAttribute(new Float32Array(verts * 3), 3)
    const power = new THREE.BufferAttribute(new Float32Array(verts), 1)
    const across = new Float32Array(verts)
    for (let i = 0; i < verts; i++) across[i] = [-1, 1, -1, 1, 1, -1][i % 6]
    g.setAttribute('position', pos)
    g.setAttribute('power', power)
    g.setAttribute('across', new THREE.BufferAttribute(across, 1))
    return { geometry: g, pos, power }
  }, [])
  const material = useMemo(() => new THREE.ShaderMaterial({
    ...additive, side: THREE.DoubleSide, uniforms: { uK: { value: 0 } },
    vertexShader: `attribute float across, power; varying float vX, vP; void main() { vX = across; vP = power; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `uniform float uK; varying float vX, vP; void main() {
      float x = abs(vX);
      vec3 c = vec3(0.85, 0.95, 1.0) * (1.0 - smoothstep(0.05, 0.16, x)) + vec3(0.16, 0.45, 1.0) * exp(-x * x * 7.0) * (1.0 - x) * 0.75;
      gl_FragColor = vec4(c * vP * uK, 1.0);
      #include <colorspace_fragment>
    }`,
  }), [])
  const tools = useMemo(() => ({ a: new THREE.Vector3(), b: new THREE.Vector3(), n: new THREE.Vector3(), pts: Array.from({ length: SEGMENTS + 1 }, () => new THREE.Vector3()) }), [])

  useFrame((s, dt) => {
    const t = s.clock.elapsedTime
    const v = k.current * rig.raised
    mesh.current.visible = v > 0.02
    flash.current = damp(flash.current, 0, 9, dt)
    material.uniforms.uK.value = v * (0.55 + 0.45 * flash.current)
    light.current.position.copy(hand.current)
    light.current.intensity = v * flash.current * 5
    if (!mesh.current.visible || t < next.current) return
    next.current = t + (rig.reducedMotion ? 4 : 0.07 + Math.random() * 0.09)
    if (Math.random() < 0.3) flash.current = 1
    const out = Math.sign(hand.current.x) || 1
    const { a, b, n, pts } = tools
    let i = 0
    for (let bolt = 0; bolt < BOLTS; bolt++) {
      // three strike out from the finger, two fork off the first, two crawl over the body
      const kind = bolt < 3 ? 'main' : bolt < 5 ? 'fork' : 'body'
      const p = kind === 'main' ? 1 : kind === 'fork' ? 0.6 : Math.random() < 0.5 ? 0.55 : 0
      if (kind === 'main') {
        a.copy(hand.current)
        b.set(a.x + out * (0.3 + Math.random() * 0.4), a.y + (Math.random() - 0.5) * 0.75, a.z + (Math.random() - 0.3) * 0.3)
      } else if (kind === 'fork') {
        a.fromBufferAttribute(pos, (bolt - 3) * SEGMENTS * 6 + (5 + bolt) * 6)
        b.set(a.x + out * (0.1 + Math.random() * 0.25), a.y + (Math.random() - 0.5) * 0.5, a.z)
      } else {
        const y = 0.35 + Math.random() * 1.1
        a.set(-0.3 + Math.random() * 0.15, y, 0.2)
        b.set(0.15 + Math.random() * 0.2, y + (Math.random() - 0.5) * 0.6, 0.24)
      }
      const length = a.distanceTo(b)
      for (let j = 0; j <= SEGMENTS; j++) {
        const u = j / SEGMENTS
        const wild = Math.sin(u * Math.PI) ** 0.5 * length * 0.15
        pts[j].lerpVectors(a, b, u)
        pts[j].x += (Math.random() - 0.5) * wild
        pts[j].y += (Math.random() - 0.5) * wild * 1.8
      }
      const width = (kind === 'main' ? 0.034 : 0.02)
      for (let j = 0; j < SEGMENTS; j++) {
        const A = pts[j], B = pts[j + 1]
        n.subVectors(B, A).cross(Z).normalize()
        const wa = width * (1 - (j / SEGMENTS) * 0.75), wb = width * (1 - ((j + 1) / SEGMENTS) * 0.75)
        const quad = [[A, -wa], [A, wa], [B, -wb], [A, wa], [B, wb], [B, -wb]]
        for (const [q, w] of quad) {
          pos.setXYZ(i, q.x + n.x * w, q.y + n.y * w, q.z)
          power.setX(i++, p * (1 - (j / SEGMENTS) * 0.5))
        }
      }
    }
    pos.needsUpdate = power.needsUpdate = true
  })
  return (
    <>
      <mesh ref={mesh} geometry={geometry} material={material} frustumCulled={false} renderOrder={6} />
      <pointLight ref={light} color="#8cc4ff" distance={4} decay={1.6} intensity={0} />
    </>
  )
}

// ── swirl: arcs spinning around the energy in his hand (Red and Blue)
export function Swirl({ hand }) {
  const g = useRef()
  const k = useStrength(['red', 'blue'])
  const color = useMemo(() => new THREE.Color(), [])
  useFrame((s, dt) => {
    const t = rig.reducedMotion ? 0 : s.clock.elapsedTime
    const v = k.current * Math.min(1, rig.orb * 1.2)
    g.current.visible = v > 0.02
    g.current.position.copy(hand.current)
    g.current.scale.setScalar(0.5 + 0.5 * v)
    color.set(currentStop().action === 'red' ? '#ff4757' : '#5fb0ff').multiplyScalar(v)
    g.current.children.forEach((r, i) => {
      r.rotation.set(t * (0.9 + i * 0.35), t * (1.2 - i * 0.3) + i * 2, -t * 2.4 + i * 2.1)
      r.material.color.lerp(color, 1 - Math.exp(-13 * dt))
    })
  })
  return (
    <group ref={g}>
      {[0.135, 0.17, 0.205].map((r, i) => (
        <mesh key={r}>
          <torusGeometry args={[r, 0.0035, 6, 64, Math.PI * (1.5 - i * 0.25)]} />
          <meshBasicMaterial color="#000" {...additive} />
        </mesh>
      ))}
    </group>
  )
}

// ── hollow purple: Red and Blue spiral in and collide; only then is Purple born.
// It holds for a while, fades, and the two start over. (seconds)
const FUSE_HIT = 1.9
const FUSE_FADE = 6.2
const FUSE_LOOP = 7
export function Fusion({ hand }) {
  const g = useRef()
  const k = useStrength(['purple'])
  const clock = useRef(0)
  const mats = useMemo(() => ['#ff2a3d', '#2f7bff'].map((c) => new THREE.ShaderMaterial({
    ...additive, vertexShader: VERTEX, uniforms: { uK: { value: 0 }, uColor: { value: new THREE.Color(c) } },
    fragmentShader: `varying vec2 vP; uniform float uK; uniform vec3 uColor; void main() {
      float r = length(vP);
      gl_FragColor = vec4((uColor * exp(-r * r * 9.0) * 1.3 + vec3(1.0) * exp(-r * r * 90.0)) * uK * smoothstep(1.0, 0.7, r), 1.0);
      #include <colorspace_fragment>
    }`,
  })), [])
  useFrame((_, dt) => {
    const purple = currentStop().action === 'purple'
    if (!purple || rig.reducedMotion) {
      // other techniques own the orb; reduced motion shows the finished Purple
      clock.current = 0
      rig.core = 1
      g.current.visible = false
      return
    }
    const before = clock.current
    if (rig.raised > 0.8) clock.current += Math.min(dt, 0.05) // starts once his hand is up
    if (before < FUSE_HIT && clock.current >= FUSE_HIT) rig.fusions++
    if (clock.current >= FUSE_LOOP) clock.current -= FUSE_LOOP
    const t = clock.current
    const born = t >= FUSE_HIT && t < FUSE_FADE
    rig.core = damp(rig.core, born ? 1 : 0, born ? 16 : 9, dt)

    const v = k.current * rig.orb * THREE.MathUtils.smoothstep(t, 0, 0.35) * (1 - THREE.MathUtils.smoothstep(t, FUSE_HIT, FUSE_HIT + 0.12))
    g.current.visible = v > 0.02
    g.current.position.copy(hand.current)
    // they fall toward each other, faster and faster
    const pull = Math.min(t / FUSE_HIT, 1) ** 2.4
    const radius = 0.3 * (1 - pull)
    const a = t * 2.4 + pull * 5
    g.current.children.forEach((m, i) => {
      const d = i ? -1 : 1
      m.position.set(Math.cos(a) * radius * d, Math.sin(a) * radius * 0.65 * d, Math.sin(a) * radius * 0.4 * d)
      mats[i].uniforms.uK.value = v
    })
  })
  return (
    <group ref={g}>
      {mats.map((m, i) => (
        <mesh key={i} material={m} renderOrder={6}><planeGeometry args={[0.34, 0.34]} /></mesh>
      ))}
    </group>
  )
}

// ── barrier: the faint geodesic shell of Infinity, and the Domain's outer hexagon
export function Barrier() {
  const shell = useRef()
  const hex = useRef()
  const a = useStrength(['infinity'], 2.4, 7)
  const b = useStrength(['domain'], 2, 6)
  useFrame((s) => {
    const t = rig.reducedMotion ? 0 : s.clock.elapsedTime
    shell.current.visible = a.current > 0.01
    shell.current.rotation.set(t * 0.06, t * 0.11, 0)
    shell.current.scale.setScalar(0.85 + 0.15 * a.current)
    shell.current.material.color.set('#6d8bff').multiplyScalar(a.current * 0.12)
    hex.current.visible = b.current > 0.01
    hex.current.rotation.z = -t * 0.08
    hex.current.scale.setScalar(0.8 + 0.2 * b.current)
    hex.current.material.color.set('#a78bfa').multiplyScalar(b.current * 0.45)
  })
  return (
    <>
      <mesh ref={shell} position={[0, 1, 0]}>
        <icosahedronGeometry args={[1.38, 1]} />
        <meshBasicMaterial color="#000" wireframe {...additive} />
      </mesh>
      <mesh ref={hex} position={[0, 1.22, -1.25]}>
        <ringGeometry args={[1.62, 1.632, 6]} />
        <meshBasicMaterial color="#000" {...additive} />
      </mesh>
    </>
  )
}

// ── shockwave: rings and a flash of light when he arrives at a section
// and when you click him. It never hides him. (The intro brings its own blast.)
export function Shockwave() {
  const g = useRef()
  const light = useRef()
  const s = useRef({ t: 9, stop: rig.stop, react: rig.reactAt })
  const color = useMemo(() => new THREE.Color(), [])
  useFrame(({ camera }, dt) => {
    const a = s.current
    if (a.stop !== rig.stop || a.react !== rig.reactAt) {
      Object.assign(a, { t: 0, stop: rig.stop, react: rig.reactAt })
    }
    a.t += dt / 0.95
    const on = a.t < 1 && !rig.reducedMotion
    g.current.visible = on
    light.current.intensity = on ? (1 - a.t) ** 3 * 7 : 0
    if (!on) return
    color.setHSL((rig.goal ?? rig).hue % 1, 0.85, 0.65)
    light.current.color.copy(color)
    g.current.parent.getWorldQuaternion(g.current.quaternion).invert().multiply(camera.quaternion)
    g.current.children.forEach((r, i) => {
      const t = Math.max(0, a.t - i * 0.1)
      r.scale.setScalar(0.15 + (1 - (1 - t) ** 3) * (1.15 + i * 0.25))
      r.material.color.copy(color).multiplyScalar(t > 0 ? (1 - Math.min(t * 1.1, 1)) ** 1.6 * (i ? 0.45 : 0.9) : 0)
    })
  })
  return (
    <group position={[0, 1.05, 0]}>
      <group ref={g}>
        <mesh><ringGeometry args={[0.975, 1, 128]} /><meshBasicMaterial color="#000" {...additive} side={THREE.DoubleSide} /></mesh>
        <mesh><ringGeometry args={[0.985, 1, 6]} /><meshBasicMaterial color="#000" {...additive} side={THREE.DoubleSide} /></mesh>
        <mesh><ringGeometry args={[0.99, 1, 128]} /><meshBasicMaterial color="#000" {...additive} side={THREE.DoubleSide} /></mesh>
      </group>
      <pointLight ref={light} position={[0, 0.2, 0.9]} distance={4} decay={1.6} intensity={0} />
    </group>
  )
}
