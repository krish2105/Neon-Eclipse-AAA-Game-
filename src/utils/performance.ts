// Rolling FPS sampler for the HUD debug readout. Pure ref math, no React state.
export class FpsMeter {
  private last = 0
  private acc = 0
  private frames = 0
  fps = 60

  sample(now: number): void {
    if (this.last === 0) {
      this.last = now
      return
    }
    this.acc += now - this.last
    this.last = now
    this.frames++
    if (this.acc >= 500) {
      this.fps = Math.round((this.frames * 1000) / this.acc)
      this.acc = 0
      this.frames = 0
    }
  }
}
