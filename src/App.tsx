import { useCallback, useEffect, useState } from 'react';
import { Navbar } from './components/Navbar';
import { ProblemsView } from './components/ProblemsView';
import { LeaderboardsView } from './components/LeaderboardsView';
import { AnnouncementsView } from './components/AnnouncementsView';
import { ProfileView } from './components/ProfileView';
import { NotFoundView } from './components/NotFoundView';
import { ChallengeModal } from './components/ChallengeModal';
import { ToastStack } from './components/ToastStack';
import { UnavailableView } from './components/UnavailableView';
import { useCtfState } from './hooks/useCtfState';
import type { Challenge, ToastMessage, ViewTab } from './types/ctf';
import { printConsoleArgClue } from './utils/ctfUtils';

// Set to true to show the custom "Website Unavailable" page (or set VITE_SITE_UNAVAILABLE=true in Vercel)
const FORCE_UNAVAILABLE = true;
const isSiteUnavailable = FORCE_UNAVAILABLE || import.meta.env.VITE_SITE_UNAVAILABLE === 'true';

function parseHashToTab(hash: string): ViewTab {
  const cleaned = hash.replace(/^#\/?/, '').trim().toLowerCase();
  if (!cleaned || cleaned === 'problems') return 'problems';
  if (cleaned === 'leaderboards') return 'leaderboards';
  if (cleaned === 'announcements') return 'announcements';
  if (cleaned === 'profile') return 'profile';
  return 'not-found';
}

const TAB_TO_HASH: Record<ViewTab, string> = {
  problems: '#/problems',
  leaderboards: '#/leaderboards',
  announcements: '#/announcements',
  profile: '#/profile',
  'not-found': '#/404',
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
    notify('Progress Cleared', 'All local progress and hints have been reset.', 'neutral');
  }, [notify, resetProgress]);

  const handleWanderSecret = useCallback(() => {
    const newlyUnlocked = unlockSecretWestGate();
    if (newlyUnlocked) {
      notify('Bonus Challenge Unlocked', 'A hidden challenge is now available in Problems.', 'gold');
    }
  }, [notify, unlockSecretWestGate]);

  if (isSiteUnavailable) {
    return <UnavailableView />;
  }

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
        />

        <main className="flex-1">
          {activeTab === 'problems' && (
            <ProblemsView
              challenges={visibleChallenges}
              solvedIds={state.solvedIds}
              totalScore={totalScore}
              isChallengeLocked={isChallengeLocked}
              getPrerequisiteTitle={getPrerequisiteTitle}
              onSelectChallenge={(challenge) => setActiveChallengeId(challenge.id)}
            />
          )}

          {activeTab === 'leaderboards' && (
            <LeaderboardsView fellowships={fellowships} />
          )}

          {activeTab === 'announcements' && <AnnouncementsView beacons={beacons} />}

          {activeTab === 'profile' && (
            <ProfileView
              onResetProgress={handleReset}
              onWanderToLost={() => navigateTo('not-found')}
            />
          )}

          {activeTab === 'not-found' && (
            <NotFoundView
              onReturnProblems={() => navigateTo('problems')}
              onUnlockSecret={handleWanderSecret}
              secretUnlocked={state.secretWestGateUnlocked}
            />
          )}
        </main>

        <footer className="border-t border-[#242830]/70 bg-[#0B0C0E]/90">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-4 font-[family-name:var(--font-mono)] text-[11px] text-[#85837B] sm:px-6">
            <span>RIVENDELL</span>
            <span>
              @ 2026 Baden - Powell Society
            </span>
          </div>
        </footer>
      </div>

      {activeChallenge && (
        <ChallengeModal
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
