import { useEffect, useRef, useState } from 'react';
import {
  Check,
  ChevronDown,
  Copy,
  Download,
  Eye,
  Flame,
  KeyRound,
  X,
} from 'lucide-react';
import type { Challenge } from '../types/ctf';
import type { SubmitSealResult } from '../hooks/useCtfState';

interface InterceptModalProps {
  challenge: Challenge;
  isSolved: boolean;
  unlockedHintIds: string[];
  onUnlockHint: (hintId: string) => void;
  onSubmitSeal: (challenge: Challenge, input: string) => SubmitSealResult;
  onClose: () => void;
  onNotify: (title: string, detail?: string, tone?: 'gold' | 'ember' | 'neutral') => void;
}

export function InterceptModal({
  challenge,
  isSolved,
  unlockedHintIds,
  onUnlockHint,
  onSubmitSeal,
  onClose,
  onNotify,
}: InterceptModalProps) {
  const [flagInput, setFlagInput] = useState('');
  const [copied, setCopied] = useState(false);
  const [hintsOpen, setHintsOpen] = useState(false);
  const [feedback, setFeedback] = useState<{
    tone: 'gold' | 'ember';
    text: string;
  } | null>(null);
  const [shaking, setShaking] = useState(false);
  const [flaring, setFlaring] = useState(false);

  const inputRef = useRef<HTMLInputElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    // Focus input if unsolved, else close button
    if (!isSolved) {
      inputRef.current?.focus();
    } else {
      closeBtnRef.current?.focus();
    }

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [isSolved, onClose]);

  const handleCopyArtifact = async () => {
    try {
      await navigator.clipboard.writeText(challenge.artifact.content);
      setCopied(true);
      onNotify('Artifact copied', challenge.artifact.filename, 'neutral');
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      onNotify('Copy unavailable', 'Select and copy the artifact text manually.', 'neutral');
    }
  };

  const handleDownloadArtifact = () => {
    const blob = new Blob([challenge.artifact.content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = challenge.artifact.filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!flagInput.trim()) return;

    const result = onSubmitSeal(challenge, flagInput);

    if (result.status === 'secret_unlocked') {
      setFeedback({ tone: 'gold', text: result.message });
      setFlaring(true);
      window.setTimeout(() => setFlaring(false), 600);
      setFlagInput('');
      onNotify('The West Gate Awakens', 'A hidden intercept appeared under Moria.', 'gold');
      return;
    }

    if (result.status === 'secret_already_unlocked') {
      setFeedback({ tone: 'gold', text: result.message });
      setFlagInput('');
      return;
    }

    if (result.status === 'wrong') {
      setFeedback({ tone: 'ember', text: result.message });
      setShaking(false);
      // Re-trigger shake
      window.requestAnimationFrame(() => setShaking(true));
      window.setTimeout(() => setShaking(false), 300);
      return;
    }

    if (result.status === 'correct') {
      setFeedback({ tone: 'gold', text: result.message });
      setFlaring(true);
      setFlagInput('');
      window.setTimeout(() => setFlaring(false), 600);
      onNotify(
        result.isFirstLight ? 'First Light Claimed' : 'Beacon Lit',
        `${challenge.title} (+${result.pointsAwarded} Lore)`,
        'gold'
      );
      return;
    }

    setFeedback({ tone: 'gold', text: result.message });
  };

  const solveCount = challenge.baseSolves + (isSolved ? 1 : 0);
  const revealedCost = challenge.hints.reduce(
    (sum, h) => (unlockedHintIds.includes(h.id) ? sum + h.cost : sum),
    0
  );
  const potentialPoints = Math.max(25, challenge.points - revealedCost);

  return (
    <div
      className="modal-backdrop fixed inset-0 z-50 flex items-center justify-center bg-[#050608]/80 p-4 backdrop-blur-[2px]"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="intercept-modal-title"
        data-sigil="cGVkbyBtZWxsb24gYSBtaW5ubw=="
        className={`modal-panel relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl border border-[#242830] bg-[#121418] shadow-[0_24px_80px_rgba(0,0,0,0.85)] ${
          flaring ? 'animate-gold-flare' : ''
        }`}
      >
        {/* Modal Header */}
        <div className="flex items-start justify-between gap-4 border-b border-[#242830] bg-[#16191F] px-6 py-5">
          <div>
            <div className="mb-1.5 flex flex-wrap items-center gap-2 font-[family-name:var(--font-mono)] text-[11px] tracking-wider uppercase">
              <span
                className={
                  challenge.region === 'Mordor' ? 'text-[#C44536]' : 'text-[#D4AF37]'
                }
              >
                {challenge.region}
              </span>
              <span className="text-[#242830]">/</span>
              <span className="text-[#85837B]">{challenge.category}</span>
              <span className="text-[#242830]">·</span>
              <span className="text-[#85837B]">{challenge.difficulty}</span>
              {challenge.firstLightAvailable && !isSolved && (
                <span className="inline-flex items-center gap-1 rounded-sm border border-[#D4AF37]/35 bg-[#D4AF37]/10 px-1.5 py-0.5 text-[10px] text-[#D4AF37]">
                  <Flame className="h-2.5 w-2.5" aria-hidden="true" />
                  First Light Open
                </span>
              )}
            </div>
            <h2
              id="intercept-modal-title"
              className="font-[family-name:var(--font-heading)] text-xl font-semibold tracking-[0.04em] text-[#EAE6DC] sm:text-2xl"
            >
              {challenge.title}
            </h2>
          </div>

          <div className="flex items-center gap-4">
            <div className="text-right font-[family-name:var(--font-mono)]">
              <div className="text-sm font-semibold tabular-nums text-[#D4AF37]">
                {potentialPoints} <span className="text-[10px] text-[#85837B]">LORE</span>
              </div>
              <div className="text-[11px] tabular-nums text-[#85837B]">
                {solveCount} {solveCount === 1 ? 'solve' : 'solves'}
              </div>
            </div>

            <button
              ref={closeBtnRef}
              type="button"
              onClick={onClose}
              aria-label="Close intercept modal"
              className="cursor-pointer rounded-md border border-[#242830] bg-[#121418] p-1.5 text-[#85837B] transition-colors duration-150 hover:border-[#3A404D] hover:text-[#EAE6DC] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4AF37]"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Modal Body */}
        <div className="space-y-6 px-6 py-6">
          {/* Lore Brief */}
          <div>
            <p className="max-w-prose text-[17px] leading-relaxed text-[#EAE6DC]/92">
              {challenge.brief}
            </p>
          </div>

          {/* Intercepted Artifact Block */}
          <div className="overflow-hidden rounded-lg border border-[#242830] bg-[#0B0C0E]">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#242830] bg-[#16191F] px-3.5 py-2">
              <div className="font-[family-name:var(--font-mono)] text-[11px]">
                <span className="text-[#EAE6DC]">{challenge.artifact.filename}</span>
                <span className="ml-2 text-[#85837B]">— {challenge.artifact.label}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={handleCopyArtifact}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-[#242830] bg-[#121418] px-2.5 py-1 font-[family-name:var(--font-mono)] text-[11px] text-[#85837B] transition-colors duration-150 hover:border-[#D4AF37]/40 hover:text-[#EAE6DC] active:scale-[0.98]"
                >
                  {copied ? (
                    <>
                      <Check className="h-3 w-3 text-[#D4AF37]" aria-hidden="true" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="h-3 w-3" aria-hidden="true" />
                      Copy
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={handleDownloadArtifact}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-[#242830] bg-[#121418] px-2.5 py-1 font-[family-name:var(--font-mono)] text-[11px] text-[#85837B] transition-colors duration-150 hover:border-[#D4AF37]/40 hover:text-[#EAE6DC] active:scale-[0.98]"
                >
                  <Download className="h-3 w-3" aria-hidden="true" />
                  Save
                </button>
              </div>
            </div>
            <pre className="overflow-x-auto p-4 font-[family-name:var(--font-mono)] text-[12.5px] leading-relaxed text-[#EAE6DC]/90">
              <code>{challenge.artifact.content}</code>
            </pre>
          </div>

          {/* Collapsible Hints Section */}
          {challenge.hints.length > 0 && (
            <div className="rounded-lg border border-[#242830] bg-[#16191F]/60">
              <button
                type="button"
                onClick={() => setHintsOpen((o) => !o)}
                aria-expanded={hintsOpen}
                className="flex w-full cursor-pointer items-center justify-between px-4 py-3 text-left transition-colors duration-150 hover:bg-[#16191F]"
              >
                <span className="font-[family-name:var(--font-heading)] text-xs tracking-[0.1em] uppercase text-[#EAE6DC]">
                  Council Whispers ({challenge.hints.length})
                </span>
                <ChevronDown
                  className={`h-4 w-4 text-[#85837B] transition-transform duration-150 ${
                    hintsOpen ? 'rotate-180' : ''
                  }`}
                  aria-hidden="true"
                />
              </button>

              {hintsOpen && (
                <div className="space-y-3 border-t border-[#242830] px-4 py-3.5">
                  {challenge.hints.map((hint, idx) => {
                    const isUnlocked = unlockedHintIds.includes(hint.id);
                    return (
                      <div
                        key={hint.id}
                        className="rounded-md border border-[#242830] bg-[#121418] p-3"
                      >
                        {isUnlocked ? (
                          <div>
                            <div className="mb-1 font-[family-name:var(--font-mono)] text-[10px] tracking-wider uppercase text-[#D4AF37]">
                              Whisper #{idx + 1} · Revealed (−{hint.cost} Lore)
                            </div>
                            <p className="text-[15px] leading-snug text-[#EAE6DC]/90">
                              {hint.text}
                            </p>
                          </div>
                        ) : (
                          <div className="flex flex-wrap items-center justify-between gap-3">
                            <span className="font-[family-name:var(--font-mono)] text-xs text-[#85837B]">
                              Whisper #{idx + 1} — revealing deducts{' '}
                              <strong className="text-[#EAE6DC]">{hint.cost} Lore</strong>
                            </span>
                            <button
                              type="button"
                              onClick={() => onUnlockHint(hint.id)}
                              className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-[#D4AF37]/40 bg-[#D4AF37]/10 px-2.5 py-1 font-[family-name:var(--font-mono)] text-[11px] text-[#D4AF37] transition-colors duration-150 hover:bg-[#D4AF37]/20 active:scale-[0.98]"
                            >
                              <Eye className="h-3 w-3" aria-hidden="true" />
                              Reveal (−{hint.cost})
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* Flag Submission Form */}
          <form onSubmit={handleSubmit} className="space-y-3 border-t border-[#242830] pt-5">
            <label
              htmlFor="seal-input"
              className="block font-[family-name:var(--font-heading)] text-xs tracking-[0.1em] uppercase text-[#85837B]"
            >
              {isSolved ? 'Seal Recorded' : 'Submit Intercepted Seal'}
            </label>

            <div className={`flex flex-col gap-2.5 sm:flex-row ${shaking ? 'animate-seal-shake' : ''}`}>
              <div className="relative flex-1">
                <KeyRound
                  className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#85837B]"
                  aria-hidden="true"
                />
                <input
                  ref={inputRef}
                  id="seal-input"
                  type="text"
                  value={flagInput}
                  onChange={(e) => {
                    setFlagInput(e.target.value);
                    if (feedback) setFeedback(null);
                  }}
                  placeholder={isSolved ? challenge.flag : 'MELLON{...}'}
                  autoComplete="off"
                  spellCheck={false}
                  className="w-full rounded-md border border-[#242830] bg-[#0B0C0E] py-2.5 pr-3.5 pl-9 font-[family-name:var(--font-mono)] text-sm text-[#EAE6DC] placeholder:text-[#85837B]/60 transition-colors duration-150 focus:border-[#D4AF37]/70 focus:outline-none"
                />
              </div>
              <button
                type="submit"
                className="cursor-pointer rounded-md border border-[#D4AF37]/60 bg-[#D4AF37]/15 px-5 py-2.5 font-[family-name:var(--font-heading)] text-xs font-semibold tracking-[0.12em] uppercase text-[#D4AF37] transition-colors duration-150 hover:bg-[#D4AF37]/25 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4AF37]"
              >
                Submit Seal
              </button>
            </div>

            {feedback && (
              <p
                role="status"
                aria-live="polite"
                className={`font-[family-name:var(--font-mono)] text-xs ${
                  feedback.tone === 'ember' ? 'text-[#E07A6D]' : 'text-[#D4AF37]'
                }`}
              >
                {feedback.text}
              </p>
            )}

            {isSolved && !feedback && (
              <p className="font-[family-name:var(--font-mono)] text-xs text-[#D4AF37]/90">
                Beacon lit. You may still enter phrases into this console.
              </p>
            )}
          </form>
        </div>
      </div>
    </div>
  );
}
