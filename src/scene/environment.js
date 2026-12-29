import * as THREE from 'three';

// Sky dome shader that smoothly transitions Dawn -> Noon -> Golden Hour -> Night
export function createEnvironment(scene) {
  const skyGeo = new THREE.SphereGeometry(120, 32, 20);
  const skyMat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: {
      uTopColor: { value: new THREE.Color('#2d4a6e') },
      uMidColor: { value: new THREE.Color('#b88964') },
      uBottomColor: { value: new THREE.Color('#1d1917') },
      uSunDir: { value: new THREE.Vector3(-0.7, 0.28, 0.65).normalize() },
      uSunColor: { value: new THREE.Color('#ffd39b') },
      uSunIntensity: { value: 0.85 },
    },
    vertexShader: /* glsl */ `
      varying vec3 vWorldPos;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uTopColor;
      uniform vec3 uMidColor;
      uniform vec3 uBottomColor;
      uniform vec3 uSunDir;
      uniform vec3 uSunColor;
      uniform float uSunIntensity;
      varying vec3 vWorldPos;
      void main() {
        vec3 dir = normalize(vWorldPos);
        float h = dir.y;
        vec3 col = h >= 0.0
          ? mix(uMidColor, uTopColor, pow(clamp(h, 0.0, 1.0), 0.55))
          : mix(uMidColor, uBottomColor, clamp(-h * 3.0, 0.0, 1.0));
        float sunDot = max(dot(dir, normalize(uSunDir)), 0.0);
        col += uSunColor * pow(sunDot, 22.0) * 0.45 * uSunIntensity;
        col += uSunColor * pow(sunDot, 240.0) * 0.9 * uSunIntensity;
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
  const sky = new THREE.Mesh(skyGeo, skyMat);
  scene.add(sky);

  // Fog softly blends distant horizon
  const fog = new THREE.FogExp2(0x3a322d, 0.011);
  scene.fog = fog;

  // 3-Point Lighting setup from How-to-Build-3D-Website.pdf
  const sunLight = new THREE.DirectionalLight(0xffdcb0, 2.2);
  sunLight.position.set(-18, 11, 16);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.set(2048, 2048);
  sunLight.shadow.camera.near = 2;
  sunLight.shadow.camera.far = 58;
  sunLight.shadow.camera.left = -16;
  sunLight.shadow.camera.right = 16;
  sunLight.shadow.camera.top = 14;
  sunLight.shadow.camera.bottom = -14;
  sunLight.shadow.bias = -0.0005;
  sunLight.shadow.normalBias = 0.03;
  scene.add(sunLight);

  const hemiLight = new THREE.HemisphereLight(0xd9cfc0, 0x3b352e, 0.95);
  scene.add(hemiLight);

  const fillLight = new THREE.DirectionalLight(0x8aa8cc, 0.55);
  fillLight.position.set(16, 8, -14);
  scene.add(fillLight);

  // Practical warm exterior accent lights (brighten at golden hour & night)
  const sconceLights = [];
  const sconcePositions = [
    [2.4, 2.2, 7.15],
    [-1.6, 3.0, 3.5],
    [-3.1, 4.9, 5.2],
    [2.1, 5.2, 2.6],
    [3.8, 5.2, 2.6],
    [-4.9, 1.4, 3.0],
    [-4.9, 1.4, -1.0],
  ];
  sconcePositions.forEach(([x, y, z]) => {
    const pl = new THREE.PointLight(0xffb45c, 1.4, 7.5, 1.8);
    pl.position.set(x, y, z);
    scene.add(pl);
    sconceLights.push(pl);
  });

  // Color keyframes for slider t in [0, 1]
  // 0.00 Dawn (06:00) | 0.30 Noon (12:00) | 0.58 Golden (16:30) | 0.80 Dusk (19:00) | 1.00 Night (22:00)
  const keys = [
    {
      t: 0.0,
      top: '#445778',
      mid: '#f0b688',
      bot: '#2a201b',
      fog: '#5e4c41',
      sunCol: '#ffd09c',
      sunInt: 1.5,
      hemiSky: '#f2c8a4',
      hemiGnd: '#3a3029',
      hemiInt: 0.85,
      fillInt: 0.4,
      windowGlow: 0.3,
      sconceInt: 1.6,
      sconceEmissive: 1.5,
      sunElev: 0.22,
      sunAzim: 1.9,
      phase: 'Dawn',
      icon: '◐',
    },
    {
      t: 0.3,
      top: '#3f76ad',
      mid: '#c7d9e8',
      bot: '#5d6558',
      fog: '#98a6b2',
      sunCol: '#fff8ec',
      sunInt: 2.65,
      hemiSky: '#dceaf7',
      hemiGnd: '#596150',
      hemiInt: 1.15,
      fillInt: 0.65,
      windowGlow: 0.06,
      sconceInt: 0.15,
      sconceEmissive: 0.25,
      sunElev: 0.92,
      sunAzim: 0.55,
      phase: 'Midday Sun',
      icon: '☀',
    },
    {
      t: 0.58,
      top: '#2e496a',
      mid: '#d99866',
      bot: '#241c17',
      fog: '#533f32',
      sunCol: '#ffc985',
      sunInt: 2.15,
      hemiSky: '#edd0aa',
      hemiGnd: '#382f28',
      hemiInt: 0.88,
      fillInt: 0.52,
      windowGlow: 0.55,
      sconceInt: 2.2,
      sconceEmissive: 2.0,
      sunElev: 0.32,
      sunAzim: -0.78,
      phase: 'Golden Hour',
      icon: '☀',
    },
    {
      t: 0.78,
      top: '#182138',
      mid: '#6c4f57',
      bot: '#141114',
      fog: '#231e24',
      sunCol: '#ff965a',
      sunInt: 0.95,
      hemiSky: '#7c7699',
      hemiGnd: '#1e1918',
      hemiInt: 0.55,
      fillInt: 0.45,
      windowGlow: 1.15,
      sconceInt: 3.4,
      sconceEmissive: 2.8,
      sunElev: 0.12,
      sunAzim: -1.15,
      phase: 'Blue Hour',
      icon: '◑',
    },
    {
      t: 1.0,
      top: '#080b14',
      mid: '#192030',
      bot: '#090808',
      fog: '#0f1116',
      sunCol: '#9ab4de',
      sunInt: 0.52,
      hemiSky: '#4a5c7a',
      hemiGnd: '#121010',
      hemiInt: 0.4,
      fillInt: 0.35,
      windowGlow: 1.55,
      sconceInt: 4.8,
      sconceEmissive: 3.4,
      sunElev: 0.58,
      sunAzim: -1.5,
      phase: 'Night',
      icon: '☾',
    },
  ];

  const cA = new THREE.Color();
  const cB = new THREE.Color();
  const lerpHex = (a, b, f) => cA.set(a).lerp(cB.set(b), f).clone();

  function setTimeOfDay(sliderVal, mats) {
    const t = Math.max(0, Math.min(1, sliderVal / 100));
    let k0 = keys[0];
    let k1 = keys[keys.length - 1];
    for (let i = 0; i < keys.length - 1; i++) {
      if (t >= keys[i].t && t <= keys[i + 1].t) {
        k0 = keys[i];
        k1 = keys[i + 1];
        break;
      }
    }
    const span = Math.max(0.0001, k1.t - k0.t);
    const f = (t - k0.t) / span;
    const lerp = (a, b) => a + (b - a) * f;

    skyMat.uniforms.uTopColor.value.copy(lerpHex(k0.top, k1.top, f));
    skyMat.uniforms.uMidColor.value.copy(lerpHex(k0.mid, k1.mid, f));
    skyMat.uniforms.uBottomColor.value.copy(lerpHex(k0.bot, k1.bot, f));
    skyMat.uniforms.uSunColor.value.copy(lerpHex(k0.sunCol, k1.sunCol, f));
    fog.color.copy(lerpHex(k0.fog, k1.fog, f));

    const elev = lerp(k0.sunElev, k1.sunElev);
    const azim = lerp(k0.sunAzim, k1.sunAzim);
    const r = 24;
    const sx = Math.sin(azim) * Math.cos(elev) * r;
    const sy = Math.sin(elev) * r;
    const sz = Math.cos(azim) * Math.cos(elev) * r;
    sunLight.position.set(sx, Math.max(2.5, sy), sz);
    skyMat.uniforms.uSunDir.value.set(sx, sy, sz).normalize();

    sunLight.color.copy(lerpHex(k0.sunCol, k1.sunCol, f));
    sunLight.intensity = lerp(k0.sunInt, k1.sunInt);
    skyMat.uniforms.uSunIntensity.value = t > 0.85 ? 0.15 : 0.9;

    hemiLight.color.copy(lerpHex(k0.hemiSky, k1.hemiSky, f));
    hemiLight.groundColor.copy(lerpHex(k0.hemiGnd, k1.hemiGnd, f));
    hemiLight.intensity = lerp(k0.hemiInt, k1.hemiInt);
    fillLight.intensity = lerp(k0.fillInt, k1.fillInt);

    const scInt = lerp(k0.sconceInt, k1.sconceInt);
    sconceLights.forEach((pl) => {
      pl.intensity = scInt;
    });

    if (mats) {
      mats.windowGlass.emissiveIntensity = lerp(k0.windowGlow, k1.windowGlow);
      mats.sconceGlow.emissiveIntensity = lerp(k0.sconceEmissive, k1.sconceEmissive);
      if (mats.sconceCone) {
        // Hourglass up-down sconce light cones fade out at noon and glow richly at dusk/night
        mats.sconceCone.opacity = Math.max(0, Math.min(0.46, (lerp(k0.sconceInt, k1.sconceInt) - 0.3) * 0.1));
      }
    }

    // Format clock string (06:00 to 22:00)
    const totalHours = 6 + t * 16;
    const hh = Math.floor(totalHours);
    const mm = Math.floor((totalHours - hh) * 60);
    const clock = `${String(hh).padStart(2, '0')}:${String(mm - (mm % 5)).padStart(2, '0')}`;
    const nearest = f < 0.5 ? k0 : k1;
    return { clock, phase: nearest.phase, icon: nearest.icon };
  }

  return { sunLight, hemiLight, fillLight, setTimeOfDay };
}
