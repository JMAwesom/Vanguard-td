import * as THREE from 'three';
import type { TowerType } from './types';

export type LobbyStationId = 'command_post' | 'armory' | 'contracts' | 'server_room' | 'forge' | 'motor_pool';

export interface LobbyStationDef {
  id: LobbyStationId;
  label: string;
  actionHint: string;
  x: number;
  z: number;
  /** Interaction radius from center */
  interactRadius: number;
  /** Anchor height for floating diegetic prompt */
  promptY: number;
  /** Optional minimum account level */
  reqLevel?: number;
  accentHex: string;
  /** Safe walk-to target when navigating to this bay */
  approachX: number;
  approachZ: number;
}

export const LOBBY_STATIONS: LobbyStationDef[] = [
  {
    id: 'command_post',
    label: 'Global Ops',
    actionHint: 'Open Deployment Map',
    x: 0,
    z: 2,
    interactRadius: 6.4,
    promptY: 5.4,
    accentHex: '#38bdf8',
    approachX: 0,
    approachZ: 7.4,
  },
  {
    id: 'armory',
    label: 'Quartermaster',
    actionHint: 'Shop & Inventory',
    x: 21.6,
    z: 4.5,
    interactRadius: 7.8,
    promptY: 3.6,
    accentHex: '#f59e0b',
    approachX: 18.6,
    approachZ: 4.5,
  },
  {
    id: 'contracts',
    label: 'Comms & Intel',
    actionHint: 'Contracts & Unit Compare',
    x: -21.8,
    z: 5.5,
    interactRadius: 6.6,
    promptY: 3.4,
    reqLevel: 50,
    accentHex: '#f0ad42',
    approachX: -18.2,
    approachZ: 5.5,
  },
  {
    id: 'server_room',
    label: 'Intel Vault',
    actionHint: 'Codex, Profile & Achievements',
    x: -21.8,
    z: -10.5,
    interactRadius: 6.2,
    promptY: 3.4,
    accentHex: '#38bdf8',
    approachX: -18.2,
    approachZ: -10.5,
  },
  {
    id: 'forge',
    label: 'Prototype Forge',
    actionHint: 'Fabrication Bay',
    x: 21.6,
    z: -13.5,
    interactRadius: 6.8,
    promptY: 3.8,
    reqLevel: 75,
    accentHex: '#e07a5f',
    approachX: 17.8,
    approachZ: -13.5,
  },
  {
    id: 'motor_pool',
    label: 'Flight Deck',
    actionHint: 'Quick Launch Deploy',
    x: 0,
    z: -21.8,
    interactRadius: 6.4,
    promptY: 3.3,
    accentHex: '#38bdf8',
    approachX: 0,
    approachZ: -19.5,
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
  onArriveStation?: (stationId: LobbyStationId) => void;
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
  focusStation: (stationId: LobbyStationId | null, autoInteract?: boolean) => void;
  getNearestStation: () => LobbyStationDef | null;
  setQuality: (q: 'high' | 'low') => void;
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
const _camGoal = new THREE.Vector3();
const _camLook = new THREE.Vector3();
const _dummy = new THREE.Object3D();
const _tint = new THREE.Color();

// ---------------------------------------------------------------------------
// Procedural Canvas Textures (Zero 404s, SRGBColorSpace)
// ---------------------------------------------------------------------------

function makeCarrierFloorTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#aeb6bf';
  ctx.fillRect(0, 0, 512, 512);

  // Subtle brushed aluminum grain
  for (let i = 0; i < 420; i++) {
    const x = (i * 89) % 512;
    const y = (i * 193) % 512;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.08)' : 'rgba(30,40,55,0.04)';
    ctx.fillRect(x, y, 42, 3);
  }
  // Clean square deck panel seams matching carrier hangar deck
  ctx.strokeStyle = 'rgba(54, 66, 82, 0.34)';
  ctx.lineWidth = 3;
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
  // Subtle panel bevel highlight
  ctx.strokeStyle = 'rgba(255,255,255,0.22)';
  ctx.lineWidth = 1.5;
  for (let x = 0; x < 512; x += 128) {
    for (let y = 0; y < 512; y += 128) {
      ctx.strokeRect(x + 4, y + 4, 120, 120);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(10, 9);
  tex.anisotropy = 8;
  return tex;
}

function makeWallPanelTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#9aa4b2';
  ctx.fillRect(0, 0, 512, 512);

  for (let y = 0; y < 512; y += 128) {
    for (let x = 0; x < 512; x += 128) {
      const shade = ((x + y) / 128) % 2 === 0 ? '#a4aebc' : '#949eae';
      ctx.fillStyle = shade;
      ctx.fillRect(x + 6, y + 6, 116, 116);
      ctx.strokeStyle = '#39424f';
      ctx.lineWidth = 4;
      ctx.strokeRect(x + 3, y + 3, 122, 122);
      // Corner bolts
      ctx.fillStyle = '#4c5766';
      for (const [bx, by] of [
        [x + 14, y + 14],
        [x + 114, y + 14],
        [x + 14, y + 114],
        [x + 114, y + 114],
      ]) {
        ctx.beginPath();
        ctx.arc(bx, by, 3, 0, Math.PI * 2);
        ctx.fill();
      }
      // Vent slats on alternating panels
      if ((x / 128 + y / 128) % 3 === 0) {
        ctx.fillStyle = '#2d3540';
        for (let v = 0; v < 4; v++) {
          ctx.fillRect(x + 34, y + 38 + v * 12, 60, 5);
        }
      }
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 1.4);
  tex.anisotropy = 4;
  return tex;
}

function makeFlightDeckTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 1024;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#232830';
  ctx.fillRect(0, 0, 512, 1024);

  // Subtle asphalt wear streaks
  for (let i = 0; i < 600; i++) {
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.09)';
    ctx.fillRect((i * 41) % 512, (i * 97) % 1024, 3, 60);
  }
  // Yellow foul lines on edges
  ctx.fillStyle = '#e8a829';
  ctx.fillRect(26, 0, 14, 1024);
  ctx.fillRect(472, 0, 14, 1024);

  // Red & white striped foul edge ticks
  for (let y = 0; y < 1024; y += 64) {
    ctx.fillStyle = y % 128 === 0 ? '#f8fafc' : '#dc2626';
    ctx.fillRect(8, y, 10, 40);
    ctx.fillRect(494, y, 10, 40);
  }

  // White centerline dashes & runway threshold bars
  ctx.fillStyle = '#f1f5f9';
  for (let y = 60; y < 860; y += 110) {
    ctx.fillRect(246, y, 20, 62);
  }
  // Zebra threshold markings near bow launch
  for (let x = 78; x <= 410; x += 48) {
    ctx.fillRect(x, 890, 26, 98);
  }
  // Catapult rail groove
  ctx.fillStyle = '#0f1318';
  ctx.fillRect(252, 0, 8, 1024);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

function makeSkyDomeTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d')!;
  const grad = ctx.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0.0, '#6c9ec4');
  grad.addColorStop(0.28, '#9bc0d9');
  grad.addColorStop(0.46, '#e8e2d0');
  grad.addColorStop(0.54, '#f5deb3');
  grad.addColorStop(0.64, '#d9d3c3');
  grad.addColorStop(1.0, '#b5bfba');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  // Soft golden sun glow near horizon
  const sunGrad = ctx.createRadialGradient(256, 250, 10, 256, 250, 145);
  sunGrad.addColorStop(0, 'rgba(255, 250, 224, 0.92)');
  sunGrad.addColorStop(0.35, 'rgba(255, 228, 168, 0.42)');
  sunGrad.addColorStop(1, 'rgba(255, 220, 150, 0)');
  ctx.fillStyle = sunGrad;
  ctx.fillRect(0, 100, 512, 300);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeLandscapeTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 1024;
  const ctx = c.getContext('2d')!;
  // Warm sunlit olive-gold aerial countryside far below the helicarrier
  ctx.fillStyle = '#a3a67c';
  ctx.fillRect(0, 0, 1024, 1024);

  // Soft patchwork plains & ridges
  for (let i = 0; i < 65; i++) {
    const x = (i * 173) % 1024;
    const y = (i * 251) % 1024;
    const rx = 70 + (i % 5) * 42;
    const ry = 55 + (i % 4) * 38;
    ctx.fillStyle = i % 3 === 0 ? 'rgba(130, 142, 92, 0.48)' : i % 3 === 1 ? 'rgba(196, 178, 128, 0.42)' : 'rgba(98, 118, 86, 0.36)';
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, (i % 6) * 0.4, 0, Math.PI * 2);
    ctx.fill();
  }
  // Winding silver-blue river cutting toward the horizon
  ctx.strokeStyle = '#7ba8b8';
  ctx.lineWidth = 46;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(410, 1024);
  ctx.bezierCurveTo(470, 760, 580, 620, 520, 380);
  ctx.bezierCurveTo(465, 190, 560, 90, 620, 0);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(218, 240, 248, 0.55)';
  ctx.lineWidth = 14;
  ctx.stroke();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function makePodMarqueeTexture(podNum: number, active: boolean): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 128;
  const ctx = c.getContext('2d')!;
  const grad = ctx.createLinearGradient(0, 0, 512, 0);
  grad.addColorStop(0, '#071426');
  grad.addColorStop(0.5, active ? '#0e3c72' : '#0b213b');
  grad.addColorStop(1, '#071426');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 128);
  ctx.strokeStyle = active ? '#38bdf8' : '#1e5b8a';
  ctx.lineWidth = 8;
  ctx.strokeRect(4, 4, 504, 120);

  ctx.fillStyle = '#e0f2fe';
  ctx.font = 'bold 42px "Arial Narrow", Impact, sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(`POD ${podNum}`, 34, 48);

  ctx.textAlign = 'right';
  ctx.fillStyle = active ? '#7dd3fc' : '#64748b';
  ctx.font = 'bold 30px monospace';
  ctx.fillText(active ? '0 / 6' : 'READY', 478, 48);

  ctx.textAlign = 'left';
  ctx.fillStyle = active ? '#f8fafc' : '#94a3b8';
  ctx.font = 'bold 26px "Arial Narrow", sans-serif';
  ctx.fillText(active ? 'WALK IN · [E]' : 'STANDBY', 34, 92);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function makePodNumberTexture(num: number): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#0c5bd6';
  ctx.fillRect(0, 0, 256, 256);
  ctx.strokeStyle = '#60a5fa';
  ctx.lineWidth = 14;
  ctx.strokeRect(10, 10, 236, 236);
  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 160px "Arial Narrow", Impact, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(String(num), 128, 136);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeNextDropsTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 280;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#0f141c';
  ctx.fillRect(0, 0, 1024, 280);
  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 10;
  ctx.strokeRect(6, 6, 1012, 268);
  ctx.fillStyle = '#f59e0b';
  ctx.fillRect(10, 256, 1004, 14);

  ctx.fillStyle = '#fbbf24';
  ctx.font = 'bold 54px "Arial Narrow", Impact, sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('NEXT DROPS', 52, 74);

  ctx.textAlign = 'right';
  ctx.fillStyle = '#38bdf8';
  ctx.font = 'bold 34px monospace';
  ctx.fillText('CARRIER BAY 01', 972, 74);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#f1f5f9';
  ctx.font = 'bold 48px "Arial Narrow", Impact, sans-serif';
  ctx.fillText('PRESS PLAY [F] OR WALK INTO A POD', 512, 174);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function makeSignTexture(title: string, subtitle: string, accent: string): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 148;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#0f1722';
  ctx.fillRect(0, 0, 512, 148);
  ctx.fillStyle = accent;
  ctx.fillRect(6, 6, 500, 12);
  ctx.strokeStyle = '#475569';
  ctx.lineWidth = 4;
  ctx.strokeRect(4, 4, 504, 140);

  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 42px "Arial Narrow", Impact, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(title.toUpperCase(), 256, 68);

  ctx.fillStyle = accent;
  ctx.font = 'bold 21px monospace';
  ctx.fillText(subtitle.toUpperCase(), 256, 112);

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
  ctx.fillStyle = '#073c8a';
  ctx.fillRect(0, 0, 512, 256);

  // Subtle glowing oceans & graticule
  ctx.strokeStyle = 'rgba(125, 211, 252, 0.32)';
  ctx.lineWidth = 1.5;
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
  // Bright green-cyan stylized continents matching reference globe
  ctx.fillStyle = 'rgba(110, 231, 183, 0.85)';
  const continents = [
    [108, 86, 62, 42],
    [146, 166, 30, 48],
    [258, 72, 52, 30],
    [264, 134, 36, 48],
    [354, 82, 72, 38],
    [412, 174, 36, 22],
  ];
  for (const [bx, by, rx, ry] of continents) {
    ctx.beginPath();
    ctx.ellipse(bx, by, rx, ry, 0.14, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeCorkboardTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#5c4b37';
  ctx.fillRect(0, 0, 512, 256);
  ctx.strokeStyle = '#1e293b';
  ctx.lineWidth = 10;
  ctx.strokeRect(5, 5, 502, 246);
  const sheets = [
    [28, 26, 108, 128, '#e2e8f0'],
    [164, 34, 128, 106, '#fef3c7'],
    [324, 24, 152, 134, '#e2e8f0'],
    [94, 162, 118, 72, '#cbd5e1'],
    [262, 164, 162, 68, '#fef3c7'],
  ] as const;
  for (const [x, y, w, h, col] of sheets) {
    ctx.fillStyle = col;
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = '#334155';
    ctx.fillRect(x + 12, y + 18, w - 24, 6);
    ctx.fillRect(x + 12, y + 32, w - 38, 4);
    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.arc(x + w / 2, y + 8, 5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = '#ef4444';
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
  return tex;
}

export function buildCommandLobbyScene(callbacks: CommandLobbyCallbacks = {}): CommandLobbyScene {
  const group = new THREE.Group();
  group.name = 'sky_carrier_lobby';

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

  // -------------------------------------------------------------------------
  // Shared Carrier PBR Material Palette (crisp white/blue pods, steel hangar, warm orange pit)
  // -------------------------------------------------------------------------
  const floorTex = tTex(makeCarrierFloorTexture());
  const wallTex = tTex(makeWallPanelTexture());
  const deckTex = tTex(makeFlightDeckTexture());
  const floorMat = tMat(new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.52, metalness: 0.3 }));
  const wallPanelMat = tMat(new THREE.MeshStandardMaterial({ map: wallTex, roughness: 0.62, metalness: 0.36 }));
  const girderMat = tMat(new THREE.MeshStandardMaterial({ color: 0x1e2530, roughness: 0.45, metalness: 0.68 }));
  const darkSteelMat = tMat(new THREE.MeshStandardMaterial({ color: 0x141922, roughness: 0.42, metalness: 0.72 }));
  const lightSteelMat = tMat(new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.4, metalness: 0.32 }));
  const podWhiteMat = tMat(new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.35, metalness: 0.16 }));
  const podBlueMat = tMat(new THREE.MeshStandardMaterial({ color: 0x0b5ed7, roughness: 0.32, metalness: 0.28 }));
  const podFrameMat = tMat(new THREE.MeshStandardMaterial({ color: 0xb0c8e8, roughness: 0.38, metalness: 0.42 }));
  const showroomWhiteMat = tMat(new THREE.MeshStandardMaterial({ color: 0xeef2f6, roughness: 0.46, metalness: 0.1 }));
  const pitOrangeMat = tMat(new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.42, metalness: 0.22 }));
  const pitDarkOrangeMat = tMat(new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.5, metalness: 0.18 }));
  const flightDeckMat = tMat(new THREE.MeshStandardMaterial({ map: deckTex, roughness: 0.85, metalness: 0.15 }));
  const jetMat = tMat(new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.36, metalness: 0.55 }));
  const jetDarkMat = tMat(new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.42, metalness: 0.6 }));
  const canopyMat = tMat(new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.12, metalness: 0.8, emissive: 0x0c4a6e, emissiveIntensity: 0.35 }));
  const cyanGlowMat = tMat(new THREE.MeshStandardMaterial({ color: 0x7dd3fc, emissive: 0x0ea5e9, emissiveIntensity: 1.9, roughness: 0.15 }));
  const bluePortalMat = tMat(new THREE.MeshStandardMaterial({ color: 0x0b1f3a, emissive: 0x1d4ed8, emissiveIntensity: 1.35, roughness: 0.2 }));
  const amberGlowMat = tMat(new THREE.MeshStandardMaterial({ color: 0xfcd34d, emissive: 0xf59e0b, emissiveIntensity: 1.6, roughness: 0.25 }));
  const whiteGlowMat = tMat(new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xe0f2fe, emissiveIntensity: 1.35, roughness: 0.2 }));
  const redGlowMat = tMat(new THREE.MeshStandardMaterial({ color: 0xf87171, emissive: 0xdc2626, emissiveIntensity: 1.6, roughness: 0.25 }));
  const greenGlowMat = tMat(new THREE.MeshStandardMaterial({ color: 0x86efac, emissive: 0x22c55e, emissiveIntensity: 1.3, roughness: 0.25 }));
  const oliveMat = tMat(new THREE.MeshStandardMaterial({ color: 0x4b5c41, roughness: 0.78, metalness: 0.15 }));
  const coyoteMat = tMat(new THREE.MeshStandardMaterial({ color: 0x8f7a52, roughness: 0.75, metalness: 0.12 }));

  // -------------------------------------------------------------------------
  // Balanced Golden-Hour Airborne Lighting Rig (<= 1 shadow caster)
  // -------------------------------------------------------------------------
  const hemi = new THREE.HemisphereLight(0xcfe4f8, 0x6b7280, 1.05);
  group.add(hemi);

  const sun = new THREE.DirectionalLight(0xfff0cc, 1.85);
  sun.position.set(16, 42, -55); // Warm sunlight pouring straight in through the open bow hangar bay!
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.camera.left = -38;
  sun.shadow.camera.right = 38;
  sun.shadow.camera.top = 36;
  sun.shadow.camera.bottom = -36;
  sun.shadow.camera.near = 4;
  sun.shadow.camera.far = 140;
  sun.shadow.bias = -0.0005;
  sun.shadow.normalBias = 0.025;
  group.add(sun);

  const fillLight = new THREE.DirectionalLight(0xdbeafe, 0.72);
  fillLight.position.set(-18, 22, 32);
  group.add(fillLight);

  const globeLight = new THREE.PointLight(0x38bdf8, 16, 22, 1.4);
  globeLight.position.set(0, 4.5, 2);
  group.add(globeLight);

  const showroomLight = new THREE.PointLight(0xf8fafc, 22, 26, 1.2);
  showroomLight.position.set(22.8, 5.2, 4.5);
  group.add(showroomLight);

  const commsLight = new THREE.PointLight(0xf59e0b, 10, 18, 1.5);
  commsLight.position.set(-22, 4.8, 5.5);
  group.add(commsLight);

  const vaultLight = new THREE.PointLight(0x38bdf8, 10, 18, 1.5);
  vaultLight.position.set(-22, 4.8, -10.5);
  group.add(vaultLight);

  const forgeLight = new THREE.PointLight(0xff6b35, 14, 20, 1.4);
  forgeLight.position.set(22, 4.8, -13.5);
  group.add(forgeLight);

  // Colliders
  const colliders: AABB[] = [];
  const addCollider = (cx: number, cz: number, w: number, d: number) => {
    colliders.push({ minX: cx - w / 2, maxX: cx + w / 2, minZ: cz - d / 2, maxZ: cz + d / 2 });
  };

  let blobShadowMat: THREE.MeshBasicMaterial | null = null;
  let blobShadowGeo: THREE.PlaneGeometry | null = null;

  // -------------------------------------------------------------------------
  // Composite Tactical Humanoid Rig (Commander & Carrier Crew)
  // -------------------------------------------------------------------------
  const makeSoldierRig = (
    suitHex: number,
    vestHex: number,
    helmetHex: number,
    visorHex = 0x38bdf8
  ): NpcActor => {
    const root = new THREE.Group();
    const suitMat = tMat(new THREE.MeshStandardMaterial({ color: suitHex, roughness: 0.78, metalness: 0.1 }));
    const vestMat = tMat(new THREE.MeshStandardMaterial({ color: vestHex, roughness: 0.65, metalness: 0.22 }));
    const helmMat = tMat(new THREE.MeshStandardMaterial({ color: helmetHex, roughness: 0.55, metalness: 0.3 }));
    const skinMat = tMat(new THREE.MeshStandardMaterial({ color: 0xd9ae89, roughness: 0.75, metalness: 0.02 }));
    const bootMat = tMat(new THREE.MeshStandardMaterial({ color: 0x1e242b, roughness: 0.85, metalness: 0.1 }));
    const visorMat = tMat(new THREE.MeshStandardMaterial({ color: visorHex, emissive: visorHex, emissiveIntensity: 0.9, roughness: 0.2 }));

    const makeLeg = (sx: number) => {
      const leg = new THREE.Group();
      leg.position.set(sx, 0.78, 0);
      const thigh = new THREE.Mesh(tGeo(new THREE.BoxGeometry(0.24, 0.62, 0.26)), suitMat);
      thigh.position.y = -0.31;
      thigh.castShadow = true;
      const boot = new THREE.Mesh(tGeo(new THREE.BoxGeometry(0.26, 0.22, 0.34)), bootMat);
      boot.position.set(0, -0.67, 0.04);
      boot.castShadow = true;
      leg.add(thigh, boot);
      return leg;
    };
    const leftLeg = makeLeg(-0.15);
    const rightLeg = makeLeg(0.15);
    root.add(leftLeg, rightLeg);

    const torso = new THREE.Mesh(tGeo(new THREE.BoxGeometry(0.58, 0.68, 0.32)), suitMat);
    torso.position.y = 1.12;
    torso.castShadow = true;
    const vest = new THREE.Mesh(tGeo(new THREE.BoxGeometry(0.62, 0.52, 0.38)), vestMat);
    vest.position.y = 1.16;
    vest.castShadow = true;
    const belt = new THREE.Mesh(tGeo(new THREE.BoxGeometry(0.6, 0.1, 0.36)), bootMat);
    belt.position.y = 0.82;
    const pack = new THREE.Mesh(tGeo(new THREE.BoxGeometry(0.42, 0.48, 0.2)), bootMat);
    pack.position.set(0, 1.16, -0.26);
    pack.castShadow = true;
    root.add(torso, vest, belt, pack);

    const makeArm = (sx: number) => {
      const arm = new THREE.Group();
      arm.position.set(sx, 1.38, 0);
      const pauldron = new THREE.Mesh(tGeo(new THREE.BoxGeometry(0.26, 0.18, 0.28)), vestMat);
      pauldron.position.y = -0.02;
      const sleeve = new THREE.Mesh(tGeo(new THREE.BoxGeometry(0.2, 0.52, 0.22)), suitMat);
      sleeve.position.y = -0.28;
      sleeve.castShadow = true;
      const glove = new THREE.Mesh(tGeo(new THREE.BoxGeometry(0.18, 0.14, 0.18)), bootMat);
      glove.position.y = -0.56;
      arm.add(pauldron, sleeve, glove);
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
    const helmet = new THREE.Mesh(tGeo(new THREE.BoxGeometry(0.42, 0.24, 0.44)), helmMat);
    helmet.position.set(0, 0.28, -0.01);
    helmet.castShadow = true;
    const visor = new THREE.Mesh(tGeo(new THREE.BoxGeometry(0.34, 0.09, 0.05)), visorMat);
    visor.position.set(0, 0.2, 0.18);
    head.add(skull, helmet, visor);
    root.add(head);

    if (!blobShadowMat) {
      const c = document.createElement('canvas');
      c.width = c.height = 64;
      const cx = c.getContext('2d')!;
      const grad = cx.createRadialGradient(32, 32, 4, 32, 32, 31);
      grad.addColorStop(0, 'rgba(15,23,42,0.56)');
      grad.addColorStop(0.6, 'rgba(15,23,42,0.22)');
      grad.addColorStop(1, 'rgba(15,23,42,0)');
      cx.fillStyle = grad;
      cx.fillRect(0, 0, 64, 64);
      blobShadowMat = tMat(new THREE.MeshBasicMaterial({ map: tTex(new THREE.CanvasTexture(c)), transparent: true, depthWrite: false }));
      blobShadowGeo = tGeo(new THREE.PlaneGeometry(1.45, 1.45));
    }
    const blob = new THREE.Mesh(blobShadowGeo!, blobShadowMat);
    blob.rotation.x = -Math.PI / 2;
    blob.position.y = 0.025;
    blob.renderOrder = 1;
    root.add(blob);

    return { root, leftArm, rightArm, leftLeg, rightLeg, head, mode: 'idle', phase: Math.random() * 6.28 };
  };

  // -------------------------------------------------------------------------
  // Composite Stealth Fighter Jet Builder (F-22 / F-35 Silhouette)
  // -------------------------------------------------------------------------
  const makeFighterJet = (scale = 1): THREE.Group => {
    const jet = new THREE.Group();
    const fuselage = new THREE.Mesh(tGeo(new THREE.BoxGeometry(1.9, 0.72, 6.2)), jetMat);
    fuselage.position.y = 0.88;
    fuselage.castShadow = true;
    const nose = new THREE.Mesh(tGeo(new THREE.ConeGeometry(0.95, 3.2, 4)), jetMat);
    nose.rotation.x = -Math.PI / 2;
    nose.rotation.z = Math.PI / 4;
    nose.scale.set(1.0, 1.0, 0.45);
    nose.position.set(0, 0.85, -4.6);
    const wing = new THREE.Mesh(tGeo(new THREE.BoxGeometry(8.2, 0.16, 2.8)), jetMat);
    wing.position.set(0, 0.9, 0.25);
    wing.castShadow = true;
    // Swept angled wingtips
    for (const s of [-1, 1]) {
      const fin = new THREE.Mesh(tGeo(new THREE.BoxGeometry(0.16, 1.65, 1.75)), jetDarkMat);
      fin.position.set(s * 1.15, 1.55, 2.45);
      fin.rotation.z = s * -0.44;
      jet.add(fin);
      const tailWing = new THREE.Mesh(tGeo(new THREE.BoxGeometry(2.6, 0.14, 1.5)), jetDarkMat);
      tailWing.position.set(s * 2.1, 0.86, 2.75);
      jet.add(tailWing);
      const exhaust = new THREE.Mesh(tGeo(new THREE.BoxGeometry(0.62, 0.45, 0.75)), darkSteelMat);
      exhaust.position.set(s * 0.56, 0.88, 3.25);
      jet.add(exhaust);
    }
    const canopy = new THREE.Mesh(tGeo(new THREE.BoxGeometry(0.92, 0.52, 2.5)), canopyMat);
    canopy.position.set(0, 1.38, -1.65);
    // Landing gear struts
    for (const [gx, gz] of [
      [0, -2.5],
      [-1.0, 1.0],
      [1.0, 1.0],
    ]) {
      const strut = new THREE.Mesh(tGeo(new THREE.CylinderGeometry(0.08, 0.08, 0.65, 6)), darkSteelMat);
      strut.position.set(gx, 0.34, gz);
      jet.add(strut);
    }
    jet.add(fuselage, nose, wing, canopy);
    jet.scale.setScalar(scale);
    return jet;
  };

  // =========================================================================
  // 1. AIRBORNE SKY DOME, GOLDEN-HOUR CLOUDS & DISTANT VALLEY FAR BELOW
  // =========================================================================
  const skyDome = new THREE.Mesh(
    tGeo(new THREE.SphereGeometry(290, 24, 16)),
    tMat(new THREE.MeshBasicMaterial({ map: tTex(makeSkyDomeTexture()), side: THREE.BackSide, fog: false }))
  );
  group.add(skyDome);

  const terrainBelow = new THREE.Mesh(
    tGeo(new THREE.PlaneGeometry(540, 540)),
    tMat(new THREE.MeshBasicMaterial({ map: tTex(makeLandscapeTexture()) }))
  );
  terrainBelow.rotation.x = -Math.PI / 2;
  terrainBelow.position.set(0, -58, -140);
  group.add(terrainBelow);

  // Volumetric-feeling layered sunlit cloud banks below & ahead of the carrier
  const cloudMat = tMat(new THREE.MeshBasicMaterial({ color: 0xfff8ea, transparent: true, opacity: 0.78 }));
  const cloudGeo = tGeo(new THREE.DodecahedronGeometry(10, 1));
  const cloudCount = 34;
  const clouds = new THREE.InstancedMesh(cloudGeo, cloudMat, cloudCount);
  for (let i = 0; i < cloudCount; i++) {
    const cx = -170 + (i % 9) * 42 + ((i * 19) % 18) - 9;
    const cz = -92 - Math.floor(i / 9) * 42 - ((i * 11) % 14);
    const cy = -24 + (i % 4) * 5.2;
    _dummy.position.set(cx, cy, cz);
    _dummy.scale.set(2.2 + (i % 3) * 0.75, 0.75 + (i % 2) * 0.35, 1.5 + (i % 4) * 0.4);
    _dummy.rotation.set(0, i * 0.9, 0);
    _dummy.updateMatrix();
    clouds.setMatrixAt(i, _dummy.matrix);
  }
  clouds.instanceMatrix.needsUpdate = true;
  clouds.computeBoundingSphere();
  group.add(clouds);

  // =========================================================================
  // 2. MAIN CARRIER HANGAR DECK, RIBBED WALLS & OPEN BOW APERTURE
  // =========================================================================
  const deckFloor = new THREE.Mesh(tGeo(new THREE.BoxGeometry(60, 1.2, 54)), floorMat);
  deckFloor.position.set(0, -0.6, -1); // Top sits cleanly at Y = 0
  deckFloor.receiveShadow = true;
  group.add(deckFloor);

  // Subtle floor guide lanes (cyan spine + orange Quartermaster + amber Comms + cyan Vault)
  const makeGuideStrip = (x: number, z: number, w: number, d: number, color: number) => {
    const m = tMat(
      new THREE.MeshBasicMaterial({
        color,
        transparent: true,
        opacity: 0.55,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
      })
    );
    const strip = new THREE.Mesh(tGeo(new THREE.PlaneGeometry(w, d)), m);
    strip.rotation.x = -Math.PI / 2;
    strip.position.set(x, 0.018, z);
    group.add(strip);
  };
  makeGuideStrip(-7.4, -4, 0.24, 34, 0x38bdf8);
  makeGuideStrip(7.4, -4, 0.24, 34, 0x38bdf8);
  makeGuideStrip(13.6, 4.5, 9.0, 0.28, 0xf59e0b); // Quartermaster lead
  makeGuideStrip(-13.6, 5.5, 9.0, 0.28, 0xf0ad42); // Comms lead
  makeGuideStrip(-13.6, -10.5, 9.0, 0.28, 0x38bdf8); // Vault lead
  makeGuideStrip(13.6, -13.5, 9.0, 0.28, 0xe07a5f); // Forge lead
  makeGuideStrip(0, -15.5, 0.4, 14, 0xf59e0b); // Bow launch guide

  // Soaring Ribbed Hangar Side Walls (Left X=-30, Right X=+30, Back Z=+26)
  const leftWall = new THREE.Mesh(tGeo(new THREE.BoxGeometry(1.4, 21, 56)), wallPanelMat);
  leftWall.position.set(-30, 10.5, -1);
  const rightWall = new THREE.Mesh(tGeo(new THREE.BoxGeometry(1.4, 21, 56)), wallPanelMat);
  rightWall.position.set(30, 10.5, -1);
  const backWall = new THREE.Mesh(tGeo(new THREE.BoxGeometry(62, 21, 1.4)), wallPanelMat);
  backWall.position.set(0, 10.5, 26);
  group.add(leftWall, rightWall, backWall);

  // Dark steel vertical structural girder ribs + glowing cyan vertical power rails
  for (let z = -22; z <= 22; z += 11) {
    for (const side of [-1, 1]) {
      const rib = new THREE.Mesh(tGeo(new THREE.BoxGeometry(1.6, 21, 1.35)), girderMat);
      rib.position.set(side * 28.8, 10.5, z);
      group.add(rib);
      const glowRail = new THREE.Mesh(tGeo(new THREE.BoxGeometry(0.18, 18.5, 0.22)), cyanGlowMat);
      glowRail.position.set(side * 27.95, 10.0, z);
      group.add(glowRail);
    }
    // Overhead steel roof truss spanning the soaring hangar
    const truss = new THREE.Mesh(tGeo(new THREE.BoxGeometry(60, 1.1, 1.2)), girderMat);
    truss.position.set(0, 20.4, z);
    group.add(truss);
  }

  // Sweeping Angled Carrier Blast Wings framing the Open Bow Exit (Z = -28 -> -56)
  for (const side of [-1, 1]) {
    const bowBulkhead = new THREE.Mesh(tGeo(new THREE.BoxGeometry(1.8, 19, 30)), wallPanelMat);
    bowBulkhead.position.set(side * 25.5, 9.5, -40);
    bowBulkhead.rotation.y = side * -0.22;
    group.add(bowBulkhead);
    const wingLip = new THREE.Mesh(tGeo(new THREE.BoxGeometry(1.4, 21, 1.8)), girderMat);
    wingLip.position.set(side * 21.8, 10.5, -27.5);
    group.add(wingLip);
    const wingCyan = new THREE.Mesh(tGeo(new THREE.BoxGeometry(0.28, 19, 0.35)), cyanGlowMat);
    wingCyan.position.set(side * 20.9, 10.2, -27.2);
    group.add(wingCyan);
  }
  // Open Bow safety railings (keep players safely aboard while keeping sky view wide open!)
  for (const [rx, rw] of [
    [-16.5, 10],
    [16.5, 10],
  ]) {
    const rail = new THREE.Mesh(tGeo(new THREE.BoxGeometry(rw, 1.1, 0.16)), girderMat);
    rail.position.set(rx, 0.55, -26.8);
    group.add(rail);
  }

  // =========================================================================
  // 3. TWIN ANGLED CARRIER FLIGHT DECKS, CONTROL TOWER & PARKED JETS (BOW)
  // =========================================================================
  const flightDeckBase = new THREE.Mesh(tGeo(new THREE.BoxGeometry(46, 2.2, 16)), darkSteelMat);
  flightDeckBase.position.set(0, -1.8, -33);
  group.add(flightDeckBase);

  // Ramp sloping cleanly from hangar deck (-26) down slightly to flight deck (-3.2)
  const bowRamp = new THREE.Mesh(tGeo(new THREE.BoxGeometry(10, 0.8, 14)), lightSteelMat);
  bowRamp.position.set(0, -1.45, -31.5);
  bowRamp.rotation.x = -0.2;
  group.add(bowRamp);

  // Twin angled launch runways extending straight out over the clouds!
  const makeRunway = (x: number, z: number, rotY: number, w: number, len: number) => {
    const rGroup = new THREE.Group();
    rGroup.position.set(x, -2.8, z);
    rGroup.rotation.y = rotY;
    const deck = new THREE.Mesh(tGeo(new THREE.BoxGeometry(w, 1.6, len)), flightDeckMat);
    deck.receiveShadow = true;
    rGroup.add(deck);
    // Glowing amber edge lights
    for (let lz = -len / 2 + 4; lz <= len / 2 - 4; lz += 8) {
      for (const sx of [-w / 2 + 0.5, w / 2 - 0.5]) {
        const lamp = new THREE.Mesh(tGeo(new THREE.BoxGeometry(0.45, 0.25, 0.45)), amberGlowMat);
        lamp.position.set(sx, 0.92, lz);
        rGroup.add(lamp);
      }
    }
    // Tall flight deck floodlight towers on bow corners
    const tower = new THREE.Mesh(tGeo(new THREE.BoxGeometry(0.55, 8.2, 0.55)), girderMat);
    tower.position.set(-w / 2 - 0.4, 4.1, -len / 2 + 5);
    const bar = new THREE.Mesh(tGeo(new THREE.BoxGeometry(2.4, 0.85, 0.45)), whiteGlowMat);
    bar.position.set(-w / 2 - 0.4, 8.4, -len / 2 + 5);
    rGroup.add(tower, bar);
    group.add(rGroup);
  };
  makeRunway(-11.5, -54, 0.14, 15.5, 48);
  makeRunway(10.5, -56, -0.18, 15.5, 48);

  // Raised Jet Blast Deflectors (JBDs) behind parked jets
  for (const [jx, jz, ry] of [
    [-11.2, -46, 0.14],
    [-6.2, -46.7, 0.14],
  ]) {
    const jbd = new THREE.Mesh(tGeo(new THREE.BoxGeometry(4.2, 2.1, 0.35)), girderMat);
    jbd.position.set(jx, -0.95, jz);
    jbd.rotation.x = -0.35;
    jbd.rotation.y = ry;
    group.add(jbd);
    const stripe = new THREE.Mesh(tGeo(new THREE.BoxGeometry(4.0, 0.24, 0.38)), amberGlowMat);
    stripe.position.set(jx, -0.1, jz - 0.35);
    stripe.rotation.y = ry;
    group.add(stripe);
  }

  // Carrier Island Control Tower (Port Bow edge)
  const island = new THREE.Group();
  island.position.set(-22.5, -2.0, -47);
  island.rotation.y = 0.08;
  const islBase = new THREE.Mesh(tGeo(new THREE.BoxGeometry(6.8, 7.5, 13.5)), wallPanelMat);
  islBase.position.y = 3.75;
  const islBridge = new THREE.Mesh(tGeo(new THREE.BoxGeometry(7.8, 3.0, 9.2)), girderMat);
  islBridge.position.y = 8.9;
  const islGlass = new THREE.Mesh(tGeo(new THREE.BoxGeometry(8.0, 1.35, 7.6)), amberGlowMat);
  islGlass.position.y = 9.0;
  const islCrown = new THREE.Mesh(tGeo(new THREE.BoxGeometry(5.6, 2.8, 6.2)), wallPanelMat);
  islCrown.position.y = 11.8;
  const islMast = new THREE.Mesh(tGeo(new THREE.CylinderGeometry(0.28, 0.52, 11.0, 8)), girderMat);
  islMast.position.set(0, 17.5, -1.0);
  const islBeacon = new THREE.Mesh(tGeo(new THREE.SphereGeometry(0.45, 10, 8)), redGlowMat);
  islBeacon.position.set(0, 23.2, -1.0);
  const islRadar = new THREE.Mesh(tGeo(new THREE.BoxGeometry(5.2, 0.55, 0.4)), lightSteelMat);
  islRadar.position.set(0, 16.2, -1.0);
  island.add(islBase, islBridge, islGlass, islCrown, islMast, islBeacon, islRadar);
  group.add(island);

  // 3 Parked Stealth Fighter Jets on the Flight Decks
  const jet1 = makeFighterJet(0.95);
  jet1.position.set(-13.8, -2.0, -52);
  jet1.rotation.y = 0.14;
  group.add(jet1);

  const jet2 = makeFighterJet(0.95);
  jet2.position.set(-8.6, -2.0, -53);
  jet2.rotation.y = 0.14;
  group.add(jet2);

  const jet3 = makeFighterJet(0.95);
  jet3.position.set(11.4, -2.0, -55);
  jet3.rotation.y = -0.18;
  group.add(jet3);

  // 2 Live Airborne Jets streaking past the carrier over the clouds!
  const flyJetA = makeFighterJet(0.88);
  const flyJetB = makeFighterJet(0.75);
  group.add(flyJetA, flyJetB);

  // =========================================================================
  // 4. CENTERPIECE: ORANGE HEXAGONAL BRIEFING PIT & HOLO-EARTH GLOBE (X:0, Z:2)
  // =========================================================================
  const pitGroup = new THREE.Group();
  pitGroup.position.set(0, 0, 2);
  // Crisp orange beveled hexagonal collar rim
  const pitRim = new THREE.Mesh(tGeo(new THREE.CylinderGeometry(5.45, 5.85, 0.72, 6, 1, true)), pitOrangeMat);
  pitRim.position.y = 0.36;
  pitGroup.add(pitRim);
  const pitCap = new THREE.Mesh(tGeo(new THREE.RingGeometry(4.2, 5.65, 6)), pitOrangeMat);
  pitCap.rotation.x = -Math.PI / 2;
  pitCap.rotation.z = Math.PI / 6;
  pitCap.position.y = 0.72;
  pitGroup.add(pitCap);
  const pitGlowEdge = new THREE.Mesh(tGeo(new THREE.TorusGeometry(4.32, 0.08, 8, 6)), amberGlowMat);
  pitGlowEdge.rotation.x = Math.PI / 2;
  pitGlowEdge.rotation.z = Math.PI / 6;
  pitGlowEdge.position.y = 0.72;
  pitGroup.add(pitGlowEdge);
  // Inner platform floor + white entrance steps
  const pitFloor = new THREE.Mesh(tGeo(new THREE.CylinderGeometry(4.5, 4.5, 0.25, 6)), showroomWhiteMat);
  pitFloor.rotation.y = Math.PI / 6;
  pitFloor.position.y = 0.05;
  pitGroup.add(pitFloor);
  for (let s = 0; s < 3; s++) {
    const step = new THREE.Mesh(tGeo(new THREE.BoxGeometry(2.6, 0.22, 0.65)), showroomWhiteMat);
    step.position.set(0, 0.52 - s * 0.2, 4.5 - s * 0.55);
    pitGroup.add(step);
  }
  const pitPedestal = new THREE.Mesh(tGeo(new THREE.CylinderGeometry(1.15, 1.45, 0.85, 12)), pitDarkOrangeMat);
  pitPedestal.position.y = 0.5;
  pitGroup.add(pitPedestal);
  group.add(pitGroup);

  // Rotating Holographic Earth Globe hovering above the orange briefing pit
  const holoGroup = new THREE.Group();
  holoGroup.position.set(0, 3.65, 2);
  const globe = new THREE.Mesh(
    tGeo(new THREE.SphereGeometry(1.75, 28, 20)),
    tMat(new THREE.MeshBasicMaterial({ map: tTex(makeHologramWorldTexture()), color: 0x67e8f9, transparent: true, opacity: 0.82 }))
  );
  const globeWire = new THREE.Mesh(
    tGeo(new THREE.SphereGeometry(1.82, 16, 12)),
    tMat(new THREE.MeshBasicMaterial({ color: 0x38bdf8, wireframe: true, transparent: true, opacity: 0.32 }))
  );
  const holoOrbitA = new THREE.Mesh(
    tGeo(new THREE.TorusGeometry(2.25, 0.032, 8, 48)),
    tMat(new THREE.MeshBasicMaterial({ color: 0x7dd3fc, transparent: true, opacity: 0.72 }))
  );
  holoOrbitA.rotation.x = Math.PI / 2.7;
  const holoOrbitB = new THREE.Mesh(
    tGeo(new THREE.TorusGeometry(2.48, 0.025, 8, 48)),
    tMat(new THREE.MeshBasicMaterial({ color: 0xf59e0b, transparent: true, opacity: 0.55 }))
  );
  holoOrbitB.rotation.set(Math.PI / 3.2, Math.PI / 4, 0);
  holoGroup.add(globe, globeWire, holoOrbitA, holoOrbitB);
  group.add(holoGroup);

  // Overhead Suspended "NEXT DROPS" Digital Banner
  const dropsBoard = new THREE.Group();
  dropsBoard.position.set(0, 9.6, -5.8);
  const dbFrame = new THREE.Mesh(tGeo(new THREE.BoxGeometry(11.6, 3.2, 0.55)), darkSteelMat);
  const dbFaceMat = tMat(new THREE.MeshBasicMaterial({ map: tTex(makeNextDropsTexture()) }));
  const dbFace = new THREE.Mesh(tGeo(new THREE.PlaneGeometry(11.2, 2.9)), dbFaceMat);
  dbFace.position.z = 0.29;
  const dbBack = new THREE.Mesh(tGeo(new THREE.PlaneGeometry(11.2, 2.9)), dbFaceMat);
  dbBack.position.z = -0.29;
  dbBack.rotation.y = Math.PI;
  dropsBoard.add(dbFrame, dbFace, dbBack);
  for (const cx of [-4.6, 4.6]) {
    const cable = new THREE.Mesh(tGeo(new THREE.CylinderGeometry(0.06, 0.06, 9.5, 6)), girderMat);
    cable.position.set(cx, 6.2, 0);
    dropsBoard.add(cable);
  }
  group.add(dropsBoard);

  // =========================================================================
  // 5. EIGHT WHITE-AND-BLUE DEPLOY PODS (PODS 1–8 FLANKING CENTRAL RUNWAY)
  // =========================================================================
  const podConfigs: Array<{ num: number; x: number; z: number; faceX: number; active: boolean }> = [
    { num: 1, x: -10.4, z: 10.2, faceX: 1, active: true },
    { num: 2, x: 10.4, z: 10.2, faceX: -1, active: true },
    { num: 3, x: -10.4, z: 2.2, faceX: 1, active: true },
    { num: 4, x: 10.4, z: 2.2, faceX: -1, active: true },
    { num: 5, x: -10.4, z: -5.8, faceX: 1, active: false },
    { num: 6, x: 10.4, z: -5.8, faceX: -1, active: false },
    { num: 7, x: -10.4, z: -13.8, faceX: 1, active: false },
    { num: 8, x: 10.4, z: -13.8, faceX: -1, active: false },
  ];

  const podAnchors: Array<{ x: number; z: number; num: number }> = [];
  for (const p of podConfigs) {
    const pod = new THREE.Group();
    pod.position.set(p.x, 0, p.z);
    pod.rotation.y = p.faceX > 0 ? Math.PI / 2 : -Math.PI / 2;

    // White armored cylindrical hull
    const hull = new THREE.Mesh(tGeo(new THREE.CylinderGeometry(2.15, 2.25, 3.85, 16)), podWhiteMat);
    hull.position.y = 1.92;
    hull.castShadow = true;
    hull.receiveShadow = true;
    pod.add(hull);

    // Cobalt blue trim rings & domed top cap
    const topBand = new THREE.Mesh(tGeo(new THREE.CylinderGeometry(2.22, 2.22, 0.48, 16)), podBlueMat);
    topBand.position.y = 3.55;
    const baseBand = new THREE.Mesh(tGeo(new THREE.CylinderGeometry(2.34, 2.34, 0.34, 16)), podBlueMat);
    baseBand.position.y = 0.2;
    const dome = new THREE.Mesh(tGeo(new THREE.CylinderGeometry(1.1, 2.1, 0.85, 16)), podWhiteMat);
    dome.position.y = 4.25;
    const cap = new THREE.Mesh(tGeo(new THREE.CylinderGeometry(0.55, 0.78, 0.7, 12)), girderMat);
    cap.position.y = 4.95;
    // Vertical glowing cyan tether cable rising up to ceiling
    const tether = new THREE.Mesh(tGeo(new THREE.CylinderGeometry(0.08, 0.08, 15.0, 6)), cyanGlowMat);
    tether.position.y = 12.6;
    pod.add(topBand, baseBand, dome, cap, tether);

    // Portal doorway facing center aisle
    const archL = new THREE.Mesh(tGeo(new THREE.BoxGeometry(0.45, 3.6, 0.65)), podFrameMat);
    archL.position.set(-1.35, 1.8, 2.35);
    const archR = new THREE.Mesh(tGeo(new THREE.BoxGeometry(0.45, 3.6, 0.65)), podFrameMat);
    archR.position.set(1.35, 1.8, 2.35);
    const archTop = new THREE.Mesh(tGeo(new THREE.BoxGeometry(3.2, 0.55, 0.72)), podFrameMat);
    archTop.position.set(0, 3.7, 2.35);
    const doorwayGlow = new THREE.Mesh(tGeo(new THREE.PlaneGeometry(2.25, 3.2)), bluePortalMat);
    doorwayGlow.position.set(0, 1.65, 2.28);
    pod.add(archL, archR, archTop, doorwayGlow);

    // Digital overhead Marquee ("POD X | 0/6 | WALK IN")
    const mqFrame = new THREE.Mesh(tGeo(new THREE.BoxGeometry(3.6, 0.95, 0.25)), darkSteelMat);
    mqFrame.position.set(0, 4.45, 2.45);
    const mqMat = tMat(new THREE.MeshBasicMaterial({ map: tTex(makePodMarqueeTexture(p.num, p.active)) }));
    const mqFace = new THREE.Mesh(tGeo(new THREE.PlaneGeometry(3.45, 0.85)), mqMat);
    mqFace.position.z = 0.135;
    mqFrame.add(mqFace);
    pod.add(mqFrame);

    // Side Bold Blue Number Sign facing South toward arriving player!
    const numSign = new THREE.Mesh(tGeo(new THREE.BoxGeometry(1.55, 1.55, 0.18)), darkSteelMat);
    numSign.position.set(p.faceX > 0 ? 1.85 : -1.85, 2.65, 2.75);
    numSign.rotation.y = p.faceX > 0 ? -Math.PI / 2 : Math.PI / 2;
    const nsMat = tMat(new THREE.MeshBasicMaterial({ map: tTex(makePodNumberTexture(p.num)) }));
    const nsFace = new THREE.Mesh(tGeo(new THREE.PlaneGeometry(1.42, 1.42)), nsMat);
    nsFace.position.z = 0.1;
    const nsBack = new THREE.Mesh(tGeo(new THREE.PlaneGeometry(1.42, 1.42)), nsMat);
    nsBack.position.z = -0.1;
    nsBack.rotation.y = Math.PI;
    numSign.add(nsFace, nsBack);
    pod.add(numSign);

    group.add(pod);
    addCollider(p.x, p.z, 4.2, 4.2);
    podAnchors.push({ x: p.x - p.faceX * 0.1, z: p.z, num: p.num });
  }

  // Helper for crisp wall-mounted bay signs
  const addZoneSign = (x: number, y: number, z: number, rotY: number, title: string, subtitle: string, accent: string) => {
    const tex = tTex(makeSignTexture(title, subtitle, accent));
    const mat = tMat(new THREE.MeshBasicMaterial({ map: tex }));
    const board = new THREE.Mesh(tGeo(new THREE.BoxGeometry(6.2, 1.65, 0.2)), darkSteelMat);
    board.position.set(x, y, z);
    board.rotation.y = rotY;
    const face = new THREE.Mesh(tGeo(new THREE.PlaneGeometry(6.0, 1.5)), mat);
    face.position.z = 0.11;
    board.add(face);
    group.add(board);
  };

  // =========================================================================
  // 6. STARBOARD SHOWROOM BAY: QUARTERMASTER (SHOP & INVENTORY) — X:22, Z:4.5
  // =========================================================================
  const qmFloor = new THREE.Mesh(tGeo(new THREE.PlaneGeometry(11.6, 20.5)), showroomWhiteMat);
  qmFloor.rotation.x = -Math.PI / 2;
  qmFloor.position.set(23.2, 0.02, 4.5);
  qmFloor.receiveShadow = true;
  group.add(qmFloor);

  // Dark matte-steel canopy roof awning framing the bright white showroom (exact reference look!)
  const qmAwning = new THREE.Mesh(tGeo(new THREE.BoxGeometry(12.2, 0.9, 21.2)), darkSteelMat);
  qmAwning.position.set(23.2, 6.2, 4.5);
  const qmLightStrip = new THREE.Mesh(tGeo(new THREE.BoxGeometry(0.28, 0.16, 19.6)), whiteGlowMat);
  qmLightStrip.position.set(17.5, 5.72, 4.5);
  const qmBackWall = new THREE.Mesh(tGeo(new THREE.BoxGeometry(0.4, 6.2, 20.8)), showroomWhiteMat);
  qmBackWall.position.set(28.9, 3.1, 4.5);
  const qmSideN = new THREE.Mesh(tGeo(new THREE.BoxGeometry(11.8, 6.2, 0.5)), girderMat);
  qmSideN.position.set(23.2, 3.1, -5.8);
  const qmSideS = new THREE.Mesh(tGeo(new THREE.BoxGeometry(11.8, 6.2, 0.5)), girderMat);
  qmSideS.position.set(23.2, 3.1, 14.8);
  group.add(qmAwning, qmLightStrip, qmBackWall, qmSideN, qmSideS);
  // Awning corner columns
  for (const cz of [-5.5, 14.5]) {
    const col = new THREE.Mesh(tGeo(new THREE.BoxGeometry(0.75, 6.2, 0.75)), darkSteelMat);
    col.position.set(17.5, 3.1, cz);
    group.add(col);
    addCollider(17.5, cz, 0.9, 0.9);
  }
  addCollider(23.2, -5.8, 12.0, 0.6);
  addCollider(23.2, 14.8, 12.0, 0.6);

  addZoneSign(17.0, 5.45, 4.5, -Math.PI / 2, 'QUARTERMASTER', '[E] SHOP & INVENTORY', '#f59e0b');

  // 7 Illuminated hexagonal showroom display pedestals showcasing player's equipped towers!
  const armoryTurntableAnchors: THREE.Group[] = [];
  for (let i = 0; i < 7; i++) {
    const pz = -3.0 + i * 2.5;
    const px = 24.4 + (i % 2 === 0 ? -0.9 : 0.75);
    const ped = new THREE.Mesh(tGeo(new THREE.CylinderGeometry(0.88, 1.05, 0.52, 6)), showroomWhiteMat);
    ped.position.set(px, 0.26, pz);
    ped.castShadow = true;
    const rim = new THREE.Mesh(tGeo(new THREE.TorusGeometry(0.92, 0.045, 8, 6)), cyanGlowMat);
    rim.rotation.x = Math.PI / 2;
    rim.position.set(px, 0.53, pz);
    const anchor = new THREE.Group();
    anchor.position.set(px, 0.56, pz);
    group.add(ped, rim, anchor);
    armoryTurntableAnchors.push(anchor);
  }
  addCollider(24.6, 4.5, 3.2, 17.0);

  // Quartermaster service counter desk
  const qmDesk = new THREE.Mesh(tGeo(new THREE.BoxGeometry(1.1, 1.12, 4.2)), darkSteelMat);
  qmDesk.position.set(20.6, 0.56, 4.5);
  const qmDeskTrim = new THREE.Mesh(tGeo(new THREE.BoxGeometry(1.18, 0.14, 4.3)), amberGlowMat);
  qmDeskTrim.position.set(20.6, 1.12, 4.5);
  group.add(qmDesk, qmDeskTrim);
  addCollider(20.6, 4.5, 1.4, 4.5);

  const npcs: NpcActor[] = [];
  const quartermaster = makeSoldierRig(0x1e3a5f, 0xf59e0b, 0x0f172a, 0xfcd34d);
  quartermaster.root.position.set(21.9, 0, 4.5);
  quartermaster.root.rotation.y = -Math.PI / 2;
  group.add(quartermaster.root);
  npcs.push(quartermaster);

  // =========================================================================
  // 7. PORT BAY: COMMS & INTEL (CONTRACTS · COMPARE) — X:-21.8, Z:5.5
  // =========================================================================
  const cmAwning = new THREE.Mesh(tGeo(new THREE.BoxGeometry(10.8, 0.75, 12.2)), darkSteelMat);
  cmAwning.position.set(-23.8, 5.8, 5.5);
  const cmSideN = new THREE.Mesh(tGeo(new THREE.BoxGeometry(10.4, 5.8, 0.45)), girderMat);
  cmSideN.position.set(-23.8, 2.9, -0.5);
  const cmSideS = new THREE.Mesh(tGeo(new THREE.BoxGeometry(10.4, 5.8, 0.45)), girderMat);
  cmSideS.position.set(-23.8, 2.9, 11.5);
  group.add(cmAwning, cmSideN, cmSideS);
  addCollider(-23.8, -0.5, 10.6, 0.6);
  addCollider(-23.8, 11.5, 10.6, 0.6);

  addZoneSign(-18.3, 5.15, 5.5, Math.PI / 2, 'COMMS & INTEL', '[E] CONTRACTS · COMPARE', '#f0ad42');

  const intelDesk = new THREE.Mesh(tGeo(new THREE.BoxGeometry(1.4, 1.25, 3.6)), girderMat);
  intelDesk.position.set(-21.8, 0.625, 5.5);
  const intelScr = new THREE.Mesh(tGeo(new THREE.BoxGeometry(0.14, 0.8, 3.1)), amberGlowMat);
  intelScr.position.set(-21.1, 1.48, 5.5);
  intelScr.rotation.z = -0.3;
  group.add(intelDesk, intelScr);
  addCollider(-21.8, 5.5, 1.8, 4.0);

  const corkBoard = new THREE.Mesh(
    tGeo(new THREE.BoxGeometry(0.24, 2.6, 5.2)),
    tMat(new THREE.MeshStandardMaterial({ map: tTex(makeCorkboardTexture()), roughness: 0.92 }))
  );
  corkBoard.position.set(-28.7, 2.8, 5.5);
  group.add(corkBoard);

  const contractsBeaconMat = tMat(new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0xd97706, emissiveIntensity: 1.9 }));
  const contractsBeacon = new THREE.Mesh(tGeo(new THREE.SphereGeometry(0.26, 12, 10)), contractsBeaconMat);
  contractsBeacon.position.set(-20.4, 2.7, 2.6);
  const beaconPole = new THREE.Mesh(tGeo(new THREE.CylinderGeometry(0.08, 0.08, 2.6, 8)), girderMat);
  beaconPole.position.set(-20.4, 1.3, 2.6);
  group.add(beaconPole, contractsBeacon);

  const commsOfficer = makeSoldierRig(0x334155, 0x1e293b, 0x0f172a, 0xf59e0b);
  commsOfficer.root.position.set(-23.6, 0, 5.5);
  commsOfficer.root.rotation.y = Math.PI / 2;
  group.add(commsOfficer.root);
  npcs.push(commsOfficer);

  // =========================================================================
  // 8. PORT-NORTH BAY: INTEL VAULT (CODEX · PROFILE · ACHIEVEMENTS) — X:-21.8, Z:-10.5
  // =========================================================================
  const vtAwning = new THREE.Mesh(tGeo(new THREE.BoxGeometry(10.8, 0.75, 10.6)), darkSteelMat);
  vtAwning.position.set(-23.8, 5.8, -10.5);
  group.add(vtAwning);
  addZoneSign(-18.3, 5.15, -10.5, Math.PI / 2, 'INTEL VAULT', '[E] CODEX · PROFILE', '#38bdf8');

  const serverLeds: THREE.Mesh[] = [];
  for (const rz of [-13.6, -11.4, -7.4]) {
    const rack = new THREE.Mesh(tGeo(new THREE.BoxGeometry(1.5, 4.0, 1.7)), darkSteelMat);
    rack.position.set(-27.2, 2.0, rz);
    group.add(rack);
    for (let led = 0; led < 5; led++) {
      const strip = new THREE.Mesh(tGeo(new THREE.BoxGeometry(0.08, 0.14, 1.15)), led % 2 === 0 ? cyanGlowMat : amberGlowMat);
      strip.position.set(-26.4, 0.9 + led * 0.62, rz);
      group.add(strip);
      serverLeds.push(strip);
    }
    addCollider(-27.2, rz, 1.7, 1.9);
  }
  const vaultDesk = new THREE.Mesh(tGeo(new THREE.BoxGeometry(1.3, 1.2, 2.6)), girderMat);
  vaultDesk.position.set(-21.8, 0.6, -10.5);
  const vaultScr = new THREE.Mesh(tGeo(new THREE.BoxGeometry(0.12, 0.72, 2.1)), cyanGlowMat);
  vaultScr.position.set(-21.1, 1.44, -10.5);
  vaultScr.rotation.z = -0.3;
  group.add(vaultDesk, vaultScr);
  addCollider(-21.8, -10.5, 1.6, 2.8);

  // =========================================================================
  // 9. STARBOARD-NORTH BAY: PROTOTYPE FORGE (LV.75) — X:21.6, Z:-13.5
  // =========================================================================
  const fgRoof = new THREE.Mesh(tGeo(new THREE.BoxGeometry(11.6, 0.8, 12.2)), darkSteelMat);
  fgRoof.position.set(23.2, 6.2, -13.5);
  const fgVent = new THREE.Mesh(tGeo(new THREE.BoxGeometry(0.2, 1.9, 5.2)), redGlowMat);
  fgVent.position.set(28.8, 2.8, -13.5);
  group.add(fgRoof, fgVent);
  addZoneSign(17.3, 5.45, -13.5, -Math.PI / 2, 'PROTOTYPE FORGE', '[E] FABRICATION · LV.75', '#e07a5f');

  const shutterMat = tMat(new THREE.MeshStandardMaterial({ color: 0x7f1d1d, roughness: 0.48, metalness: 0.55, emissive: 0x450a0a, emissiveIntensity: 0.45 }));
  const forgeShutterL = new THREE.Mesh(tGeo(new THREE.BoxGeometry(0.32, 5.2, 4.4)), shutterMat);
  forgeShutterL.position.set(17.6, 2.6, -15.6);
  const forgeShutterR = new THREE.Mesh(tGeo(new THREE.BoxGeometry(0.32, 5.2, 4.4)), shutterMat);
  forgeShutterR.position.set(17.6, 2.6, -11.4);
  group.add(forgeShutterL, forgeShutterR);

  const forgePed = new THREE.Mesh(tGeo(new THREE.CylinderGeometry(1.9, 2.2, 0.55, 8)), girderMat);
  forgePed.position.set(22.6, 0.28, -13.5);
  const forgeRing = new THREE.Mesh(tGeo(new THREE.TorusGeometry(2.0, 0.08, 8, 24)), redGlowMat);
  forgeRing.rotation.x = Math.PI / 2;
  forgeRing.position.set(22.6, 0.58, -13.5);
  group.add(forgePed, forgeRing);

  const forgePrototypeParts: THREE.Object3D[] = [];
  const protoBase = new THREE.Group();
  protoBase.position.set(22.6, 0.58, -13.5);
  const protoLegs = new THREE.Mesh(tGeo(new THREE.BoxGeometry(1.3, 1.1, 1.0)), darkSteelMat);
  protoLegs.position.y = 0.55;
  const protoCore = new THREE.Mesh(tGeo(new THREE.BoxGeometry(1.5, 1.3, 1.2)), girderMat);
  protoCore.position.y = 1.72;
  const protoReactor = new THREE.Mesh(tGeo(new THREE.SphereGeometry(0.32, 12, 10)), cyanGlowMat);
  protoReactor.position.set(-0.62, 1.75, 0);
  const protoArms = new THREE.Mesh(tGeo(new THREE.BoxGeometry(0.65, 0.5, 2.5)), oliveMat);
  protoArms.position.y = 2.0;
  const protoHead = new THREE.Mesh(tGeo(new THREE.BoxGeometry(0.7, 0.62, 0.68)), coyoteMat);
  protoHead.position.y = 2.68;
  protoBase.add(protoLegs, protoCore, protoReactor, protoArms, protoHead);
  forgePrototypeParts.push(protoLegs, protoCore, protoReactor, protoArms, protoHead);
  group.add(protoBase);
  addCollider(22.6, -13.5, 4.4, 4.4);

  const gantryArms: THREE.Group[] = [];
  for (const s of [-1, 1]) {
    const arm = new THREE.Group();
    arm.position.set(22.6, 0.2, -13.5 + s * 2.8);
    const boom = new THREE.Mesh(tGeo(new THREE.BoxGeometry(0.3, 2.6, 0.3)), coyoteMat);
    boom.position.set(0, 1.8, -s * 0.5);
    boom.rotation.x = s * 0.45;
    const tip = new THREE.Mesh(tGeo(new THREE.SphereGeometry(0.14, 8, 8)), amberGlowMat);
    tip.position.set(0, 2.6, -s * 1.2);
    arm.add(boom, tip);
    group.add(arm);
    gantryArms.push(arm);
  }

  const sparkCount = 42;
  const sparkPos = new Float32Array(sparkCount * 3);
  const sparkVel: number[] = [];
  for (let i = 0; i < sparkCount; i++) {
    sparkPos[i * 3] = 22.6;
    sparkPos[i * 3 + 1] = 2.4;
    sparkPos[i * 3 + 2] = -13.5;
    sparkVel.push((Math.random() - 0.5) * 3.0, 1.2 + Math.random() * 2.4, (Math.random() - 0.5) * 3.0);
  }
  const sparkGeo = tGeo(new THREE.BufferGeometry());
  sparkGeo.setAttribute('position', new THREE.BufferAttribute(sparkPos, 3));
  const sparks = new THREE.Points(sparkGeo, tMat(new THREE.PointsMaterial({ color: 0xffc86b, size: 0.16, transparent: true, opacity: 0.9 })));
  group.add(sparks);

  // =========================================================================
  // 10. BOW LAUNCH HUMVEE (MOTOR POOL QUICK-LAUNCH) — X:0, Z:-22
  // =========================================================================
  const deployHumvee = new THREE.Group();
  deployHumvee.position.set(0, 0, -24.2);
  deployHumvee.rotation.y = Math.PI;
  const hvChassis = new THREE.Mesh(tGeo(new THREE.BoxGeometry(2.3, 0.55, 4.6)), darkSteelMat);
  hvChassis.position.y = 0.62;
  const hvBody = new THREE.Mesh(tGeo(new THREE.BoxGeometry(2.2, 1.0, 3.6)), coyoteMat);
  hvBody.position.set(0, 1.35, -0.35);
  const hvCab = new THREE.Mesh(tGeo(new THREE.BoxGeometry(2.15, 0.65, 1.7)), canopyMat);
  hvCab.position.set(0, 1.85, 0.25);
  deployHumvee.add(hvChassis, hvBody, hvCab);
  for (const [wx, wz] of [
    [-1.18, 1.45],
    [1.18, 1.45],
    [-1.18, -1.45],
    [1.18, -1.45],
  ]) {
    const wh = new THREE.Mesh(tGeo(new THREE.CylinderGeometry(0.46, 0.46, 0.34, 12)), darkSteelMat);
    wh.rotation.z = Math.PI / 2;
    wh.position.set(wx, 0.46, wz);
    deployHumvee.add(wh);
  }
  const deployHeadlights = new THREE.PointLight(0xfff1c4, 0, 18, 1.5);
  deployHeadlights.position.set(0, 1.2, 2.9);
  deployHumvee.add(deployHeadlights);
  group.add(deployHumvee);
  addCollider(0, -24.2, 2.8, 5.0);

  // Carrier crew NPCs bringing the deck alive
  const deckOfficer = makeSoldierRig(0x0f172a, 0x0284c7, 0x0f172a, 0x38bdf8);
  deckOfficer.root.position.set(-3.8, 0, -20.5);
  deckOfficer.root.rotation.y = 0.6;
  group.add(deckOfficer.root);
  npcs.push(deckOfficer);

  const deckCrew1 = makeSoldierRig(0x1e3a5f, 0xeab308, 0xeab308, 0xf8fafc);
  deckCrew1.mode = 'patrol';
  deckCrew1.speed = 2.6;
  deckCrew1.wpIndex = 0;
  deckCrew1.waypoints = [
    { x: -5.2, z: 14 },
    { x: -5.2, z: -15 },
    { x: 5.2, z: -15 },
    { x: 5.2, z: 14 },
  ];
  deckCrew1.root.position.set(-5.2, 0, 10);
  group.add(deckCrew1.root);
  npcs.push(deckCrew1);

  const deckCrew2 = makeSoldierRig(0x334155, 0x0ea5e9, 0x0f172a, 0x7dd3fc);
  deckCrew2.mode = 'converse';
  deckCrew2.root.position.set(16.2, 0, 8.2);
  deckCrew2.root.rotation.y = -Math.PI / 2;
  group.add(deckCrew2.root);
  npcs.push(deckCrew2);

  // Floor station highlight rings
  const stationRings = new Map<LobbyStationId, THREE.MeshBasicMaterial>();
  for (const st of LOBBY_STATIONS) {
    const rm = tMat(new THREE.MeshBasicMaterial({ color: st.accentHex, transparent: true, opacity: 0.25, side: THREE.DoubleSide, depthWrite: false }));
    const rOuter = st.id === 'command_post' ? 6.1 : st.id === 'armory' ? 4.4 : 3.2;
    const ring = new THREE.Mesh(tGeo(new THREE.RingGeometry(rOuter - 0.16, rOuter, st.id === 'command_post' ? 6 : 36)), rm);
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(st.x, 0.035, st.z);
    group.add(ring);
    stationRings.set(st.id, rm);
  }

  // Click-to-move ring
  const moveTargetRingMat = tMat(new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false }));
  const moveTargetRing = new THREE.Mesh(tGeo(new THREE.RingGeometry(0.36, 0.56, 24)), moveTargetRingMat);
  moveTargetRing.rotation.x = -Math.PI / 2;
  moveTargetRing.position.y = 0.045;
  group.add(moveTargetRing);

  // Floor click hit plane
  const floorHitMesh = new THREE.Mesh(tGeo(new THREE.PlaneGeometry(60, 54)), tMat(new THREE.MeshBasicMaterial({ visible: false })));
  floorHitMesh.rotation.x = -Math.PI / 2;
  floorHitMesh.position.set(0, 0.01, -1);
  group.add(floorHitMesh);

  // =========================================================================
  // COMMANDER AVATAR (Spawn looking straight down the carrier bow!)
  // =========================================================================
  const commander = makeSoldierRig(0x1e293b, 0x0b5ed7, 0x0f172a, 0xfbbf24);
  commander.root.position.set(0, 0, 14.2);
  commander.root.rotation.y = Math.PI;
  group.add(commander.root);

  // Controller state
  let activeKeys = new Set<string>();
  let cmdX = 0;
  let cmdZ = 14.2;
  let cmdYaw = Math.PI;
  let walkTarget: { x: number; z: number } | null = null;
  let autoInteractTarget: LobbyStationId | null = null;
  let walkCycle = 0;
  let lastFootstepSign = 1;
  let camYaw = 0;
  let camPitch = 0.34;
  let camDist = 11.8;
  let camInitialized = false;
  let currentAccountLevel = 1;
  let lastPromptKey = '';
  let nearestStation: LobbyStationDef | null = null;
  let forgeUnlocked = false;
  let lowQ = false;
  let damageState: 'normal' | 'elite' | 'nightmare' = 'normal';
  let deployCutscene: { elapsed: number; startX: number; startZ: number; onDone: () => void; done: boolean } | null = null;

  const isBlocked = (x: number, z: number): boolean => {
    const pad = 0.62;
    if (x < -28.0 || x > 28.0 || z > 24.4 || z < -25.4) return true;
    // Orange hexagonal briefing pit core
    if (Math.hypot(x, z - 2) < 4.9) return true;
    if (!forgeUnlocked && x > 17.0 && x < 18.4 && z < -9.2 && z > -17.8) return true;
    for (const c of colliders) {
      if (x > c.minX - pad && x < c.maxX + pad && z > c.minZ - pad && z < c.maxZ + pad) return true;
    }
    return false;
  };

  return {
    group,
    setQuality(q: 'high' | 'low') {
      lowQ = q === 'low';
      sparks.visible = !lowQ;
      clouds.visible = !lowQ;
      flyJetA.visible = !lowQ;
      flyJetB.visible = !lowQ;
    },
    setDamageState(state: 'normal' | 'elite' | 'nightmare') {
      damageState = state;
      if (state === 'nightmare') {
        sun.color.setHex(0xff8a65);
        sun.intensity = 1.3;
        hemi.color.setHex(0x886064);
      } else if (state === 'elite') {
        sun.color.setHex(0xffd28e);
        sun.intensity = 1.55;
        hemi.color.setHex(0xa8bacd);
      } else {
        sun.color.setHex(0xfff0cc);
        sun.intensity = 1.85;
        hemi.color.setHex(0xcfe4f8);
      }
    },
    setKeys(keys: Set<string>) {
      activeKeys = keys;
    },
    addCameraOrbit(deltaYaw: number, deltaPitch: number) {
      camYaw += deltaYaw;
      camPitch = THREE.MathUtils.clamp(camPitch + deltaPitch, 0.16, 0.96);
    },
    addCameraZoom(delta: number) {
      camDist = THREE.MathUtils.clamp(camDist + delta, 6.5, 22.0);
    },
    focusStation(stationId: LobbyStationId | null, autoInteract = false) {
      if (!stationId) {
        walkTarget = null;
        autoInteractTarget = null;
        moveTargetRingMat.opacity = 0;
        return;
      }
      const st = LOBBY_STATIONS.find((s) => s.id === stationId);
      if (!st) return;
      walkTarget = { x: st.approachX, z: st.approachZ };
      autoInteractTarget = autoInteract ? stationId : null;
      moveTargetRing.position.set(walkTarget.x, 0.045, walkTarget.z);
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
      deployHumvee.position.set(0, 0, -24.2);
      deployHumvee.rotation.y = Math.PI;
      deployHeadlights.intensity = 0;
      cmdX = 0;
      cmdZ = 14.2;
      cmdYaw = Math.PI;
      walkTarget = null;
      autoInteractTarget = null;
      camYaw = 0;
      camPitch = 0.34;
      camDist = 11.8;
      commander.root.position.set(cmdX, 0, cmdZ);
      commander.root.rotation.y = cmdYaw;
    },
    triggerDeployDriveOff(onDone: () => void) {
      if (deployCutscene) return;
      deployCutscene = { elapsed: 0, startX: cmdX, startZ: cmdZ, onDone, done: false };
      walkTarget = null;
      autoInteractTarget = null;
    },
    handlePointerClickWorld(raycaster: THREE.Raycaster): LobbyStationId | null {
      const hits = raycaster.intersectObject(floorHitMesh, false);
      if (hits.length === 0) return null;
      const p = hits[0].point;
      for (const st of LOBBY_STATIONS) {
        if (Math.hypot(p.x - st.x, p.z - st.z) <= (st.id === 'command_post' ? 5.2 : 3.2)) {
          if (Math.hypot(cmdX - st.x, cmdZ - st.z) <= st.interactRadius + 0.8) {
            return st.id;
          }
          walkTarget = { x: st.approachX, z: st.approachZ };
          autoInteractTarget = st.id;
          moveTargetRing.position.set(walkTarget.x, 0.045, walkTarget.z);
          moveTargetRingMat.opacity = 0.9;
          return null;
        }
      }
      if (!isBlocked(p.x, p.z)) {
        walkTarget = { x: p.x, z: p.z };
        autoInteractTarget = null;
        moveTargetRing.position.set(p.x, 0.045, p.z);
        moveTargetRingMat.opacity = 0.9;
      }
      return null;
    },
    syncProfileState({ accountLevel, equippedTowers, blueprintProgress, createTowerPreview }) {
      currentAccountLevel = accountLevel;
      const contractsUnlocked = accountLevel >= 50;
      contractsBeaconMat.color.setHex(contractsUnlocked ? 0x22c55e : 0xf59e0b);
      contractsBeaconMat.emissive.setHex(contractsUnlocked ? 0x16a34a : 0xd97706);

      forgeUnlocked = accountLevel >= 75;
      const visibleCount = Math.max(1, Math.round(THREE.MathUtils.clamp(blueprintProgress, 0, 1) * forgePrototypeParts.length));
      forgePrototypeParts.forEach((part, idx) => {
        part.visible = idx < visibleCount;
      });

      armoryTurntableAnchors.forEach((anchor, idx) => {
        while (anchor.children.length > 0) {
          const ch = anchor.children[0];
          anchor.remove(ch);
          ch.traverse((o) => {
            if ((o as THREE.Mesh).isMesh) {
              (o as THREE.Mesh).geometry?.dispose();
            }
          });
        }
        const tType = equippedTowers[idx];
        if (!tType || !createTowerPreview) return;
        const preview = createTowerPreview(tType);
        if (preview) {
          preview.scale.setScalar(0.68);
          anchor.add(preview);
        }
      });
    },
    update(dt, elapsed, camera, viewportW, viewportH, inputPaused) {
      // Animate Holographic Earth Globe & Showrooms
      holoGroup.rotation.y += dt * 0.25;
      holoGroup.position.y = 3.65 + Math.sin(elapsed * 1.15) * 0.1;
      globeWire.rotation.y -= dt * 0.15;
      holoOrbitA.rotation.z += dt * 0.35;
      holoOrbitB.rotation.y -= dt * 0.42;
      for (const a of armoryTurntableAnchors) a.rotation.y = elapsed * 0.6;
      for (let i = 0; i < serverLeds.length; i++) {
        serverLeds[i].visible = Math.sin(elapsed * (3.2 + (i % 5) * 0.9) + i * 1.3) > -0.35;
      }

      // Live Airborne Jets streaking past the carrier bow over the clouds!
      if (!lowQ) {
        const jPhaseA = (elapsed * 0.14) % 1;
        flyJetA.position.set(THREE.MathUtils.lerp(-95, 110, jPhaseA), 14 + Math.sin(elapsed * 0.6) * 2.5, -88 - Math.sin(jPhaseA * Math.PI) * 20);
        flyJetA.rotation.set(0.04, Math.PI / 2 - 0.15, -0.18);

        const jPhaseB = (elapsed * 0.1 + 0.45) % 1;
        flyJetB.position.set(14 + Math.sin(elapsed * 0.4) * 8, -2 + jPhaseB * 24, -56 - jPhaseB * 145);
        flyJetB.rotation.set(0.18, -0.15, Math.sin(elapsed * 0.5) * 0.12);
      }

      // Rotate carrier island radar dish
      islRadar.rotation.y = elapsed * 0.9;

      // Forge shutter slide & welding gantry animation
      const shutterSlide = forgeUnlocked ? 3.8 : 0;
      forgeShutterL.position.z = THREE.MathUtils.damp(forgeShutterL.position.z, -15.6 - shutterSlide, 4.5, dt);
      forgeShutterR.position.z = THREE.MathUtils.damp(forgeShutterR.position.z, -11.4 + shutterSlide, 4.5, dt);
      gantryArms[0].rotation.x = Math.sin(elapsed * 1.1) * 0.25;
      gantryArms[1].rotation.x = -Math.sin(elapsed * 1.3) * 0.25;

      if (!lowQ) {
        const spArr = sparkGeo.attributes.position.array as Float32Array;
        for (let i = 0; i < sparkCount; i++) {
          spArr[i * 3] += sparkVel[i * 3] * dt;
          spArr[i * 3 + 1] += sparkVel[i * 3 + 1] * dt;
          spArr[i * 3 + 2] += sparkVel[i * 3 + 2] * dt;
          sparkVel[i * 3 + 1] -= 7.8 * dt;
          if (spArr[i * 3 + 1] < 0.7 || Math.random() < 0.025) {
            spArr[i * 3] = 22.6 + (Math.random() - 0.5) * 1.2;
            spArr[i * 3 + 1] = 2.5 + Math.random() * 0.4;
            spArr[i * 3 + 2] = -13.5 + (Math.random() - 0.5) * 1.2;
            sparkVel[i * 3] = (Math.random() - 0.5) * 2.8;
            sparkVel[i * 3 + 1] = 1.4 + Math.random() * 2.2;
            sparkVel[i * 3 + 2] = (Math.random() - 0.5) * 2.8;
          }
        }
        sparkGeo.attributes.position.needsUpdate = true;
      }

      // Bow Launch Cutscene (Commander jogs to Humvee and rockets down the flight deck!)
      if (deployCutscene) {
        deployCutscene.elapsed += dt;
        const t = deployCutscene.elapsed;
        if (t < 0.65) {
          const k = Math.min(1, t / 0.65);
          cmdX = THREE.MathUtils.lerp(deployCutscene.startX, 0, k);
          cmdZ = THREE.MathUtils.lerp(deployCutscene.startZ, -22.5, k);
          commander.root.position.set(cmdX, Math.abs(Math.sin(t * 14)) * 0.08, cmdZ);
          commander.root.rotation.y = Math.atan2(-deployCutscene.startX, -22.5 - deployCutscene.startZ);
          commander.leftLeg.rotation.x = Math.sin(t * 14) * 0.65;
          commander.rightLeg.rotation.x = -Math.sin(t * 14) * 0.65;
          deployHeadlights.intensity = k * 8;
        } else if (t < 1.8) {
          commander.root.visible = false;
          const k = (t - 0.65) / 1.15;
          const driveZ = -24.2 - k * k * 34.0;
          deployHumvee.position.set(k * -4.2, -k * 2.8, driveZ);
          deployHeadlights.intensity = 14;
          camera.position.x = THREE.MathUtils.damp(camera.position.x, 5.5, 4.5, dt);
          camera.position.y = THREE.MathUtils.damp(camera.position.y, 4.6, 4.5, dt);
          camera.position.z = THREE.MathUtils.damp(camera.position.z, -16, 4.5, dt);
          camera.lookAt(0, -0.5, driveZ - 8);
        } else if (!deployCutscene.done) {
          deployCutscene.done = true;
          deployCutscene.onDone();
        }
        if (t < 0.65) {
          camera.position.x = THREE.MathUtils.damp(camera.position.x, 6.2, 4.5, dt);
          camera.position.y = THREE.MathUtils.damp(camera.position.y, 4.8, 4.5, dt);
          camera.position.z = THREE.MathUtils.damp(camera.position.z, -15, 4.5, dt);
          camera.lookAt(0, 1.4, -24.2);
        }
        return;
      }

      // Animate crew NPCs
      for (const npc of npcs) {
        npc.phase += dt;
        if (npc.mode === 'converse') {
          npc.rightArm.rotation.x = -0.35 + Math.sin(npc.phase * 2.4) * 0.25;
          npc.head.rotation.y = Math.sin(npc.phase * 1.2) * 0.2;
        } else if (npc.mode === 'patrol' && npc.waypoints && npc.waypoints.length > 0) {
          const idx = npc.wpIndex ?? 0;
          const wp = npc.waypoints[idx];
          const dx = wp.x - npc.root.position.x;
          const dz = wp.z - npc.root.position.z;
          const dist = Math.hypot(dx, dz);
          if (dist < 0.35) {
            npc.wpIndex = (idx + 1) % npc.waypoints.length;
          } else {
            const spd = (npc.speed ?? 2.4) * dt;
            npc.root.position.x += (dx / dist) * spd;
            npc.root.position.z += (dz / dist) * spd;
            npc.root.rotation.y = Math.atan2(dx, dz);
            const swing = Math.sin(npc.phase * 6.2) * 0.45;
            npc.leftLeg.rotation.x = swing;
            npc.rightLeg.rotation.x = -swing;
            npc.leftArm.rotation.x = -swing * 0.6;
            npc.rightArm.rotation.x = swing * 0.6;
          }
        } else {
          npc.head.rotation.y = Math.sin(npc.phase * 0.7) * 0.16;
        }
      }

      // Commander movement (WASD / Arrow keys / Click-to-Move / Auto-walk to Bay)
      let moving = false;
      let moveX = 0;
      let moveZ = 0;
      const sprinting = activeKeys.has('ShiftLeft') || activeKeys.has('ShiftRight') || autoInteractTarget !== null;

      if (!inputPaused) {
        let forward = 0;
        let right = 0;
        if (activeKeys.has('KeyW') || activeKeys.has('ArrowUp')) forward += 1;
        if (activeKeys.has('KeyS') || activeKeys.has('ArrowDown')) forward -= 1;
        if (activeKeys.has('KeyD') || activeKeys.has('ArrowRight')) right += 1;
        if (activeKeys.has('KeyA') || activeKeys.has('ArrowLeft')) right -= 1;

        if (forward !== 0 || right !== 0) {
          walkTarget = null;
          autoInteractTarget = null;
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
          if (d < 0.75) {
            const arrivedId = autoInteractTarget;
            walkTarget = null;
            autoInteractTarget = null;
            moveTargetRingMat.opacity = 0;
            if (arrivedId) callbacks.onArriveStation?.(arrivedId);
          } else {
            moveX = dx / d;
            moveZ = dz / d;
            moving = true;
            moveTargetRingMat.opacity = Math.max(0.28, moveTargetRingMat.opacity - dt * 0.2);
          }
        }
      }

      if (moving) {
        const speed = sprinting ? 10.6 : 6.4;
        const nx = cmdX + moveX * speed * dt;
        const nz = cmdZ + moveZ * speed * dt;
        if (!isBlocked(nx, cmdZ)) cmdX = nx;
        if (!isBlocked(cmdX, nz)) cmdZ = nz;

        const targetYaw = Math.atan2(moveX, moveZ);
        let diff = targetYaw - cmdYaw;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        cmdYaw += diff * (1 - Math.exp(-13 * dt));

        walkCycle += dt * (sprinting ? 13.5 : 9.2);
        const swing = Math.sin(walkCycle) * (sprinting ? 0.7 : 0.48);
        commander.leftLeg.rotation.x = swing;
        commander.rightLeg.rotation.x = -swing;
        commander.leftArm.rotation.x = -swing * 0.75;
        commander.rightArm.rotation.x = swing * 0.75;
        commander.root.position.y = Math.abs(Math.sin(walkCycle)) * (sprinting ? 0.1 : 0.055);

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

      // Subtle alert pulse during Elite / Nightmare
      if (damageState === 'nightmare') {
        globeLight.color.setHex(Math.sin(elapsed * 6) > 0 ? 0xef4444 : 0x38bdf8);
      } else {
        globeLight.color.setHex(0x38bdf8);
      }

      // Station proximity check (includes all 8 Drop Pods mapping to Global Ops!)
      let bestSt: LobbyStationDef | null = null;
      let bestD = Infinity;
      for (const st of LOBBY_STATIONS) {
        const d = Math.hypot(cmdX - st.x, cmdZ - st.z);
        if (d <= st.interactRadius && d < bestD) {
          bestD = d;
          bestSt = st;
        }
      }
      if (!bestSt) {
        for (const p of podAnchors) {
          if (Math.hypot(cmdX - p.x, cmdZ - p.z) <= 4.35) {
            bestSt = LOBBY_STATIONS[0];
            break;
          }
        }
      }
      nearestStation = bestSt;

      for (const [id, rm] of stationRings.entries()) {
        const active = bestSt?.id === id;
        rm.opacity = THREE.MathUtils.damp(rm.opacity, active ? 0.85 : 0.22, 10, dt);
      }

      // Smooth third-person follow camera (higher ceiling for soaring carrier view!)
      const desiredCamX = THREE.MathUtils.clamp(cmdX + Math.sin(camYaw) * Math.cos(camPitch) * camDist, -27.5, 27.5);
      const desiredCamY = THREE.MathUtils.clamp(2.2 + Math.sin(camPitch) * camDist, 2.8, 16.5);
      const desiredCamZ = THREE.MathUtils.clamp(cmdZ + Math.cos(camYaw) * Math.cos(camPitch) * camDist, -25.0, 24.4);
      _camGoal.set(desiredCamX, desiredCamY, desiredCamZ);
      _camLook.set(cmdX, 2.15, cmdZ - Math.cos(camYaw) * 2.2);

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

      // Project active [E] station prompt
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
