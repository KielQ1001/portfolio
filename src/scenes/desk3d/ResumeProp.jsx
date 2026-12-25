import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { RoundedBox } from '@react-three/drei'
import * as THREE from 'three'
import { createResumePaperMaps, useProceduralMaps } from './materials'

// Sheet dimensions match 2048 × 2896 (1 : 1.414) exactly so typography has zero distortion
const SHEET_W = 0.62
const SHEET_H = 0.876

// Camera during resume pickup: pos [0, 1.52, 3.12] -> target [0, 0.88, 0]
// Forward vector F = (0, -0.2009, -0.9796); Camera Up vector U = (0, 0.9796, -0.2009)
const PICKUP_BASE_ROT_X = Math.PI / 2 - 0.2023
const FULL_PAGE_POS = [0, 1.186, 1.494] // d = 1.66 (full page fits cleanly)
const ZOOMED_BASE_POS = [0, 1.319, 2.14] // d = 1.00 (~1.65x closer read)

const UNDER_SHEETS = [
  { y: 0.003, rotY: -0.045, offsetX: -0.008, offsetZ: 0.006, color: '#ebe4d8' },
  { y: 0.009, rotY: 0.028, offsetX: 0.006, offsetZ: -0.004, color: '#f0eae0' },
  { y: 0.015, rotY: -0.018, offsetX: -0.003, offsetZ: 0.003, color: '#f4efe6' },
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
  const scrimMatRef = useRef(null)
  const scrimMeshRef = useRef(null)
  const readingLightRef = useRef(null)

  const paperMaps = useProceduralMaps('resume-paper-hd-v2', createResumePaperMaps)

  const restPos = [position[0], position[1] + 0.021, position[2]]
  const restRotY = rotation[1]

  useFrame((state, delta) => {
    if (topSheetRef.current) {
      // Pan vertically along the camera's up vector when in Closer Read zoom mode
      const panShift = isZoomed ? scrollOffset * 0.25 : 0
      const targetX = isPickedUp
        ? isZoomed
          ? ZOOMED_BASE_POS[0]
          : FULL_PAGE_POS[0]
        : restPos[0]
      const targetY = isPickedUp
        ? (isZoomed ? ZOOMED_BASE_POS[1] + panShift * 0.9796 : FULL_PAGE_POS[1])
        : restPos[1] + (isHovered ? 0.042 : 0)
      const targetZ = isPickedUp
        ? (isZoomed ? ZOOMED_BASE_POS[2] - panShift * 0.2009 : FULL_PAGE_POS[2])
        : restPos[2]

      // Gentle cursor-driven handheld tilt (±2° ≈ ±0.035 rad; gentler ±1° while zoomed in)
      const tiltAmp = isZoomed ? 0.016 : 0.035
      const targetRotX = isPickedUp
        ? PICKUP_BASE_ROT_X - state.pointer.y * tiltAmp
        : isHovered
          ? 0.055
          : 0
      const targetRotY = isPickedUp
        ? state.pointer.x * tiltAmp
        : restRotY
      const targetRotZ = isPickedUp
        ? -state.pointer.x * (tiltAmp * 0.4)
        : isHovered
          ? -0.03
          : 0

      const speed = isPickedUp ? 7.2 : 7.5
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
        6.5,
        delta,
      )
      scrimMatRef.current.opacity = nextOpacity < 0.005 ? 0 : nextOpacity
      scrimMeshRef.current.visible = scrimMatRef.current.opacity > 0.005
    }

    // Soft room-matched matte reading fill (no glossy glare)
    if (readingLightRef.current) {
      const targetIntensity = isPickedUp ? (isNightPhase ? 1.25 : 0.65) : 0
      const next = THREE.MathUtils.damp(
        readingLightRef.current.intensity,
        targetIntensity,
        6,
        delta,
      )
      readingLightRef.current.intensity = next < 0.01 ? 0 : next
    }
  })

  return (
    <group>
      {/* Underlying cream sheets remaining on the desk */}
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
              roughness={0.96}
              metalness={0}
              envMapIntensity={0.12}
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

      {/* Soft room-matched handheld reading fill */}
      <pointLight
        ref={readingLightRef}
        position={[0.16, 1.5, 2.48]}
        intensity={0}
        distance={3.6}
        decay={2}
        color={isNightPhase ? '#ffcf8f' : '#fff9f0'}
      />

      {/* Top Printed Resume Sheet — matte cotton paper, clickable to toggle Closer Read while lifted */}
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
        {/* True matte cotton paper sheet thickness (roughness 0.96, metalness 0, envMapIntensity 0.12) */}
        <RoundedBox
          args={[SHEET_W, 0.004, SHEET_H]}
          radius={0.0015}
          smoothness={2}
          castShadow
          receiveShadow
        >
          <meshStandardMaterial
            color="#f6f1e7"
            roughness={0.96}
            metalness={0}
            envMapIntensity={0.12}
          />
        </RoundedBox>

        {/* High-DPI (2048 × 2896, anisotropy = 16) true matte printed face */}
        <mesh position={[0, 0.0024, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[SHEET_W - 0.008, SHEET_H - 0.008]} />
          <meshStandardMaterial
            map={paperMaps.map}
            bumpMap={paperMaps.bumpMap}
            bumpScale={0.0025}
            roughness={0.96}
            metalness={0}
            envMapIntensity={0.12}
          />
        </mesh>

        {/* Shrunk brushed brass paperclip tucked cleanly into the top-left corner margin (never overlaps name) */}
        <group position={[-0.268, 0.0038, -0.402]} rotation={[0, 0.08, 0]}>
          <mesh position={[-0.007, 0, 0.011]} castShadow>
            <boxGeometry args={[0.0032, 0.0028, 0.068]} />
            <meshStandardMaterial color="#b08d57" roughness={0.28} metalness={0.85} />
          </mesh>
          <mesh position={[0.007, 0, 0.006]} castShadow>
            <boxGeometry args={[0.0032, 0.0028, 0.058]} />
            <meshStandardMaterial color="#b08d57" roughness={0.28} metalness={0.85} />
          </mesh>
          <mesh position={[0, 0, -0.022]} castShadow>
            <boxGeometry args={[0.017, 0.0028, 0.0032]} />
            <meshStandardMaterial color="#b08d57" roughness={0.28} metalness={0.85} />
          </mesh>
          <mesh position={[-0.002, 0, 0.044]} castShadow>
            <boxGeometry args={[0.013, 0.0028, 0.0032]} />
            <meshStandardMaterial color="#b08d57" roughness={0.28} metalness={0.85} />
          </mesh>
        </group>
      </group>
    </group>
  )
}
