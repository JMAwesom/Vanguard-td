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
  | 'rappel'
  | 'plane_drop';

const STYLE_MAP: Record<TowerType, DeployStyle> = {
  // Structures rise and assemble themselves inside staged scaffolding
  hideout: 'build',
  vanguard_assault_squad: 'build',
  scrapyard: 'build',
  harvester: 'build',
  leviathan: 'build',
  meltdown: 'vent',
  first_responders: 'build',
  // Signature unit arrivals
  assassin: 'smoke',
  gunslinger: 'horse',
  ranger: 'truck',
  engineer: 'drone_land',
  jtac: 'rappel',
  aa_gunner: 'plane_drop',
  mortar: 'plane_drop',
  recon_sniper: 'camo',
  marksman: 'camo',
  supply_truck: 'drive',
  gunboat: 'sail',
  drone_operator: 'drone_land',
  headhunter: 'flare',
  cobalt_9: 'plane_drop',
  void_miner: 'rift',
  arbalist: 'zipline',
  sonic_soldier: 'sonic',
  strike_team: 'rappel',
  vanguard_mech: 'plane_drop',
  scout: 'truck',
  droid_station: 'build',
  supply_line: 'plane_drop',
  starbreaker: 'plane_drop',
  shotgunner: 'rappel',
  helicopter_base: 'build',
  gunship_runway: 'build',
  jet_air_base: 'build',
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

interface BuilderTask {
  scene: THREE.Scene;
  actor: THREE.Group;
  armPivot: THREE.Object3D;
  scaffold: THREE.Group;
  sparks: THREE.Mesh[];
  baseX: number;
  baseY: number;
  baseZ: number;
  elapsed: number;
  duration: number;
}

type ExtractionKind = 'heli' | 'smoke' | 'smoke_bomb_vanish' | 'horse' | 'vehicle';

interface ExtractionTask {
  scene: THREE.Scene;
  group: THREE.Group;
  kind: ExtractionKind;
  actor?: THREE.Group;
  extras: THREE.Object3D[];
  baseX: number;
  baseY: number;
  baseZ: number;
  elapsed: number;
  duration: number;
  onDone: () => void;
}

export class DeploymentFx {
  private active: ActiveDeploy[] = [];
  private builders: BuilderTask[] = [];
  private extractions: ExtractionTask[] = [];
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
      rappel: 1.85,
      plane_drop: 1.95,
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
      this.add(deploy, this.makeRing(0xd6a86a, 1.25), x, y + 0.08, z);
      const scaffold = this.makeScaffold();
      this.add(deploy, scaffold, x, y, z);
      deploy.extraParts.push(scaffold);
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
      if (quality === 'high') {
        this.add(deploy, this.makeRing(0xe0f2fe, 0.95), x - 2.2, y + 0.06, z);
      }
    } else if (style === 'drone_land') {
      group.position.set(x, y + 5.8, z);
      group.visible = false;
      const drone = this.makeDrone(deploy.extraParts);
      deploy.actor = drone;
      this.add(deploy, drone, x - 9, y + 7.2, z - 2);
      this.add(deploy, this.makeRing(0x38bdf8, 1.0), x, y + 0.08, z);
      const cable = new THREE.Mesh(
        new THREE.CylinderGeometry(0.03, 0.03, 1.0, 5),
        new THREE.MeshBasicMaterial({ color: 0x334155, transparent: true, opacity: 0.9 })
      );
      this.add(deploy, cable, x, y + 5.0, z);
      deploy.extraParts.push(cable); // last element is the drop cable
    } else if (style === 'pod') {
      group.visible = false;
      const pod = this.makeDropPod();
      deploy.actor = pod;
      this.add(deploy, pod, x, y + 11, z);
      this.add(deploy, this.makeRing(0x38bdf8, 1.45), x, y + 0.09, z);
    } else if (style === 'plane_drop') {
      group.visible = false;
      group.position.set(x, y + 8.5, z);
      const plane = this.makeVtolPlane(deploy.extraParts);
      deploy.actor = plane;
      this.add(deploy, plane, x - 18, y + 9.2, z);
      const shock = this.makeRing(0x38bdf8, 1.35);
      this.add(deploy, shock, x, y + 0.1, z);
      const thrustGlow = this.makeBeam(0xf59e0b, 0.35, 0.85, 2.2);
      thrustGlow.visible = false;
      this.add(deploy, thrustGlow, x, y + 7.0, z);
      deploy.extraParts.push(thrustGlow); // last element = thruster glow cone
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
      group.visible = false;
      const heli = this.makeHelicopter(deploy.extraParts);
      deploy.actor = heli;
      this.add(deploy, heli, x - 14, y + 8.6, z + 1);
      const rope = new THREE.Mesh(
        new THREE.CylinderGeometry(0.035, 0.035, 1.0, 5),
        new THREE.MeshBasicMaterial({ color: 0x1e293b, transparent: true, opacity: 0.92 })
      );
      rope.visible = false;
      this.add(deploy, rope, x, y + 4.3, z);
      deploy.extraParts.push(rope); // last element = rappel rope
      if (quality === 'high') this.add(deploy, this.makeRing(0xfbbf24, 0.95), x, y + 0.08, z);
    }

    this.active.push(deploy);
    this.pose(deploy, 0);
  }

  isDeploying(group: THREE.Group): boolean {
    return this.active.some((d) => d.group === group);
  }

  /** Spawns a physical Builder NPC who runs to the pad, hammers/welds with sparks & scaffolding, then exits. */
  startBuilderConstruction(
    scene: THREE.Scene,
    x: number,
    y: number,
    z: number,
    duration = 1.6,
    quality: EffectsQuality = 'high'
  ): void {
    this.scene = scene;
    const maxBuilders = quality === 'low' ? 3 : 8;
    if (this.builders.length >= maxBuilders) {
      const oldest = this.builders.shift();
      if (oldest) this.finishBuilder(oldest);
    }
    const actor = new THREE.Group();
    const vestMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.65 });
    const pantsMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.85 });
    const skinMat = new THREE.MeshStandardMaterial({ color: 0xecc49c, roughness: 0.65 });
    const hatMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.35, metalness: 0.1 });
    const toolMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.35, metalness: 0.75 });

    const legs = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.56, 0.28), pantsMat);
    legs.position.y = 0.28;
    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.62, 0.32), vestMat);
    torso.position.y = 0.86;
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.38, 0.38), skinMat);
    head.position.y = 1.38;
    const hat = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.16, 0.48), hatMat);
    hat.position.set(0, 1.58, 0.02);
    const armPivot = new THREE.Group();
    armPivot.position.set(0.34, 1.06, 0.1);
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.44, 0.16), vestMat);
    arm.position.set(0, -0.18, 0.08);
    const hammer = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.34, 0.24), toolMat);
    hammer.position.set(0, -0.36, 0.24);
    armPivot.add(arm, hammer);
    actor.add(legs, torso, head, hat, armPivot);
    actor.position.set(x - 3.6, y, z + 2.4);
    scene.add(actor);

    const scaffold = this.makeScaffold();
    scaffold.position.set(x, y, z);
    scaffold.scale.y = 0.05;
    scene.add(scaffold);

    const sparkCount = quality === 'low' ? 3 : 6;
    const sparks: THREE.Mesh[] = [];
    for (let i = 0; i < sparkCount; i++) {
      const s = new THREE.Mesh(
        new THREE.BoxGeometry(0.12, 0.12, 0.12),
        new THREE.MeshBasicMaterial({ color: i % 2 === 0 ? 0xfef08a : 0xf97316, transparent: true, opacity: 0 })
      );
      s.position.set(x, y + 0.9, z);
      scene.add(s);
      sparks.push(s);
    }

    this.builders.push({
      scene,
      actor,
      armPivot,
      scaffold,
      sparks,
      baseX: x,
      baseY: y,
      baseZ: z,
      elapsed: 0,
      duration: Math.max(1.0, duration),
    });
  }

  /** Thematic sell/extraction animation; invokes onDone() when finished so caller can dispose safely. */
  startSellExtraction(
    scene: THREE.Scene,
    group: THREE.Group,
    type: TowerType,
    x: number,
    y: number,
    z: number,
    quality: EffectsQuality,
    onDone: () => void
  ): void {
    this.scene = scene;
    let kind: ExtractionKind = 'vehicle';
    if (type === 'assassin') {
      kind = 'smoke';
    } else if (type === 'headhunter') {
      kind = 'smoke_bomb_vanish';
    } else if (type === 'gunslinger') {
      kind = 'horse';
    } else if (
      type === 'vanguard_assault_squad' ||
      type === 'strike_team' ||
      type === 'jtac' ||
      type === 'recon_sniper' ||
      type === 'marksman' ||
      type === 'hideout' ||
      type === 'ranger' ||
      type === 'scout' ||
      type === 'vanguard_mech' ||
      type === 'drone_operator' ||
      type === 'first_responders' ||
      type === 'supply_line'
    ) {
      kind = 'heli';
    }

    const extras: THREE.Object3D[] = [];
    let actor: THREE.Group | undefined;
    let duration = 1.15;

    if (kind === 'heli') {
      const rotors: THREE.Object3D[] = [];
      actor = this.makeHelicopter(rotors);
      actor.position.set(x - 14, y + 8.5, z);
      scene.add(actor);
      extras.push(...rotors);
      duration = 1.65;
    } else if (kind === 'horse') {
      const legs: THREE.Object3D[] = [];
      actor = this.makeHorse(legs);
      actor.position.set(x, y, z);
      scene.add(actor);
      extras.push(...legs);
      duration = 1.35;
    } else if (kind === 'smoke') {
      const puffCount = quality === 'low' ? 4 : 8;
      for (let i = 0; i < puffCount; i++) {
        const puff = new THREE.Mesh(
          new THREE.DodecahedronGeometry(0.45 + (i % 3) * 0.14, 0),
          new THREE.MeshBasicMaterial({ color: i % 2 === 0 ? 0x64748b : 0xcbd5e1, transparent: true, opacity: 0.9 })
        );
        puff.position.set(x, y + 0.3, z);
        scene.add(puff);
        extras.push(puff);
      }
      duration = 1.05;
    } else if (kind === 'smoke_bomb_vanish') {
      // Dropped tactical smoke canister (extras[0])
      const canister = new THREE.Mesh(
        new THREE.CylinderGeometry(0.16, 0.16, 0.42, 8),
        new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.45, metalness: 0.72 })
      );
      canister.position.set(x, y + 1.2, z);
      scene.add(canister);
      extras.push(canister);
      // Expanding cyan/crimson flash ring on impact (extras[1])
      const ring = this.makeRing(0x22d3ee, 0.85);
      ring.position.set(x, y + 0.08, z);
      scene.add(ring);
      extras.push(ring);
      // Dense billowing dark charcoal smoke puffs (extras[2..])
      const puffCount = quality === 'low' ? 6 : 12;
      for (let i = 0; i < puffCount; i++) {
        const puff = new THREE.Mesh(
          new THREE.DodecahedronGeometry(0.56 + (i % 3) * 0.2, 0),
          new THREE.MeshBasicMaterial({
            color: i % 3 === 0 ? 0x0b0f17 : i % 3 === 1 ? 0x1e2430 : 0x334155,
            transparent: true,
            opacity: 0,
            depthWrite: false,
          })
        );
        puff.position.set(x, y + 0.35, z);
        scene.add(puff);
        extras.push(puff);
      }
      duration = 1.25;
    } else {
      const ring = this.makeRing(0xf59e0b, 1.3);
      ring.position.set(x, y + 0.08, z);
      scene.add(ring);
      extras.push(ring);
      duration = 0.85;
    }

    this.extractions.push({
      scene,
      group,
      kind,
      actor,
      extras,
      baseX: x,
      baseY: y,
      baseZ: z,
      elapsed: 0,
      duration,
      onDone,
    });
  }

  private finishBuilder(b: BuilderTask): void {
    b.actor.parent?.remove(b.actor);
    b.scaffold.parent?.remove(b.scaffold);
    for (const s of b.sparks) s.parent?.remove(s);
  }

  private finishExtraction(ex: ExtractionTask): void {
    if (ex.actor) ex.actor.parent?.remove(ex.actor);
    for (const p of ex.extras) p.parent?.remove(p);
    ex.onDone();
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

    // Update Physical Builder NPC construction tasks
    for (let i = this.builders.length - 1; i >= 0; i--) {
      const b = this.builders[i];
      b.elapsed += dt;
      const t = Math.min(1, b.elapsed / b.duration);
      if (t < 0.25) {
        const u = easeOutCubic(t / 0.25);
        b.actor.position.set(
          THREE.MathUtils.lerp(b.baseX - 3.6, b.baseX - 1.35, u),
          b.baseY + Math.abs(Math.sin(b.elapsed * 16)) * 0.08,
          THREE.MathUtils.lerp(b.baseZ + 2.4, b.baseZ + 0.9, u)
        );
        b.actor.lookAt(b.baseX, b.baseY, b.baseZ);
        b.scaffold.scale.y = Math.max(0.05, u);
      } else if (t < 0.78) {
        b.actor.position.set(b.baseX - 1.35, b.baseY, b.baseZ + 0.9);
        b.actor.lookAt(b.baseX, b.baseY, b.baseZ);
        b.armPivot.rotation.x = -0.8 + Math.sin(b.elapsed * 22) * 0.75;
        b.scaffold.scale.y = 1;
        b.sparks.forEach((s, idx) => {
          const p = (b.elapsed * 4 + idx * 0.23) % 1;
          s.position.set(
            b.baseX - 0.65 + Math.cos(idx * 2.1) * p * 0.85,
            b.baseY + 0.8 + (p - p * p) * 1.4,
            b.baseZ + 0.45 + Math.sin(idx * 1.7) * p * 0.85
          );
          (s.material as THREE.MeshBasicMaterial).opacity = Math.max(0, 1 - p);
        });
      } else {
        const u = (t - 0.78) / 0.22;
        b.armPivot.rotation.x = 0;
        b.actor.position.set(
          THREE.MathUtils.lerp(b.baseX - 1.35, b.baseX - 4.2, u),
          b.baseY + Math.abs(Math.sin(b.elapsed * 16)) * 0.08,
          THREE.MathUtils.lerp(b.baseZ + 0.9, b.baseZ + 2.8, u)
        );
        b.actor.lookAt(b.baseX - 5, b.baseY, b.baseZ + 3.5);
        b.scaffold.scale.y = Math.max(0.02, 1 - u);
        b.sparks.forEach((s) => ((s.material as THREE.MeshBasicMaterial).opacity = 0));
      }
      if (t >= 1) {
        this.finishBuilder(b);
        this.builders.splice(i, 1);
      }
    }

    // Update Thematic Sell / Extraction animations
    for (let i = this.extractions.length - 1; i >= 0; i--) {
      const ex = this.extractions[i];
      ex.elapsed += dt;
      const t = Math.min(1, ex.elapsed / ex.duration);
      if (ex.kind === 'heli' && ex.actor) {
        for (const r of ex.extras) r.rotation.y = ex.elapsed * 42;
        if (t < 0.35) {
          const u = easeOutCubic(t / 0.35);
          ex.actor.position.set(THREE.MathUtils.lerp(ex.baseX - 14, ex.baseX, u), ex.baseY + 7.2, ex.baseZ);
          ex.actor.rotation.z = -0.2 * (1 - u);
        } else if (t < 0.65) {
          const u = easeInOutQuad((t - 0.35) / 0.3);
          ex.actor.position.set(ex.baseX, ex.baseY + 7.2 + Math.sin(ex.elapsed * 6) * 0.12, ex.baseZ);
          ex.group.position.y = THREE.MathUtils.lerp(ex.baseY, ex.baseY + 6.0, u);
          ex.group.scale.setScalar(Math.max(0.05, 1 - u * 0.6));
        } else {
          const u = (t - 0.65) / 0.35;
          ex.actor.position.set(ex.baseX + u * u * 18, ex.baseY + 7.2 + u * 5.0, ex.baseZ - u * 4);
          ex.actor.rotation.z = -0.25 * u;
          ex.group.visible = false;
        }
      } else if (ex.kind === 'horse' && ex.actor) {
        const swing = Math.sin(ex.elapsed * 22) * 0.65;
        ex.extras.forEach((leg, idx) => (leg.rotation.x = idx % 2 === 0 ? swing : -swing));
        if (t < 0.25) {
          ex.group.visible = false;
          ex.actor.position.set(ex.baseX, ex.baseY, ex.baseZ);
        } else {
          const u = (t - 0.25) / 0.75;
          ex.actor.position.set(ex.baseX + u * 11, ex.baseY + Math.abs(Math.sin(ex.elapsed * 12)) * 0.18, ex.baseZ - u * 2.5);
          ex.actor.rotation.y = Math.PI * 0.5;
        }
      } else if (ex.kind === 'smoke') {
        if (t > 0.22) ex.group.visible = false;
        ex.extras.forEach((obj, idx) => {
          const ang = (idx / Math.max(1, ex.extras.length)) * Math.PI * 2;
          const r = 0.2 + easeOutCubic(t) * 2.2;
          obj.position.set(ex.baseX + Math.cos(ang) * r, ex.baseY + 0.35 + t * 1.9, ex.baseZ + Math.sin(ang) * r);
          obj.scale.setScalar(0.8 + t * 1.8);
          ((obj as THREE.Mesh).material as THREE.MeshBasicMaterial).opacity = Math.max(0, 0.9 * (1 - t));
        });
      } else if (ex.kind === 'smoke_bomb_vanish') {
        const canister = ex.extras[0] as THREE.Mesh | undefined;
        const ring = ex.extras[1] as THREE.Mesh | undefined;
        const popT = 0.18;
        if (canister) {
          if (t < popT) {
            const u = t / popT;
            canister.position.set(ex.baseX, THREE.MathUtils.lerp(ex.baseY + 1.25, ex.baseY + 0.14, u * u), ex.baseZ);
            canister.rotation.z = u * Math.PI * 1.5;
            canister.visible = true;
          } else {
            canister.visible = false;
          }
        }
        if (ring) {
          const ru = Math.max(0, (t - popT) / (1 - popT));
          ring.visible = t >= popT;
          ring.scale.setScalar(0.6 + easeOutCubic(ru) * 2.6);
          (ring.material as THREE.MeshBasicMaterial).opacity = Math.max(0, 0.85 * (1 - ru * 1.35));
        }
        if (t >= popT && t < 0.36) {
          const shrink = Math.max(0.05, 1 - (t - popT) / 0.18);
          ex.group.scale.set(shrink * 0.95, shrink * 1.05, shrink * 0.95);
        } else if (t >= 0.36) {
          ex.group.visible = false;
        }
        const smokeCount = Math.max(1, ex.extras.length - 2);
        for (let idx = 2; idx < ex.extras.length; idx++) {
          const puff = ex.extras[idx] as THREE.Mesh;
          const pIdx = idx - 2;
          const pMat = puff.material as THREE.MeshBasicMaterial;
          if (t < popT) {
            pMat.opacity = 0;
            continue;
          }
          const su = (t - popT) / (1 - popT);
          const ang = (pIdx / smokeCount) * Math.PI * 2 + su * 0.65;
          const spread = 0.25 + easeOutCubic(su) * (pIdx % 2 === 0 ? 1.95 : 1.15);
          const rise = (pIdx % 3 === 0 ? 2.8 : 1.9) * su + (pIdx % 2 === 0 ? 0.35 : 0.9);
          puff.position.set(ex.baseX + Math.cos(ang) * spread, ex.baseY + rise, ex.baseZ + Math.sin(ang) * spread);
          puff.scale.setScalar(0.9 + easeOutCubic(su) * 2.25);
          const fadeIn = Math.min(1, su / 0.16);
          const fadeOut = su > 0.45 ? Math.max(0, 1 - (su - 0.45) / 0.55) : 1;
          pMat.opacity = 0.92 * fadeIn * fadeOut;
        }
      } else {
        const s = Math.max(0.01, 1 - easeInOutQuad(t));
        ex.group.scale.setScalar(s);
        ex.group.position.x = ex.baseX + t * 2.5;
        const r = ex.extras[0] as THREE.Mesh | undefined;
        if (r) {
          r.scale.setScalar(1 + t * 1.4);
          (r.material as THREE.MeshBasicMaterial).opacity = Math.max(0, 0.8 * (1 - t));
        }
      }
      if (t >= 1) {
        this.finishExtraction(ex);
        this.extractions.splice(i, 1);
      }
    }
  }

  clear(): void {
    for (const d of this.active) this.finish(d);
    this.active.length = 0;
    for (const b of this.builders) this.finishBuilder(b);
    this.builders.length = 0;
    for (const ex of this.extractions) this.finishExtraction(ex);
    this.extractions.length = 0;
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
        // Staged Construction: foundation ring -> scaffolding rises -> building finishes -> scaffold clears
        const buildT = Math.max(0.02, easeOutCubic(Math.min(1, t * 1.15)));
        d.group.scale.set(1, buildT, 1);
        const ring = d.objects[0] as THREE.Mesh;
        ring.scale.setScalar(1 + e * 1.65);
        (ring.material as THREE.MeshBasicMaterial).opacity = 0.85 * (1 - t);
        const scaffold = d.extraParts[0];
        if (scaffold) {
          scaffold.scale.y = t < 0.25 ? easeOutCubic(t / 0.25) : t > 0.78 ? Math.max(0.02, 1 - (t - 0.78) / 0.22) : 1;
          scaffold.visible = t < 0.98;
          scaffold.traverse((c) => {
            const m = (c as THREE.Mesh).material as THREE.MeshStandardMaterial | undefined;
            if (m && 'opacity' in m && m.transparent) {
              m.opacity = t > 0.72 ? Math.max(0, 1 - (t - 0.72) / 0.28) : 0.95;
            }
          });
        }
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
        // 0..0.44 gallop in with rider, 0.44..0.58 smooth dismount, 0.58..1.0 trot off & fade out
        const legSwing = Math.sin(d.elapsed * (t < 0.44 ? 22 : 17)) * 0.65;
        const rider = horse.userData.rider as THREE.Object3D | undefined;
        for (let i = 0; i < d.extraParts.length; i++) {
          d.extraParts[i].rotation.x = i % 2 === 0 ? legSwing : -legSwing;
        }
        if (t < 0.44) {
          const u = t / 0.44;
          horse.position.x = THREE.MathUtils.lerp(d.baseX - 9, d.baseX, easeOutCubic(u));
          horse.position.y = d.baseY + Math.abs(Math.sin(d.elapsed * 10)) * 0.2;
          horse.position.z = d.baseZ + 1.05 * (1 - u);
          horse.rotation.y = Math.PI * 0.5;
          if (rider) rider.visible = true;
          d.group.visible = false;
        } else {
          const u = (t - 0.44) / 0.56;
          if (rider) rider.visible = false;
          d.group.visible = true;
          const hop = u < 0.25 ? Math.sin((u / 0.25) * Math.PI) * 0.88 : 0;
          d.group.position.y = d.baseY + hop;
          horse.position.x = d.baseX + Math.pow(Math.max(0, u - 0.1), 1.45) * 14;
          horse.position.y = d.baseY + Math.abs(Math.sin(d.elapsed * 11)) * 0.18;
          horse.rotation.y = Math.PI * 0.5;
          // Smoothly fade horse out as it trots off
          const fade = t > 0.72 ? Math.max(0, 1 - (t - 0.72) / 0.28) : 1;
          horse.traverse((child) => {
            const m = (child as THREE.Mesh).material as THREE.MeshStandardMaterial | undefined;
            if (m && 'opacity' in m && m.transparent) m.opacity = fade;
          });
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
        d.group.position.y = d.baseY + Math.sin(t * 7) * 0.14 * (1 - t);
        d.group.rotation.x = Math.cos(t * 8) * 0.05 * (1 - t);
        const r = d.objects[0] as THREE.Mesh;
        r.scale.setScalar(1 + e * 1.85);
        (r.material as THREE.MeshBasicMaterial).opacity = 0.78 * (1 - t);
        if (d.objects[1]) {
          const wake = d.objects[1] as THREE.Mesh;
          wake.position.x = d.group.position.x - 2.0;
          wake.scale.setScalar(0.8 + e * 1.65);
          (wake.material as THREE.MeshBasicMaterial).opacity = 0.58 * (1 - t);
        }
        break;
      }
      case 'drone_land': {
        const drone = d.actor!;
        const cable = d.extraParts[d.extraParts.length - 1] as THREE.Mesh;
        for (let i = 0; i < d.extraParts.length - 1; i++) {
          d.extraParts[i].rotation.y = d.elapsed * 42;
        }
        if (t < 0.32) {
          // Fly in horizontally
          const u = easeOutCubic(t / 0.32);
          drone.position.set(
            THREE.MathUtils.lerp(d.baseX - 9, d.baseX, u),
            d.baseY + 6.4,
            THREE.MathUtils.lerp(d.baseZ - 2, d.baseZ, u)
          );
          drone.rotation.z = -0.18 * (1 - u);
          d.group.visible = false;
          cable.visible = false;
        } else if (t < 0.7) {
          // Hover & lower tower down on cable
          const u = easeInOutQuad((t - 0.32) / 0.38);
          drone.position.set(d.baseX, d.baseY + 6.2 - Math.sin(u * Math.PI) * 0.4, d.baseZ);
          drone.rotation.z = 0;
          const towerY = THREE.MathUtils.lerp(d.baseY + 5.2, d.baseY, u);
          d.group.position.y = towerY;
          d.group.visible = true;
          const cableLen = Math.max(0.2, drone.position.y - towerY);
          cable.visible = true;
          cable.scale.set(1, cableLen, 1);
          cable.position.set(d.baseX, towerY + cableLen * 0.5, d.baseZ);
        } else {
          // Release & ascend off-screen
          const u = (t - 0.7) / 0.3;
          cable.visible = false;
          d.group.position.y = d.baseY;
          d.group.visible = true;
          drone.position.set(
            d.baseX + u * u * 10,
            d.baseY + 6.2 + u * u * 6.5,
            d.baseZ + u * 2
          );
          drone.rotation.z = -0.22 * u;
        }
        const r = d.objects[1] as THREE.Mesh;
        const ringT = t < 0.62 ? 0 : (t - 0.62) / 0.38;
        r.scale.setScalar(0.85 + easeOutCubic(ringT) * 1.9);
        (r.material as THREE.MeshBasicMaterial).opacity = t < 0.62 ? 0.35 : 0.85 * (1 - ringT);
        break;
      }
      case 'plane_drop': {
        const plane = d.actor!;
        const glow = d.extraParts[d.extraParts.length - 1] as THREE.Mesh;
        // Fly overhead straight across the drop zone
        const planeX = THREE.MathUtils.lerp(d.baseX - 18, d.baseX + 22, t);
        plane.position.set(planeX, d.baseY + 9.2 + Math.sin(t * Math.PI) * 0.5, d.baseZ);
        plane.rotation.z = Math.sin(t * Math.PI * 2) * 0.08;
        for (let i = 0; i < d.extraParts.length - 1; i++) {
          d.extraParts[i].rotation.y = d.elapsed * 32;
        }
        if (t < 0.34) {
          d.group.visible = false;
          glow.visible = false;
        } else if (t < 0.78) {
          // Powered air-drop with thruster glow beneath the mech/heavy tower
          const u = (t - 0.34) / 0.44;
          const dropEase = u < 0.65 ? (u / 0.65) * (u / 0.65) * 0.8 : 0.8 + easeOutCubic((u - 0.65) / 0.35) * 0.2;
          const dropY = THREE.MathUtils.lerp(d.baseY + 8.6, d.baseY, dropEase);
          d.group.visible = true;
          d.group.position.set(d.baseX, dropY, d.baseZ);
          glow.visible = true;
          glow.position.set(d.baseX, dropY - 0.6, d.baseZ);
          (glow.material as THREE.MeshBasicMaterial).opacity = 0.85 * (0.65 + 0.35 * Math.sin(d.elapsed * 40));
        } else {
          // Touchdown shockwave ring!
          d.group.visible = true;
          d.group.position.set(d.baseX, d.baseY, d.baseZ);
          glow.visible = false;
        }
        const shock = d.objects[1] as THREE.Mesh;
        if (t < 0.75) {
          shock.scale.setScalar(0.55 + t * 0.5);
          (shock.material as THREE.MeshBasicMaterial).opacity = 0.3;
        } else {
          const u = (t - 0.75) / 0.25;
          shock.scale.setScalar(0.9 + easeOutCubic(u) * 3.1);
          (shock.material as THREE.MeshBasicMaterial).opacity = Math.max(0, 0.95 * (1 - u));
        }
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
        const heli = d.actor!;
        const rope = d.extraParts[d.extraParts.length - 1] as THREE.Mesh;
        for (let i = 0; i < d.extraParts.length - 1; i++) {
          d.extraParts[i].rotation.y = d.elapsed * 38;
        }
        if (t < 0.34) {
          // Helicopter flies in overhead
          const u = easeOutCubic(t / 0.34);
          heli.position.set(
            THREE.MathUtils.lerp(d.baseX - 14, d.baseX, u),
            d.baseY + 8.6,
            THREE.MathUtils.lerp(d.baseZ + 1, d.baseZ, u)
          );
          heli.rotation.z = -0.2 * (1 - u);
          d.group.visible = false;
          rope.visible = false;
        } else if (t < 0.76) {
          // Hover & lower tower down on rope
          const u = easeOutCubic((t - 0.34) / 0.42);
          heli.position.set(d.baseX, d.baseY + 8.4 + Math.sin(d.elapsed * 5) * 0.14, d.baseZ);
          heli.rotation.z = 0;
          const towerY = THREE.MathUtils.lerp(d.baseY + 7.2, d.baseY, u);
          d.group.visible = true;
          d.group.position.y = towerY;
          const len = Math.max(0.25, heli.position.y - 0.6 - towerY);
          rope.visible = true;
          rope.scale.set(1, len, 1);
          rope.position.set(d.baseX, towerY + len * 0.5, d.baseZ);
        } else {
          // Drop rope and bank away
          const u = (t - 0.76) / 0.24;
          d.group.visible = true;
          d.group.position.y = d.baseY;
          rope.visible = false;
          heli.position.set(d.baseX + u * u * 16, d.baseY + 8.4 + u * 3.5, d.baseZ - u * 4);
          heli.rotation.z = -0.26 * u;
        }
        if (d.objects[2]) {
          const r = d.objects[2] as THREE.Mesh;
          const ringT = t < 0.68 ? 0 : (t - 0.68) / 0.32;
          r.scale.setScalar(0.9 + easeOutCubic(ringT) * 1.8);
          (r.material as THREE.MeshBasicMaterial).opacity = t < 0.68 ? 0.3 : 0.85 * (1 - ringT);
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

  /** Original blocky cavalry horse with mounted Gunslinger silhouette (fades out after dismount). */
  private makeHorse(legs: THREE.Object3D[]): THREE.Group {
    const g = new THREE.Group();
    const coat = new THREE.MeshStandardMaterial({ color: 0x6b4226, roughness: 0.88, transparent: true, opacity: 1 });
    const dark = new THREE.MeshStandardMaterial({ color: 0x2b1b12, roughness: 0.92, transparent: true, opacity: 1 });
    const saddle = new THREE.MeshStandardMaterial({ color: 0x854d0e, roughness: 0.72, transparent: true, opacity: 1 });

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

    // Mounted Gunslinger rider silhouette (hidden once she dismounts onto the placement spot)
    const rider = new THREE.Group();
    const riderCoat = new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.8, transparent: true, opacity: 1 });
    const riderHat = new THREE.MeshStandardMaterial({ color: 0x292524, roughness: 0.85, transparent: true, opacity: 1 });
    const rTorso = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.72, 0.36), riderCoat);
    rTorso.position.set(0, 1.86, 0.02);
    const rHead = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.42, 0.42), new THREE.MeshStandardMaterial({ color: 0xecc49c, roughness: 0.65, transparent: true, opacity: 1 }));
    rHead.position.set(0, 2.42, 0.04);
    const rBrim = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.08, 0.82), riderHat);
    rBrim.position.set(0, 2.66, 0.04);
    const rCrown = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.24, 0.44), riderHat);
    rCrown.position.set(0, 2.8, 0.04);
    rider.add(rTorso, rHead, rBrim, rCrown);
    g.add(rider);
    g.userData.rider = rider;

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

  /** Twin-ducted delivery drone with glowing thruster beacons and landing claws. */
  private makeDrone(rotors: THREE.Object3D[]): THREE.Group {
    const drone = new THREE.Group();
    const hullMat = new THREE.MeshStandardMaterial({ color: 0x2f3a33, roughness: 0.45, metalness: 0.55 });
    const trimMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.5, metalness: 0.65 });
    const beaconMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
    const hull = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.42, 0.95), hullMat);
    const belly = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.14, 0.72), trimMat);
    belly.position.y = -0.24;
    const beacon = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.1, 0.12), beaconMat);
    beacon.position.set(0, 0.05, 0.48);
    drone.add(hull, belly, beacon);
    // Landing claws beneath belly
    for (const sx of [-0.42, 0.42]) {
      const claw = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.36, 0.12), trimMat);
      claw.position.set(sx, -0.44, 0);
      drone.add(claw);
    }
    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) {
        const arm = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.08, 0.12), trimMat);
        arm.position.set(sx * 0.75, 0.05, sz * 0.55);
        arm.rotation.y = -sx * sz * 0.6;
        const shroud = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.05, 6, 12), trimMat);
        shroud.rotation.x = Math.PI / 2;
        shroud.position.set(sx * 1.1, 0.16, sz * 0.8);
        const rotor = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.03, 0.1), new THREE.MeshStandardMaterial({ color: 0x9ca3af, roughness: 0.4, metalness: 0.6 }));
        rotor.position.set(sx * 1.1, 0.2, sz * 0.8);
        rotors.push(rotor);
        drone.add(arm, shroud, rotor);
      }
    }
    return drone;
  }

  /** Blocky 3D Transport Helicopter for HelicopterRope rappels. */
  private makeHelicopter(rotors: THREE.Object3D[]): THREE.Group {
    const g = new THREE.Group();
    const olive = new THREE.MeshStandardMaterial({ color: 0x45533a, roughness: 0.72, metalness: 0.25 });
    const dark = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.52, metalness: 0.55 });
    const glass = new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.15, metalness: 0.6, transparent: true, opacity: 0.78 });

    const body = new THREE.Mesh(new THREE.BoxGeometry(4.2, 1.35, 1.65), olive);
    const nose = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.9, 1.35), glass);
    nose.position.set(2.35, 0.06, 0);
    const boom = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.5, 0.48), olive);
    boom.position.set(-3.6, 0.2, 0);
    const fin = new THREE.Mesh(new THREE.BoxGeometry(0.75, 1.25, 0.2), olive);
    fin.position.set(-5.1, 0.68, 0);
    // Landing skids
    for (const sz of [-0.72, 0.72]) {
      const skid = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.14, 0.16), dark);
      skid.position.set(0.2, -0.95, sz);
      g.add(skid);
    }
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 0.55, 6), dark);
    mast.position.set(0.1, 0.92, 0);
    const mainRotor = new THREE.Group();
    mainRotor.position.set(0.1, 1.2, 0);
    const b1 = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.06, 0.28), dark);
    const b2 = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.06, 6.8), dark);
    mainRotor.add(b1, b2);
    rotors.push(mainRotor);

    g.add(body, nose, boom, fin, mast, mainRotor);
    return g;
  }

  /** Blocky 3D VTOL Transport Plane for Heavy / Mech PlaneDrop arrivals. */
  private makeVtolPlane(thrusters: THREE.Object3D[]): THREE.Group {
    const g = new THREE.Group();
    const hull = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.48, metalness: 0.58 });
    const wingMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.54, metalness: 0.45 });
    const glass = new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.14, metalness: 0.65 });
    const glow = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });

    const fuselage = new THREE.Mesh(new THREE.BoxGeometry(6.4, 1.4, 1.9), hull);
    const cockpit = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.72, 1.55), glass);
    cockpit.position.set(3.2, 0.2, 0);
    const wing = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.24, 9.2), wingMat);
    wing.position.set(0.2, 0.42, 0);
    const tail = new THREE.Mesh(new THREE.BoxGeometry(1.3, 1.6, 0.24), wingMat);
    tail.position.set(-2.7, 1.15, 0);
    const hStab = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.18, 4.0), wingMat);
    hStab.position.set(-2.7, 1.75, 0);
    g.add(fuselage, cockpit, wing, tail, hStab);

    // Twin VTOL tilting nacelles with glowing downward jets
    for (const sz of [-4.2, 4.2]) {
      const pod = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.95, 1.1), hull);
      pod.position.set(0.2, 0.25, sz);
      const fan = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.46, 0.16, 8), glow);
      fan.position.set(0.2, -0.26, sz);
      thrusters.push(fan);
      g.add(pod, fan);
    }
    return g;
  }

  /** Staged construction scaffolding frame for Barracks / Structures. */
  private makeScaffold(): THREE.Group {
    const g = new THREE.Group();
    const steel = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.55, metalness: 0.6, transparent: true, opacity: 0.95 });
    const hazard = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.5, metalness: 0.2, transparent: true, opacity: 0.95 });
    for (const sx of [-1.45, 1.45]) {
      for (const sz of [-1.45, 1.45]) {
        const pole = new THREE.Mesh(new THREE.BoxGeometry(0.12, 2.7, 0.12), steel);
        pole.position.set(sx, 1.35, sz);
        g.add(pole);
      }
    }
    for (const hy of [0.85, 2.05]) {
      const b1 = new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.1, 0.1), hazard);
      b1.position.set(0, hy, 1.45);
      const b2 = new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.1, 0.1), hazard);
      b2.position.set(0, hy, -1.45);
      const b3 = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, 3.0), hazard);
      b3.position.set(1.45, hy, 0);
      const b4 = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, 3.0), hazard);
      b4.position.set(-1.45, hy, 0);
      g.add(b1, b2, b3, b4);
    }
    return g;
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
