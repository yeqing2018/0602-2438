<script setup lang="ts">
import { onMounted, onUnmounted, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useGameState } from '@/composables/useGameState'
import { useLeaderboard } from '@/composables/useLeaderboard'
import GameCanvas from '@/components/GameCanvas.vue'
import ControlPanel from '@/components/ControlPanel.vue'
import ScoreBoard from '@/components/ScoreBoard.vue'
import ResultModal from '@/components/ResultModal.vue'
import type { GameMode } from '@/utils/constants'

const route = useRoute()
const router = useRouter()
const { addEntry } = useLeaderboard()

const {
  gameState,
  shotConfig,
  ball,
  wallPlayers,
  goalkeeper,
  goalPosition,
  animationTime,
  currentScene,
  currentPlayer,
  shoot,
  updateGame,
  nextRound,
  resetGame,
  setMode,
  setPlayer,
  setScene,
  sceneList,
  currentSceneIndex,
} = useGameState()

const routeMode = computed(() => (route.query.mode as GameMode) || 'quick')
const routePlayerId = computed(() => (route.query.playerId as string) || '')
const routeSceneId = computed(() => (route.query.sceneId as string) || '')

const isGameOver = computed(() => {
  if (gameState.mode === 'quick' || gameState.mode === 'free') return false
  return currentSceneIndex.value >= sceneList.value.length - 1 && gameState.showResult
})

let gameLoopId: number | null = null

function gameLoop() {
  updateGame()
  gameLoopId = requestAnimationFrame(gameLoop)
}

function handleNextRound() {
  if (isGameOver.value) {
    if (gameState.goals > 0 && currentPlayer.value) {
      addEntry(
        currentPlayer.value.name,
        gameState.mode,
        gameState.totalScore,
        gameState.goals,
        gameState.attempts,
        currentPlayer.value.id,
      )
    }
    router.push({ name: 'leaderboard' })
  } else {
    nextRound()
  }
}

function goBack() {
  router.push({ name: 'main-menu' })
}

onMounted(() => {
  if (routeMode.value) setMode(routeMode.value)
  if (routePlayerId.value) setPlayer(routePlayerId.value)
  if (routeSceneId.value) setScene(routeSceneId.value)
  gameLoop()
})

onUnmounted(() => {
  if (gameLoopId) {
    cancelAnimationFrame(gameLoopId)
  }
})
</script>

<template>
  <div class="relative w-full min-h-screen overflow-hidden bg-gradient-to-b from-sky-600 via-sky-500 to-emerald-700">
    <div class="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_rgba(255,255,255,0.1),_transparent_50%)]"></div>

    <button
      @click="goBack"
      class="absolute top-4 left-4 z-30 flex items-center gap-2 px-4 py-2 rounded-xl bg-black/40 backdrop-blur-md border border-white/20
             hover:bg-black/60 hover:border-white/30 transition-all duration-200 text-white"
    >
      <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
      </svg>
      <span class="text-sm font-medium">返回菜单</span>
    </button>

    <div class="absolute top-0 left-0 right-0 p-4 z-10">
      <div class="text-center">
        <h1 class="text-3xl md:text-4xl font-black text-white drop-shadow-lg tracking-wide">
          ⚽ {{ currentPlayer?.name || '足球任意球大师' }}
        </h1>
        <p class="text-sm text-white/70 mt-1">
          {{ currentScene?.name || '' }} · {{ currentScene?.distance }}米 · {{ currentScene?.matchMoment || '' }}
        </p>
      </div>
    </div>

    <ScoreBoard
      :game-state="gameState"
      :current-player-name="currentPlayer?.name"
      :current-scene-name="currentScene?.name"
    />

    <div class="absolute inset-0 pt-36 pb-96 flex items-center justify-center px-4">
      <GameCanvas
        :ball="ball"
        :wall-players="wallPlayers"
        :game-state="gameState"
        :shot-config="shotConfig"
        :goal-position="goalPosition"
        :animation-time="animationTime"
        :goalkeeper="goalkeeper"
        :current-scene="currentScene"
      />
    </div>

    <ResultModal
      :game-state="gameState"
      :goal-position="goalPosition"
      :is-game-over="isGameOver"
      @next-round="handleNextRound"
    />

    <ControlPanel
      :shot-config="shotConfig"
      :game-state="gameState"
      @shoot="shoot"
      @next-round="handleNextRound"
      @reset-game="resetGame"
    />
  </div>
</template>
