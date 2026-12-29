import * as THREE from 'three';
import { buildRoomInteriorScene } from '../scene/roomInteriors.js';

// Live interactive 3D room viewer built purely in code (zero images from public/assets/rooms!)
export function createRoomViewer(rooms) {
  const modal = document.getElementById('room-modal');
  const stage = document.getElementById('rv-stage');
  const canvas = document.getElementById('rv-canvas');
  const closeBtn = document.getElementById('rv-close');
  const backdrop = document.getElementById('rv-backdrop');

  const eyebrow = document.getElementById('rv-eyebrow');
  const title = document.getElementById('rv-title');
  const dims = document.getElementById('rv-dims');
  const desc = document.getElementById('rv-desc');
  const navEl = document.getElementById('rv-nav');
  const compassArc = document.getElementById('compass-arc');
  const compassDeg = document.getElementById('compass-deg');

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const camera = new THREE.PerspectiveCamera(58, 16 / 9, 0.1, 60);
  const sceneCache = new Map();

  let activeData = null;
  let isOpen = false;
  let rafId = null;
  let yaw = 0;
  let pitch = 0;
  let targetYaw = 0;
  let targetPitch = 0;
  let baseYaw = 0;
  let fov = 58;
  let targetFov = 58;
  let dragging = false;
  let lastX = 0;
  let lastY = 0;
  let currentSun = 45;

  // Quick-switch room chips
  rooms.forEach((r) => {
    const chip = document.createElement('button');
    chip.className = 'rv-chip';
    chip.dataset.id = r.id;
    chip.textContent = r.name;
    chip.addEventListener('click', () => loadRoom(r));
    navEl.appendChild(chip);
  });

  function resize() {
    const rect = stage.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    renderer.setSize(rect.width, rect.height, false);
    camera.aspect = rect.width / rect.height;
    camera.updateProjectionMatrix();
  }

  function updateCompass() {
    const deg = Math.round(THREE.MathUtils.radToDeg(-(yaw - baseYaw)));
    const halfFov = THREE.MathUtils.degToRad(Math.max(24, fov * 0.55));
    const center = -Math.PI / 2 + THREE.MathUtils.degToRad(deg);
    const r = 44;
    const x1 = 50 + Math.cos(center - halfFov) * r;
    const y1 = 50 + Math.sin(center - halfFov) * r;
    const x2 = 50 + Math.cos(center + halfFov) * r;
    const y2 = 50 + Math.sin(center + halfFov) * r;
    compassArc.setAttribute('d', `M 50 50 L ${x1.toFixed(1)} ${y1.toFixed(1)} A ${r} ${r} 0 0 1 ${x2.toFixed(1)} ${y2.toFixed(1)} Z`);
    compassDeg.textContent = `${deg >= 0 ? '+' : ''}${deg}° · 3D`;
  }

  function loadRoom(room) {
    eyebrow.textContent = `${room.level} · LIVE 3D INTERIOR · ${room.orientation.toUpperCase()}`;
    title.textContent = room.name;
    dims.textContent = room.dims;
    desc.textContent = room.description;

    navEl.querySelectorAll('.rv-chip').forEach((c) => {
      c.classList.toggle('active', c.dataset.id === room.id);
    });

    if (!sceneCache.has(room.id)) {
      sceneCache.set(room.id, buildRoomInteriorScene(room.id));
    }
    activeData = sceneCache.get(room.id);
    activeData.setSunlight(currentSun);

    const dc = activeData.defaultCam;
    camera.position.set(...dc.pos);
    const dx = dc.target[0] - dc.pos[0];
    const dz = dc.target[2] - dc.pos[2];
    baseYaw = Math.atan2(-dx, -dz);
    yaw = baseYaw;
    targetYaw = baseYaw;
    pitch = -0.06;
    targetPitch = -0.06;
    fov = dc.fov || 58;
    targetFov = fov;
  }

  const clock = new THREE.Clock();
  function renderLoop() {
    if (!isOpen || !activeData) return;
    rafId = requestAnimationFrame(renderLoop);
    const dt = Math.min(clock.getDelta(), 0.05);

    yaw += (targetYaw - yaw) * 0.12;
    pitch += (targetPitch - pitch) * 0.12;
    fov += (targetFov - fov) * 0.1;

    // Gentle spinning ceiling fans inside 3D rooms
    activeData.fans.forEach((f) => {
      f.rotation.y += dt * 2.1;
    });

    camera.fov = fov;
    camera.updateProjectionMatrix();
    camera.rotation.set(pitch, yaw, 0, 'YXZ');
    renderer.render(activeData.scene, camera);
    updateCompass();
  }

  function open(room, sunVal) {
    if (typeof sunVal === 'number') currentSun = sunVal;
    isOpen = true;
    modal.classList.remove('hidden');
    loadRoom(room);
    requestAnimationFrame(() => {
      resize();
      renderLoop();
    });
  }

  function setSunlight(val) {
    currentSun = val;
    if (activeData) activeData.setSunlight(val);
  }

  function close() {
    isOpen = false;
    modal.classList.add('hidden');
    if (rafId) cancelAnimationFrame(rafId);
  }

  // Smooth drag look around inside 3D room
  stage.addEventListener('pointerdown', (e) => {
    dragging = true;
    lastX = e.clientX;
    lastY = e.clientY;
    stage.setPointerCapture(e.pointerId);
  });
  stage.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    const dx = e.clientX - lastX;
    const dy = e.clientY - lastY;
    lastX = e.clientX;
    lastY = e.clientY;
    targetYaw = THREE.MathUtils.clamp(targetYaw + dx * 0.004, baseYaw - 1.25, baseYaw + 1.25);
    targetPitch = THREE.MathUtils.clamp(targetPitch - dy * 0.003, -0.45, 0.35);
  });
  stage.addEventListener('pointerup', () => {
    dragging = false;
  });
  stage.addEventListener('wheel', (e) => {
    e.preventDefault();
    targetFov = THREE.MathUtils.clamp(targetFov + e.deltaY * 0.03, 36, 74);
  }, { passive: false });

  window.addEventListener('resize', () => {
    if (isOpen) resize();
  });
  closeBtn.addEventListener('click', close);
  backdrop.addEventListener('click', close);

  return { open, close, setSunlight };
}
