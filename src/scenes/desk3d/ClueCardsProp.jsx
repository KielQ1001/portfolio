import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { RoundedBox } from '@react-three/drei'
import * as THREE from 'three'
import { getClueCardTexture } from './textures'

const FIVE_CARDS = [
  {
    color: '#cfc2b3',
    restY: 0.005,
    restRotY: -0.22,
    hoverRotY: -0.36,
    restX: -0.05,
    hoverX: -0.11,
  },
  {
    color: '#d6d2c4',
    restY: 0.014,
    restRotY: -0.11,
    hoverRotY: -0.19,
    restX: -0.025,
    hoverX: -0.055,
  },
  {
    color: '#dfc7ba',
    restY: 0.023,
    restRotY: 0.02,
    hoverRotY: 0.0,
    restX: 0,
    hoverX: 0,
  },
  {
    color: '#e9ddcd',
    restY: 0.032,
    restRotY: 0.13,
    hoverRotY: 0.19,
    restX: 0.025,
    hoverX: 0.055,
  },
  {
    color: '#f6efe5',
    restY: 0.041,
    restRotY: 0.22,
    hoverRotY: 0.35,
    restX: 0.045,
    hoverX: 0.1,
    isTop: true,
  },
]

export default function ClueCardsProp({
  position = [1.48, 0.002, 0.26],
  rotation = [0, -0.18, 0],
  isHovered = false,
  onHoverChange,
  onSelect,
  interactive = true,
}) {
  const rootRef = useRef(null)
  const cardRefs = useRef([])
  const topCardTexture = useMemo(() => getClueCardTexture(), [])

  useFrame((_state, delta) => {
    if (rootRef.current) {
      const targetY = position[1] + (isHovered ? 0.048 : 0)
      const targetRotX = isHovered ? 0.05 : 0
      rootRef.current.position.y = THREE.MathUtils.damp(
        rootRef.current.position.y,
        targetY,
        7.5,
        delta,
      )
      rootRef.current.rotation.x = THREE.MathUtils.damp(
        rootRef.current.rotation.x,
        targetRotX,
        7.5,
        delta,
      )
    }

    FIVE_CARDS.forEach((card, index) => {
      const meshGroup = cardRefs.current[index]
      if (!meshGroup) return
      const targetRotY = isHovered ? card.hoverRotY : card.restRotY
      const targetX = isHovered ? card.hoverX : card.restX
      const targetCardY = card.restY + (isHovered ? index * 0.005 : 0)

      meshGroup.rotation.y = THREE.MathUtils.damp(
        meshGroup.rotation.y,
        targetRotY,
        7,
        delta,
      )
      meshGroup.position.x = THREE.MathUtils.damp(
        meshGroup.position.x,
        targetX,
        7,
        delta,
      )
      meshGroup.position.y = THREE.MathUtils.damp(
        meshGroup.position.y,
        targetCardY,
        7,
        delta,
      )
    })
  })

  return (
    <group
      ref={rootRef}
      position={position}
      rotation={rotation}
      onPointerOver={(event) => {
        if (!interactive) return
        event.stopPropagation()
        onHoverChange?.('cards')
      }}
      onPointerOut={(event) => {
        if (!interactive) return
        event.stopPropagation()
        onHoverChange?.(null)
      }}
      onClick={(event) => {
        if (!interactive) return
        event.stopPropagation()
        onSelect?.('cards')
      }}
    >
      {FIVE_CARDS.map((card, index) => (
        <group
          key={index}
          ref={(el) => {
            cardRefs.current[index] = el
          }}
          position={[card.restX, card.restY, 0]}
          rotation={[0, card.restRotY, 0]}
        >
          <RoundedBox
            args={[0.48, 0.008, 0.66]}
            radius={0.003}
            smoothness={2}
            castShadow
            receiveShadow
          >
            <meshStandardMaterial color={card.color} roughness={0.86} metalness={0.02} />
          </RoundedBox>

          {card.isTop && (
            <mesh position={[0, 0.0046, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
              <planeGeometry args={[0.46, 0.64]} />
              <meshStandardMaterial
                map={topCardTexture}
                roughness={0.86}
                metalness={0.01}
              />
            </mesh>
          )}
        </group>
      ))}
    </group>
  )
}
