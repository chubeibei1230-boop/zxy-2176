<template>
  <div class="min-h-screen bg-gradient-to-br from-amber-50 via-stone-50 to-emerald-50 flex flex-col">
    <div
      v-if="game.state.value?.isPaused"
      class="fixed inset-0 z-40 bg-black/50 flex items-center justify-center"
    >
      <div class="bg-white rounded-2xl p-8 text-center shadow-2xl">
        <div class="text-4xl mb-3">⏸️</div>
        <h2 class="font-serif text-2xl font-bold text-stone-800 mb-4">游戏暂停</h2>
        <button
          class="px-6 py-2 bg-emerald-500 text-white rounded-lg font-medium hover:bg-emerald-600 transition-colors"
          @click="game.togglePause()"
        >
          继续游戏
        </button>
      </div>
    </div>

    <header class="bg-white/70 backdrop-blur-sm border-b border-stone-200 px-4 py-3 flex items-center justify-between sticky top-0 z-30">
      <div class="flex items-center gap-3">
        <button
          class="text-stone-500 hover:text-stone-700 text-sm flex items-center gap-1 transition-colors"
          @click="confirmExit"
        >
          ← 退出
        </button>
        <span class="text-sm font-medium text-stone-600">
          {{ MODE_LABELS[currentMode] }}
        </span>
      </div>
      <TimerDisplay
        :formatted-time="game.timer.formattedTime.value"
        :is-warning="game.timer.isWarning.value"
        :is-time-up="game.timer.isTimeUp.value"
        :time-limit="game.state.value?.config.timeLimit || 0"
      />
      <div class="text-sm text-stone-500">
        <span class="font-medium text-stone-700">{{ progress }}</span>
        / {{ totalCards }}
      </div>
    </header>

    <main class="flex-1 flex flex-col md:flex-row gap-4 p-4 max-w-6xl mx-auto w-full">
      <section class="md:w-2/5 space-y-3 overflow-y-auto max-h-[30vh] md:max-h-[calc(100vh-140px)]">
        <h2 class="font-serif text-lg font-bold text-stone-700 sticky top-0 bg-amber-50/80 backdrop-blur-sm py-1 z-10">
          📋 待归架图书 ({{ remainingCards }}张)
          <span class="text-xs font-normal text-stone-400 ml-2">拖拽或点击书架归架</span>
        </h2>
        <div class="space-y-2 pb-2">
          <BookCardComp
            v-for="(card, idx) in visibleCards"
            :key="card.id"
            :card="card"
            :is-selected="game.state.value?.selectedCardId === card.id"
            :is-hinted="game.state.value?.hintTarget !== null && idx === 0"
            :is-current="idx === 0"
            @select="handleSelectCard"
            @drag-start="handleDragStart"
            @drag-end="handleDragEnd"
          />
        </div>
      </section>

      <section class="md:w-3/5 space-y-3">
        <h2 class="font-serif text-lg font-bold text-stone-700">
          🗄️ 书架区 <span class="text-xs font-normal text-stone-400">拖拽图书卡或点击格子放置（需注意索书号顺序）</span>
        </h2>
        <ShelfZoneComp
          :disabled="isGameEnded || game.state.value?.isPaused || isDraggingWrongCard"
          :hint-target="game.state.value?.hintTarget || null"
          :placed-books="placedBooks"
          :placed-books-details="placedBooksDetails"
          @place="handlePlace"
        />
      </section>
    </main>

    <footer class="bg-white/70 backdrop-blur-sm border-t border-stone-200 px-4 py-3">
      <div class="max-w-6xl mx-auto flex items-center justify-between">
        <GameControlsComp
          :is-paused="game.state.value?.isPaused || false"
          :hints-remaining="game.state.value?.hintsRemaining || 0"
          @toggle-pause="game.togglePause()"
          @restart="game.restartGame()"
          @use-hint="game.useHint()"
        />
        <div class="text-sm text-stone-400">
          ✅ {{ game.state.value?.correctCount || 0 }}
          ❌ {{ game.state.value?.misplacementCount || 0 }}
        </div>
      </div>
    </footer>

    <StatusBar :action="game.state.value?.lastAction || null" />

    <Teleport to="body">
      <Transition name="modal">
        <div v-if="showExitConfirm" class="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div class="absolute inset-0 bg-black/40" @click="showExitConfirm = false" />
          <div class="relative bg-white rounded-2xl p-6 shadow-2xl max-w-sm w-full text-center">
            <div class="text-3xl mb-2">🚪</div>
            <h3 class="font-serif text-lg font-bold text-stone-800 mb-2">确定退出?</h3>
            <p class="text-sm text-stone-500 mb-4">当前游戏进度将不会保存</p>
            <div class="flex gap-3 justify-center">
              <button
                class="px-4 py-2 bg-stone-200 text-stone-700 rounded-lg text-sm hover:bg-stone-300 transition-colors"
                @click="showExitConfirm = false"
              >
                取消
              </button>
              <button
                class="px-4 py-2 bg-red-500 text-white rounded-lg text-sm hover:bg-red-600 transition-colors"
                @click="doExit"
              >
                确定退出
              </button>
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted, onUnmounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import type { GameMode, ShelfZone, BookCard } from '@/types'
import { MODE_LABELS } from '@/types'
import { GAME_CONFIGS } from '@/data/configs'
import { useGame } from '@/composables/useGame'
import { saveGameRecord } from '@/composables/useIndexedDB'
import { saveDailyChallengeResult } from '@/composables/useDailyChallenge'
import BookCardComp from '@/components/BookCard.vue'
import ShelfZoneComp from '@/components/ShelfZone.vue'
import TimerDisplay from '@/components/TimerDisplay.vue'
import GameControlsComp from '@/components/GameControls.vue'
import StatusBar from '@/components/StatusBar.vue'

const route = useRoute()
const router = useRouter()
const showExitConfirm = ref(false)
const draggingCardId = ref<string | null>(null)

const game = useGame()

const currentMode = computed<GameMode>(() => {
  return (route.params.mode as GameMode) || 'beginner'
})

const totalCards = computed(() => game.state.value?.config.totalCards || 0)
const progress = computed(() => game.state.value?.currentIndex || 0)
const isGameEnded = computed(() => game.state.value?.isGameOver || false)

const remainingCards = computed(() => {
  if (!game.state.value) return 0
  return game.state.value.cards.length - game.state.value.currentIndex
})

const visibleCards = computed(() => {
  if (!game.state.value) return []
  const idx = game.state.value.currentIndex
  return game.state.value.cards.slice(idx, idx + 6)
})

const placedBooks = computed(() => {
  const map = new Map<string, number>()
  if (!game.state.value) return map
  const details = game.state.value.placedBooksBySlot
  for (const [key, val] of details.entries()) {
    map.set(key, val.length)
  }
  return map
})

const placedBooksDetails = computed(() => {
  return game.state.value?.placedBooksBySlot || new Map<string, BookCard[]>()
})

const isDraggingWrongCard = computed(() => {
  if (!draggingCardId.value || !game.state.value) return false
  const current = game.getCurrentCard()
  return current?.id !== draggingCardId.value
})

function handleSelectCard(cardId: string) {
  game.selectCard(cardId)
}

function handleDragStart(card: BookCard) {
  draggingCardId.value = card.id
}

function handleDragEnd() {
  draggingCardId.value = null
}

function handlePlace(floor: number, zone: ShelfZone) {
  game.placeCard(floor, zone)
}

async function handleGameOver() {
  if (!game.state.value?.isGameOver) return
  const s = game.state.value
  const score = game.getScore()
  const accuracy = game.getAccuracy()

  const record = {
    mode: s.mode,
    score,
    accuracy,
    misplacements: s.misplacementCount,
    hintsUsed: s.hintsUsed,
    totalCards: s.config.totalCards,
    duration: s.elapsedTime,
    date: new Date().toISOString(),
  }

  if (s.mode === 'daily') {
    const { isNewBest } = saveDailyChallengeResult(
      {
        score,
        accuracy,
        misplacements: s.misplacementCount,
        hintsUsed: s.hintsUsed,
        totalCards: s.config.totalCards,
        duration: s.elapsedTime,
      },
      s.startDate
    )
    router.push({
      name: 'result',
      query: { ...record, id: undefined, isNewBest: isNewBest ? '1' : '0', isDaily: '1' },
    })
  } else {
    await saveGameRecord(record)
    router.push({ name: 'result', query: { ...record, id: undefined } })
  }
}

function confirmExit() {
  showExitConfirm.value = true
}

function doExit() {
  game.timer.stop()
  router.push('/')
}

watch(
  () => game.state.value?.isGameOver,
  (val) => {
    if (val) handleGameOver()
  }
)

watch(
  () => game.timer.isTimeUp.value,
  (val) => {
    if (val && game.state.value && !game.state.value.isGameOver) {
      game.endGame()
    }
  }
)

onMounted(() => {
  game.initGame(currentMode.value)
})

onUnmounted(() => {
  game.timer.stop()
})
</script>

<style scoped>
.modal-enter-active {
  transition: all 0.3s ease-out;
}
.modal-leave-active {
  transition: all 0.2s ease-in;
}
.modal-enter-from,
.modal-leave-to {
  opacity: 0;
}
</style>
