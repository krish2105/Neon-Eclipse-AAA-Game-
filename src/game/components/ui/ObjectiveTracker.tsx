import { useEffect, useState } from 'react'
import { Target, CheckCircle2, Circle } from 'lucide-react'
import { useMissionStore } from '../../../systems/missionStore'
import { OBJECTIVES } from '../../../data/missionData'

export default function ObjectiveTracker() {
  const index = useMissionStore((s) => s.objectiveIndex)
  const [expanded, setExpanded] = useState(false)

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.code === 'Tab') { e.preventDefault(); setExpanded(true) }
    }
    const up = (e: KeyboardEvent) => {
      if (e.code === 'Tab') setExpanded(false)
    }
    window.addEventListener('keydown', down)
    window.addEventListener('keyup', up)
    return () => {
      window.removeEventListener('keydown', down)
      window.removeEventListener('keyup', up)
    }
  }, [])

  const current = OBJECTIVES[Math.min(index, OBJECTIVES.length - 1)]
  const done = index >= OBJECTIVES.length

  return (
    <div className="pointer-events-none absolute right-8 top-24 w-80">
      <div className="hud-panel p-4">
        <div className="mb-1 flex items-center gap-2">
          <Target size={14} className="text-neon-pink" />
          <span className="font-mono text-[10px] uppercase tracking-[0.3em] text-neon-pink/80">Objective</span>
        </div>
        {done ? (
          <p className="font-display text-lg text-neon-green">Reach the extraction pad</p>
        ) : (
          <>
            <p className="font-display text-lg leading-tight text-neon-cyan">{current.label}</p>
            <p className="mt-1 font-display text-sm text-cyan-100/60">{current.hint}</p>
          </>
        )}
        <p className="mt-2 font-mono text-[10px] text-cyan-100/40">Hold [TAB] for full mission log</p>
      </div>

      {expanded && (
        <div className="hud-panel mt-2 p-4">
          <p className="mb-2 font-mono text-[10px] uppercase tracking-[0.3em] text-neon-cyan/70">Mission Log — Blackout Protocol</p>
          <ul className="space-y-1.5">
            {OBJECTIVES.map((o, i) => {
              const complete = i < index
              const active = i === index
              return (
                <li key={o.id} className="flex items-start gap-2">
                  {complete ? (
                    <CheckCircle2 size={15} className="mt-0.5 shrink-0 text-neon-green" />
                  ) : (
                    <Circle size={15} className={`mt-0.5 shrink-0 ${active ? 'text-neon-cyan' : 'text-cyan-100/25'}`} />
                  )}
                  <span className={`font-display text-sm ${complete ? 'text-cyan-100/40 line-through' : active ? 'text-neon-cyan' : 'text-cyan-100/60'}`}>
                    {o.label}
                  </span>
                </li>
              )
            })}
          </ul>
        </div>
      )}
    </div>
  )
}
