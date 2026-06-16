<template>
  <div class="flex items-center gap-2 md:gap-3">
    <button
      class="flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-150"
      :class="isPaused ? 'bg-emerald-500 text-white hover:bg-emerald-600' : 'bg-amber-500 text-white hover:bg-amber-600'"
      @click="$emit('togglePause')"
    >
      {{ isPaused ? '▶ 继续' : '⏸ 暂停' }}
    </button>
    <button
      class="flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium bg-stone-200 text-stone-700 hover:bg-stone-300 transition-all duration-150"
      @click="$emit('restart')"
    >
      🔄 重来
    </button>
    <button
      class="flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-150"
      :class="hintsRemaining > 0 ? 'bg-yellow-400 text-yellow-900 hover:bg-yellow-500' : 'bg-stone-100 text-stone-400 cursor-not-allowed'"
      :disabled="hintsRemaining <= 0"
      @click="$emit('useHint')"
    >
      💡 提示 ({{ hintsRemaining }})
    </button>
  </div>
</template>

<script setup lang="ts">
defineProps<{
  isPaused: boolean
  hintsRemaining: number
}>()

defineEmits<{
  togglePause: []
  restart: []
  useHint: []
}>()
</script>
