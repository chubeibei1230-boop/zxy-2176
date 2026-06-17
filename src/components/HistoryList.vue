<template>
  <div class="space-y-4">
    <div v-if="records.length === 0" class="text-center text-stone-400 py-6 text-sm">
      暂无游戏记录
    </div>
    <div v-else class="space-y-2">
      <div
        v-for="record in records"
        :key="record.id"
        class="flex items-center justify-between bg-white/60 rounded-lg px-4 py-3 border border-stone-100"
      >
        <div class="flex items-center gap-3">
          <span class="text-lg">{{ modeIcons[record.mode] }}</span>
          <div>
            <div class="text-sm font-medium text-stone-700">{{ modeLabels[record.mode] }}</div>
            <div class="text-xs text-stone-400">{{ formatDate(record.date) }}</div>
          </div>
        </div>
        <div class="flex items-center gap-4 text-xs text-stone-500">
          <span class="text-emerald-600 font-bold">{{ record.accuracy }}%</span>
          <span>{{ record.score }}分</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { GameRecord, GameMode } from '@/types'
import { MODE_LABELS } from '@/types'

defineProps<{
  records: GameRecord[]
}>()

const modeLabels: Record<GameMode, string> = MODE_LABELS
const modeIcons: Record<GameMode, string> = {
  beginner: '🌱',
  speed: '⚡',
  mixed: '🔀',
  timed: '⏱️',
  daily: '🎯',
}

function formatDate(dateStr: string): string {
  const d = new Date(dateStr)
  const month = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  const hour = String(d.getHours()).padStart(2, '0')
  const min = String(d.getMinutes()).padStart(2, '0')
  return `${month}-${day} ${hour}:${min}`
}
</script>
