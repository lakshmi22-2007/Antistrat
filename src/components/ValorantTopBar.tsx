import { ArrowLeft, FileText, Upload } from 'lucide-react';
import { BuyFilter, FilterState, MapId } from '../types/grid';
import { ALL_MAPS } from '../data/sampleMatches';

interface ValorantTopBarProps {
  filters: FilterState;
  teams: string[];
  players: string[];
  totalLoadedMatches: number;
  winsCount: number;
  lossesCount: number;
  eventLabel: string;
  dateLabel: string;
  onChange: (next: Partial<FilterState>) => void;
  onResetAll: () => void;
  onOpenUpload: () => void;
  onOpenBrief: () => void;
}

const BUY_OPTIONS: BuyFilter[] = ['All', 'Full Buy', 'Eco', 'Pistol'];

export function ValorantTopBar({
  filters,
  teams,
  players,
  totalLoadedMatches,
  winsCount,
  lossesCount,
  eventLabel,
  dateLabel,
  onChange,
  onResetAll,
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
      {/* Slim Top Navigation Strip — mirrors Valorant's "← MATCH DETAILS" header */}
      <header className="border-b border-[#ECE8E1]/10 bg-[#0B131B]/75 backdrop-blur-sm">
        <div className="mx-auto flex max-w-[1480px] flex-wrap items-center justify-between gap-3 px-4 py-2 sm:px-6">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={onResetAll}
              className="inline-flex items-center gap-2 font-display text-sm font-bold tracking-[0.14em] text-[#ECE8E1]/85 transition-colors hover:text-[#1EE0B2] whitespace-nowrap shrink-0"
              title="Reset scouting filters"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span className="border-l border-[#ECE8E1]/25 pl-2">ANTISTRAT.GG</span>
            </button>

            <span className="hidden h-3.5 w-px bg-[#ECE8E1]/15 md:block" aria-hidden="true" />

            {/* Compact Inline Filter Controls */}
            <div className="hidden flex-wrap items-center gap-2 md:flex">
              {/* Map Switcher */}
              <div
                role="group"
                aria-label="Map selection"
                className="flex items-center border border-[#ECE8E1]/12 bg-[#0F1923]/80"
              >
                {ALL_MAPS.map((mapId: MapId) => {
                  const active = filters.map === mapId;
                  return (
                    <button
                      key={mapId}
                      type="button"
                      aria-pressed={active}
                      onClick={() => onChange({ map: mapId, player: 'All' })}
                      className={`px-2.5 py-1 font-display text-xs font-bold tracking-[0.08em] uppercase transition-colors whitespace-nowrap ${
                        active
                          ? 'bg-[#1EE0B2] text-[#0B131B]'
                          : 'text-[#8B9BB4] hover:text-white'
                      }`}
                    >
                      {mapId}
                    </button>
                  );
                })}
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
          </div>

          {/* Right Actions */}
          <div className="flex items-center gap-2 shrink-0">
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

        {/* Mobile Compact Filter Row */}
        <div className="flex flex-wrap items-center gap-2 border-t border-[#ECE8E1]/8 px-4 py-2 md:hidden">
          <div role="group" aria-label="Mobile map selection" className="flex border border-[#ECE8E1]/15">
            {ALL_MAPS.map((mapId: MapId) => (
              <button
                key={mapId}
                type="button"
                aria-pressed={filters.map === mapId}
                onClick={() => onChange({ map: mapId, player: 'All' })}
                className={`px-2.5 py-1 font-display text-xs font-bold uppercase ${
                  filters.map === mapId ? 'bg-[#1EE0B2] text-[#0B131B]' : 'text-[#8B9BB4]'
                }`}
              >
                {mapId}
              </button>
            ))}
          </div>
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
        </div>
      </header>

      {/* Hero Scoreboard Strip — exact visual hierarchy of "14 VICTORY 12" in reference */}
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
            MAP - {filters.map.toUpperCase()} · {filters.team === 'All' ? 'ALL TEAMS' : filters.team.replace(/^Opponent [A-D] \(|\)$/g, '').toUpperCase()}
          </div>
          <div className="text-[10px] text-[#1EE0B2]">
            {totalLoadedMatches} {totalLoadedMatches === 1 ? 'MATCH' : 'MATCHES'} LOADED · GRID
          </div>
        </div>
      </div>
    </div>
  );
}
