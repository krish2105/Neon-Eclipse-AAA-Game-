import * as THREE from 'three'

export interface RaySphere {
  center: THREE.Vector3
  radius: number
}

// Returns the distance along the ray to the nearest sphere hit, plus its index,
// or null if nothing was hit within maxRange. Used for hitscan shooting.
export function raycastSpheres(
  origin: THREE.Vector3,
  dir: THREE.Vector3,
  spheres: RaySphere[],
  maxRange: number,
): { index: number; distance: number } | null {
  let best: { index: number; distance: number } | null = null
  const oc = new THREE.Vector3()
  for (let i = 0; i < spheres.length; i++) {
    const s = spheres[i]
    oc.copy(origin).sub(s.center)
    const b = oc.dot(dir)
    const c = oc.dot(oc) - s.radius * s.radius
    const disc = b * b - c
    if (disc < 0) continue
    const sqrt = Math.sqrt(disc)
    let t = -b - sqrt
    if (t < 0) t = -b + sqrt
    if (t < 0 || t > maxRange) continue
    if (!best || t < best.distance) best = { index: i, distance: t }
  }
  return best
}
