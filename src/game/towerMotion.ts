import * as THREE from 'three';
import type { R6Rig } from './models';
import type { TowerType } from './types';

/**
 * Shared, visual-only motion layer: eased recoil, breathing for crews,
 * and a slow look-around for soldiers with nothing to shoot.
 */

/** How hard each weapon kicks (squash amount at full recoil). */
const KICK: Partial<Record<TowerType, number>> = {
  ranger: 0.05, gunslinger: 0.045, assassin: 0.03, engineer: 0.04, jtac: 0.035,
  recon_sniper: 0.09, marksman: 0.09, headhunter: 0.1, arbalist: 0.08,
  mortar: 0.13, aa_gunner: 0.06, gunboat: 0.05, supply_truck: 0.03,
  cobalt_9: 0.1, void_miner: 0.04, sonic_soldier: 0.08, meltdown: 0.05,
  contractor: 0.05, harvester: 0.04, leviathan: 0.03,
};

/** Tower types made of people, who breathe while standing around. */
const CREWED: ReadonlySet<TowerType> = new Set<TowerType>([
  'ranger', 'gunslinger', 'assassin', 'engineer', 'jtac', 'recon_sniper', 'marksman',
  'headhunter', 'arbalist', 'mortar', 'aa_gunner', 'drone_operator', 'sonic_soldier', 'strike_team',
]);

export interface MotionSubject {
  id: number;
  type: TowerType;
  group: THREE.Group;
  motionTorsoY?: number;
  recoil: number;
  cooldown: number;
  aimState: 'idle' | 'aiming' | 'ready';
  motionKick?: number;
  upgradePop?: number;
}

export function applyTowerMotion(
  t: MotionSubject,
  rig: Pick<R6Rig, 'headPivot' | 'torsoPivot'> | undefined,
  time: number,
  dt: number,
  lowQuality = false,
  skipGroupBreathe = false
): void {
  // Recoil is set instantly by the weapon; follow quickly on kick, settle slower on recovery.
  const targetKick = t.recoil;
  const currentKick = t.motionKick ?? 0;
  const speed = targetKick > currentKick ? 34 : 11;
  const kick = THREE.MathUtils.damp(currentKick, targetKick, speed, dt);
  t.motionKick = kick;

  // Non-accumulating upgrade gear-change settle bounce
  let pop = t.upgradePop ?? 0;
  if (pop > 0) {
    pop = Math.max(0, pop - dt * 2.4);
    t.upgradePop = pop;
  }
  const popScale = pop > 0 ? Math.sin(pop * Math.PI) * 0.14 : 0;

  const squash = kick * (KICK[t.type] ?? 0);
  const breathe = !lowQuality && CREWED.has(t.type) ? Math.sin(time * 2.0 + t.id * 1.73) * 0.012 : 0;
  const groupBreathe = rig || skipGroupBreathe ? 0 : breathe;
  t.group.scale.set(
    1 + squash * 0.5 - groupBreathe * 0.4 + popScale * 0.6,
    1 - squash + groupBreathe + popScale,
    1 + squash * 0.5 - groupBreathe * 0.4 + popScale * 0.6
  );

  if (!rig) return;
  const idle = t.aimState === 'idle' && t.recoil === 0 && t.cooldown <= 0;
  t.motionTorsoY ??= rig.torsoPivot.position.y;
  rig.torsoPivot.position.y = THREE.MathUtils.damp(
    rig.torsoPivot.position.y,
    t.motionTorsoY + (idle ? breathe : 0),
    7,
    dt
  );
  const scanYaw = idle && !lowQuality ? Math.sin(time * (0.6 + (t.id % 5) * 0.08) + t.id * 2.3) * 0.42 : 0;
  rig.headPivot.rotation.y = THREE.MathUtils.damp(rig.headPivot.rotation.y, scanYaw, idle ? 3.5 : 8, dt);
}
