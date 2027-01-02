import type { ReactNode } from 'react';
import {
  ExternalLink,
  FileCode2,
  LayoutDashboard,
  LogOut,
  Megaphone,
  ScrollText,
  Settings,
  Users,
} from 'lucide-react';
import type { AdminTab } from '../../types/ctf';

interface AdminLayoutProps {
  activeTab: AdminTab;
  onSelectTab: (tab: AdminTab) => void;
  onExitAdmin: () => void;
  onSignOut: () => void;
  siteUnavailable: boolean;
  leaderboardFrozen: boolean;
  children: ReactNode;
}

const ADMIN_NAV: { id: AdminTab; label: string; icon: typeof LayoutDashboard }[] = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'problems', label: 'Problems', icon: FileCode2 },
  { id: 'teams', label: 'Teams', icon: Users },
  { id: 'submissions', label: 'Submissions', icon: ScrollText },
  { id: 'announcements', label: 'Announcements', icon: Megaphone },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export function AdminLayout({
  activeTab,
  onSelectTab,
  onExitAdmin,
  onSignOut,
  siteUnavailable,
  leaderboardFrozen,
  children,
}: AdminLayoutProps) {
  const statusLabel = siteUnavailable
    ? 'Offline'
    : leaderboardFrozen
      ? 'Frozen'
      : 'Live';

  const statusTone = siteUnavailable
    ? 'border-[#C44536]/40 bg-[#C44536]/10 text-[#E07A6D]'
    : leaderboardFrozen
      ? 'border-[#D4AF37]/40 bg-[#D4AF37]/10 text-[#D4AF37]'
      : 'border-emerald-500/35 bg-emerald-500/10 text-emerald-400';

  const dotColor = siteUnavailable
    ? 'bg-[#C44536]'
    : leaderboardFrozen
      ? 'bg-[#D4AF37]'
      : 'bg-emerald-400';

  return (
    <div className="relative flex min-h-screen bg-[#0B0C0E] text-[#EAE6DC]">
      <div aria-hidden="true" className="obsidian-vignette pointer-events-none fixed inset-0 z-0" />
      <div aria-hidden="true" className="film-grain pointer-events-none fixed inset-0 z-0" />

      {/* Desktop Sidebar */}
      <aside className="relative z-20 hidden w-60 shrink-0 flex-col border-r border-[#242830] bg-[#0E1014] md:flex">
        <div className="flex items-center justify-between border-b border-[#242830] px-5 py-4">
          <div className="flex items-baseline gap-2">
            <span className="font-[family-name:var(--font-display)] text-lg tracking-[0.12em] text-[#EAE6DC]">
              Rivendell
            </span>
            <span className="font-[family-name:var(--font-mono)] text-[10px] tracking-[0.14em] uppercase text-[#D4AF37]">
              Admin
            </span>
          </div>
        </div>

        <nav aria-label="Admin navigation" className="flex-1 space-y-1 p-3">
          {ADMIN_NAV.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                aria-current={active ? 'page' : undefined}
                className={`flex w-full cursor-pointer items-center gap-3 rounded-md px-3 py-2 text-left font-[family-name:var(--font-mono)] text-xs tracking-wider uppercase focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4AF37] ${active
                  ? 'border border-[#D4AF37]/35 bg-[#D4AF37]/10 text-[#D4AF37]'
                  : 'border border-transparent text-[#85837B] hover:bg-[#16191F] hover:text-[#EAE6DC]'
                  }`}
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="space-y-2.5 border-t border-[#242830] p-3">
          <div
            className={`flex items-center justify-between rounded-md border px-3 py-1.5 font-[family-name:var(--font-mono)] text-[11px] tracking-wider uppercase ${statusTone}`}
          >
            <span>Rivendell</span>
            <span className="inline-flex items-center gap-1.5">
              <span className={`h-1.5 w-1.5 rounded-full`} aria-hidden="true" />
              {statusLabel}
            </span>
          </div>

          <button
            type="button"
            onClick={onExitAdmin}
            className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-md border border-[#242830] bg-[#121418] px-3 py-2 font-[family-name:var(--font-mono)] text-[11px] tracking-wider uppercase text-[#85837B] hover:border-[#D4AF37]/40 hover:text-[#EAE6DC]"
          >
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            Player View
          </button>

          <button
            type="button"
            onClick={onSignOut}
            className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-md border border-[#242830] bg-[#0B0C0E] px-3 py-2 font-[family-name:var(--font-mono)] text-[11px] tracking-wider uppercase text-[#85837B] hover:border-[#C44536]/50 hover:text-[#E07A6D]"
          >
            <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="relative z-10 flex min-w-0 flex-1 flex-col">
        {/* Mobile Header */}
        <header className="sticky top-0 z-30 border-b border-[#242830] bg-[#0B0C0E] md:hidden">
          <div className="flex items-center justify-between px-4 py-3">
            <div className="flex items-baseline gap-2">
              <span className="font-[family-name:var(--font-display)] text-lg tracking-[0.12em] text-[#EAE6DC]">
                Rivendell
              </span>
              <span className="font-[family-name:var(--font-mono)] text-[10px] tracking-[0.14em] uppercase text-[#D4AF37]">
                Admin
              </span>
            </div>

            <div className="flex items-center gap-2">
              <span
                className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 font-[family-name:var(--font-mono)] text-[10px] tracking-wider uppercase ${statusTone}`}
              >
                <span className={`h-1.5 w-1.5 rounded-full ${dotColor}`} aria-hidden="true" />
                {statusLabel}
              </span>
              <button
                type="button"
                onClick={onExitAdmin}
                aria-label="Open Player View"
                className="cursor-pointer rounded-md border border-[#242830] bg-[#121418] p-1.5 text-[#85837B] hover:text-[#EAE6DC]"
              >
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={onSignOut}
                aria-label="Sign Out"
                className="cursor-pointer rounded-md border border-[#242830] bg-[#121418] p-1.5 text-[#85837B] hover:text-[#E07A6D]"
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>

          <nav
            aria-label="Mobile admin navigation"
            className="flex gap-1 overflow-x-auto border-t border-[#242830]/80 px-2 py-1.5"
          >
            {ADMIN_NAV.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectTab(item.id)}
                  aria-current={active ? 'page' : undefined}
                  className={`shrink-0 cursor-pointer rounded-md px-3 py-1.5 font-[family-name:var(--font-mono)] text-[11px] tracking-wider uppercase ${active ? 'bg-[#D4AF37]/12 text-[#D4AF37]' : 'text-[#85837B]'
                    }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-8 sm:py-8">
          {children}
        </main>
      </div>
    </div>
  );
}
