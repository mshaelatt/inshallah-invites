/* =========================================================
   3D red velvet theatre curtain (three.js)

   Built in code from the "Red Velvet Theatre Curtain" Blender
   design: two pleated burgundy velvet panels (15 deep folds),
   gold rope tiebacks with tassels, warm key / cool fill / warm rim
   / front lift lighting and AgX tone mapping.

   Live effects: wind, fabric shiver, touch ripples, gold dust.
   On "invite:open" the panels shiver, then part and gather to the
   sides (pinched at the tiebacks) to reveal the page behind.
   If WebGL fails, the CSS velvet curtain stays.
   ========================================================= */
import * as THREE from "three";
import { RoomEnvironment } from "./vendor/RoomEnvironment.js";

const opening = document.getElementById("opening");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const coarse = window.matchMedia("(pointer: coarse)").matches;

// framing (scene units, Y up): curtain spans x −6…6, hem 0.18 → rail 6.95
const FRAME_W = 12.6, FRAME_H = 6.36;
const CENTER = new THREE.Vector3(0, 3.5, 0);

let renderer, scene, camera, clock, dust;
/* curtain style: velvet (the default) or a sheer net curtain (html[data-curtain=sheer], or #sheer in the address) */
let SHEER = document.documentElement.dataset.curtain === "sheer" || /(^#|[#&,])sheer\b/.test(location.hash);
let sheerTint = (window.__archLook && window.__archLook.tint) || [0.88, 0.86, 0.82];
const mats = [], lights = {};
/* opening motion: "slide" (the default: panels slide apart on the rail
   with a gentle sway that settles, then are gathered into the tiebacks; a draped top swag stays put) or "gather" (the first
   motion: panels part and gather at the tiebacks), kept with html[data-motion=gather] or #gather in the address. */
const SLIDE = !(document.documentElement.dataset.motion === "gather" || /(^#|[#&,])gather\b/.test(location.hash));
if (SLIDE) document.documentElement.dataset.motion = "slide";
/* video capture (#capture): the page's own clock (window.__vt) drives the curtain, one frame per call */
const CAPTURE = /(^#|[#&,])capture\b/.test(location.hash);
const now = () => (CAPTURE ? window.__vt || 0 : clock.getElapsedTime());
let ready = false, opened = false, finished = false, openStart = -1;
const pointer = { x: 0, y: 0, sx: 0, sy: 0 };

const shared = {                     // uniforms shared by both velvet panels
  uTime:   { value: 0 },
  uOpen:   { value: 0 },
  uGust:   { value: 1 },
  uJiggle: { value: 0 },
  uRip:    { value: Array.from({ length: 6 }, () => new THREE.Vector4(0, 0, -99, 0)) },  // up to 6 ripples at once
  uPress:  { value: new THREE.Vector4(0, 0, 0, 1.1) },
  uHover:  { value: new THREE.Vector4(0, 0, 0, 1.3) },   // xy = finger/mouse, z = strength, w = radius
  uVel:    { value: new THREE.Vector2(0, 0) },           // finger velocity (scene units / s)
  uSheer:  { value: 0 },
  uMode:   { value: SLIDE ? 1 : 0 },                     // 1 = slide, then tie back
  uSlide:  { value: 0 },                                 // slide along the rail (0–1)
  uSway:   { value: 0 }                                  // the leading edges swing and settle                                  // 1 = sheer net: folds seen edge-on look thicker
};
let ripIdx = 0;
/* hover state: the curtain follows the finger or mouse as it moves over it */
const hover = { x: 0, y: 0, s: 0, target: 0, vx: 0, vy: 0, px: null, py: null, pt: 0, lastRipple: 0 };

/* finger state for the touch-sensitive curtain */
const touch = {
  down: false, id: null,
  startX: 0, startY: 0, lastX: 0, lastY: 0,
  x: 0, y: 0,                 // finger position on the curtain (scene units)
  depth: 0,                   // eased press depth
  drag: 0, dragTarget: 0,     // how far a swipe has drawn the panels apart (0–1)
  moved: false, lastRipple: 0
};
let suppressClick = false;

/* ---------- helpers ---------- */
const clamp01 = (v) => Math.min(1, Math.max(0, v));
const phase = (t, a, b) => clamp01((t - a) / (b - a));
const lin = (r, g, b) => new THREE.Color().setRGB(r, g, b, THREE.LinearSRGBColorSpace);

/* =========================================================
   TEXTURES: velvet colour variation + fine fibre bump
   ========================================================= */
function noiseTexture(size, scale, octaves, contrast, lo, hi) {
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const ctx = c.getContext("2d");
  const img = ctx.createImageData(size, size);
  // tileable value noise
  const grid = (n) => { const g = new Float32Array(n * n); for (let i = 0; i < g.length; i++) g[i] = Math.random(); return g; };
  const layers = [];
  for (let o = 0; o < octaves; o++) { const n = scale << o; layers.push({ n, g: grid(n), w: Math.pow(0.55, o) }); }
  const sm = (t) => t * t * (3 - 2 * t);
  let wsum = 0; layers.forEach((l) => (wsum += l.w));
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    let v = 0;
    for (const { n, g, w } of layers) {
      const fx = (x / size) * n, fy = (y / size) * n;
      const x0 = Math.floor(fx), y0 = Math.floor(fy), tx = sm(fx - x0), ty = sm(fy - y0);
      const x1 = (x0 + 1) % n, y1 = (y0 + 1) % n;
      const a = g[y0 * n + x0], b = g[y0 * n + x1], cc = g[y1 * n + x0], d = g[y1 * n + x1];
      v += w * ((a + (b - a) * tx) + ((cc + (d - cc) * tx) - (a + (b - a) * tx)) * ty);
    }
    v = clamp01(((v / wsum) - 0.5) * contrast + 0.5);
    const out = Math.round((lo + (hi - lo) * v) * 255);
    const i = (y * size + x) * 4;
    img.data[i] = img.data[i + 1] = img.data[i + 2] = out; img.data[i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

/* =========================================================
   MATERIALS (values from the Blender script)
   ========================================================= */
function makeVelvet(colourMap, fibreMap) {
  const m = new THREE.MeshPhysicalMaterial({
    color: lin(0.22, 0.008, 0.025),          // deep burgundy
    roughness: 0.52,
    metalness: 0,
    sheen: 0.72,
    sheenRoughness: 0.36,
    sheenColor: lin(0.62, 0.06, 0.10),       // deep red pile glow (not pink)
    clearcoat: 0.0,
    map: colourMap,                          // restrained fibre colour variation
    bumpMap: fibreMap,
    bumpScale: 0.12,
    side: THREE.DoubleSide,
    envMapIntensity: 0.12
  });
  return m;
}
const goldMat = () => new THREE.MeshStandardMaterial({ color: lin(0.55, 0.32, 0.09), metalness: 0.82, roughness: 0.26, envMapIntensity: 1.4 });

/* =========================================================
   GEOMETRY
   ========================================================= */
// curved pleated panel — same formula as the Blender script (Z-up → Y-up)
function panelGeometry(x0, x1, side, folds = 15) {
  const nx = coarse ? 170 : 220, nz = coarse ? 70 : 90;
  const width = x1 - x0;
  const pos = new Float32Array((nx + 1) * (nz + 1) * 3);
  const uv = new Float32Array((nx + 1) * (nz + 1) * 2);
  const sideAttr = new Float32Array((nx + 1) * (nz + 1)).fill(side);
  let k = 0, q = 0;
  for (let j = 0; j <= nz; j++) {
    const v = j / nz;
    const z = 0.18 + v * 6.55;
    for (let i = 0; i <= nx; i++) {
      const u = i / nx;
      const x = x0 + u * width;
      const ph = 2 * Math.PI * folds * u;
      let y = 0.20 * Math.cos(ph) + 0.035 * Math.sin(2 * ph + 0.7);
      y += 0.018 * Math.sin(2 * Math.PI * 3 * u + 1.2) * (0.35 + 0.65 * v);
      y += 0.025 * Math.sin(2 * Math.PI * u * 2.0) * (1 - v);
      const z2 = z - 0.045 * (1 - v) * (0.5 + 0.5 * Math.cos(ph));
      pos[k++] = x; pos[k++] = z2; pos[k++] = -y;          // Blender (x, y, z) → three (x, z, −y)
      uv[q++] = (x + 6) / 12; uv[q++] = v;
    }
  }
  const idx = [];
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
    const a = j * (nx + 1) + i, b = a + 1, c = a + nx + 2, d = a + nx + 1;
    idx.push(a, b, c, a, c, d);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  g.setAttribute("aSide", new THREE.BufferAttribute(sideAttr, 1));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

/* a draped swag across the top: deepest in the middle, with soft horizontal folds that follow the drape */
function swagGeometry() {
  const nx = 160, nv = 40, W = 6.4, top = 7.0;
  const pos = [], uv = [], idx = [];
  for (let j = 0; j <= nv; j++) {
    const v = j / nv;
    for (let i = 0; i <= nx; i++) {
      const u = i / nx, x = -W + u * 2 * W, r = x / W;
      const depth = 0.55 + 0.95 * (1 - r * r);
      const y = top - v * depth;
      const z = 0.5 + 0.28 * Math.sin(Math.PI * v) * (1 - 0.6 * r * r) + 0.07 * Math.cos(v * Math.PI * 6) * (0.4 + 0.6 * v);
      pos.push(x, y, z); uv.push(u, 1 - v);
    }
  }
  for (let j = 0; j < nv; j++) for (let i = 0; i < nx; i++) {
    const a = j * (nx + 1) + i, b = a + 1, c = a + nx + 2, d = a + nx + 1;
    idx.push(a, c, b, a, d, c);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}
function cylinderBetween(a, b, radius, mat, seg = 32) {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b);
  const len = A.distanceTo(B);
  const m = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, len, seg), mat);
  m.position.copy(A).add(B).multiplyScalar(0.5);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize());
  return m;
}
// Blender coords helper: (x, y, z) → three (x, z, −y)
const B2T = (x, y, z) => [x, z, -y];

function rope(points, radius, mat) {
  const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...B2T(...p))));
  return new THREE.Mesh(new THREE.TubeGeometry(curve, 24, radius, 8, false), mat);
}

/* =========================================================
   VELVET SHADER INJECTION: wind, shiver, ripples, opening
   ========================================================= */
const VERTEX_HEADER = /* glsl */ `
  attribute float aSide;
  uniform float uTime, uOpen, uGust, uJiggle, uMode, uSlide, uSway;
  uniform vec4  uRip[6];         // ripples: xy = point, z = start time, w = strength
  uniform vec4  uPress;          // xy = finger on curtain, z = depth, w = radius
  uniform vec4  uHover;          // xy = finger / mouse, z = strength, w = radius
  uniform vec2  uVel;            // finger velocity

  float lowAt(float y) { return clamp(1.0 - (y - 0.18) / 6.55, 0.0, 1.0); }

  float windAt(vec2 p, float t) {
    float low = lowAt(p.y);
    float amp = pow(low, 1.2) * uGust;
    float w = 0.085 * sin(1.15 * t + p.x * 1.30 + p.y * 0.30)
            + 0.050 * sin(2.10 * t - p.x * 2.55 + p.y * 0.70)
            + 0.026 * sin(3.60 * t + p.x * 4.60 - p.y * 0.45)
            + 0.012 * sin(5.90 * t - p.x * 7.20 + p.y * 0.20);
    w += 0.070 * sin(p.x * 0.85 - t * 1.6) * smoothstep(0.1, 1.0, low);
    float mid = cos(min(abs(p.x) / 6.0, 1.0) * 1.5707963);
    w += 0.13 * sin(t * 0.55) * low * mid;               // breathing billow
    return w * amp;
  }
  float jiggleAt(vec2 p, float t) {
    float low = lowAt(p.y);
    return uJiggle * (0.25 + 0.75 * low) *
           (0.055 * sin(16.0 * t + p.x * 3.1 + p.y * 0.6) +
            0.034 * sin(23.0 * t - p.x * 5.3 + p.y * 1.1));
  }
  float oneRipple(vec2 p, float t, vec4 r) {
    float dt = t - r.z;
    if (dt < 0.0 || dt > 3.0) return 0.0;
    float d = distance(p, r.xy);
    float front = smoothstep(0.0, 0.6, dt * 4.5 - d);
    return r.w * 0.12 * exp(-d * 0.8) * sin(d * 5.0 - dt * 8.5) * exp(-dt * 1.4) * front;
  }
  float rippleAt(vec2 p, float t) {
    float s = 0.0;
    for (int i = 0; i < 6; i++) s += oneRipple(p, t, uRip[i]);
    return s;
  }
  // the velvet swells softly away from a finger or mouse moving over it
  float hoverAt(vec2 p) {
    if (uHover.z <= 0.001) return 0.0;
    vec2 q = (p - uHover.xy) / uHover.w;
    float r2 = dot(q, q);
    return -uHover.z * 0.22 * exp(-r2 * 1.5) + uHover.z * 0.05 * exp(-r2 * 0.4);
  }
  // ...and parts sideways around it, dragged a little in the direction of travel
  vec2 lateralAt(vec2 p) {
    if (uHover.z <= 0.001) return vec2(0.0);
    vec2 q = p - uHover.xy;
    float len = length(q) + 1e-4;
    float r2 = (len * len) / (uHover.w * uHover.w);
    vec2 part = (q / len) * 0.17 * exp(-r2 * 1.3) * min(1.0, len * 3.0);
    vec2 drag = uVel * 0.05 * exp(-r2 * 0.8);
    return (part + drag) * uHover.z;
  }

  // the velvet gives way under a pressing finger, with a soft raised rim around it
  float pressAt(vec2 p) {
    if (uPress.z <= 0.0001) return 0.0;
    vec2 q = (p - uPress.xy) / uPress.w;
    float r2 = dot(q, q);
    return -uPress.z * exp(-r2 * 1.6) + uPress.z * 0.18 * exp(-r2 * 0.45);
  }
  float dispAt(vec2 p, float t) { return windAt(p, t) + jiggleAt(p, t) + rippleAt(p, t) + pressAt(p) + hoverAt(p); }

  // panels part and gather to their outer edge, pinched at the tiebacks
  vec3 openAt(vec3 p) {
    float low = lowAt(p.y);
    if (uMode > 0.5) {
      // slide: the whole panel bunches toward its outer edge on the rail, then is pinched into the tieback
      float pinch = exp(-pow((p.y - 3.75) / 0.9, 2.0));
      float tie = uOpen * uOpen * (3.0 - 2.0 * uOpen);
      float g = uSlide * 0.6 + tie * (0.14 + 0.14 * pinch);
      float edge = aSide * 6.0;
      float dist = abs(p.x - edge);
      vec3 q = p;
      q.x = edge - aSide * dist * (1.0 - g);
      q.z = p.z * (1.0 + 1.4 * g) + 0.22 * tie * (1.0 - 0.6 * pinch);
      q.x += aSide * tie * 0.35 * smoothstep(3.6, 0.6, p.y) * (dist / 6.0);
      // the free (leading) edge and the hem swing a little as the panel travels, then settle
      q.x += aSide * uSway * (0.35 + 0.65 * low) * (1.0 - dist / 6.0) * 6.0;
      return q;
    }
    float e = clamp(uOpen * 1.25 - low * 0.25, 0.0, 1.0);    // hem trails the rail
    e = e * e * (3.0 - 2.0 * e);
    float pinch = exp(-pow((p.y - 3.75) / 0.9, 2.0));
    float g = e * (0.74 + 0.14 * pinch);
    float edge = aSide * 6.0;
    float dist = abs(p.x - edge);
    vec3 q = p;
    q.x = edge - aSide * dist * (1.0 - g);
    q.z = p.z * (1.0 + 1.4 * g) + 0.22 * g * (1.0 - 0.6 * pinch);
    // gathered drape swings out below the tieback
    q.x += aSide * e * 0.35 * smoothstep(3.6, 0.6, p.y) * (dist / 6.0);
    return q;
  }
`;

/* a fine woven net: threads opaque, the gaps between them see-through (used as alpha and bump) */
function netTexture() {
  const n = 128, c = document.createElement("canvas");
  c.width = c.height = n;
  const ctx = c.getContext("2d"), img = ctx.createImageData(n, n);
  const row = Array.from({ length: n }, () => 0.94 + Math.random() * 0.12);   // slubs: some weft threads a little thicker
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const tx = x % 4 < 2, ty = y % 4 < 2;
    let v = tx && ty ? 0.9 : tx || ty ? 0.8 * row[y] : 0.62;
    v = Math.min(1, v + (Math.random() - 0.5) * 0.05);
    const i = (y * n + x) * 4, o = Math.round(v * 255);
    img.data[i] = img.data[i + 1] = img.data[i + 2] = o; img.data[i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(90, 60);
  return tex;
}
let netTex = null;
/* switch both panels between velvet and sheer net (colour as linear rgb) */
function setSheer(on, tint) {
  SHEER = !!on;
  if (tint) sheerTint = tint;
  document.documentElement.dataset.curtain = SHEER ? "sheer" : "velvet";
  if (!mats.length) return;
  if (SHEER && !netTex) netTex = netTexture();
  for (const m of mats) {
    const v = m.userData.velvet;
    if (SHEER) {
      m.color = lin(...sheerTint);
      m.sheen = 0.3; m.sheenRoughness = 0.6; m.sheenColor = lin(1, 0.98, 0.95);
      m.roughness = 0.75;
      m.transparent = true; m.opacity = 0.74; m.alphaMap = netTex; m.depthWrite = false;
      m.bumpMap = netTex; m.bumpScale = 0.04;
      m.envMapIntensity = 0.5;
    } else {
      m.color = v.color.clone(); m.sheen = v.sheen; m.sheenRoughness = v.sheenRoughness; m.sheenColor = v.sheenColor.clone();
      m.roughness = v.roughness; m.transparent = false; m.opacity = 1; m.alphaMap = null; m.depthWrite = true;
      m.bumpMap = v.bumpMap; m.bumpScale = v.bumpScale; m.envMapIntensity = v.envMapIntensity;
    }
    m.needsUpdate = true;
  }
  shared.uSheer.value = SHEER ? 1 : 0;
  if (lights.rim) {
    lights.rim.color.set(SHEER ? new THREE.Color(1.0, 0.92, 0.84) : new THREE.Color(1.0, 0.30, 0.16));
    lights.hemi.color.set(SHEER ? 0xfff2e6 : 0x6a2028);
    lights.hemi.groundColor.set(SHEER ? 0x40302a : 0x100306);
    lights.hemi.intensity = SHEER ? 0.7 : 0.32;
  }
}
window.__curtainSheer = setSheer;
/* the tiebacks' metal (gold, silver, rose gold) as linear rgb */
window.__curtainTrim = (rgb) => { if (lights.gold && rgb) lights.gold.color = lin(...rgb); };

/* the velvet's own values, kept so the sheer option can switch back */
function keepVelvet(material) {
  material.userData.velvet = {
    color: material.color.clone(), sheen: material.sheen, sheenRoughness: material.sheenRoughness,
    sheenColor: material.sheenColor.clone(), roughness: material.roughness, bumpMap: material.bumpMap,
    bumpScale: material.bumpScale, envMapIntensity: material.envMapIntensity
  };
  mats.push(material);
}
function injectVelvet(material) {
  keepVelvet(material);
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, shared);
    shader.vertexShader = VERTEX_HEADER + shader.vertexShader
      .replace("#include <beginnormal_vertex>", `
        #include <beginnormal_vertex>
        float _D  = dispAt(position.xy, uTime);
        float _e  = 0.04;
        float _Dx = (dispAt(position.xy + vec2(_e, 0.0), uTime) - _D) / _e;
        float _Dy = (dispAt(position.xy + vec2(0.0, _e), uTime) - _D) / _e;
        objectNormal = normalize(objectNormal + vec3(-_Dx, -_Dy, 0.0) * 0.9);
      `)
      .replace("#include <begin_vertex>", `
        vec3 transformed = openAt(position);
        transformed.z += _D;
        transformed.x += _D * 0.3;
        transformed.xy += lateralAt(position.xy);
      `);
    shader.fragmentShader = "uniform float uSheer;\n" + shader.fragmentShader.replace("#include <normal_fragment_maps>", `
        #include <normal_fragment_maps>
        if (uSheer > 0.5) {
          float edge = 1.0 - abs(dot(normal, normalize(vViewPosition)));
          diffuseColor.a = clamp(diffuseColor.a * (0.78 + 0.85 * edge * edge), 0.0, 1.0);
        }
      `);
  };
}

/* =========================================================
   GOLD DUST
   ========================================================= */
const dustVertex = /* glsl */ `
  uniform float uTime, uBurst, uPx;
  attribute vec3 seed;
  attribute vec3 vel;
  varying float vTw;
  void main() {
    vec3 p = position;
    float t = uTime * seed.y;
    p.y = mod(p.y + t * 0.32, 8.2) - 0.4;
    p.x += sin(t * 0.7 + seed.x * 6.28) * 0.35;
    p.z += cos(t * 0.5 + seed.x * 3.0) * 0.2;
    p += vel * uBurst;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    vTw = 0.55 + 0.45 * sin(uTime * (2.0 + seed.y * 3.0) + seed.x * 40.0);
    gl_PointSize = seed.z * uPx * (26.0 / -mv.z) * (1.0 + uBurst * 0.2);
    gl_Position = projectionMatrix * mv;
  }
`;
const dustFragment = /* glsl */ `
  uniform float uFade;
  varying float vTw;
  void main() {
    vec2 c = gl_PointCoord - 0.5;
    float core = smoothstep(0.5, 0.0, length(c));
    float star = max(0.0, 1.0 - abs(c.x) * 14.0) * max(0.0, 1.0 - abs(c.y) * 2.2)
               + max(0.0, 1.0 - abs(c.y) * 14.0) * max(0.0, 1.0 - abs(c.x) * 2.2);
    float a = (pow(core, 2.2) * 1.3 + star * 0.9 * vTw) * vTw * uFade;
    gl_FragColor = vec4(vec3(1.0, 0.82, 0.48) * a, a);
  }
`;
function makeDust() {
  const n = window.innerWidth < 700 ? 110 : 200;
  const pos = new Float32Array(n * 3), seed = new Float32Array(n * 3), vel = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    pos[i * 3] = (Math.random() * 2 - 1) * 6.5;
    pos[i * 3 + 1] = Math.random() * 8.2 - 0.4;
    pos[i * 3 + 2] = 0.5 + Math.random() * 1.8;
    seed[i * 3] = Math.random(); seed[i * 3 + 1] = 0.4 + Math.random() * 0.8; seed[i * 3 + 2] = 0.6 + Math.random() * 1.6;
    const a = Math.random() * Math.PI * 2, s = 2 + Math.random() * 5;
    vel[i * 3] = Math.cos(a) * s; vel[i * 3 + 1] = Math.sin(a) * s * 0.7 + 2.5; vel[i * 3 + 2] = 1 + Math.random() * 2;
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  g.setAttribute("seed", new THREE.BufferAttribute(seed, 3));
  g.setAttribute("vel", new THREE.BufferAttribute(vel, 3));
  const m = new THREE.ShaderMaterial({
    vertexShader: dustVertex, fragmentShader: dustFragment,
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { uTime: { value: 0 }, uBurst: { value: 0 }, uPx: { value: renderer.getPixelRatio() * 3 }, uFade: { value: 1 } }
  });
  const pts = new THREE.Points(g, m);
  pts.frustumCulled = false;
  pts.renderOrder = 10;
  return pts;
}

/* =========================================================
   SCENE
   ========================================================= */
function buildScene() {
  scene = new THREE.Scene();
  camera = new THREE.PerspectiveCamera(24, 1, 0.1, 200);   // ≈ 48 mm lens framing from the script
  clock = new THREE.Clock();

  // soft reflections for the gold and the velvet sheen
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.6;

  // velvet textures (Blender: noise scale 145 colour ramp, scale 260 fibre bump)
  const colourMap = noiseTexture(256, 8, 4, 1.6, 0.72, 1.0);
  colourMap.repeat.set(5, 3);
  colourMap.colorSpace = THREE.SRGBColorSpace;
  const fibreMap = noiseTexture(256, 32, 3, 1.4, 0, 1);
  fibreMap.repeat.set(40, 26);
  if (renderer.capabilities.getMaxAnisotropy) {
    const an = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    colourMap.anisotropy = fibreMap.anisotropy = an;
  }

  const velvetL = makeVelvet(colourMap, fibreMap);
  const velvetR = makeVelvet(colourMap, fibreMap);
  injectVelvet(velvetL); injectVelvet(velvetR);
  const left = new THREE.Mesh(panelGeometry(-6.0, 0.0, -1), velvetL);
  const right = new THREE.Mesh(panelGeometry(0.0, 6.0, 1), velvetR);
  left.frustumCulled = right.frustumCulled = false;
  scene.add(left, right);

  // (no valance, rail or piping across the top: the pleated velvet runs to the top of the screen)
  const gold = goldMat();

  lights.gold = gold;
  if (window.__archLook && window.__archLook.trim) gold.color = lin(...window.__archLook.trim);
  // gold rope tiebacks and tassels
  for (const s of [-1, 1]) {
    const x = s * 5.25;
    scene.add(rope([[x - s * 0.35, -0.34, 3.9], [x, -0.58, 3.65], [x + s * 0.35, -0.34, 3.9]], 0.035, gold));
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.1, 24, 12), gold);
    head.position.set(...B2T(x, -0.40, 3.53));
    scene.add(head);
    for (let k = 0; k < 9; k++) {
      const xx = x + (k - 4) * 0.018;
      scene.add(rope([[xx, -0.40, 3.48], [xx + (k - 4) * 0.008, -0.42, 3.25], [xx + (k - 4) * 0.012, -0.42, 3.05]], 0.009, gold));
    }
  }

  if (SLIDE) {
    const swagMat = makeVelvet(colourMap, fibreMap);
    keepVelvet(swagMat);
    const swag = new THREE.Mesh(swagGeometry(), swagMat);
    swag.frustumCulled = false;
    scene.add(swag);
  }

  // lighting (warm key, cool fill, warm rear rim, front velvet lift + a stage spot)
  const key = new THREE.DirectionalLight(new THREE.Color(1.0, 0.72, 0.58), 1.7);
  key.position.set(...B2T(-5, -7, 9));
  const fill = new THREE.DirectionalLight(new THREE.Color(0.68, 0.72, 1.0), 0.35);
  fill.position.set(...B2T(5, -6, 5.5));
  const rim = new THREE.DirectionalLight(new THREE.Color(1.0, 0.30, 0.16), 1.4);
  rim.position.set(...B2T(0, 2.5, 8));
  const lift = new THREE.DirectionalLight(new THREE.Color(1.0, 0.85, 0.75), 0.6);
  lift.position.set(...B2T(0, -9, 3.0));
  // (no stage spotlight: even, soft light across the velvet)
  lights.rim = rim;
  lights.hemi = new THREE.HemisphereLight(0x6a2028, 0x100306, 0.32);
  scene.add(key, fill, rim, lift, lights.hemi);
  if (SHEER) setSheer(true);

  // (no gold dust over the curtain)
}

/* =========================================================
   CAMERA: fill the screen like background-size: cover
   ========================================================= */
function fitCamera() {
  const w = window.innerWidth, h = window.innerHeight;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  const vfov = THREE.MathUtils.degToRad(camera.fov);
  const distH = FRAME_H / 2 / Math.tan(vfov / 2);
  const distW = FRAME_W / 2 / Math.tan(vfov / 2) / camera.aspect;
  camera.userData.dist = Math.min(distH, distW);
  camera.updateProjectionMatrix();
}

/* =========================================================
   ANIMATION
   ========================================================= */
function gustAt(t) {
  const base = 0.55 + 0.18 * Math.sin(t * 0.37) + 0.12 * Math.sin(t * 0.83 + 1.3) + 0.08 * Math.sin(t * 1.71 + 0.4);
  return base + Math.pow(Math.max(0, Math.sin(t * 0.29 + 2.0)), 10) * 0.9;
}
const smooth = (t) => t * t * (3 - 2 * t);

function frame() {
  const time = now();
  const t = openStart < 0 ? 0 : time - openStart;

  // timeline (s): shiver 0–0.8, panels part 0.35–3.1 (eased like the Blender bezier keys)
  // swipe: the panels follow the finger; released short of the mark they spring back
  touch.drag += (touch.dragTarget - touch.drag) * (touch.down ? 0.25 : 0.12);
  const eOpen = Math.max(smooth(smooth(phase(t, 0.35, 3.1))), opened ? 0 : touch.drag * 0.55,
                         opened ? touch.drag * 0.55 * (1 - phase(t, 0, 0.6)) : 0);
  // press: the velvet sinks under the finger and recovers when released
  touch.depth += ((touch.down && !opened ? 0.46 : 0) - touch.depth) * 0.18;
  shared.uPress.value.set(touch.x, touch.y, reduceMotion ? 0 : touch.depth, 1.2);
  // hover: strength eases in and out, velocity settles when the finger slows
  hover.s += ((opened || reduceMotion ? 0 : hover.target) - hover.s) * 0.12;
  hover.vx *= 0.9; hover.vy *= 0.9;
  shared.uHover.value.set(hover.x, hover.y, hover.s, 1.3);
  shared.uVel.value.set(Math.max(-6, Math.min(6, hover.vx)), Math.max(-6, Math.min(6, hover.vy)));
  const tapShiver = openStart < 0 ? 0 : Math.exp(-t * 2.4) * 1.1;
  const idleShiver = 0.35 * Math.pow(Math.max(0, Math.sin(time * 1.8)), 14);

  shared.uTime.value = reduceMotion ? 0 : time;
  if (SLIDE) {
    // slide along the rail 0.3–3.8 s (ease in-out cubic), sway that settles, then gather into the tiebacks 3.6–5.2 s
    const ease = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
    const sl = Math.max(ease(phase(t, 0.3, 3.8)), opened ? 0 : touch.drag * 0.55);
    shared.uSlide.value = sl;
    const st = t - 0.3;
    shared.uSway.value = reduceMotion || openStart < 0 ? 0 : 0.035 * Math.sin(st * Math.PI * 2 * 1.5) * Math.exp(-st * 0.9) * Math.min(1, st * 2);
    shared.uOpen.value = phase(t, 3.6, 5.2);
  } else shared.uOpen.value = eOpen;
  shared.uGust.value = reduceMotion ? 0 : gustAt(time) + 0.8 * Math.sin(Math.PI * eOpen);
  shared.uJiggle.value = reduceMotion ? 0 : tapShiver + idleShiver;

  if (dust) {
    const du = dust.material.uniforms;
    du.uTime.value = time;
    du.uBurst.value = 1 - Math.pow(1 - phase(t, 0.3, 2.8), 3);
    du.uFade.value = 1 - phase(t, 2.4, 3.6);
  }

  pointer.sx += (pointer.x - pointer.sx) * 0.05;
  pointer.sy += (pointer.y - pointer.sy) * 0.05;
  const d = camera.userData.dist;
  const par = reduceMotion ? 0 : 0.35 * (1 - eOpen);
  const idle = reduceMotion ? 0 : Math.sin(time * 0.45) * 0.07;
  camera.position.set(CENTER.x + pointer.sx * par + idle, CENTER.y - pointer.sy * par * 0.6, d * (1 - 0.05 * eOpen));
  camera.lookAt(CENTER);

  renderer.render(scene, camera);

  if (opened && t > (SLIDE ? 5.8 : 4.6) && !finished) {
    finished = true;
    renderer.setAnimationLoop(null);
    renderer.dispose();
  }
}

/* ---------- touch → ripple ---------- */
const ray = new THREE.Raycaster();
const plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), -0.1);
const tmpV = new THREE.Vector3();
function touchAt(clientX, clientY, strength) {
  if (!ready || reduceMotion) return;
  const ndc = new THREE.Vector2((clientX / window.innerWidth) * 2 - 1, -(clientY / window.innerHeight) * 2 + 1);
  ray.setFromCamera(ndc, camera);
  if (!ray.ray.intersectPlane(plane, tmpV)) return;
  shared.uRip.value[ripIdx].set(tmpV.x, tmpV.y, now(), strength);
  ripIdx = (ripIdx + 1) % 6;
}

function open() {
  if (opened) return;
  opened = true;
  openStart = ready ? now() : -1;
}

/* =========================================================
   BOOT
   ========================================================= */
function boot() {
  if (!opening) return;
  const canvas = document.createElement("canvas");
  canvas.className = "curtain3d";
  canvas.setAttribute("aria-hidden", "true");
  opening.prepend(canvas);

  const dpr = window.devicePixelRatio || 1;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: dpr < 2, alpha: true, powerPreference: "high-performance" });
    renderer.setPixelRatio(Math.min(dpr, coarse ? 1.5 : 2));
    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.NeutralToneMapping;        // keeps the deep burgundy saturated
    renderer.toneMappingExposure = 1.0;
    buildScene();
  } catch (err) {
    console.warn("3D curtain unavailable; using CSS curtain.", err);
    canvas.remove();
    return;
  }

  fitCamera();
  ready = true;
  opening.classList.add("has-3d");
  if (CAPTURE) window.__curtainFrame = () => { if (!finished) frame(); };
  else renderer.setAnimationLoop(frame);

  window.addEventListener("resize", () => ready && !finished && fitCamera());
  window.addEventListener("pointermove", (e) => {
    pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
    pointer.y = (e.clientY / window.innerHeight) * 2 - 1;
    if (!ready || opened || reduceMotion) return;
    // the curtain responds wherever the finger or mouse moves over it
    const p = toCurtain(e.clientX, e.clientY);
    if (!p) return;
    const tNow = now();
    if (hover.px !== null) {
      const dt = Math.max(1 / 120, tNow - hover.pt);
      hover.vx = hover.vx * 0.6 + ((p.x - hover.px) / dt) * 0.4;
      hover.vy = hover.vy * 0.6 + ((p.y - hover.py) / dt) * 0.4;
    }
    hover.px = hover.x = p.x; hover.py = hover.y = p.y; hover.pt = tNow;
    hover.target = touch.down ? 1 : (e.pointerType === "mouse" ? 0.7 : 0.9);
    // ripples trail behind the movement, stronger the faster it goes
    const speed = Math.hypot(hover.vx, hover.vy);
    if (speed > 0.8 && tNow - hover.lastRipple > 0.07) {
      touchAt(e.clientX, e.clientY, Math.min(1, 0.25 + speed / 9));
      hover.lastRipple = tNow;
    }
  }, { passive: true });
  // finger lifted / mouse gone: the fabric settles back
  const settle = () => { hover.target = 0; hover.px = hover.py = null; };
  window.addEventListener("pointerup", (e) => { if (e.pointerType !== "mouse") settle(); });
  window.addEventListener("pointercancel", settle);
  document.addEventListener("mouseleave", settle);
  window.addEventListener("blur", settle);

  /* ---------- touch-sensitive curtain ---------- */
  const toCurtain = (cx, cy) => {
    const ndc = new THREE.Vector2((cx / window.innerWidth) * 2 - 1, -(cy / window.innerHeight) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    return ray.ray.intersectPlane(plane, tmpV) ? tmpV.clone() : null;
  };
  opening.addEventListener("pointerdown", (e) => {
    if (!ready || opened) return;
    touch.down = true; touch.id = e.pointerId; touch.moved = false;
    touch.startX = touch.lastX = e.clientX; touch.startY = touch.lastY = e.clientY;
    const p = toCurtain(e.clientX, e.clientY);
    if (p) { touch.x = p.x; touch.y = p.y; }
    touchAt(e.clientX, e.clientY, 1);
    try { opening.setPointerCapture(e.pointerId); } catch (err) {}
  });
  opening.addEventListener("pointermove", (e) => {
    if (!touch.down || e.pointerId !== touch.id || opened) return;
    const p = toCurtain(e.clientX, e.clientY);
    if (p) { touch.x = p.x; touch.y = p.y; }
    const dx = e.clientX - touch.startX, dy = e.clientY - touch.startY;
    if (Math.hypot(dx, dy) > 10) touch.moved = true;
    // a sideways swipe draws the curtain apart
    if (Math.abs(dx) > Math.abs(dy) * 0.8) touch.dragTarget = clamp01(Math.abs(dx) / (window.innerWidth * 0.45));
    touch.lastX = e.clientX; touch.lastY = e.clientY;
  });
  const release = (e) => {
    if (!touch.down || (e && e.pointerId !== touch.id)) return;
    touch.down = false;
    if (opened) return;
    if (touch.dragTarget > 0.35) {
      opening.click();                       // past the mark: open the invitation
    } else {
      if (touch.moved) suppressClick = true; // a drag that fell short is not a tap
      touch.dragTarget = 0;                  // spring back
    }
  };
  opening.addEventListener("pointerup", release);
  opening.addEventListener("pointercancel", release);
  // swallow the click that follows a short drag, so only a real tap opens
  window.addEventListener("click", (e) => {
    if (suppressClick && opening.contains(e.target)) { e.stopImmediatePropagation(); e.preventDefault(); }
    suppressClick = false;
  }, true);
  window.addEventListener("deviceorientation", (e) => {
    if (e.gamma == null) return;
    pointer.x = Math.max(-1, Math.min(1, e.gamma / 25));
    pointer.y = Math.max(-1, Math.min(1, (e.beta - 45) / 25));
  });
  document.addEventListener("invite:open", open);
  document.addEventListener("visibilitychange", () => {
    if (!ready || finished || CAPTURE) return;
    renderer.setAnimationLoop(document.hidden ? null : frame);
  });
}

boot();
