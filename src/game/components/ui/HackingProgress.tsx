import { usePlayerStore } from '../../../systems/playerStore'

export default function HackingProgress() {
  const prompt = usePlayerStore((s) => s.prompt)
  const show = prompt.visible && (prompt.holding || (prompt.progress > 0 && prompt.progress < 1))
  if (!show) return null

  const pct = Math.round(prompt.progress * 100)
  const complete = prompt.progress >= 1

  return (
    <div className="pointer-events-none absolute left-1/2 top-[56%] -translate-x-1/2 w-96 text-center">
      <div className="hud-panel px-6 py-4">
        <div className="mb-2 flex items-center justify-between">
          <span className="font-mono text-xs uppercase tracking-[0.3em] text-neon-cyan/80">
            {complete ? 'Access Granted' : `Slicing — ${prompt.label}`}
          </span>
          <span className="font-mono text-sm text-neon-cyan">{pct}%</span>
        </div>
        <div className="relative h-2.5 w-full overflow-hidden rounded-full bg-black/60 border border-white/10">
          <div
            className="absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-neon-cyan to-neon-pink"
            style={{ width: `${pct}%`, boxShadow: '0 0 14px rgba(0,229,255,0.7)' }}
          />
          {/* animated scan sweep */}
          <div className="absolute inset-0 overflow-hidden opacity-40">
            <div className="h-full w-8 bg-white/60 blur-sm animate-scan-sweep" style={{ transform: 'rotate(90deg)' }} />
          </div>
        </div>
        {!prompt.holding && !complete && (
          <p className="mt-2 font-mono text-[10px] text-neon-amber/80">Hold [E] to continue slicing</p>
        )}
      </div>
    </div>
  )
}
