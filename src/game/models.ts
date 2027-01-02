import { buildWeapon, WeaponKind } from './weaponKit';
import * as THREE from 'three';
import { EnemyType, UnitType } from './types';
import {
  createAmbulanceModel,
  createBarracksAPCModel,
  createMedicBagGroup,
  createPMCHeavyTankModel,
  createPMCLightTankModel,
  createPoliceCarModel,
  createResponseBoatModel,
  createScrapBuggyModel,
  createScrapGuntruckModel,
  createScrapTruckModel,
  createScrapWarRigModel,
  createStrikeTurretTruckModel,
  createStrykerIFVModel,
  createAssaultMRAPModel,
  createAbramsMBTModel,
  createArmoredInterceptorModel,
} from './vehicleModels';
import { applyArticulatedRigCelOutlines, applyTowerCelOutlines, getToonMaterial, mergeTowerOutlines } from './materialKit';

export interface R6Rig {
  rootPivot: THREE.Group;
  torsoPivot: THREE.Group;
  headPivot: THREE.Group;
  leftArmPivot: THREE.Group;
  rightArmPivot: THREE.Group;
  leftLegPivot: THREE.Group;
  rightLegPivot: THREE.Group;
  weaponPivot: THREE.Group;
  muzzlePoint: THREE.Object3D;
  muzzleFlash: THREE.Mesh;
  leftShield?: THREE.Object3D;
  backpack?: THREE.Object3D;
  rotors?: THREE.Object3D[];
  wheels?: THREE.Object3D[];
  weaponKind?: 'two_handed' | 'pistol' | 'none';
  hasShield?: boolean;
  reloadPod?: THREE.Group;
  isTank?: boolean;
  turretPivot?: THREE.Group;
  primaryWeaponMesh?: THREE.Object3D;
  altWeaponMesh?: THREE.Object3D;
  coaxMuzzle?: THREE.Object3D;
  knifeMesh?: THREE.Object3D;
  cloakMaterials?: THREE.Material[];
  groundOffsetY?: number;
  primaryGrip?: THREE.Object3D;
  supportGrip?: THREE.Object3D;
  chestGrip?: THREE.Object3D;
  armWeaponMode?: 'single_arm' | 'dual_arm';
  leftMuzzlePoint?: THREE.Object3D;
  leftMuzzleFlash?: THREE.Mesh;
  armSpinners?: THREE.Object3D[];
  recoilSleeve?: THREE.Object3D;
}

const _groundBox = new THREE.Box3();
const _groundCorner = new THREE.Vector3();

/**
 * Computes the exact vertical lift required on `root` (when unparented or relative to Y=0)
 * so the lowest non-ring, non-muzzle-flash mesh vertex sits cleanly at `clearance` above y=0.
 */
export function computeRootGroundOffset(
  root: THREE.Object3D,
  exclude: Set<THREE.Object3D> = new Set(),
  clearance = 0.025
): number {
  const prevY = root.position.y;
  root.position.y = 0;
  root.updateMatrixWorld(true);
  let minY = Infinity;

  root.traverse((obj) => {
    if (!(obj as THREE.Mesh).isMesh) return;
    const mesh = obj as THREE.Mesh;
    if (exclude.has(mesh)) return;
    // Skip flat ground rings / decals so they don't skew physical body bounds
    if (mesh.geometry instanceof THREE.RingGeometry) return;
    if (mesh.userData?.ignoreGroundBounds) return;
    if (!mesh.geometry.boundingBox) mesh.geometry.computeBoundingBox();
    const bb = mesh.geometry.boundingBox;
    if (!bb) return;
    const m = mesh.matrixWorld;
    for (let ix = 0; ix < 2; ix++) {
      const cx = ix === 0 ? bb.min.x : bb.max.x;
      for (let iy = 0; iy < 2; iy++) {
        const cy = iy === 0 ? bb.min.y : bb.max.y;
        for (let iz = 0; iz < 2; iz++) {
          const cz = iz === 0 ? bb.min.z : bb.max.z;
          _groundCorner.set(cx, cy, cz).applyMatrix4(m);
          if (_groundCorner.y < minY) minY = _groundCorner.y;
        }
      }
    }
  });

  // Reset helper box state cleanly (unused by callers, keeps GC zero)
  _groundBox.makeEmpty();
  root.position.y = prevY;
  root.updateMatrixWorld(true);
  if (!Number.isFinite(minY)) return clearance;
  return Math.max(clearance, -minY + clearance);
}

function finalizeProneSniperGrounding(rig: R6Rig) {
  const exclude = new Set<THREE.Object3D>([rig.muzzleFlash]);
  const savedHeadX = rig.headPivot.rotation.x;
  const savedRightX = rig.rightArmPivot.rotation.x;
  const savedLeftX = rig.leftArmPivot.rotation.x;
  const savedLeftZ = rig.leftArmPivot.rotation.z;
  const savedWeapX = rig.weaponPivot.rotation.x;
  const savedWeapZ = rig.weaponPivot.rotation.z;

  // Check worst-case lowest point across low-ready idle, ready aim, and prone reload
  let maxOffset = 0.025;
  const poses: Array<{ hx: number; rx: number; lx: number; lz: number; wx: number; wz: number }> = [
    { hx: -SNIPER_TORSO_X + 0.08, rx: SNIPER_ARM_BASE_X + 0.12, lx: SNIPER_ARM_BASE_X + 0.18, lz: 0.58, wx: Math.PI / 2 + 0.04, wz: 0.34 },
    { hx: -SNIPER_TORSO_X + 0.06, rx: SNIPER_ARM_BASE_X + 0.12, lx: SNIPER_ARM_BASE_X + 0.18, lz: 0.58, wx: Math.PI / 2 - 0.13, wz: 0.34 },
    { hx: -SNIPER_TORSO_X + 0.18, rx: SNIPER_ARM_BASE_X + 0.14, lx: SNIPER_ARM_BASE_X + 0.34, lz: 0.44, wx: Math.PI / 2 - 0.18, wz: -0.06 },
  ];
  for (const p of poses) {
    rig.headPivot.rotation.x = p.hx;
    rig.rightArmPivot.rotation.x = p.rx;
    rig.leftArmPivot.rotation.x = p.lx;
    rig.leftArmPivot.rotation.z = p.lz;
    rig.weaponPivot.rotation.x = p.wx;
    rig.weaponPivot.rotation.z = p.wz;
    const off = computeRootGroundOffset(rig.rootPivot, exclude, 0.025);
    if (off > maxOffset) maxOffset = off;
  }

  rig.headPivot.rotation.x = savedHeadX;
  rig.rightArmPivot.rotation.x = savedRightX;
  rig.leftArmPivot.rotation.x = savedLeftX;
  rig.leftArmPivot.rotation.z = savedLeftZ;
  rig.weaponPivot.rotation.x = savedWeapX;
  rig.weaponPivot.rotation.z = savedWeapZ;

  rig.groundOffsetY = maxOffset;
  rig.rootPivot.position.y = maxOffset;
}

export interface GunslingerRig extends R6Rig {
  weaponMode: 'revolver' | 'bounty' | 'shotgun' | 'dual' | 'antique_rifle';
  holsterRevolver?: THREE.Object3D;
  handRevolver?: THREE.Object3D;
  leftWeaponPivot?: THREE.Group;
  leftMuzzlePoint?: THREE.Object3D;
  leftMuzzleFlash?: THREE.Mesh;
  shotgunBreakPivot?: THREE.Group;
  stripperClip?: THREE.Object3D;
  bountyHalo?: THREE.Mesh;
}

export interface CommanderDroneRig {
  rootPivot: THREE.Group;
  bodyPivot: THREE.Group;
  rotors: THREE.Object3D[];
  scanCone: THREE.Mesh;
  scanRing: THREE.Mesh;
}

export interface GunboatRig {
  rootPivot: THREE.Group;
  hullPivot: THREE.Group;
  turretPivot: THREE.Group;
  weaponPivot: THREE.Group;
  muzzlePoint: THREE.Object3D;
  muzzleFlash: THREE.Mesh;
  flameCone: THREE.Mesh;
  rocketPods: THREE.Group;
  radar: THREE.Object3D;
  spotterGroup: THREE.Group;
}

export interface BarracksRig {
  rootPivot: THREE.Group;
  radar: THREE.Object3D;
  tierParts: {
    top3: THREE.Object3D;
    top4: THREE.Object3D;
    top5: THREE.Object3D;
    bot3: THREE.Object3D;
    bot4: THREE.Object3D;
    bot5: THREE.Object3D;
  };
}

export interface PMCBaseRig {
  rootPivot: THREE.Group;
  radar: THREE.Object3D;
  flag: THREE.Object3D;
  tierParts: {
    top3: THREE.Object3D;
    top4: THREE.Object3D;
    top5: THREE.Object3D;
    bot3: THREE.Object3D;
    bot4: THREE.Object3D;
    bot5: THREE.Object3D;
  };
}

export interface SentryRig {
  rootPivot: THREE.Group;
  turretPivot: THREE.Group;
  weaponPivot: THREE.Group;
  muzzlePoint: THREE.Object3D;
  muzzleFlash: THREE.Mesh;
  radar?: THREE.Object3D;
  rocketPod?: THREE.Group;
}

export interface RepairDroneRig {
  rootPivot: THREE.Group;
  bodyPivot: THREE.Group;
  rotors: THREE.Object3D[];
}

export interface MortarTeamRig {
  rootPivot: THREE.Group;
  turretPivot: THREE.Group;
  barrelPivot: THREE.Group;
  gunnerRig: R6Rig;
  loaderRig: R6Rig;
  shellMesh: THREE.Group;
  muzzlePoint: THREE.Object3D;
  muzzleFlash: THREE.Mesh;
  radar?: THREE.Object3D;
  isMlrs: boolean;
}

export interface AAGunnerRig {
  rootPivot: THREE.Group;
  operatorRig: R6Rig;
  turretPivot?: THREE.Group;
  weaponPivot?: THREE.Group;
  radar?: THREE.Object3D;
  muzzlePoint: THREE.Object3D;
  muzzleFlash: THREE.Mesh;
  mode: 'flak' | 'ciws' | 'sam_turret';
  /** CIWS barrel cluster, spun while firing. */
  spinner?: THREE.Object3D;
}

export const SNIPER_TORSO_X = Math.PI / 2 - 0.16;
export const SNIPER_ARM_BASE_X = -Math.PI / 2 - SNIPER_TORSO_X;

function mat(color: number, _roughness = 0.65, _metalness = 0.1, extra?: Partial<THREE.MeshToonMaterialParameters>) {
  const { emissive, emissiveIntensity, ...rest } = extra ?? {};
  const e = emissive !== undefined ? (emissive as number) : 0;
  const ei = emissiveIntensity ?? 0;
  return getToonMaterial({
    ...rest,
    color,
    ...(e ? { emissive: e, emissiveIntensity: ei } : {}),
  });
}

function addShadow(mesh: THREE.Mesh, cast = true, receive = true) {
  mesh.castShadow = cast;
  mesh.receiveShadow = receive;
  return mesh;
}

const _sGeoCache = new Map<string, THREE.BufferGeometry>();
const _sMatCache = new Map<string, THREE.MeshStandardMaterial>();

function sBox(w: number, h: number, d: number): THREE.BoxGeometry {
  const key = `b_${w.toFixed(3)}_${h.toFixed(3)}_${d.toFixed(3)}`;
  let g = _sGeoCache.get(key) as THREE.BoxGeometry | undefined;
  if (!g) {
    g = new THREE.BoxGeometry(w, h, d);
    g.userData.shared = true;
    _sGeoCache.set(key, g);
  }
  return g;
}

function sCyl(rt: number, rb: number, h: number, seg = 8): THREE.CylinderGeometry {
  const key = `c_${rt.toFixed(3)}_${rb.toFixed(3)}_${h.toFixed(3)}_${seg}`;
  let g = _sGeoCache.get(key) as THREE.CylinderGeometry | undefined;
  if (!g) {
    g = new THREE.CylinderGeometry(rt, rb, h, seg);
    g.userData.shared = true;
    _sGeoCache.set(key, g);
  }
  return g;
}

function sTorus(r: number, tube: number, radialSeg = 6, tubSeg = 12): THREE.TorusGeometry {
  const key = `t_${r.toFixed(3)}_${tube.toFixed(3)}_${radialSeg}_${tubSeg}`;
  let g = _sGeoCache.get(key) as THREE.TorusGeometry | undefined;
  if (!g) {
    g = new THREE.TorusGeometry(r, tube, radialSeg, tubSeg);
    g.userData.shared = true;
    _sGeoCache.set(key, g);
  }
  return g;
}

function sMat(
  color: number,
  _roughness = 0.65,
  _metalness = 0.1,
  emissive = 0,
  emissiveIntensity = 0
): THREE.MeshToonMaterial {
  return getToonMaterial({ color, ...(emissive ? { emissive, emissiveIntensity } : {}) });
}

function markDetail<T extends THREE.Object3D>(obj: T): T {
  obj.userData.lowDetail = true;
  return obj;
}

/** Add a grounded box mesh reusing cached geometry & material. */
function part(
  parent: THREE.Object3D,
  w: number,
  h: number,
  d: number,
  x: number,
  y: number,
  z: number,
  material: THREE.Material,
  cast = true,
  isDetail = false
): THREE.Mesh {
  const m = new THREE.Mesh(sBox(w, h, d), material);
  m.position.set(x, y, z);
  if (cast) {
    m.castShadow = true;
    m.receiveShadow = true;
  } else {
    m.receiveShadow = true;
  }
  if (isDetail) m.userData.lowDetail = true;
  parent.add(m);
  return m;
}

export function applyLowDetailVisibility(root: THREE.Object3D, hideDetails: boolean): void {
  root.traverse((obj) => {
    if (obj.userData?.lowDetail) {
      obj.visible = !hideDetails;
    }
  });
}

function makeMuzzleFlash(color = 0xffdd55, size = 0.32): THREE.Mesh {
  const geo = new THREE.OctahedronGeometry(size, 0);
  const m = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.92 });
  const mesh = new THREE.Mesh(geo, m);
  mesh.visible = false;
  mesh.scale.set(0.75, 0.75, 1.85);
  return mesh;
}

interface HumanoidStyle {
  skin: number;
  torso: number;
  legs: number;
  helmet?: number;
  vest?: number;
  visor?: number;
  visorEmissive?: number;
  nvg?: boolean;
  cap?: number;
  backpack?: number;
  twinTanks?: boolean;
  shield?: boolean;
  weapon: WeaponKind;
  scale?: number;
  stealth?: boolean;
  ponytail?: number;
  headband?: number;
}

export function createR6Rig(style: HumanoidStyle): R6Rig {
  const rootPivot = new THREE.Group();
  const s = style.scale ?? 1.0;
  rootPivot.scale.setScalar(s);

  const opacity = style.stealth ? 0.56 : 1.0;
  const transparent = !!style.stealth;

  const skinMat = mat(style.skin, 0.62, 0.05, { transparent, opacity });
  const torsoMat = mat(style.torso, 0.7, 0.12, { transparent, opacity });
  const legMat = mat(style.legs, 0.75, 0.08, { transparent, opacity });

  // Torso pivot sits at hip/center height
  const torsoPivot = new THREE.Group();
  torsoPivot.position.set(0, 1.25, 0);
  rootPivot.add(torsoPivot);

  const torso = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.88, 0.44), torsoMat));
  torso.position.set(0, 0, 0);
  torsoPivot.add(torso);

  // Optional tactical vest + belt + pouches + shoulder pads
  const gearDark = sMat(0x1e242b, 0.54, 0.44);
  if (style.vest !== undefined) {
    const vest = addShadow(new THREE.Mesh(sBox(0.92, 0.7, 0.52), mat(style.vest, 0.75, 0.18, { transparent, opacity })));
    vest.position.set(0, 0.05, 0);
    torsoPivot.add(vest);
    if (!style.stealth) {
      // Tactical waist belt + buckle + low-detail mag pouches
      const belt = new THREE.Mesh(sBox(0.9, 0.12, 0.5), gearDark);
      belt.position.set(0, -0.34, 0);
      const buckle = markDetail(new THREE.Mesh(sBox(0.18, 0.12, 0.08), sMat(0x94a3b8, 0.34, 0.75)));
      buckle.position.set(0, -0.34, 0.26);
      const pL = markDetail(new THREE.Mesh(sBox(0.2, 0.18, 0.1), gearDark));
      pL.position.set(-0.24, -0.18, 0.28);
      const pR = markDetail(new THREE.Mesh(sBox(0.2, 0.18, 0.1), gearDark));
      pR.position.set(0.24, -0.18, 0.28);
      // Collar trim + broad shoulder caps for unmistakable military silhouette
      const collar = markDetail(new THREE.Mesh(sBox(0.62, 0.1, 0.46), gearDark));
      collar.position.set(0, 0.42, -0.02);
      torsoPivot.add(belt, buckle, pL, pR, collar);
    }
  }

  // Optional backpack / twin fuel tanks
  let backpack: THREE.Object3D | undefined;
  if (style.twinTanks) {
    const bp = new THREE.Group();
    bp.position.set(0, 0.08, -0.34);
    const tankMat = mat(0xd9531e, 0.45, 0.35);
    const capMat = mat(0x2d333b, 0.45, 0.65);
    for (const side of [-0.18, 0.18]) {
      const tank = addShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.78, 10), tankMat));
      tank.position.set(side, 0, 0);
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.14, 0.1, 10), capMat);
      cap.position.set(side, 0.42, 0);
      bp.add(tank, cap);
    }
    torsoPivot.add(bp);
    backpack = bp;
  } else if (style.backpack !== undefined) {
    const bp = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.62, 0.24), mat(style.backpack, 0.72, 0.2, { transparent, opacity })));
    bp.position.set(0, 0.05, -0.34);
    torsoPivot.add(bp);
    backpack = bp;
  }

  // Head pivot
  const headPivot = new THREE.Group();
  headPivot.position.set(0, 0.46, 0);
  torsoPivot.add(headPivot);

  const head = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.54, 0.54), skinMat));
  head.position.set(0, 0.28, 0);
  headPivot.add(head);

  // Subtle R6 eyes, brows & mouth line facing +Z for consistent character readability
  const eyeMat = new THREE.MeshBasicMaterial({ color: style.stealth ? 0xf87171 : 0x111827 });
  const eyeL = new THREE.Mesh(sBox(0.085, 0.085, 0.04), eyeMat);
  eyeL.position.set(-0.11, 0.3, 0.27);
  const eyeR = eyeL.clone();
  eyeR.position.x = 0.11;
  headPivot.add(eyeL, eyeR);
  if (!style.stealth && style.visor === undefined) {
    const browL = markDetail(new THREE.Mesh(sBox(0.11, 0.032, 0.04), gearDark));
    browL.position.set(-0.11, 0.365, 0.275);
    const browR = markDetail(new THREE.Mesh(sBox(0.11, 0.032, 0.04), gearDark));
    browR.position.set(0.11, 0.365, 0.275);
    const mouth = markDetail(new THREE.Mesh(sBox(0.16, 0.03, 0.04), sMat(0x523c2c, 0.85, 0.04)));
    mouth.position.set(0, 0.15, 0.275);
    headPivot.add(browL, browR, mouth);
  }

  if (style.helmet !== undefined) {
    const hMat = mat(style.helmet, 0.58, 0.28, { transparent, opacity });
    const dome = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.32, 0.64), hMat));
    dome.position.set(0, 0.46, -0.02);
    const brim = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.09, 0.72), hMat));
    brim.position.set(0, 0.34, 0.04);
    headPivot.add(dome, brim);
  } else if (style.cap !== undefined) {
    const cMat = mat(style.cap, 0.78, 0.05);
    const top = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.22, 0.6), cMat));
    top.position.set(0, 0.48, 0);
    const bill = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.06, 0.3), cMat));
    bill.position.set(0, 0.4, 0.34);
    headPivot.add(top, bill);
  }

  if (style.headband !== undefined) {
    const band = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.12, 0.58), mat(style.headband, 0.7, 0.05));
    band.position.set(0, 0.42, 0);
    headPivot.add(band);
  }

  if (style.ponytail !== undefined) {
    const hair = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.44, 0.2), mat(style.ponytail, 0.8, 0.05)));
    hair.position.set(0, 0.2, -0.34);
    hair.rotation.x = 0.25;
    headPivot.add(hair);
  }

  if (style.visor !== undefined) {
    const vMat = mat(style.visor, 0.2, 0.65, {
      emissive: style.visorEmissive ?? 0x000000,
      emissiveIntensity: style.visorEmissive ? 1.1 : 0,
    });
    const visor = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.16, 0.12), vMat);
    visor.position.set(0, 0.3, 0.28);
    headPivot.add(visor);
  }

  if (style.nvg) {
    const mount = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.12, 0.14), mat(0x1f2428, 0.4, 0.6));
    mount.position.set(0, 0.34, 0.31);
    const lensMat = mat(0x22c55e, 0.12, 0.4, { emissive: 0x22c55e, emissiveIntensity: 1.8 });
    for (const dx of [-0.14, 0, 0.14]) {
      const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.18, 8), lensMat);
      tube.rotation.x = Math.PI / 2;
      tube.position.set(dx, 0.33, 0.4);
      headPivot.add(tube);
    }
    headPivot.add(mount);
  }

  // Arms pivoted at shoulder (uniformed soldiers wear dark tactical gloves)
  const handMat = !style.stealth && (style.helmet !== undefined || style.vest !== undefined) ? gearDark : skinMat;
  const leftArmPivot = new THREE.Group();
  leftArmPivot.position.set(-0.61, 0.34, 0);
  torsoPivot.add(leftArmPivot);
  const lArm = addShadow(new THREE.Mesh(sBox(0.36, 0.78, 0.36), torsoMat));
  lArm.position.set(0, -0.26, 0);
  const lHand = addShadow(new THREE.Mesh(sBox(0.35, 0.22, 0.35), handMat));
  lHand.position.set(0, -0.66, 0);
  leftArmPivot.add(lArm, lHand);

  const rightArmPivot = new THREE.Group();
  rightArmPivot.position.set(0.61, 0.34, 0);
  torsoPivot.add(rightArmPivot);
  const rArm = addShadow(new THREE.Mesh(sBox(0.36, 0.78, 0.36), torsoMat));
  rArm.position.set(0, -0.26, 0);
  const rHand = addShadow(new THREE.Mesh(sBox(0.35, 0.22, 0.35), handMat));
  rHand.position.set(0, -0.66, 0);
  rightArmPivot.add(rArm, rHand);
  if (style.vest !== undefined && !style.stealth) {
    const padL = markDetail(new THREE.Mesh(sBox(0.42, 0.18, 0.42), gearDark));
    padL.position.set(0, 0.08, 0);
    const padR = markDetail(new THREE.Mesh(sBox(0.42, 0.18, 0.42), gearDark));
    padR.position.set(0, 0.08, 0);
    leftArmPivot.add(padL);
    rightArmPivot.add(padR);
  }

  // Riot Shield attached to left arm
  let leftShield: THREE.Object3D | undefined;
  if (style.shield) {
    const sg = new THREE.Group();
    sg.position.set(-0.22, -0.32, 0.44);
    const body = addShadow(new THREE.Mesh(new THREE.BoxGeometry(1.05, 1.48, 0.14), mat(0x283038, 0.45, 0.65)));
    const border = addShadow(new THREE.Mesh(new THREE.BoxGeometry(1.12, 1.54, 0.1), mat(0x505b66, 0.4, 0.7)));
    const slit = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.24, 0.18), mat(0x93c5fd, 0.12, 0.8, { emissive: 0x1d4ed8, emissiveIntensity: 0.3 }));
    slit.position.set(0, 0.34, 0.01);
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.14, 0.16), mat(0xeab308, 0.55, 0.2));
    stripe.position.set(0, -0.42, 0.01);
    sg.add(border, body, slit, stripe);
    leftArmPivot.add(sg);
    leftShield = sg;
  }

  // Fresh 4-rocket ammo pod carried by left hand during Quad Rocket reload
  let reloadPod: THREE.Group | undefined;
  if (style.weapon === 'quad_rocket') {
    const podGroup = new THREE.Group();
    podGroup.position.set(0.08, -0.68, 0.24);
    const housing = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.36, 0.48), mat(0x4c5e3f, 0.65, 0.15)));
    const frontTrim = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.39, 0.39, 0.08), mat(0x181b1f, 0.72, 0.25)));
    frontTrim.position.set(0, 0, 0.22);
    const tipMat = mat(0xc9382e, 0.48, 0.22);
    const tubeMat = mat(0x1f2428, 0.4, 0.6);
    for (const dx of [-0.085, 0.085]) {
      for (const dy of [-0.085, 0.085]) {
        const hole = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.058, 0.1, 8), tubeMat);
        hole.rotation.x = Math.PI / 2;
        hole.position.set(dx, dy, 0.23);
        const tip = new THREE.Mesh(new THREE.ConeGeometry(0.048, 0.1, 8), tipMat);
        tip.rotation.x = Math.PI / 2;
        tip.position.set(dx, dy, 0.29);
        podGroup.add(hole, tip);
      }
    }
    podGroup.add(housing, frontTrim);
    podGroup.visible = false;
    leftArmPivot.add(podGroup);
    reloadPod = podGroup;
  }

  const weaponKind: 'two_handed' | 'pistol' | 'none' =
    style.weapon === 'none' ? 'none' : style.weapon === 'pistol' ? 'pistol' : 'two_handed';

  // Weapon pivot attached to right hand
  const weaponPivot = new THREE.Group();
  weaponPivot.position.set(weaponKind === 'two_handed' ? -0.06 : 0, -0.62, weaponKind === 'two_handed' ? 0.22 : 0.18);
  rightArmPivot.add(weaponPivot);

  const builtW = buildWeapon(style.weapon);
  weaponPivot.add(builtW.group);

  // Explicit IK grip anchors so procedural arm solvers keep hands physically planted on the weapon
  const primaryGrip = new THREE.Object3D();
  primaryGrip.name = 'PrimaryGrip';
  primaryGrip.position.set(0, 0, 0.04);
  weaponPivot.add(primaryGrip);

  const supportGrip = new THREE.Object3D();
  supportGrip.name = 'SupportGrip';
  supportGrip.position.set(
    0,
    weaponKind === 'two_handed' ? -0.04 : -0.02,
    weaponKind === 'two_handed' ? Math.max(0.32, Math.min(0.68, builtW.muzzleZ * 0.42)) : 0.08
  );
  weaponPivot.add(supportGrip);

  const chestGrip = new THREE.Object3D();
  chestGrip.name = 'ChestGrip';
  chestGrip.position.set(0.06, 0.02, 0.28);
  torsoPivot.add(chestGrip);

  const muzzlePoint = new THREE.Object3D();
  muzzlePoint.position.set(0, 0.06, builtW.muzzleZ);
  weaponPivot.add(muzzlePoint);

  const muzzleFlash = makeMuzzleFlash(builtW.flashColor, style.weapon === 'railgun' ? 0.42 : style.weapon === 'pistol' ? 0.22 : 0.32);
  muzzlePoint.add(muzzleFlash);

  if (weaponKind === 'two_handed') {
    // Two-handed grip: right hand on trigger/grip, left hand angled forward & inward on foregrip/barrel
    rightArmPivot.rotation.set(-Math.PI / 2 + 0.14, 0, -0.22);
    leftArmPivot.rotation.set(-Math.PI / 2 + 0.24, 0, 0.62);
    weaponPivot.rotation.set(Math.PI / 2 - 0.14, 0, 0.22);
  } else if (weaponKind === 'pistol') {
    // One-handed pistol aim with right arm; left arm folded across chest OR holding riot shield
    rightArmPivot.rotation.set(-Math.PI / 2 + 0.08, 0, 0);
    weaponPivot.rotation.set(Math.PI / 2 - 0.08, 0, 0);
    if (style.shield) {
      leftArmPivot.rotation.set(-0.68, 0, 0.34);
    } else {
      leftArmPivot.rotation.set(-1.12, 0, 0.82);
    }
  }

  // Legs pivoted at hip with chunky military combat boots
  const leftLegPivot = new THREE.Group();
  leftLegPivot.position.set(-0.22, 0.82, 0);
  rootPivot.add(leftLegPivot);
  const lLeg = addShadow(new THREE.Mesh(sBox(0.38, 0.64, 0.4), legMat));
  lLeg.position.set(0, -0.32, 0);
  leftLegPivot.add(lLeg);

  const rightLegPivot = new THREE.Group();
  rightLegPivot.position.set(0.22, 0.82, 0);
  rootPivot.add(rightLegPivot);
  const rLeg = addShadow(new THREE.Mesh(sBox(0.38, 0.64, 0.4), legMat));
  rLeg.position.set(0, -0.32, 0);
  rightLegPivot.add(rLeg);
  const bootMat = !style.stealth ? gearDark : legMat;
  const lBoot = addShadow(new THREE.Mesh(sBox(0.41, 0.22, 0.48), bootMat));
  lBoot.position.set(0, -0.71, 0.04);
  const rBoot = addShadow(new THREE.Mesh(sBox(0.41, 0.22, 0.48), bootMat));
  rBoot.position.set(0, -0.71, 0.04);
  leftLegPivot.add(lBoot);
  rightLegPivot.add(rBoot);

  return {
    rootPivot,
    torsoPivot,
    headPivot,
    leftArmPivot,
    rightArmPivot,
    leftLegPivot,
    rightLegPivot,
    weaponPivot,
    muzzlePoint,
    muzzleFlash,
    leftShield,
    backpack,
    weaponKind,
    hasShield: !!style.shield,
    reloadPod,
    primaryGrip,
    supportGrip,
    chestGrip,
  };
}

/** Visible gear progression on R6 rigs: tier 1 plates, 2 NVG mount, 3 pads, 4 exo-braces, 5 camo wraps + comms. Additive only. */
function applyTierGear(rig: R6Rig, tier: number, camo = 0x4b5d44) {
  if (tier <= 0) return;
  const plate = sMat(0x2b3138, 0.5, 0.5);
  const dark = sMat(0x14171a, 0.6, 0.4);
  const wrap = sMat(camo, 0.92, 0.04);
  if (tier >= 1) {
    part(rig.torsoPivot, 0.62, 0.5, 0.08, 0, 0.1, 0.33, plate, false, true); // front ballistic plate
    part(rig.torsoPivot, 0.62, 0.5, 0.08, 0, 0.1, -0.33, plate, false, true); // back plate
  }
  if (tier >= 2) {
    part(rig.headPivot, 0.16, 0.12, 0.14, 0, 0.5, 0.34, dark, false, true); // NVG mount
    part(rig.headPivot, 0.34, 0.1, 0.06, 0, 0.44, 0.38, sMat(0x1e293b, 0.3, 0.7, 0x22c55e, 0.5), false, true); // tube bridge
  }
  if (tier >= 3) {
    part(rig.leftArmPivot, 0.42, 0.18, 0.42, 0, 0.12, 0, plate, false, true); // shoulder pad
    part(rig.rightArmPivot, 0.42, 0.18, 0.42, 0, 0.12, 0, plate, false, true);
    part(rig.leftLegPivot, 0.4, 0.2, 0.12, 0, -0.5, 0.24, plate, false, true); // knee pads
    part(rig.rightLegPivot, 0.4, 0.2, 0.12, 0, -0.5, 0.24, plate, false, true);
  }
  if (tier >= 4) {
    part(rig.leftArmPivot, 0.4, 0.3, 0.4, 0, -0.5, 0, dark, false, true); // forearm exo-braces
    part(rig.rightArmPivot, 0.4, 0.3, 0.4, 0, -0.5, 0, dark, false, true);
    part(rig.torsoPivot, 0.9, 0.12, 0.6, 0, -0.34, 0, dark, false, true); // utility belt
  }
  if (tier >= 5) {
    for (let i = 0; i < 4; i++) part(rig.torsoPivot, 0.3, 0.12, 0.62, -0.3 + i * 0.2, 0.3 - (i % 2) * 0.18, 0, wrap, false, true); // camo wrap strips
    part(rig.headPivot, 0.7, 0.16, 0.7, 0, 0.5, 0, wrap, false, true); // helmet cover
    const ant = new THREE.Mesh(sCyl(0.02, 0.025, 0.7, 6), sMat(0x1f2937, 0.4, 0.7));
    ant.position.set(0.22, 0.66, -0.34);
    markDetail(ant);
    rig.torsoPivot.add(ant);
  }
}

export function createRangerModel(topTier: number, bottomTier: number): R6Rig {
  // Tiers 1–2 on both paths keep the base rifle; DMR / LMG swaps occur ONLY at Tier 3+
  const isDmr = topTier >= 3;
  const isLmg = bottomTier >= 3;
  const tier = Math.max(topTier, bottomTier);
  const rig = isDmr
    ? createR6Rig({
        skin: 0xf1c79a,
        torso: topTier >= 4 ? 0x2d3a34 : 0x4b5d44,
        legs: topTier >= 4 ? 0x1f2723 : 0x3b4836,
        helmet: 0x26322b,
        vest: 0x5c5340,
        nvg: true,
        backpack: 0x3d4739,
        weapon: 'dmr',
        scale: topTier >= 4 ? 1.1 : 1.05,
      })
    : createR6Rig({
        skin: 0xf1c79a,
        torso: tier >= 4 ? 0x2c3645 : 0x3f5e42,
        legs: isLmg ? 0x242c33 : 0x334736,
        helmet: isLmg ? 0x2d383f : 0x475a45,
        vest: tier >= 2 ? 0x575d63 : 0x6d6146,
        visor: tier >= 4 ? 0xf59e0b : undefined,
        backpack: isLmg ? 0x383e42 : 0x414f3c,
        weapon: isLmg ? 'lmg' : 'rifle',
        scale: tier >= 4 ? 1.1 : 1.04,
      });
  // Ranger signature emerald-green tactical accent (helmet band & chest patch)
  const accent = sMat(isDmr ? 0x34d399 : 0x22c55e, 0.45, 0.25);
  part(rig.headPivot, 0.66, 0.08, 0.66, 0, 0.48, -0.02, accent, false);
  part(rig.torsoPivot, 0.22, 0.16, 0.08, 0.26, 0.24, 0.27, accent, false, true);
  if (topTier >= 5 || bottomTier >= 5) {
    // Top-tier unmistakable heavy shoulder pauldrons & comms antenna
    part(rig.leftArmPivot, 0.46, 0.24, 0.46, -0.04, 0.1, 0, accent);
    part(rig.rightArmPivot, 0.46, 0.24, 0.46, 0.04, 0.1, 0, accent);
    const ant = new THREE.Mesh(sCyl(0.02, 0.025, 0.68, 6), sMat(0x1f2937, 0.4, 0.7));
    ant.position.set(-0.2, 0.64, -0.34);
    rig.torsoPivot.add(ant);
  }
  applyTierGear(rig, Math.max(topTier, bottomTier), 0x4b5d44);
  applyTowerCelOutlines(rig.rootPivot, rig.torsoPivot);
  return rig;
}

function applyProneSniperPose(rig: R6Rig) {
  // Prone (lying on stomach) along +Z so rootPivot.rotation.y aims the entire sniper cleanly
  rig.torsoPivot.userData.stance = 'prone';
  rig.torsoPivot.position.set(0, 0.34, -0.05);
  rig.torsoPivot.rotation.set(SNIPER_TORSO_X, 0, 0);

  // Legs extended straight back along the cliff surface (-Z)
  rig.leftLegPivot.position.set(-0.22, 0.25, -0.44);
  rig.leftLegPivot.rotation.set(Math.PI / 2, 0, -0.08);
  rig.rightLegPivot.position.set(0.22, 0.25, -0.44);
  rig.rightLegPivot.rotation.set(Math.PI / 2, 0, 0.08);

  // Head propped up looking forward along the rifle optic
  rig.headPivot.rotation.set(-SNIPER_TORSO_X + 0.08, 0, 0);

  // Both arms braced forward on the rifle/ground, barrel slightly depressed in low-ready idle
  rig.rightArmPivot.rotation.set(SNIPER_ARM_BASE_X + 0.12, 0, -0.34);
  rig.leftArmPivot.rotation.set(SNIPER_ARM_BASE_X + 0.18, 0, 0.58);
  rig.weaponPivot.position.set(-0.08, -0.62, 0.22);
  rig.weaponPivot.rotation.set(Math.PI / 2 - 0.01, 0, 0.34);

  finalizeProneSniperGrounding(rig);
}

function applyKneelingSniperPose(rig: R6Rig) {
  // Kneeling on right knee with left foot planted forward, braced on cliff/land
  rig.torsoPivot.userData.stance = 'kneeling';
  rig.torsoPivot.position.set(0, 0.88, -0.02);
  rig.torsoPivot.rotation.set(0.14, 0, 0);

  // Right leg bent back kneeling on the ground; left leg planted forward as brace
  rig.leftLegPivot.position.set(-0.22, 0.62, 0.24);
  rig.leftLegPivot.rotation.set(-0.22, 0, -0.04);
  rig.rightLegPivot.position.set(0.22, 0.48, -0.22);
  rig.rightLegPivot.rotation.set(Math.PI / 2 - 0.14, 0, 0.06);

  // Head upright along optic
  rig.headPivot.rotation.set(-0.1, 0, 0);

  // Arms braced in low-ready kneeling rifle stance (~35° muzzle down)
  rig.rightArmPivot.rotation.set(-Math.PI / 2 + 0.48, 0, -0.22);
  rig.leftArmPivot.rotation.set(-Math.PI / 2 + 0.58, 0, 0.62);
  rig.weaponPivot.position.set(-0.06, -0.62, 0.22);
  rig.weaponPivot.rotation.set(Math.PI / 2 - 0.14, 0, 0.22);

  // Measure lowest mesh vertex so boots & rear knee sit flush on cliffTopY (zero cliff clipping)
  const exclude = new Set<THREE.Object3D>([rig.muzzleFlash]);
  const off = computeRootGroundOffset(rig.rootPivot, exclude, 0.025);
  rig.groundOffsetY = off;
  rig.rootPivot.position.y = off;
}

export function createReconSniperModel(topTier: number, bottomTier: number): R6Rig {
  // Path A (3-5): Contract Killer, hooded matte black with a suppressed rifle
  if (topTier >= 3) {
    const rig = createR6Rig({
      skin: 0xd9b08c,
      torso: 0x101215,
      legs: 0x0b0d0f,
      helmet: 0x0d0f12,
      vest: 0x181b1f,
      backpack: 0x0f1114,
      weapon: 'anti_materiel',
      scale: topTier >= 5 ? 1.12 : 1.07,
    });
    const black = sMat(0x0c0e10, 0.95, 0.02);
    part(rig.headPivot, 0.78, 0.3, 0.8, 0, 0.54, -0.07, black, true, false); // hood crown
    part(rig.headPivot, 0.14, 0.6, 0.66, -0.36, 0.24, -0.08, black, true, false);
    part(rig.headPivot, 0.14, 0.6, 0.66, 0.36, 0.24, -0.08, black, true, false);
    part(rig.headPivot, 0.64, 0.2, 0.08, 0, 0.14, 0.31, black, false, true); // face wrap
    part(rig.torsoPivot, 1.02, 0.2, 0.62, 0, 0.42, -0.06, black, true, false); // shoulder cape
    addSuppressor(rig);
    applyTowerCelOutlines(rig.rootPivot, rig.torsoPivot);
    const ckOffset = computeRootGroundOffset(rig.rootPivot, new Set([rig.muzzleFlash]), 0.025);
    rig.groundOffsetY = ckOffset;
    rig.rootPivot.position.y = ckOffset;
    return rig;
  }

  // Base, levels 1-2 and path B (Spotter) wear the ghillie
  const spotter = bottomTier >= 3;
  const rig = createR6Rig({
    skin: 0xefc79c,
    torso: 0x455840,
    legs: 0x354231,
    helmet: 0x3d4f38,
    vest: 0x685c43,
    backpack: 0x3d4537,
    weapon: spotter ? 'auto_sniper' : 'sniper',
    scale: spotter ? 1.07 : 1.04,
  });
  part(rig.headPivot, 0.76, 0.24, 0.78, 0, 0.52, -0.06, sMat(0x4b6143, 0.94, 0.02), true, false);
  part(rig.torsoPivot, 1.04, 0.24, 0.64, 0, 0.41, -0.06, sMat(0x43563d, 0.94, 0.02), true, false);
  const leaf = sMat(0x658052, 0.95, 0.02);
  part(rig.headPivot, 0.28, 0.16, 0.26, -0.24, 0.64, -0.1, leaf, false, true);
  part(rig.headPivot, 0.26, 0.14, 0.24, 0.25, 0.62, -0.14, leaf, false, true);
  part(rig.torsoPivot, 0.36, 0.14, 0.22, -0.42, 0.48, -0.18, leaf, false, true);
  part(rig.torsoPivot, 0.36, 0.14, 0.22, 0.42, 0.48, -0.18, leaf, false, true);
  if (spotter) addLaserDesignator(rig.rootPivot);
  applyTowerCelOutlines(rig.rootPivot, rig.torsoPivot);
  const snOffset = computeRootGroundOffset(rig.rootPivot, new Set([rig.muzzleFlash]), 0.025);
  rig.groundOffsetY = snOffset;
  rig.rootPivot.position.y = snOffset;
  return rig;
}

function addSuppressor(rig: R6Rig) {
  const can = addShadow(new THREE.Mesh(sCyl(0.085, 0.085, 0.55, 10), sMat(0x14161a, 0.5, 0.6)));
  can.rotation.x = Math.PI / 2;
  can.position.set(0, 0.06, rig.muzzlePoint.position.z + 0.2);
  rig.weaponPivot.add(can);
  rig.muzzlePoint.position.z += 0.48;
}

/** Tripod-mounted laser designator standing beside the Spotter. */
function addLaserDesignator(root: THREE.Object3D) {
  const dark = sMat(0x1c2228, 0.5, 0.65);
  const g = new THREE.Group();
  g.name = 'designator';
  g.position.set(0.95, 0, 0.35);
  for (let i = 0; i < 3; i++) {
    const leg = new THREE.Group();
    leg.position.y = 0.72;
    leg.rotation.set(0.36, (i * Math.PI * 2) / 3, 0, 'YXZ');
    const strut = addShadow(new THREE.Mesh(sCyl(0.025, 0.02, 0.78, 6), dark));
    strut.position.y = -0.37;
    leg.add(strut);
    g.add(leg);
  }
  part(g, 0.34, 0.24, 0.5, 0, 0.86, 0, sMat(0x4d5a3c, 0.7, 0.2), true, false);
  part(g, 0.12, 0.12, 0.16, -0.08, 0.88, 0.3, dark, false, false);
  part(g, 0.08, 0.08, 0.06, 0.09, 0.88, 0.27, sMat(0xef4444, 0.2, 0.2, 0xdc2626, 1.6), false, true);
  root.add(g);
}

export function createEngineerModel(topTier: number, bottomTier: number): R6Rig {
  const isSmg = topTier >= 3;
  const isMechanic = bottomTier >= 3;
  const rig = createR6Rig({
    skin: 0xf0c79e,
    torso: isSmg ? 0x334155 : isMechanic ? 0x4b382a : 0x3f4c58,
    legs: 0x262f38,
    helmet: topTier >= 5 ? 0xd97706 : isMechanic ? 0xeab308 : 0xfacc15,
    vest: isSmg ? 0x475569 : isMechanic ? 0xb45309 : 0xd97706,
    visor: isMechanic ? 0xf97316 : topTier >= 5 ? 0x38bdf8 : undefined,
    visorEmissive: isMechanic ? 0xea580c : topTier >= 5 ? 0x0ea5e9 : undefined,
    backpack: 0x374151,
    weapon: isSmg ? 'smg' : 'pistol',
    scale: topTier >= 5 || bottomTier >= 5 ? 1.09 : 1.03,
  });

  // Hi-vis hard hat brim stripe, side ear-muffs & reflective safety X-straps
  const stripe = new THREE.Mesh(sBox(0.66, 0.07, 0.14), sMat(0x1f2937, 0.5, 0.3));
  stripe.position.set(0, 0.46, 0.28);
  rig.headPivot.add(stripe);
  const hatTop = new THREE.Mesh(sBox(0.32, 0.08, 0.72), sMat(0xfef08a, 0.42, 0.18));
  hatTop.position.set(0, 0.66, 0);
  rig.headPivot.add(hatTop);
  // Signature hi-vis amber chest straps so Engineer stands out unmistakably
  const hiVisMat = sMat(0xfacc15, 0.4, 0.12, 0xca8a04, 0.25);
  part(rig.torsoPivot, 0.12, 0.68, 0.06, -0.26, 0.06, 0.31, hiVisMat, false, true);
  part(rig.torsoPivot, 0.12, 0.68, 0.06, 0.26, 0.06, 0.31, hiVisMat, false, true);
  part(rig.torsoPivot, 0.88, 0.09, 0.06, 0, -0.14, 0.31, hiVisMat, false, true);
  // Tool pouch on hip
  part(rig.torsoPivot, 0.18, 0.26, 0.28, 0.58, -0.22, 0.04, sMat(0x92400e, 0.78, 0.1), true, true);

  if (isSmg || isMechanic) {
    // Wrench / tactical tablet accent on waist/backpack
    const wrench = addShadow(new THREE.Mesh(sBox(0.08, 0.42, 0.08), sMat(0x94a3b8, 0.35, 0.8)));
    wrench.position.set(-0.34, -0.05, -0.44);
    wrench.rotation.z = 0.45;
    rig.torsoPivot.add(wrench);

    const antenna = new THREE.Mesh(sCyl(0.025, 0.025, 0.72, 6), sMat(0x1e293b, 0.4, 0.7));
    antenna.position.set(0.2, 0.52, -0.34);
    const tipColor = isMechanic ? 0x10b981 : 0x38bdf8;
    const tip = new THREE.Mesh(new THREE.SphereGeometry(0.055, 6, 6), sMat(tipColor, 0.15, 0.3, tipColor, 1.6));
    tip.position.set(0.2, 0.88, -0.34);
    rig.torsoPivot.add(antenna, tip);
    if (topTier >= 5 || bottomTier >= 5) {
      const pMat = sMat(isMechanic ? 0xd97706 : 0x0284c7, 0.38, 0.48);
      part(rig.leftArmPivot, 0.5, 0.22, 0.5, 0, 0.04, 0, pMat, true, true);
      part(rig.rightArmPivot, 0.5, 0.22, 0.5, 0, 0.04, 0, pMat, true, true);
    }
  }
  applyTierGear(rig, Math.max(topTier, bottomTier), 0x3f4c58);
  applyTowerCelOutlines(rig.rootPivot, rig.torsoPivot);
  return rig;
}

export function createSentryModel(tier: 3 | 4 | 5): SentryRig {
  const rootPivot = new THREE.Group();
  const baseMat = mat(0x334155, 0.52, 0.58);
  const darkMat = mat(0x1e293b, 0.48, 0.68);
  const accentMat = mat(tier >= 5 ? 0xf59e0b : tier >= 4 ? 0xd97706 : 0xeab308, 0.45, 0.35);

  // Tripod base
  const pad = addShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.78, 0.24, 6), darkMat));
  pad.position.set(0, 0.12, 0);
  const pole = addShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.28, 0.72, 8), baseMat));
  pole.position.set(0, 0.52, 0);
  rootPivot.add(pad, pole);

  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2;
    const leg = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.14, 0.78), darkMat));
    leg.position.set(Math.sin(a) * 0.42, 0.12, Math.cos(a) * 0.42);
    leg.rotation.y = a;
    rootPivot.add(leg);
  }

  // Rotating turret housing
  const turretPivot = new THREE.Group();
  turretPivot.position.set(0, 0.96, 0);
  rootPivot.add(turretPivot);

  const housing = addShadow(new THREE.Mesh(new THREE.BoxGeometry(tier >= 5 ? 0.92 : 0.74, 0.56, 0.92), baseMat));
  const topCap = addShadow(new THREE.Mesh(new THREE.BoxGeometry(tier >= 5 ? 0.78 : 0.62, 0.14, 0.78), accentMat));
  topCap.position.set(0, 0.32, 0);
  const ammoBox = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.36, 0.42), darkMat));
  ammoBox.position.set(tier >= 5 ? -0.56 : -0.46, 0, -0.05);
  turretPivot.add(housing, topCap, ammoBox);

  // Elevating/recoiling weapon assembly
  const weaponPivot = new THREE.Group();
  weaponPivot.position.set(0, 0.04, 0.46);
  turretPivot.add(weaponPivot);

  if (tier >= 5) {
    // Dual heavy barrels on Tier 5 Heavy Defense Network
    for (const dx of [-0.18, 0.18]) {
      const brl = addShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.075, 1.08, 8), darkMat));
      brl.rotation.x = Math.PI / 2;
      brl.position.set(dx, 0, 0.48);
      weaponPivot.add(brl);
    }
  } else {
    const brl = addShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.08, 0.96, 8), darkMat));
    brl.rotation.x = Math.PI / 2;
    brl.position.set(0, 0, 0.42);
    weaponPivot.add(brl);
  }

  let rocketPod: THREE.Group | undefined;
  if (tier >= 4) {
    const rp = new THREE.Group();
    rp.position.set(tier >= 5 ? 0.6 : 0.5, 0.14, -0.1);
    const box = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.32, 0.58), darkMat));
    rp.add(box);
    const tipMat = mat(0xef4444, 0.4, 0.3);
    for (const dx of [-0.07, 0.07]) {
      for (const dy of [-0.07, 0.07]) {
        const tip = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.09, 6), tipMat);
        tip.rotation.x = Math.PI / 2;
        tip.position.set(dx, dy, 0.32);
        rp.add(tip);
      }
    }
    turretPivot.add(rp);
    rocketPod = rp;
  }

  let radar: THREE.Object3D | undefined;
  if (tier >= 5) {
    const dishGroup = new THREE.Group();
    dishGroup.position.set(0, 0.52, -0.18);
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.3, 6), darkMat);
    const bar = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.18, 0.12), mat(0x38bdf8, 0.25, 0.6, { emissive: 0x0ea5e9, emissiveIntensity: 0.7 }));
    bar.position.set(0, 0.2, 0);
    dishGroup.add(mast, bar);
    turretPivot.add(dishGroup);
    radar = dishGroup;
  }

  const muzzlePoint = new THREE.Object3D();
  muzzlePoint.position.set(0, 0, tier >= 5 ? 1.08 : 0.96);
  weaponPivot.add(muzzlePoint);
  const muzzleFlash = makeMuzzleFlash(0xffd54f, 0.26);
  muzzlePoint.add(muzzleFlash);

  return { rootPivot, turretPivot, weaponPivot, muzzlePoint, muzzleFlash, radar, rocketPod };
}

export function createRepairDroneModel(): RepairDroneRig {
  const rootPivot = new THREE.Group();
  const bodyPivot = new THREE.Group();
  rootPivot.add(bodyPivot);

  const whiteMat = mat(0xe2e8f0, 0.35, 0.35);
  const darkMat = mat(0x1e293b, 0.5, 0.6);
  const healMat = mat(0x10b981, 0.15, 0.3, { emissive: 0x10b981, emissiveIntensity: 1.5 });

  const hull = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.28, 0.72), whiteMat));
  const cross1 = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.06, 0.1), healMat);
  cross1.position.set(0, 0.16, 0);
  const cross2 = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.06, 0.36), healMat);
  cross2.position.set(0, 0.16, 0);
  const emitter = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 0.14, 8), healMat);
  emitter.position.set(0, -0.18, 0);
  bodyPivot.add(hull, cross1, cross2, emitter);

  const rotors: THREE.Object3D[] = [];
  const offsets: [number, number][] = [
    [-0.52, -0.52],
    [0.52, -0.52],
    [-0.52, 0.52],
    [0.52, 0.52],
  ];
  for (const [ox, oz] of offsets) {
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.08, 0.65), darkMat);
    arm.position.set(ox * 0.5, 0.04, oz * 0.5);
    arm.rotation.y = Math.atan2(ox, oz);
    bodyPivot.add(arm);

    const rotor = new THREE.Group();
    rotor.position.set(ox, 0.12, oz);
    const b1 = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.025, 0.07), darkMat);
    const b2 = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.025, 0.46), darkMat);
    rotor.add(b1, b2);
    bodyPivot.add(rotor);
    rotors.push(rotor);
  }

  return { rootPivot, bodyPivot, rotors };
}

export function createMortarTeamModel(topTier: number, bottomTier: number): MortarTeamRig {
  const isMlrs = topTier >= 3;
  const isIncendiary = bottomTier >= 3;
  const rootPivot = new THREE.Group();

  const sandbagMat = mat(0xa8926d, 0.92, 0.04);
  const darkMat = mat(0x1f252c, 0.45, 0.68);
  const gunMetal = mat(0x374151, 0.42, 0.62);
  const oliveMat = mat(0x4b5d40, 0.68, 0.18);
  const orangeAccent = mat(0xea580c, 0.45, 0.3, { emissive: 0x9a3412, emissiveIntensity: 0.35 });

  // Sandbagged emplacement base ring only for manned mortar (not the M270 MLRS tank!)
  if (!isMlrs) {
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      if (Math.abs(Math.sin(a)) < 0.2 && Math.cos(a) < 0) continue; // small rear entry gap
      const bag = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.36, 0.42), sandbagMat));
      bag.position.set(Math.sin(a) * 1.65, 0.18, Math.cos(a) * 1.65);
      bag.rotation.y = a;
      rootPivot.add(bag);
    }
    const dirtPad = addShadow(new THREE.Mesh(new THREE.CylinderGeometry(1.58, 1.72, 0.12, 12), mat(0x524c42, 0.95, 0.05)), false, true);
    dirtPad.position.set(0, 0.06, 0);
    rootPivot.add(dirtPad);
  }

  // Rotating turret & crew pivot
  const turretPivot = new THREE.Group();
  rootPivot.add(turretPivot);

  const barrelPivot = new THREE.Group();
  let muzzleZ = 0.0;
  let muzzleY = 1.6;
  let flashColor = 0xffa726;
  let radar: THREE.Object3D | undefined;

  if (isMlrs) {
    // M270 MLRS Tracked Armored Rocket Artillery Tank (no crew persons, faithful to photo!)
    const camoGreen = mat(0x4f6142, 0.82, 0.14);
    const camoDark = mat(0x2d3829, 0.84, 0.12);
    const camoBlack = mat(0x1b201e, 0.86, 0.15);
    const trackRubber = mat(0x16191c, 0.95, 0.06);
    const wheelSteel = mat(0x4a5248, 0.45, 0.62);
    const hydroSteel = mat(0x94a3b8, 0.22, 0.88);
    const lampWarm = new THREE.MeshBasicMaterial({ color: 0xfef9c3 });
    const lampAmber = new THREE.MeshBasicMaterial({ color: 0xf59e0b });
    const plateMat = new THREE.MeshBasicMaterial({ color: 0xe2e8f0 });
    const blueBadgeMat = new THREE.MeshBasicMaterial({ color: 0x2563eb });
    const capOlive = mat(0x3f4e37, 0.72, 0.24);

    // Lower armored hull chassis
    const hull = addShadow(new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.42, 3.05), camoGreen));
    hull.position.set(0, 0.56, 0);
    turretPivot.add(hull);

    // Camo patches across hull sides
    const hullPatchL = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.36, 0.95), camoBlack);
    hullPatchL.position.set(0, 0.56, 0.55);
    const hullPatchR = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.32, 0.8), camoDark);
    hullPatchR.position.set(0, 0.54, -0.78);
    turretPivot.add(hullPatchL, hullPatchR);

    // Left & right tracks with 6 road wheels, drive sprocket, idler & mudflaps
    for (const side of [-1, 1]) {
      const tx = side * 0.92;
      const trackBelt = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.44, 3.12), trackRubber));
      trackBelt.position.set(tx, 0.28, 0);
      turretPivot.add(trackBelt);

      // Front mudflap & track skirt
      const skirt = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.14, 3.22), camoGreen));
      skirt.position.set(tx, 0.55, 0);
      const mudFlapF = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.2, 0.08), camoBlack));
      mudFlapF.position.set(tx, 0.46, 1.62);
      mudFlapF.rotation.x = -0.25;
      turretPivot.add(skirt, mudFlapF);

      // 6 twin road wheels per side
      for (let w = 0; w < 6; w++) {
        const wz = -1.05 + w * 0.42;
        const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.45, 10), wheelSteel);
        wheel.rotation.z = Math.PI / 2;
        wheel.position.set(tx, 0.22, wz);
        const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.48, 8), camoDark);
        hub.rotation.z = Math.PI / 2;
        hub.position.set(tx, 0.22, wz);
        turretPivot.add(wheel, hub);
      }
      // Front drive sprocket & rear idler wheel
      for (const ez of [1.44, -1.44]) {
        const sprock = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.44, 8), camoDark);
        sprock.rotation.z = Math.PI / 2;
        sprock.position.set(tx, 0.34, ez);
        turretPivot.add(sprock);
      }
    }

    // Forward Armored Cab (M270 flat-face cab with louvered windshield shutters)
    const cab = addShadow(new THREE.Mesh(new THREE.BoxGeometry(1.76, 1.06, 1.32), camoGreen));
    cab.position.set(0, 1.18, 0.86);
    const cabCamoPatch = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.88, 1.36), camoBlack);
    cabCamoPatch.position.set(-0.46, 1.14, 0.88);
    const cabRearBox = addShadow(new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.72, 0.65), camoDark));
    cabRearBox.position.set(0, 1.0, -0.05);
    turretPivot.add(cab, cabCamoPatch, cabRearBox);

    // 3 Angled Louvered Windshield Armor Shutters
    for (let s = -1; s <= 1; s++) {
      const shutter = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.42, 0.1), camoBlack));
      shutter.position.set(s * 0.52, 1.4, 1.54);
      shutter.rotation.x = -0.22;
      turretPivot.add(shutter);
      for (let slat = -1; slat <= 1; slat++) {
        const rib = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.04, 0.12), camoGreen);
        rib.position.set(s * 0.52, 1.4 + slat * 0.12, 1.56);
        rib.rotation.x = -0.22;
        turretPivot.add(rib);
      }
    }

    // Front recessed twin headlight pods + amber turn signals + bumper + stencil plate
    const bumper = addShadow(new THREE.Mesh(new THREE.BoxGeometry(1.94, 0.18, 0.24), camoBlack));
    bumper.position.set(0, 0.66, 1.62);
    const plate = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.09, 0.02), plateMat);
    plate.position.set(0, 0.9, 1.54);
    const badge = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.1, 0.02), blueBadgeMat);
    badge.position.set(-0.68, 0.62, 1.75);
    turretPivot.add(bumper, plate, badge);

    for (const side of [-1, 1]) {
      const pod = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.16, 0.14), camoBlack);
      pod.position.set(side * 0.62, 0.94, 1.56);
      const lamp = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.052, 0.05, 8), lampWarm);
      lamp.rotation.x = Math.PI / 2;
      lamp.position.set(side * 0.56, 0.94, 1.63);
      const amber = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.05, 8), lampAmber);
      amber.rotation.x = Math.PI / 2;
      amber.position.set(side * 0.69, 0.94, 1.63);
      turretPivot.add(pod, lamp, amber);
    }

    // Twin tall whip antennas on cab roof
    for (const side of [-1, 1]) {
      const ant = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.02, 1.35, 6), camoBlack);
      ant.position.set(side * 0.64, 2.32, 0.35);
      ant.rotation.z = side * -0.06;
      turretPivot.add(ant);
    }

    // Rear Turntable Pedestal + Hydraulic Elevation Rams
    const rearDeck = addShadow(new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.24, 1.55), camoDark));
    rearDeck.position.set(0, 0.84, -0.82);
    turretPivot.add(rearDeck);

    for (const side of [-1, 1]) {
      const ram = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.075, 1.15, 8), hydroSteel);
      ram.position.set(side * 0.62, 1.38, -0.68);
      ram.rotation.x = 0.48;
      turretPivot.add(ram);
    }

    // Massive Elevated Twin 6-Tube Rocket Pod Assembly (rear launcher tilted upward toward front/up)
    barrelPivot.position.set(0, 1.56, -0.95);
    barrelPivot.rotation.x = -0.44;
    turretPivot.add(barrelPivot);

    const podBox = addShadow(new THREE.Mesh(new THREE.BoxGeometry(1.94, 1.12, 1.98), topTier >= 5 ? camoBlack : camoGreen));
    podBox.position.set(0, 0.16, -0.14);
    const podCamo = new THREE.Mesh(new THREE.BoxGeometry(0.7, 1.14, 1.2), camoDark);
    podCamo.position.set(0.55, 0.16, -0.35);
    const podFrame = addShadow(new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.18, 2.04), camoBlack));
    podFrame.position.set(0, -0.36, -0.14);
    barrelPivot.add(podBox, podCamo, podFrame);

    // Overhead Twin Hoist Gantry Beams projecting forward above each rocket pod (matches photo!)
    for (const side of [-1, 1]) {
      const beam = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.14, 2.38), camoGreen));
      beam.position.set(side * 0.52, 0.78, 0.02);
      const beamCap = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.22, 0.18), camoBlack);
      beamCap.position.set(side * 0.52, 0.78, 1.18);
      barrelPivot.add(beam, beamCap);
    }

    // Twin 6-tube (2 pods x 3 cols x 2 rows) recessed circular launch caps on the pod face
    const capTrim = topTier >= 5 ? mat(0x38bdf8, 0.25, 0.6, { emissive: 0x0ea5e9, emissiveIntensity: 0.75 }) : mat(0x64748b, 0.4, 0.55);
    for (const podSide of [-1, 1]) {
      const podCenterX = podSide * 0.48;
      // Outer recessed frame border
      const trim = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.78, 0.06), camoBlack);
      trim.position.set(podCenterX, 0.18, 0.86);
      barrelPivot.add(trim);
      for (let c = 0; c < 3; c++) {
        for (let r = 0; r < 2; r++) {
          const dx = podCenterX + (c - 1) * 0.25;
          const dy = 0.18 + (r - 0.5) * 0.28;
          const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.1, 10), capOlive);
          tube.rotation.x = Math.PI / 2;
          tube.position.set(dx, dy, 0.89);
          const seal = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.072, 0.12, 10), capTrim);
          seal.rotation.x = Math.PI / 2;
          seal.position.set(dx, dy, 0.9);
          barrelPivot.add(tube, seal);
        }
      }
    }

    if (topTier >= 5) {
      const dish = new THREE.Group();
      dish.position.set(0, 1.88, 0.18);
      const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.42, 6), camoBlack);
      const bar = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.2, 0.1), mat(0x38bdf8, 0.2, 0.6, { emissive: 0x0ea5e9, emissiveIntensity: 0.95 }));
      bar.position.set(0, 0.26, 0);
      dish.add(mast, bar);
      turretPivot.add(dish);
      radar = dish;
    }

    muzzleZ = 1.08;
    muzzleY = 0.18;
    flashColor = topTier >= 5 ? 0x7dd3fc : 0xff9100;
  } else {
    // Base & Bottom Path: Heavy baseplate + bipod + angled Mortar Tube
    const plate = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.14, 0.95), darkMat));
    plate.position.set(0, 0.16, -0.22);
    turretPivot.add(plate);

    // Bipod struts
    for (const side of [-1, 1]) {
      const strut = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.07, 1.15, 0.07), gunMetal));
      strut.position.set(side * 0.32, 0.68, 0.42);
      strut.rotation.z = side * 0.28;
      strut.rotation.x = -0.18;
      turretPivot.add(strut);
    }

    barrelPivot.position.set(0, 0.28, -0.22);
    barrelPivot.rotation.x = -0.95; // Classic high-arc mortar elevation (~54°)
    turretPivot.add(barrelPivot);

    const tubeMat = isIncendiary ? mat(0x3b2c26, 0.48, 0.55) : gunMetal;
    const tube = addShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, 1.78, 10), tubeMat));
    tube.rotation.x = Math.PI / 2;
    tube.position.set(0, 0, 0.88);
    const collar = addShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.2, 10), isIncendiary ? orangeAccent : darkMat));
    collar.rotation.x = Math.PI / 2;
    collar.position.set(0, 0, 1.72);
    barrelPivot.add(tube, collar);

    if (bottomTier >= 5) {
      // Hellfire dual-tube siege battery upgrade
      const tube2 = tube.clone();
      tube2.position.x = 0.28;
      tube.position.x = -0.28;
      const collar2 = collar.clone();
      collar2.position.x = 0.28;
      collar.position.x = -0.28;
      const scopePost = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.38, 0.08), darkMat);
      scopePost.position.set(0, 0.34, 0.48);
      const flareLens = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.12, 0.16), mat(0xfef08a, 0.1, 0.4, { emissive: 0xfacc15, emissiveIntensity: 1.5 }));
      flareLens.position.set(0, 0.56, 0.48);
      barrelPivot.add(tube2, collar2, scopePost, flareLens);
    }

    muzzleZ = 1.88;
    muzzleY = 0;
    flashColor = isIncendiary ? 0xff6b00 : 0xfef08a;
  }

  const muzzlePoint = new THREE.Object3D();
  muzzlePoint.position.set(0, muzzleY, muzzleZ);
  barrelPivot.add(muzzlePoint);
  const muzzleFlash = makeMuzzleFlash(flashColor, isMlrs ? 0.5 : 0.42);
  muzzlePoint.add(muzzleFlash);

  // Two-man R6 crew ONLY for manned mortar — hidden empty stubs for unmanned M270 MLRS tank!
  const crewStyleBase = {
    skin: 0xf1c79a,
    torso: isIncendiary ? 0x4d3428 : 0x43573d,
    legs: 0x272f29,
    helmet: isIncendiary ? 0x7c2d12 : 0x3b4d36,
    vest: isIncendiary ? 0x9a3412 : 0x6c6048,
    visor: topTier >= 5 ? 0x38bdf8 : bottomTier >= 5 ? 0xfacc15 : undefined,
    visorEmissive: topTier >= 5 ? 0x0ea5e9 : bottomTier >= 5 ? 0xeab308 : undefined,
    weapon: 'none' as const,
    scale: 0.84,
  };

  const gunnerRig = createR6Rig(crewStyleBase);
  gunnerRig.rootPivot.position.set(-0.98, 0.08, -0.34);
  gunnerRig.rootPivot.rotation.y = 0.25;
  const loaderRig = createR6Rig({ ...crewStyleBase, backpack: 0x3c4338 });
  loaderRig.rootPivot.position.set(0.98, 0.08, -0.2);
  loaderRig.rootPivot.rotation.y = -0.52;

  if (isMlrs) {
    gunnerRig.rootPivot.visible = false;
    loaderRig.rootPivot.visible = false;
  }
  turretPivot.add(gunnerRig.rootPivot, loaderRig.rootPivot);

  // 3D Mortar Shell held by Loader during reload drop animation
  const shellMesh = new THREE.Group();
  shellMesh.position.set(0, -0.62, 0.22);
  const sBody = addShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.44, 8), isIncendiary ? orangeAccent : mat(0x556b2f, 0.55, 0.35)));
  const sTip = addShadow(new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.22, 8), mat(isIncendiary ? 0xfef08a : 0xd97706, 0.4, 0.4)));
  sTip.position.y = 0.32;
  shellMesh.add(sBody, sTip);
  shellMesh.visible = false;
  loaderRig.rightArmPivot.add(shellMesh);

  applyTowerCelOutlines(rootPivot, turretPivot);
  return { rootPivot, turretPivot, barrelPivot, gunnerRig, loaderRig, shellMesh, muzzlePoint, muzzleFlash, radar, isMlrs };
}

export function createAAGunnerModel(topTier: number, bottomTier: number): AAGunnerRig {
  const rig =
    topTier >= 3
      ? createCiwsModel(topTier)
      : bottomTier >= 3
      ? createSamModel(bottomTier)
      : createStingerSoldier(Math.max(topTier, bottomTier));
  applyTowerCelOutlines(rig.rootPivot, rig.turretPivot ?? rig.operatorRig.torsoPivot);
  return rig;
}

/** Levels 0-2: soldier with a shoulder-fired MANPADS. */
function createStingerSoldier(tier: number): AAGunnerRig {
  const rig = createR6Rig({
    skin: 0xf1c79a,
    torso: 0x4b5d44,
    legs: 0x35422f,
    helmet: 0x3d4a36,
    vest: tier >= 2 ? 0x3f4650 : 0x6d6146,
    backpack: tier >= 1 ? 0x2f3a2c : undefined,
    weapon: 'none',
    scale: 1.04,
  });
  const olive = sMat(0x55603f, 0.7, 0.25);
  const dark = sMat(0x1c2128, 0.5, 0.65);
  const w = rig.weaponPivot;
  const tube = (r1: number, r2: number, len: number, y: number, z: number, m: THREE.Material) => {
    const mesh = addShadow(new THREE.Mesh(sCyl(r1, r2, len, 10), m));
    mesh.rotation.x = Math.PI / 2;
    mesh.position.set(0, y, z);
    w.add(mesh);
  };
  tube(0.13, 0.13, 1.75, 0.3, 0.05, olive); // launch tube
  tube(0.16, 0.16, 0.14, 0.3, 0.95, dark); // front collar
  tube(0.09, 0.14, 0.12, 0.3, 1.07, sMat(0x38bdf8, 0.15, 0.3, 0x0369a1, 0.8)); // seeker window
  tube(0.14, 0.18, 0.24, 0.3, -0.92, dark); // rear blast bell
  part(w, 0.1, 0.26, 0.12, 0, 0.04, 0.02, dark, true, false); // grip stock
  part(w, 0.16, 0.14, 0.34, 0, 0.12, 0.34, sMat(0x6d6146, 0.6, 0.3), true, false); // battery coolant unit
  part(w, 0.06, 0.2, 0.16, 0.17, 0.44, 0.34, dark, false, false); // open sight
  part(w, 0.34, 0.16, 0.04, 0, 0.14, 0.62, dark, false, true); // IFF antenna
  rig.weaponKind = 'two_handed';
  rig.rightArmPivot.rotation.set(-Math.PI / 2 + 0.14, 0, -0.22);
  rig.leftArmPivot.rotation.set(-Math.PI / 2 + 0.24, 0, 0.62);
  rig.weaponPivot.rotation.set(Math.PI / 2 - 0.14, 0, 0.22);
  rig.muzzlePoint.position.set(0, 0.3, 1.15);
  applyTierGear(rig, tier, 0x4b5d44);
  const rootPivot = new THREE.Group();
  rootPivot.add(rig.rootPivot);
  return {
    rootPivot,
    operatorRig: rig,
    muzzlePoint: rig.muzzlePoint,
    muzzleFlash: rig.muzzleFlash,
    mode: 'flak',
  };
}

/** Pad, pedestal and rotating head shared by both automated turrets. No crew. */
function createTurretBase() {
  const dark = sMat(0x1f252c, 0.46, 0.65);
  const slate = sMat(0x475569, 0.52, 0.5);
  const rootPivot = new THREE.Group();
  const pad = addShadow(new THREE.Mesh(sCyl(1.18, 1.32, 0.2, 8), dark), false, true);
  pad.position.y = 0.1;
  const pedestal = addShadow(new THREE.Mesh(sCyl(0.46, 0.64, 0.85, 8), slate));
  pedestal.position.y = 0.6;
  const turretPivot = new THREE.Group();
  turretPivot.position.y = 1.05;
  part(turretPivot, 1.1, 0.24, 1.0, 0, 0.06, 0, dark, true, false);
  const weaponPivot = new THREE.Group();
  weaponPivot.position.set(0, 0.46, 0.04);
  turretPivot.add(weaponPivot);
  rootPivot.add(pad, pedestal, turretPivot);
  // Hidden stand-in: systems that expect a crew rig still get one
  const operatorRig = createR6Rig({ skin: 0xf1c79a, torso: 0x334155, legs: 0x1e293b, helmet: 0x1e293b, weapon: 'none', scale: 0.5 });
  operatorRig.rootPivot.visible = false;
  turretPivot.add(operatorRig.rootPivot);
  return { rootPivot, turretPivot, weaponPivot, operatorRig, dark, slate };
}

/** Path A: white radar dome over a spinning six-barrel rotary cannon. */
function createCiwsModel(tier: number): AAGunnerRig {
  const { rootPivot, turretPivot, weaponPivot, operatorRig, dark, slate } = createTurretBase();
  const white = sMat(0xe5e9ee, 0.4, 0.15);
  part(turretPivot, 0.22, 0.7, 0.6, -0.48, 0.42, 0, slate, true, false); // yoke arms
  part(turretPivot, 0.22, 0.7, 0.6, 0.48, 0.42, 0, slate, true, false);
  const drumH = addShadow(new THREE.Mesh(sCyl(0.4, 0.4, 0.75, 14), white));
  drumH.position.set(0, 1.18, -0.2);
  const dome = addShadow(new THREE.Mesh(new THREE.SphereGeometry(0.4, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), white));
  dome.position.set(0, 1.55, -0.2);
  turretPivot.add(drumH, dome);
  part(weaponPivot, 0.56, 0.44, 0.7, 0, 0, -0.08, slate, true, false); // receiver
  const spinner = new THREE.Group();
  spinner.position.set(0, 0, 0.3);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const barrel = addShadow(new THREE.Mesh(sCyl(0.042, 0.042, 1.25, 6), dark));
    barrel.rotation.x = Math.PI / 2;
    barrel.position.set(Math.cos(a) * 0.14, Math.sin(a) * 0.14, 0.62);
    spinner.add(barrel);
  }
  for (const z of [0.2, 1.15]) {
    const clamp = addShadow(new THREE.Mesh(sCyl(0.2, 0.2, 0.08, 12), slate));
    clamp.rotation.x = Math.PI / 2;
    clamp.position.z = z;
    spinner.add(clamp);
  }
  weaponPivot.add(spinner);
  if (tier >= 4) part(turretPivot, 0.4, 0.5, 0.5, 0.82, 0.24, -0.1, sMat(0x4d5a3c, 0.7, 0.2), true, false); // ammo drum
  if (tier >= 5) part(turretPivot, 0.62, 0.34, 0.1, 0, 2.08, -0.2, sMat(0x38bdf8, 0.2, 0.4, 0x0ea5e9, 1.2), false, true);
  const muzzlePoint = new THREE.Object3D();
  muzzlePoint.position.set(0, 0, 1.58);
  const muzzleFlash = makeMuzzleFlash(0xfde047, 0.4);
  muzzlePoint.add(muzzleFlash);
  weaponPivot.add(muzzlePoint);
  return { rootPivot, operatorRig, turretPivot, weaponPivot, muzzlePoint, muzzleFlash, spinner, mode: 'ciws' };
}

/** Path B: hydraulic quad (levels 3-4) or octo (level 5) SAM launcher. */
function createSamModel(tier: number): AAGunnerRig {
  const { rootPivot, turretPivot, weaponPivot, operatorRig, dark, slate } = createTurretBase();
  const chrome = sMat(0xaab4bf, 0.25, 0.85);
  const cols = tier >= 5 ? 4 : 2;
  const box = sMat(tier >= 4 ? 0x2f3b33 : 0x3f4f42, 0.6, 0.3);
  const red = sMat(0xef4444, 0.35, 0.35);
  for (let c = 0; c < cols; c++) {
    for (let r = 0; r < 2; r++) {
      const x = (c - (cols - 1) / 2) * 0.38;
      const y = r * 0.38;
      part(weaponPivot, 0.34, 0.34, 1.5, x, y, 0.1, box, true, false);
      const cone = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.24, 8), red);
      cone.rotation.x = Math.PI / 2;
      cone.position.set(x, y, 0.94);
      weaponPivot.add(cone);
    }
  }
  for (const side of [-0.34, 0.34]) {
    // Hydraulic elevation rams
    const ram = addShadow(new THREE.Mesh(sCyl(0.07, 0.07, 0.6, 8), slate));
    ram.position.set(side, 0.14, 0.34);
    ram.rotation.x = 0.55;
    const rod = addShadow(new THREE.Mesh(sCyl(0.04, 0.04, 0.5, 8), chrome));
    rod.position.set(side, 0.4, 0.5);
    rod.rotation.x = 0.55;
    turretPivot.add(ram, rod);
  }
  part(turretPivot, 0.1, 0.9, 0.1, -(cols * 0.19) - 0.16, 0.5, -0.3, dark, true, false);
  part(turretPivot, 0.34, 0.24, 0.1, -(cols * 0.19) - 0.16, 1.02, -0.3, sMat(0x38bdf8, 0.2, 0.4, 0x0ea5e9, 1.2), false, true);
  const muzzlePoint = new THREE.Object3D();
  muzzlePoint.position.set(0, 0.19, 1.15);
  const muzzleFlash = makeMuzzleFlash(0xff9100, 0.5);
  muzzlePoint.add(muzzleFlash);
  weaponPivot.add(muzzlePoint);
  return { rootPivot, operatorRig, turretPivot, weaponPivot, muzzlePoint, muzzleFlash, mode: 'sam_turret' };
}

export function createUnitModel(
  type: UnitType,
  opts?: { healerMode?: boolean; weaponOverride?: WeaponKind; withShield?: boolean; variantTag?: string }
): R6Rig {
  switch (type) {
    case 'pistoleero':
      return createR6Rig({
        skin: 0xf0c292,
        torso: 0x3b5b7a,
        legs: 0x2c3742,
        cap: 0x2b4159,
        vest: 0x595246,
        weapon: 'pistol',
        scale: 0.96,
      });
    case 'rifleman': {
      const rig = createR6Rig({
        skin: 0xeec090,
        torso: 0x4b6b43,
        legs: 0x354736,
        helmet: 0x3b5239,
        vest: 0x7a6a4d,
        backpack: 0x4a523c,
        weapon: 'rifle',
        scale: 1.0,
      });
      // Tan olive shoulder tabs + helmet band so Barracks rifleman reads clearly
      part(rig.torsoPivot, 0.24, 0.14, 0.56, -0.44, 0.5, 0, sMat(0x8c7b52, 0.72, 0.1), false, true);
      part(rig.torsoPivot, 0.24, 0.14, 0.56, 0.44, 0.5, 0, sMat(0x8c7b52, 0.72, 0.1), false, true);
      return rig;
    }
    case 'nvg':
      return createR6Rig({
        skin: 0xdcb48d,
        torso: 0x1e252e,
        legs: 0x14191f,
        helmet: 0x171d24,
        vest: 0x2f3a46,
        nvg: true,
        backpack: 0x1d242c,
        weapon: 'rifle',
        scale: 1.03,
      });
    case 'railtrooper':
      return createR6Rig({
        skin: 0xcfd8e3,
        torso: 0xdbe4ee,
        legs: 0x334155,
        helmet: 0xe2e8f0,
        vest: 0x1e293b,
        visor: 0x38bdf8,
        visorEmissive: 0x0ea5e9,
        backpack: 0x1e293b,
        weapon: 'railgun',
        scale: 1.22,
      });
    case 'quad_rocket':
      return createR6Rig({
        skin: 0xf1c79a,
        torso: 0x5a5f3b,
        legs: 0x3b4029,
        helmet: 0x454a2d,
        vest: 0x6b6040,
        backpack: 0x464a32,
        weapon: 'quad_rocket',
        scale: 1.12,
      });
    case 'shielder':
      return createR6Rig({
        skin: 0xf4caa0,
        torso: 0x2b4560,
        legs: 0x1f2d3d,
        helmet: 0x1e293b,
        visor: 0x93c5fd,
        vest: 0x3b4f66,
        ponytail: 0x5c3824,
        shield: true,
        weapon: 'pistol',
        scale: 1.06,
      });
    case 'flamethrower':
      return createR6Rig({
        skin: 0x9ea3a8,
        torso: 0x7c341d,
        legs: 0x382820,
        helmet: 0x4d3428,
        visor: 0xf59e0b,
        visorEmissive: 0xd97706,
        twinTanks: true,
        weapon: 'flamethrower',
        scale: 1.14,
      });
    case 'pmc_conscript': {
      const rig = createR6Rig({
        skin: 0xeec49a,
        torso: 0x64748b,
        legs: 0x334155,
        cap: 0x7f1d1d,
        vest: 0x272d35,
        weapon: opts?.weaponOverride ?? 'pistol',
        scale: 0.97,
      });
      part(rig.torsoPivot, 0.22, 0.16, 0.58, 0.45, 0.44, 0, sMat(0xb91c1c, 0.65, 0.1), false, true);
      return rig;
    }
    case 'pmc_rifleman': {
      const rig = createR6Rig({
        skin: 0xe6bc92,
        torso: 0x27303c,
        legs: 0x1b222c,
        helmet: 0x1e293b,
        vest: 0x64748b,
        visor: 0xf43f5e,
        visorEmissive: 0x9f1239,
        backpack: 0x334155,
        weapon: 'rifle',
        scale: 1.02,
      });
      // Crimson PMC brassard & chest stripe
      part(rig.torsoPivot, 1.04, 0.12, 0.58, 0, 0.14, 0, sMat(0xbe123c, 0.55, 0.15), false, true);
      return rig;
    }
    case 'pmc_elite': {
      const wpn: WeaponKind = opts?.weaponOverride ?? 'pistol';
      const rig = createR6Rig({
        skin: 0xdcb48d,
        torso: 0x111827,
        legs: 0x0f172a,
        helmet: 0x111827,
        vest: 0x475569,
        nvg: true,
        backpack: 0x1f2937,
        weapon: wpn,
        scale: 1.09,
      });
      if (wpn === 'pistol') {
        // Phantom Operative: suppressed USP + tactical combat knife on left hand
        const supp = new THREE.Mesh(sCyl(0.032, 0.032, 0.34, 8), sMat(0x111827, 0.45, 0.72));
        supp.rotation.x = Math.PI / 2;
        supp.position.set(0, 0.065, 0.62);
        rig.weaponPivot.add(supp);
        const knife = new THREE.Group();
        const blade = new THREE.Mesh(sBox(0.04, 0.42, 0.09), sMat(0xe2e8f0, 0.2, 0.88));
        blade.position.set(0, -0.26, 0.02);
        knife.add(blade);
        knife.position.set(0, -0.78, 0.18);
        knife.rotation.x = Math.PI * 0.42;
        rig.leftArmPivot.add(knife);
        rig.knifeMesh = knife;
      } else if (wpn === 'dmr') {
        // Eagle 1: custom suppressed M14
        const supp = new THREE.Mesh(sCyl(0.042, 0.042, 0.42, 8), sMat(0x18181b, 0.42, 0.74));
        supp.rotation.x = Math.PI / 2;
        supp.position.set(0, 0.08, 1.38);
        rig.weaponPivot.add(supp);
      }
      part(rig.torsoPivot, 0.34, 0.24, 0.66, -0.5, 0.48, 0, sMat(0xe11d48, 0.45, 0.3), false, true);
      part(rig.torsoPivot, 0.34, 0.24, 0.66, 0.5, 0.48, 0, sMat(0xe11d48, 0.45, 0.3), false, true);
      return rig;
    }
    case 'pmc_specialist':
    case 'pmc_elite_specialist': {
      const isElite = type === 'pmc_elite_specialist';
      const rig = createR6Rig({
        skin: 0xe4ba90,
        torso: isElite ? 0x141b24 : 0x2d3540,
        legs: isElite ? 0x0f141c : 0x1f2630,
        helmet: isElite ? 0x0f172a : 0x1e293b,
        vest: isElite ? 0xbe123c : 0x7f1d1d,
        nvg: isElite,
        visor: isElite ? undefined : 0xf43f5e,
        visorEmissive: isElite ? undefined : 0xbe123c,
        backpack: 0x1f2937,
        weapon: 'shotgun',
        scale: isElite ? 1.14 : 1.09,
      });
      // Primary mesh reference (shotgun)
      const shotgunMesh = rig.weaponPivot.children[0];
      rig.primaryWeaponMesh = shotgunMesh;
      // Secondary swappable Rocket Launcher attached inside weaponPivot
      const rpg = buildWeapon('rpg');
      rpg.group.visible = false;
      rig.weaponPivot.add(rpg.group);
      rig.altWeaponMesh = rpg.group;
      return rig;
    }
    case 'pmc_light_tank':
      return createPMCLightTankModel();
    case 'pmc_heavy_tank':
      return createPMCHeavyTankModel();
    case 'assassin_rifle': {
      const rig = createR6Rig({
        skin: 0x3f4752,
        torso: 0x111827,
        legs: 0x0b0f17,
        vest: 0x1e293b,
        visor: 0x22d3ee,
        visorEmissive: 0x0891b2,
        backpack: 0x0f172a,
        weapon: 'rifle',
        scale: 1.01,
      });
      applyAssassinHood(rig, 0x0f172a, 0x22d3ee);
      attachBarrelSuppressor(rig.weaponPivot, 0.92, 0.42, 0.052);
      applyCloakShimmer(rig, 0.5);
      return rig;
    }
    case 'assassin_sniper': {
      const rig = createR6Rig({
        skin: 0x3f4752,
        torso: 0x0f172a,
        legs: 0x090d14,
        vest: 0x1e293b,
        visor: 0xa78bfa,
        visorEmissive: 0x7c3aed,
        backpack: 0x0f172a,
        weapon: 'dmr',
        scale: 1.03,
      });
      applyAssassinHood(rig, 0x111827, 0xa78bfa);
      attachBarrelSuppressor(rig.weaponPivot, 1.18, 0.56, 0.058);
      applyCloakShimmer(rig, 0.46);
      return rig;
    }
    case 'assassin_blade': {
      const rig = createR6Rig({
        skin: 0x3f4752,
        torso: 0x0c1220,
        legs: 0x090d14,
        vest: 0x1f2937,
        visor: 0x38bdf8,
        visorEmissive: 0x0284c7,
        weapon: 'pistol',
        scale: 0.98,
      });
      applyAssassinHood(rig, 0x0b101b, 0x38bdf8);
      attachBarrelSuppressor(rig.weaponPivot, 0.54, 0.34, 0.044);
      // Attach tactical combat knife to left arm for close-range slashes (no reload)
      const knife = new THREE.Group();
      const grip = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.16, 0.08), mat(0x1f2937, 0.65, 0.3));
      const guard = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.05, 0.09), mat(0x475569, 0.35, 0.7));
      guard.position.set(0, -0.09, 0);
      const blade = new THREE.Mesh(
        new THREE.BoxGeometry(0.05, 0.52, 0.11),
        mat(0xe2e8f0, 0.18, 0.88, { emissive: 0x38bdf8, emissiveIntensity: 0.55 })
      );
      blade.position.set(0, -0.36, 0.02);
      knife.add(grip, guard, blade);
      knife.position.set(0, -0.82, 0.18);
      knife.rotation.x = Math.PI * 0.45;
      rig.leftArmPivot.add(knife);
      rig.knifeMesh = knife;
      applyCloakShimmer(rig, 0.48);
      return rig;
    }
    case 'prisoner':
      return createR6Rig({
        skin: 0xeec49a,
        torso: 0xd97706,
        legs: 0x9a3412,
        vest: 0x7c2d12,
        weapon: 'pistol',
        scale: 0.96,
      });
    case 'trained_killer':
      return createR6Rig({
        skin: 0xdab490,
        torso: 0x1e293b,
        legs: 0x0f172a,
        helmet: 0x0f172a,
        visor: 0xef4444,
        visorEmissive: 0xdc2626,
        vest: 0x334155,
        weapon: opts?.weaponOverride ?? 'smg_mp7',
        scale: 1.06,
      });
    case 'police_officer': {
      const rig = createR6Rig({
        skin: 0xebc29a,
        torso: 0x1e40af,
        legs: 0x0f172a,
        cap: 0x1e3a8a,
        vest: 0x111827,
        weapon: 'pistol',
        scale: 0.98,
      });
      // Gold badge & blue police shoulder stripe
      part(rig.torsoPivot, 0.14, 0.16, 0.06, -0.26, 0.34, 0.44, sMat(0xd99b26, 0.35, 0.65), false, true);
      part(rig.torsoPivot, 0.98, 0.1, 0.56, 0, -0.02, 0, sMat(0x60a5fa, 0.5, 0.15), false, true);
      return rig;
    }
    case 'riot_shielder': {
      const rig = createR6Rig({
        skin: 0xdcb48d,
        torso: 0x1e293b,
        legs: 0x0f172a,
        helmet: 0x0f172a,
        visor: 0x38bdf8,
        visorEmissive: 0x0284c7,
        vest: 0x334155,
        weapon: 'pistol',
        scale: 1.05,
      });
      rig.hasShield = true;
      rig.leftArmPivot.rotation.set(-0.68, 0, 0.34);
      const shield = addShadow(
        new THREE.Mesh(
          new THREE.BoxGeometry(0.95, 1.45, 0.14),
          new THREE.MeshStandardMaterial({
            color: 0x1e293b,
            emissive: 0x0284c7,
            emissiveIntensity: 0.22,
            roughness: 0.28,
            metalness: 0.55,
          })
        )
      );
      shield.position.set(-0.35, -0.18, 0.48);
      rig.torsoPivot.add(shield);
      rig.leftShield = shield;
      return rig;
    }
    case 'swat_operative': {
      const rig = createR6Rig({
        skin: 0xdcb48d,
        torso: 0x0f172a,
        legs: 0x020617,
        helmet: 0x111827,
        visor: 0x22d3ee,
        visorEmissive: 0x06b6d4,
        vest: 0x1e293b,
        nvg: true,
        backpack: 0x0f172a,
        weapon: opts?.weaponOverride ?? 'smg_mp5sd',
        scale: 1.08,
      });
      // White SWAT chest stencil bar + blue arm stripe
      part(rig.torsoPivot, 0.72, 0.16, 0.06, 0, 0.28, 0.45, sMat(0xe2e8f0, 0.55, 0.1), false, true);
      part(rig.torsoPivot, 0.26, 0.14, 0.6, -0.48, 0.44, 0, sMat(0x2563eb, 0.5, 0.15), false, true);
      part(rig.torsoPivot, 0.26, 0.14, 0.6, 0.48, 0.44, 0, sMat(0x2563eb, 0.5, 0.15), false, true);
      return rig;
    }
    case 'military_trooper': {
      const rig = createR6Rig({
        skin: 0xdcb48d,
        torso: 0x455635,
        legs: 0x2f3b24,
        helmet: 0x3a482c,
        visor: 0xfacc15,
        visorEmissive: 0xd97706,
        vest: 0x6b6040,
        nvg: true,
        backpack: 0x3f4730,
        weapon: 'lmg',
        scale: 1.15,
      });
      part(rig.torsoPivot, 0.34, 0.22, 0.66, -0.5, 0.48, 0, sMat(0xd99b26, 0.45, 0.3), false, true);
      part(rig.torsoPivot, 0.34, 0.22, 0.66, 0.5, 0.48, 0, sMat(0xd99b26, 0.45, 0.3), false, true);
      return rig;
    }
    case 'medic_responder': {
      const rig = createR6Rig({
        skin: 0xecc4a0,
        torso: 0xf8fafc,
        legs: 0x334155,
        helmet: 0xf8fafc,
        visor: 0x2dd4bf,
        visorEmissive: 0x14b8a6,
        vest: 0x0d9488,
        backpack: 0xef4444,
        weapon: 'pistol',
        scale: 1.0,
      });
      // Replace visible weapon mesh with a distinct white/red-cross medical bag
      // while keeping muzzlePoint and muzzleFlash intact for healing beams
      for (const child of rig.weaponPivot.children) {
        if (child !== rig.muzzlePoint && child !== rig.muzzleFlash) {
          child.visible = false;
        }
      }
      const medicBag = createMedicBagGroup();
      rig.weaponPivot.add(medicBag);
      rig.weaponKind = 'pistol';
      // Red cross badge on chest + helmet
      part(rig.torsoPivot, 0.34, 0.1, 0.08, 0, 0.24, 0.45, sMat(0xdc2626, 0.5, 0.05), false, false);
      part(rig.torsoPivot, 0.1, 0.34, 0.08, 0, 0.24, 0.45, sMat(0xdc2626, 0.5, 0.05), false, false);
      part(rig.headPivot, 0.26, 0.09, 0.07, 0, 0.46, 0.48, sMat(0xdc2626, 0.5, 0.05), false, true);
      part(rig.headPivot, 0.09, 0.26, 0.07, 0, 0.46, 0.48, sMat(0xdc2626, 0.5, 0.05), false, true);
      return rig;
    }
    case 'police_car':
      return createPoliceCarModel();
    case 'ambulance':
      return createAmbulanceModel();
    case 'response_boat':
      return createResponseBoatModel(!!opts?.healerMode);
    case 'scrap_buggy':
      return createScrapBuggyModel();
    case 'scrap_truck':
      return createScrapTruckModel();
    case 'scrap_guntruck':
      return createScrapGuntruckModel();
    case 'scrap_warrig':
      return createScrapWarRigModel();
    case 'strike_trooper': {
      const rig = createR6Rig({
        skin: 0xdcb48d,
        torso: 0x26384a,
        legs: 0x182430,
        helmet: 0x1f2f3d,
        visor: 0x60a5fa,
        visorEmissive: 0x2563eb,
        vest: 0x3b5369,
        nvg: true,
        backpack: 0x2c3f50,
        weapon: opts?.weaponOverride ?? 'rifle',
        shield: !!opts?.withShield,
        scale: opts?.weaponOverride === 'rpg' ? 1.12 : 1.06,
      });
      if (opts?.withShield) {
        rig.hasShield = true;
        const shield = addShadow(
          new THREE.Mesh(
            new THREE.BoxGeometry(0.92, 1.4, 0.14),
            new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.3, metalness: 0.58 })
          )
        );
        shield.position.set(-0.34, -0.18, 0.46);
        rig.torsoPivot.add(shield);
        rig.leftShield = shield;
      }
      part(rig.torsoPivot, 0.24, 0.14, 0.6, -0.46, 0.46, 0, sMat(0x38bdf8, 0.42, 0.25), false, true);
      part(rig.torsoPivot, 0.24, 0.14, 0.6, 0.46, 0.46, 0, sMat(0x38bdf8, 0.42, 0.25), false, true);
      return rig;
    }
    case 'strike_turret_truck':
      return createStrikeTurretTruckModel();
    case 'strike_mech': {
      const rig = createR6Rig({
        skin: 0x334155,
        torso: 0x1e293b,
        legs: 0x0f172a,
        helmet: 0x334155,
        vest: 0x0f172a,
        visor: 0x38bdf8,
        visorEmissive: 0x0ea5e9,
        backpack: 0x334155,
        weapon: 'heavy_cannon',
        scale: 1.55,
      });
      return rig;
    }
    case 'gangster': {
      const rig = createR6Rig({
        skin: 0xdfb186,
        torso: 0x262930,
        legs: 0x1e293b,
        cap: 0x18181b,
        vest: 0x3f3f46,
        weapon: opts?.weaponOverride ?? 'smg_mp5sd',
        scale: 0.98,
      });
      // Gold chain trim for distinct street-syndicate silhouette
      part(rig.torsoPivot, 0.32, 0.07, 0.06, 0, 0.42, 0.32, sMat(0xf59e0b, 0.28, 0.78), false, true);
      return rig;
    }
    case 'rusher': {
      const rightSmg: WeaponKind = opts?.weaponOverride ?? 'smg_vector';
      const rig = createR6Rig({
        skin: 0xe6b990,
        torso: 0xea580c,
        legs: 0xc2410c,
        cap: 0x27272a,
        vest: 0x18181b,
        weapon: rightSmg,
        scale: 1.0,
      });
      // Prisoner jumpsuit dark horizontal stripes
      part(rig.torsoPivot, 0.88, 0.1, 0.56, 0, 0.24, 0, sMat(0x1e293b, 0.8, 0.05), false, true);
      // Authentic multi-part secondary SMG in left hand (MP7A1 PDW paired with KRISS Vector!)
      const leftSmg = buildWeapon('smg_mp7');
      leftSmg.group.position.set(0, -0.56, 0.22);
      leftSmg.group.rotation.set(Math.PI / 2 - 0.1, 0, 0);
      rig.leftArmPivot.add(leftSmg.group);
      rig.leftArmPivot.rotation.set(-Math.PI / 2 + 0.16, 0, 0);
      return rig;
    }
    case 'cheytac_ranger': {
      const rig = createR6Rig({
        skin: 0xe8bc91,
        torso: 0x4d5d40,
        legs: 0x35402b,
        helmet: 0x3b4830,
        vest: 0x6b6043,
        backpack: 0x4a523c,
        weapon: 'sniper',
        scale: 1.04,
      });
      // Long CheyTac M200 intervention barrel + heavy scope + bipod
      part(rig.weaponPivot, 0.12, 0.12, 1.35, 0, 0.08, 0.92, sMat(0x3f4742, 0.45, 0.6), true, false);
      part(rig.weaponPivot, 0.14, 0.14, 0.48, 0, 0.24, 0.32, sMat(0x18181b, 0.35, 0.7), false, true);
      return rig;
    }
    case 'barrett_ranger': {
      const rig = createR6Rig({
        skin: 0xdcb48d,
        torso: 0x374151,
        legs: 0x1f2937,
        helmet: 0x1e293b,
        visor: 0x38bdf8,
        visorEmissive: 0x0ea5e9,
        nvg: true,
        vest: 0x475569,
        backpack: 0x334155,
        weapon: 'sniper',
        scale: 1.08,
      });
      // Chunky Barrett M82 receiver + arrowhead muzzle brake
      part(rig.weaponPivot, 0.18, 0.2, 1.48, 0, 0.08, 0.96, sMat(0x1e293b, 0.42, 0.72), true, false);
      part(rig.weaponPivot, 0.28, 0.16, 0.22, 0, 0.08, 1.66, sMat(0x475569, 0.4, 0.72), true, true);
      part(rig.weaponPivot, 0.16, 0.16, 0.56, 0, 0.26, 0.38, sMat(0x0f172a, 0.3, 0.78), false, true);
      return rig;
    }
    case 'apc':
      return createBarracksAPCModel(false);
    case 'improved_apc':
      return createBarracksAPCModel(true);
    case 'jet_trooper':
    case 'laser_jet_trooper': {
      const isLaser = type === 'laser_jet_trooper';
      const rig = createR6Rig({
        skin: 0xdcb48d,
        torso: isLaser ? 0x1e3a5f : 0x334155,
        legs: isLaser ? 0x0f172a : 0x1e293b,
        helmet: isLaser ? 0x0c4a6e : 0x475569,
        visor: isLaser ? 0x22d3ee : 0x38bdf8,
        visorEmissive: isLaser ? 0x06b6d4 : 0x0284c7,
        vest: isLaser ? 0x0ea5e9 : 0x64748b,
        backpack: isLaser ? 0x0f172a : 0x334155,
        weapon: 'rifle',
        scale: isLaser ? 1.08 : 1.04,
      });
      // Twin jetpack nacelles + glowing downward thruster cones
      const thrusterMat = sMat(isLaser ? 0x67e8f9 : 0xfbbf24, 0.12, 0.2, isLaser ? 0x06b6d4 : 0xf97316, 2.2);
      for (const sx of [-0.28, 0.28]) {
        part(rig.torsoPivot, 0.26, 0.72, 0.34, sx, 0.18, -0.44, sMat(0x1e293b, 0.45, 0.65), true, false);
        const cone = new THREE.Mesh(sCyl(0.09, 0.16, 0.42, 6), thrusterMat);
        cone.position.set(sx, -0.34, -0.44);
        rig.torsoPivot.add(cone);
      }
      if (isLaser) {
        // Glowing cyan laser emitter barrel
        part(rig.weaponPivot, 0.14, 0.16, 0.96, 0, 0.08, 0.62, sMat(0x0f172a, 0.35, 0.72), true, false);
        part(rig.weaponPivot, 0.08, 0.08, 0.84, 0, 0.12, 0.68, thrusterMat, false, true);
        (rig.muzzleFlash.material as THREE.MeshBasicMaterial).color.setHex(0x22d3ee);
      }
      return rig;
    }
    case 'juggernaut': {
      const rig = createR6Rig({
        skin: 0x334155,
        torso: 0x374151,
        legs: 0x1f2937,
        helmet: 0x1e293b,
        visor: 0xf59e0b,
        visorEmissive: 0xd97706,
        vest: 0x4b5563,
        backpack: 0x1f2937,
        weapon: 'lmg',
        scale: 1.28,
      });
      // Heavy EOD pauldrons + chest collar + rotary minigun barrel cluster + drum
      part(rig.torsoPivot, 0.38, 0.36, 0.74, -0.58, 0.46, 0, sMat(0x4b5563, 0.48, 0.58), true, false);
      part(rig.torsoPivot, 0.38, 0.36, 0.74, 0.58, 0.46, 0, sMat(0x4b5563, 0.48, 0.58), true, false);
      part(rig.torsoPivot, 1.02, 0.24, 0.72, 0, 0.54, 0, sMat(0x1f2937, 0.45, 0.65), true, true);
      part(rig.weaponPivot, 0.36, 0.32, 0.42, 0, -0.14, 0.32, sMat(0xd97706, 0.52, 0.4), true, true);
      part(rig.weaponPivot, 0.26, 0.26, 1.18, 0, 0.04, 0.76, sMat(0x18181b, 0.38, 0.76), true, false);
      return rig;
    }
    case 'javelin': {
      const rig = createR6Rig({
        skin: 0xe2b68c,
        torso: 0x4a5d3b,
        legs: 0x334029,
        helmet: 0x38462c,
        visor: 0xef4444,
        visorEmissive: 0xdc2626,
        vest: 0x6b6040,
        backpack: 0x3f4730,
        weapon: 'quad_rocket',
        scale: 1.15,
      });
      // Thick shoulder-mounted Javelin tube + front/rear green foam endcaps + CLU optic
      part(rig.weaponPivot, 0.3, 0.3, 1.56, 0.08, 0.14, 0.42, sMat(0x4b5e3e, 0.68, 0.25), true, false);
      part(rig.weaponPivot, 0.36, 0.36, 0.24, 0.08, 0.14, 1.14, sMat(0x1f2937, 0.72, 0.2), true, true);
      part(rig.weaponPivot, 0.36, 0.36, 0.24, 0.08, 0.14, -0.28, sMat(0x1f2937, 0.72, 0.2), true, true);
      part(rig.weaponPivot, 0.22, 0.26, 0.32, -0.18, 0.14, 0.56, sMat(0x334155, 0.45, 0.55), true, true);
      (rig.muzzleFlash.material as THREE.MeshBasicMaterial).color.setHex(0xf97316);
      return rig;
    }
    case 'assault_droid': {
      // Lv. 1 Droid — Crimson metallic chassis with glowing pink/red visor grille & integrated right forearm Hand-Cannon (recoil slide)
      const rig = createR6Rig({
        skin: 0x991b30,
        torso: 0xa61e34,
        legs: 0x7a1226,
        helmet: 0x8f182c,
        visor: 0xffe4ec,
        visorEmissive: 0xf43f5e,
        vest: 0x6b1120,
        backpack: 0x4c0d18,
        weapon: 'none',
        scale: 1.06,
      });
      const pinkGlow = sMat(0xffd6e4, 0.14, 0.25, 0xf43f5e, 2.2);
      const redArmor = sMat(0xb82840, 0.35, 0.72);
      const darkMetal = sMat(0x2a1820, 0.36, 0.82);
      // Helmet side ear pods & glowing horizontal visor grille bars
      for (const sx of [-0.34, 0.34]) {
        part(rig.headPivot, 0.1, 0.18, 0.22, sx, 0.32, 0, redArmor, true, false);
      }
      for (const vy of [0.25, 0.35]) {
        part(rig.headPivot, 0.52, 0.03, 0.05, 0, vy, 0.34, darkMetal, false, false);
      }
      // Glowing chest core & armored chest ribs
      part(rig.torsoPivot, 0.24, 0.3, 0.12, 0, 0.08, 0.3, pinkGlow, false, false);
      for (const sx of [-0.28, 0.28]) {
        part(rig.torsoPivot, 0.12, 0.62, 0.12, sx, 0.04, 0.28, redArmor, false, false);
      }
      // Left forearm stacked armor ribs
      for (let ry = 0; ry < 4; ry++) {
        part(rig.leftArmPivot, 0.42, 0.09, 0.42, 0, -0.24 - ry * 0.16, 0, redArmor, true, false);
      }
      // Right forearm integrated Hand-Cannon with sliding recoil sleeve (extends along -Y so -PI/2 aim points straight +Z)
      const cannonBase = new THREE.Group();
      cannonBase.position.set(0.02, -0.34, 0.02);
      rig.rightArmPivot.add(cannonBase);
      part(cannonBase, 0.5, 0.34, 0.48, 0, 0.06, 0, redArmor, true, false);
      const recoilSleeve = new THREE.Group();
      recoilSleeve.position.set(0, -0.26, 0);
      part(recoilSleeve, 0.54, 0.5, 0.52, 0, 0, 0, redArmor, true, false);
      part(recoilSleeve, 0.42, 0.08, 0.42, 0, -0.26, 0, darkMetal, false, false);
      // 4 energy emitter studs around glowing muzzle face
      part(recoilSleeve, 0.22, 0.06, 0.22, 0, -0.29, 0, pinkGlow, false, false);
      for (const [ox, oz] of [[-0.16, -0.16], [0.16, -0.16], [-0.16, 0.16], [0.16, 0.16]]) {
        part(recoilSleeve, 0.08, 0.08, 0.08, ox, -0.28, oz, pinkGlow, false, false);
      }
      cannonBase.add(recoilSleeve);
      // Reparent muzzlePoint & flash to hand-cannon tip (pointing along -Y)
      rig.muzzlePoint.position.set(0, -0.38, 0);
      recoilSleeve.add(rig.muzzlePoint);
      (rig.muzzleFlash.material as THREE.MeshBasicMaterial).color.setHex(0xff5c8a);
      rig.muzzleFlash.scale.setScalar(1.1);
      rig.recoilSleeve = recoilSleeve;
      rig.armWeaponMode = 'single_arm';
      rig.rightArmPivot.rotation.set(-0.38, 0, -0.04);
      rig.leftArmPivot.rotation.set(0.08, 0, 0.08);
      applyArticulatedRigCelOutlines(rig.rootPivot, [
        rig.torsoPivot,
        rig.headPivot,
        rig.leftArmPivot,
        rig.rightArmPivot,
        rig.leftLegPivot,
        rig.rightLegPivot,
        recoilSleeve,
      ]);
      return rig;
    }
    case 'rocket_bot': {
      // Lv. 2 Rocket Bot — Gunmetal + burnt-orange chassis with integrated 4-tube Rocket Arm pod & rear exhaust
      const rig = createR6Rig({
        skin: 0x525b66,
        torso: 0xb45309,
        legs: 0x4b5563,
        helmet: 0x374151,
        visor: 0xfef08a,
        visorEmissive: 0xf97316,
        vest: 0x9a3412,
        backpack: 0x1f2937,
        weapon: 'none',
        scale: 1.18,
      });
      const orangeGlow = sMat(0xfde047, 0.14, 0.25, 0xf97316, 2.3);
      const gunmetal = sMat(0x475569, 0.36, 0.78);
      const tanRim = sMat(0xc2a878, 0.42, 0.55);
      const darkTube = sMat(0x0f172a, 0.55, 0.45);
      // Vertical glowing amber chest reactor slit
      part(rig.torsoPivot, 0.22, 0.42, 0.12, 0, 0.02, 0.3, orangeGlow, false, false);
      // Ribbed gunmetal left forearm armor
      for (let ry = 0; ry < 4; ry++) {
        part(rig.leftArmPivot, 0.44, 0.1, 0.44, 0, -0.24 - ry * 0.16, 0, gunmetal, true, false);
      }
      // Integrated 4-tube Rocket Arm pod on right forearm (extends along -Y; forward when arm raised -PI/2)
      const pod = new THREE.Group();
      pod.position.set(0.06, -0.52, 0.02);
      part(pod, 0.68, 0.64, 0.68, 0, 0, 0, gunmetal, true, false);
      // Tan/gold front frame rim
      part(pod, 0.74, 0.1, 0.74, 0, -0.32, 0, tanRim, true, false);
      // Rear exhaust vent collar on back end (+Y) of rocket arm
      part(pod, 0.52, 0.16, 0.52, 0, 0.36, 0, darkTube, true, false);
      part(pod, 0.34, 0.08, 0.34, 0, 0.43, 0, orangeGlow, false, false);
      // 2x2 dark recessed launch tubes facing -Y (forward when arm aimed)
      for (const tx of [-0.15, 0.15]) {
        for (const tz of [-0.15, 0.15]) {
          const tube = new THREE.Mesh(sCyl(0.11, 0.11, 0.12, 8), darkTube);
          tube.position.set(tx, -0.34, tz);
          pod.add(tube);
        }
      }
      rig.rightArmPivot.add(pod);
      rig.muzzlePoint.position.set(0, -0.46, 0);
      pod.add(rig.muzzlePoint);
      (rig.muzzleFlash.material as THREE.MeshBasicMaterial).color.setHex(0xf97316);
      rig.muzzleFlash.scale.setScalar(1.25);
      rig.armWeaponMode = 'single_arm';
      rig.rightArmPivot.rotation.set(-0.38, 0, -0.04);
      rig.leftArmPivot.rotation.set(0.08, 0, 0.08);
      applyArticulatedRigCelOutlines(rig.rootPivot, [
        rig.torsoPivot,
        rig.headPivot,
        rig.leftArmPivot,
        rig.rightArmPivot,
        rig.leftLegPivot,
        rig.rightLegPivot,
      ]);
      return rig;
    }
    case 'railshot_commando': {
      // Lv. 3 Railshot Commando — Silver-white stealth chassis, cyan halo arc, Hidden visor & HANDHELD weaponKit Railgun
      const rig = createR6Rig({
        skin: 0xcbd5e1,
        torso: 0x94a3b8,
        legs: 0x475569,
        helmet: 0xe2e8f0,
        visor: 0xf0f9ff,
        visorEmissive: 0x38bdf8,
        vest: 0x64748b,
        backpack: 0x334155,
        weapon: 'railgun',
        scale: 1.16,
      });
      const cyanGlow = sMat(0xe0f2fe, 0.14, 0.25, 0x22d3ee, 2.4);
      // Thin glowing cyan sensor halo arc floating cleanly above the helmet
      const halo = new THREE.Mesh(sTorus(0.3, 0.024, 6, 16), cyanGlow);
      halo.position.set(0, 0.7, -0.02);
      halo.rotation.x = Math.PI / 2 - 0.12;
      rig.headPivot.add(halo);
      // Glowing cyan chest sensor nodes
      for (const sx of [-0.18, 0.18]) {
        part(rig.torsoPivot, 0.1, 0.1, 0.08, sx, 0.22, 0.29, cyanGlow, false, false);
      }
      (rig.muzzleFlash.material as THREE.MeshBasicMaterial).color.setHex(0x38bdf8);
      rig.muzzleFlash.scale.setScalar(1.3);
      applyArticulatedRigCelOutlines(rig.rootPivot, [
        rig.torsoPivot,
        rig.headPivot,
        rig.leftArmPivot,
        rig.rightArmPivot,
        rig.leftLegPivot,
        rig.rightLegPivot,
        rig.weaponPivot,
      ]);
      return rig;
    }
    case 'chainwalker': {
      // Lv. 4 Chainwalker — Heavy wide-shouldered gunmetal walker with twin rotary Hand-Cannons mounted on BOTH arms
      const rig = createR6Rig({
        skin: 0x272c34,
        torso: 0x2f353e,
        legs: 0x1e2229,
        helmet: 0x374151,
        visor: 0xf8fafc,
        visorEmissive: 0x94a3b8,
        vest: 0x3f4752,
        backpack: 0x14171c,
        weapon: 'none',
        scale: 1.48,
      });
      const darkSteel = sMat(0x1b1f26, 0.32, 0.85);
      const gunmetal = sMat(0x475569, 0.35, 0.78);
      const brass = sMat(0xb49642, 0.38, 0.72);
      const coreGlow = sMat(0xf8fafc, 0.14, 0.25, 0xcbd5e1, 2.2);
      // Heavy stepped shoulder cowls framing recessed head
      for (const sx of [-0.56, 0.56]) {
        part(rig.torsoPivot, 0.44, 0.56, 0.68, sx, 0.24, 0, gunmetal, true, false);
      }
      // Glowing vertical white chest core slit
      part(rig.torsoPivot, 0.14, 0.52, 0.12, 0, 0.04, 0.29, coreGlow, false, false);
      // Twin stacked rotary Hand-Cannons on BOTH arms (pointing -Y; straight +Z when raised)
      const armSpinners: THREE.Object3D[] = [];
      const mountRotaryArm = (armPivot: THREE.Group, isRight: boolean) => {
        const gunGroup = new THREE.Group();
        gunGroup.position.set(isRight ? 0.08 : -0.08, -0.52, 0);
        // Upper + lower housing block
        part(gunGroup, 0.42, 0.48, 0.54, 0, 0.12, 0, gunmetal, true, false);
        // Hanging brass ammo drum & belt beneath gun housing
        const drum = new THREE.Mesh(sCyl(0.18, 0.18, 0.24, 8), brass);
        drum.rotation.z = Math.PI / 2;
        drum.position.set(0, -0.02, -0.34);
        gunGroup.add(drum);
        // Two stacked rotating 3-barrel clusters
        for (const bz of [-0.12, 0.12]) {
          const spinner = new THREE.Group();
          spinner.position.set(0, -0.28, bz);
          for (let b = 0; b < 3; b++) {
            const ang = (b * Math.PI * 2) / 3;
            const brl = new THREE.Mesh(sCyl(0.045, 0.045, 0.66, 6), darkSteel);
            brl.position.set(Math.cos(ang) * 0.075, -0.18, Math.sin(ang) * 0.075);
            spinner.add(brl);
          }
          gunGroup.add(spinner);
          armSpinners.push(spinner);
        }
        armPivot.add(gunGroup);
        return gunGroup;
      };
      const rightGun = mountRotaryArm(rig.rightArmPivot, true);
      const leftGun = mountRotaryArm(rig.leftArmPivot, false);
      rig.muzzlePoint.position.set(0, -0.82, 0);
      rightGun.add(rig.muzzlePoint);
      (rig.muzzleFlash.material as THREE.MeshBasicMaterial).color.setHex(0xfde047);
      const leftMuzzlePoint = new THREE.Object3D();
      leftMuzzlePoint.position.set(0, -0.82, 0);
      const leftMuzzleFlash = makeMuzzleFlash(0xfde047, 0.34);
      leftMuzzlePoint.add(leftMuzzleFlash);
      leftGun.add(leftMuzzlePoint);
      rig.leftMuzzlePoint = leftMuzzlePoint;
      rig.leftMuzzleFlash = leftMuzzleFlash;
      rig.armSpinners = armSpinners;
      rig.armWeaponMode = 'dual_arm';
      rig.rightArmPivot.rotation.set(-0.45, 0, -0.06);
      rig.leftArmPivot.rotation.set(-0.45, 0, 0.06);
      applyArticulatedRigCelOutlines(
        rig.rootPivot,
        [
          rig.torsoPivot,
          rig.headPivot,
          rig.leftArmPivot,
          rig.rightArmPivot,
          rig.leftLegPivot,
          rig.rightLegPivot,
        ],
        armSpinners
      );
      return rig;
    }
    case 'destroyer_x': {
      // Lv. 5 Destroyer X — Massive armored slate-violet mech with horned crest, dual heavy Hand-Cannons + arm/shoulder Rocket Pods
      const rig = createR6Rig({
        skin: 0x2e2942,
        torso: 0x28303d,
        legs: 0x1d232e,
        helmet: 0x3b2f5c,
        visor: 0xe9d5ff,
        visorEmissive: 0xa855f7,
        vest: 0x374151,
        backpack: 0x121622,
        weapon: 'none',
        scale: 1.75,
      });
      const cyanCore = sMat(0xe0f2fe, 0.12, 0.25, 0x38bdf8, 2.5);
      const violetGlow = sMat(0xe9d5ff, 0.12, 0.25, 0xa855f7, 2.5);
      const armorMat = sMat(0x3b4454, 0.32, 0.84);
      const darkSteel = sMat(0x161b26, 0.3, 0.88);
      const darkTube = sMat(0x090c12, 0.6, 0.4);
      // Twin horned helmet crests
      for (const sx of [-0.26, 0.26]) {
        const horn = new THREE.Mesh(sCyl(0.02, 0.08, 0.56, 6), violetGlow);
        horn.position.set(sx, 0.68, -0.04);
        horn.rotation.z = sx > 0 ? -0.18 : 0.18;
        rig.headPivot.add(horn);
      }
      // Heavy dorsal shoulder cannon tube on left shoulder
      const dorsal = new THREE.Mesh(sCyl(0.14, 0.16, 0.86, 8), armorMat);
      dorsal.rotation.x = Math.PI / 2;
      dorsal.position.set(-0.46, 0.58, 0.18);
      const dorsalTip = new THREE.Mesh(sCyl(0.1, 0.1, 0.08, 8), cyanCore);
      dorsalTip.rotation.x = Math.PI / 2;
      dorsalTip.position.set(-0.46, 0.58, 0.62);
      rig.torsoPivot.add(dorsal, dorsalTip);
      // 3 glowing cyan-white chest cores
      for (const [cx, cy] of [[-0.24, 0.2], [0.24, 0.2], [0, -0.06]]) {
        part(rig.torsoPivot, 0.16, 0.16, 0.1, cx, cy, 0.3, cyanCore, false, false);
      }
      // Broad armored shoulders
      for (const sx of [-0.66, 0.66]) {
        part(rig.torsoPivot, 0.46, 0.58, 0.78, sx, 0.32, 0, armorMat, true, false);
      }
      // Dual heavy forearm Hand-Cannons + twin outer 2x2 Rocket Pods on BOTH arms
      const buildDestroyerArm = (armPivot: THREE.Group, side: 1 | -1) => {
        const unit = new THREE.Group();
        unit.position.set(side * 0.06, -0.5, 0);
        // Heavy armored forearm barrel cannon
        part(unit, 0.48, 0.74, 0.52, 0, -0.12, 0, armorMat, true, false);
        const brl = new THREE.Mesh(sCyl(0.13, 0.15, 0.38, 8), darkSteel);
        brl.position.set(0, -0.56, 0);
        unit.add(brl);
        const glowRing = new THREE.Mesh(sTorus(0.14, 0.03, 6, 12), cyanCore);
        glowRing.rotation.x = Math.PI / 2;
        glowRing.position.set(0, -0.64, 0);
        unit.add(glowRing);
        // Twin stacked 2x2 outer Rocket Pods (matching reference sheet)
        for (const [py, tilt] of [[0.14, -0.16], [-0.24, 0.06]]) {
          const pod = new THREE.Group();
          pod.position.set(side * 0.42, py, 0.02);
          pod.rotation.z = side * tilt;
          part(pod, 0.42, 0.4, 0.42, 0, 0, 0, armorMat, true, false);
          for (const tx of [-0.09, 0.09]) {
            for (const tz of [-0.09, 0.09]) {
              const hole = new THREE.Mesh(sCyl(0.065, 0.065, 0.08, 6), darkTube);
              hole.position.set(tx, -0.2, tz);
              pod.add(hole);
            }
          }
          unit.add(pod);
        }
        armPivot.add(unit);
        return unit;
      };
      const rUnit = buildDestroyerArm(rig.rightArmPivot, 1);
      const lUnit = buildDestroyerArm(rig.leftArmPivot, -1);
      rig.muzzlePoint.position.set(0, -0.78, 0);
      rUnit.add(rig.muzzlePoint);
      (rig.muzzleFlash.material as THREE.MeshBasicMaterial).color.setHex(0xc084fc);
      rig.muzzleFlash.scale.setScalar(1.65);
      const leftMuzzlePoint = new THREE.Object3D();
      leftMuzzlePoint.position.set(0, -0.78, 0);
      const leftMuzzleFlash = makeMuzzleFlash(0x38bdf8, 0.56);
      leftMuzzlePoint.add(leftMuzzleFlash);
      lUnit.add(leftMuzzlePoint);
      rig.leftMuzzlePoint = leftMuzzlePoint;
      rig.leftMuzzleFlash = leftMuzzleFlash;
      rig.armWeaponMode = 'dual_arm';
      rig.rightArmPivot.rotation.set(-0.45, 0, -0.06);
      rig.leftArmPivot.rotation.set(-0.45, 0, 0.06);
      applyArticulatedRigCelOutlines(rig.rootPivot, [
        rig.torsoPivot,
        rig.headPivot,
        rig.leftArmPivot,
        rig.rightArmPivot,
        rig.leftLegPivot,
        rig.rightLegPivot,
      ]);
      return rig;
    }
    case 'vas_enforcer': {
      // Tactical burst-carbine soldier (dark blue/black vest, tan/red shoulder trim, flat-top tan cap & headset)
      const rig = createR6Rig({
        skin: 0xe2b188,
        torso: 0x161c28,
        legs: 0x11151d,
        cap: 0x1b2434,
        vest: 0x1e293b,
        backpack: 0x171b22,
        weapon: 'rifle',
        scale: 1.0,
      });
      const redTrim = sMat(0x8c302e, 0.72, 0.1);
      const tanTrim = sMat(0xd6a578, 0.72, 0.08);
      // Tan/red tactical trim on chest & outer arms + earpiece antenna
      part(rig.leftArmPivot, 0.12, 0.56, 0.18, -0.24, -0.22, 0, redTrim, false, false);
      part(rig.leftLegPivot, 0.12, 0.52, 0.18, -0.24, -0.28, 0, redTrim, false, false);
      part(rig.headPivot, 0.06, 0.16, 0.14, 0.3, 0.28, -0.02, tanTrim, false, false);
      const earAnt = new THREE.Mesh(sCyl(0.012, 0.016, 0.42, 5), sMat(0x94a3b8, 0.4, 0.6));
      earAnt.position.set(0.32, 0.54, -0.08);
      earAnt.rotation.z = -0.22;
      rig.headPivot.add(earAnt);
      part(rig.weaponPivot, 0.08, 0.1, 0.34, 0, 0.08, 0.18, tanTrim, false, false);
      applyArticulatedRigCelOutlines(rig.rootPivot, [
        rig.torsoPivot, rig.headPivot, rig.leftArmPivot, rig.rightArmPivot, rig.leftLegPivot, rig.rightLegPivot, rig.weaponPivot,
      ]);
      return rig;
    }
    case 'vas_ranger': {
      // Dark tactical recon marksman holding long scoped DMR/sniper rifle with high-mount optic
      const rig = createR6Rig({
        skin: 0xdcb48d,
        torso: 0x161b26,
        legs: 0x10141c,
        helmet: 0x141a24,
        visor: 0x38bdf8,
        visorEmissive: 0x0284c7,
        vest: 0x283344,
        backpack: 0x1c222e,
        weapon: 'dmr',
        scale: 1.04,
      });
      // High-mount tactical scope optic + slim suppressor barrel tip
      part(rig.weaponPivot, 0.12, 0.16, 0.38, 0, 0.2, 0.18, sMat(0x1e293b, 0.38, 0.68), true, false);
      part(rig.weaponPivot, 0.09, 0.09, 0.12, 0, 0.2, 0.4, sMat(0x38bdf8, 0.15, 0.3, 0x0284c7, 1.4), false, false);
      applyArticulatedRigCelOutlines(rig.rootPivot, [
        rig.torsoPivot, rig.headPivot, rig.leftArmPivot, rig.rightArmPivot, rig.leftLegPivot, rig.rightLegPivot, rig.weaponPivot,
      ]);
      return rig;
    }
    case 'vas_stryker': {
      const rig = createStrykerIFVModel(false);
      applyArticulatedRigCelOutlines(rig.rootPivot, [rig.turretPivot!, rig.weaponPivot], rig.wheels);
      return rig;
    }
    case 'vas_minigun_stryker': {
      const rig = createStrykerIFVModel(true);
      applyArticulatedRigCelOutlines(
        rig.rootPivot,
        [rig.turretPivot!, rig.weaponPivot],
        [...(rig.wheels ?? []), ...(rig.armSpinners ?? [])]
      );
      return rig;
    }
    case 'vas_jet_trooper':
    case 'vas_elite_jet_trooper': {
      // Matte-black jump-jet trooper: standard has bright white/pale-blue shoulder thruster flames;
      // Elite has curved lime-green visor, twin blue-black cylinders, lime-green flames & green laser SMG.
      const isElite = type === 'vas_elite_jet_trooper';
      const rig = createR6Rig({
        skin: 0x1e242c,
        torso: 0x0e1116,
        legs: 0x0b0d12,
        helmet: isElite ? 0x102016 : 0x0f1218,
        visor: isElite ? 0xbef264 : 0xe0f2fe,
        visorEmissive: isElite ? 0x84cc16 : 0x7dd3fc,
        vest: 0x1b2029,
        backpack: 0x0d1118,
        weapon: 'smg',
        scale: isElite ? 1.1 : 1.04,
      });
      const flameMat = sMat(
        isElite ? 0xd9f99d : 0xf0f9ff,
        0.1,
        0.05,
        isElite ? 0x84cc16 : 0xbae6fd,
        2.6
      );
      const packMat = sMat(isElite ? 0x1e3a5f : 0x161a22, 0.36, 0.65);
      for (const sx of [-0.26, 0.26]) {
        const cyl = new THREE.Mesh(sCyl(0.15, 0.14, 0.78, 8), packMat);
        cyl.position.set(sx, 0.2, -0.44);
        rig.torsoPivot.add(cyl);
        const nozzle = new THREE.Mesh(sCyl(0.1, 0.13, 0.12, 8), sMat(0x111827, 0.4, 0.72));
        nozzle.position.set(sx, -0.22, -0.44);
        rig.torsoPivot.add(nozzle);
        const flame = new THREE.Mesh(sCyl(0.08, 0.19, isElite ? 0.62 : 0.48, 7), flameMat);
        flame.position.set(sx, -0.54, -0.44);
        rig.torsoPivot.add(flame);
      }
      if (isElite) {
        part(rig.weaponPivot, 0.1, 0.1, 0.88, 0, 0.11, 0.56, flameMat, false, false);
        const ring = new THREE.Mesh(sTorus(0.12, 0.025, 6, 12), flameMat);
        ring.position.set(0, 0.1, 0.34);
        rig.weaponPivot.add(ring);
        (rig.muzzleFlash.material as THREE.MeshBasicMaterial).color.setHex(0x84cc16);
      } else {
        (rig.muzzleFlash.material as THREE.MeshBasicMaterial).color.setHex(0xe0f2fe);
      }
      applyArticulatedRigCelOutlines(rig.rootPivot, [
        rig.torsoPivot, rig.headPivot, rig.leftArmPivot, rig.rightArmPivot, rig.leftLegPivot, rig.rightLegPivot, rig.weaponPivot,
      ]);
      return rig;
    }
    case 'vas_elite_enforcer': {
      // Matte-black armor, glowing neon-green wraparound visor mask/goggles, green-accented burst rifle
      const rig = createR6Rig({
        skin: 0x0f1419,
        torso: 0x0e1116,
        legs: 0x0a0d11,
        helmet: 0x111820,
        visor: 0x86efac,
        visorEmissive: 0x22c55e,
        vest: 0x1c2128,
        backpack: 0x11161c,
        weapon: 'rifle',
        scale: 1.08,
      });
      const neonGreen = sMat(0x86efac, 0.14, 0.2, 0x22c55e, 2.3);
      // Wraparound green visor frame + lower mask plate
      part(rig.headPivot, 0.62, 0.22, 0.1, 0, 0.28, 0.29, neonGreen, false, false);
      part(rig.headPivot, 0.26, 0.12, 0.12, 0, 0.31, 0.31, sMat(0x0b0f13, 0.4, 0.6), false, false);
      part(rig.headPivot, 0.48, 0.12, 0.1, 0, 0.1, 0.28, sMat(0x161b22, 0.5, 0.5), false, false);
      // Green barrel & rail strips on burst rifle
      part(rig.weaponPivot, 0.08, 0.08, 0.72, 0, 0.11, 0.46, neonGreen, false, false);
      (rig.muzzleFlash.material as THREE.MeshBasicMaterial).color.setHex(0x4ade80);
      applyArticulatedRigCelOutlines(rig.rootPivot, [
        rig.torsoPivot, rig.headPivot, rig.leftArmPivot, rig.rightArmPivot, rig.leftLegPivot, rig.rightLegPivot, rig.weaponPivot,
      ]);
      return rig;
    }
    case 'vas_deadshot': {
      // Matte-black stealth sniper, glowing green twin NVG eyes, tall glowing green antenna, green-railed scoped sniper rifle
      const rig = createR6Rig({
        skin: 0x0e1217,
        torso: 0x0d1015,
        legs: 0x090b0f,
        helmet: 0x11151b,
        vest: 0x1b212a,
        backpack: 0x141a21,
        weapon: 'dmr',
        scale: 1.08,
      });
      const neonGreen = sMat(0x86efac, 0.12, 0.2, 0x22c55e, 2.4);
      // Twin glowing green NVG eyes
      for (const sx of [-0.12, 0.12]) {
        const eye = new THREE.Mesh(sCyl(0.055, 0.055, 0.08, 8), neonGreen);
        eye.rotation.x = Math.PI / 2;
        eye.position.set(sx, 0.29, 0.3);
        rig.headPivot.add(eye);
      }
      // Tall glowing green vertical sensor mast + angled rear antenna
      part(rig.headPivot, 0.08, 0.58, 0.08, 0.26, 0.62, -0.06, neonGreen, false, false);
      const earFin = part(rig.headPivot, 0.07, 0.42, 0.1, -0.28, 0.54, -0.04, neonGreen, false, false);
      earFin.rotation.z = 0.45;
      // Glowing green rail along sniper rifle barrel
      part(rig.weaponPivot, 0.065, 0.065, 1.02, 0, 0.13, 0.56, neonGreen, false, false);
      (rig.muzzleFlash.material as THREE.MeshBasicMaterial).color.setHex(0x4ade80);
      applyArticulatedRigCelOutlines(rig.rootPivot, [
        rig.torsoPivot, rig.headPivot, rig.leftArmPivot, rig.rightArmPivot, rig.leftLegPivot, rig.rightLegPivot, rig.weaponPivot,
      ]);
      return rig;
    }
    case 'vas_juggernaut': {
      // Matte-black + olive-green striped exo-armor, glowing green helmet slit, heavy rotary minigun w/ twin olive spherical ammo pods
      const rig = createR6Rig({
        skin: 0x161b18,
        torso: 0x0e1210,
        legs: 0x0b0e0d,
        helmet: 0x111613,
        vest: 0x1c241e,
        backpack: 0x111713,
        weapon: 'none',
        scale: 1.32,
      });
      const oliveArmor = sMat(0x5a704f, 0.58, 0.22);
      const darkMetal = sMat(0x161b19, 0.4, 0.72);
      const greenGlow = sMat(0xa7f3d0, 0.12, 0.2, 0x22c55e, 2.3);
      // Glowing green segmented helmet visor slit + olive helmet trim lines
      part(rig.headPivot, 0.56, 0.1, 0.08, 0, 0.3, 0.31, greenGlow, false, false);
      for (const vy of [0.18, 0.42]) {
        part(rig.headPivot, 0.62, 0.045, 0.62, 0, vy, 0, oliveArmor, false, false);
      }
      // Olive vertical exo-armor stripes on both arms + heavy pauldrons
      for (const arm of [rig.leftArmPivot, rig.rightArmPivot]) {
        for (const sx of [-0.14, 0.14]) {
          part(arm, 0.12, 0.76, 0.44, sx, -0.26, 0, oliveArmor, true, false);
        }
      }
      part(rig.torsoPivot, 0.42, 0.38, 0.76, -0.62, 0.42, 0, darkMetal, true, false);
      part(rig.torsoPivot, 0.42, 0.38, 0.76, 0.62, 0.42, 0, darkMetal, true, false);

      // Heavy rotary minigun with spinning barrel cluster & twin olive spherical ammo pods on top
      const gunSpin = new THREE.Group();
      gunSpin.position.set(0, 0.04, 0.58);
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const b = new THREE.Mesh(sCyl(0.036, 0.036, 1.38, 6), darkMetal);
        b.rotation.x = Math.PI / 2;
        b.position.set(Math.cos(a) * 0.095, Math.sin(a) * 0.095, 0.42);
        gunSpin.add(b);
      }
      rig.weaponPivot.add(gunSpin);
      part(rig.weaponPivot, 0.34, 0.3, 0.68, 0, 0.04, 0.2, darkMetal, true, false);
      part(rig.weaponPivot, 0.14, 0.08, 0.62, 0, 0.18, 1.12, greenGlow, false, false);
      // Iconic twin stacked olive-green spherical ammo pods (matches photo)
      const podGeo = new THREE.SphereGeometry(0.23, 10, 8);
      for (const py of [0.32, 0.7]) {
        const pod = new THREE.Mesh(podGeo, oliveArmor);
        pod.position.set(0, py, -0.02);
        pod.castShadow = true;
        rig.weaponPivot.add(pod);
      }
      rig.armSpinners = [gunSpin];
      rig.muzzlePoint.position.set(0, 0.04, 1.72);
      (rig.muzzleFlash.material as THREE.MeshBasicMaterial).color.setHex(0x86efac);
      rig.muzzleFlash.position.copy(rig.muzzlePoint.position);
      rig.muzzleFlash.scale.setScalar(1.25);
      applyArticulatedRigCelOutlines(rig.rootPivot, [
        rig.torsoPivot, rig.headPivot, rig.leftArmPivot, rig.rightArmPivot, rig.leftLegPivot, rig.rightLegPivot, rig.weaponPivot,
      ], rig.armSpinners);
      return rig;
    }
    case 'vas_arsonist': {
      // Matte-black tactical armor, glowing lime-green visor ring on cylindrical helmet,
      // massive twin-rail incendiary/plasma lance cannon w/ green energy stripes & twin rear fuel tanks
      const rig = createR6Rig({
        skin: 0x0f1412,
        torso: 0x0d1012,
        legs: 0x0a0d0f,
        helmet: 0x101417,
        vest: 0x1b2126,
        twinTanks: true,
        weapon: 'none',
        scale: 1.24,
      });
      const darkMetal = sMat(0x13171a, 0.36, 0.74);
      const trimMat = sMat(0x768576, 0.48, 0.42);
      const neonGreen = sMat(0xa3e635, 0.1, 0.18, 0x65a30d, 2.5);
      // Glowing lime-green visor ring on helmet
      const ring = new THREE.Mesh(sTorus(0.28, 0.045, 6, 14), neonGreen);
      ring.rotation.x = Math.PI / 2;
      ring.position.set(0, 0.3, 0.02);
      rig.headPivot.add(ring);
      // Thin silver/olive armor trim bars on arms
      for (const arm of [rig.leftArmPivot, rig.rightArmPivot]) {
        part(arm, 0.08, 0.68, 0.44, -0.14, -0.22, 0, trimMat, false, false);
        part(arm, 0.08, 0.68, 0.44, 0.14, -0.22, 0, trimMat, false, false);
      }
      // Massive shoulder/forearm twin-rail incendiary/plasma lance cannon (matches photo)
      part(rig.weaponPivot, 0.36, 0.34, 2.15, 0, 0.14, 0.42, darkMetal, true, false);
      // Rear & front neon-green longitudinal energy stripes + H-bar near muzzle
      for (const sx of [-0.11, 0.11]) {
        part(rig.weaponPivot, 0.048, 0.048, 0.72, sx, 0.32, -0.18, neonGreen, false, false);
        part(rig.weaponPivot, 0.048, 0.048, 0.86, sx, 0.32, 0.96, neonGreen, false, false);
      }
      part(rig.weaponPivot, 0.24, 0.045, 0.06, 0, 0.32, 1.12, neonGreen, false, false);
      rig.muzzlePoint.position.set(0, 0.14, 1.56);
      (rig.muzzleFlash.material as THREE.MeshBasicMaterial).color.setHex(0xa3e635);
      rig.muzzleFlash.position.copy(rig.muzzlePoint.position);
      rig.muzzleFlash.scale.setScalar(1.2);
      applyArticulatedRigCelOutlines(rig.rootPivot, [
        rig.torsoPivot, rig.headPivot, rig.leftArmPivot, rig.rightArmPivot, rig.leftLegPivot, rig.rightLegPivot, rig.weaponPivot,
      ]);
      return rig;
    }
    case 'vas_javelin': {
      // Heavy anti-armor/air trooper with shoulder-firing multi-part Javelin CLU missile launcher (4-missile salvo)
      const rig = createR6Rig({
        skin: 0xd9ad82,
        torso: 0x3b4d34,
        legs: 0x263022,
        helmet: 0x2f3e2a,
        visor: 0x86efac,
        visorEmissive: 0x16a34a,
        vest: 0x52573e,
        backpack: 0x2d3528,
        weapon: 'none',
        scale: 1.2,
      });
      const tubeMat = sMat(0x4b5e3e, 0.65, 0.25);
      const darkMetal = sMat(0x1b2220, 0.48, 0.56);
      const cluGlow = sMat(0x86efac, 0.15, 0.3, 0x22c55e, 1.8);
      // Heavy shoulder-mounted Javelin CLU missile launcher tube + bumper endcaps + CLU optic
      part(rig.weaponPivot, 0.34, 0.34, 1.66, 0.08, 0.18, 0.38, tubeMat, true, false);
      part(rig.weaponPivot, 0.42, 0.42, 0.24, 0.08, 0.18, 1.18, darkMetal, true, false);
      part(rig.weaponPivot, 0.42, 0.42, 0.24, 0.08, 0.18, -0.4, darkMetal, true, false);
      part(rig.weaponPivot, 0.26, 0.3, 0.36, -0.2, 0.2, 0.56, darkMetal, true, false);
      part(rig.weaponPivot, 0.16, 0.16, 0.08, -0.2, 0.2, 0.76, cluGlow, false, false);
      rig.muzzlePoint.position.set(0.08, 0.18, 1.32);
      (rig.muzzleFlash.material as THREE.MeshBasicMaterial).color.setHex(0xf97316);
      rig.muzzleFlash.position.copy(rig.muzzlePoint.position);
      applyArticulatedRigCelOutlines(rig.rootPivot, [
        rig.torsoPivot, rig.headPivot, rig.leftArmPivot, rig.rightArmPivot, rig.leftLegPivot, rig.rightLegPivot, rig.weaponPivot,
      ]);
      return rig;
    }
    // ---------- VANGUARD STRIKE TEAM (12 Dedicated Unit Models matching attached references) ----------
    case 'vst_assaulter': {
      // HK416 tactical rifleman (olive-slate combat uniform, FAST helmet, plate carrier)
      const rig = createR6Rig({
        skin: 0xdcb48d,
        torso: 0x3b4836,
        legs: 0x262e23,
        helmet: 0x313a2d,
        vest: 0x52573e,
        backpack: 0x363a2c,
        weapon: 'rifle',
        scale: 1.0,
      });
      part(rig.headPivot, 0.24, 0.14, 0.12, 0, 0.36, 0.3, sMat(0x1f2937, 0.45, 0.55), false, false);
      applyArticulatedRigCelOutlines(rig.rootPivot, [
        rig.torsoPivot, rig.headPivot, rig.leftArmPivot, rig.rightArmPivot, rig.leftLegPivot, rig.rightLegPivot, rig.weaponPivot,
      ]);
      return rig;
    }
    case 'vst_breacher': {
      // Ballistic Shield + AA-12 heavy breacher
      const rig = createR6Rig({
        skin: 0xd4ac84,
        torso: 0x1e2530,
        legs: 0x151921,
        helmet: 0x1a2029,
        visor: 0x94a3b8,
        vest: 0x2f3847,
        backpack: 0x1f2630,
        weapon: 'shotgun',
        shield: true,
        scale: 1.06,
      });
      rig.hasShield = true;
      const shield = new THREE.Mesh(sBox(0.92, 1.44, 0.14), sMat(0x1f252d, 0.45, 0.52));
      shield.position.set(-0.34, -0.14, 0.48);
      rig.torsoPivot.add(shield);
      rig.leftShield = shield;
      part(rig.torsoPivot, 0.58, 0.18, 0.16, -0.34, 0.36, 0.52, sMat(0x334155, 0.35, 0.55), false, false);
      applyArticulatedRigCelOutlines(rig.rootPivot, [
        rig.torsoPivot, rig.headPivot, rig.leftArmPivot, rig.rightArmPivot, rig.leftLegPivot, rig.rightLegPivot, rig.weaponPivot,
      ]);
      return rig;
    }
    case 'vst_marksman': {
      // M110 DMR marksman (olive/tan recon kit, scoped rifle)
      const rig = createR6Rig({
        skin: 0xdcb48d,
        torso: 0x484f39,
        legs: 0x2b3022,
        helmet: 0x3b422e,
        vest: 0x625a41,
        backpack: 0x3a3629,
        weapon: 'dmr',
        scale: 1.02,
      });
      part(rig.weaponPivot, 0.1, 0.12, 0.42, 0, 0.18, 0.22, sMat(0x8e7951, 0.52, 0.25), false, false);
      applyArticulatedRigCelOutlines(rig.rootPivot, [
        rig.torsoPivot, rig.headPivot, rig.leftArmPivot, rig.rightArmPivot, rig.leftLegPivot, rig.rightLegPivot, rig.weaponPivot,
      ]);
      return rig;
    }
    case 'vst_ram_truck': {
      const rig = createAssaultMRAPModel(false);
      applyArticulatedRigCelOutlines(rig.rootPivot, [rig.turretPivot!], rig.wheels);
      return rig;
    }
    case 'vst_shredder_guntruck': {
      const rig = createAssaultMRAPModel(true);
      applyArticulatedRigCelOutlines(
        rig.rootPivot,
        [rig.turretPivot!, rig.weaponPivot],
        [...(rig.wheels ?? []), ...(rig.armSpinners ?? [])]
      );
      return rig;
    }
    case 'vst_abrams_mbt': {
      const rig = createAbramsMBTModel(false);
      applyArticulatedRigCelOutlines(rig.rootPivot, [rig.turretPivot!, rig.weaponPivot]);
      return rig;
    }
    case 'vst_sepv3_mbt': {
      const rig = createAbramsMBTModel(true);
      applyArticulatedRigCelOutlines(rig.rootPivot, [rig.turretPivot!, rig.weaponPivot]);
      return rig;
    }
    case 'vst_ghost': {
      // Reference: image_de23d7eb.png — Multicam olive-tan spec-ops w/ FAST helmet + NVG mount + headset,
      // tan/FDE SCAR-H w/ long black suppressor, holo sight, PEQ laser, weapon light & 40mm GL!
      const rig = createR6Rig({
        skin: 0xdfba95,
        torso: 0x5c5b40,
        legs: 0x42432f,
        helmet: 0x5d5743,
        vest: 0x73694e,
        nvg: true,
        backpack: 0x4d4935,
        weapon: 'none',
        scale: 1.08,
      });
      const fde = sMat(0xb69c72, 0.58, 0.16);
      const black = sMat(0x16191e, 0.42, 0.62);
      const lens = sMat(0xfef08a, 0.1, 0.1, 0xfbbf24, 1.8);
      // Comms earcups on FAST helmet
      for (const sx of [-0.34, 0.34]) {
        part(rig.headPivot, 0.08, 0.22, 0.2, sx, 0.22, -0.02, black, false, false);
      }
      // Tan/FDE SCAR-H body, fixed folding stock, black straight mag, long black suppressor, holo sight, PEQ & flashlight
      part(rig.weaponPivot, 0.15, 0.22, 0.86, 0, 0.08, 0.22, fde, true, false);
      part(rig.weaponPivot, 0.12, 0.18, 0.4, 0, 0.06, -0.34, fde, true, false);
      part(rig.weaponPivot, 0.1, 0.32, 0.16, 0, -0.14, 0.2, black, true, false);
      // Long black suppressor
      const supp = new THREE.Mesh(sCyl(0.055, 0.058, 0.72, 8), black);
      supp.rotation.x = Math.PI / 2;
      supp.position.set(0, 0.1, 0.98);
      rig.weaponPivot.add(supp);
      // EOTech holographic sight + PEQ + Surefire flashlight
      part(rig.weaponPivot, 0.14, 0.14, 0.2, 0, 0.26, 0.14, black, false, false);
      part(rig.weaponPivot, 0.1, 0.08, 0.18, 0, 0.22, 0.46, fde, false, false);
      part(rig.weaponPivot, 0.07, 0.07, 0.28, -0.11, 0.1, 0.48, fde, false, false);
      part(rig.weaponPivot, 0.05, 0.05, 0.04, -0.11, 0.1, 0.64, lens, false, false);
      // Underbarrel 40mm GL tube
      const gl = new THREE.Mesh(sCyl(0.058, 0.058, 0.4, 8), black);
      gl.rotation.x = Math.PI / 2;
      gl.position.set(0, -0.06, 0.48);
      rig.weaponPivot.add(gl);
      rig.muzzlePoint.position.set(0, 0.1, 1.38);
      rig.muzzleFlash.position.copy(rig.muzzlePoint.position);
      applyArticulatedRigCelOutlines(rig.rootPivot, [
        rig.torsoPivot, rig.headPivot, rig.leftArmPivot, rig.rightArmPivot, rig.leftLegPivot, rig.rightLegPivot, rig.weaponPivot,
      ]);
      return rig;
    }
    case 'vst_murker_breacher': {
      // Reference: image_eb2bab13.png — Black SWAT tactical helmet w/ clear glasses,
      // matte-black heavy ballistic shield w/ glowing 4-LED spotlight bar + white-bordered POLICE placard!
      const rig = createR6Rig({
        skin: 0xdcb48d,
        torso: 0x11151d,
        legs: 0x0d1016,
        helmet: 0x10141b,
        visor: 0xe0f2fe,
        visorEmissive: 0x38bdf8,
        vest: 0x1c2330,
        backpack: 0x11161e,
        weapon: 'shotgun',
        shield: true,
        scale: 1.12,
      });
      rig.hasShield = true;
      const black = sMat(0x10141a, 0.42, 0.56);
      const trimWhite = sMat(0xe2e8f0, 0.55, 0.12);
      const ledMat = sMat(0xf8fafc, 0.08, 0.1, 0xe0f2fe, 2.8);
      // Heavy ballistic shield on left torso flank
      const shield = new THREE.Mesh(sBox(1.04, 1.54, 0.16), black);
      shield.position.set(-0.34, -0.1, 0.52);
      rig.torsoPivot.add(shield);
      rig.leftShield = shield;
      // Glowing 4-LED tactical spotlight bar mounted above placard
      part(rig.torsoPivot, 0.56, 0.14, 0.14, -0.34, 0.42, 0.62, black, false, false);
      for (const lx of [-0.52, -0.4, -0.28, -0.16]) {
        const bulb = new THREE.Mesh(sCyl(0.04, 0.04, 0.06, 7), ledMat);
        bulb.rotation.x = Math.PI / 2;
        bulb.position.set(lx, 0.42, 0.7);
        rig.torsoPivot.add(bulb);
      }
      // White-bordered tactical POLICE placard plate
      part(rig.torsoPivot, 0.78, 0.24, 0.04, -0.34, 0.14, 0.62, trimWhite, false, false);
      part(rig.torsoPivot, 0.7, 0.16, 0.05, -0.34, 0.14, 0.62, black, false, false);
      applyArticulatedRigCelOutlines(rig.rootPivot, [
        rig.torsoPivot, rig.headPivot, rig.leftArmPivot, rig.rightArmPivot, rig.leftLegPivot, rig.rightLegPivot, rig.weaponPivot,
      ]);
      return rig;
    }
    case 'vst_silencer_sniper': {
      // Reference: image_32c9acc1.png — Olive/multicam FAST helmet w/ comms headset,
      // tan/FDE M110 SASS DMR w/ long suppressor, large tan magnified scope, front bipod & 20-rd straight box mag!
      const rig = createR6Rig({
        skin: 0xdcb48d,
        torso: 0x55563c,
        legs: 0x3b3d2b,
        helmet: 0x58553b,
        vest: 0x6f6549,
        backpack: 0x454330,
        weapon: 'none',
        scale: 1.08,
      });
      const fde = sMat(0xb69c72, 0.56, 0.2);
      const dark = sMat(0x181c22, 0.4, 0.65);
      const opticGlass = sMat(0x38bdf8, 0.1, 0.3, 0x0284c7, 1.5);
      for (const sx of [-0.34, 0.34]) {
        part(rig.headPivot, 0.08, 0.2, 0.18, sx, 0.22, -0.02, dark, false, false);
      }
      // Fixed tan stock, receiver, quad-rail handguard, straight 20-rd box mag
      part(rig.weaponPivot, 0.12, 0.2, 0.48, 0, 0.06, -0.36, fde, true, false);
      part(rig.weaponPivot, 0.13, 0.18, 0.96, 0, 0.08, 0.32, fde, true, false);
      part(rig.weaponPivot, 0.09, 0.28, 0.18, 0, -0.13, 0.22, dark, true, false);
      // Long suppressed barrel
      const brl = new THREE.Mesh(sCyl(0.042, 0.046, 0.95, 8), dark);
      brl.rotation.x = Math.PI / 2;
      brl.position.set(0, 0.08, 1.24);
      rig.weaponPivot.add(brl);
      // Large tan magnified scope
      const scope = new THREE.Mesh(sCyl(0.072, 0.056, 0.62, 8), fde);
      scope.rotation.x = Math.PI / 2;
      scope.position.set(0, 0.24, 0.24);
      rig.weaponPivot.add(scope);
      part(rig.weaponPivot, 0.09, 0.09, 0.04, 0, 0.24, 0.56, opticGlass, false, false);
      // Front folded/deployed bipod legs
      for (const sx of [-0.09, 0.09]) {
        const leg = part(rig.weaponPivot, 0.036, 0.28, 0.04, sx, -0.09, 0.72, dark, false, false);
        leg.rotation.z = sx < 0 ? 0.35 : -0.35;
      }
      rig.muzzlePoint.position.set(0, 0.08, 1.76);
      rig.muzzleFlash.position.copy(rig.muzzlePoint.position);
      applyArticulatedRigCelOutlines(rig.rootPivot, [
        rig.torsoPivot, rig.headPivot, rig.leftArmPivot, rig.rightArmPivot, rig.leftLegPivot, rig.rightLegPivot, rig.weaponPivot,
      ]);
      return rig;
    }
    case 'vst_goliath_mk1': {
      // Reference: image_fda6b528.png — Woodland camo + olive-drab bipedal open roll-cage cockpit mech
      // with helmeted pilot inside, left shoulder 6-tube rocket pod + optic + whip antenna,
      // yellow/black hazard knee guards, and belt-fed rotary heavy cannon!
      const rig = createR6Rig({
        skin: 0x3b4430,
        torso: 0x4b533b,
        legs: 0x393f2d,
        helmet: 0x262c22,
        vest: 0x303628,
        weapon: 'none',
        scale: 1.48,
      });
      // Replace default head with armored open roll-cage canopy showing helmeted pilot inside
      rig.headPivot.clear();
      const camo = sMat(0x525d3e, 0.68, 0.18);
      const oliveDark = sMat(0x2f3526, 0.58, 0.38);
      const gunmetal = sMat(0x1f2429, 0.42, 0.7);
      const glass = sMat(0x94a3b8, 0.15, 0.5);
      const hazardYellow = sMat(0xf59e0b, 0.48, 0.15);
      const opticPurple = sMat(0xa855f7, 0.14, 0.2, 0x7e22ce, 1.8);
      // Roll-cage glass canopy box + armored pilot helmet inside
      part(rig.headPivot, 0.72, 0.66, 0.68, 0, 0.34, 0.14, glass, false, false);
      part(rig.headPivot, 0.78, 0.08, 0.74, 0, 0.68, 0.12, gunmetal, true, false);
      for (const sx of [-0.36, 0.36]) {
        part(rig.headPivot, 0.08, 0.72, 0.08, sx, 0.34, 0.46, gunmetal, false, false);
        part(rig.headPivot, 0.08, 0.72, 0.08, sx, 0.34, -0.18, gunmetal, false, false);
      }
      part(rig.headPivot, 0.36, 0.36, 0.36, 0, 0.32, 0.08, oliveDark, false, false);
      part(rig.headPivot, 0.28, 0.12, 0.08, 0, 0.32, 0.26, gunmetal, false, false);
      // Chunky angled camo shoulder pauldrons
      for (const sx of [-0.66, 0.66]) {
        part(rig.torsoPivot, 0.48, 0.56, 0.88, sx, 0.46, 0, camo, true, false);
        part(rig.torsoPivot, 0.42, 0.18, 0.64, sx, 0.76, -0.04, oliveDark, true, false);
      }
      // Left shoulder 6-tube rocket pod + targeting optic + tall whip antenna
      part(rig.torsoPivot, 0.46, 0.42, 0.62, -0.58, 1.06, -0.08, oliveDark, true, false);
      part(rig.torsoPivot, 0.14, 0.14, 0.1, -0.44, 1.06, 0.24, opticPurple, false, false);
      const ant = new THREE.Mesh(sCyl(0.018, 0.025, 1.15, 5), gunmetal);
      ant.position.set(-0.76, 1.62, -0.26);
      rig.torsoPivot.add(ant);
      // Yellow/black hazard stripe knee guards & clawed mech feet
      for (const leg of [rig.leftLegPivot, rig.rightLegPivot]) {
        part(leg, 0.52, 0.28, 0.22, 0, -0.18, 0.28, hazardYellow, true, false);
        part(leg, 0.56, 0.08, 0.24, 0, -0.18, 0.29, gunmetal, false, false);
        part(leg, 0.66, 0.2, 0.88, 0, -0.92, 0.14, gunmetal, true, false);
      }
      // Belt-fed rotary heavy cannon slung on right arm
      const spin = new THREE.Group();
      spin.position.set(0, 0.02, 0.62);
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const b = new THREE.Mesh(sCyl(0.042, 0.042, 1.48, 6), gunmetal);
        b.rotation.x = Math.PI / 2;
        b.position.set(Math.cos(a) * 0.105, Math.sin(a) * 0.105, 0.44);
        spin.add(b);
      }
      rig.weaponPivot.add(spin);
      part(rig.weaponPivot, 0.36, 0.32, 0.72, 0, 0.02, 0.18, oliveDark, true, false);
      // Curved brass ammo feed belt visual
      part(rig.weaponPivot, 0.14, 0.42, 0.24, -0.26, -0.14, 0.04, hazardYellow, false, false);
      rig.armSpinners = [spin];
      rig.muzzlePoint.position.set(0, 0.02, 1.82);
      rig.muzzleFlash.position.copy(rig.muzzlePoint.position);
      rig.muzzleFlash.scale.setScalar(1.35);
      applyArticulatedRigCelOutlines(
        rig.rootPivot,
        [rig.torsoPivot, rig.headPivot, rig.leftArmPivot, rig.rightArmPivot, rig.leftLegPivot, rig.rightLegPivot, rig.weaponPivot],
        rig.armSpinners
      );
      return rig;
    }
    case 'vst_goliath_mk2': {
      // Reference: image_6574115a.png — Apex dark gunmetal/black & crimson-red trimmed assault mech
      // with white/silver roll-bars, tall rear antenna, twin crimson 6-tube dorsal rocket pods & twin crimson arm cannons!
      const rig = createR6Rig({
        skin: 0x1e2228,
        torso: 0x1b1f26,
        legs: 0x161920,
        helmet: 0x181c22,
        vest: 0x2a2f38,
        weapon: 'none',
        scale: 1.62,
      });
      rig.headPivot.clear();
      const darkMetal = sMat(0x1b1f26, 0.42, 0.72);
      const crimson = sMat(0xdc2626, 0.36, 0.42);
      const silver = sMat(0xe2e8f0, 0.32, 0.65);
      const glowRed = sMat(0xfca5a5, 0.12, 0.2, 0xef4444, 2.5);
      // Armored chest-cockpit head with white/silver roll-bars & glowing crimson core eye
      part(rig.headPivot, 0.78, 0.68, 0.72, 0, 0.34, 0.1, darkMetal, true, false);
      part(rig.headPivot, 0.34, 0.34, 0.08, 0, 0.34, 0.48, glowRed, false, false);
      for (const sx of [-0.36, 0.36]) {
        part(rig.headPivot, 0.08, 0.72, 0.08, sx, 0.36, 0.42, silver, false, false);
      }
      part(rig.headPivot, 0.86, 0.08, 0.1, 0, 0.7, 0.12, silver, false, false);
      // Tall rear comms antenna
      const ant = new THREE.Mesh(sCyl(0.022, 0.032, 1.45, 5), silver);
      ant.position.set(0.56, 1.45, -0.34);
      rig.torsoPivot.add(ant);
      // Twin crimson-armored dorsal 6-tube rocket pods
      for (const sx of [-0.74, 0.74]) {
        part(rig.torsoPivot, 0.56, 0.44, 0.92, sx, 0.86, -0.06, crimson, true, false);
        part(rig.torsoPivot, 0.44, 0.3, 0.14, sx, 0.86, 0.42, darkMetal, false, false);
        part(rig.torsoPivot, 0.16, 0.16, 0.08, sx, 0.86, 0.5, glowRed, false, false);
        part(rig.torsoPivot, 0.58, 0.12, 0.72, sx, 0.42, 0, darkMetal, true, false);
        part(rig.torsoPivot, 0.62, 0.08, 0.66, sx, 0.18, 0, crimson, false, false);
      }
      // Heavy crimson knee guards & silver hydraulic leg struts + wide clawed feet
      for (const leg of [rig.leftLegPivot, rig.rightLegPivot]) {
        part(leg, 0.54, 0.24, 0.24, 0, -0.16, 0.3, crimson, true, false);
        part(leg, 0.1, 0.64, 0.1, 0.28, -0.45, 0.02, silver, false, false);
        part(leg, 0.74, 0.24, 0.96, 0, -0.92, 0.14, darkMetal, true, false);
        part(leg, 0.62, 0.1, 0.22, 0, -0.94, 0.56, silver, false, false);
      }
      // Twin crimson-accented spinning rotary arm cannons!
      const rightSpin = new THREE.Group();
      rightSpin.position.set(0, 0.02, 0.54);
      const leftSpin = new THREE.Group();
      leftSpin.position.set(0, -0.42, 0.62);
      for (const sp of [rightSpin, leftSpin]) {
        for (let i = 0; i < 6; i++) {
          const a = (i / 6) * Math.PI * 2;
          const b = new THREE.Mesh(sCyl(0.044, 0.044, 1.56, 6), i % 2 === 0 ? darkMetal : silver);
          b.rotation.x = Math.PI / 2;
          b.position.set(Math.cos(a) * 0.11, Math.sin(a) * 0.11, 0.44);
          sp.add(b);
        }
      }
      rig.weaponPivot.add(rightSpin);
      part(rig.weaponPivot, 0.42, 0.34, 0.84, 0, 0.02, 0.12, crimson, true, false);
      rig.leftArmPivot.add(leftSpin);
      part(rig.leftArmPivot, 0.42, 0.34, 0.84, 0, -0.42, 0.2, crimson, true, false);
      rig.armSpinners = [rightSpin, leftSpin];
      rig.muzzlePoint.position.set(0, 0.02, 1.88);
      (rig.muzzleFlash.material as THREE.MeshBasicMaterial).color.setHex(0xf87171);
      rig.muzzleFlash.position.copy(rig.muzzlePoint.position);
      rig.muzzleFlash.scale.setScalar(1.45);
      applyArticulatedRigCelOutlines(
        rig.rootPivot,
        [rig.torsoPivot, rig.headPivot, rig.leftArmPivot, rig.rightArmPivot, rig.leftLegPivot, rig.rightLegPivot, rig.weaponPivot],
        rig.armSpinners
      );
      return rig;
    }
    case 'hideout_thug':
    case 'hideout_vet_thug': {
      // Reference: image_f7664735.png — Dark ribbed knit beanie, bright red bandana face mask,
      // dark street jacket over grey tee, wielding a curved steel crowbar.
      const vet = type === 'hideout_vet_thug';
      const rig = createR6Rig({
        skin: 0xd9a782,
        torso: vet ? 0x1e1f26 : 0x262933,
        legs: vet ? 0x14161b : 0x1f2430,
        helmet: 0x181c24,
        vest: vet ? 0x3f1d24 : 0x374151,
        weapon: 'none',
        scale: vet ? 1.07 : 1.0,
      });
      // Ribbed dark knit beanie
      rig.headPivot.clear();
      const skinMat = sMat(0xd9a782, 0.72, 0.04);
      const beanieMat = sMat(vet ? 0x14161c : 0x1e2433, 0.85, 0.08);
      const bandanaMat = sMat(vet ? 0xdc2626 : 0xe11d48, 0.65, 0.08);
      const darkBand = sMat(0x111318, 0.8, 0.12);
      const steelMat = sMat(vet ? 0xe2e8f0 : 0x94a3b8, 0.3, 0.78);
      part(rig.headPivot, 0.74, 0.74, 0.74, 0, 0.37, 0, skinMat, true, false);
      // Dark eye band / shadow mask
      part(rig.headPivot, 0.76, 0.16, 0.12, 0, 0.43, 0.33, darkBand, false, false);
      // Bright red bandana covering lower face + knot trailing behind
      part(rig.headPivot, 0.78, 0.31, 0.77, 0, 0.17, 0.02, bandanaMat, true, false);
      part(rig.headPivot, 0.18, 0.18, 0.18, -0.22, 0.18, -0.42, bandanaMat, false, false);
      part(rig.headPivot, 0.14, 0.1, 0.28, -0.34, 0.12, -0.5, bandanaMat, false, false);
      // Knit beanie + folded cuff
      part(rig.headPivot, 0.8, 0.28, 0.8, 0, 0.74, 0, beanieMat, true, false);
      part(rig.headPivot, 0.85, 0.14, 0.85, 0, 0.6, 0, beanieMat, true, false);
      if (vet) {
        part(rig.torsoPivot, 0.24, 0.12, 0.56, -0.52, 0.34, 0, bandanaMat, false, false);
        part(rig.torsoPivot, 0.24, 0.12, 0.56, 0.52, 0.34, 0, bandanaMat, false, false);
      }
      // Curved steel crowbar in right hand
      const barShaft = new THREE.Mesh(sCyl(0.036, 0.036, 1.05, 6), steelMat);
      barShaft.rotation.x = Math.PI / 2 - 0.32;
      barShaft.position.set(0, 0.18, 0.42);
      const hookTop = part(rig.weaponPivot, 0.08, 0.22, 0.12, 0, 0.4, 0.86, steelMat, false, false);
      hookTop.rotation.x = 0.5;
      const hookTip = part(rig.weaponPivot, 0.08, 0.08, 0.18, 0, 0.46, 0.78, vet ? bandanaMat : steelMat, false, false);
      hookTip.rotation.x = -0.3;
      rig.weaponPivot.add(barShaft);
      rig.muzzlePoint.position.set(0, 0.2, 0.9);
      applyArticulatedRigCelOutlines(
        rig.rootPivot,
        [rig.torsoPivot, rig.headPivot, rig.leftArmPivot, rig.rightArmPivot, rig.leftLegPivot, rig.rightLegPivot, rig.weaponPivot]
      );
      return rig;
    }
    case 'hideout_gunman':
    case 'hideout_syn_gunman': {
      // Reference: image_e8746a46.png — Black fedora, dark sunglasses, open black leather biker jacket
      // over dark tee with heavy gold chain & medallion, firing semi-auto pistol/SMG.
      const syn = type === 'hideout_syn_gunman';
      const rig = createR6Rig({
        skin: 0xe0b28e,
        torso: 0x1e2024,
        legs: 0x14161a,
        helmet: 0x111216,
        vest: 0x16181d,
        weapon: syn ? 'smg' : 'pistol',
        scale: syn ? 1.07 : 1.02,
      });
      rig.headPivot.clear();
      const skinMat = sMat(0xe0b28e, 0.72, 0.04);
      const leatherMat = sMat(0x14161b, 0.42, 0.35);
      const goldMat = sMat(0xfbbf24, 0.22, 0.85);
      const shadesMat = sMat(0x090b0f, 0.14, 0.85);
      const accentMat = sMat(syn ? 0xdc2626 : 0x334155, 0.38, 0.4);
      part(rig.headPivot, 0.74, 0.74, 0.74, 0, 0.37, 0, skinMat, true, false);
      // Dark sunglasses
      part(rig.headPivot, 0.56, 0.15, 0.1, 0, 0.44, 0.34, shadesMat, false, false);
      // Black fedora brim, crown & band
      part(rig.headPivot, 1.18, 0.07, 1.18, 0, 0.68, 0, leatherMat, true, false);
      part(rig.headPivot, 0.74, 0.34, 0.78, 0, 0.86, 0, leatherMat, true, false);
      part(rig.headPivot, 0.76, 0.08, 0.8, 0, 0.74, 0, syn ? goldMat : accentMat, false, false);
      // Open black leather biker jacket lapels + heavy gold chain & medallion on chest
      for (const sx of [-0.36, 0.36]) {
        part(rig.torsoPivot, 0.28, 0.88, 0.1, sx, 0.02, 0.3, leatherMat, false, false);
      }
      // Heavy gold chain loop + medallion
      for (const sx of [-0.17, 0.17]) {
        const ch = part(rig.torsoPivot, 0.07, 0.42, 0.07, sx, 0.2, 0.32, goldMat, false, false);
        ch.rotation.z = sx * -0.45;
      }
      part(rig.torsoPivot, 0.18, 0.18, 0.08, 0, -0.02, 0.34, goldMat, false, false);
      // Gold wrist watches on arms
      part(rig.rightArmPivot, 0.28, 0.08, 0.28, 0, -0.42, 0, goldMat, false, false);
      part(rig.leftArmPivot, 0.28, 0.08, 0.28, 0, -0.42, 0, goldMat, false, false);
      if (syn) {
        // Off-hand secondary pistol/SMG silhouette for 3-burst Syndicate Gunman
        part(rig.leftArmPivot, 0.14, 0.22, 0.56, 0, -0.42, 0.32, leatherMat, false, false);
      }
      applyArticulatedRigCelOutlines(
        rig.rootPivot,
        [rig.torsoPivot, rig.headPivot, rig.leftArmPivot, rig.rightArmPivot, rig.leftLegPivot, rig.rightLegPivot, rig.weaponPivot]
      );
      return rig;
    }
    case 'hideout_enforcer':
    case 'hideout_boss_enforcer': {
      // Reference: image_83524e86.png — Charcoal fedora, long dark brown-charcoal trench overcoat
      // over 3-piece vested suit with red tie, carrying a drum-fed Thompson Tommy Gun.
      const boss = type === 'hideout_boss_enforcer';
      const rig = createR6Rig({
        skin: 0xdfb18c,
        torso: boss ? 0x26211e : 0x332d29,
        legs: 0x1b1a19,
        helmet: 0x1c1917,
        vest: 0x2c2b29,
        weapon: 'none',
        scale: boss ? 1.15 : 1.09,
      });
      rig.headPivot.clear();
      const skinMat = sMat(0xdfb18c, 0.72, 0.04);
      const coatMat = sMat(boss ? 0x201c19 : 0x3a332d, 0.76, 0.1);
      const suitMat = sMat(0x474542, 0.72, 0.12);
      const shirtMat = sMat(0xe5e7eb, 0.65, 0.05);
      const redTie = sMat(boss ? 0xef4444 : 0x991b1b, 0.45, 0.15);
      const fedoraMat = sMat(0x1f1d1b, 0.78, 0.1);
      const goldMat = sMat(0xf59e0b, 0.25, 0.8);
      const woodMat = sMat(0x7c3f1d, 0.62, 0.15);
      const gunMetal = sMat(0x1e2228, 0.36, 0.72);
      part(rig.headPivot, 0.74, 0.74, 0.74, 0, 0.37, 0, skinMat, true, false);
      // Mustache
      part(rig.headPivot, 0.3, 0.06, 0.08, 0, 0.25, 0.36, fedoraMat, false, false);
      // Charcoal fedora
      part(rig.headPivot, 1.24, 0.07, 1.24, 0, 0.68, 0, fedoraMat, true, false);
      part(rig.headPivot, 0.74, 0.36, 0.8, 0, 0.86, 0, fedoraMat, true, false);
      part(rig.headPivot, 0.76, 0.09, 0.82, 0, 0.74, 0, boss ? goldMat : gunMetal, false, false);
      // White dress shirt V, red tie & 3-piece suit vest center
      part(rig.torsoPivot, 0.34, 0.86, 0.08, 0, 0.05, 0.31, suitMat, false, false);
      part(rig.torsoPivot, 0.2, 0.28, 0.09, 0, 0.34, 0.32, shirtMat, false, false);
      part(rig.torsoPivot, 0.09, 0.38, 0.1, 0, 0.18, 0.34, redTie, false, false);
      // Long overcoat lapels + lower trench skirt trailing around legs
      for (const sx of [-0.36, 0.36]) {
        part(rig.torsoPivot, 0.36, 0.94, 0.14, sx, 0.0, 0.29, coatMat, false, false);
      }
      part(rig.torsoPivot, 1.12, 0.72, 0.16, 0, -0.78, -0.28, coatMat, true, false);
      for (const sx of [-0.46, 0.46]) {
        part(rig.torsoPivot, 0.18, 0.68, 0.64, sx, -0.76, -0.02, coatMat, false, false);
      }
      // Classic wooden-stocked drum-fed Thompson Tommy Gun!
      part(rig.weaponPivot, 0.12, 0.16, 0.72, 0, 0.02, 0.28, gunMetal, true, false);
      part(rig.weaponPivot, 0.1, 0.14, 0.36, 0, -0.02, -0.22, woodMat, false, false);
      // Iconic round drum magazine underneath receiver
      const drum = new THREE.Mesh(sCyl(0.2, 0.2, 0.14, 12), gunMetal);
      drum.rotation.x = Math.PI / 2;
      drum.position.set(0, -0.14, 0.32);
      rig.weaponPivot.add(drum);
      // Wooden front vertical foregrip
      part(rig.weaponPivot, 0.07, 0.18, 0.08, 0, -0.13, 0.56, woodMat, false, false);
      // Finned barrel + Cutts compensator
      const barrel = new THREE.Mesh(sCyl(0.036, 0.04, 0.62, 6), gunMetal);
      barrel.rotation.x = Math.PI / 2;
      barrel.position.set(0, 0.05, 0.88);
      rig.weaponPivot.add(barrel);
      if (boss) {
        part(rig.weaponPivot, 0.09, 0.09, 0.12, 0, 0.13, 0.42, goldMat, false, false);
      }
      rig.muzzlePoint.position.set(0, 0.05, 1.24);
      (rig.muzzleFlash.material as THREE.MeshBasicMaterial).color.setHex(boss ? 0xfbbf24 : 0xfde047);
      rig.muzzleFlash.position.copy(rig.muzzlePoint.position);
      applyArticulatedRigCelOutlines(
        rig.rootPivot,
        [rig.torsoPivot, rig.headPivot, rig.leftArmPivot, rig.rightArmPivot, rig.leftLegPivot, rig.rightLegPivot, rig.weaponPivot]
      );
      return rig;
    }
    case 'hideout_interceptor':
    case 'hideout_super_interceptor': {
      const rig = createArmoredInterceptorModel(type === 'hideout_super_interceptor');
      applyArticulatedRigCelOutlines(rig.rootPivot, [rig.torsoPivot, rig.weaponPivot], rig.wheels ?? []);
      return rig;
    }
  }
}

function createPMCTankModel(heavy: boolean): R6Rig {
  const rootPivot = new THREE.Group();
  const hullMat = mat(heavy ? 0x1f2630 : 0x334155, 0.48, 0.58);
  const armorMat = mat(heavy ? 0x3b4250 : 0x475569, 0.52, 0.5);
  const treadMat = mat(0x181b1f, 0.85, 0.25);
  const accentMat = mat(heavy ? 0xe11d48 : 0xf43f5e, 0.4, 0.35);
  const darkMetal = mat(0x1e242c, 0.42, 0.72);

  const w = heavy ? 2.5 : 2.05;
  const h = heavy ? 0.92 : 0.76;
  const l = heavy ? 3.55 : 2.85;

  const torsoPivot = new THREE.Group();
  torsoPivot.position.set(0, 0.55, 0);
  rootPivot.add(torsoPivot);

  // Armored chassis hull
  const hull = addShadow(new THREE.Mesh(new THREE.BoxGeometry(w * 0.78, h, l), hullMat));
  hull.position.set(0, h * 0.22, 0);
  torsoPivot.add(hull);

  // Left & Right armored tracks + road wheel hubs & mud flaps
  const hubMat = sMat(0x52525b, 0.38, 0.68);
  const wheelGeo = sCyl(0.24, 0.24, 0.14, 8);
  for (const side of [-1, 1]) {
    const tread = addShadow(new THREE.Mesh(sBox(0.46, 0.62, l * 1.03), treadMat));
    tread.position.set(side * (w * 0.44), -0.14, 0);
    const skirt = addShadow(new THREE.Mesh(sBox(0.14, 0.42, l * 0.96), armorMat));
    skirt.position.set(side * (w * 0.52), 0.14, 0);
    torsoPivot.add(tread, skirt);
    // Visible road-wheel hubs along outer track edge (low detail)
    const wheelCount = heavy ? 5 : 4;
    for (let i = 0; i < wheelCount; i++) {
      const wz = -l * 0.38 + (i / (wheelCount - 1)) * l * 0.76;
      const hub = new THREE.Mesh(wheelGeo, hubMat);
      hub.rotation.z = Math.PI / 2;
      hub.position.set(side * (w * 0.49), -0.22, wz);
      markDetail(hub);
      torsoPivot.add(hub);
    }
    // Front & rear wear strips / mudguards
    part(torsoPivot, 0.5, 0.14, 0.14, side * (w * 0.44), 0.18, l * 0.52, darkMetal, false, true);
    part(torsoPivot, 0.5, 0.14, 0.14, side * (w * 0.44), 0.18, -l * 0.52, darkMetal, false, true);
    if (heavy) {
      // Side reactive armor blocks
      for (const rz of [-1.0, -0.35, 0.35, 1.0]) {
        const era = addShadow(new THREE.Mesh(sBox(0.18, 0.32, 0.48), accentMat));
        era.position.set(side * (w * 0.54), 0.18, rz);
        torsoPivot.add(era);
      }
    }
  }

  // Front glacis stripe, headlights, driver hatch & rear taillights + exhausts
  const stripe = new THREE.Mesh(sBox(w * 0.72, 0.16, 0.18), accentMat);
  stripe.position.set(0, h * 0.24, l * 0.5);
  torsoPivot.add(stripe);
  const hlMat = sMat(0xfef08a, 0.12, 0.1, 0xfbbf24, 1.4);
  const tlMat = sMat(0xef4444, 0.18, 0.1, 0xdc2626, 1.2);
  for (const sx of [-1, 1]) {
    part(torsoPivot, 0.24, 0.14, 0.08, sx * w * 0.28, h * 0.42, l * 0.51, hlMat, false, true);
    part(torsoPivot, 0.22, 0.12, 0.08, sx * w * 0.28, h * 0.42, -l * 0.51, tlMat, false, true);
    const exh = addShadow(new THREE.Mesh(sCyl(0.08, 0.09, 0.52, 6), darkMetal));
    exh.position.set(sx * w * 0.22, h * 0.65, -l * 0.44);
    markDetail(exh);
    torsoPivot.add(exh);
  }
  // Driver roof hatch & rear engine louver
  part(torsoPivot, 0.52, 0.09, 0.42, 0, h * 0.73, l * 0.34, darkMetal, false, true);
  part(torsoPivot, w * 0.56, 0.08, 0.65, 0, h * 0.73, -l * 0.32, darkMetal, false, true);

  // Rotating turret
  const turretPivot = new THREE.Group();
  turretPivot.position.set(0, h * 0.75, -0.15);
  torsoPivot.add(turretPivot);

  const turW = heavy ? 1.85 : 1.42;
  const turH = heavy ? 0.68 : 0.54;
  const turL = heavy ? 2.15 : 1.68;
  const turret = addShadow(new THREE.Mesh(sBox(turW, turH, turL), armorMat));
  turret.position.set(0, turH * 0.42, 0);
  const cupola = addShadow(new THREE.Mesh(sCyl(0.28, 0.32, 0.22, 8), darkMetal));
  cupola.position.set(-0.36, turH + 0.08, -0.22);
  const optic = new THREE.Mesh(sBox(0.26, 0.18, 0.18), sMat(0x38bdf8, 0.15, 0.5, 0x0ea5e9, 1.4));
  optic.position.set(0.45, turH + 0.06, 0.42);
  turretPivot.add(turret, cupola, optic);
  // Radio whip antenna & bustle rack on turret rear
  const ant = new THREE.Mesh(sCyl(0.02, 0.025, 1.15, 6), darkMetal);
  ant.position.set(-turW * 0.4, turH + 0.58, -turL * 0.36);
  markDetail(ant);
  turretPivot.add(ant);
  part(turretPivot, turW * 0.78, 0.22, 0.34, 0, turH * 0.48, -turL * 0.56, darkMetal, true, true);
  if (heavy) {
    for (const sx of [-1, 1]) {
      part(turretPivot, 0.16, 0.18, 0.38, sx * (turW * 0.54), turH * 0.46, turL * 0.22, darkMetal, false, true);
    }
  }

  // Main cannon weaponPivot (allows recoil!)
  const weaponPivot = new THREE.Group();
  weaponPivot.position.set(0, turH * 0.46, turL * 0.45);
  turretPivot.add(weaponPivot);

  const brlLen = heavy ? 2.45 : 1.85;
  const barrel = addShadow(new THREE.Mesh(sCyl(heavy ? 0.14 : 0.1, heavy ? 0.17 : 0.12, brlLen, 10), darkMetal));
  barrel.rotation.x = Math.PI / 2;
  barrel.position.set(0, 0, brlLen * 0.5);
  const fume = addShadow(new THREE.Mesh(sCyl(heavy ? 0.2 : 0.14, heavy ? 0.2 : 0.14, 0.42, 10), hullMat));
  fume.rotation.x = Math.PI / 2;
  fume.position.set(0, 0, brlLen * 0.58);
  const brake = addShadow(new THREE.Mesh(sBox(heavy ? 0.34 : 0.24, heavy ? 0.26 : 0.2, 0.32), darkMetal));
  brake.position.set(0, 0, brlLen);
  weaponPivot.add(barrel, fume, brake);

  const muzzlePoint = new THREE.Object3D();
  muzzlePoint.position.set(0, 0, brlLen + 0.22);
  weaponPivot.add(muzzlePoint);
  const muzzleFlash = makeMuzzleFlash(heavy ? 0xf97316 : 0xfde047, heavy ? 0.52 : 0.38);
  muzzlePoint.add(muzzleFlash);

  let coaxMuzzle: THREE.Object3D | undefined;
  if (heavy) {
    // Coaxial MG mounted alongside main barrel
    const mg = addShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.05, 0.95, 6), darkMetal));
    mg.rotation.x = Math.PI / 2;
    mg.position.set(0.42, 0.06, 0.48);
    weaponPivot.add(mg);
    coaxMuzzle = new THREE.Object3D();
    coaxMuzzle.position.set(0.42, 0.06, 1.0);
    weaponPivot.add(coaxMuzzle);
  }

  // Unused dummy pivots to satisfy R6Rig interface cleanly
  const dummy = () => new THREE.Group();
  return {
    rootPivot,
    torsoPivot,
    headPivot: dummy(),
    leftArmPivot: dummy(),
    rightArmPivot: dummy(),
    leftLegPivot: dummy(),
    rightLegPivot: dummy(),
    weaponPivot,
    muzzlePoint,
    muzzleFlash,
    weaponKind: 'none',
    isTank: true,
    turretPivot,
    coaxMuzzle,
  };
}

export function createEnemyModel(type: EnemyType): R6Rig {
  if (type === 'armored_truck') {
    const rootPivot = new THREE.Group();
    const torsoPivot = new THREE.Group();
    torsoPivot.position.set(0, 1.0, 0);
    rootPivot.add(torsoPivot);

    const chassisMat = mat(0x3a3f3a, 0.62, 0.38);
    const armorMat = mat(0x564642, 0.55, 0.42);
    const glassMat = mat(0x222933, 0.15, 0.85, { emissive: 0x4d1717, emissiveIntensity: 0.35 });
    const tireMat = mat(0x181a1c, 0.92, 0.05);

    const body = addShadow(new THREE.Mesh(new THREE.BoxGeometry(2.0, 1.1, 3.6), armorMat));
    body.position.set(0, 0.2, 0);
    const cab = addShadow(new THREE.Mesh(new THREE.BoxGeometry(1.86, 0.82, 1.75), chassisMat));
    cab.position.set(0, 1.05, 0.42);
    const windshield = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.42, 0.1), glassMat);
    windshield.position.set(0, 1.06, 1.31);
    const bumper = addShadow(new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.4, 0.35), mat(0x232629, 0.5, 0.6)));
    bumper.position.set(0, -0.08, 1.85);
    const headlightL = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.18, 0.08), mat(0xffe082, 0.1, 0, { emissive: 0xffb300, emissiveIntensity: 1.5 }));
    headlightL.position.set(-0.68, 0.24, 1.82);
    const headlightR = headlightL.clone();
    headlightR.position.x = 0.68;
    torsoPivot.add(body, cab, windshield, bumper, headlightL, headlightR);

    // Roof turret pivot
    const headPivot = new THREE.Group();
    headPivot.position.set(0, 1.55, -0.55);
    torsoPivot.add(headPivot);
    const cupola = addShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.52, 0.35, 8), chassisMat));
    headPivot.add(cupola);
    const weaponPivot = new THREE.Group();
    weaponPivot.position.set(0, 0.18, 0.1);
    headPivot.add(weaponPivot);
    const gun = addShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, 1.15, 8), mat(0x1f2428, 0.4, 0.7)));
    gun.rotation.x = Math.PI / 2;
    gun.position.set(0, 0, 0.55);
    weaponPivot.add(gun);

    const muzzlePoint = new THREE.Object3D();
    muzzlePoint.position.set(0, 0, 1.18);
    weaponPivot.add(muzzlePoint);
    const muzzleFlash = makeMuzzleFlash(0xff8a65, 0.34);
    muzzlePoint.add(muzzleFlash);

    // Roof hatch, taillights & exhaust stack
    part(torsoPivot, 0.62, 0.1, 0.56, 0.38, 1.49, 0.45, chassisMat, false, true);
    const tlMat = sMat(0xef4444, 0.18, 0.1, 0xdc2626, 1.2);
    part(torsoPivot, 0.28, 0.14, 0.08, -0.68, 0.18, -1.82, tlMat, false, true);
    part(torsoPivot, 0.28, 0.14, 0.08, 0.68, 0.18, -1.82, tlMat, false, true);
    const exh = addShadow(new THREE.Mesh(sCyl(0.07, 0.08, 0.95, 6), sMat(0x232629, 0.5, 0.6)));
    exh.position.set(-0.98, 1.15, -0.45);
    markDetail(exh);
    torsoPivot.add(exh);

    // 6 Wheels with steel hubs
    const wheels: THREE.Object3D[] = [];
    const wGeo = sCyl(0.48, 0.48, 0.36, 10);
    const hubGeo = sCyl(0.24, 0.24, 0.4, 8);
    const hubMat = sMat(0x64748b, 0.38, 0.65);
    for (const z of [-1.2, 0, 1.2]) {
      for (const side of [-1.06, 1.06]) {
        const w = addShadow(new THREE.Mesh(wGeo, tireMat));
        w.rotation.z = Math.PI / 2;
        w.position.set(side, 0.48, z);
        const hub = new THREE.Mesh(hubGeo, hubMat);
        hub.rotation.z = Math.PI / 2;
        hub.position.set(side, 0.48, z);
        markDetail(hub);
        rootPivot.add(w, hub);
        wheels.push(w);
      }
    }

    const dummy = new THREE.Group();
    return {
      rootPivot,
      torsoPivot,
      headPivot,
      leftArmPivot: dummy,
      rightArmPivot: dummy.clone(),
      leftLegPivot: dummy.clone(),
      rightLegPivot: dummy.clone(),
      weaponPivot,
      muzzlePoint,
      muzzleFlash,
      wheels,
    };
  }

  if (type === 'drone') {
    const rootPivot = new THREE.Group();
    const torsoPivot = new THREE.Group();
    torsoPivot.position.set(0, 3.6, 0);
    rootPivot.add(torsoPivot);

    const bodyMat = mat(0x2d333b, 0.45, 0.65);
    const accentMat = mat(0xdc2626, 0.4, 0.3, { emissive: 0x7f1d1d, emissiveIntensity: 0.7 });

    const hull = addShadow(new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.65, 1.8), bodyMat));
    const nose = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.36, 0.55), accentMat));
    nose.position.set(0, -0.05, 0.95);
    const tail = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.28, 1.4), bodyMat));
    tail.position.set(0, 0.1, -1.55);
    const fin = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.75, 0.5), accentMat));
    fin.position.set(0, 0.35, -2.1);
    torsoPivot.add(hull, nose, tail, fin);
    // Swept stub winglets with red wingtip nav-lights & landing skids (clear aerial silhouette)
    const tipMat = sMat(0xef4444, 0.15, 0.2, 0xdc2626, 1.6);
    for (const sx of [-1, 1]) {
      part(torsoPivot, 0.72, 0.1, 0.48, sx * 0.96, -0.06, -0.1, bodyMat, true, true);
      part(torsoPivot, 0.12, 0.12, 0.18, sx * 1.32, -0.06, -0.1, tipMat, false, true);
      part(torsoPivot, 0.08, 0.08, 1.45, sx * 0.56, -0.48, 0, bodyMat, false, true);
    }

    const rotors: THREE.Object3D[] = [];
    const mainRotor = new THREE.Group();
    mainRotor.position.set(0, 0.48, 0);
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 0.3, 6), bodyMat);
    const b1 = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.05, 0.22), mat(0x111827, 0.5, 0.5));
    b1.position.y = 0.14;
    const b2 = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.05, 3.2), mat(0x111827, 0.5, 0.5));
    b2.position.y = 0.14;
    mainRotor.add(mast, b1, b2);
    torsoPivot.add(mainRotor);
    rotors.push(mainRotor);

    const weaponPivot = new THREE.Group();
    weaponPivot.position.set(0, -0.45, 0.6);
    torsoPivot.add(weaponPivot);
    const pod = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.65, 6), bodyMat);
    pod.rotation.x = Math.PI / 2;
    weaponPivot.add(pod);
    const muzzlePoint = new THREE.Object3D();
    muzzlePoint.position.set(0, 0, 0.42);
    weaponPivot.add(muzzlePoint);
    const muzzleFlash = makeMuzzleFlash(0xff6b6b, 0.28);
    muzzlePoint.add(muzzleFlash);

    const dummy = new THREE.Group();
    return {
      rootPivot,
      torsoPivot,
      headPivot: dummy,
      leftArmPivot: dummy.clone(),
      rightArmPivot: dummy.clone(),
      leftLegPivot: dummy.clone(),
      rightLegPivot: dummy.clone(),
      weaponPivot,
      muzzlePoint,
      muzzleFlash,
      rotors,
    };
  }

  if (type === 'emp_drone') {
    const rootPivot = new THREE.Group();
    const torsoPivot = new THREE.Group();
    torsoPivot.position.set(0, 3.85, 0);
    rootPivot.add(torsoPivot);

    const chassisMat = mat(0x1f2937, 0.36, 0.72);
    const coilMat = mat(0x38bdf8, 0.14, 0.45, { emissive: 0x0ea5e9, emissiveIntensity: 1.7 });
    const trimMat = mat(0x334155, 0.45, 0.6);

    const core = addShadow(new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.62, 1.5), chassisMat));
    const empRing = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.1, 8, 18), coilMat);
    empRing.rotation.x = Math.PI / 2;
    empRing.position.y = -0.18;
    const emitter = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.38, 0.38, 10), coilMat);
    emitter.position.y = -0.45;
    torsoPivot.add(core, empRing, emitter);

    // 4 twin-blade quad rotors
    const rotors: THREE.Object3D[] = [];
    const offsets: [number, number][] = [
      [-1.12, -1.0],
      [1.12, -1.0],
      [-1.12, 1.0],
      [1.12, 1.0],
    ];
    for (const [ox, oz] of offsets) {
      const arm = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.14, 1.25), trimMat);
      arm.position.set(ox * 0.52, 0.08, oz * 0.52);
      arm.rotation.y = Math.atan2(ox, oz);
      torsoPivot.add(arm);

      const shroud = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.06, 6, 14), coilMat);
      shroud.rotation.x = Math.PI / 2;
      shroud.position.set(ox, 0.16, oz);
      torsoPivot.add(shroud);

      const rotor = new THREE.Group();
      rotor.position.set(ox, 0.18, oz);
      const b1 = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.04, 0.12), mat(0x0f172a, 0.5, 0.5));
      const b2 = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.04, 0.84), mat(0x0f172a, 0.5, 0.5));
      rotor.add(b1, b2);
      torsoPivot.add(rotor);
      rotors.push(rotor);
    }

    const weaponPivot = new THREE.Group();
    weaponPivot.position.set(0, -0.58, 0.55);
    torsoPivot.add(weaponPivot);
    const pod = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.58, 6), trimMat);
    pod.rotation.x = Math.PI / 2;
    weaponPivot.add(pod);
    const muzzlePoint = new THREE.Object3D();
    muzzlePoint.position.set(0, 0, 0.36);
    weaponPivot.add(muzzlePoint);
    const muzzleFlash = makeMuzzleFlash(0x38bdf8, 0.3);
    muzzlePoint.add(muzzleFlash);

    const dummy = new THREE.Group();
    return {
      rootPivot,
      torsoPivot,
      headPivot: dummy,
      leftArmPivot: dummy.clone(),
      rightArmPivot: dummy.clone(),
      leftLegPivot: dummy.clone(),
      rightLegPivot: dummy.clone(),
      weaponPivot,
      muzzlePoint,
      muzzleFlash,
      rotors,
    };
  }

  if (type === 'boss') {
    const rig = createR6Rig({
      skin: 0x3b3f45,
      torso: 0x26292e,
      legs: 0x1e2024,
      helmet: 0x7f1d1d,
      vest: 0x3f1d1d,
      visor: 0xef4444,
      visorEmissive: 0xef4444,
      backpack: 0x181a1d,
      weapon: 'heavy_cannon',
      scale: 2.35,
    });
    // Glowing chest core on boss
    const core = new THREE.Mesh(
      new THREE.BoxGeometry(0.38, 0.34, 0.14),
      mat(0xef4444, 0.15, 0.2, { emissive: 0xef4444, emissiveIntensity: 1.9 })
    );
    core.position.set(0, 0.08, 0.27);
    rig.torsoPivot.add(core);

    // Shoulder armor pauldrons, rear exhaust stacks & glowing furnace belt
    const pMat = sMat(0x991b1b, 0.4, 0.55);
    const steelMat = sMat(0x27272a, 0.38, 0.72);
    const pL = addShadow(new THREE.Mesh(sBox(0.46, 0.34, 0.58), pMat));
    pL.position.set(-0.62, 0.48, 0);
    const pR = pL.clone();
    pR.position.x = 0.62;
    rig.torsoPivot.add(pL, pR);
    for (const sx of [-0.34, 0.34]) {
      const stack = addShadow(new THREE.Mesh(sCyl(0.08, 0.1, 0.55, 6), steelMat));
      stack.position.set(sx, 0.62, -0.34);
      markDetail(stack);
      rig.torsoPivot.add(stack);
    }
    part(rig.headPivot, 0.1, 0.24, 0.1, -0.36, 0.56, 0, pMat, false, true);
    part(rig.headPivot, 0.1, 0.24, 0.1, 0.36, 0.56, 0, pMat, false, true);
    part(rig.torsoPivot, 0.26, 0.14, 0.08, 0, -0.36, 0.3, sMat(0xef4444, 0.15, 0.2, 0xdc2626, 1.5), false, true);
    return rig;
  }

  if (type === 'stealth') {
    const rig = createR6Rig({
      skin: 0x1e242b,
      torso: 0x111827,
      legs: 0x0f172a,
      helmet: 0x0b0f16,
      visor: 0xef4444,
      visorEmissive: 0xdc2626,
      weapon: 'pistol',
      stealth: true,
      scale: 1.0,
    });
    // Low-profile stealth shoulder fins & rear optical unit
    const fMat = sMat(0x1f2937, 0.35, 0.6);
    part(rig.torsoPivot, 0.24, 0.12, 0.54, -0.46, 0.42, -0.18, fMat, false, true);
    part(rig.torsoPivot, 0.24, 0.12, 0.54, 0.46, 0.42, -0.18, fMat, false, true);
    part(rig.headPivot, 0.42, 0.08, 0.06, 0, 0.36, -0.36, sMat(0xef4444, 0.15, 0.2, 0xdc2626, 1.3), false, true);
    return rig;
  }

  if (type === 'scout') {
    const rig = createR6Rig({
      skin: 0xe6b892,
      torso: 0x8f2d2d,
      legs: 0x3b2c2c,
      headband: 0xdc2626,
      weapon: 'none',
      scale: 0.92,
    });
    // Light courier pack & trailing headband tail for fast silhouette read
    part(rig.torsoPivot, 0.54, 0.44, 0.24, 0, 0.06, -0.34, sMat(0x451a1a, 0.78, 0.1), true, true);
    part(rig.headPivot, 0.16, 0.08, 0.42, 0, 0.46, -0.48, sMat(0xdc2626, 0.6, 0.08), false, true);
    return rig;
  }

  if (type === 'pmc_contractor') {
    const rig = createR6Rig({
      skin: 0xd8b18c,
      torso: 0x2f353d,
      legs: 0x8f7d5f,
      helmet: 0x23282e,
      vest: 0x7c6a4d,
      visor: 0x334155,
      backpack: 0x262b32,
      weapon: 'rifle',
      scale: 1.02,
    });
    return rig;
  }

  if (type === 'pmc_recon') {
    return createR6Rig({
      skin: 0x1e242b,
      torso: 0x20272e,
      legs: 0x171c22,
      helmet: 0x1a2026,
      vest: 0x3c372c,
      nvg: true,
      backpack: 0x181d23,
      weapon: 'dmr',
      stealth: true,
      scale: 1.02,
    });
  }

  if (type === 'pmc_breacher') {
    const rig = createR6Rig({
      skin: 0x475569,
      torso: 0x1f252c,
      legs: 0x262c34,
      helmet: 0x15191e,
      vest: 0x6b5d44,
      visor: 0xf59e0b,
      visorEmissive: 0xd97706,
      backpack: 0x1a1f24,
      shield: true,
      weapon: 'pistol',
      scale: 1.12,
    });
    const pMat = mat(0x374151, 0.45, 0.55);
    const pL = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.28, 0.48), pMat));
    pL.position.set(-0.62, 0.42, 0);
    const pR = pL.clone();
    pR.position.x = 0.62;
    rig.torsoPivot.add(pL, pR);
    return rig;
  }

  // --- ELITE DIFFICULTY: 3 Rival Mercenary Companies + Boss + Traitor ---
  if (type === 'syn_assassin') {
    return createR6Rig({
      skin: 0x181326,
      torso: 0x0f0c1d,
      legs: 0x090712,
      helmet: 0x1b1530,
      vest: 0x2e1065,
      visor: 0xc084fc,
      visorEmissive: 0xa855f7,
      weapon: 'smg_mp5sd',
      stealth: true,
      scale: 1.0,
    });
  }

  if (type === 'syn_flanker') {
    return createR6Rig({
      skin: 0x27273a,
      torso: 0x1e1b38,
      legs: 0x141226,
      helmet: 0x19162e,
      vest: 0x4c1d95,
      visor: 0x38bdf8,
      visorEmissive: 0x0ea5e9,
      backpack: 0x0f172a,
      weapon: 'smg_p90',
      scale: 1.04,
    });
  }

  if (type === 'iron_shielder') {
    const rig = createR6Rig({
      skin: 0x374151,
      torso: 0x334155,
      legs: 0x1f2937,
      helmet: 0x1e293b,
      vest: 0x64748b,
      visor: 0xf59e0b,
      visorEmissive: 0xf59e0b,
      backpack: 0x0f172a,
      shield: true,
      weapon: 'pistol',
      scale: 1.16,
    });
    const pMat = mat(0x94a3b8, 0.35, 0.72);
    const pL = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.3, 0.5), pMat));
    pL.position.set(-0.64, 0.44, 0);
    const pR = pL.clone();
    pR.position.x = 0.64;
    rig.torsoPivot.add(pL, pR);
    return rig;
  }

  if (type === 'iron_rocketeer') {
    const rig = createR6Rig({
      skin: 0x475569,
      torso: 0x3b4858,
      legs: 0x1e293b,
      helmet: 0x334155,
      vest: 0xb45309,
      visor: 0xfbbf24,
      visorEmissive: 0xd97706,
      backpack: 0x1f2937,
      weapon: 'rpg',
      scale: 1.12,
    });
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.14, 0.5), mat(0xf59e0b, 0.3, 0.4, { emissive: 0xb45309, emissiveIntensity: 0.45 }));
    stripe.position.set(0, 0.08, 0);
    rig.torsoPivot.add(stripe);
    return rig;
  }

  if (type === 'iron_mech') {
    const rig = createR6Rig({
      skin: 0x334155,
      torso: 0x263140,
      legs: 0x1e293b,
      helmet: 0x475569,
      vest: 0xd97706,
      visor: 0xfbbf24,
      visorEmissive: 0xf59e0b,
      backpack: 0x111827,
      weapon: 'heavy_cannon',
      scale: 1.72,
    });
    const core = new THREE.Mesh(
      new THREE.BoxGeometry(0.36, 0.34, 0.14),
      mat(0xfbbf24, 0.12, 0.25, { emissive: 0xf59e0b, emissiveIntensity: 1.8 })
    );
    core.position.set(0, 0.08, 0.28);
    const pMat = mat(0x64748b, 0.36, 0.72);
    const pL = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.36, 0.58), pMat));
    pL.position.set(-0.66, 0.48, 0);
    const pR = pL.clone();
    pR.position.x = 0.66;
    rig.torsoPivot.add(core, pL, pR);
    return rig;
  }

  if (type === 'vulture_gunship') {
    const rootPivot = new THREE.Group();
    const torsoPivot = new THREE.Group();
    torsoPivot.position.set(0, 3.75, 0);
    rootPivot.add(torsoPivot);

    const hullMat = mat(0x7f1d1d, 0.4, 0.55);
    const darkMat = mat(0x18181b, 0.5, 0.55);
    const goldMat = mat(0xfbbf24, 0.25, 0.8);
    const glassMat = mat(0xf43f5e, 0.12, 0.82, { emissive: 0xe11d48, emissiveIntensity: 0.9 });

    const hull = addShadow(new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.74, 2.7), hullMat));
    const canopy = addShadow(new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.44, 0.96), glassMat));
    canopy.position.set(0, 0.15, 1.1);
    const wings = addShadow(new THREE.Mesh(new THREE.BoxGeometry(3.9, 0.15, 0.72), darkMat));
    wings.position.set(0, -0.04, 0.14);
    const trimL = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.2, 0.82), goldMat));
    trimL.position.set(-1.72, -0.02, 0.14);
    const trimR = trimL.clone();
    trimR.position.x = 1.72;
    const tail = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.32, 1.95), darkMat));
    tail.position.set(0, 0.12, -2.0);
    const vFin = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.96, 0.62), hullMat));
    vFin.position.set(0, 0.52, -2.85);
    torsoPivot.add(hull, canopy, wings, trimL, trimR, tail, vFin);

    const rotors: THREE.Object3D[] = [];
    const mainRotor = new THREE.Group();
    mainRotor.position.set(0, 0.52, 0);
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 0.32, 6), darkMat);
    const b1 = new THREE.Mesh(new THREE.BoxGeometry(4.3, 0.05, 0.24), darkMat);
    b1.position.y = 0.14;
    const b2 = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.05, 4.3), darkMat);
    b2.position.y = 0.14;
    mainRotor.add(mast, b1, b2);
    torsoPivot.add(mainRotor);
    rotors.push(mainRotor);

    const weaponPivot = new THREE.Group();
    weaponPivot.position.set(0, -0.5, 1.15);
    torsoPivot.add(weaponPivot);
    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.1, 1.0, 6), goldMat);
    barrel.rotation.x = Math.PI / 2;
    weaponPivot.add(barrel);
    const muzzlePoint = new THREE.Object3D();
    muzzlePoint.position.set(0, 0, 0.56);
    weaponPivot.add(muzzlePoint);
    const muzzleFlash = makeMuzzleFlash(0xf43f5e, 0.36);
    muzzlePoint.add(muzzleFlash);

    const dummy = new THREE.Group();
    return {
      rootPivot,
      torsoPivot,
      headPivot: dummy,
      leftArmPivot: dummy.clone(),
      rightArmPivot: dummy.clone(),
      leftLegPivot: dummy.clone(),
      rightLegPivot: dummy.clone(),
      weaponPivot,
      muzzlePoint,
      muzzleFlash,
      rotors,
    };
  }

  if (type === 'vulture_commander') {
    const rig = createR6Rig({
      skin: 0xd6b092,
      torso: 0x7f1d1d,
      legs: 0x18181b,
      helmet: 0x450a0a,
      vest: 0x991b1b,
      visor: 0xfbbf24,
      visorEmissive: 0xd97706,
      backpack: 0x1f2937,
      weapon: 'dmr',
      scale: 1.26,
    });
    const crest = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.24, 0.58), mat(0xfbbf24, 0.25, 0.85, { emissive: 0xb45309, emissiveIntensity: 0.45 }));
    crest.position.set(0, 0.62, 0);
    rig.headPivot.add(crest);
    const epL = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.16, 0.44), mat(0xfbbf24, 0.25, 0.82)));
    epL.position.set(-0.56, 0.42, 0);
    const epR = epL.clone();
    epR.position.x = 0.56;
    rig.torsoPivot.add(epL, epR);
    return rig;
  }

  if (type === 'elite_warlord') {
    const rig = createR6Rig({
      skin: 0x1f242d,
      torso: 0x0f0b17,
      legs: 0x111018,
      helmet: 0x450a0a,
      vest: 0x1f1224,
      visor: 0xf43f5e,
      visorEmissive: 0xf43f5e,
      backpack: 0x09070d,
      weapon: 'heavy_cannon',
      scale: 2.8,
    });
    // Triumvirate 3-company chest cores (Syndicate Violet, Ironclad Amber, Vultures Crimson)
    const c1 = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.34, 0.14), mat(0xa855f7, 0.1, 0.2, { emissive: 0xa855f7, emissiveIntensity: 2.0 }));
    c1.position.set(-0.2, 0.08, 0.28);
    const c2 = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.34, 0.14), mat(0xf59e0b, 0.1, 0.2, { emissive: 0xf59e0b, emissiveIntensity: 2.0 }));
    c2.position.set(0, 0.08, 0.28);
    const c3 = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.34, 0.14), mat(0xf43f5e, 0.1, 0.2, { emissive: 0xf43f5e, emissiveIntensity: 2.0 }));
    c3.position.set(0.2, 0.08, 0.28);
    const pMat = mat(0x991b1b, 0.35, 0.65);
    const pL = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.42, 0.64), pMat));
    pL.position.set(-0.68, 0.52, 0);
    const pR = pL.clone();
    pR.position.x = 0.68;
    const crown = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.24, 0.68), mat(0xfbbf24, 0.2, 0.9, { emissive: 0xb45309, emissiveIntensity: 0.7 }));
    crown.position.set(0, 0.62, 0);
    rig.headPivot.add(crown);
    rig.torsoPivot.add(c1, c2, c3, pL, pR);
    return rig;
  }

  if (type === 'traitor_unit') {
    const rig = createR6Rig({
      skin: 0xd8b18c,
      torso: 0x7f1d1d,
      legs: 0x261414,
      helmet: 0x450a0a,
      vest: 0xb91c1c,
      visor: 0xff2b4f,
      visorEmissive: 0xff1133,
      backpack: 0x2b0a0a,
      weapon: 'rifle',
      scale: 1.04,
    });
    const band = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.1, 0.64), mat(0xef4444, 0.2, 0.3, { emissive: 0xef4444, emissiveIntensity: 1.3 }));
    band.position.set(0, 0.46, 0);
    rig.headPivot.add(band);
    return rig;
  }

  if (type === 'globex_shock') {
    const rig = createR6Rig({
      skin: 0x1e293b,
      torso: 0xe2e8f0,
      legs: 0x0f172a,
      helmet: 0xf1f5f9,
      vest: 0x111827,
      visor: 0xef4444,
      visorEmissive: 0xdc2626,
      backpack: 0x991b1b,
      weapon: 'rifle',
      scale: 1.08,
    });
    const stripe = new THREE.Mesh(
      new THREE.BoxGeometry(0.96, 0.16, 0.56),
      mat(0xdc2626, 0.25, 0.4, { emissive: 0x7f1d1d, emissiveIntensity: 0.45 })
    );
    stripe.position.set(0, 0.18, 0.02);
    rig.torsoPivot.add(stripe);
    return rig;
  }

  if (type === 'globex_stalker') {
    const rig = createR6Rig({
      skin: 0x0f172a,
      torso: 0x111827,
      legs: 0x090d16,
      helmet: 0xe2e8f0,
      vest: 0xdc2626,
      visor: 0xff2b4f,
      visorEmissive: 0xef4444,
      backpack: 0x1e293b,
      weapon: 'pistol',
      scale: 1.02,
    });
    applyAssassinHood(rig, 0x0f172a, 0xdc2626);
    attachBarrelSuppressor(rig.weaponPivot, 0.46, 0.36, 0.042);
    applyCloakShimmer(rig, 0.4);
    return rig;
  }

  if (type === 'globex_gunship') {
    const rootPivot = new THREE.Group();
    const torsoPivot = new THREE.Group();
    torsoPivot.position.set(0, 3.85, 0);
    rootPivot.add(torsoPivot);

    const whiteMat = mat(0xe2e8f0, 0.3, 0.55);
    const blackMat = mat(0x0f172a, 0.45, 0.65);
    const redMat = mat(0xdc2626, 0.25, 0.4, { emissive: 0x7f1d1d, emissiveIntensity: 0.55 });
    const glassMat = mat(0xef4444, 0.15, 0.85, { emissive: 0xdc2626, emissiveIntensity: 1.1 });

    const hull = addShadow(new THREE.Mesh(new THREE.BoxGeometry(1.65, 0.84, 2.85), whiteMat));
    const nose = addShadow(new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.52, 1.05), blackMat));
    nose.position.set(0, -0.04, 1.5);
    const canopy = addShadow(new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.36, 0.72), glassMat));
    canopy.position.set(0, 0.28, 1.1);
    const wing = addShadow(new THREE.Mesh(new THREE.BoxGeometry(4.1, 0.18, 0.9), blackMat));
    wing.position.set(0, 0.06, 0.1);
    const trimL = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.22, 0.96), redMat);
    trimL.position.set(-1.55, 0.06, 0.1);
    const trimR = trimL.clone();
    trimR.position.x = 1.55;
    const rotorL = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.06, 0.2), blackMat);
    rotorL.position.set(-1.9, 0.34, 0.1);
    const rotorR = rotorL.clone();
    rotorR.position.x = 1.9;
    const tail = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.36, 1.9), whiteMat));
    tail.position.set(0, 0.16, -2.05);
    const fin = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.95, 0.62), redMat));
    fin.position.set(0, 0.58, -2.75);
    torsoPivot.add(hull, nose, canopy, wing, trimL, trimR, rotorL, rotorR, tail, fin);

    const dummyPivot = new THREE.Group();
    const muzzlePoint = new THREE.Object3D();
    muzzlePoint.position.set(0, 3.6, 1.95);
    rootPivot.add(muzzlePoint);
    const muzzleFlash = new THREE.Mesh(
      new THREE.SphereGeometry(0.28, 8, 8),
      new THREE.MeshBasicMaterial({ color: 0xff4444 })
    );
    muzzleFlash.visible = false;
    muzzlePoint.add(muzzleFlash);
    return {
      rootPivot,
      headPivot: dummyPivot,
      torsoPivot,
      leftArmPivot: dummyPivot,
      rightArmPivot: dummyPivot,
      leftLegPivot: dummyPivot,
      rightLegPivot: dummyPivot,
      weaponPivot: dummyPivot,
      muzzlePoint,
      muzzleFlash,
      rotors: [rotorL, rotorR],
    };
  }

  if (type === 'globex_tank') {
    const rootPivot = new THREE.Group();
    const torsoPivot = new THREE.Group();
    rootPivot.add(torsoPivot);

    const whiteMat = mat(0xe2e8f0, 0.32, 0.55);
    const blackMat = mat(0x0f172a, 0.55, 0.6);
    const redMat = mat(0xdc2626, 0.28, 0.42, { emissive: 0x7f1d1d, emissiveIntensity: 0.45 });
    const hull = addShadow(new THREE.Mesh(new THREE.BoxGeometry(2.55, 0.85, 3.85), whiteMat));
    hull.position.y = 0.72;
    const trackL = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.76, 4.15), blackMat));
    trackL.position.set(-1.26, 0.42, 0);
    const trackR = trackL.clone();
    trackR.position.x = 1.26;
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(2.62, 0.16, 1.2), redMat);
    stripe.position.set(0, 0.92, 1.25);

    const headPivot = new THREE.Group();
    headPivot.position.set(0, 1.38, -0.1);
    const turret = addShadow(new THREE.Mesh(new THREE.BoxGeometry(1.72, 0.74, 1.95), blackMat));
    const cap = addShadow(new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.26, 1.4), whiteMat));
    cap.position.set(0, 0.42, -0.05);
    const barrel = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.32, 2.75), blackMat));
    barrel.position.set(0, 0.08, 1.85);
    const muzzleRing = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.42, 0.26), redMat);
    muzzleRing.position.set(0, 0.08, 3.12);
    headPivot.add(turret, cap, barrel, muzzleRing);

    const muzzlePoint = new THREE.Object3D();
    muzzlePoint.position.set(0, 0.08, 3.3);
    headPivot.add(muzzlePoint);
    const muzzleFlash = new THREE.Mesh(
      new THREE.SphereGeometry(0.45, 8, 8),
      new THREE.MeshBasicMaterial({ color: 0xff5533 })
    );
    muzzleFlash.visible = false;
    muzzlePoint.add(muzzleFlash);
    torsoPivot.add(hull, trackL, trackR, stripe, headPivot);
    // Road wheels, headlights, taillights, hatch & antenna
    const hubMat = sMat(0x64748b, 0.35, 0.68);
    const hubGeo = sCyl(0.24, 0.24, 0.14, 8);
    const hlMat = sMat(0xfef08a, 0.12, 0.1, 0xfbbf24, 1.5);
    for (const sx of [-1, 1]) {
      for (const wz of [-1.45, -0.48, 0.48, 1.45]) {
        const hub = new THREE.Mesh(hubGeo, hubMat);
        hub.rotation.z = Math.PI / 2;
        hub.position.set(sx * 1.52, 0.34, wz);
        markDetail(hub);
        torsoPivot.add(hub);
      }
      part(torsoPivot, 0.28, 0.14, 0.08, sx * 0.72, 0.88, 1.94, hlMat, false, true);
      part(torsoPivot, 0.28, 0.14, 0.08, sx * 0.72, 0.88, -1.94, redMat, false, true);
    }
    part(headPivot, 0.48, 0.1, 0.48, -0.34, 0.56, -0.25, blackMat, false, true);
    const ant = new THREE.Mesh(sCyl(0.025, 0.03, 1.25, 6), blackMat);
    ant.position.set(-0.7, 0.86, -0.82);
    markDetail(ant);
    headPivot.add(ant);
    const dummy = new THREE.Group();
    return {
      rootPivot,
      headPivot,
      torsoPivot,
      leftArmPivot: dummy,
      rightArmPivot: dummy,
      leftLegPivot: dummy,
      rightLegPivot: dummy,
      weaponPivot: headPivot,
      muzzlePoint,
      muzzleFlash,
    };
  }

  if (type === 'globex_overlord') {
    const rig = createR6Rig({
      skin: 0x0f172a,
      torso: 0xf1f5f9,
      legs: 0x0b0f17,
      helmet: 0xf8fafc,
      vest: 0x0f172a,
      visor: 0xff1133,
      visorEmissive: 0xdc2626,
      backpack: 0x7f1d1d,
      weapon: 'heavy_cannon',
      scale: 3.1,
    });
    const core = new THREE.Mesh(
      new THREE.BoxGeometry(0.44, 0.44, 0.18),
      mat(0xef4444, 0.1, 0.3, { emissive: 0xdc2626, emissiveIntensity: 2.2 })
    );
    core.position.set(0, 0.08, 0.3);
    const pMat = mat(0xdc2626, 0.25, 0.55);
    const pL = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.52, 0.72), pMat));
    pL.position.set(-0.76, 0.58, 0);
    const pR = pL.clone();
    pR.position.x = 0.76;
    const crown = new THREE.Mesh(
      new THREE.BoxGeometry(0.76, 0.28, 0.74),
      mat(0x111827, 0.2, 0.85, { emissive: 0xdc2626, emissiveIntensity: 0.9 })
    );
    crown.position.set(0, 0.65, 0);
    const fin = new THREE.Mesh(
      new THREE.BoxGeometry(0.18, 0.42, 0.68),
      mat(0xef4444, 0.2, 0.5, { emissive: 0xdc2626, emissiveIntensity: 1.5 })
    );
    fin.position.set(0, 0.92, -0.04);
    rig.headPivot.add(crown, fin);
    rig.torsoPivot.add(core, pL, pR);
    return rig;
  }

  if (
    type === 'mire_shambler' ||
    type === 'mire_stalker' ||
    type === 'mire_brute' ||
    type === 'mire_spitter' ||
    type === 'mire_leviathan' ||
    type === 'harbor_leviathan'
  ) {
    if (type === 'harbor_leviathan') {
      const rig = createR6Rig({
        skin: 0x0e2a40,
        torso: 0x0b1f33,
        legs: 0x081726,
        helmet: 0x112d47,
        vest: 0x0f3b5c,
        visor: 0x38bdf8,
        visorEmissive: 0x00d2ff,
        backpack: 0x0c3452,
        weapon: 'heavy_cannon',
        scale: 3.1,
      });
      const finMat = mat(0x0284c7, 0.3, 0.4, { emissive: 0x38bdf8, emissiveIntensity: 1.5 });
      const armorMat = mat(0x163854, 0.36, 0.72);
      const ventMat = mat(0x38bdf8, 0.2, 0.25, { emissive: 0x0ea5e9, emissiveIntensity: 1.2 });
      const phaseVents: THREE.Mesh[] = [];
      // Dorsal sea-dreadnought fins, heavy flank sponsons & overdrive vents
      for (const side of [-1, 1]) {
        const fin = addShadow(new THREE.Mesh(new THREE.ConeGeometry(0.28, 1.35, 5), finMat));
        fin.position.set(side * 0.72, 0.75, -0.15);
        fin.rotation.set(-0.35, 0, -side * 0.45);
        const sponson = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.56, 0.88), armorMat));
        sponson.position.set(side * 0.78, 0.14, 0.05);
        const vent = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.38, 0.42), ventMat);
        vent.position.set(side * 1.0, 0.18, -0.12);
        rig.torsoPivot.add(fin, sponson, vent);
        phaseVents.push(vent);
      }
      const crownFin = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.85, 0.95), finMat));
      crownFin.position.set(0, 0.92, -0.1);
      rig.headPivot.add(crownFin);
      rig.rootPivot.userData.phaseVents = phaseVents;
      rig.rootPivot.userData.isHoverBoss = true;
      return rig;
    }
    const isBoss = type === 'mire_leviathan';
    const isBrute = type === 'mire_brute';
    const isStalker = type === 'mire_stalker';
    const isSpitter = type === 'mire_spitter';
    const scale = isBoss ? 2.95 : isBrute ? 1.65 : isSpitter ? 1.25 : isStalker ? 1.05 : 1.15;
    const slimeGlow = isBoss ? 0x22c55e : isSpitter ? 0xa3e635 : isStalker ? 0x2dd4bf : 0x4ade80;
    const rig = createR6Rig({
      skin: isStalker ? 0x164e43 : isBoss ? 0x143326 : 0x2d4a35,
      torso: isSpitter ? 0x365314 : isBoss ? 0x0f291e : 0x1f3626,
      legs: 0x18261c,
      helmet: isBoss ? 0x0f291e : isBrute ? 0x2a3b2e : undefined,
      vest: isBrute || isBoss ? 0x111a14 : 0x28362a,
      visor: slimeGlow,
      visorEmissive: slimeGlow,
      backpack: isSpitter || isBoss ? 0x3f6212 : undefined,
      weapon: isSpitter || isBoss ? 'heavy_cannon' : 'none',
      scale,
    });
    const pustuleMat = mat(slimeGlow, 0.22, 0.15, {
      emissive: slimeGlow,
      emissiveIntensity: isBoss ? 1.8 : 1.25,
    });
    const labTankMat = mat(0x94a3b8, 0.35, 0.72);
    // Glowing dorsal bio-spines / mutated lab experiment canisters
    const spineCount = isBoss ? 5 : isBrute ? 3 : 2;
    for (let i = 0; i < spineCount; i++) {
      const h = (isBoss ? 0.52 : 0.26) + (i % 2) * 0.14;
      const spine = new THREE.Mesh(new THREE.ConeGeometry(0.11, h, 5), pustuleMat);
      spine.position.set(
        (i - (spineCount - 1) / 2) * (isBoss ? 0.24 : 0.2),
        0.52 + h * 0.35,
        -0.28
      );
      spine.rotation.x = -0.35;
      rig.torsoPivot.add(spine);
    }
    // Mutated toxic core orb on chest
    const bioCore = new THREE.Mesh(new THREE.OctahedronGeometry(isBoss ? 0.32 : 0.16, 0), pustuleMat);
    bioCore.position.set(0, 0.1, 0.32);
    rig.torsoPivot.add(bioCore);

    if (isSpitter || isBoss) {
      // Cracked glass containment tank strapped to back glowing with radioactive ooze
      const tankCap = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.1, 10), labTankMat);
      tankCap.position.set(0, 0.42, -0.44);
      const tankFluid = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.58, 10), pustuleMat);
      tankFluid.position.set(0, 0.1, -0.44);
      rig.torsoPivot.add(tankFluid, tankCap);
    }

    if (isBoss) {
      // Massive mutant shoulder growths & toxic crown fins
      for (const sx of [-0.78, 0.78]) {
        const pauldron = addShadow(new THREE.Mesh(new THREE.DodecahedronGeometry(0.42, 0), mat(0x1f3a2c, 0.55, 0.25)));
        pauldron.position.set(sx, 0.54, 0.04);
        rig.torsoPivot.add(pauldron);
        const orb = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 8), pustuleMat);
        orb.position.set(sx * 1.12, 0.74, 0.12);
        rig.torsoPivot.add(orb);
      }
      const jawHornL = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.48, 5), pustuleMat);
      jawHornL.position.set(-0.34, 0.58, 0.18);
      jawHornL.rotation.set(0.3, 0, 0.5);
      const jawHornR = jawHornL.clone();
      jawHornR.position.x = 0.34;
      jawHornR.rotation.z = -0.5;
      rig.headPivot.add(jawHornL, jawHornR);
    }
    if (isStalker) {
      // Semi-translucent cloaked swamp shimmer
      rig.rootPivot.traverse((ch) => {
        if ((ch as THREE.Mesh).isMesh) {
          const m = (ch as THREE.Mesh).material as THREE.MeshStandardMaterial;
          if (m && m.transparent === false) {
            const clone = m.clone();
            clone.transparent = true;
            clone.opacity = 0.58;
            (ch as THREE.Mesh).material = clone;
          }
        }
      });
    }
    return rig;
  }

  if (type === 'pmc_gunship') {
    const rootPivot = new THREE.Group();
    const torsoPivot = new THREE.Group();
    torsoPivot.position.set(0, 3.7, 0);
    rootPivot.add(torsoPivot);

    const hullMat = mat(0x1f252b, 0.42, 0.68);
    const tanMat = mat(0x8c7858, 0.58, 0.28);
    const glassMat = mat(0xf59e0b, 0.16, 0.8, { emissive: 0xb45309, emissiveIntensity: 0.7 });
    const darkMat = mat(0x111827, 0.55, 0.5);

    const hull = addShadow(new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.76, 2.55), hullMat));
    const canopy = addShadow(new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.46, 0.92), glassMat));
    canopy.position.set(0, 0.16, 1.08);
    const wings = addShadow(new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.16, 0.78), tanMat));
    wings.position.set(0, -0.05, 0.18);
    const podL = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.36, 0.9), darkMat));
    podL.position.set(-1.55, -0.22, 0.24);
    const podR = podL.clone();
    podR.position.x = 1.55;
    const tail = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.34, 1.85), hullMat));
    tail.position.set(0, 0.12, -1.95);
    const vFin = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.9, 0.6), tanMat));
    vFin.position.set(0, 0.48, -2.75);
    torsoPivot.add(hull, canopy, wings, podL, podR, tail, vFin);

    const rotors: THREE.Object3D[] = [];
    const mainRotor = new THREE.Group();
    mainRotor.position.set(0, 0.52, 0);
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 0.32, 6), darkMat);
    const b1 = new THREE.Mesh(new THREE.BoxGeometry(4.1, 0.05, 0.24), darkMat);
    b1.position.y = 0.14;
    const b2 = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.05, 4.1), darkMat);
    b2.position.y = 0.14;
    mainRotor.add(mast, b1, b2);
    torsoPivot.add(mainRotor);
    rotors.push(mainRotor);

    const weaponPivot = new THREE.Group();
    weaponPivot.position.set(0, -0.5, 1.05);
    torsoPivot.add(weaponPivot);
    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.1, 0.92, 6), darkMat);
    barrel.rotation.x = Math.PI / 2;
    weaponPivot.add(barrel);
    const muzzlePoint = new THREE.Object3D();
    muzzlePoint.position.set(0, 0, 0.52);
    weaponPivot.add(muzzlePoint);
    const muzzleFlash = makeMuzzleFlash(0xffb74d, 0.34);
    muzzlePoint.add(muzzleFlash);

    const dummy = new THREE.Group();
    return {
      rootPivot,
      torsoPivot,
      headPivot: dummy,
      leftArmPivot: dummy.clone(),
      rightArmPivot: dummy.clone(),
      leftLegPivot: dummy.clone(),
      rightLegPivot: dummy.clone(),
      weaponPivot,
      muzzlePoint,
      muzzleFlash,
      rotors,
    };
  }

  if (type === 'pmc_apc') {
    const rootPivot = new THREE.Group();
    const torsoPivot = new THREE.Group();
    torsoPivot.position.set(0, 1.0, 0);
    rootPivot.add(torsoPivot);

    const hullMat = mat(0x282f37, 0.52, 0.48);
    const tanPlate = mat(0x8c7858, 0.65, 0.24);
    const darkMat = mat(0x16191d, 0.6, 0.6);
    const tireMat = mat(0x141618, 0.92, 0.05);

    const hull = addShadow(new THREE.Mesh(new THREE.BoxGeometry(2.35, 1.12, 4.45), hullMat));
    hull.position.set(0, 0.18, 0);
    const skirtL = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.58, 3.85), tanPlate));
    skirtL.position.set(-1.22, 0.1, 0);
    const skirtR = skirtL.clone();
    skirtR.position.x = 1.22;
    const glacis = addShadow(new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.65, 0.9), tanPlate));
    glacis.position.set(0, 0.25, 2.35);
    glacis.rotation.x = 0.32;
    const opticL = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.16, 0.1), mat(0xf59e0b, 0.1, 0, { emissive: 0xf59e0b, emissiveIntensity: 1.5 }));
    opticL.position.set(-0.72, 0.38, 2.66);
    const opticR = opticL.clone();
    opticR.position.x = 0.72;
    torsoPivot.add(hull, skirtL, skirtR, glacis, opticL, opticR);

    const headPivot = new THREE.Group();
    headPivot.position.set(0, 0.92, -0.15);
    torsoPivot.add(headPivot);
    const turret = addShadow(new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.58, 1.65), tanPlate));
    turret.position.y = 0.18;
    const cupola = addShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.42, 0.28, 8), darkMat));
    cupola.position.set(-0.3, 0.58, -0.25);
    headPivot.add(turret, cupola);

    const weaponPivot = new THREE.Group();
    weaponPivot.position.set(0, 0.22, 0.85);
    headPivot.add(weaponPivot);
    const barrel = addShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.11, 1.75, 8), darkMat));
    barrel.rotation.x = Math.PI / 2;
    barrel.position.set(0, 0, 0.8);
    weaponPivot.add(barrel);
    const muzzlePoint = new THREE.Object3D();
    muzzlePoint.position.set(0, 0, 1.72);
    weaponPivot.add(muzzlePoint);
    const muzzleFlash = makeMuzzleFlash(0xffa726, 0.4);
    muzzlePoint.add(muzzleFlash);

    // Rear ramp door, taillights, hatch & turret whip antenna
    part(torsoPivot, 1.42, 0.74, 0.1, 0, 0.12, -2.24, darkMat, false, true);
    const tlMat = sMat(0xef4444, 0.18, 0.1, 0xdc2626, 1.3);
    part(torsoPivot, 0.24, 0.14, 0.08, -0.92, 0.38, -2.24, tlMat, false, true);
    part(torsoPivot, 0.24, 0.14, 0.08, 0.92, 0.38, -2.24, tlMat, false, true);
    part(torsoPivot, 0.56, 0.09, 0.48, 0.48, 0.75, 1.42, darkMat, false, true);
    const ant = new THREE.Mesh(sCyl(0.022, 0.028, 1.2, 6), darkMat);
    ant.position.set(0.58, 0.82, -0.68);
    markDetail(ant);
    headPivot.add(ant);

    // 8 wheels with steel hubs
    const wheels: THREE.Object3D[] = [];
    const wGeo = sCyl(0.48, 0.48, 0.38, 10);
    const hubGeo = sCyl(0.24, 0.24, 0.42, 8);
    const hubMat = sMat(0x64748b, 0.38, 0.65);
    for (const z of [-1.65, -0.55, 0.55, 1.65]) {
      for (const side of [-1.22, 1.22]) {
        const w = addShadow(new THREE.Mesh(wGeo, tireMat));
        w.rotation.z = Math.PI / 2;
        w.position.set(side, 0.48, z);
        const hub = new THREE.Mesh(hubGeo, hubMat);
        hub.rotation.z = Math.PI / 2;
        hub.position.set(side, 0.48, z);
        markDetail(hub);
        rootPivot.add(w, hub);
        wheels.push(w);
      }
    }

    const dummy = new THREE.Group();
    return {
      rootPivot,
      torsoPivot,
      headPivot,
      leftArmPivot: dummy,
      rightArmPivot: dummy.clone(),
      leftLegPivot: dummy.clone(),
      rightLegPivot: dummy.clone(),
      weaponPivot,
      muzzlePoint,
      muzzleFlash,
      wheels,
    };
  }

  if (type === 'pmc_exomech') {
    const rig = createR6Rig({
      skin: 0x334155,
      torso: 0x1e242c,
      legs: 0x262c34,
      helmet: 0x8c7858,
      vest: 0x3b424c,
      visor: 0xf59e0b,
      visorEmissive: 0xd97706,
      backpack: 0x171b20,
      weapon: 'heavy_cannon',
      scale: 1.65,
    });
    const pMat = mat(0x8c7858, 0.5, 0.42);
    const pL = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.42, 0.56), pMat));
    pL.position.set(-0.66, 0.42, 0);
    const pR = pL.clone();
    pR.position.x = 0.66;
    const sensor = new THREE.Mesh(
      new THREE.BoxGeometry(0.32, 0.18, 0.14),
      mat(0xf59e0b, 0.15, 0.3, { emissive: 0xf59e0b, emissiveIntensity: 1.4 })
    );
    sensor.position.set(0, 0.14, 0.27);
    rig.torsoPivot.add(pL, pR, sensor);
    return rig;
  }

  if (type === 'pmc_warlord') {
    const rig = createR6Rig({
      skin: 0x1e2228,
      torso: 0x14181d,
      legs: 0x242a32,
      helmet: 0x11151a,
      vest: 0x8c7858,
      visor: 0xf97316,
      visorEmissive: 0xea580c,
      backpack: 0x2b313a,
      weapon: 'heavy_cannon',
      scale: 2.55,
    });
    // Glowing Siege Titan core
    const core = new THREE.Mesh(
      new THREE.CylinderGeometry(0.22, 0.22, 0.16, 10),
      mat(0xf97316, 0.15, 0.3, { emissive: 0xea580c, emissiveIntensity: 2.0 })
    );
    core.rotation.x = Math.PI / 2;
    core.position.set(0, 0.08, 0.27);
    rig.torsoPivot.add(core);

    // Massive armored pauldrons + twin shoulder missile pods
    const pMat = mat(0x334155, 0.38, 0.65);
    const rackMat = mat(0x8c7858, 0.48, 0.38);
    const tipMat = mat(0xef4444, 0.4, 0.3, { emissive: 0x991b1b, emissiveIntensity: 0.7 });
    const phaseVents: THREE.Mesh[] = [];
    for (const side of [-1, 1]) {
      const pauldron = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.44, 0.66), pMat));
      pauldron.position.set(side * 0.66, 0.5, 0);
      const rack = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.38, 0.52), rackMat));
      rack.position.set(side * 0.66, 0.88, -0.04);
      const tip = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.2, 0.08), tipMat);
      tip.position.set(side * 0.66, 0.88, 0.24);
      const vent = new THREE.Mesh(
        new THREE.BoxGeometry(0.16, 0.34, 0.34),
        mat(0xf97316, 0.2, 0.3, { emissive: 0xea580c, emissiveIntensity: 1.1 })
      );
      vent.position.set(side * 0.55, 0.12, -0.34);
      rig.torsoPivot.add(pauldron, rack, tip, vent);
      phaseVents.push(vent);
    }
    rig.rootPivot.userData.phaseVents = phaseVents;
    return rig;
  }

  if (type === 'astral_sovereign') {
    const rig = createR6Rig({
      skin: 0x1a0f2e,
      torso: 0x120921,
      legs: 0x1d1130,
      helmet: 0x0f071c,
      vest: 0x3b1963,
      visor: 0xe879f9,
      visorEmissive: 0xd946ef,
      backpack: 0x261042,
      weapon: 'heavy_cannon',
      scale: 3.35,
    });
    const wingFrameMat = mat(0x2e1065, 0.34, 0.68);
    const wingEnergyMat = mat(0xd946ef, 0.15, 0.2, { emissive: 0xa855f7, emissiveIntensity: 2.1, transparent: true, opacity: 0.88 });
    const coreMat = mat(0xfbbf24, 0.12, 0.2, { emissive: 0xf59e0b, emissiveIntensity: 2.4 });
    const coreMesh = new THREE.Mesh(new THREE.OctahedronGeometry(0.36, 0), coreMat);
    coreMesh.position.set(0, 0.18, 0.34);
    rig.torsoPivot.add(coreMesh);

    // Curved Astral Crown horns
    for (const side of [-1, 1]) {
      const horn = addShadow(new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.85, 5), wingFrameMat));
      horn.position.set(side * 0.34, 0.68, -0.05);
      horn.rotation.set(-0.25, 0, -side * 0.48);
      rig.headPivot.add(horn);
    }

    // Destructible multi-part Left & Right Wing pivots (targetable via Dropship Cannon [E])
    const buildWing = (side: -1 | 1): THREE.Group => {
      const pivot = new THREE.Group();
      pivot.position.set(side * 0.56, 0.48, -0.35);
      const spar = addShadow(new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.22, 0.28), wingFrameMat));
      spar.position.set(side * 0.92, 0.25, 0);
      spar.rotation.z = side * 0.22;
      const tipSpar = addShadow(new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.16, 0.22), wingFrameMat));
      tipSpar.position.set(side * 2.15, 0.62, -0.08);
      tipSpar.rotation.z = side * 0.46;
      const membraneA = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.95, 0.08), wingEnergyMat.clone());
      membraneA.position.set(side * 0.95, -0.22, -0.04);
      membraneA.rotation.z = side * 0.2;
      const membraneB = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.72, 0.08), wingEnergyMat.clone());
      membraneB.position.set(side * 2.05, 0.12, -0.1);
      membraneB.rotation.z = side * 0.42;
      pivot.add(spar, tipSpar, membraneA, membraneB);
      return pivot;
    };

    const leftWing = buildWing(-1);
    const rightWing = buildWing(1);
    rig.torsoPivot.add(leftWing, rightWing);

    const phaseVents: THREE.Mesh[] = [];
    for (const side of [-1, 1]) {
      const vent = new THREE.Mesh(
        new THREE.BoxGeometry(0.18, 0.42, 0.36),
        mat(0xf59e0b, 0.18, 0.2, { emissive: 0xe879f9, emissiveIntensity: 1.5 })
      );
      vent.position.set(side * 0.58, 0.08, -0.38);
      rig.torsoPivot.add(vent);
      phaseVents.push(vent);
    }

    rig.rootPivot.userData.leftWing = leftWing;
    rig.rootPivot.userData.rightWing = rightWing;
    rig.rootPivot.userData.coreMesh = coreMesh;
    rig.rootPivot.userData.phaseVents = phaseVents;
    return rig;
  }

  // ---- Map-Specific Signature Bosses ----
  if (type === 'ironfall_warden') {
    const rig = createR6Rig({
      skin: 0x261a14,
      torso: 0x2b1d18,
      legs: 0x1e1816,
      helmet: 0x1c1411,
      vest: 0x45261a,
      visor: 0xfb923c,
      visorEmissive: 0xf97316,
      backpack: 0x3b2217,
      weapon: 'heavy_cannon',
      scale: 3.15,
    });
    const furnaceMat = mat(0xf97316, 0.2, 0.2, { emissive: 0xea580c, emissiveIntensity: 2.3 });
    const steelMat = mat(0x27272a, 0.36, 0.72);
    const slagCore = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.56, 8), furnaceMat);
    slagCore.rotation.z = Math.PI / 2;
    slagCore.position.set(0, 0.14, 0.32);
    rig.torsoPivot.add(slagCore);
    const phaseVents: THREE.Mesh[] = [];
    for (const side of [-1, 1]) {
      const stack = addShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.19, 0.95, 8), steelMat));
      stack.position.set(side * 0.44, 0.85, -0.34);
      const glow = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.18, 8), furnaceMat);
      glow.position.set(side * 0.44, 1.32, -0.34);
      const shoulder = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.45, 0.62), steelMat));
      shoulder.position.set(side * 0.72, 0.32, 0);
      rig.torsoPivot.add(stack, glow, shoulder);
      phaseVents.push(glow);
    }
    rig.rootPivot.userData.phaseVents = phaseVents;
    return rig;
  }

  if (type === 'iron_crane') {
    const rig = createR6Rig({
      skin: 0x2b2820,
      torso: 0xd97706,
      legs: 0x333538,
      helmet: 0xb45309,
      vest: 0x292524,
      visor: 0xfde047,
      visorEmissive: 0xf59e0b,
      backpack: 0x3f3f46,
      weapon: 'heavy_cannon',
      scale: 3.1,
    });
    const hazardMat = mat(0xfbbf24, 0.42, 0.36);
    const ironMat = mat(0x27272a, 0.42, 0.72);
    const phaseVents: THREE.Mesh[] = [];
    // Overhead gantry crane frame & claw jib
    const gantryBar = addShadow(new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.22, 0.34), hazardMat));
    gantryBar.position.set(0, 1.08, -0.26);
    rig.torsoPivot.add(gantryBar);
    for (const side of [-1, 1]) {
      const pylon = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.9, 0.26), ironMat));
      pylon.position.set(side * 0.68, 0.66, -0.26);
      const lamp = new THREE.Mesh(
        new THREE.BoxGeometry(0.2, 0.14, 0.18),
        mat(0xfef08a, 0.18, 0.2, { emissive: 0xf59e0b, emissiveIntensity: 2.0 })
      );
      lamp.position.set(side * 0.84, 1.24, -0.26);
      rig.torsoPivot.add(pylon, lamp);
      phaseVents.push(lamp);
    }
    const hook = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.42, 0.28), ironMat));
    hook.position.set(-0.88, -0.1, 0.56);
    rig.leftArmPivot.add(hook);
    rig.rootPivot.userData.phaseVents = phaseVents;
    return rig;
  }

  if (type === 'zero_kelvin') {
    const rig = createR6Rig({
      skin: 0x0f1f2e,
      torso: 0xe0f2fe,
      legs: 0x1e293b,
      helmet: 0x0c4a6e,
      vest: 0x38bdf8,
      visor: 0x67e8f9,
      visorEmissive: 0x22d3ee,
      backpack: 0x164e63,
      weapon: 'heavy_cannon',
      scale: 3.18,
    });
    const cryoMat = mat(0x67e8f9, 0.12, 0.18, { emissive: 0x06b6d4, emissiveIntensity: 2.1, transparent: true, opacity: 0.9 });
    const frostMat = mat(0xcbd5e1, 0.28, 0.55);
    // Frontal Cryo Riot Shield on left arm
    const shield = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.78, 1.28, 0.16), cryoMat));
    shield.position.set(-0.18, -0.2, 0.55);
    rig.leftArmPivot.add(shield);
    const phaseVents: THREE.Mesh[] = [];
    for (const side of [-1, 1]) {
      const tank = addShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.78, 10), frostMat));
      tank.position.set(side * 0.42, 0.24, -0.46);
      const band = new THREE.Mesh(new THREE.CylinderGeometry(0.175, 0.175, 0.16, 10), cryoMat);
      band.position.set(side * 0.42, 0.34, -0.46);
      rig.torsoPivot.add(tank, band);
      phaseVents.push(band);
    }
    rig.rootPivot.userData.phaseVents = phaseVents;
    return rig;
  }

  if (type === 'orbital_harbinger') {
    const rig = createR6Rig({
      skin: 0x1e1b2e,
      torso: 0xe2e8f0,
      legs: 0x1f2937,
      helmet: 0x0f172a,
      vest: 0x4338ca,
      visor: 0xc4b5fd,
      visorEmissive: 0x8b5cf6,
      backpack: 0x312e81,
      weapon: 'heavy_cannon',
      scale: 3.3,
    });
    const alloyMat = mat(0xf8fafc, 0.28, 0.62);
    const violetMat = mat(0xa78bfa, 0.15, 0.22, { emissive: 0x7c3aed, emissiveIntensity: 2.2 });
    const halo = new THREE.Mesh(new THREE.TorusGeometry(0.68, 0.055, 8, 24), violetMat);
    halo.position.set(0, 0.92, -0.48);
    rig.torsoPivot.add(halo);
    const phaseVents: THREE.Mesh[] = [];
    for (const side of [-1, 1]) {
      const fin = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.18, 1.15, 0.48), alloyMat));
      fin.position.set(side * 0.72, 0.6, -0.42);
      fin.rotation.z = -side * 0.25;
      const strip = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.76, 0.14), violetMat);
      strip.position.set(side * 0.72, 0.6, -0.16);
      strip.rotation.z = -side * 0.25;
      rig.torsoPivot.add(fin, strip);
      phaseVents.push(strip);
    }
    rig.rootPivot.userData.phaseVents = phaseVents;
    return rig;
  }

  if (type === 'war_rig_krag') {
    // Low-slung multi-turret armored highway dreadnought
    const rootPivot = new THREE.Group();
    const torsoPivot = new THREE.Group();
    torsoPivot.position.set(0, 1.0, 0);
    rootPivot.add(torsoPivot);
    const rustMat = mat(0x451a1a, 0.68, 0.42);
    const ironMat = mat(0x27272a, 0.45, 0.72);
    const glowMat = mat(0xef4444, 0.2, 0.2, { emissive: 0xdc2626, emissiveIntensity: 2.0 });
    const hull = addShadow(new THREE.Mesh(new THREE.BoxGeometry(2.85, 1.25, 4.9), rustMat));
    hull.position.set(0, 0.42, 0);
    const plow = addShadow(new THREE.Mesh(new THREE.ConeGeometry(1.75, 1.45, 4), ironMat));
    plow.rotation.x = Math.PI / 2;
    plow.rotation.y = Math.PI / 4;
    plow.scale.set(1.12, 0.52, 0.85);
    plow.position.set(0, 0.12, 2.95);
    const cab = addShadow(new THREE.Mesh(new THREE.BoxGeometry(2.1, 1.15, 1.9), ironMat));
    cab.position.set(0, 1.42, -0.65);
    const visor = new THREE.Mesh(new THREE.BoxGeometry(1.82, 0.26, 0.12), glowMat);
    visor.position.set(0, 1.56, 0.34);
    torsoPivot.add(hull, plow, cab, visor);
    // 6 heavy wheels
    for (const side of [-1, 1]) {
      for (const wz of [-1.65, 0, 1.65]) {
        const wheel = addShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.46, 12), mat(0x111318, 0.9, 0.1)));
        wheel.rotation.z = Math.PI / 2;
        wheel.position.set(side * 1.58, 0.62, wz);
        rootPivot.add(wheel);
      }
    }
    const phaseVents: THREE.Mesh[] = [];
    for (const side of [-1, 1]) {
      const turret = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.44, 0.95), ironMat));
      turret.position.set(side * 0.92, 1.32, 0.95);
      const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 1.35, 8), ironMat);
      barrel.rotation.x = Math.PI / 2;
      barrel.position.set(side * 0.92, 1.32, 1.85);
      const stack = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 1.25, 8), glowMat);
      stack.position.set(side * 1.05, 1.95, -1.65);
      torsoPivot.add(turret, barrel, stack);
      phaseVents.push(stack);
    }
    const dummy = () => new THREE.Group();
    const headPivot = dummy();
    const leftArmPivot = dummy();
    const rightArmPivot = dummy();
    const leftLegPivot = dummy();
    const rightLegPivot = dummy();
    const weaponPivot = dummy();
    const muzzlePoint = new THREE.Object3D();
    muzzlePoint.position.set(0, 1.32, 2.5);
    torsoPivot.add(headPivot, leftArmPivot, rightArmPivot, weaponPivot, muzzlePoint);
    rootPivot.add(leftLegPivot, rightLegPivot);
    const muzzleFlash = new THREE.Mesh(new THREE.SphereGeometry(0.25, 6, 6), new THREE.MeshBasicMaterial({ color: 0xfca5a5 }));
    muzzleFlash.visible = false;
    muzzlePoint.add(muzzleFlash);
    rootPivot.userData.phaseVents = phaseVents;
    return { rootPivot, torsoPivot, headPivot, leftArmPivot, rightArmPivot, leftLegPivot, rightLegPivot, weaponPivot, muzzlePoint, muzzleFlash };
  }

  if (type === 'assault_sub') {
    const rootPivot = new THREE.Group();
    const torsoPivot = new THREE.Group();
    torsoPivot.position.set(0, 1.15, 0);
    rootPivot.add(torsoPivot);
    const hullMat = mat(0x1e293b, 0.42, 0.65);
    const trimMat = mat(0x0ea5e9, 0.25, 0.35, { emissive: 0x0284c7, emissiveIntensity: 1.65 });
    const hull = addShadow(new THREE.Mesh(new THREE.CapsuleGeometry(1.18, 3.8, 6, 12), hullMat));
    hull.rotation.x = Math.PI / 2;
    hull.scale.set(1.15, 1.0, 0.78);
    hull.position.set(0, 0.2, 0);
    const sail = addShadow(new THREE.Mesh(new THREE.BoxGeometry(1.18, 1.35, 1.85), hullMat));
    sail.position.set(0, 1.18, 0.25);
    const strip = new THREE.Mesh(new THREE.BoxGeometry(1.24, 0.16, 1.32), trimMat);
    strip.position.set(0, 1.56, 0.28);
    torsoPivot.add(hull, sail, strip);
    const phaseVents: THREE.Mesh[] = [];
    for (const side of [-1, 1]) {
      const pod = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.42, 1.75), mat(0x334155, 0.4, 0.6)));
      pod.position.set(side * 1.18, 0.42, -0.35);
      const cell = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.2, 1.15), trimMat);
      cell.position.set(side * 1.18, 0.66, -0.35);
      torsoPivot.add(pod, cell);
      phaseVents.push(cell);
    }
    const dummy = () => new THREE.Group();
    const headPivot = dummy();
    const leftArmPivot = dummy();
    const rightArmPivot = dummy();
    const leftLegPivot = dummy();
    const rightLegPivot = dummy();
    const weaponPivot = dummy();
    const muzzlePoint = new THREE.Object3D();
    muzzlePoint.position.set(0, 0.4, 2.8);
    torsoPivot.add(headPivot, leftArmPivot, rightArmPivot, weaponPivot, muzzlePoint);
    rootPivot.add(leftLegPivot, rightLegPivot);
    const muzzleFlash = new THREE.Mesh(new THREE.SphereGeometry(0.22, 6, 6), new THREE.MeshBasicMaterial({ color: 0x7dd3fc }));
    muzzleFlash.visible = false;
    muzzlePoint.add(muzzleFlash);
    rootPivot.userData.phaseVents = phaseVents;
    return { rootPivot, torsoPivot, headPivot, leftArmPivot, rightArmPivot, leftLegPivot, rightLegPivot, weaponPivot, muzzlePoint, muzzleFlash };
  }

  if (type === 'overmind_juggernaut') {
    const rig = createR6Rig({
      skin: 0x0b1220,
      torso: 0x111827,
      legs: 0x0f172a,
      helmet: 0x020617,
      vest: 0x1e293b,
      visor: 0x22d3ee,
      visorEmissive: 0x06b6d4,
      backpack: 0x0f172a,
      weapon: 'heavy_cannon',
      scale: 3.25,
    });
    const cyanCore = mat(0x22d3ee, 0.14, 0.2, { emissive: 0x06b6d4, emissiveIntensity: 2.35 });
    const amberCore = mat(0xfbbf24, 0.14, 0.2, { emissive: 0xf59e0b, emissiveIntensity: 2.2 });
    const leftCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.22, 0), cyanCore);
    leftCore.position.set(-0.24, 0.18, 0.36);
    const rightCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.22, 0), amberCore);
    rightCore.position.set(0.24, 0.18, 0.36);
    rig.torsoPivot.add(leftCore, rightCore);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.84, 0.05, 8, 20), cyanCore);
    ring.position.set(0, 0.28, -0.45);
    rig.torsoPivot.add(ring);
    rig.rootPivot.userData.phaseVents = [leftCore, rightCore, ring];
    return rig;
  }

  return createR6Rig({
    skin: 0xdfb28b,
    torso: 0x5c2b2b,
    legs: 0x2b2d30,
    helmet: 0x33363b,
    vest: 0x472828,
    weapon: 'pistol',
    scale: 1.0,
  });
}

export function createGunboatModel(topTier: number, bottomTier: number, hasSpotter = false): GunboatRig {
  const rootPivot = new THREE.Group();
  const hullPivot = new THREE.Group();
  rootPivot.add(hullPivot);

  // Greek Fire hull/nozzle ONLY appears at Tier 3+ (0-3 to 0-5)
  const isGreek = bottomTier >= 3;
  const hullMat = mat(isGreek ? 0x6b2f20 : 0x37474f, 0.52, 0.38);
  const deckMat = mat(isGreek ? 0x4f352c : 0x54636b, 0.72, 0.25);
  const trimMat = mat(isGreek ? 0xd97706 : 0xc9382e, 0.45, 0.35);
  const steelMat = mat(0x283036, 0.38, 0.72);

  // Main hull + pointed bow (+Z forward)
  const hull = addShadow(new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.7, 3.6), hullMat));
  hull.position.set(0, 0.32, -0.15);
  const bow = addShadow(new THREE.Mesh(new THREE.ConeGeometry(1.52, 1.45, 4), hullMat));
  bow.rotation.x = Math.PI / 2;
  bow.rotation.y = Math.PI / 4;
  bow.scale.set(1.0, 1.0, 0.45);
  bow.position.set(0, 0.32, 2.15);
  const deck = addShadow(new THREE.Mesh(new THREE.BoxGeometry(1.88, 0.14, 3.3), deckMat));
  deck.position.set(0, 0.7, -0.15);
  const cabin = addShadow(new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.95, 1.55), mat(0x455a64, 0.58, 0.3)));
  cabin.position.set(0, 1.2, -0.68);
  const bridgeGlass = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.34, 0.1), mat(0x38bdf8, 0.15, 0.8, { emissive: 0x0c4a6e, emissiveIntensity: 0.45 }));
  bridgeGlass.position.set(0, 1.38, 0.12);
  const stripe = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.14, 3.1), trimMat);
  stripe.position.set(0, 0.54, -0.12);
  hullPivot.add(hull, bow, deck, cabin, bridgeGlass, stripe);
  // Navigation lights (port red / starboard green), bow hatch, exhaust funnel, rub-rails & buoy
  part(hullPivot, 0.14, 0.14, 0.16, -0.72, 1.48, -0.02, sMat(0xef4444, 0.15, 0.1, 0xdc2626, 1.5), false, true);
  part(hullPivot, 0.14, 0.14, 0.16, 0.72, 1.48, -0.02, sMat(0x22c55e, 0.15, 0.1, 0x16a34a, 1.5), false, true);
  part(hullPivot, 0.54, 0.1, 0.48, 0, 0.8, 1.62, steelMat, false, true); // bow hatch
  const funnel = addShadow(new THREE.Mesh(sCyl(0.16, 0.19, 0.62, 8), steelMat));
  funnel.position.set(0, 1.48, -1.58);
  markDetail(funnel);
  hullPivot.add(funnel);
  for (const sx of [-1.1, 1.1]) {
    part(hullPivot, 0.1, 0.12, 3.4, sx, 0.34, -0.15, steelMat, false, true); // rubber bumper
  }
  const buoy = new THREE.Mesh(sTorus(0.18, 0.05, 6, 12), sMat(0xf97316, 0.4, 0.1));
  buoy.rotation.y = Math.PI / 2;
  buoy.position.set(0.72, 1.24, -0.78);
  markDetail(buoy);
  hullPivot.add(buoy);

  // Rotating Radar mast
  const radar = new THREE.Group();
  radar.position.set(0, 1.85, -0.8);
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 0.55, 6), steelMat);
  const bar = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.1, 0.16), trimMat);
  bar.position.y = 0.28;
  radar.add(mast, bar);
  hullPivot.add(radar);

  // Bow Turret Pivot
  const turretPivot = new THREE.Group();
  turretPivot.position.set(0, 0.88, 0.92);
  hullPivot.add(turretPivot);

  const turretBase = addShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.65, 0.42, 8), steelMat));
  turretBase.position.y = 0.2;
  turretPivot.add(turretBase);

  const weaponPivot = new THREE.Group();
  weaponPivot.position.set(0, 0.38, 0.12);
  turretPivot.add(weaponPivot);

  if (isGreek) {
    // Pressurized fuel tanks + brass flame nozzle
    const tankMat = mat(0xd97706, 0.38, 0.55);
    const tL = addShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 1.15, 10), tankMat));
    tL.position.set(-0.68, 0.95, -0.2);
    const tR = tL.clone();
    tR.position.x = 0.68;
    hullPivot.add(tL, tR);

    const nozzle = addShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.22, 1.25, 10), mat(0xb8862b, 0.32, 0.78)));
    nozzle.rotation.x = Math.PI / 2;
    nozzle.position.set(0, 0, 0.62);
    weaponPivot.add(nozzle);
  } else {
    const gunHousing = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.44, 0.82), hullMat));
    gunHousing.position.set(0, 0, 0.1);
    const b1 = addShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, 1.25, 8), steelMat));
    b1.rotation.x = Math.PI / 2;
    b1.position.set(-0.16, 0.04, 0.92);
    const b2 = b1.clone();
    b2.position.x = 0.16;
    weaponPivot.add(gunHousing, b1, b2);
  }

  // Rocket pods ONLY appear starting at Assault Craft Tier 3 (3-0 to 5-0)
  const rocketPods = new THREE.Group();
  rocketPods.visible = !isGreek && topTier >= 3;
  for (const side of [-0.62, 0.62]) {
    const pod = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.38, 0.72), trimMat));
    pod.position.set(side, 0.26, 0.0);
    rocketPods.add(pod);
  }
  turretPivot.add(rocketPods);

  const muzzlePoint = new THREE.Object3D();
  muzzlePoint.position.set(0, 0.04, 1.56);
  weaponPivot.add(muzzlePoint);

  const muzzleFlash = makeMuzzleFlash(isGreek ? 0xff6b00 : 0xffd54f, 0.42);
  muzzlePoint.add(muzzleFlash);

  // Greek Fire continuous cone mesh
  const coneGeo = new THREE.ConeGeometry(1.75, 10.5, 10, 1, true);
  coneGeo.rotateX(-Math.PI / 2);
  coneGeo.translate(0, 0, 5.25);
  const coneMat = new THREE.MeshBasicMaterial({
    color: 0xff6b00,
    transparent: true,
    opacity: 0.48,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const flameCone = new THREE.Mesh(coneGeo, coneMat);
  flameCone.visible = false;
  muzzlePoint.add(flameCone);

  // Mastery III Passive: Deck Spotter human operator standing beside the bridge with binoculars
  const spotterGroup = new THREE.Group();
  spotterGroup.position.set(0.46, 1.68, -0.18);
  spotterGroup.visible = hasSpotter;

  const uniformMat = mat(0x1e3a5f, 0.72, 0.18);
  const pantsMat = mat(0x172536, 0.78, 0.12);
  const skinMat = mat(0xe6be9a, 0.65, 0.08);
  const capMat = mat(0x0f172a, 0.6, 0.25);
  const binoMat = mat(0x1f2937, 0.35, 0.7);
  const lensMat = mat(0x38bdf8, 0.15, 0.8, { emissive: 0x0ea5e9, emissiveIntensity: 0.9 });

  const sLegs = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.28, 0.14), pantsMat));
  sLegs.position.y = 0.14;
  const sTorso = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.34, 0.18), uniformMat));
  sTorso.position.y = 0.44;
  const sVest = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.22, 0.2), mat(0xd97706, 0.55, 0.2)));
  sVest.position.y = 0.42;
  const sHead = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.22, 0.22), skinMat));
  sHead.position.y = 0.73;
  const sCap = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.08, 0.26), capMat));
  sCap.position.set(0, 0.86, 0.02);
  const sArmL = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.09, 0.24), uniformMat));
  sArmL.position.set(-0.18, 0.62, 0.14);
  sArmL.rotation.x = -0.35;
  const sArmR = sArmL.clone();
  sArmR.position.x = 0.18;
  const binoBody = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.08, 0.14), binoMat));
  binoBody.position.set(0, 0.71, 0.18);
  const lensL = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.04, 8), lensMat);
  lensL.rotation.x = Math.PI / 2;
  lensL.position.set(-0.055, 0.71, 0.25);
  const lensR = lensL.clone();
  lensR.position.x = 0.055;
  spotterGroup.add(sLegs, sTorso, sVest, sHead, sCap, sArmL, sArmR, binoBody, lensL, lensR);
  hullPivot.add(spotterGroup);

  applyTowerCelOutlines(rootPivot, turretPivot);
  return {
    rootPivot,
    hullPivot,
    turretPivot,
    weaponPivot,
    muzzlePoint,
    muzzleFlash,
    flameCone,
    rocketPods,
    radar,
    spotterGroup,
  };
}

export function createBarracksModel(): BarracksRig {
  const rootPivot = new THREE.Group();
  const concreteMat = sMat(0x6b7278, 0.92, 0.04);
  const curbMat = sMat(0xd99b1e, 0.56, 0.18);
  const oliveMat = sMat(0x4b5e3e, 0.78, 0.08);
  const oliveDarkMat = sMat(0x37472e, 0.82, 0.1);
  const roofMat = sMat(0x2f3a42, 0.48, 0.52);
  const accentMat = sMat(0xd99b1e, 0.44, 0.3);
  const darkSteel = sMat(0x1f252b, 0.44, 0.62);
  const sandMat = sMat(0xb29a72, 0.94, 0.02);
  const winGlow = sMat(0xfde68a, 0.28, 0.1, 0xf59e0b, 0.85);
  const signWhite = sMat(0xe2e8f0, 0.62, 0.1);

  // Concrete base apron & yellow loading stripes
  part(rootPivot, 4.1, 0.24, 4.1, 0, 0.12, 0, concreteMat);
  part(rootPivot, 1.8, 0.03, 0.16, 0, 0.255, 1.82, curbMat, false, true);
  part(rootPivot, 0.14, 0.03, 0.7, -0.95, 0.255, 1.45, curbMat, false, true);
  part(rootPivot, 0.14, 0.03, 0.7, 0.95, 0.255, 1.45, curbMat, false, true);

  // Main olive hall + foundation plinth
  part(rootPivot, 3.55, 0.22, 2.85, 0, 0.35, -0.35, oliveDarkMat);
  part(rootPivot, 3.4, 1.65, 2.7, 0, 1.25, -0.35, oliveMat);
  // Corner steel pilasters
  for (const sx of [-1.66, 1.66]) {
    for (const sz of [-1.66, 0.96]) {
      part(rootPivot, 0.2, 1.72, 0.2, sx, 1.26, sz, darkSteel, true, true);
    }
  }

  // Pitched gabled roof (angled left/right slabs + ridge vent)
  part(rootPivot, 3.75, 0.16, 3.05, 0, 2.12, -0.35, roofMat);
  const roofL = part(rootPivot, 1.98, 0.14, 3.0, -0.88, 2.34, -0.35, roofMat);
  roofL.rotation.z = 0.26;
  const roofR = part(rootPivot, 1.98, 0.14, 3.0, 0.88, 2.34, -0.35, roofMat);
  roofR.rotation.z = -0.26;
  part(rootPivot, 0.42, 0.22, 2.9, 0, 2.62, -0.35, darkSteel);
  part(rootPivot, 0.28, 0.22, 0.55, -0.75, 2.68, -1.1, darkSteel, true, true);

  // Recessed vehicle/troop bay door with horizontal slats & side jambs
  part(rootPivot, 1.66, 1.42, 0.16, 0, 0.95, 0.98, darkSteel);
  for (let i = 0; i < 3; i++) {
    part(rootPivot, 1.38, 0.12, 0.08, 0, 0.58 + i * 0.34, 1.07, roofMat, false, true);
  }
  // Awning with steel support struts + amber overhead lamp + camp sign bar
  part(rootPivot, 2.0, 0.12, 0.62, 0, 1.72, 1.24, accentMat);
  part(rootPivot, 0.08, 1.45, 0.08, -0.88, 0.98, 1.44, darkSteel, true, true);
  part(rootPivot, 0.08, 1.45, 0.08, 0.88, 0.98, 1.44, darkSteel, true, true);
  part(rootPivot, 0.52, 0.1, 0.1, 0, 1.65, 1.38, winGlow, false, true);
  // Geometric military chevron signboard above awning
  part(rootPivot, 1.15, 0.3, 0.08, 0, 1.98, 1.04, darkSteel, false);
  part(rootPivot, 0.82, 0.08, 0.06, 0, 1.98, 1.08, signWhite, false, true);
  part(rootPivot, 0.48, 0.08, 0.06, 0, 2.06, 1.08, accentMat, false, true);

  // Recessed illuminated side & rear windows with shutters
  for (const sx of [-1.72, 1.72]) {
    for (const sz of [-0.95, -0.05]) {
      part(rootPivot, 0.08, 0.48, 0.6, sx, 1.4, sz, darkSteel, false);
      part(rootPivot, 0.06, 0.34, 0.44, sx + (sx > 0 ? 0.02 : -0.02), 1.4, sz, winGlow, false, true);
    }
  }
  part(rootPivot, 1.1, 0.42, 0.08, 0, 1.42, -1.72, darkSteel, false);
  part(rootPivot, 0.88, 0.28, 0.06, 0, 1.42, -1.75, winGlow, false, true);

  // Corner stacked sandbag bunkers (2 tiers for chunky silhouette)
  for (const sx of [-1.42, 1.42]) {
    part(rootPivot, 0.96, 0.28, 0.48, sx, 0.38, 1.56, sandMat);
    part(rootPivot, 0.72, 0.24, 0.38, sx, 0.63, 1.56, sandMat, true, true);
  }
  // Fuel drums on rear-left corner
  for (const [dx, dz] of [[-1.62, -1.85 + 0.32], [-1.26, -1.85 + 0.32]]) {
    const drum = markDetail(new THREE.Mesh(sCyl(0.18, 0.18, 0.56, 8), sMat(0x9a3412, 0.65, 0.35)));
    drum.position.set(dx, 0.52, dz);
    drum.castShadow = true;
    rootPivot.add(drum);
  }

  // Rotating comms radar dish
  const radar = new THREE.Group();
  radar.position.set(1.15, 2.52, -0.85);
  const mast = new THREE.Mesh(sCyl(0.07, 0.1, 1.05, 6), darkSteel);
  mast.position.y = 0.52;
  const dish = new THREE.Mesh(sBox(0.9, 0.32, 0.12), accentMat);
  dish.position.y = 1.05;
  const dishCore = markDetail(new THREE.Mesh(sBox(0.18, 0.18, 0.22), darkSteel));
  dishCore.position.set(0, 1.05, 0.06);
  radar.add(mast, dish, dishCore);
  rootPivot.add(radar);

  // Rich upgrade visual groups
  const top3 = new THREE.Group();
  top3.visible = false;
  part(top3, 3.65, 0.22, 0.3, 0, 2.34, 1.05, sMat(0x2563eb, 0.45, 0.42));
  const t3Ant = new THREE.Mesh(sCyl(0.03, 0.04, 1.2, 6), darkSteel);
  t3Ant.position.set(-1.35, 2.95, 0.85);
  top3.add(t3Ant);

  const top4 = new THREE.Group();
  top4.visible = false;
  part(top4, 0.72, 0.48, 0.72, -1.15, 2.58, -0.75, darkSteel);
  part(top4, 0.54, 0.22, 0.54, -1.15, 2.86, -0.75, sMat(0x22c55e, 0.25, 0.3, 0x16a34a, 1.15));

  const top5 = new THREE.Group();
  top5.visible = false;
  part(top5, 1.32, 0.62, 1.32, 0, 2.82, -0.35, roofMat);
  part(top5, 1.38, 0.18, 0.28, 0, 2.88, 0.28, sMat(0x38bdf8, 0.22, 0.5, 0x0ea5e9, 1.3));
  part(top5, 0.92, 0.22, 0.92, 0, 3.2, -0.35, accentMat);

  const bot3 = new THREE.Group();
  bot3.visible = false;
  part(bot3, 0.85, 0.72, 0.85, -1.5, 0.6, 0.95, sMat(0xb91c1c, 0.55, 0.28));
  part(bot3, 0.9, 0.12, 0.9, -1.5, 0.98, 0.95, darkSteel);

  const bot4 = new THREE.Group();
  bot4.visible = false;
  part(bot4, 0.82, 1.02, 0.32, 1.5, 0.75, 1.12, sMat(0x334155, 0.38, 0.68));
  part(bot4, 0.6, 0.18, 0.4, 1.5, 1.08, 1.24, darkSteel);

  const bot5 = new THREE.Group();
  bot5.visible = false;
  const b5Tank = new THREE.Mesh(sCyl(0.28, 0.32, 1.2, 8), sMat(0xea580c, 0.42, 0.4));
  b5Tank.position.set(-1.42, 1.35, 0.92);
  b5Tank.castShadow = true;
  const b5Cap = new THREE.Mesh(sCyl(0.18, 0.28, 0.24, 8), darkSteel);
  b5Cap.position.set(-1.42, 2.02, 0.92);
  bot5.add(b5Tank, b5Cap);

  rootPivot.add(top3, top4, top5, bot3, bot4, bot5);

  applyTowerCelOutlines(rootPivot);
  return {
    rootPivot,
    radar,
    tierParts: { top3, top4, top5, bot3, bot4, bot5 },
  };
}

export function createPMCBaseModel(): PMCBaseRig {
  const rootPivot = new THREE.Group();
  const concreteMat = sMat(0x3f4752, 0.92, 0.06);
  const darkHull = sMat(0x1b222c, 0.56, 0.48);
  const steelMat = sMat(0x334155, 0.38, 0.68);
  const trimSteel = sMat(0x64748b, 0.35, 0.72);
  const crimsonMat = sMat(0xe11d48, 0.44, 0.28);
  const sandMat = sMat(0xa8926d, 0.94, 0.02);
  const windowGlow = sMat(0xfda4af, 0.26, 0.2, 0xe11d48, 0.9);
  const whiteMat = sMat(0xe2e8f0, 0.65, 0.08);
  const amberGlow = sMat(0xfbbf24, 0.24, 0.1, 0xf59e0b, 1.1);

  // Fortified compound pad + crimson corner hazard borders
  part(rootPivot, 4.5, 0.24, 4.5, 0, 0.12, 0, concreteMat);
  part(rootPivot, 4.56, 0.08, 0.16, 0, 0.22, 2.2, crimsonMat, false, true);
  part(rootPivot, 4.56, 0.08, 0.16, 0, 0.22, -2.2, crimsonMat, false, true);

  // Main fortified command hangar + stepped upper bunker wing
  part(rootPivot, 3.9, 0.26, 2.95, 0, 0.37, -0.45, steelMat);
  part(rootPivot, 3.75, 1.75, 2.75, 0, 1.32, -0.45, darkHull);
  part(rootPivot, 4.05, 0.28, 3.1, 0, 2.26, -0.45, steelMat);
  // Roof parapet lip around compound deck
  part(rootPivot, 4.05, 0.2, 0.14, 0, 2.46, 1.02, trimSteel, true, true);
  part(rootPivot, 4.05, 0.2, 0.14, 0, 2.46, -1.92, trimSteel, true, true);
  part(rootPivot, 0.14, 0.2, 3.05, -1.95, 2.46, -0.45, trimSteel, true, true);
  part(rootPivot, 0.14, 0.2, 3.05, 1.95, 2.46, -0.45, trimSteel, true, true);

  // Recessed armored garage gate with slat ribs, bollards & crimson header sign
  part(rootPivot, 2.2, 1.5, 0.18, 0, 0.99, 0.96, sMat(0x0f172a, 0.52, 0.55));
  for (let i = 0; i < 3; i++) {
    part(rootPivot, 1.92, 0.12, 0.06, 0, 0.62 + i * 0.34, 1.07, steelMat, false, true);
  }
  part(rootPivot, 2.6, 0.18, 0.56, 0, 1.78, 1.12, crimsonMat);
  part(rootPivot, 1.4, 0.1, 0.08, 0, 1.78, 1.42, whiteMat, false, true);
  for (const bx of [-1.22, 1.22]) {
    const bol = markDetail(new THREE.Mesh(sCyl(0.08, 0.09, 0.55, 6), crimsonMat));
    bol.position.set(bx, 0.52, 1.38);
    rootPivot.add(bol);
  }

  // Armored side slit windows & wall vents
  for (const sx of [-1.9, 1.9]) {
    part(rootPivot, 0.08, 0.26, 0.9, sx, 1.48, -0.25, steelMat, false);
    part(rootPivot, 0.06, 0.12, 0.72, sx + (sx > 0 ? 0.02 : -0.02), 1.48, -0.25, windowGlow, false, true);
  }
  part(rootPivot, 1.2, 0.24, 0.08, -0.8, 1.52, -1.85, windowGlow, false, true);

  // Perimeter blast sandbags + front floodlights
  for (const sx of [-1.58, 1.58]) {
    part(rootPivot, 1.05, 0.32, 0.52, sx, 0.4, 1.72, sandMat);
    part(rootPivot, 0.78, 0.22, 0.38, sx, 0.66, 1.72, sandMat, true, true);
  }

  // Rooftop Helipad (ring + bold 'H' + 4 corner marker lights)
  const heliRing = new THREE.Mesh(
    sTorus(0.76, 0.06, 6, 20),
    crimsonMat
  );
  heliRing.rotation.x = Math.PI / 2;
  heliRing.position.set(-0.62, 2.41, -0.45);
  rootPivot.add(heliRing);
  part(rootPivot, 0.14, 0.04, 0.74, -0.88, 2.41, -0.45, whiteMat, false);
  part(rootPivot, 0.14, 0.04, 0.74, -0.36, 2.41, -0.45, whiteMat, false);
  part(rootPivot, 0.52, 0.04, 0.14, -0.62, 2.41, -0.45, whiteMat, false);
  for (const [lx, lz] of [[-1.35, -1.2], [0.1, -1.2], [-1.35, 0.3], [0.1, 0.3]]) {
    part(rootPivot, 0.12, 0.1, 0.12, lx, 2.45, lz, amberGlow, false, true);
  }

  // Rotating PMC comms radar
  const radar = new THREE.Group();
  radar.position.set(1.32, 2.42, -1.0);
  const mast = new THREE.Mesh(sCyl(0.08, 0.1, 1.32, 6), steelMat);
  mast.position.y = 0.66;
  const dish = new THREE.Mesh(sBox(0.95, 0.3, 0.14), sMat(0x38bdf8, 0.2, 0.5, 0x0ea5e9, 0.9));
  dish.position.y = 1.32;
  radar.add(mast, dish);
  rootPivot.add(radar);

  // Flagpole with layered mercenary pennant
  const pole = new THREE.Mesh(sCyl(0.05, 0.06, 2.9, 6), trimSteel);
  pole.position.set(-1.82, 1.62, 1.15);
  const flag = new THREE.Group();
  flag.position.set(-1.32, 2.72, 1.15);
  part(flag, 0.96, 0.56, 0.05, 0, 0, 0, crimsonMat, false);
  part(flag, 0.34, 0.56, 0.06, -0.31, 0, 0, darkHull, false, true);
  rootPivot.add(pole, flag);

  // Upgrade tier attachment Groups
  const top3 = new THREE.Group();
  top3.visible = false;
  part(top3, 3.9, 0.24, 0.32, 0, 2.66, 0.98, trimSteel);
  part(top3, 0.38, 0.32, 0.38, -1.5, 2.86, 0.98, crimsonMat);

  const top4 = new THREE.Group();
  top4.visible = false;
  part(top4, 0.8, 0.52, 0.8, 1.25, 2.68, 0.52, darkHull);
  part(top4, 0.24, 0.24, 0.65, 1.25, 2.78, 0.92, crimsonMat);

  const top5 = new THREE.Group();
  top5.visible = false;
  part(top5, 1.25, 0.62, 1.25, -0.62, 2.78, -0.45, steelMat);
  part(top5, 1.32, 0.16, 0.28, -0.62, 2.82, 0.16, sMat(0x22c55e, 0.22, 0.4, 0x16a34a, 1.25));
  part(top5, 0.78, 0.26, 0.78, -0.62, 3.22, -0.45, sMat(0x16a34a, 0.3, 0.5));

  const bot3 = new THREE.Group();
  bot3.visible = false;
  part(bot3, 0.95, 0.76, 0.95, -1.55, 0.62, 0.88, sMat(0x9f1239, 0.48, 0.3));
  part(bot3, 1.0, 0.12, 1.0, -1.55, 1.02, 0.88, steelMat);

  const bot4 = new THREE.Group();
  bot4.visible = false;
  part(bot4, 1.08, 0.92, 1.4, 1.66, 0.7, 0.85, steelMat);
  part(bot4, 0.9, 0.18, 0.1, 1.66, 0.92, 1.56, windowGlow, false);

  const bot5 = new THREE.Group();
  bot5.visible = false;
  const b5Pod = new THREE.Mesh(sCyl(0.32, 0.36, 1.15, 8), crimsonMat);
  b5Pod.position.set(1.66, 1.42, 0.85);
  b5Pod.castShadow = true;
  const b5Cap = new THREE.Mesh(sCyl(0.22, 0.32, 0.22, 8), darkHull);
  b5Cap.position.set(1.66, 2.08, 0.85);
  bot5.add(b5Pod, b5Cap);

  rootPivot.add(top3, top4, top5, bot3, bot4, bot5);

  applyTowerCelOutlines(rootPivot);
  return {
    rootPivot,
    radar,
    flag,
    tierParts: { top3, top4, top5, bot3, bot4, bot5 },
  };
}

export function createCommanderDroneModel(): CommanderDroneRig {
  const rootPivot = new THREE.Group();
  const bodyPivot = new THREE.Group();
  rootPivot.add(bodyPivot);

  const hullMat = mat(0x28323e, 0.42, 0.58);
  const accentMat = mat(0xf59e0b, 0.35, 0.35, { emissive: 0xb45309, emissiveIntensity: 0.45 });
  const lensMat = mat(0x38bdf8, 0.1, 0.4, { emissive: 0x0ea5e9, emissiveIntensity: 1.6 });

  // Central blocky chassis
  const core = addShadow(new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.42, 1.3), hullMat), false, false);
  const topCap = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.18, 0.85), accentMat);
  topCap.position.y = 0.28;
  const cameraPod = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.28, 0.46), mat(0x111827, 0.3, 0.7));
  cameraPod.position.set(0, -0.28, 0.18);
  const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.12, 10), lensMat);
  lens.position.set(0, -0.42, 0.18);
  bodyPivot.add(core, topCap, cameraPod, lens);

  const rotors: THREE.Object3D[] = [];
  const offsets: [number, number][] = [
    [-0.98, -0.92],
    [0.98, -0.92],
    [-0.98, 0.92],
    [0.98, 0.92],
  ];
  for (const [ox, oz] of offsets) {
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.1, 1.15), hullMat);
    arm.position.set(ox * 0.5, 0.04, oz * 0.5);
    arm.rotation.y = Math.atan2(ox, oz);
    bodyPivot.add(arm);

    const shroud = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.055, 6, 16), accentMat);
    shroud.rotation.x = Math.PI / 2;
    shroud.position.set(ox, 0.12, oz);
    bodyPivot.add(shroud);

    const rotor = new THREE.Group();
    rotor.position.set(ox, 0.14, oz);
    const blade1 = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.03, 0.1), mat(0xe2e8f0, 0.4, 0.5));
    const blade2 = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.03, 0.74), mat(0xe2e8f0, 0.4, 0.5));
    rotor.add(blade1, blade2);
    bodyPivot.add(rotor);
    rotors.push(rotor);
  }

  // Faint downward tactical scan cone
  const coneGeo = new THREE.ConeGeometry(2.6, 11.2, 20, 1, true);
  coneGeo.translate(0, -5.6, 0);
  const coneMat = new THREE.MeshBasicMaterial({
    color: 0x38bdf8,
    transparent: true,
    opacity: 0.085,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const scanCone = new THREE.Mesh(coneGeo, coneMat);
  scanCone.position.set(0, -0.4, 0);
  rootPivot.add(scanCone);

  // Subtle ground tactical ring placed separately at terrain level
  const ringGeo = new THREE.RingGeometry(1.15, 1.32, 32);
  ringGeo.rotateX(-Math.PI / 2);
  const scanRing = new THREE.Mesh(
    ringGeo,
    new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.34,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
  );

  return { rootPivot, bodyPivot, rotors, scanCone, scanRing };
}

export function createAirstrikeJetModel(): THREE.Group {
  const g = new THREE.Group();
  const hullMat = mat(0x475569, 0.42, 0.65);
  const darkMat = mat(0x1e293b, 0.48, 0.58);
  const accentMat = mat(0xf59e0b, 0.4, 0.3);
  const glowMat = mat(0x38bdf8, 0.12, 0.4, { emissive: 0x0ea5e9, emissiveIntensity: 1.8 });

  // Fuselage pointing +Z
  const fuselage = addShadow(new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.68, 5.2), hullMat));
  const nose = addShadow(new THREE.Mesh(new THREE.ConeGeometry(0.62, 1.85, 4), darkMat));
  nose.rotation.x = Math.PI / 2;
  nose.rotation.y = Math.PI / 4;
  nose.position.set(0, -0.04, 3.45);
  const canopy = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.42, 1.55), mat(0xf59e0b, 0.15, 0.85, { emissive: 0xb45309, emissiveIntensity: 0.45 }));
  canopy.position.set(0, 0.46, 1.15);

  // Swept wings + ordnance pylons
  const wings = addShadow(new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.14, 1.65), hullMat));
  wings.position.set(0, -0.02, -0.25);
  const stripeL = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.18, 1.68), accentMat);
  stripeL.position.set(-2.25, -0.02, -0.25);
  const stripeR = stripeL.clone();
  stripeR.position.x = 2.25;

  // Tail fins
  const hTail = addShadow(new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.12, 0.95), darkMat));
  hTail.position.set(0, 0.12, -2.35);
  for (const side of [-0.55, 0.55]) {
    const vFin = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.15, 1.1), darkMat));
    vFin.position.set(side, 0.68, -2.25);
    const jet = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.24, 0.9, 8), darkMat);
    jet.rotation.x = Math.PI / 2;
    jet.position.set(side * 0.62, 0, -2.55);
    const burner = new THREE.Mesh(new THREE.SphereGeometry(0.22, 6, 6), glowMat);
    burner.position.set(side * 0.62, 0, -3.05);
    g.add(vFin, jet, burner);
  }

  g.add(fuselage, nose, canopy, wings, stripeL, stripeR, hTail);
  return g;
}

function createRevolverMesh(brassTrim = false, darkSteel = false): { group: THREE.Group; muzzleZ: number } {
  const g = new THREE.Group();
  const steelMat = mat(darkSteel ? 0x28303b : 0xb8c2cc, 0.28, 0.85);
  const darkMat = mat(0x1e2228, 0.55, 0.5);
  const woodMat = mat(0x6e3d1e, 0.72, 0.08);
  const trimMat = mat(brassTrim ? 0xfbbf24 : 0xb8862b, 0.3, 0.78, brassTrim ? { emissive: 0x92400e, emissiveIntensity: 0.35 } : undefined);

  const grip = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.23, 0.12), woodMat));
  grip.position.set(0, -0.09, -0.02);
  grip.rotation.x = 0.24;
  const frame = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.13, 0.28), darkMat));
  frame.position.set(0, 0.04, 0.1);
  const cylinder = addShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.17, 8), brassTrim ? trimMat : steelMat));
  cylinder.rotation.x = Math.PI / 2;
  cylinder.position.set(0, 0.04, 0.14);
  const barrel = addShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.046, 0.48, 8), steelMat));
  barrel.rotation.x = Math.PI / 2;
  barrel.position.set(0, 0.075, 0.42);
  const rod = addShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.32, 6), trimMat));
  rod.rotation.x = Math.PI / 2;
  rod.position.set(0, 0.015, 0.34);
  const sight = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.055, 0.05), trimMat);
  sight.position.set(0, 0.12, 0.62);
  g.add(grip, frame, cylinder, barrel, rod, sight);
  return { group: g, muzzleZ: 0.68 };
}

function createDoubleBarrelShotgunMesh(): {
  group: THREE.Group;
  breakPivot: THREE.Group;
  muzzleZ: number;
} {
  const g = new THREE.Group();
  const woodMat = mat(0x703b1d, 0.72, 0.08);
  const steelMat = mat(0x3a424d, 0.34, 0.78);
  const brassMat = mat(0xd4a03a, 0.32, 0.78);

  const stock = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.18, 0.46), woodMat));
  stock.position.set(0, -0.02, -0.14);
  stock.rotation.x = 0.09;
  const receiver = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.17, 0.24), brassMat));
  receiver.position.set(0, 0.04, 0.14);

  const breakPivot = new THREE.Group();
  breakPivot.position.set(0, 0.04, 0.25);
  const foreend = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.11, 0.38), woodMat));
  foreend.position.set(0, -0.04, 0.22);
  for (const sx of [-0.042, 0.042]) {
    const brl = addShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.04, 0.86, 8), steelMat));
    brl.rotation.x = Math.PI / 2;
    brl.position.set(sx, 0.04, 0.44);
    breakPivot.add(brl);
  }
  const rib = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.03, 0.84), steelMat);
  rib.position.set(0, 0.08, 0.44);
  breakPivot.add(foreend, rib);
  g.add(stock, receiver, breakPivot);
  return { group: g, breakPivot, muzzleZ: 1.15 };
}

function createAntiqueBoltRifleMesh(): {
  group: THREE.Group;
  stripperClip: THREE.Group;
  muzzleZ: number;
} {
  const g = new THREE.Group();
  const woodMat = mat(0x5b3016, 0.72, 0.08);
  const blueSteel = mat(0x232931, 0.36, 0.8);
  const brassMat = mat(0xcfa042, 0.28, 0.82);

  // Full vintage wooden stock & forend
  const butt = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.21, 0.44), woodMat));
  butt.position.set(0, -0.01, -0.2);
  const body = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.15, 1.05), woodMat));
  body.position.set(0, 0.02, 0.46);
  const receiver = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.14, 0.34), brassMat));
  receiver.position.set(0, 0.08, 0.18);
  const boltHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.16, 6), blueSteel);
  boltHandle.rotation.z = Math.PI / 2;
  boltHandle.position.set(0.11, 0.09, 0.12);
  const barrel = addShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.042, 1.5, 8), blueSteel));
  barrel.rotation.x = Math.PI / 2;
  barrel.position.set(0, 0.09, 1.05);
  // Long vintage brass telescopic tube sight
  const scope = addShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.038, 0.78, 8), brassMat));
  scope.rotation.x = Math.PI / 2;
  scope.position.set(0, 0.2, 0.32);
  const lens = new THREE.Mesh(new THREE.CircleGeometry(0.036, 8), mat(0x38bdf8, 0.1, 0.8, { emissive: 0x0ea5e9, emissiveIntensity: 1.0 }));
  lens.position.set(0, 0.2, 0.72);
  const band = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.17, 0.06), brassMat);
  band.position.set(0, 0.05, 0.88);
  g.add(butt, body, receiver, boltHandle, barrel, scope, lens, band);

  // 5-round brass stripper clip (hidden unless reloading)
  const stripperClip = new THREE.Group();
  const clipRail = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.035, 0.22), blueSteel);
  stripperClip.add(clipRail);
  for (let i = 0; i < 5; i++) {
    const round = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.018, 0.14, 6), brassMat);
    round.position.set(0, -0.07, -0.08 + i * 0.04);
    stripperClip.add(round);
  }
  stripperClip.position.set(0, 0.42, 0.18);
  stripperClip.visible = false;
  g.add(stripperClip);

  return { group: g, stripperClip, muzzleZ: 1.84 };
}

export function createGunslingerModel(
  topTier = 0,
  bottomTier = 0,
  activeWeaponOverride?: GunslingerRig['weaponMode'],
  isTier6 = false
): GunslingerRig {
  const isBounty = isTier6 || topTier >= 3;
  const isGrand = isTier6 || topTier >= 5;
  const inferredMode: GunslingerRig['weaponMode'] = isBounty
    ? 'bounty'
    : bottomTier >= 5
    ? 'antique_rifle'
    : bottomTier === 4
    ? 'dual'
    : bottomTier === 3
    ? 'shotgun'
    : 'revolver';
  const weaponMode: GunslingerRig['weaponMode'] = activeWeaponOverride ?? inferredMode;
  const isShotgun = weaponMode === 'shotgun';
  const isDual = weaponMode === 'dual';
  const isAntique = weaponMode === 'antique_rifle';

  const rootPivot = new THREE.Group();
  const skinMat = mat(0xf0c7a4, 0.84, 0.04);
  const shirtCol = isGrand ? 0x1e1b26 : isBounty ? 0x3b2f2f : isAntique ? 0x453529 : 0x6b4f3a;
  const coatCol = isGrand ? 0x1a151d : isBounty ? 0x2c1d18 : isDual ? 0x3f2c22 : isAntique ? 0x4b3826 : 0x563928;
  const hatCol = isGrand ? 0x18141c : isBounty ? 0x2b1d17 : 0x4a3222;
  const bandCol = isGrand ? 0xfbbf24 : isBounty ? 0xf59e0b : isAntique ? 0x38bdf8 : 0xb45309;
  const bootCol = 0x231a15;

  const shirtMat = mat(shirtCol, 0.78, 0.08);
  const coatMat = mat(coatCol, 0.82, 0.06);
  const pantsMat = mat(0x283548, 0.84, 0.06);
  const bootMat = mat(bootCol, 0.65, 0.15);
  const leatherMat = mat(0x3f2414, 0.65, 0.14);
  const brassMat = mat(0xd4a03a, 0.3, 0.78);
  const hatMat = mat(hatCol, 0.84, 0.04);

  // Legs (slightly tapered silhouette)
  const makeLeg = (side: -1 | 1) => {
    const legPivot = new THREE.Group();
    legPivot.position.set(side * 0.23, 0.88, 0);
    const leg = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.37, 0.56, 0.38), pantsMat));
    leg.position.set(0, -0.28, 0);
    const boot = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.39, 0.34, 0.42), bootMat));
    boot.position.set(0, -0.71, 0.02);
    legPivot.add(leg, boot);
    return legPivot;
  };
  const leftLegPivot = makeLeg(-1);
  const rightLegPivot = makeLeg(1);
  rootPivot.add(leftLegPivot, rightLegPivot);

  // Torso pivot
  const torsoPivot = new THREE.Group();
  torsoPivot.position.set(0, 1.25, 0);
  rootPivot.add(torsoPivot);

  const torso = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.84, 0.42), shirtMat));
  torsoPivot.add(torso);
  // Tactical vest / duster coat shoulders & flaring coat-tails
  const vest = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.62, 0.48), coatMat));
  vest.position.set(0, 0.08, -0.01);
  const tailL = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.62, 0.16), coatMat));
  tailL.position.set(-0.22, -0.52, -0.18);
  tailL.rotation.x = 0.18;
  const tailR = tailL.clone();
  tailR.position.x = 0.22;
  const scarf = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.18, 0.5), mat(isGrand ? 0xd97706 : isBounty ? 0xb91c1c : 0x991b1b, 0.78, 0.06)));
  scarf.position.set(0, 0.36, 0.03);
  torsoPivot.add(vest, tailL, tailR, scarf);

  // Gun belt + brass buckle + right hip holster (plus left holster for Dual/Bounty flair)
  const belt = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.14, 0.5), leatherMat));
  belt.position.set(0, -0.34, 0);
  const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.13, 0.06), brassMat);
  buckle.position.set(0, -0.34, 0.26);
  const holster = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.42, 0.22), leatherMat));
  holster.position.set(0.45, -0.5, 0.04);
  holster.rotation.x = 0.14;
  holster.rotation.z = -0.12;
  torsoPivot.add(belt, buckle, holster);

  if (isDual) {
    const lHolster = holster.clone();
    lHolster.position.x = -0.45;
    lHolster.rotation.z = 0.12;
    torsoPivot.add(lHolster);
  }

  // Holstered revolver mesh (shown when Bounty Hunter / T6 holds High-Noon revolver idle)
  let holsterRevolver: THREE.Object3D | undefined;
  if (isBounty && (weaponMode === 'bounty' || weaponMode === 'revolver')) {
    const hr = createRevolverMesh(isGrand, !isGrand).group;
    hr.scale.setScalar(0.82);
    hr.position.set(0.46, -0.36, 0.02);
    hr.rotation.set(Math.PI * 0.56, 0, -0.12);
    hr.visible = true;
    torsoPivot.add(hr);
    holsterRevolver = hr;
  }

  // Female Head + Ponytail + Tactical Cowboy/Ranger Hat
  const headPivot = new THREE.Group();
  headPivot.position.set(0, 0.45, 0);
  torsoPivot.add(headPivot);

  const head = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.52, 0.52), skinMat));
  head.position.set(0, 0.27, 0);
  headPivot.add(head);

  const eyeMat = new THREE.MeshBasicMaterial({ color: isGrand ? 0xfbbf24 : 0x111827 });
  const eyeL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.075, 0.04), eyeMat);
  eyeL.position.set(-0.11, 0.29, 0.265);
  const eyeR = eyeL.clone();
  eyeR.position.x = 0.11;
  headPivot.add(eyeL, eyeR);

  // Flowing dark brown/auburn ponytail
  const hairMat = mat(isGrand ? 0x2b1810 : 0x452214, 0.78, 0.06);
  const bangL = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.28, 0.08), hairMat);
  bangL.position.set(-0.22, 0.28, 0.22);
  const bangR = bangL.clone();
  bangR.position.x = 0.22;
  const ponytail = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.52, 0.2), hairMat));
  ponytail.position.set(0, 0.16, -0.34);
  ponytail.rotation.x = 0.28;
  headPivot.add(bangL, bangR, ponytail);

  // Wide-brim cowboy / ranger hat
  const hatBrim = addShadow(new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.065, 1.06), hatMat));
  hatBrim.position.set(0, 0.51, 0.02);
  const brimCurlL = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.09, 0.96), hatMat));
  brimCurlL.position.set(-0.56, 0.55, 0.02);
  brimCurlL.rotation.z = 0.35;
  const brimCurlR = brimCurlL.clone();
  brimCurlR.position.x = 0.56;
  brimCurlR.rotation.z = -0.35;
  const hatCrown = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.34, 0.62), hatMat));
  hatCrown.position.set(0, 0.69, 0);
  const hatBand = new THREE.Mesh(
    new THREE.BoxGeometry(0.61, 0.08, 0.65),
    mat(bandCol, 0.35, 0.65, isGrand ? { emissive: 0xd97706, emissiveIntensity: 0.7 } : undefined)
  );
  hatBand.position.set(0, 0.56, 0);
  headPivot.add(hatBrim, brimCurlL, brimCurlR, hatCrown, hatBand);

  if (isBounty) {
    // Sheriff / Bounty star badge on vest
    const badge = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.04, 6), mat(0xfbbf24, 0.2, 0.85, { emissive: 0xb45309, emissiveIntensity: 0.7 }));
    badge.rotation.x = Math.PI / 2;
    badge.position.set(-0.2, 0.14, 0.25);
    torsoPivot.add(badge);
  }

  // Arms
  const makeArm = (side: -1 | 1) => {
    const p = new THREE.Group();
    p.position.set(side * 0.58, 0.3, 0);
    const sleeve = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.56, 0.34), coatMat));
    sleeve.position.set(0, -0.22, 0);
    const hand = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.24, 0.3), skinMat));
    hand.position.set(0, -0.62, 0);
    p.add(sleeve, hand);
    return p;
  };
  const leftArmPivot = makeArm(-1);
  const rightArmPivot = makeArm(1);
  torsoPivot.add(leftArmPivot, rightArmPivot);

  // Primary weaponPivot on right arm
  const weaponPivot = new THREE.Group();
  weaponPivot.position.set(0, -0.64, 0.16);
  rightArmPivot.add(weaponPivot);

  let handRevolver: THREE.Object3D | undefined;
  let leftWeaponPivot: THREE.Group | undefined;
  let leftMuzzlePoint: THREE.Object3D | undefined;
  let leftMuzzleFlash: THREE.Mesh | undefined;
  let shotgunBreakPivot: THREE.Group | undefined;
  let stripperClip: THREE.Object3D | undefined;
  let muzzleZ = 0.72;
  let flashColor = 0xffd54f;

  if (weaponMode === 'shotgun') {
    const sg = createDoubleBarrelShotgunMesh();
    weaponPivot.add(sg.group);
    shotgunBreakPivot = sg.breakPivot;
    muzzleZ = sg.muzzleZ;
    flashColor = 0xfb923c;
  } else if (weaponMode === 'antique_rifle') {
    const rf = createAntiqueBoltRifleMesh();
    weaponPivot.add(rf.group);
    stripperClip = rf.stripperClip;
    muzzleZ = rf.muzzleZ;
    flashColor = 0x7dd3fc;
  } else if (weaponMode === 'dual') {
    const rr = createRevolverMesh(isGrand, true);
    weaponPivot.add(rr.group);
    muzzleZ = rr.muzzleZ;

    // Left-hand matching revolver
    leftWeaponPivot = new THREE.Group();
    leftWeaponPivot.position.set(0, -0.64, 0.16);
    leftArmPivot.add(leftWeaponPivot);
    const lr = createRevolverMesh(isGrand, true);
    leftWeaponPivot.add(lr.group);
    leftMuzzlePoint = new THREE.Object3D();
    leftMuzzlePoint.position.set(0, 0.08, lr.muzzleZ);
    leftWeaponPivot.add(leftMuzzlePoint);
    leftMuzzleFlash = new THREE.Mesh(
      new THREE.SphereGeometry(0.19, 6, 6),
      new THREE.MeshBasicMaterial({ color: flashColor, transparent: true, opacity: 0.92 })
    );
    leftMuzzleFlash.position.copy(leftMuzzlePoint.position);
    leftMuzzleFlash.visible = false;
    leftWeaponPivot.add(leftMuzzleFlash);
  } else {
    const rv = createRevolverMesh(isGrand, isBounty && !isGrand);
    weaponPivot.add(rv.group);
    handRevolver = rv.group;
    muzzleZ = rv.muzzleZ;
    if (weaponMode === 'bounty' && isBounty) {
      rv.group.visible = false; // starts holstered
      flashColor = 0xfde047;
    }
  }

  const muzzlePoint = new THREE.Object3D();
  muzzlePoint.position.set(0, 0.08, muzzleZ);
  weaponPivot.add(muzzlePoint);

  const muzzleFlash = new THREE.Mesh(
    new THREE.SphereGeometry(weaponMode === 'shotgun' ? 0.3 : weaponMode === 'antique_rifle' ? 0.25 : 0.19, 6, 6),
    new THREE.MeshBasicMaterial({ color: flashColor, transparent: true, opacity: 0.92 })
  );
  muzzleFlash.position.copy(muzzlePoint.position);
  muzzleFlash.visible = false;
  weaponPivot.add(muzzleFlash);

  let bountyHalo: THREE.Mesh | undefined;
  if (isBounty) {
    bountyHalo = new THREE.Mesh(
      new THREE.RingGeometry(0.95, 1.15, 24),
      new THREE.MeshBasicMaterial({ color: 0xfbbf24, transparent: true, opacity: 0.5, side: THREE.DoubleSide })
    );
    bountyHalo.rotation.x = -Math.PI / 2;
    bountyHalo.position.y = 0.08;
    bountyHalo.visible = false;
    rootPivot.add(bountyHalo);
  }

  const scale = isGrand ? 1.07 : isAntique ? 1.05 : 1.0;
  rootPivot.scale.setScalar(scale);

  applyTowerCelOutlines(rootPivot, torsoPivot);
  return {
    rootPivot,
    torsoPivot,
    headPivot,
    leftArmPivot,
    rightArmPivot,
    leftLegPivot,
    rightLegPivot,
    weaponPivot,
    muzzlePoint,
    muzzleFlash,
    weaponKind: weaponMode === 'shotgun' || weaponMode === 'antique_rifle' ? 'two_handed' : 'pistol',
    weaponMode,
    holsterRevolver,
    handRevolver,
    leftWeaponPivot,
    leftMuzzlePoint,
    leftMuzzleFlash,
    shotgunBreakPivot,
    stripperClip,
    bountyHalo,
  };
}

export function createBountyCrosshair(): THREE.Group {
  const g = new THREE.Group();
  const goldMat = new THREE.MeshBasicMaterial({ color: 0xfbbf24, side: THREE.DoubleSide, transparent: true, opacity: 0.92 });
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.45, 0.56, 20), goldMat);
  g.add(ring);
  for (let i = 0; i < 4; i++) {
    const tick = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.28, 0.04), goldMat);
    const a = (i * Math.PI) / 2;
    tick.position.set(Math.cos(a) * 0.62, Math.sin(a) * 0.62, 0);
    tick.rotation.z = a + Math.PI / 2;
    g.add(tick);
  }
  const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.14, 0), new THREE.MeshBasicMaterial({ color: 0xfef08a }));
  g.add(core);
  return g;
}

function applyAssassinHood(rig: R6Rig, hoodColor: number, accentColor: number) {
  const hoodMat = mat(hoodColor, 0.82, 0.15);
  const maskMat = mat(0x090d14, 0.9, 0.1);
  const trimMat = mat(accentColor, 0.28, 0.6, { emissive: accentColor, emissiveIntensity: 0.85 });

  // Cowl/hood sides, top, back
  const top = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.22, 0.94), hoodMat));
  top.position.set(0, 0.74, -0.04);
  const back = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.94, 0.82, 0.34), hoodMat));
  back.position.set(0, 0.42, -0.34);
  const sideL = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.76, 0.74), hoodMat));
  sideL.position.set(-0.4, 0.42, -0.08);
  const sideR = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.76, 0.74), hoodMat));
  sideR.position.set(0.4, 0.42, -0.08);
  // Draped lower-face stealth mask
  const mask = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.36, 0.44), maskMat));
  mask.position.set(0, 0.2, 0.18);
  // Subtle hood edge accent trim
  const trim = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.05, 0.08), trimMat);
  trim.position.set(0, 0.62, 0.34);
  // Neck scarf / collar cloak
  const collar = addShadow(new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.26, 0.82), hoodMat));
  collar.position.set(0, 0.56, -0.04);
  rig.headPivot.add(top, back, sideL, sideR, mask, trim);
  rig.torsoPivot.add(collar);
}

function attachBarrelSuppressor(weaponPivot: THREE.Group, zPos: number, length: number, radius: number) {
  const supMat = mat(0x111827, 0.45, 0.72);
  const sup = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, length, 8), supMat);
  sup.rotation.x = Math.PI / 2;
  sup.position.set(0, 0.06, zPos + length * 0.4);
  weaponPivot.add(sup);
}

function applyCloakShimmer(rig: R6Rig, opacity: number) {
  const mats: THREE.Material[] = [];
  rig.rootPivot.traverse((child) => {
    const m = child as THREE.Mesh;
    if (!m.isMesh || m === rig.muzzleFlash) return;
    if (m.material instanceof THREE.MeshStandardMaterial || m.material instanceof THREE.MeshToonMaterial) {
      const cloned = m.material.clone();
      cloned.transparent = true;
      cloned.opacity = opacity;
      cloned.depthWrite = false;
      m.material = cloned;
      mats.push(cloned);
    }
  });
  rig.cloakMaterials = mats;
}

export function createAssassinModel(topTier: number, bottomTier: number, isTier6 = false): R6Rig {
  const isSniper = isTier6 || topTier >= 3;
  const isCloaked = isTier6 || bottomTier >= 3;
  const isExplosive = isTier6 || topTier >= 5;
  const accent = isTier6 ? 0xc084fc : isSniper ? 0xf97316 : isCloaked ? 0x22d3ee : 0x38bdf8;

  const rig = createR6Rig({
    skin: 0x374151,
    torso: isTier6 ? 0x160d26 : isCloaked ? 0x0b1220 : 0x111827,
    legs: 0x090d14,
    vest: isTier6 ? 0x3b0764 : 0x1e293b,
    visor: accent,
    visorEmissive: accent,
    backpack: isSniper ? 0x0f172a : undefined,
    weapon: isSniper ? 'dmr' : 'pistol',
    scale: isTier6 ? 1.12 : 1.04,
  });

  applyAssassinHood(rig, isTier6 ? 0x1e1038 : 0x0b101b, accent);

  // Stealth kit: diagonal bandolier of marking darts across the chest + reverse-grip serrated combat knife in the off hand
  {
    const bandMat = sMat(0x1c222b, 0.7, 0.2);
    const dartMat = sMat(accent, 0.3, 0.5, accent, 0.9);
    const band = new THREE.Mesh(sBox(0.2, 1.1, 0.08), bandMat);
    band.position.set(0, 0.06, 0.34);
    band.rotation.z = 0.62;
    rig.torsoPivot.add(band);
    for (let di = 0; di < 5; di++) {
      const dart = new THREE.Mesh(sBox(0.05, 0.1, 0.05), dartMat);
      markDetail(dart);
      const t = (di - 2) * 0.2;
      dart.position.set(-Math.sin(0.62) * -t * 1.0, Math.cos(0.62) * t + 0.06, 0.4);
      dart.rotation.z = 0.62;
      rig.torsoPivot.add(dart);
    }
    // knife: hilt in fist, blade running up the forearm (reverse grip), serrated spine
    const knife = new THREE.Group();
    knife.position.set(0.0, -0.66, 0.22);
    const hilt = new THREE.Mesh(sBox(0.06, 0.16, 0.06), sMat(0x111418, 0.8, 0.2));
    const guard = new THREE.Mesh(sBox(0.12, 0.03, 0.05), sMat(0x4a525b, 0.4, 0.7));
    guard.position.y = 0.09;
    const blade = new THREE.Mesh(sBox(0.04, 0.36, 0.09), sMat(0xcfd6de, 0.22, 0.9));
    blade.position.y = 0.28;
    knife.add(hilt, guard, blade);
    for (let ki = 0; ki < 4; ki++) {
      const tooth = new THREE.Mesh(sBox(0.03, 0.03, 0.03), sMat(0xcfd6de, 0.22, 0.9));
      tooth.position.set(0, 0.16 + ki * 0.07, -0.055);
      markDetail(tooth);
      knife.add(tooth);
    }
    rig.leftArmPivot.add(knife);
  }

  if (isSniper) {
    // Long suppressed heavy tactical sniper rifle barrel + scope rail
    attachBarrelSuppressor(rig.weaponPivot, 1.24, 0.72, 0.064);
    const scope = new THREE.Mesh(
      new THREE.CylinderGeometry(0.075, 0.075, 0.56, 8),
      mat(0x0f172a, 0.35, 0.75)
    );
    scope.rotation.x = Math.PI / 2;
    scope.position.set(0, 0.24, 0.34);
    rig.weaponPivot.add(scope);
    rig.muzzlePoint.position.set(0, 0.06, 2.02);

    if (isExplosive) {
      // Glowing explosive chamber/muzzle band on 5-0 Explosive Sniper & Tier 6 Apex Phantom
      const core = new THREE.Mesh(
        new THREE.BoxGeometry(0.14, 0.16, 0.34),
        mat(isTier6 ? 0xd946ef : 0xf97316, 0.2, 0.5, {
          emissive: isTier6 ? 0xc026d3 : 0xea580c,
          emissiveIntensity: 1.5,
        })
      );
      core.position.set(0, 0.08, 0.72);
      rig.weaponPivot.add(core);
    }
    rig.weaponKind = 'two_handed';
  } else {
    // One-handed suppressed pistol (rightArmPivot forward, leftArmPivot across chest)
    attachBarrelSuppressor(rig.weaponPivot, 0.56, 0.42, 0.048);
    rig.muzzlePoint.position.set(0, 0.06, 1.02);
    rig.weaponKind = 'pistol';
  }

  // One-Knee Sniper Kneel Pose (Top Path 3-0 to 5-0 & Tier 6):
  // Left leg bent forward supporting elbow; right leg kneeling back; all bottoms flush at localY = 0.00.
  if (isSniper) {
    const legMat = mat(0x090d14, 0.78, 0.1);
    const kneePadMat = mat(isTier6 ? 0x4c1d95 : 0x1e293b, 0.52, 0.35);
    const bootMat = mat(0x111827, 0.85, 0.12);

    // Clear standing straight legs and replace with articulated kneeling legs
    while (rig.leftLegPivot.children.length > 0) rig.leftLegPivot.remove(rig.leftLegPivot.children[0]);
    while (rig.rightLegPivot.children.length > 0) rig.rightLegPivot.remove(rig.rightLegPivot.children[0]);

    // Lower torso into a grounded kneeling sniper stance leaning forward into the rifle
    rig.torsoPivot.position.set(0, 0.90, -0.02);
    rig.torsoPivot.rotation.x = 0.14;
    rig.headPivot.rotation.x = -0.10;

    // Left leg bent forward (supports left elbow; boot flat at localY = 0.00)
    rig.leftLegPivot.position.set(-0.24, 0.48, 0.06);
    const lThigh = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.36, 0.56), legMat));
    lThigh.position.set(0, 0.04, 0.24);
    lThigh.rotation.x = -0.14;
    const lKneePad = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.40, 0.22, 0.22), kneePadMat));
    lKneePad.position.set(0, 0.10, 0.52);
    const lShin = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.56, 0.36), legMat));
    lShin.position.set(0, -0.20, 0.48); // bottom = 0.48 - 0.20 - 0.28 = 0.00 exact
    const lBoot = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.18, 0.26), bootMat));
    lBoot.position.set(0, -0.39, 0.65); // bottom = 0.48 - 0.39 - 0.09 = 0.00 exact
    rig.leftLegPivot.add(lThigh, lKneePad, lShin, lBoot);

    // Right leg kneeling back (knee & shin flat along ground at localY = 0.00)
    rig.rightLegPivot.position.set(0.24, 0.48, -0.04);
    const rThigh = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.48, 0.36), legMat));
    rThigh.position.set(0, -0.24, -0.04); // bottom = 0.48 - 0.24 - 0.24 = 0.00 exact
    const rKneePad = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.40, 0.20, 0.24), kneePadMat));
    rKneePad.position.set(0, -0.38, 0.08); // bottom = 0.48 - 0.38 - 0.10 = 0.00 exact
    const rShin = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.32, 0.56), legMat));
    rShin.position.set(0, -0.32, -0.34); // bottom = 0.48 - 0.32 - 0.16 = 0.00 exact
    const rBoot = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.26, 0.20), bootMat));
    rBoot.position.set(0, -0.35, -0.62); // bottom = 0.48 - 0.35 - 0.13 = 0.00 exact
    rig.rightLegPivot.add(rThigh, rKneePad, rShin, rBoot);
  }

  // Subtle shoulder cape / flowing scarf tails on Tier 3+ or Apex
  if (isSniper || isCloaked) {
    const capeMat = mat(isTier6 ? 0x2e1065 : 0x0f172a, 0.85, 0.15);
    const cape = addShadow(new THREE.Mesh(new THREE.BoxGeometry(1.06, isSniper ? 0.88 : 1.15, 0.1), capeMat));
    cape.position.set(0, isSniper ? 0.08 : -0.02, -0.42);
    cape.rotation.x = isSniper ? 0.28 : 0.14;
    rig.torsoPivot.add(cape);
  }

  // Subtle base ring to distinguish Assassin cloaked/apex state visually
  const baseRingColor = isTier6 ? 0xc084fc : isCloaked ? 0x22d3ee : isSniper ? 0xf97316 : 0x64748b;
  const ring = new THREE.Mesh(
    new THREE.RingGeometry(0.75, 0.96, 24),
    new THREE.MeshBasicMaterial({ color: baseRingColor, side: THREE.DoubleSide, transparent: true, opacity: 0.72 })
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.04;
  rig.rootPivot.add(ring);

  if (isCloaked) {
    applyCloakShimmer(rig, 0.44);
  }

  // Exact top-surface grounding offset across standing or kneeling pose so nothing clips into cliffs
  const assOffset = computeRootGroundOffset(rig.rootPivot, new Set([rig.muzzleFlash]), 0.025);
  rig.groundOffsetY = assOffset;
  rig.rootPivot.position.y = assOffset;
  applyTowerCelOutlines(rig.rootPivot, rig.torsoPivot);

  return rig;
}

export interface SupplyTruckRig {
  rootPivot: THREE.Group;
  turretPivot: THREE.Group;
  weaponPivot: THREE.Group;
  muzzlePoint: THREE.Object3D;
  muzzleFlash: THREE.Mesh;
  beaconMesh: THREE.Mesh;
  auraRing: THREE.Mesh;
}

export function createSupplyTruckModel(topTier: number, bottomTier: number, isTier6 = false): SupplyTruckRig {
  const rootPivot = new THREE.Group();
  const hasMg = isTier6 || topTier >= 3;
  const isFortress = isTier6 || topTier >= 5;
  const hasRockets = isTier6 || topTier >= 4;
  const isLogistics = isTier6 || bottomTier >= 3;
  const hasFlares = isTier6 || bottomTier >= 4;
  const isGrand = isTier6 || bottomTier >= 5;

  const hullColor = isTier6 ? 0x1f2937 : isFortress ? 0x334155 : isGrand ? 0x294438 : 0x4b5c3f;
  const hullMat = mat(hullColor, 0.62, 0.32);
  const darkMat = mat(0x181e24, 0.72, 0.45);
  const trimMat = mat(
    isTier6 ? 0xf59e0b : isFortress ? 0x94a3b8 : isGrand ? 0x10b981 : 0x3a4731,
    0.5,
    0.4
  );
  const crateMat = mat(0x7d6b47, 0.85, 0.12);
  const ammoMat = mat(0x3f4e32, 0.78, 0.2);
  const glassMat = mat(0x38bdf8, 0.18, 0.82, { emissive: 0x0c4a6e, emissiveIntensity: 0.45 });

  // Ground chassis & 6x6 rugged wheels
  const chassis = addShadow(new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.36, 4.45), darkMat));
  chassis.position.set(0, 0.56, 0);
  rootPivot.add(chassis);

  const wheelGeo = sCyl(0.46, 0.46, 0.36, 10);
  const hubGeo = sCyl(0.24, 0.24, 0.4, 8);
  const hubMat = sMat(0x64748b, 0.38, 0.65);
  const wheelZPositions = [1.45, -0.35, -1.55];
  for (const wz of wheelZPositions) {
    for (const wx of [-1.14, 1.14]) {
      const w = addShadow(new THREE.Mesh(wheelGeo, darkMat));
      w.rotation.z = Math.PI / 2;
      w.position.set(wx, 0.46, wz);
      const hub = new THREE.Mesh(hubGeo, hubMat);
      hub.rotation.z = Math.PI / 2;
      hub.position.set(wx, 0.46, wz);
      markDetail(hub);
      rootPivot.add(w, hub);
    }
  }

  // Forward armored cab
  const cab = addShadow(new THREE.Mesh(sBox(2.12, 1.25, 1.48), hullMat));
  cab.position.set(0, 1.32, 1.38);
  const hood = addShadow(new THREE.Mesh(sBox(1.96, 0.72, 0.62), trimMat));
  hood.position.set(0, 1.04, 2.24);
  const windshield = new THREE.Mesh(sBox(1.78, 0.48, 0.12), glassMat);
  windshield.position.set(0, 1.56, 2.09);
  const bumper = addShadow(new THREE.Mesh(sBox(2.3, 0.34, 0.3), darkMat));
  bumper.position.set(0, 0.74, 2.48);
  rootPivot.add(cab, hood, windshield, bumper);
  // Headlights, taillights, side mirrors, cab hatch, exhaust & mud flaps
  const hlMat = sMat(0xfef08a, 0.12, 0.1, 0xfbbf24, 1.5);
  const tlMat = sMat(0xef4444, 0.18, 0.1, 0xdc2626, 1.3);
  for (const sx of [-1, 1]) {
    part(rootPivot, 0.28, 0.16, 0.08, sx * 0.72, 1.04, 2.56, hlMat, false, true);
    part(rootPivot, 0.28, 0.14, 0.08, sx * 0.82, 0.9, -2.21, tlMat, false, true);
    part(rootPivot, 0.14, 0.26, 0.12, sx * 1.18, 1.56, 1.92, darkMat, false, true); // side mirrors
    part(rootPivot, 0.42, 0.24, 0.08, sx * 1.14, 0.68, -1.96, darkMat, false, true); // mud flaps
  }
  part(rootPivot, 0.62, 0.1, 0.52, -0.45, 1.98, 1.38, darkMat, false, true); // cab hatch
  const exh = addShadow(new THREE.Mesh(sCyl(0.08, 0.09, 1.35, 6), darkMat));
  exh.position.set(1.08, 1.62, 0.62);
  markDetail(exh);
  rootPivot.add(exh);

  // Rear cargo bed with side rails & ammo crates
  const bed = addShadow(new THREE.Mesh(new THREE.BoxGeometry(2.26, 0.34, 2.75), trimMat));
  bed.position.set(0, 0.9, -0.82);
  const railL = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.62, 2.72), hullMat));
  railL.position.set(-1.05, 1.32, -0.82);
  const railR = railL.clone();
  railR.position.x = 1.05;
  const tailgate = addShadow(new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.62, 0.16), hullMat));
  tailgate.position.set(0, 1.32, -2.12);
  rootPivot.add(bed, railL, railR, tailgate);

  // Stacked ammo & medical supply crates
  const crate1 = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.66, 0.9), crateMat));
  crate1.position.set(-0.48, 1.4, -0.4);
  const crate2 = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.58, 0.85), ammoMat));
  crate2.position.set(0.46, 1.36, -0.48);
  const crate3 = addShadow(new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.52, 0.78), crateMat));
  crate3.position.set(0, 1.33, -1.48);
  const crossMat = mat(0x22c55e, 0.25, 0.3, { emissive: 0x16a34a, emissiveIntensity: 0.75 });
  const medCrossH = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.14, 0.06), crossMat);
  medCrossH.position.set(0, 1.35, -2.21);
  const medCrossV = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.48, 0.06), crossMat);
  medCrossV.position.set(0, 1.35, -2.21);
  rootPivot.add(crate1, crate2, crate3, medCrossH, medCrossV);

  // Comms antenna + glowing beacon
  const antenna = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 1.75, 6), darkMat);
  antenna.position.set(-0.78, 2.75, 0.95);
  const beaconColor = isTier6 ? 0xfbbf24 : isGrand ? 0x10b981 : isLogistics ? 0x38bdf8 : isFortress ? 0xf97316 : 0x4ade80;
  const beaconMesh = new THREE.Mesh(
    new THREE.SphereGeometry(0.16, 10, 10),
    new THREE.MeshBasicMaterial({ color: beaconColor })
  );
  beaconMesh.position.set(-0.78, 3.66, 0.95);
  rootPivot.add(antenna, beaconMesh);

  // Heavy side armor skirts on Mobile Fortress / Tier 6
  if (isFortress) {
    const skirtL = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.88, 4.3), darkMat));
    skirtL.position.set(-1.32, 0.92, 0.05);
    const skirtR = skirtL.clone();
    skirtR.position.x = 1.32;
    const plow = addShadow(new THREE.Mesh(new THREE.BoxGeometry(2.55, 0.64, 0.44), trimMat));
    plow.position.set(0, 0.72, 2.66);
    rootPivot.add(skirtL, skirtR, plow);
  }

  // Hazard flare racks on Bottom 4+ / Tier 6
  if (hasFlares) {
    const flareMat = mat(0xf97316, 0.25, 0.4, { emissive: 0xea580c, emissiveIntensity: 0.9 });
    const rackL = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.28, 0.9), flareMat);
    rackL.position.set(-1.18, 1.72, -1.3);
    const rackR = rackL.clone();
    rackR.position.x = 1.18;
    rootPivot.add(rackL, rackR);
  }

  // Automated Roof MG Turret & optional Rocket Pod (Top 3+ / Tier 6)
  const turretPivot = new THREE.Group();
  turretPivot.position.set(0, 2.02, 1.32);
  const weaponPivot = new THREE.Group();
  turretPivot.add(weaponPivot);

  const muzzlePoint = new THREE.Object3D();
  muzzlePoint.position.set(0, 0.14, 1.5);
  weaponPivot.add(muzzlePoint);
  const muzzleFlash = new THREE.Mesh(
    new THREE.SphereGeometry(0.22, 8, 8),
    new THREE.MeshBasicMaterial({ color: 0xfef08a })
  );
  muzzleFlash.visible = false;
  muzzlePoint.add(muzzleFlash);

  if (hasMg) {
    const mount = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.34, 0.72), darkMat));
    const shield = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.5, 0.12), trimMat));
    shield.position.set(0, 0.26, 0.34);
    turretPivot.add(mount, shield);

    const gunBody = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.28, 0.88), darkMat));
    gunBody.position.set(0, 0.18, 0.3);
    weaponPivot.add(gunBody);
    if (isFortress) {
      const bL = addShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.15, 8), darkMat));
      bL.rotation.x = Math.PI / 2;
      bL.position.set(-0.14, 0.18, 0.95);
      const bR = bL.clone();
      bR.position.x = 0.14;
      weaponPivot.add(bL, bR);
    } else {
      const b = addShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.05, 8), darkMat));
      b.rotation.x = Math.PI / 2;
      b.position.set(0, 0.18, 0.9);
      weaponPivot.add(b);
    }

    if (hasRockets) {
      const podMat = mat(isTier6 ? 0xd97706 : 0x64748b, 0.4, 0.55);
      const pod = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.46, 0.92), podMat));
      pod.position.set(0.62, 0.32, 0.18);
      weaponPivot.add(pod);
    }
  }
  rootPivot.add(turretPivot);

  // Subtle support aura ring on ground
  const auraRing = new THREE.Mesh(
    new THREE.RingGeometry(1.75, 2.02, 32),
    new THREE.MeshBasicMaterial({
      color: beaconColor,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.72,
    })
  );
  auraRing.rotation.x = -Math.PI / 2;
  auraRing.position.y = 0.05;
  rootPivot.add(auraRing);

  applyTowerCelOutlines(rootPivot, turretPivot);
  return {
    rootPivot,
    turretPivot,
    weaponPivot,
    muzzlePoint,
    muzzleFlash,
    beaconMesh,
    auraRing,
  };
}

export function createJTACModel(topTier: number, bottomTier: number, isTier6 = false): R6Rig {
  const isApex = isTier6;
  const isTopBranch = topTier >= 3 || isApex;
  const isBotBranch = bottomTier >= 3 || isApex;

  const rootPivot = new THREE.Group();
  const shirtColor = isApex ? 0x1f2937 : isTopBranch ? 0x4b5563 : isBotBranch ? 0x5c3c28 : 0x525e4a;
  const vestColor = isApex ? 0xb45309 : isTopBranch ? 0x334155 : isBotBranch ? 0x7c2d12 : 0x2e3529;
  const pantsColor = isApex ? 0x111827 : 0x3b352c;
  const helmetColor = isApex ? 0xf59e0b : isTopBranch ? 0x475569 : isBotBranch ? 0x9a3412 : 0x3f4a39;
  const radioGlow = isApex ? 0xfde047 : isBotBranch ? 0xf97316 : isTopBranch ? 0x38bdf8 : 0x4ade80;

  const shirtMat = mat(shirtColor, 0.72, 0.14);
  const vestMat = mat(vestColor, 0.62, 0.25);
  const pantsMat = mat(pantsColor, 0.78, 0.1);
  const skinMat = mat(0xd8b18d, 0.7, 0.05);
  const helmetMat = mat(helmetColor, 0.55, 0.32);
  const darkMat = mat(0x181c22, 0.45, 0.58);
  const glowMat = mat(radioGlow, 0.15, 0.35, { emissive: radioGlow, emissiveIntensity: 1.5 });

  // R6 Legs
  const leftLegPivot = new THREE.Group();
  leftLegPivot.position.set(-0.26, 1.0, 0);
  const leftLeg = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.46, 1.0, 0.46), pantsMat));
  leftLeg.position.y = -0.5;
  const leftBoot = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.24, 0.5), darkMat));
  leftBoot.position.set(0, -0.88, 0.03);
  leftLegPivot.add(leftLeg, leftBoot);

  const rightLegPivot = new THREE.Group();
  rightLegPivot.position.set(0.26, 1.0, 0);
  const rightLeg = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.46, 1.0, 0.46), pantsMat));
  rightLeg.position.y = -0.5;
  const rightBoot = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.24, 0.5), darkMat));
  rightBoot.position.set(0, -0.88, 0.03);
  rightLegPivot.add(rightLeg, rightBoot);
  rootPivot.add(leftLegPivot, rightLegPivot);

  // Torso & Tactical Vest
  const torsoPivot = new THREE.Group();
  torsoPivot.position.set(0, 1.0, 0);
  const torso = addShadow(new THREE.Mesh(new THREE.BoxGeometry(1.0, 1.0, 0.52), shirtMat));
  torso.position.y = 0.5;
  const vest = addShadow(new THREE.Mesh(new THREE.BoxGeometry(1.08, 0.78, 0.62), vestMat));
  vest.position.y = 0.52;
  const pouchL = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.24, 0.14), darkMat));
  pouchL.position.set(-0.28, 0.34, 0.34);
  const pouchR = pouchL.clone();
  pouchR.position.x = 0.28;
  // Chest radio handset / laser indicator
  const chestBox = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.18, 0.12), darkMat);
  chestBox.position.set(0, 0.62, 0.34);
  const chestLed = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.05, 0.04), glowMat);
  chestLed.position.set(0, 0.66, 0.41);
  torsoPivot.add(torso, vest, pouchL, pouchR, chestBox, chestLed);

  // Radio Backpack + Whip Antennas + Laser Designator Module
  const pack = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.72, 0.36), darkMat));
  pack.position.set(0, 0.54, -0.44);
  const packPanel = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.16, 0.06), vestMat);
  packPanel.position.set(0, 0.72, -0.64);
  const packLed = new THREE.Mesh(new THREE.SphereGeometry(0.06, 6, 6), glowMat);
  packLed.position.set(0.22, 0.72, -0.65);
  const ant1 = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.028, 1.35, 6), darkMat);
  ant1.position.set(-0.24, 1.48, -0.5);
  ant1.rotation.x = -0.08;
  torsoPivot.add(pack, packPanel, packLed, ant1);

  if (isTopBranch || isBotBranch) {
    const ant2 = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.028, 1.65, 6), darkMat);
    ant2.position.set(0.24, 1.6, -0.52);
    ant2.rotation.x = -0.12;
    const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.075, 6, 6), glowMat);
    beacon.position.set(0.24, 2.42, -0.62);
    torsoPivot.add(ant2, beacon);
  }

  // Head + Comms Headset Helmet
  const headPivot = new THREE.Group();
  headPivot.position.set(0, 1.0, 0);
  const head = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.68, 0.68), skinMat));
  head.position.y = 0.34;
  const helmDome = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.34, 0.78), helmetMat));
  helmDome.position.set(0, 0.57, -0.02);
  const brim = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.08, 0.16), darkMat));
  brim.position.set(0, 0.45, 0.38);
  // Tactical visor sunglasses
  const visor = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.16, 0.06), mat(isApex ? 0xfbbf24 : isTopBranch ? 0x0ea5e9 : isBotBranch ? 0xf97316 : 0x1e293b, 0.18, 0.8));
  visor.position.set(0, 0.36, 0.35);
  // Ear-cup comms headset + boom mic
  const cupL = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.24, 0.24), darkMat));
  cupL.position.set(-0.4, 0.33, 0.02);
  const cupR = cupL.clone();
  cupR.position.x = 0.4;
  const boom = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.04, 0.04), darkMat);
  boom.position.set(-0.22, 0.2, 0.34);
  const micTip = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.06, 0.06), glowMat);
  micTip.position.set(-0.06, 0.2, 0.34);
  headPivot.add(head, helmDome, brim, visor, cupL, cupR, boom, micTip);
  // Signature JTAC orange/amber/sky helmet & shoulder marker bands for top-down read
  const accentCol = isApex ? 0xfbbf24 : isBotBranch ? 0xf97316 : isTopBranch ? 0x38bdf8 : 0xf97316;
  const accentMat = sMat(accentCol, 0.32, 0.25, accentCol, 0.55);
  part(headPivot, 0.78, 0.07, 0.8, 0, 0.49, -0.02, accentMat, false, true);
  part(torsoPivot, 0.18, 0.09, 0.36, -0.48, 0.92, 0, accentMat, false, true);
  part(torsoPivot, 0.18, 0.09, 0.36, 0.48, 0.92, 0, accentMat, false, true);
  part(headPivot, 0.24, 0.04, 0.04, 0, 0.2, 0.345, sMat(0x5b3d2c, 0.8, 0.05), false, true);
  if (isApex || bottomTier >= 3) {
    const nvgMount = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.12, 0.18), darkMat));
    nvgMount.position.set(0, 0.56, 0.42);
    const l1 = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.16, 8), glowMat);
    l1.rotation.x = Math.PI / 2;
    l1.position.set(-0.09, 0.54, 0.49);
    const l2 = l1.clone();
    l2.position.x = 0.09;
    headPivot.add(nvgMount, l1, l2);
  }
  torsoPivot.add(headPivot);

  // Arms: Right arm holds one-handed tactical pistol, Left arm across chest (with laser designator on T3+)
  const leftArmPivot = new THREE.Group();
  leftArmPivot.position.set(-0.73, 0.85, 0);
  const leftArm = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.92, 0.42), shirtMat));
  leftArm.position.y = -0.34;
  const leftGlove = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.43, 0.24, 0.43), darkMat));
  leftGlove.position.y = -0.7;
  leftArmPivot.add(leftArm, leftGlove);
  if (isTopBranch || isBotBranch) {
    const designator = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.2, 0.34), darkMat));
    designator.position.set(0, -0.76, 0.2);
    const lens = new THREE.Mesh(new THREE.SphereGeometry(0.055, 6, 6), glowMat);
    lens.position.set(0, -0.76, 0.38);
    leftArmPivot.add(designator, lens);
  }

  const rightArmPivot = new THREE.Group();
  rightArmPivot.position.set(0.73, 0.85, 0);
  const rightArm = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.92, 0.42), shirtMat));
  rightArm.position.y = -0.34;
  const rightGlove = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.43, 0.24, 0.43), darkMat));
  rightGlove.position.y = -0.7;
  rightArmPivot.add(rightArm, rightGlove);

  // One-handed tactical pistol in right hand
  const weaponPivot = new THREE.Group();
  weaponPivot.position.set(0, -0.78, 0.08);
  const pistolGrip = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.24, 0.14), darkMat));
  pistolGrip.position.set(0, -0.05, 0);
  const pistolSlide = addShadow(
    new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.13, 0.48), mat(isApex ? 0xd97706 : 0x334155, 0.32, 0.72))
  );
  pistolSlide.position.set(0, 0.08, 0.14);
  const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.26, 8), darkMat);
  barrel.rotation.x = Math.PI / 2;
  barrel.position.set(0, 0.08, 0.44);
  weaponPivot.add(pistolGrip, pistolSlide, barrel);

  const muzzlePoint = new THREE.Object3D();
  muzzlePoint.position.set(0, 0.08, 0.58);
  const muzzleFlash = new THREE.Mesh(
    new THREE.SphereGeometry(0.16, 6, 6),
    new THREE.MeshBasicMaterial({ color: 0xfef08a })
  );
  muzzleFlash.visible = false;
  muzzlePoint.add(muzzleFlash);
  weaponPivot.add(muzzlePoint);
  rightArmPivot.add(weaponPivot);

  // Initial pose: low-ready trigger discipline (left arm across chest)
  rightArmPivot.rotation.set(-Math.PI / 2 + 0.74, 0, 0);
  leftArmPivot.rotation.set(-0.78, 0.42, 0.78);
  weaponPivot.rotation.set(Math.PI / 2 - 0.08, 0, 0);

  torsoPivot.add(leftArmPivot, rightArmPivot);
  rootPivot.add(torsoPivot);

  const groundOffsetY = computeRootGroundOffset(rootPivot);
  applyTowerCelOutlines(rootPivot, torsoPivot);
  return {
    rootPivot,
    torsoPivot,
    headPivot,
    leftArmPivot,
    rightArmPivot,
    leftLegPivot,
    rightLegPivot,
    weaponPivot,
    muzzlePoint,
    muzzleFlash,
    weaponKind: 'pistol',
    groundOffsetY,
  };
}

export function createJTACPlaneModel(kind: 'strike_jet' | 'a10' | 'napalm_light' | 'napalm_heavy' | 'stratofortress'): THREE.Group {
  const g = new THREE.Group();
  if (kind === 'a10') {
    const hullMat = mat(0x52606d, 0.5, 0.5);
    const darkMat = mat(0x1f2933, 0.48, 0.58);
    const accentMat = mat(0xfbbf24, 0.35, 0.3);
    const glowMat = mat(0xf97316, 0.12, 0.3, { emissive: 0xea580c, emissiveIntensity: 1.8 });

    const fuselage = addShadow(new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.78, 5.8), hullMat));
    const nose = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.66, 1.35), darkMat));
    nose.position.set(0, -0.04, 3.25);
    // Iconic GAU-8 rotary cannon barrel
    const gun = addShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 1.25, 8), darkMat));
    gun.rotation.x = Math.PI / 2;
    gun.position.set(0, -0.22, 4.1);
    const canopy = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.44, 1.4), mat(0x38bdf8, 0.15, 0.85, { emissive: 0x0369a1, emissiveIntensity: 0.4 }));
    canopy.position.set(0, 0.52, 1.65);

    // Wide straight A-10 wings + ordnance pylons
    const wings = addShadow(new THREE.Mesh(new THREE.BoxGeometry(9.2, 0.18, 1.45), hullMat));
    wings.position.set(0, -0.05, 0.15);
    for (const sx of [-3.1, -2.0, 2.0, 3.1]) {
      const pod = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.34, 1.2), darkMat));
      pod.position.set(sx, -0.32, 0.3);
      const tip = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.28, 0.28), accentMat);
      tip.position.set(sx, -0.32, 0.92);
      g.add(pod, tip);
    }

    // Twin high-mounted rear turbofan engines + twin vertical tail fins
    const hTail = addShadow(new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.14, 0.95), hullMat));
    hTail.position.set(0, 0.18, -2.65);
    for (const side of [-1, 1]) {
      const eng = addShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.38, 1.85, 8), darkMat));
      eng.rotation.x = Math.PI / 2;
      eng.position.set(side * 1.05, 0.48, -1.75);
      const burner = new THREE.Mesh(new THREE.SphereGeometry(0.28, 6, 6), glowMat);
      burner.position.set(side * 1.05, 0.48, -2.72);
      const vFin = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.35, 1.15), darkMat));
      vFin.position.set(side * 1.82, 0.72, -2.58);
      const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.26, 1.18), accentMat);
      stripe.position.set(side * 1.82, 1.15, -2.58);
      g.add(eng, burner, vFin, stripe);
    }
    g.add(fuselage, nose, gun, canopy, wings, hTail);
    return g;
  }

  if (kind === 'stratofortress') {
    const hullMat = mat(0x27303f, 0.52, 0.48);
    const darkMat = mat(0x111827, 0.5, 0.55);
    const orangeMat = mat(0xf97316, 0.25, 0.35, { emissive: 0xea580c, emissiveIntensity: 1.4 });
    const fuselage = addShadow(new THREE.Mesh(new THREE.BoxGeometry(1.45, 1.05, 8.6), hullMat));
    const nose = addShadow(new THREE.Mesh(new THREE.ConeGeometry(0.8, 1.8, 4), darkMat));
    nose.rotation.x = Math.PI / 2;
    nose.rotation.y = Math.PI / 4;
    nose.position.set(0, -0.05, 5.15);
    const cockpit = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.38, 1.45), mat(0xfbbf24, 0.16, 0.85, { emissive: 0xb45309, emissiveIntensity: 0.45 }));
    cockpit.position.set(0, 0.48, 3.2);

    const wings = addShadow(new THREE.Mesh(new THREE.BoxGeometry(13.6, 0.22, 1.9), hullMat));
    wings.position.set(0, 0.18, 0.2);
    for (const sx of [-4.6, -2.4, 2.4, 4.6]) {
      const pod = addShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.28, 1.65, 8), darkMat));
      pod.rotation.x = Math.PI / 2;
      pod.position.set(sx, -0.25, 0.45);
      const burn = new THREE.Mesh(new THREE.SphereGeometry(0.22, 6, 6), orangeMat);
      burn.position.set(sx, -0.25, -0.45);
      g.add(pod, burn);
    }
    const vTail = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.22, 2.25, 1.8), darkMat));
    vTail.position.set(0, 1.25, -3.5);
    const hTail = addShadow(new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.16, 1.2), hullMat));
    hTail.position.set(0, 0.2, -3.7);
    const bayGlow = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.12, 3.6), orangeMat);
    bayGlow.position.set(0, -0.52, -0.2);
    g.add(fuselage, nose, cockpit, wings, vTail, hTail, bayGlow);
    return g;
  }

  if (kind === 'napalm_light' || kind === 'napalm_heavy') {
    const isHeavy = kind === 'napalm_heavy';
    const hullMat = mat(isHeavy ? 0x7c2d12 : 0x9a3412, 0.52, 0.35);
    const darkMat = mat(0x1f242c, 0.48, 0.55);
    const flareMat = mat(0xfbbf24, 0.2, 0.3, { emissive: 0xf59e0b, emissiveIntensity: 1.5 });
    const sc = isHeavy ? 1.26 : 1.0;

    const fuselage = addShadow(new THREE.Mesh(new THREE.BoxGeometry(1.1 * sc, 0.68 * sc, 5.2 * sc), hullMat));
    const nose = addShadow(new THREE.Mesh(new THREE.ConeGeometry(0.58 * sc, 1.5 * sc, 4), darkMat));
    nose.rotation.x = Math.PI / 2;
    nose.rotation.y = Math.PI / 4;
    nose.position.set(0, 0, 3.2 * sc);
    const wings = addShadow(new THREE.Mesh(new THREE.BoxGeometry(7.2 * sc, 0.16 * sc, 1.55 * sc), hullMat));
    wings.position.set(0, -0.02, -0.1 * sc);
    const hTail = addShadow(new THREE.Mesh(new THREE.BoxGeometry(2.8 * sc, 0.12 * sc, 0.9 * sc), darkMat));
    hTail.position.set(0, 0.15 * sc, -2.2 * sc);
    const vTail = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.14 * sc, 1.15 * sc, 1.1 * sc), darkMat));
    vTail.position.set(0, 0.62 * sc, -2.1 * sc);
    for (const side of [-1, 1]) {
      const tank = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.36 * sc, 0.32 * sc, 1.4 * sc), flareMat));
      tank.position.set(side * 2.1 * sc, -0.28 * sc, 0.05);
      g.add(tank);
    }
    g.add(fuselage, nose, wings, hTail, vTail);
    return g;
  }

  return createAirstrikeJetModel();
}

export interface DroneUnitRig {
  rootPivot: THREE.Group;
  rotors: THREE.Object3D[];
  muzzlePoint: THREE.Object3D;
  muzzleFlash: THREE.Mesh;
}

export function createDroneOperatorModel(topTier: number, bottomTier: number, isTier6 = false): R6Rig {
  const rootPivot = new THREE.Group();
  const isTop = topTier >= 3 && !isTier6;
  const isBot = bottomTier >= 3 && !isTier6;

  const skinMat = mat(0xe8be9e, 0.72, 0.04);
  const uniformMat = mat(isTier6 ? 0x1e293b : isTop ? 0x263238 : isBot ? 0x2d241e : 0x2f3b32, 0.74, 0.14);
  const vestMat = mat(isTier6 ? 0xf59e0b : isTop ? 0x37474f : isBot ? 0x9a3412 : 0x3f4f3c, 0.65, 0.25);
  const packMat = mat(0x1f2933, 0.56, 0.44);
  const accentMat = mat(
    isTier6 ? 0xfbbf24 : isTop ? 0x38bdf8 : isBot ? 0xf97316 : 0x22d3ee,
    0.25,
    0.35,
    { emissive: isTier6 ? 0xd97706 : isTop ? 0x0284c7 : isBot ? 0xc2410c : 0x0891b2, emissiveIntensity: 0.7 }
  );
  const goggleMat = mat(0x0f172a, 0.28, 0.62);
  const lensMat = mat(
    isTier6 ? 0xfde047 : isBot ? 0xfb923c : 0x38bdf8,
    0.1,
    0.25,
    { emissive: isTier6 ? 0xf59e0b : isBot ? 0xea580c : 0x0ea5e9, emissiveIntensity: 1.4 }
  );
  const bootMat = mat(0x18181b, 0.62, 0.15);

  // Legs
  const leftLegPivot = new THREE.Group();
  leftLegPivot.position.set(-0.34, 1.0, 0);
  const lLeg = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.62, 1.12, 0.64), uniformMat));
  lLeg.position.y = -0.44;
  const lBoot = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.32, 0.74), bootMat));
  lBoot.position.set(0, -0.92, 0.05);
  leftLegPivot.add(lLeg, lBoot);

  const rightLegPivot = new THREE.Group();
  rightLegPivot.position.set(0.34, 1.0, 0);
  const rLeg = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.62, 1.12, 0.64), uniformMat));
  rLeg.position.y = -0.44;
  const rBoot = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.32, 0.74), bootMat));
  rBoot.position.set(0, -0.92, 0.05);
  rightLegPivot.add(rLeg, rBoot);
  rootPivot.add(leftLegPivot, rightLegPivot);

  // Torso
  const torsoPivot = new THREE.Group();
  torsoPivot.position.set(0, 1.56, 0);
  const torso = addShadow(new THREE.Mesh(new THREE.BoxGeometry(1.32, 1.18, 0.72), uniformMat));
  const vest = addShadow(new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.94, 0.8), vestMat));
  vest.position.y = 0.04;
  const chestStrip = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.12, 0.08), accentMat);
  chestStrip.position.set(0, 0.28, 0.42);
  torsoPivot.add(torso, vest, chestStrip);

  // Drone launch backpack with dual whip antennas & glowing launch bays
  const pack = addShadow(new THREE.Mesh(new THREE.BoxGeometry(1.16, 1.06, 0.56), packMat));
  pack.position.set(0, 0.06, -0.62);
  const bayTop = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.18, 0.14), accentMat);
  bayTop.position.set(0, 0.34, -0.88);
  const bayBot = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.18, 0.14), accentMat);
  bayBot.position.set(0, -0.02, -0.88);
  for (const side of [-0.46, 0.46]) {
    const ant = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.028, 1.08, 6), bootMat);
    ant.position.set(side, 0.92, -0.74);
    const antTip = new THREE.Mesh(new THREE.SphereGeometry(0.045, 6, 6), lensMat);
    antTip.position.set(side, 1.46, -0.74);
    torsoPivot.add(ant, antTip);
  }
  torsoPivot.add(pack, bayTop, bayBot);

  // Head + tactical cap + FPV VR goggles
  const headPivot = new THREE.Group();
  headPivot.position.set(0, 0.92, 0);
  const head = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.72, 0.72), skinMat));
  const helmet = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.34, 0.84), packMat));
  helmet.position.set(0, 0.25, -0.02);
  const goggleBody = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.28, 0.3), goggleMat));
  goggleBody.position.set(0, 0.04, 0.36);
  const goggleLensL = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.16, 0.06), lensMat);
  goggleLensL.position.set(-0.18, 0.04, 0.51);
  const goggleLensR = goggleLensL.clone();
  goggleLensR.position.x = 0.18;
  const goggleStrap = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.12, 0.78), bootMat);
  goggleStrap.position.set(0, 0.04, 0.0);
  const vrAnt = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.38, 6), accentMat);
  vrAnt.position.set(0.45, 0.24, 0.28);
  headPivot.add(head, helmet, goggleStrap, goggleBody, goggleLensL, goggleLensR, vrAnt);
  torsoPivot.add(headPivot);

  // Arms gripping the ruggedized two-handed tablet controller
  const leftArmPivot = new THREE.Group();
  leftArmPivot.position.set(-0.92, 0.34, 0);
  const lArm = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.54, 1.06, 0.54), uniformMat));
  lArm.position.y = -0.34;
  const lHand = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.26, 0.48), skinMat));
  lHand.position.y = -0.9;
  leftArmPivot.add(lArm, lHand);

  const rightArmPivot = new THREE.Group();
  rightArmPivot.position.set(0.92, 0.34, 0);
  const rArm = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.54, 1.06, 0.54), uniformMat));
  rArm.position.y = -0.34;
  const rHand = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.26, 0.48), skinMat));
  rHand.position.y = -0.9;
  rightArmPivot.add(rArm, rHand);

  // Two-handed ruggedized tablet controller anchored to weaponPivot (centered between hands)
  const weaponPivot = new THREE.Group();
  weaponPivot.position.set(-0.18, -0.82, 0.42);
  const tabletBody = addShadow(new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.14, 0.72), packMat));
  const tabletScreen = new THREE.Mesh(new THREE.BoxGeometry(0.94, 0.04, 0.52), lensMat);
  tabletScreen.position.y = 0.075;
  const gripL = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.18, 0.36), bootMat);
  gripL.position.set(-0.64, -0.02, 0);
  const gripR = gripL.clone();
  gripR.position.x = 0.64;
  const tabAnt = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.02, 0.36, 6), bootMat);
  tabAnt.position.set(0.32, 0.12, -0.32);
  tabAnt.rotation.x = -0.3;
  weaponPivot.add(tabletBody, tabletScreen, gripL, gripR, tabAnt);

  const muzzlePoint = new THREE.Object3D();
  muzzlePoint.position.set(0, 0.2, 0.2);
  const muzzleFlash = new THREE.Mesh(
    new THREE.SphereGeometry(0.05, 4, 4),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
  );
  muzzleFlash.visible = false;
  muzzlePoint.add(muzzleFlash);
  weaponPivot.add(muzzlePoint);
  rightArmPivot.add(weaponPivot);

  // Low-ready controller pose when idle
  leftArmPivot.rotation.set(-0.76, 0.35, 0.26);
  rightArmPivot.rotation.set(-0.76, -0.35, -0.26);

  torsoPivot.add(leftArmPivot, rightArmPivot);
  rootPivot.add(torsoPivot);

  const groundOffsetY = computeRootGroundOffset(rootPivot);
  applyTowerCelOutlines(rootPivot, torsoPivot);
  return {
    rootPivot,
    torsoPivot,
    headPivot,
    leftArmPivot,
    rightArmPivot,
    leftLegPivot,
    rightLegPivot,
    weaponPivot,
    muzzlePoint,
    muzzleFlash,
    weaponKind: 'two_handed',
    groundOffsetY,
  };
}

export function createDroneUnitModel(
  kind: 'micro' | 'fpv' | 'gunship' | 'reaper' | 'thermal' | 'solaris'
): DroneUnitRig {
  const rootPivot = new THREE.Group();
  const rotors: THREE.Object3D[] = [];

  const isReaper = kind === 'reaper';
  const isGunship = kind === 'gunship' || isReaper;
  const isSolaris = kind === 'solaris';
  const isThermal = kind === 'thermal' || isSolaris;
  const isFpv = kind === 'fpv';

  const bodyColor = isReaper
    ? 0x1e293b
    : isGunship
    ? 0x334155
    : isSolaris
    ? 0x7c2d12
    : isThermal
    ? 0x9a3412
    : isFpv
    ? 0x991b1b
    : 0x374151;
  const accentColor = isReaper
    ? 0xfbbf24
    : isGunship
    ? 0x38bdf8
    : isSolaris
    ? 0xfde047
    : isThermal
    ? 0xf97316
    : isFpv
    ? 0xf43f5e
    : 0x22d3ee;

  const scale = isReaper ? 1.55 : isGunship ? 1.25 : isSolaris ? 1.28 : isThermal ? 1.05 : isFpv ? 0.92 : 0.85;
  const bodyMat = mat(bodyColor, 0.42, 0.56);
  const darkMat = mat(0x111827, 0.48, 0.6);
  const accentMat = mat(accentColor, 0.2, 0.35, { emissive: accentColor, emissiveIntensity: 0.95 });
  const rotorMat = mat(0x94a3b8, 0.35, 0.65);

  const hull = addShadow(
    new THREE.Mesh(
      new THREE.BoxGeometry(0.68 * scale, 0.26 * scale, 0.88 * scale),
      bodyMat
    )
  );
  const eye = new THREE.Mesh(
    new THREE.BoxGeometry(0.32 * scale, 0.14 * scale, 0.12 * scale),
    accentMat
  );
  eye.position.set(0, 0.02, 0.45 * scale);
  rootPivot.add(hull, eye);

  if (isFpv) {
    // Underslung explosive rocket warhead
    const warhead = addShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.68, 8), accentMat));
    warhead.rotation.x = Math.PI / 2;
    warhead.position.set(0, -0.22, 0.12);
    const cone = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.28, 8), darkMat);
    cone.rotation.x = Math.PI / 2;
    cone.position.set(0, -0.22, 0.58);
    rootPivot.add(warhead, cone);
  } else if (isGunship) {
    // Stub wings + twin underslung minigun / rocket pods
    const wing = addShadow(new THREE.Mesh(new THREE.BoxGeometry(1.7 * scale, 0.08 * scale, 0.4 * scale), bodyMat));
    wing.position.set(0, 0.04, -0.05);
    rootPivot.add(wing);
    for (const side of [-1, 1]) {
      const pod = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.2 * scale, 0.18 * scale, 0.58 * scale), darkMat));
      pod.position.set(side * 0.55 * scale, -0.18 * scale, 0.12 * scale);
      rootPivot.add(pod);
      if (isReaper) {
        const rocketTip = new THREE.Mesh(new THREE.SphereGeometry(0.08 * scale, 6, 6), accentMat);
        rocketTip.position.set(side * 0.55 * scale, -0.18 * scale, 0.44 * scale);
        rootPivot.add(rocketTip);
      }
    }
  } else if (isThermal) {
    // Underslung thermal optic dome & incendiary canister rack
    const dome = new THREE.Mesh(new THREE.SphereGeometry(0.18 * scale, 10, 10), accentMat);
    dome.position.set(0, -0.18 * scale, 0.18 * scale);
    const tank = addShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.12 * scale, 0.12 * scale, 0.54 * scale, 8), darkMat));
    tank.rotation.z = Math.PI / 2;
    tank.position.set(0, -0.18 * scale, -0.18 * scale);
    rootPivot.add(dome, tank);
  }

  // 4 diagonal arms & spinning rotor pivots
  const armLen = 0.72 * scale;
  const armOffsets: [number, number][] = [
    [-0.58 * scale, 0.56 * scale],
    [0.58 * scale, 0.56 * scale],
    [-0.58 * scale, -0.56 * scale],
    [0.58 * scale, -0.56 * scale],
  ];
  for (const [ax, az] of armOffsets) {
    const strut = new THREE.Mesh(new THREE.BoxGeometry(armLen, 0.06 * scale, 0.08 * scale), darkMat);
    strut.position.set(ax * 0.5, 0.04 * scale, az * 0.5);
    strut.rotation.y = Math.atan2(-az, ax);
    rootPivot.add(strut);

    const motor = new THREE.Mesh(new THREE.CylinderGeometry(0.09 * scale, 0.1 * scale, 0.12 * scale, 8), darkMat);
    motor.position.set(ax, 0.08 * scale, az);
    rootPivot.add(motor);

    const rotorPivot = new THREE.Group();
    rotorPivot.position.set(ax, 0.16 * scale, az);
    const blade1 = new THREE.Mesh(new THREE.BoxGeometry(0.56 * scale, 0.025, 0.08 * scale), rotorMat);
    const blade2 = new THREE.Mesh(new THREE.BoxGeometry(0.08 * scale, 0.025, 0.56 * scale), rotorMat);
    rotorPivot.add(blade1, blade2);
    rootPivot.add(rotorPivot);
    rotors.push(rotorPivot);
  }

  const muzzlePoint = new THREE.Object3D();
  muzzlePoint.position.set(0, -0.16 * scale, 0.52 * scale);
  const muzzleFlash = new THREE.Mesh(
    new THREE.SphereGeometry(0.14 * scale, 6, 6),
    new THREE.MeshBasicMaterial({ color: accentColor })
  );
  muzzleFlash.visible = false;
  muzzlePoint.add(muzzleFlash);
  rootPivot.add(muzzlePoint);

  return { rootPivot, rotors, muzzlePoint, muzzleFlash };
}

export interface Cobalt9Rig extends R6Rig {
  minigunModeGroup: THREE.Group;
  railModeGroup: THREE.Group;
  rotaryBarrel: THREE.Group;
  sniperModeGroup?: THREE.Group;
}

export function createCobalt9Model(topTier = 0, bottomTier = 0, modId?: string): Cobalt9Rig {
  const rootPivot = new THREE.Group();
  const isTop = topTier >= 3;
  const isBot = bottomTier >= 3;
  const isRotaryMod = modId === 'rotary_minigun';
  const isSniperMod = modId === 'heavy_laser_sniper';

  // Color palette faithfully recreated from the attached screenshot:
  // dark obsidian/gunmetal armor + rich electric cobalt & cyan-blue glowing vents
  const armorDarkMat = mat(0x161b24, 0.36, 0.62);
  const armorSlateMat = mat(0x283140, 0.38, 0.55);
  const cobaltMat = mat(0x1d4ed8, 0.3, 0.58, { emissive: 0x0d2870, emissiveIntensity: 0.32 });
  const cobaltBrightMat = mat(0x2563eb, 0.24, 0.65, { emissive: 0x1d4ed8, emissiveIntensity: 0.48 });
  const skinMat = mat(0xd8ccb8, 0.72, 0.04);
  const plasmaGlowMat = mat(0x60a5fa, 0.14, 0.2, {
    emissive: 0x3b82f6,
    emissiveIntensity: 2.35,
  });
  const cyanCoreMat = mat(0x7dd3fc, 0.1, 0.15, {
    emissive: 0x38bdf8,
    emissiveIntensity: 2.6,
  });
  const metalGunMat = mat(0x1e2430, 0.28, 0.78);
  const antennaMat = mat(0x12161e, 0.4, 0.7);

  // Legs with bulky sci-fi mech-boots & vertical glowing cyan plasma vents
  const makeLeg = (xOff: number) => {
    const legPivot = new THREE.Group();
    legPivot.position.set(xOff, 0.96, 0);

    const thigh = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.52, 0.46), armorSlateMat));
    thigh.position.y = -0.24;
    legPivot.add(thigh);

    // Knee guard plate
    const knee = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.22, 0.18), armorDarkMat));
    knee.position.set(0, -0.44, 0.21);
    legPivot.add(knee);

    // Heavy armored lower greave/boot housing
    const greave = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.5, 0.56), armorDarkMat));
    greave.position.set(0, -0.71, 0.03);
    legPivot.add(greave);

    // Cobalt ankle collar trim
    const collar = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.09, 0.58), cobaltMat);
    collar.position.set(0, -0.5, 0.03);
    legPivot.add(collar);

    // Glowing rows of vertical cyan plasma vents across shins (signature detail!)
    for (const vx of [-0.14, 0, 0.14]) {
      const ventUpper = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.14, 0.04), cyanCoreMat);
      ventUpper.position.set(vx, -0.62, 0.31);
      legPivot.add(ventUpper);

      const ventLower = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.16, 0.04), plasmaGlowMat);
      ventLower.position.set(vx, -0.82, 0.31);
      legPivot.add(ventLower);
    }

    // Side shin cooling vents
    for (const sx of [-1, 1]) {
      const sideGlow = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.22, 0.16), plasmaGlowMat);
      sideGlow.position.set(sx * 0.275, -0.72, 0.08);
      legPivot.add(sideGlow);
    }

    // Heavy sole plate anchored flush at y = -0.96 -> world y = 0
    const sole = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.08, 0.6), antennaMat);
    sole.position.set(0, -0.92, 0.04);
    legPivot.add(sole);

    return legPivot;
  };
  const leftLegPivot = makeLeg(-0.27);
  const rightLegPivot = makeLeg(0.27);
  rootPivot.add(leftLegPivot, rightLegPivot);

  // Torso & layered heavy cobalt chest armor
  const torsoPivot = new THREE.Group();
  torsoPivot.position.set(0, 1.54, 0);
  rootPivot.add(torsoPivot);

  const torsoMesh = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.98, 1.0, 0.56), armorDarkMat));
  torsoPivot.add(torsoMesh);

  // Cobalt tactical chest rig plates
  const chestPlate = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.62, 0.66), cobaltMat));
  chestPlate.position.set(0, 0.1, 0.02);
  torsoPivot.add(chestPlate);

  // Dark outer sternum harness & glowing core bar
  const sternum = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.52, 0.72), armorDarkMat);
  sternum.position.set(0, 0.08, 0.02);
  torsoPivot.add(sternum);

  const coreBar = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.26, 0.06), cyanCoreMat);
  coreBar.position.set(0, 0.16, 0.37);
  torsoPivot.add(coreBar);

  // Tactical belt & hip pouches
  const belt = new THREE.Mesh(new THREE.BoxGeometry(1.04, 0.18, 0.66), armorDarkMat);
  belt.position.set(0, -0.4, 0);
  torsoPivot.add(belt);
  for (const px of [-0.34, 0.34]) {
    const pouch = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.24, 0.16), cobaltBrightMat);
    pouch.position.set(px, -0.36, 0.32);
    torsoPivot.add(pouch);
  }

  // Backpack power generator & signature tall rear whip antenna!
  const pack = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.8, 0.42), armorDarkMat));
  pack.position.set(0, 0.08, -0.46);
  torsoPivot.add(pack);

  const packCell = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.52, 0.1), cobaltBrightMat);
  packCell.position.set(0, 0.1, -0.68);
  torsoPivot.add(packCell);

  const packCore = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.44, 0.06), cyanCoreMat);
  packCore.position.set(0, 0.1, -0.73);
  torsoPivot.add(packCore);

  // Tall rear radio whip antenna rising high above right shoulder
  const whip = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.032, 2.25, 6), antennaMat);
  whip.position.set(-0.34, 1.48, -0.5);
  torsoPivot.add(whip);

  // Head with ballistic helmet, cobalt stripe, visor & vertical cyan respirator mask slits
  const headPivot = new THREE.Group();
  headPivot.position.set(0, 0.56, 0);
  torsoPivot.add(headPivot);

  const head = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.62, 0.64), skinMat));
  head.position.y = 0.31;
  headPivot.add(head);

  // Tactical black respirator mask covering lower face with 3 glowing cyan vent slits
  const mask = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.3, 0.36), armorDarkMat);
  mask.position.set(0, 0.17, 0.17);
  headPivot.add(mask);
  for (const mx of [-0.14, 0, 0.14]) {
    const slit = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.13, 0.05), cyanCoreMat);
    slit.position.set(mx, 0.16, 0.355);
    headPivot.add(slit);
  }

  // Dark tactical goggles
  const goggles = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.22, 0.16), antennaMat);
  goggles.position.set(0, 0.4, 0.28);
  headPivot.add(goggles);
  const goggleRim = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.045, 0.06), plasmaGlowMat);
  goggleRim.position.set(0, 0.33, 0.36);
  headPivot.add(goggleRim);

  // Rounded dark obsidian ballistic helmet with cobalt center crest stripe
  const helmDome = addShadow(
    new THREE.Mesh(new THREE.SphereGeometry(0.42, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.58), armorDarkMat)
  );
  helmDome.position.set(0, 0.44, -0.02);
  headPivot.add(helmDome);

  const helmBrim = new THREE.Mesh(new THREE.CylinderGeometry(0.44, 0.47, 0.1, 14), armorDarkMat);
  helmBrim.position.set(0, 0.46, -0.01);
  headPivot.add(helmBrim);

  const helmStripe = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.18, 0.72), cobaltBrightMat);
  helmStripe.position.set(0, 0.77, -0.02);
  headPivot.add(helmStripe);

  // Small thin helmet aerial
  const helmAnt = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.02, 0.48, 6), antennaMat);
  helmAnt.position.set(-0.22, 0.96, -0.16);
  headPivot.add(helmAnt);

  // Thick armored shoulder pauldrons & gauntlet arms
  const makeArm = (xOff: number) => {
    const pivot = new THREE.Group();
    pivot.position.set(xOff, 0.38, 0);

    const mesh = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.96, 0.46), armorSlateMat));
    mesh.position.y = -0.34;
    pivot.add(mesh);

    // Bright cobalt shoulder pauldron panel (matches screenshot!)
    const pauldron = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.44, 0.56), cobaltBrightMat));
    pauldron.position.set(xOff > 0 ? 0.04 : -0.04, -0.14, 0);
    pivot.add(pauldron);

    const pauldronEdge = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.08, 0.6), armorDarkMat);
    pauldronEdge.position.set(xOff > 0 ? 0.04 : -0.04, 0.06, 0);
    pivot.add(pauldronEdge);

    // Dark armored forearm gauntlet with glowing strip
    const gauntlet = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.34, 0.5), armorDarkMat);
    gauntlet.position.set(0, -0.68, 0);
    pivot.add(gauntlet);

    const cuffGlow = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.055, 0.14), plasmaGlowMat);
    cuffGlow.position.set(0, -0.62, 0.2);
    pivot.add(cuffGlow);

    return pivot;
  };
  const leftArmPivot = makeArm(-0.76);
  const rightArmPivot = makeArm(0.76);
  torsoPivot.add(leftArmPivot, rightArmPivot);

  // --- Adaptive Dual-Mode Energy Weapon (Assault/Minigun <-> Piercing Railgun) ---
  const weaponPivot = new THREE.Group();
  weaponPivot.position.set(0.05, -0.78, 0.16);
  rightArmPivot.add(weaponPivot);

  // Main chunky dark receiver body
  const receiver = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.38, 1.38), metalGunMat));
  receiver.position.set(0, 0.02, 0.45);
  weaponPivot.add(receiver);

  // Lower cobalt energy housing / grip shroud
  const lowerHousing = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.2, 0.78), cobaltMat);
  lowerHousing.position.set(0, -0.14, 0.58);
  weaponPivot.add(lowerHousing);

  // Side capacitor ammo drum box (right side)
  const capDrum = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.34, 0.42), armorDarkMat);
  capDrum.position.set(-0.24, -0.06, 0.28);
  weaponPivot.add(capDrum);
  const capStrip = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.2, 0.26), plasmaGlowMat);
  capStrip.position.set(-0.39, -0.06, 0.28);
  weaponPivot.add(capStrip);

  // Glowing blue upper scope / optic module
  const scopeBody = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.2, 0.62), armorDarkMat);
  scopeBody.position.set(0, 0.28, 0.42);
  weaponPivot.add(scopeBody);
  const scopeLens = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.14, 0.08), cyanCoreMat);
  scopeLens.position.set(0, 0.28, 0.74);
  weaponPivot.add(scopeLens);

  // Glowing lower plasma core aperture (visible in front silhouette!)
  const frontCore = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.12, 10), cyanCoreMat);
  frontCore.rotation.x = Math.PI / 2;
  frontCore.position.set(0, -0.1, 1.15);
  weaponPivot.add(frontCore);

  // Realism pass: top Picatinny rail, ejection port, vented heat-sink fins, angled foregrip, rear power-cell, scope turrets
  {
    const railMat = sMat(0x12161e, 0.4, 0.7);
    const darkRubber = sMat(0x0c0d0e, 0.95, 0.02);
    part(weaponPivot, 0.05, 0.025, 1.2, 0, 0.225, 0.45, railMat);
    for (let i = 0; i < 12; i++) part(weaponPivot, 0.056, 0.012, 0.03, 0, 0.24, -0.1 + i * 0.1, darkRubber, false, true);
    part(weaponPivot, 0.012, 0.09, 0.2, 0.146, 0.06, 0.34, darkRubber, false); // ejection / vent port
    for (let i = 0; i < 5; i++) for (const sx of [-1, 1]) part(weaponPivot, 0.014, 0.16, 0.03, sx * 0.148, 0.04, 0.62 + i * 0.1, sMat(0x0d2870, 0.4, 0.5, 0x1d4ed8, 0.5), false, true); // cooling slits
    part(weaponPivot, 0.07, 0.2, 0.08, 0, -0.34, 0.74, sMat(0x161b24, 0.5, 0.4)).rotation.x = 0.3; // angled foregrip
    part(weaponPivot, 0.26, 0.3, 0.3, 0, 0.0, -0.44, sMat(0x161b24, 0.36, 0.62)); // rear power-cell housing
    for (let i = 0; i < 3; i++) part(weaponPivot, 0.27, 0.03, 0.05, 0, -0.08 + i * 0.08, -0.6, cyanCoreMat, false, true);
    part(weaponPivot, 0.05, 0.07, 0.05, 0, 0.4, 0.5, railMat, false, true); // scope elevation turret
    part(weaponPivot, 0.07, 0.05, 0.05, 0.12, 0.28, 0.5, railMat, false, true); // windage turret
    part(weaponPivot, 0.12, 0.04, 0.4, 0, 0.34, 0.42, railMat); // sunshade hood
  }

  // Mode 1: Minigun / Assault Rifle rotary collar group (6-barrel heavy conversion when Rotary Plasma Minigun mod active)
  const minigunModeGroup = new THREE.Group();
  minigunModeGroup.visible = !isSniperMod;
  weaponPivot.add(minigunModeGroup);
  const rotaryBarrel = new THREE.Group();
  rotaryBarrel.position.set(0, 0.04, 1.16);
  minigunModeGroup.add(rotaryBarrel);
  const barrelCount = isRotaryMod ? 6 : 4;
  const barrelRadius = isRotaryMod ? 0.044 : 0.042;
  const barrelLen = isRotaryMod ? 1.38 : isTop ? 0.92 : 0.64;
  const ringDist = isRotaryMod ? 0.125 : 0.085;
  for (let i = 0; i < barrelCount; i++) {
    const a = (i / barrelCount) * Math.PI * 2;
    const b = new THREE.Mesh(
      new THREE.CylinderGeometry(barrelRadius, barrelRadius, barrelLen, 6),
      isRotaryMod ? armorDarkMat : metalGunMat
    );
    b.rotation.x = Math.PI / 2;
    b.position.set(Math.cos(a) * ringDist, Math.sin(a) * ringDist, barrelLen * 0.45);
    rotaryBarrel.add(b);
  }
  const muzzleRing = new THREE.Mesh(
    new THREE.TorusGeometry(isRotaryMod ? 0.17 : 0.13, isRotaryMod ? 0.032 : 0.025, 6, 14),
    isRotaryMod ? cyanCoreMat : plasmaGlowMat
  );
  muzzleRing.position.z = isRotaryMod ? 1.12 : isTop ? 0.78 : 0.52;
  rotaryBarrel.add(muzzleRing);

  if (isRotaryMod) {
    // Mid barrel clamp + glowing plasma heat coils + underslung ammo drum
    const midClamp = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.12, 12), cobaltMat);
    midClamp.rotation.x = Math.PI / 2;
    midClamp.position.set(0, 0, 0.58);
    rotaryBarrel.add(midClamp);
    const heavyDrum = addShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.36, 12), armorDarkMat));
    heavyDrum.rotation.z = Math.PI / 2;
    heavyDrum.position.set(0, -0.34, 0.72);
    minigunModeGroup.add(heavyDrum);
    const drumCore = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.4, 10), cyanCoreMat);
    drumCore.rotation.z = Math.PI / 2;
    drumCore.position.set(0, -0.34, 0.72);
    minigunModeGroup.add(drumCore);
  }

  // Mode 2: Extended Railgun accelerator forks (hidden until target has resistance!)
  const railModeGroup = new THREE.Group();
  railModeGroup.visible = false;
  weaponPivot.add(railModeGroup);
  for (const ry of [0.13, -0.07]) {
    const railLen = isBot ? 1.75 : 1.38;
    const rail = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.08, railLen), cobaltBrightMat));
    rail.position.set(0, ry, 1.1 + railLen * 0.5);
    railModeGroup.add(rail);

    if (ry > 0) {
      // energy coils bridging the rail gap (visible between split barrel rails)
      for (let ci = 0; ci < (isBot ? 7 : 5); ci++) {
        part(railModeGroup, 0.13, 0.28, 0.03, 0, 0.03, 1.25 + ci * (railLen / (isBot ? 7 : 5)), cyanCoreMat, false, ci % 2 === 1);
      }
    }
    const glowLine = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.04, railLen * 0.94), cyanCoreMat);
    glowLine.position.set(0, ry > 0 ? ry - 0.05 : ry + 0.05, 1.1 + railLen * 0.5);
    railModeGroup.add(glowLine);
  }

  // Mode 3: Heavy Laser Sniper Mod (long anti-materiel lance, focal lens shroud, thermal scope, bipod)
  const sniperModeGroup = new THREE.Group();
  sniperModeGroup.visible = isSniperMod;
  weaponPivot.add(sniperModeGroup);
  if (isSniperMod) {
    const goldMat = mat(0xfbbf24, 0.22, 0.65, { emissive: 0xd97706, emissiveIntensity: 0.75 });
    const longBarrel = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.2, 2.75), armorDarkMat));
    longBarrel.position.set(0, 0.04, 2.45);
    sniperModeGroup.add(longBarrel);
    const coreBeamStrip = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.055, 2.45), goldMat);
    coreBeamStrip.position.set(0, 0.04, 2.4);
    sniperModeGroup.add(coreBeamStrip);
    // Cylindrical focal lens shroud
    const lensShroud = addShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.17, 0.52, 12), cobaltBrightMat));
    lensShroud.rotation.x = Math.PI / 2;
    lensShroud.position.set(0, 0.04, 3.85);
    sniperModeGroup.add(lensShroud);
    const emitterCore = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.08, 12), mat(0xfef08a, 0.1, 0.2, { emissive: 0xf59e0b, emissiveIntensity: 2.8 }));
    emitterCore.rotation.x = Math.PI / 2;
    emitterCore.position.set(0, 0.04, 4.1);
    sniperModeGroup.add(emitterCore);
    // Oversized thermal sniper scope
    const sniperScope = addShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.1, 0.95, 10), metalGunMat));
    sniperScope.rotation.x = Math.PI / 2;
    sniperScope.position.set(0, 0.34, 0.72);
    sniperModeGroup.add(sniperScope);
    const thermalLens = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.06, 10), goldMat);
    thermalLens.rotation.x = Math.PI / 2;
    thermalLens.position.set(0, 0.34, 1.2);
    sniperModeGroup.add(thermalLens);
    // Folding front bipod legs
    for (const side of [-1, 1]) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.022, 0.62, 6), metalGunMat);
      leg.position.set(side * 0.18, -0.32, 2.38);
      leg.rotation.z = side * 0.36;
      leg.rotation.x = -0.22;
      sniperModeGroup.add(leg);
    }
  }

  // Upgrade aura accents
  if (isTop) {
    const topFin = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.24, 0.55), cyanCoreMat);
    topFin.position.set(0.32, 0.56, -0.2);
    torsoPivot.add(topFin);
  }
  if (isBot) {
    for (const sx of [-0.46, 0.46]) {
      const capWing = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.64, 0.34), cyanCoreMat);
      capWing.position.set(sx, 0.38, -0.45);
      torsoPivot.add(capWing);
    }
  }

  const muzzlePoint = new THREE.Object3D();
  muzzlePoint.position.set(0, 0.04, isSniperMod ? 4.18 : isRotaryMod ? 2.58 : 1.95);
  weaponPivot.add(muzzlePoint);

  const muzzleFlash = new THREE.Mesh(
    new THREE.SphereGeometry(isSniperMod ? 0.3 : 0.24, 8, 8),
    new THREE.MeshBasicMaterial({ color: isSniperMod ? 0xfde047 : 0x7dd3fc })
  );
  muzzleFlash.visible = false;
  muzzlePoint.add(muzzleFlash);

  // Neutral heroic stance (arms ready gripping weapon forward — great in Forge showcase too!)
  rightArmPivot.rotation.set(-Math.PI / 2 + 0.14, -0.06, 0);
  leftArmPivot.rotation.set(-Math.PI / 2 + 0.18, 0.44, -0.14);
  weaponPivot.rotation.set(Math.PI / 2 - 0.1, 0, 0);

  return {
    rootPivot,
    torsoPivot,
    headPivot,
    leftArmPivot,
    rightArmPivot,
    leftLegPivot,
    rightLegPivot,
    weaponPivot,
    muzzlePoint,
    muzzleFlash,
    weaponKind: 'two_handed',
    groundOffsetY: 0.025,
    minigunModeGroup,
    railModeGroup,
    rotaryBarrel,
    sniperModeGroup,
  };
}

export interface StarbreakerRig extends R6Rig {
  modVariant: 'default' | 'compact' | 'disruptor';
  capacitorGlowMat: THREE.Material;
}

/**
 * STARBREAKER — Heavy Orbital Rail-Cannon Trooper (Prototype Forge Lv. 75).
 * White-ceramic and charcoal orbital exo-suit with gold-trimmed dark visor helmet,
 * twin capacitor drums, and swappable weapon silhouettes for Default, Compact, and Disruptor mods.
 */
export function createStarbreakerModel(topTier = 0, _bottomTier = 0, modId?: string): StarbreakerRig {
  const variant: 'default' | 'compact' | 'disruptor' =
    modId === 'compact' ? 'compact' : modId === 'disruptor' ? 'disruptor' : 'default';
  const rootPivot = new THREE.Group();

  const whiteCeramicMat = mat(0xeef2f7, 0.28, 0.42);
  const charcoalMat = mat(0x1f242d, 0.42, 0.62);
  const goldTrimMat = mat(0xfbbf24, 0.26, 0.78, { emissive: 0xb45309, emissiveIntensity: 0.3 });
  const gunmetalMat = mat(0x2a313d, 0.32, 0.78);
  const capacitorGlowMat = mat(
    variant === 'disruptor' ? 0x818cf8 : 0x38bdf8,
    0.12,
    0.2,
    {
      emissive: variant === 'disruptor' ? 0x6366f1 : 0x0ea5e9,
      emissiveIntensity: 2.35,
    }
  );

  // Contact shadow disc
  const contactShadow = new THREE.Mesh(
    new THREE.CircleGeometry(1.05, 20),
    new THREE.MeshBasicMaterial({ color: 0x05070a, transparent: true, opacity: 0.4, depthWrite: false })
  );
  contactShadow.rotation.x = -Math.PI / 2;
  contactShadow.position.y = 0.015;
  rootPivot.add(contactShadow);

  const makeLeg = (xOff: number) => {
    const legPivot = new THREE.Group();
    legPivot.position.set(xOff, 1.0, 0);
    const thigh = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.54, 0.48), charcoalMat));
    thigh.position.y = -0.24;
    const shin = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.54, 0.58), whiteCeramicMat));
    shin.position.set(0, -0.71, 0.02);
    const knee = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.16, 0.16), goldTrimMat);
    knee.position.set(0, -0.44, 0.25);
    const vent = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.24, 0.06), capacitorGlowMat);
    vent.position.set(0, -0.72, 0.3);
    const sole = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.1, 0.64), charcoalMat);
    sole.position.set(0, -0.95, 0.04);
    legPivot.add(thigh, shin, knee, vent, sole);
    return legPivot;
  };
  const leftLegPivot = makeLeg(-0.29);
  const rightLegPivot = makeLeg(0.29);
  rootPivot.add(leftLegPivot, rightLegPivot);

  const torsoPivot = new THREE.Group();
  torsoPivot.position.set(0, 1.6, 0);
  rootPivot.add(torsoPivot);

  const chest = addShadow(new THREE.Mesh(new THREE.BoxGeometry(1.12, 1.06, 0.68), whiteCeramicMat));
  torsoPivot.add(chest);
  const chestCoreFrame = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.64, 0.74), charcoalMat);
  chestCoreFrame.position.set(0, 0.1, 0.02);
  const chestCore = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.08, 12), capacitorGlowMat);
  chestCore.rotation.x = Math.PI / 2;
  chestCore.position.set(0, 0.12, 0.4);
  const collar = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.12, 0.64), goldTrimMat);
  collar.position.set(0, 0.54, 0);
  torsoPivot.add(chestCoreFrame, chestCore, collar);

  // Dual orbital capacitor drums on backpack
  const pack = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.88, 0.46), charcoalMat));
  pack.position.set(0, 0.14, -0.48);
  torsoPivot.add(pack);
  for (const sx of [-0.36, 0.36]) {
    const drum = addShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.86, 12), whiteCeramicMat));
    drum.position.set(sx, 0.18, -0.62);
    const coil = new THREE.Mesh(new THREE.CylinderGeometry(0.185, 0.185, 0.18, 12), capacitorGlowMat);
    coil.position.set(sx, 0.18, -0.62);
    const finTop = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.34, 0.24), goldTrimMat);
    finTop.position.set(sx, 0.68, -0.62);
    torsoPivot.add(drum, coil, finTop);
  }

  // Helmet with gold-trimmed dark ballistic visor
  const headPivot = new THREE.Group();
  headPivot.position.set(0, 0.6, 0);
  torsoPivot.add(headPivot);
  const helmet = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.66, 0.68), whiteCeramicMat));
  helmet.position.y = 0.33;
  const visor = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.28, 0.12), charcoalMat);
  visor.position.set(0, 0.36, 0.32);
  const visorGlow = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.08, 0.06), goldTrimMat);
  visorGlow.position.set(0, 0.36, 0.37);
  const crest = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.16, 0.62), goldTrimMat);
  crest.position.set(0, 0.69, -0.02);
  headPivot.add(helmet, visor, visorGlow, crest);

  // Arms
  const makeArm = (xOff: number) => {
    const pivot = new THREE.Group();
    pivot.position.set(xOff, 0.4, 0);
    const upper = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.96, 0.48), charcoalMat));
    upper.position.y = -0.34;
    const pauldron = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.48, 0.64), whiteCeramicMat));
    pauldron.position.set(xOff > 0 ? 0.05 : -0.05, -0.1, 0);
    const trim = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.09, 0.66), goldTrimMat);
    trim.position.set(xOff > 0 ? 0.05 : -0.05, 0.12, 0);
    const gauntlet = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.34, 0.52), whiteCeramicMat);
    gauntlet.position.set(0, -0.68, 0);
    pivot.add(upper, pauldron, trim, gauntlet);
    return pivot;
  };
  const leftArmPivot = makeArm(-0.82);
  const rightArmPivot = makeArm(0.82);
  torsoPivot.add(leftArmPivot, rightArmPivot);

  // Variant weapon assembly
  const weaponPivot = new THREE.Group();
  weaponPivot.position.set(0.06, -0.78, 0.18);
  rightArmPivot.add(weaponPivot);

  const muzzlePoint = new THREE.Object3D();
  if (variant === 'compact') {
    // Sleek handheld white-and-gunmetal rail-pistol with cyan vents
    const body = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.24, 0.92), whiteCeramicMat));
    body.position.set(0, 0.02, 0.38);
    const barrel = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.12, 0.56), gunmetalMat);
    barrel.position.set(0, 0.04, 0.94);
    const ventStrip = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.055, 0.44), capacitorGlowMat);
    ventStrip.position.set(0, 0.05, 0.72);
    weaponPivot.add(body, barrel, ventStrip);
    muzzlePoint.position.set(0, 0.04, 1.28);
  } else if (variant === 'disruptor') {
    // Extended twin-prong arc rail-carbine with violet-blue coils
    const receiver = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.3, 1.15), gunmetalMat));
    receiver.position.set(0, 0.02, 0.48);
    const shroud = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.18, 0.85), whiteCeramicMat));
    shroud.position.set(0, 0.06, 0.6);
    weaponPivot.add(receiver, shroud);
    for (const sx of [-0.11, 0.11]) {
      const prong = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.12, 1.48), whiteCeramicMat));
      prong.position.set(sx, 0.03, 1.62);
      const railGlow = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.06, 1.32), capacitorGlowMat);
      railGlow.position.set(sx * 0.6, 0.03, 1.62);
      weaponPivot.add(prong, railGlow);
    }
    for (let i = 0; i < 4; i++) {
      const arc = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.04, 0.06), capacitorGlowMat);
      arc.position.set(0, 0.03, 1.18 + i * 0.28);
      weaponPivot.add(arc);
    }
    muzzlePoint.position.set(0, 0.03, 2.42);
  } else {
    // DEFAULT: massive underslung orbital accelerator rail-cannon
    const receiver = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.48, 1.75), whiteCeramicMat));
    receiver.position.set(0, -0.02, 0.62);
    const accelTop = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.14, 2.15), gunmetalMat));
    accelTop.position.set(0, 0.14, 1.85);
    const accelBot = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.14, 2.15), gunmetalMat));
    accelBot.position.set(0, -0.14, 1.85);
    const coreLine = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 2.02), capacitorGlowMat);
    coreLine.position.set(0, 0, 1.82);
    const goldBand = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.52, 0.14), goldTrimMat);
    goldBand.position.set(0, -0.02, 1.38);
    weaponPivot.add(receiver, accelTop, accelBot, coreLine, goldBand);
    for (let i = 0; i < 5; i++) {
      const ring = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.34, 0.06), capacitorGlowMat);
      ring.position.set(0, 0, 1.6 + i * 0.32);
      weaponPivot.add(ring);
    }
    if (topTier >= 3) {
      const telemetry = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.18, 0.62), goldTrimMat);
      telemetry.position.set(0, 0.36, 0.72);
      weaponPivot.add(telemetry);
    }
    muzzlePoint.position.set(0, 0, 3.02);
  }
  weaponPivot.add(muzzlePoint);

  const muzzleFlash = new THREE.Mesh(
    new THREE.SphereGeometry(variant === 'default' ? 0.34 : 0.22, 8, 8),
    new THREE.MeshBasicMaterial({ color: variant === 'disruptor' ? 0xa5b4fc : 0x7dd3fc })
  );
  muzzleFlash.visible = false;
  muzzlePoint.add(muzzleFlash);

  if (variant === 'compact') {
    rightArmPivot.rotation.set(-Math.PI / 2 + 0.12, -0.04, 0);
    leftArmPivot.rotation.set(-0.25, 0.15, -0.1);
    weaponPivot.rotation.set(Math.PI / 2 - 0.1, 0, 0);
  } else {
    rightArmPivot.rotation.set(-Math.PI / 2 + 0.14, -0.06, 0);
    leftArmPivot.rotation.set(-Math.PI / 2 + 0.18, 0.44, -0.14);
    weaponPivot.rotation.set(Math.PI / 2 - 0.1, 0, 0);
  }

  return {
    rootPivot,
    torsoPivot,
    headPivot,
    leftArmPivot,
    rightArmPivot,
    leftLegPivot,
    rightLegPivot,
    weaponPivot,
    muzzlePoint,
    muzzleFlash,
    weaponKind: variant === 'compact' ? 'pistol' : 'two_handed',
    groundOffsetY: 0.02,
    modVariant: variant,
    capacitorGlowMat,
  };
}

export interface HeadhunterRig extends R6Rig {
  slashArc: THREE.Mesh;
  bladeGlowMat: THREE.Material;
  capePivot: THREE.Group;
}

/**
 * Dark close-quarters tactical executioner rig (original geometry):
 * Matte-charcoal & obsidian layered trench armor, sculpted hooded cowl with glowing
 * crimson/cyan thermal visor mask, reinforced forearm gauntlets, grounded contact shadow,
 * multi-part beveled cryo-kinetic greatsword/cleaver, and dual-tone crescent slash arc.
 */
export function createHeadhunterModel(tier = 0, _bottomTier = 0): HeadhunterRig {
  const scale = tier >= 5 ? 1.14 : tier >= 3 ? 1.07 : 1.0;
  const rootPivot = new THREE.Group();
  rootPivot.scale.setScalar(scale);

  // Grounded dark contact shadow disc directly beneath boots
  const contactShadow = new THREE.Mesh(
    new THREE.CircleGeometry(0.95, 20),
    new THREE.MeshBasicMaterial({
      color: 0x05070a,
      transparent: true,
      opacity: 0.44,
      depthWrite: false,
    })
  );
  contactShadow.rotation.x = -Math.PI / 2;
  contactShadow.position.y = 0.015;
  rootPivot.add(contactShadow);

  const torsoPivot = new THREE.Group();
  torsoPivot.position.y = 2.04;
  rootPivot.add(torsoPivot);

  const headPivot = new THREE.Group();
  headPivot.position.y = 0.62;
  torsoPivot.add(headPivot);

  // Distinct PBR material bands for crisp silhouette & specular contrast
  const charcoalClothMat = new THREE.MeshStandardMaterial({ color: 0x1b2029, roughness: 0.88, metalness: 0.08 });
  const trenchCoatMat = new THREE.MeshStandardMaterial({ color: 0x141821, roughness: 0.85, metalness: 0.12 });
  const obsidianPlateMat = new THREE.MeshStandardMaterial({ color: 0x0d1118, roughness: 0.36, metalness: 0.82 });
  const gunmetalMat = new THREE.MeshStandardMaterial({ color: 0x475263, roughness: 0.3, metalness: 0.88 });
  const gripWrapMat = new THREE.MeshStandardMaterial({ color: 0x22262e, roughness: 0.92, metalness: 0.04 });

  const cyanColor = tier >= 5 ? 0x38bdf8 : tier >= 3 ? 0x22d3ee : 0x06b6d4;
  const visorColor = tier >= 4 ? 0xf43f5e : tier >= 2 ? 0xfb7185 : 0xef4444;
  const bladeGlowMat = new THREE.MeshStandardMaterial({
    color: cyanColor,
    emissive: cyanColor,
    emissiveIntensity: tier >= 5 ? 2.5 : tier >= 3 ? 2.0 : tier >= 1 ? 1.6 : 1.4,
    roughness: 0.16,
    metalness: 0.35,
  });
  const visorGlowMat = new THREE.MeshStandardMaterial({
    color: visorColor,
    emissive: visorColor,
    emissiveIntensity: tier >= 5 ? 2.6 : tier >= 3 ? 2.1 : 1.8,
    roughness: 0.14,
    metalness: 0.3,
  });

  // Armored greaves & combat boots with subtle knee guards
  const makeLeg = (xOff: number) => {
    const pivot = new THREE.Group();
    pivot.position.set(xOff, 1.38, 0);
    const thigh = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.72, 0.48), charcoalClothMat));
    thigh.position.y = -0.36;
    pivot.add(thigh);
    const strap = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.1, 0.52), obsidianPlateMat));
    strap.position.y = -0.42;
    pivot.add(strap);
    const shin = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.7, 0.54), obsidianPlateMat));
    shin.position.set(0, -1.0, 0.02);
    pivot.add(shin);
    const knee = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.24, 0.14), gunmetalMat));
    knee.position.set(0, -0.68, 0.28);
    knee.rotation.x = 0.14;
    pivot.add(knee);
    const bootToe = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.24, 0.26), obsidianPlateMat));
    bootToe.position.set(0, -1.26, 0.22);
    pivot.add(bootToe);
    const kneePip = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.05, 0.06), bladeGlowMat);
    kneePip.position.set(0, -0.68, 0.35);
    pivot.add(kneePip);
    return pivot;
  };
  const leftLegPivot = makeLeg(-0.29);
  const rightLegPivot = makeLeg(0.29);
  rootPivot.add(leftLegPivot, rightLegPivot);

  // Layered charcoal under-suit + angular obsidian chest armor & high collar
  const torso = addShadow(new THREE.Mesh(new THREE.BoxGeometry(1.04, 1.24, 0.56), charcoalClothMat));
  torsoPivot.add(torso);
  const chestPlate = addShadow(new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.76, 0.64), obsidianPlateMat));
  chestPlate.position.set(0, 0.18, 0.02);
  torsoPivot.add(chestPlate);
  const sternumRidge = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.62, 0.14), gunmetalMat));
  sternumRidge.position.set(0, 0.18, 0.32);
  torsoPivot.add(sternumRidge);
  const belt = addShadow(new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.2, 0.66), obsidianPlateMat));
  belt.position.set(0, -0.44, 0.01);
  torsoPivot.add(belt);
  const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.16, 0.1), gunmetalMat);
  buckle.position.set(0, -0.44, 0.34);
  torsoPivot.add(buckle);
  const collar = addShadow(new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.3, 0.78), trenchCoatMat));
  collar.position.set(0, 0.56, -0.02);
  torsoPivot.add(collar);
  // Subtle cryo chest vent strips
  for (const vx of [-0.28, 0.28]) {
    const vent = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.06, 0.06), bladeGlowMat);
    vent.position.set(vx, 0.22, 0.36);
    vent.rotation.z = vx < 0 ? 0.32 : -0.32;
    torsoPivot.add(vent);
  }

  // Front split trench coat waist flaps (executioner silhouette)
  for (const sx of [-0.3, 0.3]) {
    const flap = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.88, 0.1), trenchCoatMat));
    flap.position.set(sx, -0.84, 0.3);
    flap.rotation.x = -0.14;
    flap.rotation.z = sx < 0 ? -0.08 : 0.08;
    torsoPivot.add(flap);
    const hem = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.07, 0.11), gunmetalMat);
    hem.position.set(sx, -1.24, 0.36);
    hem.rotation.x = -0.14;
    torsoPivot.add(hem);
  }

  // Compact power cell harness on upper back (drives the cryo-cleaver emitter)
  const rigPack = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.6, 0.26), obsidianPlateMat));
  rigPack.position.set(0, 0.16, -0.38);
  torsoPivot.add(rigPack);
  const cryoCell = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.48, 8), bladeGlowMat);
  cryoCell.rotation.z = Math.PI / 2;
  cryoCell.position.set(0, 0.22, -0.5);
  torsoPivot.add(cryoCell);

  // Tattered split executioner mantle / coat tails animated via capePivot
  const capePivot = new THREE.Group();
  capePivot.position.set(0, 0.52, -0.32);
  torsoPivot.add(capePivot);
  const mantle = addShadow(new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.54, 0.12), charcoalClothMat));
  mantle.position.set(0, -0.22, -0.12);
  mantle.rotation.x = 0.24;
  capePivot.add(mantle);
  for (let i = -1; i <= 1; i++) {
    const tailW = i === 0 ? 0.44 : 0.32;
    const tailH = i === 0 ? 1.88 : 1.62;
    const tail = addShadow(new THREE.Mesh(new THREE.BoxGeometry(tailW, tailH, 0.08), trenchCoatMat));
    tail.position.set(i * 0.34, -tailH * 0.5 - 0.1, -0.16 - (i === 0 ? 0.04 : 0));
    tail.rotation.x = 0.18;
    tail.rotation.z = i * 0.08;
    capePivot.add(tail);
  }

  // Sculpted Hooded Cowl + Recessed Obsidian Face Mask + Dual Crimson/Cyan Tactical Visor
  const maskCore = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.62, 0.58), obsidianPlateMat));
  maskCore.position.set(0, 0.32, 0.0);
  headPivot.add(maskCore);
  // Lower angled respirator / executioner face plate
  const respirator = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.26, 0.22), gunmetalMat));
  respirator.position.set(0, 0.16, 0.25);
  respirator.rotation.x = 0.16;
  headPivot.add(respirator);
  // Glowing crimson primary visor bar + thin cryo-cyan lower optic strip
  const visorBar = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.11, 0.1), visorGlowMat);
  visorBar.position.set(0, 0.4, 0.28);
  headPivot.add(visorBar);
  const opticStrip = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.035, 0.08), bladeGlowMat);
  opticStrip.position.set(0, 0.31, 0.31);
  headPivot.add(opticStrip);

  // Multi-part sculpted hood shell framing the masked face
  const hoodBack = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.84, 0.48), charcoalClothMat));
  hoodBack.position.set(0, 0.4, -0.16);
  headPivot.add(hoodBack);
  const hoodTop = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.24, 0.92), trenchCoatMat));
  hoodTop.position.set(0, 0.72, 0.04);
  hoodTop.rotation.x = 0.14;
  headPivot.add(hoodTop);
  const hoodPeak = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.16, 0.36), charcoalClothMat));
  hoodPeak.position.set(0, 0.68, 0.4);
  hoodPeak.rotation.x = 0.34;
  headPivot.add(hoodPeak);
  for (const sx of [-0.36, 0.36]) {
    const hoodSide = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.78, 0.82), charcoalClothMat));
    hoodSide.position.set(sx, 0.38, 0.02);
    hoodSide.rotation.z = sx < 0 ? 0.1 : -0.1;
    headPivot.add(hoodSide);
  }
  const neckGuard = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.16, 0.74), obsidianPlateMat));
  neckGuard.position.set(0, 0.04, 0);
  headPivot.add(neckGuard);

  // Layered shoulder pauldrons & reinforced forearm gauntlets
  const makeArm = (xOff: number) => {
    const sign = xOff < 0 ? -1 : 1;
    const pivot = new THREE.Group();
    pivot.position.set(xOff, 0.4, 0);
    const pauldron = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.34, 0.62), obsidianPlateMat));
    pauldron.position.set(sign * 0.04, 0.08, 0);
    pauldron.rotation.z = -sign * 0.22;
    pivot.add(pauldron);
    const pauldronTrim = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.08, 0.64), gunmetalMat);
    pauldronTrim.position.set(sign * 0.08, -0.06, 0);
    pauldronTrim.rotation.z = -sign * 0.22;
    pivot.add(pauldronTrim);
    const upperArm = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.56, 0.44), charcoalClothMat));
    upperArm.position.y = -0.26;
    pivot.add(upperArm);
    const gauntlet = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.58, 0.56), obsidianPlateMat));
    gauntlet.position.set(0, -0.64, 0.03);
    pivot.add(gauntlet);
    const cuffBlade = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.44, 0.22), gunmetalMat));
    cuffBlade.position.set(sign * 0.28, -0.62, -0.1);
    pivot.add(cuffBlade);
    const cuffGlow = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.26, 0.08), bladeGlowMat);
    cuffGlow.position.set(sign * 0.28, -0.64, 0.14);
    pivot.add(cuffGlow);
    return pivot;
  };
  const leftArmPivot = makeArm(-0.8);
  const rightArmPivot = makeArm(0.8);
  torsoPivot.add(leftArmPivot, rightArmPivot);

  // Heavy Multi-Part Tactical Executioner Greatsword / Cleaver (beveled ExtrudeGeometry)
  const weaponPivot = new THREE.Group();
  weaponPivot.position.set(0, -0.82, 0.12);
  rightArmPivot.add(weaponPivot);

  const gripLen = tier >= 5 ? 1.55 : tier >= 3 ? 1.42 : 1.3;
  // Counterweight pommel at base of grip
  const pommel = addShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.11, 0.22, 8), gunmetalMat));
  pommel.rotation.x = Math.PI / 2;
  pommel.position.set(0, 0, -0.34);
  weaponPivot.add(pommel);
  const pommelCore = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.24, 6), bladeGlowMat);
  pommelCore.rotation.x = Math.PI / 2;
  pommelCore.position.set(0, 0, -0.34);
  weaponPivot.add(pommelCore);

  // Wrapped tactical two-handed grip with ribbed grip rings
  const hilt = addShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.08, gripLen, 10), gripWrapMat));
  hilt.rotation.x = Math.PI / 2;
  hilt.position.set(0, 0, gripLen * 0.5 - 0.24);
  weaponPivot.add(hilt);
  for (let r = 0; r < 5; r++) {
    const ring = new THREE.Mesh(new THREE.CylinderGeometry(0.084, 0.084, 0.045, 8), obsidianPlateMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.set(0, 0, -0.1 + r * (gripLen * 0.18));
    weaponPivot.add(ring);
  }

  // Reinforced angular crossguard with cryo emitter nodes
  const guardZ = gripLen - 0.18;
  const crossguard = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.88, 0.24), obsidianPlateMat));
  crossguard.position.set(0, 0.08, guardZ);
  weaponPivot.add(crossguard);
  const guardTrim = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.56, 0.12), gunmetalMat));
  guardTrim.position.set(0, 0.08, guardZ + 0.06);
  weaponPivot.add(guardTrim);
  const guardEmitter = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.18, 0.1), bladeGlowMat);
  guardEmitter.position.set(0, 0.08, guardZ + 0.02);
  weaponPivot.add(guardEmitter);

  // Beveled broad cleaver blade extruded along Z-axis (shape X=forward length, Y=blade height)
  const bladeLen = tier >= 5 ? 2.75 : tier >= 3 ? 2.42 : 2.1;
  const bladeH = tier >= 5 ? 0.66 : tier >= 3 ? 0.58 : 0.52;
  const bladeShape = new THREE.Shape();
  bladeShape.moveTo(0, -bladeH * 0.34);
  bladeShape.lineTo(bladeLen * 0.82, -bladeH * 0.52); // flaring cleaver cutting edge
  bladeShape.lineTo(bladeLen, -bladeH * 0.18); // clipped executioner tip
  bladeShape.lineTo(bladeLen * 0.9, bladeH * 0.34);
  bladeShape.lineTo(bladeLen * 0.18, bladeH * 0.36);
  bladeShape.lineTo(0, bladeH * 0.28);
  bladeShape.closePath();

  const bladeGeo = new THREE.ExtrudeGeometry(bladeShape, {
    depth: 0.09,
    bevelEnabled: true,
    bevelThickness: 0.025,
    bevelSize: 0.02,
    bevelSegments: 2,
  });
  bladeGeo.translate(0, 0, -0.045);
  bladeGeo.rotateY(-Math.PI / 2); // map +X length -> +Z forward
  const bladeBody = addShadow(new THREE.Mesh(bladeGeo, gunmetalMat));
  bladeBody.position.set(0, 0.08, guardZ + 0.08);
  weaponPivot.add(bladeBody);

  // Dark obsidian fuller spine plate for two-tone blade depth
  const fuller = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.145, bladeH * 0.32, bladeLen * 0.72), obsidianPlateMat));
  fuller.position.set(0, 0.16, guardZ + 0.14 + bladeLen * 0.38);
  weaponPivot.add(fuller);

  // Glowing cryo-kinetic energy cutting edge strip along lower/front edge
  const edgeStrip = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.095, bladeLen * 0.86), bladeGlowMat);
  edgeStrip.position.set(0, -bladeH * 0.36, guardZ + 0.14 + bladeLen * 0.42);
  edgeStrip.rotation.x = 0.045;
  weaponPivot.add(edgeStrip);

  // Serrated saw-back teeth along the upper spine
  const teethCount = tier >= 3 ? 6 : 4;
  for (let i = 0; i < teethCount; i++) {
    const tz = guardZ + 0.36 + i * ((bladeLen * 0.62) / teethCount);
    const tooth = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.16, 0.15), gunmetalMat));
    tooth.position.set(0, bladeH * 0.44 + 0.04, tz);
    tooth.rotation.x = -0.35;
    weaponPivot.add(tooth);
  }

  // Forward tip anchor & hidden flash mesh for R6Rig compatibility
  const muzzlePoint = new THREE.Object3D();
  muzzlePoint.position.set(0, 0.04, guardZ + bladeLen * 0.88);
  weaponPivot.add(muzzlePoint);

  const muzzleFlash = new THREE.Mesh(
    new THREE.SphereGeometry(0.1, 6, 6),
    new THREE.MeshBasicMaterial({ color: cyanColor, transparent: true, opacity: 0 })
  );
  muzzleFlash.visible = false;
  muzzlePoint.add(muzzleFlash);

  // Crisp translucent dual-tone crescent slash arc (outer cryo-cyan + inner crimson wake)
  const outerR = tier >= 5 ? 4.35 : tier >= 3 ? 3.85 : 3.3;
  const arcGeo = new THREE.RingGeometry(outerR * 0.56, outerR, 28, 1, -Math.PI * 0.58, Math.PI * 1.16);
  const arcMat = new THREE.MeshBasicMaterial({
    color: cyanColor,
    transparent: true,
    opacity: 0,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const slashArc = new THREE.Mesh(arcGeo, arcMat);
  slashArc.rotation.x = -Math.PI / 2;
  slashArc.position.set(0, -0.1, 0.42);
  const innerArcMat = new THREE.MeshBasicMaterial({
    color: visorColor,
    transparent: true,
    opacity: 0,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const innerArc = new THREE.Mesh(
    new THREE.RingGeometry(outerR * 0.46, outerR * 0.62, 24, 1, -Math.PI * 0.52, Math.PI * 1.04),
    innerArcMat
  );
  innerArc.position.z = 0.02;
  slashArc.add(innerArc);
  torsoPivot.add(slashArc);

  // Grounded two-handed low-ready executioner combat stance
  rightArmPivot.rotation.set(-0.88, -0.34, -0.18);
  leftArmPivot.rotation.set(-1.02, 0.58, 0.24);
  weaponPivot.rotation.set(0.32, 0.14, 0.06);

  applyTowerCelOutlines(rootPivot, torsoPivot);
  return {
    rootPivot,
    torsoPivot,
    headPivot,
    leftArmPivot,
    rightArmPivot,
    leftLegPivot,
    rightLegPivot,
    weaponPivot,
    muzzlePoint,
    muzzleFlash,
    weaponKind: 'two_handed',
    groundOffsetY: 0.02,
    slashArc,
    bladeGlowMat,
    capePivot,
  };
}

export interface LeviathanRig extends R6Rig {
  glowMat: THREE.MeshStandardMaterial;
  rotaryBarrel: THREE.Group;
}

/**
 * Heavy graphite exo-suit with glowing core vents and perforated rotary beam cannon
 * matching the LEVIATHAN reference photo. Glow color shifts dynamically with ammo mode!
 */
export function createLeviathanModel(topTier = 0, bottomTier = 0): LeviathanRig {
  const tier = Math.max(topTier, bottomTier);
  const rootPivot = new THREE.Group();
  rootPivot.scale.setScalar(tier >= 4 ? 1.18 : tier >= 2 ? 1.1 : 1.02);

  // Heavy navy-slate PBR materials (varied roughness/metalness)
  const hullMat = new THREE.MeshStandardMaterial({ color: 0x162130, roughness: 0.46, metalness: 0.68 });
  const armorMat = new THREE.MeshStandardMaterial({ color: 0x2a3f57, roughness: 0.36, metalness: 0.62 });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0x4b637c, roughness: 0.32, metalness: 0.72 });
  const steelMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.24, metalness: 0.86 });
  const padMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.82, metalness: 0.18 });
  const valveMat = new THREE.MeshStandardMaterial({ color: 0xc29248, roughness: 0.35, metalness: 0.78 });
  const glowMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x0ea5e9,
    emissiveIntensity: tier >= 4 ? 2.8 : 2.1,
    roughness: 0.14,
    metalness: 0.28,
  });

  // Grounded octagonal hydro-siege chassis base (Y = 0)
  const plinth = addShadow(new THREE.Mesh(new THREE.CylinderGeometry(1.12, 1.24, 0.36, 8), padMat));
  plinth.position.y = 0.18;
  rootPivot.add(plinth);
  const lowerHull = addShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.96, 1.08, 0.56, 8), hullMat));
  lowerHull.position.y = 0.62;
  rootPivot.add(lowerHull);
  const turretRing = addShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.84, 0.9, 0.18, 12), trimMat));
  turretRing.position.y = 0.98;
  rootPivot.add(turretRing);

  // Four splayed hydraulic stabilizers grounded flush at Y = 0
  const makeStabilizer = (ang: number) => {
    const g = new THREE.Group();
    g.rotation.y = ang;
    const arm = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.24, 0.92), armorMat));
    arm.position.set(0, 0.5, 0.96);
    arm.rotation.x = 0.48;
    g.add(arm);
    const piston = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.72, 6), steelMat);
    piston.position.set(0, 0.36, 1.08);
    piston.rotation.x = 0.24;
    g.add(piston);
    const footPad = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.16, 0.58), padMat));
    footPad.position.set(0, 0.08, 1.38);
    g.add(footPad);
    const clampGlow = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.06, 0.08), glowMat);
    clampGlow.position.set(0, 0.19, 1.48);
    g.add(clampGlow);
    return g;
  };
  for (let i = 0; i < 4; i++) {
    rootPivot.add(makeStabilizer(Math.PI * 0.25 + i * (Math.PI * 0.5)));
  }

  // Dummy leg pivots kept for LeviathanRig compatibility
  const leftLegPivot = new THREE.Group();
  leftLegPivot.position.set(-0.4, 0.5, 0);
  const rightLegPivot = new THREE.Group();
  rightLegPivot.position.set(0.4, 0.5, 0);
  rootPivot.add(leftLegPivot, rightLegPivot);

  // Rotating heavy hydro-siege turret carapace
  const torsoPivot = new THREE.Group();
  torsoPivot.position.y = 1.12;
  rootPivot.add(torsoPivot);

  const chassis = addShadow(new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.88, 1.56), hullMat));
  chassis.position.set(0, 0.44, -0.06);
  torsoPivot.add(chassis);
  const frontGlacis = addShadow(new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.72, 0.46), armorMat));
  frontGlacis.position.set(0, 0.46, 0.7);
  frontGlacis.rotation.x = 0.28;
  torsoPivot.add(frontGlacis);
  const topDeck = addShadow(new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.2, 1.24), trimMat));
  topDeck.position.set(0, 0.96, -0.1);
  torsoPivot.add(topDeck);

  // Dorsal pressurized twin water tanks + retention bands + feed pipes
  for (const sx of [-0.46, 0.46]) {
    const tank = addShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 1.38, 10), armorMat));
    tank.rotation.x = Math.PI / 2;
    tank.position.set(sx, 1.18, -0.46);
    torsoPivot.add(tank);

    const tankGlass = new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.23, 0.82, 8), glowMat);
    tankGlass.rotation.x = Math.PI / 2;
    tankGlass.position.set(sx, 1.18, -0.46);
    torsoPivot.add(tankGlass);

    for (const rz of [-0.88, -0.46, -0.04]) {
      const band = new THREE.Mesh(new THREE.TorusGeometry(0.295, 0.045, 6, 10), steelMat);
      band.position.set(sx, 1.18, rz);
      torsoPivot.add(band);
    }
    const rearCap = addShadow(new THREE.Mesh(new THREE.SphereGeometry(0.28, 8, 6), hullMat));
    rearCap.scale.set(1, 1, 0.55);
    rearCap.position.set(sx, 1.18, -1.14);
    torsoPivot.add(rearCap);

    const valve = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.14, 6), valveMat);
    valve.position.set(sx, 1.48, -0.46);
    torsoPivot.add(valve);

    const conduit = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.72, 6), steelMat);
    conduit.rotation.x = Math.PI / 2;
    conduit.position.set(sx, 0.94, 0.22);
    torsoPivot.add(conduit);
  }

  // LV 3+ Dorsal reserve hydro-pressure drum
  if (tier >= 2) {
    const reserve = addShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 1.18, 10), steelMat));
    reserve.rotation.z = Math.PI / 2;
    reserve.position.set(0, 1.54, -0.58);
    torsoPivot.add(reserve);
    const rGlow = new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.23, 0.52, 8), glowMat);
    rGlow.rotation.z = Math.PI / 2;
    rGlow.position.set(0, 1.54, -0.58);
    torsoPivot.add(rGlow);
  }

  // LV 4+ Thermal Rupture lateral steam radiator fins
  if (tier >= 3) {
    for (const sx of [-0.94, 0.94]) {
      const fin = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.56, 0.92), trimMat));
      fin.position.set(sx, 0.56, -0.2);
      torsoPivot.add(fin);
      const slit = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.36, 0.62), glowMat);
      slit.position.set(sx + (sx < 0 ? -0.06 : 0.06), 0.56, -0.2);
      torsoPivot.add(slit);
    }
  }

  // Armored sensor head / hydro-optic turret pod
  const headPivot = new THREE.Group();
  headPivot.position.set(0, 1.08, 0.26);
  torsoPivot.add(headPivot);
  const sensorPod = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.42, 0.54), armorMat));
  sensorPod.position.y = 0.2;
  headPivot.add(sensorPod);
  const visor = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.14, 0.08), glowMat);
  visor.position.set(0, 0.22, 0.28);
  headPivot.add(visor);

  // Side armored sponson mounts (preserve leftArmPivot / rightArmPivot)
  const leftArmPivot = new THREE.Group();
  leftArmPivot.position.set(-0.92, 0.52, 0.24);
  const rightArmPivot = new THREE.Group();
  rightArmPivot.position.set(0.92, 0.52, 0.24);
  torsoPivot.add(leftArmPivot, rightArmPivot);

  const lSponson = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.52, 0.86), armorMat));
  leftArmPivot.add(lSponson);
  const rSponson = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.52, 0.86), armorMat));
  rightArmPivot.add(rSponson);
  const lAuxNozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.12, 0.56, 8), steelMat);
  lAuxNozzle.rotation.x = Math.PI / 2;
  lAuxNozzle.position.set(0, 0, 0.56);
  leftArmPivot.add(lAuxNozzle);

  // Central / Forward Multi-Nozzle Hydro-Lance Cannon
  const weaponPivot = new THREE.Group();
  weaponPivot.position.set(0, 0.54, 0.72);
  torsoPivot.add(weaponPivot);

  const breech = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.68, 0.86), hullMat));
  breech.position.set(0, 0, 0.28);
  weaponPivot.add(breech);
  const jacket = addShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.44, 0.88, 8), armorMat));
  jacket.rotation.x = Math.PI / 2;
  jacket.position.set(0, 0, 0.92);
  weaponPivot.add(jacket);

  // Rotating 3-nozzle hydro-lance emitter cluster
  const rotaryBarrel = new THREE.Group();
  rotaryBarrel.position.set(0, 0, 1.56);
  weaponPivot.add(rotaryBarrel);

  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2 + Math.PI * 0.5;
    const rx = Math.cos(a) * 0.19;
    const ry = Math.sin(a) * 0.19;
    const lance = addShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.115, 1.38, 8), steelMat));
    lance.rotation.x = Math.PI / 2;
    lance.position.set(rx, ry, 0.22);
    rotaryBarrel.add(lance);
    const tipCore = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.055, 0.22, 6), glowMat);
    tipCore.rotation.x = Math.PI / 2;
    tipCore.position.set(rx, ry, 0.92);
    rotaryBarrel.add(tipCore);
  }
  const coreTube = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 1.24, 8), glowMat);
  coreTube.rotation.x = Math.PI / 2;
  coreTube.position.set(0, 0, 0.14);
  rotaryBarrel.add(coreTube);
  for (const rz of [-0.15, 0.34, 0.72]) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.055, 6, 10), trimMat);
    ring.position.z = rz;
    rotaryBarrel.add(ring);
  }

  const muzzlePoint = new THREE.Object3D();
  muzzlePoint.position.set(0, 0, 2.52);
  weaponPivot.add(muzzlePoint);
  const muzzleFlash = new THREE.Mesh(
    new THREE.SphereGeometry(0.32, 8, 8),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.92 })
  );
  muzzleFlash.visible = false;
  muzzlePoint.add(muzzleFlash);

  applyTowerCelOutlines(rootPivot, torsoPivot);
  return {
    rootPivot,
    torsoPivot,
    headPivot,
    leftArmPivot,
    rightArmPivot,
    leftLegPivot,
    rightLegPivot,
    weaponPivot,
    muzzlePoint,
    muzzleFlash,
    weaponKind: 'two_handed',
    groundOffsetY: 0.02,
    glowMat,
    rotaryBarrel,
  };
}

export interface ScrapyardRig {
  rootPivot: THREE.Group;
  beaconLight: THREE.Mesh;
}

/**
 * Rusted concrete slab Scrapyard base matching the SCRAPYARD reference photo:
 * Stacked rubber tires, olive-green dumpster box, and scrap sheet metal debris.
 */
export function createScrapyardModel(topTier = 0, bottomTier = 0): ScrapyardRig {
  const rootPivot = new THREE.Group();
  const tier = Math.max(topTier, bottomTier);

  const slabMat = sMat(0x4a453c, 0.92, 0.08);
  const curbMat = sMat(0x6b5a42, 0.88, 0.14);
  const rustMat = sMat(0x7c4327, 0.82, 0.28);
  const hazardMat = sMat(0xd97706, 0.5, 0.28);
  const dumpsterMat = sMat(0x365239, 0.76, 0.22);
  const tireMat = sMat(0x1a1d21, 0.94, 0.04);
  const steelMat = sMat(0x64748b, 0.4, 0.72);
  const darkIron = sMat(0x1e293b, 0.48, 0.65);

  // Grimy concrete salvage yard slab + steel edge curb
  part(rootPivot, 4.2, 0.32, 4.2, 0, 0.16, 0, slabMat);
  part(rootPivot, 4.28, 0.1, 0.14, 0, 0.3, 2.06, curbMat, false, true);
  part(rootPivot, 4.28, 0.1, 0.14, 0, 0.3, -2.06, curbMat, false, true);

  // Focal Point 1: Hydraulic Scrap Press / Compactor (left-rear)
  part(rootPivot, 1.55, 1.38, 1.35, -0.78, 1.01, -0.65, dumpsterMat);
  part(rootPivot, 1.65, 0.22, 1.45, -0.78, 1.72, -0.65, darkIron);
  // Sloped feed hopper + warning stripe bar + crushed scrap bale inside bay
  part(rootPivot, 1.15, 0.18, 0.28, -0.78, 1.5, 0.08, hazardMat, false);
  part(rootPivot, 0.96, 0.56, 0.82, -0.78, 0.66, 0.16, rustMat);
  // Hydraulic ram piston on top of press
  const ram = new THREE.Mesh(sCyl(0.18, 0.18, 0.62, 8), steelMat);
  ram.position.set(-0.78, 2.08, -0.65);
  ram.castShadow = true;
  rootPivot.add(ram);

  // Focal Point 2: Salvage Jib Crane (right-rear) swinging over the yard
  part(rootPivot, 0.55, 0.32, 0.55, 1.25, 0.48, -1.15, darkIron);
  part(rootPivot, 0.34, 2.55 + (tier >= 3 ? 0.5 : 0), 0.34, 1.25, 1.75 + (tier >= 3 ? 0.25 : 0), -1.15, hazardMat);
  const boomY = 3.0 + (tier >= 3 ? 0.5 : 0);
  const boom = part(rootPivot, 0.28, 0.28, 2.55, 0.55, boomY, -0.25, hazardMat);
  boom.rotation.y = 0.52;
  // Counterweight block on back of crane jib
  const cwt = part(rootPivot, 0.52, 0.42, 0.48, 1.62, boomY - 0.1, -1.62, darkIron);
  cwt.rotation.y = 0.52;
  // Hanging cable + magnetic grapple plate
  const cable = markDetail(new THREE.Mesh(sCyl(0.03, 0.03, 1.15, 6), steelMat));
  cable.position.set(0.12, boomY - 0.68, 0.52);
  const magnet = new THREE.Mesh(sCyl(0.36, 0.36, 0.14, 10), darkIron);
  magnet.position.set(0.12, boomY - 1.28, 0.52);
  rootPivot.add(cable, magnet);

  // Compacted scrap pile + angled sheet metal
  part(rootPivot, 1.1, 0.52, 0.85, 0.82, 0.58, 0.95, rustMat);
  const scrapPlate = part(rootPivot, 1.25, 0.1, 0.72, 0.2, 0.52, 1.22, steelMat, true, true);
  scrapPlate.rotation.set(0.24, 0.22, -0.2);

  // Stacked rubber tires (shared TorusGeometry)
  const tireGeo = sTorus(0.34, 0.14, 6, 10);
  const stackPositions: [number, number, number][] = [
    [-1.48, 1.25, 2],
    [1.52, 0.25, 2 + (tier >= 2 ? 1 : 0)],
    [-1.48, -1.45, 2],
  ];
  for (const [tx, tz, count] of stackPositions) {
    for (let i = 0; i < count; i++) {
      const tire = new THREE.Mesh(tireGeo, tireMat);
      tire.rotation.x = Math.PI / 2;
      tire.position.set(tx, 0.44 + i * 0.26, tz);
      tire.castShadow = i === count - 1;
      if (i > 0) tire.userData.lowDetail = true;
      rootPivot.add(tire);
    }
  }

  // Fuel drum by the press
  const drum = markDetail(new THREE.Mesh(sCyl(0.19, 0.19, 0.56, 8), sMat(0x9a3412, 0.68, 0.32)));
  drum.position.set(-0.22, 0.6, 1.25);
  rootPivot.add(drum);

  if (tier >= 3) {
    // Reinforced gantry frame for Gun-Truck / War-Rig tiers
    part(rootPivot, 0.24, 2.55, 0.24, -1.78, 1.55, -1.48, steelMat);
    part(rootPivot, 0.24, 2.55, 0.24, 1.78, 1.55, -1.48, steelMat);
    part(rootPivot, 3.85, 0.26, 0.32, 0, 2.86, -1.48, steelMat);
    part(rootPivot, 2.2, 0.14, 0.12, 0, 2.86, -1.3, hazardMat, false, true);
  }
  if (tier >= 5) {
    // Top-tier glowing salvage smelter vent & twin floodlight bar
    part(rootPivot, 0.9, 0.38, 0.9, -0.78, 2.48, -0.65, darkIron);
    part(rootPivot, 0.66, 0.14, 0.66, -0.78, 2.68, -0.65, sMat(0xf59e0b, 0.25, 0.3, 0xd97706, 1.45), false);
  }

  const beaconMat = new THREE.MeshStandardMaterial({
    color: 0xf59e0b,
    emissive: 0xd97706,
    emissiveIntensity: 1.8,
  });
  const beaconLight = new THREE.Mesh(sCyl(0.14, 0.16, 0.26, 8), beaconMat);
  beaconLight.position.set(1.25, boomY + 0.3, -1.15);
  rootPivot.add(beaconLight);

  applyTowerCelOutlines(rootPivot);
  return { rootPivot, beaconLight };
}

export interface StrikeTeamRig {
  rootPivot: THREE.Group;
  beaconLight: THREE.Mesh;
}

/**
 * Forward operating post: pitched camo command tent, radio mast station,
 * elevated watch position with ladder, sandbagged perimeter, and floodlights.
 */
export function createStrikeTeamModel(topTier = 0, bottomTier = 0): StrikeTeamRig {
  const rootPivot = new THREE.Group();
  const tier = Math.max(topTier, bottomTier);

  const concreteMat = sMat(0x767e86, 0.92, 0.05);
  const darkEdge = sMat(0x334155, 0.56, 0.42);
  const crateMat = sMat(0xa68d60, 0.84, 0.04);
  const camoMat = sMat(0x2f5a33, 0.84, 0.04);
  const camoDark = sMat(0x1f3d23, 0.88, 0.04);
  const sandMat = sMat(0xb09870, 0.94, 0.02);
  const steelMat = sMat(0x94a3b8, 0.36, 0.74);
  const warmGlow = sMat(0xfde68a, 0.28, 0.1, 0xf59e0b, 1.15);
  const radioGlow = sMat(0x4ade80, 0.25, 0.15, 0x16a34a, 1.2);

  // Omega/Strike Team FOB — enlarged industrial base silhouette inspired by armored anti-mech reference photos
  part(rootPivot, 5.4, 0.36, 5.2, 0, 0.18, 0, concreteMat);
  part(rootPivot, 5.46, 0.09, 0.16, 0, 0.34, 2.55, darkEdge, false, true);
  part(rootPivot, 1.55, 0.32, 0.4, -1.25, 0.48, 1.9, sandMat);
  part(rootPivot, 1.55, 0.32, 0.4, 1.25, 0.48, 1.9, sandMat);

  // Focal Point 1: Pitched-roof Camo Command Tent (left-rear)
  part(rootPivot, 2.15, 1.2, 2.05, -0.88, 0.92, -0.58, camoDark);
  const tentRoofL = part(rootPivot, 1.32, 0.14, 2.28, -1.42, 1.72, -0.58, camoMat);
  tentRoofL.rotation.z = 0.42;
  const tentRoofR = part(rootPivot, 1.32, 0.14, 2.28, -0.34, 1.72, -0.58, camoMat);
  tentRoofR.rotation.z = -0.42;
  part(rootPivot, 0.18, 0.18, 2.26, -0.88, 1.98, -0.58, darkEdge);
  // Open front doorway flap showing warm interior glow
  part(rootPivot, 0.96, 0.92, 0.1, -0.88, 0.78, 0.45, warmGlow, false);
  // Corner tent poles
  for (const [px, pz] of [[-1.92, 0.44], [0.14, 0.44], [-1.92, -1.6], [0.14, -1.6]]) {
    part(rootPivot, 0.08, 1.28, 0.08, px, 0.96, pz, steelMat, false, true);
  }

  // Focal Point 2: Elevated Watch Position & Ladder (right-rear)
  for (const [px, pz] of [[0.78, -1.42], [1.92, -1.42], [0.78, -0.28], [1.92, -0.28]]) {
    part(rootPivot, 0.12, 1.85, 0.12, px, 1.24, pz, darkEdge);
  }
  part(rootPivot, 1.48, 0.16, 1.48, 1.35, 2.15, -0.85, darkEdge);
  part(rootPivot, 1.48, 0.42, 0.14, 1.35, 2.44, -0.18, camoMat);
  part(rootPivot, 0.14, 0.42, 1.48, 2.02, 2.44, -0.85, camoMat);
  part(rootPivot, 1.48, 0.42, 0.14, 1.35, 2.44, -1.52, camoMat);
  // Overhead watch sunshade roof on top tiers
  part(rootPivot, 1.56, 0.1, 1.56, 1.35, 3.12, -0.85, tier >= 3 ? darkEdge : camoDark);
  part(rootPivot, 0.08, 0.9, 0.08, 0.72, 2.66, -0.24, steelMat, false, true);
  part(rootPivot, 0.08, 0.9, 0.08, 1.98, 2.66, -0.24, steelMat, false, true);
  // Steel ladder leading up to watch platform
  part(rootPivot, 0.06, 2.02, 0.06, 1.12, 1.32, 0.06, steelMat, false);
  part(rootPivot, 0.06, 2.02, 0.06, 1.56, 1.32, 0.06, steelMat, false);
  for (let i = 0; i < 5; i++) {
    part(rootPivot, 0.44, 0.05, 0.05, 1.34, 0.62 + i * 0.34, 0.06, steelMat, false, true);
  }

  // Focal Point 3: Field Radio Rack & Whip Antenna (front-right)
  part(rootPivot, 0.68, 0.95, 0.48, 1.25, 0.78, 1.02, darkEdge);
  part(rootPivot, 0.44, 0.24, 0.06, 1.25, 0.98, 1.27, radioGlow, false, true);
  const ant = new THREE.Mesh(sCyl(0.025, 0.04, 1.75, 6), steelMat);
  ant.position.set(1.48, 2.08, 1.02);
  rootPivot.add(ant);

  // Supply crates with dark corner straps (front-left)
  part(rootPivot, 0.85, 0.68, 0.85, -1.35, 0.66, 1.05, crateMat);
  part(rootPivot, 0.9, 0.08, 0.9, -1.35, 0.98, 1.05, darkEdge, false, true);
  part(rootPivot, 0.64, 0.52, 0.64, -0.52, 0.58, 1.18, crateMat, true, true);

  // Corner floodlight stanchions
  for (const [lx, lz] of [[-2.15, -2.02], [2.15, -2.02], [-2.15, 2.02], [2.15, 2.02]]) {
    part(rootPivot, 0.14, 0.24, 0.14, lx, 0.42, lz, darkEdge, false, true);
    part(rootPivot, 0.22, 0.14, 0.22, lx, 0.58, lz, warmGlow, false, true);
  }

  if (tier >= 4) {
    // Reinforced Mech Hangar gantry arch at Top Tier 4–5
    part(rootPivot, 0.38, 3.72, 0.38, -2.32, 2.12, -1.98, steelMat);
    part(rootPivot, 0.38, 3.72, 0.38, 2.32, 2.12, -1.98, steelMat);
    part(rootPivot, 5.04, 0.38, 0.44, 0, 3.95, -1.98, steelMat);
    part(rootPivot, 2.8, 0.14, 0.1, 0, 3.6, -1.52, sMat(0x38bdf8, 0.25, 0.4, 0x0ea5e9, 1.2), false);
  }

  const beaconMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x0ea5e9,
    emissiveIntensity: 1.9,
  });
  const beaconLight = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 8), beaconMat);
  beaconLight.position.set(tier >= 4 ? 0 : 1.35, tier >= 4 ? 3.88 : 3.36, tier >= 4 ? -1.75 : -0.85);
  rootPivot.add(beaconLight);

  return { rootPivot, beaconLight };
}

export interface VoidMinerRig {
  rootPivot: THREE.Group;
  upperBody: THREE.Group;
  drillCone: THREE.Group;
  visorGlow: THREE.Mesh;
}

/**
 * VOIDMINER matching the reference screenshot:
 * white/silver rounded helmet with glowing bright magenta visor & earcups, rebreather gas mask,
 * dark charcoal armored torso with jagged mantle, black/magenta/white striped sleeves, white gloves,
 * and massive bright yellow industrial mining drill (twin oversized side pods + faceted spinning cone).
 */
export function createVoidMinerModel(tier = 0): VoidMinerRig {
  const rootPivot = new THREE.Group();
  const upperBody = new THREE.Group();
  rootPivot.add(upperBody);

  const armorMat = new THREE.MeshStandardMaterial({ color: 0x1e2028, roughness: 0.45, metalness: 0.55 });
  const helmetMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.28, metalness: 0.22 });
  const magentaMat = new THREE.MeshStandardMaterial({
    color: 0xe879f9,
    emissive: 0xd946ef,
    emissiveIntensity: 2.1 + tier * 0.2,
    roughness: 0.2,
  });
  const whiteMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.4 });
  const drillYellowMat = new THREE.MeshStandardMaterial({ color: 0xe2dd44, roughness: 0.34, metalness: 0.18 });
  const drillDarkMat = new THREE.MeshStandardMaterial({ color: 0xb9b22d, roughness: 0.42, metalness: 0.28 });

  // Heavy dark boots & legs
  for (const lx of [-0.34, 0.34]) {
    const leg = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.92, 0.48), armorMat));
    leg.position.set(lx, 0.46, 0);
    rootPivot.add(leg);
  }

  // Torso & jagged collar mantle
  const torso = addShadow(new THREE.Mesh(new THREE.BoxGeometry(1.06, 1.08, 0.62), armorMat));
  torso.position.set(0, 1.44, 0);
  upperBody.add(torso);

  const core = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.28, 0.1), magentaMat);
  core.position.set(0, 1.54, 0.33);
  upperBody.add(core);

  for (let i = 0; i < 6; i++) {
    const ang = (i / 6) * Math.PI * 2;
    const spike = addShadow(new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.38, 4), armorMat));
    spike.position.set(Math.cos(ang) * 0.48, 1.98, Math.sin(ang) * 0.34);
    spike.rotation.z = -Math.cos(ang) * 0.45;
    spike.rotation.x = Math.sin(ang) * 0.45;
    upperBody.add(spike);
  }

  // White/silver rounded helmet + dark earcups + glowing magenta visor + rebreather mask
  const head = addShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.4, 0.62, 12), helmetMat));
  head.position.set(0, 2.34, 0);
  upperBody.add(head);

  const dome = addShadow(new THREE.Mesh(new THREE.SphereGeometry(0.38, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), helmetMat));
  dome.position.set(0, 2.64, 0);
  upperBody.add(dome);

  const visorGlow = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.26, 0.16), magentaMat);
  visorGlow.position.set(0, 2.42, 0.33);
  upperBody.add(visorGlow);

  for (const ex of [-0.4, 0.4]) {
    const cup = addShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.12, 8), armorMat));
    cup.rotation.z = Math.PI / 2;
    cup.position.set(ex, 2.4, 0);
    upperBody.add(cup);
  }

  const mask = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.22, 0.24), armorMat));
  mask.position.set(0, 2.12, 0.32);
  upperBody.add(mask);

  // Arms with magenta & white tactical stripes + white gloves gripping the drill
  for (const sx of [-1, 1]) {
    const arm = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.88, 0.42), armorMat));
    arm.position.set(sx * 0.72, 1.56, 0.35);
    arm.rotation.x = -Math.PI / 2.6;
    upperBody.add(arm);

    const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.14, 0.45), magentaMat);
    stripe.position.set(sx * 0.72, 1.56, 0.42);
    stripe.rotation.x = -Math.PI / 2.6;
    upperBody.add(stripe);

    const wStripe = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.08, 0.45), whiteMat);
    wStripe.position.set(sx * 0.72, 1.5, 0.56);
    wStripe.rotation.x = -Math.PI / 2.6;
    upperBody.add(wStripe);

    const glove = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.26, 0.36), whiteMat));
    glove.position.set(sx * 0.68, 1.44, 0.78);
    upperBody.add(glove);
  }

  // Massive bright yellow industrial mining drill held forward
  const drillGroup = new THREE.Group();
  drillGroup.position.set(0, 1.18, 0.95);
  upperBody.add(drillGroup);

  const scaleBoost = 1 + tier * 0.045;
  drillGroup.scale.setScalar(scaleBoost);

  // Two oversized yellow side guard/stabilizer pods
  for (const px of [-0.88, 0.88]) {
    const pod = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.76, 1.04, 0.92), drillYellowMat));
    pod.position.set(px, 0.06, 0.12);
    pod.rotation.y = px > 0 ? -0.18 : 0.18;
    drillGroup.add(pod);
  }

  // Spinning faceted yellow auger cone
  const drillCone = new THREE.Group();
  drillCone.position.set(0, -0.04, 0.42);
  drillGroup.add(drillCone);

  const mainCone = addShadow(new THREE.Mesh(new THREE.ConeGeometry(0.58, 1.45, 6), drillYellowMat));
  mainCone.rotation.x = Math.PI / 2;
  mainCone.position.z = 0.62;
  drillCone.add(mainCone);

  for (let i = 0; i < 3; i++) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.46 - i * 0.11, 0.055, 6, 8), drillDarkMat);
    ring.position.z = 0.22 + i * 0.32;
    drillCone.add(ring);
  }

  // Glowing magenta core visible at drill base at tier 2+
  if (tier >= 2) {
    const coreRing = new THREE.Mesh(new THREE.TorusGeometry(0.44, 0.05, 6, 10), magentaMat);
    coreRing.position.z = -0.08;
    drillGroup.add(coreRing);
  }

  applyTowerCelOutlines(rootPivot, upperBody);
  return { rootPivot, upperBody, drillCone, visorGlow };
}

export interface ArbalistRig {
  rootPivot: THREE.Group;
  upperBody: THREE.Group;
  muzzlePoint: THREE.Object3D;
  loadedBolt: THREE.Mesh;
}

/**
 * ARBALIST matching the reference screenshot:
 * pale tan head with high tan fur collar, rust-brown/copper armored chest & shoulders,
 * black belt/thigh straps with cyan knee plate, chunky black & tan wrist gauntlet shield
 * with dark crimson side canister, and black/gold heavy repeating crossbow with loaded bolt.
 */
export function createArbalistModel(tier = 0): ArbalistRig {
  const rootPivot = new THREE.Group();
  const upperBody = new THREE.Group();
  rootPivot.add(upperBody);

  const rustArmorMat = new THREE.MeshStandardMaterial({ color: 0x2b3036, roughness: 0.42, metalness: 0.55 }); // dark gunmetal armor
  const darkMetalMat = new THREE.MeshStandardMaterial({ color: 0x1a1c20, roughness: 0.38, metalness: 0.68 });
  const tanMat = new THREE.MeshStandardMaterial({ color: 0x4a1d1f, roughness: 0.6, metalness: 0.2 }); // crimson-dark trim/collar
  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xf59e0b,
    emissive: 0xd97706,
    emissiveIntensity: 0.75 + tier * 0.22,
    roughness: 0.28,
    metalness: 0.65,
  });
  const crimsonMat = new THREE.MeshStandardMaterial({ color: 0x6b1d1d, roughness: 0.42, metalness: 0.45 });
  const cyanMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x0ea5e9,
    emissiveIntensity: 1.5,
  });
  const headMat = new THREE.MeshStandardMaterial({ color: 0x353a41, roughness: 0.45, metalness: 0.5 });

  // Legs with rust armor, black straps, tan boots, and cyan knee plate
  for (const lx of [-0.34, 0.34]) {
    const leg = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.92, 0.48), rustArmorMat));
    leg.position.set(lx, 0.46, 0);
    rootPivot.add(leg);

    const boot = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.24, 0.56), tanMat));
    boot.position.set(lx, 0.12, 0.04);
    rootPivot.add(boot);

    const strap = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.18, 0.52), darkMetalMat);
    strap.position.set(lx, 0.52, 0);
    rootPivot.add(strap);
  }
  const knee = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.2, 0.1), cyanMat);
  knee.position.set(-0.34, 0.58, 0.27);
  rootPivot.add(knee);

  // Torso & high tan fur collar
  const torso = addShadow(new THREE.Mesh(new THREE.BoxGeometry(1.04, 1.08, 0.6), rustArmorMat));
  torso.position.set(0, 1.44, 0);
  upperBody.add(torso);

  const collar = addShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.62, 0.26, 8), tanMat));
  collar.position.set(0, 1.98, -0.02);
  upperBody.add(collar);

  const head = addShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.38, 0.62, 12), headMat));
  head.position.set(0, 2.34, 0);
  upperBody.add(head);

  const headTop = addShadow(new THREE.Mesh(new THREE.SphereGeometry(0.36, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), headMat));
  headTop.position.set(0, 2.64, 0);
  upperBody.add(headTop);

  // Back shoulder plate
  const backPack = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.62, 0.34), darkMetalMat));
  backPack.position.set(0, 1.56, -0.44);
  upperBody.add(backPack);

  // Heavy chunky wrist gauntlet shield + dark crimson canister on left/front arm
  const shield = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.72, 1.08), darkMetalMat));
  shield.position.set(0.76, 1.52, 0.54);
  upperBody.add(shield);

  const shieldTrim = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.14, 1.12), tanMat));
  shieldTrim.position.set(0.76, 1.84, 0.54);
  upperBody.add(shieldTrim);

  const canister = addShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.78, 10), crimsonMat));
  canister.rotation.x = Math.PI / 2;
  canister.position.set(1.12, 1.52, 0.56);
  upperBody.add(canister);

  // Heavy black & gold repeating crossbow (Arbalest)
  const crossbow = new THREE.Group();
  crossbow.position.set(-0.08, 1.72, 0.72);
  upperBody.add(crossbow);

  const stock = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.22, 1.45), darkMetalMat));
  stock.position.z = 0.28;
  crossbow.add(stock);

  const prod = addShadow(new THREE.Mesh(new THREE.BoxGeometry(1.55 + tier * 0.14, 0.1, 0.16), darkMetalMat));
  prod.position.set(0, 0.04, 0.86);
  crossbow.add(prod);

  const stringL = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.03, 0.72), goldMat);
  stringL.position.set(-0.38, 0.06, 0.58);
  stringL.rotation.y = 0.55;
  crossbow.add(stringL);

  const stringR = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.03, 0.72), goldMat);
  stringR.position.set(0.38, 0.06, 0.58);
  stringR.rotation.y = -0.55;
  crossbow.add(stringR);

  const loadedBolt = new THREE.Mesh(new THREE.ConeGeometry(0.085, 0.62, 6), goldMat);
  loadedBolt.rotation.x = Math.PI / 2;
  loadedBolt.position.set(0, 0.12, 1.05);
  crossbow.add(loadedBolt);

  // Realism pass: compound-bow cam pulleys + tension cables, rail track, scope mount, explosive warhead, trigger group
  {
    const limbHalf = (1.55 + tier * 0.14) / 2;
    const steel = sMat(0x3a4047, 0.4, 0.7);
    const crimson = sMat(0xb91c1c, 0.4, 0.4, 0x7f1d1d, 0.5);
    for (const sx of [-1, 1]) {
      const cam = new THREE.Mesh(sCyl(0.11, 0.11, 0.07, 10), steel);
      cam.position.set(sx * limbHalf, 0.04, 0.86);
      markDetail(cam);
      crossbow.add(cam);
      const limbTip = new THREE.Mesh(sBox(0.22, 0.12, 0.2), darkMetalMat);
      limbTip.position.set(sx * (limbHalf - 0.1), 0.04, 0.86);
      markDetail(limbTip);
      crossbow.add(limbTip);
      // tension cable running back to the rail
      const cable = new THREE.Mesh(sBox(0.014, 0.014, 0.86), steel);
      cable.position.set(sx * limbHalf * 0.5, 0.12, 0.45);
      cable.rotation.y = sx * Math.atan2(limbHalf * 0.5, 0.86) * -1;
      markDetail(cable);
      crossbow.add(cable);
    }
    part(crossbow, 0.07, 0.05, 1.3, 0, 0.14, 0.62, steel); // flight rail track
    part(crossbow, 0.2, 0.14, 0.24, 0, 0.08, -0.2, darkMetalMat); // butt / cheek piece
    part(crossbow, 0.05, 0.16, 0.06, 0, -0.18, 0.16, darkMetalMat, false, true); // trigger housing
    part(crossbow, 0.06, 0.12, 0.08, 0, -0.14, 0.44, darkMetalMat, false, true); // foregrip
    // scope on top rail
    part(crossbow, 0.1, 0.1, 0.36, 0, 0.3, 0.3, darkMetalMat);
    part(crossbow, 0.07, 0.07, 0.02, 0, 0.3, 0.485, sMat(0x38bdf8, 0.08, 0.8, 0x0ea5e9, 0.9), false, true);
    part(crossbow, 0.05, 0.16, 0.05, 0, 0.2, 0.2, steel, false, true);
    part(crossbow, 0.05, 0.16, 0.05, 0, 0.2, 0.42, steel, false, true);
    // glowing red/amber warhead collar on the loaded bolt
    const warheadMat = sMat(0xef4444, 0.25, 0.3, 0xdc2626, 1.5);
    const warhead = new THREE.Mesh(sCyl(0.1, 0.1, 0.18, 8), warheadMat);
    warhead.position.set(0, -0.2, 0);
    loadedBolt.add(warhead);
    part(crossbow, 0.3, 0.04, 0.04, 0, 0.12, 0.0, crimson, false, true); // crimson trim bar
  }
  // Quiver rack of explosive-tipped bolts on the back + crimson-trimmed forearm bracers + rangefinder visor
  {
    const rackMat = sMat(0x1a1c20, 0.45, 0.6);
    const boltMat = sMat(0x9ca3af, 0.35, 0.8);
    const tipMat = sMat(0xef4444, 0.3, 0.3, 0xdc2626, 1.2);
    part(upperBody, 0.5, 0.78, 0.16, -0.26, 1.58, -0.62, rackMat);
    for (let qi = 0; qi < 4; qi++) {
      const bx = -0.4 + qi * 0.09;
      const shaft = new THREE.Mesh(sCyl(0.018, 0.018, 0.9, 5), boltMat);
      shaft.position.set(bx, 1.92, -0.64);
      markDetail(shaft);
      upperBody.add(shaft);
      const tip = new THREE.Mesh(sCyl(0.032, 0.032, 0.1, 6), tipMat);
      tip.position.set(bx, 2.4, -0.64);
      markDetail(tip);
      upperBody.add(tip);
    }
    part(upperBody, 0.72, 0.08, 0.64, 0, 1.96, 0.02, sMat(0xb91c1c, 0.42, 0.4), false, true); // crimson shoulder trim
    part(upperBody, 0.58, 0.12, 0.06, 0, 2.38, 0.38, sMat(0x0ea5e9, 0.1, 0.6, 0x0284c7, 1.1), false, true); // rangefinder visor strip
  }

  const muzzlePoint = new THREE.Object3D();
  muzzlePoint.position.set(0, 0.1, 1.38);
  crossbow.add(muzzlePoint);

  applyTowerCelOutlines(rootPivot, upperBody);
  return { rootPivot, upperBody, muzzlePoint, loadedBolt };
}

export interface Ac130Rig {
  rootPivot: THREE.Group;
  bodyPivot: THREE.Group;
  props: THREE.Object3D[];
  muzzlePoint: THREE.Object3D;
  muzzleFlash: THREE.Mesh;
}

export function createAc130Model(): Ac130Rig {
  const rootPivot = new THREE.Group();
  const bodyPivot = new THREE.Group();
  rootPivot.add(bodyPivot);

  const hullMat = mat(0x2d3748, 0.52, 0.42);
  const darkMat = mat(0x111827, 0.48, 0.58);
  const trimMat = mat(0x64748b, 0.42, 0.65);
  const glassMat = mat(0x38bdf8, 0.15, 0.85, { emissive: 0x0ea5e9, emissiveIntensity: 0.4 });
  const gunMat = mat(0x1f2937, 0.35, 0.8);

  // Main long transport fuselage (+Z forward)
  const fuselage = addShadow(new THREE.Mesh(new THREE.BoxGeometry(1.75, 1.55, 8.8), hullMat));
  bodyPivot.add(fuselage);

  const nose = addShadow(new THREE.Mesh(new THREE.ConeGeometry(1.18, 2.2, 6), hullMat));
  nose.rotation.x = Math.PI / 2;
  nose.position.set(0, -0.08, 5.45);
  bodyPivot.add(nose);

  const cockpit = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.5, 1.15), glassMat);
  cockpit.position.set(0, 0.52, 4.15);
  bodyPivot.add(cockpit);

  const dorsalRidge = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.25, 6.4), trimMat);
  dorsalRidge.position.set(0, 0.85, 0.1);
  bodyPivot.add(dorsalRidge);

  // High straight wings
  const wing = addShadow(new THREE.Mesh(new THREE.BoxGeometry(13.6, 0.28, 2.25), hullMat));
  wing.position.set(0, 0.66, 0.55);
  bodyPivot.add(wing);

  // T-Tail stabilizer
  const tailFin = addShadow(new THREE.Mesh(new THREE.BoxGeometry(0.32, 2.6, 2.15), hullMat));
  tailFin.position.set(0, 1.65, -3.95);
  const tailPlane = addShadow(new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.22, 1.25), hullMat));
  tailPlane.position.set(0, 2.9, -4.1);
  bodyPivot.add(tailFin, tailPlane);

  // 4 turboprop engines + spinning props
  const props: THREE.Object3D[] = [];
  for (const ex of [-4.6, -2.5, 2.5, 4.6]) {
    const nacelle = addShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.36, 1.75, 8), darkMat));
    nacelle.rotation.x = Math.PI / 2;
    nacelle.position.set(ex, 0.38, 1.2);
    bodyPivot.add(nacelle);

    const prop = new THREE.Group();
    prop.position.set(ex, 0.38, 2.12);
    const bladeA = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.1, 0.05), trimMat);
    const bladeB = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.45, 0.05), trimMat);
    prop.add(bladeA, bladeB);
    bodyPivot.add(prop);
    props.push(prop);
  }

  // Wingtip navigation lights (port red, starboard green)
  const navRed = new THREE.Mesh(
    new THREE.SphereGeometry(0.18, 8, 8),
    new THREE.MeshBasicMaterial({ color: 0xef4444 })
  );
  navRed.position.set(-6.85, 0.72, 0.55);
  const navGreen = new THREE.Mesh(
    new THREE.SphereGeometry(0.18, 8, 8),
    new THREE.MeshBasicMaterial({ color: 0x22c55e })
  );
  navGreen.position.set(6.85, 0.72, 0.55);
  bodyPivot.add(navRed, navGreen);

  // Port-side (-X) Gun Battery: 25mm Gatling, 40mm Bofors, 105mm Howitzer
  const g25 = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 1.1, 6), gunMat);
  g25.rotation.z = Math.PI / 2;
  g25.position.set(-1.18, -0.35, 1.65);
  const g40 = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 1.35, 8), gunMat);
  g40.rotation.z = Math.PI / 2;
  g40.position.set(-1.28, -0.38, 0.15);
  const g105 = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 1.75, 8), gunMat);
  g105.rotation.z = Math.PI / 2;
  g105.position.set(-1.42, -0.4, -1.65);
  bodyPivot.add(g25, g40, g105);

  const muzzlePoint = new THREE.Object3D();
  muzzlePoint.position.set(-1.85, -0.45, -0.1);
  bodyPivot.add(muzzlePoint);

  const muzzleFlash = makeMuzzleFlash(0xfde047, 1.35);
  muzzlePoint.add(muzzleFlash);

  return { rootPivot, bodyPivot, props, muzzlePoint, muzzleFlash };
}

export interface MeltdownRig {
  rootPivot: THREE.Group;
  upperBody: THREE.Group;
  cannonPivot: THREE.Group;
  muzzlePoint: THREE.Object3D;
  muzzleFlash: THREE.Mesh;
  moltenMat: THREE.MeshStandardMaterial;
}

/**
 * MELTDOWN (Event · Explosion/Fire): Heavy dark armored foundry exo-operator wielding a massive
 * shoulder-mounted molten metal cannon, slag tank backpack, and blazing amber furnace seams.
 */
export function createMeltdownModel(tier = 0): MeltdownRig {
  const rootPivot = new THREE.Group();
  const upperBody = new THREE.Group();
  rootPivot.add(upperBody);

  const plateMat = sMat(0x1e222a, 0.42, 0.65);
  const trimMat = sMat(0x3b3532, 0.55, 0.45);
  const steelMat = sMat(0x52525b, 0.36, 0.72);
  const hazardMat = sMat(0xd97706, 0.45, 0.2);
  const moltenMat = new THREE.MeshStandardMaterial({
    color: 0xff8c1a,
    emissive: 0xff4500,
    emissiveIntensity: 1.9 + tier * 0.25,
    roughness: 0.2,
    metalness: 0.1,
  });

  // Heavy boots, shin plates & armored legs
  for (const lx of [-0.36, 0.36]) {
    const leg = addShadow(new THREE.Mesh(sBox(0.48, 0.96, 0.52), plateMat));
    leg.position.set(lx, 0.48, 0);
    rootPivot.add(leg);
    part(rootPivot, 0.52, 0.24, 0.6, lx, 0.12, 0.05, trimMat);
    const knee = new THREE.Mesh(sBox(0.5, 0.16, 0.14), moltenMat);
    knee.position.set(lx, 0.56, 0.25);
    rootPivot.add(knee);
    if (tier >= 4) {
      part(rootPivot, 0.56, 0.36, 0.12, lx, 0.58, 0.31, hazardMat, true, true);
    }
  }
  // Waist armor belt & slag skirt plate
  part(rootPivot, 1.24, 0.2, 0.78, 0, 0.98, 0, trimMat);
  part(rootPivot, 0.44, 0.26, 0.12, 0, 0.88, 0.39, hazardMat, true, true);

  // Broad reinforced torso, radiator grille & chest reactor slit
  const torso = addShadow(new THREE.Mesh(sBox(1.18, 1.15, 0.72), plateMat));
  torso.position.set(0, 1.5, 0);
  upperBody.add(torso);
  part(upperBody, 1.26, 0.14, 0.78, 0, 2.04, 0, trimMat); // heavy collar ring
  const coreSlit = new THREE.Mesh(sBox(0.58, 0.22, 0.1), moltenMat);
  coreSlit.position.set(0, 1.62, 0.37);
  upperBody.add(coreSlit);
  // Furnace grate bars across chest slit (low detail)
  for (const gx of [-0.16, 0, 0.16]) {
    part(upperBody, 0.05, 0.26, 0.13, gx, 1.62, 0.38, plateMat, false, true);
  }
  // Left armored gauntlet arm
  part(upperBody, 0.48, 0.86, 0.5, -0.82, 1.38, 0.14, plateMat);
  part(upperBody, 0.52, 0.28, 0.54, -0.82, 1.02, 0.16, trimMat);
  part(upperBody, 0.12, 0.22, 0.24, -1.04, 1.36, 0.14, hazardMat, false, true);

  // Heavy pauldrons + furnace vent stacks
  for (const sx of [-1, 1]) {
    const p = addShadow(new THREE.Mesh(sBox(0.56, 0.52, 0.78), trimMat));
    p.position.set(sx * 0.82, 1.92, 0);
    upperBody.add(p);
    const vent = new THREE.Mesh(sBox(0.32, 0.1, 0.54), moltenMat);
    vent.position.set(sx * 0.82, 2.2, 0);
    upperBody.add(vent);
    part(upperBody, 0.58, 0.1, 0.82, sx * 0.82, 1.72, 0, hazardMat, false, true);
  }
  // Exhaust chimneys behind shoulders (taller at Tier 3+)
  const stackH = tier >= 3 ? 0.95 : 0.62;
  for (const sx of [-0.46, 0.46]) {
    const stack = addShadow(new THREE.Mesh(sCyl(0.11, 0.13, stackH, 8), steelMat));
    stack.position.set(sx, 2.18 + stackH * 0.35, -0.44);
    upperBody.add(stack);
    const cap = new THREE.Mesh(sCyl(0.13, 0.12, 0.12, 8), moltenMat);
    cap.position.set(sx, 2.18 + stackH * 0.84, -0.44);
    markDetail(cap);
    upperBody.add(cap);
  }

  // Backpack molten slag furnace tank with steel retention bands
  const tank = addShadow(new THREE.Mesh(sCyl(0.38, 0.4, 1.05, 10), trimMat));
  tank.position.set(0, 1.58, -0.56);
  upperBody.add(tank);
  const tankGlow = new THREE.Mesh(sCyl(0.41, 0.41, 0.36, 10), moltenMat);
  tankGlow.position.set(0, 1.58, -0.56);
  upperBody.add(tankGlow);
  part(upperBody, 0.88, 0.1, 0.12, 0, 1.9, -0.56, steelMat, false, true);
  part(upperBody, 0.88, 0.1, 0.12, 0, 1.26, -0.56, steelMat, false, true);
  if (tier >= 1) {
    for (const sx of [-0.48, 0.48]) {
      const sideTank = addShadow(new THREE.Mesh(sCyl(0.14, 0.14, 0.72, 8), trimMat));
      sideTank.position.set(sx, 1.48, -0.58);
      markDetail(sideTank);
      upperBody.add(sideTank);
    }
  }

  // Rounded steel helmet + brow shield + glowing thermal visor
  const head = addShadow(new THREE.Mesh(sCyl(0.34, 0.36, 0.54, 10), plateMat));
  head.position.set(0, 2.34, 0);
  upperBody.add(head);
  const dome = addShadow(new THREE.Mesh(new THREE.SphereGeometry(0.34, 10, 7, 0, Math.PI * 2, 0, Math.PI / 2), plateMat));
  dome.position.set(0, 2.6, 0);
  upperBody.add(dome);
  part(upperBody, 0.62, 0.08, 0.24, 0, 2.52, 0.28, steelMat, false, true); // brow plate
  const visor = new THREE.Mesh(sBox(0.54, 0.14, 0.16), moltenMat);
  visor.position.set(0, 2.38, 0.3);
  upperBody.add(visor);
  part(upperBody, 0.28, 0.16, 0.18, 0, 2.18, 0.34, steelMat, false, true); // respirator box

  // Massive shoulder-mounted molten metal launcher (iconic silhouette!)
  const cannonPivot = new THREE.Group();
  cannonPivot.position.set(0.68, 2.15, 0.05);
  upperBody.add(cannonPivot);

  const hLen = 2.1 + tier * 0.08;
  const housing = addShadow(new THREE.Mesh(sBox(0.72, 0.78, hLen), plateMat));
  housing.position.set(0, 0.12, 0.45);
  cannonPivot.add(housing);
  part(cannonPivot, 0.78, 0.18, 0.22, 0, 0.12, -0.58, trimMat); // rear breech cap
  part(cannonPivot, 0.76, 0.1, hLen * 0.7, 0, -0.24, 0.45, hazardMat, false, true);
  // Top optic rail
  part(cannonPivot, 0.18, 0.16, 0.65, -0.18, 0.56, 0.35, steelMat, false, true);
  const shroud = addShadow(new THREE.Mesh(sCyl(0.34, 0.42, 0.95, 8), trimMat));
  shroud.rotation.x = Math.PI / 2;
  shroud.position.set(0, 0.12, 1.65);
  cannonPivot.add(shroud);
  const boreGlow = new THREE.Mesh(sCyl(0.24, 0.24, 0.12, 8), moltenMat);
  boreGlow.rotation.x = Math.PI / 2;
  boreGlow.position.set(0, 0.12, 2.12);
  cannonPivot.add(boreGlow);

  // Mortar realism: heat-dissipation fins on the tube, twin hydraulic recoil dampers, side rangefinder optic, amber thermal vents
  for (let fi = 0; fi < 6; fi++) {
    const ring = new THREE.Mesh(sCyl(0.47, 0.47, 0.05, 8), steelMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.set(0, 0.12, 1.3 + fi * 0.13);
    markDetail(ring);
    cannonPivot.add(ring);
  }
  for (const sx of [-1, 1]) {
    const damperCyl = new THREE.Mesh(sCyl(0.06, 0.06, 1.1, 6), steelMat);
    damperCyl.rotation.x = Math.PI / 2;
    damperCyl.position.set(sx * 0.46, -0.1, 0.75);
    markDetail(damperCyl);
    cannonPivot.add(damperCyl);
    const damperRod = new THREE.Mesh(sCyl(0.03, 0.03, 0.6, 6), sMat(0xcbd5e1, 0.25, 0.9));
    damperRod.rotation.x = Math.PI / 2;
    damperRod.position.set(sx * 0.46, -0.1, 1.5);
    markDetail(damperRod);
    cannonPivot.add(damperRod);
    part(cannonPivot, 0.04, 0.5, 0.3, sx * 0.375, 0.12, 0.9 - sx * 0.0, moltenMat, false, true); // side thermal vent slit
  }
  part(cannonPivot, 0.2, 0.18, 0.34, -0.46, 0.4, 0.55, sMat(0x14171a, 0.5, 0.5), false, true); // rangefinder body
  part(cannonPivot, 0.14, 0.12, 0.02, -0.46, 0.4, 0.73, sMat(0xef4444, 0.1, 0.5, 0xdc2626, 1.2), false, true); // rangefinder lens

  if (tier >= 2) {
    const fin = addShadow(new THREE.Mesh(sBox(0.14, 0.34, 1.5), moltenMat));
    fin.position.set(0, 0.62, 0.5);
    cannonPivot.add(fin);
  }
  if (tier >= 4) {
    const sideCell = addShadow(new THREE.Mesh(sBox(0.28, 0.44, 0.95), moltenMat));
    sideCell.position.set(0.46, 0.12, 0.55);
    cannonPivot.add(sideCell);
  }
  if (tier >= 5) {
    // Unmistakable T5 crucible halo & armored barrel shroud
    const halo = new THREE.Mesh(sTorus(0.44, 0.06, 6, 14), moltenMat);
    halo.position.set(0, 0.12, 1.88);
    cannonPivot.add(halo);
    const crown = new THREE.Mesh(sTorus(0.44, 0.055, 6, 14), moltenMat);
    crown.rotation.x = Math.PI / 2;
    crown.position.set(0, 2.74, 0);
    upperBody.add(crown);
  }

  const muzzlePoint = new THREE.Object3D();
  muzzlePoint.position.set(0, 0.12, 2.2);
  cannonPivot.add(muzzlePoint);

  const muzzleFlash = makeMuzzleFlash(0xff8c1a, 1.15);
  muzzlePoint.add(muzzleFlash);

  applyTowerCelOutlines(rootPivot, upperBody);
  return { rootPivot, upperBody, cannonPivot, muzzlePoint, muzzleFlash, moltenMat };
}

export interface HarvesterRig {
  rootPivot: THREE.Group;
  upperBody: THREE.Group;
  dronePivot: THREE.Group;
  muzzlePoint: THREE.Object3D;
  secondaryMuzzle: THREE.Object3D;
  muzzleFlash: THREE.Mesh;
  energyMat: THREE.MeshStandardMaterial;
}

/**
 * HARVESTER (Expert · Laser Support): High-tech siphon operator with glowing amber-cyan energy
 * laser arm, shoulder conduit array, and an orbiting hovering mini siphon drone overhead.
 */
export function createHarvesterModel(tier = 0): HarvesterRig {
  const rootPivot = new THREE.Group();
  const upperBody = new THREE.Group();
  rootPivot.add(upperBody);

  const suitMat = sMat(0x232a38, 0.4, 0.58);
  const darkMat = sMat(0x111827, 0.48, 0.55);
  const trimMat = sMat(0xd97706, 0.38, 0.45);
  const energyMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x0ea5e9,
    emissiveIntensity: 2.0 + tier * 0.2,
    roughness: 0.18,
  });

  // Boots, shin guards & legs
  for (const lx of [-0.3, 0.3]) {
    const leg = addShadow(new THREE.Mesh(sBox(0.4, 0.9, 0.42), suitMat));
    leg.position.set(lx, 0.45, 0);
    rootPivot.add(leg);
    part(rootPivot, 0.44, 0.22, 0.5, lx, 0.11, 0.04, darkMat);
    part(rootPivot, 0.42, 0.1, 0.08, lx, 0.52, 0.24, trimMat, false, true);
  }
  // Waist belt + glowing siphon hip vials
  part(rootPivot, 1.02, 0.16, 0.62, 0, 0.94, 0, darkMat);
  if (tier >= 1) {
    for (const sx of [-0.56, 0.56]) {
      const vial = new THREE.Mesh(sCyl(0.08, 0.08, 0.34, 8), energyMat);
      vial.position.set(sx, 0.94, 0.08);
      markDetail(vial);
      rootPivot.add(vial);
    }
  }

  // Torso, armor chestplate & siphon core
  const torso = addShadow(new THREE.Mesh(sBox(0.96, 1.02, 0.56), suitMat));
  torso.position.set(0, 1.4, 0);
  upperBody.add(torso);
  part(upperBody, 0.84, 0.54, 0.12, 0, 1.5, 0.28, darkMat, true, true);
  const chestCore = new THREE.Mesh(sBox(0.32, 0.32, 0.1), energyMat);
  chestCore.position.set(0, 1.5, 0.34);
  upperBody.add(chestCore);
  part(upperBody, 0.44, 0.07, 0.12, 0, 1.72, 0.33, trimMat, false, true);
  // Left shoulder armor & arm
  part(upperBody, 0.38, 0.78, 0.4, -0.68, 1.36, 0.08, suitMat);
  part(upperBody, 0.44, 0.22, 0.46, -0.68, 1.0, 0.1, darkMat);
  part(upperBody, 0.48, 0.2, 0.52, -0.68, 1.82, 0, trimMat, true, true);
  part(upperBody, 0.48, 0.2, 0.52, 0.68, 1.82, 0, trimMat, true, true);

  // Backpack siphon capacitor tower (twin rods at T3+)
  const pack = addShadow(new THREE.Mesh(sBox(0.68, 0.96, 0.46), suitMat));
  pack.position.set(0, 1.52, -0.46);
  upperBody.add(pack);
  part(upperBody, 0.74, 0.14, 0.52, 0, 1.98, -0.46, trimMat, false, true);
  const rod = new THREE.Mesh(sCyl(0.11, 0.11, 1.25, 8), energyMat);
  rod.position.set(-0.22, 2.08, -0.48);
  upperBody.add(rod);
  if (tier >= 3) {
    const rod2 = new THREE.Mesh(sCyl(0.11, 0.11, 1.35, 8), energyMat);
    rod2.position.set(0.22, 2.12, -0.48);
    upperBody.add(rod2);
  }

  // Helmet + optic visor + side comms pods
  const head = addShadow(new THREE.Mesh(sBox(0.64, 0.6, 0.62), suitMat));
  head.position.set(0, 2.24, 0);
  upperBody.add(head);
  const visor = new THREE.Mesh(sBox(0.56, 0.2, 0.12), energyMat);
  visor.position.set(0, 2.26, 0.31);
  upperBody.add(visor);
  part(upperBody, 0.46, 0.14, 0.12, 0, 2.04, 0.28, darkMat, false, true); // chin guard
  part(upperBody, 0.12, 0.24, 0.24, -0.36, 2.26, 0, darkMat, false, true);
  part(upperBody, 0.12, 0.24, 0.24, 0.36, 2.26, 0, darkMat, false, true);
  const crest = addShadow(new THREE.Mesh(sBox(0.16, 0.18, 0.72), trimMat));
  crest.position.set(0, 2.6, 0);
  upperBody.add(crest);

  // Primary arm-mounted laser emitter with focusing rings
  const arm = addShadow(new THREE.Mesh(sBox(0.42, 0.46, 1.25), suitMat));
  arm.position.set(0.66, 1.46, 0.48);
  upperBody.add(arm);
  part(upperBody, 0.46, 0.1, 0.9, 0.66, 1.72, 0.56, trimMat, false, true);
  const coil = new THREE.Mesh(sCyl(0.14, 0.18, 0.75, 8), energyMat);
  coil.rotation.x = Math.PI / 2;
  coil.position.set(0.66, 1.46, 1.15);
  upperBody.add(coil);
  const fRing = new THREE.Mesh(sTorus(0.22, 0.04, 6, 12), trimMat);
  fRing.position.set(0.66, 1.46, 1.38);
  markDetail(fRing);
  upperBody.add(fRing);

  const muzzlePoint = new THREE.Object3D();
  muzzlePoint.position.set(0.66, 1.46, 1.55);
  upperBody.add(muzzlePoint);
  const muzzleFlash = makeMuzzleFlash(0x38bdf8, 0.72);
  muzzlePoint.add(muzzleFlash);

  // Secondary shoulder emitter (unlocked visibly at tier 2+)
  const secondaryMuzzle = new THREE.Object3D();
  secondaryMuzzle.position.set(-0.66, 1.98, 0.78);
  upperBody.add(secondaryMuzzle);
  if (tier >= 2) {
    const pod = addShadow(new THREE.Mesh(sBox(0.36, 0.32, 0.92), trimMat));
    pod.position.set(-0.66, 1.98, 0.28);
    upperBody.add(pod);
    const tip = new THREE.Mesh(sCyl(0.09, 0.11, 0.36, 8), energyMat);
    tip.rotation.x = Math.PI / 2;
    tip.position.set(-0.66, 1.98, 0.76);
    upperBody.add(tip);
  }

  // Hovering Mini Siphon Drone overhead (iconic from Harvester silhouette!)
  const dronePivot = new THREE.Group();
  dronePivot.position.set(-0.3, 3.65, -0.1);
  rootPivot.add(dronePivot);

  const dBody = addShadow(new THREE.Mesh(sBox(0.64, 0.24, 0.44), suitMat));
  dronePivot.add(dBody);
  part(dronePivot, 0.12, 0.22, 0.32, 0, 0.14, -0.22, trimMat, false, true); // tail fin
  const dCore = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 8), energyMat);
  dCore.position.set(0, -0.1, 0.22);
  dronePivot.add(dCore);
  for (const wx of [-0.52, 0.52]) {
    const wing = addShadow(new THREE.Mesh(sBox(0.5, 0.08, 0.22), trimMat));
    wing.position.set(wx, 0.08, -0.05);
    wing.rotation.z = wx < 0 ? 0.28 : -0.28;
    dronePivot.add(wing);
    const pod = new THREE.Mesh(sCyl(0.1, 0.1, 0.12, 8), energyMat);
    pod.position.set(wx * 1.18, 0.02, -0.05);
    markDetail(pod);
    dronePivot.add(pod);
  }
  if (tier >= 4) {
    const halo = new THREE.Mesh(sTorus(0.76, 0.04, 6, 16), energyMat);
    halo.rotation.x = Math.PI / 2;
    halo.position.y = -0.05;
    dronePivot.add(halo);
  }
  if (tier >= 5) {
    part(upperBody, 0.22, 0.38, 0.14, -0.68, 2.24, 0.1, energyMat, false, true);
    part(upperBody, 0.22, 0.38, 0.14, 0.68, 2.24, 0.1, energyMat, false, true);
    // 4 floating laser turret satellites at max level
    for (let i = 0; i < 4; i++) {
      const ang = (i / 4) * Math.PI * 2 + Math.PI * 0.25;
      const sat = new THREE.Group();
      sat.position.set(Math.cos(ang) * 1.45, 2.6 + (i % 2) * 0.35, Math.sin(ang) * 1.45);
      const body = addShadow(new THREE.Mesh(sBox(0.34, 0.24, 0.48), darkMat));
      const barrel = new THREE.Mesh(sCyl(0.055, 0.065, 0.48, 8), trimMat);
      barrel.rotation.x = Math.PI / 2;
      barrel.position.set(0, 0, 0.34);
      const core = new THREE.Mesh(sBox(0.2, 0.1, 0.14), energyMat);
      core.position.set(0, 0.15, 0.05);
      sat.add(body, barrel, core);
      sat.lookAt(Math.cos(ang) * 4, 2.4, Math.sin(ang) * 4);
      rootPivot.add(sat);
    }
  }

  applyTowerCelOutlines(rootPivot, upperBody);
  return { rootPivot, upperBody, dronePivot, muzzlePoint, secondaryMuzzle, muzzleFlash, energyMat };
}

export interface HideoutRig {
  rootPivot: THREE.Group;
  upperBody: THREE.Group;
  bossPivot: THREE.Group;
  pistolPivot: THREE.Group;
  muzzlePoint: THREE.Object3D;
  muzzleFlash: THREE.Mesh;
  garageShutter: THREE.Group;
  lampGlowMat: THREE.MeshStandardMaterial;
}

/**
 * HIDEOUT (5-Level Street Syndicate Spawner · $600 Base / $31,200 Total · Limit 3):
 * Reference: image_5629b3d1.png (brick tenement courtyard alleyway w/ fire escapes, rolling garage shutter,
 * dumpsters, trash bags, vintage streetlamp) + image_9ccc98df.png (Crime Boss guard w/ olive patrol cap,
 * sunglasses, black ballistic vest over olive shirt, Auto-9 SMG w/ reflex sight & extended mag).
 */
export function createHideoutModel(topTier = 0): HideoutRig {
  const lvl = Math.min(5, Math.max(1, topTier + 1));
  const rootPivot = new THREE.Group();
  const bossPivot = new THREE.Group();
  bossPivot.position.set(0.42, 0.14, 1.32);
  rootPivot.add(bossPivot);
  const upperBody = new THREE.Group();
  upperBody.position.set(0, 0.96, 0);
  bossPivot.add(upperBody);

  const brickLeft = sMat(0x8c563a, 0.88, 0.06);
  const brickRight = sMat(0x7c4832, 0.88, 0.06);
  const slateWall = sMat(0x3a424c, 0.84, 0.12);
  const stuccoMat = sMat(0xa8947a, 0.9, 0.04);
  const asphaltMat = sMat(0x4b4844, 0.94, 0.04);
  const curbMat = sMat(0x6b655c, 0.9, 0.04);
  const ironMat = sMat(0x1f242c, 0.48, 0.6);
  const woodRail = sMat(0x5c4033, 0.8, 0.08);
  const shutterMat = sMat(0x8b95a1, 0.45, 0.65);
  const winGlass = sMat(0x1e293b, 0.18, 0.72);
  const greenDump = sMat(0x1f5f3b, 0.65, 0.25);
  const purpleDump = sMat(0x5b4b9e, 0.65, 0.2);
  const trashBlue = sMat(0x3b82f6, 0.42, 0.18);
  const tinMat = sMat(0x94a3b8, 0.35, 0.72);
  const crimsonBanner = sMat(0xdc2626, 0.55, 0.1);
  const lampGlowMat = new THREE.MeshStandardMaterial({
    color: 0xfef08a,
    emissive: lvl >= 5 ? 0xf97316 : 0xfbbf24,
    emissiveIntensity: lvl >= 5 ? 2.8 : 2.1,
    roughness: 0.15,
  });

  // Grounded courtyard cobblestone/asphalt slab (Y = 0 base)
  part(rootPivot, 5.1, 0.14, 5.1, 0, 0.07, 0, asphaltMat, true, false);
  // Subtle brick border curb trim along alley edges
  part(rootPivot, 5.14, 0.06, 0.28, 0, 0.14, -2.4, curbMat, false, false);
  part(rootPivot, 0.28, 0.06, 5.14, -2.42, 0.14, 0, curbMat, false, false);
  part(rootPivot, 0.28, 0.06, 5.14, 2.42, 0.14, 0, curbMat, false, false);
  // Sewer grate near front left wall
  part(rootPivot, 0.56, 0.03, 0.36, -1.65, 0.145, 1.45, ironMat, false, false);

  // --- CENTER-REAR SLATE GARAGE BUILDING ---
  part(rootPivot, 3.05, 3.5, 1.42, 0.12, 1.89, -1.78, slateWall, true, false);
  // Roof parapet cap
  part(rootPivot, 3.16, 0.16, 1.54, 0.12, 3.68, -1.78, curbMat, false, false);
  // Upper dark recessed windows
  for (const wx of [-0.85, 0.15, 1.05]) {
    part(rootPivot, 0.56, 0.68, 0.08, wx, 2.75, -1.04, winGlass, false, false);
    part(rootPivot, 0.66, 0.08, 0.14, wx, 2.38, -1.01, curbMat, false, false);
  }
  // Wooden upper balcony ledge spanning across garage facade
  part(rootPivot, 2.75, 0.12, 0.52, 0.12, 2.02, -0.82, woodRail, false, false);
  part(rootPivot, 2.75, 0.08, 0.08, 0.12, 2.38, -0.58, woodRail, false, false);
  for (let i = -3; i <= 3; i++) {
    part(rootPivot, 0.06, 0.36, 0.06, 0.12 + i * 0.42, 2.2, -0.58, woodRail, false, false);
  }
  // Garage bay recess frame + animated rolling metal shutter
  part(rootPivot, 1.66, 1.68, 0.2, 0.08, 0.98, -1.04, ironMat, false, false);
  const garageShutter = new THREE.Group();
  garageShutter.position.set(0.08, 0.14, -1.0);
  part(garageShutter, 1.48, 1.52, 0.08, 0, 0.76, 0, shutterMat, false, false);
  for (let ry = 0.2; ry <= 1.38; ry += 0.22) {
    part(garageShutter, 1.5, 0.04, 0.11, 0, ry, 0.01, ironMat, false, false);
  }
  rootPivot.add(garageShutter);
  // Twin dark-green dumpsters flanking the garage shutter
  for (const dx of [-1.05, 1.24]) {
    part(rootPivot, 0.62, 0.68, 0.78, dx, 0.48, -0.78, greenDump, true, false);
    const lid = part(rootPivot, 0.66, 0.09, 0.82, dx, 0.84, -0.78, ironMat, false, false);
    lid.rotation.x = 0.14;
  }

  // --- LEFT MULTI-STORY TERRACOTTA BRICK TENEMENT + IRON FIRE ESCAPE ---
  part(rootPivot, 1.34, 4.35, 2.35, -1.86, 2.31, -1.28, brickLeft, true, false);
  part(rootPivot, 1.46, 0.16, 2.45, -1.86, 4.52, -1.28, curbMat, false, false);
  // Windows on left tower
  for (const wy of [1.75, 2.85, 3.85]) {
    part(rootPivot, 0.08, 0.66, 0.56, -1.16, wy, -0.65, winGlass, false, false);
    part(rootPivot, 0.14, 0.08, 0.64, -1.14, wy - 0.36, -0.65, curbMat, false, false);
  }
  // External dark-iron fire escape balconies & diagonal stair stringers
  for (const fy of [1.45, 2.55, 3.55]) {
    part(rootPivot, 0.54, 0.08, 1.85, -0.92, fy, -1.02, ironMat, false, false);
    part(rootPivot, 0.06, 0.06, 1.85, -0.67, fy + 0.38, -1.02, ironMat, false, false);
    for (let rz = -1.82; rz <= -0.22; rz += 0.32) {
      part(rootPivot, 0.04, 0.38, 0.04, -0.67, fy + 0.19, rz, ironMat, false, false);
    }
  }
  for (const sy of [2.0, 3.05]) {
    const stair = part(rootPivot, 0.38, 0.08, 1.38, -0.9, sy, -1.02, ironMat, false, false);
    stair.rotation.x = 0.68;
  }
  // Lower cream stucco side wall + AC unit + pipework + purple dumpster
  part(rootPivot, 0.86, 2.05, 1.95, -2.12, 1.16, 0.92, stuccoMat, true, false);
  part(rootPivot, 0.34, 0.44, 0.44, -1.56, 1.62, 0.84, tinMat, false, false);
  const pipe = new THREE.Mesh(sCyl(0.055, 0.055, 1.8, 6), tinMat);
  pipe.position.set(-1.62, 1.04, 1.18);
  rootPivot.add(pipe);
  // Iconic purple dumpster on the left wall
  part(rootPivot, 0.66, 0.64, 0.92, -1.32, 0.46, 0.32, purpleDump, true, false);
  part(rootPivot, 0.7, 0.08, 0.96, -1.32, 0.8, 0.32, ironMat, false, false);
  // Silver trash cans + blue plastic trash bags
  for (const [tx, tz] of [[-1.62, 1.12], [-1.36, 1.62]]) {
    const can = new THREE.Mesh(sCyl(0.18, 0.16, 0.52, 8), tinMat);
    can.position.set(tx, 0.4, tz);
    rootPivot.add(can);
  }
  for (const [bx, bz] of [[-1.38, 1.24], [1.62, 0.96], [1.85, 1.16], [1.46, 1.28]]) {
    const bag = new THREE.Mesh(new THREE.DodecahedronGeometry(0.22, 0), trashBlue);
    bag.scale.set(1.05, 0.78, 1.0);
    bag.position.set(bx, 0.28, bz);
    rootPivot.add(bag);
  }

  // --- RIGHT BROWN BRICK TENEMENT WING + WOOD/IRON FIRE ESCAPE ---
  part(rootPivot, 1.18, 3.05, 2.75, 1.96, 1.66, -0.78, brickRight, true, false);
  part(rootPivot, 1.28, 0.14, 2.85, 1.96, 3.22, -0.78, curbMat, false, false);
  for (const wz of [-1.45, -0.45, 0.25]) {
    part(rootPivot, 0.08, 0.58, 0.5, 1.34, 2.25, wz, winGlass, false, false);
  }
  part(rootPivot, 0.44, 0.08, 1.85, 1.18, 1.55, -0.32, woodRail, false, false);
  part(rootPivot, 0.06, 0.34, 1.85, 0.98, 1.72, -0.32, woodRail, false, false);
  for (const [tx, tz] of [[1.68, 0.78], [1.96, 1.08]]) {
    const can = new THREE.Mesh(sCyl(0.17, 0.15, 0.5, 8), tinMat);
    can.position.set(tx, 0.39, tz);
    rootPivot.add(can);
  }

  // Vintage gooseneck streetlamp beside garage shutter
  const pole = new THREE.Mesh(sCyl(0.055, 0.08, 2.38, 6), ironMat);
  pole.position.set(0.95, 1.33, -0.52);
  rootPivot.add(pole);
  const arm = part(rootPivot, 0.42, 0.06, 0.06, 0.78, 2.48, -0.44, ironMat, false, false);
  arm.rotation.z = 0.22;
  const shade = new THREE.Mesh(sCyl(0.08, 0.22, 0.16, 8), ironMat);
  shade.position.set(0.6, 2.38, -0.38);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 6), lampGlowMat);
  bulb.position.set(0.6, 2.28, -0.38);
  rootPivot.add(shade, bulb);

  // Tier upgrade visual banners & Syndicate Takeover accents
  if (lvl >= 3) {
    part(rootPivot, 0.55, 0.92, 0.06, -0.82, 1.72, -0.53, crimsonBanner, false, false);
    part(rootPivot, 0.55, 0.92, 0.06, 1.04, 1.72, -0.53, crimsonBanner, false, false);
  }
  if (lvl >= 5) {
    // Syndicate crimson rooftop neon strip + reinforced steel parapet bar
    part(rootPivot, 2.8, 0.1, 0.1, 0.12, 3.82, -1.04, lampGlowMat, false, false);
    part(rootPivot, 1.56, 0.1, 0.14, 0.08, 1.9, -0.92, crimsonBanner, false, false);
  }

  // --- CRIME BOSS GUARD (Reference: image_9ccc98df.png) ---
  const skinMat = sMat(0xdfb18c, 0.72, 0.04);
  const oliveMat = sMat(0x4b533b, 0.76, 0.08);
  const vestMat = sMat(0x16181d, 0.52, 0.34);
  const capMat = sMat(0x5c6348, 0.74, 0.08);
  const gunMat = sMat(0x181b21, 0.34, 0.76);
  const redOptic = sMat(lvl >= 5 ? 0xf97316 : 0xef4444, 0.15, 0.2, 0xdc2626, 2.0);
  // Boots & dark tactical pants
  for (const lx of [-0.18, 0.18]) {
    part(bossPivot, 0.28, 0.78, 0.32, lx, 0.44, 0, vestMat, true, false);
    part(bossPivot, 0.3, 0.18, 0.38, lx, 0.09, 0.04, gunMat, false, false);
  }
  // Olive tactical shirt + matte-black ballistic plate carrier vest
  part(upperBody, 0.68, 0.68, 0.42, 0, 0.24, 0, oliveMat, true, false);
  part(upperBody, 0.74, 0.58, 0.48, 0, 0.26, 0.01, vestMat, true, false);
  for (const px of [-0.18, 0, 0.18]) {
    part(upperBody, 0.14, 0.22, 0.1, px, 0.14, 0.26, gunMat, false, false);
  }
  // Bearded head, dark sunglasses & olive tactical patrol cap
  part(upperBody, 0.48, 0.48, 0.48, 0, 0.84, 0, skinMat, true, false);
  part(upperBody, 0.46, 0.16, 0.14, 0, 0.7, 0.2, sMat(0x3a2a1d, 0.85, 0.04), false, false); // beard
  part(upperBody, 0.42, 0.11, 0.08, 0, 0.88, 0.24, sMat(0x090b0f, 0.15, 0.85), false, false); // sunglasses
  part(upperBody, 0.52, 0.18, 0.54, 0, 1.09, 0, capMat, true, false);
  part(upperBody, 0.48, 0.06, 0.28, 0, 1.02, 0.34, capMat, false, false); // cap brim
  // Left stabilizing arm
  part(upperBody, 0.22, 0.56, 0.22, -0.44, 0.24, 0.14, oliveMat, true, false);
  // Right arm + Auto-9 SMG w/ reflex sight & extended mag
  const pistolPivot = new THREE.Group();
  pistolPivot.position.set(0.32, 0.34, 0.26);
  upperBody.add(pistolPivot);
  part(pistolPivot, 0.22, 0.24, 0.46, 0.08, 0.0, 0.0, oliveMat, false, false);
  part(pistolPivot, 0.11, 0.17, 0.52, -0.02, 0.04, 0.36, gunMat, true, false); // receiver
  part(pistolPivot, 0.08, 0.08, 0.16, -0.02, 0.17, 0.34, gunMat, false, false); // reflex sight
  part(pistolPivot, 0.05, 0.05, 0.04, -0.02, 0.17, 0.43, redOptic, false, false); // sight lens
  const extMag = part(pistolPivot, 0.07, 0.36, 0.1, -0.02, -0.18, 0.42, gunMat, false, false); // extended straight mag
  extMag.rotation.x = 0.12;
  const smgBrl = new THREE.Mesh(sCyl(0.03, 0.032, 0.26, 6), gunMat);
  smgBrl.rotation.x = Math.PI / 2;
  smgBrl.position.set(-0.02, 0.05, 0.72);
  pistolPivot.add(smgBrl);
  const muzzlePoint = new THREE.Object3D();
  muzzlePoint.position.set(-0.02, 0.05, 0.88);
  pistolPivot.add(muzzlePoint);
  const muzzleFlash = new THREE.Mesh(
    new THREE.ConeGeometry(0.14, 0.42, 6),
    new THREE.MeshBasicMaterial({ color: lvl >= 5 ? 0xf97316 : 0xfde047, transparent: true, opacity: 0 })
  );
  muzzleFlash.rotation.x = Math.PI / 2;
  muzzleFlash.position.copy(muzzlePoint.position);
  pistolPivot.add(muzzleFlash);

  applyTowerCelOutlines(rootPivot, upperBody);
  return { rootPivot, upperBody, bossPivot, pistolPivot, muzzlePoint, muzzleFlash, garageShutter, lampGlowMat };
}

export interface ContractorRig {
  rootPivot: THREE.Group;
  upperBody: THREE.Group;
  pistolPivot: THREE.Group;
  muzzlePoint: THREE.Object3D;
  muzzleFlash: THREE.Mesh;
  coreMat: THREE.MeshStandardMaterial;
  laserMastery: boolean;
  /** Sliding steel door of the side holding cell; engine eases cellDoor.position.z between 0 (shut) and 0.62 (open). */
  cellDoor: THREE.Group;
}

/**
 * CONTRACTOR (Intermediate · Spawner + Machine Pistol / Lv. 5 Machine Laser Pistol):
 * Heavy navy exosuit warden with glowing cyan chest triangle, visor cap, bulky left gauntlet,
 * armored backpack, and a sidearm that upgrades to a glowing cyan-blue Machine Laser Pistol at Lv. 5.
 */
export function createContractorModel(tier = 0, laserMastery = false): ContractorRig {
  const rootPivot = new THREE.Group();
  const upperBody = new THREE.Group();
  rootPivot.add(upperBody);

  const armorMat = sMat(0x263452, 0.42, 0.56);
  const darkMat = sMat(0x162033, 0.5, 0.48);
  const skinMat = sMat(0xe6d4bc, 0.72, 0.04);
  const yellowMat = sMat(0xfacc15, 0.4, 0.12);
  const coreMat = new THREE.MeshStandardMaterial({
    color: laserMastery ? 0x38bdf8 : 0xbae6fd,
    emissive: laserMastery ? 0x0284c7 : 0x38bdf8,
    emissiveIntensity: laserMastery ? 2.6 : 1.7 + tier * 0.14,
    roughness: 0.16,
  });

  // Heavy boots & exo-legs
  for (const lx of [-0.34, 0.34]) {
    const leg = addShadow(new THREE.Mesh(sBox(0.46, 0.96, 0.52), armorMat));
    leg.position.set(lx, 0.48, 0);
    rootPivot.add(leg);
    part(rootPivot, 0.5, 0.22, 0.6, lx, 0.11, 0.04, darkMat);
    const knee = addShadow(new THREE.Mesh(sBox(0.5, 0.24, 0.16), darkMat));
    knee.position.set(lx, 0.42, 0.26);
    rootPivot.add(knee);
    if (tier >= 4 || laserMastery) {
      part(rootPivot, 0.32, 0.07, 0.06, lx, 0.42, 0.36, coreMat, false, true);
    }
  }
  // Tactical belt & hip pouches
  part(rootPivot, 1.18, 0.18, 0.72, 0, 0.98, 0, darkMat);
  part(rootPivot, 0.24, 0.14, 0.12, 0, 0.98, 0.38, yellowMat, false, true);
  if (tier >= 1) {
    part(rootPivot, 0.18, 0.24, 0.28, -0.62, 0.96, 0.08, darkMat, true, true);
    part(rootPivot, 0.18, 0.24, 0.28, 0.62, 0.96, 0.08, darkMat, true, true);
  }

  // Heavy chest rig + collar + glowing triangular reactor core
  const torso = addShadow(new THREE.Mesh(sBox(1.12, 1.1, 0.68), armorMat));
  torso.position.set(0, 1.5, 0);
  upperBody.add(torso);
  part(upperBody, 1.18, 0.14, 0.72, 0, 2.02, 0, darkMat);
  part(upperBody, 0.88, 0.56, 0.12, 0, 1.5, 0.32, darkMat, true, true);
  const core = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.24, 3), coreMat);
  core.rotation.x = Math.PI / 2;
  core.rotation.z = Math.PI;
  core.position.set(0, 1.48, 0.39);
  upperBody.add(core);
  if (tier >= 3 || laserMastery) {
    for (const sx of [-0.74, 0.74]) {
      part(upperBody, 0.5, 0.3, 0.64, sx, 1.94, 0.02, laserMastery ? yellowMat : darkMat, true, true);
      part(upperBody, 0.38, 0.08, 0.42, sx, 2.11, 0.02, coreMat, false, true);
    }
  }

  // Armored backpack with warning bar, radio mast & top handle
  const pack = addShadow(new THREE.Mesh(sBox(0.84, 1.06, 0.52), darkMat));
  pack.position.set(0, 1.54, -0.52);
  upperBody.add(pack);
  const handle = addShadow(new THREE.Mesh(sBox(0.62, 0.1, 0.14), armorMat));
  handle.position.set(0, 2.18, -0.5);
  upperBody.add(handle);
  const stripe = new THREE.Mesh(sBox(0.64, 0.08, 0.08), yellowMat);
  stripe.position.set(0, 1.18, -0.78);
  upperBody.add(stripe);
  const backBar = new THREE.Mesh(sBox(0.36, 0.1, 0.08), coreMat);
  backBar.position.set(0, 1.66, -0.78);
  upperBody.add(backBar);
  if (tier >= 3 || laserMastery) {
    const mast = addShadow(new THREE.Mesh(sCyl(0.03, 0.035, 0.85, 6), darkMat));
    mast.position.set(-0.32, 2.48, -0.62);
    markDetail(mast);
    upperBody.add(mast);
    const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.065, 6, 6), coreMat);
    beacon.position.set(-0.32, 2.92, -0.62);
    markDetail(beacon);
    upperBody.add(beacon);
  }

  // Head + clean face + visor glasses + warden cap
  const head = addShadow(new THREE.Mesh(sCyl(0.31, 0.33, 0.52, 10), skinMat));
  head.position.set(0, 2.34, 0);
  upperBody.add(head);
  const glasses = new THREE.Mesh(sBox(0.5, 0.13, 0.08), laserMastery ? coreMat : darkMat);
  glasses.position.set(0, 2.38, 0.3);
  upperBody.add(glasses);
  part(upperBody, 0.22, 0.04, 0.05, 0, 2.21, 0.32, sMat(0x5b3d2c, 0.8, 0.05), false, true);
  const cap = addShadow(new THREE.Mesh(sBox(0.66, 0.18, 0.72), darkMat));
  cap.position.set(0, 2.52, 0.12);
  upperBody.add(cap);
  const brim = addShadow(new THREE.Mesh(sBox(0.64, 0.08, 0.36), armorMat));
  brim.position.set(0, 2.44, 0.44);
  upperBody.add(brim);
  part(upperBody, 0.18, 0.08, 0.06, 0, 2.55, 0.48, yellowMat, false, true); // cap badge

  // Bulky left riot gauntlet + forearm buckler shield at T2+
  const leftArm = addShadow(new THREE.Mesh(sBox(0.48, 0.88, 0.52), armorMat));
  leftArm.position.set(-0.78, 1.48, 0.16);
  leftArm.rotation.x = -0.35;
  upperBody.add(leftArm);
  if (tier >= 2 || laserMastery) {
    part(upperBody, 0.12, 0.56, 0.44, -1.04, 1.38, 0.26, darkMat, true, true);
    part(upperBody, 0.14, 0.34, 0.08, -1.06, 1.4, 0.44, coreMat, false, true);
  }

  // Right arm + Machine Pistol / Lv. 5 Machine Laser Pistol
  const pistolPivot = new THREE.Group();
  pistolPivot.position.set(0.76, 1.64, 0.2);
  upperBody.add(pistolPivot);
  const rightArm = addShadow(new THREE.Mesh(sBox(0.44, 0.44, 0.82), armorMat));
  rightArm.position.set(0, 0, 0.26);
  pistolPivot.add(rightArm);

  const receiver = addShadow(
    new THREE.Mesh(sBox(0.22, 0.32, laserMastery ? 0.96 : 0.68), darkMat)
  );
  receiver.position.set(0, 0.12, laserMastery ? 0.82 : 0.68);
  pistolPivot.add(receiver);
  // Top sight rail
  part(pistolPivot, 0.1, 0.08, 0.32, 0, 0.3, 0.72, armorMat, false, true);

  if (laserMastery) {
    // Sleek glowing cyan Machine Laser Pistol rails & emitter core (Lv. 5)
    const rail = new THREE.Mesh(sBox(0.28, 0.12, 0.94), coreMat);
    rail.position.set(0, 0.24, 0.92);
    pistolPivot.add(rail);
    const barrelTip = new THREE.Mesh(sCyl(0.09, 0.11, 0.36, 8), coreMat);
    barrelTip.rotation.x = Math.PI / 2;
    barrelTip.position.set(0, 0.12, 1.38);
    pistolPivot.add(barrelTip);
    const ring = new THREE.Mesh(sTorus(0.16, 0.032, 6, 12), coreMat);
    ring.position.set(0, 0.12, 1.24);
    pistolPivot.add(ring);
  } else {
    const mag = addShadow(new THREE.Mesh(sBox(0.14, 0.32, 0.16), armorMat));
    mag.position.set(0, -0.1, 0.68);
    pistolPivot.add(mag);
    part(pistolPivot, 0.08, 0.08, 0.18, 0, 0.14, 1.04, armorMat, false, true);
    // Auto-9 realism: vented barrel shroud, compensator slots, extended magazine, serrated slide, gold hardware
    const venting = sMat(0x07090c, 0.9, 0.1);
    const brassHw = sMat(0xc79a3a, 0.3, 0.85);
    for (let vi = 0; vi < 5; vi++) for (const sx of [-1, 1]) {
      part(pistolPivot, 0.02, 0.1, 0.05, sx * 0.115, 0.14, 0.9 + vi * 0.07, venting, false, true);
    }
    part(pistolPivot, 0.16, 0.2, 0.2, 0, 0.14, 1.02, darkMat); // shroud sleeve
    part(pistolPivot, 0.19, 0.22, 0.1, 0, 0.14, 1.14, armorMat); // compensator block
    for (const sx of [-1, 1]) part(pistolPivot, 0.02, 0.12, 0.03, sx * 0.095, 0.14, 1.14, venting, false, true);
    part(pistolPivot, 0.12, 0.26, 0.14, 0, -0.34, 0.68, darkMat, false, true).rotation.x = 0.08; // extended mag stack
    part(pistolPivot, 0.14, 0.04, 0.16, 0, -0.48, 0.68, brassHw, false, true); // mag base plate (brass)
    for (let si = 0; si < 4; si++) part(pistolPivot, 0.24, 0.3, 0.015, 0, 0.12, 0.42 + si * 0.03, venting, false, true); // rear slide serrations
    part(pistolPivot, 0.04, 0.05, 0.05, 0, 0.36, 1.1, brassHw, false, true); // front sight
    part(pistolPivot, 0.1, 0.18, 0.1, 0, -0.14, 0.46, darkMat, false, true).rotation.x = -0.22; // grip
  }
  // Street-enforcer gear: bandana, brass chain & jacket lapels over the vest
  {
    const bandana = sMat(0x7f1d1d, 0.85, 0.05);
    const gold = sMat(0xc79a3a, 0.3, 0.85);
    part(upperBody, 0.52, 0.16, 0.12, 0, 2.2, 0.31, bandana, false, true);
    part(upperBody, 0.5, 0.04, 0.04, 0, 2.02, 0.4, gold, false, true);
    part(upperBody, 0.08, 0.2, 0.04, 0, 1.9, 0.4, gold, false, true);
    for (const sx of [-1, 1]) part(upperBody, 0.2, 0.7, 0.1, sx * 0.4, 1.7, 0.36, sMat(0x1b1410, 0.8, 0.1), false, true).rotation.z = sx * 0.08;
  }

  const muzzlePoint = new THREE.Object3D();
  muzzlePoint.position.set(0, 0.14, laserMastery ? 1.56 : 1.06);
  pistolPivot.add(muzzlePoint);
  const muzzleFlash = makeMuzzleFlash(laserMastery ? 0x38bdf8 : 0xfbbf24, laserMastery ? 0.72 : 0.45);
  muzzlePoint.add(muzzleFlash);

  // Side holding cell attached to the safehouse pad: barred iron box with a sliding steel door that opens to release rushers
  const cell = new THREE.Group();
  cell.position.set(-1.9, 0, 0.1);
  rootPivot.add(cell);
  const iron = sMat(0x2a2d31, 0.6, 0.6);
  const rust = sMat(0x4a3b32, 0.8, 0.3);
  part(cell, 1.5, 0.1, 1.3, 0, 0.05, 0, rust); // concrete slab
  part(cell, 1.5, 0.12, 1.3, 0, 1.64, 0, iron); // roof
  for (const cx of [-0.7, 0.7]) for (const cz of [-0.6, 0.6]) part(cell, 0.1, 1.6, 0.1, cx, 0.85, cz, iron); // corner posts
  for (let bi = 0; bi < 6; bi++) {
    const bx = -0.55 + bi * 0.22;
    part(cell, 0.045, 1.5, 0.045, bx, 0.85, -0.6, iron, false, true); // rear bars
    part(cell, 0.045, 1.5, 0.045, bx, 0.85, 0.6, iron, false, true); // front bars
  }
  for (let bi = 0; bi < 5; bi++) part(cell, 0.045, 1.5, 0.045, -0.7, 0.85, -0.45 + bi * 0.225, iron, false, true); // far side bars
  part(cell, 1.4, 0.06, 0.06, 0, 0.5, 0.6, iron, false, true); // cross rails
  part(cell, 1.4, 0.06, 0.06, 0, 1.1, 0.6, iron, false, true);
  const cellDoor = new THREE.Group();
  cellDoor.position.set(0.7, 0, 0);
  cell.add(cellDoor);
  part(cellDoor, 0.06, 1.46, 1.0, 0, 0.84, 0, iron); // steel door slab (faces the pad)
  part(cellDoor, 0.08, 0.16, 0.16, -0.05, 0.9, 0.3, sMat(0xc79a3a, 0.3, 0.85), false, true); // brass handle
  part(cell, 0.5, 0.3, 0.06, 0, 1.4, 0.64, sMat(0xfacc15, 0.5, 0.2), false, true); // warning sign

  applyTowerCelOutlines(rootPivot, upperBody);
  return { rootPivot, upperBody, pistolPivot, muzzlePoint, muzzleFlash, coreMat, laserMastery, cellDoor };
}

export interface SonicSoldierRig {
  rootPivot: THREE.Group;
  upperBody: THREE.Group;
  cannonPivot: THREE.Group;
  muzzlePoint: THREE.Object3D;
  muzzleFlash: THREE.Mesh;
  ringMat: THREE.MeshStandardMaterial;
  emitterRing: THREE.Mesh;
}

/**
 * SONIC SOLDIER (Advanced · Piercing Slowing Soundwaves + Overcharged Sonic Boom):
 * Tactical acoustic specialist wielding a wide-bore soundwave emitter cannon with glowing
 * golden-cyan resonator rings that brighten as Overcharge fills.
 */
export function createSonicSoldierModel(tier = 0): SonicSoldierRig {
  const rootPivot = new THREE.Group();
  const upperBody = new THREE.Group();
  rootPivot.add(upperBody);

  const suitMat = sMat(0x1e2430, 0.44, 0.52);
  const darkMat = sMat(0x111827, 0.5, 0.5);
  const trimMat = sMat(0xc2983f, 0.36, 0.6);
  const ringMat = new THREE.MeshStandardMaterial({
    color: 0xfde047,
    emissive: 0x38bdf8,
    emissiveIntensity: 1.5 + tier * 0.18,
    roughness: 0.18,
  });

  // Boots, shin dampeners & legs
  for (const lx of [-0.3, 0.3]) {
    const leg = addShadow(new THREE.Mesh(sBox(0.4, 0.92, 0.44), suitMat));
    leg.position.set(lx, 0.46, 0);
    rootPivot.add(leg);
    part(rootPivot, 0.44, 0.22, 0.52, lx, 0.11, 0.04, darkMat);
    part(rootPivot, 0.42, 0.09, 0.08, lx, 0.5, 0.25, trimMat, false, true);
  }
  // Waist belt + glowing equalizer bar
  part(rootPivot, 1.04, 0.16, 0.64, 0, 0.94, 0, darkMat);
  if (tier >= 1) {
    part(rootPivot, 0.54, 0.08, 0.06, 0, 0.94, 0.34, ringMat, false, true);
  }

  // Torso + acoustic harness + brass pauldrons
  const torso = addShadow(new THREE.Mesh(sBox(0.98, 1.04, 0.58), suitMat));
  torso.position.set(0, 1.44, 0);
  upperBody.add(torso);
  const chestPlate = addShadow(new THREE.Mesh(sBox(0.74, 0.56, 0.16), trimMat));
  chestPlate.position.set(0, 1.56, 0.28);
  upperBody.add(chestPlate);
  // Chest speaker grille slits (low detail)
  for (const gy of [1.44, 1.56, 1.68]) {
    part(upperBody, 0.54, 0.05, 0.04, 0, gy, 0.37, darkMat, false, true);
  }
  // Left arm & armored pauldrons
  part(upperBody, 0.38, 0.78, 0.4, -0.68, 1.38, 0.1, suitMat);
  part(upperBody, 0.42, 0.2, 0.44, -0.68, 1.04, 0.12, darkMat);
  for (const sx of [-0.66, 0.66]) {
    part(upperBody, 0.48, 0.24, 0.54, sx, 1.84, 0, trimMat, true, true);
  }

  // Backpack acoustic battery + resonator cells
  const pack = addShadow(new THREE.Mesh(sBox(0.68, 0.88, 0.42), suitMat));
  pack.position.set(0, 1.5, -0.44);
  upperBody.add(pack);
  part(upperBody, 0.74, 0.1, 0.46, 0, 1.9, -0.44, trimMat, false, true);
  for (const rx of [-0.2, 0.2]) {
    const cell = new THREE.Mesh(sCyl(0.11, 0.11, 0.68, 8), ringMat);
    cell.position.set(rx, 1.72, -0.56);
    upperBody.add(cell);
  }
  if (tier >= 3) {
    const ant = addShadow(new THREE.Mesh(sCyl(0.025, 0.03, 0.95, 6), darkMat));
    ant.position.set(0, 2.38, -0.52);
    markDetail(ant);
    upperBody.add(ant);
    const tip = new THREE.Mesh(new THREE.SphereGeometry(0.07, 6, 6), ringMat);
    tip.position.set(0, 2.86, -0.52);
    markDetail(tip);
    upperBody.add(tip);
  }

  // Rounded acoustic helmet + glowing visor + heavy ear-defenders + crest
  const head = addShadow(new THREE.Mesh(sCyl(0.32, 0.34, 0.52, 10), suitMat));
  head.position.set(0, 2.28, 0);
  upperBody.add(head);
  const visor = new THREE.Mesh(sBox(0.54, 0.18, 0.14), ringMat);
  visor.position.set(0, 2.3, 0.29);
  upperBody.add(visor);
  part(upperBody, 0.14, 0.1, 0.62, 0, 2.58, 0, trimMat, false, true); // top ridge
  const earL = addShadow(new THREE.Mesh(sCyl(0.18, 0.18, 0.16, 10), trimMat));
  earL.rotation.z = Math.PI / 2;
  earL.position.set(-0.36, 2.28, 0);
  upperBody.add(earL);
  const earR = earL.clone();
  earR.position.x = 0.36;
  upperBody.add(earR);

  // Wide-bore Soundwave Emitter Cannon
  const cannonPivot = new THREE.Group();
  cannonPivot.position.set(0.56, 1.52, 0.12);
  upperBody.add(cannonPivot);

  const body = addShadow(new THREE.Mesh(sBox(0.46, 0.52, 1.35), suitMat));
  body.position.set(0, 0, 0.58);
  cannonPivot.add(body);
  // Cooling side ribs (low detail)
  for (const cz of [0.35, 0.65, 0.95]) {
    part(cannonPivot, 0.54, 0.14, 0.08, 0, 0, cz, trimMat, false, true);
  }
  const dish = addShadow(new THREE.Mesh(sCyl(tier >= 3 ? 0.48 : 0.42, 0.24, 0.42, 12), trimMat));
  dish.rotation.x = Math.PI / 2;
  dish.position.set(0, 0, 1.38);
  cannonPivot.add(dish);
  const emitterRing = new THREE.Mesh(sTorus(tier >= 3 ? 0.4 : 0.34, 0.06, 6, 14), ringMat);
  emitterRing.position.set(0, 0, 1.56);
  cannonPivot.add(emitterRing);
  if (tier >= 2) {
    const scope = addShadow(new THREE.Mesh(sBox(0.16, 0.18, 0.56), trimMat));
    scope.position.set(0, 0.36, 0.56);
    cannonPivot.add(scope);
  }
  if (tier >= 4) {
    for (const sx of [-0.36, 0.36]) {
      part(cannonPivot, 0.18, 0.34, 0.68, sx, 0, 0.85, darkMat, true, true);
      part(cannonPivot, 0.2, 0.08, 0.5, sx, 0.14, 0.85, ringMat, false, true);
    }
  }
  if (tier >= 5) {
    // Unmistakable T5 outer concentric sonic halo & shoulder speaker horns
    const outerHalo = new THREE.Mesh(sTorus(0.56, 0.045, 6, 16), ringMat);
    outerHalo.position.set(0, 0, 1.6);
    cannonPivot.add(outerHalo);
    for (const sx of [-0.66, 0.66]) {
      const horn = addShadow(new THREE.Mesh(sCyl(0.16, 0.08, 0.24, 8), ringMat));
      horn.rotation.x = Math.PI / 2;
      horn.position.set(sx, 2.04, 0.16);
      upperBody.add(horn);
    }
  }

  const muzzlePoint = new THREE.Object3D();
  muzzlePoint.position.set(0, 0, 1.66);
  cannonPivot.add(muzzlePoint);
  const muzzleFlash = makeMuzzleFlash(0x38bdf8, 0.85);
  muzzlePoint.add(muzzleFlash);

  applyTowerCelOutlines(rootPivot, upperBody);
  return { rootPivot, upperBody, cannonPivot, muzzlePoint, muzzleFlash, ringMat, emitterRing };
}

export interface FirstRespondersRig {
  rootPivot: THREE.Group;
  beaconRed: THREE.Mesh;
  beaconBlue: THREE.Mesh;
  radar: THREE.Group;
}

/**
 * Amphibious floating emergency response command station (floats on water & land, sits on cliffs).
 */
export function createFirstRespondersModel(topTier = 0, bottomTier = 0): FirstRespondersRig {
  const rootPivot = new THREE.Group();
  const isMedic = bottomTier > 0;
  const maxTier = Math.max(topTier, bottomTier);
  const hullMat = sMat(0xf1f5f9, 0.48, 0.14);
  const trimMat = sMat(isMedic ? 0x0d9488 : 0x1d4ed8, 0.36, 0.42);
  const darkMat = sMat(0x0f172a, 0.52, 0.55);
  const floatMat = sMat(0xf59e0b, 0.56, 0.14);
  const glassMat = sMat(0x7dd3fc, 0.18, 0.25, 0x0284c7, 0.45);
  const crossColor = isMedic ? 0x14b8a6 : 0xef4444;
  const crossMat = sMat(crossColor, 0.36, 0.2, crossColor, 0.4);

  // Buoyant amphibious pontoon deck + outer bumper ring + 4 rubber fenders
  const deck = addShadow(new THREE.Mesh(sCyl(1.42, 1.54, 0.34, 16), hullMat));
  deck.position.y = 0.17;
  rootPivot.add(deck);
  const rim = new THREE.Mesh(sTorus(1.48, 0.12, 8, 20), isMedic ? trimMat : floatMat);
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 0.16;
  rootPivot.add(rim);
  for (let i = 0; i < 4; i++) {
    const ang = (i * Math.PI) / 2 + Math.PI / 4;
    const f = part(rootPivot, 0.28, 0.2, 0.18, Math.cos(ang) * 1.48, 0.2, Math.sin(ang) * 1.48, darkMat, false, true);
    f.rotation.y = -ang + Math.PI / 2;
  }

  // Emergency Station Cabin with sloped parapet roof & recessed garage door
  part(rootPivot, 1.78, 1.18, 1.48, 0, 0.91, -0.18, hullMat);
  part(rootPivot, 1.84, 0.22, 1.54, 0, 0.98, -0.18, trimMat);
  // Roof slab + raised equipment penthouse
  part(rootPivot, 1.94, 0.16, 1.66, 0, 1.56, -0.18, darkMat);
  part(rootPivot, 1.32, 0.18, 1.1, 0, 1.72, -0.26, hullMat, true, true);

  // Front Rescue Garage Door with horizontal roll-up slats & awning
  part(rootPivot, 1.08, 0.86, 0.1, 0, 0.77, 0.56, darkMat);
  for (let i = 0; i < 3; i++) {
    part(rootPivot, 0.94, 0.08, 0.06, 0, 0.52 + i * 0.24, 0.62, sMat(0x94a3b8, 0.4, 0.6), false, true);
  }
  part(rootPivot, 1.34, 0.1, 0.34, 0, 1.24, 0.68, trimMat);

  // Side observation windows with glass glow
  for (const sx of [-0.91, 0.91]) {
    part(rootPivot, 0.06, 0.42, 0.72, sx, 1.16, -0.18, darkMat, false);
    part(rootPivot, 0.05, 0.28, 0.56, sx + (sx > 0 ? 0.02 : -0.02), 1.16, -0.18, glassMat, false, true);
  }

  // Emergency Cross Signage on front apron & cabin eyebrow
  part(rootPivot, 0.44, 0.14, 0.06, 0, 1.4, 0.58, crossMat, false);
  part(rootPivot, 0.14, 0.4, 0.06, 0, 1.4, 0.58, crossMat, false);

  // Lifesaver ring buoy on right hull side
  const buoy = markDetail(new THREE.Mesh(sTorus(0.18, 0.05, 6, 12), floatMat));
  buoy.rotation.y = Math.PI / 2;
  buoy.position.set(0.95, 0.72, 0.32);
  rootPivot.add(buoy);

  // Lightbar frame + flashing red & blue emergency beacons (dedicated materials for flashing!)
  part(rootPivot, 1.28, 0.08, 0.32, 0, 1.82, 0.16, darkMat, false);
  const beaconRed = new THREE.Mesh(
    sBox(0.46, 0.2, 0.24),
    new THREE.MeshBasicMaterial({ color: 0xef4444 })
  );
  beaconRed.position.set(-0.36, 1.92, 0.16);
  rootPivot.add(beaconRed);
  const beaconBlue = new THREE.Mesh(
    sBox(0.46, 0.2, 0.24),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
  );
  beaconBlue.position.set(0.36, 1.92, 0.16);
  rootPivot.add(beaconBlue);

  // Rotating dispatch radar mast
  const radar = new THREE.Group();
  radar.position.set(0, 1.78, -0.58);
  const pole = addShadow(new THREE.Mesh(sCyl(0.05, 0.06, 0.78, 6), darkMat));
  pole.position.y = 0.39;
  const bar = new THREE.Mesh(sBox(0.82, 0.14, 0.1), trimMat);
  bar.position.y = 0.8;
  radar.add(pole, bar);
  rootPivot.add(radar);

  // Upgrade tiers: unmistakable station expansion
  if (maxTier >= 2) {
    part(rootPivot, 0.42, 0.82, 0.92, -1.04, 0.74, -0.25, hullMat);
    part(rootPivot, 0.46, 0.14, 0.98, -1.04, 1.18, -0.25, trimMat);
    part(rootPivot, 0.42, 0.82, 0.92, 1.04, 0.74, -0.25, hullMat);
    part(rootPivot, 0.46, 0.14, 0.98, 1.04, 1.18, -0.25, trimMat);
  }
  if (maxTier >= 3) {
    part(rootPivot, 0.62, 0.05, 0.16, 0, 0.37, 0.98, crossMat, false);
    part(rootPivot, 0.16, 0.05, 0.62, 0, 0.37, 0.98, crossMat, false);
  }
  if (maxTier >= 5) {
    part(rootPivot, 1.25, 0.28, 0.95, 0, 2.1, -0.22, darkMat);
    part(rootPivot, 1.1, 0.1, 0.22, 0, 2.14, 0.28, sMat(isMedic ? 0x2dd4bf : 0x60a5fa, 0.22, 0.4, isMedic ? 0x0d9488 : 0x2563eb, 1.3), false);
  }

  applyTowerCelOutlines(rootPivot);
  return { rootPivot, beaconRed, beaconBlue, radar };
}

export function createMarksmanModel(topTier: number): R6Rig {
  const isNuclear = topTier >= 5;
  const isLaser = topTier >= 3 && !isNuclear;

  const rig = createR6Rig({
    skin: 0xeac29b,
    torso: isNuclear ? 0x1b221a : isLaser ? 0xdbeafe : 0x2e3b34,
    legs: isNuclear ? 0x121712 : isLaser ? 0x1e293b : 0x1f2823,
    helmet: isNuclear ? 0x1f291c : isLaser ? 0x0f172a : 0x2a362e,
    vest: isNuclear ? 0x365314 : isLaser ? 0x0284c7 : 0x4b5563,
    visor: isNuclear ? 0x84cc16 : isLaser ? 0x22d3ee : topTier >= 1 ? 0x34d399 : 0x64748b,
    visorEmissive: isNuclear ? 0x65a30d : isLaser ? 0x06b6d4 : topTier >= 1 ? 0x10b981 : 0x0f172a,
    backpack: isNuclear ? 0x14532d : isLaser ? 0x1e293b : 0x26312a,
    weapon: isNuclear ? 'anti_materiel' : isLaser ? 'anti_materiel' : 'sniper',
    scale: isNuclear ? 1.2 : isLaser ? 1.13 : 1.07,
  });

  // Shoulder mantle / tactical cloak accent
  const mantle = addShadow(
    new THREE.Mesh(
      new THREE.BoxGeometry(1.08, 0.24, 0.56),
      mat(isNuclear ? 0x1a2e05 : isLaser ? 0x0c4a6e : 0x364538, 0.72, 0.2)
    )
  );
  mantle.position.set(0, 0.4, -0.08);
  rig.torsoPivot.add(mantle);

  if (isLaser) {
    // Cyan laser capacitor pack + glowing rail-sniper emitter coils
    const core = new THREE.Mesh(
      new THREE.BoxGeometry(0.42, 0.65, 0.16),
      mat(0x22d3ee, 0.15, 0.2, { emissive: 0x06b6d4, emissiveIntensity: 1.8 })
    );
    core.position.set(0, 0.15, -0.52);
    rig.torsoPivot.add(core);

    for (let i = 0; i < 3; i++) {
      const coil = new THREE.Mesh(
        new THREE.CylinderGeometry(0.14, 0.14, 0.12, 8),
        mat(0x38bdf8, 0.15, 0.2, { emissive: 0x0ea5e9, emissiveIntensity: 1.9 })
      );
      coil.rotation.x = Math.PI / 2;
      coil.position.set(0, 0.08, -0.95 - i * 0.42);
      rig.weaponPivot.add(coil);
    }
    const muzzleColor = 0x22d3ee;
    (rig.muzzleFlash.material as THREE.MeshBasicMaterial).color.setHex(muzzleColor);
  } else if (isNuclear) {
    // Uranium reactor backpack + twin glowing fuel cylinders on rifle
    const reactor = new THREE.Mesh(
      new THREE.CylinderGeometry(0.26, 0.26, 0.82, 10),
      mat(0x84cc16, 0.1, 0.25, { emissive: 0x65a30d, emissiveIntensity: 2.2 })
    );
    reactor.position.set(0, 0.14, -0.54);
    rig.torsoPivot.add(reactor);

    // Hazard yellow-black chest band
    const hazard = new THREE.Mesh(
      new THREE.BoxGeometry(0.92, 0.14, 0.56),
      mat(0xfacc15, 0.45, 0.2)
    );
    hazard.position.set(0, -0.06, 0.02);
    rig.torsoPivot.add(hazard);

    // Twin nuclear fuel rods flanking the massive sniper barrel
    for (const side of [-0.14, 0.14]) {
      const rod = new THREE.Mesh(
        new THREE.CylinderGeometry(0.065, 0.065, 1.35, 8),
        mat(0xa3e635, 0.1, 0.2, { emissive: 0x84cc16, emissiveIntensity: 2.4 })
      );
      rod.rotation.x = Math.PI / 2;
      rod.position.set(side, 0.08, -1.22);
      rig.weaponPivot.add(rod);
    }
    const shroud = addShadow(
      new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.14, 0.4, 8), mat(0x1f2937, 0.35, 0.78))
    );
    shroud.rotation.x = Math.PI / 2;
    shroud.position.set(0, 0.08, -2.02);
    rig.weaponPivot.add(shroud);

    const glowRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.18, 0.035, 8, 16),
      mat(0xbef264, 0.05, 0.1, { emissive: 0x84cc16, emissiveIntensity: 2.6 })
    );
    glowRing.position.set(0, 0.08, -2.18);
    rig.weaponPivot.add(glowRing);

    (rig.muzzleFlash.material as THREE.MeshBasicMaterial).color.setHex(0xa3e635);
  } else {
    // Tactical sniper hood + long range finder bar
    const hood = addShadow(new THREE.Mesh(sBox(0.76, 0.24, 0.78), sMat(0x2f3e34, 0.9, 0.04)));
    hood.position.set(0, 0.52, -0.06);
    rig.headPivot.add(hood);
    // Subtle cyan/emerald chevron badge & cheek rangefinder pod
    part(rig.torsoPivot, 0.26, 0.12, 0.06, -0.22, 0.24, 0.31, sMat(0x10b981, 0.35, 0.25, 0x059669, 0.5), false, true);
    part(rig.headPivot, 0.14, 0.14, 0.28, 0.4, 0.42, 0.18, sMat(0x1e293b, 0.4, 0.65), true, true);
    part(rig.headPivot, 0.08, 0.08, 0.05, 0.4, 0.42, 0.33, sMat(0x34d399, 0.15, 0.2, 0x10b981, 1.5), false, true);
    if (topTier >= 1) {
      const optic = new THREE.Mesh(
        sBox(0.18, 0.12, 0.22),
        sMat(0x34d399, 0.15, 0.3, 0x10b981, 1.5)
      );
      optic.position.set(0, 0.25, -0.45);
      rig.weaponPivot.add(optic);
    }
  }

  applyTowerCelOutlines(rig.rootPivot, rig.torsoPivot);
  return rig;
}

export interface VanguardMechRig extends R6Rig {
  variant: 'default' | 'titan' | 'rail_mech';
  armorGroup: THREE.Group;
  thermalGroup: THREE.Group;
  rocketPodGroup: THREE.Group;
  autocannonGroupL: THREE.Group;
  autocannonGroupR: THREE.Group;
  minigunGroupL: THREE.Group;
  minigunGroupR: THREE.Group;
  minigunSpinL: THREE.Group;
  minigunSpinR: THREE.Group;
  railLaserGroup: THREE.Group;
  tier6CoreGroup: THREE.Group;
  rocketMuzzle: THREE.Object3D;
  railMuzzle: THREE.Object3D;
  muzzleLeft: THREE.Object3D;
  muzzleRight: THREE.Object3D;
  visorMat: THREE.MeshStandardMaterial;
  coreMat: THREE.MeshStandardMaterial;
  recoilL: THREE.Group;
  recoilR: THREE.Group;
  recoilRail: THREE.Group;
  cockpitCanopy?: THREE.Mesh;
  shieldPivot?: THREE.Group;
  podLGroup?: THREE.Group;
  podRGroup?: THREE.Group;
  muzzlePodL?: THREE.Object3D;
  muzzlePodR?: THREE.Object3D;
  kneelHipPivot?: THREE.Group;
  thighL?: THREE.Group;
  thighR?: THREE.Group;
  shinL?: THREE.Group;
  shinR?: THREE.Group;
}

export function createVanguardMechModel(topTier = 0, isTier6 = false, modId: string = 'default'): VanguardMechRig {
  const variant: 'default' | 'titan' | 'rail_mech' =
    modId === 'titan' ? 'titan' : modId === 'rail_mech' ? 'rail_mech' : 'default';
  const rootPivot = new THREE.Group();
  rootPivot.userData.modVariant = variant;

  // Empty placeholder helpers for unused variant hooks so every rig satisfies VanguardMechRig cleanly
  const makeEmpty = () => new THREE.Group();

  // Heavy grounded octagonal pad (shared footprint scale)
  const basePlateMat = sMat(variant === 'rail_mech' ? 0x262930 : variant === 'titan' ? 0x252e38 : 0x36362c, 0.8, 0.32);
  const pad = new THREE.Mesh(sCyl(1.6, 1.72, 0.16, 8), basePlateMat);
  pad.position.y = 0.08;
  pad.receiveShadow = true;
  rootPivot.add(pad);

  const hazardMat = sMat(0xf59e0b, 0.45, 0.25);
  const hazardDark = sMat(0x14171c, 0.55, 0.45);
  const addHazardStrip = (parent: THREE.Object3D, w: number, h: number, d: number, x: number, y: number, z: number, count = 5) => {
    const step = w / count;
    for (let i = 0; i < count; i++) {
      part(parent, step * 0.96, h, d, x - w / 2 + step * (i + 0.5), y, z, i % 2 === 0 ? hazardMat : hazardDark, false, true);
    }
  };

  if (variant === 'titan') {
    // ── TITAN: Slate blue-gray reverse-jointed dreadnought with twin 4-barrel arm miniguns & 2 huge honeycomb shoulder pods ──
    const slateDark = sMat(0x28323d, 0.48, 0.62);
    const slateMid = sMat(0x404f5e, 0.52, 0.48);
    const slateLight = sMat(0x64788c, 0.46, 0.46);
    const metalDark = sMat(0x182028, 0.38, 0.78);
    const silverBarrel = sMat(0xcbd5e1, 0.28, 0.85);
    const orangeGlow = sMat(0xf97316, 0.2, 0.3, 0xea580c, 1.9);
    const visorMat = new THREE.MeshStandardMaterial({
      color: 0xe0f2fe,
      roughness: 0.12,
      metalness: 0.2,
      emissive: 0x38bdf8,
      emissiveIntensity: 2.3,
    });
    const coreMat = new THREE.MeshStandardMaterial({
      color: 0xf0f9ff,
      roughness: 0.1,
      metalness: 0.15,
      emissive: 0x7dd3fc,
      emissiveIntensity: 2.6,
    });

    addHazardStrip(rootPivot, 2.3, 0.04, 0.14, 0, 0.17, 1.0, 7);
    addHazardStrip(rootPivot, 2.3, 0.04, 0.14, 0, 0.17, -1.0, 7);

    const kneelHipPivot = new THREE.Group();
    rootPivot.add(kneelHipPivot);

    // Reverse-jointed heavy legs
    const buildTitanLeg = (side: number) => {
      const leg = new THREE.Group();
      leg.position.set(side * 0.92, 1.56, 0);
      // Outrigger hip cylinder
      const hipDrum = new THREE.Mesh(sCyl(0.28, 0.28, 0.46, 10), metalDark);
      hipDrum.rotation.z = Math.PI / 2;
      hipDrum.position.set(-side * 0.18, 0.02, 0);
      leg.add(hipDrum);
      // Reverse-joint forward thigh
      const thigh = new THREE.Mesh(sBox(0.46, 0.86, 0.62), slateMid);
      thigh.position.set(0, -0.32, 0.22);
      thigh.rotation.x = -0.38;
      leg.add(thigh);
      part(leg, 0.34, 0.42, 0.22, 0, -0.18, 0.56, slateLight); // knee cap plate
      // Swept backward shin strut + glowing orange calf thrusters
      const shin = new THREE.Mesh(sBox(0.5, 1.05, 0.56), slateDark);
      shin.position.set(0, -0.96, -0.06);
      shin.rotation.x = 0.22;
      leg.add(shin);
      part(leg, 0.38, 0.44, 0.12, 0, -0.92, -0.36, metalDark);
      part(leg, 0.12, 0.3, 0.1, -0.09, -0.92, -0.4, orangeGlow, false, true);
      part(leg, 0.12, 0.3, 0.1, 0.09, -0.92, -0.4, orangeGlow, false, true);
      // Heavy splayed armored claw foot grounded at y = 0.16 (top of pad)
      part(leg, 0.64, 0.22, 0.98, 0, -1.3, 0.14, metalDark);
      part(leg, 0.22, 0.16, 0.42, -0.22, -1.34, 0.62, slateLight);
      part(leg, 0.22, 0.16, 0.42, 0.22, -1.34, 0.62, slateLight);
      part(leg, 0.34, 0.16, 0.34, 0, -1.34, -0.44, slateMid);
      return leg;
    };
    const leftLegPivot = buildTitanLeg(-1);
    const rightLegPivot = buildTitanLeg(1);
    kneelHipPivot.add(leftLegPivot, rightLegPivot);

    // Armored pelvis block + twin front intakes
    part(kneelHipPivot, 1.56, 0.48, 1.12, 0, 1.62, 0.06, slateDark);
    part(kneelHipPivot, 0.28, 0.32, 0.22, -0.2, 1.56, 0.62, slateLight);
    part(kneelHipPivot, 0.28, 0.32, 0.22, 0.2, 1.56, 0.62, slateLight);
    part(kneelHipPivot, 1.88, 0.24, 0.72, 0, 1.72, -0.05, metalDark);

    // Rotating upper dreadnought torso with yellow/black hazard waist ring
    const torsoPivot = new THREE.Group();
    torsoPivot.position.set(0, 1.92, 0);
    addHazardStrip(torsoPivot, 1.24, 0.12, 0.88, 0, 0.06, 0.04, 9);
    // Forward-hunched armored wedge fuselage
    part(torsoPivot, 1.58, 1.14, 2.05, 0, 0.78, 0.18, slateMid);
    const snoutSlope = new THREE.Mesh(sBox(1.18, 0.82, 1.35), slateDark);
    snoutSlope.position.set(0, 1.02, 0.56);
    snoutSlope.rotation.x = 0.28;
    torsoPivot.add(snoutSlope);
    // Recessed snout housing + glowing triangular cyan/white core lens
    const headPivot = new THREE.Group();
    headPivot.position.set(0, 0.82, 1.24);
    part(headPivot, 0.78, 0.72, 0.42, 0, 0, 0, slateLight);
    part(headPivot, 0.52, 0.5, 0.18, 0, 0, 0.16, metalDark);
    const triCore = new THREE.Mesh(sCyl(0.2, 0.2, 0.14, 3), coreMat);
    triCore.rotation.x = Math.PI / 2;
    triCore.position.set(0, -0.02, 0.22);
    headPivot.add(triCore);
    // Dorsal roof & chin light autocannons
    const roofGun = new THREE.Mesh(sCyl(0.05, 0.06, 0.82, 8), silverBarrel);
    roofGun.rotation.x = Math.PI / 2;
    roofGun.position.set(0, 0.68, -0.18);
    const chinGun = new THREE.Mesh(sCyl(0.045, 0.055, 0.65, 8), silverBarrel);
    chinGun.rotation.x = Math.PI / 2;
    chinGun.position.set(0, -0.48, -0.12);
    headPivot.add(roofGun, chinGun);
    torsoPivot.add(headPivot);

    // Wide flared side intake cowls & vent louvres
    for (const side of [-1, 1]) {
      const cowl = new THREE.Mesh(sBox(1.12, 0.92, 1.56), slateDark);
      cowl.position.set(side * 1.18, 0.82, 0.06);
      cowl.rotation.y = side * -0.18;
      cowl.rotation.z = side * -0.16;
      torsoPivot.add(cowl);
      // Ribbed top exhaust louvres
      for (let v = 0; v < 4; v++) {
        part(torsoPivot, 0.72, 0.06, 0.16, side * 1.06, 1.24, -0.35 + v * 0.24, metalDark, false, true);
      }
      // Front amber-black side intake grilles
      part(torsoPivot, 0.64, 0.42, 0.18, side * 1.16, 0.72, 0.84, metalDark);
      part(torsoPivot, 0.08, 0.34, 0.22, side * 0.84, 0.72, 0.82, orangeGlow, false, true);
      // Small cyan nav strip on flank
      part(torsoPivot, 0.06, 0.08, 0.32, side * 1.72, 0.94, 0.16, visorMat, false, true);
      // Rear reactor hump
      part(torsoPivot, 0.56, 0.66, 0.68, side * 0.56, 0.94, -0.96, slateLight);
      part(torsoPivot, 0.28, 0.28, 0.1, side * 0.56, 0.76, -1.32, orangeGlow, false, true);
    }

    // Two HUGE tilted honeycomb shoulder missile pods (INDEPENDENT L & R!)
    const buildHoneycombPod = (side: number) => {
      const pod = new THREE.Group();
      pod.position.set(side * 0.96, 1.66, -0.12);
      pod.rotation.z = side * -0.22;
      pod.rotation.y = side * 0.08;
      // Heavy hexagonal armored housing
      const shell = new THREE.Mesh(sCyl(0.56, 0.56, 1.18, 6), slateDark);
      shell.rotation.x = Math.PI / 2;
      shell.position.set(0, 0.14, -0.05);
      pod.add(shell);
      part(pod, 0.92, 0.2, 0.82, 0, 0.62, -0.08, slateLight);
      part(pod, 0.98, 0.2, 0.16, 0, 0.14, 0.5, slateMid);
      // Recessed honeycomb tube array
      const face = new THREE.Mesh(sCyl(0.46, 0.46, 0.08, 6), metalDark);
      face.rotation.x = Math.PI / 2;
      face.position.set(0, 0.14, 0.53);
      pod.add(face);
      const tipMat = sMat(0x0f172a, 0.3, 0.5, 0x38bdf8, 0.45);
      for (let r = -1; r <= 1; r++) {
        const cols = r === 0 ? [-0.24, -0.08, 0.08, 0.24] : [-0.16, 0, 0.16];
        for (const cx of cols) {
          const tube = new THREE.Mesh(sCyl(0.06, 0.06, 0.1, 6), tipMat);
          tube.rotation.x = Math.PI / 2;
          tube.position.set(cx, 0.14 + r * 0.15, 0.56);
          pod.add(tube);
        }
      }
      // Side nav beacon
      part(pod, 0.06, 0.26, 0.1, side * 0.52, 0.16, 0.12, visorMat, false, true);
      const muzzle = new THREE.Object3D();
      muzzle.position.set(0, 0.14, 0.68);
      pod.add(muzzle);
      return { pod, muzzle };
    };
    const leftPod = buildHoneycombPod(-1);
    const rightPod = buildHoneycombPod(1);
    torsoPivot.add(leftPod.pod, rightPod.pod);

    const rocketPodGroup = makeEmpty();
    const rocketMuzzle = rightPod.muzzle;

    // Dual heavy arm weapon assemblies: 4-BARREL MINIGUN per hand + lower arm heavy cannon!
    const buildTitanArm = (side: number) => {
      const arm = new THREE.Group();
      arm.position.set(side * 1.78, 0.66, 0.1);
      // Heavy articulated shoulder piston elbow
      part(arm, 0.46, 0.52, 0.72, 0, 0.02, -0.06, slateLight);
      part(arm, 0.36, 0.64, 0.44, side * 0.18, -0.26, 0.14, metalDark);
      const recoil = new THREE.Group();
      recoil.position.set(side * 0.24, -0.28, 0.42);
      arm.add(recoil);

      // Upper quad-barrel minigun pod (EXACTLY 4 barrels per hand!)
      const mgRoot = new THREE.Group();
      part(mgRoot, 0.48, 0.42, 0.86, 0, 0.06, 0.08, slateDark);
      part(mgRoot, 0.16, 0.24, 0.28, side * 0.28, 0.06, 0.28, orangeGlow, false, true); // ammo feed glow
      const spin = new THREE.Group();
      spin.position.set(0, 0.06, 0.5);
      const quadOffsets: [number, number][] = [
        [-0.095, -0.085],
        [0.095, -0.085],
        [-0.095, 0.085],
        [0.095, 0.085],
      ];
      for (const [bx, by] of quadOffsets) {
        const b = new THREE.Mesh(sCyl(0.044, 0.048, 1.38, 6), silverBarrel);
        b.rotation.x = Math.PI / 2;
        b.position.set(bx, by, 0.58);
        spin.add(b);
      }
      const clamp = new THREE.Mesh(sBox(0.32, 0.28, 0.14), metalDark);
      clamp.position.set(0, 0, 0.92);
      spin.add(clamp);
      mgRoot.add(spin);
      recoil.add(mgRoot);

      // Underslung lower heavy single autocannon barrel
      const lowGun = new THREE.Group();
      part(lowGun, 0.34, 0.26, 0.62, 0, -0.34, 0.14, slateMid);
      const lowBarrel = new THREE.Mesh(sCyl(0.065, 0.075, 1.15, 8), silverBarrel);
      lowBarrel.rotation.x = Math.PI / 2;
      lowBarrel.position.set(0, -0.34, 0.82);
      lowGun.add(lowBarrel);
      recoil.add(lowGun);

      const muzzle = new THREE.Object3D();
      muzzle.position.set(0, 0.06, 1.78);
      recoil.add(muzzle);

      return { arm, recoil, mgRoot, spin, muzzle };
    };
    const armL = buildTitanArm(-1);
    const armR = buildTitanArm(1);
    torsoPivot.add(armL.arm, armR.arm);

    const armorGroup = makeEmpty();
    const thermalGroup = makeEmpty();
    const autocannonGroupL = makeEmpty();
    const autocannonGroupR = makeEmpty();
    const railLaserGroup = makeEmpty();
    const recoilRail = makeEmpty();
    const railMuzzle = new THREE.Object3D();
    const tier6CoreGroup = makeEmpty();
    const coreRing = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.05, 8, 16), coreMat);
    coreRing.position.set(0, 0.82, 1.45);
    tier6CoreGroup.add(coreRing);
    tier6CoreGroup.visible = isTier6;
    torsoPivot.add(tier6CoreGroup);

    const weaponPivot = new THREE.Group();
    weaponPivot.position.set(0, 0.72, 1.6);
    const muzzlePoint = new THREE.Object3D();
    muzzlePoint.position.set(0, 0, 0.5);
    const muzzleFlash = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.45, 0),
      new THREE.MeshBasicMaterial({ color: 0xfde047, transparent: true, opacity: 0.92 })
    );
    muzzleFlash.visible = false;
    weaponPivot.add(muzzlePoint, muzzleFlash);
    torsoPivot.add(weaponPivot);
    kneelHipPivot.add(torsoPivot);

    if (isTier6) {
      visorMat.emissive.setHex(0xf59e0b);
      visorMat.color.setHex(0xfde047);
      coreMat.emissive.setHex(0xf97316);
      coreMat.color.setHex(0xffedd5);
    }

    mergeTowerOutlines(rootPivot);

    return {
      variant,
      rootPivot,
      torsoPivot,
      headPivot,
      leftArmPivot: armL.arm,
      rightArmPivot: armR.arm,
      leftLegPivot,
      rightLegPivot,
      weaponPivot,
      muzzlePoint,
      muzzleFlash,
      weaponKind: 'none',
      armorGroup,
      thermalGroup,
      rocketPodGroup,
      autocannonGroupL,
      autocannonGroupR,
      minigunGroupL: armL.mgRoot,
      minigunGroupR: armR.mgRoot,
      minigunSpinL: armL.spin,
      minigunSpinR: armR.spin,
      railLaserGroup,
      tier6CoreGroup,
      rocketMuzzle,
      railMuzzle,
      muzzleLeft: armL.muzzle,
      muzzleRight: armR.muzzle,
      visorMat,
      coreMat,
      recoilL: armL.recoil,
      recoilR: armR.recoil,
      recoilRail,
      podLGroup: leftPod.pod,
      podRGroup: rightPod.pod,
      muzzlePodL: leftPod.muzzle,
      muzzlePodR: rightPod.muzzle,
      kneelHipPivot,
    };
  }

  if (variant === 'rail_mech') {
    // ── RAIL MECH: Crimson-maroon & gunmetal angular bipedal marksman with elongated heavy railgun & dorsal homing pods ──
    const crimson = sMat(0x7c2029, 0.44, 0.46);
    const crimsonDark = sMat(0x52141b, 0.5, 0.52);
    const gunmetal = sMat(0x4b5563, 0.46, 0.58);
    const silverMetal = sMat(0x9ca3af, 0.35, 0.72);
    const charcoal = sMat(0x1f242c, 0.45, 0.68);
    const greenGlow = new THREE.MeshStandardMaterial({
      color: 0x6ee7b7,
      roughness: 0.14,
      metalness: 0.2,
      emissive: 0x10b981,
      emissiveIntensity: 2.2,
    });
    const coreMat = greenGlow.clone();

    const kneelHipPivot = new THREE.Group();
    rootPivot.add(kneelHipPivot);

    // Sleek reverse-angle marksman legs with tall crimson knee shields & spiked talons
    const buildRailLeg = (side: number) => {
      const leg = new THREE.Group();
      leg.position.set(side * 0.72, 1.88, 0);
      const thigh = new THREE.Group();
      // Heavy angular crimson outer thigh armor
      part(thigh, 0.44, 1.02, 0.78, side * 0.14, -0.32, 0.08, crimson);
      part(thigh, 0.34, 0.88, 0.32, side * 0.14, -0.44, 0.42, charcoal); // cooling vent face
      part(thigh, 0.36, 0.42, 0.22, side * 0.14, -0.78, 0.32, crimsonDark);
      const shin = new THREE.Group();
      shin.position.set(0, -0.92, 0);
      // Exposed silver-gray reverse-angle shin cage
      part(shin, 0.48, 0.84, 0.52, 0, -0.36, -0.1, gunmetal);
      part(shin, 0.12, 0.72, 0.58, side * 0.24, -0.38, -0.06, silverMetal);
      part(shin, 0.12, 0.72, 0.58, -side * 0.24, -0.38, -0.06, silverMetal);
      // Articulated knee piston cylinder
      const knee = new THREE.Mesh(sCyl(0.14, 0.14, 0.54, 8), charcoal);
      knee.rotation.z = Math.PI / 2;
      knee.position.set(0, 0, 0.08);
      shin.add(knee);
      // Spiked dual-prong talon foot grounded on pad
      part(shin, 0.42, 0.22, 0.62, 0, -0.82, 0.04, gunmetal);
      part(shin, 0.13, 0.14, 0.46, -0.12, -0.86, 0.44, silverMetal);
      part(shin, 0.13, 0.14, 0.46, 0.12, -0.86, 0.44, silverMetal);
      part(shin, 0.22, 0.14, 0.22, 0, -0.86, 0.36, crimson);
      part(shin, 0.18, 0.14, 0.36, 0, -0.86, -0.32, crimsonDark);
      leg.add(thigh, shin);
      return { leg, thigh, shin };
    };
    const legL = buildRailLeg(-1);
    const legR = buildRailLeg(1);
    kneelHipPivot.add(legL.leg, legR.leg);

    // Narrow angular waist & groin block
    part(kneelHipPivot, 0.96, 0.38, 0.86, 0, 1.94, 0.02, charcoal);
    part(kneelHipPivot, 0.54, 0.52, 0.58, 0, 1.72, 0.26, crimson);
    part(kneelHipPivot, 0.42, 0.38, 0.26, 0, 1.68, 0.52, gunmetal);

    // Angular crimson upper torso
    const torsoPivot = new THREE.Group();
    torsoPivot.position.set(0, 2.18, 0);
    // Tapered abdomen
    part(torsoPivot, 0.84, 0.52, 0.72, 0, 0.28, 0, gunmetal);
    part(torsoPivot, 0.66, 0.36, 0.18, 0, 0.26, 0.38, charcoal);
    // Sculpted broad crimson chest & gray sternum wedge
    part(torsoPivot, 1.56, 0.86, 1.06, 0, 0.86, 0.02, crimson);
    part(torsoPivot, 0.72, 0.66, 0.36, 0, 0.82, 0.56, silverMetal);
    part(torsoPivot, 0.42, 0.32, 0.24, 0, 0.78, 0.72, gunmetal);
    // Tiny green tactical telemetry LEDs on flanks
    part(torsoPivot, 0.1, 0.05, 0.08, -0.64, 0.88, 0.56, greenGlow, false, true);
    part(torsoPivot, 0.1, 0.05, 0.08, 0.64, 0.88, 0.56, greenGlow, false, true);

    // Sleek armored visor head with glowing green optic slit
    const headPivot = new THREE.Group();
    headPivot.position.set(0, 1.48, 0.08);
    part(headPivot, 0.54, 0.44, 0.62, 0, 0, 0, crimson);
    part(headPivot, 0.22, 0.22, 0.56, 0, 0.22, -0.02, silverMetal); // sensor crest
    part(headPivot, 0.44, 0.2, 0.18, 0, -0.08, 0.26, silverMetal); // chin mask
    const visorMesh = new THREE.Mesh(sBox(0.42, 0.09, 0.08), greenGlow);
    visorMesh.position.set(0, 0.04, 0.31);
    headPivot.add(visorMesh);
    torsoPivot.add(headPivot);

    // Tall swept crimson shoulder pauldrons & dorsal homing missile vents
    const buildRailArm = (side: number) => {
      const arm = new THREE.Group();
      arm.position.set(side * 1.12, 0.96, 0.02);
      // Tall swept vertical crimson shield pauldron
      const pauldron = new THREE.Mesh(sBox(0.56, 1.24, 0.92), crimson);
      pauldron.position.set(side * 0.16, 0.36, -0.06);
      pauldron.rotation.z = side * -0.14;
      arm.add(pauldron);
      part(arm, 0.26, 0.92, 0.64, side * 0.42, 0.38, -0.06, crimsonDark);
      part(arm, 0.32, 0.28, 0.16, side * 0.12, 0.06, 0.4, charcoal);
      // Articulated forearm
      const elbow = new THREE.Mesh(sCyl(0.14, 0.14, 0.28, 8), silverMetal);
      elbow.rotation.z = Math.PI / 2;
      elbow.position.set(side * 0.16, -0.14, 0);
      arm.add(elbow);
      part(arm, 0.34, 0.56, 0.38, side * 0.18, -0.44, 0.08, crimson);
      part(arm, 0.28, 0.42, 0.48, side * 0.18, -0.68, 0.28, crimsonDark);
      part(arm, 0.26, 0.24, 0.28, side * 0.18, -0.72, 0.56, charcoal); // hand grip
      return arm;
    };
    const leftArmPivot = buildRailArm(-1);
    const rightArmPivot = buildRailArm(1);
    torsoPivot.add(leftArmPivot, rightArmPivot);

    // Compact dorsal homing missile pod vents behind pauldrons
    const rocketPodGroup = new THREE.Group();
    rocketPodGroup.position.set(0, 1.22, -0.58);
    for (const side of [-1, 1]) {
      part(rocketPodGroup, 0.52, 0.48, 0.52, side * 0.62, 0.18, 0, crimsonDark);
      for (const ry of [0.1, 0.26]) {
        for (const rx of [-0.12, 0.12]) {
          const tip = new THREE.Mesh(sCyl(0.055, 0.055, 0.12, 6), greenGlow);
          tip.rotation.x = Math.PI / 2;
          tip.position.set(side * 0.62 + rx, ry, 0.26);
          rocketPodGroup.add(tip);
        }
      }
    }
    const rocketMuzzle = new THREE.Object3D();
    rocketMuzzle.position.set(0, 0.22, 0.36);
    rocketPodGroup.add(rocketMuzzle);
    torsoPivot.add(rocketPodGroup);

    // Massive elongated SINGLE heavy railgun rifle mounted on right arm
    const railLaserGroup = new THREE.Group();
    const recoilRail = new THREE.Group();
    recoilRail.position.set(0.18, -0.62, 0.55);
    // Long boxy receiver & vented heat-sink rails
    part(recoilRail, 0.36, 0.46, 1.75, 0, 0.06, 0.38, charcoal);
    part(recoilRail, 0.26, 0.34, 1.28, 0, 0.04, 1.72, charcoal);
    part(recoilRail, 0.34, 0.1, 1.48, 0, 0.24, 1.56, gunmetal); // top cooling fin spine
    part(recoilRail, 0.32, 0.12, 0.96, 0, -0.18, 1.38, gunmetal); // lower rail guard
    // Magnetic accelerator glowing core strip
    const railCore = new THREE.Mesh(sBox(0.08, 0.12, 2.35), coreMat);
    railCore.position.set(0, 0.06, 1.42);
    recoilRail.add(railCore);
    // Bright silver muzzle aperture
    part(recoilRail, 0.2, 0.28, 0.16, 0, 0.06, 2.42, silverMetal);
    // Elevated green-lens marksman optic scope
    part(recoilRail, 0.28, 0.24, 0.68, 0, 0.42, 0.65, gunmetal);
    const scopeLens = new THREE.Mesh(sBox(0.18, 0.14, 0.08), greenGlow);
    scopeLens.position.set(0, 0.42, 1.0);
    recoilRail.add(scopeLens);
    const railMuzzle = new THREE.Object3D();
    railMuzzle.position.set(0, 0.06, 2.55);
    recoilRail.add(railMuzzle);
    railLaserGroup.add(recoilRail);
    rightArmPivot.add(railLaserGroup);

    const recoilL = makeEmpty();
    recoilL.position.set(-0.04, -0.32, 0.42);
    leftArmPivot.add(recoilL);
    const recoilR = makeEmpty();
    recoilR.position.set(0.04, -0.32, 0.42);
    rightArmPivot.add(recoilR);
    const muzzleLeft = new THREE.Object3D();
    muzzleLeft.position.set(0, 0, 1.4);
    recoilL.add(muzzleLeft);
    const muzzleRight = railMuzzle;

    const armorGroup = makeEmpty();
    const thermalGroup = makeEmpty();
    const autocannonGroupL = makeEmpty();
    const autocannonGroupR = makeEmpty();
    const minigunGroupL = makeEmpty();
    const minigunGroupR = makeEmpty();
    const minigunSpinL = makeEmpty();
    const minigunSpinR = makeEmpty();
    const tier6CoreGroup = makeEmpty();
    const coreRing = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.04, 8, 16), coreMat);
    coreRing.position.set(0, 0.84, 0.82);
    tier6CoreGroup.add(coreRing);
    tier6CoreGroup.visible = isTier6;
    torsoPivot.add(tier6CoreGroup);

    const weaponPivot = new THREE.Group();
    weaponPivot.position.set(0, 0.65, 1.5);
    const muzzlePoint = new THREE.Object3D();
    const muzzleFlash = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.42, 0),
      new THREE.MeshBasicMaterial({ color: 0x34d399, transparent: true, opacity: 0.92 })
    );
    muzzleFlash.visible = false;
    weaponPivot.add(muzzlePoint, muzzleFlash);
    torsoPivot.add(weaponPivot);
    kneelHipPivot.add(torsoPivot);

    mergeTowerOutlines(rootPivot);

    return {
      variant,
      rootPivot,
      torsoPivot,
      headPivot,
      leftArmPivot,
      rightArmPivot,
      leftLegPivot: legL.leg,
      rightLegPivot: legR.leg,
      weaponPivot,
      muzzlePoint,
      muzzleFlash,
      weaponKind: 'none',
      armorGroup,
      thermalGroup,
      rocketPodGroup,
      autocannonGroupL,
      autocannonGroupR,
      minigunGroupL,
      minigunGroupR,
      minigunSpinL,
      minigunSpinR,
      railLaserGroup,
      tier6CoreGroup,
      rocketMuzzle,
      railMuzzle,
      muzzleLeft,
      muzzleRight,
      visorMat: greenGlow,
      coreMat,
      recoilL,
      recoilR,
      recoilRail,
      kneelHipPivot,
      thighL: legL.thigh,
      thighR: legR.thigh,
      shinL: legL.shin,
      shinR: legR.shin,
    };
  }

  // ── DEFAULT: VANGUARD — Olive-tan / desert-khaki heavy assault mech with left-arm ballistic riot shield & right-arm bullpup assault cannon ──
  const oliveHull = sMat(0x6e6a50, 0.68, 0.28);
  const khakiArmor = sMat(0x9a9171, 0.64, 0.25);
  const brownPack = sMat(0x5c4f3e, 0.72, 0.22);
  const oliveGreen = sMat(0x535a42, 0.68, 0.26);
  const pouchTan = sMat(0xa6895b, 0.82, 0.12);
  const darkMetal = sMat(0x232629, 0.45, 0.72);
  const steelGray = sMat(0x646b73, 0.38, 0.78);
  const visorMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    roughness: 0.14,
    metalness: 0.3,
    emissive: 0x0ea5e9,
    emissiveIntensity: 1.6,
  });
  const coreMat = new THREE.MeshStandardMaterial({
    color: 0x22d3ee,
    roughness: 0.12,
    metalness: 0.2,
    emissive: 0x06b6d4,
    emissiveIntensity: 1.9,
  });

  addHazardStrip(rootPivot, 2.2, 0.04, 0.14, 0, 0.17, 0.96, 7);
  addHazardStrip(rootPivot, 2.2, 0.04, 0.14, 0, 0.17, -0.96, 7);

  // Sturdy armored piston legs with three-toe wide feet
  const buildVanguardLeg = (side: number) => {
    const leg = new THREE.Group();
    leg.position.set(side * 0.68, 1.6, 0);
    // Piston upper thigh
    part(leg, 0.44, 0.74, 0.52, 0, -0.32, 0.02, darkMetal);
    part(leg, 0.52, 0.52, 0.32, 0, -0.26, 0.22, khakiArmor);
    // Armored shin plate
    part(leg, 0.48, 0.84, 0.56, 0, -0.96, -0.02, oliveHull);
    part(leg, 0.36, 0.56, 0.16, 0, -0.9, 0.28, khakiArmor);
    // Wide armored three-point assault foot grounded on pad
    part(leg, 0.56, 0.24, 0.74, 0, -1.36, 0.08, darkMetal);
    part(leg, 0.18, 0.16, 0.34, -0.2, -1.4, 0.48, khakiArmor);
    part(leg, 0.18, 0.16, 0.34, 0.2, -1.4, 0.48, khakiArmor);
    part(leg, 0.32, 0.16, 0.28, 0, -1.4, -0.36, oliveHull);
    return leg;
  };
  const leftLegPivot = buildVanguardLeg(-1);
  const rightLegPivot = buildVanguardLeg(1);
  rootPivot.add(leftLegPivot, rightLegPivot);

  // Pelvis & rear waist pouch skirt (matching tactical pouches on back)
  part(rootPivot, 1.54, 0.44, 1.06, 0, 1.68, 0, darkMetal);
  for (let p = -1.5; p <= 1.5; p += 1) {
    part(rootPivot, 0.3, 0.38, 0.18, p * 0.34, 1.62, -0.58, pouchTan);
  }
  part(rootPivot, 0.44, 0.42, 0.26, 0, 1.64, 0.56, oliveGreen); // front groin block

  // Chunky armored torso
  const torsoPivot = new THREE.Group();
  torsoPivot.position.set(0, 1.94, 0);
  part(torsoPivot, 1.68, 1.24, 1.26, 0, 0.68, 0, oliveHull);
  part(torsoPivot, 1.38, 0.88, 0.3, 0, 0.72, 0.68, khakiArmor); // chest glacis
  addHazardStrip(torsoPivot, 1.2, 0.12, 0.08, 0, 0.32, 0.85, 6);
  // Heavy backpack cargo/reactor rack
  part(torsoPivot, 1.48, 1.12, 0.68, 0, 0.84, -0.86, brownPack);
  part(torsoPivot, 1.62, 0.28, 0.78, 0, 0.62, -0.84, oliveHull);
  part(torsoPivot, 0.16, 0.76, 0.16, -0.68, 1.38, -0.96, steelGray); // radio antenna tube

  // Compact armored sensor head + visor slit
  const headPivot = new THREE.Group();
  headPivot.position.set(0, 1.02, 0.78);
  part(headPivot, 0.84, 0.36, 0.24, 0, 0, 0.02, oliveGreen);
  const visorMesh = new THREE.Mesh(sBox(0.68, 0.14, 0.08), visorMat);
  visorMesh.position.set(0, 0, 0.14);
  headPivot.add(visorMesh);
  torsoPivot.add(headPivot);

  // Rounded olive-green pauldrons + articulated arms
  const leftArmPivot = new THREE.Group();
  leftArmPivot.position.set(-1.38, 0.94, 0.02);
  part(leftArmPivot, 0.74, 0.56, 0.88, -0.06, 0.22, 0, oliveGreen);
  part(leftArmPivot, 0.42, 0.72, 0.46, -0.1, -0.32, 0.1, khakiArmor);

  // MASSIVE left-arm ballistic riot shield (with top tubular roll-bar handle & hazard stripe edge!)
  const shieldPivot = new THREE.Group();
  shieldPivot.position.set(-0.36, -0.22, 0.46);
  part(shieldPivot, 0.22, 1.98, 1.24, 0, 0, 0.14, oliveHull); // main shield face
  part(shieldPivot, 0.12, 1.64, 0.94, -0.12, 0.02, 0.14, khakiArmor); // outer plate
  part(shieldPivot, 0.26, 0.24, 0.88, 0, 0.36, 0.2, darkMetal); // armored viewport recess
  addHazardStrip(shieldPivot, 0.1, 0.92, 0.08, -0.18, -0.28, 0.68, 4);
  // Top tubular roll-bar grab handle
  const barTop = new THREE.Mesh(sCyl(0.055, 0.055, 1.05, 8), steelGray);
  barTop.rotation.x = Math.PI / 2;
  barTop.position.set(0.04, 1.18, 0.12);
  const barPostF = new THREE.Mesh(sCyl(0.05, 0.05, 0.28, 8), steelGray);
  barPostF.position.set(0.04, 1.06, 0.56);
  const barPostB = new THREE.Mesh(sCyl(0.05, 0.05, 0.28, 8), steelGray);
  barPostB.position.set(0.04, 1.06, -0.32);
  shieldPivot.add(barTop, barPostF, barPostB);
  leftArmPivot.add(shieldPivot);

  const rightArmPivot = new THREE.Group();
  rightArmPivot.position.set(1.38, 0.94, 0.02);
  part(rightArmPivot, 0.74, 0.56, 0.88, 0.06, 0.22, 0, oliveGreen);
  part(rightArmPivot, 0.42, 0.72, 0.46, 0.1, -0.32, 0.1, khakiArmor);

  const recoilL = new THREE.Group();
  recoilL.position.set(-0.04, -0.32, 0.42);
  const recoilR = new THREE.Group();
  recoilR.position.set(0.08, -0.36, 0.42);
  leftArmPivot.add(recoilL);
  rightArmPivot.add(recoilR);

  // Heavy bullpup assault shotgun/cannon on right arm (tan ribbed pump shroud + dark receiver)
  const autocannonGroupL = makeEmpty();
  const autocannonGroupR = new THREE.Group();
  part(autocannonGroupR, 0.34, 0.38, 1.38, 0, -0.02, 0.46, darkMetal);
  part(autocannonGroupR, 0.38, 0.22, 0.76, 0, -0.18, 0.72, pouchTan); // ribbed tan forend shroud
  const mainBarrel = new THREE.Mesh(sCyl(0.085, 0.095, 1.56, 8), steelGray);
  mainBarrel.rotation.x = Math.PI / 2;
  mainBarrel.position.set(0, 0.06, 0.98);
  const subTube = new THREE.Mesh(sCyl(0.065, 0.065, 1.12, 8), darkMetal);
  subTube.rotation.x = Math.PI / 2;
  subTube.position.set(0, -0.16, 0.88);
  autocannonGroupR.add(mainBarrel, subTube);
  recoilR.add(autocannonGroupR);

  // Lvl 4+ Upgraded Heavy Rotary Barrel Attachment on right arm
  const makeMinigun = (): { root: THREE.Group; spin: THREE.Group } => {
    const root = new THREE.Group();
    part(root, 0.48, 0.42, 0.82, 0, 0, 0.12, darkMetal);
    part(root, 0.32, 0.32, 0.4, 0, -0.28, 0.06, pouchTan);
    const spin = new THREE.Group();
    spin.position.set(0, 0, 0.52);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const b = new THREE.Mesh(sCyl(0.034, 0.034, 1.48, 6), steelGray);
      b.rotation.x = Math.PI / 2;
      b.position.set(Math.cos(a) * 0.11, Math.sin(a) * 0.11, 0.62);
      spin.add(b);
    }
    const collar = new THREE.Mesh(sCyl(0.16, 0.16, 0.12, 8), darkMetal);
    collar.rotation.x = Math.PI / 2;
    collar.position.z = 1.18;
    spin.add(collar);
    root.add(spin);
    return { root, spin };
  };
  const miniL = makeEmpty();
  const miniR = makeMinigun();
  const minigunGroupL = miniL;
  const minigunGroupR = miniR.root;
  recoilR.add(minigunGroupR);

  // Lvl 1+: Extra Reactive Armor Blocks
  const armorGroup = new THREE.Group();
  part(armorGroup, 1.48, 0.42, 0.22, 0, 1.18, 0.66, oliveGreen);
  part(armorGroup, 0.24, 0.72, 1.02, -0.96, 0.72, 0.04, khakiArmor);
  part(armorGroup, 0.24, 0.72, 1.02, 0.96, 0.72, 0.04, khakiArmor);
  torsoPivot.add(armorGroup);

  // Lvl 2+: Shoulder sensor crest & optic module
  const thermalGroup = new THREE.Group();
  part(thermalGroup, 0.68, 0.56, 0.72, 0.62, 1.56, -0.44, darkMetal);
  part(thermalGroup, 0.44, 0.14, 0.12, 0.62, 1.62, -0.04, visorMat, false, true);
  torsoPivot.add(thermalGroup);

  // Lvl 3+: Compact right-shoulder sensor/launcher micro-pod
  const rocketPodGroup = new THREE.Group();
  rocketPodGroup.position.set(0.84, 1.48, -0.08);
  part(rocketPodGroup, 0.58, 0.48, 0.68, 0, 0.22, 0, oliveGreen);
  const tubeMat = sMat(0xf59e0b, 0.35, 0.2, 0xd97706, 0.7);
  for (const ry of [0.14, 0.32]) {
    for (const rx of [-0.14, 0.14]) {
      const tip = new THREE.Mesh(sCyl(0.06, 0.06, 0.1, 6), tubeMat);
      tip.rotation.x = Math.PI / 2;
      tip.position.set(rx, ry, 0.35);
      rocketPodGroup.add(tip);
    }
  }
  const rocketMuzzle = new THREE.Object3D();
  rocketMuzzle.position.set(0, 0.24, 0.45);
  rocketPodGroup.add(rocketMuzzle);
  torsoPivot.add(rocketPodGroup);

  // Lvl 5+: Shoulder Heavy Rail-Laser Cannon
  const railLaserGroup = new THREE.Group();
  railLaserGroup.position.set(-0.78, 1.54, -0.1);
  const recoilRail = new THREE.Group();
  part(recoilRail, 0.42, 0.36, 1.24, 0, 0.22, 0.1, darkMetal);
  part(recoilRail, 0.1, 0.1, 2.0, -0.12, 0.22, 1.05, steelGray);
  part(recoilRail, 0.1, 0.1, 2.0, 0.12, 0.22, 1.05, steelGray);
  const railCore = new THREE.Mesh(sBox(0.08, 0.08, 1.85), coreMat);
  railCore.position.set(0, 0.22, 1.0);
  recoilRail.add(railCore);
  const railMuzzle = new THREE.Object3D();
  railMuzzle.position.set(0, 0.22, 2.15);
  recoilRail.add(railMuzzle);
  railLaserGroup.add(recoilRail);
  torsoPivot.add(railLaserGroup);

  // Tier 6 Apex: Overdrive Core
  const tier6CoreGroup = new THREE.Group();
  const coreRing = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.055, 8, 16), coreMat);
  coreRing.position.set(0, 0.62, 0.92);
  const coreOrb = new THREE.Mesh(new THREE.OctahedronGeometry(0.2, 0), visorMat);
  coreOrb.position.set(0, 0.62, 0.92);
  tier6CoreGroup.add(coreRing, coreOrb);
  torsoPivot.add(tier6CoreGroup);

  const muzzleLeft = new THREE.Object3D();
  muzzleLeft.position.set(0, 0, 1.6);
  recoilL.add(muzzleLeft);
  const muzzleRight = new THREE.Object3D();
  muzzleRight.position.set(0, 0.04, 1.88);
  recoilR.add(muzzleRight);

  const weaponPivot = new THREE.Group();
  weaponPivot.position.set(0, 0.65, 1.6);
  const muzzlePoint = new THREE.Object3D();
  muzzlePoint.position.set(0, 0, 0.6);
  const muzzleFlash = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.42, 0),
    new THREE.MeshBasicMaterial({ color: 0xfde047, transparent: true, opacity: 0.92 })
  );
  muzzleFlash.visible = false;
  muzzleFlash.position.copy(muzzlePoint.position);
  weaponPivot.add(muzzlePoint, muzzleFlash);

  torsoPivot.add(leftArmPivot, rightArmPivot, weaponPivot);
  rootPivot.add(torsoPivot);

  armorGroup.visible = isTier6 || topTier >= 1;
  thermalGroup.visible = isTier6 || topTier >= 2;
  rocketPodGroup.visible = isTier6 || topTier >= 3;
  const useMini = isTier6 || topTier >= 4;
  autocannonGroupR.visible = !useMini;
  minigunGroupR.visible = useMini;
  railLaserGroup.visible = isTier6 || topTier >= 5;
  tier6CoreGroup.visible = isTier6;

  if (isTier6) {
    visorMat.color.setHex(0xfde047);
    visorMat.emissive.setHex(0xf59e0b);
    visorMat.emissiveIntensity = 2.4;
    coreMat.color.setHex(0xfb923c);
    coreMat.emissive.setHex(0xea580c);
    coreMat.emissiveIntensity = 2.6;
  } else if (topTier >= 2) {
    visorMat.color.setHex(0xf59e0b);
    visorMat.emissive.setHex(0xd97706);
    visorMat.emissiveIntensity = 2.0;
  }

  mergeTowerOutlines(rootPivot);

  return {
    variant,
    rootPivot,
    torsoPivot,
    headPivot,
    leftArmPivot,
    rightArmPivot,
    leftLegPivot,
    rightLegPivot,
    weaponPivot,
    muzzlePoint,
    muzzleFlash,
    weaponKind: 'none',
    armorGroup,
    thermalGroup,
    rocketPodGroup,
    autocannonGroupL,
    autocannonGroupR,
    minigunGroupL,
    minigunGroupR,
    minigunSpinL: makeEmpty(),
    minigunSpinR: miniR.spin,
    railLaserGroup,
    tier6CoreGroup,
    rocketMuzzle,
    railMuzzle,
    muzzleLeft,
    muzzleRight,
    visorMat,
    coreMat,
    recoilL,
    recoilR,
    recoilRail,
    shieldPivot,
  };
}

export function disposeObject3D(obj: THREE.Object3D) {
  obj.traverse((child) => {
    const mesh = child as THREE.Mesh;
    if (mesh.isMesh) {
      if (mesh.geometry && !mesh.geometry.userData?.shared) {
        mesh.geometry.dispose();
      }
      if (Array.isArray(mesh.material)) {
        mesh.material.forEach((m) => {
          if (!m.userData?.shared) m.dispose();
        });
      } else if (mesh.material && !mesh.material.userData?.shared) {
        mesh.material.dispose();
      }
    }
  });
}

/** Fast, low-cost early-game Scout rifleman tower (Linear 5-level). */
export function createScoutModel(topTier: number): R6Rig {
  const isRecon = topTier >= 2;
  const isElite = topTier >= 4;
  const rig = createR6Rig({
    skin: 0xf1c79a,
    torso: isElite ? 0x334155 : isRecon ? 0x3f4f3c : 0x556b45,
    legs: isElite ? 0x1e293b : 0x2f3a29,
    helmet: isElite ? 0x0f172a : 0x3b4932,
    vest: isElite ? 0x475569 : 0x6b705c,
    visor: isRecon ? 0x38bdf8 : undefined,
    visorEmissive: isRecon ? 0x0284c7 : undefined,
    backpack: 0x3a3f34,
    weapon: isElite ? 'dmr' : 'rifle',
    scale: 0.94,
  });
  applyTierGear(rig, topTier, 0x556b45);
  applyTowerCelOutlines(rig.rootPivot, rig.torsoPivot);
  return rig;
}

/** Late-game Robotics Factory Bay spawner tower (Droid Station). */
export function createDroidStationModel(topTier: number): THREE.Group {
  const root = new THREE.Group();
  const concreteMat = sMat(0x3d444d, 0.88, 0.08);
  const hullMat = sMat(0x1b222d, 0.38, 0.78);
  const trimMat = sMat(0x4b5563, 0.32, 0.86);
  const accentHex = topTier >= 4 ? 0xa855f7 : topTier >= 2 ? 0x22d3ee : 0x38bdf8;
  const glowMat = sMat(accentHex, 0.16, 0.3, accentHex, 2.1);

  // Heavy foundation slab with grounded contact shadow
  part(root, 4.3, 0.28, 4.3, 0, 0.14, 0, concreteMat, true, true);
  // Main armored robotics bay walls & sloped roof
  part(root, 3.6, 1.85, 2.6, 0, 1.18, -0.55, hullMat, true, true);
  part(root, 3.8, 0.28, 2.8, 0, 2.22, -0.55, trimMat, true, false);
  // Recessed dark bay hangar exit door facing forward (+Z)
  part(root, 1.95, 1.48, 0.16, 0, 1.0, 0.76, sMat(0x090c12, 0.6, 0.4), false, false);
  // Illuminated gantry arch framing deployment ramp
  for (const sx of [-1.1, 1.1]) {
    part(root, 0.28, 1.75, 0.42, sx, 1.1, 1.02, trimMat, true, false);
    part(root, 0.1, 1.45, 0.1, sx * 0.9, 1.05, 1.24, glowMat, false, false);
  }
  part(root, 2.55, 0.28, 0.48, 0, 2.02, 1.02, hullMat, true, false);
  part(root, 2.1, 0.1, 0.14, 0, 2.0, 1.28, glowMat, false, false);
  // Charging floor rails leading out of bay
  for (const rx of [-0.62, 0.62]) {
    part(root, 0.14, 0.06, 1.45, rx, 0.3, 1.38, glowMat, false, false);
  }
  // Roof cooling turbines & tier-scaling uplink towers
  for (const tx of [-1.05, 1.05]) {
    const cyl = new THREE.Mesh(sCyl(0.38, 0.42, 0.4, 10), trimMat);
    cyl.position.set(tx, 2.52, -0.55);
    root.add(cyl);
  }
  if (topTier >= 1) {
    part(root, 0.85, 0.72, 0.85, -1.35, 2.66, -1.0, hullMat, true, false);
    part(root, 0.72, 0.16, 0.16, -1.35, 2.75, -0.52, sMat(0xf59e0b, 0.2, 0.3, 0xd97706, 1.8), false, false);
  }
  if (topTier >= 2) {
    const mast = new THREE.Mesh(sCyl(0.08, 0.12, 1.65, 8), trimMat);
    mast.position.set(1.25, 3.15, -1.05);
    root.add(mast);
    const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 8), glowMat);
    beacon.position.set(1.25, 4.02, -1.05);
    root.add(beacon);
  }
  if (topTier >= 3) {
    // Side assembly crane arms
    for (const sx of [-1.92, 1.92]) {
      part(root, 0.38, 2.25, 0.52, sx, 1.32, 0.15, trimMat, true, false);
      part(root, 0.55, 0.2, 0.24, sx * 0.85, 2.25, 0.45, glowMat, false, false);
    }
  }
  if (topTier >= 4) {
    // Destroyer X dorsal reactor dome
    const dome = new THREE.Mesh(new THREE.SphereGeometry(0.72, 12, 10), hullMat);
    dome.position.set(0, 2.7, -0.55);
    root.add(dome);
    const core = new THREE.Mesh(new THREE.TorusGeometry(0.68, 0.08, 8, 18), glowMat);
    core.rotation.x = Math.PI / 2;
    core.position.set(0, 2.65, -0.55);
    root.add(core);
  }
  applyTowerCelOutlines(root);
  return root;
}

/** Supply Line tactical airdrop pad with painted landing cross, signal flares, and crates. */
export function createSupplyLineModel(topTier: number): THREE.Group {
  const root = new THREE.Group();
  const padMat = sMat(0x3a4042, 0.9, 0.06);
  const crossMat = sMat(0xe5e7eb, 0.72, 0.05);
  const oliveMat = sMat(0x4d5d38, 0.76, 0.15);
  const metalMat = sMat(0x475569, 0.35, 0.78);
  const flareMat = sMat(topTier >= 4 ? 0x38bdf8 : topTier >= 2 ? 0xfbbf24 : 0xef4444, 0.15, 0.2, topTier >= 4 ? 0x0ea5e9 : topTier >= 2 ? 0xf59e0b : 0xdc2626, 2.1);

  // Tactically beveled tarmac pad
  part(root, 3.55, 0.2, 3.55, 0, 0.1, 0, padMat, true, true);
  // Painted white landing cross on the drop zone
  part(root, 2.1, 0.03, 0.42, 0, 0.215, 0, crossMat, false, false);
  part(root, 0.42, 0.03, 2.1, 0, 0.215, 0, crossMat, false, false);
  // Corner amber hazard bollards & glowing signal flares
  for (const [cx, cz] of [
    [-1.48, -1.48],
    [1.48, -1.48],
    [-1.48, 1.48],
    [1.48, 1.48],
  ]) {
    part(root, 0.24, 0.32, 0.24, cx, 0.3, cz, metalMat, true, false);
    const flare = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 6), flareMat);
    flare.position.set(cx, 0.52, cz);
    root.add(flare);
  }
  // Stacked supply crates scaling cleanly with upgrade level
  part(root, 0.85, 0.55, 0.65, -1.05, 0.48, -0.95, oliveMat, true, false);
  if (topTier >= 1) {
    part(root, 0.75, 0.5, 0.58, 1.02, 0.45, -0.98, sMat(0x7c6a46, 0.8, 0.1), true, false);
  }
  if (topTier >= 2) {
    part(root, 0.72, 0.46, 0.56, -1.05, 0.98, -0.95, metalMat, true, false);
    // Field radio mast for munitions drops
    const mast = new THREE.Mesh(sCyl(0.05, 0.07, 2.1, 6), metalMat);
    mast.position.set(1.22, 1.25, -1.2);
    root.add(mast);
  }
  if (topTier >= 3) {
    part(root, 0.88, 0.58, 0.64, -1.02, 0.49, 0.96, oliveMat, true, false);
    part(root, 0.65, 0.45, 0.55, 1.0, 0.92, -0.98, sMat(0x1e3a5f, 0.48, 0.55), true, false);
  }
  if (topTier >= 4) {
    const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 8), flareMat);
    beacon.position.set(1.22, 2.38, -1.2);
    root.add(beacon);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(1.18, 0.05, 8, 24), flareMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.set(0, 0.24, 0);
    root.add(ring);
  }
  applyTowerCelOutlines(root);
  return root;
}

/** Multi-part 3D Cargo Plane used for end-of-wave Supply Line airdrop flyovers. */
export function createSupplyCargoPlaneModel(): THREE.Group {
  const g = new THREE.Group();
  const bodyMat = sMat(0x4b5563, 0.52, 0.55);
  const wingMat = sMat(0x374151, 0.58, 0.48);
  const cockpitMat = sMat(0x38bdf8, 0.14, 0.3, 0x0284c7, 1.5);
  const navRed = sMat(0xef4444, 0.2, 0.2, 0xdc2626, 2.0);
  const navGreen = sMat(0x22c55e, 0.2, 0.2, 0x16a34a, 2.0);

  // Fuselage along +Z
  part(g, 1.45, 1.35, 5.8, 0, 0, 0, bodyMat, true, false);
  part(g, 1.15, 0.95, 1.2, 0, -0.15, 3.25, bodyMat, true, false);
  part(g, 0.95, 0.38, 0.65, 0, 0.38, 2.95, cockpitMat, false, false);
  // High cargo wing + tailplane
  part(g, 8.8, 0.24, 1.65, 0, 0.72, 0.35, wingMat, true, false);
  part(g, 3.4, 0.18, 0.95, 0, 0.55, -2.55, wingMat, true, false);
  part(g, 0.24, 1.95, 1.25, 0, 1.42, -2.45, bodyMat, true, false);
  // Twin turboprop nacelles
  for (const sx of [-2.15, 2.15]) {
    part(g, 0.52, 0.52, 1.45, sx, 0.42, 0.85, sMat(0x1f2937, 0.4, 0.75), true, false);
    const prop = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.12, 0.08), sMat(0x94a3b8, 0.35, 0.7));
    prop.position.set(sx, 0.42, 1.62);
    g.add(prop);
  }
  const leftNav = new THREE.Mesh(new THREE.SphereGeometry(0.14, 6, 6), navRed);
  leftNav.position.set(-4.35, 0.75, 0.35);
  const rightNav = new THREE.Mesh(new THREE.SphereGeometry(0.14, 6, 6), navGreen);
  rightNav.position.set(4.35, 0.75, 0.35);
  g.add(leftNav, rightNav);
  return g;
}

/**
 * Shotgunner (Close-Quarters Breacher · Heavy Bullet · Mod Bay enabled).
 * Olive uniform, signature green beret, lower face mask, 12-gauge shell bandolier,
 * and distinct weapon silhouettes per equipped Mod Bay conversion:
 * - default: Pump-action combat shotgun (Dragon's Breath brass shroud at Lv 5)
 * - buck_breaker: Twin-mag dual-drum breacher with reinforced amber muzzle crown
 * - viper_choke: Long-choke rifled bio-suppressed shotgun with venom canister
 */
export function createShotgunnerModel(topTier: number, modId?: string | null): R6Rig {
  const tier = Math.max(0, Math.min(5, Math.floor(topTier)));
  const isBuck = modId === 'buck_breaker';
  const isViper = modId === 'viper_choke';
  const isMax = tier >= 5;

  const rig = createR6Rig({
    skin: 0xe6bc90,
    torso: isViper ? 0x384d3a : isBuck ? 0x4b533b : 0x4f613d,
    legs: isViper ? 0x212c24 : 0x2e3727,
    helmet: undefined,
    vest: isBuck ? 0x3a3228 : 0x2b3326,
    backpack: isViper ? 0x253227 : 0x343d2c,
    weapon: 'none',
    scale: isMax ? 1.08 : tier >= 3 ? 1.05 : 1.02,
  });

  // Lower face mask / tactical balaclava band
  const maskMat = sMat(0x1b2025, 0.85, 0.08);
  part(rig.headPivot, 0.56, 0.24, 0.56, 0, 0.14, 0.03, maskMat, false, true);

  // Signature green beret (slightly tilted right for crisp silhouette read)
  const beretGroup = new THREE.Group();
  beretGroup.position.set(0.05, 0.53, 0);
  beretGroup.rotation.set(0.08, 0, -0.22);
  const beretMat = sMat(isViper ? 0x246b48 : isBuck ? 0x395e32 : 0x2f703a, 0.78, 0.06);
  const bandMat = sMat(0x1a1d1f, 0.7, 0.18);
  const beretTop = new THREE.Mesh(sCyl(0.37, 0.34, 0.16, 12), beretMat);
  beretTop.scale.set(1.08, 1.0, 1.12);
  beretTop.castShadow = true;
  const beretBand = new THREE.Mesh(sCyl(0.33, 0.33, 0.07, 12), bandMat);
  beretBand.position.y = -0.07;
  const flashHex = isViper ? 0x84cc16 : isBuck ? 0xf59e0b : 0xfbbf24;
  const flash = part(beretGroup, 0.14, 0.11, 0.05, -0.09, -0.02, 0.32, sMat(flashHex, 0.35, 0.65), false, false);
  flash.rotation.y = -0.18;
  beretGroup.add(beretTop, beretBand);
  rig.headPivot.add(beretGroup);

  // Flip-down NVG optic at Lv 3+
  if (tier >= 3) {
    const nvgMat = sMat(0x1f2937, 0.4, 0.75);
    const lensMat = sMat(isViper ? 0x84cc16 : 0x34d399, 0.18, 0.3, isViper ? 0x65a30d : 0x10b981, 1.8);
    part(rig.headPivot, 0.24, 0.12, 0.16, 0, 0.42, 0.34, nvgMat, false, false);
    for (const lx of [-0.07, 0.07]) {
      const tube = new THREE.Mesh(sCyl(0.04, 0.04, 0.16, 8), nvgMat);
      tube.rotation.x = Math.PI / 2;
      tube.position.set(lx, 0.37, 0.4);
      const lens = new THREE.Mesh(sCyl(0.03, 0.03, 0.04, 8), lensMat);
      lens.rotation.x = Math.PI / 2;
      lens.position.set(lx, 0.37, 0.48);
      rig.headPivot.add(tube, lens);
    }
  }

  // Heavy-gauge bandolier shell belt across torso
  const shellHex = isViper ? 0x65a30d : isBuck ? 0xd97706 : 0xb91c1c;
  const shellMat = sMat(shellHex, 0.55, 0.25);
  const brassMat = sMat(0xd4a23b, 0.32, 0.85);
  for (let i = 0; i < 4; i++) {
    const sx = -0.2 + i * 0.13;
    const sy = 0.08 + i * 0.07;
    part(rig.torsoPivot, 0.07, 0.13, 0.08, sx, sy, 0.29, shellMat, false, false);
    part(rig.torsoPivot, 0.07, 0.04, 0.08, sx, sy - 0.075, 0.29, brassMat, false, false);
  }

  // Build bespoke Shotgun weapon assembly inside rig.weaponPivot (facing +Z)
  const gun = new THREE.Group();
  const steelMat = sMat(0x272e36, 0.38, 0.78);
  const darkMetal = sMat(0x161a1f, 0.45, 0.72);
  const stockMat = sMat(isViper ? 0x263228 : isBuck ? 0x3b2d22 : 0x5c3e26, 0.76, 0.08);
  const barrelLen = isViper ? 1.18 : isBuck ? 0.78 : tier >= 4 ? 0.92 : 0.84;

  // Stock + grip + heavy receiver
  part(gun, 0.14, 0.16, 0.42, 0, -0.02, -0.24, stockMat, true, false);
  part(gun, 0.12, 0.18, 0.1, 0, -0.11, -0.02, darkMetal, true, false);
  part(gun, isBuck ? 0.22 : 0.15, 0.18, 0.46, 0, 0.04, 0.14, steelMat, true, false);

  // Heavy main barrel + under-barrel tube magazine
  const barrel = new THREE.Mesh(sCyl(isBuck ? 0.055 : 0.045, isBuck ? 0.055 : 0.045, barrelLen, 8), darkMetal);
  barrel.rotation.x = Math.PI / 2;
  barrel.position.set(0, 0.09, 0.34 + barrelLen * 0.5);
  barrel.castShadow = true;
  gun.add(barrel);

  const magTube = new THREE.Mesh(sCyl(0.036, 0.036, barrelLen * 0.78, 8), steelMat);
  magTube.rotation.x = Math.PI / 2;
  magTube.position.set(0, 0.01, 0.34 + barrelLen * 0.36);
  gun.add(magTube);

  // Pump forend grip
  part(gun, isBuck ? 0.17 : 0.14, 0.11, 0.28, 0, -0.02, 0.56, isViper ? steelMat : stockMat, true, false);

  if (isBuck) {
    // Buck-Breaker: twin side-mounted rotary shell drums + reinforced breaching crown
    const drumMat = sMat(0x2a2623, 0.42, 0.65);
    const drumRingMat = sMat(0xf59e0b, 0.32, 0.78);
    for (const dx of [-0.18, 0.18]) {
      const drum = new THREE.Mesh(sCyl(0.14, 0.14, 0.12, 12), drumMat);
      drum.rotation.z = Math.PI / 2;
      drum.position.set(dx, -0.05, 0.24);
      drum.castShadow = true;
      const trim = new THREE.Mesh(sCyl(0.11, 0.11, 0.135, 10), drumRingMat);
      trim.rotation.z = Math.PI / 2;
      trim.position.set(dx, -0.05, 0.24);
      gun.add(drum, trim);
    }
    part(gun, 0.2, 0.18, 0.16, 0, 0.06, 0.34 + barrelLen, brassMat, true, false);
  } else if (isViper) {
    // Viper-Choke: long-choke suppressor, glowing venom canister & reflex optic
    const supp = new THREE.Mesh(sCyl(0.062, 0.056, 0.46, 10), darkMetal);
    supp.rotation.x = Math.PI / 2;
    supp.position.set(0, 0.09, 0.32 + barrelLen + 0.18);
    supp.castShadow = true;
    const venomGlow = sMat(0x84cc16, 0.18, 0.25, 0x65a30d, 2.2);
    const venomBand1 = new THREE.Mesh(sCyl(0.066, 0.066, 0.06, 10), venomGlow);
    venomBand1.rotation.x = Math.PI / 2;
    venomBand1.position.set(0, 0.09, 0.32 + barrelLen + 0.08);
    const venomBand2 = venomBand1.clone();
    venomBand2.position.z = 0.32 + barrelLen + 0.3;
    const venomTank = new THREE.Mesh(sCyl(0.05, 0.05, 0.34, 8), venomGlow);
    venomTank.rotation.x = Math.PI / 2;
    venomTank.position.set(0.11, 0.02, 0.48);
    part(gun, 0.1, 0.11, 0.18, 0, 0.2, 0.16, darkMetal, false, false);
    gun.add(supp, venomBand1, venomBand2, venomTank);
  } else {
    // Standard Shotgunner progression: choked barrel (Lv4) + Dragon's Breath brass shroud (Lv5)
    if (tier >= 4) {
      part(gun, 0.17, 0.14, 0.36, 0, 0.09, 0.56, steelMat, true, false);
    }
    if (isMax) {
      const heatMat = sMat(0xf97316, 0.22, 0.3, 0xea580c, 2.2);
      const shroud = new THREE.Mesh(sCyl(0.072, 0.072, 0.5, 10), brassMat);
      shroud.rotation.x = Math.PI / 2;
      shroud.position.set(0, 0.09, 0.34 + barrelLen * 0.62);
      const emberRing = new THREE.Mesh(sCyl(0.066, 0.066, 0.12, 10), heatMat);
      emberRing.rotation.x = Math.PI / 2;
      emberRing.position.set(0, 0.09, 0.34 + barrelLen + 0.02);
      gun.add(shroud, emberRing);
    }
  }

  // Mount gun inside right-hand weaponPivot + move muzzlePoint to barrel tip
  const tipZ = isViper ? 0.32 + barrelLen + 0.44 : 0.34 + barrelLen + 0.08;
  rig.weaponPivot.add(gun);
  rig.muzzlePoint.position.set(0, 0.09, tipZ);

  // Crisp combat-ready shouldered stance
  rig.rightArmPivot.rotation.set(-Math.PI / 2 + 0.18, 0, -0.18);
  rig.leftArmPivot.rotation.set(-Math.PI / 2 + 0.28, 0, 0.42);
  rig.weaponPivot.position.set(-0.04, -0.58, 0.2);
  rig.weaponPivot.rotation.set(Math.PI / 2 - 0.18, 0, 0.18);

  if (tier >= 4) {
    // Reinforced shoulder pauldrons on high-tier breacher
    const padMat = sMat(isViper ? 0x263f32 : isBuck ? 0x4b3f2b : 0x3b4830, 0.62, 0.28);
    part(rig.leftArmPivot, 0.44, 0.2, 0.44, -0.03, 0.1, 0, padMat, true, false);
    part(rig.rightArmPivot, 0.44, 0.2, 0.44, 0.03, 0.1, 0, padMat, true, false);
  }

  applyTowerCelOutlines(rig.rootPivot, rig.torsoPivot);
  return rig;
}

