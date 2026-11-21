import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useAppStore } from '@/app/useAppStore';
import { InPlaceTypingViewport } from '@/components/typing/InPlaceTypingViewport';
import { LiveMetricsBar, PracticeHeaderBar } from '@/components/typing/PracticeBars';
import { ChallengeHud, ChasePursuitHud, RaceTrackHud } from '@/components/game/GameHuds';
import { getRandomPassageForLanguage, loadPassageById } from '@/content/contentLoader';
import { getGhostReplaysByPassage, getReadingProgress } from '@/storage/db';
import { completePracticeSession } from '@/storage/sessionService';
import { playFeedbackSound } from '@/utils/sound';
import {
  buildFinalGameResult,
  buildMatchConfig,
  buildPracticeSessionRecord,
  markReadingSegmentCompleted,
  parsePracticeRoute,
  type PracticeRouteConfig,
} from '@/features/practice/practiceController';
import { createSessionState, reduceTypingSession, type TypingSessionState } from '@/engine/typing/typingStateMachine';
import { calculateMetricsSnapshot, calculateStandardUnits, type MetricsSnapshot } from '@/engine/scoring/scoringEngine';
import { getActiveElapsedMs } from '@/engine/timing/monotonicTimer';
import { computeTargetSpeedProgress, interpolateGhostProgress } from '@/engine/games/raceRules';
import {
  calculateChallengeScore,
  calculateSurvivalTimeBonusMs,
  getComboMultiplier,
  SURVIVAL_INITIAL_MS,
  SURVIVAL_MAX_MS,
} from '@/engine/games/challengeRules';
import { CHASE_DIFFICULTY_CONFIG, createInitialChaseState, stepChaseState, type ChaseState } from '@/engine/games/chaseRules';
import type { GhostProgressSample, GhostReplay, Passage, SpeedSample } from '@/types/schema';

function ActiveGameHud(props: {
  readonly route: PracticeRouteConfig;
  readonly sessionState: TypingSessionState;
  readonly metrics: MetricsSnapshot;
  readonly ghost: GhostReplay | null;
  readonly activeElapsedMs: number;
  readonly survivalRemainingMs: number;
  readonly comboBonusPoints: number;
  readonly chaseState: ChaseState;
}): React.JSX.Element {
  const { route, sessionState, metrics, ghost, activeElapsedMs, survivalRemainingMs, comboBonusPoints, chaseState } = props;
  const totalTokens = Math.max(1, sessionState.match.tokens.length);
  const unit = route.language === 'en' ? 'WPM' : 'CPM';

  if (route.mode === 'race') {
    const oppProgress = ghost
      ? interpolateGhostProgress(ghost.progressSamples, activeElapsedMs)
      : computeTargetSpeedProgress(route.language, route.language === 'en' ? 50 : 125, activeElapsedMs, totalTokens);
    return (
      <RaceTrackHud
        playerProgress={sessionState.match.cursorIndex / totalTokens}
        opponentProgress={oppProgress}
        opponentLabel={ghost ? 'GHOST (Personal Best)' : `TARGET (${route.language === 'en' ? '50 WPM' : '125 CPM'})`}
        playerSpeedLabel={`${metrics.netSpeed} ${unit}`}
      />
    );
  }
  if (route.mode === 'challenge') {
    const score = calculateChallengeScore({
      standardUnits: metrics.standardUnits,
      comboBonusPoints,
      accuracy: metrics.accuracy,
      completionBonus: 0,
      remainingSeconds: route.challengeSub === 'survival' ? survivalRemainingMs / 1000 : 0,
    });
    return (
      <ChallengeHud
        subMode={route.challengeSub}
        errorCount={sessionState.errorCount}
        survivalRemainingSec={survivalRemainingMs / 1000}
        currentCombo={sessionState.currentCombo}
        comboMultiplier={getComboMultiplier(sessionState.currentCombo)}
        challengeScore={score}
      />
    );
  }
  if (route.mode === 'chase') {
    return (
      <ChasePursuitHud
        chase={chaseState}
        remainingTimeSec={CHASE_DIFFICULTY_CONFIG[route.difficulty].maxDurationSeconds - activeElapsedMs / 1000}
      />
    );
  }
  return <></>;
}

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

function computeNextChase(
  route: PracticeRouteConfig,
  chase: ChaseState,
  deltaU: number,
  elapsedSec: number,
  combo: number,
): ChaseState {
  if (route.mode !== 'chase' || deltaU <= 0) return chase;
  return stepChaseState(chase, { deltaStandardUnits: deltaU, elapsedSeconds: elapsedSec, currentCombo: combo });
}

function getTimerDisplay(route: PracticeRouteConfig, activeElapsedMs: number): { display: string; label: string } {
  const isTimed = route.mode === 'classic' && route.practiceType === 'time';
  if (isTimed) {
    return { display: `${Math.max(0, Math.ceil(route.targetDurationSec - activeElapsedMs / 1000))}s`, label: 'Remaining' };
  }
  return { display: `${Math.floor(activeElapsedMs / 1000)}s`, label: 'Elapsed' };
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
  const [ghost, setGhost] = useState<GhostReplay | null>(null);
  const [chaseState, setChaseState] = useState<ChaseState>(() => createInitialChaseState(route.difficulty));
  const [survivalRemainingMs, setSurvivalRemainingMs] = useState<number>(SURVIVAL_INITIAL_MS);
  const [comboBonusPoints, setComboBonusPoints] = useState<number>(0);

  const speedTimelineRef = useRef<SpeedSample[]>([]);
  const ghostSamplesRef = useRef<GhostProgressSample[]>([]);
  const lastSampleSecRef = useRef<number>(0);
  const lastTickMsRef = useRef<number>(performance.now());
  const startedIsoRef = useRef<string>(new Date().toISOString());
  const finalizedRef = useRef<boolean>(false);

  const loadTarget = useCallback(async (): Promise<void> => {
    finalizedRef.current = false;
    speedTimelineRef.current = [];
    ghostSamplesRef.current = [{ elapsedMs: 0, progressRatio: 0, correctUnits: 0 }];
    lastSampleSecRef.current = 0;
    startedIsoRef.current = new Date().toISOString();
    setComboBonusPoints(0);
    setSurvivalRemainingMs(SURVIVAL_INITIAL_MS);
    setChaseState(createInitialChaseState(route.difficulty));

    const { passage: loaded, content } = await fetchInitialPassage(route);
    setPassage(loaded);
    setCompletedPassageIds([loaded.id]);
    setSessionState(createSessionState(content, matchConfig));
    if (route.mode === 'race') {
      const ghosts = await getGhostReplaysByPassage(loaded.id, loaded.contentHash, settings.errorPolicy);
      setGhost(route.opponentType === 'last' ? (ghosts[ghosts.length - 1] ?? null) : (ghosts[0] ?? null));
    }
  }, [matchConfig, route, settings.errorPolicy]);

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
    async (finalState: TypingSessionState, finalChase: ChaseState, finalElapsedMs: number): Promise<void> => {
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
      const oppProg = ghost
        ? interpolateGhostProgress(ghost.progressSamples, finalElapsedMs)
        : computeTargetSpeedProgress(route.language, route.language === 'en' ? 50 : 125, finalElapsedMs, finalState.match.tokens.length);
      const playerProg = finalState.match.tokens.length > 0 ? finalState.match.cursorIndex / finalState.match.tokens.length : 1;
      const remSec = route.mode === 'chase' ? Math.max(0, CHASE_DIFFICULTY_CONFIG[route.difficulty].maxDurationSeconds - durationSec) : Math.max(0, survivalRemainingMs / 1000);
      const session = buildPracticeSessionRecord({
        sessionId, passage, completedPassageIds, route, settings, finalState, snap, durationSec,
        speedTimeline: speedTimelineRef.current, startedAtIso: startedIsoRef.current,
      });
      const gameResult = buildFinalGameResult({
        sessionId, mode: route.mode, subMode: route.challengeSub, difficulty: route.difficulty,
        accuracy: snap.accuracy, errorCount: finalState.errorCount, bestCombo: finalState.bestCombo,
        durationSec, standardUnits: snap.standardUnits, comboBonusPoints, remainingSec: remSec,
        raceWon: playerProg >= oppProg, chase: finalChase,
      });
      ghostSamplesRef.current.push({ elapsedMs: finalElapsedMs, progressRatio: playerProg, correctUnits: snap.standardUnits });
      await completePracticeSession({ session, gameResult, passageHash: passage.contentHash, ghostSamples: ghostSamplesRef.current, dailyGoalSeconds: settings.dailyGoalSeconds });
      if (route.segmentIndexParam !== null) await markReadingSegmentCompleted(passage.id, Number(route.segmentIndexParam));
      navigate(`/results/${sessionId}`, { replace: true });
    },
    [comboBonusPoints, completedPassageIds, ghost, navigate, passage, route, setTypingActive, settings, survivalRemainingMs],
  );

  useEffect(() => {
    if (!sessionState || (sessionState.status !== 'typing' && sessionState.status !== 'composing')) return;
    setTypingActive(true);
    lastTickMsRef.current = performance.now();
    const id = window.setInterval(() => {
      const curr = performance.now();
      const dt = curr - lastTickMsRef.current;
      lastTickMsRef.current = curr;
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
        const prog = sessionState.match.tokens.length > 0 ? sessionState.match.cursorIndex / sessionState.match.tokens.length : 0;
        ghostSamplesRef.current.push({ elapsedMs: activeMs, progressRatio: prog, correctUnits: snap.standardUnits });
      }
      if (route.mode === 'classic' && route.practiceType === 'time' && activeMs >= route.targetDurationSec * 1000) {
        void finalizeSession(sessionState, chaseState, route.targetDurationSec * 1000);
      }
      if (route.mode === 'challenge' && route.challengeSub === 'survival') {
        setSurvivalRemainingMs((prev) => {
          const next = Math.max(0, prev - dt);
          if (next <= 0) void finalizeSession(sessionState, chaseState, activeMs);
          return next;
        });
      }
      if (route.mode === 'chase') {
        setChaseState((prev) => {
          const next = stepChaseState(prev, { deltaStandardUnits: 0, elapsedSeconds: activeMs / 1000, currentCombo: sessionState.currentCombo });
          if (next.status === 'escaped') void finalizeSession(sessionState, next, activeMs);
          return next;
        });
      }
    }, 100);
    return () => window.clearInterval(id);
  }, [chaseState, finalizeSession, route, sessionState, setTypingActive]);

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

  const handlePassageCompleted = (next: TypingSessionState, updatedChase: ChaseState, activeMs: number): void => {
    if (route.mode === 'classic' && route.practiceType === 'time') {
      void getRandomPassageForLanguage(route.language, completedPassageIds).then((np) => {
        setCompletedPassageIds((ids) => [...ids, np.id]);
        setSessionState({ ...next, status: 'typing', match: createSessionState(np.content, matchConfig).match });
      });
      return;
    }
    void finalizeSession(next, updatedChase, activeMs);
  };

  const applyDeltaRewards = (deltaU: number, combo: number, activeSec: number): void => {
    if (deltaU <= 0) return;
    setComboBonusPoints((pts) => pts + deltaU * (getComboMultiplier(combo) - 1) * 50);
    if (route.mode === 'challenge' && route.challengeSub === 'survival') {
      setSurvivalRemainingMs((prev) => Math.min(SURVIVAL_MAX_MS, prev + calculateSurvivalTimeBonusMs(deltaU, activeSec)));
    }
  };

  const handleCommit = (text: string, isImeEnd: boolean): void => {
    if (!sessionState || !passage) return;
    const now = performance.now();
    const prevU = calculateStandardUnits(route.language, sessionState.correctChars, sessionState.correctCjk, sessionState.correctAlnum);
    const next = reduceTypingSession(sessionState, isImeEnd ? { type: 'COMPOSITION_END', text, nowMs: now } : { type: 'COMMIT', text, nowMs: now }, matchConfig);
    const deltaU = Math.max(0, calculateStandardUnits(route.language, next.correctChars, next.correctCjk, next.correctAlnum) - prevU);
    playFeedbackSound(next.errorCount > sessionState.errorCount ? 'error' : 'key', settings);
    const activeMs = getActiveElapsedMs(next.timer, now);
    applyDeltaRewards(deltaU, next.currentCombo, activeMs / 1000);
    const updatedChase = computeNextChase(route, chaseState, deltaU, activeMs / 1000, next.currentCombo);
    if (updatedChase !== chaseState) setChaseState(updatedChase);
    setSessionState(next);
    setNowMs(now);
    if (updatedChase.status === 'caught') { void finalizeSession(next, updatedChase, activeMs); return; }
    if (next.status === 'completed') handlePassageCompleted(next, updatedChase, activeMs);
  };

  if (!passage || !sessionState) return <div className="p-12 text-center text-sm text-[var(--text-secondary)]">Loading passage...</div>;
  const isFocus = route.mode === 'classic' && route.practiceType === 'focus';
  const progressPct = Math.round((sessionState.match.cursorIndex / Math.max(1, sessionState.match.tokens.length)) * 100);
  const timerView = getTimerDisplay(route, activeElapsedMs);
  const togglePause = (): void => setSessionState((p) => (p ? reduceTypingSession(p, { type: p.status === 'paused' ? 'RESUME' : 'PAUSE', nowMs: performance.now() }, matchConfig) : p));

  return (
    <div className="mx-auto max-w-5xl px-4 py-6">
      <PracticeHeaderBar mode={route.mode} passageTitle={passage.title} language={route.language} errorPolicy={settings.errorPolicy} status={sessionState.status} onTogglePause={togglePause} onRestart={() => void loadTarget()} />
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
      <ActiveGameHud route={route} sessionState={sessionState} metrics={metrics} ghost={ghost} activeElapsedMs={activeElapsedMs} survivalRemainingMs={survivalRemainingMs} comboBonusPoints={comboBonusPoints} chaseState={chaseState} />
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
