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
import { ACTIVE_POOL_MAPS, ALL_MAPS, CLASSIC_MAPS, MAP_METADATA } from './maps';

interface RosterEntry {
  player: string;
  agent: string;
  role: 'Duelist' | 'Controller' | 'Initiator' | 'Sentinel';
}

interface TeamProfile {
  name: string;
  shortCode: string;
  rosters: Record<MapId, RosterEntry[]>;
  aggressionBias: number; // -15..+18
  opTendency: number; // 0.35..0.82 on full buys
  postPistolForceRate: number; // 0..0.45
  winBias: number;
}

function expandRosters(
  base: RosterEntry[],
  overrides: Partial<Record<MapId, RosterEntry[]>>
): Record<MapId, RosterEntry[]> {
  const out = {} as Record<MapId, RosterEntry[]>;
  for (const m of ALL_MAPS) {
    out[m] = overrides[m] ?? base;
  }
  return out;
}

const SEN_BASE: RosterEntry[] = [
  { player: 'zekken', agent: 'Jett', role: 'Duelist' },
  { player: 'johnqt', agent: 'Cypher', role: 'Sentinel' },
  { player: 'bang', agent: 'Omen', role: 'Controller' },
  { player: 'N4RRATE', agent: 'Sova', role: 'Initiator' },
  { player: 'Zellsis', agent: 'KAY/O', role: 'Initiator' },
];

const NRG_BASE: RosterEntry[] = [
  { player: 'mada', agent: 'Jett', role: 'Duelist' },
  { player: 'FNS', agent: 'Killjoy', role: 'Sentinel' },
  { player: 's0m', agent: 'Omen', role: 'Controller' },
  { player: 'Ethan', agent: 'KAY/O', role: 'Initiator' },
  { player: 'Verno', agent: 'Sova', role: 'Initiator' },
];

const FNC_BASE: RosterEntry[] = [
  { player: 'Derke', agent: 'Jett', role: 'Duelist' },
  { player: 'Alfajer', agent: 'Killjoy', role: 'Sentinel' },
  { player: 'Boaster', agent: 'Omen', role: 'Controller' },
  { player: 'Chronicle', agent: 'KAY/O', role: 'Initiator' },
  { player: 'Leo', agent: 'Sova', role: 'Initiator' },
];

const C9_BASE: RosterEntry[] = [
  { player: 'OXY', agent: 'Jett', role: 'Duelist' },
  { player: 'mitch', agent: 'Killjoy', role: 'Sentinel' },
  { player: 'v1c', agent: 'Omen', role: 'Controller' },
  { player: 'Xeppaa', agent: 'KAY/O', role: 'Initiator' },
  { player: 'moose', agent: 'Sova', role: 'Initiator' },
];

export const TEAM_PROFILES: TeamProfile[] = [
  {
    name: 'Opponent A (Sentinels)',
    shortCode: 'SEN',
    rosters: expandRosters(SEN_BASE, {
      Haven: [
        { player: 'zekken', agent: 'Jett', role: 'Duelist' },
        { player: 'johnqt', agent: 'Cypher', role: 'Sentinel' },
        { player: 'bang', agent: 'Omen', role: 'Controller' },
        { player: 'N4RRATE', agent: 'Sova', role: 'Initiator' },
        { player: 'Zellsis', agent: 'Breach', role: 'Initiator' },
      ],
      Lotus: [
        { player: 'zekken', agent: 'Raze', role: 'Duelist' },
        { player: 'johnqt', agent: 'Vyse', role: 'Sentinel' },
        { player: 'bang', agent: 'Omen', role: 'Controller' },
        { player: 'N4RRATE', agent: 'Fade', role: 'Initiator' },
        { player: 'Zellsis', agent: 'Viper', role: 'Controller' },
      ],
      Bind: [
        { player: 'zekken', agent: 'Raze', role: 'Duelist' },
        { player: 'johnqt', agent: 'Cypher', role: 'Sentinel' },
        { player: 'bang', agent: 'Brimstone', role: 'Controller' },
        { player: 'N4RRATE', agent: 'Skye', role: 'Initiator' },
        { player: 'Zellsis', agent: 'Viper', role: 'Controller' },
      ],
      Split: [
        { player: 'zekken', agent: 'Raze', role: 'Duelist' },
        { player: 'johnqt', agent: 'Cypher', role: 'Sentinel' },
        { player: 'bang', agent: 'Omen', role: 'Controller' },
        { player: 'N4RRATE', agent: 'Fade', role: 'Initiator' },
        { player: 'Zellsis', agent: 'Viper', role: 'Controller' },
      ],
      Fracture: [
        { player: 'zekken', agent: 'Neon', role: 'Duelist' },
        { player: 'johnqt', agent: 'Cypher', role: 'Sentinel' },
        { player: 'bang', agent: 'Brimstone', role: 'Controller' },
        { player: 'N4RRATE', agent: 'Fade', role: 'Initiator' },
        { player: 'Zellsis', agent: 'Breach', role: 'Initiator' },
      ],
      Breeze: [
        { player: 'zekken', agent: 'Jett', role: 'Duelist' },
        { player: 'johnqt', agent: 'Cypher', role: 'Sentinel' },
        { player: 'bang', agent: 'Viper', role: 'Controller' },
        { player: 'N4RRATE', agent: 'Sova', role: 'Initiator' },
        { player: 'Zellsis', agent: 'KAY/O', role: 'Initiator' },
      ],
      Abyss: [
        { player: 'zekken', agent: 'Jett', role: 'Duelist' },
        { player: 'johnqt', agent: 'Cypher', role: 'Sentinel' },
        { player: 'bang', agent: 'Astra', role: 'Controller' },
        { player: 'N4RRATE', agent: 'Sova', role: 'Initiator' },
        { player: 'Zellsis', agent: 'Breach', role: 'Initiator' },
      ],
      Corrode: [
        { player: 'zekken', agent: 'Raze', role: 'Duelist' },
        { player: 'johnqt', agent: 'Vyse', role: 'Sentinel' },
        { player: 'bang', agent: 'Omen', role: 'Controller' },
        { player: 'N4RRATE', agent: 'Fade', role: 'Initiator' },
        { player: 'Zellsis', agent: 'Breach', role: 'Initiator' },
      ],
    }),
    aggressionBias: 14,
    opTendency: 0.72,
    postPistolForceRate: 0.38,
    winBias: 0.04,
  },
  {
    name: 'Opponent B (NRG)',
    shortCode: 'NRG',
    rosters: expandRosters(NRG_BASE, {
      Haven: [
        { player: 'mada', agent: 'Jett', role: 'Duelist' },
        { player: 'FNS', agent: 'Cypher', role: 'Sentinel' },
        { player: 's0m', agent: 'Omen', role: 'Controller' },
        { player: 'Ethan', agent: 'Breach', role: 'Initiator' },
        { player: 'Verno', agent: 'Sova', role: 'Initiator' },
      ],
      Lotus: [
        { player: 'mada', agent: 'Neon', role: 'Duelist' },
        { player: 'FNS', agent: 'Killjoy', role: 'Sentinel' },
        { player: 's0m', agent: 'Omen', role: 'Controller' },
        { player: 'Ethan', agent: 'Breach', role: 'Initiator' },
        { player: 'Verno', agent: 'Fade', role: 'Initiator' },
      ],
      Bind: [
        { player: 'mada', agent: 'Raze', role: 'Duelist' },
        { player: 'FNS', agent: 'Cypher', role: 'Sentinel' },
        { player: 's0m', agent: 'Brimstone', role: 'Controller' },
        { player: 'Ethan', agent: 'Skye', role: 'Initiator' },
        { player: 'Verno', agent: 'Viper', role: 'Controller' },
      ],
      Pearl: [
        { player: 'mada', agent: 'Jett', role: 'Duelist' },
        { player: 'FNS', agent: 'Killjoy', role: 'Sentinel' },
        { player: 's0m', agent: 'Astra', role: 'Controller' },
        { player: 'Ethan', agent: 'KAY/O', role: 'Initiator' },
        { player: 'Verno', agent: 'Sova', role: 'Initiator' },
      ],
      Summit: [
        { player: 'mada', agent: 'Jett', role: 'Duelist' },
        { player: 'FNS', agent: 'Cypher', role: 'Sentinel' },
        { player: 's0m', agent: 'Omen', role: 'Controller' },
        { player: 'Ethan', agent: 'Breach', role: 'Initiator' },
        { player: 'Verno', agent: 'Sova', role: 'Initiator' },
      ],
    }),
    aggressionBias: -12,
    opTendency: 0.56,
    postPistolForceRate: 0.22,
    winBias: 0.01,
  },
  {
    name: 'Opponent C (Fnatic)',
    shortCode: 'FNC',
    rosters: expandRosters(FNC_BASE, {
      Haven: [
        { player: 'Derke', agent: 'Jett', role: 'Duelist' },
        { player: 'Alfajer', agent: 'Cypher', role: 'Sentinel' },
        { player: 'Boaster', agent: 'Omen', role: 'Controller' },
        { player: 'Chronicle', agent: 'Breach', role: 'Initiator' },
        { player: 'Leo', agent: 'Sova', role: 'Initiator' },
      ],
      Lotus: [
        { player: 'Derke', agent: 'Raze', role: 'Duelist' },
        { player: 'Alfajer', agent: 'Killjoy', role: 'Sentinel' },
        { player: 'Boaster', agent: 'Omen', role: 'Controller' },
        { player: 'Chronicle', agent: 'Viper', role: 'Controller' },
        { player: 'Leo', agent: 'Fade', role: 'Initiator' },
      ],
      Icebox: [
        { player: 'Derke', agent: 'Jett', role: 'Duelist' },
        { player: 'Alfajer', agent: 'Killjoy', role: 'Sentinel' },
        { player: 'Boaster', agent: 'Viper', role: 'Controller' },
        { player: 'Chronicle', agent: 'KAY/O', role: 'Initiator' },
        { player: 'Leo', agent: 'Sova', role: 'Initiator' },
      ],
      Split: [
        { player: 'Derke', agent: 'Raze', role: 'Duelist' },
        { player: 'Alfajer', agent: 'Cypher', role: 'Sentinel' },
        { player: 'Boaster', agent: 'Astra', role: 'Controller' },
        { player: 'Chronicle', agent: 'Viper', role: 'Controller' },
        { player: 'Leo', agent: 'Skye', role: 'Initiator' },
      ],
      Sunset: [
        { player: 'Derke', agent: 'Raze', role: 'Duelist' },
        { player: 'Alfajer', agent: 'Cypher', role: 'Sentinel' },
        { player: 'Boaster', agent: 'Omen', role: 'Controller' },
        { player: 'Chronicle', agent: 'Breach', role: 'Initiator' },
        { player: 'Leo', agent: 'Sova', role: 'Initiator' },
      ],
    }),
    aggressionBias: 2,
    opTendency: 0.66,
    postPistolForceRate: 0.3,
    winBias: 0.07,
  },
  {
    name: 'Cloud9',
    shortCode: 'C9',
    rosters: expandRosters(C9_BASE, {
      Haven: [
        { player: 'OXY', agent: 'Jett', role: 'Duelist' },
        { player: 'mitch', agent: 'Cypher', role: 'Sentinel' },
        { player: 'v1c', agent: 'Omen', role: 'Controller' },
        { player: 'Xeppaa', agent: 'Breach', role: 'Initiator' },
        { player: 'moose', agent: 'Sova', role: 'Initiator' },
      ],
      Lotus: [
        { player: 'OXY', agent: 'Raze', role: 'Duelist' },
        { player: 'mitch', agent: 'Vyse', role: 'Sentinel' },
        { player: 'v1c', agent: 'Omen', role: 'Controller' },
        { player: 'Xeppaa', agent: 'Viper', role: 'Controller' },
        { player: 'moose', agent: 'Fade', role: 'Initiator' },
      ],
      Bind: [
        { player: 'OXY', agent: 'Raze', role: 'Duelist' },
        { player: 'mitch', agent: 'Cypher', role: 'Sentinel' },
        { player: 'v1c', agent: 'Brimstone', role: 'Controller' },
        { player: 'Xeppaa', agent: 'Skye', role: 'Initiator' },
        { player: 'moose', agent: 'Viper', role: 'Controller' },
      ],
      Fracture: [
        { player: 'OXY', agent: 'Neon', role: 'Duelist' },
        { player: 'mitch', agent: 'Cypher', role: 'Sentinel' },
        { player: 'v1c', agent: 'Brimstone', role: 'Controller' },
        { player: 'Xeppaa', agent: 'Breach', role: 'Initiator' },
        { player: 'moose', agent: 'Fade', role: 'Initiator' },
      ],
      Sunset: [
        { player: 'OXY', agent: 'Neon', role: 'Duelist' },
        { player: 'mitch', agent: 'Cypher', role: 'Sentinel' },
        { player: 'v1c', agent: 'Omen', role: 'Controller' },
        { player: 'Xeppaa', agent: 'Breach', role: 'Initiator' },
        { player: 'moose', agent: 'Sova', role: 'Initiator' },
      ],
    }),
    aggressionBias: 18,
    opTendency: 0.76,
    postPistolForceRate: 0.42,
    winBias: 0.05,
  },
];

// Deterministic PRNG (Mulberry32) so sample matches are 100% reproducible
function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

interface UtilityTemplate {
  role: RosterEntry['role'];
  abilityName: string;
  type: AbilityType;
  x: number;
  y: number;
  time: number; // seconds remaining
  duration: number;
  zone: string;
}

interface SetupTemplate {
  name: string;
  zone: string;
  counterHint: string;
  baseWinRate: number;
  utility: UtilityTemplate[];
  sightline: {
    x1: number;
    y1: number;
    x2: number;
    y2: number;
    label: string;
    aggression: number;
    holdStart: number;
  };
  duelZone: {
    x1: number;
    y1: number;
    x2: number;
    y2: number;
    zone: string;
    time: number;
  };
}

const SETUP_TEMPLATES: Partial<Record<MapId, Record<Side, SetupTemplate[]>>> = {
  Ascent: {
    Defense: [
      {
        name: 'Double Smoke Mid + A Anchor',
        zone: 'A Main & Mid',
        counterHint: 'Default Sova dart A Wine + late Mid walk after 1:08 smoke fade',
        baseWinRate: 0.62,
        utility: [
          { role: 'Controller', abilityName: 'Dark Cover', type: 'Smoke', x: 78, y: 44, time: 92, duration: 15, zone: 'A Main' },
          { role: 'Controller', abilityName: 'Dark Cover', type: 'Smoke', x: 47, y: 54, time: 86, duration: 15, zone: 'Mid Courtyard' },
          { role: 'Initiator', abilityName: 'Recon Bolt', type: 'Recon', x: 77, y: 56, time: 95, duration: 5, zone: 'A Main' },
          { role: 'Sentinel', abilityName: 'Turret', type: 'Trap', x: 20, y: 31, time: 96, duration: 35, zone: 'B Site' },
          { role: 'Initiator', abilityName: 'FLASH/drive', type: 'Flash', x: 73, y: 46, time: 66, duration: 3, zone: 'A Main' },
        ],
        sightline: { x1: 71, y1: 21, x2: 79, y2: 52, label: 'Heaven to A Main', aggression: 38, holdStart: 90 },
        duelZone: { x1: 73, y1: 24, x2: 78, y2: 47, zone: 'A Main', time: 69 },
      },
      {
        name: 'Aggressive Catwalk Crunch',
        zone: 'Mid Catwalk',
        counterHint: 'Pre-aim Catwalk with Breach fault line at 1:30 & hold passive B Main',
        baseWinRate: 0.56,
        utility: [
          { role: 'Initiator', abilityName: 'FLASH/drive', type: 'Flash', x: 56, y: 50, time: 91, duration: 3, zone: 'Mid Catwalk' },
          { role: 'Controller', abilityName: 'Dark Cover', type: 'Smoke', x: 42, y: 63, time: 89, duration: 15, zone: 'Tiles' },
          { role: 'Initiator', abilityName: 'Recon Bolt', type: 'Recon', x: 46, y: 56, time: 84, duration: 5, zone: 'Mid Courtyard' },
          { role: 'Sentinel', abilityName: 'Spycam', type: 'Trap', x: 18, y: 44, time: 95, duration: 30, zone: 'B Main' },
        ],
        sightline: { x1: 57, y1: 35, x2: 46, y2: 64, label: 'Tree to Top Mid', aggression: 78, holdStart: 92 },
        duelZone: { x1: 56, y1: 39, x2: 46, y2: 59, zone: 'Mid Catwalk', time: 82 },
      },
      {
        name: 'B Main Fast Stall + Market Op',
        zone: 'B Main & Market',
        counterHint: 'Exploit A Main vacuum between 1:18–1:02 while sentinel solo-anchors',
        baseWinRate: 0.59,
        utility: [
          { role: 'Controller', abilityName: 'Dark Cover', type: 'Smoke', x: 19, y: 45, time: 91, duration: 15, zone: 'B Main' },
          { role: 'Sentinel', abilityName: 'Alarmbot', type: 'Trap', x: 20, y: 41, time: 96, duration: 40, zone: 'B Lane' },
          { role: 'Initiator', abilityName: 'Recon Bolt', type: 'Recon', x: 18, y: 57, time: 88, duration: 5, zone: 'B Main' },
          { role: 'Initiator', abilityName: 'FLASH/drive', type: 'Flash', x: 23, y: 46, time: 58, duration: 3, zone: 'B Main' },
        ],
        sightline: { x1: 35, y1: 32, x2: 45, y2: 61, label: 'Market to Mid Link', aggression: 44, holdStart: 88 },
        duelZone: { x1: 34, y1: 34, x2: 44, y2: 56, zone: 'Mid Market', time: 62 },
      },
      {
        name: 'Retake Stack 3-A / 2-B',
        zone: 'A Site & Heaven',
        counterHint: 'Hit A before 0:55 with tree smoke + shock darts on Generator default',
        baseWinRate: 0.48,
        utility: [
          { role: 'Controller', abilityName: 'Dark Cover', type: 'Smoke', x: 78, y: 42, time: 72, duration: 15, zone: 'A Main' },
          { role: 'Sentinel', abilityName: 'Trapwire', type: 'Trap', x: 19, y: 42, time: 95, duration: 45, zone: 'B Main' },
          { role: 'Initiator', abilityName: 'Recon Bolt', type: 'Recon', x: 74, y: 31, time: 40, duration: 5, zone: 'A Site' },
          { role: 'Controller', abilityName: 'Dark Cover', type: 'Smoke', x: 64, y: 32, time: 37, duration: 15, zone: 'A Tree' },
        ],
        sightline: { x1: 72, y1: 28, x2: 81, y2: 46, label: 'Generator to A Main', aggression: 28, holdStart: 85 },
        duelZone: { x1: 73, y1: 28, x2: 79, y2: 42, zone: 'A Site', time: 44 },
      },
      {
        name: 'Passive Mid Give + A Main Fight',
        zone: 'A Main & Wine',
        counterHint: 'Walk Catwalk silent at 1:15 to pinch A Tree without triggering early info',
        baseWinRate: 0.52,
        utility: [
          { role: 'Initiator', abilityName: 'Recon Bolt', type: 'Recon', x: 79, y: 54, time: 92, duration: 5, zone: 'A Main' },
          { role: 'Initiator', abilityName: 'FLASH/drive', type: 'Flash', x: 78, y: 43, time: 89, duration: 3, zone: 'A Main' },
          { role: 'Controller', abilityName: 'Dark Cover', type: 'Smoke', x: 78, y: 43, time: 76, duration: 15, zone: 'A Main' },
          { role: 'Sentinel', abilityName: 'Turret', type: 'Trap', x: 35, y: 36, time: 95, duration: 40, zone: 'Market' },
        ],
        sightline: { x1: 79, y1: 35, x2: 77, y2: 60, label: 'Site Box to A Main', aggression: 62, holdStart: 91 },
        duelZone: { x1: 80, y1: 36, x2: 78, y2: 53, zone: 'A Main', time: 79 },
      },
    ],
    Attack: [
      {
        name: 'A Main Control → Market Split',
        zone: 'A Main & Mid',
        counterHint: 'Early Omen one-way A Main + anchor Catwalk smoke before 1:05',
        baseWinRate: 0.58,
        utility: [
          { role: 'Controller', abilityName: 'Dark Cover', type: 'Smoke', x: 64, y: 31, time: 64, duration: 15, zone: 'A Tree' },
          { role: 'Controller', abilityName: 'Dark Cover', type: 'Smoke', x: 71, y: 18, time: 62, duration: 15, zone: 'Heaven' },
          { role: 'Initiator', abilityName: 'Recon Bolt', type: 'Recon', x: 76, y: 27, time: 60, duration: 5, zone: 'A Site' },
          { role: 'Initiator', abilityName: 'FLASH/drive', type: 'Flash', x: 77, y: 40, time: 57, duration: 3, zone: 'A Main' },
          { role: 'Sentinel', abilityName: 'Tripwire', type: 'Trap', x: 22, y: 69, time: 94, duration: 50, zone: 'B Lobby' },
        ],
        sightline: { x1: 48, y1: 60, x2: 47, y2: 33, label: 'Tiles to Top Mid', aggression: 64, holdStart: 88 },
        duelZone: { x1: 77, y1: 43, x2: 72, y2: 26, zone: 'A Site', time: 56 },
      },
      {
        name: 'B Execute via Market Smoke',
        zone: 'B Main & Market',
        counterHint: 'Delay with Molly in B Main choke at 0:58 & double peek CT flank',
        baseWinRate: 0.61,
        utility: [
          { role: 'Controller', abilityName: 'Dark Cover', type: 'Smoke', x: 32, y: 32, time: 66, duration: 15, zone: 'Market' },
          { role: 'Controller', abilityName: 'Dark Cover', type: 'Smoke', x: 27, y: 17, time: 64, duration: 15, zone: 'B CT' },
          { role: 'Initiator', abilityName: 'Recon Bolt', type: 'Recon', x: 19, y: 29, time: 62, duration: 5, zone: 'B Site' },
          { role: 'Initiator', abilityName: 'FLASH/drive', type: 'Flash', x: 20, y: 41, time: 59, duration: 3, zone: 'B Main' },
        ],
        sightline: { x1: 19, y1: 58, x2: 19, y2: 34, label: 'B Main to Shed', aggression: 54, holdStart: 84 },
        duelZone: { x1: 20, y1: 43, x2: 22, y2: 27, zone: 'B Site', time: 58 },
      },
      {
        name: 'Mid Arch Default → Late A',
        zone: 'Mid Courtyard',
        counterHint: 'Contest Mid Arch early with recon dart at 1:32 to force early smoke burn',
        baseWinRate: 0.54,
        utility: [
          { role: 'Controller', abilityName: 'Dark Cover', type: 'Smoke', x: 46, y: 40, time: 86, duration: 15, zone: 'Mid Arch' },
          { role: 'Initiator', abilityName: 'Recon Bolt', type: 'Recon', x: 36, y: 35, time: 81, duration: 5, zone: 'Market' },
          { role: 'Sentinel', abilityName: 'Alarmbot', type: 'Trap', x: 75, y: 66, time: 92, duration: 45, zone: 'A Lobby' },
          { role: 'Initiator', abilityName: 'FLASH/drive', type: 'Flash', x: 56, y: 42, time: 52, duration: 3, zone: 'Catwalk' },
        ],
        sightline: { x1: 45, y1: 68, x2: 47, y2: 41, label: 'Bottom Mid to Arch', aggression: 50, holdStart: 86 },
        duelZone: { x1: 47, y1: 54, x2: 46, y2: 39, zone: 'Mid Courtyard', time: 72 },
      },
      {
        name: 'Fast 5-Man A Main Flood',
        zone: 'A Site',
        counterHint: 'Play anti-flash behind Generator + throw stall util on A Main choke',
        baseWinRate: 0.5,
        utility: [
          { role: 'Initiator', abilityName: 'FLASH/drive', type: 'Flash', x: 76, y: 42, time: 91, duration: 3, zone: 'A Main' },
          { role: 'Controller', abilityName: 'Dark Cover', type: 'Smoke', x: 71, y: 19, time: 89, duration: 15, zone: 'Heaven' },
          { role: 'Initiator', abilityName: 'Recon Bolt', type: 'Recon', x: 80, y: 29, time: 87, duration: 5, zone: 'A Site' },
        ],
        sightline: { x1: 77, y1: 57, x2: 74, y2: 24, label: 'A Main to Heaven', aggression: 84, holdStart: 93 },
        duelZone: { x1: 78, y1: 44, x2: 74, y2: 29, zone: 'A Site', time: 85 },
      },
      {
        name: 'Slow Lurker B Split',
        zone: 'Mid Market',
        counterHint: 'Hold deep Market tripwire and watch late CT timing after 0:45',
        baseWinRate: 0.63,
        utility: [
          { role: 'Sentinel', abilityName: 'Trapwire', type: 'Trap', x: 57, y: 55, time: 90, duration: 55, zone: 'Catwalk' },
          { role: 'Controller', abilityName: 'Dark Cover', type: 'Smoke', x: 35, y: 31, time: 44, duration: 15, zone: 'Market' },
          { role: 'Initiator', abilityName: 'Recon Bolt', type: 'Recon', x: 24, y: 26, time: 42, duration: 5, zone: 'B Site' },
          { role: 'Initiator', abilityName: 'FLASH/drive', type: 'Flash', x: 33, y: 34, time: 39, duration: 3, zone: 'Market' },
        ],
        sightline: { x1: 43, y1: 57, x2: 33, y2: 33, label: 'Mid to Market', aggression: 36, holdStart: 78 },
        duelZone: { x1: 36, y1: 42, x2: 31, y2: 29, zone: 'Market', time: 41 },
      },
    ],
  },
  Haven: {
    Defense: [
      {
        name: 'A Long Op + Garage Anchor',
        zone: 'A Long & Garage',
        counterHint: 'Double-swing A Long with Breach stun or smoke Deep Long before 1:18',
        baseWinRate: 0.64,
        utility: [
          { role: 'Controller', abilityName: 'Dark Cover', type: 'Smoke', x: 86, y: 49, time: 92, duration: 15, zone: 'A Long' },
          { role: 'Sentinel', abilityName: 'Trapwire', type: 'Trap', x: 31, y: 55, time: 96, duration: 45, zone: 'Garage' },
          { role: 'Initiator', abilityName: 'Recon Bolt', type: 'Recon', x: 84, y: 63, time: 90, duration: 5, zone: 'A Long' },
          { role: 'Initiator', abilityName: 'Flashpoint', type: 'Flash', x: 69, y: 48, time: 64, duration: 3, zone: 'A Short' },
        ],
        sightline: { x1: 83, y1: 27, x2: 86, y2: 64, label: 'A Site to A Long', aggression: 52, holdStart: 91 },
        duelZone: { x1: 84, y1: 34, x2: 86, y2: 56, zone: 'A Long', time: 77 },
      },
      {
        name: 'C Long Early Fight + B Passive',
        zone: 'C Long',
        counterHint: 'Pre-smoke C Long cubby at 1:34 and walk silent through Garage window',
        baseWinRate: 0.57,
        utility: [
          { role: 'Initiator', abilityName: 'Flashpoint', type: 'Flash', x: 14, y: 56, time: 93, duration: 3, zone: 'C Long' },
          { role: 'Initiator', abilityName: 'Recon Bolt', type: 'Recon', x: 14, y: 67, time: 90, duration: 5, zone: 'C Long' },
          { role: 'Controller', abilityName: 'Dark Cover', type: 'Smoke', x: 14, y: 48, time: 80, duration: 15, zone: 'C Long' },
          { role: 'Sentinel', abilityName: 'Spycam', type: 'Trap', x: 49, y: 48, time: 95, duration: 35, zone: 'B Site' },
        ],
        sightline: { x1: 15, y1: 27, x2: 14, y2: 66, label: 'C Back to C Long', aggression: 74, holdStart: 92 },
        duelZone: { x1: 14, y1: 33, x2: 14, y2: 58, zone: 'C Long', time: 84 },
      },
      {
        name: 'Mid Window Control + Link Cross',
        zone: 'Mid Window',
        counterHint: 'Hit A Short fast while defenders pull 2 bodies toward Mid & Garage',
        baseWinRate: 0.55,
        utility: [
          { role: 'Controller', abilityName: 'Dark Cover', type: 'Smoke', x: 50, y: 55, time: 89, duration: 15, zone: 'Mid Window' },
          { role: 'Initiator', abilityName: 'Recon Bolt', type: 'Recon', x: 50, y: 64, time: 85, duration: 5, zone: 'Mid Courtyard' },
          { role: 'Sentinel', abilityName: 'Trapwire', type: 'Trap', x: 69, y: 48, time: 96, duration: 40, zone: 'A Short' },
          { role: 'Initiator', abilityName: 'Flashpoint', type: 'Flash', x: 31, y: 52, time: 60, duration: 3, zone: 'Garage' },
        ],
        sightline: { x1: 49, y1: 35, x2: 50, y2: 63, label: 'B Window to Mid', aggression: 46, holdStart: 88 },
        duelZone: { x1: 49, y1: 38, x2: 50, y2: 58, zone: 'Mid Window', time: 68 },
      },
      {
        name: '3-Player C Retake Setup',
        zone: 'C Site & Link',
        counterHint: 'Plant fast default C Long & flood C Link with late recon at 0:42',
        baseWinRate: 0.49,
        utility: [
          { role: 'Controller', abilityName: 'Dark Cover', type: 'Smoke', x: 14, y: 45, time: 74, duration: 15, zone: 'C Long' },
          { role: 'Sentinel', abilityName: 'Trapwire', type: 'Trap', x: 31, y: 54, time: 94, duration: 45, zone: 'Garage' },
          { role: 'Initiator', abilityName: 'Recon Bolt', type: 'Recon', x: 16, y: 31, time: 38, duration: 5, zone: 'C Site' },
          { role: 'Initiator', abilityName: 'Flashpoint', type: 'Flash', x: 25, y: 31, time: 36, duration: 3, zone: 'C Link' },
        ],
        sightline: { x1: 32, y1: 31, x2: 14, y2: 33, label: 'C Link to Site', aggression: 30, holdStart: 84 },
        duelZone: { x1: 28, y1: 31, x2: 17, y2: 32, zone: 'C Site', time: 41 },
      },
      {
        name: 'A Short Crunch + Heaven Op',
        zone: 'A Short',
        counterHint: 'Break A Short crouch timing with early Raze/Sova clear at 1:25',
        baseWinRate: 0.61,
        utility: [
          { role: 'Initiator', abilityName: 'Flashpoint', type: 'Flash', x: 69, y: 55, time: 88, duration: 3, zone: 'A Short' },
          { role: 'Controller', abilityName: 'Dark Cover', type: 'Smoke', x: 68, y: 47, time: 78, duration: 15, zone: 'A Short' },
          { role: 'Sentinel', abilityName: 'Trapwire', type: 'Trap', x: 14, y: 47, time: 96, duration: 45, zone: 'C Long' },
          { role: 'Initiator', abilityName: 'Recon Bolt', type: 'Recon', x: 85, y: 56, time: 74, duration: 5, zone: 'A Long' },
        ],
        sightline: { x1: 75, y1: 21, x2: 68, y2: 52, label: 'Heaven to A Short', aggression: 66, holdStart: 90 },
        duelZone: { x1: 74, y1: 26, x2: 69, y2: 47, zone: 'A Short', time: 74 },
      },
    ],
    Attack: [
      {
        name: 'A Split (Long + Short Execute)',
        zone: 'A Site',
        counterHint: 'Play anti-flash A Heaven + delay A Short smoke fade with molly',
        baseWinRate: 0.6,
        utility: [
          { role: 'Controller', abilityName: 'Dark Cover', type: 'Smoke', x: 75, y: 20, time: 65, duration: 15, zone: 'A Heaven' },
          { role: 'Controller', abilityName: 'Dark Cover', type: 'Smoke', x: 67, y: 31, time: 63, duration: 15, zone: 'A Link' },
          { role: 'Initiator', abilityName: 'Recon Bolt', type: 'Recon', x: 83, y: 29, time: 61, duration: 5, zone: 'A Site' },
          { role: 'Initiator', abilityName: 'Flashpoint', type: 'Flash', x: 84, y: 44, time: 58, duration: 3, zone: 'A Long' },
        ],
        sightline: { x1: 86, y1: 68, x2: 83, y2: 28, label: 'A Long to Default', aggression: 60, holdStart: 88 },
        duelZone: { x1: 84, y1: 44, x2: 81, y2: 31, zone: 'A Site', time: 57 },
      },
      {
        name: 'Garage Break → C Split',
        zone: 'Garage & C Site',
        counterHint: 'Double-stack Garage door with smoke + one-way behind crate',
        baseWinRate: 0.58,
        utility: [
          { role: 'Controller', abilityName: 'Dark Cover', type: 'Smoke', x: 30, y: 31, time: 64, duration: 15, zone: 'C Link' },
          { role: 'Controller', abilityName: 'Dark Cover', type: 'Smoke', x: 24, y: 18, time: 62, duration: 15, zone: 'C CT' },
          { role: 'Initiator', abilityName: 'Flashpoint', type: 'Flash', x: 31, y: 50, time: 68, duration: 3, zone: 'Garage' },
          { role: 'Initiator', abilityName: 'Recon Bolt', type: 'Recon', x: 16, y: 31, time: 60, duration: 5, zone: 'C Site' },
        ],
        sightline: { x1: 14, y1: 69, x2: 14, y2: 32, label: 'C Long to Site', aggression: 54, holdStart: 86 },
        duelZone: { x1: 31, y1: 46, x2: 27, y2: 33, zone: 'Garage', time: 64 },
      },
      {
        name: 'Fast C Long Rush',
        zone: 'C Long',
        counterHint: 'Early C Long recon + anchor off-angle logs with flash support',
        baseWinRate: 0.51,
        utility: [
          { role: 'Initiator', abilityName: 'Flashpoint', type: 'Flash', x: 14, y: 46, time: 90, duration: 3, zone: 'C Long' },
          { role: 'Controller', abilityName: 'Dark Cover', type: 'Smoke', x: 26, y: 27, time: 88, duration: 15, zone: 'C Link' },
          { role: 'Initiator', abilityName: 'Recon Bolt', type: 'Recon', x: 15, y: 31, time: 86, duration: 5, zone: 'C Site' },
        ],
        sightline: { x1: 14, y1: 64, x2: 14, y2: 28, label: 'C Long Entry', aggression: 82, holdStart: 92 },
        duelZone: { x1: 14, y1: 47, x2: 15, y2: 32, zone: 'C Site', time: 84 },
      },
      {
        name: 'B Site Mid Pinch Default',
        zone: 'B Site',
        counterHint: 'Crossfire A Link & C Link at 0:50 before B smoke expires',
        baseWinRate: 0.55,
        utility: [
          { role: 'Controller', abilityName: 'Dark Cover', type: 'Smoke', x: 42, y: 34, time: 52, duration: 15, zone: 'C Link' },
          { role: 'Controller', abilityName: 'Dark Cover', type: 'Smoke', x: 58, y: 34, time: 50, duration: 15, zone: 'A Link' },
          { role: 'Initiator', abilityName: 'Recon Bolt', type: 'Recon', x: 50, y: 39, time: 49, duration: 5, zone: 'B Site' },
          { role: 'Sentinel', abilityName: 'Trapwire', type: 'Trap', x: 24, y: 74, time: 92, duration: 50, zone: 'C Lobby' },
        ],
        sightline: { x1: 50, y1: 68, x2: 49, y2: 37, label: 'Mid to B Window', aggression: 44, holdStart: 80 },
        duelZone: { x1: 50, y1: 52, x2: 49, y2: 38, zone: 'B Site', time: 48 },
      },
      {
        name: 'Slow Lobby Info → Late A Short',
        zone: 'A Short',
        counterHint: 'Keep sentinel utility alive until 0:40; punish dry A Short walk',
        baseWinRate: 0.62,
        utility: [
          { role: 'Sentinel', abilityName: 'Trapwire', type: 'Trap', x: 74, y: 74, time: 90, duration: 55, zone: 'A Lobby' },
          { role: 'Initiator', abilityName: 'Recon Bolt', type: 'Recon', x: 76, y: 33, time: 42, duration: 5, zone: 'A Site' },
          { role: 'Controller', abilityName: 'Dark Cover', type: 'Smoke', x: 75, y: 21, time: 40, duration: 15, zone: 'A Heaven' },
          { role: 'Initiator', abilityName: 'Flashpoint', type: 'Flash', x: 69, y: 45, time: 37, duration: 3, zone: 'A Short' },
        ],
        sightline: { x1: 69, y1: 62, x2: 75, y2: 26, label: 'A Short to Heaven', aggression: 35, holdStart: 76 },
        duelZone: { x1: 69, y1: 45, x2: 76, y2: 29, zone: 'A Short', time: 38 },
      },
    ],
  },
  Lotus: {
    Defense: [
      {
        name: 'A Rubble Heavy Contest',
        zone: 'A Rubble',
        counterHint: 'Trade A Rubble early with Fade haunt + avoid dry peeking spinning door',
        baseWinRate: 0.63,
        utility: [
          { role: 'Initiator', abilityName: 'Haunt', type: 'Recon', x: 80, y: 58, time: 93, duration: 5, zone: 'A Rubble' },
          { role: 'Controller', abilityName: 'Dark Cover', type: 'Smoke', x: 80, y: 44, time: 89, duration: 15, zone: 'A Rubble' },
          { role: 'Controller', abilityName: 'Poison Cloud', type: 'Smoke', x: 19, y: 46, time: 91, duration: 16, zone: 'C Mound' },
          { role: 'Sentinel', abilityName: 'Arc Rose', type: 'Flash', x: 79, y: 46, time: 69, duration: 3, zone: 'A Main' },
        ],
        sightline: { x1: 79, y1: 24, x2: 81, y2: 59, label: 'A Site to Rubble', aggression: 70, holdStart: 92 },
        duelZone: { x1: 79, y1: 36, x2: 80, y2: 56, zone: 'A Rubble', time: 83 },
      },
      {
        name: 'C Mound Anchor + Waterfall Op',
        zone: 'C Mound & Bend',
        counterHint: 'Exploit B Main gap between 1:16–0:58 with fast spinning-door pressure',
        baseWinRate: 0.58,
        utility: [
          { role: 'Controller', abilityName: 'Dark Cover', type: 'Smoke', x: 19, y: 47, time: 91, duration: 15, zone: 'C Mound' },
          { role: 'Sentinel', abilityName: 'Shear', type: 'Trap', x: 19, y: 42, time: 96, duration: 40, zone: 'C Site' },
          { role: 'Initiator', abilityName: 'Haunt', type: 'Recon', x: 19, y: 60, time: 86, duration: 5, zone: 'C Mound' },
          { role: 'Controller', abilityName: 'Poison Cloud', type: 'Smoke', x: 49, y: 55, time: 77, duration: 16, zone: 'B Main' },
        ],
        sightline: { x1: 33, y1: 27, x2: 19, y2: 51, label: 'Waterfall to Mound', aggression: 44, holdStart: 88 },
        duelZone: { x1: 28, y1: 32, x2: 19, y2: 49, zone: 'C Mound', time: 66 },
      },
      {
        name: 'B Main Trap + A Tree Cross',
        zone: 'B Main & Tree',
        counterHint: 'Silent clear B Pillars at 1:10 and pinch A Tree before smoke refreshes',
        baseWinRate: 0.54,
        utility: [
          { role: 'Sentinel', abilityName: 'Alarmbot', type: 'Trap', x: 50, y: 52, time: 95, duration: 45, zone: 'B Main' },
          { role: 'Controller', abilityName: 'Dark Cover', type: 'Smoke', x: 50, y: 56, time: 88, duration: 15, zone: 'B Main' },
          { role: 'Initiator', abilityName: 'Haunt', type: 'Recon', x: 66, y: 40, time: 72, duration: 5, zone: 'A Tree' },
          { role: 'Initiator', abilityName: 'Arc Rose', type: 'Flash', x: 50, y: 49, time: 56, duration: 3, zone: 'B Main' },
        ],
        sightline: { x1: 50, y1: 31, x2: 50, y2: 63, label: 'B Upper to B Main', aggression: 38, holdStart: 86 },
        duelZone: { x1: 50, y1: 38, x2: 50, y2: 57, zone: 'B Main', time: 62 },
      },
      {
        name: '3-Stack C Retake Shell',
        zone: 'C Site & Waterfall',
        counterHint: 'Flood Waterfall immediately after C plant to catch late rotating Op',
        baseWinRate: 0.5,
        utility: [
          { role: 'Controller', abilityName: 'Dark Cover', type: 'Smoke', x: 18, y: 45, time: 72, duration: 15, zone: 'C Mound' },
          { role: 'Initiator', abilityName: 'Haunt', type: 'Recon', x: 17, y: 31, time: 39, duration: 5, zone: 'C Site' },
          { role: 'Controller', abilityName: 'Poison Cloud', type: 'Smoke', x: 32, y: 42, time: 36, duration: 15, zone: 'C Bend' },
        ],
        sightline: { x1: 35, y1: 24, x2: 16, y2: 33, label: 'Waterfall to C Default', aggression: 30, holdStart: 82 },
        duelZone: { x1: 30, y1: 29, x2: 18, y2: 32, zone: 'C Site', time: 40 },
      },
      {
        name: 'Early A Door Crunch + B Lurker',
        zone: 'A Tree & Door',
        counterHint: 'Pre-aim A Tree spinning door with flash at 1:26 before Op repositions',
        baseWinRate: 0.6,
        utility: [
          { role: 'Initiator', abilityName: 'Arc Rose', type: 'Flash', x: 64, y: 37, time: 89, duration: 3, zone: 'A Tree' },
          { role: 'Controller', abilityName: 'Dark Cover', type: 'Smoke', x: 78, y: 43, time: 82, duration: 15, zone: 'A Rubble' },
          { role: 'Sentinel', abilityName: 'Shear', type: 'Trap', x: 49, y: 54, time: 96, duration: 40, zone: 'B Main' },
          { role: 'Initiator', abilityName: 'Haunt', type: 'Recon', x: 76, y: 58, time: 70, duration: 5, zone: 'A Rubble' },
        ],
        sightline: { x1: 66, y1: 27, x2: 78, y2: 52, label: 'A Drop to Rubble', aggression: 76, holdStart: 91 },
        duelZone: { x1: 68, y1: 34, x2: 79, y2: 49, zone: 'A Tree', time: 78 },
      },
    ],
    Attack: [
      {
        name: 'Fast A Rubble Flood',
        zone: 'A Site',
        counterHint: 'Hold deep A Drop crossfire & delay Rubble exit with poison orb',
        baseWinRate: 0.61,
        utility: [
          { role: 'Controller', abilityName: 'Dark Cover', type: 'Smoke', x: 65, y: 24, time: 87, duration: 15, zone: 'A Drop' },
          { role: 'Controller', abilityName: 'Dark Cover', type: 'Smoke', x: 63, y: 35, time: 85, duration: 15, zone: 'A Tree' },
          { role: 'Initiator', abilityName: 'Haunt', type: 'Recon', x: 81, y: 30, time: 84, duration: 5, zone: 'A Site' },
          { role: 'Initiator', abilityName: 'Arc Rose', type: 'Flash', x: 79, y: 44, time: 82, duration: 3, zone: 'A Rubble' },
        ],
        sightline: { x1: 80, y1: 62, x2: 81, y2: 26, label: 'A Rubble to Hut', aggression: 80, holdStart: 90 },
        duelZone: { x1: 80, y1: 44, x2: 80, y2: 30, zone: 'A Site', time: 81 },
      },
      {
        name: 'C Mound Split via Bend Door',
        zone: 'C Mound & Bend',
        counterHint: 'Anchor Waterfall early and punish door audio cue at 0:59',
        baseWinRate: 0.59,
        utility: [
          { role: 'Controller', abilityName: 'Dark Cover', type: 'Smoke', x: 32, y: 25, time: 62, duration: 15, zone: 'Waterfall' },
          { role: 'Controller', abilityName: 'Poison Cloud', type: 'Smoke', x: 25, y: 18, time: 60, duration: 15, zone: 'C CT' },
          { role: 'Initiator', abilityName: 'Haunt', type: 'Recon', x: 16, y: 31, time: 58, duration: 5, zone: 'C Site' },
          { role: 'Sentinel', abilityName: 'Shear', type: 'Trap', x: 75, y: 71, time: 92, duration: 50, zone: 'A Lobby' },
        ],
        sightline: { x1: 19, y1: 64, x2: 16, y2: 31, label: 'C Mound to Site', aggression: 52, holdStart: 85 },
        duelZone: { x1: 20, y1: 46, x2: 18, y2: 32, zone: 'C Site', time: 57 },
      },
      {
        name: 'B Door Spin → A Tree Pinch',
        zone: 'B Main & Tree',
        counterHint: 'Leave trapwire B Upper & swing A Tree off door sound cue',
        baseWinRate: 0.56,
        utility: [
          { role: 'Controller', abilityName: 'Dark Cover', type: 'Smoke', x: 50, y: 28, time: 67, duration: 15, zone: 'B Upper' },
          { role: 'Initiator', abilityName: 'Haunt', type: 'Recon', x: 65, y: 36, time: 61, duration: 5, zone: 'A Tree' },
          { role: 'Initiator', abilityName: 'Arc Rose', type: 'Flash', x: 58, y: 38, time: 59, duration: 3, zone: 'Spin Door' },
        ],
        sightline: { x1: 50, y1: 64, x2: 50, y2: 32, label: 'B Main to Pillar', aggression: 58, holdStart: 84 },
        duelZone: { x1: 56, y1: 40, x2: 65, y2: 36, zone: 'A Tree', time: 58 },
      },
      {
        name: 'Viper Lurker C → Late A Execute',
        zone: 'A Rubble',
        counterHint: 'Clear C Lobby flank early with recon so late A fake fails',
        baseWinRate: 0.62,
        utility: [
          { role: 'Sentinel', abilityName: 'Alarmbot', type: 'Trap', x: 24, y: 72, time: 91, duration: 55, zone: 'C Lobby' },
          { role: 'Controller', abilityName: 'Poison Cloud', type: 'Smoke', x: 19, y: 48, time: 72, duration: 15, zone: 'C Mound' },
          { role: 'Controller', abilityName: 'Dark Cover', type: 'Smoke', x: 65, y: 25, time: 42, duration: 15, zone: 'A Drop' },
          { role: 'Initiator', abilityName: 'Haunt', type: 'Recon', x: 80, y: 31, time: 40, duration: 5, zone: 'A Site' },
        ],
        sightline: { x1: 78, y1: 61, x2: 79, y2: 34, label: 'A Main to Hut', aggression: 38, holdStart: 78 },
        duelZone: { x1: 79, y1: 43, x2: 79, y2: 29, zone: 'A Site', time: 39 },
      },
      {
        name: 'Slow Default B Pillars Split',
        zone: 'B Site',
        counterHint: 'Contest B Main early at 1:30 with utility stack to break slow tempo',
        baseWinRate: 0.52,
        utility: [
          { role: 'Controller', abilityName: 'Dark Cover', type: 'Smoke', x: 49, y: 28, time: 48, duration: 15, zone: 'B Upper' },
          { role: 'Initiator', abilityName: 'Haunt', type: 'Recon', x: 49, y: 41, time: 46, duration: 5, zone: 'B Site' },
          { role: 'Initiator', abilityName: 'Arc Rose', type: 'Flash', x: 50, y: 52, time: 44, duration: 3, zone: 'B Main' },
        ],
        sightline: { x1: 49, y1: 66, x2: 49, y2: 36, label: 'B Main to Site', aggression: 42, holdStart: 80 },
        duelZone: { x1: 49, y1: 52, x2: 49, y2: 39, zone: 'B Site', time: 45 },
      },
    ],
  },
} as Partial<Record<MapId, Record<Side, SetupTemplate[]>>>;

interface MapSeedSpec {
  aSite: { x: number; y: number; name: string };
  bSite: { x: number; y: number; name: string };
  aChoke: { x: number; y: number; name: string };
  midChoke: { x: number; y: number; name: string };
  bChoke: { x: number; y: number; name: string };
  mechanicNote: string;
  defNames: [string, string, string, string, string];
  atkNames: [string, string, string, string, string];
  smokeName: string;
  reconName: string;
  trapName: string;
  flashName: string;
}

const NEW_MAP_SPECS: Record<Exclude<MapId, 'Ascent' | 'Haven' | 'Lotus'>, MapSeedSpec> = {
  Abyss: {
    aSite: { x: 78, y: 31, name: 'A Site' },
    bSite: { x: 21, y: 31, name: 'B Site' },
    aChoke: { x: 78, y: 49, name: 'A Main' },
    midChoke: { x: 50, y: 48, name: 'Mid Bridge' },
    bChoke: { x: 20, y: 50, name: 'B Main' },
    mechanicNote: 'outer-wall drop lane',
    defNames: [
      'A Tunnel Crossfire + Mid Op',
      'Aggressive Mid Bridge Crunch',
      'B Outer Drop Fast Stall',
      'Double Smoke A Anchor',
      'Passive Retake Split',
    ],
    atkNames: [
      'A Main Fast Drop Exec',
      'Mid Library to A Split',
      'B Main Heavy Plant',
      'Lurk A Tunnel → Late B',
      'Default Mid Control Crunch',
    ],
    smokeName: 'Astral Nebula',
    reconName: 'Recon Bolt',
    trapName: 'Trapwire',
    flashName: 'Fault Line',
  },
  Bind: {
    aSite: { x: 76, y: 32, name: 'A Site' },
    bSite: { x: 23, y: 32, name: 'B Site' },
    aChoke: { x: 70, y: 50, name: 'A Short' },
    midChoke: { x: 84, y: 42, name: 'Showers / TP' },
    bChoke: { x: 26, y: 52, name: 'Hookah' },
    mechanicNote: 'one-way teleporter cue',
    defNames: [
      'Showers Control + Hookah Hold',
      'A Short One-Way TP Trap',
      'B Long Op + Lamps Anchor',
      'Aggressive Hookah Crunch',
      'Double Controller Stall',
    ],
    atkNames: [
      'A Split via Showers TP',
      'Hookah → B Site Flood',
      'A Short Exec + Lamps Smoke',
      'Fake B TP → Fast A Hit',
      'Slow B Long Default',
    ],
    smokeName: 'Sky Smoke',
    reconName: 'Guiding Light',
    trapName: 'Trapwire',
    flashName: 'Trailblazer',
  },
  Corrode: {
    aSite: { x: 78, y: 31, name: 'A Site' },
    bSite: { x: 20, y: 31, name: 'B Site' },
    aChoke: { x: 80, y: 48, name: 'A Main' },
    midChoke: { x: 51, y: 44, name: 'Mid Link' },
    bChoke: { x: 18, y: 49, name: 'B Main' },
    mechanicNote: 'Mid → A Link corridor',
    defNames: [
      'Mid Link Reclear + A Op',
      'Salt Basin B Main Stall',
      'Three-Lane Info Default',
      'Aggressive A Main Push',
      'Deep Anchor Retake',
    ],
    atkNames: [
      'Mid Link to A Pinch',
      'B Main Heavy Execute',
      'A Main Fast Flood',
      'B Fake → Mid Link Rotate',
      'Slow Three-Lane Default',
    ],
    smokeName: 'Dark Cover',
    reconName: 'Haunt',
    trapName: 'Shear',
    flashName: 'Fault Line',
  },
  Summit: {
    aSite: { x: 77, y: 30, name: 'A Site' },
    bSite: { x: 20, y: 30, name: 'B Site' },
    aChoke: { x: 78, y: 46, name: 'A Ridge' },
    midChoke: { x: 50, y: 47, name: 'Mid Drop Wall' },
    bChoke: { x: 20, y: 47, name: 'B Ramp' },
    mechanicNote: 'droppable wall break audio',
    defNames: [
      'Mid Drop Wall Op Hold',
      'A Ridge Early Drop Break',
      'B Ramp Double Smoke Stall',
      'Passive Ridge Retake',
      'Aggressive Mid Contest',
    ],
    atkNames: [
      'A Wall Drop Fast Hit',
      'Mid Drop → B Split',
      'B Ramp Heavy Execute',
      'A Ridge Fake → Late Mid',
      'Delayed Wall Break Exec',
    ],
    smokeName: 'Dark Cover',
    reconName: 'Recon Bolt',
    trapName: 'Trapwire',
    flashName: 'Fault Line',
  },
  Sunset: {
    aSite: { x: 78, y: 31, name: 'A Site' },
    bSite: { x: 21, y: 31, name: 'B Site' },
    aChoke: { x: 78, y: 48, name: 'A Main' },
    midChoke: { x: 49, y: 52, name: 'Mid Courtyard' },
    bChoke: { x: 20, y: 50, name: 'B Main' },
    mechanicNote: 'Market door switch',
    defNames: [
      'Mid Courtyard Reclear + B',
      'Market Door Crossfire',
      'A Elbow Early Flood',
      'A Main Double Smoke Hold',
      'B Boathouse Anchor Op',
    ],
    atkNames: [
      'Mid to B Market Split',
      'A Main Fast Execute',
      'B Main Heavy Plant',
      'Mid Courtyard Default',
      'Late A Elbow Crunch',
    ],
    smokeName: 'Dark Cover',
    reconName: 'Recon Bolt',
    trapName: 'Trapwire',
    flashName: 'Fault Line',
  },
  Breeze: {
    aSite: { x: 79, y: 32, name: 'A Site' },
    bSite: { x: 19, y: 31, name: 'B Site' },
    aChoke: { x: 79, y: 49, name: 'A Main' },
    midChoke: { x: 50, y: 47, name: 'Mid Wood Doors' },
    bChoke: { x: 18, y: 48, name: 'B Main' },
    mechanicNote: 'Mid wood doors chute',
    defNames: [
      'A Pyramids Op Anchor',
      'Mid Nest Early Peek',
      'B Tunnel Fast Stall',
      'Double Viper Wall Default',
      'Hall Lurk Lockdown',
    ],
    atkNames: [
      'A Hall + Main Split',
      'B Main Viper Wall Exec',
      'Mid Wood Doors to B',
      'A Cave Fast Flood',
      'Long-Range Default Pick',
    ],
    smokeName: 'Toxic Screen',
    reconName: 'Recon Bolt',
    trapName: 'Trapwire',
    flashName: 'FLASH/drive',
  },
  Fracture: {
    aSite: { x: 77, y: 31, name: 'A Site' },
    bSite: { x: 22, y: 32, name: 'B Site' },
    aChoke: { x: 80, y: 46, name: 'A Dish / Drop' },
    midChoke: { x: 64, y: 50, name: 'A Hall / Rope' },
    bChoke: { x: 20, y: 48, name: 'B Arcade' },
    mechanicNote: 'dual spawn zipline cross',
    defNames: [
      'A Main + Dish Pinch',
      'B Arcade Early Fight',
      'A Rope Aggressive Op',
      'B Generator Anchor Hold',
      'Double Zipline Fast Rotate',
    ],
    atkNames: [
      'A Dish + Main Crunch',
      'B Arcade + Main Split',
      'Fast A Hall Execute',
      'Dual Spawn B Flood',
      'Late Zipline Fake → A',
    ],
    smokeName: 'Sky Smoke',
    reconName: 'Haunt',
    trapName: 'Trapwire',
    flashName: 'Fault Line',
  },
  Icebox: {
    aSite: { x: 79, y: 32, name: 'A Site' },
    bSite: { x: 19, y: 31, name: 'B Site' },
    aChoke: { x: 79, y: 48, name: 'A Belt' },
    midChoke: { x: 50, y: 48, name: 'Mid Tube' },
    bChoke: { x: 19, y: 46, name: 'B Yellow' },
    mechanicNote: 'A site zipline rail',
    defNames: [
      'A Belt Zipline Op Hold',
      'Mid Boiler Reclear',
      'B Yellow Fast Stall',
      'A Pipes Vertical Cross',
      'Passive Kitchen Anchor',
    ],
    atkNames: [
      'A Belt Zipline Fast Hit',
      'B Yellow Viper Plant',
      'Mid Tube → Kitchen Split',
      'A Pipes Slow Default',
      'Late B Snowman Pinch',
    ],
    smokeName: 'Toxic Screen',
    reconName: 'Recon Bolt',
    trapName: 'Turret',
    flashName: 'FLASH/drive',
  },
  Pearl: {
    aSite: { x: 78, y: 32, name: 'A Site' },
    bSite: { x: 19, y: 33, name: 'B Site' },
    aChoke: { x: 78, y: 49, name: 'A Main' },
    midChoke: { x: 50, y: 46, name: 'Mid Plaza' },
    bChoke: { x: 18, y: 52, name: 'B Long' },
    mechanicNote: 'B Long sightline corridor',
    defNames: [
      'B Long Screen Op Anchor',
      'Mid Art Early Contest',
      'A Main Double Smoke Hold',
      'Connector Fast Crunch',
      'Passive B Ramp Retake',
    ],
    atkNames: [
      'B Long Heavy Post-Plant',
      'Mid Plaza to A Art Split',
      'A Main Fast Execute',
      'B Link Fake → A Hit',
      'Slow Mid Control Default',
    ],
    smokeName: 'Astral Nebula',
    reconName: 'Recon Bolt',
    trapName: 'Turret',
    flashName: 'FLASH/drive',
  },
  Split: {
    aSite: { x: 78, y: 31, name: 'A Site' },
    bSite: { x: 20, y: 31, name: 'B Site' },
    aChoke: { x: 79, y: 48, name: 'A Main' },
    midChoke: { x: 50, y: 44, name: 'Mid Vent' },
    bChoke: { x: 20, y: 50, name: 'B Garage' },
    mechanicNote: 'Mid Vent rope ascenders',
    defNames: [
      'Mid Vent & Mail Crossfire',
      'A Ramp Aggressive Hold',
      'B Garage Double Smoke Stall',
      'Sewer Rope Op Anchor',
      'Passive Heaven Retake',
    ],
    atkNames: [
      'Mid Vent to A Heaven Split',
      'B Garage Heavy Flood',
      'A Main + Ramp Execute',
      'Mid Mail to B Heaven Split',
      'Slow Rope Control Default',
    ],
    smokeName: 'Dark Cover',
    reconName: 'Haunt',
    trapName: 'Trapwire',
    flashName: 'Guiding Light',
  },
};

function buildTemplatesForSpec(spec: MapSeedSpec): Record<Side, SetupTemplate[]> {
  const { aSite, bSite, aChoke, midChoke, bChoke, mechanicNote } = spec;
  return {
    Defense: [
      {
        name: spec.defNames[0],
        zone: `${aChoke.name} & ${midChoke.name}`,
        counterHint: `Default recon into ${aChoke.name}, then pressure ${midChoke.name} after initial smoke fades around 1:10`,
        baseWinRate: 0.62,
        utility: [
          { role: 'Controller', abilityName: spec.smokeName, type: 'Smoke', x: aChoke.x, y: aChoke.y - 2, time: 92, duration: 15, zone: aChoke.name },
          { role: 'Controller', abilityName: spec.smokeName, type: 'Smoke', x: midChoke.x, y: midChoke.y + 1, time: 86, duration: 15, zone: midChoke.name },
          { role: 'Initiator', abilityName: spec.reconName, type: 'Recon', x: aChoke.x - 1, y: aChoke.y + 6, time: 94, duration: 5, zone: aChoke.name },
          { role: 'Sentinel', abilityName: spec.trapName, type: 'Trap', x: bSite.x, y: bSite.y + 4, time: 96, duration: 35, zone: bSite.name },
          { role: 'Initiator', abilityName: spec.flashName, type: 'Flash', x: aChoke.x - 4, y: aChoke.y, time: 65, duration: 3, zone: aChoke.name },
        ],
        sightline: { x1: aSite.x - 4, y1: aSite.y - 4, x2: aChoke.x, y2: aChoke.y + 5, label: `${aSite.name} to ${aChoke.name}`, aggression: 44, holdStart: 90 },
        duelZone: { x1: aSite.x - 2, y1: aSite.y, x2: aChoke.x, y2: aChoke.y, zone: aChoke.name, time: 69 },
      },
      {
        name: spec.defNames[1],
        zone: midChoke.name,
        counterHint: `Pre-aim ${midChoke.name} early and exploit ${mechanicNote} timing before rotation settles`,
        baseWinRate: 0.56,
        utility: [
          { role: 'Initiator', abilityName: spec.flashName, type: 'Flash', x: midChoke.x + 2, y: midChoke.y, time: 91, duration: 3, zone: midChoke.name },
          { role: 'Controller', abilityName: spec.smokeName, type: 'Smoke', x: midChoke.x - 3, y: midChoke.y + 6, time: 88, duration: 15, zone: midChoke.name },
          { role: 'Initiator', abilityName: spec.reconName, type: 'Recon', x: midChoke.x, y: midChoke.y + 3, time: 82, duration: 5, zone: midChoke.name },
          { role: 'Sentinel', abilityName: spec.trapName, type: 'Trap', x: bChoke.x, y: bChoke.y - 4, time: 95, duration: 32, zone: bChoke.name },
        ],
        sightline: { x1: midChoke.x + 3, y1: midChoke.y - 11, x2: midChoke.x - 2, y2: midChoke.y + 10, label: `${midChoke.name} Op Line`, aggression: 76, holdStart: 92 },
        duelZone: { x1: midChoke.x + 2, y1: midChoke.y - 6, x2: midChoke.x - 2, y2: midChoke.y + 6, zone: midChoke.name, time: 81 },
      },
      {
        name: spec.defNames[2],
        zone: bChoke.name,
        counterHint: `Punish weak ${aChoke.name} anchor between 1:18–1:02 while utility commits to ${bChoke.name}`,
        baseWinRate: 0.59,
        utility: [
          { role: 'Controller', abilityName: spec.smokeName, type: 'Smoke', x: bChoke.x, y: bChoke.y - 3, time: 91, duration: 15, zone: bChoke.name },
          { role: 'Initiator', abilityName: spec.reconName, type: 'Recon', x: bChoke.x + 2, y: bChoke.y + 5, time: 88, duration: 5, zone: bChoke.name },
          { role: 'Sentinel', abilityName: spec.trapName, type: 'Trap', x: aSite.x, y: aSite.y + 3, time: 96, duration: 35, zone: aSite.name },
          { role: 'Initiator', abilityName: spec.flashName, type: 'Flash', x: bChoke.x + 3, y: bChoke.y - 1, time: 62, duration: 3, zone: bChoke.name },
        ],
        sightline: { x1: bSite.x + 2, y1: bSite.y - 3, x2: bChoke.x, y2: bChoke.y + 6, label: `${bSite.name} to ${bChoke.name}`, aggression: 52, holdStart: 89 },
        duelZone: { x1: bSite.x + 1, y1: bSite.y + 2, x2: bChoke.x, y2: bChoke.y, zone: bChoke.name, time: 64 },
      },
      {
        name: spec.defNames[3],
        zone: aSite.name,
        counterHint: `Flash out of ${aChoke.name} at 0:54 to force solo Sentinel off-angle before rotate arrives`,
        baseWinRate: 0.54,
        utility: [
          { role: 'Controller', abilityName: spec.smokeName, type: 'Smoke', x: aChoke.x, y: aChoke.y, time: 85, duration: 15, zone: aChoke.name },
          { role: 'Sentinel', abilityName: spec.trapName, type: 'Trap', x: aSite.x, y: aSite.y + 4, time: 95, duration: 40, zone: aSite.name },
          { role: 'Initiator', abilityName: spec.reconName, type: 'Recon', x: midChoke.x, y: midChoke.y, time: 72, duration: 5, zone: midChoke.name },
        ],
        sightline: { x1: aSite.x, y1: aSite.y - 5, x2: aChoke.x, y2: aChoke.y + 4, label: `${aSite.name} Anchor`, aggression: 34, holdStart: 86 },
        duelZone: { x1: aSite.x, y1: aSite.y + 2, x2: aChoke.x, y2: aChoke.y - 2, zone: aSite.name, time: 58 },
      },
      {
        name: spec.defNames[4],
        zone: `${bSite.name} & ${midChoke.name}`,
        counterHint: `Save post-plant utility and overwhelm early retake path via ${midChoke.name}`,
        baseWinRate: 0.49,
        utility: [
          { role: 'Controller', abilityName: spec.smokeName, type: 'Smoke', x: bChoke.x, y: bChoke.y, time: 68, duration: 15, zone: bChoke.name },
          { role: 'Initiator', abilityName: spec.flashName, type: 'Flash', x: bSite.x + 2, y: bSite.y + 2, time: 48, duration: 3, zone: bSite.name },
          { role: 'Initiator', abilityName: spec.reconName, type: 'Recon', x: bSite.x, y: bSite.y - 1, time: 44, duration: 5, zone: bSite.name },
        ],
        sightline: { x1: bSite.x + 4, y1: bSite.y - 6, x2: bChoke.x, y2: bChoke.y + 2, label: `${bSite.name} Retake Op`, aggression: 28, holdStart: 78 },
        duelZone: { x1: bSite.x + 2, y1: bSite.y, x2: bChoke.x, y2: bChoke.y - 2, zone: bSite.name, time: 47 },
      },
    ],
    Attack: [
      {
        name: spec.atkNames[0],
        zone: aSite.name,
        counterHint: `Anchor ${aSite.name} with early stall smoke on ${aChoke.name} and watch ${mechanicNote}`,
        baseWinRate: 0.6,
        utility: [
          { role: 'Controller', abilityName: spec.smokeName, type: 'Smoke', x: aSite.x - 4, y: aSite.y - 6, time: 81, duration: 15, zone: aSite.name },
          { role: 'Initiator', abilityName: spec.reconName, type: 'Recon', x: aSite.x, y: aSite.y, time: 79, duration: 5, zone: aSite.name },
          { role: 'Initiator', abilityName: spec.flashName, type: 'Flash', x: aChoke.x - 2, y: aChoke.y - 4, time: 76, duration: 3, zone: aChoke.name },
          { role: 'Sentinel', abilityName: spec.trapName, type: 'Trap', x: bChoke.x + 6, y: bChoke.y + 12, time: 92, duration: 50, zone: bChoke.name },
        ],
        sightline: { x1: aChoke.x, y1: aChoke.y + 10, x2: aSite.x, y2: aSite.y - 3, label: `${aChoke.name} Entry Op`, aggression: 74, holdStart: 88 },
        duelZone: { x1: aChoke.x, y1: aChoke.y - 3, x2: aSite.x, y2: aSite.y + 2, zone: aSite.name, time: 75 },
      },
      {
        name: spec.atkNames[1],
        zone: `${midChoke.name} & ${bSite.name}`,
        counterHint: `Fight ${midChoke.name} early with info utility to deny split pincer around 1:05`,
        baseWinRate: 0.58,
        utility: [
          { role: 'Controller', abilityName: spec.smokeName, type: 'Smoke', x: midChoke.x, y: midChoke.y - 6, time: 68, duration: 15, zone: midChoke.name },
          { role: 'Controller', abilityName: spec.smokeName, type: 'Smoke', x: bSite.x + 4, y: bSite.y - 5, time: 64, duration: 15, zone: bSite.name },
          { role: 'Initiator', abilityName: spec.reconName, type: 'Recon', x: bSite.x, y: bSite.y + 1, time: 61, duration: 5, zone: bSite.name },
          { role: 'Initiator', abilityName: spec.flashName, type: 'Flash', x: midChoke.x - 3, y: midChoke.y - 2, time: 59, duration: 3, zone: midChoke.name },
        ],
        sightline: { x1: midChoke.x, y1: midChoke.y + 10, x2: bSite.x + 4, y2: bSite.y + 1, label: `${midChoke.name} Split Op`, aggression: 60, holdStart: 84 },
        duelZone: { x1: midChoke.x - 2, y1: midChoke.y - 3, x2: bSite.x + 3, y2: bSite.y + 2, zone: bSite.name, time: 60 },
      },
      {
        name: spec.atkNames[2],
        zone: bSite.name,
        counterHint: `Play anti-flash off ${bSite.name} cover and trigger ${mechanicNote} retake flank`,
        baseWinRate: 0.57,
        utility: [
          { role: 'Controller', abilityName: spec.smokeName, type: 'Smoke', x: bSite.x + 2, y: bSite.y - 7, time: 72, duration: 15, zone: bSite.name },
          { role: 'Initiator', abilityName: spec.reconName, type: 'Recon', x: bSite.x, y: bSite.y + 2, time: 70, duration: 5, zone: bSite.name },
          { role: 'Initiator', abilityName: spec.flashName, type: 'Flash', x: bChoke.x, y: bChoke.y - 5, time: 68, duration: 3, zone: bChoke.name },
        ],
        sightline: { x1: bChoke.x, y1: bChoke.y + 11, x2: bSite.x, y2: bSite.y, label: `${bChoke.name} to ${bSite.name}`, aggression: 54, holdStart: 85 },
        duelZone: { x1: bChoke.x, y1: bChoke.y - 4, x2: bSite.x, y2: bSite.y + 3, zone: bSite.name, time: 67 },
      },
      {
        name: spec.atkNames[3],
        zone: aChoke.name,
        counterHint: `Keep flank sentinel trap on ${aChoke.name} lobby so fake rotate gets punished`,
        baseWinRate: 0.55,
        utility: [
          { role: 'Sentinel', abilityName: spec.trapName, type: 'Trap', x: aChoke.x - 4, y: aChoke.y + 12, time: 91, duration: 55, zone: aChoke.name },
          { role: 'Controller', abilityName: spec.smokeName, type: 'Smoke', x: aChoke.x, y: aChoke.y, time: 70, duration: 15, zone: aChoke.name },
          { role: 'Controller', abilityName: spec.smokeName, type: 'Smoke', x: bSite.x, y: bSite.y - 6, time: 45, duration: 15, zone: bSite.name },
          { role: 'Initiator', abilityName: spec.reconName, type: 'Recon', x: bSite.x, y: bSite.y + 2, time: 42, duration: 5, zone: bSite.name },
        ],
        sightline: { x1: aChoke.x, y1: aChoke.y + 9, x2: aChoke.x, y2: aSite.y + 6, label: `${aChoke.name} Hold Op`, aggression: 38, holdStart: 80 },
        duelZone: { x1: bChoke.x + 2, y1: bChoke.y - 3, x2: bSite.x, y2: bSite.y + 3, zone: bSite.name, time: 41 },
      },
      {
        name: spec.atkNames[4],
        zone: midChoke.name,
        counterHint: `Deny slow default by reclearing ${midChoke.name} right at 0:55 with paired flash`,
        baseWinRate: 0.51,
        utility: [
          { role: 'Controller', abilityName: spec.smokeName, type: 'Smoke', x: midChoke.x, y: midChoke.y - 2, time: 52, duration: 15, zone: midChoke.name },
          { role: 'Initiator', abilityName: spec.reconName, type: 'Recon', x: midChoke.x, y: midChoke.y + 4, time: 49, duration: 5, zone: midChoke.name },
          { role: 'Initiator', abilityName: spec.flashName, type: 'Flash', x: aChoke.x, y: aChoke.y - 2, time: 44, duration: 3, zone: aChoke.name },
        ],
        sightline: { x1: midChoke.x, y1: midChoke.y + 12, x2: midChoke.x, y2: midChoke.y - 8, label: `${midChoke.name} Default`, aggression: 42, holdStart: 79 },
        duelZone: { x1: midChoke.x, y1: midChoke.y + 2, x2: midChoke.x, y2: midChoke.y - 6, zone: midChoke.name, time: 48 },
      },
    ],
  };
}

for (const [mId, spec] of Object.entries(NEW_MAP_SPECS) as Array<
  [Exclude<MapId, 'Ascent' | 'Haven' | 'Lotus'>, MapSeedSpec]
>) {
  SETUP_TEMPLATES[mId] = buildTemplatesForSpec(spec);
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function getAgentForRole(roster: RosterEntry[], role: RosterEntry['role']): RosterEntry {
  return roster.find((r) => r.role === role) ?? roster[0];
}

function buildMatch(
  index: number,
  map: MapId,
  teamProfile: TeamProfile,
  opponentProfile: TeamProfile,
  event: string,
  date: string
): GridMatch {
  const rng = mulberry32(1000 + index * 97 + map.charCodeAt(0) * 13);
  const roster = teamProfile.rosters[map];
  const oppRoster = opponentProfile.rosters[map];
  const mapCode = MAP_METADATA[map].code;
  const matchId = `GRID-${mapCode}-${2601 + index}`;
  const duelist = getAgentForRole(roster, 'Duelist');

  const roundSchedule: Array<{ num: number; side: Side; buy: BuyType; isPostPistol: boolean }> = [
    // Defense half (8 representative GRID-sampled rounds)
    { num: 1, side: 'Defense', buy: 'Pistol', isPostPistol: false },
    { num: 2, side: 'Defense', buy: 'Eco', isPostPistol: true },
    { num: 4, side: 'Defense', buy: 'Full Buy', isPostPistol: false },
    { num: 5, side: 'Defense', buy: 'Full Buy', isPostPistol: false },
    { num: 7, side: 'Defense', buy: 'Full Buy', isPostPistol: false },
    { num: 8, side: 'Defense', buy: 'Eco', isPostPistol: false },
    { num: 10, side: 'Defense', buy: 'Full Buy', isPostPistol: false },
    { num: 11, side: 'Defense', buy: 'Full Buy', isPostPistol: false },
    // Attack half (8 representative GRID-sampled rounds)
    { num: 13, side: 'Attack', buy: 'Pistol', isPostPistol: false },
    { num: 14, side: 'Attack', buy: 'Eco', isPostPistol: true },
    { num: 16, side: 'Attack', buy: 'Full Buy', isPostPistol: false },
    { num: 17, side: 'Attack', buy: 'Full Buy', isPostPistol: false },
    { num: 19, side: 'Attack', buy: 'Eco', isPostPistol: false },
    { num: 20, side: 'Attack', buy: 'Full Buy', isPostPistol: false },
    { num: 21, side: 'Attack', buy: 'Full Buy', isPostPistol: false },
    { num: 23, side: 'Attack', buy: 'Full Buy', isPostPistol: false },
  ];

  let teamWins = 0;
  let oppWins = 0;

  const rounds: GridRound[] = roundSchedule.map((slot, rIdx) => {
    const templates = SETUP_TEMPLATES[map]![slot.side];
    // Weight the first 3 setups higher so repeated defaults naturally emerge
    const roll = rng();
    const tIdx = roll < 0.34 ? 0 : roll < 0.6 ? 1 : roll < 0.8 ? 2 : roll < 0.91 ? 3 : 4;
    const tpl = templates[tIdx];

    const roundId = `GRID-${mapCode}-${2601 + index}-R${String(slot.num).padStart(2, '0')}`;
    const winProb = clamp(
      tpl.baseWinRate +
        teamProfile.winBias +
        (slot.buy === 'Full Buy' ? 0.04 : slot.buy === 'Eco' ? -0.18 : 0),
      0.18,
      0.85
    );
    const won = rng() < winProb;
    if (won) teamWins += 1;
    else oppWins += 1;

    // Generate utility with realistic jitter
    const utility: UtilityEvent[] = tpl.utility
      .filter((_, uIdx) => (slot.buy === 'Pistol' ? uIdx < 2 : slot.buy === 'Eco' ? uIdx < 3 : true))
      .map((u, uIdx) => {
        const caster = getAgentForRole(roster, u.role);
        return {
          id: `${roundId}-U${uIdx + 1}`,
          agent: caster.agent,
          player: caster.player,
          abilityName: u.abilityName,
          type: u.type,
          x: clamp(Number((u.x + (rng() - 0.5) * 4.5).toFixed(1)), 5, 95),
          y: clamp(Number((u.y + (rng() - 0.5) * 4.5).toFixed(1)), 6, 94),
          timestamp: clamp(Math.round(u.time + (rng() - 0.5) * 6), 12, 99),
          duration: u.duration,
          zone: u.zone,
        };
      });

    // Operator pickup economy trigger
    let operatorPickup: OperatorPickup | undefined;
    const shouldOpFullBuy = slot.buy === 'Full Buy' && rng() < teamProfile.opTendency;
    const shouldOpPostPistol =
      slot.isPostPistol && rng() < teamProfile.postPistolForceRate;

    if (shouldOpFullBuy || shouldOpPostPistol) {
      const trigger: OperatorPickup['trigger'] = shouldOpPostPistol
        ? 'Post-Pistol Force'
        : rIdx > 4 && rng() < 0.25
        ? 'Saved Op'
        : rng() < 0.22
        ? 'Hero Buy'
        : 'Full Buy Anchor';

      const aggressionScore = clamp(
        Math.round(tpl.sightline.aggression + teamProfile.aggressionBias + (rng() - 0.5) * 18),
        12,
        96
      );

      operatorPickup = {
        player: duelist.player,
        agent: duelist.agent,
        trigger,
        bankAfter: trigger === 'Post-Pistol Force' ? Math.round(100 + rng() * 350) : Math.round(800 + rng() * 2400),
        holdStart: clamp(Math.round(tpl.sightline.holdStart + (rng() - 0.5) * 6), 45, 96),
        aggressionScore,
        sightline: {
          x1: clamp(Number((tpl.sightline.x1 + (rng() - 0.5) * 3).toFixed(1)), 5, 95),
          y1: clamp(Number((tpl.sightline.y1 + (rng() - 0.5) * 3).toFixed(1)), 6, 94),
          x2: clamp(Number((tpl.sightline.x2 + (rng() - 0.5) * 4).toFixed(1)), 5, 95),
          y2: clamp(Number((tpl.sightline.y2 + (rng() - 0.5) * 4).toFixed(1)), 6, 94),
          label: tpl.sightline.label,
        },
      };
    }

    const firstContactTimestamp = clamp(
      Math.round(tpl.duelZone.time + (teamProfile.aggressionBias > 0 ? 4 : -3) + (rng() - 0.5) * 10),
      22,
      94
    );

    const oppPlayer = oppRoster[Math.floor(rng() * oppRoster.length)].player;
    const isOpDuel = Boolean(operatorPickup) && rng() < 0.8;
    const opOutcome: 'kill' | 'death' = rng() < (won ? 0.72 : 0.34) ? 'kill' : 'death';

    const duels: DuelVector[] = [
      {
        id: `${roundId}-D1`,
        x1: clamp(Number((tpl.duelZone.x1 + (rng() - 0.5) * 4).toFixed(1)), 6, 94),
        y1: clamp(Number((tpl.duelZone.y1 + (rng() - 0.5) * 4).toFixed(1)), 8, 92),
        x2: clamp(Number((tpl.duelZone.x2 + (rng() - 0.5) * 4).toFixed(1)), 6, 94),
        y2: clamp(Number((tpl.duelZone.y2 + (rng() - 0.5) * 4).toFixed(1)), 8, 92),
        player: isOpDuel ? duelist.player : roster[Math.floor(rng() * roster.length)].player,
        agent: isOpDuel ? duelist.agent : roster[Math.floor(rng() * roster.length)].agent,
        opponentPlayer: oppPlayer,
        weapon: isOpDuel
          ? 'Operator'
          : slot.buy === 'Pistol'
          ? 'Sheriff'
          : slot.buy === 'Eco'
          ? 'Spectre'
          : rng() < 0.6
          ? 'Vandal'
          : 'Phantom',
        outcome: opOutcome,
        isOpeningDuel: true,
        isOperator: isOpDuel,
        timestamp: firstContactTimestamp,
        zone: tpl.duelZone.zone,
      },
    ];

    // Add a secondary mid-round duel vector on most full buys
    if (slot.buy === 'Full Buy' && rng() < 0.72) {
      const secShooter = roster[1 + Math.floor(rng() * (roster.length - 1))];
      const secTime = clamp(firstContactTimestamp - Math.round(8 + rng() * 18), 8, 86);
      const secOp = Boolean(operatorPickup) && !isOpDuel && rng() < 0.55;
      duels.push({
        id: `${roundId}-D2`,
        x1: clamp(Number((tpl.duelZone.x1 + (rng() - 0.5) * 14).toFixed(1)), 7, 93),
        y1: clamp(Number((tpl.duelZone.y1 + (rng() - 0.5) * 12).toFixed(1)), 8, 92),
        x2: clamp(Number((tpl.duelZone.x2 + (rng() - 0.5) * 14).toFixed(1)), 7, 93),
        y2: clamp(Number((tpl.duelZone.y2 + (rng() - 0.5) * 12).toFixed(1)), 8, 92),
        player: secOp ? duelist.player : secShooter.player,
        agent: secOp ? duelist.agent : secShooter.agent,
        opponentPlayer: oppRoster[Math.floor(rng() * oppRoster.length)].player,
        weapon: secOp ? 'Operator' : rng() < 0.55 ? 'Vandal' : 'Phantom',
        outcome: rng() < (won ? 0.68 : 0.3) ? 'kill' : 'death',
        isOpeningDuel: false,
        isOperator: secOp,
        timestamp: secTime,
        zone: tpl.duelZone.zone,
      });
    }

    const loadoutValue =
      slot.buy === 'Pistol'
        ? 3950
        : slot.buy === 'Eco'
        ? Math.round(8400 + rng() * 3400)
        : Math.round(19800 + rng() * (operatorPickup ? 4500 : 2100));

    return {
      roundId,
      roundNumber: slot.num,
      side: slot.side,
      buyType: slot.buy,
      won,
      firstContactTimestamp,
      isPostPistol: slot.isPostPistol,
      loadoutValue,
      setupName: tpl.name,
      setupZone: tpl.zone,
      counterUtilityHint: tpl.counterHint,
      operatorPickup,
      utility,
      duels,
    };
  });

  // Display realistic BO1/BO3 map scoreline scaled to match outcome
  const baseWinner = teamWins >= oppWins ? '13' : String(7 + (teamWins % 5));
  const baseLoser = teamWins >= oppWins ? String(7 + (oppWins % 5)) : '13';

  return {
    matchId,
    seriesId: `VCT-2026-S${String(101 + Math.floor(index / 3))}`,
    event,
    date,
    map,
    team: teamProfile.name,
    opponent: opponentProfile.name,
    score: `${baseWinner}–${baseLoser}`,
    roster: roster.map((r) => ({ player: r.player, agent: r.agent, role: r.role })),
    rounds,
  };
}

const [SEN, NRG, FNC, C9] = TEAM_PROFILES;

const VCT_EVENTS = [
  'VCT Americas Kickoff 2026',
  'VCT Americas Stage 1',
  'VCT Masters Bangkok',
  'VCT Masters Toronto',
  'VCT EMEA Stage 2',
  'VCT Champions Qualifier',
  'VCT Americas Playoffs',
];

const VCT_DATES = [
  '2026-02-14',
  '2026-03-08',
  '2026-03-22',
  '2026-04-11',
  '2026-05-02',
  '2026-06-14',
  '2026-07-05',
  '2026-07-26',
];

// Generate 52 pro-style GRID matches (13 official maps x 4 teams)
export const SAMPLE_GRID_MATCHES: GridMatch[] = ALL_MAPS.flatMap((mapId, mIdx) => {
  const matchups: Array<[TeamProfile, TeamProfile]> = [
    [SEN, C9],
    [NRG, SEN],
    [FNC, C9],
    [C9, NRG],
  ];
  return matchups.map(([teamP, oppP], tIdx) => {
    const idx = mIdx * 4 + tIdx;
    const event = VCT_EVENTS[idx % VCT_EVENTS.length];
    const date = VCT_DATES[idx % VCT_DATES.length];
    return buildMatch(idx, mapId, teamP, oppP, event, date);
  });
});

export { ALL_MAPS, ACTIVE_POOL_MAPS, CLASSIC_MAPS };
export const DEFAULT_TEAMS: string[] = TEAM_PROFILES.map((t) => t.name);
