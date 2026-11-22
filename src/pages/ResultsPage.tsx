import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Award, RotateCcw, ArrowRight, UserCheck } from 'lucide-react';
import { useAppStore } from '@/app/useAppStore';
import { SpeedErrorChart } from '@/components/charts/Charts';
import { getAllSessions, getSessionById } from '@/storage/db';
import { updateSessionPlayerName } from '@/storage/sessionService';
import type { PracticeSession } from '@/types/schema';

function buildReplayQuery(session: PracticeSession, includePassage: boolean): string {
  const params = new URLSearchParams({
    lang: session.language,
    type: session.practiceType,
  });
  if (session.practiceType === 'time' && session.targetDurationSeconds) {
    params.set('duration', String(session.targetDurationSeconds));
  }
  if (includePassage) {
    params.set('passageId', session.passageId);
  }
  return `/play/classic?${params.toString()}`;
}

export function ResultsPage(): React.JSX.Element {
  const { sessionId } = useParams();
  const navigate = useNavigate();
  const { switchPlayer } = useAppStore();
  const [session, setSession] = useState<PracticeSession | null>(null);
  const [previousBest, setPreviousBest] = useState<number | null>(null);
  const [editingName, setEditingName] = useState(false);
  const [nameDraft, setNameDraft] = useState('');

  useEffect(() => {
    if (!sessionId) return;
    void Promise.all([getSessionById(sessionId), getAllSessions()]).then(([curr, all]) => {
      if (!curr) return;
      setSession(curr);
      setNameDraft(curr.playerName);
      const comparable = all.filter(
        (s) => s.id !== curr.id && s.language === curr.language && s.practiceType === curr.practiceType && s.errorPolicy === curr.errorPolicy,
      );
      if (comparable.length > 0) {
        const best = Math.max(...comparable.map((s) => (curr.language === 'en' ? s.wpm : s.cpm)));
        setPreviousBest(best);
      }
    });
  }, [sessionId]);

  if (!session) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12 text-center">
        <p className="text-sm text-[var(--text-secondary)]">Result not found.</p>
        <Link to="/" className="mt-4 inline-block text-sm font-semibold text-[var(--accent-primary)]">Back to Play</Link>
      </div>
    );
  }

  const speed = session.language === 'en' ? session.wpm : session.cpm;
  const unit = session.language === 'en' ? 'WPM' : 'CPM';
  const isNewRecord = previousBest !== null && speed > previousBest;
  const typeLabel =
    session.practiceType === 'time' && session.targetDurationSeconds
      ? `time (${session.targetDurationSeconds}s)`
      : session.practiceType;

  const handleSaveName = async (e: React.FormEvent): Promise<void> => {
    e.preventDefault();
    if (!nameDraft.trim()) return;
    await updateSessionPlayerName(session.id, nameDraft);
    switchPlayer(nameDraft);
    setSession({ ...session, playerName: nameDraft.trim() });
    setEditingName(false);
  };

  return (
    <div data-testid="results-page" className="mx-auto max-w-4xl px-4 py-8">
      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
              Classic • {typeLabel} • {session.passageTitle}
            </div>
            {isNewRecord && (
              <div className="mt-1 flex items-center gap-1.5 text-sm font-bold text-[var(--accent-amber)]">
                <Award className="h-4 w-4" />
                <span>New Personal Best! (+{speed - (previousBest ?? 0)} {unit} faster than your previous best)</span>
              </div>
            )}
          </div>
          <div className="text-right tabular-nums">
            <div data-testid="result-main-speed" className="text-4xl font-extrabold text-[var(--accent-primary)]">
              {speed} {unit}
            </div>
            <div className="text-xs text-[var(--text-secondary)]">Raw: {session.rawSpeed} {unit}</div>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-5">
          {[
            { label: 'Accuracy', value: `${session.accuracy}%` },
            { label: 'Consistency', value: `${session.consistency}%` },
            { label: 'Duration', value: `${session.duration}s` },
            { label: 'Errors', value: String(session.errorCount) },
            { label: 'Corrections', value: String(session.correctionCount) },
          ].map((stat) => (
            <div key={stat.label} className="rounded-xl bg-[var(--bg-surface-muted)] p-3 text-center tabular-nums">
              <div className="text-lg font-bold">{stat.value}</div>
              <div className="text-[11px] uppercase text-[var(--text-secondary)]">{stat.label}</div>
            </div>
          ))}
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-app)] px-4 py-3 text-xs">
          <div className="flex items-center gap-2">
            <UserCheck className="h-4 w-4 text-[var(--text-correct)]" />
            <span>
              Auto-saved to Local History & Leaderboard as{' '}
              <strong data-testid="result-player-name">{session.playerName}</strong>
            </span>
          </div>
          {!editingName ? (
            <button
              type="button"
              data-testid="edit-result-player-btn"
              onClick={() => setEditingName(true)}
              className="font-semibold text-[var(--accent-primary)] hover:underline"
            >
              Switch Player / Edit Name
            </button>
          ) : (
            <form onSubmit={(e) => void handleSaveName(e)} className="flex items-center gap-2">
              <input
                type="text"
                value={nameDraft}
                onChange={(e) => setNameDraft(e.target.value)}
                className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 py-1 text-xs"
              />
              <button type="submit" className="rounded-md bg-[var(--accent-primary)] px-2.5 py-1 font-semibold text-slate-950">
                Save
              </button>
            </form>
          )}
        </div>
      </div>

      <div className="mt-5">
        <SpeedErrorChart samples={session.speedTimeline} errors={session.errorTimeline} unitLabel={unit} />
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={() => navigate(buildReplayQuery(session, true))}
          className="flex items-center gap-2 rounded-xl bg-[var(--accent-primary)] px-5 py-2.5 text-sm font-bold text-slate-950"
        >
          <RotateCcw className="h-4 w-4" />
          <span>Try Again</span>
        </button>
        <button
          type="button"
          onClick={() => navigate(buildReplayQuery(session, false))}
          className="flex items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-5 py-2.5 text-sm font-semibold"
        >
          <span>Next Passage</span>
          <ArrowRight className="h-4 w-4" />
        </button>
        <Link to="/leaderboard" className="rounded-xl border border-[var(--border-subtle)] px-4 py-2.5 text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]">
          View Leaderboard
        </Link>
        <Link to="/" className="rounded-xl border border-[var(--border-subtle)] px-4 py-2.5 text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]">
          Back to Play
        </Link>
      </div>
    </div>
  );
}
