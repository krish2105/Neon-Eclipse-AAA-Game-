// Global keyboard + mouse + pointer-lock input. Reads are ref-based (no React
// state) so the frame loop can poll it cheaply.

export interface MouseDelta {
  x: number
  y: number
}

class InputSystem {
  private keys = new Set<string>()
  mouse: MouseDelta = { x: 0, y: 0 }
  wheel = 0
  leftDown = false
  rightDown = false
  pointerLocked = false
  private attached = false
  onPause: (() => void) | null = null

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
    if (e.button === 0) this.leftDown = true
    if (e.button === 2) this.rightDown = true
  }
  private handleMouseUp = (e: MouseEvent) => {
    if (e.button === 0) this.leftDown = false
    if (e.button === 2) this.rightDown = false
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
      this.leftDown = false
      this.rightDown = false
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
    return codes.some((c) => this.keys.has(c))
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
