import * as THREE from 'three';

const { Vector3, Color } = THREE;
let seed = 7;
const rnd = (a = 0, b = 1) => {
  seed = (seed * 16807) % 2147483647;
  return a + ((seed - 1) / 2147483646) * (b - a);
};
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (t) => t * t * (3 - 2 * t);

const material = new THREE.MeshPhysicalMaterial({
  vertexColors: true, side: THREE.DoubleSide, shadowSide: THREE.DoubleSide, roughness: 0.68, metalness: 0,
  sheen: 0.35, sheenRoughness: 0.55, sheenColor: '#ffd8bd',
});

// Permukaan dari fungsi (u -1..1, v 0..1) -> {p, c}
function surface(nu, nv, fn) {
  const pos = [], col = [], idx = [];
  for (let j = 0; j <= nv; j++) {
    const v = Math.sin((j / nv) * Math.PI * 0.5);
    for (let i = 0; i <= nu; i++) {
      const u = (i / nu) * 2 - 1;
      const { p, c } = fn(u, v);
      pos.push(p.x, p.y, p.z);
      col.push(c.r, c.g, c.b);
    }
  }
  for (let j = 0; j < nv; j++)
    for (let i = 0; i < nu; i++) {
      const a = j * (nu + 1) + i, b = a + 1, d = a + nu + 1, e = d + 1;
      idx.push(a, d, b, b, d, e);
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  const m = new THREE.Mesh(g, material);
  m.castShadow = m.receiveShadow = true;
  return m;
}

// Kelopak membungkus sumbu bunga seperti bagian mangkuk: tidak saling menembus,
// ujungnya membulat, tepinya sedikit menggulung.
function petal({ az, span, profile, base, tip, edge, round = 0.4, scallop = 0, wave = 0.012, curl = 0.08, twist = 0.06, ao = 0.5, gain = 1 }) {
  const p1 = rnd(0, 6.28), p2 = rnd(0, 6.28), shade = rnd(0.94, 1.05);
  const cBase = new Color(base), cTip = new Color(tip), cEdge = new Color(edge);
  return surface(36, 30, (u, v) => {
    const au = Math.abs(u);
    const reach = 1 - round * (1 - Math.sqrt(1 - 0.96 * u * u)) - scallop * (0.5 + 0.5 * Math.cos(u * 9 + p1));
    const vv = v * reach;
    const a = span * (0.16 + 0.84 * Math.sin(Math.min(1, vv * 1.4) * Math.PI * 0.5)) * (1 - 0.1 * Math.pow(vv, 6));
    let [r, h] = profile(vv);
    r *= 1 + twist * u + 0.02 * Math.sin(u * 4 + p2) * vv;
    r += curl * Math.pow(au, 3) * vv * vv + wave * Math.sin(u * 5 + p1) * Math.pow(vv, 3);
    // Alur halus memanjang mengikuti serat kelopak.
    r += 0.006 * Math.cos(u * 17 + p2) * Math.sin(vv * Math.PI);
    h += wave * Math.sin(u * 7 + p2) * Math.pow(vv, 4) - curl * 0.5 * Math.pow(au, 4) * vv;
    const angle = az + u * a;
    const c = cBase.clone().lerp(cTip, smooth(Math.min(1, vv * 1.15)));
    const rim = Math.max(Math.pow(v, 6), Math.pow(au, 8) * v);
    c.lerp(cEdge, rim * 0.8);
    const vein = Math.pow(Math.abs(Math.sin(u * 13 + p1)), 6) * (1 - vv) * 0.09;
    c.multiplyScalar(gain * shade * (ao + (1 - ao) * Math.pow(vv, 0.7)) * (1 - vein));
    return { p: new Vector3(r * Math.cos(angle), h, r * Math.sin(angle)), c };
  });
}

// Profil mangkuk seperempat elips; open memiringkannya ke luar, flare membalik bibirnya.
function cupProfile({ R, H, open = 0, flare = 0, h0 = 0, r0 = 0.03 }) {
  const cos = Math.cos(open), sin = Math.sin(open);
  return (v) => {
    const x = r0 + R * Math.pow(Math.sin(v * Math.PI * 0.5), 0.9);
    const y = H * (1 - Math.cos(v * Math.PI * 0.5));
    const f = Math.pow(v, 5);
    return [x * cos + y * sin + flare * f, h0 - x * sin * 0.55 + y * cos - flare * 0.7 * f];
  };
}

function sphere(r, color, x, y, z) {
  const g = new THREE.SphereGeometry(r, 18, 12);
  const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color, roughness: 0.55 }));
  m.position.set(x, y, z);
  m.castShadow = m.receiveShadow = true;
  return m;
}

const TONES = {
  terracotta: { base: '#6e1c0a', tip: '#bc4f2a', edge: '#f0a076' },
  clay: { base: '#8a3520', tip: '#cf744a', edge: '#f2b089' },
  blush: { base: '#b35f48', tip: '#e8ad91', edge: '#fce0cd' },
  ivory: { base: '#e6bd82', tip: '#fff5e2', edge: '#fffdf8', gain: 1.5 },
};

function rose(tone, n = 30) {
  const g = new THREE.Group();
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1);
    g.add(petal({
      ...TONES[tone], az: i * 2.39996 + rnd(-0.22, 0.22),
      span: lerp(2.25, 0.92, Math.pow(t, 0.7)),
      profile: cupProfile({
        R: lerp(0.09, 0.8, Math.pow(t, 0.95)) * rnd(0.96, 1.04),
        H: lerp(0.74, 0.6, t) * rnd(0.88, 1.12),
        open: lerp(0, 0.98, Math.pow(t, 1.8)) + rnd(-0.06, 0.06) * t,
        flare: lerp(0, 0.24, t * t),
        h0: lerp(0.1, -0.02, t),
      }),
      twist: lerp(0.24, 0.05, t), curl: lerp(0.02, 0.13, t), wave: 0.02, round: lerp(0.28, 0.46, t),
      ao: lerp(0.52, 0.4, t),
    }));
  }
  return g;
}

function peony(tone) {
  const g = new THREE.Group();
  const n = 34;
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1);
    g.add(petal({
      ...TONES[tone], az: i * 2.39996 + rnd(-0.2, 0.2),
      span: lerp(1.15, 0.78, t) * rnd(0.9, 1.1),
      profile: cupProfile({
        r0: lerp(0.14, 0.05, t),
        R: lerp(0.22, 0.82, t) * rnd(0.92, 1.08),
        H: lerp(0.72, 0.58, t) * rnd(0.92, 1.08),
        open: lerp(0.02, 1.05, Math.pow(t, 1.4)) + rnd(-0.08, 0.08),
        flare: lerp(0, 0.1, t),
      }),
      twist: 0.07, curl: 0.05, round: 0.42, scallop: 0.045, wave: 0.022,
      ao: 0.78,
    }));
  }
  for (let i = 0; i < 40; i++) {
    const a = i * 2.39996, r = 0.032 * Math.sqrt(i);
    g.add(sphere(0.034, i % 3 ? '#e0a23a' : '#b9772a', Math.cos(a) * r, 0.52 + rnd(-0.05, 0.08), Math.sin(a) * r));
  }
  return g;
}

function anemone(tone) {
  const g = new THREE.Group();
  for (let layer = 0; layer < 2; layer++)
    for (let i = 0; i < 6; i++) {
      const R = lerp(1.08, 0.84, layer) * rnd(0.95, 1.04);
      g.add(petal({
        ...TONES[tone], az: (i + layer * 0.5) * (Math.PI / 3) + rnd(-0.08, 0.08),
        span: lerp(0.7, 0.66, layer), round: 0.42, curl: 0.02, twist: 0.035, wave: 0.028, ao: 0.6,
        profile: (v) => [0.05 + (R * Math.sin(v * 1.25)) / Math.sin(1.25), layer * 0.07 + lerp(0.26, 0.42, layer) * v * v],
      }));
    }
  const dome = sphere(0.24, '#2f2119', 0, 0.18, 0);
  dome.scale.y = 0.65;
  g.add(dome);
  for (let i = 0; i < 80; i++) {
    const a = i * 2.39996, r = 0.22 + rnd(0, 0.18);
    g.add(sphere(0.023, i % 3 ? '#3a2618' : '#d89a3a', Math.cos(a) * r, 0.3 + rnd(-0.05, 0.09), Math.sin(a) * r));
  }
  return g;
}

function leaf({ length, width, color = '#4f6140', light = '#8b9c6c', fold = 0.45, bend = 0.25 }) {
  const c0 = new Color(color), c1 = new Color(light);
  const phase = rnd(0, 6);
  return surface(22, 30, (u, v) => {
    const w = width * Math.pow(Math.sin(Math.PI * Math.min(0.999, Math.pow(v, 0.72))), 0.85) * (1 + 0.025 * Math.sin(v * 60)) + 0.006;
    const p = new Vector3(v * length, u * w, fold * Math.abs(u) * w + bend * Math.sin(v * Math.PI) - bend * 0.9 * v * v + 0.02 * Math.sin(u * 5 + v * 9 + phase));
    const c = c0.clone().lerp(c1, v * 0.55 + (u > 0 ? 0.18 : 0));
    const vein = Math.max(Math.abs(u) < 0.07 ? 1 : 0, Math.pow(Math.max(0, Math.sin((v * 9 - Math.abs(u) * 2.4) * Math.PI)), 14) * 0.6);
    c.lerp(new Color('#c2cb9c'), vein * 0.5);
    return { p, c };
  });
}

function tube(points, radius, color) {
  const curve = new THREE.CatmullRomCurve3(points.map((p) => new Vector3(...p)));
  const m = new THREE.Mesh(new THREE.TubeGeometry(curve, 60, radius, 8), new THREE.MeshStandardMaterial({ color, roughness: 0.8 }));
  m.castShadow = m.receiveShadow = true;
  return { mesh: m, curve };
}

// Ranting eucalyptus: daun bulat berselang-seling.
function eucalyptus(points, { size = 0.55, count = 12 } = {}) {
  const g = new THREE.Group();
  const { mesh, curve } = tube(points, 0.035, '#6c6a4a');
  g.add(mesh);
  for (let i = 1; i <= count; i++) {
    const t = i / (count + 0.6);
    const p = curve.getPoint(t), d = curve.getTangent(t);
    const side = i % 2 ? 1 : -1;
    const s = size * lerp(1, 0.55, t) * rnd(0.85, 1.12);
    const l = leaf({ length: s, width: s * 0.44, color: '#5f735c', light: '#a9b8a0', fold: 0.3, bend: 0.1 });
    l.position.copy(p);
    l.rotation.set(rnd(-0.5, 0.5), rnd(-0.4, 0.4), Math.atan2(d.y, d.x) + side * rnd(0.8, 1.25));
    g.add(l);
  }
  return g;
}

// Ranting berbuah kecil (pengisi).
function berries(points, color = '#b86a44') {
  const g = new THREE.Group();
  const { mesh, curve } = tube(points, 0.022, '#6c5a3c');
  g.add(mesh);
  for (let i = 0; i < 9; i++) {
    const t = lerp(0.45, 1, i / 8), p = curve.getPoint(t);
    const q = p.clone().add(new Vector3(rnd(-0.28, 0.28), rnd(-0.28, 0.28), rnd(0, 0.2)));
    g.add(tube([[p.x, p.y, p.z], [q.x, q.y, q.z]], 0.012, '#6c5a3c').mesh);
    g.add(sphere(rnd(0.07, 0.11), color, q.x, q.y, q.z));
  }
  return g;
}

function bud(tone) {
  const g = new THREE.Group();
  for (let i = 0; i < 8; i++) {
    const t = i / 7;
    g.add(petal({
      ...TONES[tone], az: i * 2.39996, span: lerp(2.3, 1.6, t), twist: 0.14, curl: 0.01, round: 0.35, ao: 0.55,
      profile: cupProfile({ R: lerp(0.14, 0.38, t), H: lerp(0.95, 0.75, t), open: lerp(0, 0.1, t) }),
    }));
  }
  for (let i = 0; i < 5; i++) {
    g.add(petal({
      base: '#3f5033', tip: '#7f9060', edge: '#9aa878', az: i * 1.2566, span: 0.34, round: 0.7, curl: 0, twist: 0, ao: 0.7,
      profile: cupProfile({ R: 0.44, H: 0.66, open: 0.12, flare: 0.14 }),
    }));
  }
  return g;
}

// ---------- komposisi ----------
function place(scene, obj, x, y, z, { s = 1, face, tilt = [0, 0], spin = 0 } = {}) {
  const holder = new THREE.Group();
  holder.position.set(x, y, z);
  holder.scale.setScalar(s);
  if (face) {
    // sumbu "atas" bunga diarahkan ke kamera, lalu dimiringkan sedikit.
    const inner = new THREE.Group();
    inner.rotation.y = spin;
    inner.add(obj);
    holder.rotation.set(Math.PI / 2 + tilt[0], 0, tilt[1]);
    holder.add(inner);
  } else holder.add(obj);
  scene.add(holder);
}
const flat = (scene, x, y, z, deg, opts) => {
  const l = leaf(opts);
  l.position.set(x, y, z);
  l.rotation.set(rnd(-0.35, 0.35), rnd(-0.2, 0.2), (deg * Math.PI) / 180);
  scene.add(l);
};

const SHOTS = {
  corner: { w: 900, h: 900, view: [10, 10], shadow: true, build(sc) {
    sc.add(eucalyptus([[-2.6, 2.6, -0.6], [0.4, 3.5, -0.3], [2.6, 3.0, -0.2], [4.3, 3.6, 0]], { size: 1.0, count: 13 }));
    sc.add(eucalyptus([[-2.8, 2.2, -0.6], [-3.7, 0, -0.3], [-3.2, -2.2, -0.2], [-4.0, -4.2, 0]], { size: 1.0, count: 13 }));
    sc.add(berries([[-2, 2, -0.3], [-0.8, 0.4, 0], [0.4, -1.2, 0.2], [0.6, -2.4, 0.3]]));
    sc.add(berries([[-2, 2.4, -0.2], [0.2, 2.2, 0.1], [2.0, 1.4, 0.3], [3.0, 1.5, 0.3]], '#d9a15f'));
    [[-2.2, 2.3, 8, 3.3], [-2.4, 2.2, -28, 2.9], [-2.6, 2, -62, 3.4], [-2.8, 2.4, -105, 3.0], [-2.2, 2.6, 40, 2.0], [-2.9, 2.0, -140, 2.0]]
      .forEach(([x, y, a, len], i) => flat(sc, x, y, -0.45 + i * 0.03, a, { length: len, width: len * 0.23, color: i % 2 ? '#3d5034' : '#566a42', light: i % 2 ? '#7d9060' : '#9aab76' }));
    place(sc, rose('terracotta'), -2.4, 2.3, 0.2, { s: 1.62, face: true, tilt: [0.28, -0.12] });
    place(sc, peony('ivory'), 0.15, 3.05, 0.0, { s: 1.12, face: true, tilt: [0.42, -0.35] });
    place(sc, anemone('blush'), -3.15, -0.25, 0.1, { s: 1.15, face: true, tilt: [0.3, 0.42] });
    place(sc, rose('blush', 26), -0.55, 0.85, 0.35, { s: 0.82, face: true, tilt: [0.5, -0.5] });
    place(sc, bud('clay'), 2.5, 2.6, 0.3, { s: 0.85, face: true, tilt: [-1.0, -1.0] });
    place(sc, bud('blush'), -2.6, -2.2, 0.3, { s: 0.75, face: true, tilt: [-0.5, 2.6] });
  } },
  rose: { w: 512, h: 512, view: [4.2, 4.2], shadow: true, build(sc) {
    [[200, 2.0], [-30, 1.9], [80, 1.6]].forEach(([a, len], i) => flat(sc, 0, 0, -0.5 + i * 0.03, a, { length: len, width: len * 0.27 }));
    place(sc, rose('terracotta'), 0, 0, 0, { s: 1.22, face: true, tilt: [0.42, -0.1] });
  } },
  peony: { w: 512, h: 512, view: [4.2, 4.2], shadow: true, build(sc) {
    [[165, 1.9], [15, 1.8], [-95, 1.6]].forEach(([a, len], i) => flat(sc, 0, 0, -0.5 + i * 0.03, a, { length: len, width: len * 0.27 }));
    place(sc, peony('ivory'), 0, 0, 0, { s: 1.3, face: true, tilt: [0.34, 0.1] });
  } },
  posy: { w: 800, h: 560, view: [8, 5.6], shadow: true, build(sc) {
    sc.add(eucalyptus([[0, -1.6, -0.4], [-1.6, -0.6, -0.2], [-2.6, 0.6, 0], [-3.5, 1.6, 0]], { size: 0.85, count: 12 }));
    sc.add(eucalyptus([[0, -1.6, -0.4], [1.7, -1.0, -0.2], [2.7, -0.2, 0], [3.7, 0.5, 0]], { size: 0.85, count: 12 }));
    sc.add(berries([[0, -1.4, -0.2], [-0.8, 0, 0], [-1.2, 1.0, 0.1], [-1.4, 1.6, 0.2]]));
    [[168, 2.8], [196, 2.4], [8, 2.8], [-18, 2.3], [140, 2.0], [42, 1.9]].forEach(([a, len], i) => flat(sc, 0, -1.2, -0.45 + i * 0.03, a, { length: len, width: len * 0.24, color: i % 2 ? '#3d5034' : '#566a42' }));
    place(sc, rose('terracotta'), -0.35, -0.95, 0.3, { s: 1.25, face: true, tilt: [0.25, 0] });
    place(sc, peony('ivory'), 1.45, -1.2, 0.1, { s: 0.92, face: true, tilt: [0.35, -0.4] });
    place(sc, anemone('blush'), -1.95, -1.35, 0.15, { s: 0.85, face: true, tilt: [0.35, 0.45] });
    place(sc, bud('clay'), 0.85, 0.2, 0.3, { s: 0.8, face: true, tilt: [-1.25, -0.5] });
  } },
  sprig: { w: 320, h: 624, view: [3.2, 6.24], shadow: true, build(sc) {
    sc.add(eucalyptus([[0.1, -2.9, 0], [-0.15, -1, 0.1], [0.2, 0.9, 0.1], [-0.05, 2.7, 0]], { size: 1.05, count: 14 }));
    sc.add(berries([[0, -2, 0], [0.5, -1, 0.2], [0.7, 0, 0.3], [0.8, 0.7, 0.3]]));
  } },
  petal: { w: 128, h: 128, view: [1.7, 1.7], shadow: false, build(sc) {
    const g = petal({ ...TONES.clay, az: Math.PI / 2, span: 0.72, round: 0.45, curl: 0.16, wave: 0.03, ao: 0.55, profile: cupProfile({ R: 0.75, H: 0.75, open: 0.25, flare: 0.15 }) });
    g.position.set(0, -0.35, -0.6);
    place(sc, g, 0, 0, 0, { face: true, tilt: [0.15, 0.45] });
  } },
  petalIvory: { w: 128, h: 128, view: [1.7, 1.7], shadow: false, build(sc) {
    const g = petal({ ...TONES.blush, az: Math.PI / 2, span: 0.85, round: 0.42, curl: 0.1, wave: 0.045, ao: 0.62, profile: cupProfile({ R: 0.8, H: 0.55, open: 0.4, flare: 0.05 }) });
    g.position.set(0, -0.3, -0.62);
    place(sc, g, 0, 0, 0, { face: true, tilt: [-0.1, -0.7] });
  } },
};

// Sudut bawah: komposisi yang sama diputar, cahayanya tetap dari kiri atas.
SHOTS['corner-bottom'] = { ...SHOTS.corner, build(sc) {
  const g = new THREE.Group();
  SHOTS.corner.build(g);
  g.rotation.z = Math.PI;
  sc.add(g);
} };

const PASSES = 64;

window.render = (name) => {
  seed = 7 + name.replace('-bottom', '').length * 31;
  const shot = SHOTS[name];
  const SS = 2;
  const width = shot.w * SS, height = shot.h * SS;
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
  renderer.setSize(width, height, false);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  const scene = new THREE.Scene();
  const [vw, vh] = shot.view;
  const camera = new THREE.OrthographicCamera(-vw / 2, vw / 2, vh / 2, -vh / 2, 0.1, 100);
  camera.position.set(0, 0, 30);

  const reach = Math.max(vw, vh) * 0.75;
  const sun = (color, intensity) => {
    const light = new THREE.DirectionalLight(color, intensity);
    light.castShadow = true;
    light.shadow.mapSize.set(2048, 2048);
    Object.assign(light.shadow.camera, { left: -reach, right: reach, top: reach, bottom: -reach, near: 0.5, far: 60 });
    light.shadow.bias = -0.0005;
    light.shadow.normalBias = 0.018;
    light.shadow.radius = 2;
    scene.add(light);
    return light;
  };
  scene.add(new THREE.HemisphereLight('#fff6ea', '#7a563c', 0.95));
  const key = sun('#fff0dc', 2.7);
  const sky = sun('#fff3e8', 1.55);
  const fill = new THREE.DirectionalLight('#ffcdb0', 0.35);
  fill.position.set(7, -4, 5);
  scene.add(fill);
  shot.build(scene);

  const gl = renderer.getContext();
  const frame = new Uint8Array(width * height * 4);
  const sum = new Float32Array(width * height * 4);
  const jitter = (() => {
    let n = 0;
    const halton = (i, b) => { let f = 1, r = 0; while (i > 0) { f /= b; r += f * (i % b); i = Math.floor(i / b); } return r; };
    return () => { n++; return [halton(n, 2), halton(n, 3), halton(n, 5), halton(n, 7)]; };
  })();
  for (let pass = 0; pass < PASSES; pass++) {
    const [a, b, c, d] = jitter();
    // Cahaya utama dari kiri atas, disebar sedikit supaya tepi bayangannya lembut.
    const spread = 2.6 * Math.sqrt(a), turn = b * Math.PI * 2;
    key.position.set(-6 + spread * Math.cos(turn), 8 + spread * Math.sin(turn), 11).setLength(24);
    // Cahaya langit dari arah acak di sisi kamera: menghasilkan oklusi ambien.
    const z = 0.2 + 0.8 * c, q = Math.sqrt(1 - z * z);
    sky.position.set(q * Math.cos(d * Math.PI * 2), q * Math.sin(d * Math.PI * 2), z).multiplyScalar(24);
    renderer.render(scene, camera);
    gl.readPixels(0, 0, width, height, gl.RGBA, gl.UNSIGNED_BYTE, frame);
    for (let i = 0; i < frame.length; i++) sum[i] += frame[i];
  }

  // readPixels terbalik vertikal dan warnanya sudah dikali alpha.
  const big = document.createElement('canvas');
  big.width = width;
  big.height = height;
  const image = new ImageData(width, height);
  for (let y = 0; y < height; y++) {
    let from = (height - 1 - y) * width * 4;
    let to = y * width * 4;
    for (let x = 0; x < width; x++, from += 4, to += 4) {
      const alpha = sum[from + 3] / PASSES;
      const k = alpha > 0 ? 255 / alpha / PASSES : 0;
      // Sedikit diterangkan dan dihangatkan agar warnanya tidak kusam.
      const r = sum[from] * k, g = sum[from + 1] * k, b = sum[from + 2] * k;
      const grey = 0.3 * r + 0.59 * g + 0.11 * b;
      const tone = (value) => 255 * Math.pow(Math.min(1, Math.max(0, (grey + (value - grey) * 1.12) / 255)), 0.82);
      image.data[to] = tone(r);
      image.data[to + 1] = tone(g);
      image.data[to + 2] = tone(b);
      image.data[to + 3] = alpha;
    }
  }
  big.getContext('2d').putImageData(image, 0, 0);

  const out = document.createElement('canvas');
  out.width = shot.w;
  out.height = shot.h;
  const ctx = out.getContext('2d');
  ctx.imageSmoothingQuality = 'high';
  if (shot.shadow) {
    ctx.shadowColor = 'rgba(35,25,15,0.42)';
    ctx.shadowBlur = shot.w * 0.028;
    ctx.shadowOffsetX = shot.w * 0.01;
    ctx.shadowOffsetY = shot.w * 0.022;
  }
  ctx.drawImage(big, 0, 0, shot.w, shot.h);
  renderer.dispose();
  renderer.forceContextLoss();
  return out.toDataURL('image/webp', 0.88);
};
window.shots = Object.keys(SHOTS);
