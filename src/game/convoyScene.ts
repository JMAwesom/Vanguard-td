import * as THREE from 'three';
import type { DifficultyId } from './types';

interface ConvoyBiome {
  skyColor: number;
  fogColor: number;
  groundColor: number;
  roadColor: number;
  stripeColor: number;
  propColor: number;
  propAltColor: number;
  sunColor: number;
  isDesert: boolean;
}

const CONVOY_BIOMES: Record<DifficultyId | 'sandbox', ConvoyBiome> = {
  easy: {
    skyColor: 0x8fb8d6,
    fogColor: 0xaec8d9,
    groundColor: 0x4f6840,
    roadColor: 0x3b3e40,
    stripeColor: 0xdcb949,
    propColor: 0x2f4d28,
    propAltColor: 0x5c5b55,
    sunColor: 0xfff1cc,
    isDesert: false,
  },
  intermediate: {
    skyColor: 0xc99c6e,
    fogColor: 0xc49c74,
    groundColor: 0x9b7952,
    roadColor: 0x4a433d,
    stripeColor: 0xe3b859,
    propColor: 0x73593f,
    propAltColor: 0x5e4933,
    sunColor: 0xffddb0,
    isDesert: true,
  },
  elite: {
    skyColor: 0x7a8a9c,
    fogColor: 0x8b98a6,
    groundColor: 0x6c7378,
    roadColor: 0x33373b,
    stripeColor: 0xd9e0e6,
    propColor: 0x3b4852,
    propAltColor: 0x8d99a3,
    sunColor: 0xdbe8f5,
    isDesert: false,
  },
  expert: {
    skyColor: 0x52342b,
    fogColor: 0x5f3a2c,
    groundColor: 0x3e2d29,
    roadColor: 0x2b2829,
    stripeColor: 0xf59e0b,
    propColor: 0x281e1d,
    propAltColor: 0x6e3222,
    sunColor: 0xff8c52,
    isDesert: true,
  },
  sandbox: {
    skyColor: 0x7ca2ba,
    fogColor: 0x97b3c4,
    groundColor: 0x8c826b,
    roadColor: 0x3a3e42,
    stripeColor: 0x48d1e8,
    propColor: 0x5e594d,
    propAltColor: 0x434a4d,
    sunColor: 0xffffff,
    isDesert: true,
  },
};

export interface HumveeConvoyCallbacks {
  onSlapImpact: () => void;
  onSlapEnd: () => void;
}

/**
 * Isolated 3D Humvee Convoy Deployment scene.
 * Renders an armored passenger cabin view with a driving escort convoy,
 * spring-damper suspension shaking, holographic dashboard globe, and an
 * impatient driver head-slap easter egg.
 */
export class HumveeConvoyScene {
  private container: HTMLElement;
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private callbacks: HumveeConvoyCallbacks;

  private frameId = 0;
  private disposed = false;
  private lastMs = performance.now();
  private elapsed = 0;

  // Dynamic biome refs
  private skyMat!: THREE.Color;
  private fog!: THREE.FogExp2;
  private groundMat!: THREE.MeshStandardMaterial;
  private roadMat!: THREE.MeshStandardMaterial;
  private stripeMat!: THREE.MeshBasicMaterial;
  private propMat!: THREE.MeshStandardMaterial;
  private propAltMat!: THREE.MeshStandardMaterial;
  private sunLight!: THREE.DirectionalLight;

  // Scrolling scenery
  private roadStripes: THREE.Mesh[] = [];
  private roadsideProps: THREE.Object3D[] = [];
  private dustPuffs: Array<{ mesh: THREE.Mesh; life: number; maxLife: number; vx: number; vy: number }> = [];
  private dustSpawnTimer = 0;

  // Escort convoy vehicles
  private leadTruck = new THREE.Group();
  private leadWheels: THREE.Mesh[] = [];

  // Humvee interior cabin rig (moves with suspension shake)
  private cabinGroup = new THREE.Group();
  private steeringWheel = new THREE.Group();
  private dashGlobe = new THREE.Group();
  private dashGlowLight!: THREE.PointLight;
  private dashSphereMat!: THREE.MeshBasicMaterial;
  private dashCoreMat!: THREE.MeshBasicMaterial;
  private ewJammed = false;
  private rainStreaks: THREE.Mesh[] = [];
  private nightmareMode = false;

  // Arrival braking sequence state
  private arriving = false;
  private arrivalElapsed = 0;
  private convoySpeed = 34;

  // Animated 3D driver rig
  private driverHead = new THREE.Group();
  private driverRightArm = new THREE.Group();
  private slapElapsed = -1;
  private slapImpactFired = false;

  // Spring-damper suspension physics
  private suspY = 0;
  private suspVel = 0;
  private roll = 0;
  private rollVel = 0;
  private pitch = 0;
  private pitchVel = 0;
  private nextBumpTimer = 0.55;
  private slapJolt = 0;

  // Camera base inside passenger seat looking slightly left-forward over dash
  private readonly baseCamPos = new THREE.Vector3(0.56, 1.38, 0.48);
  private readonly baseLook = new THREE.Vector3(0.08, 1.16, -6.5);

  constructor(
    container: HTMLElement,
    biomeKey: DifficultyId | 'sandbox',
    callbacks: HumveeConvoyCallbacks
  ) {
    this.container = container;
    this.callbacks = callbacks;

    this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(Math.max(1, container.clientWidth), Math.max(1, container.clientHeight));
    this.renderer.shadowMap.enabled = false;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.05;
    container.appendChild(this.renderer.domElement);

    const biome = CONVOY_BIOMES[biomeKey] ?? CONVOY_BIOMES.easy;
    this.scene = new THREE.Scene();
    this.skyMat = new THREE.Color(biome.skyColor);
    this.scene.background = this.skyMat;
    this.fog = new THREE.FogExp2(biome.fogColor, 0.0155);
    this.scene.fog = this.fog;

    this.camera = new THREE.PerspectiveCamera(
      62,
      Math.max(1, container.clientWidth) / Math.max(1, container.clientHeight),
      0.08,
      200
    );
    this.camera.position.copy(this.baseCamPos);
    this.camera.lookAt(this.baseLook);

    this.buildLights(biome);
    this.buildExteriorRoad(biome);
    this.buildEscortTruck();
    this.buildHumveeCabin();

    window.addEventListener('resize', this.handleResize);
    this.lastMs = performance.now();
    this.tick();
  }

  public setBiome(biomeKey: DifficultyId | 'sandbox') {
    const b = CONVOY_BIOMES[biomeKey] ?? CONVOY_BIOMES.easy;
    this.skyMat.setHex(b.skyColor);
    this.fog.color.setHex(b.fogColor);
    this.groundMat.color.setHex(b.groundColor);
    this.roadMat.color.setHex(b.roadColor);
    this.stripeMat.color.setHex(b.stripeColor);
    this.propMat.color.setHex(b.propColor);
    this.propAltMat.color.setHex(b.propAltColor);
    this.sunLight.color.setHex(b.sunColor);
  }

  /** Trigger the impatient driver head-slap easter egg animation. */
  public triggerDriverSlap() {
    if (this.arriving) return;
    this.slapElapsed = 0;
    this.slapImpactFired = false;
  }

  /** Trigger smooth convoy braking + nose-dive settle when arriving at AO. */
  public triggerArrival() {
    if (this.arriving) return;
    this.arriving = true;
    this.arrivalElapsed = 0;
    this.slapElapsed = -1;
    // Slight forward brake pitch impulse
    this.pitchVel -= 0.72;
  }

  /** Switch dashboard holographic globe between GPS-online cyan and EW-jammed amber/red. */
  public setRainEnabled(enabled: boolean) {
    for (const streak of this.rainStreaks) streak.visible = enabled;
  }

  public setNightmareMode(enabled: boolean) {
    this.nightmareMode = enabled;
  }

  public setEwJammed(jammed: boolean) {
    this.ewJammed = jammed;
    const hex = jammed ? 0xef4444 : 0x48d1e8;
    if (this.dashGlowLight) {
      this.dashGlowLight.color.setHex(jammed ? 0xd97706 : 0x48d1e8);
      this.dashGlowLight.intensity = jammed ? 0.65 : 1.35;
    }
    if (this.dashSphereMat) {
      this.dashSphereMat.color.setHex(hex);
      this.dashSphereMat.opacity = jammed ? 0.34 : 0.78;
    }
    if (this.dashCoreMat) {
      this.dashCoreMat.color.setHex(hex);
      this.dashCoreMat.opacity = jammed ? 0.14 : 0.35;
    }
  }

  private buildLights(biome: ConvoyBiome) {
    const hemi = new THREE.HemisphereLight(0xdceeff, 0x3b352c, 0.9);
    this.scene.add(hemi);

    this.sunLight = new THREE.DirectionalLight(biome.sunColor, 1.85);
    this.sunLight.position.set(16, 22, -18);
    this.scene.add(this.sunLight);

    // Soft interior cyan glow cast by the dash holographic globe
    this.dashGlowLight = new THREE.PointLight(0x48d1e8, 1.35, 3.6);
    this.dashGlowLight.position.set(0.0, 1.05, -0.45);
    this.cabinGroup.add(this.dashGlowLight);

    // Subtle cabin rim fill so driver silhouette reads clearly
    const cabinFill = new THREE.PointLight(0xffdca8, 0.55, 3.0);
    cabinFill.position.set(-0.2, 1.55, 0.35);
    this.cabinGroup.add(cabinFill);
  }

  private buildExteriorRoad(biome: ConvoyBiome) {
    this.groundMat = new THREE.MeshStandardMaterial({ color: biome.groundColor, roughness: 0.95 });
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(240, 260), this.groundMat);
    ground.rotation.x = -Math.PI / 2;
    ground.position.set(0, -0.02, -80);
    this.scene.add(ground);

    this.roadMat = new THREE.MeshStandardMaterial({ color: biome.roadColor, roughness: 0.88 });
    const road = new THREE.Mesh(new THREE.PlaneGeometry(11.5, 260), this.roadMat);
    road.rotation.x = -Math.PI / 2;
    road.position.set(-0.5, 0, -80);
    this.scene.add(road);

    // Center dashed lane markings
    this.stripeMat = new THREE.MeshBasicMaterial({ color: biome.stripeColor });
    const stripeGeo = new THREE.PlaneGeometry(0.24, 3.2);
    stripeGeo.rotateX(-Math.PI / 2);
    for (let i = 0; i < 16; i++) {
      const m = new THREE.Mesh(stripeGeo, this.stripeMat);
      m.position.set(-0.5, 0.02, 8 - i * 8.5);
      this.scene.add(m);
      this.roadStripes.push(m);
    }

    // Scrolling roadside trees/rocks/poles
    this.propMat = new THREE.MeshStandardMaterial({ color: biome.propColor, roughness: 0.9 });
    this.propAltMat = new THREE.MeshStandardMaterial({ color: biome.propAltColor, roughness: 0.85 });
    const coneGeo = new THREE.ConeGeometry(1.5, 4.8, 6);
    const trunkGeo = new THREE.CylinderGeometry(0.26, 0.36, 1.8, 6);
    const rockGeo = new THREE.DodecahedronGeometry(1.35, 0);
    const poleGeo = new THREE.BoxGeometry(0.22, 6.2, 0.22);

    for (let i = 0; i < 34; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const g = new THREE.Group();
      if (i % 5 === 0) {
        const pole = new THREE.Mesh(poleGeo, this.propAltMat);
        pole.position.y = 3.1;
        g.add(pole);
      } else if (i % 3 === 0) {
        const rock = new THREE.Mesh(rockGeo, this.propAltMat);
        rock.scale.set(1.1 + (i % 3) * 0.35, 0.65 + (i % 2) * 0.45, 1.0);
        rock.position.y = 0.6;
        g.add(rock);
      } else {
        const trunk = new THREE.Mesh(trunkGeo, this.propAltMat);
        trunk.position.y = 0.9;
        const crown = new THREE.Mesh(coneGeo, this.propMat);
        crown.position.y = 3.6;
        crown.scale.setScalar(0.85 + (i % 4) * 0.14);
        g.add(trunk, crown);
      }
      g.position.set(side * (9.2 + (i % 5) * 4.4), 0, 12 - i * 4.6);
      this.scene.add(g);
      this.roadsideProps.push(g);
    }

    // Slanted rain streak pool for Storm Surge convoy mode.
    const rainGeo = new THREE.PlaneGeometry(0.012, 0.42);
    for (let i = 0; i < 180; i++) {
      const streakMat = new THREE.MeshBasicMaterial({ color: 0xcfeeff, transparent: true, opacity: 0.34, depthWrite: false });
      const streak = new THREE.Mesh(rainGeo, streakMat);
      streak.position.set((Math.random() - 0.5) * 18, 2 + Math.random() * 8, 8 - Math.random() * 28);
      streak.rotation.z = -0.32;
      streak.visible = false;
      this.scene.add(streak);
      this.rainStreaks.push(streak);
    }

    // Recycled road dust puff pool
    const puffGeo = new THREE.SphereGeometry(0.6, 6, 5);
    for (let i = 0; i < 18; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color: 0xd6c7aa,
        transparent: true,
        opacity: 0,
        depthWrite: false,
      });
      const mesh = new THREE.Mesh(puffGeo, mat);
      mesh.visible = false;
      this.scene.add(mesh);
      this.dustPuffs.push({ mesh, life: 0, maxLife: 0.75, vx: 0, vy: 0 });
    }
  }

  private buildEscortTruck() {
    const olive = new THREE.MeshStandardMaterial({ color: 0x4b533b, roughness: 0.78, metalness: 0.18 });
    const dark = new THREE.MeshStandardMaterial({ color: 0x1e2220, roughness: 0.85, metalness: 0.25 });
    const tarp = new THREE.MeshStandardMaterial({ color: 0x625a46, roughness: 0.92 });
    const tail = new THREE.MeshBasicMaterial({ color: 0xff3b30 });

    const chassis = new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.55, 5.4), dark);
    chassis.position.y = 0.95;
    const cab = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.35, 1.9), olive);
    cab.position.set(0, 1.75, -1.55);
    const bed = new THREE.Mesh(new THREE.BoxGeometry(2.35, 1.55, 3.25), tarp);
    bed.position.set(0, 1.95, 1.0);
    const tailL = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.16, 0.08), tail);
    tailL.position.set(-0.88, 1.0, 2.72);
    const tailR = tailL.clone();
    tailR.position.x = 0.88;
    this.leadTruck.add(chassis, cab, bed, tailL, tailR);

    const wheelGeo = new THREE.CylinderGeometry(0.55, 0.55, 0.42, 10);
    wheelGeo.rotateZ(Math.PI / 2);
    for (const wz of [-1.75, 1.05, 2.15]) {
      for (const wx of [-1.15, 1.15]) {
        const w = new THREE.Mesh(wheelGeo, dark);
        w.position.set(wx, 0.55, wz);
        this.leadTruck.add(w);
        this.leadWheels.push(w);
      }
    }
    this.leadTruck.position.set(-0.6, 0, -21);
    this.scene.add(this.leadTruck);
  }

  private buildHumveeCabin() {
    const hull = new THREE.MeshStandardMaterial({ color: 0x3b4232, roughness: 0.72, metalness: 0.28 });
    const trim = new THREE.MeshStandardMaterial({ color: 0x1c201b, roughness: 0.82, metalness: 0.35 });
    const hoodMat = new THREE.MeshStandardMaterial({ color: 0x4f5940, roughness: 0.65, metalness: 0.22 });
    const glassFrame = new THREE.MeshStandardMaterial({ color: 0x262b24, roughness: 0.55, metalness: 0.5 });

    // Armored hood visible ahead of windshield
    const hood = new THREE.Mesh(new THREE.BoxGeometry(2.38, 0.26, 2.15), hoodMat);
    hood.position.set(0, 0.88, -2.05);
    const grilleLouver = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.08, 0.6), trim);
    grilleLouver.position.set(0, 1.02, -2.0);
    const snorkel = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.0, 8), trim);
    snorkel.position.set(1.14, 1.48, -1.0);
    this.cabinGroup.add(hood, grilleLouver, snorkel);

    // Dashboard & center console
    const dash = new THREE.Mesh(new THREE.BoxGeometry(2.36, 0.48, 0.72), trim);
    dash.position.set(0, 0.9, -0.78);
    const centerConsole = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.42, 1.55), hull);
    centerConsole.position.set(0, 0.72, -0.05);
    this.cabinGroup.add(dash, centerConsole);

    // Armored split windshield frame (A-pillars + center divider + roof header)
    const pillarL = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.12, 0.16), glassFrame);
    pillarL.position.set(-1.14, 1.52, -0.82);
    pillarL.rotation.x = 0.24;
    const pillarR = pillarL.clone();
    pillarR.position.x = 1.14;
    const centerBar = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.08, 0.12), glassFrame);
    centerBar.position.set(0, 1.52, -0.84);
    centerBar.rotation.x = 0.24;
    const header = new THREE.Mesh(new THREE.BoxGeometry(2.44, 0.16, 0.3), glassFrame);
    header.position.set(0, 2.02, -0.7);
    const roof = new THREE.Mesh(new THREE.BoxGeometry(2.44, 0.12, 1.85), trim);
    roof.position.set(0, 2.05, 0.18);
    this.cabinGroup.add(pillarL, pillarR, centerBar, header, roof);

    // Armored side door frames
    const doorL = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.96, 1.9), hull);
    doorL.position.set(-1.18, 0.78, 0.15);
    const doorR = doorL.clone();
    doorR.position.x = 1.18;
    this.cabinGroup.add(doorL, doorR);

    // Passenger grab handle on dash
    const grabBar = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.42, 6), trim);
    grabBar.rotation.z = Math.PI / 2;
    grabBar.position.set(0.72, 1.05, -0.42);
    this.cabinGroup.add(grabBar);

    // Dashboard-mounted holographic 3D Tactical Globe
    const globeStand = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, 0.08, 12), trim);
    globeStand.position.set(0.06, 1.17, -0.58);
    this.cabinGroup.add(globeStand);

    this.dashGlobe.position.set(0.06, 1.38, -0.58);
    this.dashSphereMat = new THREE.MeshBasicMaterial({
      color: 0x48d1e8,
      wireframe: true,
      transparent: true,
      opacity: 0.78,
    });
    const sphere = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), this.dashSphereMat);
    const ringMat = new THREE.MeshBasicMaterial({ color: 0xf0ad42, side: THREE.DoubleSide });
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.2, 0.215, 24), ringMat);
    ring.rotation.x = Math.PI / 2.6;
    this.dashCoreMat = new THREE.MeshBasicMaterial({ color: 0x48d1e8, transparent: true, opacity: 0.35 });
    const core = new THREE.Mesh(new THREE.SphereGeometry(0.065, 8, 6), this.dashCoreMat);
    this.dashGlobe.add(sphere, ring, core);
    this.cabinGroup.add(this.dashGlobe);

    // Steering wheel
    this.steeringWheel.position.set(-0.62, 1.05, -0.44);
    this.steeringWheel.rotation.x = 0.42;
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.024, 6, 16), trim);
    const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.035, 0.02), trim);
    this.steeringWheel.add(rim, spoke);
    this.cabinGroup.add(this.steeringWheel);

    // 3D Armored Driver (seated left side)
    const skinMat = new THREE.MeshStandardMaterial({ color: 0xd9ae87, roughness: 0.7 });
    const helmetMat = new THREE.MeshStandardMaterial({ color: 0x3b4430, roughness: 0.65, metalness: 0.2 });
    const vestMat = new THREE.MeshStandardMaterial({ color: 0x4c543c, roughness: 0.85 });
    const visorMat = new THREE.MeshStandardMaterial({ color: 0x161c22, roughness: 0.2, metalness: 0.75 });

    const driverGroup = new THREE.Group();
    driverGroup.position.set(-0.62, 0.78, 0.14);

    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.64, 0.32), vestMat);
    torso.position.y = 0.26;
    driverGroup.add(torso);

    // Driver head pivot (rotates toward passenger during slap gag)
    this.driverHead.position.set(0, 0.7, 0.02);
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.28, 0.28), skinMat);
    const helmet = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.18, 0.34), helmetMat);
    helmet.position.set(0, 0.1, 0);
    const visor = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.09, 0.06), visorMat);
    visor.position.set(0, 0.02, -0.14);
    this.driverHead.add(head, helmet, visor);
    driverGroup.add(this.driverHead);

    // Left arm resting on steering wheel
    const leftArm = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 0.56), vestMat);
    leftArm.position.set(-0.26, 0.36, -0.26);
    leftArm.rotation.x = 0.2;
    driverGroup.add(leftArm);

    // Right arm pivot (swings toward passenger during slap gag!)
    this.driverRightArm.position.set(0.26, 0.42, -0.02);
    const upperArm = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 0.58), vestMat);
    upperArm.position.set(0, 0, -0.28);
    const hand = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.12, 0.16), skinMat);
    hand.position.set(0, 0, -0.58);
    this.driverRightArm.add(upperArm, hand);
    this.driverRightArm.rotation.set(-0.18, 0.12, 0);
    driverGroup.add(this.driverRightArm);

    this.cabinGroup.add(driverGroup);
    this.scene.add(this.cabinGroup);
  }

  private spawnDustPuff(x: number, y: number, z: number) {
    for (let i = 0; i < this.dustPuffs.length; i++) {
      const p = this.dustPuffs[i];
      if (p.life > 0) continue;
      p.life = p.maxLife;
      p.vx = (Math.random() - 0.5) * 2.8;
      p.vy = 0.8 + Math.random() * 1.4;
      p.mesh.position.set(x, y, z);
      p.mesh.scale.setScalar(0.55);
      p.mesh.visible = true;
      (p.mesh.material as THREE.MeshBasicMaterial).opacity = 0.36;
      return;
    }
  }

  private handleResize = () => {
    if (this.disposed) return;
    const w = Math.max(1, this.container.clientWidth);
    const h = Math.max(1, this.container.clientHeight);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  };

  private tick = () => {
    if (this.disposed) return;
    this.frameId = requestAnimationFrame(this.tick);
    const now = performance.now();
    const dt = Math.min(0.05, Math.max(0.001, (now - this.lastMs) / 1000));
    this.lastMs = now;
    this.elapsed += dt;

    if (this.arriving) {
      this.arrivalElapsed += dt;
      this.convoySpeed = THREE.MathUtils.damp(this.convoySpeed, 0, 2.9, dt);
    } else {
      this.convoySpeed = 34;
    }
    const speed = this.convoySpeed;
    const speedFactor = speed / 34;

    // 1. Scroll road lane markings
    for (let i = 0; i < this.roadStripes.length; i++) {
      const s = this.roadStripes[i];
      s.position.z += speed * dt;
      if (s.position.z > 12) s.position.z -= 16 * 8.5;
    }

    // Rain streaks in Storm Surge convoy mode.
    for (const streak of this.rainStreaks) {
      if (!streak.visible) continue;
      streak.position.y -= dt * 14;
      streak.position.z += dt * 7;
      if (streak.position.y < 0) {
        streak.position.y = 8 + Math.random() * 3;
        streak.position.z = 8 - Math.random() * 28;
      }
    }

    // 2. Scroll roadside props
    for (let i = 0; i < this.roadsideProps.length; i++) {
      const p = this.roadsideProps[i];
      p.position.z += speed * dt;
      if (p.position.z > 14) p.position.z -= 34 * 4.6;
    }

    // 3. Lead escort truck suspension & wheel spin
    this.leadTruck.position.y = (Math.sin(this.elapsed * 9.5) * 0.065 + Math.sin(this.elapsed * 21.0) * 0.025) * speedFactor;
    this.leadTruck.rotation.z = Math.sin(this.elapsed * 4.8) * 0.022 * speedFactor;
    this.leadTruck.position.x = -0.6 + Math.sin(this.elapsed * 1.1) * 0.18 * speedFactor;
    if (this.nightmareMode) {
      this.leadTruck.rotation.z += Math.sin(this.elapsed * 13) * dt * 0.035;
      this.cabinGroup.rotation.z += Math.sin(this.elapsed * 17) * dt * 0.018;
    }
    for (let i = 0; i < this.leadWheels.length; i++) {
      this.leadWheels[i].rotation.x -= dt * 16 * speedFactor;
    }

    // 4. Dust plumes kicked up behind lead truck
    if (speedFactor > 0.08) {
      this.dustSpawnTimer -= dt;
      if (this.dustSpawnTimer <= 0) {
        this.dustSpawnTimer = 0.075 / Math.max(0.2, speedFactor);
        const side = Math.random() < 0.5 ? -1.15 : 1.15;
        this.spawnDustPuff(this.leadTruck.position.x + side, 0.35, this.leadTruck.position.z + 2.4);
      }
    }
    for (let i = 0; i < this.dustPuffs.length; i++) {
      const p = this.dustPuffs[i];
      if (p.life <= 0) continue;
      p.life -= dt;
      if (p.life <= 0) {
        p.mesh.visible = false;
        continue;
      }
      const prog = 1 - p.life / p.maxLife;
      p.mesh.position.z += speed * 0.58 * dt;
      p.mesh.position.x += p.vx * dt;
      p.mesh.position.y += p.vy * dt;
      p.mesh.scale.setScalar(0.55 + prog * 2.4);
      (p.mesh.material as THREE.MeshBasicMaterial).opacity = (1 - prog) * 0.32;
    }

    // 5. Spring-damper suspension shaking + diesel chassis vibration
    if (!this.arriving) {
      this.nextBumpTimer -= dt;
      if (this.nextBumpTimer <= 0) {
        this.nextBumpTimer = 0.38 + Math.random() * 0.72;
        const bump = 0.45 + Math.random() * 0.65;
        this.suspVel += (Math.random() < 0.65 ? 1 : -1) * bump;
        this.rollVel += (Math.random() - 0.5) * bump * 1.15;
        this.pitchVel += (Math.random() - 0.5) * bump * 0.45;
      }
    }

    const kY = 54, dY = 7.2;
    this.suspVel += (-kY * this.suspY - dY * this.suspVel) * dt;
    this.suspY += this.suspVel * dt;

    const kR = 38, dR = 6.2;
    this.rollVel += (-kR * this.roll - dR * this.rollVel) * dt;
    this.roll += this.rollVel * dt;

    const kP = 42, dP = 6.8;
    this.pitchVel += (-kP * this.pitch - dP * this.pitchVel) * dt;
    this.pitch += this.pitchVel * dt;

    const vib = Math.sin(this.elapsed * 49) * (0.0018 + 0.0028 * speedFactor);
    this.cabinGroup.position.set(0, this.suspY * 0.085 + vib, 0);
    this.cabinGroup.rotation.set(this.pitch * 0.04, 0, this.roll * 0.06);

    // Steering micro-corrections
    const steerAngle = (Math.sin(this.elapsed * 2.3) * 0.1 + Math.sin(this.elapsed * 5.7) * 0.035) * speedFactor;
    this.steeringWheel.rotation.z = steerAngle;

    // Dashboard holographic globe steady rotation (flickers when EW jammed)
    this.dashGlobe.rotation.y += dt * (this.ewJammed ? 0.25 : 0.75);
    if (this.ewJammed && this.dashSphereMat) {
      this.dashSphereMat.opacity = 0.18 + Math.abs(Math.sin(this.elapsed * 11)) * 0.26;
    }

    // 6. Impatient Driver "Out of Fuel" Head-Slap Animation
    if (this.slapElapsed >= 0) {
      this.slapElapsed += dt;
      const st = this.slapElapsed;
      if (st < 0.28) {
        const p = st / 0.28;
        const ease = 1 - Math.pow(1 - p, 3);
        this.driverHead.rotation.y = -1.12 * ease;
        this.driverHead.rotation.x = 0.08 * ease;
        // Raise arm up & cock back off steering wheel
        this.driverRightArm.rotation.set(-0.55 * ease, -0.55 * ease, 0.35 * ease);
      } else if (st < 0.44) {
        const p = (st - 0.28) / 0.16;
        // Whip arm right across toward passenger camera!
        this.driverHead.rotation.y = -1.18;
        this.driverRightArm.rotation.set(-0.35 + p * 0.55, -0.55 - p * 1.15, 0.35 - p * 0.3);
        if (!this.slapImpactFired && st >= 0.36) {
          this.slapImpactFired = true;
          this.slapJolt = 1.0;
          this.callbacks.onSlapImpact();
        }
      } else if (st < 0.92) {
        // Hold glaring stare & slight hand wag
        const wag = Math.sin((st - 0.44) * 18) * 0.1;
        this.driverHead.rotation.y = -1.15;
        this.driverRightArm.rotation.set(0.18, -1.52 + wag, 0.05);
      } else if (st < 1.38) {
        const p = (st - 0.92) / 0.46;
        const inv = 1 - p;
        this.driverHead.rotation.y = -1.15 * inv;
        this.driverHead.rotation.x = 0.08 * inv;
        this.driverRightArm.rotation.set(-0.18 * p + 0.18 * inv, 0.12 * p - 1.52 * inv, 0.05 * inv);
      } else {
        this.driverHead.rotation.set(0, 0, 0);
        this.driverRightArm.rotation.set(-0.18, 0.12, 0);
        this.slapElapsed = -1;
        this.callbacks.onSlapEnd();
      }
    }

    // Passenger camera follows suspension softly + slight forward push on arrival
    const arrivalLean = this.arriving ? Math.min(1, this.arrivalElapsed / 1.4) : 0;
    this.slapJolt = Math.max(0, this.slapJolt - dt * 3.8);
    const joltX = this.slapJolt * Math.sin(this.elapsed * 65) * 0.16;
    const joltY = this.slapJolt * Math.cos(this.elapsed * 58) * 0.11;
    this.camera.position.set(
      this.baseCamPos.x - arrivalLean * 0.22 + joltX,
      this.baseCamPos.y + this.suspY * 0.055 + vib * 0.8 + arrivalLean * 0.06 + joltY,
      this.baseCamPos.z - arrivalLean * 0.34
    );
    this.camera.rotation.z = this.roll * 0.045 + this.slapJolt * 0.14;
    this.camera.lookAt(
      this.baseLook.x + joltX * 6,
      this.baseLook.y + this.pitch * 0.25 + arrivalLean * 0.2 + joltY * 5,
      this.baseLook.z
    );

    this.renderer.render(this.scene, this.camera);
  };

  public dispose() {
    if (this.disposed) return;
    this.disposed = true;
    cancelAnimationFrame(this.frameId);
    window.removeEventListener('resize', this.handleResize);

    this.scene.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const m = obj as THREE.Mesh;
        m.geometry?.dispose();
        const mats = Array.isArray(m.material) ? m.material : [m.material];
        for (const mat of mats) {
          if (mat && typeof mat.dispose === 'function') mat.dispose();
        }
      }
    });
    this.renderer.dispose();
    if (this.renderer.domElement.parentNode === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}
