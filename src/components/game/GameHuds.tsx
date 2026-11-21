import { Shield, Flame, Zap, Car } from 'lucide-react';
import type { ChaseState } from '@/engine/games/chaseRules';
import type { ChallengeSubMode } from '@/types/schema';

export function RaceTrackHud(props: {
  readonly playerProgress: number;
  readonly opponentProgress: number;
  readonly opponentLabel: string;
  readonly playerSpeedLabel: string;
}): React.JSX.Element {
  const playerPct = Math.min(100, Math.round(props.playerProgress * 100));
  const oppPct = Math.min(100, Math.round(props.opponentProgress * 100));
  const diffPct = playerPct - oppPct;

  return (
    <div data-testid="race-track-hud" className="mx-auto mb-4 max-w-[820px] rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
      <div className="mb-2 flex items-center justify-between text-xs font-semibold">
        <span className="text-[var(--accent-primary)]">YOU ({props.playerSpeedLabel})</span>
        <span className={diffPct >= 0 ? 'text-[var(--text-correct)]' : 'text-[var(--accent-amber)]'}>
          {diffPct >= 0 ? `+${diffPct}% Ahead` : `${diffPct}% Behind`}
        </span>
      </div>
      <div className="space-y-2.5">
        <div className="relative h-6 rounded-full bg-[var(--bg-surface-muted)]">
          <div className="h-full rounded-full bg-sky-500/30 transition-all duration-100" style={{ width: `${playerPct}%` }} />
          <div className="absolute top-0.5 flex items-center text-sky-400 transition-all duration-100" style={{ left: `calc(${Math.min(94, playerPct)}% )` }}>
            <Car className="h-5 w-5" />
          </div>
        </div>
        <div className="flex items-center justify-between text-xs text-[var(--text-secondary)]">
          <span>{props.opponentLabel}</span>
          <span className="tabular-nums">{oppPct}%</span>
        </div>
        <div className="relative h-5 rounded-full bg-[var(--bg-surface-muted)]">
          <div className="h-full rounded-full bg-purple-400/25 transition-all duration-100" style={{ width: `${oppPct}%` }} />
          <div className="absolute top-0 flex items-center text-purple-300 transition-all duration-100" style={{ left: `calc(${Math.min(94, oppPct)}% )` }}>
            <Car className="h-4 w-4 opacity-80" />
          </div>
        </div>
      </div>
    </div>
  );
}

export function ChallengeHud(props: {
  readonly subMode: ChallengeSubMode;
  readonly errorCount: number;
  readonly survivalRemainingSec: number;
  readonly currentCombo: number;
  readonly comboMultiplier: number;
  readonly challengeScore: number;
}): React.JSX.Element {
  const { subMode, errorCount, survivalRemainingSec, currentCombo, comboMultiplier, challengeScore } = props;
  return (
    <div data-testid="challenge-hud" className="mx-auto mb-4 flex max-w-[820px] flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-5 py-3">
      {subMode === 'perfect-run' && (
        <div className="flex items-center gap-2 text-sm font-semibold">
          <Shield className={`h-5 w-5 ${errorCount === 0 ? 'text-[var(--accent-amber)]' : 'text-[var(--text-secondary)]'}`} />
          <span>
            {errorCount === 0
              ? 'PERFECT SHIELD ACTIVE (0 Mistakes)'
              : errorCount <= 2
                ? `EXCELLENT TIER (${errorCount} Mistakes)`
                : `COMPLETED TIER (${errorCount} Mistakes)`}
          </span>
        </div>
      )}
      {subMode === 'survival' && (
        <div className="flex flex-1 items-center gap-3">
          <Flame className={`h-5 w-5 ${survivalRemainingSec < 5 ? 'text-rose-400' : 'text-[var(--accent-amber)]'}`} />
          <div className="h-3 flex-1 overflow-hidden rounded-full bg-[var(--bg-surface-muted)]">
            <div
              className={`h-full transition-all duration-150 ${survivalRemainingSec < 5 ? 'bg-rose-500' : 'bg-emerald-400'}`}
              style={{ width: `${Math.min(100, (survivalRemainingSec / 45) * 100)}%` }}
            />
          </div>
          <span className="tabular-nums text-sm font-bold">{survivalRemainingSec.toFixed(1)}s</span>
        </div>
      )}
      {(subMode === 'combo-rush' || subMode === 'daily-quest') && (
        <div className="flex items-center gap-2 text-sm font-semibold">
          <Zap className="h-5 w-5 text-[var(--accent-amber)]" />
          <span>Combo {currentCombo}x</span>
          <span className="rounded-md bg-amber-500/20 px-2 py-0.5 text-xs text-[var(--accent-amber)]">
            x{comboMultiplier.toFixed(1)}
          </span>
        </div>
      )}
      <div className="tabular-nums text-sm font-bold text-[var(--accent-primary)]">
        Score: {challengeScore.toLocaleString()}
      </div>
    </div>
  );
}

export function ChasePursuitHud(props: {
  readonly chase: ChaseState;
  readonly remainingTimeSec: number;
}): React.JSX.Element {
  const { chase, remainingTimeSec } = props;
  const maxGap = 90;
  const gapRatio = Math.min(1, chase.remainingGapMeters / maxGap);
  const policeLeft = Math.max(8, Math.round((1 - gapRatio) * 62) + 8);
  const callout =
    chase.remainingGapMeters <= 12
      ? 'Almost caught!'
      : chase.boostTier === 'super'
        ? 'Super Boost!'
        : chase.remainingGapMeters <= 35
          ? "You're closing in!"
          : 'Keep going!';

  return (
    <div data-testid="chase-hud" className="mx-auto mb-4 max-w-[820px] rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
      <div className="mb-3 flex items-center justify-between text-xs font-semibold">
        <span className="tabular-nums text-[var(--text-secondary)]">TIME LEFT: {Math.max(0, Math.ceil(remainingTimeSec))}s</span>
        <span className="tabular-nums text-[var(--accent-primary)]">GAP: {chase.remainingGapMeters.toFixed(1)}m - {callout}</span>
        <span className="rounded-full bg-sky-500/15 px-2.5 py-0.5 uppercase text-[var(--accent-primary)]">
          {chase.boostTier} x{chase.boostMultiplier.toFixed(2)}
        </span>
      </div>
      <div className="relative h-14 overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-slate-900/90 px-4">
        <div className="absolute inset-x-0 top-1/2 border-t-2 border-dashed border-slate-600" />
        <div
          className="absolute top-3 flex items-center gap-1 rounded-md bg-sky-500/20 px-2 py-1 text-xs font-bold text-sky-300 transition-all duration-150"
          style={{ left: `${policeLeft}%` }}
        >
          <Car className="h-4 w-4" />
          <span>POLICE</span>
        </div>
        <div className="absolute right-4 top-3 flex items-center gap-1 rounded-md bg-amber-500/20 px-2 py-1 text-xs font-bold text-amber-300">
          <Car className="h-4 w-4" />
          <span>THIEF</span>
        </div>
      </div>
    </div>
  );
}
