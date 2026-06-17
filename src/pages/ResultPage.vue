<template>
  <div class="min-h-screen bg-gradient-to-br from-amber-50 via-stone-50 to-emerald-50">
    <div class="max-w-3xl mx-auto px-4 py-8 md:py-12">
      <header class="text-center mb-8">
        <div class="text-5xl mb-3">{{ isDaily ? '🎯' : '🏆' }}</div>
        <h1 class="font-serif text-3xl md:text-4xl font-bold text-amber-900 mb-1">
          {{ isDaily ? '每日挑战完成!' : '归架完成!' }}
        </h1>
        <p class="text-stone-500 text-sm">{{ modeLabel }} · {{ formatDuration(result.duration) }}</p>
      </header>

      <div
        v-if="isDaily && isNewBest"
        class="mb-6 bg-gradient-to-r from-indigo-500 to-purple-500 text-white rounded-2xl p-5 text-center shadow-lg"
      >
        <div class="text-2xl mb-1">🎉</div>
        <div class="font-serif text-xl font-bold">刷新当日最佳成绩!</div>
        <div class="text-sm opacity-90 mt-1">新纪录：{{ result.score }} 分</div>
      </div>

      <div
        v-if="isDaily && !isNewBest"
        class="mb-6 bg-stone-100 border border-stone-200 text-stone-600 rounded-2xl p-5 text-center"
      >
        <div class="text-2xl mb-1">💪</div>
        <div class="font-serif text-lg font-bold">本次未刷新当日最佳</div>
        <div class="text-sm mt-1">继续挑战，超越自我！</div>
      </div>

      <section class="grid grid-cols-2 md:grid-cols-4 gap-3 mb-8">
        <div class="bg-white/60 rounded-xl border border-stone-200 p-4 text-center">
          <div class="text-xs text-stone-400 mb-1">最终得分</div>
          <div class="text-2xl md:text-3xl font-bold" :class="scoreColor">
            {{ result.score }}
          </div>
        </div>
        <div class="bg-white/60 rounded-xl border border-stone-200 p-4 text-center">
          <div class="text-xs text-stone-400 mb-1">正确率</div>
          <div class="relative w-16 h-16 mx-auto mb-1">
            <div class="score-ring" :style="{ '--progress': result.accuracy / 100 }">
              <div class="score-ring-inner">
                <span class="text-sm font-bold text-stone-700">{{ result.accuracy }}%</span>
              </div>
            </div>
          </div>
        </div>
        <div class="bg-white/60 rounded-xl border border-stone-200 p-4 text-center">
          <div class="text-xs text-stone-400 mb-1">错放次数</div>
          <div class="text-2xl md:text-3xl font-bold text-red-500">
            {{ result.misplacements }}
          </div>
        </div>
        <div class="bg-white/60 rounded-xl border border-stone-200 p-4 text-center">
          <div class="text-xs text-stone-400 mb-1">提示使用</div>
          <div class="text-2xl md:text-3xl font-bold text-yellow-600">
            {{ result.hintsUsed }}
          </div>
        </div>
      </section>

      <section v-if="isDaily" class="mb-8">
        <h2 class="font-serif text-lg font-bold text-indigo-700 mb-3">🎯 挑战评价</h2>
        <div class="bg-gradient-to-r from-indigo-50 to-violet-50 rounded-2xl border border-indigo-200 p-5">
          <div class="text-center">
            <div class="text-3xl mb-2">{{ evaluation.emoji }}</div>
            <div class="font-serif text-xl font-bold text-indigo-800 mb-1">{{ evaluation.title }}</div>
            <div class="text-sm text-indigo-600">{{ evaluation.desc }}</div>
          </div>
        </div>
      </section>

      <section v-if="!isDaily" class="mb-8">
        <h2 class="font-serif text-lg font-bold text-stone-700 mb-3">历史成绩</h2>
        <div class="bg-white/40 rounded-2xl border border-stone-200 p-4">
          <HistoryList :records="records" />
        </div>
      </section>

      <div class="flex flex-col sm:flex-row items-center justify-center gap-3">
        <button
          class="px-6 py-3 bg-amber-500 text-white rounded-xl font-medium hover:bg-amber-600 transition-all hover:shadow-lg text-sm"
          @click="playAgain"
        >
          🔄 {{ isDaily ? '再次挑战' : '再来一局' }}
        </button>
        <button
          class="px-6 py-3 bg-stone-200 text-stone-700 rounded-xl font-medium hover:bg-stone-300 transition-all text-sm"
          @click="goHome"
        >
          🏠 返回主页
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import type { GameMode, GameRecord } from '@/types'
import { MODE_LABELS } from '@/types'
import { getRecentRecords } from '@/composables/useIndexedDB'
import HistoryList from '@/components/HistoryList.vue'

const route = useRoute()
const router = useRouter()
const records = ref<GameRecord[]>([])

const isDaily = computed(() => route.query.isDaily === '1')
const isNewBest = computed(() => route.query.isNewBest === '1')

const result = computed(() => ({
  mode: (route.query.mode as GameMode) || 'beginner',
  score: Number(route.query.score) || 0,
  accuracy: Number(route.query.accuracy) || 0,
  misplacements: Number(route.query.misplacements) || 0,
  hintsUsed: Number(route.query.hintsUsed) || 0,
  totalCards: Number(route.query.totalCards) || 0,
  duration: Number(route.query.duration) || 0,
}))

const modeLabel = computed(() => MODE_LABELS[result.value.mode])

const scoreColor = computed(() => {
  const s = result.value.score
  if (s >= 800) return 'text-emerald-600'
  if (s >= 500) return 'text-amber-600'
  return 'text-red-500'
})

const evaluation = computed(() => {
  const s = result.value.score
  const a = result.value.accuracy
  if (s >= 800 && a >= 90) return { emoji: '🌟', title: '完美表现', desc: '你是当之无愧的归架大师!' }
  if (s >= 600 && a >= 80) return { emoji: '👏', title: '优秀挑战', desc: '出色的图书归架能力!' }
  if (s >= 400 && a >= 60) return { emoji: '💪', title: '继续努力', desc: '还有提升空间，再试试看!' }
  return { emoji: '📚', title: '初露锋芒', desc: '多加练习，你会更棒的!' }
})

onMounted(async () => {
  if (!isDaily.value) {
    records.value = await getRecentRecords(10)
  }
})

function formatDuration(seconds: number): string {
  const mins = Math.floor(seconds / 60)
  const secs = seconds % 60
  return `${mins}分${secs}秒`
}

function playAgain() {
  router.push(`/game/${result.value.mode}`)
}

function goHome() {
  router.push('/')
}
</script>

<style scoped>
.score-ring {
  width: 64px;
  height: 64px;
  border-radius: 50%;
  background: conic-gradient(
    #10b981 calc(var(--progress) * 360deg),
    #e5e7eb calc(var(--progress) * 360deg)
  );
  display: flex;
  align-items: center;
  justify-content: center;
}

.score-ring-inner {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.9);
  display: flex;
  align-items: center;
  justify-content: center;
}
</style>
