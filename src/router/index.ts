import { createRouter, createWebHistory } from 'vue-router'
import GamePage from '@/pages/GamePage.vue'

const routes = [
  {
    path: '/',
    name: 'game',
    component: GamePage,
  },
]

// 创建路由实例
const router = createRouter({
  history: createWebHistory(),
  routes,
})

export default router
