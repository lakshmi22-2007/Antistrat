import { AlertTriangle, Crosshair, Target } from 'lucide-react';
import { OperatorStats, VulnerableWindow } from '../types/grid';
import { formatRoundTime } from '../utils/analytics';

interface RightPanelProps {
  operatorStats: OperatorStats;
  vulnerableWindows: VulnerableWindow[];
  overallWinRatePct: number;
  highlightedRoundId: string | null;
  onSelectRoundId: (roundId: string, jumpToSec: number) => void;
}

export function RightPanel({
  operatorStats,
  vulnerableWindows,
  overallWinRatePct,
  highlightedRoundId,
  onSelectRoundId,
}: RightPanelProps) {
  const severityStyle = (sev: VulnerableWindow['severity']) => {
    if (sev === 'critical') {
      return { text: 'text-red-400', label: 'Critical', border: 'border-red-500/30', bg: 'bg-red-500/10' };
    }
    if (sev === 'high') {
      return { text: 'text-amber-400', label: 'High', border: 'border-amber-500/30', bg: 'bg-amber-500/10' };
    }
    return { text: 'text-sky-400', label: 'Moderate', border: 'border-sky-500/30', bg: 'bg-sky-500/10' };
  };

  return (
    <div className="flex h-full flex-col gap-3">
      {/* Operator Economy Card */}
      <section
        aria-label="Operator Economy Profiler"
        className="rounded-xl border border-slate-800/90 bg-[#111827] p-3.5"
      >
        <div className="flex items-start justify-between gap-2">
          <div>
            <h2 className="flex items-center gap-2 text-sm font-bold tracking-tight text-white">
              <Crosshair className="h-4 w-4 text-[#00AEEF]" />
              Operator Economy Profile
            </h2>
            <p className="mt-0.5 font-mono text-[10.5px] text-slate-400">
              Primary: <span className="text-slate-200">{operatorStats.primaryOpPlayer}</span> · Trigger:{' '}
              <span className="text-slate-200">{operatorStats.topTrigger}</span>
            </p>
          </div>
          <div className="text-right">
            <span className="font-mono text-[10px] text-slate-400">Round WR</span>
            <div className="font-mono text-base font-bold text-[#00AEEF] tabular-nums leading-tight">
              {overallWinRatePct}%
            </div>
          </div>
        </div>

        {/* 4 Metric Cells separated cleanly */}
        <div className="mt-3 grid grid-cols-2 gap-2">
          <div className="rounded-lg border border-slate-800/80 bg-[#0B0F17] px-2.5 py-2">
            <div className="text-[10.5px] text-slate-400">Full Buy Op Pick</div>
            <div className="mt-0.5 flex items-baseline gap-1.5">
              <span className="font-mono text-lg font-bold text-white tabular-nums">
                {operatorStats.fullBuyPickRatePct}%
              </span>
              <span className="font-mono text-[10px] text-slate-400 tabular-nums">
                {operatorStats.fullBuyOpRoundsCount}/{operatorStats.fullBuyRoundsCount}
              </span>
            </div>
          </div>

          <div className="rounded-lg border border-slate-800/80 bg-[#0B0F17] px-2.5 py-2">
            <div className="text-[10.5px] text-slate-400">Post-Pistol Force</div>
            <div className="mt-0.5 flex items-baseline gap-1.5">
              <span className="font-mono text-lg font-bold text-amber-400 tabular-nums">
                {operatorStats.postPistolForcePct}%
              </span>
              <span className="font-mono text-[10px] text-slate-400 tabular-nums">
                {operatorStats.postPistolOpCount}/{operatorStats.postPistolRoundsCount}
              </span>
            </div>
          </div>

          <div className="rounded-lg border border-slate-800/80 bg-[#0B0F17] px-2.5 py-2">
            <div className="text-[10.5px] text-slate-400">Avg. First Contact</div>
            <div className="mt-0.5 font-mono text-lg font-bold text-white tabular-nums">
              {formatRoundTime(operatorStats.avgFirstContactSec)}
            </div>
          </div>

          <div className="rounded-lg border border-slate-800/80 bg-[#0B0F17] px-2.5 py-2">
            <div className="text-[10.5px] text-slate-400">Op Duel Record</div>
            <div className="mt-0.5 flex items-baseline gap-1.5">
              <span className="font-mono text-lg font-bold text-[#00AEEF] tabular-nums">
                {operatorStats.opKdRatio}
              </span>
              <span className="font-mono text-[10px] text-slate-400 tabular-nums">
                {operatorStats.opKills}K / {operatorStats.opDeaths}D
              </span>
            </div>
          </div>
        </div>

        {/* Aggression vs Anchor Gauge */}
        <div className="mt-3 border-t border-slate-800/80 pt-2.5">
          <div className="flex items-center justify-between text-[11px]">
            <span className="font-semibold text-slate-300">Aggression vs. Anchor</span>
            <span className="font-mono font-semibold text-[#00AEEF] tabular-nums">
              {operatorStats.styleLabel} ({operatorStats.aggressionIndex}/100)
            </span>
          </div>

          <div className="relative mt-2 h-2 w-full rounded-full bg-gradient-to-r from-sky-500/35 via-slate-700/70 to-amber-500/50">
            {/* Center neutral tick */}
            <span
              aria-hidden="true"
              className="absolute left-1/2 top-0 h-2 w-px bg-slate-500/60"
            />
            {/* Indicator marker */}
            <div
              role="meter"
              aria-label="Operator aggression index"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={operatorStats.aggressionIndex}
              className="absolute top-1/2 h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[#0B0F17] bg-[#00AEEF] shadow transition-all duration-300"
              style={{ left: `${Math.max(4, Math.min(96, operatorStats.aggressionIndex))}%` }}
            />
          </div>

          <div className="mt-1 flex items-center justify-between font-mono text-[9.5px] text-slate-400">
            <span>Deep Anchor</span>
            <span>Balanced</span>
            <span>Aggressive Peek</span>
          </div>
        </div>
      </section>

      {/* Top 3 Auto-Detected Vulnerable Windows */}
      <section
        aria-label="Top 3 Auto-Detected Vulnerable Windows"
        className="flex flex-1 flex-col rounded-xl border border-slate-800/90 bg-[#111827] p-3.5"
      >
        <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-slate-800/80">
          <h2 className="flex items-center gap-2 text-sm font-bold tracking-tight text-white">
            <AlertTriangle className="h-4 w-4 text-amber-400" />
            Vulnerable Windows
          </h2>
          <span className="font-mono text-[10px] text-slate-400">
            Auto-detected · Top 3
          </span>
        </div>

        {vulnerableWindows.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center py-6 text-center">
            <Target className="h-6 w-6 text-slate-600" />
            <p className="mt-2 text-xs text-slate-400">
              No rounds match the active filters to detect exploit windows.
            </p>
          </div>
        ) : (
          <div className="mt-2.5 flex flex-1 flex-col gap-2">
            {vulnerableWindows.map((vw, idx) => {
              const sev = severityStyle(vw.severity);
              return (
                <article
                  key={vw.id}
                  className="rounded-lg border border-slate-800/90 bg-[#0B0F17] p-2.5 transition-colors hover:border-slate-700"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 font-mono text-[10px] text-slate-400">
                        <span className={`font-bold ${sev.text}`}>
                          0{idx + 1} · {sev.label}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="text-slate-200 tabular-nums">{vw.timeRangeLabel}</span>
                      </div>
                      <h3 className="mt-0.5 text-[11.5px] font-bold text-white leading-snug">
                        {vw.title}
                      </h3>
                    </div>

                    <span
                      className={`shrink-0 rounded border px-1.5 py-0.5 font-mono text-[10.5px] font-bold tabular-nums ${sev.border} ${sev.bg} ${sev.text}`}
                    >
                      -{vw.winRateDropPct}% WR
                    </span>
                  </div>

                  <p className="mt-1 text-[11px] leading-snug text-slate-300">
                    {vw.description}
                  </p>

                  <p className="mt-1 text-[10.5px] leading-snug text-[#7CD6FA]">
                    <span className="font-semibold text-[#00AEEF]">Call:</span> {vw.exploitPlay}
                  </p>

                  {/* Clickable GRID Round ID badges */}
                  <div className="mt-1.5 flex flex-wrap items-center gap-1">
                    {vw.supportingRoundIds.map((rid) => {
                      const isActive = highlightedRoundId === rid;
                      return (
                        <button
                          key={rid}
                          type="button"
                          onClick={() => onSelectRoundId(rid, vw.startSec)}
                          className={`rounded border px-1.5 py-0.5 font-mono text-[9.5px] font-semibold transition-colors tabular-nums ${
                            isActive
                              ? 'border-[#00AEEF] bg-[#00AEEF] text-[#07111C]'
                              : 'border-slate-700/80 bg-[#111827] text-slate-300 hover:border-[#00AEEF]/60 hover:text-white'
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
        )}
      </section>
    </div>
  );
}
