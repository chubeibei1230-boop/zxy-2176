<template>
  <button
    class="relative w-full text-left rounded-2xl border-2 p-5 md:p-6 transition-all duration-300 cursor-pointer group overflow-hidden focus:outline-none focus:ring-2 focus:ring-offset-2"
    :class="[modeClass, ringClass]"
    @click="$emit('select', mode)"
  >
    <div class="absolute top-0 right-0 w-20 h-20 opacity-10 text-6xl leading-none pointer-events-none">
      {{ modeIcon }}
    </div>
    <div class="text-2xl mb-1">{{ modeIcon }}</div>
    <h3 class="font-serif text-lg md:text-xl font-bold mb-1" :class="titleClass">
      {{ config.label }}
    </h3>
    <p class="text-xs md:text-sm leading-relaxed opacity-80 mb-3">
      {{ config.description }}
    </p>
    <div class="flex items-center gap-3 text-xs opacity-60">
      <span>📚 {{ config.totalCards }}张</span>
      <span>💡 {{ config.hintsAllowed }}次</span>
      <span v-if="config.timeLimit > 0">⏱ {{ config.timeLimit }}s</span>
      <span v-if="config.hasSpecialCards">⚡ 特殊</span>
    </div>
  </button>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { GameMode, GameConfig } from '@/types'

const props = defineProps<{
  mode: GameMode
  config: GameConfig
}>()

defineEmits<{
  select: [mode: GameMode]
}>()

const modeIcon = computed(() => {
  switch (props.mode) {
    case 'beginner': return '🌱'
    case 'speed': return '⚡'
    case 'mixed': return '🔀'
    case 'timed': return '⏱️'
    case 'daily': return '🎯'
    default: return '📚'
  }
})

const modeClass = computed(() => {
  switch (props.mode) {
    case 'beginner': return 'bg-emerald-50 border-emerald-300 hover:bg-emerald-100 hover:border-emerald-400 hover:shadow-lg hover:-translate-y-1 focus:ring-emerald-400'
    case 'speed': return 'bg-yellow-50 border-yellow-300 hover:bg-yellow-100 hover:border-yellow-400 hover:shadow-lg hover:-translate-y-1 focus:ring-yellow-400'
    case 'mixed': return 'bg-purple-50 border-purple-300 hover:bg-purple-100 hover:border-purple-400 hover:shadow-lg hover:-translate-y-1 focus:ring-purple-400'
    case 'timed': return 'bg-red-50 border-red-300 hover:bg-red-100 hover:border-red-400 hover:shadow-lg hover:-translate-y-1 focus:ring-red-400'
    case 'daily': return 'bg-indigo-50 border-indigo-300 hover:bg-indigo-100 hover:border-indigo-400 hover:shadow-lg hover:-translate-y-1 focus:ring-indigo-400'
    default: return 'bg-stone-50 border-stone-300 focus:ring-stone-400'
  }
})

const ringClass = computed(() => {
  switch (props.mode) {
    case 'beginner': return 'focus:ring-emerald-400'
    case 'speed': return 'focus:ring-yellow-400'
    case 'mixed': return 'focus:ring-purple-400'
    case 'timed': return 'focus:ring-red-400'
    case 'daily': return 'focus:ring-indigo-400'
    default: return 'focus:ring-stone-400'
  }
})

const titleClass = computed(() => {
  switch (props.mode) {
    case 'beginner': return 'text-emerald-800'
    case 'speed': return 'text-yellow-800'
    case 'mixed': return 'text-purple-800'
    case 'timed': return 'text-red-800'
    case 'daily': return 'text-indigo-800'
    default: return 'text-stone-800'
  }
})
</script>
