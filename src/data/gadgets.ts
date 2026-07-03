import type { GadgetType } from '../systems/world'

export interface GadgetDef {
  id: string
  type: GadgetType
  name: string
  blurb: string
  charges: number
  color: string
}

export const LURE: GadgetDef = {
  id: 'lure',
  type: 'lure',
  name: 'Echo Lure',
  blurb: 'Emits a decoy signal — pulls nearby guards to the throw point.',
  charges: 3,
  color: '#00e5ff',
}

export const EMP: GadgetDef = {
  id: 'emp',
  type: 'emp',
  name: 'Arc EMP',
  blurb: 'Overloads and stuns every hostile in the blast radius.',
  charges: 2,
  color: '#b16bff',
}

// Order matches the toggle cycle (F).
export const GADGETS: GadgetDef[] = [LURE, EMP]
