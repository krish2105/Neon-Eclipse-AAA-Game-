import * as THREE from 'three'
import type { EnemyDef } from '../data/enemies'
import { STATIC_COLLIDERS, SIDE_DOOR_COLLIDER, type AABB } from '../data/levelConfig'
import type { HackableType } from './hackingSystem'

// A tiny mutable runtime shared across the frame loop. Deliberately NOT React
// state: reading/writing these every frame must never trigger re-renders.

export type EnemyState = 'patrol' | 'idle' | 'alert' | 'chase' | 'attack' | 'search' | 'dead'

export interface EnemyRuntime {
  id: string
  def: EnemyDef
  pos: THREE.Vector3 // live world position (owned by the Enemy component)
  yaw: number
  health: number
  alive: boolean
  state: EnemyState
  detection: number // 0..1 personal detection meter
  // applied by the player's hitscan; returns true if this shot killed it
  takeHit: (damage: number) => boolean
}

// ---- effect event bus (muzzle flash, hit sparks, scan pulse, ...) ----
export type EffectType = 'muzzle' | 'hit' | 'enemyMuzzle' | 'scan' | 'hackPulse' | 'death'
export interface EffectEvent {
  type: EffectType
  pos: [number, number, number]
  color?: string
  dir?: [number, number, number]
}
type EffectListener = (e: EffectEvent) => void

// ---- interactables (hackable door / cameras / vault terminal) ----
export interface Interactable {
  id: string
  type: HackableType
  pos: THREE.Vector3
  range: number
  duration: number
  label: string
  active: boolean // still hackable
  progress: number // 0..1
  onComplete: () => void
}

class World {
  playerPos = new THREE.Vector3(0, 1, 20)
  playerYaw = Math.PI
  playerAlive = true
  lastKnownPlayer: THREE.Vector3 | null = null
  doorOpen = false

  // camera rig (written by Player from mouse input, read by ThirdPersonCamera)
  camYaw = Math.PI
  camPitch = -0.12
  aiming = false
  crouching = false
  shake = 0 // decaying camera-shake energy

  enemies: EnemyRuntime[] = []
  interactables: Interactable[] = []
  cameraDetections: Record<string, number> = {}
  private effectListeners = new Set<EffectListener>()

  reset(): void {
    this.enemies = []
    this.interactables = []
    this.cameraDetections = {}
    this.lastKnownPlayer = null
    this.playerAlive = true
    this.doorOpen = false
    this.shake = 0
  }

  // Highest current detection meter across all live enemies and cameras (0..1).
  maxDetection(): number {
    let m = 0
    for (const e of this.enemies) if (e.alive && e.detection > m) m = e.detection
    for (const id in this.cameraDetections) {
      if (this.cameraDetections[id] > m) m = this.cameraDetections[id]
    }
    return m
  }

  // Active collision set = static geometry plus the side door until it's opened.
  colliders(): AABB[] {
    return this.doorOpen ? STATIC_COLLIDERS : [...STATIC_COLLIDERS, SIDE_DOOR_COLLIDER]
  }

  registerInteractable(i: Interactable): void {
    this.interactables.push(i)
  }
  unregisterInteractable(id: string): void {
    this.interactables = this.interactables.filter((i) => i.id !== id)
  }

  registerEnemy(e: EnemyRuntime): void {
    this.enemies.push(e)
  }
  unregisterEnemy(id: string): void {
    this.enemies = this.enemies.filter((e) => e.id !== id)
  }

  onEffect(cb: EffectListener): () => void {
    this.effectListeners.add(cb)
    return () => this.effectListeners.delete(cb)
  }
  emitEffect(e: EffectEvent): void {
    this.effectListeners.forEach((cb) => cb(e))
  }

  // A loud event (gunshot) that pulls nearby enemies to a position.
  raiseNoise(x: number, z: number, radius: number): void {
    const p = new THREE.Vector3(x, 1, z)
    for (const e of this.enemies) {
      if (!e.alive) continue
      if (e.pos.distanceTo(p) <= radius) {
        this.lastKnownPlayer = p.clone()
        if (e.state === 'patrol' || e.state === 'idle') e.state = 'alert'
      }
    }
  }
}

export const world = new World()
