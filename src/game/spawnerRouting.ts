export interface SpawnerLaneState {
  nextSpawnLane?: number;
}

export interface SpawnerLaneOptions {
  /** Reserved override hook for the upcoming "Calculated" Wildcard perk. */
  overrideLaneIndex?: number | null;
  /** Reserved flag indicating whether the "Calculated" Wildcard perk is active. */
  hasCalculatedWildcard?: boolean;
}

/**
 * Selects the lane index for a newly spawned friendly unit.
 * - On single-lane maps (`laneCount <= 1`), always returns `0`.
 * - If an explicit valid `overrideLaneIndex` is supplied (reserved for the
 *   future "Calculated" Wildcard perk), returns that lane without disturbing
 *   the round-robin counter.
 * - Otherwise alternates evenly across available lanes (50/50 on 2-lane maps).
 */
export function selectSpawnerLane(
  laneCount: number,
  state: SpawnerLaneState,
  opts?: SpawnerLaneOptions
): number {
  if (laneCount <= 1) return 0;
  if (
    opts?.overrideLaneIndex != null &&
    Number.isInteger(opts.overrideLaneIndex) &&
    opts.overrideLaneIndex >= 0 &&
    opts.overrideLaneIndex < laneCount
  ) {
    return opts.overrideLaneIndex;
  }
  const current = state.nextSpawnLane ?? 0;
  const lane = ((current % laneCount) + laneCount) % laneCount;
  state.nextSpawnLane = (lane + 1) % laneCount;
  return lane;
}

/** Physical road collision radius per unit archetype (in world units).
 * Vehicles use capsule width/2 as radius so infantry properly avoid them.
 * width: 1.5 m (light vehicles) to 3.6 m (heavy vehicles), length: 2.8–3.6 m.
 */
export function getUnitCollisionRadius(
  unitType: string,
  isTank = false,
  isVehicle = false
): number {
  if (
    isTank ||
    unitType === 'pmc_light_tank' ||
    unitType === 'pmc_heavy_tank' ||
    unitType === 'strike_mech' ||
    unitType === 'scrap_warrig' ||
    unitType === 'chainwalker' ||
    unitType === 'destroyer_x' ||
    unitType === 'juggernaut'
  ) {
    return 1.8; // heavy vehicle: width ~3.6 m capsule
  }
  if (
    isVehicle ||
    unitType === 'apc' ||
    unitType === 'improved_apc' ||
    unitType === 'police_car' ||
    unitType === 'ambulance' ||
    unitType === 'strike_turret_truck' ||
    unitType === 'scrap_buggy' ||
    unitType === 'scrap_truck' ||
    unitType === 'scrap_guntruck' ||
    unitType === 'response_boat'
  ) {
    return 0.75; // light vehicle: width 1.5 m capsule
  }
  return 0.45; // infantry
}

/** Staggered spawn-exit lateral offset cycle so squads enter in natural columns. */
export const SPAWN_STAGGER_OFFSETS: readonly number[] = [-0.6, 0.0, 0.6];

export function getSpawnLateralStagger(seqIndex: number): number {
  const idx = ((seqIndex % SPAWN_STAGGER_OFFSETS.length) + SPAWN_STAGGER_OFFSETS.length) % SPAWN_STAGGER_OFFSETS.length;
  return SPAWN_STAGGER_OFFSETS[idx];
}

export const ROAD_CURB_HALF_WIDTH = 1.1;
export const OVERTAKE_MAX_LATERAL = 0.9; // meters — infantry shift around vehicles

export interface FollowCandidate {
  id: number;
  lane: number;
  dist: number;
  lateralOffset: number;
  radius: number;
  speed: number;
  isFlying: boolean;
}

export interface ForwardFollowResult {
  blocked: boolean;
  /** Suggested speed cap when matching the unit ahead (or null when unrestricted). */
  speedCap: number | null;
  /** Suggested lateral offset target to smoothly overtake if lane space is clear. */
  overtakeOffset: number | null;
}

/**
 * Computes forward following distance & lateral overtaking for a unit marching
 * down its lane (decreasing `dist` from `totalLength` toward `0`).
 * Never blocks ground units behind flying units or vice versa.
 */
export function computeForwardFollowState(
  unit: FollowCandidate,
  others: readonly FollowCandidate[]
): ForwardFollowResult {
  let closestGap = Infinity;
  let blocker: FollowCandidate | null = null;

  for (let i = 0; i < others.length; i++) {
    const o = others[i];
    if (o.id === unit.id) continue;
    if (o.lane !== unit.lane) continue;
    if (o.isFlying !== unit.isFlying) continue;
    // Unit is ahead when o.dist < unit.dist (marching down to 0)
    const forwardDelta = unit.dist - o.dist;
    if (forwardDelta <= 0) continue;
    const minFollowGap = unit.radius + o.radius + 0.35;
    if (forwardDelta >= minFollowGap) continue;
    const latDelta = Math.abs(unit.lateralOffset - o.lateralOffset);
    // Same track if lateral centers overlap within combined radii + slight clearance
    if (latDelta < unit.radius + o.radius + 0.12 && forwardDelta < closestGap) {
      closestGap = forwardDelta;
      blocker = o;
    }
  }

  if (!blocker) {
    return { blocked: false, speedCap: null, overtakeOffset: null };
  }

  // Try to find a clear lateral passing lane (-0.85 or +0.85) inside the road curbs
  const passDirPref = blocker.lateralOffset >= 0 ? -1 : 1;
  const candidateOffsets = [passDirPref * OVERTAKE_MAX_LATERAL, -passDirPref * OVERTAKE_MAX_LATERAL];
  for (const candLat of candidateOffsets) {
    let clear = true;
    for (let i = 0; i < others.length; i++) {
      const o = others[i];
      if (o.id === unit.id || o.lane !== unit.lane || o.isFlying !== unit.isFlying) continue;
      const forwardDelta = Math.abs(unit.dist - o.dist);
      if (forwardDelta < unit.radius + o.radius + 0.35) {
        const minPassLat = (unit.radius + o.radius) * 0.85;
        if (Math.abs(candLat - o.lateralOffset) < minPassLat) {
          clear = false;
          break;
        }
      }
    }
    if (clear && Math.abs(candLat - unit.lateralOffset) > 0.12) {
      return {
        blocked: false,
        speedCap: Math.min(unit.speed, Math.max(blocker.speed * 0.95, 0.5)),
        overtakeOffset: candLat,
      };
    }
  }

  // Lane is full: match speed / queue cleanly behind the unit ahead
  const hardStop = closestGap < (unit.radius + blocker.radius + 0.1);
  return {
    blocked: hardStop,
    speedCap: hardStop ? 0 : Math.min(unit.speed, blocker.speed),
    overtakeOffset: null,
  };
}

/**
 * Pure 2D pairwise separation helper between two units on the same vertical plane.
 * Returns null if they do not overlap.
 */
export function computePairSeparation(
  ax: number,
  az: number,
  ra: number,
  bx: number,
  bz: number,
  rb: number
): { pushX: number; pushZ: number; overlap: number } | null {
  let dx = ax - bx;
  let dz = az - bz;
  let dist = Math.hypot(dx, dz);
  const minDist = ra + rb;
  if (dist >= minDist) return null;
  if (dist < 0.0001) {
    dx = 1;
    dz = 0;
    dist = 1;
  }
  const overlap = minDist - dist;
  return {
    pushX: (dx / dist) * overlap,
    pushZ: (dz / dist) * overlap,
    overlap,
  };
}
