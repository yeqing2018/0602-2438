import { ref, computed } from 'vue'
import type { LeaderboardEntry, GameMode } from '@/utils/constants'
import { loadLeaderboard, addLeaderboardEntry, generateId, getLeaderboardByMode } from '@/utils/storage'

export function useLeaderboard() {
  const entries = ref<LeaderboardEntry[]>(loadLeaderboard())

  const trainingEntries = computed(() => getLeaderboardByMode('training'))
  const competitionEntries = computed(() => getLeaderboardByMode('competition'))
  const challengeEntries = computed(() => getLeaderboardByMode('challenge'))

  function addEntry(
    playerName: string,
    mode: GameMode,
    score: number,
    goals: number,
    attempts: number,
    playerId: string,
  ): LeaderboardEntry {
    const entry: LeaderboardEntry = {
      id: generateId(),
      playerName,
      mode,
      score,
      goals,
      attempts,
      date: new Date().toLocaleDateString('zh-CN'),
      playerId,
    }
    entries.value = addLeaderboardEntry(entry)
    return entry
  }

  function getEntriesByMode(mode: GameMode): LeaderboardEntry[] {
    return getLeaderboardByMode(mode)
  }

  function getHighScore(mode: GameMode): number {
    const modeEntries = getLeaderboardByMode(mode)
    return modeEntries.length > 0 ? modeEntries[0].score : 0
  }

  return {
    entries,
    trainingEntries,
    competitionEntries,
    challengeEntries,
    addEntry,
    getEntriesByMode,
    getHighScore,
  }
}
