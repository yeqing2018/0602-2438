<script setup lang="ts">
import type { FreeKickScene, SceneDifficulty, Environment, MatchMoment } from '@/utils/constants'

defineProps<{
  scene: FreeKickScene
  selected?: boolean
  selectable?: boolean
}>()

const emit = defineEmits<{
  select: [scene: FreeKickScene]
}>()

const difficultyConfig: Record<SceneDifficulty, { label: string; color: string; bg: string }> = {
  easy: { label: '简单', color: 'text-green-400', bg: 'bg-green-500/20 border-green-500/30' },
  medium: { label: '中等', color: 'text-yellow-400', bg: 'bg-yellow-500/20 border-yellow-500/30' },
  hard: { label: '困难', color: 'text-orange-400', bg: 'bg-orange-500/20 border-orange-500/30' },
  legendary: { label: '传奇', color: 'text-red-400', bg: 'bg-red-500/20 border-red-500/30' },
}

const environmentConfig: Record<Environment, { label: string; icon: string; gradient: string }> = {
  day: { label: '白天', icon: '☀️', gradient: 'from-sky-400/20 to-blue-500/20' },
  sunset: { label: '黄昏', icon: '🌅', gradient: 'from-orange-400/20 to-rose-500/20' },
  night: { label: '夜晚', icon: '🌙', gradient: 'from-indigo-400/20 to-purple-500/20' },
}

const momentConfig: Record<MatchMoment, { label: string; icon: string }> = {
  normal: { label: '常规', icon: '⚽' },
  important: { label: '关键', icon: '🔥' },
  last_minute: { label: '绝杀', icon: '⏱️' },
  penalty_shootout: { label: '点球', icon: '🎯' },
}
</script>

<template>
  <div
    class="relative group cursor-pointer"
    @click="selectable && emit('select', scene)"
  >
    <div
      class="absolute -inset-0.5 rounded-xl opacity-0 group-hover:opacity-70 transition-opacity duration-300 blur-sm"
      :class="[
        scene.difficulty === 'legendary' ? 'bg-gradient-to-r from-red-500 via-orange-500 to-yellow-500' :
        scene.difficulty === 'hard' ? 'bg-gradient-to-r from-orange-500 via-rose-500 to-pink-500' :
        scene.difficulty === 'medium' ? 'bg-gradient-to-r from-yellow-500 via-amber-500 to-orange-500' :
        'bg-gradient-to-r from-green-500 via-emerald-500 to-teal-500',
        { 'opacity-100': selected }
      ]"
    ></div>

    <div
      class="relative bg-slate-900/80 backdrop-blur-xl rounded-xl p-4 border transition-all duration-300 h-full"
      :class="
        selected
          ? 'border-cyan-400/60 shadow-2xl shadow-cyan-500/20 scale-[1.02]'
          : 'border-white/10 hover:border-white/30 hover:bg-slate-900/90'
      "
    >
      <div class="flex items-start justify-between mb-3">
        <div class="flex-1 min-w-0">
          <h3 class="text-base font-bold text-white mb-1 truncate">{{ scene.name }}</h3>
          <p class="text-xs text-white/50 leading-relaxed line-clamp-2">{{ scene.description }}</p>
        </div>
        <div
          v-if="selected"
          class="ml-2 w-6 h-6 bg-cyan-500 rounded-full flex items-center justify-center
                 border-2 border-slate-900 text-white text-xs font-bold shadow-lg shadow-cyan-500/50 flex-shrink-0"
        >
          ✓
        </div>
      </div>

      <div
        class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-xs font-bold mb-3"
        :class="difficultyConfig[scene.difficulty].bg"
      >
        <span :class="difficultyConfig[scene.difficulty].color">
          {{ difficultyConfig[scene.difficulty].label }}
        </span>
      </div>

      <div class="grid grid-cols-3 gap-2 mb-3">
        <div class="text-center bg-white/5 rounded-lg p-2">
          <div class="text-[10px] text-white/40 uppercase tracking-wider mb-0.5">距离</div>
          <div class="text-base font-black text-white">
            {{ scene.distance }}<span class="text-[10px] font-normal text-white/50 ml-0.5">米</span>
          </div>
        </div>
        <div class="text-center bg-white/5 rounded-lg p-2">
          <div class="text-[10px] text-white/40 uppercase tracking-wider mb-0.5">角度</div>
          <div class="text-base font-black text-white">
            {{ scene.angle > 0 ? '+' : '' }}{{ scene.angle }}<span class="text-[10px] font-normal text-white/50 ml-0.5">°</span>
          </div>
        </div>
        <div class="text-center bg-white/5 rounded-lg p-2">
          <div class="text-[10px] text-white/40 uppercase tracking-wider mb-0.5">基础分</div>
          <div class="text-base font-black text-yellow-400">
            {{ scene.baseScore }}
          </div>
        </div>
      </div>

      <div class="flex items-center justify-between">
        <div
          class="flex items-center gap-1.5 px-2 py-1 rounded-lg bg-gradient-to-r text-xs"
          :class="environmentConfig[scene.environment].gradient"
        >
          <span class="text-sm">{{ environmentConfig[scene.environment].icon }}</span>
          <span class="text-white/70 font-medium">{{ environmentConfig[scene.environment].label }}</span>
        </div>

        <div class="flex items-center gap-1.5 px-2 py-1 rounded-lg bg-white/5 text-xs">
          <span class="text-sm">{{ momentConfig[scene.matchMoment].icon }}</span>
          <span class="text-white/70 font-medium">{{ momentConfig[scene.matchMoment].label }}</span>
        </div>

        <div class="flex items-center gap-1 px-2 py-1 rounded-lg bg-white/5 text-xs">
          <span class="text-white/70 font-medium">🧤 Lv.{{ scene.goalkeeperLevel }}</span>
        </div>
      </div>
    </div>
  </div>
</template>
