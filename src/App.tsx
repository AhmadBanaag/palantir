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
import { AdminLoginModal } from './components/AdminLoginModal';
import { AdminLayout } from './components/admin/AdminLayout';
import { AdminOverviewPage } from './components/admin/AdminOverviewPage';
import { AdminProblemsPage } from './components/admin/AdminProblemsPage';
import { AdminTeamsPage } from './components/admin/AdminTeamsPage';
import { AdminSubmissionsPage } from './components/admin/AdminSubmissionsPage';
import { AdminAnnouncementsPage } from './components/admin/AdminAnnouncementsPage';
import { AdminSettingsPage } from './components/admin/AdminSettingsPage';
import { useCtfState } from './hooks/useCtfState';
import type { AdminTab, Challenge, ToastMessage, ViewTab } from './types/ctf';
import { checkAdminSession, logoutAdmin } from './utils/adminAuth';
import { printConsoleArgClue } from './utils/ctfUtils';

type AppRoute =
  | { mode: 'player'; tab: ViewTab }
  | { mode: 'admin'; tab: AdminTab };

const ADMIN_TABS: AdminTab[] = [
  'overview',
  'problems',
  'teams',
  'submissions',
  'announcements',
  'settings',
];

function parseHashToRoute(hash: string): AppRoute {
  const cleaned = hash.replace(/^#\/?/, '').trim().toLowerCase();
  if (cleaned === 'admin' || cleaned.startsWith('admin/')) {
    const sub = cleaned.split('/')[1] as AdminTab | undefined;
    if (sub && ADMIN_TABS.includes(sub)) {
      return { mode: 'admin', tab: sub };
    }
    return { mode: 'admin', tab: 'overview' };
  }
  if (!cleaned || cleaned === 'problems') return { mode: 'player', tab: 'problems' };
  if (cleaned === 'leaderboards') return { mode: 'player', tab: 'leaderboards' };
  if (cleaned === 'announcements') return { mode: 'player', tab: 'announcements' };
  if (cleaned === 'profile') return { mode: 'player', tab: 'profile' };
  return { mode: 'player', tab: 'not-found' };
}

const PLAYER_TAB_TO_HASH: Record<ViewTab, string> = {
  problems: '#/problems',
  leaderboards: '#/leaderboards',
  announcements: '#/announcements',
  profile: '#/profile',
  'not-found': '#/404',
};

export function App() {
  const [route, setRoute] = useState<AppRoute>(() =>
    parseHashToRoute(window.location.hash)
  );
  const [activeChallengeId, setActiveChallengeId] = useState<string | null>(null);
  const [previewChallenge, setPreviewChallenge] = useState<Challenge | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [isAdminAuthed, setIsAdminAuthed] = useState(false);
  const [authChecked, setAuthChecked] = useState(false);
  const [loginModalOpen, setLoginModalOpen] = useState(false);

  const {
    state,
    visibleChallenges,
    totalScore,
    fellowships,
    allTeams,
    beacons,
    isChallengeLocked,
    getPrerequisiteTitle,
    unlockHint,
    unlockSecretWestGate,
    submitSeal,
    resetProgress,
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
  } = useCtfState();

  useEffect(() => {
    printConsoleArgClue();
    void checkAdminSession().then((authed) => {
      setIsAdminAuthed(authed);
      setAuthChecked(true);
    });
  }, []);

  useEffect(() => {
    const onHashChange = () => {
      setRoute(parseHashToRoute(window.location.hash));
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigateToPlayer = useCallback((tab: ViewTab) => {
    setRoute({ mode: 'player', tab });
    const targetHash = PLAYER_TAB_TO_HASH[tab];
    if (window.location.hash !== targetHash) {
      window.history.pushState(null, '', targetHash);
    }
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, []);

  const navigateToAdmin = useCallback((tab: AdminTab) => {
    setRoute({ mode: 'admin', tab });
    const targetHash = tab === 'overview' ? '#/admin' : `#/admin/${tab}`;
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

  const activeChallenge: Challenge | null =
    previewChallenge ??
    (activeChallengeId
      ? visibleChallenges.find((c) => c.id === activeChallengeId) ?? null
      : null);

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

  const handleAdminLoginSuccess = useCallback(() => {
    setIsAdminAuthed(true);
    setAuthChecked(true);
    setLoginModalOpen(false);
    navigateToAdmin('overview');
  }, [navigateToAdmin]);

  const handleAdminSignOut = useCallback(() => {
    void logoutAdmin().then(() => {
      setIsAdminAuthed(false);
      navigateToPlayer('problems');
    });
  }, [navigateToPlayer]);

  // Admin routes stay accessible even when the public portal is offline (gated by server cookie)
  if (route.mode === 'admin') {
    if (!authChecked) {
      return <div className="min-h-screen bg-[#0B0C0E]" />;
    }

    if (!isAdminAuthed) {
      return (
        <AdminLoginModal
          standalone
          onSuccess={handleAdminLoginSuccess}
          onClose={() => navigateToPlayer('problems')}
        />
      );
    }

    return (
      <>
        <AdminLayout
          activeTab={route.tab}
          onSelectTab={navigateToAdmin}
          onExitAdmin={() => navigateToPlayer('problems')}
          onSignOut={handleAdminSignOut}
          siteUnavailable={state.settings.siteUnavailable}
          leaderboardFrozen={state.settings.leaderboardFrozen}
        >
          {route.tab === 'overview' && (
            <AdminOverviewPage
              challenges={state.challenges}
              teams={allTeams}
              submissions={state.submissions}
              settings={state.settings}
              onUpdateSettings={updateSettings}
              onNavigate={navigateToAdmin}
            />
          )}

          {route.tab === 'problems' && (
            <AdminProblemsPage
              challenges={state.challenges}
              flagPrefix={state.settings.flagPrefix}
              onSaveChallenge={(c) => {
                saveChallenge(c);
                notify('Problem Saved', c.title, 'gold');
              }}
              onDeleteChallenge={(id) => {
                deleteChallenge(id);
                notify('Problem Deleted', undefined, 'neutral');
              }}
              onSetStatus={setChallengeStatus}
              onPreviewChallenge={(c) => setPreviewChallenge(c)}
            />
          )}

          {route.tab === 'teams' && (
            <AdminTeamsPage
              teams={allTeams}
              submissions={state.submissions}
              onSaveTeam={(t) => {
                saveTeam(t);
                notify('Team Added', t.name, 'gold');
              }}
              onDeleteTeam={(id) => {
                deleteTeam(id);
                notify('Team Removed', undefined, 'neutral');
              }}
              onAdjustScore={(id, delta, note) => {
                adjustTeamScore(id, delta, note);
                notify('Score Updated', `${delta > 0 ? '+' : ''}${delta} pts`, 'gold');
              }}
              onSetStatus={setTeamStatus}
            />
          )}

          {route.tab === 'submissions' && (
            <AdminSubmissionsPage
              submissions={state.submissions}
              onOverrideSubmission={overrideSubmission}
            />
          )}

          {route.tab === 'announcements' && (
            <AdminAnnouncementsPage
              announcements={state.announcements}
              beacons={beacons}
              showSolveFeed={state.settings.showSolveFeed}
              onSaveAnnouncement={(item) => {
                saveAnnouncement(item);
                notify('Announcement Posted', item.title, 'gold');
              }}
              onTogglePin={togglePinAnnouncement}
              onDeleteAnnouncement={deleteAnnouncement}
              onDeleteBeacon={deleteBeaconEvent}
              onToggleSolveFeed={(show) => updateSettings({ showSolveFeed: show })}
            />
          )}

          {route.tab === 'settings' && (
            <AdminSettingsPage
              settings={state.settings}
              teams={allTeams}
              onUpdateSettings={updateSettings}
              onExportJson={exportEventData}
              onImportJson={importEventData}
              onNotify={notify}
            />
          )}
        </AdminLayout>

        {activeChallenge && (
          <ChallengeModal
            challenge={activeChallenge}
            isSolved={state.solvedIds.includes(activeChallenge.id)}
            unlockedHintIds={state.unlockedHintIds}
            onUnlockHint={unlockHint}
            onSubmitSeal={submitSeal}
            onClose={() => {
              setPreviewChallenge(null);
              setActiveChallengeId(null);
            }}
            onNotify={notify}
          />
        )}

        <ToastStack toasts={toasts} onDismiss={dismissToast} />
      </>
    );
  }

  const isSiteUnavailable =
    state.settings.siteUnavailable || import.meta.env.VITE_SITE_UNAVAILABLE === 'true';

  if (isSiteUnavailable) {
    return (
      <>
        <UnavailableView
          headline={state.settings.offlineHeadline}
          subtext={state.settings.offlineSubtext}
          onOpenLogin={() => {
            if (isAdminAuthed) {
              navigateToAdmin('overview');
            } else {
              setLoginModalOpen(true);
            }
          }}
        />
        {loginModalOpen && (
          <AdminLoginModal
            onSuccess={handleAdminLoginSuccess}
            onClose={() => setLoginModalOpen(false)}
          />
        )}
      </>
    );
  }

  const activeTab = route.tab;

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
        <Navbar activeTab={activeTab} onSelectTab={navigateToPlayer} />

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

          {activeTab === 'announcements' && (
            <AnnouncementsView
              beacons={beacons}
              announcements={state.announcements}
              showSolveFeed={state.settings.showSolveFeed}
            />
          )}

          {activeTab === 'profile' && (
            <ProfileView
              onResetProgress={handleReset}
              onWanderToLost={() => navigateToPlayer('not-found')}
            />
          )}

          {activeTab === 'not-found' && (
            <NotFoundView
              onReturnProblems={() => navigateToPlayer('problems')}
              onUnlockSecret={handleWanderSecret}
              secretUnlocked={state.secretWestGateUnlocked}
            />
          )}
        </main>

        <footer className="border-t border-[#242830]/70 bg-[#0B0C0E]/90">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-4 font-[family-name:var(--font-mono)] text-[11px] text-[#85837B] sm:px-6">
            <span>RIVENDELL</span>
            <span>@ 2026 Baden - Powell Society</span>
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
          onClose={() => {
            setPreviewChallenge(null);
            setActiveChallengeId(null);
          }}
          onNotify={notify}
        />
      )}

      <ToastStack toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}

export default App;
