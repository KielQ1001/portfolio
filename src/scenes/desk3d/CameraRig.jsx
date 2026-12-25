import { useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'

const CAMERA_PRESETS = {
  desk: {
    position: [0, 1.68, 3.42],
    target: [0, 0.52, -0.14],
  },
  laptop: {
    position: [0, 0.64, 1.14],
    target: [0, 0.44, -0.08],
  },
  resume: {
    position: [-1.42, 1.16, 0.92],
    target: [-1.46, 0.04, 0.24],
  },
  cards: {
    position: [1.44, 1.12, 0.96],
    target: [1.48, 0.06, 0.26],
  },
  windowView: {
    position: [0, 1.38, 0.72],
    target: [0, 1.38, -1.24],
  },
}

export default function CameraRig({ cameraGoal }) {
  const { camera } = useThree()
  const currentPos = useRef(new THREE.Vector3(...CAMERA_PRESETS.desk.position))
  const currentTarget = useRef(new THREE.Vector3(...CAMERA_PRESETS.desk.target))

  useFrame((state, delta) => {
    const preset = CAMERA_PRESETS[cameraGoal] || CAMERA_PRESETS.desk
    const isResting = cameraGoal === 'desk'

    // Subtle damped mouse parallax only while resting at the desk
    const parallaxX = isResting ? state.pointer.x * 0.14 : 0
    const parallaxY = isResting ? state.pointer.y * 0.065 : 0

    const goalX = preset.position[0] + parallaxX
    const goalY = preset.position[1] + parallaxY
    const goalZ = preset.position[2]

    // Faster exponential dolly when entering a prop (~450ms travel), calm glide on return
    const speed = isResting ? 4.4 : 6.8

    currentPos.current.x = THREE.MathUtils.damp(currentPos.current.x, goalX, speed, delta)
    currentPos.current.y = THREE.MathUtils.damp(currentPos.current.y, goalY, speed, delta)
    currentPos.current.z = THREE.MathUtils.damp(currentPos.current.z, goalZ, speed, delta)

    currentTarget.current.x = THREE.MathUtils.damp(
      currentTarget.current.x,
      preset.target[0] + parallaxX * 0.22,
      speed,
      delta,
    )
    currentTarget.current.y = THREE.MathUtils.damp(
      currentTarget.current.y,
      preset.target[1] + parallaxY * 0.18,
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
