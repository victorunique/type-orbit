import type { DailyQuestItem } from '@/types/schema';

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
    createQuest(`${localDate}-q3`, 'Complete 1 Classic session with 98%+ accuracy', 'perfect', 'any', 1),
  ];
}
