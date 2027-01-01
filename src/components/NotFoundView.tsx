import { useState } from 'react';
import { ArrowLeft } from 'lucide-react';

interface NotFoundViewProps {
  onReturnProblems: () => void;
  onUnlockSecret: () => void;
  secretUnlocked: boolean;
}

export function NotFoundView({
  onReturnProblems,
  onUnlockSecret,
  secretUnlocked,
}: NotFoundViewProps) {
  const [whisperRevealed, setWhisperRevealed] = useState(false);

  const handleWanderClick = () => {
    setWhisperRevealed(true);
    if (!secretUnlocked) {
      onUnlockSecret();
    }
  };

  return (
    <section
      aria-labelledby="lost-heading"
      className="mx-auto flex min-h-[68vh] max-w-2xl flex-col items-center justify-center px-4 py-16 text-center"
    >
      <p className="mb-3 font-[family-name:var(--font-mono)] text-[11px] tracking-[0.26em] uppercase text-[#85837B]">
        SIGNAL 404 · UNCHARTED STONE
      </p>

      <h1
        id="lost-heading"
        className="mb-4 font-[family-name:var(--font-display)] text-2xl tracking-[0.06em] text-[#EAE6DC] sm:text-3xl"
      >
        Not all those who{' '}
        <button
          type="button"
          onClick={handleWanderClick}
          className="cursor-pointer border-b border-[#D4AF37]/30 text-[#EAE6DC] transition-colors duration-150 hover:border-[#D4AF37] hover:text-[#D4AF37] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D4AF37]"
          title="Look closer"
        >
          wander
        </button>{' '}
        are lost…
      </h1>

      <p className="mb-8 max-w-md text-[17px] text-[#85837B]">
        This seeing-stone holds no active coordinate. The glass reflects only dust and distant
        starlight.
      </p>

      {whisperRevealed && (
        <div className="mb-8 rounded-lg border border-[#D4AF37]/35 bg-[#121418] px-5 py-3.5 font-[family-name:var(--font-mono)] text-xs text-[#D4AF37]">
          [ECHO] Pedo mellon a minno — "The West Gate" now listens beneath Moria.
        </div>
      )}

      <button
        type="button"
        onClick={onReturnProblems}
        className="inline-flex cursor-pointer items-center gap-2 rounded-md border border-[#242830] bg-[#121418] px-4 py-2 font-[family-name:var(--font-heading)] text-xs tracking-[0.12em] uppercase text-[#EAE6DC] transition-colors duration-150 hover:border-[#D4AF37]/50 hover:text-[#D4AF37] active:scale-[0.98]"
      >
        <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
        Return to Problems
      </button>
    </section>
  );
}
