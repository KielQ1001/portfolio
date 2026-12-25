import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { RoundedBox } from '@react-three/drei'
import * as THREE from 'three'
import {
  createLaptopMetalMaps,
  createLaptopScreenMaps,
  useProceduralMaps,
} from './materials'

const SCREEN_W = 1.19
const SCREEN_H = 0.73

// Lid hinge angles (in Three.js right-handed X rotation around rear hinge):
// +PI/2 = closed flat over keyboard; 0 = vertical (90 deg); -14 deg = 104 deg open
const LID_CLOSED_ROT = Math.PI / 2 - 0.012
const LID_HOVER_ROT = Math.PI / 2 - THREE.MathUtils.degToRad(32)
const LID_OPEN_ROT = Math.PI / 2 - THREE.MathUtils.degToRad(104)

export default function LaptopProp({
  position = [0, 0.01, 0.14],
  rotation = [0, 0, 0],
  isHovered = false,
  isOpen = false,
  isNightPhase = false,
  onUpdateScreenRect,
  onHoverChange,
  onSelect,
  interactive = true,
}) {
  const lidRef = useRef(null)
  const screenMeshRef = useRef(null)
  const screenMatRef = useRef(null)

  const metalMaps = useProceduralMaps('laptop-metal009', createLaptopMetalMaps)
  const screenMaps = useProceduralMaps('laptop-screen', createLaptopScreenMaps)

  // Reusable projection vectors (zero per-frame allocations)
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

  useFrame((state, delta) => {
    const targetLidRot = isOpen
      ? LID_OPEN_ROT
      : isHovered
        ? LID_HOVER_ROT
        : LID_CLOSED_ROT

    if (lidRef.current) {
      lidRef.current.rotation.x = THREE.MathUtils.damp(
        lidRef.current.rotation.x,
        targetLidRot,
        isOpen ? 6.2 : 7.0,
        delta,
      )
    }

    if (screenMatRef.current) {
      const openProgress = THREE.MathUtils.clamp(
        (LID_CLOSED_ROT - (lidRef.current?.rotation.x ?? LID_CLOSED_ROT)) /
          (LID_CLOSED_ROT - LID_OPEN_ROT),
        0,
        1,
      )
      const baseGlow = isNightPhase ? 0.55 : 0.34
      screenMatRef.current.emissiveIntensity = THREE.MathUtils.damp(
        screenMatRef.current.emissiveIntensity,
        openProgress > 0.08 ? baseGlow * Math.min(1, openProgress * 1.4) : 0,
        8,
        delta,
      )
    }

    // Project physical 3D screen corners to 2D viewport coordinates for razor-sharp live OS mounting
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

      // Fade in live interactive OS seamlessly as lid reaches open position and camera settles
      const angleDiff = Math.abs(lidRef.current.rotation.x - LID_OPEN_ROT)
      const ready = angleDiff < 0.14 && rectW > 280 && rectH > 180

      onUpdateScreenRect({ left: minX, top: minY, width: rectW, height: rectH, ready })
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
    <group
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
      {/* Grounded brushed metallic unibody base (zero floating/bobbing) */}
      <RoundedBox
        args={[1.28, 0.032, 0.86]}
        radius={0.012}
        smoothness={4}
        position={[0, 0.016, 0]}
        castShadow
        receiveShadow
      >
        <meshStandardMaterial {...metalMaterialProps} />
      </RoundedBox>

      {/* Recessed keyboard well */}
      <mesh position={[0, 0.033, -0.07]} receiveShadow>
        <boxGeometry args={[1.08, 0.004, 0.39]} />
        <meshStandardMaterial color="#232529" roughness={0.58} metalness={0.32} />
      </mesh>

      {/* Tactile dark keycap rows */}
      {[-0.21, -0.145, -0.08, -0.015, 0.05].map((zOffset, idx) => (
        <RoundedBox
          key={idx}
          args={[1.02, 0.007, 0.048]}
          radius={0.002}
          smoothness={2}
          position={[0, 0.0355, zOffset]}
          castShadow
        >
          <meshStandardMaterial color="#18191b" roughness={0.64} metalness={0.12} />
        </RoundedBox>
      ))}

      {/* Subtle glass trackpad */}
      <RoundedBox
        args={[0.4, 0.003, 0.24]}
        radius={0.002}
        smoothness={2}
        position={[0, 0.0325, 0.27]}
        receiveShadow
      >
        <meshStandardMaterial color="#585b62" roughness={0.28} metalness={0.6} />
      </RoundedBox>

      {/* Rear hinge clutch */}
      <mesh position={[0, 0.032, -0.41]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.015, 0.015, 0.96, 16]} />
        <meshStandardMaterial color="#242529" roughness={0.38} metalness={0.72} />
      </mesh>

      {/* Hinged Display Lid — closed by default, opens to ~32° on hover, ~104° on click */}
      <group
        ref={lidRef}
        position={[0, 0.034, -0.415]}
        rotation={[LID_CLOSED_ROT, 0, 0]}
      >
        {/* Outer brushed metallic display shell */}
        <RoundedBox
          args={[1.28, 0.82, 0.022]}
          radius={0.01}
          smoothness={4}
          position={[0, 0.41, 0]}
          castShadow
          receiveShadow
        >
          <meshStandardMaterial {...metalMaterialProps} />
        </RoundedBox>

        {/* Slim matte-black display bezel */}
        <mesh position={[0, 0.41, 0.0115]}>
          <planeGeometry args={[1.24, 0.78]} />
          <meshStandardMaterial color="#151517" roughness={0.28} metalness={0.2} />
        </mesh>

        {/* Minimal webcam dot centered in top bezel */}
        <mesh position={[0, 0.79, 0.0124]}>
          <circleGeometry args={[0.007, 16]} />
          <meshStandardMaterial color="#2f3238" roughness={0.2} metalness={0.5} />
        </mesh>

        {/* Inner active screen plane (used both for preview texture and 3D->2D OS corner projection) */}
        <mesh ref={screenMeshRef} position={[0, 0.415, 0.0126]}>
          <planeGeometry args={[SCREEN_W, SCREEN_H]} />
          <meshStandardMaterial
            ref={screenMatRef}
            map={screenMaps.map}
            emissiveMap={screenMaps.map}
            emissive="#ffffff"
            emissiveIntensity={0}
            roughness={0.22}
            metalness={0.04}
          />
        </mesh>
      </group>
    </group>
  )
}
