<template>
  <div class="flex items-center gap-3">
    <div
      class="font-mono text-2xl md:text-3xl font-bold tracking-wider transition-colors duration-300"
      :class="timerClass"
    >
      {{ formattedTime }}
    </div>
    <div v-if="timeLimit > 0" class="text-xs text-stone-400">
      / {{ formatTime(timeLimit) }}
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{
  formattedTime: string
  isWarning: boolean
  isTimeUp: boolean
  timeLimit: number
}>()

const timerClass = computed(() => {
  if (props.isTimeUp) return 'text-red-600 animate-pulse'
  if (props.isWarning) return 'text-orange-500'
  return 'text-stone-800'
})

function formatTime(seconds: number): string {
  const mins = Math.floor(seconds / 60)
  const secs = seconds % 60
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`
}
</script>
