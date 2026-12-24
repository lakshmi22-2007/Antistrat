import { Check, Copy, Download, Printer, X } from 'lucide-react';
import { useState } from 'react';
import { ComputedAnalytics, FilterState } from '../types/grid';
import { getMapPoolLabel } from '../data/maps';
import { formatRoundTime } from '../utils/analytics';
import { generateCoachBriefMarkdown } from '../utils/exportBrief';

interface CoachBriefModalProps {
  isOpen: boolean;
  analytics: ComputedAnalytics;
  filters: FilterState;
  onClose: () => void;
}

export function CoachBriefModal({
  isOpen,
  analytics,
  filters,
  onClose,
}: CoachBriefModalProps) {
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const { operatorStats, vulnerableWindows, topSetups, coverageBuckets, rounds, matchesCount } =
    analytics;
  const gapBuckets = coverageBuckets.filter((b) => b.isGap);
  const teamLabel = filters.team === 'All' ? 'All Scouted Teams' : filters.team;
  const playerLabel = filters.player === 'All' ? 'Full Roster' : filters.player;

  const handleDownloadMarkdown = () => {
    const md = generateCoachBriefMarkdown(analytics, filters);
    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const slug = `${filters.map}-${filters.side}-${teamLabel}`
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
    const a = document.createElement('a');
    a.href = url;
    a.download = `antistrat-brief-${slug}.md`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const handleCopyMarkdown = async () => {
    try {
      const md = generateCoachBriefMarkdown(analytics, filters);
      await navigator.clipboard.writeText(md);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="brief-modal-title"
      className="print-only-root fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="print-only-root flex max-h-[90vh] w-full max-w-4xl flex-col border border-[#ECE8E1]/20 bg-[#15222F] shadow-2xl overflow-hidden">
        {/* Modal Chrome (hidden on print) */}
        <div className="no-print flex flex-col gap-3 border-b border-[#ECE8E1]/12 bg-[#0F1923] px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-5">
          <div className="flex items-start justify-between gap-2 min-w-0">
            <div className="min-w-0">
              <h2 id="brief-modal-title" className="font-display text-xl font-bold tracking-wide uppercase text-[#ECE8E1] whitespace-nowrap">
                Export Coach Brief
              </h2>
              <p className="text-xs text-[#8B9BB4] sm:truncate">
                1-page pre-match scouting report synced to your active filters
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close coach brief modal"
              className="p-1.5 text-[#8B9BB4] hover:bg-[#192836] hover:text-white shrink-0 sm:hidden"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleCopyMarkdown}
              className="inline-flex items-center gap-1.5 border border-[#ECE8E1]/20 bg-[#15222F] px-2.5 py-1.5 font-display text-xs font-bold uppercase tracking-wider text-[#ECE8E1] hover:border-[#ECE8E1]/40 whitespace-nowrap sm:px-3"
            >
              {copied ? <Check className="h-3.5 w-3.5 text-[#1EE0B2]" /> : <Copy className="h-3.5 w-3.5" />}
              {copied ? 'Copied' : 'Copy MD'}
            </button>
            <button
              type="button"
              onClick={handleDownloadMarkdown}
              className="inline-flex items-center gap-1.5 border border-[#ECE8E1]/20 bg-[#15222F] px-2.5 py-1.5 font-display text-xs font-bold uppercase tracking-wider text-[#ECE8E1] hover:border-[#1EE0B2] whitespace-nowrap sm:px-3"
            >
              <Download className="h-3.5 w-3.5 text-[#1EE0B2]" />
              Download .md
            </button>
            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 bg-[#1EE0B2] px-3 py-1.5 font-display text-xs font-bold uppercase tracking-wider text-[#0B131B] hover:bg-[#3CEBC3] whitespace-nowrap sm:px-3.5"
            >
              <Printer className="h-3.5 w-3.5" />
              Print / Save PDF
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close coach brief modal"
              className="hidden p-1.5 text-[#8B9BB4] hover:bg-[#192836] hover:text-white sm:inline-flex"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Formatted 1-Page Report Paper Surface */}
        <div className="print-only-root overflow-y-auto p-6 sm:p-8 bg-white text-slate-900">
          {/* Report Header */}
          <div className="flex flex-col gap-2 border-b-2 border-slate-900 pb-4 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                <span className="text-xl font-extrabold tracking-tight text-slate-900">
                  AntiStrat<span className="text-[#0088BC]">.gg</span>
                </span>
                <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  Pre-Match Coach Brief
                </span>
              </div>
              <h3 className="mt-1 text-lg font-bold leading-snug text-slate-900">
                {teamLabel} — {filters.map} ({getMapPoolLabel(filters.map)} · {filters.side})
              </h3>
              <p className="mt-0.5 font-mono text-[11px] leading-relaxed text-slate-600">
                Buy Filter: {filters.buyType} · Focus: {playerLabel} · Sample: {matchesCount}{' '}
                {matchesCount === 1 ? 'match' : 'matches'} / {rounds.length}{' '}
                {rounds.length === 1 ? 'round' : 'rounds'} · WR: {analytics.overallWinRatePct}%
              </p>
            </div>
            <div className="font-mono text-[11px] text-slate-500 shrink-0 sm:text-right sm:whitespace-nowrap">
              <div>VAL / GC Tactical Scouting</div>
              <div>{new Date().toISOString().slice(0, 10)}</div>
            </div>
          </div>

          {/* Section 1: Operator Threat Snapshot */}
          <div className="mt-5">
            <h4 className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#0088BC]">
              01. Operator Threat Profile
            </h4>
            <div className="mt-2 grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="rounded border border-slate-200 bg-slate-50 p-2.5">
                <div className="text-[10px] text-slate-500">Full Buy Op Pick</div>
                <div className="mt-0.5 font-mono text-lg font-bold text-slate-900 tabular-nums">
                  {operatorStats.fullBuyPickRatePct}%
                </div>
              </div>
              <div className="rounded border border-slate-200 bg-slate-50 p-2.5">
                <div className="text-[10px] text-slate-500">Post-Pistol Force</div>
                <div className="mt-0.5 font-mono text-lg font-bold text-slate-900 tabular-nums">
                  {operatorStats.postPistolForcePct}%
                </div>
              </div>
              <div className="rounded border border-slate-200 bg-slate-50 p-2.5">
                <div className="text-[10px] text-slate-500">Avg. First Contact</div>
                <div className="mt-0.5 font-mono text-lg font-bold text-slate-900 tabular-nums">
                  {operatorStats.avgFirstContactSec !== null
                    ? formatRoundTime(operatorStats.avgFirstContactSec)
                    : 'N/A'}
                </div>
              </div>
              <div className="rounded border border-slate-200 bg-slate-50 p-2.5">
                <div className="text-[10px] text-slate-500">Aggression Index</div>
                <div className="mt-0.5 font-mono text-lg font-bold text-slate-900 tabular-nums">
                  {operatorStats.aggressionIndex !== null
                    ? `${operatorStats.aggressionIndex}/100`
                    : 'N/A'}
                </div>
              </div>
            </div>
            <p className="mt-2 text-xs text-slate-600">
              Primary Operator: <strong className="text-slate-900">{operatorStats.primaryOpPlayer}</strong> ·
              Positioning Style: <strong className="text-slate-900">{operatorStats.styleLabel}</strong> ·
              Duel Record: <strong className="text-slate-900">{operatorStats.opKills}K / {operatorStats.opDeaths}D ({operatorStats.opKdRatio} K/D)</strong> ·
              Top Trigger: <strong className="text-slate-900">{operatorStats.topTrigger}</strong>
            </p>
          </div>

          {/* Section 2: Top 3 Vulnerable Windows */}
          <div className="mt-5">
            <h4 className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#0088BC]">
              02. Priority Anti-Strat Windows
            </h4>
            <div className="mt-2 space-y-2.5">
              {vulnerableWindows.map((vw, idx) => (
                <div key={vw.id} className="rounded border border-slate-200 p-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-slate-900">
                      {idx + 1}. {vw.title} ({vw.timeRangeLabel})
                    </span>
                    <span className="font-mono text-[11px] font-bold text-red-700">
                      -{vw.winRateDropPct}% WR Drop
                    </span>
                  </div>
                  <p className="mt-1 text-[11.5px] leading-snug text-slate-700">{vw.description}</p>
                  <p className="mt-1 text-[11.5px] font-medium text-slate-900">
                    Counter Call: <span className="font-normal text-slate-700">{vw.exploitPlay}</span>
                  </p>
                  <p className="mt-1 font-mono text-[10px] text-slate-500">
                    Evidence Rounds: {vw.supportingRoundIds.join(', ')}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Section 3: Coverage Gaps */}
          <div className="mt-5">
            <h4 className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#0088BC]">
              03. Mid-Round Utility Gaps
            </h4>
            {gapBuckets.length === 0 ? (
              <p className="mt-1.5 text-xs text-slate-600">
                No utility coverage gaps below 60% detected under the active filters.
              </p>
            ) : (
              <div className="mt-2 flex flex-wrap gap-2">
                {gapBuckets.map((g) => (
                  <span
                    key={g.label}
                    className="rounded border border-amber-300 bg-amber-50 px-2 py-1 font-mono text-[11px] text-amber-900"
                  >
                    {g.label}: {g.coveragePct}% cov
                    {g.opDeathsInBucket > 0
                      ? ` (${g.opDeathsInBucket} Op death${g.opDeathsInBucket === 1 ? '' : 's'})`
                      : ''}
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Section 4: Top 5 Default Setups */}
          <div className="mt-5">
            <h4 className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#0088BC]">
              04. Top 5 Repeated Default Setups
            </h4>
            <div className="mt-2 overflow-x-auto">
              <table className="w-full min-w-[480px] border-collapse text-left text-[11px]">
                <thead>
                  <tr className="border-b border-slate-300 font-mono text-[10px] text-slate-600">
                    <th className="py-1.5 pr-2">Setup</th>
                    <th className="py-1.5 px-2 text-right">Freq</th>
                    <th className="py-1.5 px-2 text-right">WR</th>
                    <th className="py-1.5 px-2 text-right">Cast</th>
                    <th className="py-1.5 pl-2">Recommended Counter</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {topSetups.map((s) => (
                    <tr key={s.setupName}>
                      <td className="py-1.5 pr-2 font-semibold text-slate-900">{s.setupName}</td>
                      <td className="py-1.5 px-2 text-right font-mono tabular-nums">
                        {s.occurrences} ({s.frequencyPct}%)
                      </td>
                      <td className="py-1.5 px-2 text-right font-mono font-bold tabular-nums">
                        {s.winRatePct}%
                      </td>
                      <td className="py-1.5 px-2 text-right font-mono tabular-nums">
                        {formatRoundTime(s.avgCastSec)}
                      </td>
                      <td className="py-1.5 pl-2 text-slate-700">{s.counterUtility}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
