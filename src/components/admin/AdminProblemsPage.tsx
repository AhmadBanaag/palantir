import { useMemo, useState } from 'react';
import { Eye, Pencil, Plus, Trash2, X } from 'lucide-react';
import { REGIONS } from '../../data/problems';
import type {
  Challenge,
  ChallengeHint,
  Difficulty,
  ProblemStatus,
  Region,
} from '../../types/ctf';

interface AdminProblemsPageProps {
  challenges: Challenge[];
  flagPrefix: string;
  onSaveChallenge: (challenge: Challenge) => void;
  onDeleteChallenge: (id: string) => void;
  onSetStatus: (id: string, status: ProblemStatus) => void;
  onPreviewChallenge: (challenge: Challenge) => void;
}

const DIFFICULTIES: Difficulty[] = ['Easy', 'Medium', 'Hard', 'Insane'];
const STATUSES: ProblemStatus[] = ['published', 'draft', 'archived'];

const STATUS_BADGE: Record<ProblemStatus, string> = {
  published: 'border-[#D4AF37]/40 bg-[#D4AF37]/10 text-[#D4AF37]',
  draft: 'border-[#242830] bg-[#16191F] text-[#85837B]',
  archived: 'border-[#C44536]/35 bg-[#C44536]/10 text-[#E07A6D]',
};

function createEmptyChallenge(flagPrefix: string): Challenge {
  return {
    id: `prob-${Date.now()}`,
    title: '',
    region: 'Warmup',
    category: 'OSINT / Basics',
    difficulty: 'Easy',
    points: 100,
    baseSolves: 0,
    brief: '',
    artifact: { filename: '', label: '', content: '' },
    hints: [],
    flag: `${flagPrefix}{}`,
    status: 'draft',
    hidden: false,
    firstLightAvailable: true,
  };
}

export function AdminProblemsPage({
  challenges,
  flagPrefix,
  onSaveChallenge,
  onDeleteChallenge,
  onSetStatus,
  onPreviewChallenge,
}: AdminProblemsPageProps) {
  const [categoryFilter, setCategoryFilter] = useState<'All' | Region>('All');
  const [statusFilter, setStatusFilter] = useState<'all' | ProblemStatus>('all');
  const [editing, setEditing] = useState<Challenge | null>(null);

  const filtered = useMemo(() => {
    return challenges.filter((c) => {
      if (categoryFilter !== 'All' && c.region !== categoryFilter) return false;
      const st = c.status ?? 'published';
      if (statusFilter !== 'all' && st !== statusFilter) return false;
      return true;
    });
  }, [challenges, categoryFilter, statusFilter]);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing || !editing.title.trim()) return;
    const regionMeta = REGIONS.find((r) => r.name === editing.region);
    onSaveChallenge({
      ...editing,
      title: editing.title.trim(),
      category: regionMeta?.subtitle ?? editing.region,
      flag: editing.flag.trim(),
    });
    setEditing(null);
  };

  const addHint = () => {
    if (!editing) return;
    const next: ChallengeHint = {
      id: `hint-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      cost: 25,
      text: '',
    };
    setEditing({ ...editing, hints: [...editing.hints, next] });
  };

  const updateHint = (id: string, patch: Partial<ChallengeHint>) => {
    if (!editing) return;
    setEditing({
      ...editing,
      hints: editing.hints.map((h) => (h.id === id ? { ...h, ...patch } : h)),
    });
  };

  const removeHint = (id: string) => {
    if (!editing) return;
    setEditing({
      ...editing,
      hints: editing.hints.filter((h) => h.id !== id),
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#242830] pb-5">
        <h1 className="font-[family-name:var(--font-display)] text-2xl tracking-[0.05em] text-[#EAE6DC]">
          Problems
        </h1>

        <button
          type="button"
          onClick={() => setEditing(createEmptyChallenge(flagPrefix))}
          className="inline-flex cursor-pointer items-center gap-2 rounded-md border border-[#D4AF37]/60 bg-[#D4AF37]/15 px-3.5 py-2 font-[family-name:var(--font-mono)] text-xs tracking-wider uppercase text-[#D4AF37] transition-colors duration-150 hover:bg-[#D4AF37]/25"
        >
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          New Problem
        </button>
      </div>

      {/* Compact Filters */}
      <div className="flex flex-wrap items-center gap-3">
        <select
          aria-label="Filter by category"
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value as 'All' | Region)}
          className="rounded-md border border-[#242830] bg-[#121418] px-3 py-1.5 font-[family-name:var(--font-mono)] text-xs text-[#EAE6DC] focus:border-[#D4AF37]/60 focus:outline-none"
        >
          <option value="All">All Categories</option>
          {REGIONS.map((r) => (
            <option key={r.name} value={r.name}>
              {r.name}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter by status"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as 'all' | ProblemStatus)}
          className="rounded-md border border-[#242830] bg-[#121418] px-3 py-1.5 font-[family-name:var(--font-mono)] text-xs text-[#EAE6DC] focus:border-[#D4AF37]/60 focus:outline-none"
        >
          <option value="all">All Status</option>
          {STATUSES.map((s) => (
            <option key={s} value={s}>
              {s.charAt(0).toUpperCase() + s.slice(1)}
            </option>
          ))}
        </select>

        <span className="ml-auto font-[family-name:var(--font-mono)] text-xs tabular-nums text-[#85837B]">
          {filtered.length} total
        </span>
      </div>

      {/* Table */}
      <div className="overflow-x-auto rounded-lg border border-[#242830] bg-[#121418]">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="border-b border-[#242830] bg-[#16191F] font-[family-name:var(--font-mono)] text-[11px] tracking-[0.12em] uppercase text-[#85837B]">
              <th className="px-4 py-3 font-medium">Title</th>
              <th className="px-4 py-3 font-medium">Category</th>
              <th className="px-4 py-3 font-medium">Difficulty</th>
              <th className="px-4 py-3 font-medium">Points</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3 text-right font-medium">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#242830]/70">
            {filtered.length === 0 ? (
              <tr>
                <td
                  colSpan={6}
                  className="px-4 py-12 text-center font-[family-name:var(--font-mono)] text-xs text-[#85837B]"
                >
                  No problems yet.
                </td>
              </tr>
            ) : (
              filtered.map((c) => {
                const status = c.status ?? 'published';
                return (
                  <tr key={c.id} className="hover:bg-[#16191F]/60">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <span className="font-[family-name:var(--font-heading)] text-sm text-[#EAE6DC]">
                          {c.title}
                        </span>
                        {c.hidden && (
                          <span className="rounded-sm border border-[#D4AF37]/35 bg-[#D4AF37]/10 px-1.5 py-0.5 font-[family-name:var(--font-mono)] text-[10px] uppercase text-[#D4AF37]">
                            Bonus
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3 font-[family-name:var(--font-mono)] text-xs text-[#A09D94]">
                      {c.region}
                    </td>
                    <td className="px-4 py-3 font-[family-name:var(--font-mono)] text-xs text-[#85837B]">
                      {c.difficulty}
                    </td>
                    <td className="px-4 py-3 font-[family-name:var(--font-mono)] text-xs tabular-nums text-[#EAE6DC]">
                      {c.points}
                    </td>
                    <td className="px-4 py-3">
                      <select
                        aria-label={`Status for ${c.title}`}
                        value={status}
                        onChange={(e) => onSetStatus(c.id, e.target.value as ProblemStatus)}
                        className={`cursor-pointer rounded-sm border px-2 py-0.5 font-[family-name:var(--font-mono)] text-[10px] uppercase focus:outline-none ${STATUS_BADGE[status]}`}
                      >
                        {STATUSES.map((s) => (
                          <option key={s} value={s} className="bg-[#121418] text-[#EAE6DC]">
                            {s}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => onPreviewChallenge(c)}
                          title="Preview"
                          aria-label={`Preview ${c.title}`}
                          className="cursor-pointer rounded border border-[#242830] p-1.5 text-[#85837B] hover:border-[#D4AF37]/40 hover:text-[#EAE6DC]"
                        >
                          <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditing(c)}
                          title="Edit"
                          aria-label={`Edit ${c.title}`}
                          className="cursor-pointer rounded border border-[#242830] p-1.5 text-[#85837B] hover:border-[#D4AF37]/40 hover:text-[#EAE6DC]"
                        >
                          <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteChallenge(c.id)}
                          title="Delete"
                          aria-label={`Delete ${c.title}`}
                          className="cursor-pointer rounded border border-[#242830] p-1.5 text-[#85837B] hover:border-[#C44536]/50 hover:text-[#E07A6D]"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Create / Edit Drawer */}
      {editing && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-[#050608]/75"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setEditing(null);
          }}
        >
          <form
            onSubmit={handleSave}
            className="flex h-full w-full max-w-xl flex-col border-l border-[#242830] bg-[#121418]"
          >
            <div className="flex items-center justify-between border-b border-[#242830] bg-[#16191F] px-5 py-4">
              <h2 className="font-[family-name:var(--font-heading)] text-sm tracking-[0.1em] uppercase text-[#EAE6DC]">
                {challenges.some((c) => c.id === editing.id) ? 'Edit Problem' : 'New Problem'}
              </h2>
              <button
                type="button"
                onClick={() => setEditing(null)}
                aria-label="Close drawer"
                className="cursor-pointer rounded border border-[#242830] p-1 text-[#85837B] hover:text-[#EAE6DC]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="flex-1 space-y-4 overflow-y-auto p-5">
              {/* Title */}
              <div>
                <label className="mb-1 block font-[family-name:var(--font-mono)] text-[11px] uppercase text-[#85837B]">
                  Title
                </label>
                <input
                  type="text"
                  required
                  value={editing.title}
                  onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                  className="w-full rounded-md border border-[#242830] bg-[#0B0C0E] px-3 py-2 text-sm text-[#EAE6DC] focus:border-[#D4AF37]/60 focus:outline-none"
                />
              </div>

              {/* Category, Difficulty, Points */}
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="mb-1 block font-[family-name:var(--font-mono)] text-[11px] uppercase text-[#85837B]">
                    Category
                  </label>
                  <select
                    value={editing.region}
                    onChange={(e) => setEditing({ ...editing, region: e.target.value as Region })}
                    className="w-full rounded-md border border-[#242830] bg-[#0B0C0E] px-2.5 py-2 font-[family-name:var(--font-mono)] text-xs text-[#EAE6DC] focus:border-[#D4AF37]/60 focus:outline-none"
                  >
                    {REGIONS.map((r) => (
                      <option key={r.name} value={r.name}>
                        {r.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block font-[family-name:var(--font-mono)] text-[11px] uppercase text-[#85837B]">
                    Difficulty
                  </label>
                  <select
                    value={editing.difficulty}
                    onChange={(e) =>
                      setEditing({ ...editing, difficulty: e.target.value as Difficulty })
                    }
                    className="w-full rounded-md border border-[#242830] bg-[#0B0C0E] px-2.5 py-2 font-[family-name:var(--font-mono)] text-xs text-[#EAE6DC] focus:border-[#D4AF37]/60 focus:outline-none"
                  >
                    {DIFFICULTIES.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block font-[family-name:var(--font-mono)] text-[11px] uppercase text-[#85837B]">
                    Points
                  </label>
                  <input
                    type="number"
                    min={0}
                    step={25}
                    value={editing.points}
                    onChange={(e) =>
                      setEditing({ ...editing, points: Math.max(0, Number(e.target.value) || 0) })
                    }
                    className="w-full rounded-md border border-[#242830] bg-[#0B0C0E] px-3 py-2 font-[family-name:var(--font-mono)] text-xs tabular-nums text-[#EAE6DC] focus:border-[#D4AF37]/60 focus:outline-none"
                  />
                </div>
              </div>

              {/* Status & Prerequisite */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block font-[family-name:var(--font-mono)] text-[11px] uppercase text-[#85837B]">
                    Status
                  </label>
                  <select
                    value={editing.status ?? 'published'}
                    onChange={(e) =>
                      setEditing({ ...editing, status: e.target.value as ProblemStatus })
                    }
                    className="w-full rounded-md border border-[#242830] bg-[#0B0C0E] px-2.5 py-2 font-[family-name:var(--font-mono)] text-xs text-[#EAE6DC] focus:border-[#D4AF37]/60 focus:outline-none"
                  >
                    {STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block font-[family-name:var(--font-mono)] text-[11px] uppercase text-[#85837B]">
                    Prerequisite
                  </label>
                  <select
                    value={editing.prerequisiteId ?? ''}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        prerequisiteId: e.target.value || undefined,
                      })
                    }
                    className="w-full rounded-md border border-[#242830] bg-[#0B0C0E] px-2.5 py-2 font-[family-name:var(--font-mono)] text-xs text-[#EAE6DC] focus:border-[#D4AF37]/60 focus:outline-none"
                  >
                    <option value="">None</option>
                    {challenges
                      .filter((c) => c.id !== editing.id)
                      .map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.title}
                        </option>
                      ))}
                  </select>
                </div>
              </div>

              {/* Flag */}
              <div>
                <label className="mb-1 block font-[family-name:var(--font-mono)] text-[11px] uppercase text-[#85837B]">
                  Expected Answer / Flag
                </label>
                <input
                  type="text"
                  required
                  value={editing.flag}
                  onChange={(e) => setEditing({ ...editing, flag: e.target.value })}
                  className="w-full rounded-md border border-[#242830] bg-[#0B0C0E] px-3 py-2 font-[family-name:var(--font-mono)] text-xs text-[#D4AF37] focus:border-[#D4AF37]/60 focus:outline-none"
                />
              </div>

              {/* Brief */}
              <div>
                <label className="mb-1 block font-[family-name:var(--font-mono)] text-[11px] uppercase text-[#85837B]">
                  Prompt
                </label>
                <textarea
                  rows={3}
                  value={editing.brief}
                  onChange={(e) => setEditing({ ...editing, brief: e.target.value })}
                  className="w-full rounded-md border border-[#242830] bg-[#0B0C0E] px-3 py-2 text-sm text-[#EAE6DC] focus:border-[#D4AF37]/60 focus:outline-none"
                />
              </div>

              {/* Clue Artifact */}
              <div className="space-y-2 rounded-md border border-[#242830] bg-[#0E1014] p-3">
                <span className="block font-[family-name:var(--font-mono)] text-[11px] uppercase text-[#85837B]">
                  Clue Artifact
                </span>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    placeholder="filename.txt"
                    value={editing.artifact.filename}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        artifact: { ...editing.artifact, filename: e.target.value },
                      })
                    }
                    className="rounded border border-[#242830] bg-[#0B0C0E] px-2.5 py-1.5 font-[family-name:var(--font-mono)] text-xs text-[#EAE6DC] focus:border-[#D4AF37]/60 focus:outline-none"
                  />
                  <input
                    type="text"
                    placeholder="Label"
                    value={editing.artifact.label}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        artifact: { ...editing.artifact, label: e.target.value },
                      })
                    }
                    className="rounded border border-[#242830] bg-[#0B0C0E] px-2.5 py-1.5 font-[family-name:var(--font-mono)] text-xs text-[#EAE6DC] focus:border-[#D4AF37]/60 focus:outline-none"
                  />
                </div>
                <textarea
                  rows={3}
                  placeholder="Artifact content..."
                  value={editing.artifact.content}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      artifact: { ...editing.artifact, content: e.target.value },
                    })
                  }
                  className="w-full rounded border border-[#242830] bg-[#0B0C0E] px-2.5 py-1.5 font-[family-name:var(--font-mono)] text-xs text-[#EAE6DC] focus:border-[#D4AF37]/60 focus:outline-none"
                />
              </div>

              {/* Hints */}
              <div className="space-y-2 rounded-md border border-[#242830] bg-[#0E1014] p-3">
                <div className="flex items-center justify-between">
                  <span className="font-[family-name:var(--font-mono)] text-[11px] uppercase text-[#85837B]">
                    Hints ({editing.hints.length})
                  </span>
                  <button
                    type="button"
                    onClick={addHint}
                    className="cursor-pointer font-[family-name:var(--font-mono)] text-[11px] text-[#D4AF37] hover:underline"
                  >
                    + Add Hint
                  </button>
                </div>

                {editing.hints.map((h) => (
                  <div key={h.id} className="flex items-center gap-2">
                    <input
                      type="number"
                      min={0}
                      step={5}
                      value={h.cost}
                      aria-label="Hint cost"
                      onChange={(e) =>
                        updateHint(h.id, { cost: Math.max(0, Number(e.target.value) || 0) })
                      }
                      className="w-16 rounded border border-[#242830] bg-[#0B0C0E] px-2 py-1.5 font-[family-name:var(--font-mono)] text-xs tabular-nums text-[#EAE6DC]"
                    />
                    <input
                      type="text"
                      placeholder="Hint text"
                      value={h.text}
                      onChange={(e) => updateHint(h.id, { text: e.target.value })}
                      className="flex-1 rounded border border-[#242830] bg-[#0B0C0E] px-2.5 py-1.5 text-xs text-[#EAE6DC]"
                    />
                    <button
                      type="button"
                      onClick={() => removeHint(h.id)}
                      aria-label="Remove hint"
                      className="cursor-pointer p-1 text-[#85837B] hover:text-[#E07A6D]"
                    >
                      <X className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                ))}
              </div>

              {/* Flags toggles */}
              <div className="flex flex-wrap gap-5 pt-1 font-[family-name:var(--font-mono)] text-xs text-[#A09D94]">
                <label className="flex cursor-pointer items-center gap-2">
                  <input
                    type="checkbox"
                    checked={Boolean(editing.firstLightAvailable)}
                    onChange={(e) =>
                      setEditing({ ...editing, firstLightAvailable: e.target.checked })
                    }
                    className="accent-[#D4AF37]"
                  />
                  First Seeker open
                </label>
                <label className="flex cursor-pointer items-center gap-2">
                  <input
                    type="checkbox"
                    checked={Boolean(editing.hidden)}
                    onChange={(e) => setEditing({ ...editing, hidden: e.target.checked })}
                    className="accent-[#D4AF37]"
                  />
                  Hidden bonus
                </label>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 border-t border-[#242830] bg-[#16191F] px-5 py-3.5">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="cursor-pointer rounded-md border border-[#242830] px-3.5 py-1.5 font-[family-name:var(--font-mono)] text-xs text-[#85837B] hover:text-[#EAE6DC]"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="cursor-pointer rounded-md border border-[#D4AF37]/60 bg-[#D4AF37]/15 px-4 py-1.5 font-[family-name:var(--font-mono)] text-xs uppercase text-[#D4AF37] hover:bg-[#D4AF37]/25"
              >
                Save
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
