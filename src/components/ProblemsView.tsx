import { useMemo, useState } from 'react';
import { Lock, ShieldAlert, Sparkles } from 'lucide-react';
import { REGIONS } from '../data/problems';
import type { Challenge, Difficulty, Region } from '../types/ctf';

interface ProblemsViewProps {
  challenges: Challenge[];
  solvedIds: string[];
  totalScore: number;
  isChallengeLocked: (challenge: Challenge) => boolean;
  getPrerequisiteTitle: (challenge: Challenge) => string | null;
  onSelectChallenge: (challenge: Challenge) => void;
}

const DIFFICULTY_STYLES: Record<Difficulty, string> = {
  Hobbit: 'border-[#242830] text-[#85837B] bg-[#16191F]',
  Ranger: 'border-[#2E3842] text-[#A9B7C0] bg-[#16191F]',
  Wizard: 'border-[#D4AF37]/30 text-[#D4AF37] bg-[#D4AF37]/[0.06]',
  Maia: 'border-[#C44536]/40 text-[#E07A6D] bg-[#C44536]/[0.08]',
};

export function ProblemsView({
  challenges,
  solvedIds,
  totalScore,
  isChallengeLocked,
  getPrerequisiteTitle,
  onSelectChallenge,
}: ProblemsViewProps) {
  const [selectedRegion, setSelectedRegion] = useState<'All' | Region>('All');

  const filtered = useMemo(() => {
    if (selectedRegion === 'All') return challenges;
    return challenges.filter((c) => c.region === selectedRegion);
  }, [challenges, selectedRegion]);

  const solvedCount = challenges.filter((c) => solvedIds.includes(c.id)).length;
  const totalCount = challenges.length;
  const progressPct = totalCount > 0 ? Math.round((solvedCount / totalCount) * 100) : 0;

  return (
    <section aria-labelledby="realms-heading" className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      {/* Compact Header & Progress Summary Bar */}
      <div className="mb-8 flex flex-col justify-between gap-6 border-b border-[#242830] pb-6 md:flex-row md:items-end">
        <div>
          <p className="mb-1.5 font-[family-name:var(--font-mono)] text-[11px] tracking-[0.2em] uppercase text-[#85837B]">
            Intercepted Frequencies · Middle-earth
          </p>
          <h1
            id="realms-heading"
            className="font-[family-name:var(--font-display)] text-2xl tracking-[0.06em] text-[#EAE6DC] sm:text-3xl"
          >
            Problems
          </h1>
        </div>

        {/* Summary Metrics + Thin Gold Bar */}
        <div className="w-full max-w-md rounded-lg border border-[#242830] bg-[#121418] px-4 py-3">
          <div className="mb-2 flex items-center justify-between gap-4 font-[family-name:var(--font-mono)] text-xs">
            <div className="flex items-center gap-4">
              <span className="text-[#85837B]">
                BEACONS{' '}
                <strong className="tabular-nums text-[#EAE6DC]">
                  {solvedCount} / {totalCount}
                </strong>
              </span>
              <span className="h-3 w-px bg-[#242830]" aria-hidden="true" />
              <span className="text-[#85837B]">
                LORE{' '}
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
              className="h-full rounded-full bg-[#D4AF37] transition-[width] duration-300 ease-[var(--ease-out)]"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>
      </div>

      {/* Region Filter Pills */}
      <div
        role="tablist"
        aria-label="Filter challenges by region"
        className="mb-7 flex flex-wrap items-center gap-2"
      >
        <button
          type="button"
          role="tab"
          aria-selected={selectedRegion === 'All'}
          onClick={() => setSelectedRegion('All')}
          className={`cursor-pointer rounded-md border px-3 py-1.5 font-[family-name:var(--font-heading)] text-xs tracking-[0.08em] transition-colors duration-150 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4AF37] ${
            selectedRegion === 'All'
              ? 'border-[#D4AF37]/60 bg-[#D4AF37]/10 text-[#D4AF37]'
              : 'border-[#242830] bg-[#121418] text-[#85837B] hover:border-[#3A404D] hover:text-[#EAE6DC]'
          }`}
        >
          All
          <span className="ml-1.5 font-[family-name:var(--font-mono)] text-[10px] opacity-75">
            {challenges.length}
          </span>
        </button>

        {REGIONS.map((region) => {
          const active = selectedRegion === region.name;
          const isMordor = region.name === 'Mordor';
          return (
            <button
              key={region.name}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setSelectedRegion(region.name)}
              className={`cursor-pointer rounded-md border px-3 py-1.5 text-left transition-colors duration-150 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4AF37] ${
                active
                  ? isMordor
                    ? 'border-[#C44536]/60 bg-[#C44536]/12 text-[#E58A7E]'
                    : 'border-[#D4AF37]/60 bg-[#D4AF37]/10 text-[#D4AF37]'
                  : 'border-[#242830] bg-[#121418] text-[#85837B] hover:border-[#3A404D] hover:text-[#EAE6DC]'
              }`}
            >
              <span className="font-[family-name:var(--font-heading)] text-xs tracking-[0.06em]">
                {region.name}
              </span>
              <span className="ml-1.5 hidden font-[family-name:var(--font-mono)] text-[10px] opacity-65 sm:inline">
                · {region.subtitle}
              </span>
            </button>
          );
        })}
      </div>

      {/* Challenge Cards Grid */}
      {filtered.length === 0 ? (
        <div className="rounded-lg border border-[#242830] bg-[#121418] px-6 py-14 text-center">
          <p className="font-[family-name:var(--font-mono)] text-xs tracking-wider uppercase text-[#85837B]">
            No challenges available{selectedRegion !== 'All' ? ` in ${selectedRegion}` : ''}.
          </p>
        </div>
      ) : (
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((challenge) => {
          const isSolved = solvedIds.includes(challenge.id);
          const isLocked = isChallengeLocked(challenge);
          const prereqTitle = getPrerequisiteTitle(challenge);
          const isMordor = challenge.region === 'Mordor';
          const solveCount = challenge.baseSolves + (isSolved ? 1 : 0);

          return (
            <button
              key={challenge.id}
              type="button"
              data-locked={isLocked ? 'true' : 'false'}
              data-region={challenge.region}
              onClick={() => {
                if (!isLocked) onSelectChallenge(challenge);
              }}
              aria-disabled={isLocked}
              className={`mellon-card group relative flex flex-col justify-between rounded-lg p-5 text-left ${
                isMordor ? 'mellon-card-mordor' : ''
              } ${
                isSolved
                  ? 'border-[#D4AF37]/35 border-l-2 border-l-[#D4AF37]'
                  : ''
              } ${
                isLocked
                  ? 'cursor-not-allowed opacity-65'
                  : 'cursor-pointer'
              }`}
            >
              {/* Top Row: Region Tag + Status Indicator */}
              <div>
                <div className="mb-3 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span
                      className={`font-[family-name:var(--font-mono)] text-[11px] tracking-wider uppercase ${
                        isMordor ? 'text-[#C44536]' : 'text-[#85837B]'
                      }`}
                    >
                      {challenge.region}
                    </span>
                    {challenge.hidden && (
                      <span className="inline-flex items-center gap-1 rounded-sm border border-[#D4AF37]/40 bg-[#D4AF37]/10 px-1.5 py-0.5 font-[family-name:var(--font-mono)] text-[10px] tracking-wider uppercase text-[#D4AF37]">
                        <Sparkles className="h-2.5 w-2.5" aria-hidden="true" />
                        Hidden
                      </span>
                    )}
                  </div>

                  {/* Status Indicator: Locked / Solved Gold Ring / Unsolved Dim Dot */}
                  {isLocked ? (
                    <span
                      className="inline-flex items-center gap-1 font-[family-name:var(--font-mono)] text-[10px] tracking-wider uppercase text-[#85837B]"
                      title={prereqTitle ? `Requires ${prereqTitle}` : 'Locked'}
                    >
                      <Lock className="h-3.5 w-3.5 text-[#85837B]" aria-hidden="true" />
                      Sealed
                    </span>
                  ) : isSolved ? (
                    <span
                      className="inline-flex items-center gap-1.5 font-[family-name:var(--font-mono)] text-[10px] tracking-wider uppercase text-[#D4AF37]"
                      title="Beacon Lit (Solved)"
                    >
                      <span
                        className="inline-block h-2.5 w-2.5 rounded-full border-2 border-[#D4AF37] shadow-[0_0_8px_rgba(212,175,55,0.65)]"
                        aria-hidden="true"
                      />
                      Lit
                    </span>
                  ) : (
                    <span
                      className="inline-flex items-center gap-1.5 font-[family-name:var(--font-mono)] text-[10px] tracking-wider uppercase text-[#85837B]/80"
                      title="Unsolved"
                    >
                      <span
                        className={`inline-block h-2 w-2 rounded-full ${
                          isMordor ? 'bg-[#C44536]/60' : 'bg-[#3A404D]'
                        }`}
                        aria-hidden="true"
                      />
                      Dark
                    </span>
                  )}
                </div>

                {/* Challenge Title */}
                <h2 className="mb-1.5 font-[family-name:var(--font-heading)] text-[17px] font-semibold tracking-[0.03em] text-[#EAE6DC] transition-colors duration-150 group-hover:text-[#F5F2EA]">
                  {challenge.title}
                </h2>

                {/* Category / Prerequisite Notice */}
                {isLocked && prereqTitle ? (
                  <p className="mb-4 flex items-center gap-1.5 text-[14px] italic text-[#85837B]">
                    <ShieldAlert className="h-3.5 w-3.5 shrink-0 text-[#C44536]/80" aria-hidden="true" />
                    Requires intercept: <span className="text-[#EAE6DC]/80 not-italic">{prereqTitle}</span>
                  </p>
                ) : (
                  <p className="mb-4 line-clamp-2 text-[15px] leading-snug text-[#85837B]">
                    {challenge.brief}
                  </p>
                )}
              </div>

              {/* Footer Metadata Row */}
              <div className="flex items-center justify-between border-t border-[#242830]/80 pt-3">
                <div className="flex items-center gap-2">
                  <span
                    className={`rounded-sm border px-2 py-0.5 font-[family-name:var(--font-mono)] text-[10px] tracking-wider uppercase ${DIFFICULTY_STYLES[challenge.difficulty]}`}
                  >
                    {challenge.difficulty}
                  </span>
                  <span className="font-[family-name:var(--font-mono)] text-[11px] tabular-nums text-[#85837B]">
                    {solveCount} {solveCount === 1 ? 'solve' : 'solves'}
                  </span>
                </div>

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
