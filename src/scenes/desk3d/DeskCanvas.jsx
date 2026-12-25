import { Suspense, useMemo } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { ContactShadows, Environment, Lightformer } from '@react-three/drei'
import { Bloom, EffectComposer, N8AO, ToneMapping } from '@react-three/postprocessing'
import { ToneMappingMode } from 'postprocessing'
import * as THREE from 'three'
import AmbientProps from './AmbientProps'
import CameraRig from './CameraRig'
import {
  BronzeWhaleProp,
  LanternProp,
  PictureFrameProp,
  PottedPlantProp,
  StationeryProp,
  WallClockProp,
} from './DeskProps'
import LaptopProp from './LaptopProp'
import BondiCoastline from './BondiCoastline'
import ResumeProp from './ResumeProp'
import WindowProp from './WindowProp'

function FogController({ fogColor }) {
  const targetFog = useMemo(() => new THREE.Color(), [])

  useFrame((state, delta) => {
    if (state.scene.fog) {
      targetFog.set(fogColor)
      state.scene.fog.color.lerp(targetFog, Math.min(1, delta * 4))
    }
  })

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
  return (
    <Canvas
      shadows
      dpr={[1, 2]}
      camera={{ position: [0, 1.66, 3.42], fov: 36, near: 0.1, far: 160 }}
      gl={{
        antialias: true,
        // Prevent double tone mapping: ACES_FILMIC runs once inside EffectComposer
        toneMapping: THREE.NoToneMapping,
      }}
      onPointerMissed={() => {
        onHoverChange?.(null)
        if (isResumePickedUp) {
          onPutDownResume?.()
        }
      }}
      className="h-full w-full"
    >
      <color attach="background" args={[lighting.skyHorizon]} />
      <fog attach="fog" args={[lighting.fogColor, 24, 108]} />

      <FogController fogColor={lighting.fogColor} />

      {/* Exterior Directional Sunlight / Moonlight positioned OUTSIDE the open sash window */}
      <directionalLight
        position={lighting.sunPosition}
        intensity={lighting.sunIntensity}
        color={lighting.sunColor}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-4.2}
        shadow-camera-right={4.2}
        shadow-camera-top={3.6}
        shadow-camera-bottom={-2.2}
        shadow-camera-near={1.0}
        shadow-camera-far={22}
        shadow-bias={-0.0005}
        shadow-normalBias={0.025}
        shadow-radius={3.5}
      />

      {/* Soft indoor bounce from the window aperture (subsides at night so lantern dominates) */}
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

      {/* Subtle contact shadows grounding objects flush on the cherry wood desk */}
      <ContactShadows
        position={[0, 0.002, 0.1]}
        opacity={lighting.isNightPhase ? 0.5 : 0.36}
        scale={7.2}
        blur={2.1}
        far={1.8}
        resolution={512}
        frames={1}
        color="#1a120c"
      />

      {/* Art-directed Camera Rig (no OrbitControls) */}
      <CameraRig cameraGoal={cameraGoal} />

      <Suspense fallback={null}>
        <BondiCoastline lighting={lighting} />

        <AmbientProps />

        <WindowProp
          isHovered={hoveredTarget === 'windowView'}
          isNightPhase={lighting.isNightPhase}
          onHoverChange={onHoverChange}
          onSelect={onSelectProp}
          interactive={interactive}
        />

        {/* Loaded & Box3-normalized GLTF Desk & Wall Props */}
        <LanternProp lighting={lighting} />
        <BronzeWhaleProp />
        <PottedPlantProp />
        <PictureFrameProp />

        <WallClockProp
          effectiveHour={lighting.effectiveHour}
          isHovered={hoveredTarget === 'clock'}
          onHoverChange={onHoverChange}
          onCycleLighting={onCycleLighting}
          interactive={interactive}
        />

        <StationeryProp
          isHovered={hoveredTarget === 'contact'}
          onHoverChange={onHoverChange}
          onSelect={onSelectProp}
          interactive={interactive}
        />

        <LaptopProp
          isHovered={hoveredTarget === 'laptop'}
          isOpen={isLaptopOpen}
          laptopPhase={laptopPhase}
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
          onHoverChange={onHoverChange}
          onSelect={onSelectProp}
          onPutDown={onPutDownResume}
          onToggleZoom={onToggleResumeZoom}
          interactive={interactive}
        />
      </Suspense>

      {/* Post-processing: subtle N8AO + tightly thresholded Bloom (1.45 so paper never blooms) + ACES Filmic */}
      <EffectComposer multisampling={4}>
        <N8AO aoRadius={0.4} intensity={1.3} distanceFalloff={1.0} />
        <Bloom intensity={0.3} luminanceThreshold={1.45} mipmapBlur />
        <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
      </EffectComposer>
    </Canvas>
  )
}
