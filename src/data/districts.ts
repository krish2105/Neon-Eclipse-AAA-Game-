import type { PatrolRoute } from './levelConfig'

// A district bundles the theming + spawn set for a mission. Both districts run on
// the same proven, walkable geometry (guaranteeing a playable path); District 2 is
// a combat-forward "assault" remix — re-themed palette, extra/tougher patrols.

export interface DistrictDef {
  id: string
  order: number
  name: string
  missionName: string
  subtitle: string
  briefing: string
  assault: boolean
  bg: string
  fogColor: string
  fogDensity: number
  ambientTint: string
  // additional patrol routes layered on top of the base level patrols
  extraPatrols: PatrolRoute[]
  // patrols begin already suspicious (assault districts)
  primedDetection: number
}

export const DISTRICT_1: DistrictDef = {
  id: 'district-1',
  order: 1,
  name: 'District Zero — Kestrel Reach',
  missionName: 'Blackout Protocol',
  subtitle: 'Infiltration',
  briefing:
    'A rogue Helix Corp relay is siphoning the district grid. Infiltrate the relay station, breach the data vault, and extract the encryption core before lockdown seals the block.',
  assault: false,
  bg: '#04050c',
  fogColor: '#05070f',
  fogDensity: 0.018,
  ambientTint: '#3a4a7a',
  extraPatrols: [],
  primedDetection: 0,
}

export const DISTRICT_2: DistrictDef = {
  id: 'district-2',
  order: 2,
  name: 'Aurora Spire — Overrun',
  missionName: 'Redline Cascade',
  subtitle: 'Assault',
  briefing:
    'Helix has flagged the district. No more shadows — the block is crawling with hostiles and the vault is already spun up. Punch through the garrison, crack the core, and fight your way to extraction.',
  assault: true,
  bg: '#0a0308',
  fogColor: '#160611',
  fogDensity: 0.02,
  ambientTint: '#7a3a4a',
  // reinforcements layered over the base patrols (same walkable graph)
  extraPatrols: [
    { id: 'r1', kind: 'patrol', spawn: [-4, -12], waypoints: [[-4, -12], [-8, -6], [2, -10]] },
    { id: 'r2', kind: 'patrol', spawn: [6, -14], waypoints: [[6, -14], [8, -22], [-2, -18]] },
    { id: 'r3', kind: 'patrol', spawn: [0, 6], waypoints: [[0, 6], [-8, 2], [8, 4]] },
    { id: 'r4', kind: 'patrol', spawn: [4, -34], waypoints: [[4, -34], [-6, -36], [6, -40]] },
  ],
  primedDetection: 0.28,
}

export const DISTRICTS: DistrictDef[] = [DISTRICT_1, DISTRICT_2]

export const DISTRICTS_BY_ID: Record<string, DistrictDef> = Object.fromEntries(
  DISTRICTS.map((d) => [d.id, d]),
)

export function districtById(id: string): DistrictDef {
  return DISTRICTS_BY_ID[id] ?? DISTRICT_1
}
