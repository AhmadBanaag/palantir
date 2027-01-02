interface UnavailableViewProps {
  headline?: string;
  subtext?: string;
  onOpenLogin?: () => void;
}

export function UnavailableView({
  headline = 'Rivendell is currently offline.',
  subtext = 'Return from time to time, traveler, for the portal may reveal itself at any moment.',
  onOpenLogin,
}: UnavailableViewProps) {
  return (
    <div className="relative flex min-h-screen flex-col bg-[#0B0C0E] text-[#EAE6DC]">
      {/* Subtle radial vignette & faint film-grain texture overlays */}
      <div
        aria-hidden="true"
        className="obsidian-vignette pointer-events-none fixed inset-0 z-0"
      />
      <div
        aria-hidden="true"
        className="film-grain pointer-events-none fixed inset-0 z-0"
      />

      <div className="relative z-10 flex min-h-screen flex-col">
        {/* Minimal Brand Header */}
        <header className="border-b border-[#242830] bg-[#0B0C0E]">
          <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-5 py-4 sm:px-8">
            <span className="font-[family-name:var(--font-display)] text-xl tracking-[0.14em] text-[#EAE6DC] sm:text-[22px]">
              Rivendell
            </span>

            {onOpenLogin && (
              <button
                type="button"
                onClick={onOpenLogin}
                className="cursor-pointer rounded-md border border-[#242830] bg-[#121418] px-3.5 py-1.5 font-[family-name:var(--font-mono)] text-xs tracking-wider uppercase text-[#A09D94] hover:border-[#D4AF37]/50 hover:text-[#D4AF37] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4AF37]"
              >
                Login
              </button>
            )}
          </div>
        </header>

        {/* Main Notice */}
        <main className="mx-auto flex w-full max-w-5xl flex-1 items-center px-5 py-16 sm:px-8">
          <section aria-labelledby="unavailable-heading" className="w-full max-w-3xl">
            <h1
              id="unavailable-heading"
              className="mb-5 font-[family-name:var(--font-display)] text-3xl leading-tight tracking-[0.04em] text-[#EAE6DC] sm:text-5xl"
            >
              {headline}
            </h1>

            <p className="max-w-prose text-lg leading-relaxed text-[#A09D94]">
              {subtext}
            </p>
          </section>
        </main>

        {/* Footer */}
        <footer className="border-t border-[#242830]/70 bg-[#0B0C0E]/90">
          <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-5 py-4 font-[family-name:var(--font-mono)] text-[11px] text-[#85837B] sm:px-8">
            <span>RIVENDELL</span>
            <span>@ 2026 Baden - Powell Society</span>
          </div>
        </footer>
      </div>
    </div>
  );
}
