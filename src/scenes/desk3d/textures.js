import * as THREE from 'three'

const textureCache = new Map()

function getCachedTexture(key, factory) {
  if (!textureCache.has(key)) {
    textureCache.set(key, factory())
  }
  return textureCache.get(key)
}

function makeCanvas(width, height) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')
  return { canvas, ctx }
}

function toSRGBTexture(canvas, { repeatX = 1, repeatY = 1, wrap = false } = {}) {
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 4
  if (wrap) {
    texture.wrapS = THREE.RepeatWrapping
    texture.wrapT = THREE.RepeatWrapping
    texture.repeat.set(repeatX, repeatY)
  }
  texture.needsUpdate = true
  return texture
}

/** Warm Scandinavian natural oak grain for the tabletop */
export function getOakTexture() {
  return getCachedTexture('oak', createOakTexture)
}

export function createOakTexture() {
  const { canvas, ctx } = makeCanvas(1024, 512)

  // Warm oak base gradient
  const base = ctx.createLinearGradient(0, 0, 1024, 512)
  base.addColorStop(0, '#d8bc9b')
  base.addColorStop(0.5, '#cfa982')
  base.addColorStop(1, '#c69e76')
  ctx.fillStyle = base
  ctx.fillRect(0, 0, 1024, 512)

  // Soft plank tonal bands
  const planks = [
    { y: 0, h: 128, alpha: 0.03, color: '#8c6239' },
    { y: 128, h: 132, alpha: 0.04, color: '#fff4e4' },
    { y: 260, h: 126, alpha: 0.035, color: '#7a522d' },
    { y: 386, h: 126, alpha: 0.025, color: '#fff3e0' },
  ]
  planks.forEach((p) => {
    ctx.fillStyle = p.color
    ctx.globalAlpha = p.alpha
    ctx.fillRect(0, p.y, 1024, p.h)
  })

  // Organic fine wood grain fibers
  ctx.globalAlpha = 1
  for (let i = 0; i < 190; i += 1) {
    const y = (i / 190) * 512
    const wave = Math.sin(i * 0.43) * 4.5
    const dark = i % 3 === 0
    ctx.strokeStyle = dark
      ? 'rgba(122, 84, 50, 0.085)'
      : 'rgba(255, 244, 226, 0.07)'
    ctx.lineWidth = (i % 4) * 0.65 + 0.6
    ctx.beginPath()
    ctx.moveTo(0, y)
    ctx.bezierCurveTo(320, y + wave, 700, y - wave * 0.8, 1024, y + wave * 0.3)
    ctx.stroke()
  }

  // Subtle plank seams
  ctx.strokeStyle = 'rgba(110, 74, 42, 0.12)'
  ctx.lineWidth = 1.2
  ;[128, 260, 386].forEach((seamY) => {
    ctx.beginPath()
    ctx.moveTo(0, seamY)
    ctx.lineTo(1024, seamY)
    ctx.stroke()
  })

  return toSRGBTexture(canvas, { wrap: true })
}

/** Crisp preview of the Phase 2 warm minimalist architectural macOS wallpaper */
export function getLaptopScreenTexture() {
  return getCachedTexture('laptop-screen', createLaptopScreenTexture)
}

export function createLaptopScreenTexture() {
  const { canvas, ctx } = makeCanvas(1024, 640)

  // Base cream-to-sand-to-terracotta gradient matching Phase 2 warm-arch wallpaper
  const bg = ctx.createLinearGradient(0, 0, 920, 640)
  bg.addColorStop(0, '#f7f1e8')
  bg.addColorStop(0.36, '#ede0d0')
  bg.addColorStop(0.68, '#dfcab5')
  bg.addColorStop(1, '#ccb29b')
  ctx.fillStyle = bg
  ctx.fillRect(0, 0, 1024, 640)

  // Soft diagonal morning sunlight wash
  const wash = ctx.createLinearGradient(0, 0, 650, 640)
  wash.addColorStop(0, 'rgba(255, 250, 242, 0.72)')
  wash.addColorStop(0.55, 'rgba(232, 217, 199, 0.16)')
  wash.addColorStop(1, 'rgba(201, 142, 114, 0)')
  ctx.fillStyle = wash
  ctx.beginPath()
  ctx.moveTo(0, 0)
  ctx.lineTo(640, 0)
  ctx.lineTo(370, 640)
  ctx.lineTo(0, 640)
  ctx.closePath()
  ctx.fill()

  // Architectural curved terracotta alcove on right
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

  // Nested warm inner cream arch
  ctx.fillStyle = 'rgba(248, 243, 236, 0.44)'
  ctx.beginPath()
  ctx.moveTo(666, 640)
  ctx.lineTo(666, 308)
  ctx.arc(852, 308, 186, Math.PI, 0, false)
  ctx.lineTo(1038, 640)
  ctx.closePath()
  ctx.fill()

  // Left stepped architectural plinth
  const plinthGrad = ctx.createLinearGradient(0, 345, 420, 640)
  plinthGrad.addColorStop(0, 'rgba(248, 243, 236, 0.85)')
  plinthGrad.addColorStop(1, 'rgba(232, 217, 199, 0.52)')
  ctx.fillStyle = plinthGrad
  ctx.beginPath()
  ctx.moveTo(0, 440)
  ctx.lineTo(410, 346)
  ctx.lineTo(410, 640)
  ctx.lineTo(0, 640)
  ctx.closePath()
  ctx.fill()

  // Subtle floor shadow triangle
  const floorShadow = ctx.createLinearGradient(200, 640, 1024, 430)
  floorShadow.addColorStop(0, 'rgba(140, 119, 102, 0.22)')
  floorShadow.addColorStop(1, 'rgba(140, 119, 102, 0.04)')
  ctx.fillStyle = floorShadow
  ctx.beginPath()
  ctx.moveTo(205, 640)
  ctx.lineTo(615, 400)
  ctx.lineTo(1024, 502)
  ctx.lineTo(1024, 640)
  ctx.closePath()
  ctx.fill()

  // Slim translucent macOS top MenuBar
  ctx.fillStyle = 'rgba(255, 255, 255, 0.68)'
  ctx.fillRect(0, 0, 1024, 24)
  ctx.fillStyle = 'rgba(41, 37, 36, 0.1)'
  ctx.fillRect(0, 24, 1024, 1)

  // Left menu bar text dots
  ctx.fillStyle = 'rgba(28, 25, 23, 0.78)'
  ctx.beginPath()
  ctx.roundRect(16, 8, 8, 8, 2)
  ctx.fill()
  ctx.fillRect(34, 9, 36, 6)
  ctx.fillStyle = 'rgba(28, 25, 23, 0.42)'
  ;[84, 116, 148, 182, 224].forEach((x) => {
    ctx.fillRect(x, 10, 22, 4.5)
  })
  // Right clock bar
  ctx.fillStyle = 'rgba(28, 25, 23, 0.65)'
  ctx.fillRect(928, 9.5, 76, 5)

  // Three subtle right-side desktop icons (Resume, About, Trash)
  ;[66, 134, 202].forEach((y, idx) => {
    ctx.fillStyle = idx === 0 ? 'rgba(255, 255, 255, 0.92)' : 'rgba(248, 243, 236, 0.85)'
    ctx.beginPath()
    ctx.roundRect(956, y, 36, 36, 8)
    ctx.fill()
    ctx.fillStyle = 'rgba(255, 255, 255, 0.85)'
    ctx.fillRect(960, y + 42, 28, 4)
  })

  // Frosted floating Dock pill at bottom center
  ctx.fillStyle = 'rgba(255, 255, 255, 0.56)'
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.75)'
  ctx.lineWidth = 1.5
  ctx.beginPath()
  ctx.roundRect(326, 574, 372, 48, 14)
  ctx.fill()
  ctx.stroke()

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
    const x = 344 + i * 47 + extraGap
    ctx.fillStyle = col
    ctx.beginPath()
    ctx.roundRect(x, 583, 32, 30, 8)
    ctx.fill()
  })

  return toSRGBTexture(canvas)
}

/** Crisp cream printed resume sheet texture */
export function getResumePaperTexture() {
  return getCachedTexture('resume-paper', createResumePaperTexture)
}

export function createResumePaperTexture() {
  const { canvas, ctx } = makeCanvas(512, 660)

  ctx.fillStyle = '#faf6ef'
  ctx.fillRect(0, 0, 512, 660)

  // Subtle paper fiber grain
  for (let i = 0; i < 650; i += 1) {
    const x = (i * 97) % 512
    const y = (i * 53) % 660
    ctx.fillStyle = i % 2 === 0 ? 'rgba(130, 112, 94, 0.035)' : 'rgba(255,255,255,0.08)'
    ctx.fillRect(x, y, 2, 2)
  }

  // Name & header rule
  ctx.fillStyle = '#292524'
  ctx.fillRect(46, 56, 195, 18)
  ctx.fillStyle = '#9a5b3f'
  ctx.fillRect(46, 84, 245, 8)
  ctx.fillStyle = '#78716c'
  ctx.fillRect(352, 60, 112, 6)
  ctx.fillRect(366, 74, 98, 6)
  ctx.fillRect(344, 88, 120, 6)

  ctx.fillStyle = '#292524'
  ctx.fillRect(46, 112, 420, 2.5)

  // Section helper
  const drawSection = (startY, titleW, lines) => {
    ctx.fillStyle = '#9a5b3f'
    ctx.fillRect(46, startY, titleW, 7)
    ctx.fillStyle = '#e7dfd4'
    ctx.fillRect(46, startY + 14, 420, 1.5)

    let y = startY + 28
    lines.forEach((line) => {
      if (line.heading) {
        ctx.fillStyle = '#292524'
        ctx.fillRect(46, y, line.w, 8)
        ctx.fillStyle = '#a8a29e'
        ctx.fillRect(386, y + 1, 80, 6)
        y += 18
      } else {
        ctx.fillStyle = '#78716c'
        ctx.fillRect(58, y, line.w, 5.5)
        y += 13
      }
    })
  }

  drawSection(134, 72, [
    { w: 392 },
    { w: 374 },
    { w: 310 },
  ])

  drawSection(216, 94, [
    { heading: true, w: 190 },
    { w: 396 },
    { w: 378 },
    { w: 342 },
    { heading: true, w: 170 },
    { w: 390 },
    { w: 364 },
  ])

  drawSection(392, 118, [
    { heading: true, w: 150 },
    { w: 382 },
    { heading: true, w: 165 },
    { w: 356 },
  ])

  drawSection(520, 66, [
    { w: 380 },
    { w: 350 },
    { w: 295 },
  ])

  return toSRGBTexture(canvas)
}

/** Minimalist matte clue card face texture */
export function getClueCardTexture() {
  return getCachedTexture('clue-card', createClueCardTexture)
}

export function createClueCardTexture() {
  const { canvas, ctx } = makeCanvas(512, 680)

  ctx.fillStyle = '#f6efe5'
  ctx.fillRect(0, 0, 512, 680)

  // Hairline architectural border inset
  ctx.strokeStyle = 'rgba(130, 108, 88, 0.28)'
  ctx.lineWidth = 3
  ctx.strokeRect(26, 26, 460, 628)

  // Muted terracotta top accent strip
  ctx.fillStyle = '#c48668'
  ctx.fillRect(52, 58, 96, 8)

  // Minimal card index typography
  ctx.fillStyle = '#786b5e'
  ctx.font = '600 26px ui-monospace, SFMono-Regular, Menlo, monospace'
  ctx.fillText('01 / 05', 52, 118)

  ctx.fillStyle = '#2c2622'
  ctx.font = '600 40px system-ui, -apple-system, sans-serif'
  ctx.fillText('CLUE', 52, 224)
  ctx.fillText('DECK', 52, 272)

  // Subtle line marks
  ctx.fillStyle = 'rgba(120, 107, 94, 0.4)'
  ctx.fillRect(52, 326, 320, 7)
  ctx.fillRect(52, 348, 265, 7)
  ctx.fillRect(52, 370, 290, 7)

  // Minimal geometric arch motif at bottom
  ctx.strokeStyle = 'rgba(166, 134, 108, 0.55)'
  ctx.lineWidth = 4
  ctx.beginPath()
  ctx.moveTo(212, 584)
  ctx.lineTo(212, 520)
  ctx.arc(256, 520, 44, Math.PI, 0, false)
  ctx.lineTo(300, 584)
  ctx.stroke()

  return toSRGBTexture(canvas)
}

/** Soft sunlit daylight sky texture for the recessed architectural window */
export function getWindowSkyTexture(timeOfDay = 'morning') {
  return getCachedTexture(`window-sky:${timeOfDay}`, () =>
    createWindowSkyTexture(timeOfDay),
  )
}

export function createWindowSkyTexture(timeOfDay = 'morning') {
  const { canvas, ctx } = makeCanvas(512, 512)

  const palettes = {
    morning: ['#c8ddf0', '#e3edf5', '#f6efe4', '#fbe7cd'],
    goldenHour: ['#d2dce8', '#eadcd0', '#f4d6bc', '#efc29b'],
    night: ['#1c2942', '#263858', '#33486b', '#41577a'],
  }
  const stops = palettes[timeOfDay] || palettes.morning

  const sky = ctx.createLinearGradient(0, 0, 0, 512)
  sky.addColorStop(0, stops[0])
  sky.addColorStop(0.38, stops[1])
  sky.addColorStop(0.75, stops[2])
  sky.addColorStop(1, stops[3])
  ctx.fillStyle = sky
  ctx.fillRect(0, 0, 512, 512)

  // Soft warm sunlit bloom
  const bloomX = timeOfDay === 'night' ? 140 : 355
  const bloomY = timeOfDay === 'night' ? 135 : 190
  const sunGlow = ctx.createRadialGradient(bloomX, bloomY, 12, bloomX, bloomY, 210)
  if (timeOfDay === 'night') {
    sunGlow.addColorStop(0, 'rgba(226, 232, 240, 0.55)')
    sunGlow.addColorStop(1, 'rgba(226, 232, 240, 0)')
  } else {
    sunGlow.addColorStop(0, 'rgba(255, 250, 235, 0.92)')
    sunGlow.addColorStop(0.4, 'rgba(255, 237, 208, 0.45)')
    sunGlow.addColorStop(1, 'rgba(255, 237, 208, 0)')
  }
  ctx.fillStyle = sunGlow
  ctx.fillRect(0, 0, 512, 512)

  // Soft painterly cloud bands
  ctx.fillStyle =
    timeOfDay === 'night'
      ? 'rgba(148, 163, 184, 0.14)'
      : 'rgba(255, 252, 246, 0.52)'
  const clouds = [
    [130, 170, 120, 24],
    [180, 158, 76, 20],
    [375, 255, 130, 26],
    [325, 246, 80, 18],
    [220, 345, 145, 22],
  ]
  clouds.forEach(([cx, cy, rx, ry]) => {
    ctx.beginPath()
    ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2)
    ctx.fill()
  })

  return toSRGBTexture(canvas, { wrap: true })
}
