import type { DailyChallengeRecord } from '@/types'
import { getTodayDateString } from '@/data/configs'

const STORAGE_KEY = 'library_sort_daily_records'

function loadAllRecords(): DailyChallengeRecord[] {
  try {
    const data = localStorage.getItem(STORAGE_KEY)
    return data ? JSON.parse(data) : []
  } catch {
    return []
  }
}

function saveAllRecords(records: DailyChallengeRecord[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(records))
}

export function getTodayDailyRecord(): DailyChallengeRecord | null {
  const today = getTodayDateString()
  const records = loadAllRecords()
  return records.find((r) => r.date === today) || null
}

export function getRecentDailyRecords(limit: number = 7): DailyChallengeRecord[] {
  const records = loadAllRecords()
  return records.sort((a, b) => b.date.localeCompare(a.date)).slice(0, limit)
}

export function saveDailyChallengeResult(
  result: {
    score: number
    accuracy: number
    misplacements: number
    hintsUsed: number
    totalCards: number
    duration: number
  },
  challengeDate?: string
): { isNewBest: boolean; record: DailyChallengeRecord } {
  const date = challengeDate || getTodayDateString()
  const records = loadAllRecords()
  const existing = records.find((r) => r.date === date)

  const nowIso = new Date().toISOString()

  if (existing) {
    const isNewBest = result.score > existing.bestScore
    existing.attempts += 1
    existing.lastScore = result.score
    existing.lastAccuracy = result.accuracy
    existing.lastMisplacements = result.misplacements
    existing.lastHintsUsed = result.hintsUsed
    existing.lastDuration = result.duration
    existing.lastDate = nowIso
    if (isNewBest) {
      existing.bestScore = result.score
      existing.score = result.score
      existing.accuracy = result.accuracy
      existing.misplacements = result.misplacements
      existing.hintsUsed = result.hintsUsed
      existing.totalCards = result.totalCards
      existing.duration = result.duration
    }
    saveAllRecords(records)
    return { isNewBest, record: existing }
  }

  const newRecord: DailyChallengeRecord = {
    date,
    score: result.score,
    accuracy: result.accuracy,
    misplacements: result.misplacements,
    hintsUsed: result.hintsUsed,
    totalCards: result.totalCards,
    duration: result.duration,
    attempts: 1,
    bestScore: result.score,
    lastScore: result.score,
    lastAccuracy: result.accuracy,
    lastMisplacements: result.misplacements,
    lastHintsUsed: result.hintsUsed,
    lastDuration: result.duration,
    lastDate: nowIso,
  }
  records.push(newRecord)
  saveAllRecords(records)
  return { isNewBest: true, record: newRecord }
}

export function clearDailyRecords(): void {
  localStorage.removeItem(STORAGE_KEY)
}

export function useDailyChallenge() {
  return {
    getTodayDailyRecord,
    getRecentDailyRecords,
    saveDailyChallengeResult,
    clearDailyRecords,
  }
}
