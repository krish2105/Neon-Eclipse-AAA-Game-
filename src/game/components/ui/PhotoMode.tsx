import { Camera, X, RotateCw } from 'lucide-react'
import { useGameStore } from '../../../systems/gameStore'
import { world } from '../../../systems/world'
import { audio } from '../../../systems/audioManager'

// Photo Mode overlay: orbit/zoom/FOV controls + PNG capture. The 3D framing is
// handled by PhotoCamera reading world.photo.
export default function PhotoMode() {
  const exitPhoto = useGameStore((s) => s.exitPhoto)

  const capture = () => {
    audio.play('uiClick')
    const canvas = document.querySelector('canvas')
    if (!canvas) return
    // wait one frame so the composed image is present, then grab it
    requestAnimationFrame(() => {
      try {
        const url = (canvas as HTMLCanvasElement).toDataURL('image/png')
        const a = document.createElement('a')
        a.href = url
        a.download = `neon-eclipse-photo-${Date.now()}.png`
        a.click()
      } catch { /* ignore */ }
    })
  }

  return (
    <div className="pointer-events-none absolute inset-0 flex flex-col justify-between">
      <div className="pointer-events-auto flex items-center justify-between px-6 py-4">
        <span className="font-mono text-sm uppercase tracking-[0.4em] text-neon-cyan">Photo Mode</span>
        <button className="neon-btn flex items-center gap-2 px-4 py-2 text-sm" onClick={() => { audio.play('uiClick'); exitPhoto() }}>
          <X size={16} /> Exit
        </button>
      </div>

      <div className="pointer-events-auto mx-auto mb-8 w-full max-w-3xl px-6">
        <div className="hud-panel grid grid-cols-2 gap-x-8 gap-y-3 p-5 sm:grid-cols-4">
          <Slider label="Orbit" min={-Math.PI} max={Math.PI} step={0.02} get={() => world.photo.yaw} set={(v) => (world.photo.yaw = v)} />
          <Slider label="Height" min={-0.4} max={1.2} step={0.02} get={() => world.photo.pitch} set={(v) => (world.photo.pitch = v)} />
          <Slider label="Distance" min={2} max={16} step={0.1} get={() => world.photo.dist} set={(v) => (world.photo.dist = v)} />
          <Slider label="FOV" min={25} max={85} step={1} get={() => world.photo.fov} set={(v) => (world.photo.fov = v)} />
          <div className="col-span-2 flex gap-3 sm:col-span-4">
            <button className="neon-btn neon-btn-primary flex flex-1 items-center justify-center gap-2" onClick={capture}>
              <Camera size={18} /> Capture PNG
            </button>
            <button
              className="neon-btn flex items-center justify-center gap-2 px-4"
              onClick={() => { audio.play('uiClick'); world.photo.yaw = 0; world.photo.pitch = 0.2; world.photo.dist = 6; world.photo.fov = 55 }}
            >
              <RotateCw size={16} /> Reset
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

function Slider({ label, min, max, step, get, set }: {
  label: string
  min: number
  max: number
  step: number
  get: () => number
  set: (v: number) => void
}) {
  return (
    <label className="flex flex-col gap-1">
      <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-cyan-100/50">{label}</span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        defaultValue={get()}
        onChange={(e) => set(Number(e.target.value))}
      />
    </label>
  )
}
