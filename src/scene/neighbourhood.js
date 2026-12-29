import * as THREE from 'three';

function addBox(parent, w, h, d, x, y, z, mat, castShadow = true, receiveShadow = true) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.position.set(x, y, z);
  m.castShadow = castShadow;
  m.receiveShadow = receiveShadow;
  parent.add(m);
  return m;
}

// Builds the plot lawn, signature geometric compound wall with peach frames,
// slatted sliding gate, illuminated planter feature wall, road & trees.
export function buildNeighbourhood(mats) {
  const group = new THREE.Group();

  // Wide lush lawn ground plane
  const lawn = new THREE.Mesh(new THREE.PlaneGeometry(110, 110), mats.grass);
  lawn.rotation.x = -Math.PI / 2;
  lawn.position.y = -0.02;
  lawn.receiveShadow = true;
  group.add(lawn);

  // Plot perimeter paving / apron
  addBox(group, 10.6, 0.08, 15.6, 0.0, 0.01, -0.35, mats.concrete, false, true);

  // Front Asphalt Road + white lane stripes (matches elevation1/2/3!)
  addBox(group, 86, 0.1, 7.6, 0, -0.01, 11.4, mats.road, false, true);
  addBox(group, 86, 0.11, 0.12, 0, -0.005, 8.2, mats.whitePlaster, false, false);
  addBox(group, 86, 0.11, 0.12, 0, -0.005, 11.4, mats.whitePlaster, false, false);
  // Scored Concrete Entry Ramp (4 bays + flush metal gate guide track per elevation2/3!)
  addBox(group, 4.4, 0.12, 1.5, -1.8, 0.04, 7.6, mats.concrete, false, true);
  [-2.9, -1.8, -0.7].forEach((rx) => {
    addBox(group, 0.03, 0.13, 1.48, rx, 0.045, 7.6, mats.warmGrey, false, false);
  });
  addBox(group, 4.8, 0.04, 0.08, -2.35, 0.1, 6.85, mats.metalGate, false, false);
  // Raised Concrete Sidewalk with scored expansion joints in front of planter wall
  addBox(group, 4.8, 0.18, 1.2, 2.7, 0.08, 7.45, mats.concrete, false, true);
  [1.45, 2.7, 3.95].forEach((sx) => {
    addBox(group, 0.03, 0.19, 1.18, sx, 0.085, 7.45, mats.warmGrey, false, false);
  });

  // ── Left Compound Wall with Recessed Grey Panels & Peach Accent Frames (elevation1/3!) ──
  addBox(group, 0.28, 1.85, 14.2, -4.98, 0.92, -0.2, mats.whitePlaster);
  const panelZ = [4.9, 1.9, -1.1, -4.1];
  panelZ.forEach((pz, idx) => {
    // Grey framed recessed box with subtle diagonal X-groove accent (elevation1/3!)
    addBox(group, 0.36, 1.32, 2.15, -4.98, 1.05, pz, mats.warmGrey);
    addBox(group, 0.4, 0.88, 1.68, -4.98, 1.05, pz, mats.concrete);
    const diag1 = addBox(group, 0.02, 0.03, 1.82, -5.19, 1.05, pz, mats.warmGrey, false, false);
    diag1.rotation.x = 0.48;
    const diag2 = addBox(group, 0.02, 0.03, 1.82, -5.19, 1.05, pz, mats.warmGrey, false, false);
    diag2.rotation.x = -0.48;
    // Warm peach upside-down U accent frame on top of wall
    if (idx < 3) {
      addBox(group, 0.18, 0.85, 0.18, -4.98, 2.15, pz + 0.6, mats.peachAccent);
      addBox(group, 0.18, 0.85, 0.18, -4.98, 2.15, pz - 0.85, mats.peachAccent);
      addBox(group, 0.2, 0.18, 1.63, -4.98, 2.55, pz - 0.12, mats.peachAccent);
    }
    // Exterior warm hourglass sconce with soft up-down light cones between panels (elevation1/3!)
    if (idx < 3) {
      const sz = pz - 1.48;
      addBox(group, 0.08, 0.22, 0.12, -5.16, 1.05, sz, mats.sconceGlow, false, false);
      const uC = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.72, 12, 1, true), mats.sconceCone);
      uC.rotation.x = Math.PI;
      uC.position.set(-5.18, 1.48, sz);
      uC.scale.x = 0.22;
      group.add(uC);
      const dC = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.72, 12, 1, true), mats.sconceCone);
      dC.position.set(-5.18, 0.62, sz);
      dC.scale.x = 0.22;
      group.add(dC);
    }
  });

  // Lavender / purple ornamental border shrubs lining the outer base of left compound wall (elevation1/3!)
  for (let i = 0; i < 16; i++) {
    const lx = -5.45 - (i % 2) * 0.14;
    const lz = -6.2 + i * 0.85;
    const tuft = new THREE.Mesh(
      new THREE.DodecahedronGeometry(0.16 + (i % 3) * 0.03, 0),
      i % 2 === 0 ? mats.lavender : mats.foliageLight
    );
    tuft.position.set(lx, 0.14, lz);
    group.add(tuft);
  }

  // Front-left gate corner pier
  addBox(group, 0.48, 2.25, 0.48, -4.95, 1.12, 6.85, mats.whitePlaster);

  // Two-Leaf Slatted Grey Sliding Gate (front-left carport entry, matching elevation2/3!)
  const gateY = 0.98;
  addBox(group, 4.75, 0.08, 0.08, -2.35, 1.85, 6.85, mats.metalGate);
  addBox(group, 4.75, 0.08, 0.08, -2.35, 0.18, 6.85, mats.metalGate);
  // Center vertical meeting stiles dividing left & right leaves
  addBox(group, 0.09, 1.76, 0.1, -2.4, gateY, 6.85, mats.charcoal);
  addBox(group, 0.09, 1.76, 0.1, -2.28, gateY, 6.85, mats.charcoal);
  // Outer vertical frame stiles
  addBox(group, 0.09, 1.76, 0.1, -4.72, gateY, 6.85, mats.charcoal);
  addBox(group, 0.09, 1.76, 0.1, 0.0, gateY, 6.85, mats.charcoal);
  for (let i = 0; i < 28; i++) {
    const sx = -4.6 + i * 0.165;
    if (Math.abs(sx + 2.34) < 0.09) continue;
    addBox(group, 0.06, 1.72, 0.06, sx, gateY, 6.85, mats.metalGate);
  }

  // ── Front-Right Compound & Illuminated Planter Feature Wall (elevation2/3 hero!) ──
  addBox(group, 4.8, 2.15, 0.34, 2.55, 1.07, 6.85, mats.stoneClad);
  // Asymmetrical dark charcoal L-frame around planter box (elevation2!)
  addBox(group, 3.35, 1.78, 0.22, 2.82, 0.92, 7.05, mats.charcoal);
  addBox(group, 0.38, 2.25, 0.26, 4.35, 1.12, 7.04, mats.charcoal);
  // White inner backlit planter panel
  addBox(group, 2.45, 1.32, 0.14, 2.75, 0.85, 7.15, mats.whitePlaster);
  // Three slender recessed bronze light channels + warm glow wash cones
  [-0.7, 0.0, 0.7].forEach((ox) => {
    addBox(group, 0.08, 1.04, 0.06, 2.75 + ox, 0.88, 7.22, mats.brass, false, false);
    addBox(group, 0.04, 0.98, 0.07, 2.75 + ox, 0.88, 7.23, mats.sconceGlow, false, false);
    const glowWash = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 1.15), mats.sconceCone);
    glowWash.position.set(2.75 + ox, 0.88, 7.24);
    group.add(glowWash);
  });
  // Peach coping bar across right compound wall
  addBox(group, 5.1, 0.18, 0.44, 2.6, 2.18, 6.85, mats.peachAccent);
  // Right boundary pier
  addBox(group, 0.38, 2.25, 0.48, 4.98, 1.12, 6.85, mats.whitePlaster);
  // Rear & right perimeter walls
  addBox(group, 0.24, 1.85, 14.0, 4.98, 0.92, -0.2, mats.whitePlaster);
  addBox(group, 10.2, 1.85, 0.24, 0.0, 0.92, -7.2, mats.whitePlaster);

  // Two symmetrical flanking corner fan palms + layered orange/pink flowering bed (elevation2/3!)
  [1.08, 4.42].forEach((px) => {
    const palmLeaf = new THREE.Mesh(new THREE.DodecahedronGeometry(0.36, 1), mats.foliageLight);
    palmLeaf.scale.set(1.1, 0.85, 0.9);
    palmLeaf.position.set(px, 0.42, 7.36);
    palmLeaf.castShadow = true;
    group.add(palmLeaf);
  });
  const shrubPositions = [
    [1.75, 0.24, 7.38, mats.foliage],
    [2.15, 0.22, 7.46, mats.flowerOrange],
    [2.48, 0.26, 7.38, mats.foliageLight],
    [2.78, 0.22, 7.46, mats.flowerPink],
    [3.12, 0.24, 7.38, mats.foliage],
    [3.48, 0.22, 7.46, mats.flowerOrange],
    [3.82, 0.24, 7.38, mats.foliageLight],
  ];
  shrubPositions.forEach(([x, y, z, fMat]) => {
    const shrub = new THREE.Mesh(new THREE.DodecahedronGeometry(0.22, 0), fMat);
    shrub.position.set(x, y, z);
    shrub.castShadow = true;
    group.add(shrub);
  });

  // Hanging greenery bar at top of planter feature
  for (let i = 0; i < 7; i++) {
    const leaf = new THREE.Mesh(
      new THREE.DodecahedronGeometry(0.14, 0),
      i % 2 === 0 ? mats.foliageLight : mats.foliage
    );
    leaf.position.set(1.75 + i * 0.34, 1.56, 7.22);
    group.add(leaf);
  }

  // Stylized Hedge Rows lining the estate (matches elevation1 green hedge lines!)
  const hedgeMat = mats.foliage;
  addBox(group, 18, 1.15, 0.85, -14.5, 0.55, -1.5, hedgeMat);
  addBox(group, 18, 1.15, 0.85, 14.5, 0.55, -1.5, hedgeMat);
  addBox(group, 12, 1.05, 0.7, -11.5, 0.5, 7.1, hedgeMat);
  addBox(group, 12, 1.05, 0.7, 11.5, 0.5, 7.1, hedgeMat);

  // Subtle background architectural trees (Instanced-style lightweight geometry)
  const treeCoords = [
    [-9.5, -5.5, 1.15],
    [-11.2, 1.5, 0.9],
    [9.8, -4.8, 1.25],
    [11.5, 2.2, 0.95],
    [-3.5, -11.5, 1.3],
    [4.5, -12.2, 1.05],
  ];
  treeCoords.forEach(([x, z, s]) => {
    const trunk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.14 * s, 0.2 * s, 2.2 * s, 8),
      mats.woodDark
    );
    trunk.position.set(x, 1.1 * s, z);
    trunk.castShadow = true;
    group.add(trunk);

    const crown = new THREE.Mesh(
      new THREE.DodecahedronGeometry(1.45 * s, 1),
      mats.foliage
    );
    crown.position.set(x, 3.0 * s, z);
    crown.castShadow = true;
    group.add(crown);
  });

  return group;
}
