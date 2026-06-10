import type { BallState, ShotConfig, WallPlayer } from './constants'
import { BALL_START, GOAL, PHYSICS, WALL } from './constants'

export function createInitialBall(): BallState {
  return {
    x: BALL_START.x,
    y: BALL_START.y,
    z: BALL_START.z,
    vx: 0,
    vy: 0,
    vz: 0,
    spinX: 0,
    spinY: 0,
    active: false,
    trail: [],
  }
}

export function initializeBallVelocity(ball: BallState, config: ShotConfig): BallState {
  const angleRad = (config.angle * Math.PI) / 180
  const speed = PHYSICS.initialSpeedY
  const verticalSpeed = PHYSICS.initialSpeedZ

  let baseVx = Math.sin(angleRad) * speed
  let baseVy = -Math.cos(angleRad) * speed
  let baseVz = verticalSpeed

  let spinX = 0
  let spinY = 0

  switch (config.footType) {
    case 'inside':
      spinX = -config.spin * 0.8
      spinY = config.spin * 0.3
      baseVx -= config.spin * 0.02
      baseVz += config.spin * 0.01
      break
    case 'outside':
      spinX = config.spin * 0.8
      spinY = -config.spin * 0.3
      baseVx += config.spin * 0.02
      baseVz += config.spin * 0.01
      break
    case 'instep':
      spinX = config.spin * 0.2
      spinY = config.spin * 0.6
      baseVz += config.spin * 0.03
      break
  }

  return {
    ...ball,
    x: BALL_START.x,
    y: BALL_START.y,
    z: BALL_START.z,
    vx: baseVx,
    vy: baseVy,
    vz: baseVz,
    spinX,
    spinY,
    active: true,
    trail: [],
  }
}

export function updateBallPhysics(ball: BallState): BallState {
  if (!ball.active) return ball

  const newTrail = [...ball.trail, { x: ball.x, y: ball.y, z: ball.z }]
  if (newTrail.length > 30) newTrail.shift()

  const magnusX = ball.spinX * PHYSICS.spinFactor * ball.vy
  const magnusY = ball.spinY * PHYSICS.spinFactor * ball.vx
  const lift = ball.spinY * PHYSICS.spinFactor * 0.5

  let newVx = (ball.vx + magnusX) * PHYSICS.airResistance
  let newVy = (ball.vy + magnusY) * PHYSICS.airResistance
  let newVz = (ball.vz + lift - PHYSICS.gravity) * PHYSICS.airResistance

  let newX = ball.x + newVx
  let newY = ball.y + newVy
  let newZ = ball.z + newVz

  if (newZ < 0) {
    newZ = 0
    newVz = -newVz * 0.5
    newVx *= 0.7
    newVy *= 0.7
  }

  return {
    ...ball,
    x: newX,
    y: newY,
    z: newZ,
    vx: newVx,
    vy: newVy,
    vz: newVz,
    trail: newTrail,
  }
}

export function generateWallPlayers(): WallPlayer[] {
  const players: WallPlayer[] = []
  const totalWidth = WALL.playerCount * WALL.playerWidth
  const startX = (900 - totalWidth) / 2

  for (let i = 0; i < WALL.playerCount; i++) {
    players.push({
      x: startX + i * WALL.playerWidth,
      y: WALL.y,
      width: WALL.playerWidth,
      height: WALL.playerHeight,
    })
  }
  return players
}

export function checkWallCollision(ball: BallState, players: WallPlayer[], time: number): boolean {
  const ballRadius = 12 + ball.z * 0.05
  const jumpOffset = Math.max(0, Math.sin((time - 30) * 0.08) * WALL.jumpHeight)

  for (const player of players) {
    const playerTop = player.y - player.height + jumpOffset
    const playerBottom = player.y + jumpOffset
    const playerLeft = player.x
    const playerRight = player.x + player.width

    if (
      ball.x + ballRadius > playerLeft &&
      ball.x - ballRadius < playerRight &&
      ball.y + ballRadius > playerTop &&
      ball.y - ballRadius < playerBottom &&
      ball.z < 2.2
    ) {
      return true
    }
  }
  return false
}

export function checkGoal(ball: BallState): { scored: boolean; position: { x: number; y: number } | null } {
  const goalLeft = GOAL.x - GOAL.width / 2
  const goalRight = GOAL.x + GOAL.width / 2
  const goalTop = GOAL.y
  const goalBottom = GOAL.y + GOAL.height
  const ballRadius = 10

  const inGoalX = ball.x > goalLeft + ballRadius && ball.x < goalRight - ballRadius
  const inGoalY = ball.y > goalTop && ball.y < goalBottom
  const atGoalLine = ball.y <= GOAL.y + 10

  if (inGoalX && inGoalY && atGoalLine) {
    const relX = (ball.x - goalLeft) / GOAL.width
    const relY = (ball.y - goalTop) / GOAL.height
    return {
      scored: true,
      position: { x: relX, y: relY },
    }
  }

  return { scored: false, position: null }
}

export function isBallOutOfBounds(ball: BallState): boolean {
  return (
    ball.x < -50 ||
    ball.x > 950 ||
    ball.y < -50 ||
    ball.y > 700 ||
    (Math.abs(ball.vx) < 0.1 && Math.abs(ball.vy) < 0.1 && ball.z < 0.5 && ball.active)
  )
}

export function project3D(x: number, y: number, z: number): { px: number; py: number; scale: number } {
  const perspective = 600
  const depth = y + 200
  const scale = perspective / (perspective + depth * 0.3 + z * 20)
  const centerX = 900 / 2
  const centerY = 200
  const px = centerX + (x - centerX) * scale
  const py = centerY + (y - centerY) * scale * 0.8 - z * 25 * scale
  return { px, py, scale }
}
