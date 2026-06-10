<script setup lang="ts">
import type { GameState } from '@/utils/constants'

defineProps<{
  gameState: GameState
  goalPosition: { x: number; y: number } | null
  isGameOver?: boolean
}>()

const emit = defineEmits<{
  nextRound: []
}>()
</script>

<template>
  <Transition
    enter-active-class="transition-all duration-500 ease-out"
    enter-from-class="opacity-0 scale-75"
    enter-to-class="opacity-100 scale-100"
    leave-active-class="transition-all duration-300 ease-in"
    leave-from-class="opacity-100 scale-100"
    leave-to-class="opacity-0 scale-75"
  >
    <div
      v-if="gameState.showResult"
      class="absolute inset-0 z-30 flex items-center justify-center pointer-events-none"
    >
      <div
        class="pointer-events-auto text-center"
        :class="gameState.roundResult === 'goal' ? 'animate-bounce-slow' : ''"
      >
        <div
          class="text-8xl md:text-9xl font-black mb-4 drop-shadow-2xl"
          :class="{
            'text-transparent bg-clip-text bg-gradient-to-r from-yellow-300 via-green-400 to-emerald-500': gameState.roundResult === 'goal',
            'text-transparent bg-clip-text bg-gradient-to-r from-red-400 to-rose-600': gameState.roundResult === 'miss',
            'text-transparent bg-clip-text bg-gradient-to-r from-orange-400 to-amber-600': gameState.roundResult === 'saved',
          }"
        >
          {{
            gameState.roundResult === 'goal' ? 'GOAL!' :
            gameState.roundResult === 'saved' ? 'SAVED!' : 'MISS'
          }}
        </div>
        <div v-if="gameState.roundResult === 'goal'" class="text-2xl font-bold text-white/90 mb-6">
          <span class="text-yellow-400">+{{ gameState.lastScore }}</span> 分！
          精彩的任意球！
        </div>
        <div v-else-if="gameState.roundResult === 'saved'" class="text-xl font-bold text-white/70 mb-6">
          守门员表现神勇！差一点就进了
        </div>
        <div v-else class="text-xl font-bold text-white/70 mb-6">
          差一点！再试一次吧
        </div>
        <button
          @click="emit('nextRound')"
          class="px-10 py-4 bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-400 hover:to-emerald-500
                 text-white font-black text-xl rounded-2xl shadow-2xl shadow-green-500/40 transition-all duration-200
                 hover:scale-105 active:scale-95 border-2 border-white/30"
        >
          {{
            isGameOver ? '查看排行榜 →' :
            gameState.roundResult === 'goal' ? '继续挑战 →' : '再试一次 →'
          }}
        </button>
      </div>
    </div>
  </Transition>
</template>

<style scoped>
@keyframes bounce-slow {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-15px); }
}
.animate-bounce-slow {
  animation: bounce-slow 1s ease-in-out infinite;
}
</style>
