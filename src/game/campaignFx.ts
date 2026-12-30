import * as THREE from 'three';
import type { CampaignMapNode, CampaignTheater, CampaignWeather } from './campaign';

/**
 * Light-weight per-node battlefield dressing for the Global Campaign:
 *  - weather particles (rain / snow / dust / embers) that follow the camera target
 *  - a themed perimeter ring of silhouettes (alpine ridges, neon towers, mesas, ...) outside the playable area
 * Both are cheap (one Points + a handful of InstancedMeshes) and scale down on low effects quality.
 */

export interface CampaignFx {
  group: THREE.Group;
  update: (dt: number, focus: THREE.Vector3) => void;
  dispose: () => void;
}

function hashString(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

interface WeatherSpec {
  color: number;
  size: number;
  count: number;
  fallSpeed: number; // negative rises
  drift: number;
  opacity: number;
  additive: boolean;
}

const WEATHER: Record<Exclude<CampaignWeather, 'clear'>, WeatherSpec> = {
  rain: { color: 0xb8c8d8, size: 0.16, count: 700, fallSpeed: 26, drift: 3, opacity: 0.55, additive: false },
  snow: { color: 0xffffff, size: 0.26, count: 520, fallSpeed: 2.6, drift: 1.4, opacity: 0.9, additive: false },
  dust: { color: 0xd9b27a, size: 0.34, count: 360, fallSpeed: 0.3, drift: 9, opacity: 0.38, additive: false },
  ember: { color: 0xff8a3c, size: 0.24, count: 300, fallSpeed: -2.4, drift: 1.6, opacity: 0.95, additive: true },
};

const AREA_XZ = 70;
const AREA_Y = 26;

function buildWeather(weather: CampaignWeather, lowQuality: boolean) {
  if (weather === 'clear') return null;
  const spec = WEATHER[weather];
  const count = Math.round(spec.count * (lowQuality ? 0.4 : 1));
  const pos = new Float32Array(count * 3);
  const rnd = mulberry32(0x5eed + count);
  for (let i = 0; i < count; i++) {
    pos[i * 3] = (rnd() - 0.5) * AREA_XZ * 2;
    pos[i * 3 + 1] = rnd() * AREA_Y;
    pos[i * 3 + 2] = (rnd() - 0.5) * AREA_XZ * 2;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const mat = new THREE.PointsMaterial({
    color: spec.color,
    size: spec.size,
    transparent: true,
    opacity: spec.opacity,
    depthWrite: false,
    blending: spec.additive ? THREE.AdditiveBlending : THREE.NormalBlending,
    sizeAttenuation: true,
  });
  const points = new THREE.Points(geo, mat);
  points.frustumCulled = false;
  points.renderOrder = 5;
  return { points, spec, pos, geo, mat };
}

function addInstanced(
  group: THREE.Group,
  geo: THREE.BufferGeometry,
  mat: THREE.Material,
  placements: { x: number; y: number; z: number; sx: number; sy: number; sz: number; ry: number }[],
  disposables: { dispose: () => void }[]
) {
  if (placements.length === 0) return;
  const mesh = new THREE.InstancedMesh(geo, mat, placements.length);
  const m = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const e = new THREE.Euler();
  const s = new THREE.Vector3();
  const p = new THREE.Vector3();
  placements.forEach((pl, i) => {
    e.set(0, pl.ry, 0);
    q.setFromEuler(e);
    s.set(pl.sx, pl.sy, pl.sz);
    p.set(pl.x, pl.y, pl.z);
    m.compose(p, q, s);
    mesh.setMatrixAt(i, m);
  });
  mesh.instanceMatrix.needsUpdate = true;
  mesh.frustumCulled = false;
  group.add(mesh);
  disposables.push(geo, mat);
}

function ringPoints(rnd: () => number, count: number, rMin: number, rMax: number) {
  // Square-ish perimeter (the battlefield is a square): distance is measured to the square edge, not a circle,
  // so scenery hugs the playable border evenly on every side instead of leaving big gaps at the corners.
  const out: { x: number; z: number; a: number }[] = [];
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2 + (rnd() - 0.5) * 0.18;
    const edge = rMin + rnd() * (rMax - rMin);
    const k = edge / Math.max(Math.abs(Math.cos(a)), Math.abs(Math.sin(a)));
    out.push({ x: Math.cos(a) * k, z: Math.sin(a) * k, a });
  }
  return out;
}

/** Slow rolling multiplier so skylines have saddles and peaks instead of uniform heights. */
function skyline(a: number, seed: number) {
  return 0.62 + 0.38 * Math.sin(a * 3 + seed) * Math.cos(a * 5 - seed * 1.7);
}

const THEATER_STYLE: Record<CampaignTheater, { kind: 'ridge' | 'towers' | 'mesa' | 'mixed'; tone: number; accentGlow: boolean }> = {
  hub: { kind: 'mixed', tone: 0x59614f, accentGlow: false },
  europe: { kind: 'ridge', tone: 0x6c7380, accentGlow: false },
  asia: { kind: 'towers', tone: 0x3a4658, accentGlow: true },
  heartland: { kind: 'mesa', tone: 0x8a5c3e, accentGlow: false },
};

function buildPerimeter(node: CampaignMapNode, lowQuality: boolean, disposables: { dispose: () => void }[]) {
  const group = new THREE.Group();
  const rnd = mulberry32(hashString(node.key));
  const style = THEATER_STYLE[node.theater];
  const tone = new THREE.Color(style.tone);
  const mix = new THREE.Color(node.theme.fogColor);
  tone.lerp(mix, 0.45);
  const density = lowQuality ? 0.55 : 1;
  const mat = new THREE.MeshStandardMaterial({ color: tone, roughness: 0.95, metalness: 0.02, flatShading: true });

  if (style.kind === 'ridge' || style.kind === 'mixed') {
    const geo = new THREE.ConeGeometry(1, 1, 5);
    // three layers: foothills hug the border, mid ridge, tall far range (hazier through fog)
    const layers = [
      { n: 34, r0: 41, r1: 48, h0: 5, h1: 11, w0: 9, w1: 15 },
      { n: 28, r0: 50, r1: 60, h0: 12, h1: 26, w0: 12, w1: 20 },
      { n: 22, r0: 64, r1: 80, h0: 26, h1: 48, w0: 16, w1: 26 },
    ];
    layers.forEach((L, li) => {
      const pts = ringPoints(rnd, Math.round(L.n * density), L.r0, L.r1).map((p) => {
        const h = (L.h0 + rnd() * (L.h1 - L.h0)) * skyline(p.a, li * 1.9);
        return { x: p.x, y: h / 2 - 0.5, z: p.z, sx: L.w0 + rnd() * (L.w1 - L.w0), sy: h, sz: L.w0 + rnd() * (L.w1 - L.w0), ry: rnd() * 3 };
      });
      addInstanced(group, geo, mat, pts, disposables);
    });
    // snow caps on the tall far range
    const capMat = new THREE.MeshStandardMaterial({ color: 0xe8eef2, roughness: 1, flatShading: true });
    const capGeo = new THREE.ConeGeometry(0.34, 0.3, 5);
    const caps = ringPoints(rnd, Math.round(16 * density), 64, 80).map((p) => {
      const h = (34 + rnd() * 14) * skyline(p.a, 3.8);
      const w = 16 + rnd() * 8;
      return { x: p.x, y: h * 0.86, z: p.z, sx: w, sy: h * 0.5, sz: w, ry: rnd() * 3 };
    });
    if (node.theater === 'europe') addInstanced(group, capGeo, capMat, caps, disposables);
    // pine/tree belt right at the border
    const treeMat = new THREE.MeshStandardMaterial({ color: new THREE.Color(node.theme.accentColor).lerp(new THREE.Color(0x2c4a2a), 0.6), roughness: 1, flatShading: true });
    const treeGeo = new THREE.ConeGeometry(1, 1, 6);
    const trees = ringPoints(rnd, Math.round(90 * density), 34, 44).map((p) => {
      const h = 4 + rnd() * 5;
      return { x: p.x, y: h / 2, z: p.z, sx: 1.6 + rnd(), sy: h, sz: 1.6 + rnd(), ry: rnd() * 3 };
    });
    addInstanced(group, treeGeo, treeMat, trees, disposables);
  }

  if (style.kind === 'towers') {
    const geo = new THREE.BoxGeometry(1, 1, 1);
    const layers = [
      { n: 40, r0: 41, r1: 49, h0: 6, h1: 18 },
      { n: 36, r0: 52, r1: 63, h0: 14, h1: 36 },
      { n: 26, r0: 65, r1: 79, h0: 30, h1: 64 },
    ];
    layers.forEach((L, li) => {
      const pts = ringPoints(rnd, Math.round(L.n * density), L.r0, L.r1).map((p) => {
        const h = (L.h0 + rnd() * (L.h1 - L.h0)) * skyline(p.a, li * 2.3);
        return { x: p.x, y: h / 2, z: p.z, sx: 4 + rnd() * 6, sy: h, sz: 4 + rnd() * 6, ry: rnd() * 3 };
      });
      addInstanced(group, geo, mat, pts, disposables);
    });
    if (style.accentGlow) {
      // neon window strips: thin emissive boxes on a subset of towers
      const glowMat = new THREE.MeshBasicMaterial({ color: node.theme.accentColor });
      const strips = ringPoints(rnd, Math.round(44 * density), 42, 68).map((p) => {
        const h = 5 + rnd() * 20;
        return { x: p.x * 0.985, y: h, z: p.z * 0.985, sx: 0.5, sy: 0.35, sz: 5.5, ry: -p.a };
      });
      addInstanced(group, new THREE.BoxGeometry(1, 1, 1), glowMat, strips, disposables);
    }
  }

  if (style.kind === 'mesa') {
    const geo = new THREE.CylinderGeometry(0.8, 1, 1, 7);
    const layers = [
      { n: 26, r0: 41, r1: 49, h0: 4, h1: 10, w0: 8, w1: 14 },
      { n: 22, r0: 52, r1: 63, h0: 10, h1: 22, w0: 12, w1: 22 },
      { n: 16, r0: 65, r1: 82, h0: 22, h1: 40, w0: 18, w1: 30 },
    ];
    layers.forEach((L, li) => {
      const pts = ringPoints(rnd, Math.round(L.n * density), L.r0, L.r1).map((p) => {
        const h = (L.h0 + rnd() * (L.h1 - L.h0)) * skyline(p.a, li * 1.4);
        return { x: p.x, y: h / 2 - 0.5, z: p.z, sx: L.w0 + rnd() * (L.w1 - L.w0), sy: h, sz: L.w0 + rnd() * (L.w1 - L.w0) * 0.8, ry: rnd() * 3 };
      });
      addInstanced(group, geo, mat, pts, disposables);
    });
  }

  if (node.theme.weather === 'ember') {
    // lava glow band at the horizon for volcanic nodes
    const glowGeo = new THREE.TorusGeometry(58, 1.4, 6, 48);
    const glowMat = new THREE.MeshBasicMaterial({ color: 0xff5a1c, transparent: true, opacity: 0.55 });
    const glow = new THREE.Mesh(glowGeo, glowMat);
    glow.rotation.x = Math.PI / 2;
    glow.position.y = 0.4;
    group.add(glow);
    disposables.push(glowGeo, glowMat);
  }

  disposables.push(mat);
  return group;
}

export function buildCampaignFx(node: CampaignMapNode, lowQuality: boolean): CampaignFx {
  const group = new THREE.Group();
  group.name = 'campaign-fx';
  const disposables: { dispose: () => void }[] = [];
  group.add(buildPerimeter(node, lowQuality, disposables));

  const weather = buildWeather(node.theme.weather, lowQuality);
  if (weather) {
    group.add(weather.points);
    disposables.push(weather.geo, weather.mat);
  }
  const wrapSpan = AREA_XZ * 2;

  return {
    group,
    update(dt: number, focus: THREE.Vector3) {
      if (!weather) return;
      const { pos, spec, points } = weather;
      const h = Math.min(dt, 0.05);
      for (let i = 0; i < pos.length; i += 3) {
        pos[i + 1] -= spec.fallSpeed * h;
        pos[i] += (Math.sin(pos[i + 1] * 0.31 + i) * spec.drift) * h;
        pos[i + 2] += spec.drift * 0.25 * h;
        if (pos[i + 1] < 0) pos[i + 1] += AREA_Y;
        else if (pos[i + 1] > AREA_Y) pos[i + 1] -= AREA_Y;
        if (pos[i] > AREA_XZ) pos[i] -= wrapSpan;
        else if (pos[i] < -AREA_XZ) pos[i] += wrapSpan;
        if (pos[i + 2] > AREA_XZ) pos[i + 2] -= wrapSpan;
        else if (pos[i + 2] < -AREA_XZ) pos[i + 2] += wrapSpan;
      }
      (points.geometry.getAttribute('position') as THREE.BufferAttribute).needsUpdate = true;
      points.position.set(focus.x, 0, focus.z);
    },
    dispose() {
      disposables.forEach((d) => d.dispose());
    },
  };
}
