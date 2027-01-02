import { useMemo, useState } from 'react';
import { Check, X } from 'lucide-react';
import type { SubmissionRecord, SubmissionStatus } from '../../types/ctf';

interface AdminSubmissionsPageProps {
  submissions: SubmissionRecord[];
  onOverrideSubmission: (id: string, status: SubmissionStatus) => void;
}

const STATUS_STYLE: Record<SubmissionStatus, string> = {
  correct: 'border-[#D4AF37]/40 bg-[#D4AF37]/10 text-[#D4AF37]',
  override: 'border-emerald-500/40 bg-emerald-500/10 text-emerald-400',
  incorrect: 'border-[#C44536]/40 bg-[#C44536]/10 text-[#E07A6D]',
  hint: 'border-[#242830] bg-[#16191F] text-[#85837B]',
  adjustment: 'border-[#D4AF37]/30 bg-[#16191F] text-[#EAE6DC]',
  bonus: 'border-[#D4AF37]/40 bg-[#D4AF37]/10 text-[#D4AF37]',
};

export function AdminSubmissionsPage({
  submissions,
  onOverrideSubmission,
}: AdminSubmissionsPageProps) {
  const [statusFilter, setStatusFilter] = useState<'all' | SubmissionStatus>('all');
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return submissions.filter((s) => {
      if (statusFilter !== 'all' && s.status !== statusFilter) return false;
      if (!q) return true;
      return (
        s.teamName.toLowerCase().includes(q) ||
        s.challengeTitle.toLowerCase().includes(q) ||
        s.input.toLowerCase().includes(q)
      );
    });
  }, [submissions, statusFilter, query]);

  return (
    <div className="space-y-6">
      <div className="border-b border-[#242830] pb-5">
        <h1 className="font-[family-name:var(--font-display)] text-2xl tracking-[0.05em] text-[#EAE6DC]">
          Submissions
        </h1>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3">
        <input
          type="search"
          placeholder="Search team, problem, or flag..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="w-full max-w-xs rounded-md border border-[#242830] bg-[#121418] px-3 py-1.5 font-[family-name:var(--font-mono)] text-xs text-[#EAE6DC] placeholder:text-[#85837B] focus:border-[#D4AF37]/60 focus:outline-none"
        />

        <select
          aria-label="Filter by result"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as 'all' | SubmissionStatus)}
          className="rounded-md border border-[#242830] bg-[#121418] px-3 py-1.5 font-[family-name:var(--font-mono)] text-xs text-[#EAE6DC] focus:border-[#D4AF37]/60 focus:outline-none"
        >
          <option value="all">All</option>
          <option value="correct">Correct</option>
          <option value="incorrect">Incorrect</option>
          <option value="override">Override</option>
          <option value="hint">Hint</option>
        </select>

        <span className="ml-auto font-[family-name:var(--font-mono)] text-xs tabular-nums text-[#85837B]">
          {filtered.length} entries
        </span>
      </div>

      {/* Table */}
      <div className="overflow-x-auto rounded-lg border border-[#242830] bg-[#121418]">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="border-b border-[#242830] bg-[#16191F] font-[family-name:var(--font-mono)] text-[11px] tracking-[0.12em] uppercase text-[#85837B]">
              <th className="px-4 py-3 font-medium">Time</th>
              <th className="px-4 py-3 font-medium">Team</th>
              <th className="px-4 py-3 font-medium">Problem</th>
              <th className="px-4 py-3 font-medium">Input</th>
              <th className="px-4 py-3 font-medium">Result</th>
              <th className="px-4 py-3 text-right font-medium">Override</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#242830]/70 font-[family-name:var(--font-mono)] text-xs">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-12 text-center text-[#85837B]">
                  No submissions recorded.
                </td>
              </tr>
            ) : (
              filtered.map((s) => (
                <tr key={s.id} className="hover:bg-[#16191F]/60">
                  <td className="px-4 py-3 tabular-nums text-[#85837B]">{s.timestamp}</td>
                  <td className="px-4 py-3 text-[#EAE6DC]">{s.teamName}</td>
                  <td className="px-4 py-3 text-[#A09D94]">{s.challengeTitle}</td>
                  <td className="max-w-[220px] truncate px-4 py-3 text-[#EAE6DC]/90">
                    {s.input}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`inline-block rounded-sm border px-1.5 py-0.5 text-[10px] uppercase ${STATUS_STYLE[s.status]}`}
                    >
                      {s.status}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    {s.status !== 'hint' && s.status !== 'adjustment' && s.status !== 'bonus' && (
                      <div className="flex items-center justify-end gap-1.5">
                        {s.status === 'incorrect' ? (
                          <button
                            type="button"
                            onClick={() => onOverrideSubmission(s.id, 'override')}
                            title="Accept"
                            aria-label="Accept submission"
                            className="cursor-pointer rounded border border-[#242830] p-1 text-[#85837B] hover:border-emerald-500/50 hover:text-emerald-400"
                          >
                            <Check className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => onOverrideSubmission(s.id, 'incorrect')}
                            title="Revoke"
                            aria-label="Revoke submission"
                            className="cursor-pointer rounded border border-[#242830] p-1 text-[#85837B] hover:border-[#C44536]/50 hover:text-[#E07A6D]"
                          >
                            <X className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        )}
                      </div>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
