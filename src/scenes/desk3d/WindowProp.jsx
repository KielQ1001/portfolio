import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { RoundedBox } from '@react-three/drei'
import * as THREE from 'three'
import { createSmokeVeneerWindowMaps, useProceduralMaps } from './materials'

// Open multi-pane London sash window framed in smoke_speckled_veneer_1k
export default function WindowProp({
  position = [0, 1.39, -1.16],
  isHovered = false,
  onHoverChange,
  onSelect,
  interactive = true,
}) {
  const sillRef = useRef(null)
  const veneerMaps = useProceduralMaps(
    'smoke-veneer-window',
    createSmokeVeneerWindowMaps,
  )

  useFrame((_state, delta) => {
    if (!sillRef.current) return
    const targetZ = isHovered ? 0.19 : 0.175
    sillRef.current.position.z = THREE.MathUtils.damp(
      sillRef.current.position.z,
      targetZ,
      7,
      delta,
    )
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

      {/* Classic London double-hung UPPER sash */}
      <group position={[0, 0.37, -0.05]}>
        <mesh position={[0, 0.37, 0]} castShadow receiveShadow>
          <boxGeometry args={[2.3, 0.048, 0.045]} />
          <meshStandardMaterial {...veneerProps} />
        </mesh>
        <mesh position={[-1.13, 0, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.048, 0.76, 0.045]} />
          <meshStandardMaterial {...veneerProps} />
        </mesh>
        <mesh position={[1.13, 0, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.048, 0.76, 0.045]} />
          <meshStandardMaterial {...veneerProps} />
        </mesh>
        <mesh position={[-0.38, 0, 0]} castShadow>
          <boxGeometry args={[0.024, 0.74, 0.032]} />
          <meshStandardMaterial {...veneerProps} />
        </mesh>
        <mesh position={[0.38, 0, 0]} castShadow>
          <boxGeometry args={[0.024, 0.74, 0.032]} />
          <meshStandardMaterial {...veneerProps} />
        </mesh>
      </group>

      {/* Classic London double-hung LOWER sash */}
      <group position={[0, -0.37, 0.005]}>
        <mesh position={[0, 0.37, 0]} castShadow receiveShadow>
          <boxGeometry args={[2.3, 0.054, 0.056]} />
          <meshStandardMaterial {...veneerProps} />
        </mesh>
        <mesh position={[0, 0.405, 0.024]}>
          <boxGeometry args={[0.09, 0.024, 0.026]} />
          <meshStandardMaterial color="#b08d57" metalness={0.84} roughness={0.28} />
        </mesh>
        <mesh position={[0, -0.37, 0]} castShadow receiveShadow>
          <boxGeometry args={[2.3, 0.052, 0.048]} />
          <meshStandardMaterial {...veneerProps} />
        </mesh>
        <mesh position={[-1.13, 0, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.048, 0.76, 0.045]} />
          <meshStandardMaterial {...veneerProps} />
        </mesh>
        <mesh position={[1.13, 0, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.048, 0.76, 0.045]} />
          <meshStandardMaterial {...veneerProps} />
        </mesh>
        <mesh position={[-0.38, 0, 0]} castShadow>
          <boxGeometry args={[0.024, 0.74, 0.032]} />
          <meshStandardMaterial {...veneerProps} />
        </mesh>
        <mesh position={[0.38, 0, 0]} castShadow>
          <boxGeometry args={[0.024, 0.74, 0.032]} />
          <meshStandardMaterial {...veneerProps} />
        </mesh>
      </group>

      {/* Clear lightly reflective glass */}
      <mesh position={[0, 0, -0.02]}>
        <planeGeometry args={[2.24, 1.48]} />
        <meshPhysicalMaterial
          color="#eef5fa"
          transparent
          opacity={0.065}
          roughness={0.05}
          metalness={0.1}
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
