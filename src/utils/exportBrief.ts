import { ComputedAnalytics, FilterState } from '../types/grid';
import { getMapPoolLabel } from '../data/maps';
import { formatRoundTime } from './analytics';

export function generateCoachBriefMarkdown(
  analytics: ComputedAnalytics,
  filters: FilterState
): string {
  const { operatorStats, vulnerableWindows, topSetups, coverageBuckets, rounds, matchesCount } =
    analytics;
  const teamLabel = filters.team === 'All' ? 'All Scouted Teams' : filters.team;
  const playerLabel = filters.player === 'All' ? 'Full Roster' : filters.player;
  const gapBuckets = coverageBuckets.filter((b) => b.isGap);

  const lines: string[] = [
    `# AntiStrat.gg — Pre-Match Tactical Coach Brief`,
    ``,
    `**Matchup Scope:** ${teamLabel} (${filters.side}) · **Map:** ${filters.map} (${getMapPoolLabel(filters.map)}) · **Buy Type:** ${filters.buyType} · **Focus Player:** ${playerLabel}`,
    `**Sample Size:** ${matchesCount} matches · ${rounds.length} rounds · **Scouted Win Rate:** ${analytics.overallWinRatePct}%`,
    `**Generated:** ${new Date().toISOString().slice(0, 10)} · Source: GRID Telemetry Engine (AntiStrat.gg)`,
    ``,
    `---`,
    ``,
    `## 1. Operator Threat Profile`,
    ``,
    `| Metric | Value |`,
    `| :--- | :--- |`,
    `| Primary Op Player | ${operatorStats.primaryOpPlayer} |`,
    `| Full Buy Op Pick Rate | ${operatorStats.fullBuyPickRatePct}% (${operatorStats.fullBuyOpRoundsCount}/${operatorStats.fullBuyRoundsCount} rounds) |`,
    `| Post-Pistol Force Tendency | ${operatorStats.postPistolForcePct}% (${operatorStats.postPistolOpCount}/${operatorStats.postPistolRoundsCount} rounds) |`,
    `| Avg. First Contact Timestamp | ${operatorStats.avgFirstContactSec !== null ? formatRoundTime(operatorStats.avgFirstContactSec) : 'N/A'} |`,
    `| Op Duel Record (K/D) | ${operatorStats.opKills}K / ${operatorStats.opDeaths}D (${operatorStats.opKdRatio} K/D) |`,
    `| Positioning Style | ${operatorStats.aggressionIndex !== null ? `${operatorStats.styleLabel} (${operatorStats.aggressionIndex}/100 Aggression Index)` : 'N/A'} |`,
    `| Dominant Economy Trigger | ${operatorStats.topTrigger} |`,
    ``,
    `## 2. ${vulnerableWindows.length > 0 ? `Top ${vulnerableWindows.length} ` : ''}Auto-Detected Vulnerable Window${vulnerableWindows.length === 1 ? '' : 's'}`,
    ``,
  ];

  if (vulnerableWindows.length === 0) {
    lines.push(`- No vulnerable windows detected for this filter slice.`, ``);
  } else {
    vulnerableWindows.forEach((vw, idx) => {
      lines.push(
        `### ${idx + 1}. ${vw.title} (${vw.timeRangeLabel}) — ${vw.winRateDropPct}% WR Drop`,
        `- **Target Zone:** ${vw.zone} · **Severity:** ${vw.severity.toUpperCase()}`,
        `- **Finding:** ${vw.description}`,
        `- **Recommended Exploit:** ${vw.exploitPlay}`,
        `- **Evidence Rounds:** ${vw.supportingRoundIds.join(', ')}`,
        ``
      );
    });
  }

  lines.push(`## 3. Utility Coverage Gaps`, ``);
  if (gapBuckets.length === 0) {
    lines.push(`- No utility coverage gaps below 60% detected for this filter slice.`);
  } else {
    gapBuckets.forEach((b) => {
      lines.push(
        `- **${b.label}:** ${b.coveragePct}% active utility coverage (${b.severity.toUpperCase()})${
          b.opDeathsInBucket > 0
            ? ` · ${b.opDeathsInBucket} Op death${b.opDeathsInBucket === 1 ? '' : 's'} logged`
            : ''
        }`
      );
    });
  }

  lines.push(``, `## 4. Top 5 Repeated Default Setups`, ``);
  lines.push(`| Setup | Zone | Freq | Win Rate | Avg Cast | Counter-Utility |`);
  lines.push(`| :--- | :--- | :---: | :---: | :---: | :--- |`);
  topSetups.forEach((s) => {
    lines.push(
      `| ${s.setupName} | ${s.zone} | ${s.occurrences} (${s.frequencyPct}%) | ${s.winRatePct}% | ${formatRoundTime(
        s.avgCastSec
      )} | ${s.counterUtility} |`
    );
  });

  lines.push(``, `---`, `*Prepared with AntiStrat.gg — VAL / GC Tactical Scouting*`);
  return lines.join('\n');
}
