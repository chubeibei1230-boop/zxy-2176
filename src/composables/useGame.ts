import { ref } from 'vue'
import type { BookCard, ShelfZone, GameState, GameMode } from '@/types'
import { GAME_CONFIGS, getTodayDateString } from '@/data/configs'
import { generateBookCards, generateDailyBookCards, checkPlacement, getCorrectPlacement, calculateScore } from '@/data/books'
import { useTimer } from './useTimer'

export function useGame() {
  const state = ref<GameState | null>(null)

  const timer = useTimer()

  function initGame(mode: GameMode) {
    const config = GAME_CONFIGS[mode]
    const cards = mode === 'daily'
      ? generateDailyBookCards(config.totalCards, config.hasSpecialCards)
      : generateBookCards(mode, config.totalCards, config.hasSpecialCards)

    timer.reset()
    timer.setTimeLimit(config.timeLimit)

    state.value = {
      mode,
      config,
      cards,
      currentIndex: 0,
      correctCount: 0,
      misplacementCount: 0,
      hintsUsed: 0,
      hintsRemaining: config.hintsAllowed,
      isPaused: false,
      isGameOver: false,
      elapsedTime: 0,
      selectedCardId: null,
      hintTarget: null,
      lastAction: null,
      placedBooksBySlot: new Map(),
      startDate: getTodayDateString(),
    }

    timer.start()
  }

  function getCurrentCard(): BookCard | null {
    if (!state.value || state.value.currentIndex >= state.value.cards.length) return null
    return state.value.cards[state.value.currentIndex]
  }

  function getSlotBooks(floor: number, zone: ShelfZone): BookCard[] {
    if (!state.value) return []
    const key = `${floor}-${zone}`
    return state.value.placedBooksBySlot.get(key) || []
  }

  function addBookToSlot(floor: number, zone: ShelfZone, card: BookCard) {
    if (!state.value) return
    const key = `${floor}-${zone}`
    const existing = state.value.placedBooksBySlot.get(key) || []
    existing.push(card)
    state.value.placedBooksBySlot.set(key, existing)
  }

  function placeCard(targetFloor: number, targetZone: ShelfZone): boolean {
    if (!state.value) return false
    const card = getCurrentCard()
    if (!card) return false

    const slotBooks = getSlotBooks(targetFloor, targetZone)
    const result = checkPlacement(card, targetFloor, targetZone, slotBooks)

    if (result.correct) {
      state.value.correctCount++
      addBookToSlot(targetFloor, targetZone, card)
      state.value.lastAction = {
        type: card.status !== 'normal' ? 'special' : 'correct',
        message:
          card.status === 'misplaced'
            ? '正确处理了错架图书!'
            : card.status === 'damaged'
              ? '破损图书已标记!'
              : card.status === 'hold'
                ? '临时保留图书归架正确!'
                : '归架正确!',
      }
    } else {
      state.value.misplacementCount++
      state.value.lastAction = {
        type: 'wrong',
        message: `放错了! 《${card.title}》${result.reason || ''}`,
      }
    }

    state.value.currentIndex++
    state.value.selectedCardId = null
    state.value.hintTarget = null

    if (state.value.currentIndex >= state.value.cards.length) {
      endGame()
    }

    return result.correct
  }

  function useHint(): { floor: number; shelfZone: ShelfZone } | null {
    if (!state.value || state.value.hintsRemaining <= 0) return null
    const card = getCurrentCard()
    if (!card) return null

    state.value.hintsUsed++
    state.value.hintsRemaining--

    const target = getCorrectPlacement(card)
    state.value.hintTarget = target
    state.value.lastAction = {
      type: 'hint',
      message: `提示：《${card.title}》→ ${target.floor}楼${target.shelfZone}区`,
    }

    return target
  }

  function togglePause() {
    if (!state.value) return
    state.value.isPaused = !state.value.isPaused
    if (state.value.isPaused) {
      timer.pause()
    } else {
      timer.resume()
    }
  }

  function restartGame() {
    if (!state.value) return
    const mode = state.value.mode
    timer.reset()
    initGame(mode)
  }

  function endGame() {
    if (!state.value) return
    state.value.isGameOver = true
    state.value.elapsedTime = timer.elapsedSeconds.value
    timer.stop()
  }

  function selectCard(cardId: string) {
    if (!state.value) return
    state.value.selectedCardId = state.value.selectedCardId === cardId ? null : cardId
  }

  function getScore(): number {
    if (!state.value) return 0
    return calculateScore(
      state.value.correctCount,
      state.value.config.totalCards,
      state.value.misplacementCount,
      state.value.hintsUsed,
      state.value.elapsedTime,
      state.value.config.timeLimit
    )
  }

  function getAccuracy(): number {
    if (!state.value) return 0
    const total = state.value.correctCount + state.value.misplacementCount
    if (total === 0) return 0
    return Math.round((state.value.correctCount / total) * 100)
  }

  return {
    state,
    timer,
    initGame,
    getCurrentCard,
    placeCard,
    useHint,
    togglePause,
    restartGame,
    endGame,
    selectCard,
    getScore,
    getAccuracy,
    getSlotBooks,
  }
}
