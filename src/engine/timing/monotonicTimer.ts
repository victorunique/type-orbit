export interface TimerState {
  readonly startedAtMs: number | null;
  readonly pausedAtMs: number | null;
  readonly totalPausedMs: number;
}

const IGNORED_KEYS = new Set([
  'Shift', 'Control', 'Alt', 'Meta', 'CapsLock', 'NumLock', 'ScrollLock',
  'Tab', 'Escape', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight',
  'Home', 'End', 'PageUp', 'PageDown', 'Insert', 'ContextMenu', 'Dead', 'Process',
]);

export function createTimerState(): TimerState {
  return {
    startedAtMs: null,
    pausedAtMs: null,
    totalPausedMs: 0,
  };
}

export function startTimer(state: TimerState, nowMs: number): TimerState {
  if (state.startedAtMs !== null) return state;
  return { ...state, startedAtMs: nowMs };
}

export function pauseTimer(state: TimerState, nowMs: number): TimerState {
  if (state.startedAtMs === null || state.pausedAtMs !== null) return state;
  return { ...state, pausedAtMs: nowMs };
}

export function resumeTimer(state: TimerState, nowMs: number): TimerState {
  if (state.pausedAtMs === null) return state;
  const pauseDelta = Math.max(0, nowMs - state.pausedAtMs);
  return {
    ...state,
    pausedAtMs: null,
    totalPausedMs: state.totalPausedMs + pauseDelta,
  };
}

export function getActiveElapsedMs(state: TimerState, nowMs: number): number {
  if (state.startedAtMs === null) return 0;
  const effectiveEnd = state.pausedAtMs ?? nowMs;
  return Math.max(0, effectiveEnd - state.startedAtMs - state.totalPausedMs);
}

export function isModifierOrControlKey(key: string): boolean {
  if (IGNORED_KEYS.has(key)) return true;
  return /^F([1-9]|1[0-2])$/.test(key);
}
