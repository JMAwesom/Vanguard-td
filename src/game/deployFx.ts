import * as THREE from 'three';
import type { TowerType } from './types';

/**
 * Visual-only placement arrival effects.
 *  - Structures build themselves: the group rises from the ground.
 *  - Units are dropped in by drone: teleport beam, parachute, or none.
 * Effects are transient meshes added to the scene and disposed when finished.
 * This module never touches gameplay state.
 */

export type DeployStyle = 'build' | 'teleport' | 'parachute' | 'none';

const STRUCTURE_TYPES: ReadonlySet<TowerType> = new Set<TowerType>([
  'barracks',
  'pmc_base',
  'supply_truck',
  'mortar',
  'aa_gunner',
  'scrapyard',
  'harvester',
  'leviathan',
  'meltdown',
  'contractor',
  'first_responders',
  'engineer',
]);

const UNIT_STYLE: Partial<Record<TowerType, DeployStyle>> = {
  ranger: 'teleport',
  recon_sniper: 'teleport',
  assassin: 'teleport',
  headhunter: 'teleport',
  marksman: 'teleport',
  void_miner: 'teleport',
  sonic_soldier: 'teleport',
  gunslinger: 'parachute',
  strike_team: 'parachute',
  jtac: 'parachute',
  drone_operator: 'parachute',
  arbalist: 'parachute',
  gunboat: 'none',
  cobalt_9: 'none',
};

/** Deployment style for a tower type. Structures build; units are drone-dropped. */
export function getDeployStyle(type: TowerType): DeployStyle {
  if (STRUCTURE_TYPES.has(type)) return 'build';
  return UNIT_STYLE[type] ?? 'none';
}

interface ActiveDeploy {
  style: DeployStyle;
  group: THREE.Group;
  baseX: number;
  baseY: number;
  baseZ: number;
  elapsed: number;
  duration: number;
  objects: THREE.Object3D[];
}

const BUILD_DURATION = 1.4;
const TELEPORT_DURATION = 1.0;
const PARACHUTE_DURATION = 1.8;
const CANOPY_HEIGHT = 9;

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

export class DeploymentFx {
  private active: ActiveDeploy[] = [];
  private scene: THREE.Scene | null = null;

  start(
    scene: THREE.Scene,
    group: THREE.Group,
    type: TowerType,
    x: number,
    y: number,
    z: number
  ): void {
    const style = getDeployStyle(type);
    if (style === 'none') return;
    this.scene = scene;

    const deploy: ActiveDeploy = {
      style,
      group,
      baseX: x,
      baseY: y,
      baseZ: z,
      elapsed: 0,
      duration: style === 'build' ? BUILD_DURATION : style === 'teleport' ? TELEPORT_DURATION : PARACHUTE_DURATION,
      objects: [],
    };

    if (style === 'build') {
      group.scale.set(1, 0.02, 1);
      const ring = this.makeRing(0xd6a86a, 0.4);
      ring.position.set(x, y + 0.05, z);
      scene.add(ring);
      deploy.objects.push(ring);
    } else if (style === 'teleport') {
      group.scale.setScalar(0.2);
      const beam = this.makeBeam(0x67e8f9);
      beam.position.set(x, y + CANOPY_HEIGHT * 0.5, z);
      scene.add(beam);
      deploy.objects.push(beam);
      const ring = this.makeRing(0x67e8f9, 1.2);
      ring.position.set(x, y + 0.06, z);
      scene.add(ring);
      deploy.objects.push(ring);
    } else {
      const canopy = this.makeCanopy();
      canopy.position.set(x, y + CANOPY_HEIGHT, z);
      scene.add(canopy);
      deploy.objects.push(canopy);
    }

    this.active.push(deploy);
  }

  update(dt: number): void {
    for (let i = this.active.length - 1; i >= 0; i--) {
      const d = this.active[i];
      d.elapsed += dt;
      const t = Math.min(1, d.elapsed / d.duration);
      const e = easeOutCubic(t);

      if (d.style === 'build') {
        d.group.scale.set(1, Math.max(0.02, e), 1);
        const ring = d.objects[0];
        const mat = (ring as THREE.Mesh).material as THREE.MeshBasicMaterial;
        ring.scale.setScalar(1 + e * 3);
        mat.opacity = 0.7 * (1 - t);
      } else if (d.style === 'teleport') {
        d.group.scale.setScalar(0.2 + 0.8 * e);
        const beam = d.objects[0] as THREE.Mesh;
        const beamMat = beam.material as THREE.MeshBasicMaterial;
        beamMat.opacity = 0.8 * (1 - t);
        const ring = d.objects[1];
        ring.scale.setScalar(1 + e * 2);
        ((ring as THREE.Mesh).material as THREE.MeshBasicMaterial).opacity = 0.9 * (1 - t);
      } else {
        const canopy = d.objects[0];
        const drop = CANOPY_HEIGHT - (CANOPY_HEIGHT - 3.2) * e;
        canopy.position.y = d.baseY + drop;
        const mat = (canopy as THREE.Mesh).material as THREE.MeshBasicMaterial;
        if (t > 0.8) mat.opacity = 0.9 * (1 - (t - 0.8) / 0.2);
      }

      if (t >= 1) {
        this.finish(d);
        this.active.splice(i, 1);
      }
    }
  }

  private finish(d: ActiveDeploy): void {
    d.group.scale.set(1, 1, 1);
    for (const obj of d.objects) {
      this.scene?.remove(obj);
      const mesh = obj as THREE.Mesh;
      mesh.geometry?.dispose();
      (mesh.material as THREE.Material | undefined)?.dispose();
    }
  }

  private makeRing(color: number, radius: number): THREE.Mesh {
    const geo = new THREE.RingGeometry(radius * 0.8, radius, 32);
    geo.rotateX(-Math.PI / 2);
    const mat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.8, depthWrite: false });
    return new THREE.Mesh(geo, mat);
  }

  private makeBeam(color: number): THREE.Mesh {
    const geo = new THREE.CylinderGeometry(0.55, 0.9, CANOPY_HEIGHT, 16, 1, true);
    const mat = new THREE.MeshBasicMaterial({
      color,
      transparent: true,
      opacity: 0.8,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    return new THREE.Mesh(geo, mat);
  }

  private makeCanopy(): THREE.Mesh {
    // Upper hemisphere: a parachute canopy.
    const geo = new THREE.SphereGeometry(1.6, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2);
    const mat = new THREE.MeshBasicMaterial({
      color: 0x8a9a5b,
      transparent: true,
      opacity: 0.9,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    return new THREE.Mesh(geo, mat);
  }
}
