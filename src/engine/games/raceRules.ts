import type { GhostProgressSample, LanguageCode } from '@/types/schema';

function lerpSample(
  prev: GhostProgressSample,
  curr: GhostProgressSample,
  elapsedMs: number,
): number {
  const span = curr.elapsedMs - prev.elapsedMs;
  if (span <= 0) return curr.progressRatio;
  const ratio = (elapsedMs - prev.elapsedMs) / span;
  return prev.progressRatio + (curr.progressRatio - prev.progressRatio) * ratio;
}

export function interpolateGhostProgress(
  samples: readonly GhostProgressSample[],
  elapsedMs: number,
): number {
  const last = samples[samples.length - 1];
  if (!last || elapsedMs <= 0) return 0;
  if (elapsedMs >= last.elapsedMs) return last.progressRatio;
  for (let i = 1; i < samples.length; i += 1) {
    const prev = samples[i - 1];
    const curr = samples[i];
    if (prev && curr && elapsedMs <= curr.elapsedMs) {
      return lerpSample(prev, curr, elapsedMs);
    }
  }
  return last.progressRatio;
}

export function computeTargetSpeedProgress(
  language: LanguageCode,
  targetSpeed: number,
  elapsedMs: number,
  totalTargetChars: number,
): number {
  if (totalTargetChars <= 0) return 1;
  const elapsedMinutes = Math.max(0, elapsedMs) / 60_000;
  const charsPerMinute = language === 'en' ? targetSpeed * 5 : targetSpeed;
  const expectedChars = charsPerMinute * elapsedMinutes;
  return Math.min(1, expectedChars / totalTargetChars);
}
