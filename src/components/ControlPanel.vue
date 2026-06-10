<script setup lang="ts">
import type { ShotConfig, FootType, GameState } from '@/utils/constants'

const props = defineProps<{
  shotConfig: ShotConfig
  gameState: GameState
}>()

const emit = defineEmits<{
  shoot: []
  nextRound: []
  resetGame: []
}>()

const footTypes: { value: FootType; label: string; desc: string }[] = [
  { value: 'inside', label: '内脚背', desc: '弧线向内' },
  { value: 'outside', label: '外脚背', desc: '弧线向外' },
  { value: 'instep', label: '正脚背', desc: '力量抽射' },
]

function selectFoot(type: FootType) {
  if (props.gameState.isShooting) return
  props.shotConfig.footType = type
}
</script>

<template>
  <div class="absolute bottom-0 left-0 right-0 z-20">
    <div class="bg-gradient-to-t from-black/80 via-black/60 to-transparent pt-8 pb-6 px-6">
      <div class="max-w-5xl mx-auto">
        <div class="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
          <div class="bg-white/10 backdrop-blur-sm rounded-xl p-4 border border-white/10">
            <div class="flex justify-between items-center mb-3">
              <label class="text-sm font-semibold text-white/90">射门角度</label>
              <span class="text-yellow-400 font-black text-lg">{{ shotConfig.angle }}°</span>
            </div>
            <input
              type="range"
              v-model.number="shotConfig.angle"
              :min="-30"
              :max="30"
              :step="1"
              :disabled="gameState.isShooting"
              class="w-full h-2 bg-white/20 rounded-full appearance-none cursor-pointer
                     [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-5
                     [&::-webkit-slider-thumb]:h-5 [&::-webkit-slider-thumb]:bg-yellow-400
                     [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:shadow-lg
                     [&::-webkit-slider-thumb]:cursor-pointer disabled:opacity-50"
            />
            <div class="flex justify-between text-xs text-white/50 mt-1">
              <span>← 左</span>
              <span>正前</span>
              <span>右 →</span>
            </div>
          </div>

          <div class="bg-white/10 backdrop-blur-sm rounded-xl p-4 border border-white/10">
            <div class="flex justify-between items-center mb-3">
              <label class="text-sm font-semibold text-white/90">旋转力度</label>
              <span class="text-cyan-400 font-black text-lg">{{ shotConfig.spin }}%</span>
            </div>
            <input
              type="range"
              v-model.number="shotConfig.spin"
              :min="0"
              :max="100"
              :step="1"
              :disabled="gameState.isShooting"
              class="w-full h-2 bg-white/20 rounded-full appearance-none cursor-pointer
                     [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-5
                     [&::-webkit-slider-thumb]:h-5 [&::-webkit-slider-thumb]:bg-cyan-400
                     [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:shadow-lg
                     [&::-webkit-slider-thumb]:cursor-pointer disabled:opacity-50"
            />
            <div class="flex justify-between text-xs text-white/50 mt-1">
              <span>无旋转</span>
              <span>强旋转</span>
            </div>
          </div>

          <div class="bg-white/10 backdrop-blur-sm rounded-xl p-4 border border-white/10">
            <div class="flex justify-between items-center mb-3">
              <label class="text-sm font-semibold text-white/90">射门力量</label>
              <span class="text-orange-400 font-black text-lg">{{ shotConfig.power }}%</span>
            </div>
            <input
              type="range"
              v-model.number="shotConfig.power"
              :min="30"
              :max="100"
              :step="1"
              :disabled="gameState.isShooting"
              class="w-full h-2 bg-white/20 rounded-full appearance-none cursor-pointer
                     [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-5
                     [&::-webkit-slider-thumb]:h-5 [&::-webkit-slider-thumb]:bg-orange-400
                     [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:shadow-lg
                     [&::-webkit-slider-thumb]:cursor-pointer disabled:opacity-50"
            />
            <div class="flex justify-between text-xs text-white/50 mt-1">
              <span>轻巧</span>
              <span>暴力</span>
            </div>
          </div>

          <div class="bg-white/10 backdrop-blur-sm rounded-xl p-4 border border-white/10">
            <label class="text-sm font-semibold text-white/90 block mb-3">脚法选择</label>
            <div class="grid grid-cols-3 gap-2">
              <button
                v-for="foot in footTypes"
                :key="foot.value"
                @click="selectFoot(foot.value)"
                :disabled="gameState.isShooting"
                class="py-2 px-1 rounded-lg text-xs font-bold transition-all duration-200 border-2"
                :class="
                  shotConfig.footType === foot.value
                    ? 'bg-gradient-to-br from-yellow-400 to-orange-500 text-black border-yellow-300 shadow-lg shadow-yellow-500/30 scale-105'
                    : 'bg-white/5 text-white/70 border-white/20 hover:bg-white/10 hover:text-white'
                "
              >
                <div class="font-black">{{ foot.label }}</div>
                <div class="text-[10px] opacity-75 font-normal">{{ foot.desc }}</div>
              </button>
            </div>
          </div>
        </div>

        <div class="flex items-center justify-center gap-4">
          <button
            v-if="gameState.showResult"
            @click="emit('nextRound')"
            class="px-6 py-3 bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-400 hover:to-emerald-500
                   text-white font-black rounded-xl shadow-lg shadow-green-500/30 transition-all duration-200
                   hover:scale-105 active:scale-95"
          >
            下一轮 →
          </button>
          <button
            @click="emit('shoot')"
            :disabled="gameState.isShooting"
            class="px-16 py-4 bg-gradient-to-r from-red-500 via-orange-500 to-yellow-500 hover:from-red-400 hover:via-orange-400 hover:to-yellow-400
                   text-white font-black text-2xl rounded-2xl shadow-2xl shadow-orange-500/40 transition-all duration-200
                   hover:scale-105 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100
                   border-2 border-white/30"
          >
            ⚽ 射门!
          </button>
          <button
            @click="emit('resetGame')"
            class="px-6 py-3 bg-white/10 hover:bg-white/20 text-white/80 hover:text-white
                   font-bold rounded-xl border border-white/20 transition-all duration-200
                   hover:scale-105 active:scale-95"
          >
            重新开始
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
