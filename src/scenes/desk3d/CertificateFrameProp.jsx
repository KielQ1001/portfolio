import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { useGLTF } from '@react-three/drei'
import * as THREE from 'three'
import { assetUrl } from '../../utils/assetUrl'
import { createCertificateMaps, useProceduralMaps } from './materials'

const FRAME_MODEL_PATH = assetUrl('models/picture_frame.glb')
useGLTF.preload(FRAME_MODEL_PATH)

const NO_RAYCAST = () => null

// Outer frame dimensions (picture_frame.glb native size: 2.0 x 1.3333 x 0.18, inner opening: 1.6666 x 1.0)
// Scaled cleanly so inner opening (0.4125 x 0.31125) frames the 1024x791 (1.2946) certificate with crisp margin
const FRAME_OUTER_W = 0.495
const FRAME_OUTER_H = 0.415
const SCALE_X = FRAME_OUTER_W / 2.0
const SCALE_Y = FRAME_OUTER_H / 1.333333
const SCALE_Z = SCALE_Y
const FRAME_DEPTH = 0.18 * SCALE_Z // ~0.056

const BACKING_W = 0.422
const BACKING_H = 0.32
const CERT_W = 0.398
const CERT_H = 0.3075 // exact 1024 / 791 = 1.2946 aspect ratio

// Camera during pickup: pos [0, 1.52, 3.12] -> target [0, 0.88, 0] (pitch = -0.2023 rad)
const PICKUP_BASE_ROT_X = -0.2023
const FULL_VIEW_POS = [0, 1.359, 2.336] // d = 0.80 (~80% viewport height, full framed cert readable)
const ZOOMED_BASE_POS = [0, 1.411, 2.591] // d = 0.54 (closer read, ~87% inner cert height)

export default function CertificateFrameProp({
  cert,
  isHovered = false,
  isPickedUp = false,
  isZoomed = false,
  scrollOffset = 0,
  isNightPhase = false,
  onHoverChange,
  onSelect,
  onPutBack,
  onToggleZoom,
  interactive = true,
}) {
  const { scene } = useGLTF(FRAME_MODEL_PATH)
  const frameGroupRef = useRef(null)
  const certMatRef = useRef(null)
  const scrimMatRef = useRef(null)
  const scrimMeshRef = useRef(null)
  const readingLightRef = useRef(null)

  const certMaps = useProceduralMaps(`cert-${cert.id}`, () =>
    createCertificateMaps(cert.imageUrl),
  )

  // Clone picture_frame.glb once per certificate, preserving embedded PBR maps and disabling child raycasting
  const frameModel = useMemo(() => {
    const clone = scene.clone(true)
    clone.traverse((child) => {
      if (!child.isMesh) return
      child.castShadow = true
      child.receiveShadow = true
      child.raycast = NO_RAYCAST
      if (child.material) {
        const mats = Array.isArray(child.material)
          ? child.material.map((m) => m.clone())
          : [child.material.clone()]
        mats.forEach((m) => {
          if ('envMapIntensity' in m) {
            m.envMapIntensity = 0.52
          }
        })
        child.material = Array.isArray(child.material) ? mats : mats[0]
      }
    })
    return clone
  }, [scene])

  const restPos = cert.position

  useFrame((state, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05)

    if (frameGroupRef.current) {
      const panShift = isZoomed ? scrollOffset * 0.1 : 0
      const targetX = isPickedUp
        ? isZoomed
          ? ZOOMED_BASE_POS[0]
          : FULL_VIEW_POS[0]
        : restPos[0]
      const targetY = isPickedUp
        ? isZoomed
          ? ZOOMED_BASE_POS[1] + panShift * 0.9796
          : FULL_VIEW_POS[1]
        : restPos[1]
      const targetZ = isPickedUp
        ? isZoomed
          ? ZOOMED_BASE_POS[2] - panShift * 0.2009
          : FULL_VIEW_POS[2]
        : restPos[2] + (isHovered ? 0.025 : 0)

      // Gentle cursor-driven handheld tilt (±2° full view, ±1° zoomed)
      const tiltAmp = isZoomed ? 0.016 : 0.035
      const targetRotX = isPickedUp
        ? PICKUP_BASE_ROT_X - state.pointer.y * tiltAmp
        : 0
      const targetRotY = isPickedUp ? state.pointer.x * tiltAmp : 0
      const targetRotZ = isPickedUp ? -state.pointer.x * (tiltAmp * 0.35) : 0
      const targetScale = !isPickedUp && isHovered ? 1.03 : 1.0

      const speed = isPickedUp ? 6.4 : 6.8
      frameGroupRef.current.position.x = THREE.MathUtils.damp(
        frameGroupRef.current.position.x,
        targetX,
        speed,
        delta,
      )
      frameGroupRef.current.position.y = THREE.MathUtils.damp(
        frameGroupRef.current.position.y,
        targetY,
        speed,
        delta,
      )
      frameGroupRef.current.position.z = THREE.MathUtils.damp(
        frameGroupRef.current.position.z,
        targetZ,
        speed,
        delta,
      )

      frameGroupRef.current.rotation.x = THREE.MathUtils.damp(
        frameGroupRef.current.rotation.x,
        targetRotX,
        speed,
        delta,
      )
      frameGroupRef.current.rotation.y = THREE.MathUtils.damp(
        frameGroupRef.current.rotation.y,
        targetRotY,
        speed,
        delta,
      )
      frameGroupRef.current.rotation.z = THREE.MathUtils.damp(
        frameGroupRef.current.rotation.z,
        targetRotZ,
        speed,
        delta,
      )

      const nextScale = THREE.MathUtils.damp(
        frameGroupRef.current.scale.x,
        targetScale,
        7.5,
        delta,
      )
      frameGroupRef.current.scale.setScalar(nextScale)
    }

    // Even, glare-free readability boost ONLY while held up (stays physically lit on the wall)
    if (certMatRef.current) {
      const targetEmissive = isPickedUp
        ? isNightPhase
          ? 0.48
          : 0.34
        : isNightPhase
          ? 0.04
          : 0
      const next = THREE.MathUtils.damp(
        certMatRef.current.emissiveIntensity,
        targetEmissive,
        6.5,
        delta,
      )
      certMatRef.current.emissiveIntensity = next < 0.005 ? 0 : next
    }

    // Subtle 3D background dimming scrim behind the held framed certificate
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

    // Soft frontal fill for the sculpted 3D frame moulding while held up
    if (readingLightRef.current) {
      const targetIntensity = isPickedUp ? (isNightPhase ? 1.1 : 0.65) : 0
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
      {/* Static wall hitbox while resting on the wall (eliminates hover flicker) */}
      {interactive && (
        <mesh
          position={[restPos[0], restPos[1], restPos[2] + FRAME_DEPTH * 0.5]}
          onPointerOver={(event) => {
            event.stopPropagation()
            onHoverChange?.(cert.id)
          }}
          onPointerOut={(event) => {
            event.stopPropagation()
            onHoverChange?.(null)
          }}
          onClick={(event) => {
            event.stopPropagation()
            onSelect?.(cert.id)
          }}
        >
          <boxGeometry
            args={[FRAME_OUTER_W + 0.03, FRAME_OUTER_H + 0.03, FRAME_DEPTH + 0.04]}
          />
          <meshBasicMaterial transparent opacity={0} depthWrite={false} />
        </mesh>
      )}

      {/* Subtle 3D background dimming scrim behind the held certificate */}
      <mesh
        ref={scrimMeshRef}
        visible={false}
        position={[0, 1.24, 1.98]}
        rotation={[-0.2023, 0, 0]}
        onClick={(event) => {
          if (!isPickedUp) return
          event.stopPropagation()
          onPutBack?.()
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

      {/* Soft frontal reading light illuminating the frame moulding while held */}
      <pointLight
        ref={readingLightRef}
        position={[0, 1.58, 3.3]}
        intensity={0}
        distance={6.5}
        decay={1}
        color={isNightPhase ? '#ffd6a1' : '#fffaf2'}
      />

      {/* Animated Framed Certificate Group */}
      <group
        ref={frameGroupRef}
        position={restPos}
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
        {/* picture_frame.glb rotated 180° around Y so its sculpted front moulding faces +Z
            and its flat wall back sits flush at local z = 0 */}
        <group
          position={[0, 0, FRAME_DEPTH * 0.5]}
          rotation={[0, Math.PI, 0]}
          scale={[SCALE_X, SCALE_Y, SCALE_Z]}
        >
          <primitive object={frameModel} />
        </group>

        {/* Crisp cream gallery mat backing filling the frame interior */}
        <mesh
          position={[0, 0, 0.018]}
          raycast={isPickedUp ? undefined : NO_RAYCAST}
          receiveShadow
        >
          <planeGeometry args={[BACKING_W, BACKING_H]} />
          <meshStandardMaterial
            color="#f4f1ea"
            roughness={0.96}
            metalness={0}
            envMapIntensity={0.08}
          />
        </mesh>

        {/* High-DPI Coursera Certificate PNG nestled cleanly inside the frame */}
        <mesh
          position={[0, 0, 0.0205]}
          raycast={isPickedUp ? undefined : NO_RAYCAST}
          receiveShadow
        >
          <planeGeometry args={[CERT_W, CERT_H]} />
          <meshStandardMaterial
            ref={certMatRef}
            map={certMaps.map}
            emissive="#ffffff"
            emissiveMap={certMaps.map}
            emissiveIntensity={0}
            roughness={0.94}
            metalness={0}
            envMapIntensity={0.08}
          />
        </mesh>
      </group>
    </group>
  )
}
