import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { RoundedBox } from '@react-three/drei'
import * as THREE from 'three'
import { createSmokeVeneerWindowMaps, useProceduralMaps } from './materials'

const GLASS_VERTEX_SHADER = `
  varying vec3 vNormalWorld;
  varying vec3 vViewDir;
  varying vec2 vUv;
  void main() {
    vUv = uv;
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vNormalWorld = normalize(mat3(modelMatrix) * normal);
    vViewDir = normalize(cameraPosition - worldPos.xyz);
    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`

const GLASS_FRAGMENT_SHADER = `
  uniform float uNightFactor;
  varying vec3 vNormalWorld;
  varying vec3 vViewDir;
  varying vec2 vUv;

  void main() {
    float ndotv = abs(dot(normalize(vNormalWorld), normalize(vViewDir)));
    float fresnel = pow(1.0 - ndotv, 3.0);

    // Subtle diagonal glass sheen + warm interior lantern reflection at night
    float diagSheen = smoothstep(0.42, 0.72, sin((vUv.x * 2.2 + vUv.y * 1.4) * 3.14159)) * 0.035;
    float lanternPool = exp(-pow(length(vUv - vec2(0.18, 0.24)) / 0.36, 2.0)) * uNightFactor;

    vec3 dayGlass = vec3(0.86, 0.92, 0.97);
    vec3 nightGlass = mix(vec3(0.45, 0.56, 0.72), vec3(0.95, 0.68, 0.38), lanternPool * 0.85);
    vec3 col = mix(dayGlass, nightGlass, uNightFactor);

    float alpha = clamp(0.045 + fresnel * 0.14 + diagSheen + lanternPool * 0.085, 0.04, 0.22);
    gl_FragColor = vec4(col, alpha);
  }
`

// Architectural smoke-veneer sash window with an expansive unobstructed lower viewing pane
// and classic upper transom lights so zooming into the window never hits a crossbar.
export default function WindowProp({
  position = [0, 1.39, -1.16],
  isHovered = false,
  isNightPhase = false,
  onHoverChange,
  onSelect,
  interactive = true,
}) {
  const sillRef = useRef(null)
  const glassMatRef = useRef(null)
  const veneerMaps = useProceduralMaps(
    'smoke-veneer-window',
    createSmokeVeneerWindowMaps,
  )

  const glassUniforms = useMemo(
    () => ({
      uNightFactor: { value: isNightPhase ? 1 : 0 },
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  )

  useFrame((_state, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05)

    if (sillRef.current) {
      const targetZ = isHovered ? 0.19 : 0.175
      sillRef.current.position.z = THREE.MathUtils.damp(
        sillRef.current.position.z,
        targetZ,
        7,
        delta,
      )
    }

    if (glassMatRef.current) {
      glassMatRef.current.uniforms.uNightFactor.value = THREE.MathUtils.damp(
        glassMatRef.current.uniforms.uNightFactor.value,
        isNightPhase ? 1 : 0,
        4.5,
        delta,
      )
    }
  })

  const veneerProps = {
    map: veneerMaps.map,
    aoMap: veneerMaps.aoMap,
    aoMapIntensity: 0.55,
    roughness: 0.52,
    metalness: 0.04,
    envMapIntensity: 0.4,
  }

  return (
    <group position={position}>
      {/* Deep recessed smoke-veneer reveal jambs & head */}
      <mesh position={[-1.18, 0, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.06, 1.56, 0.34]} />
        <meshStandardMaterial {...veneerProps} />
      </mesh>
      <mesh position={[1.18, 0, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.06, 1.56, 0.34]} />
        <meshStandardMaterial {...veneerProps} />
      </mesh>
      <mesh position={[0, 0.77, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.44, 0.06, 0.34]} />
        <meshStandardMaterial {...veneerProps} />
      </mesh>

      {/* Outer interior architrave trim */}
      <mesh position={[-1.23, 0, 0.16]} castShadow receiveShadow>
        <boxGeometry args={[0.09, 1.68, 0.04]} />
        <meshStandardMaterial {...veneerProps} />
      </mesh>
      <mesh position={[1.23, 0, 0.16]} castShadow receiveShadow>
        <boxGeometry args={[0.09, 1.68, 0.04]} />
        <meshStandardMaterial {...veneerProps} />
      </mesh>
      <mesh position={[0, 0.82, 0.16]} castShadow receiveShadow>
        <boxGeometry args={[2.56, 0.09, 0.04]} />
        <meshStandardMaterial {...veneerProps} />
      </mesh>

      {/* Upper architectural transom sash (local y: +0.47..+0.74, safely above zoomed eye-line) */}
      <group position={[0, 0.6, -0.04]}>
        <mesh position={[0, 0.14, 0]} castShadow receiveShadow>
          <boxGeometry args={[2.3, 0.042, 0.045]} />
          <meshStandardMaterial {...veneerProps} />
        </mesh>
        <mesh position={[-1.13, 0, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.044, 0.3, 0.045]} />
          <meshStandardMaterial {...veneerProps} />
        </mesh>
        <mesh position={[1.13, 0, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.044, 0.3, 0.045]} />
          <meshStandardMaterial {...veneerProps} />
        </mesh>
        {/* Two slim vertical transom muntins */}
        <mesh position={[-0.38, 0, 0]} castShadow>
          <boxGeometry args={[0.022, 0.28, 0.032]} />
          <meshStandardMaterial {...veneerProps} />
        </mesh>
        <mesh position={[0.38, 0, 0]} castShadow>
          <boxGeometry args={[0.022, 0.28, 0.032]} />
          <meshStandardMaterial {...veneerProps} />
        </mesh>
      </group>

      {/* Main unobstructed lower viewing sash (local y: -0.74..+0.47 — clear panoramic vista) */}
      <group position={[0, -0.135, 0.005]}>
        {/* Transom meeting rail perched cleanly above eye-line at local y = +0.605 (world y = 1.86) */}
        <mesh position={[0, 0.605, 0]} castShadow receiveShadow>
          <boxGeometry args={[2.3, 0.044, 0.052]} />
          <meshStandardMaterial {...veneerProps} />
        </mesh>
        {/* Subtle brushed brass sash latch */}
        <mesh position={[0, 0.635, 0.022]}>
          <boxGeometry args={[0.08, 0.02, 0.022]} />
          <meshStandardMaterial color="#b08d57" metalness={0.84} roughness={0.28} />
        </mesh>
        <mesh position={[0, -0.605, 0]} castShadow receiveShadow>
          <boxGeometry args={[2.3, 0.046, 0.048]} />
          <meshStandardMaterial {...veneerProps} />
        </mesh>
        <mesh position={[-1.13, 0, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.046, 1.24, 0.046]} />
          <meshStandardMaterial {...veneerProps} />
        </mesh>
        <mesh position={[1.13, 0, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.046, 1.24, 0.046]} />
          <meshStandardMaterial {...veneerProps} />
        </mesh>
      </group>

      {/* Ultra-clean Fresnel reflective window glass catching subtle room/lantern reflections at night */}
      <mesh position={[0, 0, -0.015]} renderOrder={1}>
        <planeGeometry args={[2.24, 1.48]} />
        <shaderMaterial
          ref={glassMatRef}
          vertexShader={GLASS_VERTEX_SHADER}
          fragmentShader={GLASS_FRAGMENT_SHADER}
          uniforms={glassUniforms}
          transparent
          depthWrite={false}
        />
      </mesh>

      {/* Protruding smoke-veneer sill */}
      <RoundedBox
        ref={sillRef}
        args={[2.64, 0.062, 0.34]}
        radius={0.01}
        smoothness={3}
        position={[0, -0.78, 0.175]}
        castShadow
        receiveShadow
      >
        <meshStandardMaterial {...veneerProps} />
      </RoundedBox>

      {/* Interactive hit target */}
      {interactive && (
        <mesh
          position={[0, 0, 0.06]}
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
          <planeGeometry args={[2.34, 1.52]} />
          <meshBasicMaterial transparent opacity={0} depthWrite={false} />
        </mesh>
      )}
    </group>
  )
}
