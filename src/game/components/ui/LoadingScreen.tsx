import { useEffect, useState } from 'react'
import { useGameStore } from '../../../systems/gameStore'
import { OBJECTIVES, checkpointById } from '../../../data/missionData'
import { districtById } from '../../../data/districts'
import { setupSession } from '../../../systems/sessionSetup'

const TIPS = [
  'Hold E to hack. Stay near the device — moving away pauses the slice.',
  'Crouch (Ctrl) shrinks your detection radius. Sprinting expands it.',
  'Cyber Scan (Q) reveals enemies and hackable devices through walls.',
  'Shooting is loud — every shot pulls nearby patrols to your position.',
  'Disable both cameras before they fill the detection meter.',
]

export default function LoadingScreen() {
  const enterPlaying = useGameStore((s) => s.enterPlaying)
  const loadCheckpointId = useGameStore((s) => s.loadCheckpointId)
  const districtId = useGameStore((s) => s.activeDistrictId)
  const [progress, setProgress] = useState(0)
  const [tip] = useState(() => TIPS[Math.floor(Math.random() * TIPS.length)])

  const district = districtById(districtId)
  const MISSION = { name: district.missionName, briefing: district.briefing }
  const cp = checkpointById(loadCheckpointId)
  const objective = OBJECTIVES[Math.min(cp.objectiveIndex, OBJECTIVES.length - 1)]

  useEffect(() => {
    // Seed the session BEFORE the game canvas mounts (see systems/sessionSetup).
    setupSession()

    const start = performance.now()
    const duration = 2600
    let raf = 0
    let advanced = false
    const finish = () => {
      if (advanced) return
      advanced = true
      enterPlaying()
    }
    const tick = () => {
      const t = Math.min(1, (performance.now() - start) / duration)
      setProgress(t)
      if (t < 1) raf = requestAnimationFrame(tick)
      else finish()
    }
    raf = requestAnimationFrame(tick)
    // Fallback: setTimeout keeps firing even if the tab is backgrounded and rAF
    // is throttled, so loading can never hang.
    const fallback = window.setTimeout(finish, duration + 250)
    return () => {
      cancelAnimationFrame(raf)
      window.clearTimeout(fallback)
    }
  }, [enterPlaying])

  return (
    <div className="absolute inset-0 flex flex-col justify-between bg-[#04050c] p-8 sm:p-12 xl:p-16">
      <div>
        <p className="font-mono text-sm tracking-[0.4em] text-neon-cyan/70">OPERATION</p>
        <h1 className="mt-2 font-display text-4xl sm:text-5xl xl:text-6xl font-bold uppercase tracking-tight title-glow">{MISSION.name}</h1>
        <p className="mt-4 max-w-2xl font-display text-base sm:text-lg text-cyan-100/70">{MISSION.briefing}</p>
      </div>

      <div className="max-w-3xl">
        <p className="font-mono text-xs uppercase tracking-[0.3em] text-neon-pink/80">Current Objective</p>
        <p className="mt-1 font-display text-2xl text-neon-cyan">{objective.label}</p>
        <p className="mt-6 font-display text-cyan-100/50">TIP · {tip}</p>
      </div>

      <div>
        <div className="mb-2 flex justify-between font-mono text-xs text-cyan-100/60">
          <span>DECRYPTING DISTRICT UPLINK…</span>
          <span>{Math.round(progress * 100)}%</span>
        </div>
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
          <div className="h-full rounded-full bg-gradient-to-r from-neon-cyan to-neon-pink transition-none" style={{ width: `${progress * 100}%` }} />
        </div>
      </div>
    </div>
  )
}
