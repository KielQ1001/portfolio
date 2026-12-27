import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { RoundedBox } from '@react-three/drei'
import * as THREE from 'three'
import { createResumePaperMaps, useProceduralMaps } from './materials'

// Sheet dimensions match 2048 × 2896 (1 : 1.414) exactly so typography has zero distortion
const SHEET_W = 0.62
const SHEET_H = 0.876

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
    const delta = Math.min(rawDelta, 0.05)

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

      // Gentle cursor-driven handheld tilt (±2° full page; ±1° zoomed)
      const tiltAmp = isZoomed ? 0.016 : 0.035
      const targetRotX = isPickedUp
        ? PICKUP_BASE_ROT_X - state.pointer.y * tiltAmp
        : isHovered
          ? 0.05
          : 0
      const targetRotY = isPickedUp
        ? state.pointer.x * tiltAmp
        : restRotY
      const targetRotZ = isPickedUp
        ? -state.pointer.x * (tiltAmp * 0.4)
        : isHovered
          ? -0.025
          : 0

      const speed = isPickedUp ? 6.4 : 6.8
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
    }

    // Subtle 3D background dimming scrim behind the held sheet
    if (scrimMatRef.current && scrimMeshRef.current) {
      const targetOpacity = isPickedUp ? 0.34 : 0
      const nextOpacity = THREE.MathUtils.damp(
        scrimMatRef.current.opacity,
        targetOpacity,
        6.2,
        delta,
      )
      scrimMatRef.current.opacity = nextOpacity < 0.005 ? 0 : nextOpacity
      scrimMeshRef.current.visible = scrimMatRef.current.opacity > 0.005
    }

    // Even, glare-free face brightening via emissiveMap ONLY while held up (0 while resting on desk)
    if (faceMatRef.current) {
      const targetEmissive = isPickedUp ? (isNightPhase ? 0.46 : 0.32) : 0
      const next = THREE.MathUtils.damp(
        faceMatRef.current.emissiveIntensity,
        targetEmissive,
        6.5,
        delta,
      )
      faceMatRef.current.emissiveIntensity = next < 0.005 ? 0 : next
    }

    // Soft, broad frontal reading fill when lifted so the paper edge and brass clip stay naturally lit
    if (readingLightRef.current) {
      const targetIntensity = isPickedUp ? (isNightPhase ? 1.0 : 0.55) : 0
      const next = THREE.MathUtils.damp(
        readingLightRef.current.intensity,
        targetIntensity,
        5.5,
        delta,
      )
      readingLightRef.current.intensity = next < 0.005 ? 0 : next
    }
  })

  return (
    <group>
      {/* Underlying cotton sheets remaining on the desk */}
      <group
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
        {UNDER_SHEETS.map((sheet, idx) => (
          <RoundedBox
            key={idx}
            args={[SHEET_W, 0.005, SHEET_H]}
            radius={0.002}
            smoothness={2}
            position={[sheet.offsetX, sheet.y, sheet.offsetZ]}
            rotation={[0, sheet.rotY, 0]}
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

      {/* Subtle 3D background dimming scrim behind the held sheet (clicking outside puts paper down) */}
      <mesh
        ref={scrimMeshRef}
        visible={false}
        position={[0, 1.08, 1.05]}
        rotation={[-0.2023, 0, 0]}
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

      {/* Broad, distant, night-only warm reading fill (no close hotspot; 0 during day) */}
      <pointLight
        ref={readingLightRef}
        position={[0, 1.65, 3.2]}
        intensity={0}
        distance={7.5}
        decay={1}
        color="#ffd296"
      />

      {/* Top Printed Resume Sheet — true matte cotton (roughness 1.0, metalness 0, envMapIntensity 0.08) */}
      <group
        ref={topSheetRef}
        position={restPos}
        rotation={[0, restRotY, 0]}
        onPointerOver={(event) => {
          if (isPickedUp) {
            event.stopPropagation()
            onHoverChange?.(isZoomed ? 'zoom-out' : 'zoom-in')
            return
          }
          if (!interactive) return
          event.stopPropagation()
          onHoverChange?.('resume')
        }}
        onPointerOut={(event) => {
          if (!interactive && !isPickedUp) return
          event.stopPropagation()
          onHoverChange?.(null)
        }}
        onClick={(event) => {
          event.stopPropagation()
          if (isPickedUp) {
            onToggleZoom?.()
          } else if (interactive) {
            onSelect?.('resume')
          }
        }}
      >
        {/* Warm matte cotton paper body */}
        <RoundedBox
          args={[SHEET_W, 0.004, SHEET_H]}
          radius={0.0015}
          smoothness={2}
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

        {/* High-DPI (2048 × 2896, anisotropy = 16) bright matte cotton printed face */}
        <mesh position={[0, 0.0024, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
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

        {/* Compact brushed brass paperclip tucked strictly into the outer top-left margin */}
        <group position={[-0.282, 0.0036, -0.412]} rotation={[0, 0.06, 0]}>
          <mesh position={[-0.0052, 0, 0.008]} castShadow>
            <boxGeometry args={[0.0024, 0.0022, 0.048]} />
            <meshStandardMaterial color="#a98752" roughness={0.32} metalness={0.82} />
          </mesh>
          <mesh position={[0.0052, 0, 0.004]} castShadow>
            <boxGeometry args={[0.0024, 0.0022, 0.04]} />
            <meshStandardMaterial color="#a98752" roughness={0.32} metalness={0.82} />
          </mesh>
          <mesh position={[0, 0, -0.016]} castShadow>
            <boxGeometry args={[0.0128, 0.0022, 0.0024]} />
            <meshStandardMaterial color="#a98752" roughness={0.32} metalness={0.82} />
          </mesh>
          <mesh position={[-0.0015, 0, 0.031]} castShadow>
            <boxGeometry args={[0.0098, 0.0022, 0.0024]} />
            <meshStandardMaterial color="#a98752" roughness={0.32} metalness={0.82} />
          </mesh>
        </group>
      </group>
    </group>
  )
}
