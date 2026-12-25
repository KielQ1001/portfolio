import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { RoundedBox } from '@react-three/drei'
import * as THREE from 'three'
import { createLaptopMetalMaps, useProceduralMaps } from './materials'

const SCREEN_W = 1.19
const SCREEN_H = 0.73
const LID_H = 0.84
const NO_RAYCAST = () => null

// Lid hinge angles around the exact rear hinge seam (0, 0.032, -0.42):
// +PI/2 = closed flat flush over base; 0 = vertical (90°); -14° = 104° open
const LID_CLOSED_ROT = Math.PI / 2
const LID_HOVER_ROT = Math.PI / 2 - THREE.MathUtils.degToRad(32)
const LID_OPEN_ROT = Math.PI / 2 - THREE.MathUtils.degToRad(104)

// Must match CameraRig's laptop target position so settlement detection is exact
const LAPTOP_CAM_TARGET_POS = new THREE.Vector3(0, 0.755, 0.99)

export default function LaptopProp({
  position = [0, 0.01, 0.14],
  rotation = [0, 0, 0],
  isHovered = false,
  isOpen = false,
  laptopPhase = 'closed',
  onLaptopSettled,
  onUpdateScreenRect,
  onHoverChange,
  onSelect,
  interactive = true,
}) {
  const lidRef = useRef(null)
  const screenMeshRef = useRef(null)
  const settledFiredRef = useRef(false)

  const metalMaps = useProceduralMaps('laptop-metal009', createLaptopMetalMaps)

  const corners = useMemo(
    () => [
      new THREE.Vector3(-SCREEN_W / 2, SCREEN_H / 2, 0),
      new THREE.Vector3(SCREEN_W / 2, SCREEN_H / 2, 0),
      new THREE.Vector3(SCREEN_W / 2, -SCREEN_H / 2, 0),
      new THREE.Vector3(-SCREEN_W / 2, -SCREEN_H / 2, 0),
    ],
    [],
  )
  const projected = useMemo(() => new THREE.Vector3(), [])

  useFrame((state, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05)

    // Reset settlement trigger whenever the laptop closes again
    if (!isOpen) {
      settledFiredRef.current = false
    }

    const targetLidRot = isOpen
      ? LID_OPEN_ROT
      : isHovered
        ? LID_HOVER_ROT
        : LID_CLOSED_ROT

    if (lidRef.current) {
      lidRef.current.rotation.x = THREE.MathUtils.damp(
        lidRef.current.rotation.x,
        targetLidRot,
        4.6,
        delta,
      )
    }

    // Project physical 3D screen corners to 2D viewport pixels for pixel-locked OS mounting
    if (onUpdateScreenRect && screenMeshRef.current && lidRef.current) {
      if (!isOpen) {
        onUpdateScreenRect(null)
        return
      }

      screenMeshRef.current.updateWorldMatrix(true, false)
      const { width: viewW, height: viewH } = state.size

      let minX = Infinity
      let maxX = -Infinity
      let minY = Infinity
      let maxY = -Infinity

      for (let i = 0; i < corners.length; i += 1) {
        projected
          .copy(corners[i])
          .applyMatrix4(screenMeshRef.current.matrixWorld)
          .project(state.camera)
        const px = (projected.x * 0.5 + 0.5) * viewW
        const py = (-projected.y * 0.5 + 0.5) * viewH
        if (px < minX) minX = px
        if (px > maxX) maxX = px
        if (py < minY) minY = py
        if (py > maxY) maxY = py
      }

      const rectW = Math.max(0, maxX - minX)
      const rectH = Math.max(0, maxY - minY)

      // Keep the screen completely powered off until BOTH the lid AND camera finish settling
      const lidDiff = Math.abs(lidRef.current.rotation.x - LID_OPEN_ROT)
      const camDiff = state.camera.position.distanceTo(LAPTOP_CAM_TARGET_POS)
      const settled = lidDiff < 0.04 && camDiff < 0.06 && rectW > 280 && rectH > 180

      if (settled && laptopPhase === 'opening' && !settledFiredRef.current) {
        settledFiredRef.current = true
        onLaptopSettled?.()
      }

      const showOverlay = laptopPhase !== 'opening' && laptopPhase !== 'closed'
      const allowPointer = laptopPhase === 'ready'

      onUpdateScreenRect({
        left: minX,
        top: minY,
        width: rectW,
        height: rectH,
        visible: showOverlay,
        interactive: allowPointer,
      })
    }
  })

  const metalMaterialProps = {
    map: metalMaps.map,
    normalMap: metalMaps.normalMap,
    roughnessMap: metalMaps.roughnessMap,
    metalnessMap: metalMaps.metalnessMap,
    roughness: 0.34,
    metalness: 0.84,
    envMapIntensity: 0.78,
  }

  return (
    <group position={position} rotation={rotation}>
      {/* Single static, invisible bounding-box hitbox owning all pointer events */}
      {interactive && (
        <mesh
          position={[0, 0.22, 0]}
          onPointerOver={(event) => {
            event.stopPropagation()
            onHoverChange?.('laptop')
          }}
          onPointerOut={(event) => {
            event.stopPropagation()
            onHoverChange?.(null)
          }}
          onClick={(event) => {
            event.stopPropagation()
            onSelect?.('laptop')
          }}
        >
          <boxGeometry args={[1.38, 0.44, 0.96]} />
          <meshBasicMaterial transparent opacity={0} depthWrite={false} />
        </mesh>
      )}

      {/* Grounded brushed metallic unibody base */}
      <RoundedBox
        args={[1.28, 0.032, 0.86]}
        radius={0.012}
        smoothness={4}
        position={[0, 0.016, 0]}
        raycast={NO_RAYCAST}
        castShadow
        receiveShadow
      >
        <meshStandardMaterial {...metalMaterialProps} />
      </RoundedBox>

      {/* Recessed keyboard well */}
      <mesh position={[0, 0.0325, -0.07]} raycast={NO_RAYCAST} receiveShadow>
        <boxGeometry args={[1.08, 0.003, 0.39]} />
        <meshStandardMaterial color="#232529" roughness={0.58} metalness={0.32} />
      </mesh>

      {/* Tactile dark keycap rows */}
      {[-0.21, -0.145, -0.08, -0.015, 0.05].map((zOffset, idx) => (
        <RoundedBox
          key={idx}
          args={[1.02, 0.005, 0.048]}
          radius={0.0015}
          smoothness={2}
          position={[0, 0.0345, zOffset]}
          raycast={NO_RAYCAST}
          castShadow
        >
          <meshStandardMaterial color="#18191b" roughness={0.64} metalness={0.12} />
        </RoundedBox>
      ))}

      {/* Subtle glass trackpad */}
      <RoundedBox
        args={[0.4, 0.0025, 0.24]}
        radius={0.0015}
        smoothness={2}
        position={[0, 0.0322, 0.27]}
        raycast={NO_RAYCAST}
        receiveShadow
      >
        <meshStandardMaterial color="#585b62" roughness={0.28} metalness={0.6} />
      </RoundedBox>

      {/* Rear hinge clutch centered strictly on the pivot seam (0, 0.032, -0.42) */}
      <mesh
        position={[0, 0.032, -0.42]}
        rotation={[0, 0, Math.PI / 2]}
        raycast={NO_RAYCAST}
        castShadow
      >
        <cylinderGeometry args={[0.014, 0.014, 0.96, 16]} />
        <meshStandardMaterial color="#242529" roughness={0.38} metalness={0.72} />
      </mesh>

      {/* Hinged Display Lid — closed by default, opens to ~32° on hover, ~104° on click */}
      <group
        ref={lidRef}
        position={[0, 0.032, -0.42]}
        rotation={[LID_CLOSED_ROT, 0, 0]}
      >
        {/* Outer brushed metallic display shell */}
        <RoundedBox
          args={[1.28, LID_H, 0.02]}
          radius={0.009}
          smoothness={4}
          position={[0, LID_H / 2, -0.01]}
          raycast={NO_RAYCAST}
          castShadow
          receiveShadow
        >
          <meshStandardMaterial {...metalMaterialProps} />
        </RoundedBox>

        {/* Slim matte-black display bezel on inner +Z face */}
        <mesh position={[0, LID_H / 2, 0.0006]} raycast={NO_RAYCAST}>
          <planeGeometry args={[1.24, 0.79]} />
          <meshStandardMaterial color="#121316" roughness={0.26} metalness={0.18} />
        </mesh>

        {/* Minimal webcam dot */}
        <mesh position={[0, LID_H - 0.032, 0.0012]} raycast={NO_RAYCAST}>
          <circleGeometry args={[0.007, 16]} />
          <meshStandardMaterial color="#2b2e34" roughness={0.2} metalness={0.5} />
        </mesh>

        {/* Powered-Off Obsidian Black Reflective Glass Screen
            (#0a0b0d, roughness 0.14, metalness 0.08, envMapIntensity 0.45 — catches subtle room/window reflections) */}
        <mesh
          ref={screenMeshRef}
          position={[0, LID_H / 2 + 0.005, 0.0014]}
          raycast={NO_RAYCAST}
        >
          <planeGeometry args={[SCREEN_W, SCREEN_H]} />
          <meshStandardMaterial
            color="#0a0b0d"
            roughness={0.14}
            metalness={0.08}
            envMapIntensity={0.45}
          />
        </mesh>
      </group>
    </group>
  )
}
