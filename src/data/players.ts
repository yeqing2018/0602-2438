import type { Player } from '@/utils/constants'

export const PLAYERS: Player[] = [
  {
    id: 'player_1',
    name: '大卫·贝克汉姆',
    avatar: '🏴󠁧󠁢󠁥󠁮󠁧󠁿',
    country: '英格兰',
    attributes: { curve: 95, power: 82, accuracy: 96, mental: 88 },
    description: '黄金右脚，弧线球大师，以精准的任意球闻名世界',
    unlocked: true,
  },
  {
    id: 'player_2',
    name: '小儒尼尼奥',
    avatar: '🇧🇷',
    country: '巴西',
    attributes: { curve: 99, power: 78, accuracy: 92, mental: 85 },
    description: '任意球之神，职业生涯打入77粒任意球，电梯球鼻祖',
    unlocked: true,
  },
  {
    id: 'player_3',
    name: '克里斯蒂亚诺·罗纳尔多',
    avatar: '🇵🇹',
    country: '葡萄牙',
    attributes: { curve: 85, power: 98, accuracy: 88, mental: 97 },
    description: '电梯球大师，超强力量和心理素质，关键时刻不手软',
    unlocked: true,
  },
  {
    id: 'player_4',
    name: '里奥·梅西',
    avatar: '🇦🇷',
    country: '阿根廷',
    attributes: { curve: 92, power: 80, accuracy: 98, mental: 94 },
    description: '精确到毫米的脚法，擅长贴地斩和轻巧挑射',
    unlocked: true,
  },
  {
    id: 'player_5',
    name: '安德烈亚·皮尔洛',
    avatar: '🇮🇹',
    country: '意大利',
    attributes: { curve: 90, power: 75, accuracy: 94, mental: 96 },
    description: '优雅的落叶球大师，球门前突然下坠让门将无奈',
    unlocked: true,
  },
  {
    id: 'player_6',
    name: '罗贝尔托·卡洛斯',
    avatar: '🇧🇷',
    country: '巴西',
    attributes: { curve: 88, power: 99, accuracy: 78, mental: 90 },
    description: '重炮任意球代言人，1997年四国赛惊世任意球',
    unlocked: true,
  },
  {
    id: 'player_7',
    name: '齐达内',
    avatar: '🇫🇷',
    country: '法国',
    attributes: { curve: 87, power: 85, accuracy: 93, mental: 98 },
    description: '艺术大师，控球和射门都充满艺术感',
    unlocked: true,
  },
  {
    id: 'player_8',
    name: '罗纳尔迪尼奥',
    avatar: '🇧🇷',
    country: '巴西',
    attributes: { curve: 94, power: 83, accuracy: 91, mental: 92 },
    description: '足球精灵，创意无限，任何角度都能进球',
    unlocked: true,
  },
]

export function getPlayerById(id: string): Player | undefined {
  return PLAYERS.find(p => p.id === id)
}
