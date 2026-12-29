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

const CYCLORAMA_VERTEX_SHADER = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

// Clean, photographic time-of-day grading with ZERO fake city-light dots, ZERO shimmer grid, and ZERO hazy fog wash
const CYCLORAMA_FRAGMENT_SHADER = `
  uniform sampler2D uTexture;
  uniform float uMorning;
  uniform float uDay;
  uniform float uGolden;
  uniform float uNight;

  varying vec2 vUv;

  void main() {
    // Flip U horizontally for THREE.BackSide cylinder interior so panorama matches original photo
    vec2 uv = vec2(1.0 - vUv.x, vUv.y);
    vec3 src = texture2D(uTexture, uv).rgb;
    float luma = dot(src, vec3(0.2126, 0.7152, 0.0722));
    float skyMask = smoothstep(0.55, 0.72, uv.y);

    // 1. MORNING: Crisp cool-warm fresh morning sunlight grade
    vec3 morningCol = pow(max(src, vec3(0.0)), vec3(1.02)) * vec3(0.97, 0.98, 1.02);

    // 2. DAY: Natural sunlit photograph with faithful contrast, calibrated safely below Bloom (1.45)
    vec3 dayCol = pow(max(src, vec3(0.0)), vec3(1.03)) * 0.95;

    // 3. GOLDEN HOUR: Warm amber-apricot late-afternoon photographic grade with richer contrast
    vec3 goldenCol = pow(max(src, vec3(0.0)), vec3(1.10)) * vec3(1.08, 0.82, 0.60);
    goldenCol = mix(goldenCol, goldenCol * vec3(0.76, 0.78, 0.90), 0.25 * skyMask);

    // 4. NIGHT: Clean, deep moonlit navy grading with crisp blacks (zero milky fog, zero fake dots)
    vec3 nightCol = pow(max(src, vec3(0.0)), vec3(1.42)) * vec3(0.095, 0.145, 0.26);
    // Preserve natural bright highlights from the photo cleanly under moonlight
    nightCol += src * smoothstep(0.58, 0.95, luma) * vec3(0.14, 0.18, 0.26);

    vec3 finalCol =
      morningCol * uMorning +
      dayCol * uDay +
      goldenCol * uGolden +
      nightCol * uNight;

    // Stay below Bloom threshold (1.45) so bright sky never washes out
    finalCol = min(finalCol, vec3(1.12));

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
