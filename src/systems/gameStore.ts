import { create } from 'zustand'

export type GamePhase =
  | 'menu'
  | 'loading'
  | 'playing'
  | 'paused'
  | 'gameOver'
  | 'missionComplete'

export type MenuScreen = 'main' | 'settings' | 'credits'

interface GameState {
  phase: GamePhase
  previousPhase: GamePhase
  menuScreen: MenuScreen
  // id of the checkpoint the current/next play session should load from
  loadCheckpointId: string
  // increments every time a fresh play session begins — used to remount the world
  sessionId: number

  setPhase: (phase: GamePhase) => void
  setMenuScreen: (screen: MenuScreen) => void
  beginLoading: (checkpointId: string) => void
  enterPlaying: () => void
  pause: () => void
  resume: () => void
  toMenu: () => void
  gameOver: () => void
  missionComplete: () => void
}

export const useGameStore = create<GameState>((set, get) => ({
  phase: 'menu',
  previousPhase: 'menu',
  menuScreen: 'main',
  loadCheckpointId: 'start',
  sessionId: 0,

  setPhase: (phase) => set((s) => ({ phase, previousPhase: s.phase })),
  setMenuScreen: (menuScreen) => set({ menuScreen }),

  beginLoading: (checkpointId) =>
    set((s) => ({
      phase: 'loading',
      previousPhase: s.phase,
      loadCheckpointId: checkpointId,
      sessionId: s.sessionId + 1,
    })),

  enterPlaying: () => set((s) => ({ phase: 'playing', previousPhase: s.phase })),

  pause: () => {
    if (get().phase === 'playing') set({ phase: 'paused', previousPhase: 'playing' })
  },
  resume: () => {
    if (get().phase === 'paused') set({ phase: 'playing', previousPhase: 'paused' })
  },
  toMenu: () => set((s) => ({ phase: 'menu', previousPhase: s.phase, menuScreen: 'main' })),
  gameOver: () => set((s) => (s.phase === 'playing' ? { phase: 'gameOver', previousPhase: 'playing' } : {})),
  missionComplete: () =>
    set((s) => (s.phase === 'playing' ? { phase: 'missionComplete', previousPhase: 'playing' } : {})),
}))
