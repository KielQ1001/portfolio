import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

const NO_RAYCAST = () => null

// Exact double-casement glass pane coordinates tucked ~7 mm cleanly inside the opaque inner sash
// glazing rebate (clear opening 0.830 x 1.210 centered at X=+/-0.59, Y=1.390, rebate Z=-1.115)
const PANE_X_OFFSETS = [-0.59, 0.59]
const PANE_Y = 1.39
const PANE_Z = -1.115
const PANE_W = 0.844
const PANE_H = 1.224

const GLASS_SHEEN_VERTEX = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vNormalW;
  varying vec3 vViewDirW;

  void main() {
    vUv = uv;
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vNormalW = normalize(mat3(modelMatrix) * normal);
    vViewDirW = normalize(cameraPosition - worldPos.xyz);
    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`

// Lightweight zero-transmission Fresnel + diagonal reflection sheen so panes unmistakably read as
// architectural glass against both bright coastal daylight and the dark night skyline.
const GLASS_SHEEN_FRAGMENT = /* glsl */ `
  uniform float uNight;
  uniform float uGolden;
  uniform float uDay;

  varying vec2 vUv;
  varying vec3 vNormalW;
  varying vec3 vViewDirW;

  void main() {
    float ndotv = clamp(abs(dot(normalize(vNormalW), normalize(vViewDirW))), 0.0, 1.0);
    float fresnel = pow(1.0 - ndotv, 3.0);

    // Subtle diagonal architectural window reflection bands
    float diag = vUv.x * 0.72 + vUv.y * 0.58;
    float bandA = smoothstep(0.46, 0.54, diag) * (1.0 - smoothstep(0.56, 0.66, diag));
    float bandB = smoothstep(0.74, 0.79, diag) * (1.0 - smoothstep(0.81, 0.87, diag));
    float sheen = bandA * 0.48 + bandB * 0.26;

    // Gentle top-edge sky catch (no harsh edgeMask cutoff since edges tuck cleanly behind sash rebate)
    float topCatch = smoothstep(0.72, 1.0, vUv.y) * 0.22;

    // Day/Morning cool sky tint, Golden warm sheen, Night subtle warm interior lamp reflection
    vec3 dayTint = vec3(0.88, 0.94, 1.0);
    vec3 goldenTint = vec3(1.0, 0.86, 0.70);
    vec3 nightInteriorTint = mix(
      vec3(0.62, 0.74, 0.94),
      vec3(1.0, 0.76, 0.48),
      smoothstep(0.9, 0.1, vUv.x) * 0.65
    );

    vec3 col = mix(dayTint, goldenTint, clamp(uGolden, 0.0, 1.0));
    col = mix(col, nightInteriorTint, clamp(uNight, 0.0, 1.0));

    float baseAlpha = mix(0.035, 0.075, uNight);
    float sheenAlpha = sheen * (0.095 + uNight * 0.065) +
      fresnel * (0.14 + uNight * 0.12) +
      topCatch * (0.05 + uDay * 0.04);
    float alpha = clamp(baseAlpha + sheenAlpha, 0.0, 0.30);

    gl_FragColor = vec4(col, alpha);
  }
`

/**
 * Lightweight realistic double-casement glass panes + interactive window hitbox aligned
 * cleanly with the baked residential_window.glb frames inside assets/scene/desk-set.glb.
 */
export default function WindowProp({
  lighting,
  isWebGLFrozen = false,
  onHoverChange,
  onSelect,
  interactive = true,
}) {
  const { glassMat, sheenMat } = useMemo(() => {
    const g = new THREE.MeshPhysicalMaterial({
      color: '#d8e7f5',
      transmission: 0,
      transparent: true,
      depthWrite: false,
      roughness: 0.06,
      metalness: 0.1,
      ior: 1.5,
      reflectivity: 0.9,
      envMapIntensity: 1.8,
      opacity: 0.17,
    })

    const s = new THREE.ShaderMaterial({
      vertexShader: GLASS_SHEEN_VERTEX,
      fragmentShader: GLASS_SHEEN_FRAGMENT,
      uniforms: {
        uNight: { value: lighting?.shaderWeights?.night ?? 0 },
        uGolden: { value: lighting?.shaderWeights?.golden ?? 0 },
        uDay: { value: lighting?.shaderWeights?.day ?? 1 },
      },
      transparent: true,
      depthWrite: false,
      toneMapped: false,
    })

    return { glassMat: g, sheenMat: s }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const glassMatRef = useRef(null)
  const sheenMatRef = useRef(null)

  useEffect(() => {
    glassMatRef.current = glassMat
    sheenMatRef.current = sheenMat
    return () => {
      glassMatRef.current = null
      sheenMatRef.current = null
      glassMat.dispose()
      sheenMat.dispose()
    }
  }, [glassMat, sheenMat])

  useFrame((state, rawDelta) => {
    if (isWebGLFrozen) return
    const delta = Math.min(rawDelta, 0.05)
    const w = lighting?.shaderWeights || { morning: 0, day: 1, golden: 0, night: 0 }
    let moving = false

    const sMat = sheenMatRef.current
    if (sMat) {
      const u = sMat.uniforms
      const pairs = [
        ['uNight', w.night],
        ['uGolden', w.golden],
        ['uDay', w.day],
      ]
      for (let i = 0; i < pairs.length; i += 1) {
        const [k, tgt] = pairs[i]
        const diff = Math.abs(u[k].value - tgt)
        if (diff > 0.001) {
          u[k].value = THREE.MathUtils.damp(u[k].value, tgt, 5.0, delta)
          moving = true
        } else if (diff > 0) {
          u[k].value = tgt
        }
      }
    }

    const gMat = glassMatRef.current
    if (gMat) {
      const targetOp = 0.16 + w.night * 0.06
      const opDiff = Math.abs(gMat.opacity - targetOp)
      if (opDiff > 0.001) {
        gMat.opacity = THREE.MathUtils.damp(gMat.opacity, targetOp, 5.0, delta)
        moving = true
      } else if (opDiff > 0) {
        gMat.opacity = targetOp
      }
    }

    if (moving) {
      state.invalidate()
    }
  })

  return (
    <group>
      {/* Shared zero-transmission physical glass material + Fresnel sheen across both casement panes */}
      {PANE_X_OFFSETS.map((px, idx) => (
        <group key={idx} position={[px, PANE_Y, PANE_Z]}>
          <mesh material={glassMat} renderOrder={1} raycast={NO_RAYCAST}>
            <planeGeometry args={[PANE_W, PANE_H]} />
          </mesh>
          <mesh
            position={[0, 0, 0.003]}
            material={sheenMat}
            renderOrder={2}
            raycast={NO_RAYCAST}
          >
            <planeGeometry args={[PANE_W, PANE_H]} />
          </mesh>
        </group>
      ))}

      {/* Single lightweight 2-triangle interactive window hitbox */}
      {interactive && (
        <mesh
          position={[0, 1.39, -1.04]}
          onPointerOver={(event) => {
            event.stopPropagation()
            onHoverChange?.('windowView')
          }}
          onPointerOut={(event) => {
            event.stopPropagation()
            onHoverChange?.(null)
          }}
          onClick={(event) => {
            event.stopPropagation()
            onSelect?.('windowView')
          }}
        >
          <planeGeometry args={[2.36, 1.54]} />
          <meshBasicMaterial transparent opacity={0} depthWrite={false} />
        </mesh>
      )}
    </group>
  )
}
