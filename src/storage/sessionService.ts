import { generateDailyQuests } from '@/engine/games/challengeRules';
import type {
  DailyProgress,
  DailyQuestItem,
  GameResult,
  GhostProgressSample,
  GhostReplay,
  LeaderboardEntry,
  PracticeSession,
} from '@/types/schema';
import { evaluateAchievements } from './achievements';
import { getDb } from './db';

export interface CompleteSessionInput {
  readonly session: PracticeSession;
  readonly gameResult?: GameResult;
  readonly passageHash: string;
  readonly ghostSamples?: readonly GhostProgressSample[];
  readonly dailyGoalSeconds: number;
  readonly localDate?: string;
}

export function getLocalDateString(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function getPreviousDateString(localDate: string): string {
  const [y, m, d] = localDate.split('-').map(Number);
  const dt = new Date(y ?? 2026, (m ?? 1) - 1, (d ?? 1) - 1);
  return getLocalDateString(dt);
}

function buildLeaderboardEntry(session: PracticeSession, gameResult?: GameResult): LeaderboardEntry {
  const speed = session.language === 'en' ? session.wpm : session.cpm;
  return {
    id: `lb-${session.id}`,
    sessionId: session.id,
    playerName: session.playerName,
    language: session.language,
    gameMode: session.gameMode,
    practiceType: session.practiceType,
    duration: session.duration,
    targetDurationSeconds: session.targetDurationSeconds,
    difficulty: session.difficulty,
    errorPolicy: session.errorPolicy,
    passageId: session.passageId,
    passageTitle: session.passageTitle,
    rankingCategory: gameResult ? 'best-game-score' : 'best-speed',
    score: gameResult ? gameResult.gameScore : speed,
    speed,
    accuracy: session.accuracy,
    consistency: session.consistency,
    savedAt: session.finishedAt,
  };
}

function matchesQuestLang(quest: DailyQuestItem, session: PracticeSession): boolean {
  return quest.language === 'any' || quest.language === session.language;
}

function nextQuestValue(
  quest: DailyQuestItem,
  session: PracticeSession,
  gameResult?: GameResult,
): number {
  if (quest.type === 'duration' && matchesQuestLang(quest, session)) {
    return quest.currentValue + Math.round(session.duration);
  }
  if (quest.type === 'accuracy' && matchesQuestLang(quest, session)) {
    return Math.max(quest.currentValue, Math.floor(session.accuracy));
  }
  const won = gameResult?.outcome === 'win' || gameResult?.outcome === 'perfect';
  if (quest.type === 'game' && won) return quest.currentValue + 1;
  return quest.currentValue;
}

function updateQuestProgress(
  quest: DailyQuestItem,
  session: PracticeSession,
  gameResult?: GameResult,
): DailyQuestItem {
  if (quest.completed) return quest;
  const nextVal = nextQuestValue(quest, session, gameResult);
  const completed = nextVal >= quest.targetValue;
  return {
    ...quest,
    currentValue: Math.min(quest.targetValue, nextVal),
    completed,
    completedAt: completed ? session.finishedAt : undefined,
  };
}

function computeNextStreak(
  existing: DailyProgress | undefined,
  prevDay: DailyProgress | undefined,
  goalCompleted: boolean,
): number {
  if (existing?.goalCompleted) return existing.streakCount;
  const base = prevDay?.goalCompleted ? prevDay.streakCount : 0;
  return goalCompleted ? base + 1 : base;
}

async function upsertDailyProgress(
  localDate: string,
  session: PracticeSession,
  dailyGoalSeconds: number,
  gameResult?: GameResult,
): Promise<void> {
  const db = await getDb();
  const [existing, prevDay] = await Promise.all([
    db.get('daily_progress', localDate),
    db.get('daily_progress', getPreviousDateString(localDate)),
  ]);
  const quests = (existing?.quests ?? generateDailyQuests(localDate)).map((q) =>
    updateQuestProgress(q, session, gameResult),
  );
  const practiceSeconds = Math.round((existing?.practiceSeconds ?? 0) + session.duration);
  const goalCompleted = practiceSeconds >= dailyGoalSeconds;
  await db.put('daily_progress', {
    date: localDate,
    practiceSeconds,
    completedSessions: (existing?.completedSessions ?? 0) + 1,
    goalSeconds: dailyGoalSeconds,
    goalCompleted,
    streakCount: computeNextStreak(existing, prevDay, goalCompleted),
    quests,
  });
}

async function saveOptionalGhostAndAchievements(
  input: CompleteSessionInput,
): Promise<void> {
  const db = await getDb();
  const { session, passageHash, ghostSamples } = input;
  if (ghostSamples && ghostSamples.length > 1 && session.completed) {
    const ghost: GhostReplay = {
      id: `ghost-${session.id}`,
      sessionId: session.id,
      passageId: session.passageId,
      passageHash,
      language: session.language,
      errorPolicy: session.errorPolicy,
      duration: session.duration,
      progressSamples: ghostSamples,
      createdAt: session.finishedAt,
    };
    await db.put('ghost_replays', ghost);
  }
  const [existingAch, allSessions, allGames, allDaily] = await Promise.all([
    db.getAll('achievements'),
    db.getAll('practice_sessions'),
    db.getAll('game_results'),
    db.getAll('daily_progress'),
  ]);
  const evaluated = evaluateAchievements(existingAch, allSessions, allGames, allDaily, session.finishedAt);
  for (const record of evaluated) await db.put('achievements', record);
}

export async function completePracticeSession(input: CompleteSessionInput): Promise<void> {
  const db = await getDb();
  const { session, gameResult, dailyGoalSeconds } = input;
  const localDate = input.localDate ?? getLocalDateString();
  if (await db.get('practice_sessions', session.id)) return;

  await db.put('practice_sessions', session);
  if (gameResult) await db.put('game_results', gameResult);
  const existingLb = await db.getFromIndex('leaderboard_entries', 'by_session', session.id);
  if (!existingLb && session.completed) {
    await db.put('leaderboard_entries', buildLeaderboardEntry(session, gameResult));
  }
  await upsertDailyProgress(localDate, session, dailyGoalSeconds, gameResult);
  await saveOptionalGhostAndAchievements(input);
}

export async function updateSessionPlayerName(sessionId: string, newPlayerName: string): Promise<void> {
  const trimmed = newPlayerName.trim();
  if (!trimmed) return;
  const db = await getDb();
  const session = await db.get('practice_sessions', sessionId);
  if (session) {
    await db.put('practice_sessions', { ...session, playerName: trimmed });
  }
  const lb = await db.getFromIndex('leaderboard_entries', 'by_session', sessionId);
  if (lb) {
    await db.put('leaderboard_entries', { ...lb, playerName: trimmed });
  }
}
