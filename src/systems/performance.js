// Quality profile detection & battery-saving visibility pause
// Based on How-to-Build-3D-Website.pdf Chapter 5

export const QUALITY_PROFILES = {
  low: {
    shadows: false,
    shadowMapSize: 512,
    pixelRatio: 1,
    antialias: false,
    toneMappingExposure: 1.02,
  },
  balanced: {
    shadows: true,
    shadowMapSize: 1024,
    pixelRatio: Math.min(window.devicePixelRatio || 1, 1.5),
    antialias: true,
    toneMappingExposure: 1.05,
  },
  high: {
    shadows: true,
    shadowMapSize: 2048,
    pixelRatio: Math.min(window.devicePixelRatio || 1, 2),
    antialias: true,
    toneMappingExposure: 1.08,
  },
};

export function detectQuality() {
  const isMobile = /Mobi|Android|iPhone|iPad/i.test(navigator.userAgent);
  const ram = navigator.deviceMemory;
  if (isMobile && ram && ram <= 4) return 'low';
  if (isMobile) return 'balanced';
  return 'high';
}

export function applyQualityProfile(renderer, sunLight, profileName) {
  const profile = QUALITY_PROFILES[profileName] || QUALITY_PROFILES.high;
  renderer.setPixelRatio(profile.pixelRatio);
  renderer.shadowMap.enabled = profile.shadows;
  renderer.toneMappingExposure = profile.toneMappingExposure;
  if (sunLight) {
    sunLight.castShadow = profile.shadows;
    if (profile.shadows && sunLight.shadow.mapSize.x !== profile.shadowMapSize) {
      sunLight.shadow.mapSize.set(profile.shadowMapSize, profile.shadowMapSize);
      if (sunLight.shadow.map) {
        sunLight.shadow.map.dispose();
        sunLight.shadow.map = null;
      }
    }
  }
}
