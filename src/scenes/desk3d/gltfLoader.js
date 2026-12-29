import { useGLTF } from '@react-three/drei'
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js'

function configureLocalMeshopt(loader) {
  loader.setMeshoptDecoder(MeshoptDecoder)
}

/**
 * Loads Meshopt-compressed GLB models using Three.js's local bundled MeshoptDecoder
 * with Draco disabled (zero external CDN fetches).
 */
export function useMeshoptGLTF(url) {
  return useGLTF(url, false, false, configureLocalMeshopt)
}

export function preloadMeshoptGLTF(url) {
  useGLTF.preload(url, false, false, configureLocalMeshopt)
}
