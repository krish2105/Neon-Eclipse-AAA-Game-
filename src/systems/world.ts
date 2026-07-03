import * as THREE from 'three'
import type { EnemyDef } from '../data/enemies'
import { STATIC_COLLIDERS, SIDE_DOOR_COLLIDER, type AABB } from '../data/levelConfig'
import { DISTRICT_1, type DistrictDef } from '../data/districts'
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
  // EMP / stun for a number of seconds
  stun: (seconds: number) => void
}

export type GadgetType = 'lure' | 'emp'

export interface GadgetThrow {
  type: GadgetType
  from: [number, number, number]
  vel: [number, number, number]
  color: string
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

  // photo-mode orbit camera
  photo = { yaw: 0, pitch: 0.2, dist: 6, fov: 55 }

  enemies: EnemyRuntime[] = []
  interactables: Interactable[] = []
  cameraDetections: Record<string, number> = {}
  private effectListeners = new Set<EffectListener>()

  // effective player stats for the session (character perks × difficulty)
  stats = {
    maxHealth: 100, maxShield: 60, maxStamina: 100,
    speedMod: 1, detectionMod: 1, startWeapon: 0, ammoMod: 1, shieldRegenMod: 1,
  }
  // difficulty-scaled enemy modifiers
  enemyMods = { damage: 1, health: 1, accuracy: 1, detect: 1 }
  // active district geometry (set per session; defaults to district 1)
  activeColliders: AABB[] = STATIC_COLLIDERS
  sideDoor: AABB | null = SIDE_DOOR_COLLIDER
  district: DistrictDef = DISTRICT_1

  reset(): void {
    this.enemies = []
    this.interactables = []
    this.cameraDetections = {}
    this.lastKnownPlayer = null
    this.playerAlive = true
    this.doorOpen = false
    this.shake = 0
    this.pendingThrows = []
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

  // Active collision set = active district geometry plus the side door until opened.
  colliders(): AABB[] {
    if (this.doorOpen || !this.sideDoor) return this.activeColliders
    return [...this.activeColliders, this.sideDoor]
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

  pendingThrows: GadgetThrow[] = []
  throwGadget(t: GadgetThrow): void {
    this.pendingThrows.push(t)
  }
  consumeThrows(): GadgetThrow[] {
    if (this.pendingThrows.length === 0) return this.pendingThrows
    const out = this.pendingThrows
    this.pendingThrows = []
    return out
  }

  // Gadget detonation: lures pull enemies to the spot; EMP stuns them.
  detonateGadget(type: GadgetType, x: number, z: number): void {
    if (type === 'lure') {
      this.lastKnownPlayer = new THREE.Vector3(x, 1, z)
      this.raiseNoise(x, z, 22)
    } else {
      const p = new THREE.Vector3(x, 1, z)
      for (const e of this.enemies) {
        if (e.alive && e.pos.distanceTo(p) <= 7) e.stun(2.6)
      }
    }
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
