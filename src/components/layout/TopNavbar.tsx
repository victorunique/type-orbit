import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Flame, Moon, Sun, User, Monitor } from 'lucide-react';
import { useAppStore } from '@/app/useAppStore';
import { getDailyProgress } from '@/storage/db';
import { getLocalDateString } from '@/storage/sessionService';
import type { ThemeMode } from '@/types/schema';

const NAV_ITEMS = [
  { to: '/', label: 'Play' },
  { to: '/library', label: 'Library' },
  { to: '/leaderboard', label: 'Leaderboard' },
  { to: '/progress', label: 'Progress' },
  { to: '/settings', label: 'Settings' },
] as const;

function nextTheme(current: ThemeMode): ThemeMode {
  return current === 'dark' ? 'light' : current === 'light' ? 'system' : 'dark';
}

function PlayerDropdown(): React.JSX.Element {
  const { settings, switchPlayer } = useAppStore();
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState('');

  const handleAdd = (e: React.FormEvent): void => {
    e.preventDefault();
    if (!draft.trim()) return;
    switchPlayer(draft);
    setDraft('');
    setOpen(false);
  };

  return (
    <div className="relative">
      <button
        type="button"
        aria-label="Switch active player"
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent-primary)]"
      >
        <User className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
        <span data-testid="active-player-name">{settings.activePlayerName}</span>
      </button>
      {open && (
        <div className="absolute right-0 z-50 mt-2 w-56 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 shadow-xl">
          <div className="mb-2 text-xs font-semibold text-[var(--text-secondary)]">Switch Local Player</div>
          <div className="mb-2 flex flex-col gap-1">
            {settings.knownPlayerNames.map((name) => (
              <button
                key={name}
                type="button"
                onClick={() => { switchPlayer(name); setOpen(false); }}
                className={`rounded-md px-2 py-1 text-left text-xs ${name === settings.activePlayerName ? 'bg-[var(--bg-current)] font-semibold text-[var(--accent-primary)]' : 'hover:bg-[var(--bg-surface-muted)]'}`}
              >
                {name}
              </button>
            ))}
          </div>
          <form onSubmit={handleAdd} className="flex gap-1">
            <input type="text" value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="New player name..." className="w-full rounded-md border border-[var(--border-subtle)] bg-[var(--bg-app)] px-2 py-1 text-xs" />
            <button type="submit" className="rounded-md bg-[var(--accent-primary)] px-2 py-1 text-xs font-semibold text-slate-950">Use</button>
          </form>
        </div>
      )}
    </div>
  );
}

function LeaveSessionModal(props: { readonly onCancel: () => void; readonly onConfirm: () => void }): React.JSX.Element {
  return (
    <div role="dialog" aria-modal="true" className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
      <div className="w-full max-w-md rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 shadow-2xl">
        <h2 className="text-lg font-semibold">Leave this session?</h2>
        <p className="mt-2 text-sm text-[var(--text-secondary)]">
          Your current progress will not be saved as a completed result.
        </p>
        <div className="mt-5 flex justify-end gap-2">
          <button type="button" onClick={props.onCancel} className="rounded-lg border border-[var(--border-subtle)] px-4 py-2 text-sm font-medium">
            Continue Typing
          </button>
          <button type="button" onClick={props.onConfirm} className="rounded-lg bg-rose-500 px-4 py-2 text-sm font-semibold text-white">
            Leave Session
          </button>
        </div>
      </div>
    </div>
  );
}

function ThemeButton(): React.JSX.Element {
  const { settings, updateSettings } = useAppStore();
  return (
    <button
      type="button"
      aria-label={`Switch theme (current: ${settings.theme})`}
      onClick={() => updateSettings({ theme: nextTheme(settings.theme) })}
      className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-1.5 text-[var(--text-secondary)] hover:border-[var(--accent-primary)] hover:text-[var(--text-primary)]"
    >
      {settings.theme === 'dark' ? <Moon className="h-4 w-4" /> : settings.theme === 'light' ? <Sun className="h-4 w-4" /> : <Monitor className="h-4 w-4" />}
    </button>
  );
}

export function TopNavbar(): React.JSX.Element {
  const location = useLocation();
  const navigate = useNavigate();
  const { settings, isTypingActive, setTypingActive } = useAppStore();
  const [pendingPath, setPendingPath] = useState<string | null>(null);
  const [dailyStats, setDailyStats] = useState({ streak: 0, mins: 0 });

  useEffect(() => {
    void getDailyProgress(getLocalDateString()).then((d) =>
      setDailyStats({ streak: d?.streakCount ?? 0, mins: Math.round(((d?.practiceSeconds ?? 0) / 60) * 10) / 10 }),
    );
  }, [location.pathname]);

  const guardNav = (e: React.MouseEvent, to: string): void => {
    if (isTypingActive && location.pathname !== to) {
      e.preventDefault();
      setPendingPath(to);
    }
  };

  return (
    <>
      <header className={`sticky top-0 z-40 h-16 border-b border-[var(--border-subtle)] bg-[var(--bg-app)]/95 backdrop-blur transition-opacity duration-200 ${isTypingActive ? 'opacity-25 hover:opacity-100' : 'opacity-100'}`}>
        <div className="mx-auto flex h-full max-w-7xl items-center justify-between px-4">
          <Link to="/" onClick={(e) => guardNav(e, '/')} className="flex items-center gap-2 font-bold tracking-tight text-[var(--text-primary)]">
            <img src="/icons/orbit.svg" alt="Type Orbit" className="h-7 w-7" />
            <span className="text-base">Type Orbit</span>
          </Link>
          <nav aria-label="Main navigation" className="hidden items-center gap-1 md:flex">
            {NAV_ITEMS.map((item) => {
              const active = item.to === '/' ? location.pathname === '/' || location.pathname.startsWith('/play') : location.pathname.startsWith(item.to);
              return (
                <Link key={item.to} to={item.to} aria-current={active ? 'page' : undefined} onClick={(e) => guardNav(e, item.to)} className={`rounded-lg px-3 py-2 text-sm font-medium ${active ? 'bg-[var(--bg-current)] text-[var(--accent-primary)]' : 'text-[var(--text-secondary)] hover:bg-[var(--bg-surface-muted)]'}`}>
                  {item.label}
                </Link>
              );
            })}
          </nav>
          <div className="flex items-center gap-2">
            <div className="hidden items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1 text-xs tabular-nums sm:flex">
              <Flame className="h-3.5 w-3.5 text-[var(--accent-amber)]" />
              <span>{dailyStats.streak}d</span>
              <span className="text-[var(--text-secondary)]">• {dailyStats.mins}/{Math.round(settings.dailyGoalSeconds / 60)}m</span>
            </div>
            <PlayerDropdown />
            <ThemeButton />
          </div>
        </div>
      </header>
      {pendingPath && (
        <LeaveSessionModal
          onCancel={() => setPendingPath(null)}
          onConfirm={() => {
            const target = pendingPath;
            setPendingPath(null);
            setTypingActive(false);
            navigate(target);
          }}
        />
      )}
    </>
  );
}
