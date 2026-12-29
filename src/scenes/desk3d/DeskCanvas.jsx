import { Suspense, useEffect } from 'react'
import { Canvas, useThree } from '@react-three/fiber'
import { ContactShadows, Environment, Lightformer } from '@react-three/drei'
import { Bloom, EffectComposer, ToneMapping } from '@react-three/postprocessing'
import { ToneMappingMode } from 'postprocessing'
import * as THREE from 'three'
import { CERTIFICATES } from '../../data/certificates'
import AmbientProps from './AmbientProps'
import BondiCoastline from './BondiCoastline'
import CameraRig from './CameraRig'
import CertificateFrameProp from './CertificateFrameProp'
import {
  DeskLampProp,
  FidgetSpinnerProp,
  PenProp,
  PottedPlantProp,
  WallClockProp,
} from './DeskProps'
import LaptopProp from './LaptopProp'
import { subscribeTextureLoad } from './materials'
import ResumeProp from './ResumeProp'
import WindowProp from './WindowProp'

/**
 * Fires once Suspense finishes loading all GLB desk props:
 * bakes the initial static shadow map, triggers an immediate render, and fades out the inline HTML loader.
 */
function SceneReadyTrigger() {
  const get = useThree((s) => s.get)

  useEffect(() => {
    const raf = window.requestAnimationFrame(() => {
      const { gl, invalidate } = get()
      gl.shadowMap.autoUpdate = false
      gl.shadowMap.needsUpdate = true
      invalidate()
      const loader = document.getElementById('initial-loader')
      if (loader) {
        loader.classList.add('is-ready')
        window.setTimeout(() => loader.remove(), 380)
      }
    })
    return () => window.cancelAnimationFrame(raf)
  }, [get])

  return null
}

/**
 * Coordinates on-demand rendering (`frameloop="demand"`) and frozen static shadow maps:
 * - Re-renders on scene/lighting/hover/scroll transitions and viewport resize.
 * - Triggers pointermove invalidation ONLY for subtle desk/window/paper parallax (never inside Windows 11).
 * - Freezes shadow maps between static frames (re-bakes only on initial load, lighting mode change, or active animation).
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

  // Re-bake shadow map + render when time-of-day lighting changes (Wall Clock / T shortcut)
  useEffect(() => {
    if (isWebGLFrozen) return
    const { gl, invalidate } = get()
    gl.shadowMap.needsUpdate = true
    invalidate()
  }, [
    get,
    isWebGLFrozen,
    lighting.modeId,
    lighting.effectiveHour,
    lighting.isLampOn,
  ])

  // Trigger render on interactive state transitions (including exiting Windows 11 back to desk)
  useEffect(() => {
    if (isWebGLFrozen) return
    get().invalidate()
  }, [
    get,
    isWebGLFrozen,
    cameraGoal,
    hoveredTarget,
    isLaptopOpen,
    laptopPhase,
    isResumePickedUp,
    activeCertificateId,
    resumeZoom,
    resumeScroll,
  ])

  // Re-render whenever async WebP/PNG textures finish loading
  useEffect(() => {
    return subscribeTextureLoad(() => {
      if (!isWebGLFrozen) {
        get().invalidate()
      }
    })
  }, [get, isWebGLFrozen])

  // Trigger a single frame on viewport resize (keeps projected OS bezel aligned even while frozen)
  useEffect(() => {
    const onResize = () => get().invalidate()
    window.addEventListener('resize', onResize, { passive: true })
    return () => window.removeEventListener('resize', onResize)
  }, [get])

  // Lightweight passive pointermove invalidation for desk/window parallax & paper tilt (zero setState; disabled inside Windows 11)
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
      shadows
      dpr={[1, 1.5]}
      camera={{ position: [0, 1.66, 3.42], fov: 36, near: 0.1, far: 160 }}
      gl={{
        antialias: true,
        powerPreference: 'high-performance',
        // Prevent double tone mapping: ACES_FILMIC runs once inside EffectComposer
        toneMapping: THREE.NoToneMapping,
      }}
      onCreated={({ gl }) => {
        gl.shadowMap.autoUpdate = false
        gl.shadowMap.needsUpdate = true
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

      {/* Exterior Directional Sunlight / Moonlight capped at 1024x1024 shadow map */}
      <directionalLight
        position={lighting.sunPosition}
        intensity={lighting.sunIntensity}
        color={lighting.sunColor}
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-4.2}
        shadow-camera-right={4.2}
        shadow-camera-top={3.6}
        shadow-camera-bottom={-2.2}
        shadow-camera-near={1.0}
        shadow-camera-far={22}
        shadow-bias={-0.0005}
        shadow-normalBias={0.025}
        shadow-radius={3.0}
      />

      {/* Soft indoor bounce from the window aperture */}
      <directionalLight
        position={[0.6, 2.2, 3.4]}
        intensity={lighting.isNightPhase ? 0.06 : 0.36}
        color={lighting.ambientColor}
      />

      {/* Dynamic hemisphere & subtle ambient room fill */}
      <hemisphereLight
        args={[lighting.hemiSky, lighting.hemiGround, lighting.hemiIntensity]}
      />
      <ambientLight
        intensity={lighting.ambientIntensity}
        color={lighting.ambientColor}
      />

      {/* Procedural Studio Environment — strictly Lightformers (zero external HDR fetches) */}
      <Environment
        resolution={256}
        frames={1}
        environmentIntensity={lighting.envIntensity}
      >
        <Lightformer
          form="rect"
          intensity={1.5}
          color="#f7f2ea"
          scale={[8, 6, 1]}
          position={[0, 5, 1]}
          rotation={[Math.PI / 2, 0, 0]}
        />
        <Lightformer
          form="rect"
          intensity={2.2}
          color="#ffe9cc"
          scale={[5, 3, 1]}
          position={[0, 2, -5]}
        />
        <Lightformer
          form="rect"
          intensity={0.8}
          color="#d9d2c7"
          scale={[5, 4, 1]}
          position={[-5, 2, 1]}
          rotation={[0, Math.PI / 2, 0]}
        />
        <Lightformer
          form="rect"
          intensity={0.8}
          color="#d6cfc4"
          scale={[5, 4, 1]}
          position={[5, 2, 1]}
          rotation={[0, -Math.PI / 2, 0]}
        />
      </Environment>

      {/* Art-directed Camera Rig (no OrbitControls) */}
      <CameraRig cameraGoal={cameraGoal} isWebGLFrozen={isWebGLFrozen} />

      <Suspense fallback={null}>
        <SceneReadyTrigger />

        {/* Baked Contact Shadows inside Suspense so frames={1} bakes AFTER all GLB props mount (0ms per-frame cost) */}
        <ContactShadows
          position={[0, 0.002, 0.1]}
          frames={1}
          resolution={512}
          opacity={0.42}
          blur={2}
          far={1.2}
          scale={7.2}
          color="#1a120c"
        />

        <BondiCoastline lighting={lighting} isWebGLFrozen={isWebGLFrozen} />

        <AmbientProps />

        <WindowProp
          isHovered={hoveredTarget === 'windowView'}
          isWebGLFrozen={isWebGLFrozen}
          onHoverChange={onHoverChange}
          onSelect={onSelectProp}
          interactive={interactive}
        />

        {/* Loaded & Box3-normalized Meshopt GLB Desk & Wall Props */}
        <DeskLampProp lighting={lighting} isWebGLFrozen={isWebGLFrozen} />
        <FidgetSpinnerProp
          isHovered={hoveredTarget === 'spinner'}
          isWebGLFrozen={isWebGLFrozen}
          onHoverChange={onHoverChange}
          interactive={interactive}
        />
        <PottedPlantProp />

        {/* Interactive Framed Coursera Certificates */}
        {CERTIFICATES.map((cert) => (
          <CertificateFrameProp
            key={cert.id}
            cert={cert}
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

        <WallClockProp
          effectiveHour={lighting.effectiveHour}
          isHovered={hoveredTarget === 'clock'}
          isWebGLFrozen={isWebGLFrozen}
          onHoverChange={onHoverChange}
          onCycleLighting={onCycleLighting}
          interactive={interactive}
        />

        <PenProp
          isHovered={hoveredTarget === 'contact'}
          isWebGLFrozen={isWebGLFrozen}
          onHoverChange={onHoverChange}
          onSelect={onSelectProp}
          interactive={interactive}
        />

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

      {/* Lightweight post-processing: N8AO removed, multisampling disabled for crisp 0-stall frames */}
      <EffectComposer multisampling={0}>
        <Bloom intensity={0.3} luminanceThreshold={1.45} mipmapBlur />
        <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
      </EffectComposer>
    </Canvas>
  )
}
