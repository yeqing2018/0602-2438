import type { BallState, ShotConfig, WallPlayer, Player, FreeKickScene } from './constants'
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
    spinZ: 0,
    wobble: 0,
    shotType: 'curve',
    active: false,
    trail: [],
  }
}

export function initializeBallVelocity(
  ball: BallState,
  config: ShotConfig,
  player?: Player,
  scene?: FreeKickScene,
): BallState {
  const playerCurve = player?.attributes.curve ?? 80
  const playerPower = player?.attributes.power ?? 80
  const playerAccuracy = player?.attributes.accuracy ?? 80
  const playerMental = player?.attributes.mental ?? 80

  const sceneAngle = scene?.angle ?? 0
  const distanceFactor = scene ? Math.max(0.7, 1 - (scene.distance - 16) * 0.01) : 1

  const accuracyNoise = (1 - playerAccuracy / 100) * (Math.random() - 0.5) * 8
  const mentalFactor = scene?.matchMoment === 'last_minute' ? playerMental / 100 : 1
  const finalAngle = (config.angle + sceneAngle + accuracyNoise) * mentalFactor

  const angleRad = (finalAngle * Math.PI) / 180
  const powerMultiplier = 0.7 + (config.power / 100) * 0.6 + (playerPower / 100) * 0.4
  const baseSpeed = PHYSICS.initialSpeedY * powerMultiplier * distanceFactor
  const verticalSpeed = PHYSICS.initialSpeedZ * powerMultiplier * (0.8 + config.spin / 200)

  let baseVx = Math.sin(angleRad) * baseSpeed
  let baseVy = -Math.cos(angleRad) * baseSpeed
  let baseVz = verticalSpeed

  let spinX = 0
  let spinY = 0
  let spinZ = 0
  let wobble = 0
  let shotType: BallState['shotType'] = 'curve'
  let dragFactor = 1

  const curveFactor = (playerCurve / 100) * (config.spin / 100)

  switch (config.footType) {
    case 'inside':
      spinX = -config.spin * 0.8 * curveFactor
      spinY = config.spin * 0.3 * curveFactor
      spinZ = config.spin * 0.5
      baseVx -= config.spin * 0.02
      baseVz += config.spin * 0.01
      shotType = 'curve'
      break
    case 'outside':
      spinX = config.spin * 0.8 * curveFactor
      spinY = -config.spin * 0.3 * curveFactor
      spinZ = -config.spin * 0.5
      baseVx += config.spin * 0.02
      baseVz += config.spin * 0.01
      shotType = 'curve'
      break
    case 'instep':
      if (config.spin > 60) {
        spinX = config.spin * 0.1
        spinY = config.spin * 0.6
        spinZ = 0
        wobble = (config.spin - 50) * PHYSICS.knuckleWobble * 0.02
        baseVz += config.spin * 0.03
        dragFactor = 1.05
        shotType = 'knuckle'
      } else if (config.spin > 30) {
        spinX = config.spin * 0.15
        spinY = config.spin * 0.8
        spinZ = 0
        baseVz += config.spin * 0.025
        shotType = 'dip'
      } else {
        spinX = config.spin * 0.2
        spinY = config.spin * 0.4
        spinZ = 0
        baseVx *= 1.1
        baseVy *= 1.1
        baseVz *= 0.9
        shotType = 'power'
      }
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
    spinZ,
    wobble,
    shotType,
    active: true,
    trail: [],
  }
}

export function updateBallPhysics(ball: BallState): BallState {
  if (!ball.active) return ball

  const newTrail = [...ball.trail, { x: ball.x, y: ball.y, z: ball.z }]
  if (newTrail.length > 40) newTrail.shift()

  const magnusX = ball.spinX * PHYSICS.spinFactor * ball.vy
  const magnusY = ball.spinY * PHYSICS.spinFactor * ball.vx
  const magnusZ = ball.spinZ * PHYSICS.spinFactor * ball.vx * 0.5
  const lift = ball.spinY * PHYSICS.spinFactor * 0.5

  let wobbleX = 0
  let wobbleZ = 0
  if (ball.shotType === 'knuckle' && ball.wobble > 0) {
    wobbleX = Math.sin(ball.trail.length * 0.5) * ball.wobble
    wobbleZ = Math.cos(ball.trail.length * 0.4) * ball.wobble * 0.5
  }

  let dipEffect = 0
  if (ball.shotType === 'dip' && ball.y < 350) {
    dipEffect = (350 - ball.y) * PHYSICS.dipFactor
  }

  const airResistance = ball.shotType === 'knuckle' ? PHYSICS.airResistance * 0.99 : PHYSICS.airResistance

  let newVx = (ball.vx + magnusX + wobbleX) * airResistance
  let newVy = (ball.vy + magnusY) * airResistance
  let newVz = (ball.vz + lift + magnusZ + wobbleZ - PHYSICS.gravity - dipEffect) * airResistance

  let newX = ball.x + newVx
  let newY = ball.y + newVy
  let newZ = ball.z + newVz

  if (newZ < 0) {
    newZ = 0
    newVz = -newVz * 0.4
    newVx *= 0.6
    newVy *= 0.6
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

export function generateWallPlayers(count: number, sceneAngle: number = 0): WallPlayer[] {
  const players: WallPlayer[] = []
  const totalWidth = count * WALL.playerWidth
  const centerX = 900 / 2 + sceneAngle * 1.5
  const startX = centerX - totalWidth / 2

  for (let i = 0; i < count; i++) {
    const heightVariation = Math.random() * 20 - 10
    const baseHeight = WALL.playerHeight + heightVariation
    players.push({
      x: startX + i * WALL.playerWidth + (Math.random() - 0.5) * 4,
      y: WALL.y,
      width: WALL.playerWidth,
      height: baseHeight,
      baseHeight,
      jumpTiming: Math.random() * 20 - 10,
      jumpHeight: WALL.jumpHeight + Math.random() * 15,
      sideOffset: (Math.random() - 0.5) * 6,
    })
  }
  return players
}

export function checkWallCollision(ball: BallState, players: WallPlayer[], time: number): boolean {
  const ballRadius = 12 + ball.z * 0.05

  for (const player of players) {
    const jumpT = Math.max(0, Math.sin((time - 30 + player.jumpTiming) * 0.08))
    const jumpOffset = jumpT * player.jumpHeight
    const playerTop = player.y - player.height + jumpOffset
    const playerBottom = player.y + jumpOffset
    const playerLeft = player.x + player.sideOffset
    const playerRight = player.x + player.width + player.sideOffset

    if (
      ball.x + ballRadius > playerLeft &&
      ball.x - ballRadius < playerRight &&
      ball.y + ballRadius > playerTop &&
      ball.y - ballRadius < playerBottom &&
      ball.z < 2.5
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
  const atGoalLine = ball.y <= GOAL.y + 15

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
    ball.x < -100 ||
    ball.x > 1000 ||
    ball.y < -100 ||
    ball.y > 750 ||
    (Math.abs(ball.vx) < 0.08 && Math.abs(ball.vy) < 0.08 && ball.z < 0.3 && ball.active && ball.trail.length > 60)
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

export function calculateScore(
  baseScore: number,
  spin: number,
  accuracy: number,
  scene: FreeKickScene,
): number {
  const spinBonus = Math.floor(Math.abs(spin) * 0.5)
  const difficultyMultiplier = {
    easy: 1,
    medium: 1.3,
    hard: 1.7,
    legendary: 2.5,
  }[scene.difficulty]
  const momentBonus = scene.matchMoment === 'last_minute' ? 1.5 : scene.matchMoment === 'important' ? 1.2 : 1

  return Math.floor((baseScore + spinBonus) * difficultyMultiplier * momentBonus)
}
