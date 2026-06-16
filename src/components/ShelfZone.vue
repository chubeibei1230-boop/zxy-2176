<template>
  <div class="space-y-3">
    <div v-for="floor in floors" :key="floor" class="space-y-2">
      <div class="text-xs font-bold text-stone-500 tracking-wide uppercase">
        {{ floorNames[floor] }}
      </div>
      <div class="grid grid-cols-3 md:grid-cols-6 gap-2">
        <button
          v-for="zone in zones"
          :key="`${floor}-${zone}`"
          class="shelf-slot relative rounded-lg border-2 p-2 md:p-3 text-center transition-all duration-150"
          :class="slotClass(floor, zone)"
          :disabled="disabled"
          @click="$emit('place', floor, zone)"
        >
          <div class="text-sm md:text-base font-bold" :class="zoneTextColor(floor, zone)">
            {{ zone }}
          </div>
          <div class="text-[10px] text-stone-400 hidden md:block mt-0.5">
            {{ zoneShortNames[zone] }}
          </div>
          <div
            v-if="isHinted(floor, zone)"
            class="absolute -top-1 -right-1 w-4 h-4 bg-yellow-400 rounded-full flex items-center justify-center text-[10px]"
          >
            💡
          </div>
          <div
            v-if="getPlacedCount(floor, zone) > 0"
            class="absolute -bottom-1 -left-1 min-w-4 h-4 bg-emerald-500 rounded-full flex items-center justify-center text-[10px] text-white px-1"
          >
            {{ getPlacedCount(floor, zone) }}
          </div>
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { ShelfZone } from '@/types'
import { FLOORS, SHELF_ZONES } from '@/types'
import { FLOOR_NAMES, SHELF_ZONE_NAMES } from '@/data/configs'

const props = defineProps<{
  disabled: boolean
  hintTarget: { floor: number; shelfZone: ShelfZone } | null
  placedBooks: Map<string, number>
}>()

defineEmits<{
  place: [floor: number, zone: ShelfZone]
}>()

const floors = FLOORS
const zones = SHELF_ZONES
const floorNames = FLOOR_NAMES

const zoneShortNames = computed(() => {
  const result: Record<string, string> = {}
  for (const [key, val] of Object.entries(SHELF_ZONE_NAMES)) {
    result[key] = val.split('·')[1]?.trim() || val
  }
  return result
})

function isHinted(floor: number, zone: ShelfZone): boolean {
  return props.hintTarget?.floor === floor && props.hintTarget?.shelfZone === zone
}

function slotClass(floor: number, zone: ShelfZone): string {
  if (props.disabled) return 'bg-stone-100 border-stone-200 cursor-not-allowed opacity-60'
  if (isHinted(floor, zone)) return 'bg-yellow-50 border-yellow-400 cursor-pointer hover:bg-yellow-100 hover:shadow-md'
  return 'bg-stone-50 border-stone-200 cursor-pointer hover:bg-amber-50 hover:border-amber-300 hover:shadow-sm'
}

function zoneTextColor(floor: number, zone: ShelfZone): string {
  if (isHinted(floor, zone)) return 'text-yellow-700'
  return 'text-stone-700'
}

function getPlacedCount(floor: number, zone: ShelfZone): number {
  return props.placedBooks.get(`${floor}-${zone}`) || 0
}
</script>
