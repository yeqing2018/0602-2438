<script setup lang="ts">
import { computed } from 'vue'
import type { PlayerAttributes } from '@/utils/constants'

const props = withDefaults(
  defineProps<{
    attributes: PlayerAttributes
    size?: number
  }>(),
  {
    size: 180,
  },
)

const center = computed(() => props.size / 2)
const radius = computed(() => props.size * 0.38)
const maxValue = 100

const attributes = computed(() => [
  { key: 'curve', label: '弧线', value: props.attributes.curve },
  { key: 'power', label: '力量', value: props.attributes.power },
  { key: 'accuracy', label: '精准', value: props.attributes.accuracy },
  { key: 'mental', label: '心理', value: props.attributes.mental },
])

const getAngle = (index: number) => {
  return (Math.PI * 2 * index) / attributes.value.length - Math.PI / 2
}

const getPoint = (index: number, value: number) => {
  const angle = getAngle(index)
  const r = (value / maxValue) * radius.value
  return {
    x: center.value + r * Math.cos(angle),
    y: center.value + r * Math.sin(angle),
  }
}

const gridPoints = computed(() => {
  const rings = [0.25, 0.5, 0.75, 1]
  return rings.map((ring) =>
    attributes.value
      .map((_, i) => {
        const pt = getPoint(i, maxValue * ring)
        return `${pt.x},${pt.y}`
      })
      .join(' '),
  )
})

const axisLines = computed(() => {
  return attributes.value.map((_, i) => {
    const pt = getPoint(i, maxValue)
    return {
      x1: center.value,
      y1: center.value,
      x2: pt.x,
      y2: pt.y,
    }
  })
})

const dataPolygon = computed(() => {
  return attributes.value
    .map((attr, i) => {
      const pt = getPoint(i, attr.value)
      return `${pt.x},${pt.y}`
    })
    .join(' ')
})

const labelPositions = computed(() => {
  return attributes.value.map((attr, i) => {
    const angle = getAngle(i)
    const labelR = radius.value + 22
    return {
      x: center.value + labelR * Math.cos(angle),
      y: center.value + labelR * Math.sin(angle),
      label: attr.label,
      value: attr.value,
    }
  })
})
</script>

<template>
  <div class="relative" :style="{ width: size + 'px', height: size + 'px' }">
    <svg :width="size" :height="size" class="overflow-visible">
      <defs>
        <radialGradient id="radarFill" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#22d3ee" stop-opacity="0.4" />
          <stop offset="100%" stop-color="#0891b2" stop-opacity="0.1" />
        </radialGradient>
        <filter id="radarGlow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="3" result="coloredBlur" />
          <feMerge>
            <feMergeNode in="coloredBlur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      <polygon
        v-for="(points, i) in gridPoints"
        :key="'grid-' + i"
        :points="points"
        fill="none"
        stroke="rgba(255,255,255,0.08)"
        stroke-width="1"
      />

      <line
        v-for="(line, i) in axisLines"
        :key="'axis-' + i"
        :x1="line.x1"
        :y1="line.y1"
        :x2="line.x2"
        :y2="line.y2"
        stroke="rgba(255,255,255,0.1)"
        stroke-width="1"
      />

      <polygon
        :points="dataPolygon"
        fill="url(#radarFill)"
        stroke="#22d3ee"
        stroke-width="2"
        filter="url(#radarGlow)"
        class="transition-all duration-500"
      />

      <circle
        v-for="(attr, i) in attributes"
        :key="'dot-' + i"
        :cx="getPoint(i, attr.value).x"
        :cy="getPoint(i, attr.value).y"
        r="4"
        fill="#22d3ee"
        stroke="#ffffff"
        stroke-width="1.5"
        filter="url(#radarGlow)"
      />

      <g>
        <text
          v-for="(pos, i) in labelPositions"
          :key="'label-' + i"
          :x="pos.x"
          :y="pos.y - 8"
          text-anchor="middle"
          class="fill-white/70"
          style="font-size: 11px; font-weight: 600"
        >
          {{ pos.label }}
        </text>
        <text
          v-for="(pos, i) in labelPositions"
          :key="'val-' + i"
          :x="pos.x"
          :y="pos.y + 8"
          text-anchor="middle"
          class="fill-cyan-400"
          style="font-size: 13px; font-weight: 800"
        >
          {{ pos.value }}
        </text>
      </g>
    </svg>
  </div>
</template>
