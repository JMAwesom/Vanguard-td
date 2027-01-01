import * as THREE from 'three';
import type { R6Rig } from './models';
import type { TowerType } from './types';
import { applyReloadPose, type EffectsQuality } from './combatAnim';

/**
 * Option D — Hybrid Animation System for Vanguard TD.
 *
 *   - Hero Towers (~11 named operators: Ranger, Recon Sniper, Engineer, Gunslinger,
 *     Assassin, JTAC, Drone Operator, Cobalt-9, Headhunter, Marksman, Leviathan):
 *       Procedural IK layer solving two-handed foregrip arm planting, ground-planted
 *       foot stepping & weight transfer, head aim-lead tracking, and recoil wave
 *       propagation through weapon -> arm -> torso -> stabilized head.
 *
 *   - Crowds (spawner units & enemies):
 *       Lightweight state-blended procedural clip controller (`walk`, `idle`, `aim`,
 *       `fire`, `reload` + non-accumulating `flinch`) with zero per-frame allocations
 *       so weak phones and potato PCs stay smooth at 60 FPS.
 *
 * Purely visual: never alters hitboxes, muzzlePoint world positions for combat logic,
 * cooldowns, damage, or existing pivot names.
 */

// ---------------------------------------------------------------------------
// Shared zero-allocation scratch math
// ---------------------------------------------------------------------------
const _foregripLocal = new THREE.Vector3();
const _foregripTorso = new THREE.Vector3();
const _shoulderToGrip = new THREE.Vector3();
const _qArm = new THREE.Quaternion();
const _qWep = new THREE.Quaternion();
const _vRightPos = new THREE.Vector3();
const _vWepPos = new THREE.Vector3();

function wrapAngle(a: number): number {
  let r = a;
  while (r > Math.PI) r -= Math.PI * 2;
  while (r < -Math.PI) r += Math.PI * 2;
  return r;
}

function dampAngle(cur: number, target: number, lambda: number, dt: number): number {
  const diff = wrapAngle(target - cur);
  return cur + diff * (1 - Math.exp(-lambda * dt));
}

// ---------------------------------------------------------------------------
// Part 1: Hero Tower Procedural IK Rig (Option B)
// ---------------------------------------------------------------------------

/** Hero towers receiving the full procedural IK pass. */
export const HERO_IK_TOWERS: ReadonlySet<TowerType> = new Set<TowerType>([
  'ranger',
  'recon_sniper',
  'engineer',
  'gunslinger',
  'assassin',
  'jtac',
  'drone_operator',
  'cobalt_9',
  'headhunter',
  'marksman',
  'leviathan',
]);

/** Prone towers keep legs planted flat rather than stepping during yaw turns. */
const PRONE_HERO_TOWERS: ReadonlySet<TowerType> = new Set<TowerType>([
  'recon_sniper',
]);

/** Hero towers with custom melee / dual-wield / non-standard off-hand animation. */
const NO_FOREGRIP_IK: ReadonlySet<TowerType> = new Set<TowerType>([
  'gunslinger',
  'headhunter',
  'leviathan',
]);

export interface HeroIKState {
  /** Base yaw the feet are currently planted toward (world/root space). */
  footYaw: number;
  /** Progress of an active foot catch-up step (0 = planted, >0 = stepping). */
  stepPhase: number;
  /** Which leg steps next during yaw catch-up. */
  stepSide: 1 | -1;
  /** Secondary torso recoil rock-back (lags slightly behind weapon kick). */
  torsoRecoil: number;
  /** Tertiary arm absorption kick (sits between weapon and torso). */
  armRecoil: number;
  /** Smoothly damped target aim-lead yaw for head tracking. */
  headLeadYaw: number;
  /** Previous frame's torso yaw for tracking turn angular velocity. */
  prevYaw: number;
  /** Smoothed torso angular velocity (rad/s). */
  yawVel: number;
  /** Captured rest X/Z offsets of torso & legs so we never drift or accumulate. */
  baseTorsoY: number;
  baseTorsoZ: number;
  baseLeftLegY: number;
  baseRightLegY: number;
  baseLeftLegX: number;
  baseRightLegX: number;
  /** Half-width between hip pivots so feet orbit cleanly around Y when stepping. */
  hipHalfOffset: number;
  /** True when the rig has legs parented directly to rootPivot (standard R6). */
  legsIndependent: boolean;
}

export interface HeroIKSubject {
  id: number;
  type: TowerType;
  angleY: number;
  recoil: number;
  cooldown: number;
  reloading?: boolean;
  aimState: 'idle' | 'aiming' | 'ready';
  ikState?: HeroIKState;
  /** Optional world-space pitch hint toward flying targets (radians, positive = up). */
  aimPitch?: number;
  /** Optional Cobalt-9 swap active flag so we don't override weapon swap choreography. */
  cobaltSwapTimer?: number;
  /** Optional Headhunter slash timer so melee swing retains priority. */
  slashAnimTimer?: number;
}

function ensureHeroIKState(t: HeroIKSubject, rig: R6Rig): HeroIKState {
  if (!t.ikState) {
    t.ikState = {
      footYaw: t.angleY,
      stepPhase: 0,
      stepSide: 1,
      torsoRecoil: 0,
      armRecoil: 0,
      headLeadYaw: 0,
      prevYaw: t.angleY,
      yawVel: 0,
      baseTorsoY: rig.torsoPivot.position.y,
      baseTorsoZ: rig.torsoPivot.position.z,
      baseLeftLegY: rig.leftLegPivot.position.y,
      baseRightLegY: rig.rightLegPivot.position.y,
      baseLeftLegX: rig.leftLegPivot.rotation.x,
      baseRightLegX: rig.rightLegPivot.rotation.x,
      hipHalfOffset: Math.abs(rig.leftLegPivot.position.x) || 0.22,
      legsIndependent: rig.leftLegPivot.parent === rig.rootPivot && rig.rightLegPivot.parent === rig.rootPivot,
    };
  }
  return t.ikState;
}

/**
 * Solves exact analytical shoulder-to-foregrip IK in torso-local space so the
 * hero's left (support) hand stays physically planted on the weapon's foregrip
 * through low-ready, aiming, flying-target pitch, and recoil kick.
 *
 * Uses zero heap allocations.
 */
function solveForegripLeftArmIK(rig: R6Rig, foregripOffsetY: number, foregripOffsetZ: number, blend: number): void {
  // Prefer explicit SupportGrip weapon anchor when present on the rig
  if (rig.supportGrip) {
    _foregripLocal.copy(rig.supportGrip.position);
  } else {
    _foregripLocal.set(0, foregripOffsetY, foregripOffsetZ);
  }

  _qWep.setFromEuler(rig.weaponPivot.rotation);
  _vWepPos.copy(rig.weaponPivot.position);
  _foregripLocal.applyQuaternion(_qWep).add(_vWepPos);

  _qArm.setFromEuler(rig.rightArmPivot.rotation);
  _vRightPos.copy(rig.rightArmPivot.position);
  _foregripTorso.copy(_foregripLocal).applyQuaternion(_qArm).add(_vRightPos);

  // Vector from left shoulder pivot to foregrip point
  _shoulderToGrip.subVectors(_foregripTorso, rig.leftArmPivot.position);
  const dx = _shoulderToGrip.x;
  const dy = _shoulderToGrip.y;
  const dz = _shoulderToGrip.z;
  const horizLen = Math.hypot(dy, dz);
  if (horizLen < 0.05) return;

  // R6 arm hangs down along -Y:
  //   rx = -atan2(dz, -dy)  (forward +Z -> -pi/2)
  //   rz =  atan2(dx, horizLen) (reach right across chest -> +rz)
  const targetRx = THREE.MathUtils.clamp(-Math.atan2(dz, -dy), -Math.PI * 0.85, 0.35);
  const targetRz = THREE.MathUtils.clamp(Math.atan2(dx, horizLen), -0.15, 1.15);

  rig.leftArmPivot.rotation.x = THREE.MathUtils.lerp(rig.leftArmPivot.rotation.x, targetRx, blend);
  rig.leftArmPivot.rotation.z = THREE.MathUtils.lerp(rig.leftArmPivot.rotation.z, targetRz, blend);
  rig.leftArmPivot.rotation.y = THREE.MathUtils.lerp(rig.leftArmPivot.rotation.y, 0.08, blend * 0.5);
}

/**
 * Solves left (support) hand IK to the torso's ChestGrip anchor for one-handed
 * pistol operators (e.g., Gunslinger off-hand brace). Zero heap allocations.
 */
function solveChestLeftArmIK(rig: R6Rig, blend: number): void {
  if (rig.chestGrip) {
    _foregripTorso.copy(rig.chestGrip.position);
  } else {
    _foregripTorso.set(0.06, 0.02, 0.28);
  }
  _shoulderToGrip.subVectors(_foregripTorso, rig.leftArmPivot.position);
  const dx = _shoulderToGrip.x;
  const dy = _shoulderToGrip.y;
  const dz = _shoulderToGrip.z;
  const horizLen = Math.hypot(dy, dz);
  if (horizLen < 0.05) return;

  const targetRx = THREE.MathUtils.clamp(-Math.atan2(dz, -dy), -1.45, 0.2);
  const targetRz = THREE.MathUtils.clamp(Math.atan2(dx, horizLen), 0.1, 1.15);
  rig.leftArmPivot.rotation.x = THREE.MathUtils.lerp(rig.leftArmPivot.rotation.x, targetRx, blend);
  rig.leftArmPivot.rotation.z = THREE.MathUtils.lerp(rig.leftArmPivot.rotation.z, targetRz, blend);
}

/**
 * Runs the procedural IK pass for a hero tower after its weapon logic has set
 * desired yaw, recoil, and reload state.
 *
 * Skips cleanly when `rig` lacks standard limb pivots or during special melee/swap moves.
 */
export function applyHeroIK(
  t: HeroIKSubject,
  rig: R6Rig,
  time: number,
  dt: number,
  lowQuality = false
): void {
  if (!HERO_IK_TOWERS.has(t.type) || rig.isTank || rig.wheels?.length) return;
  const st = ensureHeroIKState(t, rig);
  const safeDt = Math.min(0.05, Math.max(0.0001, dt));

  // Track torso turn velocity for head aim-lead and foot catch-up stepping
  const rawYawDiff = wrapAngle(t.angleY - st.prevYaw);
  st.prevYaw = t.angleY;
  st.yawVel = THREE.MathUtils.damp(st.yawVel, rawYawDiff / safeDt, 10, safeDt);

  // --- 1. Recoil Wave Propagation (Weapon -> Arm -> Torso -> Stabilized Head) ---
  // Weapon kicks instantly; arm follows rapidly; torso absorbs weight slightly slower.
  st.armRecoil = THREE.MathUtils.damp(st.armRecoil, t.recoil, t.recoil > st.armRecoil ? 28 : 13, safeDt);
  st.torsoRecoil = THREE.MathUtils.damp(st.torsoRecoil, st.armRecoil, st.armRecoil > st.torsoRecoil ? 16 : 8, safeDt);

  const isHeavy = t.type === 'cobalt_9' || t.type === 'marksman' || t.type === 'recon_sniper';
  const recoilScale = isHeavy ? 1.25 : 0.9;
  const kickBack = st.torsoRecoil * 0.14 * recoilScale;
  const kickTwist = st.torsoRecoil * 0.055 * recoilScale;

  // --- 2. Ground-Planted Feet IK & Weight Shift ---
  const stanceTag = rig.torsoPivot.userData.stance as ('kneeling' | 'prone' | undefined);
  const isProne = stanceTag === 'prone' || PRONE_HERO_TOWERS.has(t.type) && stanceTag !== 'kneeling' && rig.torsoPivot.position.y < 0.65;
  const isKneeling = stanceTag === 'kneeling';
  const isGroundedStance = isProne || isKneeling;
  const isIdle = t.aimState === 'idle' && t.recoil <= 0.001 && !t.reloading;
  const breath = !lowQuality ? Math.sin(time * 2.05 + t.id * 1.73) * 0.014 : 0;

  let stepLiftL = 0;
  let stepLiftR = 0;
  let stepSwingL = 0;
  let stepSwingR = 0;
  let weightDip = 0;
  let weightRoll = 0;

  if (!isGroundedStance && st.legsIndependent && !lowQuality) {
    const yawDiffFromFeet = wrapAngle(rig.torsoPivot.rotation.y - st.footYaw);
    const stepThreshold = 0.36; // ~21° before feet pivot/step to follow torso

    if (Math.abs(yawDiffFromFeet) > stepThreshold && st.stepPhase <= 0) {
      st.stepPhase = 0.001;
      st.stepSide = yawDiffFromFeet > 0 ? 1 : -1;
    }

    if (st.stepPhase > 0) {
      st.stepPhase = Math.min(1, st.stepPhase + safeDt * 4.4);
      const ease = st.stepPhase * st.stepPhase * (3 - 2 * st.stepPhase);
      const arc = Math.sin(st.stepPhase * Math.PI);

      // Catch foot yaw smoothly during step mid-swing
      st.footYaw = dampAngle(st.footYaw, rig.torsoPivot.rotation.y, 6 + ease * 8, safeDt);
      weightDip = -arc * 0.04;
      weightRoll = -st.stepSide * arc * 0.055;

      if (st.stepSide === 1) {
        stepLiftL = arc * 0.09;
        stepSwingL = -arc * 0.24;
        stepSwingR = arc * 0.1;
      } else {
        stepLiftR = arc * 0.09;
        stepSwingR = -arc * 0.24;
        stepSwingL = arc * 0.1;
      }
      if (st.stepPhase >= 1) st.stepPhase = 0;
    } else if (Math.abs(yawDiffFromFeet) > 0.02 && !isIdle) {
      // Subtle planted settle when within comfortable twist cone
      st.footYaw = dampAngle(st.footYaw, rig.torsoPivot.rotation.y, 0.8, safeDt);
    }

    // Apply subtle braced stance & recoil weight transfer on torso
    const stanceSpread = isIdle ? 0.04 : 0.11;
    const footDelta = wrapAngle(st.footYaw - rig.torsoPivot.rotation.y);
    rig.leftLegPivot.rotation.x = THREE.MathUtils.damp(
      rig.leftLegPivot.rotation.x,
      st.baseLeftLegX - stanceSpread + stepSwingL,
      14,
      safeDt
    );
    rig.rightLegPivot.rotation.x = THREE.MathUtils.damp(
      rig.rightLegPivot.rotation.x,
      st.baseRightLegX + stanceSpread + stepSwingR,
      14,
      safeDt
    );
    rig.leftLegPivot.position.y = st.baseLeftLegY + stepLiftL;
    rig.rightLegPivot.position.y = st.baseRightLegY + stepLiftR;
    // Rotate leg pivots in root space and orbit hips around Y so feet stay side-by-side
    const clampedFootYaw = rig.torsoPivot.rotation.y + THREE.MathUtils.clamp(footDelta, -0.58, 0.58);
    const nextLegYaw = dampAngle(rig.leftLegPivot.rotation.y, clampedFootYaw, 10, safeDt);
    rig.leftLegPivot.rotation.y = nextLegYaw;
    rig.rightLegPivot.rotation.y = nextLegYaw;
    const cosY = Math.cos(nextLegYaw);
    const sinY = Math.sin(nextLegYaw);
    rig.leftLegPivot.position.x = -st.hipHalfOffset * cosY;
    rig.leftLegPivot.position.z = st.hipHalfOffset * sinY;
    rig.rightLegPivot.position.x = st.hipHalfOffset * cosY;
    rig.rightLegPivot.position.z = -st.hipHalfOffset * sinY;
  }

  // --- 3. Torso Posture & Breathing Weight Shift ---
  const meleeBusy = (t.slashAnimTimer ?? 0) > 0;
  const swapBusy = (t.cobaltSwapTimer ?? 0) > 0;
  const aimLean = !isProne && !isIdle && !t.reloading ? 0.07 : 0;
  const aimPitchOffset = THREE.MathUtils.clamp(-(t.aimPitch ?? 0) * 0.45, -0.35, 0.25);

  if (!meleeBusy) {
    if (isProne) {
      // Keep prone body flat; only subtle shoulder recoil pulse
      rig.torsoPivot.rotation.z = THREE.MathUtils.damp(rig.torsoPivot.rotation.z, kickTwist * 0.35, 12, safeDt);
    } else if (isKneeling) {
      rig.torsoPivot.rotation.x = THREE.MathUtils.damp(rig.torsoPivot.rotation.x, 0.14 - kickBack * 0.7, 14, safeDt);
      rig.torsoPivot.rotation.z = THREE.MathUtils.damp(rig.torsoPivot.rotation.z, kickTwist * 0.6, 12, safeDt);
      rig.torsoPivot.position.y = THREE.MathUtils.damp(
        rig.torsoPivot.position.y,
        st.baseTorsoY + (isIdle ? breath * 0.65 : breath * 0.3),
        10,
        safeDt
      );
    } else {
      rig.torsoPivot.rotation.x = THREE.MathUtils.damp(
        rig.torsoPivot.rotation.x,
        aimLean + aimPitchOffset - kickBack,
        14,
        safeDt
      );
      rig.torsoPivot.rotation.z = THREE.MathUtils.damp(
        rig.torsoPivot.rotation.z,
        weightRoll + kickTwist,
        12,
        safeDt
      );
      rig.torsoPivot.position.y = THREE.MathUtils.damp(
        rig.torsoPivot.position.y,
        st.baseTorsoY + (isIdle ? breath : breath * 0.4) + weightDip - st.torsoRecoil * 0.035,
        10,
        safeDt
      );
      rig.torsoPivot.position.z = THREE.MathUtils.damp(
        rig.torsoPivot.position.z,
        st.baseTorsoZ - st.torsoRecoil * 0.055,
        16,
        safeDt
      );
    }
  }

  // --- 4. Head Aim-Lead & Sight-Picture Stabilization ---
  const leadTarget = isIdle
    ? (lowQuality ? 0 : Math.sin(time * (0.58 + (t.id % 5) * 0.09) + t.id * 2.1) * 0.42)
    : THREE.MathUtils.clamp(st.yawVel * 0.065, -0.28, 0.28);
  st.headLeadYaw = THREE.MathUtils.damp(st.headLeadYaw, leadTarget, isIdle ? 3.5 : 10, safeDt);
  rig.headPivot.rotation.y = st.headLeadYaw;
  // Counter-pitch head slightly against torso lean/recoil so optics stay level on target
  const headCounterPitch = isProne
    ? -rig.torsoPivot.rotation.x + 0.08
    : -rig.torsoPivot.rotation.x * 0.65 + (isIdle ? 0 : -0.02);
  rig.headPivot.rotation.x = THREE.MathUtils.damp(rig.headPivot.rotation.x, headCounterPitch, 11, safeDt);

  // --- 5. Two-Handed Foregrip Plant IK / One-Handed ChestGrip IK ---
  if (!t.reloading && !meleeBusy && !swapBusy) {
    const ikBlend = lowQuality ? 0.5 : 0.85;
    if (rig.weaponKind === 'two_handed' && !NO_FOREGRIP_IK.has(t.type)) {
      // Subtle arm kickback pulse right after firing
      if (st.armRecoil > 0.01) {
        rig.rightArmPivot.rotation.x = THREE.MathUtils.lerp(
          rig.rightArmPivot.rotation.x,
          rig.rightArmPivot.rotation.x + st.armRecoil * 0.09,
          0.35
        );
      }
      const gripOffsetZ = t.type === 'cobalt_9' || t.type === 'marksman' ? 0.54 : 0.42;
      solveForegripLeftArmIK(rig, -0.04, gripOffsetZ, ikBlend);
    } else if (rig.weaponKind === 'pistol' && !rig.hasShield && t.type === 'gunslinger') {
      // Keep single-pistol off-hand cleanly anchored to ChestGrip (unless dual-wielding / high-noon)
      solveChestLeftArmIK(rig, ikBlend * 0.7);
    }
  }
}

// ---------------------------------------------------------------------------
// Part 2: Crowd Shared Motion Layer / Clip Blending (Option A)
// ---------------------------------------------------------------------------

export type CrowdClipState = 'walk' | 'idle' | 'aim' | 'fire' | 'reload' | 'retreat';

export interface CrowdAnimState {
  wWalk: number;
  wAim: number;
  wFire: number;
  wReload: number;
  wRetreat: number;
  /** Propagated secondary recoil stored cleanly on the unit. */
  torsoKick: number;
}

export interface CrowdUnitSubject {
  id: number;
  speed: number;
  walkPhase: number;
  recoil: number;
  reloading: boolean;
  reloadTimer: number;
  reloadDuration: number;
  stopped: boolean;
  retreating?: boolean;
  aimState: 'idle' | 'aiming' | 'ready';
  hitFlinch?: number;
  baseTorsoY?: number;
  rig: R6Rig;
  animState?: CrowdAnimState;
}

function ensureCrowdAnimState(u: CrowdUnitSubject): CrowdAnimState {
  if (!u.animState) {
    u.animState = {
      wWalk: u.stopped ? 0 : 1,
      wAim: u.stopped ? 1 : 0,
      wFire: 0,
      wReload: u.reloading ? 1 : 0,
      wRetreat: u.retreating ? 1 : 0,
      torsoKick: 0,
    };
  }
  return u.animState;
}

/**
 * Cheap, smooth state-blended clip controller for spawner squads (`unit`).
 * Blends between `walk`, `retreat`, `aim`, `fire`, and `reload` with zero snaps
 * and zero allocations, while keeping wheeled/tracked vehicles grounded.
 */
export function applyCrowdUnitClipBlend(
  u: CrowdUnitSubject,
  dt: number,
  quality: EffectsQuality,
  isDistant = false
): void {
  const safeDt = Math.min(0.05, Math.max(0.0001, dt));
  const st = ensureCrowdAnimState(u);

  // Decay non-accumulating hit flinch cleanly back to 0
  const flinch = THREE.MathUtils.damp(u.hitFlinch ?? 0, 0, 14, safeDt);
  u.hitFlinch = flinch < 0.005 ? 0 : flinch;

  // Propagated recoil wave for weapons/vehicles
  st.torsoKick = THREE.MathUtils.damp(st.torsoKick, u.recoil, u.recoil > st.torsoKick ? 26 : 11, safeDt);

  // Vehicles keep grounded chassis + smooth wheel spin / recoil rock (no biped blend)
  if (u.rig.wheels?.length) {
    if (!u.stopped || u.retreating) {
      for (const w of u.rig.wheels) w.rotation.x += safeDt * u.speed * 2.2;
    }
    const baseY = u.baseTorsoY ?? 0;
    const rumble = !isDistant && quality === 'high' && (!u.stopped || u.retreating)
      ? Math.abs(Math.sin(u.walkPhase * 2.4)) * 0.025
      : 0;
    u.rig.torsoPivot.position.y = THREE.MathUtils.damp(u.rig.torsoPivot.position.y, baseY + rumble, 12, safeDt);
    u.rig.torsoPivot.rotation.x = THREE.MathUtils.damp(
      u.rig.torsoPivot.rotation.x,
      -st.torsoKick * 0.045 - flinch * 0.06,
      14,
      safeDt
    );
    u.rig.torsoPivot.rotation.z = THREE.MathUtils.damp(u.rig.torsoPivot.rotation.z, 0, 10, safeDt);
    return;
  }
  if (u.rig.isTank) {
    const baseY = u.baseTorsoY ?? 0.55;
    u.rig.torsoPivot.position.y = THREE.MathUtils.damp(u.rig.torsoPivot.position.y, baseY, 12, safeDt);
    u.rig.torsoPivot.rotation.x = THREE.MathUtils.damp(
      u.rig.torsoPivot.rotation.x,
      -st.torsoKick * 0.055 - flinch * 0.04,
      12,
      safeDt
    );
    return;
  }

  // Smooth clip weight targets
  const targetRetreat = u.retreating ? 1 : 0;
  const targetReload = !u.retreating && u.reloading ? 1 : 0;
  const targetWalk = !u.retreating && !u.reloading && !u.stopped ? 1 : 0;
  const targetAim = !u.retreating && !u.reloading && u.stopped ? 1 : 0;
  const targetFire = !u.retreating && !u.reloading && u.recoil > 0.02 ? 1 : 0;

  const blendLambda = 11;
  st.wRetreat = THREE.MathUtils.damp(st.wRetreat, targetRetreat, blendLambda, safeDt);
  st.wReload = THREE.MathUtils.damp(st.wReload, targetReload, 12, safeDt);
  st.wWalk = THREE.MathUtils.damp(st.wWalk, targetWalk, blendLambda, safeDt);
  st.wAim = THREE.MathUtils.damp(st.wAim, targetAim, 10, safeDt);
  st.wFire = THREE.MathUtils.damp(st.wFire, targetFire, 22, safeDt);

  // Advance stride phase scaled to movement weight so stopping smoothly decelerates legs
  const moveWeight = Math.max(st.wWalk, st.wRetreat);
  if (moveWeight > 0.02) {
    const freq = u.retreating ? 5.0 : 4.4;
    u.walkPhase += safeDt * u.speed * freq * (0.35 + 0.65 * moveWeight);
  }
  const s = Math.sin(u.walkPhase);

  // Legs: smoothly blended between march, retreat jog, and braced aim stance
  const swingAmp = (st.wWalk * 0.62 + st.wRetreat * 0.72);
  const legL = s * swingAmp - st.wAim * 0.08;
  const legR = -s * swingAmp + st.wAim * 0.08;
  const legAlpha = 1 - Math.exp(-14 * safeDt);
  u.rig.leftLegPivot.rotation.x = THREE.MathUtils.lerp(u.rig.leftLegPivot.rotation.x, legL, legAlpha);
  u.rig.rightLegPivot.rotation.x = THREE.MathUtils.lerp(u.rig.rightLegPivot.rotation.x, legR, legAlpha);

  // Torso weight shift, step bob, recoil wave, and non-accumulating hit flinch
  const swayZ = s * (st.wWalk * 0.085 + st.wRetreat * 0.1);
  const twistY = isDistant || quality === 'low' ? 0 : s * (st.wWalk * 0.095 + st.wRetreat * 0.11);
  const stepBob = Math.abs(s) * (st.wWalk * 0.08 + st.wRetreat * 0.095);
  const torsoLeanX = st.wRetreat * 0.09 + st.wAim * 0.04 - st.torsoKick * 0.07 - flinch * 0.22;

  u.rig.torsoPivot.rotation.x = THREE.MathUtils.lerp(u.rig.torsoPivot.rotation.x, torsoLeanX, legAlpha);
  u.rig.torsoPivot.rotation.y = THREE.MathUtils.lerp(u.rig.torsoPivot.rotation.y, twistY, legAlpha);
  u.rig.torsoPivot.rotation.z = THREE.MathUtils.lerp(u.rig.torsoPivot.rotation.z, swayZ + st.torsoKick * 0.03, legAlpha);
  u.rig.torsoPivot.position.y = THREE.MathUtils.lerp(u.rig.torsoPivot.position.y, 1.25 + stepBob - st.torsoKick * 0.025, legAlpha);
  u.rig.headPivot.rotation.x = THREE.MathUtils.lerp(u.rig.headPivot.rotation.x, -torsoLeanX * 0.5, legAlpha);

  // Arms & weapon pose blended across Retreat / Reload / Walk / Aim+Fire
  if (st.wRetreat > 0.55) {
    u.rig.leftArmPivot.rotation.x = THREE.MathUtils.lerp(u.rig.leftArmPivot.rotation.x, -s * 0.48, legAlpha);
    u.rig.leftArmPivot.rotation.z = THREE.MathUtils.lerp(u.rig.leftArmPivot.rotation.z, 0.08, legAlpha);
    u.rig.rightArmPivot.rotation.x = THREE.MathUtils.lerp(u.rig.rightArmPivot.rotation.x, s * 0.48, legAlpha);
    u.rig.rightArmPivot.rotation.z = THREE.MathUtils.lerp(u.rig.rightArmPivot.rotation.z, -0.08, legAlpha);
  } else if (u.reloading) {
    const rAlpha = 1 - Math.exp(-12 * safeDt);
    if (u.rig.hasShield && u.rig.weaponKind !== 'two_handed') {
      u.rig.rightArmPivot.rotation.x = THREE.MathUtils.lerp(u.rig.rightArmPivot.rotation.x, -Math.PI / 2 + 0.36, rAlpha);
      u.rig.weaponPivot.rotation.x = THREE.MathUtils.lerp(u.rig.weaponPivot.rotation.x, Math.PI / 2 + 0.28, rAlpha);
      u.rig.leftArmPivot.rotation.x = THREE.MathUtils.lerp(u.rig.leftArmPivot.rotation.x, -0.68, rAlpha);
      u.rig.leftArmPivot.rotation.z = THREE.MathUtils.lerp(u.rig.leftArmPivot.rotation.z, 0.34, rAlpha);
    } else {
      const prog = 1 - Math.max(0, u.reloadTimer / Math.max(0.1, u.reloadDuration));
      applyReloadPose(u.rig, u.rig.weaponKind === 'two_handed' ? 'two_handed' : 'pistol', prog, rAlpha);
    }
  } else {
    const lowReady = st.wAim < 0.35 && u.aimState === 'idle';
    const rec = st.torsoKick;
    const armSway = s * 0.045 * st.wWalk;
    if (u.rig.weaponKind === 'two_handed') {
      const rX = lowReady ? -Math.PI / 2 + 0.68 + armSway : -Math.PI / 2 + 0.14 + rec * 0.24 + armSway;
      const lX = lowReady ? -Math.PI / 2 + 0.78 - armSway * 0.65 : -Math.PI / 2 + 0.24 + rec * 0.2 - armSway * 0.65;
      const wX = lowReady ? Math.PI / 2 - 0.14 - armSway * 0.25 : Math.PI / 2 - 0.14 - rec * 0.32 - armSway * 0.25;
      u.rig.rightArmPivot.rotation.x = THREE.MathUtils.lerp(u.rig.rightArmPivot.rotation.x, rX, legAlpha);
      u.rig.rightArmPivot.rotation.z = THREE.MathUtils.lerp(u.rig.rightArmPivot.rotation.z, -0.22, legAlpha);
      u.rig.leftArmPivot.rotation.x = THREE.MathUtils.lerp(u.rig.leftArmPivot.rotation.x, lX, legAlpha);
      u.rig.leftArmPivot.rotation.z = THREE.MathUtils.lerp(u.rig.leftArmPivot.rotation.z, 0.62, legAlpha);
      u.rig.weaponPivot.rotation.x = THREE.MathUtils.lerp(u.rig.weaponPivot.rotation.x, wX, legAlpha);
      u.rig.weaponPivot.rotation.z = THREE.MathUtils.lerp(u.rig.weaponPivot.rotation.z, 0.22, legAlpha);
    } else if (u.rig.weaponKind === 'pistol') {
      const rX = lowReady ? -Math.PI / 2 + 0.74 + s * 0.035 * st.wWalk : -Math.PI / 2 + 0.08 + rec * 0.28;
      const wX = lowReady ? Math.PI / 2 - 0.08 : Math.PI / 2 - 0.08 - rec * 0.32;
      u.rig.rightArmPivot.rotation.x = THREE.MathUtils.lerp(u.rig.rightArmPivot.rotation.x, rX, legAlpha);
      u.rig.weaponPivot.rotation.x = THREE.MathUtils.lerp(u.rig.weaponPivot.rotation.x, wX, legAlpha);
      if (u.rig.hasShield) {
        u.rig.leftArmPivot.rotation.x = THREE.MathUtils.lerp(u.rig.leftArmPivot.rotation.x, -0.68, legAlpha);
        u.rig.leftArmPivot.rotation.z = THREE.MathUtils.lerp(u.rig.leftArmPivot.rotation.z, 0.34, legAlpha);
      } else {
        u.rig.leftArmPivot.rotation.x = THREE.MathUtils.lerp(u.rig.leftArmPivot.rotation.x, -1.12, legAlpha);
        u.rig.leftArmPivot.rotation.z = THREE.MathUtils.lerp(u.rig.leftArmPivot.rotation.z, 0.82, legAlpha);
      }
    } else if (u.rig.armWeaponMode === 'dual_arm') {
      const rX = lowReady ? -0.45 + armSway : -Math.PI / 2 + 0.04 + rec * 0.2;
      const lX = lowReady ? -0.45 - armSway : -Math.PI / 2 + 0.04 + rec * 0.16;
      u.rig.rightArmPivot.rotation.x = THREE.MathUtils.lerp(u.rig.rightArmPivot.rotation.x, rX, legAlpha);
      u.rig.rightArmPivot.rotation.z = THREE.MathUtils.lerp(u.rig.rightArmPivot.rotation.z, -0.06, legAlpha);
      u.rig.leftArmPivot.rotation.x = THREE.MathUtils.lerp(u.rig.leftArmPivot.rotation.x, lX, legAlpha);
      u.rig.leftArmPivot.rotation.z = THREE.MathUtils.lerp(u.rig.leftArmPivot.rotation.z, 0.06, legAlpha);
    } else if (u.rig.armWeaponMode === 'single_arm') {
      const rX = lowReady ? -0.38 + armSway : -Math.PI / 2 + 0.05 + rec * 0.26;
      const lX = lowReady ? -s * 0.42 : -0.48 + rec * 0.06;
      u.rig.rightArmPivot.rotation.x = THREE.MathUtils.lerp(u.rig.rightArmPivot.rotation.x, rX, legAlpha);
      u.rig.rightArmPivot.rotation.z = THREE.MathUtils.lerp(u.rig.rightArmPivot.rotation.z, -0.04, legAlpha);
      u.rig.leftArmPivot.rotation.x = THREE.MathUtils.lerp(u.rig.leftArmPivot.rotation.x, lX, legAlpha);
      u.rig.leftArmPivot.rotation.z = THREE.MathUtils.lerp(u.rig.leftArmPivot.rotation.z, 0.08, legAlpha);
    }
  }
}
