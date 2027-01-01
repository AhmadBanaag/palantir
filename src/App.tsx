import { useCallback, useEffect, useState } from 'react';
import { Navbar } from './components/Navbar';
import { RealmsView } from './components/RealmsView';
import { FellowshipsView } from './components/FellowshipsView';
import { BeaconsView } from './components/BeaconsView';
import { ChronicleView } from './components/ChronicleView';
import { LostView } from './components/LostView';
import { InterceptModal } from './components/InterceptModal';
import { ToastStack } from './components/Toast';
import { useCtfState } from './hooks/useCtfState';
import type { Challenge, ToastMessage, ViewTab } from './types/ctf';
import { printConsoleArgClue } from './utils/arg';

function parseHashToTab(hash: string): ViewTab {
  const cleaned = hash.replace(/^#\/?/, '').trim().toLowerCase();
  if (!cleaned || cleaned === 'problems' || cleaned === 'realms') return 'realms';
  if (cleaned === 'leaderboards' || cleaned === 'fellowships') return 'fellowships';
  if (cleaned === 'announcements' || cleaned === 'beacons') return 'beacons';
  if (cleaned === 'profile' || cleaned === 'chronicle') return 'chronicle';
  return 'lost';
}

const TAB_TO_HASH: Record<ViewTab, string> = {
  realms: '#/problems',
  fellowships: '#/leaderboards',
  beacons: '#/announcements',
  chronicle: '#/profile',
  lost: '#/null-stone',
};

export function App() {
  const [activeTab, setActiveTab] = useState<ViewTab>(() =>
    parseHashToTab(window.location.hash)
  );
  const [activeChallengeId, setActiveChallengeId] = useState<string | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const {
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
  } = useCtfState();

  // Easter Egg #1: DevTools Console Clue on mount
  useEffect(() => {
    printConsoleArgClue();
  }, []);

  // Sync with browser hash navigation (enables custom 404 for unknown routes)
  useEffect(() => {
    const onHashChange = () => {
      setActiveTab(parseHashToTab(window.location.hash));
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigateTo = useCallback((tab: ViewTab) => {
    setActiveTab(tab);
    const targetHash = TAB_TO_HASH[tab];
    if (window.location.hash !== targetHash) {
      window.history.pushState(null, '', targetHash);
    }
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, []);

  const notify = useCallback(
    (title: string, detail?: string, tone: 'gold' | 'ember' | 'neutral' = 'neutral') => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev, { id, title, detail, tone }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 4200);
    },
    []
  );

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const activeChallenge: Challenge | null = activeChallengeId
    ? visibleChallenges.find((c) => c.id === activeChallengeId) ?? null
    : null;

  const handleReset = useCallback(() => {
    resetProgress();
    setActiveChallengeId(null);
    notify('Progress Cleared', 'All local seals and hints have been reset.', 'neutral');
  }, [notify, resetProgress]);

  const handleWanderSecret = useCallback(() => {
    const newlyUnlocked = unlockSecretWestGate();
    if (newlyUnlocked) {
      notify('The West Gate Awakens', 'A hidden intercept appeared under Moria.', 'gold');
    }
  }, [notify, unlockSecretWestGate]);

  return (
    <div className="relative flex min-h-screen flex-col bg-[#0B0C0E] text-[#EAE6DC]">
      {/* Subtle radial vignette & faint film-grain texture overlays */}
      <div
        aria-hidden="true"
        className="obsidian-vignette pointer-events-none fixed inset-0 z-0"
      />
      <div
        aria-hidden="true"
        className="film-grain pointer-events-none fixed inset-0 z-0"
      />

      <div className="relative z-10 flex min-h-screen flex-col">
        <Navbar
          activeTab={activeTab}
          onSelectTab={navigateTo}
          totalScore={totalScore}
          playerRank={playerRank}
        />

        <main className="flex-1">
          {activeTab === 'realms' && (
            <RealmsView
              challenges={visibleChallenges}
              solvedIds={state.solvedIds}
              totalScore={totalScore}
              isChallengeLocked={isChallengeLocked}
              getPrerequisiteTitle={getPrerequisiteTitle}
              onSelectChallenge={(challenge) => setActiveChallengeId(challenge.id)}
            />
          )}

          {activeTab === 'fellowships' && (
            <FellowshipsView fellowships={fellowships} />
          )}

          {activeTab === 'beacons' && <BeaconsView beacons={beacons} />}

          {activeTab === 'chronicle' && (
            <ChronicleView
              onResetProgress={handleReset}
              onWanderToLost={() => navigateTo('lost')}
            />
          )}

          {activeTab === 'lost' && (
            <LostView
              onReturnRealms={() => navigateTo('realms')}
              onUnlockSecret={handleWanderSecret}
              secretUnlocked={state.secretWestGateUnlocked}
            />
          )}
        </main>

        <footer className="border-t border-[#242830]/70 bg-[#0B0C0E]/90">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-4 font-[family-name:var(--font-mono)] text-[11px] text-[#85837B] sm:px-6">
            <span>RIVENDELL // THIRD AGE INTERCEPT PORTAL</span>
            <span data-sigil="TUVMTE9Oe2ZyaWVuZH0=">
              PALANTÍR-07 · WATCHING THE WEST
            </span>
          </div>
        </footer>
      </div>

      {activeChallenge && (
        <InterceptModal
          challenge={activeChallenge}
          isSolved={state.solvedIds.includes(activeChallenge.id)}
          unlockedHintIds={state.unlockedHintIds}
          onUnlockHint={unlockHint}
          onSubmitSeal={submitSeal}
          onClose={() => setActiveChallengeId(null)}
          onNotify={notify}
        />
      )}

      <ToastStack toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}

export default App;
