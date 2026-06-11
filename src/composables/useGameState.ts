import { reactive, ref, computed } from 'vue'
import type { GameState, ShotConfig, BallState, WallPlayer, GoalkeeperState, GameMode } from '@/utils/constants'
import { createInitialBall, initializeBallVelocity, updateBallPhysics, generateWallPlayers, checkWallCollision, checkGoal, isBallOutOfBounds, calculateScore } from '@/utils/physics'
import { useGoalkeeperAI } from './useGoalkeeperAI'
import { getPlayerById } from '@/data/players'
import { getSceneById as _getSceneById, getRandomScenes, TRAINING_SCENES, COMPETITION_SCENES, CHALLENGE_SCENES, SCENES } from '@/data/scenes'
import type { Player, FreeKickScene } from '@/utils/constants'

export function useGameState() {
  const { goalkeeper, resetGoalkeeper, updateGoalkeeper, checkGoalkeeperSave } = useGoalkeeperAI()

  const gameState = reactive<GameState>({
    currentRound: 1,
    totalScore: 0,
    roundResult: 'pending',
    isShooting: false,
    showResult: false,
    lastScore: 0,
    goals: 0,
    attempts: 0,
    mode: 'quick',
    currentPlayerId: 'player_1',
    currentSceneId: 'scene_1',
  })

  const shotConfig = reactive<ShotConfig>({
    angle: 0,
    spin: 50,
    power: 70,
    footType: 'inside',
  })

  const ball = reactive<BallState>(createInitialBall())
  const wallPlayers = ref<WallPlayer[]>([])
  const goalPosition = ref<{ x: number; y: number } | null>(null)
  const animationTime = ref(0)
  const sceneList = ref<FreeKickScene[]>([])
  const currentSceneIndex = ref(0)

  const currentPlayer = computed<Player | undefined>(() => {
    return gameState.currentPlayerId ? getPlayerById(gameState.currentPlayerId) : undefined
  })

  const currentScene = computed<FreeKickScene | undefined>(() => {
    return gameState.currentSceneId ? _getSceneById(gameState.currentSceneId) : undefined
  })

  function initSceneList(mode: GameMode) {
    switch (mode) {
      case 'training':
        sceneList.value = getRandomScenes(5, TRAINING_SCENES)
        break
      case 'competition':
        sceneList.value = getRandomScenes(8, COMPETITION_SCENES)
        break
      case 'challenge':
        sceneList.value = getRandomScenes(10, CHALLENGE_SCENES)
        break
      case 'versus':
        sceneList.value = getRandomScenes(5, COMPETITION_SCENES)
        break
      case 'quick':
      case 'free':
      default:
        sceneList.value = getRandomScenes(5, SCENES)
        break
    }
    currentSceneIndex.value = 0
    if (sceneList.value.length > 0) {
      gameState.currentSceneId = sceneList.value[0].id
    }
  }

  function setupScene() {
    const scene = currentScene.value
    wallPlayers.value = generateWallPlayers(
      scene?.wallPlayerCount ?? 5,
      scene?.angle ?? 0,
    )
    resetGoalkeeper(scene?.goalkeeperLevel ?? 1)
  }

  function shoot() {
    if (gameState.isShooting) return

    const player = currentPlayer.value
    const scene = currentScene.value

    Object.assign(ball, initializeBallVelocity(ball, shotConfig, player, scene))
    gameState.isShooting = true
    gameState.roundResult = 'pending'
    gameState.showResult = false
    goalPosition.value = null
    gameState.attempts++
    animationTime.value = 0
  }

  function updateGame() {
    animationTime.value++

    updateGoalkeeper(ball, animationTime.value, currentScene.value)

    if (!gameState.isShooting || !ball.active) return

    Object.assign(ball, updateBallPhysics(ball))

    if (checkWallCollision(ball, wallPlayers.value, animationTime.value)) {
      ball.active = false
      gameState.isShooting = false
      gameState.roundResult = 'miss'
      gameState.showResult = true
      return
    }

    if (checkGoalkeeperSave(ball)) {
      ball.active = false
      gameState.isShooting = false
      gameState.roundResult = 'saved'
      gameState.showResult = true
      return
    }

    const goalResult = checkGoal(ball)
    if (goalResult.scored) {
      ball.active = false
      gameState.isShooting = false
      gameState.roundResult = 'goal'
      gameState.goals++

      const scene = currentScene.value
      if (scene) {
        gameState.lastScore = calculateScore(
          scene.baseScore,
          shotConfig.spin,
          shotConfig.power,
          scene,
        )
      } else {
        gameState.lastScore = 100 + Math.floor(Math.abs(shotConfig.spin) * 0.5)
      }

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
    if (gameState.mode !== 'quick') {
      currentSceneIndex.value++
      if (currentSceneIndex.value < sceneList.value.length) {
        gameState.currentSceneId = sceneList.value[currentSceneIndex.value].id
      }
    } else {
      const pool = gameState.mode === 'quick' ? SCENES : sceneList.value
      const randomScene = pool[Math.floor(Math.random() * pool.length)]
      if (randomScene) {
        gameState.currentSceneId = randomScene.id
      }
    }

    gameState.currentRound++
    gameState.roundResult = 'pending'
    gameState.showResult = false
    gameState.isShooting = false
    gameState.lastScore = 0
    goalPosition.value = null
    Object.assign(ball, createInitialBall())
    setupScene()
  }

  function resetGame() {
    gameState.currentRound = 1
    gameState.totalScore = 0
    gameState.roundResult = 'pending'
    gameState.showResult = false
    gameState.isShooting = false
    gameState.lastScore = 0
    gameState.goals = 0
    gameState.attempts = 0
    goalPosition.value = null
    shotConfig.angle = 0
    shotConfig.spin = 50
    shotConfig.power = 70
    shotConfig.footType = 'inside'
    Object.assign(ball, createInitialBall())
    initSceneList(gameState.mode)
    setupScene()
  }

  function setMode(mode: GameMode) {
    gameState.mode = mode
    initSceneList(mode)
    setupScene()
    resetGameStateOnly()
  }

  function resetGameStateOnly() {
    gameState.currentRound = 1
    gameState.totalScore = 0
    gameState.roundResult = 'pending'
    gameState.showResult = false
    gameState.isShooting = false
    gameState.lastScore = 0
    gameState.goals = 0
    gameState.attempts = 0
    goalPosition.value = null
    Object.assign(ball, createInitialBall())
  }

  function setPlayer(playerId: string) {
    gameState.currentPlayerId = playerId
  }

  function setScene(sceneId: string) {
    gameState.currentSceneId = sceneId
    setupScene()
  }

  setupScene()

  return {
    gameState,
    shotConfig,
    ball,
    wallPlayers,
    goalkeeper,
    goalPosition,
    animationTime,
    currentPlayer,
    currentScene,
    sceneList,
    currentSceneIndex,
    shoot,
    updateGame,
    nextRound,
    resetGame,
    setMode,
    setPlayer,
    setScene,
  }
}
