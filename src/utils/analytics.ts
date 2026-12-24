import {
  AggregatedUtilityCluster,
  ComputedAnalytics,
  CoverageBucket,
  DefaultSetupRow,
  FilterState,
  GridMatch,
  GridRound,
  OperatorStats,
  VulnerableWindow,
} from '../types/grid';
import { MAP_METADATA } from '../data/maps';

export const SAFE_COVERAGE_THRESHOLD_PCT = 60;
export const CRITICAL_COVERAGE_THRESHOLD_PCT = 36;

/** Convert seconds remaining (100..0) into crisp MM:SS round clock string */
export function formatRoundTime(seconds: number): string {
  const s = Math.max(0, Math.min(100, Math.round(seconds)));
  const mins = Math.floor(s / 60);
  const rem = s % 60;
  return `${mins}:${String(rem).padStart(2, '0')}`;
}

export function getAvailableTeams(matches: GridMatch[]): string[] {
  const set = new Set<string>();
  for (const m of matches) set.add(m.team);
  return Array.from(set);
}

export function getAvailablePlayers(matches: GridMatch[], map: string, team: string): string[] {
  const set = new Set<string>();
  for (const m of matches) {
    if (m.map !== map) continue;
    if (team !== 'All' && m.team !== team) continue;
    for (const r of m.roster) set.add(r.player);
    for (const round of m.rounds) {
      for (const u of round.utility) set.add(u.player);
      if (round.operatorPickup) set.add(round.operatorPickup.player);
    }
  }
  return Array.from(set).sort();
}

export function filterRounds(
  matches: GridMatch[],
  filters: FilterState
): { rounds: GridRound[]; matchesCount: number } {
  const matchedMatchIds = new Set<string>();
  const rounds: GridRound[] = [];

  for (const match of matches) {
    if (match.map !== filters.map) continue;
    if (filters.team !== 'All' && match.team !== filters.team) continue;

    for (const round of match.rounds) {
      if (round.side !== filters.side) continue;
      if (filters.buyType !== 'All' && round.buyType !== filters.buyType) continue;

      if (filters.player !== 'All') {
        const hasUtil = round.utility.some((u) => u.player === filters.player);
        const hasOp = round.operatorPickup?.player === filters.player;
        const hasDuel = round.duels.some((d) => d.player === filters.player);
        if (!hasUtil && !hasOp && !hasDuel) continue;
      }

      matchedMatchIds.add(match.matchId);
      rounds.push(round);
    }
  }

  return { rounds, matchesCount: matchedMatchIds.size };
}

function buildUtilityClusters(rounds: GridRound[], playerFilter: string): AggregatedUtilityCluster[] {
  if (rounds.length === 0) return [];
  const bucketMap = new Map<
    string,
    {
      agent: string;
      abilityName: string;
      type: AggregatedUtilityCluster['type'];
      zone: string;
      xs: number[];
      ys: number[];
      times: number[];
      durations: number[];
      players: Set<string>;
      roundIds: Set<string>;
      count: number;
    }
  >();

  for (const round of rounds) {
    for (const u of round.utility) {
      if (playerFilter !== 'All' && u.player !== playerFilter) continue;
      const key = `${u.type}|${u.abilityName}|${u.zone}`;
      let entry = bucketMap.get(key);
      if (!entry) {
        entry = {
          agent: u.agent,
          abilityName: u.abilityName,
          type: u.type,
          zone: u.zone,
          xs: [],
          ys: [],
          times: [],
          durations: [],
          players: new Set(),
          roundIds: new Set(),
          count: 0,
        };
        bucketMap.set(key, entry);
      }
      entry.xs.push(u.x);
      entry.ys.push(u.y);
      entry.times.push(u.timestamp);
      entry.durations.push(u.duration);
      entry.players.add(u.player);
      entry.roundIds.add(round.roundId);
      entry.count += 1;
    }
  }

  const avg = (arr: number[]) => arr.reduce((a, b) => a + b, 0) / arr.length;

  return Array.from(bucketMap.entries())
    .map(([key, e]) => ({
      key,
      agent: e.agent,
      abilityName: e.abilityName,
      type: e.type,
      zone: e.zone,
      x: Number(avg(e.xs).toFixed(1)),
      y: Number(avg(e.ys).toFixed(1)),
      avgTimestamp: Math.round(avg(e.times)),
      minTimestamp: Math.min(...e.times),
      maxTimestamp: Math.max(...e.times),
      avgDuration: Math.round(avg(e.durations)),
      frequencyPct: Math.min(100, Math.round((e.roundIds.size / rounds.length) * 100)),
      count: e.count,
      players: Array.from(e.players),
      roundIds: Array.from(e.roundIds),
    }))
    .sort((a, b) => b.frequencyPct - a.frequencyPct || b.avgTimestamp - a.avgTimestamp);
}

function buildCoverageBuckets(rounds: GridRound[], playerFilter: string): CoverageBucket[] {
  const buckets: CoverageBucket[] = [];
  for (let start = 100; start > 0; start -= 10) {
    const end = start - 10;
    let smokeCount = 0;
    let reconCount = 0;
    let trapCount = 0;
    let flashCount = 0;
    let opDeathsInBucket = 0;
    let coveredRoundCount = 0;

    for (const round of rounds) {
      let roundActive = false;
      for (const u of round.utility) {
        if (playerFilter !== 'All' && u.player !== playerFilter) continue;
        // Utility counts as active if its active span overlaps [end, start]
        const activeStart = u.timestamp;
        const activeEnd = Math.max(0, u.timestamp - Math.max(4, u.duration));
        if (activeStart >= end && activeEnd <= start) {
          roundActive = true;
        }
        // Raw cast counts by bucket
        if (u.timestamp <= start && u.timestamp > end) {
          if (u.type === 'Smoke') smokeCount += 1;
          else if (u.type === 'Recon') reconCount += 1;
          else if (u.type === 'Trap') trapCount += 1;
          else if (u.type === 'Flash') flashCount += 1;
        }
      }
      if (roundActive) coveredRoundCount += 1;

      for (const d of round.duels) {
        if (playerFilter !== 'All' && d.player !== playerFilter) continue;
        if (d.isOperator && d.outcome === 'death' && d.timestamp <= start && d.timestamp > end) {
          opDeathsInBucket += 1;
        }
      }
    }

    const totalEvents = smokeCount + reconCount + trapCount + flashCount;
    const coveragePct =
      rounds.length === 0 ? 0 : Math.min(100, Math.round((coveredRoundCount / rounds.length) * 100));

    // Align severity and isGap identically with the 60% safe threshold line on the chart
    const isGap = rounds.length > 0 && coveragePct < SAFE_COVERAGE_THRESHOLD_PCT;
    const severity: CoverageBucket['severity'] =
      rounds.length === 0
        ? 'solid'
        : coveragePct < CRITICAL_COVERAGE_THRESHOLD_PCT
        ? 'red'
        : coveragePct < SAFE_COVERAGE_THRESHOLD_PCT
        ? 'amber'
        : 'solid';

    buckets.push({
      startSec: start,
      endSec: end,
      label: `${formatRoundTime(start)}–${formatRoundTime(end)}`,
      shortLabel: formatRoundTime(start),
      smokeCount,
      reconCount,
      trapCount,
      flashCount,
      totalEvents,
      coveragePct,
      isGap,
      severity,
      opDeathsInBucket,
    });
  }
  return buckets;
}

function buildOperatorStats(rounds: GridRound[], playerFilter: string): OperatorStats {
  const fullBuyRounds = rounds.filter((r) => r.buyType === 'Full Buy');
  const postPistolRounds = rounds.filter((r) => r.isPostPistol);

  const opRounds = rounds.filter(
    (r) => r.operatorPickup && (playerFilter === 'All' || r.operatorPickup.player === playerFilter)
  );
  const fullBuyOpRounds = fullBuyRounds.filter(
    (r) => r.operatorPickup && (playerFilter === 'All' || r.operatorPickup.player === playerFilter)
  );
  const postPistolOpRounds = postPistolRounds.filter(
    (r) => r.operatorPickup && (playerFilter === 'All' || r.operatorPickup.player === playerFilter)
  );

  let opKills = 0;
  let opDeaths = 0;
  const playerCounts = new Map<string, number>();
  const triggerCounts = new Map<string, number>();

  for (const r of opRounds) {
    if (r.operatorPickup) {
      playerCounts.set(r.operatorPickup.player, (playerCounts.get(r.operatorPickup.player) ?? 0) + 1);
      triggerCounts.set(r.operatorPickup.trigger, (triggerCounts.get(r.operatorPickup.trigger) ?? 0) + 1);
    }
  }

  for (const r of rounds) {
    for (const d of r.duels) {
      if (!d.isOperator) continue;
      if (playerFilter !== 'All' && d.player !== playerFilter) continue;
      if (d.outcome === 'kill') opKills += 1;
      else opDeaths += 1;
    }
  }

  // Strictly compute average first contact timestamp from Operator rounds
  const avgFirstContactSec =
    opRounds.length === 0
      ? null
      : Math.round(opRounds.reduce((sum, r) => sum + r.firstContactTimestamp, 0) / opRounds.length);

  // Return null when no Operator rounds exist instead of inventing a synthetic score
  const rawAggression: number | null =
    opRounds.length === 0
      ? null
      : Math.round(
          opRounds.reduce((sum, r) => sum + (r.operatorPickup?.aggressionScore ?? 50), 0) /
            opRounds.length
        );

  const styleLabel: OperatorStats['styleLabel'] =
    rawAggression === null
      ? 'N/A'
      : rawAggression >= 75
      ? 'First-Contact Hunter'
      : rawAggression >= 60
      ? 'Hybrid Aggro'
      : rawAggression >= 44
      ? 'Balanced'
      : rawAggression >= 30
      ? 'Controlled'
      : 'Deep Anchor';

  const topEntry = (m: Map<string, number>, fallback: string) => {
    let best = fallback;
    let bestCount = 0;
    for (const [k, v] of m.entries()) {
      if (v > bestCount) {
        best = k;
        bestCount = v;
      }
    }
    return best;
  };

  const sightlines = opRounds
    .map((r) => ({
      id: `${r.roundId}-OP`,
      roundId: r.roundId,
      player: r.operatorPickup!.player,
      agent: r.operatorPickup!.agent,
      x1: r.operatorPickup!.sightline.x1,
      y1: r.operatorPickup!.sightline.y1,
      x2: r.operatorPickup!.sightline.x2,
      y2: r.operatorPickup!.sightline.y2,
      label: r.operatorPickup!.sightline.label,
      holdStart: r.operatorPickup!.holdStart,
      aggressionScore: r.operatorPickup!.aggressionScore,
    }))
    .slice(0, 12);

  return {
    totalEligibleRounds: rounds.length,
    opRoundsCount: opRounds.length,
    fullBuyRoundsCount: fullBuyRounds.length,
    fullBuyOpRoundsCount: fullBuyOpRounds.length,
    fullBuyPickRatePct:
      fullBuyRounds.length === 0
        ? 0
        : Math.round((fullBuyOpRounds.length / fullBuyRounds.length) * 100),
    postPistolRoundsCount: postPistolRounds.length,
    postPistolOpCount: postPistolOpRounds.length,
    postPistolForcePct:
      postPistolRounds.length === 0
        ? 0
        : Math.round((postPistolOpRounds.length / postPistolRounds.length) * 100),
    avgFirstContactSec,
    opKills,
    opDeaths,
    opKdRatio: opDeaths === 0 ? opKills : Number((opKills / opDeaths).toFixed(2)),
    aggressionIndex: rawAggression,
    styleLabel,
    primaryOpPlayer: topEntry(playerCounts, playerFilter === 'All' ? '—' : playerFilter),
    topTrigger: topEntry(triggerCounts, opRounds.length === 0 ? 'N/A' : 'Full Buy Anchor'),
    sightlines,
  };
}

/** Find the most frequent string value (true mode) in a list */
function findModeZone(items: Array<{ zone: string; x: number; y: number }>): {
  zone: string;
  x: number;
  y: number;
} | null {
  if (items.length === 0) return null;
  const counts = new Map<string, { count: number; sumX: number; sumY: number }>();
  for (const item of items) {
    const existing = counts.get(item.zone) ?? { count: 0, sumX: 0, sumY: 0 };
    existing.count += 1;
    existing.sumX += item.x;
    existing.sumY += item.y;
    counts.set(item.zone, existing);
  }
  let bestZone = '';
  let bestStats = { count: 0, sumX: 0, sumY: 0 };
  for (const [zone, stats] of counts.entries()) {
    if (stats.count > bestStats.count) {
      bestZone = zone;
      bestStats = stats;
    }
  }
  return {
    zone: bestZone,
    x: Number((bestStats.sumX / bestStats.count).toFixed(1)),
    y: Number((bestStats.sumY / bestStats.count).toFixed(1)),
  };
}

function buildVulnerableWindows(
  rounds: GridRound[],
  buckets: CoverageBucket[],
  operatorStats: OperatorStats,
  filters: FilterState
): VulnerableWindow[] {
  if (rounds.length === 0) return [];

  const windows: VulnerableWindow[] = [];
  const anchors = MAP_METADATA[filters.map]?.anchors ?? MAP_METADATA.Ascent.anchors;
  const playerFilter = filters.player;
  const overallWr = Math.round((rounds.filter((r) => r.won).length / rounds.length) * 100);

  const matchesPlayer = (player: string) => playerFilter === 'All' || player === playerFilter;

  // Window 1: Weakest utility coverage bucket across all 10 windows (honors player filter)
  const sortedGaps = [...buckets].sort(
    (a, b) => a.coveragePct - b.coveragePct || b.opDeathsInBucket - a.opDeathsInBucket
  );
  const worstGap = sortedGaps[0];

  if (worstGap) {
    const gapRounds = rounds.filter((r) => {
      const hasActive = r.utility.some((u) => {
        if (!matchesPlayer(u.player)) return false;
        const end = Math.max(0, u.timestamp - Math.max(4, u.duration));
        return u.timestamp >= worstGap.endSec && end <= worstGap.startSec;
      });
      return !hasActive;
    });
    const evalGapRounds = gapRounds.length > 0 ? gapRounds : rounds;
    const punishedWr = Math.round(
      (evalGapRounds.filter((r) => r.won).length / evalGapRounds.length) * 100
    );
    const drop = Math.max(0, overallWr - punishedWr);

    // Derive the actual exposed zone from utility in the gap/lost rounds (mode), never hardcoded anchors[1]
    const zoneCandidates = evalGapRounds.flatMap((r) =>
      r.utility
        .filter((u) => matchesPlayer(u.player))
        .map((u) => ({ zone: u.zone, x: u.x, y: u.y }))
    );
    const fallbackZone = findModeZone(
      rounds.flatMap((r) =>
        r.utility
          .filter((u) => matchesPlayer(u.player))
          .map((u) => ({ zone: u.zone, x: u.x, y: u.y }))
      )
    );
    const derivedZone = findModeZone(zoneCandidates) ?? fallbackZone ?? anchors[0];

    const lostRounds = evalGapRounds.filter((r) => !r.won).slice(0, 3);
    const supporting = (lostRounds.length > 0 ? lostRounds : evalGapRounds.slice(0, 3)).map(
      (r) => r.roundId
    );

    windows.push({
      id: 'vw-coverage-gap',
      title: `Utility Fade Gap at ${derivedZone.zone}`,
      zone: derivedZone.zone,
      startSec: worstGap.startSec,
      endSec: worstGap.endSec,
      timeRangeLabel: `${formatRoundTime(worstGap.startSec)} – ${formatRoundTime(worstGap.endSec)}`,
      severity: worstGap.coveragePct < CRITICAL_COVERAGE_THRESHOLD_PCT ? 'critical' : 'high',
      winRateDropPct: drop,
      description: `Active utility drops to ${worstGap.coveragePct}% coverage between ${formatRoundTime(worstGap.startSec)} and ${formatRoundTime(worstGap.endSec)} (${evalGapRounds.length} uncovered round${evalGapRounds.length === 1 ? '' : 's'}, ${punishedWr}% WR vs ${overallWr}% overall).`,
      exploitPlay: `Silent-walk ${derivedZone.zone} as soon as initial utility fades at ${formatRoundTime(worstGap.startSec)} and collapse before rotations settle.`,
      supportingRoundIds: supporting,
      centerX: derivedZone.x,
      centerY: derivedZone.y,
      radius: 10,
    });
  }

  // Window 2: Operator duel punishment cluster (honors player filter + true mode zone)
  const opDeathsAll = rounds.flatMap((r) =>
    r.duels
      .filter((d) => d.isOperator && d.outcome === 'death' && matchesPlayer(d.player))
      .map((d) => ({ round: r, duel: d }))
  );
  const opDeathRoundIds = new Set(opDeathsAll.map((item) => item.round.roundId));
  const opDeathRounds = rounds.filter((r) => opDeathRoundIds.has(r.roundId));

  if (opDeathsAll.length > 0) {
    const avgTime = Math.round(
      opDeathsAll.reduce((s, item) => s + item.duel.timestamp, 0) / opDeathsAll.length
    );
    const modeZone = findModeZone(
      opDeathsAll.map((item) => ({
        zone: item.duel.zone,
        x: item.duel.x1,
        y: item.duel.y1,
      }))
    )!;
    const startSec = Math.min(98, avgTime + 5);
    const endSec = Math.max(10, avgTime - 8);
    const wrWhenDead = Math.round(
      (opDeathRounds.filter((r) => r.won).length / opDeathRounds.length) * 100
    );
    const drop = Math.max(0, overallWr - wrWhenDead);

    windows.push({
      id: 'vw-op-punish',
      title: `Over-Exposed Op Line (${modeZone.zone})`,
      zone: modeZone.zone,
      startSec,
      endSec,
      timeRangeLabel: `${formatRoundTime(startSec)} – ${formatRoundTime(endSec)}`,
      severity: drop >= 20 || opDeathsAll.length >= 2 ? 'critical' : 'high',
      winRateDropPct: drop,
      description: `${operatorStats.primaryOpPlayer} lost ${opDeathsAll.length} Operator duel${opDeathsAll.length === 1 ? '' : 's'} around ${formatRoundTime(avgTime)} most often in ${modeZone.zone} (${wrWhenDead}% round WR vs ${overallWr}% overall).`,
      exploitPlay: `Pre-flash or stun ${modeZone.zone} right at ${formatRoundTime(startSec)} to force the Op off-angle and trade immediately.`,
      supportingRoundIds: Array.from(opDeathRoundIds).slice(0, 3),
      centerX: modeZone.x,
      centerY: modeZone.y,
      radius: 9,
    });
  } else if (operatorStats.avgFirstContactSec !== null) {
    const modeSightlineZone = findModeZone(
      operatorStats.sightlines.map((s) => ({ zone: s.label, x: s.x1, y: s.y1 }))
    );
    const targetZone = modeSightlineZone ?? anchors[0];
    const startSec = Math.min(96, Math.max(20, operatorStats.avgFirstContactSec + 6));
    const endSec = Math.max(0, startSec - 14);
    windows.push({
      id: 'vw-op-timing',
      title: `Predictable Op Contact (${targetZone.zone})`,
      zone: targetZone.zone,
      startSec,
      endSec,
      timeRangeLabel: `${formatRoundTime(startSec)} – ${formatRoundTime(endSec)}`,
      severity: 'moderate',
      winRateDropPct: 0,
      description: `No Operator deaths recorded in this slice; Op first contact clusters near ${formatRoundTime(operatorStats.avgFirstContactSec)}.`,
      exploitPlay: `Hold passive crossfire until ${formatRoundTime(endSec)} and counter-flash the opening swing at ${targetZone.zone}.`,
      supportingRoundIds: rounds.slice(0, 3).map((r) => r.roundId),
      centerX: targetZone.x,
      centerY: targetZone.y,
      radius: 9,
    });
  }

  // Window 3: Lowest-WR repeated setup smoke fade window (honors player filter, zero synthetic WR floor)
  const setupMap = new Map<string, GridRound[]>();
  for (const r of rounds) {
    const arr = setupMap.get(r.setupName) ?? [];
    arr.push(r);
    setupMap.set(r.setupName, arr);
  }
  const sortedSetups = Array.from(setupMap.entries()).sort((a, b) => {
    const wrA = a[1].filter((r) => r.won).length / a[1].length;
    const wrB = b[1].filter((r) => r.won).length / b[1].length;
    return wrA - wrB || b[1].length - a[1].length;
  });
  const weakSetupEntry =
    sortedSetups.find(([, rs]) => rs.length >= 2 && rs.filter((r) => r.won).length / rs.length < 0.6) ??
    sortedSetups[0];

  if (weakSetupEntry) {
    const [name, sRounds] = weakSetupEntry;
    const smokeTimes = sRounds.flatMap((r) =>
      r.utility
        .filter((u) => u.type === 'Smoke' && matchesPlayer(u.player))
        .map((u) => u.timestamp)
    );
    const anyUtilTimes = sRounds.flatMap((r) =>
      r.utility.filter((u) => matchesPlayer(u.player)).map((u) => u.timestamp)
    );
    const refTimes = smokeTimes.length > 0 ? smokeTimes : anyUtilTimes;
    const avgRefTime =
      refTimes.length > 0
        ? Math.round(refTimes.reduce((a, b) => a + b, 0) / refTimes.length)
        : 82;
    const fadeStart = Math.max(25, avgRefTime - 14);
    const fadeEnd = Math.max(10, fadeStart - 12);
    const wr = Math.round((sRounds.filter((r) => r.won).length / sRounds.length) * 100);
    const drop = Math.max(0, overallWr - wr);
    const firstUtil = sRounds
      .flatMap((r) => r.utility)
      .find((u) => matchesPlayer(u.player));
    const zoneLabel = sRounds[0]?.setupZone ?? firstUtil?.zone ?? anchors[0].zone;

    windows.push({
      id: 'vw-setup-punish',
      title: `Re-Hit Timing vs. ${name.split(' ')[0]} Default`,
      zone: zoneLabel,
      startSec: fadeStart,
      endSec: fadeEnd,
      timeRangeLabel: `${formatRoundTime(fadeStart)} – ${formatRoundTime(fadeEnd)}`,
      severity: wr < 50 ? 'high' : 'moderate',
      winRateDropPct: drop,
      description: `During "${name}" (${sRounds.length} round${sRounds.length === 1 ? '' : 's'}, ${wr}% WR vs ${overallWr}% overall), primary utility fades near ${formatRoundTime(fadeStart)}.`,
      exploitPlay: sRounds[0]?.counterUtilityHint ?? `Re-pressure ${zoneLabel} after initial utility fades.`,
      supportingRoundIds: sRounds.slice(0, 3).map((r) => r.roundId),
      centerX: firstUtil ? firstUtil.x : anchors[0].x,
      centerY: firstUtil ? firstUtil.y : anchors[0].y,
      radius: 8.5,
    });
  }

  return windows.slice(0, 3);
}

function buildTopSetups(rounds: GridRound[]): DefaultSetupRow[] {
  if (rounds.length === 0) return [];
  const map = new Map<
    string,
    {
      zone: string;
      rounds: GridRound[];
      wins: number;
      agents: Map<string, number>;
      times: number[];
      counterUtility: string;
    }
  >();

  for (const r of rounds) {
    let entry = map.get(r.setupName);
    if (!entry) {
      entry = {
        zone: r.setupZone,
        rounds: [],
        wins: 0,
        agents: new Map(),
        times: [],
        counterUtility: r.counterUtilityHint,
      };
      map.set(r.setupName, entry);
    }
    entry.rounds.push(r);
    if (r.won) entry.wins += 1;
    for (const u of r.utility) {
      entry.agents.set(u.agent, (entry.agents.get(u.agent) ?? 0) + 1);
      entry.times.push(u.timestamp);
    }
  }

  return Array.from(map.entries())
    .map(([setupName, e]) => {
      const topAgents = Array.from(e.agents.entries())
        .sort((a, b) => b[1] - a[1])
        .slice(0, 3)
        .map(([agent]) => agent);
      const avgCastSec =
        e.times.length === 0 ? 0 : Math.round(e.times.reduce((a, b) => a + b, 0) / e.times.length);
      return {
        setupName,
        zone: e.zone,
        occurrences: e.rounds.length,
        frequencyPct: Math.round((e.rounds.length / rounds.length) * 100),
        wins: e.wins,
        winRatePct: Math.round((e.wins / e.rounds.length) * 100),
        avgCastSec,
        primaryAgents: topAgents,
        counterUtility: e.counterUtility,
        sampleRoundIds: e.rounds.map((r) => r.roundId),
      };
    })
    .sort((a, b) => b.occurrences - a.occurrences || b.winRatePct - a.winRatePct)
    .slice(0, 5);
}

export function computeAnalytics(matches: GridMatch[], filters: FilterState): ComputedAnalytics {
  const { rounds, matchesCount } = filterRounds(matches, filters);
  const overallWinRatePct =
    rounds.length === 0 ? 0 : Math.round((rounds.filter((r) => r.won).length / rounds.length) * 100);
  const utilityClusters = buildUtilityClusters(rounds, filters.player);
  const coverageBuckets = buildCoverageBuckets(rounds, filters.player);
  const operatorStats = buildOperatorStats(rounds, filters.player);
  const vulnerableWindows = buildVulnerableWindows(rounds, coverageBuckets, operatorStats, filters);
  const topSetups = buildTopSetups(rounds);

  return {
    rounds,
    matchesCount,
    overallWinRatePct,
    utilityClusters,
    coverageBuckets,
    vulnerableWindows,
    operatorStats,
    topSetups,
  };
}
