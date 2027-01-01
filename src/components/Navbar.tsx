import type { ViewTab } from '../types/ctf';

interface NavbarProps {
  activeTab: ViewTab;
  onSelectTab: (tab: ViewTab) => void;
}

const NAV_TABS: { id: Exclude<ViewTab, 'not-found'>; label: string }[] = [
  { id: 'problems', label: 'Problems' },
  { id: 'leaderboards', label: 'Leaderboards' },
  { id: 'announcements', label: 'Announcements' },
  { id: 'profile', label: 'Profile' },
];

export function Navbar({ activeTab, onSelectTab }: NavbarProps) {

  return (
    <header className="sticky top-0 z-40 border-b border-[#242830] bg-[#0B0C0E]">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        {/* Brand */}
        <button
          type="button"
          onClick={() => onSelectTab('problems')}
          className="group flex cursor-pointer items-center rounded-md py-1 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4AF37]"
          aria-label="Rivendell — return to Problems"
        >
          <span className="font-[family-name:var(--font-display)] text-xl tracking-[0.14em] text-[#EAE6DC] sm:text-[22px]">
            Rivendell
          </span>
        </button>

        {/* Navigation Tabs — Desktop */}
        <nav aria-label="Primary navigation" className="hidden items-center gap-1 md:flex">
          {NAV_TABS.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onSelectTab(tab.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`relative cursor-pointer rounded-md px-3.5 py-2 font-[family-name:var(--font-heading)] text-[13px] tracking-[0.12em] uppercase transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4AF37] ${isActive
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
              className={`flex-1 cursor-pointer rounded-md py-2 text-center font-[family-name:var(--font-heading)] text-[11px] tracking-[0.1em] uppercase transition-colors duration-150 ${isActive ? 'bg-[#121418] text-[#D4AF37]' : 'text-[#85837B]'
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
