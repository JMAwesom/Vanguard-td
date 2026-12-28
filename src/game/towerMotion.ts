import * as THREE from 'three';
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
  recoil: number;
  cooldown: number;
  aimState: 'idle' | 'aiming' | 'ready';
  motionKick?: number;
  motionScanning?: boolean;
}

export function applyTowerMotion(t: MotionSubject, head: THREE.Object3D | undefined, time: number, dt: number): void {
  // Recoil is set instantly by the weapon; follow it so the kick eases in and settles.
  const kick = THREE.MathUtils.damp(t.motionKick ?? 0, t.recoil, 28, dt);
  t.motionKick = kick;

  const squash = kick * (KICK[t.type] ?? 0);
  const breathe = CREWED.has(t.type) ? Math.sin(time * 2.1 + t.id * 1.7) * 0.014 : 0;
  t.group.scale.set(1 + squash * 0.5 - breathe * 0.4, 1 - squash + breathe, 1 + squash * 0.5 - breathe * 0.4);

  if (!head) return;
  const idle = t.aimState === 'idle' && t.recoil === 0 && t.cooldown <= 0;
  if (idle) {
    head.rotation.y = Math.sin(time * 0.7 + t.id * 2.3) * 0.45;
    t.motionScanning = true;
  } else if (t.motionScanning) {
    head.rotation.y = 0;
    t.motionScanning = false;
  }
}
