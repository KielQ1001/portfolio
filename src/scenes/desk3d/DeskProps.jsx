import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { useGLTF } from '@react-three/drei'
import * as THREE from 'three'

const MODEL_PATHS = {
  deskLamp: '/models/desk_lamp.glb',
  fidgetSpinner: '/models/fidget_spinner__hand_spinner/scene.gltf',
  plant: '/models/potted_plant_04_1k/potted_plant_04_1k.gltf',
  pen: '/models/the_pen.glb',
  frame: '/models/fancy_picture_frame_01_1k/fancy_picture_frame_01_1k.gltf',
  clock: '/models/wall_clock_1k/wall_clock_1k.gltf',
}

Object.values(MODEL_PATHS).forEach((path) => useGLTF.preload(path))

/**
 * Clones a loaded GLTF/GLB scene, computes its exact THREE.Box3, scales proportionally,
 * aligns it flush to the tabletop (min.y === 0) or wall (min.z === 0), and enables shadows.
 */
function normalizeGltfScene(
  sourceScene,
  {
    targetHeight = null,
    targetWidth = null,
    align = 'desk', // 'desk' (min.y = 0, center x/z) | 'wall' (min.z = 0, center x/y)
    envMapIntensity = 0.55,
  } = {},
) {
  const clone = sourceScene.clone(true)
  clone.updateMatrixWorld(true)

  const initialBox = new THREE.Box3().setFromObject(clone)
  const size = new THREE.Vector3()
  initialBox.getSize(size)

  let scale = 1
  if (targetHeight && size.y > 0.0001) {
    scale = targetHeight / size.y
  } else if (targetWidth && size.x > 0.0001) {
    scale = targetWidth / size.x
  }

  clone.scale.setScalar(scale)
  clone.updateMatrixWorld(true)

  const scaledBox = new THREE.Box3().setFromObject(clone)
  const center = new THREE.Vector3()
  scaledBox.getCenter(center)

  if (align === 'wall') {
    clone.position.x -= center.x
    clone.position.y -= center.y
    clone.position.z -= scaledBox.min.z
  } else {
    clone.position.x -= center.x
    clone.position.z -= center.z
    clone.position.y -= scaledBox.min.y
  }

  clone.traverse((child) => {
    if (!child.isMesh) return
    child.castShadow = true
    child.receiveShadow = true
    if (child.material) {
      const mats = Array.isArray(child.material)
        ? child.material.map((m) => m.clone())
        : [child.material.clone()]
      mats.forEach((m) => {
        if ('envMapIntensity' in m) {
          m.envMapIntensity = envMapIntensity
        }
      })
      child.material = Array.isArray(child.material) ? mats : mats[0]
    }
  })

  return clone
}

/**
 * 1. Desk Lamp Prop (/models/desk_lamp.glb — Left Rear Desk)
 * Strict Rule: Zero light during daylight; warm 2700K soft-penumbra pool at dusk/night.
 */
export function DeskLampProp({
  position = [-1.84, 0, -0.44],
  rotation = [0, 0.55, 0],
  lighting,
}) {
  const { scene } = useGLTF(MODEL_PATHS.deskLamp)
  const spotLightRef = useRef(null)
  const pointLightRef = useRef(null)
  const spotTarget = useMemo(() => new THREE.Object3D(), [])

  const model = useMemo(
    () =>
      normalizeGltfScene(scene, {
        targetHeight: 0.62,
        align: 'desk',
        envMapIntensity: 0.55,
      }),
    [scene],
  )

  useFrame((_state, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05)
    const targetPoint = lighting.lanternPointIntensity
    const targetSpot = lighting.lanternSpotIntensity

    if (pointLightRef.current) {
      const next = THREE.MathUtils.damp(
        pointLightRef.current.intensity,
        targetPoint,
        7,
        delta,
      )
      pointLightRef.current.intensity = targetPoint === 0 && next < 0.01 ? 0 : next
    }

    if (spotLightRef.current) {
      const next = THREE.MathUtils.damp(
        spotLightRef.current.intensity,
        targetSpot,
        7,
        delta,
      )
      spotLightRef.current.intensity = targetSpot === 0 && next < 0.01 ? 0 : next
    }
  })

  return (
    <group>
      <group position={position} rotation={rotation}>
        <primitive object={model} />
      </group>

      {/* Soft-penumbra 2700K localized desk lamp lighting (strictly 0 during day, decay = 2) */}
      <pointLight
        ref={pointLightRef}
        position={[position[0] + 0.16, 0.48, position[2] + 0.14]}
        color="#ffca84"
        intensity={lighting.lanternPointIntensity}
        distance={4.6}
        decay={2}
      />

      <primitive object={spotTarget} position={[-0.78, 0, 0.16]} />
      <spotLight
        ref={spotLightRef}
        position={[position[0] + 0.18, 0.58, position[2] + 0.16]}
        target={spotTarget}
        color="#ffc880"
        intensity={lighting.lanternSpotIntensity}
        distance={5.6}
        angle={0.95}
        penumbra={0.85}
        decay={2}
        castShadow={lighting.isLampOn}
        shadow-mapSize={[1024, 1024]}
        shadow-bias={-0.0005}
        shadow-normalBias={0.02}
      />
    </group>
  )
}

/**
 * 2. Fidget Spinner (/models/fidget_spinner__hand_spinner/scene.gltf — Left Desk beside Resume)
 * Click to give it a satisfying damped spin!
 */
export function FidgetSpinnerProp({
  position = [-1.28, 0, -0.38],
  rotation = [0, 0.42, 0],
  interactive = true,
}) {
  const { scene } = useGLTF(MODEL_PATHS.fidgetSpinner)
  const spinRef = useRef(null)
  const spinVelocityRef = useRef(0)

  const { model, hitboxSize, hitboxCenter } = useMemo(() => {
    const normalized = normalizeGltfScene(scene, {
      targetWidth: 0.24,
      align: 'desk',
      envMapIntensity: 0.65,
    })

    const noopRaycast = () => null
    normalized.traverse((child) => {
      if (child.isMesh) {
        child.raycast = noopRaycast
      }
    })

    normalized.updateMatrixWorld(true)
    const box = new THREE.Box3().setFromObject(normalized)
    const size = new THREE.Vector3()
    const center = new THREE.Vector3()
    box.getSize(size)
    box.getCenter(center)

    return {
      model: normalized,
      hitboxSize: [
        Math.max(0.18, size.x * 1.15),
        Math.max(0.08, size.y * 1.4),
        Math.max(0.18, size.z * 1.15),
      ],
      hitboxCenter: [center.x, center.y, center.z],
    }
  }, [scene])

  useFrame((_state, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05)
    if (spinRef.current && spinVelocityRef.current > 0.01) {
      spinRef.current.rotation.y += spinVelocityRef.current * delta
      spinVelocityRef.current = THREE.MathUtils.damp(
        spinVelocityRef.current,
        0,
        1.4,
        delta,
      )
    }
  })

  return (
    <group position={position} rotation={rotation}>
      {interactive && (
        <mesh
          position={hitboxCenter}
          onClick={(event) => {
            event.stopPropagation()
            spinVelocityRef.current = Math.min(28, spinVelocityRef.current + 14)
          }}
        >
          <boxGeometry args={hitboxSize} />
          <meshBasicMaterial transparent opacity={0} depthWrite={false} />
        </mesh>
      )}
      <group ref={spinRef}>
        <primitive object={model} />
      </group>
    </group>
  )
}

/**
 * 3. Potted Plant (Right Side of Laptop alongside Porcelain Mug)
 */
export function PottedPlantProp({
  position = [1.92, 0, -0.34],
  rotation = [0, -0.45, 0],
}) {
  const { scene } = useGLTF(MODEL_PATHS.plant)
  const model = useMemo(
    () =>
      normalizeGltfScene(scene, {
        targetHeight: 0.46,
        align: 'desk',
        envMapIntensity: 0.35,
      }),
    [scene],
  )

  return (
    <group position={position} rotation={rotation}>
      <primitive object={model} />
    </group>
  )
}

/**
 * 4. Interactive Executive Pen (/models/the_pen.glb — Right Front Desk, opens Contact Card)
 * Uses a single static, generously padded Box3 hitbox with raycasting disabled on all child meshes
 * so hovering anywhere over the pen maintains a rock-solid EMAIL ME state with zero flicker.
 */
export function PenProp({
  position = [1.5, 0, 0.28],
  rotation = [0, -0.44, 0],
  isHovered = false,
  onHoverChange,
  onSelect,
  interactive = true,
}) {
  const { scene } = useGLTF(MODEL_PATHS.pen)
  const liftGroupRef = useRef(null)

  const { model, hitboxSize, hitboxCenter } = useMemo(() => {
    const normalized = normalizeGltfScene(scene, {
      targetWidth: 0.38,
      align: 'desk',
      envMapIntensity: 0.72,
    })

    const noopRaycast = () => null
    normalized.traverse((child) => {
      if (child.isMesh) {
        child.raycast = noopRaycast
      }
    })

    normalized.updateMatrixWorld(true)
    const box = new THREE.Box3().setFromObject(normalized)
    const size = new THREE.Vector3()
    const center = new THREE.Vector3()
    box.getSize(size)
    box.getCenter(center)

    // Generous padded hover envelope around the slim pen so hover never flickers
    return {
      model: normalized,
      hitboxSize: [
        Math.max(0.42, size.x * 1.2),
        Math.max(0.11, size.y * 2.5),
        Math.max(0.14, size.z * 2.5),
      ],
      hitboxCenter: [center.x, Math.max(0.05, center.y), center.z],
    }
  }, [scene])

  useFrame((_state, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05)
    if (!liftGroupRef.current) return
    const targetY = isHovered ? 0.022 : 0
    const targetScale = isHovered ? 1.04 : 1.0
    liftGroupRef.current.position.y = THREE.MathUtils.damp(
      liftGroupRef.current.position.y,
      targetY,
      7.5,
      delta,
    )
    const s = THREE.MathUtils.damp(liftGroupRef.current.scale.x, targetScale, 7.5, delta)
    liftGroupRef.current.scale.setScalar(s)
  })

  return (
    <group position={position} rotation={rotation}>
      {interactive && (
        <mesh
          position={hitboxCenter}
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
            onSelect?.('contact')
          }}
        >
          <boxGeometry args={hitboxSize} />
          <meshBasicMaterial transparent opacity={0} depthWrite={false} />
        </mesh>
      )}

      <group ref={liftGroupRef}>
        <primitive object={model} />
      </group>
    </group>
  )
}

/**
 * 5. Fancy Picture Frame (Mounted flush on white plank wall to the left of the window)
 */
export function PictureFrameProp({ position = [-2.02, 1.44, -1.02] }) {
  const { scene } = useGLTF(MODEL_PATHS.frame)
  const model = useMemo(
    () =>
      normalizeGltfScene(scene, {
        targetHeight: 0.78,
        align: 'wall',
        envMapIntensity: 0.45,
      }),
    [scene],
  )

  return (
    <group position={position}>
      <primitive object={model} />
    </group>
  )
}

/**
 * 6. Interactive Wall Clock (Mounted flush on white plank wall to the right of the window)
 * Clicking cycles time-of-day lighting modes; hands smoothly reflect active Sydney / preview hour.
 */
export function WallClockProp({
  position = [1.94, 1.48, -1.02],
  effectiveHour = 12,
  isHovered = false,
  onHoverChange,
  onCycleLighting,
  interactive = true,
}) {
  const { scene } = useGLTF(MODEL_PATHS.clock)
  const groupRef = useRef(null)
  const handsRef = useRef({ hour: null, minute: null, second: null })

  const model = useMemo(
    () =>
      normalizeGltfScene(scene, {
        targetHeight: 0.5,
        align: 'wall',
        envMapIntensity: 0.55,
      }),
    [scene],
  )

  useEffect(() => {
    let hour = null
    let minute = null
    let second = null
    model.traverse((child) => {
      const n = (child.name || '').toLowerCase()
      if (n.includes('hours_hand')) hour = child
      else if (n.includes('minute_hand')) minute = child
      else if (n.includes('second_hand')) second = child
    })
    handsRef.current = { hour, minute, second }
  }, [model])

  useFrame((state, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05)
    if (groupRef.current) {
      const targetScale = isHovered ? 1.04 : 1.0
      const next = THREE.MathUtils.damp(groupRef.current.scale.x, targetScale, 8, delta)
      groupRef.current.scale.setScalar(next)
    }

    const hours12 = effectiveHour % 12
    const minutes = (effectiveHour - Math.floor(effectiveHour)) * 60
    const seconds = state.clock.elapsedTime % 60
    const { hour, minute, second } = handsRef.current

    if (hour) {
      const targetAngle = -(hours12 / 12) * Math.PI * 2
      hour.rotation.z = THREE.MathUtils.damp(hour.rotation.z, targetAngle, 6, delta)
    }
    if (minute) {
      const targetAngle = -(minutes / 60) * Math.PI * 2
      minute.rotation.z = THREE.MathUtils.damp(
        minute.rotation.z,
        targetAngle,
        6,
        delta,
      )
    }
    if (second) {
      second.rotation.z = -(seconds / 60) * Math.PI * 2
    }
  })

  return (
    <group
      ref={groupRef}
      position={position}
      onPointerOver={(event) => {
        if (!interactive) return
        event.stopPropagation()
        onHoverChange?.('clock')
      }}
      onPointerOut={(event) => {
        if (!interactive) return
        event.stopPropagation()
        onHoverChange?.(null)
      }}
      onClick={(event) => {
        if (!interactive) return
        event.stopPropagation()
        onCycleLighting?.()
      }}
    >
      <primitive object={model} />
    </group>
  )
}
