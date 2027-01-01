import * as THREE from 'three';
import type { R6Rig } from './models';
import { getToonMaterial, mergeTowerOutlines } from './materialKit';

const _vGeoCache = new Map<string, THREE.BufferGeometry>();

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
  _roughness = 0.65,
  _metalness = 0.15,
  _emissive = 0,
  _emissiveIntensity = 0
): THREE.MeshToonMaterial {
  return getToonMaterial({ color });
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
  pivot.userData.suspensionTravel = 0.06;
  pivot.userData.axleDamping = 8.0;
  pivot.userData.steeringAngle = THREE.MathUtils.degToRad(18);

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

  mergeTowerOutlines(rootPivot);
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
  addBox(torsoPivot, 1.84, 0.24, 3.60, 0, 0.48, 0, trim);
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

  mergeTowerOutlines(rootPivot);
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

/**
 * 8x8 Armored Wheeled IFV for Vanguard Assault Squad:
 * - Standard Stryker (`minigunVariant = false`): olive-drab hull, slatted side stowage rack,
 *   3 tall thin rear whip antennas, remote-controlled roof RWS autocannon turret.
 * - Minigun Stryker (`minigunVariant = true`): heavy olive-charcoal armored hull, chunky wheels,
 *   side gear packs & canvas rucksacks, bulky sloped armored roof turret with spinning rotary autocannon.
 */
export function createStrykerIFVModel(minigunVariant = false): R6Rig {
  const rootPivot = new THREE.Group();
  const hullMat = vMat(minigunVariant ? 0x2c332c : 0x5c6652, 0.72, 0.2);
  const armorMat = vMat(minigunVariant ? 0x3b4238 : 0x4b5643, 0.66, 0.26);
  const packMat = vMat(0x7c745c, 0.88, 0.05);
  const packDark = vMat(0x524c3c, 0.9, 0.04);
  const darkMetal = vMat(0x1b2024, 0.44, 0.68);
  const tireMat = vMat(0x181b1f, 0.88, 0.1);
  const rimMat = vMat(minigunVariant ? 0x3f433d : 0x626b55, 0.55, 0.35);
  const opticGlow = vMat(minigunVariant ? 0x4ade80 : 0xfbbf24, 0.2, 0.3, minigunVariant ? 0x22c55e : 0xf59e0b, 1.3);

  const w = minigunVariant ? 1.72 : 1.58;
  const h = minigunVariant ? 0.84 : 0.74;
  const d = minigunVariant ? 3.55 : 3.35;

  // Lower sloped armored hull tub + upper troop deck
  addBox(rootPivot, w * 0.92, 0.42, d * 0.92, 0, 0.58, 0, armorMat);
  addBox(rootPivot, w, h, d, 0, 0.96, -0.04, hullMat);

  // Sloped front nose beak armor (iconic Stryker profile)
  const noseUpper = addBox(rootPivot, w * 0.96, 0.24, 0.78, 0, 0.98, d * 0.5 + 0.18, hullMat);
  noseUpper.rotation.x = 0.28;
  const noseLower = addBox(rootPivot, w * 0.88, 0.42, 0.68, 0, 0.68, d * 0.5 + 0.16, armorMat);
  noseLower.rotation.x = -0.58;
  // Front brushguard / tow bar + headlights
  addBox(rootPivot, w * 0.82, 0.08, 0.1, 0, 0.88, d * 0.5 + 0.56, darkMetal);
  for (const sx of [-w * 0.32, w * 0.32]) {
    addBox(rootPivot, 0.16, 0.11, 0.08, sx, 0.96, d * 0.5 + 0.42, opticGlow, false);
  }

  // Rear vertical troop ramp & bumper corners
  addBox(rootPivot, w * 0.72, 0.66, 0.1, 0, 0.88, -d * 0.5 - 0.06, armorMat);
  addBox(rootPivot, w * 0.18, 0.54, 0.22, -w * 0.42, 0.86, -d * 0.5 - 0.1, packDark);
  addBox(rootPivot, w * 0.18, 0.54, 0.22, w * 0.42, 0.86, -d * 0.5 - 0.1, packDark);

  // Driver raised armored cupola hatch
  addBox(rootPivot, 0.46, 0.16, 0.52, -0.34, 1.38, 0.98, armorMat);
  addBox(rootPivot, 0.36, 0.08, 0.08, -0.34, 1.4, 1.24, opticGlow, false);

  if (minigunVariant) {
    // Stowed canvas gear packs & rucksacks along both flanks (matches photo)
    for (const sx of [-w * 0.55, w * 0.55]) {
      for (const [pz, ph, pl, pm] of [
        [-1.18, 0.42, 0.52, packMat],
        [-0.58, 0.36, 0.44, packDark],
        [-0.04, 0.4, 0.48, packMat],
        [0.48, 0.28, 0.36, packDark],
      ] as const) {
        addBox(rootPivot, 0.22, ph, pl, sx, 0.96, pz, pm);
      }
    }
    // Single tall rear comms whip antenna
    const ant = new THREE.Mesh(vCyl(0.016, 0.022, 1.85, 5), darkMetal);
    ant.position.set(w * 0.42, 2.22, -1.35);
    rootPivot.add(ant);
  } else {
    // Iconic horizontal slatted side stowage rack on rear flanks + 3 tall rear antennas
    for (const sx of [-w * 0.54, w * 0.54]) {
      addBox(rootPivot, 0.16, 0.26, 1.72, sx, 1.08, -0.78, armorMat);
      addBox(rootPivot, 0.18, 0.06, 1.64, sx, 1.16, -0.78, darkMetal);
      addBox(rootPivot, 0.18, 0.06, 1.64, sx, 1.0, -0.78, darkMetal);
    }
    const antSpecs: [number, number, number][] = [
      [-w * 0.44, -1.52, 1.3],
      [-w * 0.44, -1.2, 2.0],
      [w * 0.42, -0.92, 2.4],
    ];
    for (const [ax, az, ah] of antSpecs) {
      const ant = new THREE.Mesh(vCyl(0.014, 0.02, ah, 5), darkMetal);
      ant.position.set(ax, 1.34 + ah * 0.5, az);
      rootPivot.add(ant);
    }
  }

  // 8x8 wheels (4 axles per side)
  const wheels: THREE.Object3D[] = [];
  const wheelR = minigunVariant ? 0.43 : 0.4;
  const wheelW = minigunVariant ? 0.28 : 0.25;
  const wheelZs = [-1.18, -0.38, 0.42, 1.22];
  for (const sx of [-w * 0.54, w * 0.54]) {
    for (const wz of wheelZs) {
      wheels.push(makeWheel(rootPivot, sx, wheelR, wz, wheelR, wheelW, tireMat, rimMat));
    }
  }

  // Rotating roof turret
  const turretPivot = new THREE.Group();
  turretPivot.position.set(0, 1.36, minigunVariant ? -0.18 : 0.16);
  const weaponPivot = new THREE.Group();
  const armSpinners: THREE.Object3D[] = [];

  if (minigunVariant) {
    // Bulky sloped armored turret + rear bustle rack with strapped gear packs
    addBox(turretPivot, 1.18, 0.46, 1.48, 0, 0.24, 0, hullMat);
    const frontSlope = addBox(turretPivot, 1.02, 0.36, 0.52, 0, 0.24, 0.82, armorMat);
    frontSlope.rotation.x = 0.42;
    addBox(turretPivot, 1.08, 0.14, 0.72, 0, 0.54, -0.25, darkMetal);
    addBox(turretPivot, 0.62, 0.28, 0.48, -0.18, 0.68, -0.62, packMat);
    addBox(turretPivot, 0.42, 0.22, 0.42, 0.32, 0.64, -0.58, packDark);
    // Thermal optic sight + green accent stripe
    addBox(turretPivot, 0.26, 0.22, 0.28, -0.44, 0.56, 0.34, darkMetal);
    addBox(turretPivot, 0.18, 0.1, 0.08, -0.44, 0.56, 0.49, opticGlow, false);

    // Rotary autocannon cluster on front mount
    weaponPivot.position.set(0.08, 0.26, 0.92);
    const barrelSpin = new THREE.Group();
    const barrelLen = 1.68;
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2;
      const b = new THREE.Mesh(vCyl(0.036, 0.036, barrelLen, 6), darkMetal);
      b.rotation.x = Math.PI / 2;
      b.position.set(Math.cos(a) * 0.068, Math.sin(a) * 0.068, barrelLen * 0.5);
      barrelSpin.add(b);
    }
    const clamp = new THREE.Mesh(vCyl(0.115, 0.115, 0.14, 8), armorMat);
    clamp.rotation.x = Math.PI / 2;
    clamp.position.set(0, 0, barrelLen * 0.82);
    barrelSpin.add(clamp);
    weaponPivot.add(barrelSpin);
    armSpinners.push(barrelSpin);

    const muzzlePoint = new THREE.Object3D();
    muzzlePoint.position.set(0, 0, barrelLen + 0.08);
    const muzzleFlash = makeFlash(0x4ade80, 0.38);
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
      armSpinners,
    };
  } else {
    // Low-profile remote weapon station (RWS) turret + slim long barrel
    addBox(turretPivot, 0.34, 0.42, 0.34, 0, 0.21, 0, armorMat);
    addBox(turretPivot, 0.42, 0.22, 0.56, 0, 0.48, 0.04, hullMat);
    addBox(turretPivot, 0.22, 0.16, 0.24, -0.26, 0.44, 0.12, darkMetal);
    addBox(turretPivot, 0.16, 0.08, 0.06, -0.26, 0.44, 0.25, opticGlow, false);

    weaponPivot.position.set(0, 0.5, 0.28);
    const barrel = new THREE.Mesh(vCyl(0.036, 0.048, 1.48, 8), darkMetal);
    barrel.rotation.x = Math.PI / 2;
    barrel.position.set(0, 0, 0.7);
    weaponPivot.add(barrel);

    const muzzlePoint = new THREE.Object3D();
    muzzlePoint.position.set(0, 0, 1.48);
    const muzzleFlash = makeFlash(0xfde047, 0.28);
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
}

/**
 * Desert-tan 4x4 heavy armored MRAP / Guntruck matching the attached MRAP reference.
 * - guntruck = false: Assault Ramming Truck (heavy front winch bumper, twin whip antennas, roof hatch/optic)
 * - guntruck = true: Shredder Minigun Guntruck (roof RWS turret w/ twin spinning 6-barrel rotary miniguns!)
 */
export function createAssaultMRAPModel(guntruck = false): R6Rig {
  const rootPivot = new THREE.Group();
  const hullMat = vMat(guntruck ? 0xc2a26b : 0xb99a64, 0.72, 0.14);
  const armorDark = vMat(0x5b503c, 0.65, 0.25);
  const chassisMat = vMat(0x282620, 0.72, 0.4);
  const darkMetal = vMat(0x1b1e22, 0.45, 0.65);
  const glassMat = vMat(0x16222c, 0.15, 0.5);
  const tireMat = vMat(0x16191d, 0.9, 0.12);
  const rimMat = vMat(0x9a8255, 0.55, 0.35);
  const hlMat = vMat(0xfef08a, 0.14, 0.1, 0xfbbf24, 1.4);
  const tlMat = vMat(0xef4444, 0.16, 0.1, 0xdc2626, 1.3);

  // Heavy V-hull underbody & front bumper winch
  addBox(rootPivot, 1.88, 0.36, 4.18, 0, 0.64, 0, chassisMat);
  addBox(rootPivot, 2.16, 0.34, 0.32, 0, 0.72, 2.12, guntruck ? darkMetal : armorDark);
  // Tow shackles + center winch cable drum on front bumper
  addBox(rootPivot, 0.48, 0.2, 0.22, 0, 0.72, 2.26, darkMetal);
  for (const sx of [-0.66, 0.66]) {
    addBox(rootPivot, 0.14, 0.16, 0.2, sx, 0.68, 2.28, darkMetal);
  }

  // Tall armored louvered engine hood & grille
  addBox(rootPivot, 1.98, 0.72, 1.24, 0, 1.18, 1.44, hullMat);
  addBox(rootPivot, 1.38, 0.48, 0.08, 0, 1.18, 2.08, armorDark);
  for (let i = 0; i < 4; i++) {
    addBox(rootPivot, 1.24, 0.05, 0.06, 0, 1.0 + i * 0.12, 2.12, darkMetal, false);
  }
  // Headlights & turn signals
  for (const sx of [-0.8, 0.8]) {
    addBox(rootPivot, 0.26, 0.16, 0.08, sx, 0.96, 2.08, hlMat, false);
    addBox(rootPivot, 0.24, 0.14, 0.08, sx, 1.06, -2.06, tlMat, false);
  }

  // Armored tall crew cabin
  addBox(rootPivot, 2.12, 1.26, 2.86, 0, 1.46, -0.58, hullMat);
  // Twin-pane armored windshield + armored side windows + door seams
  for (const sx of [-0.46, 0.46]) {
    addBox(rootPivot, 0.72, 0.46, 0.08, sx, 1.72, 0.87, glassMat, false);
  }
  addBox(rootPivot, 0.1, 0.5, 0.1, 0, 1.72, 0.87, armorDark, false);
  for (const sx of [-1, 1]) {
    addBox(rootPivot, 0.08, 0.34, 0.58, sx * 1.07, 1.72, 0.22, glassMat, false);
    addBox(rootPivot, 0.08, 0.34, 0.58, sx * 1.07, 1.72, -0.92, glassMat, false);
    // Heavy side steps & armored wheel arches
    addBox(rootPivot, 0.18, 0.08, 1.42, sx * 1.12, 0.62, 0.04, armorDark, false);
    addBox(rootPivot, 0.14, 0.32, 0.98, sx * 1.08, 0.92, 1.32, armorDark);
    addBox(rootPivot, 0.14, 0.32, 0.98, sx * 1.08, 0.92, -1.32, armorDark);
  }
  // Rear twin armored hatch + spare gear rack
  addBox(rootPivot, 1.66, 0.98, 0.12, 0, 1.42, -2.02, armorDark);

  // Twin tall whip antennas (iconic MRAP silhouette from reference photo!)
  for (const [ax, az, ah] of [[-0.96, 0.62, 2.35], [0.96, -1.78, 2.55], [-0.72, -1.78, 2.15]] as Array<[number, number, number]>) {
    const whip = new THREE.Mesh(vCyl(0.016, 0.026, ah, 5), darkMetal);
    whip.position.set(ax, 2.08 + ah * 0.5, az);
    rootPivot.add(whip);
  }

  // 4 chunky off-road MRAP wheels
  const wR = 0.54;
  const wheels: THREE.Object3D[] = [
    makeWheel(rootPivot, -1.04, wR, 1.32, wR, 0.44, tireMat, rimMat),
    makeWheel(rootPivot, 1.04, wR, 1.32, wR, 0.44, tireMat, rimMat),
    makeWheel(rootPivot, -1.04, wR, -1.32, wR, 0.44, tireMat, rimMat),
    makeWheel(rootPivot, 1.04, wR, -1.32, wR, 0.44, tireMat, rimMat),
  ];

  // Roof turret pivot (mounted cleanly at y = 2.08)
  const turretPivot = new THREE.Group();
  turretPivot.position.set(0, 2.08, -0.35);
  rootPivot.add(turretPivot);

  const weaponPivot = new THREE.Group();
  turretPivot.add(weaponPivot);

  if (guntruck) {
    // Shredder Minigun Guntruck: Armored RWS housing + twin 6-barrel spinning rotary miniguns!
    addBox(turretPivot, 1.06, 0.34, 1.12, 0, 0.17, 0, armorDark);
    addBox(turretPivot, 0.96, 0.48, 0.86, 0, 0.52, -0.06, darkMetal);
    addBox(turretPivot, 0.24, 0.2, 0.22, 0, 0.84, 0.22, vMat(0x22d3ee, 0.15, 0.25, 0x06b6d4, 1.8), false);
    // Twin side ammo drums
    for (const sx of [-0.62, 0.62]) {
      const drum = new THREE.Mesh(vCyl(0.22, 0.22, 0.42, 8), hullMat);
      drum.rotation.z = Math.PI / 2;
      drum.position.set(sx, 0.48, -0.1);
      turretPivot.add(drum);
    }

    weaponPivot.position.set(0, 0.54, 0.5);
    const armSpinners: THREE.Object3D[] = [];
    for (const sx of [-0.34, 0.34]) {
      addBox(weaponPivot, 0.24, 0.22, 0.52, sx, 0, 0.04, darkMetal);
      const spinner = new THREE.Group();
      spinner.position.set(sx, 0, 0.32);
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const brl = new THREE.Mesh(vCyl(0.028, 0.028, 1.38, 6), darkMetal);
        brl.rotation.x = Math.PI / 2;
        brl.position.set(Math.cos(a) * 0.072, Math.sin(a) * 0.072, 0.62);
        spinner.add(brl);
      }
      weaponPivot.add(spinner);
      armSpinners.push(spinner);
    }

    const muzzlePoint = new THREE.Object3D();
    muzzlePoint.position.set(0, 0, 1.62);
    const muzzleFlash = makeFlash(0xfde047, 0.46);
    muzzleFlash.position.copy(muzzlePoint.position);
    weaponPivot.add(muzzlePoint, muzzleFlash);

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
      armSpinners,
    };
  } else {
    // Assault Ramming Truck: armored roof CROWS housing + heavy front ramming plow bumper
    addBox(rootPivot, 2.38, 0.48, 0.38, 0, 0.62, 2.34, darkMetal);
    addBox(rootPivot, 2.32, 0.14, 0.14, 0, 0.88, 2.46, vMat(0xf59e0b, 0.45, 0.2), false);
    addBox(turretPivot, 0.78, 0.34, 0.78, 0, 0.17, 0, armorDark);
    addBox(turretPivot, 0.34, 0.24, 0.32, 0, 0.42, 0.06, darkMetal);
    const muzzlePoint = new THREE.Object3D();
    muzzlePoint.position.set(0, 0.4, 0.3);
    const muzzleFlash = makeFlash(0xfde047, 0.2);
    muzzleFlash.position.copy(muzzlePoint.position);
    weaponPivot.add(muzzlePoint, muzzleFlash);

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
      isTank: false,
      turretPivot,
      wheels,
    };
  }
}

/**
 * M1A2 Abrams MBT / M1A2 SEPv3 Hullbuster MBT (desert-tan heavy NATO armor,
 * sloped wedge turret cheeks, bustle rack, 120mm gun, Trophy APS pods & CROWS RWS on SEPv3).
 */
export function createAbramsMBTModel(sepv3 = false): R6Rig {
  const rootPivot = new THREE.Group();
  const torsoPivot = new THREE.Group();
  torsoPivot.position.set(0, 0.6, 0);
  rootPivot.add(torsoPivot);

  const hullMat = vMat(sepv3 ? 0x4b5346 : 0xbca26b, 0.68, 0.22);
  const armorMat = vMat(sepv3 ? 0x373e33 : 0xa68c57, 0.62, 0.28);
  const treadMat = vMat(0x16191d, 0.9, 0.15);
  const darkMetal = vMat(0x1d2228, 0.42, 0.68);
  const accentMat = vMat(sepv3 ? 0xdc2626 : 0xd97706, 0.35, 0.35);
  const opticGlow = vMat(sepv3 ? 0x22d3ee : 0xfde68a, 0.12, 0.3, sepv3 ? 0x06b6d4 : 0xf59e0b, 1.5);
  const hubMat = vMat(0x52525b, 0.4, 0.65);

  const w = sepv3 ? 2.66 : 2.42;
  const l = sepv3 ? 4.35 : 4.02;

  // Low wide sloped Abrams chassis
  addBox(torsoPivot, w * 0.82, 0.78, l, 0, 0.18, 0, hullMat);
  // Sloped front glacis plate
  const glacis = addBox(torsoPivot, w * 0.84, 0.38, 0.96, 0, 0.24, l * 0.48, armorMat);
  glacis.rotation.x = 0.28;
  // Side ballistic skirts & 7 road wheel hubs per side
  for (const sx of [-1, 1]) {
    addBox(torsoPivot, 0.52, 0.64, l * 1.01, sx * (w * 0.44), -0.14, 0, treadMat);
    addBox(torsoPivot, 0.18, 0.48, l * 0.96, sx * (w * 0.52), 0.14, 0, armorMat);
    for (let i = 0; i < 7; i++) {
      const wz = -l * 0.4 + (i / 6) * l * 0.8;
      const hub = new THREE.Mesh(vCyl(0.22, 0.22, 0.14, 8), hubMat);
      hub.rotation.z = Math.PI / 2;
      hub.position.set(sx * (w * 0.48), -0.22, wz);
      torsoPivot.add(hub);
    }
    if (sepv3) {
      // Heavy TUSK reactive armor ERA tiles along flanks
      for (const rz of [-1.25, -0.45, 0.35, 1.15]) {
        addBox(torsoPivot, 0.22, 0.38, 0.58, sx * (w * 0.56), 0.16, rz, darkMetal);
        addBox(torsoPivot, 0.06, 0.12, 0.54, sx * (w * 0.61), 0.24, rz, accentMat, false);
      }
    }
    addBox(torsoPivot, 0.24, 0.14, 0.08, sx * 0.82, 0.42, l * 0.49, opticGlow, false);
  }

  // Iconic wide wedge Abrams turret
  const turretPivot = new THREE.Group();
  turretPivot.position.set(0, 0.66, -0.18);
  torsoPivot.add(turretPivot);
  addBox(turretPivot, sepv3 ? 2.24 : 2.04, 0.68, sepv3 ? 2.78 : 2.52, 0, 0.34, 0, armorMat);
  // Sloped frontal wedge cheeks
  for (const sx of [-1, 1]) {
    const cheek = addBox(turretPivot, 0.72, 0.58, 0.66, sx * 0.68, 0.34, 1.18, hullMat);
    cheek.rotation.y = sx * -0.28;
    // Smoke dischargers
    addBox(turretPivot, 0.24, 0.24, 0.34, sx * 1.1, 0.36, 0.58, darkMetal);
    if (sepv3) {
      // Trophy APS radar panels & interceptor pods
      addBox(turretPivot, 0.28, 0.38, 0.58, sx * 1.24, 0.42, -0.18, darkMetal);
      addBox(turretPivot, 0.12, 0.18, 0.18, sx * 1.36, 0.46, -0.05, accentMat, false);
    }
  }
  // Rear bustle stowage rack & twin tall antennas
  addBox(turretPivot, 1.96, 0.36, 0.66, 0, 0.36, -1.56, darkMetal);
  addBox(turretPivot, 0.03, 1.45, 0.03, -0.84, 1.28, -1.24, darkMetal, false);
  addBox(turretPivot, 0.03, 1.22, 0.03, 0.84, 1.16, -1.24, darkMetal, false);
  // Commander CITV sight + loader hatch + SEPv3 CROWS RWS minigun
  const cup = new THREE.Mesh(vCyl(0.3, 0.34, 0.24, 8), darkMetal);
  cup.position.set(-0.5, 0.78, -0.2);
  turretPivot.add(cup);
  addBox(turretPivot, 0.32, 0.24, 0.24, 0.56, 0.78, 0.46, opticGlow, false);
  if (sepv3) {
    addBox(turretPivot, 0.42, 0.34, 0.52, -0.5, 1.02, -0.2, darkMetal);
    const crowsBrl = new THREE.Mesh(vCyl(0.035, 0.04, 0.92, 6), darkMetal);
    crowsBrl.rotation.x = Math.PI / 2;
    crowsBrl.position.set(-0.5, 1.04, 0.32);
    turretPivot.add(crowsBrl);
  }

  // Long 120mm smoothbore M256 gun with thermal shroud, bore evacuator & muzzle reference sensor
  const weaponPivot = new THREE.Group();
  weaponPivot.position.set(0, 0.34, 1.22);
  turretPivot.add(weaponPivot);
  const brlLen = sepv3 ? 3.2 : 2.8;
  const brl = new THREE.Mesh(vCyl(0.125, 0.165, brlLen, 10), sepv3 ? darkMetal : hullMat);
  brl.rotation.x = Math.PI / 2;
  brl.position.set(0, 0, brlLen * 0.5);
  brl.castShadow = true;
  const fume = new THREE.Mesh(vCyl(0.22, 0.22, 0.52, 10), darkMetal);
  fume.rotation.x = Math.PI / 2;
  fume.position.set(0, 0, brlLen * 0.54);
  weaponPivot.add(brl, fume);
  if (sepv3) {
    addBox(weaponPivot, 0.38, 0.26, 0.36, 0, 0, brlLen - 0.1, darkMetal);
    addBox(weaponPivot, 0.12, 0.12, 0.58, 0, 0.18, 1.15, accentMat, false);
  }

  // Coaxial MG
  const mg = new THREE.Mesh(vCyl(0.045, 0.05, 1.0, 6), darkMetal);
  mg.rotation.x = Math.PI / 2;
  mg.position.set(0.46, 0.06, 0.5);
  weaponPivot.add(mg);
  const coaxMuzzle = new THREE.Object3D();
  coaxMuzzle.position.set(0.46, 0.06, 1.05);
  weaponPivot.add(coaxMuzzle);

  const muzzlePoint = new THREE.Object3D();
  muzzlePoint.position.set(0, 0, brlLen + 0.16);
  weaponPivot.add(muzzlePoint);
  const muzzleFlash = makeFlash(sepv3 ? 0xfbbf24 : 0xf97316, sepv3 ? 0.68 : 0.54);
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
 * Armored Gangster Interceptor (Duke O'Death-style matte-black muscle car) for Hideout Lv. 4/5.
 * Features heavy steel push-bar ram, exposed chrome supercharger blower + black intake scoop,
 * slatted armored windshield & side louver slits, external roll-cage bars, 4 roof spotlights,
 * side exhaust rocker pipes, and 4 rotating muscle wheels.
 */
export function createArmoredInterceptorModel(supercharged = false): R6Rig {
  const rootPivot = new THREE.Group();
  const torsoPivot = new THREE.Group();
  torsoPivot.position.set(0, 0.44, 0);
  rootPivot.add(torsoPivot);

  const matteBlack = vMat(supercharged ? 0x111317 : 0x191b1f, 0.68, 0.28);
  const armorPlate = vMat(supercharged ? 0x20242c : 0x262930, 0.56, 0.42);
  const cageMat = vMat(0x14161a, 0.45, 0.55);
  const chromeMat = vMat(0xcbd5e1, 0.18, 0.9);
  const darkMetal = vMat(0x272a30, 0.4, 0.68);
  const tireMat = vMat(0x0f1114, 0.92, 0.08);
  const rimMat = vMat(0x64748b, 0.35, 0.72);
  const accentMat = vMat(supercharged ? 0xdc2626 : 0xb91c1c, 0.35, 0.3);
  const spotGlow = vMat(0xfef9c3, 0.08, 0.2, 0xfef08a, supercharged ? 2.4 : 1.9);
  const tailGlow = vMat(0xef4444, 0.12, 0.2, 0xdc2626, 1.5);
  const blowerGlow = vMat(0xf97316, 0.12, 0.2, 0xea580c, 1.8);

  // Low aggressive muscle car main body
  addBox(torsoPivot, 1.98, 0.58, 4.3, 0, 0.24, 0, matteBlack);
  // Sculpted wide fenders / flared hips
  for (const sx of [-1, 1]) {
    addBox(torsoPivot, 0.22, 0.44, 1.05, sx * 1.0, 0.2, 1.32, matteBlack);
    addBox(torsoPivot, 0.26, 0.48, 1.15, sx * 1.02, 0.22, -1.28, matteBlack);
    // Side exhaust rocker pipes
    const pipe = new THREE.Mesh(vCyl(0.06, 0.06, 1.95, 6), darkMetal);
    pipe.rotation.x = Math.PI / 2;
    pipe.position.set(sx * 1.02, -0.02, -0.05);
    torsoPivot.add(pipe);
    // Small crimson syndicate badge on front fender
    addBox(torsoPivot, 0.03, 0.09, 0.16, sx * 1.0, 0.38, 0.78, accentMat, false);
    // Taillights
    addBox(torsoPivot, 0.48, 0.12, 0.06, sx * 0.62, 0.34, -2.16, tailGlow, false);
    // Slatted headlights behind grille
    addBox(torsoPivot, 0.34, 0.12, 0.06, sx * 0.66, 0.26, 2.15, spotGlow, false);
  }
  // Hood deck slightly raised
  addBox(torsoPivot, 1.72, 0.12, 1.48, 0, 0.56, 1.18, armorPlate);
  // Heavy front steel push-bar ram bumper
  addBox(torsoPivot, 1.74, 0.22, 0.24, 0, 0.12, 2.26, darkMetal);
  for (const sx of [-0.52, 0.52]) {
    const upright = addBox(torsoPivot, 0.12, 0.62, 0.18, sx, 0.28, 2.34, cageMat);
    upright.rotation.x = -0.14;
  }
  addBox(torsoPivot, 1.32, 0.1, 0.1, 0, 0.44, 2.38, cageMat);
  addBox(torsoPivot, 1.32, 0.1, 0.1, 0, 0.18, 2.4, cageMat);
  if (supercharged) {
    // Crimson ramming bar on Lv. 5 Supercharged Interceptor
    addBox(torsoPivot, 1.88, 0.14, 0.16, 0, 0.3, 2.44, accentMat);
  }

  // Exposed chrome supercharger blower + intake scoop rising through hood
  addBox(torsoPivot, 0.66, 0.06, 0.76, 0, 0.62, 1.16, cageMat, false);
  addBox(torsoPivot, 0.48, 0.28, 0.56, 0, 0.72, 1.16, chromeMat);
  for (const sx of [-0.18, 0.18]) {
    addBox(torsoPivot, 0.12, 0.22, 0.48, sx, 0.72, 1.16, darkMetal, false);
  }
  addBox(torsoPivot, 0.54, 0.2, 0.68, 0, 0.94, 1.18, matteBlack);
  // Butterfly intake scoop mouth (glowing orange on Supercharged Lv. 5)
  addBox(torsoPivot, 0.44, 0.12, 0.06, 0, 0.94, 1.52, supercharged ? blowerGlow : darkMetal, false);
  if (supercharged) {
    for (const sx of [-0.3, 0.3]) {
      addBox(torsoPivot, 0.08, 0.14, 0.42, sx, 0.84, 1.12, accentMat, false);
    }
  }

  // Low armored fastback cabin with sloped windshield & side louvers
  addBox(torsoPivot, 1.66, 0.5, 1.52, 0, 0.76, -0.32, matteBlack);
  // Sloped armored windshield visor + narrow viewport slits
  const visor = addBox(torsoPivot, 1.62, 0.42, 0.16, 0, 0.76, 0.46, armorPlate);
  visor.rotation.x = -0.58;
  for (const sx of [-0.42, 0.42]) {
    const slit = addBox(torsoPivot, 0.44, 0.09, 0.06, sx, 0.78, 0.54, supercharged ? accentMat : darkMetal, false);
    slit.rotation.x = -0.58;
  }
  // Slatted armored side window louvers
  for (const sx of [-1, 1]) {
    for (let i = 0; i < 4; i++) {
      addBox(torsoPivot, 0.06, 0.055, 0.88, sx * 0.84, 0.66 + i * 0.09, -0.26, armorPlate, false);
    }
  }
  // Sloped armored fastback rear deck
  const fastback = addBox(torsoPivot, 1.68, 0.38, 1.18, 0, 0.66, -1.42, matteBlack);
  fastback.rotation.x = 0.28;
  if (supercharged) {
    addBox(torsoPivot, 1.78, 0.14, 0.26, 0, 0.64, -2.06, accentMat);
  }

  // External tubular roll-cage bars curving over windshield, roof & fastback
  for (const sx of [-0.78, 0, 0.78]) {
    if (sx !== 0) {
      addBox(torsoPivot, 0.07, 0.07, 1.58, sx, 1.04, -0.32, cageMat, false);
      const aPillar = addBox(torsoPivot, 0.07, 0.56, 0.07, sx, 0.8, 0.52, cageMat, false);
      aPillar.rotation.x = -0.58;
    } else {
      const spine = addBox(torsoPivot, 0.08, 0.58, 0.08, 0, 0.8, 0.54, cageMat, false);
      spine.rotation.x = -0.58;
    }
  }
  addBox(torsoPivot, 1.72, 0.09, 0.09, 0, 1.06, -0.84, cageMat, false);
  for (const sx of [-0.72, 0.72]) {
    const rStrut = addBox(torsoPivot, 0.08, 0.08, 1.05, sx, 0.84, -1.36, cageMat, false);
    rStrut.rotation.x = 0.42;
  }

  // 4 rectangular roof spotlights on overhead steel light bar
  addBox(torsoPivot, 1.24, 0.07, 0.12, 0, 1.14, -0.46, cageMat, false);
  for (const lx of [-0.46, -0.15, 0.15, 0.46]) {
    addBox(torsoPivot, 0.2, 0.13, 0.14, lx, 1.22, -0.42, darkMetal, false);
    addBox(torsoPivot, 0.16, 0.09, 0.04, lx, 1.22, -0.34, spotGlow, false);
  }

  // 4 chunky matte-black muscle wheels
  const wheels: THREE.Object3D[] = [];
  const wheelCoords: [number, number][] = [
    [-0.98, 1.32],
    [0.98, 1.32],
    [-1.02, -1.28],
    [1.02, -1.28],
  ];
  for (const [wx, wz] of wheelCoords) {
    const wPivot = new THREE.Group();
    wPivot.position.set(wx, -0.06, wz);
    const tire = new THREE.Mesh(vCyl(0.4, 0.4, 0.34, 12), tireMat);
    tire.rotation.z = Math.PI / 2;
    tire.castShadow = true;
    const rim = new THREE.Mesh(vCyl(0.24, 0.24, 0.36, 8), rimMat);
    rim.rotation.z = Math.PI / 2;
    const hub = new THREE.Mesh(vCyl(0.09, 0.09, 0.39, 6), supercharged ? accentMat : chromeMat);
    hub.rotation.z = Math.PI / 2;
    wPivot.add(tire, rim, hub);
    rootPivot.add(wPivot);
    wheels.push(wPivot);
  }

  // Drive-by firing point from the armored side slit / roof
  const weaponPivot = new THREE.Group();
  weaponPivot.position.set(0.56, 0.78, 0.2);
  torsoPivot.add(weaponPivot);
  const muzzlePoint = new THREE.Object3D();
  muzzlePoint.position.set(0, 0, 0.65);
  weaponPivot.add(muzzlePoint);
  const muzzleFlash = makeFlash(supercharged ? 0xf97316 : 0xfde047, supercharged ? 0.34 : 0.26);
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
    wheels,
    weaponKind: 'none',
    isTank: false,
  };
}



