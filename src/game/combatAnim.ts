import * as THREE from 'three';
import { applyDirectionalFlinch, poseSoldierDeath, strideFreq, yawDelta } from './rigMotion';
import type { R6Rig } from './models';
import { disposeObject3D } from './models';
import type { EnemyType } from './types';

/**
 * Shared visual-only combat animation systems:
 *  - Low / High effects quality preference (persisted in localStorage)
 *  - Distinct enemy & squad unit gaits scaled strictly to real movement speed
 *  - Wheeled vehicle suspension shake & aircraft pitch/bank
 *  - Non-accumulating hit flinches
 *  - 1.2s death animations (soldier fall/sink, vehicle hop/tip/settle, aircraft spin-down)
 *  - Pooled burst particles (zero per-burst mesh allocations)
 *  - Staged, smoothly blended 4-stage reload poses & Cobalt-9 weapon swap sequence
 *  - Upgrade gear-change rings / settle pulses
 */

export type EffectsQuality = 'low' | 'high';

const FX_QUALITY_KEY = 'vanguard_td_fx_quality';

export function loadEffectsQuality(isSoftwareGl: boolean): EffectsQuality {
  try {
    const saved = localStorage.getItem(FX_QUALITY_KEY);
    if (saved === 'low' || saved === 'high') return saved;
  } catch {
    // localStorage unavailable
  }
  if (isSoftwareGl) return 'low';
  const nav = typeof navigator !== 'undefined' ? (navigator as Navigator & { deviceMemory?: number }) : null;
  if (nav && ((nav.hardwareConcurrency && nav.hardwareConcurrency <= 2) || (nav.deviceMemory && nav.deviceMemory <= 2))) {
    return 'low';
  }
  return 'high';
}

export function saveEffectsQuality(q: EffectsQuality): void {
  try {
    localStorage.setItem(FX_QUALITY_KEY, q);
  } catch {
    // ignore storage errors
  }
}

export type GaitKind = 'soldier' | 'scout' | 'heavy' | 'infected';

const SCOUT_TYPES = new Set<EnemyType>([
  'scout',
  'stealth',
  'pmc_recon',
  'syn_assassin',
  'syn_flanker',
  'globex_stalker',
  'mire_stalker',
]);

const HEAVY_TYPES = new Set<EnemyType>([
  'boss',
  'pmc_breacher',
  'pmc_exomech',
  'pmc_warlord',
  'iron_shielder',
  'iron_mech',
  'vulture_commander',
  'elite_warlord',
  'globex_overlord',
  'mire_brute',
  'mire_leviathan',
  'harbor_leviathan',
]);

const INFECTED_TYPES = new Set<EnemyType>([
  'mire_shambler',
  'mire_spitter',
]);

export function classifyEnemyGait(type: EnemyType): GaitKind {
  if (INFECTED_TYPES.has(type)) return 'infected';
  if (HEAVY_TYPES.has(type)) return 'heavy';
  if (SCOUT_TYPES.has(type)) return 'scout';
  return 'soldier';
}

/** Smoothly damp an Object3D's XYZ euler rotation toward target angles (zero allocations). */
export function dampRot(obj: THREE.Object3D, tx: number, ty: number, tz: number, alpha: number): void {
  obj.rotation.x = THREE.MathUtils.lerp(obj.rotation.x, tx, alpha);
  obj.rotation.y = THREE.MathUtils.lerp(obj.rotation.y, ty, alpha);
  obj.rotation.z = THREE.MathUtils.lerp(obj.rotation.z, tz, alpha);
}

/** Non-accumulating hit flinch impulse (capped at 1.0 so repeated hits never stack endlessly). */
export function triggerHitFlinch(target: { hitFlinch?: number }, strength: number): void {
  target.hitFlinch = Math.min(1.0, Math.max(target.hitFlinch ?? 0, strength));
}

export interface EnemyAnimSubject {
  id: number;
  type: EnemyType;
  rig: R6Rig;
  walkPhase: number;
  hitFlinch?: number;
  shootRecoil?: number;
  hitFromYaw?: number;
  lastYaw?: number;
  bankRoll?: number;
  entranceAge?: number;
  isBoss?: boolean;
}

/**
 * Applies grounded locomotion to an enemy rig:
 *  - Soldiers: crisp march with planted foot, body bob, level head
 *  - Scouts / flankers: fast run with forward lean & wide arm swing
 *  - Heavies / bosses: slow weighty stomp with side-to-side sway
 *  - Infected / monsters: hunched uneven shamble with arms outstretched
 *  - Wheeled vehicles: rolling wheels + terrain suspension shake scaled to speed
 *  - Aircraft / drones: rotor spin + forward pitch + turn banking
 * Step speed strictly tracks `realSpeed` (slowed enemies step slower; stunned/frozen enemies freeze).
 * All pose transitions are smoothly damped so speed/state changes never snap.
 */
export function applyEnemyLocomotion(
  e: EnemyAnimSubject,
  realSpeed: number,
  moveYaw: number,
  time: number,
  dt: number,
  isDistant: boolean,
  quality: EffectsQuality,
  isBossOverride?: boolean
): void {
  const safeDt = Math.min(0.05, Math.max(0.0001, dt));

  // Decay non-accumulating hit flinch & shooting recoil cleanly back to 0
  const flinch = THREE.MathUtils.damp(e.hitFlinch ?? 0, 0, 14, safeDt);
  e.hitFlinch = flinch < 0.005 ? 0 : flinch;
  const shotRec = THREE.MathUtils.damp(e.shootRecoil ?? 0, 0, 13, safeDt);
  e.shootRecoil = shotRec < 0.005 ? 0 : shotRec;

  // Compute yaw turn rate for aircraft banking
  const prevYaw = e.lastYaw ?? moveYaw;
  let yawDiff = moveYaw - prevYaw;
  while (yawDiff > Math.PI) yawDiff -= Math.PI * 2;
  while (yawDiff < -Math.PI) yawDiff += Math.PI * 2;
  e.lastYaw = moveYaw;

  // Boss entrance settle (first 1.1s on spawn) & custom multi-part wing/core motion
  const isBoss = isBossOverride ?? e.isBoss;
  if (isBoss) {
    if ((e.entranceAge ?? 2) < 1.1) {
      e.entranceAge = (e.entranceAge ?? 0) + safeDt;
      const p = Math.min(1, e.entranceAge / 1.1);
      const ease = 1 - Math.pow(1 - p, 3);
      const baseS = e.rig.rootPivot.userData.baseScale ?? e.rig.rootPivot.scale.y;
      e.rig.rootPivot.userData.baseScale = baseS;
      const s = baseS * (0.72 + ease * 0.28 + Math.sin(p * Math.PI) * 0.06);
      e.rig.rootPivot.scale.setScalar(s);
    }
    const leftWing = e.rig.rootPivot.userData.leftWing as THREE.Group | undefined;
    const rightWing = e.rig.rootPivot.userData.rightWing as THREE.Group | undefined;
    if (leftWing && leftWing.visible) {
      leftWing.rotation.y = Math.sin(time * 2.6 + e.id) * 0.24 - 0.12;
      leftWing.rotation.z = Math.cos(time * 2.6 + e.id) * 0.08;
    }
    if (rightWing && rightWing.visible) {
      rightWing.rotation.y = -Math.sin(time * 2.6 + e.id) * 0.24 + 0.12;
      rightWing.rotation.z = -Math.cos(time * 2.6 + e.id) * 0.08;
    }
    const coreMesh = e.rig.rootPivot.userData.coreMesh as THREE.Mesh | undefined;
    if (coreMesh) {
      coreMesh.rotation.y += safeDt * 2.2;
      coreMesh.scale.setScalar(1 + Math.sin(time * 5.2) * 0.12);
    }
  }

  const blend = 1 - Math.exp(-(isDistant ? 10 : 15) * safeDt);

  // Wheeled vehicles
  if (e.rig.wheels) {
    for (const w of e.rig.wheels) w.rotation.x += safeDt * realSpeed * 2.2;
    if (!isDistant && quality === 'high' && realSpeed > 0.05) {
      const rumble = Math.min(1, realSpeed / 4.5);
      e.rig.torsoPivot.rotation.x = THREE.MathUtils.lerp(
        e.rig.torsoPivot.rotation.x,
        Math.sin(time * 16 + e.id) * 0.018 * rumble - flinch * 0.06 - shotRec * 0.045,
        blend
      );
      e.rig.torsoPivot.rotation.z = THREE.MathUtils.lerp(
        e.rig.torsoPivot.rotation.z,
        Math.cos(time * 11 + e.id * 1.3) * 0.024 * rumble,
        blend
      );
      e.rig.torsoPivot.position.y = THREE.MathUtils.lerp(
        e.rig.torsoPivot.position.y,
        Math.abs(Math.sin(time * 14 + e.id)) * 0.045 * rumble,
        blend
      );
    } else {
      e.rig.torsoPivot.rotation.x = THREE.MathUtils.lerp(
        e.rig.torsoPivot.rotation.x,
        -flinch * 0.05 - shotRec * 0.04,
        1 - Math.exp(-12 * safeDt)
      );
      e.rig.torsoPivot.rotation.z = THREE.MathUtils.lerp(e.rig.torsoPivot.rotation.z, 0, 1 - Math.exp(-12 * safeDt));
    }
    return;
  }

  // Aircraft / Drones / Gunships
  if (e.rig.rotors) {
    const rotorSpd = realSpeed > 0.01 ? 18 : 6;
    for (const r of e.rig.rotors) r.rotation.y += safeDt * rotorSpd;
    const baseY =
      e.type === 'emp_drone' ? 3.85 : e.type === 'vulture_gunship' ? 3.75 : e.type === 'pmc_gunship' ? 3.7 : 3.6;
    const bob = quality === 'low' && isDistant ? 0 : Math.sin(time * 3.5 + e.id) * 0.16;
    e.rig.torsoPivot.position.y = THREE.MathUtils.damp(e.rig.torsoPivot.position.y, baseY + bob, 8, safeDt);
    const pitchTarget = realSpeed > 0.1 ? Math.min(0.18, realSpeed * 0.032) : 0;
    const bankTarget = THREE.MathUtils.clamp(-yawDiff * 4.5, -0.34, 0.34);
    e.bankRoll = THREE.MathUtils.damp(e.bankRoll ?? 0, bankTarget, 7, safeDt);
    e.rig.torsoPivot.rotation.x = THREE.MathUtils.damp(
      e.rig.torsoPivot.rotation.x,
      pitchTarget - flinch * 0.12 - shotRec * 0.08,
      8,
      safeDt
    );
    e.rig.torsoPivot.rotation.z = e.bankRoll;
    return;
  }

  // Grounded biped gaits — frozen mid-stride if stunned/frozen (realSpeed === 0)
  const gait = classifyEnemyGait(e.type);
  const frozen = realSpeed <= 0.01;
  if (!frozen) {
    // Stride-matched: cadence follows each gait's leg swing and the model's size so planted feet don't skate.
    const gaitAmp = gait === 'scout' ? 0.88 : gait === 'heavy' ? 0.42 : gait === 'infected' ? 0.56 : 0.62;
    const modelScale = e.rig.rootPivot.userData.baseScale ?? e.rig.rootPivot.scale.y;
    const freq = strideFreq(gaitAmp, modelScale);
    e.walkPhase += safeDt * realSpeed * freq;
  }
  const s = Math.sin(e.walkPhase);
  const c = Math.cos(e.walkPhase);
  const recoilScale = gait === 'heavy' ? 0.45 : 1.0;
  const flinchPitch = -flinch * (gait === 'heavy' ? 0.11 : 0.24);
  const recTorsoPitch = -shotRec * 0.11 * recoilScale;

  if (gait === 'scout') {
    const swing = s * 0.88;
    e.rig.leftLegPivot.rotation.x = THREE.MathUtils.lerp(e.rig.leftLegPivot.rotation.x, swing, blend);
    e.rig.rightLegPivot.rotation.x = THREE.MathUtils.lerp(e.rig.rightLegPivot.rotation.x, -swing, blend);
    e.rig.leftArmPivot.rotation.x = THREE.MathUtils.lerp(e.rig.leftArmPivot.rotation.x, -swing * 0.92, blend);
    if (e.rig.weaponKind !== 'two_handed') {
      e.rig.rightArmPivot.rotation.x = THREE.MathUtils.lerp(
        e.rig.rightArmPivot.rotation.x,
        swing * 0.78 + shotRec * 0.18,
        blend
      );
    }
    e.rig.torsoPivot.rotation.x = THREE.MathUtils.lerp(
      e.rig.torsoPivot.rotation.x,
      (frozen ? 0.18 : 0.24) + flinchPitch + recTorsoPitch,
      blend
    );
    e.rig.torsoPivot.rotation.z = THREE.MathUtils.lerp(e.rig.torsoPivot.rotation.z, s * 0.065, blend);
    e.rig.torsoPivot.rotation.y = THREE.MathUtils.lerp(e.rig.torsoPivot.rotation.y, isDistant ? 0 : s * 0.14, blend);
    e.rig.torsoPivot.position.y = THREE.MathUtils.lerp(
      e.rig.torsoPivot.position.y,
      1.22 + Math.abs(s) * 0.11 - shotRec * 0.02,
      blend
    );
    e.rig.headPivot.rotation.x = THREE.MathUtils.lerp(e.rig.headPivot.rotation.x, -0.18 - recTorsoPitch * 0.5, blend);
    e.rig.headPivot.rotation.z = THREE.MathUtils.lerp(e.rig.headPivot.rotation.z, 0, blend);
  } else if (gait === 'heavy') {
    const swing = s * 0.42;
    e.rig.leftLegPivot.rotation.x = THREE.MathUtils.lerp(e.rig.leftLegPivot.rotation.x, swing, blend);
    e.rig.rightLegPivot.rotation.x = THREE.MathUtils.lerp(e.rig.rightLegPivot.rotation.x, -swing, blend);
    e.rig.leftArmPivot.rotation.x = THREE.MathUtils.lerp(e.rig.leftArmPivot.rotation.x, -swing * 0.45, blend);
    e.rig.torsoPivot.rotation.x = THREE.MathUtils.lerp(
      e.rig.torsoPivot.rotation.x,
      Math.abs(c) * 0.04 + flinchPitch + recTorsoPitch,
      blend
    );
    e.rig.torsoPivot.rotation.z = THREE.MathUtils.lerp(e.rig.torsoPivot.rotation.z, s * 0.115, blend);
    e.rig.torsoPivot.rotation.y = THREE.MathUtils.lerp(e.rig.torsoPivot.rotation.y, isDistant ? 0 : s * 0.07, blend);
    // Heavy foot-plant dip on each step
    e.rig.torsoPivot.position.y = THREE.MathUtils.lerp(
      e.rig.torsoPivot.position.y,
      1.23 + Math.abs(s) * 0.055 - shotRec * 0.015,
      blend
    );
    e.rig.headPivot.rotation.x = THREE.MathUtils.lerp(e.rig.headPivot.rotation.x, -recTorsoPitch * 0.4, blend);
    e.rig.headPivot.rotation.z = THREE.MathUtils.lerp(e.rig.headPivot.rotation.z, 0, blend);
  } else if (gait === 'infected') {
    // Uneven lurching shamble with outstretched arms
    const limp = Math.sin(e.walkPhase * 0.5) * 0.18;
    e.rig.leftLegPivot.rotation.x = THREE.MathUtils.lerp(e.rig.leftLegPivot.rotation.x, s * 0.56 + limp, blend);
    e.rig.rightLegPivot.rotation.x = THREE.MathUtils.lerp(e.rig.rightLegPivot.rotation.x, -s * 0.44 - limp * 0.6, blend);
    e.rig.leftArmPivot.rotation.x = THREE.MathUtils.lerp(e.rig.leftArmPivot.rotation.x, -1.25 + s * 0.26, blend);
    e.rig.rightArmPivot.rotation.x = THREE.MathUtils.lerp(
      e.rig.rightArmPivot.rotation.x,
      -1.18 - s * 0.22 + shotRec * 0.22,
      blend
    );
    e.rig.torsoPivot.rotation.x = THREE.MathUtils.lerp(
      e.rig.torsoPivot.rotation.x,
      0.28 + Math.abs(c) * 0.08 + flinchPitch + recTorsoPitch,
      blend
    );
    e.rig.torsoPivot.rotation.z = THREE.MathUtils.lerp(e.rig.torsoPivot.rotation.z, s * 0.15 + limp * 0.35, blend);
    e.rig.torsoPivot.rotation.y = THREE.MathUtils.lerp(e.rig.torsoPivot.rotation.y, isDistant ? 0 : c * 0.12, blend);
    e.rig.torsoPivot.position.y = THREE.MathUtils.lerp(e.rig.torsoPivot.position.y, 1.18 + Math.abs(s) * 0.065, blend);
    e.rig.headPivot.rotation.x = THREE.MathUtils.lerp(e.rig.headPivot.rotation.x, -0.14 - recTorsoPitch * 0.4, blend);
    e.rig.headPivot.rotation.z = THREE.MathUtils.lerp(e.rig.headPivot.rotation.z, s * 0.16, blend);
  } else {
    // Regular military march: planted stride, subtle step bob, level head
    const swing = s * 0.62;
    e.rig.leftLegPivot.rotation.x = THREE.MathUtils.lerp(e.rig.leftLegPivot.rotation.x, swing, blend);
    e.rig.rightLegPivot.rotation.x = THREE.MathUtils.lerp(e.rig.rightLegPivot.rotation.x, -swing, blend);
    e.rig.leftArmPivot.rotation.x = THREE.MathUtils.lerp(e.rig.leftArmPivot.rotation.x, -swing * 0.62, blend);
    e.rig.torsoPivot.rotation.x = THREE.MathUtils.lerp(
      e.rig.torsoPivot.rotation.x,
      0.04 + flinchPitch + recTorsoPitch,
      blend
    );
    e.rig.torsoPivot.rotation.z = THREE.MathUtils.lerp(e.rig.torsoPivot.rotation.z, s * 0.065, blend);
    e.rig.torsoPivot.rotation.y = THREE.MathUtils.lerp(e.rig.torsoPivot.rotation.y, isDistant ? 0 : s * 0.095, blend);
    e.rig.torsoPivot.position.y = THREE.MathUtils.lerp(
      e.rig.torsoPivot.position.y,
      1.25 + Math.abs(s) * 0.075 - shotRec * 0.02,
      blend
    );
    e.rig.headPivot.rotation.x = THREE.MathUtils.lerp(e.rig.headPivot.rotation.x, -0.02 - recTorsoPitch * 0.5, blend);
    e.rig.headPivot.rotation.z = THREE.MathUtils.lerp(e.rig.headPivot.rotation.z, 0, blend);
  }

  // Subtle non-accumulating weapon kick pulse for firing enemies (returns cleanly to rest)
  if (e.rig.weaponPivot.userData.baseRotX === undefined) {
    e.rig.weaponPivot.userData.baseRotX = e.rig.weaponPivot.rotation.x;
  }
  const baseWepX = e.rig.weaponPivot.userData.baseRotX as number;
  if (shotRec > 0.005 || Math.abs(e.rig.weaponPivot.rotation.x - baseWepX) > 0.002) {
    e.rig.weaponPivot.rotation.x = THREE.MathUtils.lerp(
      e.rig.weaponPivot.rotation.x,
      baseWepX - shotRec * 0.22 * recoilScale,
      blend
    );
  }

  if (flinch > 0.02 && !isDistant) {
    const rel = e.hitFromYaw !== undefined ? yawDelta(e.hitFromYaw, e.rig.rootPivot.rotation.y) : Math.PI;
    applyDirectionalFlinch(e.rig, flinch, rel);
  }
}

/**
 * Smoothly blends a tower or unit rig into and out of a 4-stage tactical reload:
 *   0.00-0.22: Tip muzzle down & away, drop old magazine
 *   0.22-0.58: Insert fresh magazine
 *   0.58-0.82: Charge bolt / slide
 *   0.82-1.00: Return weapon smoothly toward ready/low-ready
 */
export function applyReloadPose(
  rig: R6Rig,
  weaponKind: 'two_handed' | 'pistol' | 'heavy' | string,
  prog: number,
  alpha: number,
  kneeling = false
): void {
  const p = THREE.MathUtils.clamp(prog, 0, 1);
  // Stage weights (smooth sine lobes — zero snapping!)
  let dropMag = 0;
  let seatMag = 0;
  let charge = 0;
  if (p < 0.22) {
    dropMag = Math.sin((p / 0.22) * Math.PI * 0.5);
  } else if (p < 0.58) {
    seatMag = Math.sin(((p - 0.22) / 0.36) * Math.PI);
  } else if (p < 0.82) {
    charge = Math.sin(((p - 0.58) / 0.24) * Math.PI);
  }

  // Blend envelope returns cleanly toward ready stance at end of reload
  const returnEase = p > 0.82 ? (p - 0.82) / 0.18 : 0;

  if (weaponKind === 'two_handed' || weaponKind === 'heavy') {
    const kneelOff = kneeling ? -0.14 : 0;
    const baseTip = 0.42 + kneelOff;
    const rArmX = THREE.MathUtils.lerp(-Math.PI / 2 + baseTip + dropMag * 0.14 + charge * 0.08, -Math.PI / 2 + 0.16 + kneelOff, returnEase);
    const rArmZ = THREE.MathUtils.lerp(-0.22 - seatMag * 0.06, -0.22, returnEase);
    const wepX = THREE.MathUtils.lerp(Math.PI / 2 + 0.34 + dropMag * 0.18 - seatMag * 0.1 + charge * 0.06, Math.PI / 2 - 0.14, returnEase);
    const wepZ = THREE.MathUtils.lerp(-0.28 + charge * 0.16, 0.22, returnEase);
    const lArmX = THREE.MathUtils.lerp(-1.26 - dropMag * 0.22 + seatMag * 0.34 - charge * 0.18, -Math.PI / 2 + 0.26 + kneelOff, returnEase);
    const lArmZ = THREE.MathUtils.lerp(0.52 + seatMag * 0.08 - charge * 0.14, 0.62, returnEase);

    dampRot(rig.rightArmPivot, rArmX, 0, rArmZ, alpha);
    dampRot(rig.weaponPivot, wepX, 0, wepZ, alpha);
    dampRot(rig.leftArmPivot, lArmX, 0, lArmZ, alpha);
  } else {
    // Pistol: tip muzzle down/away, drop mag, seat mag, rack slide, return
    const rArmX = THREE.MathUtils.lerp(-Math.PI / 2 + 0.46 + dropMag * 0.14, -Math.PI / 2 + 0.12, returnEase);
    const wepX = THREE.MathUtils.lerp(Math.PI / 2 + 0.22 + dropMag * 0.14 - seatMag * 0.1, Math.PI / 2 - 0.08, returnEase);
    const wepZ = THREE.MathUtils.lerp(-0.26 + charge * 0.2, 0, returnEase);
    const lArmX = THREE.MathUtils.lerp(-1.05 - dropMag * 0.3 + seatMag * 0.36 - charge * 0.22, -0.78, returnEase);
    const lArmZ = THREE.MathUtils.lerp(0.84 - charge * 0.18, 0.78, returnEase);

    dampRot(rig.rightArmPivot, rArmX, 0, 0, alpha);
    dampRot(rig.weaponPivot, wepX, 0, wepZ, alpha);
    dampRot(rig.leftArmPivot, lArmX, 0.32 * returnEase, lArmZ, alpha);
  }
}

export type DeathKind = 'soldier' | 'vehicle' | 'aircraft';

interface ActiveDeath {
  root: THREE.Object3D;
  shadow: THREE.Mesh | null;
  kind: DeathKind;
  elapsed: number;
  duration: number;
  startY: number;
  fallDir: number;
  spinRate: number;
  rig?: R6Rig;
  yaw0: number;
  fallPitch: number;
  fallRoll: number;
}

/**
 * Plays 1.2s death animations on killed models AFTER they have been removed
 * from gameplay arrays (never targetable, never blocks, never double-rewards).
 */
export class DeathFxManager {
  private active: ActiveDeath[] = [];
  private scene: THREE.Scene | null = null;

  spawn(
    scene: THREE.Scene,
    root: THREE.Object3D,
    shadow: THREE.Mesh | null,
    kind: DeathKind,
    quality: EffectsQuality,
    rig?: R6Rig,
    hitFromYaw?: number
  ): void {
    this.scene = scene;
    const cap = quality === 'low' ? 12 : 28;
    if (this.active.length >= cap) {
      // Remove and dispose oldest immediately to keep frame rate steady
      const oldest = this.active.shift();
      if (oldest) this.cleanupOne(oldest);
    }
    this.active.push({
      root,
      shadow,
      kind,
      elapsed: 0,
      duration: 1.2,
      startY: root.position.y,
      fallDir: Math.random() < 0.5 ? -1 : 1,
      spinRate: (Math.random() < 0.5 ? -1 : 1) * (kind === 'aircraft' ? 9.5 : 2.1),
      rig: kind === 'soldier' && rig && rig.leftLegPivot && !rig.isTank ? rig : undefined,
      yaw0: root.rotation.y,
      ...(() => {
        // Fall away from the shot: shot from the front → fall backwards, from behind → forwards, from the side → sideways.
        const rel = hitFromYaw !== undefined ? yawDelta(hitFromYaw, root.rotation.y) : Math.random() * Math.PI * 2 - Math.PI;
        return {
          fallPitch: -Math.cos(rel) * (Math.PI * 0.46),
          fallRoll: Math.sin(rel) * -0.55,
        };
      })(),
    });
  }

  update(dt: number, quality: EffectsQuality): void {
    for (let i = this.active.length - 1; i >= 0; i--) {
      const d = this.active[i];
      d.elapsed += dt;
      const p = Math.min(1, d.elapsed / d.duration);

      if (d.kind === 'soldier' && d.rig) {
        poseSoldierDeath(d.root, d.rig, p, d.yaw0, d.fallPitch, d.fallRoll, d.fallDir, d.startY, quality);
      } else if (d.kind === 'soldier') {
        const fallT = Math.min(1, p / 0.45);
        const fallEase = 1 - Math.pow(1 - fallT, 3);
        d.root.rotation.x = -fallEase * (Math.PI * 0.46);
        if (quality === 'high') {
          d.root.rotation.z = d.fallDir * fallEase * 0.22;
        }
        const sinkT = p > 0.65 ? (p - 0.65) / 0.35 : 0;
        d.root.position.y = d.startY - sinkT * 0.85;
      } else if (d.kind === 'vehicle') {
        if (p < 0.35) {
          const hop = Math.sin((p / 0.35) * Math.PI);
          d.root.position.y = d.startY + (quality === 'low' ? hop * 0.35 : hop * 0.85);
          d.root.rotation.x = (p / 0.35) * 0.24;
          d.root.rotation.z = d.fallDir * (p / 0.35) * 0.16;
        } else {
          const settle = Math.min(1, (p - 0.35) / 0.25);
          const sink = p > 0.68 ? (p - 0.68) / 0.32 : 0;
          d.root.position.y = d.startY - sink * 1.1;
          d.root.rotation.x = THREE.MathUtils.lerp(0.24, 0.12, settle);
          d.root.rotation.z = THREE.MathUtils.lerp(d.fallDir * 0.16, d.fallDir * 0.22, settle);
        }
      } else {
        // Aircraft spin-down crash
        d.root.rotation.y += dt * d.spinRate * (0.4 + p * 0.8);
        d.root.rotation.x = p * 0.72;
        d.root.rotation.z = d.fallDir * p * 0.55;
        d.root.position.y = Math.max(-0.9, d.startY + (quality === 'low' ? -p * 3.2 : -p * p * 4.1));
      }

      const shMat = d.shadow?.material as THREE.MeshBasicMaterial | undefined;
      if (shMat && 'opacity' in shMat) {
        shMat.opacity = Math.max(0, 0.42 * (1 - p));
      }

      if (p >= 1) {
        this.cleanupOne(d);
        this.active.splice(i, 1);
      }
    }
  }

  clear(): void {
    for (const d of this.active) this.cleanupOne(d);
    this.active.length = 0;
  }

  private cleanupOne(d: ActiveDeath): void {
    this.scene?.remove(d.root);
    if (d.shadow) {
      this.scene?.remove(d.shadow);
      (d.shadow.material as THREE.Material).dispose();
    }
    disposeObject3D(d.root);
  }
}

interface PooledParticle {
  mesh: THREE.Mesh;
  active: boolean;
  vx: number;
  vy: number;
  vz: number;
  life: number;
  maxLife: number;
  startScale: number;
  endScale: number;
  gravity: number;
}

/**
 * Reusable pooled burst particle system — zero per-shot Mesh allocation or GC churn.
 */
export class ParticlePool {
  private pool: PooledParticle[] = [];
  private matCache = new Map<number, THREE.MeshBasicMaterial>();
  private scene: THREE.Scene;
  private geo: THREE.BufferGeometry;

  constructor(scene: THREE.Scene, geo: THREE.BufferGeometry, maxSize = 260) {
    this.scene = scene;
    this.geo = geo;
    const defaultMat = this.getMat(0xffffff);
    for (let i = 0; i < maxSize; i++) {
      const mesh = new THREE.Mesh(geo, defaultMat);
      mesh.visible = false;
      this.scene.add(mesh);
      this.pool.push({
        mesh,
        active: false,
        vx: 0,
        vy: 0,
        vz: 0,
        life: 0,
        maxLife: 0.4,
        startScale: 1,
        endScale: 0.05,
        gravity: 9.5,
      });
    }
  }

  private getMat(color: number): THREE.MeshBasicMaterial {
    let m = this.matCache.get(color);
    if (!m) {
      m = new THREE.MeshBasicMaterial({ color });
      this.matCache.set(color, m);
    }
    return m;
  }

  spawnBurst(
    x: number,
    y: number,
    z: number,
    color: number,
    count: number,
    speed: number,
    quality: EffectsQuality
  ): void {
    const cap = quality === 'low' ? Math.max(16, Math.floor(this.pool.length * 0.25)) : this.pool.length;
    const scaledCount = quality === 'low' ? Math.max(1, Math.ceil(count * 0.25)) : count;
    const mat = this.getMat(color);
    let spawned = 0;
    for (let i = 0; i < cap && spawned < scaledCount; i++) {
      const p = this.pool[i];
      if (p.active) continue;
      p.active = true;
      p.mesh.material = mat;
      p.mesh.position.set(x, y, z);
      p.mesh.visible = true;
      const ang = Math.random() * Math.PI * 2;
      const spd = (0.35 + Math.random() * 0.75) * speed;
      p.vx = Math.cos(ang) * spd;
      p.vy = 1.5 + Math.random() * 3.8;
      p.vz = Math.sin(ang) * spd;
      p.life = 0;
      p.maxLife = 0.28 + Math.random() * 0.32;
      p.startScale = 0.65 + Math.random() * 0.55;
      p.endScale = 0.05;
      p.gravity = 9.5;
      p.mesh.scale.setScalar(p.startScale);
      spawned++;
    }
  }

  update(dt: number): void {
    for (let i = 0; i < this.pool.length; i++) {
      const p = this.pool[i];
      if (!p.active) continue;
      p.life += dt;
      if (p.life >= p.maxLife) {
        p.active = false;
        p.mesh.visible = false;
        continue;
      }
      p.vy -= p.gravity * dt;
      p.mesh.position.x += p.vx * dt;
      p.mesh.position.y += p.vy * dt;
      p.mesh.position.z += p.vz * dt;
      const u = p.life / p.maxLife;
      const s = THREE.MathUtils.lerp(p.startScale, p.endScale, u);
      p.mesh.scale.setScalar(Math.max(0.01, s));
    }
  }

  clear(): void {
    for (let i = 0; i < this.pool.length; i++) {
      this.pool[i].active = false;
      this.pool[i].mesh.visible = false;
    }
  }

  dispose(): void {
    for (const p of this.pool) {
      this.scene.remove(p.mesh);
    }
    this.pool.length = 0;
    this.matCache.forEach((m) => m.dispose());
    this.matCache.clear();
  }
}

interface UpgradePulse {
  ring: THREE.Mesh;
  mat: THREE.MeshBasicMaterial;
  elapsed: number;
  duration: number;
  maxScale: number;
}

/** Short ground ring + visual gear-change pulse on tower upgrade (bigger on Tier 5 / Tier 6 Apex). */
export class UpgradeFxManager {
  private active: UpgradePulse[] = [];
  private scene: THREE.Scene | null = null;
  private sharedRingGeo: THREE.RingGeometry;

  constructor() {
    this.sharedRingGeo = new THREE.RingGeometry(0.65, 1.0, 28);
    this.sharedRingGeo.rotateX(-Math.PI / 2);
  }

  trigger(scene: THREE.Scene, x: number, y: number, z: number, isMajor: boolean, quality: EffectsQuality): void {
    this.scene = scene;
    const mat = new THREE.MeshBasicMaterial({
      color: isMajor ? 0xfbbf24 : 0x38bdf8,
      transparent: true,
      opacity: isMajor ? 0.92 : 0.72,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const ring = new THREE.Mesh(this.sharedRingGeo, mat);
    ring.position.set(x, y + 0.1, z);
    ring.scale.setScalar(0.5);
    scene.add(ring);
    this.active.push({
      ring,
      mat,
      elapsed: 0,
      duration: isMajor ? 0.78 : quality === 'low' ? 0.34 : 0.48,
      maxScale: isMajor ? 3.8 : 2.1,
    });
  }

  update(dt: number): void {
    for (let i = this.active.length - 1; i >= 0; i--) {
      const u = this.active[i];
      u.elapsed += dt;
      const p = Math.min(1, u.elapsed / u.duration);
      const ease = 1 - Math.pow(1 - p, 3);
      u.ring.scale.setScalar(0.5 + ease * u.maxScale);
      u.mat.opacity = (1 - p) * 0.85;
      if (p >= 1) {
        this.scene?.remove(u.ring);
        u.mat.dispose();
        this.active.splice(i, 1);
      }
    }
  }

  clear(): void {
    for (const u of this.active) {
      this.scene?.remove(u.ring);
      u.mat.dispose();
    }
    this.active.length = 0;
  }

  dispose(): void {
    this.clear();
    this.sharedRingGeo.dispose();
  }
}

/**
 * Cobalt-9 1.8s weapon swap choreography (non-Mastery 3):
 *   0.00-0.25: Lower active weapon
 *   0.25-0.50: Stow weapon away from view (swap visible model at midpoint!)
 *   0.50-0.78: Draw replacement weapon forward
 *   0.78-1.00: Lock into shoulder with crisp snap
 */
export function applyCobaltSwapPose(
  rig: {
    rightArmPivot: THREE.Object3D;
    leftArmPivot: THREE.Object3D;
    weaponPivot: THREE.Object3D;
    torsoPivot: THREE.Object3D;
  },
  prog: number,
  alpha: number
): void {
  const p = THREE.MathUtils.clamp(prog, 0, 1);
  let tuck = 0;
  let torsoTurn = 0;
  if (p < 0.25) {
    tuck = (p / 0.25) * 0.55;
    torsoTurn = tuck * 0.25;
  } else if (p < 0.5) {
    tuck = 0.55 + ((p - 0.25) / 0.25) * 0.45;
    torsoTurn = 0.14 + ((p - 0.25) / 0.25) * 0.22;
  } else if (p < 0.78) {
    tuck = 1.0 - (p - 0.5) / 0.28;
    torsoTurn = (1.0 - (p - 0.5) / 0.28) * 0.36;
  } else {
    const snap = Math.sin(((p - 0.78) / 0.22) * Math.PI);
    tuck = -snap * 0.08;
    torsoTurn = 0;
  }

  dampRot(rig.rightArmPivot, -Math.PI / 2 + 0.12 + tuck * 0.85, -0.06, tuck * 0.38, alpha);
  dampRot(rig.leftArmPivot, -Math.PI / 2 + 0.18 + tuck * 0.72, 0.44, -0.14 - tuck * 0.28, alpha);
  dampRot(rig.weaponPivot, Math.PI / 2 - 0.1 + tuck * 0.55, 0, tuck * 0.42, alpha);
  rig.torsoPivot.rotation.z = THREE.MathUtils.lerp(rig.torsoPivot.rotation.z, torsoTurn * 0.16, alpha);
}
