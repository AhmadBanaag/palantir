import { Lock, ShieldAlert, Sparkles } from 'lucide-react';
import type { Challenge } from '../types/ctf';

interface ProblemsViewProps {
  challenges: Challenge[];
  solvedIds: string[];
  totalScore: number;
  isChallengeLocked: (challenge: Challenge) => boolean;
  getPrerequisiteTitle: (challenge: Challenge) => string | null;
  onSelectChallenge: (challenge: Challenge) => void;
}

export function ProblemsView({
  challenges,
  solvedIds,
  totalScore,
  isChallengeLocked,
  getPrerequisiteTitle,
  onSelectChallenge,
}: ProblemsViewProps) {
  const solvedCount = challenges.filter((c) => solvedIds.includes(c.id)).length;
  const totalCount = challenges.length;
  const progressPct = totalCount > 0 ? Math.round((solvedCount / totalCount) * 100) : 0;

  return (
    <section aria-labelledby="realms-heading" className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      {/* Compact Header & Progress Summary Bar */}
      <div className="mb-8 flex flex-col justify-between gap-4 border-b border-[#242830] pb-5 md:flex-row md:items-end">
        <div>
          <h1
            id="realms-heading"
            className="font-[family-name:var(--font-display)] text-2xl text-[#EAE6DC] sm:text-3xl"
          >
            Problems
          </h1>
        </div>

        {/* Summary Metrics + Thin Gold Bar */}
        <div className="w-full max-w-md rounded-lg border border-[#242830] bg-[#121418] px-4 py-3">
          <div className="mb-2 flex items-center justify-between gap-4 font-[family-name:var(--font-mono)] text-xs">
            <div className="flex items-center gap-4">
              <span className="text-[#85837B]">
                SOLVED{' '}
                <strong className="tabular-nums text-[#EAE6DC]">
                  {solvedCount} / {totalCount}
                </strong>
              </span>
              <span className="h-3 w-px bg-[#242830]" aria-hidden="true" />
              <span className="text-[#85837B]">
                POINTS{' '}
                <strong className="tabular-nums text-[#D4AF37]">{totalScore}</strong>
              </span>
            </div>
            <span className="tabular-nums text-[#85837B]">{progressPct}%</span>
          </div>
          <div
            className="h-1 w-full overflow-hidden rounded-full bg-[#1B1F27]"
            role="progressbar"
            aria-valuenow={progressPct}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Overall challenge completion"
          >
            <div
              className="h-full rounded-full bg-[#D4AF37]"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>
      </div>

      {/* Challenge Cards Grid */}
      {challenges.length === 0 ? (
        <div className="rounded-lg border border-[#242830] bg-[#121418] px-6 py-14 text-center">
          <p className="font-[family-name:var(--font-mono)] text-xs tracking-wider uppercase text-[#85837B]">
            No challenges available.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {challenges.map((challenge) => {
            const isSolved = solvedIds.includes(challenge.id);
            const isLocked = isChallengeLocked(challenge);
            const prereqTitle = getPrerequisiteTitle(challenge);
            const solveCount = challenge.baseSolves + (isSolved ? 1 : 0);

            return (
              <button
                key={challenge.id}
                type="button"
                data-locked={isLocked ? 'true' : 'false'}
                onClick={() => {
                  if (!isLocked) onSelectChallenge(challenge);
                }}
                aria-disabled={isLocked}
                className={`mellon-card group relative flex flex-col justify-between rounded-lg p-5 text-left ${
                  isSolved ? 'border-[#D4AF37]/35 border-l-2 border-l-[#D4AF37]' : ''
                } ${isLocked ? 'cursor-not-allowed opacity-65' : 'cursor-pointer'}`}
              >
                {/* Top Row: Bonus Tag + Status Indicator */}
                <div>
                  <div className="mb-3 flex items-center justify-between gap-2">
                    <div>
                      {challenge.hidden && (
                        <span className="inline-flex items-center gap-1 rounded-sm border border-[#D4AF37]/40 bg-[#D4AF37]/10 px-1.5 py-0.5 font-[family-name:var(--font-mono)] text-[10px] tracking-wider uppercase text-[#D4AF37]">
                          <Sparkles className="h-2.5 w-2.5" aria-hidden="true" />
                          Bonus
                        </span>
                      )}
                    </div>

                    {isLocked ? (
                      <span
                        className="inline-flex items-center gap-1 font-[family-name:var(--font-mono)] text-[10px] tracking-wider uppercase text-[#85837B]"
                        title={prereqTitle ? `Requires ${prereqTitle}` : 'Locked'}
                      >
                        <Lock className="h-3.5 w-3.5 text-[#85837B]" aria-hidden="true" />
                        Locked
                      </span>
                    ) : isSolved ? (
                      <span
                        className="inline-flex items-center gap-1.5 font-[family-name:var(--font-mono)] text-[10px] tracking-wider uppercase text-[#D4AF37]"
                        title="Solved"
                      >
                        <span
                          className="inline-block h-2.5 w-2.5 rounded-full border-2 border-[#D4AF37] shadow-[0_0_8px_rgba(212,175,55,0.65)]"
                          aria-hidden="true"
                        />
                        Solved
                      </span>
                    ) : (
                      <span
                        className="inline-flex items-center gap-1.5 font-[family-name:var(--font-mono)] text-[10px] tracking-wider uppercase text-[#85837B]/80"
                        title="Unsolved"
                      >
                        <span
                          className="inline-block h-2 w-2 rounded-full bg-[#3A404D]"
                          aria-hidden="true"
                        />
                        Unsolved
                      </span>
                    )}
                  </div>

                  {/* Challenge Title */}
                  <h2 className="mb-1.5 font-[family-name:var(--font-heading)] text-[17px] font-semibold tracking-[0.03em] text-[#EAE6DC] group-hover:text-[#F5F2EA]">
                    {challenge.title}
                  </h2>

                  {/* Prerequisite Notice or Brief */}
                  {isLocked && prereqTitle ? (
                    <p className="mb-4 flex items-center gap-1.5 text-[14px] italic text-[#85837B]">
                      <ShieldAlert className="h-3.5 w-3.5 shrink-0 text-[#C44536]/80" aria-hidden="true" />
                      Requires: <span className="text-[#EAE6DC]/80 not-italic">{prereqTitle}</span>
                    </p>
                  ) : (
                    <p className="mb-4 line-clamp-2 text-[15px] leading-snug text-[#85837B]">
                      {challenge.brief}
                    </p>
                  )}
                </div>

                {/* Footer Metadata Row */}
                <div className="flex items-center justify-between border-t border-[#242830]/80 pt-3">
                  <span className="font-[family-name:var(--font-mono)] text-[11px] tabular-nums text-[#85837B]">
                    {solveCount} {solveCount === 1 ? 'solve' : 'solves'}
                  </span>

                  <span
                    className={`font-[family-name:var(--font-mono)] text-sm font-semibold tabular-nums ${
                      isSolved ? 'text-[#D4AF37]' : 'text-[#EAE6DC]'
                    }`}
                  >
                    {challenge.points}
                    <span className="ml-1 text-[10px] font-normal text-[#85837B]">PTS</span>
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </section>
  );
}
