import * as THREE from 'three';

export interface ForgeFactoryScene {
  group: THREE.Group;
  showcaseAnchor: THREE.Group;
  update: (elapsedSec: number, dt: number) => void;
  dispose: () => void;
}

export function buildForgeFactoryScene(): ForgeFactoryScene {
  const group = new THREE.Group();
  group.name = 'cobalt_forge_factory';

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

  // --- Materials ---
  const floorMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x15181f,
      roughness: 0.42,
      metalness: 0.48,
    })
  );
  const steelMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x262c36,
      roughness: 0.38,
      metalness: 0.78,
    })
  );
  const darkSteelMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x181c24,
      roughness: 0.48,
      metalness: 0.68,
    })
  );
  const hazardMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xd97706,
      roughness: 0.55,
      metalness: 0.25,
    })
  );
  const cobaltGlowMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x2563eb,
      emissiveIntensity: 1.4,
      roughness: 0.2,
      metalness: 0.3,
    })
  );
  const moltenMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xff7b00,
      emissive: 0xff5100,
      emissiveIntensity: 2.1,
      roughness: 0.25,
      metalness: 0.1,
    })
  );
  const moltenCoreMat = trackMat(
    new THREE.MeshBasicMaterial({
      color: 0xfef08a,
      transparent: true,
      opacity: 0.9,
    })
  );
  const holoRingMat = trackMat(
    new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.48,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
  );
  const weldTipMat = trackMat(
    new THREE.MeshBasicMaterial({
      color: 0x7dd3fc,
    })
  );

  // --- Foundry Floor & Recessed Lava Troughs ---
  const floor = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(56, 0.6, 50)), floorMat);
  floor.position.set(0, -0.3, 4);
  floor.receiveShadow = true;
  group.add(floor);

  // Back industrial bay wall
  const backWall = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(56, 26, 1.4)), darkSteelMat);
  backWall.position.set(0, 13, -7.8);
  group.add(backWall);

  // Vertical ribbed steel buttresses along back wall
  for (let i = -4; i <= 4; i++) {
    const rib = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.95, 24, 1.1)), steelMat);
    rib.position.set(i * 4.4, 12, -6.9);
    group.add(rib);
  }

  // Side walls framing the factory bay
  for (const sx of [-1, 1]) {
    const wall = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.5, 26, 50)), darkSteelMat);
    wall.position.set(sx * 19, 13, 4);
    group.add(wall);

    // Exhaust pipes running vertically on side bays
    for (let p = 0; p < 3; p++) {
      const pipe = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.55, 0.55, 22, 12)), steelMat);
      pipe.position.set(sx * 12.2, 11, -3.5 + p * 4.8);
      group.add(pipe);

      const collar = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.72, 0.72, 0.35, 12)), hazardMat);
      collar.position.set(sx * 12.2, 4.2, -3.5 + p * 4.8);
      group.add(collar);
    }
  }

  // --- Molten Smelting Channels flanking the Fabrication Platform ---
  const moltenMeshes: THREE.Mesh[] = [];
  for (const sx of [-1, 1]) {
    const channel = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.6, 0.14, 24)), moltenMat);
    channel.position.set(sx * 6.8, 0.05, 1.5);
    group.add(channel);
    moltenMeshes.push(channel);

    // Raised steel grates / curbs bordering molten channels
    for (const dx of [-1.45, 1.45]) {
      const curb = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.32, 0.34, 24.4)), darkSteelMat);
      curb.position.set(sx * 6.8 + dx, 0.17, 1.5);
      group.add(curb);
    }

    // Glowing vertical slag pour spout in the rear bay
    const crucible = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(1.35, 1.0, 2.2, 12)), steelMat);
    crucible.position.set(sx * 6.8, 7.6, -4.6);
    group.add(crucible);

    const stream = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.32, 0.44, 7.5, 10)), moltenMat);
    stream.position.set(sx * 6.8, 3.8, -4.2);
    group.add(stream);
    moltenMeshes.push(stream);

    const core = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.14, 0.22, 7.5, 8)), moltenCoreMat);
    core.position.set(sx * 6.8, 3.8, -4.18);
    group.add(core);
  }

  // --- Overhead Industrial Gantry & Factory Skylight Bars ---
  const gantryCross = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(26, 0.9, 1.4)), steelMat);
  gantryCross.position.set(0, 10.2, -1.2);
  group.add(gantryCross);

  for (const sx of [-9.4, 9.4]) {
    const leg = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.1, 10.6, 1.1)), steelMat);
    leg.position.set(sx, 5.3, -1.2);
    group.add(leg);

    const stripe = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.18, 0.6, 1.18)), hazardMat);
    stripe.position.set(sx, 1.2, -1.2);
    group.add(stripe);
  }

  // Glowing overhead blue bay light bars
  for (let i = -2; i <= 2; i++) {
    const bar = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.6, 0.16, 0.35)), cobaltGlowMat);
    bar.position.set(i * 4.2, 9.68, -1.2);
    group.add(bar);
  }

  // Massive furnace arch directly behind the assembly turntable
  const furnaceArch = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(5.6, 0.45, 12, 36, Math.PI)), steelMat);
  furnaceArch.position.set(0, 2.2, -5.8);
  group.add(furnaceArch);

  const archGlow = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(5.1, 0.12, 10, 36, Math.PI)), moltenMat);
  archGlow.position.set(0, 2.2, -5.65);
  group.add(archGlow);

  // Rear cooling core grille glowing deep furnace orange
  const corePlate = new THREE.Mesh(trackGeo(new THREE.CircleGeometry(4.9, 28, 0, Math.PI)), moltenMat);
  corePlate.position.set(0, 2.2, -6.25);
  group.add(corePlate);

  const louverGeo = trackGeo(new THREE.BoxGeometry(9.6, 0.35, 0.3));
  for (let i = 0; i < 6; i++) {
    const louver = new THREE.Mesh(louverGeo, darkSteelMat);
    louver.position.set(0, 2.8 + i * 0.72, -6.02);
    group.add(louver);
  }

  // --- Central Fabrication Turntable Platform ---
  const platformBase = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(3.75, 4.35, 0.65, 24)), darkSteelMat);
  platformBase.position.set(0, 0.325, 0.2);
  platformBase.receiveShadow = true;
  group.add(platformBase);

  const platformTop = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(3.25, 3.45, 0.28, 24)), steelMat);
  platformTop.position.set(0, 0.79, 0.2);
  platformTop.receiveShadow = true;
  group.add(platformTop);

  const platformTrim = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(3.32, 0.08, 10, 48)), cobaltGlowMat);
  platformTrim.rotation.x = Math.PI / 2;
  platformTrim.position.set(0, 0.94, 0.2);
  group.add(platformTrim);

  // Hazard rim segments around the turntable base
  for (let i = 0; i < 8; i++) {
    const ang = (i / 8) * Math.PI * 2;
    const lug = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.65, 0.32, 0.35)), i % 2 === 0 ? hazardMat : steelMat);
    lug.position.set(Math.sin(ang) * 3.88, 0.38, 0.2 + Math.cos(ang) * 3.88);
    lug.rotation.y = ang;
    group.add(lug);
  }

  // Rotating Holographic Blueprint Ring floating slightly above platform
  const holoRingOuter = new THREE.Mesh(trackGeo(new THREE.RingGeometry(2.55, 2.75, 40)), holoRingMat);
  holoRingOuter.rotation.x = -Math.PI / 2;
  holoRingOuter.position.set(0, 0.98, 0.2);
  group.add(holoRingOuter);

  const holoRingUpper = new THREE.Mesh(trackGeo(new THREE.RingGeometry(1.9, 2.04, 32)), holoRingMat);
  holoRingUpper.rotation.x = -Math.PI / 2;
  holoRingUpper.position.set(0, 5.15, 0.2);
  group.add(holoRingUpper);

  // Showcase anchor group (scaled up slightly for heroic inspection on the Forge anvil!)
  const showcaseAnchor = new THREE.Group();
  showcaseAnchor.position.set(0, 0.94, 0.2);
  showcaseAnchor.scale.setScalar(1.62);
  group.add(showcaseAnchor);

  // --- Dual Articulated Robotic Assembly / Welding Arms ---
  interface RobotArmRig {
    shoulder: THREE.Group;
    elbow: THREE.Group;
    weldGlow: THREE.PointLight;
    side: number;
  }
  const robotArms: RobotArmRig[] = [];
  for (const sx of [-1, 1]) {
    const pedestal = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.55, 0.72, 1.3, 10)), darkSteelMat);
    pedestal.position.set(sx * 4.5, 0.65, 1.35);
    group.add(pedestal);

    const shoulder = new THREE.Group();
    shoulder.position.set(sx * 4.5, 1.3, 1.35);
    group.add(shoulder);

    const upperArm = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.45, 2.7, 0.45)), hazardMat);
    upperArm.position.set(0, 1.35, 0);
    shoulder.add(upperArm);

    const joint = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.36, 0.36, 0.6, 10)), steelMat);
    joint.rotation.z = Math.PI / 2;
    joint.position.set(0, 2.7, 0);
    shoulder.add(joint);

    const elbow = new THREE.Group();
    elbow.position.set(0, 2.7, 0);
    shoulder.add(elbow);

    const foreArm = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.34, 2.35, 0.34)), steelMat);
    foreArm.position.set(0, 1.18, 0);
    elbow.add(foreArm);

    const nozzle = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.18, 0.55, 8)), weldTipMat);
    nozzle.position.set(0, 2.55, 0);
    elbow.add(nozzle);

    const weldGlow = new THREE.PointLight(0x60a5fa, 8, 9, 1.8);
    weldGlow.position.set(0, 2.75, 0);
    elbow.add(weldGlow);

    shoulder.rotation.z = sx * 0.45;
    elbow.rotation.z = sx * 1.15;
    robotArms.push({ shoulder, elbow, weldGlow, side: sx });
  }

  // --- Foundry Dramatic Lighting ---
  const heroSpot = new THREE.SpotLight(0xcbe8ff, 125, 42, Math.PI * 0.28, 0.52, 1.25);
  heroSpot.position.set(0, 12.8, 7.2);
  heroSpot.target.position.set(0, 2.7, 0.2);
  group.add(heroSpot);
  group.add(heroSpot.target);

  const furnaceLightL = new THREE.PointLight(0xff6b1a, 28, 22, 1.5);
  furnaceLightL.position.set(-6.8, 4.2, -1.6);
  group.add(furnaceLightL);

  const furnaceLightR = new THREE.PointLight(0xff6b1a, 28, 22, 1.5);
  furnaceLightR.position.set(6.8, 4.2, -1.6);
  group.add(furnaceLightR);

  const rearOrangeGlow = new THREE.PointLight(0xff4d00, 26, 26, 1.5);
  rearOrangeGlow.position.set(0, 5.2, -4.6);
  group.add(rearOrangeGlow);

  const cobaltRim = new THREE.PointLight(0x38bdf8, 16, 18, 1.6);
  cobaltRim.position.set(0, 4.6, 4.4);
  group.add(cobaltRim);

  const hemi = new THREE.HemisphereLight(0x334155, 0x2a1408, 0.58);
  group.add(hemi);

  // --- Floating Welding Sparks & Molten Foundry Embers ---
  const sparkCount = 95;
  const sparkPos = new Float32Array(sparkCount * 3);
  const sparkVelY = new Float32Array(sparkCount);
  const sparkPhase = new Float32Array(sparkCount);
  for (let i = 0; i < sparkCount; i++) {
    sparkPos[i * 3] = (Math.random() - 0.5) * 20;
    sparkPos[i * 3 + 1] = 0.4 + Math.random() * 11;
    sparkPos[i * 3 + 2] = -5 + Math.random() * 13;
    sparkVelY[i] = 0.45 + Math.random() * 1.1;
    sparkPhase[i] = Math.random() * Math.PI * 2;
  }
  const sparkGeo = trackGeo(new THREE.BufferGeometry());
  sparkGeo.setAttribute('position', new THREE.BufferAttribute(sparkPos, 3));
  const sparkMat = trackMat(
    new THREE.PointsMaterial({
      color: 0xfdba74,
      size: 0.16,
      transparent: true,
      opacity: 0.85,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
  );
  const sparks = new THREE.Points(sparkGeo, sparkMat);
  group.add(sparks);

  return {
    group,
    showcaseAnchor,
    update(elapsedSec: number, dt: number) {
      // Slow heroic turntable rotation of the showcased Cobalt-9 unit
      showcaseAnchor.rotation.y += dt * 0.45;
      holoRingOuter.scale.setScalar(1 + Math.sin(elapsedSec * 2.2) * 0.03);
      holoRingUpper.position.y = 5.15 + Math.sin(elapsedSec * 1.6) * 0.12;
      holoRingMat.opacity = 0.36 + Math.sin(elapsedSec * 2.4) * 0.1;

      // Molten glow breathing
      const heat = 1.9 + Math.sin(elapsedSec * 3.1) * 0.25;
      moltenMat.emissiveIntensity = heat;
      furnaceLightL.intensity = 26 + Math.sin(elapsedSec * 6.5) * 4;
      furnaceLightR.intensity = 26 + Math.sin(elapsedSec * 6.5 + 1.4) * 4;

      // Robotic assembly arms sweeping in and welding periodically
      for (const arm of robotArms) {
        const wave = Math.sin(elapsedSec * 1.15 + (arm.side > 0 ? Math.PI * 0.7 : 0));
        arm.shoulder.rotation.z = arm.side * (0.42 + wave * 0.12);
        arm.shoulder.rotation.x = Math.sin(elapsedSec * 0.85 + arm.side) * 0.16;
        arm.elbow.rotation.z = arm.side * (1.12 - wave * 0.18);
        const arc = Math.sin(elapsedSec * 18 + arm.side * 3.7) > 0.45 ? 14 : 3.5;
        arm.weldGlow.intensity = arc;
      }

      // Drifting sparks rising from the forge floor
      const attr = sparkGeo.attributes.position as THREE.BufferAttribute;
      const arr = attr.array as Float32Array;
      for (let i = 0; i < sparkCount; i++) {
        const idx = i * 3;
        arr[idx + 1] += sparkVelY[i] * dt;
        arr[idx] += Math.sin(elapsedSec * 1.4 + sparkPhase[i]) * dt * 0.35;
        if (arr[idx + 1] > 12.2) {
          arr[idx + 1] = 0.35;
          arr[idx] = (Math.random() - 0.5) * 19;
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
