import type { MissionStats } from './missionStore'

export type Grade = 'S' | 'A' | 'B' | 'C'

export interface ScoreResult {
  grade: Grade
  score: number
  timeSeconds: number
  breakdown: { label: string; value: string; points: number }[]
}

// Simple, legible scoring. Rewards speed, stealth and survival.
export function computeScore(stats: MissionStats, finalHealth: number, scoreMultiplier = 1): ScoreResult {
  const timeSeconds = Math.max(0, (stats.endTime - stats.startTime) / 1000)

  // Time: 400 pts if under 4 min, decays to 0 by 12 min.
  const timePoints = Math.round(clamp(1 - (timeSeconds - 240) / (720 - 240), 0, 1) * 400)
  // Stealth: 300 pts, -60 per detection.
  const stealthPoints = Math.max(0, 300 - stats.timesDetected * 60)
  // Survival: up to 200 pts from remaining health.
  const healthPoints = Math.round((finalHealth / 100) * 200)
  // Hacking completeness: 100 pts (4 core hacks: door + 2 cams + vault).
  const hackPoints = Math.min(100, stats.hacksCompleted * 25)

  const base = timePoints + stealthPoints + healthPoints + hackPoints
  const score = Math.round(base * scoreMultiplier)

  let grade: Grade = 'C'
  if (base >= 850 && stats.timesDetected <= 1 && finalHealth >= 60) grade = 'S'
  else if (base >= 680) grade = 'A'
  else if (base >= 480) grade = 'B'

  return {
    grade,
    score,
    timeSeconds,
    breakdown: [
      { label: 'Speed', value: formatTime(timeSeconds), points: timePoints },
      { label: 'Stealth', value: `${stats.timesDetected} detections`, points: stealthPoints },
      { label: 'Survival', value: `${Math.round(finalHealth)} HP`, points: healthPoints },
      { label: 'Intrusion', value: `${stats.hacksCompleted} hacks`, points: hackPoints },
    ],
  }
}

function clamp(v: number, min: number, max: number) {
  return v < min ? min : v > max ? max : v
}

export function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60)
  const s = Math.floor(seconds % 60)
  return `${m}:${s.toString().padStart(2, '0')}`
}
