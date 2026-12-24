import { useState } from 'react';
import { AlertTriangle, BarChart3, Crosshair, Layers } from 'lucide-react';
import { ComputedAnalytics, CoverageBucket, DefaultSetupRow, FilterState, GridMatch } from '../types/grid';
import { formatRoundTime, SAFE_COVERAGE_THRESHOLD_PCT } from '../utils/analytics';
import { buildRosterEconRows, getAgentColor, getAgentInitials } from '../utils/timeline';

/* ---------------- SCOREBOARD TAB: Top 5 Setups + Scouted Roster ---------------- */
export function ScoreboardView({
  analytics,
  allMatches,
  filters,
  onInspectRound,
}: {
  analytics: ComputedAnalytics;
  allMatches: GridMatch[];
  filters: FilterState;
  onInspectRound: (roundId: string, jumpToSec: number) => void;
}) {
  const rosterRows = buildRosterEconRows(
    null,
    analytics.rounds,
    allMatches,
    filters.team,
    analytics.operatorStats.primaryOpPlayer,
    filters.map
  );

  return (
    <div className="space-y-6 pt-4">
      {/* Top 5 Repeated Default Setups */}
      <section aria-label="Top 5 Repeated Default Setups">
        <div className="mb-2.5 flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="flex items-center gap-2 font-display text-xl font-bold tracking-[0.06em] uppercase text-[#ECE8E1]">
            <Layers className="h-4 w-4 text-[#1EE0B2]" />
            Top 5 Repeated Default Setups
          </h2>
          <span className="font-mono text-[10px] text-[#8B9BB4] uppercase">
            Click any row to inspect on Timeline
          </span>
        </div>

        <div className="overflow-x-auto border border-[#ECE8E1]/10 bg-[#15222F]/50">
          <table className="w-full min-w-[680px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-[#ECE8E1]/12 bg-[#0B131B]/60 font-mono text-[10px] tracking-wider uppercase text-[#8B9BB4]">
                <th className="py-2.5 px-3">Setup / Zone</th>
                <th className="py-2.5 px-3 text-right">Freq</th>
                <th className="py-2.5 px-3 text-right">Win Rate</th>
                <th className="py-2.5 px-3 text-right">Avg Cast</th>
                <th className="py-2.5 px-3">Recommended Counter-Utility</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#ECE8E1]/8">
              {analytics.topSetups.map((row: DefaultSetupRow) => {
                const wrTone =
                  row.winRatePct >= 60
                    ? 'text-[#1EE0B2]'
                    : row.winRatePct >= 50
                    ? 'text-[#ECE8E1]'
                    : 'text-[#FF4655]';

                return (
                  <tr
                    key={row.setupName}
                    onClick={() => {
                      const rid = row.sampleRoundIds[0];
                      if (rid) onInspectRound(rid, row.avgCastSec);
                    }}
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        const rid = row.sampleRoundIds[0];
                        if (rid) onInspectRound(rid, row.avgCastSec);
                      }
                    }}
                    className="cursor-pointer transition-colors hover:bg-[#1EE0B2]/10"
                  >
                    <td className="py-3 px-3">
                      <div className="font-bold text-[#ECE8E1]">{row.setupName}</div>
                      <div className="mt-0.5 font-mono text-[10px] text-[#8B9BB4]">
                        {row.zone} · {row.primaryAgents.join(', ')}
                      </div>
                    </td>
                    <td className="py-3 px-3 text-right font-mono text-[#ECE8E1] tabular-nums whitespace-nowrap">
                      {row.occurrences} ({row.frequencyPct}%)
                    </td>
                    <td className={`py-3 px-3 text-right font-mono font-bold tabular-nums whitespace-nowrap ${wrTone}`}>
                      {row.winRatePct}%
                    </td>
                    <td className="py-3 px-3 text-right font-mono text-[#ECE8E1]/85 tabular-nums whitespace-nowrap">
                      {formatRoundTime(row.avgCastSec)}
                    </td>
                    <td className="py-3 px-3 text-[11.5px] text-[#ECE8E1]/85">
                      {row.counterUtility}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Scouted Team Roster Summary Table */}
      <section aria-label="Scouted Team Roster Summary">
        <div className="mb-2.5 flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="font-display text-xl font-bold tracking-[0.06em] uppercase text-[#ECE8E1]">
            Scouted Roster Tendencies
          </h2>
          <span className="font-mono text-[10px] uppercase text-[#8B9BB4]">
            Individual econ &amp; loadout estimated from round buy
          </span>
        </div>
        <div className="space-y-1">
          {rosterRows.map((row) => (
            <div
              key={row.player}
              className={`grid grid-cols-[minmax(0,1fr)_80px_80px_90px_100px] items-center px-2 py-2 ${
                row.hasOperator ? 'val-row-gold' : 'val-row-ally'
              }`}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <div
                  className="flex h-8 w-8 shrink-0 items-center justify-center font-display text-xs font-extrabold text-[#0B131B]"
                  style={{ backgroundColor: getAgentColor(row.agent) }}
                >
                  {getAgentInitials(row.agent)}
                </div>
                <div className="min-w-0">
                  <div className="font-bold text-[#ECE8E1] text-xs">{row.player}</div>
                  <div className="font-mono text-[10px] text-[#ECE8E1]/70">
                    {row.agent} · {row.role}
                  </div>
                </div>
              </div>
              <div className="text-right font-mono text-xs text-[#ECE8E1] tabular-nums">
                {row.kills}K / {row.deaths}D
              </div>
              <div className="text-right font-mono text-xs text-[#ECE8E1]/80 tabular-nums">
                {row.casts} util
              </div>
              <div className="text-right font-mono text-xs text-[#ECE8E1] tabular-nums">
                {row.econ.toLocaleString()}
              </div>
              <div className={`text-right font-display text-xs font-bold uppercase ${row.hasOperator ? 'text-[#E8C362]' : 'text-[#ECE8E1]'}`}>
                {row.equip}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

/* ---------------- PERFORMANCE TAB: Op Economy + Utility Coverage Chart ---------------- */
export function PerformanceView({
  analytics,
  clockSec,
  onJumpToTime,
}: {
  analytics: ComputedAnalytics;
  clockSec: number;
  onJumpToTime: (sec: number) => void;
}) {
  const [hovered, setHovered] = useState<CoverageBucket | null>(null);
  const { operatorStats, coverageBuckets } = analytics;

  return (
    <div className="grid grid-cols-1 gap-6 pt-4 lg:grid-cols-12">
      {/* Operator Economy Profile */}
      <section className="border border-[#ECE8E1]/10 bg-[#15222F]/55 p-5 lg:col-span-5">
        <div className="flex items-start justify-between gap-2 border-b border-[#ECE8E1]/10 pb-3">
          <div>
            <h2 className="flex items-center gap-2 font-display text-xl font-bold tracking-[0.06em] uppercase text-[#ECE8E1]">
              <Crosshair className="h-4 w-4 text-[#E8C362]" />
              Operator Economy Profile
            </h2>
            <p className="mt-0.5 font-mono text-[10.5px] text-[#8B9BB4]">
              Primary: <span className="text-[#ECE8E1]">{operatorStats.primaryOpPlayer}</span> · Trigger:{' '}
              <span className="text-[#E8C362]">{operatorStats.topTrigger}</span>
            </p>
          </div>
          <div className="text-right">
            <div className="font-mono text-[9.5px] uppercase text-[#8B9BB4]">Round WR</div>
            <div className="font-display text-2xl font-extrabold text-[#1EE0B2] tabular-nums leading-none">
              {analytics.overallWinRatePct}%
            </div>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3">
          <div className="border border-[#ECE8E1]/10 bg-[#0F1923]/70 p-3">
            <div className="font-mono text-[10px] uppercase text-[#8B9BB4]">Full Buy Op Pick</div>
            <div className="mt-1 flex items-baseline gap-2">
              <span className="font-display text-3xl font-extrabold text-[#ECE8E1] tabular-nums">
                {operatorStats.fullBuyPickRatePct}%
              </span>
              <span className="font-mono text-[10px] text-[#8B9BB4]">
                {operatorStats.fullBuyOpRoundsCount}/{operatorStats.fullBuyRoundsCount}
              </span>
            </div>
          </div>

          <div className="border border-[#ECE8E1]/10 bg-[#0F1923]/70 p-3">
            <div className="font-mono text-[10px] uppercase text-[#8B9BB4]">Post-Pistol Force</div>
            <div className="mt-1 flex items-baseline gap-2">
              <span className="font-display text-3xl font-extrabold text-[#E8C362] tabular-nums">
                {operatorStats.postPistolForcePct}%
              </span>
              <span className="font-mono text-[10px] text-[#8B9BB4]">
                {operatorStats.postPistolOpCount}/{operatorStats.postPistolRoundsCount}
              </span>
            </div>
          </div>

          <div className="border border-[#ECE8E1]/10 bg-[#0F1923]/70 p-3">
            <div className="font-mono text-[10px] uppercase text-[#8B9BB4]">Avg First Contact</div>
            <div className="mt-1 font-display text-3xl font-extrabold text-[#ECE8E1] tabular-nums">
              {operatorStats.avgFirstContactSec !== null
                ? formatRoundTime(operatorStats.avgFirstContactSec)
                : 'N/A'}
            </div>
          </div>

          <div className="border border-[#ECE8E1]/10 bg-[#0F1923]/70 p-3">
            <div className="font-mono text-[10px] uppercase text-[#8B9BB4]">Op Duel K/D</div>
            <div className="mt-1 flex items-baseline gap-2">
              <span className="font-display text-3xl font-extrabold text-[#1EE0B2] tabular-nums">
                {operatorStats.opKdRatio}
              </span>
              <span className="font-mono text-[10px] text-[#8B9BB4]">
                {operatorStats.opKills}K / {operatorStats.opDeaths}D
              </span>
            </div>
          </div>
        </div>

        {/* Aggression vs Anchor Gauge */}
        <div className="mt-5 border-t border-[#ECE8E1]/10 pt-4">
          <div className="flex items-center justify-between text-xs">
            <span className="font-display font-bold uppercase tracking-wider text-[#ECE8E1]">
              Aggression vs. Anchor
            </span>
            <span className="font-mono text-[11px] font-bold text-[#1EE0B2] tabular-nums">
              {operatorStats.aggressionIndex !== null
                ? `${operatorStats.styleLabel} (${operatorStats.aggressionIndex}/100)`
                : 'N/A'}
            </span>
          </div>

          <div className="relative mt-3 h-2.5 w-full bg-gradient-to-r from-[#1EE0B2]/45 via-[#ECE8E1]/15 to-[#FF4655]/65">
            <span aria-hidden="true" className="absolute left-1/2 top-0 h-2.5 w-px bg-[#ECE8E1]/40" />
            {operatorStats.aggressionIndex !== null && (
              <div
                role="meter"
                aria-label="Operator aggression index"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={operatorStats.aggressionIndex}
                className="absolute top-1/2 h-4 w-2 -translate-x-1/2 -translate-y-1/2 bg-[#ECE8E1] shadow"
                style={{ left: `${Math.max(4, Math.min(96, operatorStats.aggressionIndex))}%` }}
              />
            )}
          </div>

          <div className="mt-1.5 flex justify-between font-mono text-[9.5px] uppercase text-[#8B9BB4]">
            <span>Deep Anchor</span>
            <span>Balanced</span>
            <span>Aggressive Peek</span>
          </div>
        </div>
      </section>

      {/* Utility Coverage vs Round Clock Bar Chart */}
      <section className="flex flex-col border border-[#ECE8E1]/10 bg-[#15222F]/55 p-5 lg:col-span-7">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#ECE8E1]/10 pb-3">
          <div>
            <h2 className="flex items-center gap-2 font-display text-xl font-bold tracking-[0.06em] uppercase text-[#ECE8E1]">
              <BarChart3 className="h-4 w-4 text-[#1EE0B2]" />
              Utility Coverage vs. Round Clock
            </h2>
            <p className="mt-0.5 text-xs text-[#8B9BB4]">
              Click any 10s window to jump directly to that timestamp on the Timeline minimap
            </p>
          </div>
          <div className="flex items-center gap-3 font-mono text-[10px] uppercase text-[#8B9BB4]">
            <span className="inline-flex items-center gap-1">
              <span className="h-2 w-2 bg-[#1EE0B2]" /> Solid
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="h-2 w-2 bg-[#E8C362]" /> Gap
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="h-2 w-2 bg-[#FF4655]" /> Critical
            </span>
          </div>
        </div>

        <div className="mt-4 flex flex-1 flex-col justify-end min-h-[220px]">
          <div className="mb-3 h-5 flex items-center justify-between font-mono text-xs tabular-nums">
            {hovered ? (
              <>
                <span className="font-bold text-[#ECE8E1]">{hovered.label}</span>
                <span className="text-[#ECE8E1]/85">
                  {hovered.coveragePct}% active · {hovered.totalEvents} casts
                  {hovered.opDeathsInBucket > 0 && (
                    <span className="ml-2 text-[#FF4655]">
                      · {hovered.opDeathsInBucket} Op death{hovered.opDeathsInBucket === 1 ? '' : 's'}
                    </span>
                  )}
                </span>
              </>
            ) : (
              <span className="text-[#8B9BB4]">Hover any bar to inspect utility density</span>
            )}
          </div>

          <div className="relative flex h-44 items-end gap-1.5 border-b border-[#ECE8E1]/15 pb-1">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 border-t border-dashed border-[#ECE8E1]/25"
              style={{ bottom: `${SAFE_COVERAGE_THRESHOLD_PCT}%` }}
            >
              <span className="absolute right-0 -top-4 font-mono text-[9px] text-[#8B9BB4]">
                {SAFE_COVERAGE_THRESHOLD_PCT}% safe
              </span>
            </div>

            {coverageBuckets.map((b) => {
              const isCurrent = clockSec <= b.startSec && clockSec > b.endSec;
              const barColor =
                b.severity === 'red'
                  ? 'bg-[#FF4655]/90 hover:bg-[#FF4655]'
                  : b.severity === 'amber'
                  ? 'bg-[#E8C362]/90 hover:bg-[#E8C362]'
                  : 'bg-[#1EE0B2]/85 hover:bg-[#1EE0B2]';
              return (
                <button
                  key={b.label}
                  type="button"
                  onMouseEnter={() => setHovered(b)}
                  onMouseLeave={() => setHovered(null)}
                  onClick={() => onJumpToTime(Math.round((b.startSec + b.endSec) / 2))}
                  aria-label={`Jump to ${b.label}, ${b.coveragePct}% coverage`}
                  className="group flex h-full flex-1 flex-col items-center justify-end"
                >
                  <span className="mb-1 font-mono text-[9.5px] font-semibold text-[#8B9BB4] group-hover:text-white tabular-nums">
                    {b.coveragePct}
                  </span>
                  <div
                    className={`w-full transition-all ${barColor} ${
                      isCurrent ? 'ring-2 ring-[#ECE8E1]' : ''
                    }`}
                    style={{ height: `${Math.max(5, b.coveragePct)}%` }}
                  />
                </button>
              );
            })}
          </div>

          <div className="mt-1.5 flex justify-between font-mono text-[10px] text-[#8B9BB4] tabular-nums">
            <span>1:40</span>
            <span>1:20</span>
            <span>1:00</span>
            <span>0:40</span>
            <span>0:20</span>
            <span>0:00</span>
          </div>
        </div>
      </section>
    </div>
  );
}

/* ---------------- ANTI-STRAT TAB: Top 3 Auto-Detected Vulnerable Windows ---------------- */
export function AntiStratView({
  analytics,
  highlightedRoundId,
  onSelectRoundId,
}: {
  analytics: ComputedAnalytics;
  highlightedRoundId: string | null;
  onSelectRoundId: (roundId: string, jumpToSec: number) => void;
}) {
  return (
    <div className="pt-4">
      <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="flex items-center gap-2 font-display text-xl font-bold tracking-[0.06em] uppercase text-[#ECE8E1]">
          <AlertTriangle className="h-4 w-4 text-[#FF4655]" />
          Auto-Detected Vulnerable Windows
        </h2>
        <span className="font-mono text-[10px] uppercase text-[#8B9BB4]">
          Click any GRID Round ID to open it on the Timeline Minimap
        </span>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        {analytics.vulnerableWindows.map((vw, idx) => {
          const isCrit = vw.severity === 'critical';
          return (
            <article
              key={vw.id}
              className="flex flex-col border border-[#ECE8E1]/12 bg-[#15222F]/65 p-5"
            >
              <div className="flex items-start justify-between gap-3 border-b border-[#ECE8E1]/10 pb-3">
                <div>
                  <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#8B9BB4]">
                    <span className={isCrit ? 'text-[#FF4655]' : 'text-[#E8C362]'}>
                      0{idx + 1} · {vw.severity}
                    </span>{' '}
                    · {vw.timeRangeLabel}
                  </div>
                  <h3 className="mt-1 font-display text-xl font-bold tracking-wide text-[#ECE8E1] leading-tight">
                    {vw.title}
                  </h3>
                </div>
                <span className="shrink-0 bg-[#FF4655]/20 px-2 py-0.5 font-mono text-xs font-bold text-[#FF4655] tabular-nums">
                  -{vw.winRateDropPct}% WR
                </span>
              </div>

              <p className="mt-3 text-xs leading-relaxed text-[#ECE8E1]/85">
                {vw.description}
              </p>

              <div className="mt-3 border border-[#1EE0B2]/30 bg-[#1EE0B2]/10 p-3">
                <div className="font-mono text-[9.5px] font-bold uppercase tracking-wider text-[#1EE0B2]">
                  Recommended Exploit Call
                </div>
                <p className="mt-1 text-xs font-medium text-[#ECE8E1]">{vw.exploitPlay}</p>
              </div>

              <div className="mt-auto pt-4 flex flex-wrap gap-1.5">
                {vw.supportingRoundIds.map((rid) => {
                  const active = highlightedRoundId === rid;
                  return (
                    <button
                      key={rid}
                      type="button"
                      onClick={() => onSelectRoundId(rid, vw.startSec)}
                      className={`border px-2 py-1 font-mono text-[10px] font-semibold transition-colors tabular-nums ${
                        active
                          ? 'border-[#1EE0B2] bg-[#1EE0B2] text-[#0B131B]'
                          : 'border-[#ECE8E1]/20 bg-[#0F1923] text-[#ECE8E1] hover:border-[#1EE0B2] hover:text-[#1EE0B2]'
                      }`}
                    >
                      {rid}
                    </button>
                  );
                })}
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
