import { create } from 'zustand'
import { DEFAULT_SETTINGS, PRESET_PROFILES } from '../data/settings'
import type { Settings, GraphicsSettings, AudioSettings, InputSettings } from '../data/settings'
import type { DifficultyId } from '../data/difficulty'
import { loadJSON, saveJSON, STORAGE_KEYS } from '../utils/localStorage'

interface SettingsState extends Settings {
  setGraphics: (patch: Partial<GraphicsSettings>) => void
  setAudio: (patch: Partial<AudioSettings>) => void
  setInput: (patch: Partial<InputSettings>) => void
  setDifficulty: (difficulty: DifficultyId) => void
  resetSettings: () => void
}

const persisted = loadJSON<Settings>(STORAGE_KEYS.settings, DEFAULT_SETTINGS)

function persist(state: Settings) {
  saveJSON(STORAGE_KEYS.settings, {
    graphics: state.graphics,
    audio: state.audio,
    input: state.input,
    difficulty: state.difficulty,
  })
}

export const useSettingsStore = create<SettingsState>((set, get) => ({
  graphics: { ...DEFAULT_SETTINGS.graphics, ...persisted.graphics },
  audio: { ...DEFAULT_SETTINGS.audio, ...persisted.audio },
  input: { ...DEFAULT_SETTINGS.input, ...persisted.input },
  difficulty: persisted.difficulty ?? DEFAULT_SETTINGS.difficulty,

  setGraphics: (patch) => {
    set((s) => ({ graphics: { ...s.graphics, ...patch } }))
    persist(get())
  },
  setAudio: (patch) => {
    set((s) => ({ audio: { ...s.audio, ...patch } }))
    persist(get())
  },
  setInput: (patch) => {
    set((s) => ({ input: { ...s.input, ...patch } }))
    persist(get())
  },
  setDifficulty: (difficulty) => {
    set({ difficulty })
    persist(get())
  },
  resetSettings: () => {
    set({ ...DEFAULT_SETTINGS })
    persist(DEFAULT_SETTINGS)
  },
}))

export const presetProfile = () => PRESET_PROFILES[useSettingsStore.getState().graphics.preset]
