import { ArrowLeftRight, Crosshair, Shield, Skull, Star } from 'lucide-react';
import { GridRound, Side } from '../types/grid';

interface ValorantRoundStripProps {
  defenseRounds: GridRound[];
  attackRounds: GridRound[];
  activeSide: Side;
  selectedRoundId: string | null;
  onSelectAll: (side: Side) => void;
  onSelectRound: (round: GridRound) => void;
}

export function ValorantRoundStrip({
  defenseRounds,
  attackRounds,
  activeSide,
  selectedRoundId,
  onSelectAll,
  onSelectRound,
}: ValorantRoundStripProps) {
  const renderRoundTile = (r: GridRound) => {
    const isSelected = selectedRoundId === r.roundId;
    const teamBarPct = Math.min(100, Math.max(14, Math.round((r.loadoutValue / 24500) * 100)));
    // Estimate opponent loadout slightly offset for visual econ comparison like Valorant scoreboard
    const enemyLoadoutPct = Math.min(
      100,
      Math.max(
        14,
        r.buyType === 'Pistol'
          ? 18
          : r.buyType === 'Eco'
          ? r.won
            ? 82
            : 58
          : r.won
          ? 76
          : 92
      )
    );
    const hasOp = Boolean(r.operatorPickup);
    const opKilled = r.duels.some((d) => d.isOperator && d.outcome === 'kill');

    return (
      <button
        key={r.roundId}
        type="button"
        onClick={() => onSelectRound(r)}
        aria-pressed={isSelected}
        aria-label={`Round ${r.roundNumber} (${r.side}, ${r.buyType}, ${r.won ? 'Won' : 'Lost'}${hasOp ? ', Operator' : ''})`}
        title={`${r.roundId} · ${r.setupName} (${r.buyType}) · Red bar = Est. Enemy Econ`}
        className={`group flex w-[42px] shrink-0 flex-col items-center border px-1 py-1.5 transition-colors ${
          isSelected
            ? 'border-[#1EE0B2] bg-[#1EE0B2]/12 shadow-[inset_0_0_0_1px_rgba(30,224,178,0.45)]'
            : 'border-transparent bg-[#15222F]/55 hover:border-[#ECE8E1]/30 hover:bg-[#192836]'
        }`}
      >
        <span
          className={`font-mono text-[10px] font-bold tabular-nums leading-none ${
            isSelected ? 'text-[#1EE0B2]' : 'text-[#ECE8E1]/85 group-hover:text-white'
          }`}
        >
          {r.roundNumber}
        </span>

        {/* Side-by-side mini loadout bars (Teal = Scouted Team, Red = Opponent) */}
        <div className="mt-2 flex h-9 w-full items-end justify-center gap-1 px-0.5">
          <div
            className="w-1.5 bg-[#1EE0B2] transition-all"
            style={{ height: `${teamBarPct}%` }}
            aria-hidden="true"
          />
          <div
            className="w-1.5 bg-[#FF4655] transition-all"
            style={{ height: `${enemyLoadoutPct}%` }}
            aria-hidden="true"
          />
        </div>

        {/* Outcome / Operator icon underneath */}
        <div className="mt-2 flex h-4 w-4 items-center justify-center">
          {opKilled ? (
            <Star className="h-3 w-3 fill-[#E8C362] text-[#E8C362]" />
          ) : hasOp && r.won ? (
            <Crosshair className="h-3 w-3 text-[#1EE0B2]" />
          ) : r.won ? (
            <Shield className="h-3 w-3 text-[#1EE0B2]" />
          ) : (
            <Skull className="h-3 w-3 text-[#FF4655]" />
          )}
        </div>
      </button>
    );
  };

  return (
    <section
      aria-label="Round timeline strip"
      className="border-y border-[#ECE8E1]/10 bg-[#0B131B]/35 px-2.5 py-2"
    >
      {/* Legend Row — placed above scrollable strip so text never clips on any viewport */}
      <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2 px-0.5 font-mono text-[9.5px] uppercase tracking-wider text-[#8B9BB4]">
        <span>Round Economy &amp; Outcome (Red = Est. Enemy)</span>
        <div className="flex items-center gap-3">
          <span className="inline-flex items-center gap-1">
            <Star className="h-2.5 w-2.5 fill-[#E8C362] text-[#E8C362]" /> Op Kill
          </span>
          <span className="inline-flex items-center gap-1">
            <Shield className="h-2.5 w-2.5 text-[#1EE0B2]" /> Win
          </span>
          <span className="inline-flex items-center gap-1">
            <Skull className="h-2.5 w-2.5 text-[#FF4655]" /> Loss
          </span>
        </div>
      </div>

      <div className="overflow-x-auto pb-0.5">
        <div className="flex min-w-max items-stretch gap-1">
          {/* ALL ROUNDS summary toggle */}
          <button
            type="button"
            onClick={() => onSelectAll(activeSide)}
            aria-pressed={selectedRoundId === null}
            className={`flex w-[54px] shrink-0 flex-col items-center justify-center border px-1.5 py-2 transition-colors ${
              selectedRoundId === null
                ? 'border-[#1EE0B2] bg-[#1EE0B2]/16 text-[#1EE0B2]'
                : 'border-[#ECE8E1]/12 bg-[#15222F]/55 text-[#8B9BB4] hover:text-white'
            }`}
          >
            <span className="font-display text-xs font-extrabold tracking-[0.1em] uppercase leading-tight">
              ALL
            </span>
            <span className="mt-0.5 font-mono text-[9px] uppercase text-[#ECE8E1]/70">
              {activeSide === 'Defense' ? 'DEF' : 'ATK'}
            </span>
          </button>

          {/* Defense Half */}
          <div className="flex items-stretch gap-0.5">
            {defenseRounds.map(renderRoundTile)}
          </div>

          {/* Halftime Side-Swap Icon */}
          <button
            type="button"
            onClick={() => onSelectAll(activeSide === 'Defense' ? 'Attack' : 'Defense')}
            title="Switch between Defense & Attack halves"
            aria-label={`Switch half (currently ${activeSide})`}
            className="mx-1.5 flex w-7 shrink-0 flex-col items-center justify-center text-[#ECE8E1]/65 transition-colors hover:text-[#1EE0B2]"
          >
            <ArrowLeftRight className="h-4 w-4" />
          </button>

          {/* Attack Half */}
          <div className="flex items-stretch gap-0.5">
            {attackRounds.map(renderRoundTile)}
          </div>
        </div>
      </div>
    </section>
  );
}
