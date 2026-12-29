import { useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'

const NO_RAYCAST = () => null
const EPS = 0.0005

/**
 * Interactive Executive Pen (Right Front Desk, opens Contact Card).
 * Lightweight procedural metal-and-navy rollerball pen so zero extra GLB fetches are needed,
 * using a single 12-triangle static invisible BoxGeometry hitbox.
 */
export function PenProp({
  position = [1.5, 0, 0.28],
  rotation = [0, -0.44, 0],
  isHovered = false,
  isWebGLFrozen = false,
  onHoverChange,
  onSelect,
  interactive = true,
}) {
  const { camera, size } = useThree()
  const liftGroupRef = useRef(null)
  const anchorVec = useMemo(() => new THREE.Vector3(), [])

  useFrame((state, rawDelta) => {
    if (isWebGLFrozen || !liftGroupRef.current) return
    const delta = Math.min(rawDelta, 0.05)
    const targetY = isHovered ? 0.022 : 0
    const targetScale = isHovered ? 1.04 : 1.0

    const yDiff = Math.abs(liftGroupRef.current.position.y - targetY)
    const sDiff = Math.abs(liftGroupRef.current.scale.x - targetScale)

    if (yDiff > EPS || sDiff > EPS) {
      liftGroupRef.current.position.y = THREE.MathUtils.damp(
        liftGroupRef.current.position.y,
        targetY,
        7.5,
        delta,
      )
      const s = THREE.MathUtils.damp(
        liftGroupRef.current.scale.x,
        targetScale,
        7.5,
        delta,
      )
      liftGroupRef.current.scale.setScalar(s)
      state.invalidate()
    } else if (yDiff > 0 || sDiff > 0) {
      liftGroupRef.current.position.y = targetY
      liftGroupRef.current.scale.setScalar(targetScale)
    }
  })

  return (
    <group position={position} rotation={rotation}>
      {interactive && (
        <mesh
          position={[0, 0.05, 0]}
          onPointerOver={(event) => {
            event.stopPropagation()
            onHoverChange?.('contact')
          }}
          onPointerOut={(event) => {
            event.stopPropagation()
            onHoverChange?.(null)
          }}
          onClick={(event) => {
            event.stopPropagation()
            anchorVec.set(position[0], position[1] + 0.06, position[2]).project(camera)
            const screenX = (anchorVec.x * 0.5 + 0.5) * size.width
            const screenY = (-anchorVec.y * 0.5 + 0.5) * size.height
            onSelect?.('contact', { anchor: { x: screenX, y: screenY } })
          }}
        >
          <boxGeometry args={[0.44, 0.11, 0.14]} />
          <meshBasicMaterial transparent opacity={0} depthWrite={false} />
        </mesh>
      )}

      <group ref={liftGroupRef} position={[0, 0.011, 0]}>
        {/* Main brushed deep-navy lacquered barrel */}
        <mesh
          position={[-0.02, 0, 0]}
          rotation={[0, 0, Math.PI / 2]}
          raycast={NO_RAYCAST}
        >
          <cylinderGeometry args={[0.0105, 0.0105, 0.28, 16]} />
          <meshStandardMaterial
            color="#203b6b"
            roughness={0.34}
            metalness={0.28}
            envMapIntensity={0.45}
          />
        </mesh>

        {/* Textured dark grip collar */}
        <mesh
          position={[0.105, 0, 0]}
          rotation={[0, 0, Math.PI / 2]}
          raycast={NO_RAYCAST}
        >
          <cylinderGeometry args={[0.0108, 0.01, 0.062, 16]} />
          <meshStandardMaterial
            color="#1b1f27"
            roughness={0.72}
            metalness={0.08}
            envMapIntensity={0.2}
          />
        </mesh>

        {/* Chrome center band + end cap */}
        <mesh
          position={[0.068, 0, 0]}
          rotation={[0, 0, Math.PI / 2]}
          raycast={NO_RAYCAST}
        >
          <cylinderGeometry args={[0.0112, 0.0112, 0.012, 16]} />
          <meshStandardMaterial
            color="#d8dce2"
            roughness={0.2}
            metalness={0.88}
            envMapIntensity={0.65}
          />
        </mesh>
        <mesh
          position={[-0.168, 0, 0]}
          rotation={[0, 0, Math.PI / 2]}
          raycast={NO_RAYCAST}
        >
          <cylinderGeometry args={[0.0085, 0.0105, 0.024, 16]} />
          <meshStandardMaterial
            color="#cfd4dc"
            roughness={0.22}
            metalness={0.85}
            envMapIntensity={0.6}
          />
        </mesh>

        {/* Tapered chrome writing cone */}
        <mesh
          position={[0.162, 0, 0]}
          rotation={[0, 0, -Math.PI / 2]}
          raycast={NO_RAYCAST}
        >
          <coneGeometry args={[0.0098, 0.056, 16]} />
          <meshStandardMaterial
            color="#dce0e6"
            roughness={0.18}
            metalness={0.9}
            envMapIntensity={0.65}
          />
        </mesh>

        {/* Pocket clip */}
        <mesh position={[-0.085, 0.012, 0]} raycast={NO_RAYCAST}>
          <boxGeometry args={[0.105, 0.0032, 0.006]} />
          <meshStandardMaterial
            color="#d4d8df"
            roughness={0.2}
            metalness={0.88}
            envMapIntensity={0.65}
          />
        </mesh>
      </group>
    </group>
  )
}

/**
 * Interactive Wall Clock Hands & Hitbox (aligned over the statically baked clock casing in props.glb).
 * Uses a single 12-triangle static hitbox and settles cleanly to 0 FPS idle once hands reach effectiveHour.
 */
export function WallClockProp({
  position = [1.94, 1.48, -1.02],
  effectiveHour = 12,
  isWebGLFrozen = false,
  onHoverChange,
  onCycleLighting,
  interactive = true,
}) {
  const hourRef = useRef(null)
  const minuteRef = useRef(null)

  useFrame((state, rawDelta) => {
    if (isWebGLFrozen) return
    const delta = Math.min(rawDelta, 0.05)
    let moving = false

    const hours12 = effectiveHour % 12
    const minutes = (effectiveHour - Math.floor(effectiveHour)) * 60

    if (hourRef.current) {
      const targetAngle = -(hours12 / 12) * Math.PI * 2
      const diff = Math.abs(hourRef.current.rotation.z - targetAngle)
      if (diff > EPS) {
        hourRef.current.rotation.z = THREE.MathUtils.damp(
          hourRef.current.rotation.z,
          targetAngle,
          6,
          delta,
        )
        moving = true
      } else if (diff > 0) {
        hourRef.current.rotation.z = targetAngle
      }
    }

    if (minuteRef.current) {
      const targetAngle = -(minutes / 60) * Math.PI * 2
      const diff = Math.abs(minuteRef.current.rotation.z - targetAngle)
      if (diff > EPS) {
        minuteRef.current.rotation.z = THREE.MathUtils.damp(
          minuteRef.current.rotation.z,
          targetAngle,
          6,
          delta,
        )
        moving = true
      } else if (diff > 0) {
        minuteRef.current.rotation.z = targetAngle
      }
    }

    if (moving) {
      state.invalidate()
    }
  })

  return (
    <group position={position}>
      {/* Lightweight 12-triangle static hitbox owning all pointer events */}
      {interactive && (
        <mesh
          position={[0, 0, 0.06]}
          onPointerOver={(event) => {
            event.stopPropagation()
            onHoverChange?.('clock')
          }}
          onPointerOut={(event) => {
            event.stopPropagation()
            onHoverChange?.(null)
          }}
          onClick={(event) => {
            event.stopPropagation()
            onCycleLighting?.()
          }}
        >
          <boxGeometry args={[0.54, 0.54, 0.14]} />
          <meshBasicMaterial transparent opacity={0} depthWrite={false} />
        </mesh>
      )}

      {/* Dynamic clock hands positioned right over the baked clock dial (behind the glass cover) */}
      <group position={[0, 0, 0.044]}>
        {/* Hour hand */}
        <group ref={hourRef}>
          <mesh position={[0, 0.058, 0]} raycast={NO_RAYCAST}>
            <boxGeometry args={[0.014, 0.135, 0.004]} />
            <meshStandardMaterial color="#18191c" roughness={0.45} metalness={0.3} />
          </mesh>
        </group>

        {/* Minute hand */}
        <group ref={minuteRef}>
          <mesh position={[0, 0.082, 0.004]} raycast={NO_RAYCAST}>
            <boxGeometry args={[0.0095, 0.188, 0.004]} />
            <meshStandardMaterial color="#18191c" roughness={0.45} metalness={0.3} />
          </mesh>
        </group>

        {/* Subtle red accent second hand + center brass cap */}
        <mesh position={[0, 0.072, 0.008]} raycast={NO_RAYCAST}>
          <boxGeometry args={[0.004, 0.195, 0.002]} />
          <meshStandardMaterial color="#a82c26" roughness={0.4} metalness={0.25} />
        </mesh>
        <mesh
          position={[0, 0, 0.01]}
          rotation={[Math.PI / 2, 0, 0]}
          raycast={NO_RAYCAST}
        >
          <cylinderGeometry args={[0.012, 0.012, 0.008, 16]} />
          <meshStandardMaterial
            color="#26282c"
            roughness={0.32}
            metalness={0.75}
            envMapIntensity={0.45}
          />
        </mesh>
      </group>
    </group>
  )
}
