import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { world, type GadgetType } from '../../../systems/world'
import { useGameStore } from '../../../systems/gameStore'
import { resolveCircleAABB } from '../../../utils/collision'

const MAX = 6

interface Proj {
  active: boolean
  type: GadgetType
  pos: THREE.Vector3
  vel: THREE.Vector3
  life: number
}

// Lightweight thrown-gadget projectiles (custom arc physics — no engine).
// Consumes throws queued on the world, arcs them, and detonates on landing.
export default function Gadgets() {
  const meshes = useRef<THREE.Mesh[]>([])
  const state = useMemo<Proj[]>(
    () => Array.from({ length: MAX }, () => ({ active: false, type: 'lure', pos: new THREE.Vector3(), vel: new THREE.Vector3(), life: 0 })),
    [],
  )

  useFrame((_, rawDt) => {
    if (useGameStore.getState().phase !== 'playing') return
    const dt = Math.min(rawDt, 0.05)

    // pick up new throws
    for (const t of world.consumeThrows()) {
      const slot = state.findIndex((p) => !p.active)
      if (slot === -1) break
      const p = state[slot]
      p.active = true
      p.type = t.type
      p.pos.set(t.from[0], t.from[1], t.from[2])
      p.vel.set(t.vel[0], t.vel[1], t.vel[2])
      p.life = 4
      const mesh = meshes.current[slot]
      if (mesh) (mesh.material as THREE.MeshBasicMaterial).color.set(t.color)
    }

    for (let i = 0; i < MAX; i++) {
      const p = state[i]
      const mesh = meshes.current[i]
      if (!p.active) { if (mesh) mesh.visible = false; continue }
      p.life -= dt
      p.vel.y -= 18 * dt
      p.pos.addScaledVector(p.vel, dt)
      // slide off walls
      const [nx, nz] = resolveCircleAABB(p.pos.x, p.pos.z, 0.2, world.colliders())
      if (nx !== p.pos.x || nz !== p.pos.z) { p.pos.x = nx; p.pos.z = nz; p.vel.x *= -0.4; p.vel.z *= -0.4 }

      const landed = p.pos.y <= 0.15
      if (landed || p.life <= 0) {
        p.active = false
        if (mesh) mesh.visible = false
        world.detonateGadget(p.type, p.pos.x, p.pos.z)
        world.emitEffect({ type: 'hackPulse', pos: [p.pos.x, 0.2, p.pos.z], color: p.type === 'emp' ? '#b16bff' : '#00e5ff' })
        continue
      }
      if (mesh) {
        mesh.visible = true
        mesh.position.copy(p.pos)
        mesh.rotation.x += dt * 8
        mesh.rotation.y += dt * 6
      }
    }
  })

  return (
    <>
      {Array.from({ length: MAX }).map((_, i) => (
        <mesh key={i} ref={(m) => { if (m) meshes.current[i] = m }} visible={false}>
          <octahedronGeometry args={[0.16, 0]} />
          <meshBasicMaterial color="#00e5ff" toneMapped={false} />
        </mesh>
      ))}
    </>
  )
}
