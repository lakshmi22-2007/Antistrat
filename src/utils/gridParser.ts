import {
  AbilityType,
  BuyType,
  DuelVector,
  GridMatch,
  GridRound,
  MapId,
  OperatorPickup,
  Side,
  UtilityEvent,
} from '../types/grid';
import { ALL_MAPS, MAP_METADATA } from '../data/maps';

export interface ParseResult {
  ok: boolean;
  matches: GridMatch[];
  error?: string;
  summary?: string;
}

const VALID_MAPS = new Set<MapId>(ALL_MAPS);
const VALID_SIDES = new Set<Side>(['Defense', 'Attack']);
const VALID_BUYS = new Set<BuyType>(['Full Buy', 'Eco', 'Pistol']);
const VALID_ABILITIES = new Set<AbilityType>(['Smoke', 'Recon', 'Trap', 'Flash']);
const VALID_TRIGGERS = new Set<OperatorPickup['trigger']>([
  'Full Buy Anchor',
  'Post-Pistol Force',
  'Saved Op',
  'Bonus Round Gamble',
  'Hero Buy',
]);

function clamp(n: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, n));
}

/** Parse a finite number without falsy-coercing valid 0 values */
function toFiniteNumber(value: unknown, fallback: number): number {
  if (value === null || value === undefined) return fallback;
  if (typeof value === 'string' && value.trim() === '') return fallback;
  const num = Number(value);
  return Number.isFinite(num) ? num : fallback;
}

/** Match a map name strictly against the 13 official VALORANT maps (returns null on unknown) */
function resolveMapName(raw: unknown): MapId | null {
  if (typeof raw !== 'string') return null;
  const s = raw.trim().toLowerCase();
  if (!s) return null;
  const exact = ALL_MAPS.find((m) => m.toLowerCase() === s);
  if (exact) return exact;
  return ALL_MAPS.find((m) => s.includes(m.toLowerCase())) ?? null;
}

function normalizeSide(raw: unknown): Side {
  const s = String(raw ?? '').trim().toLowerCase();
  return s.startsWith('att') ? 'Attack' : 'Defense';
}

function normalizeBuy(raw: unknown): BuyType {
  const s = String(raw ?? '').trim().toLowerCase();
  if (s.includes('pistol')) return 'Pistol';
  if (s.includes('eco') || s.includes('save') || s.includes('force')) return 'Eco';
  return 'Full Buy';
}

function normalizeAbility(raw: unknown): AbilityType {
  const s = String(raw ?? '').trim().toLowerCase();
  if (s.includes('recon') || s.includes('dart') || s.includes('haunt') || s.includes('scan')) return 'Recon';
  if (s.includes('trap') || s.includes('wire') || s.includes('turret') || s.includes('alarm')) return 'Trap';
  if (s.includes('flash') || s.includes('blind') || s.includes('rose')) return 'Flash';
  return 'Smoke';
}

function normalizeTrigger(raw: unknown): OperatorPickup['trigger'] {
  const s = String(raw ?? '').trim();
  if (VALID_TRIGGERS.has(s as OperatorPickup['trigger'])) {
    return s as OperatorPickup['trigger'];
  }
  const lower = s.toLowerCase();
  if (lower.includes('post-pistol') || lower.includes('pistol')) return 'Post-Pistol Force';
  if (lower.includes('saved')) return 'Saved Op';
  if (lower.includes('bonus')) return 'Bonus Round Gamble';
  if (lower.includes('hero')) return 'Hero Buy';
  return 'Full Buy Anchor';
}

function isGridMatchLike(obj: unknown): obj is GridMatch {
  if (!obj || typeof obj !== 'object') return false;
  const candidate = obj as Record<string, unknown>;
  return (
    typeof candidate.team === 'string' &&
    Array.isArray(candidate.rounds) &&
    candidate.rounds.length > 0 &&
    typeof candidate.map === 'string'
  );
}

function sanitizeRound(raw: GridRound, idx: number, matchId: string): GridRound {
  const safeMapSide = VALID_SIDES.has(raw.side) ? raw.side : normalizeSide(raw.side);
  const safeBuy = VALID_BUYS.has(raw.buyType) ? raw.buyType : normalizeBuy(raw.buyType);

  const utility: UtilityEvent[] = Array.isArray(raw.utility)
    ? raw.utility.map((u, uIdx) => ({
        id: u.id || `${matchId}-R${idx + 1}-U${uIdx + 1}`,
        agent: String(u.agent || 'Omen'),
        player: String(u.player || 'Unknown'),
        abilityName: String(u.abilityName || 'Dark Cover'),
        type: VALID_ABILITIES.has(u.type) ? u.type : normalizeAbility(u.type),
        x: clamp(toFiniteNumber(u.x, 50), 0, 100),
        y: clamp(toFiniteNumber(u.y, 50), 0, 100),
        timestamp: clamp(toFiniteNumber(u.timestamp, 75), 0, 100),
        duration: clamp(toFiniteNumber(u.duration, 12), 2, 60),
        zone: String(u.zone || 'Mid'),
      }))
    : [];

  const duels: DuelVector[] = Array.isArray(raw.duels)
    ? raw.duels.map((d, dIdx) => ({
        id: d.id || `${matchId}-R${idx + 1}-D${dIdx + 1}`,
        x1: clamp(toFiniteNumber(d.x1, 50), 0, 100),
        y1: clamp(toFiniteNumber(d.y1, 50), 0, 100),
        x2: clamp(toFiniteNumber(d.x2, 55), 0, 100),
        y2: clamp(toFiniteNumber(d.y2, 45), 0, 100),
        player: String(d.player || 'Unknown'),
        agent: String(d.agent || 'Jett'),
        opponentPlayer: String(d.opponentPlayer || 'Opponent'),
        weapon: d.weapon || (d.isOperator ? 'Operator' : 'Vandal'),
        outcome: d.outcome === 'death' ? 'death' : 'kill',
        isOpeningDuel: Boolean(d.isOpeningDuel),
        isOperator: Boolean(d.isOperator || d.weapon === 'Operator'),
        timestamp: clamp(toFiniteNumber(d.timestamp, 68), 0, 100),
        zone: String(d.zone || 'Mid'),
      }))
    : [];

  const operatorPickup: OperatorPickup | undefined = raw.operatorPickup
    ? {
        player: String(raw.operatorPickup.player || 'Unknown'),
        agent: String(raw.operatorPickup.agent || 'Jett'),
        trigger: normalizeTrigger(raw.operatorPickup.trigger),
        bankAfter: Math.max(0, toFiniteNumber(raw.operatorPickup.bankAfter, 1200)),
        holdStart: clamp(toFiniteNumber(raw.operatorPickup.holdStart, 88), 0, 100),
        aggressionScore: clamp(toFiniteNumber(raw.operatorPickup.aggressionScore, 50), 0, 100),
        sightline: {
          x1: clamp(toFiniteNumber(raw.operatorPickup.sightline?.x1, 50), 0, 100),
          y1: clamp(toFiniteNumber(raw.operatorPickup.sightline?.y1, 30), 0, 100),
          x2: clamp(toFiniteNumber(raw.operatorPickup.sightline?.x2, 50), 0, 100),
          y2: clamp(toFiniteNumber(raw.operatorPickup.sightline?.y2, 58), 0, 100),
          label: String(raw.operatorPickup.sightline?.label || 'Operator Hold'),
        },
      }
    : undefined;

  return {
    roundId: String(raw.roundId || `${matchId}-R${String(idx + 1).padStart(2, '0')}`),
    roundNumber: Math.max(1, toFiniteNumber(raw.roundNumber, idx + 1)),
    side: safeMapSide,
    buyType: safeBuy,
    won: Boolean(raw.won),
    firstContactTimestamp: clamp(toFiniteNumber(raw.firstContactTimestamp, 70), 0, 100),
    isPostPistol: Boolean(raw.isPostPistol),
    loadoutValue: Math.max(0, toFiniteNumber(raw.loadoutValue, 20000)),
    setupName: String(raw.setupName || 'Custom Default'),
    setupZone: String(raw.setupZone || 'Mid'),
    counterUtilityHint: String(
      raw.counterUtilityHint || 'Contest early info before initial smoke fade'
    ),
    operatorPickup,
    utility,
    duels,
  };
}

/**
 * Parses either:
 * 1. Full GRID Match JSON object or array of matches
 * 2. JSONL event stream where each line is a GRID event (`utility_cast`, `duel`, `op_pickup`, etc.)
 */
export function parseGridLogContent(rawContent: string, filename = 'upload.json'): ParseResult {
  const trimmed = rawContent.trim();
  if (!trimmed) {
    return { ok: false, matches: [], error: 'File is empty. Please provide a valid .json or .jsonl GRID log.' };
  }

  // Try standard JSON parse first
  try {
    const parsed = JSON.parse(trimmed);
    const items = Array.isArray(parsed) ? parsed : [parsed];
    const matchLikes = items.filter(isGridMatchLike);
    if (matchLikes.length > 0) {
      const normalized: GridMatch[] = [];
      for (let idx = 0; idx < matchLikes.length; idx++) {
        const m = matchLikes[idx];
        const map = VALID_MAPS.has(m.map) ? m.map : resolveMapName(m.map);
        if (!map) {
          return {
            ok: false,
            matches: [],
            error: `Unknown map "${String(m.map)}". Valid maps: ${ALL_MAPS.join(', ')}.`,
          };
        }
        const matchId = m.matchId || `GRID-IMP-${Date.now().toString().slice(-4)}-${idx + 1}`;
        normalized.push({
          matchId,
          seriesId: m.seriesId || 'GRID-IMPORT',
          event: m.event || `Imported (${filename})`,
          date: m.date || new Date().toISOString().slice(0, 10),
          map,
          team: m.team.trim(),
          opponent: m.opponent?.trim() || 'Cloud9',
          score: m.score || '13–10',
          isCustomUpload: true,
          roster:
            Array.isArray(m.roster) && m.roster.length > 0
              ? m.roster
              : [{ player: 'ImportedDuelist', agent: 'Jett', role: 'Duelist' }],
          rounds: m.rounds.map((r, rIdx) => sanitizeRound(r, rIdx, matchId)),
        });
      }
      const totalRounds = normalized.reduce((s, m) => s + m.rounds.length, 0);
      return {
        ok: true,
        matches: normalized,
        summary: `Parsed ${normalized.length} match${normalized.length === 1 ? '' : 'es'} (${totalRounds} rounds) from ${filename}.`,
      };
    }
  } catch {
    // Fall through to JSONL event-stream parsing
  }

  // JSONL line-by-line event stream parser
  const lines = trimmed
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  if (lines.length === 0) {
    return { ok: false, matches: [], error: 'No JSON objects found in uploaded log.' };
  }

  const parsedLines: Array<Record<string, unknown>> = [];
  for (let i = 0; i < lines.length; i++) {
    try {
      const obj = JSON.parse(lines[i]);
      if (obj && typeof obj === 'object') {
        parsedLines.push(obj as Record<string, unknown>);
      } else {
        return {
          ok: false,
          matches: [],
          error: `Line ${i + 1} is not a valid JSON object.`,
        };
      }
    } catch {
      return {
        ok: false,
        matches: [],
        error: `Malformed JSON syntax on line ${i + 1}. Expected valid .json or .jsonl.`,
      };
    }
  }

  // Check if JSONL lines are complete match objects
  const matchLines: GridMatch[] = (parsedLines as unknown[]).filter(
    (item): item is GridMatch => isGridMatchLike(item)
  );
  if (matchLines.length > 0) {
    const normalized: GridMatch[] = [];
    for (let idx = 0; idx < matchLines.length; idx++) {
      const m = matchLines[idx];
      const map = VALID_MAPS.has(m.map) ? m.map : resolveMapName(m.map);
      if (!map) {
        return {
          ok: false,
          matches: [],
          error: `Unknown map "${String(m.map)}". Valid maps: ${ALL_MAPS.join(', ')}.`,
        };
      }
      const matchId = m.matchId || `GRID-JL-${Date.now().toString().slice(-4)}-${idx + 1}`;
      normalized.push({
        ...m,
        matchId,
        seriesId: m.seriesId || 'GRID-IMPORT',
        event: m.event || `Imported (${filename})`,
        date: m.date || new Date().toISOString().slice(0, 10),
        map,
        opponent: m.opponent?.trim() || 'Cloud9',
        score: m.score || '13–10',
        isCustomUpload: true,
        roster:
          Array.isArray(m.roster) && m.roster.length > 0
            ? m.roster
            : [{ player: 'ImportedDuelist', agent: 'Jett', role: 'Duelist' }],
        rounds: m.rounds.map((r, rIdx) => sanitizeRound(r, rIdx, matchId)),
      });
    }
    const totalRounds = normalized.reduce((s, m) => s + m.rounds.length, 0);
    return {
      ok: true,
      matches: normalized,
      summary: `Parsed ${normalized.length} match${normalized.length === 1 ? '' : 'es'} (${totalRounds} rounds) from JSONL.`,
    };
  }

  // Otherwise group flat telemetry event records by roundId
  const roundMap = new Map<string, GridRound>();
  const firstMeta = parsedLines[0];
  const map = resolveMapName(firstMeta.map);
  if (!map) {
    return {
      ok: false,
      matches: [],
      error: `Missing or unknown map "${String(firstMeta.map ?? '')}". Valid maps: ${ALL_MAPS.join(', ')}.`,
    };
  }
  const team = String(firstMeta.team ?? 'Uploaded Team');
  const opponent = String(firstMeta.opponent ?? 'Cloud9');
  const matchId = String(firstMeta.matchId ?? `GRID-JL-${Date.now().toString().slice(-4)}`);
  const rosterSet = new Map<string, { player: string; agent: string; role: string }>();

  for (let i = 0; i < parsedLines.length; i++) {
    const ev = parsedLines[i];
    const roundId = String(ev.roundId ?? `${matchId}-R${String(ev.roundNumber ?? 1).padStart(2, '0')}`);
    let round = roundMap.get(roundId);
    if (!round) {
      round = {
        roundId,
        roundNumber: Math.max(1, toFiniteNumber(ev.roundNumber, roundMap.size + 1)),
        side: normalizeSide(ev.side),
        buyType: normalizeBuy(ev.buyType),
        won: ev.won !== undefined ? Boolean(ev.won) : true,
        firstContactTimestamp: clamp(
          toFiniteNumber(ev.firstContactTimestamp ?? ev.timestamp, 72),
          0,
          100
        ),
        isPostPistol: Boolean(ev.isPostPistol),
        loadoutValue: Math.max(0, toFiniteNumber(ev.loadoutValue, 20500)),
        setupName: String(ev.setupName ?? 'Uploaded GRID Default'),
        setupZone: String(ev.zone ?? ev.setupZone ?? 'Mid'),
        counterUtilityHint: String(
          ev.counterUtilityHint ?? 'Punish utility fade window with coordinated flash swing'
        ),
        utility: [],
        duels: [],
      };
      roundMap.set(roundId, round);
    }

    const player = String(ev.player ?? 'Player');
    const agent = String(ev.agent ?? 'Omen');
    rosterSet.set(player, { player, agent, role: String(ev.role ?? 'Flex') });

    const eventType = String(ev.eventType ?? ev.type ?? '').trim().toLowerCase();
    if (
      eventType.includes('op_pickup') ||
      eventType.includes('operator_pickup') ||
      eventType === 'op'
    ) {
      const originX = clamp(toFiniteNumber(ev.x1 ?? ev.x, 50), 0, 100);
      const originY = clamp(toFiniteNumber(ev.y1 ?? ev.y, 30), 0, 100);
      const targetX = clamp(toFiniteNumber(ev.x2, originX), 0, 100);
      const targetY = clamp(toFiniteNumber(ev.y2, clamp(originY + 24, 0, 100)), 0, 100);
      const holdStart = clamp(toFiniteNumber(ev.holdStart ?? ev.timestamp, 88), 0, 100);
      const rawSightline =
        ev.sightline && typeof ev.sightline === 'object'
          ? (ev.sightline as Record<string, unknown>)
          : null;

      round.operatorPickup = {
        player,
        agent: String(ev.agent ?? 'Jett'),
        trigger: normalizeTrigger(ev.trigger),
        bankAfter: Math.max(0, toFiniteNumber(ev.bankAfter, 1200)),
        holdStart,
        aggressionScore: clamp(toFiniteNumber(ev.aggressionScore, 50), 0, 100),
        sightline: {
          x1: clamp(toFiniteNumber(rawSightline?.x1, originX), 0, 100),
          y1: clamp(toFiniteNumber(rawSightline?.y1, originY), 0, 100),
          x2: clamp(toFiniteNumber(rawSightline?.x2, targetX), 0, 100),
          y2: clamp(toFiniteNumber(rawSightline?.y2, targetY), 0, 100),
          label: String(rawSightline?.label ?? ev.label ?? ev.zone ?? 'Operator Hold'),
        },
      };
    } else if (eventType.includes('duel') || eventType.includes('kill') || eventType.includes('death')) {
      const isOp = Boolean(ev.isOperator || String(ev.weapon ?? '').toLowerCase() === 'operator');
      const originX = toFiniteNumber(ev.x1 ?? ev.x, 50);
      const originY = toFiniteNumber(ev.y1 ?? ev.y, 50);
      round.duels.push({
        id: `${roundId}-D${round.duels.length + 1}`,
        x1: clamp(originX, 0, 100),
        y1: clamp(originY, 0, 100),
        x2: clamp(toFiniteNumber(ev.x2, originX + 6), 0, 100),
        y2: clamp(toFiniteNumber(ev.y2, originY - 8), 0, 100),
        player,
        agent,
        opponentPlayer: String(ev.opponentPlayer ?? 'Opponent'),
        weapon: isOp ? 'Operator' : 'Vandal',
        outcome: eventType.includes('death') || ev.outcome === 'death' ? 'death' : 'kill',
        isOpeningDuel: Boolean(ev.isOpeningDuel ?? round.duels.length === 0),
        isOperator: isOp,
        timestamp: clamp(toFiniteNumber(ev.timestamp, 68), 0, 100),
        zone: String(ev.zone ?? 'Mid'),
      });
    } else {
      round.utility.push({
        id: `${roundId}-U${round.utility.length + 1}`,
        agent,
        player,
        abilityName: String(ev.abilityName ?? ev.ability ?? 'Dark Cover'),
        type: normalizeAbility(ev.abilityType ?? ev.type ?? ev.abilityName),
        x: clamp(toFiniteNumber(ev.x, 50), 0, 100),
        y: clamp(toFiniteNumber(ev.y, 50), 0, 100),
        timestamp: clamp(toFiniteNumber(ev.timestamp, 84), 0, 100),
        duration: clamp(toFiniteNumber(ev.duration, 14), 2, 60),
        zone: String(ev.zone ?? 'Mid'),
      });
    }
  }

  const rounds = Array.from(roundMap.values());
  if (rounds.length === 0) {
    return { ok: false, matches: [], error: 'Could not extract any round events from the uploaded file.' };
  }

  const match: GridMatch = {
    matchId,
    seriesId: 'GRID-JSONL-STREAM',
    event: `Uploaded GRID Stream (${filename})`,
    date: new Date().toISOString().slice(0, 10),
    map,
    team,
    opponent,
    score: 'Live Log',
    isCustomUpload: true,
    roster: Array.from(rosterSet.values()),
    rounds,
  };

  return {
    ok: true,
    matches: [match],
    summary: `Imported ${rounds.length} telemetry round${rounds.length === 1 ? '' : 's'} for ${team} on ${map}.`,
  };
}

/** Creates a realistic demo GRID match for instant 1-click testing inside the Upload modal */
export function createDemoGridMatch(existingCustomCount: number, map: MapId = 'Ascent'): GridMatch {
  const tag = 901 + existingCustomCount;
  const meta = MAP_METADATA[map] ?? MAP_METADATA.Ascent;
  const matchId = `GRID-${meta.code}-DEMO-${tag}`;
  const [primaryAnchor, midAnchor] = meta.anchors;
  const sightStartX = clamp(primaryAnchor.x - 2, 6, 94);
  const sightStartY = clamp(primaryAnchor.y - 18, 8, 88);
  const sightEndY = clamp(primaryAnchor.y + 10, 12, 92);
  const sightLabel = `${map} ${primaryAnchor.zone} Hold`;

  const makeRound = (
    num: number,
    side: Side,
    buyType: BuyType,
    won: boolean,
    withOp: boolean,
    setupName: string,
    zone: string
  ): GridRound => {
    const roundId = `${matchId}-R${String(num).padStart(2, '0')}`;
    const utilX = side === 'Defense' ? primaryAnchor.x : Math.max(12, primaryAnchor.x - 2);
    const utilY = primaryAnchor.y;

    return {
      roundId,
      roundNumber: num,
      side,
      buyType,
      won,
      firstContactTimestamp: withOp ? 81 : 68,
      isPostPistol: num === 2 || num === 14,
      loadoutValue: buyType === 'Full Buy' ? 23600 : buyType === 'Eco' ? 9800 : 4000,
      setupName,
      setupZone: zone,
      counterUtilityHint: `Counter ${zone} early with recon dart & double-swing after smoke fades`,
      operatorPickup: withOp
        ? {
            player: 'aspas',
            agent: 'Jett',
            trigger: num === 2 ? 'Post-Pistol Force' : 'Full Buy Anchor',
            bankAfter: num === 2 ? 250 : 1450,
            holdStart: 91,
            aggressionScore: side === 'Defense' ? 79 : 66,
            sightline: {
              x1: sightStartX,
              y1: sightStartY,
              x2: primaryAnchor.x,
              y2: sightEndY,
              label: sightLabel,
            },
          }
        : undefined,
      utility: [
        {
          id: `${roundId}-U1`,
          agent: 'Omen',
          player: 'cortezia',
          abilityName: 'Dark Cover',
          type: 'Smoke',
          x: utilX,
          y: utilY,
          timestamp: 90,
          duration: 15,
          zone,
        },
        {
          id: `${roundId}-U2`,
          agent: 'Sova',
          player: 'artzin',
          abilityName: 'Recon Bolt',
          type: 'Recon',
          x: primaryAnchor.x,
          y: Math.min(68, primaryAnchor.y + 8),
          timestamp: 87,
          duration: 5,
          zone,
        },
        {
          id: `${roundId}-U3`,
          agent: 'KAY/O',
          player: 'xenom',
          abilityName: 'FLASH/drive',
          type: 'Flash',
          x: midAnchor.x,
          y: midAnchor.y,
          timestamp: 62,
          duration: 3,
          zone: midAnchor.zone,
        },
      ],
      duels: [
        {
          id: `${roundId}-D1`,
          x1: clamp(primaryAnchor.x - 1, 6, 94),
          y1: clamp(primaryAnchor.y - 13, 8, 88),
          x2: utilX,
          y2: Math.min(62, primaryAnchor.y + 4),
          player: withOp ? 'aspas' : 'xenom',
          agent: withOp ? 'Jett' : 'KAY/O',
          opponentPlayer: 'OXY',
          weapon: withOp ? 'Operator' : 'Vandal',
          outcome: won ? 'kill' : 'death',
          isOpeningDuel: true,
          isOperator: withOp,
          timestamp: withOp ? 80 : 66,
          zone,
        },
      ],
    };
  };

  const mainZone = primaryAnchor.zone;

  return {
    matchId,
    seriesId: `VCT-DEMO-${tag}`,
    event: 'Imported GRID Demo Match',
    date: '2026-12-23',
    map,
    team: 'Opponent D (MIBR Demo)',
    opponent: 'Cloud9',
    score: '13–11',
    isCustomUpload: true,
    roster: [
      { player: 'aspas', agent: 'Jett', role: 'Duelist' },
      { player: 'cortezia', agent: 'Omen', role: 'Controller' },
      { player: 'artzin', agent: 'Sova', role: 'Initiator' },
      { player: 'xenom', agent: 'KAY/O', role: 'Initiator' },
      { player: 'Verno', agent: 'Killjoy', role: 'Sentinel' },
    ],
    rounds: [
      makeRound(1, 'Defense', 'Pistol', true, false, 'Early Info Hold', mainZone),
      makeRound(2, 'Defense', 'Eco', false, true, 'Aggressive Hero Op', mainZone),
      makeRound(4, 'Defense', 'Full Buy', true, true, 'Double Smoke + Op Anchor', mainZone),
      makeRound(6, 'Defense', 'Full Buy', false, true, 'Early Push Over-Extend', mainZone),
      makeRound(8, 'Defense', 'Full Buy', true, true, 'Double Smoke + Op Anchor', mainZone),
      makeRound(13, 'Attack', 'Pistol', true, false, 'Fast Entry Flood', mainZone),
      makeRound(16, 'Attack', 'Full Buy', true, true, 'Default Split Execute', mainZone),
      makeRound(18, 'Attack', 'Full Buy', false, true, 'Slow Info → Late Hit', mainZone),
    ],
  };
}
