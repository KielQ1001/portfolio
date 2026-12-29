import { Suspense, useEffect, useMemo, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { CERTIFICATES } from '../../data/certificates'
import BakedStudioScene from './BakedStudioScene'
import BondiCoastline from './BondiCoastline'
import CameraRig from './CameraRig'
import CertificateFrameProp from './CertificateFrameProp'
import { PenProp, WallClockProp } from './DeskProps'
import LaptopProp from './LaptopProp'
import { subscribeTextureLoad } from './materials'
import ResumeProp from './ResumeProp'
import WindowProp from './WindowProp'

const DYNAMIC_LIGHT_PRESETS = {
  morning: { sky: '#ffe6cb', ground: '#6b5647', hemi: 1.05, env: 0.2 },
  day: { sky: '#eef5fc', ground: '#6f5c4c', hemi: 1.25, env: 0.22 },
  golden: { sky: '#ffc78e', ground: '#564133', hemi: 0.92, env: 0.18 },
  night: { sky: '#6f89b8', ground: '#3d2c1e', hemi: 0.3, env: 0.11 },
}

function getDynamicTarget(lighting) {
  const w = lighting.shaderWeights || { morning: 0, day: 1, golden: 0, night: 0 }
  const hemi =
    w.morning * DYNAMIC_LIGHT_PRESETS.morning.hemi +
    w.day * DYNAMIC_LIGHT_PRESETS.day.hemi +
    w.golden * DYNAMIC_LIGHT_PRESETS.golden.hemi +
    w.night * DYNAMIC_LIGHT_PRESETS.night.hemi
  const env =
    w.morning * DYNAMIC_LIGHT_PRESETS.morning.env +
    w.day * DYNAMIC_LIGHT_PRESETS.day.env +
    w.golden * DYNAMIC_LIGHT_PRESETS.golden.env +
    w.night * DYNAMIC_LIGHT_PRESETS.night.env
  return { hemi, env }
}

/**
 * Generates a single lightweight procedural RoomEnvironment PMREM once on mount
 * (disposed on unmount) and smoothly drives a single shadow-free HemisphereLight
 * so dynamic non-baked items (laptop, resume, pen, clock hands) blend naturally
 * across Morning, Day, Golden, and Night with zero shadow maps or post-processing.
 */
function DynamicEnvironmentAndFill({ lighting, isWebGLFrozen }) {
  const get = useThree((s) => s.get)
  const hemiRef = useRef(null)

  const targetSky = useMemo(() => new THREE.Color(), [])
  const targetGround = useMemo(() => new THREE.Color(), [])

  useEffect(() => {
    const { gl, scene, invalidate } = get()
    const pmrem = new THREE.PMREMGenerator(gl)
    const roomEnv = new RoomEnvironment()
    const envRT = pmrem.fromScene(roomEnv, 0.04)
    const prevEnv = scene.environment
    scene.environment = envRT.texture
    scene.environmentIntensity = getDynamicTarget(lighting).env
    invalidate()

    return () => {
      scene.environment = prevEnv
      envRT.dispose()
      roomEnv.dispose()
      pmrem.dispose()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [get])

  useFrame((state, rawDelta) => {
    if (isWebGLFrozen) return
    const delta = Math.min(rawDelta, 0.05)
    const { hemi, env } = getDynamicTarget(lighting)
    let moving = false

    const targetScene = state.scene
    const envDiff = Math.abs((targetScene.environmentIntensity ?? 0.2) - env)
    if (envDiff > 0.001) {
      targetScene.environmentIntensity = THREE.MathUtils.damp(
        targetScene.environmentIntensity ?? 0.2,
        env,
        5.2,
        delta,
      )
      moving = true
    } else if (envDiff > 0) {
      targetScene.environmentIntensity = env
    }

    if (hemiRef.current) {
      const hDiff = Math.abs(hemiRef.current.intensity - hemi)
      if (hDiff > 0.001) {
        hemiRef.current.intensity = THREE.MathUtils.damp(
          hemiRef.current.intensity,
          hemi,
          5.2,
          delta,
        )
        moving = true
      } else if (hDiff > 0) {
        hemiRef.current.intensity = hemi
      }

      targetSky.set(lighting.hemiSky || '#eef5fb')
      targetGround.set(lighting.isLampOn ? '#5c3f28' : lighting.hemiGround || '#6e5a49')
      const cDiff =
        Math.abs(hemiRef.current.color.r - targetSky.r) +
        Math.abs(hemiRef.current.color.g - targetSky.g) +
        Math.abs(hemiRef.current.color.b - targetSky.b) +
        Math.abs(hemiRef.current.groundColor.r - targetGround.r) +
        Math.abs(hemiRef.current.groundColor.g - targetGround.g) +
        Math.abs(hemiRef.current.groundColor.b - targetGround.b)
      if (cDiff > 0.004) {
        const alpha = 1 - Math.exp(-5.2 * delta)
        hemiRef.current.color.lerp(targetSky, alpha)
        hemiRef.current.groundColor.lerp(targetGround, alpha)
        moving = true
      } else if (cDiff > 0) {
        hemiRef.current.color.copy(targetSky)
        hemiRef.current.groundColor.copy(targetGround)
      }
    }

    if (moving) {
      state.invalidate()
    }
  })

  return (
    <hemisphereLight
      ref={hemiRef}
      args={[
        lighting.hemiSky || '#eef5fb',
        lighting.isLampOn ? '#5c3f28' : lighting.hemiGround || '#6e5a49',
        getDynamicTarget(lighting).hemi,
      ]}
    />
  )
}

/**
 * Fires once Suspense finishes loading the 3 consolidated GLBs:
 * triggers an immediate frame, exposes lightweight render stats, and fades out the inline loader.
 */
function SceneReadyTrigger() {
  const get = useThree((s) => s.get)

  useEffect(() => {
    const raf = window.requestAnimationFrame(() => {
      const { gl, invalidate } = get()
      invalidate()
      window.__PORTFOLIO_RENDER_STATS__ = () => ({
        calls: gl.info.render.calls,
        triangles: gl.info.render.triangles,
        geometries: gl.info.memory.geometries,
        textures: gl.info.memory.textures,
      })
      const loader = document.getElementById('initial-loader')
      if (loader) {
        loader.classList.add('is-ready')
        window.setTimeout(() => loader.remove(), 380)
      }
    })
    return () => {
      window.cancelAnimationFrame(raf)
      delete window.__PORTFOLIO_RENDER_STATS__
    }
  }, [get])

  return null
}

/**
 * Coordinates on-demand rendering (`frameloop="demand"`):
 * - Re-renders on scene/lighting/hover/scroll transitions and viewport resize.
 * - Triggers pointermove invalidation ONLY for subtle desk/window/paper parallax (never inside Windows 11).
 */
function DemandController({
  cameraGoal,
  hoveredTarget,
  lighting,
  isLaptopOpen,
  laptopPhase,
  isResumePickedUp,
  activeCertificateId,
  resumeZoom,
  resumeScroll,
  isWebGLFrozen,
}) {
  const get = useThree((s) => s.get)

  useEffect(() => {
    if (isWebGLFrozen) return
    get().invalidate()
  }, [
    get,
    isWebGLFrozen,
    lighting.modeId,
    lighting.effectiveHour,
    lighting.isLampOn,
    cameraGoal,
    hoveredTarget,
    isLaptopOpen,
    laptopPhase,
    isResumePickedUp,
    activeCertificateId,
    resumeZoom,
    resumeScroll,
  ])

  useEffect(() => {
    return subscribeTextureLoad(() => {
      if (!isWebGLFrozen) {
        get().invalidate()
      }
    })
  }, [get, isWebGLFrozen])

  useEffect(() => {
    const onResize = () => get().invalidate()
    window.addEventListener('resize', onResize, { passive: true })
    return () => window.removeEventListener('resize', onResize)
  }, [get])

  useEffect(() => {
    if (isWebGLFrozen || cameraGoal === 'contact' || cameraGoal === 'laptop') {
      return undefined
    }
    const { gl, invalidate } = get()
    const dom = gl.domElement
    const onPointerMove = () => invalidate()
    dom.addEventListener('pointermove', onPointerMove, { passive: true })
    return () => dom.removeEventListener('pointermove', onPointerMove)
  }, [get, isWebGLFrozen, cameraGoal])

  return null
}

export default function DeskCanvas({
  cameraGoal,
  hoveredTarget,
  lighting,
  interactive,
  isLaptopOpen,
  laptopPhase,
  isResumePickedUp,
  activeCertificateId,
  resumeZoom,
  resumeScroll,
  onLaptopSettled,
  onUpdateScreenRect,
  onHoverChange,
  onSelectProp,
  onPutDownResume,
  onToggleResumeZoom,
  onCycleLighting,
}) {
  // Freeze WebGL completely once the laptop camera has settled and MSI boot finished
  const isWebGLFrozen = laptopPhase === 'ready'

  return (
    <Canvas
      frameloop="demand"
      shadows={false}
      dpr={[1, 1.5]}
      camera={{ position: [0, 1.66, 3.42], fov: 36, near: 0.1, far: 160 }}
      gl={{
        antialias: true,
        powerPreference: 'high-performance',
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.0,
      }}
      onPointerMissed={() => {
        onHoverChange?.(null)
        if (isResumePickedUp || activeCertificateId) {
          onPutDownResume?.()
        }
      }}
      className="h-full w-full"
    >
      <color attach="background" args={[lighting.skyHorizon]} />

      <DemandController
        cameraGoal={cameraGoal}
        hoveredTarget={hoveredTarget}
        lighting={lighting}
        isLaptopOpen={isLaptopOpen}
        laptopPhase={laptopPhase}
        isResumePickedUp={isResumePickedUp}
        activeCertificateId={activeCertificateId}
        resumeZoom={resumeZoom}
        resumeScroll={resumeScroll}
        isWebGLFrozen={isWebGLFrozen}
      />

      {/* Lightweight RoomEnvironment PMREM + single shadow-free HemisphereLight for dynamic items */}
      <DynamicEnvironmentAndFill
        lighting={lighting}
        isWebGLFrozen={isWebGLFrozen}
      />

      {/* Art-directed Camera Rig (no OrbitControls) */}
      <CameraRig cameraGoal={cameraGoal} isWebGLFrozen={isWebGLFrozen} />

      <Suspense fallback={null}>
        <SceneReadyTrigger />

        <BondiCoastline lighting={lighting} isWebGLFrozen={isWebGLFrozen} />

        {/* Consolidated Blender-baked static room & props with UV1 dual-lightmap blending */}
        <BakedStudioScene lighting={lighting} isWebGLFrozen={isWebGLFrozen} />

        {/* Realistic zero-transmission window glass + 2-triangle interactive window hitbox */}
        <WindowProp
          lighting={lighting}
          isWebGLFrozen={isWebGLFrozen}
          onHoverChange={onHoverChange}
          onSelect={onSelectProp}
          interactive={interactive}
        />

        {/* Dynamic Framed Coursera Certificates (single instance — lifts off wall with zero duplication) */}
        {CERTIFICATES.map((cert) => (
          <CertificateFrameProp
            key={cert.id}
            cert={cert}
            lighting={lighting}
            isHovered={hoveredTarget === cert.id}
            isPickedUp={activeCertificateId === cert.id}
            isZoomed={activeCertificateId === cert.id && resumeZoom}
            scrollOffset={resumeScroll}
            isNightPhase={lighting.isNightPhase}
            isWebGLFrozen={isWebGLFrozen}
            onHoverChange={onHoverChange}
            onSelect={onSelectProp}
            onPutBack={onPutDownResume}
            onToggleZoom={onToggleResumeZoom}
            interactive={interactive}
          />
        ))}

        {/* Dynamic Clock Hands + 12-triangle Time-of-Day Hitbox */}
        <WallClockProp
          effectiveHour={lighting.effectiveHour}
          isHovered={hoveredTarget === 'clock'}
          isWebGLFrozen={isWebGLFrozen}
          onHoverChange={onHoverChange}
          onCycleLighting={onCycleLighting}
          interactive={interactive}
        />

        {/* Interactive Executive Pen + 12-triangle Contact Card Hitbox */}
        <PenProp
          isHovered={hoveredTarget === 'contact'}
          isWebGLFrozen={isWebGLFrozen}
          onHoverChange={onHoverChange}
          onSelect={onSelectProp}
          interactive={interactive}
        />

        {/* Hinged 3D Laptop (assets/scene/laptop.glb) */}
        <LaptopProp
          isHovered={hoveredTarget === 'laptop'}
          isOpen={isLaptopOpen}
          laptopPhase={laptopPhase}
          isWebGLFrozen={isWebGLFrozen}
          onLaptopSettled={onLaptopSettled}
          onUpdateScreenRect={onUpdateScreenRect}
          onHoverChange={onHoverChange}
          onSelect={onSelectProp}
          interactive={interactive}
        />

        {/* Liftable Cotton Resume Stack */}
        <ResumeProp
          isHovered={hoveredTarget === 'resume'}
          isPickedUp={isResumePickedUp}
          isZoomed={resumeZoom}
          scrollOffset={resumeScroll}
          isNightPhase={lighting.isNightPhase}
          isWebGLFrozen={isWebGLFrozen}
          onHoverChange={onHoverChange}
          onSelect={onSelectProp}
          onPutDown={onPutDownResume}
          onToggleZoom={onToggleResumeZoom}
          interactive={interactive}
        />
      </Suspense>
    </Canvas>
  )
}
