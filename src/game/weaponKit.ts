import * as THREE from 'three';

/**
 * Multi-part, real-world-proportioned weapon meshes for every humanoid rig.
 *
 * Rules (do not break, rigMotion / towerMotion / engine rely on them):
 *  - Group origin is the hand; barrel points along +Z, up is +Y.
 *  - `muzzleZ` values are unchanged from the old primitive guns so FX, tracers and aim IK still line up.
 *  - All geometry and materials are cached at module level (userData.shared) so dozens of towers stay cheap.
 *  - Tiny cosmetic parts are tagged `userData.lowDetail` so Low-effects mode hides them.
 */

export type WeaponKind =
  | 'pistol'
  | 'smg'
  | 'smg_mp5sd'
  | 'smg_mp7'
  | 'smg_vector'
  | 'smg_p90'
  | 'rifle'
  | 'lmg'
  | 'dmr'
  | 'sniper'
  | 'anti_materiel'
  | 'auto_sniper'
  | 'railgun'
  | 'quad_rocket'
  | 'flak_launcher'
  | 'sam_dual'
  | 'incendiary_flak'
  | 'twin_vulcan_flak'
  | 'shotgun'
  | 'rpg'
  | 'flamethrower'
  | 'none'
  | 'heavy_cannon';

const geoCache = new Map<string, THREE.BufferGeometry>();
const matCache = new Map<string, THREE.MeshStandardMaterial>();

function boxGeo(w: number, h: number, d: number): THREE.BufferGeometry {
  const k = `b${w}_${h}_${d}`;
  let g = geoCache.get(k);
  if (!g) {
    g = new THREE.BoxGeometry(w, h, d);
    g.userData.shared = true;
    geoCache.set(k, g);
  }
  return g;
}
function cylGeo(rt: number, rb: number, h: number, seg: number): THREE.BufferGeometry {
  const k = `c${rt}_${rb}_${h}_${seg}`;
  let g = geoCache.get(k);
  if (!g) {
    g = new THREE.CylinderGeometry(rt, rb, h, seg);
    g.userData.shared = true;
    geoCache.set(k, g);
  }
  return g;
}
function coneGeo(r: number, h: number, seg: number): THREE.BufferGeometry {
  const k = `n${r}_${h}_${seg}`;
  let g = geoCache.get(k);
  if (!g) {
    g = new THREE.ConeGeometry(r, h, seg);
    g.userData.shared = true;
    geoCache.set(k, g);
  }
  return g;
}
function torusGeo(r: number, t: number): THREE.BufferGeometry {
  const k = `t${r}_${t}`;
  let g = geoCache.get(k);
  if (!g) {
    g = new THREE.TorusGeometry(r, t, 6, 12);
    g.userData.shared = true;
    geoCache.set(k, g);
  }
  return g;
}
function m(color: number, rough = 0.6, metal = 0.2, emissive = 0, ei = 0): THREE.MeshStandardMaterial {
  const k = `${color}_${rough}_${metal}_${emissive}_${ei}`;
  let x = matCache.get(k);
  if (!x) {
    x = new THREE.MeshStandardMaterial({
      color,
      roughness: rough,
      metalness: metal,
      ...(emissive ? { emissive, emissiveIntensity: ei } : {}),
    });
    x.userData.shared = true;
    matCache.set(k, x);
  }
  return x;
}

// Palette (kept dark and matte: grounded military look)
const M = {
  steel: () => m(0x2a2f35, 0.42, 0.72),
  steelLite: () => m(0x4a525b, 0.4, 0.7),
  blued: () => m(0x1b1e22, 0.35, 0.78),
  poly: () => m(0x17191c, 0.82, 0.12),
  rubber: () => m(0x0c0d0e, 0.95, 0.02),
  olive: () => m(0x4c5e3f, 0.7, 0.12),
  tan: () => m(0x9c825a, 0.7, 0.1),
  brass: () => m(0xc79a3a, 0.3, 0.85),
  lens: () => m(0x38bdf8, 0.08, 0.85, 0x0ea5e9, 0.8),
  lensRed: () => m(0xef4444, 0.12, 0.5, 0xdc2626, 1.1),
  glowCyan: () => m(0x38bdf8, 0.2, 0.5, 0x0ea5e9, 1.6),
  amber: () => m(0xf97316, 0.2, 0.25, 0xea580c, 1.6),
  warhead: () => m(0xc9382e, 0.5, 0.2),
  white: () => m(0xe5e7eb, 0.6, 0.1),
};

type Opt = { rx?: number; ry?: number; rz?: number; detail?: boolean; noShadow?: boolean };

function put(g: THREE.Group, geo: THREE.BufferGeometry, mat: THREE.Material, x: number, y: number, z: number, o: Opt = {}) {
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.set(x, y, z);
  if (o.rx || o.ry || o.rz) mesh.rotation.set(o.rx ?? 0, o.ry ?? 0, o.rz ?? 0);
  if (!o.noShadow) {
    mesh.castShadow = true;
    mesh.receiveShadow = true;
  }
  if (o.detail) mesh.userData.lowDetail = true;
  g.add(mesh);
  return mesh;
}
const box = (g: THREE.Group, w: number, h: number, d: number, x: number, y: number, z: number, mat: THREE.Material, o?: Opt) =>
  put(g, boxGeo(w, h, d), mat, x, y, z, o);
/** Cylinder lying along Z. rt = radius at the muzzle end. */
const tube = (g: THREE.Group, rt: number, rb: number, len: number, x: number, y: number, z: number, mat: THREE.Material, o: Opt = {}, seg = 8) =>
  put(g, cylGeo(rt, rb, len, seg), mat, x, y, z, { ...o, rx: Math.PI / 2 + (o.rx ?? 0) });
/** Cylinder lying along X (drums, turrets). */
const drum = (g: THREE.Group, r: number, w: number, x: number, y: number, z: number, mat: THREE.Material, o: Opt = {}, seg = 10) =>
  put(g, cylGeo(r, r, w, seg), mat, x, y, z, { ...o, rz: Math.PI / 2 });

// ---------- shared sub-assemblies ----------

/** Picatinny rail with slot teeth. */
function rail(g: THREE.Group, y: number, z0: number, z1: number, mat = M.blued()) {
  const len = z1 - z0;
  box(g, 0.05, 0.025, len, 0, y, (z0 + z1) / 2, mat);
  const n = Math.max(3, Math.floor(len / 0.09));
  for (let i = 0; i < n; i++) {
    box(g, 0.056, 0.012, 0.03, 0, y + 0.014, z0 + (i + 0.5) * (len / n), M.rubber(), { detail: true, noShadow: true });
  }
}

/** Handguard with M-LOK style slots on both sides. */
function handguard(g: THREE.Group, w: number, h: number, z0: number, z1: number, y: number, mat: THREE.Material) {
  const len = z1 - z0;
  box(g, w, h, len, 0, y, (z0 + z1) / 2, mat);
  const n = Math.floor(len / 0.1);
  for (let i = 0; i < n; i++) {
    const z = z0 + 0.06 + i * ((len - 0.1) / Math.max(1, n - 1));
    for (const s of [-1, 1]) box(g, 0.01, h * 0.3, 0.05, s * (w / 2 + 0.004), y, z, M.rubber(), { detail: true, noShadow: true });
  }
}

/** Curved box magazine (two stacked boxes give a believable bananna curve). */
function curvedMag(g: THREE.Group, z: number, y: number, w: number, d: number, h: number, mat: THREE.Material, curve = 0.16) {
  box(g, w, h * 0.55, d, 0, y, z, mat, { rx: curve * 0.4 });
  box(g, w, h * 0.55, d, 0, y - h * 0.46, z + h * 0.1 * curve * 4, mat, { rx: curve });
  box(g, w + 0.012, 0.03, d + 0.012, 0, y - h * 0.74, z + h * 0.2 * curve * 4, M.rubber(), { rx: curve, detail: true });
}

function pistolGrip(g: THREE.Group, z: number, y = -0.1, mat = M.poly()) {
  box(g, 0.095, 0.2, 0.1, 0, y, z, mat, { rx: -0.28 });
  // stippling panel
  box(g, 0.1, 0.1, 0.012, 0, y, z - 0.052, M.rubber(), { rx: -0.28, detail: true, noShadow: true });
}

function triggerGuard(g: THREE.Group, z: number, y = -0.075) {
  box(g, 0.02, 0.016, 0.15, 0, y - 0.03, z, M.blued(), { detail: true });
  box(g, 0.02, 0.05, 0.016, 0, y, z + 0.07, M.blued(), { detail: true });
  box(g, 0.012, 0.045, 0.014, 0, y + 0.0, z - 0.01, M.steelLite(), { detail: true, rx: 0.3 });
}

/** Birdcage / three-prong flash hider with real slots. */
function flashHider(g: THREE.Group, y: number, z: number, r = 0.045, len = 0.12) {
  tube(g, r, r, len, 0, y, z, M.blued());
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    box(g, 0.012, 0.012, len * 0.6, Math.cos(a) * r, y + Math.sin(a) * r, z, M.rubber(), { detail: true, noShadow: true });
  }
}

/** Port-drilled muzzle brake. */
function muzzleBrake(g: THREE.Group, y: number, z: number, w: number, len: number) {
  box(g, w, w, len, 0, y, z, M.blued());
  for (let i = 0; i < 3; i++) {
    const zz = z - len / 2 + len * (0.22 + i * 0.28);
    for (const s of [-1, 1]) box(g, 0.014, w * 0.55, len * 0.1, s * (w / 2 + 0.002), y, zz, M.rubber(), { detail: true, noShadow: true });
  }
}

/** Fluted barrel: core + ring lands. */
function flutedBarrel(g: THREE.Group, y: number, z0: number, z1: number, r: number) {
  const len = z1 - z0;
  tube(g, r, r * 1.08, len, 0, y, (z0 + z1) / 2, M.steel());
  const n = Math.floor(len / 0.13);
  for (let i = 0; i < n; i++) {
    tube(g, r * 1.2, r * 1.2, 0.035, 0, y, z0 + 0.1 + i * ((len - 0.15) / Math.max(1, n - 1)), M.blued(), { detail: true }, 8);
  }
}

/** Magnified scope with turrets, sunshade and lenses. */
function scope(g: THREE.Group, y: number, z: number, len: number, r: number, lensMat: THREE.Material = M.lens()) {
  tube(g, r, r, len, 0, y, z, M.poly());
  tube(g, r * 1.28, r * 0.8, len * 0.3, 0, y, z + len * 0.5 + len * 0.1, M.poly(), { detail: true }); // objective bell / sunshade
  tube(g, r * 1.12, r * 0.9, len * 0.16, 0, y, z - len * 0.5, M.poly(), { detail: true }); // eyepiece
  put(g, cylGeo(r * 0.92, r * 0.92, 0.012, 10), lensMat, 0, y, z + len * 0.5 + len * 0.26, { rx: Math.PI / 2, noShadow: true });
  // windage / elevation turrets
  box(g, r * 0.7, r * 0.6, r * 0.7, 0, y + r * 1.15, z, M.blued(), { detail: true });
  box(g, r * 0.6, r * 0.7, r * 0.7, r * 1.15, y, z, M.blued(), { detail: true });
  // rings
  for (const dz of [-len * 0.25, len * 0.25]) box(g, r * 1.2, r * 0.7, 0.04, 0, y - r * 0.95, z + dz, M.blued());
}

function bipod(g: THREE.Group, z: number, spread: number, drop: number, folded = false) {
  const before = g.children.length;
  box(g, 0.12, 0.12, 0.07, 0, -0.02, z, M.blued(), { detail: true }); // mount clamp bridging to the forend
  for (const s of [-1, 1]) {
    if (folded) {
      // legs folded forward, lying under the handguard
      box(g, 0.03, 0.03, drop, s * 0.05, -0.1, z + drop * 0.5, M.steel(), { detail: true });
    } else {
      box(g, 0.035, drop, 0.035, s * (spread * 0.6), -0.07 - drop / 2, z, M.steel(), { detail: true, rz: -s * 0.2 });
      box(g, 0.08, 0.03, 0.1, s * spread, -0.07 - drop, z, M.rubber(), { detail: true });
    }
  }
  for (const part of g.children.slice(before)) part.userData.builtinBipod = true; // hidden while the deployable one is out
}

function ejectionPort(g: THREE.Group, y: number, z: number, side = 1) {
  box(g, 0.012, 0.06, 0.12, side * 0.078, y, z, M.rubber(), { noShadow: true });
}

function frontSight(g: THREE.Group, y: number, z: number) {
  box(g, 0.012, 0.09, 0.012, 0, y + 0.04, z, M.blued(), { detail: true });
  box(g, 0.05, 0.02, 0.05, 0, y, z, M.blued(), { detail: true });
}

function redDot(g: THREE.Group, y: number, z: number) {
  box(g, 0.07, 0.025, 0.12, 0, y, z, M.blued(), { detail: true });
  box(g, 0.075, 0.07, 0.014, 0, y + 0.055, z + 0.055, M.poly(), { detail: true });
  box(g, 0.05, 0.05, 0.01, 0, y + 0.055, z + 0.064, M.lensRed(), { detail: true, noShadow: true });
}

function stockAr(g: THREE.Group, y: number, mat: THREE.Material = M.poly()) {
  tube(g, 0.026, 0.026, 0.22, 0, y, -0.12, M.blued(), {}, 6); // buffer tube
  box(g, 0.095, 0.15, 0.2, 0, y - 0.02, -0.26, mat);
  box(g, 0.1, 0.17, 0.03, 0, y - 0.02, -0.375, M.rubber()); // butt pad
  box(g, 0.075, 0.03, 0.12, 0, y + 0.075, -0.25, mat, { detail: true }); // cheek riser
}

// ---------- the builder ----------

export function buildWeapon(kind: WeaponKind): { group: THREE.Group; muzzleZ: number; flashColor: number } {
  const g = new THREE.Group();
  let muzzleZ = 0.85;
  let flashColor = 0xffd54f;
  const steel = M.steel();
  const blued = M.blued();
  const poly = M.poly();
  const olive = M.olive();
  const tan = M.tan();

  switch (kind) {
    case 'pistol': {
      box(g, 0.11, 0.075, 0.44, 0, 0.065, 0.2, steel); // slide
      for (let i = 0; i < 4; i++) box(g, 0.116, 0.07, 0.012, 0, 0.065, 0.06 + i * 0.022, blued, { detail: true, noShadow: true }); // rear serrations
      box(g, 0.1, 0.05, 0.4, 0, 0.0, 0.18, poly); // frame
      tube(g, 0.016, 0.016, 0.05, 0, 0.065, 0.44, blued, {}, 6); // barrel tip
      box(g, 0.014, 0.022, 0.014, 0, 0.115, 0.4, blued, { detail: true }); // front sight
      box(g, 0.05, 0.022, 0.02, 0, 0.115, 0.0, blued, { detail: true }); // rear sight
      box(g, 0.09, 0.17, 0.095, 0, -0.1, 0.02, poly, { rx: -0.2 }); // grip
      box(g, 0.095, 0.02, 0.1, 0, -0.195, 0.0, blued, { rx: -0.2, detail: true }); // mag baseplate
      box(g, 0.012, 0.014, 0.12, 0, -0.045, 0.14, blued, { detail: true }); // trigger guard
      muzzleZ = 0.46;
      break;
    }
    case 'smg': {
      box(g, 0.12, 0.17, 0.44, 0, 0.04, 0.2, M.steelLite()); // receiver
      handguard(g, 0.115, 0.12, 0.4, 0.72, 0.045, poly);
      rail(g, 0.135, -0.02, 0.4);
      tube(g, 0.02, 0.022, 0.26, 0, 0.05, 0.84 - 0.1, blued, {}, 6); // barrel
      flashHider(g, 0.05, 0.8, 0.032, 0.1);
      curvedMag(g, 0.3, -0.12, 0.08, 0.1, 0.27, blued, 0.1);
      pistolGrip(g, 0.04, -0.1);
      triggerGuard(g, 0.14, -0.06);
      ejectionPort(g, 0.07, 0.22);
      box(g, 0.025, 0.025, 0.05, 0.075, 0.07, 0.17, M.brass(), { detail: true }); // charging handle
      box(g, 0.07, 0.07, 0.07, 0, -0.07, 0.56, poly, { detail: true }); // foregrip
      redDot(g, 0.155, 0.14);
      // collapsible stock
      tube(g, 0.022, 0.022, 0.2, 0, 0.04, -0.1, blued, {}, 6);
      box(g, 0.09, 0.12, 0.14, 0, 0.03, -0.24, poly);
      box(g, 0.095, 0.14, 0.025, 0, 0.03, -0.32, M.rubber());
      muzzleZ = 0.84;
      break;
    }
    case 'smg_mp5sd': {
      // Suppressed MP5SD / MP5K: integrated cylindrical suppressor shroud, curved 9mm mag, retractable wire stock
      box(g, 0.115, 0.16, 0.42, 0, 0.04, 0.18, blued); // stamped steel upper receiver
      tube(g, 0.056, 0.056, 0.52, 0, 0.06, 0.62, M.rubber(), {}, 12); // integrated cylindrical suppressor shroud
      tube(g, 0.062, 0.062, 0.16, 0, 0.06, 0.42, poly, { detail: true }, 10); // ribbed suppressor handguard collar
      for (let i = 0; i < 4; i++) {
        tube(g, 0.06, 0.06, 0.018, 0, 0.06, 0.52 + i * 0.065, blued, { detail: true }, 10);
      }
      tube(g, 0.018, 0.018, 0.04, 0, 0.06, 0.89, steel, { detail: true }, 8); // suppressor muzzle cap
      rail(g, 0.13, 0.0, 0.36);
      redDot(g, 0.148, 0.16);
      curvedMag(g, 0.28, -0.13, 0.068, 0.095, 0.3, blued, 0.22); // iconic curved 9mm MP5 magazine
      pistolGrip(g, 0.02, -0.1, poly);
      triggerGuard(g, 0.12, -0.06);
      ejectionPort(g, 0.065, 0.2);
      // Cocking tube above suppressor
      tube(g, 0.024, 0.024, 0.28, 0, 0.125, 0.34, blued, { detail: true }, 8);
      box(g, 0.022, 0.022, 0.048, -0.068, 0.12, 0.36, steel, { detail: true }); // charging handle
      // Retractable twin wire stock
      for (const s of [-0.048, 0.048]) {
        tube(g, 0.012, 0.012, 0.32, s, 0.04, -0.18, steel, {}, 6);
      }
      box(g, 0.115, 0.145, 0.032, 0, 0.02, -0.35, M.rubber());
      muzzleZ = 0.9;
      flashColor = 0xdbeafe;
      break;
    }
    case 'smg_mp7': {
      // HK MP7A1 PDW: compact bullpup-style grip magazine, top rail micro-dot optic, front folding vertical grip
      box(g, 0.105, 0.175, 0.56, 0, 0.045, 0.26, poly); // compact monolithic PDW shell
      box(g, 0.112, 0.055, 0.44, 0, 0.095, 0.26, blued, { detail: true }); // upper slide plate
      rail(g, 0.145, 0.02, 0.52); // full-length top Picatinny rail
      redDot(g, 0.165, 0.18); // micro-dot optic
      box(g, 0.06, 0.04, 0.05, 0, 0.165, 0.48, blued, { detail: true }); // flip-up front sight
      // Exposed short barrel + flash hider
      tube(g, 0.022, 0.024, 0.22, 0, 0.06, 0.64, steel, {}, 8);
      flashHider(g, 0.06, 0.74, 0.032, 0.09);
      // Grip-fed magazine sticking from bottom of pistol grip
      pistolGrip(g, 0.16, -0.09, poly);
      box(g, 0.072, 0.18, 0.082, 0, -0.22, 0.14, blued, { rx: -0.18 }); // extended 40rd grip mag
      box(g, 0.078, 0.024, 0.088, 0, -0.32, 0.11, M.rubber(), { rx: -0.18, detail: true });
      triggerGuard(g, 0.28, -0.065);
      // Signature front folding vertical grip
      box(g, 0.068, 0.2, 0.072, 0, -0.125, 0.49, poly, { rx: 0.06 });
      box(g, 0.074, 0.032, 0.08, 0, -0.025, 0.49, blued, { detail: true });
      // Collapsible dual-rail wire stock
      for (const s of [-0.045, 0.045]) {
        box(g, 0.016, 0.022, 0.28, s, 0.055, -0.15, steel);
      }
      box(g, 0.1, 0.135, 0.03, 0, 0.04, -0.3, M.rubber());
      muzzleZ = 0.79;
      flashColor = 0xfef08a;
      break;
    }
    case 'smg_vector': {
      // KRISS Vector: angled recoil-mitigation lower receiver housing, extended stick magazine, high-ROF SMG
      box(g, 0.125, 0.115, 0.56, 0, 0.09, 0.26, M.steelLite()); // flat upper receiver
      // Signature angled Super V recoil housing dropping sharply in front of grip
      box(g, 0.128, 0.26, 0.22, 0, -0.065, 0.4, poly, { rx: 0.22 });
      box(g, 0.134, 0.06, 0.16, 0, -0.095, 0.43, M.rubber(), { rx: 0.22, detail: true }); // side vent insert
      box(g, 0.118, 0.12, 0.18, 0, 0.01, 0.54, poly); // forward shroud nose
      rail(g, 0.155, -0.01, 0.52); // long top rail
      redDot(g, 0.178, 0.24);
      // Low bore-axis stub barrel + square compensator shroud
      tube(g, 0.028, 0.03, 0.22, 0, 0.015, 0.7, blued, {}, 8);
      muzzleBrake(g, 0.015, 0.78, 0.075, 0.12);
      // Extended straight Glock-style stick magazine angled rearward
      box(g, 0.076, 0.36, 0.088, 0, -0.23, 0.3, blued, { rx: -0.22 });
      box(g, 0.084, 0.03, 0.096, 0, -0.41, 0.26, M.rubber(), { rx: -0.22, detail: true });
      pistolGrip(g, 0.0, -0.09, poly);
      triggerGuard(g, 0.11, -0.055);
      // Skeletonized folding side stock
      box(g, 0.065, 0.032, 0.28, 0, 0.08, -0.15, poly);
      box(g, 0.065, 0.032, 0.26, 0, -0.015, -0.14, poly, { rx: -0.2 });
      box(g, 0.092, 0.145, 0.032, 0, 0.02, -0.3, M.rubber());
      muzzleZ = 0.85;
      flashColor = 0xfb923c;
      break;
    }
    case 'smg_p90': {
      // FN P90 PDW: sleek bullpup ergonomic frame, top-mounted translucent horizontal magazine, integrated reflex sight
      box(g, 0.118, 0.155, 0.72, 0, 0.03, 0.16, poly); // sleek polymer bullpup chassis
      box(g, 0.11, 0.09, 0.28, 0, 0.09, 0.44, M.blued()); // forward sight bridge housing
      // Top-mounted translucent horizontal 50-round magazine + visible amber brass cartridges inside
      box(g, 0.112, 0.052, 0.48, 0, 0.132, 0.06, m(0x64748b, 0.22, 0.18));
      for (let i = 0; i < 6; i++) {
        box(g, 0.092, 0.026, 0.042, 0, 0.132, -0.12 + i * 0.072, M.brass(), { detail: true, noShadow: true });
      }
      // Integrated elevated reflex sight tower
      box(g, 0.086, 0.078, 0.13, 0, 0.175, 0.44, blued);
      box(g, 0.056, 0.042, 0.014, 0, 0.18, 0.506, M.lensRed(), { noShadow: true });
      // Bullpup thumbhole grip contour + trigger guard nose
      box(g, 0.09, 0.14, 0.11, 0, -0.09, 0.22, poly, { rx: -0.24 });
      box(g, 0.08, 0.03, 0.24, 0, -0.13, 0.36, poly);
      box(g, 0.09, 0.13, 0.06, 0, -0.065, 0.46, poly); // vertical forward finger hook
      // Recessed short bullpup barrel + slotted muzzle tip
      tube(g, 0.026, 0.028, 0.2, 0, 0.055, 0.6, steel, {}, 8);
      flashHider(g, 0.055, 0.69, 0.036, 0.09);
      // Integrated rear buttplate
      box(g, 0.122, 0.175, 0.045, 0, 0.02, -0.22, M.rubber());
      muzzleZ = 0.74;
      flashColor = 0x38bdf8;
      break;
    }
    case 'rifle': {
      // AR/SCAR-pattern carbine
      box(g, 0.125, 0.1, 0.34, 0, 0.1, 0.2, steel); // upper
      box(g, 0.12, 0.09, 0.3, 0, 0.01, 0.2, poly); // lower
      ejectionPort(g, 0.12, 0.22);
      box(g, 0.012, 0.022, 0.1, 0.07, 0.1, 0.1, M.brass(), { detail: true }); // dust cover hinge
      box(g, 0.03, 0.03, 0.05, 0, 0.17, 0.0, blued, { detail: true }); // charging handle
      rail(g, 0.165, -0.04, 0.4);
      handguard(g, 0.125, 0.115, 0.38, 0.75, 0.085, olive);
      rail(g, 0.15, 0.4, 0.74);
      box(g, 0.05, 0.05, 0.05, 0, 0.13, 0.8, blued, { detail: true }); // gas block
      tube(g, 0.012, 0.012, 0.34, 0, 0.14, 0.58, blued, { detail: true }, 5); // gas tube
      tube(g, 0.02, 0.026, 0.3, 0, 0.09, 0.9, steel, {}, 6); // barrel
      flashHider(g, 0.09, 1.07, 0.034, 0.14);
      curvedMag(g, 0.26, -0.09, 0.085, 0.13, 0.27, blued, 0.2);
      pistolGrip(g, 0.0, -0.1);
      triggerGuard(g, 0.1, -0.06);
      stockAr(g, 0.04, olive);
      redDot(g, 0.19, 0.18);
      frontSight(g, 0.15, 0.76);
      muzzleZ = 1.14;
      break;
    }
    case 'lmg': {
      // M60 / M249 style
      box(g, 0.19, 0.2, 0.7, 0, 0.04, 0.28, steel); // receiver
      box(g, 0.18, 0.04, 0.3, 0, 0.17, 0.34, blued); // feed tray cover
      // belt-fed ammo box + visible belt
      box(g, 0.14, 0.2, 0.24, -0.15, -0.13, 0.32, olive);
      box(g, 0.145, 0.03, 0.245, -0.15, -0.025, 0.32, blued, { detail: true });
      for (let i = 0; i < 5; i++) box(g, 0.04, 0.05, 0.02, -0.09 + i * -0.0, 0.0 - i * 0.0, 0.2 + i * 0.045, M.brass(), { detail: true, noShadow: true });
      // vented shroud
      tube(g, 0.07, 0.07, 0.5, 0, 0.07, 0.85, blued, {}, 8);
      for (let i = 0; i < 5; i++) for (const s of [-1, 1]) box(g, 0.012, 0.03, 0.04, s * 0.072, 0.07, 0.65 + i * 0.09, M.rubber(), { detail: true, noShadow: true });
      tube(g, 0.03, 0.03, 0.34, 0, 0.07, 1.27, steel, {}, 6); // exposed barrel
      flashHider(g, 0.07, 1.42, 0.05, 0.14);
      box(g, 0.05, 0.08, 0.3, 0, 0.27, 0.36, blued, { detail: true }); // carry handle
      box(g, 0.03, 0.04, 0.03, 0, 0.2, 0.2, blued, { detail: true });
      box(g, 0.03, 0.06, 0.03, 0, 0.2, 0.58, blued, { detail: true });
      pistolGrip(g, 0.0, -0.1);
      triggerGuard(g, 0.1, -0.06);
      box(g, 0.12, 0.2, 0.3, 0, 0.0, -0.2, olive); // stock
      box(g, 0.13, 0.22, 0.03, 0, 0.0, -0.36, M.rubber());
      bipod(g, 0.85, 0.18, 0.28);
      muzzleZ = 1.44;
      break;
    }
    case 'dmr': {
      // SR-25 / M110 style
      box(g, 0.125, 0.1, 0.36, 0, 0.1, 0.22, steel);
      box(g, 0.12, 0.09, 0.32, 0, 0.01, 0.22, tan);
      rail(g, 0.165, -0.06, 0.6);
      handguard(g, 0.115, 0.11, 0.42, 1.0, 0.09, tan);
      tube(g, 0.025, 0.032, 0.96, 0, 0.09, 1.1, steel, {}, 8);
      muzzleBrake(g, 0.09, 1.55, 0.085, 0.14);
      curvedMag(g, 0.3, -0.09, 0.09, 0.14, 0.24, blued, 0.06);
      pistolGrip(g, 0.0, -0.1);
      triggerGuard(g, 0.12, -0.06);
      box(g, 0.1, 0.17, 0.3, 0, 0.02, -0.2, tan); // fixed stock
      box(g, 0.075, 0.05, 0.2, 0, 0.115, -0.2, tan, { detail: true }); // adjustable cheek riser
      box(g, 0.105, 0.19, 0.03, 0, 0.02, -0.36, M.rubber());
      scope(g, 0.245, 0.28, 0.46, 0.058);
      bipod(g, 1.0, 0.16, 0.26, true);
      muzzleZ = 1.65;
      flashColor = 0xfff3b0;
      break;
    }
    case 'sniper': {
      // bolt-action precision rifle (Remington 700 / AI chassis)
      box(g, 0.11, 0.15, 1.2, 0, 0.0, 0.35, olive); // chassis stock + long forend
      box(g, 0.07, 0.07, 0.3, 0, 0.095, -0.12, olive, { detail: true }); // cheek rest
      box(g, 0.115, 0.19, 0.035, 0, 0.0, -0.285, M.rubber()); // recoil pad
      box(g, 0.13, 0.14, 0.4, 0, 0.1, 0.24, steel); // receiver
      // bolt + swept handle with knob
      tube(g, 0.026, 0.026, 0.3, 0, 0.12, 0.0, steel, {}, 6);
      box(g, 0.1, 0.022, 0.022, 0.07, 0.115, 0.1, steel, { detail: true });
      put(g, new THREE.SphereGeometry(0.03, 6, 6), M.brass(), 0.125, 0.0 + 0.115 - 0.01, 0.1, { detail: true });
      ejectionPort(g, 0.135, 0.28);
      box(g, 0.08, 0.2, 0.1, 0, -0.1, 0.3, blued, { rx: 0.06 }); // detachable box mag
      pistolGrip(g, 0.0, -0.08);
      triggerGuard(g, 0.12, -0.04);
      flutedBarrel(g, 0.1, 0.44, 1.68, 0.03);
      tube(g, 0.056, 0.056, 0.28, 0, 0.1, 1.76, blued, {}, 10); // suppressor
      tube(g, 0.04, 0.056, 0.06, 0, 0.1, 1.62, blued, { detail: true }, 8);
      scope(g, 0.245, 0.24, 0.5, 0.062);
      bipod(g, 0.85, 0.17, 0.34);
      muzzleZ = 1.94;
      flashColor = 0xfef08a;
      break;
    }
    case 'anti_materiel': {
      // Barrett M82 / M107 style
      box(g, 0.19, 0.2, 0.98, 0, 0.05, 0.3, M.steelLite()); // receiver
      box(g, 0.2, 0.06, 0.3, 0, 0.17, 0.2, blued, { detail: true }); // carry/rail
      rail(g, 0.2, -0.1, 0.8);
      box(g, 0.14, 0.2, 0.3, 0, -0.14, 0.32, tan); // large box magazine
      box(g, 0.15, 0.03, 0.31, 0, -0.24, 0.32, blued, { detail: true });
      // heavy fluted barrel
      tube(g, 0.052, 0.065, 1.4, 0, 0.1, 1.38, steel, {}, 10);
      for (let i = 0; i < 6; i++) tube(g, 0.075, 0.075, 0.05, 0, 0.1, 0.8 + i * 0.2, blued, { detail: true }, 10);
      // big perforated muzzle brake
      box(g, 0.2, 0.15, 0.3, 0, 0.1, 2.16, blued);
      for (let i = 0; i < 4; i++) for (const s of [-1, 1]) box(g, 0.02, 0.1, 0.035, s * 0.102, 0.1, 2.06 + i * 0.07, M.rubber(), { detail: true, noShadow: true });
      box(g, 0.1, 0.14, 0.28, 0, 0.0, -0.1, steel); // buffer
      box(g, 0.14, 0.22, 0.05, 0, 0.0, -0.28, M.rubber()); // recoil pad
      pistolGrip(g, 0.1, -0.1);
      triggerGuard(g, 0.2, -0.06);
      scope(g, 0.3, 0.3, 0.62, 0.078);
      bipod(g, 0.72, 0.22, 0.4);
      muzzleZ = 2.34;
      flashColor = 0xbae6fd;
      break;
    }
    case 'auto_sniper': {
      // semi-auto recon rifle (Mk 14 / M110 SASS) with suppressor
      box(g, 0.13, 0.1, 0.38, 0, 0.1, 0.24, steel);
      box(g, 0.125, 0.09, 0.34, 0, 0.01, 0.24, M.steelLite());
      rail(g, 0.165, -0.06, 0.6);
      handguard(g, 0.12, 0.11, 0.44, 0.98, 0.09, poly);
      tube(g, 0.026, 0.03, 0.62, 0, 0.09, 1.0, steel, {}, 8);
      tube(g, 0.058, 0.058, 0.34, 0, 0.09, 1.32, blued, {}, 10); // suppressor
      curvedMag(g, 0.32, -0.09, 0.09, 0.14, 0.26, blued, 0.07);
      pistolGrip(g, 0.0, -0.1);
      triggerGuard(g, 0.12, -0.06);
      box(g, 0.1, 0.17, 0.3, 0, 0.02, -0.2, poly);
      box(g, 0.075, 0.05, 0.2, 0, 0.115, -0.2, poly, { detail: true });
      box(g, 0.105, 0.19, 0.03, 0, 0.02, -0.36, M.rubber());
      scope(g, 0.245, 0.26, 0.42, 0.055);
      box(g, 0.06, 0.06, 0.14, 0.095, 0.07, 0.62, blued, { detail: true }); // IR laser
      put(g, boxGeo(0.04, 0.04, 0.01), M.glowCyan(), 0.095, 0.07, 0.695, { detail: true, noShadow: true });
      bipod(g, 0.82, 0.16, 0.34);
      muzzleZ = 1.48;
      flashColor = 0x7dd3fc;
      break;
    }
    case 'railgun': {
      // Twin-rail magnetic rifle: split rails, visible coils in the gap, rear power cell, foregrip, ballistic scope
      const slate = m(0x2b323a, 0.45, 0.7);
      const coil = M.glowCyan();
      box(g, 0.2, 0.22, 0.9, 0, 0.04, 0.18, slate); // main housing
      box(g, 0.16, 0.2, 0.34, 0, 0.04, -0.2, blued); // rear power-cell housing
      for (let i = 0; i < 3; i++) put(g, boxGeo(0.165, 0.025, 0.05), coil, 0, 0.04 + (i - 1) * 0.06, -0.38, { detail: true, noShadow: true }); // cell indicator bars
      for (const y of [0.15, -0.045]) box(g, 0.085, 0.055, 1.3, 0, y, 1.0, steel); // upper & lower barrel rails
      // coils across the barrel gap
      for (let i = 0; i < 7; i++) {
        put(g, boxGeo(0.095, 0.2, 0.028), coil, 0, 0.0525, 0.62 + i * 0.16, { noShadow: true, detail: i % 2 === 1 });
      }
      put(g, boxGeo(0.03, 0.06, 1.05), m(0x0ea5e9, 0.2, 0.3, 0x38bdf8, 1.0), 0, 0.0525, 1.12, { noShadow: true }); // plasma core
      box(g, 0.14, 0.2, 0.08, 0, 0.0525, 1.68, steel); // muzzle collar
      pistolGrip(g, -0.02, -0.12);
      triggerGuard(g, 0.1, -0.08);
      box(g, 0.06, 0.18, 0.07, 0, -0.14, 0.62, poly, { rx: 0.35 }); // angled foregrip
      // digital ballistic scope
      box(g, 0.1, 0.1, 0.34, 0, 0.27, 0.22, blued);
      put(g, boxGeo(0.07, 0.07, 0.012), M.lens(), 0, 0.27, 0.397, { noShadow: true });
      box(g, 0.075, 0.03, 0.06, 0, 0.345, 0.2, M.glowCyan(), { detail: true, noShadow: true });
      box(g, 0.02, 0.04, 0.02, 0.14, 0.1, 0.92, M.lensRed(), { detail: true, noShadow: true }); // charge indicator
      muzzleZ = 1.76;
      flashColor = 0x38bdf8;
      break;
    }
    case 'quad_rocket': {
      box(g, 0.46, 0.46, 0.95, 0, 0.14, 0.28, olive);
      box(g, 0.5, 0.5, 0.1, 0, 0.14, 0.76, blued); // front frame
      box(g, 0.5, 0.5, 0.1, 0, 0.14, -0.14, blued); // rear frame
      const tubeMat = m(0x14171a, 0.5, 0.6);
      for (const dx of [-0.11, 0.11]) {
        for (const dy of [-0.11, 0.11]) {
          tube(g, 0.075, 0.075, 0.18, dx, 0.14 + dy, 0.74, tubeMat, {}, 10);
          tube(g, 0.012, 0.062, 0.14, dx, 0.14 + dy, 0.84, M.warhead(), { rx: 0 }, 8);
          put(g, coneGeo(0.062, 0.12, 8), M.warhead(), dx, 0.14 + dy, 0.9, { rx: Math.PI / 2 });
        }
      }
      box(g, 0.07, 0.1, 0.3, 0, 0.42, 0.28, blued, { detail: true }); // carry handle
      box(g, 0.1, 0.1, 0.14, 0.2, 0.3, 0.42, poly, { detail: true }); // sight unit
      pistolGrip(g, 0.1, -0.12);
      muzzleZ = 0.9;
      flashColor = 0xff9100;
      break;
    }
    case 'flak_launcher': {
      box(g, 0.24, 0.26, 0.95, 0, 0.1, 0.26, m(0x2d3f52, 0.5, 0.5));
      tube(g, 0.13, 0.14, 0.96, 0, 0.12, 0.96, m(0x36414e, 0.44, 0.62), {}, 12);
      tube(g, 0.18, 0.13, 0.28, 0, 0.12, -0.36, poly, {}, 12); // rear blast bell
      tube(g, 0.175, 0.14, 0.2, 0, 0.12, 1.46, m(0x38bdf8, 0.34, 0.48), {}, 12); // muzzle cone
      drum(g, 0.17, 0.18, -0.2, -0.02, 0.34, olive);
      pistolGrip(g, 0.16, -0.1);
      triggerGuard(g, 0.26, -0.06);
      box(g, 0.14, 0.18, 0.22, 0.14, 0.3, 0.42, poly);
      put(g, boxGeo(0.08, 0.09, 0.04), M.glowCyan(), 0.14, 0.3, 0.54, { noShadow: true });
      box(g, 0.32, 0.06, 0.06, 0, 0.28, 0.72, m(0x38bdf8, 0.3, 0.5), { detail: true });
      box(g, 0.04, 0.1, 0.3, 0, 0.3, 0.1, blued, { detail: true }); // carry handle
      muzzleZ = 1.6;
      flashColor = 0xfde047;
      break;
    }
    case 'sam_dual': {
      box(g, 0.46, 0.28, 1.08, 0, 0.12, 0.26, m(0x334155, 0.55, 0.45));
      box(g, 0.5, 0.32, 0.1, 0, 0.12, 0.8, blued);
      box(g, 0.5, 0.32, 0.1, 0, 0.12, -0.22, blued);
      for (const dx of [-0.12, 0.12]) {
        tube(g, 0.085, 0.085, 0.16, dx, 0.12, 0.8, poly, {}, 10);
        tube(g, 0.01, 0.07, 0.16, dx, 0.12, 0.9, M.warhead(), {}, 8);
        put(g, coneGeo(0.07, 0.14, 8), M.warhead(), dx, 0.12, 0.98, { rx: Math.PI / 2 });
      }
      box(g, 0.18, 0.14, 0.22, 0, 0.32, 0.42, poly); // seeker head
      put(g, cylGeo(0.055, 0.055, 0.012, 8), M.glowCyan(), 0, 0.32, 0.535, { rx: Math.PI / 2, noShadow: true });
      pistolGrip(g, 0.14, -0.12);
      box(g, 0.04, 0.08, 0.3, 0, 0.3, 0.0, blued, { detail: true });
      muzzleZ = 1.02;
      flashColor = 0xff9100;
      break;
    }
    case 'incendiary_flak': {
      box(g, 0.24, 0.26, 0.78, 0, 0.06, 0.26, m(0x2d3238, 0.5, 0.55));
      tube(g, 0.14, 0.14, 0.48, 0, 0.08, 0.78, m(0x7c2d12, 0.45, 0.5), {}, 10);
      for (let i = 0; i < 3; i++) {
        const a = (i / 3) * Math.PI * 2;
        tube(g, 0.036, 0.038, 0.92, Math.cos(a) * 0.065, 0.08 + Math.sin(a) * 0.065, 1.02, poly, {}, 6);
      }
      put(g, torusGeo(0.095, 0.022), M.amber(), 0, 0.08, 1.44, { noShadow: true });
      drum(g, 0.17, 0.2, -0.2, -0.06, 0.34, m(0x9a3412, 0.55, 0.35));
      pistolGrip(g, 0.1, -0.1);
      box(g, 0.06, 0.08, 0.3, 0, 0.24, 0.3, blued, { detail: true });
      muzzleZ = 1.52;
      flashColor = 0xff7b00;
      break;
    }
    case 'twin_vulcan_flak': {
      box(g, 0.42, 0.28, 0.86, 0, 0.06, 0.28, m(0x1f252c, 0.45, 0.62));
      for (const side of [-0.15, 0.15]) {
        tube(g, 0.12, 0.12, 0.44, side, 0.08, 0.8, m(0x7c2d12, 0.42, 0.55), {}, 10);
        for (let i = 0; i < 3; i++) {
          const a = (i / 3) * Math.PI * 2;
          tube(g, 0.028, 0.03, 0.96, side + Math.cos(a) * 0.052, 0.08 + Math.sin(a) * 0.052, 1.06, poly, {}, 6);
        }
        put(g, torusGeo(0.08, 0.02), M.amber(), side, 0.08, 1.48, { noShadow: true });
      }
      box(g, 0.56, 0.22, 0.34, 0, -0.14, 0.36, m(0x9a3412, 0.55, 0.35));
      pistolGrip(g, 0.1, -0.14);
      box(g, 0.05, 0.1, 0.4, 0, 0.26, 0.3, blued, { detail: true });
      muzzleZ = 1.58;
      flashColor = 0xff6b00;
      break;
    }
    case 'shotgun': {
      // Mossberg 590 / Benelli-style
      box(g, 0.12, 0.15, 0.46, 0, 0.04, 0.14, steel); // receiver
      ejectionPort(g, 0.06, 0.14);
      tube(g, 0.03, 0.032, 0.64, 0, 0.08, 0.72, steel, {}, 8); // barrel
      tube(g, 0.026, 0.026, 0.5, 0, -0.01, 0.62, blued, {}, 8); // tube magazine
      tube(g, 0.03, 0.03, 0.06, 0, -0.01, 0.88, blued, { detail: true }, 8); // mag cap
      // ribbed pump forend
      box(g, 0.12, 0.1, 0.24, 0, -0.01, 0.6, poly);
      for (let i = 0; i < 5; i++) box(g, 0.124, 0.104, 0.012, 0, -0.01, 0.52 + i * 0.04, M.rubber(), { detail: true, noShadow: true });
      box(g, 0.02, 0.025, 0.12, 0, 0.125, 0.9, blued, { detail: true }); // bead sight rib
      put(g, new THREE.SphereGeometry(0.014, 5, 5), M.brass(), 0, 0.118, 1.02, { detail: true });
      pistolGrip(g, 0.0, -0.08, poly);
      triggerGuard(g, 0.1, -0.05);
      box(g, 0.1, 0.16, 0.34, 0, 0.02, -0.22, poly, { rx: 0.05 });
      box(g, 0.105, 0.19, 0.03, 0, 0.0, -0.4, M.rubber());
      box(g, 0.012, 0.04, 0.04, 0.06, -0.02, 0.0, blued, { detail: true }); // sling loop
      muzzleZ = 1.08;
      flashColor = 0xfde047;
      break;
    }
    case 'rpg': {
      // Javelin-style shoulder-fired ATGM: olive tube, grey end caps, CLU optic box, handle, backblast
      tube(g, 0.1, 0.1, 1.2, 0, 0.1, 0.34, olive, {}, 12);
      tube(g, 0.12, 0.12, 0.16, 0, 0.1, 0.96, m(0x4a4d50, 0.85, 0.1), {}, 12); // front end cap
      tube(g, 0.12, 0.12, 0.18, 0, 0.1, -0.24, m(0x4a4d50, 0.85, 0.1), {}, 12); // rear end cap
      put(g, coneGeo(0.1, 0.22, 10), M.warhead(), 0, 0.1, 1.16, { rx: Math.PI / 2 }); // nose cap (kept visible for read at range)
      tube(g, 0.103, 0.103, 0.04, 0, 0.1, 0.55, M.white(), { detail: true }, 12); // marking bands
      tube(g, 0.103, 0.103, 0.04, 0, 0.1, 0.45, M.tan(), { detail: true }, 12);
      // CLU optic box
      box(g, 0.16, 0.14, 0.3, 0.0, 0.26, 0.38, poly);
      put(g, boxGeo(0.1, 0.09, 0.012), m(0x1d4ed8, 0.1, 0.9, 0x1e3a8a, 0.5), 0, 0.26, 0.536, { noShadow: true });
      box(g, 0.06, 0.1, 0.22, 0, 0.0, 0.42, blued, { detail: true }); // carry handle
      pistolGrip(g, 0.2, -0.06);
      for (const s of [-1, 1]) box(g, 0.02, 0.05, 0.05, s * 0.115, 0.1, -0.1, blued, { detail: true }); // blast vents
      muzzleZ = 1.32;
      flashColor = 0xff9100;
      break;
    }
    case 'flamethrower': {
      box(g, 0.18, 0.2, 0.5, 0, 0.0, 0.22, poly);
      tube(g, 0.045, 0.05, 0.74, 0, 0.06, 0.82, M.brass(), {}, 8); // wand
      tube(g, 0.075, 0.06, 0.18, 0, 0.06, 1.2, steel, {}, 8); // nozzle shroud
      put(g, new THREE.SphereGeometry(0.06, 6, 6), m(0xff8c1a, 0.2, 0, 0xff5a00, 1.8), 0, 0.06, 1.32, { noShadow: true }); // pilot flame
      tube(g, 0.016, 0.016, 0.5, 0, -0.09, 0.2, blued, { detail: true }, 6); // fuel hose
      pistolGrip(g, 0.1, -0.1);
      box(g, 0.05, 0.06, 0.2, 0, 0.12, 0.28, blued, { detail: true });
      muzzleZ = 1.36;
      flashColor = 0xff6b00;
      break;
    }
    case 'heavy_cannon': {
      box(g, 0.3, 0.32, 0.88, 0, 0.05, 0.3, steel);
      box(g, 0.2, 0.18, 0.3, -0.18, -0.1, 0.3, olive); // ammo box
      tube(g, 0.1, 0.11, 0.5, 0, 0.06, 0.95, poly, {}, 10); // shroud
      tube(g, 0.045, 0.05, 0.4, 0, 0.06, 1.34, steel, {}, 8);
      muzzleBrake(g, 0.06, 1.48, 0.12, 0.16);
      box(g, 0.05, 0.12, 0.3, 0, 0.28, 0.3, blued, { detail: true });
      pistolGrip(g, 0.0, -0.12);
      muzzleZ = 1.52;
      flashColor = 0xff5722;
      break;
    }
    default:
      break;
  }

  g.userData.weaponKind = kind;
  return { group: g, muzzleZ, flashColor };
}
