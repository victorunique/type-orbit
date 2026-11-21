import type { AchievementRecord, DailyProgress, GameResult, PracticeSession } from '@/types/schema';

export interface AchievementDefinition {
  readonly id: string;
  readonly category: 'Speed' | 'Accuracy' | 'Consistency' | 'Practice' | 'Games' | 'Library';
  readonly title: string;
  readonly description: string;
  readonly target: number;
}

export const ACHIEVEMENT_DEFINITIONS: readonly AchievementDefinition[] = [
  { id: 'speed-starter', category: 'Speed', title: 'Speed Starter', description: 'Reach 40 WPM (EN) or 60 CPM (ZH).', target: 40 },
  { id: 'speed-star', category: 'Speed', title: 'Speed Star', description: 'Reach 70 WPM (EN) or 110 CPM (ZH).', target: 70 },
  { id: 'lightning-fingers', category: 'Speed', title: 'Lightning Fingers', description: 'Reach 100 WPM (EN) or 160 CPM (ZH).', target: 100 },
  { id: 'sharp-eye', category: 'Accuracy', title: 'Sharp Eye', description: 'Finish a session with 96%+ accuracy.', target: 96 },
  { id: 'clean-run', category: 'Accuracy', title: 'Clean Run', description: 'Finish a session with 99%+ accuracy.', target: 99 },
  { id: 'perfect-typist', category: 'Accuracy', title: 'Perfect Typist', description: 'Finish a session with 100% accuracy.', target: 100 },
  { id: 'steady-hands', category: 'Consistency', title: 'Steady Hands', description: 'Achieve 85%+ consistency.', target: 85 },
  { id: 'rhythm-master', category: 'Consistency', title: 'Rhythm Master', description: 'Achieve 95%+ consistency.', target: 95 },
  { id: 'first-steps', category: 'Practice', title: 'First Steps', description: 'Complete your first practice session.', target: 1 },
  { id: 'habit-hero', category: 'Practice', title: 'Habit Hero', description: 'Reach a 3-day practice streak.', target: 3 },
  { id: 'practice-veteran', category: 'Practice', title: 'Practice Veteran', description: 'Complete 25 practice sessions.', target: 25 },
  { id: 'ghost-buster', category: 'Games', title: 'Ghost Buster', description: 'Win a Race mode match.', target: 1 },
  { id: 'chase-champion', category: 'Games', title: 'Chase Champion', description: 'Catch the thief in Chase mode.', target: 1 },
  { id: 'combo-master', category: 'Games', title: 'Combo Master', description: 'Reach a 50+ combo in any session.', target: 50 },
  { id: 'bookworm', category: 'Library', title: 'Bookworm', description: 'Complete 5 distinct passages.', target: 5 },
  { id: 'knowledge-explorer', category: 'Library', title: 'Knowledge Explorer', description: 'Complete 15 distinct passages.', target: 15 },
];

interface AggregateStats {
  readonly bestEn: number;
  readonly bestZh: number;
  readonly bestAcc: number;
  readonly bestCons: number;
  readonly bestStreak: number;
  readonly bestCombo: number;
  readonly totalSessions: number;
  readonly raceWins: number;
  readonly chaseWins: number;
  readonly distinctPassages: number;
}

function summarizeStats(
  sessions: readonly PracticeSession[],
  games: readonly GameResult[],
  dailyList: readonly DailyProgress[],
): AggregateStats {
  return {
    bestEn: Math.max(0, ...sessions.map((s) => s.wpm)),
    bestZh: Math.max(0, ...sessions.map((s) => s.cpm)),
    bestAcc: Math.floor(Math.max(0, ...sessions.map((s) => s.accuracy))),
    bestCons: Math.floor(Math.max(0, ...sessions.map((s) => s.consistency))),
    bestStreak: Math.max(0, ...dailyList.map((d) => d.streakCount)),
    bestCombo: Math.max(0, ...games.map((g) => g.bestCombo)),
    totalSessions: sessions.length,
    raceWins: games.filter((g) => g.gameMode === 'race' && g.outcome === 'win').length,
    chaseWins: games.filter((g) => g.gameMode === 'chase' && g.outcome === 'win').length,
    distinctPassages: new Set(sessions.map((s) => s.passageId)).size,
  };
}

function computeProgress(def: AchievementDefinition, s: AggregateStats): number {
  const map: Readonly<Record<string, number>> = {
    'speed-starter': Math.max(s.bestEn, Math.round((s.bestZh / 60) * 40)),
    'speed-star': Math.max(s.bestEn, Math.round((s.bestZh / 110) * 70)),
    'lightning-fingers': Math.max(s.bestEn, Math.round((s.bestZh / 160) * 100)),
    'sharp-eye': s.bestAcc,
    'clean-run': s.bestAcc,
    'perfect-typist': s.bestAcc,
    'steady-hands': s.bestCons,
    'rhythm-master': s.bestCons,
    'first-steps': s.totalSessions,
    'habit-hero': s.bestStreak,
    'practice-veteran': s.totalSessions,
    'ghost-buster': s.raceWins,
    'chase-champion': s.chaseWins,
    'combo-master': s.bestCombo,
    bookworm: s.distinctPassages,
    'knowledge-explorer': s.distinctPassages,
  };
  return map[def.id] ?? 0;
}

export function evaluateAchievements(
  existing: readonly AchievementRecord[],
  sessions: readonly PracticeSession[],
  games: readonly GameResult[],
  dailyList: readonly DailyProgress[],
  nowIso: string,
): AchievementRecord[] {
  const byId = new Map(existing.map((r) => [r.achievementId, r]));
  const stats = summarizeStats(sessions, games, dailyList);
  return ACHIEVEMENT_DEFINITIONS.map((def) => {
    const prev = byId.get(def.id);
    const progress = Math.min(def.target, computeProgress(def, stats));
    const unlockedAt = prev?.unlockedAt ?? (progress >= def.target ? nowIso : undefined);
    return { id: def.id, achievementId: def.id, progress, target: def.target, unlockedAt };
  });
}
