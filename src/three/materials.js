import * as THREE from 'three'

// One physically based material for the whole character. The model's palette
// texture has one column per part, so the shader knows whether it is shading
// cloth, skin, hair, the blindfold or boots, and gives each its own response:
//   cloth  woven grain + sheen     skin  soft, with warm light bleeding through
//   hair   satin, brighter edges   band  smoother, tighter highlight
// `uBreath` swells the chest, `uSway` moves the hair tips.
export const shared = {
  uTime: { value: 0 },
  uBreath: { value: 0 },
  uSway: { value: new THREE.Vector2() },
}

export function createCharacterMaterial(source) {
  const m = new THREE.MeshPhysicalMaterial({
    map: source.map,
    vertexColors: true,
    roughness: 0.8,
    metalness: 0,
    sheen: 0.55,
    sheenRoughness: 0.38,
    sheenColor: new THREE.Color('#39415e'),
  })
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, shared)
    s.vertexShader = s.vertexShader
      .replace('#include <common>', `#include <common>
        varying vec3 vBind;
        uniform float uTime, uBreath;
        uniform vec2 uSway;`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        vBind = position;
        #ifdef IS_BODY
          float chest = smoothstep(1.02, 1.26, position.y) * (1.0 - smoothstep(1.34, 1.46, position.y));
          transformed += normal * chest * uBreath * smoothstep(-0.02, 0.08, position.z);
        #endif
        #ifdef IS_HEAD
          if (floor(uv.x * 64.0) == 41.0) {
            float tip = smoothstep(1.70, 1.88, position.y);
            vec2 idle = vec2(sin(uTime * 1.3 + position.x * 18.0), cos(uTime * 1.1 + position.z * 16.0)) * 0.0022;
            transformed.xz += (uSway + idle) * tip;
          }
        #endif`)
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', `#include <common>
        varying vec3 vBind;
        float hash3(vec3 p) { p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
        float noise3(vec3 x) {
          vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
          return mix(mix(mix(hash3(i), hash3(i + vec3(1,0,0)), f.x), mix(hash3(i + vec3(0,1,0)), hash3(i + vec3(1,1,0)), f.x), f.y),
                     mix(mix(hash3(i + vec3(0,0,1)), hash3(i + vec3(1,0,1)), f.x), mix(hash3(i + vec3(0,1,1)), hash3(i + vec3(1,1,1)), f.x), f.y), f.z);
        }
        float part; bool isSkin, isHair, isBand, isBoot, isCloth;`)
      .replace('#include <map_fragment>', `#include <map_fragment>
        part = floor(vMapUv.x * 64.0);
        isSkin = part == 14.0; isHair = part == 41.0; isBand = part == 37.0;
        isBoot = part == 30.0 || part == 22.0 || part == 26.0;
        isCloth = !isSkin && !isHair && !isBand && !isBoot && part != 33.0;
        if (isHair) diffuseColor.rgb = pow(diffuseColor.rgb, vec3(0.62)) * vec3(1.02, 1.02, 1.05);`)
      .replace('#include <roughnessmap_fragment>', `
        float roughnessFactor = roughness;
        float grain = noise3(vBind * 420.0);
        if (isCloth) roughnessFactor = 0.52 + 0.16 * grain;
        if (isSkin) roughnessFactor = 0.52;
        if (isHair) roughnessFactor = 0.42;
        if (isBand) roughnessFactor = 0.6;
        if (isBoot) roughnessFactor = 0.34 + 0.1 * grain;`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        if (isCloth || isHair) {
          // fine surface relief: weave on cloth, strands along the hair locks
          float h = isCloth ? grain * 0.00045 + noise3(vBind * 34.0) * 0.0016
                            : noise3(vBind * vec3(260.0, 30.0, 260.0)) * 0.0011;
          vec3 px = dFdx(-vViewPosition), py = dFdy(-vViewPosition);
          vec3 r1 = cross(py, normal), r2 = cross(normal, px);
          float det = dot(px, r1);
          vec3 g = sign(det) * (dFdx(h) * r1 + dFdy(h) * r2);
          normal = normalize(abs(det) * normal - g);
        }`)
      .replace('#include <lights_physical_fragment>', `#include <lights_physical_fragment>
        #ifdef USE_SHEEN
          if (!isCloth) material.sheenColor = vec3(0.0);
        #endif`)
      .replace('#include <opaque_fragment>', `
        float edge = pow(1.0 - saturate(dot(normal, normalize(vViewPosition))), 3.0);
        float lit = saturate(dot(outgoingLight, vec3(0.6)));
        if (isSkin) outgoingLight += vec3(0.55, 0.16, 0.10) * edge * lit + diffuseColor.rgb * vec3(0.045, 0.02, 0.016);
        if (isHair) outgoingLight += vec3(0.62, 0.70, 0.86) * edge * lit * 0.7;
        #include <opaque_fragment>`)
  }
  return m
}

// Same shader source, but with the body- or head-only vertex motion compiled in.
export function variant(material, define) {
  const m = material.clone()
  m.onBeforeCompile = material.onBeforeCompile
  m.defines = { ...m.defines, [define]: '' }
  return m
}
