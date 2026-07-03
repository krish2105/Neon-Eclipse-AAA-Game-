import { useState } from 'react'
import { Play, RotateCcw, Settings as SettingsIcon, Home, Camera } from 'lucide-react'
import { useGameStore } from '../../../systems/gameStore'
import { useMissionStore } from '../../../systems/missionStore'
import { input } from '../../../systems/inputSystem'
import { audio } from '../../../systems/audioManager'
import SettingsMenu from './SettingsMenu'

export default function PauseMenu() {
  const resume = useGameStore((s) => s.resume)
  const beginLoading = useGameStore((s) => s.beginLoading)
  const toMenu = useGameStore((s) => s.toMenu)
  const enterPhoto = useGameStore((s) => s.enterPhoto)
  const [showSettings, setShowSettings] = useState(false)

  const doResume = () => {
    audio.play('uiClick')
    resume()
    input.requestLock()
  }
  const restart = () => {
    audio.play('uiClick')
    beginLoading(useMissionStore.getState().checkpointId)
  }
  const quitToMenu = () => {
    audio.play('uiClick')
    audio.stopAll()
    input.exitLock()
    toMenu()
  }

  return (
    <div className="absolute inset-0 z-20 flex items-center justify-center bg-black/70 backdrop-blur-sm">
      {showSettings ? (
        <div className="w-full max-w-3xl px-6">
          <SettingsMenu title="Settings" onClose={() => setShowSettings(false)} />
        </div>
      ) : (
        <div className="hud-panel w-96 p-8">
          <p className="font-mono text-sm tracking-[0.4em] text-neon-cyan/70">SYSTEM PAUSED</p>
          <h2 className="mt-1 mb-8 font-display text-4xl font-bold uppercase tracking-wide title-glow">Standby</h2>
          <div className="flex flex-col gap-3">
            <button className="neon-btn neon-btn-primary flex items-center gap-3" onClick={doResume}>
              <Play size={18} /> Resume
            </button>
            <button className="neon-btn flex items-center gap-3" onClick={restart}>
              <RotateCcw size={18} /> Restart Checkpoint
            </button>
            <button className="neon-btn flex items-center gap-3" onClick={() => { audio.play('uiClick'); enterPhoto() }}>
              <Camera size={18} /> Photo Mode
            </button>
            <button className="neon-btn flex items-center gap-3" onClick={() => { audio.play('uiClick'); setShowSettings(true) }}>
              <SettingsIcon size={18} /> Settings
            </button>
            <button className="neon-btn flex items-center gap-3" onClick={quitToMenu}>
              <Home size={18} /> Main Menu
            </button>
          </div>
          <p className="mt-6 font-mono text-xs text-cyan-100/40">Press [ESC] or Resume to return to the field.</p>
        </div>
      )}
    </div>
  )
}
