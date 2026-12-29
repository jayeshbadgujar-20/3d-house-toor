import * as THREE from 'three';
import { buildRoomInteriorScene } from '../scene/roomInteriors.js';

// Implements every step of Clickable-Property-Website-Guide.pdf:
// 1. Empty Plot (pegs & white string) <-> Built Residence toggle
// 2. Vertical Floor Slider (1 = Ground, 2 = First Floor, 3 = Rooftop) + balcony view
// 3. Tap highlighted flat -> Open-drawer slide-out animation
// 4. Tap bedroom -> LIVE 3D Master Bedroom sunlight time-lapse (7:00 AM -> 6:00 PM)
//    (ZERO images from public/assets/rooms!)
// 5. Round Back button (top-left) + single short bottom hint pill + one pulse at a time

export function createTourController(callbacks) {
  const overlay = document.getElementById('tour-overlay');
  const backBtn = document.getElementById('tour-back');
  const hintEl = document.getElementById('tour-hint');
  const plotToggle = document.getElementById('tour-plot-toggle');
  const floorWrap = document.getElementById('tour-floor-wrap');
  const floorSlider = document.getElementById('tour-floor-slider');
  const floorBadge = document.getElementById('tour-floor-badge');
  const drawerBtn = document.getElementById('tour-drawer-btn');
  const bedroomBtn = document.getElementById('tour-bedroom-btn');

  // Balcony view overlay (uses real exterior elevation renders, NOT rooms/ folder!)
  const balconyView = document.getElementById('tour-balcony-view');
  const balconyImg = document.getElementById('tour-balcony-img');
  const balconyTag = document.getElementById('tour-balcony-tag');
  const balconyDesc = document.getElementById('tour-balcony-desc');

  // LIVE 3D Bedroom Sunlight Time-Lapse screen (7:00 AM -> 6:00 PM)
  const sunView = document.getElementById('tour-sun-view');
  const sunCanvas = document.getElementById('tour-sun-canvas');
  const sunSlider = document.getElementById('tour-sun-slider');
  const sunClock = document.getElementById('tour-sun-clock');
  const sunPhase = document.getElementById('tour-sun-phase');

  let sunRenderer = null;
  let sunCamera = null;
  let sunRoomData = null;
  let sunRaf = null;

  function initSunRoom() {
    if (sunRoomData) return;
    sunRenderer = new THREE.WebGLRenderer({ canvas: sunCanvas, antialias: true });
    sunRenderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    sunRenderer.shadowMap.enabled = true;
    sunRenderer.shadowMap.type = THREE.PCFSoftShadowMap;
    sunRenderer.toneMapping = THREE.ACESFilmicToneMapping;
    sunRenderer.toneMappingExposure = 1.08;
    sunRenderer.outputColorSpace = THREE.SRGBColorSpace;

    sunCamera = new THREE.PerspectiveCamera(56, window.innerWidth / window.innerHeight, 0.1, 60);
    sunRoomData = buildRoomInteriorScene('master-bed');
    sunCamera.position.set(...sunRoomData.defaultCam.pos);
    sunCamera.lookAt(...sunRoomData.defaultCam.target);
    sunRenderer.setSize(window.innerWidth, window.innerHeight, false);
  }

  function resizeSunRoom() {
    if (!sunRenderer || !sunCamera) return;
    sunRenderer.setSize(window.innerWidth, window.innerHeight, false);
    sunCamera.aspect = window.innerWidth / window.innerHeight;
    sunCamera.updateProjectionMatrix();
  }

  const sunClockTimer = new THREE.Clock();
  function renderSunRoom() {
    if (state !== 'bedroom' || !sunRoomData) return;
    sunRaf = requestAnimationFrame(renderSunRoom);
    const dt = Math.min(sunClockTimer.getDelta(), 0.05);
    sunRoomData.fans.forEach((f) => {
      f.rotation.y += dt * 1.9;
    });
    sunRenderer.render(sunRoomData.scene, sunCamera);
  }

  let state = 'building';
  let currentFloor = 1;
  let active = false;
  let debounceTimer = null;

  const FLOOR_META = {
    1: {
      name: 'Ground Floor',
      short: 'Floor 01',
      img: './assets/elevations/elevation3.jpeg',
      desc: 'Eye-level street & garden outlook past the illuminated planter wall and compound greenery.',
      zoom: 1.0,
      posY: '72%',
    },
    2: {
      name: 'First Floor · Terrace',
      short: 'Floor 02',
      img: './assets/elevations/elevation2.jpeg',
      desc: 'Elevated view across the pergola deck, white louvers, and surrounding neighborhood skyline.',
      zoom: 1.06,
      posY: '52%',
    },
    3: {
      name: 'Rooftop · Sky Deck',
      short: 'Floor 03',
      img: './assets/elevations/elevation1.jpeg',
      desc: 'Unobstructed panoramic view over the entire estate, lush trees, and wide horizon sky.',
      zoom: 1.12,
      posY: '36%',
    },
  };

  function updateSunlight(val) {
    if (!sunRoomData) return;
    const info = sunRoomData.setSunlight(val);
    sunClock.textContent = info.clock;
    sunPhase.textContent = info.phase;
  }

  function applyState(nextState) {
    state = nextState;
    if (!active) return;

    balconyView.classList.toggle('hidden', state !== 'view');
    sunView.classList.toggle('hidden', state !== 'bedroom');
    backBtn.classList.toggle('hidden', state === 'building' || state === 'plot');
    plotToggle.classList.toggle('hidden', state !== 'building' && state !== 'plot');
    floorWrap.classList.toggle('hidden', state !== 'building' && state !== 'view');
    drawerBtn.classList.toggle('hidden', state !== 'building');
    bedroomBtn.classList.toggle('hidden', state !== 'drawer');
    hintEl.classList.toggle('hidden', state === 'bedroom');

    if (state !== 'bedroom' && sunRaf) {
      cancelAnimationFrame(sunRaf);
      sunRaf = null;
    }

    plotToggle.textContent = state === 'plot' ? 'Build Villa Aurelia' : 'See Empty Plot';
    plotToggle.classList.toggle('pulse-target', state === 'plot');
    drawerBtn.classList.toggle('pulse-target', state === 'building');
    bedroomBtn.classList.toggle('pulse-target', state === 'drawer');

    if (state === 'plot') {
      hintEl.textContent = 'Empty plot with 4 marker pegs · Tap "Build Villa Aurelia" to raise the home';
      callbacks.onPlotMode(true);
      callbacks.onDrawer(false);
    } else if (state === 'building') {
      hintEl.textContent = 'Slide floors on the right for balcony views, or tap "Slide Out Flat"';
      callbacks.onPlotMode(false);
      callbacks.onDrawer(false);
      callbacks.onFocusFloor(currentFloor);
    } else if (state === 'view') {
      const info = FLOOR_META[currentFloor];
      balconyImg.src = info.img;
      balconyImg.style.transform = `scale(${info.zoom})`;
      balconyImg.style.objectPosition = `center ${info.posY}`;
      balconyTag.textContent = `${info.short} · ${info.name.toUpperCase()}`;
      balconyDesc.textContent = info.desc;
      hintEl.textContent = `View from ${info.name} · Move slider or tap Back`;
      callbacks.onPlotMode(false);
      callbacks.onDrawer(false);
    } else if (state === 'drawer') {
      hintEl.textContent = 'Furnished floor slid out · Tap "Enter Bedroom" for live 3D sunlight';
      callbacks.onPlotMode(false);
      callbacks.onDrawer(true);
    } else if (state === 'bedroom') {
      initSunRoom();
      resizeSunRoom();
      updateSunlight(Number(sunSlider.value));
      renderSunRoom();
      callbacks.onPlotMode(false);
    }
  }

  function enter() {
    active = true;
    overlay.classList.remove('hidden');
    applyState('building');
  }

  function exit() {
    active = false;
    if (sunRaf) {
      cancelAnimationFrame(sunRaf);
      sunRaf = null;
    }
    overlay.classList.add('hidden');
    balconyView.classList.add('hidden');
    sunView.classList.add('hidden');
    callbacks.onPlotMode(false);
    callbacks.onDrawer(false);
  }

  plotToggle.addEventListener('click', () => {
    applyState(state === 'plot' ? 'building' : 'plot');
  });

  floorSlider.addEventListener('input', () => {
    currentFloor = Number(floorSlider.value);
    floorBadge.textContent = FLOOR_META[currentFloor].short;
    callbacks.onFocusFloor(currentFloor);
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(() => {
      if (active && (state === 'building' || state === 'view')) {
        applyState('view');
      }
    }, 260);
  });

  drawerBtn.addEventListener('click', () => applyState('drawer'));
  bedroomBtn.addEventListener('click', () => applyState('bedroom'));

  backBtn.addEventListener('click', () => {
    if (state === 'bedroom') applyState('drawer');
    else applyState('building');
  });

  sunSlider.addEventListener('input', () => updateSunlight(Number(sunSlider.value)));
  window.addEventListener('resize', () => {
    if (state === 'bedroom') resizeSunRoom();
  });

  return { enter, exit, isActive: () => active, getState: () => state };
}
