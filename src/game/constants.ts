// Central tuning constants for Neon Eclipse: District Zero.
// Kept in one place so gameplay feel can be tuned without hunting through systems.

export const PLAYER = {
  radius: 0.5,
  height: 1.8,
  eyeHeight: 1.55,
  walkSpeed: 5.2,
  sprintSpeed: 8.6,
  crouchSpeed: 2.6,
  acceleration: 60,
  friction: 12,
  jumpVelocity: 7.2,
  gravity: -20,
  maxHealth: 100,
  maxShield: 60,
  shieldRegenDelay: 4, // seconds after last damage before shield regenerates
  shieldRegenRate: 18, // per second
  maxStamina: 100,
  staminaDrain: 24, // per second while sprinting
  staminaRegen: 16, // per second while not sprinting
  staminaSprintThreshold: 8, // must have at least this to start sprinting
} as const

export const CAMERA = {
  distance: 5.2,
  aimDistance: 3.0,
  height: 2.1,
  shoulderOffset: 0.9,
  minPitch: -0.9,
  maxPitch: 0.8,
  followLerp: 12,
  fov: 62,
  aimFov: 48,
} as const

export const COMBAT = {
  playerHitRadius: 0.9, // enemy shots vs player generosity
  enemyBodyRadius: 0.7,
  headMultiplier: 2.0,
  maxShootRange: 60,
} as const

export const STEALTH = {
  baseViewDistance: 16,
  alarmViewDistance: 26,
  fovDegrees: 90,
  crouchDistanceMultiplier: 0.55,
  sprintDistanceMultiplier: 1.35,
  detectRate: 1.35, // detection meter fill per second at close range
  decayRate: 0.5, // detection meter decay per second when unseen
  noiseRadiusOnShoot: 22,
} as const

export const HACK = {
  doorDuration: 2.4,
  cameraDuration: 1.6,
  vaultDuration: 4.0,
  interactRange: 3.2,
} as const

export const SCAN = {
  duration: 6,
  cooldown: 12,
  range: 45,
} as const

// World bounds (XZ). Used for clamping and the boundary walls.
export const WORLD_BOUNDS = {
  minX: -22,
  maxX: 22,
  minZ: -54,
  maxZ: 24,
} as const

export type GraphicsPreset = 'low' | 'medium' | 'high'
