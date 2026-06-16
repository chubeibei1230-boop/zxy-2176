<template>
  <div
    class="relative rounded-xl border-2 p-4 transition-all duration-200 cursor-pointer select-none"
    :class="cardClasses"
    draggable="true"
    @dragstart="handleDragStart"
    @dragend="handleDragEnd"
    @click="$emit('select', card.id)"
  >
    <div v-if="isCurrent" class="absolute -top-2 -left-2">
      <span class="bg-emerald-500 text-white text-xs font-bold px-2 py-0.5 rounded-full shadow-md">
        👉 当前
      </span>
    </div>
    <div class="flex items-start justify-between gap-2 mb-2">
      <span class="text-xs font-mono font-bold tracking-wider text-amber-900 bg-amber-100 px-2 py-0.5 rounded">
        {{ card.callNumber }}
      </span>
      <span class="text-lg" :title="statusLabel">{{ statusIcon }}</span>
    </div>
    <h3 class="font-serif text-sm font-semibold text-stone-800 truncate mb-2">
      《{{ card.title }}》
    </h3>
    <div class="flex items-center gap-2 text-xs text-stone-500 flex-wrap">
      <span class="bg-emerald-50 text-emerald-700 px-1.5 py-0.5 rounded">
        {{ displayFloor }}楼
      </span>
      <span class="bg-blue-50 text-blue-700 px-1.5 py-0.5 rounded">
        {{ displayZone }}区
      </span>
      <span v-if="card.status !== 'normal'" class="px-1.5 py-0.5 rounded" :class="statusBadgeClass">
        {{ statusLabel }}
      </span>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { BookCard } from '@/types'
import { STATUS_LABELS, STATUS_ICONS } from '@/types'

const props = defineProps<{
  card: BookCard
  isSelected: boolean
  isHinted: boolean
  isCurrent: boolean
}>()

const emit = defineEmits<{
  select: [id: string]
  dragStart: [card: BookCard]
  dragEnd: []
}>()

const statusLabel = computed(() => STATUS_LABELS[props.card.status])
const statusIcon = computed(() => STATUS_ICONS[props.card.status])

const displayFloor = computed(() => props.card.floor)
const displayZone = computed(() => props.card.shelfZone)

const statusBadgeClass = computed(() => {
  switch (props.card.status) {
    case 'misplaced':
      return 'bg-red-50 text-red-700'
    case 'damaged':
      return 'bg-orange-50 text-orange-700'
    case 'hold':
      return 'bg-purple-50 text-purple-700'
    default:
      return ''
  }
})

const cardClasses = computed(() => {
  if (props.isSelected)
    return 'bg-amber-100 border-amber-500 shadow-lg ring-2 ring-amber-300 scale-105 z-10 opacity-70'
  if (props.isHinted)
    return 'bg-yellow-50 border-yellow-400 shadow-md ring-2 ring-yellow-300 scale-105 z-10'
  if (props.isCurrent) return 'bg-white border-amber-400 shadow-md hover:shadow-lg'
  return 'bg-amber-50/60 border-amber-200 hover:bg-amber-50 opacity-80'
})

function handleDragStart(e: DragEvent) {
  if (!props.isCurrent) {
    e.preventDefault()
    return
  }
  if (e.dataTransfer) {
    e.dataTransfer.effectAllowed = 'move'
    e.dataTransfer.setData('application/json', JSON.stringify(props.card))
  }
  emit('dragStart', props.card)
}

function handleDragEnd() {
  emit('dragEnd')
}
</script>
