import { useEffect, useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { useGLTF } from '@react-three/drei'
import * as THREE from 'three'
import { assetUrl } from '../../utils/assetUrl'

const MODEL_PATHS = {
  deskLamp: assetUrl('models/desk_lamp.glb'),
  fidgetSpinner: assetUrl('models/fidget_spinner__hand_spinner/scene.gltf'),
  plant: assetUrl('models/potted_plant_04_1k/potted_plant_04_1k.gltf'),
  pen: assetUrl('models/the_pen.glb'),
  clock: assetUrl('models/wall_clock_1k/wall_clock_1k.gltf'),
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
 * 1. Desk Lamp Prop (/models/desk_lamp.glb — Left Rear Desk, 20% enlarged)
 * Strict Rule: Zero light during daylight; warm 2700K pool originating strictly from the lamp bulb at dusk/night.
 */
export function DeskLampProp({
  position = [-1.84, 0, -0.44],
  rotation = [0, 0.55, 0],
  lighting,
}) {
  const { scene } = useGLTF(MODEL_PATHS.deskLamp)
  const spotLightRef = useRef(null)
  const pointLightRef = useRef(null)
  const bulbMatRef = useRef(null)
  const shadeInnerMatRef = useRef(null)
  const spotTarget = useMemo(() => new THREE.Object3D(), [])

  const { model, bulbPos, shadeMat, bulbMat } = useMemo(() => {
    const normalized = normalizeGltfScene(scene, {
      targetHeight: 0.744, // 20% larger than previous 0.62
      align: 'desk',
      envMapIntensity: 0.55,
    })

    normalized.updateMatrixWorld(true)

    let foundBulbMat = null
    let foundShadeInnerMat = null
    let foundBulbCenter = new THREE.Vector3(0.161, 0.484, 0)

    normalized.traverse((child) => {
      if (!child.isMesh) return
      const matName = (child.material?.name || '').toLowerCase()
      const meshName = (child.name || '').toLowerCase()

      if (matName.includes('ceramic') || meshName.includes('ceramic')) {
        // Bulb mesh: don't block the spotlight inside the shade, and control emissive cleanly by time of day
        child.castShadow = false
        child.receiveShadow = false
        const box = new THREE.Box3().setFromObject(child)
        box.getCenter(foundBulbCenter)

        const m = child.material
        m.emissive = new THREE.Color('#ffd394')
        m.emissiveIntensity = 0
        m.roughness = 0.25
        foundBulbMat = m
      } else if (matName.includes('material_13') || meshName.includes('material #13')) {
        // Inner reflector surface of the bell lampshade
        const m = child.material
        m.emissive = new THREE.Color('#ffbe73')
        m.emissiveIntensity = 0
        foundShadeInnerMat = m
      }
    })

    return {
      model: normalized,
      bulbPos: [foundBulbCenter.x, foundBulbCenter.y, foundBulbCenter.z],
      bulbMat: foundBulbMat,
      shadeMat: foundShadeInnerMat,
    }
  }, [scene])

  useEffect(() => {
    bulbMatRef.current = bulbMat
    shadeInnerMatRef.current = shadeMat
    return () => {
      bulbMatRef.current = null
      shadeInnerMatRef.current = null
    }
  }, [bulbMat, shadeMat])

  useFrame((_state, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05)
    const targetPoint = lighting.lanternPointIntensity
    const targetSpot = lighting.lanternSpotIntensity
    const targetBulbGlow = lighting.isLampOn ? 2.1 : 0
    const targetShadeGlow = lighting.isLampOn ? 0.35 : 0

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

    if (bulbMatRef.current) {
      const next = THREE.MathUtils.damp(
        bulbMatRef.current.emissiveIntensity,
        targetBulbGlow,
        7,
        delta,
      )
      bulbMatRef.current.emissiveIntensity =
        targetBulbGlow === 0 && next < 0.01 ? 0 : next
    }

    if (shadeInnerMatRef.current) {
      const next = THREE.MathUtils.damp(
        shadeInnerMatRef.current.emissiveIntensity,
        targetShadeGlow,
        7,
        delta,
      )
      shadeInnerMatRef.current.emissiveIntensity =
        targetShadeGlow === 0 && next < 0.01 ? 0 : next
    }
  })

  return (
    <group position={position} rotation={rotation}>
      <primitive object={model} />

      {/* Warm local bounce positioned directly underneath the bulb opening (never on the elbow joint) */}
      <pointLight
        ref={pointLightRef}
        position={[bulbPos[0], bulbPos[1] - 0.055, bulbPos[2]]}
        color="#ffca84"
        intensity={lighting.lanternPointIntensity}
        distance={3.8}
        decay={2}
      />

      {/* Downward directional spotlight originating directly from the bulb inside the lampshade */}
      <primitive
        object={spotTarget}
        position={[bulbPos[0] + 0.06, 0, bulbPos[2] + 0.55]}
      />
      <spotLight
        ref={spotLightRef}
        position={[bulbPos[0], bulbPos[1] - 0.015, bulbPos[2]]}
        target={spotTarget}
        color="#ffc880"
        intensity={lighting.lanternSpotIntensity}
        distance={6.2}
        angle={0.92}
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
 * Centered strictly on its true bearing hub (Object_106) so it spins with zero wobble:
 * top/bottom finger caps stay stationary while the 3-lobed body & outer bearings coast smoothly.
 * Repeated clicks stack velocity up to high RPM!
 */
export function FidgetSpinnerProp({
  position = [-1.28, 0, -0.38],
  rotation = [0, 0.42, 0],
  isHovered = false,
  onHoverChange,
  interactive = true,
}) {
  const { scene } = useGLTF(MODEL_PATHS.fidgetSpinner)
  const rotorRef = useRef(null)
  const hoverGroupRef = useRef(null)
  const spinVelocityRef = useRef(0)

  const { capsModel, rotorModel, hitboxSize, hitboxCenter } = useMemo(() => {
    // Build two synchronized normalized clones: stationary center finger caps vs spinning rotor
    const buildClone = () => {
      const c = scene.clone(true)
      c.updateMatrixWorld(true)
      return c
    }

    const full = buildClone()
    const totalBox = new THREE.Box3().setFromObject(full)
    const totalSize = new THREE.Vector3()
    totalBox.getSize(totalSize)
    const scale = 0.24 / Math.max(totalSize.x, 0.0001)

    // Find true bearing hub center from Object_106 (center ball bearing) so spin has ZERO wobble
    const hubCenter = new THREE.Vector3()
    const hubNode = full.getObjectByName('Object_106') || full.getObjectByName('Object_22')
    if (hubNode) {
      new THREE.Box3().setFromObject(hubNode).getCenter(hubCenter)
    } else {
      totalBox.getCenter(hubCenter)
    }

    const noopRaycast = () => null
    const alignAndStyle = (root, keepCapsOnly) => {
      root.scale.setScalar(scale)
      root.position.set(
        -hubCenter.x * scale,
        -totalBox.min.y * scale,
        -hubCenter.z * scale,
      )

      const capNames = new Set(['Object_6', 'Object_22'])
      const capsSubtree = new Set()
      capNames.forEach((name) => {
        const node = root.getObjectByName(name)
        if (node) {
          node.traverse((child) => capsSubtree.add(child))
        }
      })

      root.traverse((child) => {
        if (!child.isMesh) return
        const isCap = capsSubtree.has(child)
        child.visible = keepCapsOnly ? isCap : !isCap
        child.castShadow = child.visible
        child.receiveShadow = child.visible
        child.raycast = noopRaycast
        if (child.material) {
          const mats = Array.isArray(child.material)
            ? child.material.map((m) => m.clone())
            : [child.material.clone()]
          mats.forEach((m) => {
            if ('envMapIntensity' in m) {
              m.envMapIntensity = 0.65
            }
          })
          child.material = Array.isArray(child.material) ? mats : mats[0]
        }
      })

      root.updateMatrixWorld(true)
      return root
    }

    const caps = alignAndStyle(full, true)
    const rotor = alignAndStyle(buildClone(), false)
    const normalizedH = totalSize.y * scale

    return {
      capsModel: caps,
      rotorModel: rotor,
      hitboxSize: [0.3, Math.max(0.11, normalizedH * 2.2), 0.3],
      hitboxCenter: [0, Math.max(0.055, normalizedH * 0.6), 0],
    }
  }, [scene])

  useFrame((_state, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05)

    if (rotorRef.current && spinVelocityRef.current > 0.02) {
      rotorRef.current.rotation.y += spinVelocityRef.current * delta
      // Low-friction ceramic bearing coasting (~5-6s smooth spin-down)
      spinVelocityRef.current = THREE.MathUtils.damp(
        spinVelocityRef.current,
        0,
        0.55,
        delta,
      )
      if (spinVelocityRef.current < 0.03) {
        spinVelocityRef.current = 0
      }
    }

    if (hoverGroupRef.current) {
      const targetScale = isHovered ? 1.045 : 1.0
      const next = THREE.MathUtils.damp(
        hoverGroupRef.current.scale.x,
        targetScale,
        8,
        delta,
      )
      hoverGroupRef.current.scale.setScalar(next)
    }
  })

  return (
    <group position={position} rotation={rotation}>
      {interactive && (
        <mesh
          position={hitboxCenter}
          onPointerOver={(event) => {
            event.stopPropagation()
            onHoverChange?.('spinner')
          }}
          onPointerOut={(event) => {
            event.stopPropagation()
            onHoverChange?.(null)
          }}
          onClick={(event) => {
            event.stopPropagation()
            spinVelocityRef.current = Math.min(68, spinVelocityRef.current + 28)
          }}
        >
          <boxGeometry args={hitboxSize} />
          <meshBasicMaterial transparent opacity={0} depthWrite={false} />
        </mesh>
      )}
      <group ref={hoverGroupRef}>
        <primitive object={capsModel} />
        <group ref={rotorRef}>
          <primitive object={rotorModel} />
        </group>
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
  const { camera, size } = useThree()
  const liftGroupRef = useRef(null)
  const anchorVec = useMemo(() => new THREE.Vector3(), [])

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
            anchorVec.set(position[0], position[1] + 0.06, position[2]).project(camera)
            const screenX = (anchorVec.x * 0.5 + 0.5) * size.width
            const screenY = (-anchorVec.y * 0.5 + 0.5) * size.height
            onSelect?.('contact', { anchor: { x: screenX, y: screenY } })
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
 * 5. Interactive Wall Clock (Mounted flush on white plank wall to the right of the window)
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
