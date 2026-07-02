import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

import { world, type Interactable } from '../../../systems/world'
import { useGameStore } from '../../../systems/gameStore'
import { useMissionStore } from '../../../systems/missionStore'
import { usePlayerStore } from '../../../systems/playerStore'
import { audio } from '../../../systems/audioManager'
import { canSee } from '../../../systems/aiSystem'
import { HACK } from '../../constants'

interface SecurityCameraProps {
  id: string
  pos: [number, number, number]
  facingYaw: number
  initiallyDisabled: boolean
  onDisabled: () => void
}

const CAM_VIEW = 14
const CAM_ALARM_VIEW = 20
const CAM_FOV = (70 * Math.PI) / 180
const CAM_DETECT_RATE = 0.9

export default function SecurityCamera({ id, pos, facingYaw, initiallyDisabled, onDisabled }: SecurityCameraProps) {
  const headGroup = useRef<THREE.Group>(null)
  const lens = useRef<THREE.Mesh>(null)
  const indicator = useRef<THREE.Mesh>(null)

  const disabled = useRef(initiallyDisabled)
  const detection = useRef(0)
  const wasDetected = useRef(false)
  const sweep = useRef(Math.random() * Math.PI * 2)

  const interactable = useMemo<Interactable>(
    () => ({
      id,
      type: 'camera',
      pos: new THREE.Vector3(pos[0], 1.4, pos[2]),
      range: 3.4,
      duration: HACK.cameraDuration,
      label: 'Disable Camera',
      active: !initiallyDisabled,
      progress: initiallyDisabled ? 1 : 0,
      onComplete: () => {
        disabled.current = true
        world.cameraDetections[id] = 0
        onDisabled()
      },
    }),
    [id, pos, initiallyDisabled, onDisabled],
  )

  useEffect(() => {
    world.registerInteractable(interactable)
    world.cameraDetections[id] = 0
    return () => {
      world.unregisterInteractable(id)
      delete world.cameraDetections[id]
    }
  }, [interactable, id])

  useFrame((_, rawDt) => {
    if (useGameStore.getState().phase !== 'playing') return
    const dt = Math.min(rawDt, 0.05)
    const scan = usePlayerStore.getState().scanActive

    if (disabled.current) {
      world.cameraDetections[id] = 0
      if (indicator.current) (indicator.current.material as THREE.MeshBasicMaterial).color.set('#4dffa6')
      if (lens.current) (lens.current.material as THREE.MeshBasicMaterial).color.set('#1b3a2a')
      if (headGroup.current) headGroup.current.rotation.x = Math.min(0.7, headGroup.current.rotation.x + dt) // droop offline
      return
    }

    // sweep the head back and forth
    sweep.current += dt * 0.7
    const yaw = facingYaw + Math.sin(sweep.current) * 0.5
    if (headGroup.current) headGroup.current.rotation.y = yaw - facingYaw

    const alarm = useMissionStore.getState().alarm
    let viewDist = alarm ? CAM_ALARM_VIEW : CAM_VIEW
    if (world.crouching) viewDist *= 0.7

    const sees = canSee(pos[0], pos[2], yaw, world.playerPos.x, world.playerPos.z, viewDist, CAM_FOV)
    if (sees) detection.current = Math.min(1, detection.current + CAM_DETECT_RATE * dt)
    else detection.current = Math.max(0, detection.current - 0.6 * dt)

    world.cameraDetections[id] = detection.current

    if (detection.current >= 1 && !wasDetected.current) {
      wasDetected.current = true
      useMissionStore.getState().incDetected()
      audio.play('alert')
      world.lastKnownPlayer = new THREE.Vector3(world.playerPos.x, 1, world.playerPos.z)
      world.raiseNoise(pos[0], pos[2], 18)
    }
    if (detection.current < 0.12) wasDetected.current = false

    if (lens.current) {
      const c = detection.current >= 1 ? '#ff3b52' : detection.current > 0.3 ? '#ffb43d' : '#ff2d95'
      ;(lens.current.material as THREE.MeshBasicMaterial).color.set(c)
    }
    if (indicator.current) {
      const mat = indicator.current.material as THREE.MeshBasicMaterial
      mat.color.set('#00e5ff')
      indicator.current.scale.setScalar((scan ? 1.3 : 1) * (0.7 + Math.sin(performance.now() * 0.006) * 0.3))
    }
  })

  return (
    <group position={pos}>
      {/* mount arm */}
      <mesh position={[0, 0.2, 0]}>
        <boxGeometry args={[0.12, 0.4, 0.12]} />
        <meshStandardMaterial color="#0a0e18" roughness={0.6} metalness={0.5} />
      </mesh>
      <group ref={headGroup}>
        <mesh position={[0, 0, 0.1]} castShadow>
          <boxGeometry args={[0.5, 0.35, 0.6]} />
          <meshStandardMaterial color="#10141f" roughness={0.4} metalness={0.6} />
        </mesh>
        {/* lens (faces +Z of head; head yaw applied via group) */}
        <mesh ref={lens} position={[0, 0, 0.42]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.12, 0.12, 0.12, 12]} />
          <meshBasicMaterial color="#ff2d95" toneMapped={false} />
        </mesh>
      </group>
      {/* hack indicator */}
      <mesh ref={indicator} position={[0, 0.7, 0]}>
        <octahedronGeometry args={[0.16, 0]} />
        <meshBasicMaterial color="#00e5ff" toneMapped={false} />
      </mesh>
    </group>
  )
}
