export type MapId =
  | 'Abyss'
  | 'Bind'
  | 'Corrode'
  | 'Haven'
  | 'Lotus'
  | 'Summit'
  | 'Sunset'
  | 'Ascent'
  | 'Breeze'
  | 'Fracture'
  | 'Icebox'
  | 'Pearl'
  | 'Split';
export type MapPoolCategory = 'Active Pool' | 'Classic';
export type Side = 'Defense' | 'Attack';
export type BuyType = 'Full Buy' | 'Eco' | 'Pistol';
export type BuyFilter = 'All' | BuyType;
export type AbilityType = 'Smoke' | 'Recon' | 'Trap' | 'Flash';

export interface UtilityEvent {
  id: string;
  agent: string;
  player: string;
  abilityName: string;
  type: AbilityType;
  /** Normalized 0–100 map coordinates */
  x: number;
  y: number;
  /** Seconds remaining on round clock (100 = 1:40, 0 = 0:00) */
  timestamp: number;
  /** Duration in seconds that utility remains active on the map */
  duration: number;
  /** Tactical zone label (e.g. "A Main", "Mid Market") */
  zone: string;
}

export interface DuelVector {
  id: string;
  /** Normalized 0–100 shooter position */
  x1: number;
  y1: number;
  /** Normalized 0–100 target position */
  x2: number;
  y2: number;
  player: string;
  agent: string;
  opponentPlayer: string;
  weapon: 'Operator' | 'Vandal' | 'Phantom' | 'Sheriff' | 'Classic' | 'Spectre' | 'Marshal';
  /** 'kill' = team got the kill (solid cyan for Op), 'death' = team lost duel (dashed red for Op) */
  outcome: 'kill' | 'death';
  isOpeningDuel: boolean;
  isOperator: boolean;
  /** Seconds remaining on round clock (100 = 1:40, 0 = 0:00) */
  timestamp: number;
  zone: string;
}

export interface OperatorPickup {
  player: string;
  agent: string;
  /** Economy trigger condition */
  trigger: 'Full Buy Anchor' | 'Post-Pistol Force' | 'Saved Op' | 'Bonus Round Gamble' | 'Hero Buy';
  /** Credits remaining after Op purchase */
  bankAfter: number;
  /** Seconds remaining when player first holds the primary sightline */
  holdStart: number;
  /** Aggression score for this round's positioning (0 = deep anchor, 100 = aggressive peek) */
  aggressionScore: number;
  sightline: {
    x1: number;
    y1: number;
    x2: number;
    y2: number;
    label: string;
  };
}

export interface GridRound {
  /** Official-style GRID Round ID, e.g. "GRID-ASC-2601-R07" */
  roundId: string;
  roundNumber: number;
  side: Side;
  buyType: BuyType;
  /** Whether the scouted team won this round */
  won: boolean;
  /** Round length elapsed until outcome (first contact timestamp is tracked in seconds remaining) */
  firstContactTimestamp: number;
  /** Whether round was a post-pistol round (R2 or R14) */
  isPostPistol: boolean;
  /** Average team loadout value in credits */
  loadoutValue: number;
  /** Named setup/default played by the scouted team */
  setupName: string;
  setupZone: string;
  counterUtilityHint: string;
  operatorPickup?: OperatorPickup;
  utility: UtilityEvent[];
  duels: DuelVector[];
}

export interface GridMatch {
  matchId: string;
  seriesId: string;
  event: string;
  date: string;
  map: MapId;
  /** Team being scouted in this record */
  team: string;
  /** Opponent faced in this match */
  opponent: string;
  score: string;
  isCustomUpload?: boolean;
  roster: Array<{ player: string; agent: string; role: string }>;
  rounds: GridRound[];
}

export interface FilterState {
  map: MapId;
  side: Side;
  buyType: BuyFilter;
  team: string;
  player: string;
}

export interface LayerVisibility {
  utility: boolean;
  opSightlines: boolean;
  killDeathVectors: boolean;
  gapZones: boolean;
}

export interface AggregatedUtilityCluster {
  key: string;
  agent: string;
  abilityName: string;
  type: AbilityType;
  zone: string;
  x: number;
  y: number;
  avgTimestamp: number;
  minTimestamp: number;
  maxTimestamp: number;
  avgDuration: number;
  frequencyPct: number;
  count: number;
  players: string[];
  roundIds: string[];
}

export interface CoverageBucket {
  /** Start seconds remaining (e.g. 100 for 1:40–1:30 bucket) */
  startSec: number;
  /** End seconds remaining (e.g. 90 for 1:40–1:30 bucket) */
  endSec: number;
  label: string;
  shortLabel: string;
  smokeCount: number;
  reconCount: number;
  trapCount: number;
  flashCount: number;
  totalEvents: number;
  /** 0–100 normalized active utility coverage percentage across rounds */
  coveragePct: number;
  isGap: boolean;
  severity: 'solid' | 'amber' | 'red';
  opDeathsInBucket: number;
}

export interface VulnerableWindow {
  id: string;
  title: string;
  zone: string;
  startSec: number;
  endSec: number;
  timeRangeLabel: string;
  severity: 'critical' | 'high' | 'moderate';
  winRateDropPct: number;
  description: string;
  exploitPlay: string;
  supportingRoundIds: string[];
  centerX: number;
  centerY: number;
  radius: number;
}

export interface OperatorStats {
  totalEligibleRounds: number;
  opRoundsCount: number;
  fullBuyRoundsCount: number;
  fullBuyOpRoundsCount: number;
  fullBuyPickRatePct: number;
  postPistolRoundsCount: number;
  postPistolOpCount: number;
  postPistolForcePct: number;
  avgFirstContactSec: number | null;
  opKills: number;
  opDeaths: number;
  opKdRatio: number;
  /** 0 = pure Anchor, 100 = hyper-Aggressive, or null when no Operator rounds exist */
  aggressionIndex: number | null;
  styleLabel: 'N/A' | 'Deep Anchor' | 'Controlled' | 'Balanced' | 'Hybrid Aggro' | 'First-Contact Hunter';
  primaryOpPlayer: string;
  topTrigger: string;
  sightlines: Array<{
    id: string;
    roundId: string;
    player: string;
    agent: string;
    x1: number;
    y1: number;
    x2: number;
    y2: number;
    label: string;
    holdStart: number;
    aggressionScore: number;
  }>;
}

export interface DefaultSetupRow {
  setupName: string;
  zone: string;
  occurrences: number;
  frequencyPct: number;
  wins: number;
  winRatePct: number;
  avgCastSec: number;
  primaryAgents: string[];
  counterUtility: string;
  sampleRoundIds: string[];
}

export interface ComputedAnalytics {
  rounds: GridRound[];
  matchesCount: number;
  overallWinRatePct: number;
  utilityClusters: AggregatedUtilityCluster[];
  coverageBuckets: CoverageBucket[];
  vulnerableWindows: VulnerableWindow[];
  operatorStats: OperatorStats;
  topSetups: DefaultSetupRow[];
}
