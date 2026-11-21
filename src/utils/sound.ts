import type { UserSettings } from '@/types/schema';

let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;
  if (!audioCtx) audioCtx = new Ctor();
  return audioCtx;
}

function playTone(freq: number, durationSec: number, volume: number, type: OscillatorType): void {
  const ctx = getAudioContext();
  if (!ctx || volume <= 0) return;
  try {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(volume * 0.15, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + durationSec);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + durationSec);
  } catch {
    // Audio playback may be blocked prior to user gesture; ignore safely
  }
}

export function playFeedbackSound(
  kind: 'key' | 'error' | 'achievement',
  settings: UserSettings,
): void {
  if (!settings.soundEnabled) return;
  if (kind === 'key' && settings.keySoundEnabled) {
    playTone(540, 0.035, settings.soundVolume, 'sine');
  } else if (kind === 'error' && settings.errorSoundEnabled) {
    playTone(190, 0.09, settings.soundVolume, 'triangle');
  } else if (kind === 'achievement' && settings.achievementSoundEnabled) {
    playTone(660, 0.12, settings.soundVolume, 'sine');
  }
}
