import { describe, expect, it } from 'vitest';
import {
  applyBackspace,
  applyCommit,
  createInitialMatchState,
  isCharMatch,
  prepareTargetTokens,
  type MatchConfig,
} from '@/engine/matcher/textMatcher';

const EN_STRICT: MatchConfig = {
  language: 'en',
  errorPolicy: 'correct-before-continue',
  caseSensitive: true,
  includePunctuation: true,
  normaliseSpaces: true,
  chinesePunctuationCompatible: false,
};

const ZH_STRICT: MatchConfig = {
  language: 'zh',
  errorPolicy: 'correct-before-continue',
  caseSensitive: true,
  includePunctuation: true,
  normaliseSpaces: true,
  chinesePunctuationCompatible: true,
};

describe('TextMatcher - Tokenization & Matching', () => {
  it('segments English and Chinese text with grapheme and newline normalization', () => {
    const tokens = prepareTargetTokens('Hi, 世界!\r\n9', EN_STRICT);
    expect(tokens.map((t) => t.char)).toEqual(['H', 'i', ',', ' ', '世', '界', '!', '\n', '9']);
    expect(tokens[0]?.state).toBe('current');
    expect(tokens[0]?.index).toBe(0);
    expect(tokens[0]?.hadError).toBe(false);
    expect(tokens[1]?.state).toBe('untyped');
    expect(tokens[4]?.isCjk).toBe(true);
    expect(tokens[4]?.isAlphanumeric).toBe(false);
    expect(tokens[8]?.isAlphanumeric).toBe(true);
    expect(tokens[2]?.isPunctuation).toBe(true);
    expect(tokens[3]?.isWhitespace).toBe(true);
  });

  it('respects caseSensitive, includePunctuation, and normaliseSpaces flags', () => {
    const keepSpaces = prepareTargetTokens('a   b', { ...EN_STRICT, normaliseSpaces: false });
    expect(keepSpaces.map((t) => t.char).join('')).toBe('a   b');

    const normSpaces = prepareTargetTokens('a   b\tc', EN_STRICT);
    expect(normSpaces.map((t) => t.char).join('')).toBe('a b c');

    const config: MatchConfig = { ...EN_STRICT, caseSensitive: false, includePunctuation: false };
    const tokens = prepareTargetTokens('Hello,  World!', config);
    expect(tokens.map((t) => t.char).join('')).toBe('Hello World');
    expect(isCharMatch('A', 'a', config)).toBe(true);
    expect(isCharMatch('A', 'a', EN_STRICT)).toBe(false);
  });

  it('supports Chinese compatible punctuation matching only when enabled', () => {
    expect(isCharMatch('，', ',', ZH_STRICT)).toBe(true);
    expect(isCharMatch('。', '.', ZH_STRICT)).toBe(true);
    expect(isCharMatch('，', ',', EN_STRICT)).toBe(false);

    const state = createInitialMatchState('你好，世界。', ZH_STRICT);
    const step = applyCommit(state, '你好,世界.', ZH_STRICT);
    expect(step.isCompleted).toBe(true);
    expect(step.newlyCorrectCount).toBe(6);
    expect(step.newlyCorrectCjk).toBe(4);
    expect(step.newlyFirstAttemptCorrect).toBe(6);
    expect(step.newlyEvaluatedAttempts).toBe(6);
    expect(step.newlyErrorsCount).toBe(0);
  });

  it('applies strict prefix truncation and block rollback on Chinese multi-char partial error', () => {
    const init = createInitialMatchState('渐入佳境', ZH_STRICT);
    const step1 = applyCommit(init, '渐入家境', ZH_STRICT);
    expect(step1.state.cursorIndex).toBe(2);
    expect(step1.state.tokens[0]?.state).toBe('correct');
    expect(step1.state.tokens[1]?.state).toBe('correct');
    expect(step1.state.tokens[2]?.state).toBe('incorrect');
    expect(step1.state.tokens[2]?.typedWrongChar).toBe('家');
    expect(step1.state.tokens[2]?.hadError).toBe(true);
    expect(step1.state.errorBuffer).toEqual(['家', '境']);
    expect(step1.newlyCorrectCount).toBe(2);
    expect(step1.newlyCorrectCjk).toBe(2);
    expect(step1.newlyEvaluatedAttempts).toBe(4);
    expect(step1.newlyErrorsCount).toBe(2);
    expect(step1.errorChars).toEqual([{ index: 2, expected: '佳', actual: '家' }]);
    expect(step1.isCompleted).toBe(false);

    // Additional input while errorBuffer is non-empty is blocked and appended
    const stepBlocked = applyCommit(step1.state, '好', ZH_STRICT);
    expect(stepBlocked.state.cursorIndex).toBe(2);
    expect(stepBlocked.state.errorBuffer).toEqual(['家', '境', '好']);
    expect(stepBlocked.newlyErrorsCount).toBe(1);

    // Backspace pops one character at a time; only restores 'current' when buffer hits 0
    const back1 = applyBackspace(stepBlocked.state, ZH_STRICT);
    expect(back1.errorBuffer).toEqual(['家', '境']);
    expect(back1.tokens[2]?.state).toBe('incorrect');
    const back2 = applyBackspace(back1, ZH_STRICT);
    const back3 = applyBackspace(back2, ZH_STRICT);
    expect(back3.errorBuffer).toEqual([]);
    expect(back3.tokens[2]?.state).toBe('current');
    expect(back3.tokens[2]?.typedWrongChar).toBeUndefined();
  });

  it('marks re-typed characters as corrected while preserving hadError history', () => {
    const init = createInitialMatchState('渐入佳境', ZH_STRICT);
    const err = applyCommit(init, '渐入家境', ZH_STRICT);
    const cleared = applyBackspace(applyBackspace(err.state, ZH_STRICT), ZH_STRICT);
    const fixed = applyCommit(cleared, '佳境', ZH_STRICT);
    expect(fixed.isCompleted).toBe(true);
    expect(fixed.newlyCorrectCount).toBe(2);
    expect(fixed.newlyFirstAttemptCorrect).toBe(1);
    expect(fixed.state.tokens[2]?.state).toBe('corrected');
    expect(fixed.state.tokens[2]?.hadError).toBe(true);
    expect(fixed.state.tokens[3]?.state).toBe('correct');
  });

  it('allows continuing past mistakes and backspacing cursor in allow-mistakes policy', () => {
    const allowCfg: MatchConfig = { ...EN_STRICT, errorPolicy: 'allow-mistakes' };
    const init = createInitialMatchState('c1t', allowCfg);
    const s1 = applyCommit(init, 'cxt', allowCfg);
    expect(s1.isCompleted).toBe(true);
    expect(s1.newlyCorrectAlnum).toBe(2);
    expect(s1.state.tokens[0]?.state).toBe('correct');
    expect(s1.state.tokens[1]?.state).toBe('incorrect');
    expect(s1.state.tokens[1]?.typedWrongChar).toBe('x');
    expect(s1.state.tokens[2]?.state).toBe('correct');
    expect(s1.newlyCorrectCount).toBe(2);
    expect(s1.newlyErrorsCount).toBe(1);
    expect(s1.errorChars).toEqual([{ index: 1, expected: '1', actual: 'x' }]);

    // Extra input after completion is ignored
    const afterDone = applyCommit(s1.state, 'z', allowCfg);
    expect(afterDone.newlyEvaluatedAttempts).toBe(0);
    expect(afterDone.isCompleted).toBe(true);

    // Backspace in allow-mistakes moves cursor back and resets token state
    const s2 = applyBackspace(s1.state, allowCfg);
    expect(s2.cursorIndex).toBe(2);
    expect(s2.tokens[2]?.state).toBe('current');
    const s3 = applyBackspace(s2, allowCfg);
    expect(s3.cursorIndex).toBe(1);
    expect(s3.tokens[2]?.state).toBe('untyped');
    expect(s3.tokens[1]?.state).toBe('current');
  });

  it('handles empty commit and backspace at index 0 safely', () => {
    const init = createInitialMatchState('ab', EN_STRICT);
    const noop = applyCommit(init, '', EN_STRICT);
    expect(noop.newlyEvaluatedAttempts).toBe(0);
    expect(noop.state.cursorIndex).toBe(0);
    expect(applyBackspace(init, EN_STRICT)).toBe(init);
    expect(applyBackspace(init, { ...EN_STRICT, errorPolicy: 'allow-mistakes' })).toBe(init);
  });
});
