import * as THREE from 'three';

function addBox(parent, w, h, d, x, y, z, mat, castShadow = true, receiveShadow = true) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  mesh.position.set(x, y, z);
  mesh.castShadow = castShadow;
  mesh.receiveShadow = receiveShadow;
  parent.add(mesh);
  return mesh;
}

// Builds the exact G+1 residence matching floor plan.png + elevation1/2/3.jpeg
// Returns detachable groups so the roof & first floor smoothly lift in Cutaway/Floorplan modes!
export function buildResidence(mats) {
  const root = new THREE.Group();
  const groundGroup = new THREE.Group();
  const firstFloorGroup = new THREE.Group();
  const roofGroup = new THREE.Group();

  root.add(groundGroup);
  root.add(firstFloorGroup);
  root.add(roofGroup);

  // Dimensions (meters, calibrated to 32'-8" x 50'-11" plot)
  const PLINTH_H = 0.42;
  const GF_H = 3.2; // Ground floor wall height
  const GF_TOP = PLINTH_H + GF_H; // 3.62
  const SLAB_T = 0.24;
  const FF_BASE = GF_TOP + SLAB_T; // 3.86
  const FF_H = 3.05; // First floor height
  const FF_TOP = FF_BASE + FF_H; // 6.91

  // ─────────────────────────────────────────────
  // 1. GROUND FLOOR (Plinth, Floor Rooms, Walls)
  // ─────────────────────────────────────────────
  // Main building plinth slab
  addBox(groundGroup, 8.2, PLINTH_H, 9.8, 0.35, PLINTH_H / 2, -1.5, mats.concrete, true, true);
  // Front Otta porch plinth (right front) + L-shaped seating bench (red dashed line in floor plan.png)
  addBox(groundGroup, 3.0, PLINTH_H * 0.82, 2.3, 2.75, PLINTH_H * 0.41, 4.45, mats.concrete, true, true);
  addBox(groundGroup, 1.45, 0.42, 0.48, 2.02, PLINTH_H * 0.82 + 0.21, 5.36, mats.warmGrey, true, true);
  addBox(groundGroup, 0.48, 0.42, 1.15, 1.54, PLINTH_H * 0.82 + 0.21, 4.86, mats.warmGrey, true, true);
  // Protruding C/TB (4' x 6') bump-out past rear wall at C3 corner (floor plan.png!)
  addBox(groundGroup, 1.9, PLINTH_H, 1.25, 3.38, PLINTH_H / 2, -6.95, mats.concrete, true, true);
  addBox(groundGroup, 1.9, GF_H, 1.25, 3.38, PLINTH_H + GF_H / 2, -6.95, mats.whitePlaster, true, true);
  addBox(groundGroup, 2.05, 0.16, 1.38, 3.38, GF_TOP + 0.08, -6.95, mats.warmGrey, true, true);
  addBox(groundGroup, 0.65, 0.48, 0.08, 3.38, PLINTH_H + 2.15, -7.6, mats.charcoal);
  addBox(groundGroup, 0.54, 0.36, 0.09, 3.38, PLINTH_H + 2.15, -7.61, mats.windowGlass, false, false);
  // Parking slab (left front)
  addBox(groundGroup, 4.4, 0.12, 3.6, -1.8, 0.06, 5.1, mats.concrete, false, true);

  // Individual room floor finishes matched to floor plan.png
  // Hall (20'-9" x 15') - front right
  addBox(groundGroup, 4.3, 0.04, 4.0, 2.1, PLINTH_H + 0.02, 1.3, mats.interiorFloor, false, true);
  // Kitchen (14'-8" x 12'-6") - front left
  addBox(groundGroup, 3.6, 0.04, 3.6, -1.9, PLINTH_H + 0.02, 1.4, mats.interiorFloor, false, true);
  // Store (4' x 9') & Common T/B (4' x 8') - mid left
  addBox(groundGroup, 2.8, 0.04, 2.6, -2.2, PLINTH_H + 0.02, -1.7, mats.bathFloor, false, true);
  // Stair/Pooja lobby - mid right
  addBox(groundGroup, 4.0, 0.04, 2.6, 2.1, PLINTH_H + 0.02, -1.7, mats.interiorFloor, false, true);
  // Bedroom 1 (11'-7" x 14'-6") - rear left
  addBox(groundGroup, 3.6, 0.04, 3.3, -1.9, PLINTH_H + 0.02, -4.6, mats.bedroomFloor, false, true);
  // Bedroom 2 (15'-2" x 12') - rear right
  addBox(groundGroup, 4.1, 0.04, 3.3, 2.2, PLINTH_H + 0.02, -4.6, mats.bedroomFloor, false, true);

  // Exterior Ground Floor Walls (height GF_H)
  const wY = PLINTH_H + GF_H / 2;
  // Back wall (-Z)
  addBox(groundGroup, 8.2, GF_H, 0.24, 0.35, wY, -6.28, mats.whitePlaster);
  // Left wall (-X)
  addBox(groundGroup, 0.24, GF_H, 9.8, -3.63, wY, -1.5, mats.whitePlaster);
  // Right wall (+X)
  addBox(groundGroup, 0.24, GF_H, 9.8, 4.33, wY, -1.5, mats.whitePlaster);

  // Front Ground Floor Wall:
  // Left side behind carport: dark textured charcoal wall with recessed warm window
  addBox(groundGroup, 3.9, GF_H, 0.24, -1.75, wY, 3.3, mats.charcoal);
  // Right side: natural stacked stone cladding wall (elevation2 & elevation3 hero!)
  addBox(groundGroup, 4.4, GF_H, 0.28, 2.25, wY, 3.32, mats.stoneClad);
  // Tall vertical white architectural fin separating carport & stone facade (signature element!)
  addBox(groundGroup, 0.36, 7.1, 0.65, 0.15, 3.55, 5.72, mats.whitePlaster);
  // Front-left carport structural column
  addBox(groundGroup, 0.28, GF_H + 0.3, 0.28, -3.48, wY + 0.1, 5.75, mats.whitePlaster);

  // Interior Partition Walls (visible in 45° cutaway & 90° floorplan!)
  const pH = GF_H - 0.12;
  const pY = PLINTH_H + pH / 2;
  // Hall / Kitchen divider wall (with open archway gap)
  addBox(groundGroup, 0.18, pH, 2.4, -0.02, pY, 2.0, mats.whitePlaster);
  // Store / Kitchen horizontal divider
  addBox(groundGroup, 3.0, pH, 0.16, -2.15, pY, -0.42, mats.whitePlaster);
  // Store / C-TB divider
  addBox(groundGroup, 2.8, pH, 0.16, -2.25, pY, -1.72, mats.whitePlaster);
  // Rear Bedrooms front divider (with doorway openings)
  addBox(groundGroup, 2.3, pH, 0.18, -2.4, pY, -2.95, mats.whitePlaster);
  addBox(groundGroup, 2.6, pH, 0.18, 2.95, pY, -2.95, mats.whitePlaster);
  // Bed 1 / Bed 2 divider
  addBox(groundGroup, 0.18, pH, 3.2, 0.08, pY, -4.65, mats.whitePlaster);
  // En-suite bath partitions in rear bedrooms
  addBox(groundGroup, 0.14, pH * 0.85, 1.4, -0.95, pY - 0.15, -5.45, mats.whitePlaster);
  addBox(groundGroup, 1.4, pH * 0.85, 0.14, 3.55, pY - 0.15, -5.3, mats.whitePlaster);

  // Front Windows & Door Frames (dark mullions + horizontal safety grills + warm emissive interior glass)
  function addFrontWindow(w, h, x, y, z) {
    addBox(groundGroup, w, h, 0.08, x, y, z, mats.charcoal);
    addBox(groundGroup, w - 0.14, h - 0.14, 0.09, x, y, z + 0.01, mats.windowGlass, false, false);
    // Horizontal black safety bars matching elevation2/3
    const bars = Math.max(3, Math.floor(h / 0.22));
    for (let i = 1; i < bars; i++) {
      const by = y - h / 2 + 0.07 + (i * (h - 0.14)) / bars;
      addBox(groundGroup, w - 0.1, 0.02, 0.02, x, by, z + 0.06, mats.charcoal, false, false);
    }
    addBox(groundGroup, 0.035, h - 0.1, 0.04, x, y, z + 0.055, mats.charcoal, false, false);
  }
  // Carport / Kitchen window
  addFrontWindow(1.65, 1.35, -1.9, PLINTH_H + 1.55, 3.44);
  // Hall window on stone wall
  addFrontWindow(1.25, 1.1, 1.25, PLINTH_H + 1.55, 3.48);
  // Main entrance teakwood door (front right)
  addBox(groundGroup, 1.05, 2.18, 0.1, 2.62, PLINTH_H + 1.09, 3.48, mats.woodDark);
  addBox(groundGroup, 0.08, 0.42, 0.14, 2.95, PLINTH_H + 1.08, 3.5, mats.brass);
  // Tall narrow stairwell/hall slit window with bars
  addFrontWindow(0.48, 1.75, 3.85, PLINTH_H + 1.5, 3.48);

  // Dark charcoal accent corner cladding on left ground-floor wall (elevation1/3)
  addBox(groundGroup, 0.06, GF_H, 4.4, -3.75, wY, 1.25, mats.charcoal);

  // Left-side windows & utility door (matched to floor plan.png C1–C10 + white box trim from elevation3!)
  function addLeftWindow(w, h, y, z, whiteTrim = false) {
    if (whiteTrim) {
      addBox(groundGroup, 0.18, h + 0.22, w + 0.22, -3.76, y, z, mats.whitePlaster);
    }
    addBox(groundGroup, 0.08, h, w, -3.79, y, z, mats.charcoal);
    addBox(groundGroup, 0.09, h - 0.14, w - 0.14, -3.81, y, z, mats.windowGlass, false, false);
    const bars = Math.max(2, Math.floor(h / 0.24));
    for (let i = 1; i < bars; i++) {
      const by = y - h / 2 + 0.07 + (i * (h - 0.14)) / bars;
      addBox(groundGroup, 0.02, 0.02, w - 0.1, -3.86, by, z, mats.charcoal, false, false);
    }
  }
  // Kitchen window (left wall) with crisp white box trim
  addLeftWindow(1.55, 1.2, PLINTH_H + 1.55, 1.35, true);
  // Kitchen exterior utility door near C7 corner
  addBox(groundGroup, 0.1, 2.1, 0.88, -3.78, PLINTH_H + 1.05, -0.05, mats.woodDark);
  addBox(groundGroup, 0.13, 0.06, 0.18, -3.81, PLINTH_H + 1.02, 0.25, mats.brass);
  // Store narrow window (C4–C7)
  addLeftWindow(0.78, 0.75, PLINTH_H + 1.75, -1.05, false);
  // Common C/TB ventilator window (C4–C7)
  addLeftWindow(0.68, 0.55, PLINTH_H + 2.05, -2.35, false);
  // Bed 1 left window (C1–C4) with crisp white box trim
  addLeftWindow(1.4, 1.2, PLINTH_H + 1.55, -4.4, true);

  // Right-side Hall window (C9–C12) from floor plan.png
  addBox(groundGroup, 0.08, 1.22, 1.58, 4.47, PLINTH_H + 1.55, 1.32, mats.charcoal);
  addBox(groundGroup, 0.09, 1.08, 1.42, 4.48, PLINTH_H + 1.55, 1.32, mats.windowGlass, false, false);

  // Rear-wall windows (C1–C2 Bed 1 & C2–C3 Master Bed) from floor plan.png
  addBox(groundGroup, 1.65, 1.2, 0.08, -2.15, PLINTH_H + 1.55, -6.41, mats.charcoal);
  addBox(groundGroup, 1.5, 1.05, 0.09, -2.15, PLINTH_H + 1.55, -6.42, mats.windowGlass, false, false);
  addBox(groundGroup, 1.38, 1.2, 0.08, 1.35, PLINTH_H + 1.55, -6.41, mats.charcoal);
  addBox(groundGroup, 1.24, 1.05, 0.09, 1.35, PLINTH_H + 1.55, -6.42, mats.windowGlass, false, false);

  // Ground floor peach horizontal overhang chajja band + recessed soffit spotlights (elevation2/3!)
  addBox(groundGroup, 8.9, 0.18, 0.55, 0.25, GF_TOP - 0.02, 5.95, mats.peachAccent);
  addBox(groundGroup, 0.45, 0.18, 6.2, -3.85, GF_TOP - 0.02, 2.8, mats.peachAccent);
  // Glowing recessed square soffit spotlights under carport ceiling & overhang
  const soffitSpots = [
    [-3.1, 5.88], [-2.1, 5.88], [-1.1, 5.88], [-0.2, 5.88],
    [-2.9, 4.55], [-1.8, 4.55], [-0.7, 4.55],
    [1.2, 3.85], [2.4, 3.85], [3.5, 3.85],
  ];
  soffitSpots.forEach(([sx, sz]) => {
    addBox(groundGroup, 0.14, 0.03, 0.14, sx, GF_TOP - 0.02, sz, mats.sconceGlow, false, false);
  });
  // Helper for signature hourglass up-down exterior wall sconce + soft light cone washes
  function addUpDownSconce(parent, x, y, z, rotY = 0) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = rotY;
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.22, 0.08), mats.sconceGlow);
    g.add(body);
    const upCone = new THREE.Mesh(new THREE.ConeGeometry(0.38, 0.95, 16, 1, true), mats.sconceCone);
    upCone.rotation.x = Math.PI;
    upCone.position.set(0, 0.56, 0.03);
    upCone.scale.z = 0.2;
    g.add(upCone);
    const dnCone = new THREE.Mesh(new THREE.ConeGeometry(0.38, 0.95, 16, 1, true), mats.sconceCone);
    dnCone.position.set(0, -0.56, 0.03);
    dnCone.scale.z = 0.2;
    g.add(dnCone);
    parent.add(g);
    return g;
  }

  // Exterior hourglass sconces on dark carport wall & left corner
  const sconce1 = addUpDownSconce(groundGroup, -0.62, PLINTH_H + 1.95, 3.45, 0);
  const sconce2 = addUpDownSconce(groundGroup, -3.79, PLINTH_H + 1.85, 2.55, -Math.PI / 2);
  sconce1.name = 'sconce';
  sconce2.name = 'sconce';

  // ─────────────────────────────────────────────
  // 2. FIRST FLOOR (Cantilevered Slab, Pergola Terrace, Charcoal Portal)
  // ─────────────────────────────────────────────
  // Main first-floor slab extending over carport
  addBox(firstFloorGroup, 8.5, SLAB_T, 12.1, 0.25, GF_TOP + SLAB_T / 2, -0.15, mats.whitePlaster);
  // Stone-tiled terrace deck covering front-left balcony & side terrace
  addBox(firstFloorGroup, 8.2, 0.05, 11.8, 0.25, FF_BASE + 0.025, -0.15, mats.terraceTile, false, true);

  // First-floor rear penthouse / stair headroom volume (matches elevation1!)
  addBox(firstFloorGroup, 5.9, FF_H, 5.6, 1.4, FF_BASE + FF_H / 2, -2.55, mats.whitePlaster);
  // Warm grey side accent wall
  addBox(firstFloorGroup, 0.26, FF_H - 0.2, 5.4, -1.65, FF_BASE + FF_H / 2 - 0.1, -2.55, mats.warmGrey);
  // Upper balcony recessed room doors (front + deeply recessed left terrace alcove per elevation1!) + up-down sconces
  addBox(firstFloorGroup, 0.96, 2.15, 0.08, 1.45, FF_BASE + 1.08, 0.28, mats.woodDark);
  // Deep recessed alcove framing left terrace door
  addBox(firstFloorGroup, 0.28, FF_H, 1.55, -1.68, FF_BASE + FF_H / 2, -3.55, mats.whitePlaster);
  addBox(firstFloorGroup, 0.08, 2.15, 0.96, -1.52, FF_BASE + 1.08, -2.15, mats.woodDark);
  addUpDownSconce(firstFloorGroup, 0.65, FF_BASE + 1.65, 0.3, 0);
  addUpDownSconce(firstFloorGroup, 2.75, FF_BASE + 1.65, 0.3, 0);
  addUpDownSconce(firstFloorGroup, -1.85, FF_BASE + 1.55, 2.68, 0);
  // First-floor right balcony soffit downlights (elevation2!)
  [0.95, 2.05, 3.25].forEach((sx) => {
    addBox(firstFloorGroup, 0.13, 0.03, 0.13, sx, FF_BASE + 2.98, 2.45, mats.sconceGlow, false, false);
  });

  // Front-left Pergola Terrace Structure (EXACT 1:1 match to elevation1/2/3!)
  // Left grey fin wall with 3 ACTUAL cut-through vertical slits + 3 white relief bars
  addBox(firstFloorGroup, 0.32, 2.85, 0.72, -3.55, FF_BASE + 1.42, 5.54, mats.warmGrey);
  addBox(firstFloorGroup, 0.32, 2.85, 0.26, -3.55, FF_BASE + 1.42, 4.78, mats.warmGrey);
  addBox(firstFloorGroup, 0.32, 2.85, 0.26, -3.55, FF_BASE + 1.42, 4.22, mats.warmGrey);
  addBox(firstFloorGroup, 0.32, 2.85, 1.48, -3.55, FF_BASE + 1.42, 3.04, mats.warmGrey);
  addBox(firstFloorGroup, 0.32, 0.95, 3.6, -3.55, FF_BASE + 0.48, 4.1, mats.warmGrey);
  addBox(firstFloorGroup, 0.32, 0.52, 3.6, -3.55, FF_BASE + 2.58, 4.1, mats.warmGrey);
  // Three crisp protruding white vertical relief bars under slits (elevation3 signature!)
  [5.06, 4.5, 3.94].forEach((sz) => {
    addBox(firstFloorGroup, 0.12, 0.68, 0.14, -3.74, FF_BASE + 0.88, sz, mats.whitePlaster);
  });

  // Top white pergola frame with HOLLOW OPEN-SKY CUTOUT (4 perimeter beams — NOT solid slab!)
  addBox(firstFloorGroup, 4.1, 0.28, 0.42, -1.72, FF_TOP - 0.1, 5.75, mats.whitePlaster);
  addBox(firstFloorGroup, 4.1, 0.28, 0.48, -1.72, FF_TOP - 0.1, 2.45, mats.whitePlaster);
  addBox(firstFloorGroup, 0.38, 0.28, 3.7, -3.55, FF_TOP - 0.1, 4.1, mats.whitePlaster);
  addBox(firstFloorGroup, 0.38, 0.28, 3.7, 0.12, FF_TOP - 0.1, 4.1, mats.whitePlaster);
  // Double-stepped crisp white outer fascia trim (elevation2/3!)
  addBox(firstFloorGroup, 4.28, 0.12, 0.52, -1.72, FF_TOP + 0.14, 5.82, mats.whitePlaster);
  addBox(firstFloorGroup, 0.16, 7.22, 0.72, 0.18, 3.62, 5.78, mats.whitePlaster);
  // Overhead horizontal white slats at front-right corner + rooftop planter greenery strip ON TOP (elevation1!)
  for (let i = 0; i < 6; i++) {
    addBox(firstFloorGroup, 1.35, 0.08, 0.12, -0.58, FF_TOP - 0.08, 5.25 - i * 0.24, mats.whitePlaster);
  }
  for (let i = 0; i < 8; i++) {
    const topVine = new THREE.Mesh(
      new THREE.DodecahedronGeometry(0.16 + (i % 3) * 0.04, 0),
      i % 2 === 0 ? mats.foliage : mats.foliageLight
    );
    topVine.position.set(-1.1 + i * 0.16, FF_TOP + 0.06, 4.95 - (i % 2) * 0.22);
    topVine.castShadow = true;
    firstFloorGroup.add(topVine);
  }
  // 14 super-crisp slender vertical white louver slats on front-right of pergola (elevation2 density!)
  for (let i = 0; i < 14; i++) {
    addBox(
      firstFloorGroup,
      0.036,
      2.68,
      0.13,
      -1.08 + i * 0.088,
      FF_BASE + 1.4,
      5.68,
      mats.whitePlaster
    );
  }
  // Trailing greenery on vertical louvers (matches elevation2/3!)
  for (let i = 0; i < 9; i++) {
    const vine = new THREE.Mesh(
      new THREE.DodecahedronGeometry(0.18 + (i % 3) * 0.05, 0),
      i % 2 === 0 ? mats.foliage : mats.foliageLight
    );
    vine.position.set(-0.35 + ((i * 37) % 10 - 5) * 0.04, FF_BASE + 0.65 + i * 0.25, 5.72);
    vine.castShadow = true;
    firstFloorGroup.add(vine);
  }
  // Clear glass balcony railing + slim silver handrail
  addBox(firstFloorGroup, 3.4, 1.05, 0.05, -1.8, FF_BASE + 0.56, 5.65, mats.glassRailing, false, false);
  addBox(firstFloorGroup, 3.5, 0.05, 0.08, -1.8, FF_BASE + 1.1, 5.65, mats.metalRail);
  addBox(firstFloorGroup, 0.05, 1.05, 2.8, -3.45, FF_BASE + 0.56, 4.2, mats.glassRailing, false, false);
  addBox(firstFloorGroup, 0.08, 0.05, 2.85, -3.45, FF_BASE + 1.1, 4.2, mats.metalRail);

  // Decorative terrace potted palm on left balcony
  const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.18, 0.45, 12), mats.charcoal);
  pot.position.set(-2.9, FF_BASE + 0.25, 4.8);
  firstFloorGroup.add(pot);
  const palm = new THREE.Mesh(new THREE.DodecahedronGeometry(0.55, 1), mats.foliageLight);
  palm.scale.set(1.0, 0.85, 1.0);
  palm.position.set(-2.9, FF_BASE + 0.95, 4.8);
  palm.castShadow = true;
  firstFloorGroup.add(palm);

  // Front-right Dark Charcoal Portal Frame (signature element in elevation2/3!)
  addBox(firstFloorGroup, 0.36, 3.35, 0.55, 2.32, FF_BASE + 1.68, 3.15, mats.charcoal);
  addBox(firstFloorGroup, 0.36, 6.7, 0.55, 4.25, GF_TOP - 0.15, 3.15, mats.charcoal);
  addBox(firstFloorGroup, 2.28, 0.38, 0.55, 3.28, FF_BASE + 3.25, 3.15, mats.charcoal);
  // Metal balcony railing inside right charcoal portal
  addBox(firstFloorGroup, 1.8, 0.06, 0.06, 3.28, FF_BASE + 0.95, 3.15, mats.metalRail);
  for (let i = 0; i < 9; i++) {
    addBox(firstFloorGroup, 0.03, 0.92, 0.03, 2.52 + i * 0.19, FF_BASE + 0.48, 3.15, mats.metalRail);
  }
  // Low grey parapet divider on left of right balcony with 4x2 tile panel grooves (elevation2!)
  addBox(firstFloorGroup, 2.1, 1.05, 0.18, 1.25, FF_BASE + 0.52, 3.15, mats.warmGrey);
  for (let i = 1; i <= 3; i++) {
    addBox(firstFloorGroup, 0.02, 1.04, 0.2, 0.2 + i * 0.52, FF_BASE + 0.52, 3.15, mats.charcoal);
  }
  addBox(firstFloorGroup, 2.08, 0.02, 0.2, 1.25, FF_BASE + 0.52, 3.15, mats.charcoal);

  // Side parapet walls around rear-left terrace deck + dark horizontal band (elevation3!)
  addBox(firstFloorGroup, 0.22, 1.05, 6.8, -3.72, FF_BASE + 0.52, -2.6, mats.warmGrey);
  addBox(firstFloorGroup, 0.24, 0.42, 3.8, -3.76, FF_BASE + 0.56, 0.45, mats.charcoal);
  addBox(firstFloorGroup, 3.1, 1.05, 0.22, -2.25, FF_BASE + 0.52, -6.0, mats.warmGrey);
  addBox(firstFloorGroup, 2.6, 0.18, 0.22, -2.4, FF_BASE + 1.08, 0.45, mats.metalRail);

  // ─────────────────────────────────────────────
  // 3. ROOFTOP SLAB & PARAPET (Separate group for clean roof lift!)
  // ─────────────────────────────────────────────
  addBox(roofGroup, 6.2, SLAB_T, 5.9, 1.4, FF_TOP + SLAB_T / 2, -2.55, mats.whitePlaster);
  addBox(roofGroup, 5.9, 0.05, 5.6, 1.4, FF_TOP + SLAB_T + 0.025, -2.55, mats.terraceTile, false, true);

  const paraY = FF_TOP + SLAB_T + 0.48;
  // Rooftop parapet walls with BLACK GRANITE COPING CAPS, rear-left L-notch, vertical grooves & thick peach corner block (elevation1!)
  addBox(roofGroup, 6.1, 0.96, 0.2, 1.4, paraY, -5.4, mats.warmGrey);
  addBox(roofGroup, 6.18, 0.07, 0.28, 1.4, paraY + 0.51, -5.4, mats.blackCoping);
  addBox(roofGroup, 0.2, 0.96, 5.7, 4.35, paraY, -2.55, mats.warmGrey);
  addBox(roofGroup, 0.28, 0.07, 5.78, 4.35, paraY + 0.51, -2.55, mats.blackCoping);
  addBox(roofGroup, 0.2, 0.96, 5.7, -1.55, paraY, -2.55, mats.whitePlaster);
  addBox(roofGroup, 0.28, 0.07, 4.8, -1.55, paraY + 0.51, -2.9, mats.blackCoping);
  // Subtle rear-left L-notch parapet step (elevation1!)
  addBox(roofGroup, 0.65, 0.96, 0.55, -1.25, paraY, -5.2, mats.warmGrey);
  addBox(roofGroup, 0.72, 0.07, 0.62, -1.25, paraY + 0.51, -5.2, mats.blackCoping);
  for (let i = 0; i < 4; i++) {
    addBox(roofGroup, 0.24, 0.72, 0.03, -1.56, paraY, -4.4 + i * 1.15, mats.charcoal);
  }
  addBox(roofGroup, 0.24, 0.24, 4.0, -1.55, paraY + 0.42, -1.9, mats.peachAccent);
  // Thick peach corner cap block (elevation1!)
  addBox(roofGroup, 0.65, 0.62, 0.62, -1.35, paraY + 0.22, 0.15, mats.peachAccent);
  addBox(roofGroup, 2.2, 0.96, 0.2, 3.3, paraY, 0.28, mats.charcoal);
  addBox(roofGroup, 2.28, 0.07, 0.28, 3.3, paraY + 0.51, 0.28, mats.blackCoping);
  addBox(roofGroup, 3.6, 0.06, 0.06, 0.3, paraY + 0.38, 0.28, mats.metalRail);
  addBox(roofGroup, 3.6, 0.04, 0.04, 0.3, paraY + 0.18, 0.28, mats.metalRail);

  // Slight pergola cap accent on front-left overhang
  addBox(roofGroup, 4.3, 0.14, 0.18, -1.72, FF_TOP + 0.15, 5.82, mats.whitePlaster);

  return { root, groundGroup, firstFloorGroup, roofGroup };
}
