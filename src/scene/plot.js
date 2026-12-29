import * as THREE from 'three';

// Page 8 of Clickable-Property-Website-Guide.pdf:
// "an empty flat building plot of bare brown earth with four small wooden
// marker pegs and white string between them."
export function buildEmptyPlot() {
  const group = new THREE.Group();

  // Bare earth canvas texture
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#755c44';
  ctx.fillRect(0, 0, 512, 512);
  let seed = 313;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  for (let i = 0; i < 12000; i++) {
    const x = rand() * 512;
    const y = rand() * 512;
    const r = 1 + rand() * 3.5;
    const c = rand();
    ctx.fillStyle = c > 0.68 ? '#8b7056' : c > 0.34 ? '#634c37' : '#533e2b';
    ctx.fillRect(x, y, r, r);
  }
  const earthTex = new THREE.CanvasTexture(canvas);
  earthTex.wrapS = THREE.RepeatWrapping;
  earthTex.wrapT = THREE.RepeatWrapping;
  earthTex.repeat.set(3, 4);
  earthTex.colorSpace = THREE.SRGBColorSpace;

  const earthMat = new THREE.MeshStandardMaterial({
    map: earthTex,
    roughness: 0.98,
    metalness: 0.0,
  });

  // Flat bare earth plot matching exact 32'-8" x 50'-11" footprint
  const plotW = 10.0;
  const plotD = 14.6;
  const earth = new THREE.Mesh(new THREE.BoxGeometry(plotW, 0.14, plotD), earthMat);
  earth.position.set(0.0, 0.03, -0.35);
  earth.receiveShadow = true;
  group.add(earth);

  // Subtle setback border strip
  const woodMat = new THREE.MeshStandardMaterial({ color: 0xa67c52, roughness: 0.85 });
  const stringMat = new THREE.MeshBasicMaterial({ color: 0xf5f2eb });
  const capMat = new THREE.MeshStandardMaterial({ color: 0xdfb982, roughness: 0.45 });

  // Four corners of the proposed building footprint
  const corners = [
    [-3.7, -6.3],
    [4.4, -6.3],
    [4.4, 3.4],
    [-3.7, 3.4],
  ];

  // Plot boundary pegs (outer 4 corners)
  const pegH = 0.72;
  corners.forEach(([x, z]) => {
    const peg = new THREE.Mesh(new THREE.BoxGeometry(0.11, pegH, 0.11), woodMat);
    peg.position.set(x, pegH / 2 + 0.05, z);
    peg.castShadow = true;
    group.add(peg);

    const cap = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.08, 0.13), capMat);
    cap.position.set(x, pegH + 0.05, z);
    group.add(cap);
  });

  // Taut white marker string connecting all 4 corner pegs
  for (let i = 0; i < corners.length; i++) {
    const [x1, z1] = corners[i];
    const [x2, z2] = corners[(i + 1) % corners.length];
    const dx = x2 - x1;
    const dz = z2 - z1;
    const len = Math.hypot(dx, dz);
    const str = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, len, 6), stringMat);
    str.position.set((x1 + x2) / 2, 0.62, (z1 + z2) / 2);
    str.rotation.z = Math.PI / 2;
    str.rotation.y = -Math.atan2(dz, dx);
    group.add(str);
  }

  group.visible = false;
  return group;
}
