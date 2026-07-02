import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { world, type EffectEvent } from '../../../systems/world'

const MAX_SPARKS = 36
const MAX_RINGS = 8

interface SparkState {
  life: number
  max: number
  vx: number
  vy: number
  vz: number
}
interface RingState {
  life: number
  max: number
  grow: number
}

// Lightweight pooled VFX: muzzle flashes, hit sparks, death bursts (spheres) and
// scan / hack pulses (expanding rings). No allocations per frame, no React state.
export default function WeaponEffects() {
  const sparks = useRef<THREE.Mesh[]>([])
  const rings = useRef<THREE.Mesh[]>([])
  const sparkState = useMemo<SparkState[]>(
    () => Array.from({ length: MAX_SPARKS }, () => ({ life: 0, max: 0, vx: 0, vy: 0, vz: 0 })),
    [],
  )
  const ringState = useMemo<RingState[]>(
    () => Array.from({ length: MAX_RINGS }, () => ({ life: 0, max: 0, grow: 1 })),
    [],
  )

  useEffect(() => {
    const spawnSpark = (e: EffectEvent, count: number, speed: number, size: number, life: number) => {
      const color = e.color ?? '#ffe08a'
      for (let n = 0; n < count; n++) {
        const i = sparkState.findIndex((s) => s.life <= 0)
        if (i === -1) return
        const mesh = sparks.current[i]
        if (!mesh) return
        mesh.position.set(e.pos[0], e.pos[1], e.pos[2])
        mesh.scale.setScalar(size)
        mesh.visible = true
        ;(mesh.material as THREE.MeshBasicMaterial).color.set(color)
        sparkState[i].life = life
        sparkState[i].max = life
        sparkState[i].vx = (Math.random() - 0.5) * speed
        sparkState[i].vy = Math.random() * speed * 0.8
        sparkState[i].vz = (Math.random() - 0.5) * speed
      }
    }

    const spawnRing = (e: EffectEvent, life: number, grow: number) => {
      const i = ringState.findIndex((s) => s.life <= 0)
      if (i === -1) return
      const mesh = rings.current[i]
      if (!mesh) return
      mesh.position.set(e.pos[0], e.pos[1] + 0.1, e.pos[2])
      mesh.scale.setScalar(0.2)
      mesh.visible = true
      ;(mesh.material as THREE.MeshBasicMaterial).color.set(e.color ?? '#00e5ff')
      ringState[i].life = life
      ringState[i].max = life
      ringState[i].grow = grow
    }

    const unsub = world.onEffect((e) => {
      switch (e.type) {
        case 'muzzle': spawnSpark(e, 3, 6, 0.18, 0.12); break
        case 'enemyMuzzle': spawnSpark(e, 2, 4, 0.14, 0.12); break
        case 'hit': spawnSpark(e, 6, 7, 0.1, 0.35); break
        case 'death': spawnSpark(e, 14, 9, 0.14, 0.7); break
        case 'scan': spawnRing(e, 0.8, 60); break
        case 'hackPulse': spawnRing(e, 0.7, 10); break
      }
    })
    return unsub
  }, [sparkState, ringState])

  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 0.05)
    for (let i = 0; i < MAX_SPARKS; i++) {
      const s = sparkState[i]
      if (s.life <= 0) continue
      s.life -= dt
      const mesh = sparks.current[i]
      if (!mesh) continue
      if (s.life <= 0) {
        mesh.visible = false
        continue
      }
      mesh.position.x += s.vx * dt
      mesh.position.y += s.vy * dt
      mesh.position.z += s.vz * dt
      s.vy -= 8 * dt
      const k = s.life / s.max
      ;(mesh.material as THREE.MeshBasicMaterial).opacity = k
      mesh.scale.setScalar(Math.max(0.02, k) * 0.2)
    }

    for (let i = 0; i < MAX_RINGS; i++) {
      const r = ringState[i]
      if (r.life <= 0) continue
      r.life -= dt
      const mesh = rings.current[i]
      if (!mesh) continue
      if (r.life <= 0) {
        mesh.visible = false
        continue
      }
      const k = 1 - r.life / r.max
      mesh.scale.setScalar(0.2 + k * r.grow)
      ;(mesh.material as THREE.MeshBasicMaterial).opacity = (1 - k) * 0.7
    }
  })

  return (
    <>
      {Array.from({ length: MAX_SPARKS }).map((_, i) => (
        <mesh
          key={`s${i}`}
          ref={(m) => { if (m) sparks.current[i] = m }}
          visible={false}
        >
          <sphereGeometry args={[1, 6, 6]} />
          <meshBasicMaterial color="#ffe08a" toneMapped={false} transparent opacity={1} depthWrite={false} />
        </mesh>
      ))}
      {Array.from({ length: MAX_RINGS }).map((_, i) => (
        <mesh
          key={`r${i}`}
          ref={(m) => { if (m) rings.current[i] = m }}
          rotation={[-Math.PI / 2, 0, 0]}
          visible={false}
        >
          <ringGeometry args={[0.7, 1, 32]} />
          <meshBasicMaterial color="#00e5ff" toneMapped={false} transparent opacity={0.7} side={THREE.DoubleSide} depthWrite={false} />
        </mesh>
      ))}
    </>
  )
}
