<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useGameState } from '@/composables/useGameState'
import { useVersus } from '@/composables/useVersus'
import GameCanvas from '@/components/GameCanvas.vue'
import ControlPanel from '@/components/ControlPanel.vue'
import ResultModal from '@/components/ResultModal.vue'

const route = useRoute()
const router = useRouter()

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
} = useGameState()

const {
  currentRoom,
  localPlayer,
  opponentPlayer,
  isMyTurn,
  matchResult,
  createLocalVersus,
  switchLocalTurn,
  submitShotResult,
  endTurn,
  leaveRoom,
  sendChat,
  chatMessages,
  startGame,
  isHost,
} = useVersus()

const isLocalMode = computed(() => route.query.mode === 'local')
const chatInput = ref('')
const showChat = ref(false)
const waitingForOpponent = ref(false)
const switchCountdown = ref(0)

let gameLoopId: number | null = null
let countdownTimer: number | null = null

function gameLoop() {
  if (isMyTurn.value) {
    updateGame()
  }
  gameLoopId = requestAnimationFrame(gameLoop)
}

function handleShoot() {
  if (!isMyTurn.value) return
  shoot()
}

function handleNextRound() {
  if (gameState.roundResult === 'goal') {
    submitShotResult(gameState.lastScore, true)
  } else {
    submitShotResult(0, false)
  }

  if (currentRoom.value?.status === 'finished') {
    return
  }

  if (isLocalMode.value) {
    startCountdown()
  } else {
    endTurn()
    nextRound()
    setPlayer(getCurrentTurnPlayerId())
    waitingForOpponent.value = true
  }
}

function startCountdown() {
  switchCountdown.value = 3
  countdownTimer = window.setInterval(() => {
    switchCountdown.value--
    if (switchCountdown.value <= 0) {
      if (countdownTimer) clearInterval(countdownTimer)
      switchLocalTurn()
      nextRound()
      setPlayer(getCurrentTurnPlayerId())
    }
  }, 1000)
}

function getCurrentTurnPlayerId(): string {
  if (!currentRoom.value) return 'player_1'
  const turnPlayer = currentRoom.value.players.find(p => p.id === currentRoom.value!.currentTurn)
  return turnPlayer?.playerId || 'player_1'
}

function handleSendChat() {
  if (!chatInput.value.trim()) return
  sendChat(chatInput.value.trim())
  chatInput.value = ''
}

function goBack() {
  leaveRoom()
  router.push({ name: 'main-menu' })
}

function handleStartGame() {
  startGame()
}

onMounted(() => {
  setMode('versus')
  setScene('scene_2')

  if (isLocalMode.value) {
    const p1Name = (route.query.p1 as string) || '玩家1'
    const p2Name = (route.query.p2 as string) || '玩家2'
    const pid1 = (route.query.pid1 as string) || 'player_1'
    const pid2 = (route.query.pid2 as string) || 'player_3'
    const rounds = parseInt((route.query.rounds as string) || '5')

    createLocalVersus(p1Name, p2Name, pid1, pid2, rounds)
    setPlayer(pid1)
  }

  gameLoop()
})

onUnmounted(() => {
  if (gameLoopId) cancelAnimationFrame(gameLoopId)
  if (countdownTimer) clearInterval(countdownTimer)
})
</script>

<template>
  <div class="relative w-full min-h-screen overflow-hidden bg-gradient-to-b from-indigo-900 via-purple-900 to-slate-900">
    <div class="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_rgba(139,92,246,0.2),_transparent_50%)]"></div>

    <button
      @click="goBack"
      class="absolute top-4 left-4 z-30 flex items-center gap-2 px-4 py-2 rounded-xl bg-black/40 backdrop-blur-md border border-white/20
             hover:bg-black/60 hover:border-white/30 transition-all duration-200 text-white"
    >
      <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
      </svg>
      <span class="text-sm font-medium">离开</span>
    </button>

    <button
      @click="showChat = !showChat"
      class="absolute top-4 right-4 z-30 flex items-center gap-2 px-4 py-2 rounded-xl bg-black/40 backdrop-blur-md border border-white/20
             hover:bg-black/60 hover:border-white/30 transition-all duration-200 text-white"
    >
      <span class="text-lg">💬</span>
      <span class="text-sm font-medium">聊天</span>
    </button>

    <div class="absolute top-0 left-0 right-0 p-4 z-10">
      <div class="text-center">
        <h1 class="text-2xl md:text-3xl font-black text-white drop-shadow-lg tracking-wide">
          ⚡ 对战模式
        </h1>
        <p v-if="currentRoom" class="text-sm text-white/70 mt-1">
          第 {{ currentRoom.currentRound }} / {{ currentRoom.totalRounds }} 回合
        </p>
      </div>
    </div>

    <div class="absolute top-20 left-0 right-0 z-20 px-4">
      <div class="max-w-4xl mx-auto flex items-center justify-between">
        <div
          class="flex items-center gap-3 px-5 py-3 rounded-2xl backdrop-blur-md border-2 transition-all"
          :class="isMyTurn && currentRoom?.status === 'playing'
            ? 'bg-cyan-500/30 border-cyan-400 shadow-lg shadow-cyan-500/30 scale-105'
            : 'bg-white/10 border-white/20'"
        >
          <div class="text-3xl">{{ localPlayer?.avatar || '🔴' }}</div>
          <div>
            <div class="font-bold text-white">{{ localPlayer?.name || '玩家' }}</div>
            <div class="text-lg font-black text-cyan-400">{{ localPlayer?.score || 0 }} 分</div>
            <div class="text-xs text-white/60">{{ localPlayer?.goals || 0 }}/{{ localPlayer?.attempts || 0 }} 球</div>
          </div>
          <div v-if="isMyTurn && currentRoom?.status === 'playing'" class="ml-2">
            <span class="px-2 py-1 bg-cyan-500 text-white text-xs font-bold rounded-full animate-pulse">
              你的回合
            </span>
          </div>
        </div>

        <div class="text-center">
          <div class="text-3xl font-black text-white/30">VS</div>
        </div>

        <div
          class="flex items-center gap-3 px-5 py-3 rounded-2xl backdrop-blur-md border-2 transition-all"
          :class="!isMyTurn && currentRoom?.status === 'playing'
            ? 'bg-pink-500/30 border-pink-400 shadow-lg shadow-pink-500/30 scale-105'
            : 'bg-white/10 border-white/20'"
        >
          <div v-if="!isMyTurn && currentRoom?.status === 'playing'" class="mr-2">
            <span class="px-2 py-1 bg-pink-500 text-white text-xs font-bold rounded-full animate-pulse">
              对方回合
            </span>
          </div>
          <div>
            <div class="font-bold text-white text-right">{{ opponentPlayer?.name || '对手' }}</div>
            <div class="text-lg font-black text-pink-400 text-right">{{ opponentPlayer?.score || 0 }} 分</div>
            <div class="text-xs text-white/60 text-right">{{ opponentPlayer?.goals || 0 }}/{{ opponentPlayer?.attempts || 0 }} 球</div>
          </div>
          <div class="text-3xl">{{ opponentPlayer?.avatar || '🔵' }}</div>
        </div>
      </div>
    </div>

    <div v-if="switchCountdown > 0" class="absolute inset-0 z-40 flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <div class="text-center">
        <div class="text-8xl font-black text-white animate-ping">{{ switchCountdown }}</div>
        <div class="text-2xl font-bold text-white/80 mt-4">
          {{ currentTurnPlayer?.name || '' }} 准备！
        </div>
      </div>
    </div>

    <div v-if="currentRoom?.status === 'waiting'" class="absolute inset-0 z-30 flex items-center justify-center">
      <div class="bg-slate-900/90 backdrop-blur-xl rounded-3xl p-8 border border-white/10 text-center max-w-md">
        <div class="text-6xl mb-4">⏳</div>
        <h2 class="text-2xl font-bold text-white mb-2">等待对手加入</h2>
        <p class="text-white/60 mb-6">房间号分享给好友，两人即可开始对战</p>

        <div class="bg-white/5 rounded-xl p-4 mb-6">
          <div class="text-xs text-white/50 mb-2">房间号</div>
          <div class="text-2xl font-mono font-bold text-cyan-400 tracking-widest">{{ currentRoom.id }}</div>
        </div>

        <div class="text-sm text-white/50 mb-6">
          房间名: {{ currentRoom.name }} · {{ currentRoom.players.length }}/{{ currentRoom.maxPlayers }}人
        </div>

        <button
          v-if="isHost && currentRoom.players.length >= 2"
          @click="handleStartGame"
          class="w-full py-4 rounded-xl bg-gradient-to-r from-green-500 to-emerald-600
                 text-white font-black text-lg shadow-lg shadow-green-500/30
                 hover:shadow-green-500/50 hover:scale-[1.02] active:scale-[0.98]
                 transition-all duration-200"
        >
          🎮 开始游戏
        </button>
        <div v-else class="text-white/40 text-sm">等待对手加入...
          <span class="inline-block animate-pulse">●●●</span>
        </div>
      </div>
    </div>

    <div v-if="matchResult" class="absolute inset-0 z-40 flex items-center justify-center bg-black/70 backdrop-blur-md">
      <div class="text-center">
        <div class="text-8xl mb-4">
          {{ matchResult === 'win' ? '🏆' : matchResult === 'lose' ? '😢' : '🤝' }}
        </div>
        <h2
          class="text-6xl font-black mb-4"
          :class="{
            'text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 via-amber-500 to-orange-500': matchResult === 'win',
            'text-transparent bg-clip-text bg-gradient-to-r from-gray-400 to-gray-600': matchResult === 'lose',
            'text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-500': matchResult === 'draw',
          }"
        >
          {{ matchResult === 'win' ? '胜利!' : matchResult === 'lose' ? '失败' : '平局' }}
        </h2>
        <div class="text-2xl text-white/80 mb-8">
          {{ localPlayer?.score || 0 }} : {{ opponentPlayer?.score || 0 }}
        </div>
        <div class="flex gap-4 justify-center">
          <button
            @click="goBack"
            class="px-8 py-4 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600
                   text-white font-black text-lg shadow-lg shadow-cyan-500/30
                   hover:shadow-cyan-500/50 hover:scale-[1.02] active:scale-[0.98]
                   transition-all duration-200"
          >
            返回大厅
          </button>
        </div>
      </div>
    </div>

    <div class="absolute inset-0 pt-44 pb-96 flex items-center justify-center px-4">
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
      :is-game-over="false"
      @next-round="handleNextRound"
    />

    <div v-if="!isMyTurn && currentRoom?.status === 'playing' && !gameState.showResult" class="absolute inset-0 z-25 flex items-center justify-center pointer-events-none">
      <div class="bg-black/50 backdrop-blur-sm rounded-2xl px-8 py-4 border border-white/10">
        <div class="text-xl font-bold text-white/80 flex items-center gap-3">
          <span class="animate-spin">⏳</span>
          等待对手射门...
        </div>
      </div>
    </div>

    <ControlPanel
      v-if="isMyTurn && currentRoom?.status === 'playing'"
      :shot-config="shotConfig"
      :game-state="gameState"
      @shoot="handleShoot"
      @next-round="handleNextRound"
      @reset-game="resetGame"
    />

    <div
      v-if="showChat"
      class="absolute bottom-0 right-4 z-30 w-80 bg-slate-900/90 backdrop-blur-xl rounded-t-2xl border-x-2 border-t-2 border-white/10 overflow-hidden"
    >
      <div class="flex items-center justify-between px-4 py-3 border-b border-white/10">
        <span class="font-bold text-white">💬 聊天室</span>
        <button @click="showChat = false" class="text-white/60 hover:text-white">✕</button>
      </div>
      <div class="h-48 overflow-y-auto p-3 space-y-2">
        <div v-for="(msg, idx) in chatMessages" :key="idx" class="text-sm">
          <span class="text-cyan-400 font-bold">{{ msg.playerName }}:</span>
          <span class="text-white/80 ml-1">{{ msg.message }}</span>
          <span class="text-white/30 text-xs ml-2">{{ msg.time }}</span>
        </div>
        <div v-if="chatMessages.length === 0" class="text-center text-white/40 text-sm py-8">
          还没有消息，说点什么吧~
        </div>
      </div>
      <div class="p-3 border-t border-white/10 flex gap-2">
        <input
          v-model="chatInput"
          @keyup.enter="handleSendChat"
          type="text"
          placeholder="输入消息..."
          class="flex-1 px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-white text-sm placeholder-white/30 focus:border-cyan-500 focus:outline-none"
        />
        <button
          @click="handleSendChat"
          class="px-4 py-2 rounded-lg bg-cyan-500 text-white text-sm font-bold hover:bg-cyan-400 transition-colors"
        >
          发送
        </button>
      </div>
    </div>
  </div>
</template>
