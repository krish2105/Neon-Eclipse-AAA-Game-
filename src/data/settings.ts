import type { GraphicsPreset } from '../game/constants'
import type { DifficultyId } from './difficulty'

export interface GraphicsSettings {
  preset: GraphicsPreset
  resolutionScale: 0.5 | 0.75 | 1
  bloom: boolean
  ssao: boolean
  shadows: 'off' | 'low' | 'medium'
}

export interface AudioSettings {
  master: number // 0..1
  music: number
  sfx: number
  subtitles: boolean
}

export interface InputSettings {
  sensitivity: number // 0.1..3
  invertY: boolean
  cameraShake: number // 0..1
  fov: number // 55..90
  aimAssist: boolean
  rumble: boolean
}

export interface Settings {
  graphics: GraphicsSettings
  audio: AudioSettings
  input: InputSettings
  difficulty: DifficultyId
}

export const DEFAULT_SETTINGS: Settings = {
  graphics: {
    preset: 'medium',
    resolutionScale: 1,
    bloom: true,
    ssao: false,
    shadows: 'low',
  },
  audio: {
    master: 0.8,
    music: 0.6,
    sfx: 0.9,
    subtitles: true,
  },
  input: {
    sensitivity: 1,
    invertY: false,
    cameraShake: 0.6,
    fov: 62,
    aimAssist: true,
    rumble: true,
  },
  difficulty: 'agent',
}

// Derived per-preset quality knobs used by the renderer/level.
export interface PresetProfile {
  dpr: number
  maxLights: number
  fog: boolean
  shadows: boolean
  antialias: boolean
  particleScale: number
}

export const PRESET_PROFILES: Record<GraphicsPreset, PresetProfile> = {
  low: { dpr: 1, maxLights: 3, fog: false, shadows: false, antialias: false, particleScale: 0.5 },
  medium: { dpr: 1.25, maxLights: 5, fog: true, shadows: false, antialias: true, particleScale: 1 },
  high: { dpr: 1.5, maxLights: 6, fog: true, shadows: true, antialias: true, particleScale: 1.4 },
}
