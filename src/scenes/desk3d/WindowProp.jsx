const NO_RAYCAST = () => null

/**
 * Minimal Window interactive overlay aligned with the statically baked window frame
 * inside assets/scene/desk-set.glb (`room-walls`):
 * - Ultra-subtle 2-triangle clear window glass
 * - Single 2-triangle interactive hit target for zooming into the Bondi window view
 */
export default function WindowProp({
  position = [0, 1.39, -1.16],
  onHoverChange,
  onSelect,
  interactive = true,
}) {
  return (
    <group position={position}>
      {/* Crystal-clear ultra-subtle architectural window glass */}
      <mesh position={[0, 0, -0.015]} renderOrder={1} raycast={NO_RAYCAST}>
        <planeGeometry args={[2.24, 1.48]} />
        <meshPhysicalMaterial
          color="#ffffff"
          transparent
          opacity={0.025}
          roughness={0.04}
          metalness={0.08}
          envMapIntensity={0.28}
          depthWrite={false}
        />
      </mesh>

      {/* Lightweight 2-triangle interactive hit target */}
      {interactive && (
        <mesh
          position={[0, 0, 0.06]}
          onPointerOver={(event) => {
            event.stopPropagation()
            onHoverChange?.('windowView')
          }}
          onPointerOut={(event) => {
            event.stopPropagation()
            onHoverChange?.(null)
          }}
          onClick={(event) => {
            event.stopPropagation()
            onSelect?.('windowView')
          }}
        >
          <planeGeometry args={[2.34, 1.52]} />
          <meshBasicMaterial transparent opacity={0} depthWrite={false} />
        </mesh>
      )}
    </group>
  )
}
