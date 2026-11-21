import { DEFAULT_USER_SETTINGS, type UserSettings } from '@/types/schema';

const SETTINGS_KEY = 'type_orbit_user_settings_v1';

export function loadUserSettings(): UserSettings {
  try {
    const raw = window.localStorage.getItem(SETTINGS_KEY);
    if (!raw) return DEFAULT_USER_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<UserSettings>;
    return {
      ...DEFAULT_USER_SETTINGS,
      ...parsed,
      punctuationSettings: {
        ...DEFAULT_USER_SETTINGS.punctuationSettings,
        ...(parsed.punctuationSettings ?? {}),
      },
    };
  } catch {
    return DEFAULT_USER_SETTINGS;
  }
}

export function saveUserSettings(settings: UserSettings): void {
  window.localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
}

export function resetUserSettings(): UserSettings {
  window.localStorage.removeItem(SETTINGS_KEY);
  return DEFAULT_USER_SETTINGS;
}
