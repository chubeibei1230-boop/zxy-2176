<template>
  <div class="min-h-screen bg-gradient-to-br from-amber-50 via-stone-50 to-emerald-50">
    <div class="max-w-4xl mx-auto px-4 py-8 md:py-12">
      <header class="text-center mb-10">
        <h1 class="font-serif text-4xl md:text-5xl font-bold text-amber-900 mb-2">
          📚 图书归架大师
        </h1>
        <p class="text-stone-500 text-sm md:text-base">
          将混乱的图书卡按楼层、书架区和索书号归回正确位置
        </p>
      </header>

      <section class="mb-10">
        <DailyChallengeCard
          :config="GAME_CONFIGS.daily"
          :today-record="todayDailyRecord"
          @enter="startDailyChallenge"
        />
      </section>

      <section v-if="dailyRecords.length > 0" class="mb-10">
        <div class="flex items-center justify-between mb-4">
          <h2 class="font-serif text-xl font-bold text-stone-700">🎯 挑战记录</h2>
          <button
            class="text-xs text-red-500 hover:text-red-700 transition-colors"
            @click="handleClearDailyRecords"
          >
            清除挑战记录
          </button>
        </div>
        <div class="bg-white/40 rounded-2xl border border-indigo-200 p-4">
          <div class="space-y-2">
            <div
              v-for="record in dailyRecords"
              :key="record.date"
              class="flex items-center justify-between bg-white/60 rounded-lg px-4 py-3 border border-indigo-100"
            >
              <div class="flex items-center gap-3">
                <span class="text-lg">🎯</span>
                <div>
                  <div class="text-sm font-medium text-indigo-700">{{ record.date }}</div>
                  <div class="text-xs text-stone-400">挑战 {{ record.attempts }} 次</div>
                </div>
              </div>
              <div class="flex items-center gap-4 text-xs text-stone-500">
                <span class="text-indigo-600 font-bold">{{ record.accuracy }}%</span>
                <span>🏆 {{ record.bestScore }}分</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section class="mb-10">
        <div class="flex items-center justify-between mb-4">
          <h2 class="font-serif text-xl font-bold text-stone-700">选择关卡</h2>
          <button
            class="text-sm text-amber-700 hover:text-amber-900 flex items-center gap-1 transition-colors"
            @click="showRules = true"
          >
            📖 游戏规则
          </button>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <ModeCard
            v-for="(config, mode) in normalConfigs"
            :key="mode"
            :mode="mode as GameMode"
            :config="config"
            @select="startGame"
          />
        </div>
      </section>

      <section class="mb-8">
        <div class="flex items-center justify-between mb-4">
          <h2 class="font-serif text-xl font-bold text-stone-700">最近成绩</h2>
          <button
            v-if="records.length > 0"
            class="text-xs text-red-500 hover:text-red-700 transition-colors"
            @click="clearRecords"
          >
            清除记录
          </button>
        </div>
        <div class="bg-white/40 rounded-2xl border border-stone-200 p-4">
          <HistoryList :records="records" />
        </div>
      </section>

      <footer class="text-center text-xs text-stone-400 mt-12">
        图书归架大师 · 数据保存在本地浏览器
      </footer>
    </div>

    <RulesModal :visible="showRules" @close="showRules = false" />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import type { GameMode, GameRecord, DailyChallengeRecord } from '@/types'
import { GAME_CONFIGS } from '@/data/configs'
import { getRecentRecords, clearAllRecords } from '@/composables/useIndexedDB'
import { getTodayDailyRecord, getRecentDailyRecords, clearDailyRecords } from '@/composables/useDailyChallenge'
import ModeCard from '@/components/ModeCard.vue'
import DailyChallengeCard from '@/components/DailyChallengeCard.vue'
import HistoryList from '@/components/HistoryList.vue'
import RulesModal from '@/components/RulesModal.vue'

const router = useRouter()
const records = ref<GameRecord[]>([])
const todayDailyRecord = ref<DailyChallengeRecord | null>(null)
const dailyRecords = ref<DailyChallengeRecord[]>([])
const showRules = ref(false)

const normalConfigs = computed(() => {
  const { daily, ...rest } = GAME_CONFIGS
  return rest
})

onMounted(async () => {
  await loadRecords()
  loadDailyData()
})

async function loadRecords() {
  records.value = await getRecentRecords(10)
}

function loadDailyData() {
  todayDailyRecord.value = getTodayDailyRecord()
  dailyRecords.value = getRecentDailyRecords(7)
}

function startGame(mode: GameMode) {
  router.push(`/game/${mode}`)
}

function startDailyChallenge() {
  router.push('/game/daily')
}

async function clearRecords() {
  await clearAllRecords()
  records.value = []
}

function handleClearDailyRecords() {
  clearDailyRecords()
  todayDailyRecord.value = null
  dailyRecords.value = []
}
</script>
