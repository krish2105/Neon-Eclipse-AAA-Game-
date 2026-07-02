import { useEffect, useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'

import { world, type EnemyRuntime, type EnemyState } from '../../../systems/world'
import { useGameStore } from '../../../systems/gameStore'
import { useMissionStore } from '../../../systems/missionStore'
import { usePlayerStore } from '../../../systems/playerStore'
import { audio } from '../../../systems/audioManager'
import { damagePlayer } from '../../../systems/combatSystem'
import { canSee, detectionGain } from '../../../systems/aiSystem'
import { resolveCircleAABB } from '../../../utils/collision'
import { angleDelta } from '../../../utils/math'
import { STEALTH } from '../../constants'
import { ENEMY_DEFS, type EnemyKind } from '../../../data/enemies'

interface EnemyProps {
  id: string
  kind: EnemyKind
  spawn: [number, number]
  waypoints?: [number, number][]
}

const ENEMY_RADIUS = 0.45

export default function Enemy({ id, kind, spawn, waypoints }: EnemyProps) {
  const def = ENEMY_DEFS[kind]
  const group = useRef<THREE.Group>(null)
  const bar = useRef<THREE.Group>(null)
  const barFill = useRef<THREE.Mesh>(null)
  const eye = useRef<THREE.Mesh>(null)
  const outline = useRef<THREE.Mesh>(null)
  const camera = useThree((s) => s.camera)

  // runtime refs
  const health = useRef(def.maxHealth)
  const alive = useRef(true)
  const state = useRef<EnemyState>('patrol')
  const detection = useRef(0)
  const wasDetected = useRef(false)
  const wp = useRef(0)
  const fireTimer = useRef(def.fireInterval * Math.random())
  const searchTimer = useRef(0)
  const yaw = useRef(0)

  const runtime = useMemo<EnemyRuntime>(
    () => ({
      id,
      def,
      pos: new THREE.Vector3(spawn[0], 1, spawn[1]),
      yaw: 0,
      health: def.maxHealth,
      alive: true,
      state: 'patrol',
      detection: 0,
      takeHit: (damage: number) => {
        if (!alive.current) return false
        health.current -= damage
        detection.current = 1 // getting shot means they know you're here
        state.current = 'chase'
        world.lastKnownPlayer = world.playerPos.clone()
        if (health.current <= 0) {
          alive.current = false
          runtime.alive = false
          state.current = 'dead'
          return true
        }
        return false
      },
    }),
    [id, def, spawn],
  )

  useEffect(() => {
    world.registerEnemy(runtime)
    return () => world.unregisterEnemy(id)
  }, [runtime, id])

  useFrame((_, rawDt) => {
    if (useGameStore.getState().phase !== 'playing') return
    const dt = Math.min(rawDt, 0.05)
    const pos = runtime.pos

    if (!alive.current) {
      if (group.current) {
        group.current.visible = true
        // collapse the body when dead
        group.current.scale.y = Math.max(0.15, group.current.scale.y - dt * 2)
        group.current.position.y = -0.4
      }
      if (bar.current) bar.current.visible = false
      runtime.detection = 0
      return
    }

    const alarm = useMissionStore.getState().alarm
    const sprinting = usePlayerStore.getState().sprinting
    const px = world.playerPos.x
    const pz = world.playerPos.z

    // ---- effective view distance (stealth modifiers) ----
    let viewDist = alarm ? STEALTH.alarmViewDistance : STEALTH.baseViewDistance
    if (world.crouching) viewDist *= STEALTH.crouchDistanceMultiplier
    if (sprinting) viewDist *= STEALTH.sprintDistanceMultiplier

    const sees = canSee(pos.x, pos.z, yaw.current, px, pz, viewDist, (STEALTH.fovDegrees * Math.PI) / 180)
    const dist = Math.hypot(px - pos.x, pz - pos.z)

    // ---- detection meter ----
    if (sees) {
      detection.current = Math.min(1, detection.current + detectionGain(dist, viewDist, STEALTH.detectRate, def.detectMultiplier) * dt)
    } else {
      detection.current = Math.max(0, detection.current - STEALTH.decayRate * dt)
    }

    // rising-edge full detection => count it once + go loud
    if (detection.current >= 1 && !wasDetected.current) {
      wasDetected.current = true
      useMissionStore.getState().incDetected()
      audio.play('alert')
      world.lastKnownPlayer = new THREE.Vector3(px, 1, pz)
      // alert nearby friends
      world.raiseNoise(pos.x, pos.z, 14)
    }
    if (detection.current < 0.12) wasDetected.current = false

    // ---- state machine ----
    if (detection.current >= 1) state.current = sees ? 'attack' : 'chase'
    else if (state.current === 'chase' || state.current === 'attack') {
      if (!sees) {
        state.current = 'search'
        searchTimer.current = 4
      }
    } else if (detection.current > 0.35) state.current = 'alert'
    else if (state.current === 'alert' && detection.current <= 0.2) state.current = 'patrol'

    // ---- behavior ----
    let targetX = pos.x
    let targetZ = pos.z
    let speed = 0
    let facePlayer = false

    switch (state.current) {
      case 'patrol':
      case 'idle': {
        if (waypoints && waypoints.length > 0) {
          const [wx, wz] = waypoints[wp.current % waypoints.length]
          targetX = wx
          targetZ = wz
          speed = def.moveSpeed
          if (Math.hypot(wx - pos.x, wz - pos.z) < 0.5) wp.current++
        }
        break
      }
      case 'alert': {
        facePlayer = true
        // creep toward the player a touch
        targetX = px
        targetZ = pz
        speed = def.moveSpeed * 0.4
        break
      }
      case 'chase': {
        facePlayer = true
        targetX = world.lastKnownPlayer?.x ?? px
        targetZ = world.lastKnownPlayer?.z ?? pz
        speed = def.chaseSpeed
        break
      }
      case 'attack': {
        facePlayer = true
        world.lastKnownPlayer = new THREE.Vector3(px, 1, pz)
        // maintain a firing standoff distance
        if (dist > def.fireRange * 0.75) {
          targetX = px
          targetZ = pz
          speed = def.chaseSpeed
        } else if (dist < def.fireRange * 0.4) {
          // back off
          targetX = pos.x - (px - pos.x)
          targetZ = pos.z - (pz - pos.z)
          speed = def.moveSpeed
        }
        // shoot
        fireTimer.current -= dt
        if (fireTimer.current <= 0) {
          fireTimer.current = def.fireInterval
          world.emitEffect({ type: 'enemyMuzzle', pos: [pos.x, 1.3, pos.z], color: def.accentColor })
          const hitChance = def.accuracy * (1 - 0.45 * Math.min(1, dist / def.fireRange)) * (sprinting ? 0.7 : 1)
          if (Math.random() < hitChance) damagePlayer(def.fireDamage)
        }
        break
      }
      case 'search': {
        facePlayer = false
        const t = world.lastKnownPlayer
        targetX = t?.x ?? pos.x
        targetZ = t?.z ?? pos.z
        speed = def.moveSpeed * 0.9
        searchTimer.current -= dt
        if (searchTimer.current <= 0 || Math.hypot(targetX - pos.x, targetZ - pos.z) < 0.6) {
          state.current = 'patrol'
          detection.current = 0
        }
        break
      }
      default:
        break
    }

    // ---- move with collision ----
    if (speed > 0) {
      const dx = targetX - pos.x
      const dz = targetZ - pos.z
      const len = Math.hypot(dx, dz)
      if (len > 0.05) {
        const step = Math.min(speed * dt, len)
        let nx = pos.x + (dx / len) * step
        let nz = pos.z + (dz / len) * step
        ;[nx, nz] = resolveCircleAABB(nx, nz, ENEMY_RADIUS, world.colliders())
        pos.x = nx
        pos.z = nz
      }
    }

    // ---- facing ----
    const desiredYaw = facePlayer
      ? Math.atan2(px - pos.x, pz - pos.z)
      : Math.atan2(targetX - pos.x, targetZ - pos.z)
    if (speed > 0 || facePlayer) {
      yaw.current += angleDelta(yaw.current, desiredYaw) * Math.min(1, dt * 8)
    }

    // publish runtime
    runtime.detection = detection.current
    runtime.state = state.current
    runtime.yaw = yaw.current
    runtime.health = health.current

    // ---- visuals ----
    if (group.current) {
      group.current.position.set(pos.x, 0, pos.z)
      group.current.rotation.y = yaw.current
    }
    if (eye.current) {
      const mat = eye.current.material as THREE.MeshBasicMaterial
      const alertColor = state.current === 'attack' || state.current === 'chase'
        ? '#ff3b52'
        : detection.current > 0.35
          ? '#ffb43d'
          : def.accentColor
      mat.color.set(alertColor)
    }
    // scan highlight
    const scan = usePlayerStore.getState().scanActive
    if (outline.current) outline.current.visible = scan
    // health bar
    if (bar.current && barFill.current) {
      const show = health.current < def.maxHealth
      bar.current.visible = show
      if (show) {
        bar.current.position.set(pos.x, 2.4, pos.z)
        bar.current.lookAt(camera.position)
        const frac = Math.max(0, health.current / def.maxHealth)
        barFill.current.scale.x = frac
        barFill.current.position.x = -(1 - frac) * 0.5
      }
    }
  })

  return (
    <>
      <group ref={group} position={[spawn[0], 0, spawn[1]]}>
        {/* body */}
        <mesh position={[0, 1.0, 0]} castShadow>
          <capsuleGeometry args={[0.38, 1.0, 6, 12]} />
          <meshStandardMaterial color={def.bodyColor} roughness={0.55} metalness={0.5} />
        </mesh>
        {/* head */}
        <mesh position={[0, 1.75, 0]}>
          <boxGeometry args={[0.4, 0.4, 0.4]} />
          <meshStandardMaterial color="#05070d" roughness={0.4} metalness={0.6} />
        </mesh>
        {/* visor eye (faces +Z) */}
        <mesh ref={eye} position={[0, 1.78, 0.22]}>
          <boxGeometry args={[0.3, 0.09, 0.05]} />
          <meshBasicMaterial color={def.accentColor} toneMapped={false} />
        </mesh>
        {/* shoulder accents */}
        <mesh position={[0, 1.35, 0]}>
          <boxGeometry args={[0.95, 0.12, 0.5]} />
          <meshStandardMaterial color={def.accentColor} emissive={def.accentColor} emissiveIntensity={0.4} roughness={0.4} />
        </mesh>
        {/* scan outline */}
        <mesh ref={outline} position={[0, 1.1, 0]} visible={false}>
          <capsuleGeometry args={[0.5, 1.2, 4, 8]} />
          <meshBasicMaterial color={def.accentColor} wireframe toneMapped={false} transparent opacity={0.8} />
        </mesh>
      </group>

      {/* health bar billboard */}
      <group ref={bar} visible={false}>
        <mesh>
          <planeGeometry args={[1.02, 0.14]} />
          <meshBasicMaterial color="#000000" transparent opacity={0.6} />
        </mesh>
        <mesh ref={barFill} position={[0, 0, 0.01]}>
          <planeGeometry args={[1, 0.1]} />
          <meshBasicMaterial color={def.accentColor} toneMapped={false} />
        </mesh>
      </group>
    </>
  )
}
