import { useCallback, useMemo } from 'react'
import { world } from '../../../systems/world'
import { useMissionStore } from '../../../systems/missionStore'
import { audio } from '../../../systems/audioManager'
import { reachCheckpoint } from '../../../systems/progress'
import { HACK } from '../../constants'
import { CAMERAS } from '../../../data/levelConfig'
import HackableObject from './HackableObject'
import SecurityCamera from './SecurityCamera'

// Places every hackable device and wires each one's completion into the mission
// progression. Reads the objective index once at mount to restore state when a
// session loads from a later checkpoint.
export default function Hackables() {
  const startIndex = useMemo(() => useMissionStore.getState().objectiveIndex, [])

  const onDoorHacked = useCallback(() => {
    world.doorOpen = true
    useMissionStore.getState().incHack()
    reachCheckpoint('door', 2)
  }, [])

  const onVaultHacked = useCallback(() => {
    useMissionStore.getState().incHack()
    useMissionStore.getState().triggerAlarm()
    audio.startAlarm()
    reachCheckpoint('alarm', 6)
  }, [])

  const onCameraDisabled = useCallback(() => {
    const m = useMissionStore.getState()
    m.incCameras()
    m.incHack()
    const s = useMissionStore.getState()
    if (s.stats.camerasDisabled >= 2 && s.objectiveIndex === 3) {
      reachCheckpoint('cameras', 4)
    }
  }, [])

  return (
    <>
      <HackableObject
        id="side-door"
        type="door"
        variant="door"
        pos={[6, 1.5, -8.5]}
        label="Hack Door Lock"
        duration={HACK.doorDuration}
        initiallyDone={startIndex >= 2}
        onComplete={onDoorHacked}
      />

      {CAMERAS.map((c) => (
        <SecurityCamera
          key={c.id}
          id={c.id}
          pos={c.pos}
          facingYaw={c.facingYaw}
          initiallyDisabled={startIndex >= 4}
          onDisabled={onCameraDisabled}
        />
      ))}

      <HackableObject
        id="vault-core"
        type="terminal"
        variant="terminal"
        pos={[0, 0, -38]}
        label="Breach Vault Core"
        duration={HACK.vaultDuration}
        initiallyDone={startIndex >= 6}
        onComplete={onVaultHacked}
      />
    </>
  )
}
