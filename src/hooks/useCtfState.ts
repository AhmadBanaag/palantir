import { useCallback, useEffect, useMemo, useState } from 'react';
import { CHALLENGES } from '../data/problems';
import { SEEDED_BEACONS } from '../data/announcements';
import { SEEDED_FELLOWSHIPS } from '../data/leaderboards';
import type {
  BeaconEvent,
  Challenge,
  EventSettings,
  Fellowship,
  OfficialAnnouncement,
  PersistedState,
  ProblemStatus,
  SubmissionRecord,
  SubmissionStatus,
  TeamStatus,
} from '../types/ctf';
import { formatClockNow, isSecretFriendCommand } from '../utils/ctfUtils';

const STORAGE_KEY = 'rivendell_ctf_state_v2';

export const DEFAULT_SETTINGS: EventSettings = {
  siteUnavailable: true,
  offlineHeadline: 'Rivendell is currently offline.',
  offlineSubtext:
    'Return from time to time, traveler, for the portal may reveal itself at any moment.',
  leaderboardFrozen: false,
  showSolveFeed: true,
  flagPrefix: 'RIVENDELL',
  minPointsAfterHints: 25,
  firstBloodBonus: 0,
  startTime: '',
  endTime: '',
  freezeTime: '',
};

const DEFAULT_STATE: PersistedState = {
  solvedIds: [],
  unlockedHintIds: [],
  secretWestGateUnlocked: false,
  customBeacons: [],
  playerLastSolve: null,
  playerFirstLights: 0,
  earnedByChallenge: {},
  challenges: CHALLENGES,
  teams: SEEDED_FELLOWSHIPS,
  submissions: [],
  announcements: [],
  settings: DEFAULT_SETTINGS,
};

function loadState(): PersistedState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    return {
      solvedIds: Array.isArray(parsed.solvedIds) ? parsed.solvedIds : [],
      unlockedHintIds: Array.isArray(parsed.unlockedHintIds) ? parsed.unlockedHintIds : [],
      secretWestGateUnlocked: Boolean(parsed.secretWestGateUnlocked),
      customBeacons: Array.isArray(parsed.customBeacons) ? parsed.customBeacons : [],
      playerLastSolve: typeof parsed.playerLastSolve === 'string' ? parsed.playerLastSolve : null,
      playerFirstLights:
        typeof parsed.playerFirstLights === 'number' ? parsed.playerFirstLights : 0,
      earnedByChallenge:
        parsed.earnedByChallenge && typeof parsed.earnedByChallenge === 'object'
          ? parsed.earnedByChallenge
          : {},
      challenges: Array.isArray(parsed.challenges) ? parsed.challenges : CHALLENGES,
      teams: Array.isArray(parsed.teams) ? parsed.teams : SEEDED_FELLOWSHIPS,
      submissions: Array.isArray(parsed.submissions) ? parsed.submissions : [],
      announcements: Array.isArray(parsed.announcements) ? parsed.announcements : [],
      settings: {
        ...DEFAULT_SETTINGS,
        ...(parsed.settings && typeof parsed.settings === 'object' ? parsed.settings : {}),
      },
    };
  } catch {
    return DEFAULT_STATE;
  }
}

export interface SubmitSealResult {
  status: 'correct' | 'wrong' | 'already_solved' | 'secret_unlocked' | 'secret_already_unlocked';
  pointsAwarded?: number;
  isFirstLight?: boolean;
  message: string;
}

export function useCtfState() {
  const [state, setState] = useState<PersistedState>(() => loadState());

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors gracefully
    }
  }, [state]);

  const visibleChallenges = useMemo<Challenge[]>(
    () =>
      state.challenges.filter((c) => {
        const status = c.status ?? 'published';
        if (status !== 'published') return false;
        return !c.hidden || state.secretWestGateUnlocked;
      }),
    [state.challenges, state.secretWestGateUnlocked]
  );

  const totalScore = useMemo(() => {
    return Object.values(state.earnedByChallenge).reduce((acc, pts) => acc + pts, 0);
  }, [state.earnedByChallenge]);

  const isChallengeLocked = useCallback(
    (challenge: Challenge): boolean => {
      if (!challenge.prerequisiteId) return false;
      return !state.solvedIds.includes(challenge.prerequisiteId);
    },
    [state.solvedIds]
  );

  const getPrerequisiteTitle = useCallback(
    (challenge: Challenge): string | null => {
      if (!challenge.prerequisiteId) return null;
      const prereq = state.challenges.find((c) => c.id === challenge.prerequisiteId);
      return prereq ? prereq.title : null;
    },
    [state.challenges]
  );

  const unlockHint = useCallback((hintId: string) => {
    setState((prev) => {
      if (prev.unlockedHintIds.includes(hintId)) return prev;
      const owner = prev.challenges.find((c) => c.hints.some((h) => h.id === hintId));
      const hint = owner?.hints.find((h) => h.id === hintId);
      const record: SubmissionRecord = {
        id: `hint-${hintId}-${Date.now()}`,
        timestamp: formatClockNow(),
        teamId: 'your-team',
        teamName: 'Your Team',
        challengeId: owner?.id ?? 'unknown',
        challengeTitle: owner?.title ?? 'Unknown',
        input: `Unlocked hint (${hint ? `-${hint.cost} pts` : ''})`,
        status: 'hint',
        pointsDelta: hint ? -hint.cost : 0,
      };
      return {
        ...prev,
        unlockedHintIds: [...prev.unlockedHintIds, hintId],
        submissions: [record, ...prev.submissions],
      };
    });
  }, []);

  const unlockSecretWestGate = useCallback((): boolean => {
    let newlyUnlocked = false;
    setState((prev) => {
      if (prev.secretWestGateUnlocked) return prev;
      newlyUnlocked = true;
      const now = formatClockNow();
      const event: BeaconEvent = {
        id: `secret-${Date.now()}`,
        timestamp: now,
        fellowship: 'Your Team',
        challengeTitle: 'Bonus Challenge',
        region: 'Hidden',
        points: 0,
        isFirstLight: true,
        isPlayer: true,
        kind: 'secret',
        message: 'unlocked a hidden bonus challenge',
      };
      const bonusRecord: SubmissionRecord = {
        id: `bonus-${Date.now()}`,
        timestamp: now,
        teamId: 'your-team',
        teamName: 'Your Team',
        challengeId: 'bonus',
        challengeTitle: 'Bonus Challenge',
        input: 'Secret phrase',
        status: 'bonus',
        pointsDelta: 0,
      };
      return {
        ...prev,
        secretWestGateUnlocked: true,
        customBeacons: [event, ...prev.customBeacons],
        submissions: [bonusRecord, ...prev.submissions],
      };
    });
    return newlyUnlocked;
  }, []);

  const submitSeal = useCallback(
    (challenge: Challenge, rawInput: string): SubmitSealResult => {
      const cleaned = rawInput.trim();
      const timestamp = formatClockNow();

      if (isSecretFriendCommand(cleaned)) {
        if (state.secretWestGateUnlocked) {
          return {
            status: 'secret_already_unlocked',
            message: 'The bonus challenge is already unlocked.',
          };
        }
        unlockSecretWestGate();
        return {
          status: 'secret_unlocked',
          message: 'Hidden bonus challenge unlocked in Problems.',
        };
      }

      if (state.solvedIds.includes(challenge.id)) {
        return {
          status: 'already_solved',
          message: 'This challenge is already solved.',
        };
      }

      if (cleaned.toLowerCase() !== challenge.flag.toLowerCase()) {
        const wrongRecord: SubmissionRecord = {
          id: `sub-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          timestamp,
          teamId: 'your-team',
          teamName: 'Your Team',
          challengeId: challenge.id,
          challengeTitle: challenge.title,
          input: cleaned,
          status: 'incorrect',
          pointsDelta: 0,
        };
        setState((prev) => ({
          ...prev,
          submissions: [wrongRecord, ...prev.submissions],
        }));
        return {
          status: 'wrong',
          message: 'Incorrect flag. Try again.',
        };
      }

      const hintPenalty = challenge.hints.reduce((sum, hint) => {
        return state.unlockedHintIds.includes(hint.id) ? sum + hint.cost : sum;
      }, 0);
      const isFirstLight = Boolean(challenge.firstLightAvailable);
      const bonus = isFirstLight ? state.settings.firstBloodBonus : 0;
      const awarded =
        Math.max(state.settings.minPointsAfterHints, challenge.points - hintPenalty) + bonus;

      const newBeacon: BeaconEvent = {
        id: `solve-${challenge.id}-${Date.now()}`,
        timestamp,
        fellowship: 'Your Team',
        challengeTitle: challenge.title,
        region: challenge.region,
        points: awarded,
        isFirstLight,
        isPlayer: true,
        kind: 'solve',
      };

      const correctRecord: SubmissionRecord = {
        id: `sub-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        timestamp,
        teamId: 'your-team',
        teamName: 'Your Team',
        challengeId: challenge.id,
        challengeTitle: challenge.title,
        input: cleaned,
        status: 'correct',
        pointsDelta: awarded,
        isFirstSeeker: isFirstLight,
      };

      setState((prev) => ({
        ...prev,
        solvedIds: [...prev.solvedIds, challenge.id],
        playerLastSolve: timestamp,
        playerFirstLights: prev.playerFirstLights + (isFirstLight ? 1 : 0),
        earnedByChallenge: {
          ...prev.earnedByChallenge,
          [challenge.id]: awarded,
        },
        customBeacons: [newBeacon, ...prev.customBeacons],
        submissions: [correctRecord, ...prev.submissions],
      }));

      return {
        status: 'correct',
        pointsAwarded: awarded,
        isFirstLight,
        message: isFirstLight
          ? `First Seeker! +${awarded} points awarded.`
          : `Correct flag! +${awarded} points awarded.`,
      };
    },
    [
      state.secretWestGateUnlocked,
      state.solvedIds,
      state.unlockedHintIds,
      state.settings.firstBloodBonus,
      state.settings.minPointsAfterHints,
      unlockSecretWestGate,
    ]
  );

  const allTeams = useMemo<Fellowship[]>(() => {
    const step = Math.round(totalScore / 6);
    const playerHistory =
      totalScore === 0
        ? [0, 0, 0, 0, 0, 0, 0]
        : [
            0,
            Math.round(step * 1.1),
            Math.round(step * 2.2),
            Math.round(step * 3.1),
            Math.round(step * 4.4),
            Math.round(step * 5.3),
            totalScore,
          ];

    const playerRow: Fellowship = {
      id: 'your-team',
      name: 'Your Team',
      solved: state.solvedIds.length,
      firstLights: state.playerFirstLights,
      lastSolve: state.playerLastSolve ?? '—',
      points: totalScore,
      isCurrentPlayer: true,
      status: 'active',
      history: playerHistory,
    };

    return [...state.teams, playerRow].sort((a, b) => {
      if (b.points !== a.points) return b.points - a.points;
      if (b.solved !== a.solved) return b.solved - a.solved;
      return a.name.localeCompare(b.name);
    });
  }, [state.teams, state.solvedIds.length, state.playerFirstLights, state.playerLastSolve, totalScore]);

  const fellowships = useMemo<Fellowship[]>(
    () => allTeams.filter((t) => (t.status ?? 'active') === 'active'),
    [allTeams]
  );

  const playerRank = useMemo(() => {
    const idx = fellowships.findIndex((f) => f.isCurrentPlayer);
    return idx === -1 ? fellowships.length : idx + 1;
  }, [fellowships]);

  const beacons = useMemo<BeaconEvent[]>(
    () => [...state.customBeacons, ...SEEDED_BEACONS],
    [state.customBeacons]
  );

  const resetProgress = useCallback(() => {
    setState((prev) => ({
      ...prev,
      solvedIds: [],
      unlockedHintIds: [],
      secretWestGateUnlocked: false,
      customBeacons: [],
      playerLastSolve: null,
      playerFirstLights: 0,
      earnedByChallenge: {},
    }));
  }, []);

  // ── Admin CRUD Actions ──────────────────────────────────────────────

  const saveChallenge = useCallback((challenge: Challenge) => {
    setState((prev) => {
      const exists = prev.challenges.some((c) => c.id === challenge.id);
      return {
        ...prev,
        challenges: exists
          ? prev.challenges.map((c) => (c.id === challenge.id ? challenge : c))
          : [challenge, ...prev.challenges],
      };
    });
  }, []);

  const deleteChallenge = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      challenges: prev.challenges.filter((c) => c.id !== id),
    }));
  }, []);

  const setChallengeStatus = useCallback((id: string, status: ProblemStatus) => {
    setState((prev) => ({
      ...prev,
      challenges: prev.challenges.map((c) => (c.id === id ? { ...c, status } : c)),
    }));
  }, []);

  const saveTeam = useCallback((team: Fellowship) => {
    setState((prev) => {
      const exists = prev.teams.some((t) => t.id === team.id);
      return {
        ...prev,
        teams: exists
          ? prev.teams.map((t) => (t.id === team.id ? team : t))
          : [...prev.teams, team],
      };
    });
  }, []);

  const deleteTeam = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      teams: prev.teams.filter((t) => t.id !== id),
    }));
  }, []);

  const adjustTeamScore = useCallback((id: string, delta: number, note: string) => {
    setState((prev) => {
      const targetTeam = prev.teams.find((t) => t.id === id);
      const teamName = id === 'your-team' ? 'Your Team' : targetTeam?.name ?? id;
      const adjRecord: SubmissionRecord = {
        id: `adj-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        timestamp: formatClockNow(),
        teamId: id,
        teamName,
        challengeId: 'adjustment',
        challengeTitle: 'Score Adjustment',
        input: note || 'Manual adjustment',
        status: 'adjustment',
        pointsDelta: delta,
      };

      if (id === 'your-team') {
        const key = `admin-adj-${Date.now()}`;
        return {
          ...prev,
          earnedByChallenge: { ...prev.earnedByChallenge, [key]: delta },
          submissions: [adjRecord, ...prev.submissions],
        };
      }
      return {
        ...prev,
        teams: prev.teams.map((t) =>
          t.id === id
            ? {
                ...t,
                points: Math.max(0, t.points + delta),
                adjustment: (t.adjustment ?? 0) + delta,
                adjustmentNote: note || t.adjustmentNote,
              }
            : t
        ),
        submissions: [adjRecord, ...prev.submissions],
      };
    });
  }, []);

  const setTeamStatus = useCallback((id: string, status: TeamStatus) => {
    setState((prev) => ({
      ...prev,
      teams: prev.teams.map((t) => (t.id === id ? { ...t, status } : t)),
    }));
  }, []);

  const overrideSubmission = useCallback((id: string, nextStatus: SubmissionStatus) => {
    setState((prev) => ({
      ...prev,
      submissions: prev.submissions.map((s) =>
        s.id === id ? { ...s, status: nextStatus } : s
      ),
    }));
  }, []);

  const saveAnnouncement = useCallback((item: OfficialAnnouncement) => {
    setState((prev) => {
      const exists = prev.announcements.some((a) => a.id === item.id);
      return {
        ...prev,
        announcements: exists
          ? prev.announcements.map((a) => (a.id === item.id ? item : a))
          : [item, ...prev.announcements],
      };
    });
  }, []);

  const togglePinAnnouncement = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      announcements: prev.announcements.map((a) =>
        a.id === id ? { ...a, pinned: !a.pinned } : a
      ),
    }));
  }, []);

  const deleteAnnouncement = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      announcements: prev.announcements.filter((a) => a.id !== id),
    }));
  }, []);

  const deleteBeaconEvent = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      customBeacons: prev.customBeacons.filter((b) => b.id !== id),
    }));
  }, []);

  const updateSettings = useCallback((patch: Partial<EventSettings>) => {
    setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...patch },
    }));
  }, []);

  const importEventData = useCallback((rawJson: string): { ok: boolean; error?: string } => {
    try {
      const parsed = JSON.parse(rawJson) as Partial<PersistedState>;
      setState((prev) => ({
        ...prev,
        challenges: Array.isArray(parsed.challenges) ? parsed.challenges : prev.challenges,
        teams: Array.isArray(parsed.teams) ? parsed.teams : prev.teams,
        announcements: Array.isArray(parsed.announcements)
          ? parsed.announcements
          : prev.announcements,
        settings:
          parsed.settings && typeof parsed.settings === 'object'
            ? { ...prev.settings, ...parsed.settings }
            : prev.settings,
      }));
      return { ok: true };
    } catch {
      return { ok: false, error: 'Invalid JSON file.' };
    }
  }, []);

  const exportEventData = useCallback((): string => {
    return JSON.stringify(
      {
        challenges: state.challenges,
        teams: state.teams,
        announcements: state.announcements,
        settings: state.settings,
      },
      null,
      2
    );
  }, [state.announcements, state.challenges, state.settings, state.teams]);

  return {
    state,
    visibleChallenges,
    totalScore,
    playerRank,
    fellowships,
    allTeams,
    beacons,
    isChallengeLocked,
    getPrerequisiteTitle,
    unlockHint,
    unlockSecretWestGate,
    submitSeal,
    resetProgress,
    // Admin actions
    saveChallenge,
    deleteChallenge,
    setChallengeStatus,
    saveTeam,
    deleteTeam,
    adjustTeamScore,
    setTeamStatus,
    overrideSubmission,
    saveAnnouncement,
    togglePinAnnouncement,
    deleteAnnouncement,
    deleteBeaconEvent,
    updateSettings,
    importEventData,
    exportEventData,
  };
}
