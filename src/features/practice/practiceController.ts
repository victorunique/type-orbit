import { getReadingProgress, saveReadingProgress } from '@/storage/db';
import type { MatchConfig } from '@/engine/matcher/textMatcher';
import type { MetricsSnapshot } from '@/engine/scoring/scoringEngine';
import type { TypingSessionState } from '@/engine/typing/typingStateMachine';
import {
  SCORING_VERSION,
  type ClassicPracticeType,
  type DifficultyLevel,
  type GameMode,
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
  readonly practiceType: ClassicPracticeType;
  readonly difficulty: DifficultyLevel;
  readonly targetDurationSec: number;
  readonly requestedPassageId: string | null;
  readonly segmentIndexParam: string | null;
}

const VALID_PRACTICE_TYPES: readonly ClassicPracticeType[] = ['passage', 'time', 'focus', 'custom'];

function parsePracticeType(raw: string | null): ClassicPracticeType {
  if (raw && (VALID_PRACTICE_TYPES as readonly string[]).includes(raw)) {
    return raw as ClassicPracticeType;
  }
  return 'passage';
}

export function parsePracticeRoute(_rawMode: string | undefined, params: URLSearchParams): PracticeRouteConfig {
  return {
    mode: 'classic',
    language: params.get('lang') === 'zh' ? 'zh' : 'en',
    practiceType: parsePracticeType(params.get('type')),
    difficulty: (params.get('diff') ?? 'normal') as DifficultyLevel,
    targetDurationSec: Number(params.get('duration') ?? '60'),
    requestedPassageId: params.get('passageId'),
    segmentIndexParam: params.get('segment'),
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
  const targetDurationSeconds = route.practiceType === 'time' ? route.targetDurationSec : undefined;
  return {
    id: sessionId, playerName: settings.activePlayerName, passageId: passage.id, passageTitle: passage.title,
    completedPassageIds, passageVersion: passage.contentVersion, language: route.language, gameMode: route.mode,
    practiceType: route.practiceType, difficulty: route.difficulty, errorPolicy: settings.errorPolicy,
    duration: durationSec, targetDurationSeconds, correctCharacters: finalState.correctChars,
    evaluatedAttempts: finalState.evaluatedAttempts, errorCount: finalState.errorCount,
    correctionCount: finalState.correctionCount, accuracy: snap.accuracy, rawSpeed: snap.rawSpeed,
    wpm: snap.wpm, cpm: snap.cpm, bestSpeed: Math.max(snap.netSpeed, ...speedTimeline.map((s) => s.netSpeed)),
    bestCombo: finalState.bestCombo, consistency: snap.consistency, speedTimeline, errorTimeline: finalState.errorTimeline,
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
