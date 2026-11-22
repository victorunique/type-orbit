import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useAppStore } from '@/app/useAppStore';
import { InPlaceTypingViewport } from '@/components/typing/InPlaceTypingViewport';
import { LiveMetricsBar, PracticeHeaderBar } from '@/components/typing/PracticeBars';
import { getRandomPassageForLanguage, loadPassageById } from '@/content/contentLoader';
import { getReadingProgress } from '@/storage/db';
import { completePracticeSession } from '@/storage/sessionService';
import { playFeedbackSound } from '@/utils/sound';
import {
  buildMatchConfig,
  buildPracticeSessionRecord,
  markReadingSegmentCompleted,
  parsePracticeRoute,
  type PracticeRouteConfig,
} from '@/features/practice/practiceController';
import { createSessionState, reduceTypingSession, type TypingSessionState } from '@/engine/typing/typingStateMachine';
import { calculateMetricsSnapshot } from '@/engine/scoring/scoringEngine';
import { getActiveElapsedMs } from '@/engine/timing/monotonicTimer';
import type { Passage, SpeedSample } from '@/types/schema';

function PauseOverlay(props: { readonly onResume: () => void }): React.JSX.Element {
  return (
    <div data-testid="pause-overlay" className="absolute inset-0 z-20 flex flex-col items-center justify-center rounded-2xl bg-[var(--bg-app)]/85 backdrop-blur-sm">
      <div className="text-xl font-bold">Session Paused</div>
      <p className="mt-1 text-xs text-[var(--text-secondary)]">Timer is paused. Press Esc or click Resume to continue.</p>
      <button type="button" onClick={props.onResume} className="mt-4 rounded-xl bg-[var(--accent-primary)] px-5 py-2 text-sm font-bold text-slate-950">
        Resume Typing
      </button>
    </div>
  );
}

async function fetchInitialPassage(route: PracticeRouteConfig): Promise<{ passage: Passage; content: string }> {
  const loaded = route.requestedPassageId
    ? (await loadPassageById(route.requestedPassageId)) ?? (await getRandomPassageForLanguage(route.language))
    : await getRandomPassageForLanguage(route.language);
  if (route.segmentIndexParam === null) return { passage: loaded, content: loaded.content };
  const rp = await getReadingProgress(loaded.id);
  const seg = rp?.segments[Number(route.segmentIndexParam)];
  return { passage: loaded, content: seg?.content ?? loaded.content };
}

function getTimerDisplay(route: PracticeRouteConfig, activeElapsedMs: number): { display: string; label: string } {
  if (route.practiceType === 'time') {
    return { display: `${Math.max(0, Math.ceil(route.targetDurationSec - activeElapsedMs / 1000))}s`, label: 'Remaining' };
  }
  return { display: `${Math.floor(activeElapsedMs / 1000)}s`, label: 'Elapsed' };
}

function formatPracticeModeBadge(route: PracticeRouteConfig): string {
  if (route.practiceType === 'time') return `Classic • Time (${route.targetDurationSec}s)`;
  return `Classic • ${route.practiceType}`;
}

export function PracticePage(): React.JSX.Element {
  const navigate = useNavigate();
  const { mode: rawMode } = useParams();
  const [searchParams] = useSearchParams();
  const { settings, setTypingActive } = useAppStore();
  const route = useMemo(() => parsePracticeRoute(rawMode, searchParams), [rawMode, searchParams]);
  const matchConfig = useMemo(
    () => buildMatchConfig(route.language, settings.errorPolicy, settings.punctuationSettings),
    [route.language, settings.errorPolicy, settings.punctuationSettings],
  );

  const [passage, setPassage] = useState<Passage | null>(null);
  const [sessionState, setSessionState] = useState<TypingSessionState | null>(null);
  const [completedPassageIds, setCompletedPassageIds] = useState<string[]>([]);
  const [nowMs, setNowMs] = useState<number>(() => performance.now());

  const speedTimelineRef = useRef<SpeedSample[]>([]);
  const lastSampleSecRef = useRef<number>(0);
  const startedIsoRef = useRef<string>(new Date().toISOString());
  const finalizedRef = useRef<boolean>(false);

  const loadTarget = useCallback(async (): Promise<void> => {
    finalizedRef.current = false;
    speedTimelineRef.current = [];
    lastSampleSecRef.current = 0;
    startedIsoRef.current = new Date().toISOString();

    const { passage: loaded, content } = await fetchInitialPassage(route);
    setPassage(loaded);
    setCompletedPassageIds([loaded.id]);
    setSessionState(createSessionState(content, matchConfig));
  }, [matchConfig, route]);

  useEffect(() => {
    void loadTarget();
    return () => setTypingActive(false);
  }, [loadTarget, setTypingActive]);

  const activeElapsedMs = sessionState ? getActiveElapsedMs(sessionState.timer, nowMs) : 0;
  const metrics = useMemo(() => {
    if (!sessionState) return { wpm: 0, cpm: 0, netSpeed: 0, rawSpeed: 0, accuracy: 100, consistency: 100, standardUnits: 0 };
    return calculateMetricsSnapshot({
      language: route.language,
      correctChars: sessionState.correctChars,
      correctCjk: sessionState.correctCjk,
      correctAlnum: sessionState.correctAlnum,
      firstAttemptCorrect: sessionState.firstAttemptCorrect,
      evaluatedAttempts: sessionState.evaluatedAttempts,
      activeDurationMs: activeElapsedMs,
      speedSamples: speedTimelineRef.current.map((s) => s.netSpeed),
    });
  }, [activeElapsedMs, route.language, sessionState]);

  const finalizeSession = useCallback(
    async (finalState: TypingSessionState, finalElapsedMs: number): Promise<void> => {
      if (finalizedRef.current || !passage) return;
      finalizedRef.current = true;
      setTypingActive(false);
      playFeedbackSound('achievement', settings);
      const durationSec = Math.max(0.5, Math.round((finalElapsedMs / 1000) * 10) / 10);
      const snap = calculateMetricsSnapshot({
        language: route.language,
        correctChars: finalState.correctChars,
        correctCjk: finalState.correctCjk,
        correctAlnum: finalState.correctAlnum,
        firstAttemptCorrect: finalState.firstAttemptCorrect,
        evaluatedAttempts: finalState.evaluatedAttempts,
        activeDurationMs: Math.max(500, finalElapsedMs),
        speedSamples: speedTimelineRef.current.map((s) => s.netSpeed),
      });
      const sessionId = `sess-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      const session = buildPracticeSessionRecord({
        sessionId, passage, completedPassageIds, route, settings, finalState, snap, durationSec,
        speedTimeline: speedTimelineRef.current, startedAtIso: startedIsoRef.current,
      });
      await completePracticeSession({ session, dailyGoalSeconds: settings.dailyGoalSeconds });
      if (route.segmentIndexParam !== null) await markReadingSegmentCompleted(passage.id, Number(route.segmentIndexParam));
      navigate(`/results/${sessionId}`, { replace: true });
    },
    [completedPassageIds, navigate, passage, route, setTypingActive, settings],
  );

  useEffect(() => {
    if (!sessionState || (sessionState.status !== 'typing' && sessionState.status !== 'composing')) return;
    setTypingActive(true);
    const id = window.setInterval(() => {
      const curr = performance.now();
      setNowMs(curr);
      const activeMs = getActiveElapsedMs(sessionState.timer, curr);
      const sec = Math.floor(activeMs / 1000);
      if (sec > lastSampleSecRef.current && sec >= 1) {
        lastSampleSecRef.current = sec;
        const snap = calculateMetricsSnapshot({
          language: route.language, correctChars: sessionState.correctChars, correctCjk: sessionState.correctCjk,
          correctAlnum: sessionState.correctAlnum, firstAttemptCorrect: sessionState.firstAttemptCorrect,
          evaluatedAttempts: sessionState.evaluatedAttempts, activeDurationMs: activeMs, speedSamples: [],
        });
        speedTimelineRef.current.push({ elapsedSeconds: sec, netSpeed: snap.netSpeed, rawSpeed: snap.rawSpeed, accuracy: snap.accuracy });
      }
      if (route.practiceType === 'time' && activeMs >= route.targetDurationSec * 1000) {
        void finalizeSession(sessionState, route.targetDurationSec * 1000);
      }
    }, 100);
    return () => window.clearInterval(id);
  }, [finalizeSession, route, sessionState, setTypingActive]);

  useEffect(() => {
    const onBlur = (): void => {
      setSessionState((prev) =>
        prev && (prev.status === 'typing' || prev.status === 'composing')
          ? reduceTypingSession(prev, { type: 'PAUSE', nowMs: performance.now() }, matchConfig)
          : prev,
      );
    };
    window.addEventListener('blur', onBlur);
    return () => window.removeEventListener('blur', onBlur);
  }, [matchConfig]);

  const handlePassageCompleted = (next: TypingSessionState, activeMs: number): void => {
    if (route.practiceType === 'time') {
      void getRandomPassageForLanguage(route.language, completedPassageIds).then((np) => {
        setCompletedPassageIds((ids) => [...ids, np.id]);
        setSessionState({ ...next, status: 'typing', match: createSessionState(np.content, matchConfig).match });
      });
      return;
    }
    void finalizeSession(next, activeMs);
  };

  const handleCommit = (text: string, isImeEnd: boolean): void => {
    if (!sessionState || !passage) return;
    const now = performance.now();
    const next = reduceTypingSession(sessionState, isImeEnd ? { type: 'COMPOSITION_END', text, nowMs: now } : { type: 'COMMIT', text, nowMs: now }, matchConfig);
    playFeedbackSound(next.errorCount > sessionState.errorCount ? 'error' : 'key', settings);
    const activeMs = getActiveElapsedMs(next.timer, now);
    setSessionState(next);
    setNowMs(now);
    if (next.status === 'completed') handlePassageCompleted(next, activeMs);
  };

  if (!passage || !sessionState) return <div className="p-12 text-center text-sm text-[var(--text-secondary)]">Loading passage...</div>;
  const isFocus = route.practiceType === 'focus';
  const progressPct = Math.round((sessionState.match.cursorIndex / Math.max(1, sessionState.match.tokens.length)) * 100);
  const timerView = getTimerDisplay(route, activeElapsedMs);
  const togglePause = (): void => setSessionState((p) => (p ? reduceTypingSession(p, { type: p.status === 'paused' ? 'RESUME' : 'PAUSE', nowMs: performance.now() }, matchConfig) : p));

  return (
    <div className="mx-auto max-w-5xl px-4 py-6">
      <PracticeHeaderBar mode={formatPracticeModeBadge(route)} passageTitle={passage.title} language={route.language} errorPolicy={settings.errorPolicy} status={sessionState.status} onTogglePause={togglePause} onRestart={() => void loadTarget()} />
      {!isFocus && (
        <LiveMetricsBar
          language={route.language}
          netSpeed={metrics.netSpeed}
          accuracy={metrics.accuracy}
          timeDisplay={timerView.display}
          timeLabel={timerView.label}
          currentCombo={sessionState.currentCombo}
        />
      )}
      <div className="relative">
        <InPlaceTypingViewport
          tokens={sessionState.match.tokens} cursorIndex={sessionState.match.cursorIndex} errorBuffer={sessionState.match.errorBuffer}
          status={sessionState.status} language={route.language} textSize={settings.textSize} lineHeight={settings.lineHeight}
          textWidth={settings.textWidth} caretStyle={settings.caretStyle} restartShortcut={settings.restartShortcut} autoFocus={settings.autoFocus}
          onCompositionStart={() => setSessionState((p) => (p ? reduceTypingSession(p, { type: 'COMPOSITION_START', nowMs: performance.now() }, matchConfig) : p))}
          onCompositionEnd={(t) => handleCommit(t, true)}
          onCommitText={(t) => handleCommit(t, false)}
          onBackspace={() => setSessionState((p) => (p ? reduceTypingSession(p, { type: 'BACKSPACE', nowMs: performance.now() }, matchConfig) : p))}
          onTogglePause={togglePause}
          onRestart={() => void loadTarget()}
        />
        {sessionState.status === 'paused' && <PauseOverlay onResume={togglePause} />}
      </div>
      {!isFocus && (
        <div className="mx-auto mt-4 max-w-[820px]">
          <div className="h-1.5 overflow-hidden rounded-full bg-[var(--bg-surface-muted)]">
            <div className="h-full bg-[var(--accent-primary)] transition-all duration-100" style={{ width: `${progressPct}%` }} />
          </div>
          <div className="mt-2 flex items-center justify-between text-xs text-[var(--text-secondary)]">
            <span>Progress: {progressPct}%</span>
            <span>Shortcuts: [Tab] Restart • [Esc] Pause / Resume</span>
          </div>
        </div>
      )}
    </div>
  );
}
