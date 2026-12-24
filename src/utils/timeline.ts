import { AbilityType, GridMatch, GridRound } from '../types/grid';
import { formatRoundTime } from './analytics';

export interface EventFeedItem {
  id: string;
  roundId: string;
  roundNumber: number;
  timestamp: number;
  timeLabel: string;
  kind: 'duel' | 'utility' | 'op_buy';
  abilityType?: AbilityType;
  actor: string;
  actorAgent: string;
  target?: string;
  zone: string;
  label: string;
  isAllyPositive: boolean;
  isOperator: boolean;
}

export interface RoundTablePlayerRow {
  player: string;
  agent: string;
  role: string;
  kills: number;
  deaths: number;
  casts: number;
  econ: number;
  bank: number;
  equip: string;
  hasOperator: boolean;
  isFocus: boolean;
}

export const AGENT_COLORS: Record<string, string> = {
  Jett: '#7DD3FC',
  Raze: '#FB923C',
  Neon: '#38BDF8',
  Omen: '#818CF8',
  Viper: '#34D399',
  Brimstone: '#F59E0B',
  Sova: '#60A5FA',
  Fade: '#94A3B8',
  Breach: '#F97316',
  'KAY/O': '#67E8F9',
  Cypher: '#E2E8F0',
  Killjoy: '#FACC15',
  Vyse: '#C084FC',
  Astra: '#A78BFA',
  Skye: '#6EE7B7',
};

export function getAgentColor(agent: string): string {
  return AGENT_COLORS[agent] ?? '#1EE0B2';
}

export function getAgentInitials(agent: string): string {
  if (agent === 'KAY/O') return 'KO';
  return agent.slice(0, 2).toUpperCase();
}

/** Build chronological Valorant-style Event Log entries for either a focused round or top aggregated events */
export function buildEventFeed(
  focusedRound: GridRound | null,
  allFilteredRounds: GridRound[],
  playerFilter: string
): EventFeedItem[] {
  const sourceRounds = focusedRound ? [focusedRound] : allFilteredRounds.slice(0, 4);
  const items: EventFeedItem[] = [];

  for (const r of sourceRounds) {
    if (focusedRound && r.operatorPickup) {
      if (playerFilter === 'All' || r.operatorPickup.player === playerFilter) {
        items.push({
          id: `${r.roundId}-OPBUY`,
          roundId: r.roundId,
          roundNumber: r.roundNumber,
          timestamp: r.operatorPickup.holdStart,
          timeLabel: formatRoundTime(r.operatorPickup.holdStart),
          kind: 'op_buy',
          actor: r.operatorPickup.player,
          actorAgent: r.operatorPickup.agent,
          zone: r.operatorPickup.sightline.label,
          label: `Op Hold · ${r.operatorPickup.trigger}`,
          isAllyPositive: true,
          isOperator: true,
        });
      }
    }

    for (const u of r.utility) {
      if (playerFilter !== 'All' && u.player !== playerFilter) continue;
      items.push({
        id: u.id,
        roundId: r.roundId,
        roundNumber: r.roundNumber,
        timestamp: u.timestamp,
        timeLabel: formatRoundTime(u.timestamp),
        kind: 'utility',
        abilityType: u.type,
        actor: u.player,
        actorAgent: u.agent,
        zone: u.zone,
        label: u.abilityName,
        isAllyPositive: true,
        isOperator: false,
      });
    }

    for (const d of r.duels) {
      if (playerFilter !== 'All' && d.player !== playerFilter) continue;
      items.push({
        id: d.id,
        roundId: r.roundId,
        roundNumber: r.roundNumber,
        timestamp: d.timestamp,
        timeLabel: formatRoundTime(d.timestamp),
        kind: 'duel',
        actor: d.player,
        actorAgent: d.agent,
        target: d.opponentPlayer,
        zone: d.zone,
        label: d.isOperator
          ? d.outcome === 'kill'
            ? 'Operator Kill'
            : 'Operator Lost'
          : d.outcome === 'kill'
          ? `${d.weapon} Kill`
          : `${d.weapon} Death`,
        isAllyPositive: d.outcome === 'kill',
        isOperator: d.isOperator,
      });
    }
  }

  // Chronological order of round clock (1:40 -> 0:00), matching top-to-bottom killfeed in Valorant
  return items.sort((a, b) => b.timestamp - a.timestamp).slice(0, focusedRound ? 14 : 10);
}

/** Build Valorant-style Round / Team Economy player table rows */
export function buildRosterEconRows(
  focusedRound: GridRound | null,
  rounds: GridRound[],
  matches: GridMatch[],
  teamFilter: string,
  primaryOpPlayer: string,
  mapFilter?: string
): RoundTablePlayerRow[] {
  const sourceMatch =
    matches.find(
      (m) =>
        (mapFilter ? m.map === mapFilter : true) &&
        (teamFilter === 'All' ? true : m.team === teamFilter)
    ) ??
    matches.find((m) => (teamFilter === 'All' ? true : m.team === teamFilter)) ??
    matches[0];
  const roster = sourceMatch?.roster ?? [];
  const evalRounds = focusedRound ? [focusedRound] : rounds;

  const stats = new Map<
    string,
    { agent: string; role: string; kills: number; deaths: number; casts: number; hasOp: boolean }
  >();

  for (const member of roster) {
    stats.set(member.player, {
      agent: member.agent,
      role: member.role,
      kills: 0,
      deaths: 0,
      casts: 0,
      hasOp: false,
    });
  }

  for (const r of evalRounds) {
    for (const u of r.utility) {
      const s = stats.get(u.player) ?? {
        agent: u.agent,
        role: 'Flex',
        kills: 0,
        deaths: 0,
        casts: 0,
        hasOp: false,
      };
      s.casts += 1;
      stats.set(u.player, s);
    }
    for (const d of r.duels) {
      const s = stats.get(d.player) ?? {
        agent: d.agent,
        role: 'Flex',
        kills: 0,
        deaths: 0,
        casts: 0,
        hasOp: false,
      };
      if (d.outcome === 'kill') s.kills += 1;
      else s.deaths += 1;
      if (d.isOperator) s.hasOp = true;
      stats.set(d.player, s);
    }
    if (r.operatorPickup) {
      const s = stats.get(r.operatorPickup.player);
      if (s) s.hasOp = true;
    }
  }

  const avgLoadout =
    evalRounds.length === 0
      ? 3900
      : Math.round(
          evalRounds.reduce((sum, r) => sum + r.loadoutValue, 0) / Math.max(1, evalRounds.length) / 5
        );

  return Array.from(stats.entries())
    .map(([player, s]) => {
      const isOp = s.hasOp || player === primaryOpPlayer;
      const econ = focusedRound?.operatorPickup?.player === player
        ? 5700
        : focusedRound?.buyType === 'Pistol'
        ? 800
        : focusedRound?.buyType === 'Eco'
        ? Math.min(2600, avgLoadout)
        : Math.max(3200, avgLoadout + (s.role === 'Duelist' ? 400 : -150));
      const bank = focusedRound?.operatorPickup?.player === player
        ? focusedRound.operatorPickup.bankAfter
        : focusedRound?.buyType === 'Pistol'
        ? 150
        : 1200;

      const equip = isOp
        ? focusedRound?.operatorPickup?.player === player || (!focusedRound && player === primaryOpPlayer)
          ? 'Operator'
          : 'Vandal'
        : focusedRound?.buyType === 'Pistol'
        ? 'Ghost'
        : focusedRound?.buyType === 'Eco'
        ? 'Spectre'
        : s.role === 'Controller' || s.role === 'Sentinel'
        ? 'Phantom'
        : 'Vandal';

      return {
        player,
        agent: s.agent,
        role: s.role,
        kills: s.kills,
        deaths: s.deaths,
        casts: s.casts,
        econ,
        bank,
        equip,
        hasOperator: equip === 'Operator',
        isFocus: player === primaryOpPlayer,
      };
    })
    .slice(0, 5);
}
