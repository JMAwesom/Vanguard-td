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
 * Checkpoint 1 tuning values for the cel-shaded industrial aesthetic.
 * All values are procedural — zero external asset dependencies.
 */
export const TOON_RAMP_STEPS = new Uint8Array([72, 176, 255]); // shadow / midtone / lit
export const OUTLINE_WIDTH = 0.018; // meters, physical ink-line thickness
export const OUTLINE_COLOR = 0x1e1b18; // dark charcoal
export const OUTLINE_MIN_SIZE = 0.08; // meters — sub-parts below this size get no outline

/**
 * Shared 3-step cel-shading gradient map using NearestFilter for crisp military
 * stylized bands (shadow / midtone / lit) with zero extra texture lookups.
 */
export function getToonGradientTexture(): THREE.DataTexture {
  if (!_toonGradientTex) {
    const steps = TOON_RAMP_STEPS;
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
 * Charcoal `#1e1b18` by default. Shared across all outlines so draw calls stay low.
 */
export function getOutlineMaterial(color = OUTLINE_COLOR): THREE.MeshBasicMaterial {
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
 * Cache of extruded outline geometries keyed by source geometry uid + width.
 * Avoids rebuilding the same offset geometry for repeated tower/unit/vehicle types.
 */
const _outlineGeoCache = new Map<string, THREE.BufferGeometry>();

/**
 * Creates an extruded outline geometry by offsetting each vertex along its
 * normal: `position += normal * outlineWidth`. Produces a crisp ink-line shell
 * suitable for `THREE.BackSide` rendering.
 */
export function createExtrudedOutlineGeometry(
  geometry: THREE.BufferGeometry,
  outlineWidth = OUTLINE_WIDTH
): THREE.BufferGeometry {
  const cacheKey = `${geometry.id}_${outlineWidth.toFixed(4)}`;
  const cached = _outlineGeoCache.get(cacheKey);
  if (cached) return cached;

  const posAttr = geometry.attributes.position;
  const normalAttr = geometry.attributes.normal;
  if (!posAttr || !normalAttr) {
    const fallback = geometry.clone();
    _outlineGeoCache.set(cacheKey, fallback);
    return fallback;
  }

  const count = posAttr.count;
  const positions = new Float32Array(count * 3);
  const normals = new Float32Array(count * 3);

  const position = new THREE.Vector3();
  const normal = new THREE.Vector3();

  for (let i = 0; i < count; i++) {
    position.fromBufferAttribute(posAttr, i);
    normal.fromBufferAttribute(normalAttr, i);
    position.addScaledVector(normal, outlineWidth);

    positions[i * 3] = position.x;
    positions[i * 3 + 1] = position.y;
    positions[i * 3 + 2] = position.z;

    normals[i * 3] = normal.x;
    normals[i * 3 + 1] = normal.y;
    normals[i * 3 + 2] = normal.z;
  }

  const extrudedGeo = geometry.clone();
  extrudedGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  extrudedGeo.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
  extrudedGeo.attributes.position.needsUpdate = true;
  extrudedGeo.attributes.normal.needsUpdate = true;
  extrudedGeo.computeBoundingBox();
  extrudedGeo.computeBoundingSphere();

  _outlineGeoCache.set(cacheKey, extrudedGeo);
  return extrudedGeo;
}

/**
 * Merges multiple outline geometries into a single BufferGeometry for static
 * tower outlines, reducing draw calls. All source geometries must use the same
 * outline width and material.
 */
export function mergeOutlineGeometries(
  geometries: THREE.BufferGeometry[],
  outlineWidth = OUTLINE_WIDTH
): THREE.BufferGeometry {
  const merged = new THREE.BufferGeometry();
  const positions: number[] = [];
  const normals: number[] = [];

  const position = new THREE.Vector3();
  const normal = new THREE.Vector3();

  for (const geo of geometries) {
    const posAttr = geo.attributes.position;
    const norAttr = geo.attributes.normal;
    if (!posAttr || !norAttr) continue;

    for (let i = 0; i < posAttr.count; i++) {
      position.fromBufferAttribute(posAttr, i);
      normal.fromBufferAttribute(norAttr, i);
      position.addScaledVector(normal, outlineWidth);

      positions.push(position.x, position.y, position.z);
      normals.push(normal.x, normal.y, normal.z);
    }
  }

  merged.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  merged.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  merged.computeBoundingBox();
  merged.computeBoundingSphere();
  return merged;
}

/**
 * Adds a lightweight inverted-hull outline child to `mesh`. The outline shell is
 * built by extruding vertex positions along normals by `outlineWidth` meters and
 * rendering with `THREE.BackSide` + shared charcoal `MeshBasicMaterial`.
 *
 * Intended for major silhouettes (towers, vehicles, units) so total draw calls
 * stay low. Outline geometry is cached per source geometry + width.
 */
export function addInvertedHullOutline(
  mesh: THREE.Mesh,
  outlineWidth = OUTLINE_WIDTH,
  color = OUTLINE_COLOR
): THREE.Mesh | null {
  const existing = mesh.children.find((c) => c.userData?.isOutlineHull) as THREE.Mesh | undefined;
  if (existing) {
    if (existing.userData.outlineWidth === outlineWidth) return existing;
    mesh.remove(existing);
    existing.geometry.dispose();
  }

  // Exclude tiny sub-parts (< OUTLINE_MIN_SIZE m) from outlines to keep draw calls low
  const geo = mesh.geometry;
  if (geo.boundingBox) {
    const size = new THREE.Vector3();
    geo.boundingBox.getSize(size);
    const maxDim = Math.max(size.x, size.y, size.z);
    if (maxDim < OUTLINE_MIN_SIZE) return null;
  }

  const outlineGeo = createExtrudedOutlineGeometry(mesh.geometry, outlineWidth);
  const hull = new THREE.Mesh(outlineGeo, getOutlineMaterial(color));
  hull.name = `${mesh.name || 'silhouette'}_outline`;
  hull.scale.setScalar(1);
  hull.castShadow = false;
  hull.receiveShadow = false;
  hull.userData.isOutlineHull = true;
  hull.userData.ignoreGroundBounds = true;
  hull.userData.lowDetail = true;
  hull.userData.outlineWidth = outlineWidth;
  mesh.add(hull);
  return hull;
}

/** Convenience wrapper creating a shadow-casting silhouette mesh with an inverted-hull outline. */
export function createOutlinedMesh(
  geometry: THREE.BufferGeometry,
  material: THREE.Material,
  outlineWidth = OUTLINE_WIDTH,
  outlineColor = OUTLINE_COLOR
): THREE.Mesh {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  addInvertedHullOutline(mesh, outlineWidth, outlineColor);
  return mesh;
}

/**
 * Merges all inverted-hull outline children of a root group into a single mesh,
 * replacing per-sub-part outline draw calls with one draw call per tower/vehicle root.
 * Excludes sub-parts below OUTLINE_MIN_SIZE automatically (they were already skipped
 * by addInvertedHullOutline).
 */
export function mergeTowerOutlines(root: THREE.Group, outlineWidth = OUTLINE_WIDTH): THREE.Mesh | null {
  const outlines: THREE.Mesh[] = [];
  root.traverse((child) => {
    if (child.userData?.isOutlineHull && 'isMesh' in child && child.isMesh) {
      outlines.push(child as THREE.Mesh);
    }
  });

  if (outlines.length === 0) return null;
  if (outlines.length === 1) return outlines[0];

  // Remove individual outline children
  outlines.forEach((o) => {
    const parent = o.parent as THREE.Group;
    if (parent) parent.remove(o);
  });

  // Merge geometries
  const mergedGeo = mergeOutlineGeometries(
    outlines.map((o) => o.geometry),
    outlineWidth
  );

  const merged = new THREE.Mesh(mergedGeo, getOutlineMaterial(OUTLINE_COLOR));
  merged.name = `${root.name || 'root'}_merged_outline`;
  merged.castShadow = false;
  merged.receiveShadow = false;
  merged.userData.isOutlineHull = true;
  merged.userData.ignoreGroundBounds = true;
  merged.userData.lowDetail = true;
  merged.userData.outlineWidth = outlineWidth;
  merged.userData.isMergedOutline = true;
  root.add(merged);

  // Dispose individual geometries that are no longer used
  outlines.forEach((o) => {
    if (o.geometry.userData.shared !== true) o.geometry.dispose();
    (o.material as THREE.Material).dispose();
  });

  return merged;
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
  createExtrudedOutlineGeometry,
  mergeOutlineGeometries,
  mergeTowerOutlines,
} as const;

/** Explicitly disposes every cached shared material and gradient texture. */
export function disposeMaterialKit(): void {
  _pbrCache.forEach((m) => m.dispose());
  _pbrCache.clear();
  _toonCache.forEach((m) => m.dispose());
  _toonCache.clear();
  _outlineMatCache.forEach((m) => m.dispose());
  _outlineMatCache.clear();
  _outlineGeoCache.forEach((g) => g.dispose());
  _outlineGeoCache.clear();
  if (_toonGradientTex) {
    _toonGradientTex.dispose();
    _toonGradientTex = null;
  }
}
