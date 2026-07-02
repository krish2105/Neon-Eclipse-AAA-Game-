// Level blockout for District Zero. Geometry is procedural boxes; this file is the
// single source of truth for both rendering and collision so they never drift.

export interface AABB {
  minX: number
  minZ: number
  maxX: number
  maxZ: number
}

export interface BuildingProp {
  center: [number, number, number]
  size: [number, number, number]
  color: string
  emissive?: string
  emissiveIntensity?: number
}

export interface NeonSign {
  pos: [number, number, number]
  text: string
  color: string
  rotationY: number
  size?: number
}

export interface CameraProp {
  id: string
  pos: [number, number, number]
  facingYaw: number // direction the camera looks (radians)
}

export interface PatrolRoute {
  id: string
  kind: 'patrol'
  spawn: [number, number]
  waypoints: [number, number][]
}

export interface PointLightDef {
  pos: [number, number, number]
  color: string
  intensity: number
  distance: number
}

const b = (minX: number, minZ: number, maxX: number, maxZ: number): AABB => ({ minX, minZ, maxX, maxZ })

// ---------- Static collision (XZ axis-aligned boxes) ----------
export const STATIC_COLLIDERS: AABB[] = [
  // outer boundary walls
  b(-23, -55, -22, 25),
  b(22, -55, 23, 25),
  b(-23, 24, 23, 25),
  b(-23, -55, 23, -54),

  // alley flanking buildings
  b(-17, 8, -5, 24),
  b(5, 8, 17, 24),

  // scenery towers (west / east margins)
  b(-22, -50, -17, -20),
  b(17, -50, 22, -20),
  b(-22, -6, -17, 20),
  b(17, -6, 22, 20),

  // relay facade (with side-door gap x[4,8])
  b(-16, -9, 4, -8),
  b(8, -9, 16, -8),

  // facility interior walls
  b(-13, -44, -12, -9),
  b(12, -44, 13, -9),
  b(-13, -44, 13, -43),

  // corridor / vault divider (doorway gap x[-2,2])
  b(-13, -30, -2, -29),
  b(2, -30, 13, -29),

  // street cover crates
  b(-9, -3, -7, -1),
  b(3, -5, 5, -3),
  b(-1, 1, 1, 3),
]

// The side door is a *dynamic* collider — present until hacked open.
export const SIDE_DOOR_COLLIDER: AABB = b(4, -9, 8, -8)

// ---------- Rendered buildings ----------
export const BUILDINGS: BuildingProp[] = [
  { center: [-11, 9, 16], size: [12, 18, 16], color: '#0a1020', emissive: '#12203a', emissiveIntensity: 0.5 },
  { center: [11, 11, 16], size: [12, 22, 16], color: '#0b0f1e', emissive: '#1a1030', emissiveIntensity: 0.5 },
  { center: [-19.5, 13, -35], size: [5, 26, 30], color: '#080b16', emissive: '#101a30', emissiveIntensity: 0.4 },
  { center: [19.5, 15, -35], size: [5, 30, 30], color: '#0a0810', emissive: '#20103a', emissiveIntensity: 0.4 },
  { center: [-19.5, 10, 7], size: [5, 20, 26], color: '#080b16', emissive: '#101a30', emissiveIntensity: 0.4 },
  { center: [19.5, 12, 7], size: [5, 24, 26], color: '#0a0810', emissive: '#20103a', emissiveIntensity: 0.4 },
  // relay station facade block
  { center: [-6, 3.5, -8.5], size: [20, 7, 1], color: '#10131f', emissive: '#08202a', emissiveIntensity: 0.6 },
  { center: [12, 3.5, -8.5], size: [8, 7, 1], color: '#10131f', emissive: '#08202a', emissiveIntensity: 0.6 },
  // facility shell (visual roofline hint via low walls)
  { center: [-12.5, 2, -26.5], size: [1, 4, 35], color: '#0c1018', emissive: '#0a2230', emissiveIntensity: 0.35 },
  { center: [12.5, 2, -26.5], size: [1, 4, 35], color: '#0c1018', emissive: '#0a2230', emissiveIntensity: 0.35 },
  { center: [0, 2, -43.5], size: [25, 4, 1], color: '#0c1018', emissive: '#2a0a1a', emissiveIntensity: 0.35 },
]

// ---------- Neon signage ----------
export const NEON_SIGNS: NeonSign[] = [
  { pos: [-4.7, 5, 12], text: 'KESTREL REACH', color: '#ff2d95', rotationY: Math.PI / 2, size: 1.1 },
  { pos: [4.7, 7, 6], text: 'NOODLE 24H', color: '#ffb43d', rotationY: -Math.PI / 2, size: 0.9 },
  { pos: [-4.7, 3, 2], text: '電脳 // 0', color: '#00e5ff', rotationY: Math.PI / 2, size: 1.0 },
  { pos: [-2, 5.4, -8.35], text: 'HELIX RELAY', color: '#00e5ff', rotationY: 0, size: 1.0 },
  { pos: [11, 4.6, -8.35], text: 'AUTH ONLY', color: '#ff3b52', rotationY: 0, size: 0.6 },
  { pos: [0, 2.4, -42.9], text: 'DATA VAULT — CLASS V', color: '#b16bff', rotationY: 0, size: 0.7 },
]

// ---------- Security cameras ----------
export const CAMERAS: CameraProp[] = [
  { id: 'cam-a', pos: [-8, 2.7, -16], facingYaw: Math.PI * 0.75 },
  { id: 'cam-b', pos: [8, 2.7, -24], facingYaw: -Math.PI * 0.75 },
]

// ---------- Patrol routes (street + one interior) ----------
export const PATROLS: PatrolRoute[] = [
  { id: 'g1', kind: 'patrol', spawn: [-10, 2], waypoints: [[-10, 2], [-10, -5], [-3, -5]] },
  { id: 'g2', kind: 'patrol', spawn: [10, -2], waypoints: [[10, -2], [2, -6], [10, -6]] },
  { id: 'g3', kind: 'patrol', spawn: [0, -2], waypoints: [[0, -2], [-6, 3], [6, 3]] },
  { id: 'g4', kind: 'patrol', spawn: [8, -5], waypoints: [[8, -5], [0, -3], [8, -1]] },
  { id: 'g5', kind: 'patrol', spawn: [-8, -20], waypoints: [[-8, -20], [8, -20], [8, -14], [-8, -14]] },
]

export const ELITE_SPAWN: [number, number, number] = [0, 0, -34]

// ---------- Lighting ----------
// Intensities are tuned for three.js physically-based falloff (decay 2), so the
// candela values look large but land at a readable neon glow in-scene.
export const POINT_LIGHTS: PointLightDef[] = [
  { pos: [0, 5, 12], color: '#ff2d95', intensity: 90, distance: 28 },
  { pos: [0, 5, 2], color: '#00e5ff', intensity: 80, distance: 30 },
  { pos: [6, 4, -6], color: '#00e5ff', intensity: 70, distance: 20 },
  { pos: [0, 5, -18], color: '#2f6bff', intensity: 75, distance: 26 },
  { pos: [0, 5, -38], color: '#b16bff', intensity: 90, distance: 26 },
  { pos: [-12, 4, 0], color: '#4dffa6', intensity: 70, distance: 22 },
]
