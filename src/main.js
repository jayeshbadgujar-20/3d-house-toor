import './style.css';
import * as THREE from 'three';
import { CAMERA_PRESETS, ELEVATIONS, ROOMS } from './config.js';
import { createMaterialLibrary } from './scene/textures.js';
import { createEnvironment } from './scene/environment.js';
import { buildResidence } from './scene/residence.js';
import { buildFurniture } from './scene/furniture.js';
import { buildNeighbourhood } from './scene/neighbourhood.js';
import { buildEmptyPlot } from './scene/plot.js';
import { createCameraController } from './systems/camera.js';
import { createHotspots } from './systems/hotspots.js';
import { applyQualityProfile, detectQuality } from './systems/performance.js';
import { createRoomViewer } from './ui/roomViewer.js';
import { createElevationGallery } from './ui/gallery.js';
import { createModals } from './ui/modal.js';
import { createTourController } from './ui/tour.js';

const loaderOverlay = document.getElementById('loader-overlay');
const loaderBar = document.getElementById('loader-bar');
const loaderStatus = document.getElementById('loader-status');

function setProgress(pct, label) {
  loaderBar.style.width = `${pct}%`;
  if (label) loaderStatus.textContent = label;
}

// Initialize UI modules immediately (even if WebGL fails)
const gallery = createElevationGallery(ELEVATIONS);
const roomViewer = createRoomViewer(ROOMS);
createModals();

const solarSlider = document.getElementById('solar-slider');
const solarTime = document.getElementById('solar-time');
const solarPhase = document.getElementById('solar-phase');
const solarIcon = document.getElementById('solar-icon');

// Core 3D Scene Boot
let renderer;
let scene;
let camera;
let sunLight;
let setTimeOfDay;
let mats;
let residence;
let emptyPlot;
let camCtrl;
let hotspots;
let currentMode = '3d';
let targetRoofLift = 0;
let currentRoofLift = 0;
let targetFirstFloorLift = 0;
let currentFirstFloorLift = 0;
let targetDrawerSlide = 0;
let currentDrawerSlide = 0;
let pinsEnabled = true;

try {
  const canvas = document.getElementById('scene-canvas');
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  setProgress(28, 'Crafting procedural materials…');
  scene = new THREE.Scene();
  camera = new THREE.PerspectiveCamera(38, window.innerWidth / window.innerHeight, 0.2, 240);

  mats = createMaterialLibrary();
  const env = createEnvironment(scene);
  sunLight = env.sunLight;
  setTimeOfDay = env.setTimeOfDay;

  setProgress(56, 'Assembling Villa Aurelia geometry…');
  const neighbourhood = buildNeighbourhood(mats);
  scene.add(neighbourhood);

  residence = buildResidence(mats);
  scene.add(residence.root);

  emptyPlot = buildEmptyPlot();
  scene.add(emptyPlot);

  const furniture = buildFurniture(mats);
  residence.groundGroup.add(furniture);

  setProgress(82, 'Calibrating solar lighting & hotspots…');
  camCtrl = createCameraController(camera, canvas, CAMERA_PRESETS.hero);

  // Hotspots projected 1:1 from 3D room coordinates
  hotspots = createHotspots(
    ROOMS,
    document.getElementById('hotspot-layer'),
    document.getElementById('hover-card'),
    (room) => roomViewer.open(room)
  );

  // Auto-detect device quality profile
  const detected = detectQuality();
  applyQualityProfile(renderer, sunLight, detected);
  document.querySelectorAll('.q-btn').forEach((b) => {
    b.classList.toggle('active', b.dataset.quality === detected);
  });

  // Initial golden hour lighting
  const initialSolar = setTimeOfDay(Number(solarSlider.value), mats);
  solarTime.textContent = initialSolar.clock;
  solarPhase.textContent = initialSolar.phase;
  solarIcon.textContent = initialSolar.icon;
  gallery.applySolarGrade(Number(solarSlider.value));

  setProgress(100, 'Ready');
  setTimeout(() => loaderOverlay.classList.add('done'), 420);
} catch (err) {
  console.error('WebGL initialization failed:', err);
  document.getElementById('webgl-fallback').classList.remove('hidden');
  loaderOverlay.classList.add('done');
}

// ── Mode Switching (3D / 45° Cutaway / 90° Floorplan / Elevations) ──
const heroCaption = document.getElementById('hero-caption');
const levelRail = document.getElementById('level-rail');
const roofLiftBtn = document.getElementById('btn-roof-lift');
const roofLiftLabel = document.getElementById('roof-lift-label');
const hintPill = document.getElementById('hint-pill');

function setRoofLift(state) {
  // state: 'closed' | 'roof' | 'open'
  if (state === 'closed') {
    targetRoofLift = 0;
    targetFirstFloorLift = 0;
    roofLiftBtn.classList.remove('active');
    roofLiftLabel.textContent = 'Lift';
  } else if (state === 'roof') {
    targetRoofLift = 4.6;
    targetFirstFloorLift = 0;
    roofLiftBtn.classList.add('active');
    roofLiftLabel.textContent = 'Drop';
  } else {
    targetRoofLift = 11.2;
    targetFirstFloorLift = 8.4;
    roofLiftBtn.classList.add('active');
    roofLiftLabel.textContent = 'Drop';
  }
}

function setMode(mode) {
  currentMode = mode;
  document.querySelectorAll('.mode-btn').forEach((b) => {
    b.classList.toggle('active', b.dataset.mode === mode);
  });

  if (mode === 'tour') {
    gallery.setVisible(false);
    heroCaption.classList.add('hidden-soft');
    levelRail.classList.add('dimmed');
    if (hotspots) hotspots.setVisible(false);
    tour.enter();
    return;
  }

  tour.exit();
  if (emptyPlot) emptyPlot.visible = false;
  if (residence) residence.root.visible = true;
  targetDrawerSlide = 0;

  if (mode === 'elevations') {
    gallery.setVisible(true);
    if (hotspots) hotspots.setVisible(false);
    heroCaption.classList.add('hidden-soft');
    levelRail.classList.add('dimmed');
    hintPill.textContent = 'Switch elevation renders below · Drag Day/Night slider to grade lighting';
    return;
  }

  gallery.setVisible(false);
  levelRail.classList.remove('dimmed');
  if (hotspots) hotspots.setVisible(pinsEnabled);

  if (!camCtrl) return;

  if (mode === '3d') {
    heroCaption.classList.remove('hidden-soft');
    setRoofLift('closed');
    if (residence) residence.firstFloorGroup.visible = true;
    if (residence) residence.roofGroup.visible = true;
    camCtrl.flyTo(CAMERA_PRESETS.hero);
    hintPill.textContent = 'Drag to orbit · Scroll to zoom · Click any room pin';
  } else if (mode === 'cutaway') {
    heroCaption.classList.add('hidden-soft');
    setRoofLift('open');
    camCtrl.flyTo(CAMERA_PRESETS.cutaway);
    hintPill.textContent = '45° Detachable Cutaway · Click any ground-floor pin for 112° room view';
  } else if (mode === 'topdown') {
    heroCaption.classList.add('hidden-soft');
    setRoofLift('open');
    camCtrl.flyTo(CAMERA_PRESETS.topdown);
    hintPill.textContent = '90° Dimensioned Top-Down Plan · Click a room to step inside';
  }
}

// Initialize Clickable Property Guide Tour Controller
const tour = createTourController({
  onPlotMode(isPlot) {
    if (residence) residence.root.visible = !isPlot;
    if (emptyPlot) emptyPlot.visible = isPlot;
    if (isPlot && camCtrl) {
      camCtrl.flyTo(CAMERA_PRESETS.aerial, 0.9);
    } else if (camCtrl) {
      camCtrl.flyTo(CAMERA_PRESETS.hero, 0.9);
    }
  },
  onDrawer(isOpen) {
    if (isOpen) {
      targetDrawerSlide = 5.4;
      setRoofLift('open');
      if (camCtrl) camCtrl.flyTo({ pos: [-10.5, 8.8, 15.8], target: [0.3, 1.5, 3.2], fov: 39 }, 0.85);
    } else {
      targetDrawerSlide = 0;
      setRoofLift('closed');
      if (camCtrl) camCtrl.flyTo(CAMERA_PRESETS.hero, 0.85);
    }
  },
  onFocusFloor(floorNum) {
    if (!camCtrl) return;
    if (floorNum === 1) camCtrl.flyTo(CAMERA_PRESETS.front, 0.85);
    if (floorNum === 2) camCtrl.flyTo(CAMERA_PRESETS.terrace, 0.85);
    if (floorNum === 3) camCtrl.flyTo(CAMERA_PRESETS.aerial, 0.85);
  },
});

document.querySelectorAll('.mode-btn').forEach((btn) => {
  btn.addEventListener('click', () => setMode(btn.dataset.mode));
});

// Camera Presets bar
document.querySelectorAll('.preset-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.preset-btn').forEach((b) => b.classList.toggle('active', b === btn));
    if (currentMode === 'elevations') setMode('3d');
    const preset = CAMERA_PRESETS[btn.dataset.preset];
    if (preset && camCtrl) {
      if (btn.dataset.preset === 'terrace') {
        setRoofLift('roof');
      } else if (btn.dataset.preset !== 'aerial') {
        setRoofLift('closed');
      }
      camCtrl.flyTo(preset);
    }
  });
});

// Level Rail selector (Floor 01 / 02 / 03)
document.querySelectorAll('.level-pill').forEach((pill) => {
  pill.addEventListener('click', () => {
    document.querySelectorAll('.level-pill').forEach((p) => p.classList.toggle('active', p === pill));
    const lv = pill.dataset.level;
    if (!camCtrl) return;
    if (currentMode === 'elevations') setMode('3d');
    if (lv === 'ground') {
      setRoofLift('open');
      camCtrl.flyTo(CAMERA_PRESETS.cutaway);
    } else if (lv === 'first') {
      setRoofLift('roof');
      camCtrl.flyTo(CAMERA_PRESETS.terrace);
    } else {
      setRoofLift('closed');
      camCtrl.flyTo(CAMERA_PRESETS.aerial);
    }
  });
});

// Roof Lift Toggle
roofLiftBtn.addEventListener('click', () => {
  if (targetFirstFloorLift > 0 || targetRoofLift > 0) {
    setRoofLift('closed');
  } else {
    setRoofLift('open');
  }
});

// Room Pins Toggle
const pinsBtn = document.getElementById('btn-pins');
pinsBtn.addEventListener('click', () => {
  pinsEnabled = !pinsEnabled;
  pinsBtn.classList.toggle('active', pinsEnabled);
  if (hotspots && currentMode !== 'elevations') {
    hotspots.setVisible(pinsEnabled);
  }
});

// Live 0–100% Day / Golden Hour / Night Slider
solarSlider.addEventListener('input', (e) => {
  const val = Number(e.target.value);
  if (setTimeOfDay) {
    const info = setTimeOfDay(val, mats);
    solarTime.textContent = info.clock;
    solarPhase.textContent = info.phase;
    solarIcon.textContent = info.icon;
  }
  gallery.applySolarGrade(val);
  roomViewer.setSunlight(val);
});

// Quality Profile Switcher
document.querySelectorAll('.q-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    const q = btn.dataset.quality;
    document.querySelectorAll('.q-btn').forEach((b) => b.classList.toggle('active', b === btn));
    if (renderer && sunLight) {
      applyQualityProfile(renderer, sunLight, q);
    }
  });
});

// Responsive Resize
window.addEventListener('resize', () => {
  if (!renderer || !camera) return;
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

// Pause rendering when tab is hidden (battery savings from PDF guide)
let paused = false;
document.addEventListener('visibilitychange', () => {
  paused = document.hidden;
});

// ── Main Render Loop ──
const clock = new THREE.Clock();
if (renderer) {
  renderer.setAnimationLoop(() => {
    if (paused) return;
    const dt = Math.min(clock.getDelta(), 0.05);

    // Smoothly animate detachable roof & first-floor lift + open-drawer slide-out!
    currentRoofLift += (targetRoofLift - currentRoofLift) * 0.075;
    currentFirstFloorLift += (targetFirstFloorLift - currentFirstFloorLift) * 0.075;
    currentDrawerSlide += (targetDrawerSlide - currentDrawerSlide) * 0.09;

    if (residence) {
      residence.roofGroup.position.y = currentRoofLift;
      residence.firstFloorGroup.position.y = currentFirstFloorLift;
      residence.groundGroup.position.z = currentDrawerSlide;
      // Hide lifted upper floors gently when straight top-down & fully lifted
      residence.firstFloorGroup.visible = currentFirstFloorLift < 6.8 || currentMode !== 'topdown';
      residence.roofGroup.visible = currentRoofLift < 8.8 || currentMode !== 'topdown';
    }

    camCtrl.update(dt);
    if (currentMode !== 'elevations') {
      renderer.render(scene, camera);
      hotspots.update(camera, window.innerWidth, window.innerHeight, currentFirstFloorLift);
    }
  });
}
