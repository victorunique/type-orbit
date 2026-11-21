import { describe, expect, it } from 'vitest';
import {
  calculateAccuracy,
  calculateChineseCpm,
  calculateConsistency,
  calculateEnglishWpm,
  calculateMetricsSnapshot,
  calculateStandardUnits,
} from '@/engine/scoring/scoringEngine';

describe('ScoringEngine', () => {
  it('computes English WPM and Raw WPM accurately with short-duration guard', () => {
    expect(calculateEnglishWpm(300, 60_000)).toBe(60);
    expect(calculateEnglishWpm(125, 30_000)).toBe(50);
    expect(calculateEnglishWpm(10, 400)).toBe(0);
    expect(calculateEnglishWpm(0, 60_000)).toBe(0);
  });

  it('computes Chinese mixed CJK + alphanumeric CPM accurately', () => {
    // 100 CJK + 25 ASCII alnum (= 5 equiv) = 105 in 1 min => 105 CPM
    expect(calculateChineseCpm(100, 25, 60_000)).toBe(105);
    expect(calculateChineseCpm(60, 0, 30_000)).toBe(120);
    expect(calculateChineseCpm(10, 5, 300)).toBe(0);
  });

  it('computes bilingual Standard Progress Units U', () => {
    expect(calculateStandardUnits('en', 50, 0, 50)).toBe(10);
    // 25 CJK + 0 alnum => 25 / 2.5 = 10 U
    expect(calculateStandardUnits('zh', 25, 25, 0)).toBe(10);
    // 20 CJK + 25 alnum (5 equiv) = 25 equiv => 10 U
    expect(calculateStandardUnits('zh', 45, 20, 25)).toBe(10);
  });

  it('computes Accuracy based on first-attempt correct characters vs total attempts', () => {
    expect(calculateAccuracy(0, 0)).toBe(100);
    expect(calculateAccuracy(95, 100)).toBe(95);
    expect(calculateAccuracy(98, 101)).toBe(97);
    expect(calculateAccuracy(105, 100)).toBe(100);
  });

  it('computes Consistency with edge-case guards for < 3 samples or zero mean', () => {
    expect(calculateConsistency([])).toBe(100);
    expect(calculateConsistency([60, 62])).toBe(100);
    expect(calculateConsistency([0, 0, 0])).toBe(100);
    expect(calculateConsistency([60, 60, 60, 60])).toBe(100);
    const variable = calculateConsistency([40, 80, 40, 80]);
    expect(variable).toBeGreaterThan(50);
    expect(variable).toBeLessThan(80);
  });

  it('produces a full MetricsSnapshot for both English and Chinese', () => {
    const enSnap = calculateMetricsSnapshot({
      language: 'en',
      correctChars: 250,
      correctCjk: 0,
      correctAlnum: 200,
      firstAttemptCorrect: 240,
      evaluatedAttempts: 255,
      activeDurationMs: 60_000,
      speedSamples: [48, 50, 52],
    });
    expect(enSnap.wpm).toBe(50);
    expect(enSnap.cpm).toBe(0);
    expect(enSnap.rawSpeed).toBe(51);
    expect(enSnap.accuracy).toBe(94.1);
    expect(enSnap.consistency).toBeGreaterThan(90);

    const zhSnap = calculateMetricsSnapshot({
      language: 'zh',
      correctChars: 130,
      correctCjk: 115,
      correctAlnum: 25,
      firstAttemptCorrect: 120,
      evaluatedAttempts: 125,
      activeDurationMs: 60_000,
      speedSamples: [115, 120, 125],
    });
    expect(zhSnap.cpm).toBe(120);
    expect(zhSnap.wpm).toBe(0);
    expect(zhSnap.accuracy).toBe(96);
  });
});
