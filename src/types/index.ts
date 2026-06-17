export type GameMode = 'beginner' | 'speed' | 'mixed' | 'timed' | 'daily'
export type BookStatus = 'normal' | 'misplaced' | 'damaged' | 'hold'
export type ShelfZone = 'A' | 'B' | 'C' | 'D' | 'E' | 'F'

export interface BookCard {
  id: string
  callNumber: string
  floor: number
  shelfZone: ShelfZone
  title: string
  status: BookStatus
  actualFloor?: number
  actualShelfZone?: ShelfZone
}

export interface GameConfig {
  mode: GameMode
  totalCards: number
  timeLimit: number
  hintsAllowed: number
  speedMultiplier: number
  hasSpecialCards: boolean
  label: string
  description: string
}

export interface GameRecord {
  id?: number
  mode: GameMode
  score: number
  accuracy: number
  misplacements: number
  hintsUsed: number
  totalCards: number
  duration: number
  date: string
}

export interface DailyChallengeRecord {
  date: string
  score: number
  accuracy: number
  misplacements: number
  hintsUsed: number
  totalCards: number
  duration: number
  attempts: number
  bestScore: number
  lastScore: number
  lastAccuracy: number
  lastMisplacements: number
  lastHintsUsed: number
  lastDuration: number
  lastDate: string
}

export interface GameState {
  mode: GameMode
  config: GameConfig
  cards: BookCard[]
  currentIndex: number
  correctCount: number
  misplacementCount: number
  hintsUsed: number
  hintsRemaining: number
  isPaused: boolean
  isGameOver: boolean
  elapsedTime: number
  selectedCardId: string | null
  hintTarget: { floor: number; shelfZone: ShelfZone } | null
  lastAction: { type: 'correct' | 'wrong' | 'hint' | 'special'; message: string } | null
  placedBooksBySlot: Map<string, BookCard[]>
  startDate: string
}

export const FLOORS = [1, 2, 3] as const
export const SHELF_ZONES: ShelfZone[] = ['A', 'B', 'C', 'D', 'E', 'F']

export const MODE_LABELS: Record<GameMode, string> = {
  beginner: '新手模式',
  speed: '加速模式',
  mixed: '混合分类',
  timed: '限时复核',
  daily: '每日挑战',
}

export const STATUS_LABELS: Record<BookStatus, string> = {
  normal: '正常',
  misplaced: '错架',
  damaged: '破损',
  hold: '临时保留',
}

export const STATUS_ICONS: Record<BookStatus, string> = {
  normal: '📖',
  misplaced: '⚠️',
  damaged: '🔧',
  hold: '📌',
}
