// Canonical control bindings. Codes match KeyboardEvent.code values polled by
// the input system; the labels drive the on-screen controls list.

export const KEYS = {
  forward: ['KeyW', 'ArrowUp'],
  back: ['KeyS', 'ArrowDown'],
  left: ['KeyA', 'ArrowLeft'],
  right: ['KeyD', 'ArrowRight'],
  jump: ['Space'],
  sprint: ['ShiftLeft', 'ShiftRight'],
  crouch: ['ControlLeft', 'ControlRight', 'KeyC'],
  reload: ['KeyR'],
  interact: ['KeyE'],
  scan: ['KeyQ'],
  objective: ['Tab'],
  cycleWeapon: ['KeyY'],
  weapon1: ['Digit1'],
  weapon2: ['Digit2'],
  weapon3: ['Digit3'],
  weapon4: ['Digit4'],
  grenade: ['KeyG'],
  gadgetToggle: ['KeyF'],
}

export interface ControlHint {
  keys: string
  action: string
}

export const CONTROL_HINTS: ControlHint[] = [
  { keys: 'W A S D', action: 'Move' },
  { keys: 'Mouse', action: 'Look' },
  { keys: 'Left Click', action: 'Fire' },
  { keys: 'Right Click', action: 'Aim' },
  { keys: 'Shift', action: 'Sprint' },
  { keys: 'Ctrl / C', action: 'Crouch' },
  { keys: 'Space', action: 'Jump' },
  { keys: 'R', action: 'Reload' },
  { keys: '1 2 3 / Wheel / Y', action: 'Switch Weapon' },
  { keys: 'E', action: 'Interact / Hack (hold)' },
  { keys: 'Q', action: 'Cyber Scan' },
  { keys: 'G / F', action: 'Throw Gadget / Swap' },
  { keys: 'Tab', action: 'Objectives' },
  { keys: 'Esc', action: 'Pause' },
  { keys: 'Gamepad', action: 'Fully supported' },
]
