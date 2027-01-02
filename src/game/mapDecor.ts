import * as THREE from 'three';
import type { MapDefinition, MapId } from './types';

/**
 * Cosmetic scenery layered over a built map. Nothing here affects placement or pathing.
 *  - Inside the playable bounds: only flat or ankle-high clutter, so towers and enemies stay readable.
 *  - Outside the bounds: taller props, skipping anything the map already occupies.
 * Every prop type is a single InstancedMesh.
 */

interface DecorContext {
  def: MapDefinition;
  group: THREE.Group;
  roadDistance: (x: number, z: number) => number;
  riverDistance: (x: number, z: number) => number;
}

type Kind =
  | 'tuft' | 'pebble' | 'bush' | 'deadTree' | 'tent' | 'barrel' | 'crate' | 'sandbag'
  | 'wreck' | 'junk' | 'rock' | 'reed' | 'post' | 'ember' | 'crack' | 'flower';

interface Theme {
  patches: { color: number; count: number; opacity: number; size: [number, number] }[];
  /** Low clutter scattered everywhere, including the playfield. */
  ground: { kind: Kind; color: number; count: number }[];
  /** Taller props, outside the playfield only. */
  props: { kind: Kind; color: number; count: number }[];
  particles: { color: number; count: number; size: number; rise: number; drift: number };
}

const DESERT: Theme = {
  patches: [
    { color: 0x8a5526, count: 70, opacity: 0.34, size: [1.2, 4] },
    { color: 0xd9a55f, count: 45, opacity: 0.45, size: [1.5, 5] },
  ],
  ground: [
    { kind: 'tuft', color: 0x8d8a3e, count: 260 },
    { kind: 'pebble', color: 0x9a6b45, count: 320 },
    { kind: 'crack', color: 0x8a5c33, count: 130 },
  ],
  props: [
    { kind: 'deadTree', color: 0x6b4a2e, count: 22 },
    { kind: 'tent', color: 0x8c7a52, count: 8 },
    { kind: 'barrel', color: 0x8f3a28, count: 26 },
    { kind: 'wreck', color: 0x6e5a44, count: 7 },
    { kind: 'rock', color: 0xa4623c, count: 40 },
    { kind: 'sandbag', color: 0xb79b72, count: 45 },
  ],
  particles: { color: 0xf3d7a2, count: 260, size: 0.16, rise: 0.15, drift: 1.6 },
};

const THEMES: Record<MapId, Theme> = {
  river_crossing: {
    patches: [
      { color: 0x2f5a2a, count: 80, opacity: 0.32, size: [1.2, 4.5] },
      { color: 0x7a5c36, count: 30, opacity: 0.3, size: [0.8, 2.6] },
    ],
    ground: [
      { kind: 'tuft', color: 0x3f7a2f, count: 800 },
      { kind: 'pebble', color: 0x8a8f86, count: 140 },
      { kind: 'reed', color: 0x6f7f2c, count: 160 },
      { kind: 'flower', color: 0xf4e04d, count: 110 },
      { kind: 'flower', color: 0xf2f2f2, count: 90 },
    ],
    props: [
      { kind: 'bush', color: 0x35672c, count: 90 },
      { kind: 'deadTree', color: 0x5c4028, count: 9 },
      { kind: 'tent', color: 0x56663a, count: 4 },
      { kind: 'sandbag', color: 0x9d8a62, count: 30 },
      { kind: 'crate', color: 0x6f5534, count: 16 },
      { kind: 'wreck', color: 0x4b5c41, count: 3 },
    ],
    particles: { color: 0xeaffc8, count: 140, size: 0.14, rise: 0.25, drift: 0.5 },
  },
  desert_outpost: DESERT,
  desert_insurgent_base: DESERT,
  military_base: {
    patches: [
      { color: 0x1d2226, count: 55, opacity: 0.22, size: [0.5, 2.2] },
      { color: 0x4f5b3d, count: 35, opacity: 0.3, size: [1, 3.5] },
    ],
    ground: [
      { kind: 'tuft', color: 0x566b35, count: 220 },
      { kind: 'pebble', color: 0x3f464b, count: 220 },
      { kind: 'crack', color: 0x2b3035, count: 110 },
    ],
    props: [
      { kind: 'sandbag', color: 0x8e825f, count: 60 },
      { kind: 'barrel', color: 0x3d5a42, count: 30 },
      { kind: 'crate', color: 0x586b42, count: 30 },
      { kind: 'tent', color: 0x4b5c41, count: 7 },
      { kind: 'wreck', color: 0x4b5c41, count: 6 },
      { kind: 'post', color: 0x2c3238, count: 40 },
    ],
    particles: { color: 0xd7dde2, count: 140, size: 0.12, rise: 0.1, drift: 0.9 },
  },
  harbor: {
    patches: [
      { color: 0x14323f, count: 45, opacity: 0.38, size: [0.6, 2.6] },
      { color: 0x7a4a26, count: 30, opacity: 0.25, size: [0.5, 2] },
    ],
    ground: [
      { kind: 'pebble', color: 0x333b42, count: 180 },
      { kind: 'crack', color: 0x252c33, count: 120 },
    ],
    props: [
      { kind: 'barrel', color: 0x1f5f8b, count: 40 },
      { kind: 'crate', color: 0x8a6a3c, count: 55 },
      { kind: 'post', color: 0x2b2622, count: 45 },
      { kind: 'wreck', color: 0xd09a22, count: 4 },
      { kind: 'junk', color: 0x4a545c, count: 30 },
    ],
    particles: { color: 0xe6f6ff, count: 200, size: 0.13, rise: 0.3, drift: 1.2 },
  },
  scrapyard_yard: {
    patches: [
      { color: 0x120f0c, count: 60, opacity: 0.35, size: [0.6, 2.8] },
      { color: 0x8a4a22, count: 55, opacity: 0.28, size: [0.6, 3] },
    ],
    ground: [
      { kind: 'pebble', color: 0x6b4a35, count: 420 },
      { kind: 'tuft', color: 0x7d7440, count: 120 },
      { kind: 'crack', color: 0x2a211a, count: 120 },
    ],
    props: [
      { kind: 'junk', color: 0x7c4a2d, count: 170 },
      { kind: 'wreck', color: 0x6b3f2b, count: 16 },
      { kind: 'barrel', color: 0x86401f, count: 35 },
      { kind: 'deadTree', color: 0x3f3428, count: 8 },
      { kind: 'post', color: 0x44403c, count: 30 },
    ],
    particles: { color: 0xffb067, count: 130, size: 0.14, rise: 0.8, drift: 0.6 },
  },
  mactan_strait: {
    patches: [{ color: 0x14323f, count: 55, opacity: 0.35, size: [0.8, 3.0] }],
    ground: [{ kind: 'pebble', color: 0x4a6f78, count: 260 }, { kind: 'reed', color: 0x6f7f2c, count: 180 }],
    props: [{ kind: 'wreck', color: 0x4b5c41, count: 16 }, { kind: 'crate', color: 0x6f5534, count: 30 }],
    particles: { color: 0xe6f6ff, count: 220, size: 0.14, rise: 0.3, drift: 1.2 },
  },
  gotthard_alpine: {
    patches: [{ color: 0x7e8b91, count: 70, opacity: 0.30, size: [1.0, 4.0] }],
    ground: [{ kind: 'pebble', color: 0x88949a, count: 300 }, { kind: 'crack', color: 0x3f484d, count: 130 }],
    props: [{ kind: 'post', color: 0x4f595f, count: 60 }, { kind: 'rock', color: 0x747e83, count: 90 }],
    particles: { color: 0xe8f3f7, count: 260, size: 0.14, rise: 0.2, drift: 1.0 },
  },
  ironfall_gorge: {
    patches: [{ color: 0x2c201b, count: 80, opacity: 0.38, size: [0.8, 3.5] }],
    ground: [{ kind: 'pebble', color: 0x5a3c32, count: 360 }, { kind: 'ember', color: 0xff7a2a, count: 180 }],
    props: [{ kind: 'junk', color: 0x6b4a35, count: 120 }, { kind: 'barrel', color: 0x86401f, count: 45 }],
    particles: { color: 0xff8a3d, count: 300, size: 0.16, rise: 1.1, drift: 0.7 },
  },
  kowloon_labyrinth: {
    patches: [{ color: 0x20272d, count: 90, opacity: 0.30, size: [0.6, 2.8] }],
    ground: [{ kind: 'pebble', color: 0x596167, count: 280 }, { kind: 'crack', color: 0x2a3035, count: 140 }],
    props: [{ kind: 'crate', color: 0x6f5534, count: 120 }, { kind: 'junk', color: 0x59646b, count: 100 }],
    particles: { color: 0x77cce0, count: 180, size: 0.12, rise: 0.45, drift: 0.9 },
  },
  blacksite_cryo_dam: {
    patches: [{ color: 0x3f5d68, count: 70, opacity: 0.32, size: [0.8, 3.2] }],
    ground: [{ kind: 'pebble', color: 0x7f969d, count: 260 }, { kind: 'reed', color: 0x6f7f2c, count: 120 }],
    props: [{ kind: 'post', color: 0x4f595f, count: 55 }, { kind: 'barrel', color: 0x3d5a42, count: 32 }],
    particles: { color: 0xdffaff, count: 260, size: 0.12, rise: 0.25, drift: 1.0 },
  },
  orbital_spaceport: {
    patches: [{ color: 0x26333b, count: 80, opacity: 0.28, size: [0.6, 3.0] }],
    ground: [{ kind: 'pebble', color: 0x667179, count: 300 }, { kind: 'crack', color: 0x30373c, count: 150 }],
    props: [{ kind: 'crate', color: 0x6f5534, count: 70 }, { kind: 'post', color: 0x4f595f, count: 70 }],
    particles: { color: 0xbde8ff, count: 220, size: 0.12, rise: 0.6, drift: 1.2 },
  },
  highway_tollbooth: {
    patches: [{ color: 0x4a4f50, count: 45, opacity: 0.25, size: [0.5, 2.0] }],
    ground: [{ kind: 'pebble', color: 0x6b6f70, count: 220 }, { kind: 'crack', color: 0x252829, count: 100 }],
    props: [{ kind: 'post', color: 0x34383a, count: 50 }, { kind: 'barrel', color: 0x8f3a28, count: 24 }],
    particles: { color: 0xe6f6ff, count: 120, size: 0.12, rise: 0.2, drift: 0.8 },
  },
  subway_concourse: {
    patches: [{ color: 0x30363a, count: 50, opacity: 0.32, size: [0.5, 2.0] }],
    ground: [{ kind: 'pebble', color: 0x555e63, count: 220 }, { kind: 'crack', color: 0x252a2d, count: 130 }],
    props: [{ kind: 'post', color: 0x3f464b, count: 55 }, { kind: 'junk', color: 0x59646b, count: 70 }],
    particles: { color: 0xf3d7a2, count: 100, size: 0.10, rise: 0.18, drift: 0.6 },
  },
  rooftop_helipad: {
    patches: [{ color: 0x66727a, count: 45, opacity: 0.24, size: [0.5, 2.0] }],
    ground: [{ kind: 'pebble', color: 0x7a858b, count: 180 }, { kind: 'crack', color: 0x3a4145, count: 100 }],
    props: [{ kind: 'post', color: 0x4f595f, count: 40 }, { kind: 'crate', color: 0x6f5534, count: 35 }],
    particles: { color: 0xe6f6ff, count: 140, size: 0.12, rise: 0.35, drift: 1.0 },
  },
  reactor_core: {
    patches: [{ color: 0x3b1f1a, count: 55, opacity: 0.38, size: [0.5, 2.2] }],
    ground: [{ kind: 'pebble', color: 0x5b4036, count: 220 }, { kind: 'ember', color: 0xff7a2a, count: 140 }],
    props: [{ kind: 'barrel', color: 0x86401f, count: 35 }, { kind: 'junk', color: 0x59646b, count: 80 }],
    particles: { color: 0xff8a3d, count: 240, size: 0.14, rise: 0.9, drift: 0.7 },
  },
  san_francisco: {
    patches: [{ color: 0x4b5158, count: 30, opacity: 0.25, size: [0.8, 2.6] }],
    ground: [{ kind: 'pebble', color: 0x535a61, count: 120 }, { kind: 'crack', color: 0x2a2f34, count: 80 }],
    props: [{ kind: 'post', color: 0xb9382c, count: 28 }, { kind: 'barrel', color: 0xd97706, count: 18 }],
    particles: { color: 0xe6eff5, count: 220, size: 0.22, rise: 0.15, drift: 1.8 },
  },
  paris: {
    patches: [{ color: 0x4a6b3d, count: 60, opacity: 0.28, size: [1.0, 3.6] }],
    ground: [
      { kind: 'tuft', color: 0x4e7a3c, count: 420 },
      { kind: 'flower', color: 0xf4e04d, count: 80 },
      { kind: 'flower', color: 0xf2f2f2, count: 70 },
    ],
    props: [{ kind: 'bush', color: 0x3b6331, count: 60 }, { kind: 'post', color: 0x2c3238, count: 34 }],
    particles: { color: 0xfff6dd, count: 120, size: 0.12, rise: 0.2, drift: 0.6 },
  },
  new_york: {
    patches: [{ color: 0x2f353b, count: 55, opacity: 0.26, size: [0.6, 2.4] }],
    ground: [{ kind: 'pebble', color: 0x4c5259, count: 160 }, { kind: 'crack', color: 0x1f2428, count: 120 }],
    props: [{ kind: 'post', color: 0x262b30, count: 42 }, { kind: 'barrel', color: 0xd97706, count: 20 }],
    particles: { color: 0xdce6f0, count: 120, size: 0.11, rise: 0.25, drift: 0.9 },
  },
  stonehenge: {
    patches: [{ color: 0x3f6030, count: 70, opacity: 0.30, size: [1.4, 4.4] }],
    ground: [
      { kind: 'tuft', color: 0x487033, count: 650 },
      { kind: 'pebble', color: 0x7c7f77, count: 160 },
      { kind: 'flower', color: 0xf7f2d0, count: 70 },
    ],
    props: [{ kind: 'rock', color: 0x787a73, count: 45 }, { kind: 'bush', color: 0x3b5c2d, count: 40 }],
    particles: { color: 0xe6eff5, count: 160, size: 0.16, rise: 0.12, drift: 1.4 },
  },
  rome: {
    patches: [{ color: 0x7d6b4c, count: 55, opacity: 0.28, size: [1.2, 3.8] }],
    ground: [{ kind: 'tuft', color: 0x6b7c3c, count: 260 }, { kind: 'pebble', color: 0x8a7d68, count: 220 }],
    props: [{ kind: 'rock', color: 0xb5a689, count: 38 }, { kind: 'bush', color: 0x445e31, count: 36 }],
    particles: { color: 0xf5e3be, count: 150, size: 0.13, rise: 0.2, drift: 0.8 },
  },
  rio_de_janeiro: {
    patches: [{ color: 0x346b32, count: 60, opacity: 0.30, size: [1.2, 3.8] }],
    ground: [
      { kind: 'tuft', color: 0x3f8a3e, count: 460 },
      { kind: 'pebble', color: 0xbfb28e, count: 160 },
      { kind: 'flower', color: 0xffd166, count: 90 },
    ],
    props: [{ kind: 'bush', color: 0x2c6e2f, count: 65 }, { kind: 'crate', color: 0x8a6a3c, count: 22 }],
    particles: { color: 0xe6f9ff, count: 130, size: 0.13, rise: 0.25, drift: 1.0 },
  },
  matterhorn: {
    patches: [{ color: 0x8b9eb0, count: 65, opacity: 0.28, size: [1.2, 4.0] }],
    ground: [{ kind: 'pebble', color: 0x6e7f91, count: 220 }, { kind: 'crack', color: 0x526478, count: 100 }],
    props: [{ kind: 'rock', color: 0x5a6875, count: 55 }, { kind: 'post', color: 0x3b444d, count: 32 }],
    particles: { color: 0xf4f9ff, count: 300, size: 0.15, rise: -0.6, drift: 1.4 },
  },
  cairo: DESERT,
  the_detour: {    patches: [
      { color: 0x140a08, count: 70, opacity: 0.45, size: [0.8, 3.5] },
      { color: 0xc2471c, count: 30, opacity: 0.25, size: [0.5, 2] },
    ],
    ground: [
      { kind: 'pebble', color: 0x3a221c, count: 420 },
      { kind: 'ember', color: 0xff7a2a, count: 90 },
      { kind: 'crack', color: 0x1c0d09, count: 150 },
    ],
    props: [
      { kind: 'rock', color: 0x2c1a17, count: 90 },
      { kind: 'junk', color: 0x475569, count: 45 },
      { kind: 'deadTree', color: 0x231612, count: 14 },
    ],
    particles: { color: 0xff8a3d, count: 320, size: 0.18, rise: 1.3, drift: 0.8 },
  },
};

/** Parts that make up each prop, in prop-local space with y = 0 at ground level. */
function partsFor(kind: Kind): THREE.BufferGeometry[] {
  const box = (w: number, h: number, d: number, x = 0, y = h / 2, z = 0, rz = 0) =>
    new THREE.BoxGeometry(w, h, d).rotateZ(rz).translate(x, y, z);
  switch (kind) {
    case 'tuft':
      return [
        new THREE.ConeGeometry(0.07, 0.34, 4).translate(0, 0.17, 0),
        new THREE.ConeGeometry(0.06, 0.26, 4).rotateZ(0.45).translate(-0.12, 0.11, 0.05),
        new THREE.ConeGeometry(0.06, 0.24, 4).rotateZ(-0.45).translate(0.12, 0.1, -0.05),
      ];
    case 'pebble':
      return [new THREE.DodecahedronGeometry(0.13, 0).scale(1, 0.55, 1).translate(0, 0.04, 0)];
    case 'crack':
      return [box(1.5, 0.012, 0.07), box(0.8, 0.012, 0.06, 0.95, 0.006, 0.22).rotateY(0.25)];
    case 'flower':
      return [new THREE.OctahedronGeometry(0.1).translate(0, 0.2, 0), new THREE.OctahedronGeometry(0.08).translate(0.22, 0.14, 0.12)];
    case 'ember':
      return [new THREE.TetrahedronGeometry(0.14).translate(0, 0.06, 0)];
    case 'reed':
      return [
        new THREE.CylinderGeometry(0.025, 0.035, 0.8, 4).translate(0, 0.4, 0),
        new THREE.CylinderGeometry(0.025, 0.035, 0.6, 4).rotateZ(0.2).translate(0.14, 0.3, 0.06),
      ];
    case 'bush':
      return [
        new THREE.IcosahedronGeometry(0.75, 0).translate(0, 0.5, 0),
        new THREE.IcosahedronGeometry(0.5, 0).translate(0.7, 0.3, 0.2),
      ];
    case 'deadTree':
      return [
        new THREE.CylinderGeometry(0.1, 0.24, 2.6, 5).translate(0, 1.3, 0),
        box(0.12, 1.3, 0.12, -0.42, 2.2, 0, 0.8),
        box(0.1, 1.0, 0.1, 0.34, 2.6, 0, -0.75),
      ];
    case 'tent':
      return [new THREE.ConeGeometry(2.1, 1.7, 4).rotateY(Math.PI / 4).scale(1.3, 1, 0.9).translate(0, 0.85, 0)];
    case 'barrel':
      return [new THREE.CylinderGeometry(0.34, 0.34, 0.95, 9).translate(0, 0.48, 0)];
    case 'crate':
      return [box(1.0, 0.85, 1.0), box(0.65, 0.55, 0.65, 0.2, 1.12, 0.1)];
    case 'sandbag':
      return [box(0.95, 0.34, 0.55, -0.5), box(0.95, 0.34, 0.55, 0.5), box(0.95, 0.34, 0.55, 0, 0.5)];
    case 'wreck':
      return [
        box(3.2, 0.8, 1.6, 0, 0.62, 0, 0.07),
        box(1.3, 0.75, 1.45, -0.5, 1.36, 0, 0.14),
        new THREE.CylinderGeometry(0.42, 0.42, 1.85, 8).rotateX(Math.PI / 2).translate(-1.05, 0.34, 0),
        new THREE.CylinderGeometry(0.42, 0.42, 1.85, 8).rotateX(Math.PI / 2).translate(1.1, 0.34, 0),
        box(1.5, 0.16, 0.16, 1.4, 1.35, 0, 0.3),
      ];
    case 'junk':
      return [
        box(1.3, 0.22, 0.7, 0, 0.25, 0, 0.35),
        box(0.6, 0.6, 0.6, 0.5, 0.3, 0.4, -0.2),
        new THREE.TorusGeometry(0.4, 0.15, 5, 9).rotateX(1.2).translate(-0.5, 0.25, -0.3),
      ];
    case 'rock':
      return [new THREE.DodecahedronGeometry(0.9, 0).scale(1.2, 0.8, 1).translate(0, 0.55, 0)];
    case 'post':
      return [new THREE.CylinderGeometry(0.16, 0.2, 1.3, 6).translate(0, 0.65, 0)];
  }
}

export function decorateMap(ctx: DecorContext): (dt: number) => void {
  const { def, group, roadDistance, riverDistance } = ctx;
  const theme = THEMES[def.id];
  const { minX, maxX, minZ, maxZ } = def.bounds;
  const isDetour = def.id === 'the_detour';

  let seed = [...def.id].reduce((a, c) => a * 31 + c.charCodeAt(0), 7) % 2147483646 || 1;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  const range = (a: number, b: number) => a + rand() * (b - a);

  // Footprints of scenery the map already has, so new props don't clip into it.
  group.updateMatrixWorld(true);
  const occupied: THREE.Box3[] = [];
  const size = new THREE.Vector3();
  group.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (!mesh.isMesh || (mesh as THREE.InstancedMesh).isInstancedMesh) return;
    const b = new THREE.Box3().setFromObject(mesh);
    b.getSize(size);
    if (b.max.y > 0.3 && size.x < 30 && size.z < 30) occupied.push(b.expandByScalar(0.6));
  });

  const ends = [def.waypoints[0], def.waypoints[def.waypoints.length - 1]];
  if (def.secondaryWaypoints) ends.push(def.secondaryWaypoints[0]);

  const offLimits = (x: number, z: number, radius: number) => {
    // The Detour's road is a straight corridor, covered by the same distance test.
    if (roadDistance(x, z) < def.roadHalfWidth + radius + 0.35) return true;
    if (def.hasWater && def.riverHalfWidth && riverDistance(x, z) < def.riverHalfWidth + radius + 0.9) return true;
    for (const c of def.cliffZones ?? []) {
      if (Math.abs(x - c.x) < c.width / 2 + radius + 0.3 && Math.abs(z - c.z) < c.depth / 2 + radius + 0.3) return true;
    }
    return ends.some((p) => Math.hypot(x - p.x, z - p.z) < (isDetour ? 8 : 5) + radius);
  };
  const clipsScenery = (x: number, z: number) =>
    occupied.some((b) => x > b.min.x && x < b.max.x && z > b.min.z && z < b.max.z);

  const dummy = new THREE.Object3D();
  const tint = new THREE.Color();

  type Spot = { x: number; y: number; z: number; ry: number; sx: number; sz: number; sy: number; shade: number };

  const instance = (
    geo: THREE.BufferGeometry,
    mat: THREE.Material,
    spots: Spot[],
    shadows: boolean
  ) => {
    if (!spots.length) {
      geo.dispose();
      return;
    }
    const mesh = new THREE.InstancedMesh(geo, mat, spots.length);
    spots.forEach((s, i) => {
      dummy.position.set(s.x, s.y, s.z);
      dummy.rotation.set(0, s.ry, 0);
      dummy.scale.set(s.sx, s.sy, s.sz);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
      mesh.setColorAt(i, tint.setScalar(s.shade));
    });
    mesh.castShadow = shadows;
    mesh.receiveShadow = true;
    mesh.computeBoundingSphere();
    group.add(mesh);
  };

  // Soft ground blotches to break up the flat floor.
  theme.patches.forEach((patch, layer) => {
    const spots: Spot[] = [];
    for (let i = 0; i < patch.count * 2 && spots.length < patch.count; i++) {
      const x = range(minX - 18, maxX + 18);
      const z = range(minZ - 14, maxZ + 8);
      const s = range(patch.size[0], patch.size[1]);
      if (def.hasWater && def.riverHalfWidth && riverDistance(x, z) < def.riverHalfWidth + s + 0.5) continue;
      spots.push({ x, z, y: 0.002 + layer * 0.002 + i * 0.000004, ry: rand() * 6.28, sx: s, sy: 1, sz: s * range(0.45, 0.9), shade: range(0.85, 1.1) });
    }
    const geo = new THREE.CircleGeometry(1, 22);
    const verts = geo.attributes.position;
    for (let v = 1; v < verts.count - 1; v++) {
      const r = range(0.78, 1.15);
      verts.setXY(v, verts.getX(v) * r, verts.getY(v) * r);
    }
    verts.setXY(verts.count - 1, verts.getX(1), verts.getY(1));
    geo.rotateX(-Math.PI / 2);
    const mat = new THREE.MeshStandardMaterial({ color: patch.color, roughness: 1, transparent: true, opacity: patch.opacity, depthWrite: false });
    instance(geo, mat, spots, false);
  });

  const scatter = (kind: Kind, color: number, count: number, inside: boolean) => {
    const radius = kind === 'wreck' || kind === 'tent' ? 1.8 : kind === 'pebble' || kind === 'tuft' ? 0.1 : 0.7;
    const spots: Spot[] = [];
    for (let i = 0; i < count * 8 && spots.length < count; i++) {
      let x: number;
      let z: number;
      if (kind === 'reed' && def.riverPoints && def.riverHalfWidth) {
        const k = Math.floor(rand() * (def.riverPoints.length - 1));
        const a = def.riverPoints[k];
        const b = def.riverPoints[k + 1];
        const t = rand();
        x = a.x + (b.x - a.x) * t;
        z = a.z + (b.z - a.z) * t + (rand() < 0.5 ? -1 : 1) * (def.riverHalfWidth + range(0.1, 0.9));
        if (roadDistance(x, z) < def.roadHalfWidth + 1.2) continue;
      } else {
        x = range(minX - 17, maxX + 17);
        z = range(minZ - 13, maxZ + 7);
        if (offLimits(x, z, radius)) continue;
        const playfield = x > minX - 1.5 - radius && x < maxX + 1.5 + radius && z > minZ - 1.5 - radius && z < maxZ + 1.5 + radius;
        if (!inside && (playfield || clipsScenery(x, z))) continue;
      }
      // Keep the near (camera-side) edge low so it never hides the action.
      const low = !inside && z > maxZ ? 0.7 : 1;
      const s = range(0.75, 1.25) * low * (kind === 'tuft' ? 1.6 : kind === 'pebble' ? 1.35 : 1);
      spots.push({ x, z, y: 0, ry: rand() * 6.28, sx: s, sy: s, sz: s, shade: range(0.75, 1.15) });
    }
    const parts = partsFor(kind);
    const mat =
      kind === 'ember'
        ? new THREE.MeshBasicMaterial({ color })
        : new THREE.MeshStandardMaterial({ color, roughness: 0.88, metalness: kind === 'barrel' || kind === 'junk' || kind === 'wreck' ? 0.3 : 0.02 });
    // One mesh per part; they share placement and material.
    parts.forEach((geo) => instance(geo, mat, spots, !inside));
  };

  for (const g of theme.ground) scatter(g.kind, g.color, g.count, true);
  for (const p of theme.props) scatter(p.kind, p.color, p.count, false);

  // Drifting dust, pollen, spray or embers.
  const { color, count, size: pSize, rise, drift } = theme.particles;
  const positions = new Float32Array(count * 3);
  const phase = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    positions[i * 3] = range(minX - 8, maxX + 8);
    positions[i * 3 + 1] = range(0.3, 7);
    positions[i * 3 + 2] = range(minZ - 8, maxZ + 4);
    phase[i] = rand() * 6.28;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const points = new THREE.Points(
    geo,
    new THREE.PointsMaterial({ color, size: pSize, transparent: true, opacity: 0.55, depthWrite: false })
  );
  points.frustumCulled = false;
  group.add(points);

  let time = 0;
  return (dt: number) => {
    time += dt;
    for (let i = 0; i < count; i++) {
      const j = i * 3;
      positions[j] += (drift + Math.sin(time * 0.7 + phase[i]) * 0.4) * dt;
      positions[j + 1] += rise * dt + Math.sin(time * 1.3 + phase[i]) * 0.15 * dt;
      if (positions[j] > maxX + 8) positions[j] = minX - 8;
      if (positions[j + 1] > 7) positions[j + 1] = 0.3;
    }
    geo.attributes.position.needsUpdate = true;
  };
}
