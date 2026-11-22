import { generateDailyQuests } from '@/engine/quests/dailyQuests';
import type {
  DailyProgress,
  DailyQuestItem,
  LeaderboardEntry,
  PracticeSession,
} from '@/types/schema';
import { evaluateAchievements } from './achievements';
import { getDb } from './db';

export interface CompleteSessionInput {
  readonly session: PracticeSession;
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

function buildLeaderboardEntry(session: PracticeSession): LeaderboardEntry {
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
    rankingCategory: 'best-speed',
    score: speed,
    speed,
    accuracy: session.accuracy,
    consistency: session.consistency,
    savedAt: session.finishedAt,
  };
}

function matchesQuestLang(quest: DailyQuestItem, session: PracticeSession): boolean {
  return quest.language === 'any' || quest.language === session.language;
}

function nextQuestValue(quest: DailyQuestItem, session: PracticeSession): number {
  if (quest.type === 'duration' && matchesQuestLang(quest, session)) {
    return quest.currentValue + Math.round(session.duration);
  }
  if (quest.type === 'accuracy' && matchesQuestLang(quest, session)) {
    return Math.max(quest.currentValue, Math.floor(session.accuracy));
  }
  if (quest.type === 'perfect' && session.accuracy >= 98) {
    return quest.currentValue + 1;
  }
  return quest.currentValue;
}

function updateQuestProgress(quest: DailyQuestItem, session: PracticeSession): DailyQuestItem {
  if (quest.completed) return quest;
  const nextVal = nextQuestValue(quest, session);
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
): Promise<void> {
  const db = await getDb();
  const [existing, prevDay] = await Promise.all([
    db.get('daily_progress', localDate),
    db.get('daily_progress', getPreviousDateString(localDate)),
  ]);
  const quests = (existing?.quests ?? generateDailyQuests(localDate)).map((q) =>
    updateQuestProgress(q, session),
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

async function refreshAchievements(finishedAt: string): Promise<void> {
  const db = await getDb();
  const [existingAch, allSessions, allDaily] = await Promise.all([
    db.getAll('achievements'),
    db.getAll('practice_sessions'),
    db.getAll('daily_progress'),
  ]);
  const evaluated = evaluateAchievements(existingAch, allSessions, allDaily, finishedAt);
  for (const record of evaluated) await db.put('achievements', record);
}

export async function completePracticeSession(input: CompleteSessionInput): Promise<void> {
  const db = await getDb();
  const { session, dailyGoalSeconds } = input;
  const localDate = input.localDate ?? getLocalDateString();
  if (await db.get('practice_sessions', session.id)) return;

  await db.put('practice_sessions', session);
  const existingLb = await db.getFromIndex('leaderboard_entries', 'by_session', session.id);
  if (!existingLb && session.completed) {
    await db.put('leaderboard_entries', buildLeaderboardEntry(session));
  }
  await upsertDailyProgress(localDate, session, dailyGoalSeconds);
  await refreshAchievements(session.finishedAt);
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
