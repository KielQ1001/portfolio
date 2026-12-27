import { useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'

const CAMERA_PRESETS = {
  desk: {
    position: [0, 1.66, 3.42],
    target: [0, 0.56, -0.14],
  },
  laptop: {
    // Dollies strictly perpendicular to laptop.glb's 104° open screen so the OS fits cleanly
    // inside the physical bezel (~82.5% viewport height) with zero perspective keystone distortion
    position: [0, 0.7667, 0.9038],
    target: [0, 0.4437, -0.3915],
  },
  resume: {
    // Intimate reading angle inside the live 3D room while the top cotton sheet lifts into view
    position: [0, 1.52, 3.12],
    target: [0, 0.88, 0.0],
  },
  'cert-ibm': {
    // Same intimate reading angle inside the live 3D room while the framed IBM certificate lifts off the wall
    position: [0, 1.52, 3.12],
    target: [0, 0.88, 0.0],
  },
  'cert-google': {
    // Same intimate reading angle inside the live 3D room while the framed Google certificate lifts off the wall
    position: [0, 1.52, 3.12],
    target: [0, 0.88, 0.0],
  },
  contact: {
    // Subtle focus shift toward the desk while the warm paper contact card floats cleanly over the room
    position: [0.16, 1.58, 3.18],
    target: [0.22, 0.46, 0.04],
  },
  windowView: {
    // Dollies smoothly right up to the unobstructed lower sash pane framing Bondi Beach
    // cleanly with only the subtle outer smoke-veneer trim visible at the edges
    position: [0, 1.24, 0.58],
    target: [0, 1.05, -22.0],
  },
}

export default function CameraRig({ cameraGoal }) {
  const { camera } = useThree()
  const currentPos = useRef(new THREE.Vector3(...CAMERA_PRESETS.desk.position))
  const currentTarget = useRef(new THREE.Vector3(...CAMERA_PRESETS.desk.target))

  useFrame((state, rawDelta) => {
    // Keep camera completely stationary while the Contact Card floats above the pen
    if (cameraGoal === 'contact') return

    const delta = Math.min(rawDelta, 0.05)
    const preset = CAMERA_PRESETS[cameraGoal] || CAMERA_PRESETS.desk
    const isResting = cameraGoal === 'desk'
    const isWindow = cameraGoal === 'windowView'

    const parallaxX = isResting
      ? state.pointer.x * 0.14
      : isWindow
        ? state.pointer.x * 0.09
        : 0
    const parallaxY = isResting
      ? state.pointer.y * 0.065
      : isWindow
        ? state.pointer.y * 0.045
        : 0

    const goalX = preset.position[0] + parallaxX
    const goalY = preset.position[1] + parallaxY
    const goalZ = preset.position[2]

    const speed = isResting ? 2.2 : 2.2

    currentPos.current.x = THREE.MathUtils.damp(currentPos.current.x, goalX, speed, delta)
    currentPos.current.y = THREE.MathUtils.damp(currentPos.current.y, goalY, speed, delta)
    currentPos.current.z = THREE.MathUtils.damp(currentPos.current.z, goalZ, speed, delta)

    currentTarget.current.x = THREE.MathUtils.damp(
      currentTarget.current.x,
      preset.target[0] + parallaxX * (isWindow ? 2.4 : 0.22),
      speed,
      delta,
    )
    currentTarget.current.y = THREE.MathUtils.damp(
      currentTarget.current.y,
      preset.target[1] + parallaxY * (isWindow ? 1.4 : 0.18),
      speed,
      delta,
    )
    currentTarget.current.z = THREE.MathUtils.damp(
      currentTarget.current.z,
      preset.target[2],
      speed,
      delta,
    )

    camera.position.copy(currentPos.current)
    camera.lookAt(currentTarget.current)
  })

  return null
}
