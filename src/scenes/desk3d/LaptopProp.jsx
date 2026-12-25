import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { RoundedBox } from '@react-three/drei'
import * as THREE from 'three'
import { getLaptopScreenTexture } from './textures'

export default function LaptopProp({
  position = [0, 0.01, 0.08],
  rotation = [0, 0, 0],
  isHovered = false,
  onHoverChange,
  onSelect,
  interactive = true,
}) {
  const rootRef = useRef(null)
  const lidRef = useRef(null)
  const screenMatRef = useRef(null)

  const screenTexture = useMemo(() => getLaptopScreenTexture(), [])

  useFrame((_state, delta) => {
    if (rootRef.current) {
      const targetY = position[1] + (isHovered ? 0.032 : 0)
      rootRef.current.position.y = THREE.MathUtils.damp(
        rootRef.current.position.y,
        targetY,
        7,
        delta,
      )
    }

    if (lidRef.current) {
      const targetLidRot = isHovered ? -0.27 : -0.21
      lidRef.current.rotation.x = THREE.MathUtils.damp(
        lidRef.current.rotation.x,
        targetLidRot,
        7,
        delta,
      )
    }

    if (screenMatRef.current) {
      const targetIntensity = isHovered ? 0.44 : 0.3
      screenMatRef.current.emissiveIntensity = THREE.MathUtils.damp(
        screenMatRef.current.emissiveIntensity,
        targetIntensity,
        6,
        delta,
      )
    }
  })

  return (
    <group
      ref={rootRef}
      position={position}
      rotation={rotation}
      onPointerOver={(event) => {
        if (!interactive) return
        event.stopPropagation()
        onHoverChange?.('laptop')
      }}
      onPointerOut={(event) => {
        if (!interactive) return
        event.stopPropagation()
        onHoverChange?.(null)
      }}
      onClick={(event) => {
        if (!interactive) return
        event.stopPropagation()
        onSelect?.('laptop')
      }}
    >
      {/* Brushed warm-silver aluminum unibody base */}
      <RoundedBox
        args={[1.28, 0.032, 0.86]}
        radius={0.012}
        smoothness={4}
        position={[0, 0.016, 0]}
        castShadow
        receiveShadow
      >
        <meshStandardMaterial
          color="#d9d4cd"
          roughness={0.28}
          metalness={0.74}
        />
      </RoundedBox>

      {/* Recessed keyboard well */}
      <mesh position={[0, 0.033, -0.07]} receiveShadow>
        <boxGeometry args={[1.08, 0.004, 0.39]} />
        <meshStandardMaterial color="#b7b1a8" roughness={0.52} metalness={0.35} />
      </mesh>

      {/* Minimalist tactile keycap rows */}
      {[-0.21, -0.145, -0.08, -0.015, 0.05].map((zOffset, idx) => (
        <RoundedBox
          key={idx}
          args={[1.02, 0.008, 0.048]}
          radius={0.002}
          smoothness={2}
          position={[0, 0.036, zOffset]}
          castShadow
        >
          <meshStandardMaterial color="#3c3936" roughness={0.62} metalness={0.12} />
        </RoundedBox>
      ))}

      {/* Minimalist glass trackpad */}
      <RoundedBox
        args={[0.4, 0.004, 0.24]}
        radius={0.002}
        smoothness={2}
        position={[0, 0.0325, 0.27]}
        receiveShadow
      >
        <meshStandardMaterial color="#ccc6be" roughness={0.26} metalness={0.55} />
      </RoundedBox>

      {/* Rear hinge bar */}
      <mesh position={[0, 0.032, -0.405]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.015, 0.015, 0.96, 16]} />
        <meshStandardMaterial color="#8f8981" roughness={0.35} metalness={0.7} />
      </mesh>

      {/* Hinged display lid group */}
      <group ref={lidRef} position={[0, 0.032, -0.41]} rotation={[-0.21, 0, 0]}>
        {/* Outer brushed aluminum display shell */}
        <RoundedBox
          args={[1.28, 0.82, 0.022]}
          radius={0.01}
          smoothness={4}
          position={[0, 0.41, 0]}
          castShadow
          receiveShadow
        >
          <meshStandardMaterial
            color="#d9d4cd"
            roughness={0.27}
            metalness={0.76}
          />
        </RoundedBox>

        {/* Slim dark display bezel */}
        <mesh position={[0, 0.41, 0.0115]}>
          <planeGeometry args={[1.24, 0.78]} />
          <meshStandardMaterial color="#1f1e1d" roughness={0.32} metalness={0.2} />
        </mesh>

        {/* Active screen displaying procedural Phase 2 OS wallpaper preview */}
        <mesh position={[0, 0.415, 0.0125]}>
          <planeGeometry args={[1.19, 0.73]} />
          <meshStandardMaterial
            ref={screenMatRef}
            map={screenTexture}
            emissiveMap={screenTexture}
            emissive="#ffffff"
            emissiveIntensity={0.3}
            roughness={0.22}
            metalness={0.05}
          />
        </mesh>
      </group>
    </group>
  )
}
