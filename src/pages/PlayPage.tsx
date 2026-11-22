import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BookOpen, Clock, EyeOff, FileUp, CheckCircle2, Sparkles } from 'lucide-react';
import { useAppStore } from '@/app/useAppStore';
import { MobileNotice } from '@/components/layout/MobileNotice';
import { getAllSessions, getCustomPassages, getDailyProgress } from '@/storage/db';
import { getLocalDateString } from '@/storage/sessionService';
import { generateDailyQuests } from '@/engine/quests/dailyQuests';
import type { DailyProgress, LanguageCode, PracticeSession } from '@/types/schema';

function computeRecommendation(sessions: readonly PracticeSession[]): { label: string; to: string } {
  const recent = sessions[0];
  if (!recent) return { label: 'Start your first English Passage warm-up', to: '/play/classic?lang=en&type=passage' };
  if (recent.accuracy < 94) return { label: 'Accuracy was below 94% - Slow down in Focus Mode', to: `/play/classic?lang=${recent.language}&type=focus` };
  if (!sessions.some((s) => s.language === 'zh')) return { label: 'Try a Simplified Chinese Passage session', to: '/play/classic?lang=zh&type=passage' };
  return { label: 'Test your sustained pace in a 60s Time Sprint', to: `/play/classic?lang=${recent.language}&type=time&duration=60` };
}

function TodayOrbitStrip(props: {
  readonly daily: DailyProgress | null;
  readonly goalSeconds: number;
  readonly recommendation: { label: string; to: string };
}): React.JSX.Element {
  const navigate = useNavigate();
  const quests = props.daily?.quests ?? generateDailyQuests(getLocalDateString());
  const secs = props.daily?.practiceSeconds ?? 0;
  const pct = Math.min(100, Math.round((secs / Math.max(1, props.goalSeconds)) * 100));

  return (
    <div className="mb-6 grid gap-4 lg:grid-cols-3">
      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 lg:col-span-2">
        <div className="mb-2 flex items-center justify-between text-xs font-semibold">
          <span>Daily Goal: {(secs / 60).toFixed(1)} / {Math.round(props.goalSeconds / 60)} min</span>
          <span className="text-[var(--accent-primary)]">{pct}% {pct >= 100 ? '- Daily Goal Completed!' : ''}</span>
        </div>
        <div className="mb-3 h-2 overflow-hidden rounded-full bg-[var(--bg-surface-muted)]">
          <div className="h-full bg-[var(--accent-primary)] transition-all" style={{ width: `${pct}%` }} />
        </div>
        <div className="grid gap-2 sm:grid-cols-3">
          {quests.map((q) => (
            <div key={q.id} className="flex items-start gap-2 rounded-xl bg-[var(--bg-surface-muted)] p-2.5 text-xs">
              <CheckCircle2 className={`mt-0.5 h-4 w-4 shrink-0 ${q.completed ? 'text-[var(--text-correct)]' : 'text-[var(--text-untyped)]'}`} />
              <div>
                <div className="font-medium text-[var(--text-primary)]">{q.title}</div>
                <div className="text-[11px] text-[var(--text-secondary)] tabular-nums">{q.currentValue}/{q.targetValue}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="flex flex-col justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
        <div>
          <div className="flex items-center gap-1.5 text-xs font-semibold text-[var(--accent-amber)]">
            <Sparkles className="h-4 w-4" />
            <span>Recommended Next Practice</span>
          </div>
          <p className="mt-2 text-sm font-medium text-[var(--text-primary)]">{props.recommendation.label}</p>
        </div>
        <button
          type="button"
          onClick={() => navigate(props.recommendation.to)}
          className="mt-4 w-full rounded-xl bg-[var(--bg-current)] px-3 py-2 text-xs font-semibold text-[var(--accent-primary)] hover:opacity-90"
        >
          Start Recommended
        </button>
      </div>
    </div>
  );
}

export function PlayPage(): React.JSX.Element {
  const navigate = useNavigate();
  const { settings } = useAppStore();
  const [lang, setLang] = useState<LanguageCode>(settings.defaultLanguage);
  const [timeDuration, setTimeDuration] = useState(60);
  const [sessions, setSessions] = useState<PracticeSession[]>([]);
  const [daily, setDaily] = useState<DailyProgress | null>(null);
  const [customCount, setCustomCount] = useState(0);

  useEffect(() => {
    void Promise.all([
      getAllSessions(),
      getDailyProgress(getLocalDateString()),
      getCustomPassages(),
    ]).then(([s, d, custom]) => {
      setSessions(s);
      setDaily(d ?? null);
      setCustomCount(custom.length);
    });
  }, []);

  const langSessions = sessions.filter((s) => s.language === lang);
  const bestSpeed = Math.max(0, ...langSessions.map((s) => (lang === 'en' ? s.wpm : s.cpm)));
  const bestTimeSpeed = Math.max(
    0,
    ...langSessions.filter((s) => s.practiceType === 'time').map((s) => (lang === 'en' ? s.wpm : s.cpm)),
  );
  const focusCount = langSessions.filter((s) => s.practiceType === 'focus').length;
  const unit = lang === 'en' ? 'WPM' : 'CPM';

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <MobileNotice />

      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Find your rhythm. Beat your best.</h1>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Choose a typing language and Classic practice style. All progress stays private in your browser.
          </p>
        </div>
        <div role="group" aria-label="Typing language" className="inline-flex rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-1">
          {(['en', 'zh'] as const).map((code) => (
            <button
              key={code}
              type="button"
              data-testid={`lang-btn-${code}`}
              onClick={() => setLang(code)}
              className={`rounded-lg px-4 py-1.5 text-sm font-semibold transition-colors ${
                lang === code
                  ? 'bg-[var(--accent-primary)] text-slate-950'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              {code === 'en' ? 'English (WPM)' : 'Chinese (CPM)'}
            </button>
          ))}
        </div>
      </div>

      <TodayOrbitStrip daily={daily} goalSeconds={settings.dailyGoalSeconds} recommendation={computeRecommendation(sessions)} />

      <div className="grid gap-5 md:grid-cols-2">
        <section data-testid="mode-card-passage" className="flex flex-col justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 transition-colors hover:border-sky-400/50">
          <div>
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-500/15 text-sky-400">
                  <BookOpen className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-lg font-bold">Passage</h2>
                  <p className="text-xs text-[var(--text-secondary)]">Classic full-text practice</p>
                </div>
              </div>
              <span className="rounded-full bg-[var(--bg-surface-muted)] px-2.5 py-1 text-xs font-medium tabular-nums text-[var(--text-secondary)]">
                Best: {bestSpeed} {unit}
              </span>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-[var(--text-secondary)]">
              Type a complete curated passage from start to finish. Ideal for building accuracy, rhythm, and real-world reading flow.
            </p>
            <div className="mt-4 flex flex-wrap gap-2 text-xs text-[var(--text-secondary)]">
              <span className="rounded-lg bg-[var(--bg-surface-muted)] px-2.5 py-1">Curated bilingual library</span>
              <span className="rounded-lg bg-[var(--bg-surface-muted)] px-2.5 py-1">Full speed & accuracy analytics</span>
            </div>
          </div>
          <button
            type="button"
            data-testid="play-passage-btn"
            onClick={() => navigate(`/play/classic?lang=${lang}&type=passage`)}
            className="mt-6 w-full rounded-xl bg-[var(--accent-primary)] py-2.5 text-sm font-bold text-slate-950 hover:opacity-90"
          >
            Start Passage
          </button>
        </section>

        <section data-testid="mode-card-time" className="flex flex-col justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 transition-colors hover:border-amber-400/50">
          <div>
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500/15 text-amber-400">
                  <Clock className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-lg font-bold">Time</h2>
                  <p className="text-xs text-[var(--text-secondary)]">Timed speed sprint</p>
                </div>
              </div>
              <span className="rounded-full bg-[var(--bg-surface-muted)] px-2.5 py-1 text-xs font-medium tabular-nums text-[var(--text-secondary)]">
                Best: {bestTimeSpeed} {unit}
              </span>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-[var(--text-secondary)]">
              Race against the countdown clock. Finishing a passage seamlessly loads the next one until time runs out.
            </p>
            <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Time duration">
              {([15, 30, 60, 120] as const).map((sec) => (
                <button
                  key={sec}
                  type="button"
                  data-testid={`time-duration-${sec}`}
                  onClick={() => setTimeDuration(sec)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold tabular-nums transition-colors ${
                    timeDuration === sec
                      ? 'bg-[var(--bg-current)] text-[var(--accent-primary)]'
                      : 'bg-[var(--bg-surface-muted)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {sec}s
                </button>
              ))}
            </div>
          </div>
          <button
            type="button"
            data-testid="play-time-btn"
            onClick={() => navigate(`/play/classic?lang=${lang}&type=time&duration=${timeDuration}`)}
            className="mt-6 w-full rounded-xl bg-[var(--accent-primary)] py-2.5 text-sm font-bold text-slate-950 hover:opacity-90"
          >
            Start {timeDuration}s Sprint
          </button>
        </section>

        <section data-testid="mode-card-focus" className="flex flex-col justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 transition-colors hover:border-emerald-400/50">
          <div>
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400">
                  <EyeOff className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-lg font-bold">Focus</h2>
                  <p className="text-xs text-[var(--text-secondary)]">Distraction-free flow</p>
                </div>
              </div>
              <span className="rounded-full bg-[var(--bg-surface-muted)] px-2.5 py-1 text-xs font-medium tabular-nums text-[var(--text-secondary)]">
                {focusCount} {focusCount === 1 ? 'session' : 'sessions'}
              </span>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-[var(--text-secondary)]">
              Hides live speed counters and progress bars so you can stay locked into clean keystrokes, posture, and steady cadence.
            </p>
            <div className="mt-4 flex flex-wrap gap-2 text-xs text-[var(--text-secondary)]">
              <span className="rounded-lg bg-[var(--bg-surface-muted)] px-2.5 py-1">Minimal UI</span>
              <span className="rounded-lg bg-[var(--bg-surface-muted)] px-2.5 py-1">Metrics shown at finish</span>
            </div>
          </div>
          <button
            type="button"
            data-testid="play-focus-btn"
            onClick={() => navigate(`/play/classic?lang=${lang}&type=focus`)}
            className="mt-6 w-full rounded-xl bg-[var(--accent-primary)] py-2.5 text-sm font-bold text-slate-950 hover:opacity-90"
          >
            Enter Focus Mode
          </button>
        </section>

        <section data-testid="mode-card-custom" className="flex flex-col justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 transition-colors hover:border-purple-400/50">
          <div>
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-purple-500/15 text-purple-400">
                  <FileUp className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-lg font-bold">Custom</h2>
                  <p className="text-xs text-[var(--text-secondary)]">Practice your own material</p>
                </div>
              </div>
              <span className="rounded-full bg-[var(--bg-surface-muted)] px-2.5 py-1 text-xs font-medium tabular-nums text-[var(--text-secondary)]">
                {customCount} saved
              </span>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-[var(--text-secondary)]">
              Paste articles, notes, or upload .txt and .md files to create personalized passages with automatic long-text segmentation.
            </p>
            <div className="mt-4 flex flex-wrap gap-2 text-xs text-[var(--text-secondary)]">
              <span className="rounded-lg bg-[var(--bg-surface-muted)] px-2.5 py-1">Paste or .txt / .md</span>
              <span className="rounded-lg bg-[var(--bg-surface-muted)] px-2.5 py-1">100% local & private</span>
            </div>
          </div>
          <button
            type="button"
            data-testid="play-custom-btn"
            onClick={() => navigate('/library?tab=import')}
            className="mt-6 w-full rounded-xl bg-[var(--accent-primary)] py-2.5 text-sm font-bold text-slate-950 hover:opacity-90"
          >
            Import Custom Text
          </button>
        </section>
      </div>
    </div>
  );
}
