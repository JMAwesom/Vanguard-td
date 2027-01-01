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
 * Lightweight vehicle suspension spring used by wheel/track rigs.
 * Keeps wheel travel bounded to the approved ±0.06m maximum.
 */
export function stepSuspensionSpring(s: Spring, roadHeight: number, wheelRadius: number, dt: number): number {
  const target = THREE.MathUtils.clamp(roadHeight - wheelRadius, -0.06, 0.06);
  return stepSpring(s, target, 8.0, 0.72, dt);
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
  baseL: THREE.Euler;
  baseR: THREE.Euler;
  baseW: THREE.Euler;
  baseHead: THREE.Euler;
  baseTorso: THREE.Euler;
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
      baseL: new THREE.Euler(),
      baseR: new THREE.Euler(),
      baseW: new THREE.Euler(),
      baseHead: new THREE.Euler(),
      baseTorso: new THREE.Euler(),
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
  rig.leftArmPivot.rotation.copy(s.baseL);
  rig.rightArmPivot.rotation.copy(s.baseR);
  rig.weaponPivot.rotation.copy(s.baseW);
  rig.headPivot.rotation.copy(s.baseHead);
  rig.torsoPivot.rotation.copy(s.baseTorso);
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
  s.baseL.copy(rig.leftArmPivot.rotation);
  s.baseR.copy(rig.rightArmPivot.rotation);
  s.baseW.copy(rig.weaponPivot.rotation);
  s.baseHead.copy(rig.headPivot.rotation);
  s.baseTorso.copy(rig.torsoPivot.rotation);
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

// ───────────────────────────── Stance layer: Stand <-> Crouch <-> Prone <-> Bipod ─────────────────────────────
//
// One timeline per entity, so a transition can never skip a step: going down runs it forward,
// standing up runs the same steps in reverse. It is applied after all other animation and undone
// at the start of the next frame, like the hero layer above.

const CROUCH_T = 0.25;
const PRONE_T = 0.35;
const BIPOD_T = 0.25;
const CROUCH_DROP = 0.28;
/** Belly-down targets; hips end up 0.55 below standing. Matches the authored max-tier sniper pose. */
const PRONE_TORSO_X = Math.PI / 2 - 0.16;
const PRONE_ARM_X = -Math.PI / 2 - PRONE_TORSO_X;
const LONG_GUNS = new Set(['rifle', 'smg', 'lmg', 'dmr', 'sniper', 'anti_materiel', 'auto_sniper', 'shotgun']);

export interface StanceInput {
  /** Aiming, firing or reloading this frame. */
  engaged: boolean;
  /** Walking this frame: get up (faster) before anything else. */
  moving: boolean;
  /** Explicit player-selected stance (Stand, Crouch, Prone). When omitted, auto-transitions while engaged. */
  targetStance?: 'stand' | 'crouch' | 'prone';
  /** Disables belly-down prone on melee/shoulder-mortar rigs (Headhunter, Meltdown). */
  allowProne?: boolean;
}

interface StanceTrack {
  t: number;
  engagedFor: number;
  calmFor: number;
}

interface StancePose {
  applied: boolean;
  parts: THREE.Object3D[]; // torso, head, leftArm, rightArm, weapon, leftLeg, rightLeg
  pos: THREE.Vector3[];
  /** Euler, not quaternion: towers write single components (rotation.y), so x/z must come back unchanged. */
  rot: THREE.Euler[];
  armScaleY: number;
  bipod?: THREE.Group;
  legs: THREE.Group[];
  muzzleOffset: THREE.Vector3;
  longGun: boolean;
}

const tracks = new WeakMap<object, StanceTrack>();
const poses = new WeakMap<R6Rig, StancePose>();

const _p = new THREE.Vector3();
const _raw = new THREE.Vector3();
const _fwd = new THREE.Vector3();
const _sq = new THREE.Quaternion();
const _sq2 = new THREE.Quaternion();
const _stanceYawQ = new THREE.Quaternion();
const _se = new THREE.Euler(0, 0, 0, 'XYZ');
const _yawE = new THREE.Euler(0, 0, 0, 'YXZ');

/** Returns true once an entity's stance (including Prone bipod ground-rest) has finished transitioning. */
export function isStanceSettled(entity: object, stance: 'stand' | 'crouch' | 'prone'): boolean {
  const tr = tracks.get(entity);
  if (stance === 'stand') return !tr || tr.t <= 0.02;
  if (!tr) return false;
  if (stance === 'crouch') return tr.t >= CROUCH_T - 0.02 && tr.t <= CROUCH_T + 0.08;
  return tr.t >= CROUCH_T + PRONE_T + BIPOD_T - 0.02;
}

function poseOf(rig: R6Rig): StancePose {
  let p = poses.get(rig);
  if (p) return p;
  const parts = [rig.torsoPivot, rig.headPivot, rig.leftArmPivot, rig.rightArmPivot, rig.weaponPivot, rig.leftLegPivot, rig.rightLegPivot];
  let kind: string | undefined;
  rig.weaponPivot.traverse((o) => {
    if (!kind && o.userData.weaponKind) kind = o.userData.weaponKind as string;
  });
  p = {
    applied: false,
    parts,
    pos: parts.map(() => new THREE.Vector3()),
    rot: parts.map(() => new THREE.Euler()),
    armScaleY: 1,
    legs: [],
    muzzleOffset: new THREE.Vector3(),
    longGun: !!kind && LONG_GUNS.has(kind) && rig.weaponKind === 'two_handed' && !rig.hasShield,
  };
  poses.set(rig, p);
  hookMuzzle(rig, p);
  return p;
}

/** Tracers and projectiles read the muzzle mid-update (un-posed), so carry last frame's stance offset across. */
function hookMuzzle(rig: R6Rig, p: StancePose) {
  const muzzle = rig.muzzlePoint;
  if (!muzzle) return;
  const original = muzzle.getWorldPosition.bind(muzzle);
  muzzle.getWorldPosition = (target: THREE.Vector3) => original(target).add(p.muzzleOffset);
}

/** Call BEFORE the frame's animation code (and before rigMotionBegin). */
export function stanceRestore(rig: R6Rig | undefined): void {
  if (!rig) return;
  const p = poses.get(rig);
  if (!p || !p.applied) return;
  p.parts.forEach((o, i) => {
    o.position.copy(p.pos[i]);
    o.rotation.copy(p.rot[i]);
  });
  rig.leftArmPivot.scale.y = p.armScaleY;
  p.applied = false;
}

function buildBipod(rig: R6Rig, p: StancePose) {
  const group = new THREE.Group();
  group.position.set(0, -0.03, Math.max(0.3, rig.muzzlePoint.position.z * 0.6));
  const steel = new THREE.MeshStandardMaterial({ color: 0x2a2f35, roughness: 0.45, metalness: 0.7 });
  const rubber = new THREE.MeshStandardMaterial({ color: 0x0c0d0e, roughness: 0.95 });
  for (const side of [-1, 1]) {
    const hinge = new THREE.Group(); // swings from along-the-barrel to straight down
    const leg = new THREE.Group(); // unit length, stretched to reach the ground
    leg.rotation.z = side * 0.28;
    const strut = new THREE.Mesh(new THREE.BoxGeometry(0.035, 1, 0.035), steel);
    strut.position.y = -0.5;
    const foot = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.04, 0.11), rubber);
    foot.position.y = -1;
    strut.castShadow = foot.castShadow = true;
    leg.add(strut, foot);
    hinge.add(leg);
    group.add(hinge);
    p.legs.push(hinge);
  }
  rig.weaponPivot.add(group);
  p.bipod = group;
}

/**
 * Call AFTER all other animation. `entity` owns the timeline, so an upgraded (rebuilt) rig keeps its stance.
 * Rigs without a long gun stop at Crouch unless `allowProne` is explicitly true.
 */
export function stanceApply(entity: object, rig: R6Rig | undefined, input: StanceInput, dt: number): void {
  if (!rig || dt <= 0) return;
  if (!rig.leftLegPivot || !rig.rightLegPivot || !rig.torsoPivot || !rig.weaponPivot) return;
  if (rig.isTank || rig.wheels?.length) return;
  const authored = rig.torsoPivot.userData.stance as 'kneeling' | 'prone' | undefined;
  if (authored === 'kneeling' && input.targetStance !== 'stand') return; // already crouched by design
  const authoredProne = authored === 'prone';
  const p = poseOf(rig);

  let tr = tracks.get(entity);
  if (!tr) {
    tr = { t: authoredProne ? CROUCH_T : 0, engagedFor: 0, calmFor: 0 };
    tracks.set(entity, tr);
  }
  tr.engagedFor = input.engaged && !input.moving ? tr.engagedFor + dt : 0;
  tr.calmFor = input.engaged ? 0 : tr.calmFor + dt;

  const canGoProne = input.allowProne !== false && (authoredProne || p.longGun || input.targetStance === 'prone');
  const max = canGoProne && input.allowProne !== false ? CROUCH_T + PRONE_T + BIPOD_T : CROUCH_T;
  let goal = tr.t > 0 ? max : 0;
  if (input.targetStance !== undefined) {
    if (input.moving || input.targetStance === 'stand') goal = 0;
    else if (input.targetStance === 'crouch') goal = CROUCH_T;
    else goal = input.allowProne === false ? CROUCH_T : CROUCH_T + PRONE_T + BIPOD_T;
  } else {
    if (authoredProne) goal = max;
    else if (input.moving || tr.calmFor > 2.5) goal = 0;
    else if (tr.engagedFor > 0.4) goal = max;
  }
  const step = dt * (input.moving ? 1.5 : 1);
  tr.t = goal > tr.t ? Math.min(goal, tr.t + step) : Math.max(goal, tr.t - step);
  if (tr.t <= 0) {
    p.muzzleOffset.set(0, 0, 0);
    if (p.bipod) p.bipod.visible = false;
    return;
  }

  const ease = (x: number) => {
    const c = THREE.MathUtils.clamp(x, 0, 1);
    return c * c * (3 - 2 * c);
  };
  const crouch = ease(tr.t / CROUCH_T);
  const prone = ease((tr.t - CROUCH_T) / PRONE_T);
  const deploy = ease((tr.t - CROUCH_T - PRONE_T) / BIPOD_T);

  // Muzzle position before posing
  rig.muzzlePoint.updateWorldMatrix(true, false);
  _raw.setFromMatrixPosition(rig.muzzlePoint.matrixWorld);

  p.parts.forEach((o, i) => {
    p.pos[i].copy(o.position);
    p.rot[i].copy(o.rotation);
  });
  p.armScaleY = rig.leftArmPivot.scale.y;
  p.applied = true;

  const [torso, head, lArm, rArm, weapon, lLeg, rLeg] = p.parts;
  // Some towers aim by yawing the torso, so the whole body has to lie down facing that way
  _yawE.setFromQuaternion(torso.quaternion, 'YXZ');
  const aimYaw = _yawE.y;
  _stanceYawQ.setFromAxisAngle(_axisY, aimYaw);

  /** Blend one part toward (position, XYZ rotation). `yawed` = defined in the aim frame (torso and legs). */
  const to = (o: THREE.Object3D, x: number, y: number, z: number, rx: number, ry: number, rz: number, w: number, yawed: boolean) => {
    _p.set(x, y, z);
    _sq.setFromEuler(_se.set(rx, ry, rz));
    if (yawed) {
      _p.applyQuaternion(_stanceYawQ);
      _sq.premultiply(_stanceYawQ);
    }
    o.position.lerp(_p, w);
    o.quaternion.slerp(_sq, w);
  };

  if (!authoredProne) {
    // Crouch: hips down, one foot planted forward, the other folded back
    torso.position.y -= CROUCH_DROP * crouch;
    torso.quaternion.multiply(_sq2.setFromAxisAngle(_axisX, 0.14 * crouch));
    const hipL = p.pos[5];
    const hipR = p.pos[6];
    to(lLeg, hipL.x, hipL.y - CROUCH_DROP, hipL.z + 0.1, -1.05, 0, 0, crouch, true);
    to(rLeg, hipR.x, hipR.y - CROUCH_DROP, hipR.z - 0.1, 1.15, 0, 0, crouch, true);
    if (prone > 0) {
      to(torso, 0, 0.34, -0.05, PRONE_TORSO_X, 0, 0, prone, true);
      to(head, head.position.x, head.position.y, head.position.z, -PRONE_TORSO_X + 0.08, 0, 0, prone, false);
      to(lArm, lArm.position.x, lArm.position.y, lArm.position.z, PRONE_ARM_X + 0.18, 0, 0.58, prone, false);
      to(rArm, rArm.position.x, rArm.position.y, rArm.position.z, PRONE_ARM_X + 0.12, 0, -0.34, prone, false);
      to(weapon, -0.08, -0.62, 0.22, Math.PI / 2 - 0.1, 0, 0.34, prone, false);
      to(lLeg, -0.22, 0.25, -0.44, Math.PI / 2, 0, -0.08, prone, true);
      to(rLeg, 0.22, 0.25, -0.44, Math.PI / 2, 0, 0.08, prone, true);
      lArm.scale.y = THREE.MathUtils.lerp(p.armScaleY, 1, prone);
    }
  } else {
    // Authored prone pose is the destination: enter it from a crouch
    const back = 1 - prone;
    if (back > 0) {
      to(torso, 0, 1.25 - CROUCH_DROP, 0, 0.14, 0, 0, back, true);
      to(head, head.position.x, head.position.y, head.position.z, 0, 0, 0, back, false);
      to(lLeg, -0.22, 0.54, 0.1, -0.82, 0, 0, back, true);
      to(rLeg, 0.22, 0.54, -0.1, 0.98, 0, 0, back, true);
    }
  }

  // Bipod: unfold under the barrel and stretch to the ground
  if (deploy > 0 && !p.bipod) buildBipod(rig, p);
  if (p.bipod) {
    p.bipod.visible = deploy > 0;
    rig.weaponPivot.traverse((o) => {
      if (o.userData.builtinBipod) o.visible = deploy <= 0;
    });
    if (deploy > 0) {
      p.bipod.updateWorldMatrix(true, false);
      weapon.getWorldQuaternion(_sq);
      _fwd.set(0, 0, 1).applyQuaternion(_sq);
      _sq2.setFromAxisAngle(_axisY, Math.atan2(_fwd.x, _fwd.z));
      p.bipod.quaternion.copy(_sq.invert().multiply(_sq2)); // legs hang in world-down
      p.bipod.updateWorldMatrix(true, false);
      _p.setFromMatrixPosition(p.bipod.matrixWorld);
      const scale = rig.rootPivot.getWorldScale(_fwd).y || 1;
      const groundY = rig.rootPivot.getWorldPosition(_fwd).y - (rig.groundOffsetY ?? 0);
      const length = THREE.MathUtils.clamp((_p.y - groundY) / scale / Math.cos(0.28), 0.08, 0.9);
      for (const hinge of p.legs) {
        hinge.rotation.x = -(Math.PI / 2) * (1 - deploy);
        hinge.children[0].scale.y = length;
      }
    }
  }

  rig.muzzlePoint.updateWorldMatrix(true, false);
  p.muzzleOffset.setFromMatrixPosition(rig.muzzlePoint.matrixWorld).sub(_raw);
}

// --- Stance for one-piece rigs (no limb pivots): Contractor, Arbalist, Sonic Soldier, Meltdown ---

interface SolidPose {
  all: THREE.Group;
  legs: THREE.Group;
  body: THREE.Group;
  hip: number;
}
const solidPoses = new WeakMap<THREE.Object3D, SolidPose>();
const solidTimes = new WeakMap<object, number>();

/** Crouch squashes the legs and lowers the torso; prone lays the whole figure down along its aim. */
export function solidStanceApply(
  entity: object,
  root: THREE.Object3D,
  upper: THREE.Object3D,
  stance: 'stand' | 'crouch' | 'prone',
  /** Scenery attached to the rig (e.g. the Contractor's cell) that must stay upright. */
  keep: THREE.Object3D[],
  dt: number
): void {
  let p = solidPoses.get(root);
  if (!p) {
    root.updateWorldMatrix(true, true);
    const rootY = root.getWorldPosition(new THREE.Vector3()).y;
    const hip = THREE.MathUtils.clamp(new THREE.Box3().setFromObject(upper).min.y - rootY, 0.3, 1.1);
    p = { all: new THREE.Group(), legs: new THREE.Group(), body: new THREE.Group(), hip };
    for (const child of [...root.children]) {
      if (child !== upper && !keep.includes(child)) p.legs.add(child);
    }
    p.body.add(upper);
    p.all.add(p.legs, p.body);
    root.add(p.all);
    solidPoses.set(root, p);
  }
  const goal = stance === 'prone' ? CROUCH_T + PRONE_T + BIPOD_T : stance === 'crouch' ? CROUCH_T : 0;
  let t = solidTimes.get(entity) ?? 0;
  t = goal > t ? Math.min(goal, t + dt) : Math.max(goal, t - dt);
  solidTimes.set(entity, t);

  // Sync shared tracks map so isStanceSettled(entity, stance) returns true for solid-rig towers
  let tr = tracks.get(entity);
  if (!tr) {
    tr = { t, engagedFor: 0, calmFor: 0 };
    tracks.set(entity, tr);
  } else {
    tr.t = t;
  }

  const crouch = THREE.MathUtils.smoothstep(t / CROUCH_T, 0, 1);
  const prone = THREE.MathUtils.smoothstep((t - CROUCH_T) / PRONE_T, 0, 1);
  const squash = 0.35 * crouch * (1 - prone);
  p.legs.scale.y = 1 - squash;
  p.body.position.y = -p.hip * squash;

  const yaw = upper.rotation.y;
  _p.set(Math.cos(yaw), 0, -Math.sin(yaw));
  p.all.quaternion.setFromAxisAngle(_p, (Math.PI / 2) * prone);
  p.all.position.set(-Math.sin(yaw) * 0.9 * prone, 0.34 * prone, -Math.cos(yaw) * 0.9 * prone);
}
