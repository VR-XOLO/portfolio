// The intro, drawn by one fragment shader on a full-screen triangle.
//
// Realism comes from treating everything as light: the two bodies are far
// brighter than the screen can show, they light the smoke around them with
// inverse-square falloff, and a film-style curve brings the sum back into
// range (which is why cores burn out to white while their edges keep colour).
//
// Output is premultiplied. Alpha is the dark backdrop, colour is light, so when
// the backdrop is gone the remaining light still adds onto the page beneath.

export const VERTEX = `attribute vec2 a; void main() { gl_Position = vec4(a, 0.0, 1.0); }`

export const FRAGMENT = /* glsl */ `
precision highp float;
uniform vec2 uRes;
uniform float uTime;   // seconds, never stops
uniform float uIn;     // 0–1, lights coming up
uniform float uNear;   // 0–1, how close the two bodies are
uniform float uAngle;  // orbit angle
uniform float uSep;    // orbit radius
uniform float uTau;    // seconds since the collision, negative before it
uniform float uFront;  // radius of the shock front

const vec3 RED = vec3(1.0, 0.085, 0.07);
const vec3 BLUE = vec3(0.07, 0.24, 1.0);
const vec3 PURPLE = vec3(0.42, 0.13, 1.0);
const vec3 BACKDROP = vec3(0.0431, 0.0471, 0.0588); // --bg
const float TILT = 0.3; // the orbit is seen almost edge-on
const float BODY = 0.068;

float hash(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
const mat2 TURN = mat2(1.62, 1.18, -1.18, 1.62);
float fbm3(vec2 p) { float s = 0.0, a = 0.55; for (int i = 0; i < 3; i++) { s += a * noise(p); p = TURN * p; a *= 0.5; } return s; }
float fbm5(vec2 p) { float s = 0.0, a = 0.5; for (int i = 0; i < 5; i++) { s += a * noise(p); p = TURN * p; a *= 0.5; } return s; }
float smoke(vec2 q) {
  vec2 w = vec2(fbm3(q + uTime * 0.06), fbm3(q + 5.2 - uTime * 0.05));
  return smoothstep(0.28, 0.85, fbm5(q + 1.7 * w));
}

// light from a point at l, scattered toward us by smoke of density d
vec3 scatter(vec3 color, vec2 l, vec2 p, vec2 q, float d) {
  vec2 v = l - p;
  float d2 = dot(v, v);
  float shadow = smoke(q + v / sqrt(d2 + 1e-4) * 0.16); // smoke in the way
  return color * d * clamp(0.36 + (d - shadow) * 1.9, 0.03, 1.6) / (d2 * 34.0 + 0.4);
}

// a ball of plasma: burnt-out core, boiling surface, thin corona
vec3 body(vec3 color, vec2 c, float size, vec2 p, float seed) {
  vec2 v = (p - c) / size;
  float r = length(v);
  if (r > 9.0) return vec3(0.0);
  float z = sqrt(max(1.0 - r * r, 0.0));
  float boil = fbm3(v / (0.55 + z) * 2.2 + seed + uTime * vec2(0.9, -0.6));
  float disc = smoothstep(1.0, 0.8, r);
  float rays = fbm3(v / (r + 0.3) * 2.2 + seed - uTime * 0.5);
  float corona = exp(-r * 1.5) * (0.5 + 1.6 * rays * rays) * smoothstep(9.0, 4.0, r);
  float cells = pow(1.0 - abs(2.0 * boil - 1.0), 6.0); // bright filaments on the surface
  float limb = pow(1.0 - z, 2.0);
  return color * (disc * (0.25 + 2.2 * boil * boil + cells * 2.4 + limb * 1.6) + corona * 2.6 * smoothstep(0.55, 1.1, r))
    + mix(color, vec3(1.0), 0.6) * (exp(-r * r * 9.0) * 5.0 + disc * cells * 0.5);
}

// gas drawn out behind a body along its orbit
float stream(vec2 plane, float angle) {
  float rho = length(plane);
  float behind = mod(angle - atan(plane.y, plane.x), 6.28318);
  float path = uSep * (1.0 + behind * 0.09);
  float width = 0.012 + behind * 0.022;
  float x = (rho - path) / width;
  float grain = 0.35 + 1.3 * fbm3(vec2(behind * 5.0 - uTime * 3.0, rho * 46.0));
  return exp(-x * x) * exp(-behind * 1.25) * smoothstep(0.0, 0.35, behind) * grain;
}

void main() {
  vec2 p = (gl_FragCoord.xy - 0.5 * uRes) / min(uRes.x, uRes.y);
  float r = length(p);
  float tau = max(uTau, 0.0);

  // the smoke is dragged around the pair, then thrown outward by the blast
  float drag = uNear * 1.1 * exp(-r * 5.0);
  vec2 s = mat2(cos(drag), -sin(drag), sin(drag), cos(drag)) * p;
  vec2 q = s * 2.6 / (1.0 + tau * 0.7) + 3.7;
  float d = smoke(q);

  vec3 light = vec3(0.0);
  float alpha = 1.0;

  if (uTau < 0.0) {
    vec2 dir = vec2(cos(uAngle), sin(uAngle));
    vec2 a = vec2(dir.x, dir.y * TILT) * uSep;
    float za = 1.0 - dir.y * 0.3, zb = 1.0 + dir.y * 0.3; // nearer is larger
    float power = uIn * (0.75 + uNear * 0.9);
    light += scatter(RED, a, p, q, d) * power * za;
    light += scatter(BLUE, -a, p, q, d) * power * 1.25 * zb;
    vec2 plane = vec2(p.x, p.y / TILT);
    float pull = uIn * smoothstep(0.02, 0.4, uNear + 0.15);
    light += RED * stream(plane, uAngle) * 3.2 * pull;
    light += BLUE * stream(plane, uAngle + 3.14159) * 4.0 * pull;
    float shrink = BODY * mix(1.0, 0.62, uNear);
    light += body(RED, a, shrink * za, p, 1.0) * uIn;
    light += body(BLUE, -a, shrink * zb, p, 7.0) * uIn;
    // where the two lights overlap they already read as purple
    light += PURPLE * exp(-r * r * 90.0) * uNear * uNear * uNear * 5.0;
  } else {
    // the front is ragged: denser smoke holds it back
    float wrinkle = (fbm5(p / (r + 0.12) * 1.7 + 9.0) - 0.5) * 0.3 + (d - 0.4) * 0.1;
    float edge = r - uFront * (1.0 + wrinkle);
    float thick = 0.018 + uFront * 0.1;
    float shell = edge > 0.0 ? exp(-edge / (thick * 0.16)) : exp(edge / thick);
    float cool = exp(-tau * 2.6);
    float strands = 0.3 + 1.7 * pow(1.0 - abs(2.0 * fbm5(q * 2.4 + 4.0) - 1.0), 5.0);
    vec3 hot = mix(PURPLE, vec3(0.85, 0.78, 1.0), cool * 0.55);
    light += hot * shell * strands * (0.5 + 5.0 * cool);
    // the flash itself, then the hot gas it leaves behind
    light += mix(PURPLE, vec3(1.0), 0.3) * exp(-tau * 13.0) * 0.05 / (r * r + 0.012) * exp(-r * 2.6);
    light += PURPLE * d * exp(-r * r * 5.0 / (0.15 + uFront * uFront)) * 2.6 * exp(-tau * 4.2);
    // smoke outside the front is lit by the blast
    light += PURPLE * d * step(0.0, edge) * 0.5 * exp(-tau * 2.5) / (edge * edge * 14.0 + 0.3);
    // short horizontal flare, as a real lens would give
    light += vec3(0.5, 0.42, 1.0) * exp(-abs(p.y) * 170.0) * exp(-abs(p.x) * 3.2) * exp(-tau * 9.0) * 2.2;
    alpha = smoothstep(-thick * 1.6, 0.0, edge);
    light *= mix(smoothstep(-0.5, -0.05, edge), 1.0, exp(-tau * 5.0));
  }

  // film response: very bright colour bleeds toward white, then rolls off
  light += dot(light, vec3(0.3, 0.45, 0.25)) * 0.05;
  light += vec3(max(max(light.r, light.g), light.b)) * 0.035;
  light = pow(1.0 - exp(-light * 1.15), vec3(1.0 / 2.2));
  // toe: keep the unlit parts of the frame properly dark
  light = max(light - 0.05, 0.0) / 0.95;
  // sensor noise, which also hides banding in the dark gradients
  float grain = (hash(gl_FragCoord.xy + fract(uTime * 7.13) * 619.0) - 0.5) * 0.028;
  vec3 col = BACKDROP * alpha + light;
  col += grain * max(alpha, min(1.0, light.b));
  gl_FragColor = vec4(clamp(col, 0.0, 1.0), alpha);
}`
