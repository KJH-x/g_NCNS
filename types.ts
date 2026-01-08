
export interface GameItem {
  id: number;
  level: number;
  name: string;
  symbol: string;
  radius: number;
  color: string;
  glowColor: string;
  score: number;
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
  size: number;
}

export interface VisualEffect {
  id: string;
  x: number;
  y: number;
  type: 'shockwave' | 'text';
  text?: string;
  color: string;
  life: number;
  maxLife: number;
  size: number;
}

export interface GameState {
  score: number;
  highScore: number;
  isStarted: boolean;
  isGameOver: boolean;
  nextLevel: number;
  combo: number;
}
