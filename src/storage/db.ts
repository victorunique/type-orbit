import { openDB, type DBSchema, type IDBPDatabase } from 'idb';
import type {
  AchievementRecord,
  DailyProgress,
  ErrorPolicy,
  GameResult,
  GhostReplay,
  LeaderboardEntry,
  Passage,
  PassageUserState,
  PracticeSession,
  ReadingProgress,
} from '@/types/schema';

interface TypeOrbitDbSchema extends DBSchema {
  custom_passages: {
    key: string;
    value: Passage;
    indexes: { by_language: string; by_category: string; by_updated: string };
  };
  passage_user_states: {
    key: string;
    value: PassageUserState;
    indexes: { by_last_practised: string };
  };
  reading_progress: {
    key: string;
    value: ReadingProgress;
    indexes: { by_last_practised: string };
  };
  practice_sessions: {
    key: string;
    value: PracticeSession;
    indexes: { by_started_at: string; by_passage: string; by_player: string };
  };
  game_results: {
    key: string;
    value: GameResult;
    indexes: { by_session: string };
  };
  leaderboard_entries: {
    key: string;
    value: LeaderboardEntry;
    indexes: { by_session: string; by_player: string };
  };
  ghost_replays: {
    key: string;
    value: GhostReplay;
    indexes: { by_passage: string; by_session: string };
  };
  daily_progress: {
    key: string;
    value: DailyProgress;
  };
  achievements: {
    key: string;
    value: AchievementRecord;
  };
}

const DB_NAME = 'type-orbit-db';
const DB_VERSION = 1;

let dbPromise: Promise<IDBPDatabase<TypeOrbitDbSchema>> | null = null;

function createStores(db: IDBPDatabase<TypeOrbitDbSchema>): void {
  const custom = db.createObjectStore('custom_passages', { keyPath: 'id' });
  custom.createIndex('by_language', 'language');
  custom.createIndex('by_category', 'category');
  custom.createIndex('by_updated', 'updatedAt');

  const states = db.createObjectStore('passage_user_states', { keyPath: 'passageId' });
  states.createIndex('by_last_practised', 'lastPractisedAt');

  const reading = db.createObjectStore('reading_progress', { keyPath: 'passageId' });
  reading.createIndex('by_last_practised', 'lastPractisedAt');

  const sessions = db.createObjectStore('practice_sessions', { keyPath: 'id' });
  sessions.createIndex('by_started_at', 'startedAt');
  sessions.createIndex('by_passage', 'passageId');
  sessions.createIndex('by_player', 'playerName');

  const games = db.createObjectStore('game_results', { keyPath: 'id' });
  games.createIndex('by_session', 'sessionId');

  const lb = db.createObjectStore('leaderboard_entries', { keyPath: 'id' });
  lb.createIndex('by_session', 'sessionId', { unique: true });
  lb.createIndex('by_player', 'playerName');

  const ghosts = db.createObjectStore('ghost_replays', { keyPath: 'id' });
  ghosts.createIndex('by_passage', 'passageId');
  ghosts.createIndex('by_session', 'sessionId');

  db.createObjectStore('daily_progress', { keyPath: 'date' });
  db.createObjectStore('achievements', { keyPath: 'achievementId' });
}

export function getDb(): Promise<IDBPDatabase<TypeOrbitDbSchema>> {
  if (!dbPromise) {
    dbPromise = openDB<TypeOrbitDbSchema>(DB_NAME, DB_VERSION, {
      upgrade(db) {
        createStores(db);
      },
    });
  }
  return dbPromise;
}

export async function getAllSessions(): Promise<PracticeSession[]> {
  const db = await getDb();
  const list = await db.getAll('practice_sessions');
  return list.sort((a, b) => b.startedAt.localeCompare(a.startedAt));
}

export async function getSessionById(id: string): Promise<PracticeSession | undefined> {
  const db = await getDb();
  return db.get('practice_sessions', id);
}

export async function getAllGameResults(): Promise<GameResult[]> {
  const db = await getDb();
  return db.getAll('game_results');
}

export async function getGameResultBySessionId(sessionId: string): Promise<GameResult | undefined> {
  const db = await getDb();
  return db.getFromIndex('game_results', 'by_session', sessionId);
}

export async function getAllLeaderboardEntries(): Promise<LeaderboardEntry[]> {
  const db = await getDb();
  return db.getAll('leaderboard_entries');
}

export async function deleteLeaderboardEntry(id: string): Promise<void> {
  const db = await getDb();
  await db.delete('leaderboard_entries', id);
}

export async function clearLeaderboard(): Promise<void> {
  const db = await getDb();
  await db.clear('leaderboard_entries');
}

export async function clearPracticeHistory(): Promise<void> {
  const db = await getDb();
  await db.clear('practice_sessions');
  await db.clear('game_results');
  await db.clear('ghost_replays');
}

export async function saveCustomPassage(passage: Passage): Promise<void> {
  const db = await getDb();
  await db.put('custom_passages', passage);
}

export async function getCustomPassages(): Promise<Passage[]> {
  const db = await getDb();
  return db.getAll('custom_passages');
}

export async function deleteCustomPassage(id: string): Promise<void> {
  const db = await getDb();
  await db.delete('custom_passages', id);
  await db.delete('reading_progress', id);
}

export async function clearCustomLibrary(): Promise<void> {
  const db = await getDb();
  await db.clear('custom_passages');
  await db.clear('reading_progress');
}

export async function getPassageUserState(passageId: string): Promise<PassageUserState | undefined> {
  const db = await getDb();
  return db.get('passage_user_states', passageId);
}

export async function getAllPassageUserStates(): Promise<PassageUserState[]> {
  const db = await getDb();
  return db.getAll('passage_user_states');
}

export async function togglePassageFavourite(passageId: string): Promise<PassageUserState> {
  const db = await getDb();
  const existing = await db.get('passage_user_states', passageId);
  const nowIso = new Date().toISOString();
  const next: PassageUserState = {
    passageId,
    isFavourite: !(existing?.isFavourite ?? false),
    lastPractisedAt: existing?.lastPractisedAt,
    practisedCount: existing?.practisedCount ?? 0,
    updatedAt: nowIso,
  };
  await db.put('passage_user_states', next);
  return next;
}

export async function saveReadingProgress(progress: ReadingProgress): Promise<void> {
  const db = await getDb();
  await db.put('reading_progress', progress);
}

export async function getReadingProgress(passageId: string): Promise<ReadingProgress | undefined> {
  const db = await getDb();
  return db.get('reading_progress', passageId);
}

export async function getAllReadingProgress(): Promise<ReadingProgress[]> {
  const db = await getDb();
  return db.getAll('reading_progress');
}

export async function getGhostReplaysByPassage(
  passageId: string,
  passageHash: string,
  errorPolicy: ErrorPolicy,
): Promise<GhostReplay[]> {
  const db = await getDb();
  const list = await db.getAllFromIndex('ghost_replays', 'by_passage', passageId);
  return list
    .filter((g) => g.passageHash === passageHash && g.errorPolicy === errorPolicy)
    .sort((a, b) => a.duration - b.duration);
}

export async function getDailyProgress(date: string): Promise<DailyProgress | undefined> {
  const db = await getDb();
  return db.get('daily_progress', date);
}

export async function getAllDailyProgress(): Promise<DailyProgress[]> {
  const db = await getDb();
  return db.getAll('daily_progress');
}

export async function getAllAchievements(): Promise<AchievementRecord[]> {
  const db = await getDb();
  return db.getAll('achievements');
}

export async function clearAllDatabaseStores(): Promise<void> {
  const db = await getDb();
  const stores = [
    'custom_passages',
    'passage_user_states',
    'reading_progress',
    'practice_sessions',
    'game_results',
    'leaderboard_entries',
    'ghost_replays',
    'daily_progress',
    'achievements',
  ] as const;
  for (const name of stores) {
    await db.clear(name);
  }
}
