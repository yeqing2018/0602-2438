import { ref, reactive, computed, onUnmounted } from 'vue'
import type { VersusPlayer, VersusRoom, NetworkStatus, VersusMatchResult, GameMode } from '@/utils/constants'
import { generateId } from '@/utils/storage'
import { getPlayerById } from '@/data/players'

const CHANNEL_PREFIX = 'freekick_versus_'
const ROOM_STORAGE_KEY = 'freekick_rooms'

type MessageType =
  | 'join_room'
  | 'leave_room'
  | 'player_update'
  | 'start_game'
  | 'shot_result'
  | 'next_turn'
  | 'round_complete'
  | 'game_over'
  | 'chat'
  | 'ping'
  | 'pong'

interface VersusMessage {
  type: MessageType
  roomId: string
  playerId: string
  data: any
  timestamp: number
}

export function useVersus() {
  const networkStatus = ref<NetworkStatus>('disconnected')
  const currentRoom = ref<VersusRoom | null>(null)
  const localPlayerId = ref<string>('')
  const matchResult = ref<VersusMatchResult>(null)
  const chatMessages = ref<{ playerName: string; message: string; time: string }[]>([])

  let channel: BroadcastChannel | null = null
  let pingInterval: number | null = null

  const isHost = computed(() => {
    if (!currentRoom.value || currentRoom.value.players.length === 0) return false
    return currentRoom.value.players[0].id === localPlayerId.value
  })

  const currentTurnPlayer = computed(() => {
    if (!currentRoom.value) return null
    return currentRoom.value.players.find(p => p.id === currentRoom.value!.currentTurn) || null
  })

  const isMyTurn = computed(() => {
    return currentTurnPlayer.value?.id === localPlayerId.value
  })

  const localPlayer = computed(() => {
    if (!currentRoom.value) return null
    return currentRoom.value.players.find(p => p.id === localPlayerId.value) || null
  })

  const opponentPlayer = computed(() => {
    if (!currentRoom.value) return null
    return currentRoom.value.players.find(p => p.id !== localPlayerId.value) || null
  })

  function _saveRoom(room: VersusRoom) {
    try {
      const rooms = _loadRooms()
      const idx = rooms.findIndex(r => r.id === room.id)
      if (idx >= 0) {
        rooms[idx] = room
      } else {
        rooms.push(room)
      }
      localStorage.setItem(ROOM_STORAGE_KEY, JSON.stringify(rooms))
    } catch (e) {
      console.error('Failed to save room:', e)
    }
  }

  function _loadRooms(): VersusRoom[] {
    try {
      const data = localStorage.getItem(ROOM_STORAGE_KEY)
      if (data) {
        return JSON.parse(data)
      }
    } catch (e) {
      console.error('Failed to load rooms:', e)
    }
    return []
  }

  function _removeRoom(roomId: string) {
    try {
      const rooms = _loadRooms().filter(r => r.id !== roomId)
      localStorage.setItem(ROOM_STORAGE_KEY, JSON.stringify(rooms))
    } catch (e) {
      console.error('Failed to remove room:', e)
    }
  }

  function _sendMessage(type: MessageType, data: any = {}) {
    if (!channel || !currentRoom.value) return
    const msg: VersusMessage = {
      type,
      roomId: currentRoom.value.id,
      playerId: localPlayerId.value,
      data,
      timestamp: Date.now(),
    }
    channel.postMessage(msg)
  }

  function _handleMessage(event: MessageEvent) {
    const msg = event.data as VersusMessage
    if (!currentRoom.value || msg.roomId !== currentRoom.value.id) return
    if (msg.playerId === localPlayerId.value) return

    switch (msg.type) {
      case 'join_room':
        _onPlayerJoin(msg.data.player)
        break
      case 'leave_room':
        _onPlayerLeave(msg.playerId)
        break
      case 'player_update':
        _onPlayerUpdate(msg.data.player)
        break
      case 'start_game':
        _onGameStart()
        break
      case 'shot_result':
        _onShotResult(msg.data)
        break
      case 'next_turn':
        _onNextTurn(msg.data.nextPlayerId)
        break
      case 'game_over':
        _onGameOver()
        break
      case 'chat':
        _onChat(msg.data)
        break
      case 'ping':
        _sendMessage('pong', {})
        break
    }
  }

  function _onPlayerJoin(player: VersusPlayer) {
    if (!currentRoom.value) return
    const exists = currentRoom.value.players.find(p => p.id === player.id)
    if (!exists && currentRoom.value.players.length < currentRoom.value.maxPlayers) {
      currentRoom.value.players.push(player)
      _saveRoom(currentRoom.value)
    }
  }

  function _onPlayerLeave(playerId: string) {
    if (!currentRoom.value) return
    currentRoom.value.players = currentRoom.value.players.filter(p => p.id !== playerId)
    _saveRoom(currentRoom.value)
  }

  function _onPlayerUpdate(player: VersusPlayer) {
    if (!currentRoom.value) return
    const idx = currentRoom.value.players.findIndex(p => p.id === player.id)
    if (idx >= 0) {
      currentRoom.value.players[idx] = { ...currentRoom.value.players[idx], ...player }
      _saveRoom(currentRoom.value)
    }
  }

  function _onGameStart() {
    if (!currentRoom.value) return
    currentRoom.value.status = 'playing'
    currentRoom.value.currentRound = 1
    if (currentRoom.value.players.length > 0) {
      currentRoom.value.currentTurn = currentRoom.value.players[0].id
    }
    _saveRoom(currentRoom.value)
  }

  function _onShotResult(data: { playerId: string; score: number; goal: boolean }) {
    if (!currentRoom.value) return
    const player = currentRoom.value.players.find(p => p.id === data.playerId)
    if (player) {
      player.score += data.score
      player.attempts += 1
      if (data.goal) player.goals += 1
      _saveRoom(currentRoom.value)
    }
  }

  function _onNextTurn(nextPlayerId: string) {
    if (!currentRoom.value) return
    currentRoom.value.currentTurn = nextPlayerId
    _saveRoom(currentRoom.value)
  }

  function _onGameOver() {
    if (!currentRoom.value) return
    currentRoom.value.status = 'finished'
    _saveRoom(currentRoom.value)
    _calculateMatchResult()
  }

  function _onChat(data: { playerName: string; message: string }) {
    chatMessages.value.push({
      playerName: data.playerName,
      message: data.message,
      time: new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' }),
    })
    if (chatMessages.value.length > 50) {
      chatMessages.value.shift()
    }
  }

  function _calculateMatchResult() {
    if (!currentRoom.value || !localPlayer.value) {
      matchResult.value = null
      return
    }
    const myScore = localPlayer.value.score
    const opponent = opponentPlayer.value
    if (!opponent) {
      matchResult.value = 'win'
      return
    }
    if (myScore > opponent.score) {
      matchResult.value = 'win'
    } else if (myScore < opponent.score) {
      matchResult.value = 'lose'
    } else {
      matchResult.value = 'draw'
    }
  }

  function createRoom(name: string, playerName: string, playerAvatarId: string, totalRounds: number = 5): VersusRoom {
    const roomId = generateId()
    localPlayerId.value = generateId()

    const playerData = getPlayerById(playerAvatarId)
    const player: VersusPlayer = {
      id: localPlayerId.value,
      name: playerName,
      avatar: playerData?.avatar || '⚽',
      playerId: playerAvatarId,
      score: 0,
      goals: 0,
      attempts: 0,
      isOnline: true,
      isReady: true,
    }

    const room: VersusRoom = {
      id: roomId,
      name,
      players: [player],
      maxPlayers: 2,
      currentRound: 1,
      totalRounds,
      status: 'waiting',
      currentTurn: '',
      createdAt: Date.now(),
    }

    currentRoom.value = reactive(room) as VersusRoom
    _saveRoom(room)

    channel = new BroadcastChannel(CHANNEL_PREFIX + roomId)
    channel.onmessage = _handleMessage

    networkStatus.value = 'connected'

    pingInterval = window.setInterval(() => {
      if (currentRoom.value) {
        _sendMessage('ping', {})
      }
    }, 5000)

    return room
  }

  function joinRoom(roomId: string, playerName: string, playerAvatarId: string): boolean {
    const rooms = _loadRooms()
    const room = rooms.find(r => r.id === roomId)

    if (!room || room.players.length >= room.maxPlayers) {
      networkStatus.value = 'error'
      return false
    }

    localPlayerId.value = generateId()

    const playerData = getPlayerById(playerAvatarId)
    const player: VersusPlayer = {
      id: localPlayerId.value,
      name: playerName,
      avatar: playerData?.avatar || '⚽',
      playerId: playerAvatarId,
      score: 0,
      goals: 0,
      attempts: 0,
      isOnline: true,
      isReady: true,
    }

    currentRoom.value = reactive({ ...room }) as VersusRoom
    currentRoom.value.players.push(player)
    _saveRoom(currentRoom.value)

    channel = new BroadcastChannel(CHANNEL_PREFIX + roomId)
    channel.onmessage = _handleMessage

    _sendMessage('join_room', { player })

    networkStatus.value = 'connected'

    pingInterval = window.setInterval(() => {
      if (currentRoom.value) {
        _sendMessage('ping', {})
      }
    }, 5000)

    return true
  }

  function leaveRoom() {
    if (channel && currentRoom.value) {
      _sendMessage('leave_room', {})
    }

    if (pingInterval) {
      clearInterval(pingInterval)
      pingInterval = null
    }

    if (channel) {
      channel.close()
      channel = null
    }

    if (currentRoom.value) {
      if (isHost.value || currentRoom.value.players.length <= 1) {
        _removeRoom(currentRoom.value.id)
      }
    }

    currentRoom.value = null
    localPlayerId.value = ''
    matchResult.value = null
    chatMessages.value = []
    networkStatus.value = 'disconnected'
  }

  function startGame() {
    if (!isHost.value || !currentRoom.value) return
    if (currentRoom.value.players.length < 2) return

    _sendMessage('start_game', {})
    _onGameStart()
  }

  function submitShotResult(score: number, goal: boolean) {
    if (!currentRoom.value || !isMyTurn.value) return

    const data = { playerId: localPlayerId.value, score, goal }
    _sendMessage('shot_result', data)
    _onShotResult(data)
  }

  function endTurn() {
    if (!currentRoom.value || !isMyTurn.value) return

    const players = currentRoom.value.players
    const currentIdx = players.findIndex(p => p.id === localPlayerId.value)
    const nextIdx = (currentIdx + 1) % players.length

    let nextPlayerId = players[nextIdx].id

    if (nextIdx === 0) {
      currentRoom.value.currentRound += 1
      if (currentRoom.value.currentRound > currentRoom.value.totalRounds) {
        _sendMessage('game_over', {})
        _onGameOver()
        return
      }
    }

    _sendMessage('next_turn', { nextPlayerId })
    _onNextTurn(nextPlayerId)
  }

  function sendChat(message: string) {
    if (!currentRoom.value || !localPlayer.value) return
    const data = { playerName: localPlayer.value.name, message }
    _sendMessage('chat', data)
    _onChat(data)
  }

  function getAvailableRooms(): VersusRoom[] {
    const rooms = _loadRooms()
    const now = Date.now()
    return rooms.filter(r => r.status === 'waiting' && now - r.createdAt < 10 * 60 * 1000)
  }

  function createLocalVersus(player1Name: string, player2Name: string, player1Id: string, player2Id: string, totalRounds: number = 5): VersusRoom {
    const roomId = generateId()
    localPlayerId.value = 'local_p1'

    const p1Data = getPlayerById(player1Id)
    const p2Data = getPlayerById(player2Id)

    const player1: VersusPlayer = {
      id: 'local_p1',
      name: player1Name,
      avatar: p1Data?.avatar || '🔴',
      playerId: player1Id,
      score: 0,
      goals: 0,
      attempts: 0,
      isOnline: true,
      isReady: true,
    }

    const player2: VersusPlayer = {
      id: 'local_p2',
      name: player2Name,
      avatar: p2Data?.avatar || '🔵',
      playerId: player2Id,
      score: 0,
      goals: 0,
      attempts: 0,
      isOnline: true,
      isReady: true,
    }

    const room: VersusRoom = {
      id: roomId,
      name: '本地双人对战',
      players: [player1, player2],
      maxPlayers: 2,
      currentRound: 1,
      totalRounds,
      status: 'playing',
      currentTurn: 'local_p1',
      createdAt: Date.now(),
    }

    currentRoom.value = reactive(room) as VersusRoom
    networkStatus.value = 'connected'

    return room
  }

  function switchLocalTurn() {
    if (!currentRoom.value) return

    const players = currentRoom.value.players
    const currentIdx = players.findIndex(p => p.id === currentRoom.value!.currentTurn)
    const nextIdx = (currentIdx + 1) % players.length

    if (nextIdx === 0) {
      currentRoom.value.currentRound += 1
      if (currentRoom.value.currentRound > currentRoom.value.totalRounds) {
        currentRoom.value.status = 'finished'
        _calculateMatchResult()
        return
      }
    }

    currentRoom.value.currentTurn = players[nextIdx].id
    localPlayerId.value = players[nextIdx].id
  }

  onUnmounted(() => {
    if (pingInterval) clearInterval(pingInterval)
    if (channel) channel.close()
  })

  return {
    networkStatus,
    currentRoom,
    localPlayerId,
    matchResult,
    chatMessages,
    isHost,
    isMyTurn,
    localPlayer,
    opponentPlayer,
    currentTurnPlayer,
    createRoom,
    joinRoom,
    leaveRoom,
    startGame,
    submitShotResult,
    endTurn,
    sendChat,
    getAvailableRooms,
    createLocalVersus,
    switchLocalTurn,
  }
}
