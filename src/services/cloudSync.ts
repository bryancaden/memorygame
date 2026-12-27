import {
  doc,
  getDoc,
  setDoc,
  collection,
  query,
  getDocs,
  orderBy,
  limit,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import {
  UserProfile,
  Palace,
  SpacedCard,
  GameSession,
  LeaderboardEntry,
  UserPreferences,
  DEFAULT_USER_PREFERENCES,
  DifficultyPreference,
  LegoAvatar,
} from '../types';

export const MAX_NICKNAME_LENGTH = 30;
export const MAX_BIO_LENGTH = 80;

const VALID_HEADS = ['yellow', 'orange', 'white'];
const VALID_TORSOS = ['red', 'blue', 'green', 'black', 'purple'];
const VALID_LEGS = ['blue', 'black', 'brown', 'green', 'yellow'];
const VALID_ACCESSORIES = ['none', 'cap', 'helmet', 'hair'];
const VALID_DIFFICULTIES: DifficultyPreference[] = ['easy', 'medium', 'hard'];

export function sanitizeAvatar(avatar?: Partial<LegoAvatar>): LegoAvatar {
  return {
    head: avatar?.head && VALID_HEADS.includes(avatar.head) ? avatar.head : 'yellow',
    torso: avatar?.torso && VALID_TORSOS.includes(avatar.torso) ? avatar.torso : 'red',
    legs: avatar?.legs && VALID_LEGS.includes(avatar.legs) ? avatar.legs : 'blue',
    accessory:
      avatar?.accessory && VALID_ACCESSORIES.includes(avatar.accessory)
        ? avatar.accessory
        : 'cap',
  };
}

export function sanitizePreferences(prefs?: Partial<UserPreferences>): UserPreferences {
  return {
    soundEnabled:
      typeof prefs?.soundEnabled === 'boolean'
        ? prefs.soundEnabled
        : DEFAULT_USER_PREFERENCES.soundEnabled,
    defaultDifficulty:
      prefs?.defaultDifficulty && VALID_DIFFICULTIES.includes(prefs.defaultDifficulty)
        ? prefs.defaultDifficulty
        : DEFAULT_USER_PREFERENCES.defaultDifficulty,
  };
}

export function sanitizeNickname(raw: string, fallback = '樂高探險玩家'): string {
  const cleaned = raw.trim().slice(0, MAX_NICKNAME_LENGTH);
  return cleaned.length > 0 ? cleaned : fallback;
}

export function sanitizeBio(raw?: string): string {
  if (!raw) return '';
  return raw.trim().slice(0, MAX_BIO_LENGTH);
}

/**
 * Persist user public profile + preferences to Firestore.
 * NOTE: Email (PII) is intentionally NEVER written to /users/{uid}.
 */
export async function saveProfileToCloud(uid: string, profile: UserProfile): Promise<void> {
  const path = `users/${uid}`;
  try {
    const userRef = doc(db, 'users', uid);
    const payload = {
      uid,
      nickname: sanitizeNickname(profile.nickname),
      bio: sanitizeBio(profile.bio),
      totalBricks: Math.max(0, Math.floor(Number(profile.totalBricks) || 0)),
      stagesCleared: Math.max(0, Math.floor(Number(profile.stagesCleared) || 0)),
      unlockedRooms: Math.max(1, Math.floor(Number(profile.unlockedRooms) || 1)),
      avatar: sanitizeAvatar(profile.avatar),
      preferences: sanitizePreferences(profile.preferences),
      updatedAt: new Date().toISOString(),
    };
    await setDoc(userRef, payload, { merge: true });
  } catch (e) {
    handleFirestoreError(e, OperationType.WRITE, path);
  }
}

export async function savePalacesToCloud(uid: string, palaces: Palace[]): Promise<void> {
  const path = `palaces/${uid}`;
  try {
    const docRef = doc(db, 'palaces', uid);
    await setDoc(docRef, {
      palaces: palaces.slice(0, 50),
      updatedAt: new Date().toISOString(),
    });
  } catch (e) {
    handleFirestoreError(e, OperationType.WRITE, path);
  }
}

export async function saveCardsToCloud(uid: string, cards: SpacedCard[]): Promise<void> {
  const path = `spacedCards/${uid}`;
  try {
    const docRef = doc(db, 'spacedCards', uid);
    await setDoc(docRef, {
      cards: cards.slice(0, 500),
      updatedAt: new Date().toISOString(),
    });
  } catch (e) {
    handleFirestoreError(e, OperationType.WRITE, path);
  }
}

export async function saveSessionToCloud(uid: string, session: GameSession): Promise<void> {
  const safeId = `${uid}_${session.id}`.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 128);
  const path = `sessions/${safeId}`;
  try {
    const docRef = doc(db, 'sessions', safeId);
    await setDoc(docRef, {
      id: String(session.id).slice(0, 64),
      gameType: String(session.gameType).slice(0, 40),
      score: Math.max(0, Math.floor(Number(session.score) || 0)),
      timeSpent: Math.max(0, Math.floor(Number(session.timeSpent) || 0)),
      difficulty: String(session.difficulty || 'easy').slice(0, 24),
      bricksEarned: Math.max(0, Math.floor(Number(session.bricksEarned) || 0)),
      date: String(session.date || new Date().toISOString()).slice(0, 40),
      uid,
      updatedAt: new Date().toISOString(),
    });
  } catch (e) {
    handleFirestoreError(e, OperationType.WRITE, path);
  }
}

export interface CloudUserSnapshot {
  profile: UserProfile | null;
  palaces: Palace[] | null;
  cards: SpacedCard[] | null;
}

export async function loadUserCloudSnapshot(uid: string): Promise<CloudUserSnapshot> {
  let profile: UserProfile | null = null;
  let palaces: Palace[] | null = null;
  let cards: SpacedCard[] | null = null;

  try {
    const profileSnap = await getDoc(doc(db, 'users', uid));
    if (profileSnap.exists()) {
      const data = profileSnap.data();
      profile = {
        uid: data.uid || uid,
        nickname: sanitizeNickname(data.nickname || '樂高探險玩家'),
        bio: sanitizeBio(data.bio),
        totalBricks: Number(data.totalBricks) || 0,
        stagesCleared: Number(data.stagesCleared) || 0,
        unlockedRooms: Number(data.unlockedRooms) || 1,
        avatar: sanitizeAvatar(data.avatar),
        preferences: sanitizePreferences(data.preferences),
      };
    }
  } catch (e) {
    handleFirestoreError(e, OperationType.GET, `users/${uid}`);
  }

  try {
    const palacesSnap = await getDoc(doc(db, 'palaces', uid));
    if (palacesSnap.exists()) {
      const data = palacesSnap.data();
      if (Array.isArray(data.palaces)) {
        palaces = data.palaces as Palace[];
      }
    }
  } catch (e) {
    handleFirestoreError(e, OperationType.GET, `palaces/${uid}`);
  }

  try {
    const cardsSnap = await getDoc(doc(db, 'spacedCards', uid));
    if (cardsSnap.exists()) {
      const data = cardsSnap.data();
      if (Array.isArray(data.cards)) {
        cards = data.cards as SpacedCard[];
      }
    }
  } catch (e) {
    handleFirestoreError(e, OperationType.GET, `spacedCards/${uid}`);
  }

  return { profile, palaces, cards };
}

export async function fetchLeaderboardFromCloud(): Promise<LeaderboardEntry[]> {
  const path = 'users';
  try {
    const q = query(collection(db, 'users'), orderBy('totalBricks', 'desc'), limit(15));
    const querySnapshot = await getDocs(q);
    const leaderboard: LeaderboardEntry[] = [];
    querySnapshot.forEach((docSnap) => {
      const data = docSnap.data();
      if (data.nickname) {
        leaderboard.push({
          uid: data.uid || docSnap.id,
          nickname: String(data.nickname),
          totalBricks: Number(data.totalBricks) || 0,
          stagesCleared: Number(data.stagesCleared) || 0,
          avatar: sanitizeAvatar(data.avatar),
          updatedAt: typeof data.updatedAt === 'string' ? data.updatedAt : '',
        });
      }
    });
    return leaderboard;
  } catch (e) {
    handleFirestoreError(e, OperationType.LIST, path);
  }
}
