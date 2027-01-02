import * as THREE from 'three';
import { getToonMaterial, getOutlineMaterial } from './materialKit';
import type { AircraftModelId, AviationTowerType } from './aviationData';

export interface AircraftRig {
  root: THREE.Group;
  body: THREE.Group;
  rotors: THREE.Object3D[];
  tailRotors: THREE.Object3D[];
  props: THREE.Object3D[];
  burners: THREE.Mesh[];
  muzzlePoint: THREE.Vector3;
}

/** Shared geometry cache so repeated spawns reuse GPU buffers cleanly. */
const _geoCache = new Map<string, THREE.BufferGeometry>();
function box(w: number, h: number, d: number): THREE.BufferGeometry {
  const k = `b_${w}_${h}_${d}`;
  let g = _geoCache.get(k);
  if (!g) {
    g = new THREE.BoxGeometry(w, h, d);
    g.userData.shared = true;
    _geoCache.set(k, g);
  }
  return g;
}
function cyl(rt: number, rb: number, h: number, seg = 8): THREE.BufferGeometry {
  const k = `c_${rt}_${rb}_${h}_${seg}`;
  let g = _geoCache.get(k);
  if (!g) {
    g = new THREE.CylinderGeometry(rt, rb, h, seg);
    g.userData.shared = true;
    _geoCache.set(k, g);
  }
  return g;
}
function sph(r: number, w = 10, h = 8): THREE.BufferGeometry {
  const k = `s_${r}_${w}_${h}`;
  let g = _geoCache.get(k);
  if (!g) {
    g = new THREE.SphereGeometry(r, w, h);
    g.userData.shared = true;
    _geoCache.set(k, g);
  }
  return g;
}
function cone(r: number, h: number, seg = 8): THREE.BufferGeometry {
  const k = `cn_${r}_${h}_${seg}`;
  let g = _geoCache.get(k);
  if (!g) {
    g = new THREE.ConeGeometry(r, h, seg);
    g.userData.shared = true;
    _geoCache.set(k, g);
  }
  return g;
}

function addInkPart(
  parent: THREE.Object3D,
  geo: THREE.BufferGeometry,
  color: number,
  px = 0,
  py = 0,
  pz = 0,
  rx = 0,
  ry = 0,
  rz = 0,
  emissive?: number,
  outlineScale = 1.055
): THREE.Mesh {
  const mat = getToonMaterial({ color, ...(emissive ? { emissive, emissiveIntensity: 1.5 } : {}) });
  const m = new THREE.Mesh(geo, mat);
  m.position.set(px, py, pz);
  m.rotation.set(rx, ry, rz);
  m.castShadow = true;
  if (outlineScale > 1.0) {
    const out = new THREE.Mesh(geo, getOutlineMaterial());
    out.scale.setScalar(outlineScale);
    out.castShadow = false;
    m.add(out);
  }
  parent.add(m);
  return m;
}

function addRotorHub(parent: THREE.Object3D, py: number, pz: number, radius: number, blades: number, color = 0x1e2226): THREE.Group {
  const hub = new THREE.Group();
  hub.position.set(0, py, pz);
  addInkPart(hub, cyl(0.16, 0.2, 0.26, 8), 0x2c3238, 0, 0, 0, 0, 0, 0, undefined, 1.0);
  for (let i = 0; i < blades; i++) {
    const a = (i / blades) * Math.PI * 2;
    const blade = new THREE.Mesh(box(radius * 2 * 0.5, 0.04, 0.16), getToonMaterial({ color }));
    blade.position.set(Math.cos(a) * radius * 0.5, 0.04, Math.sin(a) * radius * 0.5);
    blade.rotation.y = -a;
    hub.add(blade);
  }
  // Subtle motion blur disc
  const disc = new THREE.Mesh(
    cyl(radius, radius, 0.02, 20),
    getToonMaterial({ color: 0x38424a, transparent: true, opacity: 0.16 })
  );
  disc.position.y = 0.03;
  hub.add(disc);
  parent.add(hub);
  return hub;
}

function addPropDisc(parent: THREE.Object3D, px: number, py: number, pz: number, radius: number, blades = 4, scimitar = false, color = 0x1a1e22): THREE.Group {
  const g = new THREE.Group();
  g.position.set(px, py, pz);
  addInkPart(g, cone(0.11, 0.26, 8), 0x3a4048, 0, 0, 0.08, Math.PI / 2, 0, 0, undefined, 1.0);
  for (let i = 0; i < blades; i++) {
    const a = (i / blades) * Math.PI * 2;
    const b = new THREE.Mesh(box(scimitar ? 0.12 : 0.09, radius, 0.025), getToonMaterial({ color }));
    b.position.set(Math.cos(a) * radius * 0.5, Math.sin(a) * radius * 0.5, 0);
    b.rotation.z = a - Math.PI / 2 + (scimitar ? 0.25 : 0);
    g.add(b);
  }
  parent.add(g);
  return g;
}

function addBurner(parent: THREE.Object3D, px: number, py: number, pz: number, r = 0.14, len = 0.65): THREE.Mesh {
  const m = new THREE.Mesh(
    cone(r, len, 8),
    getToonMaterial({ color: 0xffaa44, emissive: 0xff6b22, emissiveIntensity: 2.0, transparent: true, opacity: 0.85 })
  );
  m.rotation.x = -Math.PI / 2;
  m.position.set(px, py, pz - len * 0.5);
  parent.add(m);
  return m;
}

function makeTriWing(span: number, rootChord: number, tipChord: number, sweepZ: number, thickness = 0.09): THREE.BufferGeometry {
  const k = `tw_${span}_${rootChord}_${tipChord}_${sweepZ}_${thickness}`;
  let g = _geoCache.get(k);
  if (!g) {
    const shape = new THREE.Shape();
    shape.moveTo(0, rootChord * 0.5);
    shape.lineTo(span, tipChord * 0.5 - sweepZ);
    shape.lineTo(span, -tipChord * 0.5 - sweepZ);
    shape.lineTo(0, -rootChord * 0.5);
    shape.closePath();
    g = new THREE.ExtrudeGeometry(shape, { depth: thickness, bevelEnabled: false });
    g.rotateX(-Math.PI / 2);
    g.translate(0, -thickness * 0.5, 0);
    g.userData.shared = true;
    _geoCache.set(k, g);
  }
  return g;
}

function addSymmetricWings(
  parent: THREE.Object3D,
  geo: THREE.BufferGeometry,
  color: number,
  xOff: number,
  y: number,
  z: number,
  dihedral = 0
) {
  const right = addInkPart(parent, geo, color, xOff, y, z, 0, 0, dihedral);
  const left = addInkPart(parent, geo, color, -xOff, y, z, 0, 0, -dihedral);
  left.scale.x = -1;
  return { right, left };
}

/**
 * Builds an exact, recognizable 3D military aircraft silhouette (+Z forward nose, 1 unit = 1m).
 * Uses shared toon materials & cached geometries to stay well below 150 draw calls.
 */
export function buildAircraftModel(id: AircraftModelId): AircraftRig {
  const root = new THREE.Group();
  const body = new THREE.Group();
  root.add(body);
  const rotors: THREE.Object3D[] = [];
  const tailRotors: THREE.Object3D[] = [];
  const props: THREE.Object3D[] = [];
  const burners: THREE.Mesh[] = [];
  const muzzlePoint = new THREE.Vector3(0, -0.25, 2.2);

  // Shared palette helpers
  const OLIVE = 0x556442;
  const DARK_OLIVE = 0x3b4531;
  const US_GRAY = 0x6f7c87;
  const STEALTH = 0x30363e;
  const RU_CAMO = 0x5b6a64;
  const CN_GREEN = 0x3d4d42;
  const CN_BLUE = 0x4c6273;
  const EU_GRAY = 0x646e73;
  const GLASS = 0x7fd2f0;
  const GUN = 0x1e2226;

  // =========================================================================
  // HELICOPTERS (y: 5.0–6.5m)
  // =========================================================================
  if (id === 'uh1_huey') {
    // Boxy olive utility cabin, twin skids, 2-blade wide main rotor
    addInkPart(body, box(1.25, 1.05, 2.7), OLIVE, 0, 0.05, 0.25);
    addInkPart(body, sph(0.62, 10, 8), GLASS, 0, 0.08, 1.55); // rounded glass nose
    addInkPart(body, box(0.32, 0.36, 2.8), OLIVE, 0, 0.25, -2.2); // tail boom
    addInkPart(body, box(0.14, 0.9, 0.48), DARK_OLIVE, 0, 0.65, -3.5); // vertical fin
    // Skids
    for (const sx of [-0.68, 0.68]) {
      addInkPart(body, cyl(0.06, 0.06, 2.9, 6), GUN, sx, -0.68, 0.2, Math.PI / 2);
      addInkPart(body, box(0.07, 0.36, 0.09), GUN, sx * 0.85, -0.48, 0.9);
      addInkPart(body, box(0.07, 0.36, 0.09), GUN, sx * 0.85, -0.48, -0.6);
    }
    rotors.push(addRotorHub(body, 0.85, 0.2, 3.1, 2));
    tailRotors.push(addPropDisc(body, 0.16, 0.72, -3.55, 0.55, 2));
  } else if (id === 'ah1_cobra') {
    // Razor-slim tandem attack fuselage, stub wings w/ rocket pods, chin turret
    addInkPart(body, box(0.66, 0.82, 3.2), DARK_OLIVE, 0, 0.05, 0.35);
    addInkPart(body, box(0.54, 0.58, 1.4), GLASS, 0, 0.46, 0.95);
    addInkPart(body, cone(0.34, 1.1, 8), DARK_OLIVE, 0, -0.05, 2.4, Math.PI / 2);
    addInkPart(body, box(2.4, 0.12, 0.56), DARK_OLIVE, 0, 0.02, 0.1);
    for (const sx of [-1.05, 1.05]) addInkPart(body, cyl(0.16, 0.16, 0.9, 8), GUN, sx, -0.14, 0.18, Math.PI / 2);
    addInkPart(body, cyl(0.07, 0.07, 0.95, 6), GUN, 0, -0.45, 1.95, Math.PI / 2); // chin gun
    addInkPart(body, box(0.28, 0.34, 3.2), DARK_OLIVE, 0, 0.2, -2.55);
    addInkPart(body, box(0.12, 0.95, 0.52), DARK_OLIVE, 0, 0.62, -4.05);
    for (const sx of [-0.52, 0.52]) addInkPart(body, cyl(0.05, 0.05, 2.5, 6), GUN, sx, -0.62, 0.2, Math.PI / 2);
    rotors.push(addRotorHub(body, 0.78, 0.2, 3.0, 2));
    tailRotors.push(addPropDisc(body, 0.14, 0.68, -4.1, 0.52, 2));
  } else if (id === 'uh60_blackhawk') {
    // Low-slung stealthy dark-olive transport + ESSS stub wings + 4-blade rotor
    addInkPart(body, box(1.38, 0.98, 3.2), 0x2f362c, 0, 0.02, 0.35);
    addInkPart(body, box(1.1, 0.56, 1.2), GLASS, 0, 0.22, 1.75, 0.3);
    addInkPart(body, box(3.2, 0.14, 0.55), 0x2f362c, 0, 0.18, 0.55); // ESSS wings
    for (const sx of [-1.25, -0.82, 0.82, 1.25]) addInkPart(body, cyl(0.15, 0.15, 1.05, 8), GUN, sx, -0.05, 0.65, Math.PI / 2);
    addInkPart(body, box(0.32, 0.36, 3.1), 0x2f362c, 0, 0.18, -2.6);
    addInkPart(body, box(0.14, 1.15, 0.62), 0x2f362c, 0, 0.68, -4.05, -0.3); // swept tail fin
    rotors.push(addRotorHub(body, 0.8, 0.35, 3.4, 4));
    tailRotors.push(addPropDisc(body, 0.22, 0.92, -4.1, 0.65, 4));
  } else if (id === 'ah64d_apache' || id === 'ah64e_apache') {
    // Twin-engine Apache + Longbow spherical millimetric radar dome + 4-pack Hellfire racks
    addInkPart(body, box(0.84, 0.88, 3.3), DARK_OLIVE, 0, 0.04, 0.3);
    addInkPart(body, box(0.62, 0.56, 1.65), GLASS, 0, 0.48, 0.95); // stepped canopy
    for (const sx of [-0.62, 0.62]) addInkPart(body, box(0.42, 0.44, 1.55), OLIVE, sx, 0.26, -0.2); // twin engines
    addInkPart(body, box(3.0, 0.14, 0.62), DARK_OLIVE, 0, 0.02, 0.25);
    for (const sx of [-1.2, -0.78, 0.78, 1.2]) addInkPart(body, box(0.28, 0.22, 0.95), GUN, sx, -0.18, 0.3); // Hellfire racks
    addInkPart(body, cyl(0.06, 0.06, 1.1, 6), GUN, 0, -0.5, 2.05, Math.PI / 2); // 30mm chain gun
    addInkPart(body, box(0.32, 0.38, 3.2), DARK_OLIVE, 0, 0.2, -2.55);
    addInkPart(body, box(0.14, 1.0, 0.55), DARK_OLIVE, 0, 0.68, -4.05);
    const r = addRotorHub(body, 0.82, 0.15, 3.35, 4);
    // Iconic Longbow spherical radar dome above rotor mast!
    addInkPart(body, sph(0.38, 12, 8), id === 'ah64e_apache' ? 0x454d3e : 0x525a4b, 0, 1.12, 0.15, 0, 0, 0);
    body.children[body.children.length - 1].scale.set(1.0, 0.58, 1.0);
    rotors.push(r);
    tailRotors.push(addPropDisc(body, 0.2, 0.78, -4.1, 0.62, 4));
  } else if (id === 'mi24_hind') {
    // Bulky Hind + double-bubble stepped canopies + anhedral stub wings + 5-blade rotor
    addInkPart(body, box(1.28, 1.2, 3.6), RU_CAMO, 0, 0.08, 0.2);
    addInkPart(body, sph(0.46, 10, 8), GLASS, 0, 0.42, 1.75); // lower gunner bubble
    addInkPart(body, sph(0.48, 10, 8), GLASS, 0, 0.76, 1.05); // upper pilot bubble
    addSymmetricWings(body, makeTriWing(1.75, 0.85, 0.48, 0.15, 0.14), RU_CAMO, 0.55, 0.12, 0.1, -0.22); // anhedral
    for (const sx of [-1.2, -1.75, 1.2, 1.75]) addInkPart(body, cyl(0.18, 0.18, 0.88, 8), GUN, sx, -0.22, 0.15, Math.PI / 2);
    addInkPart(body, box(0.38, 0.42, 3.1), RU_CAMO, 0, 0.26, -2.9);
    addInkPart(body, box(0.16, 1.15, 0.62), RU_CAMO, 0, 0.75, -4.35, -0.22);
    rotors.push(addRotorHub(body, 0.96, 0.1, 3.45, 5));
    tailRotors.push(addPropDisc(body, 0.22, 0.85, -4.4, 0.6, 3));
  } else if (id === 'mi28n_havoc') {
    // Armored Havoc + "Mickey Mouse" rounded nose radome + tandem flat glass
    addInkPart(body, box(0.95, 0.95, 3.4), RU_CAMO, 0, 0.05, 0.25);
    addInkPart(body, box(0.7, 0.52, 1.5), GLASS, 0, 0.54, 1.05);
    addInkPart(body, sph(0.34, 10, 8), 0x3b4440, 0, 0.08, 2.05); // nose radome
    addInkPart(body, cyl(0.07, 0.07, 1.15, 6), GUN, 0, -0.45, 2.05, Math.PI / 2);
    addInkPart(body, box(3.1, 0.16, 0.66), RU_CAMO, 0, 0.08, 0.2);
    addInkPart(body, box(0.32, 0.36, 3.1), RU_CAMO, 0, 0.22, -2.6);
    addInkPart(body, box(0.16, 1.05, 0.55), RU_CAMO, 0, 0.72, -4.1);
    rotors.push(addRotorHub(body, 0.85, 0.1, 3.4, 5));
    tailRotors.push(addPropDisc(body, 0.22, 0.78, -4.12, 0.62, 4));
  } else if (id === 'ka52_alligator') {
    // Side-by-side nose cockpit + COAXIAL TWIN STACKED ROTORS + NO TAIL ROTOR + 6 pylons
    addInkPart(body, box(1.24, 0.98, 3.5), 0x323b38, 0, 0.05, 0.35);
    addInkPart(body, box(1.06, 0.5, 1.3), GLASS, 0, 0.42, 1.45, 0.22); // broad side-by-side
    addInkPart(body, cone(0.45, 1.0, 8), 0x262d2b, 0, -0.05, 2.55, Math.PI / 2);
    addInkPart(body, box(3.6, 0.15, 0.68), 0x323b38, 0, 0.08, 0.15);
    for (const sx of [-1.55, -1.12, -0.72, 0.72, 1.12, 1.55]) {
      addInkPart(body, cyl(0.11, 0.11, 0.9, 6), GUN, sx, -0.14, 0.25, Math.PI / 2);
    }
    addInkPart(body, box(0.36, 0.4, 2.8), 0x323b38, 0, 0.2, -2.55);
    addInkPart(body, box(0.16, 1.25, 0.72), 0x323b38, 0, 0.68, -3.85);
    // Coaxial counter-rotating twin stacked rotors (NO tail rotor!)
    rotors.push(addRotorHub(body, 0.82, 0.15, 3.45, 3));
    rotors.push(addRotorHub(body, 1.32, 0.15, 3.45, 3, 0x252b30));
  } else if (id === 'z9_haitun' || id === 'z19_whirlwind' || id === 'sa342_gazelle') {
    // Sleek fuselage with SHROUDED FENESTRON DUCTED TAIL FAN
    const col = id === 'z9_haitun' ? CN_BLUE : id === 'z19_whirlwind' ? 0x2b3230 : 0x5c6852;
    const w = id === 'z19_whirlwind' ? 0.72 : id === 'sa342_gazelle' ? 0.86 : 1.08;
    addInkPart(body, box(w, 0.86, 2.8), col, 0, 0.04, 0.35);
    addInkPart(body, sph(w * 0.48, 10, 8), GLASS, 0, 0.12, 1.65);
    addInkPart(body, box(0.28, 0.34, 2.8), col, 0, 0.18, -2.15);
    // Iconic Fenestron ducted tail ring
    const duct = addInkPart(body, cyl(0.46, 0.46, 0.24, 14), col, 0, 0.35, -3.55, 0, 0, Math.PI / 2);
    duct.userData.fenestron = true;
    addInkPart(body, cyl(0.32, 0.32, 0.26, 12), 0x161b20, 0, 0.35, -3.55, 0, 0, Math.PI / 2, undefined, 1.0);
    if (id === 'z19_whirlwind') {
      addInkPart(body, sph(0.2, 8, 8), 0x222629, 0, 1.02, 0.2); // mast EO ball
      addInkPart(body, box(2.4, 0.12, 0.45), col, 0, 0.0, 0.25);
    }
    rotors.push(addRotorHub(body, 0.78, 0.2, 2.95, id === 'sa342_gazelle' ? 3 : 4));
    tailRotors.push(addPropDisc(body, 0.16, 0.35, -3.55, 0.28, 6));
  } else if (id === 'z10' || id === 'z10me_thunderbolt' || id === 'a129_mangusta' || id === 'tiger_had' || id === 'tiger_uht') {
    const col = id === 'z10' || id === 'z10me_thunderbolt' ? CN_GREEN : id === 'a129_mangusta' ? OLIVE : 0x3b483d;
    addInkPart(body, box(0.82, 0.82, 3.3), col, 0, 0.04, 0.3);
    addInkPart(body, box(0.56, 0.52, 1.55), GLASS, 0, 0.45, 0.92);
    addInkPart(body, cone(0.38, 1.05, 6), col, 0, -0.02, 2.4, Math.PI / 2);
    addInkPart(body, box(2.9, 0.14, 0.58), col, 0, 0.04, 0.2);
    for (const sx of [-1.15, -0.78, 0.78, 1.15]) addInkPart(body, cyl(0.11, 0.11, 0.9, 6), GUN, sx, -0.15, 0.25, Math.PI / 2);
    addInkPart(body, box(0.28, 0.34, 3.0), col, 0, 0.2, -2.55);
    addInkPart(body, box(0.14, 1.0, 0.5), col, 0, 0.65, -4.0);
    if (id === 'tiger_had' || id === 'tiger_uht') {
      // Iconic tall mast-mounted Osiris optical sight rising above rotor hub
      addInkPart(body, cyl(0.08, 0.1, 0.45, 8), GUN, 0, 1.02, 0.15);
      addInkPart(body, box(0.26, 0.28, 0.28), 0x222a24, 0, 1.28, 0.15);
    }
    rotors.push(addRotorHub(body, 0.8, 0.15, 3.25, id === 'z10' || id === 'z10me_thunderbolt' ? 5 : 4));
    tailRotors.push(addPropDisc(body, 0.18, 0.74, -4.05, 0.55, 3));

  // =========================================================================
  // GUNSHIPS (y: 10.5–12.5m | Port-side heavy weapons)
  // =========================================================================
  } else if (id === 'ac47_spooky' || id === 'ac47d_twinpod') {
    // Classic DC-3 twin-prop taildragger + 3 glowing port-side miniguns
    addInkPart(body, cyl(0.72, 0.52, 6.2, 10), OLIVE, 0, 0.1, 0, Math.PI / 2);
    addInkPart(body, sph(0.7, 10, 8), OLIVE, 0, 0.1, 3.0);
    addInkPart(body, box(0.95, 0.42, 0.65), GLASS, 0, 0.58, 2.05);
    addSymmetricWings(body, makeTriWing(4.4, 1.85, 0.85, 0.45, 0.14), OLIVE, 0.55, -0.05, 0.3, 0.06);
    addSymmetricWings(body, makeTriWing(1.75, 0.9, 0.45, 0.2, 0.09), OLIVE, 0.25, 0.18, -2.5);
    addInkPart(body, box(0.16, 1.55, 1.2), DARK_OLIVE, 0, 0.92, -2.55);
    for (const sx of [-1.75, 1.75]) {
      addInkPart(body, cyl(0.32, 0.28, 1.45, 8), DARK_OLIVE, sx, 0.05, 0.8, Math.PI / 2);
      props.push(addPropDisc(body, sx, 0.05, 1.58, 0.95, 3));
    }
    // 3 port-side minigun barrels (glowing tips)
    for (const gz of [0.85, 0.1, -0.65]) {
      addInkPart(body, cyl(0.06, 0.06, 0.85, 6), 0xff8c33, -0.95, -0.05, gz, 0, 0, Math.PI / 2, 0xff5a1a);
    }
  } else if (id === 'ac130h_spectre' || id === 'ac130j_ghostrider' || id === 'an12bk_gunship' || id === 'y8_gunship' || id === 'y9_gunship') {
    const col = id === 'an12bk_gunship' ? RU_CAMO : id === 'y8_gunship' || id === 'y9_gunship' ? CN_GRAY_HELPER(CN_BLUE) : US_GRAY;
    // Massive 4-turboprop high-wing transport + upswept tail + protruding port cannons
    addInkPart(body, cyl(1.05, 0.92, 8.2, 12), col, 0, 0.15, 0, Math.PI / 2);
    addInkPart(body, sph(0.95, 10, 8), id === 'an12bk_gunship' ? GLASS : col, 0, 0.15, 4.0);
    addInkPart(body, box(1.25, 0.55, 0.95), GLASS, 0, 0.85, 3.05);
    addSymmetricWings(body, makeTriWing(6.2, 2.2, 1.05, 0.35, 0.18), col, 0.65, 1.02, 0.45);
    addSymmetricWings(body, makeTriWing(2.35, 1.15, 0.55, 0.2, 0.12), col, 0.35, 0.72, -3.55);
    addInkPart(body, box(0.22, 2.4, 1.65), col, 0, 1.65, -3.55);
    const scimitar = id === 'y9_gunship' || id === 'ac130j_ghostrider';
    const bladeCount = id === 'y9_gunship' ? 6 : 4;
    for (const sx of [-2.2, -4.1, 2.2, 4.1]) {
      addInkPart(body, cyl(0.32, 0.28, 1.65, 8), GUN, sx, 0.78, 1.25, Math.PI / 2);
      props.push(addPropDisc(body, sx, 0.78, 2.15, 1.05, bladeCount, scimitar));
    }
    // Port-side 30mm/40mm + 105mm howitzer barrels
    addInkPart(body, cyl(0.08, 0.08, 1.25, 6), GUN, -1.35, -0.05, 1.2, 0, 0, Math.PI / 2);
    addInkPart(body, cyl(0.11, 0.11, 1.5, 6), GUN, -1.45, -0.1, 0.1, 0, 0, Math.PI / 2);
    addInkPart(body, cyl(0.16, 0.16, 1.9, 8), 0x262b30, -1.55, -0.15, -1.0, 0, 0, Math.PI / 2);
    if (id === 'an12bk_gunship') {
      addInkPart(body, sph(0.42, 8, 8), GLASS, 0, 0.45, -4.1); // tail gunner turret
    }
  } else if (id === 'il76_battery' || id === 'a400m_atlas') {
    const col = id === 'il76_battery' ? RU_CAMO : EU_GRAY;
    // Heavy 4-engine HIGH T-TAIL strategic transport
    addInkPart(body, cyl(1.15, 0.96, 8.8, 12), col, 0, 0.15, 0, Math.PI / 2);
    addInkPart(body, sph(1.05, 10, 8), col, 0, 0.15, 4.3);
    addInkPart(body, box(1.3, 0.55, 1.0), GLASS, 0, 0.92, 3.25);
    addSymmetricWings(body, makeTriWing(6.6, 2.35, 0.95, 1.35, 0.2), col, 0.7, 1.12, 0.65);
    addInkPart(body, box(0.26, 2.85, 1.85), col, 0, 1.95, -3.75);
    addSymmetricWings(body, makeTriWing(2.6, 1.1, 0.55, 0.55, 0.12), col, 0.08, 3.28, -3.95); // T-tail!
    for (const sx of [-2.3, -4.3, 2.3, 4.3]) {
      addInkPart(body, cyl(0.36, 0.32, 1.9, 8), GUN, sx, 0.62, 0.95, Math.PI / 2);
      if (id === 'a400m_atlas') {
        props.push(addPropDisc(body, sx, 0.62, 1.95, 1.15, 8, true)); // 8-blade scimitar!
      } else {
        burners.push(addBurner(body, sx, 0.62, 0.0, 0.22, 0.85));
      }
    }
    addInkPart(body, cyl(0.14, 0.14, 1.7, 8), GUN, -1.6, -0.05, 0.2, 0, 0, Math.PI / 2);
  } else if (id === 'tu95_bear_g') {
    // Swept-wing heavy Bear-G with 4 massive CONTRA-ROTATING twin-prop nacelles
    addInkPart(body, cyl(0.88, 0.72, 9.6, 12), 0x727a82, 0, 0.15, 0, Math.PI / 2);
    addInkPart(body, cone(0.76, 1.6, 10), GLASS, 0, 0.15, 5.2, Math.PI / 2);
    addSymmetricWings(body, makeTriWing(7.2, 2.35, 0.78, 3.1, 0.18), 0x727a82, 0.65, 0.25, 0.8);
    addSymmetricWings(body, makeTriWing(2.4, 1.1, 0.45, 0.9, 0.1), 0x727a82, 0.25, 0.42, -4.1);
    addInkPart(body, box(0.22, 2.4, 1.75), 0x727a82, 0, 1.55, -4.1);
    for (const sx of [-2.4, -4.5, 2.4, 4.5]) {
      const zOff = Math.abs(sx) > 3 ? 0.15 : 1.1;
      addInkPart(body, cyl(0.36, 0.3, 2.25, 8), 0x4b5359, sx, 0.22, zOff, Math.PI / 2);
      // Contra-rotating twin prop pair!
      props.push(addPropDisc(body, sx, 0.22, zOff + 1.18, 1.25, 4, false, 0x1a1d20));
      props.push(addPropDisc(body, sx, 0.22, zOff + 1.42, 1.22, 4, false, 0x2d3338));
    }
  } else if (id === 'c295_persuader' || id === 'mc27j_praetorian') {
    addInkPart(body, cyl(0.84, 0.72, 6.8, 10), EU_GRAY, 0, 0.15, 0, Math.PI / 2);
    addInkPart(body, sph(0.78, 10, 8), EU_GRAY, 0, 0.15, 3.35);
    addInkPart(body, box(1.0, 0.46, 0.78), GLASS, 0, 0.68, 2.5);
    addSymmetricWings(body, makeTriWing(4.9, 1.75, 0.85, 0.2, 0.14), EU_GRAY, 0.55, 0.82, 0.35);
    addSymmetricWings(body, makeTriWing(1.9, 0.9, 0.45, 0.15, 0.1), EU_GRAY, 0.25, 0.55, -2.95);
    addInkPart(body, box(0.18, 1.95, 1.35), EU_GRAY, 0, 1.35, -2.95);
    for (const sx of [-2.05, 2.05]) {
      addInkPart(body, cyl(0.28, 0.25, 1.45, 8), GUN, sx, 0.62, 0.95, Math.PI / 2);
      props.push(addPropDisc(body, sx, 0.62, 1.75, 0.95, 6, true));
    }
    addInkPart(body, cyl(0.09, 0.09, 1.3, 6), GUN, -1.2, -0.05, 0.1, 0, 0, Math.PI / 2);

  // =========================================================================
  // JETS (y: 14.0–16.5m | Supersonic silhouettes)
  // =========================================================================
  } else if (id === 'f4_phantom') {
    // Upturned outer wingtips + downward-angled anhedral tailplanes + twin burners
    addInkPart(body, box(1.05, 0.82, 5.4), US_GRAY, 0, 0.05, 0);
    addInkPart(body, cone(0.48, 2.1, 8), 0x3b4248, 0, 0.05, 3.65, Math.PI / 2);
    addInkPart(body, box(0.62, 0.48, 1.65), GLASS, 0, 0.56, 1.45);
    addSymmetricWings(body, makeTriWing(2.6, 2.35, 0.85, 1.35, 0.12), US_GRAY, 0.48, -0.1, -0.15);
    // Upturned outer wingtips!
    for (const sx of [-3.05, 3.05]) {
      addInkPart(body, box(0.75, 0.1, 0.82), US_GRAY, sx, 0.08, -1.15, 0, 0, sx > 0 ? 0.42 : -0.42);
    }
    // Anhedral downward-angled tailplanes
    addSymmetricWings(body, makeTriWing(1.45, 1.0, 0.42, 0.5, 0.09), US_GRAY, 0.35, 0.02, -2.35, -0.34);
    addInkPart(body, box(0.16, 1.45, 1.35), 0x525d66, 0, 0.88, -2.2);
    burners.push(addBurner(body, -0.28, 0.02, -2.75, 0.18, 0.85));
    burners.push(addBurner(body, 0.28, 0.02, -2.75, 0.18, 0.85));
  } else if (id === 'a10_thunderbolt') {
    // Straight wide wings + twin HIGH rear turbofan pods flanking H-tail + nose GAU-8!
    addInkPart(body, box(1.12, 0.9, 5.6), 0x5a635e, 0, 0.05, 0);
    addInkPart(body, box(0.68, 0.5, 1.25), GLASS, 0, 0.62, 1.45);
    addInkPart(body, cyl(0.16, 0.16, 1.65, 8), GUN, 0, -0.14, 3.35, Math.PI / 2); // protruding GAU-8!
    addSymmetricWings(body, makeTriWing(4.4, 1.65, 1.25, 0.05, 0.15), 0x5a635e, 0.52, -0.05, 0.25);
    // Twin high-mounted rear engine pods
    for (const sx of [-0.95, 0.95]) {
      addInkPart(body, cyl(0.42, 0.38, 1.95, 10), 0x454d48, sx, 0.72, -1.75, Math.PI / 2);
      burners.push(addBurner(body, sx, 0.72, -2.75, 0.24, 0.65));
    }
    // H-empennage twin vertical tails
    addInkPart(body, box(3.2, 0.12, 0.88), 0x5a635e, 0, 0.22, -2.65);
    for (const sx of [-1.55, 1.55]) addInkPart(body, box(0.14, 1.42, 1.05), 0x4c5450, sx, 0.82, -2.65);
  } else if (id === 'f16_falcon') {
    // Sleek single-engine fighter + underslung chin intake + bubble canopy
    addInkPart(body, cyl(0.48, 0.42, 5.2, 10), US_GRAY, 0, 0.08, 0.2, Math.PI / 2);
    addInkPart(body, cone(0.46, 1.8, 8), 0x424a52, 0, 0.08, 3.55, Math.PI / 2);
    addInkPart(body, box(0.56, 0.34, 0.95), 0x262c32, 0, -0.34, 1.85); // chin intake!
    addInkPart(body, sph(0.42, 10, 8), GLASS, 0, 0.46, 1.25);
    body.children[body.children.length - 1].scale.set(0.75, 0.68, 1.75);
    addSymmetricWings(body, makeTriWing(2.65, 2.05, 0.55, 1.15, 0.09), US_GRAY, 0.42, 0.02, -0.1);
    for (const sx of [-3.05, 3.05]) addInkPart(body, cyl(0.06, 0.06, 1.4, 6), 0xf0f4f8, sx, 0.02, -0.95, Math.PI / 2); // wingtip rails
    addSymmetricWings(body, makeTriWing(1.25, 0.85, 0.35, 0.5, 0.08), US_GRAY, 0.28, 0.02, -2.2);
    addInkPart(body, box(0.14, 1.5, 1.25), US_GRAY, 0, 0.92, -2.0);
    burners.push(addBurner(body, 0, 0.08, -2.48, 0.24, 0.95));
  } else if (id === 'b52_stratofortress') {
    // Giant swept-wing heavy bomber with 8 engines in 4 under-wing twin pods
    addInkPart(body, cyl(0.76, 0.62, 10.6, 12), 0x565e5e, 0, 0.2, 0, Math.PI / 2);
    addInkPart(body, sph(0.74, 10, 8), 0x565e5e, 0, 0.2, 5.2);
    addInkPart(body, box(0.82, 0.42, 1.0), GLASS, 0, 0.68, 4.2);
    addSymmetricWings(body, makeTriWing(8.2, 2.45, 0.72, 4.15, 0.16), 0x565e5e, 0.62, 0.45, 1.35, -0.05);
    addSymmetricWings(body, makeTriWing(2.6, 1.15, 0.42, 1.1, 0.1), 0x565e5e, 0.25, 0.32, -4.65);
    addInkPart(body, box(0.24, 3.1, 1.85), 0x4b5252, 0, 1.85, -4.5); // tall vertical tail fin
    for (const [sx, sz] of [[-2.6, 0.35], [-5.2, -1.0], [2.6, 0.35], [5.2, -1.0]]) {
      addInkPart(body, box(0.78, 0.42, 1.5), GUN, sx, -0.02, sz); // twin-engine pod!
      burners.push(addBurner(body, sx - 0.19, -0.02, sz - 0.78, 0.14, 0.65));
      burners.push(addBurner(body, sx + 0.19, -0.02, sz - 0.78, 0.14, 0.65));
    }
  } else if (id === 'b2_spirit') {
    // PURE TAILLESS STEALTH FLYING-WING with sawtooth W trailing edge!
    const k = 'b2_wing';
    let wingGeo = _geoCache.get(k);
    if (!wingGeo) {
      const sh = new THREE.Shape();
      sh.moveTo(0, 2.8);
      sh.lineTo(6.8, -1.6);
      sh.lineTo(5.6, -2.5);
      sh.lineTo(3.4, -1.4);
      sh.lineTo(1.7, -2.5);
      sh.lineTo(0, -1.6);
      sh.lineTo(-1.7, -2.5);
      sh.lineTo(-3.4, -1.4);
      sh.lineTo(-5.6, -2.5);
      sh.lineTo(-6.8, -1.6);
      sh.closePath();
      wingGeo = new THREE.ExtrudeGeometry(sh, { depth: 0.32, bevelEnabled: true, bevelThickness: 0.08, bevelSize: 0.08, bevelSegments: 1 });
      wingGeo.rotateX(-Math.PI / 2);
      wingGeo.translate(0, -0.16, 0);
      wingGeo.userData.shared = true;
      _geoCache.set(k, wingGeo);
    }
    addInkPart(body, wingGeo, 0x262a2e, 0, 0, 0);
    addInkPart(body, sph(0.95, 10, 6), 0x2e3338, 0, 0.25, 0.5);
    body.children[body.children.length - 1].scale.set(1.25, 0.42, 2.0);
    addInkPart(body, box(0.95, 0.22, 0.65), GLASS, 0, 0.38, 1.55, 0.22);
  } else if (id === 'f22_raptor' || id === 'su57_felon') {
    const col = id === 'f22_raptor' ? 0x5d6770 : 0x526470;
    // Chiseled 5th-gen stealth diamond wings + canted twin tails
    addInkPart(body, box(1.55, 0.58, 5.8), col, 0, 0.05, 0);
    addInkPart(body, cone(0.65, 2.1, 6), 0x3b4248, 0, 0.05, 3.85, Math.PI / 2);
    addInkPart(body, box(0.62, 0.44, 1.55), 0xd8a84e, 0, 0.45, 1.65); // gold stealth canopy tint
    addSymmetricWings(body, makeTriWing(3.2, 2.6, 0.72, 1.2, 0.1), col, 0.68, 0.02, -0.15);
    addSymmetricWings(body, makeTriWing(1.55, 1.1, 0.42, 0.55, 0.08), col, 0.5, 0.02, -2.55);
    // Outward-canted twin tails
    for (const sx of [-0.72, 0.72]) {
      addInkPart(body, box(0.12, 1.38, 1.15), col, sx, 0.65, -2.35, 0, 0, sx > 0 ? -0.46 : 0.46);
    }
    burners.push(addBurner(body, -0.38, 0.02, -2.95, 0.18, 0.8));
    burners.push(addBurner(body, 0.38, 0.02, -2.95, 0.18, 0.8));
  } else if (id === 'mig21_fishbed') {
    // Cigar fuselage + circular nose shock-cone + clean delta wings
    addInkPart(body, cyl(0.45, 0.42, 5.4, 10), 0x868f94, 0, 0.06, 0.1, Math.PI / 2);
    addInkPart(body, cone(0.28, 0.75, 8), 0x2f5e3e, 0, 0.06, 3.1, Math.PI / 2); // shock cone!
    addInkPart(body, box(0.48, 0.4, 1.35), GLASS, 0, 0.5, 1.35);
    addSymmetricWings(body, makeTriWing(2.45, 2.55, 0.25, 1.45, 0.08), 0x868f94, 0.38, 0.0, -0.4);
    addSymmetricWings(body, makeTriWing(1.1, 0.85, 0.28, 0.45, 0.07), 0x868f94, 0.25, 0.0, -2.35);
    addInkPart(body, box(0.14, 1.42, 1.25), 0x727b80, 0, 0.85, -2.15);
    burners.push(addBurner(body, 0, 0.06, -2.65, 0.24, 0.9));
  } else if (id === 'mig29_fulcrum' || id === 'su34_fullback') {
    const col = id === 'su34_fullback' ? 0x45697a : RU_CAMO;
    addInkPart(body, box(id === 'su34_fullback' ? 1.52 : 1.32, 0.72, 6.0), col, 0, 0.08, 0);
    if (id === 'su34_fullback') {
      // Wide duckbill side-by-side nose + long tail sting!
      addInkPart(body, box(1.22, 0.32, 1.85), col, 0, 0.05, 3.45);
      addInkPart(body, cyl(0.22, 0.28, 1.8, 8), col, 0, 0.06, -3.55, Math.PI / 2); // tail sting
    } else {
      addInkPart(body, cone(0.55, 1.85, 8), 0x3f4947, 0, 0.06, 3.7, Math.PI / 2);
    }
    addInkPart(body, box(id === 'su34_fullback' ? 0.96 : 0.62, 0.44, 1.5), GLASS, 0, 0.56, 1.75);
    addSymmetricWings(body, makeTriWing(3.15, 2.35, 0.68, 1.35, 0.1), col, 0.62, 0.04, -0.2);
    for (const sx of [-0.62, 0.62]) {
      addInkPart(body, box(0.14, 1.48, 1.25), col, sx, 0.8, -2.35, 0, 0, sx > 0 ? -0.18 : 0.18);
      burners.push(addBurner(body, sx * 0.68, 0.05, -3.05, 0.2, 0.9));
    }
  } else if (id === 'q5_fantan') {
    addInkPart(body, cyl(0.52, 0.46, 5.4, 10), CN_GREEN, 0, 0.06, 0.1, Math.PI / 2);
    addInkPart(body, cone(0.42, 1.6, 8), 0x2a352d, 0, 0.04, 3.4, Math.PI / 2);
    for (const sx of [-0.52, 0.52]) addInkPart(body, box(0.32, 0.42, 1.45), 0x222926, sx, 0.04, 1.2); // cheek intakes
    addSymmetricWings(body, makeTriWing(2.6, 1.9, 0.62, 1.2, 0.1), CN_GREEN, 0.45, 0.06, -0.1);
    addInkPart(body, box(0.14, 1.35, 1.15), CN_GREEN, 0, 0.85, -2.2);
    burners.push(addBurner(body, -0.2, 0.06, -2.65, 0.16, 0.78));
    burners.push(addBurner(body, 0.2, 0.06, -2.65, 0.16, 0.78));
  } else if (id === 'j10_dragon' || id === 'j20_dragon' || id === 'eurofighter_typhoon') {
    // Delta-CANARD fighters (J-10, J-20 Mighty Dragon, Eurofighter Typhoon)
    const isJ20 = id === 'j20_dragon';
    const col = isJ20 ? STEALTH : id === 'j10_dragon' ? CN_BLUE : EU_GRAY;
    addInkPart(body, box(isJ20 ? 1.55 : 0.96, 0.65, isJ20 ? 6.6 : 5.4), col, 0, 0.06, 0);
    addInkPart(body, cone(isJ20 ? 0.58 : 0.46, isJ20 ? 2.1 : 1.7, 6), 0x2b3138, 0, 0.06, isJ20 ? 4.2 : 3.4, Math.PI / 2);
    addInkPart(body, box(0.56, 0.44, 1.45), isJ20 ? 0xd8a84e : GLASS, 0, 0.52, isJ20 ? 1.95 : 1.35);
    // Iconic close-coupled forward CANARD foreplanes!
    addSymmetricWings(body, makeTriWing(1.15, 0.68, 0.28, 0.22, 0.07), col, isJ20 ? 0.72 : 0.48, 0.12, isJ20 ? 2.15 : 1.65);
    // Wide delta main wing
    addSymmetricWings(body, makeTriWing(isJ20 ? 3.25 : 2.85, isJ20 ? 2.85 : 2.55, 0.52, isJ20 ? 1.65 : 1.45, 0.1), col, isJ20 ? 0.65 : 0.45, 0.02, -0.55);
    if (isJ20) {
      for (const sx of [-0.72, 0.72]) addInkPart(body, box(0.12, 1.38, 1.15), col, sx, 0.68, -2.75, 0, 0, sx > 0 ? -0.45 : 0.45);
      burners.push(addBurner(body, -0.36, 0.05, -3.35, 0.2, 0.92));
      burners.push(addBurner(body, 0.36, 0.05, -3.35, 0.2, 0.92));
    } else {
      addInkPart(body, box(0.14, 1.55, 1.25), col, 0, 0.9, -2.25);
      if (id === 'eurofighter_typhoon') {
        addInkPart(body, box(0.72, 0.32, 0.95), 0x2a3036, 0, -0.3, 1.45); // twin-box chin intake
        burners.push(addBurner(body, -0.22, 0.06, -2.75, 0.18, 0.9));
        burners.push(addBurner(body, 0.22, 0.06, -2.75, 0.18, 0.9));
      } else {
        burners.push(addBurner(body, 0, 0.06, -2.75, 0.24, 0.92));
      }
    }
  } else if (id === 'jh7_leopard' || id === 'panavia_tornado') {
    const col = id === 'jh7_leopard' ? CN_BLUE : EU_GRAY;
    addInkPart(body, box(1.15, 0.78, 5.8), col, 0, 0.06, 0);
    addInkPart(body, cone(0.48, 1.8, 8), 0x323940, 0, 0.06, 3.65, Math.PI / 2);
    addInkPart(body, box(0.58, 0.46, 1.75), GLASS, 0, 0.54, 1.4);
    for (const sx of [-0.72, 0.72]) addInkPart(body, box(0.36, 0.52, 1.5), 0x242a30, sx, 0.08, 1.25); // rectangular side intakes
    addSymmetricWings(body, makeTriWing(3.05, 1.95, 0.58, id === 'panavia_tornado' ? 1.85 : 1.15, 0.1), col, 0.55, 0.25, -0.1);
    addInkPart(body, box(0.18, 1.92, 1.45), col, 0, 1.1, -2.4); // tall single tail fin
    burners.push(addBurner(body, -0.26, 0.06, -2.95, 0.18, 0.85));
    burners.push(addBurner(body, 0.26, 0.06, -2.95, 0.18, 0.85));
  } else {
    // Harrier GR9 fallback (high-wing jump-jet + big semi-circular side intakes + 4 nozzles)
    addInkPart(body, cyl(0.56, 0.48, 5.1, 10), 0x566156, 0, 0.06, 0.1, Math.PI / 2);
    addInkPart(body, cone(0.44, 1.3, 8), 0x383e38, 0, 0.05, 3.15, Math.PI / 2);
    for (const sx of [-0.62, 0.62]) {
      addInkPart(body, cyl(0.34, 0.34, 1.15, 10), 0x2b312b, sx, 0.06, 1.25, Math.PI / 2);
      addInkPart(body, cyl(0.14, 0.16, 0.42, 8), GUN, sx, -0.28, 0.2, 0, 0, Math.PI / 2);
      addInkPart(body, cyl(0.14, 0.16, 0.42, 8), GUN, sx, -0.28, -0.75, 0, 0, Math.PI / 2);
    }
    addSymmetricWings(body, makeTriWing(2.65, 1.75, 0.62, 1.05, 0.1), 0x566156, 0.45, 0.36, 0.0, -0.18);
    addInkPart(body, box(0.14, 1.35, 1.15), 0x454f45, 0, 0.85, -2.15);
    burners.push(addBurner(body, 0, 0.02, -2.55, 0.16, 0.55));
  }

  // Scale slightly so helicopters/gunships/jets read cleanly on battlefield camera
  const sc =
    id === 'b52_stratofortress' || id === 'b2_spirit' || id === 'tu95_bear_g' || id === 'a400m_atlas' || id === 'il76_battery'
      ? 0.78
      : id.startsWith('ac130') || id === 'an12bk_gunship' || id === 'y8_gunship' || id === 'y9_gunship'
      ? 0.76
      : 0.72;
  body.scale.setScalar(sc);

  return { root, body, rotors, tailRotors, props, burners, muzzlePoint };
}

function CN_GRAY_HELPER(hex: number): number {
  return hex;
}

/**
 * Builds the grounded (Y = 0) airfield / helipad tower base with hangar bay,
 * approach markings, radar mast, and +Z rotatable runway axis.
 */
export function buildAviationBaseModel(type: AviationTowerType): { group: THREE.Group; radarDish: THREE.Object3D } {
  const group = new THREE.Group();
  const concrete = 0x54595e;
  const darkConc = 0x35393e;
  const hangar = type === 'helicopter_base' ? 0x4b5c42 : type === 'gunship_runway' ? 0x4c5660 : 0x3f4752;
  const accent = type === 'helicopter_base' ? 0xf0ad42 : type === 'gunship_runway' ? 0x48d1e8 : 0xe05252;

  // Ground pad slab
  addInkPart(group, box(type === 'helicopter_base' ? 5.2 : 5.4, 0.2, type === 'helicopter_base' ? 5.2 : 6.4), concrete, 0, 0.1, 0, 0, 0, 0, undefined, 1.015);

  if (type === 'helicopter_base') {
    // Circular H-pad marking + beacon corner lights
    addInkPart(group, cyl(2.2, 2.2, 0.04, 24), darkConc, 0, 0.21, 0, 0, 0, 0, undefined, 1.0);
    addInkPart(group, box(0.24, 0.05, 1.6), accent, -0.52, 0.22, 0, 0, 0, 0, accent, 1.0);
    addInkPart(group, box(0.24, 0.05, 1.6), accent, 0.52, 0.22, 0, 0, 0, 0, accent, 1.0);
    addInkPart(group, box(1.2, 0.05, 0.24), accent, 0, 0.22, 0, 0, 0, 0, accent, 1.0);
    // Small operations shack on rear edge
    addInkPart(group, box(2.4, 1.45, 1.3), hangar, 0, 0.9, -2.05);
    addInkPart(group, box(1.8, 0.4, 0.12), 0x7fd2f0, 0, 1.2, -1.38, 0, 0, 0, 0x48b8f0, 1.0);
  } else {
    // Runway centerline stripes & side hangar
    for (let z = -2.2; z <= 2.2; z += 1.45) {
      addInkPart(group, box(0.22, 0.04, 0.85), accent, 0, 0.22, z, 0, 0, 0, accent, 1.0);
    }
    // Hangar bay along left side (-X) facing tarmac
    addInkPart(group, box(1.9, 1.85, 3.8), hangar, -2.05, 1.1, -0.5);
    addInkPart(group, box(1.96, 0.22, 3.88), darkConc, -2.05, 2.05, -0.5);
    // Control tower on right rear
    addInkPart(group, box(1.15, 2.65, 1.15), concrete, 2.05, 1.45, -2.1);
    addInkPart(group, box(1.45, 0.72, 1.45), 0x7fd2f0, 2.05, 2.95, -2.1, 0, 0, 0, 0x48b8f0, 1.02);
    addInkPart(group, box(1.55, 0.22, 1.55), darkConc, 2.05, 3.38, -2.1);
  }

  // Rotating airfield radar dish
  const mast = addInkPart(group, cyl(0.08, 0.12, 1.4, 6), 0x262a2e, type === 'helicopter_base' ? 1.7 : 2.05, type === 'helicopter_base' ? 1.4 : 4.0, -2.1, 0, 0, 0, undefined, 1.0);
  const dish = new THREE.Group();
  dish.position.set(0, 0.72, 0);
  addInkPart(dish, box(1.15, 0.34, 0.12), accent, 0, 0, 0, 0, 0, 0, accent, 1.0);
  mast.add(dish);

  // Corner threshold lights
  for (const [lx, lz] of [[-2.35, 2.35], [2.35, 2.35], [-2.35, -2.35], [2.35, -2.35]]) {
    addInkPart(group, sph(0.11, 6, 6), accent, lx, 0.32, lz, 0, 0, 0, accent, 1.0);
  }

  return { group, radarDish: dish };
}

/**
 * Creates a rotatable placement corridor ghost:
 * - 4.5m rotor ring for Helicopter Base
 * - ~10m forward + ~8m rear runway approach corridor for Gunship Runway & Jet Air Base
 */
export function buildRunwayCorridorGhost(type: AviationTowerType): {
  group: THREE.Group;
  setBlocked: (blocked: boolean) => void;
} {
  const group = new THREE.Group();
  const mat = new THREE.MeshBasicMaterial({
    color: 0x38bdf8,
    transparent: true,
    opacity: 0.28,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const borderMat = new THREE.MeshBasicMaterial({
    color: 0x38bdf8,
    transparent: true,
    opacity: 0.72,
    depthWrite: false,
    side: THREE.DoubleSide,
  });

  if (type === 'helicopter_base') {
    const disc = new THREE.Mesh(new THREE.RingGeometry(0.4, 4.5, 36), mat);
    disc.rotation.x = -Math.PI / 2;
    disc.position.y = 0.08;
    const ring = new THREE.Mesh(new THREE.RingGeometry(4.3, 4.55, 36), borderMat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.09;
    group.add(disc, ring);
  } else {
    const fLen = type === 'jet_air_base' ? 10.5 : 10.0;
    const rLen = type === 'jet_air_base' ? 8.5 : 8.0;
    const hw = type === 'jet_air_base' ? 2.5 : 2.3;
    const totalLen = fLen + rLen;
    const zCenter = (fLen - rLen) * 0.5;
    const plane = new THREE.Mesh(new THREE.PlaneGeometry(hw * 2, totalLen), mat);
    plane.rotation.x = -Math.PI / 2;
    plane.position.set(0, 0.08, zCenter);
    group.add(plane);
    // Forward direction chevron arrow (+Z)
    const arrow = new THREE.Mesh(new THREE.ConeGeometry(1.1, 2.2, 3), borderMat);
    arrow.rotation.x = Math.PI / 2;
    arrow.position.set(0, 0.14, fLen - 1.2);
    group.add(arrow);
  }

  return {
    group,
    setBlocked(blocked: boolean) {
      const hex = blocked ? 0xef4444 : 0x38bdf8;
      mat.color.setHex(hex);
      borderMat.color.setHex(hex);
    },
  };
}
