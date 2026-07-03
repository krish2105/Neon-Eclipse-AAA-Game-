import { useEffect, useState } from 'react'
import { Play, RotateCcw, Settings as SettingsIcon, Info, X } from 'lucide-react'
import { useGameStore } from '../../../systems/gameStore'
import { audio } from '../../../systems/audioManager'
import { loadCheckpoint, loadBestScore, type CheckpointSave, type BestScoreSave } from '../../../systems/saveSystem'
import { checkpointById, MISSION } from '../../../data/missionData'
import SettingsMenu from './SettingsMenu'

export default function MainMenu() {
  const beginLoading = useGameStore((s) => s.beginLoading)
  const goHub = useGameStore((s) => s.goHub)
  const menuScreen = useGameStore((s) => s.menuScreen)
  const setMenuScreen = useGameStore((s) => s.setMenuScreen)

  const [save, setSave] = useState<CheckpointSave | null>(null)
  const [best, setBest] = useState<BestScoreSave | null>(null)

  useEffect(() => {
    setSave(loadCheckpoint())
    setBest(loadBestScore())
  }, [menuScreen])

  const click = () => audio.play('uiClick')

  const start = (checkpointId: string) => {
    audio.unlock()
    click()
    beginLoading(checkpointId)
  }

  const newMission = () => {
    audio.unlock()
    click()
    goHub()
  }

  return (
    <div className="absolute inset-0 flex items-center justify-center overflow-hidden">
      <MenuBackdrop />

      {menuScreen === 'main' && (
        <div className="relative z-10 flex w-full max-w-6xl flex-col items-start px-6 sm:px-10 xl:px-12">
          <p className="font-mono text-xs sm:text-sm tracking-[0.3em] sm:tracking-[0.4em] text-neon-cyan/80">/// {MISSION.district}</p>
          <h1 className="mt-2 font-display text-5xl sm:text-6xl xl:text-7xl font-bold uppercase leading-none tracking-tight title-glow">
            Neon Eclipse
          </h1>
          <h2 className="mt-1 font-display text-xl sm:text-2xl xl:text-3xl font-medium uppercase tracking-[0.3em] sm:tracking-[0.5em] text-neon-pink">
            District Zero
          </h2>
          <p className="mt-6 max-w-xl font-display text-base sm:text-lg text-cyan-100/70">
            A cyber-agent infiltration into the Helix Corp grid. Sneak, hack, and shoot your way
            through <span className="text-neon-cyan">Operation {MISSION.name}</span>.
          </p>

          <div className="mt-10 flex flex-col gap-3">
            <button className="neon-btn neon-btn-primary flex items-center gap-3 text-lg" onMouseEnter={click} onClick={newMission}>
              <Play size={20} /> Start Mission
            </button>
            {save && (
              <button className="neon-btn flex items-center gap-3" onMouseEnter={click} onClick={() => start(save.checkpointId)}>
                <RotateCcw size={18} /> Continue — {checkpointById(save.checkpointId).label}
              </button>
            )}
            <button className="neon-btn flex items-center gap-3" onMouseEnter={click} onClick={() => { click(); setMenuScreen('settings') }}>
              <SettingsIcon size={18} /> Settings
            </button>
            <button className="neon-btn flex items-center gap-3" onMouseEnter={click} onClick={() => { click(); setMenuScreen('credits') }}>
              <Info size={18} /> Credits
            </button>
            <button
              className="neon-btn flex items-center gap-3 opacity-70"
              onMouseEnter={click}
              onClick={() => { click(); window.close(); alert('Close this browser tab to quit.') }}
            >
              <X size={18} /> Quit
            </button>
          </div>

          {best && (
            <p className="mt-8 font-mono text-sm text-neon-amber/80">
              Best clearance: Grade {best.grade} · {best.score} pts
            </p>
          )}
        </div>
      )}

      {menuScreen === 'settings' && (
        <div className="relative z-10 w-full max-w-3xl">
          <SettingsMenu onClose={() => setMenuScreen('main')} title="Settings" />
        </div>
      )}

      {menuScreen === 'credits' && <Credits onClose={() => setMenuScreen('main')} />}
    </div>
  )
}

function Credits({ onClose }: { onClose: () => void }) {
  return (
    <div className="relative z-10 hud-panel w-full max-w-2xl p-10">
      <h2 className="font-display text-3xl font-bold uppercase tracking-wide text-neon-cyan">Credits</h2>
      <div className="mt-6 space-y-3 font-display text-cyan-100/80">
        <p><span className="text-neon-pink">Design, Code &amp; Art:</span> Original vertical slice built with React Three Fiber.</p>
        <p><span className="text-neon-pink">Engine:</span> Three.js · React · TypeScript · Vite · Zustand · Tailwind CSS</p>
        <p><span className="text-neon-pink">Audio:</span> 100% procedural Web Audio synthesis — no sampled assets.</p>
        <p><span className="text-neon-pink">Assets:</span> All geometry, signage, and branding are original. No copyrighted content.</p>
        <p className="pt-2 font-mono text-sm text-cyan-100/50">
          Neon Eclipse: District Zero is an original work inspired broadly by the AAA cyberpunk genre.
        </p>
      </div>
      <button className="neon-btn mt-8" onClick={() => { audio.play('uiClick'); onClose() }}>Back</button>
    </div>
  )
}

function MenuBackdrop() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-[#0a0618] via-[#05070f] to-[#0a0212]" />
      <div
        className="absolute inset-0 opacity-30"
        style={{
          backgroundImage:
            'linear-gradient(rgba(0,229,255,0.15) 1px, transparent 1px), linear-gradient(90deg, rgba(0,229,255,0.15) 1px, transparent 1px)',
          backgroundSize: '48px 48px',
          maskImage: 'radial-gradient(ellipse at 30% 50%, black, transparent 75%)',
        }}
      />
      <div className="absolute -left-40 top-1/4 h-96 w-96 rounded-full bg-neon-pink/20 blur-[120px]" />
      <div className="absolute right-0 top-1/3 h-96 w-96 rounded-full bg-neon-cyan/20 blur-[120px]" />
      <div className="absolute bottom-0 left-1/2 h-72 w-72 rounded-full bg-neon-violet/20 blur-[120px]" />
    </div>
  )
}
