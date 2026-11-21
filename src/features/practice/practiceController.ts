import { getReadingProgress, saveReadingProgress } from '@/storage/db';
import { calculateChallengeScore, evaluatePerfectRunTier } from '@/engine/games/challengeRules';
import { calculateChaseGameScore, type ChaseState } from '@/engine/games/chaseRules';
import type { MatchConfig } from '@/engine/matcher/textMatcher';
import type { MetricsSnapshot } from '@/engine/scoring/scoringEngine';
import type { TypingSessionState } from '@/engine/typing/typingStateMachine';
import {
  SCORING_VERSION,
  type ChallengeSubMode,
  type DifficultyLevel,
  type GameMode,
  type GameResult,
  type LanguageCode,
  type Passage,
  type PracticeSession,
  type PunctuationSettings,
  type SpeedSample,
  type UserSettings,
} from '@/types/schema';

export interface PracticeRouteConfig {
  readonly mode: GameMode;
  readonly language: LanguageCode;
  readonly practiceType: string;
  readonly challengeSub: ChallengeSubMode;
  readonly difficulty: DifficultyLevel;
  readonly targetDurationSec: number;
  readonly requestedPassageId: string | null;
  readonly segmentIndexParam: string | null;
  readonly opponentType: string;
}

export function parsePracticeRoute(rawMode: string | undefined, params: URLSearchParams): PracticeRouteConfig {
  const mode = (['classic', 'race', 'challenge', 'chase'].includes(rawMode ?? '') ? rawMode : 'classic') as GameMode;
  const challengeSub = (params.get('sub') ?? 'perfect-run') as ChallengeSubMode;
  return {
    mode,
    language: params.get('lang') === 'zh' ? 'zh' : 'en',
    practiceType: params.get('type') ?? (mode === 'challenge' ? challengeSub : 'passage'),
    challengeSub,
    difficulty: (params.get('diff') ?? 'normal') as DifficultyLevel,
    targetDurationSec: Number(params.get('duration') ?? '60'),
    requestedPassageId: params.get('passageId'),
    segmentIndexParam: params.get('segment'),
    opponentType: params.get('opponent') ?? 'best',
  };
}

export function buildMatchConfig(
  language: LanguageCode,
  errorPolicy: MatchConfig['errorPolicy'],
  p: PunctuationSettings,
): MatchConfig {
  return {
    language,
    errorPolicy,
    caseSensitive: p.caseSensitive,
    includePunctuation: p.includePunctuation,
    normaliseSpaces: p.normaliseSpaces,
    chinesePunctuationCompatible: language === 'zh' && p.chinesePunctuationCompatible,
  };
}

export interface GameResultBuildInput {
  readonly sessionId: string;
  readonly mode: GameMode;
  readonly subMode: ChallengeSubMode;
  readonly difficulty: DifficultyLevel;
  readonly accuracy: number;
  readonly errorCount: number;
  readonly bestCombo: number;
  readonly durationSec: number;
  readonly standardUnits: number;
  readonly comboBonusPoints: number;
  readonly remainingSec: number;
  readonly raceWon: boolean;
  readonly chase: ChaseState;
}

function buildChallengeResult(p: GameResultBuildInput): GameResult {
  const perf =
    p.subMode === 'perfect-run'
      ? evaluatePerfectRunTier(p.accuracy, p.errorCount)
      : { tier: 'completed' as const, bonus: 300 };
  const gameScore = calculateChallengeScore({
    standardUnits: p.standardUnits,
    comboBonusPoints: p.comboBonusPoints,
    accuracy: p.accuracy,
    completionBonus: perf.bonus,
    remainingSeconds: p.remainingSec,
  });
  return {
    id: `gr-${p.sessionId}`,
    sessionId: p.sessionId,
    gameMode: 'challenge',
    difficulty: p.difficulty,
    outcome: perf.tier,
    gameScore,
    bestCombo: p.bestCombo,
    gameDuration: p.durationSec,
    gameMetadata: { subMode: p.subMode, tier: perf.tier },
  };
}

function buildChaseResult(p: GameResultBuildInput): GameResult {
  const caught = p.chase.status === 'caught';
  const gameScore = calculateChaseGameScore({
    policeDistanceMeters: p.chase.policeDistanceMeters,
    outcome: caught ? 'caught' : 'escaped',
    remainingSeconds: p.remainingSec,
    bestCombo: p.bestCombo,
    difficulty: p.difficulty,
  });
  return {
    id: `gr-${p.sessionId}`,
    sessionId: p.sessionId,
    gameMode: 'chase',
    difficulty: p.difficulty,
    outcome: caught ? 'win' : 'lose',
    gameScore,
    bestCombo: p.bestCombo,
    gameDuration: p.durationSec,
    gameMetadata: { caught, remainingGapMeters: p.chase.remainingGapMeters },
  };
}

export function buildFinalGameResult(p: GameResultBuildInput): GameResult | undefined {
  if (p.mode === 'classic') return undefined;
  if (p.mode === 'challenge') return buildChallengeResult(p);
  if (p.mode === 'chase') return buildChaseResult(p);
  return {
    id: `gr-${p.sessionId}`,
    sessionId: p.sessionId,
    gameMode: 'race',
    difficulty: p.difficulty,
    outcome: p.raceWon ? 'win' : 'lose',
    gameScore: Math.round(p.standardUnits * 100 + (p.raceWon ? 500 : 0)),
    bestCombo: p.bestCombo,
    gameDuration: p.durationSec,
    gameMetadata: { won: p.raceWon },
  };
}

export function buildPracticeSessionRecord(params: {
  sessionId: string;
  passage: Passage;
  completedPassageIds: readonly string[];
  route: PracticeRouteConfig;
  settings: UserSettings;
  finalState: TypingSessionState;
  snap: MetricsSnapshot;
  durationSec: number;
  speedTimeline: readonly SpeedSample[];
  startedAtIso: string;
}): PracticeSession {
  const { sessionId, passage, completedPassageIds, route, settings, finalState, snap, durationSec, speedTimeline, startedAtIso } = params;
  const targetDurationSeconds = route.mode === 'classic' && route.practiceType === 'time' ? route.targetDurationSec : undefined;
  return {
    id: sessionId, playerName: settings.activePlayerName, passageId: passage.id, passageTitle: passage.title,
    completedPassageIds, passageVersion: passage.contentVersion, language: route.language, gameMode: route.mode,
    practiceType: route.practiceType, difficulty: route.difficulty, errorPolicy: settings.errorPolicy,
    duration: durationSec, targetDurationSeconds, correctCharacters: finalState.correctChars,
    evaluatedAttempts: finalState.evaluatedAttempts, errorCount: finalState.errorCount,
    correctionCount: finalState.correctionCount, accuracy: snap.accuracy, rawSpeed: snap.rawSpeed,
    wpm: snap.wpm, cpm: snap.cpm, bestSpeed: Math.max(snap.netSpeed, ...speedTimeline.map((s) => s.netSpeed)),
    consistency: snap.consistency, speedTimeline, errorTimeline: finalState.errorTimeline,
    completed: true, startedAt: startedAtIso, finishedAt: new Date().toISOString(), scoringVersion: SCORING_VERSION,
  };
}

export async function markReadingSegmentCompleted(passageId: string, segIdx: number): Promise<void> {
  const rp = await getReadingProgress(passageId);
  if (!rp) return;
  const done = rp.completedSegmentIndices.includes(segIdx)
    ? rp.completedSegmentIndices
    : [...rp.completedSegmentIndices, segIdx];
  const nowIso = new Date().toISOString();
  await saveReadingProgress({
    ...rp,
    completedSegmentIndices: done,
    currentSegmentIndex: Math.min(rp.totalSegments - 1, segIdx + 1),
    lastPractisedAt: nowIso,
    updatedAt: nowIso,
  });
}
