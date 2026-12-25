import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { createBondiPanoramaMaps, useProceduralMaps } from './materials'

// Concave curved 3D Bondi cyclorama geometry preserving exact 6048x4032 (3:2 = 1.5) photo aspect ratio
// Center at [0, 0.55, -1.0] with radius = 21 => apex sits at z = -22 (natural architectural depth & parallax)
const CYC_RADIUS = 21.0
const CYC_ARC_ANGLE = 1.68 // ~96 deg arc => arcWidth = 35.28
const CYC_HEIGHT = (CYC_RADIUS * CYC_ARC_ANGLE) / 1.5 // 23.52 => exact 3:2 ratio, zero distortion
const CYC_THETA_START = Math.PI - CYC_ARC_ANGLE / 2

const CYCLORAMA_VERTEX_SHADER = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

const CYCLORAMA_FRAGMENT_SHADER = `
  uniform sampler2D uTexture;
  uniform float uTime;
  uniform float uMorning;
  uniform float uDay;
  uniform float uGolden;
  uniform float uNight;

  varying vec2 vUv;

  float hash21(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }

  void main() {
    // Flip U horizontally for THREE.BackSide cylinder interior so Bondi matches the original photo
    vec2 uv = vec2(1.0 - vUv.x, vUv.y);
    vec3 src = texture2D(uTexture, uv).rgb;
    float luma = dot(src, vec3(0.2126, 0.7152, 0.0722));

    // Photographic region masks calibrated to bondi-panorama.jpg (6048x4032):
    // Sky: v > 0.55 | Horizon band: v ~ 0.50..0.66 | Ocean & surf: u > 0.34, v 0.22..0.55
    float skyMask = smoothstep(0.51, 0.61, uv.y);
    float horizonBand = exp(-pow((uv.y - 0.57) / 0.14, 2.0));
    float oceanMask =
      smoothstep(0.32, 0.44, uv.x) *
      smoothstep(0.20, 0.28, uv.y) *
      smoothstep(0.57, 0.51, uv.y);
    float surfWhiteMask = oceanMask * smoothstep(0.36, 0.74, luma);

    // Subtle animated ocean shimmer (gentle high-frequency coastal specular ripple)
    float waveA = sin(uv.x * 165.0 + uv.y * 95.0 - uTime * 1.45);
    float waveB = cos(uv.x * 240.0 - uv.y * 140.0 + uTime * 1.05);
    float shimmer = smoothstep(0.55, 0.98, 0.5 + 0.5 * waveA * waveB) * oceanMask;

    // 1. MORNING: Soft cool-warm coastal haze, crisp bright highlights, airy pastel sky
    vec3 morningCol = src * vec3(0.95, 0.97, 1.01);
    morningCol = mix(morningCol, vec3(0.76, 0.80, 0.84), 0.10 * horizonBand);
    morningCol += vec3(0.11, 0.09, 0.07) * horizonBand * skyMask;
    morningCol += vec3(0.08, 0.09, 0.10) * shimmer;

    // 2. DAY: Natural sunlit coastal colors, faithful contrast, calibrated safely below Bloom (1.45)
    vec3 dayCol = pow(max(src, vec3(0.0)), vec3(1.03)) * 0.94;
    dayCol += vec3(0.06, 0.07, 0.08) * shimmer;

    // 3. GOLDEN HOUR: Warm amber-apricot sunlight across sand, cliffs, and sky horizon
    vec3 goldenCol = pow(max(src, vec3(0.0)), vec3(1.08)) * vec3(1.06, 0.80, 0.58);
    vec3 goldenHorizonTint = vec3(0.88, 0.48, 0.24);
    goldenCol = mix(goldenCol, goldenCol * 0.65 + goldenHorizonTint * 0.42, 0.34 * horizonBand);
    goldenCol = mix(goldenCol, goldenCol * vec3(0.72, 0.74, 0.88), 0.28 * smoothstep(0.68, 0.96, uv.y));
    goldenCol += vec3(0.18, 0.11, 0.05) * shimmer;

    // 4. NIGHT: Deep moonlit coastal navy (#0b1529), silvery surf highlights, warm promenade/headland lights
    vec3 navyBase = vec3(0.011, 0.022, 0.048); // linear equivalent of #0b1529
    // Compress daylight luminance nonlinearly so darks read as deep coastal night rather than muddy grey
    vec3 nightGround = pow(max(src, vec3(0.0)), vec3(1.45)) * vec3(0.075, 0.11, 0.19) + navyBase * 0.55;
    vec3 nightSky = mix(
      vec3(0.020, 0.036, 0.072),
      vec3(0.007, 0.014, 0.032),
      smoothstep(0.55, 0.98, uv.y)
    );
    // Preserve subtle cloud silhouette structure in the moonlit sky
    nightSky += vec3(0.022, 0.034, 0.058) * smoothstep(0.28, 0.78, luma) * skyMask;

    vec3 nightCol = mix(nightGround, nightSky, skyMask * 0.88);
    // Silvery moonlit highlights along the rolling white Bondi surf & ocean ripples
    nightCol += vec3(0.16, 0.21, 0.30) * surfWhiteMask;
    nightCol += vec3(0.07, 0.10, 0.15) * shimmer;

    // Localized warm golden coastal glow along North Bondi headland & beachfront promenade
    float headlandBand =
      smoothstep(0.16, 0.28, uv.x) *
      smoothstep(0.99, 0.88, uv.x) *
      smoothstep(0.51, 0.545, uv.y) *
      smoothstep(0.645, 0.595, uv.y);
    float promenadeBand =
      smoothstep(0.03, 0.10, uv.x) *
      smoothstep(0.42, 0.32, uv.x) *
      smoothstep(0.35, 0.41, uv.y) *
      smoothstep(0.545, 0.49, uv.y);
    float urbanBand = clamp(headlandBand + promenadeBand * 0.85, 0.0, 1.0);

    // Subtle warm golden light wash over the coastal buildings
    nightCol += vec3(0.13, 0.072, 0.026) * urbanBand * (0.45 + 0.55 * (1.0 - luma));

    // Tiny sparkling warm apartment & streetlamp clusters with ultra-subtle twinkle
    vec2 cell = floor(uv * vec2(260.0, 175.0));
    vec2 cellUv = fract(uv * vec2(260.0, 175.0)) - 0.5;
    float r1 = hash21(cell);
    float r2 = hash21(cell + 17.3);
    float dotShape = smoothstep(0.36, 0.06, length(cellUv));
    float twinkle = 0.84 + 0.16 * sin(uTime * (0.9 + r2 * 1.4) + r1 * 6.2831);
    float isLit = step(0.84, r1) * urbanBand * (1.0 - skyMask * 0.85);
    vec3 warmLampColor = mix(vec3(0.95, 0.58, 0.22), vec3(1.0, 0.82, 0.52), r2);
    nightCol += warmLampColor * dotShape * isLit * twinkle * 0.72;

    // Blend smoothly across the 4 lighting modes
    vec3 finalCol =
      morningCol * uMorning +
      dayCol * uDay +
      goldenCol * uGolden +
      nightCol * uNight;

    // Keep maximum cyclorama luminance safely below Bloom threshold (1.45) so sky never blows out
    finalCol = min(finalCol, vec3(1.12));

    gl_FragColor = vec4(finalCol, 1.0);
  }
`

export default function BondiCoastline({ lighting }) {
  const { map } = useProceduralMaps('bondi-panorama-hd', createBondiPanoramaMaps)
  const matRef = useRef(null)

  const uniforms = useMemo(
    () => ({
      uTexture: { value: map },
      uTime: { value: 0 },
      uMorning: { value: lighting.shaderWeights?.morning ?? 0 },
      uDay: { value: lighting.shaderWeights?.day ?? 1 },
      uGolden: { value: lighting.shaderWeights?.golden ?? 0 },
      uNight: { value: lighting.shaderWeights?.night ?? 0 },
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [map],
  )

  useFrame((state, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05)
    if (!matRef.current) return

    const u = matRef.current.uniforms
    const w = lighting.shaderWeights || { morning: 0, day: 1, golden: 0, night: 0 }

    u.uTime.value = state.clock.elapsedTime
    u.uMorning.value = THREE.MathUtils.damp(u.uMorning.value, w.morning, 4.5, delta)
    u.uDay.value = THREE.MathUtils.damp(u.uDay.value, w.day, 4.5, delta)
    u.uGolden.value = THREE.MathUtils.damp(u.uGolden.value, w.golden, 4.5, delta)
    u.uNight.value = THREE.MathUtils.damp(u.uNight.value, w.night, 4.5, delta)
  })

  return (
    <group position={[0, 0.55, -1.0]}>
      {/* Concave Curved 3D Bondi Beach Panoramic Cyclorama */}
      <mesh renderOrder={-1}>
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
