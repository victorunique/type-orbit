import { describe, expect, it } from 'vitest';
import {
  createTimerState,
  getActiveElapsedMs,
  isModifierOrControlKey,
  pauseTimer,
  resumeTimer,
  startTimer,
} from '@/engine/timing/monotonicTimer';

describe('MonotonicTimer', () => {
  it('excludes paused durations accurately and guards unstarted pause/resume', () => {
    let timer = createTimerState();
    expect(getActiveElapsedMs(timer, 1000)).toBe(0);
    expect(pauseTimer(timer, 1000)).toBe(timer);
    expect(resumeTimer(timer, 1000)).toBe(timer);

    timer = startTimer(timer, 1000);
    expect(getActiveElapsedMs(timer, 3500)).toBe(2500);

    timer = pauseTimer(timer, 4000);
    expect(getActiveElapsedMs(timer, 9000)).toBe(3000);
    expect(pauseTimer(timer, 6000)).toBe(timer);

    // Resume earlier than pause clamps delta to 0
    const clampedResume = resumeTimer(timer, 3000);
    expect(clampedResume.totalPausedMs).toBe(0);

    timer = resumeTimer(timer, 10000);
    expect(timer.totalPausedMs).toBe(6000);
    expect(getActiveElapsedMs(timer, 12000)).toBe(5000);
    expect(resumeTimer(timer, 12000)).toBe(timer);
  });

  it('does not start twice or return negative duration', () => {
    let timer = startTimer(createTimerState(), 5000);
    timer = startTimer(timer, 8000);
    expect(timer.startedAtMs).toBe(5000);
    expect(getActiveElapsedMs(timer, 4000)).toBe(0);
    expect(getActiveElapsedMs(timer, 6000)).toBe(1000);
  });

  it('identifies modifier, navigation, and F1-F12 keys strictly', () => {
    expect(isModifierOrControlKey('Shift')).toBe(true);
    expect(isModifierOrControlKey('Control')).toBe(true);
    expect(isModifierOrControlKey('Alt')).toBe(true);
    expect(isModifierOrControlKey('Meta')).toBe(true);
    expect(isModifierOrControlKey('CapsLock')).toBe(true);
    expect(isModifierOrControlKey('Tab')).toBe(true);
    expect(isModifierOrControlKey('Escape')).toBe(true);
    expect(isModifierOrControlKey('ArrowLeft')).toBe(true);
    expect(isModifierOrControlKey('F1')).toBe(true);
    expect(isModifierOrControlKey('F12')).toBe(true);
    expect(isModifierOrControlKey('F13')).toBe(false);
    expect(isModifierOrControlKey('a')).toBe(false);
    expect(isModifierOrControlKey(' ')).toBe(false);
  });
});
