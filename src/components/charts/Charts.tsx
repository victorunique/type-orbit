import type { DailyProgress, ErrorEventRecord, SpeedSample } from '@/types/schema';

export function SpeedErrorChart(props: {
  readonly samples: readonly SpeedSample[];
  readonly errors: readonly ErrorEventRecord[];
  readonly unitLabel: 'WPM' | 'CPM';
}): React.JSX.Element {
  const { samples, errors, unitLabel } = props;
  if (samples.length < 2) {
    return (
      <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 text-center text-sm text-[var(--text-secondary)]">
        Session too short for a detailed speed curve.
      </div>
    );
  }
  const width = 640;
  const height = 180;
  const pad = 24;
  const maxSpeed = Math.max(40, ...samples.map((s) => Math.max(s.netSpeed, s.rawSpeed)));
  const maxSec = Math.max(1, samples[samples.length - 1]?.elapsedSeconds ?? 1);
  const toX = (sec: number): number => pad + (sec / maxSec) * (width - pad * 2);
  const toY = (val: number): number => height - pad - (val / maxSpeed) * (height - pad * 2);

  const netPoints = samples.map((s) => `${toX(s.elapsedSeconds)},${toY(s.netSpeed)}`).join(' ');
  const rawPoints = samples.map((s) => `${toX(s.elapsedSeconds)},${toY(s.rawSpeed)}`).join(' ');

  return (
    <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
      <div className="mb-2 flex items-center justify-between text-xs text-[var(--text-secondary)]">
        <span className="font-semibold text-[var(--text-primary)]">Speed Over Time ({unitLabel}) & Error Timeline</span>
        <div className="flex items-center gap-3">
          <span className="text-sky-400">― Net {unitLabel}</span>
          <span className="text-slate-400">- - Raw {unitLabel}</span>
          <span className="text-rose-400">● Errors ({errors.length})</span>
        </div>
      </div>
      <svg viewBox={`0 0 ${width} ${height}`} className="h-44 w-full" role="img" aria-label="Speed over time chart">
        <polyline fill="none" stroke="#64748b" strokeWidth="1.5" strokeDasharray="4 4" points={rawPoints} />
        <polyline fill="none" stroke="#38bdf8" strokeWidth="2.5" points={netPoints} />
        {errors.slice(0, 40).map((err, idx) => (
          <circle
            key={`${err.elapsedMs}-${idx}`}
            cx={toX(err.elapsedMs / 1000)}
            cy={height - pad + 8}
            r="3.5"
            fill="#fb7185"
          >
            <title>{`Expected "${err.expectedChar}", typed "${err.actualChar}"`}</title>
          </circle>
        ))}
      </svg>
    </div>
  );
}

export function CalendarHeatmap(props: { readonly records: readonly DailyProgress[] }): React.JSX.Element {
  const byDate = new Map(props.records.map((r) => [r.date, r.practiceSeconds]));
  const days: { date: string; secs: number }[] = [];
  const today = new Date();
  for (let i = 55; i >= 0; i -= 1) {
    const dt = new Date(today.getFullYear(), today.getMonth(), today.getDate() - i);
    const key = `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;
    days.push({ date: key, secs: byDate.get(key) ?? 0 });
  }

  return (
    <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
      <div className="mb-3 text-sm font-semibold">Practice Activity Heatmap (Last 8 Weeks)</div>
      <div className="grid grid-cols-14 gap-1.5">
        {days.map((d) => {
          const level =
            d.secs === 0
              ? 'bg-[var(--bg-surface-muted)]'
              : d.secs < 120
                ? 'bg-emerald-500/30'
                : d.secs < 300
                  ? 'bg-emerald-500/60'
                  : 'bg-emerald-400';
          return (
            <div
              key={d.date}
              title={`${d.date}: ${Math.round(d.secs / 60)} min`}
              className={`h-4 w-full rounded-sm ${level}`}
            />
          );
        })}
      </div>
    </div>
  );
}
