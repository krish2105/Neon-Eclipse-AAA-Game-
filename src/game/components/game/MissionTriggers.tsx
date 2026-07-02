import { useFrame } from '@react-three/fiber'
import { world } from '../../../systems/world'
import { useGameStore } from '../../../systems/gameStore'
import { useMissionStore } from '../../../systems/missionStore'
import { reachCheckpoint } from '../../../systems/progress'

// Position-based objective advances (the non-hack steps). Runs a light check
// each frame against the current objective only, so it can never skip steps.
export default function MissionTriggers() {
  useFrame(() => {
    if (useGameStore.getState().phase !== 'playing') return
    const idx = useMissionStore.getState().objectiveIndex
    const z = world.playerPos.z

    // obj0 reach-relay -> obj1 hack-door
    if (idx === 0 && z < -4) {
      reachCheckpoint('relay', 1)
    }
    // obj2 enter-facility -> obj3 disable-cameras (must be through the door)
    else if (idx === 2 && z < -10) {
      reachCheckpoint('facility', 3)
    }
    // obj4 reach-vault -> obj5 hack-vault
    else if (idx === 4 && z < -31) {
      reachCheckpoint('vault', 5)
    }
  })

  return null
}
