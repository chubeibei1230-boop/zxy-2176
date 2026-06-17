import type { BookCard, BookStatus, ShelfZone, GameMode } from '@/types'
import { FLOORS, SHELF_ZONES } from '@/types'
import { BOOK_TITLES, generateCallNumber, SeededRandom, getTodaySeed } from '@/data/configs'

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

function generateDifferentPosition(
  origFloor: number,
  origZone: ShelfZone
): { floor: number; shelfZone: ShelfZone } {
  let floor: number
  let zone: ShelfZone
  do {
    floor = FLOORS[Math.floor(Math.random() * FLOORS.length)]
    zone = SHELF_ZONES[Math.floor(Math.random() * SHELF_ZONES.length)]
  } while (floor === origFloor && zone === origZone)
  return { floor, shelfZone: zone }
}

export function generateBookCards(
  mode: GameMode,
  totalCards: number,
  hasSpecialCards: boolean
): BookCard[] {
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
    let actualFloor: number | undefined
    let actualShelfZone: ShelfZone | undefined

    if (hasSpecialCards && i > 2) {
      const rand = Math.random()
      if (rand < 0.15) {
        status = 'misplaced'
        const actual = generateDifferentPosition(floor, zone)
        actualFloor = actual.floor
        actualShelfZone = actual.shelfZone
      } else if (rand < 0.25) {
        status = 'damaged'
      } else if (rand < 0.32) {
        status = 'hold'
      }
    }

    const cardFloor = actualFloor ?? floor
    const cardZone = actualShelfZone ?? zone

    cards.push({
      id: `book-${i}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      callNumber: generateCallNumber(cardFloor, cardZone),
      floor,
      shelfZone: zone,
      title: titles[i],
      status,
      actualFloor,
      actualShelfZone,
    })
  }

  return shuffleArray(cards)
}

export function compareCallNumbers(a: string, b: string): number {
  return a.localeCompare(b, undefined, { numeric: true, sensitivity: 'base' })
}

export function checkCallNumberOrder(
  slotBooks: BookCard[],
  newBook: BookCard
): { correct: boolean; position: number } {
  if (slotBooks.length === 0) {
    return { correct: true, position: 0 }
  }
  const sorted = [...slotBooks, newBook].sort((a, b) =>
    compareCallNumbers(a.callNumber, b.callNumber)
  )
  const position = sorted.findIndex((b) => b.id === newBook.id)
  const last = slotBooks[slotBooks.length - 1]
  const correct = compareCallNumbers(newBook.callNumber, last.callNumber) >= 0
  return { correct, position }
}

export function checkPlacement(
  card: BookCard,
  targetFloor: number,
  targetZone: ShelfZone,
  slotBooks: BookCard[] = []
): { correct: boolean; reason?: string } {
  let zoneCorrect = false
  let actualTarget: { floor: number; shelfZone: ShelfZone }

  if (card.status === 'misplaced') {
    actualTarget = {
      floor: card.actualFloor!,
      shelfZone: card.actualShelfZone!,
    }
    zoneCorrect = targetFloor === actualTarget.floor && targetZone === actualTarget.shelfZone
  } else if (card.status === 'damaged') {
    zoneCorrect = true
    actualTarget = { floor: targetFloor, shelfZone: targetZone }
  } else if (card.status === 'hold') {
    actualTarget = { floor: card.floor, shelfZone: card.shelfZone }
    zoneCorrect = targetFloor === card.floor && targetZone === card.shelfZone
  } else {
    actualTarget = { floor: card.floor, shelfZone: card.shelfZone }
    zoneCorrect = targetFloor === card.floor && targetZone === card.shelfZone
  }

  if (!zoneCorrect) {
    return {
      correct: false,
      reason: `应放在${actualTarget.floor}楼${actualTarget.shelfZone}区`,
    }
  }

  if (card.status !== 'damaged') {
    const orderCheck = checkCallNumberOrder(slotBooks, card)
    if (!orderCheck.correct) {
      const sorted = [...slotBooks, card].sort((a, b) =>
        compareCallNumbers(a.callNumber, b.callNumber)
      )
      const expectedPos = sorted.findIndex((b) => b.id === card.id)
      return {
        correct: false,
        reason: `索书号顺序不对，应插在第 ${expectedPos + 1} 位`,
      }
    }
  }

  return { correct: true }
}

export function getCorrectPlacement(card: BookCard): { floor: number; shelfZone: ShelfZone } {
  if (card.status === 'misplaced') {
    return {
      floor: card.actualFloor!,
      shelfZone: card.actualShelfZone!,
    }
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

export function generateDailyBookCards(
  totalCards: number,
  hasSpecialCards: boolean
): BookCard[] {
  const rng = new SeededRandom(getTodaySeed())

  const shuffledTitles = rng.shuffle([...BOOK_TITLES])
  const titles = shuffledTitles.slice(0, totalCards)

  const cards: BookCard[] = []
  const usedPositions = new Set<string>()

  for (let i = 0; i < totalCards; i++) {
    let floor: number
    let zone: ShelfZone
    let positionKey: string

    do {
      floor = FLOORS[rng.nextInt(0, FLOORS.length - 1)]
      zone = SHELF_ZONES[rng.nextInt(0, SHELF_ZONES.length - 1)]
      positionKey = `${floor}-${zone}`
    } while (usedPositions.has(positionKey) && usedPositions.size < FLOORS.length * SHELF_ZONES.length)

    usedPositions.add(positionKey)

    let status: BookStatus = 'normal'
    let actualFloor: number | undefined
    let actualShelfZone: ShelfZone | undefined

    if (hasSpecialCards && i > 2) {
      const rand = rng.next()
      if (rand < 0.15) {
        status = 'misplaced'
        let diffFloor: number
        let diffZone: ShelfZone
        do {
          diffFloor = FLOORS[rng.nextInt(0, FLOORS.length - 1)]
          diffZone = SHELF_ZONES[rng.nextInt(0, SHELF_ZONES.length - 1)]
        } while (diffFloor === floor && diffZone === zone)
        actualFloor = diffFloor
        actualShelfZone = diffZone
      } else if (rand < 0.25) {
        status = 'damaged'
      } else if (rand < 0.32) {
        status = 'hold'
      }
    }

    const cardFloor = actualFloor ?? floor
    const cardZone = actualShelfZone ?? zone

    const classLetters = ['TP', 'TN', 'O1', 'O2', 'I2', 'K2', 'F0', 'B0', 'H0', 'Q9']
    const classLetter = classLetters[cardFloor * 2 + cardZone.charCodeAt(0) - 65] || 'X0'
    const num1 = String(rng.nextInt(100, 999))
    const num2 = String(rng.nextInt(100, 999))
    const callNumber = `${classLetter}${num1}.${num2}`

    cards.push({
      id: `daily-${i}-${getTodaySeed()}`,
      callNumber,
      floor,
      shelfZone: zone,
      title: titles[i],
      status,
      actualFloor,
      actualShelfZone,
    })
  }

  return rng.shuffle(cards)
}
