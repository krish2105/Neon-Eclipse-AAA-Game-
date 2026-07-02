import { Skull, RotateCcw, Home } from 'lucide-react'
import { useGameStore } from '../../../systems/gameStore'
import { useMissionStore } from '../../../systems/missionStore'
import { audio } from '../../../systems/audioManager'
import { input } from '../../../systems/inputSystem'
import { checkpointById } from '../../../data/missionData'

export default function GameOver() {
  const beginLoading = useGameStore((s) => s.beginLoading)
  const toMenu = useGameStore((s) => s.toMenu)
  const checkpointId = useMissionStore((s) => s.checkpointId)

  const restart = () => {
    audio.play('uiClick')
    beginLoading(checkpointId)
  }
  const menu = () => {
    audio.play('uiClick')
    audio.stopAll()
    input.exitLock()
    toMenu()
  }

  return (
    <div className="absolute inset-0 flex items-center justify-center bg-[#0a0204]">
      <div className="absolute inset-0 opacity-40" style={{ background: 'radial-gradient(ellipse at center, rgba(255,20,40,0.25), transparent 70%)' }} />
      <div className="relative z-10 text-center">
        <Skull size={72} className="mx-auto text-neon-red animate-pulse-fast" />
        <h1 className="mt-6 font-display text-7xl font-bold uppercase tracking-wide text-neon-red title-glow">Agent Down</h1>
        <p className="mt-3 font-display text-xl text-cyan-100/60">
          Your signal flatlined in District Zero. Reboot from the last checkpoint.
        </p>
        <p className="mt-1 font-mono text-sm text-cyan-100/40">Checkpoint: {checkpointById(checkpointId).label}</p>
        <div className="mt-10 flex justify-center gap-4">
          <button className="neon-btn neon-btn-primary flex items-center gap-3" onClick={restart}>
            <RotateCcw size={18} /> Restart Checkpoint
          </button>
          <button className="neon-btn flex items-center gap-3" onClick={menu}>
            <Home size={18} /> Main Menu
          </button>
        </div>
      </div>
    </div>
  )
}
