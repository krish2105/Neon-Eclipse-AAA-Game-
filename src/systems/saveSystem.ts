import { loadJSON, saveJSON, removeKey, STORAGE_KEYS } from '../utils/localStorage'
import type { Grade } from './scoringSystem'

export interface CheckpointSave {
  checkpointId: string
  objectiveIndex: number
  savedAt: number
}

export interface BestScoreSave {
  grade: Grade
  score: number
  timeSeconds: number
}

export function saveCheckpoint(checkpointId: string, objectiveIndex: number): void {
  saveJSON(STORAGE_KEYS.checkpoint, {
    checkpointId,
    objectiveIndex,
    savedAt: Date.now(),
  } satisfies CheckpointSave)
}

export function loadCheckpoint(): CheckpointSave | null {
  const data = loadJSON<CheckpointSave | null>(STORAGE_KEYS.checkpoint, null as any)
  if (!data || typeof data.checkpointId !== 'string') return null
  return data
}

export function clearCheckpoint(): void {
  removeKey(STORAGE_KEYS.checkpoint)
}

export function saveBestScore(next: BestScoreSave): boolean {
  const current = loadJSON<BestScoreSave | null>(STORAGE_KEYS.bestScore, null as any)
  if (!current || next.score > current.score) {
    saveJSON(STORAGE_KEYS.bestScore, next)
    return true
  }
  return false
}

export function loadBestScore(): BestScoreSave | null {
  const data = loadJSON<BestScoreSave | null>(STORAGE_KEYS.bestScore, null as any)
  if (!data || typeof data.score !== 'number') return null
  return data
}
