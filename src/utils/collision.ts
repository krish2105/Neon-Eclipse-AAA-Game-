import type { AABB } from '../data/levelConfig'

// Resolve a circle (player/enemy footprint) against a list of axis-aligned boxes
// in the XZ plane. Returns the corrected position. Simple push-out; good enough
// for a compact hand-authored level and cheap on a MacBook.
export function resolveCircleAABB(
  x: number,
  z: number,
  radius: number,
  boxes: AABB[],
): [number, number] {
  let px = x
  let pz = z
  for (const box of boxes) {
    // closest point on the box to the circle center
    const cx = Math.max(box.minX, Math.min(px, box.maxX))
    const cz = Math.max(box.minZ, Math.min(pz, box.maxZ))
    const dx = px - cx
    const dz = pz - cz
    const d2 = dx * dx + dz * dz

    if (d2 < radius * radius) {
      const d = Math.sqrt(d2)
      if (d > 1e-5) {
        // push out along the closest-point normal
        const nx = dx / d
        const nz = dz / d
        const push = radius - d
        px += nx * push
        pz += nz * push
      } else {
        // center is inside the box — push out along the shallowest axis
        const toLeft = px - box.minX
        const toRight = box.maxX - px
        const toBack = pz - box.minZ
        const toFront = box.maxZ - pz
        const minPen = Math.min(toLeft, toRight, toBack, toFront)
        if (minPen === toLeft) px = box.minX - radius
        else if (minPen === toRight) px = box.maxX + radius
        else if (minPen === toBack) pz = box.minZ - radius
        else pz = box.maxZ + radius
      }
    }
  }
  return [px, pz]
}

// Does the segment from (x0,z0) to (x1,z1) cross any box? Used for line-of-sight
// checks so enemies can't see the player through walls.
export function segmentBlocked(
  x0: number,
  z0: number,
  x1: number,
  z1: number,
  boxes: AABB[],
): boolean {
  const steps = Math.ceil(Math.hypot(x1 - x0, z1 - z0) / 0.6)
  for (let i = 1; i < steps; i++) {
    const t = i / steps
    const px = x0 + (x1 - x0) * t
    const pz = z0 + (z1 - z0) * t
    for (const box of boxes) {
      if (px >= box.minX && px <= box.maxX && pz >= box.minZ && pz <= box.maxZ) {
        return true
      }
    }
  }
  return false
}
