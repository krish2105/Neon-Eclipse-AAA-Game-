import { useSettingsStore } from '../../../systems/settingsStore'
import { audio } from '../../../systems/audioManager'
import type { GraphicsPreset } from '../../constants'
import { DIFFICULTIES } from '../../../data/difficulty'

interface SettingsMenuProps {
  onClose: () => void
  title?: string
}

export default function SettingsMenu({ onClose, title = 'Settings' }: SettingsMenuProps) {
  const graphics = useSettingsStore((s) => s.graphics)
  const audioS = useSettingsStore((s) => s.audio)
  const inputS = useSettingsStore((s) => s.input)
  const difficulty = useSettingsStore((s) => s.difficulty)
  const setGraphics = useSettingsStore((s) => s.setGraphics)
  const setAudio = useSettingsStore((s) => s.setAudio)
  const setInput = useSettingsStore((s) => s.setInput)
  const setDifficulty = useSettingsStore((s) => s.setDifficulty)
  const resetSettings = useSettingsStore((s) => s.resetSettings)

  const click = () => audio.play('uiClick')

  return (
    <div className="hud-panel max-h-[80vh] w-full overflow-y-auto slim-scroll p-8">
      <div className="mb-6 flex items-center justify-between">
        <h2 className="font-display text-3xl font-bold uppercase tracking-wide text-neon-cyan">{title}</h2>
        <button className="neon-btn px-4 py-2 text-sm" onClick={() => { click(); onClose() }}>Back</button>
      </div>

      <Section label="Graphics">
        <OptionRow
          label="Quality Preset"
          value={graphics.preset}
          options={[['low', 'Low'], ['medium', 'Medium'], ['high', 'High']]}
          onChange={(v) => { click(); setGraphics({ preset: v as GraphicsPreset }) }}
        />
        <OptionRow
          label="Resolution Scale"
          value={String(graphics.resolutionScale)}
          options={[['0.5', '0.5×'], ['0.75', '0.75×'], ['1', '1.0×']]}
          onChange={(v) => { click(); setGraphics({ resolutionScale: Number(v) as 0.5 | 0.75 | 1 }) }}
        />
        <OptionRow
          label="Shadows"
          value={graphics.shadows}
          options={[['off', 'Off'], ['low', 'Low'], ['medium', 'Medium']]}
          onChange={(v) => { click(); setGraphics({ shadows: v as 'off' | 'low' | 'medium' }) }}
        />
        <ToggleRow label="Neon Bloom Glow" value={graphics.bloom} onChange={(v) => { click(); setGraphics({ bloom: v }) }} />
        <ToggleRow label="Ambient Occlusion (High only)" value={graphics.ssao} onChange={(v) => { click(); setGraphics({ ssao: v }) }} />
      </Section>

      <Section label="Difficulty">
        <OptionRow
          label="Threat Level"
          value={difficulty}
          options={DIFFICULTIES.map((d) => [d.id, d.name] as [string, string])}
          onChange={(v) => { click(); setDifficulty(v as typeof difficulty) }}
        />
      </Section>

      <Section label="Controls / Camera">
        <SliderRow label="Field of View" min={55} max={90} step={1} value={inputS.fov} suffix={`${Math.round(inputS.fov)}°`} onChange={(v) => setInput({ fov: v })} />
        <SliderRow label="Mouse Sensitivity" min={0.2} max={3} step={0.1} value={inputS.sensitivity} suffix={`${inputS.sensitivity.toFixed(1)}×`} onChange={(v) => setInput({ sensitivity: v })} />
        <ToggleRow label="Invert Y-Axis" value={inputS.invertY} onChange={(v) => { click(); setInput({ invertY: v }) }} />
        <SliderRow label="Camera Shake" min={0} max={1} step={0.05} value={inputS.cameraShake} suffix={`${Math.round(inputS.cameraShake * 100)}%`} onChange={(v) => setInput({ cameraShake: v })} />
        <ToggleRow label="Aim Assist" value={inputS.aimAssist} onChange={(v) => { click(); setInput({ aimAssist: v }) }} />
        <ToggleRow label="Gamepad Rumble" value={inputS.rumble} onChange={(v) => { click(); setInput({ rumble: v }) }} />
      </Section>

      <Section label="Audio">
        <SliderRow label="Master Volume" min={0} max={1} step={0.05} value={audioS.master} suffix={`${Math.round(audioS.master * 100)}%`} onChange={(v) => setAudio({ master: v })} />
        <SliderRow label="Music Volume" min={0} max={1} step={0.05} value={audioS.music} suffix={`${Math.round(audioS.music * 100)}%`} onChange={(v) => setAudio({ music: v })} />
        <SliderRow label="SFX Volume" min={0} max={1} step={0.05} value={audioS.sfx} suffix={`${Math.round(audioS.sfx * 100)}%`} onChange={(v) => setAudio({ sfx: v })} />
        <ToggleRow label="Subtitles" value={audioS.subtitles} onChange={(v) => { click(); setAudio({ subtitles: v }) }} />
      </Section>

      <div className="mt-6 flex justify-end">
        <button className="neon-btn text-sm" onClick={() => { click(); resetSettings() }}>Reset to Defaults</button>
      </div>
    </div>
  )
}

function Section({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="mb-6">
      <p className="mb-3 font-mono text-xs uppercase tracking-[0.3em] text-neon-pink/80">{label}</p>
      <div className="space-y-2">{children}</div>
    </div>
  )
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-4 rounded-md bg-white/5 px-4 py-2.5">
      <span className="font-display text-cyan-100/90">{label}</span>
      {children}
    </div>
  )
}

function OptionRow({ label, value, options, onChange }: {
  label: string
  value: string
  options: [string, string][]
  onChange: (v: string) => void
}) {
  return (
    <Row label={label}>
      <div className="flex gap-1.5">
        {options.map(([v, disp]) => (
          <button
            key={v}
            onClick={() => onChange(v)}
            className={`rounded px-3 py-1 font-display text-sm transition-colors ${
              value === v ? 'bg-neon-cyan text-black' : 'bg-white/5 text-cyan-100/70 hover:bg-white/10'
            }`}
          >
            {disp}
          </button>
        ))}
      </div>
    </Row>
  )
}

function ToggleRow({ label, value, onChange }: { label: string; value: boolean; onChange: (v: boolean) => void }) {
  return (
    <Row label={label}>
      <button
        onClick={() => onChange(!value)}
        className={`relative h-6 w-12 rounded-full transition-colors ${value ? 'bg-neon-cyan' : 'bg-white/15'}`}
      >
        <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-black transition-all ${value ? 'left-6' : 'left-0.5'}`} />
      </button>
    </Row>
  )
}

function SliderRow({ label, min, max, step, value, suffix, onChange }: {
  label: string
  min: number
  max: number
  step: number
  value: number
  suffix: string
  onChange: (v: number) => void
}) {
  return (
    <Row label={label}>
      <div className="flex items-center gap-3">
        <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} className="w-40" />
        <span className="w-12 text-right font-mono text-sm text-neon-cyan">{suffix}</span>
      </div>
    </Row>
  )
}
