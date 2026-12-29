import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { assetUrl } from '../../utils/assetUrl'
import { preloadMeshoptGLTF, useMeshoptGLTF } from './gltfLoader'

const LAPTOP_MODEL_PATH = assetUrl('models/laptop.glb')
preloadMeshoptGLTF(LAPTOP_MODEL_PATH)

const TARGET_WIDTH = 1.28
const NO_RAYCAST = () => null
const EPS = 0.0005

const NATIVE_SCREEN_X_MIN = -14.7
const NATIVE_SCREEN_X_MAX = 14.7
const NATIVE_SCREEN_Y_MIN = 2.1855
const NATIVE_SCREEN_Y_MAX = 19.1855
const NATIVE_SCREEN_Z_RECESS = -10.6808
const NATIVE_SCREEN_Z_BEZEL = -10.63

// Lid hinge angles around laptop.glb's exact rear hinge axis:
// +PI/2 = closed flat flush over base; 0 = vertical (90°); -14° = 104° open
const LID_CLOSED_ROT = Math.PI / 2
const LID_HOVER_ROT = Math.PI / 2 - THREE.MathUtils.degToRad(32)
const LID_OPEN_ROT = Math.PI / 2 - THREE.MathUtils.degToRad(104)

// Speed constants for lid open/close damping (higher = faster, lower = slower/smoother)
const LID_OPEN_CLOSE_SPEED = 4.6

// Must match CameraRig's `laptop` target position so settlement detection is exact
const LAPTOP_CAM_TARGET_POS = new THREE.Vector3(0, 0.7667, 0.9038)

export default function LaptopProp({
  position = [0, 0.01, 0.14],
  rotation = [0, 0, 0],
  isHovered = false,
  isOpen = false,
  laptopPhase = 'closed',
  isWebGLFrozen = false,
  onLaptopSettled,
  onUpdateScreenRect,
  onHoverChange,
  onSelect,
  interactive = true,
}) {
  const { scene } = useMeshoptGLTF(LAPTOP_MODEL_PATH)
  const lidRef = useRef(null)
  const screenMeshRef = useRef(null)
  const frameMatRef = useRef(null)
  const settledFiredRef = useRef(false)
  const lastSizeRef = useRef({ w: 0, h: 0 })

  const prepared = useMemo(() => {
    const clone = scene.clone(true)
    clone.updateMatrixWorld(true)

    let frameMesh = null
    let screenMesh = null
    let screenNode = null

    clone.traverse((node) => {
      const name = (node.name || '').toLowerCase()
      if (name === 'screen') {
        screenNode = node
      }
      if (!node.isMesh) return
      if (name.includes('computerframe') || name.includes('frame')) {
        frameMesh = node
      } else if (name.includes('computerscreen') || name.includes('screen')) {
        screenMesh = node
      }
    })

    if (!frameMesh || !screenMesh) {
      return null
    }

    const baseGeo = frameMesh.geometry.clone()
    baseGeo.applyMatrix4(frameMesh.matrixWorld)
    baseGeo.computeBoundingBox()

    const lidGeo = screenMesh.geometry.clone()
    lidGeo.applyMatrix4(screenMesh.matrixWorld)
    lidGeo.computeBoundingBox()

    const baseBox = baseGeo.boundingBox
    const baseSize = new THREE.Vector3()
    const baseCenter = new THREE.Vector3()
    baseBox.getSize(baseSize)
    baseBox.getCenter(baseCenter)

    const scale = TARGET_WIDTH / Math.max(baseSize.x, 0.0001)

    const baseNormMatrix = new THREE.Matrix4()
      .makeScale(scale, scale, scale)
      .multiply(
        new THREE.Matrix4().makeTranslation(
          -baseCenter.x,
          -baseBox.min.y,
          -baseCenter.z,
        ),
      )
    baseGeo.applyMatrix4(baseNormMatrix)
    baseGeo.computeBoundingBox()
    baseGeo.computeBoundingSphere()

    const nativePivot = new THREE.Vector3(0, 0.65, -10.3)
    if (screenNode) {
      screenNode.getWorldPosition(nativePivot)
    }

    const pivotLocal = [
      (nativePivot.x - baseCenter.x) * scale,
      (nativePivot.y - baseBox.min.y) * scale,
      (nativePivot.z - baseCenter.z) * scale,
    ]

    const lidPivotMatrix = new THREE.Matrix4()
      .makeScale(scale, scale, scale)
      .multiply(
        new THREE.Matrix4().makeTranslation(
          -nativePivot.x,
          -nativePivot.y,
          -nativePivot.z,
        ),
      )
    lidGeo.applyMatrix4(lidPivotMatrix)
    lidGeo.computeBoundingBox()
    lidGeo.computeBoundingSphere()

    const screenW = (NATIVE_SCREEN_X_MAX - NATIVE_SCREEN_X_MIN) * scale
    const screenH = (NATIVE_SCREEN_Y_MAX - NATIVE_SCREEN_Y_MIN) * scale
    const screenCenterX =
      ((NATIVE_SCREEN_X_MIN + NATIVE_SCREEN_X_MAX) * 0.5 - nativePivot.x) * scale
    const screenCenterY =
      ((NATIVE_SCREEN_Y_MIN + NATIVE_SCREEN_Y_MAX) * 0.5 - nativePivot.y) * scale
    const screenGlassZ =
      ((NATIVE_SCREEN_Z_RECESS + NATIVE_SCREEN_Z_BEZEL) * 0.5 - nativePivot.z) *
      scale

    const baseMaterial = Array.isArray(frameMesh.material)
      ? frameMesh.material[0].clone()
      : frameMesh.material.clone()
    baseMaterial.metalness = 0.52
    baseMaterial.roughness = 0.38
    baseMaterial.envMapIntensity = 0.72
    baseMaterial.emissiveIntensity = 0

    const lidMaterial = Array.isArray(screenMesh.material)
      ? screenMesh.material[0].clone()
      : screenMesh.material.clone()
    lidMaterial.metalness = 0.52
    lidMaterial.roughness = 0.38
    lidMaterial.roughnessMap = null
    lidMaterial.metalnessMap = null
    lidMaterial.emissiveMap = null
    lidMaterial.emissive = new THREE.Color('#000000')
    lidMaterial.emissiveIntensity = 0
    lidMaterial.envMapIntensity = 0.72
    lidMaterial.needsUpdate = true

    const normalizedBaseSize = new THREE.Vector3()
    baseGeo.boundingBox.getSize(normalizedBaseSize)

    return {
      baseGeo,
      lidGeo,
      baseMaterial,
      lidMaterial,
      pivotLocal,
      screenW,
      screenH,
      screenPos: [screenCenterX, screenCenterY, screenGlassZ],
      hitboxSize: [
        normalizedBaseSize.x + 0.1,
        0.44,
        normalizedBaseSize.z + 0.1,
      ],
      corners: [
        new THREE.Vector3(-screenW / 2, screenH / 2, 0),
        new THREE.Vector3(screenW / 2, screenH / 2, 0),
        new THREE.Vector3(screenW / 2, -screenH / 2, 0),
        new THREE.Vector3(-screenW / 2, -screenH / 2, 0),
      ],
    }
  }, [scene])

  useEffect(() => {
    frameMatRef.current = prepared?.baseMaterial ?? null
    return () => {
      frameMatRef.current = null
    }
  }, [prepared])

  const projected = useMemo(() => new THREE.Vector3(), [])

  useFrame((state, rawDelta) => {
    if (!prepared) return

    const sizeChanged =
      lastSizeRef.current.w !== state.size.width ||
      lastSizeRef.current.h !== state.size.height

    // Once Windows 11 is active (boot finished), skip all WebGL work unless the viewport resized
    if (isWebGLFrozen && !sizeChanged) {
      return
    }
    lastSizeRef.current = { w: state.size.width, h: state.size.height }

    const delta = Math.min(rawDelta, 0.05)

    if (!isOpen) {
      settledFiredRef.current = false
    }

    const targetLidRot = isOpen
      ? LID_OPEN_ROT
      : isHovered
        ? LID_HOVER_ROT
        : LID_CLOSED_ROT

    let moving = false

    if (lidRef.current) {
      const diff = Math.abs(lidRef.current.rotation.x - targetLidRot)
      if (diff > EPS) {
        lidRef.current.rotation.x = THREE.MathUtils.damp(
          lidRef.current.rotation.x,
          targetLidRot,
          LID_OPEN_CLOSE_SPEED,
          delta,
        )
        state.gl.shadowMap.needsUpdate = true
        moving = true
      } else if (diff > 0) {
        lidRef.current.rotation.x = targetLidRot
        state.gl.shadowMap.needsUpdate = true
      }
    }

    if (frameMatRef.current) {
      const targetBacklight =
        laptopPhase === 'booting' || laptopPhase === 'ready' ? 0.45 : 0
      const diff = Math.abs(frameMatRef.current.emissiveIntensity - targetBacklight)
      if (diff > 0.002) {
        frameMatRef.current.emissiveIntensity = THREE.MathUtils.damp(
          frameMatRef.current.emissiveIntensity,
          targetBacklight,
          6,
          delta,
        )
        moving = true
      } else if (diff > 0) {
        frameMatRef.current.emissiveIntensity = targetBacklight
      }
    }

    if (onUpdateScreenRect && screenMeshRef.current && lidRef.current) {
      if (!isOpen) {
        onUpdateScreenRect(null)
        if (moving) state.invalidate()
        return
      }

      screenMeshRef.current.updateWorldMatrix(true, false)
      const { width: viewW, height: viewH } = state.size

      let minX = Infinity
      let maxX = -Infinity
      let minY = Infinity
      let maxY = -Infinity

      for (let i = 0; i < prepared.corners.length; i += 1) {
        projected
          .copy(prepared.corners[i])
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

      const lidDiff = Math.abs(lidRef.current.rotation.x - LID_OPEN_ROT)
      const camDiff = state.camera.position.distanceTo(LAPTOP_CAM_TARGET_POS)
      const settled = lidDiff < 0.04 && camDiff < 0.06 && rectW > 280 && rectH > 180

      if (settled && laptopPhase === 'opening' && !settledFiredRef.current) {
        settledFiredRef.current = true
        onLaptopSettled?.()
      }

      if (laptopPhase === 'opening' && !settled) {
        moving = true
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

    if (moving && !isWebGLFrozen) {
      state.invalidate()
    }
  })

  if (!prepared) return null

  return (
    <group position={position} rotation={rotation}>
      {/* Single static 12-triangle invisible hitbox owning all pointer events */}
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
          <boxGeometry args={prepared.hitboxSize} />
          <meshBasicMaterial transparent opacity={0} depthWrite={false} />
        </mesh>
      )}

      {/* Grounded laptop.glb base + keyboard chassis (zero raycasting) */}
      <mesh
        geometry={prepared.baseGeo}
        material={prepared.baseMaterial}
        raycast={NO_RAYCAST}
        castShadow
        receiveShadow
      />

      {/* Hinged Display Lid */}
      <group
        ref={lidRef}
        position={prepared.pivotLocal}
        rotation={[LID_CLOSED_ROT, 0, 0]}
      >
        <mesh
          geometry={prepared.lidGeo}
          material={prepared.lidMaterial}
          raycast={NO_RAYCAST}
          castShadow
          receiveShadow
        />

        {/* Powered-Off Obsidian Black Reflective Glass Screen */}
        <mesh
          ref={screenMeshRef}
          position={prepared.screenPos}
          raycast={NO_RAYCAST}
        >
          <planeGeometry args={[prepared.screenW + 0.002, prepared.screenH + 0.002]} />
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
