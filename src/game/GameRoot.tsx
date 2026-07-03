import { useEffect, Suspense, lazy } from 'react'
import { useMissionStore } from '../systems/missionStore'
import { useSettingsStore } from '../systems/settingsStore'
import { PRESET_PROFILES } from '../data/settings'
import { world } from '../systems/world'
import { audio } from '../systems/audioManager'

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
// Session state is seeded by setupSession() (called from the loading screen)
// BEFORE this mounts — see systems/sessionSetup.ts. GameRoot only wires the scene.
export default function GameRoot() {
  const preset = useSettingsStore((s) => s.graphics.preset)
  const profile = PRESET_PROFILES[preset]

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
