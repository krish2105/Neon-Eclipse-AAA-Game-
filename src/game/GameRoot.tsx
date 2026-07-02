import { useEffect } from 'react'
import { useGameStore } from '../systems/gameStore'
import { useMissionStore } from '../systems/missionStore'
import { usePlayerStore } from '../systems/playerStore'
import { useSettingsStore } from '../systems/settingsStore'
import { PRESET_PROFILES } from '../data/settings'
import { world } from '../systems/world'
import { audio } from '../systems/audioManager'
import { checkpointById } from '../data/missionData'

import Lights from './components/game/Lights'
import DistrictLevel from './components/game/DistrictLevel'
import Player from './components/game/Player'
import ThirdPersonCamera from './components/game/ThirdPersonCamera'
import EnemySpawner from './components/game/EnemySpawner'
import Hackables from './components/game/Hackables'
import MissionTriggers from './components/game/MissionTriggers'
import ExtractionZone from './components/game/ExtractionZone'
import WeaponEffects from './components/game/WeaponEffects'
import AlarmSystem from './components/game/AlarmSystem'

// Owns per-session setup: reads the checkpoint, seeds the runtime world, and
// mounts every gameplay subsystem. Remounted whenever a new session begins
// (keyed by sessionId in App), so all state starts clean.
export default function GameRoot() {
  const preset = useSettingsStore((s) => s.graphics.preset)
  const profile = PRESET_PROFILES[preset]

  useEffect(() => {
    const cpId = useGameStore.getState().loadCheckpointId
    const cp = checkpointById(cpId)

    world.reset()
    world.playerPos.set(cp.spawn[0], 1, cp.spawn[2])
    world.playerYaw = cp.spawnYaw
    world.camYaw = cp.spawnYaw
    world.camPitch = -0.12
    world.doorOpen = cp.objectiveIndex >= 2

    useMissionStore.getState().reset(cp.objectiveIndex, cp.id)
    usePlayerStore.getState().reset()

    audio.unlock()
    audio.startAmbient()
    if (cp.objectiveIndex >= 6) {
      useMissionStore.getState().triggerAlarm()
      audio.startAlarm()
    }

    return () => {
      audio.stopAll()
      world.reset()
    }
  }, [])

  return (
    <>
      <color attach="background" args={['#04050c']} />
      {profile.fog && <fogExp2 attach="fog" args={['#05070f', 0.018]} />}

      <Lights />
      <DistrictLevel />
      <Player />
      <ThirdPersonCamera />
      <EnemySpawner />
      <Hackables />
      <MissionTriggers />
      <ExtractionZone />
      <WeaponEffects />
      <AlarmSystem />
    </>
  )
}
