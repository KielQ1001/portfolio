import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { RoundedBox } from '@react-three/drei'
import * as THREE from 'three'
import { getResumePaperTexture } from './textures'

const UNDER_SHEETS = [
  { y: 0.003, rotY: -0.045, offsetX: -0.008, offsetZ: 0.006, color: '#efe8dd' },
  { y: 0.009, rotY: 0.028, offsetX: 0.006, offsetZ: -0.004, color: '#f3ede3' },
  { y: 0.015, rotY: -0.018, offsetX: -0.003, offsetZ: 0.003, color: '#f7f2ea' },
]

export default function ResumeProp({
  position = [-1.46, 0.002, 0.24],
  rotation = [0, 0.14, 0],
  isHovered = false,
  onHoverChange,
  onSelect,
  interactive = true,
}) {
  const groupRef = useRef(null)
  const paperTexture = useMemo(() => getResumePaperTexture(), [])

  useFrame((_state, delta) => {
    if (!groupRef.current) return
    const targetY = position[1] + (isHovered ? 0.052 : 0)
    const targetRotX = isHovered ? 0.065 : 0
    const targetRotZ = isHovered ? -0.035 : 0

    groupRef.current.position.y = THREE.MathUtils.damp(
      groupRef.current.position.y,
      targetY,
      7.5,
      delta,
    )
    groupRef.current.rotation.x = THREE.MathUtils.damp(
      groupRef.current.rotation.x,
      targetRotX,
      7.5,
      delta,
    )
    groupRef.current.rotation.z = THREE.MathUtils.damp(
      groupRef.current.rotation.z,
      targetRotZ,
      7.5,
      delta,
    )
  })

  return (
    <group
      ref={groupRef}
      position={position}
      rotation={rotation}
      onPointerOver={(event) => {
        if (!interactive) return
        event.stopPropagation()
        onHoverChange?.('resume')
      }}
      onPointerOut={(event) => {
        if (!interactive) return
        event.stopPropagation()
        onHoverChange?.(null)
      }}
      onClick={(event) => {
        if (!interactive) return
        event.stopPropagation()
        onSelect?.('resume')
      }}
    >
      {/* Underlying cream sheets creating a subtle stack */}
      {UNDER_SHEETS.map((sheet, idx) => (
        <RoundedBox
          key={idx}
          args={[0.68, 0.005, 0.88]}
          radius={0.002}
          smoothness={2}
          position={[sheet.offsetX, sheet.y, sheet.offsetZ]}
          rotation={[0, sheet.rotY, 0]}
          castShadow
          receiveShadow
        >
          <meshStandardMaterial color={sheet.color} roughness={0.9} metalness={0} />
        </RoundedBox>
      ))}

      {/* Top printed resume sheet */}
      <group position={[0, 0.021, 0]}>
        <RoundedBox
          args={[0.68, 0.005, 0.88]}
          radius={0.002}
          smoothness={2}
          castShadow
          receiveShadow
        >
          <meshStandardMaterial color="#faf6ef" roughness={0.88} metalness={0} />
        </RoundedBox>

        {/* Printed resume typography plane */}
        <mesh position={[0, 0.003, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[0.66, 0.86]} />
          <meshStandardMaterial
            map={paperTexture}
            roughness={0.88}
            metalness={0}
          />
        </mesh>

        {/* Minimal brushed metallic paperclip at top-left corner */}
        <group position={[-0.24, 0.005, -0.37]} rotation={[0, 0.08, 0]}>
          <mesh position={[-0.015, 0, 0.025]} castShadow>
            <boxGeometry args={[0.006, 0.005, 0.14]} />
            <meshStandardMaterial color="#b99c74" roughness={0.28} metalness={0.86} />
          </mesh>
          <mesh position={[0.015, 0, 0.015]} castShadow>
            <boxGeometry args={[0.006, 0.005, 0.12]} />
            <meshStandardMaterial color="#b99c74" roughness={0.28} metalness={0.86} />
          </mesh>
          <mesh position={[0, 0, -0.044]} castShadow>
            <boxGeometry args={[0.036, 0.005, 0.006]} />
            <meshStandardMaterial color="#b99c74" roughness={0.28} metalness={0.86} />
          </mesh>
          <mesh position={[-0.004, 0, 0.094]} castShadow>
            <boxGeometry args={[0.028, 0.005, 0.006]} />
            <meshStandardMaterial color="#b99c74" roughness={0.28} metalness={0.86} />
          </mesh>
        </group>
      </group>
    </group>
  )
}
