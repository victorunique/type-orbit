import type { LanguageCode } from '@/types/schema';

export interface MetricsInput {
  readonly language: LanguageCode;
  readonly correctChars: number;
  readonly correctCjk: number;
  readonly correctAlnum: number;
  readonly firstAttemptCorrect: number;
  readonly evaluatedAttempts: number;
  readonly activeDurationMs: number;
  readonly speedSamples: readonly number[];
}

export interface MetricsSnapshot {
  readonly wpm: number;
  readonly cpm: number;
  readonly netSpeed: number;
  readonly rawSpeed: number;
  readonly accuracy: number;
  readonly consistency: number;
  readonly standardUnits: number;
}

const MIN_DURATION_MS = 500;

export function calculateEnglishWpm(correctChars: number, activeDurationMs: number): number {
  if (activeDurationMs < MIN_DURATION_MS || correctChars <= 0) return 0;
  const elapsedMinutes = activeDurationMs / 60_000;
  return Math.round(correctChars / 5 / elapsedMinutes);
}

export function calculateChineseEquivalents(correctCjk: number, correctAlnum: number): number {
  return correctCjk + correctAlnum / 5;
}

export function calculateChineseCpm(
  correctCjk: number,
  correctAlnum: number,
  activeDurationMs: number,
): number {
  const cce = calculateChineseEquivalents(correctCjk, correctAlnum);
  if (activeDurationMs < MIN_DURATION_MS || cce <= 0) return 0;
  const elapsedMinutes = activeDurationMs / 60_000;
  return Math.round(cce / elapsedMinutes);
}

export function calculateStandardUnits(
  language: LanguageCode,
  correctChars: number,
  correctCjk: number,
  correctAlnum: number,
): number {
  if (language === 'en') return correctChars / 5;
  return calculateChineseEquivalents(correctCjk, correctAlnum) / 2.5;
}

export function calculateAccuracy(
  firstAttemptCorrect: number,
  evaluatedAttempts: number,
): number {
  if (evaluatedAttempts <= 0) return 100;
  const ratio = Math.min(1, Math.max(0, firstAttemptCorrect / evaluatedAttempts));
  return Math.round(ratio * 1000) / 10;
}

export function calculateConsistency(speedSamples: readonly number[]): number {
  if (speedSamples.length < 3) return 100;
  const mean = speedSamples.reduce((sum, val) => sum + val, 0) / speedSamples.length;
  if (mean <= 0) return 100;
  const variance =
    speedSamples.reduce((sum, val) => sum + (val - mean) ** 2, 0) / speedSamples.length;
  const cv = Math.sqrt(variance) / mean;
  return Math.max(0, Math.min(100, Math.round((1 - cv) * 100)));
}

export function calculateMetricsSnapshot(input: MetricsInput): MetricsSnapshot {
  const wpm = input.language === 'en' ? calculateEnglishWpm(input.correctChars, input.activeDurationMs) : 0;
  const cpm =
    input.language === 'zh'
      ? calculateChineseCpm(input.correctCjk, input.correctAlnum, input.activeDurationMs)
      : 0;
  const rawSpeed =
    input.language === 'en'
      ? calculateEnglishWpm(input.evaluatedAttempts, input.activeDurationMs)
      : calculateChineseCpm(input.evaluatedAttempts, 0, input.activeDurationMs);
  return {
    wpm,
    cpm,
    netSpeed: input.language === 'en' ? wpm : cpm,
    rawSpeed,
    accuracy: calculateAccuracy(input.firstAttemptCorrect, input.evaluatedAttempts),
    consistency: calculateConsistency(input.speedSamples),
    standardUnits: calculateStandardUnits(
      input.language,
      input.correctChars,
      input.correctCjk,
      input.correctAlnum,
    ),
  };
}
