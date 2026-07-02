export type EnemyKind = 'patrol' | 'elite'

export interface EnemyDef {
  kind: EnemyKind
  name: string
  maxHealth: number
  moveSpeed: number
  chaseSpeed: number
  fireDamage: number
  fireInterval: number // seconds between shots
  fireRange: number
  accuracy: number // 0..1 chance to hit at ideal range
  detectMultiplier: number // multiplies base detection rate
  bodyColor: string
  accentColor: string
}

export const PATROL_GUARD: EnemyDef = {
  kind: 'patrol',
  name: 'Helix Sentinel',
  maxHealth: 60,
  moveSpeed: 2.2,
  chaseSpeed: 4.4,
  fireDamage: 9,
  fireInterval: 1.1,
  fireRange: 22,
  accuracy: 0.55,
  detectMultiplier: 1,
  bodyColor: '#1b2740',
  accentColor: '#00e5ff',
}

export const ELITE_GUARD: EnemyDef = {
  kind: 'elite',
  name: 'Obsidian Vanguard',
  maxHealth: 170,
  moveSpeed: 3.2,
  chaseSpeed: 6.0,
  fireDamage: 16,
  fireInterval: 0.8,
  fireRange: 28,
  accuracy: 0.7,
  detectMultiplier: 1.8,
  bodyColor: '#2a1030',
  accentColor: '#ff2d95',
}

export const ENEMY_DEFS: Record<EnemyKind, EnemyDef> = {
  patrol: PATROL_GUARD,
  elite: ELITE_GUARD,
}
