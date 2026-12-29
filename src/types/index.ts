export interface ERPQuestion {
  id: number;
  question: string;
  options: [string, string, string, string];
  answer: number; // 0..3
  points: number;
  difficulty: 1 | 2 | 3;
  rawDifficulty: number;
  chapter: number;
  timeMin: number;
  images: string[];
}

export type Rarity = 'Common' | 'Uncommon' | 'Rare' | 'Legendary' | 'Mythical';

export interface FruitMove {
  key: 'Z' | 'X' | 'C' | 'V' | 'F';
  name: string;
  desc: string;
}

export interface DevilFruit {
  id: string;
  name: string;
  viName: string;
  rarity: Rarity;
  type: 'Elemental' | 'Natural' | 'Beast';
  costBeli: number;
  primaryColor: string;
  secondaryColor: string;
  glowColor: string;
  transformName: string;
  transformTitle: string;
  transformBonus: string;
  portraitUrl?: string;
  passiveDesc: string;
  cubePattern: 'flame' | 'ice' | 'magma' | 'buddha' | 'dough' | 'trex' | 'leopard' | 'kitsune' | 'dragon';
  moves: FruitMove[];
}

export interface SeaBoss {
  id: string;
  name: string;
  title: string;
  sea: 'First Sea' | 'Second Sea' | 'Third Sea';
  chapter: number | 'all';
  hp: number;
  rewardBeli: number;
  rewardBounty: number;
  accentColor: string;
  portraitUrl: string;
  quote: string;
}

export type GameRoute =
  | 'lobby'
  | 'progress'
  | 'boss-raid'
  | 'fruit-fusion'
  | 'grand-line'
  | 'fruit-slicer'
  | 'awakening-cipher'
  | 'collection'
  | 'codex';

export interface QuestionProgress {
  attempts: number;
  correct: number;
  wrong: number;
  streak: number;
  lastResult?: 'correct' | 'wrong';
  lastSeen: number;
}

export interface PlayerProgress {
  pirateName: string;
  beli: number;
  bounty: number;
  xp: number;
  level: number;
  equippedFruitId: string;
  unlockedFruitIds: string[];
  awakenedFruitIds: string[];
  fruitMastery: Record<string, number>;
  questionStats: Record<number, QuestionProgress>;
  highScores: {
    bossRaidsWon: number;
    fusionBestScore: number;
    grandLineIslandsCleared: number;
    slicerBestScore: number;
    awakeningCompleted: number;
  };
  soundEnabled: boolean;
}

export interface GameFilterConfig {
  chapter: number | 'all';
  onlyWrong: boolean;
  difficulty: number | 'all';
}

