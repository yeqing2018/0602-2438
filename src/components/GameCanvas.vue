<script setup lang="ts">
import { ref, onMounted, onUnmounted, watch } from 'vue'
import type { BallState, WallPlayer, GameState, ShotConfig, GoalkeeperState, Environment, FreeKickScene } from '@/utils/constants'
import { CANVAS_WIDTH, CANVAS_HEIGHT, GOAL, COLORS, BALL_START, WALL, GOALKEEPER } from '@/utils/constants'
import { project3D } from '@/utils/physics'

const props = defineProps<{
  ball: BallState
  wallPlayers: WallPlayer[]
  gameState: GameState
  shotConfig: ShotConfig
  goalPosition: { x: number; y: number } | null
  animationTime: number
  goalkeeper: GoalkeeperState
  currentScene?: FreeKickScene
}>()

const canvasRef = ref<HTMLCanvasElement | null>(null)
let ctx: CanvasRenderingContext2D | null = null
let animationFrameId: number | null = null

function getEnvironment(): Environment {
  return props.currentScene?.environment ?? 'day'
}

function drawBackground() {
  if (!ctx) return

  const env = getEnvironment()

  let skyTop: string, skyBottom: string
  let grassLight: string, grassDark: string
  let showStars = false
  let showSun = false
  let showMoon = false

  switch (env) {
    case 'sunset':
      skyTop = COLORS.sunsetTop
      skyBottom = COLORS.sunsetBottom
      grassLight = '#4a6b2a'
      grassDark = '#2d4a1a'
      showSun = true
      break
    case 'night':
      skyTop = COLORS.nightTop
      skyBottom = COLORS.nightBottom
      grassLight = '#1a3a15'
      grassDark = '#0d1f0a'
      showStars = true
      showMoon = true
      break
    case 'day':
    default:
      skyTop = COLORS.skyTop
      skyBottom = COLORS.skyBottom
      grassLight = COLORS.grassLight
      grassDark = COLORS.grassDark
      break
  }

  const skyGradient = ctx.createLinearGradient(0, 0, 0, CANVAS_HEIGHT * 0.5)
  skyGradient.addColorStop(0, skyTop)
  skyGradient.addColorStop(1, skyBottom)
  ctx.fillStyle = skyGradient
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT * 0.5)

  if (showStars) {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.9)'
    for (let i = 0; i < 80; i++) {
      const sx = (i * 73) % CANVAS_WIDTH
      const sy = ((i * 47) % (CANVAS_HEIGHT * 0.4))
      const size = (i % 3) * 0.5 + 0.5
      const twinkle = Math.sin(props.animationTime * 0.02 + i) * 0.3 + 0.7
      ctx.globalAlpha = twinkle
      ctx.beginPath()
      ctx.arc(sx, sy, size, 0, Math.PI * 2)
      ctx.fill()
    }
    ctx.globalAlpha = 1
  }

  if (showMoon) {
    ctx.fillStyle = '#f5f5dc'
    ctx.shadowColor = 'rgba(245, 245, 220, 0.5)'
    ctx.shadowBlur = 20
    ctx.beginPath()
    ctx.arc(750, 80, 30, 0, Math.PI * 2)
    ctx.fill()
    ctx.shadowBlur = 0
    ctx.fillStyle = skyTop
    ctx.beginPath()
    ctx.arc(740, 75, 25, 0, Math.PI * 2)
    ctx.fill()
  }

  if (showSun) {
    const sunGradient = ctx.createRadialGradient(150, 200, 0, 150, 200, 80)
    sunGradient.addColorStop(0, 'rgba(255, 200, 100, 1)')
    sunGradient.addColorStop(0.5, 'rgba(255, 150, 50, 0.6)')
    sunGradient.addColorStop(1, 'rgba(255, 100, 50, 0)')
    ctx.fillStyle = sunGradient
    ctx.beginPath()
    ctx.arc(150, 200, 80, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = '#ffdd88'
    ctx.beginPath()
    ctx.arc(150, 200, 35, 0, Math.PI * 2)
    ctx.fill()
  }

  if (env === 'day') {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.8)'
    drawCloud(150, 60, 1)
    drawCloud(700, 40, 0.8)
    drawCloud(500, 90, 0.6)
  }

  const grassGradient = ctx.createLinearGradient(0, CANVAS_HEIGHT * 0.35, 0, CANVAS_HEIGHT)
  grassGradient.addColorStop(0, grassLight)
  grassGradient.addColorStop(0.5, adjustBrightness(grassLight, -15))
  grassGradient.addColorStop(1, grassDark)
  ctx.fillStyle = grassGradient
  ctx.fillRect(0, CANVAS_HEIGHT * 0.35, CANVAS_WIDTH, CANVAS_HEIGHT * 0.65)

  const stripeOpacity = env === 'night' ? 0.03 : 0.05
  ctx.strokeStyle = `rgba(0, 0, 0, ${stripeOpacity})`
  ctx.lineWidth = 1
  for (let i = 0; i < 15; i++) {
    const y = CANVAS_HEIGHT * 0.35 + (i * CANVAS_HEIGHT * 0.65) / 15
    ctx.beginPath()
    ctx.moveTo(0, y)
    ctx.lineTo(CANVAS_WIDTH, y)
    ctx.stroke()
  }

  const lineOpacity = env === 'night' ? 0.4 : 0.6
  ctx.strokeStyle = COLORS.line
  ctx.lineWidth = 3
  ctx.globalAlpha = lineOpacity

  ctx.beginPath()
  ctx.ellipse(CANVAS_WIDTH / 2, 500, 120, 30, 0, 0, Math.PI * 2)
  ctx.stroke()

  ctx.beginPath()
  ctx.moveTo(CANVAS_WIDTH / 2 - 200, CANVAS_HEIGHT)
  ctx.lineTo(CANVAS_WIDTH / 2 - 150, 350)
  ctx.stroke()
  ctx.beginPath()
  ctx.moveTo(CANVAS_WIDTH / 2 + 200, CANVAS_HEIGHT)
  ctx.lineTo(CANVAS_WIDTH / 2 + 150, 350)
  ctx.stroke()
  ctx.beginPath()
  ctx.moveTo(CANVAS_WIDTH / 2 - 150, 350)
  ctx.lineTo(CANVAS_WIDTH / 2 + 150, 350)
  ctx.stroke()

  ctx.globalAlpha = 1

  if (env === 'night') {
    drawStadiumLights()
  }
}

function adjustBrightness(hex: string, percent: number): string {
  const num = parseInt(hex.replace('#', ''), 16)
  const r = Math.min(255, Math.max(0, (num >> 16) + percent))
  const g = Math.min(255, Math.max(0, ((num >> 8) & 0x00ff) + percent))
  const b = Math.min(255, Math.max(0, (num & 0x0000ff) + percent))
  return `#${((r << 16) | (g << 8) | b).toString(16).padStart(6, '0')}`
}

function drawStadiumLights() {
  if (!ctx) return
  const lightPositions = [
    { x: 100, y: 50 },
    { x: 300, y: 30 },
    { x: 600, y: 30 },
    { x: 800, y: 50 },
  ]

  for (const light of lightPositions) {
    const gradient = ctx.createRadialGradient(light.x, light.y, 0, light.x, light.y, 200)
    gradient.addColorStop(0, 'rgba(255, 255, 200, 0.15)')
    gradient.addColorStop(1, 'rgba(255, 255, 200, 0)')
    ctx.fillStyle = gradient
    ctx.fillRect(light.x - 200, light.y, 400, 400)

    ctx.fillStyle = '#ffffcc'
    ctx.shadowColor = 'rgba(255, 255, 200, 0.8)'
    ctx.shadowBlur = 15
    ctx.beginPath()
    ctx.arc(light.x, light.y, 8, 0, Math.PI * 2)
    ctx.fill()
    ctx.shadowBlur = 0
  }
}

function drawCloud(x: number, y: number, scale: number) {
  if (!ctx) return
  ctx.beginPath()
  ctx.arc(x, y, 25 * scale, 0, Math.PI * 2)
  ctx.arc(x + 30 * scale, y - 10 * scale, 30 * scale, 0, Math.PI * 2)
  ctx.arc(x + 60 * scale, y, 25 * scale, 0, Math.PI * 2)
  ctx.arc(x + 30 * scale, y + 10 * scale, 20 * scale, 0, Math.PI * 2)
  ctx.fill()
}

function drawGoal() {
  if (!ctx) return

  const env = getEnvironment()
  const left = GOAL.x - GOAL.width / 2
  const right = GOAL.x + GOAL.width / 2
  const top = GOAL.y
  const bottom = GOAL.y + GOAL.height

  const goalBgOpacity = env === 'night' ? 0.5 : 0.3
  ctx.fillStyle = `rgba(0, 0, 0, ${goalBgOpacity})`
  ctx.fillRect(left, top, GOAL.width, GOAL.height)

  if (props.goalPosition && props.gameState.roundResult === 'goal') {
    const glowX = left + props.goalPosition.x * GOAL.width
    const glowY = top + props.goalPosition.y * GOAL.height
    const glowGradient = ctx.createRadialGradient(glowX, glowY, 0, glowX, glowY, 80)
    glowGradient.addColorStop(0, 'rgba(255, 215, 0, 0.8)')
    glowGradient.addColorStop(0.5, 'rgba(255, 215, 0, 0.3)')
    glowGradient.addColorStop(1, 'rgba(255, 215, 0, 0)')
    ctx.fillStyle = glowGradient
    ctx.fillRect(left - 50, top - 50, GOAL.width + 100, GOAL.height + 100)
  }

  const netOpacity = env === 'night' ? 0.2 : 0.3
  ctx.strokeStyle = `rgba(255, 255, 255, ${netOpacity})`
  ctx.lineWidth = 1
  const netSize = 15
  for (let i = 0; i <= GOAL.width; i += netSize) {
    ctx.beginPath()
    ctx.moveTo(left + i, top)
    const depthX = i * 0.15
    ctx.lineTo(left + i + depthX - GOAL.width * 0.075, top + 60)
    ctx.stroke()
  }
  for (let i = 0; i <= GOAL.height; i += netSize) {
    ctx.beginPath()
    ctx.moveTo(left, top + i)
    ctx.lineTo(left - 20, top + i + 20)
    ctx.stroke()
    ctx.beginPath()
    ctx.moveTo(right, top + i)
    ctx.lineTo(right + 20, top + i + 20)
    ctx.stroke()
  }
  for (let i = 0; i <= GOAL.width; i += netSize) {
    ctx.beginPath()
    ctx.moveTo(left + i, top + GOAL.height)
    ctx.lineTo(left + i - 10, top + GOAL.height + 15)
    ctx.stroke()
  }

  ctx.fillStyle = COLORS.goalPost
  ctx.shadowColor = 'rgba(0, 0, 0, 0.3)'
  ctx.shadowBlur = 10

  ctx.beginPath()
  ctx.roundRect(left - GOAL.postWidth / 2, top - 5, GOAL.postWidth, GOAL.height + 10, 4)
  ctx.fill()

  ctx.beginPath()
  ctx.roundRect(right - GOAL.postWidth / 2, top - 5, GOAL.postWidth, GOAL.height + 10, 4)
  ctx.fill()

  ctx.beginPath()
  ctx.roundRect(left - 5, top - GOAL.postWidth / 2, GOAL.width + 10, GOAL.postWidth, 4)
  ctx.fill()

  ctx.shadowBlur = 0
}

function drawGoalkeeper() {
  if (!ctx) return

  const gk = props.goalkeeper
  const gkWidth = GOALKEEPER.width
  const gkHeight = gk.height

  let x = gk.x
  let y = gk.y
  let rotation = 0
  let scaleY = 1

  if (gk.diveDirection && gk.diveProgress > 0) {
    const diveOffset = gk.diveProgress * 20
    if (gk.diveDirection === 'left') {
      x -= diveOffset
      rotation = -gk.diveProgress * 0.8
    } else if (gk.diveDirection === 'right') {
      x += diveOffset
      rotation = gk.diveProgress * 0.8
    }
    scaleY = 1 - gk.diveProgress * 0.2
  }

  const jumpOffset = gk.diveProgress > 0.3 ? gk.diveProgress * 40 : 0
  y -= jumpOffset

  ctx.save()
  ctx.translate(x, y)
  ctx.rotate(rotation)
  ctx.scale(1, scaleY)

  ctx.fillStyle = 'rgba(0, 0, 0, 0.2)'
  ctx.beginPath()
  ctx.ellipse(0, gkHeight / 2 + 5 + jumpOffset, gkWidth / 2, 8, 0, 0, Math.PI * 2)
  ctx.fill()

  ctx.fillStyle = '#e8b89d'
  ctx.beginPath()
  ctx.arc(0, -gkHeight / 2 + 15, 14, 0, Math.PI * 2)
  ctx.fill()

  ctx.fillStyle = '#4a3728'
  ctx.beginPath()
  ctx.arc(0, -gkHeight / 2 + 10, 13, Math.PI, Math.PI * 2)
  ctx.fill()

  if (gk.saved) {
    ctx.fillStyle = '#ffffff'
    ctx.font = 'bold 10px sans-serif'
    ctx.textAlign = 'center'
    ctx.fillText('◕ ◕', 0, -gkHeight / 2 + 17)
  } else {
    ctx.fillStyle = '#333'
    ctx.beginPath()
    ctx.arc(-5, -gkHeight / 2 + 14, 2, 0, Math.PI * 2)
    ctx.arc(5, -gkHeight / 2 + 14, 2, 0, Math.PI * 2)
    ctx.fill()
  }

  ctx.fillStyle = COLORS.goalkeeper
  ctx.beginPath()
  ctx.roundRect(-gkWidth / 2 + 5, -gkHeight / 2 + 28, gkWidth - 10, gkHeight * 0.45, 6)
  ctx.fill()

  ctx.fillStyle = '#ffd700'
  ctx.beginPath()
  ctx.arc(0, -gkHeight / 2 + 50, 4, 0, Math.PI * 2)
  ctx.fill()

  ctx.fillStyle = COLORS.goalkeeperShorts
  ctx.beginPath()
  ctx.roundRect(-gkWidth / 2 + 8, -gkHeight / 2 + 28 + gkHeight * 0.42, gkWidth - 16, gkHeight * 0.2, 3)
  ctx.fill()

  ctx.fillStyle = COLORS.goalkeeper
  if (gk.diveDirection === 'left') {
    ctx.fillRect(-gkWidth / 2 - 15, -gkHeight / 2 + 35, 20, 10)
    ctx.fillRect(gkWidth / 2 - 5, -gkHeight / 2 + 40, 10, gkHeight * 0.3)
  } else if (gk.diveDirection === 'right') {
    ctx.fillRect(-gkWidth / 2 - 5, -gkHeight / 2 + 40, 10, gkHeight * 0.3)
    ctx.fillRect(gkWidth / 2 - 5, -gkHeight / 2 + 35, 20, 10)
  } else {
    ctx.fillRect(-gkWidth / 2 - 5, -gkHeight / 2 + 40, 10, gkHeight * 0.3)
    ctx.fillRect(gkWidth / 2 - 5, -gkHeight / 2 + 40, 10, gkHeight * 0.3)
  }

  ctx.fillStyle = COLORS.goalkeeper
  ctx.fillRect(-gkWidth / 2 + 8, -gkHeight * 0.35, 10, gkHeight * 0.3)
  ctx.fillRect(gkWidth / 2 - 18, -gkHeight * 0.35, 10, gkHeight * 0.3)

  ctx.fillStyle = '#1a1a1a'
  ctx.fillRect(-gkWidth / 2 + 8, -8, 10, 10)
  ctx.fillRect(gkWidth / 2 - 18, -8, 10, 10)

  ctx.restore()
}

function drawWallPlayer(player: WallPlayer, index: number) {
  if (!ctx) return

  const time = props.animationTime
  const jumpT = props.gameState.isShooting
    ? Math.max(0, Math.sin((time - 30 + player.jumpTiming) * 0.08))
    : 0
  const jumpOffset = jumpT * player.jumpHeight

  const x = player.x + player.sideOffset
  const y = player.y - jumpOffset
  const w = player.width
  const h = player.baseHeight

  ctx.fillStyle = 'rgba(0, 0, 0, 0.2)'
  ctx.beginPath()
  ctx.ellipse(x + w / 2, player.y + 5, w / 2, 8, 0, 0, Math.PI * 2)
  ctx.fill()

  ctx.fillStyle = COLORS.wallPlayerSkin
  ctx.beginPath()
  ctx.arc(x + w / 2, y - h + 15, 14, 0, Math.PI * 2)
  ctx.fill()

  ctx.fillStyle = '#2a1a0a'
  ctx.beginPath()
  ctx.arc(x + w / 2, y - h + 10, 13, Math.PI, Math.PI * 2)
  ctx.fill()

  ctx.fillStyle = COLORS.wallPlayer
  ctx.beginPath()
  ctx.roundRect(x + 5, y - h + 28, w - 10, h * 0.45, 6)
  ctx.fill()

  ctx.fillStyle = COLORS.wallShorts
  ctx.beginPath()
  ctx.roundRect(x + 8, y - h + 28 + h * 0.42, w - 16, h * 0.2, 3)
  ctx.fill()

  ctx.fillStyle = COLORS.wallPlayer
  ctx.fillRect(x + 8, y - h * 0.35, 10, h * 0.3)
  ctx.fillRect(x + w - 18, y - h * 0.35, 10, h * 0.3)

  ctx.fillStyle = '#333'
  ctx.fillRect(x + 8, y - 8, 10, 10)
  ctx.fillRect(x + w - 18, y - 8, 10, 10)

  if (props.gameState.isShooting) {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.9)'
    ctx.fillRect(x + w / 2 - 12, y - h + 12, 24, 5)
  }

  ctx.fillStyle = '#ffffff'
  ctx.font = 'bold 12px sans-serif'
  ctx.textAlign = 'center'
  ctx.fillText(String(index + 1), x + w / 2, y - h + 55)
}

function drawWall() {
  props.wallPlayers.forEach((player, index) => {
    drawWallPlayer(player, index)
  })
}

function drawBall() {
  if (!ctx) return

  const env = getEnvironment()
  const { px, py, scale } = project3D(props.ball.x, props.ball.y, props.ball.z)
  const radius = 14 * scale

  if (props.ball.trail.length > 1) {
    for (let i = 0; i < props.ball.trail.length - 1; i++) {
      const t = props.ball.trail[i]
      const { px: tx, py: ty, scale: ts } = project3D(t.x, t.y, t.z)
      const alpha = (i / props.ball.trail.length) * (env === 'night' ? 0.6 : 0.4)
      ctx.fillStyle = `rgba(255, 200, 100, ${alpha})`
      ctx.beginPath()
      ctx.arc(tx, ty, 8 * ts, 0, Math.PI * 2)
      ctx.fill()
    }
  }

  ctx.fillStyle = 'rgba(0, 0, 0, 0.3)'
  const shadowScale = Math.max(0.3, 1 - props.ball.z * 0.15)
  ctx.beginPath()
  ctx.ellipse(px, py + props.ball.z * 20 * scale, radius * shadowScale, radius * 0.4 * shadowScale, 0, 0, Math.PI * 2)
  ctx.fill()

  const gradient = ctx.createRadialGradient(px - radius * 0.3, py - radius * 0.3, 0, px, py, radius)
  gradient.addColorStop(0, '#ffffff')
  gradient.addColorStop(0.7, '#f0f0f0')
  gradient.addColorStop(1, '#cccccc')
  ctx.fillStyle = gradient
  ctx.beginPath()
  ctx.arc(px, py, radius, 0, Math.PI * 2)
  ctx.fill()

  ctx.strokeStyle = COLORS.ballPattern
  ctx.lineWidth = 1.5
  const rotation = props.animationTime * (props.ball.active ? 0.1 : 0)

  const pentagonPoints = 5
  for (let p = 0; p < pentagonPoints; p++) {
    const angle = (p * 2 * Math.PI) / pentagonPoints + rotation
    const x1 = px + Math.cos(angle) * radius * 0.5
    const y1 = py + Math.sin(angle) * radius * 0.5
    const angle2 = ((p + 1) * 2 * Math.PI) / pentagonPoints + rotation
    const x2 = px + Math.cos(angle2) * radius * 0.5
    const y2 = py + Math.sin(angle2) * radius * 0.5

    ctx.beginPath()
    ctx.moveTo(x1, y1)
    ctx.lineTo(x2, y2)
    ctx.stroke()

    ctx.beginPath()
    ctx.moveTo(x1, y1)
    ctx.lineTo(px + Math.cos(angle) * radius, py + Math.sin(angle) * radius)
    ctx.stroke()
  }

  ctx.fillStyle = COLORS.ballPattern
  ctx.beginPath()
  ctx.arc(px, py, radius * 0.2, 0, Math.PI * 2)
  ctx.fill()
}

function drawAimLine() {
  if (!ctx || props.gameState.isShooting) return

  const startX = BALL_START.x
  const startY = BALL_START.y
  const sceneAngle = props.currentScene?.angle ?? 0
  const angleRad = ((props.shotConfig.angle + sceneAngle) * Math.PI) / 180

  const env = getEnvironment()
  const lineOpacity = env === 'night' ? 0.6 : 0.4
  ctx.strokeStyle = `rgba(255, 255, 255, ${lineOpacity})`
  ctx.lineWidth = 2
  ctx.setLineDash([10, 10])

  ctx.beginPath()
  ctx.moveTo(startX, startY)

  const endX = startX + Math.sin(angleRad) * 400
  const endY = startY - Math.cos(angleRad) * 400
  ctx.lineTo(endX, endY)
  ctx.stroke()

  ctx.setLineDash([])

  const arrowSize = 12
  const arrowAngle = Math.atan2(endY - startY, endX - startX)
  ctx.fillStyle = `rgba(255, 255, 255, ${env === 'night' ? 0.8 : 0.6})`
  ctx.beginPath()
  ctx.moveTo(endX, endY)
  ctx.lineTo(
    endX - arrowSize * Math.cos(arrowAngle - Math.PI / 6),
    endY - arrowSize * Math.sin(arrowAngle - Math.PI / 6),
  )
  ctx.lineTo(
    endX - arrowSize * Math.cos(arrowAngle + Math.PI / 6),
    endY - arrowSize * Math.sin(arrowAngle + Math.PI / 6),
  )
  ctx.closePath()
  ctx.fill()
}

function drawPenaltySpot() {
  if (!ctx) return

  ctx.fillStyle = COLORS.line
  ctx.beginPath()
  ctx.arc(BALL_START.x, BALL_START.y + 5, 6, 0, Math.PI * 2)
  ctx.fill()
}

function render() {
  if (!ctx || !canvasRef.value) return

  ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT)

  drawBackground()
  drawGoal()
  drawGoalkeeper()
  drawPenaltySpot()
  drawAimLine()
  drawWall()
  drawBall()
}

function gameLoop() {
  render()
  animationFrameId = requestAnimationFrame(gameLoop)
}

onMounted(() => {
  if (canvasRef.value) {
    ctx = canvasRef.value.getContext('2d')
    gameLoop()
  }
})

onUnmounted(() => {
  if (animationFrameId) {
    cancelAnimationFrame(animationFrameId)
  }
})

watch(
  () => [props.ball, props.animationTime, props.gameState, props.goalPosition, props.goalkeeper, props.currentScene],
  () => {
  },
  { deep: true },
)
</script>

<template>
  <div class="relative w-full h-full flex items-center justify-center">
    <canvas
      ref="canvasRef"
      :width="CANVAS_WIDTH"
      :height="CANVAS_HEIGHT"
      class="max-w-full max-h-full rounded-xl shadow-2xl border-4 border-white/20"
      style="image-rendering: auto;"
    />
  </div>
</template>
