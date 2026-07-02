import { HACK } from '../game/constants'

export type HackableType = 'door' | 'camera' | 'terminal'

export function hackDuration(type: HackableType): number {
  switch (type) {
    case 'door': return HACK.doorDuration
    case 'camera': return HACK.cameraDuration
    case 'terminal': return HACK.vaultDuration
  }
}

export function hackLabel(type: HackableType): string {
  switch (type) {
    case 'door': return 'Hack Door Lock'
    case 'camera': return 'Disable Camera'
    case 'terminal': return 'Breach Vault Core'
  }
}
