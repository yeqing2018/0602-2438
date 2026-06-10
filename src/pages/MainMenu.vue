<script setup lang="ts">
import { useRouter } from 'vue-router'
import { useLeaderboard } from '@/composables/useLeaderboard'

const router = useRouter()
const { getHighScore } = useLeaderboard()

const modes = [
  {
    id: 'quick',
    name: '快速游戏',
    description: '随机场景，快速体验任意球乐趣',
    icon: '⚡',
    gradient: 'from-cyan-500 via-blue-500 to-indigo-600',
    shadow: 'shadow-cyan-500/40',
    tag: '推荐',
    tagColor: 'bg-cyan-500 text-white',
    rounds: 5,
  },
  {
    id: 'training',
    name: '训练模式',
    description: '低难度场景，循序渐进提升技术',
    icon: '🎯',
    gradient: 'from-green-500 via-emerald-500 to-teal-600',
    shadow: 'shadow-green-500/40',
    tag: '新手',
    tagColor: 'bg-green-500 text-white',
    rounds: 10,
  },
  {
    id: 'competition',
    name: '竞技模式',
    description: '标准难度，5球制挑战最高分',
    icon: '🏆',
    gradient: 'from-yellow-500 via-amber-500 to-orange-600',
    shadow: 'shadow-yellow-500/40',
    tag: '热门',
    tagColor: 'bg-yellow-500 text-black',
    rounds: 5,
  },
  {
    id: 'challenge',
    name: '挑战模式',
    description: '超高难度，挑战传奇进球时刻',
    icon: '🔥',
    gradient: 'from-red-500 via-rose-500 to-pink-600',
    shadow: 'shadow-red-500/40',
    tag: '高手',
    tagColor: 'bg-red-500 text-white',
    rounds: 3,
  },
  {
    id: 'free',
    name: '自由练习',
    description: '自选场景和球员，无限制练习',
    icon: '🎪',
    gradient: 'from-purple-500 via-violet-500 to-fuchsia-600',
    shadow: 'shadow-purple-500/40',
    tag: '自由',
    tagColor: 'bg-purple-500 text-white',
    rounds: null,
  },
]

function selectMode(modeId: string) {
  if (modeId === 'free') {
    router.push({ name: 'player-select', query: { mode: modeId } })
  } else {
    router.push({ name: 'player-select', query: { mode: modeId } })
  }
}

function goToLeaderboard() {
  router.push({ name: 'leaderboard' })
}
</script>

<template>
  <div class="min-h-screen w-full bg-slate-950 text-white overflow-hidden relative">
    <div class="absolute inset-0 overflow-hidden">
      <div
        class="absolute -top-40 -left-40 w-96 h-96 bg-cyan-500/20 rounded-full blur-3xl animate-pulse"
      ></div>
      <div
        class="absolute top-1/3 -right-40 w-96 h-96 bg-purple-500/20 rounded-full blur-3xl animate-pulse"
        style="animation-delay: 1s"
      ></div>
      <div
        class="absolute -bottom-40 left-1/3 w-96 h-96 bg-blue-500/20 rounded-full blur-3xl animate-pulse"
        style="animation-delay: 2s"
      ></div>
    </div>

    <div
      class="absolute inset-0 opacity-[0.03]"
      style="
        background-image: radial-gradient(circle, #ffffff 1px, transparent 1px);
        background-size: 30px 30px;
      "
    ></div>

    <div class="relative z-10 min-h-screen flex flex-col px-6 py-8 md:px-12 md:py-12">
      <header class="text-center mb-10 md:mb-14">
        <div class="inline-flex items-center gap-2 px-4 py-1.5 bg-white/5 rounded-full border border-white/10 mb-5">
          <span class="text-lg">⚽</span>
          <span class="text-sm font-medium text-white/70">FOOTBALL FREE KICK</span>
        </div>

        <h1 class="text-5xl md:text-7xl font-black mb-4">
          <span class="bg-gradient-to-r from-cyan-400 via-blue-500 to-purple-500 bg-clip-text text-transparent">
            任意球
          </span>
          <span class="text-white">大师</span>
        </h1>

        <p class="text-base md:text-lg text-white/50 max-w-xl mx-auto">
          选择你的球员，掌控完美弧线，复刻传奇进球时刻
        </p>
      </header>

      <main class="flex-1 max-w-6xl mx-auto w-full">
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          <div
            v-for="mode in modes"
            :key="mode.id"
            class="group relative cursor-pointer col-span-1"
            :class="{ 'md:col-span-2 lg:col-span-1': mode.id === 'quick' }"
            @click="selectMode(mode.id)"
          >
            <div
              class="absolute -inset-0.5 bg-gradient-to-r rounded-3xl opacity-0 group-hover:opacity-100
                     transition-opacity duration-300 blur-md"
              :class="mode.gradient"
            ></div>

            <div
              class="relative bg-slate-900/70 backdrop-blur-xl rounded-3xl p-6 border border-white/10
                     h-full transition-all duration-300 group-hover:border-white/30 group-hover:scale-[1.02]
                     overflow-hidden"
            >
              <div
                class="absolute top-0 right-0 w-40 h-40 bg-gradient-to-br rounded-full opacity-20 blur-2xl -translate-y-1/2 translate-x-1/2"
                :class="mode.gradient"
              ></div>

              <div class="relative z-10">
                <div class="flex items-start justify-between mb-4">
                  <div
                    class="w-14 h-14 rounded-2xl bg-gradient-to-br flex items-center justify-center text-3xl shadow-lg"
                    :class="[mode.gradient, mode.shadow]"
                  >
                    {{ mode.icon }}
                  </div>

                  <span
                    class="px-3 py-1 rounded-full text-xs font-bold"
                    :class="mode.tagColor"
                  >
                    {{ mode.tag }}
                  </span>
                </div>

                <h3 class="text-2xl font-bold text-white mb-2">{{ mode.name }}</h3>
                <p class="text-sm text-white/50 leading-relaxed mb-5">{{ mode.description }}</p>

                <div class="flex items-center justify-between">
                  <div class="flex items-center gap-4">
                    <div v-if="mode.rounds" class="text-xs text-white/40">
                      <span class="text-white/70 font-bold text-lg">{{ mode.rounds }}</span> 回合
                    </div>
                    <div class="text-xs text-white/40">
                      最高分: <span class="text-yellow-400 font-bold text-lg">{{ getHighScore(mode.id as any) }}</span>
                    </div>
                  </div>

                  <div
                    class="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center
                           group-hover:bg-white/20 transition-all duration-300 group-hover:translate-x-1"
                  >
                    <svg class="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
                    </svg>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div
            class="group relative cursor-pointer"
            @click="goToLeaderboard"
          >
            <div
              class="absolute -inset-0.5 bg-gradient-to-r from-amber-500 via-yellow-500 to-orange-500 rounded-3xl
                     opacity-0 group-hover:opacity-100 transition-opacity duration-300 blur-md"
            ></div>

            <div
              class="relative bg-slate-900/70 backdrop-blur-xl rounded-3xl p-6 border border-white/10
                     h-full transition-all duration-300 group-hover:border-white/30 group-hover:scale-[1.02]
                     flex flex-col justify-center overflow-hidden"
            >
              <div
                class="absolute top-0 right-0 w-40 h-40 bg-gradient-to-br from-amber-500/20 to-yellow-500/20 rounded-full blur-2xl -translate-y-1/2 translate-x-1/2"
              ></div>

              <div class="relative z-10 text-center">
                <div class="text-6xl mb-3">🏅</div>
                <h3 class="text-2xl font-bold text-white mb-2">排行榜</h3>
                <p class="text-sm text-white/50 mb-4">查看各模式的顶尖玩家排名</p>
                <div
                  class="inline-flex items-center gap-2 px-5 py-2 rounded-full bg-gradient-to-r
                         from-amber-500 to-yellow-500 text-black font-bold text-sm shadow-lg shadow-amber-500/30"
                >
                  查看排行
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
                  </svg>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      <footer class="text-center mt-10 text-sm text-white/30">
        完美弧线 · 精准控制 · 传奇诞生
      </footer>
    </div>
  </div>
</template>
