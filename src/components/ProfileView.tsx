import { useState } from 'react';
import { Info, RotateCcw } from 'lucide-react';

interface ProfileViewProps {
  onResetProgress: () => void;
  onWanderToLost: () => void;
}

export function ProfileView({ onResetProgress }: ProfileViewProps) {
  const [confirmingReset, setConfirmingReset] = useState(false);

  return (
    <section aria-labelledby="chronicle-heading" className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-10">
      <div className="mb-8 border-b border-[#242830] pb-6">
        <p className="mb-1.5 font-[family-name:var(--font-mono)] text-[11px] tracking-[0.2em] uppercase text-[#85837B]">
          Rules, Scoring &amp; Session Settings
        </p>
        <h1
          id="chronicle-heading"
          className="font-[family-name:var(--font-display)] text-2xl tracking-[0.06em] text-[#EAE6DC] sm:text-3xl"
        >
          Profile
        </h1>
      </div>

      {/* Minimal Two-Column Layout */}
      <div className="grid grid-cols-1 gap-8 md:grid-cols-2 md:gap-12">
        {/* Left Column: About & Platform Info */}
        <div className="space-y-6">
          <div>
            <h2 className="mb-3 font-[family-name:var(--font-heading)] text-base tracking-[0.08em] uppercase text-[#D4AF37]">
              About Rivendell
            </h2>
            <p className="mb-4 max-w-prose text-[17px] leading-relaxed text-[#EAE6DC]/90">
              Rivendell is a Capture The Flag (CTF) platform featuring hands-on cybersecurity
              challenges across multiple categories—including Warmup, Cryptography, Reverse
              Engineering, Web Security, Steganography, and Forensics.
            </p>
            <p className="max-w-prose text-[17px] leading-relaxed text-[#85837B]">
              Analyze the provided files or prompts, find the hidden flag, and submit it to earn
              points and climb the leaderboard. Some advanced challenges require solving a
              prerequisite problem first.
            </p>
          </div>

          <div className="rounded-lg border border-[#D4AF37]/25 bg-[#121418] p-5">
            <div className="mb-2 flex items-center gap-2 font-[family-name:var(--font-heading)] text-xs tracking-[0.1em] uppercase text-[#D4AF37]">
              <Info className="h-3.5 w-3.5" aria-hidden="true" />
              Fair Play
            </div>
            <p className="text-[16px] leading-relaxed text-[#EAE6DC]/85">
              Solve challenges independently or with your team. Do not share flags publicly or
              attack platform infrastructure outside of the challenge scope.
            </p>
          </div>
        </div>

        {/* Right Column: Rules, Format, Scoring, Hints, Reset */}
        <div className="space-y-6">
          <div className="rounded-lg border border-[#242830] bg-[#121418] p-5">
            <h2 className="mb-3 font-[family-name:var(--font-heading)] text-sm tracking-[0.08em] uppercase text-[#EAE6DC]">
              Flag Format
            </h2>
            <p className="mb-3 text-[16px] text-[#85837B]">
              Unless a challenge states otherwise, every valid flag uses the following format:
            </p>
            <div className="rounded-md border border-[#242830] bg-[#16191F] px-3.5 py-2.5 font-[family-name:var(--font-mono)] text-xs text-[#D4AF37]">
              RIVENDELL&#123;lowercase_with_underscores&#125;
            </div>
          </div>

          <div className="rounded-lg border border-[#242830] bg-[#121418] p-5">
            <h2 className="mb-3 font-[family-name:var(--font-heading)] text-sm tracking-[0.08em] uppercase text-[#EAE6DC]">
              Scoring &amp; Hints
            </h2>
            <ul className="space-y-2.5 text-[16px] text-[#85837B]">
              <li className="flex gap-2.5">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#D4AF37]" aria-hidden="true" />
                <span>
                  Each challenge awards <strong className="font-normal text-[#EAE6DC]">Points</strong>{' '}
                  scaled by difficulty (<span className="font-[family-name:var(--font-mono)] text-xs">Easy → Insane</span>).
                </span>
              </li>
              <li className="flex gap-2.5">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#D4AF37]" aria-hidden="true" />
                <span>
                  Unlocking a hint deducts its listed point cost from that challenge’s final
                  payout (minimum 25 points).
                </span>
              </li>
              <li className="flex gap-2.5">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#D4AF37]" aria-hidden="true" />
                <span>
                  Being the first to solve a challenge awards a <strong className="font-normal text-[#D4AF37]">First Seeker</strong>{' '}
                  badge on the Announcements feed and Leaderboard.
                </span>
              </li>
            </ul>
          </div>

          {/* Discreet Reset Progress Control */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#242830]/80 bg-[#121418]/60 px-4 py-3">
            <span className="font-[family-name:var(--font-mono)] text-[11px] text-[#85837B]">
              Local session state is saved in your browser.
            </span>

            {!confirmingReset ? (
              <button
                type="button"
                onClick={() => setConfirmingReset(true)}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-[#242830] bg-[#16191F] px-2.5 py-1.5 font-[family-name:var(--font-mono)] text-[11px] text-[#85837B] transition-colors duration-150 hover:border-[#C44536]/50 hover:text-[#E07A6D]"
              >
                <RotateCcw className="h-3 w-3" aria-hidden="true" />
                Reset Progress
              </button>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onResetProgress();
                    setConfirmingReset(false);
                  }}
                  className="cursor-pointer rounded-md border border-[#C44536]/60 bg-[#C44536]/15 px-2.5 py-1 font-[family-name:var(--font-mono)] text-[11px] text-[#E58A7E] transition-colors duration-150 hover:bg-[#C44536]/25"
                >
                  Confirm Reset
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmingReset(false)}
                  className="cursor-pointer rounded-md border border-[#242830] px-2.5 py-1 font-[family-name:var(--font-mono)] text-[11px] text-[#85837B] hover:text-[#EAE6DC]"
                >
                  Cancel
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
