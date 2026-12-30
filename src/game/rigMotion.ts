import * as THREE from 'three';
import type { R6Rig } from './models';

/**
 * Hybrid animation layer (the "non-pivot-only" upgrade for the box rigs).
 *
 *  - Hero rigs (towers + allied units) get a *post-animation* layer: the existing pose code still runs,
 *    then this layer blends in hand-planting IK, spring follow-through (recoil, head lag) and directional
 *    hit reactions. The raw animated pose is saved and restored at the start of the next frame, so this layer
 *    never feeds back into (or fights with) the older lerp-based animation code.
 *  - Crowd rigs (enemies) use cheap stride-matched gaits, directional flinch and a staged collapse death.
 *
 * Everything is allocation-free per frame and can be reduced for low-end devices.
 */

export type MotionQuality = 'low' | 'high';

const LEG_LENGTH = 0.82; // hip pivot height of the base R6 rig
const ARM_REACH = 0.66; // shoulder pivot -> hand centre

// Scratch objects (module level to avoid per-frame allocation)
const _m = new THREE.Matrix4();
const _v = new THREE.Vector3();
const _dir = new THREE.Vector3();
const _down = new THREE.Vector3(0, -1, 0);
const _q = new THREE.Quaternion();
const _qIk = new THREE.Quaternion();
const _e = new THREE.Euler();
const _axisX = new THREE.Vector3(1, 0, 0);
const _axisY = new THREE.Vector3(0, 1, 0);
const _axisZ = new THREE.Vector3(0, 0, 1);

/** Damped spring (semi-implicit Euler). Slightly under-damped so motion overshoots and settles naturally. */
export interface Spring {
  x: number;
  v: number;
}
export function stepSpring(s: Spring, target: number, omega: number, zeta: number, dt: number): number {
  const h = Math.min(dt, 1 / 30);
  const a = omega * omega * (target - s.x) - 2 * zeta * omega * s.v;
  s.v += a * h;
  s.x += s.v * h;
  return s.x;
}

/**
 * Walk-cycle frequency (phase radians per world unit travelled) that keeps a planted foot from sliding.
 * Foot travels 2*L*sin(A) backwards during a half cycle, so omega = pi * v / (2 L sin A).
 * Returns a multiplier to use as `phase += dt * speed * strideFreq(...)`.
 */
export function strideFreq(swingAmplitude: number, modelScale = 1): number {
  const f = Math.PI / (2 * LEG_LENGTH * Math.max(0.3, modelScale) * Math.sin(Math.max(0.1, swingAmplitude)));
  return THREE.MathUtils.clamp(f, 1.8, 7);
}

/** Smooth shortest-arc yaw difference in [-PI, PI]. */
export function yawDelta(a: number, b: number): number {
  let d = a - b;
  while (d > Math.PI) d -= Math.PI * 2;
  while (d < -Math.PI) d += Math.PI * 2;
  return d;
}

/** Additive, directional hit reaction. `relYaw` = world yaw toward the attacker minus the model's facing. */
export function applyDirectionalFlinch(rig: R6Rig, flinch: number, relYaw: number): void {
  if (flinch <= 0.01) return;
  const front = Math.cos(relYaw); // +1 attacker in front, -1 behind
  const side = Math.sin(relYaw); // +1 attacker on model's left (+X)
  const torso = rig.torsoPivot;
  torso.rotation.x += -flinch * front * 0.12; // recoil away from the shot
  torso.rotation.z += flinch * side * 0.16; // lean away sideways
  torso.rotation.y += flinch * side * 0.14; // shoulder gets pushed round
  rig.headPivot.rotation.x += -flinch * front * 0.1;
  rig.headPivot.rotation.z += flinch * side * 0.08;
  if (rig.weaponKind !== 'two_handed') {
    rig.rightArmPivot.rotation.z += flinch * 0.12;
  }
  rig.leftArmPivot.rotation.z += flinch * 0.14;
}

// ───────────────────────────── Hero rig layer (hand IK + springs) ─────────────────────────────

interface RigState {
  applied: boolean;
  baseL: THREE.Quaternion;
  baseR: THREE.Quaternion;
  baseW: THREE.Quaternion;
  baseHead: THREE.Quaternion;
  baseTorso: THREE.Quaternion;
  kick: Spring; // follow-through of weapon recoil through the shoulders
  headLag: Spring; // head trails torso yaw changes
  lastTorsoYaw: number;
  ikWeight: number;
  gamma: number;
  ikQuat: THREE.Quaternion;
  ikInit: boolean;
}

const states = new WeakMap<R6Rig, RigState>();

function stateOf(rig: R6Rig): RigState {
  let s = states.get(rig);
  if (!s) {
    s = {
      applied: false,
      baseL: new THREE.Quaternion(),
      baseR: new THREE.Quaternion(),
      baseW: new THREE.Quaternion(),
      baseHead: new THREE.Quaternion(),
      baseTorso: new THREE.Quaternion(),
      kick: { x: 0, v: 0 },
      headLag: { x: 0, v: 0 },
      lastTorsoYaw: rig.torsoPivot.rotation.y,
      ikWeight: 0,
      gamma: 0,
      ikQuat: new THREE.Quaternion(),
      ikInit: false,
    };
    states.set(rig, s);
  }
  return s;
}

/** Call BEFORE the frame's animation code runs: puts the raw animated pose back. */
export function rigMotionBegin(rig: R6Rig | undefined): void {
  if (!rig) return;
  const s = states.get(rig);
  if (!s || !s.applied) return;
  rig.leftArmPivot.quaternion.copy(s.baseL);
  rig.rightArmPivot.quaternion.copy(s.baseR);
  rig.weaponPivot.quaternion.copy(s.baseW);
  rig.headPivot.quaternion.copy(s.baseHead);
  rig.torsoPivot.quaternion.copy(s.baseTorso);
  rig.leftArmPivot.scale.y = 1;
  s.applied = false;
}

export interface RigMotionSubject {
  id: number;
  recoil: number;
  aimState: 'idle' | 'aiming' | 'ready';
  reloading?: boolean;
  hitFlinch?: number;
  hitFromYaw?: number;
}

/**
 * Call AFTER the frame's animation code ran. `facingYaw` is the model's world facing (for flinch direction).
 * `isDistant`/low quality skip the expensive-looking secondary motion but keep the hand plant (cheap).
 */
export function rigMotionEnd(
  rig: R6Rig | undefined,
  subject: RigMotionSubject,
  facingYaw: number,
  dt: number,
  quality: MotionQuality,
  isDistant = false,
  decayFlinch = true
): void {
  if (!rig || dt <= 0) return;
  const s = stateOf(rig);

  // 1) Decay and apply the directional flinch (additive on the animated pose, before we snapshot it)
  let flinch = subject.hitFlinch ?? 0;
  if (flinch > 0 && decayFlinch) {
    flinch = THREE.MathUtils.damp(flinch, 0, 12, dt);
    if (flinch < 0.01) flinch = 0;
    subject.hitFlinch = flinch;
  }

  // Snapshot the *animated* pose so the next frame can restore it
  s.baseL.copy(rig.leftArmPivot.quaternion);
  s.baseR.copy(rig.rightArmPivot.quaternion);
  s.baseW.copy(rig.weaponPivot.quaternion);
  s.baseHead.copy(rig.headPivot.quaternion);
  s.baseTorso.copy(rig.torsoPivot.quaternion);
  s.applied = true;

  if (flinch > 0 && !isDistant) {
    const rel = subject.hitFromYaw !== undefined ? yawDelta(subject.hitFromYaw, facingYaw) : Math.PI;
    applyDirectionalFlinch(rig, flinch, rel);
  }

  // 2) Weapon-recoil follow-through (spring) — shoulders ride the kick and overshoot slightly
  if (quality === 'high' && !isDistant) {
    const k = stepSpring(s.kick, Math.min(1, subject.recoil), 30, 0.42, dt);
    if (Math.abs(k) > 0.002) {
      _q.setFromAxisAngle(_axisX, -k * 0.1);
      rig.rightArmPivot.quaternion.premultiply(_q);
      _q.setFromAxisAngle(_axisX, k * 0.045);
      rig.weaponPivot.quaternion.premultiply(_q);
      _q.setFromAxisAngle(_axisX, -k * 0.025);
      rig.torsoPivot.quaternion.premultiply(_q);
      _q.setFromAxisAngle(_axisX, k * 0.05);
      rig.headPivot.quaternion.premultiply(_q);
    }

    // Head trails fast torso turns (angular velocity lag), then catches up
    const yaw = rig.torsoPivot.rotation.y;
    const yawVel = Math.max(-8, Math.min(8, yawDelta(yaw, s.lastTorsoYaw) / Math.max(dt, 1e-3)));
    s.lastTorsoYaw = yaw;
    const lag = stepSpring(s.headLag, -yawVel * 0.04, 16, 0.6, dt);
    if (Math.abs(lag) > 0.002) {
      _q.setFromAxisAngle(_axisY, lag);
      rig.headPivot.quaternion.premultiply(_q);
    }
  }

  // 3) Off-hand IK: plant the left hand on the weapon's foregrip
  if (rig.weaponKind === 'two_handed') {
    const aiming = subject.aimState !== 'idle';
    const target = subject.reloading ? 0.45 : aiming ? 0.92 : 0.6;
    s.ikWeight = THREE.MathUtils.damp(s.ikWeight, target, 5, dt);
    planOffHand(rig, s, s.ikWeight, dt);
  }
}

const _qa = new THREE.Quaternion();
const _qb = new THREE.Quaternion();
const _qc = new THREE.Quaternion();
const _qW = new THREE.Quaternion();

/** Nearest point on the weapon's barrel axis to the left shoulder, for a given inward shoulder yaw `gamma`. */
function nearestGripDist(rig: R6Rig, gamma: number, outGrip: THREE.Vector3): number {
  const ra = rig.rightArmPivot;
  const wp = rig.weaponPivot;
  // Rotate right arm inward about the torso's Y axis while keeping the barrel pointed forward
  _qa.setFromAxisAngle(_axisY, -gamma).multiply(ra.quaternion);
  _qb.copy(ra.quaternion).invert().multiply(_qc.setFromAxisAngle(_axisY, gamma)).multiply(ra.quaternion).multiply(wp.quaternion);
  // Build torso-space matrices manually with the adjusted rotations
  _m.compose(ra.position, _qa, ra.scale);
  const mArm = _m.clone();
  const mWep = new THREE.Matrix4().compose(wp.position, _qb, wp.scale);
  const mAll = mArm.multiply(mWep);
  const la = rig.leftArmPivot.position;
  const zMax = Math.max(0.4, rig.muzzlePoint.position.z);
  // Fixed foregrip position (a moving "nearest point" made the hand jump along the barrel during reloads)
  outGrip.set(0, 0, zMax * 0.45).applyMatrix4(mAll);
  return outGrip.distanceTo(la);
}

const _grip = new THREE.Vector3();

/**
 * "Shouldered" two-handed hold. The base R6 proportions put the left shoulder ~1.2 units from the weapon,
 * further than one arm can reach, so the off-hand used to float in air. We (1) swing the weapon arm inward
 * (keeping the barrel forward) just enough that the weapon sits within reach, then (2) aim and slightly
 * stretch the left arm so the hand lands on the foregrip.
 */
function planOffHand(rig: R6Rig, s: RigState, weight: number, dt: number): void {
  if (weight < 0.02) return;
  const ra = rig.rightArmPivot;
  const wp = rig.weaponPivot;
  const la = rig.leftArmPivot;

  // Pick the smallest inward yaw that brings the weapon within reach
  const maxReach = ARM_REACH * 1.42;
  let gamma = 0;
  for (const g of [0, 0.14, 0.28, 0.42, 0.56]) {
    gamma = g;
    if (nearestGripDist(rig, g, _grip) <= maxReach) break;
  }
  s.gamma = THREE.MathUtils.damp(s.gamma, gamma * weight, 10, dt);
  const g = s.gamma;
  if (g > 0.003) {
    _qa.setFromAxisAngle(_axisY, -g).multiply(ra.quaternion);
    // keep the barrel's world orientation: qW' = qR^-1 * Ry(+g) * qR * qW
    _qW.copy(ra.quaternion).invert().multiply(_qc.setFromAxisAngle(_axisY, g)).multiply(ra.quaternion).multiply(wp.quaternion);
    ra.quaternion.copy(_qa);
    wp.quaternion.copy(_qW);
  }

  // Foregrip target against the pose now applied
  ra.updateMatrix();
  wp.updateMatrix();
  _m.multiplyMatrices(ra.matrix, wp.matrix);
  const zMax = Math.max(0.4, rig.muzzlePoint.position.z);
  _grip.set(0, 0, zMax * 0.45).applyMatrix4(_m);
  _dir.copy(_grip).sub(la.position);
  const dist = _dir.length();
  if (dist < 0.05) return;
  _dir.multiplyScalar(1 / dist);
  _qIk.setFromUnitVectors(_down, _dir);
  // Low-pass the IK solution itself and cap its angular speed so no solver discontinuity can ever pop the arm
  if (!s.ikInit) {
    s.ikQuat.copy(_qIk);
    s.ikInit = true;
  } else {
    const ang = s.ikQuat.angleTo(_qIk);
    const maxStep = 4.5 * dt; // rad per frame cap (~6 rad/s)
    const t = ang > 1e-4 ? Math.min(1 - Math.exp(-12 * dt), maxStep / ang) : 1;
    s.ikQuat.slerp(_qIk, t);
  }
  la.quaternion.slerp(s.ikQuat, weight);
  // Reach the last bit by lengthening the forearm slightly
  const stretch = THREE.MathUtils.clamp(dist / ARM_REACH, 1, 1.45);
  la.scale.y = THREE.MathUtils.lerp(1, stretch, weight);
}

// ───────────────────────────── Collapse death (ragdoll-lite) ─────────────────────────────

const _rootQ = new THREE.Quaternion();
const _tiltQ = new THREE.Quaternion();
const _yawQ = new THREE.Quaternion();

/**
 * Drives a staged soldier collapse: stagger → knees buckle → fall away from the shot (or sideways) → arms go slack.
 * `p` is 0..1 over the whole death. Uses quaternions so the body falls relative to its own facing,
 * rather than always toward the same world direction.
 */
export function poseSoldierDeath(
  root: THREE.Object3D,
  rig: R6Rig,
  p: number,
  yaw0: number,
  fallPitch: number, // radians; negative = backwards, positive = forwards
  fallRoll: number,
  limbSeed: number,
  startY: number,
  quality: MotionQuality
): void {
  const stagger = Math.min(1, p / 0.2);
  const collapse = Math.min(1, Math.max(0, (p - 0.14) / 0.42));
  const cEase = 1 - Math.pow(1 - collapse, 2.4);
  const settle = Math.min(1, Math.max(0, (p - 0.5) / 0.3));

  // Whole body tilt (applied in the model's own frame)
  _tiltQ.setFromEuler(_e.set(fallPitch * cEase, 0, fallRoll * cEase, 'XYZ'));
  _yawQ.setFromAxisAngle(_axisY, yaw0);
  _rootQ.copy(_yawQ).multiply(_tiltQ);
  root.quaternion.copy(_rootQ);

  // Knees give way: root drops, legs fold in opposite directions
  const sag = Math.sin(stagger * Math.PI * 0.5) * 0.18 + cEase * 0.35;
  root.position.y = startY - sag - (p > 0.7 ? ((p - 0.7) / 0.3) * 0.75 : 0);

  const sgn = limbSeed > 0 ? 1 : -1;
  rig.leftLegPivot.rotation.x = THREE.MathUtils.lerp(rig.leftLegPivot.rotation.x, sgn * (0.5 + 0.45 * cEase), 0.22);
  rig.rightLegPivot.rotation.x = THREE.MathUtils.lerp(rig.rightLegPivot.rotation.x, -sgn * (0.3 + 0.55 * cEase), 0.22);

  // Torso jerks back on impact, then folds
  rig.torsoPivot.rotation.x = THREE.MathUtils.lerp(
    rig.torsoPivot.rotation.x,
    -Math.sin(stagger * Math.PI) * 0.35 + cEase * 0.3 * sgn,
    0.25
  );

  if (quality === 'high') {
    // Arms fling out then hang slack; the weapon arm lets go
    const fling = Math.sin(Math.min(1, p / 0.35) * Math.PI) * 0.6;
    rig.leftArmPivot.rotation.z = THREE.MathUtils.lerp(rig.leftArmPivot.rotation.z, 0.7 + fling + settle * 0.35, 0.2);
    rig.rightArmPivot.rotation.z = THREE.MathUtils.lerp(rig.rightArmPivot.rotation.z, -(0.7 + fling + settle * 0.35), 0.2);
    rig.leftArmPivot.rotation.x = THREE.MathUtils.lerp(rig.leftArmPivot.rotation.x, -0.4 + settle * 0.6, 0.15);
    rig.rightArmPivot.rotation.x = THREE.MathUtils.lerp(rig.rightArmPivot.rotation.x, -0.5 + settle * 0.5, 0.15);
    rig.headPivot.rotation.x = THREE.MathUtils.lerp(rig.headPivot.rotation.x, -0.3 * cEase, 0.2);
  }
}
