import { useState } from 'react';
import { Flame } from 'lucide-react';
import { CHART_TIME_LABELS } from '../data/leaderboards';
import type { Fellowship } from '../types/ctf';

interface LeaderboardsViewProps {
  fellowships: Fellowship[];
}

const SERIES_COLORS = [
  '#D4AF37', // Gold
  '#B8BDC7', // Silver
  '#4E8A8B', // Muted Teal
  '#C44536', // Ember
];

export function LeaderboardsView({ fellowships }: LeaderboardsViewProps) {
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  // Top 3 + Your Fellowship (deduped, up to 4 series for clean chart readability)
  const chartSeries: Fellowship[] = [];
  for (const f of fellowships) {
    if (chartSeries.length < 3) {
      chartSeries.push(f);
    }
  }
  const player = fellowships.find((f) => f.isCurrentPlayer);
  if (player && !chartSeries.some((s) => s.id === player.id)) {
    chartSeries.push(player);
  }

  const maxPoints = Math.max(
    3000,
    ...chartSeries.flatMap((s) => s.history)
  );
  const yCeiling = Math.ceil(maxPoints / 500) * 500;

  // SVG dimensions
  const width = 820;
  const height = 240;
  const padL = 52;
  const padR = 20;
  const padT = 18;
  const padB = 34;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;

  const getX = (i: number) =>
    padL + (i / (CHART_TIME_LABELS.length - 1)) * plotW;
  const getY = (val: number) =>
    padT + plotH - (val / yCeiling) * plotH;

  const yTicks = [0, 0.25, 0.5, 0.75, 1].map((r) => Math.round(yCeiling * r));

  return (
    <section aria-labelledby="fellowships-heading" className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <div className="mb-8 border-b border-[#242830] pb-6">
        <p className="mb-1.5 font-[family-name:var(--font-mono)] text-[11px] tracking-[0.2em] uppercase text-[#85837B]">
          Council Standings · Cumulative Lore
        </p>
        <h1
          id="fellowships-heading"
          className="font-[family-name:var(--font-display)] text-2xl tracking-[0.06em] text-[#EAE6DC] sm:text-3xl"
        >
          Leaderboards
        </h1>
      </div>

      {/* Multi-line Cumulative Score Chart */}
      <div className="mb-8 rounded-lg border border-[#242830] bg-[#121418] p-4 sm:p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-[family-name:var(--font-heading)] text-sm tracking-[0.1em] uppercase text-[#EAE6DC]">
            Lore Progression Over Time
          </h2>
          <div className="flex flex-wrap items-center gap-4">
            {chartSeries.map((series, idx) => (
              <div
                key={series.id}
                className="flex items-center gap-2 font-[family-name:var(--font-mono)] text-[11px]"
              >
                <span
                  className="inline-block h-[2px] w-4"
                  style={{ backgroundColor: SERIES_COLORS[idx % SERIES_COLORS.length] }}
                  aria-hidden="true"
                />
                <span
                  className={
                    series.isCurrentPlayer ? 'font-medium text-[#D4AF37]' : 'text-[#85837B]'
                  }
                >
                  {series.name}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="relative w-full overflow-x-auto">
          <svg
            viewBox={`0 0 ${width} ${height}`}
            className="h-auto w-full min-w-[520px]"
            role="img"
            aria-label="Multi-line cumulative lore progression chart for top fellowships"
            onMouseLeave={() => setHoverIdx(null)}
          >
            {/* Horizontal grid lines & Y labels */}
            {yTicks.map((tick) => {
              const y = getY(tick);
              return (
                <g key={tick}>
                  <line
                    x1={padL}
                    x2={width - padR}
                    y1={y}
                    y2={y}
                    stroke="#242830"
                    strokeWidth="1"
                    strokeDasharray={tick === 0 ? undefined : '3 4'}
                  />
                  <text
                    x={padL - 10}
                    y={y + 4}
                    textAnchor="end"
                    fill="#85837B"
                    fontSize="10"
                    fontFamily="var(--font-mono)"
                  >
                    {tick}
                  </text>
                </g>
              );
            })}

            {/* X axis labels */}
            {CHART_TIME_LABELS.map((label, i) => (
              <text
                key={label}
                x={getX(i)}
                y={height - 10}
                textAnchor="middle"
                fill="#85837B"
                fontSize="10"
                fontFamily="var(--font-mono)"
              >
                {label}
              </text>
            ))}

            {/* Hover vertical guide */}
            {hoverIdx !== null && (
              <line
                x1={getX(hoverIdx)}
                x2={getX(hoverIdx)}
                y1={padT}
                y2={padT + plotH}
                stroke="#D4AF37"
                strokeOpacity="0.35"
                strokeWidth="1"
              />
            )}

            {/* Series lines */}
            {chartSeries.map((series, sIdx) => {
              const color = SERIES_COLORS[sIdx % SERIES_COLORS.length];
              const points = series.history
                .map((val, i) => `${getX(i)},${getY(val)}`)
                .join(' ');
              return (
                <g key={series.id}>
                  <polyline
                    fill="none"
                    stroke={color}
                    strokeWidth={series.isCurrentPlayer ? '2.2' : '1.6'}
                    strokeOpacity={series.isCurrentPlayer ? '1' : '0.88'}
                    points={points}
                  />
                  {series.history.map((val, i) => (
                    <circle
                      key={`${series.id}-${i}`}
                      cx={getX(i)}
                      cy={getY(val)}
                      r={hoverIdx === i ? 3.8 : 2.2}
                      fill="#0B0C0E"
                      stroke={color}
                      strokeWidth="1.6"
                    />
                  ))}
                </g>
              );
            })}

            {/* Invisible hover columns */}
            {CHART_TIME_LABELS.map((label, i) => {
              const colW = plotW / (CHART_TIME_LABELS.length - 1);
              return (
                <rect
                  key={`hit-${label}`}
                  x={Math.max(padL, getX(i) - colW / 2)}
                  y={padT}
                  width={colW}
                  height={plotH}
                  fill="transparent"
                  onMouseEnter={() => setHoverIdx(i)}
                />
              );
            })}
          </svg>

          {/* Compact Readout Bar on Hover */}
          <div className="mt-2 flex min-h-[24px] flex-wrap items-center gap-x-5 gap-y-1 border-t border-[#242830]/60 pt-2 font-[family-name:var(--font-mono)] text-[11px] text-[#85837B]">
            {hoverIdx !== null ? (
              <>
                <span className="text-[#EAE6DC]">T+{CHART_TIME_LABELS[hoverIdx]}</span>
                {chartSeries.map((s, idx) => (
                  <span key={s.id} className="tabular-nums">
                    <span
                      className="mr-1.5 inline-block h-1.5 w-1.5 rounded-full"
                      style={{ backgroundColor: SERIES_COLORS[idx % SERIES_COLORS.length] }}
                    />
                    {s.name}:{' '}
                    <strong className="text-[#EAE6DC]">{s.history[hoverIdx]}</strong>
                  </span>
                ))}
              </>
            ) : (
              <span>Hover across the timeline to inspect cumulative lore snapshots.</span>
            )}
          </div>
        </div>
      </div>

      {/* Rank Table */}
      <div className="overflow-x-auto rounded-lg border border-[#242830] bg-[#121418]">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="border-b border-[#242830] bg-[#16191F] font-[family-name:var(--font-mono)] text-[11px] tracking-[0.12em] uppercase text-[#85837B]">
              <th className="px-4 py-3.5 font-medium">Rank</th>
              <th className="px-4 py-3.5 font-medium">Fellowship</th>
              <th className="px-4 py-3.5 font-medium">Solved</th>
              <th className="px-4 py-3.5 font-medium">First Light</th>
              <th className="px-4 py-3.5 font-medium">Last Solve</th>
              <th className="px-4 py-3.5 text-right font-medium">Lore</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#242830]/80">
            {fellowships.map((f, index) => {
              const rank = index + 1;
              return (
                <tr
                  key={f.id}
                  className={`transition-colors duration-150 ${
                    f.isCurrentPlayer
                      ? 'bg-[#D4AF37]/[0.07] text-[#EAE6DC]'
                      : 'hover:bg-[#16191F]/70'
                  }`}
                >
                  <td className="px-4 py-3.5 font-[family-name:var(--font-mono)] text-xs tabular-nums">
                    <span
                      className={
                        rank === 1
                          ? 'font-semibold text-[#D4AF37]'
                          : 'text-[#85837B]'
                      }
                    >
                      {String(rank).padStart(2, '0')}
                    </span>
                  </td>
                  <td className="px-4 py-3.5">
                    <div className="flex items-center gap-2.5">
                      <span
                        className={`font-[family-name:var(--font-heading)] text-sm tracking-[0.04em] ${
                          f.isCurrentPlayer ? 'font-semibold text-[#D4AF37]' : 'text-[#EAE6DC]'
                        }`}
                      >
                        {f.name}
                      </span>
                      {f.isCurrentPlayer && (
                        <span className="rounded-sm border border-[#D4AF37]/40 bg-[#D4AF37]/10 px-1.5 py-0.5 font-[family-name:var(--font-mono)] text-[10px] tracking-wider uppercase text-[#D4AF37]">
                          You
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-3.5 font-[family-name:var(--font-mono)] text-xs tabular-nums text-[#EAE6DC]">
                    {f.solved}
                  </td>
                  <td className="px-4 py-3.5">
                    {f.firstLights > 0 ? (
                      <span className="inline-flex items-center gap-1 rounded-sm border border-[#D4AF37]/30 bg-[#D4AF37]/10 px-2 py-0.5 font-[family-name:var(--font-mono)] text-[11px] tabular-nums text-[#D4AF37]">
                        <Flame className="h-3 w-3" aria-hidden="true" />
                        {f.firstLights}
                      </span>
                    ) : (
                      <span className="font-[family-name:var(--font-mono)] text-xs text-[#85837B]/60">
                        —
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3.5 font-[family-name:var(--font-mono)] text-xs tabular-nums text-[#85837B]">
                    {f.lastSolve}
                  </td>
                  <td className="px-4 py-3.5 text-right font-[family-name:var(--font-mono)] text-sm font-semibold tabular-nums text-[#EAE6DC]">
                    {f.points}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
