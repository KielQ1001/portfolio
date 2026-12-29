import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { assetUrl } from '../../utils/assetUrl'
import { preloadMeshoptGLTF, useMeshoptGLTF } from './gltfLoader'
import { createCertificateMaps, useProceduralMaps } from './materials'

const FRAME_MODEL_PATH = assetUrl('assets/scene/picture-frame.glb')
preloadMeshoptGLTF(FRAME_MODEL_PATH)

const NO_RAYCAST = () => null
const EPS = 0.0005

// Exact Coursera PNG aspect ratio: 1024 / 791 = 1.2945638...
// picture_frame.glb outer = 2.0 x 1.333333 x 0.18, inner opening = 1.6666 x 1.0
const CERT_ASPECT = 1024 / 791
const FRAME_OUTER_W = 0.495
const SCALE_X = FRAME_OUTER_W / 2.0 // inner opening W = 0.4125 m
const INNER_OPENING_W = 1.6666 * SCALE_X
const INNER_OPENING_H = INNER_OPENING_W / CERT_ASPECT // 0.31864 m
const SCALE_Y = INNER_OPENING_H / 1.0
const SCALE_Z = SCALE_Y
const FRAME_OUTER_H = 1.333333 * SCALE_Y // 0.4249 m
const FRAME_DEPTH = 0.18 * SCALE_Z // 0.0574 m

// Tuck the certificate art ~3-4 mm behind all 4 inner molding edges, backed by a full
// solid opaque matboard + dark back panel so zero background can ever show through
const CERT_W = INNER_OPENING_W + 0.008 // 0.4205 m
const CERT_H = CERT_W / CERT_ASPECT // 0.3248 m (exact 1.29456:1, +3.1 mm tuck top & bottom)
const BACKING_W = 0.46
const BACKING_H = 0.385

const PICKUP_BASE_ROT_X = -0.2023
const FULL_VIEW_POS = [0, 1.359, 2.336]
const ZOOMED_BASE_POS = [0, 1.411, 2.591]

const WALL_TINT_MORNING = new THREE.Color('#fff4e6')
const WALL_TINT_DAY = new THREE.Color('#f7f9fc')
const WALL_TINT_GOLDEN = new THREE.Color('#ffe2be')
const WALL_TINT_NIGHT_TOP = new THREE.Color('#9fb2d4')
const WALL_TINT_NIGHT_LOW = new THREE.Color('#ffcf96') // Subtle warm glow from desk lamp right below

/**
 * Single dynamic instance of each framed Coursera certificate (not baked into props.glb).
 * At rest, this exact molded wood frame hangs on the left wall; clicking lifts it cleanly
 * off the wall to the camera (leaving zero duplicate on the wall and zero dark baked box)
 * and returns it smoothly on Put back.
 */
export default function CertificateFrameProp({
  cert,
  lighting,
  isHovered = false,
  isPickedUp = false,
  isZoomed = false,
  scrollOffset = 0,
  isNightPhase = false,
  isWebGLFrozen = false,
  onHoverChange,
  onSelect,
  onPutBack,
  onToggleZoom,
  interactive = true,
}) {
  const { scene } = useMeshoptGLTF(FRAME_MODEL_PATH)
  const frameGroupRef = useRef(null)
  const certMatRef = useRef(null)
  const scrimMatRef = useRef(null)
  const scrimMeshRef = useRef(null)
  const targetTintColor = useMemo(() => new THREE.Color('#ffffff'), [])

  const certMaps = useProceduralMaps(`cert-${cert.id}`, () =>
    createCertificateMaps(cert.imageUrl),
  )

  const frameModel = useMemo(() => {
    const clone = scene.clone(true)
    clone.traverse((child) => {
      if (!child.isMesh) return
      child.castShadow = false
      child.receiveShadow = false
      child.raycast = NO_RAYCAST
      if (child.material) {
        const mats = Array.isArray(child.material)
          ? child.material.map((m) => m.clone())
          : [child.material.clone()]
        mats.forEach((m) => {
          if ('envMapIntensity' in m) {
            m.envMapIntensity = 0.55
          }
        })
        child.material = Array.isArray(child.material) ? mats : mats[0]
      }
    })
    return clone
  }, [scene])

  const restPos = cert.position
  const isLowerCert = cert.id === 'cert-google'

  useFrame((state, rawDelta) => {
    if (isWebGLFrozen) return
    const delta = Math.min(rawDelta, 0.05)
    let moving = false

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
        : restPos[2] + (isHovered ? 0.022 : 0)

      const tiltAmp = isZoomed ? 0.016 : 0.035
      const targetRotX = isPickedUp
        ? PICKUP_BASE_ROT_X - state.pointer.y * tiltAmp
        : 0
      const targetRotY = isPickedUp ? state.pointer.x * tiltAmp : 0
      const targetRotZ = isPickedUp ? -state.pointer.x * (tiltAmp * 0.35) : 0
      const targetScale = !isPickedUp && isHovered ? 1.028 : 1.0

      const speed = isPickedUp ? 6.4 : 7.2
      const posDiff =
        Math.abs(frameGroupRef.current.position.x - targetX) +
        Math.abs(frameGroupRef.current.position.y - targetY) +
        Math.abs(frameGroupRef.current.position.z - targetZ)
      const rotDiff =
        Math.abs(frameGroupRef.current.rotation.x - targetRotX) +
        Math.abs(frameGroupRef.current.rotation.y - targetRotY) +
        Math.abs(frameGroupRef.current.rotation.z - targetRotZ)
      const scaleDiff = Math.abs(frameGroupRef.current.scale.x - targetScale)

      if (posDiff > EPS || rotDiff > EPS || scaleDiff > EPS) {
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
        moving = true
      } else if (posDiff > 0 || rotDiff > 0 || scaleDiff > 0) {
        frameGroupRef.current.position.set(targetX, targetY, targetZ)
        frameGroupRef.current.rotation.set(targetRotX, targetRotY, targetRotZ)
        frameGroupRef.current.scale.setScalar(targetScale)
      }
    }

    if (certMatRef.current) {
      const w = lighting?.shaderWeights || { morning: 0, day: 1, golden: 0, night: 0 }
      const nightTint = isLowerCert ? WALL_TINT_NIGHT_LOW : WALL_TINT_NIGHT_TOP
      if (isPickedUp) {
        targetTintColor.set('#ffffff')
      } else {
        targetTintColor.setRGB(
          WALL_TINT_MORNING.r * w.morning +
            WALL_TINT_DAY.r * w.day +
            WALL_TINT_GOLDEN.r * w.golden +
            nightTint.r * w.night,
          WALL_TINT_MORNING.g * w.morning +
            WALL_TINT_DAY.g * w.day +
            WALL_TINT_GOLDEN.g * w.golden +
            nightTint.g * w.night,
          WALL_TINT_MORNING.b * w.morning +
            WALL_TINT_DAY.b * w.day +
            WALL_TINT_GOLDEN.b * w.golden +
            nightTint.b * w.night,
        )
      }

      const cDiff =
        Math.abs(certMatRef.current.color.r - targetTintColor.r) +
        Math.abs(certMatRef.current.color.g - targetTintColor.g) +
        Math.abs(certMatRef.current.color.b - targetTintColor.b)
      if (cDiff > 0.004) {
        certMatRef.current.color.lerp(targetTintColor, 1 - Math.exp(-5.2 * delta))
        moving = true
      } else if (cDiff > 0) {
        certMatRef.current.color.copy(targetTintColor)
      }

      const restNightEmissive = isLowerCert ? 0.14 : 0.04
      const targetEmissive = isPickedUp
        ? isNightPhase
          ? 0.72
          : 0.45
        : isNightPhase
          ? restNightEmissive
          : 0.04
      const diff = Math.abs(certMatRef.current.emissiveIntensity - targetEmissive)
      if (diff > 0.002) {
        const next = THREE.MathUtils.damp(
          certMatRef.current.emissiveIntensity,
          targetEmissive,
          6.5,
          delta,
        )
        certMatRef.current.emissiveIntensity = next < 0.005 ? 0 : next
        moving = true
      } else if (diff > 0) {
        certMatRef.current.emissiveIntensity = targetEmissive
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

    if (moving) {
      state.invalidate()
    }
  })

  return (
    <group>
      {/* Static 12-triangle wall hitbox (zero GLB raycasting) */}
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
        raycast={isPickedUp ? undefined : NO_RAYCAST}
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

      {/* Single dynamic molded wood-textured frame (hangs on wall at rest, lifts cleanly on click) */}
      <group ref={frameGroupRef} position={restPos}>
        <group
          position={[0, 0, FRAME_DEPTH * 0.5]}
          rotation={[0, Math.PI, 0]}
          scale={[SCALE_X, SCALE_Y, SCALE_Z]}
        >
          <primitive object={frameModel} />
        </group>

        {/* Solid opaque back panel closing the rear of the frame completely */}
        <mesh position={[0, 0, 0.011]} raycast={NO_RAYCAST}>
          <boxGeometry args={[BACKING_W, BACKING_H, 0.006]} />
          <meshStandardMaterial
            color="#2b241f"
            roughness={0.9}
            metalness={0}
            envMapIntensity={0.08}
          />
        </mesh>

        {/* Crisp warm-white matboard backing directly behind the certificate */}
        <mesh position={[0, 0, 0.0165]} raycast={NO_RAYCAST}>
          <planeGeometry args={[BACKING_W, BACKING_H]} />
          <meshStandardMaterial
            color="#f4f2ee"
            roughness={0.96}
            metalness={0}
            envMapIntensity={0.08}
          />
        </mesh>

        {/* 2-triangle certificate artwork plane tucked ~3-4 mm behind inner molding */}
        <mesh
          position={[0, 0, 0.0205]}
          raycast={isPickedUp ? undefined : NO_RAYCAST}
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
          <planeGeometry args={[CERT_W, CERT_H]} />
          <meshStandardMaterial
            ref={certMatRef}
            map={certMaps.map}
            emissive="#ffffff"
            emissiveMap={certMaps.map}
            emissiveIntensity={0.04}
            roughness={0.94}
            metalness={0}
            envMapIntensity={0.08}
          />
        </mesh>
      </group>
    </group>
  )
}
