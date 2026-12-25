import { useEffect, useMemo } from 'react'
import * as THREE from 'three'
import { resumeData } from '../../data/resumeData'

// Reference-counted texture registry so both local PBR files and procedural textures
// are memoized, StrictMode-safe, and properly disposed on unmount.
const registry = new Map()
const sharedLoader = new THREE.TextureLoader()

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
  const tex = sharedLoader.load(url)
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
  return {
    map: loadImageTexture(
      '/textures/white_planks_clean_1k/white_planks_clean_diff_1k.jpg',
      { srgb: true, repeatX: 3.2, repeatY: 2.0 },
    ),
  }
}

export function createCherryWoodDeskMaps() {
  return {
    map: loadImageTexture(
      '/textures/lacquered_cherry_wood_1k/lacquered_cherry_wood_diff_1k.jpg',
      { srgb: true, repeatX: 2.0, repeatY: 1.0 },
    ),
  }
}

export function createDenimMatMaps() {
  return {
    map: loadImageTexture(
      '/textures/denim_fabric_05_1k/denim_fabric_05_diff_1k.jpg',
      { srgb: true, repeatX: 2.6, repeatY: 1.5 },
    ),
  }
}

export function createLaptopMetalMaps() {
  return {
    map: loadImageTexture('/textures/Metal009_1K-PNG/Metal009_1K-PNG_Color.png', {
      srgb: true,
      repeatX: 1.5,
      repeatY: 1.5,
    }),
    normalMap: loadImageTexture(
      '/textures/Metal009_1K-PNG/Metal009_1K-PNG_NormalGL.png',
      { srgb: false, repeatX: 1.5, repeatY: 1.5 },
    ),
    roughnessMap: loadImageTexture(
      '/textures/Metal009_1K-PNG/Metal009_1K-PNG_Roughness.png',
      { srgb: false, repeatX: 1.5, repeatY: 1.5 },
    ),
    metalnessMap: loadImageTexture(
      '/textures/Metal009_1K-PNG/Metal009_1K-PNG_Metalness.png',
      { srgb: false, repeatX: 1.5, repeatY: 1.5 },
    ),
  }
}

export function createPorcelainMugMaps() {
  return {
    map: loadImageTexture(
      '/textures/Porcelain001_1K-PNG/Porcelain001_1K-PNG_Color.png',
      { srgb: true, repeatX: 1.2, repeatY: 1.2 },
    ),
    normalMap: loadImageTexture(
      '/textures/Porcelain001_1K-PNG/Porcelain001_1K-PNG_NormalGL.png',
      { srgb: false, repeatX: 1.2, repeatY: 1.2 },
    ),
    roughnessMap: loadImageTexture(
      '/textures/Porcelain001_1K-PNG/Porcelain001_1K-PNG_Roughness.png',
      { srgb: false, repeatX: 1.2, repeatY: 1.2 },
    ),
  }
}

export function createSmokeVeneerWindowMaps() {
  return {
    map: loadImageTexture(
      '/textures/smoke_speckled_veneer_1k/smoke_speckled_veneer_diff_1k.jpg',
      { srgb: true, repeatX: 1.5, repeatY: 1.5 },
    ),
    aoMap: loadImageTexture(
      '/textures/smoke_speckled_veneer_1k/smoke_speckled_veneer_ao_1k.jpg',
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
 * Laptop Screen Preview (shown while lid is resting/peeking open before OS mounts)
 */
export function createLaptopScreenMaps() {
  const { canvas, ctx } = makeCanvas(1024, 640)

  const bg = ctx.createLinearGradient(0, 0, 920, 640)
  bg.addColorStop(0, '#f7f1e8')
  bg.addColorStop(0.36, '#ede0d0')
  bg.addColorStop(0.68, '#dfcab5')
  bg.addColorStop(1, '#ccb29b')
  ctx.fillStyle = bg
  ctx.fillRect(0, 0, 1024, 640)

  const archGrad = ctx.createLinearGradient(610, 70, 1024, 640)
  archGrad.addColorStop(0, 'rgba(201, 142, 114, 0.56)')
  archGrad.addColorStop(1, 'rgba(166, 147, 130, 0.44)')
  ctx.fillStyle = archGrad
  ctx.beginPath()
  ctx.moveTo(615, 640)
  ctx.lineTo(615, 285)
  ctx.arc(852, 285, 237, Math.PI, 0, false)
  ctx.lineTo(1089, 640)
  ctx.closePath()
  ctx.fill()

  ctx.fillStyle = 'rgba(248, 243, 236, 0.44)'
  ctx.beginPath()
  ctx.moveTo(666, 640)
  ctx.lineTo(666, 308)
  ctx.arc(852, 308, 186, Math.PI, 0, false)
  ctx.lineTo(1038, 640)
  ctx.closePath()
  ctx.fill()

  ctx.fillStyle = 'rgba(255, 255, 255, 0.68)'
  ctx.fillRect(0, 0, 1024, 24)
  ctx.fillStyle = 'rgba(28, 25, 23, 0.78)'
  ctx.fillRect(34, 9, 36, 6)
  ctx.fillStyle = 'rgba(28, 25, 23, 0.62)'
  ctx.fillRect(928, 9.5, 76, 5)

  ;[66, 134, 202].forEach((y) => {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.88)'
    ctx.beginPath()
    ctx.roundRect(956, y, 36, 36, 8)
    ctx.fill()
  })

  ctx.fillStyle = 'rgba(255, 255, 255, 0.58)'
  ctx.beginPath()
  ctx.roundRect(326, 574, 372, 48, 14)
  ctx.fill()

  const dockColors = [
    '#cfe4f3',
    '#f0dec9',
    '#f5e8ca',
    '#3b3633',
    '#e8cbc2',
    '#dcd7d0',
    '#e0dbd4',
  ]
  dockColors.forEach((col, i) => {
    const extraGap = i === 6 ? 12 : 0
    ctx.fillStyle = col
    ctx.beginPath()
    ctx.roundRect(344 + i * 47 + extraGap, 583, 32, 30, 8)
    ctx.fill()
  })

  return { map: buildCanvasTexture(canvas, { srgb: true, anisotropy: 8 }) }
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

  const paperGrad = ctx.createLinearGradient(0, 0, W, H)
  paperGrad.addColorStop(0, '#f9f5ed')
  paperGrad.addColorStop(0.55, '#f5f0e6')
  paperGrad.addColorStop(1, '#f0e9dc')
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
      ? 'rgba(130, 114, 94, 0.032)'
      : 'rgba(255, 253, 248, 0.08)'
    ctx.fillRect(x, y, len, 2)
  }

  for (let i = 0; i < 3600; i += 1) {
    const x = Math.floor(seededNoise(i * 13) * 512)
    const y = Math.floor(seededNoise(i * 13 + 1) * 724)
    bumpC.ctx.fillStyle = i % 2 === 0 ? 'rgb(144,144,144)' : 'rgb(112,112,112)'
    bumpC.ctx.fillRect(x, y, 2, 2)
  }

  // Generous top-left margin so the miniature corner paperclip never overlaps the name
  const marginX = 176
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
    ctx.fillStyle = '#78716c'
    ctx.fillText(label.toUpperCase(), marginX, y)
    ctx.fillStyle = '#d8d0c4'
    ctx.fillRect(marginX, y + 16, contentW, 3)
    return y + 60
  }

  let cursorY = 230
  ctx.textBaseline = 'alphabetic'
  ctx.textAlign = 'left'

  ctx.font = '700 82px Georgia, "Times New Roman", serif'
  ctx.fillStyle = '#1c1917'
  ctx.fillText(resumeData.name, marginX, cursorY)

  ctx.font = '500 35px system-ui, -apple-system, "Segoe UI", sans-serif'
  ctx.fillStyle = '#8e5338'
  ctx.fillText(resumeData.role, marginX, cursorY + 50)

  ctx.textAlign = 'right'
  ctx.font = '400 27px system-ui, -apple-system, "Segoe UI", sans-serif'
  ctx.fillStyle = '#57534e'
  ctx.fillText(resumeData.location, rightX, cursorY - 34)
  ctx.fillText(resumeData.contact.email, rightX, cursorY + 6)
  ctx.fillText(
    `${resumeData.contact.website}  ·  ${resumeData.contact.github}`,
    rightX,
    cursorY + 46,
  )
  ctx.textAlign = 'left'

  ctx.fillStyle = '#292524'
  ctx.fillRect(marginX, cursorY + 84, contentW, 6)
  cursorY += 152

  cursorY = drawSectionHeading('Profile', cursorY)
  cursorY = drawWrapped(
    resumeData.summary,
    marginX,
    cursorY,
    contentW,
    45,
    '400 30px system-ui, -apple-system, "Segoe UI", sans-serif',
    '#44403c',
  )
  cursorY += 32

  cursorY = drawSectionHeading('Experience', cursorY)
  resumeData.experience.forEach((job) => {
    ctx.font = '700 33px system-ui, -apple-system, "Segoe UI", sans-serif'
    ctx.fillStyle = '#1c1917'
    ctx.fillText(job.role, marginX, cursorY)

    const roleWidth = ctx.measureText(job.role).width
    ctx.font = '600 33px system-ui, -apple-system, "Segoe UI", sans-serif'
    ctx.fillStyle = '#8e5338'
    ctx.fillText(`  ·  ${job.company}`, marginX + roleWidth, cursorY)

    ctx.textAlign = 'right'
    ctx.font = '500 26px ui-monospace, SFMono-Regular, Menlo, monospace'
    ctx.fillStyle = '#78716c'
    ctx.fillText(`${job.period} · ${job.location}`, rightX, cursorY)
    ctx.textAlign = 'left'

    cursorY += 44
    job.highlights.forEach((bullet) => {
      ctx.fillStyle = '#9a5b3f'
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
        '#44403c',
      )
      cursorY += 5
    })
    cursorY += 24
  })

  cursorY += 12

  cursorY = drawSectionHeading('Selected Projects', cursorY)
  resumeData.projects.forEach((project) => {
    ctx.font = '700 31px system-ui, -apple-system, "Segoe UI", sans-serif'
    ctx.fillStyle = '#1c1917'
    ctx.fillText(project.name, marginX, cursorY)

    ctx.textAlign = 'right'
    ctx.font = '500 24px ui-monospace, SFMono-Regular, Menlo, monospace'
    ctx.fillStyle = '#78716c'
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
      '#44403c',
    )
    cursorY += 22
  })

  cursorY += 14

  const colGap = 68
  const leftColW = Math.floor(contentW * 0.58)
  const rightColX = marginX + leftColW + colGap
  const rightColW = contentW - leftColW - colGap

  ctx.font = '700 26px system-ui, -apple-system, "Segoe UI", sans-serif'
  ctx.fillStyle = '#78716c'
  ctx.fillText('SKILLS', marginX, cursorY)
  ctx.fillStyle = '#d8d0c4'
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
      '#44403c',
    )
    skillY += 12
  })

  ctx.font = '700 26px system-ui, -apple-system, "Segoe UI", sans-serif'
  ctx.fillStyle = '#78716c'
  ctx.fillText('EDUCATION', rightColX, cursorY)
  ctx.fillStyle = '#d8d0c4'
  ctx.fillRect(rightColX, cursorY + 16, rightColW, 3)

  let eduY = cursorY + 60
  resumeData.education.forEach((edu) => {
    ctx.font = '700 30px system-ui, -apple-system, "Segoe UI", sans-serif'
    ctx.fillStyle = '#1c1917'
    ctx.fillText(edu.school, rightColX, eduY)
    eduY += 38
    ctx.font = '500 27.5px system-ui, -apple-system, "Segoe UI", sans-serif'
    ctx.fillStyle = '#44403c'
    ctx.fillText(edu.degree, rightColX, eduY)
    eduY += 34
    ctx.font = '500 24.5px ui-monospace, SFMono-Regular, Menlo, monospace'
    ctx.fillStyle = '#78716c'
    ctx.fillText(edu.period, rightColX, eduY)
    eduY += 36
    eduY = drawWrapped(
      edu.details,
      rightColX,
      eduY,
      rightColW,
      35,
      '400 25.5px system-ui, -apple-system, "Segoe UI", sans-serif',
      '#57534e',
    )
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
 * Procedural City of London Building Facade & Warm Lit-Window Emissive Maps
 */
export function createLondonFacadeMaps() {
  const w = 256
  const h = 512
  const colorC = makeCanvas(w, h)
  const emissiveC = makeCanvas(w, h)

  colorC.ctx.fillStyle = '#5f6773'
  colorC.ctx.fillRect(0, 0, w, h)
  emissiveC.ctx.fillStyle = '#000000'
  emissiveC.ctx.fillRect(0, 0, w, h)

  const cols = 10
  const rows = 26
  const cellW = w / cols
  const cellH = h / rows

  for (let r = 1; r < rows - 1; r += 1) {
    const floorBandLit = seededNoise(r * 13) > 0.42
    for (let c = 0; c < cols; c += 1) {
      const n = seededNoise(r * 31 + c * 17)
      const x = c * cellW + 4
      const y = r * cellH + 4
      const rw = cellW - 8
      const rh = cellH - 8

      colorC.ctx.fillStyle = n > 0.5 ? '#46505e' : '#3a4350'
      colorC.ctx.fillRect(x, y, rw, rh)

      if (floorBandLit && n > 0.48) {
        emissiveC.ctx.fillStyle =
          n > 0.82 ? '#fff0cc' : n > 0.65 ? '#ffd699' : '#f2bd78'
        emissiveC.ctx.fillRect(x + 1, y + 1, rw - 2, rh - 2)
      }
    }
  }

  return {
    map: buildCanvasTexture(colorC.canvas, { srgb: true, wrap: true }),
    emissiveMap: buildCanvasTexture(emissiveC.canvas, { srgb: true, wrap: true }),
  }
}

/**
 * 30 St Mary Axe (The Gherkin) Diagrid & Spiral Window Emissive Maps
 */
export function createGherkinDiagridMaps() {
  const w = 512
  const h = 512
  const colorC = makeCanvas(w, h)
  const emissiveC = makeCanvas(w, h)

  colorC.ctx.fillStyle = '#536270'
  colorC.ctx.fillRect(0, 0, w, h)
  emissiveC.ctx.fillStyle = '#000000'
  emissiveC.ctx.fillRect(0, 0, w, h)

  colorC.ctx.strokeStyle = '#2d3742'
  colorC.ctx.lineWidth = 18
  for (let i = -2; i < 6; i += 1) {
    colorC.ctx.beginPath()
    colorC.ctx.moveTo(i * 128, 0)
    colorC.ctx.lineTo(i * 128 + 320, h)
    colorC.ctx.stroke()
  }

  colorC.ctx.strokeStyle = 'rgba(210, 222, 232, 0.35)'
  colorC.ctx.lineWidth = 2.2
  for (let i = -8; i < 16; i += 1) {
    colorC.ctx.beginPath()
    colorC.ctx.moveTo(i * 36, 0)
    colorC.ctx.lineTo(i * 36 + 260, h)
    colorC.ctx.stroke()

    colorC.ctx.beginPath()
    colorC.ctx.moveTo(i * 36, 0)
    colorC.ctx.lineTo(i * 36 - 260, h)
    colorC.ctx.stroke()
  }

  for (let r = 2; r < 22; r += 1) {
    for (let c = 0; c < 18; c += 1) {
      const n = seededNoise(r * 41 + c * 19)
      if (n > 0.56) {
        emissiveC.ctx.fillStyle = n > 0.8 ? '#ffe7ba' : '#f5c782'
        emissiveC.ctx.fillRect(c * 28 + 6, r * 22 + 5, 16, 10)
      }
    }
  }

  return {
    map: buildCanvasTexture(colorC.canvas, { srgb: true, wrap: true }),
    emissiveMap: buildCanvasTexture(emissiveC.canvas, { srgb: true, wrap: true }),
  }
}
