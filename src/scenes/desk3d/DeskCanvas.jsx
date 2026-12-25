import { Suspense } from 'react'
import { Canvas } from '@react-three/fiber'
import { ContactShadows, Environment, Lightformer } from '@react-three/drei'
import * as THREE from 'three'
import AmbientProps from './AmbientProps'
import CameraRig from './CameraRig'
import ClueCardsProp from './ClueCardsProp'
import LaptopProp from './LaptopProp'
import ResumeProp from './ResumeProp'
import WindowProp from './WindowProp'

export default function DeskCanvas({
  cameraGoal,
  hoveredTarget,
  timeOfDay,
  interactive,
  onHoverChange,
  onSelectProp,
}) {
  const isNight = timeOfDay === 'night'
  const isGolden = timeOfDay === 'goldenHour'

  const sunColor = isNight ? '#b9cceb' : isGolden ? '#ffe4c4' : '#fff5e4'
  const sunIntensity = isNight ? 0.85 : isGolden ? 2.25 : 2.5
  const bgColor = isNight ? '#262c38' : '#ede5da'

  return (
    <Canvas
      shadows
      dpr={[1, 2]}
      camera={{ position: [0, 1.68, 3.42], fov: 36, near: 0.1, far: 40 }}
      gl={{
        antialias: true,
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.04,
      }}
      onPointerMissed={() => onHoverChange?.(null)}
      className="h-full w-full"
    >
      <color attach="background" args={[bgColor]} />

      {/* Warm directional sunlight casting soft shadows across the oak desk */}
      <directionalLight
        position={[2.5, 4.1, 2.3]}
        intensity={sunIntensity}
        color={sunColor}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-3.6}
        shadow-camera-right={3.6}
        shadow-camera-top={3.2}
        shadow-camera-bottom={-2.4}
        shadow-camera-near={0.5}
        shadow-camera-far={12}
        shadow-bias={-0.0004}
        shadow-normalBias={0.02}
        shadow-radius={4}
      />

      {/* Calm sunlit hemisphere & subtle ambient studio fill */}
      <hemisphereLight
        args={[
          isNight ? '#8da4c4' : '#fffaf0',
          isNight ? '#3d3632' : '#ccb9a4',
          isNight ? 0.5 : 0.72,
        ]}
      />
      <ambientLight intensity={isNight ? 0.18 : 0.28} color="#fff7ec" />

      {/* Soft warm window bounce & gentle desk lamp local warmth */}
      <pointLight
        position={[0, 1.45, -0.55]}
        intensity={isNight ? 0.45 : 1.15}
        distance={6}
        decay={2}
        color={isNight ? '#b8d0f2' : '#fff0d8'}
      />
      <pointLight
        position={[-1.68, 0.58, -0.34]}
        intensity={isNight ? 0.95 : 0.42}
        distance={3.2}
        decay={2}
        color="#ffe1b5"
      />

      {/* Procedural studio environment — strictly Lightformers, zero external HDR fetches */}
      <Environment resolution={256} frames={1}>
        <Lightformer
          form="rect"
          intensity={isNight ? 0.7 : 1.8}
          color={isNight ? '#b9cee8' : '#fffaf2'}
          scale={[8, 6, 1]}
          position={[0, 5, 1]}
          rotation={[Math.PI / 2, 0, 0]}
        />
        <Lightformer
          form="rect"
          intensity={isNight ? 0.9 : 2.2}
          color={isNight ? '#a7c2e6' : '#ffecd2'}
          scale={[5, 3, 1]}
          position={[0, 2, -4]}
        />
        <Lightformer
          form="rect"
          intensity={0.9}
          color="#f7efe4"
          scale={[5, 4, 1]}
          position={[-5, 2, 1]}
          rotation={[0, Math.PI / 2, 0]}
        />
        <Lightformer
          form="rect"
          intensity={0.9}
          color="#f3e6d6"
          scale={[5, 4, 1]}
          position={[5, 2, 1]}
          rotation={[0, -Math.PI / 2, 0]}
        />
      </Environment>

      {/* Soft ambient-occlusion grounding shadows flush on the oak tabletop */}
      <ContactShadows
        position={[0, 0.002, 0.1]}
        opacity={isNight ? 0.42 : 0.32}
        scale={7.2}
        blur={2.2}
        far={1.8}
        resolution={512}
        frames={1}
        color="#5c4632"
      />

      {/* Art-directed Camera Rig (no OrbitControls) */}
      <CameraRig cameraGoal={cameraGoal} />

      <Suspense fallback={null}>
        <AmbientProps />

        <WindowProp
          timeOfDay={timeOfDay}
          isHovered={hoveredTarget === 'windowView'}
          onHoverChange={onHoverChange}
          onSelect={onSelectProp}
          interactive={interactive}
        />

        <LaptopProp
          isHovered={hoveredTarget === 'laptop'}
          onHoverChange={onHoverChange}
          onSelect={onSelectProp}
          interactive={interactive}
        />

        <ResumeProp
          isHovered={hoveredTarget === 'resume'}
          onHoverChange={onHoverChange}
          onSelect={onSelectProp}
          interactive={interactive}
        />

        <ClueCardsProp
          isHovered={hoveredTarget === 'cards'}
          onHoverChange={onHoverChange}
          onSelect={onSelectProp}
          interactive={interactive}
        />
      </Suspense>
    </Canvas>
  )
}
