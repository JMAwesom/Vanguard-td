import * as THREE from 'three';
import { applyTowerCelOutlines, getToonMaterial } from './materialKit';
import { disposeObject3D, type AAGunnerRig, type R6Rig } from './models';

export interface RoleUpgradeCallbacks {
  onSwapRig: () => void;
  onSound: (kind: 'equip_click' | 'crate_land' | 'weld_sparks') => void;
  onSparks: (x: number, y: number, z: number, color: number, count: number) => void;
  onDust: (x: number, y: number, z: number) => void;
  onBuilderCrew: (x: number, y: number, z: number, duration: number) => void;
}

export interface RangerAnimState {
  kind: 'ranger_rack_jog';
  towerId: number;
  towerGroup: THREE.Group;
  getRig: () => R6Rig | undefined;
  postX: number;
  postY: number;
  postZ: number;
  postYaw: number;
  targetX: number;
  targetY: number;
  targetZ: number;
  tempCrate: THREE.Group | null;
  phase: 'to_rack' | 'equip' | 'to_post';
  elapsed: number;
  toRackDur: number;
  equipDur: number;
  toPostDur: number;
  swapped: boolean;
  liveWorldX: number;
  liveWorldY: number;
  liveWorldZ: number;
  strideDist: number;
  callbacks: RoleUpgradeCallbacks;
}

export interface SniperAnimState {
  kind: 'sniper_care_package';
  towerId: number;
  towerGroup: THREE.Group;
  getRig: () => R6Rig | undefined;
  postX: number;
  postY: number;
  postZ: number;
  postYaw: number;
  crateX: number;
  crateY: number;
  crateZ: number;
  crateGroup: THREE.Group;
  chuteGroup: THREE.Group;
  lidPivot: THREE.Group;
  phase: 'drop' | 'open' | 'equip' | 'settle';
  elapsed: number;
  swapped: boolean;
  touchdownFired: boolean;
  liveWorldX: number;
  liveWorldY: number;
  liveWorldZ: number;
  callbacks: RoleUpgradeCallbacks;
}

export interface AAAnimState {
  kind: 'aa_modular_swap';
  mode: 'build_base' | 'swap_module';
  towerId: number;
  towerGroup: THREE.Group;
  getRig: () => AAGunnerRig | undefined;
  baseX: number;
  baseY: number;
  baseZ: number;
  baseYaw: number;
  oldActor: THREE.Object3D | null;
  oldWeaponRestPos: THREE.Vector3;
  oldWeaponRestRotX: number;
  newWeaponRestY: number;
  elapsed: number;
  sparksFired: boolean;
  calibrateStart: number;
  totalDuration: number;
  callbacks: RoleUpgradeCallbacks;
}

export type ActiveRoleUpgradeAnim = RangerAnimState | SniperAnimState | AAAnimState;

const _crateGeoCache = new Map<string, THREE.BufferGeometry>();

function sharedBox(w: number, h: number, d: number): THREE.BoxGeometry {
  const k = `b_${w}_${h}_${d}`;
  let g = _crateGeoCache.get(k) as THREE.BoxGeometry | undefined;
  if (!g) {
    g = new THREE.BoxGeometry(w, h, d);
    g.userData.shared = true;
    _crateGeoCache.set(k, g);
  }
  return g;
}

function sharedCyl(rt: number, rb: number, h: number, seg = 8): THREE.CylinderGeometry {
  const k = `c_${rt}_${rb}_${h}_${seg}`;
  let g = _crateGeoCache.get(k) as THREE.CylinderGeometry | undefined;
  if (!g) {
    g = new THREE.CylinderGeometry(rt, rb, h, seg);
    g.userData.shared = true;
    _crateGeoCache.set(k, g);
  }
  return g;
}

function easeOutCubic(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return 1 - (1 - c) * (1 - c) * (1 - c);
}

function easeInOutQuad(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return c < 0.5 ? 2 * c * c : 1 - (-2 * c + 2) * (-2 * c + 2) / 2;
}

/** Temporary field weapon crate for Ranger swaps when no Supply Truck is on the map. */
export function buildTempWeaponCrate(): THREE.Group {
  const g = new THREE.Group();
  const olive = getToonMaterial({ color: 0x4b5c3f });
  const dark = getToonMaterial({ color: 0x1e2529 });
  const brass = getToonMaterial({ color: 0xd99026 });

  const body = new THREE.Mesh(sharedBox(1.18, 0.56, 0.62), olive);
  body.position.y = 0.28;
  body.castShadow = true;
  body.receiveShadow = true;
  g.add(body);

  const rim = new THREE.Mesh(sharedBox(1.24, 0.08, 0.68), dark);
  rim.position.y = 0.56;
  g.add(rim);

  // Side rifle rack brackets
  for (const sx of [-0.36, 0.36]) {
    const latch = new THREE.Mesh(sharedBox(0.1, 0.16, 0.08), brass);
    latch.position.set(sx, 0.44, 0.33);
    g.add(latch);
  }

  // Visible spare gun silhouette resting on open rack
  const spareBarrel = new THREE.Mesh(sharedBox(0.92, 0.08, 0.1), dark);
  spareBarrel.position.set(0, 0.64, 0);
  g.add(spareBarrel);
  const spareStock = new THREE.Mesh(sharedBox(0.28, 0.12, 0.11), olive);
  spareStock.position.set(-0.32, 0.62, 0);
  g.add(spareStock);

  applyTowerCelOutlines(g);
  return g;
}

/** Parachute Care Package / Pelican Sniper Case for Recon Sniper cliffTopY drops. */
export function buildPelicanCarePackage(): {
  crateGroup: THREE.Group;
  chuteGroup: THREE.Group;
  lidPivot: THREE.Group;
} {
  const crateGroup = new THREE.Group();
  const caseMat = getToonMaterial({ color: 0x3b444b });
  const tanMat = getToonMaterial({ color: 0x7c6f52 });
  const latchMat = getToonMaterial({ color: 0xd99026 });
  const foamMat = getToonMaterial({ color: 0x1a1e22 });
  const canopyMat = getToonMaterial({ color: 0xd9cbb0, side: THREE.DoubleSide });
  const cordMat = getToonMaterial({ color: 0x2a2f33 });

  // Pelican base shell
  const base = new THREE.Mesh(sharedBox(1.38, 0.32, 0.56), caseMat);
  base.position.y = 0.16;
  base.castShadow = true;
  base.receiveShadow = true;
  crateGroup.add(base);

  // Interior foam tray visible when opened
  const foam = new THREE.Mesh(sharedBox(1.24, 0.08, 0.44), foamMat);
  foam.position.y = 0.3;
  crateGroup.add(foam);

  // Corner bumper ribs
  for (const sx of [-0.56, 0.56]) {
    const rib = new THREE.Mesh(sharedBox(0.14, 0.34, 0.6), tanMat);
    rib.position.set(sx, 0.17, 0);
    crateGroup.add(rib);
  }
  for (const sx of [-0.34, 0.34]) {
    const latch = new THREE.Mesh(sharedBox(0.12, 0.12, 0.06), latchMat);
    latch.position.set(sx, 0.28, 0.3);
    crateGroup.add(latch);
  }

  // Hinged Pelican lid
  const lidPivot = new THREE.Group();
  lidPivot.position.set(0, 0.32, -0.28);
  const lid = new THREE.Mesh(sharedBox(1.4, 0.16, 0.58), caseMat);
  lid.position.set(0, 0.08, 0.29);
  lid.castShadow = true;
  lidPivot.add(lid);
  const stripe = new THREE.Mesh(sharedBox(1.06, 0.04, 0.16), latchMat);
  stripe.position.set(0, 0.17, 0.29);
  lidPivot.add(stripe);
  crateGroup.add(lidPivot);

  applyTowerCelOutlines(crateGroup);

  // Parachute canopy + 4 harness cords attached above the case
  const chuteGroup = new THREE.Group();
  chuteGroup.position.set(0, 2.35, 0);
  const domeGeo = new THREE.SphereGeometry(1.18, 12, 6, 0, Math.PI * 2, 0, Math.PI * 0.46);
  const dome = new THREE.Mesh(domeGeo, canopyMat);
  dome.castShadow = true;
  chuteGroup.add(dome);
  for (const [cx, cz] of [[-0.55, -0.22], [0.55, -0.22], [-0.55, 0.22], [0.55, 0.22]]) {
    const cord = new THREE.Mesh(sharedCyl(0.014, 0.014, 2.25, 4), cordMat);
    cord.position.set(cx * 0.65, -1.02, cz * 0.65);
    cord.rotation.z = cx * 0.28;
    cord.rotation.x = -cz * 0.28;
    chuteGroup.add(cord);
  }
  crateGroup.add(chuteGroup);

  return { crateGroup, chuteGroup, lidPivot };
}

function setFadeOpacity(obj: THREE.Object3D, alpha: number) {
  const clamped = Math.max(0, Math.min(1, alpha));
  obj.scale.setScalar(Math.max(0.05, 0.2 + clamped * 0.8));
}

export class RoleUpgradeAnimManager {
  private anims: ActiveRoleUpgradeAnim[] = [];

  public isAnimating(towerId: number): boolean {
    for (let i = 0; i < this.anims.length; i++) {
      if (this.anims[i].towerId === towerId) return true;
    }
    return false;
  }

  public getLiveShadowPos(towerId: number): { x: number; y: number; z: number } | null {
    for (let i = 0; i < this.anims.length; i++) {
      const a = this.anims[i];
      if (a.towerId === towerId) {
        if (a.kind === 'ranger_rack_jog') {
          return { x: a.liveWorldX, y: a.liveWorldY, z: a.liveWorldZ };
        }
        if (a.kind === 'sniper_care_package') {
          return { x: a.liveWorldX, y: a.liveWorldY, z: a.liveWorldZ };
        }
      }
    }
    return null;
  }

  public cancelForTower(towerId: number, scene: THREE.Scene, finishSwap = true): void {
    for (let i = this.anims.length - 1; i >= 0; i--) {
      const a = this.anims[i];
      if (a.towerId !== towerId) continue;
      this.cleanupAnim(a, scene, finishSwap);
      this.anims.splice(i, 1);
    }
  }

  public clear(scene: THREE.Scene): void {
    for (let i = 0; i < this.anims.length; i++) {
      this.cleanupAnim(this.anims[i], scene, false);
    }
    this.anims.length = 0;
  }

  private cleanupAnim(a: ActiveRoleUpgradeAnim, scene: THREE.Scene, finishSwap: boolean): void {
    if (a.kind === 'ranger_rack_jog') {
      if (finishSwap && !a.swapped) {
        a.swapped = true;
        a.callbacks.onSwapRig();
      }
      const rig = a.getRig();
      if (rig) {
        rig.rootPivot.position.set(0, 0, 0);
        rig.rootPivot.rotation.set(0, 0, 0);
        rig.torsoPivot.rotation.set(0, a.postYaw, 0);
        rig.leftLegPivot.rotation.set(0, 0, 0);
        rig.rightLegPivot.rotation.set(0, 0, 0);
        rig.weaponPivot.scale.setScalar(1);
      }
      if (a.tempCrate) {
        scene.remove(a.tempCrate);
        disposeObject3D(a.tempCrate);
        a.tempCrate = null;
      }
    } else if (a.kind === 'sniper_care_package') {
      if (finishSwap && !a.swapped) {
        a.swapped = true;
        a.callbacks.onSwapRig();
      }
      const rig = a.getRig();
      if (rig) {
        rig.rootPivot.position.set(0, rig.groundOffsetY ?? 0.025, 0);
        rig.rootPivot.rotation.set(0, a.postYaw, 0);
        rig.torsoPivot.position.set(0, 1.0, 0);
        rig.torsoPivot.rotation.set(0, 0, 0);
        rig.weaponPivot.scale.setScalar(1);
      }
      scene.remove(a.crateGroup);
      disposeObject3D(a.crateGroup);
    } else if (a.kind === 'aa_modular_swap') {
      if (a.oldActor) {
        scene.remove(a.oldActor);
        disposeObject3D(a.oldActor);
        a.oldActor = null;
      }
      const rig = a.getRig();
      if (rig) {
        rig.rootPivot.position.set(0, 0, 0);
        rig.rootPivot.scale.setScalar(1);
        if (rig.turretPivot) rig.turretPivot.rotation.y = a.baseYaw;
        if (rig.weaponPivot) {
          rig.weaponPivot.position.y = a.newWeaponRestY;
          rig.weaponPivot.rotation.x = 0;
        }
      }
    }
  }

  public startRangerRackJog(
    scene: THREE.Scene,
    opts: {
      towerId: number;
      towerGroup: THREE.Group;
      getRig: () => R6Rig | undefined;
      postX: number;
      postY: number;
      postZ: number;
      postYaw: number;
      targetX: number;
      targetY: number;
      targetZ: number;
      spawnTempCrate: boolean;
      callbacks: RoleUpgradeCallbacks;
    }
  ): void {
    this.cancelForTower(opts.towerId, scene, true);
    let tempCrate: THREE.Group | null = null;
    if (opts.spawnTempCrate) {
      tempCrate = buildTempWeaponCrate();
      tempCrate.position.set(opts.targetX, opts.targetY, opts.targetZ);
      tempCrate.rotation.y = Math.atan2(opts.postX - opts.targetX, opts.postZ - opts.targetZ);
      scene.add(tempCrate);
    }
    const dist = Math.hypot(opts.targetX - opts.postX, opts.targetZ - opts.postZ);
    const jogDur = Math.max(0.35, Math.min(1.25, dist / 5.6));
    this.anims.push({
      kind: 'ranger_rack_jog',
      towerId: opts.towerId,
      towerGroup: opts.towerGroup,
      getRig: opts.getRig,
      postX: opts.postX,
      postY: opts.postY,
      postZ: opts.postZ,
      postYaw: opts.postYaw,
      targetX: opts.targetX,
      targetY: opts.targetY,
      targetZ: opts.targetZ,
      tempCrate,
      phase: 'to_rack',
      elapsed: 0,
      toRackDur: jogDur,
      equipDur: 0.45,
      toPostDur: jogDur,
      swapped: false,
      liveWorldX: opts.postX,
      liveWorldY: opts.postY,
      liveWorldZ: opts.postZ,
      strideDist: 0,
      callbacks: opts.callbacks,
    });
  }

  public startSniperCarePackage(
    scene: THREE.Scene,
    opts: {
      towerId: number;
      towerGroup: THREE.Group;
      getRig: () => R6Rig | undefined;
      postX: number;
      postY: number;
      postZ: number;
      postYaw: number;
      crateX: number;
      crateY: number;
      crateZ: number;
      callbacks: RoleUpgradeCallbacks;
    }
  ): void {
    this.cancelForTower(opts.towerId, scene, true);
    const { crateGroup, chuteGroup, lidPivot } = buildPelicanCarePackage();
    crateGroup.position.set(opts.crateX, opts.crateY + 11.5, opts.crateZ);
    crateGroup.rotation.y = Math.atan2(opts.postX - opts.crateX, opts.postZ - opts.crateZ);
    scene.add(crateGroup);

    this.anims.push({
      kind: 'sniper_care_package',
      towerId: opts.towerId,
      towerGroup: opts.towerGroup,
      getRig: opts.getRig,
      postX: opts.postX,
      postY: opts.postY,
      postZ: opts.postZ,
      postYaw: opts.postYaw,
      crateX: opts.crateX,
      crateY: opts.crateY,
      crateZ: opts.crateZ,
      crateGroup,
      chuteGroup,
      lidPivot,
      phase: 'drop',
      elapsed: 0,
      swapped: false,
      touchdownFired: false,
      liveWorldX: opts.postX,
      liveWorldY: opts.postY,
      liveWorldZ: opts.postZ,
      callbacks: opts.callbacks,
    });
  }

  public startAAModularSwap(
    scene: THREE.Scene,
    opts: {
      mode: 'build_base' | 'swap_module';
      towerId: number;
      towerGroup: THREE.Group;
      getRig: () => AAGunnerRig | undefined;
      baseX: number;
      baseY: number;
      baseZ: number;
      baseYaw: number;
      oldActor: THREE.Object3D | null;
      callbacks: RoleUpgradeCallbacks;
    }
  ): void {
    this.cancelForTower(opts.towerId, scene, true);
    const restPos = new THREE.Vector3(0, 0, 0);
    let restRotX = 0;
    if (opts.oldActor) {
      restPos.copy(opts.oldActor.position);
      restRotX = opts.oldActor.rotation.x;
      opts.oldActor.position.set(opts.baseX, opts.baseY + (opts.mode === 'swap_module' ? 1.51 : 0), opts.baseZ);
      opts.oldActor.rotation.y = opts.baseYaw;
      scene.add(opts.oldActor);
    }
    const rig = opts.getRig();
    const newWeaponRestY = rig?.weaponPivot ? rig.weaponPivot.position.y : 0.46;
    if (opts.mode === 'build_base') {
      if (rig) {
        rig.rootPivot.scale.set(1, 0.08, 1);
      }
      opts.callbacks.onBuilderCrew(opts.baseX, opts.baseY, opts.baseZ, 1.55);
    } else if (rig?.weaponPivot) {
      rig.weaponPivot.position.y = newWeaponRestY + 2.15;
    }

    this.anims.push({
      kind: 'aa_modular_swap',
      mode: opts.mode,
      towerId: opts.towerId,
      towerGroup: opts.towerGroup,
      getRig: opts.getRig,
      baseX: opts.baseX,
      baseY: opts.baseY,
      baseZ: opts.baseZ,
      baseYaw: opts.baseYaw,
      oldActor: opts.oldActor,
      oldWeaponRestPos: restPos,
      oldWeaponRestRotX: restRotX,
      newWeaponRestY,
      elapsed: 0,
      sparksFired: false,
      calibrateStart: opts.mode === 'build_base' ? 0.95 : 0.68,
      totalDuration: opts.mode === 'build_base' ? 1.65 : 1.35,
      callbacks: opts.callbacks,
    });
  }

  public update(dt: number, scene: THREE.Scene): void {
    for (let i = this.anims.length - 1; i >= 0; i--) {
      const a = this.anims[i];
      let done = false;
      if (a.kind === 'ranger_rack_jog') {
        done = this.stepRanger(a, dt, scene);
      } else if (a.kind === 'sniper_care_package') {
        done = this.stepSniper(a, dt, scene);
      } else {
        done = this.stepAA(a, dt, scene);
      }
      if (done) {
        this.cleanupAnim(a, scene, true);
        this.anims.splice(i, 1);
      }
    }
  }

  private stepRanger(a: RangerAnimState, dt: number, scene: THREE.Scene): boolean {
    const rig = a.getRig();
    if (!rig) return true;
    a.elapsed += dt;

    // Stand upright during jog & swap
    const dx = a.targetX - a.postX;
    const dz = a.targetZ - a.postZ;
    const dist = Math.max(0.01, Math.hypot(dx, dz));
    const speed = dist / Math.max(0.25, a.toRackDur);

    if (a.phase === 'to_rack') {
      const u = Math.min(1, a.elapsed / a.toRackDur);
      const ease = easeInOutQuad(u);
      // Stop right beside the rack/crate rather than clipping inside it
      const stopScale = Math.max(0.15, (dist - 1.05) / dist);
      const lx = dx * stopScale * ease;
      const lz = dz * stopScale * ease;
      const ly = (a.targetY - a.postY) * ease;
      rig.rootPivot.position.set(lx, ly, lz);
      a.liveWorldX = a.postX + lx;
      a.liveWorldY = a.postY + ly;
      a.liveWorldZ = a.postZ + lz;
      const faceYaw = Math.atan2(dx, dz);
      rig.rootPivot.rotation.y = 0;
      rig.torsoPivot.rotation.set(0.08, faceYaw, 0);
      // Speed-matched stride swing (zero foot sliding)
      a.strideDist += speed * dt;
      const swing = Math.sin(a.strideDist * 3.8) * 0.62;
      rig.leftLegPivot.position.set(-0.22, 0.72, 0);
      rig.rightLegPivot.position.set(0.22, 0.72, 0);
      rig.leftLegPivot.rotation.set(swing, 0, 0);
      rig.rightLegPivot.rotation.set(-swing, 0, 0);
      // Low-ready rifle carry
      rig.rightArmPivot.rotation.set(-Math.PI / 2 + 0.72, 0, -0.18);
      rig.leftArmPivot.rotation.set(-Math.PI / 2 + 0.85, 0, 0.54);
      rig.weaponPivot.rotation.set(Math.PI / 2 + 0.38, 0, 0.22);

      if (u >= 1) {
        a.phase = 'equip';
        a.elapsed = 0;
      }
      return false;
    }

    if (a.phase === 'equip') {
      const u = Math.min(1, a.elapsed / a.equipDur);
      const stopScale = Math.max(0.15, (dist - 1.05) / dist);
      const lx = dx * stopScale;
      const lz = dz * stopScale;
      const ly = a.targetY - a.postY;
      const faceYaw = Math.atan2(dx, dz);

      if (!a.swapped && u >= 0.3) {
        a.swapped = true;
        a.callbacks.onSwapRig();
        a.callbacks.onSound('equip_click');
        const nextRig = a.getRig();
        if (nextRig) {
          nextRig.rootPivot.position.set(lx, ly, lz);
          nextRig.torsoPivot.rotation.set(0.12, faceYaw, 0);
        }
        return false;
      }

      rig.rootPivot.position.set(lx, ly, lz);
      rig.torsoPivot.rotation.set(u < 0.3 ? 0.26 : 0.08, faceYaw, 0);
      rig.leftLegPivot.rotation.set(0, 0, 0);
      rig.rightLegPivot.rotation.set(0, 0, 0);

      if (u < 0.3) {
        // Stow old rifle downward into rack
        const s = 1 - u / 0.3;
        rig.weaponPivot.scale.setScalar(Math.max(0.05, s));
        rig.rightArmPivot.rotation.set(-Math.PI / 2 + 0.95, 0, -0.25);
        rig.leftArmPivot.rotation.set(-Math.PI / 2 + 0.95, 0, 0.45);
      } else {
        // 0.3..1.0: Draw new DMR/LMG & chamber-check bolt pull
        const d = (u - 0.3) / 0.7;
        rig.weaponPivot.scale.setScalar(1);
        const rackPulse = Math.sin(d * Math.PI);
        rig.rightArmPivot.rotation.set(-Math.PI / 2 + 0.48 - d * 0.28, 0, -0.18);
        rig.leftArmPivot.rotation.set(-Math.PI / 2 + 0.48 - rackPulse * 0.22, 0, 0.56 - rackPulse * 0.12);
        rig.weaponPivot.rotation.set(Math.PI / 2 - 0.15 + rackPulse * 0.18, 0, 0.18);
      }

      if (u >= 1) {
        a.phase = 'to_post';
        a.elapsed = 0;
        if (a.tempCrate) {
          scene.remove(a.tempCrate);
          disposeObject3D(a.tempCrate);
          a.tempCrate = null;
        }
      }
      return false;
    }

    // phase === 'to_post'
    const u = Math.min(1, a.elapsed / a.toPostDur);
    const ease = easeInOutQuad(u);
    const stopScale = Math.max(0.15, (dist - 1.05) / dist);
    const lx = dx * stopScale * (1 - ease);
    const lz = dz * stopScale * (1 - ease);
    const ly = (a.targetY - a.postY) * (1 - ease);
    rig.rootPivot.position.set(lx, ly, lz);
    a.liveWorldX = a.postX + lx;
    a.liveWorldY = a.postY + ly;
    a.liveWorldZ = a.postZ + lz;
    const faceYaw = Math.atan2(-dx, -dz);
    rig.torsoPivot.rotation.set(0.08, faceYaw, 0);
    a.strideDist += speed * dt;
    const swing = Math.sin(a.strideDist * 3.8) * 0.62;
    rig.leftLegPivot.rotation.set(swing, 0, 0);
    rig.rightLegPivot.rotation.set(-swing, 0, 0);
    rig.rightArmPivot.rotation.set(-Math.PI / 2 + 0.55, 0, -0.18);
    rig.leftArmPivot.rotation.set(-Math.PI / 2 + 0.68, 0, 0.52);
    rig.weaponPivot.rotation.set(Math.PI / 2 + 0.25, 0, 0.2);

    return u >= 1;
  }

  private stepSniper(a: SniperAnimState, dt: number, _scene: THREE.Scene): boolean {
    const rig = a.getRig();
    if (!rig) return true;
    a.elapsed += dt;

    const faceCrateYaw = Math.atan2(a.crateX - a.postX, a.crateZ - a.postZ);
    const kneelLx = (a.crateX - a.postX) * 0.45;
    const kneelLz = (a.crateZ - a.postZ) * 0.45;

    if (a.phase === 'drop') {
      const dur = 0.68;
      const u = Math.min(1, a.elapsed / dur);
      const ease = easeOutCubic(u);
      a.crateGroup.position.y = a.crateY + (1 - ease) * 11.5;
      a.crateGroup.rotation.z = Math.sin(u * Math.PI * 3) * 0.08 * (1 - u);
      if (u >= 1) {
        if (!a.touchdownFired) {
          a.touchdownFired = true;
          a.crateGroup.position.y = a.crateY;
          a.crateGroup.rotation.z = 0;
          a.chuteGroup.visible = false;
          a.callbacks.onSound('crate_land');
          a.callbacks.onDust(a.crateX, a.crateY + 0.08, a.crateZ);
        }
        a.phase = 'open';
        a.elapsed = 0;
      }
      return false;
    }

    if (a.phase === 'open') {
      const dur = 0.26;
      const u = Math.min(1, a.elapsed / dur);
      const ease = easeOutCubic(u);
      // Hinged Pelican lid opens cleanly
      a.lidPivot.rotation.x = -ease * 1.85;
      // Sniper kneels beside the crate facing it
      rig.rootPivot.position.set(kneelLx * ease, rig.groundOffsetY ?? 0.025, kneelLz * ease);
      a.liveWorldX = a.postX + kneelLx * ease;
      a.liveWorldY = a.postY;
      a.liveWorldZ = a.postZ + kneelLz * ease;
      rig.rootPivot.rotation.y = faceCrateYaw;
      rig.torsoPivot.position.set(0, 1.0 - ease * 0.14, 0);
      rig.torsoPivot.rotation.set(0.28 * ease, 0, 0);
      rig.rightArmPivot.rotation.set(-Math.PI / 2 + 0.72, 0, -0.18);
      rig.leftArmPivot.rotation.set(-Math.PI / 2 + 0.72, 0, 0.35);

      if (u >= 1) {
        a.phase = 'equip';
        a.elapsed = 0;
      }
      return false;
    }

    if (a.phase === 'equip') {
      const dur = 0.45;
      const u = Math.min(1, a.elapsed / dur);
      if (!a.swapped && u >= 0.32) {
        a.swapped = true;
        a.callbacks.onSwapRig();
        a.callbacks.onSound('equip_click');
        const nextRig = a.getRig();
        if (nextRig) {
          nextRig.rootPivot.position.set(kneelLx, nextRig.groundOffsetY ?? 0.025, kneelLz);
          nextRig.rootPivot.rotation.y = faceCrateYaw;
        }
        return false;
      }
      rig.rootPivot.position.set(kneelLx, rig.groundOffsetY ?? 0.025, kneelLz);
      rig.rootPivot.rotation.y = faceCrateYaw;
      rig.torsoPivot.position.set(0, 0.86, 0);
      rig.torsoPivot.rotation.set(u < 0.32 ? 0.32 : 0.14, 0, 0);
      if (u < 0.32) {
        rig.weaponPivot.scale.setScalar(Math.max(0.05, 1 - u / 0.32));
      } else {
        const d = (u - 0.32) / 0.68;
        rig.weaponPivot.scale.setScalar(1);
        const checkBounce = Math.sin(d * Math.PI);
        rig.rightArmPivot.rotation.set(-Math.PI / 2 + 0.45 - d * 0.25, 0, -0.2);
        rig.leftArmPivot.rotation.set(-Math.PI / 2 + 0.42 - checkBounce * 0.2, 0, 0.56);
        rig.weaponPivot.rotation.set(Math.PI / 2 - 0.16 + checkBounce * 0.16, 0, 0.2);
      }
      if (u >= 1) {
        a.phase = 'settle';
        a.elapsed = 0;
      }
      return false;
    }

    // phase === 'settle': Sniper settles back onto exact post; empty crate fades out cleanly
    const dur = 0.48;
    const u = Math.min(1, a.elapsed / dur);
    const ease = easeInOutQuad(u);
    rig.rootPivot.position.set(kneelLx * (1 - ease), rig.groundOffsetY ?? 0.025, kneelLz * (1 - ease));
    a.liveWorldX = a.postX + kneelLx * (1 - ease);
    a.liveWorldY = a.postY;
    a.liveWorldZ = a.postZ + kneelLz * (1 - ease);
    rig.rootPivot.rotation.y = faceCrateYaw + (a.postYaw - faceCrateYaw) * ease;
    setFadeOpacity(a.crateGroup, 1 - ease);
    a.crateGroup.position.y = a.crateY - ease * 0.08;
    return u >= 1;
  }

  private stepAA(a: AAAnimState, dt: number, scene: THREE.Scene): boolean {
    const rig = a.getRig();
    if (!rig) return true;
    a.elapsed += dt;

    if (a.mode === 'build_base') {
      // Human MANPADS operator steps aside & fades while automated turret base rises
      if (a.oldActor) {
        const u = Math.min(1, a.elapsed / 0.72);
        const ease = easeOutCubic(u);
        a.oldActor.position.set(a.baseX - ease * 2.15, a.baseY, a.baseZ + ease * 0.65);
        a.oldActor.rotation.y = a.baseYaw - Math.PI * 0.48 * ease;
        setFadeOpacity(a.oldActor, 1 - u);
        if (u >= 1) {
          scene.remove(a.oldActor);
          disposeObject3D(a.oldActor);
          a.oldActor = null;
        }
      }
      const riseU = Math.min(1, a.elapsed / 0.9);
      rig.rootPivot.scale.set(1, 0.08 + easeOutCubic(riseU) * 0.92, 1);
      if (riseU >= 1 && !a.sparksFired) {
        a.sparksFired = true;
        a.callbacks.onSparks(a.baseX, a.baseY + 1.15, a.baseZ, 0xfef08a, 14);
        a.callbacks.onSound('weld_sparks');
      }
    } else {
      // Lv. 3 -> 5 Modular Part Replacement: lift old pod/barrel off, lower new cluster on
      if (a.oldActor) {
        const liftU = Math.min(1, a.elapsed / 0.48);
        const liftEase = liftU * liftU;
        a.oldActor.position.y = a.baseY + 1.51 + liftEase * 2.6;
        a.oldActor.rotation.y = a.baseYaw + liftEase * 0.65;
        setFadeOpacity(a.oldActor, 1 - liftU);
        if (liftU >= 1) {
          scene.remove(a.oldActor);
          disposeObject3D(a.oldActor);
          a.oldActor = null;
        }
      }
      if (rig.weaponPivot) {
        const dropStart = 0.22;
        const dropU = Math.max(0, Math.min(1, (a.elapsed - dropStart) / 0.42));
        const ease = easeOutCubic(dropU);
        rig.weaponPivot.position.y = a.newWeaponRestY + (1 - ease) * 2.15;
        if (dropU >= 1 && !a.sparksFired) {
          a.sparksFired = true;
          a.callbacks.onSparks(a.baseX, a.baseY + 1.45, a.baseZ, 0xfbbf24, 18);
          a.callbacks.onSound('weld_sparks');
        }
      }
    }

    // Turret calibration sweep
    if (a.elapsed >= a.calibrateStart && rig.turretPivot) {
      const cu = Math.min(1, (a.elapsed - a.calibrateStart) / Math.max(0.2, a.totalDuration - a.calibrateStart));
      rig.turretPivot.rotation.y = a.baseYaw + Math.sin(cu * Math.PI * 2) * 0.58 * (1 - cu);
      if (rig.weaponPivot) {
        rig.weaponPivot.rotation.x = -0.22 * Math.sin(cu * Math.PI);
      }
    }

    return a.elapsed >= a.totalDuration;
  }
}
