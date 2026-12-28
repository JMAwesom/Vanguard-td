import * as THREE from 'three';
import type { TowerType } from './types';
import type { R6Rig } from './models';

const _uGeoCache = new Map<string, THREE.BufferGeometry>();
const _uMatCache = new Map<string, THREE.MeshStandardMaterial>();

function uBox(w: number, h: number, d: number): THREE.BoxGeometry {
  const k = `b_${w.toFixed(3)}_${h.toFixed(3)}_${d.toFixed(3)}`;
  let g = _uGeoCache.get(k) as THREE.BoxGeometry | undefined;
  if (!g) {
    g = new THREE.BoxGeometry(w, h, d);
    g.userData.shared = true;
    _uGeoCache.set(k, g);
  }
  return g;
}

function uCyl(rt: number, rb: number, h: number, seg = 8): THREE.CylinderGeometry {
  const k = `c_${rt.toFixed(3)}_${rb.toFixed(3)}_${h.toFixed(3)}_${seg}`;
  let g = _uGeoCache.get(k) as THREE.CylinderGeometry | undefined;
  if (!g) {
    g = new THREE.CylinderGeometry(rt, rb, h, seg);
    g.userData.shared = true;
    _uGeoCache.set(k, g);
  }
  return g;
}

function uMat(
  color: number,
  roughness = 0.62,
  metalness = 0.22,
  emissive = 0,
  emissiveIntensity = 0
): THREE.MeshStandardMaterial {
  const k = `m_${color}_${roughness.toFixed(2)}_${metalness.toFixed(2)}_${emissive}_${emissiveIntensity.toFixed(2)}`;
  let m = _uMatCache.get(k);
  if (!m) {
    m = new THREE.MeshStandardMaterial({
      color,
      roughness,
      metalness,
      ...(emissive ? { emissive, emissiveIntensity } : {}),
    });
    m.userData.shared = true;
    _uMatCache.set(k, m);
  }
  return m;
}

function addBox(
  parent: THREE.Object3D,
  w: number,
  h: number,
  d: number,
  x: number,
  y: number,
  z: number,
  mat: THREE.Material,
  cast = true
): THREE.Mesh {
  const m = new THREE.Mesh(uBox(w, h, d), mat);
  m.position.set(x, y, z);
  m.castShadow = cast;
  m.receiveShadow = true;
  parent.add(m);
  return m;
}

function addCyl(
  parent: THREE.Object3D,
  rt: number,
  rb: number,
  h: number,
  x: number,
  y: number,
  z: number,
  mat: THREE.Material,
  seg = 8,
  cast = true
): THREE.Mesh {
  const m = new THREE.Mesh(uCyl(rt, rb, h, seg), mat);
  m.position.set(x, y, z);
  m.castShadow = cast;
  m.receiveShadow = true;
  parent.add(m);
  return m;
}

function makeAddon(name: string): THREE.Group {
  const g = new THREE.Group();
  g.name = name;
  g.userData.isTierAddon = true;
  return g;
}

function clearAddons(root: THREE.Object3D | undefined): void {
  if (!root) return;
  const toRemove: THREE.Object3D[] = [];
  root.traverse((obj) => {
    if (obj.userData?.isTierAddon) toRemove.push(obj);
  });
  for (const obj of toRemove) {
    obj.parent?.remove(obj);
  }
}

export interface UpgradeVisualTarget {
  group: THREE.Group;
  type: TowerType;
  topTier: number;
  bottomTier: number;
  tier6?: boolean;
  rangerRig?: R6Rig;
  sniperRig?: R6Rig;
  engineerRig?: R6Rig;
  mortarRig?: { rootPivot: THREE.Group; turretPivot: THREE.Group };
  aaRig?: { rootPivot: THREE.Group; turretPivot?: THREE.Group; operatorRig: R6Rig };
  gunslingerRig?: R6Rig;
  assassinRig?: R6Rig;
  jtacRig?: R6Rig;
  droneOpRig?: R6Rig;
  cobaltRig?: R6Rig;
  headhunterRig?: R6Rig;
  leviathanRig?: R6Rig;
  scrapyardRig?: { rootPivot: THREE.Group };
  strikeTeamRig?: { rootPivot: THREE.Group };
  voidMinerRig?: { rootPivot: THREE.Group; upperBody: THREE.Group };
  arbalistRig?: { rootPivot: THREE.Group; upperBody: THREE.Group };
  meltdownRig?: { rootPivot: THREE.Group; upperBody: THREE.Group };
  harvesterRig?: { rootPivot: THREE.Group; upperBody: THREE.Group };
  contractorRig?: { rootPivot: THREE.Group; upperBody: THREE.Group };
  sonicSoldierRig?: { rootPivot: THREE.Group; upperBody: THREE.Group };
  firstRespondersRig?: { rootPivot: THREE.Group };
  marksmanRig?: { rootPivot: THREE.Group; torsoPivot?: THREE.Group };
  supplyTruckRig?: { rootPivot: THREE.Group; turretPivot: THREE.Group };
  gunboatRig?: { rootPivot: THREE.Group; turretPivot: THREE.Group; hullPivot: THREE.Group };
  barracksRig?: { rootPivot: THREE.Group };
  pmcBaseRig?: { rootPivot: THREE.Group };
}

/** Grounded sandbag/ammo-crate arc scaled for infantry, vehicles, or buildings. */
function addBaseProps(parent: THREE.Object3D, radius: number, tier: number, accent: THREE.Material, steel: THREE.Material, sand: THREE.Material): void {
  if (tier >= 1) {
    // Low-profile ammo crate at front-left
    addBox(parent, 0.42, 0.28, 0.28, -radius * 0.72, 0.14, radius * 0.48, accent);
    addBox(parent, 0.44, 0.05, 0.3, -radius * 0.72, 0.28, radius * 0.48, steel, false);
  }
  if (tier >= 2) {
    // Front sandbag stack + side case
    addBox(parent, 0.66, 0.22, 0.28, radius * 0.56, 0.11, radius * 0.62, sand);
    addBox(parent, 0.48, 0.18, 0.22, radius * 0.56, 0.3, radius * 0.62, sand);
  }
  if (tier >= 3) {
    // Rear steel equipment tripod / beacon mast
    addCyl(parent, 0.04, 0.06, 0.95, -radius * 0.78, 0.48, -radius * 0.62, steel, 6);
    addBox(parent, 0.16, 0.14, 0.16, -radius * 0.78, 0.98, -radius * 0.62, accent, false);
  }
  if (tier >= 4) {
    // Reinforced blast shield plate pair at front corners
    addBox(parent, 0.56, 0.38, 0.12, -radius * 0.48, 0.19, radius * 0.86, steel);
    addBox(parent, 0.56, 0.38, 0.12, radius * 0.48, 0.19, radius * 0.86, steel);
  }
  if (tier >= 5) {
    // Heavy perimeter command plinth + corner stanchions
    for (const [cx, cz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
      addBox(parent, 0.24, 0.54, 0.24, cx * radius * 0.9, 0.27, cz * radius * 0.9, steel);
      addBox(parent, 0.26, 0.08, 0.26, cx * radius * 0.9, 0.56, cz * radius * 0.9, accent, false);
    }
  }
}

/** Infantry torso gear: clearly visible shoulder armor, back rig, antennas, chevron trim. */
function addInfantryGear(
  torso: THREE.Object3D,
  top: number,
  bot: number,
  topColor: number,
  botColor: number,
  steel: THREE.Material,
  dark: THREE.Material
): void {
  const topM = uMat(topColor, 0.48, 0.35);
  const botM = uMat(botColor, 0.48, 0.35);

  // TOP PATH — Combat / Firepower silhouette progression
  if (top >= 1) {
    // T1: Tactical shoulder brassard + magazine pouch
    addBox(torso, 0.18, 0.2, 0.46, 0.56, 0.36, 0, topM, false);
    addBox(torso, 0.22, 0.2, 0.14, 0.26, -0.02, 0.36, topM, false);
  }
  if (top >= 2) {
    // T2: Dual shoulder armor pads + front chest bandolier bar
    addBox(torso, 0.24, 0.22, 0.54, -0.58, 0.38, 0, steel);
    addBox(torso, 0.24, 0.22, 0.54, 0.58, 0.38, 0, steel);
    addBox(torso, 0.86, 0.12, 0.1, 0, 0.32, 0.35, topM, false);
  }
  if (top >= 3) {
    // T3: Elevated comms mast + armored back battery/ammo drum
    addBox(torso, 0.62, 0.68, 0.32, 0, 0.18, -0.44, dark);
    addBox(torso, 0.42, 0.18, 0.36, 0, 0.56, -0.44, topM);
    addCyl(torso, 0.03, 0.04, 0.92, -0.26, 0.94, -0.46, steel, 6);
  }
  if (top >= 4) {
    // T4: Heavy angled shoulder pauldrons with accent plates + dual hip pouches
    addBox(torso, 0.32, 0.32, 0.64, -0.66, 0.44, 0, topM);
    addBox(torso, 0.32, 0.32, 0.64, 0.66, 0.44, 0, topM);
    addBox(torso, 0.18, 0.26, 0.32, -0.44, -0.24, 0.18, dark, false);
    addBox(torso, 0.18, 0.26, 0.32, 0.44, -0.24, 0.18, dark, false);
  }
  if (top >= 5) {
    // T5: Overhead twin shoulder rig pods / armored dorsal rack
    addBox(torso, 0.38, 0.34, 0.56, -0.58, 0.84, -0.18, steel);
    addBox(torso, 0.38, 0.34, 0.56, 0.58, 0.84, -0.18, steel);
    addBox(torso, 0.28, 0.24, 0.08, -0.58, 0.84, 0.14, topM, false);
    addBox(torso, 0.28, 0.24, 0.08, 0.58, 0.84, 0.14, topM, false);
    addBox(torso, 1.38, 0.14, 0.32, 0, 0.66, -0.24, dark);
  }

  // BOTTOM PATH — Utility / Support / Specialist silhouette progression
  if (bot >= 1) {
    // B1: Left utility shoulder patch + belt canteen/case
    addBox(torso, 0.18, 0.18, 0.44, -0.56, 0.28, 0, botM, false);
    addBox(torso, 0.22, 0.2, 0.14, -0.26, -0.02, 0.36, botM, false);
  }
  if (bot >= 2) {
    // B2: Side range-finder canister & back harness cross-bar
    addCyl(torso, 0.1, 0.1, 0.46, -0.42, 0.16, -0.36, botM, 8);
    addBox(torso, 0.72, 0.1, 0.12, 0, 0.48, -0.36, steel, false);
  }
  if (bot >= 3) {
    // B3: Large armored tactical pack with dual canisters + right antenna
    addBox(torso, 0.66, 0.58, 0.36, 0, 0.16, -0.54, dark);
    addCyl(torso, 0.12, 0.12, 0.64, -0.22, 0.24, -0.62, botM, 8);
    addCyl(torso, 0.12, 0.12, 0.64, 0.22, 0.24, -0.62, botM, 8);
    addCyl(torso, 0.028, 0.035, 1.04, 0.28, 0.98, -0.52, steel, 6);
  }
  if (bot >= 4) {
    // B4: Twin side stabilizer fins / utility shield plates + collar guard
    addBox(torso, 0.14, 0.56, 0.58, -0.68, 0.22, -0.06, botM);
    addBox(torso, 0.14, 0.56, 0.58, 0.68, 0.22, -0.06, botM);
    addBox(torso, 0.88, 0.16, 0.52, 0, 0.58, -0.06, steel);
  }
  if (bot >= 5) {
    // B5: Tall armored halo command mast + twin sensor pods
    addBox(torso, 0.12, 0.98, 0.12, 0.42, 1.04, -0.46, steel);
    addBox(torso, 0.12, 0.98, 0.12, -0.42, 1.04, -0.46, steel);
    addBox(torso, 0.98, 0.14, 0.22, 0, 1.5, -0.46, dark);
    addBox(torso, 0.72, 0.09, 0.26, 0, 1.52, -0.44, botM, false);
  }
}

/** Heavy building extensions (Barracks, PMC Base, Scrapyard, Strike Team, First Responders). */
function addBuildingUpgrades(
  root: THREE.Object3D,
  type: TowerType,
  top: number,
  bot: number,
  steel: THREE.Material,
  dark: THREE.Material,
  sand: THREE.Material
): void {
  const topHex =
    type === 'barracks' ? 0xd99b1e :
    type === 'pmc_base' ? 0xe11d48 :
    type === 'scrapyard' ? 0xd97706 :
    type === 'strike_team' ? 0x38bdf8 :
    0x2563eb;
  const botHex =
    type === 'barracks' ? 0x4d7c0f :
    type === 'pmc_base' ? 0x9f1239 :
    type === 'scrapyard' ? 0x9a3412 :
    type === 'strike_team' ? 0x16a34a :
    0x0d9488;
  const topM = uMat(topHex, 0.46, 0.34);
  const botM = uMat(botHex, 0.48, 0.3);
  const roofY = type === 'first_responders' ? 1.66 : type === 'scrapyard' ? 1.84 : type === 'strike_team' ? 2.15 : 2.38;
  const spanX = type === 'first_responders' ? 1.38 : 2.02;
  const spanZ = type === 'first_responders' ? 1.24 : 2.02;

  // TOP PATH building upgrades (all 1..5 visible from 3/4 overhead view!)
  if (top >= 1) {
    // T1: Front corner bollards + ammo/supply crate + roof beacon
    addBox(root, 0.56, 0.38, 0.42, -spanX * 0.72, 0.42, spanZ * 0.74, topM);
    addCyl(root, 0.1, 0.12, 0.42, -spanX * 0.55, roofY + 0.21, -0.35, steel, 6);
    addBox(root, 0.22, 0.14, 0.22, -spanX * 0.55, roofY + 0.48, -0.35, topM, false);
  }
  if (top >= 2) {
    // T2: Twin rooftop HVAC/generator units + front right sandbag wall
    addBox(root, 0.62, 0.38, 0.52, -0.78, roofY + 0.18, -0.68, steel);
    addBox(root, 0.62, 0.38, 0.52, 0.78, roofY + 0.18, -0.68, dark);
    addBox(root, 0.92, 0.34, 0.36, spanX * 0.64, 0.4, spanZ * 0.82, sand);
  }
  if (top >= 3) {
    // T3: Elevated tactical radar/comms tower + armored side wing bunker
    addCyl(root, 0.08, 0.12, 1.85, -spanX * 0.78, roofY + 0.92, -spanZ * 0.56, steel, 6);
    addBox(root, 1.12, 0.18, 0.22, -spanX * 0.78, roofY + 1.88, -spanZ * 0.56, topM);
    addBox(root, 0.56, 1.12, 1.48, -spanX * 0.98, 0.78, -0.25, dark);
    addBox(root, 0.6, 0.16, 1.52, -spanX * 0.98, 1.38, -0.25, topM);
  }
  if (top >= 4) {
    // T4: Heavy perimeter steel jersey walls + rooftop floodlight mast
    for (const sx of [-1, 1]) {
      addBox(root, 0.22, 0.56, 1.52, sx * (spanX * 1.06), 0.5, 0.28, steel);
      addBox(root, 0.24, 0.1, 1.56, sx * (spanX * 1.06), 0.82, 0.28, topM, false);
    }
    addCyl(root, 0.06, 0.08, 1.32, spanX * 0.72, roofY + 0.66, 0.38, dark, 6);
    addBox(root, 0.44, 0.22, 0.18, spanX * 0.72, roofY + 1.36, 0.38, uMat(0xfde68a, 0.25, 0.1, 0xfbbf24, 0.95), false);
  }
  if (top >= 5) {
    // T5: Reinforced armored superstructure command cupola + twin corner watch pylons
    addBox(root, 1.48, 0.68, 1.18, 0, roofY + 0.38, -0.35, dark);
    addBox(root, 1.58, 0.16, 1.28, 0, roofY + 0.78, -0.35, topM);
    for (const sx of [-1, 1]) {
      addBox(root, 0.48, 1.85, 0.48, sx * (spanX * 1.02), 1.15, -spanZ * 0.78, steel);
      addBox(root, 0.56, 0.18, 0.56, sx * (spanX * 1.02), 2.12, -spanZ * 0.78, topM);
    }
  }

  // BOTTOM PATH building upgrades (all 1..5 visible!)
  if (bot >= 1) {
    // B1: Right supply drum pair + front side stripe sign
    addCyl(root, 0.22, 0.22, 0.64, spanX * 0.76, 0.54, spanZ * 0.46, botM, 8);
    addCyl(root, 0.22, 0.22, 0.64, spanX * 0.56, 0.54, spanZ * 0.64, dark, 8);
    addBox(root, 0.88, 0.16, 0.12, 0.38, roofY + 0.08, spanZ * 0.45, botM, false);
  }
  if (bot >= 2) {
    // B2: Side logistics awning / cargo crates + roof solar/sensor panel
    addBox(root, 0.68, 0.56, 0.96, spanX * 0.94, 0.52, -0.45, botM);
    addBox(root, 0.94, 0.08, 0.64, 0.48, roofY + 0.14, 0.08, uMat(0x1e3a5f, 0.28, 0.68));
  }
  if (bot >= 3) {
    // B3: Right heavy bay/garage extension + dual roof storage tanks
    addBox(root, 0.74, 1.18, 1.72, spanX * 1.02, 0.82, -0.32, steel);
    addBox(root, 0.8, 0.16, 1.78, spanX * 1.02, 1.48, -0.32, botM);
    addCyl(root, 0.26, 0.26, 1.12, -0.45, roofY + 0.32, -0.92, botM, 8);
    addCyl(root, 0.26, 0.26, 1.12, 0.45, roofY + 0.32, -0.92, botM, 8);
  }
  if (bot >= 4) {
    // B4: Rear heavy armored retaining wall + tall beacon antenna
    addBox(root, spanX * 2.1, 0.68, 0.24, 0, 0.58, -spanZ * 0.96, dark);
    addBox(root, spanX * 2.14, 0.12, 0.28, 0, 0.96, -spanZ * 0.96, botM, false);
    addCyl(root, 0.04, 0.06, 2.15, spanX * 0.82, roofY + 1.08, -spanZ * 0.58, steel, 6);
    addBox(root, 0.24, 0.24, 0.24, spanX * 0.82, roofY + 2.2, -spanZ * 0.58, botM, false);
  }
  if (bot >= 5) {
    // B5: Full twin-level command deck wing + armored roof frame
    addBox(root, spanX * 1.65, 0.18, 1.45, 0, roofY + 0.95, -0.35, botM);
    for (const [cx, cz] of [[-0.75, -0.95], [0.75, -0.95], [-0.75, 0.25], [0.75, 0.25]]) {
      addCyl(root, 0.08, 0.08, 0.92, cx, roofY + 0.46, cz, steel, 6);
    }
    addBox(root, 0.82, 0.38, 0.56, 0, roofY + 1.24, -0.35, dark);
  }
}

/** Supply Truck upgrades covering BOTH 1..5 paths on cab, chassis, and flatbed. */
function addSupplyTruckUpgrades(
  root: THREE.Object3D,
  top: number,
  bot: number,
  steel: THREE.Material,
  dark: THREE.Material
): void {
  const topM = uMat(0xb45309, 0.48, 0.35);
  const botM = uMat(0x0f766e, 0.48, 0.3);
  if (top >= 1) {
    addBox(root, 2.18, 0.12, 0.36, 0, 2.02, 1.38, topM);
    addBox(root, 0.34, 0.28, 0.34, -0.78, 2.18, 1.38, dark);
  }
  if (top >= 2) {
    // Armored side skirts along 6x6 wheel well
    for (const sx of [-1.22, 1.22]) {
      addBox(root, 0.14, 0.38, 3.65, sx, 0.86, -0.25, steel);
      addBox(root, 0.16, 0.1, 3.68, sx, 1.06, -0.25, topM, false);
    }
  }
  if (top >= 3) {
    addBox(root, 2.38, 0.44, 0.24, 0, 0.92, 2.58, steel);
    addBox(root, 0.42, 0.38, 0.42, 0.78, 2.22, 1.38, topM);
  }
  if (top >= 4) {
    for (const sx of [-1.18, 1.18]) {
      addBox(root, 0.28, 0.48, 1.18, sx, 1.56, -0.92, dark);
      addBox(root, 0.3, 0.12, 1.22, sx, 1.84, -0.92, topM, false);
    }
  }
  if (top >= 5) {
    addBox(root, 2.26, 0.24, 1.66, 0, 2.08, 1.38, dark);
    addBox(root, 2.32, 0.12, 0.32, 0, 2.24, 2.04, topM);
  }
  if (bot >= 1) {
    // Logistics fuel drums / supply pannier
    addCyl(root, 0.24, 0.24, 0.68, -0.84, 1.32, -2.02, botM, 8);
    addBox(root, 0.44, 0.38, 0.44, 0.82, 1.24, -2.02, botM);
  }
  if (bot >= 2) {
    // Roof comms rack & beacon bar
    addBox(root, 1.65, 0.14, 0.68, 0, 2.06, 1.15, botM);
    addCyl(root, 0.04, 0.05, 1.32, 0.76, 2.66, 0.88, steel, 6);
  }
  if (bot >= 3) {
    // Side supply tarp frames / ammo cases
    for (const sx of [-1.22, 1.22]) {
      addBox(root, 0.18, 0.52, 1.88, sx, 1.24, -0.96, botM);
    }
  }
  if (bot >= 4) {
    addCyl(root, 0.04, 0.06, 1.85, -0.78, 2.86, -1.96, steel, 6);
    addBox(root, 0.38, 0.22, 0.22, -0.78, 3.8, -1.96, uMat(0x2dd4bf, 0.28, 0.2, 0x14b8a6, 0.8), false);
  }
  if (bot >= 5) {
    addBox(root, 2.42, 0.16, 2.92, 0, 2.38, -0.68, botM);
    for (const sx of [-1.14, 1.14]) {
      addCyl(root, 0.06, 0.06, 1.05, sx, 1.84, -1.96, steel, 6);
      addCyl(root, 0.06, 0.06, 1.05, sx, 1.84, 0.58, steel, 6);
    }
  }
}

/** Gunboat upgrades covering BOTH 1..5 paths on hullPivot so they rock with waves. */
function addGunboatUpgrades(
  hull: THREE.Object3D,
  top: number,
  bot: number,
  steel: THREE.Material,
  dark: THREE.Material
): void {
  const topM = uMat(0xd97706, 0.45, 0.35);
  const botM = uMat(0xb91c1c, 0.48, 0.28);
  if (top >= 1) {
    // Gunwale ammo lockers
    addBox(hull, 0.32, 0.24, 0.64, -0.82, 0.88, 0.72, topM);
    addBox(hull, 0.32, 0.24, 0.64, 0.82, 0.88, 0.72, topM);
  }
  if (top >= 2) {
    // Armored bridge brow & side shield plates
    addBox(hull, 1.54, 0.14, 0.36, 0, 1.72, 0.14, steel);
    for (const sx of [-1.12, 1.12]) {
      addBox(hull, 0.14, 0.36, 2.55, sx, 0.76, -0.15, steel);
    }
  }
  if (top >= 3) {
    // Twin deck missile/ammo pods on flanks
    for (const sx of [-1.22, 1.22]) {
      addBox(hull, 0.34, 0.44, 1.12, sx, 0.96, -0.25, dark);
      addBox(hull, 0.36, 0.1, 1.16, sx, 1.2, -0.25, topM, false);
    }
  }
  if (top >= 4) {
    // Elevated gunwales + rear armored radar bridge mast
    addCyl(hull, 0.05, 0.07, 1.28, -0.58, 2.32, -1.28, steel, 6);
    addBox(hull, 0.44, 0.2, 0.14, -0.58, 2.98, -1.28, topM, false);
  }
  if (top >= 5) {
    // Heavy steel prow ram + armored turret flank wings
    addBox(hull, 1.88, 0.42, 0.36, 0, 0.46, 2.58, steel);
    addBox(hull, 2.58, 0.18, 1.25, 0, 1.22, -0.88, dark);
  }
  if (bot >= 1) {
    // Side pressurized fuel canisters
    for (const sx of [-0.96, 0.96]) {
      addCyl(hull, 0.18, 0.18, 0.76, sx, 0.94, -1.22, botM, 8);
    }
  }
  if (bot >= 2) {
    // Reinforced aft heat shield & flare rack
    addBox(hull, 1.48, 0.44, 0.2, 0, 0.98, -1.86, botM);
    addBox(hull, 0.62, 0.22, 0.34, 0, 1.76, -0.98, steel);
  }
  if (bot >= 3) {
    // Twin forward nozzle armor fins
    for (const sx of [-0.72, 0.72]) {
      addBox(hull, 0.18, 0.48, 0.92, sx, 0.96, 1.32, botM);
    }
  }
  if (bot >= 4) {
    // Heavy dorsal vent stacks
    for (const sx of [-0.46, 0.46]) {
      addCyl(hull, 0.14, 0.18, 0.92, sx, 2.04, -1.32, dark, 8);
      addCyl(hull, 0.18, 0.18, 0.14, sx, 2.5, -1.32, botM, 8);
    }
  }
  if (bot >= 5) {
    // Armored bow ram shield + wide bronze-iron hull skirt
    addBox(hull, 2.68, 0.24, 3.35, 0, 0.56, -0.1, botM);
  }
}

/** Unmistakable grounded military-realism Tier 6 (APEX) command overlay. */
function addTier6CommandTrim(root: THREE.Object3D, upper: THREE.Object3D | undefined, radius: number, topY: number): void {
  const gold = uMat(0xd99b26, 0.32, 0.72, 0xb45309, 0.22);
  const gunmetal = uMat(0x1f252c, 0.42, 0.68);
  // 4 armored corner plinths around the base
  for (const [cx, cz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
    addBox(root, 0.34, 0.42, 0.34, cx * radius * 0.92, 0.21, cz * radius * 0.92, gunmetal);
    addBox(root, 0.38, 0.1, 0.38, cx * radius * 0.92, 0.44, cz * radius * 0.92, gold, false);
  }
  if (upper) {
    // Elevated dual-vane command crest mast on upper torso/hull/roof
    addCyl(upper, 0.04, 0.055, 0.88, 0, topY + 0.44, -0.35, gunmetal, 6);
    addBox(upper, 0.82, 0.12, 0.12, 0, topY + 0.88, -0.35, gold);
    addBox(upper, 0.46, 0.12, 0.12, 0, topY + 1.04, -0.35, gold);
  }
}

/**
 * Applies additive, grounded, lightweight upgrade visuals for EVERY tier 1–5 on BOTH
 * paths, mixed-path combos, and Tier 6 across all 26 towers in Vanguard TD.
 * Never alters existing pivot names, muzzle points, animations, or combat stats.
 */
export function applyTierVisualUpgrades(t: UpgradeVisualTarget): void {
  const top = Math.min(5, Math.max(0, t.topTier));
  const bot = Math.min(5, Math.max(0, t.bottomTier));
  const maxT = Math.max(top, bot);
  const isT6 = !!t.tier6;

  // Clear previous additive groups across tower root
  clearAddons(t.group);
  if (top === 0 && bot === 0 && !isT6) return;

  const steel = uMat(0x475569, 0.44, 0.62);
  const dark = uMat(0x1f252c, 0.56, 0.5);
  const sand = uMat(0xb29a72, 0.92, 0.04);

  const rootAddon = makeAddon(`tierAddon_root_${t.type}`);
  t.group.add(rootAddon);

  // Per-tower upper pivot + distinct military palette accent
  let upperAddon: THREE.Group | undefined;
  const attachUpper = (pivot: THREE.Object3D | undefined): THREE.Group | undefined => {
    if (!pivot) return undefined;
    const g = makeAddon(`tierAddon_upper_${t.type}`);
    pivot.add(g);
    upperAddon = g;
    return g;
  };

  switch (t.type) {
    case 'barracks':
    case 'pmc_base':
    case 'scrapyard':
    case 'strike_team':
    case 'first_responders': {
      addBuildingUpgrades(rootAddon, t.type, top, bot, steel, dark, sand);
      if (isT6) {
        const bRadius = t.type === 'first_responders' ? 1.8 : 2.55;
        const bTopY = t.type === 'first_responders' ? 2.1 : 2.8;
        addTier6CommandTrim(rootAddon, rootAddon, bRadius, bTopY);
      }
      return;
    }

    case 'supply_truck': {
      const hull = t.supplyTruckRig?.rootPivot;
      if (hull) {
        const g = makeAddon('tierAddon_supply_truck');
        hull.add(g);
        addSupplyTruckUpgrades(g, top, bot, steel, dark);
        if (isT6) addTier6CommandTrim(rootAddon, g, 2.35, 2.35);
      }
      return;
    }

    case 'gunboat': {
      const hull = t.gunboatRig?.hullPivot;
      if (hull) {
        const g = makeAddon('tierAddon_gunboat');
        hull.add(g);
        addGunboatUpgrades(g, top, bot, steel, dark);
        if (isT6) addTier6CommandTrim(rootAddon, g, 2.15, 2.05);
      }
      return;
    }

    case 'ranger': {
      const g = attachUpper(t.rangerRig?.torsoPivot);
      if (g) addInfantryGear(g, top, bot, 0xd99b1e, 0x3b82f6, steel, dark);
      addBaseProps(rootAddon, 1.05, maxT, uMat(0x525243, 0.72, 0.14), steel, sand);
      if (isT6) addTier6CommandTrim(rootAddon, upperAddon, 1.35, 1.15);
      return;
    }

    case 'recon_sniper': {
      const g = attachUpper(t.sniperRig?.torsoPivot);
      if (g) addInfantryGear(g, top, bot, 0x65a30d, 0x0284c7, steel, dark);
      addBaseProps(rootAddon, 1.18, maxT, uMat(0x4b5e3e, 0.8, 0.1), steel, sand);
      if (isT6) addTier6CommandTrim(rootAddon, upperAddon, 1.45, 0.85);
      return;
    }

    case 'engineer': {
      const g = attachUpper(t.engineerRig?.torsoPivot);
      if (g) addInfantryGear(g, top, bot, 0xf59e0b, 0x0d9488, steel, dark);
      addBaseProps(rootAddon, 1.12, maxT, uMat(0xb45309, 0.62, 0.25), steel, sand);
      if (isT6) addTier6CommandTrim(rootAddon, upperAddon, 1.38, 1.15);
      return;
    }

    case 'mortar': {
      const g = attachUpper(t.mortarRig?.turretPivot);
      if (g) {
        if (top >= 1) addBox(g, 0.36, 0.28, 0.42, -0.78, 0.18, 0.18, uMat(0xd97706, 0.56, 0.2));
        if (top >= 2) addBox(g, 0.92, 0.32, 0.18, 0, 0.24, 0.82, sand);
        if (top >= 3) addBox(g, 0.46, 0.42, 0.62, 0.86, 0.24, -0.18, steel);
        if (top >= 4) {
          addBox(g, 0.18, 0.68, 0.88, -0.92, 0.34, 0.08, steel);
          addBox(g, 0.18, 0.68, 0.88, 0.92, 0.34, 0.08, steel);
        }
        if (top >= 5) addBox(g, 1.78, 0.16, 0.42, 0, 0.96, 0.52, uMat(0xd97706, 0.45, 0.38));
        if (bot >= 1) addCyl(g, 0.14, 0.16, 0.42, 0.72, 0.21, 0.22, uMat(0x525243, 0.7, 0.18), 8);
        if (bot >= 2) addBox(g, 0.52, 0.34, 0.46, -0.82, 0.17, -0.36, uMat(0x16a34a, 0.55, 0.2));
        if (bot >= 3) {
          addCyl(g, 0.04, 0.05, 1.25, -0.96, 0.62, -0.58, steel, 6);
          addBox(g, 0.24, 0.18, 0.16, -0.96, 1.26, -0.58, uMat(0x16a34a, 0.35, 0.2), false);
        }
        if (bot >= 4) addBox(g, 1.44, 0.36, 0.26, 0, 0.18, -0.92, dark);
        if (bot >= 5) addBox(g, 1.88, 0.18, 1.88, 0, 0.09, 0, steel, false);
      }
      addBaseProps(rootAddon, 1.32, maxT, uMat(0x4b5e3e, 0.78, 0.12), steel, sand);
      if (isT6) addTier6CommandTrim(rootAddon, upperAddon, 1.55, 1.2);
      return;
    }

    case 'aa_gunner': {
      const g = attachUpper(t.aaRig?.turretPivot ?? t.aaRig?.operatorRig?.torsoPivot);
      if (g) addInfantryGear(g, top, bot, 0x3b82f6, 0xf97316, steel, dark);
      addBaseProps(rootAddon, 1.25, maxT, uMat(0x334155, 0.58, 0.42), steel, sand);
      if (isT6) addTier6CommandTrim(rootAddon, upperAddon, 1.5, 1.28);
      return;
    }

    case 'gunslinger': {
      const g = attachUpper(t.gunslingerRig?.torsoPivot);
      if (g) addInfantryGear(g, top, bot, 0xd99b26, 0x9a3412, steel, dark);
      addBaseProps(rootAddon, 1.05, maxT, uMat(0x7c4327, 0.75, 0.15), steel, sand);
      if (isT6) addTier6CommandTrim(rootAddon, upperAddon, 1.35, 1.15);
      return;
    }

    case 'assassin': {
      const g = attachUpper(t.assassinRig?.torsoPivot);
      if (g) addInfantryGear(g, top, bot, 0x06b6d4, 0x7c3aed, steel, dark);
      addBaseProps(rootAddon, 1.05, maxT, uMat(0x1e293b, 0.58, 0.45), steel, sand);
      if (isT6) addTier6CommandTrim(rootAddon, upperAddon, 1.35, 1.15);
      return;
    }

    case 'jtac': {
      const g = attachUpper(t.jtacRig?.torsoPivot);
      if (g) addInfantryGear(g, top, bot, 0xea580c, 0x2563eb, steel, dark);
      addBaseProps(rootAddon, 1.15, maxT, uMat(0x57534e, 0.7, 0.25), steel, sand);
      if (isT6) addTier6CommandTrim(rootAddon, upperAddon, 1.42, 1.2);
      return;
    }

    case 'drone_operator': {
      const g = attachUpper(t.droneOpRig?.torsoPivot);
      if (g) addInfantryGear(g, top, bot, 0x0ea5e9, 0x10b981, steel, dark);
      addBaseProps(rootAddon, 1.15, maxT, uMat(0x334155, 0.6, 0.42), steel, sand);
      if (isT6) addTier6CommandTrim(rootAddon, upperAddon, 1.42, 1.2);
      return;
    }

    case 'cobalt_9': {
      const g = attachUpper(t.cobaltRig?.torsoPivot);
      if (g) addInfantryGear(g, top, bot, 0x2563eb, 0x06b6d4, steel, dark);
      addBaseProps(rootAddon, 1.18, maxT, uMat(0x1d4ed8, 0.48, 0.45), steel, sand);
      if (isT6) addTier6CommandTrim(rootAddon, upperAddon, 1.46, 1.26);
      return;
    }

    case 'headhunter': {
      const g = attachUpper(t.headhunterRig?.torsoPivot);
      if (g) addInfantryGear(g, top, bot, 0xdc2626, 0xb91c1c, steel, dark);
      addBaseProps(rootAddon, 1.14, maxT, uMat(0x450a0a, 0.62, 0.3), steel, sand);
      if (isT6) addTier6CommandTrim(rootAddon, upperAddon, 1.42, 1.22);
      return;
    }

    case 'leviathan': {
      const g = attachUpper(t.leviathanRig?.torsoPivot);
      if (g) addInfantryGear(g, top, bot, 0x0284c7, 0xd97706, steel, dark);
      addBaseProps(rootAddon, 1.38, maxT, uMat(0x1e293b, 0.52, 0.52), steel, sand);
      if (isT6) addTier6CommandTrim(rootAddon, upperAddon, 1.65, 1.35);
      return;
    }

    case 'void_miner': {
      const g = attachUpper(t.voidMinerRig?.upperBody);
      if (g) addInfantryGear(g, top, bot, 0x7c3aed, 0x6366f1, steel, dark);
      addBaseProps(rootAddon, 1.16, maxT, uMat(0x312e81, 0.6, 0.35), steel, sand);
      if (isT6) addTier6CommandTrim(rootAddon, upperAddon, 1.44, 1.18);
      return;
    }

    case 'arbalist': {
      const g = attachUpper(t.arbalistRig?.upperBody);
      if (g) addInfantryGear(g, top, bot, 0x10b981, 0xd97706, steel, dark);
      addBaseProps(rootAddon, 1.14, maxT, uMat(0x365314, 0.68, 0.2), steel, sand);
      if (isT6) addTier6CommandTrim(rootAddon, upperAddon, 1.4, 1.18);
      return;
    }

    case 'meltdown': {
      const g = attachUpper(t.meltdownRig?.upperBody);
      if (g) addInfantryGear(g, top, bot, 0xf97316, 0xdc2626, steel, dark);
      addBaseProps(rootAddon, 1.2, maxT, uMat(0x7c2d12, 0.62, 0.3), steel, sand);
      if (isT6) addTier6CommandTrim(rootAddon, upperAddon, 1.46, 1.24);
      return;
    }

    case 'harvester': {
      const g = attachUpper(t.harvesterRig?.upperBody);
      if (g) addInfantryGear(g, top, bot, 0x14b8a6, 0x84cc16, steel, dark);
      addBaseProps(rootAddon, 1.18, maxT, uMat(0x115e59, 0.56, 0.35), steel, sand);
      if (isT6) addTier6CommandTrim(rootAddon, upperAddon, 1.44, 1.2);
      return;
    }

    case 'contractor': {
      const g = attachUpper(t.contractorRig?.upperBody);
      if (g) addInfantryGear(g, top, bot, 0xd99b26, 0x475569, steel, dark);
      addBaseProps(rootAddon, 1.12, maxT, uMat(0x3f3f46, 0.6, 0.35), steel, sand);
      if (isT6) addTier6CommandTrim(rootAddon, upperAddon, 1.38, 1.16);
      return;
    }

    case 'sonic_soldier': {
      const g = attachUpper(t.sonicSoldierRig?.upperBody);
      if (g) addInfantryGear(g, top, bot, 0x38bdf8, 0x22c55e, steel, dark);
      addBaseProps(rootAddon, 1.14, maxT, uMat(0x0c4a6e, 0.52, 0.4), steel, sand);
      if (isT6) addTier6CommandTrim(rootAddon, upperAddon, 1.4, 1.18);
      return;
    }

    case 'marksman': {
      const g = attachUpper(t.marksmanRig?.torsoPivot ?? t.marksmanRig?.rootPivot);
      if (g) addInfantryGear(g, top, bot, 0xb45309, 0x64748b, steel, dark);
      addBaseProps(rootAddon, 1.12, maxT, uMat(0x525243, 0.72, 0.16), steel, sand);
      if (isT6) addTier6CommandTrim(rootAddon, upperAddon, 1.38, 1.16);
      return;
    }
  }
}
