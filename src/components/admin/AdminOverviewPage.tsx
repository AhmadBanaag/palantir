import { Lock, Power, Snowflake } from 'lucide-react';
import { REGIONS } from '../../data/problems';
import type {
  AdminTab,
  Challenge,
  EventSettings,
  Fellowship,
  SubmissionRecord,
} from '../../types/ctf';

interface AdminOverviewPageProps {
  challenges: Challenge[];
  teams: Fellowship[];
  submissions: SubmissionRecord[];
  settings: EventSettings;
  onUpdateSettings: (patch: Partial<EventSettings>) => void;
  onNavigate: (tab: AdminTab) => void;
}

export function AdminOverviewPage({
  challenges,
  teams,
  submissions,
  settings,
  onUpdateSettings,
  onNavigate,
}: AdminOverviewPageProps) {
  const publishedCount = challenges.filter((c) => (c.status ?? 'published') === 'published').length;
  const draftCount = challenges.filter((c) => c.status === 'draft').length;
  const activeTeams = teams.filter((t) => (t.status ?? 'active') === 'active').length;
  const totalSolves = teams.reduce((sum, t) => sum + t.solved, 0);
  const correctSubs = submissions.filter(
    (s) => s.status === 'correct' || s.status === 'override'
  ).length;
  const attemptSubs = submissions.filter((s) => s.status !== 'hint').length;
  const accuracy = attemptSubs > 0 ? Math.round((correctSubs / attemptSubs) * 100) : 0;

  const categoryStats = REGIONS.map((r) => {
    const count = challenges.filter((c) => c.region === r.name).length;
    const solves = challenges
      .filter((c) => c.region === r.name)
      .reduce((sum, c) => sum + c.baseSolves, 0);
    return { name: r.name, count, solves };
  });

  const recent = submissions.slice(0, 8);

  return (
    <div className="space-y-6">
      {/* Header + Quick Controls */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#242830] pb-5">
        <h1 className="font-[family-name:var(--font-display)] text-2xl tracking-[0.05em] text-[#EAE6DC]">
          Overview
        </h1>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onUpdateSettings({ siteUnavailable: !settings.siteUnavailable })}
            className={`inline-flex cursor-pointer items-center gap-2 rounded-md border px-3 py-1.5 font-[family-name:var(--font-mono)] text-xs tracking-wider uppercase transition-colors duration-150 ${
              settings.siteUnavailable
                ? 'border-[#C44536]/50 bg-[#C44536]/15 text-[#E07A6D] hover:bg-[#C44536]/25'
                : 'border-[#242830] bg-[#121418] text-[#EAE6DC] hover:border-[#D4AF37]/40'
            }`}
          >
            <Power className="h-3.5 w-3.5" aria-hidden="true" />
            {settings.siteUnavailable ? 'Portal Offline' : 'Portal Live'}
          </button>

          <button
            type="button"
            onClick={() => onUpdateSettings({ leaderboardFrozen: !settings.leaderboardFrozen })}
            className={`inline-flex cursor-pointer items-center gap-2 rounded-md border px-3 py-1.5 font-[family-name:var(--font-mono)] text-xs tracking-wider uppercase transition-colors duration-150 ${
              settings.leaderboardFrozen
                ? 'border-[#D4AF37]/50 bg-[#D4AF37]/15 text-[#D4AF37]'
                : 'border-[#242830] bg-[#121418] text-[#85837B] hover:border-[#3A404D] hover:text-[#EAE6DC]'
            }`}
          >
            <Snowflake className="h-3.5 w-3.5" aria-hidden="true" />
            {settings.leaderboardFrozen ? 'Board Frozen' : 'Freeze Board'}
          </button>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <button
          type="button"
          onClick={() => onNavigate('problems')}
          className="cursor-pointer rounded-lg border border-[#242830] bg-[#121418] p-4 text-left transition-colors duration-150 hover:border-[#D4AF37]/40"
        >
          <p className="font-[family-name:var(--font-mono)] text-[11px] tracking-wider uppercase text-[#85837B]">
            Problems
          </p>
          <p className="mt-2 font-[family-name:var(--font-mono)] text-2xl font-semibold tabular-nums text-[#EAE6DC]">
            {publishedCount}
          </p>
          <p className="mt-1 font-[family-name:var(--font-mono)] text-[11px] text-[#85837B]">
            {draftCount} draft
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('teams')}
          className="cursor-pointer rounded-lg border border-[#242830] bg-[#121418] p-4 text-left transition-colors duration-150 hover:border-[#D4AF37]/40"
        >
          <p className="font-[family-name:var(--font-mono)] text-[11px] tracking-wider uppercase text-[#85837B]">
            Active Teams
          </p>
          <p className="mt-2 font-[family-name:var(--font-mono)] text-2xl font-semibold tabular-nums text-[#EAE6DC]">
            {activeTeams}
          </p>
          <p className="mt-1 font-[family-name:var(--font-mono)] text-[11px] text-[#85837B]">
            {teams.length} total
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('submissions')}
          className="cursor-pointer rounded-lg border border-[#242830] bg-[#121418] p-4 text-left transition-colors duration-150 hover:border-[#D4AF37]/40"
        >
          <p className="font-[family-name:var(--font-mono)] text-[11px] tracking-wider uppercase text-[#85837B]">
            Total Solves
          </p>
          <p className="mt-2 font-[family-name:var(--font-mono)] text-2xl font-semibold tabular-nums text-[#D4AF37]">
            {totalSolves}
          </p>
          <p className="mt-1 font-[family-name:var(--font-mono)] text-[11px] text-[#85837B]">
            {attemptSubs} attempts
          </p>
        </button>

        <div className="rounded-lg border border-[#242830] bg-[#121418] p-4">
          <p className="font-[family-name:var(--font-mono)] text-[11px] tracking-wider uppercase text-[#85837B]">
            Accuracy
          </p>
          <p className="mt-2 font-[family-name:var(--font-mono)] text-2xl font-semibold tabular-nums text-[#EAE6DC]">
            {accuracy}%
          </p>
          <p className="mt-1 font-[family-name:var(--font-mono)] text-[11px] text-[#85837B]">
            {correctSubs} accepted
          </p>
        </div>
      </div>

      {/* Two-column body: Recent Activity + Category Breakdown */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Recent Submissions */}
        <div className="overflow-hidden rounded-lg border border-[#242830] bg-[#121418] lg:col-span-2">
          <div className="flex items-center justify-between border-b border-[#242830] bg-[#16191F] px-4 py-3">
            <h2 className="font-[family-name:var(--font-heading)] text-xs tracking-[0.12em] uppercase text-[#EAE6DC]">
              Recent Submissions
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('submissions')}
              className="cursor-pointer font-[family-name:var(--font-mono)] text-[11px] text-[#D4AF37] hover:underline"
            >
              View all
            </button>
          </div>

          {recent.length === 0 ? (
            <div className="px-4 py-10 text-center font-[family-name:var(--font-mono)] text-xs text-[#85837B]">
              No submissions yet.
            </div>
          ) : (
            <div className="divide-y divide-[#242830]/70 font-[family-name:var(--font-mono)] text-xs">
              {recent.map((sub) => (
                <div
                  key={sub.id}
                  className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5"
                >
                  <div className="flex items-center gap-2.5">
                    <span className="tabular-nums text-[#85837B]">{sub.timestamp}</span>
                    <span className="text-[#EAE6DC]">{sub.teamName}</span>
                    <span className="text-[#85837B]">·</span>
                    <span className="text-[#A09D94]">{sub.challengeTitle}</span>
                  </div>
                  <span
                    className={`rounded-sm border px-1.5 py-0.5 text-[10px] uppercase ${
                      sub.status === 'correct' || sub.status === 'override'
                        ? 'border-[#D4AF37]/40 bg-[#D4AF37]/10 text-[#D4AF37]'
                        : sub.status === 'incorrect'
                          ? 'border-[#C44536]/40 bg-[#C44536]/10 text-[#E07A6D]'
                          : 'border-[#242830] bg-[#16191F] text-[#85837B]'
                    }`}
                  >
                    {sub.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Category Breakdown */}
        <div className="overflow-hidden rounded-lg border border-[#242830] bg-[#121418]">
          <div className="flex items-center justify-between border-b border-[#242830] bg-[#16191F] px-4 py-3">
            <h2 className="font-[family-name:var(--font-heading)] text-xs tracking-[0.12em] uppercase text-[#EAE6DC]">
              Categories
            </h2>
            <Lock className="h-3.5 w-3.5 text-[#85837B]" aria-hidden="true" />
          </div>

          <div className="divide-y divide-[#242830]/70 font-[family-name:var(--font-mono)] text-xs">
            {categoryStats.map((cat) => (
              <div key={cat.name} className="flex items-center justify-between px-4 py-2.5">
                <span className="text-[#EAE6DC]">{cat.name}</span>
                <span className="tabular-nums text-[#85837B]">
                  {cat.count} {cat.count === 1 ? 'problem' : 'problems'}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
