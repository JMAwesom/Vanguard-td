import * as THREE from 'three';

export interface ThroneRoomScene {
  group: THREE.Group;
  update: (elapsedSec: number, dt: number) => void;
  dispose: () => void;
}

export function buildThroneRoomScene(): ThroneRoomScene {
  const group = new THREE.Group();
  group.name = 'royal_throne_room';

  const disposableGeos: THREE.BufferGeometry[] = [];
  const disposableMats: THREE.Material[] = [];

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    disposableGeos.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    disposableMats.push(m);
    return m;
  };

  // Materials
  const floorMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x16131c,
      roughness: 0.28,
      metalness: 0.35,
    })
  );
  const obsidianMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x1b1724,
      roughness: 0.32,
      metalness: 0.52,
    })
  );
  const stoneMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x26222f,
      roughness: 0.72,
      metalness: 0.14,
    })
  );
  const darkStoneMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x191620,
      roughness: 0.78,
      metalness: 0.12,
    })
  );
  const velvetMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x7f1d28,
      roughness: 0.86,
      metalness: 0.06,
    })
  );
  const crimsonBrightMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x991b2b,
      roughness: 0.78,
      metalness: 0.08,
    })
  );
  const goldMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xf5b942,
      roughness: 0.22,
      metalness: 0.92,
      emissive: 0x3b2304,
      emissiveIntensity: 0.35,
    })
  );
  const antiqueGoldMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xc9942a,
      roughness: 0.32,
      metalness: 0.84,
    })
  );
  const rubyMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xe11d48,
      roughness: 0.14,
      metalness: 0.3,
      emissive: 0xbe123c,
      emissiveIntensity: 0.75,
    })
  );
  const sapphireMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      roughness: 0.14,
      metalness: 0.3,
      emissive: 0x0284c7,
      emissiveIntensity: 0.7,
    })
  );
  const emeraldMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x34d399,
      roughness: 0.14,
      metalness: 0.3,
      emissive: 0x059669,
      emissiveIntensity: 0.65,
    })
  );
  const flameOuterMat = trackMat(
    new THREE.MeshBasicMaterial({
      color: 0xf97316,
      transparent: true,
      opacity: 0.88,
    })
  );
  const flameCoreMat = trackMat(
    new THREE.MeshBasicMaterial({
      color: 0xfef08a,
      transparent: true,
      opacity: 0.95,
    })
  );

  // --- Royal Hall Floor & Back Wall ---
  const floor = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(58, 0.6, 52)), floorMat);
  floor.position.set(0, -0.3, 4);
  floor.receiveShadow = true;
  group.add(floor);

  // Subtle floor inlaid brass grid lines
  const runnerTrimGeo = trackGeo(new THREE.BoxGeometry(0.18, 0.04, 24));
  for (const sx of [-2.55, 2.55]) {
    const trim = new THREE.Mesh(runnerTrimGeo, antiqueGoldMat);
    trim.position.set(sx, 0.02, 10.2);
    group.add(trim);
  }

  // Crimson royal carpet runner leading up to the dais
  const carpet = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(4.8, 0.05, 24)), velvetMat);
  carpet.position.set(0, 0.025, 10.2);
  carpet.receiveShadow = true;
  group.add(carpet);

  // Grand back wall + recessed royal arch behind the throne
  const backWall = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(58, 28, 1.5)), darkStoneMat);
  backWall.position.set(0, 14, -7.2);
  group.add(backWall);

  // Side walls framing the chamber depth
  for (const side of [-1, 1]) {
    const sideWall = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.5, 28, 52)), darkStoneMat);
    sideWall.position.set(side * 19, 14, 4);
    group.add(sideWall);
  }

  // Grand golden arched halo frame directly behind the throne
  const haloRing = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(6.6, 0.28, 14, 48, Math.PI)), goldMat);
  haloRing.position.set(0, 5.2, -5.8);
  group.add(haloRing);

  const innerHalo = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(5.6, 0.12, 12, 48, Math.PI)), antiqueGoldMat);
  innerHalo.position.set(0, 5.2, -5.6);
  group.add(innerHalo);

  // Back wall arch pillars framing the halo
  for (const sx of [-6.6, 6.6]) {
    const archPillar = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.0, 5.4, 1.0)), stoneMat);
    archPillar.position.set(sx, 2.7, -5.8);
    group.add(archPillar);

    const cap = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.35, 0.35, 1.35)), goldMat);
    cap.position.set(sx, 5.4, -5.8);
    group.add(cap);
  }

  // Subtle glowing crimson crest banner inside the arch behind the throne
  const banner = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(7.2, 11.2)), crimsonBrightMat);
  banner.position.set(0, 6.4, -6.28);
  group.add(banner);

  const bannerTrimL = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.18, 11.2, 0.12)), goldMat);
  bannerTrimL.position.set(-3.55, 6.4, -6.2);
  group.add(bannerTrimL);

  const bannerTrimR = bannerTrimL.clone();
  bannerTrimR.position.x = 3.55;
  group.add(bannerTrimR);

  // --- Stepped Royal Dais ---
  const stepSpecs = [
    { w: 12.6, h: 0.45, d: 9.8, y: 0.225, z: -0.2 },
    { w: 10.0, h: 0.45, d: 7.4, y: 0.675, z: -0.8 },
    { w: 7.8, h: 0.45, d: 5.4, y: 1.125, z: -1.3 },
  ];
  for (const s of stepSpecs) {
    const step = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(s.w, s.h, s.d)), obsidianMat);
    step.position.set(0, s.y, s.z);
    step.receiveShadow = true;
    step.castShadow = true;
    group.add(step);

    const brassEdge = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(s.w + 0.08, 0.08, s.d + 0.08)), antiqueGoldMat);
    brassEdge.position.set(0, s.y + s.h * 0.5 - 0.04, s.z);
    group.add(brassEdge);
  }

  // Carpet runner climbing up the front of the dais
  for (let i = 0; i < 3; i++) {
    const s = stepSpecs[i];
    const tread = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(4.2, 0.05, s.d + 0.08)), velvetMat);
    tread.position.set(0, s.y + s.h * 0.5 + 0.01, s.z);
    group.add(tread);
  }

  // --- Monumental Side Columns ---
  const colPositions: [number, number][] = [
    [-9.5, -2.5],
    [9.5, -2.5],
    [-10.5, 4.8],
    [10.5, 4.8],
    [-11.5, 12.2],
    [11.5, 12.2],
  ];
  for (const [cx, cz] of colPositions) {
    const colBase = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.1, 1.0, 2.1)), stoneMat);
    colBase.position.set(cx, 0.5, cz);
    colBase.receiveShadow = true;
    group.add(colBase);

    const shaft = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.76, 0.88, 17, 10)), stoneMat);
    shaft.position.set(cx, 9.5, cz);
    shaft.castShadow = true;
    shaft.receiveShadow = true;
    group.add(shaft);

    const band1 = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.92, 0.92, 0.25, 10)), antiqueGoldMat);
    band1.position.set(cx, 2.2, cz);
    group.add(band1);

    const band2 = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.86, 0.86, 0.22, 10)), antiqueGoldMat);
    band2.position.set(cx, 12.4, cz);
    group.add(band2);
  }

  // --- The Grand Obsidian & Gold Throne ---
  const throne = new THREE.Group();
  throne.position.set(0, 1.35, -1.8);
  group.add(throne);

  // Pedestal plinth
  const plinth = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(3.8, 0.52, 2.9)), obsidianMat);
  plinth.position.set(0, 0.26, 0);
  plinth.castShadow = true;
  plinth.receiveShadow = true;
  throne.add(plinth);

  const plinthTrim = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(3.96, 0.1, 3.06)), goldMat);
  plinthTrim.position.set(0, 0.54, 0);
  throne.add(plinthTrim);

  // Seat base & velvet cushion
  const seatBase = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(3.0, 0.72, 2.25)), obsidianMat);
  seatBase.position.set(0, 0.94, 0.15);
  seatBase.castShadow = true;
  throne.add(seatBase);

  const seatCushion = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.45, 0.34, 1.95)), crimsonBrightMat);
  seatCushion.position.set(0, 1.44, 0.2);
  seatCushion.castShadow = true;
  throne.add(seatCushion);

  // Carved Armrests with golden lion-cap finials
  for (const sx of [-1.45, 1.45]) {
    const armPillar = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.55, 1.55, 2.1)), obsidianMat);
    armPillar.position.set(sx, 1.55, 0.15);
    armPillar.castShadow = true;
    throne.add(armPillar);

    const armTop = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.68, 0.22, 2.28)), goldMat);
    armTop.position.set(sx, 2.38, 0.15);
    armTop.castShadow = true;
    throne.add(armTop);

    const finial = new THREE.Mesh(trackGeo(new THREE.OctahedronGeometry(0.28, 0)), goldMat);
    finial.position.set(sx, 2.55, 1.18);
    throne.add(finial);
  }

  // Towering Backrest slab
  const backrest = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(3.2, 5.2, 0.58)), obsidianMat);
  backrest.position.set(0, 3.65, -0.78);
  backrest.castShadow = true;
  throne.add(backrest);

  // Inner tufted crimson velvet backrest panel
  const backPanel = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.4, 4.15, 0.2)), velvetMat);
  backPanel.position.set(0, 3.55, -0.45);
  throne.add(backPanel);

  // Gold filigree vertical frame pillars on backrest
  for (const sx of [-1.62, 1.62]) {
    const pillar = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.28, 5.7, 0.72)), goldMat);
    pillar.position.set(sx, 3.85, -0.76);
    pillar.castShadow = true;
    throne.add(pillar);

    const sideSpire = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.28, 1.65, 4)), goldMat);
    sideSpire.position.set(sx, 7.45, -0.76);
    sideSpire.rotation.y = Math.PI / 4;
    throne.add(sideSpire);
  }

  // Subtle side crest blades flanking the backrest for a commanding silhouette
  for (const sx of [-1, 1]) {
    const bladeInner = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.22, 2.25, 4)), antiqueGoldMat);
    bladeInner.position.set(sx * 2.15, 5.3, -0.82);
    bladeInner.rotation.z = -sx * 0.26;
    throne.add(bladeInner);

    const bladeOuter = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.18, 1.75, 4)), obsidianMat);
    bladeOuter.position.set(sx * 2.55, 4.1, -0.86);
    bladeOuter.rotation.z = -sx * 0.42;
    throne.add(bladeOuter);
  }

  // Central pointed crest atop the throne backrest
  const crestBase = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(3.45, 0.36, 0.74)), goldMat);
  crestBase.position.set(0, 6.28, -0.76);
  throne.add(crestBase);

  const centerSpire = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.45, 2.15, 4)), goldMat);
  centerSpire.position.set(0, 7.52, -0.76);
  centerSpire.rotation.y = Math.PI / 4;
  throne.add(centerSpire);

  const crestGem = new THREE.Mesh(trackGeo(new THREE.OctahedronGeometry(0.32, 0)), rubyMat);
  crestGem.position.set(0, 5.95, -0.35);
  throne.add(crestGem);

  // Subtle velvet cushion resting on the throne seat holding space beneath the floating crown
  const pillow = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.95, 1.08, 0.28, 18)), velvetMat);
  pillow.position.set(0, 1.72, 0.22);
  throne.add(pillow);

  const pillowTrim = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.98, 0.045, 8, 28)), goldMat);
  pillowTrim.rotation.x = Math.PI / 2;
  pillowTrim.position.set(0, 1.72, 0.22);
  throne.add(pillowTrim);

  // --- The Levitating Royal Golden Crown ---
  const crownPivot = new THREE.Group();
  const crownBaseY = 4.65;
  crownPivot.position.set(0, crownBaseY, 0.32);
  group.add(crownPivot);

  // Outer golden band
  const crownBand = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(1.06, 0.94, 0.56, 24, 1, true)),
    goldMat
  );
  crownBand.material = goldMat;
  crownPivot.add(crownBand);

  const crownRimBot = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.95, 0.09, 10, 32)), goldMat);
  crownRimBot.rotation.x = Math.PI / 2;
  crownRimBot.position.y = -0.26;
  crownPivot.add(crownRimBot);

  const crownRimTop = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(1.06, 0.08, 10, 32)), goldMat);
  crownRimTop.rotation.x = Math.PI / 2;
  crownRimTop.position.y = 0.26;
  crownPivot.add(crownRimTop);

  // Crimson inner cap of the crown
  const crownCap = new THREE.Mesh(
    trackGeo(new THREE.SphereGeometry(0.92, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.52)),
    crimsonBrightMat
  );
  crownCap.position.y = -0.04;
  crownPivot.add(crownCap);

  // 8 royal crown points with faceted gemstones
  const gemMats = [rubyMat, sapphireMat, emeraldMat];
  for (let i = 0; i < 8; i++) {
    const angle = (i / 8) * Math.PI * 2;
    const isMajor = i % 2 === 0;
    const pointH = isMajor ? 0.88 : 0.58;
    const r = 1.03;

    const spike = new THREE.Mesh(
      trackGeo(new THREE.ConeGeometry(isMajor ? 0.22 : 0.16, pointH, 4)),
      goldMat
    );
    spike.position.set(Math.sin(angle) * r, 0.26 + pointH * 0.45, Math.cos(angle) * r);
    spike.rotation.y = angle + Math.PI / 4;
    spike.rotation.x = Math.cos(angle) * 0.12;
    spike.rotation.z = -Math.sin(angle) * 0.12;
    crownPivot.add(spike);

    // Orb tip on each crown spike
    const tip = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(isMajor ? 0.11 : 0.08, 10, 10)),
      goldMat
    );
    tip.position.set(
      Math.sin(angle) * (r + 0.04),
      0.26 + pointH * 0.9,
      Math.cos(angle) * (r + 0.04)
    );
    crownPivot.add(tip);

    // Band gemstone inlaid around the perimeter
    const gem = new THREE.Mesh(
      trackGeo(new THREE.OctahedronGeometry(isMajor ? 0.14 : 0.1, 0)),
      gemMats[i % gemMats.length]
    );
    gem.position.set(Math.sin(angle) * 1.04, 0, Math.cos(angle) * 1.04);
    crownPivot.add(gem);
  }

  // Crown arches meeting at the apex cross/orb
  for (let i = 0; i < 2; i++) {
    const arch = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(0.96, 0.065, 8, 24, Math.PI)),
      goldMat
    );
    arch.position.y = 0.25;
    arch.rotation.y = (i * Math.PI) / 2;
    crownPivot.add(arch);
  }
  const apexOrb = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.18, 12, 12)), goldMat);
  apexOrb.position.y = 1.24;
  crownPivot.add(apexOrb);

  const apexCrossV = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.08, 0.42, 0.08)), goldMat);
  apexCrossV.position.y = 1.54;
  crownPivot.add(apexCrossV);

  const apexCrossH = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.28, 0.08, 0.08)), goldMat);
  apexCrossH.position.y = 1.62;
  crownPivot.add(apexCrossH);

  // Subtle glowing golden aura halo floating beneath the crown
  const crownAuraMat = trackMat(
    new THREE.MeshBasicMaterial({
      color: 0xfbbf24,
      transparent: true,
      opacity: 0.28,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
  );
  const crownAura = new THREE.Mesh(trackGeo(new THREE.RingGeometry(1.15, 1.85, 36)), crownAuraMat);
  crownAura.rotation.x = -Math.PI / 2;
  crownAura.position.set(0, 3.82, 0.32);
  group.add(crownAura);

  // --- Flanking Royal Braziers with Warm Animated Flames ---
  const flames: { outer: THREE.Mesh; core: THREE.Mesh; light: THREE.PointLight; phase: number }[] = [];
  const brazierSpots: [number, number, number][] = [
    [-5.3, 0.45, 2.2],
    [5.3, 0.45, 2.2],
    [-6.6, 0.0, 8.2],
    [6.6, 0.0, 8.2],
  ];
  for (let i = 0; i < brazierSpots.length; i++) {
    const [bx, by, bz] = brazierSpots[i];
    const stand = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.32, 0.56, 2.2, 8)), obsidianMat);
    stand.position.set(bx, by + 1.1, bz);
    group.add(stand);

    const bowl = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.78, 0.38, 0.52, 10)), antiqueGoldMat);
    bowl.position.set(bx, by + 2.38, bz);
    group.add(bowl);

    const outer = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.46, 1.25, 7)), flameOuterMat);
    outer.position.set(bx, by + 3.05, bz);
    group.add(outer);

    const core = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.24, 0.78, 6)), flameCoreMat);
    core.position.set(bx, by + 2.86, bz);
    group.add(core);

    const light = new THREE.PointLight(0xff9b38, i < 2 ? 12 : 7, 16, 1.8);
    light.position.set(bx, by + 3.6, bz);
    group.add(light);

    flames.push({ outer, core, light, phase: i * 1.7 });
  }

  // --- Dedicated Dramatic Throne Room Lights ---
  const royalSpot = new THREE.SpotLight(0xffe5ad, 110, 44, Math.PI * 0.28, 0.55, 1.35);
  royalSpot.position.set(0, 14.5, 5.5);
  royalSpot.target.position.set(0, 3.8, -1.3);
  group.add(royalSpot);
  group.add(royalSpot.target);

  const crownGlow = new THREE.PointLight(0xfbbf24, 10, 12, 1.6);
  crownGlow.position.set(0, 4.9, 1.1);
  group.add(crownGlow);

  const rearRim = new THREE.PointLight(0x6366f1, 18, 26, 1.5);
  rearRim.position.set(0, 8.2, -5.0);
  group.add(rearRim);

  const fillHemi = new THREE.HemisphereLight(0x312e4a, 0x1a0f12, 0.55);
  group.add(fillHemi);

  // --- Floating Golden Embers / Dust Motes ---
  const emberCount = 70;
  const emberPositions = new Float32Array(emberCount * 3);
  const emberSpeeds = new Float32Array(emberCount);
  const emberPhases = new Float32Array(emberCount);
  for (let i = 0; i < emberCount; i++) {
    emberPositions[i * 3] = (Math.random() - 0.5) * 20;
    emberPositions[i * 3 + 1] = 0.5 + Math.random() * 11.5;
    emberPositions[i * 3 + 2] = -4.5 + Math.random() * 14;
    emberSpeeds[i] = 0.28 + Math.random() * 0.45;
    emberPhases[i] = Math.random() * Math.PI * 2;
  }
  const emberGeo = trackGeo(new THREE.BufferGeometry());
  emberGeo.setAttribute('position', new THREE.BufferAttribute(emberPositions, 3));
  const emberMat = trackMat(
    new THREE.PointsMaterial({
      color: 0xfcd34d,
      size: 0.16,
      transparent: true,
      opacity: 0.78,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
  );
  const embers = new THREE.Points(emberGeo, emberMat);
  group.add(embers);

  return {
    group,
    update(elapsedSec: number, dt: number) {
      // Gentle royal levitation & slow majestic rotation of the golden crown
      crownPivot.position.y = crownBaseY + Math.sin(elapsedSec * 1.45) * 0.22;
      crownPivot.rotation.y += dt * 0.52;
      crownAura.scale.setScalar(1 + Math.sin(elapsedSec * 2.1) * 0.06);
      crownAuraMat.opacity = 0.24 + Math.sin(elapsedSec * 2.1) * 0.07;
      crownGlow.intensity = 9.5 + Math.sin(elapsedSec * 2.4) * 2.0;

      // Flickering braziers
      for (const f of flames) {
        const flick =
          Math.sin(elapsedSec * 11.5 + f.phase) * 0.12 +
          Math.sin(elapsedSec * 19.3 + f.phase * 1.7) * 0.06;
        f.outer.scale.set(1 - flick * 0.35, 1 + flick, 1 - flick * 0.35);
        f.core.scale.set(1 - flick * 0.25, 1 + flick * 0.85, 1 - flick * 0.25);
        f.light.intensity = 10 + flick * 18;
      }

      // Drifting golden embers
      const attr = emberGeo.attributes.position as THREE.BufferAttribute;
      const arr = attr.array as Float32Array;
      for (let i = 0; i < emberCount; i++) {
        const idx = i * 3;
        arr[idx + 1] += emberSpeeds[i] * dt;
        arr[idx] += Math.sin(elapsedSec * 0.9 + emberPhases[i]) * dt * 0.22;
        if (arr[idx + 1] > 12.2) {
          arr[idx + 1] = 0.5;
          arr[idx] = (Math.random() - 0.5) * 18;
        }
      }
      attr.needsUpdate = true;
    },
    dispose() {
      for (const g of disposableGeos) g.dispose();
      for (const m of disposableMats) m.dispose();
    },
  };
}
