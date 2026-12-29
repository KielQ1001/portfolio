import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { RoundedBox } from '@react-three/drei'
import * as THREE from 'three'
import { createSmokeVeneerWindowMaps, useProceduralMaps } from './materials'

const NO_RAYCAST = () => null

// Architectural smoke-veneer sash window with zero high-poly raycasting (single 2-tri hit target)
// and on-demand invalidation only while sill hover animates.
export default function WindowProp({
  position = [0, 1.39, -1.16],
  isHovered = false,
  isWebGLFrozen = false,
  onHoverChange,
  onSelect,
  interactive = true,
}) {
  const sillRef = useRef(null)
  const veneerMaps = useProceduralMaps(
    'smoke-veneer-window',
    createSmokeVeneerWindowMaps,
  )

  useFrame((state, rawDelta) => {
    if (isWebGLFrozen || !sillRef.current) return
    const delta = Math.min(rawDelta, 0.05)
    const targetZ = isHovered ? 0.19 : 0.175
    const diff = Math.abs(sillRef.current.position.z - targetZ)
    if (diff > 0.0004) {
      sillRef.current.position.z = THREE.MathUtils.damp(
        sillRef.current.position.z,
        targetZ,
        7,
        delta,
      )
      state.invalidate()
    } else if (diff > 0) {
      sillRef.current.position.z = targetZ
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
      <mesh position={[-1.18, 0, 0]} raycast={NO_RAYCAST} castShadow receiveShadow>
        <boxGeometry args={[0.06, 1.56, 0.34]} />
        <meshStandardMaterial {...veneerProps} />
      </mesh>
      <mesh position={[1.18, 0, 0]} raycast={NO_RAYCAST} castShadow receiveShadow>
        <boxGeometry args={[0.06, 1.56, 0.34]} />
        <meshStandardMaterial {...veneerProps} />
      </mesh>
      <mesh position={[0, 0.77, 0]} raycast={NO_RAYCAST} castShadow receiveShadow>
        <boxGeometry args={[2.44, 0.06, 0.34]} />
        <meshStandardMaterial {...veneerProps} />
      </mesh>

      {/* Outer interior architrave trim */}
      <mesh position={[-1.23, 0, 0.16]} raycast={NO_RAYCAST} castShadow receiveShadow>
        <boxGeometry args={[0.09, 1.68, 0.04]} />
        <meshStandardMaterial {...veneerProps} />
      </mesh>
      <mesh position={[1.23, 0, 0.16]} raycast={NO_RAYCAST} castShadow receiveShadow>
        <boxGeometry args={[0.09, 1.68, 0.04]} />
        <meshStandardMaterial {...veneerProps} />
      </mesh>
      <mesh position={[0, 0.82, 0.16]} raycast={NO_RAYCAST} castShadow receiveShadow>
        <boxGeometry args={[2.56, 0.09, 0.04]} />
        <meshStandardMaterial {...veneerProps} />
      </mesh>

      {/* Upper architectural transom sash */}
      <group position={[0, 0.6, -0.04]}>
        <mesh position={[0, 0.14, 0]} raycast={NO_RAYCAST} castShadow receiveShadow>
          <boxGeometry args={[2.3, 0.042, 0.045]} />
          <meshStandardMaterial {...veneerProps} />
        </mesh>
        <mesh position={[-1.13, 0, 0]} raycast={NO_RAYCAST} castShadow receiveShadow>
          <boxGeometry args={[0.044, 0.3, 0.045]} />
          <meshStandardMaterial {...veneerProps} />
        </mesh>
        <mesh position={[1.13, 0, 0]} raycast={NO_RAYCAST} castShadow receiveShadow>
          <boxGeometry args={[0.044, 0.3, 0.045]} />
          <meshStandardMaterial {...veneerProps} />
        </mesh>
        <mesh position={[-0.38, 0, 0]} raycast={NO_RAYCAST} castShadow>
          <boxGeometry args={[0.022, 0.28, 0.032]} />
          <meshStandardMaterial {...veneerProps} />
        </mesh>
        <mesh position={[0.38, 0, 0]} raycast={NO_RAYCAST} castShadow>
          <boxGeometry args={[0.022, 0.28, 0.032]} />
          <meshStandardMaterial {...veneerProps} />
        </mesh>
      </group>

      {/* Main unobstructed lower viewing sash */}
      <group position={[0, -0.135, 0.005]}>
        <mesh position={[0, 0.605, 0]} raycast={NO_RAYCAST} castShadow receiveShadow>
          <boxGeometry args={[2.3, 0.044, 0.052]} />
          <meshStandardMaterial {...veneerProps} />
        </mesh>
        <mesh position={[0, 0.635, 0.022]} raycast={NO_RAYCAST}>
          <boxGeometry args={[0.08, 0.02, 0.022]} />
          <meshStandardMaterial color="#b08d57" metalness={0.84} roughness={0.28} />
        </mesh>
        <mesh position={[0, -0.605, 0]} raycast={NO_RAYCAST} castShadow receiveShadow>
          <boxGeometry args={[2.3, 0.046, 0.048]} />
          <meshStandardMaterial {...veneerProps} />
        </mesh>
        <mesh position={[-1.13, 0, 0]} raycast={NO_RAYCAST} castShadow receiveShadow>
          <boxGeometry args={[0.046, 1.24, 0.046]} />
          <meshStandardMaterial {...veneerProps} />
        </mesh>
        <mesh position={[1.13, 0, 0]} raycast={NO_RAYCAST} castShadow receiveShadow>
          <boxGeometry args={[0.046, 1.24, 0.046]} />
          <meshStandardMaterial {...veneerProps} />
        </mesh>
      </group>

      {/* Crystal-clear ultra-subtle architectural window glass */}
      <mesh position={[0, 0, -0.015]} renderOrder={1} raycast={NO_RAYCAST}>
        <planeGeometry args={[2.24, 1.48]} />
        <meshPhysicalMaterial
          color="#ffffff"
          transparent
          opacity={0.025}
          roughness={0.04}
          metalness={0.08}
          envMapIntensity={0.45}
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
        raycast={NO_RAYCAST}
        castShadow
        receiveShadow
      >
        <meshStandardMaterial {...veneerProps} />
      </RoundedBox>

      {/* Lightweight 2-triangle interactive hit target */}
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
