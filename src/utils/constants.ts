export type FootType = 'inside' | 'outside' | 'instep'
export type ShotType = 'curve' | 'knuckle' | 'dip' | 'power'
export type SceneDifficulty = 'easy' | 'medium' | 'hard' | 'legendary'
export type MatchMoment = 'normal' | 'important' | 'last_minute' | 'penalty_shootout'
export type Environment = 'day' | 'sunset' | 'night'
export type GameMode = 'quick' | 'training' | 'competition' | 'challenge' | 'free' | 'versus'

export interface PlayerAttributes {
  curve: number
  power: number
  accuracy: number
  mental: number
}

export interface Player {
  id: string
  name: string
  avatar: string
  country: string
  attributes: PlayerAttributes
  description: string
  unlocked: boolean
}

export interface ShotConfig {
  angle: number
  spin: number
  power: number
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
  spinZ: number
  wobble: number
  shotType: ShotType
  active: boolean
  trail: { x: number; y: number; z: number }[]
}

export interface GameState {
  currentRound: number
  totalScore: number
  roundResult: 'pending' | 'goal' | 'miss' | 'saved'
  isShooting: boolean
  showResult: boolean
  lastScore: number
  goals: number
  attempts: number
  mode: GameMode
  currentPlayerId: string | null
  currentSceneId: string | null
}

export interface WallPlayer {
  x: number
  y: number
  width: number
  height: number
  baseHeight: number
  jumpTiming: number
  jumpHeight: number
  sideOffset: number
}

export interface GoalkeeperState {
  x: number
  y: number
  targetX: number
  diveDirection: 'left' | 'right' | 'center' | null
  diveProgress: number
  reactionFrame: number
  hasReacted: boolean
  height: number
  saved: boolean
}

export interface FreeKickScene {
  id: string
  name: string
  description: string
  distance: number
  angle: number
  wallPlayerCount: number
  goalkeeperLevel: number
  difficulty: SceneDifficulty
  matchMoment: MatchMoment
  environment: Environment
  baseScore: number
}

export interface LeaderboardEntry {
  id: string
  playerName: string
  mode: GameMode
  score: number
  goals: number
  attempts: number
  date: string
  playerId: string
}

export interface VersusPlayer {
  id: string
  name: string
  avatar: string
  playerId: string
  score: number
  goals: number
  attempts: number
  isOnline: boolean
  isReady: boolean
}

export interface VersusRoom {
  id: string
  name: string
  players: VersusPlayer[]
  maxPlayers: number
  currentRound: number
  totalRounds: number
  status: 'waiting' | 'playing' | 'finished'
  currentTurn: string
  createdAt: number
}

export type NetworkStatus = 'disconnected' | 'connecting' | 'connected' | 'error'
export type VersusMatchResult = 'win' | 'lose' | 'draw' | null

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

export const GOALKEEPER = {
  baseY: 120,
  width: 40,
  height: 110,
  diveRange: 120,
}

export const PHYSICS = {
  gravity: 0.35,
  airResistance: 0.995,
  spinFactor: 0.008,
  initialSpeedY: 14,
  initialSpeedZ: 8,
  knuckleWobble: 0.4,
  dipFactor: 0.015,
}

export const COLORS = {
  grassLight: '#3d7c33',
  grassDark: '#2d5a27',
  skyTop: '#87ceeb',
  skyBottom: '#b0e0e6',
  sunsetTop: '#ff7e5f',
  sunsetBottom: '#feb47b',
  nightTop: '#0a1628',
  nightBottom: '#1a2a4a',
  goalPost: '#ffffff',
  goalNet: 'rgba(255, 255, 255, 0.3)',
  ball: '#ffffff',
  ballPattern: '#1a1a1a',
  wallPlayer: '#1e3a5f',
  wallPlayerSkin: '#e8b89d',
  wallShorts: '#ffffff',
  goalkeeper: '#22c55e',
  goalkeeperShorts: '#16a34a',
  line: '#ffffff',
}
