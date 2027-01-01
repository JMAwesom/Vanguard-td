import * as THREE from 'three';
import type { R6Rig } from './models';

const _vGeoCache = new Map<string, THREE.BufferGeometry>();
const _vMatCache = new Map<string, THREE.MeshStandardMaterial>();

function vBox(w: number, h: number, d: number): THREE.BoxGeometry {
  const k = `b_${w.toFixed(3)}_${h.toFixed(3)}_${d.toFixed(3)}`;
  let g = _vGeoCache.get(k) as THREE.BoxGeometry | undefined;
  if (!g) {
    g = new THREE.BoxGeometry(w, h, d);
    g.userData.shared = true;
    _vGeoCache.set(k, g);
  }
  return g;
}

function vCyl(rt: number, rb: number, h: number, seg = 8): THREE.CylinderGeometry {
  const k = `c_${rt.toFixed(3)}_${rb.toFixed(3)}_${h.toFixed(3)}_${seg}`;
  let g = _vGeoCache.get(k) as THREE.CylinderGeometry | undefined;
  if (!g) {
    g = new THREE.CylinderGeometry(rt, rb, h, seg);
    g.userData.shared = true;
    _vGeoCache.set(k, g);
  }
  return g;
}

function vMat(
  color: number,
  roughness = 0.65,
  metalness = 0.15,
  emissive = 0,
  emissiveIntensity = 0
): THREE.MeshStandardMaterial {
  const k = `m_${color}_${roughness.toFixed(2)}_${metalness.toFixed(2)}_${emissive}_${emissiveIntensity.toFixed(2)}`;
  let m = _vMatCache.get(k);
  if (!m) {
    m = new THREE.MeshStandardMaterial({
      color,
      roughness,
      metalness,
      ...(emissive ? { emissive, emissiveIntensity } : {}),
    });
    m.userData.shared = true;
    _vMatCache.set(k, m);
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
  material: THREE.Material,
  cast = true
): THREE.Mesh {
  const m = new THREE.Mesh(vBox(w, h, d), material);
  m.position.set(x, y, z);
  m.castShadow = cast;
  m.receiveShadow = true;
  parent.add(m);
  return m;
}

function makeFlash(color = 0xfde047, size = 0.36): THREE.Mesh {
  const mesh = new THREE.Mesh(
    new THREE.OctahedronGeometry(size, 0),
    new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.92 })
  );
  mesh.visible = false;
  mesh.scale.set(0.75, 0.75, 1.85);
  return mesh;
}

/**
 * Builds a blocky wheel group positioned at (x, radius, z).
 * Rotating `group.rotation.x` rolls the tire and rim spokes cleanly forward.
 */
function makeWheel(
  parent: THREE.Object3D,
  x: number,
  y: number,
  z: number,
  radius: number,
  width: number,
  tireMat: THREE.Material,
  rimMat: THREE.Material
): THREE.Group {
  const pivot = new THREE.Group();
  pivot.position.set(x, y, z);

  const tire = new THREE.Mesh(vCyl(radius, radius, width, 10), tireMat);
  tire.rotation.z = Math.PI / 2;
  tire.castShadow = true;
  tire.receiveShadow = true;
  pivot.add(tire);

  const rim = new THREE.Mesh(vCyl(radius * 0.56, radius * 0.56, width + 0.04, 8), rimMat);
  rim.rotation.z = Math.PI / 2;
  pivot.add(rim);

  // Cross lug bar so rotation is unmistakable when driving
  const barA = new THREE.Mesh(vBox(width + 0.07, radius * 0.22, radius * 0.88), rimMat);
  const barB = new THREE.Mesh(vBox(width + 0.07, radius * 0.88, radius * 0.22), tireMat);
  pivot.add(barA, barB);

  parent.add(pivot);
  return pivot;
}

function dummyPivot(): THREE.Group {
  return new THREE.Group();
}

function addRedCross(parent: THREE.Object3D, x: number, y: number, z: number, axis: 'x' | 'y' | 'z', size = 0.44): void {
  const red = vMat(0xdc2626, 0.48, 0.05);
  const thick = size * 0.3;
  const depth = 0.05;
  if (axis === 'x') {
    addBox(parent, depth, size, thick, x, y, z, red, false);
    addBox(parent, depth, thick, size, x, y, z, red, false);
  } else if (axis === 'y') {
    addBox(parent, size, depth, thick, x, y, z, red, false);
    addBox(parent, thick, depth, size, x, y, z, red, false);
  } else {
    addBox(parent, size, thick, depth, x, y, z, red, false);
    addBox(parent, thick, size, depth, x, y, z, red, false);
  }
}

/**
 * First Responders Police Car — navy & white patrol cruiser with push bumper,
 * light bar, side door panels, and a compact roof-mounted defense turret.
 */
export function createPoliceCarModel(): R6Rig {
  const rootPivot = new THREE.Group();
  const torsoPivot = new THREE.Group();
  rootPivot.add(torsoPivot);

  const navy = vMat(0x16243d, 0.42, 0.28);
  const white = vMat(0xeef2f6, 0.44, 0.14);
  const glass = vMat(0x0f172a, 0.14, 0.65);
  const trim = vMat(0x1f242c, 0.68, 0.35);
  const tireMat = vMat(0x16181c, 0.9, 0.12);
  const rimMat = vMat(0x94a3b8, 0.35, 0.72);
  const hlMat = vMat(0xfef08a, 0.14, 0.1, 0xfbbf24, 1.3);
  const tlMat = vMat(0xef4444, 0.18, 0.1, 0xdc2626, 1.2);
  const lightRed = new THREE.MeshBasicMaterial({ color: 0xef4444 });
  const lightBlue = new THREE.MeshBasicMaterial({ color: 0x3b82f6 });
  const goldBadge = vMat(0xd99b26, 0.35, 0.65);

  // Lower chassis / rocker skirt
  addBox(torsoPivot, 1.72, 0.22, 3.62, 0, 0.44, 0, trim);
  // Front hood & rear trunk (navy)
  addBox(torsoPivot, 1.66, 0.48, 1.25, 0, 0.74, 1.18, navy);
  addBox(torsoPivot, 1.66, 0.48, 1.02, 0, 0.74, -1.26, navy);
  // White patrol doors section
  addBox(torsoPivot, 1.7, 0.52, 1.36, 0, 0.76, -0.06, white);
  // Gold door badge plates on both sides
  for (const sx of [-1, 1]) {
    addBox(torsoPivot, 0.05, 0.2, 0.22, sx * 0.87, 0.76, 0.14, goldBadge, false);
    // Blue stripe along flank
    addBox(torsoPivot, 0.04, 0.08, 3.4, sx * 0.86, 0.6, 0, vMat(0x1d4ed8, 0.45, 0.2), false);
    // Side mirror
    addBox(torsoPivot, 0.18, 0.12, 0.1, sx * 0.92, 1.08, 0.48, trim, false);
  }
  // Cabin roof & glass greenhouse
  addBox(torsoPivot, 1.48, 0.5, 1.68, 0, 1.24, -0.18, glass);
  addBox(torsoPivot, 1.54, 0.14, 1.56, 0, 1.54, -0.2, white);
  // Push bumper & front grille
  addBox(torsoPivot, 1.76, 0.24, 0.18, 0, 0.54, 1.84, trim);
  addBox(torsoPivot, 0.92, 0.46, 0.16, 0, 0.72, 1.9, trim);
  addBox(torsoPivot, 0.88, 0.24, 0.08, 0, 0.72, 1.82, glass, false);
  // Headlights / taillights
  for (const sx of [-1, 1]) {
    addBox(torsoPivot, 0.28, 0.15, 0.08, sx * 0.6, 0.76, 1.81, hlMat, false);
    addBox(torsoPivot, 0.28, 0.14, 0.08, sx * 0.58, 0.76, -1.78, tlMat, false);
  }
  // Red/blue police light bar
  addBox(torsoPivot, 1.16, 0.1, 0.28, 0, 1.65, 0.14, trim, false);
  const barL = new THREE.Mesh(vBox(0.46, 0.14, 0.24), lightRed);
  barL.position.set(-0.32, 1.7, 0.14);
  const barR = new THREE.Mesh(vBox(0.46, 0.14, 0.24), lightBlue);
  barR.position.set(0.32, 1.7, 0.14);
  torsoPivot.add(barL, barR);
  // Rear radio whip antenna
  addBox(torsoPivot, 0.04, 0.85, 0.04, -0.58, 1.38, -1.48, trim, false);

  // 4 spinning wheels
  const wheelR = 0.36;
  const wheels: THREE.Object3D[] = [
    makeWheel(rootPivot, -0.88, wheelR, 1.14, wheelR, 0.28, tireMat, rimMat),
    makeWheel(rootPivot, 0.88, wheelR, 1.14, wheelR, 0.28, tireMat, rimMat),
    makeWheel(rootPivot, -0.88, wheelR, -1.16, wheelR, 0.28, tireMat, rimMat),
    makeWheel(rootPivot, 0.88, wheelR, -1.16, wheelR, 0.28, tireMat, rimMat),
  ];

  // Compact roof defense turret (preserves muzzlePoint & firing animation)
  const turretPivot = new THREE.Group();
  turretPivot.position.set(0, 1.66, -0.52);
  torsoPivot.add(turretPivot);
  addBox(turretPivot, 0.42, 0.16, 0.42, 0, 0.08, 0, trim);
  const weaponPivot = new THREE.Group();
  weaponPivot.position.set(0, 0.16, 0.12);
  turretPivot.add(weaponPivot);
  addBox(weaponPivot, 0.18, 0.16, 0.72, 0, 0, 0.3, trim);
  const muzzlePoint = new THREE.Object3D();
  muzzlePoint.position.set(0, 0, 0.74);
  weaponPivot.add(muzzlePoint);
  const muzzleFlash = makeFlash(0xfde047, 0.3);
  muzzlePoint.add(muzzleFlash);

  return {
    rootPivot,
    torsoPivot,
    headPivot: dummyPivot(),
    leftArmPivot: dummyPivot(),
    rightArmPivot: turretPivot,
    leftLegPivot: dummyPivot(),
    rightLegPivot: dummyPivot(),
    weaponPivot,
    muzzlePoint,
    muzzleFlash,
    weaponKind: 'none',
    turretPivot,
    wheels,
  };
}

/**
 * First Responders Ambulance — boxy white emergency van with red crosses on both
 * sides and roof, rear double doors, light bar, 4 spinning wheels, and top healing emitter.
 */
export function createAmbulanceModel(): R6Rig {
  const rootPivot = new THREE.Group();
  const torsoPivot = new THREE.Group();
  rootPivot.add(torsoPivot);

  const white = vMat(0xf1f5f9, 0.48, 0.08);
  const red = vMat(0xdc2626, 0.44, 0.12);
  const glass = vMat(0x162231, 0.14, 0.62);
  const trim = vMat(0x272d36, 0.68, 0.35);
  const chrome = vMat(0x94a3b8, 0.3, 0.75);
  const tireMat = vMat(0x16181c, 0.9, 0.12);
  const hlMat = vMat(0xfef08a, 0.14, 0.1, 0xfbbf24, 1.3);
  const tlMat = vMat(0xef4444, 0.18, 0.1, 0xdc2626, 1.2);
  const lightRed = new THREE.MeshBasicMaterial({ color: 0xef4444 });
  const lightBlue = new THREE.MeshBasicMaterial({ color: 0x3b82f6 });
  const healMat = vMat(0x2dd4bf, 0.2, 0.25, 0x14b8a6, 0.95);

  // Chassis frame
  addBox(torsoPivot, 1.84, 0.24, 4.02, 0, 0.48, 0, trim);
  // Front cab & hood
  addBox(torsoPivot, 1.72, 0.66, 0.88, 0, 0.92, 1.56, white);
  addBox(torsoPivot, 1.74, 0.72, 0.98, 0, 1.58, 1.06, white);
  // Windshield & cab side windows
  addBox(torsoPivot, 1.54, 0.48, 0.08, 0, 1.52, 1.56, glass, false);
  for (const sx of [-1, 1]) {
    addBox(torsoPivot, 0.06, 0.44, 0.62, sx * 0.88, 1.52, 1.04, glass, false);
  }
  // Boxy rear medical patient compartment
  addBox(torsoPivot, 1.98, 1.66, 2.58, 0, 1.44, -0.7, white);
  // Red stripe wrapping compartment
  addBox(torsoPivot, 2.02, 0.18, 2.54, 0, 1.06, -0.7, red, false);
  addBox(torsoPivot, 1.76, 0.14, 0.9, 0, 0.82, 1.58, red, false);
  // Red crosses on left side, right side, and roof
  addRedCross(torsoPivot, -1.01, 1.58, -0.72, 'x', 0.56);
  addRedCross(torsoPivot, 1.01, 1.58, -0.72, 'x', 0.56);
  addRedCross(torsoPivot, 0, 2.3, -0.72, 'y', 0.72);
  // Rear double doors with seam & handles + back windows
  addBox(torsoPivot, 0.06, 1.44, 0.06, 0, 1.38, -2.01, trim, false);
  for (const sx of [-1, 1]) {
    addBox(torsoPivot, 0.82, 1.4, 0.05, sx * 0.46, 1.38, -2.0, white, false);
    addBox(torsoPivot, 0.58, 0.44, 0.06, sx * 0.46, 1.66, -2.02, glass, false);
    addBox(torsoPivot, 0.06, 0.24, 0.06, sx * 0.12, 1.18, -2.04, chrome, false);
    // Rear step bumper & taillights
    addBox(torsoPivot, 0.22, 0.26, 0.08, sx * 0.84, 0.88, -2.01, tlMat, false);
    // Headlights
    addBox(torsoPivot, 0.3, 0.18, 0.08, sx * 0.62, 0.86, 2.02, hlMat, false);
  }
  // Rear step plate
  addBox(torsoPivot, 1.78, 0.12, 0.26, 0, 0.5, -2.12, chrome, false);
  // Front bumper
  addBox(torsoPivot, 1.82, 0.24, 0.2, 0, 0.56, 2.06, trim);
  // Cab roof light bar
  addBox(torsoPivot, 1.36, 0.12, 0.28, 0, 2.0, 1.24, trim, false);
  const barL = new THREE.Mesh(vBox(0.54, 0.16, 0.24), lightRed);
  barL.position.set(-0.36, 2.06, 1.24);
  const barR = new THREE.Mesh(vBox(0.54, 0.16, 0.24), lightBlue);
  barR.position.set(0.36, 2.06, 1.24);
  torsoPivot.add(barL, barR);
  // Rear upper flasher lights
  const rFlashL = new THREE.Mesh(vBox(0.24, 0.16, 0.1), lightRed);
  rFlashL.position.set(-0.74, 2.18, -2.01);
  const rFlashR = new THREE.Mesh(vBox(0.24, 0.16, 0.1), lightRed);
  rFlashR.position.set(0.74, 2.18, -2.01);
  torsoPivot.add(rFlashL, rFlashR);

  // 4 spinning wheels
  const wheelR = 0.4;
  const wheels: THREE.Object3D[] = [
    makeWheel(rootPivot, -0.94, wheelR, 1.26, wheelR, 0.3, tireMat, chrome),
    makeWheel(rootPivot, 0.94, wheelR, 1.26, wheelR, 0.3, tireMat, chrome),
    makeWheel(rootPivot, -0.94, wheelR, -1.24, wheelR, 0.3, tireMat, chrome),
    makeWheel(rootPivot, 0.94, wheelR, -1.24, wheelR, 0.3, tireMat, chrome),
  ];

  // Compact roof trauma emitter / beacon (preserves muzzlePoint)
  const turretPivot = new THREE.Group();
  turretPivot.position.set(0, 2.34, 0.18);
  torsoPivot.add(turretPivot);
  addBox(turretPivot, 0.36, 0.22, 0.36, 0, 0.11, 0, trim);
  const weaponPivot = new THREE.Group();
  weaponPivot.position.set(0, 0.2, 0.16);
  turretPivot.add(weaponPivot);
  const dish = new THREE.Mesh(vCyl(0.18, 0.12, 0.36, 8), healMat);
  dish.rotation.x = Math.PI / 2;
  dish.position.set(0, 0, 0.16);
  weaponPivot.add(dish);
  const muzzlePoint = new THREE.Object3D();
  muzzlePoint.position.set(0, 0, 0.4);
  weaponPivot.add(muzzlePoint);
  const muzzleFlash = makeFlash(0x2dd4bf, 0.28);
  muzzlePoint.add(muzzleFlash);

  return {
    rootPivot,
    torsoPivot,
    headPivot: dummyPivot(),
    leftArmPivot: dummyPivot(),
    rightArmPivot: turretPivot,
    leftLegPivot: dummyPivot(),
    rightLegPivot: dummyPivot(),
    weaponPivot,
    muzzlePoint,
    muzzleFlash,
    weaponKind: 'none',
    turretPivot,
    wheels,
  };
}

/**
 * First Responders Patrol / Rescue Boat — RIB hull, side pontoons, pilot cabin,
 * light bar, and bow mount (plus red cross rescue styling in healer mode).
 */
export function createResponseBoatModel(healerMode = false): R6Rig {
  const rootPivot = new THREE.Group();
  const torsoPivot = new THREE.Group();
  rootPivot.add(torsoPivot);

  const hullMat = vMat(0xf1f5f9, 0.42, 0.18);
  const stripeMat = vMat(healerMode ? 0x0f766e : 0x1d4ed8, 0.42, 0.28);
  const pontoonMat = vMat(healerMode ? 0xdc2626 : 0x1e3a5f, 0.56, 0.18);
  const glass = vMat(0x0f172a, 0.14, 0.65);
  const darkMat = vMat(0x1f242c, 0.58, 0.45);

  const hull = addBox(torsoPivot, 1.72, 0.52, 3.25, 0, 0.32, 0, hullMat);
  hull.castShadow = true;
  const bow = new THREE.Mesh(new THREE.ConeGeometry(0.95, 1.05, 4), hullMat);
  bow.rotation.x = Math.PI / 2;
  bow.rotation.z = Math.PI / 4;
  bow.position.set(0, 0.34, 2.08);
  bow.castShadow = true;
  torsoPivot.add(bow);

  // Side inflatable RIB pontoons
  for (const sx of [-1, 1]) {
    const p = new THREE.Mesh(vCyl(0.25, 0.25, 3.1, 10), pontoonMat);
    p.rotation.x = Math.PI / 2;
    p.position.set(sx * 0.94, 0.24, 0.05);
    p.castShadow = true;
    torsoPivot.add(p);
  }
  // Cabin with windshield
  addBox(torsoPivot, 1.18, 0.72, 1.42, 0, 0.86, -0.32, stripeMat);
  addBox(torsoPivot, 1.02, 0.34, 0.08, 0, 0.98, 0.4, glass, false);
  addBox(torsoPivot, 1.24, 0.1, 1.5, 0, 1.25, -0.32, hullMat, false);
  // Twin outboard motors on stern
  for (const sx of [-0.42, 0.42]) {
    addBox(torsoPivot, 0.28, 0.52, 0.34, sx, 0.42, -1.78, darkMat);
  }
  // Light bar
  const lightRed = new THREE.Mesh(vBox(0.42, 0.15, 0.22), new THREE.MeshBasicMaterial({ color: 0xef4444 }));
  lightRed.position.set(-0.28, 1.36, -0.2);
  const lightBlue = new THREE.Mesh(vBox(0.42, 0.15, 0.22), new THREE.MeshBasicMaterial({ color: healerMode ? 0x2dd4bf : 0x3b82f6 }));
  lightBlue.position.set(0.28, 1.36, -0.2);
  torsoPivot.add(lightRed, lightBlue);

  if (healerMode) {
    addRedCross(torsoPivot, -0.61, 0.88, -0.32, 'x', 0.4);
    addRedCross(torsoPivot, 0.61, 0.88, -0.32, 'x', 0.4);
    addRedCross(torsoPivot, 0, 1.32, -0.58, 'y', 0.46);
  }

  const turretPivot = new THREE.Group();
  turretPivot.position.set(0, 0.72, 1.08);
  torsoPivot.add(turretPivot);
  const weaponPivot = new THREE.Group();
  turretPivot.add(weaponPivot);
  addBox(weaponPivot, 0.24, 0.22, 0.92, 0, 0, 0.34, darkMat);
  const muzzlePoint = new THREE.Object3D();
  muzzlePoint.position.set(0, 0, 0.9);
  weaponPivot.add(muzzlePoint);
  const muzzleFlash = makeFlash(healerMode ? 0x2dd4bf : 0x38bdf8, 0.55);
  muzzlePoint.add(muzzleFlash);

  return {
    rootPivot,
    torsoPivot,
    headPivot: dummyPivot(),
    leftArmPivot: dummyPivot(),
    rightArmPivot: turretPivot,
    leftLegPivot: dummyPivot(),
    rightLegPivot: dummyPivot(),
    weaponPivot,
    muzzlePoint,
    muzzleFlash,
    weaponKind: 'none',
    turretPivot,
  };
}

/**
 * PMC Light Tank — compact sloped recon tank with sleek wedge turret,
 * short high-velocity autocannon, lighter armor profile, and stowage rack.
 */
export function createPMCLightTankModel(): R6Rig {
  const rootPivot = new THREE.Group();
  const torsoPivot = new THREE.Group();
  torsoPivot.position.set(0, 0.52, 0);
  rootPivot.add(torsoPivot);

  const hullMat = vMat(0x475569, 0.5, 0.52);
  const armorMat = vMat(0x64748b, 0.48, 0.48);
  const treadMat = vMat(0x181b1f, 0.88, 0.2);
  const darkMetal = vMat(0x1f252e, 0.42, 0.72);
  const accentMat = vMat(0xf43f5e, 0.45, 0.3);
  const hubMat = vMat(0x71717a, 0.4, 0.65);

  // Sleeker narrow hull
  addBox(torsoPivot, 1.56, 0.62, 2.75, 0, 0.16, 0, hullMat);
  // Sloped front glacis wedge
  const glacis = addBox(torsoPivot, 1.54, 0.44, 0.72, 0, 0.12, 1.48, armorMat);
  glacis.rotation.x = 0.48;
  // Compact front stripe + lights
  addBox(torsoPivot, 1.24, 0.1, 0.12, 0, 0.22, 1.72, accentMat, false);
  const hlMat = vMat(0xfef08a, 0.14, 0.1, 0xfbbf24, 1.3);
  for (const sx of [-0.52, 0.52]) {
    addBox(torsoPivot, 0.2, 0.12, 0.08, sx, 0.34, 1.36, hlMat, false);
  }
  // Tracks with 4 road wheel hubs per side
  for (const sx of [-1, 1]) {
    addBox(torsoPivot, 0.38, 0.5, 2.86, sx * 0.88, -0.14, 0, treadMat);
    addBox(torsoPivot, 0.1, 0.26, 2.72, sx * 1.04, 0.08, 0, armorMat);
    for (let i = 0; i < 4; i++) {
      const wz = -1.04 + (i / 3) * 2.08;
      const hub = new THREE.Mesh(vCyl(0.18, 0.18, 0.1, 8), hubMat);
      hub.rotation.z = Math.PI / 2;
      hub.position.set(sx * 1.05, -0.22, wz);
      torsoPivot.add(hub);
    }
  }
  // Rear engine vent & stowage crate
  addBox(torsoPivot, 1.12, 0.14, 0.58, 0, 0.5, -0.98, darkMetal, false);
  addBox(torsoPivot, 0.56, 0.24, 0.34, -0.42, 0.58, -1.04, vMat(0x525243, 0.72, 0.15));

  // Small agile turret
  const turretPivot = new THREE.Group();
  turretPivot.position.set(0, 0.5, 0.08);
  torsoPivot.add(turretPivot);
  addBox(turretPivot, 1.18, 0.44, 1.34, 0, 0.22, 0, armorMat);
  const cheek = addBox(turretPivot, 1.12, 0.36, 0.42, 0, 0.2, 0.72, hullMat);
  cheek.rotation.x = 0.4;
  // Compact cupola & whip antenna
  const cup = new THREE.Mesh(vCyl(0.2, 0.24, 0.16, 8), darkMetal);
  cup.position.set(-0.28, 0.5, -0.18);
  turretPivot.add(cup);
  addBox(turretPivot, 0.03, 1.05, 0.03, -0.44, 0.96, -0.46, darkMetal, false);
  addBox(turretPivot, 0.2, 0.14, 0.16, 0.34, 0.5, 0.32, vMat(0x38bdf8, 0.18, 0.4, 0x0ea5e9, 1.1), false);

  // Shorter rapid autocannon
  const weaponPivot = new THREE.Group();
  weaponPivot.position.set(0, 0.24, 0.8);
  turretPivot.add(weaponPivot);
  const brl = new THREE.Mesh(vCyl(0.08, 0.1, 1.52, 8), darkMetal);
  brl.rotation.x = Math.PI / 2;
  brl.position.set(0, 0, 0.76);
  brl.castShadow = true;
  weaponPivot.add(brl);
  addBox(weaponPivot, 0.2, 0.18, 0.22, 0, 0, 1.54, darkMetal);

  const muzzlePoint = new THREE.Object3D();
  muzzlePoint.position.set(0, 0, 1.72);
  weaponPivot.add(muzzlePoint);
  const muzzleFlash = makeFlash(0xfde047, 0.34);
  muzzlePoint.add(muzzleFlash);

  return {
    rootPivot,
    torsoPivot,
    headPivot: dummyPivot(),
    leftArmPivot: dummyPivot(),
    rightArmPivot: dummyPivot(),
    leftLegPivot: dummyPivot(),
    rightLegPivot: dummyPivot(),
    weaponPivot,
    muzzlePoint,
    muzzleFlash,
    weaponKind: 'none',
    isTank: true,
    turretPivot,
  };
}

/**
 * PMC Heavy Tank — massive wide MBT with thick ERA skirts, 6 road wheels per side,
 * broad angular turret with bustle cage, smoke launchers, commander RWS, and long 120mm gun.
 */
export function createPMCHeavyTankModel(): R6Rig {
  const rootPivot = new THREE.Group();
  const torsoPivot = new THREE.Group();
  torsoPivot.position.set(0, 0.6, 0);
  rootPivot.add(torsoPivot);

  const hullMat = vMat(0x1e2530, 0.5, 0.58);
  const armorMat = vMat(0x363f4d, 0.52, 0.5);
  const treadMat = vMat(0x14171b, 0.88, 0.2);
  const darkMetal = vMat(0x1b2028, 0.4, 0.72);
  const accentMat = vMat(0xe11d48, 0.42, 0.35);
  const hubMat = vMat(0x52525b, 0.38, 0.68);
  const hlMat = vMat(0xfef08a, 0.14, 0.1, 0xfbbf24, 1.3);
  const tlMat = vMat(0xef4444, 0.18, 0.1, 0xdc2626, 1.2);

  // Heavy wide chassis
  addBox(torsoPivot, 2.24, 0.96, 3.85, 0, 0.22, 0, hullMat);
  // Front armored dozer/glacis lip
  addBox(torsoPivot, 2.52, 0.44, 0.34, 0, 0.04, 1.98, armorMat);
  addBox(torsoPivot, 1.9, 0.18, 0.16, 0, 0.44, 1.94, accentMat, false);
  // Tracks, heavy skirts & reactive ERA bricks
  for (const sx of [-1, 1]) {
    addBox(torsoPivot, 0.54, 0.68, 4.02, sx * 1.26, -0.16, 0, treadMat);
    addBox(torsoPivot, 0.18, 0.52, 3.74, sx * 1.48, 0.16, 0, armorMat);
    for (let i = 0; i < 6; i++) {
      const wz = -1.55 + (i / 5) * 3.1;
      const hub = new THREE.Mesh(vCyl(0.24, 0.24, 0.14, 8), hubMat);
      hub.rotation.z = Math.PI / 2;
      hub.position.set(sx * 1.48, -0.24, wz);
      torsoPivot.add(hub);
    }
    for (const rz of [-1.15, -0.38, 0.38, 1.15]) {
      addBox(torsoPivot, 0.18, 0.34, 0.54, sx * 1.56, 0.22, rz, accentMat);
    }
    addBox(torsoPivot, 0.26, 0.14, 0.08, sx * 0.78, 0.52, 1.95, hlMat, false);
    addBox(torsoPivot, 0.26, 0.12, 0.08, sx * 0.78, 0.52, -1.94, tlMat, false);
    const exh = new THREE.Mesh(vCyl(0.1, 0.12, 0.62, 6), darkMetal);
    exh.position.set(sx * 0.58, 0.74, -1.62);
    torsoPivot.add(exh);
  }
  addBox(torsoPivot, 1.46, 0.1, 0.72, 0, 0.74, -1.32, darkMetal, false);

  // Broad heavy MBT turret
  const turretPivot = new THREE.Group();
  turretPivot.position.set(0, 0.74, -0.18);
  torsoPivot.add(turretPivot);
  addBox(turretPivot, 2.08, 0.76, 2.48, 0, 0.36, 0, armorMat);
  // Sloped cheek ERA blocks + bustle storage rack
  for (const sx of [-1, 1]) {
    addBox(turretPivot, 0.26, 0.44, 0.88, sx * 1.08, 0.34, 0.56, hullMat);
    addBox(turretPivot, 0.18, 0.22, 0.44, sx * 1.06, 0.44, -0.25, darkMetal, false);
  }
  addBox(turretPivot, 1.72, 0.34, 0.58, 0, 0.38, -1.46, darkMetal);
  // Commander cupola + gunner optic + dual antennas
  const cup = new THREE.Mesh(vCyl(0.32, 0.36, 0.26, 8), darkMetal);
  cup.position.set(-0.46, 0.84, -0.24);
  turretPivot.add(cup);
  addBox(turretPivot, 0.32, 0.22, 0.24, 0.52, 0.82, 0.48, vMat(0x38bdf8, 0.16, 0.5, 0x0ea5e9, 1.3), false);
  addBox(turretPivot, 0.03, 1.35, 0.03, -0.78, 1.32, -0.95, darkMetal, false);
  addBox(turretPivot, 0.03, 1.05, 0.03, 0.78, 1.18, -0.95, darkMetal, false);

  // Long 120mm cannon with bore evacuator & muzzle brake
  const weaponPivot = new THREE.Group();
  weaponPivot.position.set(0, 0.36, 1.18);
  turretPivot.add(weaponPivot);
  const brl = new THREE.Mesh(vCyl(0.15, 0.18, 2.75, 10), darkMetal);
  brl.rotation.x = Math.PI / 2;
  brl.position.set(0, 0, 1.38);
  brl.castShadow = true;
  const fume = new THREE.Mesh(vCyl(0.24, 0.24, 0.48, 10), hullMat);
  fume.rotation.x = Math.PI / 2;
  fume.position.set(0, 0, 1.56);
  const brake = addBox(weaponPivot, 0.4, 0.3, 0.36, 0, 0, 2.74, darkMetal);
  brake.castShadow = true;
  weaponPivot.add(brl, fume);

  // Coaxial MG
  const mg = new THREE.Mesh(vCyl(0.048, 0.052, 1.02, 6), darkMetal);
  mg.rotation.x = Math.PI / 2;
  mg.position.set(0.46, 0.06, 0.52);
  weaponPivot.add(mg);
  const coaxMuzzle = new THREE.Object3D();
  coaxMuzzle.position.set(0.46, 0.06, 1.08);
  weaponPivot.add(coaxMuzzle);

  const muzzlePoint = new THREE.Object3D();
  muzzlePoint.position.set(0, 0, 2.98);
  weaponPivot.add(muzzlePoint);
  const muzzleFlash = makeFlash(0xf97316, 0.56);
  muzzlePoint.add(muzzleFlash);

  return {
    rootPivot,
    torsoPivot,
    headPivot: dummyPivot(),
    leftArmPivot: dummyPivot(),
    rightArmPivot: dummyPivot(),
    leftLegPivot: dummyPivot(),
    rightLegPivot: dummyPivot(),
    weaponPivot,
    muzzlePoint,
    muzzleFlash,
    weaponKind: 'none',
    isTank: true,
    turretPivot,
    coaxMuzzle,
  };
}

/**
 * Scrapyard Buggy — open tubular roll-cage frame, exposed front engine,
 * 4 oversized knobby spinning wheels, bullbar, and roof pintle MG.
 */
export function createScrapBuggyModel(): R6Rig {
  const rootPivot = new THREE.Group();
  const torsoPivot = new THREE.Group();
  rootPivot.add(torsoPivot);

  const rust = vMat(0x7c5032, 0.8, 0.3);
  const frame = vMat(0x2d3033, 0.62, 0.55);
  const engineMat = vMat(0x52525b, 0.45, 0.72);
  const tireMat = vMat(0x16181a, 0.92, 0.1);
  const rimMat = vMat(0x9a7b4f, 0.55, 0.45);
  const hlMat = vMat(0xfef08a, 0.18, 0.1, 0xfbbf24, 1.2);

  // Open tubular chassis pan
  addBox(torsoPivot, 1.22, 0.2, 2.55, 0, 0.48, 0, rust);
  // Exposed front engine block & radiator grille
  addBox(torsoPivot, 0.88, 0.42, 0.86, 0, 0.74, 0.78, engineMat);
  addBox(torsoPivot, 0.74, 0.16, 0.24, 0, 0.98, 0.82, frame);
  // Bullbar
  addBox(torsoPivot, 1.38, 0.32, 0.14, 0, 0.62, 1.34, frame);
  // Open roll-cage pillars & roof rack
  for (const sx of [-0.56, 0.56]) {
    const aPillar = addBox(torsoPivot, 0.1, 0.78, 0.1, sx, 1.0, 0.42, frame);
    aPillar.rotation.x = -0.35;
    addBox(torsoPivot, 0.1, 0.86, 0.1, sx, 1.04, -0.58, frame);
    addBox(torsoPivot, 0.1, 0.1, 1.18, sx, 1.42, -0.06, frame);
    // Side step bar
    addBox(torsoPivot, 0.14, 0.1, 1.36, sx * 1.16, 0.48, -0.06, frame);
    // Buggy headlights
    addBox(torsoPivot, 0.2, 0.16, 0.08, sx * 0.68, 0.78, 1.28, hlMat, false);
  }
  addBox(torsoPivot, 1.22, 0.1, 0.1, 0, 1.42, 0.44, frame);
  addBox(torsoPivot, 1.22, 0.1, 0.1, 0, 1.42, -0.58, frame);
  // Seat & driver helmet silhouette
  addBox(torsoPivot, 0.62, 0.36, 0.48, 0, 0.74, -0.1, vMat(0x3a2e25, 0.85, 0.08));
  addBox(torsoPivot, 0.44, 0.34, 0.34, 0, 0.78, -0.96, rust);

  // 4 BIG knobby spinning wheels
  const wheelR = 0.48;
  const wheels: THREE.Object3D[] = [
    makeWheel(rootPivot, -0.84, wheelR, 0.94, wheelR, 0.38, tireMat, rimMat),
    makeWheel(rootPivot, 0.84, wheelR, 0.94, wheelR, 0.38, tireMat, rimMat),
    makeWheel(rootPivot, -0.88, wheelR, -0.92, wheelR, 0.42, tireMat, rimMat),
    makeWheel(rootPivot, 0.88, wheelR, -0.92, wheelR, 0.42, tireMat, rimMat),
  ];

  // Pintle MG on roll cage
  const turretPivot = new THREE.Group();
  turretPivot.position.set(0, 1.5, -0.12);
  torsoPivot.add(turretPivot);
  addBox(turretPivot, 0.18, 0.18, 0.18, 0, 0.06, 0, frame);
  const weaponPivot = new THREE.Group();
  weaponPivot.position.set(0, 0.14, 0.06);
  turretPivot.add(weaponPivot);
  addBox(weaponPivot, 0.16, 0.14, 0.88, 0, 0, 0.38, frame);
  const muzzlePoint = new THREE.Object3D();
  muzzlePoint.position.set(0, 0, 0.9);
  weaponPivot.add(muzzlePoint);
  const muzzleFlash = makeFlash(0xfde047, 0.3);
  muzzlePoint.add(muzzleFlash);

  return {
    rootPivot,
    torsoPivot,
    headPivot: dummyPivot(),
    leftArmPivot: dummyPivot(),
    rightArmPivot: turretPivot,
    leftLegPivot: dummyPivot(),
    rightLegPivot: dummyPivot(),
    weaponPivot,
    muzzlePoint,
    muzzleFlash,
    weaponKind: 'none',
    turretPivot,
    wheels,
  };
}

/**
 * Scrapyard Truck — boxy wheeled pickup/utility truck with cab, windshield,
 * flatbed scrap cargo/fuel barrel, bullbar, and 4 spinning wheels.
 */
export function createScrapTruckModel(): R6Rig {
  const rootPivot = new THREE.Group();
  const torsoPivot = new THREE.Group();
  rootPivot.add(torsoPivot);

  const body = vMat(0x634b35, 0.78, 0.22);
  const patch = vMat(0x475569, 0.65, 0.45);
  const frame = vMat(0x272a2e, 0.68, 0.52);
  const glass = vMat(0x18222f, 0.18, 0.6);
  const tireMat = vMat(0x16181a, 0.92, 0.1);
  const rimMat = vMat(0x78716c, 0.55, 0.48);
  const drumMat = vMat(0x9a3412, 0.62, 0.35);
  const hlMat = vMat(0xfef08a, 0.18, 0.1, 0xfbbf24, 1.2);

  // Chassis rails
  addBox(torsoPivot, 1.56, 0.26, 3.62, 0, 0.52, 0, frame);
  // Hood & welded cab
  addBox(torsoPivot, 1.72, 0.58, 1.12, 0, 0.92, 1.22, body);
  addBox(torsoPivot, 1.72, 0.78, 1.14, 0, 1.48, 0.52, body);
  addBox(torsoPivot, 1.5, 0.42, 0.08, 0, 1.56, 1.09, glass, false);
  // Flatbed floor & welded sideboards
  addBox(torsoPivot, 1.84, 0.18, 1.82, 0, 0.74, -0.92, frame);
  for (const sx of [-1, 1]) {
    addBox(torsoPivot, 0.12, 0.52, 1.82, sx * 0.88, 1.04, -0.92, body);
    addBox(torsoPivot, 0.26, 0.16, 0.08, sx * 0.6, 0.92, 1.8, hlMat, false);
  }
  addBox(torsoPivot, 1.84, 0.48, 0.12, 0, 1.02, -1.78, patch);
  // Cargo: scrap crate + fuel drum in flatbed
  addBox(torsoPivot, 0.72, 0.56, 0.72, -0.34, 1.1, -1.16, patch);
  const drum = new THREE.Mesh(vCyl(0.28, 0.28, 0.72, 8), drumMat);
  drum.position.set(0.42, 1.18, -0.82);
  drum.castShadow = true;
  torsoPivot.add(drum);
  // Front bullbar
  addBox(torsoPivot, 1.84, 0.34, 0.2, 0, 0.68, 1.86, frame);

  // 4 spinning wheels
  const wheelR = 0.42;
  const wheels: THREE.Object3D[] = [
    makeWheel(rootPivot, -0.88, wheelR, 1.18, wheelR, 0.32, tireMat, rimMat),
    makeWheel(rootPivot, 0.88, wheelR, 1.18, wheelR, 0.32, tireMat, rimMat),
    makeWheel(rootPivot, -0.88, wheelR, -1.12, wheelR, 0.34, tireMat, rimMat),
    makeWheel(rootPivot, 0.88, wheelR, -1.12, wheelR, 0.34, tireMat, rimMat),
  ];

  // Light cab-roof mount
  const turretPivot = new THREE.Group();
  turretPivot.position.set(0, 1.9, 0.44);
  torsoPivot.add(turretPivot);
  const weaponPivot = new THREE.Group();
  weaponPivot.position.set(0, 0.12, 0.12);
  turretPivot.add(weaponPivot);
  addBox(weaponPivot, 0.18, 0.16, 0.82, 0, 0, 0.36, frame);
  const muzzlePoint = new THREE.Object3D();
  muzzlePoint.position.set(0, 0, 0.86);
  weaponPivot.add(muzzlePoint);
  const muzzleFlash = makeFlash(0xfde047, 0.32);
  muzzlePoint.add(muzzleFlash);

  return {
    rootPivot,
    torsoPivot,
    headPivot: dummyPivot(),
    leftArmPivot: dummyPivot(),
    rightArmPivot: turretPivot,
    leftLegPivot: dummyPivot(),
    rightLegPivot: dummyPivot(),
    weaponPivot,
    muzzlePoint,
    muzzleFlash,
    weaponKind: 'none',
    turretPivot,
    wheels,
  };
}

/**
 * Scrapyard Guntruck — armored wheeled flatbed technical with armored cab slits,
 * steel gun shield, twin heavy mounted guns on the rear bed, and 4 spinning wheels.
 */
export function createScrapGuntruckModel(): R6Rig {
  const rootPivot = new THREE.Group();
  const torsoPivot = new THREE.Group();
  rootPivot.add(torsoPivot);

  const hull = vMat(0x524535, 0.72, 0.36);
  const plate = vMat(0x3f4348, 0.56, 0.58);
  const rust = vMat(0x7c3e26, 0.78, 0.25);
  const dark = vMat(0x1f2226, 0.52, 0.68);
  const tireMat = vMat(0x15171a, 0.92, 0.1);
  const rimMat = vMat(0x71717a, 0.45, 0.55);
  const hlMat = vMat(0xfef08a, 0.18, 0.1, 0xfbbf24, 1.2);

  addBox(torsoPivot, 1.72, 0.28, 3.92, 0, 0.56, 0, dark);
  // Armored nose & louvered cab
  addBox(torsoPivot, 1.88, 0.66, 1.18, 0, 0.98, 1.32, hull);
  addBox(torsoPivot, 1.88, 0.84, 1.18, 0, 1.54, 0.58, plate);
  // Armored window slit slats
  addBox(torsoPivot, 1.56, 0.24, 0.08, 0, 1.62, 1.18, dark, false);
  // Reinforced ram bumper
  addBox(torsoPivot, 2.08, 0.42, 0.28, 0, 0.72, 2.0, plate);
  // Heavy bed walls
  addBox(torsoPivot, 2.04, 0.2, 1.98, 0, 0.8, -0.96, dark);
  for (const sx of [-1, 1]) {
    addBox(torsoPivot, 0.16, 0.62, 1.96, sx * 0.96, 1.16, -0.96, rust);
    addBox(torsoPivot, 0.26, 0.16, 0.08, sx * 0.64, 1.0, 1.92, hlMat, false);
    // Exhaust pipe behind cab
    const pipe = new THREE.Mesh(vCyl(0.08, 0.08, 1.45, 6), dark);
    pipe.position.set(sx * 0.98, 1.45, -0.02);
    torsoPivot.add(pipe);
  }
  addBox(torsoPivot, 2.04, 0.58, 0.16, 0, 1.14, -1.9, plate);

  // 4 heavy spinning wheels
  const wheelR = 0.46;
  const wheels: THREE.Object3D[] = [
    makeWheel(rootPivot, -0.98, wheelR, 1.24, wheelR, 0.36, tireMat, rimMat),
    makeWheel(rootPivot, 0.98, wheelR, 1.24, wheelR, 0.36, tireMat, rimMat),
    makeWheel(rootPivot, -0.98, wheelR, -1.16, wheelR, 0.38, tireMat, rimMat),
    makeWheel(rootPivot, 0.98, wheelR, -1.16, wheelR, 0.38, tireMat, rimMat),
  ];

  // Rear flatbed twin-gun turret with armored gun shield
  const turretPivot = new THREE.Group();
  turretPivot.position.set(0, 1.04, -0.96);
  torsoPivot.add(turretPivot);
  const ped = new THREE.Mesh(vCyl(0.28, 0.36, 0.58, 8), dark);
  ped.position.set(0, 0.28, 0);
  turretPivot.add(ped);
  // Sloped gun shield
  addBox(turretPivot, 1.12, 0.68, 0.14, 0, 0.68, 0.32, plate);
  addBox(turretPivot, 0.84, 0.42, 0.58, 0, 0.68, -0.04, hull);

  const weaponPivot = new THREE.Group();
  weaponPivot.position.set(0, 0.72, 0.34);
  turretPivot.add(weaponPivot);
  for (const sx of [-0.18, 0.18]) {
    const b = new THREE.Mesh(vCyl(0.065, 0.08, 1.48, 8), dark);
    b.rotation.x = Math.PI / 2;
    b.position.set(sx, 0, 0.74);
    b.castShadow = true;
    weaponPivot.add(b);
  }
  const muzzlePoint = new THREE.Object3D();
  muzzlePoint.position.set(0, 0, 1.56);
  weaponPivot.add(muzzlePoint);
  const muzzleFlash = makeFlash(0xf97316, 0.44);
  muzzlePoint.add(muzzleFlash);

  return {
    rootPivot,
    torsoPivot,
    headPivot: dummyPivot(),
    leftArmPivot: dummyPivot(),
    rightArmPivot: dummyPivot(),
    leftLegPivot: dummyPivot(),
    rightLegPivot: dummyPivot(),
    weaponPivot,
    muzzlePoint,
    muzzleFlash,
    weaponKind: 'none',
    turretPivot,
    wheels,
  };
}

/**
 * Scrapyard War Rig — long multi-axle (6-wheel) armored truck rig with wedge plow,
 * twin smokestacks, armored cab & trailer deck, and heavy dorsal twin cannon turret.
 */
export function createScrapWarRigModel(): R6Rig {
  const rootPivot = new THREE.Group();
  const torsoPivot = new THREE.Group();
  rootPivot.add(torsoPivot);

  const rust = vMat(0x523126, 0.76, 0.32);
  const steel = vMat(0x373c42, 0.54, 0.6);
  const dark = vMat(0x1b1e22, 0.52, 0.7);
  const accent = vMat(0xb45309, 0.56, 0.35);
  const tireMat = vMat(0x141619, 0.92, 0.1);
  const rimMat = vMat(0x78716c, 0.45, 0.58);
  const hlMat = vMat(0xfef08a, 0.16, 0.1, 0xfbbf24, 1.3);

  // Long heavy chassis frame
  addBox(torsoPivot, 1.98, 0.34, 5.45, 0, 0.62, 0, dark);
  // Wedge ram plow on nose
  const plowL = addBox(torsoPivot, 1.34, 0.72, 0.24, -0.52, 0.68, 2.86, steel);
  plowL.rotation.y = 0.42;
  const plowR = addBox(torsoPivot, 1.34, 0.72, 0.24, 0.52, 0.68, 2.86, steel);
  plowR.rotation.y = -0.42;
  // Armored engine hood & reinforced cab
  addBox(torsoPivot, 1.88, 0.86, 1.56, 0, 1.16, 1.72, rust);
  addBox(torsoPivot, 2.16, 1.16, 1.32, 0, 1.68, 0.68, steel);
  addBox(torsoPivot, 1.74, 0.24, 0.08, 0, 1.84, 1.35, dark, false);
  // Rear armored cargo / tanker body
  addBox(torsoPivot, 2.28, 1.08, 2.75, 0, 1.3, -1.24, rust);
  addBox(torsoPivot, 2.34, 0.24, 2.66, 0, 0.94, -1.24, accent, false);
  // Twin tall smokestacks & side armor fenders
  for (const sx of [-1, 1]) {
    const stack = new THREE.Mesh(vCyl(0.11, 0.12, 2.05, 8), dark);
    stack.position.set(sx * 1.18, 2.05, 0.08);
    stack.castShadow = true;
    torsoPivot.add(stack);
    addBox(torsoPivot, 0.32, 0.2, 0.08, sx * 0.68, 1.18, 2.52, hlMat, false);
  }
  // Rear twin armored doors
  addBox(torsoPivot, 2.06, 0.92, 0.14, 0, 1.28, -2.66, steel);

  // 6 heavy spinning wheels (3 axles)
  const wheelR = 0.52;
  const wheels: THREE.Object3D[] = [
    makeWheel(rootPivot, -1.08, wheelR, 1.82, wheelR, 0.4, tireMat, rimMat),
    makeWheel(rootPivot, 1.08, wheelR, 1.82, wheelR, 0.4, tireMat, rimMat),
    makeWheel(rootPivot, -1.1, wheelR, -0.52, wheelR, 0.42, tireMat, rimMat),
    makeWheel(rootPivot, 1.1, wheelR, -0.52, wheelR, 0.42, tireMat, rimMat),
    makeWheel(rootPivot, -1.1, wheelR, -1.86, wheelR, 0.42, tireMat, rimMat),
    makeWheel(rootPivot, 1.1, wheelR, -1.86, wheelR, 0.42, tireMat, rimMat),
  ];

  // Heavy dorsal turret on trailer deck
  const turretPivot = new THREE.Group();
  turretPivot.position.set(0, 1.88, -1.24);
  torsoPivot.add(turretPivot);
  addBox(turretPivot, 1.56, 0.62, 1.66, 0, 0.32, 0, steel);
  addBox(turretPivot, 1.12, 0.2, 0.46, 0, 0.66, -0.52, dark);
  const weaponPivot = new THREE.Group();
  weaponPivot.position.set(0, 0.34, 0.78);
  turretPivot.add(weaponPivot);
  for (const sx of [-0.26, 0.26]) {
    const b = new THREE.Mesh(vCyl(0.11, 0.13, 2.05, 8), dark);
    b.rotation.x = Math.PI / 2;
    b.position.set(sx, 0, 1.02);
    b.castShadow = true;
    weaponPivot.add(b);
  }
  const muzzlePoint = new THREE.Object3D();
  muzzlePoint.position.set(0, 0, 2.18);
  weaponPivot.add(muzzlePoint);
  const muzzleFlash = makeFlash(0xf97316, 0.56);
  muzzlePoint.add(muzzleFlash);

  return {
    rootPivot,
    torsoPivot,
    headPivot: dummyPivot(),
    leftArmPivot: dummyPivot(),
    rightArmPivot: dummyPivot(),
    leftLegPivot: dummyPivot(),
    rightLegPivot: dummyPivot(),
    weaponPivot,
    muzzlePoint,
    muzzleFlash,
    weaponKind: 'none',
    turretPivot,
    wheels,
  };
}

/**
 * Strike Team Turret Truck — modern wheeled tactical MRAP/APC with sloped armor cab,
 * reinforced side plates, rear remote weapon station (RWS) turret, and 4 chunky spinning wheels.
 */
export function createStrikeTurretTruckModel(): R6Rig {
  const rootPivot = new THREE.Group();
  const torsoPivot = new THREE.Group();
  rootPivot.add(torsoPivot);

  const olive = vMat(0x36434d, 0.56, 0.38);
  const slate = vMat(0x232c35, 0.52, 0.52);
  const accent = vMat(0x3b82f6, 0.42, 0.35);
  const glass = vMat(0x0f172a, 0.14, 0.65);
  const dark = vMat(0x181e25, 0.48, 0.68);
  const tireMat = vMat(0x15181c, 0.9, 0.12);
  const rimMat = vMat(0x64748b, 0.4, 0.62);
  const hlMat = vMat(0xfef08a, 0.16, 0.1, 0xfbbf24, 1.3);
  const tlMat = vMat(0xef4444, 0.18, 0.1, 0xdc2626, 1.2);

  // V-hull underbody
  addBox(torsoPivot, 1.88, 0.34, 4.02, 0, 0.58, 0, slate);
  // Sloped armored hood
  const hood = addBox(torsoPivot, 1.86, 0.6, 1.22, 0, 0.98, 1.32, olive);
  hood.rotation.x = 0.08;
  // Armored crew cabin
  addBox(torsoPivot, 2.04, 1.12, 2.52, 0, 1.28, -0.44, olive);
  // Sloped armored windshield & side vision blocks
  addBox(torsoPivot, 1.62, 0.38, 0.08, 0, 1.54, 0.84, glass, false);
  for (const sx of [-1, 1]) {
    addBox(torsoPivot, 0.08, 0.28, 0.58, sx * 1.03, 1.54, 0.28, glass, false);
    addBox(torsoPivot, 0.08, 0.28, 0.52, sx * 1.03, 1.54, -0.78, glass, false);
    // Side strike stripe & heavy fender rails
    addBox(torsoPivot, 0.08, 0.12, 2.38, sx * 1.04, 1.08, -0.44, accent, false);
    addBox(torsoPivot, 0.28, 0.16, 0.08, sx * 0.68, 0.96, 1.94, hlMat, false);
    addBox(torsoPivot, 0.26, 0.14, 0.08, sx * 0.66, 0.98, -1.72, tlMat, false);
  }
  // Front bullbar & rear spare wheel / ramp door
  addBox(torsoPivot, 1.98, 0.32, 0.24, 0, 0.72, 2.04, dark);
  addBox(torsoPivot, 1.66, 0.86, 0.14, 0, 1.18, -1.74, slate);
  addBox(torsoPivot, 0.04, 1.05, 0.04, -0.86, 2.28, -1.42, dark, false);

  // 4 chunky tactical spinning wheels
  const wheelR = 0.46;
  const wheels: THREE.Object3D[] = [
    makeWheel(rootPivot, -0.98, wheelR, 1.24, wheelR, 0.38, tireMat, rimMat),
    makeWheel(rootPivot, 0.98, wheelR, 1.24, wheelR, 0.38, tireMat, rimMat),
    makeWheel(rootPivot, -0.98, wheelR, -1.16, wheelR, 0.38, tireMat, rimMat),
    makeWheel(rootPivot, 0.98, wheelR, -1.16, wheelR, 0.38, tireMat, rimMat),
  ];

  // Roof remote weapon station (RWS) turret
  const turretPivot = new THREE.Group();
  turretPivot.position.set(0, 1.88, -0.46);
  torsoPivot.add(turretPivot);
  addBox(turretPivot, 0.92, 0.42, 0.98, 0, 0.22, 0, slate);
  addBox(turretPivot, 0.24, 0.2, 0.22, 0.36, 0.46, 0.22, vMat(0x38bdf8, 0.16, 0.5, 0x0ea5e9, 1.3), false);
  const weaponPivot = new THREE.Group();
  weaponPivot.position.set(-0.08, 0.26, 0.48);
  turretPivot.add(weaponPivot);
  const brl = new THREE.Mesh(vCyl(0.085, 0.1, 1.56, 8), dark);
  brl.rotation.x = Math.PI / 2;
  brl.position.set(0, 0, 0.78);
  brl.castShadow = true;
  weaponPivot.add(brl);
  addBox(weaponPivot, 0.22, 0.22, 0.34, 0, 0, 0.14, dark);

  const muzzlePoint = new THREE.Object3D();
  muzzlePoint.position.set(0, 0, 1.66);
  weaponPivot.add(muzzlePoint);
  const muzzleFlash = makeFlash(0x38bdf8, 0.38);
  muzzlePoint.add(muzzleFlash);

  return {
    rootPivot,
    torsoPivot,
    headPivot: dummyPivot(),
    leftArmPivot: dummyPivot(),
    rightArmPivot: dummyPivot(),
    leftLegPivot: dummyPivot(),
    rightLegPivot: dummyPivot(),
    weaponPivot,
    muzzlePoint,
    muzzleFlash,
    weaponKind: 'none',
    turretPivot,
    wheels,
  };
}

/**
 * Distinct blocky medical trauma bag for the walking `medic_responder`,
 * replacing the rifle mesh while leaving `muzzlePoint`/`muzzleFlash` intact.
 */
export function createMedicBagGroup(): THREE.Group {
  const g = new THREE.Group();
  const bagMat = vMat(0xf8fafc, 0.52, 0.08);
  const trimMat = vMat(0x0f766e, 0.58, 0.15);
  const handleMat = vMat(0x1e293b, 0.65, 0.3);

  addBox(g, 0.28, 0.42, 0.58, 0, -0.08, 0.18, bagMat);
  addBox(g, 0.3, 0.08, 0.6, 0, 0.12, 0.18, trimMat, false);
  // Top carry handle
  addBox(g, 0.08, 0.12, 0.28, 0, 0.22, 0.18, handleMat, false);
  // Bold red crosses on both outer faces of the bag
  addRedCross(g, 0.155, -0.08, 0.18, 'x', 0.24);
  addRedCross(g, -0.155, -0.08, 0.18, 'x', 0.24);
  return g;
}

/**
 * 6x6 Armored Personnel Carrier for the reworked Barracks (Lvl 3 APC / Lvl 4 Improved APC).
 */
export function createBarracksAPCModel(improved = false): R6Rig {
  const rootPivot = new THREE.Group();
  const hullMat = vMat(improved ? 0x2f3b32 : 0x4b5c42, 0.72, 0.22);
  const armorMat = vMat(improved ? 0x4a5562 : 0x3a4635, 0.62, 0.34);
  const darkMetal = vMat(0x1f252b, 0.45, 0.62);
  const tireMat = vMat(0x181b1f, 0.88, 0.1);
  const rimMat = vMat(improved ? 0x64748b : 0x525d4c, 0.5, 0.45);
  const visorMat = vMat(improved ? 0x38bdf8 : 0xfbbf24, 0.2, 0.3, improved ? 0x0ea5e9 : 0xd97706, 1.3);

  const w = improved ? 1.56 : 1.42;
  const h = improved ? 0.82 : 0.72;
  const d = improved ? 2.55 : 2.3;

  // Main armored chassis + sloped glacis plate
  addBox(rootPivot, w, h, d, 0, 0.72, 0, hullMat);
  const glacis = addBox(rootPivot, w * 0.94, 0.46, 0.55, 0, 0.68, d * 0.5 + 0.12, armorMat);
  glacis.rotation.x = 0.45;
  // Side skirts & improved reactive armor blocks
  addBox(rootPivot, 0.12, 0.38, d * 0.96, w * 0.52, 0.58, 0, armorMat);
  addBox(rootPivot, 0.12, 0.38, d * 0.96, -w * 0.52, 0.58, 0, armorMat);
  if (improved) {
    for (const z of [-0.75, -0.15, 0.45]) {
      addBox(rootPivot, 0.16, 0.26, 0.48, w * 0.58, 0.74, z, darkMetal);
      addBox(rootPivot, 0.16, 0.26, 0.48, -w * 0.58, 0.74, z, darkMetal);
    }
    // Front bullbar & headlights
    addBox(rootPivot, w * 0.92, 0.16, 0.16, 0, 0.52, d * 0.5 + 0.38, darkMetal);
  }
  // Driver armored viewport
  addBox(rootPivot, 0.76, 0.16, 0.1, 0, 0.95, d * 0.5 - 0.02, visorMat, false);
  // Roof hatch + rear ramp detail
  addBox(rootPivot, 0.65, 0.1, 0.65, 0, 1.15, -0.55, armorMat);
  addBox(rootPivot, 0.92, 0.58, 0.1, 0, 0.7, -d * 0.5 - 0.04, darkMetal);
  // 6x6 wheels
  const wheels: THREE.Object3D[] = [];
  for (const sx of [-w * 0.52, w * 0.52]) {
    for (const sz of [-0.78, 0, 0.78]) {
      wheels.push(makeWheel(rootPivot, sx, 0.36, sz, 0.36, 0.24, tireMat, rimMat));
    }
  }
  // Rotating turret on roof
  const turretPivot = new THREE.Group();
  turretPivot.position.set(0, 1.16, 0.12);
  addBox(turretPivot, improved ? 0.96 : 0.8, improved ? 0.42 : 0.34, improved ? 1.05 : 0.88, 0, 0.2, 0, armorMat);
  if (improved) {
    // Thermal optic pod + side smoke dischargers
    addBox(turretPivot, 0.26, 0.22, 0.28, -0.34, 0.48, 0.2, darkMetal);
    addBox(turretPivot, 0.18, 0.12, 0.08, -0.34, 0.48, 0.35, visorMat, false);
    addBox(turretPivot, 0.22, 0.16, 0.42, 0.54, 0.26, 0.05, darkMetal);
  }
  const weaponPivot = new THREE.Group();
  weaponPivot.position.set(0, 0.22, 0.36);
  if (improved) {
    // Twin autocannon barrels
    const bL = new THREE.Mesh(vCyl(0.05, 0.058, 1.25, 8), darkMetal);
    bL.rotation.x = Math.PI / 2;
    bL.position.set(-0.1, 0, 0.56);
    const bR = new THREE.Mesh(vCyl(0.05, 0.058, 1.25, 8), darkMetal);
    bR.rotation.x = Math.PI / 2;
    bR.position.set(0.1, 0, 0.56);
    weaponPivot.add(bL, bR);
  } else {
    const barrel = new THREE.Mesh(vCyl(0.06, 0.072, 1.08, 8), darkMetal);
    barrel.rotation.x = Math.PI / 2;
    barrel.position.set(0, 0, 0.48);
    weaponPivot.add(barrel);
  }
  const muzzlePoint = new THREE.Object3D();
  muzzlePoint.position.set(0, 0, improved ? 1.24 : 1.06);
  const muzzleFlash = makeFlash(improved ? 0x38bdf8 : 0xfde047, improved ? 0.34 : 0.28);
  muzzleFlash.position.copy(muzzlePoint.position);
  weaponPivot.add(muzzlePoint, muzzleFlash);
  turretPivot.add(weaponPivot);
  rootPivot.add(turretPivot);

  return {
    rootPivot,
    torsoPivot: turretPivot,
    headPivot: turretPivot,
    leftArmPivot: dummyPivot(),
    rightArmPivot: dummyPivot(),
    leftLegPivot: dummyPivot(),
    rightLegPivot: dummyPivot(),
    weaponPivot,
    muzzlePoint,
    muzzleFlash,
    weaponKind: 'none',
    isTank: true,
    turretPivot,
    wheels,
  };
}


export interface VtolRig {
  rootPivot: THREE.Group;
  /** Pitch and roll live here; heading lives on rootPivot. */
  bodyPivot: THREE.Group;
  /** Four vectored-thrust nozzles: rotation.x 0 = jet flight, -PI/2 = hover. */
  nozzles: THREE.Group[];
  /** Afterburner cones, children of the nozzles. */
  flames: THREE.Mesh[];
  /** Downward jet wash rings, shown while hovering. */
  washes: THREE.Mesh[];
  gunPivot: THREE.Group;
  muzzlePoint: THREE.Object3D;
}

/** Military VTOL strike jet with four swivel nozzles and a nose cannon. Nose points to +Z. */
export function createVtolModel(): VtolRig {
  const rootPivot = new THREE.Group();
  const bodyPivot = new THREE.Group();
  rootPivot.add(bodyPivot);
  const hull = new THREE.MeshStandardMaterial({ color: 0x59635a, roughness: 0.6, metalness: 0.35 });
  const dark = new THREE.MeshStandardMaterial({ color: 0x20252a, roughness: 0.45, metalness: 0.7 });
  const glass = new THREE.MeshStandardMaterial({ color: 0x1b3a4b, roughness: 0.12, metalness: 0.5 });
  const burn = new THREE.MeshBasicMaterial({ color: 0xffa040, transparent: true, opacity: 0.85, depthWrite: false });
  const washMat = new THREE.MeshBasicMaterial({ color: 0xbfdbfe, transparent: true, opacity: 0.22, depthWrite: false, side: THREE.DoubleSide });
  const add = (geo: THREE.BufferGeometry, m: THREE.Material, x: number, y: number, z: number, parent: THREE.Object3D = bodyPivot) => {
    const mesh = new THREE.Mesh(geo, m);
    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    parent.add(mesh);
    return mesh;
  };
  const box = (w: number, h: number, d: number) => new THREE.BoxGeometry(w, h, d);

  add(box(0.95, 0.72, 3.4), hull, 0, 0, 0); // fuselage
  const nose = add(new THREE.ConeGeometry(0.5, 1.1, 8), hull, 0, 0, 2.25);
  nose.rotation.x = Math.PI / 2;
  add(box(0.55, 0.34, 0.95), glass, 0, 0.47, 1.05); // canopy
  add(box(0.5, 0.2, 1.6), hull, 0, 0.44, -0.25); // spine
  for (const s of [-1, 1]) {
    const wing = add(box(1.9, 0.12, 1.05), hull, s * 1.35, 0.14, -0.25);
    wing.rotation.y = s * 0.24;
    add(box(0.12, 0.2, 0.75), dark, s * 2.28, 0.14, -0.5); // wingtip rail
    add(box(0.28, 0.3, 0.85), dark, s * 1.2, -0.12, -0.15); // missile pod
    const tail = add(box(0.9, 0.08, 0.55), hull, s * 0.75, 0.05, -1.75);
    tail.rotation.y = s * 0.3;
    const fin = add(box(0.08, 0.85, 0.65), hull, s * 0.38, 0.65, -1.6);
    fin.rotation.z = -s * 0.25;
  }

  const nozzles: THREE.Group[] = [];
  const flames: THREE.Mesh[] = [];
  const washes: THREE.Mesh[] = [];
  for (const [x, z] of [[-0.66, 0.75], [0.66, 0.75], [-0.66, -1.05], [0.66, -1.05]]) {
    const nozzle = new THREE.Group();
    nozzle.position.set(x, -0.12, z);
    bodyPivot.add(nozzle);
    const can = add(new THREE.CylinderGeometry(0.22, 0.27, 0.6, 10), dark, 0, 0, -0.12, nozzle);
    can.rotation.x = Math.PI / 2;
    const flame = add(new THREE.ConeGeometry(0.18, 1.0, 8), burn, 0, 0, -0.92, nozzle);
    flame.rotation.x = -Math.PI / 2;
    flame.castShadow = false;
    const wash = new THREE.Mesh(new THREE.RingGeometry(0.22, 0.55, 14), washMat);
    wash.rotation.x = -Math.PI / 2;
    wash.position.set(x, -1.7, z);
    wash.visible = false;
    bodyPivot.add(wash);
    nozzles.push(nozzle);
    flames.push(flame);
    washes.push(wash);
  }

  const gunPivot = new THREE.Group();
  gunPivot.position.set(0, -0.48, 1.75);
  bodyPivot.add(gunPivot);
  add(box(0.24, 0.22, 0.38), dark, 0, 0, 0, gunPivot);
  const barrel = add(new THREE.CylinderGeometry(0.055, 0.055, 0.9, 8), dark, 0, 0, 0.55, gunPivot);
  barrel.rotation.x = Math.PI / 2;
  const muzzlePoint = new THREE.Object3D();
  muzzlePoint.position.set(0, 0, 1.05);
  gunPivot.add(muzzlePoint);
  return { rootPivot, bodyPivot, nozzles, flames, washes, gunPivot, muzzlePoint };
}
