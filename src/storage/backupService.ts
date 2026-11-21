import type {
  AchievementRecord,
  DailyProgress,
  GameResult,
  GhostReplay,
  LeaderboardEntry,
  Passage,
  PassageUserState,
  PracticeSession,
  ReadingProgress,
  UserSettings,
} from '@/types/schema';
import { clearAllDatabaseStores, getDb } from './db';

export interface ExportBundle {
  readonly schemaVersion: number;
  readonly exportedAt: string;
  readonly settings: UserSettings;
  readonly customPassages: readonly Passage[];
  readonly passageUserStates: readonly PassageUserState[];
  readonly readingProgress: readonly ReadingProgress[];
  readonly practiceSessions: readonly PracticeSession[];
  readonly gameResults: readonly GameResult[];
  readonly leaderboardEntries: readonly LeaderboardEntry[];
  readonly ghostReplays: readonly GhostReplay[];
  readonly dailyProgress: readonly DailyProgress[];
  readonly achievements: readonly AchievementRecord[];
}

export type ImportDataResult =
  | { readonly ok: true; readonly settings: UserSettings }
  | { readonly ok: false; readonly message: string };

export async function exportAllData(settings: UserSettings): Promise<string> {
  const db = await getDb();
  const bundle: ExportBundle = {
    schemaVersion: 1,
    exportedAt: new Date().toISOString(),
    settings,
    customPassages: await db.getAll('custom_passages'),
    passageUserStates: await db.getAll('passage_user_states'),
    readingProgress: await db.getAll('reading_progress'),
    practiceSessions: await db.getAll('practice_sessions'),
    gameResults: await db.getAll('game_results'),
    leaderboardEntries: await db.getAll('leaderboard_entries'),
    ghostReplays: await db.getAll('ghost_replays'),
    dailyProgress: await db.getAll('daily_progress'),
    achievements: await db.getAll('achievements'),
  };
  return JSON.stringify(bundle, null, 2);
}

function isExportBundle(val: unknown): val is ExportBundle {
  if (typeof val !== 'object' || val === null) return false;
  const obj = val as Record<string, unknown>;
  return (
    obj.schemaVersion === 1 &&
    Array.isArray(obj.customPassages) &&
    Array.isArray(obj.practiceSessions) &&
    Array.isArray(obj.leaderboardEntries)
  );
}

async function restoreBundleStores(bundle: ExportBundle): Promise<void> {
  const db = await getDb();
  const putAll = async <T>(list: readonly T[] | undefined, fn: (item: T) => Promise<unknown>): Promise<void> => {
    for (const item of list ?? []) await fn(item);
  };
  await putAll(bundle.customPassages, (i) => db.put('custom_passages', i));
  await putAll(bundle.passageUserStates, (i) => db.put('passage_user_states', i));
  await putAll(bundle.readingProgress, (i) => db.put('reading_progress', i));
  await putAll(bundle.practiceSessions, (i) => db.put('practice_sessions', i));
  await putAll(bundle.gameResults, (i) => db.put('game_results', i));
  await putAll(bundle.leaderboardEntries, (i) => db.put('leaderboard_entries', i));
  await putAll(bundle.ghostReplays, (i) => db.put('ghost_replays', i));
  await putAll(bundle.dailyProgress, (i) => db.put('daily_progress', i));
  await putAll(bundle.achievements, (i) => db.put('achievements', i));
}

export async function importAllData(
  jsonText: string,
  mode: 'merge' | 'replace',
): Promise<ImportDataResult> {
  let parsed: unknown;
  try {
    parsed = JSON.parse(jsonText);
  } catch {
    return { ok: false, message: 'Invalid JSON format.' };
  }
  if (!isExportBundle(parsed)) {
    return { ok: false, message: 'Unsupported or corrupted Type Orbit backup schema.' };
  }
  if (mode === 'replace') await clearAllDatabaseStores();
  await restoreBundleStores(parsed);
  return { ok: true, settings: parsed.settings };
}
