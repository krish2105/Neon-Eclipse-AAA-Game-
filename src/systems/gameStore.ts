import { create } from 'zustand'
import { loadJSON, saveJSON } from '../utils/localStorage'
import { DEFAULT_CHARACTER_ID } from '../data/characters'

export type GamePhase =
  | 'menu'
  | 'characterSelect'
  | 'hub'
  | 'loading'
  | 'playing'
  | 'paused'
  | 'photo'
  | 'gameOver'
  | 'missionComplete'

export type MenuScreen = 'main' | 'settings' | 'credits'

const PROFILE_KEY = 'neon-eclipse:profile'
const savedProfile = loadJSON<{ characterId: string; districtId: string }>(PROFILE_KEY, {
  characterId: DEFAULT_CHARACTER_ID,
  districtId: 'district-1',
})

interface GameState {
  phase: GamePhase
  previousPhase: GamePhase
  menuScreen: MenuScreen
  loadCheckpointId: string
  sessionId: number
  selectedCharacterId: string
  activeDistrictId: string

  setPhase: (phase: GamePhase) => void
  setMenuScreen: (screen: MenuScreen) => void
  setCharacter: (id: string) => void
  setDistrict: (id: string) => void
  goCharacterSelect: () => void
  goHub: () => void
  beginLoading: (checkpointId: string) => void
  enterPlaying: () => void
  pause: () => void
  resume: () => void
  enterPhoto: () => void
  exitPhoto: () => void
  toMenu: () => void
  gameOver: () => void
  missionComplete: () => void
}

function persistProfile(characterId: string, districtId: string) {
  saveJSON(PROFILE_KEY, { characterId, districtId })
}

export const useGameStore = create<GameState>((set, get) => ({
  phase: 'menu',
  previousPhase: 'menu',
  menuScreen: 'main',
  loadCheckpointId: 'start',
  sessionId: 0,
  selectedCharacterId: savedProfile.characterId,
  activeDistrictId: savedProfile.districtId,

  setPhase: (phase) => set((s) => ({ phase, previousPhase: s.phase })),
  setMenuScreen: (menuScreen) => set({ menuScreen }),
  setCharacter: (selectedCharacterId) => {
    set({ selectedCharacterId })
    persistProfile(selectedCharacterId, get().activeDistrictId)
  },
  setDistrict: (activeDistrictId) => {
    set({ activeDistrictId })
    persistProfile(get().selectedCharacterId, activeDistrictId)
  },

  goCharacterSelect: () => set((s) => ({ phase: 'characterSelect', previousPhase: s.phase })),
  goHub: () => set((s) => ({ phase: 'hub', previousPhase: s.phase })),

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
  enterPhoto: () => {
    if (get().phase === 'paused' || get().phase === 'playing') set({ phase: 'photo', previousPhase: 'playing' })
  },
  exitPhoto: () => {
    if (get().phase === 'photo') set({ phase: 'paused', previousPhase: 'photo' })
  },
  toMenu: () => set((s) => ({ phase: 'menu', previousPhase: s.phase, menuScreen: 'main' })),
  gameOver: () => set((s) => (s.phase === 'playing' ? { phase: 'gameOver', previousPhase: 'playing' } : {})),
  missionComplete: () =>
    set((s) => (s.phase === 'playing' ? { phase: 'missionComplete', previousPhase: 'playing' } : {})),
}))
