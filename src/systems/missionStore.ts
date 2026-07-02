import { create } from 'zustand'
import { OBJECTIVES } from '../data/missionData'

export interface MissionStats {
  enemiesDefeated: number
  timesDetected: number
  hacksCompleted: number
  camerasDisabled: number
  startTime: number
  endTime: number
}

interface MissionState {
  objectiveIndex: number
  alarm: boolean
  checkpointId: string
  stats: MissionStats
  // health remaining captured at mission end for scoring
  finalHealth: number

  reset: (objectiveIndex: number, checkpointId: string) => void
  advanceTo: (index: number) => void
  setCheckpoint: (id: string) => void
  triggerAlarm: () => void
  incDetected: () => void
  incHack: () => void
  incCameras: () => void
  incKills: () => void
  finalize: (endTime: number, finalHealth: number) => void
}

const freshStats = (startTime: number): MissionStats => ({
  enemiesDefeated: 0,
  timesDetected: 0,
  hacksCompleted: 0,
  camerasDisabled: 0,
  startTime,
  endTime: 0,
})

export const useMissionStore = create<MissionState>((set) => ({
  objectiveIndex: 0,
  alarm: false,
  checkpointId: 'start',
  finalHealth: 100,
  stats: freshStats(0),

  reset: (objectiveIndex, checkpointId) =>
    set({
      objectiveIndex,
      checkpointId,
      alarm: objectiveIndex >= 6,
      stats: freshStats(performance.now()),
      finalHealth: 100,
    }),

  advanceTo: (index) =>
    set((s) => (index > s.objectiveIndex && index < OBJECTIVES.length + 1 ? { objectiveIndex: index } : {})),

  setCheckpoint: (checkpointId) => set({ checkpointId }),
  triggerAlarm: () => set({ alarm: true }),

  incDetected: () => set((s) => ({ stats: { ...s.stats, timesDetected: s.stats.timesDetected + 1 } })),
  incHack: () => set((s) => ({ stats: { ...s.stats, hacksCompleted: s.stats.hacksCompleted + 1 } })),
  incCameras: () =>
    set((s) => ({ stats: { ...s.stats, camerasDisabled: s.stats.camerasDisabled + 1 } })),
  incKills: () => set((s) => ({ stats: { ...s.stats, enemiesDefeated: s.stats.enemiesDefeated + 1 } })),

  finalize: (endTime, finalHealth) =>
    set((s) => ({ stats: { ...s.stats, endTime }, finalHealth })),
}))

export const missionElapsed = (): number => {
  const { stats } = useMissionStore.getState()
  const end = stats.endTime || performance.now()
  return Math.max(0, (end - stats.startTime) / 1000)
}
