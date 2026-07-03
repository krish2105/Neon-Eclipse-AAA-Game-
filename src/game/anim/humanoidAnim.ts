import * as THREE from 'three'

// Pure, allocation-free procedural animation for the code-built humanoid. Drives
// limb rotations from a state + normalized speed. Shared by player and enemies so
// they animate identically. No skeletons/GLTF — just grouped mesh rotations.

export type HumanoidState = 'idle' | 'walk' | 'run' | 'aim' | 'hack' | 'hit' | 'dead'

export interface HumanoidRefs {
  root: THREE.Group | null
  hips: THREE.Group | null
  torso: THREE.Group | null
  head: THREE.Group | null
  armL: THREE.Group | null // upper arm (lower is its child, animated together for cheapness)
  armR: THREE.Group | null
  legL: THREE.Group | null
  legR: THREE.Group | null
}

export interface HumanoidParams {
  state: HumanoidState
  speed: number // 0..1 movement blend
  aiming: boolean
  phase: number // walk-cycle phase (radians)
  deadT: number // seconds since death (for collapse)
  hitT: number // seconds since last hit (for flinch)
}

const lerp = (a: number, b: number, t: number) => a + (b - a) * t

export function animateHumanoid(r: HumanoidRefs, p: HumanoidParams): void {
  if (!r.root) return

  const moving = p.speed > 0.05
  const running = p.state === 'run'
  const swingAmp = (running ? 0.95 : 0.6) * Math.min(1, p.speed)
  const armAmp = (running ? 0.8 : 0.45) * Math.min(1, p.speed)
  const s = Math.sin(p.phase)

  // ---- legs (opposite swing) ----
  if (r.legL) r.legL.rotation.x = lerp(r.legL.rotation.x, moving ? s * swingAmp : 0, 0.4)
  if (r.legR) r.legR.rotation.x = lerp(r.legR.rotation.x, moving ? -s * swingAmp : 0, 0.4)

  // ---- torso lean + breathing (rotation only — never touch positions/pivots) ----
  const lean = running ? 0.22 : moving ? 0.1 : 0
  const breathe = moving ? 0 : Math.sin(p.phase * 0.5) * 0.04
  if (r.torso) {
    r.torso.rotation.x = lerp(r.torso.rotation.x, lean + breathe + (p.hitT < 0.25 ? -0.4 : 0), 0.3)
  }

  // ---- head slight counter-bob / look ----
  if (r.head) r.head.rotation.x = lerp(r.head.rotation.x, moving ? -lean * 0.5 : breathe * 0.5, 0.3)

  // ---- arms ----
  if (p.aiming || p.state === 'aim') {
    // both arms forward toward the weapon
    if (r.armR) r.armR.rotation.x = lerp(r.armR.rotation.x, -1.45, 0.35)
    if (r.armL) r.armL.rotation.x = lerp(r.armL.rotation.x, -1.2, 0.35)
    if (r.armR) r.armR.rotation.z = lerp(r.armR.rotation.z, 0.12, 0.3)
    if (r.armL) r.armL.rotation.z = lerp(r.armL.rotation.z, -0.25, 0.3)
  } else if (p.state === 'hack') {
    if (r.armR) r.armR.rotation.x = lerp(r.armR.rotation.x, -1.3 + Math.sin(p.phase * 4) * 0.15, 0.3)
    if (r.armL) r.armL.rotation.x = lerp(r.armL.rotation.x, -0.5, 0.3)
    if (r.armR) r.armR.rotation.z = lerp(r.armR.rotation.z, 0, 0.3)
    if (r.armL) r.armL.rotation.z = lerp(r.armL.rotation.z, 0, 0.3)
  } else {
    // relaxed swing opposite to legs
    if (r.armL) r.armL.rotation.x = lerp(r.armL.rotation.x, moving ? -s * armAmp : 0, 0.35)
    if (r.armR) r.armR.rotation.x = lerp(r.armR.rotation.x, moving ? s * armAmp : 0, 0.35)
    if (r.armR) r.armR.rotation.z = lerp(r.armR.rotation.z, 0, 0.3)
    if (r.armL) r.armL.rotation.z = lerp(r.armL.rotation.z, 0, 0.3)
  }

  // ---- death collapse (used when Rapier ragdoll is disabled / Low preset) ----
  if (p.state === 'dead') {
    const k = Math.min(1, p.deadT * 2.2)
    if (r.root) {
      r.root.rotation.x = lerp(0, -Math.PI / 2, k)
      r.root.position.y = lerp(0, 0.2, k)
    }
  } else if (r.root) {
    r.root.rotation.x = lerp(r.root.rotation.x, 0, 0.3)
    r.root.position.y = lerp(r.root.position.y, 0, 0.3)
  }
}
