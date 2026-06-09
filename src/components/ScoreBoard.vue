<script setup lang="ts">
import type { GameState } from '@/utils/constants'

defineProps<{
  gameState: GameState
}>()
</script>

<template>
  <div class="absolute top-4 left-1/2 -translate-x-1/2 z-20">
    <div class="bg-black/60 backdrop-blur-md rounded-2xl px-8 py-4 border border-white/20 shadow-2xl">
      <div class="flex items-center gap-8">
        <div class="text-center">
          <div class="text-xs text-white/60 uppercase tracking-widest mb-1">轮数</div>
          <div class="text-3xl font-black text-yellow-400">{{ gameState.currentRound }}</div>
        </div>
        <div class="w-px h-12 bg-white/20"></div>
        <div class="text-center">
          <div class="text-xs text-white/60 uppercase tracking-widest mb-1">总分</div>
          <div class="text-3xl font-black text-green-400">{{ gameState.totalScore }}</div>
        </div>
        <div class="w-px h-12 bg-white/20"></div>
        <div class="text-center">
          <div class="text-xs text-white/60 uppercase tracking-widest mb-1">状态</div>
          <div
            class="text-xl font-bold"
            :class="{
              'text-white/50': gameState.roundResult === 'pending',
              'text-green-400': gameState.roundResult === 'goal',
              'text-red-400': gameState.roundResult === 'miss',
            }"
          >
            {{ gameState.roundResult === 'pending' ? '准备' : gameState.roundResult === 'goal' ? '进球!' : '未进' }}
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
