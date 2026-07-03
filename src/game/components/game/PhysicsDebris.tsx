import { useEffect, useRef, useState } from 'react'
import { Physics, RigidBody, CuboidCollider } from '@react-three/rapier'
import { world } from '../../../systems/world'
import { useGameStore } from '../../../systems/gameStore'

interface Chunk {
  id: number
  pos: [number, number, number]
  vel: [number, number, number]
  color: string
}

// Rapier hybrid: the player/enemies stay kinematic, but kills spawn a short burst
// of physics-driven debris (ragdoll feel) that collides with the ground. Fully
// self-contained and wrapped by SafeBoundary so it can never break the core game.
export default function PhysicsDebris() {
  const [chunks, setChunks] = useState<Chunk[]>([])
  const idRef = useRef(0)
  const phase = useGameStore((s) => s.phase)

  useEffect(() => {
    return world.onEffect((e) => {
      if (e.type !== 'death') return
      const color = e.color ?? '#ff2d95'
      const batch: Chunk[] = Array.from({ length: 6 }, () => ({
        id: idRef.current++,
        pos: [e.pos[0] + (Math.random() - 0.5) * 0.3, 1 + Math.random() * 0.6, e.pos[2] + (Math.random() - 0.5) * 0.3],
        vel: [(Math.random() - 0.5) * 7, 4 + Math.random() * 5, (Math.random() - 0.5) * 7],
        color,
      }))
      setChunks((c) => [...c, ...batch].slice(-48))
      const ids = new Set(batch.map((b) => b.id))
      window.setTimeout(() => setChunks((c) => c.filter((x) => !ids.has(x.id))), 3000)
    })
  }, [])

  return (
    <Physics gravity={[0, -26, 0]} paused={phase !== 'playing'}>
      {/* ground */}
      <CuboidCollider args={[70, 0.5, 90]} position={[0, -0.5, -15]} />
      {chunks.map((c) => (
        <RigidBody
          key={c.id}
          position={c.pos}
          linearVelocity={c.vel}
          angularVelocity={[Math.random() * 8, Math.random() * 8, Math.random() * 8]}
          colliders="cuboid"
          restitution={0.35}
          friction={0.8}
        >
          <mesh castShadow>
            <boxGeometry args={[0.22, 0.22, 0.22]} />
            <meshStandardMaterial color={c.color} emissive={c.color} emissiveIntensity={0.5} roughness={0.4} metalness={0.5} />
          </mesh>
        </RigidBody>
      ))}
    </Physics>
  )
}
