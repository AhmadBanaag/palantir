import { useState } from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface ChronicleViewProps {
  onResetProgress: () => void;
  onWanderToLost: () => void;
}

export function ChronicleView({ onResetProgress, onWanderToLost }: ChronicleViewProps) {
  const [confirmingReset, setConfirmingReset] = useState(false);

  return (
    <section aria-labelledby="chronicle-heading" className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-10">
      <div className="mb-8 border-b border-[#242830] pb-6">
        <p className="mb-1.5 font-[family-name:var(--font-mono)] text-[11px] tracking-[0.2em] uppercase text-[#85837B]">
          Codex &amp; Engagement Rules · T.A. 3018
        </p>
        <h1
          id="chronicle-heading"
          className="font-[family-name:var(--font-display)] text-2xl tracking-[0.06em] text-[#EAE6DC] sm:text-3xl"
        >
          Chronicle
        </h1>
      </div>

      {/* Minimal Two-Column Layout */}
      <div className="grid grid-cols-1 gap-8 md:grid-cols-2 md:gap-12">
        {/* Left Column: Premise & Atmospheric Warning */}
        <div className="space-y-6">
          <div>
            <h2 className="mb-3 font-[family-name:var(--font-heading)] text-base tracking-[0.08em] uppercase text-[#D4AF37]">
              The Unexplained Glass
            </h2>
            <p className="mb-4 max-w-prose text-[17px] leading-relaxed text-[#EAE6DC]/90">
              Three nights before the autumn equinox, an unattributed seeing-stone relay surfaced on
              a dead carrier frequency. No kingdom claims its architecture. Every hour it captures
              fragments from across Middle-earth—ledger scraps from Bywater, shifted runes out of
              Imladris, corrupted frames from the towers of Mordor.
            </p>
            <p className="max-w-prose text-[17px] leading-relaxed text-[#85837B]">
              Each recovered seal lights another beacon along the chain and pushes your Fellowship
              higher in the Council standings. Some gates remain sealed until earlier signals are
              broken.
            </p>
          </div>

          <div className="rounded-lg border border-[#D4AF37]/25 bg-[#121418] p-5">
            <div className="mb-2 flex items-center gap-2 font-[family-name:var(--font-heading)] text-xs tracking-[0.1em] uppercase text-[#D4AF37]">
              <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
              Observer’s Notice
            </div>
            <p className="text-[16px] leading-relaxed text-[#EAE6DC]/85">
              Do not assume every surface of this portal is purely decorative. Seeing-stones
              preserve echoes in their margins, their instruments, and the words spoken before
              closed doors.
            </p>
            <p className="mt-3 font-[family-name:var(--font-mono)] text-[11px] text-[#85837B]">
              Uncharted coordinate:{' '}
              <button
                type="button"
                onClick={onWanderToLost}
                className="cursor-pointer underline decoration-[#242830] underline-offset-4 transition-colors duration-150 hover:text-[#D4AF37] hover:decoration-[#D4AF37]/60"
              >
                #/null-stone
              </button>
            </p>
          </div>
        </div>

        {/* Right Column: Rules, Format, Scoring, Hints, Reset */}
        <div className="space-y-6">
          <div className="rounded-lg border border-[#242830] bg-[#121418] p-5">
            <h2 className="mb-3 font-[family-name:var(--font-heading)] text-sm tracking-[0.08em] uppercase text-[#EAE6DC]">
              Seal Format
            </h2>
            <p className="mb-3 text-[16px] text-[#85837B]">
              Unless an intercept states otherwise, every valid flag follows the canonical seal
              wrapper:
            </p>
            <div className="rounded-md border border-[#242830] bg-[#16191F] px-3.5 py-2.5 font-[family-name:var(--font-mono)] text-xs text-[#D4AF37]">
              MELLON&#123;lowercase_with_underscores&#125;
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
                  Each challenge awards base <strong className="font-normal text-[#EAE6DC]">Lore</strong>{' '}
                  scaled by difficulty (<span className="font-[family-name:var(--font-mono)] text-xs">Hobbit → Maia</span>).
                </span>
              </li>
              <li className="flex gap-2.5">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#D4AF37]" aria-hidden="true" />
                <span>
                  Unlocking a hint permanently deducts its listed Lore cost from that challenge’s
                  final payout (minimum 25 Lore).
                </span>
              </li>
              <li className="flex gap-2.5">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#D4AF37]" aria-hidden="true" />
                <span>
                  Unclaimed intercepts award a <strong className="font-normal text-[#D4AF37]">First Light</strong>{' '}
                  mark in the Beacon log and Fellowship table.
                </span>
              </li>
            </ul>
          </div>

          {/* Discreet Reset Progress Control */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#242830]/80 bg-[#121418]/60 px-4 py-3">
            <span className="font-[family-name:var(--font-mono)] text-[11px] text-[#85837B]">
              Local session state persisted in browser storage.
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
                  Confirm Wipe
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
