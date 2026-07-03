import { world } from './world'
import { useGameStore } from './gameStore'
import { useMissionStore } from './missionStore'
import { usePlayerStore } from './playerStore'
import { useSettingsStore } from './settingsStore'
import { PLAYER } from '../game/constants'
import { checkpointById } from '../data/missionData'
import { characterById } from '../data/characters'
import { difficultyById } from '../data/difficulty'
import { districtById } from '../data/districts'

// Seeds the runtime world + stores for a fresh play session. Called once from the
// loading screen BEFORE the Canvas/GameRoot mount, so every subsystem (enemies,
// cameras, hackables) reads correct state on its first frame. Not a render-time
// side effect — safe under React concurrent/Suspense rendering.
export function setupSession(): void {
  const gs = useGameStore.getState()
  const cp = checkpointById(gs.loadCheckpointId)
  const char = characterById(gs.selectedCharacterId)
  const diff = difficultyById(useSettingsStore.getState().difficulty)

  world.district = districtById(gs.activeDistrictId)

  world.stats = {
    maxHealth: Math.round(PLAYER.maxHealth * char.perks.healthMod * diff.playerHealthMod),
    maxShield: Math.round(PLAYER.maxShield * char.perks.shieldMod),
    maxStamina: Math.round(PLAYER.maxStamina * char.perks.staminaMod),
    speedMod: char.perks.speedMod,
    detectionMod: char.perks.detectionMod,
    startWeapon: char.perks.startWeapon,
    ammoMod: diff.ammoMod,
    shieldRegenMod: diff.shieldRegenMod,
  }
  world.enemyMods = {
    damage: diff.enemyDamageMod,
    health: diff.enemyHealthMod,
    accuracy: diff.enemyAccuracyMod,
    detect: diff.detectionRateMod,
  }

  world.reset()
  world.playerPos.set(cp.spawn[0], 1, cp.spawn[2])
  world.playerYaw = cp.spawnYaw
  world.camYaw = cp.spawnYaw
  world.camPitch = -0.12
  world.doorOpen = cp.objectiveIndex >= 2

  useMissionStore.getState().reset(cp.objectiveIndex, cp.id)
  usePlayerStore.getState().reset()
  usePlayerStore.getState().syncVitals({
    health: world.stats.maxHealth,
    shield: world.stats.maxShield,
    stamina: world.stats.maxStamina,
    weaponIndex: world.stats.startWeapon,
  })
  if (cp.objectiveIndex >= 6) useMissionStore.getState().triggerAlarm()
}
