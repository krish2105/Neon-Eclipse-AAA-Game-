import type { Grade } from './scoringSystem'
import { formatTime } from './scoringSystem'

export interface RunSummary {
  grade: Grade
  score: number
  timeSeconds: number
  kills: number
  detections: number
  hacks: number
  health: number
  character: string
  mission: string
  difficulty: string
}

const GRADE_COLOR: Record<Grade, string> = {
  S: '#ffd24d', A: '#4dffa6', B: '#00e5ff', C: '#b16bff',
}

// Renders a shareable neon score card to a PNG, downloads it, and copies a
// text recap to the clipboard. No external service — everything is local.
export function shareRun(s: RunSummary): void {
  const W = 1200
  const H = 630
  const c = document.createElement('canvas')
  c.width = W
  c.height = H
  const g = c.getContext('2d')
  if (!g) return

  // background
  const bg = g.createLinearGradient(0, 0, W, H)
  bg.addColorStop(0, '#0a0618')
  bg.addColorStop(0.5, '#05070f')
  bg.addColorStop(1, '#0a0212')
  g.fillStyle = bg
  g.fillRect(0, 0, W, H)

  // grid
  g.strokeStyle = 'rgba(0,229,255,0.08)'
  g.lineWidth = 1
  for (let x = 0; x < W; x += 48) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke() }
  for (let y = 0; y < H; y += 48) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke() }

  // header
  g.fillStyle = '#00e5ff'
  g.font = '600 26px Rajdhani, sans-serif'
  g.fillText('NEON ECLIPSE — DISTRICT ZERO', 60, 80)
  g.fillStyle = '#ffffff'
  g.font = '700 64px Rajdhani, sans-serif'
  g.fillText(s.mission.toUpperCase(), 60, 150)
  g.fillStyle = '#ff2d95'
  g.font = '500 24px "Share Tech Mono", monospace'
  g.fillText(`${s.character}  ·  ${s.difficulty}`, 62, 190)

  // grade badge
  const col = GRADE_COLOR[s.grade]
  g.strokeStyle = col
  g.lineWidth = 8
  g.strokeRect(W - 300, 90, 220, 220)
  g.fillStyle = col
  g.font = '700 190px Rajdhani, sans-serif'
  g.textAlign = 'center'
  g.fillText(s.grade, W - 190, 270)
  g.textAlign = 'left'

  // score
  g.fillStyle = '#ffffff'
  g.font = '700 72px Rajdhani, sans-serif'
  g.fillText(`${s.score}`, 60, 300)
  g.fillStyle = 'rgba(230,246,255,0.5)'
  g.font = '400 28px Rajdhani, sans-serif'
  g.fillText('POINTS', 60, 335)

  // stat row
  const stats: [string, string][] = [
    ['TIME', formatTime(s.timeSeconds)],
    ['KILLS', String(s.kills)],
    ['DETECTED', String(s.detections)],
    ['HACKS', String(s.hacks)],
    ['HP LEFT', `${Math.round(s.health)}`],
  ]
  const colW = (W - 120) / stats.length
  stats.forEach(([label, val], i) => {
    const x = 60 + i * colW
    g.fillStyle = 'rgba(0,229,255,0.7)'
    g.font = '400 22px "Share Tech Mono", monospace'
    g.fillText(label, x, 460)
    g.fillStyle = '#ffffff'
    g.font = '600 52px Rajdhani, sans-serif'
    g.fillText(val, x, 515)
  })

  g.fillStyle = 'rgba(230,246,255,0.35)'
  g.font = '400 22px "Share Tech Mono", monospace'
  g.fillText('play at  krish2105.github.io/Neon-Eclipse-AAA-Game-', 60, 580)

  // download
  try {
    const url = c.toDataURL('image/png')
    const a = document.createElement('a')
    a.href = url
    a.download = `neon-eclipse-${s.mission.replace(/\s+/g, '-').toLowerCase()}-${s.grade}.png`
    a.click()
  } catch { /* ignore */ }

  // copy recap
  const recap = `Neon Eclipse: ${s.mission} — Grade ${s.grade} (${s.score} pts) as ${s.character} on ${s.difficulty}. ${formatTime(s.timeSeconds)}, ${s.kills} kills, ${s.detections} detections. Play: https://krish2105.github.io/Neon-Eclipse-AAA-Game-/`
  try {
    void navigator.clipboard?.writeText(recap)
  } catch { /* ignore */ }
}
