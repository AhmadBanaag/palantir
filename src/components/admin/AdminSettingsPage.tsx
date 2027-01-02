import { useRef } from 'react';
import { Download, Upload } from 'lucide-react';
import type { EventSettings, Fellowship } from '../../types/ctf';

interface AdminSettingsPageProps {
  settings: EventSettings;
  teams: Fellowship[];
  onUpdateSettings: (patch: Partial<EventSettings>) => void;
  onExportJson: () => string;
  onImportJson: (raw: string) => { ok: boolean; error?: string };
  onNotify: (title: string, detail?: string, tone?: 'gold' | 'ember' | 'neutral') => void;
}

export function AdminSettingsPage({
  settings,
  teams,
  onUpdateSettings,
  onExportJson,
  onImportJson,
  onNotify,
}: AdminSettingsPageProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const downloadFile = (filename: string, content: string, type: string) => {
    const blob = new Blob([content], { type });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const handleExportCsv = () => {
    const rows = [
      'rank,team,solved,first_seekers,last_solve,points',
      ...teams.map(
        (t, i) =>
          `${i + 1},"${t.name.replace(/"/g, '""')}",${t.solved},${t.firstLights},"${t.lastSolve}",${t.points}`
      ),
    ];
    downloadFile('rivendell-leaderboard.csv', rows.join('\n'), 'text/csv;charset=utf-8');
    onNotify('Exported CSV', 'rivendell-leaderboard.csv', 'neutral');
  };

  const handleExportJson = () => {
    downloadFile('rivendell-backup.json', onExportJson(), 'application/json;charset=utf-8');
    onNotify('Exported Backup', 'rivendell-backup.json', 'neutral');
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const res = onImportJson(String(reader.result ?? ''));
      if (res.ok) {
        onNotify('Imported', file.name, 'gold');
      } else {
        onNotify('Import Failed', res.error, 'ember');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="space-y-6">
      <div className="border-b border-[#242830] pb-5">
        <h1 className="font-[family-name:var(--font-display)] text-2xl tracking-[0.05em] text-[#EAE6DC]">
          Settings
        </h1>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Portal Availability */}
        <section className="space-y-4 rounded-lg border border-[#242830] bg-[#121418] p-5">
          <div className="flex items-center justify-between">
            <h2 className="font-[family-name:var(--font-heading)] text-xs tracking-[0.12em] uppercase text-[#EAE6DC]">
              Portal Status
            </h2>
            <label className="flex cursor-pointer items-center gap-2 font-[family-name:var(--font-mono)] text-xs text-[#D4AF37]">
              <input
                type="checkbox"
                checked={settings.siteUnavailable}
                onChange={(e) => onUpdateSettings({ siteUnavailable: e.target.checked })}
                className="accent-[#D4AF37]"
              />
              Offline Mode
            </label>
          </div>

          <div>
            <label className="mb-1 block font-[family-name:var(--font-mono)] text-[11px] uppercase text-[#85837B]">
              Offline Headline
            </label>
            <input
              type="text"
              value={settings.offlineHeadline}
              onChange={(e) => onUpdateSettings({ offlineHeadline: e.target.value })}
              className="w-full rounded-md border border-[#242830] bg-[#0B0C0E] px-3 py-2 text-sm text-[#EAE6DC] focus:border-[#D4AF37]/60 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block font-[family-name:var(--font-mono)] text-[11px] uppercase text-[#85837B]">
              Offline Message
            </label>
            <textarea
              rows={2}
              value={settings.offlineSubtext}
              onChange={(e) => onUpdateSettings({ offlineSubtext: e.target.value })}
              className="w-full rounded-md border border-[#242830] bg-[#0B0C0E] px-3 py-2 text-sm text-[#EAE6DC] focus:border-[#D4AF37]/60 focus:outline-none"
            />
          </div>
        </section>

        {/* Scoring & Rules */}
        <section className="space-y-4 rounded-lg border border-[#242830] bg-[#121418] p-5">
          <div className="flex items-center justify-between">
            <h2 className="font-[family-name:var(--font-heading)] text-xs tracking-[0.12em] uppercase text-[#EAE6DC]">
              Scoring &amp; Format
            </h2>
            <label className="flex cursor-pointer items-center gap-2 font-[family-name:var(--font-mono)] text-xs text-[#A09D94]">
              <input
                type="checkbox"
                checked={settings.leaderboardFrozen}
                onChange={(e) => onUpdateSettings({ leaderboardFrozen: e.target.checked })}
                className="accent-[#D4AF37]"
              />
              Freeze Board
            </label>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="mb-1 block font-[family-name:var(--font-mono)] text-[11px] uppercase text-[#85837B]">
                Flag Prefix
              </label>
              <input
                type="text"
                value={settings.flagPrefix}
                onChange={(e) => onUpdateSettings({ flagPrefix: e.target.value.toUpperCase() })}
                className="w-full rounded-md border border-[#242830] bg-[#0B0C0E] px-2.5 py-2 font-[family-name:var(--font-mono)] text-xs text-[#D4AF37] focus:border-[#D4AF37]/60 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block font-[family-name:var(--font-mono)] text-[11px] uppercase text-[#85837B]">
                Min Points
              </label>
              <input
                type="number"
                min={0}
                value={settings.minPointsAfterHints}
                onChange={(e) =>
                  onUpdateSettings({ minPointsAfterHints: Math.max(0, Number(e.target.value) || 0) })
                }
                className="w-full rounded-md border border-[#242830] bg-[#0B0C0E] px-2.5 py-2 font-[family-name:var(--font-mono)] text-xs tabular-nums text-[#EAE6DC] focus:border-[#D4AF37]/60 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block font-[family-name:var(--font-mono)] text-[11px] uppercase text-[#85837B]">
                1st Seeker +
              </label>
              <input
                type="number"
                min={0}
                value={settings.firstBloodBonus}
                onChange={(e) =>
                  onUpdateSettings({ firstBloodBonus: Math.max(0, Number(e.target.value) || 0) })
                }
                className="w-full rounded-md border border-[#242830] bg-[#0B0C0E] px-2.5 py-2 font-[family-name:var(--font-mono)] text-xs tabular-nums text-[#EAE6DC] focus:border-[#D4AF37]/60 focus:outline-none"
              />
            </div>
          </div>

          {/* Schedule */}
          <div className="grid grid-cols-1 gap-3 pt-1 sm:grid-cols-3">
            <div>
              <label className="mb-1 block font-[family-name:var(--font-mono)] text-[11px] uppercase text-[#85837B]">
                Start
              </label>
              <input
                type="datetime-local"
                value={settings.startTime}
                onChange={(e) => onUpdateSettings({ startTime: e.target.value })}
                className="w-full rounded-md border border-[#242830] bg-[#0B0C0E] px-2 py-1.5 font-[family-name:var(--font-mono)] text-[11px] text-[#EAE6DC]"
              />
            </div>
            <div>
              <label className="mb-1 block font-[family-name:var(--font-mono)] text-[11px] uppercase text-[#85837B]">
                Freeze
              </label>
              <input
                type="datetime-local"
                value={settings.freezeTime}
                onChange={(e) => onUpdateSettings({ freezeTime: e.target.value })}
                className="w-full rounded-md border border-[#242830] bg-[#0B0C0E] px-2 py-1.5 font-[family-name:var(--font-mono)] text-[11px] text-[#EAE6DC]"
              />
            </div>
            <div>
              <label className="mb-1 block font-[family-name:var(--font-mono)] text-[11px] uppercase text-[#85837B]">
                End
              </label>
              <input
                type="datetime-local"
                value={settings.endTime}
                onChange={(e) => onUpdateSettings({ endTime: e.target.value })}
                className="w-full rounded-md border border-[#242830] bg-[#0B0C0E] px-2 py-1.5 font-[family-name:var(--font-mono)] text-[11px] text-[#EAE6DC]"
              />
            </div>
          </div>
        </section>

        {/* Data Export / Import */}
        <section className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#242830] bg-[#121418] p-5 lg:col-span-2">
          <h2 className="font-[family-name:var(--font-heading)] text-xs tracking-[0.12em] uppercase text-[#EAE6DC]">
            Data Backup
          </h2>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-[#242830] bg-[#16191F] px-3 py-1.5 font-[family-name:var(--font-mono)] text-xs text-[#EAE6DC] hover:border-[#D4AF37]/40"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              Leaderboard CSV
            </button>

            <button
              type="button"
              onClick={handleExportJson}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-[#242830] bg-[#16191F] px-3 py-1.5 font-[family-name:var(--font-mono)] text-xs text-[#EAE6DC] hover:border-[#D4AF37]/40"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              Export JSON
            </button>

            <input
              ref={fileInputRef}
              type="file"
              accept="application/json"
              onChange={handleImportFile}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-[#D4AF37]/50 bg-[#D4AF37]/10 px-3 py-1.5 font-[family-name:var(--font-mono)] text-xs text-[#D4AF37] hover:bg-[#D4AF37]/20"
            >
              <Upload className="h-3.5 w-3.5" aria-hidden="true" />
              Import JSON
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
