import { useEffect, useRef, Suspense, lazy } from 'react'
import { useGameStore } from '../systems/gameStore'
import { useMissionStore } from '../systems/missionStore'
import { usePlayerStore } from '../systems/playerStore'
import { useSettingsStore } from '../systems/settingsStore'
import { PRESET_PROFILES } from '../data/settings'
import { world } from '../systems/world'
import { audio } from '../systems/audioManager'
import { checkpointById } from '../data/missionData'
import { PLAYER } from './constants'
import { characterById } from '../data/characters'
import { difficultyById } from '../data/difficulty'
import { districtById } from '../data/districts'

import Lights from './components/game/Lights'
import DistrictLevel from './components/game/DistrictLevel'
import Player from './components/game/Player'
import ThirdPersonCamera from './components/game/ThirdPersonCamera'
import PhotoCamera from './components/game/PhotoCamera'
import EnemySpawner from './components/game/EnemySpawner'
import Hackables from './components/game/Hackables'
import MissionTriggers from './components/game/MissionTriggers'
import ExtractionZone from './components/game/ExtractionZone'
import WeaponEffects from './components/game/WeaponEffects'
import AlarmSystem from './components/game/AlarmSystem'
import Gadgets from './components/game/Gadgets'
import SafeBoundary from './components/game/SafeBoundary'

// Rapier is heavy (WASM) — only load its chunk when the physics layer is used.
const PhysicsDebris = lazy(() => import('./components/game/PhysicsDebris'))

// Owns per-session setup. IMPORTANT: setup runs at render time (before child mount
// effects) so the freshly-reset world/mission state is in place *before* enemies,
// cameras and hackables register or read it. Remounted per session (keyed in App).
export default function GameRoot() {
  const preset = useSettingsStore((s) => s.graphics.preset)
  const profile = PRESET_PROFILES[preset]
  const inited = useRef(false)

  if (!inited.current) {
    inited.current = true
    const gs = useGameStore.getState()
    const cp = checkpointById(gs.loadCheckpointId)
    const char = characterById(gs.selectedCharacterId)
    const diff = difficultyById(useSettingsStore.getState().difficulty)
    world.district = districtById(gs.activeDistrictId)

    // effective stats: base × character perks × difficulty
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

  useEffect(() => {
    audio.unlock()
    audio.startAmbient()
    if (useMissionStore.getState().alarm) audio.startAlarm()
    return () => {
      audio.stopAll()
      world.reset()
    }
  }, [])

  const district = world.district

  return (
    <>
      <color attach="background" args={[district.bg]} />
      {profile.fog && <fogExp2 attach="fog" args={[district.fogColor, district.fogDensity]} />}

      <Lights />
      <DistrictLevel />
      <Player />
      <ThirdPersonCamera />
      <PhotoCamera />
      <EnemySpawner />
      <Hackables />
      <MissionTriggers />
      <ExtractionZone />
      <WeaponEffects />
      <AlarmSystem />
      <Gadgets />

      {/* Rapier physics debris on kills — gated to Medium/High, fully isolated */}
      {preset !== 'low' && (
        <SafeBoundary>
          <Suspense fallback={null}>
            <PhysicsDebris />
          </Suspense>
        </SafeBoundary>
      )}
    </>
  )
}
