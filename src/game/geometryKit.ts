import * as THREE from 'three';
import { materialKit } from './materialKit';

/**
 * Shared Phase 1 reusable multi-part geometry kit for Vanguard TD.
 *
 * Every primitive geometry is cached with `userData.shared = true` so
 * per-entity `disposeObject3D()` calls leave shared GPU buffers intact.
 * Ground props pivot bottom-center flush at `y = 0`; barrel/weapon assemblies
 * orient along `+Z` by default (switchable to `+Y` via `axis`).
 */

const _geoCache = new Map<string, THREE.BufferGeometry>();

function shareGeo<T extends THREE.BufferGeometry>(key: string, factory: () => T): T {
  let g = _geoCache.get(key) as T | undefined;
  if (!g) {
    g = factory();
    g.userData.shared = true;
    _geoCache.set(key, g);
  }
  return g;
}

function cachedBox(w: number, h: number, d: number): THREE.BoxGeometry {
  const k = `box_${w.toFixed(3)}_${h.toFixed(3)}_${d.toFixed(3)}`;
  return shareGeo(k, () => new THREE.BoxGeometry(w, h, d));
}

function cachedCyl(rt: number, rb: number, h: number, seg = 8, openEnded = false): THREE.CylinderGeometry {
  const k = `cyl_${rt.toFixed(3)}_${rb.toFixed(3)}_${h.toFixed(3)}_${seg}_${openEnded ? 1 : 0}`;
  return shareGeo(k, () => new THREE.CylinderGeometry(rt, rb, h, seg, 1, openEnded));
}

function addPart(
  parent: THREE.Object3D,
  geometry: THREE.BufferGeometry,
  material: THREE.Material,
  x: number,
  y: number,
  z: number,
  castShadow = true,
  isLowDetail = false
): THREE.Mesh {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(x, y, z);
  mesh.castShadow = castShadow;
  mesh.receiveShadow = true;
  if (isLowDetail) mesh.userData.lowDetail = true;
  parent.add(mesh);
  return mesh;
}

// ---------------------------------------------------------------------------
// 1. Octagonal / Chamfered Base Pedestal
// ---------------------------------------------------------------------------

export interface OctagonalPedestalOptions {
  radius?: number;
  height?: number;
  bevelHeight?: number;
  withBolts?: boolean;
  frameMat?: THREE.Material;
  deckMat?: THREE.Material;
  trimMat?: THREE.Material;
}

/**
 * Multi-part chamfered octagonal base pedestal flush with `y = 0`.
 * Top mounting surface height is stored on `group.userData.topY`.
 */
export function createOctagonalPedestal(opts: OctagonalPedestalOptions = {}): THREE.Group {
  const radius = opts.radius ?? 1.15;
  const height = opts.height ?? 0.34;
  const bevelH = Math.min(opts.bevelHeight ?? height * 0.28, height * 0.45);
  const bodyH = Math.max(0.06, height - bevelH);
  const frameMat = opts.frameMat ?? materialKit.gunmetal;
  const deckMat = opts.deckMat ?? materialKit.armorSlate;
  const trimMat = opts.trimMat ?? materialKit.gunmetalTrim;

  const group = new THREE.Group();
  group.name = 'octagonal_pedestal';

  // Lower wide octagonal footing slab (flat-sided alignment via π/8 rotation)
  const lower = addPart(
    group,
    cachedCyl(radius * 0.96, radius * 1.04, bodyH, 8),
    frameMat,
    0,
    bodyH * 0.5,
    0
  );
  lower.rotation.y = Math.PI / 8;

  // Chamfered upper bevel cap transitioning to deck surface
  const bevel = addPart(
    group,
    cachedCyl(radius * 0.84, radius * 0.96, bevelH, 8),
    deckMat,
    0,
    bodyH + bevelH * 0.5,
    0
  );
  bevel.rotation.y = Math.PI / 8;

  // Recessed steel turret collar ring centered on top deck
  const collarH = Math.max(0.035, height * 0.14);
  const collar = addPart(
    group,
    cachedCyl(radius * 0.62, radius * 0.66, collarH, 8),
    trimMat,
    0,
    height + collarH * 0.5,
    0,
    false
  );
  collar.rotation.y = Math.PI / 8;

  // Optional 4 corner anchor lugs / hex bolts (hidden on low-detail profile)
  if (opts.withBolts !== false) {
    const lugGeo = cachedBox(radius * 0.18, bodyH * 0.72, radius * 0.18);
    const boltGeo = cachedCyl(radius * 0.05, radius * 0.05, bevelH + 0.04, 6);
    for (let i = 0; i < 4; i++) {
      const ang = (i * Math.PI) / 2 + Math.PI / 4;
      const lx = Math.cos(ang) * radius * 0.9;
      const lz = Math.sin(ang) * radius * 0.9;
      const lug = addPart(group, lugGeo, materialKit.gunmetalDark, lx, bodyH * 0.36, lz, true, true);
      lug.rotation.y = -ang + Math.PI / 4;

      const bx = Math.cos(ang) * radius * 0.76;
      const bz = Math.sin(ang) * radius * 0.76;
      addPart(group, boltGeo, trimMat, bx, bodyH + bevelH * 0.5, bz, false, true);
    }
  }

  group.userData.topY = height + collarH;
  return group;
}

// ---------------------------------------------------------------------------
// 2. Sandbag / Tactical Armor Skirt
// ---------------------------------------------------------------------------

export interface SandbagSkirtOptions {
  radius?: number;
  height?: number;
  segments?: number;
  style?: 'sandbag' | 'armor';
  /** Total angular arc in radians (default full 360° or partial U-arc). */
  arc?: number;
  /** Center yaw angle of the arc in radians (0 = +Z front). */
  centerYaw?: number;
  bagMat?: THREE.Material;
  bracketMat?: THREE.Material;
}

/**
 * Multi-part staggered sandbag wall or bolted tactical armor skirt flush at `y = 0`.
 */
export function createSandbagSkirt(opts: SandbagSkirtOptions = {}): THREE.Group {
  const radius = opts.radius ?? 1.25;
  const height = opts.height ?? 0.48;
  const segments = Math.max(3, opts.segments ?? 6);
  const style = opts.style ?? 'sandbag';
  const arc = opts.arc ?? Math.PI * 1.45;
  const centerYaw = opts.centerYaw ?? 0;

  const group = new THREE.Group();
  group.name = style === 'armor' ? 'armor_skirt' : 'sandbag_skirt';

  const segArc = arc / segments;
  const chord = Math.max(0.24, 2 * radius * Math.sin(segArc * 0.46));

  if (style === 'sandbag') {
    const bagMat = opts.bagMat ?? materialKit.sandbag;
    const altMat = opts.bracketMat ?? materialKit.armorTan;
    const rowH = height * 0.52;
    const bagD = Math.max(0.2, radius * 0.24);
    const botGeo = cachedBox(chord * 0.94, rowH, bagD);
    const topGeo = cachedBox(chord * 0.86, rowH * 0.92, bagD * 0.86);

    for (let i = 0; i < segments; i++) {
      const a0 = centerYaw - arc * 0.5 + (i + 0.5) * segArc;
      const b0 = addPart(
        group,
        botGeo,
        i % 2 === 0 ? bagMat : altMat,
        Math.sin(a0) * radius,
        rowH * 0.5,
        Math.cos(a0) * radius
      );
      b0.rotation.y = a0;

      // Stagger upper sandbag course by half-segment for realistic masonry overlap
      if (i < segments - 1 || arc >= Math.PI * 1.99) {
        const a1 = a0 + segArc * 0.5;
        const b1 = addPart(
          group,
          topGeo,
          i % 2 === 0 ? altMat : bagMat,
          Math.sin(a1) * radius,
          rowH + rowH * 0.42,
          Math.cos(a1) * radius
        );
        b1.rotation.y = a1;
      }
    }
  } else {
    const plateMat = opts.bagMat ?? materialKit.armorSlate;
    const frameMat = opts.bracketMat ?? materialKit.gunmetal;
    const plateT = Math.max(0.08, radius * 0.08);
    const plateGeo = cachedBox(chord * 0.92, height, plateT);
    const lipGeo = cachedBox(chord * 0.96, height * 0.16, plateT * 1.35);
    const strutGeo = cachedBox(plateT * 1.2, height * 0.72, plateT * 1.8);

    for (let i = 0; i < segments; i++) {
      const ang = centerYaw - arc * 0.5 + (i + 0.5) * segArc;
      const panel = new THREE.Group();
      panel.position.set(Math.sin(ang) * radius, 0, Math.cos(ang) * radius);
      panel.rotation.y = ang;

      const plate = addPart(panel, plateGeo, plateMat, 0, height * 0.52, 0);
      plate.rotation.x = -0.14;
      addPart(panel, lipGeo, frameMat, 0, height * 0.96, -plateT * 0.35, false);
      addPart(panel, strutGeo, materialKit.gunmetalDark, 0, height * 0.36, -plateT * 1.1, false, true);

      group.add(panel);
    }
  }

  return group;
}

// ---------------------------------------------------------------------------
// 3. Hydraulic Recoil Cylinder
// ---------------------------------------------------------------------------

export interface HydraulicRecoilCylinderOptions {
  length?: number;
  outerRadius?: number;
  rodRadius?: number;
  axis?: 'z' | 'y';
  jacketMat?: THREE.Material;
  rodMat?: THREE.Material;
  sealMat?: THREE.Material;
}

export interface HydraulicRecoilCylinderRig {
  group: THREE.Group;
  rodGroup: THREE.Group;
}

/**
 * Multi-part hydraulic recoil cylinder with jacket, rear clevis block, machined
 * seal gland, tie-bands, and an exposed `rodGroup` ready for Phase 2 slide hooks.
 */
export function createHydraulicRecoilCylinder(
  opts: HydraulicRecoilCylinderOptions = {}
): HydraulicRecoilCylinderRig {
  const length = opts.length ?? 0.95;
  const outerR = opts.outerRadius ?? 0.095;
  const rodR = opts.rodRadius ?? outerR * 0.52;
  const axis = opts.axis ?? 'z';
  const jacketMat = opts.jacketMat ?? materialKit.gunmetalDark;
  const rodMat = opts.rodMat ?? materialKit.gunmetalTrim;
  const sealMat = opts.sealMat ?? materialKit.gunmetal;

  const group = new THREE.Group();
  group.name = 'hydraulic_recoil_cylinder';

  const core = new THREE.Group();
  if (axis === 'z') core.rotation.x = Math.PI / 2;
  group.add(core);

  const jacketLen = length * 0.58;
  // Rear mounting clevis bracket
  addPart(core, cachedBox(outerR * 2.2, outerR * 1.4, outerR * 2.1), sealMat, 0, -length * 0.45, 0);
  // Outer pressure jacket
  addPart(core, cachedCyl(outerR, outerR, jacketLen, 8), jacketMat, 0, -length * 0.14, 0);
  // Twin reinforcing tie-bands around jacket
  const bandGeo = cachedCyl(outerR * 1.18, outerR * 1.18, length * 0.055, 8);
  addPart(core, bandGeo, sealMat, 0, -length * 0.34, 0, false, true);
  addPart(core, bandGeo, sealMat, 0, length * 0.04, 0, false, true);
  // Front gland seal ring
  addPart(core, cachedCyl(outerR * 1.24, outerR * 1.12, length * 0.08, 8), rodMat, 0, length * 0.16, 0);

  // Inner chrome/gunmetal piston rod sub-group for clean future recoil animation
  const rodGroup = new THREE.Group();
  rodGroup.name = 'recoil_rod';
  const rodLen = length * 0.52;
  addPart(rodGroup, cachedCyl(rodR, rodR, rodLen, 8), rodMat, 0, length * 0.32, 0);
  addPart(rodGroup, cachedBox(rodR * 2.8, rodR * 2.2, rodR * 2.8), sealMat, 0, length * 0.52, 0, false);
  core.add(rodGroup);

  return { group, rodGroup };
}

// ---------------------------------------------------------------------------
// 4. Slotted Cooling Shroud
// ---------------------------------------------------------------------------

export interface SlottedCoolingShroudOptions {
  length?: number;
  radius?: number;
  slots?: number;
  axis?: 'z' | 'y';
  withCoreGlow?: boolean;
  coreColor?: number;
  shroudMat?: THREE.Material;
  collarMat?: THREE.Material;
}

/**
 * Multi-part ventilated barrel cooling shroud built from longitudinal heat ribs
 * around open slots with front/rear collars and an optional emissive inner core.
 */
export function createSlottedCoolingShroud(opts: SlottedCoolingShroudOptions = {}): THREE.Group {
  const length = opts.length ?? 0.92;
  const radius = opts.radius ?? 0.14;
  const slots = Math.max(4, Math.min(8, opts.slots ?? 6));
  const axis = opts.axis ?? 'z';
  const shroudMat = opts.shroudMat ?? materialKit.gunmetal;
  const collarMat = opts.collarMat ?? materialKit.gunmetalDark;

  const group = new THREE.Group();
  group.name = 'slotted_cooling_shroud';

  const core = new THREE.Group();
  if (axis === 'z') core.rotation.x = Math.PI / 2;
  group.add(core);

  // Rear mounting flange + front muzzle retention collar
  const collarH = Math.max(0.06, length * 0.11);
  addPart(core, cachedCyl(radius * 1.12, radius * 1.18, collarH, 8), collarMat, 0, -length * 0.5 + collarH * 0.5, 0);
  addPart(core, cachedCyl(radius * 1.08, radius * 1.08, collarH, 8), collarMat, 0, length * 0.5 - collarH * 0.5, 0);
  // Mid stiffening ring separating front and rear cooling vents
  addPart(core, cachedCyl(radius * 1.1, radius * 1.1, collarH * 0.65, 8), collarMat, 0, 0, 0, false, true);

  // Longitudinal heat ribs forming real open ventilation slots
  const ribH = length - collarH * 1.6;
  const ribW = Math.max(0.025, radius * 0.34);
  const ribT = Math.max(0.025, radius * 0.24);
  const ribGeo = cachedBox(ribW, ribH, ribT);
  for (let i = 0; i < slots; i++) {
    const ang = (i / slots) * Math.PI * 2;
    const rib = addPart(
      core,
      ribGeo,
      shroudMat,
      Math.sin(ang) * radius * 0.94,
      0,
      Math.cos(ang) * radius * 0.94
    );
    rib.rotation.y = ang;
  }

  // Optional recessed glowing heat core visible through the slots (>1.2 intensity)
  if (opts.withCoreGlow) {
    const coreMat = opts.coreColor !== undefined
      ? materialKit.getEmissiveCoreMaterial(opts.coreColor, 1.85)
      : materialKit.coreAmber;
    addPart(core, cachedCyl(radius * 0.58, radius * 0.58, ribH * 0.94, 8), coreMat, 0, 0, 0, false);
  } else {
    // Inner gunmetal barrel sleeve so slots read as recessed cavities
    addPart(core, cachedCyl(radius * 0.56, radius * 0.56, length * 0.98, 8), collarMat, 0, 0, 0, false);
  }

  return group;
}

// ---------------------------------------------------------------------------
// 5. Ammo Drum
// ---------------------------------------------------------------------------

export interface AmmoDrumOptions {
  radius?: number;
  width?: number;
  axis?: 'x' | 'y' | 'z';
  withFeedChute?: boolean;
  withIndicator?: boolean;
  bodyMat?: THREE.Material;
  plateMat?: THREE.Material;
  accentMat?: THREE.Material;
}

/**
 * Multi-part cylindrical ammunition drum with beveled endplates, stiffening ribs,
 * central hub cap, optional feed chute stub, and optional emissive counter strip.
 */
export function createAmmoDrum(opts: AmmoDrumOptions = {}): THREE.Group {
  const radius = opts.radius ?? 0.22;
  const width = opts.width ?? 0.26;
  const axis = opts.axis ?? 'x';
  const bodyMat = opts.bodyMat ?? materialKit.armorOlive;
  const plateMat = opts.plateMat ?? materialKit.gunmetal;
  const accentMat = opts.accentMat ?? materialKit.brass;

  const group = new THREE.Group();
  group.name = 'ammo_drum';

  const body = new THREE.Group();
  if (axis === 'x') body.rotation.z = Math.PI / 2;
  else if (axis === 'z') body.rotation.x = Math.PI / 2;
  group.add(body);

  // Main drum casing
  addPart(body, cachedCyl(radius, radius, width, 10), bodyMat, 0, 0, 0);

  // Front and rear gunmetal endplates + central winding hub
  const plateH = Math.max(0.03, width * 0.14);
  const plateGeo = cachedCyl(radius * 1.05, radius * 1.05, plateH, 10);
  addPart(body, plateGeo, plateMat, 0, width * 0.5 - plateH * 0.35, 0);
  addPart(body, plateGeo, plateMat, 0, -width * 0.5 + plateH * 0.35, 0);

  const hubGeo = cachedCyl(radius * 0.34, radius * 0.38, width + 0.05, 8);
  addPart(body, hubGeo, materialKit.gunmetalTrim, 0, 0, 0, false, true);

  // Radial stiffening ribs across both end faces
  const ribGeo = cachedBox(radius * 1.88, width + 0.025, radius * 0.14);
  for (let i = 0; i < 2; i++) {
    const rib = addPart(body, ribGeo, plateMat, 0, 0, 0, false, true);
    rib.rotation.y = (i * Math.PI) / 2;
  }

  // Optional feed chute neck extending upward (+Y)
  if (opts.withFeedChute !== false) {
    addPart(group, cachedBox(radius * 0.62, radius * 0.72, width * 0.62), plateMat, 0, radius * 0.92, 0);
    addPart(group, cachedBox(radius * 0.44, radius * 0.18, width * 0.48), accentMat, 0, radius * 1.24, 0, false);
  }

  // Optional emissive capacity indicator strip on drum front
  if (opts.withIndicator) {
    addPart(group, cachedBox(radius * 0.54, radius * 0.14, 0.04), materialKit.opticAmber, 0, radius * 0.18, radius * 1.04, false, true);
  }

  return group;
}

/**
 * Unified shared geometryKit namespace for Phase 1 & upcoming Phase 2 rebuilds.
 */
export const geometryKit = {
  createOctagonalPedestal,
  createSandbagSkirt,
  createHydraulicRecoilCylinder,
  createSlottedCoolingShroud,
  createAmmoDrum,
} as const;

/** Explicitly disposes every cached shared geometry created by geometryKit. */
export function disposeGeometryKit(): void {
  _geoCache.forEach((g) => g.dispose());
  _geoCache.clear();
}
