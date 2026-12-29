import * as THREE from 'three'
import { assetUrl } from '../../utils/assetUrl'

/**
 * Mirrors public/assets/scene/lightmaps/manifest.json so runtime shader calibration
 * stays 100% static and zero-latency while still supporting optional manifest sync.
 */
export const LIGHTMAP_MANIFEST = {
  version: 1,
  lightmapRange: 4.0,
  gamma: 2.2,
  states: ['morning', 'day', 'golden', 'night'],
  files: {
    desk: {
      morning: 'assets/scene/lightmaps/lightmap-desk-morning.webp',
      day: 'assets/scene/lightmaps/lightmap-desk-day.webp',
      golden: 'assets/scene/lightmaps/lightmap-desk-golden.webp',
      night: 'assets/scene/lightmaps/lightmap-desk-night.webp',
    },
    wall: {
      morning: 'assets/scene/lightmaps/lightmap-wall-morning.webp',
      day: 'assets/scene/lightmaps/lightmap-wall-day.webp',
      golden: 'assets/scene/lightmaps/lightmap-wall-golden.webp',
      night: 'assets/scene/lightmaps/lightmap-wall-night.webp',
    },
    props: {
      morning: 'assets/scene/lightmaps/lightmap-props-morning.webp',
      day: 'assets/scene/lightmaps/lightmap-props-day.webp',
      golden: 'assets/scene/lightmaps/lightmap-props-golden.webp',
      night: 'assets/scene/lightmaps/lightmap-props-night.webp',
    },
  },
}

export const LIGHTMAP_RANGE = LIGHTMAP_MANIFEST.lightmapRange
export const LIGHTMAP_GROUPS = ['desk', 'wall', 'props']

const MATTE_MATERIAL_NAMES = new Set([
  'Mat_WhitePlanks',
  'Mat_Ceiling',
  'Mat_DenimMat',
  'Mat_CertBacking',
  'Mat_Cert_IBM',
  'Mat_Cert_Google',
  'Mat_LeatherCoaster',
])

const sharedLoader = new THREE.TextureLoader()
const textureCache = new Map()
const inflightLoads = new Map()

// 1x1 neutral fallback texture so materials compile USE_LIGHTMAP immediately on frame 0
let fallbackTex = null
export function getFallbackLightmapTexture() {
  if (!fallbackTex) {
    const data = new Uint8Array([140, 140, 140, 255])
    fallbackTex = new THREE.DataTexture(data, 1, 1, THREE.RGBAFormat)
    fallbackTex.colorSpace = THREE.SRGBColorSpace
    fallbackTex.flipY = false
    fallbackTex.channel = 1
    fallbackTex.needsUpdate = true
  }
  return fallbackTex
}

function configureLightmapTexture(tex) {
  tex.flipY = false
  tex.colorSpace = THREE.SRGBColorSpace
  tex.channel = 1 // Three.js r187 uv1 (TEXCOORD_1)
  tex.wrapS = THREE.ClampToEdgeWrapping
  tex.wrapT = THREE.ClampToEdgeWrapping
  tex.anisotropy = 4
  tex.generateMipmaps = true
  tex.minFilter = THREE.LinearMipmapLinearFilter
  tex.magFilter = THREE.LinearFilter
  tex.needsUpdate = true
  return tex
}

/**
 * Resolves the active lighting object from timeOfDay.js to one of the 4 baked states:
 * 'morning' | 'day' | 'golden' | 'night'.
 */
export function resolveBakedStateId(lighting) {
  if (!lighting) return 'day'
  if (LIGHTMAP_MANIFEST.states.includes(lighting.modeId)) {
    return lighting.modeId
  }
  const w = lighting.shaderWeights || { morning: 0, day: 1, golden: 0, night: 0 }
  let bestState = 'day'
  let bestWeight = -1
  for (let i = 0; i < LIGHTMAP_MANIFEST.states.length; i += 1) {
    const s = LIGHTMAP_MANIFEST.states[i]
    const val = w[s] ?? 0
    if (val > bestWeight) {
      bestWeight = val
      bestState = s
    }
  }
  return bestState
}

/**
 * Lazily loads a single baked lightmap WebP (cached by group+state).
 */
export function loadLightmapTexture(group, stateId) {
  const safeState = LIGHTMAP_MANIFEST.states.includes(stateId) ? stateId : 'day'
  const key = `${group}:${safeState}`

  if (textureCache.has(key)) {
    return Promise.resolve(textureCache.get(key))
  }
  if (inflightLoads.has(key)) {
    return inflightLoads.get(key)
  }

  const relPath = LIGHTMAP_MANIFEST.files[group]?.[safeState]
  if (!relPath) {
    return Promise.resolve(getFallbackLightmapTexture())
  }

  const url = assetUrl(relPath)
  const promise = new Promise((resolve, reject) => {
    sharedLoader.load(
      url,
      (tex) => {
        configureLightmapTexture(tex)
        textureCache.set(key, tex)
        inflightLoads.delete(key)
        resolve(tex)
      },
      undefined,
      (err) => {
        inflightLoads.delete(key)
        reject(err)
      },
    )
  })

  inflightLoads.set(key, promise)
  return promise
}

/**
 * Fetches all 3 lightmap atlases (desk, wall, props) for a given time-of-day state in parallel.
 */
export async function loadLightmapStateSet(stateId) {
  const [desk, wall, props] = await Promise.all([
    loadLightmapTexture('desk', stateId),
    loadLightmapTexture('wall', stateId),
    loadLightmapTexture('props', stateId),
  ])
  return { stateId, desk, wall, props }
}

/**
 * Synchronously retrieves an already-cached lightmap set if present, else null.
 */
export function getCachedLightmapStateSet(stateId) {
  const safeState = LIGHTMAP_MANIFEST.states.includes(stateId) ? stateId : 'day'
  const desk = textureCache.get(`desk:${safeState}`)
  const wall = textureCache.get(`wall:${safeState}`)
  const props = textureCache.get(`props:${safeState}`)
  if (desk && wall && props) {
    return { stateId: safeState, desk, wall, props }
  }
  return null
}

// Patched Three.js r187 lights_fragment_maps chunk:
// - Samples & blends lightMap (uv1) and uLightMapNext (uv1) scaled by uLightScale (lightmapRange)
// - Adds subtle IBL specular (radiance) from RoomEnvironment while keeping diffuse strictly baked
const BLENDED_LIGHTS_FRAGMENT_MAPS = /* glsl */ `
#if defined( RE_IndirectDiffuse )

	#ifdef USE_LIGHTMAP

		vec3 lm = mix(
			texture2D( lightMap, vLightMapUv ).rgb,
			texture2D( uLightMapNext, vLightMapUv ).rgb,
			uLightMix
		) * uLightScale * lightMapIntensity;

		irradiance = vec3( 0.0 );
		irradiance += lm;

	#endif

#endif

#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )

	#ifdef USE_ANISOTROPY

		vec3 iblRadiance = getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );

	#else

		vec3 iblRadiance = getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );

	#endif

	#ifdef USE_RETROREFLECTION

		#ifdef USE_ANISOTROPY

			vec3 retroIBLRadiance = getIBLAnisotropyRetroRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );

		#else

			vec3 retroIBLRadiance = getIBLRetroRadiance( geometryViewDir, geometryNormal, material.roughness );

		#endif

		iblRadiance = mix( iblRadiance, retroIBLRadiance, saturate( material.retroreflectivity ) );

	#endif

	radiance += iblRadiance;

	#ifdef USE_CLEARCOAT

		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );

	#endif

#endif
`

/**
 * Upgrades a GLB mesh material (MeshStandardMaterial or MeshLambertMaterial) to render
 * dual-state baked Cycles lightmaps on UV1 (TEXCOORD_1) with zero real-time scene lights.
 *
 * Returns the upgraded material (reusing shared uniforms so crossfades update in O(1)).
 */
export function upgradeToBakedLightmapMaterial(
  sourceMat,
  {
    initialTexture = getFallbackLightmapTexture(),
    lightmapRange = LIGHTMAP_RANGE,
    lightMapIntensity = Math.PI,
    envMapIntensity = 0.18,
    sharedUniforms = null,
    preferLambert = false,
  } = {},
) {
  if (!sourceMat) return sourceMat

  const matName = sourceMat.name || ''
  const isMatte = preferLambert || MATTE_MATERIAL_NAMES.has(matName)
  const isGlass = matName.toLowerCase().includes('glass')

  // Keep transparent glass clean without lightmap diffuse wash
  if (isGlass) {
    const glassMat = sourceMat.clone()
    glassMat.transparent = true
    glassMat.opacity = 0.16
    glassMat.roughness = 0.08
    glassMat.metalness = 0.05
    glassMat.depthWrite = false
    if ('envMapIntensity' in glassMat) {
      glassMat.envMapIntensity = 0.25
    }
    return glassMat
  }

  let mat
  if (isMatte) {
    mat = new THREE.MeshLambertMaterial({
      name: matName,
      color: sourceMat.color ? sourceMat.color.clone() : new THREE.Color('#ffffff'),
      map: sourceMat.map || null,
      emissive: sourceMat.emissive ? sourceMat.emissive.clone() : new THREE.Color('#000000'),
      emissiveMap: sourceMat.emissiveMap || null,
      emissiveIntensity: sourceMat.emissiveIntensity ?? 0,
      transparent: sourceMat.transparent ?? false,
      opacity: sourceMat.opacity ?? 1,
      side: sourceMat.side ?? THREE.FrontSide,
      envMapIntensity: 0,
    })
  } else {
    mat = sourceMat.clone()
    if (matName === 'WindowFrame_Matte') {
      // Strictly matte-satin painted wood: zero metalness, zero legacy maps, ultra-low IBL reflection
      mat.metalness = 0
      mat.roughness = 0.75
      mat.map = null
      mat.normalMap = null
      mat.roughnessMap = null
      mat.metalnessMap = null
      if ('envMapIntensity' in mat) {
        mat.envMapIntensity = 0.12
      }
    } else if (matName === 'WindowHandle_Metal') {
      mat.metalness = 0.8
      mat.roughness = 0.35
      if ('envMapIntensity' in mat) {
        mat.envMapIntensity = 0.6
      }
    } else if ('envMapIntensity' in mat) {
      mat.envMapIntensity = envMapIntensity
    }
  }

  // Bind UV1 (TEXCOORD_1) via Three.js built-in lightMap channel
  mat.lightMap = initialTexture
  mat.lightMapIntensity = lightMapIntensity

  const uniforms = sharedUniforms || {
    uLightMapNext: { value: initialTexture },
    uLightMix: { value: 0 },
    uLightScale: { value: lightmapRange },
  }

  mat.userData.bakedLightmapUniforms = uniforms
  mat.customProgramCacheKey = () =>
    isMatte ? 'baked-lightmap-lambert-v1' : 'baked-lightmap-standard-v1'

  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uLightMapNext = uniforms.uLightMapNext
    shader.uniforms.uLightMix = uniforms.uLightMix
    shader.uniforms.uLightScale = uniforms.uLightScale

    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <lightmap_pars_fragment>',
        `#include <lightmap_pars_fragment>
#ifdef USE_LIGHTMAP
  uniform sampler2D uLightMapNext;
  uniform float uLightMix;
  uniform float uLightScale;
#endif`,
      )
      .replace('#include <lights_fragment_maps>', BLENDED_LIGHTS_FRAGMENT_MAPS)
  }

  mat.needsUpdate = true
  return mat
}
