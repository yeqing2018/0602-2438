<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useLeaderboard } from '@/composables/useLeaderboard'
import type { GameMode, LeaderboardEntry } from '@/utils/constants'
import { PLAYERS } from '@/data/players'

const router = useRouter()
const { getEntriesByMode } = useLeaderboard()

const activeTab = ref<GameMode | 'all'>('all')

const tabs = [
  { id: 'all', name: '全部', icon: '🏆' },
  { id: 'quick', name: '快速', icon: '⚡' },
  { id: 'training', name: '训练', icon: '🎯' },
  { id: 'competition', name: '竞技', icon: '🏅' },
  { id: 'challenge', name: '挑战', icon: '🔥' },
]

const entries = computed(() => {
  if (activeTab.value === 'all') {
    const all: LeaderboardEntry[] = []
    ;(['quick', 'training', 'competition', 'challenge'] as GameMode[]).forEach((mode) => {
      all.push(...getEntriesByMode(mode))
    })
    return all.sort((a, b) => b.score - a.score).slice(0, 20)
  }
  return getEntriesByMode(activeTab.value)
})

function getPlayerAvatar(playerId: string): string {
  const player = PLAYERS.find((p) => p.id === playerId)
  return player?.avatar || '⚽'
}

function getModeInfo(mode: GameMode): { name: string; color: string } {
  const config: Record<GameMode, { name: string; color: string }> = {
    quick: { name: '快速', color: 'bg-cyan-500/20 text-cyan-400 border-cyan-500/30' },
    training: { name: '训练', color: 'bg-green-500/20 text-green-400 border-green-500/30' },
    competition: { name: '竞技', color: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30' },
    challenge: { name: '挑战', color: 'bg-red-500/20 text-red-400 border-red-500/30' },
  }
  return config[mode]
}

function getRankStyle(rank: number) {
  if (rank === 1) return 'from-yellow-400 to-amber-500 text-black shadow-yellow-500/50'
  if (rank === 2) return 'from-slate-300 to-slate-400 text-black shadow-slate-400/50'
  if (rank === 3) return 'from-orange-400 to-amber-600 text-black shadow-orange-500/50'
  return 'from-slate-700 to-slate-800 text-white/60'
}

function goBack() {
  router.push({ name: 'main-menu' })
}
</script>

<template>
  <div class="min-h-screen w-full bg-slate-950 text-white overflow-hidden relative">
    <div class="absolute inset-0 overflow-hidden">
      <div
        class="absolute top-0 left-1/4 w-96 h-96 bg-yellow-500/10 rounded-full blur-3xl"
      ></div>
      <div
        class="absolute bottom-0 right-1/4 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl"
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
          <div class="text-xs text-white/40 uppercase tracking-widest mb-1">排行榜</div>
          <h1 class="text-2xl md:text-3xl font-black bg-gradient-to-r from-yellow-400 via-amber-400 to-orange-400 bg-clip-text text-transparent">
            🏅 LEADERBOARD
          </h1>
        </div>

        <div class="w-[88px]"></div>
      </header>

      <main class="flex-1 max-w-4xl mx-auto w-full">
        <div class="flex flex-wrap gap-2 justify-center mb-8">
          <button
            v-for="tab in tabs"
            :key="tab.id"
            @click="activeTab = tab.id as GameMode | 'all'"
            class="px-5 py-2.5 rounded-xl font-bold text-sm transition-all duration-200 border"
            :class="
              activeTab === tab.id
                ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white border-transparent shadow-lg shadow-cyan-500/30 scale-105'
                : 'bg-white/5 text-white/60 border-white/10 hover:bg-white/10 hover:text-white/80'
            "
          >
            <span class="mr-1.5">{{ tab.icon }}</span>
            {{ tab.name }}
          </button>
        </div>

        <div
          class="bg-slate-900/70 backdrop-blur-xl rounded-3xl border border-white/10 overflow-hidden"
        >
          <div class="hidden md:grid grid-cols-12 gap-4 px-6 py-4 bg-white/5 border-b border-white/10">
            <div class="col-span-1 text-xs font-bold text-white/40 uppercase tracking-wider text-center">排名</div>
            <div class="col-span-4 text-xs font-bold text-white/40 uppercase tracking-wider">玩家</div>
            <div class="col-span-2 text-xs font-bold text-white/40 uppercase tracking-wider text-center">模式</div>
            <div class="col-span-2 text-xs font-bold text-white/40 uppercase tracking-wider text-center">进球/尝试</div>
            <div class="col-span-2 text-xs font-bold text-white/40 uppercase tracking-wider text-center">日期</div>
            <div class="col-span-1 text-xs font-bold text-white/40 uppercase tracking-wider text-right">分数</div>
          </div>

          <div v-if="entries.length > 0" class="divide-y divide-white/5">
            <div
              v-for="(entry, index) in entries"
              :key="entry.id"
              class="grid grid-cols-12 gap-4 px-6 py-4 items-center hover:bg-white/5 transition-colors duration-200"
            >
              <div class="col-span-2 md:col-span-1 flex justify-center">
                <div
                  class="w-9 h-9 rounded-xl bg-gradient-to-br flex items-center justify-center font-black text-sm shadow-lg"
                  :class="getRankStyle(index + 1)"
                >
                  {{ index + 1 }}
                </div>
              </div>

              <div class="col-span-10 md:col-span-4 flex items-center gap-3">
                <div
                  class="w-10 h-10 rounded-xl bg-gradient-to-br from-slate-700 to-slate-800
                         flex items-center justify-center text-xl border border-white/10 flex-shrink-0"
                >
                  {{ getPlayerAvatar(entry.playerId) }}
                </div>
                <div class="min-w-0">
                  <div class="font-bold text-white truncate">{{ entry.playerName }}</div>
                  <div class="text-xs text-white/40 md:hidden">
                    {{ getModeInfo(entry.mode).name }} · {{ entry.date }}
                  </div>
                </div>
              </div>

              <div class="hidden md:flex col-span-2 justify-center">
                <span
                  class="px-3 py-1 rounded-lg border text-xs font-bold"
                  :class="getModeInfo(entry.mode).color"
                >
                  {{ getModeInfo(entry.mode).name }}
                </span>
              </div>

              <div class="hidden md:flex col-span-2 justify-center items-center gap-1">
                <span class="font-bold text-green-400">{{ entry.goals }}</span>
                <span class="text-white/30">/</span>
                <span class="text-white/50">{{ entry.attempts }}</span>
              </div>

              <div class="hidden md:block col-span-2 text-center text-sm text-white/50">
                {{ entry.date }}
              </div>

              <div class="col-span-12 md:col-span-1 text-right md:text-right mt-2 md:mt-0">
                <span
                  class="text-2xl font-black"
                  :class="
                    index === 0 ? 'text-yellow-400' :
                    index === 1 ? 'text-slate-300' :
                    index === 2 ? 'text-orange-400' : 'text-white'
                  "
                >
                  {{ entry.score }}
                </span>
              </div>
            </div>
          </div>

          <div v-else class="py-20 text-center">
            <div class="text-6xl mb-4 opacity-50">🏆</div>
            <p class="text-white/40 text-lg mb-2">暂无记录</p>
            <p class="text-white/30 text-sm">快去挑战创造第一个记录吧！</p>
          </div>
        </div>
      </main>

      <footer class="text-center mt-10 text-sm text-white/30">
        数据存储于本地浏览器
      </footer>
    </div>
  </div>
</template>
