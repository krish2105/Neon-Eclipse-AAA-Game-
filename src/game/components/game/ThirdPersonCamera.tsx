import { useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { world } from '../../../systems/world'
import { useGameStore } from '../../../systems/gameStore'
import { useSettingsStore } from '../../../systems/settingsStore'
import { resolveCircleAABB } from '../../../utils/collision'
import { CAMERA } from '../../constants'
import { damp } from '../../../utils/math'

// Shoulder-style third-person follow camera. Reads the camera rig values the
// Player writes each frame. Runs at a later priority so it always trails the
// resolved player position. Includes light wall-avoidance and damage shake.
export default function ThirdPersonCamera() {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera
  const head = useRef(new THREE.Vector3())
  const desired = useRef(new THREE.Vector3())
  const lookAt = useRef(new THREE.Vector3())
  const fov = useRef<number>(CAMERA.fov)

  useFrame((_, rawDt) => {
    if (useGameStore.getState().phase !== 'playing') return
    const dt = Math.min(rawDt, 0.05)

    const yaw = world.camYaw
    const pitch = world.camPitch
    const aiming = world.aiming
    const dist = aiming ? CAMERA.aimDistance : CAMERA.distance

    const dir = new THREE.Vector3(
      Math.sin(yaw) * Math.cos(pitch),
      Math.sin(pitch),
      Math.cos(yaw) * Math.cos(pitch),
    )
    const right = new THREE.Vector3(Math.cos(yaw), 0, -Math.sin(yaw))

    head.current.set(world.playerPos.x, world.playerPos.y + 1.5, world.playerPos.z)

    desired.current
      .copy(head.current)
      .addScaledVector(dir, -dist)
      .addScaledVector(right, CAMERA.shoulderOffset * (aiming ? 0.7 : 1))
    desired.current.y += CAMERA.height - 1.5

    // keep the camera out of walls (XZ only)
    const [cx, cz] = resolveCircleAABB(desired.current.x, desired.current.z, 0.4, world.colliders())
    desired.current.x = cx
    desired.current.z = cz
    if (desired.current.y < 0.4) desired.current.y = 0.4

    // camera shake from damage
    world.shake = Math.max(0, world.shake - dt * 2.2)
    if (world.shake > 0.001) {
      desired.current.x += (Math.random() - 0.5) * world.shake * 0.5
      desired.current.y += (Math.random() - 0.5) * world.shake * 0.5
    }

    camera.position.lerp(desired.current, 1 - Math.exp(-CAMERA.followLerp * dt))

    lookAt.current.copy(head.current).addScaledVector(dir, 6)
    camera.lookAt(lookAt.current)

    // aim FOV (base from settings)
    const baseFov = useSettingsStore.getState().input.fov
    const targetFov = aiming ? baseFov - 14 : baseFov
    fov.current = damp(fov.current, targetFov, 10, dt)
    if (Math.abs(camera.fov - fov.current) > 0.01) {
      camera.fov = fov.current
      camera.updateProjectionMatrix()
    }
  })

  return null
}
