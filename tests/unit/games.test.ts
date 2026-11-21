import { describe, expect, it } from 'vitest';
import { interpolateGhostProgress, computeTargetSpeedProgress } from '@/engine/games/raceRules';
import {
  calculateChallengeScore,
  calculateSurvivalTimeBonusMs,
  evaluatePerfectRunTier,
  generateDailyQuests,
  getComboMultiplier,
} from '@/engine/games/challengeRules';
import {
  CHASE_DIFFICULTY_CONFIG,
  calculateChaseGameScore,
  getChaseBoostMultiplier,
  stepChaseState,
  createInitialChaseState,
} from '@/engine/games/chaseRules';

describe('Race Rules', () => {
  it('interpolates ghost progress smoothly across edge cases and intervals', () => {
    const samples = [
      { elapsedMs: 0, progressRatio: 0, correctUnits: 0 },
      { elapsedMs: 10_000, progressRatio: 0.4, correctUnits: 10 },
      { elapsedMs: 10_000, progressRatio: 0.5, correctUnits: 12 },
      { elapsedMs: 20_000, progressRatio: 1.0, correctUnits: 20 },
    ];
    expect(interpolateGhostProgress([], 5_000)).toBe(0);
    expect(interpolateGhostProgress(samples, -100)).toBe(0);
    expect(interpolateGhostProgress(samples, 0)).toBe(0);
    expect(interpolateGhostProgress(samples, 5_000)).toBeCloseTo(0.2, 4);
    expect(interpolateGhostProgress(samples, 10_000)).toBeCloseTo(0.4, 4);
    expect(interpolateGhostProgress(samples, 15_000)).toBeCloseTo(0.75, 4);
    expect(interpolateGhostProgress(samples, 20_000)).toBe(1);
    expect(interpolateGhostProgress(samples, 25_000)).toBe(1);
  });

  it('computes target speed progress ratio for EN and ZH with bounds', () => {
    expect(computeTargetSpeedProgress('en', 60, -500, 100)).toBe(0);
    expect(computeTargetSpeedProgress('en', 60, 10_000, 100)).toBeCloseTo(0.5, 4);
    expect(computeTargetSpeedProgress('en', 60, 50_000, 100)).toBe(1);
    expect(computeTargetSpeedProgress('zh', 120, 10_000, 40)).toBeCloseTo(0.5, 4);
    expect(computeTargetSpeedProgress('en', 60, 10_000, 0)).toBe(1);
  });
});

describe('Challenge Rules', () => {
  it('evaluates Perfect Run tiers at exact boundary thresholds', () => {
    expect(evaluatePerfectRunTier(100, 0)).toEqual({ tier: 'perfect', bonus: 1000 });
    expect(evaluatePerfectRunTier(98, 2)).toEqual({ tier: 'excellent', bonus: 600 });
    expect(evaluatePerfectRunTier(98, 3)).toEqual({ tier: 'completed', bonus: 300 });
    expect(evaluatePerfectRunTier(97.9, 1)).toEqual({ tier: 'completed', bonus: 300 });
  });

  it('computes Survival time bonus with 30s decay and non-positive guard', () => {
    expect(calculateSurvivalTimeBonusMs(0, 10)).toBe(0);
    expect(calculateSurvivalTimeBonusMs(-1, 10)).toBe(0);
    expect(calculateSurvivalTimeBonusMs(1, 0)).toBeCloseTo(1200, 1);
    expect(calculateSurvivalTimeBonusMs(1, 29.9)).toBeCloseTo(1200, 1);
    expect(calculateSurvivalTimeBonusMs(1, 30)).toBeCloseTo(1080, 1);
    expect(calculateSurvivalTimeBonusMs(1, 60)).toBeCloseTo(972, 1);
  });

  it('returns Combo Rush multiplier at every boundary', () => {
    expect(getComboMultiplier(0)).toBe(1.0);
    expect(getComboMultiplier(9)).toBe(1.0);
    expect(getComboMultiplier(10)).toBe(1.5);
    expect(getComboMultiplier(24)).toBe(1.5);
    expect(getComboMultiplier(25)).toBe(2.0);
    expect(getComboMultiplier(49)).toBe(2.0);
    expect(getComboMultiplier(50)).toBe(3.0);
    expect(getComboMultiplier(99)).toBe(3.0);
    expect(getComboMultiplier(100)).toBe(4.0);
  });

  it('calculates unified Challenge Score deterministically and clamps bounds', () => {
    expect(
      calculateChallengeScore({
        standardUnits: 20,
        comboBonusPoints: 300,
        accuracy: 95,
        completionBonus: 600,
        remainingSeconds: 10,
      }),
    ).toBe(2826);

    expect(
      calculateChallengeScore({
        standardUnits: 10,
        comboBonusPoints: 0,
        accuracy: -20,
        completionBonus: 0,
        remainingSeconds: -5,
      }),
    ).toBe(0);
  });

  it('generates deterministic 3 Daily Quests per local date', () => {
    const q1 = generateDailyQuests('2026-11-21');
    const q2 = generateDailyQuests('2026-11-21');
    const q3 = generateDailyQuests('2026-11-22');
    expect(q1).toHaveLength(3);
    expect(q1).toEqual(q2);
    expect(q1[0]?.type).toBe('duration');
    expect(q1[0]?.language).toBe('en');
    expect(q1[1]?.type).toBe('accuracy');
    expect(q1[1]?.language).toBe('zh');
    expect(q1[2]?.type).toBe('game');
    expect(q1[2]?.language).toBe('any');
    expect(q1[0]?.id).not.toBe(q3[0]?.id);
  });
});

describe('Chase Rules', () => {
  it('computes boost multipliers at exact combo thresholds (14/15/39/40)', () => {
    expect(getChaseBoostMultiplier(14, 'easy')).toBe(1.0);
    expect(getChaseBoostMultiplier(15, 'easy')).toBe(1.08);
    expect(getChaseBoostMultiplier(39, 'easy')).toBe(1.08);
    expect(getChaseBoostMultiplier(40, 'easy')).toBe(CHASE_DIFFICULTY_CONFIG.easy.maxBoost);
    expect(getChaseBoostMultiplier(40, 'normal')).toBe(1.15);
    expect(getChaseBoostMultiplier(40, 'hard')).toBe(1.12);
    expect(getChaseBoostMultiplier(40, 'expert')).toBe(1.1);
  });

  it('advances police and thief distances, handles boost tiers, and stops stepping after caught/escaped', () => {
    let chase = createInitialChaseState('easy');
    expect(chase.remainingGapMeters).toBe(40);
    expect(chase.boostTier).toBe('normal');

    // Step with speed boost (combo 15): 2 U * 5m * 1.08 = 10.8m; thief = 2.5 * 2 = 5m -> gap = 40 + 5 - 10.8 = 34.2m
    chase = stepChaseState(chase, { deltaStandardUnits: 2, elapsedSeconds: 2, currentCombo: 15 });
    expect(chase.status).toBe('running');
    expect(chase.boostTier).toBe('speed');
    expect(chase.remainingGapMeters).toBe(34.2);

    // Step with super boost (combo 40) to catch thief
    chase = stepChaseState(chase, { deltaStandardUnits: 8, elapsedSeconds: 3, currentCombo: 40 });
    expect(chase.status).toBe('caught');
    expect(chase.boostTier).toBe('super');
    expect(chase.remainingGapMeters).toBe(0);

    // Subsequent steps are no-ops once finished
    expect(stepChaseState(chase, { deltaStandardUnits: 5, elapsedSeconds: 10, currentCombo: 0 })).toBe(chase);

    // Timeout triggers escape at exact maxDurationSeconds (60s for expert)
    const escaped = stepChaseState(createInitialChaseState('expert'), {
      deltaStandardUnits: 1,
      elapsedSeconds: 60,
      currentCombo: 0,
    });
    expect(escaped.status).toBe('escaped');
  });

  it('computes Chase Game Score accurately for caught and escaped outcomes', () => {
    expect(
      calculateChaseGameScore({
        policeDistanceMeters: 100,
        outcome: 'caught',
        remainingSeconds: 20,
        bestCombo: 40,
        difficulty: 'normal',
      }),
    ).toBe(2625);

    expect(
      calculateChaseGameScore({
        policeDistanceMeters: 100,
        outcome: 'escaped',
        remainingSeconds: 10,
        bestCombo: 10,
        difficulty: 'easy',
      }),
    ).toBe(550);
  });
});
