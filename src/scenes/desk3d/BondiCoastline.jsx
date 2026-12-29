import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { createBondiPanoramaMaps, useProceduralMaps } from './materials'

// Concave curved 3D panoramic cyclorama preserving exact 3:2 photo aspect ratio
// Center at [0, 0.55, -1.0] with radius = 21 => apex sits at z = -22 (natural 3D depth & parallax)
const CYC_RADIUS = 21.0
const CYC_ARC_ANGLE = 1.68
const CYC_HEIGHT = (CYC_RADIUS * CYC_ARC_ANGLE) / 1.5
const CYC_THETA_START = Math.PI - CYC_ARC_ANGLE / 2

const CYCLORAMA_VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

// Dynamic time-of-day exterior grading shader: actively shifts exposure, shadow lift, color
// temperature, upper-sky atmospheric haze, and night window lights across Morning / Midday / Golden / Night.
const CYCLORAMA_FRAGMENT_SHADER = /* glsl */ `
  uniform sampler2D uTexture;
  uniform float uMorning;
  uniform float uDay;
  uniform float uGolden;
  uniform float uNight;

  varying vec2 vUv;

  vec3 adjustContrast(vec3 col, float contrast) {
    return clamp((col - 0.5) * contrast + 0.5, 0.0, 2.0);
  }

  void main() {
    // Flip U horizontally for THREE.BackSide cylinder interior so panorama matches original photo
    vec2 uv = vec2(1.0 - vUv.x, vUv.y);
    vec3 src = texture2D(uTexture, uv).rgb;
    float luma = dot(src, vec3(0.2126, 0.7152, 0.0722));
    float skyMask = smoothstep(0.50, 0.78, uv.y);
    float horizonMask = smoothstep(0.40, 0.58, uv.y) * (1.0 - smoothstep(0.64, 0.85, uv.y));
    float shadowMask = 1.0 - smoothstep(0.06, 0.44, luma);

    // 1. MORNING: Cool crisp morning haze, lifted shadows, balanced cool-warm daylight tint
    vec3 morningCol = src + vec3(0.045, 0.052, 0.068) * shadowMask;
    morningCol = pow(max(morningCol, vec3(0.0)), vec3(0.95)) * vec3(1.02, 1.04, 1.12);
    morningCol = mix(morningCol, vec3(0.76, 0.84, 0.94), 0.16 * skyMask + 0.12 * horizonMask);

    // 2. MIDDAY: High-key exposure boost (+40%), strong cool/blue white-balance shift neutralizing
    // warm sunset orange into crisp bright midday coastal daylight, lifted dark shadows, pale-blue sky haze
    vec3 dayLifted = src + vec3(0.075, 0.088, 0.11) * shadowMask;
    vec3 dayNeutral = pow(max(dayLifted, vec3(0.0)), vec3(0.86));
    // Neutralize golden orange cast -> crisp cool coastal midday daylight
    vec3 dayCol = dayNeutral * vec3(1.16, 1.34, 1.62);
    dayCol = adjustContrast(dayCol, 1.05);
    dayCol = mix(dayCol, vec3(0.78, 0.90, 1.04), 0.30 * skyMask + 0.14 * horizonMask);

    // 3. AFTERNOON / GOLDEN HOUR: Warm golden-amber highlights & rich sunset contrast matching indoor sunbeams
    vec3 goldenCol = pow(max(src, vec3(0.0)), vec3(1.10)) * vec3(1.18, 0.85, 0.56);
    goldenCol = adjustContrast(goldenCol, 1.12);
    goldenCol = mix(goldenCol, vec3(0.96, 0.64, 0.38), 0.16 * horizonMask);
    goldenCol = mix(goldenCol, goldenCol * vec3(0.78, 0.78, 0.92), 0.24 * skyMask);

    // 4. NIGHT: Deep dark indigo/navy grade with crushed ambient + thresholded warm building/coastal lights
    vec3 nightBase = pow(max(src, vec3(0.0)), vec3(1.55)) * vec3(0.065, 0.105, 0.22);
    nightBase = mix(nightBase, vec3(0.018, 0.032, 0.072), 0.45 * skyMask);
    float lightMask = smoothstep(0.56, 0.90, luma) * (1.0 - smoothstep(0.54, 0.66, uv.y));
    vec3 warmCityLights = vec3(1.15, 0.84, 0.48) * lightMask * 0.72;
    vec3 nightCol = nightBase + warmCityLights;

    vec3 finalCol =
      morningCol * uMorning +
      dayCol * uDay +
      goldenCol * uGolden +
      nightCol * uNight;

    finalCol = clamp(finalCol, vec3(0.0), vec3(1.45));

    gl_FragColor = vec4(finalCol, 1.0);
  }
`

const NO_RAYCAST = () => null

export default function BondiCoastline({ lighting, isWebGLFrozen = false }) {
  const { map } = useProceduralMaps('bondi-panorama-hd', createBondiPanoramaMaps)
  const matRef = useRef(null)

  const uniforms = useMemo(
    () => ({
      uTexture: { value: map },
      uMorning: { value: lighting.shaderWeights?.morning ?? 0 },
      uDay: { value: lighting.shaderWeights?.day ?? 1 },
      uGolden: { value: lighting.shaderWeights?.golden ?? 0 },
      uNight: { value: lighting.shaderWeights?.night ?? 0 },
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [map],
  )

  useFrame((state, rawDelta) => {
    if (isWebGLFrozen || !matRef.current) return
    const delta = Math.min(rawDelta, 0.05)

    const u = matRef.current.uniforms
    const w = lighting.shaderWeights || { morning: 0, day: 1, golden: 0, night: 0 }

    const keys = [
      ['uMorning', w.morning],
      ['uDay', w.day],
      ['uGolden', w.golden],
      ['uNight', w.night],
    ]

    let moving = false
    for (let i = 0; i < keys.length; i += 1) {
      const [key, target] = keys[i]
      const diff = Math.abs(u[key].value - target)
      if (diff > 0.0005) {
        u[key].value = THREE.MathUtils.damp(u[key].value, target, 4.5, delta)
        moving = true
      } else if (diff > 0) {
        u[key].value = target
      }
    }

    if (moving) {
      state.invalidate()
    }
  })

  return (
    <group position={[0, 0.55, -1.0]}>
      <mesh renderOrder={-1} raycast={NO_RAYCAST}>
        <cylinderGeometry
          args={[
            CYC_RADIUS,
            CYC_RADIUS,
            CYC_HEIGHT,
            64,
            1,
            true,
            CYC_THETA_START,
            CYC_ARC_ANGLE,
          ]}
        />
        <shaderMaterial
          ref={matRef}
          vertexShader={CYCLORAMA_VERTEX_SHADER}
          fragmentShader={CYCLORAMA_FRAGMENT_SHADER}
          uniforms={uniforms}
          side={THREE.BackSide}
          depthWrite={false}
          fog={false}
        />
      </mesh>
    </group>
  )
}
