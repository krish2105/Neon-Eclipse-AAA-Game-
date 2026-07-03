export interface WeaponDef {
  id: string
  name: string
  short: string
  damage: number
  headshotBonus: boolean
  magazine: number
  reserve: number
  fireRate: number // rounds per second
  reloadTime: number // seconds
  spread: number // radians of random cone
  range: number
  automatic: boolean // hold to keep firing (false = one shot per click)
  pellets: number // rays per shot (shotgun > 1)
  color: string
}

export const PULSE_PISTOL: WeaponDef = {
  id: 'pulse-pistol',
  name: 'MK-7 "Ghostline" Pulse Pistol',
  short: 'Ghostline',
  damage: 34,
  headshotBonus: true,
  magazine: 12,
  reserve: 96,
  fireRate: 6.5,
  reloadTime: 1.2,
  spread: 0.012,
  range: 60,
  automatic: false,
  pellets: 1,
  color: '#00e5ff',
}

export const RIFT_SMG: WeaponDef = {
  id: 'rift-smg',
  name: 'RK-9 "Rift" Machine Pistol',
  short: 'Rift SMG',
  damage: 16,
  headshotBonus: true,
  magazine: 32,
  reserve: 192,
  fireRate: 13,
  reloadTime: 1.6,
  spread: 0.04,
  range: 45,
  automatic: true,
  pellets: 1,
  color: '#b16bff',
}

export const VOLT_SHOTGUN: WeaponDef = {
  id: 'volt-shotgun',
  name: 'VS-2 "Volt" Scattergun',
  short: 'Volt',
  damage: 13, // per pellet
  headshotBonus: false,
  magazine: 6,
  reserve: 42,
  fireRate: 1.6,
  reloadTime: 2.0,
  spread: 0.11,
  range: 26,
  automatic: false,
  pellets: 8,
  color: '#ffb43d',
}

export const LONGSHOT_DMR: WeaponDef = {
  id: 'longshot-dmr',
  name: 'LR-4 "Longshot" Marksman',
  short: 'Longshot',
  damage: 78,
  headshotBonus: true,
  magazine: 8,
  reserve: 48,
  fireRate: 1.9,
  reloadTime: 1.8,
  spread: 0.004,
  range: 90,
  automatic: false,
  pellets: 1,
  color: '#ffb43d',
}

// Ordered loadout — index maps to number keys 1..4.
export const WEAPONS: WeaponDef[] = [PULSE_PISTOL, RIFT_SMG, VOLT_SHOTGUN, LONGSHOT_DMR]

export const WEAPONS_BY_ID: Record<string, WeaponDef> = Object.fromEntries(
  WEAPONS.map((w) => [w.id, w]),
)
