import { MapId } from '../types/grid';

export interface MapRect {
  x: number;
  y: number;
  w: number;
  h: number;
  rx?: number;
}

export interface MapCallout {
  text: string;
  x: number;
  y: number;
  kind: 'site' | 'lane' | 'spawn';
}

export type SpecialMechanicKind = 'door' | 'teleporter' | 'wall' | 'zipline' | 'drop';

export interface MapSpecial {
  x: number;
  y: number;
  r: number;
  label: string;
  kind?: SpecialMechanicKind;
}

export interface MapLink {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  label: string;
  kind: 'teleporter' | 'zipline';
}

export interface MapGeometry {
  id: MapId;
  subtitle: string;
  /** Playable floor slabs */
  floors: MapRect[];
  /** Walls, boxes, and cover pillars */
  covers: MapRect[];
  /** Site plant areas highlighted subtly */
  sites: Array<{ id: string; x: number; y: number; w: number; h: number }>;
  /** Narrow choke indicator lines */
  chokes: Array<{ x1: number; y1: number; x2: number; y2: number; label: string }>;
  /** Map callout labels */
  callouts: MapCallout[];
  /** Rotating doors, teleporters, droppable walls, death drops, ziplines */
  specials?: MapSpecial[];
  /** Directional one-way teleporters or zipline cables */
  links?: MapLink[];
}

export const MAP_GEOMETRIES: Record<MapId, MapGeometry> = {
  /* ===================== ACTIVE COMPETITIVE POOL (7) ===================== */
  Abyss: {
    id: 'Abyss',
    subtitle: '2 Sites · Outer Death Drops · A Tunnel & Mid',
    floors: [
      { x: 35, y: 7, w: 30, h: 11, rx: 1.5 }, // Def Spawn
      { x: 64, y: 12, w: 20, h: 10, rx: 1 }, // CT -> A
      { x: 16, y: 12, w: 20, h: 10, rx: 1 }, // CT -> B
      { x: 66, y: 20, w: 24, h: 24, rx: 1.5 }, // A Site
      { x: 58, y: 25, w: 10, h: 15, rx: 1 }, // A Bridge/Tunnel
      { x: 70, y: 43, w: 15, h: 25, rx: 1 }, // A Main
      { x: 62, y: 67, w: 23, h: 13, rx: 1 }, // A Lobby
      { x: 40, y: 22, w: 20, h: 14, rx: 1 }, // Mid Top / Library
      { x: 41, y: 36, w: 18, h: 26, rx: 1 }, // Mid Catwalk / Bridge
      { x: 34, y: 61, w: 28, h: 14, rx: 1 }, // Mid Bottom
      { x: 10, y: 20, w: 24, h: 24, rx: 1.5 }, // B Site
      { x: 14, y: 43, w: 14, h: 25, rx: 1 }, // B Main
      { x: 16, y: 67, w: 22, h: 13, rx: 1 }, // B Lobby
      { x: 33, y: 78, w: 34, h: 13, rx: 1.5 }, // Atk Spawn
    ],
    covers: [
      { x: 74, y: 29, w: 5, h: 5 },
      { x: 82, y: 35, w: 4, h: 4 },
      { x: 47, y: 45, w: 6, h: 4 },
      { x: 18, y: 29, w: 6, h: 5 },
      { x: 13, y: 36, w: 3, h: 4 },
      { x: 75, y: 56, w: 3, h: 3 },
      { x: 19, y: 56, w: 3, h: 3 },
    ],
    sites: [
      { id: 'A', x: 70, y: 24, w: 16, h: 16 },
      { id: 'B', x: 13, y: 24, w: 17, h: 16 },
    ],
    chokes: [
      { x1: 71, y1: 44, x2: 84, y2: 44, label: 'A Main' },
      { x1: 15, y1: 44, x2: 27, y2: 44, label: 'B Main' },
      { x1: 42, y1: 37, x2: 58, y2: 37, label: 'Mid Cat' },
    ],
    callouts: [
      { text: 'DEF SPAWN', x: 50, y: 12.5, kind: 'spawn' },
      { text: 'ATK SPAWN', x: 50, y: 85, kind: 'spawn' },
      { text: 'A', x: 83, y: 25, kind: 'site' },
      { text: 'B', x: 16, y: 25, kind: 'site' },
      { text: 'A TUNNEL', x: 63, y: 32, kind: 'lane' },
      { text: 'A MAIN', x: 77.5, y: 52, kind: 'lane' },
      { text: 'MID', x: 50, y: 53, kind: 'lane' },
      { text: 'B MAIN', x: 21, y: 52, kind: 'lane' },
      { text: 'DROP', x: 92, y: 28, kind: 'lane' },
      { text: 'DROP', x: 7, y: 28, kind: 'lane' },
    ],
    specials: [
      { x: 90.5, y: 32, r: 2.3, label: 'Outer Drop', kind: 'drop' },
      { x: 9.5, y: 32, r: 2.3, label: 'Outer Drop', kind: 'drop' },
    ],
  },

  Bind: {
    id: 'Bind',
    subtitle: '2 Sites · No Mid · One-Way Teleporters',
    floors: [
      { x: 36, y: 8, w: 28, h: 12, rx: 1.5 }, // Def Spawn
      { x: 61, y: 14, w: 14, h: 12, rx: 1 }, // Lamps/CT -> A
      { x: 25, y: 14, w: 15, h: 12, rx: 1 }, // Elbow/CT -> B
      { x: 64, y: 22, w: 25, h: 24, rx: 1.5 }, // A Site
      { x: 85, y: 36, w: 8, h: 28, rx: 1 }, // A Bath / Showers
      { x: 64, y: 45, w: 14, h: 26, rx: 1 }, // A Short
      { x: 55, y: 32, w: 10, h: 15, rx: 1 }, // U-Hall / Lamps
      { x: 58, y: 69, w: 30, h: 12, rx: 1 }, // A Lobby
      { x: 9, y: 20, w: 24, h: 24, rx: 1.5 }, // B Site
      { x: 9, y: 43, w: 11, h: 27, rx: 1 }, // B Long
      { x: 22, y: 41, w: 15, h: 22, rx: 1 }, // B Hookah / Window
      { x: 11, y: 68, w: 30, h: 12, rx: 1 }, // B Lobby / Fountain
      { x: 34, y: 76, w: 32, h: 14, rx: 1.5 }, // Atk Spawn
      { x: 39, y: 26, w: 11, h: 16, rx: 1 }, // B TP Exit room
      { x: 40, y: 55, w: 11, h: 14, rx: 1 }, // A TP Exit room
    ],
    covers: [
      { x: 72, y: 30, w: 6, h: 6 }, // A Truck
      { x: 80, y: 26, w: 4, h: 4 }, // Triple Box
      { x: 18, y: 28, w: 7, h: 6 }, // B Tube
      { x: 12, y: 36, w: 3, h: 3 },
      { x: 68, y: 55, w: 3, h: 3 },
      { x: 27, y: 50, w: 3, h: 3 },
    ],
    sites: [
      { id: 'A', x: 68, y: 26, w: 17, h: 16 },
      { id: 'B', x: 12, y: 24, w: 17, h: 16 },
    ],
    chokes: [
      { x1: 85, y1: 44, x2: 92, y2: 44, label: 'Showers' },
      { x1: 65, y1: 46, x2: 77, y2: 46, label: 'A Short' },
      { x1: 23, y1: 42, x2: 36, y2: 42, label: 'Hookah' },
      { x1: 10, y1: 44, x2: 19, y2: 44, label: 'B Long' },
    ],
    callouts: [
      { text: 'DEF SPAWN', x: 50, y: 14, kind: 'spawn' },
      { text: 'ATK SPAWN', x: 50, y: 84, kind: 'spawn' },
      { text: 'A', x: 83, y: 27, kind: 'site' },
      { text: 'B', x: 14, y: 26, kind: 'site' },
      { text: 'SHOWERS', x: 89, y: 53, kind: 'lane' },
      { text: 'A SHORT', x: 71, y: 52, kind: 'lane' },
      { text: 'LAMPS', x: 60, y: 39, kind: 'lane' },
      { text: 'NO MID', x: 50, y: 48, kind: 'lane' },
      { text: 'HOOKAH', x: 29.5, y: 56, kind: 'lane' },
      { text: 'B LONG', x: 14.5, y: 56, kind: 'lane' },
    ],
    specials: [
      { x: 77, y: 52, r: 2.3, label: 'TP A→B', kind: 'teleporter' },
      { x: 19, y: 53, r: 2.3, label: 'TP B→A', kind: 'teleporter' },
      { x: 44.5, y: 34, r: 2.0, label: 'Exit B', kind: 'teleporter' },
      { x: 45.5, y: 62, r: 2.0, label: 'Exit A', kind: 'teleporter' },
    ],
    links: [
      { x1: 75, y1: 50, x2: 46, y2: 35, label: 'TP A→B', kind: 'teleporter' },
      { x1: 21, y1: 54, x2: 44, y2: 61, label: 'TP B→A', kind: 'teleporter' },
    ],
  },

  Corrode: {
    id: 'Corrode',
    subtitle: '2 Sites · 3-Lane Salt Fortress · Mid → A Link',
    floors: [
      { x: 34, y: 7, w: 32, h: 11, rx: 1.5 }, // Def Spawn
      { x: 64, y: 12, w: 22, h: 10, rx: 1 }, // CT -> A
      { x: 14, y: 12, w: 22, h: 10, rx: 1 }, // CT -> B
      { x: 68, y: 19, w: 24, h: 25, rx: 1.5 }, // A Site
      { x: 54, y: 27, w: 15, h: 12, rx: 1 }, // Mid -> A Link
      { x: 72, y: 43, w: 16, h: 26, rx: 1 }, // A Main
      { x: 61, y: 67, w: 26, h: 14, rx: 1 }, // A Yard
      { x: 41, y: 20, w: 18, h: 48, rx: 1 }, // Central Salt Lane (Mid)
      { x: 29, y: 36, w: 13, h: 12, rx: 1 }, // Mid -> B Cut
      { x: 9, y: 19, w: 24, h: 25, rx: 1.5 }, // B Site
      { x: 11, y: 43, w: 15, h: 26, rx: 1 }, // B Main
      { x: 13, y: 67, w: 26, h: 14, rx: 1 }, // B Yard
      { x: 33, y: 77, w: 34, h: 14, rx: 1.5 }, // Atk Spawn
    ],
    covers: [
      { x: 76, y: 29, w: 6, h: 5 },
      { x: 83, y: 36, w: 4, h: 4 },
      { x: 47, y: 35, w: 6, h: 5 },
      { x: 48, y: 53, w: 4, h: 5 },
      { x: 16, y: 28, w: 6, h: 6 },
      { x: 77, y: 56, w: 3, h: 4 },
      { x: 16, y: 55, w: 3, h: 4 },
    ],
    sites: [
      { id: 'A', x: 72, y: 23, w: 16, h: 17 },
      { id: 'B', x: 12, y: 23, w: 17, h: 17 },
    ],
    chokes: [
      { x1: 73, y1: 44, x2: 87, y2: 44, label: 'A Main' },
      { x1: 42, y1: 44, x2: 58, y2: 44, label: 'Mid Trench' },
      { x1: 12, y1: 44, x2: 25, y2: 44, label: 'B Main' },
    ],
    callouts: [
      { text: 'DEF SPAWN', x: 50, y: 12.5, kind: 'spawn' },
      { text: 'ATK SPAWN', x: 50, y: 84.5, kind: 'spawn' },
      { text: 'A', x: 85, y: 25, kind: 'site' },
      { text: 'B', x: 14, y: 25, kind: 'site' },
      { text: 'A LINK', x: 61, y: 33, kind: 'lane' },
      { text: 'A MAIN', x: 80, y: 52, kind: 'lane' },
      { text: 'MID', x: 50, y: 46, kind: 'lane' },
      { text: 'B CUT', x: 35, y: 42, kind: 'lane' },
      { text: 'B MAIN', x: 18.5, y: 52, kind: 'lane' },
    ],
  },

  Haven: {
    id: 'Haven',
    subtitle: '3 Sites · Spread Rotations · C Garage',
    floors: [
      { x: 36, y: 8, w: 28, h: 12, rx: 1.5 },
      { x: 62, y: 12, w: 22, h: 10, rx: 1 },
      { x: 16, y: 12, w: 22, h: 10, rx: 1 },
      { x: 74, y: 20, w: 19, h: 26, rx: 1.5 },
      { x: 70, y: 18, w: 12, h: 8, rx: 1 },
      { x: 80, y: 45, w: 12, h: 31, rx: 1 },
      { x: 62, y: 44, w: 13, h: 27, rx: 1 },
      { x: 58, y: 26, w: 16, h: 10, rx: 1 },
      { x: 40, y: 30, w: 20, h: 22, rx: 1.5 },
      { x: 42, y: 51, w: 16, h: 22, rx: 1 },
      { x: 24, y: 26, w: 17, h: 10, rx: 1 },
      { x: 24, y: 36, w: 14, h: 22, rx: 1 },
      { x: 36, y: 46, w: 7, h: 10, rx: 1 },
      { x: 7, y: 19, w: 19, h: 27, rx: 1.5 },
      { x: 8, y: 45, w: 12, h: 32, rx: 1 },
      { x: 12, y: 70, w: 26, h: 12, rx: 1 },
      { x: 62, y: 70, w: 26, h: 12, rx: 1 },
      { x: 34, y: 76, w: 32, h: 14, rx: 1.5 },
    ],
    covers: [
      { x: 81, y: 31, w: 5, h: 5 },
      { x: 75, y: 36, w: 4, h: 4 },
      { x: 47, y: 39, w: 6, h: 5 },
      { x: 45, y: 59, w: 4, h: 3 },
      { x: 29, y: 44, w: 4, h: 4 },
      { x: 14, y: 30, w: 5, h: 6 },
      { x: 10, y: 39, w: 4, h: 3 },
      { x: 85, y: 60, w: 3, h: 3 },
      { x: 14, y: 61, w: 3, h: 3 },
    ],
    sites: [
      { id: 'A', x: 77, y: 24, w: 13, h: 18 },
      { id: 'B', x: 43, y: 34, w: 14, h: 14 },
      { id: 'C', x: 10, y: 23, w: 13, h: 19 },
    ],
    chokes: [
      { x1: 81, y1: 46, x2: 91, y2: 46, label: 'A Long Entry' },
      { x1: 63, y1: 45, x2: 74, y2: 45, label: 'A Short Entry' },
      { x1: 44, y1: 52, x2: 56, y2: 52, label: 'Mid Window' },
      { x1: 26, y1: 57, x2: 36, y2: 57, label: 'Garage Door' },
      { x1: 9, y1: 46, x2: 19, y2: 46, label: 'C Long Entry' },
    ],
    callouts: [
      { text: 'DEF SPAWN', x: 50, y: 14, kind: 'spawn' },
      { text: 'ATK SPAWN', x: 50, y: 84, kind: 'spawn' },
      { text: 'A', x: 87, y: 25, kind: 'site' },
      { text: 'B', x: 50, y: 33, kind: 'site' },
      { text: 'C', x: 12, y: 25, kind: 'site' },
      { text: 'A LONG', x: 86, y: 54, kind: 'lane' },
      { text: 'A SHORT', x: 68.5, y: 56, kind: 'lane' },
      { text: 'A LINK', x: 66, y: 31, kind: 'lane' },
      { text: 'MID', x: 50, y: 65, kind: 'lane' },
      { text: 'GARAGE', x: 31, y: 40, kind: 'lane' },
      { text: 'C LINK', x: 32, y: 31, kind: 'lane' },
      { text: 'C LONG', x: 14, y: 54, kind: 'lane' },
      { text: 'C LOBBY', x: 25, y: 76, kind: 'lane' },
      { text: 'A LOBBY', x: 75, y: 76, kind: 'lane' },
    ],
  },

  Lotus: {
    id: 'Lotus',
    subtitle: '3 Sites · Rotating Stone Doors · Flood Timings',
    floors: [
      { x: 36, y: 7, w: 28, h: 12, rx: 1.5 },
      { x: 62, y: 11, w: 22, h: 10, rx: 1 },
      { x: 16, y: 11, w: 22, h: 10, rx: 1 },
      { x: 72, y: 18, w: 21, h: 25, rx: 1.5 },
      { x: 62, y: 19, w: 12, h: 10, rx: 1 },
      { x: 58, y: 30, w: 15, h: 14, rx: 1 },
      { x: 72, y: 42, w: 17, h: 27, rx: 1 },
      { x: 60, y: 52, w: 13, h: 14, rx: 1 },
      { x: 40, y: 32, w: 20, h: 22, rx: 1.5 },
      { x: 41, y: 53, w: 18, h: 20, rx: 1 },
      { x: 42, y: 21, w: 16, h: 12, rx: 1 },
      { x: 25, y: 20, w: 17, h: 14, rx: 1 },
      { x: 26, y: 34, w: 15, h: 18, rx: 1 },
      { x: 7, y: 20, w: 20, h: 26, rx: 1.5 },
      { x: 10, y: 45, w: 18, h: 25, rx: 1 },
      { x: 14, y: 69, w: 26, h: 12, rx: 1 },
      { x: 60, y: 68, w: 26, h: 13, rx: 1 },
      { x: 34, y: 76, w: 32, h: 15, rx: 1.5 },
    ],
    covers: [
      { x: 79, y: 27, w: 6, h: 5 },
      { x: 75, y: 35, w: 4, h: 3 },
      { x: 78, y: 55, w: 4, h: 4 },
      { x: 47, y: 40, w: 6, h: 6 },
      { x: 31, y: 41, w: 4, h: 4 },
      { x: 14, y: 31, w: 5, h: 5 },
      { x: 10, y: 38, w: 3, h: 4 },
      { x: 16, y: 58, w: 4, h: 4 },
    ],
    sites: [
      { id: 'A', x: 75, y: 22, w: 15, h: 17 },
      { id: 'B', x: 43, y: 35, w: 14, h: 15 },
      { id: 'C', x: 10, y: 24, w: 14, h: 18 },
    ],
    chokes: [
      { x1: 73, y1: 43, x2: 88, y2: 43, label: 'A Rubble' },
      { x1: 42, y1: 54, x2: 58, y2: 54, label: 'B Main' },
      { x1: 11, y1: 46, x2: 26, y2: 46, label: 'C Mound' },
    ],
    callouts: [
      { text: 'DEF SPAWN', x: 50, y: 13, kind: 'spawn' },
      { text: 'ATK SPAWN', x: 50, y: 84, kind: 'spawn' },
      { text: 'A', x: 87, y: 23, kind: 'site' },
      { text: 'B', x: 50, y: 34, kind: 'site' },
      { text: 'C', x: 12, y: 25, kind: 'site' },
      { text: 'A RUBBLE', x: 80.5, y: 51, kind: 'lane' },
      { text: 'A TREE', x: 65, y: 36, kind: 'lane' },
      { text: 'B MAIN', x: 50, y: 63, kind: 'lane' },
      { text: 'WATERFALL', x: 33.5, y: 27, kind: 'lane' },
      { text: 'C BEND', x: 33, y: 48, kind: 'lane' },
      { text: 'C MOUND', x: 19, y: 52, kind: 'lane' },
      { text: 'A LOBBY', x: 73, y: 74, kind: 'lane' },
      { text: 'C LOBBY', x: 26, y: 75, kind: 'lane' },
    ],
    specials: [
      { x: 60, y: 39, r: 2.5, label: 'Spin Door A', kind: 'door' },
      { x: 40, y: 44, r: 2.5, label: 'Spin Door C', kind: 'door' },
    ],
  },

  Summit: {
    id: 'Summit',
    subtitle: '2 Sites · 3 Droppable Walls · Vertical Ridge',
    floors: [
      { x: 35, y: 7, w: 30, h: 11, rx: 1.5 }, // Def Spawn
      { x: 62, y: 13, w: 24, h: 10, rx: 1 },
      { x: 14, y: 13, w: 24, h: 10, rx: 1 },
      { x: 67, y: 20, w: 24, h: 24, rx: 1.5 }, // A Site
      { x: 69, y: 43, w: 18, h: 24, rx: 1 }, // A Ridge
      { x: 58, y: 65, w: 28, h: 14, rx: 1 }, // A Base
      { x: 40, y: 20, w: 20, h: 48, rx: 1 }, // Mid Spine
      { x: 56, y: 34, w: 12, h: 12, rx: 1 }, // Mid->A Cross
      { x: 32, y: 34, w: 12, h: 12, rx: 1 }, // Mid->B Cross
      { x: 9, y: 20, w: 24, h: 24, rx: 1.5 }, // B Site
      { x: 12, y: 43, w: 18, h: 24, rx: 1 }, // B Ramp
      { x: 14, y: 65, w: 28, h: 14, rx: 1 }, // B Base
      { x: 34, y: 76, w: 32, h: 15, rx: 1.5 }, // Atk Spawn
    ],
    covers: [
      { x: 75, y: 28, w: 6, h: 5 },
      { x: 47, y: 31, w: 6, h: 4 },
      { x: 46, y: 52, w: 8, h: 4 },
      { x: 17, y: 29, w: 6, h: 5 },
    ],
    sites: [
      { id: 'A', x: 71, y: 24, w: 16, h: 16 },
      { id: 'B', x: 13, y: 24, w: 16, h: 16 },
    ],
    chokes: [
      { x1: 71, y1: 44, x2: 85, y2: 44, label: 'A Wall' },
      { x1: 42, y1: 42, x2: 58, y2: 42, label: 'Mid Wall' },
      { x1: 14, y1: 44, x2: 28, y2: 44, label: 'B Wall' },
    ],
    callouts: [
      { text: 'DEF SPAWN', x: 50, y: 12.5, kind: 'spawn' },
      { text: 'ATK SPAWN', x: 50, y: 83.5, kind: 'spawn' },
      { text: 'A', x: 84, y: 26, kind: 'site' },
      { text: 'B', x: 16, y: 26, kind: 'site' },
      { text: 'A RIDGE', x: 78, y: 54, kind: 'lane' },
      { text: 'MID', x: 50, y: 48, kind: 'lane' },
      { text: 'B RAMP', x: 21, y: 54, kind: 'lane' },
    ],
    specials: [
      { x: 78, y: 43, r: 2.2, label: 'Drop Wall A', kind: 'wall' },
      { x: 50, y: 41, r: 2.2, label: 'Drop Wall Mid', kind: 'wall' },
      { x: 21, y: 43, r: 2.2, label: 'Drop Wall B', kind: 'wall' },
    ],
  },

  Sunset: {
    id: 'Sunset',
    subtitle: '2 Sites · Mid Courtyard · Market Door to B',
    floors: [
      { x: 35, y: 7, w: 30, h: 12, rx: 1.5 }, // Def Spawn
      { x: 64, y: 13, w: 18, h: 11, rx: 1 }, // A Alley
      { x: 18, y: 13, w: 18, h: 11, rx: 1 }, // B Bobba
      { x: 66, y: 22, w: 25, h: 24, rx: 1.5 }, // A Site
      { x: 55, y: 26, w: 12, h: 14, rx: 1 }, // A Elbow
      { x: 71, y: 45, w: 15, h: 25, rx: 1 }, // A Main
      { x: 61, y: 68, w: 26, h: 12, rx: 1 }, // A Lobby
      { x: 39, y: 24, w: 21, h: 18, rx: 1 }, // Mid Top
      { x: 41, y: 41, w: 17, h: 25, rx: 1 }, // Mid Courtyard
      { x: 29, y: 29, w: 12, h: 16, rx: 1 }, // Market
      { x: 9, y: 22, w: 22, h: 24, rx: 1.5 }, // B Site
      { x: 12, y: 45, w: 16, h: 25, rx: 1 }, // B Main
      { x: 14, y: 68, w: 26, h: 12, rx: 1 }, // B Lobby
      { x: 34, y: 76, w: 32, h: 14, rx: 1.5 }, // Atk Spawn
    ],
    covers: [
      { x: 75, y: 31, w: 6, h: 5 },
      { x: 83, y: 37, w: 4, h: 3 },
      { x: 46, y: 50, w: 6, h: 4 },
      { x: 17, y: 30, w: 5, h: 6 },
      { x: 12, y: 38, w: 4, h: 4 },
      { x: 33, y: 35, w: 3, h: 3 },
    ],
    sites: [
      { id: 'A', x: 70, y: 26, w: 16, h: 16 },
      { id: 'B', x: 12, y: 26, w: 16, h: 16 },
    ],
    chokes: [
      { x1: 72, y1: 46, x2: 85, y2: 46, label: 'A Main' },
      { x1: 42, y1: 42, x2: 57, y2: 42, label: 'Mid Arch' },
      { x1: 13, y1: 46, x2: 27, y2: 46, label: 'B Main' },
    ],
    callouts: [
      { text: 'DEF SPAWN', x: 50, y: 13, kind: 'spawn' },
      { text: 'ATK SPAWN', x: 50, y: 83, kind: 'spawn' },
      { text: 'A', x: 84, y: 27, kind: 'site' },
      { text: 'B', x: 14, y: 27, kind: 'site' },
      { text: 'A ELBOW', x: 60.5, y: 33, kind: 'lane' },
      { text: 'A MAIN', x: 78.5, y: 55, kind: 'lane' },
      { text: 'MID', x: 49.5, y: 58, kind: 'lane' },
      { text: 'MARKET', x: 35, y: 32, kind: 'lane' },
      { text: 'B MAIN', x: 20, y: 55, kind: 'lane' },
    ],
    specials: [
      { x: 31, y: 38, r: 2.2, label: 'Market Door', kind: 'door' },
    ],
  },

  /* ===================== OUT OF ROTATION / CLASSIC MAPS (6) ===================== */
  Ascent: {
    id: 'Ascent',
    subtitle: '2 Sites · Open Mid Courtyard · Sealable Doors',
    floors: [
      { x: 36, y: 7, w: 28, h: 12, rx: 1.5 },
      { x: 60, y: 12, w: 14, h: 10, rx: 1 },
      { x: 24, y: 12, w: 16, h: 10, rx: 1 },
      { x: 65, y: 18, w: 24, h: 24, rx: 1.5 },
      { x: 62, y: 14, w: 18, h: 6, rx: 1 },
      { x: 88, y: 31, w: 7, h: 15, rx: 1 },
      { x: 52, y: 24, w: 14, h: 16, rx: 1 },
      { x: 71, y: 41, w: 14, h: 27, rx: 1 },
      { x: 62, y: 66, w: 22, h: 15, rx: 1.5 },
      { x: 29, y: 28, w: 14, h: 16, rx: 1 },
      { x: 38, y: 18, w: 16, h: 14, rx: 1 },
      { x: 40, y: 39, w: 16, h: 25, rx: 1 },
      { x: 53, y: 39, w: 9, h: 21, rx: 1 },
      { x: 29, y: 62, w: 27, h: 16, rx: 1 },
      { x: 10, y: 18, w: 22, h: 26, rx: 1.5 },
      { x: 12, y: 43, w: 15, h: 25, rx: 1 },
      { x: 6, y: 24, w: 6, h: 12, rx: 1 },
      { x: 14, y: 66, w: 22, h: 15, rx: 1.5 },
      { x: 55, y: 72, w: 10, h: 9, rx: 1 },
      { x: 35, y: 78, w: 30, h: 14, rx: 1.5 },
    ],
    covers: [
      { x: 71, y: 26, w: 5, h: 5 },
      { x: 79, y: 32, w: 4, h: 6 },
      { x: 65, y: 32, w: 2, h: 4 },
      { x: 18, y: 28, w: 6, h: 5 },
      { x: 13, y: 35, w: 4, h: 4 },
      { x: 46, y: 48, w: 4, h: 5 },
      { x: 41, y: 57, w: 3, h: 3 },
      { x: 34, y: 34, w: 3, h: 3 },
      { x: 74, y: 56, w: 3, h: 3 },
      { x: 16, y: 54, w: 3, h: 4 },
    ],
    sites: [
      { id: 'A', x: 69, y: 23, w: 16, h: 15 },
      { id: 'B', x: 13, y: 23, w: 15, h: 16 },
    ],
    chokes: [
      { x1: 72, y1: 42, x2: 83, y2: 42, label: 'A Main Choke' },
      { x1: 13, y1: 44, x2: 26, y2: 44, label: 'B Main Choke' },
      { x1: 42, y1: 40, x2: 53, y2: 40, label: 'Mid Arch' },
    ],
    callouts: [
      { text: 'DEF SPAWN', x: 50, y: 13, kind: 'spawn' },
      { text: 'ATK SPAWN', x: 50, y: 86, kind: 'spawn' },
      { text: 'A', x: 83, y: 24, kind: 'site' },
      { text: 'B', x: 15, y: 24, kind: 'site' },
      { text: 'A MAIN', x: 78, y: 51, kind: 'lane' },
      { text: 'A TREE', x: 59, y: 31, kind: 'lane' },
      { text: 'WINE', x: 91.5, y: 39, kind: 'lane' },
      { text: 'HEAVEN', x: 71, y: 17, kind: 'lane' },
      { text: 'MID', x: 48, y: 44, kind: 'lane' },
      { text: 'CAT', x: 57.5, y: 51, kind: 'lane' },
      { text: 'MARKET', x: 35.5, y: 31, kind: 'lane' },
      { text: 'TILES', x: 38, y: 69, kind: 'lane' },
      { text: 'B MAIN', x: 19.5, y: 50, kind: 'lane' },
      { text: 'A LOBBY', x: 73, y: 74, kind: 'lane' },
      { text: 'B LOBBY', x: 25, y: 74, kind: 'lane' },
    ],
    specials: [
      { x: 64.5, y: 34, r: 2.2, label: 'Bomb Door A', kind: 'door' },
      { x: 31, y: 37, r: 2.2, label: 'Bomb Door B', kind: 'door' },
    ],
  },

  Breeze: {
    id: 'Breeze',
    subtitle: '2 Sites · Wide Long-Range Lanes · Op Haven',
    floors: [
      { x: 33, y: 7, w: 34, h: 11, rx: 1.5 }, // Def Spawn
      { x: 64, y: 13, w: 24, h: 11, rx: 1 }, // Hall/Bridge
      { x: 12, y: 13, w: 24, h: 11, rx: 1 }, // B Tunnel
      { x: 65, y: 20, w: 28, h: 27, rx: 1.5 }, // A Site (wide!)
      { x: 71, y: 46, w: 19, h: 26, rx: 1 }, // A Shop / Main
      { x: 56, y: 68, w: 30, h: 13, rx: 1 }, // A Cave
      { x: 36, y: 24, w: 28, h: 42, rx: 1.5 }, // Huge Open Mid
      { x: 61, y: 33, w: 8, h: 11, rx: 1 }, // Mid Wood Doors
      { x: 8, y: 20, w: 26, h: 26, rx: 1.5 }, // B Site
      { x: 11, y: 45, w: 15, h: 27, rx: 1 }, // B Main / Elbow
      { x: 15, y: 69, w: 25, h: 12, rx: 1 }, // B Lobby
      { x: 32, y: 77, w: 36, h: 14, rx: 1.5 }, // Atk Spawn
    ],
    covers: [
      { x: 74, y: 28, w: 6, h: 6 }, // Pyramid 1
      { x: 83, y: 36, w: 5, h: 5 }, // Pyramid 2
      { x: 46, y: 39, w: 8, h: 6 }, // Mid Pillar
      { x: 17, y: 29, w: 7, h: 7 }, // B Pillar
    ],
    sites: [
      { id: 'A', x: 69, y: 24, w: 20, h: 19 },
      { id: 'B', x: 11, y: 24, w: 19, h: 18 },
    ],
    chokes: [
      { x1: 72, y1: 47, x2: 88, y2: 47, label: 'A Shop' },
      { x1: 38, y1: 45, x2: 62, y2: 45, label: 'Mid Wide' },
      { x1: 12, y1: 46, x2: 25, y2: 46, label: 'B Main' },
    ],
    callouts: [
      { text: 'DEF SPAWN', x: 50, y: 12.5, kind: 'spawn' },
      { text: 'ATK SPAWN', x: 50, y: 84, kind: 'spawn' },
      { text: 'A', x: 86, y: 26, kind: 'site' },
      { text: 'B', x: 14, y: 26, kind: 'site' },
      { text: 'A MAIN', x: 80, y: 56, kind: 'lane' },
      { text: 'MID', x: 50, y: 52, kind: 'lane' },
      { text: 'WOOD DOORS', x: 63, y: 38, kind: 'lane' },
      { text: 'B MAIN', x: 18.5, y: 56, kind: 'lane' },
    ],
    specials: [
      { x: 63, y: 38, r: 2.1, label: 'Metal Door', kind: 'door' },
    ],
  },

  Fracture: {
    id: 'Fracture',
    subtitle: '2 Sites · H-Shape Dual Spawns · Cross Ziplines',
    floors: [
      { x: 6, y: 34, w: 12, h: 32, rx: 1.5 }, // Atk Spawn West
      { x: 82, y: 34, w: 12, h: 32, rx: 1.5 }, // Atk Spawn East
      { x: 40, y: 37, w: 20, h: 26, rx: 1.5 }, // Center Def Spawn
      { x: 64, y: 12, w: 24, h: 24, rx: 1.5 }, // A Site
      { x: 65, y: 35, w: 14, h: 28, rx: 1 }, // A Main / Hall
      { x: 64, y: 63, w: 24, h: 23, rx: 1 }, // A Drop / Dish
      { x: 12, y: 12, w: 24, h: 24, rx: 1.5 }, // B Site
      { x: 21, y: 35, w: 14, h: 28, rx: 1 }, // B Main / Tunnel
      { x: 12, y: 63, w: 24, h: 23, rx: 1 }, // B Arcade
      { x: 34, y: 15, w: 32, h: 9, rx: 1 }, // North Zipline connector
      { x: 34, y: 74, w: 32, h: 9, rx: 1 }, // South Zipline connector
    ],
    covers: [
      { x: 72, y: 21, w: 6, h: 5 },
      { x: 21, y: 21, w: 6, h: 5 },
      { x: 47, y: 47, w: 6, h: 6 },
      { x: 72, y: 71, w: 5, h: 5 },
      { x: 21, y: 71, w: 5, h: 5 },
    ],
    sites: [
      { id: 'A', x: 68, y: 16, w: 16, h: 16 },
      { id: 'B', x: 16, y: 16, w: 16, h: 16 },
    ],
    chokes: [
      { x1: 66, y1: 35, x2: 78, y2: 35, label: 'A Main' },
      { x1: 22, y1: 35, x2: 34, y2: 35, label: 'B Main' },
    ],
    callouts: [
      { text: 'DEF', x: 50, y: 42, kind: 'spawn' },
      { text: 'ATK W', x: 12, y: 50, kind: 'spawn' },
      { text: 'ATK E', x: 88, y: 50, kind: 'spawn' },
      { text: 'A', x: 81, y: 19, kind: 'site' },
      { text: 'B', x: 19, y: 19, kind: 'site' },
      { text: 'A DISH', x: 76, y: 76, kind: 'lane' },
      { text: 'B ARCADE', x: 24, y: 76, kind: 'lane' },
      { text: 'NORTH ZIP', x: 50, y: 19, kind: 'lane' },
      { text: 'SOUTH ZIP', x: 50, y: 78, kind: 'lane' },
    ],
    specials: [
      { x: 50, y: 19, r: 2.0, label: 'North Zipline', kind: 'zipline' },
      { x: 50, y: 78, r: 2.0, label: 'South Zipline', kind: 'zipline' },
    ],
    links: [
      { x1: 36, y1: 19, x2: 64, y2: 19, label: 'Zipline', kind: 'zipline' },
      { x1: 36, y1: 78, x2: 64, y2: 78, label: 'Zipline', kind: 'zipline' },
    ],
  },

  Icebox: {
    id: 'Icebox',
    subtitle: '2 Sites · Vertical Containers · A Zipline',
    floors: [
      { x: 35, y: 7, w: 30, h: 11, rx: 1.5 }, // Def Spawn
      { x: 64, y: 13, w: 22, h: 10, rx: 1 },
      { x: 14, y: 13, w: 22, h: 10, rx: 1 },
      { x: 66, y: 19, w: 25, h: 27, rx: 1.5 }, // A Site (vertical rafters)
      { x: 72, y: 45, w: 15, h: 25, rx: 1 }, // A Belt / Pipes
      { x: 60, y: 67, w: 27, h: 13, rx: 1 },
      { x: 40, y: 20, w: 19, h: 49, rx: 1 }, // Mid Tube / Boiler
      { x: 29, y: 31, w: 13, h: 14, rx: 1 }, // Kitchen
      { x: 9, y: 19, w: 22, h: 26, rx: 1.5 }, // B Site
      { x: 12, y: 44, w: 16, h: 25, rx: 1 }, // B Yellow / Garage
      { x: 13, y: 67, w: 27, h: 13, rx: 1 },
      { x: 34, y: 77, w: 32, h: 14, rx: 1.5 }, // Atk Spawn
    ],
    covers: [
      { x: 75, y: 27, w: 7, h: 5 }, // A Generator
      { x: 82, y: 35, w: 4, h: 6 },
      { x: 46, y: 36, w: 7, h: 5 }, // Mid Boiler
      { x: 14, y: 29, w: 6, h: 6 }, // B Yellow
      { x: 22, y: 34, w: 4, h: 4 },
    ],
    sites: [
      { id: 'A', x: 70, y: 23, w: 17, h: 19 },
      { id: 'B', x: 12, y: 23, w: 16, h: 18 },
    ],
    chokes: [
      { x1: 73, y1: 46, x2: 86, y2: 46, label: 'A Belt' },
      { x1: 42, y1: 44, x2: 57, y2: 44, label: 'Mid Tube' },
      { x1: 13, y1: 45, x2: 27, y2: 45, label: 'B Main' },
    ],
    callouts: [
      { text: 'DEF SPAWN', x: 50, y: 12.5, kind: 'spawn' },
      { text: 'ATK SPAWN', x: 50, y: 84, kind: 'spawn' },
      { text: 'A', x: 84, y: 25, kind: 'site' },
      { text: 'B', x: 14, y: 25, kind: 'site' },
      { text: 'A BELT', x: 79.5, y: 55, kind: 'lane' },
      { text: 'TUBE', x: 49.5, y: 52, kind: 'lane' },
      { text: 'KITCHEN', x: 35.5, y: 37, kind: 'lane' },
      { text: 'YELLOW', x: 19, y: 54, kind: 'lane' },
    ],
    specials: [
      { x: 79, y: 31, r: 2.0, label: 'A Zipline', kind: 'zipline' },
    ],
    links: [
      { x1: 68, y1: 23, x2: 89, y2: 39, label: 'A Zipline', kind: 'zipline' },
    ],
  },

  Pearl: {
    id: 'Pearl',
    subtitle: '2 Sites · Compact Mid · Long B Ramp',
    floors: [
      { x: 35, y: 7, w: 30, h: 11, rx: 1.5 }, // Def Spawn
      { x: 64, y: 13, w: 22, h: 10, rx: 1 },
      { x: 14, y: 13, w: 22, h: 10, rx: 1 },
      { x: 66, y: 20, w: 24, h: 24, rx: 1.5 }, // A Site
      { x: 56, y: 25, w: 12, h: 14, rx: 1 }, // A Art
      { x: 71, y: 43, w: 15, h: 26, rx: 1 }, // A Main
      { x: 60, y: 67, w: 26, h: 13, rx: 1 }, // A Lobby
      { x: 40, y: 24, w: 20, h: 38, rx: 1 }, // Compact Mid Plaza
      { x: 27, y: 29, w: 14, h: 14, rx: 1 }, // Mid -> B Link
      { x: 9, y: 20, w: 20, h: 24, rx: 1.5 }, // B Site
      { x: 10, y: 43, w: 13, h: 32, rx: 1 }, // B Long Ramp
      { x: 16, y: 68, w: 24, h: 12, rx: 1 }, // B Club
      { x: 34, y: 76, w: 32, h: 14, rx: 1.5 }, // Atk Spawn
    ],
    covers: [
      { x: 74, y: 29, w: 5, h: 5 },
      { x: 82, y: 34, w: 4, h: 4 },
      { x: 47, y: 39, w: 6, h: 5 },
      { x: 15, y: 28, w: 6, h: 5 },
      { x: 15, y: 56, w: 3, h: 5 },
    ],
    sites: [
      { id: 'A', x: 70, y: 24, w: 16, h: 16 },
      { id: 'B', x: 12, y: 24, w: 14, h: 16 },
    ],
    chokes: [
      { x1: 72, y1: 44, x2: 85, y2: 44, label: 'A Main' },
      { x1: 42, y1: 43, x2: 58, y2: 43, label: 'Mid Plaza' },
      { x1: 11, y1: 44, x2: 22, y2: 44, label: 'B Long' },
    ],
    callouts: [
      { text: 'DEF SPAWN', x: 50, y: 12.5, kind: 'spawn' },
      { text: 'ATK SPAWN', x: 50, y: 83, kind: 'spawn' },
      { text: 'A', x: 84, y: 26, kind: 'site' },
      { text: 'B', x: 14, y: 26, kind: 'site' },
      { text: 'ART', x: 61, y: 32, kind: 'lane' },
      { text: 'A MAIN', x: 78.5, y: 54, kind: 'lane' },
      { text: 'MID', x: 50, y: 50, kind: 'lane' },
      { text: 'B LONG', x: 16.5, y: 55, kind: 'lane' },
    ],
  },

  Split: {
    id: 'Split',
    subtitle: '2 Sites · Mid Vent & Ropes · Choke Heavy',
    floors: [
      { x: 35, y: 7, w: 30, h: 11, rx: 1.5 }, // Def Spawn
      { x: 63, y: 13, w: 22, h: 11, rx: 1 }, // A Rafters
      { x: 15, y: 13, w: 22, h: 11, rx: 1 }, // B Rafters
      { x: 66, y: 21, w: 24, h: 24, rx: 1.5 }, // A Site
      { x: 55, y: 26, w: 12, h: 16, rx: 1 }, // A Heaven / Vent
      { x: 72, y: 44, w: 14, h: 25, rx: 1 }, // A Main
      { x: 62, y: 67, w: 24, h: 13, rx: 1 }, // A Lobby
      { x: 40, y: 24, w: 19, h: 16, rx: 1 }, // Mid Mail / Vent
      { x: 41, y: 39, w: 17, h: 26, rx: 1 }, // Mid Market / Sewer
      { x: 28, y: 29, w: 13, h: 14, rx: 1 }, // Mail -> B Heaven
      { x: 9, y: 21, w: 22, h: 24, rx: 1.5 }, // B Site
      { x: 12, y: 44, w: 15, h: 25, rx: 1 }, // B Garage
      { x: 14, y: 67, w: 25, h: 13, rx: 1 }, // B Lobby
      { x: 34, y: 76, w: 32, h: 14, rx: 1.5 }, // Atk Spawn
    ],
    covers: [
      { x: 75, y: 30, w: 5, h: 5 },
      { x: 82, y: 35, w: 4, h: 4 },
      { x: 47, y: 48, w: 5, h: 5 },
      { x: 16, y: 29, w: 6, h: 6 },
      { x: 16, y: 55, w: 3, h: 4 },
    ],
    sites: [
      { id: 'A', x: 70, y: 25, w: 16, h: 16 },
      { id: 'B', x: 12, y: 25, w: 16, h: 16 },
    ],
    chokes: [
      { x1: 73, y1: 45, x2: 85, y2: 45, label: 'A Main' },
      { x1: 42, y1: 40, x2: 57, y2: 40, label: 'Mid Vent' },
      { x1: 13, y1: 45, x2: 26, y2: 45, label: 'B Garage' },
    ],
    callouts: [
      { text: 'DEF SPAWN', x: 50, y: 12.5, kind: 'spawn' },
      { text: 'ATK SPAWN', x: 50, y: 83, kind: 'spawn' },
      { text: 'A', x: 84, y: 27, kind: 'site' },
      { text: 'B', x: 14, y: 27, kind: 'site' },
      { text: 'VENT', x: 55, y: 33, kind: 'lane' },
      { text: 'A MAIN', x: 79, y: 55, kind: 'lane' },
      { text: 'MID', x: 49.5, y: 56, kind: 'lane' },
      { text: 'MAIL', x: 35, y: 33, kind: 'lane' },
      { text: 'GARAGE', x: 19.5, y: 55, kind: 'lane' },
    ],
    specials: [
      { x: 56, y: 48, r: 2.1, label: 'Vent Rope', kind: 'zipline' },
      { x: 35, y: 39, r: 2.1, label: 'B Rope', kind: 'zipline' },
    ],
    links: [
      { x1: 56, y1: 55, x2: 56, y2: 33, label: 'Rope', kind: 'zipline' },
      { x1: 35, y1: 43, x2: 35, y2: 26, label: 'Rope', kind: 'zipline' },
    ],
  },
};
