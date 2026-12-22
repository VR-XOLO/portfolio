// Turns the three static pose files (gojo-wave / gojo-point / gojo-present.glb)
// into one rigged character: public/models/gojo-rig.glb
//
//   npm i --no-save @gltf-transform/core @gltf-transform/extensions @gltf-transform/functions meshoptimizer
//   node scripts/build-rig.mjs
//
// All three files share one body, posed differently, so the skeleton can be
// solved from them:
//   • torso + legs and the head are rigid pieces → best-fit rotations per pose
//   • the sleeve is a tube → its centreline gives shoulder, elbow and wrist
//   • one arm is skinned to that chain; folds that skinning can't reproduce are
//     stored as morph targets, so every original pose is still matched
//   • each trouser leg is a tube too → hip, knee and ankle, skinned to thigh,
//     shin and foot
//   • hands are sculpted per pose, so each pose keeps its own hand
// Everything is stored for the right arm (−x); the page mirrors it for the left.
// Pose data (joint positions / rotations) goes into the scene's `extras`.
import { fileURLToPath } from 'node:url'
import { Document, NodeIO } from '@gltf-transform/core'
import { ALL_EXTENSIONS, EXTMeshoptCompression } from '@gltf-transform/extensions'
import { reorder, quantize, weld } from '@gltf-transform/functions'
import { MeshoptDecoder, MeshoptEncoder } from 'meshoptimizer'

const DIR = fileURLToPath(new URL('../public/models/', import.meta.url))
const FILES = ['wave', 'point', 'present']
const ARM_POSES = ['wave', 'point', 'present', 'pocket']

// ── small maths kit
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]]
const mul = (a, s) => [a[0] * s, a[1] * s, a[2] * s]
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
const len = (a) => Math.hypot(a[0], a[1], a[2])
const unit = (a) => mul(a, 1 / (len(a) || 1))
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
const mean = (P) => mul(P.reduce(add, [0, 0, 0]), 1 / P.length)
const lerp = (a, b, t) => add(mul(a, 1 - t), mul(b, t))
const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t) }
const mirror = (p) => [-p[0], p[1], p[2]]
const conj = ([x, y, z, w]) => [-x, -y, -z, w]
const qmul = (a, b) => [a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0], a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3], a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]]
const rot = ([x, y, z, w], v) => { const t = mul(cross([x, y, z], v), 2); return add(add(v, mul(t, w)), cross([x, y, z], t)) }
const mirrorQ = ([x, y, z, w]) => [x, -y, -z, w]
function basisQ(x, y, z) {
  const [a, b, c] = [x, y, z], t = a[0] + b[1] + c[2]
  let q
  if (t > 0) { const s = Math.sqrt(t + 1) * 2; q = [(b[2] - c[1]) / s, (c[0] - a[2]) / s, (a[1] - b[0]) / s, s / 4] }
  else if (a[0] > b[1] && a[0] > c[2]) { const s = Math.sqrt(1 + a[0] - b[1] - c[2]) * 2; q = [s / 4, (b[0] + a[1]) / s, (c[0] + a[2]) / s, (b[2] - c[1]) / s] }
  else if (b[1] > c[2]) { const s = Math.sqrt(1 + b[1] - a[0] - c[2]) * 2; q = [(b[0] + a[1]) / s, s / 4, (c[1] + b[2]) / s, (c[0] - a[2]) / s] }
  else { const s = Math.sqrt(1 + c[2] - a[0] - b[1]) * 2; q = [(c[0] + a[2]) / s, (c[1] + b[2]) / s, s / 4, (a[1] - b[0]) / s] }
  return q
}
// best rotation + translation taking P onto Q (Horn's method)
function rigid(P, Q) {
  const a = mean(P), b = mean(Q), S = [[0, 0, 0], [0, 0, 0], [0, 0, 0]]
  P.forEach((p, i) => { const u = sub(p, a), v = sub(Q[i], b); for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) S[r][c] += u[r] * v[c] })
  const [[xx, xy, xz], [yx, yy, yz], [zx, zy, zz]] = S
  const N = [[xx + yy + zz, yz - zy, zx - xz, xy - yx], [yz - zy, xx - yy - zz, xy + yx, zx + xz], [zx - xz, xy + yx, -xx + yy - zz, yz + zy], [xy - yx, zx + xz, yz + zy, -xx - yy + zz]]
  const shift = N.flat().reduce((s, x) => s + Math.abs(x), 0) * 0.3
  let v = [1, 0.1, 0.2, 0.3]
  for (let k = 0; k < 3000; k++) { v = N.map((r, i) => r.reduce((s, x, j) => s + x * v[j], shift * v[i])); const l = Math.hypot(...v); v = v.map((x) => x / l) }
  const q = [v[1], v[2], v[3], v[0]]
  return { q, t: sub(b, rot(q, a)) }
}
const apply = (T, p) => add(rot(T.q, p), T.t)
const unapply = (T, p) => rot(conj(T.q), sub(p, T.t))

// ── load
await MeshoptDecoder.ready
await MeshoptEncoder.ready
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.decoder': MeshoptDecoder, 'meshopt.encoder': MeshoptEncoder })
let palette
async function readPose(name) {
  const doc = await io.read(`${DIR}gojo-${name}.glb`)
  if (name === 'wave') palette = doc.getRoot().listTextures().map((t) => ({ name: t.getName(), image: t.getImage(), mime: t.getMimeType() }))
  const out = {}
  for (const node of doc.getRoot().listNodes()) {
    if (!node.getMesh()) continue
    const p = node.getMesh().listPrimitives()[0], M = node.getWorldMatrix()
    const get = (s) => { const a = p.getAttribute(s); return a && Array.from({ length: a.getCount() }, (_, i) => a.getElement(i, [])) }
    const xf = (e, w) => [0, 1, 2].map((k) => M[k] * e[0] + M[4 + k] * e[1] + M[8 + k] * e[2] + M[12 + k] * w)
    out[node.getMesh().getName()] = { pos: get('POSITION').map((e) => xf(e, 1)), nor: get('NORMAL').map((e) => unit(xf(e, 0))), uv: get('TEXCOORD_0'), col: get('COLOR_0'), idx: [...p.getIndices().getArray()] }
  }
  return out
}
const src = Object.fromEntries(await Promise.all(FILES.map(async (f) => [f, await readPose(f)])))

// connected pieces of one mesh, in first-use order
function pieces(o) {
  const par = o.pos.map((_, i) => i), at = new Map()
  const find = (i) => { while (par[i] !== i) i = par[i] = par[par[i]]; return i }
  o.pos.forEach((p, i) => { const k = p.map((x) => x.toFixed(4)).join(); at.has(k) ? (par[find(i)] = find(at.get(k))) : at.set(k, i) })
  for (let c = 0; c < o.idx.length; c += 3) { par[find(o.idx[c])] = find(o.idx[c + 1]); par[find(o.idx[c + 1])] = find(o.idx[c + 2]) }
  const groups = new Map()
  for (let c = 0; c < o.idx.length; c += 3) { const r = find(o.idx[c]); if (!groups.has(r)) groups.set(r, { tri: [] }); groups.get(r).tri.push(o.idx[c], o.idx[c + 1], o.idx[c + 2]) }
  return [...groups.values()].map((g) => {
    const verts = [...new Set(g.tri)], map = new Map(verts.map((v, k) => [v, k])), pos = verts.map((v) => o.pos[v])
    return { pos, nor: verts.map((v) => o.nor[v]), uv: verts.map((v) => o.uv[v]), col: o.col ? verts.map((v) => o.col[v]) : verts.map(() => [1, 1, 1, 1]), idx: g.tri.map((v) => map.get(v)), c: mean(pos), pal: Math.floor(o.uv[verts[0]][0] * 64) }
  })
}
const mapGeo = (g, fp, fn, flip) => ({ ...g, pos: g.pos.map(fp), nor: g.nor.map(fn), idx: flip ? g.idx.map((_, i) => g.idx[i - (i % 3) + [0, 2, 1][i % 3]]) : g.idx })
const mirrorGeo = (g) => mapGeo(g, mirror, mirror, true)
const merge = (gs) => { const o = { pos: [], nor: [], uv: [], col: [], idx: [] }; for (const g of gs) { const b = o.pos.length; for (const k of ['pos', 'nor', 'uv', 'col']) for (const v of g[k]) o[k].push(v); for (const i of g.idx) o.idx.push(i + b) } return o }

// ── body and head
const P = Object.fromEntries(FILES.map((f) => [f, { U: pieces(src[f].Uniform), H: pieces(src[f].Head) }]))
const near = (a, b) => Math.abs(a.length - b) < b * 0.15
const isTorso = (g) => g.pal === 2 && g.pos.length > 2500
const triKey = (g) => g.idx.length
const torso = Object.fromEntries(FILES.map((f) => [f, P[f].U.find(isTorso)]))
// the skull: biggest skin piece above the collar
const skull = Object.fromEntries(FILES.map((f) => [f, P[f].U.filter((g) => g.pal === 37).sort((a, b) => b.pos.length - a.pos.length)[0]]))
const fitTo = (A, B) => { // corners correspond by triangle order
  if (triKey(A) !== triKey(B)) throw new Error('piece topology differs')
  return rigid(A.idx.map((i) => A.pos[i]), B.idx.map((i) => B.pos[i]))
}
const T = { wave: { q: [0, 0, 0, 1], t: [0, 0, 0] }, point: fitTo(torso.wave, torso.point), present: fitTo(torso.wave, torso.present) }
const TH = { wave: T.wave, point: fitTo(skull.wave, skull.point), present: fitTo(skull.wave, skull.present) }

// ── arms, in the torso's own space, all as right arms
const isSleeve = (g) => g.pal === 2 && near(g.pos, 1736) && g.c[1] > 1
const inTorso = (f, g, flip) => { const a = mapGeo(g, (p) => unapply(T[f], p), (n) => rot(conj(T[f].q), n)); return flip ? mirrorGeo(a) : a }
const armOf = (f, side) => { // side: +1 / −1 in torso space
  const flip = side > 0
  const L = (g) => unapply(T[f], g.c)
  const all = [...P[f].U, ...P[f].H]
  const sleeve = P[f].H.filter(isSleeve).find((g) => Math.sign(L(g)[0]) === side)
  const cuff = P[f].U.filter((g) => g.pal === 6 && g.pos.length >= 170 && g.pos.length <= 200).find((g) => Math.sign(L(g)[0]) === side)
  const hand = all.filter((g) => g.pal === 14 && g !== sleeve && len(sub(g.c, cuff.c)) < 0.2 && g.c[1] < 1.6 && Math.abs(L(g)[0]) > 0.07)
  return { sleeve: inTorso(f, sleeve, flip), cuff: inTorso(f, cuff, flip), hand: merge(hand.map((g) => inTorso(f, g, flip))), used: [sleeve, cuff, ...hand] }
}
const arms = { wave: armOf('wave', -1), point: armOf('point', 1), present: armOf('present', -1), pocket: armOf('wave', 1) }

// centreline of the tube: split it by distance along the surface from the cuff
function centreline(s, cuffC) {
  const n = s.pos.length, adj = Array.from({ length: n }, () => [])
  for (let c = 0; c < s.idx.length; c += 3) for (let k = 0; k < 3; k++) { const a = s.idx[c + k], b = s.idx[c + ((k + 1) % 3)], l = len(sub(s.pos[a], s.pos[b])); adj[a].push([b, l]); adj[b].push([a, l]) }
  const at = new Map(); s.pos.forEach((p, i) => { const k = p.map((x) => x.toFixed(4)).join(); if (at.has(k)) { adj[i].push([at.get(k), 0]); adj[at.get(k)].push([i, 0]) } else at.set(k, i) })
  const d = Array(n).fill(Infinity)
  let q = s.pos.map((p, i) => [len(sub(p, cuffC)), i]).sort((a, b) => a[0] - b[0]).slice(0, 40).map((x) => x[1])
  q.forEach((i) => (d[i] = 0))
  while (q.length) { const nx = new Set(); for (const i of q) for (const [j, l] of adj[i]) if (d[i] + l < d[j] - 1e-9) { d[j] = d[i] + l; nx.add(j) } q = [...nx] }
  const max = Math.max(...d.filter(Number.isFinite)), B = 22, bins = Array.from({ length: B }, () => [])
  s.pos.forEach((p, i) => bins[Math.min(B - 1, Math.floor((d[i] / max) * B))].push(p))
  return { line: bins.map(mean), along: d.map((x) => x / max) }
}
const lineFit = (pts) => { const c = mean(pts); return { c, d: unit(sub(pts.at(-1), pts[0])) } }
const joints = {}
for (const k of ARM_POSES) {
  const { sleeve, cuff } = arms[k]
  const { line, along } = centreline(sleeve, cuff.c = mean(cuff.pos))
  sleeve.along = along
  // elbow = where the forearm line and the upper-arm line meet
  const f = lineFit(line.slice(2, 8)), u = lineFit(line.slice(12, 18))
  const w0 = sub(f.c, u.c), b = dot(f.d, u.d), D = dot(f.d, w0), E = dot(u.d, w0), den = 1 - b * b
  const elbow = lerp(add(f.c, mul(f.d, (b * E - D) / den)), add(u.c, mul(u.d, (E - b * D) / den)), 0.5)
  joints[k] = { wrist: cuff.c, elbow, shoulder: line[19] }
}
// bone frames: y along the bone, x = the elbow's hinge axis
for (const k of ARM_POSES) {
  const j = joints[k], up = unit(sub(j.elbow, j.shoulder)), fo = unit(sub(j.wrist, j.elbow))
  const hinge = unit(cross(up, fo)), frame = (y) => basisQ(hinge, y, cross(hinge, y))
  j.qu = frame(up); j.qf = frame(fo)
  j.lu = len(sub(j.elbow, j.shoulder)); j.lf = len(sub(j.wrist, j.elbow))
  j.bend = Math.acos(dot(up, fo)) * 57.3
}
console.table(Object.fromEntries(ARM_POSES.map((k) => [k, { ...Object.fromEntries(['shoulder', 'elbow', 'wrist'].map((n) => [n, joints[k][n].map((x) => x.toFixed(3)).join(' ')])), upper: len(sub(joints[k].elbow, joints[k].shoulder)).toFixed(3), fore: len(sub(joints[k].wrist, joints[k].elbow)).toFixed(3), bend: joints[k].bend.toFixed(0) }])))

// ── skin the wave sleeve to the chain, then wrap it onto the other sculpts
const J0 = joints.wave, base = arms.wave.sleeve
const foreW = base.along.map((a) => 1 - smooth(0.34, 0.6, a))
// bones also stretch along their length: the pocketed arm is sculpted shorter
const bone = (k) => ({ u: { q0: J0.qu, q: joints[k].qu, s: joints[k].lu / J0.lu, from: J0.shoulder, to: joints[k].shoulder }, f: { q0: J0.qf, q: joints[k].qf, s: joints[k].lf / J0.lf, from: J0.elbow, to: joints[k].elbow } })
const boneV = (b, v) => { const l = rot(conj(b.q0), v); return rot(b.q, [l[0], l[1] * b.s, l[2]]) }
const boneP = (b, p) => add(boneV(b, sub(p, b.from)), b.to)
const closest = (p, g) => { // nearest point on a triangle mesh
  let best = Infinity, out = p
  for (let c = 0; c < g.idx.length; c += 3) {
    const A = g.pos[g.idx[c]], B = g.pos[g.idx[c + 1]], C = g.pos[g.idx[c + 2]]
    const ab = sub(B, A), ac = sub(C, A), ap = sub(p, A), d1 = dot(ab, ap), d2 = dot(ac, ap)
    let q
    if (d1 <= 0 && d2 <= 0) q = A
    else {
      const bp = sub(p, B), d3 = dot(ab, bp), d4 = dot(ac, bp), cp = sub(p, C), d5 = dot(ab, cp), d6 = dot(ac, cp)
      const vc = d1 * d4 - d3 * d2, vb = d5 * d2 - d1 * d6, va = d3 * d6 - d5 * d4
      if (d3 >= 0 && d4 <= d3) q = B
      else if (vc <= 0 && d1 >= 0 && d3 <= 0) q = add(A, mul(ab, d1 / (d1 - d3)))
      else if (d6 >= 0 && d5 <= d6) q = C
      else if (vb <= 0 && d2 >= 0 && d6 <= 0) q = add(A, mul(ac, d2 / (d2 - d6)))
      else if (va <= 0 && d4 - d3 >= 0 && d5 - d6 >= 0) q = add(B, mul(sub(C, B), (d4 - d3) / (d4 - d3 + d5 - d6)))
      else { const s = 1 / (va + vb + vc); q = add(A, add(mul(ab, vb * s), mul(ac, vc * s))) }
    }
    const d = sub(p, q), e = dot(d, d)
    if (e < best) { best = e; out = q }
  }
  return out
}
const weldKey = (p) => p.map((x) => x.toFixed(4)).join()
const seam = new Map(); base.pos.forEach((p, i) => { const k = weldKey(p); seam.has(k) ? seam.get(k).push(i) : seam.set(k, [i]) })
const weldOf = base.pos.map((p) => seam.get(weldKey(p))[0])
const nbr = base.pos.map(() => new Set()); base.idx.forEach((v, i) => { const w = base.idx[i - (i % 3) + ((i + 1) % 3)]; nbr[weldOf[v]].add(weldOf[w]); nbr[weldOf[w]].add(weldOf[v]) })
const normals = (pos) => {
  const n = pos.map(() => [0, 0, 0])
  for (let c = 0; c < base.idx.length; c += 3) { const t = [0, 1, 2].map((k) => weldOf[base.idx[c + k]]), f = cross(sub(pos[t[1]], pos[t[0]]), sub(pos[t[2]], pos[t[0]])); t.forEach((v) => (n[v] = add(n[v], f))) }
  return n.map((_, i) => unit(n[weldOf[i]]))
}
const n0 = normals(base.pos)
const morphs = ARM_POSES.slice(1).map((k) => {
  const { u, f } = bone(k)
  const skin = (p, w) => lerp(boneP(u, p), boneP(f, p), w)
  const posed = base.pos.map((p, i) => skin(p, foreW[i]))
  let delta = posed.map((p) => sub(closest(p, arms[k].sleeve), p))
  // relax the wrap so vertices don't bunch up where the two shapes differ most
  for (let it = 0; it < 4; it++) delta = delta.map((d, i) => { const s = [...nbr[weldOf[i]]]; return s.length ? lerp(d, mean(s.map((j) => delta[j])), 0.5) : d })
  const off = delta.map(len).sort((a, b) => a - b)
  console.log(k, 'corrective median', off[off.length >> 1].toFixed(4), 'p95', off[Math.floor(off.length * 0.95)].toFixed(4))
  const target = posed.map((p, i) => add(p, delta[i])), nt = normals(target)
  // store in bind space: undo the blended bone transform (3×3 solve)
  const dp = [], dn = []
  base.pos.forEach((p, i) => {
    const w = foreW[i], col = [[1, 0, 0], [0, 1, 0], [0, 0, 1]].map((e) => lerp(boneV(u, e), boneV(f, e), w)), det = dot(col[0], cross(col[1], col[2]))
    const solve = (v) => [dot(v, cross(col[1], col[2])) / det, dot(col[0], cross(v, col[2])) / det, dot(col[0], cross(col[1], v)) / det]
    dp.push(Math.abs(det) > 0.05 ? solve(delta[i]) : [0, 0, 0])
    dn.push(sub(unit(solve(nt[i])), n0[i]))
  })
  return { dp, dn }
})

// ── write the glb
const doc = new Document(), buf = doc.createBuffer()
const [colorTex, mrTex] = ['PaletteBaseColor', 'PaletteMetallicRoughness'].map((n) => { const t = palette.find((x) => x.name === n); return doc.createTexture(n).setImage(t.image).setMimeType(t.mime) })
const mat = doc.createMaterial('Gojo').setBaseColorTexture(colorTex).setMetallicRoughnessTexture(mrTex).setRoughnessFactor(1).setMetallicFactor(1)
for (const i of [mat.getBaseColorTextureInfo(), mat.getMetallicRoughnessTextureInfo()]) i.setMinFilter(9728).setMagFilter(9728)
const scene = doc.createScene('Gojo')
const acc = (rows, type) => doc.createAccessor().setType(type).setArray(new Float32Array(rows.flat())).setBuffer(buf)
function addMesh(name, g, extra) {
  const prim = doc.createPrimitive().setMaterial(mat).setIndices(doc.createAccessor().setType('SCALAR').setArray(new Uint32Array(g.idx)).setBuffer(buf))
    .setAttribute('POSITION', acc(g.pos, 'VEC3')).setAttribute('NORMAL', acc(g.nor, 'VEC3')).setAttribute('TEXCOORD_0', acc(g.uv, 'VEC2')).setAttribute('COLOR_0', acc(g.col.map((c) => c.slice(0, 3)), 'VEC3'))
  extra?.(prim)
  scene.addChild(doc.createNode(name).setMesh(doc.createMesh(name).addPrimitive(prim)))
}
const used = new Set([...arms.wave.used, ...arms.pocket.used])
// the trouser pocket's flap and trim only exist on one side and would hang open
// when that hand leaves the pocket
const isFlap = (g) => g.c[0] > 0.05 && g.c[1] > 0.84 && g.c[1] < 0.97 && g.c[2] > 0.04 && ((g.pal === 18 && g.pos.length < 200) || (g.pal === 10 && g.pos.length < 25))
const all = [...P.wave.U, ...P.wave.H].filter((g) => !used.has(g) && !isFlap(g))
const isHead = (g) => g.c[1] > 1.57

// ── legs: trousers are one tube per leg, so hip, knee and ankle can be read off
// them. Joints: 0 pelvis, 1 chest, then thigh / shin / foot for right and left.
const bodyParts = all.filter((g) => !isHead(g))
const isLeg = (g) => g.pal === 18 && near(g.pos, 1980)
const tubeAt = (g, y) => { const s = g.pos.filter((p) => Math.abs(p[1] - y) < 0.03), mid = (k) => (Math.min(...s.map((p) => p[k])) + Math.max(...s.map((p) => p[k]))) / 2; return [mid(0), y, mid(2)] }
const legs = Object.fromEntries(bodyParts.filter(isLeg).map((g) => [g.c[0] < 0 ? 'R' : 'L', { hip: tubeAt(g, 0.87), knee: tubeAt(g, 0.5), ankle: tubeAt(g, 0.13) }]))
if (!legs.R || !legs.L) throw new Error('legs not found')
for (const l of Object.values(legs)) l.ankle[1] = 0.1
function bodyWeights(g, [x, y]) {
  const top = Math.max(...g.pos.map((p) => p[1])), w = Array(8).fill(0)
  if (g.pal === 18 && !isLeg(g)) { // seat of the trousers: gives a little with each thigh
    const k = 0.6 * (1 - smooth(0.8, 0.92, y)), r = 1 - smooth(-0.05, 0.05, x)
    w[0] = 1 - k; w[2] = k * r; w[5] = k * (1 - r)
  } else if (top < 0.97) { // trouser legs, stripes, pocket trim, boots
    const b = g.c[0] < 0 ? 2 : 5
    const thigh = 1 - smooth(0.79, 0.94, y), shin = 1 - smooth(0.42, 0.57, y), foot = 1 - smooth(0.085, 0.165, y)
    w[0] = 1 - thigh; w[b] = thigh - shin; w[b + 1] = shin - foot; w[b + 2] = foot
  } else { w[1] = smooth(0.88, 1.16, y); w[0] = 1 - w[1] }
  const best = w.map((v, i) => [i, v]).filter((e) => e[1] > 1e-5).sort((p, q) => q[1] - p[1]).slice(0, 4)
  while (best.length < 4) best.push([0, 0])
  return best
}
const bodySkin = bodyParts.flatMap((g) => g.pos.map((p) => bodyWeights(g, p)))
addMesh('body', merge(bodyParts), (prim) => {
  prim.setAttribute('JOINTS_0', doc.createAccessor().setType('VEC4').setArray(new Uint8Array(bodySkin.flatMap((b) => b.map((e) => e[0])))).setBuffer(buf))
  prim.setAttribute('WEIGHTS_0', acc(bodySkin.map((b) => b.map((e) => e[1])), 'VEC4'))
})
addMesh('head', merge(all.filter(isHead)))
const inFore = (k, g) => mapGeo(g, (p) => rot(conj(joints[k].qf), sub(p, joints[k].elbow)), (n) => rot(conj(joints[k].qf), n))
addMesh('cuff', inFore('wave', arms.wave.cuff))
for (const k of ARM_POSES) addMesh(`hand-${k}`, inFore(k, arms[k].hand))
addMesh('sleeve', { ...base, nor: n0 }, (prim) => {
  prim.setAttribute('JOINTS_0', doc.createAccessor().setType('VEC4').setArray(new Uint8Array(base.pos.flatMap(() => [0, 1, 0, 0]))).setBuffer(buf))
  prim.setAttribute('WEIGHTS_0', acc(foreW.map((w) => [1 - w, w, 0, 0]), 'VEC4'))
  for (const m of morphs) prim.addTarget(doc.createPrimitiveTarget().setAttribute('POSITION', acc(m.dp, 'VEC3')).setAttribute('NORMAL', acc(m.dn, 'VEC3')))
})
const r = (a) => a.map((x) => +x.toFixed(5))
const poses = Object.fromEntries(FILES.map((f) => {
  let body = T[f].q, head = qmul(conj(T[f].q), TH[f].q)
  if (f === 'point') { body = mirrorQ(body); head = mirrorQ(head) } // that file raises the left arm
  return [f, { body: r(body), head: r(head) }]
}))
scene.setExtras({ armPoses: ARM_POSES, poses, legs: Object.fromEntries(Object.entries(legs).map(([k, l]) => [k, { hip: r(l.hip), knee: r(l.knee), ankle: r(l.ankle) }])), arms: Object.fromEntries(ARM_POSES.map((k) => { const j = joints[k]; return [k, { shoulder: r(j.shoulder), elbow: r(j.elbow), fore: +j.lf.toFixed(5), qu: r(j.qu), qf: r(j.qf) }] })) })

await doc.transform(weld(), reorder({ encoder: MeshoptEncoder }), quantize({ quantizePosition: 14, quantizeNormal: 10, pattern: /^(?!JOINTS|WEIGHTS)/ }))
doc.createExtension(EXTMeshoptCompression).setRequired(true).setEncoderOptions({ method: EXTMeshoptCompression.EncoderMethod.QUANTIZE })
await io.write(`${DIR}gojo-rig.glb`, doc)
for (const m of doc.getRoot().listMeshes()) console.log(m.getName(), m.listPrimitives()[0].getAttribute('POSITION').getCount())
