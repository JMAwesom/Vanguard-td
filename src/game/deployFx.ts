import * as THREE from 'three';
import type { TowerType } from './types';

/**
 * Visual-only placement arrival effects.
 *  - Structures build themselves: the group rises from the ground.
 *  - Units are flown in by drone, then arrive by teleport beam, parachute, or plain drop.
 * Effects are transient meshes added to the scene and disposed when finished.
 * This module never touches gameplay state.
 */

export type DeployStyle = 'build' | 'teleport' | 'parachute' | 'none';

const STRUCTURE_TYPES: ReadonlySet<TowerType> = new Set<TowerType>([
  'barracks',
  'pmc_base',
  'scrapyard',
  'harvester',
  'leviathan',
  'meltdown',
  'contractor',
  'first_responders',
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
  engineer: 'teleport',
  mortar: 'parachute',
  aa_gunner: 'parachute',
  supply_truck: 'parachute',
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
  drone?: THREE.Group;
  rotors: THREE.Object3D[];
}

const BUILD_DURATION = 1.4;
const TELEPORT_DURATION = 1.0;
const PARACHUTE_DURATION = 2.0;
const DROP_DURATION = 1.2;
const DROP_HEIGHT = 7;
/** Share of a unit delivery spent flying in before the unit is released. */
const APPROACH = 0.35;

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

export class DeploymentFx {
  private active: ActiveDeploy[] = [];
  private scene: THREE.Scene | null = null;

  start(scene: THREE.Scene, group: THREE.Group, type: TowerType, x: number, y: number, z: number): void {
    const style = getDeployStyle(type);
    this.scene = scene;

    const deploy: ActiveDeploy = {
      style,
      group,
      baseX: x,
      baseY: y,
      baseZ: z,
      elapsed: 0,
      duration:
        style === 'build' ? BUILD_DURATION : style === 'teleport' ? TELEPORT_DURATION + 0.6 : style === 'parachute' ? PARACHUTE_DURATION : DROP_DURATION,
      objects: [],
      rotors: [],
    };

    if (style === 'build') {
      group.scale.set(1, 0.02, 1);
      this.add(deploy, this.makeRing(0xd6a86a, 0.9), x, y + 0.08, z);
    } else {
      // The unit stays hidden until the drone releases it.
      group.visible = false;
      deploy.drone = this.makeDrone(deploy.rotors);
      this.add(deploy, deploy.drone, x - 10, y + DROP_HEIGHT + 3, z - 4);
      if (style === 'teleport') {
        this.add(deploy, this.makeBeam(0x67e8f9), x, y + DROP_HEIGHT * 0.5, z);
        this.add(deploy, this.makeRing(0x67e8f9, 1.2), x, y + 0.08, z);
      } else if (style === 'parachute') {
        this.add(deploy, this.makeCanopy(), x, y + DROP_HEIGHT, z);
      }
    }

    this.active.push(deploy);
    this.pose(deploy, 0);
  }

  isDeploying(group: THREE.Group): boolean {
    return this.active.some((d) => d.group === group);
  }

  update(dt: number): void {
    for (let i = this.active.length - 1; i >= 0; i--) {
      const d = this.active[i];
      d.elapsed += dt;
      const t = Math.min(1, d.elapsed / d.duration);
      // A tower sold mid-delivery takes its effects with it.
      const gone = !d.group.parent;
      if (!gone) this.pose(d, t);
      if (gone || t >= 1) {
        this.finish(d);
        this.active.splice(i, 1);
      }
    }
  }

  /** Remove every in-flight effect (match restart, map switch, dispose). */
  clear(): void {
    for (const d of this.active) this.finish(d);
    this.active.length = 0;
  }

  private add(d: ActiveDeploy, obj: THREE.Object3D, x: number, y: number, z: number): void {
    obj.position.set(x, y, z);
    this.scene?.add(obj);
    d.objects.push(obj);
  }

  private pose(d: ActiveDeploy, t: number): void {
    if (d.style === 'build') {
      const e = easeOutCubic(t);
      d.group.scale.set(1, Math.max(0.02, e), 1);
      const ring = d.objects[0] as THREE.Mesh;
      ring.scale.setScalar(1 + e * 1.6);
      (ring.material as THREE.MeshBasicMaterial).opacity = 0.8 * (1 - t);
      return;
    }

    // Drone: fly in, hover over the drop point, fly out.
    const drone = d.drone!;
    const inT = Math.min(1, t / APPROACH);
    const outT = Math.max(0, (t - 0.65) / 0.35);
    drone.position.x = d.baseX - 10 * (1 - easeOutCubic(inT)) + 12 * outT * outT;
    drone.position.z = d.baseZ - 4 * (1 - easeOutCubic(inT));
    drone.position.y = d.baseY + DROP_HEIGHT + 0.9 + 3 * (1 - inT) + 4 * outT * outT;
    for (const r of d.rotors) r.rotation.y = d.elapsed * 40;

    const released = t >= APPROACH;
    const drop = Math.max(0, (t - APPROACH) / (1 - APPROACH));
    d.group.visible = released;

    if (d.style === 'teleport') {
      const e = easeOutCubic(Math.min(1, drop * 1.6));
      d.group.scale.setScalar(0.2 + 0.8 * e);
      const beam = d.objects[1] as THREE.Mesh;
      beam.visible = released;
      (beam.material as THREE.MeshBasicMaterial).opacity = 0.75 * (1 - drop);
      const ring = d.objects[2] as THREE.Mesh;
      ring.visible = released;
      ring.scale.setScalar(1 + easeOutCubic(drop) * 2);
      (ring.material as THREE.MeshBasicMaterial).opacity = 0.9 * (1 - drop);
    } else if (d.style === 'parachute') {
      // Steady descent with a little sway.
      const h = (DROP_HEIGHT - 0.5) * (1 - drop);
      d.group.position.y = d.baseY + h;
      d.group.position.x = d.baseX + Math.sin(drop * 9) * 0.35 * (1 - drop);
      const canopy = d.objects[1] as THREE.Mesh;
      canopy.visible = released;
      canopy.position.set(d.group.position.x, d.baseY + h + 3.6, d.baseZ);
      (canopy.material as THREE.MeshBasicMaterial).opacity = drop > 0.85 ? 0.9 * (1 - (drop - 0.85) / 0.15) : 0.9;
    } else {
      // Free drop: accelerate, then settle.
      const fall = Math.min(1, drop / 0.7);
      d.group.position.y = d.baseY + (DROP_HEIGHT - 0.5) * (1 - fall * fall);
    }
  }

  private finish(d: ActiveDeploy): void {
    d.group.visible = true;
    d.group.scale.set(1, 1, 1);
    d.group.position.x = d.baseX;
    d.group.position.z = d.baseZ;
    if (d.style !== 'build') d.group.position.y = d.baseY;
    for (const obj of d.objects) {
      this.scene?.remove(obj);
      obj.traverse((child) => {
        const mesh = child as THREE.Mesh;
        if (!mesh.isMesh) return;
        mesh.geometry.dispose();
        (mesh.material as THREE.Material).dispose();
      });
    }
  }

  private makeDrone(rotors: THREE.Object3D[]): THREE.Group {
    const drone = new THREE.Group();
    const part = (w: number, h: number, depth: number, color: number) =>
      new THREE.Mesh(new THREE.BoxGeometry(w, h, depth), new THREE.MeshStandardMaterial({ color, roughness: 0.6, metalness: 0.4 }));
    drone.add(part(1.3, 0.4, 0.8, 0x2f3a33));
    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) {
        const arm = part(0.9, 0.08, 0.1, 0x1c2420);
        arm.position.set(sx * 0.75, 0.05, sz * 0.55);
        arm.rotation.y = -sx * sz * 0.6;
        const rotor = part(1.0, 0.03, 0.1, 0x9ca3af);
        rotor.position.set(sx * 1.1, 0.2, sz * 0.8);
        rotors.push(rotor);
        drone.add(arm, rotor);
      }
    }
    return drone;
  }

  private makeRing(color: number, radius: number): THREE.Mesh {
    const geo = new THREE.RingGeometry(radius * 0.8, radius, 32);
    geo.rotateX(-Math.PI / 2);
    const mat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.8, depthWrite: false });
    return new THREE.Mesh(geo, mat);
  }

  private makeBeam(color: number): THREE.Mesh {
    const geo = new THREE.CylinderGeometry(0.55, 0.9, DROP_HEIGHT, 16, 1, true);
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
