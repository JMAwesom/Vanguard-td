import * as THREE from 'three';
import {
  AIRCRAFT_SPECS,
  AVIATION_CLEARANCE,
  getHeliLevelSpec,
  isAviationTowerType,
  resolveAviationSlotModels,
  type AirNation,
  type AircraftModelId,
  type AviationSlotSnapshot,
  type AviationTowerSnapshot,
  type AviationTowerType,
} from './aviationData';
import { buildAircraftModel, type AircraftRig } from './aviationModels';

export type AviationSlotPhase = 'locked' | 'reloading' | 'takeoff' | 'patrol' | 'rtb' | 'blocked';

export interface AviationSlotRuntime {
  slot: 1 | 2 | 3;
  active: boolean;
  modelId: AircraftModelId | null;
  nation: AirNation | 'starter' | null;
  phase: AviationSlotPhase;
  timer: number;
  maxTimer: number;
  fireCooldown: number;
  orbitAngle: number;
  fig8Phase: number;
  passesRemaining: number;
  firstSortieDone: boolean;
  rig: AircraftRig | null;
  pos: THREE.Vector3;
  vel: THREE.Vector3;
  interceptEnemyId: number | null;
  rocketCooldown: number;
  droneCooldown: number;
  escortDrones: THREE.Mesh[];
}

export interface AviationTowerRuntime {
  type: AviationTowerType;
  baseX: number;
  baseY: number;
  baseZ: number;
  runwayYaw: number;
  runwayBlocked: boolean;
  patrolX: number;
  patrolZ: number;
  patrolRadius: number;
  slot2Nation: AirNation | null;
  slot3Nation: AirNation | null;
  radarDish: THREE.Object3D | null;
  slots: [AviationSlotRuntime, AviationSlotRuntime, AviationSlotRuntime];
  patrolRing: THREE.Group | null;
}

export interface AviationEnemyTarget {
  id: number;
  x: number;
  y: number;
  z: number;
  hp: number;
  flying: boolean;
  hidden: boolean;
  progress: number;
  speed?: number;
}

export interface AviationFireMeta {
  damageType?: 'bullet' | 'heavy_bullet' | 'blast' | 'heavy_blast' | 'bullet_blast';
  piercing?: boolean;
  explodingRounds?: boolean;
  burnDuration?: number;
  burnDps?: number;
  laserMarkBonus?: number;
  isRocket?: boolean;
  isDrone?: boolean;
}

export interface AviationStepCallbacks {
  onFire: (
    srcX: number,
    srcY: number,
    srcZ: number,
    targetId: number,
    damage: number,
    splash: number,
    nationColor: number,
    hiddenDetect: boolean,
    category: 'helicopter' | 'gunship' | 'jet',
    meta?: AviationFireMeta
  ) => void;
  onPromoteFlash: (x: number, y: number, z: number, label: string, color: string) => void;
}

const _fwd = new THREE.Vector3();
const _targetPos = new THREE.Vector3();
const _toTarget = new THREE.Vector3();
const _tmpPos = new THREE.Vector3();

function emptySlot(slot: 1 | 2 | 3): AviationSlotRuntime {
  return {
    slot,
    active: false,
    modelId: null,
    nation: null,
    phase: 'locked',
    timer: 0,
    maxTimer: 1,
    fireCooldown: 0,
    orbitAngle: (slot - 1) * ((Math.PI * 2) / 3),
    fig8Phase: (slot - 1) * 1.1,
    passesRemaining: 0,
    firstSortieDone: false,
    rig: null,
    pos: new THREE.Vector3(),
    vel: new THREE.Vector3(),
    interceptEnemyId: null,
    rocketCooldown: 0,
    droneCooldown: 0,
    escortDrones: [],
  };
}

let _sharedDroneGeo: THREE.BufferGeometry | null = null;
let _sharedDroneMat: THREE.MeshStandardMaterial | null = null;
function ensureDroneMeshes(s: AviationSlotRuntime, count: number, scene: THREE.Scene) {
  if (s.escortDrones.length === count) return;
  while (s.escortDrones.length > count) {
    const m = s.escortDrones.pop();
    if (m) scene.remove(m);
  }
  if (!_sharedDroneGeo) {
    _sharedDroneGeo = new THREE.OctahedronGeometry(0.28, 0);
    _sharedDroneGeo.userData.shared = true;
  }
  if (!_sharedDroneMat) {
    _sharedDroneMat = new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      emissive: 0xb45309,
      emissiveIntensity: 0.7,
      roughness: 0.35,
      metalness: 0.55,
    });
    _sharedDroneMat.userData.shared = true;
  }
  while (s.escortDrones.length < count) {
    const mesh = new THREE.Mesh(_sharedDroneGeo, _sharedDroneMat);
    mesh.castShadow = false;
    scene.add(mesh);
    s.escortDrones.push(mesh);
  }
}

export function createAviationRuntime(
  type: AviationTowerType,
  baseX: number,
  baseY: number,
  baseZ: number,
  runwayYaw: number,
  runwayBlocked: boolean,
  patrolX: number,
  patrolZ: number,
  radarDish: THREE.Object3D | null
): AviationTowerRuntime {
  const defaultRadius = type === 'helicopter_base' ? 10.5 : type === 'gunship_runway' ? 9.5 : 13.0;
  const rt: AviationTowerRuntime = {
    type,
    baseX,
    baseY,
    baseZ,
    runwayYaw,
    runwayBlocked,
    patrolX,
    patrolZ,
    patrolRadius: defaultRadius,
    slot2Nation: null,
    slot3Nation: null,
    radarDish,
    slots: [emptySlot(1), emptySlot(2), emptySlot(3)],
    patrolRing: null,
  };
  return rt;
}

function disposeAircraftRig(rig: AircraftRig | null, scene: THREE.Scene) {
  if (!rig) return;
  scene.remove(rig.root);
  rig.root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (mesh.isMesh) {
      if (mesh.geometry && !mesh.geometry.userData?.shared) {
        mesh.geometry.dispose();
      }
      // Shared toon/outline materials are cached by materialKit; leave intact.
    }
  });
}

export function disposeAviationRuntime(rt: AviationTowerRuntime | undefined, scene: THREE.Scene) {
  if (!rt) return;
  for (const s of rt.slots) {
    disposeAircraftRig(s.rig, scene);
    s.rig = null;
    for (const d of s.escortDrones) scene.remove(d);
    s.escortDrones.length = 0;
  }
  if (rt.patrolRing) {
    scene.remove(rt.patrolRing);
    rt.patrolRing.traverse((obj) => {
      const m = obj as THREE.Mesh;
      if (m.isMesh) {
        if (m.geometry && !m.geometry.userData?.shared) m.geometry.dispose();
        const mats = Array.isArray(m.material) ? m.material : [m.material];
        for (const mat of mats) {
          if (mat && !mat.userData?.shared) mat.dispose();
        }
      }
    });
    rt.patrolRing = null;
  }
}

export function buildAviationPatrolBeacon(radius: number): THREE.Group {
  const g = new THREE.Group();
  const ringMat = new THREE.MeshBasicMaterial({
    color: 0x38bdf8,
    transparent: true,
    opacity: 0.72,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const fillMat = new THREE.MeshBasicMaterial({
    color: 0xfacc15,
    transparent: true,
    opacity: 0.14,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const outer = new THREE.Mesh(new THREE.RingGeometry(Math.max(0.5, radius - 0.32), radius, 40), ringMat);
  outer.rotation.x = -Math.PI / 2;
  outer.position.y = 0.14;
  outer.name = 'beaconOuter';
  g.add(outer);

  const inner = new THREE.Mesh(new THREE.RingGeometry(0.4, 1.35, 24), fillMat);
  inner.rotation.x = -Math.PI / 2;
  inner.position.y = 0.16;
  g.add(inner);

  const crosshair = new THREE.Mesh(new THREE.RingGeometry(1.3, 1.55, 24), ringMat);
  crosshair.rotation.x = -Math.PI / 2;
  crosshair.position.y = 0.18;
  g.add(crosshair);

  // Vertical light pillar
  const pillarMat = new THREE.MeshBasicMaterial({
    color: 0x38bdf8,
    transparent: true,
    opacity: 0.18,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.45, 7.5, 10, 1, true), pillarMat);
  pillar.position.y = 3.75;
  g.add(pillar);

  return g;
}

export function setAviationPatrolPoint(rt: AviationTowerRuntime, x: number, z: number) {
  rt.patrolX = x;
  rt.patrolZ = z;
  if (rt.patrolRing) {
    rt.patrolRing.position.set(x, 0.05, z);
  }
}

export function syncAviationSlots(
  rt: AviationTowerRuntime,
  level: number,
  scene: THREE.Scene,
  onPromoteFlash?: (x: number, y: number, z: number, label: string, color: string) => void
) {
  const desired = resolveAviationSlotModels(rt.type, level, rt.slot2Nation, rt.slot3Nation);
  const desiredBySlot = new Map<1 | 2 | 3, { modelId: AircraftModelId; nation: AirNation | 'starter' }>();
  for (const d of desired) {
    desiredBySlot.set(d.slot, { modelId: d.modelId, nation: d.nation });
  }

  for (const s of rt.slots) {
    const target = desiredBySlot.get(s.slot);
    if (!target) {
      s.active = false;
      s.phase = 'locked';
      if (s.rig) {
        disposeAircraftRig(s.rig, scene);
        s.rig = null;
      }
      continue;
    }

    const spec = AIRCRAFT_SPECS[target.modelId];
    const isNewModel = s.modelId !== target.modelId;
    const wasActive = s.active;
    s.active = true;
    s.nation = target.nation;

    if (isNewModel) {
      const keepPos = wasActive && s.rig ? s.pos.clone() : null;
      const keepRotY = wasActive && s.rig ? s.rig.root.rotation.y : rt.runwayYaw;
      if (s.rig) {
        disposeAircraftRig(s.rig, scene);
        s.rig = null;
      }
      s.modelId = target.modelId;
      const rig = buildAircraftModel(target.modelId);
      rig.root.userData.aviationOwner = true;
      s.rig = rig;
      scene.add(rig.root);

      if (keepPos && (s.phase === 'patrol' || s.phase === 'takeoff' || s.phase === 'rtb')) {
        // Live Field-Unit Promotion!
        s.pos.copy(keepPos);
        rig.root.position.copy(keepPos);
        rig.root.rotation.y = keepRotY;
        rig.root.visible = true;
        onPromoteFlash?.(keepPos.x, keepPos.y + 1.8, keepPos.z, `PROMOTED: ${spec.short.toUpperCase()}`, '#facc15');
      } else {
        // Launch initial sortie quickly so the player sees aircraft immediately
        s.pos.set(rt.baseX, rt.baseY + (rt.type === 'helicopter_base' ? 0.55 : 0.48), rt.baseZ);
        rig.root.position.copy(s.pos);
        rig.root.rotation.y = rt.runwayYaw;
        rig.root.visible = true;
        s.phase = 'takeoff';
        s.timer = 1.6;
        s.maxTimer = 1.6;
        s.passesRemaining = spec.category === 'jet' ? (level >= 5 ? 4 : level >= 2 ? 3 : 2) : 1;
        if (wasActive) {
          onPromoteFlash?.(rt.baseX, rt.baseY + 2.8, rt.baseZ, `DEPLOYED: ${spec.short.toUpperCase()}`, '#38bdf8');
        }
      }
    }
    if (rt.type === 'helicopter_base') {
      const hSpec = getHeliLevelSpec(level, rt.slot2Nation);
      ensureDroneMeshes(s, hSpec.droneCount, scene);
      rt.patrolRadius = Math.max(10.5, hSpec.range * 0.65);
    } else {
      rt.patrolRadius = Math.max(rt.patrolRadius, spec.patrolRadius);
    }
  }
}

export function checkRunwayBlocked(
  type: AviationTowerType,
  x: number,
  z: number,
  yaw: number,
  mapBounds: { minX: number; maxX: number; minZ: number; maxZ: number },
  obstacles: ReadonlyArray<{ x: number; z: number; radius: number }>
): { blocked: boolean; reason: string | null } {
  const clr = AVIATION_CLEARANCE[type];
  if (clr.type === 'helipad') {
    for (const o of obstacles) {
      if (Math.hypot(o.x - x, o.z - z) < clr.rotorRadius + o.radius * 0.45) {
        return {
          blocked: true,
          reason: 'WARNING: ROTOR CLEARANCE OBSTRUCTED — REDUCED TURNAROUND!',
        };
      }
    }
    return { blocked: false, reason: null };
  }

  // Oriented runway rectangle: -rearLen .. +forwardLen along local +Z rotated by yaw
  const sinY = Math.sin(yaw);
  const cosY = Math.cos(yaw);

  // Sample forward and rear thresholds against map bounds
  const fX = x + sinY * clr.forwardLen;
  const fZ = z + cosY * clr.forwardLen;
  const rX = x - sinY * clr.rearLen;
  const rZ = z - cosY * clr.rearLen;
  if (
    fX < mapBounds.minX || fX > mapBounds.maxX || fZ < mapBounds.minZ || fZ > mapBounds.maxZ ||
    rX < mapBounds.minX || rX > mapBounds.maxX || rZ < mapBounds.minZ || rZ > mapBounds.maxZ
  ) {
    return {
      blocked: true,
      reason: 'WARNING: RUNWAY APPROACH BLOCKED — AIRCRAFT CANNOT LAND TO RELOAD!',
    };
  }

  for (const o of obstacles) {
    const dx = o.x - x;
    const dz = o.z - z;
    // Transform into runway local space
    const localZ = dx * sinY + dz * cosY;
    const localX = dx * cosY - dz * sinY;
    if (localZ > -clr.rearLen && localZ < clr.forwardLen && Math.abs(localX) < clr.halfWidth + o.radius * 0.5) {
      return {
        blocked: true,
        reason: 'WARNING: RUNWAY APPROACH BLOCKED — AIRCRAFT CANNOT LAND TO RELOAD!',
      };
    }
  }
  return { blocked: false, reason: null };
}

function getLevelMultipliers(level: number) {
  const dmgMult = 1 + level * 0.14;
  const rofMult = 1 + level * 0.06;
  const rearmMult = Math.max(0.58, 1 - level * 0.045);
  const sortieBonus = level >= 8 ? 5 : level >= 4 ? 2.5 : 0;
  return { dmgMult, rofMult, rearmMult, sortieBonus };
}

export function stepAviationTower(
  rt: AviationTowerRuntime,
  level: number,
  dt: number,
  timeSec: number,
  enemies: ReadonlyArray<AviationEnemyTarget>,
  cb: AviationStepCallbacks
) {
  if (rt.radarDish) {
    rt.radarDish.rotation.y += dt * 1.45;
  }
  if (rt.patrolRing) {
    const pulse = 1 + Math.sin(timeSec * 3.1) * 0.035;
    rt.patrolRing.scale.set(pulse, 1, pulse);
  }

  const { dmgMult, rofMult, rearmMult, sortieBonus } = getLevelMultipliers(level);
  const isHeliBase = rt.type === 'helicopter_base';
  const heliSpec = isHeliBase ? getHeliLevelSpec(level, rt.slot2Nation) : null;

  for (const s of rt.slots) {
    if (!s.active || !s.modelId || !s.rig) continue;
    const spec = AIRCRAFT_SPECS[s.modelId];
    const rig = s.rig;

    // Spin rotors/props continuously whenever airborne or winding up
    const spinning = s.phase !== 'blocked' && (s.phase !== 'reloading' || s.timer < 1.2);
    const rotSpeed = spinning ? 26 : 3;
    for (const r of rig.rotors) r.rotation.y += dt * rotSpeed;
    for (const tr of rig.tailRotors) tr.rotation.x += dt * rotSpeed * 1.45;
    for (const p of rig.props) p.rotation.z += dt * (spinning ? 28 : 2);
    for (const b of rig.burners) {
      b.visible = s.phase === 'takeoff' || s.phase === 'patrol' || s.phase === 'rtb';
      if (b.visible) {
        const flicker = 0.85 + Math.sin(timeSec * 38 + s.slot * 2.1) * 0.28;
        b.scale.set(1, flicker, 1);
      }
    }

    if (s.phase === 'blocked') {
      rig.root.visible = true;
      rig.root.position.set(rt.baseX + (s.slot - 2) * 1.4, rt.baseY + 0.42, rt.baseZ);
      rig.root.rotation.set(0, rt.runwayYaw, 0);
      continue;
    }

    if (s.phase === 'reloading') {
      s.timer -= dt;
      rig.root.visible = true;
      const parkOff = rt.type === 'helicopter_base' ? (s.slot - 2) * 1.2 : (s.slot - 2) * 1.4;
      rig.root.position.set(rt.baseX + parkOff, rt.baseY + 0.42, rt.baseZ);
      rig.root.rotation.set(0, rt.runwayYaw, 0);
      for (const d of s.escortDrones) d.visible = false;
      if (s.timer <= 0) {
        s.phase = 'takeoff';
        s.timer = rt.type === 'helicopter_base' ? 1.5 : 1.9;
        s.maxTimer = s.timer;
        s.passesRemaining = spec.category === 'jet' ? (level >= 5 ? 4 : level >= 2 ? 3 : 2) : 1;
      }
      continue;
    }

    if (s.phase === 'takeoff') {
      s.timer -= dt;
      rig.root.visible = true;
      const t = 1 - Math.max(0, s.timer / Math.max(0.1, s.maxTimer));
      if (rt.type === 'helicopter_base') {
        s.pos.set(
          THREE.MathUtils.lerp(rt.baseX, rt.baseX + (s.slot - 2) * 1.6, t),
          rt.baseY + 0.45 + t * (spec.altitude - 0.45),
          rt.baseZ
        );
        rig.root.position.copy(s.pos);
        rig.body.rotation.set(t * 0.14, 0, 0);
      } else {
        const rollDist = t * 14.0;
        const sinY = Math.sin(rt.runwayYaw);
        const cosY = Math.cos(rt.runwayYaw);
        const climb = Math.max(0, (t - 0.35) / 0.65);
        s.pos.set(
          rt.baseX + sinY * rollDist,
          rt.baseY + 0.45 + climb * climb * (spec.altitude - 0.45),
          rt.baseZ + cosY * rollDist
        );
        rig.root.position.copy(s.pos);
        rig.root.rotation.y = rt.runwayYaw;
        rig.body.rotation.set(-climb * 0.24, 0, 0);
      }
      if (s.timer <= 0) {
        s.phase = 'patrol';
        s.timer = spec.sortieSec + sortieBonus;
        s.maxTimer = s.timer;
      }
      continue;
    }

    if (s.phase === 'rtb') {
      const sinY = Math.sin(rt.runwayYaw);
      const cosY = Math.cos(rt.runwayYaw);
      const approachX = rt.type === 'helicopter_base' ? rt.baseX : rt.baseX - sinY * 2.0;
      const approachZ = rt.type === 'helicopter_base' ? rt.baseZ : rt.baseZ - cosY * 2.0;
      _targetPos.set(approachX, rt.baseY + 0.48, approachZ);
      _toTarget.subVectors(_targetPos, s.pos);
      const dist = _toTarget.length();
      const approachSpeed = Math.max(8, spec.speed * 0.9);
      if (dist <= Math.max(0.8, approachSpeed * dt)) {
        s.firstSortieDone = true;
        if (rt.runwayBlocked && rt.type !== 'helicopter_base') {
          s.phase = 'blocked';
          s.timer = 0;
          s.maxTimer = 1;
          cb.onPromoteFlash(rt.baseX, rt.baseY + 3.0, rt.baseZ, 'BLOCKED · NO RUNWAY', '#f87171');
        } else {
          s.phase = 'reloading';
          const rearm = Math.max(4.5, Math.min(6.5, spec.rearmSec * rearmMult));
          s.timer = rearm;
          s.maxTimer = rearm;
        }
        rig.body.rotation.set(0, 0, 0);
        continue;
      }
      _toTarget.normalize();
      s.pos.addScaledVector(_toTarget, approachSpeed * dt);
      rig.root.position.copy(s.pos);
      rig.root.rotation.y = Math.atan2(_toTarget.x, _toTarget.z);
      rig.body.rotation.set(0.1, 0, 0);
      continue;
    }

    // === PATROL PHASE ===
    s.timer -= dt;
    rig.root.visible = true;

    // Pick best target(s) near patrol zone
    const effHidden = heliSpec ? heliSpec.hidden : spec.hidden;
    const detectR = heliSpec ? heliSpec.range : spec.range + (s.slot === 3 ? 2.5 : 0);
    const candidates: Array<{ e: AviationEnemyTarget; score: number }> = [];
    for (let i = 0; i < enemies.length; i++) {
      const e = enemies[i];
      if (e.hp <= 0) continue;
      if (e.hidden && !effHidden) continue;
      const dToPatrol = Math.hypot(e.x - rt.patrolX, e.z - rt.patrolZ);
      const dToPlane = Math.hypot(e.x - s.pos.x, e.z - s.pos.z);
      if (dToPatrol > rt.patrolRadius + 10 && dToPlane > detectR) continue;
      if (dToPlane > detectR + (spec.fighter && e.flying ? 7 : 0)) continue;
      let score = e.progress * 10 - dToPlane * 0.2;
      if (spec.fighter && e.flying) score += 1000;
      if (heliSpec?.prioritizeFastStealth) {
        if (e.hidden) score += 900;
        if ((e.speed ?? 0) >= 3.2) score += 450;
      }
      candidates.push({ e, score });
    }
    candidates.sort((a, b) => b.score - a.score);
    const bestEnemy = candidates.length > 0 ? candidates[0].e : null;

    const bankAngle =
      spec.category === 'gunship' ? 0.36 : spec.category === 'jet' ? 0.42 : 0.08;

    if (spec.category === 'helicopter') {
      // Hover & slowly strafe in a tight circle around patrol beacon
      s.orbitAngle += dt * 0.58;
      const r = Math.min(rt.patrolRadius * 0.42, 4.8) + (s.slot - 2) * 1.1;
      const gx = rt.patrolX + Math.cos(s.orbitAngle) * r;
      const gz = rt.patrolZ + Math.sin(s.orbitAngle) * r;
      _tmpPos.set(gx, spec.altitude + Math.sin(timeSec * 2.2 + s.slot) * 0.24, gz);
      _toTarget.subVectors(_tmpPos, s.pos);
      const d = _toTarget.length();
      if (d > 0.05) {
        const step = Math.min(d, spec.speed * dt);
        s.pos.addScaledVector(_toTarget.normalize(), step);
      }
      rig.root.position.copy(s.pos);
      // Pivot nose toward active target when in range, else toward travel direction
      if (bestEnemy) {
        rig.root.rotation.y = Math.atan2(bestEnemy.x - s.pos.x, bestEnemy.z - s.pos.z);
        rig.body.rotation.set(0.14, 0, Math.sin(timeSec * 2 + s.slot) * 0.05);
      } else {
        rig.root.rotation.y = Math.atan2(-Math.sin(s.orbitAngle), Math.cos(s.orbitAngle));
        rig.body.rotation.set(0.12, 0, -bankAngle);
      }
    } else if (spec.category === 'gunship') {
      // Wide banking pylon orbit (~9m radius) with port cannons aimed inward toward patrol center
      const omega = (spec.speed / Math.max(6, spec.patrolRadius)) * 0.85;
      s.orbitAngle += dt * omega;
      const r = Math.max(7.5, spec.patrolRadius);
      const gx = rt.patrolX + Math.cos(s.orbitAngle) * r;
      const gz = rt.patrolZ + Math.sin(s.orbitAngle) * r;
      _tmpPos.set(gx, spec.altitude + Math.sin(timeSec * 1.2 + s.slot) * 0.3, gz);
      _toTarget.subVectors(_tmpPos, s.pos);
      const d = _toTarget.length();
      if (d > 0.05) {
        const step = Math.min(d, spec.speed * 1.2 * dt);
        s.pos.addScaledVector(_toTarget.normalize(), step);
      }
      rig.root.position.copy(s.pos);
      // Counter-clockwise orbit so port wing (-X) banks DOWN toward patrol center!
      const tangentX = -Math.sin(s.orbitAngle);
      const tangentZ = Math.cos(s.orbitAngle);
      rig.root.rotation.y = Math.atan2(tangentX, tangentZ);
      rig.body.rotation.set(0, 0, bankAngle);
    } else {
      // Supersonic Jet: figure-8 / racetrack CAP loop (or intercept dive if fighter locking [Air])
      const omega = (spec.speed / Math.max(8, spec.patrolRadius)) * 0.65;
      s.fig8Phase += dt * omega;
      let gx: number;
      let gz: number;
      if (spec.fighter && bestEnemy && bestEnemy.flying) {
        gx = bestEnemy.x;
        gz = bestEnemy.z;
      } else {
        const a = Math.max(10, spec.patrolRadius);
        gx = rt.patrolX + Math.sin(s.fig8Phase) * a;
        gz = rt.patrolZ + Math.sin(s.fig8Phase * 2) * (a * 0.48);
      }
      _tmpPos.set(gx, spec.altitude + Math.sin(timeSec * 2.5 + s.slot) * 0.4, gz);
      _toTarget.subVectors(_tmpPos, s.pos);
      const d = _toTarget.length();
      if (d > 0.08) {
        _fwd.copy(_toTarget).normalize();
        const step = Math.min(d, spec.speed * dt);
        s.pos.addScaledVector(_fwd, step);
        rig.root.rotation.y = Math.atan2(_fwd.x, _fwd.z);
      }
      rig.root.position.copy(s.pos);
      rig.body.rotation.set(0, 0, Math.cos(s.fig8Phase) * bankAngle);
    }

    // Position & animate China escort drones orbiting their parent helicopter
    if (s.escortDrones.length > 0) {
      for (let dIdx = 0; dIdx < s.escortDrones.length; dIdx++) {
        const dm = s.escortDrones[dIdx];
        dm.visible = true;
        const ang = timeSec * 2.4 + (dIdx / s.escortDrones.length) * Math.PI * 2 + s.slot * 0.9;
        dm.position.set(
          s.pos.x + Math.cos(ang) * 2.35,
          s.pos.y - 0.15 + Math.sin(timeSec * 3.8 + dIdx) * 0.3,
          s.pos.z + Math.sin(ang) * 2.35
        );
        dm.rotation.y += dt * 4.5;
      }
    }

    // Fire weapons at target(s)
    const nationHex =
      s.nation === 'usa' ? 0x48b8f0
      : s.nation === 'russia' ? 0xe05252
      : s.nation === 'china' ? 0xf0ad42
      : s.nation === 'europe' ? 0x52c788
      : 0xfacc15;

    s.fireCooldown -= dt;
    if (heliSpec) {
      // Exact 5-level Helicopter Base gun volley (0.13s fire rate)
      if (bestEnemy && s.fireCooldown <= 0) {
        s.fireCooldown = heliSpec.fireInterval;
        const perShot = Math.max(2, Math.round(heliSpec.dps * heliSpec.fireInterval));
        const maxGunTargets = Math.max(1, heliSpec.gunTargets);
        const hits = candidates.slice(0, maxGunTargets);
        for (const h of hits) {
          cb.onFire(
            s.pos.x, s.pos.y - 0.3, s.pos.z,
            h.e.id,
            perShot,
            heliSpec.explodingRounds ? heliSpec.splashRadius : 0.9,
            nationHex,
            heliSpec.hidden,
            'helicopter',
            {
              damageType: heliSpec.damageType,
              piercing: heliSpec.piercing,
              explodingRounds: heliSpec.explodingRounds,
              burnDuration: heliSpec.burnDuration,
              burnDps: heliSpec.burnDps,
              laserMarkBonus: heliSpec.laserMarkBonus,
            }
          );
        }
      }

      // Rocket / missile salvo volley
      s.rocketCooldown -= dt;
      if (heliSpec.rocketCount > 0 && bestEnemy && s.rocketCooldown <= 0) {
        s.rocketCooldown = 2.4;
        const rDmg = Math.max(12, Math.round(heliSpec.dps * 0.9));
        for (let rIdx = 0; rIdx < heliSpec.rocketCount; rIdx++) {
          const tPick = candidates[rIdx % candidates.length].e;
          cb.onFire(
            s.pos.x, s.pos.y - 0.45, s.pos.z,
            tPick.id,
            rDmg,
            heliSpec.rocketRadius,
            nationHex,
            heliSpec.hidden,
            'helicopter',
            {
              damageType: 'blast',
              explodingRounds: true,
              burnDuration: heliSpec.burnDuration,
              burnDps: heliSpec.burnDps,
              laserMarkBonus: heliSpec.laserMarkBonus,
              isRocket: true,
            }
          );
        }
      }

      // Armed Escort Drones firing (China Lv.3-5)
      if (s.escortDrones.length > 0 && bestEnemy) {
        s.droneCooldown -= dt;
        if (s.droneCooldown <= 0) {
          s.droneCooldown = 0.38;
          const dDmg = Math.max(4, Math.round(heliSpec.dps * 0.14));
          for (let dIdx = 0; dIdx < s.escortDrones.length; dIdx++) {
            const dm = s.escortDrones[dIdx];
            const tPick = candidates[dIdx % candidates.length].e;
            cb.onFire(
              dm.position.x, dm.position.y, dm.position.z,
              tPick.id,
              dDmg,
              heliSpec.explodingRounds ? 1.8 : 0.6,
              0xfbbf24,
              heliSpec.hidden,
              'helicopter',
              {
                damageType: heliSpec.explodingRounds ? 'bullet_blast' : 'bullet',
                explodingRounds: heliSpec.explodingRounds,
                isDrone: true,
              }
            );
          }
        }
      }
    } else if (bestEnemy && s.fireCooldown <= 0) {
      const dist = Math.hypot(bestEnemy.x - s.pos.x, bestEnemy.z - s.pos.z);
      if (dist <= spec.range + (spec.fighter && bestEnemy.flying ? 6 : 0)) {
        const dmg = Math.round(spec.damage * dmgMult);
        s.fireCooldown = 1 / Math.max(0.25, spec.fireRate * rofMult);
        cb.onFire(
          s.pos.x,
          s.pos.y - 0.3,
          s.pos.z,
          bestEnemy.id,
          dmg,
          spec.splash,
          nationHex,
          spec.hidden,
          spec.category
        );
      }
    }

    if (s.timer <= 0) {
      s.phase = 'rtb';
      s.timer = 0;
      s.maxTimer = 1;
    }
  }
}

export function getAviationReloadAura(rt: AviationTowerRuntime | undefined): number {
  if (!rt) return 0;
  let bonus = 0;
  for (const s of rt.slots) {
    if (!s.active || !s.modelId || s.phase !== 'patrol') continue;
    const spec = AIRCRAFT_SPECS[s.modelId];
    if (spec.reloadAura && spec.reloadAura > bonus) bonus = spec.reloadAura;
  }
  return bonus;
}

export function toAviationSnapshot(rt: AviationTowerRuntime, level: number): AviationTowerSnapshot {
  const isHeliBase = rt.type === 'helicopter_base';
  const heliSpec = isHeliBase ? getHeliLevelSpec(level, rt.slot2Nation) : null;
  const awaitingNationSlot: 2 | 3 | null =
    isHeliBase
      ? level === 0 && rt.slot2Nation === null
        ? 2
        : null
      : level === 0 && rt.slot2Nation === null
      ? 2
      : level === 5 && rt.slot3Nation === null
      ? 3
      : null;

  const snapSlot = (s: AviationSlotRuntime): AviationSlotSnapshot => {
    if (!s.active || !s.modelId) {
      return {
        slot: s.slot,
        active: false,
        name: isHeliBase ? 'Locked (Lv.5)' : s.slot === 2 ? 'Locked (Lv.1)' : 'Locked (Lv.6)',
        short: isHeliBase ? 'Lv.5' : s.slot === 2 ? 'Lv.1' : 'Lv.6',
        phase: 'locked',
        timer: 0,
        maxTimer: 1,
      };
    }
    const spec = AIRCRAFT_SPECS[s.modelId];
    return {
      slot: s.slot,
      active: true,
      modelId: s.modelId,
      name: heliSpec ? heliSpec.unitLabel : spec.name,
      short: spec.short,
      nation: s.nation ?? 'starter',
      phase: s.phase,
      timer: Math.max(0, s.timer),
      maxTimer: Math.max(0.1, s.maxTimer),
      traits: spec.traits,
      hidden: heliSpec ? heliSpec.hidden : spec.hidden,
      fighter: spec.fighter,
    };
  };

  return {
    patrolX: rt.patrolX,
    patrolZ: rt.patrolZ,
    patrolRadius: rt.patrolRadius,
    runwayYaw: rt.runwayYaw,
    runwayBlocked: rt.runwayBlocked,
    slot2Nation: rt.slot2Nation,
    slot3Nation: rt.slot3Nation,
    awaitingNationSlot,
    slots: [snapSlot(rt.slots[0]), snapSlot(rt.slots[1]), snapSlot(rt.slots[2])],
    heliStats: heliSpec
      ? {
          unitLabel: heliSpec.unitLabel,
          heliCount: heliSpec.heliCount,
          hp: heliSpec.hp,
          dps: heliSpec.dps,
          fireInterval: heliSpec.fireInterval,
          damageType: heliSpec.damageType,
          rocketCount: heliSpec.rocketCount,
          droneCount: heliSpec.droneCount,
          burnDuration: heliSpec.burnDuration,
          laserMarkBonus: heliSpec.laserMarkBonus,
          gunTargets: heliSpec.gunTargets,
          hidden: heliSpec.hidden,
        }
      : undefined,
  };
}

export function isAviationType(type: string): type is AviationTowerType {
  return isAviationTowerType(type as AviationTowerType);
}
