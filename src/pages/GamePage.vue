<script setup lang="ts">
import { onMounted, onUnmounted } from 'vue'
import { useGameState } from '@/composables/useGameState'
import GameCanvas from '@/components/GameCanvas.vue'
import ControlPanel from '@/components/ControlPanel.vue'
import ScoreBoard from '@/components/ScoreBoard.vue'
import ResultModal from '@/components/ResultModal.vue'

const {
  gameState,
  shotConfig,
  ball,
  wallPlayers,
  goalPosition,
  animationTime,
  shoot,
  updateGame,
  nextRound,
  resetGame,
} = useGameState()

let gameLoopId: number | null = null

function gameLoop() {
  updateGame()
  gameLoopId = requestAnimationFrame(gameLoop)
}

onMounted(() => {
  gameLoop()
})

onUnmounted(() => {
  if (gameLoopId) {
    cancelAnimationFrame(gameLoopId)
  }
})
</script>

<template>
  <div class="relative w-full h-screen min-h-[700px] overflow-hidden bg-gradient-to-b from-sky-600 via-sky-500 to-emerald-700">
    <div class="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_rgba(255,255,255,0.1),_transparent_50%)]"></div>

    <div class="absolute top-0 left-0 right-0 p-4 z-10">
      <div class="text-center">
        <h1 class="text-3xl md:text-4xl font-black text-white drop-shadow-lg tracking-wide">
          ⚽ 足球任意球大师
        </h1>
        <p class="text-sm text-white/70 mt-1">调整角度、旋转和脚法，踢出完美任意球！</p>
      </div>
    </div>

    <ScoreBoard :game-state="gameState" />

    <div class="absolute inset-0 pt-32 pb-80 flex items-center justify-center px-4">
      <GameCanvas
        :ball="ball"
        :wall-players="wallPlayers"
        :game-state="gameState"
        :shot-config="shotConfig"
        :goal-position="goalPosition"
        :animation-time="animationTime"
      />
    </div>

    <ResultModal :game-state="gameState" :goal-position="goalPosition" @next-round="nextRound" />

    <ControlPanel
      :shot-config="shotConfig"
      :game-state="gameState"
      @shoot="shoot"
      @next-round="nextRound"
      @reset-game="resetGame"
    />
  </div>
</template>
