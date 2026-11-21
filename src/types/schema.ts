export type LanguageCode = 'en' | 'zh';
export type GameMode = 'classic' | 'race' | 'challenge' | 'chase';
export type ClassicPracticeType = 'time' | 'passage' | 'custom' | 'focus';
export type RaceOpponentType = 'best' | 'last' | 'target';
export type ChallengeSubMode = 'perfect-run' | 'survival' | 'combo-rush' | 'daily-quest';
export type DifficultyLevel = 'easy' | 'normal' | 'hard' | 'expert';
export type ErrorPolicy = 'correct-before-continue' | 'allow-mistakes';
export type TokenState = 'untyped' | 'current' | 'correct' | 'incorrect' | 'corrected';
export type ThemeMode = 'dark' | 'light' | 'system';
export type TextSizeOption = 'small' | 'medium' | 'large' | 'xlarge';
export type LineHeightOption = 'compact' | 'relaxed' | 'spacious';
export type TextWidthOption = 'narrow' | 'medium' | 'wide';
export type CaretStyleOption = 'line' | 'block' | 'underline';
export type RestartShortcutOption = 'tab' | 'tab-enter';
export type RankingCategory = 'best-speed' | 'highest-accuracy' | 'best-game-score' | 'personal-records';

export type PassageCategory =
  | 'Everyday Life'
  | 'Technology'
  | 'Business'
  | 'Science'
  | 'Literature'
  | 'Quotes & Wisdom'
  | 'Language Learning'
  | 'Typing Skills';

export type PassageLengthBucket = 'quick' | 'short' | 'medium' | 'long';

export interface PassageMetadata {
  readonly id: string;
  readonly title: string;
  readonly language: LanguageCode;
  readonly category: PassageCategory;
  readonly sourceType: 'built-in' | 'custom';
  readonly source: string;
  readonly author: string;
  readonly difficulty: DifficultyLevel;
  readonly tags: readonly string[];
  readonly characterCount: number;
  readonly estimatedDurationSeconds: number;
  readonly lengthBucket: PassageLengthBucket;
  readonly contentVersion: number;
  readonly contentHash: string;
  readonly previewSnippet: string;
  readonly createdAt: string;
  readonly updatedAt: string;
}

export interface Passage extends PassageMetadata {
  readonly content: string;
}

export interface PassageUserState {
  readonly passageId: string;
  readonly isFavourite: boolean;
  readonly lastPractisedAt?: string;
  readonly practisedCount: number;
  readonly updatedAt: string;
}

export interface ReadingSegment {
  readonly index: number;
  readonly title: string;
  readonly content: string;
  readonly characterCount: number;
}

export interface ReadingProgress {
  readonly id: string;
  readonly passageId: string;
  readonly passageHash: string;
  readonly totalSegments: number;
  readonly completedSegmentIndices: readonly number[];
  readonly currentSegmentIndex: number;
  readonly segments: readonly ReadingSegment[];
  readonly lastPractisedAt: string;
  readonly updatedAt: string;
}

export interface SpeedSample {
  readonly elapsedSeconds: number;
  readonly netSpeed: number;
  readonly rawSpeed: number;
  readonly accuracy: number;
}

export interface ErrorEventRecord {
  readonly elapsedMs: number;
  readonly tokenIndex: number;
  readonly expectedChar: string;
  readonly actualChar: string;
}

export interface PracticeSession {
  readonly id: string;
  readonly playerName: string;
  readonly passageId: string;
  readonly passageTitle: string;
  readonly completedPassageIds: readonly string[];
  readonly passageVersion: number;
  readonly language: LanguageCode;
  readonly gameMode: GameMode;
  readonly practiceType: string;
  readonly difficulty: DifficultyLevel;
  readonly errorPolicy: ErrorPolicy;
  readonly duration: number;
  readonly targetDurationSeconds?: number;
  readonly correctCharacters: number;
  readonly evaluatedAttempts: number;
  readonly errorCount: number;
  readonly correctionCount: number;
  readonly accuracy: number;
  readonly rawSpeed: number;
  readonly wpm: number;
  readonly cpm: number;
  readonly bestSpeed: number;
  readonly consistency: number;
  readonly speedTimeline: readonly SpeedSample[];
  readonly errorTimeline: readonly ErrorEventRecord[];
  readonly completed: boolean;
  readonly startedAt: string;
  readonly finishedAt: string;
  readonly scoringVersion: number;
}

export interface GameResult {
  readonly id: string;
  readonly sessionId: string;
  readonly gameMode: GameMode;
  readonly difficulty: DifficultyLevel;
  readonly outcome: 'win' | 'lose' | 'perfect' | 'excellent' | 'completed';
  readonly gameScore: number;
  readonly bestCombo: number;
  readonly gameDuration: number;
  readonly gameMetadata: Readonly<Record<string, string | number | boolean>>;
}

export interface LeaderboardEntry {
  readonly id: string;
  readonly sessionId: string;
  readonly playerName: string;
  readonly language: LanguageCode;
  readonly gameMode: GameMode;
  readonly practiceType: string;
  readonly duration: number;
  readonly targetDurationSeconds?: number;
  readonly difficulty: DifficultyLevel;
  readonly errorPolicy: ErrorPolicy;
  readonly passageId: string;
  readonly passageTitle: string;
  readonly rankingCategory: RankingCategory;
  readonly score: number;
  readonly speed: number;
  readonly accuracy: number;
  readonly consistency: number;
  readonly savedAt: string;
}

export interface AchievementRecord {
  readonly id: string;
  readonly achievementId: string;
  readonly unlockedAt?: string;
  readonly progress: number;
  readonly target: number;
}

export interface DailyQuestItem {
  readonly id: string;
  readonly title: string;
  readonly type: 'duration' | 'accuracy' | 'perfect' | 'game';
  readonly language: LanguageCode | 'any';
  readonly targetValue: number;
  readonly currentValue: number;
  readonly completed: boolean;
  readonly completedAt?: string;
}

export interface DailyProgress {
  readonly date: string;
  readonly practiceSeconds: number;
  readonly completedSessions: number;
  readonly goalSeconds: number;
  readonly goalCompleted: boolean;
  readonly streakCount: number;
  readonly quests: readonly DailyQuestItem[];
}

export interface GhostProgressSample {
  readonly elapsedMs: number;
  readonly progressRatio: number;
  readonly correctUnits: number;
}

export interface GhostReplay {
  readonly id: string;
  readonly sessionId: string;
  readonly passageId: string;
  readonly passageHash: string;
  readonly language: LanguageCode;
  readonly errorPolicy: ErrorPolicy;
  readonly duration: number;
  readonly progressSamples: readonly GhostProgressSample[];
  readonly createdAt: string;
}

export interface PunctuationSettings {
  readonly caseSensitive: boolean;
  readonly includePunctuation: boolean;
  readonly normaliseSpaces: boolean;
  readonly chinesePunctuationCompatible: boolean;
}

export interface UserSettings {
  readonly activePlayerName: string;
  readonly knownPlayerNames: readonly string[];
  readonly theme: ThemeMode;
  readonly defaultLanguage: LanguageCode;
  readonly defaultMode: GameMode;
  readonly rememberLastSettings: boolean;
  readonly showTips: boolean;
  readonly textSize: TextSizeOption;
  readonly lineHeight: LineHeightOption;
  readonly textWidth: TextWidthOption;
  readonly caretStyle: CaretStyleOption;
  readonly errorPolicy: ErrorPolicy;
  readonly punctuationSettings: PunctuationSettings;
  readonly autoFocus: boolean;
  readonly restartShortcut: RestartShortcutOption;
  readonly soundEnabled: boolean;
  readonly soundVolume: number;
  readonly keySoundEnabled: boolean;
  readonly errorSoundEnabled: boolean;
  readonly achievementSoundEnabled: boolean;
  readonly reducedMotion: boolean;
  readonly dailyGoalSeconds: number;
}

export const SCORING_VERSION = 1;

export const DEFAULT_USER_SETTINGS: UserSettings = {
  activePlayerName: 'Player 1',
  knownPlayerNames: ['Player 1'],
  theme: 'dark',
  defaultLanguage: 'en',
  defaultMode: 'classic',
  rememberLastSettings: true,
  showTips: true,
  textSize: 'large',
  lineHeight: 'relaxed',
  textWidth: 'medium',
  caretStyle: 'line',
  errorPolicy: 'correct-before-continue',
  punctuationSettings: {
    caseSensitive: true,
    includePunctuation: true,
    normaliseSpaces: true,
    chinesePunctuationCompatible: true,
  },
  autoFocus: true,
  restartShortcut: 'tab',
  soundEnabled: true,
  soundVolume: 0.4,
  keySoundEnabled: false,
  errorSoundEnabled: true,
  achievementSoundEnabled: true,
  reducedMotion: false,
  dailyGoalSeconds: 300,
};
