import { RoundedBox } from '@react-three/drei'
import * as THREE from 'three'
import {
  createCherryWoodDeskMaps,
  createDenimMatMaps,
  createPorcelainMugMaps,
  createWhitePlanksWallMaps,
  useProceduralMaps,
} from './materials'

// Shared world-space plank tile size (world units per texture tile) so every plank & groove
// aligns seamlessly across all 4 back-wall segments and both side walls with zero scale jumps.
const PLANK_TILE_SIZE = 2.6

function createWorldUVBoxGeometry(width, height, depth, wx0, wy0, wz0) {
  const geo = new THREE.BoxGeometry(width, height, depth)
  const pos = geo.attributes.position
  const norm = geo.attributes.normal
  const uv = geo.attributes.uv

  for (let i = 0; i < pos.count; i += 1) {
    const wx = pos.getX(i) + wx0
    const wy = pos.getY(i) + wy0
    const wz = pos.getZ(i) + wz0
    const nx = Math.abs(norm.getX(i))
    const ny = Math.abs(norm.getY(i))

    if (nx > 0.5) {
      uv.setXY(i, wz / PLANK_TILE_SIZE, wy / PLANK_TILE_SIZE)
    } else if (ny > 0.5) {
      uv.setXY(i, wx / PLANK_TILE_SIZE, wz / PLANK_TILE_SIZE)
    } else {
      uv.setXY(i, wx / PLANK_TILE_SIZE, wy / PLANK_TILE_SIZE)
    }
  }
  uv.needsUpdate = true
  return geo
}

function createSideWallPlaneGeometry(width, height, wy0, wz0, flipX = false) {
  const geo = new THREE.PlaneGeometry(width, height)
  const pos = geo.attributes.position
  const uv = geo.attributes.uv

  for (let i = 0; i < pos.count; i += 1) {
    const lx = pos.getX(i)
    const ly = pos.getY(i)
    const wz = (flipX ? -lx : lx) + wz0
    const wy = ly + wy0
    uv.setXY(i, wz / PLANK_TILE_SIZE, wy / PLANK_TILE_SIZE)
  }
  uv.needsUpdate = true
  return geo
}

// Precomputed world-space planar-UV geometries for all 4 back-wall segments + side walls
const WALL_LOWER_GEO = createWorldUVBoxGeometry(12, 2.22, 0.28, 0, -0.49, -1.16)
const WALL_UPPER_GEO = createWorldUVBoxGeometry(12, 2.34, 0.28, 0, 3.33, -1.16)
const WALL_LEFT_GEO = createWorldUVBoxGeometry(4.82, 1.54, 0.28, -3.59, 1.39, -1.16)
const WALL_RIGHT_GEO = createWorldUVBoxGeometry(4.82, 1.54, 0.28, 3.59, 1.39, -1.16)
const SIDE_WALL_LEFT_GEO = createSideWallPlaneGeometry(6.0, 6.2, 1.4, 1.2, true)
const SIDE_WALL_RIGHT_GEO = createSideWallPlaneGeometry(6.0, 6.2, 1.4, 1.2, false)

export default function AmbientProps() {
  const wallMaps = useProceduralMaps('white-planks-wall-worlduv', createWhitePlanksWallMaps)
  const cherryMaps = useProceduralMaps('cherry-wood-desk', createCherryWoodDeskMaps)
  const denimMaps = useProceduralMaps('denim-desk-mat', createDenimMatMaps)
  const porcelainMaps = useProceduralMaps('porcelain-mug', createPorcelainMugMaps)

  const wallMaterialProps = {
    map: wallMaps.map,
    roughness: 0.9,
    metalness: 0,
    envMapIntensity: 0.35,
  }

  return (
    <group>
      {/* ================= SEAMLESS WORLD-SPACE UV WHITE PLANK WALLS ================= */}
      <group position={[0, 0, -1.16]}>
        <mesh position={[0, -0.49, 0]} geometry={WALL_LOWER_GEO} castShadow receiveShadow>
          <meshStandardMaterial {...wallMaterialProps} />
        </mesh>
        <mesh position={[0, 3.33, 0]} geometry={WALL_UPPER_GEO} castShadow receiveShadow>
          <meshStandardMaterial {...wallMaterialProps} />
        </mesh>
        <mesh position={[-3.59, 1.39, 0]} geometry={WALL_LEFT_GEO} castShadow receiveShadow>
          <meshStandardMaterial {...wallMaterialProps} />
        </mesh>
        <mesh position={[3.59, 1.39, 0]} geometry={WALL_RIGHT_GEO} castShadow receiveShadow>
          <meshStandardMaterial {...wallMaterialProps} />
        </mesh>
      </group>

      {/* Enclosing side plank walls with identical world-space plank UV scale */}
      <mesh
        position={[-5.6, 1.4, 1.2]}
        rotation={[0, Math.PI / 2, 0]}
        geometry={SIDE_WALL_LEFT_GEO}
        receiveShadow
      >
        <meshStandardMaterial {...wallMaterialProps} />
      </mesh>
      <mesh
        position={[5.6, 1.4, 1.2]}
        rotation={[0, -Math.PI / 2, 0]}
        geometry={SIDE_WALL_RIGHT_GEO}
        receiveShadow
      >
        <meshStandardMaterial {...wallMaterialProps} />
      </mesh>
      <mesh position={[0, 4.3, 1.2]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[12, 6.0]} />
        <meshStandardMaterial
          color="#ebe6df"
          roughness={0.94}
          metalness={0}
          envMapIntensity={0.25}
        />
      </mesh>

      {/* ================= LACQUERED CHERRY WOOD DESK ================= */}
      <RoundedBox
        args={[5.6, 0.11, 2.45]}
        radius={0.018}
        smoothness={4}
        position={[0, -0.055, 0.1]}
        castShadow
        receiveShadow
      >
        <meshStandardMaterial
          map={cherryMaps.map}
          roughness={0.48}
          metalness={0.02}
          envMapIntensity={0.42}
        />
      </RoundedBox>

      {/* Apron & tapered cherry-toned legs underneath */}
      <mesh position={[0, -0.145, -0.45]} castShadow receiveShadow>
        <boxGeometry args={[4.8, 0.08, 0.08]} />
        <meshStandardMaterial color="#4a261b" roughness={0.58} envMapIntensity={0.3} />
      </mesh>
      {[
        [-2.35, -0.85, -0.82],
        [2.35, -0.85, -0.82],
        [-2.35, -0.85, 0.92],
        [2.35, -0.85, 0.92],
      ].map(([x, y, z], idx) => (
        <mesh key={idx} position={[x, y, z]} castShadow receiveShadow>
          <cylinderGeometry args={[0.042, 0.032, 1.5, 20]} />
          <meshStandardMaterial color="#4e291d" roughness={0.58} envMapIntensity={0.3} />
        </mesh>
      ))}

      {/* ================= MATTE WOVEN DENIM DESK MAT ================= */}
      <RoundedBox
        args={[2.38, 0.01, 1.22]}
        radius={0.004}
        smoothness={2}
        position={[0, 0.005, 0.18]}
        receiveShadow
      >
        <meshStandardMaterial
          map={denimMaps.map}
          roughness={0.92}
          metalness={0}
          envMapIntensity={0.15}
        />
      </RoundedBox>

      {/* ================= PORCELAIN COFFEE MUG ON LEATHER COASTER ================= */}
      <group position={[1.38, 0, -0.24]} rotation={[0, -0.78, 0]}>
        <mesh position={[0, 0.006, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.142, 0.146, 0.012, 36]} />
          <meshStandardMaterial
            color="#261f1a"
            roughness={0.86}
            metalness={0.02}
            envMapIntensity={0.2}
          />
        </mesh>

        <group position={[0, 0.012, 0]}>
          <mesh position={[0, 0.105, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[0.094, 0.086, 0.21, 32]} />
            <meshStandardMaterial
              map={porcelainMaps.map}
              normalMap={porcelainMaps.normalMap}
              roughnessMap={porcelainMaps.roughnessMap}
              roughness={0.24}
              metalness={0.04}
              envMapIntensity={0.62}
            />
          </mesh>
          <mesh position={[0, 0.194, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[0.081, 28]} />
            <meshStandardMaterial color="#26150c" roughness={0.18} metalness={0.08} />
          </mesh>
          <mesh position={[0, 0.208, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.088, 0.008, 14, 32]} />
            <meshStandardMaterial
              map={porcelainMaps.map}
              roughness={0.22}
              metalness={0.04}
              envMapIntensity={0.62}
            />
          </mesh>
          <mesh position={[0.102, 0.108, 0]} rotation={[0, 0, -Math.PI / 2]} castShadow>
            <torusGeometry args={[0.052, 0.012, 14, 24, Math.PI]} />
            <meshStandardMaterial
              map={porcelainMaps.map}
              normalMap={porcelainMaps.normalMap}
              roughnessMap={porcelainMaps.roughnessMap}
              roughness={0.24}
              metalness={0.04}
              envMapIntensity={0.62}
            />
          </mesh>
        </group>
      </group>
    </group>
  )
}
