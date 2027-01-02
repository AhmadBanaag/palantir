import { useMemo, useState } from 'react';
import { Flame, History, Plus, SlidersHorizontal, Trash2, X } from 'lucide-react';
import type { Fellowship, SubmissionRecord, TeamStatus } from '../../types/ctf';

interface AdminTeamsPageProps {
  teams: Fellowship[];
  submissions: SubmissionRecord[];
  onSaveTeam: (team: Fellowship) => void;
  onDeleteTeam: (id: string) => void;
  onAdjustScore: (id: string, delta: number, note: string) => void;
  onSetStatus: (id: string, status: TeamStatus) => void;
}

const TEAM_STATUSES: TeamStatus[] = ['active', 'hidden', 'disqualified'];

type HistoryFilter = 'all' | 'solved' | 'wrong' | 'hints' | 'adjustments';

function describeAction(s: SubmissionRecord) {
  switch (s.status) {
    case 'correct':
    case 'override':
      return (
        <>
          <span className="text-[#85837B]">solved</span>{' '}
          <span className="text-[#EAE6DC]">"{s.challengeTitle}"</span>
        </>
      );
    case 'incorrect':
      return (
        <>
          <span className="text-[#85837B]">failed</span>{' '}
          <span className="text-[#EAE6DC]">"{s.challengeTitle}"</span>
          {s.input && <span className="ml-1.5 text-[#85837B]">({s.input})</span>}
        </>
      );
    case 'hint':
      return (
        <>
          <span className="text-[#85837B]">unlocked hint on</span>{' '}
          <span className="text-[#EAE6DC]">"{s.challengeTitle}"</span>
        </>
      );
    case 'adjustment':
      return (
        <>
          <span className="text-[#85837B]">score adjusted</span>
          {s.input && <span className="ml-1.5 text-[#A09D94]">· {s.input}</span>}
        </>
      );
    case 'bonus':
      return <span className="text-[#D4AF37]">unlocked bonus challenge</span>;
  }
}

export function AdminTeamsPage({
  teams,
  submissions,
  onSaveTeam,
  onDeleteTeam,
  onAdjustScore,
  onSetStatus,
}: AdminTeamsPageProps) {
  const [query, setQuery] = useState('');
  const [newName, setNewName] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [deltaInput, setDeltaInput] = useState('');
  const [deltaNote, setDeltaNote] = useState('');
  const [historyTeamId, setHistoryTeamId] = useState<string>('all');
  const [historyType, setHistoryType] = useState<HistoryFilter>('all');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return teams;
    return teams.filter((t) => t.name.toLowerCase().includes(q));
  }, [teams, query]);

  const historyItems = useMemo(() => {
    return submissions.filter((s) => {
      if (historyTeamId !== 'all' && s.teamId !== historyTeamId) return false;
      if (historyType === 'solved') return s.status === 'correct' || s.status === 'override';
      if (historyType === 'wrong') return s.status === 'incorrect';
      if (historyType === 'hints') return s.status === 'hint';
      if (historyType === 'adjustments') return s.status === 'adjustment';
      return true;
    });
  }, [submissions, historyTeamId, historyType]);

  const selectedTeam = teams.find((t) => t.id === selectedId) ?? null;
  const teamSubs = useMemo(
    () => (selectedTeam ? submissions.filter((s) => s.teamId === selectedTeam.id) : []),
    [selectedTeam, submissions]
  );

  const handleAddTeam = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = newName.trim();
    if (!cleaned) return;
    onSaveTeam({
      id: `team-${Date.now()}`,
      name: cleaned,
      solved: 0,
      firstLights: 0,
      lastSolve: '—',
      points: 0,
      status: 'active',
      history: [0, 0, 0, 0, 0, 0, 0],
    });
    setNewName('');
  };

  const handleAdjust = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTeam) return;
    const delta = Number(deltaInput);
    if (!delta || Number.isNaN(delta)) return;
    onAdjustScore(selectedTeam.id, delta, deltaNote.trim());
    setDeltaInput('');
    setDeltaNote('');
  };

  return (
    <div className="space-y-6">
      {/* Header + Add Team */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#242830] pb-5">
        <h1 className="font-[family-name:var(--font-display)] text-2xl tracking-[0.05em] text-[#EAE6DC]">
          Teams
        </h1>

        <form onSubmit={handleAddTeam} className="flex items-center gap-2">
          <input
            type="text"
            placeholder="Team name"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            className="w-44 rounded-md border border-[#242830] bg-[#121418] px-3 py-1.5 text-xs text-[#EAE6DC] placeholder:text-[#85837B] focus:border-[#D4AF37]/60 focus:outline-none"
          />
          <button
            type="submit"
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-[#D4AF37]/60 bg-[#D4AF37]/15 px-3 py-1.5 font-[family-name:var(--font-mono)] text-xs uppercase text-[#D4AF37] hover:bg-[#D4AF37]/25"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            Add
          </button>
        </form>
      </div>

      {/* Top Box: Team History */}
      <section
        aria-label="Team history"
        className="overflow-hidden rounded-lg border border-[#242830] bg-[#121418]"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#242830] bg-[#16191F] px-4 py-2.5">
          <div className="flex items-center gap-2">
            <History className="h-3.5 w-3.5 text-[#D4AF37]" aria-hidden="true" />
            <h2 className="font-[family-name:var(--font-heading)] text-xs tracking-[0.12em] uppercase text-[#EAE6DC]">
              Team History
            </h2>
            <span className="font-[family-name:var(--font-mono)] text-[11px] tabular-nums text-[#85837B]">
              ({historyItems.length})
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Filter history by team"
              value={historyTeamId}
              onChange={(e) => setHistoryTeamId(e.target.value)}
              className="rounded border border-[#242830] bg-[#0B0C0E] px-2.5 py-1 font-[family-name:var(--font-mono)] text-[11px] text-[#EAE6DC] focus:border-[#D4AF37]/60 focus:outline-none"
            >
              <option value="all">All Teams</option>
              {teams.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter history by action"
              value={historyType}
              onChange={(e) => setHistoryType(e.target.value as HistoryFilter)}
              className="rounded border border-[#242830] bg-[#0B0C0E] px-2.5 py-1 font-[family-name:var(--font-mono)] text-[11px] text-[#EAE6DC] focus:border-[#D4AF37]/60 focus:outline-none"
            >
              <option value="all">All</option>
              <option value="solved">Solved</option>
              <option value="wrong">Wrong</option>
              <option value="hints">Hints</option>
              <option value="adjustments">Adjustments</option>
            </select>

            {historyTeamId !== 'all' && (
              <button
                type="button"
                onClick={() => setHistoryTeamId('all')}
                className="cursor-pointer font-[family-name:var(--font-mono)] text-[11px] text-[#D4AF37] hover:underline"
              >
                Clear
              </button>
            )}
          </div>
        </div>

        <div className="max-h-56 divide-y divide-[#242830]/60 overflow-y-auto font-[family-name:var(--font-mono)] text-xs">
          {historyItems.length === 0 ? (
            <div className="px-4 py-7 text-center text-[#85837B]">
              No team activity recorded yet.
            </div>
          ) : (
            historyItems.map((item) => (
              <div
                key={item.id}
                className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5"
              >
                <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                  <span className="tabular-nums text-[#85837B]">[{item.timestamp}]</span>
                  <span className="font-medium text-[#D4AF37]">{item.teamName}</span>
                  <span>{describeAction(item)}</span>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  {item.isFirstSeeker && (
                    <span className="inline-flex items-center gap-1 rounded-sm border border-[#D4AF37]/40 bg-[#D4AF37]/10 px-1.5 py-0.5 text-[10px] uppercase text-[#D4AF37]">
                      <Flame className="h-2.5 w-2.5" aria-hidden="true" />
                      First Seeker
                    </span>
                  )}
                  {item.pointsDelta !== 0 && (
                    <span
                      className={`tabular-nums font-medium ${
                        item.pointsDelta > 0 ? 'text-[#D4AF37]' : 'text-[#E07A6D]'
                      }`}
                    >
                      {item.pointsDelta > 0 ? `+${item.pointsDelta}` : item.pointsDelta} pts
                    </span>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </section>

      {/* Search */}
      <div className="flex items-center justify-between gap-3">
        <input
          type="search"
          placeholder="Search teams..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="w-full max-w-xs rounded-md border border-[#242830] bg-[#121418] px-3 py-1.5 font-[family-name:var(--font-mono)] text-xs text-[#EAE6DC] placeholder:text-[#85837B] focus:border-[#D4AF37]/60 focus:outline-none"
        />
        <span className="font-[family-name:var(--font-mono)] text-xs tabular-nums text-[#85837B]">
          {filtered.length} teams
        </span>
      </div>

      {/* Teams Table */}
      <div className="overflow-x-auto rounded-lg border border-[#242830] bg-[#121418]">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="border-b border-[#242830] bg-[#16191F] font-[family-name:var(--font-mono)] text-[11px] tracking-[0.12em] uppercase text-[#85837B]">
              <th className="px-4 py-3 font-medium">Rank</th>
              <th className="px-4 py-3 font-medium">Team</th>
              <th className="px-4 py-3 font-medium">Solved</th>
              <th className="px-4 py-3 font-medium">Points</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3 text-right font-medium">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#242830]/70">
            {filtered.map((t, i) => {
              const status = t.status ?? 'active';
              const isFiltered = historyTeamId === t.id;
              return (
                <tr key={t.id} className="hover:bg-[#16191F]/60">
                  <td className="px-4 py-3 font-[family-name:var(--font-mono)] text-xs tabular-nums text-[#85837B]">
                    {String(i + 1).padStart(2, '0')}
                  </td>
                  <td className="px-4 py-3">
                    <button
                      type="button"
                      onClick={() => setHistoryTeamId(isFiltered ? 'all' : t.id)}
                      title="Filter history to this team"
                      className={`cursor-pointer font-[family-name:var(--font-heading)] text-sm transition-colors duration-150 ${
                        isFiltered ? 'text-[#D4AF37]' : 'text-[#EAE6DC] hover:text-[#D4AF37]'
                      }`}
                    >
                      {t.name}
                    </button>
                  </td>
                  <td className="px-4 py-3 font-[family-name:var(--font-mono)] text-xs tabular-nums text-[#A09D94]">
                    {t.solved}
                  </td>
                  <td className="px-4 py-3 font-[family-name:var(--font-mono)] text-xs font-semibold tabular-nums text-[#D4AF37]">
                    {t.points}
                  </td>
                  <td className="px-4 py-3">
                    {t.isCurrentPlayer ? (
                      <span className="font-[family-name:var(--font-mono)] text-[10px] uppercase text-[#D4AF37]">
                        active
                      </span>
                    ) : (
                      <select
                        aria-label={`Status for ${t.name}`}
                        value={status}
                        onChange={(e) => onSetStatus(t.id, e.target.value as TeamStatus)}
                        className="cursor-pointer rounded-sm border border-[#242830] bg-[#16191F] px-2 py-0.5 font-[family-name:var(--font-mono)] text-[10px] uppercase text-[#EAE6DC]"
                      >
                        {TEAM_STATUSES.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => setSelectedId(t.id)}
                        title="Inspect / Adjust Score"
                        aria-label={`Inspect ${t.name}`}
                        className="cursor-pointer rounded border border-[#242830] p-1.5 text-[#85837B] hover:border-[#D4AF37]/40 hover:text-[#EAE6DC]"
                      >
                        <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                      {!t.isCurrentPlayer && (
                        <button
                          type="button"
                          onClick={() => onDeleteTeam(t.id)}
                          title="Delete"
                          aria-label={`Delete ${t.name}`}
                          className="cursor-pointer rounded border border-[#242830] p-1.5 text-[#85837B] hover:border-[#C44536]/50 hover:text-[#E07A6D]"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Team Inspector Drawer */}
      {selectedTeam && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-[#050608]/75"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setSelectedId(null);
          }}
        >
          <div className="flex h-full w-full max-w-md flex-col border-l border-[#242830] bg-[#121418]">
            <div className="flex items-center justify-between border-b border-[#242830] bg-[#16191F] px-5 py-4">
              <h2 className="font-[family-name:var(--font-heading)] text-sm tracking-[0.08em] uppercase text-[#EAE6DC]">
                {selectedTeam.name}
              </h2>
              <button
                type="button"
                onClick={() => setSelectedId(null)}
                aria-label="Close team inspector"
                className="cursor-pointer rounded border border-[#242830] p-1 text-[#85837B] hover:text-[#EAE6DC]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="flex-1 space-y-5 overflow-y-auto p-5">
              {/* Quick Stats */}
              <div className="grid grid-cols-3 gap-2 text-center font-[family-name:var(--font-mono)]">
                <div className="rounded-md border border-[#242830] bg-[#0E1014] p-3">
                  <div className="text-[10px] uppercase text-[#85837B]">Points</div>
                  <div className="mt-1 text-base font-semibold tabular-nums text-[#D4AF37]">
                    {selectedTeam.points}
                  </div>
                </div>
                <div className="rounded-md border border-[#242830] bg-[#0E1014] p-3">
                  <div className="text-[10px] uppercase text-[#85837B]">Solved</div>
                  <div className="mt-1 text-base font-semibold tabular-nums text-[#EAE6DC]">
                    {selectedTeam.solved}
                  </div>
                </div>
                <div className="rounded-md border border-[#242830] bg-[#0E1014] p-3">
                  <div className="text-[10px] uppercase text-[#85837B]">1st Seeker</div>
                  <div className="mt-1 text-base font-semibold tabular-nums text-[#EAE6DC]">
                    {selectedTeam.firstLights}
                  </div>
                </div>
              </div>

              {/* Score Adjustment */}
              <form
                onSubmit={handleAdjust}
                className="space-y-2.5 rounded-md border border-[#242830] bg-[#0E1014] p-3.5"
              >
                <span className="block font-[family-name:var(--font-mono)] text-[11px] uppercase text-[#85837B]">
                  Adjust Points
                </span>
                <div className="flex gap-2">
                  <input
                    type="number"
                    placeholder="+50 or -25"
                    value={deltaInput}
                    onChange={(e) => setDeltaInput(e.target.value)}
                    className="w-28 rounded border border-[#242830] bg-[#0B0C0E] px-2.5 py-1.5 font-[family-name:var(--font-mono)] text-xs tabular-nums text-[#EAE6DC]"
                  />
                  <input
                    type="text"
                    placeholder="Reason"
                    value={deltaNote}
                    onChange={(e) => setDeltaNote(e.target.value)}
                    className="flex-1 rounded border border-[#242830] bg-[#0B0C0E] px-2.5 py-1.5 text-xs text-[#EAE6DC]"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full cursor-pointer rounded border border-[#D4AF37]/50 bg-[#D4AF37]/15 py-1.5 font-[family-name:var(--font-mono)] text-xs uppercase text-[#D4AF37] hover:bg-[#D4AF37]/25"
                >
                  Apply
                </button>
              </form>

              {/* Team Submissions */}
              <div>
                <h3 className="mb-2 font-[family-name:var(--font-mono)] text-[11px] uppercase text-[#85837B]">
                  Submissions ({teamSubs.length})
                </h3>
                {teamSubs.length === 0 ? (
                  <p className="font-[family-name:var(--font-mono)] text-xs text-[#85837B]">
                    No history yet.
                  </p>
                ) : (
                  <div className="divide-y divide-[#242830]/70 rounded-md border border-[#242830] bg-[#0E1014] font-[family-name:var(--font-mono)] text-xs">
                    {teamSubs.map((s) => (
                      <div key={s.id} className="flex items-center justify-between gap-2 px-3 py-2">
                        <span className="truncate text-[#EAE6DC]">{s.challengeTitle}</span>
                        <span className="shrink-0 text-[10px] uppercase text-[#85837B]">
                          {s.status}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
