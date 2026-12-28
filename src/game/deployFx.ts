import * as THREE from 'three';
import type { EffectsQuality } from './combatAnim';
import type { TowerType } from './types';

/**
 * Visual-only signature placement arrival effects (~1.2–2.0s each).
 * Never delays firing; safely handles selling, pausing, restarting, and disposal.
 * Supports Low / High effects quality.
 */

export type DeployStyle =
  | 'build'
  | 'smoke'
  | 'horse'
  | 'truck'
  | 'parachute'
  | 'camo'
  | 'drive'
  | 'sail'
  | 'drone_land'
  | 'pod'
  | 'flare'
  | 'rift'
  | 'zipline'
  | 'vent'
  | 'case_drop'
  | 'sonic'
  | 'rappel';

const STYLE_MAP: Record<TowerType, DeployStyle> = {
  // Structures rise and assemble themselves
  barracks: 'build',
  pmc_base: 'build',
  scrapyard: 'build',
  harvester: 'build',
  leviathan: 'build',
  meltdown: 'vent',
  contractor: 'case_drop',
  first_responders: 'build',
  // Signature unit arrivals
  assassin: 'smoke',
  gunslinger: 'horse',
  ranger: 'truck',
  engineer: 'truck',
  jtac: 'parachute',
  aa_gunner: 'parachute',
  mortar: 'parachute',
  recon_sniper: 'camo',
  marksman: 'camo',
  supply_truck: 'drive',
  gunboat: 'sail',
  drone_operator: 'drone_land',
  headhunter: 'flare',
  cobalt_9: 'pod',
  void_miner: 'rift',
  arbalist: 'zipline',
  sonic_soldier: 'sonic',
  strike_team: 'rappel',
};

export function getDeployStyle(type: TowerType): DeployStyle {
  return STYLE_MAP[type] ?? 'build';
}

interface ActiveDeploy {
  style: DeployStyle;
  group: THREE.Group;
  baseX: number;
  baseY: number;
  baseZ: number;
  elapsed: number;
  duration: number;
  quality: EffectsQuality;
  objects: THREE.Object3D[];
  actor?: THREE.Group;
  extraParts: THREE.Object3D[];
  phaseOffset: number;
}

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

function easeInOutQuad(t: number): number {
  return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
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
    z: number,
    quality: EffectsQuality = 'high'
  ): void {
    const style = getDeployStyle(type);
    this.scene = scene;

    // Limit concurrent arrival rigs on Low quality
    const maxActive = quality === 'low' ? 6 : 16;
    if (this.active.length >= maxActive) {
      const oldest = this.active.shift();
      if (oldest) this.finish(oldest);
    }

    const durationMap: Record<DeployStyle, number> = {
      build: 1.4,
      smoke: 1.35,
      horse: 2.0,
      truck: 1.95,
      parachute: 1.9,
      camo: 1.3,
      drive: 1.4,
      sail: 1.5,
      drone_land: 1.75,
      pod: 1.45,
      flare: 1.35,
      rift: 1.4,
      zipline: 1.3,
      vent: 1.5,
      case_drop: 1.35,
      sonic: 1.3,
      rappel: 1.5,
    };

    const deploy: ActiveDeploy = {
      style,
      group,
      baseX: x,
      baseY: y,
      baseZ: z,
      elapsed: 0,
      duration: durationMap[style],
      quality,
      objects: [],
      extraParts: [],
      phaseOffset: Math.random() * 6.28,
    };

    if (style === 'build') {
      group.scale.set(1, 0.02, 1);
      this.add(deploy, this.makeRing(0xd6a86a, 1.05), x, y + 0.08, z);
    } else if (style === 'smoke') {
      group.scale.set(1, 0.35, 1);
      const puffCount = quality === 'low' ? 3 : 6;
      for (let i = 0; i < puffCount; i++) {
        const puff = new THREE.Mesh(
          new THREE.DodecahedronGeometry(0.65 + (i % 2) * 0.25, 0),
          new THREE.MeshBasicMaterial({ color: i % 2 === 0 ? 0x1e1b4b : 0x312e81, transparent: true, opacity: 0.82, depthWrite: false })
        );
        const ang = (i / puffCount) * Math.PI * 2;
        this.add(deploy, puff, x + Math.cos(ang) * 0.6, y + 0.8, z + Math.sin(ang) * 0.6);
        deploy.extraParts.push(puff);
      }
    } else if (style === 'horse') {
      group.visible = false;
      const horse = this.makeHorse(deploy.extraParts);
      deploy.actor = horse;
      this.add(deploy, horse, x - 9, y, z + 2);
      if (quality === 'high') this.add(deploy, this.makeRing(0xd9a066, 0.9), x, y + 0.07, z);
    } else if (style === 'truck') {
      group.visible = false;
      const truck = this.makeTruck(deploy.extraParts);
      deploy.actor = truck;
      this.add(deploy, truck, x - 11, y, z - 1.4);
      if (quality === 'high') this.add(deploy, this.makeRing(0xa8a29e, 1.0), x, y + 0.07, z);
    } else if (style === 'parachute') {
      group.position.y = y + 7.5;
      const canopy = this.makeCanopy(type === 'jtac' ? 0xc2410c : 0x6b7c47);
      this.add(deploy, canopy, x, y + 10.6, z);
      deploy.extraParts.push(canopy);
      if (quality === 'high') {
        const crate = new THREE.Mesh(
          new THREE.BoxGeometry(0.65, 0.45, 0.5),
          new THREE.MeshStandardMaterial({ color: 0x4b5563, roughness: 0.75 })
        );
        this.add(deploy, crate, x + 0.75, y + 8.0, z + 0.3);
        deploy.extraParts.push(crate);
      }
    } else if (style === 'camo') {
      group.position.y = y - 1.3;
      const bushCount = quality === 'low' ? 2 : 4;
      for (let i = 0; i < bushCount; i++) {
        const ang = (i / bushCount) * Math.PI * 2 + 0.4;
        const tuft = new THREE.Mesh(
          new THREE.IcosahedronGeometry(0.55, 0),
          new THREE.MeshStandardMaterial({ color: i % 2 === 0 ? 0x3f6212 : 0x4d7c0f, roughness: 0.95 })
        );
        this.add(deploy, tuft, x + Math.cos(ang) * 0.72, y + 0.35, z + Math.sin(ang) * 0.72);
        deploy.extraParts.push(tuft);
      }
    } else if (style === 'drive') {
      group.position.set(x - 10, y, z);
      this.add(deploy, this.makeRing(0xa8a29e, 1.15), x, y + 0.08, z);
    } else if (style === 'sail') {
      group.position.set(x - 8, y - 0.15, z);
      this.add(deploy, this.makeRing(0xbae6fd, 1.35), x, y + 0.08, z);
    } else if (style === 'drone_land') {
      group.visible = false;
      const drone = this.makeDrone(deploy.extraParts);
      deploy.actor = drone;
      this.add(deploy, drone, x, y + 6.5, z);
      this.add(deploy, this.makeRing(0x38bdf8, 1.0), x, y + 0.08, z);
    } else if (style === 'pod') {
      group.visible = false;
      const pod = this.makeDropPod();
      deploy.actor = pod;
      this.add(deploy, pod, x, y + 11, z);
      this.add(deploy, this.makeRing(0x38bdf8, 1.45), x, y + 0.09, z);
    } else if (style === 'flare') {
      group.scale.set(1, 0.25, 1);
      this.add(deploy, this.makeBeam(0xf43f5e, 0.38, 0.68, 7.5), x, y + 3.75, z);
      this.add(deploy, this.makeRing(0xfb7185, 1.0), x, y + 0.08, z);
    } else if (style === 'rift') {
      group.position.y = y - 1.7;
      this.add(deploy, this.makeRing(0xd946ef, 1.25), x, y + 0.09, z);
      if (quality === 'high') this.add(deploy, this.makeBeam(0xa855f7, 0.5, 0.9, 5.5), x, y + 2.75, z);
    } else if (style === 'zipline') {
      group.position.set(x + 4.5, y + 4.2, z - 2.5);
      this.add(deploy, this.makeRing(0x94a3b8, 0.85), x, y + 0.08, z);
    } else if (style === 'vent') {
      group.scale.set(1, 0.08, 1);
      this.add(deploy, this.makeRing(0xf97316, 1.35), x, y + 0.09, z);
      if (quality === 'high') this.add(deploy, this.makeBeam(0xfb923c, 0.75, 1.1, 4.5), x, y + 2.25, z);
    } else if (style === 'case_drop') {
      group.scale.set(1, 0.1, 1);
      this.add(deploy, this.makeRing(0x38bdf8, 1.15), x, y + 0.08, z);
    } else if (style === 'sonic') {
      group.scale.set(0.3, 0.3, 0.3);
      const count = quality === 'low' ? 1 : 3;
      for (let i = 0; i < count; i++) {
        this.add(deploy, this.makeRing(0x22d3ee, 0.85 + i * 0.35), x, y + 0.1 + i * 0.2, z);
      }
    } else if (style === 'rappel') {
      group.position.y = y + 7.2;
      const rope = new THREE.Mesh(
        new THREE.CylinderGeometry(0.035, 0.035, 8.5, 5),
        new THREE.MeshBasicMaterial({ color: 0x334155, transparent: true, opacity: 0.9 })
      );
      this.add(deploy, rope, x, y + 4.25, z);
      deploy.extraParts.push(rope);
      if (quality === 'high') this.add(deploy, this.makeRing(0xfbbf24, 0.95), x, y + 0.08, z);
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
      const gone = !d.group.parent;
      if (!gone) this.pose(d, t);
      if (gone || t >= 1) {
        this.finish(d);
        this.active.splice(i, 1);
      }
    }
  }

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
    const e = easeOutCubic(t);

    switch (d.style) {
      case 'build': {
        d.group.scale.set(1, Math.max(0.02, e), 1);
        const ring = d.objects[0] as THREE.Mesh;
        ring.scale.setScalar(1 + e * 1.65);
        (ring.material as THREE.MeshBasicMaterial).opacity = 0.8 * (1 - t);
        break;
      }
      case 'smoke': {
        d.group.scale.set(1, Math.max(0.2, easeOutCubic(Math.min(1, t * 1.35))), 1);
        d.extraParts.forEach((p, idx) => {
          const ang = (idx / Math.max(1, d.extraParts.length)) * Math.PI * 2 + t * 0.8;
          const rad = 0.55 + e * 1.45;
          p.position.set(d.baseX + Math.cos(ang) * rad, d.baseY + 0.75 + e * 1.35, d.baseZ + Math.sin(ang) * rad);
          p.scale.setScalar(0.8 + e * 0.85);
          ((p as THREE.Mesh).material as THREE.MeshBasicMaterial).opacity = Math.max(0, 0.82 * (1 - t));
        });
        break;
      }
      case 'horse': {
        const horse = d.actor!;
        // 0..0.44 gallop in, 0.44..0.58 dismount, 0.58..1.0 gallop off
        const legSwing = Math.sin(d.elapsed * 20) * 0.65;
        for (let i = 0; i < d.extraParts.length; i++) {
          d.extraParts[i].rotation.x = i % 2 === 0 ? legSwing : -legSwing;
        }
        if (t < 0.44) {
          const u = t / 0.44;
          horse.position.x = THREE.MathUtils.lerp(d.baseX - 9, d.baseX, easeOutCubic(u));
          horse.position.y = d.baseY + Math.abs(Math.sin(d.elapsed * 10)) * 0.2;
          horse.position.z = d.baseZ + 1.05 * (1 - u);
          horse.rotation.y = Math.PI * 0.5;
          d.group.visible = false;
        } else {
          const u = (t - 0.44) / 0.56;
          d.group.visible = true;
          const hop = u < 0.25 ? Math.sin((u / 0.25) * Math.PI) * 0.85 : 0;
          d.group.position.y = d.baseY + hop;
          horse.position.x = d.baseX + Math.pow(Math.max(0, u - 0.1), 1.45) * 14;
          horse.position.y = d.baseY + Math.abs(Math.sin(d.elapsed * 12)) * 0.22;
          horse.rotation.y = Math.PI * 0.5;
        }
        if (d.objects[1]) {
          const r = d.objects[1] as THREE.Mesh;
          r.scale.setScalar(1 + e * 1.4);
          (r.material as THREE.MeshBasicMaterial).opacity = Math.max(0, 0.65 * (1 - t));
        }
        break;
      }
      case 'truck': {
        const truck = d.actor!;
        const spin = d.elapsed * 18;
        for (const w of d.extraParts) w.rotation.x = spin;
        if (t < 0.42) {
          const u = easeOutCubic(t / 0.42);
          truck.position.x = THREE.MathUtils.lerp(d.baseX - 11, d.baseX, u);
          truck.position.z = d.baseZ - 1.4;
          d.group.visible = false;
        } else {
          const u = (t - 0.42) / 0.58;
          d.group.visible = true;
          const hop = u < 0.26 ? Math.sin((u / 0.26) * Math.PI) * 0.9 : 0;
          d.group.position.y = d.baseY + hop;
          truck.position.x = d.baseX + Math.pow(Math.max(0, u - 0.12), 1.5) * 16;
          truck.position.z = d.baseZ - 1.4;
        }
        if (d.objects[1]) {
          const r = d.objects[1] as THREE.Mesh;
          r.scale.setScalar(1 + e * 1.5);
          (r.material as THREE.MeshBasicMaterial).opacity = Math.max(0, 0.65 * (1 - t));
        }
        break;
      }
      case 'parachute': {
        const h = 7.5 * (1 - easeInOutQuad(t));
        d.group.position.y = d.baseY + h;
        d.group.position.x = d.baseX + Math.sin(t * 9.5 + d.phaseOffset) * 0.35 * (1 - t);
        const canopy = d.extraParts[0] as THREE.Mesh;
        canopy.position.set(d.group.position.x, d.baseY + h + 3.2, d.baseZ);
        canopy.rotation.z = Math.cos(t * 9.5 + d.phaseOffset) * 0.14 * (1 - t);
        (canopy.material as THREE.MeshBasicMaterial).opacity = t > 0.8 ? 0.9 * (1 - (t - 0.8) / 0.2) : 0.9;
        if (d.extraParts[1]) {
          d.extraParts[1].position.set(d.group.position.x + 0.78, d.baseY + h + 0.4, d.baseZ + 0.3);
        }
        break;
      }
      case 'camo': {
        d.group.position.y = THREE.MathUtils.lerp(d.baseY - 1.3, d.baseY, e);
        for (const tuft of d.extraParts) {
          tuft.position.y = d.baseY + 0.35 * (1 - e);
          tuft.scale.setScalar(Math.max(0.01, 1 - t * 0.95));
        }
        break;
      }
      case 'drive': {
        d.group.position.x = THREE.MathUtils.lerp(d.baseX - 10, d.baseX, e);
        d.group.rotation.x = t > 0.7 ? Math.sin(((t - 0.7) / 0.3) * Math.PI) * 0.06 : 0;
        const r = d.objects[0] as THREE.Mesh;
        r.scale.setScalar(1 + e * 1.4);
        (r.material as THREE.MeshBasicMaterial).opacity = 0.7 * (1 - t);
        break;
      }
      case 'sail': {
        d.group.position.x = THREE.MathUtils.lerp(d.baseX - 8, d.baseX, e);
        d.group.position.y = d.baseY + Math.sin(t * 7) * 0.12 * (1 - t);
        const r = d.objects[0] as THREE.Mesh;
        r.scale.setScalar(1 + e * 1.75);
        (r.material as THREE.MeshBasicMaterial).opacity = 0.78 * (1 - t);
        break;
      }
      case 'drone_land': {
        const drone = d.actor!;
        for (const rotor of d.extraParts) rotor.rotation.y = d.elapsed * 38;
        if (t < 0.5) {
          const u = easeOutCubic(t / 0.5);
          drone.position.y = THREE.MathUtils.lerp(d.baseY + 6.5, d.baseY + 0.45, u);
          d.group.visible = false;
        } else {
          const u = (t - 0.5) / 0.5;
          d.group.visible = true;
          d.group.scale.set(1, Math.max(0.15, easeOutCubic(Math.min(1, u * 1.6))), 1);
          drone.position.y = d.baseY + 0.45 + Math.pow(u, 1.8) * 7.5;
        }
        const r = d.objects[1] as THREE.Mesh;
        r.scale.setScalar(1 + e * 1.35);
        (r.material as THREE.MeshBasicMaterial).opacity = 0.75 * (1 - t);
        break;
      }
      case 'pod': {
        const pod = d.actor!;
        if (t < 0.42) {
          const u = t / 0.42;
          pod.position.y = THREE.MathUtils.lerp(d.baseY + 11, d.baseY + 0.1, u * u);
          d.group.visible = false;
        } else {
          const u = (t - 0.42) / 0.58;
          d.group.visible = true;
          d.group.scale.set(1, Math.max(0.2, easeOutCubic(Math.min(1, u * 1.9))), 1);
          pod.scale.setScalar(Math.max(0.01, 1 - u * 0.98));
        }
        const r = d.objects[1] as THREE.Mesh;
        r.scale.setScalar(0.8 + e * 2.2);
        (r.material as THREE.MeshBasicMaterial).opacity = Math.max(0, 0.9 * (1 - t));
        break;
      }
      case 'flare': {
        d.group.scale.set(1, Math.max(0.2, e), 1);
        const beam = d.objects[0] as THREE.Mesh;
        (beam.material as THREE.MeshBasicMaterial).opacity = Math.max(0, 0.8 * (1 - t));
        const r = d.objects[1] as THREE.Mesh;
        r.scale.setScalar(1 + e * 1.7);
        (r.material as THREE.MeshBasicMaterial).opacity = 0.85 * (1 - t);
        break;
      }
      case 'rift': {
        d.group.position.y = THREE.MathUtils.lerp(d.baseY - 1.7, d.baseY, e);
        const r = d.objects[0] as THREE.Mesh;
        r.scale.setScalar(0.7 + e * 1.8);
        (r.material as THREE.MeshBasicMaterial).opacity = 0.9 * (1 - t);
        if (d.objects[1]) {
          ((d.objects[1] as THREE.Mesh).material as THREE.MeshBasicMaterial).opacity = 0.68 * (1 - t);
        }
        break;
      }
      case 'zipline': {
        d.group.position.set(
          THREE.MathUtils.lerp(d.baseX + 4.5, d.baseX, e),
          THREE.MathUtils.lerp(d.baseY + 4.2, d.baseY, e),
          THREE.MathUtils.lerp(d.baseZ - 2.5, d.baseZ, e)
        );
        const r = d.objects[0] as THREE.Mesh;
        r.scale.setScalar(1 + e * 1.3);
        (r.material as THREE.MeshBasicMaterial).opacity = 0.72 * (1 - t);
        break;
      }
      case 'vent': {
        d.group.scale.set(1, Math.max(0.06, e), 1);
        const r = d.objects[0] as THREE.Mesh;
        r.scale.setScalar(1 + e * 1.9);
        (r.material as THREE.MeshBasicMaterial).opacity = 0.85 * (1 - t);
        if (d.objects[1]) {
          ((d.objects[1] as THREE.Mesh).material as THREE.MeshBasicMaterial).opacity = 0.7 * (1 - t);
        }
        break;
      }
      case 'case_drop': {
        d.group.scale.set(1, Math.max(0.1, e), 1);
        const r = d.objects[0] as THREE.Mesh;
        r.scale.setScalar(0.9 + e * 1.45);
        (r.material as THREE.MeshBasicMaterial).opacity = 0.8 * (1 - t);
        break;
      }
      case 'sonic': {
        const s = Math.max(0.25, e);
        d.group.scale.setScalar(s);
        d.objects.forEach((obj, idx) => {
          const m = obj as THREE.Mesh;
          m.scale.setScalar(0.6 + e * (1.5 + idx * 0.45));
          (m.material as THREE.MeshBasicMaterial).opacity = Math.max(0, (0.9 - idx * 0.15) * (1 - t));
        });
        break;
      }
      case 'rappel': {
        d.group.position.y = d.baseY + 7.2 * (1 - easeOutCubic(Math.min(1, t * 1.25)));
        const rope = d.extraParts[0] as THREE.Mesh;
        (rope.material as THREE.MeshBasicMaterial).opacity = Math.max(0, 0.9 * (1 - t));
        if (d.objects[1]) {
          const r = d.objects[1] as THREE.Mesh;
          r.scale.setScalar(1 + e * 1.5);
          (r.material as THREE.MeshBasicMaterial).opacity = 0.8 * (1 - t);
        }
        break;
      }
    }
  }

  private finish(d: ActiveDeploy): void {
    d.group.visible = true;
    d.group.scale.set(1, 1, 1);
    d.group.position.set(d.baseX, d.baseY, d.baseZ);
    d.group.rotation.x = 0;
    for (const obj of d.objects) {
      this.scene?.remove(obj);
      obj.traverse((child) => {
        const mesh = child as THREE.Mesh;
        if (!mesh.isMesh) return;
        mesh.geometry.dispose();
        if (Array.isArray(mesh.material)) mesh.material.forEach((m) => m.dispose());
        else (mesh.material as THREE.Material).dispose();
      });
    }
  }

  /** Original blocky cavalry horse for Gunslinger's arrival. */
  private makeHorse(legs: THREE.Object3D[]): THREE.Group {
    const g = new THREE.Group();
    const coat = new THREE.MeshStandardMaterial({ color: 0x6b4226, roughness: 0.88 });
    const dark = new THREE.MeshStandardMaterial({ color: 0x2b1b12, roughness: 0.92 });
    const saddle = new THREE.MeshStandardMaterial({ color: 0x854d0e, roughness: 0.72 });

    const body = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.72, 1.85), coat);
    body.position.set(0, 1.05, 0);
    g.add(body);
    const neck = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.78, 0.56), coat);
    neck.position.set(0, 1.52, 0.86);
    neck.rotation.x = -0.35;
    g.add(neck);
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.36, 0.76), coat);
    head.position.set(0, 1.82, 1.24);
    head.rotation.x = 0.2;
    g.add(head);
    const mane = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.65, 0.2), dark);
    mane.position.set(0, 1.62, 0.68);
    g.add(mane);
    const tail = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.68, 0.18), dark);
    tail.position.set(0, 0.96, -1.0);
    tail.rotation.x = 0.32;
    g.add(tail);
    const pad = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.14, 0.74), saddle);
    pad.position.set(0, 1.44, 0.05);
    g.add(pad);

    for (const [lx, lz] of [[-0.24, 0.62], [0.24, 0.62], [-0.24, -0.62], [0.24, -0.62]]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.78, 0.2), dark);
      leg.position.set(lx, 0.39, lz);
      g.add(leg);
      legs.push(leg);
    }
    return g;
  }

  /** Original blocky military transport truck for Ranger / Engineer arrivals. */
  private makeTruck(wheels: THREE.Object3D[]): THREE.Group {
    const g = new THREE.Group();
    const olive = new THREE.MeshStandardMaterial({ color: 0x4d5d3d, roughness: 0.78, metalness: 0.18 });
    const dark = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.65, metalness: 0.4 });
    const canvas = new THREE.MeshStandardMaterial({ color: 0x6b7254, roughness: 0.9 });

    const chassis = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.45, 3.1), dark);
    chassis.position.set(0, 0.48, 0);
    g.add(chassis);
    const cab = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.85, 1.05), olive);
    cab.position.set(0, 1.12, 0.95);
    g.add(cab);
    const bed = new THREE.Mesh(new THREE.BoxGeometry(1.46, 0.95, 1.8), canvas);
    bed.position.set(0, 1.15, -0.58);
    g.add(bed);
    const wheelGeo = new THREE.CylinderGeometry(0.32, 0.32, 0.24, 8);
    wheelGeo.rotateZ(Math.PI / 2);
    for (const [wx, wz] of [[-0.78, 0.92], [0.78, 0.92], [-0.78, -0.82], [0.78, -0.82]]) {
      const w = new THREE.Mesh(wheelGeo, dark);
      w.position.set(wx, 0.32, wz);
      g.add(w);
      wheels.push(w);
    }
    g.rotation.y = Math.PI * 0.5;
    return g;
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

  private makeDropPod(): THREE.Group {
    const g = new THREE.Group();
    const hull = new THREE.Mesh(
      new THREE.CylinderGeometry(0.65, 0.95, 2.2, 6),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.42, metalness: 0.68 })
    );
    hull.position.y = 1.1;
    const band = new THREE.Mesh(
      new THREE.CylinderGeometry(0.88, 0.92, 0.22, 6),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
    );
    band.position.y = 0.65;
    g.add(hull, band);
    return g;
  }

  private makeRing(color: number, radius: number): THREE.Mesh {
    const geo = new THREE.RingGeometry(radius * 0.78, radius, 28);
    geo.rotateX(-Math.PI / 2);
    const mat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.8, depthWrite: false, side: THREE.DoubleSide });
    return new THREE.Mesh(geo, mat);
  }

  private makeBeam(color: number, rTop: number, rBot: number, height: number): THREE.Mesh {
    const geo = new THREE.CylinderGeometry(rTop, rBot, height, 14, 1, true);
    const mat = new THREE.MeshBasicMaterial({
      color,
      transparent: true,
      opacity: 0.75,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    return new THREE.Mesh(geo, mat);
  }

  private makeCanopy(color: number): THREE.Mesh {
    const geo = new THREE.SphereGeometry(1.65, 14, 7, 0, Math.PI * 2, 0, Math.PI / 2);
    const mat = new THREE.MeshBasicMaterial({
      color,
      transparent: true,
      opacity: 0.9,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    return new THREE.Mesh(geo, mat);
  }
}
