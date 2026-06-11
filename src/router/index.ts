import { createRouter, createWebHistory } from 'vue-router'
import GamePage from '@/pages/GamePage.vue'
import MainMenu from '@/pages/MainMenu.vue'
import PlayerSelect from '@/pages/PlayerSelect.vue'
import SceneSelect from '@/pages/SceneSelect.vue'
import Leaderboard from '@/pages/Leaderboard.vue'
import VersusLobby from '@/pages/VersusLobby.vue'
import VersusGame from '@/pages/VersusGame.vue'

const routes = [
  {
    path: '/',
    name: 'main-menu',
    component: MainMenu,
  },
  {
    path: '/player-select',
    name: 'player-select',
    component: PlayerSelect,
  },
  {
    path: '/scene-select',
    name: 'scene-select',
    component: SceneSelect,
  },
  {
    path: '/leaderboard',
    name: 'leaderboard',
    component: Leaderboard,
  },
  {
    path: '/game',
    name: 'game',
    component: GamePage,
  },
  {
    path: '/versus',
    name: 'versus-lobby',
    component: VersusLobby,
  },
  {
    path: '/versus-game',
    name: 'versus-game',
    component: VersusGame,
  },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

export default router
