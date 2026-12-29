import { useEffect, useMemo } from 'react'
import * as THREE from 'three'
import { resumeData } from '../../data/resumeData'
import { assetUrl } from '../../utils/assetUrl'

// Reference-counted texture registry so both local PBR files and procedural textures
// are memoized, StrictMode-safe, and properly disposed on unmount.
const registry = new Map()
const sharedLoader = new THREE.TextureLoader()
const textureLoadListeners = new Set()

function notifyTextureLoaded() {
  textureLoadListeners.forEach((fn) => fn())
}

export function subscribeTextureLoad(listener) {
  textureLoadListeners.add(listener)
  return () => {
    textureLoadListeners.delete(listener)
  }
}

function acquireEntry(key, factory) {
  let entry = registry.get(key)
  if (!entry) {
    entry = { maps: factory(), refCount: 0, disposeTimer: null }
    registry.set(key, entry)
  }
  return entry
}

function retainEntry(key) {
  const entry = registry.get(key)
  if (!entry) return
  if (entry.disposeTimer) {
    window.clearTimeout(entry.disposeTimer)
    entry.disposeTimer = null
  }
  entry.refCount += 1
}

function releaseEntry(key) {
  const entry = registry.get(key)
  if (!entry) return
  entry.refCount = Math.max(0, entry.refCount - 1)
  if (entry.refCount === 0 && !entry.disposeTimer) {
    entry.disposeTimer = window.setTimeout(() => {
      const current = registry.get(key)
      if (current && current.refCount === 0) {
        Object.values(current.maps).forEach((tex) => {
          if (tex && typeof tex.dispose === 'function') {
            tex.dispose()
          }
        })
        registry.delete(key)
      }
    }, 80)
  }
}

export function useProceduralMaps(key, factory) {
  const maps = useMemo(() => acquireEntry(key, factory).maps, [key, factory])

  useEffect(() => {
    retainEntry(key)
    return () => releaseEntry(key)
  }, [key])

  return maps
}

function loadImageTexture(
  url,
  { srgb = false, repeatX = 1, repeatY = 1, anisotropy = 8 } = {},
) {
  const tex = sharedLoader.load(assetUrl(url), () => {
    notifyTextureLoaded()
  })
  // Strict color-space rule: SRGBColorSpace on color/diffuse maps ONLY; linear on normal/roughness/metalness/ao
  tex.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace
  tex.wrapS = THREE.RepeatWrapping
  tex.wrapT = THREE.RepeatWrapping
  tex.repeat.set(repeatX, repeatY)
  tex.anisotropy = anisotropy
  return tex
}

/* ============================================================================
   LOCAL PBR TEXTURE SETS (verified filenames from /public/textures/)
   - Strictly OpenGL normal maps (*_NormalGL / *_nor_gl)
   - Never loads NormalDX or displacement maps
   ============================================================================ */

export function createWhitePlanksWallMaps() {
  // Repeat stays 1x1 because wall geometries compute exact world-space planar UVs
  return {
    map: loadImageTexture(
      assetUrl('textures/white_planks_clean_1k/white_planks_clean_diff_1k.webp'),
      { srgb: true, repeatX: 1, repeatY: 1 },
    ),
  }
}

export function createCherryWoodDeskMaps() {
  return {
    map: loadImageTexture(
      assetUrl('textures/lacquered_cherry_wood_1k/lacquered_cherry_wood_diff_1k.webp'),
      { srgb: true, repeatX: 2.0, repeatY: 1.0 },
    ),
  }
}

export function createDenimMatMaps() {
  return {
    map: loadImageTexture(
      assetUrl('textures/denim_fabric_05_1k/denim_fabric_05_diff_1k.webp'),
      { srgb: true, repeatX: 2.6, repeatY: 1.5 },
    ),
  }
}

export function createLaptopMetalMaps() {
  return {
    map: loadImageTexture(
      assetUrl('textures/Metal009_1K-PNG/Metal009_1K-PNG_Color.webp'),
      {
        srgb: true,
        repeatX: 1.5,
        repeatY: 1.5,
      },
    ),
    normalMap: loadImageTexture(
      assetUrl('textures/Metal009_1K-PNG/Metal009_1K-PNG_NormalGL.webp'),
      { srgb: false, repeatX: 1.5, repeatY: 1.5 },
    ),
    roughnessMap: loadImageTexture(
      assetUrl('textures/Metal009_1K-PNG/Metal009_1K-PNG_Roughness.webp'),
      { srgb: false, repeatX: 1.5, repeatY: 1.5 },
    ),
    metalnessMap: loadImageTexture(
      assetUrl('textures/Metal009_1K-PNG/Metal009_1K-PNG_Metalness.webp'),
      { srgb: false, repeatX: 1.5, repeatY: 1.5 },
    ),
  }
}

export function createPorcelainMugMaps() {
  return {
    map: loadImageTexture(
      assetUrl('textures/Porcelain001_1K-PNG/Porcelain001_1K-PNG_Color.webp'),
      { srgb: true, repeatX: 1.2, repeatY: 1.2 },
    ),
    normalMap: loadImageTexture(
      assetUrl('textures/Porcelain001_1K-PNG/Porcelain001_1K-PNG_NormalGL.webp'),
      { srgb: false, repeatX: 1.2, repeatY: 1.2 },
    ),
    roughnessMap: loadImageTexture(
      assetUrl('textures/Porcelain001_1K-PNG/Porcelain001_1K-PNG_Roughness.webp'),
      { srgb: false, repeatX: 1.2, repeatY: 1.2 },
    ),
  }
}

export function createSmokeVeneerWindowMaps() {
  return {
    map: loadImageTexture(
      assetUrl('textures/smoke_speckled_veneer_1k/smoke_speckled_veneer_diff_1k.webp'),
      { srgb: true, repeatX: 1.5, repeatY: 1.5 },
    ),
    aoMap: loadImageTexture(
      assetUrl('textures/smoke_speckled_veneer_1k/smoke_speckled_veneer_ao_1k.webp'),
      { srgb: false, repeatX: 1.5, repeatY: 1.5 },
    ),
  }
}

/* ============================================================================
   PROCEDURAL CANVAS MAPS (Resume Cotton Paper, Laptop Preview, London Facades)
   ============================================================================ */

function makeCanvas(width, height) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  return { canvas, ctx: canvas.getContext('2d') }
}

function buildCanvasTexture(
  canvas,
  {
    srgb = false,
    wrap = false,
    repeatX = 1,
    repeatY = 1,
    anisotropy = 4,
  } = {},
) {
  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace
  tex.anisotropy = anisotropy
  if (wrap) {
    tex.wrapS = THREE.RepeatWrapping
    tex.wrapT = THREE.RepeatWrapping
    tex.repeat.set(repeatX, repeatY)
  }
  tex.needsUpdate = true
  return tex
}

function seededNoise(i) {
  const x = Math.sin(i * 12.9898 + 78.233) * 43758.5453
  return x - Math.floor(x)
}

/**
 * High-DPI (2048 × 2896, anisotropy = 16) Matte Cotton-Paper Resume Texture
 * Dynamically typeset from /src/data/resumeData.js.
 */
export function createResumePaperMaps() {
  const W = 2048
  const H = 2896
  const { canvas, ctx } = makeCanvas(W, H)
  const bumpC = makeCanvas(512, 724)

  // Crisp warm ivory cotton paper base (#f0ece3) for bright readability without Bloom blowout
  const paperGrad = ctx.createLinearGradient(0, 0, W, H)
  paperGrad.addColorStop(0, '#f4f1ea')
  paperGrad.addColorStop(0.55, '#f0ece3')
  paperGrad.addColorStop(1, '#eae5da')
  ctx.fillStyle = paperGrad
  ctx.fillRect(0, 0, W, H)

  bumpC.ctx.fillStyle = 'rgb(128,128,128)'
  bumpC.ctx.fillRect(0, 0, 512, 724)

  for (let i = 0; i < 6500; i += 1) {
    const x = Math.floor(seededNoise(i * 11) * W)
    const y = Math.floor(seededNoise(i * 11 + 1) * H)
    const len = 6 + seededNoise(i * 11 + 2) * 18
    const dark = i % 2 === 0
    ctx.fillStyle = dark
      ? 'rgba(92, 78, 62, 0.045)'
      : 'rgba(238, 232, 220, 0.07)'
    ctx.fillRect(x, y, len, 2)
  }

  for (let i = 0; i < 3600; i += 1) {
    const x = Math.floor(seededNoise(i * 13) * 512)
    const y = Math.floor(seededNoise(i * 13 + 1) * 724)
    bumpC.ctx.fillStyle = i % 2 === 0 ? 'rgb(144,144,144)' : 'rgb(112,112,112)'
    bumpC.ctx.fillRect(x, y, 2, 2)
  }

  // Generous top-left margin so the compact corner paperclip sits well clear of the name
  const marginX = 188
  const rightX = W - marginX
  const contentW = W - marginX * 2

  const wrapLines = (text, maxWidth, font) => {
    ctx.font = font
    const words = String(text).split(/\s+/)
    const lines = []
    let current = ''
    words.forEach((word) => {
      const test = current ? `${current} ${word}` : word
      if (ctx.measureText(test).width > maxWidth && current) {
        lines.push(current)
        current = word
      } else {
        current = test
      }
    })
    if (current) lines.push(current)
    return lines
  }

  const drawWrapped = (text, x, startY, maxWidth, lineHeight, font, color) => {
    ctx.font = font
    ctx.fillStyle = color
    const lines = wrapLines(text, maxWidth, font)
    let y = startY
    lines.forEach((line) => {
      ctx.fillText(line, x, y)
      y += lineHeight
    })
    return y
  }

  const drawSectionHeading = (label, y) => {
    ctx.font = '700 26px system-ui, -apple-system, "Segoe UI", sans-serif'
    ctx.fillStyle = '#4c4640'
    ctx.fillText(label.toUpperCase(), marginX, y)
    ctx.fillStyle = '#aea596'
    ctx.fillRect(marginX, y + 16, contentW, 3)
    return y + 60
  }

  let cursorY = 248
  ctx.textBaseline = 'alphabetic'
  ctx.textAlign = 'left'

  ctx.font = '700 82px Georgia, "Times New Roman", serif'
  ctx.fillStyle = '#110f0d'
  ctx.fillText(resumeData.name, marginX, cursorY)

  ctx.font = '600 35px system-ui, -apple-system, "Segoe UI", sans-serif'
  ctx.fillStyle = '#6c3923'
  ctx.fillText(resumeData.role, marginX, cursorY + 50)

  ctx.textAlign = 'right'
  ctx.font = '500 27px system-ui, -apple-system, "Segoe UI", sans-serif'
  ctx.fillStyle = '#2d2925'
  ctx.fillText(resumeData.location, rightX, cursorY - 34)
  ctx.fillText(resumeData.contact.email, rightX, cursorY + 6)
  ctx.fillText(
    `${resumeData.contact.website}  ·  ${resumeData.contact.github}`,
    rightX,
    cursorY + 46,
  )
  ctx.textAlign = 'left'

  ctx.fillStyle = '#181512'
  ctx.fillRect(marginX, cursorY + 84, contentW, 6)
  cursorY += 150

  cursorY = drawSectionHeading('Profile', cursorY)
  cursorY = drawWrapped(
    resumeData.summary,
    marginX,
    cursorY,
    contentW,
    45,
    '400 30px system-ui, -apple-system, "Segoe UI", sans-serif',
    '#23201c',
  )
  cursorY += 32

  cursorY = drawSectionHeading('Experience', cursorY)
  resumeData.experience.forEach((job) => {
    ctx.font = '700 33px system-ui, -apple-system, "Segoe UI", sans-serif'
    ctx.fillStyle = '#110f0d'
    ctx.fillText(job.role, marginX, cursorY)

    const roleWidth = ctx.measureText(job.role).width
    ctx.font = '600 33px system-ui, -apple-system, "Segoe UI", sans-serif'
    ctx.fillStyle = '#6c3923'
    ctx.fillText(`  ·  ${job.company}`, marginX + roleWidth, cursorY)

    ctx.textAlign = 'right'
    ctx.font = '500 26px ui-monospace, SFMono-Regular, Menlo, monospace'
    ctx.fillStyle = '#403b35'
    ctx.fillText(`${job.period} · ${job.location}`, rightX, cursorY)
    ctx.textAlign = 'left'

    cursorY += 44
    job.highlights.forEach((bullet) => {
      ctx.fillStyle = '#754128'
      ctx.beginPath()
      ctx.arc(marginX + 16, cursorY - 10, 5.2, 0, Math.PI * 2)
      ctx.fill()

      cursorY = drawWrapped(
        bullet,
        marginX + 42,
        cursorY,
        contentW - 42,
        41,
        '400 28.5px system-ui, -apple-system, "Segoe UI", sans-serif',
        '#23201c',
      )
      cursorY += 5
    })
    cursorY += 24
  })

  cursorY += 12

  cursorY = drawSectionHeading('Selected Projects', cursorY)
  resumeData.projects.forEach((project) => {
    ctx.font = '700 31px system-ui, -apple-system, "Segoe UI", sans-serif'
    ctx.fillStyle = '#110f0d'
    ctx.fillText(project.name, marginX, cursorY)

    ctx.textAlign = 'right'
    ctx.font = '500 24px ui-monospace, SFMono-Regular, Menlo, monospace'
    ctx.fillStyle = '#403b35'
    ctx.fillText(`${project.stack} · ${project.period}`, rightX, cursorY)
    ctx.textAlign = 'left'

    cursorY += 40
    cursorY = drawWrapped(
      project.description,
      marginX,
      cursorY,
      contentW,
      39,
      '400 27.5px system-ui, -apple-system, "Segoe UI", sans-serif',
      '#23201c',
    )
    cursorY += 22
  })

  cursorY += 14

  const colGap = 68
  const leftColW = Math.floor(contentW * 0.58)
  const rightColX = marginX + leftColW + colGap
  const rightColW = contentW - leftColW - colGap

  ctx.font = '700 26px system-ui, -apple-system, "Segoe UI", sans-serif'
  ctx.fillStyle = '#4c4640'
  ctx.fillText('SKILLS', marginX, cursorY)
  ctx.fillStyle = '#aea596'
  ctx.fillRect(marginX, cursorY + 16, leftColW, 3)

  let skillY = cursorY + 60
  resumeData.skills.forEach((group) => {
    skillY = drawWrapped(
      `${group.category}: ${group.items.join(', ')}`,
      marginX,
      skillY,
      leftColW,
      39,
      '400 27.5px system-ui, -apple-system, "Segoe UI", sans-serif',
      '#23201c',
    )
    skillY += 12
  })

  ctx.font = '700 26px system-ui, -apple-system, "Segoe UI", sans-serif'
  ctx.fillStyle = '#4c4640'
  ctx.fillText('CERTIFICATIONS', rightColX, cursorY)
  ctx.fillStyle = '#aea596'
  ctx.fillRect(rightColX, cursorY + 16, rightColW, 3)

  let eduY = cursorY + 60
  resumeData.education.forEach((edu) => {
    ctx.font = '700 29px system-ui, -apple-system, "Segoe UI", sans-serif'
    ctx.fillStyle = '#110f0d'
    ctx.fillText(edu.school, rightColX, eduY)
    eduY += 36
    eduY = drawWrapped(
      edu.degree,
      rightColX,
      eduY,
      rightColW,
      34,
      '600 26.5px system-ui, -apple-system, "Segoe UI", sans-serif',
      '#23201c',
    )
    eduY += 4
    ctx.font = '500 23.5px ui-monospace, SFMono-Regular, Menlo, monospace'
    ctx.fillStyle = '#403b35'
    ctx.fillText(edu.period, rightColX, eduY)
    eduY += 34
    eduY = drawWrapped(
      edu.details,
      rightColX,
      eduY,
      rightColW,
      33,
      '400 24.5px system-ui, -apple-system, "Segoe UI", sans-serif',
      '#2e2a26',
    )
    eduY += 22
  })

  const map = buildCanvasTexture(canvas, { srgb: true, anisotropy: 16 })
  map.generateMipmaps = true
  map.minFilter = THREE.LinearMipmapLinearFilter
  map.magFilter = THREE.LinearFilter

  return {
    map,
    bumpMap: buildCanvasTexture(bumpC.canvas, { anisotropy: 8 }),
  }
}

/**
 * High-Resolution Bondi Beach Panoramic Photo Texture (/textures/bondi-panorama.jpg)
 * Loaded in SRGBColorSpace with ClampToEdgeWrapping and crisp anisotropy = 16.
 */
export function createBondiPanoramaMaps() {
  const tex = sharedLoader.load(assetUrl('textures/bondi-panorama.webp'), () => {
    notifyTextureLoaded()
  })
  tex.colorSpace = THREE.SRGBColorSpace
  tex.wrapS = THREE.ClampToEdgeWrapping
  tex.wrapT = THREE.ClampToEdgeWrapping
  tex.anisotropy = 16
  tex.minFilter = THREE.LinearMipmapLinearFilter
  tex.magFilter = THREE.LinearFilter
  return { map: tex }
}

/**
 * Crisp high-anisotropy texture loader for framed Coursera certificate PNGs.
 */
export function createCertificateMaps(url) {
  const tex = sharedLoader.load(assetUrl(url), () => {
    notifyTextureLoaded()
  })
  tex.colorSpace = THREE.SRGBColorSpace
  tex.wrapS = THREE.ClampToEdgeWrapping
  tex.wrapT = THREE.ClampToEdgeWrapping
  tex.anisotropy = 16
  tex.minFilter = THREE.LinearMipmapLinearFilter
  tex.magFilter = THREE.LinearFilter
  return { map: tex }
}
