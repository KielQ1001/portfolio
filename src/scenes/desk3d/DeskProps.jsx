import { useEffect, useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { assetUrl } from '../../utils/assetUrl'
import { preloadMeshoptGLTF, useMeshoptGLTF } from './gltfLoader'

const NO_RAYCAST = () => null
const EPS = 0.0005

const MODEL_PATHS = {
  deskLamp: assetUrl('models/desk_lamp.glb'),
  fidgetSpinner: assetUrl('models/fidget_spinner__hand_spinner/scene.glb'),
  plant: assetUrl('models/potted_plant_04_1k/potted_plant_04_1k.glb'),
  pen: assetUrl('models/the_pen.glb'),
  clock: assetUrl('models/wall_clock_1k/wall_clock_1k.glb'),
}

Object.values(MODEL_PATHS).forEach((path) => preloadMeshoptGLTF(path))

/**
 * Clones a loaded Meshopt GLB scene, computes its exact THREE.Box3, scales proportionally,
 * aligns it flush to the tabletop (min.y === 0) or wall (min.z === 0), enables shadows,
 * and disables raycasting on EVERY high-poly child mesh to eliminate pointer INP lag.
 */
function normalizeGltfScene(
  sourceScene,
  {
    targetHeight = null,
    targetWidth = null,
    align = 'desk',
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
    child.raycast = NO_RAYCAST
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
  isWebGLFrozen = false,
}) {
  const { scene } = useMeshoptGLTF(MODEL_PATHS.deskLamp)
  const spotLightRef = useRef(null)
  const pointLightRef = useRef(null)
  const bulbMatRef = useRef(null)
  const shadeInnerMatRef = useRef(null)
  const spotTarget = useMemo(() => new THREE.Object3D(), [])

  const { model, bulbPos, shadeMat, bulbMat } = useMemo(() => {
    const normalized = normalizeGltfScene(scene, {
      targetHeight: 0.744,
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

  useFrame((state, rawDelta) => {
    if (isWebGLFrozen) return
    const delta = Math.min(rawDelta, 0.05)
    const targetPoint = lighting.lanternPointIntensity
    const targetSpot = lighting.lanternSpotIntensity
    const targetBulbGlow = lighting.isLampOn ? 2.1 : 0
    const targetShadeGlow = lighting.isLampOn ? 0.35 : 0

    let moving = false
    let shadowChanged = false

    if (pointLightRef.current) {
      const diff = Math.abs(pointLightRef.current.intensity - targetPoint)
      if (diff > 0.002) {
        const next = THREE.MathUtils.damp(
          pointLightRef.current.intensity,
          targetPoint,
          7,
          delta,
        )
        pointLightRef.current.intensity = targetPoint === 0 && next < 0.01 ? 0 : next
        moving = true
      } else if (diff > 0) {
        pointLightRef.current.intensity = targetPoint
      }
    }

    if (spotLightRef.current) {
      const diff = Math.abs(spotLightRef.current.intensity - targetSpot)
      if (diff > 0.002) {
        const next = THREE.MathUtils.damp(
          spotLightRef.current.intensity,
          targetSpot,
          7,
          delta,
        )
        spotLightRef.current.intensity = targetSpot === 0 && next < 0.01 ? 0 : next
        moving = true
        shadowChanged = true
      } else if (diff > 0) {
        spotLightRef.current.intensity = targetSpot
        shadowChanged = true
      }
    }

    if (bulbMatRef.current) {
      const diff = Math.abs(bulbMatRef.current.emissiveIntensity - targetBulbGlow)
      if (diff > 0.002) {
        const next = THREE.MathUtils.damp(
          bulbMatRef.current.emissiveIntensity,
          targetBulbGlow,
          7,
          delta,
        )
        bulbMatRef.current.emissiveIntensity =
          targetBulbGlow === 0 && next < 0.01 ? 0 : next
        moving = true
      } else if (diff > 0) {
        bulbMatRef.current.emissiveIntensity = targetBulbGlow
      }
    }

    if (shadeInnerMatRef.current) {
      const diff = Math.abs(shadeInnerMatRef.current.emissiveIntensity - targetShadeGlow)
      if (diff > 0.002) {
        const next = THREE.MathUtils.damp(
          shadeInnerMatRef.current.emissiveIntensity,
          targetShadeGlow,
          7,
          delta,
        )
        shadeInnerMatRef.current.emissiveIntensity =
          targetShadeGlow === 0 && next < 0.01 ? 0 : next
        moving = true
      } else if (diff > 0) {
        shadeInnerMatRef.current.emissiveIntensity = targetShadeGlow
      }
    }

    if (shadowChanged) {
      state.gl.shadowMap.needsUpdate = true
    }
    if (moving) {
      state.invalidate()
    }
  })

  return (
    <group position={position} rotation={rotation}>
      <primitive object={model} />

      <pointLight
        ref={pointLightRef}
        position={[bulbPos[0], bulbPos[1] - 0.055, bulbPos[2]]}
        color="#ffca84"
        intensity={lighting.lanternPointIntensity}
        distance={3.8}
        decay={2}
      />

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
 * 2. Fidget Spinner (/models/fidget_spinner__hand_spinner/scene.glb)
 * Centered strictly on its true bearing hub (Object_106) with zero high-poly raycasting.
 */
export function FidgetSpinnerProp({
  position = [-1.28, 0, -0.38],
  rotation = [0, 0.42, 0],
  isHovered = false,
  isWebGLFrozen = false,
  onHoverChange,
  interactive = true,
}) {
  const { scene } = useMeshoptGLTF(MODEL_PATHS.fidgetSpinner)
  const { invalidate } = useThree()
  const rotorRef = useRef(null)
  const hoverGroupRef = useRef(null)
  const spinVelocityRef = useRef(0)

  const { capsModel, rotorModel, hitboxSize, hitboxCenter } = useMemo(() => {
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

    const hubCenter = new THREE.Vector3()
    const hubNode =
      full.getObjectByName('Object_106') || full.getObjectByName('Object_22')
    if (hubNode) {
      new THREE.Box3().setFromObject(hubNode).getCenter(hubCenter)
    } else {
      totalBox.getCenter(hubCenter)
    }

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
        child.raycast = NO_RAYCAST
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

  useFrame((state, rawDelta) => {
    if (isWebGLFrozen) return
    const delta = Math.min(rawDelta, 0.05)
    let moving = false

    if (rotorRef.current && spinVelocityRef.current > 0.03) {
      rotorRef.current.rotation.y += spinVelocityRef.current * delta
      spinVelocityRef.current = THREE.MathUtils.damp(
        spinVelocityRef.current,
        0,
        0.55,
        delta,
      )
      if (spinVelocityRef.current < 0.03) {
        spinVelocityRef.current = 0
      } else {
        moving = true
      }
    }

    if (hoverGroupRef.current) {
      const targetScale = isHovered ? 1.045 : 1.0
      const diff = Math.abs(hoverGroupRef.current.scale.x - targetScale)
      if (diff > EPS) {
        const next = THREE.MathUtils.damp(
          hoverGroupRef.current.scale.x,
          targetScale,
          8,
          delta,
        )
        hoverGroupRef.current.scale.setScalar(next)
        moving = true
      } else if (diff > 0) {
        hoverGroupRef.current.scale.setScalar(targetScale)
      }
    }

    if (moving) {
      state.invalidate()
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
            invalidate()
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
 * 3. Potted Plant (Decorative — zero raycasting)
 */
export function PottedPlantProp({
  position = [1.92, 0, -0.34],
  rotation = [0, -0.45, 0],
}) {
  const { scene } = useMeshoptGLTF(MODEL_PATHS.plant)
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
 * Uses one 12-triangle static invisible Box3 hitbox; all GLB meshes have raycast disabled.
 */
export function PenProp({
  position = [1.5, 0, 0.28],
  rotation = [0, -0.44, 0],
  isHovered = false,
  isWebGLFrozen = false,
  onHoverChange,
  onSelect,
  interactive = true,
}) {
  const { scene } = useMeshoptGLTF(MODEL_PATHS.pen)
  const { camera, size } = useThree()
  const liftGroupRef = useRef(null)
  const anchorVec = useMemo(() => new THREE.Vector3(), [])

  const { model, hitboxSize, hitboxCenter } = useMemo(() => {
    const normalized = normalizeGltfScene(scene, {
      targetWidth: 0.38,
      align: 'desk',
      envMapIntensity: 0.72,
    })

    normalized.updateMatrixWorld(true)
    const box = new THREE.Box3().setFromObject(normalized)
    const boxSize = new THREE.Vector3()
    const center = new THREE.Vector3()
    box.getSize(boxSize)
    box.getCenter(center)

    return {
      model: normalized,
      hitboxSize: [
        Math.max(0.42, boxSize.x * 1.2),
        Math.max(0.11, boxSize.y * 2.5),
        Math.max(0.14, boxSize.z * 2.5),
      ],
      hitboxCenter: [center.x, Math.max(0.05, center.y), center.z],
    }
  }, [scene])

  useFrame((state, rawDelta) => {
    if (isWebGLFrozen || !liftGroupRef.current) return
    const delta = Math.min(rawDelta, 0.05)
    const targetY = isHovered ? 0.022 : 0
    const targetScale = isHovered ? 1.04 : 1.0

    const yDiff = Math.abs(liftGroupRef.current.position.y - targetY)
    const sDiff = Math.abs(liftGroupRef.current.scale.x - targetScale)

    if (yDiff > EPS || sDiff > EPS) {
      liftGroupRef.current.position.y = THREE.MathUtils.damp(
        liftGroupRef.current.position.y,
        targetY,
        7.5,
        delta,
      )
      const s = THREE.MathUtils.damp(
        liftGroupRef.current.scale.x,
        targetScale,
        7.5,
        delta,
      )
      liftGroupRef.current.scale.setScalar(s)
      state.invalidate()
    } else if (yDiff > 0 || sDiff > 0) {
      liftGroupRef.current.position.y = targetY
      liftGroupRef.current.scale.setScalar(targetScale)
    }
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
 * 5. Interactive Wall Clock (/models/wall_clock_1k/wall_clock_1k.glb)
 * Uses a single 12-triangle invisible BoxGeometry hitbox (all clock GLB meshes have raycast disabled)
 * and settles cleanly to 0 FPS idle once hour/minute hands reach effectiveHour.
 */
export function WallClockProp({
  position = [1.94, 1.48, -1.02],
  effectiveHour = 12,
  isHovered = false,
  isWebGLFrozen = false,
  onHoverChange,
  onCycleLighting,
  interactive = true,
}) {
  const { scene } = useMeshoptGLTF(MODEL_PATHS.clock)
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
    if (second) {
      second.rotation.z = 0
    }
    handsRef.current = { hour, minute, second }
  }, [model])

  useFrame((state, rawDelta) => {
    if (isWebGLFrozen) return
    const delta = Math.min(rawDelta, 0.05)
    let moving = false

    if (groupRef.current) {
      const targetScale = isHovered ? 1.04 : 1.0
      const diff = Math.abs(groupRef.current.scale.x - targetScale)
      if (diff > EPS) {
        const next = THREE.MathUtils.damp(
          groupRef.current.scale.x,
          targetScale,
          8,
          delta,
        )
        groupRef.current.scale.setScalar(next)
        moving = true
      } else if (diff > 0) {
        groupRef.current.scale.setScalar(targetScale)
      }
    }

    const hours12 = effectiveHour % 12
    const minutes = (effectiveHour - Math.floor(effectiveHour)) * 60
    const { hour, minute } = handsRef.current

    if (hour) {
      const targetAngle = -(hours12 / 12) * Math.PI * 2
      const diff = Math.abs(hour.rotation.z - targetAngle)
      if (diff > EPS) {
        hour.rotation.z = THREE.MathUtils.damp(hour.rotation.z, targetAngle, 6, delta)
        moving = true
      } else if (diff > 0) {
        hour.rotation.z = targetAngle
      }
    }

    if (minute) {
      const targetAngle = -(minutes / 60) * Math.PI * 2
      const diff = Math.abs(minute.rotation.z - targetAngle)
      if (diff > EPS) {
        minute.rotation.z = THREE.MathUtils.damp(minute.rotation.z, targetAngle, 6, delta)
        moving = true
      } else if (diff > 0) {
        minute.rotation.z = targetAngle
      }
    }

    if (moving) {
      state.invalidate()
    }
  })

  return (
    <group position={position}>
      {/* Lightweight 12-triangle static hitbox owning all pointer events */}
      {interactive && (
        <mesh
          position={[0, 0, 0.06]}
          onPointerOver={(event) => {
            event.stopPropagation()
            onHoverChange?.('clock')
          }}
          onPointerOut={(event) => {
            event.stopPropagation()
            onHoverChange?.(null)
          }}
          onClick={(event) => {
            event.stopPropagation()
            onCycleLighting?.()
          }}
        >
          <boxGeometry args={[0.54, 0.54, 0.14]} />
          <meshBasicMaterial transparent opacity={0} depthWrite={false} />
        </mesh>
      )}

      <group ref={groupRef}>
        <primitive object={model} />
      </group>
    </group>
  )
}
