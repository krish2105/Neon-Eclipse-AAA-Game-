import { useThree, useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { world } from '../../../systems/world'
import { useGameStore } from '../../../systems/gameStore'

// Free orbit camera used in Photo Mode. Reads world.photo (driven by the photo
// overlay controls) and frames the frozen scene around the player.
export default function PhotoCamera() {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera
  const target = new THREE.Vector3()

  useFrame(() => {
    if (useGameStore.getState().phase !== 'photo') return
    const p = world.photo
    target.set(world.playerPos.x, world.playerPos.y + 1.2, world.playerPos.z)
    const x = target.x + Math.sin(p.yaw) * Math.cos(p.pitch) * p.dist
    const y = target.y + Math.sin(p.pitch) * p.dist
    const z = target.z + Math.cos(p.yaw) * Math.cos(p.pitch) * p.dist
    camera.position.set(x, Math.max(0.3, y), z)
    camera.lookAt(target)
    if (Math.abs(camera.fov - p.fov) > 0.01) {
      camera.fov = p.fov
      camera.updateProjectionMatrix()
    }
  })

  return null
}
