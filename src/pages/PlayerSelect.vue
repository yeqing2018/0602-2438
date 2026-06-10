<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import type { Player } from '@/utils/constants'
import { PLAYERS } from '@/data/players'
import PlayerCard from '@/components/PlayerCard.vue'
import AttributeRadar from '@/components/AttributeRadar.vue'
import { saveSelectedPlayer, loadSelectedPlayer } from '@/utils/storage'

const router = useRouter()
const route = useRoute()

const selectedPlayerId = ref<string | null>(null)
const players = ref<Player[]>(PLAYERS)

const mode = computed(() => (route.query.mode as string) || 'quick')

const selectedPlayer = computed(() =>
  players.value.find((p) => p.id === selectedPlayerId.value),
)

onMounted(() => {
  const saved = loadSelectedPlayer()
  if (saved && players.value.find((p) => p.id === saved)) {
    selectedPlayerId.value = saved
  }
})

function selectPlayer(player: Player) {
  if (player.unlocked) {
    selectedPlayerId.value = player.id
  }
}

function confirmSelection() {
  if (selectedPlayerId.value) {
    saveSelectedPlayer(selectedPlayerId.value)
    if (mode.value === 'free') {
      router.push({
        name: 'scene-select',
        query: { mode: mode.value, playerId: selectedPlayerId.value },
      })
    } else {
      router.push({
        name: 'game',
        query: { mode: mode.value, playerId: selectedPlayerId.value },
      })
    }
  }
}

function goBack() {
  router.push({ name: 'main-menu' })
}
</script>

<template>
  <div class="min-h-screen w-full bg-slate-950 text-white overflow-hidden relative">
    <div class="absolute inset-0 overflow-hidden">
      <div
        class="absolute top-1/4 -left-40 w-96 h-96 bg-cyan-500/15 rounded-full blur-3xl"
      ></div>
      <div
        class="absolute bottom-1/4 -right-40 w-96 h-96 bg-purple-500/15 rounded-full blur-3xl"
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
          <div class="text-xs text-white/40 uppercase tracking-widest mb-1">选择球员</div>
          <h1 class="text-2xl md:text-3xl font-black bg-gradient-to-r from-cyan-400 to-purple-400 bg-clip-text text-transparent">
            CHOOSE YOUR PLAYER
          </h1>
        </div>

        <div class="w-[88px]"></div>
      </header>

      <main class="flex-1 max-w-7xl mx-auto w-full grid grid-cols-1 lg:grid-cols-4 gap-6">
        <div class="lg:col-span-3">
          <div class="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4">
            <PlayerCard
              v-for="player in players"
              :key="player.id"
              :player="player"
              :selected="selectedPlayerId === player.id"
              :selectable="player.unlocked"
              @select="selectPlayer"
            />
          </div>
        </div>

        <div class="lg:col-span-1">
          <div class="sticky top-4">
            <div
              class="bg-slate-900/70 backdrop-blur-xl rounded-2xl p-5 border border-white/10"
            >
              <h2 class="text-sm font-bold text-white/60 uppercase tracking-wider mb-4">球员详情</h2>

              <div v-if="selectedPlayer" class="text-center">
                <div
                  class="w-24 h-24 mx-auto rounded-3xl bg-gradient-to-br from-slate-700 to-slate-800
                         flex items-center justify-center text-5xl border border-white/10 shadow-xl mb-4"
                >
                  {{ selectedPlayer.avatar }}
                </div>

                <h3 class="text-xl font-bold text-white mb-1">{{ selectedPlayer.name }}</h3>
                <p class="text-sm text-white/50 mb-4">{{ selectedPlayer.country }}</p>

                <p class="text-xs text-white/60 leading-relaxed mb-5 text-left bg-white/5 rounded-xl p-3">
                  {{ selectedPlayer.description }}
                </p>

                <div class="flex justify-center mb-6">
                  <AttributeRadar :attributes="selectedPlayer.attributes" :size="200" />
                </div>

                <button
                  @click="confirmSelection"
                  class="w-full py-3.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600
                         text-white font-bold text-base shadow-lg shadow-cyan-500/30
                         hover:shadow-cyan-500/50 hover:scale-[1.02] active:scale-[0.98]
                         transition-all duration-200"
                >
                  确认选择 →
                </button>
              </div>

              <div v-else class="text-center py-12">
                <div class="text-5xl mb-4 opacity-50">👤</div>
                <p class="text-white/40 text-sm">请在左侧选择一名球员</p>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  </div>
</template>
