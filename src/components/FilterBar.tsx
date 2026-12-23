import { RotateCcw } from 'lucide-react';
import { BuyFilter, FilterState, MapId, Side } from '../types/grid';
import { ALL_MAPS } from '../data/sampleMatches';

interface FilterBarProps {
  filters: FilterState;
  teams: string[];
  players: string[];
  matchesCount: number;
  roundsCount: number;
  totalLoadedMatches: number;
  onChange: (next: Partial<FilterState>) => void;
  onReset: () => void;
}

const BUY_OPTIONS: BuyFilter[] = ['All', 'Full Buy', 'Eco', 'Pistol'];
const SIDES: Side[] = ['Defense', 'Attack'];

export function FilterBar({
  filters,
  teams,
  players,
  matchesCount,
  roundsCount,
  totalLoadedMatches,
  onChange,
  onReset,
}: FilterBarProps) {
  const isDirty =
    filters.map !== 'Ascent' ||
    filters.side !== 'Defense' ||
    filters.buyType !== 'All' ||
    filters.team !== 'Opponent A (Sentinels)' ||
    filters.player !== 'All';

  return (
    <section
      aria-label="Scouting filters"
      className="no-print border-b border-slate-800/80 bg-[#0E1420]"
    >
      <div className="mx-auto flex max-w-[1480px] flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <div className="flex flex-wrap items-center gap-3">
          {/* Map Segmented Control */}
          <div className="flex flex-col gap-1">
            <span className="font-mono text-[10px] font-medium tracking-wider text-slate-400">
              Map
            </span>
            <div
              role="group"
              aria-label="Map selection"
              className="flex items-center rounded-lg border border-slate-800 bg-[#0B0F17] p-0.5"
            >
              {ALL_MAPS.map((mapId: MapId) => {
                const active = filters.map === mapId;
                return (
                  <button
                    key={mapId}
                    type="button"
                    aria-pressed={active}
                    onClick={() => onChange({ map: mapId, player: 'All' })}
                    className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-[#00AEEF] text-[#07111C]'
                        : 'text-slate-300 hover:bg-slate-800/60 hover:text-white'
                    }`}
                  >
                    {mapId}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Side Segmented Control */}
          <div className="flex flex-col gap-1">
            <span className="font-mono text-[10px] font-medium tracking-wider text-slate-400">
              Side
            </span>
            <div
              role="group"
              aria-label="Side selection"
              className="flex items-center rounded-lg border border-slate-800 bg-[#0B0F17] p-0.5"
            >
              {SIDES.map((side) => {
                const active = filters.side === side;
                return (
                  <button
                    key={side}
                    type="button"
                    aria-pressed={active}
                    onClick={() => onChange({ side })}
                    className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-slate-700/90 text-white'
                        : 'text-slate-300 hover:bg-slate-800/60 hover:text-white'
                    }`}
                  >
                    {side}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Buy Type Segmented Control */}
          <div className="flex flex-col gap-1">
            <span className="font-mono text-[10px] font-medium tracking-wider text-slate-400">
              Buy Type
            </span>
            <div
              role="group"
              aria-label="Buy type selection"
              className="flex items-center rounded-lg border border-slate-800 bg-[#0B0F17] p-0.5"
            >
              {BUY_OPTIONS.map((buy) => {
                const active = filters.buyType === buy;
                return (
                  <button
                    key={buy}
                    type="button"
                    aria-pressed={active}
                    onClick={() => onChange({ buyType: buy })}
                    className={`rounded-md px-2.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-slate-700/90 text-white'
                        : 'text-slate-300 hover:bg-slate-800/60 hover:text-white'
                    }`}
                  >
                    {buy}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Opponent / Team Dropdown */}
          <label className="flex flex-col gap-1">
            <span className="font-mono text-[10px] font-medium tracking-wider text-slate-400">
              Team / Opponent
            </span>
            <select
              aria-label="Opponent Team"
              value={filters.team}
              onChange={(e) => onChange({ team: e.target.value, player: 'All' })}
              className="h-[34px] rounded-lg border border-slate-800 bg-[#0B0F17] px-3 text-xs font-semibold text-slate-100 transition-colors hover:border-slate-700 focus:border-[#00AEEF]"
            >
              <option value="All">All Teams ({totalLoadedMatches} Matches)</option>
              {teams.map((team) => (
                <option key={team} value={team}>
                  {team}
                </option>
              ))}
            </select>
          </label>

          {/* Focus Player Dropdown */}
          <label className="flex flex-col gap-1">
            <span className="font-mono text-[10px] font-medium tracking-wider text-slate-400">
              Focus Player
            </span>
            <select
              aria-label="Focus Player"
              value={filters.player}
              onChange={(e) => onChange({ player: e.target.value })}
              className="h-[34px] min-w-[140px] rounded-lg border border-slate-800 bg-[#0B0F17] px-3 text-xs font-semibold text-slate-100 transition-colors hover:border-slate-700 focus:border-[#00AEEF]"
            >
              <option value="All">All Players</option>
              {players.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </label>
        </div>

        {/* Live Scope Summary & Reset */}
        <div className="flex items-center gap-3 self-end pb-1">
          <div className="flex items-center gap-2 font-mono text-[11px] text-slate-400 tabular-nums whitespace-nowrap">
            <span>
              <strong className="font-semibold text-slate-100">{matchesCount}</strong>{' '}
              {matchesCount === 1 ? 'match' : 'matches'}
            </span>
            <span aria-hidden="true" className="text-slate-700">·</span>
            <span>
              <strong className="font-semibold text-slate-100">{roundsCount}</strong>{' '}
              {roundsCount === 1 ? 'round' : 'rounds'}
            </span>
            <span aria-hidden="true" className="text-slate-700">·</span>
            <span>
              <strong className="font-semibold text-[#00AEEF]">{totalLoadedMatches}</strong> loaded
            </span>
          </div>

          {isDirty && (
            <button
              type="button"
              onClick={onReset}
              className="inline-flex items-center gap-1.5 rounded-md border border-slate-800 bg-[#111827] px-2.5 py-1 text-[11px] font-medium text-slate-300 transition-colors hover:border-slate-700 hover:text-white whitespace-nowrap shrink-0"
            >
              <RotateCcw className="h-3 w-3" />
              Reset
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
