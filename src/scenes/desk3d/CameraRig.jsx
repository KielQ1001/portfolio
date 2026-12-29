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
    position: [0, 1.52, 3.12],
    target: [0, 0.88, 0.0],
  },
  'cert-google': {
    position: [0, 1.52, 3.12],
    target: [0, 0.88, 0.0],
  },
  contact: {
    position: [0.16, 1.58, 3.18],
    target: [0.22, 0.46, 0.04],
  },
  windowView: {
    position: [0, 1.24, 0.58],
    target: [0, 1.05, -22.0],
  },
}

const EPSILON = 0.0005

export default function CameraRig({ cameraGoal, isWebGLFrozen = false }) {
  const { camera } = useThree()
  const currentPos = useRef(new THREE.Vector3(...CAMERA_PRESETS.desk.position))
  const currentTarget = useRef(new THREE.Vector3(...CAMERA_PRESETS.desk.target))

  useFrame((state, rawDelta) => {
    // Freeze WebGL camera completely while inside settled Windows 11 OS or Contact Card
    if (isWebGLFrozen || cameraGoal === 'contact') return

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

    const goalPosX = preset.position[0] + parallaxX
    const goalPosY = preset.position[1] + parallaxY
    const goalPosZ = preset.position[2]

    const goalTgtX = preset.target[0] + parallaxX * (isWindow ? 2.4 : 0.22)
    const goalTgtY = preset.target[1] + parallaxY * (isWindow ? 1.4 : 0.18)
    const goalTgtZ = preset.target[2]

    const speed = isResting ? 4.4 : 6.4

    const posDiff =
      Math.abs(currentPos.current.x - goalPosX) +
      Math.abs(currentPos.current.y - goalPosY) +
      Math.abs(currentPos.current.z - goalPosZ)
    const tgtDiff =
      Math.abs(currentTarget.current.x - goalTgtX) +
      Math.abs(currentTarget.current.y - goalTgtY) +
      Math.abs(currentTarget.current.z - goalTgtZ)

    if (posDiff > EPSILON || tgtDiff > EPSILON) {
      currentPos.current.x = THREE.MathUtils.damp(currentPos.current.x, goalPosX, speed, delta)
      currentPos.current.y = THREE.MathUtils.damp(currentPos.current.y, goalPosY, speed, delta)
      currentPos.current.z = THREE.MathUtils.damp(currentPos.current.z, goalPosZ, speed, delta)

      currentTarget.current.x = THREE.MathUtils.damp(currentTarget.current.x, goalTgtX, speed, delta)
      currentTarget.current.y = THREE.MathUtils.damp(currentTarget.current.y, goalTgtY, speed, delta)
      currentTarget.current.z = THREE.MathUtils.damp(currentTarget.current.z, goalTgtZ, speed, delta)

      camera.position.copy(currentPos.current)
      camera.lookAt(currentTarget.current)
      state.invalidate()
    } else if (posDiff > 0 || tgtDiff > 0) {
      currentPos.current.set(goalPosX, goalPosY, goalPosZ)
      currentTarget.current.set(goalTgtX, goalTgtY, goalTgtZ)
      camera.position.copy(currentPos.current)
      camera.lookAt(currentTarget.current)
    }
  })

  return null
}
