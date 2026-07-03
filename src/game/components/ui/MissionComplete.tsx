import { useMemo } from 'react'
import { RotateCcw, Home, Trophy, Share2 } from 'lucide-react'
import { useGameStore } from '../../../systems/gameStore'
import { useMissionStore } from '../../../systems/missionStore'
import { audio } from '../../../systems/audioManager'
import { input } from '../../../systems/inputSystem'
import { computeScore, formatTime, type Grade } from '../../../systems/scoringSystem'
import { loadBestScore } from '../../../systems/saveSystem'
import { useSettingsStore } from '../../../systems/settingsStore'
import { difficultyById } from '../../../data/difficulty'
import { districtById } from '../../../data/districts'
import { shareRun } from '../../../systems/shareSystem'

const GRADE_COLOR: Record<Grade, string> = {
  S: '#ffd24d',
  A: '#4dffa6',
  B: '#00e5ff',
  C: '#b16bff',
}

export default function MissionComplete() {
  const beginLoading = useGameStore((s) => s.beginLoading)
  const toMenu = useGameStore((s) => s.toMenu)
  const stats = useMissionStore((s) => s.stats)
  const finalHealth = useMissionStore((s) => s.finalHealth)

  const mult = useSettingsStore((s) => s.difficulty)
  const result = useMemo(
    () => computeScore(stats, finalHealth, difficultyById(mult).scoreMultiplier),
    [stats, finalHealth, mult],
  )
  const best = useMemo(() => loadBestScore(), [])

  const characterId = useGameStore((s) => s.selectedCharacterId)
  const districtId = useGameStore((s) => s.activeDistrictId)

  const replay = () => { audio.play('uiClick'); beginLoading('start') }
  const menu = () => { audio.play('uiClick'); audio.stopAll(); input.exitLock(); toMenu() }
  const share = () => {
    audio.play('uiClick')
    import('../../../data/characters').then(({ characterById }) => {
      shareRun({
        grade: result.grade,
        score: result.score,
        timeSeconds: result.timeSeconds,
        kills: stats.enemiesDefeated,
        detections: stats.timesDetected,
        hacks: stats.hacksCompleted,
        health: finalHealth,
        character: characterById(characterId).name,
        mission: districtById(districtId).missionName,
        difficulty: difficultyById(mult).name,
      })
    })
  }

  const rows = [
    ['Completion Time', formatTime(result.timeSeconds)],
    ['Enemies Neutralized', String(stats.enemiesDefeated)],
    ['Times Detected', String(stats.timesDetected)],
    ['Systems Hacked', String(stats.hacksCompleted)],
    ['Integrity Remaining', `${Math.round(finalHealth)} HP`],
  ]

  return (
    <div className="absolute inset-0 flex items-center justify-center bg-[#04060e]">
      <div className="absolute inset-0 opacity-40" style={{ background: 'radial-gradient(ellipse at 50% 40%, rgba(0,229,255,0.15), transparent 70%)' }} />

      <div className="relative z-10 flex w-full max-w-4xl flex-col md:flex-row items-center gap-6 md:gap-10 px-6 sm:px-10 py-6 max-h-screen overflow-y-auto slim-scroll">
        {/* grade */}
        <div className="flex flex-col items-center justify-center">
          <p className="font-mono text-sm tracking-[0.4em] text-neon-cyan/70">CLEARANCE</p>
          <div
            className="mt-2 flex h-32 w-32 sm:h-48 sm:w-48 items-center justify-center rounded-2xl border-4 font-display text-[6rem] sm:text-[9rem] font-bold leading-none"
            style={{ color: GRADE_COLOR[result.grade], borderColor: GRADE_COLOR[result.grade], boxShadow: `0 0 40px ${GRADE_COLOR[result.grade]}55` }}
          >
            {result.grade}
          </div>
          <p className="mt-4 font-display text-3xl font-bold text-white">{result.score} <span className="text-lg text-cyan-100/50">pts</span></p>
          {best && best.score <= result.score && (
            <p className="mt-1 flex items-center gap-1 font-mono text-sm text-neon-amber">
              <Trophy size={14} /> New Best
            </p>
          )}
        </div>

        {/* details */}
        <div className="flex-1">
          <p className="font-mono text-sm tracking-[0.4em] text-neon-pink/80">MISSION COMPLETE</p>
          <h1 className="mt-1 font-display text-3xl sm:text-5xl font-bold uppercase tracking-tight title-glow">{districtById(districtId).missionName}</h1>

          <div className="mt-6 divide-y divide-white/10 border-y border-white/10">
            {rows.map(([label, value]) => (
              <div key={label} className="flex justify-between py-2.5 font-display">
                <span className="text-cyan-100/60">{label}</span>
                <span className="text-lg text-white">{value}</span>
              </div>
            ))}
          </div>

          <div className="mt-4 space-y-1">
            {result.breakdown.map((b) => (
              <div key={b.label} className="flex justify-between font-mono text-xs text-cyan-100/50">
                <span>{b.label} · {b.value}</span>
                <span className="text-neon-cyan">+{b.points}</span>
              </div>
            ))}
          </div>

          <div className="mt-8 flex flex-wrap gap-3">
            <button className="neon-btn neon-btn-primary flex items-center gap-3" onClick={replay}>
              <RotateCcw size={18} /> Replay Mission
            </button>
            <button className="neon-btn flex items-center gap-3" onClick={share}>
              <Share2 size={18} /> Share Card
            </button>
            <button className="neon-btn flex items-center gap-3" onClick={menu}>
              <Home size={18} /> Main Menu
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
