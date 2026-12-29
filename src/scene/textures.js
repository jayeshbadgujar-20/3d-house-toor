import * as THREE from 'three';

function createCanvasTexture(size, drawFn, repeatX = 1, repeatY = 1) {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  drawFn(ctx, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

export function createMaterialLibrary() {
  // Stacked natural stone cladding (matches front-right wall in elevation2/3)
  const stoneTex = createCanvasTexture(512, (ctx, s) => {
    ctx.fillStyle = '#5e564c';
    ctx.fillRect(0, 0, s, s);
    const rows = 16;
    const rowH = s / rows;
    const palette = ['#8f8272', '#a89b8a', '#72675a', '#60584f', '#9a8670', '#7e766b', '#b5a998'];
    let seed = 42;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };
    for (let r = 0; r < rows; r++) {
      let x = -rand() * 40;
      const y = r * rowH;
      while (x < s) {
        const w = 44 + rand() * 88;
        ctx.fillStyle = palette[Math.floor(rand() * palette.length)];
        ctx.fillRect(x + 2, y + 2, w - 3, rowH - 3);
        // subtle highlight top edge
        ctx.fillStyle = 'rgba(255,248,238,0.12)';
        ctx.fillRect(x + 2, y + 2, w - 3, 2);
        // subtle shadow bottom edge
        ctx.fillStyle = 'rgba(0,0,0,0.22)';
        ctx.fillRect(x + 2, y + rowH - 4, w - 3, 2);
        x += w;
      }
    }
  }, 2.2, 1.4);

  // Grey terrace stone tiles (matches rooftop & balcony tiles in elevation1)
  const terraceTileTex = createCanvasTexture(512, (ctx, s) => {
    ctx.fillStyle = '#6f6f6d';
    ctx.fillRect(0, 0, s, s);
    const n = 4;
    const cell = s / n;
    let seed = 101;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };
    for (let y = 0; y < n; y++) {
      for (let x = 0; x < n; x++) {
        const v = 118 + Math.floor(rand() * 24);
        ctx.fillStyle = `rgb(${v}, ${v - 2}, ${v - 5})`;
        ctx.fillRect(x * cell + 3, y * cell + 3, cell - 6, cell - 6);
        // stone speckle
        for (let k = 0; k < 140; k++) {
          const sx = x * cell + 4 + rand() * (cell - 8);
          const sy = y * cell + 4 + rand() * (cell - 8);
          ctx.fillStyle = rand() > 0.5 ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.08)';
          ctx.fillRect(sx, sy, 2, 2);
        }
      }
    }
  }, 5, 5);

  // Textured charcoal plaster (matches dark accent wall & right portal frame)
  const charcoalTex = createCanvasTexture(256, (ctx, s) => {
    ctx.fillStyle = '#3a3632';
    ctx.fillRect(0, 0, s, s);
    let seed = 77;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };
    for (let i = 0; i < 4500; i++) {
      const x = rand() * s;
      const y = rand() * s;
      ctx.fillStyle = rand() > 0.5 ? 'rgba(255,255,255,0.045)' : 'rgba(0,0,0,0.12)';
      ctx.fillRect(x, y, 2, 1 + rand() * 3);
    }
  }, 3, 2);

  // Natural lawn grass
  const grassTex = createCanvasTexture(512, (ctx, s) => {
    ctx.fillStyle = '#475c32';
    ctx.fillRect(0, 0, s, s);
    let seed = 19;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };
    for (let i = 0; i < 8000; i++) {
      const x = rand() * s;
      const y = rand() * s;
      const shade = rand();
      ctx.fillStyle = shade > 0.65 ? '#5b723f' : shade > 0.3 ? '#3e522b' : '#4e6336';
      ctx.fillRect(x, y, 2, 3);
    }
  }, 10, 10);

  // Warm interior vitrified tile floor
  const interiorTileTex = createCanvasTexture(256, (ctx, s) => {
    ctx.fillStyle = '#c8beae';
    ctx.fillRect(0, 0, s, s);
    const cell = s / 2;
    ctx.fillStyle = '#d9d0c1';
    ctx.fillRect(2, 2, cell - 4, cell - 4);
    ctx.fillRect(cell + 2, cell + 2, cell - 4, cell - 4);
    ctx.fillStyle = '#d4cab9';
    ctx.fillRect(cell + 2, 2, cell - 4, cell - 4);
    ctx.fillRect(2, cell + 2, cell - 4, cell - 4);
  }, 6, 6);

  // Shared materials cache (How-to-Build-3D-Website.pdf: Share Materials)
  return {
    whitePlaster: new THREE.MeshStandardMaterial({
      color: 0xeae6df,
      roughness: 0.85,
      metalness: 0.02,
    }),
    warmGrey: new THREE.MeshStandardMaterial({
      color: 0x8d8880,
      roughness: 0.82,
      metalness: 0.03,
    }),
    charcoal: new THREE.MeshStandardMaterial({
      map: charcoalTex,
      color: 0x524c46,
      roughness: 0.9,
      metalness: 0.04,
    }),
    peachAccent: new THREE.MeshStandardMaterial({
      color: 0xd99b6a,
      roughness: 0.68,
      metalness: 0.04,
    }),
    stoneClad: new THREE.MeshStandardMaterial({
      map: stoneTex,
      roughness: 0.88,
      metalness: 0.02,
    }),
    terraceTile: new THREE.MeshStandardMaterial({
      map: terraceTileTex,
      roughness: 0.78,
      metalness: 0.05,
    }),
    interiorFloor: new THREE.MeshStandardMaterial({
      map: interiorTileTex,
      roughness: 0.38,
      metalness: 0.08,
    }),
    bedroomFloor: new THREE.MeshStandardMaterial({
      color: 0x9f7c58,
      roughness: 0.45,
      metalness: 0.06,
    }),
    bathFloor: new THREE.MeshStandardMaterial({
      color: 0x9aa3a6,
      roughness: 0.35,
      metalness: 0.1,
    }),
    woodDark: new THREE.MeshStandardMaterial({
      color: 0x5a3c28,
      roughness: 0.52,
      metalness: 0.05,
    }),
    woodLight: new THREE.MeshStandardMaterial({
      color: 0xa47b56,
      roughness: 0.58,
      metalness: 0.03,
    }),
    metalGate: new THREE.MeshStandardMaterial({
      color: 0x8a8e92,
      roughness: 0.38,
      metalness: 0.72,
    }),
    metalRail: new THREE.MeshStandardMaterial({
      color: 0xd2d5d8,
      roughness: 0.25,
      metalness: 0.85,
    }),
    glassRailing: new THREE.MeshPhysicalMaterial({
      color: 0xbfd4e0,
      transparent: true,
      opacity: 0.34,
      roughness: 0.08,
      metalness: 0.1,
      side: THREE.DoubleSide,
    }),
    windowGlass: new THREE.MeshStandardMaterial({
      color: 0x202730,
      emissive: 0xffa652,
      emissiveIntensity: 0.38,
      roughness: 0.15,
      metalness: 0.6,
    }),
    sconceGlow: new THREE.MeshStandardMaterial({
      color: 0xffe4b5,
      emissive: 0xffb35c,
      emissiveIntensity: 1.6,
      roughness: 0.2,
    }),
    // Additive soft warm light-cone wash for hourglass up-down wall sconces (faded by Day/Night slider)
    sconceCone: new THREE.MeshBasicMaterial({
      color: 0xffba63,
      transparent: true,
      opacity: 0.34,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
    }),
    blackCoping: new THREE.MeshStandardMaterial({
      color: 0x1e1f22,
      roughness: 0.32,
      metalness: 0.25,
    }),
    flowerOrange: new THREE.MeshStandardMaterial({
      color: 0xe37632,
      roughness: 0.85,
    }),
    flowerPink: new THREE.MeshStandardMaterial({
      color: 0xd98fa6,
      roughness: 0.85,
    }),
    lavender: new THREE.MeshStandardMaterial({
      color: 0x7b6b8d,
      roughness: 0.88,
    }),
    grass: new THREE.MeshStandardMaterial({
      map: grassTex,
      roughness: 0.96,
      metalness: 0.0,
    }),
    concrete: new THREE.MeshStandardMaterial({
      color: 0xbcb7ae,
      roughness: 0.85,
      metalness: 0.02,
    }),
    road: new THREE.MeshStandardMaterial({
      color: 0x2c2e32,
      roughness: 0.92,
      metalness: 0.04,
    }),
    foliage: new THREE.MeshStandardMaterial({
      color: 0x3b6030,
      roughness: 0.82,
      metalness: 0.02,
    }),
    foliageLight: new THREE.MeshStandardMaterial({
      color: 0x56803e,
      roughness: 0.78,
      metalness: 0.02,
    }),
    sofaFabric: new THREE.MeshStandardMaterial({
      color: 0xd8cdb8,
      roughness: 0.92,
    }),
    bedLinen: new THREE.MeshStandardMaterial({
      color: 0xeee9e0,
      roughness: 0.9,
    }),
    accentPillow: new THREE.MeshStandardMaterial({
      color: 0xc98b5b,
      roughness: 0.88,
    }),
    quartzCounter: new THREE.MeshStandardMaterial({
      color: 0xe7e1d7,
      roughness: 0.25,
      metalness: 0.08,
    }),
    brass: new THREE.MeshStandardMaterial({
      color: 0xdfb982,
      roughness: 0.28,
      metalness: 0.82,
    }),
  };
}
