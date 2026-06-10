import { reactive, ref } from 'vue'
import type { GameState, ShotConfig, BallState, WallPlayer } from '@/utils/constants'
import { createInitialBall, initializeBallVelocity, updateBallPhysics, generateWallPlayers, checkWallCollision, checkGoal, isBallOutOfBounds } from '@/utils/physics'

export function useGameState() {
  const gameState = reactive<GameState>({
    currentRound: 1,
    totalScore: 0,
    roundResult: 'pending',
    isShooting: false,
    showResult: false,
    lastScore: 0,
  })

  const shotConfig = reactive<ShotConfig>({
    angle: 0,
    spin: 50,
    footType: 'inside',
  })

  const ball = reactive<BallState>(createInitialBall())
  const wallPlayers = ref<WallPlayer[]>(generateWallPlayers())
  const goalPosition = ref<{ x: number; y: number } | null>(null)
  const animationTime = ref(0)

  function shoot() {
    if (gameState.isShooting) return
    Object.assign(ball, initializeBallVelocity(ball, shotConfig))
    gameState.isShooting = true
    gameState.roundResult = 'pending'
    gameState.showResult = false
    goalPosition.value = null
  }

  function updateGame() {
    animationTime.value++

    if (!gameState.isShooting || !ball.active) return

    Object.assign(ball, updateBallPhysics(ball))

    if (checkWallCollision(ball, wallPlayers.value, animationTime.value)) {
      ball.active = false
      gameState.isShooting = false
      gameState.roundResult = 'miss'
      gameState.showResult = true
      return
    }

    const goalResult = checkGoal(ball)
    if (goalResult.scored) {
      ball.active = false
      gameState.isShooting = false
      gameState.roundResult = 'goal'
      gameState.lastScore = 100 + Math.floor(Math.abs(shotConfig.spin) * 0.5)
      gameState.totalScore += gameState.lastScore
      goalPosition.value = goalResult.position
      gameState.showResult = true
      return
    }

    if (isBallOutOfBounds(ball)) {
      ball.active = false
      gameState.isShooting = false
      gameState.roundResult = 'miss'
      gameState.showResult = true
    }
  }

  function nextRound() {
    gameState.currentRound++
    gameState.roundResult = 'pending'
    gameState.showResult = false
    gameState.isShooting = false
    gameState.lastScore = 0
    goalPosition.value = null
    Object.assign(ball, createInitialBall())
    wallPlayers.value = generateWallPlayers()
  }

  function resetGame() {
    gameState.currentRound = 1
    gameState.totalScore = 0
    gameState.roundResult = 'pending'
    gameState.showResult = false
    gameState.isShooting = false
    gameState.lastScore = 0
    goalPosition.value = null
    shotConfig.angle = 0
    shotConfig.spin = 50
    shotConfig.footType = 'inside'
    Object.assign(ball, createInitialBall())
    wallPlayers.value = generateWallPlayers()
  }

  return {
    gameState,
    shotConfig,
    ball,
    wallPlayers,
    goalPosition,
    animationTime,
    shoot,
    updateGame,
    nextRound,
    resetGame,
  }
}
