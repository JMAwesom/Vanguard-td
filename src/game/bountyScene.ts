import * as THREE from 'three';

export interface BountyBackdrop {
  group: THREE.Group;
  update: (dt: number, elapsed: number) => void;
  dispose: () => void;
}

/**
 * Builds a live 3D Western Frontier Bounty Post & Gunslinger showcase backdrop
 * for the Contracts lobby tab.
 */
export function createBountyBackdrop(): BountyBackdrop {
  const group = new THREE.Group();

  // Warm dusk desert sky dome
  const skyGeo = new THREE.SphereGeometry(90, 24, 16);
  const skyMat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: {
      topColor: { value: new THREE.Color(0x1f1924) },
      midColor: { value: new THREE.Color(0x6b3524) },
      horizonColor: { value: new THREE.Color(0xd9823b) },
    },
    vertexShader: `
      varying vec3 vWorldPos;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform vec3 topColor;
      uniform vec3 midColor;
      uniform vec3 horizonColor;
      varying vec3 vWorldPos;
      void main() {
        float h = clamp((normalize(vWorldPos).y + 0.08) * 1.35, 0.0, 1.0);
        vec3 col = mix(horizonColor, midColor, smoothstep(0.0, 0.42, h));
        col = mix(col, topColor, smoothstep(0.38, 1.0, h));
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
  group.add(new THREE.Mesh(skyGeo, skyMat));

  // Dusty ground plane
  const groundMat = new THREE.MeshStandardMaterial({ color: 0x6e472b, roughness: 0.94, metalness: 0.04 });
  const ground = new THREE.Mesh(new THREE.CircleGeometry(46, 36), groundMat);
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  group.add(ground);

  // Subtle mesa silhouettes in the sunset distance
  const mesaMat = new THREE.MeshStandardMaterial({ color: 0x3b2218, roughness: 0.95 });
  for (const [mx, mz, sx, sy, sz] of [
    [-22, -26, 14, 7.5, 8],
    [18, -28, 18, 9.5, 10],
    [0, -34, 22, 6.2, 9],
  ]) {
    const mesa = new THREE.Mesh(new THREE.CylinderGeometry(sx * 0.42, sx * 0.62, sy, 6), mesaMat);
    mesa.position.set(mx, sy * 0.5 - 0.1, mz);
    mesa.scale.set(1, 1, sz / sx);
    group.add(mesa);
  }

  // Timber Bounty Post Board (slightly angled to frame the right-center nicely)
  const woodDark = new THREE.MeshStandardMaterial({ color: 0x3b2616, roughness: 0.88, metalness: 0.05 });
  const woodMid = new THREE.MeshStandardMaterial({ color: 0x5c3a21, roughness: 0.82, metalness: 0.05 });
  const parchmentMat = new THREE.MeshStandardMaterial({ color: 0xe6d3a7, roughness: 0.88 });
  const posterInk = new THREE.MeshStandardMaterial({ color: 0x2b1d12, roughness: 0.9 });
  const waxRed = new THREE.MeshStandardMaterial({ color: 0xb91c1c, emissive: 0x7f1d1d, emissiveIntensity: 0.25 });

  const boardGroup = new THREE.Group();
  boardGroup.position.set(1.8, 0, -2.5);
  boardGroup.rotation.y = -0.28;
  group.add(boardGroup);

  // Support posts + roof shingle overhang
  for (const px of [-2.4, 2.4]) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.36, 5.4, 0.36), woodDark);
    post.position.set(px, 2.7, 0);
    post.castShadow = true;
    boardGroup.add(post);
  }
  const boardPanel = new THREE.Mesh(new THREE.BoxGeometry(4.7, 2.85, 0.22), woodMid);
  boardPanel.position.set(0, 3.05, 0);
  boardPanel.castShadow = true;
  boardPanel.receiveShadow = true;
  boardGroup.add(boardPanel);

  // Slanted protective wooden awning
  const roof = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.22, 1.45), woodDark);
  roof.position.set(0, 5.15, 0.2);
  roof.rotation.x = 0.24;
  roof.castShadow = true;
  boardGroup.add(roof);

  // Pinned Wanted / Bounty Contract Posters
  const posterLayout = [
    [-1.4, 3.55, 0.06],
    [0.0, 3.45, -0.05],
    [1.38, 3.52, 0.08],
    [-0.95, 2.38, -0.04],
    [0.68, 2.35, 0.05],
  ];
  for (const [px, py, rz] of posterLayout) {
    const sheet = new THREE.Mesh(new THREE.BoxGeometry(0.96, 1.18, 0.04), parchmentMat);
    sheet.position.set(px, py, 0.14);
    sheet.rotation.z = rz;
    boardGroup.add(sheet);
    const portrait = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.44, 0.05), posterInk);
    portrait.position.set(px, py + 0.12, 0.155);
    portrait.rotation.z = rz;
    boardGroup.add(portrait);
    const seal = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.05, 8), waxRed);
    seal.rotation.x = Math.PI / 2;
    seal.position.set(px, py - 0.36, 0.165);
    boardGroup.add(seal);
  }

  // Hanging Oil Lantern on the Bounty Post
  const lanternPivot = new THREE.Group();
  lanternPivot.position.set(-2.4, 4.7, 0.55);
  boardGroup.add(lanternPivot);
  const lanternChain = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.55, 6), woodDark);
  lanternChain.position.y = -0.25;
  lanternPivot.add(lanternChain);
  const lanternGlowMat = new THREE.MeshStandardMaterial({
    color: 0xffd166,
    emissive: 0xff9f1c,
    emissiveIntensity: 2.2,
    roughness: 0.2,
  });
  const lanternBulb = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.12, 0.28, 8), lanternGlowMat);
  lanternBulb.position.y = -0.62;
  lanternPivot.add(lanternBulb);
  const lanternLight = new THREE.PointLight(0xffa94d, 4.2, 16, 1.4);
  lanternLight.position.y = -0.62;
  lanternPivot.add(lanternLight);

  // Gunslinger standing beside the Bounty Post (wide-brim hat, duster coat, revolver)
  const gs = new THREE.Group();
  gs.position.set(-2.35, 0, -0.5);
  gs.rotation.y = 0.48;
  group.add(gs);

  const coatMat = new THREE.MeshStandardMaterial({ color: 0x3d2518, roughness: 0.8 });
  const vestMat = new THREE.MeshStandardMaterial({ color: 0x1e1a18, roughness: 0.72 });
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xd9b08c, roughness: 0.6 });
  const brassMat = new THREE.MeshStandardMaterial({ color: 0xd4a03e, roughness: 0.35, metalness: 0.78 });
  const ironMat = new THREE.MeshStandardMaterial({ color: 0x3a3f47, roughness: 0.32, metalness: 0.82 });
  const scarfMat = new THREE.MeshStandardMaterial({ color: 0x9b2226, roughness: 0.85 });

  // Legs
  for (const lx of [-0.32, 0.32]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.5, 1.45, 0.5), vestMat);
    leg.position.set(lx, 0.72, 0);
    leg.castShadow = true;
    gs.add(leg);
  }
  const torsoPivot = new THREE.Group();
  torsoPivot.position.y = 2.08;
  gs.add(torsoPivot);

  const torso = new THREE.Mesh(new THREE.BoxGeometry(1.12, 1.28, 0.6), vestMat);
  torso.castShadow = true;
  torsoPivot.add(torso);
  // Duster coat flaps
  const dusterBack = new THREE.Mesh(new THREE.BoxGeometry(1.18, 2.0, 0.14), coatMat);
  dusterBack.position.set(0, -0.36, -0.34);
  dusterBack.rotation.x = 0.12;
  dusterBack.castShadow = true;
  torsoPivot.add(dusterBack);
  // Bandolier & Sheriff star badge
  const belt = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.16, 0.66), coatMat);
  belt.position.set(0, -0.45, 0);
  torsoPivot.add(belt);
  const badge = new THREE.Mesh(new THREE.OctahedronGeometry(0.11, 0), brassMat);
  badge.position.set(-0.28, 0.28, 0.34);
  torsoPivot.add(badge);
  const scarf = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.24, 0.68), scarfMat);
  scarf.position.set(0, 0.54, 0.02);
  torsoPivot.add(scarf);

  // Head + Wide-Brim Stetson Hat
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.68, 0.68), skinMat);
  head.position.y = 0.98;
  head.castShadow = true;
  torsoPivot.add(head);
  const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.84, 0.88, 0.08, 12), coatMat);
  brim.position.y = 1.32;
  brim.castShadow = true;
  torsoPivot.add(brim);
  const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.44, 0.42, 10), coatMat);
  crown.position.y = 1.54;
  crown.castShadow = true;
  torsoPivot.add(crown);
  const hatBand = new THREE.Mesh(new THREE.CylinderGeometry(0.445, 0.45, 0.08, 10), brassMat);
  hatBand.position.y = 1.38;
  torsoPivot.add(hatBand);

  // Left arm resting near hip, Right arm holding raised revolver
  const leftArm = new THREE.Mesh(new THREE.BoxGeometry(0.48, 1.05, 0.48), coatMat);
  leftArm.position.set(-0.82, 0.02, 0.08);
  leftArm.rotation.z = 0.16;
  torsoPivot.add(leftArm);

  const rightArmPivot = new THREE.Group();
  rightArmPivot.position.set(0.82, 0.42, 0);
  torsoPivot.add(rightArmPivot);
  const rightArm = new THREE.Mesh(new THREE.BoxGeometry(0.48, 1.05, 0.48), coatMat);
  rightArm.position.set(0, -0.42, 0);
  rightArmPivot.add(rightArm);
  // Revolver barrel
  const revolverBody = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.24, 0.42), ironMat);
  revolverBody.position.set(0, -0.82, 0.34);
  rightArmPivot.add(revolverBody);
  const revolverBarrel = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.56, 8), ironMat);
  revolverBarrel.rotation.x = Math.PI / 2;
  revolverBarrel.position.set(0, -0.76, 0.66);
  rightArmPivot.add(revolverBarrel);
  rightArmPivot.rotation.set(-0.72, -0.18, 0.1);

  // Warm sunset directional light & rim fill
  const sunLight = new THREE.DirectionalLight(0xffb570, 2.2);
  sunLight.position.set(-14, 12, 8);
  group.add(sunLight);
  const hemiLight = new THREE.HemisphereLight(0xf6bd60, 0x3d2518, 1.05);
  group.add(hemiLight);
  const rimLight = new THREE.DirectionalLight(0x8ecae6, 0.65);
  rimLight.position.set(12, 7, -10);
  group.add(rimLight);

  // Floating dust motes in the dusk sunbeams
  const dustCount = 56;
  const dustPositions = new Float32Array(dustCount * 3);
  for (let i = 0; i < dustCount; i++) {
    dustPositions[i * 3] = (Math.random() - 0.5) * 18;
    dustPositions[i * 3 + 1] = 0.5 + Math.random() * 6.5;
    dustPositions[i * 3 + 2] = (Math.random() - 0.5) * 10 - 2;
  }
  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPositions, 3));
  const dustMat = new THREE.PointsMaterial({ color: 0xffd166, size: 0.11, transparent: true, opacity: 0.55 });
  const dustPoints = new THREE.Points(dustGeo, dustMat);
  group.add(dustPoints);

  const update = (_dt: number, elapsed: number) => {
    // Gentle lantern sway & warm flame flicker
    lanternPivot.rotation.z = Math.sin(elapsed * 1.4) * 0.08;
    lanternLight.intensity = 3.9 + Math.sin(elapsed * 9.5) * 0.35 + Math.cos(elapsed * 17.0) * 0.2;
    lanternGlowMat.emissiveIntensity = 2.0 + Math.sin(elapsed * 11.0) * 0.25;
    // Gunslinger subtle idle breathing & coat sway
    torsoPivot.position.y = 2.08 + Math.sin(elapsed * 1.6) * 0.03;
    dusterBack.rotation.x = 0.12 + Math.sin(elapsed * 2.1) * 0.05;
    rightArmPivot.rotation.x = -0.72 + Math.sin(elapsed * 1.2) * 0.04;
    // Drift dust motes
    dustPoints.rotation.y = elapsed * 0.03;
  };

  const dispose = () => {
    group.traverse((obj) => {
      if ((obj as THREE.Mesh).geometry) (obj as THREE.Mesh).geometry.dispose();
      const mat = (obj as THREE.Mesh).material;
      if (Array.isArray(mat)) mat.forEach((m) => m.dispose());
      else if (mat) mat.dispose();
    });
  };

  return { group, update, dispose };
}
