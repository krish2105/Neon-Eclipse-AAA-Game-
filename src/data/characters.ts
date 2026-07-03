// Playable agents. Every character is an original, code-built humanoid (no external
// models). Perk mods multiply the base PLAYER constants at session start.

export interface CharacterPerks {
  healthMod: number
  shieldMod: number
  staminaMod: number
  speedMod: number
  detectionMod: number // <1 = harder to detect
  startWeapon: number // index into WEAPONS
}

export interface CharacterDef {
  id: string
  name: string
  archetype: string
  human: boolean
  bio: string
  colorPrimary: string // suit / body
  colorSecondary: string // emissive accents / visor
  skin: string // head tone
  perks: CharacterPerks
  perkBlurb: string
}

export const CHARACTERS: CharacterDef[] = [
  {
    id: 'kael',
    name: 'Kael Rivera',
    archetype: 'Human Operative',
    human: true,
    bio: 'A flesh-and-blood ex-corporate soldier gone rogue. No augments, just grit, a steady trigger finger, and a borrowed pulse pistol.',
    colorPrimary: '#243447',
    colorSecondary: '#00e5ff',
    skin: '#c98d63',
    perks: { healthMod: 1, shieldMod: 1, staminaMod: 1, speedMod: 1, detectionMod: 1, startWeapon: 0 },
    perkBlurb: 'Balanced — the pure human baseline.',
  },
  {
    id: 'specter',
    name: 'Specter',
    archetype: 'Stealth Infiltrator',
    human: false,
    bio: 'A ghost in optic-camo weave. Harder to spot, quicker on her feet, but lighter armor.',
    colorPrimary: '#1a2030',
    colorSecondary: '#b16bff',
    skin: '#9a7b5f',
    perks: { healthMod: 0.85, shieldMod: 0.9, staminaMod: 1.25, speedMod: 1.12, detectionMod: 0.6, startWeapon: 0 },
    perkBlurb: 'Low visibility · +stamina · +speed · lighter armor.',
  },
  {
    id: 'havoc',
    name: 'Havoc',
    archetype: 'Combat Juggernaut',
    human: false,
    bio: 'Chrome-plated frontline muscle. Soaks damage and starts loud with a scattergun, but easy to notice.',
    colorPrimary: '#2a1420',
    colorSecondary: '#ff3b52',
    skin: '#6f4a3a',
    perks: { healthMod: 1.35, shieldMod: 1.3, staminaMod: 0.85, speedMod: 0.92, detectionMod: 1.25, startWeapon: 2 },
    perkBlurb: '+armor · +shield · starts with the Volt shotgun · louder.',
  },
  {
    id: 'nyx',
    name: 'Nyx',
    archetype: 'Netrunner',
    human: false,
    bio: 'A hacker prodigy wired to the grid. Fragile but fast, and slips scans a little easier.',
    colorPrimary: '#101a2c',
    colorSecondary: '#4dffa6',
    skin: '#b98a68',
    perks: { healthMod: 0.9, shieldMod: 1.1, staminaMod: 1.1, speedMod: 1.05, detectionMod: 0.82, startWeapon: 1 },
    perkBlurb: 'Starts with the Rift SMG · nimble · stealthier.',
  },
]

export const CHARACTERS_BY_ID: Record<string, CharacterDef> = Object.fromEntries(
  CHARACTERS.map((c) => [c.id, c]),
)

export const DEFAULT_CHARACTER_ID = 'kael'

export function characterById(id: string): CharacterDef {
  return CHARACTERS_BY_ID[id] ?? CHARACTERS[0]
}
