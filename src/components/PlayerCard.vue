<script setup lang="ts">
import type { Player } from '@/utils/constants'
import AttributeRadar from './AttributeRadar.vue'

defineProps<{
  player: Player
  selected?: boolean
  selectable?: boolean
}>()

const emit = defineEmits<{
  select: [player: Player]
}>()
</script>

<template>
  <div
    class="relative group cursor-pointer"
    @click="selectable && emit('select', player)"
  >
    <div
      class="absolute -inset-0.5 bg-gradient-to-r from-cyan-500 via-blue-500 to-purple-500 rounded-2xl opacity-0
             group-hover:opacity-70 transition-opacity duration-300 blur-sm"
      :class="{ 'opacity-100': selected }"
    ></div>

    <div
      class="relative bg-slate-900/80 backdrop-blur-xl rounded-2xl p-5 border transition-all duration-300
             h-full flex flex-col"
      :class="
        selected
          ? 'border-cyan-400/60 shadow-2xl shadow-cyan-500/20 scale-[1.02]'
          : 'border-white/10 hover:border-white/30 hover:bg-slate-900/90'
      "
    >
      <div class="flex items-start gap-4 mb-4">
        <div class="relative">
          <div
            class="w-16 h-16 rounded-2xl bg-gradient-to-br from-slate-700 to-slate-800 flex items-center justify-center
                   text-3xl border border-white/10 shadow-lg"
          >
            {{ player.avatar }}
          </div>
          <div
            v-if="selected"
            class="absolute -top-1 -right-1 w-6 h-6 bg-cyan-500 rounded-full flex items-center justify-center
                   border-2 border-slate-900 text-white text-xs font-bold shadow-lg shadow-cyan-500/50"
          >
            ✓
          </div>
        </div>

        <div class="flex-1 min-w-0">
          <h3 class="text-lg font-bold text-white mb-1 truncate">{{ player.name }}</h3>
          <div class="flex items-center gap-2">
            <span class="text-2xl">{{ player.avatar }}</span>
            <span class="text-sm text-white/60">{{ player.country }}</span>
          </div>
        </div>
      </div>

      <p class="text-xs text-white/50 leading-relaxed mb-4 line-clamp-2">
        {{ player.description }}
      </p>

      <div class="mt-auto flex justify-center">
        <AttributeRadar :attributes="player.attributes" :size="160" />
      </div>
    </div>
  </div>
</template>
