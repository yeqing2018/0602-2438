<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import type { FreeKickScene, GameMode } from '@/utils/constants'
import { SCENES, TRAINING_SCENES, COMPETITION_SCENES, CHALLENGE_SCENES } from '@/data/scenes'
import SceneCard from '@/components/SceneCard.vue'

const router = useRouter()
const route = useRoute()

const mode = computed<GameMode>(() => (route.query.mode as GameMode) || 'free')
const selectedPlayerId = computed(() => (route.query.playerId as string) || '')

const selectedSceneId = ref<string | null>(null)

const scenePool = computed(() => {
  if (mode.value === 'training') return TRAINING_SCENES
  if (mode.value === 'competition') return COMPETITION_SCENES
  if (mode.value === 'challenge') return CHALLENGE_SCENES
  return SCENES
})

const selectedScene = computed(() =>
  scenePool.value.find(s => s.id === selectedSceneId.value)
)

function selectScene(scene: FreeKickScene) {
  selectedSceneId.value = scene.id
}

function confirmSelection() {
  if (selectedSceneId.value && selectedPlayerId.value) {
    router.push({
      name: 'game',
      query: {
        mode: mode.value,
        playerId: selectedPlayerId.value,
        sceneId: selectedSceneId.value,
      },
    })
  }
}

function goBack() {
  router.push({
    name: 'player-select',
    query: { mode: mode.value },
  })
}

function goHome() {
  router.push({ name: 'main-menu' })
}
</script>

<template>
  <div class="min-h-screen w-full bg-slate-950 text-white overflow-hidden relative">
    <div class="absolute inset-0 overflow-hidden">
      <div
        class="absolute top-1/3 -left-40 w-96 h-96 bg-emerald-500/15 rounded-full blur-3xl"
      ></div>
      <div
        class="absolute bottom-1/4 -right-40 w-96 h-96 bg-amber-500/15 rounded-full blur-3xl"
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
          <div class="text-xs text-white/40 uppercase tracking-widest mb-1">选择场景</div>
          <h1 class="text-2xl md:text-3xl font-black bg-gradient-to-r from-emerald-400 to-amber-400 bg-clip-text text-transparent">
            CHOOSE YOUR SCENE
          </h1>
        </div>

        <button
          @click="goHome"
          class="flex items-center gap-2 px-4 py-2 rounded-xl bg-white/5 border border-white/10
                 hover:bg-white/10 hover:border-white/20 transition-all duration-200"
        >
          <span class="text-sm font-medium">🏠 主页</span>
        </button>
      </header>

      <main class="flex-1 max-w-7xl mx-auto w-full">
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-32">
          <SceneCard
            v-for="scene in scenePool"
            :key="scene.id"
            :scene="scene"
            :selected="selectedSceneId === scene.id"
            @select="selectScene"
          />
        </div>

        <div v-if="selectedScene" class="fixed bottom-0 left-0 right-0 z-20">
          <div class="bg-gradient-to-t from-slate-950 via-slate-950/95 to-transparent pt-12 pb-8 px-6">
            <div class="max-w-4xl mx-auto flex items-center justify-between gap-6">
              <div class="flex-1">
                <div class="text-xs text-white/50 mb-1">已选择场景</div>
                <div class="text-2xl font-bold">{{ selectedScene.name }}</div>
                <div class="text-sm text-white/60">
                  {{ selectedScene.distance }}米 · {{ selectedScene.angle }}° · {{ selectedScene.wallPlayerCount }}人人墙 · 基础分{{ selectedScene.baseScore }}分
                </div>
              </div>
              <button
                @click="confirmSelection"
                class="px-10 py-4 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-600
                       text-white font-black text-xl shadow-2xl shadow-emerald-500/40
                       hover:shadow-emerald-500/60 hover:scale-[1.03] active:scale-[0.97]
                       transition-all duration-200 border-2 border-white/20"
              >
                开始比赛 →
              </button>
            </div>
          </div>
        </div>
      </main>
    </div>
  </div>
</template>
