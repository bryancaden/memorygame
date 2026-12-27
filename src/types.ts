export type GameType =
  | 'schulte'
  | 'focus-puzzle'
  | 'number-reorder'
  | 'light-grid'
  | 'card-memory'
  | 'flash-count'
  | 'corner-flash';

export type DifficultyPreference = 'easy' | 'medium' | 'hard';

export interface UserPreferences {
  soundEnabled: boolean;
  defaultDifficulty: DifficultyPreference;
}

export const DEFAULT_USER_PREFERENCES: UserPreferences = {
  soundEnabled: true,
  defaultDifficulty: 'easy',
};

export interface PalaceItem {
  id: string;
  name: string;
  associationText: string;
  locationX: number; // percentage width
  locationY: number; // percentage height
  legoPart: string; // lego icon or brick type name
}

export interface Room {
  id: string;
  name: string;
  description: string;
  items: PalaceItem[];
}

export interface Palace {
  id: string;
  name: string;
  theme: 'castle' | 'city' | 'space' | 'creator';
  rooms: Room[];
}

export interface SpacedCard {
  id: string;
  front: string;
  back: string;
  palaceItemId?: string; // optional link to a memory palace item
  interval: number; // in days
  easeFactor: number; // SM2 ease factor (default 2.5)
  repetitions: number; // SM2 count
  nextReviewDate: string; // ISO string
}

export interface GameSession {
  id: string;
  gameType: GameType;
  score: number;
  timeSpent: number; // in seconds
  difficulty: string; // 'easy' | 'medium' | 'hard' | 'Lv.X' | '5x5'
  bricksEarned: number;
  date: string; // ISO string
}

export interface LegoAvatar {
  head: string; // color or code
  torso: string; // color or code
  legs: string; // color or code
  accessory: string; // 'cap' | 'hair' | 'helmet' | 'none'
}

export interface UserProfile {
  uid: string;
  nickname: string;
  bio?: string;
  totalBricks: number;
  stagesCleared: number;
  unlockedRooms: number;
  avatar: LegoAvatar;
  preferences?: UserPreferences;
}

export interface LeaderboardEntry {
  uid: string;
  nickname: string;
  totalBricks: number;
  stagesCleared: number;
  avatar: LegoAvatar;
  updatedAt: string;
}
