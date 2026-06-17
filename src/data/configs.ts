import type { GameConfig, GameMode } from '@/types'

export const GAME_CONFIGS: Record<GameMode, GameConfig> = {
  beginner: {
    mode: 'beginner',
    totalCards: 10,
    timeLimit: 0,
    hintsAllowed: 5,
    speedMultiplier: 1,
    hasSpecialCards: false,
    label: '新手模式',
    description: '10张图书卡，无时间限制，5次提示机会，轻松入门',
  },
  speed: {
    mode: 'speed',
    totalCards: 15,
    timeLimit: 0,
    hintsAllowed: 3,
    speedMultiplier: 1.5,
    hasSpecialCards: false,
    label: '加速模式',
    description: '15张图书卡，1.5倍速出卡，3次提示机会，考验速度',
  },
  mixed: {
    mode: 'mixed',
    totalCards: 20,
    timeLimit: 0,
    hintsAllowed: 3,
    speedMultiplier: 1,
    hasSpecialCards: true,
    label: '混合分类',
    description: '20张图书卡，含错架/破损/保留特殊卡，3次提示机会',
  },
  timed: {
    mode: 'timed',
    totalCards: 25,
    timeLimit: 180,
    hintsAllowed: 2,
    speedMultiplier: 1.2,
    hasSpecialCards: true,
    label: '限时复核',
    description: '25张图书卡，180秒限时，含特殊卡，2次提示机会',
  },
  daily: {
    mode: 'daily',
    totalCards: 20,
    timeLimit: 150,
    hintsAllowed: 1,
    speedMultiplier: 1.3,
    hasSpecialCards: true,
    label: '每日挑战',
    description: '每日限定关卡，150秒限时，含特殊卡，仅1次提示机会',
  },
}

export const BOOK_TITLES: string[] = [
  '高等数学',
  '线性代数',
  '概率论与数理统计',
  '大学物理',
  '量子力学导论',
  '有机化学',
  '无机化学',
  '分析化学',
  '生物化学',
  '分子生物学',
  '细胞生物学',
  '遗传学原理',
  '微生物学',
  '植物分类学',
  '动物行为学',
  '生态学基础',
  '中国文学史',
  '现代汉语',
  '古代汉语',
  '外国文学史',
  '文学理论导引',
  '唐诗宋词鉴赏',
  '明清小说研究',
  '比较文学概论',
  '西方哲学史',
  '中国哲学简史',
  '伦理学导论',
  '美学原理',
  '逻辑学基础',
  '政治学原理',
  '经济学原理',
  '宏观经济学',
  '微观经济学',
  '计量经济学',
  '国际贸易实务',
  '市场营销学',
  '财务管理',
  '会计学原理',
  '审计学概论',
  '数据结构与算法',
  '操作系统原理',
  '计算机网络',
  '数据库系统概论',
  '编译原理',
  '软件工程导论',
  '人工智能导论',
  '机器学习基础',
  '深度学习入门',
  '计算机图形学',
]

export const SHELF_ZONE_NAMES: Record<string, string> = {
  A: 'A区 · 自然科学',
  B: 'B区 · 应用科学',
  C: 'C区 · 文学艺术',
  D: 'D区 · 历史哲学',
  E: 'E区 · 社科经管',
  F: 'F区 · 计算机技术',
}

export const FLOOR_NAMES: Record<number, string> = {
  1: '1楼 · 综合阅览',
  2: '2楼 · 专题阅览',
  3: '3楼 · 研修空间',
}

export function generateCallNumber(floor: number, zone: string): string {
  const classLetters = ['TP', 'TN', 'O1', 'O2', 'I2', 'K2', 'F0', 'B0', 'H0', 'Q9']
  const classLetter = classLetters[floor * 2 + zone.charCodeAt(0) - 65] || 'X0'
  const num1 = String(Math.floor(Math.random() * 900) + 100)
  const num2 = String(Math.floor(Math.random() * 900) + 100)
  return `${classLetter}${num1}.${num2}`
}

export class SeededRandom {
  private seed: number

  constructor(seed: number) {
    this.seed = seed
  }

  next(): number {
    this.seed = (this.seed * 16807 + 0) % 2147483647
    return (this.seed - 1) / 2147483646
  }

  nextInt(min: number, max: number): number {
    return Math.floor(this.next() * (max - min + 1)) + min
  }

  shuffle<T>(array: T[]): T[] {
    const arr = [...array]
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(this.next() * (i + 1))
      ;[arr[i], arr[j]] = [arr[j], arr[i]]
    }
    return arr
  }
}

export function dateToSeed(dateStr: string): number {
  let hash = 0
  for (let i = 0; i < dateStr.length; i++) {
    const char = dateStr.charCodeAt(i)
    hash = ((hash << 5) - hash) + char
    hash = hash & hash
  }
  return Math.abs(hash) % 2147483647 || 1
}

export function getTodaySeed(): number {
  const now = new Date()
  const dateStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
  return dateToSeed(dateStr)
}

export function getTodayDateString(): string {
  const now = new Date()
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
}
