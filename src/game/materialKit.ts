import * as THREE from 'three';

/**
 * Shared Phase 1 material kit for Vanguard TD's 3D model overhaul.
 *
 * Every cached material and texture carries `userData.shared = true` so
 * per-entity `disposeObject3D()` calls never prematurely free shared GPU assets.
 */

export type PbrPresetName =
  | 'gunmetal'
  | 'gunmetalDark'
  | 'gunmetalTrim'
  | 'armorOlive'
  | 'armorRanger'
  | 'armorTan'
  | 'armorSlate'
  | 'armorCharcoal'
  | 'sandbag'
  | 'rubber'
  | 'brass'
  | 'concrete';

export interface PbrMaterialOptions {
  color: number;
  roughness?: number;
  metalness?: number;
  emissive?: number;
  emissiveIntensity?: number;
  flatShading?: boolean;
  transparent?: boolean;
  opacity?: number;
  side?: THREE.Side;
}

export interface ToonMaterialOptions {
  color: number;
  emissive?: number;
  emissiveIntensity?: number;
  transparent?: boolean;
  opacity?: number;
  side?: THREE.Side;
}

const _pbrCache = new Map<string, THREE.MeshStandardMaterial>();
const _toonCache = new Map<string, THREE.MeshToonMaterial>();
const _outlineMatCache = new Map<string, THREE.MeshBasicMaterial>();

let _toonGradientTex: THREE.DataTexture | null = null;

function markShared<T extends THREE.Material | THREE.Texture>(asset: T): T {
  asset.userData.shared = true;
  return asset;
}

/**
 * Shared 3-step cel-shading gradient map using NearestFilter for crisp military
 * stylized bands (shadow / midtone / lit) with zero extra texture lookups.
 */
export function getToonGradientTexture(): THREE.DataTexture {
  if (!_toonGradientTex) {
    // 3 discrete luminance steps: deep shadow, midtone, full key light
    const steps = new Uint8Array([82, 172, 255]);
    const tex = new THREE.DataTexture(steps, 3, 1, THREE.RedFormat);
    tex.minFilter = THREE.NearestFilter;
    tex.magFilter = THREE.NearestFilter;
    tex.generateMipmaps = false;
    tex.wrapS = THREE.ClampToEdgeWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
    tex.needsUpdate = true;
    _toonGradientTex = markShared(tex);
  }
  return _toonGradientTex;
}

/** Cached PBR MeshStandardMaterial builder with strict `userData.shared = true`. */
export function getPbrMaterial(opts: PbrMaterialOptions): THREE.MeshStandardMaterial {
  const roughness = opts.roughness ?? 0.62;
  const metalness = opts.metalness ?? 0.18;
  const emissive = opts.emissive ?? 0;
  const emissiveIntensity = emissive ? (opts.emissiveIntensity ?? 1.0) : 0;
  const flat = opts.flatShading ? 1 : 0;
  const trans = opts.transparent ? 1 : 0;
  const opacity = opts.opacity ?? 1;
  const side = opts.side ?? THREE.FrontSide;
  const key = `pbr_${opts.color}_${roughness.toFixed(2)}_${metalness.toFixed(2)}_${emissive}_${emissiveIntensity.toFixed(2)}_${flat}_${trans}_${opacity.toFixed(2)}_${side}`;

  let mat = _pbrCache.get(key);
  if (!mat) {
    mat = new THREE.MeshStandardMaterial({
      color: opts.color,
      roughness,
      metalness,
      flatShading: !!opts.flatShading,
      side,
      ...(emissive ? { emissive, emissiveIntensity } : {}),
      ...(opts.transparent ? { transparent: true, opacity } : {}),
    });
    markShared(mat);
    _pbrCache.set(key, mat);
  }
  return mat;
}

/** Cached glowing emissive core material (`emissiveIntensity > 1.2` enforced). */
export function getEmissiveCoreMaterial(
  color: number,
  intensity = 2.2,
  baseColor?: number
): THREE.MeshStandardMaterial {
  const clamped = Math.max(1.25, intensity);
  return getPbrMaterial({
    color: baseColor ?? color,
    roughness: 0.22,
    metalness: 0.12,
    emissive: color,
    emissiveIntensity: clamped,
  });
}

/** Cached glowing optic/visor/sensor lens material (`emissiveIntensity > 1.2` enforced). */
export function getEmissiveOpticMaterial(
  color: number,
  intensity = 1.65
): THREE.MeshStandardMaterial {
  const clamped = Math.max(1.25, intensity);
  return getPbrMaterial({
    color,
    roughness: 0.14,
    metalness: 0.45,
    emissive: color,
    emissiveIntensity: clamped,
  });
}

/** Cached 3-step MeshToonMaterial sharing the singleton DataTexture gradient. */
export function getToonMaterial(opts: ToonMaterialOptions): THREE.MeshToonMaterial {
  const emissive = opts.emissive ?? 0;
  const emissiveIntensity = emissive ? (opts.emissiveIntensity ?? 1.0) : 0;
  const trans = opts.transparent ? 1 : 0;
  const opacity = opts.opacity ?? 1;
  const side = opts.side ?? THREE.FrontSide;
  const key = `toon_${opts.color}_${emissive}_${emissiveIntensity.toFixed(2)}_${trans}_${opacity.toFixed(2)}_${side}`;

  let mat = _toonCache.get(key);
  if (!mat) {
    mat = new THREE.MeshToonMaterial({
      color: opts.color,
      gradientMap: getToonGradientTexture(),
      side,
      ...(emissive ? { emissive, emissiveIntensity } : {}),
      ...(opts.transparent ? { transparent: true, opacity } : {}),
    });
    markShared(mat);
    _toonCache.set(key, mat);
  }
  return mat;
}

/**
 * Shared `BackSide` unlit material for lightweight inverted-hull outlines.
 * Keep draw calls low by applying only to major character/enemy silhouettes.
 */
export function getOutlineMaterial(color = 0x101418): THREE.MeshBasicMaterial {
  const key = `out_${color}`;
  let mat = _outlineMatCache.get(key);
  if (!mat) {
    mat = new THREE.MeshBasicMaterial({
      color,
      side: THREE.BackSide,
      depthWrite: true,
      fog: true,
    });
    markShared(mat);
    _outlineMatCache.set(key, mat);
  }
  return mat;
}

/**
 * Adds a lightweight inverted-hull outline child sharing the target mesh's
 * geometry and a singleton `BackSide` `MeshBasicMaterial`.
 *
 * Intended strictly for major character/enemy silhouette meshes (torso, hull,
 * head/helmet) so total draw calls stay low and steady at 60 FPS.
 */
export function addInvertedHullOutline(
  mesh: THREE.Mesh,
  thicknessScale = 1.055,
  color = 0x101418
): THREE.Mesh {
  const existing = mesh.children.find((c) => c.userData?.isOutlineHull) as THREE.Mesh | undefined;
  if (existing) {
    existing.scale.setScalar(thicknessScale);
    return existing;
  }

  const hull = new THREE.Mesh(mesh.geometry, getOutlineMaterial(color));
  hull.name = `${mesh.name || 'silhouette'}_outline`;
  hull.scale.setScalar(thicknessScale);
  hull.castShadow = false;
  hull.receiveShadow = false;
  hull.userData.isOutlineHull = true;
  hull.userData.ignoreGroundBounds = true;
  hull.userData.lowDetail = true;
  mesh.add(hull);
  return hull;
}

/** Convenience wrapper creating a shadow-casting silhouette mesh with an inverted-hull outline. */
export function createOutlinedMesh(
  geometry: THREE.BufferGeometry,
  material: THREE.Material,
  thicknessScale = 1.055,
  outlineColor = 0x101418
): THREE.Mesh {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  addInvertedHullOutline(mesh, thicknessScale, outlineColor);
  return mesh;
}

/** Pre-built PBR preset lookup for Vanguard TD's grounded military-realism palette. */
const PBR_PRESET_DEFS: Record<PbrPresetName, PbrMaterialOptions> = {
  // Structural gunmetal frames (high metalness, mid-low roughness for clean edge reads)
  gunmetal: { color: 0x2b323b, roughness: 0.42, metalness: 0.78 },
  gunmetalDark: { color: 0x1a1f26, roughness: 0.48, metalness: 0.72 },
  gunmetalTrim: { color: 0x525d6b, roughness: 0.34, metalness: 0.84 },
  // Matte tactical armor plates (high roughness contrast against gunmetal frames)
  armorOlive: { color: 0x4b5c3e, roughness: 0.82, metalness: 0.1 },
  armorRanger: { color: 0x3b4d33, roughness: 0.84, metalness: 0.08 },
  armorTan: { color: 0x9c8660, roughness: 0.86, metalness: 0.06 },
  armorSlate: { color: 0x384552, roughness: 0.76, metalness: 0.18 },
  armorCharcoal: { color: 0x242a31, roughness: 0.78, metalness: 0.16 },
  // Fieldworks & hardware accents
  sandbag: { color: 0xa8926d, roughness: 0.94, metalness: 0.02 },
  rubber: { color: 0x16191d, roughness: 0.92, metalness: 0.08 },
  brass: { color: 0xc29234, roughness: 0.36, metalness: 0.82 },
  concrete: { color: 0x6c7379, roughness: 0.92, metalness: 0.04 },
};

/** Returns the shared cached PBR material for a named preset. */
export function getPbrPreset(name: PbrPresetName): THREE.MeshStandardMaterial {
  return getPbrMaterial(PBR_PRESET_DEFS[name]);
}

/**
 * Unified shared materialKit namespace providing PBR presets, 3-step toon
 * materials, glowing cores/optics (`emissiveIntensity > 1.2`), and outlines.
 */
export const materialKit = {
  get gunmetal(): THREE.MeshStandardMaterial {
    return getPbrPreset('gunmetal');
  },
  get gunmetalDark(): THREE.MeshStandardMaterial {
    return getPbrPreset('gunmetalDark');
  },
  get gunmetalTrim(): THREE.MeshStandardMaterial {
    return getPbrPreset('gunmetalTrim');
  },
  get armorOlive(): THREE.MeshStandardMaterial {
    return getPbrPreset('armorOlive');
  },
  get armorRanger(): THREE.MeshStandardMaterial {
    return getPbrPreset('armorRanger');
  },
  get armorTan(): THREE.MeshStandardMaterial {
    return getPbrPreset('armorTan');
  },
  get armorSlate(): THREE.MeshStandardMaterial {
    return getPbrPreset('armorSlate');
  },
  get armorCharcoal(): THREE.MeshStandardMaterial {
    return getPbrPreset('armorCharcoal');
  },
  get sandbag(): THREE.MeshStandardMaterial {
    return getPbrPreset('sandbag');
  },
  get rubber(): THREE.MeshStandardMaterial {
    return getPbrPreset('rubber');
  },
  get brass(): THREE.MeshStandardMaterial {
    return getPbrPreset('brass');
  },
  get concrete(): THREE.MeshStandardMaterial {
    return getPbrPreset('concrete');
  },
  // High-intensity emissive cores & optics (strictly > 1.2)
  get coreAmber(): THREE.MeshStandardMaterial {
    return getEmissiveCoreMaterial(0xf59e0b, 2.2);
  },
  get coreCyan(): THREE.MeshStandardMaterial {
    return getEmissiveCoreMaterial(0x38bdf8, 2.3);
  },
  get coreCrimson(): THREE.MeshStandardMaterial {
    return getEmissiveCoreMaterial(0xef4444, 2.2);
  },
  get coreEmerald(): THREE.MeshStandardMaterial {
    return getEmissiveCoreMaterial(0x10b981, 2.1);
  },
  get opticAmber(): THREE.MeshStandardMaterial {
    return getEmissiveOpticMaterial(0xfbbf24, 1.65);
  },
  get opticCyan(): THREE.MeshStandardMaterial {
    return getEmissiveOpticMaterial(0x22d3ee, 1.75);
  },
  get opticRed(): THREE.MeshStandardMaterial {
    return getEmissiveOpticMaterial(0xf43f5e, 1.65);
  },
  getToonGradientTexture,
  getPbrPreset,
  getPbrMaterial,
  getEmissiveCoreMaterial,
  getEmissiveOpticMaterial,
  getToonMaterial,
  getOutlineMaterial,
  addInvertedHullOutline,
  createOutlinedMesh,
} as const;

/** Explicitly disposes every cached shared material and gradient texture. */
export function disposeMaterialKit(): void {
  _pbrCache.forEach((m) => m.dispose());
  _pbrCache.clear();
  _toonCache.forEach((m) => m.dispose());
  _toonCache.clear();
  _outlineMatCache.forEach((m) => m.dispose());
  _outlineMatCache.clear();
  if (_toonGradientTex) {
    _toonGradientTex.dispose();
    _toonGradientTex = null;
  }
}
