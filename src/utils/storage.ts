import type { LeaderboardEntry } from './constants'

const LEADERBOARD_KEY = 'freekick_leaderboard'
const PLAYER_KEY = 'freekick_selected_player'

export function saveLeaderboard(entries: LeaderboardEntry[]): void {
  try {
    localStorage.setItem(LEADERBOARD_KEY, JSON.stringify(entries))
  } catch (e) {
    console.error('Failed to save leaderboard:', e)
  }
}

export function loadLeaderboard(): LeaderboardEntry[] {
  try {
    const data = localStorage.getItem(LEADERBOARD_KEY)
    if (data) {
      return JSON.parse(data)
    }
  } catch (e) {
    console.error('Failed to load leaderboard:', e)
  }
  return []
}

export function addLeaderboardEntry(entry: LeaderboardEntry): LeaderboardEntry[] {
  const entries = loadLeaderboard()
  entries.push(entry)
  entries.sort((a, b) => b.score - a.score)
  const top100 = entries.slice(0, 100)
  saveLeaderboard(top100)
  return top100
}

export function getLeaderboardByMode(mode: LeaderboardEntry['mode']): LeaderboardEntry[] {
  const entries = loadLeaderboard()
  return entries
    .filter(e => e.mode === mode)
    .sort((a, b) => b.score - a.score)
    .slice(0, 20)
}

export function saveSelectedPlayer(playerId: string): void {
  try {
    localStorage.setItem(PLAYER_KEY, playerId)
  } catch (e) {
    console.error('Failed to save player:', e)
  }
}

export function loadSelectedPlayer(): string | null {
  try {
    return localStorage.getItem(PLAYER_KEY)
  } catch (e) {
    console.error('Failed to load player:', e)
  }
  return null
}

export function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substring(2, 8)
}
