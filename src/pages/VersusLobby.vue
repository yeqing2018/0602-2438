<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useVersus } from '@/composables/useVersus'
import { PLAYERS } from '@/data/players'
import PlayerCard from '@/components/PlayerCard.vue'

const router = useRouter()
const { getAvailableRooms, createRoom, joinRoom, networkStatus } = useVersus()

const tab = ref<'online' | 'local'>('local')
const playerName = ref('')
const selectedPlayerId = ref('player_1')
const roomName = ref('我的对战房间')
const totalRounds = ref(5)
const joinRoomId = ref('')
const rooms = ref<any[]>([])
const errorMsg = ref('')

const localPlayers = ref([
  { name: '玩家1', playerId: 'player_1' },
  { name: '玩家2', playerId: 'player_2' },
])

const selectedLocalPlayer1 = ref('player_1')
const selectedLocalPlayer2 = ref('player_3')

function refreshRooms() {
  rooms.value = getAvailableRooms()
}

function handleCreateRoom() {
  if (!playerName.value.trim()) {
    errorMsg.value = '请输入你的昵称'
    return
  }
  errorMsg.value = ''
  createRoom(roomName.value, playerName.value, selectedPlayerId.value, totalRounds.value)
  router.push({ name: 'versus-game' })
}

function handleJoinRoom() {
  if (!playerName.value.trim()) {
    errorMsg.value = '请输入你的昵称'
    return
  }
  if (!joinRoomId.value.trim()) {
    errorMsg.value = '请输入房间号'
    return
  }
  errorMsg.value = ''
  const success = joinRoom(joinRoomId.value, playerName.value, selectedPlayerId.value)
  if (success) {
    router.push({ name: 'versus-game' })
  } else {
    errorMsg.value = '加入房间失败，请检查房间号'
  }
}

function handleStartLocal() {
  router.push({
    name: 'versus-game',
    query: {
      mode: 'local',
      p1: localPlayers.value[0].name,
      p2: localPlayers.value[1].name,
      pid1: selectedLocalPlayer1.value,
      pid2: selectedLocalPlayer2.value,
      rounds: totalRounds.value,
    },
  })
}

function goBack() {
  router.push({ name: 'main-menu' })
}

onMounted(() => {
  refreshRooms()
})
</script>

<template>
  <div class="min-h-screen w-full bg-slate-950 text-white overflow-hidden relative">
    <div class="absolute inset-0 overflow-hidden">
      <div
        class="absolute top-1/4 -left-40 w-96 h-96 bg-red-500/15 rounded-full blur-3xl"
      ></div>
      <div
        class="absolute bottom-1/4 -right-40 w-96 h-96 bg-cyan-500/15 rounded-full blur-3xl"
      ></div>
    </div>

    <div
      class="absolute inset-0 opacity-[0.03]"
      style="
        background-image: radial-gradient(circle, #ffffff 1px, transparent 1px);
        background-size: 30px 30px;
      "
    ></div>

    <div class="relative z-10 min-h-screen flex flex-col px-6 py-6 md:px-10 md:py-8">
      <header class="flex items-center justify-between mb-8">
        <button
          @click="goBack"
          class="flex items-center gap-2 px-4 py-2 rounded-xl bg-white/5 border border-white/10
                 hover:bg-white/10 hover:border-white/20 transition-all duration-200"
        >
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
          </svg>
          <span class="text-sm font-medium">返回</span>
        </button>

        <div class="text-center">
          <div class="text-xs text-white/40 uppercase tracking-widest mb-1">在线对战</div>
          <h1 class="text-2xl md:text-3xl font-black bg-gradient-to-r from-red-400 via-pink-500 to-purple-500 bg-clip-text text-transparent">
            VERSUS MODE
          </h1>
        </div>

        <div class="w-[88px]"></div>
      </header>

      <main class="flex-1 max-w-4xl mx-auto w-full">
        <div class="flex gap-2 mb-6">
          <button
            @click="tab = 'local'"
            class="flex-1 py-3 rounded-xl font-bold transition-all duration-200"
            :class="tab === 'local'
              ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-lg shadow-cyan-500/30'
              : 'bg-white/5 text-white/60 hover:bg-white/10 border border-white/10'"
          >
            🎮 本地双人
          </button>
          <button
            @click="tab = 'online'"
            class="flex-1 py-3 rounded-xl font-bold transition-all duration-200"
            :class="tab === 'online'
              ? 'bg-gradient-to-r from-pink-500 to-purple-600 text-white shadow-lg shadow-pink-500/30'
              : 'bg-white/5 text-white/60 hover:bg-white/10 border border-white/10'"
          >
            🌐 在线对战
          </button>
        </div>

        <div v-if="tab === 'local'" class="bg-slate-900/70 backdrop-blur-xl rounded-2xl p-6 border border-white/10">
          <h2 class="text-xl font-bold mb-6 text-center">本地双人对战</h2>

          <div class="grid grid-cols-2 gap-6 mb-6">
            <div>
              <div class="text-sm font-semibold text-cyan-400 mb-3">🔴 玩家 1</div>
              <input
                v-model="localPlayers[0].name"
                type="text"
                placeholder="输入昵称"
                class="w-full px-4 py-2 rounded-xl bg-white/5 border border-white/10 text-white placeholder-white/30 focus:border-cyan-500 focus:outline-none transition-colors mb-3"
              />
              <div class="grid grid-cols-4 gap-2">
                <div
                  v-for="player in PLAYERS.slice(0, 4)"
                  :key="player.id"
                  @click="selectedLocalPlayer1 = player.id"
                  class="cursor-pointer p-2 rounded-lg text-center transition-all"
                  :class="selectedLocalPlayer1 === player.id
                    ? 'bg-cyan-500/20 border border-cyan-500'
                    : 'bg-white/5 border border-white/10 hover:bg-white/10'"
                >
                  <div class="text-2xl">{{ player.avatar }}</div>
                </div>
              </div>
            </div>

            <div>
              <div class="text-sm font-semibold text-pink-400 mb-3">🔵 玩家 2</div>
              <input
                v-model="localPlayers[1].name"
                type="text"
                placeholder="输入昵称"
                class="w-full px-4 py-2 rounded-xl bg-white/5 border border-white/10 text-white placeholder-white/30 focus:border-pink-500 focus:outline-none transition-colors mb-3"
              />
              <div class="grid grid-cols-4 gap-2">
                <div
                  v-for="player in PLAYERS.slice(4, 8)"
                  :key="player.id"
                  @click="selectedLocalPlayer2 = player.id"
                  class="cursor-pointer p-2 rounded-lg text-center transition-all"
                  :class="selectedLocalPlayer2 === player.id
                    ? 'bg-pink-500/20 border border-pink-500'
                    : 'bg-white/5 border border-white/10 hover:bg-white/10'"
                >
                  <div class="text-2xl">{{ player.avatar }}</div>
                </div>
              </div>
            </div>
          </div>

          <div class="mb-6">
            <label class="text-sm font-semibold text-white/70 block mb-2">回合数</label>
            <div class="flex gap-2">
              <button
                v-for="r in [3, 5, 8, 10]"
                :key="r"
                @click="totalRounds = r"
                class="flex-1 py-2 rounded-lg font-bold transition-all"
                :class="totalRounds === r
                  ? 'bg-gradient-to-r from-amber-500 to-orange-600 text-white'
                  : 'bg-white/5 text-white/60 hover:bg-white/10 border border-white/10'"
              >
                {{ r }} 回合
              </button>
            </div>
          </div>

          <button
            @click="handleStartLocal"
            class="w-full py-4 rounded-xl bg-gradient-to-r from-cyan-500 via-blue-500 to-purple-600
                   text-white font-black text-lg shadow-xl shadow-cyan-500/30
                   hover:shadow-cyan-500/50 hover:scale-[1.02] active:scale-[0.98]
                   transition-all duration-200"
          >
            ⚽ 开始对战 →
          </button>
        </div>

        <div v-if="tab === 'online'" class="space-y-6">
          <div class="bg-slate-900/70 backdrop-blur-xl rounded-2xl p-6 border border-white/10">
            <h2 class="text-xl font-bold mb-4">创建房间</h2>

            <div class="grid grid-cols-2 gap-4 mb-4">
              <div>
                <label class="text-sm font-semibold text-white/70 block mb-2">你的昵称</label>
                <input
                  v-model="playerName"
                  type="text"
                  placeholder="输入昵称"
                  class="w-full px-4 py-2 rounded-xl bg-white/5 border border-white/10 text-white placeholder-white/30 focus:border-pink-500 focus:outline-none transition-colors"
                />
              </div>
              <div>
                <label class="text-sm font-semibold text-white/70 block mb-2">房间名</label>
                <input
                  v-model="roomName"
                  type="text"
                  placeholder="房间名称"
                  class="w-full px-4 py-2 rounded-xl bg-white/5 border border-white/10 text-white placeholder-white/30 focus:border-pink-500 focus:outline-none transition-colors"
                />
              </div>
            </div>

            <div class="mb-4">
              <label class="text-sm font-semibold text-white/70 block mb-2">选择角色</label>
              <div class="grid grid-cols-4 gap-2">
                <div
                  v-for="player in PLAYERS.slice(0, 8)"
                  :key="player.id"
                  @click="selectedPlayerId = player.id"
                  class="cursor-pointer p-2 rounded-lg text-center transition-all"
                  :class="selectedPlayerId === player.id
                    ? 'bg-pink-500/20 border border-pink-500'
                    : 'bg-white/5 border border-white/10 hover:bg-white/10'"
                >
                  <div class="text-2xl">{{ player.avatar }}</div>
                </div>
              </div>
            </div>

            <div class="mb-4">
              <label class="text-sm font-semibold text-white/70 block mb-2">回合数: {{ totalRounds }}</label>
              <input
                type="range"
                v-model.number="totalRounds"
                :min="3"
                :max="10"
                :step="1"
                class="w-full h-2 bg-white/20 rounded-full appearance-none cursor-pointer
                       [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-5
                       [&::-webkit-slider-thumb]:h-5 [&::-webkit-slider-thumb]:bg-pink-500
                       [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:shadow-lg
                       [&::-webkit-slider-thumb]:cursor-pointer"
              />
            </div>

            <div v-if="errorMsg" class="text-red-400 text-sm mb-4">{{ errorMsg }}</div>

            <button
              @click="handleCreateRoom"
              class="w-full py-3 rounded-xl bg-gradient-to-r from-pink-500 to-purple-600
                     text-white font-bold shadow-lg shadow-pink-500/30
                     hover:shadow-pink-500/50 hover:scale-[1.02] active:scale-[0.98]
                     transition-all duration-200"
            >
              创建房间
            </button>
          </div>

          <div class="bg-slate-900/70 backdrop-blur-xl rounded-2xl p-6 border border-white/10">
            <div class="flex items-center justify-between mb-4">
              <h2 class="text-xl font-bold">加入房间</h2>
              <button
                @click="refreshRooms"
                class="text-sm px-3 py-1 rounded-lg bg-white/10 hover:bg-white/20 transition-colors"
              >
                🔄 刷新
              </button>
            </div>

            <div class="mb-4">
              <label class="text-sm font-semibold text-white/70 block mb-2">房间号</label>
              <input
                v-model="joinRoomId"
                type="text"
                placeholder="输入房间号"
                class="w-full px-4 py-2 rounded-xl bg-white/5 border border-white/10 text-white placeholder-white/30 focus:border-cyan-500 focus:outline-none transition-colors"
              />
            </div>

            <button
              @click="handleJoinRoom"
              class="w-full py-3 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600
                     text-white font-bold shadow-lg shadow-cyan-500/30
                     hover:shadow-cyan-500/50 hover:scale-[1.02] active:scale-[0.98]
                     transition-all duration-200"
            >
              加入房间
            </button>

            <div v-if="rooms.length > 0" class="mt-6">
              <div class="text-sm font-semibold text-white/60 mb-3">可用房间</div>
              <div class="space-y-2">
                <div
                  v-for="room in rooms"
                  :key="room.id"
                  @click="joinRoomId = room.id"
                  class="p-3 rounded-xl bg-white/5 border border-white/10 cursor-pointer hover:bg-white/10 hover:border-white/20 transition-all"
                  :class="{ 'border-cyan-500 bg-cyan-500/10': joinRoomId === room.id }"
                >
                  <div class="flex justify-between items-center">
                    <span class="font-bold">{{ room.name }}</span>
                    <span class="text-xs text-white/50">{{ room.players.length }}/{{ room.maxPlayers }}人</span>
                  </div>
                  <div class="text-xs text-white/40 mt-1">ID: {{ room.id }}</div>
                </div>
              </div>
            </div>

            <div v-else class="text-center py-6 text-white/40">
              <div class="text-4xl mb-2">🏟️</div>
              <p class="text-sm">暂无可用房间，创建一个吧！</p>
            </div>
          </div>

          <div class="bg-amber-500/10 border border-amber-500/30 rounded-xl p-4">
            <div class="flex gap-3">
              <span class="text-2xl">💡</span>
              <div>
                <div class="font-bold text-amber-400">在线对战说明</div>
                <div class="text-sm text-white/60 mt-1">
                  在同一浏览器打开两个标签页，创建房间后在另一个标签页输入房间号加入，即可体验实时对战！
                  使用 BroadcastChannel API 实现浏览器内实时通信，无需服务器。
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  </div>
</template>
