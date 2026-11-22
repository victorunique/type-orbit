import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Award } from 'lucide-react';
import { CalendarHeatmap } from '@/components/charts/Charts';
import { ACHIEVEMENT_DEFINITIONS } from '@/storage/achievements';
import { getAllAchievements, getAllDailyProgress, getAllSessions } from '@/storage/db';
import type { AchievementRecord, DailyProgress, PracticeSession } from '@/types/schema';

export function ProgressPage(): React.JSX.Element {
  const [sessions, setSessions] = useState<PracticeSession[]>([]);
  const [dailyList, setDailyList] = useState<DailyProgress[]>([]);
  const [achievements, setAchievements] = useState<AchievementRecord[]>([]);

  useEffect(() => {
    void Promise.all([getAllSessions(), getAllDailyProgress(), getAllAchievements()]).then(
      ([s, d, a]) => {
        setSessions(s);
        setDailyList(d);
        setAchievements(a);
      },
    );
  }, []);

  const enSessions = sessions.filter((s) => s.language === 'en');
  const zhSessions = sessions.filter((s) => s.language === 'zh');
  const totalMin = Math.round(sessions.reduce((acc, s) => acc + s.duration, 0) / 60);
  const bestEn = Math.max(0, ...enSessions.map((s) => s.wpm));
  const bestZh = Math.max(0, ...zhSessions.map((s) => s.cpm));
  const avgAcc =
    sessions.length > 0
      ? Math.round((sessions.reduce((acc, s) => acc + s.accuracy, 0) / sessions.length) * 10) / 10
      : 0;
  const achMap = new Map(achievements.map((a) => [a.achievementId, a]));

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-8">
      <div>
        <h1 className="text-2xl font-bold">Personal Progress</h1>
        <p className="text-sm text-[var(--text-secondary)]">
          Track your bilingual typing growth, streaks, and unlocked achievements.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-5">
        {[
          { label: 'Sessions', value: String(sessions.length) },
          { label: 'Total Practice', value: `${totalMin} min` },
          { label: 'Best English', value: `${bestEn} WPM` },
          { label: 'Best Chinese', value: `${bestZh} CPM` },
          { label: 'Avg Accuracy', value: `${avgAcc}%` },
        ].map((card) => (
          <div key={card.label} className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 tabular-nums">
            <div className="text-2xl font-bold text-[var(--accent-primary)]">{card.value}</div>
            <div className="mt-1 text-xs text-[var(--text-secondary)]">{card.label}</div>
          </div>
        ))}
      </div>

      <CalendarHeatmap records={dailyList} />

      <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
        <h2 className="mb-4 text-base font-bold">Achievements ({achievements.filter((a) => a.unlockedAt).length}/{ACHIEVEMENT_DEFINITIONS.length})</h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {ACHIEVEMENT_DEFINITIONS.map((def) => {
            const rec = achMap.get(def.id);
            const unlocked = Boolean(rec?.unlockedAt);
            const pct = Math.min(100, Math.round(((rec?.progress ?? 0) / def.target) * 100));
            return (
              <div
                key={def.id}
                className={`rounded-xl border p-3 ${
                  unlocked
                    ? 'border-amber-400/40 bg-amber-500/10'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-surface-muted)]/50 opacity-75'
                }`}
              >
                <div className="flex items-center gap-2">
                  <Award className={`h-4 w-4 ${unlocked ? 'text-[var(--accent-amber)]' : 'text-[var(--text-untyped)]'}`} />
                  <span className="text-xs font-bold">{def.title}</span>
                </div>
                <p className="mt-1 text-[11px] text-[var(--text-secondary)]">{def.description}</p>
                <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-[var(--bg-app)]">
                  <div className="h-full bg-[var(--accent-amber)]" style={{ width: `${pct}%` }} />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
        <h2 className="mb-3 text-base font-bold">Recent Practice History</h2>
        {sessions.length === 0 ? (
          <p className="text-sm text-[var(--text-secondary)]">No completed sessions yet.</p>
        ) : (
          <div className="divide-y divide-[var(--border-subtle)]">
            {sessions.slice(0, 15).map((s) => (
              <div key={s.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-sm">
                <div>
                  <span className="font-semibold">{s.passageTitle}</span>
                  <span className="ml-2 text-xs text-[var(--text-secondary)]">
                    Classic ({s.practiceType}) • {s.language.toUpperCase()} • {s.playerName}
                  </span>
                </div>
                <div className="flex items-center gap-4 tabular-nums">
                  <span className="font-bold text-[var(--accent-primary)]">
                    {s.language === 'en' ? `${s.wpm} WPM` : `${s.cpm} CPM`}
                  </span>
                  <span className="text-xs text-[var(--text-correct)]">{s.accuracy}%</span>
                  <Link to={`/results/${s.id}`} className="text-xs font-semibold text-[var(--accent-primary)] hover:underline">
                    Details
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
