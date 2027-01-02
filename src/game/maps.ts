import * as THREE from 'three';
import { CliffZone, MapDefinition, Vec2 } from './types';
import { ProceduralTextures } from './textures';
import { decorateMap } from './mapDecor';
import { buildWorldLandmarkScenery, GoldenGateConvoyRig } from './worldLandmarks';

export interface MissingCaveRig {
  group: THREE.Group;
  position: THREE.Vector3;
  hitMesh: THREE.Mesh;
  portalRing: THREE.Mesh;
  riftBeam: THREE.Mesh;
  crystals: THREE.Mesh[];
  glowMat: THREE.MeshStandardMaterial;
}

export interface DetourShipRig {
  group: THREE.Group;
  position: THREE.Vector3;
  thrusterMat: THREE.MeshStandardMaterial;
  beaconMat: THREE.MeshStandardMaterial;
  cockpitMat: THREE.MeshStandardMaterial;
  hullLightMat: THREE.MeshStandardMaterial;
  fireGlows: THREE.Mesh[];
  shieldRing: THREE.Mesh;
}

export interface BuiltMap {
  definition: MapDefinition;
  group: THREE.Group;
  pathPoints: Vec2[];
  cumulativeLengths: number[];
  totalLength: number;
  secondaryTotalLength?: number;
  tertiaryTotalLength?: number;
  quaternaryTotalLength?: number;
  waterMeshes: THREE.Mesh[];
  radarDishes: THREE.Object3D[];
  cliffZones: CliffZone[];
  cliffTopMeshes: THREE.Mesh[];
  cliffHighlightMeshes: THREE.Mesh[];
  missingCave?: MissingCaveRig;
  detourShip?: DetourShipRig;
  convoyRig?: GoldenGateConvoyRig;
  baseHpAnchor: THREE.Vector3;
  animateAmbient: (dt: number) => void;
  getPointAtDistance: (d: number, outPos: THREE.Vector3, outDir?: THREE.Vector3) => void;
  getPointAtDistanceLane: (lane: number, d: number, outPos: THREE.Vector3, outDir?: THREE.Vector3) => void;
  getDistanceToRoad: (x: number, z: number) => number;
  getDistanceToRiver: (x: number, z: number) => number;
  isLandPlaceable: (x: number, z: number, footprint: number) => boolean;
  isWaterPlaceable: (x: number, z: number, footprint: number) => boolean;
  isCliffPlaceable: (x: number, z: number, footprint: number, extraMargin?: number) => { ok: boolean; y: number };
  getCliffTopY: (x: number, z: number, footprint?: number) => number | null;
  resolveCircleMove: (
    x: number,
    z: number,
    radius: number,
    out: THREE.Vector2,
    extraObstacles?: readonly { x: number; z: number; halfW: number; halfD: number }[]
  ) => void;
  getWaterStationPoint: (nearX: number, nearZ: number, footprint?: number, avoid?: Vec2[], avoidRadius?: number) => Vec2 | null;
  getWaterPatrolPoints: (station: Vec2, footprint?: number) => [Vec2, Vec2];
  setCliffHighlightsVisible: (visible: boolean) => void;
  dispose: () => void;
}

function distPointToSegment(px: number, pz: number, ax: number, az: number, bx: number, bz: number): number {
  const vx = bx - ax;
  const vz = bz - az;
  const lenSq = vx * vx + vz * vz;
  if (lenSq < 1e-6) return Math.hypot(px - ax, pz - az);
  let t = ((px - ax) * vx + (pz - az) * vz) / lenSq;
  t = Math.max(0, Math.min(1, t));
  const cx = ax + t * vx;
  const cz = az + t * vz;
  return Math.hypot(px - cx, pz - cz);
}

function computePolylineLengths(pts: Vec2[]): { lengths: number[]; total: number } {
  const lengths = [0];
  let total = 0;
  for (let i = 1; i < pts.length; i++) {
    total += Math.hypot(pts[i].x - pts[i - 1].x, pts[i].z - pts[i - 1].z);
    lengths.push(total);
  }
  return { lengths, total };
}

function buildMilitaryHQ(textures: ProceduralTextures): { group: THREE.Group; radar: THREE.Object3D } {
  const group = new THREE.Group();

  const concreteMat = new THREE.MeshStandardMaterial({ color: 0x6f777d, roughness: 0.9, metalness: 0.05 });
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x2c3238, roughness: 0.55, metalness: 0.4 });
  const oliveMat = new THREE.MeshStandardMaterial({ color: 0x4b5c41, roughness: 0.72, metalness: 0.15 });
  const accentMat = new THREE.MeshStandardMaterial({ color: 0xd99b1e, roughness: 0.45, metalness: 0.25 });
  const glassMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.18, metalness: 0.7, emissive: 0x0e4d6c, emissiveIntensity: 0.5 });

  // Foundation slab
  const slab = new THREE.Mesh(new THREE.BoxGeometry(6.2, 0.45, 7.6), concreteMat);
  slab.position.y = 0.225;
  slab.receiveShadow = true;
  slab.castShadow = true;
  group.add(slab);

  // Hazard apron strip
  const apron = new THREE.Mesh(
    new THREE.BoxGeometry(1.1, 0.47, 4.4),
    new THREE.MeshStandardMaterial({ map: textures.stripe, roughness: 0.75, metalness: 0.1 })
  );
  apron.position.set(-2.9, 0.23, 0);
  apron.receiveShadow = true;
  group.add(apron);

  // Main bunker body
  const body = new THREE.Mesh(new THREE.BoxGeometry(4.4, 2.8, 6.0), oliveMat);
  body.position.set(0.55, 1.85, 0);
  body.castShadow = true;
  body.receiveShadow = true;
  group.add(body);

  // Bunker doorway recessed frame
  const gate = new THREE.Mesh(new THREE.BoxGeometry(0.45, 2.1, 3.0), darkMat);
  gate.position.set(-1.6, 1.5, 0);
  group.add(gate);

  // Command observation deck
  const deck = new THREE.Mesh(new THREE.BoxGeometry(3.4, 1.5, 3.6), concreteMat);
  deck.position.set(0.7, 3.85, -0.6);
  deck.castShadow = true;
  deck.receiveShadow = true;
  group.add(deck);

  // Slanted observation glass
  const glass = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.65, 2.8), glassMat);
  glass.position.set(-1.02, 4.05, -0.6);
  group.add(glass);

  // Sandbags flanking gate
  const sandMat = new THREE.MeshStandardMaterial({ color: 0xb09872, roughness: 0.95, metalness: 0.0 });
  for (let side of [-1, 1]) {
    for (let i = 0; i < 3; i++) {
      const bag = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.36, 0.95), sandMat);
      bag.position.set(-2.15, 0.6 + i * 0.34, side * 2.45);
      bag.rotation.y = (i % 2) * 0.08;
      bag.castShadow = true;
      group.add(bag);
    }
  }

  // Flagpole / beacon
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 3.2, 8), darkMat);
  pole.position.set(1.6, 4.85, 1.9);
  group.add(pole);

  const flag = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.85, 1.35), accentMat);
  flag.position.set(1.6, 5.95, 2.55);
  group.add(flag);

  // Rotating Radar Dish
  const radarPivot = new THREE.Group();
  radarPivot.position.set(0.7, 4.65, -0.6);
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.25, 1.1, 8), darkMat);
  mast.position.y = 0.55;
  radarPivot.add(mast);
  const dish = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.95, 2.2), accentMat);
  dish.position.set(0, 1.25, 0);
  dish.rotation.z = -0.3;
  dish.castShadow = true;
  radarPivot.add(dish);
  group.add(radarPivot);

  return { group, radar: radarPivot };
}

function buildSpawnGate(textures: ProceduralTextures): THREE.Group {
  const group = new THREE.Group();
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x26292e, roughness: 0.6, metalness: 0.45 });
  const redMat = new THREE.MeshStandardMaterial({ color: 0xc9382e, roughness: 0.5, metalness: 0.2, emissive: 0x5c110d, emissiveIntensity: 0.5 });

  for (const side of [-1, 1]) {
    const pillar = new THREE.Mesh(new THREE.BoxGeometry(1.4, 3.2, 1.2), darkMat);
    pillar.position.set(0, 1.6, side * 2.85);
    pillar.castShadow = true;
    pillar.receiveShadow = true;
    group.add(pillar);

    const beacon = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.45, 0.6), redMat);
    beacon.position.set(0, 3.4, side * 2.85);
    group.add(beacon);
  }

  const beam = new THREE.Mesh(
    new THREE.BoxGeometry(1.15, 0.85, 6.8),
    new THREE.MeshStandardMaterial({ map: textures.stripe, roughness: 0.72, metalness: 0.15 })
  );
  beam.position.set(0, 3.1, 0);
  beam.castShadow = true;
  group.add(beam);

  return group;
}

function buildBridge(x: number, z: number, width: number, length: number, angleY: number): THREE.Group {
  const group = new THREE.Group();
  group.position.set(x, 0, z);
  group.rotation.y = angleY;

  const deckMat = new THREE.MeshStandardMaterial({ color: 0x535a63, roughness: 0.85, metalness: 0.1 });
  const steelMat = new THREE.MeshStandardMaterial({ color: 0x6f7c87, roughness: 0.48, metalness: 0.55 });
  const railMat = new THREE.MeshStandardMaterial({ color: 0xd99b1e, roughness: 0.45, metalness: 0.25 });
  const pierMat = new THREE.MeshStandardMaterial({ color: 0x4b5563, roughness: 0.9, metalness: 0.1 });

  // Elevated bridge deck sitting clearly above the water plane (bottom y=0.14, top y=0.34)
  const deck = new THREE.Mesh(new THREE.BoxGeometry(width, 0.2, length), deckMat);
  deck.position.y = 0.24;
  deck.receiveShadow = true;
  deck.castShadow = true;
  group.add(deck);

  // Subtle approach ramps connecting road level (y=0.11) to bridge deck (y=0.34)
  for (const end of [-1, 1]) {
    const ramp = new THREE.Mesh(new THREE.BoxGeometry(width, 0.16, 1.5), deckMat);
    ramp.position.set(0, 0.16, end * (length * 0.5 + 0.65));
    ramp.rotation.x = end * 0.16;
    ramp.receiveShadow = true;
    ramp.castShadow = true;
    group.add(ramp);
  }

  // Concrete support piers descending into riverbed — batched via InstancedMesh (1 draw call)
  const pierGeo = new THREE.BoxGeometry(0.55, 0.34, 0.55);
  const pierCount = 4; // 2 x 2 grid
  const pierInstanced = new THREE.InstancedMesh(pierGeo, pierMat, pierCount);
  const pierDummy = new THREE.Object3D();
  let pi = 0;
  for (const pz of [-length * 0.28, length * 0.28]) {
    for (const px of [-width * 0.36, width * 0.36]) {
      pierDummy.position.set(px, 0.02, pz);
      pierDummy.updateMatrix();
      pierInstanced.setMatrixAt(pi++, pierDummy.matrix);
    }
  }
  pierInstanced.castShadow = true;
  pierInstanced.receiveShadow = true;
  group.add(pierInstanced);

  for (const side of [-1, 1]) {
    const beam = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.92, length), steelMat);
    beam.position.set(side * (width * 0.5 - 0.18), 0.72, 0);
    beam.castShadow = true;
    group.add(beam);

    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.16, length), railMat);
    rail.position.set(side * (width * 0.5 - 0.18), 1.2, 0);
    group.add(rail);

    // Batch bridge side posts via InstancedMesh (1 draw call per side)
    const postGeo = new THREE.BoxGeometry(0.38, 1.38, 0.38);
    const postInstanced = new THREE.InstancedMesh(postGeo, steelMat, 6);
    const postDummy = new THREE.Object3D();
    let pidx = 0;
    for (const side of [-1, 1]) {
      for (let k = -1; k <= 1; k++) {
        postDummy.position.set(side * (width * 0.5 - 0.18), 0.65, k * (length * 0.34));
        postDummy.updateMatrix();
        postInstanced.setMatrixAt(pidx++, postDummy.matrix);
      }
    }
    postInstanced.castShadow = true;
    postInstanced.receiveShadow = true;
    group.add(postInstanced);
  }

  return group;
}

function buildCliffZone(
  zone: CliffZone,
  textures: ProceduralTextures
): { group: THREE.Group; topMesh: THREE.Mesh; highlightMeshes: THREE.Mesh[] } {
  const g = new THREE.Group();
  g.position.set(zone.x, 0, zone.z);
  if (zone.rotationY) g.rotation.y = zone.rotationY;

  const { width: w, depth: d, height: h, shape } = zone;
  const highlightMeshes: THREE.Mesh[] = [];

  if (shape === 'rock') {
    const rockDark = new THREE.MeshStandardMaterial({ color: 0x565c61, roughness: 0.94, metalness: 0.04 });
    const rockLight = new THREE.MeshStandardMaterial({ color: 0x6f757a, roughness: 0.92, metalness: 0.04 });
    const grassCap = new THREE.MeshStandardMaterial({ map: textures.grass, color: 0x7b9666, roughness: 0.92, metalness: 0.02 });

    // Layered rocky cliff base tapering up to flat crest
    const base = new THREE.Mesh(new THREE.BoxGeometry(w + 1.0, h * 0.45, d + 1.0), rockDark);
    base.position.y = h * 0.225;
    base.castShadow = true;
    base.receiveShadow = true;
    g.add(base);

    const mid = new THREE.Mesh(new THREE.BoxGeometry(w + 0.42, h * 0.42, d + 0.42), rockLight);
    mid.position.y = h * 0.62;
    mid.castShadow = true;
    mid.receiveShadow = true;
    g.add(mid);

    const cap = new THREE.Mesh(new THREE.BoxGeometry(w, 0.28, d), grassCap);
    cap.position.y = h - 0.14;
    cap.castShadow = true;
    cap.receiveShadow = true;
    g.add(cap);

    // Corner cliff boulders for organic blocky silhouette — batched via InstancedMesh (1 draw call)
    const boulderGeo = new THREE.DodecahedronGeometry(0.65, 0);
    const boulderInstanced = new THREE.InstancedMesh(boulderGeo, rockDark, 4);
    const boulderDummy = new THREE.Object3D();
    let bi = 0;
    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) {
        boulderDummy.position.set(sx * (w * 0.5 + 0.28), 0.35, sz * (d * 0.5 + 0.24));
        boulderDummy.scale.set(1.15, 0.72, 1.0);
        boulderDummy.rotation.set(sx * 0.4, sz * 0.7, 0.2);
        boulderDummy.updateMatrix();
        boulderInstanced.setMatrixAt(bi++, boulderDummy.matrix);
      }
    }
    boulderInstanced.castShadow = true;
    boulderInstanced.receiveShadow = true;
    g.add(boulderInstanced);
  } else if (shape === 'mesa') {
    const strata1 = new THREE.MeshStandardMaterial({ color: 0x9b5a36, roughness: 0.95, metalness: 0.02 });
    const strata2 = new THREE.MeshStandardMaterial({ color: 0xb77045, roughness: 0.94, metalness: 0.02 });
    const strata3 = new THREE.MeshStandardMaterial({ color: 0xc98b5b, roughness: 0.92, metalness: 0.02 });
    const sandTop = new THREE.MeshStandardMaterial({ map: textures.sand, color: 0xdab37f, roughness: 0.94, metalness: 0.01 });

    const tier1 = new THREE.Mesh(new THREE.BoxGeometry(w + 1.2, h * 0.36, d + 1.2), strata1);
    tier1.position.y = h * 0.18;
    tier1.castShadow = true;
    tier1.receiveShadow = true;
    g.add(tier1);

    const tier2 = new THREE.Mesh(new THREE.BoxGeometry(w + 0.62, h * 0.34, d + 0.62), strata2);
    tier2.position.y = h * 0.53;
    tier2.castShadow = true;
    tier2.receiveShadow = true;
    g.add(tier2);

    const tier3 = new THREE.Mesh(new THREE.BoxGeometry(w + 0.18, h * 0.22, d + 0.18), strata3);
    tier3.position.y = h * 0.81;
    tier3.castShadow = true;
    tier3.receiveShadow = true;
    g.add(tier3);

    const cap = new THREE.Mesh(new THREE.BoxGeometry(w, 0.22, d), sandTop);
    cap.position.y = h - 0.11;
    cap.castShadow = true;
    cap.receiveShadow = true;
    g.add(cap);

    // Small sandstone outcrops on corners
    const shrubMat = new THREE.MeshStandardMaterial({ color: 0x4d7341, roughness: 0.9 });
    for (const [ox, oz] of [
      [-w * 0.5 - 0.32, d * 0.35],
      [w * 0.5 + 0.32, -d * 0.3],
    ]) {
      const rock = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.72, 0.85), strata1);
      rock.position.set(ox, 0.36, oz);
      rock.castShadow = true;
      rock.receiveShadow = true;
      g.add(rock);

      const scrub = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.42, 0.45), shrubMat);
      scrub.position.set(ox * 0.98, 0.92, oz);
      scrub.castShadow = true;
      g.add(scrub);
    }
  } else if (shape === 'bunker') {
    const concreteMat = new THREE.MeshStandardMaterial({ map: textures.concrete, color: 0x6f777f, roughness: 0.88, metalness: 0.08 });
    const darkMat = new THREE.MeshStandardMaterial({ color: 0x262c33, roughness: 0.58, metalness: 0.45 });
    const sandMat = new THREE.MeshStandardMaterial({ color: 0xb19972, roughness: 0.94, metalness: 0.0 });
    const stripeMat = new THREE.MeshStandardMaterial({ map: textures.stripe, roughness: 0.72, metalness: 0.12 });

    const body = new THREE.Mesh(new THREE.BoxGeometry(w, h - 0.2, d), concreteMat);
    body.position.y = (h - 0.2) * 0.5;
    body.castShadow = true;
    body.receiveShadow = true;
    g.add(body);

    const roof = new THREE.Mesh(new THREE.BoxGeometry(w + 0.32, 0.24, d + 0.32), darkMat);
    roof.position.y = h - 0.12;
    roof.castShadow = true;
    roof.receiveShadow = true;
    g.add(roof);

    // Hazard stripe trim around bunker edge
    const trim = new THREE.Mesh(new THREE.BoxGeometry(w + 0.16, 0.22, 0.16), stripeMat);
    trim.position.set(0, h - 0.36, d * 0.5);
    g.add(trim);
    const trimB = trim.clone();
    trimB.position.z = -d * 0.5;
    g.add(trimB);

    // Recessed bunker doorway & vents
    const door = new THREE.Mesh(new THREE.BoxGeometry(1.7, 1.45, 0.2), darkMat);
    door.position.set(0, 0.72, d * 0.5 + 0.02);
    g.add(door);

    const crateMat = new THREE.MeshStandardMaterial({ color: 0x52643f, roughness: 0.85, metalness: 0.1 });
    const crate = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.75, 0.9), crateMat);
    crate.position.set(-w * 0.5 - 0.6, 0.375, 0.6);
    crate.castShadow = true;
    g.add(crate);

    const sandbag = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.44, 0.55), sandMat);
    sandbag.position.set(w * 0.32, 0.22, d * 0.5 + 0.34);
    sandbag.castShadow = true;
    g.add(sandbag);
  } else {
    // watchtower
    const concreteMat = new THREE.MeshStandardMaterial({ map: textures.concrete, color: 0x697178, roughness: 0.88, metalness: 0.08 });
    const steelMat = new THREE.MeshStandardMaterial({ color: 0x3b4652, roughness: 0.48, metalness: 0.58 });
    const railMat = new THREE.MeshStandardMaterial({ color: 0xd99b1e, roughness: 0.46, metalness: 0.28 });

    // Concrete foundation pad
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(w + 0.4, 0.36, d + 0.4), concreteMat);
    plinth.position.y = 0.18;
    plinth.castShadow = true;
    plinth.receiveShadow = true;
    g.add(plinth);

    // 4 heavy steel corner pillars
    const pillarH = h - 0.48;
    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) {
        const leg = new THREE.Mesh(new THREE.BoxGeometry(0.62, pillarH, 0.62), steelMat);
        leg.position.set(sx * (w * 0.5 - 0.45), 0.36 + pillarH * 0.5, sz * (d * 0.5 - 0.45));
        leg.castShadow = true;
        leg.receiveShadow = true;
        g.add(leg);
      }
    }

    // Core central stair column
    const core = new THREE.Mesh(new THREE.BoxGeometry(w * 0.52, pillarH, d * 0.52), concreteMat);
    core.position.y = 0.36 + pillarH * 0.5;
    core.castShadow = true;
    core.receiveShadow = true;
    g.add(core);

    // Flat top deck slab
    const deck = new THREE.Mesh(new THREE.BoxGeometry(w + 0.24, 0.3, d + 0.24), concreteMat);
    deck.position.y = h - 0.15;
    deck.castShadow = true;
    deck.receiveShadow = true;
    g.add(deck);

    // Low corner safety railings on outer edge (kept clear of center firing lines)
    for (const side of [-1, 1]) {
      const rFB = new THREE.Mesh(new THREE.BoxGeometry(w + 0.2, 0.16, 0.14), railMat);
      rFB.position.set(0, h + 0.28, side * (d * 0.5 + 0.05));
      g.add(rFB);
      const rLR = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.16, d + 0.2), railMat);
      rLR.position.set(side * (w * 0.5 + 0.05), h + 0.28, 0);
      g.add(rLR);
    }
  }

  // Invisible flat raycast target plane flush with cliff top (y = h)
  const topGeo = new THREE.PlaneGeometry(w, d);
  topGeo.rotateX(-Math.PI / 2);
  const topMat = new THREE.MeshBasicMaterial({ visible: false });
  const topMesh = new THREE.Mesh(topGeo, topMat);
  topMesh.position.y = h + 0.005;
  topMesh.userData.cliffHeight = h;
  g.add(topMesh);

  // Translucent cyan/amber highlight frame visible only when placing Recon Sniper
  const hlFillMat = new THREE.MeshBasicMaterial({
    color: 0x38bdf8,
    transparent: true,
    opacity: 0.18,
    depthWrite: false,
  });
  const hlFill = new THREE.Mesh(topGeo.clone(), hlFillMat);
  hlFill.position.y = h + 0.025;
  hlFill.visible = false;
  hlFill.renderOrder = 3;
  g.add(hlFill);
  highlightMeshes.push(hlFill);

  const edgeMat = new THREE.MeshBasicMaterial({
    color: 0x7dd3fc,
    transparent: true,
    opacity: 0.85,
    depthWrite: false,
  });
  const borderT = 0.22;
  const edgeSpecs: [number, number, number, number][] = [
    [w, borderT, 0, -d * 0.5 + borderT * 0.5],
    [w, borderT, 0, d * 0.5 - borderT * 0.5],
    [borderT, d - borderT * 2, -w * 0.5 + borderT * 0.5, 0],
    [borderT, d - borderT * 2, w * 0.5 - borderT * 0.5, 0],
  ];
  for (const [ew, ed, ex, ez] of edgeSpecs) {
    const eMesh = new THREE.Mesh(new THREE.BoxGeometry(ew, 0.06, ed), edgeMat);
    eMesh.position.set(ex, h + 0.05, ez);
    eMesh.visible = false;
    eMesh.renderOrder = 4;
    g.add(eMesh);
    highlightMeshes.push(eMesh);
  }

  return { group: g, topMesh, highlightMeshes };
}

export function buildMap(
  def: MapDefinition,
  textures: ProceduralTextures,
  options?: { includeVoidCave?: boolean }
): BuiltMap {
  const group = new THREE.Group();
  const waterMeshes: THREE.Mesh[] = [];
  const radarDishes: THREE.Object3D[] = [];
  const cliffTopMeshes: THREE.Mesh[] = [];
  const cliffHighlightMeshes: THREE.Mesh[] = [];
  let missingCave: MissingCaveRig | undefined;
  const { lengths, total } = computePolylineLengths(def.waypoints);

  const isDesert = def.id === 'desert_outpost' || def.id === 'desert_insurgent_base' || def.id === 'cairo';
  const isWorldLandmark =
    def.id === 'san_francisco' ||
    def.id === 'paris' ||
    def.id === 'new_york' ||
    def.id === 'stonehenge' ||
    def.id === 'rome' ||
    def.id === 'rio_de_janeiro' ||
    def.id === 'matterhorn' ||
    def.id === 'cairo';

  // Main extended terrain plane (skipped on elevated bridge deck so SF Bay shows below)
  const groundTex =
    isDesert || def.id === 'the_detour'
      ? textures.sand
      : def.id === 'river_crossing' || def.id === 'paris' || def.id === 'stonehenge' || def.id === 'rio_de_janeiro'
      ? textures.grass
      : textures.concrete;

  const groundMat = new THREE.MeshStandardMaterial({
    map: groundTex,
    color:
      def.id === 'the_detour'
        ? 0x9a4a34
        : def.id === 'scrapyard_yard'
        ? 0x9c8a72
        : def.id === 'matterhorn'
        ? 0xdce6f0
        : def.id === 'rome'
        ? 0xb5a27d
        : 0xffffff,
    roughness: 0.94,
    metalness: 0.02,
  });

  if (!def.isElevatedBridgeDeck) {
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(180, 180), groundMat);
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -0.02;
    ground.name = 'ground';
    ground.receiveShadow = true;
    group.add(ground);
  }

  // Playable sector border lines (subtle tactical curb markers)
  const borderMat = new THREE.MeshStandardMaterial({ color: isDesert ? 0x8f663a : 0x2f3b32, roughness: 0.9 });
  const bw = def.bounds.maxX - def.bounds.minX;
  const bh = def.bounds.maxZ - def.bounds.minZ;
  const borderThin = 0.28;
  const topBorder = new THREE.Mesh(new THREE.BoxGeometry(bw, 0.06, borderThin), borderMat);
  topBorder.position.set(0, 0.02, def.bounds.minZ);
  const botBorder = topBorder.clone();
  botBorder.position.z = def.bounds.maxZ;
  const leftBorder = new THREE.Mesh(new THREE.BoxGeometry(borderThin, 0.06, bh), borderMat);
  leftBorder.position.set(def.bounds.minX, 0.02, 0);
  const rightBorder = leftBorder.clone();
  rightBorder.position.x = def.bounds.maxX;
  group.add(topBorder, botBorder, leftBorder, rightBorder);

  // Build layered river for River Crossing (riverbed underneath, raised banks on sides, translucent teal-blue water above)
  if (def.hasWater && def.riverPoints && def.riverHalfWidth) {
    const rw = def.riverHalfWidth * 2;
    const riverbedMat = new THREE.MeshStandardMaterial({ color: 0x9c8865, roughness: 0.96, metalness: 0.0 });
    const bankEdgeMat = new THREE.MeshStandardMaterial({ color: 0x7a6849, roughness: 0.92, metalness: 0.02 });
    const foamMat = new THREE.MeshBasicMaterial({
      color: 0xd8f3ff,
      transparent: true,
      opacity: 0.42,
      depthWrite: false,
    });
    const waterMat = new THREE.MeshStandardMaterial({
      map: textures.water,
      color: 0x0e99c2,
      emissive: 0x06415c,
      emissiveIntensity: 0.18,
      roughness: 0.2,
      metalness: 0.1,
      transparent: true,
      opacity: 0.78,
      depthWrite: false,
    });
    const shoreGeo = new THREE.PlaneGeometry(1, 0.42);
    shoreGeo.rotateX(-Math.PI / 2);

    for (let i = 0; i < def.riverPoints.length - 1; i++) {
      const a = def.riverPoints[i];
      const b = def.riverPoints[i + 1];
      const segLen = Math.hypot(b.x - a.x, b.z - a.z);
      const angle = Math.atan2(b.z - a.z, b.x - a.x);
      const mx = (a.x + b.x) / 2;
      const mz = (a.z + b.z) / 2;

      const waterSurfaceY = def.waterSurfaceY ?? 0.072;
      // Group aligned by -angle so riverbed, banks, foam, and water share identical orientation
      const segGroup = new THREE.Group();
      segGroup.position.set(mx, 0, mz);
      segGroup.rotation.y = -angle;

      // Tan sandy riverbed clearly BELOW the water surface (skipped for suspended bridge bay)
      if (!def.isElevatedBridgeDeck) {
        const riverbed = new THREE.Mesh(new THREE.BoxGeometry(segLen + 1.8, 0.04, rw + 0.4), riverbedMat);
        riverbed.position.y = waterSurfaceY - 0.077;
        riverbed.receiveShadow = true;
        segGroup.add(riverbed);

        // Raised earthy riverbanks framing north & south sides (top at y = 0.10, below bridge decks)
        for (const side of [-1, 1]) {
          const edgeBank = new THREE.Mesh(new THREE.BoxGeometry(segLen + 1.8, 0.12, 1.05), bankEdgeMat);
          edgeBank.position.set(0, 0.04, side * (def.riverHalfWidth + 0.48));
          edgeBank.receiveShadow = true;
          segGroup.add(edgeBank);

          // Subtle shoreline foam highlight marking Gunboat-placeable water edge
          const foam = new THREE.Mesh(shoreGeo, foamMat);
          foam.scale.set(segLen + 1.3, 1, 1);
          foam.position.set(0, waterSurfaceY + 0.004, side * (def.riverHalfWidth - 0.16));
          foam.userData.isFoam = true;
          foam.userData.baseZ = side * (def.riverHalfWidth - 0.16);
          foam.userData.phase = i * 1.4 + side;
          segGroup.add(foam);
        }
      }

      // Subdivided translucent blue/teal water plane CLEARLY ABOVE the tan riverbed
      const waterGeo = new THREE.PlaneGeometry(segLen + 1.6, rw + 0.08, 20, 4);
      waterGeo.rotateX(-Math.PI / 2);
      const water = new THREE.Mesh(waterGeo, waterMat);
      water.position.y = waterSurfaceY;
      water.receiveShadow = true;
      water.renderOrder = 1;
      water.userData.basePositions = new Float32Array(waterGeo.attributes.position.array);
      water.userData.phaseOffset = i * 1.7;
      segGroup.add(water);
      waterMeshes.push(water);

      group.add(segGroup);
    }
  }

  // Build military road segments with curb & dashed centerline
  const roadTex = isDesert ? textures.dirtRoad : textures.asphalt;
  const roadMat = new THREE.MeshStandardMaterial({
    map: roadTex,
    roughness: 0.88,
    metalness: 0.04,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });
  const curbMat = new THREE.MeshStandardMaterial({
    color: isDesert ? 0x6f5339 : 0x6e757c,
    roughness: 0.9,
  });
  const dashMat = new THREE.MeshStandardMaterial({
    color: isDesert ? 0xd9c29c : 0xe3b838,
    roughness: 0.7,
  });

  const roadW = def.roadHalfWidth * 2;
  const drawLaneRoad = (pts: Vec2[]) => {
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i];
      const b = pts[i + 1];
      const len = Math.hypot(b.x - a.x, b.z - a.z);
      const angle = Math.atan2(b.z - a.z, b.x - a.x);
      const mx = (a.x + b.x) / 2;
      const mz = (a.z + b.z) / 2;

      const curb = new THREE.Mesh(new THREE.BoxGeometry(len + roadW * 0.96, 0.12, roadW + 0.45), curbMat);
      curb.position.set(mx, 0.02, mz);
      curb.rotation.y = -angle;
      curb.receiveShadow = true;
      group.add(curb);

      const road = new THREE.Mesh(new THREE.BoxGeometry(len + roadW * 0.9, 0.14, roadW), roadMat);
      road.position.set(mx, 0.04, mz);
      road.rotation.y = -angle;
      road.receiveShadow = true;
      group.add(road);

      const dashCount = Math.floor(len / 2.8);
      for (let k = 0; k < dashCount; k++) {
        const t = (k + 0.5) / dashCount;
        const dx = a.x + (b.x - a.x) * t;
        const dz = a.z + (b.z - a.z) * t;
        const dash = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.03, 0.16), dashMat);
        dash.position.set(dx, 0.125, dz);
        dash.rotation.y = -angle;
        group.add(dash);
      }
    }
  };

  if (def.id !== 'the_detour') {
    drawLaneRoad(def.waypoints);
    if (def.secondaryWaypoints && def.secondaryWaypoints.length > 1) {
      drawLaneRoad(def.secondaryWaypoints);
    }
    if (def.tertiaryWaypoints && def.tertiaryWaypoints.length > 1) {
      drawLaneRoad(def.tertiaryWaypoints);
    }
    if (def.quaternaryWaypoints && def.quaternaryWaypoints.length > 1) {
      drawLaneRoad(def.quaternaryWaypoints);
    }
  } else {
    // 3 converging flat alien paths leading toward the crashed Vanguard dropship
    drawLaneRoad(def.waypoints);
    if (def.secondaryWaypoints && def.secondaryWaypoints.length > 1) {
      drawLaneRoad(def.secondaryWaypoints);
    }
    if (def.tertiaryWaypoints && def.tertiaryWaypoints.length > 1) {
      drawLaneRoad(def.tertiaryWaypoints);
    }
    const edgeGlowMat = new THREE.MeshBasicMaterial({ color: 0xa855f7, transparent: true, opacity: 0.28, depthWrite: false });
    const drawAlienLaneTrim = (pts: Vec2[]) => {
      for (let i = 0; i < pts.length - 1; i++) {
        const a = pts[i];
        const b = pts[i + 1];
        const len = Math.hypot(b.x - a.x, b.z - a.z);
        const angle = Math.atan2(b.z - a.z, b.x - a.x);
        const nx = -(b.z - a.z) / Math.max(0.01, len);
        const nz = (b.x - a.x) / Math.max(0.01, len);
        for (const side of [-1, 1]) {
          const trim = new THREE.Mesh(new THREE.BoxGeometry(len, 0.05, 0.16), edgeGlowMat);
          trim.position.set((a.x + b.x) * 0.5 + nx * side * (def.roadHalfWidth + 0.1), 0.11, (a.z + b.z) * 0.5 + nz * side * (def.roadHalfWidth + 0.1));
          trim.rotation.y = -angle;
          group.add(trim);
        }
      }
    };
    drawAlienLaneTrim(def.waypoints);
    if (def.secondaryWaypoints) drawAlienLaneTrim(def.secondaryWaypoints);
    if (def.tertiaryWaypoints) drawAlienLaneTrim(def.tertiaryWaypoints);
  }

  // Add steel truss bridges on River Crossing where road crosses river
  if (def.id === 'river_crossing') {
    group.add(buildBridge(-16, 1.35, 5.2, 9.6, 0));
    group.add(buildBridge(-0.1, 1.35, 5.2, 9.6, -0.18));
    group.add(buildBridge(16, 1.65, 5.2, 9.6, 0));
  }

  // Harbor Dock scenery: shipping containers, yellow gantry cranes, buoys
  if (def.id === 'harbor') {
    const containerColors = [0xb91c1c, 0x1d4ed8, 0x0f766e, 0xd97706, 0x334155];
    const placeContainer = (x: number, y: number, z: number, ry: number, color: number) => {
      const m = new THREE.Mesh(
        new THREE.BoxGeometry(4.6, 2.2, 2.0),
        new THREE.MeshStandardMaterial({ color, roughness: 0.62, metalness: 0.32 })
      );
      m.position.set(x, y + 1.1, z);
      m.rotation.y = ry;
      m.castShadow = true;
      m.receiveShadow = true;
      group.add(m);
    };
    placeContainer(-25, 0, -18, 0, containerColors[0]);
    placeContainer(-25, 2.2, -18, 0, containerColors[1]);
    placeContainer(-18, 0, -18, 0.08, containerColors[2]);
    placeContainer(14, 0, -18.5, 0, containerColors[3]);
    placeContainer(28, 0, -17, Math.PI / 2, containerColors[1]);
    placeContainer(-27, 0, 3.5, Math.PI / 2, containerColors[4]);
    // Yellow Harbor Gantry Crane towering over the pier edge
    const craneMat = new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.45, metalness: 0.48 });
    for (const cx of [-18, 6]) {
      const crane = new THREE.Group();
      crane.position.set(cx, 0, 6.2);
      const legGeo = new THREE.BoxGeometry(0.65, 11, 0.65);
      for (const lx of [-1.8, 1.8]) {
        const leg = new THREE.Mesh(legGeo, craneMat);
        leg.position.set(lx, 5.5, 0);
        leg.castShadow = true;
        crane.add(leg);
      }
      const boom = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.85, 16), craneMat);
      boom.position.set(0, 11.2, 4.5);
      boom.castShadow = true;
      crane.add(boom);
      group.add(crane);
    }
    // Floating red buoys out in the harbor channel
    const buoyMat = new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0x991b1b, emissiveIntensity: 0.45 });
    for (const bx of [-22, -4, 14, 26]) {
      const buoy = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.5, 1.1, 8), buoyMat);
      buoy.position.set(bx, 0.35, 15.2);
      group.add(buoy);
    }
  }

  // Scrapyard Junction scenery: tight stacks of rusted containers & tire barriers
  if (def.id === 'scrapyard_yard') {
    const rustColors = [0x6b3f2b, 0x4b5563, 0x3f4d36, 0x7c4a2d];
    const tireMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.92 });
    const placeStack = (x: number, z: number, ry: number, cIdx: number) => {
      const c = new THREE.Mesh(
        new THREE.BoxGeometry(4.2, 2.0, 2.1),
        new THREE.MeshStandardMaterial({ color: rustColors[cIdx % rustColors.length], roughness: 0.78, metalness: 0.35 })
      );
      c.position.set(x, 1.0, z);
      c.rotation.y = ry;
      c.castShadow = true;
      c.receiveShadow = true;
      group.add(c);
    };
    placeStack(-25, -16, 0.05, 0);
    placeStack(-25, 16, -0.06, 2);
    placeStack(12, -8, 0.12, 1);
    placeStack(12, 8, -0.1, 3);
    placeStack(21, -7.5, -0.04, 0);
    placeStack(21, 7.5, 0.06, 2);
    for (const [tx, tz] of [[-7, 0], [18, -11.5], [18, 11.5], [-21, -15.5], [-21, 15.5]]) {
      for (let h = 0; h < 3; h++) {
        const tire = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.22, 6, 10), tireMat);
        tire.rotation.x = Math.PI / 2;
        tire.position.set(tx, 0.22 + h * 0.42, tz);
        group.add(tire);
      }
    }
  }

  // Enemy Spawn Gates (supports 1 to 4 lanes)
  const first = def.waypoints[0];
  const second = def.waypoints[1];
  const spawnGate = buildSpawnGate(textures);
  spawnGate.position.set(first.x, 0, first.z);
  spawnGate.rotation.y = -Math.atan2(second.z - first.z, second.x - first.x);
  group.add(spawnGate);
  const extraSpawnLanes = [def.secondaryWaypoints, def.tertiaryWaypoints, def.quaternaryWaypoints];
  for (const lanePts of extraSpawnLanes) {
    if (lanePts && lanePts.length > 1) {
      const f = lanePts[0];
      const s = lanePts[1];
      const gate = buildSpawnGate(textures);
      gate.position.set(f.x, 0, f.z);
      gate.rotation.y = -Math.atan2(s.z - f.z, s.x - f.x);
      group.add(gate);
    }
  }

  // Commander Base HQ at end of path (replaced by crashed ship on The Detour, or bridge exit on Golden Gate)
  const last = def.waypoints[def.waypoints.length - 1];
  let detourShip: DetourShipRig | undefined;
  if (def.id !== 'the_detour' && def.id !== 'san_francisco') {
    const hq = buildMilitaryHQ(textures);
    hq.group.position.set(last.x + 1.8, 0, last.z);
    group.add(hq.group);
    radarDishes.push(hq.radar);
  } else if (def.id === 'the_detour') {
    const shipGroup = new THREE.Group();
    const shipPos = new THREE.Vector3(last.x + 3.2, 0, last.z);
    shipGroup.position.copy(shipPos);

    const hullMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.55, metalness: 0.55 });
    const hullDarkMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.65, metalness: 0.5 });
    const stripeMat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.48, metalness: 0.3 });
    const cargoRedMat = new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.62, metalness: 0.3 });
    const cargoCyanMat = new THREE.MeshStandardMaterial({ color: 0x0e7490, roughness: 0.55, metalness: 0.35 });
    const thrusterMat = new THREE.MeshStandardMaterial({ color: 0xf97316, emissive: 0xea580c, emissiveIntensity: 0.6, roughness: 0.25 });
    const beaconMat = new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xef4444, emissiveIntensity: 1.4, roughness: 0.2 });
    const cockpitMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0c4a6e, emissiveIntensity: 0.45, roughness: 0.15, metalness: 0.7 });
    const hullLightMat = new THREE.MeshStandardMaterial({ color: 0xfbbf24, emissive: 0xf59e0b, emissiveIntensity: 0.6, roughness: 0.25 });

    // Main crashed fuselage tilted slightly into the dirt
    const fuselage = new THREE.Mesh(new THREE.BoxGeometry(10.5, 4.2, 10.6), hullMat);
    fuselage.position.set(1.2, 2.0, 0);
    fuselage.rotation.z = -0.14;
    fuselage.castShadow = true;
    fuselage.receiveShadow = true;
    shipGroup.add(fuselage);

    // Split forward breach nose & exposed cargo ramp (facing the monsters!)
    const ramp = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.45, 7.2), hullDarkMat);
    ramp.position.set(-4.3, 0.4, 0);
    ramp.rotation.z = 0.16;
    ramp.receiveShadow = true;
    shipGroup.add(ramp);

    const breachFrame = new THREE.Mesh(new THREE.BoxGeometry(0.9, 4.0, 9.2), stripeMat);
    breachFrame.position.set(-3.8, 2.1, 0);
    breachFrame.rotation.z = -0.1;
    breachFrame.castShadow = true;
    shipGroup.add(breachFrame);

    // Upper bridge & glowing cockpit viewport
    const bridge = new THREE.Mesh(new THREE.BoxGeometry(4.6, 2.6, 6.2), hullDarkMat);
    bridge.position.set(2.0, 4.8, 0);
    bridge.rotation.z = -0.12;
    bridge.castShadow = true;
    shipGroup.add(bridge);

    const cockpit = new THREE.Mesh(new THREE.BoxGeometry(0.45, 1.1, 4.8), cockpitMat);
    cockpit.position.set(-0.2, 5.1, 0);
    cockpit.rotation.z = -0.12;
    shipGroup.add(cockpit);

    // Massive shipping containers strapped onto the hull (and one spilled off)
    const c1 = new THREE.Mesh(new THREE.BoxGeometry(4.2, 2.0, 2.4), cargoRedMat);
    c1.position.set(0.5, 4.2, -3.9);
    c1.rotation.set(0.08, 0.1, -0.14);
    c1.castShadow = true;
    const c2 = new THREE.Mesh(new THREE.BoxGeometry(4.0, 1.9, 2.3), cargoCyanMat);
    c2.position.set(0.8, 4.0, 3.8);
    c2.rotation.set(-0.08, -0.14, -0.14);
    c2.castShadow = true;
    const cSpill = new THREE.Mesh(new THREE.BoxGeometry(3.8, 1.8, 2.0), stripeMat);
    cSpill.position.set(-6.4, 0.9, -7.2);
    cSpill.rotation.y = 0.55;
    cSpill.castShadow = true;
    shipGroup.add(c1, c2, cSpill);

    // Broken wing sheared off on the north flank
    const wing = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.55, 7.6), hullMat);
    wing.position.set(2.2, 1.5, -8.0);
    wing.rotation.set(0.28, -0.35, 0.18);
    wing.castShadow = true;
    shipGroup.add(wing);

    // Twin rear thruster pods (transition from orange damage -> bright cyan at 100% repair!)
    for (const tz of [-3.2, 3.2]) {
      const pod = new THREE.Mesh(new THREE.CylinderGeometry(1.45, 1.85, 3.0, 12), hullDarkMat);
      pod.rotation.z = Math.PI / 2 - 0.14;
      pod.position.set(6.9, 2.6, tz);
      pod.castShadow = true;
      shipGroup.add(pod);
      const glow = new THREE.Mesh(new THREE.CircleGeometry(1.3, 14), thrusterMat);
      glow.rotation.y = Math.PI / 2;
      glow.position.set(8.45, 2.8, tz);
      shipGroup.add(glow);
    }

    // Hazard beacons & hull strip lights
    for (const bz of [-4.2, 4.2]) {
      const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.42, 8, 8), beaconMat);
      beacon.position.set(-3.4, 4.35, bz);
      shipGroup.add(beacon);
    }
    const hullStrip = new THREE.Mesh(new THREE.BoxGeometry(8.2, 0.25, 0.25), hullLightMat);
    hullStrip.position.set(0.8, 3.6, 5.38);
    hullStrip.rotation.z = -0.14;
    shipGroup.add(hullStrip);

    // Flickering crash-fire glow orbs (fade as ship is repaired)
    const fireGlows: THREE.Mesh[] = [];
    const fireMat = new THREE.MeshBasicMaterial({ color: 0xf97316, transparent: true, opacity: 0.72, depthWrite: false });
    [
      { x: -1.8, y: 3.1, z: -2.4, r: 0.85 },
      { x: 1.5, y: 3.8, z: 2.2, r: 0.7 },
      { x: -5.2, y: 1.2, z: -6.4, r: 0.65 },
    ].forEach((f) => {
      const m = new THREE.Mesh(new THREE.SphereGeometry(f.r, 8, 8), fireMat.clone());
      m.position.set(f.x, f.y, f.z);
      shipGroup.add(m);
      fireGlows.push(m);
    });

    // Launch readiness ring around ship
    const shieldRing = new THREE.Mesh(
      new THREE.RingGeometry(8.0, 8.6, 40),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.0, side: THREE.DoubleSide, depthWrite: false })
    );
    shieldRing.rotation.x = -Math.PI / 2;
    shieldRing.position.set(0.4, 0.16, 0);
    shipGroup.add(shieldRing);

    group.add(shipGroup);
    detourShip = {
      group: shipGroup,
      position: shipPos,
      thrusterMat,
      beaconMat,
      cockpitMat,
      hullLightMat,
      fireGlows,
      shieldRing,
    };

    // Strange alien world: glowing bioluminescent flora, energy barrier beacons & jagged purple spires outside barrier
    const floraGlowMat = new THREE.MeshStandardMaterial({ color: 0xd946ef, emissive: 0xa21caf, emissiveIntensity: 1.4, roughness: 0.25 });
    const floraAmberMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0xd97706, emissiveIntensity: 1.15, roughness: 0.3 });
    const spireMat = new THREE.MeshStandardMaterial({ color: 0x261433, roughness: 0.9, metalness: 0.14 });
    // Glowing alien flora clusters outside lanes
    const floraCoords = [
      { x: -18, z: -6.5 }, { x: -8, z: -6.2 }, { x: 4, z: -5.5 }, { x: -15, z: 6.5 },
      { x: -2, z: 6.8 }, { x: 7, z: 6.5 }, { x: -20, z: -18.5 }, { x: 8, z: -17.5 },
      { x: -19, z: 18.5 }, { x: 9, z: 17.5 }, { x: 18, z: -13 }, { x: 18, z: 13 },
    ];
    floraCoords.forEach((fc, idx) => {
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.24, 1.3 + (idx % 3) * 0.35, 6), spireMat);
      stem.position.set(fc.x, 0.65, fc.z);
      const cap = new THREE.Mesh(new THREE.OctahedronGeometry(0.42 + (idx % 2) * 0.18, 0), idx % 2 === 0 ? floraGlowMat : floraAmberMat);
      cap.position.set(fc.x, 1.45 + (idx % 3) * 0.32, fc.z);
      group.add(stem, cap);
    });
    for (let i = 0; i < 28; i++) {
      const r1 = Math.abs(Math.sin(i * 12.9898 + 1.3) * 43758.5453) % 1;
      const r2 = Math.abs(Math.sin(i * 78.233 + 2.7) * 24634.6345) % 1;
      const r3 = Math.abs(Math.sin(i * 45.164 + 4.1) * 19283.4712) % 1;
      const r4 = Math.abs(Math.sin(i * 93.989 + 5.5) * 31415.9265) % 1;
      const angle = (i / 28) * Math.PI * 2;
      const rad = 33 + r1 * 15;
      const sx = Math.cos(angle) * rad * 1.15;
      const sz = Math.sin(angle) * rad * 0.88;
      if (Math.abs(sz) < 17 && sx < -20) continue;
      const h = 5.0 + r2 * 8.5;
      const spire = new THREE.Mesh(new THREE.ConeGeometry(2.1 + r3 * 2.2, h, 5), spireMat);
      spire.position.set(sx, h * 0.45, sz);
      spire.rotation.y = r4 * Math.PI;
      spire.rotation.z = (r1 - 0.5) * 0.25;
      spire.castShadow = true;
      group.add(spire);
    }
    // Scorched cargo debris scattered near crash site
    for (const dx of [-18, -7, 5]) {
      const beam = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.5, 0.7), hullDarkMat);
      beam.position.set(dx, 0.25, -7.2 - (dx === -7 ? 0.6 : 0));
      beam.rotation.y = dx * 0.15;
      beam.castShadow = true;
      group.add(beam);
    }
  }

  // Build elevated cliffs / mesas / bunkers / watchtowers for Recon Sniper placement
  const cliffZones = def.cliffZones ?? [];
  for (const zone of cliffZones) {
    const builtCliff = buildCliffZone(zone, textures);
    group.add(builtCliff.group);
    cliffTopMeshes.push(builtCliff.topMesh);
    cliffHighlightMeshes.push(...builtCliff.highlightMeshes);
  }

  // Distance helpers for props placement
  const getDistanceToRoad = (x: number, z: number): number => {
    let minD = Infinity;
    for (let i = 0; i < def.waypoints.length - 1; i++) {
      const a = def.waypoints[i];
      const b = def.waypoints[i + 1];
      const d = distPointToSegment(x, z, a.x, a.z, b.x, b.z);
      if (d < minD) minD = d;
    }
    if (def.secondaryWaypoints) {
      for (let i = 0; i < def.secondaryWaypoints.length - 1; i++) {
        const a = def.secondaryWaypoints[i];
        const b = def.secondaryWaypoints[i + 1];
        const d = distPointToSegment(x, z, a.x, a.z, b.x, b.z);
        if (d < minD) minD = d;
      }
    }
    if (def.tertiaryWaypoints) {
      for (let i = 0; i < def.tertiaryWaypoints.length - 1; i++) {
        const a = def.tertiaryWaypoints[i];
        const b = def.tertiaryWaypoints[i + 1];
        const d = distPointToSegment(x, z, a.x, a.z, b.x, b.z);
        if (d < minD) minD = d;
      }
    }
    if (def.quaternaryWaypoints) {
      for (let i = 0; i < def.quaternaryWaypoints.length - 1; i++) {
        const a = def.quaternaryWaypoints[i];
        const b = def.quaternaryWaypoints[i + 1];
        const d = distPointToSegment(x, z, a.x, a.z, b.x, b.z);
        if (d < minD) minD = d;
      }
    }
    return minD;
  };

  const getDistanceToRiver = (x: number, z: number): number => {
    if (!def.hasWater || !def.riverPoints) return Infinity;
    let minD = Infinity;
    for (let i = 0; i < def.riverPoints.length - 1; i++) {
      const a = def.riverPoints[i];
      const b = def.riverPoints[i + 1];
      const d = distPointToSegment(x, z, a.x, a.z, b.x, b.z);
      if (d < minD) minD = d;
    }
    return minD;
  };

  // Seeded pseudo-random for deterministic nice prop layouts
  let seed =
    def.id === 'river_crossing'
      ? 101
      : def.id === 'desert_outpost'
      ? 202
      : def.id === 'desert_insurgent_base'
      ? 404
      : 303;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  const dummy = new THREE.Object3D();
  const tint = new THREE.Color();

  if (def.id === 'river_crossing') {
    // Instanced pine trees around edges & open hills
    const trunkGeo = new THREE.CylinderGeometry(0.22, 0.3, 1.4, 6);
    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x5c4028, roughness: 0.92 });
    const leafGeo = new THREE.ConeGeometry(1.45, 3.2, 6);
    const leafMat = new THREE.MeshStandardMaterial({ color: 0x2f6830, roughness: 0.85 });

    const treePositions: { x: number; z: number; s: number }[] = [];
    for (let i = 0; i < 160; i++) {
      const x = (rand() - 0.5) * 116;
      const z = (rand() - 0.5) * 96;
      if (getDistanceToRoad(x, z) < 5.0) continue;
      if (getDistanceToRiver(x, z) < 6.4) continue;
      if (Math.abs(x) < 27 && Math.abs(z) < 19 && rand() < 0.72) continue;
      treePositions.push({ x, z, s: 0.82 + rand() * 0.55 });
    }
    if (treePositions.length > 0) {
      const trunks = new THREE.InstancedMesh(trunkGeo, trunkMat, treePositions.length);
      const leaves = new THREE.InstancedMesh(leafGeo, leafMat, treePositions.length);
      trunks.castShadow = true;
      leaves.castShadow = true;
      treePositions.forEach((p, idx) => {
        dummy.position.set(p.x, 0.7 * p.s, p.z);
        dummy.rotation.set(0, rand() * Math.PI, 0);
        dummy.scale.set(p.s, p.s, p.s);
        dummy.updateMatrix();
        trunks.setMatrixAt(idx, dummy.matrix);

        dummy.position.set(p.x, 2.4 * p.s, p.z);
        dummy.updateMatrix();
        leaves.setMatrixAt(idx, dummy.matrix);
        tint.setHSL(0.3 + (rand() - 0.5) * 0.05, 0.38, 0.28 + rand() * 0.08);
        leaves.setColorAt(idx, tint);
      });
      trunks.computeBoundingSphere();
      leaves.computeBoundingSphere();
      group.add(trunks, leaves);
    }

    // Perimeter boulders
    const rockGeo = new THREE.DodecahedronGeometry(1.1, 0);
    const rockMat = new THREE.MeshStandardMaterial({ color: 0x6f7477, roughness: 0.9 });
    const rockPositions: { x: number; z: number; s: number }[] = [];
    for (let i = 0; i < 42; i++) {
      const x = (rand() - 0.5) * 90;
      const z = (rand() - 0.5) * 70;
      if (getDistanceToRoad(x, z) < 4.8) continue;
      if (getDistanceToRiver(x, z) < 5.0 && getDistanceToRiver(x, z) > 3.6) {
        rockPositions.push({ x, z, s: 0.45 + rand() * 0.5 });
      } else if (Math.abs(x) > 29 || Math.abs(z) > 21) {
        rockPositions.push({ x, z, s: 0.9 + rand() * 1.1 });
      }
    }
    if (rockPositions.length > 0) {
      const rocks = new THREE.InstancedMesh(rockGeo, rockMat, rockPositions.length);
      rocks.castShadow = true;
      rocks.receiveShadow = true;
      rockPositions.forEach((p, idx) => {
        dummy.position.set(p.x, 0.45 * p.s, p.z);
        dummy.rotation.set(rand(), rand(), rand());
        dummy.scale.set(p.s * 1.2, p.s * 0.72, p.s);
        dummy.updateMatrix();
        rocks.setMatrixAt(idx, dummy.matrix);
      });
      rocks.computeBoundingSphere();
      group.add(rocks);
    }
  } else if (def.id === 'desert_outpost') {
    // Canyon mesas around perimeter
    const mesaMat = new THREE.MeshStandardMaterial({ color: 0xa4623c, roughness: 0.95 });
    const mesaCount = 34;
    const mesaGeo = new THREE.BoxGeometry(6, 5, 5);
    const mesas = new THREE.InstancedMesh(mesaGeo, mesaMat, mesaCount);
    mesas.castShadow = true;
    mesas.receiveShadow = true;
    for (let i = 0; i < mesaCount; i++) {
      const angle = (i / mesaCount) * Math.PI * 2;
      const rad = 36 + rand() * 20;
      const x = Math.cos(angle) * rad * 1.2;
      const z = Math.sin(angle) * rad * 0.9;
      const sx = 1.0 + rand() * 1.8;
      const sy = 0.8 + rand() * 2.1;
      const sz = 1.0 + rand() * 1.6;
      dummy.position.set(x, sy * 2.2, z);
      dummy.rotation.set(0, rand() * Math.PI, 0);
      dummy.scale.set(sx, sy, sz);
      dummy.updateMatrix();
      mesas.setMatrixAt(i, dummy.matrix);
      tint.setHSL(0.06 + (rand() - 0.5) * 0.02, 0.44, 0.36 + rand() * 0.1);
      mesas.setColorAt(i, tint);
    }
    mesas.computeBoundingSphere();
    group.add(mesas);

    // Shipping containers & desert outposts outside playable road
    const cColors = [0x9e3a2d, 0x3b6073, 0xb88f2a, 0x4f6148];
    const spots = [
      { x: -11, z: -22 },
      { x: 3, z: -22 },
      { x: 16, z: 22 },
      { x: -11, z: 22 },
    ];
    spots.forEach((sp, i) => {
      const box = new THREE.Mesh(
        new THREE.BoxGeometry(4.4, 2.0, 2.1),
        new THREE.MeshStandardMaterial({ color: cColors[i % cColors.length], roughness: 0.65, metalness: 0.25 })
      );
      box.position.set(sp.x, 1.0, sp.z);
      box.rotation.y = (i % 2) * 0.16;
      box.castShadow = true;
      box.receiveShadow = true;
      group.add(box);
    });

    // Instanced cacti
    const cactusGeo = new THREE.BoxGeometry(0.42, 1.8, 0.42);
    const cactusMat = new THREE.MeshStandardMaterial({ color: 0x3f783b, roughness: 0.88 });
    const cactiPos: Vec2[] = [];
    for (let i = 0; i < 40; i++) {
      const x = (rand() - 0.5) * 86;
      const z = (rand() - 0.5) * 66;
      if (getDistanceToRoad(x, z) < 5.0) continue;
      if (Math.abs(x) < 25 && Math.abs(z) < 17) continue;
      cactiPos.push({ x, z });
    }
    if (cactiPos.length > 0) {
      const cacti = new THREE.InstancedMesh(cactusGeo, cactusMat, cactiPos.length);
      cacti.castShadow = true;
      cactiPos.forEach((p, idx) => {
        const s = 0.75 + rand() * 0.5;
        dummy.position.set(p.x, 0.9 * s, p.z);
        dummy.rotation.set(0, rand() * Math.PI, 0);
        dummy.scale.set(s, s, s);
        dummy.updateMatrix();
        cacti.setMatrixAt(idx, dummy.matrix);
      });
      cacti.computeBoundingSphere();
      group.add(cacti);
    }
  } else if (def.id === 'desert_insurgent_base') {
    // Desert Insurgent Base: rocky canyon enclosure, sandbag barricades, insurgent tents, crates, oil drums & guard gates
    const canyonWallMat = new THREE.MeshStandardMaterial({ color: 0x995936, roughness: 0.95, metalness: 0.02 });
    const canyonCapMat = new THREE.MeshStandardMaterial({ color: 0xbf7d4e, roughness: 0.93, metalness: 0.02 });
    const tentMat = new THREE.MeshStandardMaterial({ color: 0x9e8458, roughness: 0.92, metalness: 0.02 });
    const tentOliveMat = new THREE.MeshStandardMaterial({ color: 0x5c6044, roughness: 0.92, metalness: 0.02 });
    const darkWoodMat = new THREE.MeshStandardMaterial({ color: 0x5c4228, roughness: 0.9, metalness: 0.04 });
    const sandbagMat = new THREE.MeshStandardMaterial({ color: 0xb79b72, roughness: 0.96, metalness: 0.0 });
    const crateMat = new THREE.MeshStandardMaterial({ color: 0x6f5534, roughness: 0.86, metalness: 0.08 });
    const drumMat = new THREE.MeshStandardMaterial({ color: 0x333c45, roughness: 0.55, metalness: 0.45 });
    const drumRedMat = new THREE.MeshStandardMaterial({ color: 0x8f2d24, roughness: 0.52, metalness: 0.35 });
    const gateSteelMat = new THREE.MeshStandardMaterial({ color: 0x32383e, roughness: 0.5, metalness: 0.55 });
    const stripeMat = new THREE.MeshStandardMaterial({ map: textures.stripe, roughness: 0.72, metalness: 0.12 });

    // Tall sandstone canyon rim mesas surrounding the compound
    const rimCount = 42;
    const rimGeo = new THREE.BoxGeometry(7.2, 6.2, 6.0);
    const rims = new THREE.InstancedMesh(rimGeo, canyonWallMat, rimCount);
    rims.castShadow = true;
    rims.receiveShadow = true;
    const rimCaps = new THREE.InstancedMesh(new THREE.BoxGeometry(6.6, 1.0, 5.4), canyonCapMat, rimCount);
    rimCaps.castShadow = true;
    rimCaps.receiveShadow = true;
    for (let i = 0; i < rimCount; i++) {
      const angle = (i / rimCount) * Math.PI * 2;
      const rad = 36 + rand() * 18;
      const x = Math.cos(angle) * rad * 1.18;
      const z = Math.sin(angle) * rad * 0.92;
      const sx = 1.05 + rand() * 1.65;
      const sy = 0.95 + rand() * 2.2;
      const sz = 1.0 + rand() * 1.5;
      const rot = rand() * Math.PI;
      dummy.position.set(x, sy * 2.9, z);
      dummy.rotation.set(0, rot, 0);
      dummy.scale.set(sx, sy, sz);
      dummy.updateMatrix();
      rims.setMatrixAt(i, dummy.matrix);
      tint.setHSL(0.055 + (rand() - 0.5) * 0.02, 0.45, 0.34 + rand() * 0.09);
      rims.setColorAt(i, tint);

      dummy.position.set(x, sy * 5.8 + 0.35, z);
      dummy.scale.set(sx * 0.95, 1.0, sz * 0.95);
      dummy.updateMatrix();
      rimCaps.setMatrixAt(i, dummy.matrix);
    }
    rims.computeBoundingSphere();
    rimCaps.computeBoundingSphere();
    group.add(rims, rimCaps);

    // Helper: Insurgent canvas command tent (bottom flush at y=0)
    const addTent = (tx: number, tz: number, rotY: number, olive = false) => {
      const tg = new THREE.Group();
      tg.position.set(tx, 0, tz);
      tg.rotation.y = rotY;
      const fabric = olive ? tentOliveMat : tentMat;
      const wall = new THREE.Mesh(new THREE.BoxGeometry(4.4, 1.5, 3.0), fabric);
      wall.position.y = 0.75;
      wall.castShadow = true;
      wall.receiveShadow = true;
      tg.add(wall);
      const ridge = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 2.25, 1.4, 4), fabric);
      ridge.rotation.y = Math.PI / 4;
      ridge.scale.set(1.45, 1.0, 0.98);
      ridge.position.y = 2.18;
      ridge.castShadow = true;
      tg.add(ridge);
      const flap = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.2, 0.14), darkWoodMat);
      flap.position.set(0, 0.6, 1.5);
      tg.add(flap);
      for (const sx of [-2.15, 2.15]) {
        for (const sz of [-1.45, 1.45]) {
          const post = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.55, 0.14), darkWoodMat);
          post.position.set(sx, 0.775, sz);
          tg.add(post);
        }
      }
      group.add(tg);
    };

    // Compound camp tents outside the playable road bounds
    addTent(-22, -24.5, 0.08, false);
    addTent(-14, -24.8, -0.05, true);
    addTent(16, -24.5, 0.12, false);
    addTent(22, 24.5, -0.08, true);
    addTent(6, 24.8, 0.06, false);
    addTent(-21, 24.5, -0.1, false);

    // Fortified guard gates flanking compound perimeter checkpoints
    const addGuardGate = (gx: number, gz: number, rotY: number) => {
      const gg = new THREE.Group();
      gg.position.set(gx, 0, gz);
      gg.rotation.y = rotY;
      for (const side of [-1, 1]) {
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.95, 3.4, 0.95), gateSteelMat);
        post.position.set(0, 1.7, side * 3.1);
        post.castShadow = true;
        gg.add(post);
        const booth = new THREE.Mesh(new THREE.BoxGeometry(1.6, 2.0, 1.6), sandbagMat);
        booth.position.set(-0.9, 1.0, side * 4.2);
        booth.castShadow = true;
        booth.receiveShadow = true;
        gg.add(booth);
      }
      const bar = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.55, 7.0), stripeMat);
      bar.position.set(0, 3.15, 0);
      bar.castShadow = true;
      gg.add(bar);
      group.add(gg);
    };
    addGuardGate(-4.5, -24.5, Math.PI / 2);
    addGuardGate(13.5, 24.5, Math.PI / 2);

    // Stacked sandbag barricades around outer compound & perimeter edges
    const addSandbagWall = (bx: number, bz: number, rotY: number, length = 3) => {
      const wg = new THREE.Group();
      wg.position.set(bx, 0, bz);
      wg.rotation.y = rotY;
      for (let row = 0; row < 2; row++) {
        for (let col = 0; col < length; col++) {
          const bag = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.38, 0.54), sandbagMat);
          bag.position.set((col - (length - 1) * 0.5) * 0.9 + row * 0.2, 0.19 + row * 0.35, 0);
          bag.rotation.y = ((col + row) % 2) * 0.06;
          bag.castShadow = true;
          bag.receiveShadow = true;
          wg.add(bag);
        }
      }
      group.add(wg);
    };
    addSandbagWall(-25.5, -18.5, 0.1, 3);
    addSandbagWall(-16.5, -21.6, 0, 4);
    addSandbagWall(12, -21.6, 0.08, 4);
    addSandbagWall(24.5, -21.2, -0.15, 3);
    addSandbagWall(-22, 21.8, -0.05, 4);
    addSandbagWall(16, 21.6, 0.06, 3);
    addSandbagWall(26.2, 18.8, -0.35, 3);

    // Supply crates & fuel drum clusters outside road corridors
    const crateClusters = [
      { x: -18.5, z: -22.8 },
      { x: 10.5, z: -22.8 },
      { x: 20.0, z: -22.5 },
      { x: -17.5, z: 22.8 },
      { x: 1.5, z: 22.8 },
      { x: 20.5, z: 22.8 },
      { x: -27.5, z: 16.5 },
      { x: 27.5, z: -18.5 },
    ];
    for (let i = 0; i < crateClusters.length; i++) {
      const sp = crateClusters[i];
      const c1 = new THREE.Mesh(new THREE.BoxGeometry(1.35, 1.0, 1.35), crateMat);
      c1.position.set(sp.x, 0.5, sp.z);
      c1.rotation.y = (i % 3) * 0.14;
      c1.castShadow = true;
      c1.receiveShadow = true;
      const c2 = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.8, 0.95), crateMat);
      c2.position.set(sp.x + 1.15, 0.4, sp.z + 0.35);
      c2.rotation.y = -(i % 2) * 0.2;
      c2.castShadow = true;
      const drum = new THREE.Mesh(
        new THREE.CylinderGeometry(0.32, 0.32, 0.95, 10),
        i % 2 === 0 ? drumRedMat : drumMat
      );
      drum.position.set(sp.x - 0.95, 0.475, sp.z + 0.25);
      drum.castShadow = true;
      group.add(c1, c2, drum);
    }

    // Scattered desert boulders & dry scrub outside road/cliffs
    const rockGeo = new THREE.DodecahedronGeometry(0.95, 0);
    const rockPositions: { x: number; z: number; s: number }[] = [];
    for (let i = 0; i < 44; i++) {
      const x = (rand() - 0.5) * 86;
      const z = (rand() - 0.5) * 66;
      if (getDistanceToRoad(x, z) < 4.8) continue;
      if (Math.abs(x) < 28 && Math.abs(z) < 21) continue;
      rockPositions.push({ x, z, s: 0.65 + rand() * 1.15 });
    }
    if (rockPositions.length > 0) {
      const rocks = new THREE.InstancedMesh(rockGeo, canyonWallMat, rockPositions.length);
      rocks.castShadow = true;
      rocks.receiveShadow = true;
      rockPositions.forEach((p, idx) => {
        dummy.position.set(p.x, 0.38 * p.s, p.z);
        dummy.rotation.set(rand(), rand(), rand());
        dummy.scale.set(p.s * 1.25, p.s * 0.68, p.s);
        dummy.updateMatrix();
        rocks.setMatrixAt(idx, dummy.matrix);
      });
      rocks.computeBoundingSphere();
      group.add(rocks);
    }
  } else if (!isWorldLandmark) {
    // Military Base: hangars, perimeter guard walls, crates, floodlights
    const wallMat = new THREE.MeshStandardMaterial({ color: 0x5c646b, roughness: 0.88, metalness: 0.1 });
    const roofMat = new THREE.MeshStandardMaterial({ color: 0x3d4852, roughness: 0.5, metalness: 0.45 });
    const crateMat = new THREE.MeshStandardMaterial({ color: 0x586b42, roughness: 0.85, metalness: 0.1 });

    // Outer tactical apron slab under playable area
    const pad = new THREE.Mesh(
      new THREE.PlaneGeometry(60, 44),
      new THREE.MeshStandardMaterial({
        color: def.id === 'the_detour' ? 0x6e3526 : def.id === 'scrapyard_yard' ? 0x6b5a46 : 0x535c61,
        roughness: 0.92,
      })
    );
    pad.rotation.x = -Math.PI / 2;
    pad.position.y = -0.008;
    pad.receiveShadow = true;
    group.add(pad);

    // Hangars flanking north & south edges
    const hangars = [
      { x: -16, z: -26, w: 12, d: 6.5 },
      { x: 10, z: -26, w: 12, d: 6.5 },
      { x: -8, z: 25, w: 10, d: 6.0 },
    ];
    hangars.forEach((h) => {
      const base = new THREE.Mesh(new THREE.BoxGeometry(h.w, 4.2, h.d), wallMat);
      base.position.set(h.x, 2.1, h.z);
      base.castShadow = true;
      base.receiveShadow = true;
      group.add(base);
      const roof = new THREE.Mesh(new THREE.BoxGeometry(h.w + 0.6, 0.7, h.d + 0.6), roofMat);
      roof.position.set(h.x, 4.5, h.z);
      roof.castShadow = true;
      group.add(roof);
    });

    // Guard towers at corners
    const corners = [
      { x: -31, z: -22 },
      { x: 31, z: -22 },
      { x: -31, z: 22 },
      { x: 31, z: 22 },
    ];
    corners.forEach((c) => {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(1.8, 5.2, 1.8), wallMat);
      leg.position.set(c.x, 2.6, c.z);
      leg.castShadow = true;
      group.add(leg);
      const cab = new THREE.Mesh(new THREE.BoxGeometry(2.8, 1.6, 2.8), roofMat);
      cab.position.set(c.x, 5.8, c.z);
      cab.castShadow = true;
      group.add(cab);
    });

    // Stacked supply crates outside road
    const crateSpots = [
      { x: -24, z: -22 },
      { x: 22, z: -22 },
      { x: -24, z: 22 },
      { x: 12, z: 23 },
    ];
    crateSpots.forEach((s) => {
      const c1 = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.1, 1.4), crateMat);
      c1.position.set(s.x, 0.55, s.z);
      c1.castShadow = true;
      const c2 = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.9, 1.1), crateMat);
      c2.position.set(s.x + 1.3, 0.45, s.z + 0.3);
      c2.castShadow = true;
      group.add(c1, c2);
    });

  }

  // Nightmare Chapter 1 (Desert Outpost): Secret Void Cave to unlock Void Miner
  if (def.id === 'desert_outpost' && options?.includeVoidCave) {
    const cavePos = new THREE.Vector3(24.0, 0, -23.0);
    const caveGroup = new THREE.Group();
    caveGroup.position.copy(cavePos);
    caveGroup.rotation.y = Math.atan2(-cavePos.x, -cavePos.z);

    const rockDarkMat = new THREE.MeshStandardMaterial({ color: 0x3b2f26, roughness: 0.94, metalness: 0.08 });
    const rockMidMat = new THREE.MeshStandardMaterial({ color: 0x5c4738, roughness: 0.9, metalness: 0.1 });
    const glowMat = new THREE.MeshStandardMaterial({
      color: 0xd946ef,
      emissive: 0xa21caf,
      emissiveIntensity: 0.85,
      roughness: 0.2,
      metalness: 0.15,
    });
    const hazardMat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.7, metalness: 0.3 });

    const boulderSpecs = [
      { x: -3.2, y: 1.5, z: -0.4, sx: 2.8, sy: 3.3, sz: 3.0, ry: 0.25 },
      { x: 3.2, y: 1.5, z: -0.4, sx: 2.9, sy: 3.4, sz: 2.9, ry: -0.3 },
      { x: 0, y: 3.9, z: -0.9, sx: 7.4, sy: 2.1, sz: 3.8, ry: 0.05 },
      { x: -1.9, y: 3.1, z: 0.3, sx: 2.4, sy: 1.7, sz: 2.3, ry: 0.4 },
      { x: 1.9, y: 3.0, z: 0.3, sx: 2.4, sy: 1.8, sz: 2.2, ry: -0.35 },
      { x: 0, y: 2.2, z: -2.8, sx: 8.6, sy: 5.0, sz: 2.8, ry: 0.0 },
      { x: -4.2, y: 0.85, z: 1.1, sx: 1.8, sy: 1.7, sz: 1.8, ry: 0.6 },
      { x: 4.1, y: 0.8, z: 1.0, sx: 1.7, sy: 1.6, sz: 1.9, ry: -0.5 },
    ];
    boulderSpecs.forEach((b, idx) => {
      const m = new THREE.Mesh(
        new THREE.DodecahedronGeometry(0.65, 0),
        idx % 2 === 0 ? rockDarkMat : rockMidMat
      );
      m.scale.set(b.sx, b.sy, b.sz);
      m.position.set(b.x, b.y, b.z);
      m.rotation.set(idx * 0.2, b.ry, idx * 0.15);
      m.castShadow = true;
      m.receiveShadow = true;
      caveGroup.add(m);
    });

    const voidMouth = new THREE.Mesh(
      new THREE.PlaneGeometry(4.2, 3.2),
      new THREE.MeshBasicMaterial({ color: 0x050208 })
    );
    voidMouth.position.set(0, 1.5, -0.3);
    caveGroup.add(voidMouth);

    for (const sx of [-2.45, 2.45]) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.32, 2.1, 0.32), hazardMat);
      post.position.set(sx, 1.05, 1.25);
      post.rotation.z = sx < 0 ? 0.12 : -0.18;
      post.castShadow = true;
      caveGroup.add(post);
    }
    const bar = new THREE.Mesh(new THREE.BoxGeometry(5.1, 0.2, 0.14), hazardMat);
    bar.position.set(0, 1.15, 1.38);
    bar.rotation.z = -0.14;
    caveGroup.add(bar);

    const crystals: THREE.Mesh[] = [];
    const crystalSpecs = [
      { x: -1.45, y: 0.72, z: 0.45, r: 0.24, h: 1.45, rz: 0.24 },
      { x: 1.38, y: 0.85, z: 0.35, r: 0.28, h: 1.65, rz: -0.22 },
      { x: -0.9, y: 0.42, z: 0.95, r: 0.18, h: 0.9, rz: 0.32 },
      { x: 0.85, y: 0.48, z: 0.92, r: 0.2, h: 1.05, rz: -0.28 },
      { x: 0.0, y: 2.85, z: 0.45, r: 0.2, h: 0.95, rz: Math.PI },
    ];
    crystalSpecs.forEach((c) => {
      const mesh = new THREE.Mesh(new THREE.ConeGeometry(c.r, c.h, 5), glowMat);
      mesh.position.set(c.x, c.y, c.z);
      mesh.rotation.z = c.rz;
      caveGroup.add(mesh);
      crystals.push(mesh);
    });

    const portalRing = new THREE.Mesh(
      new THREE.RingGeometry(1.15, 1.75, 32),
      new THREE.MeshBasicMaterial({
        color: 0xe879f9,
        transparent: true,
        opacity: 0.38,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    );
    portalRing.rotation.x = -Math.PI / 2;
    portalRing.position.set(0, 0.09, 1.55);
    caveGroup.add(portalRing);

    const riftBeam = new THREE.Mesh(
      new THREE.CylinderGeometry(1.05, 1.55, 22, 16, 1, true),
      new THREE.MeshBasicMaterial({
        color: 0xd946ef,
        transparent: true,
        opacity: 0.26,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    );
    riftBeam.position.set(0, 11, 0.9);
    riftBeam.visible = false;
    caveGroup.add(riftBeam);

    const hitMesh = new THREE.Mesh(
      new THREE.BoxGeometry(8.5, 5.2, 6.2),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    hitMesh.position.set(0, 2.4, 0.6);
    hitMesh.userData.isMissingCave = true;
    caveGroup.add(hitMesh);

    group.add(caveGroup);
    missingCave = {
      group: caveGroup,
      position: cavePos,
      hitMesh,
      portalRing,
      riftBeam,
      crystals,
      glowMat,
    };
  }

  const lane2 =
    def.secondaryWaypoints && def.secondaryWaypoints.length > 1
      ? computePolylineLengths(def.secondaryWaypoints)
      : null;
  const lane3 =
    def.tertiaryWaypoints && def.tertiaryWaypoints.length > 1
      ? computePolylineLengths(def.tertiaryWaypoints)
      : null;
  const lane4 =
    def.quaternaryWaypoints && def.quaternaryWaypoints.length > 1
      ? computePolylineLengths(def.quaternaryWaypoints)
      : null;

  const samplePolyline = (
    pts: Vec2[],
    lens: number[],
    tot: number,
    d: number,
    outPos: THREE.Vector3,
    outDir?: THREE.Vector3
  ) => {
    const clamped = Math.max(0, Math.min(tot, d));
    let segIdx = 0;
    for (let i = 0; i < lens.length - 1; i++) {
      if (clamped >= lens[i] && clamped <= lens[i + 1]) {
        segIdx = i;
        break;
      }
    }
    const a = pts[segIdx];
    const b = pts[segIdx + 1];
    const segLen = Math.max(1e-6, lens[segIdx + 1] - lens[segIdx]);
    const t = (clamped - lens[segIdx]) / segLen;
    outPos.set(a.x + (b.x - a.x) * t, 0, a.z + (b.z - a.z) * t);
    if (outDir) {
      outDir.set((b.x - a.x) / segLen, 0, (b.z - a.z) / segLen);
    }
  };

  const getPointAtDistance = (d: number, outPos: THREE.Vector3, outDir?: THREE.Vector3) => {
    samplePolyline(def.waypoints, lengths, total, d, outPos, outDir);
  };

  const getPointAtDistanceLane = (lane: number, d: number, outPos: THREE.Vector3, outDir?: THREE.Vector3) => {
    if (lane === 1 && lane2 && def.secondaryWaypoints) {
      samplePolyline(def.secondaryWaypoints, lane2.lengths, lane2.total, d, outPos, outDir);
    } else if (lane === 2 && lane3 && def.tertiaryWaypoints) {
      samplePolyline(def.tertiaryWaypoints, lane3.lengths, lane3.total, d, outPos, outDir);
    } else if (lane === 3 && lane4 && def.quaternaryWaypoints) {
      samplePolyline(def.quaternaryWaypoints, lane4.lengths, lane4.total, d, outPos, outDir);
    } else {
      samplePolyline(def.waypoints, lengths, total, d, outPos, outDir);
    }
  };

  const isInsideCliffMargin = (x: number, z: number, margin: number): boolean => {
    for (const cz of cliffZones) {
      if (Math.abs(x - cz.x) < cz.width * 0.5 + margin && Math.abs(z - cz.z) < cz.depth * 0.5 + margin) {
        return true;
      }
    }
    return false;
  };

  const isLandPlaceable = (x: number, z: number, footprint: number): boolean => {
    const b = def.bounds;
    if (x < b.minX + footprint * 0.5 || x > b.maxX - footprint * 0.5) return false;
    if (z < b.minZ + footprint * 0.5 || z > b.maxZ - footprint * 0.5) return false;
    if (getDistanceToRoad(x, z) < def.roadHalfWidth + footprint * 0.65) return false;
    if (def.hasWater && def.riverHalfWidth) {
      if (getDistanceToRiver(x, z) < def.riverHalfWidth + footprint * 0.45) return false;
    }
    // Reject spots overlapping elevated cliffs / mesas / bunkers / watchtowers
    if (isInsideCliffMargin(x, z, footprint * 0.6)) return false;
    // Keep clear of spawn & HQ / crashed ship pads
    if (Math.hypot(x - first.x, z - first.z) < (def.id === 'the_detour' ? 3.5 : 4.5)) return false;
    if (Math.hypot(x - last.x, z - last.z) < (def.id === 'the_detour' ? 7.2 : 5.5)) return false;
    return true;
  };

  const isWaterPlaceable = (x: number, z: number, footprint: number): boolean => {
    if (!def.hasWater || !def.riverHalfWidth) return false;
    const b = def.bounds;
    if (x < b.minX + 1.0 || x > b.maxX - 1.0) return false;
    if (z < b.minZ + 1.0 || z > b.maxZ - 1.0) return false;
    // Must be comfortably inside water channel
    if (getDistanceToRiver(x, z) > def.riverHalfWidth - footprint * 0.45) return false;
    // Must not sit under a road bridge
    if (getDistanceToRoad(x, z) < def.roadHalfWidth + footprint * 0.72) return false;
    return true;
  };

  const isCliffPlaceable = (x: number, z: number, towerRadius: number, extraMargin = 0): { ok: boolean; y: number } => {
    for (const cz of cliffZones) {
      let lx = x - cz.x;
      let lz = z - cz.z;
      if (cz.rotationY) {
        const c = Math.cos(-cz.rotationY);
        const s = Math.sin(-cz.rotationY);
        const rx = lx * c - lz * s;
        const rz = lx * s + lz * c;
        lx = rx;
        lz = rz;
      }
      const margin = towerRadius + extraMargin;
      const halfW = cz.width * 0.5 - margin;
      const halfD = cz.depth * 0.5 - margin;
      if (halfW >= 0 && halfD >= 0 && Math.abs(lx) <= halfW && Math.abs(lz) <= halfD) {
        return { ok: true, y: cz.height };
      }
    }
    return { ok: false, y: 0 };
  };

  const getCliffTopY = (x: number, z: number, footprint = 0): number | null => {
    const res = isCliffPlaceable(x, z, footprint);
    return res.ok ? res.y : null;
  };

  // Pre-allocated scratch helpers for zero-allocation 2D circle-vs-AABB/river sliding
  const pushOutBox = (
    cx: number,
    cz: number,
    radius: number,
    bx: number,
    bz: number,
    halfW: number,
    halfD: number,
    rotY: number | undefined,
    out: THREE.Vector2
  ): void => {
    let lx = cx - bx;
    let lz = cz - bz;
    let cosR = 1;
    let sinR = 0;
    if (rotY) {
      cosR = Math.cos(-rotY);
      sinR = Math.sin(-rotY);
      const rx = lx * cosR - lz * sinR;
      const rz = lx * sinR + lz * cosR;
      lx = rx;
      lz = rz;
    }
    const clampedX = Math.max(-halfW, Math.min(halfW, lx));
    const clampedZ = Math.max(-halfD, Math.min(halfD, lz));
    let dx = lx - clampedX;
    let dz = lz - clampedZ;
    const distSq = dx * dx + dz * dz;
    if (distSq >= radius * radius) {
      out.set(cx, cz);
      return;
    }
    if (distSq > 1e-8) {
      const dist = Math.sqrt(distSq);
      const push = radius - dist;
      dx = (dx / dist) * push;
      dz = (dz / dist) * push;
    } else {
      // Center is inside AABB — push out along shallowest penetration axis
      const penX = halfW - Math.abs(lx);
      const penZ = halfD - Math.abs(lz);
      if (penX < penZ) {
        dx = (lx >= 0 ? 1 : -1) * (penX + radius);
        dz = 0;
      } else {
        dx = 0;
        dz = (lz >= 0 ? 1 : -1) * (penZ + radius);
      }
    }
    if (rotY) {
      const wx = dx * cosR + dz * sinR;
      const wz = -dx * sinR + dz * cosR;
      out.set(cx + wx, cz + wz);
    } else {
      out.set(cx + dx, cz + dz);
    }
  };

  const resolveCircleMove = (
    x: number,
    z: number,
    radius: number,
    out: THREE.Vector2,
    extraObstacles?: readonly { x: number; z: number; halfW: number; halfD: number }[]
  ): void => {
    const b = def.bounds;
    let px = Math.max(b.minX + radius, Math.min(b.maxX - radius, x));
    let pz = Math.max(b.minZ + radius, Math.min(b.maxZ - radius, z));
    out.set(px, pz);

    // 2 relaxation passes for smooth corner sliding along cliffs, props, water, and perimeter
    for (let iter = 0; iter < 2; iter++) {
      // Cliffs (use exact outer rock/bunker plinth bounds)
      for (let i = 0; i < cliffZones.length; i++) {
        const cz = cliffZones[i];
        const pad = cz.shape === 'rock' || cz.shape === 'mesa' ? 0.45 : 0.16;
        pushOutBox(px, pz, radius, cz.x, cz.z, cz.width * 0.5 + pad, cz.depth * 0.5 + pad, cz.rotationY, out);
        px = out.x;
        pz = out.y;
      }
      // Optional non-walkable structure obstacles (buildings, static bases)
      if (extraObstacles) {
        for (let i = 0; i < extraObstacles.length; i++) {
          const ob = extraObstacles[i];
          pushOutBox(px, pz, radius, ob.x, ob.z, ob.halfW, ob.halfD, 0, out);
          px = out.x;
          pz = out.y;
        }
      }
      // Water channel sliding (keep road bridges walkable)
      if (def.hasWater && def.riverHalfWidth && def.riverPoints && def.riverPoints.length >= 2) {
        const onBridge = getDistanceToRoad(px, pz) < def.roadHalfWidth + 0.35;
        if (!onBridge) {
          const pts = def.riverPoints;
          const keepDist = def.riverHalfWidth + radius * 0.55;
          let bestD = Infinity;
          let bestCx = px;
          let bestCz = pz;
          for (let i = 0; i < pts.length - 1; i++) {
            const a = pts[i];
            const bb = pts[i + 1];
            const vx = bb.x - a.x;
            const vz = bb.z - a.z;
            const lenSq = vx * vx + vz * vz;
            const t = lenSq > 1e-6 ? Math.max(0, Math.min(1, ((px - a.x) * vx + (pz - a.z) * vz) / lenSq)) : 0;
            const sx = a.x + t * vx;
            const sz = a.z + t * vz;
            const d = Math.hypot(px - sx, pz - sz);
            if (d < bestD) {
              bestD = d;
              bestCx = sx;
              bestCz = sz;
            }
          }
          if (bestD < keepDist) {
            if (bestD > 1e-4) {
              const nx = (px - bestCx) / bestD;
              const nz = (pz - bestCz) / bestD;
              px = bestCx + nx * keepDist;
              pz = bestCz + nz * keepDist;
            } else {
              pz += keepDist;
            }
          }
        }
      }
      // Re-clamp to playable perimeter barriers
      px = Math.max(b.minX + radius, Math.min(b.maxX - radius, px));
      pz = Math.max(b.minZ + radius, Math.min(b.maxZ - radius, pz));
    }
    out.set(px, pz);
  };

  const setCliffHighlightsVisible = (visible: boolean) => {
    for (const m of cliffHighlightMeshes) {
      m.visible = visible;
    }
  };

  const landmarkRes = isWorldLandmark ? buildWorldLandmarkScenery(def, group, textures) : {};
  const decorateAmbient = decorateMap({
    def,
    group,
    roadDistance: getDistanceToRoad,
    riverDistance: getDistanceToRiver,
  });
  const animateAmbient = (dt: number) => {
    decorateAmbient(dt);
    landmarkRes.animate?.(dt);
  };

  const getWaterStationPoint = (nearX: number, nearZ: number, footprint = 2.2, avoid: Vec2[] = [], avoidRadius = 8): Vec2 | null => {
    if (!def.hasWater || !def.riverPoints || def.riverPoints.length < 2 || !def.riverHalfWidth) {
      return null;
    }
    let best: Vec2 | null = null;
    let bestDistSq = Infinity;
    const pts = def.riverPoints;
    const offsets = [0, -def.riverHalfWidth * 0.28, def.riverHalfWidth * 0.28];
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i];
      const b = pts[i + 1];
      const segLen = Math.hypot(b.x - a.x, b.z - a.z);
      const steps = Math.max(4, Math.ceil(segLen / 1.8));
      const nx = segLen > 1e-4 ? -(b.z - a.z) / segLen : 0;
      const nz = segLen > 1e-4 ? (b.x - a.x) / segLen : 1;
      for (let s = 0; s <= steps; s++) {
        const t = s / steps;
        const bx = a.x + (b.x - a.x) * t;
        const bz = a.z + (b.z - a.z) * t;
        for (const off of offsets) {
          const cx = bx + nx * off;
          const cz = bz + nz * off;
          if (!isWaterPlaceable(cx, cz, footprint)) continue;
          if (avoid.some((p) => Math.hypot(p.x - cx, p.z - cz) < avoidRadius)) continue;
          const dSq = (cx - nearX) * (cx - nearX) + (cz - nearZ) * (cz - nearZ);
          if (dSq < bestDistSq) {
            bestDistSq = dSq;
            best = { x: cx, z: cz };
          }
        }
      }
    }
    return best;
  };

  const getWaterPatrolPoints = (station: Vec2, footprint = 2.2): [Vec2, Vec2] => {
    if (!def.hasWater || !def.riverPoints || def.riverPoints.length < 2) {
      return [{ x: station.x, z: station.z }, { x: station.x, z: station.z }];
    }
    // Find local river tangent nearest station
    let bestSeg = 0;
    let bestSegD = Infinity;
    const pts = def.riverPoints;
    for (let i = 0; i < pts.length - 1; i++) {
      const d = distPointToSegment(station.x, station.z, pts[i].x, pts[i].z, pts[i + 1].x, pts[i + 1].z);
      if (d < bestSegD) {
        bestSegD = d;
        bestSeg = i;
      }
    }
    const a = pts[bestSeg];
    const b = pts[bestSeg + 1];
    const segLen = Math.hypot(b.x - a.x, b.z - a.z) || 1;
    const tx = (b.x - a.x) / segLen;
    const tz = (b.z - a.z) / segLen;
    let pA: Vec2 = { x: station.x, z: station.z };
    let pB: Vec2 = { x: station.x, z: station.z };
    for (let step = 1; step <= 6; step++) {
      const dist = step * 1.1;
      const candA = { x: station.x - tx * dist, z: station.z - tz * dist };
      if (isWaterPlaceable(candA.x, candA.z, footprint)) pA = candA;
      else break;
    }
    for (let step = 1; step <= 6; step++) {
      const dist = step * 1.1;
      const candB = { x: station.x + tx * dist, z: station.z + tz * dist };
      if (isWaterPlaceable(candB.x, candB.z, footprint)) pB = candB;
      else break;
    }
    return [pA, pB];
  };

  return {
    animateAmbient,
    definition: def,
    group,
    pathPoints: def.waypoints,
    cumulativeLengths: lengths,
    totalLength: total,
    secondaryTotalLength: lane2?.total,
    tertiaryTotalLength: lane3?.total,
    quaternaryTotalLength: lane4?.total,
    waterMeshes,
    radarDishes,
    cliffZones,
    cliffTopMeshes,
    cliffHighlightMeshes,
    missingCave,
    detourShip,
    convoyRig: landmarkRes.convoyRig,
    baseHpAnchor: new THREE.Vector3(last.x + (def.id === 'the_detour' ? 3.4 : 1.8), def.id === 'the_detour' ? 7.4 : 6.2, last.z),
    getPointAtDistance,
    getPointAtDistanceLane,
    getDistanceToRoad,
    getDistanceToRiver,
    isLandPlaceable,
    isWaterPlaceable,
    isCliffPlaceable,
    getCliffTopY,
    resolveCircleMove,
    getWaterStationPoint,
    getWaterPatrolPoints,
    setCliffHighlightsVisible,
    dispose: () => {
      group.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh || (obj as THREE.Points).isPoints) {
          const m = obj as THREE.Mesh;
          m.geometry?.dispose();
          if (Array.isArray(m.material)) m.material.forEach((mat) => mat.dispose());
          else m.material?.dispose();
        }
      });
    },
  };
}
