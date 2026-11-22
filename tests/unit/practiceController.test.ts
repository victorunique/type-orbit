import { describe, expect, it } from 'vitest';
import { buildMatchConfig, parsePracticeRoute } from '@/features/practice/practiceController';
import { DEFAULT_USER_SETTINGS } from '@/types/schema';

describe('Practice Controller', () => {
  it('normalizes any mode route to classic and parses classic practice types', () => {
    const passageRoute = parsePracticeRoute('classic', new URLSearchParams('lang=en&type=passage'));
    expect(passageRoute.mode).toBe('classic');
    expect(passageRoute.language).toBe('en');
    expect(passageRoute.practiceType).toBe('passage');
    expect(passageRoute.targetDurationSec).toBe(60);

    const timeRoute = parsePracticeRoute('classic', new URLSearchParams('lang=zh&type=time&duration=30'));
    expect(timeRoute.mode).toBe('classic');
    expect(timeRoute.language).toBe('zh');
    expect(timeRoute.practiceType).toBe('time');
    expect(timeRoute.targetDurationSec).toBe(30);

    const focusRoute = parsePracticeRoute('classic', new URLSearchParams('lang=en&type=focus'));
    expect(focusRoute.practiceType).toBe('focus');

    // Legacy removed mode URLs fall back cleanly to classic passage
    const legacyRoute = parsePracticeRoute('chase', new URLSearchParams('lang=en&type=unknown'));
    expect(legacyRoute.mode).toBe('classic');
    expect(legacyRoute.practiceType).toBe('passage');
  });

  it('builds match config with Chinese punctuation compatibility enabled only for zh', () => {
    const enCfg = buildMatchConfig('en', 'correct-before-continue', DEFAULT_USER_SETTINGS.punctuationSettings);
    const zhCfg = buildMatchConfig('zh', 'allow-mistakes', DEFAULT_USER_SETTINGS.punctuationSettings);
    expect(enCfg.chinesePunctuationCompatible).toBe(false);
    expect(zhCfg.chinesePunctuationCompatible).toBe(true);
    expect(zhCfg.errorPolicy).toBe('allow-mistakes');
  });
});
