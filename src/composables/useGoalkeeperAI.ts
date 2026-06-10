import { reactive } from 'vue'
import type { GoalkeeperState, BallState, FreeKickScene } from '@/utils/constants'
import { GOAL, GOALKEEPER } from '@/utils/constants'

export function useGoalkeeperAI() {
  const goalkeeper = reactive<GoalkeeperState>({
    x: GOAL.x,
    y: GOALKEEPER.baseY,
    targetX: GOAL.x,
    diveDirection: null,
    diveProgress: 0,
    reactionFrame: 0,
    hasReacted: false,
    height: GOALKEEPER.height,
    saved: false,
  })

  function resetGoalkeeper(level: number = 1) {
    goalkeeper.x = GOAL.x
    goalkeeper.y = GOALKEEPER.baseY
    goalkeeper.targetX = GOAL.x
    goalkeeper.diveDirection = null
    goalkeeper.diveProgress = 0
    goalkeeper.reactionFrame = Math.max(10, 35 - level * 5)
    goalkeeper.hasReacted = false
    goalkeeper.height = GOALKEEPER.height + level * 3
    goalkeeper.saved = false
  }

  function predictBallPosition(ball: BallState): { x: number; y: number } {
    let simX = ball.x
    let simY = ball.y
    let simZ = ball.z
    let simVx = ball.vx
    let simVy = ball.vy
    let simVz = ball.vz

    for (let i = 0; i < 80; i++) {
      simX += simVx
      simY += simVy
      simZ += simVz
      simVz -= 0.35
      simVx *= 0.995
      simVy *= 0.995
      simVz *= 0.995
      if (simY <= GOAL.y + 10) break
    }

    return { x: simX, y: simZ }
  }

  function updateGoalkeeper(ball: BallState, time: number, scene?: FreeKickScene) {
    if (!ball.active) {
      goalkeeper.x = GOAL.x + Math.sin(time * 0.01) * 10
      return
    }

    if (!goalkeeper.hasReacted) {
      goalkeeper.reactionFrame--
      if (goalkeeper.reactionFrame <= 0) {
        goalkeeper.hasReacted = true
        const predicted = predictBallPosition(ball)
        const goalkeeperLevel = scene?.goalkeeperLevel ?? 1
        const accuracy = 0.5 + goalkeeperLevel * 0.1
        const noise = (1 - accuracy) * (Math.random() - 0.5) * 150

        goalkeeper.targetX = predicted.x + noise
        goalkeeper.targetX = Math.max(GOAL.x - GOAL.width / 2 + 30, Math.min(GOAL.x + GOAL.width / 2 - 30, goalkeeper.targetX))

        if (goalkeeper.targetX < goalkeeper.x - 20) {
          goalkeeper.diveDirection = 'left'
        } else if (goalkeeper.targetX > goalkeeper.x + 20) {
          goalkeeper.diveDirection = 'right'
        } else {
          goalkeeper.diveDirection = 'center'
        }
      }
    }

    if (goalkeeper.hasReacted && goalkeeper.diveDirection) {
      goalkeeper.diveProgress = Math.min(1, goalkeeper.diveProgress + 0.04)
      const diveSpeed = 3 + (scene?.goalkeeperLevel ?? 1) * 0.5

      if (goalkeeper.diveDirection === 'left') {
        goalkeeper.x = Math.max(GOAL.x - GOALKEEPER.diveRange, goalkeeper.x - diveSpeed)
      } else if (goalkeeper.diveDirection === 'right') {
        goalkeeper.x = Math.min(GOAL.x + GOALKEEPER.diveRange, goalkeeper.x + diveSpeed)
      }
    }
  }

  function checkGoalkeeperSave(ball: BallState): boolean {
    if (ball.y > GOAL.y + 30) return false
    if (!goalkeeper.hasReacted) return false

    const ballRadius = 12
    const gkRadius = goalkeeper.diveDirection === 'center' ? 45 : 35
    const gkJumpHeight = goalkeeper.diveProgress > 0.3 ? 50 : 30

    const dx = ball.x - goalkeeper.x
    const dz = ball.z * 25 - (gkJumpHeight * goalkeeper.diveProgress)
    const distance = Math.sqrt(dx * dx + dz * dz)

    if (distance < gkRadius + ballRadius && ball.y < GOAL.y + 60) {
      goalkeeper.saved = true
      return true
    }

    return false
  }

  return {
    goalkeeper,
    resetGoalkeeper,
    updateGoalkeeper,
    checkGoalkeeperSave,
  }
}
