export type LightingMood = 'noon' | 'golden' | 'twilight' | 'storm';
export type SeasonId = 'spring' | 'summer' | 'autumn' | 'winter';
export type CameraPresetId = 'overlook' | 'clockhouse' | 'oak' | 'cove' | 'stormSky';
export type NavigationMode = 'orbit' | 'walk';
export type InteractionTool = 'explore' | 'select' | 'sculpt' | 'build' | 'remove';
export type BuildCatalogChoice =
  | 'random'
  | 'tavern'
  | 'windmill'
  | 'cottage'
  | 'bakery'
  | 'lighthouse'
  | 'bridge';
export type ShaderDebugMode = 'final' | 'lighting' | 'cel' | 'normals';

export const SHADER_DEBUG_INDEX: Record<ShaderDebugMode, number> = {
  final: 0,
  lighting: 1,
  cel: 2,
  normals: 3,
};

export interface RgbTuple {
  r: number;
  g: number;
  b: number;
}

export interface LightingPresetConfig {
  id: LightingMood;
  label: string;
  sunElevationDeg: number;
  sunAzimuthDeg: number;
  sunColor: string;
  sunIntensity: number;
  hemiSkyColor: string;
  hemiGroundColor: string;
  hemiIntensity: number;
  skyZenith: string;
  skyMid: string;
  skyHorizon: string;
  fogColor: string;
  fogDensity: number;
  cloudLightColor: string;
  cloudShadowColor: string;
  shadowTint: string;
  grassSunTint: string;
  grassShadowTint: string;
  waterShallow: string;
  waterDeep: string;
  windowGlow: number;
  rainOpacity: number;
  wetness: number;
  sunbeamOpacity: number;
  mistOpacity: number;
  defaultWind: number;
  defaultCloudShadow: number;
  autoLightningInterval: number; // 0 = off by default
  exposure: number;
}

export interface CameraPresetConfig {
  id: CameraPresetId;
  label: string;
  position: [number, number, number];
  target: [number, number, number];
}

export interface ShaderSettings {
  celBands: number;
  outlineStrength: number;
  cloudShadowDepth: number;
  brushDetail: number;
  debugMode: ShaderDebugMode;
}

export const DEFAULT_SHADER_SETTINGS: ShaderSettings = {
  celBands: 4,
  outlineStrength: 0.52,
  cloudShadowDepth: 0.54,
  brushDetail: 0.75,
  debugMode: 'final',
};

export const LIGHTING_PRESETS: Record<LightingMood, LightingPresetConfig> = {
  noon: {
    id: 'noon',
    label: 'Summer Noon',
    sunElevationDeg: 52,
    sunAzimuthDeg: 38,
    sunColor: '#fff1d6',
    sunIntensity: 1.92,
    hemiSkyColor: '#78befa',
    hemiGroundColor: '#3f574b',
    hemiIntensity: 0.90,
    skyZenith: '#0f56c9',
    skyMid: '#2d8ef0',
    skyHorizon: '#a8e3ff',
    fogColor: '#9cd4f0',
    fogDensity: 0.0044,
    cloudLightColor: '#ffffff',
    cloudShadowColor: '#6d8fd4',
    shadowTint: '#364b5c',
    grassSunTint: '#a5db4c',
    grassShadowTint: '#245c4c',
    waterShallow: '#38c7bc',
    waterDeep: '#184b94',
    windowGlow: 0.1,
    rainOpacity: 0,
    wetness: 0.0,
    sunbeamOpacity: 0.34,
    mistOpacity: 0.22,
    defaultWind: 0.44,
    defaultCloudShadow: 0.50,
    autoLightningInterval: 0,
    exposure: 0.92,
  },
  golden: {
    id: 'golden',
    label: 'Golden Hour',
    sunElevationDeg: 14,
    sunAzimuthDeg: 64,
    sunColor: '#f5a356',
    sunIntensity: 2.02,
    hemiSkyColor: '#eb9170',
    hemiGroundColor: '#4a3569',
    hemiIntensity: 0.78,
    skyZenith: '#21306e',
    skyMid: '#735a99',
    skyHorizon: '#efa969',
    fogColor: '#db9b76',
    fogDensity: 0.0054,
    cloudLightColor: '#ffe0bf',
    cloudShadowColor: '#6e528f',
    shadowTint: '#483069',
    grassSunTint: '#cfb044',
    grassShadowTint: '#373566',
    waterShallow: '#4aa8a3',
    waterDeep: '#22366e',
    windowGlow: 0.72,
    rainOpacity: 0,
    wetness: 0.06,
    sunbeamOpacity: 0.58,
    mistOpacity: 0.34,
    defaultWind: 0.36,
    defaultCloudShadow: 0.44,
    autoLightningInterval: 0,
    exposure: 0.92,
  },
  twilight: {
    id: 'twilight',
    label: 'Twilight',
    sunElevationDeg: 5,
    sunAzimuthDeg: 78,
    sunColor: '#98a6eb',
    sunIntensity: 1.05,
    hemiSkyColor: '#4c5ba3',
    hemiGroundColor: '#2c2252',
    hemiIntensity: 0.72,
    skyZenith: '#0a0d2e',
    skyMid: '#1f2863',
    skyHorizon: '#6b588f',
    fogColor: '#423c6e',
    fogDensity: 0.0072,
    cloudLightColor: '#aba6d4',
    cloudShadowColor: '#332959',
    shadowTint: '#2f2259',
    grassSunTint: '#629487',
    grassShadowTint: '#282252',
    waterShallow: '#2f5f7d',
    waterDeep: '#161c4a',
    windowGlow: 1.0,
    rainOpacity: 0.08,
    wetness: 0.25,
    sunbeamOpacity: 0.12,
    mistOpacity: 0.48,
    defaultWind: 0.52,
    defaultCloudShadow: 0.4,
    autoLightningInterval: 0,
    exposure: 0.90,
  },
  storm: {
    id: 'storm',
    label: 'Rainstorm',
    sunElevationDeg: 26,
    sunAzimuthDeg: 25,
    sunColor: '#9fb0cf',
    sunIntensity: 0.92,
    hemiSkyColor: '#4c5782',
    hemiGroundColor: '#312954',
    hemiIntensity: 0.72,
    skyZenith: '#161736',
    skyMid: '#2d325c',
    skyHorizon: '#585c85',
    fogColor: '#494c73',
    fogDensity: 0.0082,
    cloudLightColor: '#989ec2',
    cloudShadowColor: '#322c57',
    shadowTint: '#34295c',
    grassSunTint: '#5e9465',
    grassShadowTint: '#2c2954',
    waterShallow: '#2c6c80',
    waterDeep: '#18224d',
    windowGlow: 1.0,
    rainOpacity: 0.85,
    wetness: 0.92,
    sunbeamOpacity: 0.0,
    mistOpacity: 0.58,
    defaultWind: 0.92,
    defaultCloudShadow: 0.68,
    autoLightningInterval: 0,
    exposure: 0.88,
  },
};

export const CAMERA_PRESETS: CameraPresetConfig[] = [
  {
    id: 'overlook',
    label: 'Meadow Overlook',
    position: [-0.8, 10.6, 30.5],
    target: [-1.0, 5.8, -10.5],
  },
  {
    id: 'clockhouse',
    label: 'Clockhouse',
    position: [-0.4, 9.6, 11.8],
    target: [-12.5, 9.6, -7.5],
  },
  {
    id: 'oak',
    label: 'Hilltop Oak',
    position: [-3.2, 9.2, 4.8],
    target: [11.2, 10.6, -12.8],
  },
  {
    id: 'cove',
    label: 'Coastal Cove',
    position: [12.5, 11.8, 17.5],
    target: [30.0, -1.2, -12.0],
  },
  {
    id: 'stormSky',
    label: 'Storm Vista',
    position: [-7.5, 8.2, 32.0],
    target: [2.5, 15.5, -28.0],
  },
];

export function sunDirectionFromAngles(
  elevationDeg: number,
  azimuthDeg: number
): { x: number; y: number; z: number } {
  const elev = (Math.max(-5, Math.min(89, elevationDeg)) * Math.PI) / 180;
  const azim = (azimuthDeg * Math.PI) / 180;
  const cosE = Math.cos(elev);
  const x = Math.sin(azim) * cosE;
  const y = Math.sin(elev);
  const z = -Math.cos(azim) * cosE;
  const len = Math.hypot(x, y, z) || 1;
  return { x: x / len, y: y / len, z: z / len };
}

export function hexToRgb(hex: string): RgbTuple {
  const clean = hex.replace('#', '');
  const n = parseInt(clean, 16);
  return {
    r: ((n >> 16) & 255) / 255,
    g: ((n >> 8) & 255) / 255,
    b: (n & 255) / 255,
  };
}

export function lerpRgb(a: RgbTuple, b: RgbTuple, t: number): RgbTuple {
  const k = Math.max(0, Math.min(1, t));
  return {
    r: a.r + (b.r - a.r) * k,
    g: a.g + (b.g - a.g) * k,
    b: a.b + (b.b - a.b) * k,
  };
}

export function rgbToHex(c: RgbTuple): string {
  const toByte = (v: number) =>
    Math.max(0, Math.min(255, Math.round(v * 255)))
      .toString(16)
      .padStart(2, '0');
  return `#${toByte(c.r)}${toByte(c.g)}${toByte(c.b)}`;
}

export function lerpHex(a: string, b: string, t: number): string {
  return rgbToHex(lerpRgb(hexToRgb(a), hexToRgb(b), t));
}

export interface SeasonPalette {
  id: SeasonId;
  label: string;
  grassSunTint: string;
  grassShadowTint: string;
  leafTint: string;
  fogTint: string;
  snowFactor: number;
}

export const SEASON_PRESETS: Record<SeasonId, SeasonPalette> = {
  spring: {
    id: 'spring',
    label: 'Sakura',
    grassSunTint: '#a5df64',
    grassShadowTint: '#2b664f',
    leafTint: '#f5b8c9',
    fogTint: '#d8e4f5',
    snowFactor: 0,
  },
  summer: {
    id: 'summer',
    label: 'Summer',
    grassSunTint: '#a5db4c',
    grassShadowTint: '#245c4c',
    leafTint: '#ffffff',
    fogTint: '#9cd4f0',
    snowFactor: 0,
  },
  autumn: {
    id: 'autumn',
    label: 'Autumn',
    grassSunTint: '#c8a642',
    grassShadowTint: '#594230',
    leafTint: '#e89648',
    fogTint: '#e0be98',
    snowFactor: 0,
  },
  winter: {
    id: 'winter',
    label: 'Winter',
    grassSunTint: '#d5e2eb',
    grassShadowTint: '#5a738d',
    leafTint: '#c8dceb',
    fogTint: '#c7d9e8',
    snowFactor: 0.9,
  },
};

export const MOOD_DEFAULT_HOURS: Record<LightingMood, number> = {
  noon: 13.0,
  golden: 17.5,
  twilight: 20.0,
  storm: 14.5,
};

const TOD_KEYFRAMES: Array<{ hour: number; preset: LightingPresetConfig; azim: number }> = [
  { hour: 0, preset: LIGHTING_PRESETS.twilight, azim: 110 },
  { hour: 5.5, preset: LIGHTING_PRESETS.twilight, azim: -82 },
  { hour: 7.2, preset: LIGHTING_PRESETS.golden, azim: -68 },
  { hour: 12.5, preset: LIGHTING_PRESETS.noon, azim: 32 },
  { hour: 17.5, preset: LIGHTING_PRESETS.golden, azim: 68 },
  { hour: 20.0, preset: LIGHTING_PRESETS.twilight, azim: 92 },
  { hour: 24.0, preset: LIGHTING_PRESETS.twilight, azim: 110 },
];

/**
 * Smoothly interpolates sun position, sky gradient, fog, shadows, and warm lantern glow
 * for any hour in [0, 24].
 */
export function interpolateTimeOfDayPreset(hour: number): LightingPresetConfig {
  const h = ((hour % 24) + 24) % 24;
  let a = TOD_KEYFRAMES[0];
  let b = TOD_KEYFRAMES[1];
  for (let i = 0; i < TOD_KEYFRAMES.length - 1; i++) {
    if (h >= TOD_KEYFRAMES[i].hour && h <= TOD_KEYFRAMES[i + 1].hour) {
      a = TOD_KEYFRAMES[i];
      b = TOD_KEYFRAMES[i + 1];
      break;
    }
  }
  const span = Math.max(0.001, b.hour - a.hour);
  const t = Math.max(0, Math.min(1, (h - a.hour) / span));
  const lerpNum = (x: number, y: number) => x + (y - x) * t;

  return {
    id: h >= 19 || h < 6 ? 'twilight' : h >= 16 || h < 8 ? 'golden' : 'noon',
    label: formatTimeOfDay(h),
    sunElevationDeg: lerpNum(a.preset.sunElevationDeg, b.preset.sunElevationDeg),
    sunAzimuthDeg: lerpNum(a.azim, b.azim),
    sunColor: lerpHex(a.preset.sunColor, b.preset.sunColor, t),
    sunIntensity: lerpNum(a.preset.sunIntensity, b.preset.sunIntensity),
    hemiSkyColor: lerpHex(a.preset.hemiSkyColor, b.preset.hemiSkyColor, t),
    hemiGroundColor: lerpHex(a.preset.hemiGroundColor, b.preset.hemiGroundColor, t),
    hemiIntensity: lerpNum(a.preset.hemiIntensity, b.preset.hemiIntensity),
    skyZenith: lerpHex(a.preset.skyZenith, b.preset.skyZenith, t),
    skyMid: lerpHex(a.preset.skyMid, b.preset.skyMid, t),
    skyHorizon: lerpHex(a.preset.skyHorizon, b.preset.skyHorizon, t),
    fogColor: lerpHex(a.preset.fogColor, b.preset.fogColor, t),
    fogDensity: lerpNum(a.preset.fogDensity, b.preset.fogDensity),
    cloudLightColor: lerpHex(a.preset.cloudLightColor, b.preset.cloudLightColor, t),
    cloudShadowColor: lerpHex(a.preset.cloudShadowColor, b.preset.cloudShadowColor, t),
    shadowTint: lerpHex(a.preset.shadowTint, b.preset.shadowTint, t),
    grassSunTint: lerpHex(a.preset.grassSunTint, b.preset.grassSunTint, t),
    grassShadowTint: lerpHex(a.preset.grassShadowTint, b.preset.grassShadowTint, t),
    waterShallow: lerpHex(a.preset.waterShallow, b.preset.waterShallow, t),
    waterDeep: lerpHex(a.preset.waterDeep, b.preset.waterDeep, t),
    windowGlow: lerpNum(a.preset.windowGlow, b.preset.windowGlow),
    rainOpacity: lerpNum(a.preset.rainOpacity, b.preset.rainOpacity),
    wetness: lerpNum(a.preset.wetness, b.preset.wetness),
    sunbeamOpacity: lerpNum(a.preset.sunbeamOpacity, b.preset.sunbeamOpacity),
    mistOpacity: lerpNum(a.preset.mistOpacity, b.preset.mistOpacity),
    defaultWind: lerpNum(a.preset.defaultWind, b.preset.defaultWind),
    defaultCloudShadow: lerpNum(a.preset.defaultCloudShadow, b.preset.defaultCloudShadow),
    autoLightningInterval: 0,
    exposure: lerpNum(a.preset.exposure, b.preset.exposure),
  };
}

export function formatTimeOfDay(hour: number): string {
  const h = ((hour % 24) + 24) % 24;
  const hh = Math.floor(h);
  const mm = Math.floor((h - hh) * 60);
  return `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
}

