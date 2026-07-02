import { segmentBlocked } from '../utils/collision'
import { STATIC_COLLIDERS } from '../data/levelConfig'
import { angleDelta } from '../utils/math'

// Shared perception helper used by both enemies and cameras.
// Returns whether the viewer can currently see the target point.
export function canSee(
  viewerX: number,
  viewerZ: number,
  viewerYaw: number,
  targetX: number,
  targetZ: number,
  viewDistance: number,
  fovRad: number,
): boolean {
  const dx = targetX - viewerX
  const dz = targetZ - viewerZ
  const dist = Math.hypot(dx, dz)
  if (dist > viewDistance) return false

  // angle from viewer's forward (yaw 0 == +Z is not our convention; we use
  // heading where the enemy faces direction (sin,cos) as (dx,dz)).
  const angToTarget = Math.atan2(dx, dz)
  if (Math.abs(angleDelta(viewerYaw, angToTarget)) > fovRad / 2) return false

  // line of sight blocked by geometry?
  if (segmentBlocked(viewerX, viewerZ, targetX, targetZ, STATIC_COLLIDERS)) return false

  return true
}

// Distance-weighted detection gain: closer targets fill the meter faster.
export function detectionGain(
  dist: number,
  viewDistance: number,
  baseRate: number,
  multiplier: number,
): number {
  const closeness = 1 - Math.min(1, dist / viewDistance)
  return baseRate * (0.35 + closeness) * multiplier
}
