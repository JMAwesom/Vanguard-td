import * as THREE from 'three';
import type { TowerType } from './types';

export type LobbyStationId = 'command_post' | 'armory' | 'contracts' | 'server_room' | 'forge' | 'motor_pool';

export interface LobbyStationDef {
  id: LobbyStationId;
  label: string;
  actionHint: string;
  x: number;
  z: number;
  /** Interaction radius from center (dais is wider) */
  interactRadius: number;
  /** Anchor height for floating diegetic prompt */
  promptY: number;
  /** Optional minimum account level */
  reqLevel?: number;
  accentHex: string;
}

export const LOBBY_STATIONS: LobbyStationDef[] = [
  {
    id: 'command_post',
    label: 'Command Post',
    actionHint: 'Open Global Operations Map',
    x: 0,
    z: 0,
    interactRadius: 6.9,
    promptY: 4.3,
    accentHex: '#48d1e8',
  },
  {
    id: 'armory',
    label: 'Armory & Loadout',
    actionHint: 'Configure Tower Loadout',
    x: -16,
    z: 0,
    interactRadius: 4.4,
    promptY: 2.9,
    accentHex: '#9ec278',
  },
  {
    id: 'contracts',
    label: 'Comms & Contracts',
    actionHint: 'Contracts & Unit Compare',
    x: 16,
    z: 0,
    interactRadius: 4.2,
    promptY: 2.9,
    reqLevel: 50,
    accentHex: '#f0ad42',
  },
  {
    id: 'server_room',
    label: 'Server Room',
    actionHint: 'Open Tactical Codex',
    x: 24.5,
    z: -7.5,
    interactRadius: 4.0,
    promptY: 2.9,
    accentHex: '#38bdf8',
  },
  {
    id: 'forge',
    label: 'Prototype Forge',
    actionHint: 'Access Prototype Forge',
    x: 15,
    z: -16,
    interactRadius: 5.2,
    promptY: 3.4,
    reqLevel: 75,
    accentHex: '#e07a5f',
  },
  {
    id: 'motor_pool',
    label: 'Motor Pool Garage',
    actionHint: 'Service Record & Sandbox',
    x: -15,
    z: -16,
    interactRadius: 5.2,
    promptY: 3.0,
    accentHex: '#c2ac7c',
  },
];

export interface LobbyActivePrompt {
  id: LobbyStationId;
  label: string;
  actionHint: string;
  reqLevel?: number;
  locked: boolean;
  screenX: number;
  screenY: number;
  visible: boolean;
}

export interface CommandLobbyCallbacks {
  onFootstep?: () => void;
  onPromptChange?: (prompt: LobbyActivePrompt | null) => void;
}

export interface CommandLobbyScene {
  group: THREE.Group;
  update: (
    dt: number,
    elapsed: number,
    camera: THREE.PerspectiveCamera,
    viewportW: number,
    viewportH: number,
    inputPaused: boolean
  ) => void;
  syncProfileState: (opts: {
    accountLevel: number;
    equippedTowers: TowerType[];
    activeBlueprint: 'cobalt_9' | 'headhunter' | 'vanguard_mech' | 'starbreaker';
    blueprintProgress: number;
    createTowerPreview?: (type: TowerType) => THREE.Object3D | null;
  }) => void;
  setKeys: (keys: Set<string>) => void;
  handlePointerClickWorld: (raycaster: THREE.Raycaster) => LobbyStationId | null;
  addCameraOrbit: (deltaYaw: number, deltaPitch: number) => void;
  addCameraZoom: (delta: number) => void;
  focusStation: (stationId: LobbyStationId | null) => void;
  getNearestStation: () => LobbyStationDef | null;
  /** Low: fewer patrol NPCs, no weld sparks, no exterior convoy/aircraft. */
  setQuality: (q: 'high' | 'low') => void;
  /** Progressive HQ damage driven by reached/selected threat tier (Elite / Nightmare). */
  setDamageState: (state: 'normal' | 'elite' | 'nightmare') => void;
  getCommanderPos: () => { x: number; z: number; yaw: number };
  resetCommander: () => void;
  triggerDeployDriveOff: (onDone: () => void) => void;
  dispose: () => void;
}

interface AABB {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}

interface NpcActor {
  root: THREE.Group;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  leftLeg: THREE.Group;
  rightLeg: THREE.Group;
  head: THREE.Group;
  mode: 'patrol' | 'seated' | 'idle' | 'converse' | 'mechanic';
  waypoints?: { x: number; z: number }[];
  wpIndex?: number;
  speed?: number;
  phase: number;
}

const _vA = new THREE.Vector3();
const _vB = new THREE.Vector3();
const _camGoal = new THREE.Vector3();
const _camLook = new THREE.Vector3();
const _dummy = new THREE.Object3D();
const _tint = new THREE.Color();

function makeSignTexture(
  title: string,
  subtitle: string,
  accent: string,
  bg = '#1b211a',
  border = '#9a8458'
): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 160;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 512, 160);

  // Subtle steel rivets and stripe
  ctx.fillStyle = '#242b23';
  ctx.fillRect(6, 6, 500, 148);
  ctx.fillStyle = accent;
  ctx.fillRect(6, 6, 500, 12);
  ctx.strokeStyle = border;
  ctx.lineWidth = 4;
  ctx.strokeRect(4, 4, 504, 152);

  // Hazard corner ticks
  ctx.fillStyle = accent;
  ctx.fillRect(16, 134, 48, 8);
  ctx.fillRect(448, 134, 48, 8);

  // Corner rivets
  ctx.fillStyle = '#6c7369';
  for (const [rx, ry] of [
    [18, 30],
    [494, 30],
    [18, 138],
    [494, 138],
  ]) {
    ctx.beginPath();
    ctx.arc(rx, ry, 4, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.fillStyle = '#ede7d5';
  ctx.font = 'bold 42px "Arial Narrow", Impact, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(title.toUpperCase(), 256, 72);

  ctx.fillStyle = accent;
  ctx.font = 'bold 20px monospace';
  ctx.fillText(subtitle.toUpperCase(), 256, 118);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function makeFloorGridTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#2d3330';
  ctx.fillRect(0, 0, 512, 512);

  // Subtle steel plate grain
  for (let i = 0; i < 650; i++) {
    const x = (i * 73) % 512;
    const y = (i * 197) % 512;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.025)' : 'rgba(0,0,0,0.04)';
    ctx.fillRect(x, y, 22, 2);
  }
  ctx.strokeStyle = 'rgba(130, 145, 130, 0.16)';
  ctx.lineWidth = 2;
  for (let p = 0; p <= 512; p += 128) {
    ctx.beginPath();
    ctx.moveTo(p, 0);
    ctx.lineTo(p, 512);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, p);
    ctx.lineTo(512, p);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(20, 24, 22, 0.35)';
  ctx.lineWidth = 3;
  ctx.strokeRect(2, 2, 508, 508);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(12, 10);
  tex.anisotropy = 8;
  return tex;
}

function makeHazardTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 64;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#23231d';
  ctx.fillRect(0, 0, 256, 64);
  ctx.fillStyle = '#d99026';
  for (let x = -64; x < 320; x += 48) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x + 24, 0);
    ctx.lineTo(x - 16, 64);
    ctx.lineTo(x - 40, 64);
    ctx.closePath();
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = 4;
  return tex;
}

function makeThreatBoardTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 384;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#0f1614';
  ctx.fillRect(0, 0, 1024, 384);

  // Subtle radar grid
  ctx.strokeStyle = 'rgba(72, 209, 232, 0.14)';
  ctx.lineWidth = 1;
  for (let x = 0; x <= 1024; x += 48) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 384);
    ctx.stroke();
  }
  for (let y = 0; y <= 384; y += 48) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(1024, y);
    ctx.stroke();
  }

  ctx.strokeStyle = '#9a8458';
  ctx.lineWidth = 6;
  ctx.strokeRect(8, 8, 1008, 368);

  // Header
  ctx.fillStyle = '#1f2822';
  ctx.fillRect(14, 14, 996, 62);
  ctx.fillStyle = '#f0ad42';
  ctx.font = 'bold 34px "Arial Narrow", Impact, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('GLOBAL THREAT LEVEL · DEFCON 3', 38, 56);
  ctx.textAlign = 'right';
  ctx.fillStyle = '#48d1e8';
  ctx.font = 'bold 22px monospace';
  ctx.fillText('SECTOR HQ · 47TH TACTICAL', 986, 54);

  // 3 Front cards
  const fronts = [
    { name: 'EUROPE', level: 'ELEVATED', color: '#f0ad42', x: 38 },
    { name: 'ASIA-PACIFIC', level: 'HIGH', color: '#e07a5f', x: 364 },
    { name: 'HEARTLAND', level: 'CRITICAL', color: '#e0524c', x: 690 },
  ];
  for (const f of fronts) {
    ctx.fillStyle = '#18211d';
    ctx.fillRect(f.x, 102, 296, 152);
    ctx.strokeStyle = f.color;
    ctx.lineWidth = 3;
    ctx.strokeRect(f.x, 102, 296, 152);
    ctx.fillStyle = '#ede7d5';
    ctx.font = 'bold 26px "Arial Narrow", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(f.name, f.x + 20, 146);
    ctx.fillStyle = f.color;
    ctx.font = 'bold 28px monospace';
    ctx.fillText(f.level, f.x + 20, 198);
    ctx.fillStyle = '#2c3832';
    ctx.fillRect(f.x + 20, 218, 256, 14);
    ctx.fillStyle = f.color;
    ctx.fillRect(f.x + 20, 218, f.level === 'CRITICAL' ? 236 : f.level === 'HIGH' ? 186 : 128, 14);
  }

  // Bottom readout
  ctx.fillStyle = '#b6c9b4';
  ctx.font = 'bold 20px monospace';
  ctx.textAlign = 'left';
  ctx.fillText('ACTIVE FRONTS: 03   |   AIRSPACE: MONITORED   |   CONVOYS: ONLINE', 38, 326);
  ctx.textAlign = 'right';
  ctx.fillStyle = '#9ec278';
  ctx.fillText('UPLINK LOCKED', 986, 326);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function makeCorkboardTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#6c5238';
  ctx.fillRect(0, 0, 512, 256);
  ctx.strokeStyle = '#3b2c1d';
  ctx.lineWidth = 10;
  ctx.strokeRect(5, 5, 502, 246);

  // Dossier sheets
  const sheets = [
    [28, 26, 108, 128, '#e3dcc5'],
    [164, 34, 128, 106, '#d6ceb2'],
    [324, 24, 152, 134, '#e8e0c7'],
    [94, 162, 118, 72, '#dfd7be'],
    [262, 164, 162, 68, '#d4ccb0'],
  ] as const;
  for (const [x, y, w, h, col] of sheets) {
    ctx.fillStyle = col;
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = '#3a342a';
    ctx.fillRect(x + 12, y + 18, w - 24, 6);
    ctx.fillRect(x + 12, y + 32, w - 38, 4);
    ctx.fillRect(x + 12, y + 44, w - 30, 4);
    // Red pushpin
    ctx.fillStyle = '#c43e38';
    ctx.beginPath();
    ctx.arc(x + w / 2, y + 8, 5, 0, Math.PI * 2);
    ctx.fill();
  }
  // Red intel yarn
  ctx.strokeStyle = '#b9342d';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(82, 34);
  ctx.lineTo(228, 42);
  ctx.lineTo(400, 32);
  ctx.moveTo(228, 42);
  ctx.lineTo(153, 170);
  ctx.lineTo(343, 172);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function makeHologramWorldTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#072a33';
  ctx.fillRect(0, 0, 512, 256);

  // Graticule grid
  ctx.strokeStyle = 'rgba(72, 209, 232, 0.25)';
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

  // Stylized landmass silhouettes
  ctx.fillStyle = 'rgba(92, 230, 248, 0.58)';
  const blobs = [
    [108, 92, 58, 40],
    [152, 168, 30, 44],
    [256, 76, 48, 28],
    [262, 134, 34, 46],
    [352, 86, 68, 36],
    [408, 174, 34, 22],
  ];
  for (const [bx, by, rx, ry] of blobs) {
    ctx.beginPath();
    ctx.ellipse(bx, by, rx, ry, 0.15, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function buildCommandLobbyScene(callbacks: CommandLobbyCallbacks = {}): CommandLobbyScene {
  const group = new THREE.Group();
  group.name = 'command_base_lobby';

  const geos: THREE.BufferGeometry[] = [];
  const mats: THREE.Material[] = [];
  const texs: THREE.Texture[] = [];
  const tGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    geos.push(g);
    return g;
  };
  const tMat = <T extends THREE.Material>(m: T): T => {
    mats.push(m);
    return m;
  };
  const tTex = <T extends THREE.Texture>(t: T): T => {
    texs.push(t);
    return t;
  };

  // Shared PBR Materials (military matte olive/gunmetal/coyote/steel)
  const floorTex = tTex(makeFloorGridTexture());
  const hazardTex = tTex(makeHazardTexture());
  const floorMat = tMat(new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.72, metalness: 0.25 }));
  const daisMat = tMat(new THREE.MeshStandardMaterial({ color: 0x3a4042, roughness: 0.55, metalness: 0.55 }));
  const steelMat = tMat(new THREE.MeshStandardMaterial({ color: 0x2c3336, roughness: 0.48, metalness: 0.65 }));
  const darkMetalMat = tMat(new THREE.MeshStandardMaterial({ color: 0x1b2022, roughness: 0.42, metalness: 0.72 }));
  const oliveMat = tMat(new THREE.MeshStandardMaterial({ color: 0x454f39, roughness: 0.78, metalness: 0.12 }));
  const coyoteMat = tMat(new THREE.MeshStandardMaterial({ color: 0x8f7a52, roughness: 0.8, metalness: 0.08 }));
  const wallMat = tMat(new THREE.MeshStandardMaterial({ color: 0x373e39, roughness: 0.84, metalness: 0.14 }));
  const pillarMat = tMat(new THREE.MeshStandardMaterial({ color: 0x292f31, roughness: 0.58, metalness: 0.45 }));
  const hazardMat = tMat(new THREE.MeshStandardMaterial({ map: hazardTex, roughness: 0.68, metalness: 0.18 }));
  const amberGlowMat = tMat(
    new THREE.MeshStandardMaterial({ color: 0xf0ad42, emissive: 0xd99026, emissiveIntensity: 1.6, roughness: 0.25 })
  );
  const cyanGlowMat = tMat(
    new THREE.MeshStandardMaterial({ color: 0x5ce6f8, emissive: 0x27b9d4, emissiveIntensity: 1.5, roughness: 0.2 })
  );
  const greenGlowMat = tMat(
    new THREE.MeshStandardMaterial({ color: 0x9ec278, emissive: 0x5f8f3d, emissiveIntensity: 1.4, roughness: 0.25 })
  );
  const redGlowMat = tMat(
    new THREE.MeshStandardMaterial({ color: 0xe0524c, emissive: 0xb92b24, emissiveIntensity: 1.6, roughness: 0.25 })
  );
  const glassMat = tMat(
    new THREE.MeshStandardMaterial({
      color: 0x84b5c9,
      roughness: 0.12,
      metalness: 0.35,
      transparent: true,
      opacity: 0.22,
      depthWrite: false,
    })
  );

  // Lighting rig (balanced warm key + cool hemi fill + subtle zone lights)
  const hemi = new THREE.HemisphereLight(0xaec6d8, 0x34362d, 0.85);
  group.add(hemi);
  const sun = new THREE.DirectionalLight(0xfff0d4, 1.45);
  sun.position.set(18, 34, 24);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.camera.left = -36;
  sun.shadow.camera.right = 36;
  sun.shadow.camera.top = 34;
  sun.shadow.camera.bottom = -34;
  sun.shadow.camera.near = 2;
  sun.shadow.camera.far = 90;
  sun.shadow.bias = -0.0005;
  sun.shadow.normalBias = 0.025;
  group.add(sun);

  const atriumLight = new THREE.PointLight(0x48d1e8, 12, 22, 1.5);
  atriumLight.position.set(0, 6.2, 0);
  group.add(atriumLight);
  const armoryLight = new THREE.PointLight(0x9ec278, 9, 18, 1.5);
  armoryLight.position.set(-16, 5.4, 0);
  group.add(armoryLight);
  const intelLight = new THREE.PointLight(0xf0ad42, 9, 18, 1.5);
  intelLight.position.set(16, 5.4, 0);
  group.add(intelLight);
  const forgeLight = new THREE.PointLight(0xff7a45, 11, 20, 1.5);
  forgeLight.position.set(15, 5.2, -16);
  group.add(forgeLight);
  const hangarLight = new THREE.PointLight(0xfff2dc, 10, 24, 1.4);
  hangarLight.position.set(-15, 6.8, -16);
  group.add(hangarLight);

  // Track static collision boxes (inside the 60m x 50m compound)
  const colliders: AABB[] = [];
  const addCollider = (cx: number, cz: number, w: number, d: number) => {
    colliders.push({ minX: cx - w / 2, maxX: cx + w / 2, minZ: cz - d / 2, maxZ: cz + d / 2 });
  };

  let blobShadowMat: THREE.MeshBasicMaterial | null = null;
  let blobShadowGeo: THREE.PlaneGeometry | null = null;
  // Helper: Composite Tactical R6 Humanoid NPC / Commander
  const makeSoldierRig = (
    suitHex: number,
    vestHex: number,
    helmetHex: number,
    visorHex = 0x48d1e8
  ): NpcActor & { headLookTarget?: THREE.Vector3 } => {
    const root = new THREE.Group();
    const suitMat = tMat(new THREE.MeshStandardMaterial({ color: suitHex, roughness: 0.82, metalness: 0.08 }));
    const vestMat = tMat(new THREE.MeshStandardMaterial({ color: vestHex, roughness: 0.72, metalness: 0.2 }));
    const helmMat = tMat(new THREE.MeshStandardMaterial({ color: helmetHex, roughness: 0.65, metalness: 0.28 }));
    const skinMat = tMat(new THREE.MeshStandardMaterial({ color: 0xd4a984, roughness: 0.75, metalness: 0.02 }));
    const bootMat = tMat(new THREE.MeshStandardMaterial({ color: 0x1e2022, roughness: 0.85, metalness: 0.1 }));
    const visorMat = tMat(
      new THREE.MeshStandardMaterial({ color: visorHex, emissive: visorHex, emissiveIntensity: 0.9, roughness: 0.2 })
    );

    const makeLeg = (sx: number) => {
      const leg = new THREE.Group();
      leg.position.set(sx, 0.78, 0);
      const thigh = new THREE.Mesh(tGeo(new THREE.BoxGeometry(0.24, 0.62, 0.26)), suitMat);
      thigh.position.y = -0.31;
      thigh.castShadow = true;
      leg.add(thigh);
      const boot = new THREE.Mesh(tGeo(new THREE.BoxGeometry(0.26, 0.22, 0.34)), bootMat);
      boot.position.set(0, -0.67, 0.04);
      boot.castShadow = true;
      leg.add(boot);
      return leg;
    };
    const leftLeg = makeLeg(-0.15);
    const rightLeg = makeLeg(0.15);
    root.add(leftLeg, rightLeg);

    // Torso + tactical vest + belt + backpack
    const torso = new THREE.Mesh(tGeo(new THREE.BoxGeometry(0.58, 0.68, 0.32)), suitMat);
    torso.position.y = 1.12;
    torso.castShadow = true;
    root.add(torso);
    const vest = new THREE.Mesh(tGeo(new THREE.BoxGeometry(0.62, 0.52, 0.38)), vestMat);
    vest.position.y = 1.16;
    vest.castShadow = true;
    root.add(vest);
    const belt = new THREE.Mesh(tGeo(new THREE.BoxGeometry(0.6, 0.1, 0.36)), bootMat);
    belt.position.y = 0.82;
    root.add(belt);
    const pack = new THREE.Mesh(tGeo(new THREE.BoxGeometry(0.42, 0.46, 0.18)), vestMat);
    pack.position.set(0, 1.16, -0.26);
    pack.castShadow = true;
    root.add(pack);

    const makeArm = (sx: number) => {
      const arm = new THREE.Group();
      arm.position.set(sx, 1.38, 0);
      const pauldron = new THREE.Mesh(tGeo(new THREE.BoxGeometry(0.26, 0.18, 0.28)), vestMat);
      pauldron.position.y = -0.02;
      arm.add(pauldron);
      const sleeve = new THREE.Mesh(tGeo(new THREE.BoxGeometry(0.2, 0.52, 0.22)), suitMat);
      sleeve.position.y = -0.28;
      sleeve.castShadow = true;
      arm.add(sleeve);
      const glove = new THREE.Mesh(tGeo(new THREE.BoxGeometry(0.18, 0.14, 0.18)), bootMat);
      glove.position.y = -0.56;
      arm.add(glove);
      return arm;
    };
    const leftArm = makeArm(-0.39);
    const rightArm = makeArm(0.39);
    root.add(leftArm, rightArm);

    const head = new THREE.Group();
    head.position.set(0, 1.54, 0);
    const skull = new THREE.Mesh(tGeo(new THREE.BoxGeometry(0.36, 0.36, 0.36)), skinMat);
    skull.position.y = 0.18;
    skull.castShadow = true;
    head.add(skull);
    const helmet = new THREE.Mesh(tGeo(new THREE.BoxGeometry(0.42, 0.24, 0.44)), helmMat);
    helmet.position.set(0, 0.28, -0.01);
    helmet.castShadow = true;
    head.add(helmet);
    const visor = new THREE.Mesh(tGeo(new THREE.BoxGeometry(0.34, 0.09, 0.05)), visorMat);
    visor.position.set(0, 0.2, 0.18);
    head.add(visor);
    root.add(head);

    // Soft dark contact shadow so nobody floats over the floor tiles (works even with real shadows off)
    if (!blobShadowMat) {
      const c = document.createElement('canvas');
      c.width = c.height = 64;
      const cx = c.getContext('2d')!;
      const grad = cx.createRadialGradient(32, 32, 4, 32, 32, 31);
      grad.addColorStop(0, 'rgba(0,0,0,0.62)');
      grad.addColorStop(0.6, 'rgba(0,0,0,0.3)');
      grad.addColorStop(1, 'rgba(0,0,0,0)');
      cx.fillStyle = grad;
      cx.fillRect(0, 0, 64, 64);
      blobShadowMat = tMat(
        new THREE.MeshBasicMaterial({ map: tTex(new THREE.CanvasTexture(c)), transparent: true, depthWrite: false })
      );
      blobShadowGeo = tGeo(new THREE.PlaneGeometry(1.5, 1.5));
    }
    const blob = new THREE.Mesh(blobShadowGeo!, blobShadowMat);
    blob.rotation.x = -Math.PI / 2;
    blob.position.y = 0.025;
    blob.renderOrder = 1;
    root.add(blob);

    return { root, leftArm, rightArm, leftLeg, rightLeg, head, mode: 'idle', phase: Math.random() * 6.28 };
  };

  // =========================================================================
  // MAIN 60m x 50m FLOOR, WALLS, WINDOWS & ROOF TRUSSES
  // =========================================================================
  const floor = new THREE.Mesh(tGeo(new THREE.PlaneGeometry(60, 50)), floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  group.add(floor);

  // Subtle contact-grounding path stripes connecting Atrium to each wing
  const makeCorridorLine = (x: number, z: number, w: number, d: number, color: number) => {
    const m = tMat(
      new THREE.MeshStandardMaterial({
        color,
        roughness: 0.7,
        metalness: 0.15,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
      })
    );
    const strip = new THREE.Mesh(tGeo(new THREE.PlaneGeometry(w, d)), m);
    strip.rotation.x = -Math.PI / 2;
    strip.position.set(x, 0.015, z);
    strip.receiveShadow = true;
    group.add(strip);
  };
  makeCorridorLine(-10, 0, 11, 0.35, 0x9ec278); // West Armory guide
  makeCorridorLine(10, 0, 11, 0.35, 0xf0ad42); // East Intel guide
  makeCorridorLine(9, -10, 0.35, 11, 0xe07a5f); // NE Forge guide
  makeCorridorLine(-9, -10, 0.35, 11, 0xc2ac7c); // NW Hangar guide
  makeCorridorLine(0, 11, 0.35, 16, 0x48d1e8); // South entrance spine

  // Perimeter Walls (60m wide: X in [-30, 30], 50m deep: Z in [-25, 25])
  const addWallSeg = (cx: number, cy: number, cz: number, w: number, h: number, d: number, mat = wallMat, collide = true) => {
    const mesh = new THREE.Mesh(tGeo(new THREE.BoxGeometry(w, h, d)), mat);
    mesh.position.set(cx, cy, cz);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    group.add(mesh);
    if (collide) addCollider(cx, cz, w, d);
    return mesh;
  };

  // South wall (solid lower + wide glass observation window)
  addWallSeg(0, 1.0, 25, 60, 2.0, 0.9, steelMat);
  addWallSeg(0, 5.2, 25, 60, 4.4, 0.18, glassMat, false);
  addWallSeg(0, 8.2, 25, 60, 1.6, 0.9, wallMat, false);

  // North wall: Left (-30..-6) open hangar bay doors, Center (-6..+6) Threat Wall + windows, Right (+6..+30) Forge perimeter
  addWallSeg(-27.5, 4.5, -25, 5, 9, 0.9);
  addWallSeg(-15, 8.2, -25, 20, 1.8, 1.2, steelMat, false); // Hangar door header
  addWallSeg(-15, 7.25, -24.5, 20, 0.32, 0.4, hazardMat, false);
  // Center North back wall behind Threat Display
  addWallSeg(0, 4.5, -25, 12.5, 9, 0.9, wallMat);
  // Right North wall with observation glass
  addWallSeg(18, 1.1, -25, 24, 2.2, 0.9, steelMat);
  addWallSeg(18, 4.8, -25, 24, 5.2, 0.18, glassMat, false);
  addWallSeg(18, 8.2, -25, 24, 1.6, 0.9, wallMat, false);

  // West & East perimeter walls with reinforced glass windows
  addWallSeg(-30, 1.1, 0, 0.9, 2.2, 50, steelMat);
  addWallSeg(-30, 4.8, 0, 0.18, 5.2, 46, glassMat, false);
  addWallSeg(-30, 8.2, 0, 0.9, 1.6, 50, wallMat, false);

  addWallSeg(30, 1.1, 0, 0.9, 2.2, 50, steelMat);
  addWallSeg(30, 4.8, 0, 0.18, 5.2, 46, glassMat, false);
  addWallSeg(30, 8.2, 0, 0.9, 1.6, 50, wallMat, false);

  // Structural corner & divider columns
  const colPositions = [
    [-29, -24],
    [-6, -24],
    [6, -24],
    [29, -24],
    [-29, -8],
    [-29, 8],
    [-29, 24],
    [29, -8],
    [29, 8],
    [29, 24],
    [-8, -8],
    [8, -8],
    [-8, 12],
    [8, 12],
  ];
  for (const [px, pz] of colPositions) {
    const col = new THREE.Mesh(tGeo(new THREE.BoxGeometry(0.95, 9.0, 0.95)), pillarMat);
    col.position.set(px, 4.5, pz);
    col.castShadow = true;
    col.receiveShadow = true;
    group.add(col);
    const band = new THREE.Mesh(tGeo(new THREE.BoxGeometry(1.02, 0.35, 1.02)), oliveMat);
    band.position.set(px, 1.5, pz);
    group.add(band);
    if (Math.abs(px) < 28 && Math.abs(pz) < 23) {
      addCollider(px, pz, 1.05, 1.05);
    }
  }

  // Overhead open steel roof trusses (gives authentic interior framing while letting daylight through)
  for (let z = -20; z <= 20; z += 10) {
    const beam = new THREE.Mesh(tGeo(new THREE.BoxGeometry(59.6, 0.48, 0.52)), darkMetalMat);
    beam.position.set(0, 8.85, z);
    group.add(beam);
  }
  for (let x = -20; x <= 20; x += 20) {
    const beam = new THREE.Mesh(tGeo(new THREE.BoxGeometry(0.45, 0.42, 49.4)), darkMetalMat);
    beam.position.set(x, 8.95, 0);
    group.add(beam);
  }

  // Signpost helper mounted above each station
  const addZoneSign = (
    x: number,
    y: number,
    z: number,
    rotY: number,
    title: string,
    subtitle: string,
    accent: string
  ) => {
    const tex = tTex(makeSignTexture(title, subtitle, accent));
    const mat = tMat(new THREE.MeshBasicMaterial({ map: tex }));
    const board = new THREE.Mesh(tGeo(new THREE.BoxGeometry(5.6, 1.65, 0.16)), darkMetalMat);
    board.position.set(x, y, z);
    board.rotation.y = rotY;
    const face = new THREE.Mesh(tGeo(new THREE.PlaneGeometry(5.4, 1.5)), mat);
    face.position.z = 0.085;
    board.add(face);
    const back = new THREE.Mesh(tGeo(new THREE.PlaneGeometry(5.4, 1.5)), mat);
    back.position.z = -0.085;
    back.rotation.y = Math.PI;
    board.add(back);
    group.add(board);
    return board;
  };

  // Floor interaction rings for each station (highlight brightly when Commander is close!)
  const stationRings = new Map<LobbyStationId, { mesh: THREE.Mesh; mat: THREE.MeshBasicMaterial }>();
  for (const st of LOBBY_STATIONS) {
    const ringMat = tMat(
      new THREE.MeshBasicMaterial({
        color: st.accentHex,
        transparent: true,
        opacity: 0.28,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    );
    const rOuter = st.id === 'command_post' ? 5.2 : 2.9;
    const ring = new THREE.Mesh(tGeo(new THREE.RingGeometry(rOuter - 0.14, rOuter, 48)), ringMat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(st.x, 0.03, st.z);
    group.add(ring);
    stationRings.set(st.id, { mesh: ring, mat: ringMat });
  }

  // Click-to-move destination indicator ring
  const moveTargetRingMat = tMat(
    new THREE.MeshBasicMaterial({
      color: 0xf0ad42,
      transparent: true,
      opacity: 0.0,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
  );
  const moveTargetRing = new THREE.Mesh(tGeo(new THREE.RingGeometry(0.32, 0.48, 28)), moveTargetRingMat);
  moveTargetRing.rotation.x = -Math.PI / 2;
  moveTargetRing.position.y = 0.04;
  group.add(moveTargetRing);

  // =========================================================================
  // ZONE 1: CENTER ATRIUM — HOLOGRAPHIC COMMAND POST (X: 0, Z: 0)
  // =========================================================================
  const dais = new THREE.Mesh(tGeo(new THREE.CylinderGeometry(4.5, 4.9, 0.45, 32)), daisMat);
  dais.position.set(0, 0.225, 0);
  dais.receiveShadow = true;
  dais.castShadow = true;
  group.add(dais);
  const daisRim = new THREE.Mesh(tGeo(new THREE.TorusGeometry(4.55, 0.08, 12, 48)), cyanGlowMat);
  daisRim.rotation.x = Math.PI / 2;
  daisRim.position.set(0, 0.45, 0);
  group.add(daisRim);

  // War Table pedestal on the dais
  const warTable = new THREE.Mesh(tGeo(new THREE.CylinderGeometry(2.1, 2.35, 0.95, 12)), steelMat);
  warTable.position.set(0, 0.92, 0);
  warTable.castShadow = true;
  warTable.receiveShadow = true;
  group.add(warTable);
  const warTableRing = new THREE.Mesh(tGeo(new THREE.TorusGeometry(2.05, 0.06, 10, 32)), cyanGlowMat);
  warTableRing.rotation.x = Math.PI / 2;
  warTableRing.position.set(0, 1.4, 0);
  group.add(warTableRing);

  // Holographic 3D Earth Globe floating above the War Table
  const holoGroup = new THREE.Group();
  holoGroup.position.set(0, 2.95, 0);
  const globeTex = tTex(makeHologramWorldTexture());
  const globeMat = tMat(
    new THREE.MeshBasicMaterial({
      map: globeTex,
      color: 0x5ce6f8,
      transparent: true,
      opacity: 0.72,
    })
  );
  const globe = new THREE.Mesh(tGeo(new THREE.SphereGeometry(1.18, 28, 20)), globeMat);
  holoGroup.add(globe);
  const globeWire = new THREE.Mesh(
    tGeo(new THREE.SphereGeometry(1.22, 18, 12)),
    tMat(new THREE.MeshBasicMaterial({ color: 0x48d1e8, wireframe: true, transparent: true, opacity: 0.28 }))
  );
  holoGroup.add(globeWire);

  // 3 Theater Beacons on the holographic globe (Europe, Asia-Pacific, Heartland)
  const beaconCoords = [
    { lat: 46, lon: 12, color: 0xf0ad42 }, // Europe
    { lat: 24, lon: 112, color: 0xe07a5f }, // Asia-Pacific
    { lat: 36, lon: -104, color: 0xe0524c }, // Heartland
  ];
  for (const b of beaconCoords) {
    const phi = THREE.MathUtils.degToRad(90 - b.lat);
    const theta = THREE.MathUtils.degToRad(b.lon + 180);
    const pin = new THREE.Mesh(
      tGeo(new THREE.SphereGeometry(0.11, 10, 10)),
      tMat(new THREE.MeshBasicMaterial({ color: b.color }))
    );
    pin.position.set(
      -1.26 * Math.sin(phi) * Math.cos(theta),
      1.26 * Math.cos(phi),
      1.26 * Math.sin(phi) * Math.sin(theta)
    );
    holoGroup.add(pin);
  }
  const holoOrbitA = new THREE.Mesh(
    tGeo(new THREE.TorusGeometry(1.58, 0.025, 8, 48)),
    tMat(new THREE.MeshBasicMaterial({ color: 0x48d1e8, transparent: true, opacity: 0.65 }))
  );
  holoOrbitA.rotation.x = Math.PI / 2.6;
  holoGroup.add(holoOrbitA);
  const holoOrbitB = new THREE.Mesh(
    tGeo(new THREE.TorusGeometry(1.75, 0.018, 8, 48)),
    tMat(new THREE.MeshBasicMaterial({ color: 0xf0ad42, transparent: true, opacity: 0.45 }))
  );
  holoOrbitB.rotation.set(Math.PI / 3, Math.PI / 4, 0);
  holoGroup.add(holoOrbitB);
  group.add(holoGroup);

  // Overhead suspended tactical ring lights
  const suspRing = new THREE.Mesh(tGeo(new THREE.TorusGeometry(4.8, 0.14, 12, 48)), darkMetalMat);
  suspRing.rotation.x = Math.PI / 2;
  suspRing.position.set(0, 7.6, 0);
  group.add(suspRing);
  const suspGlow = new THREE.Mesh(tGeo(new THREE.TorusGeometry(4.65, 0.06, 8, 48)), cyanGlowMat);
  suspGlow.rotation.x = Math.PI / 2;
  suspGlow.position.set(0, 7.48, 0);
  group.add(suspGlow);
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2 + Math.PI / 4;
    const cable = new THREE.Mesh(tGeo(new THREE.CylinderGeometry(0.03, 0.03, 2.7, 6)), darkMetalMat);
    cable.position.set(Math.cos(a) * 4.8, 8.95, Math.sin(a) * 4.8);
    group.add(cable);
  }

  // Threat Level wall display behind the Command Post (mounted on North center wall)
  const threatTex = tTex(makeThreatBoardTexture());
  const threatFrame = new THREE.Mesh(tGeo(new THREE.BoxGeometry(11.4, 4.4, 0.28)), darkMetalMat);
  threatFrame.position.set(0, 4.8, -24.4);
  const threatScreen = new THREE.Mesh(
    tGeo(new THREE.PlaneGeometry(10.8, 4.0)),
    tMat(new THREE.MeshBasicMaterial({ map: threatTex }))
  );
  threatScreen.position.z = 0.15;
  threatFrame.add(threatScreen);
  group.add(threatFrame);

  addZoneSign(0, 4.9, 0.1, 0, 'COMMAND POST', '[E] GLOBAL OPERATIONS MAP', '#48d1e8');

  // 4 Seated Staff Analysts typing at curved monitor desks around the dais
  const npcs: NpcActor[] = [];
  for (let i = 0; i < 4; i++) {
    const angle = (i * Math.PI) / 2 + Math.PI / 4;
    const dx = Math.cos(angle) * 3.15;
    const dz = Math.sin(angle) * 3.15;
    const desk = new THREE.Mesh(tGeo(new THREE.BoxGeometry(1.7, 0.72, 0.75)), steelMat);
    desk.position.set(dx, 0.81, dz);
    desk.rotation.y = Math.atan2(-dx, -dz);
    desk.castShadow = true;
    group.add(desk);
    const mon = new THREE.Mesh(
      tGeo(new THREE.BoxGeometry(1.1, 0.5, 0.08)),
      tMat(new THREE.MeshStandardMaterial({ color: 0x0c242b, emissive: 0x26a5bd, emissiveIntensity: 0.7 }))
    );
    mon.position.set(0, 0.62, -0.18);
    desk.add(mon);

    const analyst = makeSoldierRig(0x3a4a42, 0x2a312c, 0x2b3035, 0x5ce6f8);
    analyst.mode = 'seated';
    analyst.phase = i * 1.4;
    analyst.root.position.set(Math.cos(angle) * 3.65, 0.16, Math.sin(angle) * 3.65);
    analyst.root.rotation.y = Math.atan2(-dx, -dz);
    analyst.leftLeg.rotation.x = -Math.PI / 2;
    analyst.rightLeg.rotation.x = -Math.PI / 2;
    group.add(analyst.root);
    npcs.push(analyst);
  }

  // =========================================================================
  // ZONE 2: WEST WING — ENCLOSED ARMORY & QUARTERMASTER (X: -16, Z: 0)
  // =========================================================================
  const wallPanelMat = tMat(new THREE.MeshStandardMaterial({ color: 0x3b4146, roughness: 0.78, metalness: 0.25 }));
  const corrWallMat = tMat(new THREE.MeshStandardMaterial({ color: 0x2e3439, roughness: 0.82, metalness: 0.32 }));
  const roofDeckMat = tMat(new THREE.MeshStandardMaterial({ color: 0x222629, roughness: 0.85, metalness: 0.22 }));

  // Armory room walls (West backdrop + North/South side partitions + fascia overhang)
  const armoryWallN = new THREE.Mesh(tGeo(new THREE.BoxGeometry(11.5, 5.8, 0.4)), wallPanelMat);
  armoryWallN.position.set(-23.2, 2.9, -9.2);
  const armoryWallS = new THREE.Mesh(tGeo(new THREE.BoxGeometry(11.5, 5.8, 0.4)), wallPanelMat);
  armoryWallS.position.set(-23.2, 2.9, 9.2);
  const armoryRoof = new THREE.Mesh(tGeo(new THREE.BoxGeometry(12.2, 0.38, 19.0)), roofDeckMat);
  armoryRoof.position.set(-23.2, 5.95, 0);
  const armoryFascia = new THREE.Mesh(tGeo(new THREE.BoxGeometry(0.45, 0.95, 19.0)), steelMat);
  armoryFascia.position.set(-17.3, 5.65, 0);
  group.add(armoryWallN, armoryWallS, armoryRoof, armoryFascia);
  addCollider(-23.2, -9.2, 11.6, 0.6);
  addCollider(-23.2, 9.2, 11.6, 0.6);

  // Wall-mounted sign tucked cleanly onto the Armory fascia (no mid-air hovering!)
  addZoneSign(-28.75, 4.65, 0, Math.PI / 2, 'ARMORY & QUARTERMASTER', '[E] SHOP & INVENTORY', '#9ec278');

  // Service counter behind Armory terminal
  const armoryCounter = new THREE.Mesh(tGeo(new THREE.BoxGeometry(0.95, 1.08, 6.2)), darkMetalMat);
  armoryCounter.position.set(-20.2, 0.54, 0);
  armoryCounter.castShadow = true;
  const armoryCounterTop = new THREE.Mesh(tGeo(new THREE.BoxGeometry(1.15, 0.12, 6.4)), coyoteMat);
  armoryCounterTop.position.set(-20.2, 1.12, 0);
  group.add(armoryCounter, armoryCounterTop);

  // Illuminated weapon racks along the West wall
  for (const rz of [-5.5, 0, 5.5]) {
    const rack = new THREE.Mesh(tGeo(new THREE.BoxGeometry(1.2, 3.6, 3.8)), steelMat);
    rack.position.set(-28.4, 1.8, rz);
    rack.castShadow = true;
    group.add(rack);
    const rackGlow = new THREE.Mesh(tGeo(new THREE.BoxGeometry(0.1, 3.0, 3.4)), greenGlowMat);
    rackGlow.position.set(-27.78, 1.9, rz);
    group.add(rackGlow);
    // Rifle silhouettes mounted on rack
    for (let g = -1; g <= 1; g++) {
      const gun = new THREE.Mesh(tGeo(new THREE.BoxGeometry(0.18, 0.25, 2.2)), darkMetalMat);
      gun.position.set(-27.58, 1.7 + g * 0.72, rz);
      group.add(gun);
    }
  }

  // Ammo crates
  for (const [cx, cz, ry] of [
    [-22.5, 4.8, 0.2],
    [-21.2, 5.6, -0.35],
    [-23.0, -5.2, 0.15],
  ]) {
    const crate = new THREE.Mesh(tGeo(new THREE.BoxGeometry(1.4, 0.85, 0.95)), oliveMat);
    crate.position.set(cx, 0.425, cz);
    crate.rotation.y = ry;
    crate.castShadow = true;
    crate.receiveShadow = true;
    group.add(crate);
    const clasp = new THREE.Mesh(tGeo(new THREE.BoxGeometry(1.44, 0.12, 0.98)), coyoteMat);
    clasp.position.set(cx, 0.65, cz);
    clasp.rotation.y = ry;
    group.add(clasp);
    addCollider(cx, cz, 1.4, 1.0);
  }

  // Armory terminal pedestal
  const armoryConsole = new THREE.Mesh(tGeo(new THREE.BoxGeometry(2.4, 1.35, 1.2)), steelMat);
  armoryConsole.position.set(-16, 0.675, 0);
  armoryConsole.castShadow = true;
  group.add(armoryConsole);
  const armoryScreen = new THREE.Mesh(tGeo(new THREE.BoxGeometry(1.9, 0.68, 0.12)), greenGlowMat);
  armoryScreen.position.set(-16, 1.55, 0);
  armoryScreen.rotation.x = -0.35;
  group.add(armoryScreen);
  addCollider(-16, 0, 2.6, 1.4);

  // 7 Holographic 3D turntables displaying equipped loadout towers in real time
  const armoryTurntableAnchors: THREE.Group[] = [];
  for (let i = 0; i < 7; i++) {
    const pz = -6.0 + i * 2.0;
    const px = -22.5 + Math.abs(i - 3) * 0.45;
    const ped = new THREE.Mesh(tGeo(new THREE.CylinderGeometry(0.68, 0.78, 0.6, 16)), daisMat);
    ped.position.set(px, 0.3, pz);
    ped.castShadow = true;
    group.add(ped);
    const glowDisc = new THREE.Mesh(
      tGeo(new THREE.CylinderGeometry(0.64, 0.64, 0.04, 24)),
      tMat(new THREE.MeshBasicMaterial({ color: 0x9ec278, transparent: true, opacity: 0.5 }))
    );
    glowDisc.position.set(px, 0.61, pz);
    group.add(glowDisc);
    const anchor = new THREE.Group();
    anchor.position.set(px, 0.63, pz);
    group.add(anchor);
    armoryTurntableAnchors.push(anchor);
  }
  addCollider(-22, 0, 2.2, 13.5);

  // Quartermaster NPC
  const quartermaster = makeSoldierRig(0x4b5c41, 0x6c5e3f, 0x3b4732, 0x9ec278);
  quartermaster.root.position.set(-18.2, 0, -1.6);
  quartermaster.root.rotation.y = Math.PI / 2.2;
  group.add(quartermaster.root);
  npcs.push(quartermaster);

  // =========================================================================
  // ZONE 3: EAST WING — COMMS & SERVER ROOM (X: +16, Z: 0 / Server: +24.5, -7.5)
  // =========================================================================
  // Enclosed Comms & Server Alcove partitions
  const commsWallN = new THREE.Mesh(tGeo(new THREE.BoxGeometry(10.8, 5.8, 0.4)), wallPanelMat);
  commsWallN.position.set(24.0, 2.9, -10.5);
  const commsWallS = new THREE.Mesh(tGeo(new THREE.BoxGeometry(10.8, 5.8, 0.4)), wallPanelMat);
  commsWallS.position.set(24.0, 2.9, 9.8);
  const commsRoof = new THREE.Mesh(tGeo(new THREE.BoxGeometry(11.4, 0.38, 20.8)), roofDeckMat);
  commsRoof.position.set(24.0, 5.95, -0.35);
  const commsFascia = new THREE.Mesh(tGeo(new THREE.BoxGeometry(0.45, 0.95, 20.8)), steelMat);
  commsFascia.position.set(18.5, 5.65, -0.35);
  group.add(commsWallN, commsWallS, commsRoof, commsFascia);
  addCollider(24.0, -10.5, 10.9, 0.6);
  addCollider(24.0, 9.8, 10.9, 0.6);

  // Wall-mounted sign tucked flush on back East wall
  addZoneSign(28.85, 4.65, 0, -Math.PI / 2, 'COMMS & CONTRACTS', '[E] CONTRACTS · COMPARE', '#f0ad42');
  addZoneSign(28.85, 4.45, -7.2, -Math.PI / 2, 'SERVER ROOM', '[E] TACTICAL CODEX', '#38bdf8');

  // Back comms uplink monitor wall
  for (const mz of [-2.4, 0, 2.4]) {
    const monFrame = new THREE.Mesh(tGeo(new THREE.BoxGeometry(0.22, 1.45, 2.1)), darkMetalMat);
    monFrame.position.set(28.7, 3.0, mz);
    const monScr = new THREE.Mesh(tGeo(new THREE.BoxGeometry(0.08, 1.25, 1.88)), mz === 0 ? cyanGlowMat : amberGlowMat);
    monScr.position.set(28.56, 3.0, mz);
    group.add(monFrame, monScr);
  }

  // Classified corkboards along East wall
  const corkTex = tTex(makeCorkboardTexture());
  for (const cz of [4.8]) {
    const board = new THREE.Mesh(
      tGeo(new THREE.BoxGeometry(0.24, 2.5, 4.8)),
      tMat(new THREE.MeshStandardMaterial({ map: corkTex, roughness: 0.92 }))
    );
    board.position.set(28.9, 2.5, cz);
    group.add(board);
  }

  // Blinking Server Rack Bank (Codex terminal)
  const serverLeds: THREE.Mesh[] = [];
  for (const [rx, rz] of [
    [25.2, -8.5],
    [25.2, -6.5],
    [27.2, -8.5],
    [27.2, -6.5],
    [25.2, 7.5],
  ]) {
    const rack = new THREE.Mesh(tGeo(new THREE.BoxGeometry(1.4, 3.8, 1.7)), darkMetalMat);
    rack.position.set(rx, 1.9, rz);
    rack.castShadow = true;
    group.add(rack);
    for (let led = 0; led < 5; led++) {
      const strip = new THREE.Mesh(
        tGeo(new THREE.BoxGeometry(0.07, 0.14, 1.1)),
        led % 2 === 0 ? cyanGlowMat : amberGlowMat
      );
      strip.position.set(rx - 0.72, 1.0 + led * 0.56, rz);
      group.add(strip);
      serverLeds.push(strip);
    }
    addCollider(rx, rz, 1.5, 1.8);
  }
  // Server room console pedestal
  const srvConsole = new THREE.Mesh(tGeo(new THREE.BoxGeometry(1.2, 1.25, 1.4)), steelMat);
  srvConsole.position.set(23.2, 0.625, -7.5);
  const srvScr = new THREE.Mesh(tGeo(new THREE.BoxGeometry(0.1, 0.62, 1.05)), cyanGlowMat);
  srvScr.position.set(22.58, 1.42, -7.5);
  srvScr.rotation.z = 0.25;
  group.add(srvConsole, srvScr);
  addCollider(23.2, -7.5, 1.35, 1.5);

  // Intel terminal + physical lock warning beacon (amber/red < Lv.50, green Lv.50+)
  const intelDesk = new THREE.Mesh(tGeo(new THREE.BoxGeometry(2.6, 1.35, 1.3)), steelMat);
  intelDesk.position.set(16, 0.675, 0);
  intelDesk.castShadow = true;
  group.add(intelDesk);
  const intelScreen = new THREE.Mesh(tGeo(new THREE.BoxGeometry(2.1, 0.72, 0.12)), amberGlowMat);
  intelScreen.position.set(16, 1.55, 0);
  intelScreen.rotation.x = -0.35;
  group.add(intelScreen);
  const contractsBeaconPole = new THREE.Mesh(tGeo(new THREE.CylinderGeometry(0.08, 0.08, 1.8, 8)), darkMetalMat);
  contractsBeaconPole.position.set(17.5, 1.8, 0);
  group.add(contractsBeaconPole);
  const contractsBeaconMat = tMat(
    new THREE.MeshStandardMaterial({ color: 0xf0ad42, emissive: 0xd99026, emissiveIntensity: 2.0 })
  );
  const contractsBeacon = new THREE.Mesh(tGeo(new THREE.SphereGeometry(0.24, 14, 12)), contractsBeaconMat);
  contractsBeacon.position.set(17.5, 2.8, 0);
  group.add(contractsBeacon);
  addCollider(16, 0, 3.0, 1.5);

  // Briefing Officer NPC
  const briefingOfficer = makeSoldierRig(0x3a4347, 0x2a3136, 0x262d30, 0xf0ad42);
  briefingOfficer.root.position.set(18.2, 0, 1.4);
  briefingOfficer.root.rotation.y = -Math.PI / 2.4;
  group.add(briefingOfficer.root);
  npcs.push(briefingOfficer);

  // =========================================================================
  // ZONE 4: NORTH-EAST WING — PROTOTYPE FORGE WAREHOUSE (X: +15, Z: -16)
  // =========================================================================
  // Proper enclosed corrugated industrial warehouse (removes camera-blocking floating hazard cross-beam!)
  const fWallL = new THREE.Mesh(tGeo(new THREE.BoxGeometry(0.55, 6.8, 10.2)), corrWallMat);
  fWallL.position.set(8.6, 3.4, -18.5);
  const fWallR = new THREE.Mesh(tGeo(new THREE.BoxGeometry(0.55, 6.8, 10.2)), corrWallMat);
  fWallR.position.set(21.4, 3.4, -18.5);
  const fWallBack = new THREE.Mesh(tGeo(new THREE.BoxGeometry(13.4, 6.8, 0.55)), corrWallMat);
  fWallBack.position.set(15.0, 3.4, -23.3);
  const fRoof = new THREE.Mesh(tGeo(new THREE.BoxGeometry(13.8, 0.45, 10.8)), roofDeckMat);
  fRoof.position.set(15.0, 6.85, -18.5);
  // High overhead steel rail fascia (out of camera line!)
  const fFascia = new THREE.Mesh(tGeo(new THREE.BoxGeometry(13.8, 0.72, 0.6)), steelMat);
  fFascia.position.set(15.0, 6.45, -13.4);
  group.add(fWallL, fWallR, fWallBack, fRoof, fFascia);
  addCollider(8.6, -18.5, 0.8, 10.4);
  addCollider(21.4, -18.5, 0.8, 10.4);
  addCollider(15.0, -23.3, 13.4, 0.8);

  // Sign tucked cleanly onto high warehouse fascia
  addZoneSign(15, 6.38, -13.05, 0, 'PROTOTYPE FORGE', '[E] FABRICATION · LV.75', '#e07a5f');

  // Exhaust flue & molten glow vent on back wall + workbenches
  const flue = new THREE.Mesh(tGeo(new THREE.CylinderGeometry(0.65, 0.75, 4.6, 10)), darkMetalMat);
  flue.position.set(19.6, 4.5, -22.2);
  const moltenVent = new THREE.Mesh(tGeo(new THREE.BoxGeometry(3.8, 1.4, 0.16)), redGlowMat);
  moltenVent.position.set(15.0, 2.2, -22.92);
  const benchL = new THREE.Mesh(tGeo(new THREE.BoxGeometry(1.1, 0.98, 4.2)), steelMat);
  benchL.position.set(10.0, 0.49, -18.8);
  const benchR = new THREE.Mesh(tGeo(new THREE.BoxGeometry(1.1, 0.98, 4.2)), steelMat);
  benchR.position.set(20.0, 0.49, -18.8);
  group.add(flue, moltenVent, benchL, benchR);

  // Physical Red Blast Shutters (tall recessed side frames, no low blocking bar!)
  const forgeFrameL = new THREE.Mesh(tGeo(new THREE.BoxGeometry(1.0, 5.8, 1.0)), steelMat);
  forgeFrameL.position.set(10.2, 2.9, -13.6);
  const forgeFrameR = new THREE.Mesh(tGeo(new THREE.BoxGeometry(1.0, 5.8, 1.0)), steelMat);
  forgeFrameR.position.set(19.8, 2.9, -13.6);
  group.add(forgeFrameL, forgeFrameR);

  const shutterMat = tMat(
    new THREE.MeshStandardMaterial({ color: 0x6b2622, roughness: 0.55, metalness: 0.58, emissive: 0x3a0f0d, emissiveIntensity: 0.5 })
  );
  const forgeShutterL = new THREE.Mesh(tGeo(new THREE.BoxGeometry(4.2, 5.2, 0.32)), shutterMat);
  forgeShutterL.position.set(12.8, 2.6, -13.6);
  const forgeShutterR = new THREE.Mesh(tGeo(new THREE.BoxGeometry(4.2, 5.2, 0.32)), shutterMat);
  forgeShutterR.position.set(17.2, 2.6, -13.6);
  group.add(forgeShutterL, forgeShutterR);

  // Foundry assembly pedestal (progressively adds physical prototype parts!)
  const forgePed = new THREE.Mesh(tGeo(new THREE.CylinderGeometry(2.2, 2.55, 0.6, 8)), daisMat);
  forgePed.position.set(15, 0.3, -17.5);
  forgePed.castShadow = true;
  group.add(forgePed);
  const forgeRing = new THREE.Mesh(tGeo(new THREE.TorusGeometry(2.25, 0.08, 10, 32)), redGlowMat);
  forgeRing.rotation.x = Math.PI / 2;
  forgeRing.position.set(15, 0.62, -17.5);
  group.add(forgeRing);

  const forgePrototypeParts: THREE.Object3D[] = [];
  const protoBase = new THREE.Group();
  protoBase.position.set(15, 0.65, -17.5);
  const protoLegs = new THREE.Mesh(tGeo(new THREE.BoxGeometry(1.4, 1.1, 1.1)), darkMetalMat);
  protoLegs.position.y = 0.55;
  const protoCore = new THREE.Mesh(tGeo(new THREE.BoxGeometry(1.65, 1.35, 1.25)), steelMat);
  protoCore.position.y = 1.78;
  const protoReactor = new THREE.Mesh(tGeo(new THREE.SphereGeometry(0.32, 14, 12)), cyanGlowMat);
  protoReactor.position.set(0, 1.82, 0.62);
  const protoArms = new THREE.Mesh(tGeo(new THREE.BoxGeometry(2.7, 0.52, 0.65)), oliveMat);
  protoArms.position.y = 2.05;
  const protoHead = new THREE.Mesh(tGeo(new THREE.BoxGeometry(0.75, 0.65, 0.72)), coyoteMat);
  protoHead.position.y = 2.72;
  protoBase.add(protoLegs, protoCore, protoReactor, protoArms, protoHead);
  forgePrototypeParts.push(protoLegs, protoCore, protoReactor, protoArms, protoHead);
  group.add(protoBase);

  // Robotic welding gantry arms
  const gantryArms: THREE.Group[] = [];
  for (const side of [-1, 1]) {
    const armRoot = new THREE.Group();
    armRoot.position.set(15 + side * 3.2, 0.2, -17.5);
    const base = new THREE.Mesh(tGeo(new THREE.CylinderGeometry(0.45, 0.55, 1.0, 10)), coyoteMat);
    base.position.y = 0.5;
    armRoot.add(base);
    const boom = new THREE.Mesh(tGeo(new THREE.BoxGeometry(0.32, 2.8, 0.32)), darkMetalMat);
    boom.position.set(side * -0.55, 2.1, 0);
    boom.rotation.z = side * 0.48;
    armRoot.add(boom);
    const tip = new THREE.Mesh(tGeo(new THREE.SphereGeometry(0.14, 8, 8)), amberGlowMat);
    tip.position.set(side * -1.45, 2.95, 0);
    armRoot.add(tip);
    group.add(armRoot);
    gantryArms.push(armRoot);
  }

  // Welding spark particles
  const sparkCount = 48;
  const sparkPos = new Float32Array(sparkCount * 3);
  const sparkVel: number[] = [];
  for (let i = 0; i < sparkCount; i++) {
    sparkPos[i * 3] = 15;
    sparkPos[i * 3 + 1] = 2.8;
    sparkPos[i * 3 + 2] = -17.5;
    sparkVel.push((Math.random() - 0.5) * 3.2, 1.2 + Math.random() * 2.5, (Math.random() - 0.5) * 3.2);
  }
  const sparkGeo = tGeo(new THREE.BufferGeometry());
  sparkGeo.setAttribute('position', new THREE.BufferAttribute(sparkPos, 3));
  const sparkMat = tMat(new THREE.PointsMaterial({ color: 0xffc86b, size: 0.16, transparent: true, opacity: 0.9 }));
  const sparks = new THREE.Points(sparkGeo, sparkMat);
  group.add(sparks);
  addCollider(15, -17.5, 5.2, 4.8);

  // =========================================================================
  // ZONE 5: NORTH-WEST WING — 3-BAY ENCLOSED MOTOR POOL GARAGE (X: -15, Z: -16)
  // =========================================================================
  const gWallW = new THREE.Mesh(tGeo(new THREE.BoxGeometry(0.55, 6.8, 12.2)), corrWallMat);
  gWallW.position.set(-28.4, 3.4, -18.0);
  const gWallE = new THREE.Mesh(tGeo(new THREE.BoxGeometry(0.55, 6.8, 12.2)), corrWallMat);
  gWallE.position.set(-6.6, 3.4, -18.0);
  const gRoof = new THREE.Mesh(tGeo(new THREE.BoxGeometry(22.4, 0.48, 12.6)), roofDeckMat);
  gRoof.position.set(-17.5, 6.88, -18.0);
  const gFascia = new THREE.Mesh(tGeo(new THREE.BoxGeometry(22.4, 0.85, 0.55)), steelMat);
  gFascia.position.set(-17.5, 6.45, -11.95);
  group.add(gWallW, gWallE, gRoof, gFascia);
  addCollider(-28.4, -18.0, 0.8, 12.4);
  addCollider(-6.6, -18.0, 0.8, 12.4);

  // Rolling bay shutter dividers separating 3 vehicle bays (opening out toward North highway)
  for (const px of [-22.6, -15.6]) {
    const pillar = new THREE.Mesh(tGeo(new THREE.BoxGeometry(0.75, 6.4, 0.9)), steelMat);
    pillar.position.set(px, 3.2, -12.1);
    const doorHdr = new THREE.Mesh(tGeo(new THREE.BoxGeometry(6.4, 0.85, 0.45)), darkMetalMat);
    doorHdr.position.set(px - 3.0, 5.45, -23.6);
    group.add(pillar, doorHdr);
  }
  // Tire stacks, oil drums & red tool chest
  for (let i = 0; i < 3; i++) {
    const tire = new THREE.Mesh(tGeo(new THREE.CylinderGeometry(0.46, 0.46, 0.34, 12)), darkMetalMat);
    tire.position.set(-7.6, 0.18 + i * 0.34, -16.8);
    group.add(tire);
  }
  const drumA = new THREE.Mesh(tGeo(new THREE.CylinderGeometry(0.36, 0.36, 1.05, 10)), oliveMat);
  drumA.position.set(-7.6, 0.525, -15.2);
  const drumB = new THREE.Mesh(tGeo(new THREE.CylinderGeometry(0.36, 0.36, 1.05, 10)), hazardMat);
  drumB.position.set(-7.6, 0.525, -14.2);
  const toolChest = new THREE.Mesh(tGeo(new THREE.BoxGeometry(1.1, 1.15, 0.72)), shutterMat);
  toolChest.position.set(-8.8, 0.575, -19.8);
  group.add(drumA, drumB, toolChest);

  // Sign mounted flush on garage fascia
  addZoneSign(-16.5, 6.42, -11.6, 0, 'MOTOR POOL GARAGE', '[E] SERVICE RECORD & SANDBOX', '#c2ac7c');

  // Overhead yellow gantry crane mounted neatly inside garage ceiling
  const craneRailL = new THREE.Mesh(tGeo(new THREE.BoxGeometry(0.35, 0.4, 11.4)), hazardMat);
  craneRailL.position.set(-22.5, 6.1, -18);
  const craneRailR = new THREE.Mesh(tGeo(new THREE.BoxGeometry(0.35, 0.4, 11.4)), hazardMat);
  craneRailR.position.set(-7.5, 6.1, -18);
  const craneBridge = new THREE.Mesh(tGeo(new THREE.BoxGeometry(15.6, 0.48, 0.55)), coyoteMat);
  craneBridge.position.set(-15, 6.2, -18.5);
  group.add(craneRailL, craneRailR, craneBridge);

  // Helper: Composite armored Humvee with interior seating & doors
  const buildHumvee = (cx: number, cz: number, rotY: number, bodyHex: number) => {
    const hv = new THREE.Group();
    hv.position.set(cx, 0, cz);
    hv.rotation.y = rotY;
    const bodyMat = tMat(new THREE.MeshStandardMaterial({ color: bodyHex, roughness: 0.72, metalness: 0.25 }));
    const tireMat = tMat(new THREE.MeshStandardMaterial({ color: 0x1a1c1d, roughness: 0.9, metalness: 0.08 }));

    const chassis = new THREE.Mesh(tGeo(new THREE.BoxGeometry(2.35, 0.55, 4.8)), darkMetalMat);
    chassis.position.y = 0.62;
    chassis.castShadow = true;
    hv.add(chassis);
    const hood = new THREE.Mesh(tGeo(new THREE.BoxGeometry(2.25, 0.58, 1.55)), bodyMat);
    hood.position.set(0, 1.15, 1.52);
    hood.castShadow = true;
    hv.add(hood);
    const cabBack = new THREE.Mesh(tGeo(new THREE.BoxGeometry(2.25, 1.15, 1.65)), bodyMat);
    cabBack.position.set(0, 1.44, -1.4);
    cabBack.castShadow = true;
    hv.add(cabBack);
    const roof = new THREE.Mesh(tGeo(new THREE.BoxGeometry(2.28, 0.16, 2.7)), bodyMat);
    roof.position.set(0, 2.02, -0.35);
    hv.add(roof);
    const windshield = new THREE.Mesh(tGeo(new THREE.BoxGeometry(2.05, 0.62, 0.1)), glassMat);
    windshield.position.set(0, 1.66, 0.92);
    windshield.rotation.x = -0.22;
    hv.add(windshield);
    // Interior seats visible through side openings / glass
    for (const sx of [-0.52, 0.52]) {
      const seat = new THREE.Mesh(tGeo(new THREE.BoxGeometry(0.55, 0.65, 0.45)), coyoteMat);
      seat.position.set(sx, 1.2, 0.15);
      hv.add(seat);
    }
    // Roof turret hatch ring
    const hatch = new THREE.Mesh(tGeo(new THREE.CylinderGeometry(0.45, 0.48, 0.18, 10)), darkMetalMat);
    hatch.position.set(0, 2.18, -0.35);
    hv.add(hatch);
    // Wheels
    for (const [wx, wz] of [
      [-1.18, 1.62],
      [1.18, 1.62],
      [-1.18, -1.55],
      [1.18, -1.55],
    ]) {
      const wheel = new THREE.Mesh(tGeo(new THREE.CylinderGeometry(0.48, 0.48, 0.34, 14)), tireMat);
      wheel.rotation.z = Math.PI / 2;
      wheel.position.set(wx, 0.48, wz);
      wheel.castShadow = true;
      hv.add(wheel);
    }
    // Headlights
    for (const sx of [-0.78, 0.78]) {
      const hl = new THREE.Mesh(
        tGeo(new THREE.BoxGeometry(0.28, 0.18, 0.08)),
        tMat(new THREE.MeshBasicMaterial({ color: 0xfff5d4 }))
      );
      hl.position.set(sx, 1.12, 2.31);
      hv.add(hl);
    }
    group.add(hv);
    addCollider(cx, cz, Math.abs(Math.cos(rotY)) * 2.6 + Math.abs(Math.sin(rotY)) * 4.9, Math.abs(Math.sin(rotY)) * 2.6 + Math.abs(Math.cos(rotY)) * 4.9);
    return hv;
  };
  buildHumvee(-19.5, -17.5, 0.28, 0x4b5c41);
  const deployHumvee = buildHumvee(-11.2, -18.2, Math.PI, 0x8f7a52);
  const deployHeadlights = new THREE.PointLight(0xfff1c4, 0, 18, 1.5);
  deployHeadlights.position.set(0, 1.2, 3.2);
  deployHumvee.add(deployHeadlights);

  // Supply Truck near west hangar wall
  const supplyTruck = new THREE.Group();
  supplyTruck.position.set(-24.8, 0, -15.5);
  supplyTruck.rotation.y = Math.PI / 2;
  const stBed = new THREE.Mesh(tGeo(new THREE.BoxGeometry(2.5, 1.65, 3.8)), oliveMat);
  stBed.position.set(0, 1.55, -0.9);
  stBed.castShadow = true;
  const stCab = new THREE.Mesh(tGeo(new THREE.BoxGeometry(2.3, 1.4, 1.85)), coyoteMat);
  stCab.position.set(0, 1.38, 1.9);
  stCab.castShadow = true;
  supplyTruck.add(stBed, stCab);
  for (const [wx, wz] of [
    [-1.2, 2.0],
    [1.2, 2.0],
    [-1.2, -0.6],
    [1.2, -0.6],
    [-1.2, -2.1],
    [1.2, -2.1],
  ]) {
    const w = new THREE.Mesh(tGeo(new THREE.CylinderGeometry(0.46, 0.46, 0.34, 12)), darkMetalMat);
    w.rotation.z = Math.PI / 2;
    w.position.set(wx, 0.46, wz);
    supplyTruck.add(w);
  }
  group.add(supplyTruck);
  addCollider(-24.8, -15.5, 5.8, 2.9);

  // Motor Pool terminal podium
  const mpDesk = new THREE.Mesh(tGeo(new THREE.BoxGeometry(1.8, 1.3, 0.9)), steelMat);
  mpDesk.position.set(-15, 0.65, -13.5);
  mpDesk.castShadow = true;
  group.add(mpDesk);
  const mpScreen = new THREE.Mesh(tGeo(new THREE.BoxGeometry(1.4, 0.62, 0.1)), amberGlowMat);
  mpScreen.position.set(-15, 1.5, -13.5);
  mpScreen.rotation.x = -0.35;
  group.add(mpScreen);
  addCollider(-15, -13.5, 2.1, 1.2);

  // 2 conversing soldiers + 2 mechanics + 2 patrolling perimeter guards
  const talkA = makeSoldierRig(0x4b5c41, 0x3b4434, 0x374030, 0xc2ac7c);
  talkA.mode = 'converse';
  talkA.root.position.set(-12.6, 0, -13.8);
  talkA.root.rotation.y = 0.85;
  group.add(talkA.root);
  npcs.push(talkA);

  const talkB = makeSoldierRig(0x56614d, 0x3f3c2d, 0x2f362c, 0xc2ac7c);
  talkB.mode = 'converse';
  talkB.phase = 2.1;
  talkB.root.position.set(-11.4, 0, -13.2);
  talkB.root.rotation.y = -2.25;
  group.add(talkB.root);
  npcs.push(talkB);

  const mechA = makeSoldierRig(0x3a4a52, 0x8f7a52, 0xd99026, 0x48d1e8);
  mechA.mode = 'mechanic';
  mechA.root.position.set(-17.8, 0, -15.4);
  mechA.root.rotation.y = -0.5;
  group.add(mechA.root);
  npcs.push(mechA);

  const mechB = makeSoldierRig(0x3a4a52, 0x8f7a52, 0xd99026, 0x48d1e8);
  mechB.mode = 'mechanic';
  mechB.phase = 1.7;
  mechB.root.position.set(11.4, 0, -17.0);
  mechB.root.rotation.y = Math.PI / 2;
  group.add(mechB.root);
  npcs.push(mechB);

  const guard1 = makeSoldierRig(0x3b4439, 0x2a2f2b, 0x232724, 0x9ec278);
  guard1.mode = 'patrol';
  guard1.speed = 2.4;
  guard1.wpIndex = 0;
  guard1.waypoints = [
    { x: -10, z: 12 },
    { x: 10, z: 12 },
    { x: 10, z: 18 },
    { x: -10, z: 18 },
  ];
  guard1.root.position.set(-10, 0, 12);
  group.add(guard1.root);
  npcs.push(guard1);

  const guard2 = makeSoldierRig(0x3b4439, 0x2a2f2b, 0x232724, 0xf0ad42);
  guard2.mode = 'patrol';
  guard2.speed = 2.1;
  guard2.wpIndex = 0;
  guard2.waypoints = [
    { x: -7.5, z: -6.5 },
    { x: 7.5, z: -6.5 },
    { x: 7.5, z: -10.5 },
    { x: -7.5, z: -10.5 },
  ];
  guard2.root.position.set(-7.5, 0, -6.5);
  group.add(guard2.root);
  npcs.push(guard2);

  // =========================================================================
  // EXTERIOR PERIMETER & AMBIENT BASE LIFE (visible through windows & hangar)
  // =========================================================================
  const extGround = new THREE.Mesh(
    tGeo(new THREE.PlaneGeometry(340, 340)),
    tMat(new THREE.MeshStandardMaterial({ color: 0x3b4d34, roughness: 0.96, metalness: 0.02 }))
  );
  extGround.rotation.x = -Math.PI / 2;
  extGround.position.y = -0.14;
  group.add(extGround);

  // North airfield runway leading straight out of the hangar bay
  const runway = new THREE.Mesh(
    tGeo(new THREE.PlaneGeometry(18, 120)),
    tMat(new THREE.MeshStandardMaterial({ color: 0x2c3033, roughness: 0.88, metalness: 0.06 }))
  );
  runway.rotation.x = -Math.PI / 2;
  runway.position.set(-15, -0.06, -85);
  group.add(runway);
  for (let rz = -34; rz > -135; rz -= 9) {
    const dash = new THREE.Mesh(
      tGeo(new THREE.PlaneGeometry(0.45, 4.2)),
      tMat(new THREE.MeshBasicMaterial({ color: 0xd9d2bc }))
    );
    dash.rotation.x = -Math.PI / 2;
    dash.position.set(-15, -0.04, rz);
    group.add(dash);
  }

  // Towering mountain ranges ringing the exterior horizon
  const mtnMat = tMat(new THREE.MeshStandardMaterial({ color: 0x465258, roughness: 0.92, metalness: 0.06 }));
  const snowMat = tMat(new THREE.MeshStandardMaterial({ color: 0xcbd5de, roughness: 0.82, metalness: 0.02 }));
  for (let i = 0; i < 22; i++) {
    const a = (i / 22) * Math.PI * 2;
    const dist = 102 + (i % 3) * 18;
    const h = 24 + (i % 4) * 11;
    const r = 18 + (i % 3) * 7;
    const peak = new THREE.Mesh(tGeo(new THREE.ConeGeometry(r, h, 7)), mtnMat);
    peak.position.set(Math.cos(a) * dist, h / 2 - 2, Math.sin(a) * dist);
    peak.rotation.y = i * 0.7;
    group.add(peak);
    if (h > 32) {
      const cap = new THREE.Mesh(tGeo(new THREE.ConeGeometry(r * 0.42, h * 0.34, 7)), snowMat);
      cap.position.set(peak.position.x, h - h * 0.17 - 2, peak.position.z);
      cap.rotation.y = peak.rotation.y;
      group.add(cap);
    }
  }

  // Instanced pine forest around the perimeter (single draw call!)
  const pineGeo = tGeo(new THREE.ConeGeometry(2.1, 7.2, 6).translate(0, 3.6, 0));
  const pineMat = tMat(new THREE.MeshStandardMaterial({ color: 0x2f4f2f, roughness: 0.9 }));
  const pineCount = 90;
  const pines = new THREE.InstancedMesh(pineGeo, pineMat, pineCount);
  let pi = 0;
  for (let i = 0; i < 160 && pi < pineCount; i++) {
    const a = (i * 2.3999) % (Math.PI * 2);
    const rad = 42 + (i % 9) * 5.2;
    const x = Math.cos(a) * rad;
    const z = Math.sin(a) * rad;
    if (Math.abs(x + 15) < 12 && z < -24) continue; // Keep runway clear
    if (Math.abs(x) < 33 && Math.abs(z) < 28) continue;
    _dummy.position.set(x, -0.1, z);
    const s = 0.78 + (i % 5) * 0.11;
    _dummy.scale.set(s, s * (0.9 + (i % 3) * 0.15), s);
    _dummy.rotation.y = i * 0.5;
    _dummy.updateMatrix();
    pines.setMatrixAt(pi, _dummy.matrix);
    _tint.setHex(i % 2 === 0 ? 0x2d4e2e : 0x3b5e36);
    pines.setColorAt(pi, _tint);
    pi++;
  }
  pines.count = pi;
  pines.instanceMatrix.needsUpdate = true;
  if (pines.instanceColor) pines.instanceColor.needsUpdate = true;
  pines.computeBoundingSphere();
  group.add(pines);

  // Winding river outside East/North windows with foam strip
  const river = new THREE.Mesh(
    tGeo(new THREE.PlaneGeometry(15, 220)),
    tMat(new THREE.MeshStandardMaterial({ color: 0x1e6f8c, roughness: 0.25, metalness: 0.45 }))
  );
  river.rotation.x = -Math.PI / 2;
  river.position.set(52, -0.05, -20);
  group.add(river);
  const foamMat = tMat(new THREE.MeshBasicMaterial({ color: 0xdff5ff, transparent: true, opacity: 0.55 }));
  const foamStrip = new THREE.Mesh(tGeo(new THREE.PlaneGeometry(0.9, 220)), foamMat);
  foamStrip.rotation.x = -Math.PI / 2;
  foamStrip.position.set(45, -0.03, -20);
  group.add(foamStrip);

  // Distant highway bridge + moving convoy headlights
  const bridgeDeck = new THREE.Mesh(tGeo(new THREE.BoxGeometry(110, 0.9, 6.2)), pillarMat);
  bridgeDeck.position.set(22, 4.5, -72);
  group.add(bridgeDeck);
  const convoyLights: THREE.Group[] = [];
  for (let i = 0; i < 3; i++) {
    const truck = new THREE.Group();
    const hull = new THREE.Mesh(tGeo(new THREE.BoxGeometry(3.2, 1.3, 1.5)), darkMetalMat);
    hull.position.y = 0.8;
    const beam = new THREE.Mesh(
      tGeo(new THREE.SphereGeometry(0.28, 8, 8)),
      tMat(new THREE.MeshBasicMaterial({ color: 0xffe8a3 }))
    );
    beam.position.set(1.7, 0.8, 0);
    truck.add(hull, beam);
    truck.position.set(-28 + i * 24, 5.0, -70.6);
    group.add(truck);
    convoyLights.push(truck);
  }

  // Rotating roof radar dishes outside perimeter
  const roofRadars: THREE.Object3D[] = [];
  for (const [rx, rz] of [
    [-26, -34],
    [28, -32],
    [38, 18],
  ]) {
    const tower = new THREE.Mesh(tGeo(new THREE.CylinderGeometry(0.65, 1.0, 9.5, 8)), steelMat);
    tower.position.set(rx, 4.5, rz);
    group.add(tower);
    const dishPivot = new THREE.Group();
    dishPivot.position.set(rx, 9.8, rz);
    const dish = new THREE.Mesh(tGeo(new THREE.BoxGeometry(4.4, 1.3, 0.25)), coyoteMat);
    dishPivot.add(dish);
    group.add(dishPivot);
    roofRadars.push(dishPivot);
  }

  // Waving exterior flag outside north-west hangar apron
  const flagPole = new THREE.Mesh(tGeo(new THREE.CylinderGeometry(0.08, 0.1, 10, 8)), pillarMat);
  flagPole.position.set(-2, 4.8, -34);
  group.add(flagPole);
  const flagMesh = new THREE.Mesh(tGeo(new THREE.BoxGeometry(3.0, 1.65, 0.06)), amberGlowMat);
  flagMesh.position.set(-0.4, 8.9, -34);
  group.add(flagMesh);

  // Distant VTOL / transport aircraft flying patrol loops
  const patrolAircraft = new THREE.Group();
  const paBody = new THREE.Mesh(tGeo(new THREE.BoxGeometry(2.2, 1.1, 6.2)), darkMetalMat);
  const paWing = new THREE.Mesh(tGeo(new THREE.BoxGeometry(8.5, 0.28, 1.8)), steelMat);
  const paNav = new THREE.Mesh(
    tGeo(new THREE.SphereGeometry(0.24, 8, 8)),
    tMat(new THREE.MeshBasicMaterial({ color: 0xe0524c }))
  );
  paNav.position.set(-4.2, 0.1, 0);
  const paNavR = new THREE.Mesh(
    tGeo(new THREE.SphereGeometry(0.24, 8, 8)),
    tMat(new THREE.MeshBasicMaterial({ color: 0x6ce87a }))
  );
  paNavR.position.set(4.2, 0.1, 0);
  patrolAircraft.add(paBody, paWing, paNav, paNavR);
  group.add(patrolAircraft);

  // =========================================================================
  // COMMANDER THIRD-PERSON AVATAR (SPAWN: X=0, Z=7 facing North)
  // =========================================================================
  const commander = makeSoldierRig(0x4b5c41, 0x8f7a52, 0x2f362c, 0xf0ad42);
  commander.root.position.set(0, 0, 7);
  commander.root.rotation.y = Math.PI; // Face North (-Z) toward Holographic War Table
  // Small ground contact shadow beneath Commander
  const shadowMat = tMat(
    new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.42, depthWrite: false })
  );
  const shadowDisc = new THREE.Mesh(tGeo(new THREE.CircleGeometry(0.65, 20)), shadowMat);
  shadowDisc.rotation.x = -Math.PI / 2;
  shadowDisc.position.y = 0.025;
  commander.root.add(shadowDisc);
  group.add(commander.root);

  // =========================================================================
  // PROGRESSIVE HQ DAMAGE LAYERS (ELITE SCORCH/RUBBLE · NIGHTMARE + INJURED + DRONES)
  // =========================================================================
  const eliteDamageGroup = new THREE.Group();
  eliteDamageGroup.visible = false;
  const scorchMat = tMat(
    new THREE.MeshBasicMaterial({ color: 0x0f0e0d, transparent: true, opacity: 0.72, depthWrite: false })
  );
  const rubbleMat = tMat(new THREE.MeshStandardMaterial({ color: 0x454440, roughness: 0.96, metalness: 0.08 }));
  const scorchCoords: Array<[number, number, number]> = [
    [-6.5, 5.2, 2.2],
    [8.2, -3.5, 2.6],
    [-2.5, 13.5, 1.9],
    [11.4, 8.8, 2.4],
    [-12.2, 9.2, 2.0],
  ];
  for (const [sx, sz, rad] of scorchCoords) {
    const mark = new THREE.Mesh(tGeo(new THREE.CircleGeometry(rad, 14)), scorchMat);
    mark.rotation.x = -Math.PI / 2;
    mark.position.set(sx, 0.032, sz);
    eliteDamageGroup.add(mark);
    for (let r = 0; r < 3; r++) {
      const chunk = new THREE.Mesh(tGeo(new THREE.DodecahedronGeometry(0.22 + (r % 2) * 0.14, 0)), rubbleMat);
      chunk.position.set(sx + (r - 1) * 0.9, 0.12, sz + ((r % 2) - 0.5) * 0.8);
      chunk.rotation.set(r * 0.7, r * 1.1, r * 0.4);
      chunk.castShadow = true;
      eliteDamageGroup.add(chunk);
    }
  }
  const eliteAlertLight = new THREE.PointLight(0xf59e0b, 0, 26, 1.4);
  eliteAlertLight.position.set(0, 6.8, 8);
  eliteDamageGroup.add(eliteAlertLight);
  group.add(eliteDamageGroup);

  const nightmareDamageGroup = new THREE.Group();
  nightmareDamageGroup.visible = false;
  const heavyRubbleMat = tMat(new THREE.MeshStandardMaterial({ color: 0x2a2625, roughness: 0.98 }));
  const bandageMat = tMat(new THREE.MeshStandardMaterial({ color: 0xe8e0d0, roughness: 0.95 }));
  const bloodStainMat = tMat(new THREE.MeshStandardMaterial({ color: 0x7d231e, roughness: 0.96 }));
  const medkitMat = tMat(new THREE.MeshStandardMaterial({ color: 0xd9d2c4, roughness: 0.65 }));
  const medCrossMat = tMat(new THREE.MeshBasicMaterial({ color: 0xdc2626 }));

  // Fallen twisted beams & heavier debris clusters
  for (const [bx, bz, ry] of [
    [-9.5, 11.2, 0.45],
    [10.2, 10.6, -0.6],
    [-4.8, -11.4, 0.9],
  ]) {
    const beam = new THREE.Mesh(tGeo(new THREE.BoxGeometry(3.8, 0.28, 0.34)), heavyRubbleMat);
    beam.position.set(bx, 0.22, bz);
    beam.rotation.set(0.08, ry, 0.16);
    beam.castShadow = true;
    nightmareDamageGroup.add(beam);
  }

  // Red emergency alert light sweeping overhead
  const nightmareAlertLight = new THREE.PointLight(0xef4444, 0, 38, 1.3);
  nightmareAlertLight.position.set(0, 6.6, -4);
  nightmareDamageGroup.add(nightmareAlertLight);

  // Drifting ember/ash cloud inside damaged HQ
  const emberCount = 72;
  const emberPos = new Float32Array(emberCount * 3);
  for (let i = 0; i < emberCount; i++) {
    emberPos[i * 3] = (Math.random() - 0.5) * 44;
    emberPos[i * 3 + 1] = 0.6 + Math.random() * 7.5;
    emberPos[i * 3 + 2] = (Math.random() - 0.5) * 36;
  }
  const emberGeo = tGeo(new THREE.BufferGeometry());
  emberGeo.setAttribute('position', new THREE.BufferAttribute(emberPos, 3));
  const emberMat = tMat(
    new THREE.PointsMaterial({ color: 0xff6b35, size: 0.18, transparent: true, opacity: 0.85, depthWrite: false })
  );
  const embers = new THREE.Points(emberGeo, emberMat);
  nightmareDamageGroup.add(embers);

  // 3 Injured personnel seated/leaning with white bandages & field medkits
  const injuredConfigs: Array<{ x: number; z: number; rotY: number; headWrap: boolean }> = [
    { x: -7.2, z: 10.6, rotY: 0.9, headWrap: true },
    { x: 7.4, z: 10.8, rotY: -0.85, headWrap: false },
    { x: -13.2, z: 4.5, rotY: 1.45, headWrap: true },
  ];
  const injuredActors: NpcActor[] = [];
  for (const cfg of injuredConfigs) {
    const soldier = makeSoldierRig(0x41483b, 0x30332b, 0x262924, 0xd99026);
    soldier.root.position.set(cfg.x, -0.34, cfg.z);
    soldier.root.rotation.y = cfg.rotY;
    // Seated against debris/pillar posture
    soldier.leftLeg.rotation.x = -Math.PI * 0.48;
    soldier.rightLeg.rotation.x = -Math.PI * 0.42;
    soldier.leftArm.rotation.x = -0.35;
    soldier.rightArm.rotation.x = -0.6;
    soldier.head.rotation.x = 0.28;
    // White cloth bandage wrap on forearm
    const armBandage = new THREE.Mesh(tGeo(new THREE.BoxGeometry(0.24, 0.22, 0.25)), bandageMat);
    armBandage.position.y = -0.36;
    soldier.rightArm.add(armBandage);
    const armStain = new THREE.Mesh(tGeo(new THREE.BoxGeometry(0.11, 0.1, 0.26)), bloodStainMat);
    armStain.position.y = -0.36;
    soldier.rightArm.add(armStain);
    if (cfg.headWrap) {
      const headBandage = new THREE.Mesh(tGeo(new THREE.BoxGeometry(0.41, 0.14, 0.41)), bandageMat);
      headBandage.position.set(0, 0.24, 0);
      soldier.head.add(headBandage);
    }
    nightmareDamageGroup.add(soldier.root);
    injuredActors.push(soldier);

    // Nearby field medkit crate with crisp red cross
    const kit = new THREE.Mesh(tGeo(new THREE.BoxGeometry(0.52, 0.26, 0.36)), medkitMat);
    kit.position.set(cfg.x + Math.cos(cfg.rotY) * 0.85, 0.13, cfg.z - Math.sin(cfg.rotY) * 0.85);
    kit.rotation.y = cfg.rotY + 0.4;
    const crossA = new THREE.Mesh(tGeo(new THREE.BoxGeometry(0.18, 0.02, 0.06)), medCrossMat);
    crossA.position.y = 0.135;
    const crossB = new THREE.Mesh(tGeo(new THREE.BoxGeometry(0.06, 0.02, 0.18)), medCrossMat);
    crossB.position.y = 0.135;
    kit.add(crossA, crossB);
    nightmareDamageGroup.add(kit);
  }

  // 16 hostile attacking drones outside the Command Post glass windows (2 draw calls!)
  const lobbyDroneCount = 16;
  const ldBodyGeo = tGeo(new THREE.OctahedronGeometry(0.65, 0).scale(1.65, 0.42, 1.15));
  const ldBodyMat = tMat(new THREE.MeshStandardMaterial({ color: 0x181a1f, roughness: 0.45, metalness: 0.72 }));
  const ldEyeGeo = tGeo(new THREE.SphereGeometry(0.22, 6, 5));
  const ldEyeMat = tMat(new THREE.MeshBasicMaterial({ color: 0xff2b2b }));
  const lobbyDroneBodies = new THREE.InstancedMesh(ldBodyGeo, ldBodyMat, lobbyDroneCount);
  const lobbyDroneEyes = new THREE.InstancedMesh(ldEyeGeo, ldEyeMat, lobbyDroneCount);
  lobbyDroneBodies.frustumCulled = false;
  lobbyDroneEyes.frustumCulled = false;
  nightmareDamageGroup.add(lobbyDroneBodies, lobbyDroneEyes);

  group.add(nightmareDamageGroup);

  let damageState: 'normal' | 'elite' | 'nightmare' = 'normal';

  // Controller state
  let activeKeys = new Set<string>();
  let cmdX = 0;
  let cmdZ = 7;
  let cmdYaw = Math.PI;
  let walkTarget: { x: number; z: number } | null = null;
  let walkCycle = 0;
  let lastFootstepSign = 1;
  let camYaw = 0; // Orbit offset (0 = looking North from behind spawn)
  let camPitch = 0.56;
  let camDist = 11.5;
  let camInitialized = false;
  let currentAccountLevel = 1;
  let lastPromptKey = '';
  let nearestStation: LobbyStationDef | null = null;
  let forgeUnlocked = false;
  let forgeProgress = 0;

  // Humvee Deploy Cutscene state
  let deployCutscene: { elapsed: number; startX: number; startZ: number; onDone: () => void; done: boolean } | null = null;

  const isBlocked = (x: number, z: number): boolean => {
    const pad = 0.58;
    // Stay inside 60x50 compound bounds (with slight north hangar apron)
    if (x < -28.6 || x > 28.6 || z > 23.6 || z < -23.4) return true;
    // Raised central dais circle (prevent walking into War Table core; allow edge proximity!)
    if (Math.hypot(x, z) < 4.75) return true;
    // Closed red blast shutters lock Forge below Lv.75
    if (!forgeUnlocked && x > 10.2 && x < 19.8 && z < -12.6 && z > -14.4) return true;
    for (const c of colliders) {
      if (x > c.minX - pad && x < c.maxX + pad && z > c.minZ - pad && z < c.maxZ + pad) return true;
    }
    return false;
  };

  // Floor click plane for Click-to-Move
  const floorHitMesh = new THREE.Mesh(
    tGeo(new THREE.PlaneGeometry(60, 50)),
    tMat(new THREE.MeshBasicMaterial({ visible: false }))
  );
  floorHitMesh.rotation.x = -Math.PI / 2;
  floorHitMesh.position.y = 0.01;
  group.add(floorHitMesh);

  let lowQ = false;
  return {
    group,
    setQuality(q: 'high' | 'low') {
      lowQ = q === 'low';
      sparks.visible = !lowQ;
      patrolAircraft.visible = !lowQ;
      for (const t of convoyLights) t.visible = !lowQ;
      let seen = 0;
      for (const n of npcs) {
        if (n.mode !== 'patrol') continue;
        n.root.visible = !lowQ || seen++ === 0; // keep a single patrol on Low
      }
    },
    setDamageState(state: 'normal' | 'elite' | 'nightmare') {
      damageState = state;
      eliteDamageGroup.visible = state === 'elite' || state === 'nightmare';
      nightmareDamageGroup.visible = state === 'nightmare';
      if (state === 'nightmare') {
        hemi.color.setHex(0x8a5b58);
        hemi.intensity = 0.52;
        sun.color.setHex(0xff775c);
        sun.intensity = 0.78;
        atriumLight.color.setHex(0xff5247);
        atriumLight.intensity = 10;
      } else if (state === 'elite') {
        hemi.color.setHex(0x8f9ca6);
        hemi.intensity = 0.68;
        sun.color.setHex(0xffd2a6);
        sun.intensity = 1.08;
        atriumLight.color.setHex(0xf0ad42);
        atriumLight.intensity = 11;
      } else {
        hemi.color.setHex(0xaec6d8);
        hemi.intensity = 0.85;
        sun.color.setHex(0xfff0d4);
        sun.intensity = 1.45;
        atriumLight.color.setHex(0x48d1e8);
        atriumLight.intensity = 12;
      }
    },
    setKeys(keys: Set<string>) {
      activeKeys = keys;
    },
    addCameraOrbit(deltaYaw: number, deltaPitch: number) {
      camYaw += deltaYaw;
      camPitch = THREE.MathUtils.clamp(camPitch + deltaPitch, 0.28, 1.08);
    },
    addCameraZoom(delta: number) {
      camDist = THREE.MathUtils.clamp(camDist + delta, 6.0, 20.0);
    },
    focusStation(stationId: LobbyStationId | null) {
      if (!stationId) return;
      const st = LOBBY_STATIONS.find((s) => s.id === stationId);
      if (!st) return;
      // Smoothly position click-to-move waypoint just in front of that station
      const offsetX = st.id === 'armory' ? 3.2 : st.id === 'contracts' ? -3.2 : 0;
      const offsetZ = st.id === 'command_post' ? 5.6 : st.id === 'forge' || st.id === 'motor_pool' ? 4.2 : 0;
      walkTarget = { x: st.x + offsetX, z: st.z + offsetZ };
      moveTargetRing.position.set(walkTarget.x, 0.04, walkTarget.z);
      moveTargetRingMat.opacity = 0.85;
    },
    getNearestStation() {
      return nearestStation;
    },
    getCommanderPos() {
      return { x: cmdX, z: cmdZ, yaw: cmdYaw };
    },
    resetCommander() {
      deployCutscene = null;
      commander.root.visible = true;
      deployHumvee.position.set(-11.2, 0, -18.2);
      deployHumvee.rotation.y = Math.PI;
      deployHeadlights.intensity = 0;
      cmdX = 0;
      cmdZ = 7;
      cmdYaw = Math.PI;
      walkTarget = null;
      camYaw = 0;
      camPitch = 0.56;
      camDist = 11.5;
      commander.root.position.set(cmdX, 0, cmdZ);
      commander.root.rotation.y = cmdYaw;
    },
    triggerDeployDriveOff(onDone: () => void) {
      if (deployCutscene) return;
      deployCutscene = { elapsed: 0, startX: cmdX, startZ: cmdZ, onDone, done: false };
      walkTarget = null;
    },
    handlePointerClickWorld(raycaster: THREE.Raycaster): LobbyStationId | null {
      const hits = raycaster.intersectObject(floorHitMesh, false);
      if (hits.length === 0) return null;
      const p = hits[0].point;
      // If clicking directly on an already-nearby station's ring, interact with it!
      for (const st of LOBBY_STATIONS) {
        if (Math.hypot(p.x - st.x, p.z - st.z) <= (st.id === 'command_post' ? 4.6 : 2.3)) {
          if (Math.hypot(cmdX - st.x, cmdZ - st.z) <= st.interactRadius + 0.6) {
            return st.id;
          }
          // Otherwise walk Commander smoothly to that station
          const ox = st.id === 'armory' ? 3.2 : st.id === 'contracts' ? -3.2 : 0;
          const oz = st.id === 'command_post' ? 5.6 : st.id === 'forge' || st.id === 'motor_pool' ? 4.2 : 0;
          walkTarget = { x: st.x + ox, z: st.z + oz };
          moveTargetRing.position.set(walkTarget.x, 0.04, walkTarget.z);
          moveTargetRingMat.opacity = 0.9;
          return null;
        }
      }
      if (!isBlocked(p.x, p.z)) {
        walkTarget = { x: p.x, z: p.z };
        moveTargetRing.position.set(p.x, 0.04, p.z);
        moveTargetRingMat.opacity = 0.9;
      }
      return null;
    },
    syncProfileState({ accountLevel, equippedTowers, blueprintProgress, createTowerPreview }) {
      currentAccountLevel = accountLevel;
      const contractsUnlocked = accountLevel >= 50;
      contractsBeaconMat.color.setHex(contractsUnlocked ? 0x9ec278 : 0xf0ad42);
      contractsBeaconMat.emissive.setHex(contractsUnlocked ? 0x5f8f3d : 0xd99026);

      forgeUnlocked = accountLevel >= 75;
      forgeProgress = THREE.MathUtils.clamp(blueprintProgress, 0, 1);

      // Update live physical prototype parts on Forge pedestal
      const visibleCount = Math.max(1, Math.round(forgeProgress * forgePrototypeParts.length));
      forgePrototypeParts.forEach((part, idx) => {
        part.visible = idx < visibleCount;
      });

      // Populate Armory holographic turntables with currently equipped loadout towers
      armoryTurntableAnchors.forEach((anchor, idx) => {
        while (anchor.children.length > 0) {
          const ch = anchor.children[0];
          anchor.remove(ch);
          ch.traverse((o) => {
            if ((o as THREE.Mesh).isMesh) {
              const m = o as THREE.Mesh;
              m.geometry?.dispose();
            }
          });
        }
        const tType = equippedTowers[idx];
        if (!tType || !createTowerPreview) return;
        const preview = createTowerPreview(tType);
        if (preview) {
          preview.scale.setScalar(0.55);
          anchor.add(preview);
        }
      });
    },
    update(dt, elapsed, camera, viewportW, viewportH, inputPaused) {
      // 1. Ambient lobby animations — smooth auto-rotation on Center Atrium holographic globe
      holoGroup.rotation.y += dt * 0.24;
      holoGroup.position.y = 2.95 + Math.sin(elapsed * 1.1) * 0.08;
      globeWire.rotation.y -= dt * 0.16;
      globeWire.rotation.x = Math.sin(elapsed * 0.45) * 0.06;
      holoOrbitA.rotation.z += dt * 0.34;
      holoOrbitB.rotation.y -= dt * 0.42;
      for (const a of armoryTurntableAnchors) a.rotation.y = elapsed * 0.55;
      for (const d of roofRadars) d.rotation.y = elapsed * 0.65;
      for (let i = 0; i < serverLeds.length; i++) {
        serverLeds[i].visible = Math.sin(elapsed * (3.2 + (i % 5) * 0.9) + i * 1.3) > -0.35;
      }
      flagMesh.rotation.y = Math.sin(elapsed * 3.1) * 0.16;
      foamStrip.position.z = -20 + ((elapsed * 3.5) % 12) - 6;

      // Humvee Deploy Boarding & Drive-Off Cutscene
      if (deployCutscene) {
        deployCutscene.elapsed += dt;
        const t = deployCutscene.elapsed;
        if (t < 0.72) {
          // Commander jogs briskly toward the Motor Pool Humvee door
          const k = Math.min(1, t / 0.72);
          cmdX = THREE.MathUtils.lerp(deployCutscene.startX, -10.0, k);
          cmdZ = THREE.MathUtils.lerp(deployCutscene.startZ, -17.6, k);
          commander.root.position.set(cmdX, Math.abs(Math.sin(t * 14)) * 0.08, cmdZ);
          commander.root.rotation.y = Math.atan2(-10.0 - deployCutscene.startX, -17.6 - deployCutscene.startZ);
          commander.leftLeg.rotation.x = Math.sin(t * 14) * 0.65;
          commander.rightLeg.rotation.x = -Math.sin(t * 14) * 0.65;
          deployHeadlights.intensity = k * 8;
        } else if (t < 1.85) {
          // Commander boarded; Humvee accelerates straight out the garage bay onto the highway!
          commander.root.visible = false;
          const k = (t - 0.72) / 1.13;
          const driveZ = -18.2 - k * k * 28.0;
          deployHumvee.position.set(-11.2, Math.sin(t * 32) * 0.025, driveZ);
          deployHeadlights.intensity = 14;
          camera.position.x = THREE.MathUtils.damp(camera.position.x, -6.5, 5, dt);
          camera.position.y = THREE.MathUtils.damp(camera.position.y, 4.2, 5, dt);
          camera.position.z = THREE.MathUtils.damp(camera.position.z, -11.5, 5, dt);
          camera.lookAt(-11.2, 1.5, driveZ - 2.0);
        } else if (!deployCutscene.done) {
          deployCutscene.done = true;
          const cb = deployCutscene.onDone;
          cb();
        }
        if (t < 0.72) {
          camera.position.x = THREE.MathUtils.damp(camera.position.x, -6.2, 5, dt);
          camera.position.y = THREE.MathUtils.damp(camera.position.y, 4.5, 5, dt);
          camera.position.z = THREE.MathUtils.damp(camera.position.z, -10.5, 5, dt);
          camera.lookAt(-11.2, 1.4, -18.2);
        }
        return;
      }

      // Highway convoy headlight movement
      if (!lowQ) for (let i = 0; i < convoyLights.length; i++) {
        convoyLights[i].position.x = -34 + ((elapsed * 11 + i * 32) % 96);
      }

      // Distant VTOL patrol orbit
      const paAngle = elapsed * 0.16;
      if (!lowQ) patrolAircraft.position.set(Math.cos(paAngle) * 76 - 10, 26 + Math.sin(elapsed * 0.5) * 1.8, Math.sin(paAngle) * 58 - 42);
      if (!lowQ) patrolAircraft.rotation.y = -paAngle;

      // Forge blast shutter physical slide (closed < Lv.75, open >= Lv.75)
      const targetShutterOffset = forgeUnlocked ? 3.55 : 0;
      forgeShutterL.position.x = THREE.MathUtils.damp(forgeShutterL.position.x, 13.0 - targetShutterOffset, 4.5, dt);
      forgeShutterR.position.x = THREE.MathUtils.damp(forgeShutterR.position.x, 17.0 + targetShutterOffset, 4.5, dt);

      // Robotic welding gantry arms + spark particles
      gantryArms[0].rotation.y = Math.sin(elapsed * 1.1) * 0.35;
      gantryArms[1].rotation.y = -Math.sin(elapsed * 1.3) * 0.35;
      const spArr = sparkGeo.attributes.position.array as Float32Array;
      for (let i = 0; !lowQ && i < sparkCount; i++) {
        spArr[i * 3] += sparkVel[i * 3] * dt;
        spArr[i * 3 + 1] += sparkVel[i * 3 + 1] * dt;
        spArr[i * 3 + 2] += sparkVel[i * 3 + 2] * dt;
        sparkVel[i * 3 + 1] -= 7.8 * dt;
        if (spArr[i * 3 + 1] < 0.7 || Math.random() < 0.025) {
          spArr[i * 3] = 15 + (Math.random() - 0.5) * 1.4;
          spArr[i * 3 + 1] = 2.6 + Math.random() * 0.4;
          spArr[i * 3 + 2] = -17.5 + (Math.random() - 0.5) * 1.2;
          sparkVel[i * 3] = (Math.random() - 0.5) * 3.0;
          sparkVel[i * 3 + 1] = 1.4 + Math.random() * 2.2;
          sparkVel[i * 3 + 2] = (Math.random() - 0.5) * 3.0;
        }
      }
      sparkGeo.attributes.position.needsUpdate = true;

      // Progressive damage animations (flickering emergency lights, drifting embers, injured breathing, attacking drones)
      if (damageState === 'elite' || damageState === 'nightmare') {
        eliteAlertLight.intensity = damageState === 'nightmare' ? 3.5 + Math.sin(elapsed * 9.5) * 2.5 : 5 + Math.sin(elapsed * 6.2) * 3.5;
      } else {
        eliteAlertLight.intensity = 0;
      }
      if (damageState === 'nightmare') {
        nightmareAlertLight.intensity = 9 + Math.sin(elapsed * 7.8) * 7.5;
        const eArr = emberGeo.attributes.position.array as Float32Array;
        for (let i = 0; i < emberCount; i++) {
          eArr[i * 3 + 1] += dt * (0.45 + (i % 3) * 0.2);
          eArr[i * 3] += Math.sin(elapsed * 0.9 + i) * dt * 0.22;
          if (eArr[i * 3 + 1] > 8.4) {
            eArr[i * 3 + 1] = 0.35;
          }
        }
        emberGeo.attributes.position.needsUpdate = true;

        for (let i = 0; i < injuredActors.length; i++) {
          const ia = injuredActors[i];
          ia.head.rotation.y = Math.sin(elapsed * 0.65 + i * 2.1) * 0.14;
          ia.head.rotation.x = 0.26 + Math.sin(elapsed * 1.4 + i) * 0.04;
        }

        for (let i = 0; i < lobbyDroneCount; i++) {
          const angle = elapsed * (0.35 + (i % 4) * 0.12) + (i / lobbyDroneCount) * Math.PI * 2;
          const dist = 33 + Math.sin(elapsed * 1.4 + i) * 5.5;
          const px = Math.cos(angle) * dist;
          const pz = Math.sin(angle) * (dist * 0.85);
          const py = 5.2 + Math.sin(elapsed * 2.2 + i * 1.7) * 2.2 + (i % 3) * 2.1;
          _dummy.position.set(px, py, pz);
          _dummy.rotation.set(0.18, -angle + Math.PI / 2, Math.cos(elapsed * 2.2 + i) * 0.28);
          _dummy.scale.setScalar(0.95 + (i % 3) * 0.18);
          _dummy.updateMatrix();
          lobbyDroneBodies.setMatrixAt(i, _dummy.matrix);

          _dummy.position.set(px - Math.cos(angle) * 0.6, py - 0.08, pz - Math.sin(angle) * 0.6);
          _dummy.scale.setScalar(0.9 + Math.sin(elapsed * 14 + i) * 0.2);
          _dummy.updateMatrix();
          lobbyDroneEyes.setMatrixAt(i, _dummy.matrix);
        }
        lobbyDroneBodies.instanceMatrix.needsUpdate = true;
        lobbyDroneEyes.instanceMatrix.needsUpdate = true;
      } else {
        nightmareAlertLight.intensity = 0;
      }

      // Animate NPCs
      for (const npc of npcs) {
        npc.phase += dt;
        if (npc.mode === 'seated') {
          npc.leftArm.rotation.x = -1.05 + Math.sin(npc.phase * 7.2) * 0.08;
          npc.rightArm.rotation.x = -1.05 + Math.cos(npc.phase * 6.8) * 0.08;
          npc.head.rotation.y = Math.sin(npc.phase * 0.9) * 0.14;
        } else if (npc.mode === 'converse') {
          npc.rightArm.rotation.x = -0.35 + Math.sin(npc.phase * 2.5) * 0.25;
          npc.head.rotation.y = Math.sin(npc.phase * 1.3) * 0.22;
        } else if (npc.mode === 'mechanic') {
          npc.leftArm.rotation.x = -0.9 + Math.sin(npc.phase * 4.2) * 0.22;
          npc.rightArm.rotation.x = -0.9 + Math.cos(npc.phase * 4.6) * 0.22;
        } else if (npc.mode === 'patrol' && npc.waypoints && npc.waypoints.length > 0) {
          const idx = npc.wpIndex ?? 0;
          const wp = npc.waypoints[idx];
          const dx = wp.x - npc.root.position.x;
          const dz = wp.z - npc.root.position.z;
          const dist = Math.hypot(dx, dz);
          if (dist < 0.35) {
            npc.wpIndex = (idx + 1) % npc.waypoints.length;
          } else {
            const spd = (npc.speed ?? 2.2) * dt;
            npc.root.position.x += (dx / dist) * spd;
            npc.root.position.z += (dz / dist) * spd;
            const yaw = Math.atan2(dx, dz);
            npc.root.rotation.y = yaw;
            const swing = Math.sin(npc.phase * 6.2) * 0.45;
            npc.leftLeg.rotation.x = swing;
            npc.rightLeg.rotation.x = -swing;
            npc.leftArm.rotation.x = -swing * 0.65;
            npc.rightArm.rotation.x = swing * 0.65;
          }
        } else {
          npc.head.rotation.y = Math.sin(npc.phase * 0.7) * 0.18;
        }
      }

      // 2. Commander movement (camera-relative WASD/Arrows + Shift sprint + Click-to-Move)
      let moving = false;
      let moveX = 0;
      let moveZ = 0;
      const sprinting = activeKeys.has('ShiftLeft') || activeKeys.has('ShiftRight');

      if (!inputPaused) {
        let forward = 0;
        let right = 0;
        if (activeKeys.has('KeyW') || activeKeys.has('ArrowUp')) forward += 1;
        if (activeKeys.has('KeyS') || activeKeys.has('ArrowDown')) forward -= 1;
        if (activeKeys.has('KeyD') || activeKeys.has('ArrowRight')) right += 1;
        if (activeKeys.has('KeyA') || activeKeys.has('ArrowLeft')) right -= 1;

        if (forward !== 0 || right !== 0) {
          walkTarget = null;
          moveTargetRingMat.opacity = 0;
          const fwdX = -Math.sin(camYaw);
          const fwdZ = -Math.cos(camYaw);
          const rgtX = Math.cos(camYaw);
          const rgtZ = -Math.sin(camYaw);
          moveX = fwdX * forward + rgtX * right;
          moveZ = fwdZ * forward + rgtZ * right;
          const len = Math.hypot(moveX, moveZ) || 1;
          moveX /= len;
          moveZ /= len;
          moving = true;
        } else if (walkTarget) {
          const dx = walkTarget.x - cmdX;
          const dz = walkTarget.z - cmdZ;
          const d = Math.hypot(dx, dz);
          if (d < 0.3) {
            walkTarget = null;
            moveTargetRingMat.opacity = 0;
          } else {
            moveX = dx / d;
            moveZ = dz / d;
            moving = true;
            moveTargetRingMat.opacity = Math.max(0.25, moveTargetRingMat.opacity - dt * 0.25);
          }
        }
      }

      if (moving) {
        const speed = sprinting ? 9.6 : 5.8;
        const nx = cmdX + moveX * speed * dt;
        const nz = cmdZ + moveZ * speed * dt;
        if (!isBlocked(nx, cmdZ)) cmdX = nx;
        if (!isBlocked(cmdX, nz)) cmdZ = nz;

        const targetYaw = Math.atan2(moveX, moveZ);
        let diff = targetYaw - cmdYaw;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        cmdYaw += diff * (1 - Math.exp(-13 * dt));

        walkCycle += dt * (sprinting ? 13.0 : 8.8);
        const swing = Math.sin(walkCycle) * (sprinting ? 0.72 : 0.48);
        commander.leftLeg.rotation.x = swing;
        commander.rightLeg.rotation.x = -swing;
        commander.leftArm.rotation.x = -swing * 0.75;
        commander.rightArm.rotation.x = swing * 0.75;
        commander.root.position.y = Math.abs(Math.sin(walkCycle)) * (sprinting ? 0.11 : 0.055);

        // Stride-synced metallic footstep callback
        const sign = Math.sin(walkCycle) >= 0 ? 1 : -1;
        if (sign !== lastFootstepSign) {
          lastFootstepSign = sign;
          callbacks.onFootstep?.();
        }
      } else {
        commander.leftLeg.rotation.x = THREE.MathUtils.damp(commander.leftLeg.rotation.x, 0, 10, dt);
        commander.rightLeg.rotation.x = THREE.MathUtils.damp(commander.rightLeg.rotation.x, 0, 10, dt);
        commander.leftArm.rotation.x = THREE.MathUtils.damp(commander.leftArm.rotation.x, 0, 10, dt);
        commander.rightArm.rotation.x = THREE.MathUtils.damp(commander.rightArm.rotation.x, 0, 10, dt);
        commander.root.position.y = THREE.MathUtils.damp(commander.root.position.y, 0, 10, dt);
      }

      commander.root.position.x = cmdX;
      commander.root.position.z = cmdZ;
      commander.root.rotation.y = cmdYaw;

      // 3. Nearest station proximity check & diegetic highlight + head look-at
      let bestSt: LobbyStationDef | null = null;
      let bestD = Infinity;
      for (const st of LOBBY_STATIONS) {
        const d = Math.hypot(cmdX - st.x, cmdZ - st.z);
        if (d <= st.interactRadius && d < bestD) {
          bestD = d;
          bestSt = st;
        }
      }
      nearestStation = bestSt;

      for (const [id, ring] of stationRings.entries()) {
        const active = bestSt?.id === id;
        ring.mat.opacity = THREE.MathUtils.damp(ring.mat.opacity, active ? 0.85 : 0.24, 10, dt);
      }

      // Commander subtle head look-at toward nearby station
      if (bestSt) {
        const desiredLook = Math.atan2(bestSt.x - cmdX, bestSt.z - cmdZ) - cmdYaw;
        let ld = desiredLook;
        while (ld > Math.PI) ld -= Math.PI * 2;
        while (ld < -Math.PI) ld += Math.PI * 2;
        commander.head.rotation.y = THREE.MathUtils.damp(
          commander.head.rotation.y,
          THREE.MathUtils.clamp(ld, -0.75, 0.75),
          8,
          dt
        );
      } else {
        commander.head.rotation.y = THREE.MathUtils.damp(commander.head.rotation.y, 0, 8, dt);
      }

      // 4. Smooth angled third-person follow camera (clamped inside compound ceiling & walls)
      const desiredCamX = THREE.MathUtils.clamp(cmdX + Math.sin(camYaw) * Math.cos(camPitch) * camDist, -28.4, 28.4);
      const desiredCamY = THREE.MathUtils.clamp(1.8 + Math.sin(camPitch) * camDist, 2.6, 8.2);
      const desiredCamZ = THREE.MathUtils.clamp(cmdZ + Math.cos(camYaw) * Math.cos(camPitch) * camDist, -23.4, 23.8);
      _camGoal.set(desiredCamX, desiredCamY, desiredCamZ);
      _camLook.set(cmdX, 1.85, cmdZ - Math.cos(camYaw) * 1.4);

      if (!camInitialized) {
        camera.position.copy(_camGoal);
        camera.lookAt(_camLook);
        camInitialized = true;
      } else {
        camera.position.x = THREE.MathUtils.damp(camera.position.x, _camGoal.x, 7.5, dt);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, _camGoal.y, 7.5, dt);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, _camGoal.z, 7.5, dt);
        camera.lookAt(_camLook);
      }

      // 5. Project active station prompt to 2D screen coords for diegetic [E] HUD overlay
      if (callbacks.onPromptChange) {
        if (!bestSt || inputPaused) {
          if (lastPromptKey !== '') {
            lastPromptKey = '';
            callbacks.onPromptChange(null);
          }
        } else {
          _vA.set(bestSt.x, bestSt.promptY, bestSt.z);
          _vA.project(camera);
          const sx = ((_vA.x + 1) * 0.5) * viewportW;
          const sy = ((-_vA.y + 1) * 0.5) * viewportH;
          const visible = _vA.z < 1 && sx > -120 && sx < viewportW + 120 && sy > -80 && sy < viewportH + 80;
          const locked = bestSt.reqLevel !== undefined && currentAccountLevel < bestSt.reqLevel;
          const nextKey = `${bestSt.id}:${locked ? 1 : 0}:${Math.round(sx / 4)}:${Math.round(sy / 4)}:${visible ? 1 : 0}`;
          if (nextKey !== lastPromptKey) {
            lastPromptKey = nextKey;
            callbacks.onPromptChange({
              id: bestSt.id,
              label: bestSt.label,
              actionHint: bestSt.actionHint,
              reqLevel: bestSt.reqLevel,
              locked,
              screenX: sx,
              screenY: sy,
              visible,
            });
          }
        }
      }
    },
    dispose() {
      geos.forEach((g) => g.dispose());
      mats.forEach((m) => m.dispose());
      texs.forEach((t) => t.dispose());
    },
  };
}
