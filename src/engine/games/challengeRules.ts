import type { DailyQuestItem } from '@/types/schema';

export interface PerfectRunEvaluation {
  readonly tier: 'perfect' | 'excellent' | 'completed';
  readonly bonus: number;
}

export interface ChallengeScoreInput {
  readonly standardUnits: number;
  readonly comboBonusPoints: number;
  readonly accuracy: number;
  readonly completionBonus: number;
  readonly remainingSeconds: number;
}

export const SURVIVAL_INITIAL_MS = 20_000;
export const SURVIVAL_MAX_MS = 45_000;
export const SURVIVAL_MAX_ELAPSED_MS = 300_000;

export function evaluatePerfectRunTier(
  accuracy: number,
  errorCount: number,
): PerfectRunEvaluation {
  if (accuracy === 100 && errorCount === 0) return { tier: 'perfect', bonus: 1000 };
  if (accuracy >= 98 && errorCount <= 2) return { tier: 'excellent', bonus: 600 };
  return { tier: 'completed', bonus: 300 };
}

export function calculateSurvivalTimeBonusMs(
  deltaStandardUnits: number,
  elapsedSeconds: number,
): number {
  if (deltaStandardUnits <= 0) return 0;
  const decaySteps = Math.floor(Math.max(0, elapsedSeconds) / 30);
  const decayFactor = 0.9 ** decaySteps;
  return deltaStandardUnits * 1200 * decayFactor;
}

export function getComboMultiplier(currentCombo: number): number {
  if (currentCombo >= 100) return 4.0;
  if (currentCombo >= 50) return 3.0;
  if (currentCombo >= 25) return 2.0;
  if (currentCombo >= 10) return 1.5;
  return 1.0;
}

export function calculateChallengeScore(input: ChallengeScoreInput): number {
  const baseProgress = input.standardUnits * 100;
  const accuracyFactor = (Math.max(0, Math.min(100, input.accuracy)) / 100) ** 2;
  const timeBonus = Math.max(0, input.remainingSeconds) * 15;
  return Math.round(
    (baseProgress + input.comboBonusPoints) * accuracyFactor + input.completionBonus + timeBonus,
  );
}

function hashDateSeed(dateStr: string): number {
  let hash = 2166136261;
  for (let i = 0; i < dateStr.length; i += 1) {
    hash ^= dateStr.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return Math.abs(hash);
}

function createQuest(
  id: string,
  title: string,
  type: DailyQuestItem['type'],
  language: DailyQuestItem['language'],
  targetValue: number,
): DailyQuestItem {
  return { id, title, type, language, targetValue, currentValue: 0, completed: false };
}

export function generateDailyQuests(localDate: string): DailyQuestItem[] {
  const seed = hashDateSeed(localDate);
  const durationTargets = [60, 120, 180] as const;
  const accuracyTargets = [95, 96, 98] as const;
  const dur = durationTargets[seed % durationTargets.length] ?? 60;
  const acc = accuracyTargets[(seed >> 2) % accuracyTargets.length] ?? 95;
  return [
    createQuest(`${localDate}-q1`, `Practice for ${dur} seconds in English`, 'duration', 'en', dur),
    createQuest(`${localDate}-q2`, `Reach ${acc}% accuracy in Chinese`, 'accuracy', 'zh', acc),
    createQuest(`${localDate}-q3`, 'Complete 1 Perfect Run or Chase victory', 'game', 'any', 1),
  ];
}
