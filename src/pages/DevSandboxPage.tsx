import { useState } from 'react';
import { InPlaceTypingViewport } from '@/components/typing/InPlaceTypingViewport';
import { ChasePursuitHud } from '@/components/game/GameHuds';
import { createSessionState, reduceTypingSession } from '@/engine/typing/typingStateMachine';
import { createInitialChaseState, stepChaseState } from '@/engine/games/chaseRules';
import type { MatchConfig } from '@/engine/matcher/textMatcher';

const SANDBOX_CFG: MatchConfig = {
  language: 'zh',
  errorPolicy: 'correct-before-continue',
  caseSensitive: true,
  includePunctuation: true,
  normaliseSpaces: true,
  chinesePunctuationCompatible: true,
};

export function DevSandboxPage(): React.JSX.Element {
  const [state, setState] = useState(() => createSessionState('渐入佳境，今天的天气很好。', SANDBOX_CFG));
  const [chase, setChase] = useState(() => createInitialChaseState('normal'));
  const [eventLog, setEventLog] = useState<string[]>([]);

  const pushLog = (msg: string): void => setEventLog((prev) => [msg, ...prev].slice(0, 8));

  return (
    <div data-testid="dev-sandbox-page" className="mx-auto max-w-4xl space-y-6 px-4 py-8">
      <div>
        <h1 className="text-2xl font-bold">Isolated Module Test Sandbox</h1>
        <p className="text-sm text-[var(--text-secondary)]">
          Manual verification harness for the IME coordinate-following viewport and Chase physics HUD.
        </p>
      </div>

      <section className="space-y-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
        <div className="flex items-center justify-between">
          <h2 className="font-bold">1. Typing Viewport & IME Coordinate Follower (Visible Cyan Anchor)</h2>
          <button
            type="button"
            onClick={() => {
              setState(createSessionState('渐入佳境，今天的天气很好。', SANDBOX_CFG));
              setEventLog([]);
            }}
            className="rounded-lg border border-[var(--border-subtle)] px-3 py-1 text-xs"
          >
            Reset
          </button>
        </div>
        <InPlaceTypingViewport
          tokens={state.match.tokens}
          cursorIndex={state.match.cursorIndex}
          errorBuffer={state.match.errorBuffer}
          status={state.status}
          language="zh"
          textSize="large"
          lineHeight="relaxed"
          textWidth="medium"
          caretStyle="line"
          restartShortcut="tab"
          autoFocus={false}
          showCoordinatesDebug
          onCompositionStart={() => {
            pushLog('COMPOSITION_START');
            setState((s) => reduceTypingSession(s, { type: 'COMPOSITION_START', nowMs: performance.now() }, SANDBOX_CFG));
          }}
          onCompositionEnd={(text) => {
            pushLog(`COMPOSITION_END: "${text}"`);
            setState((s) => reduceTypingSession(s, { type: 'COMPOSITION_END', text, nowMs: performance.now() }, SANDBOX_CFG));
          }}
          onCommitText={(text) => {
            pushLog(`COMMIT: "${text}"`);
            setState((s) => reduceTypingSession(s, { type: 'COMMIT', text, nowMs: performance.now() }, SANDBOX_CFG));
          }}
          onBackspace={() => {
            pushLog('BACKSPACE');
            setState((s) => reduceTypingSession(s, { type: 'BACKSPACE', nowMs: performance.now() }, SANDBOX_CFG));
          }}
          onTogglePause={() => pushLog('TOGGLE_PAUSE')}
          onRestart={() => pushLog('RESTART')}
        />
        <div className="rounded-xl bg-[var(--bg-app)] p-3 font-mono text-xs text-[var(--text-secondary)]">
          Status: {state.status} | Cursor: {state.match.cursorIndex} | ErrorBuffer: [{state.match.errorBuffer.join(', ')}]
          <div className="mt-1">{eventLog.join(' | ') || 'No events yet.'}</div>
        </div>
      </section>

      <section className="space-y-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
        <div className="flex items-center justify-between">
          <h2 className="font-bold">2. Chase Physics HUD Sandbox</h2>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() =>
                setChase((c) => stepChaseState(c, { deltaStandardUnits: 4, elapsedSeconds: 3, currentCombo: 45 }))
              }
              className="rounded-lg bg-[var(--accent-primary)] px-3 py-1 text-xs font-bold text-slate-950"
            >
              Simulate +4 U (Super Boost)
            </button>
            <button
              type="button"
              onClick={() => setChase(createInitialChaseState('normal'))}
              className="rounded-lg border border-[var(--border-subtle)] px-3 py-1 text-xs"
            >
              Reset
            </button>
          </div>
        </div>
        <ChasePursuitHud chase={chase} remainingTimeSec={60} />
      </section>
    </div>
  );
}
