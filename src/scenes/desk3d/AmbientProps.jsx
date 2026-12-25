import { RoundedBox } from '@react-three/drei'
import {
  createCherryWoodDeskMaps,
  createDenimMatMaps,
  createPorcelainMugMaps,
  createWhitePlanksWallMaps,
  useProceduralMaps,
} from './materials'

export default function AmbientProps() {
  const wallMaps = useProceduralMaps('white-planks-wall', createWhitePlanksWallMaps)
  const cherryMaps = useProceduralMaps('cherry-wood-desk', createCherryWoodDeskMaps)
  const denimMaps = useProceduralMaps('denim-desk-mat', createDenimMatMaps)
  const porcelainMaps = useProceduralMaps('porcelain-mug', createPorcelainMugMaps)

  return (
    <group>
      {/* ================= WHITE PLANK WALLS (public/textures/white_planks_clean_1k) ================= */}
      {/* Back wall constructed from 4 solid segments around the true open window cutout:
          Window cutout: x in [-1.18, +1.18] (w=2.36), y in [0.62, 2.16] (h=1.54) at z = -1.16
          Room-facing front wall surface sits at z = -1.16 + 0.14 = -1.02 */}
      <group position={[0, 0, -1.16]}>
        {/* Lower wall below window */}
        <mesh position={[0, -0.49, 0]} castShadow receiveShadow>
          <boxGeometry args={[12, 2.22, 0.28]} />
          <meshStandardMaterial
            map={wallMaps.map}
            roughness={0.9}
            metalness={0}
            envMapIntensity={0.35}
          />
        </mesh>
        {/* Upper wall above window */}
        <mesh position={[0, 3.33, 0]} castShadow receiveShadow>
          <boxGeometry args={[12, 2.34, 0.28]} />
          <meshStandardMaterial
            map={wallMaps.map}
            roughness={0.9}
            metalness={0}
            envMapIntensity={0.35}
          />
        </mesh>
        {/* Left wall beside window */}
        <mesh position={[-3.59, 1.39, 0]} castShadow receiveShadow>
          <boxGeometry args={[4.82, 1.54, 0.28]} />
          <meshStandardMaterial
            map={wallMaps.map}
            roughness={0.9}
            metalness={0}
            envMapIntensity={0.35}
          />
        </mesh>
        {/* Right wall beside window */}
        <mesh position={[3.59, 1.39, 0]} castShadow receiveShadow>
          <boxGeometry args={[4.82, 1.54, 0.28]} />
          <meshStandardMaterial
            map={wallMaps.map}
            roughness={0.9}
            metalness={0}
            envMapIntensity={0.35}
          />
        </mesh>
      </group>

      {/* Enclosing side plank walls & subtle matte ceiling */}
      <mesh position={[-5.6, 1.4, 1.2]} rotation={[0, Math.PI / 2, 0]} receiveShadow>
        <planeGeometry args={[6.0, 6.2]} />
        <meshStandardMaterial
          map={wallMaps.map}
          roughness={0.9}
          metalness={0}
          envMapIntensity={0.35}
        />
      </mesh>
      <mesh position={[5.6, 1.4, 1.2]} rotation={[0, -Math.PI / 2, 0]} receiveShadow>
        <planeGeometry args={[6.0, 6.2]} />
        <meshStandardMaterial
          map={wallMaps.map}
          roughness={0.9}
          metalness={0}
          envMapIntensity={0.35}
        />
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

      {/* ================= LACQUERED CHERRY WOOD DESK (controlled satin sheen) ================= */}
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

      {/* ================= MATTE WOVEN DENIM DESK MAT (zero plastic reflection) ================= */}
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

      {/* ================= PORCELAIN COFFEE MUG ON LEATHER COASTER (right side) ================= */}
      <group position={[1.38, 0, -0.24]} rotation={[0, -0.78, 0]}>
        {/* Dark leather coaster */}
        <mesh position={[0, 0.006, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.142, 0.146, 0.012, 36]} />
          <meshStandardMaterial
            color="#261f1a"
            roughness={0.86}
            metalness={0.02}
            envMapIntensity={0.2}
          />
        </mesh>

        {/* Clean ceramic glazed Porcelain001 mug */}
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
          {/* Dark espresso inside */}
          <mesh position={[0, 0.194, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[0.081, 28]} />
            <meshStandardMaterial color="#26150c" roughness={0.18} metalness={0.08} />
          </mesh>
          {/* Glazed rim */}
          <mesh position={[0, 0.208, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.088, 0.008, 14, 32]} />
            <meshStandardMaterial
              map={porcelainMaps.map}
              roughness={0.22}
              metalness={0.04}
              envMapIntensity={0.62}
            />
          </mesh>
          {/* Curved porcelain handle */}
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
