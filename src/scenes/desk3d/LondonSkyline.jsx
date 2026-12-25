import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import {
  createGherkinDiagridMaps,
  createLondonFacadeMaps,
  useProceduralMaps,
} from './materials'

// Shared procedural landmark geometries (created once at module scope, StrictMode-safe)
function buildGherkinGeometry() {
  const points = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.88, 0.0),
    new THREE.Vector2(1.06, 2.2),
    new THREE.Vector2(1.16, 4.4),
    new THREE.Vector2(1.08, 6.6),
    new THREE.Vector2(0.84, 8.3),
    new THREE.Vector2(0.46, 9.5),
    new THREE.Vector2(0.14, 10.1),
    new THREE.Vector2(0.0, 10.25),
  ]
  return new THREE.LatheGeometry(points, 28)
}

function buildCheesegraterGeometry() {
  // 122 Leadenhall iconic tapered wedge profile in Y-Z plane, extruded along X
  const shape = new THREE.Shape()
  shape.moveTo(-1.1, 0)
  shape.lineTo(1.1, 0)
  shape.lineTo(1.1, 11.4)
  shape.lineTo(0.28, 11.4)
  shape.closePath()

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 2.0,
    bevelEnabled: false,
  })
  geo.translate(0, 0, -1.0)
  // Rotate so the angled hypotenuse faces cleanly across the skyline
  geo.rotateY(Math.PI / 2)
  return geo
}

function buildWalkieTalkieGeometry() {
  // 20 Fenchurch flared top-heavy silhouette
  const shape = new THREE.Shape()
  shape.moveTo(-0.82, 0)
  shape.lineTo(0.82, 0)
  shape.quadraticCurveTo(0.95, 4.6, 1.24, 8.6)
  shape.quadraticCurveTo(0.0, 9.2, -1.24, 8.6)
  shape.quadraticCurveTo(-0.95, 4.6, -0.82, 0)
  shape.closePath()

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 1.5,
    bevelEnabled: true,
    bevelThickness: 0.08,
    bevelSize: 0.06,
    bevelSegments: 2,
  })
  geo.translate(0, 0, -0.75)
  return geo
}

const GHERKIN_GEO = buildGherkinGeometry()
const CHEESEGRATER_GEO = buildCheesegraterGeometry()
const WALKIETALKIE_GEO = buildWalkieTalkieGeometry()

const CITY_BUILDINGS = [
  // Left midground & west cluster
  { x: -16.5, z: -42, w: 3.0, h: 6.2, d: 2.6, tint: '#636c78' },
  { x: -13.2, z: -36, w: 2.4, h: 5.4, d: 2.2, tint: '#75746e' },
  { x: -10.8, z: -46, w: 3.1, h: 7.4, d: 2.8, tint: '#5a6370' },
  { x: -8.6, z: -38, w: 2.2, h: 5.2, d: 2.2, tint: '#6d7278' },
  { x: -8.2, z: -50, w: 3.2, h: 8.1, d: 2.8, tint: '#525c69' },
  { x: -4.2, z: -44, w: 2.5, h: 6.8, d: 2.4, tint: '#616b78' },
  { x: -2.9, z: -52, w: 2.8, h: 8.6, d: 2.6, tint: '#4d5866' },
  // Central City of London cluster around Leadenhall & Gherkin
  { x: -2.4, z: -37, w: 2.1, h: 5.6, d: 2.0, tint: '#6b727a' },
  { x: 0.5, z: -53, w: 2.6, h: 9.2, d: 2.4, tint: '#535f6d' },
  { x: 0.2, z: -35, w: 1.9, h: 5.0, d: 1.9, tint: '#727579' },
  { x: 2.8, z: -52, w: 2.9, h: 7.8, d: 2.6, tint: '#586270' },
  { x: 5.2, z: -48, w: 2.6, h: 7.2, d: 2.4, tint: '#626b76' },
  // Southbank & East cluster framing The Shard
  { x: 8.2, z: -40, w: 2.8, h: 6.4, d: 2.4, tint: '#69707a' },
  { x: 10.6, z: -47, w: 3.2, h: 7.5, d: 2.8, tint: '#586372' },
  { x: 12.8, z: -38, w: 2.4, h: 5.6, d: 2.2, tint: '#6d7074' },
  { x: 15.8, z: -45, w: 3.4, h: 6.6, d: 2.8, tint: '#5e6672' },
  // Low riverside blocks along North Bank
  { x: -11.4, z: -28, w: 3.2, h: 3.2, d: 2.2, tint: '#7a756c' },
  { x: -2.0, z: -28, w: 2.6, h: 3.1, d: 2.0, tint: '#78746d' },
  { x: 1.6, z: -27, w: 2.8, h: 2.9, d: 2.0, tint: '#716e69' },
  { x: 8.8, z: -29, w: 3.0, h: 3.4, d: 2.2, tint: '#6d6e70' },
]

const CLOUD_PUFFS = [
  { baseX: -14, y: 11.2, z: -58, sx: 11, sy: 2.2, speed: 0.14, phase: 0 },
  { baseX: -2, y: 13.0, z: -64, sx: 14, sy: 2.6, speed: 0.11, phase: 1.2 },
  { baseX: 11, y: 10.4, z: -55, sx: 10.5, sy: 2.0, speed: 0.16, phase: 2.4 },
  { baseX: 20, y: 14.0, z: -68, sx: 13, sy: 2.4, speed: 0.09, phase: 3.8 },
]

const SKY_VERTEX_SHADER = `
  varying vec3 vWorldPosition;
  void main() {
    vec4 worldPosition = modelMatrix * vec4(position, 1.0);
    vWorldPosition = worldPosition.xyz;
    gl_Position = projectionMatrix * viewMatrix * worldPosition;
  }
`

const SKY_FRAGMENT_SHADER = `
  uniform vec3 uTopColor;
  uniform vec3 uMidColor;
  uniform vec3 uHorizonColor;
  varying vec3 vWorldPosition;
  void main() {
    float h = normalize(vWorldPosition).y;
    float t1 = smoothstep(-0.12, 0.16, h);
    float t2 = smoothstep(0.14, 0.65, h);
    vec3 col = mix(uHorizonColor, uMidColor, t1);
    col = mix(col, uTopColor, t2);
    gl_FragColor = vec4(col, 1.0);
  }
`

const GROUND_Y = -6.0

export default function LondonSkyline({ lighting }) {
  const facadeMaps = useProceduralMaps('london-facade', createLondonFacadeMaps)
  const gherkinMaps = useProceduralMaps(
    'gherkin-diagrid',
    createGherkinDiagridMaps,
  )

  const cloudRefs = useRef([])
  const skyUniforms = useMemo(
    () => ({
      uTopColor: { value: new THREE.Color(lighting.skyTop) },
      uMidColor: { value: new THREE.Color(lighting.skyMid) },
      uHorizonColor: { value: new THREE.Color(lighting.skyHorizon) },
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  )

  const targetTop = useMemo(() => new THREE.Color(), [])
  const targetMid = useMemo(() => new THREE.Color(), [])
  const targetHorizon = useMemo(() => new THREE.Color(), [])

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime

    // Smoothly interpolate sky dome colors when lighting mode changes
    targetTop.set(lighting.skyTop)
    targetMid.set(lighting.skyMid)
    targetHorizon.set(lighting.skyHorizon)
    const lerpRate = Math.min(1, delta * 3.5)
    skyUniforms.uTopColor.value.lerp(targetTop, lerpRate)
    skyUniforms.uMidColor.value.lerp(targetMid, lerpRate)
    skyUniforms.uHorizonColor.value.lerp(targetHorizon, lerpRate)

    // Gently drift 3D cloud layers across the London sky
    CLOUD_PUFFS.forEach((cloud, index) => {
      const mesh = cloudRefs.current[index]
      if (!mesh) return
      mesh.position.x =
        cloud.baseX + Math.sin(t * cloud.speed + cloud.phase) * 3.2
    })
  })

  const emissiveStrength = lighting.cityGlow * 1.45

  return (
    <group>
      {/* Dynamic Inverted Sky Dome (unaffected by fog, clean photographic sky with no literal sun mesh) */}
      <mesh renderOrder={-2}>
        <sphereGeometry args={[115, 32, 24]} />
        <shaderMaterial
          vertexShader={SKY_VERTEX_SHADER}
          fragmentShader={SKY_FRAGMENT_SHADER}
          uniforms={skyUniforms}
          side={THREE.BackSide}
          depthWrite={false}
          fog={false}
        />
      </mesh>

      {/* Soft drifting 3D cloud planes */}
      {CLOUD_PUFFS.map((cloud, idx) => (
        <mesh
          key={idx}
          ref={(el) => {
            cloudRefs.current[idx] = el
          }}
          position={[cloud.baseX, cloud.y, cloud.z]}
          scale={[cloud.sx, cloud.sy, 1]}
        >
          <circleGeometry args={[1, 24]} />
          <meshBasicMaterial
            color={lighting.cloudColor}
            transparent
            opacity={lighting.cloudOpacity}
            depthWrite={false}
          />
        </mesh>
      ))}

      {/* River Thames dark reflective water strip */}
      <mesh
        position={[0, GROUND_Y - 0.12, -23]}
        rotation={[-Math.PI / 2, 0, 0]}
        receiveShadow
      >
        <planeGeometry args={[90, 22]} />
        <meshStandardMaterial
          color={lighting.isNightPhase ? '#121b29' : '#2f4152'}
          roughness={0.18}
          metalness={0.7}
        />
      </mesh>

      {/* Embankment & city ground plane behind the Thames */}
      <mesh
        position={[0, GROUND_Y - 0.05, -48]}
        rotation={[-Math.PI / 2, 0, 0]}
      >
        <planeGeometry args={[110, 42]} />
        <meshStandardMaterial
          color={lighting.isNightPhase ? '#141820' : '#4a4d52'}
          roughness={0.95}
          metalness={0.05}
        />
      </mesh>

      {/* Subtle Thames bridge silhouette with warm night lamps */}
      <group position={[0, GROUND_Y + 0.55, -24.5]}>
        <mesh>
          <boxGeometry args={[36, 0.22, 0.6]} />
          <meshStandardMaterial color="#3c4047" roughness={0.8} />
        </mesh>
        {[-12, -6, 0, 6, 12].map((bx) => (
          <group key={bx} position={[bx, 0, 0]}>
            <mesh position={[0, -0.4, 0]}>
              <boxGeometry args={[0.45, 0.9, 0.7]} />
              <meshStandardMaterial color="#35383e" roughness={0.85} />
            </mesh>
            {lighting.cityGlow > 0.15 && (
              <mesh position={[0, 0.26, 0.25]}>
                <sphereGeometry args={[0.09, 10, 10]} />
                <meshBasicMaterial
                  color="#ffd591"
                  transparent
                  opacity={lighting.cityGlow}
                />
              </mesh>
            )}
          </group>
        ))}
      </group>

      {/* ================= ICONIC LONDON LANDMARKS ================= */}

      {/* 1. THE SHARD — Tapered faceted spire (right midground/background) */}
      <group position={[5.9, GROUND_Y, -35]}>
        {/* Primary faceted glass spire */}
        <mesh position={[0, 6.4, 0]} rotation={[0, Math.PI / 6, 0]}>
          <cylinderGeometry args={[0.22, 1.55, 12.8, 6]} />
          <meshStandardMaterial
            map={facadeMaps.map}
            emissiveMap={facadeMaps.emissiveMap}
            emissive="#ffcf8c"
            emissiveIntensity={emissiveStrength * 1.15}
            color="#889eb2"
            roughness={0.28}
            metalness={0.58}
          />
        </mesh>
        {/* Fractured upper glass shard pinnacles */}
        <mesh position={[-0.14, 12.9, 0.08]} rotation={[0.02, 0.2, 0.02]}>
          <coneGeometry args={[0.26, 1.8, 4]} />
          <meshStandardMaterial
            color="#a7bfd4"
            emissive="#ffdca8"
            emissiveIntensity={emissiveStrength * 0.65}
            roughness={0.22}
            metalness={0.62}
          />
        </mesh>
        <mesh position={[0.14, 12.6, -0.06]} rotation={[-0.02, -0.3, -0.02]}>
          <coneGeometry args={[0.22, 1.4, 4]} />
          <meshStandardMaterial
            color="#98b1c7"
            emissive="#ffdca8"
            emissiveIntensity={emissiveStrength * 0.55}
            roughness={0.22}
            metalness={0.62}
          />
        </mesh>
      </group>

      {/* 2. 30 ST MARY AXE (THE GHERKIN) — Lathed ovoid with diagrid texture */}
      <mesh position={[1.9, GROUND_Y, -42]} geometry={GHERKIN_GEO}>
        <meshStandardMaterial
          map={gherkinMaps.map}
          emissiveMap={gherkinMaps.emissiveMap}
          emissive="#ffd496"
          emissiveIntensity={emissiveStrength * 1.25}
          roughness={0.32}
          metalness={0.5}
        />
      </mesh>

      {/* 3. 122 LEADENHALL (THE CHEESEGRATER) — Angled wedge skyscraper */}
      <mesh position={[-0.7, GROUND_Y, -45]} geometry={CHEESEGRATER_GEO}>
        <meshStandardMaterial
          map={facadeMaps.map}
          emissiveMap={facadeMaps.emissiveMap}
          emissive="#ffd699"
          emissiveIntensity={emissiveStrength}
          color="#768494"
          roughness={0.36}
          metalness={0.48}
        />
      </mesh>

      {/* 4. 20 FENCHURCH (THE WALKIE-TALKIE) — Flared monolith */}
      <mesh position={[3.8, GROUND_Y, -39]} geometry={WALKIETALKIE_GEO}>
        <meshStandardMaterial
          map={facadeMaps.map}
          emissiveMap={facadeMaps.emissiveMap}
          emissive="#ffd394"
          emissiveIntensity={emissiveStrength * 1.1}
          color="#7b8794"
          roughness={0.35}
          metalness={0.46}
        />
      </mesh>

      {/* 5. ST PAUL'S CATHEDRAL — Baroque limestone nave, twin bell towers & dome */}
      <group position={[-5.3, GROUND_Y, -29]} rotation={[0, 0.16, 0]}>
        {/* Main Portland-stone nave */}
        <mesh position={[0, 1.45, 0]}>
          <boxGeometry args={[4.4, 2.9, 2.2]} />
          <meshStandardMaterial
            color="#a9a295"
            roughness={0.86}
            metalness={0.04}
          />
        </mesh>
        {/* Twin west baroque bell towers */}
        <mesh position={[-1.75, 3.25, 0.72]}>
          <boxGeometry args={[0.62, 1.5, 0.62]} />
          <meshStandardMaterial color="#a39c8e" roughness={0.86} />
        </mesh>
        <mesh position={[-1.75, 4.25, 0.72]}>
          <coneGeometry args={[0.32, 0.7, 8]} />
          <meshStandardMaterial color="#6e767c" roughness={0.7} />
        </mesh>
        <mesh position={[-1.75, 3.25, -0.72]}>
          <boxGeometry args={[0.62, 1.5, 0.62]} />
          <meshStandardMaterial color="#a39c8e" roughness={0.86} />
        </mesh>
        <mesh position={[-1.75, 4.25, -0.72]}>
          <coneGeometry args={[0.32, 0.7, 8]} />
          <meshStandardMaterial color="#6e767c" roughness={0.7} />
        </mesh>
        {/* Colonnade peristyle drum */}
        <mesh position={[0.25, 3.65, 0]}>
          <cylinderGeometry args={[1.38, 1.46, 1.65, 28]} />
          <meshStandardMaterial
            color="#b4ad9f"
            emissive="#ffe2b3"
            emissiveIntensity={emissiveStrength * 0.22}
            roughness={0.82}
          />
        </mesh>
        {/* Iconic lead-clad hemispherical dome */}
        <mesh position={[0.25, 4.42, 0]}>
          <sphereGeometry args={[1.36, 28, 20, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshStandardMaterial
            color="#6b747c"
            roughness={0.58}
            metalness={0.28}
          />
        </mesh>
        {/* Stone lantern & golden ball/cross finial */}
        <mesh position={[0.25, 6.02, 0]}>
          <cylinderGeometry args={[0.24, 0.34, 0.7, 16]} />
          <meshStandardMaterial
            color="#c7bfb0"
            emissive="#ffe2b3"
            emissiveIntensity={emissiveStrength * 0.45}
            roughness={0.7}
          />
        </mesh>
        <mesh position={[0.25, 6.55, 0]}>
          <sphereGeometry args={[0.14, 14, 14]} />
          <meshStandardMaterial
            color="#c8a258"
            metalness={0.85}
            roughness={0.26}
          />
        </mesh>
      </group>

      {/* Surrounding varied low-poly City of London buildings */}
      {CITY_BUILDINGS.map((b, idx) => (
        <mesh
          key={idx}
          position={[b.x, GROUND_Y + b.h / 2, b.z]}
        >
          <boxGeometry args={[b.w, b.h, b.d]} />
          <meshStandardMaterial
            map={facadeMaps.map}
            emissiveMap={facadeMaps.emissiveMap}
            emissive="#ffd18f"
            emissiveIntensity={emissiveStrength * (0.75 + (idx % 3) * 0.2)}
            color={b.tint}
            roughness={0.62}
            metalness={0.24}
          />
        </mesh>
      ))}
    </group>
  )
}
