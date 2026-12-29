import * as THREE from 'three';

// Shared helper to create procedural textures for interior rooms (zero external images!)
function makeTex(size, drawFn, rx = 1, ry = 1) {
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');
  drawFn(ctx, size);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = THREE.RepeatWrapping;
  t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(rx, ry);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

function addBox(parent, w, h, d, x, y, z, mat, cast = true, recv = true) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.position.set(x, y, z);
  m.castShadow = cast;
  m.receiveShadow = recv;
  parent.add(m);
  return m;
}

function addCeilingFan(parent, x, y, z, matBody, matBlade) {
  const fan = new THREE.Group();
  fan.position.set(x, y, z);
  const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.36, 10), matBody);
  rod.position.y = -0.18;
  fan.add(rod);
  const canopy = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.06, 0.08, 12), matBody);
  canopy.position.y = -0.04;
  fan.add(canopy);
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.07, 16), matBody);
  hub.position.y = -0.37;
  fan.add(hub);
  for (let i = 0; i < 3; i++) {
    const pivot = new THREE.Group();
    pivot.rotation.y = (i * Math.PI * 2) / 3;
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.015, 0.11), matBlade);
    blade.position.set(0.38, -0.37, 0);
    blade.castShadow = true;
    pivot.add(blade);
    fan.add(pivot);
  }
  parent.add(fan);
  return fan;
}

function addBarredWindow(parent, w, h, x, y, z, rotY, frameMat, glassMat, curtainMat, hasCurtains = true) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  g.rotation.y = rotY;
  // Outer aluminum frame
  addBox(g, w + 0.1, 0.08, 0.12, 0, h / 2, 0, frameMat, true, true);
  addBox(g, w + 0.1, 0.08, 0.12, 0, -h / 2, 0, frameMat, true, true);
  addBox(g, 0.08, h + 0.08, 0.12, -w / 2, 0, 0, frameMat, true, true);
  addBox(g, 0.08, h + 0.08, 0.12, w / 2, 0, 0, frameMat, true, true);
  // Center sliding mullion
  addBox(g, 0.05, h, 0.08, 0, 0, 0, frameMat, false, false);
  // Slim horizontal Indian safety bars
  const barCount = Math.max(3, Math.floor(h / 0.22));
  for (let i = 1; i < barCount; i++) {
    const by = -h / 2 + (i * h) / barCount;
    addBox(g, w - 0.04, 0.016, 0.016, 0, by, 0.03, frameMat, false, false);
  }
  // Sky / daylight glowing glass plane behind bars
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.04, h - 0.04), glassMat);
  glass.position.z = -0.025;
  g.add(glass);

  // Subtle side sheer curtains
  if (hasCurtains) {
    addBox(g, 0.24, h + 0.72, 0.07, -w / 2 - 0.12, -0.22, 0.09, curtainMat, false, true);
    addBox(g, 0.24, h + 0.72, 0.07, w / 2 + 0.12, -0.22, 0.09, curtainMat, false, true);
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, w + 0.75, 8), frameMat);
    rod.rotation.z = Math.PI / 2;
    rod.position.set(0, h / 2 + 0.16, 0.1);
    g.add(rod);
  }
  parent.add(g);
  return glass;
}

function addGroovedDoor(parent, w, h, x, y, z, rotY, woodMat, metalMat) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  g.rotation.y = rotY;
  // Door frame
  addBox(g, w + 0.14, h + 0.08, 0.12, 0, h / 2, 0, woodMat, true, true);
  // Door leaf slightly recessed
  const leaf = addBox(g, w, h, 0.05, 0, h / 2, 0.04, woodMat, true, true);
  // Horizontal inlay grooves matching elevation2.jpeg doors
  for (let i = 1; i <= 4; i++) {
    addBox(g, w - 0.12, 0.015, 0.01, 0, (i * h) / 5.2, 0.068, metalMat, false, false);
  }
  // Lever handle
  addBox(g, 0.14, 0.028, 0.05, w / 2 - 0.14, 1.0, 0.085, metalMat, false, false);
  parent.add(g);
  return leaf;
}

function addCoveCeiling(parent, w, d, h, ceilMat, ledMat) {
  // Top slab
  addBox(parent, w + 0.2, 0.12, d + 0.2, 0, h + 0.06, 0, ceilMat, false, true);
  // Perimeter drop soffit
  const rim = 0.55;
  addBox(parent, w, 0.14, rim, 0, h - 0.07, -d / 2 + rim / 2, ceilMat, false, true);
  addBox(parent, w, 0.14, rim, 0, h - 0.07, d / 2 - rim / 2, ceilMat, false, true);
  addBox(parent, rim, 0.14, d - rim * 2, -w / 2 + rim / 2, h - 0.07, 0, ceilMat, false, true);
  addBox(parent, rim, 0.14, d - rim * 2, w / 2 - rim / 2, h - 0.07, 0, ceilMat, false, true);
  // Subtle warm cove LED strip inside drop
  addBox(parent, w - rim * 2, 0.025, 0.03, 0, h - 0.02, -d / 2 + rim + 0.02, ledMat, false, false);
  addBox(parent, w - rim * 2, 0.025, 0.03, 0, h - 0.02, d / 2 - rim - 0.02, ledMat, false, false);
  // Recessed round LED downlights
  const positions = [
    [-w * 0.28, -d * 0.28],
    [w * 0.28, -d * 0.28],
    [-w * 0.28, d * 0.28],
    [w * 0.28, d * 0.28],
  ];
  positions.forEach(([lx, lz]) => {
    const spot = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.02, 12), ledMat);
    spot.position.set(lx, h - 0.142, lz);
    parent.add(spot);
  });
}

function addSwitchboard(parent, x, y, z, rotY = 0) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  g.rotation.y = rotY;
  addBox(g, 0.24, 0.11, 0.02, 0, 0, 0, new THREE.MeshStandardMaterial({ color: 0xf4f1ec, roughness: 0.4 }), false, false);
  parent.add(g);
}

// Creates shared procedural PBR material library for all 3D interior rooms
function createInteriorMaterials() {
  const vitrifiedTex = makeTex(512, (ctx, s) => {
    ctx.fillStyle = '#cfc5b6';
    ctx.fillRect(0, 0, s, s);
    const cell = s / 2;
    const cols = ['#dfd7ca', '#dad1c2', '#dcd3c5', '#d7cebf'];
    for (let y = 0; y < 2; y++) {
      for (let x = 0; x < 2; x++) {
        ctx.fillStyle = cols[y * 2 + x];
        ctx.fillRect(x * cell + 3, y * cell + 3, cell - 6, cell - 6);
      }
    }
  }, 5, 5);

  const oakTex = makeTex(512, (ctx, s) => {
    ctx.fillStyle = '#9a744e';
    ctx.fillRect(0, 0, s, s);
    const planks = 8;
    const ph = s / planks;
    for (let i = 0; i < planks; i++) {
      const shade = 140 + ((i * 23) % 32);
      ctx.fillStyle = `rgb(${shade}, ${shade - 34}, ${shade - 66})`;
      ctx.fillRect(0, i * ph + 2, s, ph - 3);
      ctx.fillStyle = 'rgba(0,0,0,0.06)';
      ctx.fillRect(0, i * ph + ph * 0.45, s, 2);
    }
  }, 3, 4);

  const plasterTex = makeTex(256, (ctx, s) => {
    ctx.fillStyle = '#9d958c';
    ctx.fillRect(0, 0, s, s);
    let seed = 11;
    const r = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
    for (let i = 0; i < 4000; i++) {
      ctx.fillStyle = r() > 0.5 ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)';
      ctx.fillRect(r() * s, r() * s, 8 + r() * 14, 8 + r() * 14);
    }
  }, 2, 2);

  const outdoorTileTex = makeTex(512, (ctx, s) => {
    ctx.fillStyle = '#5e5e5c';
    ctx.fillRect(0, 0, s, s);
    const cell = s / 2;
    for (let y = 0; y < 2; y++) {
      for (let x = 0; x < 2; x++) {
        ctx.fillStyle = (x + y) % 2 === 0 ? '#787876' : '#70706e';
        ctx.fillRect(x * cell + 3, y * cell + 3, cell - 6, cell - 6);
      }
    }
  }, 4, 4);

  return {
    wallCream: new THREE.MeshStandardMaterial({ color: 0xeee8de, roughness: 0.9 }),
    wallAccentGrey: new THREE.MeshStandardMaterial({ map: plasterTex, color: 0xa69e94, roughness: 0.92 }),
    wallBathTile: new THREE.MeshStandardMaterial({ color: 0xc2c8c9, roughness: 0.35 }),
    ceiling: new THREE.MeshStandardMaterial({ color: 0xf6f3ee, roughness: 0.92 }),
    floorTile: new THREE.MeshStandardMaterial({ map: vitrifiedTex, roughness: 0.32, metalness: 0.05 }),
    floorOak: new THREE.MeshStandardMaterial({ map: oakTex, roughness: 0.42, metalness: 0.04 }),
    floorTerrace: new THREE.MeshStandardMaterial({ map: outdoorTileTex, roughness: 0.78 }),
    baseboard: new THREE.MeshStandardMaterial({ color: 0x7a6552, roughness: 0.6 }),
    woodWalnut: new THREE.MeshStandardMaterial({ color: 0x563925, roughness: 0.5 }),
    woodOak: new THREE.MeshStandardMaterial({ color: 0xa67f58, roughness: 0.55 }),
    laminateTaupe: new THREE.MeshStandardMaterial({ color: 0x9b8c7c, roughness: 0.48 }),
    graniteBlack: new THREE.MeshStandardMaterial({ color: 0x1d1e20, roughness: 0.16, metalness: 0.25 }),
    marbleWhite: new THREE.MeshStandardMaterial({ color: 0xf2eee7, roughness: 0.25, metalness: 0.08 }),
    sofaFabric: new THREE.MeshStandardMaterial({ color: 0xcfbc9b, roughness: 0.92 }),
    cushionPeach: new THREE.MeshStandardMaterial({ color: 0xc77d5c, roughness: 0.88 }),
    linenWhite: new THREE.MeshStandardMaterial({ color: 0xf2ede4, roughness: 0.88 }),
    rugWoven: new THREE.MeshStandardMaterial({ color: 0xb9aa94, roughness: 0.96 }),
    metalDark: new THREE.MeshStandardMaterial({ color: 0x35373a, roughness: 0.38, metalness: 0.72 }),
    metalSteel: new THREE.MeshStandardMaterial({ color: 0xcad0d5, roughness: 0.24, metalness: 0.85 }),
    brass: new THREE.MeshStandardMaterial({ color: 0xdfb982, roughness: 0.26, metalness: 0.85 }),
    peachBand: new THREE.MeshStandardMaterial({ color: 0xd99b6a, roughness: 0.7 }),
    charcoal: new THREE.MeshStandardMaterial({ color: 0x45413d, roughness: 0.88 }),
    foliage: new THREE.MeshStandardMaterial({ color: 0x4a7038, roughness: 0.8 }),
    glassRail: new THREE.MeshPhysicalMaterial({
      color: 0xc8dce8,
      transparent: true,
      opacity: 0.32,
      roughness: 0.08,
      side: THREE.DoubleSide,
    }),
    windowSky: new THREE.MeshBasicMaterial({ color: 0xfff0d1 }),
    ledWarm: new THREE.MeshBasicMaterial({ color: 0xffe6b8 }),
  };
}

// Builds a complete, navigable 3D scene for the requested room ID (matched to floor plan.png)
export function buildRoomInteriorScene(roomId) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x120f0d);
  const mats = createInteriorMaterials();
  const fans = [];

  // Shared 3-point + live movable Sun light
  const hemi = new THREE.HemisphereLight(0xfff4e4, 0x6b5c4d, 0.92);
  scene.add(hemi);

  const sunLight = new THREE.DirectionalLight(0xffdfaf, 2.0);
  sunLight.position.set(-5, 3.6, -4);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.set(1024, 1024);
  sunLight.shadow.bias = -0.0005;
  scene.add(sunLight);

  const warmFill = new THREE.PointLight(0xffcf8b, 1.35, 11, 1.6);
  warmFill.position.set(0, 2.65, 0);
  scene.add(warmFill);

  const roomGroup = new THREE.Group();
  scene.add(roomGroup);

  let defaultCam = { pos: [0, 1.58, 2.1], target: [0, 1.15, -1.2], fov: 56 };
  const H = 3.05;

  function buildShell(w, d, floorMat) {
    // Floor + baseboard
    addBox(roomGroup, w, 0.12, d, 0, -0.06, 0, floorMat, false, true);
    // Back (-Z), Front (+Z), Left (-X), Right (+X) walls
    addBox(roomGroup, w, H, 0.14, 0, H / 2, -d / 2 - 0.07, mats.wallCream, false, true);
    addBox(roomGroup, w, H, 0.14, 0, H / 2, d / 2 + 0.07, mats.wallCream, false, true);
    addBox(roomGroup, 0.14, H, d, -w / 2 - 0.07, H / 2, 0, mats.wallCream, false, true);
    addBox(roomGroup, 0.14, H, d, w / 2 + 0.07, H / 2, 0, mats.wallCream, false, true);
    // Baseboard trim
    addBox(roomGroup, w, 0.1, 0.03, 0, 0.05, -d / 2 + 0.015, mats.baseboard, false, true);
    addBox(roomGroup, 0.03, 0.1, d, -w / 2 + 0.015, 0.05, 0, mats.baseboard, false, true);
    addBox(roomGroup, 0.03, 0.1, d, w / 2 - 0.015, 0.05, 0, mats.baseboard, false, true);
    addCoveCeiling(roomGroup, w, d, H, mats.ceiling, mats.ledWarm);
  }

  // ────────────────────────────────────────────────
  // 1. HALL & LIVING (20'-9" x 15'-0") + STAIR & POOJA
  // ────────────────────────────────────────────────
  if (roomId === 'hall' || roomId === 'pooja') {
    const W = 4.57; // Exact CAD: 15'-0" width
    const D = 6.32; // Exact CAD: 20'-9" total Hall + Stair depth
    buildShell(W, D, mats.floorTile);

    // L-shaped Sofa along Left wall & Front return (exact floor plan yellow sofa!)
    addBox(roomGroup, 0.9, 0.42, 2.85, -W / 2 + 0.52, 0.21, 0.65, mats.sofaFabric);
    addBox(roomGroup, 0.2, 0.84, 2.85, -W / 2 + 0.16, 0.42, 0.65, mats.sofaFabric);
    addBox(roomGroup, 1.9, 0.42, 0.9, -W / 2 + 1.45, 0.21, 1.65, mats.sofaFabric);
    addBox(roomGroup, 1.9, 0.84, 0.2, -W / 2 + 1.45, 0.42, 2.02, mats.sofaFabric);
    // Pillows
    addBox(roomGroup, 0.14, 0.32, 0.42, -W / 2 + 0.36, 0.58, 0.05, mats.cushionPeach);
    addBox(roomGroup, 0.14, 0.32, 0.42, -W / 2 + 0.36, 0.58, 0.72, mats.linenWhite);
    addBox(roomGroup, 0.42, 0.32, 0.14, -W / 2 + 1.5, 0.58, 1.82, mats.cushionPeach);

    // Woven Rug + Walnut Coffee Table + Brass decor
    addBox(roomGroup, 2.3, 0.018, 2.0, -0.75, 0.01, 0.5, mats.rugWoven, false, true);
    addBox(roomGroup, 1.15, 0.36, 0.68, -0.75, 0.18, 0.5, mats.woodWalnut);
    addBox(roomGroup, 0.34, 0.03, 0.22, -0.75, 0.375, 0.5, mats.brass);

    // Barred Sliding Window on RIGHT wall ONLY (C9–C12) — LEFT wall (C8–C11) is SOLID (shared with Kitchen!)
    addBarredWindow(roomGroup, 1.65, 1.28, W / 2 - 0.02, 1.65, 0.25, -Math.PI / 2, mats.metalDark, mats.windowSky, mats.linenWhite);
    // Front wall (C11–C12): horizontal window behind sofa return + Main Entrance Door near C12 corner
    addBarredWindow(roomGroup, 1.5, 1.2, -0.9, 1.62, D / 2 - 0.02, Math.PI, mats.metalDark, mats.windowSky, mats.linenWhite);
    addGroovedDoor(roomGroup, 1.02, 2.15, W / 2 - 0.85, 0, D / 2 - 0.02, Math.PI, mats.woodWalnut, mats.brass);

    // Rear-right U-shaped White Concrete Staircase with Dark Granite Treads
    for (let i = 0; i < 8; i++) {
      addBox(roomGroup, 1.05, 0.16, 0.28, 0.1 + i * 0.28, 0.08 + i * 0.17, -D / 2 + 0.65, mats.ceiling);
      addBox(roomGroup, 1.08, 0.03, 0.3, 0.1 + i * 0.28, 0.17 + i * 0.17, -D / 2 + 0.65, mats.graniteBlack);
    }
    // Mid-landing slab
    addBox(roomGroup, 1.25, 0.16, 1.45, W / 2 - 0.64, 1.42, -D / 2 + 0.72, mats.ceiling);
    addBox(roomGroup, 1.25, 0.03, 1.45, W / 2 - 0.64, 1.52, -D / 2 + 0.72, mats.graniteBlack);
    // SS & glass balustrade along stair
    addBox(roomGroup, 2.15, 0.85, 0.04, 0.85, 1.25, -D / 2 + 1.15, mats.glassRail, false, false);
    addBox(roomGroup, 2.2, 0.04, 0.05, 0.85, 1.7, -D / 2 + 1.15, mats.metalSteel);

    // Backlit Marble Pooja Mandir tucked underneath landing
    addBox(roomGroup, 1.0, 1.28, 0.62, W / 2 - 0.72, 0.64, -D / 2 + 0.38, mats.marbleWhite);
    addBox(roomGroup, 0.82, 0.92, 0.04, W / 2 - 0.72, 0.76, -D / 2 + 0.1, mats.ledWarm, false, false);
    const diya = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.04, 0.16, 12), mats.brass);
    diya.position.set(W / 2 - 0.72, 0.42, -D / 2 + 0.45);
    roomGroup.add(diya);

    // Rear-left bedroom passage door
    addGroovedDoor(roomGroup, 0.9, 2.1, -1.55, 0, -D / 2 + 0.02, 0, mats.woodWalnut, mats.metalSteel);
    addSwitchboard(roomGroup, -0.82, 1.28, -D / 2 + 0.02);

    fans.push(addCeilingFan(roomGroup, -0.4, H - 0.14, 0.3, mats.ceiling, mats.ceiling));
    defaultCam =
      roomId === 'pooja'
        ? { pos: [0.4, 1.48, 0.85], target: [1.85, 1.05, -2.5], fov: 50 }
        : { pos: [1.45, 1.52, 2.65], target: [-0.25, 1.18, -1.6], fov: 58 };
  }

  // ────────────────────────────────────────────────
  // 2. MODULAR KITCHEN (14'-8" x 12'-6")
  // ────────────────────────────────────────────────
  else if (roomId === 'kitchen') {
    const W = 3.81; // Exact CAD: 12'-6" width
    const D = 4.47; // Exact CAD: 14'-8" depth
    buildShell(W, D, mats.floorTile);

    // EXACT FLOOR PLAN ORIENTATION (looking toward Front Sink Window at -Z):
    // RIGHT wall (+X) = Outer Left Wall (C7–C10): Utility Door, Fridge, Gas Hob, Chimney & Left Window
    // LEFT wall (-X)  = Solid Partition Wall (C8–C11) shared with Hall Sofa
    addBox(roomGroup, 0.66, 0.88, 3.25, W / 2 - 0.34, 0.44, -0.45, mats.laminateTaupe);
    addBox(roomGroup, 0.7, 0.045, 3.28, W / 2 - 0.34, 0.9, -0.45, mats.graniteBlack);
    addBox(roomGroup, W - 0.12, 0.88, 0.68, 0.0, 0.44, -D / 2 + 0.35, mats.laminateTaupe);
    addBox(roomGroup, W - 0.08, 0.045, 0.72, 0.0, 0.9, -D / 2 + 0.35, mats.graniteBlack);

    // Light oak overhead cabinets on Outer wall (right side when facing front)
    addBox(roomGroup, 0.38, 0.76, 1.15, W / 2 - 0.2, 2.02, 0.72, mats.woodOak);
    addBox(roomGroup, 0.38, 0.76, 0.9, W / 2 - 0.2, 2.02, -1.45, mats.woodOak);
    addBox(roomGroup, 0.06, 0.02, 1.1, W / 2 - 0.25, 1.63, 0.72, mats.ledWarm, false, false);

    // Gas Hob + Black Chimney on Outer wall
    addBox(roomGroup, 0.46, 0.04, 0.68, W / 2 - 0.34, 0.94, 0.05, mats.graniteBlack);
    addBox(roomGroup, 0.48, 0.12, 0.64, W / 2 - 0.26, 1.72, 0.05, mats.metalDark);
    addBox(roomGroup, 0.24, 0.95, 0.24, W / 2 - 0.16, 2.25, 0.05, mats.metalDark);

    // Stainless Steel Double-Door Fridge beside C7 Utility Door (near-right when facing front)
    addBox(roomGroup, 0.72, 1.78, 0.72, W / 2 - 0.38, 0.89, 1.52, mats.metalSteel);
    addGroovedDoor(roomGroup, 0.84, 2.1, W / 2 - 0.02, 0, 2.1, -Math.PI / 2, mats.woodWalnut, mats.metalSteel);

    // Sink + Gooseneck Faucet centered under Front sliding window (C10–C11)
    addBox(roomGroup, 0.68, 0.03, 0.48, -0.35, 0.925, -D / 2 + 0.36, mats.metalSteel);
    const faucet = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.3, 10), mats.metalSteel);
    faucet.position.set(-0.35, 1.08, -D / 2 + 0.16);
    roomGroup.add(faucet);

    // Barred Sliding Windows on Front wall (C10–C11) & Outer wall (C7–C10)
    addBarredWindow(roomGroup, 1.48, 1.05, -0.35, 1.55, -D / 2 + 0.02, 0, mats.metalDark, mats.windowSky, mats.linenWhite, false);
    addBarredWindow(roomGroup, 1.05, 1.05, W / 2 - 0.02, 1.55, -0.78, -Math.PI / 2, mats.metalDark, mats.windowSky, mats.linenWhite, false);

    // Minimalist round clock on the SOLID Hall-shared wall (left side when facing front)
    const clockFace = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.03, 24), mats.ceiling);
    clockFace.rotation.z = Math.PI / 2;
    clockFace.position.set(-W / 2 + 0.02, 1.85, -0.4);
    roomGroup.add(clockFace);

    defaultCam = { pos: [-0.65, 1.5, 2.15], target: [0.25, 1.12, -1.65], fov: 58 };
  }

  // ────────────────────────────────────────────────
  // 3. MASTER BEDROOM (EXACT CAD: 12'-0" wide x 15'-2" deep) + STEPPED 4'x6' C/TB
  // ────────────────────────────────────────────────
  else if (roomId === 'master-bed') {
    const W = 3.66; // 12'-0" (East-West)
    const D = 4.62; // 15'-2" (North-South)
    buildShell(W, D, mats.floorTile);

    // Textured accent plaster & vertical walnut slats behind RIGHT-wall king bed
    addBox(roomGroup, 0.04, H, 2.75, W / 2 - 0.02, H / 2, 0.25, mats.wallAccentGrey, false, true);
    for (let i = 0; i < 5; i++) {
      addBox(roomGroup, 0.05, H, 0.045, W / 2 - 0.04, H / 2, -1.02 + i * 0.09, mats.woodWalnut);
      addBox(roomGroup, 0.05, H, 0.045, W / 2 - 0.04, H / 2, 1.12 + i * 0.09, mats.woodWalnut);
    }

    // King Bed centered against RIGHT wall (C3–C6) — 2.0m deep leaves ~1.66m clear walkway!
    addBox(roomGroup, 2.0, 0.34, 1.82, W / 2 - 1.04, 0.17, 0.25, mats.woodWalnut);
    addBox(roomGroup, 1.9, 0.24, 1.72, W / 2 - 1.04, 0.44, 0.25, mats.linenWhite);
    addBox(roomGroup, 0.14, 1.0, 1.9, W / 2 - 0.09, 0.56, 0.25, mats.laminateTaupe);
    // Pillows
    addBox(roomGroup, 0.36, 0.16, 0.6, W / 2 - 0.42, 0.63, -0.2, mats.linenWhite);
    addBox(roomGroup, 0.36, 0.16, 0.6, W / 2 - 0.42, 0.63, 0.7, mats.linenWhite);
    addBox(roomGroup, 0.26, 0.16, 0.46, W / 2 - 0.68, 0.64, 0.25, mats.cushionPeach);
    // Woven rug beneath bed
    addBox(roomGroup, 2.35, 0.015, 2.5, W / 2 - 1.22, 0.01, 0.25, mats.rugWoven, false, true);

    // Floating wooden nightstands + switchboards
    addBox(roomGroup, 0.4, 0.22, 0.46, W / 2 - 0.25, 0.42, -0.92, mats.woodOak);
    addBox(roomGroup, 0.4, 0.22, 0.46, W / 2 - 0.25, 0.42, 1.42, mats.woodOak);
    addSwitchboard(roomGroup, W / 2 - 0.03, 0.78, 1.42, -Math.PI / 2);

    // Stepped attached 4'x6' C/TB corner enclosure at top-right (C3 corner per floor plan.png!)
    addBox(roomGroup, 1.65, H, 0.56, W / 2 - 0.82, H / 2, -D / 2 + 0.28, mats.wallCream, true, true);
    addGroovedDoor(roomGroup, 0.74, 2.08, W / 2 - 0.85, 0, -D / 2 + 0.57, 0, mats.woodWalnut, mats.metalSteel);

    // Rear horizontal barred sliding window strictly on LEFT half of north wall (right of C2 column)
    addBarredWindow(roomGroup, 1.42, 1.25, -W / 2 + 0.96, 1.65, -D / 2 + 0.02, 0, mats.metalDark, mats.windowSky, mats.linenWhite);

    // Floor-to-ceiling wardrobe on SOUTH wall (+Z, right of C5 entry door) -> full clear swing!
    addBox(roomGroup, 1.82, H - 0.12, 0.58, W / 2 - 0.98, (H - 0.12) / 2, D / 2 - 0.3, mats.laminateTaupe);
    addBox(roomGroup, 0.62, H - 0.65, 0.04, W / 2 - 0.98, (H - 0.65) / 2, D / 2 - 0.6, mats.woodOak);

    // Entry door at bottom-left (C5 side) with unobstructed inward swing clearance
    addGroovedDoor(roomGroup, 0.9, 2.1, -W / 2 + 0.72, 0, D / 2 - 0.02, Math.PI, mats.woodWalnut, mats.metalSteel);

    fans.push(addCeilingFan(roomGroup, -0.08, H - 0.14, 0.2, mats.woodWalnut, mats.woodWalnut));
    defaultCam = { pos: [-1.05, 1.5, 1.95], target: [0.45, 1.05, -0.85], fov: 60 };
  }

  // ────────────────────────────────────────────────
  // 4. SECOND BEDROOM (11'-7" x 14'-6") + PROJECTING 6'x4' C/TB
  // ────────────────────────────────────────────────
  else if (roomId === 'bedroom-2') {
    const W = 3.53; // Exact CAD: 11'-7" width
    const D = 4.42; // Exact CAD: 14'-6" depth
    buildShell(W, D, mats.floorOak);

    // Textured warm grey accent wall on LEFT
    addBox(roomGroup, 0.04, H, 3.2, -W / 2 + 0.02, H / 2, 0.45, mats.wallAccentGrey, false, true);

    // Queen Bed against LEFT wall
    addBox(roomGroup, 1.98, 0.34, 1.64, -W / 2 + 1.04, 0.17, 0.55, mats.woodOak);
    addBox(roomGroup, 1.88, 0.22, 1.54, -W / 2 + 1.04, 0.43, 0.55, mats.linenWhite);
    addBox(roomGroup, 0.34, 0.15, 0.54, -W / 2 + 0.38, 0.62, 0.18, mats.cushionPeach);
    addBox(roomGroup, 0.34, 0.15, 0.54, -W / 2 + 0.38, 0.62, 0.92, mats.cushionPeach);

    // Study desk tucked near far-left corner window
    addBox(roomGroup, 0.95, 0.05, 0.52, -W / 2 + 0.55, 0.76, -1.55, mats.woodOak);
    addBox(roomGroup, 0.05, 0.75, 0.48, -W / 2 + 0.12, 0.375, -1.55, mats.woodWalnut);
    addBox(roomGroup, 0.05, 0.75, 0.48, -W / 2 + 0.98, 0.375, -1.55, mats.woodWalnut);

    // Exact 4'x6' (1.22m x 1.83m) attached bathroom box projecting into the TOP-RIGHT corner!
    addBox(roomGroup, 1.22, H, 1.83, W / 2 - 0.61, H / 2, -D / 2 + 0.915, mats.wallCream, true, true);
    addGroovedDoor(roomGroup, 0.72, 2.06, W / 2 - 0.62, 0, -D / 2 + 1.84, 0, mats.woodWalnut, mats.metalSteel);

    // Right-wall laminate wardrobe next to bathroom
    addBox(roomGroup, 0.58, H - 0.12, 1.85, W / 2 - 0.3, (H - 0.12) / 2, 0.95, mats.laminateTaupe);

    // Left + North barred sliding windows (C1–C4 & C1–C2) + Entry door at bottom-right (C5 side)
    addBarredWindow(roomGroup, 1.1, 1.2, -W / 2 + 0.02, 1.62, -0.78, Math.PI / 2, mats.metalDark, mats.windowSky, mats.linenWhite);
    addBarredWindow(roomGroup, 1.38, 1.2, -0.45, 1.62, -D / 2 + 0.02, 0, mats.metalDark, mats.windowSky, mats.linenWhite);
    addGroovedDoor(roomGroup, 0.9, 2.1, W / 2 - 0.85, 0, D / 2 - 0.02, Math.PI, mats.woodWalnut, mats.metalSteel);

    fans.push(addCeilingFan(roomGroup, -0.1, H - 0.14, 0.25, mats.woodWalnut, mats.woodWalnut));
    defaultCam = { pos: [0.95, 1.5, 2.1], target: [-0.45, 1.05, -0.8], fov: 58 };
  }

  // ────────────────────────────────────────────────
  // 5. OTTA & ARRIVAL VERANDA (EXACT CAD: 7'-10" x 9'-9" = 2.39m x 2.97m)
  // ────────────────────────────────────────────────
  else if (roomId === 'otta') {
    scene.background = new THREE.Color(0x9fb8cc);

    // Procedural stacked-stone texture matching elevation2/3 front facade
    const stoneTex = makeTex(512, (ctx, s) => {
      ctx.fillStyle = '#5e564c';
      ctx.fillRect(0, 0, s, s);
      const rows = 14;
      const rh = s / rows;
      const pal = ['#8f8272', '#a89b8a', '#72675a', '#60584f', '#9a8670', '#7e766b'];
      let sd = 29;
      const rnd = () => ((sd = (sd * 16807) % 2147483647) - 1) / 2147483646;
      for (let r = 0; r < rows; r++) {
        let x = -rnd() * 35;
        while (x < s) {
          const w = 48 + rnd() * 90;
          ctx.fillStyle = pal[Math.floor(rnd() * pal.length)];
          ctx.fillRect(x + 2, r * rh + 2, w - 3, rh - 3);
          ctx.fillStyle = 'rgba(255,248,238,0.12)';
          ctx.fillRect(x + 2, r * rh + 2, w - 3, 2);
          x += w;
        }
      }
    }, 2.4, 1.5);
    const stoneMat = new THREE.MeshStandardMaterial({ map: stoneTex, roughness: 0.88 });

    // Raised veranda concrete floor (2.97m wide x 2.39m deep) + entry step + scored front sidewalk
    addBox(roomGroup, 3.8, 0.24, 2.75, 0, -0.12, 0, mats.floorTerrace, false, true);
    addBox(roomGroup, 5.8, 0.14, 1.85, 0, -0.25, 2.05, mats.wallAccentGrey, false, true);
    addBox(roomGroup, 1.4, 0.12, 0.42, 0.85, -0.18, 1.48, mats.wallAccentGrey, false, true);

    // Stacked-stone front house wall (behind Otta at -Z)
    addBox(roomGroup, 4.4, 3.25, 0.24, 0, 1.62, -1.42, stoneMat, false, true);
    // Overhead soffit ceiling + warm recessed downlights
    addBox(roomGroup, 4.4, 0.2, 2.7, 0, 3.12, -0.18, mats.ceiling, false, true);
    [-1.1, 0, 1.1].forEach((lx) => {
      addBox(roomGroup, 0.14, 0.03, 0.14, lx, 3.01, -0.25, mats.ledWarm, false, false);
    });
    // Signature peach horizontal chajja beam across front edge
    addBox(roomGroup, 4.6, 0.18, 0.42, 0, 3.08, 1.25, mats.peachBand);

    // Main grooved teakwood entrance door (right side per floor plan C12!)
    addGroovedDoor(roomGroup, 1.04, 2.18, 0.72, 0, -1.29, 0, mats.woodWalnut, mats.brass);
    // Hall barred sliding window beside main door
    addBarredWindow(roomGroup, 1.32, 1.12, -0.82, 1.56, -1.28, 0, mats.metalDark, mats.windowSky, mats.linenWhite, false);
    // Tall narrow slit accent window (right edge matching elevation2!)
    addBarredWindow(roomGroup, 0.42, 1.68, 1.68, 1.52, -1.28, 0, mats.metalDark, mats.windowSky, mats.linenWhite, false);

    // Exact red-dashed L-shaped built-in Otta seating bench on front-left!
    addBox(roomGroup, 1.48, 0.44, 0.52, -0.92, 0.22, 0.92, mats.wallAccentGrey);
    addBox(roomGroup, 1.5, 0.06, 0.56, -0.92, 0.46, 0.92, mats.marbleWhite);
    addBox(roomGroup, 0.52, 0.44, 1.25, -1.4, 0.22, 0.25, mats.wallAccentGrey);
    addBox(roomGroup, 0.56, 0.06, 1.28, -1.4, 0.46, 0.25, mats.marbleWhite);

    // Right-side boundary charcoal frame + stone return wall
    addBox(roomGroup, 0.28, 3.25, 2.75, 2.08, 1.62, -0.1, mats.charcoal);

    // Low front-right planter feature wall hint with 3 vertical bronze/warm glow strips
    addBox(roomGroup, 1.75, 1.18, 0.18, 0.95, 0.59, 1.28, mats.charcoal);
    addBox(roomGroup, 1.45, 0.92, 0.14, 0.95, 0.58, 1.34, mats.ceiling);
    [-0.4, 0, 0.4].forEach((ox) => {
      addBox(roomGroup, 0.06, 0.72, 0.05, 0.95 + ox, 0.58, 1.41, mats.brass, false, false);
      addBox(roomGroup, 0.03, 0.68, 0.06, 0.95 + ox, 0.58, 1.42, mats.ledWarm, false, false);
    });
    // Flanking tropical potted greenery
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.16, 0.36, 12), mats.charcoal);
    pot.position.set(-1.72, 0.18, 1.05);
    roomGroup.add(pot);
    const leaf = new THREE.Mesh(new THREE.DodecahedronGeometry(0.38, 1), mats.foliage);
    leaf.position.set(-1.72, 0.66, 1.05);
    roomGroup.add(leaf);

    defaultCam = { pos: [0.35, 1.48, 3.35], target: [0.05, 1.12, -0.65], fov: 58 };
  }

  // ────────────────────────────────────────────────
  // 6. FIRST-FLOOR PERGOLA TERRACE (EXACT MATCH TO ELEVATION 1/2/3!)
  // ────────────────────────────────────────────────
  else {
    scene.background = new THREE.Color(0x9fb8cc);
    const W = 4.6;
    const D = 3.8;
    // Matte grey 2x2 ft outdoor stone tiles
    addBox(roomGroup, W, 0.16, D, 0, -0.08, 0, mats.floorTerrace, false, true);
    // Thin peach cornice edge around front slab
    addBox(roomGroup, W + 0.24, 0.16, 0.18, 0, -0.05, -D / 2 - 0.06, mats.peachBand);
    // Left warm-grey fin wall with 3 vertical slit openings!
    addBox(roomGroup, 0.24, 2.95, 0.72, -W / 2 + 0.12, 1.47, 1.52, mats.wallAccentGrey);
    addBox(roomGroup, 0.24, 2.95, 0.34, -W / 2 + 0.12, 1.47, 0.55, mats.wallAccentGrey);
    addBox(roomGroup, 0.24, 2.95, 0.34, -W / 2 + 0.12, 1.47, -0.25, mats.wallAccentGrey);
    addBox(roomGroup, 0.24, 2.95, 0.65, -W / 2 + 0.12, 1.47, -1.35, mats.wallAccentGrey);
    addBox(roomGroup, 0.24, 0.65, D, -W / 2 + 0.12, 0.32, 0, mats.wallAccentGrey);
    addBox(roomGroup, 0.24, 0.65, D, -W / 2 + 0.12, 2.68, 0, mats.wallAccentGrey);

    // Clear glass balustrade + silver handrail on front edge
    addBox(roomGroup, W, 1.05, 0.05, 0, 0.54, -D / 2 + 0.08, mats.glassRail, false, false);
    addBox(roomGroup, W, 0.05, 0.07, 0, 1.08, -D / 2 + 0.08, mats.metalSteel);

    // Overhead white pergola frame with open-sky cutout + vertical white louvers on right
    addBox(roomGroup, W, 0.24, 0.45, 0, 2.98, -D / 2 + 0.22, mats.ceiling);
    addBox(roomGroup, W, 0.24, 0.6, 0, 2.98, D / 2 - 0.3, mats.ceiling);
    addBox(roomGroup, 0.42, 0.24, D, -W / 2 + 0.21, 2.98, 0, mats.ceiling);
    addBox(roomGroup, 0.42, 0.24, D, W / 2 - 0.21, 2.98, 0, mats.ceiling);

    // 14 super-crisp slender vertical white louvers matching exterior residence.js & elevation2!
    for (let i = 0; i < 14; i++) {
      addBox(roomGroup, 0.036, 2.86, 0.12, W / 2 - 1.38 + i * 0.088, 1.43, -D / 2 + 0.14, mats.ceiling);
    }
    // Trailing green vine along louvers
    for (let i = 0; i < 8; i++) {
      const leaf = new THREE.Mesh(new THREE.DodecahedronGeometry(0.14 + (i % 2) * 0.04, 0), mats.foliage);
      leaf.position.set(W / 2 - 0.8 + ((i * 19) % 5 - 2) * 0.06, 0.65 + i * 0.26, -D / 2 + 0.2);
      roomGroup.add(leaf);
    }

    // Potted palm + two outdoor rattan chairs + coffee table
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.18, 0.42, 12), mats.charcoal);
    pot.position.set(-1.65, 0.21, -0.95);
    roomGroup.add(pot);
    const palm = new THREE.Mesh(new THREE.DodecahedronGeometry(0.55, 1), mats.foliage);
    palm.position.set(-1.65, 0.88, -0.95);
    roomGroup.add(palm);

    // Two lounge chairs
    [-0.55, 0.72].forEach((cx) => {
      addBox(roomGroup, 0.66, 0.36, 0.64, cx, 0.18, -0.45, mats.woodOak);
      addBox(roomGroup, 0.62, 0.1, 0.56, cx, 0.4, -0.45, mats.sofaFabric);
      addBox(roomGroup, 0.62, 0.44, 0.12, cx, 0.6, -0.18, mats.woodOak);
    });
    addBox(roomGroup, 0.52, 0.34, 0.52, 0.08, 0.17, -0.92, mats.woodWalnut);

    defaultCam = { pos: [0.35, 1.52, 2.2], target: [-0.25, 1.15, -1.2], fov: 58 };
  }

  // Dynamic sunlight time control (t in 0..100 -> 7:00 AM morning to 6:00 PM golden evening!)
  function setSunlight(val) {
    const d = Math.max(0, Math.min(1, val / 100));
    const sx = -6.5 + d * 13.0; // East left -> West right sweep
    const sy = 2.0 + Math.sin(d * Math.PI) * 4.2; // Low morning -> high noon -> low evening
    sunLight.position.set(sx, sy, -4.5);

    const morningCol = new THREE.Color('#fff2d6');
    const noonCol = new THREE.Color('#ffffff');
    const eveningCol = new THREE.Color('#ff9d4c');
    if (d < 0.5) {
      sunLight.color.copy(morningCol).lerp(noonCol, d * 2);
      mats.windowSky.color.copy(new THREE.Color('#dceeff')).lerp(new THREE.Color('#ffffff'), d * 2);
      hemi.intensity = 0.85 + d * 0.3;
      warmFill.intensity = 0.9 - d * 0.3;
    } else {
      const f = (d - 0.5) * 2;
      sunLight.color.copy(noonCol).lerp(eveningCol, f);
      mats.windowSky.color.copy(new THREE.Color('#fff8e8')).lerp(new THREE.Color('#ffaa66'), f);
      hemi.intensity = 1.0 - f * 0.38;
      warmFill.intensity = 0.75 + f * 1.15;
    }
    sunLight.intensity = 1.5 + Math.sin(d * Math.PI) * 0.9;

    const hours = 7 + d * 11;
    const h = Math.floor(hours);
    const m = Math.floor((hours - h) * 12) * 5;
    const h12 = h > 12 ? h - 12 : h;
    const ampm = h >= 12 ? 'PM' : 'AM';
    const phase = d < 0.3 ? 'Morning · East Sun' : d < 0.68 ? 'Midday · Daylight' : 'Evening · Golden Sun';
    return { clock: `${h12}:${String(m).padStart(2, '0')} ${ampm}`, phase };
  }

  return { scene, defaultCam, fans, setSunlight };
}
