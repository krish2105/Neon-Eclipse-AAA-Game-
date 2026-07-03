import { ChevronLeft, ChevronRight, Shield, Flame } from 'lucide-react'
import { useGameStore } from '../../../systems/gameStore'
import { audio } from '../../../systems/audioManager'
import { DISTRICTS } from '../../../data/districts'

export default function Hub() {
  const setDistrict = useGameStore((s) => s.setDistrict)
  const goCharacterSelect = useGameStore((s) => s.goCharacterSelect)
  const toMenu = useGameStore((s) => s.toMenu)
  const activeId = useGameStore((s) => s.activeDistrictId)

  const pick = (id: string) => {
    audio.play('uiClick')
    setDistrict(id)
    goCharacterSelect()
  }

  return (
    <div className="absolute inset-0 flex flex-col bg-[#05060d]">
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-[#0a0618] via-[#05070f] to-[#0a0212]" />
        <div className="absolute left-1/4 top-1/4 h-96 w-96 rounded-full bg-neon-cyan/15 blur-[130px]" />
        <div className="absolute right-1/4 bottom-1/4 h-96 w-96 rounded-full bg-neon-pink/15 blur-[130px]" />
      </div>

      <div className="relative z-10 flex items-center justify-between px-6 py-4 sm:px-10">
        <button className="neon-btn flex items-center gap-2 px-4 py-2 text-sm" onClick={() => { audio.play('uiClick'); toMenu() }}>
          <ChevronLeft size={16} /> Back
        </button>
        <h1 className="font-display text-2xl sm:text-3xl font-bold uppercase tracking-[0.3em] title-glow">Operations Director</h1>
        <div className="w-20" />
      </div>

      <div className="relative z-10 flex flex-1 items-center justify-center px-6 pb-8">
        <div className="grid w-full max-w-5xl gap-6 md:grid-cols-2">
          {DISTRICTS.map((d) => {
            const active = d.id === activeId
            const assault = d.assault
            return (
              <button
                key={d.id}
                onMouseEnter={() => audio.play('uiHover')}
                onClick={() => pick(d.id)}
                className={`group relative overflow-hidden rounded-xl border p-6 text-left transition-all ${
                  active ? 'border-neon-cyan shadow-neon' : 'border-white/15 hover:border-white/40'
                }`}
                style={{ background: `linear-gradient(135deg, ${d.bg}, #05060d)` }}
              >
                <div
                  className="absolute -right-16 -top-16 h-56 w-56 rounded-full blur-[80px]"
                  style={{ background: assault ? 'rgba(255,45,90,0.28)' : 'rgba(0,229,255,0.22)' }}
                />
                <div className="relative">
                  <div className="mb-2 flex items-center gap-2">
                    {assault ? <Flame size={16} className="text-neon-red" /> : <Shield size={16} className="text-neon-cyan" />}
                    <span className="font-mono text-[11px] uppercase tracking-[0.3em]" style={{ color: assault ? '#ff5a6e' : '#00e5ff' }}>
                      Op {d.order} · {d.subtitle}
                    </span>
                  </div>
                  <h2 className="font-display text-3xl font-bold uppercase tracking-tight text-white">{d.missionName}</h2>
                  <p className="mt-1 font-display text-sm text-cyan-100/60">{d.name}</p>
                  <p className="mt-4 min-h-[72px] font-display text-sm text-cyan-100/70">{d.briefing}</p>
                  <div className="mt-4 flex items-center gap-2 font-display text-sm font-semibold" style={{ color: assault ? '#ff5a6e' : '#00e5ff' }}>
                    Deploy <ChevronRight size={16} className="transition-transform group-hover:translate-x-1" />
                  </div>
                </div>
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}
