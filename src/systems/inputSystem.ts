// Global keyboard + mouse + pointer-lock input. Reads are ref-based (no React
// state) so the frame loop can poll it cheaply.

export interface MouseDelta {
  x: number
  y: number
}

class InputSystem {
  private keys = new Set<string>()
  private padKeys = new Set<string>()
  mouse: MouseDelta = { x: 0, y: 0 }
  wheel = 0
  private _mouseLeft = false
  private _mouseRight = false
  private _padLeft = false
  private _padRight = false
  pointerLocked = false
  gamepadConnected = false
  private prevStart = false
  private attached = false
  onPause: (() => void) | null = null

  // fire / aim are merged mouse + gamepad triggers
  get leftDown(): boolean {
    return this._mouseLeft || this._padLeft
  }
  get rightDown(): boolean {
    return this._mouseRight || this._padRight
  }

  private handleKeyDown = (e: KeyboardEvent) => {
    if (e.code === 'Escape') {
      this.onPause?.()
      return
    }
    this.keys.add(e.code)
    // prevent page scroll on space / arrows while playing
    if (['Space', 'ArrowUp', 'ArrowDown', 'Tab'].includes(e.code) && this.pointerLocked) {
      e.preventDefault()
    }
  }
  private handleKeyUp = (e: KeyboardEvent) => this.keys.delete(e.code)

  private handleMouseMove = (e: MouseEvent) => {
    if (!this.pointerLocked) return
    this.mouse.x += e.movementX
    this.mouse.y += e.movementY
  }
  private handleMouseDown = (e: MouseEvent) => {
    if (!this.pointerLocked) return
    if (e.button === 0) this._mouseLeft = true
    if (e.button === 2) this._mouseRight = true
  }
  private handleMouseUp = (e: MouseEvent) => {
    if (e.button === 0) this._mouseLeft = false
    if (e.button === 2) this._mouseRight = false
  }
  private handleWheel = (e: WheelEvent) => {
    if (!this.pointerLocked) return
    e.preventDefault()
    this.wheel += e.deltaY
  }
  private handleContext = (e: Event) => e.preventDefault()
  private handleLockChange = () => {
    this.pointerLocked = document.pointerLockElement !== null
    if (!this.pointerLocked) {
      this._mouseLeft = false
      this._mouseRight = false
      this.keys.clear()
    }
  }

  attach(): void {
    if (this.attached) return
    this.attached = true
    window.addEventListener('keydown', this.handleKeyDown)
    window.addEventListener('keyup', this.handleKeyUp)
    window.addEventListener('mousemove', this.handleMouseMove)
    window.addEventListener('mousedown', this.handleMouseDown)
    window.addEventListener('mouseup', this.handleMouseUp)
    window.addEventListener('wheel', this.handleWheel, { passive: false })
    window.addEventListener('contextmenu', this.handleContext)
    document.addEventListener('pointerlockchange', this.handleLockChange)
  }
  detach(): void {
    if (!this.attached) return
    this.attached = false
    window.removeEventListener('keydown', this.handleKeyDown)
    window.removeEventListener('keyup', this.handleKeyUp)
    window.removeEventListener('mousemove', this.handleMouseMove)
    window.removeEventListener('mousedown', this.handleMouseDown)
    window.removeEventListener('mouseup', this.handleMouseUp)
    window.removeEventListener('wheel', this.handleWheel)
    window.removeEventListener('contextmenu', this.handleContext)
    document.removeEventListener('pointerlockchange', this.handleLockChange)
  }

  isDown(...codes: string[]): boolean {
    return codes.some((c) => this.keys.has(c) || this.padKeys.has(c))
  }

  // Poll the first connected gamepad each frame and fold its state into the
  // same key/trigger surface the frame loop already reads. lookScale converts
  // stick deflection into mouse-equivalent look delta.
  pollGamepad(lookScale: number): void {
    const pads = navigator.getGamepads ? navigator.getGamepads() : []
    let gp: Gamepad | null = null
    for (const p of pads) { if (p) { gp = p; break } }
    this.gamepadConnected = !!gp
    this.padKeys.clear()
    this._padLeft = false
    this._padRight = false
    if (!gp) return

    const dz = (v: number) => (Math.abs(v) < 0.14 ? 0 : v)
    const a = gp.axes
    const b = gp.buttons
    const press = (i: number, code: string) => { if (b[i]?.pressed) this.padKeys.add(code) }

    // left stick -> movement
    const lx = dz(a[0] ?? 0)
    const ly = dz(a[1] ?? 0)
    if (ly < -0.35) this.padKeys.add('KeyW')
    if (ly > 0.35) this.padKeys.add('KeyS')
    if (lx < -0.35) this.padKeys.add('KeyA')
    if (lx > 0.35) this.padKeys.add('KeyD')

    // right stick -> look
    const rx = dz(a[2] ?? 0)
    const ry = dz(a[3] ?? 0)
    this.mouse.x += rx * Math.abs(rx) * lookScale
    this.mouse.y += ry * Math.abs(ry) * lookScale

    // triggers
    if ((b[7]?.value ?? 0) > 0.4) this._padLeft = true // RT fire
    if ((b[6]?.value ?? 0) > 0.4) this._padRight = true // LT aim

    press(0, 'Space')        // A jump
    press(1, 'ControlLeft')  // B crouch
    press(2, 'KeyE')         // X interact/hack
    press(3, 'KeyY')         // Y cycle weapon
    press(4, 'KeyQ')         // LB scan
    press(5, 'KeyG')         // RB grenade
    press(10, 'ShiftLeft')   // L3 sprint
    press(11, 'KeyR')        // R3 reload
    // d-pad -> direct weapon slots
    press(12, 'Digit1')
    press(15, 'Digit2')
    press(13, 'Digit3')
    press(14, 'Digit4')

    // Start -> pause (rising edge)
    const start = !!b[9]?.pressed
    if (start && !this.prevStart) this.onPause?.()
    this.prevStart = start
  }

  rumble(duration: number, strength: number): void {
    const pads = navigator.getGamepads ? navigator.getGamepads() : []
    for (const p of pads) {
      const act = (p as any)?.vibrationActuator
      if (act?.playEffect) {
        try {
          act.playEffect('dual-rumble', { duration, strongMagnitude: strength, weakMagnitude: strength * 0.6 })
        } catch { /* unsupported */ }
        return
      }
    }
  }
  // Consume accumulated mouse delta since last poll.
  consumeMouse(): MouseDelta {
    const d = { x: this.mouse.x, y: this.mouse.y }
    this.mouse.x = 0
    this.mouse.y = 0
    return d
  }
  // Consume wheel delta; returns -1/0/1 step for weapon cycling.
  consumeWheel(): number {
    const w = this.wheel
    this.wheel = 0
    if (w > 20) return 1
    if (w < -20) return -1
    return 0
  }
  lockElement: HTMLElement | null = null
  setLockTarget(el: HTMLElement | null): void {
    this.lockElement = el
  }
  requestLock(el?: HTMLElement): void {
    const target = el ?? this.lockElement
    target?.requestPointerLock?.()
  }
  exitLock(): void {
    if (document.pointerLockElement) document.exitPointerLock()
  }
}

export const input = new InputSystem()
