import type { ErrorPolicy, LanguageCode, TokenState } from '@/types/schema';

export interface MatchConfig {
  readonly language: LanguageCode;
  readonly errorPolicy: ErrorPolicy;
  readonly caseSensitive: boolean;
  readonly includePunctuation: boolean;
  readonly normaliseSpaces: boolean;
  readonly chinesePunctuationCompatible: boolean;
}

export interface TargetToken {
  readonly index: number;
  readonly char: string;
  readonly isCjk: boolean;
  readonly isAlphanumeric: boolean;
  readonly isWhitespace: boolean;
  readonly isPunctuation: boolean;
  readonly state: TokenState;
  readonly hadError: boolean;
  readonly typedWrongChar?: string;
}

export interface MatchState {
  readonly tokens: readonly TargetToken[];
  readonly cursorIndex: number;
  readonly errorBuffer: readonly string[];
}

export interface MatchStepOutput {
  readonly state: MatchState;
  readonly newlyCorrectCount: number;
  readonly newlyCorrectCjk: number;
  readonly newlyCorrectAlnum: number;
  readonly newlyFirstAttemptCorrect: number;
  readonly newlyEvaluatedAttempts: number;
  readonly newlyErrorsCount: number;
  readonly errorChars: readonly { index: number; expected: string; actual: string }[];
  readonly isCompleted: boolean;
}

const ZH_TO_EN_PUNCT: Readonly<Record<string, string>> = {
  '，': ',', '。': '.', '！': '!', '？': '?', '；': ';', '：': ':',
  '（': '(', '）': ')', '“': '"', '”': '"', '‘': "'", '’': "'", '、': ',',
};

const CJK_REGEX = /[\u4e00-\u9fff\u3400-\u4dbf]/u;
const ALNUM_REGEX = /^[A-Za-z0-9]$/;
const SPACE_REGEX = /^\s+$/;
const PUNCT_REGEX = /^[\p{P}\p{S}]$/u;

export function segmentGraphemes(text: string): string[] {
  const segmenter = new Intl.Segmenter('en', { granularity: 'grapheme' });
  const result: string[] = [];
  for (const part of segmenter.segment(text)) {
    result.push(part.segment);
  }
  return result;
}

function preprocessTargetText(rawText: string, config: MatchConfig): string {
  let processed = rawText.replace(/\r\n?/g, '\n');
  if (config.normaliseSpaces) {
    processed = processed.replace(/[ \t]+/g, ' ');
  }
  if (!config.includePunctuation) {
    processed = segmentGraphemes(processed)
      .filter((ch) => !PUNCT_REGEX.test(ch))
      .join('');
    processed = processed.replace(/[ ]{2,}/g, ' ').trim();
  }
  return processed;
}

export function prepareTargetTokens(rawText: string, config: MatchConfig): TargetToken[] {
  const graphemes = segmentGraphemes(preprocessTargetText(rawText, config));
  return graphemes.map((char, index) => ({
    index,
    char,
    isCjk: CJK_REGEX.test(char),
    isAlphanumeric: ALNUM_REGEX.test(char),
    isWhitespace: SPACE_REGEX.test(char),
    isPunctuation: PUNCT_REGEX.test(char),
    state: index === 0 ? 'current' : 'untyped',
    hadError: false,
  }));
}

export function createInitialMatchState(rawText: string, config: MatchConfig): MatchState {
  return {
    tokens: prepareTargetTokens(rawText, config),
    cursorIndex: 0,
    errorBuffer: [],
  };
}

function normaliseCharForCompare(char: string, config: MatchConfig): string {
  let out = config.caseSensitive ? char : char.toLowerCase();
  if (config.chinesePunctuationCompatible && out in ZH_TO_EN_PUNCT) {
    out = ZH_TO_EN_PUNCT[out] ?? out;
  }
  return out;
}

export function isCharMatch(expected: string, actual: string, config: MatchConfig): boolean {
  return normaliseCharForCompare(expected, config) === normaliseCharForCompare(actual, config);
}

function updateTokenAt(
  tokens: TargetToken[],
  index: number,
  patch: Partial<TargetToken>,
): void {
  const existing = tokens[index];
  if (existing) {
    tokens[index] = { ...existing, ...patch };
  }
}

function setCurrentCursor(tokens: TargetToken[], cursorIndex: number): void {
  const next = tokens[cursorIndex];
  if (next && next.state === 'untyped') {
    tokens[cursorIndex] = { ...next, state: 'current' };
  }
}

interface CommitAccumulator {
  tokens: TargetToken[];
  cursorIndex: number;
  errorBuffer: string[];
  correct: number;
  correctCjk: number;
  correctAlnum: number;
  firstAttemptCorrect: number;
  attempts: number;
  errors: number;
  errorChars: { index: number; expected: string; actual: string }[];
}

function createAccumulator(state: MatchState): CommitAccumulator {
  return {
    tokens: [...state.tokens],
    cursorIndex: state.cursorIndex,
    errorBuffer: [...state.errorBuffer],
    correct: 0,
    correctCjk: 0,
    correctAlnum: 0,
    firstAttemptCorrect: 0,
    attempts: 0,
    errors: 0,
    errorChars: [],
  };
}

function recordCorrectToken(acc: CommitAccumulator, target: TargetToken): void {
  const newState: TokenState = target.hadError ? 'corrected' : 'correct';
  updateTokenAt(acc.tokens, acc.cursorIndex, { state: newState, typedWrongChar: undefined });
  acc.correct += 1;
  if (target.isCjk) acc.correctCjk += 1;
  if (target.isAlphanumeric) acc.correctAlnum += 1;
  if (!target.hadError) acc.firstAttemptCorrect += 1;
  acc.cursorIndex += 1;
  setCurrentCursor(acc.tokens, acc.cursorIndex);
}

function handleStrictModeCommit(
  acc: CommitAccumulator,
  chars: readonly string[],
  config: MatchConfig,
): void {
  for (let i = 0; i < chars.length; i += 1) {
    const ch = chars[i];
    const target = acc.tokens[acc.cursorIndex];
    if (!ch || !target) break;
    acc.attempts += 1;
    if (acc.errorBuffer.length === 0 && isCharMatch(target.char, ch, config)) {
      recordCorrectToken(acc, target);
    } else {
      const remaining = chars.slice(i);
      acc.errorBuffer.push(...remaining);
      acc.errors += remaining.length;
      acc.attempts += remaining.length - 1;
      updateTokenAt(acc.tokens, acc.cursorIndex, { state: 'incorrect', hadError: true, typedWrongChar: ch });
      acc.errorChars.push({ index: acc.cursorIndex, expected: target.char, actual: ch });
      break;
    }
  }
}

function handleAllowMistakesCommit(
  acc: CommitAccumulator,
  chars: readonly string[],
  config: MatchConfig,
): void {
  for (const ch of chars) {
    const target = acc.tokens[acc.cursorIndex];
    if (!target) break;
    acc.attempts += 1;
    if (isCharMatch(target.char, ch, config)) {
      recordCorrectToken(acc, target);
    } else {
      updateTokenAt(acc.tokens, acc.cursorIndex, { state: 'incorrect', hadError: true, typedWrongChar: ch });
      acc.errors += 1;
      acc.errorChars.push({ index: acc.cursorIndex, expected: target.char, actual: ch });
      acc.cursorIndex += 1;
      setCurrentCursor(acc.tokens, acc.cursorIndex);
    }
  }
}

export function applyCommit(
  state: MatchState,
  committedText: string,
  config: MatchConfig,
): MatchStepOutput {
  const chars = segmentGraphemes(committedText);
  const acc = createAccumulator(state);
  if (chars.length > 0 && acc.cursorIndex < acc.tokens.length) {
    if (config.errorPolicy === 'correct-before-continue') {
      handleStrictModeCommit(acc, chars, config);
    } else {
      handleAllowMistakesCommit(acc, chars, config);
    }
  }
  const isCompleted = acc.cursorIndex >= acc.tokens.length && acc.errorBuffer.length === 0;
  return {
    state: { tokens: acc.tokens, cursorIndex: acc.cursorIndex, errorBuffer: acc.errorBuffer },
    newlyCorrectCount: acc.correct,
    newlyCorrectCjk: acc.correctCjk,
    newlyCorrectAlnum: acc.correctAlnum,
    newlyFirstAttemptCorrect: acc.firstAttemptCorrect,
    newlyEvaluatedAttempts: acc.attempts,
    newlyErrorsCount: acc.errors,
    errorChars: acc.errorChars,
    isCompleted,
  };
}

export function applyBackspace(state: MatchState, config: MatchConfig): MatchState {
  const tokens = [...state.tokens];
  if (state.errorBuffer.length > 0) {
    const nextBuffer = state.errorBuffer.slice(0, -1);
    if (nextBuffer.length === 0) {
      updateTokenAt(tokens, state.cursorIndex, { state: 'current', typedWrongChar: undefined });
    }
    return { tokens, cursorIndex: state.cursorIndex, errorBuffer: nextBuffer };
  }
  if (config.errorPolicy === 'allow-mistakes' && state.cursorIndex > 0) {
    const prevIndex = state.cursorIndex - 1;
    updateTokenAt(tokens, state.cursorIndex, { state: 'untyped' });
    updateTokenAt(tokens, prevIndex, { state: 'current', typedWrongChar: undefined });
    return { tokens, cursorIndex: prevIndex, errorBuffer: [] };
  }
  return state;
}
