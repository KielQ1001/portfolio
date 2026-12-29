import { useEffect, useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { assetUrl } from '../../utils/assetUrl'
import {
  LIGHTMAP_GROUPS,
  LIGHTMAP_RANGE,
  getCachedLightmapStateSet,
  getFallbackLightmapTexture,
  loadLightmapStateSet,
  resolveBakedStateId,
  upgradeToBakedLightmapMaterial,
} from './bakedLightmapMaterial'
import { preloadMeshoptGLTF, useMeshoptGLTF } from './gltfLoader'

const NO_RAYCAST = () => null
const DESK_SET_URL = assetUrl('assets/scene/desk-set.glb')
const PROPS_URL = assetUrl('assets/scene/props.glb')

preloadMeshoptGLTF(DESK_SET_URL)
preloadMeshoptGLTF(PROPS_URL)

// Exact desk lamp bulb position in Three.js Y-up (converted from Blender (-1.664, +0.5479, +0.4837))
const LAMP_BULB_POS = [-1.664, 0.455, -0.548]

function createRadialGlowTexture() {
  const size = 128
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')
  const grad = ctx.createRadialGradient(
    size / 2,
    size / 2,
    2,
    size / 2,
    size / 2,
    size / 2,
  )
  grad.addColorStop(0.0, 'rgba(255, 224, 170, 0.95)')
  grad.addColorStop(0.28, 'rgba(255, 184, 102, 0.55)')
  grad.addColorStop(0.62, 'rgba(255, 145, 58, 0.16)')
  grad.addColorStop(1.0, 'rgba(255, 120, 40, 0.0)')
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, size, size)

  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.needsUpdate = true
  return tex
}

function resolveDeskSetGroup(mesh) {
  let curr = mesh
  while (curr) {
    const n = (curr.name || '').toLowerCase()
    if (n.includes('room-walls') || n.includes('wall')) return 'wall'
    if (n.includes('desk-mat') || n.includes('desk')) return 'desk'
    curr = curr.parent
  }
  return 'desk'
}

function configureStaticScene(sourceScene, groupResolver, uniformsByGroup) {
  const clone = sourceScene.clone(true)
  const upgradedMats = { desk: [], wall: [], props: [] }
  let lampBulbMat = null

  clone.traverse((child) => {
    if (!child.isMesh) return
    child.raycast = NO_RAYCAST
    child.castShadow = false
    child.receiveShadow = false

    const grp = groupResolver(child)
    const sharedUniforms = uniformsByGroup[grp]
    const initialTex = sharedUniforms.uLightMapNext.value

    const upgradeOne = (srcMat) => {
      const m = upgradeToBakedLightmapMaterial(srcMat, {
        initialTexture: initialTex,
        lightmapRange: LIGHTMAP_RANGE,
        lightMapIntensity: Math.PI,
        envMapIntensity: grp === 'wall' ? 0.12 : 0.2,
        sharedUniforms,
      })
      if (m && m.lightMap) {
        upgradedMats[grp].push(m)
      }
      if ((m?.name || '').toLowerCase().includes('lampbulb')) {
        m.emissive = new THREE.Color('#ffcb82')
        m.emissiveIntensity = 0
        lampBulbMat = m
      }
      return m
    }

    if (Array.isArray(child.material)) {
      child.material = child.material.map(upgradeOne)
    } else if (child.material) {
      child.material = upgradeOne(child.material)
    }
  })

  return { scene: clone, upgradedMats, lampBulbMat }
}

/**
 * Renders the consolidated Blender-baked room (`desk-set.glb` + `props.glb`) with
 * zero real-time shadows and smooth dual-lightmap crossfading on UV1 (`TEXCOORD_1`).
 */
export default function BakedStudioScene({ lighting, isWebGLFrozen = false }) {
  const { invalidate } = useThree()
  const { scene: deskSetSrc } = useMeshoptGLTF(DESK_SET_URL)
  const { scene: propsSrc } = useMeshoptGLTF(PROPS_URL)

  const initialStateRef = useRef(resolveBakedStateId(lighting))
  const currentStateRef = useRef(null)
  const pendingStateRef = useRef(null)
  const nextTexSetRef = useRef(null)
  const isCrossfadingRef = useRef(false)
  const mixRef = useRef(0)
  const glowMatRef = useRef(null)
  const lampBulbMatRef = useRef(null)

  // Shared uniform structs per bake atlas group so crossfading updates O(1)
  const uniformsByGroup = useMemo(() => {
    const fb = getFallbackLightmapTexture()
    return {
      desk: {
        uLightMapNext: { value: fb },
        uLightMix: { value: 0 },
        uLightScale: { value: LIGHTMAP_RANGE },
      },
      wall: {
        uLightMapNext: { value: fb },
        uLightMix: { value: 0 },
        uLightScale: { value: LIGHTMAP_RANGE },
      },
      props: {
        uLightMapNext: { value: fb },
        uLightMix: { value: 0 },
        uLightScale: { value: LIGHTMAP_RANGE },
      },
    }
  }, [])

  const deskSetBuilt = useMemo(
    () => configureStaticScene(deskSetSrc, resolveDeskSetGroup, uniformsByGroup),
    [deskSetSrc, uniformsByGroup],
  )

  const propsBuilt = useMemo(
    () => configureStaticScene(propsSrc, () => 'props', uniformsByGroup),
    [propsSrc, uniformsByGroup],
  )

  const allMaterialsByGroup = useMemo(
    () => ({
      desk: [...deskSetBuilt.upgradedMats.desk],
      wall: [...deskSetBuilt.upgradedMats.wall],
      props: [...propsBuilt.upgradedMats.props],
    }),
    [deskSetBuilt, propsBuilt],
  )

  const glowTexture = useMemo(() => createRadialGlowTexture(), [])

  useEffect(() => {
    lampBulbMatRef.current = propsBuilt.lampBulbMat
    return () => {
      lampBulbMatRef.current = null
    }
  }, [propsBuilt])

  // Dispose cloned materials & radial glow texture cleanly on unmount
  useEffect(() => {
    return () => {
      glowTexture.dispose()
      LIGHTMAP_GROUPS.forEach((grp) => {
        allMaterialsByGroup[grp].forEach((m) => m.dispose())
      })
    }
  }, [glowTexture, allMaterialsByGroup])

  const targetState = resolveBakedStateId(lighting)

  // Lazy-load ONLY the active state on initial mount, and fetch target state on demand when switching
  useEffect(() => {
    let cancelled = false

    const applyImmediate = (texSet) => {
      LIGHTMAP_GROUPS.forEach((grp) => {
        const tex = texSet[grp]
        allMaterialsByGroup[grp].forEach((m) => {
          m.lightMap = tex
        })
        uniformsByGroup[grp].uLightMapNext.value = tex
        uniformsByGroup[grp].uLightMix.value = 0
      })
      currentStateRef.current = texSet.stateId
      nextTexSetRef.current = null
      isCrossfadingRef.current = false
      mixRef.current = 0
      invalidate()
    }

    const startCrossfade = (texSet) => {
      // If a previous crossfade was mid-flight, snap base to current target before starting new blend
      if (isCrossfadingRef.current && nextTexSetRef.current) {
        const prevNext = nextTexSetRef.current
        LIGHTMAP_GROUPS.forEach((grp) => {
          allMaterialsByGroup[grp].forEach((m) => {
            m.lightMap = prevNext[grp]
          })
        })
        currentStateRef.current = prevNext.stateId
      }

      LIGHTMAP_GROUPS.forEach((grp) => {
        uniformsByGroup[grp].uLightMapNext.value = texSet[grp]
        uniformsByGroup[grp].uLightMix.value = 0
      })
      nextTexSetRef.current = texSet
      mixRef.current = 0
      isCrossfadingRef.current = true
      invalidate()
    }

    if (currentStateRef.current === targetState && !isCrossfadingRef.current) {
      return undefined
    }

    pendingStateRef.current = targetState

    const cached = getCachedLightmapStateSet(targetState)
    if (cached) {
      if (currentStateRef.current === null) {
        applyImmediate(cached)
      } else {
        startCrossfade(cached)
      }
      return undefined
    }

    loadLightmapStateSet(targetState)
      .then((texSet) => {
        if (cancelled || pendingStateRef.current !== targetState) return
        if (currentStateRef.current === null) {
          applyImmediate(texSet)
        } else {
          startCrossfade(texSet)
        }
      })
      .catch((err) => {
        console.error(`Failed to load baked lightmaps for state '${targetState}':`, err)
      })

    return () => {
      cancelled = true
    }
  }, [targetState, allMaterialsByGroup, uniformsByGroup, invalidate])

  // Also ensure initial mount fetches the initial state immediately even if lighting object is stable
  useEffect(() => {
    const initState = initialStateRef.current
    if (currentStateRef.current === null && !getCachedLightmapStateSet(initState)) {
      loadLightmapStateSet(initState).catch(() => {})
    }
  }, [])

  // Smoothly damp uLightMix (0 -> 1) + Night lamp bulb glow on demand; 0 FPS when settled
  useFrame((state, rawDelta) => {
    if (isWebGLFrozen) return
    const delta = Math.min(rawDelta, 0.05)
    let needsFrame = false

    if (isCrossfadingRef.current && nextTexSetRef.current) {
      const nextMix = THREE.MathUtils.damp(mixRef.current, 1.0, 5.2, delta)
      if (Math.abs(1.0 - nextMix) > 0.001) {
        mixRef.current = nextMix
        LIGHTMAP_GROUPS.forEach((grp) => {
          uniformsByGroup[grp].uLightMix.value = nextMix
        })
        needsFrame = true
      } else {
        // Crossfade settled: promote next textures into primary lightMap and reset uLightMix = 0
        const settledSet = nextTexSetRef.current
        LIGHTMAP_GROUPS.forEach((grp) => {
          const tex = settledSet[grp]
          allMaterialsByGroup[grp].forEach((m) => {
            m.lightMap = tex
          })
          uniformsByGroup[grp].uLightMapNext.value = tex
          uniformsByGroup[grp].uLightMix.value = 0
        })
        currentStateRef.current = settledSet.stateId
        nextTexSetRef.current = null
        mixRef.current = 0
        isCrossfadingRef.current = false
        needsFrame = true
      }
    }

    // Cheap 0-post-processing Night desk lamp glow (emissive bulb + additive radial sprite)
    const isNight = targetState === 'night' || lighting.isLampOn
    const targetSpriteOpacity = isNight ? 0.52 : 0.0
    const targetBulbEmissive = isNight ? 2.4 : 0.0

    if (glowMatRef.current) {
      const diff = Math.abs(glowMatRef.current.opacity - targetSpriteOpacity)
      if (diff > 0.002) {
        const nextOp = THREE.MathUtils.damp(
          glowMatRef.current.opacity,
          targetSpriteOpacity,
          6.0,
          delta,
        )
        glowMatRef.current.opacity =
          targetSpriteOpacity === 0 && nextOp < 0.005 ? 0 : nextOp
        needsFrame = true
      } else if (diff > 0) {
        glowMatRef.current.opacity = targetSpriteOpacity
      }
    }

    const bulbMat = lampBulbMatRef.current
    if (bulbMat) {
      const diff = Math.abs(bulbMat.emissiveIntensity - targetBulbEmissive)
      if (diff > 0.002) {
        const nextEm = THREE.MathUtils.damp(
          bulbMat.emissiveIntensity,
          targetBulbEmissive,
          6.0,
          delta,
        )
        bulbMat.emissiveIntensity =
          targetBulbEmissive === 0 && nextEm < 0.005 ? 0 : nextEm
        needsFrame = true
      } else if (diff > 0) {
        bulbMat.emissiveIntensity = targetBulbEmissive
      }
    }

    if (needsFrame) {
      state.invalidate()
    }
  })

  return (
    <group>
      <primitive object={deskSetBuilt.scene} />
      <primitive object={propsBuilt.scene} />

      {/* Cheap additive 2700K radial glow sprite inside the desk lamp shade (0 ms post-processing cost) */}
      <sprite
        position={LAMP_BULB_POS}
        scale={[0.52, 0.52, 1]}
        raycast={NO_RAYCAST}
      >
        <spriteMaterial
          ref={glowMatRef}
          map={glowTexture}
          color="#ffbe6b"
          transparent
          opacity={0}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          toneMapped={false}
        />
      </sprite>
    </group>
  )
}
