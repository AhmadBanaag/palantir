import { useEffect, useState } from 'react';
import type { ViewTab } from '../types/ctf';

interface NavbarProps {
  activeTab: ViewTab;
  onSelectTab: (tab: ViewTab) => void;
  totalScore: number;
  playerRank: number;
}

const NAV_TABS: { id: Exclude<ViewTab, 'lost'>; label: string }[] = [
  { id: 'realms', label: 'Problems' },
  { id: 'fellowships', label: 'Leaderboards' },
  { id: 'beacons', label: 'Announcements' },
  { id: 'chronicle', label: 'Profile' },
];

export function Navbar({ activeTab, onSelectTab, totalScore, playerRank }: NavbarProps) {
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const id = window.setInterval(() => {
      setTick((t) => (t + 1) % 60);
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  const reckoningSec = String(tick).padStart(2, '0');

  return (
    <header className="sticky top-0 z-40 border-b border-[#242830] bg-[#0B0C0E]">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        {/* Brand */}
        <button
          type="button"
          onClick={() => onSelectTab('realms')}
          className="group flex cursor-pointer items-center gap-3 rounded-md py-1 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4AF37]"
          aria-label="Rivendell — return to Problems"
        >
          <svg
            width="28"
            height="28"
            viewBox="0 0 32 32"
            fill="none"
            aria-hidden="true"
            className="shrink-0 text-[#D4AF37] transition-opacity duration-150 group-hover:opacity-90"
          >
            {/* Outer geometric ring */}
            <circle cx="16" cy="16" r="13" stroke="currentColor" strokeWidth="1.5" />
            {/* Inner subtle ring */}
            <circle
              cx="16"
              cy="16"
              r="9.5"
              stroke="currentColor"
              strokeWidth="0.85"
              strokeOpacity="0.45"
            />
            {/* Minimalist almond / palantir eye slit */}
            <path
              d="M7.5 16C10.2 12.2 13 11 16 11C19 11 21.8 12.2 24.5 16C21.8 19.8 19 21 16 21C13 21 10.2 19.8 7.5 16Z"
              stroke="currentColor"
              strokeWidth="1.2"
            />
            <circle cx="16" cy="16" r="2.2" fill="currentColor" />
          </svg>
          <span className="font-[family-name:var(--font-display)] text-xl tracking-[0.14em] text-[#EAE6DC] sm:text-[22px]">
            Rivendell
          </span>
        </button>

        {/* Center Tabs — Desktop */}
        <nav aria-label="Primary navigation" className="hidden items-center gap-1 md:flex">
          {NAV_TABS.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onSelectTab(tab.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`relative cursor-pointer rounded-md px-3.5 py-2 font-[family-name:var(--font-heading)] text-[13px] tracking-[0.12em] uppercase transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4AF37] ${
                  isActive
                    ? 'text-[#D4AF37]'
                    : 'text-[#85837B] hover:text-[#EAE6DC]'
                }`}
              >
                {tab.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-3 -bottom-[13px] h-[2px] bg-[#D4AF37]"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Right Score Badge & Reckoning Status */}
        <div className="flex items-center gap-3">
          <div
            className="hidden items-center gap-2 rounded-md border border-[#242830] bg-[#121418] px-2.5 py-1 font-[family-name:var(--font-mono)] text-[11px] tracking-wider text-[#85837B] lg:flex"
            title="Third Age Reckoning — Signal Receiver Active"
          >
            <span
              className="beacon-dot inline-block h-1.5 w-1.5 rounded-full bg-[#D4AF37]"
              aria-hidden="true"
            />
            <span className="tabular-nums text-[#EAE6DC]/85">
              T.A. 3018 · ACTIVE
            </span>
            <span className="tabular-nums text-[#85837B]/75">:{reckoningSec}</span>
          </div>

          <button
            type="button"
            onClick={() => onSelectTab('fellowships')}
            className="flex cursor-pointer items-center gap-2.5 rounded-md border border-[#242830] bg-[#121418] px-3 py-1.5 transition-colors duration-150 hover:border-[#D4AF37]/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4AF37]"
            title="View Leaderboards"
          >
            <span className="font-[family-name:var(--font-mono)] text-[11px] tracking-wider text-[#85837B]">
              #{playerRank}
            </span>
            <span className="h-3 w-px bg-[#242830]" aria-hidden="true" />
            <span className="font-[family-name:var(--font-mono)] text-xs font-medium tabular-nums text-[#D4AF37]">
              {totalScore} <span className="text-[#85837B]">LORE</span>
            </span>
          </button>
        </div>
      </div>

      {/* Mobile Navigation Tabs */}
      <nav
        aria-label="Mobile navigation"
        className="flex items-center justify-between border-t border-[#242830]/80 px-2 py-1 md:hidden"
      >
        {NAV_TABS.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onSelectTab(tab.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`flex-1 cursor-pointer rounded-md py-2 text-center font-[family-name:var(--font-heading)] text-[11px] tracking-[0.1em] uppercase transition-colors duration-150 ${
                isActive ? 'bg-[#121418] text-[#D4AF37]' : 'text-[#85837B]'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </nav>
    </header>
  );
}
