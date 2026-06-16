<template>
  <Transition name="slide-up">
    <div
      v-if="action"
      class="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 px-5 py-3 rounded-xl shadow-lg text-sm font-medium max-w-xs text-center"
      :class="actionClass"
    >
      {{ action.message }}
    </div>
  </Transition>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { GameState } from '@/types'

const props = defineProps<{
  action: GameState['lastAction']
}>()

const actionClass = computed(() => {
  if (!props.action) return ''
  switch (props.action.type) {
    case 'correct': return 'bg-emerald-500 text-white'
    case 'wrong': return 'bg-red-500 text-white'
    case 'hint': return 'bg-yellow-500 text-white'
    case 'special': return 'bg-purple-500 text-white'
    default: return 'bg-stone-500 text-white'
  }
})
</script>

<style scoped>
.slide-up-enter-active {
  transition: all 0.3s ease-out;
}
.slide-up-leave-active {
  transition: all 0.3s ease-in;
}
.slide-up-enter-from {
  transform: translate(-50%, 20px);
  opacity: 0;
}
.slide-up-leave-to {
  transform: translate(-50%, 20px);
  opacity: 0;
}
</style>
