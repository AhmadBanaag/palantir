import { ArrowLeft } from 'lucide-react';

interface NotFoundViewProps {
  onReturnProblems: () => void;
  onUnlockSecret: () => void;
  secretUnlocked: boolean;
}

export function NotFoundView({ onReturnProblems }: NotFoundViewProps) {
  return (
    <section
      aria-labelledby="lost-heading"
      className="mx-auto flex min-h-[68vh] max-w-2xl flex-col items-center justify-center px-4 py-16 text-center"
    >
      <p className="mb-3 font-[family-name:var(--font-mono)] text-[11px] tracking-[0.26em] uppercase text-[#85837B]">
        ERROR 404 · PAGE NOT FOUND
      </p>

      <h1
        id="lost-heading"
        className="mb-4 font-[family-name:var(--font-display)] text-2xl tracking-[0.06em] text-[#EAE6DC] sm:text-3xl"
      >
        Page not found
      </h1>

      <p className="mb-8 max-w-md text-[17px] text-[#85837B]">
        The page you are looking for doesn’t exist or has been moved.
      </p>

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
