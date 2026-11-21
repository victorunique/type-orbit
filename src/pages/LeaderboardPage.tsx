import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Trash2, Trophy } from 'lucide-react';
import {
  clearLeaderboard,
  deleteLeaderboardEntry,
  getAllLeaderboardEntries,
} from '@/storage/db';
import type { GameMode, LanguageCode, LeaderboardEntry, RankingCategory } from '@/types/schema';

export function LeaderboardPage(): React.JSX.Element {
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [lang, setLang] = useState<LanguageCode>('en');
  const [category, setCategory] = useState<RankingCategory>('best-speed');
  const [modeFilter, setModeFilter] = useState<'all' | GameMode>('all');
  const [playerFilter, setPlayerFilter] = useState<string>('all');

  const refresh = async (): Promise<void> => {
    setEntries(await getAllLeaderboardEntries());
  };

  useEffect(() => {
    void refresh();
  }, []);

  const players = useMemo(() => Array.from(new Set(entries.map((e) => e.playerName))), [entries]);

  const ranked = useMemo(() => {
    const filtered = entries.filter((e) => {
      if (e.language !== lang) return false;
      if (modeFilter !== 'all' && e.gameMode !== modeFilter) return false;
      if (playerFilter !== 'all' && e.playerName !== playerFilter) return false;
      if (category === 'highest-accuracy' && e.duration < 5) return false;
      return true;
    });
    return [...filtered].sort((a, b) => {
      if (category === 'highest-accuracy') return b.accuracy - a.accuracy || b.speed - a.speed;
      if (category === 'best-game-score') return b.score - a.score || b.accuracy - a.accuracy;
      return b.speed - a.speed || b.accuracy - a.accuracy;
    });
  }, [category, entries, lang, modeFilter, playerFilter]);

  const handleClear = async (): Promise<void> => {
    if (!window.confirm('Clear all local leaderboard entries?')) return;
    await clearLeaderboard();
    await refresh();
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Local Leaderboard</h1>
          <p className="text-sm text-[var(--text-secondary)]">
            Private rankings stored in this browser. English WPM and Chinese CPM are ranked separately.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="inline-flex rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-1">
            {(['en', 'zh'] as const).map((code) => (
              <button
                key={code}
                type="button"
                data-testid={`lb-lang-${code}`}
                onClick={() => setLang(code)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                  lang === code ? 'bg-[var(--accent-primary)] text-slate-950' : 'text-[var(--text-secondary)]'
                }`}
              >
                {code === 'en' ? 'English (WPM)' : 'Chinese (CPM)'}
              </button>
            ))}
          </div>
          {entries.length > 0 && (
            <button
              type="button"
              onClick={() => void handleClear()}
              className="rounded-xl border border-rose-500/40 px-3 py-2 text-xs font-semibold text-rose-400 hover:bg-rose-500/10"
            >
              Clear Leaderboard
            </button>
          )}
        </div>
      </div>

      <div className="mb-5 flex flex-wrap items-center gap-3">
        <div className="flex flex-wrap gap-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-1">
          {([
            ['best-speed', 'Best Speed'],
            ['highest-accuracy', 'Highest Accuracy'],
            ['best-game-score', 'Best Game Score'],
            ['personal-records', 'Personal Records'],
          ] as const).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setCategory(key)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                category === key ? 'bg-[var(--bg-current)] text-[var(--accent-primary)]' : 'text-[var(--text-secondary)]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <select
          aria-label="Filter by mode"
          value={modeFilter}
          onChange={(e) => setModeFilter(e.target.value as 'all' | GameMode)}
          className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-xs"
        >
          <option value="all">All Modes</option>
          <option value="classic">Classic</option>
          <option value="race">Race</option>
          <option value="challenge">Challenge</option>
          <option value="chase">Chase</option>
        </select>

        <select
          aria-label="Filter by player"
          value={playerFilter}
          onChange={(e) => setPlayerFilter(e.target.value)}
          className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-xs"
        >
          <option value="all">All Players</option>
          {players.map((p) => <option key={p} value={p}>{p}</option>)}
        </select>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-[var(--border-subtle)] text-xs uppercase text-[var(--text-secondary)]">
            <tr>
              <th className="px-4 py-3">Rank</th>
              <th className="px-4 py-3">Player</th>
              <th className="px-4 py-3">{category === 'best-game-score' ? 'Score' : lang === 'en' ? 'WPM' : 'CPM'}</th>
              <th className="px-4 py-3">Accuracy</th>
              <th className="px-4 py-3">Mode</th>
              <th className="px-4 py-3">Passage</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border-subtle)]">
            {ranked.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-10 text-center text-sm text-[var(--text-secondary)]">
                  No local records yet for {lang === 'en' ? 'English' : 'Chinese'}. Complete a session to appear here!
                </td>
              </tr>
            ) : (
              ranked.map((entry, idx) => (
                <tr key={entry.id} data-testid="leaderboard-row" className="hover:bg-[var(--bg-surface-muted)]/60">
                  <td className="px-4 py-3 font-bold tabular-nums">
                    {idx < 3 ? <Trophy className="inline h-4 w-4 text-[var(--accent-amber)] mr-1" /> : null}#{idx + 1}
                  </td>
                  <td className="px-4 py-3 font-medium">{entry.playerName}</td>
                  <td className="px-4 py-3 font-bold tabular-nums text-[var(--accent-primary)]">
                    {category === 'best-game-score'
                      ? entry.score.toLocaleString()
                      : `${entry.speed} ${lang === 'en' ? 'WPM' : 'CPM'}`}
                  </td>
                  <td className="px-4 py-3 tabular-nums">{entry.accuracy}%</td>
                  <td className="px-4 py-3 capitalize text-xs">{entry.gameMode}</td>
                  <td className="px-4 py-3 text-xs text-[var(--text-secondary)]">{entry.passageTitle}</td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex items-center gap-2">
                      <Link to={`/results/${entry.sessionId}`} className="text-xs font-semibold text-[var(--accent-primary)] hover:underline">
                        View
                      </Link>
                      <button
                        type="button"
                        aria-label={`Delete entry ${entry.id}`}
                        onClick={() => void deleteLeaderboardEntry(entry.id).then(refresh)}
                        className="text-rose-400 hover:text-rose-300"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
