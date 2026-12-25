import * as THREE from 'three'

export const LIGHTING_MODES = [
  { id: 'auto', label: 'Auto (Live Sydney Time)', shortLabel: 'Auto (Sydney)', hour: null },
  { id: 'morning', label: 'Morning', shortLabel: 'Morning', hour: 7.5 },
  { id: 'day', label: 'Day', shortLabel: 'Day', hour: 13.0 },
  { id: 'golden', label: 'Golden Hour', shortLabel: 'Golden Hour', hour: 17.35 },
  { id: 'night', label: 'Night', shortLabel: 'Night', hour: 22.25 },
]

export function getNextLightingMode(currentId) {
  const idx = LIGHTING_MODES.findIndex((m) => m.id === currentId)
  return LIGHTING_MODES[(idx + 1) % LIGHTING_MODES.length].id
}

export function getLightingModeMeta(modeId) {
  return LIGHTING_MODES.find((m) => m.id === modeId) || LIGHTING_MODES[0]
}

function getSydneyTimeParts(date) {
  try {
    const parts = new Intl.DateTimeFormat('en-AU', {
      timeZone: 'Australia/Sydney',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    }).formatToParts(date)

    const map = {}
    parts.forEach((p) => {
      if (p.type !== 'literal') map[p.type] = Number(p.value)
    })
    const h = (map.hour || 0) % 24
    const m = map.minute || 0
    const s = map.second || 0
    return { hours: h, minutes: m, seconds: s }
  } catch {
    return {
      hours: date.getHours(),
      minutes: date.getMinutes(),
      seconds: date.getSeconds(),
    }
  }
}

// Continuous 24h atmospheric stops (sunrise ~07:00, daytime 08:30–16:30, golden 16:30–18:30, dusk/night 18:30–07:00)
const SKY_KEYFRAMES = [
  {
    hour: 0.0,
    skyTop: '#080d1a',
    skyMid: '#111a2e',
    skyHorizon: '#1c2740',
    fogColor: '#192338',
    sunColor: '#9ab6e0',
    sunIntensity: 0.42,
    sunPosition: [-3.4, 4.6, -8.0],
    ambientColor: '#485a7a',
    ambientIntensity: 0.14,
    hemiSky: '#3b4d6e',
    hemiGround: '#1a1614',
    hemiIntensity: 0.24,
    envIntensity: 0.22,
    cityGlow: 1.0,
    cloudColor: '#253147',
    cloudOpacity: 0.22,
  },
  {
    hour: 6.25,
    skyTop: '#161e34',
    skyMid: '#2a3450',
    skyHorizon: '#594f63',
    fogColor: '#4c4658',
    sunColor: '#c4a8b0',
    sunIntensity: 0.55,
    sunPosition: [5.4, 2.2, -8.5],
    ambientColor: '#6d6778',
    ambientIntensity: 0.2,
    hemiSky: '#686b82',
    hemiGround: '#29221d',
    hemiIntensity: 0.34,
    envIntensity: 0.35,
    cityGlow: 0.72,
    cloudColor: '#6b5e6e',
    cloudOpacity: 0.34,
  },
  {
    hour: 7.0,
    skyTop: '#4c6d92',
    skyMid: '#8ba4bc',
    skyHorizon: '#e5b18c',
    fogColor: '#d9b59a',
    sunColor: '#ffd4a6',
    sunIntensity: 1.95,
    sunPosition: [5.0, 2.9, -7.8],
    ambientColor: '#e8d7c5',
    ambientIntensity: 0.34,
    hemiSky: '#d9e0e8',
    hemiGround: '#59483b',
    hemiIntensity: 0.62,
    envIntensity: 0.72,
    cityGlow: 0.12,
    cloudColor: '#f7dfd0',
    cloudOpacity: 0.5,
  },
  {
    hour: 8.5,
    skyTop: '#648db9',
    skyMid: '#9ebad4',
    skyHorizon: '#dce5ec',
    fogColor: '#d2dce4',
    sunColor: '#fff0d8',
    sunIntensity: 2.6,
    sunPosition: [4.2, 4.4, -7.0],
    ambientColor: '#eee7dc',
    ambientIntensity: 0.4,
    hemiSky: '#e8f0f7',
    hemiGround: '#6b5949',
    hemiIntensity: 0.78,
    envIntensity: 0.88,
    cityGlow: 0.0,
    cloudColor: '#f5f6f8',
    cloudOpacity: 0.55,
  },
  {
    hour: 13.0,
    skyTop: '#5b88ba',
    skyMid: '#99b9d6',
    skyHorizon: '#dce6ef',
    fogColor: '#d1dde6',
    sunColor: '#fff6e6',
    sunIntensity: 2.85,
    sunPosition: [1.8, 5.6, -6.2],
    ambientColor: '#f2ece2',
    ambientIntensity: 0.44,
    hemiSky: '#eef5fb',
    hemiGround: '#73604e',
    hemiIntensity: 0.84,
    envIntensity: 0.94,
    cityGlow: 0.0,
    cloudColor: '#ffffff',
    cloudOpacity: 0.58,
  },
  {
    hour: 16.5,
    skyTop: '#6182aa',
    skyMid: '#9eb2c4',
    skyHorizon: '#e4cfb6',
    fogColor: '#d8c5ae',
    sunColor: '#ffe0b3',
    sunIntensity: 2.45,
    sunPosition: [-3.2, 4.1, -6.8],
    ambientColor: '#ece0cf',
    ambientIntensity: 0.36,
    hemiSky: '#e8dfd4',
    hemiGround: '#64503e',
    hemiIntensity: 0.72,
    envIntensity: 0.82,
    cityGlow: 0.08,
    cloudColor: '#f6eadb',
    cloudOpacity: 0.52,
  },
  {
    hour: 17.45,
    skyTop: '#3e5478',
    skyMid: '#7d7a8e',
    skyHorizon: '#e09665',
    fogColor: '#c98f6d',
    sunColor: '#ffb573',
    sunIntensity: 2.2,
    sunPosition: [-4.8, 2.7, -7.4],
    ambientColor: '#d9b89c',
    ambientIntensity: 0.28,
    hemiSky: '#d9a98b',
    hemiGround: '#4a382c',
    hemiIntensity: 0.56,
    envIntensity: 0.65,
    cityGlow: 0.34,
    cloudColor: '#f2bfa0',
    cloudOpacity: 0.48,
  },
  {
    hour: 18.5,
    skyTop: '#1a233a',
    skyMid: '#313954',
    skyHorizon: '#6c5161',
    fogColor: '#4c3e4f',
    sunColor: '#a698b8',
    sunIntensity: 0.72,
    sunPosition: [-4.4, 2.5, -8.2],
    ambientColor: '#696275',
    ambientIntensity: 0.18,
    hemiSky: '#585c78',
    hemiGround: '#241d19',
    hemiIntensity: 0.32,
    envIntensity: 0.34,
    cityGlow: 0.82,
    cloudColor: '#5c4e60',
    cloudOpacity: 0.32,
  },
  {
    hour: 20.0,
    skyTop: '#0a1020',
    skyMid: '#141e34',
    skyHorizon: '#212e49',
    fogColor: '#1b263d',
    sunColor: '#9ab6e0',
    sunIntensity: 0.45,
    sunPosition: [-3.4, 4.6, -8.0],
    ambientColor: '#485a7a',
    ambientIntensity: 0.14,
    hemiSky: '#3b4d6e',
    hemiGround: '#1a1614',
    hemiIntensity: 0.24,
    envIntensity: 0.22,
    cityGlow: 1.0,
    cloudColor: '#253147',
    cloudOpacity: 0.22,
  },
  {
    hour: 24.0,
    skyTop: '#080d1a',
    skyMid: '#111a2e',
    skyHorizon: '#1c2740',
    fogColor: '#192338',
    sunColor: '#9ab6e0',
    sunIntensity: 0.42,
    sunPosition: [-3.4, 4.6, -8.0],
    ambientColor: '#485a7a',
    ambientIntensity: 0.14,
    hemiSky: '#3b4d6e',
    hemiGround: '#1a1614',
    hemiIntensity: 0.24,
    envIntensity: 0.22,
    cityGlow: 1.0,
    cloudColor: '#253147',
    cloudOpacity: 0.22,
  },
]

const tmpA = new THREE.Color()
const tmpB = new THREE.Color()

function lerpHex(hexA, hexB, t) {
  tmpA.set(hexA)
  tmpB.set(hexB)
  return `#${tmpA.lerp(tmpB, t).getHexString()}`
}

function lerpNum(a, b, t) {
  return a + (b - a) * t
}

function lerpVec3(a, b, t) {
  return [lerpNum(a[0], b[0], t), lerpNum(a[1], b[1], t), lerpNum(a[2], b[2], t)]
}

/**
 * Computes atmospheric & lantern lighting state from real Sydney time (or preview mode).
 * Strict Lantern Rule:
 * - Daylight (07:00 <= hour < 18:30): lantern intensity = 0, glass & filament unlit.
 * - Evening/Dusk/Night (hour >= 18:30 || hour < 07:00): soft 2700K warm pool (decay = 2, no hotspot).
 */
export function computeLightingState(modeId = 'auto', now = new Date()) {
  const modeMeta = getLightingModeMeta(modeId)
  const sydney = getSydneyTimeParts(now)
  const effectiveHour =
    modeMeta.hour !== null
      ? modeMeta.hour
      : sydney.hours + sydney.minutes / 60 + sydney.seconds / 3600

  let prev = SKY_KEYFRAMES[0]
  let next = SKY_KEYFRAMES[SKY_KEYFRAMES.length - 1]

  for (let i = 0; i < SKY_KEYFRAMES.length - 1; i += 1) {
    const a = SKY_KEYFRAMES[i]
    const b = SKY_KEYFRAMES[i + 1]
    if (effectiveHour >= a.hour && effectiveHour <= b.hour) {
      prev = a
      next = b
      break
    }
  }

  const span = Math.max(0.001, next.hour - prev.hour)
  const rawT = THREE.MathUtils.clamp((effectiveHour - prev.hour) / span, 0, 1)
  const t = rawT * rawT * (3 - 2 * rawT)

  const isLampOn = effectiveHour < 7.0 || effectiveHour >= 18.5
  const isNightPhase = effectiveHour < 6.75 || effectiveHour >= 18.5

  const formattedClock = formatClock(effectiveHour)

  // Smooth continuous weights for the curved Bondi cyclorama GLSL shader
  const morningWeight =
    effectiveHour >= 6.2 && effectiveHour < 9.5
      ? Math.sin(
          THREE.MathUtils.clamp((effectiveHour - 6.2) / 3.3, 0, 1) * Math.PI,
        )
      : 0
  const goldenWeight =
    effectiveHour >= 16.0 && effectiveHour < 19.0
      ? Math.sin(
          THREE.MathUtils.clamp((effectiveHour - 16.0) / 3.0, 0, 1) * Math.PI,
        )
      : 0
  const nightWeight =
    effectiveHour < 6.4 || effectiveHour >= 19.0
      ? 1
      : effectiveHour < 7.4
        ? 1 - THREE.MathUtils.smoothstep(effectiveHour, 6.4, 7.4)
        : effectiveHour >= 18.0
          ? THREE.MathUtils.smoothstep(effectiveHour, 18.0, 19.0)
          : 0
  const rawDay = Math.max(0, 1 - morningWeight - goldenWeight - nightWeight)
  const weightSum = Math.max(0.001, morningWeight + rawDay + goldenWeight + nightWeight)

  return {
    modeId: modeMeta.id,
    modeLabel: modeMeta.label,
    shortLabel: modeMeta.shortLabel,
    effectiveHour,
    formattedClock,
    isLampOn,
    isNightPhase,
    shaderWeights: {
      morning: morningWeight / weightSum,
      day: rawDay / weightSum,
      golden: goldenWeight / weightSum,
      night: nightWeight / weightSum,
    },
    // Soft-penumbra 2700K lantern light (strictly 0 during daylight; balanced decay=2 without harsh hotspot)
    lanternPointIntensity: isLampOn ? 2.4 : 0,
    lanternSpotIntensity: isLampOn ? 3.2 : 0,
    lanternGlassEmissive: isLampOn ? 0.55 : 0,
    lanternFilamentEmissive: isLampOn ? 2.2 : 0,
    skyTop: lerpHex(prev.skyTop, next.skyTop, t),
    skyMid: lerpHex(prev.skyMid, next.skyMid, t),
    skyHorizon: lerpHex(prev.skyHorizon, next.skyHorizon, t),
    fogColor: lerpHex(prev.fogColor, next.fogColor, t),
    sunColor: lerpHex(prev.sunColor, next.sunColor, t),
    sunIntensity: lerpNum(prev.sunIntensity, next.sunIntensity, t),
    sunPosition: lerpVec3(prev.sunPosition, next.sunPosition, t),
    ambientColor: lerpHex(prev.ambientColor, next.ambientColor, t),
    ambientIntensity: lerpNum(prev.ambientIntensity, next.ambientIntensity, t),
    hemiSky: lerpHex(prev.hemiSky, next.hemiSky, t),
    hemiGround: lerpHex(prev.hemiGround, next.hemiGround, t),
    hemiIntensity: lerpNum(prev.hemiIntensity, next.hemiIntensity, t),
    envIntensity: lerpNum(prev.envIntensity, next.envIntensity, t),
    cityGlow: lerpNum(prev.cityGlow, next.cityGlow, t),
    cloudColor: lerpHex(prev.cloudColor, next.cloudColor, t),
    cloudOpacity: lerpNum(prev.cloudOpacity, next.cloudOpacity, t),
  }
}

function formatClock(hourFloat) {
  const h24 = Math.floor(hourFloat) % 24
  const mins = Math.round((hourFloat - Math.floor(hourFloat)) * 60) % 60
  const period = h24 >= 12 ? 'PM' : 'AM'
  const h12 = h24 % 12 || 12
  return `${h12}:${String(mins).padStart(2, '0')} ${period}`
}
