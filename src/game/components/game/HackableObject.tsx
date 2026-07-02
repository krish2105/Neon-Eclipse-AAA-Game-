import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

import { world, type Interactable } from '../../../systems/world'
import { useGameStore } from '../../../systems/gameStore'
import { usePlayerStore } from '../../../systems/playerStore'
import { lerp } from '../../../utils/math'
import type { HackableType } from '../../../systems/hackingSystem'

interface HackableObjectProps {
  id: string
  type: HackableType
  variant: 'door' | 'terminal'
  pos: [number, number, number]
  label: string
  duration: number
  initiallyDone: boolean
  onComplete: () => void
}

// A physical, hold-E-to-hack object. The Player drives its progress; this
// component only registers the interactable and renders imperative feedback.
export default function HackableObject({
  id,
  type,
  variant,
  pos,
  label,
  duration,
  initiallyDone,
  onComplete,
}: HackableObjectProps) {
  const indicator = useRef<THREE.Mesh>(null)
  const panel = useRef<THREE.Group>(null)
  const core = useRef<THREE.MeshStandardMaterial>(null)

  const interactable = useMemo<Interactable>(
    () => ({
      id,
      type,
      pos: new THREE.Vector3(...pos),
      range: 3.0,
      duration,
      label,
      active: !initiallyDone,
      progress: initiallyDone ? 1 : 0,
      onComplete,
    }),
    [id, type, pos, duration, label, initiallyDone, onComplete],
  )

  useEffect(() => {
    if (initiallyDone && variant === 'door') world.doorOpen = true
    world.registerInteractable(interactable)
    return () => world.unregisterInteractable(id)
  }, [interactable, id, initiallyDone, variant])

  useFrame((_, rawDt) => {
    if (useGameStore.getState().phase !== 'playing') return
    const dt = Math.min(rawDt, 0.05)
    const done = !interactable.active
    const scan = usePlayerStore.getState().scanActive

    if (indicator.current) {
      const mat = indicator.current.material as THREE.MeshBasicMaterial
      mat.color.set(done ? '#4dffa6' : '#00e5ff')
      const t = performance.now() * 0.005
      const pulse = done ? 1 : 0.6 + Math.sin(t) * 0.35 + interactable.progress * 0.5
      indicator.current.scale.setScalar(pulse * (scan ? 1.3 : 1))
      indicator.current.rotation.y += dt * 1.5
    }

    if (variant === 'door' && panel.current) {
      const targetY = done ? pos[1] + 3.2 : pos[1]
      panel.current.position.y = lerp(panel.current.position.y, targetY, 1 - Math.exp(-6 * dt))
    }

    if (variant === 'terminal' && core.current) {
      core.current.emissive.set(done ? '#4dffa6' : '#b16bff')
      core.current.emissiveIntensity = done ? 1.4 : 0.8 + interactable.progress
    }
  })

  return (
    <group>
      {/* floating hack indicator */}
      <mesh ref={indicator} position={[pos[0], pos[1] + 1.6, pos[2]]}>
        <octahedronGeometry args={[0.22, 0]} />
        <meshBasicMaterial color="#00e5ff" toneMapped={false} />
      </mesh>

      {variant === 'door' && (
        <group ref={panel} position={pos}>
          <mesh castShadow>
            <boxGeometry args={[3.6, 3.0, 0.4]} />
            <meshStandardMaterial color="#0c1120" emissive="#08303a" emissiveIntensity={0.6} roughness={0.4} metalness={0.6} />
          </mesh>
          <mesh position={[0, 0, 0.22]}>
            <planeGeometry args={[0.5, 0.9]} />
            <meshBasicMaterial color="#00e5ff" toneMapped={false} />
          </mesh>
        </group>
      )}

      {variant === 'terminal' && (
        <group position={pos}>
          {/* pedestal */}
          <mesh position={[0, 0.6, 0]} castShadow>
            <cylinderGeometry args={[0.7, 0.9, 1.2, 16]} />
            <meshStandardMaterial color="#0b0f1c" roughness={0.4} metalness={0.6} />
          </mesh>
          {/* core */}
          <mesh position={[0, 1.5, 0]}>
            <icosahedronGeometry args={[0.55, 0]} />
            <meshStandardMaterial ref={core} color="#1a0e2a" emissive="#b16bff" emissiveIntensity={0.9} roughness={0.2} metalness={0.7} />
          </mesh>
          {/* screen */}
          <mesh position={[0, 1.15, 0.75]} rotation={[-0.3, 0, 0]}>
            <planeGeometry args={[0.9, 0.6]} />
            <meshBasicMaterial color="#b16bff" toneMapped={false} transparent opacity={0.75} />
          </mesh>
        </group>
      )}
    </group>
  )
}
