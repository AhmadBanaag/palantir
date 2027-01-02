export type Region =
  | 'Warmup'
  | 'Crypto'
  | 'Reverse'
  | 'Web'
  | 'Steganography'
  | 'Forensics';

export type Difficulty = 'Easy' | 'Medium' | 'Hard' | 'Insane';

export type ViewTab = 'problems' | 'leaderboards' | 'announcements' | 'profile' | 'not-found';

export type AdminTab =
  | 'overview'
  | 'problems'
  | 'teams'
  | 'submissions'
  | 'announcements'
  | 'settings';

export type ProblemStatus = 'draft' | 'published' | 'archived';

export type TeamStatus = 'active' | 'hidden' | 'disqualified';

export type SubmissionStatus =
  | 'correct'
  | 'incorrect'
  | 'hint'
  | 'override'
  | 'adjustment'
  | 'bonus';

export type AnnouncementTag = 'Update' | 'Clue' | 'Errata' | 'Schedule';

export interface ChallengeHint {
  id: string;
  cost: number;
  text: string;
}

export interface ChallengeArtifact {
  filename: string;
  label: string;
  content: string;
}

export interface Challenge {
  id: string;
  title: string;
  region: Region;
  category: string;
  difficulty: Difficulty;
  points: number;
  baseSolves: number;
  brief: string;
  artifact: ChallengeArtifact;
  hints: ChallengeHint[];
  flag: string;
  status?: ProblemStatus;
  prerequisiteId?: string;
  hidden?: boolean;
  firstLightAvailable?: boolean;
  sigil?: string;
}

export interface Fellowship {
  id: string;
  name: string;
  solved: number;
  firstLights: number;
  lastSolve: string;
  points: number;
  isCurrentPlayer?: boolean;
  status?: TeamStatus;
  adjustment?: number;
  adjustmentNote?: string;
  history: number[];
}

export interface BeaconEvent {
  id: string;
  timestamp: string;
  fellowship: string;
  challengeTitle: string;
  region: Region | 'Hidden';
  points: number;
  isFirstLight?: boolean;
  isPlayer?: boolean;
  kind?: 'solve' | 'secret' | 'system';
  message?: string;
}

export interface SubmissionRecord {
  id: string;
  timestamp: string;
  teamId: string;
  teamName: string;
  challengeId: string;
  challengeTitle: string;
  input: string;
  status: SubmissionStatus;
  pointsDelta: number;
  isFirstSeeker?: boolean;
}

export interface OfficialAnnouncement {
  id: string;
  title: string;
  body: string;
  tag: AnnouncementTag;
  pinned: boolean;
  timestamp: string;
}

export interface EventSettings {
  siteUnavailable: boolean;
  offlineHeadline: string;
  offlineSubtext: string;
  leaderboardFrozen: boolean;
  showSolveFeed: boolean;
  flagPrefix: string;
  minPointsAfterHints: number;
  firstBloodBonus: number;
  startTime: string;
  endTime: string;
  freezeTime: string;
}

export interface PersistedState {
  solvedIds: string[];
  unlockedHintIds: string[];
  secretWestGateUnlocked: boolean;
  customBeacons: BeaconEvent[];
  playerLastSolve: string | null;
  playerFirstLights: number;
  /** Points earned per challenge id (after hint deductions at solve time) */
  earnedByChallenge: Record<string, number>;
  challenges: Challenge[];
  teams: Fellowship[];
  submissions: SubmissionRecord[];
  announcements: OfficialAnnouncement[];
  settings: EventSettings;
}

export interface ToastMessage {
  id: string;
  title: string;
  detail?: string;
  tone: 'gold' | 'ember' | 'neutral';
}
