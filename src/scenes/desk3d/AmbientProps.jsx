import { useMemo } from 'react'
import { RoundedBox } from '@react-three/drei'
import { getOakTexture } from './textures'

export default function AmbientProps() {
  const oakTexture = useMemo(() => getOakTexture(), [])

  return (
    <group>
      {/* Warm cream / warm-stone back architectural wall built around the window opening */}
      {/* Window opening occupies x: [-1.18, 1.18], y: [0.68, 2.08] at z = -1.16 */}
      <group position={[0, 0, -1.16]}>
        {/* Lower wall below window */}
        <mesh position={[0, -0.36, 0]} receiveShadow>
          <boxGeometry args={[12, 2.08, 0.16]} />
          <meshStandardMaterial color="#f0e9df" roughness={0.92} metalness={0} />
        </mesh>
        {/* Upper wall above window */}
        <mesh position={[0, 3.04, 0]} receiveShadow>
          <boxGeometry args={[12, 1.92, 0.16]} />
          <meshStandardMaterial color="#f0e9df" roughness={0.92} metalness={0} />
        </mesh>
        {/* Left wall beside window */}
        <mesh position={[-3.59, 1.38, 0]} receiveShadow>
          <boxGeometry args={[4.82, 1.4, 0.16]} />
          <meshStandardMaterial color="#f0e9df" roughness={0.92} metalness={0} />
        </mesh>
        {/* Right wall beside window */}
        <mesh position={[3.59, 1.38, 0]} receiveShadow>
          <boxGeometry args={[4.82, 1.4, 0.16]} />
          <meshStandardMaterial color="#f0e9df" roughness={0.92} metalness={0} />
        </mesh>
      </group>

      {/* Natural warm oak desk tabletop (top surface sits cleanly at y = 0) */}
      <RoundedBox
        args={[5.6, 0.11, 2.45]}
        radius={0.02}
        smoothness={4}
        position={[0, -0.055, 0.1]}
        castShadow
        receiveShadow
      >
        <meshStandardMaterial
          map={oakTexture}
          roughness={0.68}
          metalness={0.02}
        />
      </RoundedBox>

      {/* Minimal architectural desk apron & tapered oak legs underneath */}
      <mesh position={[0, -0.145, -0.45]} castShadow receiveShadow>
        <boxGeometry args={[4.8, 0.08, 0.08]} />
        <meshStandardMaterial color="#b9936d" roughness={0.75} />
      </mesh>
      {[
        [-2.35, -0.85, -0.82],
        [2.35, -0.85, -0.82],
        [-2.35, -0.85, 0.92],
        [2.35, -0.85, 0.92],
      ].map(([x, y, z], idx) => (
        <mesh key={idx} position={[x, y, z]} castShadow receiveShadow>
          <cylinderGeometry args={[0.042, 0.032, 1.5, 20]} />
          <meshStandardMaterial color="#bfa07e" roughness={0.74} />
        </mesh>
      ))}

      {/* Soft oatmeal-taupe wool felt desk mat */}
      <RoundedBox
        args={[2.42, 0.01, 1.24]}
        radius={0.004}
        smoothness={2}
        position={[0, 0.005, 0.18]}
        receiveShadow
      >
        <meshStandardMaterial color="#dfd5c8" roughness={0.95} metalness={0} />
      </RoundedBox>

      {/* Non-interactive Minimal Matte Desk Lamp (left rear) */}
      <group position={[-1.95, 0, -0.58]} rotation={[0, 0.42, 0]}>
        {/* Matte ceramic weighted base */}
        <mesh position={[0, 0.022, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.17, 0.185, 0.044, 36]} />
          <meshStandardMaterial color="#dcd3c6" roughness={0.82} metalness={0.04} />
        </mesh>
        {/* Lower slender stem */}
        <mesh position={[0, 0.29, -0.02]} rotation={[-0.12, 0, 0]} castShadow>
          <cylinderGeometry args={[0.014, 0.016, 0.54, 16]} />
          <meshStandardMaterial color="#b9a894" roughness={0.38} metalness={0.62} />
        </mesh>
        {/* Joint knob */}
        <mesh position={[0, 0.55, -0.05]} castShadow>
          <sphereGeometry args={[0.024, 18, 18]} />
          <meshStandardMaterial color="#a6937e" roughness={0.35} metalness={0.68} />
        </mesh>
        {/* Upper angled arm */}
        <mesh position={[0, 0.66, 0.08]} rotation={[0.92, 0, 0]} castShadow>
          <cylinderGeometry args={[0.012, 0.014, 0.34, 16]} />
          <meshStandardMaterial color="#b9a894" roughness={0.38} metalness={0.62} />
        </mesh>
        {/* Minimal matte conical dome shade */}
        <group position={[0, 0.72, 0.22]} rotation={[0.38, 0, 0]}>
          <mesh castShadow receiveShadow>
            <coneGeometry args={[0.16, 0.2, 36, 1, false]} />
            <meshStandardMaterial color="#e5ddd1" roughness={0.78} metalness={0.04} />
          </mesh>
          {/* Warm soft diffuser bulb tucked inside */}
          <mesh position={[0, -0.08, 0]}>
            <sphereGeometry args={[0.048, 18, 18]} />
            <meshStandardMaterial
              color="#fff6e2"
              emissive="#ffdfa8"
              emissiveIntensity={0.7}
              roughness={0.4}
            />
          </mesh>
        </group>
      </group>

      {/* Non-interactive Stoneware Ceramic Mug (right rear) */}
      <group position={[1.72, 0, -0.44]} rotation={[0, -0.6, 0]}>
        {/* Outer stoneware cylinder */}
        <mesh position={[0, 0.11, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.095, 0.088, 0.22, 32]} />
          <meshStandardMaterial color="#ebe3d7" roughness={0.65} metalness={0.03} />
        </mesh>
        {/* Inner dark espresso surface */}
        <mesh position={[0, 0.205, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.082, 28]} />
          <meshStandardMaterial color="#3c2618" roughness={0.22} metalness={0.08} />
        </mesh>
        {/* Subtle rim ring */}
        <mesh position={[0, 0.218, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.089, 0.008, 14, 32]} />
          <meshStandardMaterial color="#e6ddd0" roughness={0.62} />
        </mesh>
        {/* Curved mug handle */}
        <mesh position={[0.105, 0.115, 0]} rotation={[0, 0, -Math.PI / 2]} castShadow>
          <torusGeometry args={[0.055, 0.013, 14, 24, Math.PI]} />
          <meshStandardMaterial color="#ebe3d7" roughness={0.65} />
        </mesh>
      </group>
    </group>
  )
}
