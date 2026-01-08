
import { GameItem } from './types';

export const GAME_WIDTH = 400;
export const GAME_HEIGHT = 650;
export const DROP_LINE_Y = 110;
export const SPAWN_X = GAME_WIDTH / 2;

export const ITEM_TIERS: GameItem[] = [
  { id: 0, level: 0, name: "翠竹片", symbol: "🎋", radius: 18, color: "#4ade80", glowColor: "rgba(74, 222, 128, 0.6)", score: 2 },
  { id: 1, level: 1, name: "古铜钱", symbol: "🪙", radius: 26, color: "#fbbf24", glowColor: "rgba(251, 191, 36, 0.6)", score: 5 },
  { id: 2, level: 2, name: "玄铁墨", symbol: "🎨", radius: 36, color: "#94a3b8", glowColor: "rgba(148, 163, 184, 0.6)", score: 10 },
  { id: 3, level: 3, name: "青花瓷", symbol: "🍵", radius: 48, color: "#60a5fa", glowColor: "rgba(96, 165, 250, 0.6)", score: 20 },
  { id: 4, level: 4, name: "霓虹灯笼", symbol: "🏮", radius: 62, color: "#f87171", glowColor: "rgba(248, 113, 113, 0.6)", score: 40 },
  { id: 5, level: 5, name: "如意结", symbol: "🪢", radius: 78, color: "#f472b6", glowColor: "rgba(244, 114, 182, 0.6)", score: 80 },
  { id: 6, level: 6, name: "瑞狮印", symbol: "🦁", radius: 95, color: "#fb923c", glowColor: "rgba(251, 146, 60, 0.6)", score: 150 },
  { id: 7, level: 7, name: "锦绣扇", symbol: "🪭", radius: 110, color: "#c084fc", glowColor: "rgba(192, 132, 252, 0.6)", score: 300 },
  { id: 8, level: 8, name: "机械祥龙", symbol: "🐲", radius: 130, color: "#2dd4bf", glowColor: "rgba(45, 212, 191, 0.6)", score: 600 },
  { id: 9, level: 9, name: "乾坤日月轮", symbol: "☯️", radius: 155, color: "#ffffff", glowColor: "rgba(255, 255, 255, 0.9)", score: 1500 },
];

export const MAX_LEVEL = ITEM_TIERS.length - 1;
export const INITIAL_LEVEL_CAP = 4; // Spawn levels 0-3
