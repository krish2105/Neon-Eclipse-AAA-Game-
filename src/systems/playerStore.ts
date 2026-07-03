import { create } from 'zustand'
import { PLAYER } from '../game/constants'
import { WEAPONS } from '../data/weapons'

export interface WeaponHud {
  name: string
  short: string
  ammo: number
  reserve: number
}

export interface InteractionPromptState {
  visible: boolean
  label: string
  key: string
  holding: boolean
  progress: number // 0..1 while hacking
}

interface PlayerState {
  health: number
  shield: number
  stamina: number
  ammo: number
  reserve: number
  weaponIndex: number
  weaponsHud: WeaponHud[]
  reloading: boolean
  crouching: boolean
  sprinting: boolean
  aiming: boolean
  alive: boolean

  // scan
  scanActive: boolean
  scanCooldown: number // 0..1 (1 = ready)

  // gadget
  gadgetName: string
  gadgetType: string
  gadgetCharges: number
  gadgetReady: boolean

  // stealth
  detection: number // 0..1 aggregate visible-to-enemy meter
  alerted: boolean

  // interaction / hacking HUD
  prompt: InteractionPromptState

  // damage feedback pulse (incremented on each hit for the overlay)
  damagePulse: number

  reset: () => void
  // batched HUD sync from the frame loop (throttled by the caller)
  syncVitals: (v: Partial<Pick<PlayerState,
    'health' | 'shield' | 'stamina' | 'ammo' | 'reserve' | 'reloading' |
    'crouching' | 'sprinting' | 'aiming' | 'scanActive' | 'scanCooldown' |
    'detection' | 'alerted' | 'alive' | 'weaponIndex' | 'weaponsHud' |
    'gadgetName' | 'gadgetType' | 'gadgetCharges' | 'gadgetReady'>>) => void
  setWeapon: (index: number, weaponsHud: WeaponHud[]) => void
  setPrompt: (p: Partial<InteractionPromptState>) => void
  clearPrompt: () => void
  pushDamage: () => void
}

const initial = {
  health: PLAYER.maxHealth,
  shield: PLAYER.maxShield,
  stamina: PLAYER.maxStamina,
  ammo: WEAPONS[0].magazine,
  reserve: WEAPONS[0].reserve,
  weaponIndex: 0,
  weaponsHud: WEAPONS.map((w) => ({ name: w.name, short: w.short, ammo: w.magazine, reserve: w.reserve })),
  reloading: false,
  crouching: false,
  sprinting: false,
  aiming: false,
  alive: true,
  scanActive: false,
  scanCooldown: 1,
  gadgetName: 'Echo Lure',
  gadgetType: 'lure',
  gadgetCharges: 3,
  gadgetReady: true,
  detection: 0,
  alerted: false,
  damagePulse: 0,
  prompt: { visible: false, label: '', key: 'E', holding: false, progress: 0 },
}

export const usePlayerStore = create<PlayerState>((set) => ({
  ...initial,

  reset: () => set({ ...initial, prompt: { ...initial.prompt } }),

  syncVitals: (v) => set(v),
  setWeapon: (weaponIndex, weaponsHud) => set({ weaponIndex, weaponsHud }),

  setPrompt: (p) => set((s) => ({ prompt: { ...s.prompt, ...p } })),
  clearPrompt: () =>
    set({ prompt: { visible: false, label: '', key: 'E', holding: false, progress: 0 } }),

  pushDamage: () => set((s) => ({ damagePulse: s.damagePulse + 1 })),
}))
