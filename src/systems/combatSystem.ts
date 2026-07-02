import { usePlayerStore } from './playerStore'
import { PLAYER } from '../game/constants'

// Applies incoming damage to the player: shield absorbs first, then health.
// Returns the resulting health (0 means dead). Also flags the damage overlay.
export function damagePlayer(amount: number): number {
  const s = usePlayerStore.getState()
  if (!s.alive) return 0

  let shield = s.shield
  let health = s.health
  let remaining = amount

  if (shield > 0) {
    const absorbed = Math.min(shield, remaining)
    shield -= absorbed
    remaining -= absorbed
  }
  if (remaining > 0) {
    health = Math.max(0, health - remaining)
  }

  const alive = health > 0
  s.syncVitals({ shield, health, alive })
  s.pushDamage()
  return health
}

export function healPlayer(amount: number): void {
  const s = usePlayerStore.getState()
  s.syncVitals({ health: Math.min(PLAYER.maxHealth, s.health + amount) })
}
