import { useCallback, useEffect, useMemo, useState } from 'react';
import { CHALLENGES } from '../data/problems';
import { SEEDED_BEACONS } from '../data/announcements';
import { SEEDED_FELLOWSHIPS } from '../data/leaderboards';
import type { BeaconEvent, Challenge, Fellowship, PersistedState } from '../types/ctf';
import { formatClockNow, isSecretFriendCommand } from '../utils/ctfUtils';

const STORAGE_KEY = 'mellon_ctf_state_v1';

const DEFAULT_STATE: PersistedState = {
  solvedIds: [],
  unlockedHintIds: [],
  secretWestGateUnlocked: false,
  customBeacons: [],
  playerLastSolve: null,
  playerFirstLights: 0,
  earnedByChallenge: {},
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
      playerFirstLights: typeof parsed.playerFirstLights === 'number' ? parsed.playerFirstLights : 0,
      earnedByChallenge:
        parsed.earnedByChallenge && typeof parsed.earnedByChallenge === 'object'
          ? parsed.earnedByChallenge
          : {},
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
    () => CHALLENGES.filter((c) => !c.hidden || state.secretWestGateUnlocked),
    [state.secretWestGateUnlocked]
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

  const getPrerequisiteTitle = useCallback((challenge: Challenge): string | null => {
    if (!challenge.prerequisiteId) return null;
    const prereq = CHALLENGES.find((c) => c.id === challenge.prerequisiteId);
    return prereq ? prereq.title : null;
  }, []);

  const unlockHint = useCallback((hintId: string) => {
    setState((prev) => {
      if (prev.unlockedHintIds.includes(hintId)) return prev;
      return {
        ...prev,
        unlockedHintIds: [...prev.unlockedHintIds, hintId],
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
        fellowship: 'Your Fellowship',
        challengeTitle: 'The West Gate',
        region: 'Moria',
        points: 0,
        isFirstLight: true,
        isPlayer: true,
        kind: 'secret',
        message: 'spoke the Elvish word at the cliffside — "The West Gate" appeared in Moria',
      };
      return {
        ...prev,
        secretWestGateUnlocked: true,
        customBeacons: [event, ...prev.customBeacons],
      };
    });
    return newlyUnlocked;
  }, []);

  const submitSeal = useCallback(
    (challenge: Challenge, rawInput: string): SubmitSealResult => {
      const cleaned = rawInput.trim();

      // Easter Egg #2: Secret command "mellon" or "MELLON{friend}"
      if (isSecretFriendCommand(cleaned)) {
        if (state.secretWestGateUnlocked) {
          return {
            status: 'secret_already_unlocked',
            message: 'The West Gate already stands open in Moria.',
          };
        }
        unlockSecretWestGate();
        return {
          status: 'secret_unlocked',
          message: 'Pale ithildin lines awaken. Hidden realm unlocked: "The West Gate" in Moria.',
        };
      }

      if (state.solvedIds.includes(challenge.id)) {
        return {
          status: 'already_solved',
          message: 'This beacon is already lit.',
        };
      }

      if (cleaned.toLowerCase() !== challenge.flag.toLowerCase()) {
        return {
          status: 'wrong',
          message: 'The seal holds. Try again.',
        };
      }

      // Compute net points after revealed hint penalties for this challenge
      const hintPenalty = challenge.hints.reduce((sum, hint) => {
        return state.unlockedHintIds.includes(hint.id) ? sum + hint.cost : sum;
      }, 0);
      const awarded = Math.max(25, challenge.points - hintPenalty);
      const isFirstLight = Boolean(challenge.firstLightAvailable);
      const timestamp = formatClockNow();

      const newBeacon: BeaconEvent = {
        id: `solve-${challenge.id}-${Date.now()}`,
        timestamp,
        fellowship: 'Your Fellowship',
        challengeTitle: challenge.title,
        region: challenge.region,
        points: awarded,
        isFirstLight,
        isPlayer: true,
        kind: 'solve',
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
      }));

      return {
        status: 'correct',
        pointsAwarded: awarded,
        isFirstLight,
        message: isFirstLight
          ? `First Light claimed! +${awarded} Lore recorded.`
          : `Seal broken. +${awarded} Lore recorded.`,
      };
    },
    [state.secretWestGateUnlocked, state.solvedIds, state.unlockedHintIds, unlockSecretWestGate]
  );

  const fellowships = useMemo<Fellowship[]>(() => {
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
      id: 'your-fellowship',
      name: 'Your Fellowship',
      solved: state.solvedIds.length,
      firstLights: state.playerFirstLights,
      lastSolve: state.playerLastSolve ?? '—',
      points: totalScore,
      isCurrentPlayer: true,
      history: playerHistory,
    };

    return [...SEEDED_FELLOWSHIPS, playerRow].sort((a, b) => {
      if (b.points !== a.points) return b.points - a.points;
      if (b.solved !== a.solved) return b.solved - a.solved;
      return a.name.localeCompare(b.name);
    });
  }, [state.solvedIds.length, state.playerFirstLights, state.playerLastSolve, totalScore]);

  const playerRank = useMemo(() => {
    const idx = fellowships.findIndex((f) => f.isCurrentPlayer);
    return idx === -1 ? fellowships.length : idx + 1;
  }, [fellowships]);

  const beacons = useMemo<BeaconEvent[]>(
    () => [...state.customBeacons, ...SEEDED_BEACONS],
    [state.customBeacons]
  );

  const resetProgress = useCallback(() => {
    setState(DEFAULT_STATE);
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
  }, []);

  return {
    state,
    visibleChallenges,
    totalScore,
    playerRank,
    fellowships,
    beacons,
    isChallengeLocked,
    getPrerequisiteTitle,
    unlockHint,
    unlockSecretWestGate,
    submitSeal,
    resetProgress,
  };
}
