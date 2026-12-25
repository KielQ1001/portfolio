import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { RoundedBox } from '@react-three/drei'
import * as THREE from 'three'
import { getWindowSkyTexture } from './textures'

export default function WindowProp({
  position = [0, 1.38, -1.24],
  timeOfDay = 'morning',
  isHovered = false,
  onHoverChange,
  onSelect,
  interactive = true,
}) {
  const skyMatRef = useRef(null)
  const cloudOneRef = useRef(null)
  const cloudTwoRef = useRef(null)
  const sillRef = useRef(null)

  const skyTexture = useMemo(() => getWindowSkyTexture(timeOfDay), [timeOfDay])

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime

    // Gentle sunlit cloud drift behind the window glass
    if (cloudOneRef.current) {
      cloudOneRef.current.position.x = Math.sin(t * 0.14) * 0.32 - 0.18
    }
    if (cloudTwoRef.current) {
      cloudTwoRef.current.position.x = Math.cos(t * 0.11) * 0.28 + 0.24
    }

    // Subtle warm brightness emphasis on hover
    if (skyMatRef.current) {
      const baseEmissive = timeOfDay === 'night' ? 0.35 : 0.65
      const targetEmissive = isHovered ? baseEmissive + 0.18 : baseEmissive
      skyMatRef.current.emissiveIntensity = THREE.MathUtils.damp(
        skyMatRef.current.emissiveIntensity,
        targetEmissive,
        6,
        delta,
      )
    }

    if (sillRef.current) {
      const targetZ = isHovered ? 0.145 : 0.13
      sillRef.current.position.z = THREE.MathUtils.damp(
        sillRef.current.position.z,
        targetZ,
        7,
        delta,
      )
    }
  })

  return (
    <group
      position={position}
      onPointerOver={(event) => {
        if (!interactive) return
        event.stopPropagation()
        onHoverChange?.('windowView')
      }}
      onPointerOut={(event) => {
        if (!interactive) return
        event.stopPropagation()
        onHoverChange?.(null)
      }}
      onClick={(event) => {
        if (!interactive) return
        event.stopPropagation()
        onSelect?.('windowView')
      }}
    >
      {/* Sunlit sky backdrop recessed inside wall aperture */}
      <mesh position={[0, 0, -0.14]}>
        <planeGeometry args={[2.38, 1.42]} />
        <meshStandardMaterial
          ref={skyMatRef}
          map={skyTexture}
          emissiveMap={skyTexture}
          emissive="#ffffff"
          emissiveIntensity={timeOfDay === 'night' ? 0.35 : 0.65}
          roughness={1}
          metalness={0}
        />
      </mesh>

      {/* Soft drifting cloud light layers */}
      <mesh ref={cloudOneRef} position={[-0.18, 0.18, -0.11]}>
        <planeGeometry args={[1.05, 0.22]} />
        <meshBasicMaterial
          color={timeOfDay === 'night' ? '#94a3b8' : '#fffdf8'}
          transparent
          opacity={timeOfDay === 'night' ? 0.1 : 0.24}
          depthWrite={false}
        />
      </mesh>
      <mesh ref={cloudTwoRef} position={[0.24, -0.1, -0.1]}>
        <planeGeometry args={[0.9, 0.18]} />
        <meshBasicMaterial
          color={timeOfDay === 'night' ? '#94a3b8' : '#fff8ee'}
          transparent
          opacity={timeOfDay === 'night' ? 0.08 : 0.2}
          depthWrite={false}
        />
      </mesh>

      {/* Deep architectural plaster recess jambs */}
      <mesh position={[-1.18, 0, 0.02]} receiveShadow>
        <boxGeometry args={[0.04, 1.42, 0.24]} />
        <meshStandardMaterial color="#e8dfd3" roughness={0.9} />
      </mesh>
      <mesh position={[1.18, 0, 0.02]} receiveShadow>
        <boxGeometry args={[0.04, 1.42, 0.24]} />
        <meshStandardMaterial color="#e8dfd3" roughness={0.9} />
      </mesh>
      <mesh position={[0, 0.7, 0.02]} receiveShadow>
        <boxGeometry args={[2.4, 0.04, 0.24]} />
        <meshStandardMaterial color="#e8dfd3" roughness={0.9} />
      </mesh>

      {/* Slim matte timber window sash & architectural cross mullions */}
      <group position={[0, 0, -0.02]}>
        {/* Outer sash perimeter */}
        <mesh position={[-1.14, 0, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.055, 1.38, 0.05]} />
          <meshStandardMaterial color="#d8cec0" roughness={0.74} />
        </mesh>
        <mesh position={[1.14, 0, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.055, 1.38, 0.05]} />
          <meshStandardMaterial color="#d8cec0" roughness={0.74} />
        </mesh>
        <mesh position={[0, 0.665, 0]} castShadow receiveShadow>
          <boxGeometry args={[2.34, 0.055, 0.05]} />
          <meshStandardMaterial color="#d8cec0" roughness={0.74} />
        </mesh>
        <mesh position={[0, -0.665, 0]} castShadow receiveShadow>
          <boxGeometry args={[2.34, 0.055, 0.05]} />
          <meshStandardMaterial color="#d8cec0" roughness={0.74} />
        </mesh>

        {/* Center vertical & horizontal mullions */}
        <mesh position={[0, 0, 0.005]} castShadow receiveShadow>
          <boxGeometry args={[0.036, 1.32, 0.042]} />
          <meshStandardMaterial color="#ddd3c6" roughness={0.74} />
        </mesh>
        <mesh position={[0, -0.04, 0.005]} castShadow receiveShadow>
          <boxGeometry args={[2.26, 0.034, 0.042]} />
          <meshStandardMaterial color="#ddd3c6" roughness={0.74} />
        </mesh>
      </group>

      {/* Subtle architectural glass sheen */}
      <mesh position={[0, 0, -0.04]}>
        <planeGeometry args={[2.26, 1.32]} />
        <meshPhysicalMaterial
          color="#ffffff"
          transparent
          opacity={0.07}
          roughness={0.08}
          metalness={0.05}
        />
      </mesh>

      {/* Protruding warm stone / light oak window sill */}
      <RoundedBox
        ref={sillRef}
        args={[2.56, 0.052, 0.24]}
        radius={0.01}
        smoothness={3}
        position={[0, -0.71, 0.13]}
        castShadow
        receiveShadow
      >
        <meshStandardMaterial color="#e5dacb" roughness={0.78} metalness={0.02} />
      </RoundedBox>
    </group>
  )
}
