import * as THREE from 'three';
import type { DifficultyId } from './types';

export type ConvoyMapMode = 'none' | 'idroid' | 'paper';

interface ConvoyBiome {
  skyColor: number;
  fogColor: number;
  fogDensity: number;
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
    fogDensity: 0.0155,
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
    fogDensity: 0.016,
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
    fogDensity: 0.017,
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
    fogDensity: 0.018,
    groundColor: 0x3e2d29,
    roadColor: 0x2b2829,
    stripeColor: 0xf59e0b,
    propColor: 0x281e1d,
    propAltColor: 0x6e3222,
    sunColor: 0xff8c52,
    isDesert: true,
  },
  nightmare: {
    skyColor: 0x210b0b,
    fogColor: 0x3a1412,
    fogDensity: 0.022,
    groundColor: 0x221715,
    roadColor: 0x171414,
    stripeColor: 0xef4444,
    propColor: 0x1b1414,
    propAltColor: 0x521d16,
    sunColor: 0xff4c36,
    isDesert: true,
  },
  sandbox: {
    skyColor: 0x7ca2ba,
    fogColor: 0x97b3c4,
    fogDensity: 0.0155,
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
  onMapReady?: (mode: ConvoyMapMode) => void;
  onMapAnimStart?: (mode: ConvoyMapMode) => void;
}

interface DroneState {
  phase: number;
  speed: number;
  baseX: number;
  baseY: number;
  z: number;
  diveAmp: number;
  swayAmp: number;
  scale: number;
}

interface SmokePuff {
  mesh: THREE.Mesh;
  life: number;
  maxLife: number;
  vx: number;
  vy: number;
  vz: number;
  baseScale: number;
  maxScale: number;
  opacity: number;
}

const _instDummy = new THREE.Object3D();

function makeIdroidMapTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = 'rgba(4, 24, 34, 0.85)';
  ctx.fillRect(0, 0, 512, 256);

  // Graticule lines
  ctx.strokeStyle = 'rgba(72, 209, 232, 0.35)';
  ctx.lineWidth = 1;
  for (let x = 0; x <= 512; x += 32) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 256);
    ctx.stroke();
  }
  for (let y = 0; y <= 256; y += 32) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(512, y);
    ctx.stroke();
  }

  // Topographic holo contours
  ctx.strokeStyle = 'rgba(118, 240, 255, 0.85)';
  ctx.lineWidth = 2;
  const hills: Array<[number, number, number, number]> = [
    [110, 128, 62, 42],
    [256, 118, 86, 56],
    [396, 146, 58, 40],
  ];
  for (const [cx, cy, rx, ry] of hills) {
    for (let s = 0.45; s <= 1.01; s += 0.27) {
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx * s, ry * s, 0.18, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  // Vector route line
  ctx.strokeStyle = '#f0ad42';
  ctx.lineWidth = 3;
  ctx.setLineDash([8, 6]);
  ctx.beginPath();
  ctx.moveTo(64, 168);
  ctx.lineTo(156, 108);
  ctx.lineTo(256, 126);
  ctx.lineTo(392, 82);
  ctx.stroke();
  ctx.setLineDash([]);

  // Scanline texture overlay
  ctx.fillStyle = 'rgba(255,255,255,0.08)';
  for (let y = 0; y < 256; y += 6) {
    ctx.fillRect(0, y, 512, 2);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makePaperMapTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 320;
  const ctx = c.getContext('2d')!;

  // Weathered parchment base
  const grad = ctx.createRadialGradient(256, 160, 20, 256, 160, 320);
  grad.addColorStop(0, '#dfd0ad');
  grad.addColorStop(0.65, '#c8b288');
  grad.addColorStop(1, '#a68f68');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 320);

  // Subtle stains & aging spots
  for (let i = 0; i < 16; i++) {
    const x = (i * 97 + 31) % 512;
    const y = (i * 61 + 43) % 320;
    const r = 14 + (i % 4) * 10;
    const sg = ctx.createRadialGradient(x, y, 2, x, y, r);
    sg.addColorStop(0, 'rgba(92, 68, 38, 0.14)');
    sg.addColorStop(1, 'rgba(92, 68, 38, 0)');
    ctx.fillStyle = sg;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }

  // Coastal sea corner
  ctx.fillStyle = 'rgba(116, 152, 156, 0.5)';
  ctx.beginPath();
  ctx.moveTo(355, 0);
  ctx.lineTo(512, 0);
  ctx.lineTo(512, 320);
  ctx.lineTo(395, 320);
  ctx.lineTo(372, 228);
  ctx.lineTo(410, 152);
  ctx.lineTo(360, 74);
  ctx.closePath();
  ctx.fill();

  // Military map grid
  ctx.strokeStyle = 'rgba(72, 54, 34, 0.28)';
  ctx.lineWidth = 1;
  for (let x = 0; x <= 512; x += 42) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 320);
    ctx.stroke();
  }
  for (let y = 0; y <= 320; y += 42) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(512, y);
    ctx.stroke();
  }

  // Topographic contour ellipses
  ctx.strokeStyle = 'rgba(104, 76, 46, 0.45)';
  ctx.lineWidth = 1.4;
  for (const [cx, cy, rx, ry] of [
    [102, 108, 60, 34],
    [250, 92, 74, 42],
    [192, 226, 68, 38],
    [354, 212, 46, 30],
  ]) {
    for (let s = 0.4; s <= 1.05; s += 0.3) {
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx * s, ry * s, -0.2, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  // Inked red supply route
  ctx.strokeStyle = '#8f1d18';
  ctx.lineWidth = 3;
  ctx.setLineDash([10, 6]);
  ctx.beginPath();
  ctx.moveTo(64, 198);
  ctx.lineTo(164, 134);
  ctx.lineTo(270, 174);
  ctx.lineTo(396, 86);
  ctx.stroke();
  ctx.setLineDash([]);

  // Center fold creases
  ctx.fillStyle = 'rgba(54, 38, 20, 0.22)';
  ctx.fillRect(170, 0, 3, 320);
  ctx.fillRect(340, 0, 3, 320);
  ctx.fillRect(0, 159, 512, 2);

  // Outer inked border
  ctx.strokeStyle = '#4a3824';
  ctx.lineWidth = 6;
  ctx.strokeRect(3, 3, 506, 314);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Isolated 3D Humvee Convoy Deployment scene.
 * Renders an armored passenger cabin view with:
 *  - Driving escort convoy (burns fiercely in Nightmare mode)
 *  - 22 swarming/dive-bombing hostile drones in Nightmare mode (2 instanced draw calls)
 *  - Smoking & sparking Humvee hood + violent suspension shaking + panicked driver
 *  - First-person Commander forearm/hand with cloth bandage in Nightmare mode
 *  - MGSV-style iDroid 3D hologram boot-up (~0.85s) for Easy/Intermediate
 *  - Physical multi-panel hinged paper map unfold (~1.05s) + pins & brass compass for Elite/Expert/Nightmare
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
  private extraTextures: THREE.Texture[] = [];

  // Dynamic biome refs
  private skyMat!: THREE.Color;
  private fog!: THREE.FogExp2;
  private groundMat!: THREE.MeshStandardMaterial;
  private roadMat!: THREE.MeshStandardMaterial;
  private stripeMat!: THREE.MeshBasicMaterial;
  private propMat!: THREE.MeshStandardMaterial;
  private propAltMat!: THREE.MeshStandardMaterial;
  private sunLight!: THREE.DirectionalLight;
  private cabinFill!: THREE.PointLight;

  // Scrolling scenery
  private roadStripes: THREE.Mesh[] = [];
  private roadsideProps: THREE.Object3D[] = [];
  private dustPuffs: Array<{ mesh: THREE.Mesh; life: number; maxLife: number; vx: number; vy: number }> = [];
  private dustSpawnTimer = 0;

  // Escort convoy vehicles + Nightmare flames/smoke
  private leadTruck = new THREE.Group();
  private leadWheels: THREE.Mesh[] = [];
  private truckFlameGroup = new THREE.Group();
  private truckFlames: THREE.Mesh[] = [];
  private truckFireLight!: THREE.PointLight;
  private smokePuffs: SmokePuff[] = [];
  private truckSmokeTimer = 0;
  private hoodSmokeTimer = 0;
  private hoodSparks: Array<{ mesh: THREE.Mesh; life: number; maxLife: number; vx: number; vy: number; vz: number }> = [];
  private hoodSparkTimer = 0;

  // Hostile drone swarm (22 drones rendered in 2 InstancedMeshes!)
  private droneBodyMesh!: THREE.InstancedMesh;
  private droneEyeMesh!: THREE.InstancedMesh;
  private droneStates: DroneState[] = [];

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

  // Commander bandaged hand rig (visible in Nightmare)
  private commanderHandGroup = new THREE.Group();

  // iDroid 3D Hologram Boot-Up Rig (Easy / Intermediate / Sandbox)
  private iDroidRoot = new THREE.Group();
  private iDroidDishPivot = new THREE.Group();
  private iDroidFlareMat!: THREE.MeshBasicMaterial;
  private iDroidConeMat!: THREE.MeshBasicMaterial;
  private iDroidHoloGroup = new THREE.Group();
  private iDroidHoloMat!: THREE.MeshBasicMaterial;
  private iDroidWireMat!: THREE.MeshBasicMaterial;
  private iDroidScanBar!: THREE.Mesh;
  private iDroidPins: THREE.Mesh[] = [];
  private iDroidLight!: THREE.PointLight;

  // Physical Paper Map Unfold Rig (Elite / Expert / Nightmare)
  private paperRoot = new THREE.Group();
  private paperLeftPivot = new THREE.Group();
  private paperRightPivot = new THREE.Group();
  private paperPins: THREE.Group[] = [];
  private paperCompass = new THREE.Group();
  private compassNeedle = new THREE.Mesh();

  // Map-opening transition state machine
  private activeMapMode: ConvoyMapMode = 'none';
  private pendingMapMode: ConvoyMapMode = 'none';
  private mapPhase: 'hidden' | 'opening' | 'ready' | 'closing' = 'hidden';
  private mapAnimT = 0;
  private mapReadyFired = false;

  // Arrival / Return braking sequence state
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
    this.fog = new THREE.FogExp2(biome.fogColor, biome.fogDensity);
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
    this.buildNightmareDroneSwarm();
    this.buildHumveeCabin();
    this.buildCommanderBandagedHand();
    this.buildIdroidRig();
    this.buildPaperMapRig();

    window.addEventListener('resize', this.handleResize);
    this.lastMs = performance.now();
    this.tick();
  }

  public setBiome(biomeKey: DifficultyId | 'sandbox') {
    const b = CONVOY_BIOMES[biomeKey] ?? CONVOY_BIOMES.easy;
    this.skyMat.setHex(b.skyColor);
    this.fog.color.setHex(b.fogColor);
    this.fog.density = b.fogDensity;
    this.groundMat.color.setHex(b.groundColor);
    this.roadMat.color.setHex(b.roadColor);
    this.stripeMat.color.setHex(b.stripeColor);
    this.propMat.color.setHex(b.propColor);
    this.propAltMat.color.setHex(b.propAltColor);
    this.sunLight.color.setHex(b.sunColor);
    this.sunLight.intensity = biomeKey === 'nightmare' ? 1.15 : 1.85;
    if (this.cabinFill) {
      this.cabinFill.color.setHex(biomeKey === 'nightmare' ? 0xff9b7a : 0xffdca8);
      this.cabinFill.intensity = biomeKey === 'nightmare' ? 0.72 : 0.55;
    }
  }

  /**
   * Switch between folded-off, MGSV-style iDroid 3D hologram map (~0.85s),
   * and physical hinged paper topographic map (~1.05s).
   */
  public setMapMode(mode: ConvoyMapMode) {
    if (mode === this.activeMapMode && (this.mapPhase === 'opening' || this.mapPhase === 'ready')) {
      return;
    }
    this.mapReadyFired = false;
    if (this.activeMapMode !== 'none' && this.mapPhase !== 'hidden') {
      this.pendingMapMode = mode;
      this.mapPhase = 'closing';
      this.mapAnimT = 0;
    } else {
      this.activeMapMode = mode;
      this.pendingMapMode = 'none';
      if (mode === 'none') {
        this.mapPhase = 'hidden';
        this.iDroidRoot.visible = false;
        this.paperRoot.visible = false;
      } else {
        this.mapPhase = 'opening';
        this.mapAnimT = 0;
        this.iDroidRoot.visible = mode === 'idroid';
        this.paperRoot.visible = mode === 'paper';
        this.callbacks.onMapAnimStart?.(mode);
      }
    }
  }

  /** Force-replay the active map-opening animation from folded/powered-off state. */
  public replayMapAnimation() {
    if (this.activeMapMode === 'none') return;
    this.mapReadyFired = false;
    this.mapPhase = 'opening';
    this.mapAnimT = 0;
    this.iDroidRoot.visible = this.activeMapMode === 'idroid';
    this.paperRoot.visible = this.activeMapMode === 'paper';
    this.callbacks.onMapAnimStart?.(this.activeMapMode);
  }

  /** Trigger the impatient driver head-slap easter egg animation. */
  public triggerDriverSlap() {
    if (this.arriving) return;
    this.slapElapsed = 0;
    this.slapImpactFired = false;
  }

  /** Trigger smooth convoy braking + nose-dive settle when arriving at AO or turning back. */
  public triggerArrival() {
    if (this.arriving) return;
    this.arriving = true;
    this.arrivalElapsed = 0;
    this.slapElapsed = -1;
    this.pitchVel -= 0.72;
  }

  /** Switch dashboard holographic globe between GPS-online cyan and EW-jammed amber/red. */
  public setRainEnabled(enabled: boolean) {
    for (const streak of this.rainStreaks) streak.visible = enabled;
  }

  public setNightmareMode(enabled: boolean) {
    this.nightmareMode = enabled;
    this.truckFlameGroup.visible = enabled;
    this.truckFireLight.intensity = enabled ? 4.2 : 0;
    this.droneBodyMesh.visible = enabled;
    this.droneEyeMesh.visible = enabled;
    this.commanderHandGroup.visible = enabled;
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

    // Subtle cabin rim fill so driver silhouette & paper map read clearly
    this.cabinFill = new THREE.PointLight(0xffdca8, 0.55, 3.4);
    this.cabinFill.position.set(0.25, 1.55, 0.35);
    this.cabinGroup.add(this.cabinFill);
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
    const rainMat = new THREE.MeshBasicMaterial({ color: 0xcfeeff, transparent: true, opacity: 0.34, depthWrite: false });
    for (let i = 0; i < 180; i++) {
      const streak = new THREE.Mesh(rainGeo, rainMat);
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

    // Recycled dark smoke puff pool (used by burning escort truck & smoking Humvee hood in Nightmare)
    const smokeGeo = new THREE.SphereGeometry(0.45, 6, 5);
    for (let i = 0; i < 24; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color: 0x1a1717,
        transparent: true,
        opacity: 0,
        depthWrite: false,
      });
      const mesh = new THREE.Mesh(smokeGeo, mat);
      mesh.visible = false;
      this.scene.add(mesh);
      this.smokePuffs.push({
        mesh,
        life: 0,
        maxLife: 1.0,
        vx: 0,
        vy: 0,
        vz: 0,
        baseScale: 0.4,
        maxScale: 2.0,
        opacity: 0.55,
      });
    }

    // Recycled hood spark bursts (Nightmare)
    const sparkGeo = new THREE.BoxGeometry(0.035, 0.035, 0.16);
    for (let i = 0; i < 12; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color: i % 2 === 0 ? 0xffd166 : 0xff6b35,
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const mesh = new THREE.Mesh(sparkGeo, mat);
      mesh.visible = false;
      this.cabinGroup.add(mesh);
      this.hoodSparks.push({ mesh, life: 0, maxLife: 0.35, vx: 0, vy: 0, vz: 0 });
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

    // Nightmare burning escort truck flame cones + orange fire light
    this.truckFlameGroup.position.set(0, 2.72, 1.0);
    const flameColors = [0xff4500, 0xff8c00, 0xffd166];
    const flameGeo = new THREE.ConeGeometry(0.65, 2.2, 6);
    for (let i = 0; i < 6; i++) {
      const fMat = new THREE.MeshBasicMaterial({
        color: flameColors[i % flameColors.length],
        transparent: true,
        opacity: 0.85,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const cone = new THREE.Mesh(flameGeo, fMat);
      cone.position.set(((i % 3) - 1) * 0.55, 0.65, (i < 3 ? -0.65 : 0.65));
      cone.scale.setScalar(0.75 + (i % 2) * 0.3);
      this.truckFlameGroup.add(cone);
      this.truckFlames.push(cone);
    }
    this.truckFireLight = new THREE.PointLight(0xff5e1a, 0, 18);
    this.truckFireLight.position.set(0, 3.8, 1.2);
    this.leadTruck.add(this.truckFlameGroup, this.truckFireLight);
    this.truckFlameGroup.visible = false;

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

  /** 22 hostile drones swarming & dive-bombing in Nightmare mode (2 draw calls total). */
  private buildNightmareDroneSwarm() {
    const count = 22;
    const bodyGeo = new THREE.OctahedronGeometry(0.42, 0);
    bodyGeo.scale(1.65, 0.42, 1.15);
    const bodyMat = new THREE.MeshStandardMaterial({
      color: 0x1a1c20,
      roughness: 0.45,
      metalness: 0.72,
    });
    this.droneBodyMesh = new THREE.InstancedMesh(bodyGeo, bodyMat, count);
    this.droneBodyMesh.frustumCulled = false;

    const eyeGeo = new THREE.SphereGeometry(0.14, 6, 5);
    const eyeMat = new THREE.MeshBasicMaterial({ color: 0xff2b2b });
    this.droneEyeMesh = new THREE.InstancedMesh(eyeGeo, eyeMat, count);
    this.droneEyeMesh.frustumCulled = false;

    this.droneStates = [];
    for (let i = 0; i < count; i++) {
      this.droneStates.push({
        phase: (i / count) * Math.PI * 2 + Math.random() * 1.2,
        speed: 14 + (i % 5) * 4.5,
        baseX: ((i % 7) - 3) * 3.8 + (Math.random() - 0.5) * 2.2,
        baseY: 4.5 + (i % 4) * 1.9,
        z: -6 - i * 3.6,
        diveAmp: 1.8 + (i % 3) * 0.9,
        swayAmp: 1.2 + (i % 4) * 0.65,
        scale: 0.78 + (i % 3) * 0.28,
      });
    }
    this.droneBodyMesh.visible = false;
    this.droneEyeMesh.visible = false;
    this.scene.add(this.droneBodyMesh, this.droneEyeMesh);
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

    this.driverHead.position.set(0, 0.7, 0.02);
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.28, 0.28), skinMat);
    const helmet = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.18, 0.34), helmetMat);
    helmet.position.set(0, 0.1, 0);
    const visor = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.09, 0.06), visorMat);
    visor.position.set(0, 0.02, -0.14);
    this.driverHead.add(head, helmet, visor);
    driverGroup.add(this.driverHead);

    const leftArm = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 0.56), vestMat);
    leftArm.position.set(-0.26, 0.36, -0.26);
    leftArm.rotation.x = 0.2;
    driverGroup.add(leftArm);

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

  /** First-person Commander armored forearm & hand wrapped in cloth bandage (Nightmare). */
  private buildCommanderBandagedHand() {
    const sleeveMat = new THREE.MeshStandardMaterial({ color: 0x3b4430, roughness: 0.85 });
    const skinMat = new THREE.MeshStandardMaterial({ color: 0xd4a984, roughness: 0.78 });
    const gauzeMat = new THREE.MeshStandardMaterial({ color: 0xe6dfd0, roughness: 0.96 });
    const stainMat = new THREE.MeshStandardMaterial({ color: 0x7d231e, roughness: 0.95 });

    this.commanderHandGroup.position.set(0.68, 1.07, 0.08);
    this.commanderHandGroup.rotation.set(-0.16, 0.42, 0.08);

    const forearm = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.095, 0.42), sleeveMat);
    forearm.position.set(0, 0, 0.14);

    // Bandaged wrist wrap
    const wristWrap = new THREE.Mesh(new THREE.BoxGeometry(0.116, 0.1, 0.12), gauzeMat);
    wristWrap.position.set(0, 0.002, -0.06);

    // Palm / knuckles wrapped thickly in cloth bandage
    const palm = new THREE.Mesh(new THREE.BoxGeometry(0.115, 0.068, 0.13), gauzeMat);
    palm.position.set(0, 0.004, -0.17);
    const wrapBand = new THREE.Mesh(new THREE.BoxGeometry(0.122, 0.074, 0.045), gauzeMat);
    wrapBand.position.set(0, 0.006, -0.14);
    wrapBand.rotation.y = 0.22;
    const stain = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.022, 0.055), stainMat);
    stain.position.set(-0.012, 0.036, -0.175);

    // Slightly exposed fingertips resting near the map edge
    const fingers = new THREE.Mesh(new THREE.BoxGeometry(0.105, 0.048, 0.068), skinMat);
    fingers.position.set(0, -0.006, -0.255);
    fingers.rotation.x = 0.22;

    this.commanderHandGroup.add(forearm, wristWrap, palm, wrapBand, stain, fingers);
    this.commanderHandGroup.visible = false;
    this.cabinGroup.add(this.commanderHandGroup);
  }

  /** MGSV-style iDroid device with hinged emitter dish & upward 3D hologram projection. */
  private buildIdroidRig() {
    const bodyMat = new THREE.MeshStandardMaterial({ color: 0x1e2629, roughness: 0.45, metalness: 0.68 });
    const trimMat = new THREE.MeshStandardMaterial({ color: 0x3b484e, roughness: 0.5, metalness: 0.58 });
    const lensMat = new THREE.MeshBasicMaterial({ color: 0x62ecff });

    this.iDroidRoot.position.set(0.32, 1.04, -0.26);
    this.iDroidRoot.rotation.set(-0.18, -0.34, 0);

    // Base emitter chassis
    const base = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.032, 0.16), bodyMat);
    this.iDroidRoot.add(base);

    // Hinged emitter dish (flips open on boot)
    this.iDroidDishPivot.position.set(0, 0.016, -0.065);
    const dish = new THREE.Mesh(new THREE.BoxGeometry(0.21, 0.018, 0.13), trimMat);
    dish.position.set(0, 0, 0.065);
    const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.038, 0.014, 14), lensMat);
    lens.position.set(0, 0.012, 0.065);
    this.iDroidDishPivot.add(dish, lens);
    this.iDroidRoot.add(this.iDroidDishPivot);

    // Cyan lens flare disc & upward projection cone
    this.iDroidFlareMat = new THREE.MeshBasicMaterial({
      color: 0x7ef2ff,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const flare = new THREE.Mesh(new THREE.CircleGeometry(0.11, 16), this.iDroidFlareMat);
    flare.rotation.x = -Math.PI / 2;
    flare.position.set(0, 0.055, 0);
    this.iDroidRoot.add(flare);

    this.iDroidConeMat = new THREE.MeshBasicMaterial({
      color: 0x38d8f5,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const cone = new THREE.Mesh(new THREE.ConeGeometry(0.26, 0.28, 16, 1, true), this.iDroidConeMat);
    cone.rotation.x = Math.PI;
    cone.position.set(0, 0.16, 0);
    this.iDroidRoot.add(cone);

    // Holographic 3D map floating above the dish
    this.iDroidHoloGroup.position.set(0, 0.26, 0.02);
    const mapTex = makeIdroidMapTexture();
    this.extraTextures.push(mapTex);
    this.iDroidHoloMat = new THREE.MeshBasicMaterial({
      map: mapTex,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const holoPlane = new THREE.Mesh(new THREE.PlaneGeometry(0.56, 0.28), this.iDroidHoloMat);
    holoPlane.rotation.x = -0.35;
    this.iDroidHoloGroup.add(holoPlane);

    this.iDroidWireMat = new THREE.MeshBasicMaterial({
      color: 0x5ce6f8,
      wireframe: true,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
    });
    const wireMesh = new THREE.Mesh(new THREE.PlaneGeometry(0.56, 0.28, 8, 4), this.iDroidWireMat);
    wireMesh.rotation.x = -0.35;
    wireMesh.position.z = 0.008;
    this.iDroidHoloGroup.add(wireMesh);

    // Scrolling scanline bar across hologram
    const scanMat = new THREE.MeshBasicMaterial({
      color: 0xc2fbff,
      transparent: true,
      opacity: 0.55,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    this.iDroidScanBar = new THREE.Mesh(new THREE.PlaneGeometry(0.56, 0.016), scanMat);
    this.iDroidScanBar.rotation.x = -0.35;
    this.iDroidScanBar.position.z = 0.014;
    this.iDroidHoloGroup.add(this.iDroidScanBar);

    // 6 pulsing 3D holographic sector pins
    const pinGeo = new THREE.OctahedronGeometry(0.018, 0);
    const pinMat = new THREE.MeshBasicMaterial({ color: 0xf0ad42 });
    const pinCoords = [
      [-0.2, -0.04],
      [-0.1, 0.03],
      [0.01, -0.02],
      [0.14, 0.05],
      [0.2, -0.01],
      [0.12, -0.08],
    ];
    this.iDroidPins = [];
    for (const [px, py] of pinCoords) {
      const pin = new THREE.Mesh(pinGeo, pinMat);
      pin.position.set(px, py, 0.035);
      this.iDroidHoloGroup.add(pin);
      this.iDroidPins.push(pin);
    }

    this.iDroidLight = new THREE.PointLight(0x48d1e8, 0, 1.8);
    this.iDroidLight.position.set(0, 0.28, 0.08);
    this.iDroidRoot.add(this.iDroidLight);

    this.iDroidRoot.add(this.iDroidHoloGroup);
    this.iDroidRoot.visible = false;
    this.cabinGroup.add(this.iDroidRoot);
  }

  /** Multi-panel hinged physical paper topographic map + push-pins + brass compass. */
  private buildPaperMapRig() {
    const tex = makePaperMapTexture();
    this.extraTextures.push(tex);

    const makePanelMat = (uOffset: number, uRepeat: number) => {
      const cloned = tex.clone();
      cloned.needsUpdate = true;
      cloned.offset.set(uOffset, 0);
      cloned.repeat.set(uRepeat, 1);
      this.extraTextures.push(cloned);
      return new THREE.MeshStandardMaterial({
        map: cloned,
        roughness: 0.94,
        metalness: 0.02,
        side: THREE.DoubleSide,
      });
    };

    const panelW = 0.22;
    const panelH = 0.34;
    this.paperRoot.position.set(0.32, 1.07, -0.18);
    this.paperRoot.rotation.set(-0.78, -0.34, 0);

    // Center panel
    const centerMesh = new THREE.Mesh(new THREE.PlaneGeometry(panelW, panelH), makePanelMat(1 / 3, 1 / 3));
    this.paperRoot.add(centerMesh);

    // Left flap hinged at -panelW/2
    this.paperLeftPivot.position.set(-panelW / 2, 0, 0);
    const leftMesh = new THREE.Mesh(new THREE.PlaneGeometry(panelW, panelH), makePanelMat(0, 1 / 3));
    leftMesh.position.set(-panelW / 2, 0, 0);
    this.paperLeftPivot.add(leftMesh);
    this.paperRoot.add(this.paperLeftPivot);

    // Right flap hinged at +panelW/2
    this.paperRightPivot.position.set(panelW / 2, 0, 0);
    const rightMesh = new THREE.Mesh(new THREE.PlaneGeometry(panelW, panelH), makePanelMat(2 / 3, 1 / 3));
    rightMesh.position.set(panelW / 2, 0, 0);
    this.paperRightPivot.add(rightMesh);
    this.paperRoot.add(this.paperRightPivot);

    // 6 drop-in 3D push-pins (crimson/amber heads + steel needles)
    const pinHeadGeo = new THREE.SphereGeometry(0.015, 8, 6);
    const pinSpikeGeo = new THREE.CylinderGeometry(0.003, 0.001, 0.032, 6);
    const steelMat = new THREE.MeshStandardMaterial({ color: 0xb0b8bd, metalness: 0.8, roughness: 0.25 });
    const pinRedMat = new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.45 });
    const pinAmberMat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.45 });

    const pinLocs: Array<[number, number, boolean]> = [
      [-0.22, -0.04, true],
      [-0.08, 0.05, false],
      [0.02, -0.02, true],
      [0.14, 0.08, false],
      [0.24, -0.01, true],
      [0.15, -0.1, false],
    ];
    this.paperPins = [];
    for (const [px, py, isRed] of pinLocs) {
      const pg = new THREE.Group();
      const head = new THREE.Mesh(pinHeadGeo, isRed ? pinRedMat : pinAmberMat);
      head.position.z = 0.032;
      const spike = new THREE.Mesh(pinSpikeGeo, steelMat);
      spike.rotation.x = Math.PI / 2;
      spike.position.z = 0.016;
      pg.add(head, spike);
      pg.userData = { tx: px, ty: py };
      pg.position.set(px, py, 0.18);
      this.paperRoot.add(pg);
      this.paperPins.push(pg);
    }

    // Brass field compass that drops onto lower-left corner
    const brassMat = new THREE.MeshStandardMaterial({ color: 0xc29b48, metalness: 0.82, roughness: 0.28 });
    const dialMat = new THREE.MeshStandardMaterial({ color: 0xebe1c6, roughness: 0.72 });
    const needleMat = new THREE.MeshBasicMaterial({ color: 0xb91c1c });
    this.paperCompass.position.set(-0.22, -0.12, 0.22);
    const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.044, 0.018, 16), brassMat);
    rim.rotation.x = Math.PI / 2;
    const dial = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.034, 0.02, 16), dialMat);
    dial.rotation.x = Math.PI / 2;
    this.compassNeedle = new THREE.Mesh(new THREE.BoxGeometry(0.006, 0.048, 0.004), needleMat);
    this.compassNeedle.position.z = 0.012;
    this.paperCompass.add(rim, dial, this.compassNeedle);
    this.paperRoot.add(this.paperCompass);

    this.paperRoot.visible = false;
    this.cabinGroup.add(this.paperRoot);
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

  private spawnSmokePuff(
    x: number,
    y: number,
    z: number,
    vx: number,
    vy: number,
    vz: number,
    maxLife: number,
    baseScale: number,
    maxScale: number,
    opacity: number
  ) {
    for (let i = 0; i < this.smokePuffs.length; i++) {
      const s = this.smokePuffs[i];
      if (s.life > 0) continue;
      s.life = maxLife;
      s.maxLife = maxLife;
      s.vx = vx;
      s.vy = vy;
      s.vz = vz;
      s.baseScale = baseScale;
      s.maxScale = maxScale;
      s.opacity = opacity;
      s.mesh.position.set(x, y, z);
      s.mesh.scale.setScalar(baseScale);
      s.mesh.visible = true;
      (s.mesh.material as THREE.MeshBasicMaterial).opacity = opacity;
      return;
    }
  }

  private spawnHoodSpark() {
    for (let i = 0; i < this.hoodSparks.length; i++) {
      const sp = this.hoodSparks[i];
      if (sp.life > 0) continue;
      sp.life = 0.22 + Math.random() * 0.16;
      sp.maxLife = sp.life;
      sp.vx = (Math.random() - 0.5) * 2.6;
      sp.vy = 1.6 + Math.random() * 2.2;
      sp.vz = 1.4 + Math.random() * 2.0;
      sp.mesh.position.set((Math.random() - 0.5) * 0.9, 1.06, -1.9 + (Math.random() - 0.5) * 0.35);
      sp.mesh.visible = true;
      (sp.mesh.material as THREE.MeshBasicMaterial).opacity = 0.95;
      return;
    }
  }

  private easeOutCubic(t: number): number {
    const c = Math.max(0, Math.min(1, t));
    return 1 - Math.pow(1 - c, 3);
  }

  private updateMapAnimations(dt: number) {
    if (this.mapPhase === 'hidden') return;

    if (this.mapPhase === 'closing') {
      this.mapAnimT += dt;
      const p = Math.min(1, this.mapAnimT / 0.26);
      const inv = 1 - p;
      if (this.activeMapMode === 'idroid') {
        this.iDroidHoloGroup.scale.setScalar(Math.max(0.01, inv));
        this.iDroidHoloMat.opacity = inv * 0.85;
        this.iDroidWireMat.opacity = inv * 0.32;
        this.iDroidFlareMat.opacity = inv * 0.5;
        this.iDroidConeMat.opacity = inv * 0.2;
        this.iDroidLight.intensity = inv * 1.4;
        this.iDroidDishPivot.rotation.x = Math.PI * 0.48 * p;
      } else if (this.activeMapMode === 'paper') {
        this.paperLeftPivot.rotation.y = Math.PI * 0.94 * p;
        this.paperRightPivot.rotation.y = -Math.PI * 0.94 * p;
        this.paperRoot.position.y = 1.07 - p * 0.32;
      }
      if (p >= 1) {
        this.iDroidRoot.visible = false;
        this.paperRoot.visible = false;
        this.activeMapMode = this.pendingMapMode;
        this.pendingMapMode = 'none';
        if (this.activeMapMode === 'none') {
          this.mapPhase = 'hidden';
        } else {
          this.mapPhase = 'opening';
          this.mapAnimT = 0;
          this.iDroidRoot.visible = this.activeMapMode === 'idroid';
          this.paperRoot.visible = this.activeMapMode === 'paper';
          this.callbacks.onMapAnimStart?.(this.activeMapMode);
        }
      }
      return;
    }

    // Active opening / idle bobbing animation
    if (this.activeMapMode === 'idroid') {
      this.mapAnimT += dt;
      const t = this.mapAnimT;
      const dishP = this.easeOutCubic(t / 0.28);
      this.iDroidDishPivot.rotation.x = Math.PI * 0.48 * (1 - dishP);

      const flareP = Math.max(0, Math.min(1, (t - 0.14) / 0.32));
      const flarePeak = Math.sin(flareP * Math.PI);
      this.iDroidFlareMat.opacity = flarePeak * 0.95;
      this.iDroidConeMat.opacity = Math.min(0.24, Math.max(0, (t - 0.18) / 0.35) * 0.24);

      const holoP = this.easeOutCubic((t - 0.24) / 0.61);
      this.iDroidHoloGroup.scale.set(0.25 + holoP * 0.75, 0.08 + holoP * 0.92, 1);
      this.iDroidHoloGroup.position.y = 0.14 + holoP * 0.13 + Math.sin(this.elapsed * 2.2) * 0.008;
      this.iDroidHoloMat.opacity = holoP * 0.88;
      this.iDroidWireMat.opacity = holoP * 0.3;
      this.iDroidLight.intensity = holoP * 1.45;
      this.iDroidScanBar.position.y = Math.sin(this.elapsed * 2.8) * 0.12;
      this.iDroidPins.forEach((pin, idx) => {
        pin.rotation.y = this.elapsed * 2.2 + idx;
        pin.scale.setScalar((0.75 + Math.sin(this.elapsed * 5 + idx) * 0.28) * holoP);
      });

      if (t >= 0.85 && !this.mapReadyFired) {
        this.mapPhase = 'ready';
        this.mapReadyFired = true;
        this.callbacks.onMapReady?.('idroid');
      }
    } else if (this.activeMapMode === 'paper') {
      this.mapAnimT += dt;
      const t = this.mapAnimT;

      // Lift folded map onto passenger view
      const liftP = this.easeOutCubic(t / 0.26);
      this.paperRoot.position.y = 0.82 + liftP * 0.25;
      this.paperRoot.rotation.x = -1.25 + this.easeOutCubic((t - 0.12) / 0.68) * 0.56;

      // Left flap unfold (0.20..0.56s) -> Right flap unfold (0.38..0.76s)
      const leftP = this.easeOutCubic((t - 0.2) / 0.36);
      const rightP = this.easeOutCubic((t - 0.38) / 0.38);
      this.paperLeftPivot.rotation.y = Math.PI * 0.94 * (1 - leftP);
      this.paperRightPivot.rotation.y = -Math.PI * 0.94 * (1 - rightP);

      // Push-pins & brass compass drop onto the unfolded map (0.76..1.05s)
      this.paperPins.forEach((pg, idx) => {
        const dropP = this.easeOutCubic((t - (0.76 + idx * 0.03)) / 0.18);
        pg.visible = t >= 0.74;
        pg.position.z = (1 - dropP) * 0.24;
      });
      const compassP = this.easeOutCubic((t - 0.82) / 0.22);
      this.paperCompass.visible = t >= 0.78;
      this.paperCompass.position.z = 0.01 + (1 - compassP) * 0.24;
      this.compassNeedle.rotation.z =
        (1 - compassP) * 3.8 + Math.sin(this.elapsed * 2.1) * 0.12 + (this.nightmareMode ? Math.sin(this.elapsed * 14) * 0.25 : 0);

      if (t >= 1.05 && !this.mapReadyFired) {
        this.mapPhase = 'ready';
        this.mapReadyFired = true;
        this.callbacks.onMapReady?.('paper');
      }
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
      this.convoySpeed = this.nightmareMode ? 42 : 34;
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

    // 3. Lead escort truck suspension & wheel spin (+ burning flames in Nightmare)
    const nmShake = this.nightmareMode ? 2.4 : 1.0;
    this.leadTruck.position.y =
      (Math.sin(this.elapsed * 9.5) * 0.065 + Math.sin(this.elapsed * 21.0) * 0.025) * speedFactor * nmShake;
    this.leadTruck.rotation.z = Math.sin(this.elapsed * (this.nightmareMode ? 10.5 : 4.8)) * 0.022 * speedFactor * nmShake;
    this.leadTruck.position.x = -0.6 + Math.sin(this.elapsed * (this.nightmareMode ? 2.6 : 1.1)) * 0.18 * speedFactor * (this.nightmareMode ? 2.1 : 1.0);
    for (let i = 0; i < this.leadWheels.length; i++) {
      this.leadWheels[i].rotation.x -= dt * 16 * speedFactor;
    }

    if (this.nightmareMode) {
      // Flickering fire cones on burning escort Supply Truck
      for (let i = 0; i < this.truckFlames.length; i++) {
        const f = this.truckFlames[i];
        const flicker = 0.72 + Math.sin(this.elapsed * (16 + i * 3.1) + i) * 0.34;
        f.scale.set(0.8 + flicker * 0.3, flicker * 1.25, 0.8 + flicker * 0.3);
        f.position.y = 0.55 + flicker * 0.35;
      }
      this.truckFireLight.intensity = 3.2 + Math.sin(this.elapsed * 21) * 1.1;

      // Dark smoke trail from burning escort truck
      this.truckSmokeTimer -= dt;
      if (this.truckSmokeTimer <= 0) {
        this.truckSmokeTimer = 0.09;
        this.spawnSmokePuff(
          this.leadTruck.position.x + (Math.random() - 0.5) * 1.3,
          3.1,
          this.leadTruck.position.z + 0.8,
          (Math.random() - 0.5) * 1.6,
          2.6 + Math.random() * 1.8,
          speed * 0.42,
          1.15,
          0.55,
          3.2,
          0.62
        );
      }

      // Smoking Humvee hood grille
      this.hoodSmokeTimer -= dt;
      if (this.hoodSmokeTimer <= 0) {
        this.hoodSmokeTimer = 0.14;
        this.spawnSmokePuff(
          (Math.random() - 0.5) * 0.85,
          1.15,
          -2.05,
          (Math.random() - 0.5) * 0.9,
          1.1 + Math.random() * 0.6,
          2.4,
          0.85,
          0.22,
          0.95,
          0.42
        );
      }

      // Spark flashes off the damaged Humvee hood
      this.hoodSparkTimer -= dt;
      if (this.hoodSparkTimer <= 0) {
        this.hoodSparkTimer = 0.12 + Math.random() * 0.24;
        this.spawnHoodSpark();
      }

      // Animate 22 hostile dive-bombing drones via 2 InstancedMeshes
      for (let i = 0; i < this.droneStates.length; i++) {
        const d = this.droneStates[i];
        d.z += (d.speed + speed * 0.35) * dt;
        if (d.z > 4) {
          d.z = -84 - Math.random() * 24;
          d.baseX = (Math.random() - 0.5) * 24;
          d.baseY = 4.2 + Math.random() * 6.5;
        }
        const diveProgress = Math.max(0, Math.min(1, (d.z + 52) / 50));
        const swayX = Math.sin(this.elapsed * 2.8 + d.phase) * d.swayAmp;
        const diveY = Math.sin(diveProgress * Math.PI) * d.diveAmp;
        const px = d.baseX + swayX;
        const py = Math.max(1.3, d.baseY - diveY);
        const bank = Math.cos(this.elapsed * 2.8 + d.phase) * 0.42;

        _instDummy.position.set(px, py, d.z);
        _instDummy.rotation.set(0.28 * diveProgress, 0, bank);
        _instDummy.scale.setScalar(d.scale);
        _instDummy.updateMatrix();
        this.droneBodyMesh.setMatrixAt(i, _instDummy.matrix);

        _instDummy.position.set(px, py - 0.06, d.z + 0.38 * d.scale);
        _instDummy.scale.setScalar(d.scale * (0.9 + Math.sin(this.elapsed * 18 + i) * 0.2));
        _instDummy.updateMatrix();
        this.droneEyeMesh.setMatrixAt(i, _instDummy.matrix);
      }
      this.droneBodyMesh.instanceMatrix.needsUpdate = true;
      this.droneEyeMesh.instanceMatrix.needsUpdate = true;
    }

    // Update smoke puff pool
    for (let i = 0; i < this.smokePuffs.length; i++) {
      const s = this.smokePuffs[i];
      if (s.life <= 0) continue;
      s.life -= dt;
      if (s.life <= 0) {
        s.mesh.visible = false;
        continue;
      }
      const prog = 1 - s.life / s.maxLife;
      s.mesh.position.x += s.vx * dt;
      s.mesh.position.y += s.vy * dt;
      s.mesh.position.z += s.vz * dt;
      s.mesh.scale.setScalar(s.baseScale + prog * (s.maxScale - s.baseScale));
      (s.mesh.material as THREE.MeshBasicMaterial).opacity = (1 - prog) * s.opacity;
    }

    // Update hood spark pool
    for (let i = 0; i < this.hoodSparks.length; i++) {
      const sp = this.hoodSparks[i];
      if (sp.life <= 0) continue;
      sp.life -= dt;
      if (sp.life <= 0) {
        sp.mesh.visible = false;
        continue;
      }
      sp.vy -= 9.5 * dt;
      sp.mesh.position.x += sp.vx * dt;
      sp.mesh.position.y += sp.vy * dt;
      sp.mesh.position.z += sp.vz * dt;
      (sp.mesh.material as THREE.MeshBasicMaterial).opacity = Math.max(0, sp.life / sp.maxLife);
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

    // 5. Spring-damper suspension shaking + violent Nightmare ambush jolts
    if (!this.arriving) {
      this.nextBumpTimer -= dt;
      if (this.nextBumpTimer <= 0) {
        this.nextBumpTimer = this.nightmareMode ? 0.16 + Math.random() * 0.28 : 0.38 + Math.random() * 0.72;
        const bump = (this.nightmareMode ? 1.15 : 0.45) + Math.random() * (this.nightmareMode ? 1.45 : 0.65);
        this.suspVel += (Math.random() < 0.65 ? 1 : -1) * bump;
        this.rollVel += (Math.random() - 0.5) * bump * (this.nightmareMode ? 1.75 : 1.15);
        this.pitchVel += (Math.random() - 0.5) * bump * (this.nightmareMode ? 0.85 : 0.45);
      }
    }

    const kY = 54, dY = this.nightmareMode ? 5.8 : 7.2;
    this.suspVel += (-kY * this.suspY - dY * this.suspVel) * dt;
    this.suspY += this.suspVel * dt;

    const kR = 38, dR = this.nightmareMode ? 4.8 : 6.2;
    this.rollVel += (-kR * this.roll - dR * this.rollVel) * dt;
    this.roll += this.rollVel * dt;

    const kP = 42, dP = this.nightmareMode ? 5.4 : 6.8;
    this.pitchVel += (-kP * this.pitch - dP * this.pitchVel) * dt;
    this.pitch += this.pitchVel * dt;

    const vib = Math.sin(this.elapsed * 49) * ((this.nightmareMode ? 0.0055 : 0.0018) + (this.nightmareMode ? 0.006 : 0.0028) * speedFactor);
    this.cabinGroup.position.set(0, this.suspY * 0.085 + vib, 0);
    this.cabinGroup.rotation.set(this.pitch * 0.045, 0, this.roll * 0.065);

    // Steering micro-corrections (frantic panic sawing in Nightmare)
    const steerAngle = this.nightmareMode
      ? (Math.sin(this.elapsed * 9.5) * 0.24 + Math.sin(this.elapsed * 18.2) * 0.1) * speedFactor
      : (Math.sin(this.elapsed * 2.3) * 0.1 + Math.sin(this.elapsed * 5.7) * 0.035) * speedFactor;
    this.steeringWheel.rotation.z = steerAngle;

    // Dashboard holographic globe steady rotation (flickers when EW jammed)
    this.dashGlobe.rotation.y += dt * (this.ewJammed ? 0.25 : 0.75);
    if (this.ewJammed && this.dashSphereMat) {
      this.dashSphereMat.opacity = 0.18 + Math.abs(Math.sin(this.elapsed * 11)) * 0.26;
    }

    // Commander bandaged hand subtle sway with ride bump
    if (this.commanderHandGroup.visible) {
      this.commanderHandGroup.position.y = 1.07 + this.suspY * 0.025 + Math.sin(this.elapsed * 3.2) * 0.005;
      this.commanderHandGroup.rotation.z = 0.08 + this.roll * 0.08;
    }

    // 6. Impatient Driver "Out of Fuel / Idle" Head-Slap Animation (+ panicked glances in Nightmare)
    if (this.slapElapsed >= 0) {
      this.slapElapsed += dt;
      const st = this.slapElapsed;
      if (st < 0.28) {
        const p = st / 0.28;
        const ease = 1 - Math.pow(1 - p, 3);
        this.driverHead.rotation.y = -1.12 * ease;
        this.driverHead.rotation.x = 0.08 * ease;
        this.driverRightArm.rotation.set(-0.55 * ease, -0.55 * ease, 0.35 * ease);
      } else if (st < 0.44) {
        const p = (st - 0.28) / 0.16;
        this.driverHead.rotation.y = -1.18;
        this.driverRightArm.rotation.set(-0.35 + p * 0.55, -0.55 - p * 1.15, 0.35 - p * 0.3);
        if (!this.slapImpactFired && st >= 0.36) {
          this.slapImpactFired = true;
          this.slapJolt = 1.0;
          this.callbacks.onSlapImpact();
        }
      } else if (st < 0.92) {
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
    } else if (this.nightmareMode) {
      // Panicked driver scanning sky & windshield rapidly
      this.driverHead.rotation.y = Math.sin(this.elapsed * 4.4) * 0.42;
      this.driverHead.rotation.x = -0.14 + Math.sin(this.elapsed * 6.8) * 0.1;
    }

    // 7. iDroid / Physical Paper Map opening & closing animations
    this.updateMapAnimations(dt);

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

    const disposedGeos = new Set<THREE.BufferGeometry>();
    const disposedMats = new Set<THREE.Material>();
    this.scene.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const m = obj as THREE.Mesh;
        if (m.geometry && !disposedGeos.has(m.geometry)) {
          disposedGeos.add(m.geometry);
          m.geometry.dispose();
        }
        const mats = Array.isArray(m.material) ? m.material : [m.material];
        for (const mat of mats) {
          if (mat && !disposedMats.has(mat)) {
            disposedMats.add(mat);
            mat.dispose();
          }
        }
      }
    });
    for (const tex of this.extraTextures) {
      tex.dispose();
    }
    this.extraTextures = [];

    this.renderer.dispose();
    if (this.renderer.domElement.parentNode === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}

