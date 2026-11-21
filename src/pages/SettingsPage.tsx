import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Download, Upload, Trash2 } from 'lucide-react';
import { useAppStore } from '@/app/useAppStore';
import { exportAllData, importAllData } from '@/storage/backupService';
import {
  clearAllDatabaseStores,
  clearCustomLibrary,
  clearLeaderboard,
  clearPracticeHistory,
} from '@/storage/db';
import type {
  CaretStyleOption,
  ErrorPolicy,
  LineHeightOption,
  RestartShortcutOption,
  TextSizeOption,
  TextWidthOption,
  ThemeMode,
} from '@/types/schema';

export function SettingsPage(): React.JSX.Element {
  const { settings, updateSettings, resetSettings } = useAppStore();
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const handleExport = async (): Promise<void> => {
    const json = await exportAllData(settings);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `type-orbit-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setStatusMsg('Backup JSON exported successfully.');
  };

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>, mode: 'merge' | 'replace'): Promise<void> => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (mode === 'replace' && !window.confirm('Replace all local data with this backup file?')) return;
    const text = await file.text();
    const res = await importAllData(text, mode);
    if (res.ok) {
      updateSettings(res.settings);
      setStatusMsg(`Data imported (${mode}) successfully.`);
    } else {
      setStatusMsg(res.message);
    }
  };

  const handleResetAll = async (): Promise<void> => {
    if (!window.confirm('Reset ALL Type Orbit local data, history, leaderboard, and custom passages?')) return;
    await clearAllDatabaseStores();
    resetSettings();
    setStatusMsg('All local application data has been reset.');
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6 px-4 py-8">
      <div>
        <h1 className="text-2xl font-bold">Settings</h1>
        <p className="text-sm text-[var(--text-secondary)]">
          Customize typing behavior, visual comfort, sound, and local browser data.
        </p>
      </div>

      {statusMsg && (
        <div role="status" className="rounded-xl border border-sky-500/40 bg-sky-500/10 p-3 text-xs font-medium text-[var(--accent-primary)]">
          {statusMsg}
        </div>
      )}

      <section className="space-y-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
        <h2 className="text-base font-bold">Typing & Input</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">Error Policy</label>
            <select
              value={settings.errorPolicy}
              onChange={(e) => updateSettings({ errorPolicy: e.target.value as ErrorPolicy })}
              className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-app)] px-3 py-2 text-sm"
            >
              <option value="correct-before-continue">Correct Before Continue (Default)</option>
              <option value="allow-mistakes">Allow Mistakes</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">Restart Shortcut</label>
            <select
              value={settings.restartShortcut}
              onChange={(e) => updateSettings({ restartShortcut: e.target.value as RestartShortcutOption })}
              className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-app)] px-3 py-2 text-sm"
            >
              <option value="tab">Tab (IME-Safe)</option>
              <option value="tab-enter">Tab + Enter (IME-Safe)</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">Daily Goal</label>
            <select
              value={settings.dailyGoalSeconds}
              onChange={(e) => updateSettings({ dailyGoalSeconds: Number(e.target.value) })}
              className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-app)] px-3 py-2 text-sm"
            >
              {[300, 600, 900, 1800].map((s) => (
                <option key={s} value={s}>{s / 60} Minutes / Day</option>
              ))}
            </select>
          </div>
          <div className="flex flex-col justify-center gap-2 text-xs">
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={settings.punctuationSettings.caseSensitive}
                onChange={(e) =>
                  updateSettings({
                    punctuationSettings: { ...settings.punctuationSettings, caseSensitive: e.target.checked },
                  })
                }
              />
              <span>Case Sensitive</span>
            </label>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={settings.punctuationSettings.chinesePunctuationCompatible}
                onChange={(e) =>
                  updateSettings({
                    punctuationSettings: {
                      ...settings.punctuationSettings,
                      chinesePunctuationCompatible: e.target.checked,
                    },
                  })
                }
              />
              <span>Chinese Punctuation Compatible Mode</span>
            </label>
          </div>
        </div>
      </section>

      <section className="space-y-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
        <h2 className="text-base font-bold">Appearance & Sound</h2>
        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">Theme</label>
            <select
              value={settings.theme}
              onChange={(e) => updateSettings({ theme: e.target.value as ThemeMode })}
              className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-app)] px-3 py-2 text-sm"
            >
              <option value="dark">Dark (Default)</option>
              <option value="light">Light</option>
              <option value="system">System</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">Text Size</label>
            <select
              value={settings.textSize}
              onChange={(e) => updateSettings({ textSize: e.target.value as TextSizeOption })}
              className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-app)] px-3 py-2 text-sm"
            >
              <option value="small">Small</option>
              <option value="medium">Medium</option>
              <option value="large">Large</option>
              <option value="xlarge">Extra Large</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">Caret Style</label>
            <select
              value={settings.caretStyle}
              onChange={(e) => updateSettings({ caretStyle: e.target.value as CaretStyleOption })}
              className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-app)] px-3 py-2 text-sm"
            >
              <option value="line">Line</option>
              <option value="block">Block</option>
              <option value="underline">Underline</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">Line Height</label>
            <select
              value={settings.lineHeight}
              onChange={(e) => updateSettings({ lineHeight: e.target.value as LineHeightOption })}
              className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-app)] px-3 py-2 text-sm"
            >
              <option value="compact">Compact</option>
              <option value="relaxed">Relaxed</option>
              <option value="spacious">Spacious</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">Text Width</label>
            <select
              value={settings.textWidth}
              onChange={(e) => updateSettings({ textWidth: e.target.value as TextWidthOption })}
              className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-app)] px-3 py-2 text-sm"
            >
              <option value="narrow">Narrow</option>
              <option value="medium">Medium</option>
              <option value="wide">Wide</option>
            </select>
          </div>
          <div className="flex flex-col justify-center gap-2 text-xs">
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={settings.reducedMotion}
                onChange={(e) => updateSettings({ reducedMotion: e.target.checked })}
              />
              <span>Reduce Motion</span>
            </label>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={settings.soundEnabled}
                onChange={(e) => updateSettings({ soundEnabled: e.target.checked })}
              />
              <span>Sound Effects</span>
            </label>
          </div>
        </div>
      </section>

      <section className="space-y-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
        <h2 className="text-base font-bold">Data & Privacy</h2>
        <p className="rounded-xl bg-[var(--bg-surface-muted)] p-3 text-xs text-[var(--text-secondary)]">
          Your data is stored locally in this browser. Clearing browser data may permanently remove your progress.
        </p>
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => void handleExport()}
            className="flex items-center gap-1.5 rounded-xl bg-[var(--accent-primary)] px-4 py-2 text-xs font-bold text-slate-950"
          >
            <Download className="h-4 w-4" />
            <span>Export All Data (JSON)</span>
          </button>
          <label className="flex cursor-pointer items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] px-4 py-2 text-xs font-semibold">
            <Upload className="h-4 w-4" />
            <span>Import & Merge</span>
            <input type="file" accept=".json" className="hidden" onChange={(e) => void handleImport(e, 'merge')} />
          </label>
          <button
            type="button"
            onClick={() => void clearPracticeHistory().then(() => setStatusMsg('Practice history cleared.'))}
            className="rounded-xl border border-[var(--border-subtle)] px-3 py-2 text-xs"
          >
            Clear Practice History
          </button>
          <button
            type="button"
            onClick={() => void clearLeaderboard().then(() => setStatusMsg('Leaderboard cleared.'))}
            className="rounded-xl border border-[var(--border-subtle)] px-3 py-2 text-xs"
          >
            Clear Leaderboard
          </button>
          <button
            type="button"
            onClick={() => void clearCustomLibrary().then(() => setStatusMsg('Custom library cleared.'))}
            className="rounded-xl border border-[var(--border-subtle)] px-3 py-2 text-xs"
          >
            Delete Custom Library
          </button>
          <button
            type="button"
            onClick={() => void handleResetAll()}
            className="flex items-center gap-1 rounded-xl border border-rose-500/50 bg-rose-500/10 px-3 py-2 text-xs font-semibold text-rose-400"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>Reset Application Data</span>
          </button>
        </div>
        <div className="pt-2 text-xs text-[var(--text-secondary)]">
          Developer Tools:{' '}
          <Link to="/dev-sandbox" className="font-semibold text-[var(--accent-primary)] hover:underline">
            Open Isolated Module Test Sandbox
          </Link>
        </div>
      </section>
    </div>
  );
}
