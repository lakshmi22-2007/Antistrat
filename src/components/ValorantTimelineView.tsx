import { Crosshair, Eye, ShieldAlert, Skull, Sparkles, Zap } from 'lucide-react';
import {
  ComputedAnalytics,
  FilterState,
  GridMatch,
  GridRound,
  LayerVisibility,
} from '../types/grid';
import { formatRoundTime } from '../utils/analytics';
import {
  buildEventFeed,
  buildRosterEconRows,
  getAgentColor,
  getAgentInitials,
} from '../utils/timeline';
import { ValorantMinimap } from './ValorantMinimap';

interface ValorantTimelineViewProps {
  filters: FilterState;
  analytics: ComputedAnalytics;
  allMatches: GridMatch[];
  focusedRound: GridRound | null;
  clockSec: number;
  isPlaying: boolean;
  speed: 1 | 2;
  layers: LayerVisibility;
  onClockChange: (sec: number) => void;
  onTogglePlay: () => void;
  onToggleSpeed: () => void;
  onResetClock: () => void;
  onToggleLayer: (key: keyof LayerVisibility) => void;
  onOpenAntiStrat: () => void;
}

export function ValorantTimelineView({
  filters,
  analytics,
  allMatches,
  focusedRound,
  clockSec,
  isPlaying,
  speed,
  layers,
  onClockChange,
  onTogglePlay,
  onToggleSpeed,
  onResetClock,
  onToggleLayer,
  onOpenAntiStrat,
}: ValorantTimelineViewProps) {
  const eventFeed = buildEventFeed(focusedRound, analytics.rounds, filters.player);
  const rosterRows = buildRosterEconRows(
    focusedRound,
    analytics.rounds,
    allMatches,
    filters.team,
    analytics.operatorStats.primaryOpPlayer,
    filters.map
  );

  const avgLoadout =
    analytics.rounds.length === 0
      ? 0
      : Math.round(
          analytics.rounds.reduce((s, r) => s + r.loadoutValue, 0) / analytics.rounds.length
        );
  const avgLoadoutDisplay = focusedRound ? focusedRound.loadoutValue : avgLoadout;
  const topVulnerability = analytics.vulnerableWindows[0];

  const renderEventIcon = (item: (typeof eventFeed)[number]) => {
    if (item.kind === 'op_buy') return <Crosshair className="h-4 w-4 text-[#E8C362]" />;
    if (item.kind === 'duel') {
      return item.isAllyPositive ? (
        <Crosshair className="h-4 w-4 text-[#ECE8E1]" />
      ) : (
        <Skull className="h-4 w-4 text-[#FF8C96]" />
      );
    }
    if (item.abilityType === 'Smoke') return <Sparkles className="h-3.5 w-3.5 text-[#1EE0B2]" />;
    if (item.abilityType === 'Recon') return <Eye className="h-3.5 w-3.5 text-[#60A5FA]" />;
    if (item.abilityType === 'Trap') return <ShieldAlert className="h-3.5 w-3.5 text-[#E8C362]" />;
    return <Zap className="h-3.5 w-3.5 text-[#FDE047]" />;
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[290px_minmax(0,1fr)_340px] xl:grid-cols-[310px_minmax(0,1fr)_375px] items-start pt-4">
      {/* LEFT COLUMN: EVENT LOG — mirrors Valorant screenshot killfeed */}
      <section aria-label="Event Log">
        <div className="mb-2.5 flex items-baseline justify-between">
          <h2 className="font-display text-lg font-bold tracking-[0.06em] uppercase text-[#ECE8E1]">
            Event Log
          </h2>
          <span className="font-mono text-[10px] text-[#8B9BB4] uppercase">
            {focusedRound ? `Round ${focusedRound.roundNumber}` : 'Top Timings'}
          </span>
        </div>

        <div className="space-y-1">
          {eventFeed.length === 0 ? (
            <div className="border border-[#ECE8E1]/10 bg-[#15222F]/50 px-3 py-6 text-center text-xs text-[#8B9BB4]">
              No utility or duel events logged for this filter.
            </div>
          ) : (
            eventFeed.map((ev) => {
              const isNearClock = Math.abs(clockSec - ev.timestamp) <= 4;
              const rowClass = ev.isOperator && ev.kind === 'op_buy'
                ? 'val-row-gold'
                : ev.isAllyPositive
                ? 'val-row-ally'
                : 'val-row-enemy';

              return (
                <button
                  key={ev.id}
                  type="button"
                  onClick={() => onClockChange(ev.timestamp)}
                  className={`flex w-full items-center gap-2.5 px-1.5 py-1.5 text-left transition-all hover:brightness-115 ${rowClass} ${
                    isNearClock ? 'ring-1 ring-[#1EE0B2]' : ''
                  }`}
                >
                  {/* Left Agent Portrait Tile */}
                  <div
                    className="flex h-8 w-8 shrink-0 items-center justify-center font-display text-xs font-extrabold text-[#0B131B]"
                    style={{ backgroundColor: getAgentColor(ev.actorAgent) }}
                    title={ev.actorAgent}
                  >
                    {getAgentInitials(ev.actorAgent)}
                  </div>

                  {/* Timestamp */}
                  <span className="w-8 shrink-0 font-mono text-[10.5px] font-semibold text-[#ECE8E1]/85 tabular-nums">
                    {ev.timeLabel}
                  </span>

                  {/* Icon + Concise Label */}
                  <div className="flex min-w-0 flex-1 items-center gap-2">
                    {renderEventIcon(ev)}
                    <div className="min-w-0">
                      <div className="truncate text-[11px] font-semibold text-[#ECE8E1]">
                        {ev.label}
                      </div>
                      <div className="truncate font-mono text-[9.5px] text-[#ECE8E1]/70">
                        {!focusedRound ? `R${ev.roundNumber} · ` : ''}{ev.actor} · {ev.zone}
                      </div>
                    </div>
                  </div>
                </button>
              );
            })
          )}
        </div>

        {/* Footer Micro Econ Summary matching screenshot bottom-left */}
        <div className="mt-3 space-y-0.5 font-mono text-[10.5px] text-[#8B9BB4] tabular-nums">
          <div>
            Avg. Loadout:{' '}
            <span className="font-semibold text-[#1EE0B2]">
              {avgLoadoutDisplay.toLocaleString()}
            </span>{' '}
            <span className="text-[#8B9BB4]/60">·</span>{' '}
            <span className="text-[#ECE8E1]/85">{focusedRound?.buyType ?? filters.buyType}</span>
          </div>
          <div>
            Op Pick (Full Buy):{' '}
            <span className="font-semibold text-[#E8C362]">
              {analytics.operatorStats.fullBuyPickRatePct}%
            </span>{' '}
            · Contact:{' '}
            <span className="text-[#ECE8E1]">
              {analytics.operatorStats.avgFirstContactSec !== null
                ? formatRoundTime(analytics.operatorStats.avgFirstContactSec)
                : 'N/A'}
            </span>
          </div>
        </div>
      </section>

      {/* CENTER COLUMN: Flat Architectural Valorant Minimap */}
      <ValorantMinimap
        mapId={filters.map}
        rounds={analytics.rounds}
        utilityClusters={analytics.utilityClusters}
        operatorStats={analytics.operatorStats}
        vulnerableWindows={analytics.vulnerableWindows}
        clockSec={clockSec}
        isPlaying={isPlaying}
        speed={speed}
        layers={layers}
        focusedRound={focusedRound}
        playerFilter={filters.player}
        onClockChange={onClockChange}
        onTogglePlay={onTogglePlay}
        onToggleSpeed={onToggleSpeed}
        onResetClock={onResetClock}
        onToggleLayer={onToggleLayer}
      />

      {/* RIGHT COLUMN: ROUND DETAILS / STRIPED PLAYER ECON TABLE — mirrors screenshot */}
      <section aria-label="Round player economy and tactical summary">
        <div className="mb-2 flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="font-display text-lg font-bold tracking-[0.06em] uppercase text-[#ECE8E1]">
            {focusedRound ? `Round ${focusedRound.roundNumber}` : `${filters.side} Roster`}
            <span className="text-[#8B9BB4] font-normal mx-1.5"> | </span>
            {focusedRound ? (
              <span className={focusedRound.won ? 'text-[#1EE0B2]' : 'text-[#FF4655]'}>
                {focusedRound.won ? 'Round Won' : 'Round Lost'}
              </span>
            ) : (
              <span className="text-[#E8C362]">
                {analytics.operatorStats.styleLabel}
              </span>
            )}
          </h2>
        </div>

        {/* Column Header */}
        <div className="grid grid-cols-[minmax(0,1fr)_34px_34px_62px_68px] items-center px-2 pb-1 font-mono text-[9.5px] tracking-wider uppercase text-[#8B9BB4]">
          <span>Player</span>
          <span className="text-center">K</span>
          <span className="text-center">D</span>
          <span className="text-right" title="Estimated from round buy value">Est. Econ</span>
          <span className="text-right" title="Estimated from role and buy type">Est. Equip</span>
        </div>

        {/* Scouted Roster Rows (Teal + Gold for Primary Operator) */}
        <div className="space-y-1">
          {rosterRows.map((row) => (
            <div
              key={row.player}
              className={`grid grid-cols-[minmax(0,1fr)_34px_34px_62px_68px] items-center px-1.5 py-1.5 ${
                row.hasOperator ? 'val-row-gold' : 'val-row-ally'
              }`}
            >
              <div className="flex min-w-0 items-center gap-2">
                <div
                  className="flex h-8 w-8 shrink-0 items-center justify-center font-display text-xs font-extrabold text-[#0B131B]"
                  style={{ backgroundColor: getAgentColor(row.agent) }}
                >
                  {getAgentInitials(row.agent)}
                </div>
                <div className="min-w-0">
                  <div className="truncate text-xs font-bold text-[#ECE8E1] leading-tight">
                    {row.player}
                  </div>
                  <div className="truncate font-mono text-[9.5px] text-[#ECE8E1]/68">
                    {row.agent} · {row.casts} util
                  </div>
                </div>
              </div>
              <span className="text-center font-mono text-xs font-semibold text-[#ECE8E1] tabular-nums">
                {row.kills}
              </span>
              <span className="text-center font-mono text-xs text-[#ECE8E1]/75 tabular-nums">
                {row.deaths}
              </span>
              <div className="text-right font-mono leading-tight tabular-nums">
                <div className="text-[11px] font-semibold text-[#ECE8E1]">
                  {row.econ.toLocaleString()}
                </div>
                <div className="text-[9px] text-[#ECE8E1]/60">
                  {row.bank.toLocaleString()}
                </div>
              </div>
              <div className="text-right leading-tight">
                <div
                  className={`font-display text-xs font-bold tracking-wide uppercase ${
                    row.hasOperator ? 'text-[#E8C362]' : 'text-[#ECE8E1]'
                  }`}
                >
                  {row.equip}
                </div>
                <div className="font-mono text-[9px] text-[#ECE8E1]/60">
                  {row.role}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Enemy / Anti-Strat Exploit Rows (subtle coral-red rows beneath roster, mirroring screenshot split) */}
        <div className="mt-3 pt-2.5 border-t border-[#ECE8E1]/10">
          <div className="mb-1.5 flex items-center justify-between">
            <span className="font-display text-sm font-bold tracking-[0.06em] uppercase text-[#FF4655]">
              Detected Exploits
            </span>
            <button
              type="button"
              onClick={onOpenAntiStrat}
              className="font-mono text-[10px] font-semibold uppercase text-[#1EE0B2] hover:underline"
            >
              View All {analytics.vulnerableWindows.length} →
            </button>
          </div>

          <div className="space-y-1">
            {analytics.vulnerableWindows.slice(0, 3).map((vw) => (
              <button
                key={vw.id}
                type="button"
                onClick={() => onClockChange(vw.startSec)}
                className="val-row-enemy flex w-full items-center justify-between gap-2 px-2.5 py-2 text-left transition-all hover:brightness-115"
              >
                <div className="min-w-0">
                  <div className="truncate text-[11.5px] font-bold text-[#ECE8E1]">
                    {vw.title}
                  </div>
                  <div className="truncate font-mono text-[9.5px] text-[#ECE8E1]/75">
                    {vw.timeRangeLabel} · {vw.zone}
                  </div>
                </div>
                <span className="shrink-0 font-mono text-xs font-bold text-[#ECE8E1] tabular-nums">
                  -{vw.winRateDropPct}% WR
                </span>
              </button>
            ))}
          </div>

          {topVulnerability && (
            <p className="mt-2 font-mono text-[10px] leading-relaxed text-[#8B9BB4]">
              <span className="font-semibold text-[#1EE0B2]">Call:</span> {topVulnerability.exploitPlay}
            </p>
          )}
        </div>
      </section>
    </div>
  );
}
