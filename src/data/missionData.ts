export interface ObjectiveDef {
  id: string
  label: string
  hint: string
  // world-space marker the objective tracker points to (XZ, y added at render)
  marker: [number, number, number]
}

export interface CheckpointDef {
  id: string
  label: string
  objectiveIndex: number
  spawn: [number, number, number]
  spawnYaw: number
}

export const MISSION = {
  id: 'blackout-protocol',
  name: 'Blackout Protocol',
  district: 'District Zero — Kestrel Reach',
  briefing:
    'A rogue Helix Corp relay is siphoning the district grid. Infiltrate the relay station, breach the data vault, and extract the encryption core before lockdown seals the block.',
} as const

export const OBJECTIVES: ObjectiveDef[] = [
  {
    id: 'reach-relay',
    label: 'Reach the corporate relay station',
    hint: 'Move north through the alley and cross the patrol street.',
    marker: [6, 1.4, -9],
  },
  {
    id: 'hack-door',
    label: 'Hack the side security door',
    hint: 'Hold E at the glowing door panel to slice the lock.',
    marker: [6, 1.4, -8.4],
  },
  {
    id: 'enter-facility',
    label: 'Infiltrate the relay facility',
    hint: 'Step through the breached door into the corridor.',
    marker: [0, 1.4, -14],
  },
  {
    id: 'disable-cameras',
    label: 'Disable the 2 security cameras',
    hint: 'Hack both interior cameras (Hold E) before they raise the alarm.',
    marker: [-8, 2.6, -16],
  },
  {
    id: 'reach-vault',
    label: 'Reach the data vault',
    hint: 'Advance through the doorway into the vault chamber.',
    marker: [0, 1.4, -38],
  },
  {
    id: 'hack-vault',
    label: 'Breach the vault terminal',
    hint: 'Hold E at the vault core. This will trigger lockdown.',
    marker: [0, 1.4, -38],
  },
  {
    id: 'survive-escape',
    label: 'Escape the lockdown — reach extraction',
    hint: 'The Vanguard is loose. Fight or flee to the extraction pad.',
    marker: [-12, 1.4, 0],
  },
]

// Extraction is a separate final step handled by the ExtractionZone trigger.
export const EXTRACTION_POS: [number, number, number] = [-12, 0, 0]
export const EXTRACTION_RADIUS = 3.2

export const CHECKPOINTS: CheckpointDef[] = [
  { id: 'start', label: 'Mission Start', objectiveIndex: 0, spawn: [0, 0, 20], spawnYaw: Math.PI },
  { id: 'relay', label: 'Relay Approach', objectiveIndex: 1, spawn: [6, 0, -5], spawnYaw: Math.PI },
  { id: 'door', label: 'Door Breached', objectiveIndex: 2, spawn: [6, 0, -6.5], spawnYaw: Math.PI },
  { id: 'facility', label: 'Facility Entered', objectiveIndex: 3, spawn: [6, 0, -12], spawnYaw: Math.PI },
  { id: 'cameras', label: 'Cameras Down', objectiveIndex: 4, spawn: [0, 0, -26], spawnYaw: Math.PI },
  { id: 'vault', label: 'Vault Reached', objectiveIndex: 5, spawn: [0, 0, -34], spawnYaw: Math.PI },
  { id: 'alarm', label: 'Lockdown', objectiveIndex: 6, spawn: [0, 0, -34], spawnYaw: 0 },
]

export function checkpointById(id: string): CheckpointDef {
  return CHECKPOINTS.find((c) => c.id === id) ?? CHECKPOINTS[0]
}
