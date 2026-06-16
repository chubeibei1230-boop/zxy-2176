<template>
  <div class="space-y-3">
    <div v-for="floor in floors" :key="floor" class="space-y-2">
      <div class="text-xs font-bold text-stone-500 tracking-wide uppercase">
        {{ floorNames[floor] }}
      </div>
      <div class="grid grid-cols-3 md:grid-cols-6 gap-2">
        <div
          v-for="zone in zones"
          :key="`${floor}-${zone}`"
          class="shelf-slot relative rounded-lg border-2 p-2 md:p-3 text-center transition-all duration-150"
          :class="slotClass(floor, zone, isDragOver(floor, zone))"
          @click="$emit('place', floor, zone)"
          @dragover.prevent="handleDragOver(floor, zone)"
          @dragleave="handleDragLeave(floor, zone)"
          @drop="handleDrop($event, floor, zone)"
        >
          <div class="text-sm md:text-base font-bold" :class="zoneTextColor(floor, zone)">
            {{ zone }}
          </div>
          <div class="text-[10px] text-stone-400 hidden md:block mt-0.5">
            {{ zoneShortNames[zone] }}
          </div>
          <div
            v-if="getPlacedCount(floor, zone) > 0"
            class="absolute -bottom-1 -left-1 min-w-4 h-4 bg-emerald-500 rounded-full flex items-center justify-center text-[10px] text-white px-1"
          >
            {{ getPlacedCount(floor, zone) }}
          </div>
          <div
            v-if="isHinted(floor, zone)"
            class="absolute -top-1 -right-1 w-4 h-4 bg-yellow-400 rounded-full flex items-center justify-center text-[10px]"
          >
            💡
          </div>
          <div
            v-if="getSlotBooks(floor, zone).length > 0"
            class="hidden md:block mt-2 text-left"
          >
            <div class="text-[9px] text-stone-400 mb-1">已归架：</div>
            <div class="space-y-0.5">
              <div
                v-for="(b, idx) in getSlotBooks(floor, zone).slice(-3)"
                :key="b.id"
                class="text-[9px] font-mono text-emerald-700 truncate"
                :title="`${idx + 1}. ${b.callNumber} 《${b.title}》`"
              >
                {{ idx + 1 }}. {{ b.callNumber }}
              </div>
              <div
                v-if="getSlotBooks(floor, zone).length > 3"
                class="text-[9px] text-stone-400"
              >
                ...共{{ getSlotBooks(floor, zone).length }}本
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import type { ShelfZone as ShelfZoneType, BookCard } from '@/types'
import { FLOORS, SHELF_ZONES } from '@/types'
import { FLOOR_NAMES, SHELF_ZONE_NAMES } from '@/data/configs'

const props = defineProps<{
  disabled: boolean
  hintTarget: { floor: number; shelfZone: ShelfZoneType } | null
  placedBooks: Map<string, number>
  placedBooksDetails?: Map<string, BookCard[]>
}>()

const emit = defineEmits<{
  place: [floor: number, zone: ShelfZoneType]
}>()

const floors = FLOORS
const zones = SHELF_ZONES
const floorNames = FLOOR_NAMES

const dragOverSlot = ref<string | null>(null)

const zoneShortNames = computed(() => {
  const result: Record<string, string> = {}
  for (const [key, val] of Object.entries(SHELF_ZONE_NAMES)) {
    result[key] = val.split('·')[1]?.trim() || val
  }
  return result
})

function isHinted(floor: number, zone: ShelfZoneType): boolean {
  return props.hintTarget?.floor === floor && props.hintTarget?.shelfZone === zone
}

function isDragOver(floor: number, zone: ShelfZoneType): boolean {
  return dragOverSlot.value === `${floor}-${zone}`
}

function slotClass(
  floor: number,
  zone: ShelfZoneType,
  draggingOver: boolean
): string {
  if (props.disabled)
    return 'bg-stone-100 border-stone-200 cursor-not-allowed opacity-60 pointer-events-none'
  if (draggingOver)
    return 'bg-emerald-100 border-emerald-500 cursor-copy ring-2 ring-emerald-300 scale-105 shadow-lg'
  if (isHinted(floor, zone))
    return 'bg-yellow-50 border-yellow-400 cursor-pointer hover:bg-yellow-100 hover:shadow-md'
  return 'bg-stone-50 border-stone-200 cursor-pointer hover:bg-amber-50 hover:border-amber-300 hover:shadow-sm'
}

function zoneTextColor(floor: number, zone: ShelfZoneType): string {
  if (isDragOver(floor, zone)) return 'text-emerald-700'
  if (isHinted(floor, zone)) return 'text-yellow-700'
  return 'text-stone-700'
}

function getPlacedCount(floor: number, zone: ShelfZoneType): number {
  return props.placedBooks.get(`${floor}-${zone}`) || 0
}

function getSlotBooks(floor: number, zone: ShelfZoneType): BookCard[] {
  if (!props.placedBooksDetails) return []
  return props.placedBooksDetails.get(`${floor}-${zone}`) || []
}

function handleDragOver(floor: number, zone: ShelfZoneType) {
  if (props.disabled) return
  dragOverSlot.value = `${floor}-${zone}`
}

function handleDragLeave(floor: number, zone: ShelfZoneType) {
  if (dragOverSlot.value === `${floor}-${zone}`) {
    dragOverSlot.value = null
  }
}

function handleDrop(e: DragEvent, floor: number, zone: ShelfZoneType) {
  e.preventDefault()
  dragOverSlot.value = null
  if (props.disabled) return
  emit('place', floor, zone)
}
</script>
