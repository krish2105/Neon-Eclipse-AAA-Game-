import { PRESET_PROFILES } from '../data/settings'
import type { GraphicsPreset } from '../game/constants'

export { FpsMeter } from '../utils/performance'

export function profileFor(preset: GraphicsPreset) {
  return PRESET_PROFILES[preset]
}

// Effective device pixel ratio combining the preset ceiling and the user's
// resolution-scale slider, clamped to the real device DPR.
export function effectiveDpr(preset: GraphicsPreset, resolutionScale: number): number {
  const cap = PRESET_PROFILES[preset].dpr
  const device = typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1
  return Math.min(cap, device) * resolutionScale
}
