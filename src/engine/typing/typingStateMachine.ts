import type { ErrorEventRecord, RestartShortcutOption } from '@/types/schema';
import {
  applyBackspace,
  applyCommit,
  createInitialMatchState,
  type MatchConfig,
  type MatchState,
} from '@/engine/matcher/textMatcher';
import {
  createTimerState,
  getActiveElapsedMs,
  pauseTimer,
  resumeTimer,
  startTimer,
  type TimerState,
} from '@/engine/timing/monotonicTimer';

export type TypingSessionStatus =
  | 'idle'
  | 'ready'
  | 'typing'
  | 'composing'
  | 'paused'
  | 'completed'
  | 'abandoned';

export type ShortcutAction = 'none' | 'toggle-pause' | 'restart' | 'arm-restart';

export interface TypingSessionState {
  readonly status: TypingSessionStatus;
  readonly match: MatchState;
  readonly timer: TimerState;
  readonly correctChars: number;
  readonly correctCjk: number;
  readonly correctAlnum: number;
  readonly firstAttemptCorrect: number;
  readonly evaluatedAttempts: number;
  readonly errorCount: number;
  readonly correctionCount: number;
  readonly currentCombo: number;
  readonly bestCombo: number;
  readonly errorTimeline: readonly ErrorEventRecord[];
}

export type TypingAction =
  | { readonly type: 'COMPOSITION_START'; readonly nowMs: number }
  | { readonly type: 'COMPOSITION_END'; readonly text: string; readonly nowMs: number }
  | { readonly type: 'COMMIT'; readonly text: string; readonly nowMs: number }
  | { readonly type: 'BACKSPACE'; readonly nowMs: number }
  | { readonly type: 'PAUSE'; readonly nowMs: number }
  | { readonly type: 'RESUME'; readonly nowMs: number }
  | { readonly type: 'COMPLETE'; readonly nowMs: number }
  | { readonly type: 'ABANDON'; readonly nowMs: number };

export function createSessionState(targetText: string, config: MatchConfig): TypingSessionState {
  return {
    status: 'ready',
    match: createInitialMatchState(targetText, config),
    timer: createTimerState(),
    correctChars: 0,
    correctCjk: 0,
    correctAlnum: 0,
    firstAttemptCorrect: 0,
    evaluatedAttempts: 0,
    errorCount: 0,
    correctionCount: 0,
    currentCombo: 0,
    bestCombo: 0,
    errorTimeline: [],
  };
}

export function resolveShortcutAction(
  key: string,
  isComposing: boolean,
  restartShortcut: RestartShortcutOption,
): ShortcutAction {
  if (isComposing) return 'none';
  if (key === 'Escape') return 'toggle-pause';
  if (key === 'Tab') return restartShortcut === 'tab' ? 'restart' : 'arm-restart';
  return 'none';
}

function mapNewErrors(
  errorChars: readonly { index: number; expected: string; actual: string }[],
  elapsedMs: number,
): ErrorEventRecord[] {
  return errorChars.map((e) => ({
    elapsedMs,
    tokenIndex: e.index,
    expectedChar: e.expected,
    actualChar: e.actual,
  }));
}

function applyTextStep(
  state: TypingSessionState,
  text: string,
  nowMs: number,
  config: MatchConfig,
): TypingSessionState {
  const timer = startTimer(state.timer, nowMs);
  const step = applyCommit(state.match, text, config);
  const nextCombo = step.newlyErrorsCount > 0 ? 0 : state.currentCombo + step.newlyCorrectCount;
  const newErrors = mapNewErrors(step.errorChars, getActiveElapsedMs(timer, nowMs));
  return {
    ...state,
    status: step.isCompleted ? 'completed' : 'typing',
    match: step.state,
    timer,
    correctChars: state.correctChars + step.newlyCorrectCount,
    correctCjk: state.correctCjk + step.newlyCorrectCjk,
    correctAlnum: state.correctAlnum + step.newlyCorrectAlnum,
    firstAttemptCorrect: state.firstAttemptCorrect + step.newlyFirstAttemptCorrect,
    evaluatedAttempts: state.evaluatedAttempts + step.newlyEvaluatedAttempts,
    errorCount: state.errorCount + step.newlyErrorsCount,
    currentCombo: nextCombo,
    bestCombo: Math.max(state.bestCombo, nextCombo),
    errorTimeline: newErrors.length > 0 ? [...state.errorTimeline, ...newErrors] : state.errorTimeline,
  };
}

function reduceLifecycleAction(
  state: TypingSessionState,
  action: Extract<TypingAction, { type: 'PAUSE' | 'RESUME' | 'COMPLETE' | 'ABANDON' }>,
): TypingSessionState {
  if (action.type === 'PAUSE') return { ...state, status: 'paused', timer: pauseTimer(state.timer, action.nowMs) };
  if (action.type === 'RESUME') return { ...state, status: 'typing', timer: resumeTimer(state.timer, action.nowMs) };
  const nextStatus = action.type === 'COMPLETE' ? 'completed' : 'abandoned';
  return { ...state, status: nextStatus, timer: pauseTimer(state.timer, action.nowMs) };
}

export function reduceTypingSession(
  state: TypingSessionState,
  action: TypingAction,
  config: MatchConfig,
): TypingSessionState {
  if (state.status === 'completed' || state.status === 'abandoned') return state;
  if (action.type === 'COMPOSITION_START') {
    return { ...state, status: 'composing', timer: startTimer(state.timer, action.nowMs) };
  }
  if (action.type === 'COMPOSITION_END' || action.type === 'COMMIT') {
    return applyTextStep(state, action.text, action.nowMs, config);
  }
  if (action.type === 'BACKSPACE') {
    return { ...state, match: applyBackspace(state.match, config), correctionCount: state.correctionCount + 1 };
  }
  return reduceLifecycleAction(state, action);
}
