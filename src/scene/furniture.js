import * as THREE from 'three';

function box(parent, w, h, d, x, y, z, mat) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.position.set(x, y, z);
  m.castShadow = true;
  m.receiveShadow = true;
  parent.add(m);
  return m;
}

// Interior furniture placed 1:1 to floor plan.png so 45° cutaway & 90° floorplan look super crisp
export function buildFurniture(mats) {
  const group = new THREE.Group();
  const y0 = 0.46; // Top of ground floor interior tile

  // ── HALL (front right: x ~ 0.1..4.1, z ~ -0.3..3.1) ──
  // Large L-shaped sofa along left wall & front wall (yellow sofa in floor plan!)
  box(group, 0.88, 0.44, 2.7, 0.65, y0 + 0.22, 1.35, mats.sofaFabric);
  box(group, 0.22, 0.82, 2.7, 0.32, y0 + 0.41, 1.35, mats.sofaFabric);
  box(group, 1.9, 0.44, 0.88, 1.55, y0 + 0.22, 2.26, mats.sofaFabric);
  box(group, 1.9, 0.82, 0.22, 1.55, y0 + 0.41, 2.6, mats.sofaFabric);
  // Warm accent pillows
  box(group, 0.16, 0.32, 0.38, 0.56, y0 + 0.55, 0.65, mats.accentPillow);
  box(group, 0.16, 0.32, 0.38, 0.56, y0 + 0.55, 1.35, mats.accentPillow);
  box(group, 0.38, 0.32, 0.16, 1.55, y0 + 0.55, 2.38, mats.accentPillow);
  // Walnut coffee table + brass tray
  box(group, 1.1, 0.36, 0.66, 2.15, y0 + 0.18, 1.12, mats.woodDark);
  box(group, 0.35, 0.04, 0.24, 2.15, y0 + 0.38, 1.12, mats.brass);
  // Rug
  box(group, 2.6, 0.02, 2.2, 1.95, y0 + 0.01, 1.35, mats.warmGrey);

  // ── KITCHEN (front left: x ~ -3.5..-0.2, z ~ -0.3..3.1) ──
  // L-shaped modular counter (pink in floor plan!)
  box(group, 0.68, 0.88, 2.6, -3.14, y0 + 0.44, 1.6, mats.woodLight);
  box(group, 0.72, 0.06, 2.64, -3.14, y0 + 0.91, 1.6, mats.quartzCounter);
  box(group, 2.2, 0.88, 0.68, -1.9, y0 + 0.44, 2.74, mats.woodLight);
  box(group, 2.24, 0.06, 0.72, -1.9, y0 + 0.91, 2.74, mats.quartzCounter);
  // Refrigerator
  box(group, 0.72, 1.82, 0.72, -3.12, y0 + 0.91, 0.06, mats.metalGate);
  // Gas hob hint on left counter
  box(group, 0.46, 0.04, 0.64, -3.12, y0 + 0.95, 1.55, mats.charcoal);

  // ── STAIRCASE & POOJA (mid right: x ~ 0.6..4.1, z ~ -2.8..-0.5) ──
  const stepCount = 9;
  for (let i = 0; i < stepCount; i++) {
    box(group, 1.0, 0.16, 0.28, 1.35 + i * 0.28, y0 + 0.12 + i * 0.16, -2.25, mats.woodLight);
  }
  for (let i = 0; i < 6; i++) {
    box(group, 0.95, 0.16, 0.28, 3.65, y0 + 1.55 + i * 0.17, -1.9 + i * 0.28, mats.woodLight);
  }
  // Serene backlit Pooja niche
  box(group, 0.85, 0.92, 0.45, 2.1, y0 + 0.46, -1.35, mats.whitePlaster);
  box(group, 0.52, 0.48, 0.08, 2.1, y0 + 1.15, -1.52, mats.sconceGlow);

  // ── BEDROOM 1 (rear left: x ~ -3.5..-0.2, z ~ -6.1..-3.0) ──
  // Bed 11'-7" x 14'-6"
  box(group, 1.75, 0.36, 2.05, -2.15, y0 + 0.18, -4.65, mats.woodDark);
  box(group, 1.65, 0.22, 1.95, -2.15, y0 + 0.44, -4.65, mats.bedLinen);
  box(group, 1.82, 0.95, 0.12, -2.15, y0 + 0.55, -5.72, mats.warmGrey);
  box(group, 0.6, 0.14, 0.38, -2.55, y0 + 0.6, -5.3, mats.accentPillow);
  box(group, 0.6, 0.14, 0.38, -1.75, y0 + 0.6, -5.3, mats.accentPillow);
  // Attached C/TB fixture hint
  box(group, 0.6, 0.4, 0.45, -0.48, y0 + 0.2, -5.75, mats.whitePlaster);

  // ── BEDROOM 2 (rear right: x ~ 0.2..4.1, z ~ -6.1..-3.0) ──
  // Master Bed 15'-2" x 12'-0"
  box(group, 1.95, 0.36, 2.08, 1.95, y0 + 0.18, -4.55, mats.woodDark);
  box(group, 1.85, 0.24, 1.98, 1.95, y0 + 0.46, -4.55, mats.bedLinen);
  box(group, 2.1, 1.05, 0.14, 1.95, y0 + 0.6, -5.62, mats.woodDark);
  box(group, 0.65, 0.15, 0.38, 1.5, y0 + 0.63, -5.2, mats.bedLinen);
  box(group, 0.65, 0.15, 0.38, 2.4, y0 + 0.63, -5.2, mats.bedLinen);
  // Side tables
  box(group, 0.42, 0.42, 0.42, 0.72, y0 + 0.21, -5.35, mats.woodLight);
  box(group, 0.42, 0.42, 0.42, 3.18, y0 + 0.21, -5.35, mats.woodLight);

  // ── STORE & COMMON T/B (mid left) ──
  box(group, 0.52, 1.55, 1.25, -3.22, y0 + 0.78, -1.05, mats.warmGrey);
  box(group, 0.55, 0.42, 0.45, -3.12, y0 + 0.21, -2.35, mats.whitePlaster);

  return group;
}
