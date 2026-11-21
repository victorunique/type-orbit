import { create } from 'zustand';
import {
  DEFAULT_USER_SETTINGS,
  type ThemeMode,
  type UserSettings,
} from '@/types/schema';
import { loadUserSettings, resetUserSettings, saveUserSettings } from '@/storage/settingsStorage';

interface AppStoreState {
  readonly settings: UserSettings;
  readonly isTypingActive: boolean;
  readonly mobileKeyboardBypass: boolean;
  readonly updateSettings: (patch: Partial<UserSettings>) => void;
  readonly switchPlayer: (name: string) => void;
  readonly setTypingActive: (active: boolean) => void;
  readonly setMobileKeyboardBypass: (bypass: boolean) => void;
  readonly resetSettings: () => void;
}

export function applyThemeToDocument(theme: ThemeMode, reducedMotion: boolean): void {
  const root = document.documentElement;
  const prefersDark =
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-color-scheme: dark)').matches;
  const useDark = theme === 'dark' || (theme === 'system' && prefersDark);
  root.classList.toggle('dark', useDark);
  root.classList.toggle('reduce-motion', reducedMotion);
}

function mergeSettings(prev: UserSettings, patch: Partial<UserSettings>): UserSettings {
  const next: UserSettings = {
    ...prev,
    ...patch,
    punctuationSettings: { ...prev.punctuationSettings, ...(patch.punctuationSettings ?? {}) },
  };
  saveUserSettings(next);
  applyThemeToDocument(next.theme, next.reducedMotion);
  return next;
}

function mergePlayer(prev: UserSettings, rawName: string): UserSettings {
  const name = rawName.trim();
  if (!name) return prev;
  const known = prev.knownPlayerNames.includes(name)
    ? prev.knownPlayerNames
    : [...prev.knownPlayerNames, name];
  const next: UserSettings = { ...prev, activePlayerName: name, knownPlayerNames: known };
  saveUserSettings(next);
  return next;
}

const initialSettings = typeof window !== 'undefined' ? loadUserSettings() : DEFAULT_USER_SETTINGS;

export const useAppStore = create<AppStoreState>((set) => ({
  settings: initialSettings,
  isTypingActive: false,
  mobileKeyboardBypass: false,
  updateSettings: (patch) => set((s) => ({ settings: mergeSettings(s.settings, patch) })),
  switchPlayer: (name) => set((s) => ({ settings: mergePlayer(s.settings, name) })),
  setTypingActive: (active) => set({ isTypingActive: active }),
  setMobileKeyboardBypass: (bypass) => set({ mobileKeyboardBypass: bypass }),
  resetSettings: () => {
    const fresh = resetUserSettings();
    applyThemeToDocument(fresh.theme, fresh.reducedMotion);
    set({ settings: fresh });
  },
}));
