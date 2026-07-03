export type DifficultyId = 'recruit' | 'agent' | 'veteran' | 'legend'

export interface DifficultyDef {
  id: DifficultyId
  name: string
  blurb: string
  // player-side
  playerHealthMod: number
  ammoMod: number
  shieldRegenMod: number
  // enemy-side
  enemyDamageMod: number
  enemyHealthMod: number
  enemyAccuracyMod: number
  detectionRateMod: number
  // reward
  scoreMultiplier: number
}

export const DIFFICULTIES: DifficultyDef[] = [
  {
    id: 'recruit',
    name: 'Recruit',
    blurb: 'Forgiving. Enemies hit softly and notice you slowly.',
    playerHealthMod: 1.3, ammoMod: 1.5, shieldRegenMod: 1.4,
    enemyDamageMod: 0.6, enemyHealthMod: 0.8, enemyAccuracyMod: 0.7, detectionRateMod: 0.7,
    scoreMultiplier: 0.8,
  },
  {
    id: 'agent',
    name: 'Agent',
    blurb: 'The intended experience. Balanced risk and reward.',
    playerHealthMod: 1, ammoMod: 1, shieldRegenMod: 1,
    enemyDamageMod: 1, enemyHealthMod: 1, enemyAccuracyMod: 1, detectionRateMod: 1,
    scoreMultiplier: 1,
  },
  {
    id: 'veteran',
    name: 'Veteran',
    blurb: 'Tougher patrols, sharper eyes, leaner supplies.',
    playerHealthMod: 0.85, ammoMod: 0.8, shieldRegenMod: 0.85,
    enemyDamageMod: 1.4, enemyHealthMod: 1.3, enemyAccuracyMod: 1.25, detectionRateMod: 1.3,
    scoreMultiplier: 1.35,
  },
  {
    id: 'legend',
    name: 'Legend',
    blurb: 'Lethal. One mistake ends the run. Maximum score.',
    playerHealthMod: 0.7, ammoMod: 0.7, shieldRegenMod: 0.6,
    enemyDamageMod: 1.9, enemyHealthMod: 1.6, enemyAccuracyMod: 1.5, detectionRateMod: 1.6,
    scoreMultiplier: 1.8,
  },
]

export const DIFFICULTIES_BY_ID: Record<DifficultyId, DifficultyDef> = Object.fromEntries(
  DIFFICULTIES.map((d) => [d.id, d]),
) as Record<DifficultyId, DifficultyDef>

export const DEFAULT_DIFFICULTY: DifficultyId = 'agent'

export function difficultyById(id: DifficultyId): DifficultyDef {
  return DIFFICULTIES_BY_ID[id] ?? DIFFICULTIES[1]
}
