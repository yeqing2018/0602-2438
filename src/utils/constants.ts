export type FootType = 'inside' | 'outside' | 'instep'

export interface ShotConfig {
  angle: number
  spin: number
  footType: FootType
}

export interface BallState {
  x: number
  y: number
  z: number
  vx: number
  vy: number
  vz: number
  spinX: number
  spinY: number
  active: boolean
  trail: { x: number; y: number; z: number }[]
}

export interface GameState {
  currentRound: number
  totalScore: number
  roundResult: 'pending' | 'goal' | 'miss'
  isShooting: boolean
  showResult: boolean
  lastScore: number
}

export interface WallPlayer {
  x: number
  y: number
  width: number
  height: number
}

export const CANVAS_WIDTH = 900
export const CANVAS_HEIGHT = 600

export const GOAL = {
  x: CANVAS_WIDTH / 2,
  y: 80,
  width: 300,
  height: 140,
  postWidth: 8,
}

export const BALL_START = {
  x: CANVAS_WIDTH / 2,
  y: CANVAS_HEIGHT - 80,
  z: 0,
}

export const WALL = {
  y: 320,
  playerWidth: 45,
  playerHeight: 90,
  playerCount: 5,
  jumpHeight: 30,
}

export const PHYSICS = {
  gravity: 0.35,
  airResistance: 0.995,
  spinFactor: 0.008,
  initialSpeedY: 14,
  initialSpeedZ: 8,
}

export const COLORS = {
  grassLight: '#3d7c33',
  grassDark: '#2d5a27',
  skyTop: '#87ceeb',
  skyBottom: '#b0e0e6',
  goalPost: '#ffffff',
  goalNet: 'rgba(255, 255, 255, 0.3)',
  ball: '#ffffff',
  ballPattern: '#1a1a1a',
  wallPlayer: '#1e3a5f',
  wallPlayerSkin: '#e8b89d',
  wallShorts: '#ffffff',
  line: '#ffffff',
}
