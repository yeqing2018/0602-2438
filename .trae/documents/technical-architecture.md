## 1. 架构设计

```mermaid
flowchart LR
    A["Vue 3 组件层"] --> B["游戏逻辑层（Composables）"]
    B --> C["物理计算模块"]
    B --> D["状态管理层"]
    A --> E["Canvas 渲染层"]
    C --> E
```

## 2. 技术描述

- **前端框架**：Vue 3 + TypeScript + Vite
- **样式方案**：Tailwind CSS 3
- **渲染方式**：HTML5 Canvas 2D（绘制游戏场景和球的轨迹）
- **状态管理**：Vue 3 Composition API + reactive/ref
- **初始化工具**：vite-init

## 3. 路由定义

| 路由 | 用途 |
|-----|------|
| / | 游戏主页面 |

## 4. 数据模型

### 4.1 游戏状态

```typescript
interface GameState {
  currentRound: number;
  totalScore: number;
  roundResult: 'pending' | 'goal' | 'miss';
  isShooting: boolean;
}

interface ShotConfig {
  angle: number;      // 射门角度 -30 ~ 30 度
  spin: number;       // 旋转力度 -100 ~ 100
  footType: 'inside' | 'outside' | 'instep';  // 内脚背/外脚背/正脚背
}

interface BallState {
  x: number;
  y: number;
  z: number;          // 高度
  vx: number;
  vy: number;
  vz: number;
  spinX: number;
  spinY: number;
  active: boolean;
}

interface WallConfig {
  playerCount: number;
  startX: number;
  y: number;
}
```

## 5. 模块划分

### 5.1 组件结构

- `src/App.vue` - 主应用组件
- `src/pages/GamePage.vue` - 游戏主页面
- `src/components/GameCanvas.vue` - Canvas 游戏场景渲染
- `src/components/ControlPanel.vue` - 射门控制面板
- `src/components/ScoreBoard.vue` - 计分板组件
- `src/components/ResultModal.vue` - 结果提示弹窗

### 5.2 Composables

- `src/composables/useGameState.ts` - 游戏状态管理
- `src/composables/usePhysics.ts` - 物理计算和球的轨迹
- `src/composables/useRenderer.ts` - Canvas 渲染逻辑

### 5.3 工具函数

- `src/utils/physics.ts` - 物理公式计算
- `src/utils/constants.ts` - 游戏常量配置
