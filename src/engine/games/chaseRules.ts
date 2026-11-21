import type { DifficultyLevel } from '@/types/schema';

export interface ChaseDifficultySpec {
  readonly thiefSpeedMetersPerSec: number;
  readonly initialGapMeters: number;
  readonly maxDurationSeconds: number;
  readonly maxBoost: number;
  readonly difficultyMultiplier: number;
}

export const CHASE_DIFFICULTY_CONFIG: Readonly<Record<DifficultyLevel, ChaseDifficultySpec>> = {
  easy: {
    thiefSpeedMetersPerSec: 2.5,
    initialGapMeters: 40,
    maxDurationSeconds: 90,
    maxBoost: 1.2,
    difficultyMultiplier: 1.0,
  },
  normal: {
    thiefSpeedMetersPerSec: 250 / 60,
    initialGapMeters: 60,
    maxDurationSeconds: 90,
    maxBoost: 1.15,
    difficultyMultiplier: 1.25,
  },
  hard: {
    thiefSpeedMetersPerSec: 350 / 60,
    initialGapMeters: 75,
    maxDurationSeconds: 75,
    maxBoost: 1.12,
    difficultyMultiplier: 1.5,
  },
  expert: {
    thiefSpeedMetersPerSec: 7.5,
    initialGapMeters: 90,
    maxDurationSeconds: 60,
    maxBoost: 1.1,
    difficultyMultiplier: 2.0,
  },
};

export interface ChaseState {
  readonly difficulty: DifficultyLevel;
  readonly policeDistanceMeters: number;
  readonly thiefDistanceMeters: number;
  readonly remainingGapMeters: number;
  readonly boostTier: 'normal' | 'speed' | 'super';
  readonly boostMultiplier: number;
  readonly status: 'running' | 'caught' | 'escaped';
}

export interface ChaseStepInput {
  readonly deltaStandardUnits: number;
  readonly elapsedSeconds: number;
  readonly currentCombo: number;
}

export interface ChaseScoreInput {
  readonly policeDistanceMeters: number;
  readonly outcome: 'caught' | 'escaped';
  readonly remainingSeconds: number;
  readonly bestCombo: number;
  readonly difficulty: DifficultyLevel;
}

export function getChaseBoostMultiplier(
  currentCombo: number,
  difficulty: DifficultyLevel,
): number {
  const spec = CHASE_DIFFICULTY_CONFIG[difficulty];
  if (currentCombo >= 40) return spec.maxBoost;
  if (currentCombo >= 15) return 1.08;
  return 1.0;
}

export function createInitialChaseState(difficulty: DifficultyLevel): ChaseState {
  const spec = CHASE_DIFFICULTY_CONFIG[difficulty];
  return {
    difficulty,
    policeDistanceMeters: 0,
    thiefDistanceMeters: 0,
    remainingGapMeters: spec.initialGapMeters,
    boostTier: 'normal',
    boostMultiplier: 1.0,
    status: 'running',
  };
}

export function stepChaseState(state: ChaseState, input: ChaseStepInput): ChaseState {
  if (state.status !== 'running') return state;
  const spec = CHASE_DIFFICULTY_CONFIG[state.difficulty];
  const boostMultiplier = getChaseBoostMultiplier(input.currentCombo, state.difficulty);
  const boostTier = input.currentCombo >= 40 ? 'super' : input.currentCombo >= 15 ? 'speed' : 'normal';
  const policeDistance = state.policeDistanceMeters + input.deltaStandardUnits * 5 * boostMultiplier;
  const thiefDistance = Math.max(0, input.elapsedSeconds) * spec.thiefSpeedMetersPerSec;
  const gap = Math.max(0, spec.initialGapMeters + thiefDistance - policeDistance);
  const status =
    gap <= 0 ? 'caught' : input.elapsedSeconds >= spec.maxDurationSeconds ? 'escaped' : 'running';

  return {
    ...state,
    policeDistanceMeters: policeDistance,
    thiefDistanceMeters: thiefDistance,
    remainingGapMeters: Math.round(gap * 10) / 10,
    boostTier,
    boostMultiplier,
    status,
  };
}

export function calculateChaseGameScore(input: ChaseScoreInput): number {
  const spec = CHASE_DIFFICULTY_CONFIG[input.difficulty];
  const captureBonus =
    input.outcome === 'caught' ? 1000 + Math.max(0, input.remainingSeconds) * 20 : 0;
  const raw = input.policeDistanceMeters * 5 + captureBonus + input.bestCombo * 5;
  return Math.round(raw * spec.difficultyMultiplier);
}
