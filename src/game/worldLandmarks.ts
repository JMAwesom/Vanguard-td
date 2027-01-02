import * as THREE from 'three';
import type { MapDefinition, Vec2 } from './types';
import type { ProceduralTextures } from './textures';

export interface GoldenGateConvoyRig {
  group: THREE.Group;
  wheels: THREE.Mesh[];
  checkpointXs: number[];
  barricades: THREE.Group[];
  sparkPoints: THREE.Points;
  sparkBasePos: Float32Array;
  sparkVel: Float32Array;
  repairRing: THREE.Mesh;
  update: (
    convoyX: number,
    checkpointIndex: number,
    totalCheckpoints: number,
    repairing: boolean,
    cleared: boolean,
    dt: number,
    time: number
  ) => void;
}

export interface WorldLandmarkResult {
  convoyRig?: GoldenGateConvoyRig;
  animate?: (dt: number) => void;
}

function makeMat(
  color: number,
  roughness = 0.72,
  metalness = 0.12,
  emissive = 0,
  emissiveIntensity = 0
): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({
    color,
    roughness,
    metalness,
    emissive,
    emissiveIntensity,
  });
}

function buildArmoredTruck(
  bodyColor: number,
  accentColor: number,
  wheelsOut: THREE.Mesh[],
  isLead = false
): THREE.Group {
  const truck = new THREE.Group();
  const hullMat = makeMat(bodyColor, 0.55, 0.35);
  const darkMat = makeMat(0x1f262c, 0.78, 0.28);
  const glassMat = makeMat(0x4ad4ec, 0.18, 0.65, 0x0e5b6e, 0.45);
  const stripeMat = makeMat(accentColor, 0.45, 0.2, accentColor, 0.2);

  // Chassis
  const chassis = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.45, 1.85), darkMat);
  chassis.position.set(0, 0.55, 0);
  chassis.castShadow = true;
  truck.add(chassis);

  // Cab (facing +X)
  const cab = new THREE.Mesh(new THREE.BoxGeometry(1.45, 1.15, 1.72), hullMat);
  cab.position.set(1.15, 1.28, 0);
  cab.castShadow = true;
  truck.add(cab);

  const windshield = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.52, 1.48), glassMat);
  windshield.position.set(1.88, 1.42, 0);
  truck.add(windshield);

  // Armored cargo/troop bay
  const bay = new THREE.Mesh(new THREE.BoxGeometry(2.35, 1.38, 1.88), hullMat);
  bay.position.set(-0.72, 1.42, 0);
  bay.castShadow = true;
  truck.add(bay);

  const stripe = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.2, 1.94), stripeMat);
  stripe.position.set(-0.72, 1.25, 0);
  truck.add(stripe);

  // Roof beacon / turret hatch
  const hatch = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.44, 0.26, 8), darkMat);
  hatch.position.set(isLead ? 0.95 : -0.5, 2.2, 0);
  truck.add(hatch);

  const beaconMat = makeMat(isLead ? 0x38bdf8 : 0xf59e0b, 0.25, 0.1, isLead ? 0x38bdf8 : 0xf59e0b, 1.4);
  const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 8), beaconMat);
  beacon.position.set(isLead ? 0.95 : -0.5, 2.42, 0);
  truck.add(beacon);

  // Headlights (+X front)
  const lightMat = new THREE.MeshBasicMaterial({ color: 0xfff3c4 });
  for (const lz of [-0.58, 0.58]) {
    const hl = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.18, 0.26), lightMat);
    hl.position.set(1.91, 0.92, lz);
    truck.add(hl);
  }

  // Wheels
  const wheelGeo = new THREE.CylinderGeometry(0.42, 0.42, 0.34, 12);
  wheelGeo.rotateX(Math.PI / 2);
  const wheelPositions = [
    [-1.25, -0.95],
    [-1.25, 0.95],
    [0.05, -0.95],
    [0.05, 0.95],
    [1.35, -0.95],
    [1.35, 0.95],
  ];
  for (const [wx, wz] of wheelPositions) {
    const w = new THREE.Mesh(wheelGeo, darkMat);
    w.position.set(wx, 0.42, wz);
    w.castShadow = true;
    truck.add(w);
    wheelsOut.push(w);
  }

  return truck;
}

function buildSanFranciscoGoldenGate(
  def: MapDefinition,
  group: THREE.Group,
  textures: ProceduralTextures
): WorldLandmarkResult {
  const redSteel = makeMat(0xc0392b, 0.52, 0.42);
  const redSteelDark = makeMat(0x8e241b, 0.6, 0.48);
  const deckConcrete = makeMat(0x525860, 0.9, 0.06);
  const asphalt = new THREE.MeshStandardMaterial({
    map: textures.asphalt,
    color: 0x3b4048,
    roughness: 0.88,
    metalness: 0.05,
  });
  const sidewalkMat = makeMat(0x7c828a, 0.85, 0.08);
  const cableMat = makeMat(0xb8382a, 0.46, 0.58);
  const yellowStripe = makeMat(0xf4b429, 0.65, 0.05);
  const whiteStripe = makeMat(0xeef2f5, 0.65, 0.05);
  const waterY = def.waterSurfaceY ?? -4.2;

  // Main upper bridge deck slab (top sits right at y = -0.01 so towers/units sit grounded at y = 0)
  const deckSlab = new THREE.Mesh(new THREE.BoxGeometry(86, 1.35, 25.4), deckConcrete);
  deckSlab.position.set(0, -0.685, 0);
  deckSlab.receiveShadow = true;
  group.add(deckSlab);

  // Red steel underside truss girder framing the upper deck
  const underGirder = new THREE.Mesh(new THREE.BoxGeometry(86, 2.2, 26.2), redSteelDark);
  underGirder.position.set(0, -2.15, 0);
  group.add(underGirder);

  // Wide roadway surface between sidewalks
  const roadway = new THREE.Mesh(new THREE.BoxGeometry(86, 0.08, 12.6), asphalt);
  roadway.position.set(0, -0.01, 0);
  roadway.receiveShadow = true;
  group.add(roadway);

  // North & south wide tower-placeable sidewalks
  for (const side of [-1, 1]) {
    const sidewalk = new THREE.Mesh(new THREE.BoxGeometry(86, 0.22, 6.2), sidewalkMat);
    sidewalk.position.set(0, -0.09, side * 9.5);
    sidewalk.receiveShadow = true;
    group.add(sidewalk);

    // Outer red steel parapet railing
    const rail = new THREE.Mesh(new THREE.BoxGeometry(86, 1.2, 0.48), redSteel);
    rail.position.set(0, 0.62, side * 12.55);
    rail.castShadow = true;
    group.add(rail);

    // Top handrail beam
    const topRail = new THREE.Mesh(new THREE.BoxGeometry(86, 0.22, 0.62), redSteelDark);
    topRail.position.set(0, 1.28, side * 12.55);
    group.add(topRail);

    // Yellow inner road curb
    const curb = new THREE.Mesh(new THREE.BoxGeometry(86, 0.2, 0.34), yellowStripe);
    curb.position.set(0, 0.1, side * 6.35);
    group.add(curb);
  }

  // Center median barrier line (convoy lane runs at z = 0)
  for (const mz of [-1.25, 1.25]) {
    const line = new THREE.Mesh(new THREE.BoxGeometry(84, 0.03, 0.18), whiteStripe);
    line.position.set(0, 0.045, mz);
    group.add(line);
  }

  // Massive Twin Art-Deco Suspension Towers at x = -22 and x = +22
  const towerXs = [-22, 22];
  for (const tx of towerXs) {
    const tower = new THREE.Group();
    tower.position.set(tx, 0, 0);

    for (const side of [-1, 1]) {
      const z = side * 13.1;
      // Stepped Art-Deco pier leg descending into bay water below
      const lowerPier = new THREE.Mesh(new THREE.BoxGeometry(3.4, 22, 2.8), redSteel);
      lowerPier.position.set(0, 5.8, z);
      lowerPier.castShadow = true;
      tower.add(lowerPier);

      const midPier = new THREE.Mesh(new THREE.BoxGeometry(2.6, 14, 2.3), redSteel);
      midPier.position.set(0, 21.5, z);
      midPier.castShadow = true;
      tower.add(midPier);

      const upperPier = new THREE.Mesh(new THREE.BoxGeometry(1.9, 10, 1.8), redSteel);
      upperPier.position.set(0, 31.5, z);
      upperPier.castShadow = true;
      tower.add(upperPier);

      // Decorative stepped ribs
      for (const ry of [12, 22, 30]) {
        const rib = new THREE.Mesh(new THREE.BoxGeometry(3.1, 0.7, 3.0), redSteelDark);
        rib.position.set(0, ry, z);
        tower.add(rib);
      }

      // Concrete bay caisson footing
      const caisson = new THREE.Mesh(new THREE.BoxGeometry(5.6, 5.0, 4.6), deckConcrete);
      caisson.position.set(0, waterY - 0.5, z);
      tower.add(caisson);
    }

    // Horizontal cross-portal struts uniting the Art-Deco twin legs high overhead
    for (const sy of [13.5, 22.5, 31.5, 35.8]) {
      const strut = new THREE.Mesh(new THREE.BoxGeometry(2.1, 2.1, 26.2), redSteel);
      strut.position.set(0, sy, 0);
      strut.castShadow = true;
      tower.add(strut);
    }

    group.add(tower);
  }

  // Parabolic Main Suspension Cables + Instanced Vertical Suspender Ropes
  const cableY = (x: number): number => {
    const absX = Math.abs(x);
    if (absX <= 22) {
      // Main span sag from y=36 at towers to y=11 at center
      const t = absX / 22;
      return 11.2 + (36.0 - 11.2) * (t * t);
    }
    // Side span drop toward anchorages
    const t = Math.min(1, (absX - 22) / 22);
    return 36.0 - (36.0 - 6.5) * t;
  };

  const ropeMatrices: THREE.Matrix4[] = [];
  const dummy = new THREE.Object3D();

  for (const side of [-1, 1]) {
    const z = side * 13.1;
    const pts: THREE.Vector3[] = [];
    for (let x = -44; x <= 44; x += 2) {
      pts.push(new THREE.Vector3(x, cableY(x), z));
    }
    const curve = new THREE.CatmullRomCurve3(pts);
    const cableGeo = new THREE.TubeGeometry(curve, 38, 0.42, 8, false);
    const cableMesh = new THREE.Mesh(cableGeo, cableMat);
    group.add(cableMesh);

    // Collect vertical suspender ropes spaced every 3.5m
    for (let x = -40; x <= 40; x += 3.5) {
      if (Math.abs(Math.abs(x) - 22) < 1.8) continue;
      const topY = cableY(x);
      const botY = -0.5;
      const h = Math.max(0.5, topY - botY);
      dummy.position.set(x, botY + h * 0.5, z);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(1, h, 1);
      dummy.updateMatrix();
      ropeMatrices.push(dummy.matrix.clone());
    }
  }

  const ropeGeo = new THREE.CylinderGeometry(0.08, 0.08, 1, 5);
  const ropeInst = new THREE.InstancedMesh(ropeGeo, cableMat, ropeMatrices.length);
  ropeMatrices.forEach((m, i) => ropeInst.setMatrixAt(i, m));
  ropeInst.instanceMatrix.needsUpdate = true;
  group.add(ropeInst);

  // Broad San Francisco Bay water sheet far below the bridge deck
  const bayMat = new THREE.MeshStandardMaterial({
    map: textures.water,
    color: 0x165578,
    emissive: 0x072638,
    emissiveIntensity: 0.25,
    roughness: 0.24,
    metalness: 0.25,
  });
  const bay = new THREE.Mesh(new THREE.PlaneGeometry(240, 240), bayMat);
  bay.rotation.x = -Math.PI / 2;
  bay.position.set(0, waterY - 0.15, 0);
  group.add(bay);

  // Low rolling San Francisco bay fog banks drifting below deck level
  const fogMat = new THREE.MeshBasicMaterial({
    color: 0xe6edf2,
    transparent: true,
    opacity: 0.34,
    depthWrite: false,
  });
  const fogBanks: THREE.Mesh[] = [];
  for (let i = 0; i < 6; i++) {
    const bank = new THREE.Mesh(new THREE.PlaneGeometry(60, 26), fogMat);
    bank.rotation.x = -Math.PI / 2;
    bank.position.set(-40 + i * 18, waterY + 1.8 + (i % 2) * 0.8, (i % 2 === 0 ? -1 : 1) * 28);
    bank.userData.baseX = bank.position.x;
    bank.userData.phase = i * 1.1;
    group.add(bank);
    fogBanks.push(bank);
  }

  // Alcatraz island silhouette + Lighthouse north of the bridge
  const rockMat = makeMat(0x5d645d, 0.94, 0.02);
  const alcatraz = new THREE.Mesh(new THREE.ConeGeometry(12, 6.2, 7), rockMat);
  alcatraz.scale.set(1.6, 1, 0.9);
  alcatraz.position.set(-14, waterY + 1.6, -46);
  group.add(alcatraz);
  const cellhouse = new THREE.Mesh(new THREE.BoxGeometry(10, 2.2, 3.6), makeMat(0xd1cfc4, 0.85));
  cellhouse.position.set(-14, waterY + 4.4, -46);
  group.add(cellhouse);
  const lighthouse = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.68, 5.2, 8), makeMat(0xf4f4f0, 0.7));
  lighthouse.position.set(-9.5, waterY + 6.4, -45.5);
  group.add(lighthouse);

  // Distant SF Skyline silhouettes (InstancedMesh)
  const sfMat = makeMat(0x6b7c8c, 0.75, 0.25);
  const sfGeo = new THREE.BoxGeometry(1, 1, 1);
  const sfBuildings = new THREE.InstancedMesh(sfGeo, sfMat, 26);
  for (let i = 0; i < 26; i++) {
    const h = 10 + ((i * 37) % 24);
    const w = 3.5 + (i % 3) * 1.6;
    dummy.position.set(52 + (i % 4) * 5.2, waterY + h * 0.5, -48 + i * 3.8);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(w, h, w);
    dummy.updateMatrix();
    sfBuildings.setMatrixAt(i, dummy.matrix);
  }
  sfBuildings.instanceMatrix.needsUpdate = true;
  group.add(sfBuildings);

  // Armored Vanguard Convoy Rig (3 trucks driving eastbound along z = 0)
  const wheels: THREE.Mesh[] = [];
  const convoyGroup = new THREE.Group();
  const leadTruck = buildArmoredTruck(0x3f5b43, 0x38bdf8, wheels, true);
  leadTruck.position.set(4.5, 0, 0);
  const midTruck = buildArmoredTruck(0x4b5c49, 0xf59e0b, wheels, false);
  midTruck.position.set(0, 0, 0);
  const rearTruck = buildArmoredTruck(0x3d4c40, 0xf59e0b, wheels, false);
  rearTruck.position.set(-4.5, 0, 0);
  convoyGroup.add(leadTruck, midTruck, rearTruck);
  convoyGroup.position.set(-26, 0, 0);
  group.add(convoyGroup);

  // Pulsing repair beacon ring beneath convoy during hold & repair phase
  const repairRingMat = new THREE.MeshBasicMaterial({
    color: 0xfbbf24,
    transparent: true,
    opacity: 0.55,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const repairRing = new THREE.Mesh(new THREE.RingGeometry(4.2, 4.9, 32), repairRingMat);
  repairRing.rotation.x = -Math.PI / 2;
  repairRing.position.set(-26, 0.09, 0);
  repairRing.visible = false;
  group.add(repairRing);

  // Up to 5 checkpoint barricade gates across the deck
  const checkpointXs = [-18, -9, 0, 9, 18];
  const barricades: THREE.Group[] = [];
  const barrMat = makeMat(0x2a2f36, 0.6, 0.5);
  const hazardMat = makeMat(0xf59e0b, 0.5, 0.1, 0xf59e0b, 0.25);
  for (const cx of checkpointXs) {
    const b = new THREE.Group();
    b.position.set(cx + 2.4, 0, 0);
    const bar = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.95, 11.4), barrMat);
    bar.position.set(0, 0.48, 0);
    b.add(bar);
    const strip = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.22, 11.5), hazardMat);
    strip.position.set(0, 0.72, 0);
    b.add(strip);
    for (const sz of [-5.8, 5.8]) {
      const pylon = new THREE.Mesh(new THREE.BoxGeometry(0.85, 2.2, 0.85), hazardMat);
      pylon.position.set(0, 1.1, sz);
      b.add(pylon);
    }
    group.add(b);
    barricades.push(b);
  }

  // Welding spark particles for Hold & Repair phase
  const sparkCount = 48;
  const sparkPos = new Float32Array(sparkCount * 3);
  const sparkBasePos = new Float32Array(sparkCount * 3);
  const sparkVel = new Float32Array(sparkCount * 3);
  for (let i = 0; i < sparkCount; i++) {
    const ox = (Math.random() - 0.5) * 6.5;
    const oy = 0.6 + Math.random() * 1.4;
    const oz = (Math.random() - 0.5) * 2.2;
    sparkBasePos[i * 3] = ox;
    sparkBasePos[i * 3 + 1] = oy;
    sparkBasePos[i * 3 + 2] = oz;
    sparkPos[i * 3] = ox;
    sparkPos[i * 3 + 1] = oy;
    sparkPos[i * 3 + 2] = oz;
    sparkVel[i * 3] = (Math.random() - 0.5) * 3.8;
    sparkVel[i * 3 + 1] = 2.0 + Math.random() * 4.0;
    sparkVel[i * 3 + 2] = (Math.random() - 0.5) * 3.8;
  }
  const sparkGeo = new THREE.BufferGeometry();
  sparkGeo.setAttribute('position', new THREE.BufferAttribute(sparkPos, 3));
  const sparkMat = new THREE.PointsMaterial({
    color: 0xffd166,
    size: 0.42,
    transparent: true,
    opacity: 0.95,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const sparkPoints = new THREE.Points(sparkGeo, sparkMat);
  sparkPoints.visible = false;
  group.add(sparkPoints);

  let prevX = -26;
  const convoyRig: GoldenGateConvoyRig = {
    group: convoyGroup,
    wheels,
    checkpointXs,
    barricades,
    sparkPoints,
    sparkBasePos,
    sparkVel,
    repairRing,
    update(convoyX, checkpointIndex, totalCheckpoints, repairing, cleared, dt, time) {
      const dx = convoyX - prevX;
      prevX = convoyX;
      convoyGroup.position.x = convoyX;

      if (Math.abs(dx) > 0.0001) {
        const spin = dx / 0.42;
        for (const w of wheels) {
          w.rotation.z -= spin;
        }
      }

      // Subtle engine idle bounce
      convoyGroup.position.y = repairing
        ? Math.sin(time * 28) * 0.015
        : Math.abs(Math.sin(time * 12)) * 0.025;

      // Update barricades based on active total checkpoints & cleared status
      for (let i = 0; i < barricades.length; i++) {
        const b = barricades[i];
        const activeBar = i < totalCheckpoints;
        b.visible = activeBar;
        if (!activeBar) continue;
        const lowered = cleared || i < checkpointIndex;
        const targetY = lowered ? -1.4 : 0;
        b.position.y += (targetY - b.position.y) * Math.min(1, dt * 4.5);
      }

      // Repair beacon & welding sparks
      repairRing.visible = repairing;
      sparkPoints.visible = repairing;
      if (repairing) {
        repairRing.position.x = convoyX;
        const pulse = 1 + Math.sin(time * 7) * 0.08;
        repairRing.scale.set(pulse, pulse, 1);
        repairRingMat.opacity = 0.4 + Math.sin(time * 9) * 0.2;

        const attr = sparkGeo.getAttribute('position') as THREE.BufferAttribute;
        const arr = attr.array as Float32Array;
        for (let i = 0; i < sparkCount; i++) {
          const phase = ((time * 2.6 + i * 0.19) % 1.0);
          arr[i * 3] = convoyX + sparkBasePos[i * 3] + sparkVel[i * 3] * phase * 0.65;
          arr[i * 3 + 1] = sparkBasePos[i * 3 + 1] + sparkVel[i * 3 + 1] * phase - 4.2 * phase * phase * 0.35;
          arr[i * 3 + 2] = sparkBasePos[i * 3 + 2] + sparkVel[i * 3 + 2] * phase * 0.65;
        }
        attr.needsUpdate = true;
      }
    },
  };

  let clock = 0;
  const animate = (dt: number) => {
    clock += dt;
    for (const bank of fogBanks) {
      bank.position.x = (bank.userData.baseX as number) + Math.sin(clock * 0.16 + (bank.userData.phase as number)) * 5.5;
    }
  };

  return { convoyRig, animate };
}

function buildParisLandmarks(group: THREE.Group): WorldLandmarkResult {
  // Towering Eiffel Tower at eastern plaza
  const steelMat = makeMat(0x6b5c4d, 0.56, 0.55);
  const darkSteel = makeMat(0x4a3f34, 0.62, 0.6);
  const eiffel = new THREE.Group();
  eiffel.position.set(34, 0, -2);

  // 4 sweeping flared legs
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(1.5, 16, 1.5), steelMat);
      leg.position.set(sx * 3.4, 7.6, sz * 3.4);
      leg.rotation.z = sx * 0.24;
      leg.rotation.x = -sz * 0.24;
      leg.castShadow = true;
      eiffel.add(leg);
    }
  }
  const deck1 = new THREE.Mesh(new THREE.BoxGeometry(8.2, 0.9, 8.2), darkSteel);
  deck1.position.y = 14.5;
  eiffel.add(deck1);

  const midTower = new THREE.Mesh(new THREE.CylinderGeometry(2.0, 3.8, 12, 4), steelMat);
  midTower.rotation.y = Math.PI / 4;
  midTower.position.y = 20.5;
  midTower.castShadow = true;
  eiffel.add(midTower);

  const deck2 = new THREE.Mesh(new THREE.BoxGeometry(5.0, 0.8, 5.0), darkSteel);
  deck2.position.y = 26.5;
  eiffel.add(deck2);

  const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 2.0, 18, 4), steelMat);
  spire.rotation.y = Math.PI / 4;
  spire.position.y = 35.8;
  spire.castShadow = true;
  eiffel.add(spire);

  const antenna = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.16, 5.2, 6), makeMat(0x9ca3af, 0.4, 0.8));
  antenna.position.y = 47.2;
  eiffel.add(antenna);

  group.add(eiffel);

  // Metro station stairs framing the spawn (-30, -14)
  const metroMat = makeMat(0x2d6a4f, 0.55, 0.35);
  const metro = new THREE.Group();
  metro.position.set(-33, 0, -14);
  const metroSign = new THREE.Mesh(new THREE.BoxGeometry(0.4, 2.6, 4.8), metroMat);
  metroSign.position.set(0, 1.3, 0);
  metro.add(metroSign);
  const awning = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.25, 5.4), makeMat(0x3a7d5c, 0.5, 0.3));
  awning.position.set(1.1, 2.6, 0);
  metro.add(awning);
  group.add(metro);

  // Instanced Haussmann limestone city blocks surrounding the boulevard
  const haussmannMat = makeMat(0xe6dcc6, 0.82, 0.04);
  const roofMat = makeMat(0x4b5563, 0.72, 0.22);
  const spots: [number, number, number, number, number][] = [
    [-28, -26, 12, 8.5, 7],
    [-12, -26, 14, 9.2, 7.5],
    [6, -26, 14, 8.8, 7],
    [22, -26, 12, 8.2, 7.5],
    [-24, 26, 14, 8.6, 7],
    [-6, 26, 12, 9.4, 7],
    [12, 26, 14, 8.4, 7.5],
    [28, 24, 10, 7.8, 7],
  ];
  const blockGeo = new THREE.BoxGeometry(1, 1, 1);
  const bInst = new THREE.InstancedMesh(blockGeo, haussmannMat, spots.length);
  const rInst = new THREE.InstancedMesh(blockGeo, roofMat, spots.length);
  const dummy = new THREE.Object3D();
  spots.forEach(([x, z, w, h, d], i) => {
    dummy.position.set(x, h * 0.5, z);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(w, h, d);
    dummy.updateMatrix();
    bInst.setMatrixAt(i, dummy.matrix);

    dummy.position.set(x, h + 0.8, z);
    dummy.scale.set(w + 0.3, 1.6, d + 0.3);
    dummy.updateMatrix();
    rInst.setMatrixAt(i, dummy.matrix);
  });
  bInst.instanceMatrix.needsUpdate = true;
  rInst.instanceMatrix.needsUpdate = true;
  group.add(bInst, rInst);

  // Boulevard trees (instanced)
  const trunkInst = new THREE.InstancedMesh(
    new THREE.CylinderGeometry(0.18, 0.24, 2.2, 6),
    makeMat(0x5c4033, 0.9),
    12
  );
  const foliageInst = new THREE.InstancedMesh(
    new THREE.DodecahedronGeometry(1.4, 0),
    makeMat(0x3f7d41, 0.85),
    12
  );
  const treeCoords = [
    [-26, -18.5], [-10, -18.5], [14, -18.5], [24, -18.5],
    [-24, 18.5], [-10, 18.5], [4, 18.5], [18, 18.5],
    [29, -12], [29, 8], [-12, -6], [4, -6],
  ];
  treeCoords.forEach(([x, z], i) => {
    dummy.position.set(x, 1.1, z);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    trunkInst.setMatrixAt(i, dummy.matrix);
    dummy.position.set(x, 3.0, z);
    dummy.scale.set(1, 1.1, 1);
    dummy.updateMatrix();
    foliageInst.setMatrixAt(i, dummy.matrix);
  });
  trunkInst.instanceMatrix.needsUpdate = true;
  foliageInst.instanceMatrix.needsUpdate = true;
  group.add(trunkInst, foliageInst);

  return {};
}

function buildNewYorkLandmarks(group: THREE.Group): WorldLandmarkResult {
  const glassMat = makeMat(0x4b5c6e, 0.45, 0.45);
  const stoneMat = makeMat(0x9d9488, 0.82, 0.08);
  const accentMat = makeMat(0x374151, 0.62, 0.35);

  // Empire State Tower silhouette north of Midtown avenues
  const empire = new THREE.Group();
  empire.position.set(0, 0, -31);
  const tiers: [number, number, number][] = [
    [10, 10, 9],
    [7.4, 18, 7],
    [4.6, 26, 4.6],
    [2.4, 32, 2.4],
  ];
  let ey = 0;
  for (const [w, h, d] of tiers) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), stoneMat);
    m.position.y = ey + h * 0.5;
    m.castShadow = true;
    empire.add(m);
    ey += h * 0.55;
  }
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.5, 11, 8), makeMat(0xd1d5db, 0.35, 0.75));
  mast.position.y = ey + 11;
  empire.add(mast);
  group.add(empire);

  // Instanced Manhattan skyscrapers flanking north & south edges
  const bGeo = new THREE.BoxGeometry(1, 1, 1);
  const bCoords: [number, number, number, number, number][] = [
    [-26, -26, 7.5, 22, 7.5],
    [-16, -27, 8, 30, 8],
    [-32, -22, 7, 18, 7],
    [16, -27, 8.2, 26, 7.5],
    [26, -25, 7.5, 20, 7.5],
    [-26, 26, 8, 24, 7.5],
    [-15, 27, 7.5, 28, 7.5],
    [-4, 27, 9, 22, 7.5],
    [8, 27, 7.5, 31, 7.5],
    [20, 26, 8, 21, 7.5],
    [32, 24, 7, 17, 7],
  ];
  const bInst = new THREE.InstancedMesh(bGeo, glassMat, bCoords.length);
  const dummy = new THREE.Object3D();
  bCoords.forEach(([x, z, w, h, d], i) => {
    dummy.position.set(x, h * 0.5, z);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(w, h, d);
    dummy.updateMatrix();
    bInst.setMatrixAt(i, dummy.matrix);
  });
  bInst.instanceMatrix.needsUpdate = true;
  group.add(bInst);

  // Brooklyn Bridge twin Gothic stone arches guarding the eastern base end
  const bridge = new THREE.Group();
  bridge.position.set(32, 0, 0);
  const archWall = new THREE.Mesh(new THREE.BoxGeometry(3.2, 16, 15.5), stoneMat);
  archWall.position.set(0, 8, 0);
  archWall.castShadow = true;
  bridge.add(archWall);
  // Twin dark gothic arch openings
  for (const az of [-3.8, 3.8]) {
    const opening = new THREE.Mesh(new THREE.BoxGeometry(3.4, 8.8, 3.8), accentMat);
    opening.position.set(0, 4.4, az);
    bridge.add(opening);
  }
  group.add(bridge);

  return {};
}

function buildStonehengeLandmarks(group: THREE.Group): WorldLandmarkResult {
  const sarsenMat = makeMat(0x8a897d, 0.92, 0.04);
  const moundMat = makeMat(0x587342, 0.96, 0.02);
  const hangarMat = makeMat(0x59625d, 0.78, 0.25);

  // Central iconic megalithic stone circle
  const stonehenge = new THREE.Group();
  const radius = 5.4;
  const count = 12;
  for (let i = 0; i < count; i++) {
    const ang = (i / count) * Math.PI * 2;
    const pillar = new THREE.Mesh(new THREE.BoxGeometry(1.1, 3.6 + (i % 3) * 0.35, 0.75), sarsenMat);
    pillar.position.set(Math.cos(ang) * radius, 1.8, Math.sin(ang) * radius);
    pillar.rotation.y = -ang + Math.PI / 2;
    pillar.castShadow = true;
    stonehenge.add(pillar);

    if (i % 2 === 0) {
      const nextAng = ((i + 1) / count) * Math.PI * 2;
      const midAng = (ang + nextAng) * 0.5;
      const lintel = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.7, 0.85), sarsenMat);
      lintel.position.set(Math.cos(midAng) * radius, 3.9, Math.sin(midAng) * radius);
      lintel.rotation.y = -midAng + Math.PI / 2;
      lintel.castShadow = true;
      stonehenge.add(lintel);
    }
  }
  // Inner trilithon horseshoe
  for (let i = 0; i < 3; i++) {
    const ang = (i - 1) * 1.15;
    const px = Math.cos(ang) * 2.4;
    const pz = Math.sin(ang) * 2.4;
    const m = new THREE.Mesh(new THREE.BoxGeometry(1.15, 4.4, 0.9), sarsenMat);
    m.position.set(px, 2.2, pz);
    m.rotation.y = -ang + Math.PI / 2;
    stonehenge.add(m);
  }
  group.add(stonehenge);

  // Rolling earthen perimeter mounds around Salisbury plain
  for (const [mx, mz, r] of [[-26, -24, 9], [20, -25, 11], [-22, 26, 10], [22, 26, 9]]) {
    const mound = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 8), moundMat);
    mound.scale.set(1.4, 0.34, 1.1);
    mound.position.set(mx, 0, mz);
    group.add(mound);
  }

  // Distant RAF airfield perimeter huts & control tower
  const tower = new THREE.Mesh(new THREE.BoxGeometry(4.2, 9.5, 4.2), hangarMat);
  tower.position.set(32, 4.75, -18);
  tower.castShadow = true;
  group.add(tower);
  const hut = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 3.2, 10, 10, 1, false, 0, Math.PI), hangarMat);
  hut.rotation.z = Math.PI / 2;
  hut.position.set(-28, 0.5, 22);
  group.add(hut);

  return {};
}

function buildRomeLandmarks(group: THREE.Group): WorldLandmarkResult {
  const travertine = makeMat(0xc9b793, 0.86, 0.05);
  const shadowStone = makeMat(0x7c6e55, 0.9, 0.04);

  // Tiered Roman Colosseum oval arena overlooking the eastern HQ convergence
  const colosseum = new THREE.Group();
  colosseum.position.set(34, 0, 0);
  const rings: [number, number, number][] = [
    [10.2, 3.4, 1.7],
    [9.8, 3.2, 4.9],
    [9.4, 2.8, 7.8],
  ];
  for (const [r, h, y] of rings) {
    const wall = new THREE.Mesh(new THREE.CylinderGeometry(r, r + 0.35, h, 24, 1, true), travertine);
    wall.position.y = y;
    wall.scale.set(0.85, 1, 1.18);
    colosseum.add(wall);
  }
  const archCount = 16;
  const dummy = new THREE.Object3D();
  const arches = new THREE.InstancedMesh(new THREE.BoxGeometry(1.1, 2.1, 0.65), shadowStone, archCount * 2);
  let idx = 0;
  for (let tier = 0; tier < 2; tier++) {
    for (let i = 0; i < archCount; i++) {
      const a = (i / archCount) * Math.PI * 2;
      dummy.position.set(Math.cos(a) * 8.6, 1.8 + tier * 3.1, Math.sin(a) * 11.9);
      dummy.rotation.set(0, -a + Math.PI / 2, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      arches.setMatrixAt(idx++, dummy.matrix);
    }
  }
  arches.instanceMatrix.needsUpdate = true;
  colosseum.add(arches);
  group.add(colosseum);

  // Roman Aqueduct framing the north horizon
  const aqueduct = new THREE.Group();
  aqueduct.position.set(-14, 0, -25);
  const topBeam = new THREE.Mesh(new THREE.BoxGeometry(44, 1.8, 2.2), travertine);
  topBeam.position.y = 8.4;
  aqueduct.add(topBeam);
  const piers = new THREE.InstancedMesh(new THREE.BoxGeometry(1.6, 8.2, 2.1), travertine, 10);
  for (let i = 0; i < 10; i++) {
    dummy.position.set(-19 + i * 4.2, 4.1, 0);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    piers.setMatrixAt(i, dummy.matrix);
  }
  piers.instanceMatrix.needsUpdate = true;
  aqueduct.add(piers);
  group.add(aqueduct);

  return {};
}

function buildRioLandmarks(def: MapDefinition, group: THREE.Group): WorldLandmarkResult {
  const favelaColors = [0xd97706, 0x2563eb, 0xdc2626, 0x16a34a, 0xeab308, 0xe0e7ff];
  const graniteMat = makeMat(0x6e7378, 0.9, 0.05);
  const lushMat = makeMat(0x3a7c3f, 0.88, 0.02);

  // Hillside staircase treads drawn along the 3 descending lanes from x=-30 to -6
  const treadMat = makeMat(0xc7bca4, 0.86, 0.02);
  const stairs = new THREE.InstancedMesh(new THREE.BoxGeometry(0.42, 0.16, 3.6), treadMat, 48);
  const dummy = new THREE.Object3D();
  let sIdx = 0;
  const lanes = [def.waypoints, def.secondaryWaypoints, def.tertiaryWaypoints];
  for (const lane of lanes) {
    if (!lane) continue;
    const a = lane[0];
    const b = lane[1];
    const ang = Math.atan2(b.z - a.z, b.x - a.x);
    for (let k = 0; k < 16 && sIdx < 48; k++) {
      const t = (k + 0.5) / 16;
      dummy.position.set(a.x + (b.x - a.x) * t, 0.16, a.z + (b.z - a.z) * t);
      dummy.rotation.set(0, -ang, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      stairs.setMatrixAt(sIdx++, dummy.matrix);
    }
  }
  stairs.instanceMatrix.needsUpdate = true;
  group.add(stairs);

  // Colorful terraced Favela houses climbing the west hillside
  for (let i = 0; i < 18; i++) {
    const col = favelaColors[i % favelaColors.length];
    const house = new THREE.Mesh(
      new THREE.BoxGeometry(2.6 + (i % 3) * 0.7, 2.2 + (i % 4) * 0.9, 2.4),
      makeMat(col, 0.8, 0.05)
    );
    const tier = i % 3;
    house.position.set(-34 - tier * 3.5, 1.2 + tier * 2.1, -18 + i * 2.1);
    house.castShadow = true;
    group.add(house);
  }

  // Sugarloaf & Corcovado granite peaks + summit statue silhouette
  const sugarloaf = new THREE.Mesh(new THREE.ConeGeometry(8.5, 22, 10), graniteMat);
  sugarloaf.scale.set(1.2, 1, 0.9);
  sugarloaf.position.set(34, 10, -24);
  group.add(sugarloaf);

  const corcovado = new THREE.Mesh(new THREE.ConeGeometry(10.5, 27, 10), lushMat);
  corcovado.position.set(-8, 12.5, -28);
  group.add(corcovado);

  // Iconic outstretched summit monument silhouette
  const statueMat = makeMat(0xe7e5df, 0.72, 0.1);
  const body = new THREE.Mesh(new THREE.BoxGeometry(1.1, 4.6, 0.9), statueMat);
  body.position.set(-8, 28, -28);
  const arms = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.75, 0.7), statueMat);
  arms.position.set(-8, 29.2, -28);
  group.add(body, arms);

  // Aerial cable car wire & moving cabin between Corcovado and Sugarloaf
  const wireStart = new THREE.Vector3(-8, 22, -28);
  const wireEnd = new THREE.Vector3(34, 18, -24);
  const wireCurve = new THREE.CatmullRomCurve3([
    wireStart,
    new THREE.Vector3(13, 17, -26),
    wireEnd,
  ]);
  const wire = new THREE.Mesh(
    new THREE.TubeGeometry(wireCurve, 16, 0.08, 4, false),
    makeMat(0x22262b, 0.5, 0.8)
  );
  group.add(wire);
  const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.8, 1.3, 1.2), makeMat(0xf59e0b, 0.4, 0.25));
  group.add(cabin);

  // Copacabana pier & moored cruise ship silhouette along z=17.5..24
  const pier = new THREE.Mesh(new THREE.BoxGeometry(16, 0.7, 3.2), makeMat(0xa38b6a, 0.88));
  pier.position.set(14, 0.35, 16.5);
  group.add(pier);

  const cruise = new THREE.Group();
  cruise.position.set(8, 0.2, 23.5);
  const hull = new THREE.Mesh(new THREE.BoxGeometry(18, 2.4, 4.6), makeMat(0xf4f4f6, 0.5, 0.2));
  hull.position.y = 1.2;
  cruise.add(hull);
  const decks = new THREE.Mesh(new THREE.BoxGeometry(13, 2.2, 3.8), makeMat(0xe2e8f0, 0.55));
  decks.position.y = 3.2;
  cruise.add(decks);
  const funnel = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.8, 2.1, 8), makeMat(0xdc2626, 0.5));
  funnel.position.set(-2.2, 5.1, 0);
  cruise.add(funnel);
  group.add(cruise);

  let t = 0;
  const animate = (dt: number) => {
    t += dt;
    const u = (Math.sin(t * 0.28) + 1) * 0.5;
    wireCurve.getPointAt(u, cabin.position);
    cabin.position.y -= 1.0;
  };
  return { animate };
}

function buildMatterhornLandmarks(group: THREE.Group): WorldLandmarkResult {
  const rockMat = makeMat(0x636e7a, 0.88, 0.08);
  const snowMat = makeMat(0xeef5fc, 0.72, 0.04);
  const iceMat = makeMat(0x7fd1f2, 0.28, 0.35, 0x165b7d, 0.25);

  // Towering jagged Matterhorn pyramid peak on north-east skyline
  const peak = new THREE.Group();
  peak.position.set(8, 0, -32);
  const basePeak = new THREE.Mesh(new THREE.ConeGeometry(16, 36, 4), rockMat);
  basePeak.rotation.y = Math.PI * 0.35;
  basePeak.position.y = 16;
  peak.add(basePeak);
  const snowCap = new THREE.Mesh(new THREE.ConeGeometry(8.5, 19, 4), snowMat);
  snowCap.rotation.y = Math.PI * 0.35;
  snowCap.position.y = 26;
  peak.add(snowCap);
  group.add(peak);

  // Glacial ice cave arches framing the 4 alpine passes
  for (const [cx, cz, ry] of [[-32, -14, 0], [-32, 14, 0], [-18, -22, Math.PI / 2], [-18, 22, -Math.PI / 2]]) {
    const cave = new THREE.Mesh(new THREE.TorusGeometry(2.6, 0.8, 7, 12, Math.PI), iceMat);
    cave.position.set(cx, 0.4, cz);
    cave.rotation.y = ry + Math.PI / 2;
    group.add(cave);
  }

  // Alpine chalet station guarding the eastern railway trestle
  const chalet = new THREE.Mesh(new THREE.BoxGeometry(6.5, 4.2, 5.2), makeMat(0x6f4e37, 0.82));
  chalet.position.set(32, 2.1, -6);
  group.add(chalet);
  const roof = new THREE.Mesh(new THREE.ConeGeometry(5.6, 3.0, 4), snowMat);
  roof.rotation.y = Math.PI / 4;
  roof.position.set(32, 5.4, -6);
  group.add(roof);

  // Instanced snow-dusted alpine pines
  const pineCount = 20;
  const pines = new THREE.InstancedMesh(new THREE.ConeGeometry(1.5, 5.0, 7), makeMat(0x2d543c, 0.88), pineCount);
  const caps = new THREE.InstancedMesh(new THREE.ConeGeometry(1.1, 2.2, 7), snowMat, pineCount);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < pineCount; i++) {
    const side = i % 2 === 0 ? -1 : 1;
    const x = -28 + (i / pineCount) * 58;
    const z = side * (22 + (i % 3) * 2.8);
    dummy.position.set(x, 2.5, z);
    dummy.rotation.set(0, i * 0.4, 0);
    dummy.scale.set(1, 0.9 + (i % 3) * 0.2, 1);
    dummy.updateMatrix();
    pines.setMatrixAt(i, dummy.matrix);
    dummy.position.set(x, 4.1, z);
    caps.setMatrixAt(i, dummy.matrix);
  }
  pines.instanceMatrix.needsUpdate = true;
  caps.instanceMatrix.needsUpdate = true;
  group.add(pines, caps);

  return {};
}

function buildCairoLandmarks(group: THREE.Group): WorldLandmarkResult {
  const sandStone = makeMat(0xd6b072, 0.88, 0.03);
  const capStone = makeMat(0xede0c2, 0.72, 0.08);
  const plaster = makeMat(0xcfa878, 0.86, 0.02);

  // The Three Great Pyramids of Giza behind the north dune ridge
  const pyramidSpecs: [number, number, number, number][] = [
    [-6, -32, 16, 22],
    [16, -30, 12, 16],
    [31, -28, 8, 10.5],
  ];
  for (const [px, pz, r, h] of pyramidSpecs) {
    const pyr = new THREE.Mesh(new THREE.ConeGeometry(r, h, 4), sandStone);
    pyr.rotation.y = Math.PI / 4;
    pyr.position.set(px, h * 0.5, pz);
    pyr.castShadow = true;
    group.add(pyr);

    const tip = new THREE.Mesh(new THREE.ConeGeometry(r * 0.24, h * 0.24, 4), capStone);
    tip.rotation.y = Math.PI / 4;
    tip.position.set(px, h * 0.88, pz);
    group.add(tip);
  }

  // The Great Sphinx monumental composite overlooking the avenues
  const sphinx = new THREE.Group();
  sphinx.position.set(16, 0, -18);
  const body = new THREE.Mesh(new THREE.BoxGeometry(7.2, 2.8, 3.2), sandStone);
  body.position.y = 1.4;
  sphinx.add(body);
  const head = new THREE.Mesh(new THREE.BoxGeometry(2.4, 2.8, 2.4), sandStone);
  head.position.set(-2.6, 3.4, 0);
  sphinx.add(head);
  for (const pz of [-1.0, 1.0]) {
    const paw = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.9, 0.9), sandStone);
    paw.position.set(-4.6, 0.45, pz);
    sphinx.add(paw);
  }
  group.add(sphinx);

  // Old Cairo sandstone city blocks flanking the west spawns
  for (let i = 0; i < 6; i++) {
    const b = new THREE.Mesh(new THREE.BoxGeometry(5.5, 4.5 + (i % 3) * 2.1, 4.8), plaster);
    b.position.set(-35, 2.2 + (i % 3), -16 + i * 6.5);
    group.add(b);
  }

  // Nile River Docks & moored white felucca sailboats
  const dock = new THREE.Mesh(new THREE.BoxGeometry(10, 0.65, 3.0), makeMat(0x805e3b, 0.88));
  dock.position.set(0, 0.3, 15.8);
  group.add(dock);

  for (const bx of [-14, 10, 22]) {
    const boat = new THREE.Group();
    boat.position.set(bx, 0.25, 19.2);
    const hull = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.65, 1.3), makeMat(0x6f4e37, 0.78));
    boat.add(hull);
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 4.2, 6), makeMat(0x523724, 0.8));
    mast.position.y = 2.2;
    boat.add(mast);
    const sail = new THREE.Mesh(new THREE.ConeGeometry(1.15, 3.4, 3), makeMat(0xf7f5eb, 0.8));
    sail.position.set(0.35, 2.3, 0);
    sail.scale.set(0.2, 1, 1);
    boat.add(sail);
    group.add(boat);
  }

  // Instanced Nile date palms
  const palmCount = 12;
  const trunks = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.18, 0.26, 4.6, 6), makeMat(0x7c5838, 0.9), palmCount);
  const fronds = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(1.4, 0), makeMat(0x3f7d3a, 0.85), palmCount);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < palmCount; i++) {
    const x = -28 + i * 5.2;
    const z = i % 2 === 0 ? 13.5 : 22.8;
    dummy.position.set(x, 2.3, z);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    trunks.setMatrixAt(i, dummy.matrix);
    dummy.position.set(x, 4.7, z);
    dummy.scale.set(1.2, 0.55, 1.2);
    dummy.updateMatrix();
    fronds.setMatrixAt(i, dummy.matrix);
  }
  trunks.instanceMatrix.needsUpdate = true;
  fronds.instanceMatrix.needsUpdate = true;
  group.add(trunks, fronds);

  return {};
}

export function buildWorldLandmarkScenery(
  def: MapDefinition,
  group: THREE.Group,
  textures: ProceduralTextures
): WorldLandmarkResult {
  switch (def.id) {
    case 'san_francisco':
      return buildSanFranciscoGoldenGate(def, group, textures);
    case 'paris':
      return buildParisLandmarks(group);
    case 'new_york':
      return buildNewYorkLandmarks(group);
    case 'stonehenge':
      return buildStonehengeLandmarks(group);
    case 'rome':
      return buildRomeLandmarks(group);
    case 'rio_de_janeiro':
      return buildRioLandmarks(def, group);
    case 'matterhorn':
      return buildMatterhornLandmarks(group);
    case 'cairo':
      return buildCairoLandmarks(group);
    default:
      return {};
  }
}

export interface MapMiniatureResult {
  group: THREE.Group;
  baseAnchor: THREE.Vector3;
  spawnAnchors: THREE.Vector3[];
}

/**
 * Lightweight holographic miniature diorama builder for the 3D Tactical Preview Table.
 */
export function buildMapPreviewMiniature(def: MapDefinition): MapMiniatureResult {
  const S = 0.145; // 60m map -> ~8.7u wide on table
  const group = new THREE.Group();

  // Base terrain plate
  const plateW = (def.bounds.maxX - def.bounds.minX + 6) * S;
  const plateD = (def.bounds.maxZ - def.bounds.minZ + 6) * S;
  const plate = new THREE.Mesh(
    new THREE.BoxGeometry(plateW, 0.28, plateD),
    makeMat(def.groundColor, 0.78, 0.15, def.groundColor, 0.08)
  );
  plate.position.y = -0.14;
  group.add(plate);

  // Subtle cyan holo rim border around plate
  const rimGeo = new THREE.EdgesGeometry(new THREE.BoxGeometry(plateW + 0.06, 0.3, plateD + 0.06));
  const rim = new THREE.LineSegments(
    rimGeo,
    new THREE.LineBasicMaterial({ color: 0x38e4ff, transparent: true, opacity: 0.75 })
  );
  rim.position.y = -0.13;
  group.add(rim);

  // Water channel / bay
  if (def.hasWater && def.riverPoints && def.riverHalfWidth) {
    const waterMat = makeMat(def.waterColor, 0.22, 0.3, 0x0ea5e9, 0.38);
    const wy = def.isElevatedBridgeDeck ? -0.45 : 0.03;
    if (def.isElevatedBridgeDeck) {
      const bay = new THREE.Mesh(new THREE.BoxGeometry(plateW * 1.15, 0.08, plateD * 1.35), waterMat);
      bay.position.y = wy;
      group.add(bay);
    } else {
      for (let i = 0; i < def.riverPoints.length - 1; i++) {
        const a = def.riverPoints[i];
        const b = def.riverPoints[i + 1];
        const len = Math.hypot(b.x - a.x, b.z - a.z) * S;
        const ang = Math.atan2(b.z - a.z, b.x - a.x);
        const seg = new THREE.Mesh(
          new THREE.BoxGeometry(len + def.riverHalfWidth * S * 0.4, 0.06, def.riverHalfWidth * 2 * S),
          waterMat
        );
        seg.position.set(((a.x + b.x) * 0.5) * S, wy, ((a.z + b.z) * 0.5) * S);
        seg.rotation.y = -ang;
        group.add(seg);
      }
    }
  }

  // Draw all active roads (1–4 lanes)
  const roadMat = makeMat(def.roadColor, 0.8, 0.1, 0x38e4ff, 0.06);
  const laneLists: (Vec2[] | undefined)[] = [
    def.waypoints,
    def.secondaryWaypoints,
    def.tertiaryWaypoints,
    def.quaternaryWaypoints,
  ];
  for (const pts of laneLists) {
    if (!pts || pts.length < 2) continue;
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i];
      const b = pts[i + 1];
      const len = Math.hypot(b.x - a.x, b.z - a.z) * S;
      const ang = Math.atan2(b.z - a.z, b.x - a.x);
      const seg = new THREE.Mesh(
        new THREE.BoxGeometry(len + def.roadHalfWidth * S, 0.08, def.roadHalfWidth * 2 * S),
        roadMat
      );
      seg.position.set(((a.x + b.x) * 0.5) * S, 0.05, ((a.z + b.z) * 0.5) * S);
      seg.rotation.y = -ang;
      group.add(seg);
    }
  }

  // Cliff plateaus / mounds
  const cliffMat = makeMat(def.accentColor, 0.85, 0.08);
  for (const cz of def.cliffZones) {
    const m = new THREE.Mesh(
      new THREE.BoxGeometry(cz.width * S, Math.max(0.25, cz.height * S * 1.1), cz.depth * S),
      cliffMat
    );
    m.position.set(cz.x * S, Math.max(0.125, cz.height * S * 0.55), cz.z * S);
    group.add(m);
  }

  // Simplified landmark hero silhouette per map
  if (def.id === 'san_francisco') {
    const red = makeMat(0xc0392b, 0.5, 0.4, 0x8f2419, 0.18);
    for (const tx of [-22, 22]) {
      for (const side of [-1, 1]) {
        const leg = new THREE.Mesh(new THREE.BoxGeometry(0.28, 3.0, 0.24), red);
        leg.position.set(tx * S, 1.35, side * 12 * S);
        group.add(leg);
      }
      const strut = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.26, 24 * S), red);
      strut.position.set(tx * S, 2.4, 0);
      group.add(strut);
    }
    // Mini armored convoy marker at center deck
    const convoy = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.35, 0.42), makeMat(0x38bdf8, 0.3, 0.2, 0x38bdf8, 0.7));
    convoy.position.set(-1.6, 0.22, 0);
    group.add(convoy);
  } else if (def.id === 'paris') {
    const tower = new THREE.Mesh(new THREE.ConeGeometry(0.85, 3.8, 4), makeMat(0x8c7356, 0.55, 0.4));
    tower.rotation.y = Math.PI / 4;
    tower.position.set(30 * S, 1.9, -2 * S);
    group.add(tower);
  } else if (def.id === 'new_york') {
    const skyMat = makeMat(0x5d7285, 0.5, 0.4);
    for (const [x, z, h] of [[-18, -19, 2.2], [-8, -20, 3.0], [10, -20, 2.6], [-16, 19, 2.4], [8, 19, 2.8]]) {
      const b = new THREE.Mesh(new THREE.BoxGeometry(0.7, h, 0.7), skyMat);
      b.position.set(x * S, h * 0.5, z * S);
      group.add(b);
    }
  } else if (def.id === 'stonehenge') {
    const stone = makeMat(0xa3a193, 0.85);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const p = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.75, 0.18), stone);
      p.position.set(Math.cos(a) * 0.85, 0.38, Math.sin(a) * 0.85);
      p.rotation.y = -a + Math.PI / 2;
      group.add(p);
    }
  } else if (def.id === 'rome') {
    const col = new THREE.Mesh(
      new THREE.CylinderGeometry(1.3, 1.38, 1.25, 16, 1, true),
      makeMat(0xd1be97, 0.82)
    );
    col.position.set(29 * S, 0.62, 0);
    group.add(col);
  } else if (def.id === 'rio_de_janeiro') {
    const peak = new THREE.Mesh(new THREE.ConeGeometry(1.2, 2.6, 8), makeMat(0x6e7378, 0.9));
    peak.position.set(28 * S, 1.3, -18 * S);
    group.add(peak);
    const cor = new THREE.Mesh(new THREE.ConeGeometry(1.35, 3.1, 8), makeMat(0x3f8545, 0.88));
    cor.position.set(-8 * S, 1.55, -20 * S);
    group.add(cor);
  } else if (def.id === 'matterhorn') {
    const peak = new THREE.Mesh(new THREE.ConeGeometry(1.6, 3.6, 4), makeMat(0xeaf3fc, 0.72));
    peak.rotation.y = Math.PI * 0.35;
    peak.position.set(6 * S, 1.8, -21 * S);
    group.add(peak);
  } else if (def.id === 'cairo') {
    const pyrMat = makeMat(0xd9b372, 0.86);
    for (const [x, z, r, h] of [[-6, -21, 1.4, 2.0], [10, -20, 1.05, 1.5], [22, -19, 0.75, 1.05]]) {
      const p = new THREE.Mesh(new THREE.ConeGeometry(r, h, 4), pyrMat);
      p.rotation.y = Math.PI / 4;
      p.position.set(x * S, h * 0.5, z * S);
      group.add(p);
    }
  }

  // Glowing blue YOUR BASE beacon at path end
  const last = def.waypoints[def.waypoints.length - 1];
  const baseAnchor = new THREE.Vector3(last.x * S, 0.8, last.z * S);
  const baseBeacon = new THREE.Mesh(
    new THREE.CylinderGeometry(0.28, 0.42, 0.6, 12),
    makeMat(0x38bdf8, 0.2, 0.3, 0x38bdf8, 1.6)
  );
  baseBeacon.position.set(last.x * S, 0.3, last.z * S);
  group.add(baseBeacon);

  // Glowing red HOSTILES spawn beacons for every active lane
  const spawnAnchors: THREE.Vector3[] = [];
  const spawnMat = makeMat(0xef4444, 0.25, 0.2, 0xef4444, 1.5);
  for (const pts of laneLists) {
    if (!pts || pts.length < 2) continue;
    const f = pts[0];
    const marker = new THREE.Mesh(new THREE.ConeGeometry(0.26, 0.58, 6), spawnMat);
    marker.position.set(f.x * S, 0.32, f.z * S);
    group.add(marker);
    spawnAnchors.push(new THREE.Vector3(f.x * S, 0.75, f.z * S));
  }

  return { group, baseAnchor, spawnAnchors };
}
