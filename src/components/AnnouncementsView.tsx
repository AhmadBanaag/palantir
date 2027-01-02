import { useMemo, useState } from 'react';
import { Flame, Pin, Radio } from 'lucide-react';
import type { BeaconEvent, OfficialAnnouncement } from '../types/ctf';

interface AnnouncementsViewProps {
  beacons: BeaconEvent[];
  announcements?: OfficialAnnouncement[];
  showSolveFeed?: boolean;
}

type FeedFilter = 'all' | 'first_light' | 'player';

export function AnnouncementsView({
  beacons,
  announcements = [],
  showSolveFeed = true,
}: AnnouncementsViewProps) {
  const [filter, setFilter] = useState<FeedFilter>('all');

  const sortedAnnouncements = useMemo(
    () => [...announcements].sort((a, b) => Number(b.pinned) - Number(a.pinned)),
    [announcements]
  );

  const filtered = useMemo(() => {
    if (filter === 'first_light') return beacons.filter((b) => b.isFirstLight);
    if (filter === 'player') return beacons.filter((b) => b.isPlayer);
    return beacons;
  }, [beacons, filter]);

  return (
    <section aria-labelledby="beacons-heading" className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-10">
      <div className="mb-8 flex flex-col justify-between gap-4 border-b border-[#242830] pb-6 sm:flex-row sm:items-end">
        <div>
          <p className="mb-1.5 font-[family-name:var(--font-mono)] text-[11px] tracking-[0.2em] uppercase text-[#85837B]">
            Live Updates · Solve Feed
          </p>
          <h1
            id="beacons-heading"
            className="font-[family-name:var(--font-display)] text-2xl tracking-[0.06em] text-[#EAE6DC] sm:text-3xl"
          >
            Announcements
          </h1>
        </div>

        {/* Filter Buttons */}
        <div className="flex items-center gap-2" role="tablist" aria-label="Filter announcements">
          {(
            [
              { id: 'all', label: 'All Activity' },
              { id: 'first_light', label: 'First Seeker' },
              { id: 'player', label: 'Your Team' },
            ] as const
          ).map((tab) => {
            const active = filter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setFilter(tab.id)}
                className={`cursor-pointer rounded-md border px-3 py-1.5 font-[family-name:var(--font-mono)] text-[11px] tracking-wider uppercase transition-colors duration-150 ${
                  active
                    ? 'border-[#D4AF37]/60 bg-[#D4AF37]/10 text-[#D4AF37]'
                    : 'border-[#242830] bg-[#121418] text-[#85837B] hover:text-[#EAE6DC]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Official Organizer Announcements */}
      {sortedAnnouncements.length > 0 && (
        <div className="mb-6 space-y-3">
          {sortedAnnouncements.map((item) => (
            <article
              key={item.id}
              className={`rounded-lg border bg-[#121418] p-4 ${
                item.pinned
                  ? 'border-[#D4AF37]/40 border-l-2 border-l-[#D4AF37]'
                  : 'border-[#242830]'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="rounded-sm border border-[#242830] bg-[#16191F] px-1.5 py-0.5 font-[family-name:var(--font-mono)] text-[10px] uppercase text-[#D4AF37]">
                    {item.tag}
                  </span>
                  <h2 className="font-[family-name:var(--font-heading)] text-base text-[#EAE6DC]">
                    {item.title}
                  </h2>
                  {item.pinned && (
                    <Pin className="h-3.5 w-3.5 text-[#D4AF37]" aria-label="Pinned" />
                  )}
                </div>
                <span className="font-[family-name:var(--font-mono)] text-[11px] tabular-nums text-[#85837B]">
                  {item.timestamp}
                </span>
              </div>
              {item.body && (
                <p className="mt-2 max-w-prose text-[16px] text-[#A09D94]">{item.body}</p>
              )}
            </article>
          ))}
        </div>
      )}

      {/* Terminal Container */}
      {showSolveFeed && (
      <div className="overflow-hidden rounded-lg border border-[#242830] bg-[#121418]">
        {/* Terminal Bar */}
        <div className="flex items-center justify-between border-b border-[#242830] bg-[#16191F] px-4 py-2.5 font-[family-name:var(--font-mono)] text-[11px] text-[#85837B]">
          <div className="flex items-center gap-2">
            <Radio className="h-3.5 w-3.5 text-[#D4AF37]" aria-hidden="true" />
            <span>rivendell://activity/feed</span>
          </div>
          <span className="tabular-nums">{filtered.length} entries</span>
        </div>

        {/* Log Lines */}
        <div className="divide-y divide-[#242830]/60 font-[family-name:var(--font-mono)] text-[13px] leading-relaxed">
          {filtered.length === 0 ? (
            <div className="px-5 py-10 text-center text-[#85837B]">
              No announcements or activity recorded yet.
            </div>
          ) : (
            filtered.map((event) => {
              const isGold = Boolean(event.isFirstLight || event.kind === 'secret');
              return (
                <div
                  key={event.id}
                  className={`flex flex-col gap-1.5 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-5 ${
                    isGold
                      ? 'border-l-2 border-l-[#D4AF37] bg-[#D4AF37]/[0.04]'
                      : 'border-l-2 border-l-transparent'
                  }`}
                >
                  <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
                    <span className="tabular-nums text-[#85837B]">[{event.timestamp}]</span>
                    <span
                      className={
                        event.isPlayer
                          ? 'font-semibold text-[#D4AF37]'
                          : 'font-medium text-[#EAE6DC]'
                      }
                    >
                      {event.fellowship}
                    </span>

                    {event.kind === 'secret' && event.message ? (
                      <span className="text-[#D4AF37]/90">{event.message}</span>
                    ) : (
                      <>
                        <span className="text-[#85837B]">solved</span>
                        <span className="text-[#EAE6DC]">"{event.challengeTitle}"</span>
                        <span className="tabular-nums text-[#D4AF37]">(+{event.points} pts)</span>
                      </>
                    )}
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    <span className="text-[11px] uppercase tracking-wider text-[#85837B]">
                      {event.region}
                    </span>
                    {event.isFirstLight && (
                      <span className="inline-flex items-center gap-1 rounded-sm border border-[#D4AF37]/40 bg-[#D4AF37]/12 px-1.5 py-0.5 text-[10px] tracking-wider uppercase text-[#D4AF37]">
                        <Flame className="h-2.5 w-2.5" aria-hidden="true" />
                        First Seeker
                      </span>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
      )}
    </section>
  );
}
