import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { RoundedBox } from '@react-three/drei'
import * as THREE from 'three'
import { createResumePaperMaps, useProceduralMaps } from './materials'

const SHEET_W = 0.62
const SHEET_H = 0.876
const NO_RAYCAST = () => null
const EPS = 0.0005

// Camera during resume pickup: pos [0, 1.52, 3.12] -> target [0, 0.88, 0]
const PICKUP_BASE_ROT_X = Math.PI / 2 - 0.2023
const FULL_PAGE_POS = [0, 1.246, 1.71] // ~15% closer (d = 1.44, crisp full-page read)
const ZOOMED_BASE_POS = [0, 1.349, 2.287] // ~15% closer (d = 0.85, high-legibility closer read)

const UNDER_SHEETS = [
  { y: 0.003, rotY: -0.045, offsetX: -0.008, offsetZ: 0.006, color: '#cbc4b6' },
  { y: 0.009, rotY: 0.028, offsetX: 0.006, offsetZ: -0.004, color: '#d0c9bb' },
  { y: 0.015, rotY: -0.018, offsetX: -0.003, offsetZ: 0.003, color: '#d4cebf' },
]

export default function ResumeProp({
  position = [-1.42, 0.002, 0.26],
  rotation = [0, 0.14, 0],
  isHovered = false,
  isPickedUp = false,
  isZoomed = false,
  scrollOffset = -0.55,
  isNightPhase = false,
  isWebGLFrozen = false,
  onHoverChange,
  onSelect,
  onPutDown,
  onToggleZoom,
  interactive = true,
}) {
  const topSheetRef = useRef(null)
  const faceMatRef = useRef(null)
  const scrimMatRef = useRef(null)
  const scrimMeshRef = useRef(null)
  const readingLightRef = useRef(null)

  const paperMaps = useProceduralMaps('resume-paper-hd-v4', createResumePaperMaps)

  const restPos = [position[0], position[1] + 0.021, position[2]]
  const restRotY = rotation[1]

  useFrame((state, rawDelta) => {
    if (isWebGLFrozen) return
    const delta = Math.min(rawDelta, 0.05)
    let moving = false
    let sheetMoved = false

    if (topSheetRef.current) {
      const panShift = isZoomed ? scrollOffset * 0.28 : 0
      const targetX = isPickedUp
        ? isZoomed
          ? ZOOMED_BASE_POS[0]
          : FULL_PAGE_POS[0]
        : restPos[0]
      const targetY = isPickedUp
        ? (isZoomed ? ZOOMED_BASE_POS[1] + panShift * 0.9796 : FULL_PAGE_POS[1])
        : restPos[1] + (isHovered ? 0.04 : 0)
      const targetZ = isPickedUp
        ? (isZoomed ? ZOOMED_BASE_POS[2] - panShift * 0.2009 : FULL_PAGE_POS[2])
        : restPos[2]

      const tiltAmp = isZoomed ? 0.016 : 0.035
      const targetRotX = isPickedUp
        ? PICKUP_BASE_ROT_X - state.pointer.y * tiltAmp
        : isHovered
          ? 0.05
          : 0
      const targetRotY = isPickedUp ? state.pointer.x * tiltAmp : restRotY
      const targetRotZ = isPickedUp
        ? -state.pointer.x * (tiltAmp * 0.4)
        : isHovered
          ? -0.025
          : 0

      const speed = isPickedUp ? 6.4 : 6.8
      const posDiff =
        Math.abs(topSheetRef.current.position.x - targetX) +
        Math.abs(topSheetRef.current.position.y - targetY) +
        Math.abs(topSheetRef.current.position.z - targetZ)
      const rotDiff =
        Math.abs(topSheetRef.current.rotation.x - targetRotX) +
        Math.abs(topSheetRef.current.rotation.y - targetRotY) +
        Math.abs(topSheetRef.current.rotation.z - targetRotZ)

      if (posDiff > EPS || rotDiff > EPS) {
        topSheetRef.current.position.x = THREE.MathUtils.damp(
          topSheetRef.current.position.x,
          targetX,
          speed,
          delta,
        )
        topSheetRef.current.position.y = THREE.MathUtils.damp(
          topSheetRef.current.position.y,
          targetY,
          speed,
          delta,
        )
        topSheetRef.current.position.z = THREE.MathUtils.damp(
          topSheetRef.current.position.z,
          targetZ,
          speed,
          delta,
        )
        topSheetRef.current.rotation.x = THREE.MathUtils.damp(
          topSheetRef.current.rotation.x,
          targetRotX,
          speed,
          delta,
        )
        topSheetRef.current.rotation.y = THREE.MathUtils.damp(
          topSheetRef.current.rotation.y,
          targetRotY,
          speed,
          delta,
        )
        topSheetRef.current.rotation.z = THREE.MathUtils.damp(
          topSheetRef.current.rotation.z,
          targetRotZ,
          speed,
          delta,
        )
        moving = true
        sheetMoved = true
      } else if (posDiff > 0 || rotDiff > 0) {
        topSheetRef.current.position.set(targetX, targetY, targetZ)
        topSheetRef.current.rotation.set(targetRotX, targetRotY, targetRotZ)
        sheetMoved = true
      }
    }

    if (scrimMatRef.current && scrimMeshRef.current) {
      const targetOpacity = isPickedUp ? 0.34 : 0
      const diff = Math.abs(scrimMatRef.current.opacity - targetOpacity)
      if (diff > 0.002) {
        const nextOpacity = THREE.MathUtils.damp(
          scrimMatRef.current.opacity,
          targetOpacity,
          6.2,
          delta,
        )
        scrimMatRef.current.opacity = nextOpacity < 0.005 ? 0 : nextOpacity
        scrimMeshRef.current.visible = scrimMatRef.current.opacity > 0.005
        moving = true
      } else if (diff > 0) {
        scrimMatRef.current.opacity = targetOpacity
        scrimMeshRef.current.visible = targetOpacity > 0.005
      }
    }

    if (faceMatRef.current) {
      const targetEmissive = isPickedUp ? (isNightPhase ? 0.46 : 0.32) : 0
      const diff = Math.abs(faceMatRef.current.emissiveIntensity - targetEmissive)
      if (diff > 0.002) {
        const next = THREE.MathUtils.damp(
          faceMatRef.current.emissiveIntensity,
          targetEmissive,
          6.5,
          delta,
        )
        faceMatRef.current.emissiveIntensity = next < 0.005 ? 0 : next
        moving = true
      } else if (diff > 0) {
        faceMatRef.current.emissiveIntensity = targetEmissive
      }
    }

    if (readingLightRef.current) {
      const targetIntensity = isPickedUp ? (isNightPhase ? 1.0 : 0.55) : 0
      const diff = Math.abs(readingLightRef.current.intensity - targetIntensity)
      if (diff > 0.002) {
        const next = THREE.MathUtils.damp(
          readingLightRef.current.intensity,
          targetIntensity,
          5.5,
          delta,
        )
        readingLightRef.current.intensity = next < 0.005 ? 0 : next
        moving = true
      } else if (diff > 0) {
        readingLightRef.current.intensity = targetIntensity
      }
    }

    if (sheetMoved) {
      state.gl.shadowMap.needsUpdate = true
    }
    if (moving) {
      state.invalidate()
    }
  })

  return (
    <group>
      {/* Static 12-triangle invisible hitbox for the desk resume stack (zero high-poly raycasting) */}
      {interactive && !isPickedUp && (
        <mesh
          position={[position[0], position[1] + 0.03, position[2]]}
          rotation={rotation}
          onPointerOver={(event) => {
            event.stopPropagation()
            onHoverChange?.('resume')
          }}
          onPointerOut={(event) => {
            event.stopPropagation()
            onHoverChange?.(null)
          }}
          onClick={(event) => {
            event.stopPropagation()
            onSelect?.('resume')
          }}
        >
          <boxGeometry args={[SHEET_W + 0.04, 0.08, SHEET_H + 0.04]} />
          <meshBasicMaterial transparent opacity={0} depthWrite={false} />
        </mesh>
      )}

      {/* Underlying cotton sheets remaining on the desk (zero raycasting) */}
      <group position={position} rotation={rotation}>
        {UNDER_SHEETS.map((sheet, idx) => (
          <RoundedBox
            key={idx}
            args={[SHEET_W, 0.005, SHEET_H]}
            radius={0.002}
            smoothness={2}
            position={[sheet.offsetX, sheet.y, sheet.offsetZ]}
            rotation={[0, sheet.rotY, 0]}
            raycast={NO_RAYCAST}
            castShadow
            receiveShadow
          >
            <meshStandardMaterial
              color={sheet.color}
              roughness={1.0}
              metalness={0}
              envMapIntensity={0.08}
            />
          </RoundedBox>
        ))}
      </group>

      {/* Subtle 3D background dimming scrim behind the held sheet */}
      <mesh
        ref={scrimMeshRef}
        visible={false}
        position={[0, 1.08, 1.05]}
        rotation={[-0.2023, 0, 0]}
        raycast={isPickedUp ? undefined : NO_RAYCAST}
        onClick={(event) => {
          if (!isPickedUp) return
          event.stopPropagation()
          onPutDown?.()
        }}
      >
        <planeGeometry args={[12, 8]} />
        <meshBasicMaterial
          ref={scrimMatRef}
          color={isNightPhase ? '#0a0b10' : '#1c1814'}
          transparent
          opacity={0}
          depthWrite={false}
        />
      </mesh>

      {/* Broad frontal reading fill */}
      <pointLight
        ref={readingLightRef}
        position={[0, 1.65, 3.2]}
        intensity={0}
        distance={7.5}
        decay={1}
        color="#ffd296"
      />

      {/* Top Printed Resume Sheet */}
      <group ref={topSheetRef} position={restPos} rotation={[0, restRotY, 0]}>
        <RoundedBox
          args={[SHEET_W, 0.004, SHEET_H]}
          radius={0.0015}
          smoothness={2}
          raycast={NO_RAYCAST}
          castShadow
          receiveShadow
        >
          <meshStandardMaterial
            color="#ede8de"
            roughness={1.0}
            metalness={0}
            envMapIntensity={0.08}
          />
        </RoundedBox>

        {/* 2-triangle printed face (raycasts ONLY when picked up to toggle zoom) */}
        <mesh
          position={[0, 0.0024, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
          raycast={isPickedUp ? undefined : NO_RAYCAST}
          receiveShadow
          onPointerOver={(event) => {
            if (!isPickedUp) return
            event.stopPropagation()
            onHoverChange?.(isZoomed ? 'zoom-out' : 'zoom-in')
          }}
          onPointerOut={(event) => {
            if (!isPickedUp) return
            event.stopPropagation()
            onHoverChange?.(null)
          }}
          onClick={(event) => {
            if (!isPickedUp) return
            event.stopPropagation()
            onToggleZoom?.()
          }}
        >
          <planeGeometry args={[SHEET_W - 0.008, SHEET_H - 0.008]} />
          <meshStandardMaterial
            ref={faceMatRef}
            map={paperMaps.map}
            emissive="#fffbf2"
            emissiveMap={paperMaps.map}
            emissiveIntensity={0}
            bumpMap={paperMaps.bumpMap}
            bumpScale={0.002}
            roughness={1.0}
            metalness={0}
            envMapIntensity={0.08}
          />
        </mesh>

        {/* Compact brushed brass paperclip (zero raycasting) */}
        <group position={[-0.282, 0.0036, -0.412]} rotation={[0, 0.06, 0]}>
          <mesh position={[-0.0052, 0, 0.008]} raycast={NO_RAYCAST} castShadow>
            <boxGeometry args={[0.0024, 0.0022, 0.048]} />
            <meshStandardMaterial color="#a98752" roughness={0.32} metalness={0.82} />
          </mesh>
          <mesh position={[0.0052, 0, 0.004]} raycast={NO_RAYCAST} castShadow>
            <boxGeometry args={[0.0024, 0.0022, 0.04]} />
            <meshStandardMaterial color="#a98752" roughness={0.32} metalness={0.82} />
          </mesh>
          <mesh position={[0, 0, -0.016]} raycast={NO_RAYCAST} castShadow>
            <boxGeometry args={[0.0128, 0.0022, 0.0024]} />
            <meshStandardMaterial color="#a98752" roughness={0.32} metalness={0.82} />
          </mesh>
          <mesh position={[-0.0015, 0, 0.031]} raycast={NO_RAYCAST} castShadow>
            <boxGeometry args={[0.0098, 0.0022, 0.0024]} />
            <meshStandardMaterial color="#a98752" roughness={0.32} metalness={0.82} />
          </mesh>
        </group>
      </group>
    </group>
  )
}
