import * as THREE from 'three';

function makeCanvas(size = 256): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  return [canvas, ctx];
}

function finalizeTexture(
  canvas: HTMLCanvasElement,
  repeatX: number,
  repeatY: number,
  maxAniso: number
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  return tex;
}

export interface ProceduralTextures {
  grass: THREE.CanvasTexture;
  sand: THREE.CanvasTexture;
  concrete: THREE.CanvasTexture;
  asphalt: THREE.CanvasTexture;
  dirtRoad: THREE.CanvasTexture;
  water: THREE.CanvasTexture;
  contactShadow: THREE.CanvasTexture;
  stripe: THREE.CanvasTexture;
  dispose: () => void;
}

export function createProceduralTextures(renderer: THREE.WebGLRenderer): ProceduralTextures {
  const maxAniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());

  // Grass texture (subtle Roblox-stud-inspired tactical turf)
  const [gCanvas, gCtx] = makeCanvas(256);
  gCtx.fillStyle = '#4e7d40';
  gCtx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 650; i++) {
    const x = Math.random() * 256;
    const y = Math.random() * 256;
    const w = 4 + Math.random() * 14;
    const h = 4 + Math.random() * 14;
    gCtx.fillStyle = Math.random() > 0.5 ? 'rgba(104, 152, 74, 0.24)' : 'rgba(46, 82, 37, 0.22)';
    gCtx.fillRect(x, y, w, h);
  }
  gCtx.strokeStyle = 'rgba(34, 62, 28, 0.14)';
  gCtx.lineWidth = 2;
  for (let i = 0; i < 256; i += 64) {
    gCtx.beginPath();
    gCtx.moveTo(i, 0);
    gCtx.lineTo(i, 256);
    gCtx.moveTo(0, i);
    gCtx.lineTo(256, i);
    gCtx.stroke();
  }
  const grass = finalizeTexture(gCanvas, 18, 18, maxAniso);

  // Sand texture
  const [sCanvas, sCtx] = makeCanvas(256);
  sCtx.fillStyle = '#cfa066';
  sCtx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 8) {
    const wave = Math.sin(y * 0.08) * 10;
    sCtx.fillStyle = y % 16 === 0 ? 'rgba(235, 198, 138, 0.22)' : 'rgba(163, 114, 62, 0.18)';
    sCtx.fillRect(0, y, 256, 4 + Math.abs(wave) * 0.25);
  }
  for (let i = 0; i < 800; i++) {
    sCtx.fillStyle = Math.random() > 0.5 ? 'rgba(255,235,195,0.16)' : 'rgba(130,85,42,0.16)';
    sCtx.fillRect(Math.random() * 256, Math.random() * 256, 3, 3);
  }
  const sand = finalizeTexture(sCanvas, 18, 18, maxAniso);

  // Concrete / Base ground texture
  const [cCanvas, cCtx] = makeCanvas(256);
  cCtx.fillStyle = '#6f787d';
  cCtx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 500; i++) {
    cCtx.fillStyle = Math.random() > 0.5 ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.08)';
    cCtx.fillRect(Math.random() * 256, Math.random() * 256, 8, 8);
  }
  cCtx.strokeStyle = 'rgba(25,30,35,0.28)';
  cCtx.lineWidth = 3;
  cCtx.strokeRect(2, 2, 124, 124);
  cCtx.strokeRect(130, 2, 124, 124);
  cCtx.strokeRect(2, 130, 124, 124);
  cCtx.strokeRect(130, 130, 124, 124);
  const concrete = finalizeTexture(cCanvas, 16, 16, maxAniso);

  // Asphalt road texture
  const [aCanvas, aCtx] = makeCanvas(256);
  aCtx.fillStyle = '#40464e';
  aCtx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 900; i++) {
    aCtx.fillStyle = Math.random() > 0.5 ? 'rgba(255,255,255,0.07)' : 'rgba(0,0,0,0.12)';
    aCtx.fillRect(Math.random() * 256, Math.random() * 256, 3, 3);
  }
  const asphalt = finalizeTexture(aCanvas, 2, 2, maxAniso);

  // Dirt road texture
  const [dCanvas, dCtx] = makeCanvas(256);
  dCtx.fillStyle = '#856648';
  dCtx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 700; i++) {
    dCtx.fillStyle = Math.random() > 0.5 ? 'rgba(180,145,105,0.22)' : 'rgba(85,60,36,0.22)';
    dCtx.fillRect(Math.random() * 256, Math.random() * 256, 5, 5);
  }
  const dirtRoad = finalizeTexture(dCanvas, 2, 2, maxAniso);

  // Water ripple texture (bright teal-blue flowing river with shimmer streaks)
  const [wCanvas, wCtx] = makeCanvas(256);
  wCtx.fillStyle = '#0f8eb8';
  wCtx.fillRect(0, 0, 256, 256);
  // Flowing horizontal current bands
  for (let y = 0; y < 256; y += 16) {
    wCtx.fillStyle = y % 32 === 0 ? 'rgba(56, 189, 248, 0.22)' : 'rgba(12, 92, 128, 0.22)';
    wCtx.fillRect(0, y, 256, 8);
  }
  // Crisp ripple highlights & darker trough streaks
  for (let i = 0; i < 72; i++) {
    const x = Math.random() * 256;
    const y = Math.random() * 256;
    const len = 22 + Math.random() * 58;
    const h = 2 + Math.random() * 3.5;
    wCtx.fillStyle = Math.random() > 0.35 ? 'rgba(186, 238, 255, 0.42)' : 'rgba(8, 68, 96, 0.32)';
    wCtx.fillRect(x, y, len, h);
    if (x + len > 256) wCtx.fillRect(x - 256, y, len, h);
  }
  // Soft sunlit specular sparkles
  for (let i = 0; i < 36; i++) {
    const x = Math.random() * 256;
    const y = Math.random() * 256;
    wCtx.fillStyle = 'rgba(224, 247, 255, 0.55)';
    wCtx.fillRect(x, y, 8 + Math.random() * 14, 1.5);
  }
  const water = finalizeTexture(wCanvas, 6, 1.5, maxAniso);

  // Radial contact shadow
  const [shCanvas, shCtx] = makeCanvas(128);
  const grad = shCtx.createRadialGradient(64, 64, 8, 64, 64, 60);
  grad.addColorStop(0, 'rgba(0,0,0,0.52)');
  grad.addColorStop(0.55, 'rgba(0,0,0,0.22)');
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  shCtx.fillStyle = grad;
  shCtx.fillRect(0, 0, 128, 128);
  const contactShadow = new THREE.CanvasTexture(shCanvas);
  contactShadow.colorSpace = THREE.SRGBColorSpace;

  // Hazard stripe texture for Base / Barracks pad
  const [stCanvas, stCtx] = makeCanvas(128);
  stCtx.fillStyle = '#d99b1e';
  stCtx.fillRect(0, 0, 128, 128);
  stCtx.fillStyle = '#24292e';
  for (let i = -128; i < 256; i += 32) {
    stCtx.beginPath();
    stCtx.moveTo(i, 0);
    stCtx.lineTo(i + 16, 0);
    stCtx.lineTo(i + 144, 128);
    stCtx.lineTo(i + 128, 128);
    stCtx.closePath();
    stCtx.fill();
  }
  const stripe = finalizeTexture(stCanvas, 2, 1, maxAniso);

  return {
    grass,
    sand,
    concrete,
    asphalt,
    dirtRoad,
    water,
    contactShadow,
    stripe,
    dispose: () => {
      grass.dispose();
      sand.dispose();
      concrete.dispose();
      asphalt.dispose();
      dirtRoad.dispose();
      water.dispose();
      contactShadow.dispose();
      stripe.dispose();
    },
  };
}
