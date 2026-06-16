<template>
  <Teleport to="body">
    <Transition name="modal">
      <div v-if="visible" class="fixed inset-0 z-50 flex items-center justify-center p-4">
        <div class="absolute inset-0 bg-black/40" @click="$emit('close')" />
        <div class="relative bg-amber-50 rounded-2xl shadow-2xl max-w-md w-full max-h-[80vh] overflow-y-auto p-6 border-2 border-amber-200">
          <button
            class="absolute top-3 right-3 w-8 h-8 flex items-center justify-center rounded-full bg-stone-200 hover:bg-stone-300 text-stone-600 text-sm"
            @click="$emit('close')"
          >
            ✕
          </button>
          <h2 class="font-serif text-xl font-bold text-amber-900 mb-4">
            📖 游戏规则
          </h2>
          <div class="space-y-4 text-sm text-stone-700 leading-relaxed">
            <section>
              <h3 class="font-bold text-amber-800 mb-1">🎯 目标</h3>
              <p>将混乱的图书卡按照楼层、书架区和索书号，归放到正确的书架位置。</p>
            </section>
            <section>
              <h3 class="font-bold text-amber-800 mb-1">🖱️ 操作方式</h3>
              <p>将图书卡<strong>拖拽</strong>到目标书架格子，或点击书架格子放置当前图书。</p>
            </section>
            <section>
              <h3 class="font-bold text-amber-800 mb-1">📋 归架判断</h3>
              <p>每张图书卡标注了正确的楼层和书架区。此外，同一格子内的图书必须按<strong>索书号从小到大</strong>依次放入（破损图书除外）。</p>
            </section>
            <section>
              <h3 class="font-bold text-amber-800 mb-1">⚡ 特殊卡片</h3>
              <ul class="list-disc list-inside space-y-1 ml-2">
                <li><strong>⚠️ 错架</strong>：此书不在标注位置，需要放到实际位置</li>
                <li><strong>🔧 破损</strong>：破损图书放入任何位置均算正确</li>
                <li><strong>📌 临时保留</strong>：需放回标注的正确位置</li>
              </ul>
            </section>
            <section>
              <h3 class="font-bold text-amber-800 mb-1">💡 提示</h3>
              <p>每种模式有有限次提示机会，使用后会显示当前图书卡的正确位置。</p>
            </section>
            <section>
              <h3 class="font-bold text-amber-800 mb-1">📊 得分</h3>
              <p>基础分1000分，错放扣50分/次，使用提示扣30分/次，时间越快加分越多。</p>
            </section>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
defineProps<{
  visible: boolean
}>()

defineEmits<{
  close: []
}>()
</script>

<style scoped>
.modal-enter-active {
  transition: all 0.3s ease-out;
}
.modal-leave-active {
  transition: all 0.2s ease-in;
}
.modal-enter-from,
.modal-leave-to {
  opacity: 0;
}
.modal-enter-from .relative,
.modal-leave-to .relative {
  transform: scale(0.9);
}
</style>
