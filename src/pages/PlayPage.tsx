import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Keyboard, Flag, Trophy, Siren, CheckCircle2, Sparkles } from 'lucide-react';
import { useAppStore } from '@/app/useAppStore';
import { MobileNotice } from '@/components/layout/MobileNotice';
import { getAllSessions, getDailyProgress } from '@/storage/db';
import { getLocalDateString } from '@/storage/sessionService';
import { generateDailyQuests } from '@/engine/games/challengeRules';
import type {
  ChallengeSubMode,
  ClassicPracticeType,
  DailyProgress,
  DifficultyLevel,
  LanguageCode,
  PracticeSession,
  RaceOpponentType,
} from '@/types/schema';

function computeRecommendation(sessions: readonly PracticeSession[]): { label: string; to: string } {
  const recent = sessions[0];
  if (!recent) return { label: 'Start your first Classic English warm-up', to: '/play/classic?lang=en&type=passage' };
  if (recent.accuracy < 94) return { label: 'Accuracy was below 94% - Try a Perfect Run', to: `/play/challenge?lang=${recent.language}&sub=perfect-run` };
  if (!sessions.some((s) => s.language === 'zh')) return { label: 'Try a Simplified Chinese Classic session', to: '/play/classic?lang=zh&type=passage' };
  return { label: 'Challenge your speed in Chase Mode', to: `/play/chase?lang=${recent.language}&diff=normal` };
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
  const [classicType, setClassicType] = useState<ClassicPracticeType>('passage');
  const [classicDuration, setClassicDuration] = useState(60);
  const [raceOpponent, setRaceOpponent] = useState<RaceOpponentType>('best');
  const [challengeSub, setChallengeSub] = useState<ChallengeSubMode>('perfect-run');
  const [chaseDiff, setChaseDiff] = useState<DifficultyLevel>('normal');
  const [sessions, setSessions] = useState<PracticeSession[]>([]);
  const [daily, setDaily] = useState<DailyProgress | null>(null);

  useEffect(() => {
    void Promise.all([getAllSessions(), getDailyProgress(getLocalDateString())]).then(([s, d]) => {
      setSessions(s);
      setDaily(d ?? null);
    });
  }, []);

  const bestSpeed = Math.max(
    0,
    ...sessions.filter((s) => s.language === lang).map((s) => (lang === 'en' ? s.wpm : s.cpm)),
  );
  const unit = lang === 'en' ? 'WPM' : 'CPM';

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <MobileNotice />

      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Find your rhythm. Beat your best.</h1>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Choose a typing language and mode. All progress stays private in your browser.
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
        <section data-testid="mode-card-classic" className="flex flex-col justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
          <div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Keyboard className="h-6 w-6 text-sky-400" />
                <h2 className="text-lg font-bold">Classic</h2>
              </div>
              <span className="rounded-full bg-[var(--bg-surface-muted)] px-2.5 py-0.5 text-xs tabular-nums text-[var(--text-secondary)]">
                Best: {bestSpeed} {unit}
              </span>
            </div>
            <p className="mt-2 text-sm text-[var(--text-secondary)]">Focus on accuracy, speed and rhythm.</p>
            <div className="mt-4 flex flex-wrap gap-2">
              {(['passage', 'time', 'focus', 'custom'] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setClassicType(t)}
                  className={`rounded-lg px-3 py-1 text-xs font-medium capitalize ${
                    classicType === t ? 'bg-[var(--bg-current)] text-[var(--accent-primary)]' : 'bg-[var(--bg-surface-muted)] text-[var(--text-secondary)]'
                  }`}
                >
                  {t}
                </button>
              ))}
              {classicType === 'time' && (
                <select
                  aria-label="Classic duration"
                  value={classicDuration}
                  onChange={(e) => setClassicDuration(Number(e.target.value))}
                  className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-app)] px-2 py-1 text-xs"
                >
                  {[15, 30, 60, 120].map((sec) => (
                    <option key={sec} value={sec}>{sec}s</option>
                  ))}
                </select>
              )}
            </div>
          </div>
          <button
            type="button"
            data-testid="play-classic-btn"
            onClick={() =>
              classicType === 'custom'
                ? navigate('/library?tab=import')
                : navigate(`/play/classic?lang=${lang}&type=${classicType}&duration=${classicDuration}`)
            }
            className="mt-6 w-full rounded-xl bg-[var(--accent-primary)] py-2.5 text-sm font-bold text-slate-950 hover:opacity-90"
          >
            Play Now
          </button>
        </section>

        <section data-testid="mode-card-race" className="flex flex-col justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
          <div>
            <div className="flex items-center gap-2.5">
              <Flag className="h-6 w-6 text-purple-400" />
              <h2 className="text-lg font-bold">Race</h2>
            </div>
            <p className="mt-2 text-sm text-[var(--text-secondary)]">Race against your personal best ghost or a target speed.</p>
            <div className="mt-4 flex flex-wrap gap-2">
              {(['best', 'last', 'target'] as const).map((opp) => (
                <button
                  key={opp}
                  type="button"
                  onClick={() => setRaceOpponent(opp)}
                  className={`rounded-lg px-3 py-1 text-xs font-medium ${
                    raceOpponent === opp ? 'bg-[var(--bg-current)] text-[var(--accent-primary)]' : 'bg-[var(--bg-surface-muted)] text-[var(--text-secondary)]'
                  }`}
                >
                  {opp === 'best' ? 'Race My Best' : opp === 'last' ? 'Race My Last' : 'Target Speed'}
                </button>
              ))}
            </div>
          </div>
          <button
            type="button"
            data-testid="play-race-btn"
            onClick={() => navigate(`/play/race?lang=${lang}&opponent=${raceOpponent}`)}
            className="mt-6 w-full rounded-xl bg-[var(--accent-primary)] py-2.5 text-sm font-bold text-slate-950 hover:opacity-90"
          >
            Play Now
          </button>
        </section>

        <section data-testid="mode-card-challenge" className="flex flex-col justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
          <div>
            <div className="flex items-center gap-2.5">
              <Trophy className="h-6 w-6 text-amber-400" />
              <h2 className="text-lg font-bold">Challenge</h2>
            </div>
            <p className="mt-2 text-sm text-[var(--text-secondary)]">Complete missions and push your limits.</p>
            <div className="mt-4 flex flex-wrap gap-2">
              {(['perfect-run', 'survival', 'combo-rush', 'daily-quest'] as const).map((sub) => (
                <button
                  key={sub}
                  type="button"
                  onClick={() => setChallengeSub(sub)}
                  className={`rounded-lg px-3 py-1 text-xs font-medium capitalize ${
                    challengeSub === sub ? 'bg-[var(--bg-current)] text-[var(--accent-primary)]' : 'bg-[var(--bg-surface-muted)] text-[var(--text-secondary)]'
                  }`}
                >
                  {sub.replace('-', ' ')}
                </button>
              ))}
            </div>
          </div>
          <button
            type="button"
            data-testid="play-challenge-btn"
            onClick={() => navigate(`/play/challenge?lang=${lang}&sub=${challengeSub}`)}
            className="mt-6 w-full rounded-xl bg-[var(--accent-primary)] py-2.5 text-sm font-bold text-slate-950 hover:opacity-90"
          >
            Play Now
          </button>
        </section>

        <section data-testid="mode-card-chase" className="flex flex-col justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
          <div>
            <div className="flex items-center gap-2.5">
              <Siren className="h-6 w-6 text-rose-400" />
              <h2 className="text-lg font-bold">Chase</h2>
            </div>
            <p className="mt-2 text-sm text-[var(--text-secondary)]">Type fast. Close the gap. Catch the thief.</p>
            <div className="mt-4 flex flex-wrap gap-2">
              {(['easy', 'normal', 'hard', 'expert'] as const).map((diff) => (
                <button
                  key={diff}
                  type="button"
                  onClick={() => setChaseDiff(diff)}
                  className={`rounded-lg px-3 py-1 text-xs font-medium capitalize ${
                    chaseDiff === diff ? 'bg-[var(--bg-current)] text-[var(--accent-primary)]' : 'bg-[var(--bg-surface-muted)] text-[var(--text-secondary)]'
                  }`}
                >
                  {diff}
                </button>
              ))}
            </div>
          </div>
          <button
            type="button"
            data-testid="play-chase-btn"
            onClick={() => navigate(`/play/chase?lang=${lang}&diff=${chaseDiff}`)}
            className="mt-6 w-full rounded-xl bg-[var(--accent-primary)] py-2.5 text-sm font-bold text-slate-950 hover:opacity-90"
          >
            Play Now
          </button>
        </section>
      </div>
    </div>
  );
}
