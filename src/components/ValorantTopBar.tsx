import { ArrowLeft, Crosshair, FileText, Upload } from 'lucide-react';
import { BuyFilter, FilterState, MapId } from '../types/grid';
import { ACTIVE_POOL_MAPS, CLASSIC_MAPS, getMapPoolLabel, isActivePool } from '../data/maps';

type MatchViewTab = 'SCOREBOARD' | 'PERFORMANCE' | 'ANTI-STRAT' | 'TIMELINE';

interface ValorantTopBarProps {
  isHome: boolean;
  filters: FilterState;
  teams: string[];
  players: string[];
  totalLoadedMatches: number;
  winsCount: number;
  lossesCount: number;
  eventLabel: string;
  dateLabel: string;
  onChange: (next: Partial<FilterState>) => void;
  onGoHome: () => void;
  onSelectSection: (tab: MatchViewTab) => void;
  onOpenUpload: () => void;
  onOpenBrief: () => void;
}

const BUY_OPTIONS: BuyFilter[] = ['All', 'Full Buy', 'Eco', 'Pistol'];
const HOME_NAV_LINKS: Array<{ id: MatchViewTab; label: string }> = [
  { id: 'SCOREBOARD', label: 'Scoreboard' },
  { id: 'PERFORMANCE', label: 'Performance' },
  { id: 'ANTI-STRAT', label: 'Anti-Strat' },
  { id: 'TIMELINE', label: 'Timeline' },
];

export function ValorantTopBar({
  isHome,
  filters,
  teams,
  players,
  totalLoadedMatches,
  winsCount,
  lossesCount,
  eventLabel,
  dateLabel,
  onChange,
  onGoHome,
  onSelectSection,
  onOpenUpload,
  onOpenBrief,
}: ValorantTopBarProps) {
  const headlineStatus =
    winsCount > lossesCount
      ? 'DEFENSE EDGE'
      : lossesCount > winsCount
      ? 'VULNERABLE'
      : 'CONTESTED';

  const statusLabel =
    filters.side === 'Attack'
      ? winsCount > lossesCount
        ? 'ATTACK EDGE'
        : lossesCount > winsCount
        ? 'CONTESTED'
        : 'EVEN HALF'
      : headlineStatus;

  return (
    <div className="no-print">
      {/* Slim Top Navigation Strip */}
      <header
        className={`border-b border-[#ECE8E1]/12 backdrop-blur-sm ${
          isHome ? 'bg-[#0C1016]/95' : 'bg-[#0B131B]/75'
        }`}
      >
        <div
          className={`mx-auto flex max-w-[1480px] flex-wrap items-center justify-between gap-3 ${
            isHome ? 'pr-4 sm:pr-6' : 'px-4 py-2 sm:px-6'
          }`}
        >
          <div className="flex items-center gap-3 min-w-0">
            {isHome ? (
              <button
                type="button"
                onClick={onGoHome}
                className="val-play-skew inline-flex items-center gap-2 bg-[#ECE8E1] pl-4 pr-7 py-2.5 font-display text-lg font-extrabold tracking-[0.08em] uppercase text-[#0D1219] transition-colors hover:bg-white whitespace-nowrap shrink-0"
                title="AntiStrat.gg Lobby"
              >
                <Crosshair className="h-4 w-4 text-[#FF4655]" />
                <span>ANTISTRAT</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={onGoHome}
                className="inline-flex items-center gap-2 font-display text-sm font-bold tracking-[0.14em] text-[#ECE8E1]/90 transition-colors hover:text-[#1EE0B2] whitespace-nowrap shrink-0"
                title="Back to Home Lobby"
              >
                <ArrowLeft className="h-3.5 w-3.5 text-[#1EE0B2]" />
                <span className="border-l border-[#ECE8E1]/25 pl-2">HOME</span>
                <span className="hidden text-[#8B9BB4] font-semibold lg:inline">/ ANTISTRAT.GG</span>
              </button>
            )}

            {!isHome && (
              <span className="hidden h-3.5 w-px bg-[#ECE8E1]/15 md:block" aria-hidden="true" />
            )}

            {isHome ? (
              <nav aria-label="Primary navigation" className="hidden items-center gap-1 md:flex pl-1">
                {HOME_NAV_LINKS.map((link) => (
                  <button
                    key={link.id}
                    type="button"
                    onClick={() => onSelectSection(link.id)}
                    className="px-3 py-1.5 font-display text-xs font-bold tracking-[0.12em] uppercase text-[#ECE8E1]/70 transition-colors hover:text-[#1EE0B2] whitespace-nowrap"
                  >
                    {link.label}
                  </button>
                ))}
              </nav>
            ) : (
              /* Compact Inline Filter Controls (Match Details mode only) */
              <div className="hidden flex-wrap items-center gap-2 md:flex">
                {/* Grouped 13-Map Selector + Active Pool / Classic Badge */}
                <div className="flex items-center gap-1.5">
                  <select
                    aria-label="Map selection"
                    value={filters.map}
                    onChange={(e) => onChange({ map: e.target.value as MapId, player: 'All' })}
                    className="h-[26px] border border-[#1EE0B2]/45 bg-[#0F1923]/95 px-2 font-display text-xs font-bold uppercase tracking-[0.06em] text-[#ECE8E1] focus:border-[#1EE0B2]"
                  >
                    <optgroup label={`Active Competitive Pool (${ACTIVE_POOL_MAPS.length})`}>
                      {ACTIVE_POOL_MAPS.map((mapId: MapId) => (
                        <option key={mapId} value={mapId}>
                          {mapId}
                        </option>
                      ))}
                    </optgroup>
                    <optgroup label={`Classic / Out of Rotation (${CLASSIC_MAPS.length})`}>
                      {CLASSIC_MAPS.map((mapId: MapId) => (
                        <option key={mapId} value={mapId}>
                          {mapId}
                        </option>
                      ))}
                    </optgroup>
                  </select>
                  <span
                    className={`hidden xl:inline-flex items-center px-1.5 py-0.5 font-mono text-[9px] font-bold uppercase tracking-wider border whitespace-nowrap ${
                      isActivePool(filters.map)
                        ? 'border-[#1EE0B2]/50 bg-[#1EE0B2]/12 text-[#1EE0B2]'
                        : 'border-[#E8C362]/45 bg-[#E8C362]/10 text-[#E8C362]'
                    }`}
                  >
                    {getMapPoolLabel(filters.map)}
                  </span>
                </div>

                {/* Team Select */}
                <select
                  aria-label="Opponent Team"
                  value={filters.team}
                  onChange={(e) => onChange({ team: e.target.value, player: 'All' })}
                  className="h-[26px] border border-[#ECE8E1]/14 bg-[#0F1923]/90 px-2 font-mono text-[11px] font-medium text-[#ECE8E1] focus:border-[#1EE0B2]"
                >
                  <option value="All">All Teams ({totalLoadedMatches})</option>
                  {teams.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>

                {/* Buy Type Select */}
                <select
                  aria-label="Buy Type"
                  value={filters.buyType}
                  onChange={(e) => onChange({ buyType: e.target.value as BuyFilter })}
                  className="h-[26px] border border-[#ECE8E1]/14 bg-[#0F1923]/90 px-2 font-mono text-[11px] font-medium text-[#ECE8E1] focus:border-[#1EE0B2]"
                >
                  {BUY_OPTIONS.map((buy) => (
                    <option key={buy} value={buy}>
                      Buy: {buy}
                    </option>
                  ))}
                </select>

                {/* Player Select */}
                <select
                  aria-label="Focus Player"
                  value={filters.player}
                  onChange={(e) => onChange({ player: e.target.value })}
                  className="h-[26px] border border-[#ECE8E1]/14 bg-[#0F1923]/90 px-2 font-mono text-[11px] font-medium text-[#ECE8E1] focus:border-[#1EE0B2]"
                >
                  <option value="All">All Players</option>
                  {players.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>

          {/* Right Actions & Lobby Telemetry Counters */}
          <div className="flex items-center gap-2 shrink-0 py-1.5">
            {isHome && (
              <div className="hidden items-center gap-3 pr-2 font-mono text-[10.5px] text-[#8B9BB4] lg:flex">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2 w-2 val-diamond border border-[#1EE0B2]" aria-hidden="true" />
                  <strong className="text-[#ECE8E1] tabular-nums">{totalLoadedMatches}</strong> MATCHES
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2 w-2 val-diamond border border-[#E8C362]" aria-hidden="true" />
                  <strong className="text-[#ECE8E1] tabular-nums">{teams.length}</strong> TEAMS
                </span>
              </div>
            )}

            <button
              type="button"
              onClick={onOpenUpload}
              className="inline-flex items-center gap-1.5 border border-[#ECE8E1]/20 bg-[#15222F]/80 px-3 py-1.5 font-display text-xs font-bold tracking-[0.09em] uppercase text-[#ECE8E1] transition-colors hover:border-[#1EE0B2] hover:text-white whitespace-nowrap shrink-0"
            >
              <Upload className="h-3.5 w-3.5 text-[#1EE0B2]" />
              <span className="hidden sm:inline">Upload GRID Log</span>
              <span className="sm:hidden">Upload</span>
            </button>

            <button
              type="button"
              onClick={onOpenBrief}
              className="inline-flex items-center gap-1.5 bg-[#1EE0B2] px-3.5 py-1.5 font-display text-xs font-bold tracking-[0.09em] uppercase text-[#09131B] transition-colors hover:bg-[#3CEBC3] whitespace-nowrap shrink-0"
            >
              <FileText className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Export Coach Brief</span>
              <span className="sm:hidden">Brief</span>
            </button>
          </div>
        </div>

        {/* Mobile Secondary Row */}
        {isHome ? (
          <nav
            aria-label="Mobile navigation"
            className="flex items-center gap-1 overflow-x-auto border-t border-[#ECE8E1]/8 px-4 py-2 md:hidden"
          >
            <span className="px-2.5 py-1 font-display text-xs font-bold uppercase text-[#1EE0B2] shrink-0">
              Home
            </span>
            {HOME_NAV_LINKS.map((link) => (
              <button
                key={link.id}
                type="button"
                onClick={() => onSelectSection(link.id)}
                className="px-2.5 py-1 font-display text-xs font-bold uppercase text-[#8B9BB4] whitespace-nowrap shrink-0"
              >
                {link.label}
              </button>
            ))}
          </nav>
        ) : (
          <div className="flex flex-wrap items-center gap-2 border-t border-[#ECE8E1]/8 px-4 py-2 md:hidden">
            <select
              aria-label="Mobile map selection"
              value={filters.map}
              onChange={(e) => onChange({ map: e.target.value as MapId, player: 'All' })}
              className="h-[28px] border border-[#1EE0B2]/45 bg-[#0F1923] px-2 font-display text-xs font-bold uppercase tracking-wider text-[#ECE8E1]"
            >
              <optgroup label={`Active Pool (${ACTIVE_POOL_MAPS.length})`}>
                {ACTIVE_POOL_MAPS.map((mapId: MapId) => (
                  <option key={mapId} value={mapId}>
                    {mapId}
                  </option>
                ))}
              </optgroup>
              <optgroup label={`Classic (${CLASSIC_MAPS.length})`}>
                {CLASSIC_MAPS.map((mapId: MapId) => (
                  <option key={mapId} value={mapId}>
                    {mapId}
                  </option>
                ))}
              </optgroup>
            </select>
            <span
              className={`inline-flex items-center px-1.5 py-0.5 font-mono text-[9px] font-bold uppercase tracking-wider border whitespace-nowrap ${
                isActivePool(filters.map)
                  ? 'border-[#1EE0B2]/50 bg-[#1EE0B2]/12 text-[#1EE0B2]'
                  : 'border-[#E8C362]/45 bg-[#E8C362]/10 text-[#E8C362]'
              }`}
            >
              {getMapPoolLabel(filters.map)}
            </span>
            <select
              aria-label="Mobile Team Filter"
              value={filters.team}
              onChange={(e) => onChange({ team: e.target.value, player: 'All' })}
              className="h-[28px] flex-1 min-w-[130px] border border-[#ECE8E1]/15 bg-[#0F1923] px-2 font-mono text-[11px] text-[#ECE8E1]"
            >
              <option value="All">All Teams ({totalLoadedMatches})</option>
              {teams.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
            <select
              aria-label="Mobile Buy Type"
              value={filters.buyType}
              onChange={(e) => onChange({ buyType: e.target.value as BuyFilter })}
              className="h-[28px] border border-[#ECE8E1]/15 bg-[#0F1923] px-2 font-mono text-[11px] text-[#ECE8E1]"
            >
              {BUY_OPTIONS.map((buy) => (
                <option key={buy} value={buy}>
                  {buy}
                </option>
              ))}
            </select>
            <select
              aria-label="Mobile Focus Player"
              value={filters.player}
              onChange={(e) => onChange({ player: e.target.value })}
              className="h-[28px] border border-[#ECE8E1]/15 bg-[#0F1923] px-2 font-mono text-[11px] text-[#ECE8E1]"
            >
              <option value="All">All Players</option>
              {players.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </div>
        )}
      </header>

      {/* Hero Scoreboard Strip — only shown on Match Details views, not on Home */}
      {!isHome && (
        <div className="mx-auto flex max-w-[1480px] flex-wrap items-center justify-between gap-4 px-4 pt-5 pb-3 sm:px-6">
          <div className="flex items-baseline gap-3.5 sm:gap-4">
            <span
              className="font-display text-4xl font-extrabold leading-none tracking-tight text-[#1EE0B2] tabular-nums sm:text-5xl"
              title="Rounds Won"
            >
              {winsCount}
            </span>
            <h1 className="font-display text-4xl font-extrabold leading-none tracking-[0.04em] text-[#ECE8E1] uppercase sm:text-5xl">
              {statusLabel}
            </h1>
            <span
              className="font-display text-4xl font-extrabold leading-none tracking-tight text-[#FF4655] tabular-nums sm:text-5xl"
              title="Rounds Lost"
            >
              {lossesCount}
            </span>
          </div>

          <div className="text-right font-mono text-[11px] leading-snug tracking-wide text-[#8B9BB4] uppercase">
            <div>{dateLabel}</div>
            <div className="text-[#8B9BB4]/85">{eventLabel}</div>
            <div className="font-semibold text-[#ECE8E1]">
              MAP - {filters.map.toUpperCase()} ({getMapPoolLabel(filters.map).toUpperCase()}) ·{' '}
              {filters.team === 'All' ? 'ALL TEAMS' : filters.team.replace(/^Opponent [A-D] \(|\)$/g, '').toUpperCase()}
            </div>
            <div className="text-[10px] text-[#1EE0B2]">
              {totalLoadedMatches} {totalLoadedMatches === 1 ? 'MATCH' : 'MATCHES'} LOADED · GRID
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
