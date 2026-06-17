import type { BookCard, BookStatus, ShelfZone, GameMode } from '@/types'
import { FLOORS, SHELF_ZONES } from '@/types'
import { BOOK_TITLES, generateCallNumber } from '@/data/configs'

function shuffleArray<T>(array: T[]): T[] {
  const arr = [...array]
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[arr[i], arr[j]] = [arr[j], arr[i]]
  }
  return arr
}

function pickRandom<T>(arr: readonly T[], count: number): T[] {
  const shuffled = shuffleArray([...arr])
  return shuffled.slice(0, count)
}

export function generateBookCards(mode: GameMode, totalCards: number, hasSpecialCards: boolean): BookCard[] {
  const titles = pickRandom(BOOK_TITLES, totalCards)
  const cards: BookCard[] = []
  const usedPositions = new Set<string>()

  for (let i = 0; i < totalCards; i++) {
    let floor: number
    let zone: ShelfZone
    let positionKey: string

    do {
      floor = FLOORS[Math.floor(Math.random() * FLOORS.length)]
      zone = SHELF_ZONES[Math.floor(Math.random() * SHELF_ZONES.length)]
      positionKey = `${floor}-${zone}`
    } while (usedPositions.has(positionKey) && usedPositions.size < FLOORS.length * SHELF_ZONES.length)

    usedPositions.add(positionKey)

    let status: BookStatus = 'normal'
    if (hasSpecialCards && i > 2) {
      const rand = Math.random()
      if (rand < 0.15) status = 'misplaced'
      else if (rand < 0.25) status = 'damaged'
      else if (rand < 0.32) status = 'hold'
    }

    cards.push({
      id: `book-${i}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      callNumber: generateCallNumber(floor, zone),
      floor,
      shelfZone: zone,
      title: titles[i],
      status,
    })
  }

  return shuffleArray(cards)
}

export function checkPlacement(card: BookCard, targetFloor: number, targetZone: ShelfZone): boolean {
  if (card.status === 'misplaced') {
    const altFloor = targetFloor
    const altZone = targetZone
    return card.floor !== altFloor || card.shelfZone !== altZone
  }
  if (card.status === 'damaged') {
    return true
  }
  if (card.status === 'hold') {
    return card.floor === targetFloor && card.shelfZone === targetZone
  }
  return card.floor === targetFloor && card.shelfZone === targetZone
}

export function getCorrectPlacement(card: BookCard): { floor: number; shelfZone: ShelfZone } {
  if (card.status === 'misplaced') {
    const altFloor = card.floor === 1 ? 2 : card.floor === 2 ? 3 : 1
    const zoneIdx = SHELF_ZONES.indexOf(card.shelfZone)
    const altZone = SHELF_ZONES[(zoneIdx + 3) % SHELF_ZONES.length]
    return { floor: altFloor, shelfZone: altZone }
  }
  return { floor: card.floor, shelfZone: card.shelfZone }
}

export function calculateScore(
  correctCount: number,
  totalCards: number,
  misplacements: number,
  hintsUsed: number,
  elapsedTime: number,
  timeLimit: number
): number {
  const baseScore = Math.round((correctCount / totalCards) * 1000)
  const misplacementPenalty = misplacements * 50
  const hintPenalty = hintsUsed * 30
  let timeBonus = 0
  if (timeLimit > 0 && elapsedTime < timeLimit) {
    timeBonus = Math.round(((timeLimit - elapsedTime) / timeLimit) * 200)
  } else if (timeLimit === 0) {
    timeBonus = Math.max(0, 200 - Math.floor(elapsedTime / 3))
  }
  return Math.max(0, baseScore - misplacementPenalty - hintPenalty + timeBonus)
}
