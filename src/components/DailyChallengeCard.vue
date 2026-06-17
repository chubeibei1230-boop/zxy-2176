<template>
  <div
    class="relative w-full rounded-2xl border-2 bg-gradient-to-br from-indigo-50 via-violet-50 to-purple-50 border-indigo-300 p-5 md:p-6 cursor-pointer transition-all duration-300 hover:shadow-lg hover:-translate-y-1 hover:border-indigo-400 overflow-hidden group"
    @click="$emit('enter')"
  >
    <div class="absolute top-0 right-0 w-24 h-24 opacity-10 text-7xl leading-none pointer-events-none">
      🎯
    </div>
    <div class="flex items-start justify-between">
      <div>
        <div class="text-2xl mb-1">🎯</div>
        <h3 class="font-serif text-lg md:text-xl font-bold text-indigo-800 mb-1">每日挑战</h3>
        <p class="text-xs md:text-sm leading-relaxed opacity-80 text-indigo-700">
          {{ config.description }}
        </p>
      </div>
      <div
        v-if="todayRecord"
        class="flex-shrink-0 ml-3 bg-indigo-100 rounded-lg px-3 py-1.5 text-center"
      >
        <div class="text-xs text-indigo-500">今日最佳</div>
        <div class="text-lg font-bold text-indigo-700">{{ todayRecord.bestScore }}</div>
      </div>
    </div>

    <div class="flex items-center gap-3 text-xs opacity-60 text-indigo-600 mt-3">
      <span>📚 {{ config.totalCards }}张</span>
      <span>💡 {{ config.hintsAllowed }}次</span>
      <span>⏱ {{ config.timeLimit }}s</span>
      <span>⚡ 特殊</span>
    </div>

    <div v-if="todayRecord" class="mt-3 flex items-center gap-2 text-xs text-indigo-500">
      <span>已挑战 {{ todayRecord.attempts }} 次</span>
      <span class="text-indigo-300">|</span>
      <span>最佳正确率 {{ todayRecord.accuracy }}%</span>
    </div>

    <div class="absolute bottom-3 right-4 text-xs text-indigo-400 group-hover:text-indigo-600 transition-colors">
      点击进入 →
    </div>
  </div>
</template>

<script setup lang="ts">
import type { GameConfig, DailyChallengeRecord } from '@/types'

defineProps<{
  config: GameConfig
  todayRecord: DailyChallengeRecord | null
}>()

defineEmits<{
  enter: []
}>()
</script>
