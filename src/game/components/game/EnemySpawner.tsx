import { useMissionStore } from '../../../systems/missionStore'
import { PATROLS, ELITE_SPAWN } from '../../../data/levelConfig'
import { world } from '../../../systems/world'
import Enemy from './Enemy'

// Spawns the patrol force immediately and the Elite Vanguard once the vault
// alarm has been raised. Keyed components let the runtime registry stay in sync.
export default function EnemySpawner() {
  const alarm = useMissionStore((s) => s.alarm)
  const district = world.district
  const patrols = [...PATROLS, ...district.extraPatrols]

  return (
    <>
      {patrols.map((p) => (
        <Enemy key={p.id} id={p.id} kind="patrol" spawn={p.spawn} waypoints={p.waypoints} primed={district.primedDetection} />
      ))}

      {alarm && (
        <Enemy
          key="elite"
          id="elite"
          kind="elite"
          spawn={[ELITE_SPAWN[0], ELITE_SPAWN[2]]}
          waypoints={[
            [ELITE_SPAWN[0], ELITE_SPAWN[2]],
            [-8, -20],
            [8, -20],
            [0, -12],
          ]}
        />
      )}
    </>
  )
}
