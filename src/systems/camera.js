import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import * as THREE from 'three';

export function createCameraController(camera, domElement, initialPreset) {
  const controls = new OrbitControls(camera, domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.06;
  controls.maxPolarAngle = Math.PI / 2 - 0.03; // Prevent going underground
  controls.minDistance = 5.5;
  controls.maxDistance = 38;
  controls.target.set(...initialPreset.target);
  camera.position.set(...initialPreset.pos);
  camera.fov = initialPreset.fov;
  camera.updateProjectionMatrix();

  let animating = false;
  let elapsed = 0;
  let duration = 1.0;
  const startPos = new THREE.Vector3();
  const endPos = new THREE.Vector3();
  const startTarget = new THREE.Vector3();
  const endTarget = new THREE.Vector3();
  let startFov = initialPreset.fov;
  let endFov = initialPreset.fov;

  // Cancel transition if user starts dragging manually
  controls.addEventListener('start', () => {
    animating = false;
  });

  function flyTo(preset, dur = 1.05) {
    startPos.copy(camera.position);
    endPos.set(...preset.pos);
    startTarget.copy(controls.target);
    endTarget.set(...preset.target);
    startFov = camera.fov;
    endFov = preset.fov || 38;
    duration = dur;
    elapsed = 0;
    animating = true;
  }

  function update(dt) {
    if (animating) {
      elapsed += dt;
      const raw = Math.min(1, elapsed / duration);
      // Smooth cubic ease-out
      const t = 1 - Math.pow(1 - raw, 3);
      camera.position.lerpVectors(startPos, endPos, t);
      controls.target.lerpVectors(startTarget, endTarget, t);
      camera.fov = startFov + (endFov - startFov) * t;
      camera.updateProjectionMatrix();
      if (raw >= 1) animating = false;
    }
    controls.update();
  }

  return { controls, flyTo, update };
}
