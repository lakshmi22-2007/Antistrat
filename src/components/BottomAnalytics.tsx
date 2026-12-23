import { useState } from 'react';
import { BarChart3, Layers } from 'lucide-react';
import { CoverageBucket, DefaultSetupRow } from '../types/grid';
import { formatRoundTime } from '../utils/analytics';

interface BottomAnalyticsProps {
  coverageBuckets: CoverageBucket[];
  topSetups: DefaultSetupRow[];
  clockSec: number;
  onJumpToTime: (sec: number) => void;
  onSelectSetup: (setup: DefaultSetupRow) => void;
}

export function BottomAnalytics({
  coverageBuckets,
  topSetups,
  clockSec,
  onJumpToTime,
  onSelectSetup,
}: BottomAnalyticsProps) {
  const [hoveredBucket, setHoveredBucket] = useState<CoverageBucket | null>(null);

  return (
    <section
      aria-label="Quick Analytics"
      className="grid grid-cols-1 gap-4 lg:grid-cols-12"
    >
      {/* Bar Chart: Utility Coverage vs. Round Clock */}
      <div className="flex flex-col rounded-xl border border-slate-800/90 bg-[#111827] p-4 lg:col-span-5">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-800/80">
          <div>
            <h2 className="flex items-center gap-2 text-sm font-bold tracking-tight text-white">
              <BarChart3 className="h-4 w-4 text-[#00AEEF]" />
              Utility Coverage vs. Round Clock
            </h2>
            <p className="mt-0.5 text-[11px] text-slate-400">
              Click any 10s bucket to scrub the minimap clock
            </p>
          </div>
          <div className="flex items-center gap-2.5 font-mono text-[10px] text-slate-400">
            <span className="inline-flex items-center gap-1">
              <span className="h-2 w-2 rounded-xs bg-[#00AEEF]" /> Solid
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="h-2 w-2 rounded-xs bg-amber-500" /> Gap
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="h-2 w-2 rounded-xs bg-red-500" /> Critical
            </span>
          </div>
        </div>

        <div className="relative mt-4 flex-1 flex flex-col justify-end min-h-[200px]">
          {/* Active hover summary line */}
          <div className="mb-2 h-5 flex items-center justify-between font-mono text-[11px] text-slate-300 tabular-nums">
            {hoveredBucket ? (
              <>
                <span className="font-semibold text-white">{hoveredBucket.label}</span>
                <span>
                  {hoveredBucket.coveragePct}% coverage · {hoveredBucket.totalEvents} casts
                  {hoveredBucket.opDeathsInBucket > 0 && (
                    <span className="ml-1.5 text-red-400">
                      · {hoveredBucket.opDeathsInBucket} Op death
                    </span>
                  )}
                </span>
              </>
            ) : (
              <span className="text-slate-400">Hover a bar for breakdown · Active window highlighted</span>
            )}
          </div>

          <div className="relative flex h-40 items-end gap-1.5 border-b border-slate-800 pb-1">
            {/* 60% threshold dashed line */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 border-t border-dashed border-slate-700/70"
              style={{ bottom: '60%' }}
            >
              <span className="absolute right-0 -top-3.5 font-mono text-[9px] text-slate-500">
                60% safe
              </span>
            </div>

            {coverageBuckets.map((bucket) => {
              const isCurrent = clockSec <= bucket.startSec && clockSec > bucket.endSec;
              const barColor =
                bucket.severity === 'red'
                  ? 'bg-red-500/85 hover:bg-red-400'
                  : bucket.severity === 'amber'
                  ? 'bg-amber-500/85 hover:bg-amber-400'
                  : 'bg-[#00AEEF]/80 hover:bg-[#00AEEF]';
              const heightPct = Math.max(6, bucket.coveragePct);

              return (
                <button
                  key={bucket.label}
                  type="button"
                  onClick={() => onJumpToTime(Math.round((bucket.startSec + bucket.endSec) / 2))}
                  onMouseEnter={() => setHoveredBucket(bucket)}
                  onMouseLeave={() => setHoveredBucket(null)}
                  aria-label={`Jump to ${bucket.label}, ${bucket.coveragePct}% coverage`}
                  className={`group relative flex h-full flex-1 flex-col items-center justify-end rounded-t transition-opacity focus-visible:ring-1 focus-visible:ring-[#00AEEF] ${
                    isCurrent ? 'opacity-100' : 'opacity-85 hover:opacity-100'
                  }`}
                >
                  {/* Percentage micro-label above bar */}
                  <span className="mb-1 font-mono text-[9px] font-semibold text-slate-400 group-hover:text-white tabular-nums">
                    {bucket.coveragePct}
                  </span>
                  <div
                    className={`w-full rounded-t transition-all duration-200 ${barColor} ${
                      isCurrent ? 'ring-2 ring-white/80 ring-offset-1 ring-offset-[#111827]' : ''
                    }`}
                    style={{ height: `${heightPct}%` }}
                  />
                </button>
              );
            })}
          </div>

          <div className="mt-1.5 flex items-center justify-between font-mono text-[9.5px] text-slate-400 tabular-nums">
            <span>1:40</span>
            <span>1:20</span>
            <span>1:00</span>
            <span>0:40</span>
            <span>0:20</span>
            <span>0:00</span>
          </div>
        </div>
      </div>

      {/* Table: Top 5 Repeated Default Setups */}
      <div className="flex flex-col rounded-xl border border-slate-800/90 bg-[#111827] p-4 lg:col-span-7">
        <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-800/80">
          <div>
            <h2 className="flex items-center gap-2 text-sm font-bold tracking-tight text-white">
              <Layers className="h-4 w-4 text-[#00AEEF]" />
              Top 5 Repeated Default Setups
            </h2>
            <p className="mt-0.5 text-[11px] text-slate-400">
              Select a setup row to inspect a sample GRID round on the minimap
            </p>
          </div>
        </div>

        {topSetups.length === 0 ? (
          <div className="flex flex-1 items-center justify-center py-10 text-xs text-slate-400">
            No repeated setups found for the current filter selection.
          </div>
        ) : (
          <div className="mt-2 overflow-x-auto">
            <table className="w-full min-w-[580px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-slate-800 font-mono text-[10px] font-semibold tracking-wider text-slate-400">
                  <th className="py-2 pr-3">Setup / Zone</th>
                  <th className="py-2 px-2 text-right">Freq</th>
                  <th className="py-2 px-2 text-right">Win Rate</th>
                  <th className="py-2 px-2 text-right">Avg Cast</th>
                  <th className="py-2 pl-3">Recommended Counter-Utility</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {topSetups.map((row) => {
                  const wrColor =
                    row.winRatePct >= 60
                      ? 'text-emerald-400'
                      : row.winRatePct >= 50
                      ? 'text-slate-200'
                      : 'text-red-400';

                  return (
                    <tr
                      key={row.setupName}
                      onClick={() => onSelectSetup(row)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          onSelectSetup(row);
                        }
                      }}
                      tabIndex={0}
                      className="cursor-pointer transition-colors hover:bg-[#161F30] focus-visible:bg-[#161F30] focus-visible:outline-none"
                    >
                      <td className="py-2.5 pr-3">
                        <div className="font-semibold text-white">{row.setupName}</div>
                        <div className="mt-0.5 font-mono text-[10px] text-slate-400">
                          {row.zone} · {row.primaryAgents.join(', ')}
                        </div>
                      </td>
                      <td className="py-2.5 px-2 text-right font-mono text-slate-200 tabular-nums whitespace-nowrap">
                        {row.occurrences} ({row.frequencyPct}%)
                      </td>
                      <td className={`py-2.5 px-2 text-right font-mono font-bold tabular-nums whitespace-nowrap ${wrColor}`}>
                        {row.winRatePct}%
                      </td>
                      <td className="py-2.5 px-2 text-right font-mono text-slate-300 tabular-nums whitespace-nowrap">
                        {formatRoundTime(row.avgCastSec)}
                      </td>
                      <td className="py-2.5 pl-3 text-[11.5px] leading-snug text-slate-300">
                        {row.counterUtility}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}
