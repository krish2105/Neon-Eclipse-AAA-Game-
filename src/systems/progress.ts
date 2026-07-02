import { useMissionStore } from './missionStore'
import { saveCheckpoint } from './saveSystem'
import { audio } from './audioManager'

// Advance the objective (if forward), set + persist the checkpoint, and chirp.
// Central so every trigger/hackable records checkpoints identically.
export function reachCheckpoint(checkpointId: string, objectiveIndex: number): void {
  const m = useMissionStore.getState()
  if (objectiveIndex > m.objectiveIndex) m.advanceTo(objectiveIndex)
  m.setCheckpoint(checkpointId)
  saveCheckpoint(checkpointId, useMissionStore.getState().objectiveIndex)
  audio.play('checkpoint')
}

export function advanceObjective(index: number): void {
  useMissionStore.getState().advanceTo(index)
}
