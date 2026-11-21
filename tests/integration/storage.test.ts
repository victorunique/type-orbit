import { beforeEach, describe, expect, it } from 'vitest';
import {
  clearAllDatabaseStores,
  clearCustomLibrary,
  clearLeaderboard,
  clearPracticeHistory,
  deleteCustomPassage,
  deleteLeaderboardEntry,
  getAllAchievements,
  getAllDailyProgress,
  getAllGameResults,
  getAllLeaderboardEntries,
  getAllPassageUserStates,
  getAllReadingProgress,
  getAllSessions,
  getCustomPassages,
  getDailyProgress,
  getGameResultBySessionId,
  getGhostReplaysByPassage,
  getPassageUserState,
  getReadingProgress,
  getSessionById,
  saveCustomPassage,
  saveReadingProgress,
  togglePassageFavourite,
} from '@/storage/db';
import { loadUserSettings, resetUserSettings, saveUserSettings } from '@/storage/settingsStorage';
import {
  completePracticeSession,
  updateSessionPlayerName,
} from '@/storage/sessionService';
import { exportAllData, importAllData } from '@/storage/backupService';
import { DEFAULT_USER_SETTINGS, SCORING_VERSION, type PracticeSession } from '@/types/schema';

function makeSession(overrides: Partial<PracticeSession> = {}): PracticeSession {
  return {
    id: `sess-${Math.random().toString(36).slice(2, 10)}`,
    playerName: 'Player 1',
    passageId: 'builtin-en-001',
    passageTitle: 'The Rhythm of Morning Routines',
    completedPassageIds: ['builtin-en-001'],
    passageVersion: 1,
    language: 'en',
    gameMode: 'classic',
    practiceType: 'passage',
    difficulty: 'normal',
    errorPolicy: 'correct-before-continue',
    duration: 45,
    correctCharacters: 300,
    evaluatedAttempts: 305,
    errorCount: 2,
    correctionCount: 2,
    accuracy: 98.7,
    rawSpeed: 82,
    wpm: 80,
    cpm: 0,
    bestSpeed: 88,
    consistency: 92,
    speedTimeline: [{ elapsedSeconds: 10, netSpeed: 80, rawSpeed: 82, accuracy: 98.7 }],
    errorTimeline: [],
    completed: true,
    startedAt: '2026-11-21T10:00:00.000Z',
    finishedAt: '2026-11-21T10:00:45.000Z',
    scoringVersion: SCORING_VERSION,
    ...overrides,
  };
}

describe('Storage & SessionCompletionService Integration', () => {
  beforeEach(async () => {
    await clearAllDatabaseStores();
  });

  it('atomically saves session, auto-creates leaderboard entry, updates daily progress, and supports renaming player', async () => {
    const session = makeSession({ id: 'sess-1', wpm: 82 });
    await completePracticeSession({
      session,
      passageHash: 'abc123',
      ghostSamples: [
        { elapsedMs: 0, progressRatio: 0, correctUnits: 0 },
        { elapsedMs: 45_000, progressRatio: 1, correctUnits: 60 },
      ],
      dailyGoalSeconds: 300,
      localDate: '2026-11-21',
    });

    // Idempotent duplicate call must not create duplicate leaderboard rows
    await completePracticeSession({
      session,
      passageHash: 'abc123',
      dailyGoalSeconds: 300,
      localDate: '2026-11-21',
    });

    const sessions = await getAllSessions();
    const entries = await getAllLeaderboardEntries();
    expect(sessions).toHaveLength(1);
    expect(entries).toHaveLength(1);
    expect(entries[0]?.playerName).toBe('Player 1');

    const daily = await getDailyProgress('2026-11-21');
    expect(daily?.practiceSeconds).toBe(45);
    expect(daily?.quests).toHaveLength(3);

    const ghosts = await getGhostReplaysByPassage('builtin-en-001', 'abc123', 'correct-before-continue');
    expect(ghosts).toHaveLength(1);

    // Switch Player / Edit Name updates both session and leaderboard atomically
    await updateSessionPlayerName('sess-1', 'Alice');
    const updatedSessions = await getAllSessions();
    const updatedEntries = await getAllLeaderboardEntries();
    expect(updatedSessions[0]?.playerName).toBe('Alice');
    expect(updatedEntries[0]?.playerName).toBe('Alice');
  });

  it('persists custom passages, favourites, reading progress, and JSON export/import round-trip', async () => {
    await saveCustomPassage({
      id: 'custom-1',
      title: 'My Notes',
      language: 'en',
      category: 'Technology',
      sourceType: 'custom',
      source: 'User Import',
      author: 'Player 1',
      difficulty: 'normal',
      tags: ['custom'],
      characterCount: 20,
      estimatedDurationSeconds: 15,
      lengthBucket: 'quick',
      contentVersion: 1,
      contentHash: 'hash1',
      previewSnippet: 'Custom practice text',
      content: 'Custom practice text',
      createdAt: '2026-11-21T10:00:00.000Z',
      updatedAt: '2026-11-21T10:00:00.000Z',
    });
    await togglePassageFavourite('builtin-en-001');
    const favState = await getPassageUserState('builtin-en-001');
    expect(favState?.isFavourite).toBe(true);

    await saveReadingProgress({
      id: 'rp-1',
      passageId: 'custom-1',
      passageHash: 'hash1',
      totalSegments: 2,
      completedSegmentIndices: [0],
      currentSegmentIndex: 1,
      segments: [
        { index: 0, title: 'Part 1', content: 'Part one.', characterCount: 9 },
        { index: 1, title: 'Part 2', content: 'Part two.', characterCount: 9 },
      ],
      lastPractisedAt: '2026-11-21T10:05:00.000Z',
      updatedAt: '2026-11-21T10:05:00.000Z',
    });

    const exportedJson = await exportAllData(DEFAULT_USER_SETTINGS);
    await clearAllDatabaseStores();
    expect(await getCustomPassages()).toHaveLength(0);

    const imported = await importAllData(exportedJson, 'replace');
    expect(imported.ok).toBe(true);
    expect(await getCustomPassages()).toHaveLength(1);
    expect((await getReadingProgress('custom-1'))?.completedSegmentIndices).toEqual([0]);

    // Invalid backup JSON & schema guards
    expect((await importAllData('not-json', 'merge')).ok).toBe(false);
    expect((await importAllData(JSON.stringify({ schemaVersion: 99 }), 'merge')).ok).toBe(false);

    // Additional DB getters and clear/delete helpers
    expect(await getAllPassageUserStates()).toHaveLength(1);
    expect(await getAllReadingProgress()).toHaveLength(1);
    await deleteCustomPassage('custom-1');
    expect(await getCustomPassages()).toHaveLength(0);
    await clearCustomLibrary();
  });

  it('persists settings in localStorage and supports game results, deletes, and clears', async () => {
    resetUserSettings();
    expect(loadUserSettings().activePlayerName).toBe('Player 1');
    saveUserSettings({ ...DEFAULT_USER_SETTINGS, activePlayerName: 'Bob', theme: 'light' });
    expect(loadUserSettings().activePlayerName).toBe('Bob');

    const session = makeSession({ id: 'sess-game', language: 'zh', wpm: 0, cpm: 120, accuracy: 100 });
    await completePracticeSession({
      session,
      gameResult: {
        id: 'gr-1',
        sessionId: 'sess-game',
        gameMode: 'chase',
        difficulty: 'normal',
        outcome: 'win',
        gameScore: 2500,
        bestCombo: 55,
        gameDuration: 45,
        gameMetadata: { caught: true },
      },
      passageHash: 'h2',
      dailyGoalSeconds: 30,
      localDate: '2026-11-21',
    });

    expect((await getSessionById('sess-game'))?.cpm).toBe(120);
    expect((await getGameResultBySessionId('sess-game'))?.gameScore).toBe(2500);
    expect(await getAllGameResults()).toHaveLength(1);
    expect(await getAllDailyProgress()).toHaveLength(1);
    expect((await getAllAchievements()).some((a) => a.achievementId === 'chase-champion' && a.unlockedAt)).toBe(true);

    const lbs = await getAllLeaderboardEntries();
    if (lbs[0]) await deleteLeaderboardEntry(lbs[0].id);
    expect(await getAllLeaderboardEntries()).toHaveLength(0);
    await clearLeaderboard();
    await clearPracticeHistory();
    expect(await getAllSessions()).toHaveLength(0);
  });
});
