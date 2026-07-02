import { useSettingsStore } from './settingsStore'

// Fully synthesized audio via the Web Audio API — no asset files required, so it
// can never fail to load. Each SFX is a short procedural tone/blip. Gracefully
// no-ops if AudioContext is unavailable.

type SfxName =
  | 'uiClick'
  | 'uiHover'
  | 'shoot'
  | 'reload'
  | 'alert'
  | 'hackTick'
  | 'hackSuccess'
  | 'hackFail'
  | 'damage'
  | 'missionComplete'
  | 'scan'
  | 'checkpoint'

class AudioManager {
  private ctx: AudioContext | null = null
  private master: GainNode | null = null
  private ambient: { osc: OscillatorNode; gain: GainNode } | null = null
  private alarm: { osc: OscillatorNode; gain: GainNode; lfo: OscillatorNode } | null = null

  private ensure(): AudioContext | null {
    if (this.ctx) return this.ctx
    try {
      const Ctor = window.AudioContext || (window as any).webkitAudioContext
      if (!Ctor) return null
      this.ctx = new Ctor()
      this.master = this.ctx.createGain()
      this.master.gain.value = 0.9
      this.master.connect(this.ctx.destination)
    } catch {
      this.ctx = null
    }
    return this.ctx
  }

  // Must be called from a user gesture (button click) to unlock audio on Safari.
  unlock(): void {
    const ctx = this.ensure()
    if (ctx && ctx.state === 'suspended') void ctx.resume()
  }

  private sfxVol(): number {
    const s = useSettingsStore.getState().audio
    return s.master * s.sfx
  }
  private musicVol(): number {
    const s = useSettingsStore.getState().audio
    return s.master * s.music
  }

  private blip(freq: number, dur: number, type: OscillatorType, gainMul: number, slideTo?: number): void {
    const ctx = this.ensure()
    if (!ctx || !this.master) return
    const now = ctx.currentTime
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = type
    osc.frequency.setValueAtTime(freq, now)
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), now + dur)
    const vol = 0.28 * gainMul * this.sfxVol()
    gain.gain.setValueAtTime(0.0001, now)
    gain.gain.exponentialRampToValueAtTime(Math.max(0.0002, vol), now + 0.005)
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur)
    osc.connect(gain).connect(this.master)
    osc.start(now)
    osc.stop(now + dur + 0.02)
  }

  play(name: SfxName): void {
    switch (name) {
      case 'uiClick': return this.blip(520, 0.08, 'square', 0.5)
      case 'uiHover': return this.blip(760, 0.04, 'sine', 0.25)
      case 'shoot': this.blip(220, 0.12, 'sawtooth', 1, 90); return this.blip(1200, 0.05, 'square', 0.4, 400)
      case 'reload': this.blip(300, 0.06, 'square', 0.5); window.setTimeout(() => this.blip(440, 0.08, 'square', 0.5), 140); return
      case 'alert': this.blip(880, 0.14, 'sawtooth', 0.8, 1200); return
      case 'hackTick': return this.blip(640, 0.03, 'square', 0.3)
      case 'hackSuccess': this.blip(520, 0.1, 'square', 0.7); window.setTimeout(() => this.blip(780, 0.14, 'square', 0.7), 90); return
      case 'hackFail': return this.blip(180, 0.2, 'sawtooth', 0.7, 80)
      case 'damage': return this.blip(140, 0.16, 'sawtooth', 0.9, 60)
      case 'scan': return this.blip(300, 0.3, 'sine', 0.6, 1400)
      case 'checkpoint': this.blip(600, 0.1, 'sine', 0.5); window.setTimeout(() => this.blip(900, 0.12, 'sine', 0.5), 110); return
      case 'missionComplete':
        [523, 659, 784, 1047].forEach((f, i) => window.setTimeout(() => this.blip(f, 0.28, 'triangle', 0.7), i * 150))
        return
    }
  }

  startAmbient(): void {
    const ctx = this.ensure()
    if (!ctx || !this.master || this.ambient) return
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = 'sine'
    osc.frequency.value = 54
    gain.gain.value = 0.05 * this.musicVol()
    osc.connect(gain).connect(this.master)
    osc.start()
    this.ambient = { osc, gain }
  }
  stopAmbient(): void {
    if (this.ambient) {
      try { this.ambient.osc.stop() } catch { /* already stopped */ }
      this.ambient = null
    }
  }

  startAlarm(): void {
    const ctx = this.ensure()
    if (!ctx || !this.master || this.alarm) return
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    const lfo = ctx.createOscillator()
    const lfoGain = ctx.createGain()
    osc.type = 'sawtooth'
    osc.frequency.value = 320
    lfo.type = 'sine'
    lfo.frequency.value = 2.2
    lfoGain.gain.value = 60
    lfo.connect(lfoGain).connect(osc.frequency)
    gain.gain.value = 0.06 * this.musicVol()
    osc.connect(gain).connect(this.master)
    osc.start()
    lfo.start()
    this.alarm = { osc, gain, lfo }
  }
  stopAlarm(): void {
    if (this.alarm) {
      try { this.alarm.osc.stop(); this.alarm.lfo.stop() } catch { /* noop */ }
      this.alarm = null
    }
  }

  stopAll(): void {
    this.stopAmbient()
    this.stopAlarm()
  }
}

export const audio = new AudioManager()
