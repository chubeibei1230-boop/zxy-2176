## 1. 架构设计

```mermaid
flowchart TB
    "前端层 (Vue3 + TypeScript)" --> "状态管理 (Composables)"
    "状态管理 (Composables)" --> "游戏引擎 (Game Logic)"
    "游戏引擎 (Game Logic)" --> "数据持久层 (IndexedDB)"
    "前端层 (Vue3 + TypeScript)" --> "路由 (Vue Router)"
```

## 2. 技术说明
- 前端：Vue3 + TypeScript + Vite + Tailwind CSS
- 初始化工具：vite-init
- 后端：无
- 数据库：IndexedDB（浏览器本地存储）
- 状态管理：Vue3 Composables

## 3. 路由定义
| 路由 | 用途 |
|------|------|
| / | 主页，关卡选择、历史成绩、游戏说明 |
| /game/:mode | 游戏页面，mode为关卡模式标识 |
| /result | 结算页面，展示本轮成绩和历史记录 |

## 4. API定义
无后端API，所有数据在客户端本地处理。

## 5. 服务器架构图
不适用，纯前端项目。

## 6. 数据模型

### 6.1 数据模型定义

```mermaid
erDiagram
    "GameRecord" {
        number id PK
        string mode
        number score
        number accuracy
        number misplacements
        number hintsUsed
        number totalCards
        number duration
        string date
    }
    "BookCard" {
        string id PK
        string callNumber
        number floor
        string shelfZone
        string title
        string status
    }
    "GameConfig" {
        string mode PK
        number totalCards
        number timeLimit
        number hintsAllowed
        number speedMultiplier
        boolean hasSpecialCards
    }
```

### 6.2 数据定义语言

IndexedDB 数据库定义：

- 数据库名：LibrarySortDB
- 版本：1

**对象仓库：game_records**
- keyPath: id (autoIncrement)
- 索引：
  - mode: 按关卡模式查询
  - date: 按日期排序
  - score: 按分数排序

**数据结构：**

```typescript
interface GameRecord {
  id?: number
  mode: 'beginner' | 'speed' | 'mixed' | 'timed'
  score: number
  accuracy: number
  misplacements: number
  hintsUsed: number
  totalCards: number
  duration: number
  date: string
}

interface BookCard {
  id: string
  callNumber: string
  floor: number
  shelfZone: string
  title: string
  status: 'normal' | 'misplaced' | 'damaged' | 'hold'
}

interface GameConfig {
  mode: 'beginner' | 'speed' | 'mixed' | 'timed'
  totalCards: number
  timeLimit: number
  hintsAllowed: number
  speedMultiplier: number
  hasSpecialCards: boolean
}
```

## 7. 关卡模式配置

| 模式 | 图书卡数 | 时间限制 | 提示次数 | 特殊卡片 | 速度倍率 |
|------|----------|----------|----------|----------|----------|
| 新手模式 | 10 | 无 | 5 | 无 | 1x |
| 加速模式 | 15 | 无 | 3 | 无 | 1.5x |
| 混合分类模式 | 20 | 无 | 3 | 有 | 1x |
| 限时复核模式 | 25 | 180s | 2 | 有 | 1.2x |

## 8. 项目目录结构

```
src/
  components/
    BookCard.vue          - 图书卡组件
    ShelfZone.vue         - 书架区域组件
    Timer.vue             - 计时器组件
    HintButton.vue        - 提示按钮组件
    StatusBar.vue         - 状态提示条组件
    GameControls.vue      - 游戏控制栏组件
    ModeCard.vue          - 关卡模式卡片组件
    ScoreDisplay.vue      - 得分展示组件
    HistoryList.vue       - 历史记录列表组件
    RulesModal.vue        - 规则说明弹窗
  composables/
    useGame.ts            - 游戏核心逻辑
    useTimer.ts           - 计时器逻辑
    useIndexedDB.ts       - IndexedDB操作
    useDragDrop.ts        - 拖拽/触摸操作
  pages/
    HomePage.vue          - 主页
    GamePage.vue          - 游戏页
    ResultPage.vue        - 结算页
  types/
    index.ts              - 类型定义
  data/
    books.ts              - 图书数据集
    configs.ts            - 关卡配置
  router/
    index.ts              - 路由配置
  App.vue
  main.ts
```
