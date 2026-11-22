import { describe, expect, it } from 'vitest';
import { generateDailyQuests } from '@/engine/quests/dailyQuests';

describe('Daily Quests Generator', () => {
  it('generates deterministic English duration and Chinese accuracy quests', () => {
    const q1 = generateDailyQuests('2026-11-21');
    const q2 = generateDailyQuests('2026-11-21');
    expect(q1).toEqual(q2);
    expect(q1).toHaveLength(3);

    const [durQuest, accQuest] = q1;
    expect(durQuest).toBeDefined();
    expect(accQuest).toBeDefined();
    if (!durQuest || !accQuest) return;

    expect(durQuest.id).toBe('2026-11-21-q1');
    expect(durQuest.type).toBe('duration');
    expect(durQuest.language).toBe('en');
    expect([60, 120, 180]).toContain(durQuest.targetValue);
    expect(durQuest.title).toBe(`Practice for ${durQuest.targetValue} seconds in English`);

    expect(accQuest.id).toBe('2026-11-21-q2');
    expect(accQuest.type).toBe('accuracy');
    expect(accQuest.language).toBe('zh');
    expect([95, 96, 98]).toContain(accQuest.targetValue);
    expect(accQuest.title).toBe(`Reach ${accQuest.targetValue}% accuracy in Chinese`);
  });

  it('generates the Classic high-accuracy third quest with initial zero progress', () => {
    const quests = generateDailyQuests('2026-11-21');
    const third = quests[2];
    expect(third).toEqual({
      id: '2026-11-21-q3',
      title: 'Complete 1 Classic session with 98%+ accuracy',
      type: 'perfect',
      language: 'any',
      targetValue: 1,
      currentValue: 0,
      completed: false,
    });
    expect(quests.every((q) => q.currentValue === 0 && !q.completed)).toBe(true);
  });

  it('varies duration and accuracy targets across different dates', () => {
    const dates = Array.from({ length: 15 }, (_, i) => `2026-11-${String(i + 1).padStart(2, '0')}`);
    const durations = new Set(dates.map((d) => generateDailyQuests(d)[0]?.targetValue));
    const accuracies = new Set(dates.map((d) => generateDailyQuests(d)[1]?.targetValue));
    expect(durations.size).toBeGreaterThan(1);
    expect(accuracies.size).toBeGreaterThan(1);
    expect(generateDailyQuests('2026-11-22')[0]?.id).toBe('2026-11-22-q1');
  });
});
