## 1. 架构设计

```mermaid
flowchart LR
    A["Vue 3 组件层（Pages/Components）"] --> B["游戏逻辑层（Composables）"]
    B --> C["物理引擎模块（Physics）"]
    B --> D["AI 引擎模块（Goalkeeper & Wall）"]
    B --> E["数据层（Scenes/Players/Leaderboard）"]
    A --> F["Canvas 渲染层"]
    C --> F
    D --> F
```

## 2. 技术描述

- **前端框架**：Vue 3 + TypeScript + Vite
- **样式方案**：Tailwind CSS 3
- **渲染方式**：HTML5 Canvas 2D
- **状态管理**：Vue 3 Composition API + reactive/ref
- **数据持久化**：LocalStorage（排行榜、设置）
- **初始化工具**：vite-init

## 3. 路由定义

| 路由 | 用途 |
|-----|------|
| / | 主菜单页面 |
| /game | 游戏主页面 |
| /player-select | 球员选择页面 |
| /scene-select | 场景选择页面 |
| /leaderboard | 排行榜页面 |
| /result | 结算页面 |

## 4. 数据模型

### 4.1 球员属性

```typescript
interface PlayerAttributes {
  curve: number;     // 弧线 1-99
  power: number;     // 力量 1-99
  accuracy: number;  // 精度 1-99
  mental: number;    // 心理 1-99（影响关键时刻稳定性）
}

interface Player {
  id: string;
  name: string;
  avatar: string;    // emoji 或颜色标识
  country: string;
  attributes: PlayerAttributes;
  description: string;
  unlocked: boolean;
}
```

### 4.2 物理与射门

```typescript
type ShotType = 'curve' | 'knuckle' | 'dip' | 'power'

interface AdvancedBallState extends BallState {
  spinZ: number;           // 侧旋
  wobble: number;          // 电梯球抖动幅度
  shotType: ShotType;
  dragFactor: number;      // 空气阻力系数
}
```

### 4.3 AI 模型

```typescript
interface GoalkeeperAI {
  reactionTime: number;    // 反应时间（帧）
  diveSpeed: number;       // 扑救速度
  height: number;          // 身高影响覆盖范围
  jumpAbility: number;     // 跳跃能力
  predictionAccuracy: number; // 预判准确率 0-1
  position: { x: number; y: number; diving: 'left' | 'right' | 'center' | null };
}

interface WallPlayerAI {
  height: number;          // 1.75 - 1.95
  jumpTiming: number;      // 跳跃时机偏移
  jumpHeight: number;      // 跳跃高度
  sideOffset: number;      // 横向站位偏移
}
```

### 4.4 场景系统

```typescript
type SceneDifficulty = 'easy' | 'medium' | 'hard' | 'legendary'
type MatchMoment = 'normal' | 'important' | 'last_minute' | 'penalty_shootout'

interface FreeKickScene {
  id: string;
  name: string;
  description: string;
  distance: number;        // 16 - 40 米
  angle: number;           // -45 ~ 45 度（0为正中）
  wallPlayerCount: number; // 2 - 7 人
  goalkeeperLevel: number; // 1 - 5
  difficulty: SceneDifficulty;
  matchMoment: MatchMoment;
  environment: 'day' | 'sunset' | 'night';
  baseScore: number;
}
```

### 4.5 排行榜

```typescript
interface LeaderboardEntry {
  id: string;
  playerName: string;
  mode: 'training' | 'competition' | 'challenge';
  score: number;
  goals: number;
  attempts: number;
  date: string;
  playerId: string;
}
```

## 5. 模块划分

### 5.1 组件结构

- `src/pages/MainMenu.vue` - 主菜单
- `src/pages/PlayerSelect.vue` - 球员选择
- `src/pages/SceneSelect.vue` - 场景选择
- `src/pages/GamePage.vue` - 游戏主页面
- `src/pages/Leaderboard.vue` - 排行榜
- `src/pages/ResultPage.vue` - 结算页面
- `src/components/GameCanvas.vue` - Canvas渲染（含守门员）
- `src/components/ControlPanel.vue` - 控制面板
- `src/components/ScoreBoard.vue` - 计分板
- `src/components/ResultModal.vue` - 进球/未进球提示
- `src/components/PlayerCard.vue` - 球员卡片
- `src/components/AttributeRadar.vue` - 属性雷达图
- `src/components/SceneCard.vue` - 场景卡片

### 5.2 Composables

- `src/composables/useGameState.ts` - 游戏状态管理
- `src/composables/usePhysics.ts` - 高级物理计算
- `src/composables/useGoalkeeperAI.ts` - 守门员AI
- `src/composables/useLeaderboard.ts` - 排行榜管理

### 5.3 数据

- `src/data/players.ts` - 预置球员数据
- `src/data/scenes.ts` - 场景数据
- `src/utils/physics.ts` - 物理公式（增强版）
- `src/utils/constants.ts` - 常量配置（增强版）
- `src/utils/storage.ts` - LocalStorage 封装
