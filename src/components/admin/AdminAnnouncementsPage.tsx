import { useState } from 'react';
import { Pin, Plus, Trash2 } from 'lucide-react';
import type {
  AnnouncementTag,
  BeaconEvent,
  OfficialAnnouncement,
} from '../../types/ctf';
import { formatClockNow } from '../../utils/ctfUtils';

interface AdminAnnouncementsPageProps {
  announcements: OfficialAnnouncement[];
  beacons: BeaconEvent[];
  showSolveFeed: boolean;
  onSaveAnnouncement: (item: OfficialAnnouncement) => void;
  onTogglePin: (id: string) => void;
  onDeleteAnnouncement: (id: string) => void;
  onDeleteBeacon: (id: string) => void;
  onToggleSolveFeed: (show: boolean) => void;
}

const TAGS: AnnouncementTag[] = ['Update', 'Clue', 'Errata', 'Schedule'];

export function AdminAnnouncementsPage({
  announcements,
  beacons,
  showSolveFeed,
  onSaveAnnouncement,
  onTogglePin,
  onDeleteAnnouncement,
  onDeleteBeacon,
  onToggleSolveFeed,
}: AdminAnnouncementsPageProps) {
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [tag, setTag] = useState<AnnouncementTag>('Update');
  const [pinned, setPinned] = useState(false);

  const handlePublish = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() && !body.trim()) return;
    onSaveAnnouncement({
      id: `ann-${Date.now()}`,
      title: title.trim() || tag,
      body: body.trim(),
      tag,
      pinned,
      timestamp: formatClockNow(),
    });
    setTitle('');
    setBody('');
    setPinned(false);
  };

  const sorted = [...announcements].sort((a, b) => Number(b.pinned) - Number(a.pinned));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#242830] pb-5">
        <h1 className="font-[family-name:var(--font-display)] text-2xl tracking-[0.05em] text-[#EAE6DC]">
          Announcements
        </h1>

        <label className="flex cursor-pointer items-center gap-2 font-[family-name:var(--font-mono)] text-xs text-[#A09D94]">
          <input
            type="checkbox"
            checked={showSolveFeed}
            onChange={(e) => onToggleSolveFeed(e.target.checked)}
            className="accent-[#D4AF37]"
          />
          Show Solve Feed
        </label>
      </div>

      {/* Composer */}
      <form
        onSubmit={handlePublish}
        className="space-y-3 rounded-lg border border-[#242830] bg-[#121418] p-4"
      >
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <input
            type="text"
            placeholder="Title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="rounded-md border border-[#242830] bg-[#0B0C0E] px-3 py-2 text-sm text-[#EAE6DC] placeholder:text-[#85837B] focus:border-[#D4AF37]/60 focus:outline-none sm:col-span-2"
          />
          <select
            aria-label="Announcement tag"
            value={tag}
            onChange={(e) => setTag(e.target.value as AnnouncementTag)}
            className="rounded-md border border-[#242830] bg-[#0B0C0E] px-3 py-2 font-[family-name:var(--font-mono)] text-xs text-[#EAE6DC] focus:border-[#D4AF37]/60 focus:outline-none"
          >
            {TAGS.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>

        <textarea
          rows={2}
          placeholder="Message..."
          value={body}
          onChange={(e) => setBody(e.target.value)}
          className="w-full rounded-md border border-[#242830] bg-[#0B0C0E] px-3 py-2 text-sm text-[#EAE6DC] placeholder:text-[#85837B] focus:border-[#D4AF37]/60 focus:outline-none"
        />

        <div className="flex items-center justify-between gap-3">
          <label className="flex cursor-pointer items-center gap-2 font-[family-name:var(--font-mono)] text-xs text-[#85837B]">
            <input
              type="checkbox"
              checked={pinned}
              onChange={(e) => setPinned(e.target.checked)}
              className="accent-[#D4AF37]"
            />
            Pin to top
          </label>

          <button
            type="submit"
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-[#D4AF37]/60 bg-[#D4AF37]/15 px-3.5 py-1.5 font-[family-name:var(--font-mono)] text-xs uppercase text-[#D4AF37] hover:bg-[#D4AF37]/25"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            Post
          </button>
        </div>
      </form>

      {/* Official Posts */}
      <div className="overflow-hidden rounded-lg border border-[#242830] bg-[#121418]">
        <div className="flex items-center justify-between border-b border-[#242830] bg-[#16191F] px-4 py-2.5 font-[family-name:var(--font-mono)] text-[11px] uppercase text-[#85837B]">
          <span>Published</span>
          <span className="tabular-nums">{sorted.length}</span>
        </div>

        {sorted.length === 0 ? (
          <div className="px-4 py-10 text-center font-[family-name:var(--font-mono)] text-xs text-[#85837B]">
            No announcements posted.
          </div>
        ) : (
          <div className="divide-y divide-[#242830]/70">
            {sorted.map((a) => (
              <div
                key={a.id}
                className={`flex items-start justify-between gap-4 px-4 py-3 ${
                  a.pinned ? 'border-l-2 border-l-[#D4AF37] bg-[#D4AF37]/[0.04]' : ''
                }`}
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-sm border border-[#242830] bg-[#16191F] px-1.5 py-0.5 font-[family-name:var(--font-mono)] text-[10px] uppercase text-[#D4AF37]">
                      {a.tag}
                    </span>
                    <span className="font-[family-name:var(--font-heading)] text-sm text-[#EAE6DC]">
                      {a.title}
                    </span>
                    <span className="font-[family-name:var(--font-mono)] text-[11px] tabular-nums text-[#85837B]">
                      {a.timestamp}
                    </span>
                  </div>
                  {a.body && <p className="mt-1 text-sm text-[#A09D94]">{a.body}</p>}
                </div>

                <div className="flex shrink-0 items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => onTogglePin(a.id)}
                    title={a.pinned ? 'Unpin' : 'Pin'}
                    aria-label={a.pinned ? 'Unpin announcement' : 'Pin announcement'}
                    className={`cursor-pointer rounded border p-1.5 ${
                      a.pinned
                        ? 'border-[#D4AF37]/50 text-[#D4AF37]'
                        : 'border-[#242830] text-[#85837B] hover:text-[#EAE6DC]'
                    }`}
                  >
                    <Pin className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteAnnouncement(a.id)}
                    title="Delete"
                    aria-label="Delete announcement"
                    className="cursor-pointer rounded border border-[#242830] p-1.5 text-[#85837B] hover:border-[#C44536]/50 hover:text-[#E07A6D]"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Solve Feed Moderation */}
      {beacons.length > 0 && (
        <div className="overflow-hidden rounded-lg border border-[#242830] bg-[#121418]">
          <div className="flex items-center justify-between border-b border-[#242830] bg-[#16191F] px-4 py-2.5 font-[family-name:var(--font-mono)] text-[11px] uppercase text-[#85837B]">
            <span>Solve Feed</span>
            <span className="tabular-nums">{beacons.length}</span>
          </div>
          <div className="divide-y divide-[#242830]/70 font-[family-name:var(--font-mono)] text-xs">
            {beacons.map((b) => (
              <div key={b.id} className="flex items-center justify-between gap-3 px-4 py-2.5">
                <div className="truncate">
                  <span className="text-[#85837B]">[{b.timestamp}]</span>{' '}
                  <span className="text-[#EAE6DC]">{b.fellowship}</span>{' '}
                  <span className="text-[#85837B]">→</span>{' '}
                  <span className="text-[#A09D94]">{b.challengeTitle}</span>
                </div>
                <button
                  type="button"
                  onClick={() => onDeleteBeacon(b.id)}
                  title="Remove"
                  aria-label="Remove feed entry"
                  className="cursor-pointer rounded border border-[#242830] p-1 text-[#85837B] hover:border-[#C44536]/50 hover:text-[#E07A6D]"
                >
                  <Trash2 className="h-3 w-3" aria-hidden="true" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
