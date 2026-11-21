import { Pause, Play, RotateCcw } from 'lucide-react';
import type { LanguageCode } from '@/types/schema';
import type { TypingSessionStatus } from '@/engine/typing/typingStateMachine';

export function PracticeHeaderBar(props: {
  readonly mode: string;
  readonly passageTitle: string;
  readonly language: LanguageCode;
  readonly errorPolicy: string;
  readonly status: TypingSessionStatus;
  readonly onTogglePause: () => void;
  readonly onRestart: () => void;
}): React.JSX.Element {
  return (
    <div className="mb-4 flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--text-secondary)]">
      <div className="flex items-center gap-2">
        <span className="rounded-md bg-[var(--bg-surface)] px-2.5 py-1 font-semibold uppercase text-[var(--accent-primary)]">{props.mode}</span>
        <span>{props.passageTitle}</span>
        <span>• {props.language === 'en' ? 'English' : 'Simplified Chinese'}</span>
        <span>• {props.errorPolicy}</span>
      </div>
      <div className="flex items-center gap-2">
        <button type="button" onClick={props.onTogglePause} className="flex items-center gap-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1 hover:border-[var(--accent-primary)]">
          {props.status === 'paused' ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
          <span>{props.status === 'paused' ? 'Resume' : 'Pause (Esc)'}</span>
        </button>
        <button type="button" onClick={props.onRestart} className="flex items-center gap-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1 hover:border-[var(--accent-primary)]">
          <RotateCcw className="h-3.5 w-3.5" />
          <span>Restart (Tab)</span>
        </button>
      </div>
    </div>
  );
}

export function LiveMetricsBar(props: {
  readonly language: LanguageCode;
  readonly netSpeed: number;
  readonly accuracy: number;
  readonly timeDisplay: string;
  readonly timeLabel: string;
  readonly currentCombo: number;
}): React.JSX.Element {
  const unit = props.language === 'en' ? 'WPM' : 'CPM';
  return (
    <div className="mx-auto mb-4 grid max-w-[820px] grid-cols-4 gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3 text-center tabular-nums">
      <div>
        <div className="text-2xl font-bold text-[var(--accent-primary)]" data-testid="live-speed">{props.netSpeed} {unit}</div>
        <div className="text-[11px] uppercase text-[var(--text-secondary)]">Live Speed</div>
      </div>
      <div>
        <div className="text-2xl font-bold text-[var(--text-correct)]" data-testid="live-accuracy">{props.accuracy}%</div>
        <div className="text-[11px] uppercase text-[var(--text-secondary)]">Accuracy</div>
      </div>
      <div>
        <div className="text-2xl font-bold" data-testid="live-time">{props.timeDisplay}</div>
        <div className="text-[11px] uppercase text-[var(--text-secondary)]">{props.timeLabel}</div>
      </div>
      <div>
        <div className="text-2xl font-bold text-[var(--accent-amber)]">{props.currentCombo}x</div>
        <div className="text-[11px] uppercase text-[var(--text-secondary)]">Combo</div>
      </div>
    </div>
  );
}
