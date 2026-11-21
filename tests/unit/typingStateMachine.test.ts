import { describe, expect, it } from 'vitest';
import {
  createSessionState,
  reduceTypingSession,
  resolveShortcutAction,
} from '@/engine/typing/typingStateMachine';
import type { MatchConfig } from '@/engine/matcher/textMatcher';

const EN_CFG: MatchConfig = {
  language: 'en',
  errorPolicy: 'correct-before-continue',
  caseSensitive: true,
  includePunctuation: true,
  normaliseSpaces: true,
  chinesePunctuationCompatible: false,
};

const ZH_CFG: MatchConfig = {
  ...EN_CFG,
  language: 'zh',
  chinesePunctuationCompatible: true,
};

describe('TypingStateMachine', () => {
  it('transitions Ready -> Typing -> Paused -> Typing -> Completed and ignores further actions', () => {
    let state = createSessionState('hi', EN_CFG);
    expect(state.status).toBe('ready');

    state = reduceTypingSession(state, { type: 'COMMIT', text: 'h', nowMs: 1000 }, EN_CFG);
    expect(state.status).toBe('typing');
    expect(state.currentCombo).toBe(1);
    expect(state.correctChars).toBe(1);

    state = reduceTypingSession(state, { type: 'PAUSE', nowMs: 2000 }, EN_CFG);
    expect(state.status).toBe('paused');

    state = reduceTypingSession(state, { type: 'RESUME', nowMs: 5000 }, EN_CFG);
    expect(state.status).toBe('typing');

    state = reduceTypingSession(state, { type: 'COMMIT', text: 'i', nowMs: 6000 }, EN_CFG);
    expect(state.status).toBe('completed');
    expect(state.bestCombo).toBe(2);

    // Actions after completed are no-ops
    expect(reduceTypingSession(state, { type: 'PAUSE', nowMs: 7000 }, EN_CFG)).toBe(state);
  });

  it('handles explicit COMPLETE action and Chinese IME composition', () => {
    let state = createSessionState('你好世界', ZH_CFG);
    state = reduceTypingSession(state, { type: 'COMPOSITION_START', nowMs: 1000 }, ZH_CFG);
    expect(state.status).toBe('composing');
    expect(state.timer.startedAtMs).toBe(1000);

    state = reduceTypingSession(state, { type: 'COMPOSITION_END', text: '你好', nowMs: 2000 }, ZH_CFG);
    expect(state.status).toBe('typing');
    expect(state.correctCjk).toBe(2);

    state = reduceTypingSession(state, { type: 'COMPLETE', nowMs: 3000 }, ZH_CFG);
    expect(state.status).toBe('completed');
    expect(state.timer.pausedAtMs).toBe(3000);
  });

  it('blocks shortcuts during Composing state and resolves non-composing shortcuts', () => {
    expect(resolveShortcutAction('Escape', true, 'tab')).toBe('none');
    expect(resolveShortcutAction('Tab', true, 'tab')).toBe('none');
    expect(resolveShortcutAction('Escape', false, 'tab')).toBe('toggle-pause');
    expect(resolveShortcutAction('Tab', false, 'tab')).toBe('restart');
    expect(resolveShortcutAction('Tab', false, 'tab-enter')).toBe('arm-restart');
    expect(resolveShortcutAction('Enter', false, 'tab')).toBe('none');
  });

  it('tracks errors, combo reset, errorTimeline details, corrections, and abandonment', () => {
    let state = createSessionState('ab', EN_CFG);
    state = reduceTypingSession(state, { type: 'COMMIT', text: 'a', nowMs: 1000 }, EN_CFG);
    state = reduceTypingSession(state, { type: 'COMMIT', text: 'x', nowMs: 1500 }, EN_CFG);
    expect(state.currentCombo).toBe(0);
    expect(state.errorCount).toBe(1);
    expect(state.errorTimeline).toEqual([
      { elapsedMs: 500, tokenIndex: 1, expectedChar: 'b', actualChar: 'x' },
    ]);

    state = reduceTypingSession(state, { type: 'BACKSPACE', nowMs: 1800 }, EN_CFG);
    expect(state.correctionCount).toBe(1);

    state = reduceTypingSession(state, { type: 'ABANDON', nowMs: 2000 }, EN_CFG);
    expect(state.status).toBe('abandoned');
    expect(reduceTypingSession(state, { type: 'COMMIT', text: 'b', nowMs: 2100 }, EN_CFG)).toBe(state);
  });
});
