export type Region =
  | 'The Shire'
  | 'Rivendell'
  | 'Moria'
  | 'Isengard'
  | 'Fangorn'
  | 'Mordor';

export type Difficulty = 'Hobbit' | 'Ranger' | 'Wizard' | 'Maia';

export type ViewTab = 'problems' | 'leaderboards' | 'announcements' | 'profile' | 'not-found';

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

export interface PersistedState {
  solvedIds: string[];
  unlockedHintIds: string[];
  secretWestGateUnlocked: boolean;
  customBeacons: BeaconEvent[];
  playerLastSolve: string | null;
  playerFirstLights: number;
  /** Points earned per challenge id (after hint deductions at solve time) */
  earnedByChallenge: Record<string, number>;
}

export interface ToastMessage {
  id: string;
  title: string;
  detail?: string;
  tone: 'gold' | 'ember' | 'neutral';
}
