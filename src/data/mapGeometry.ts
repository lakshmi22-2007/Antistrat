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
  /** Optional rotating door / special mechanic markers */
  specials?: Array<{ x: number; y: number; r: number; label: string }>;
}

export const MAP_GEOMETRIES: Record<MapId, MapGeometry> = {
  Ascent: {
    id: 'Ascent',
    subtitle: '2 Sites · Heavy Mid Control · Operator Favored',
    floors: [
      // Defender Spawn
      { x: 36, y: 7, w: 28, h: 12, rx: 1.5 },
      // Connector CT -> A
      { x: 60, y: 12, w: 14, h: 10, rx: 1 },
      // Connector CT -> B
      { x: 24, y: 12, w: 16, h: 10, rx: 1 },
      // A Site
      { x: 65, y: 18, w: 24, h: 24, rx: 1.5 },
      // A Rafters / Heaven top corridor
      { x: 62, y: 14, w: 18, h: 6, rx: 1 },
      // A Wine
      { x: 88, y: 31, w: 7, h: 15, rx: 1 },
      // A Tree / Garden
      { x: 52, y: 24, w: 14, h: 16, rx: 1 },
      // A Main lane
      { x: 71, y: 41, w: 14, h: 27, rx: 1 },
      // A Lobby
      { x: 62, y: 66, w: 22, h: 15, rx: 1.5 },
      // Mid Market & Arch
      { x: 29, y: 28, w: 14, h: 16, rx: 1 },
      // Mid Pizza / Bottom Link
      { x: 38, y: 18, w: 16, h: 14, rx: 1 },
      // Mid Courtyard
      { x: 40, y: 39, w: 16, h: 25, rx: 1 },
      // Mid Catwalk
      { x: 53, y: 39, w: 9, h: 21, rx: 1 },
      // Mid Bottom / Tiles
      { x: 29, y: 62, w: 27, h: 16, rx: 1 },
      // B Site
      { x: 10, y: 18, w: 22, h: 26, rx: 1.5 },
      // B Main lane
      { x: 12, y: 43, w: 15, h: 25, rx: 1 },
      // B Boat House
      { x: 6, y: 24, w: 6, h: 12, rx: 1 },
      // B Lobby
      { x: 14, y: 66, w: 22, h: 15, rx: 1.5 },
      // Attacker Spawn
      { x: 35, y: 78, w: 30, h: 14, rx: 1.5 },
      // Lower links
      { x: 55, y: 72, w: 10, h: 9, rx: 1 },
    ],
    covers: [
      // A Generator & Dice
      { x: 71, y: 26, w: 5, h: 5 },
      { x: 79, y: 32, w: 4, h: 6 },
      // A Door box
      { x: 65, y: 32, w: 2, h: 4 },
      // B Shed & Lane crates
      { x: 18, y: 28, w: 6, h: 5 },
      { x: 13, y: 35, w: 4, h: 4 },
      // Mid Courtyard pillar & wall
      { x: 46, y: 48, w: 4, h: 5 },
      { x: 41, y: 57, w: 3, h: 3 },
      // Market pillar
      { x: 34, y: 34, w: 3, h: 3 },
      // A Main orb crate
      { x: 74, y: 56, w: 3, h: 3 },
      // B Main pillar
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
      { x: 64.5, y: 34, r: 2.2, label: 'Switch' },
      { x: 31, y: 37, r: 2.2, label: 'Door' },
    ],
  },
  Haven: {
    id: 'Haven',
    subtitle: '3 Sites · Spread Rotations · Long Sightlines',
    floors: [
      // Defender Spawn
      { x: 36, y: 8, w: 28, h: 12, rx: 1.5 },
      // CT to A
      { x: 62, y: 12, w: 22, h: 10, rx: 1 },
      // CT to C
      { x: 16, y: 12, w: 22, h: 10, rx: 1 },
      // A Site
      { x: 74, y: 20, w: 19, h: 26, rx: 1.5 },
      // A Heaven
      { x: 70, y: 18, w: 12, h: 8, rx: 1 },
      // A Long
      { x: 80, y: 45, w: 12, h: 31, rx: 1 },
      // A Short / Sewers
      { x: 62, y: 44, w: 13, h: 27, rx: 1 },
      // A Link
      { x: 58, y: 26, w: 16, h: 10, rx: 1 },
      // B Site
      { x: 40, y: 30, w: 20, h: 22, rx: 1.5 },
      // Mid Courtyard & Window
      { x: 42, y: 51, w: 16, h: 22, rx: 1 },
      // C Link
      { x: 24, y: 26, w: 17, h: 10, rx: 1 },
      // Garage
      { x: 24, y: 36, w: 14, h: 22, rx: 1 },
      // Garage Connector
      { x: 36, y: 46, w: 7, h: 10, rx: 1 },
      // C Site
      { x: 7, y: 19, w: 19, h: 27, rx: 1.5 },
      // C Long
      { x: 8, y: 45, w: 12, h: 32, rx: 1 },
      // C Lobby
      { x: 12, y: 70, w: 26, h: 12, rx: 1 },
      // Attacker Spawn
      { x: 34, y: 76, w: 32, h: 14, rx: 1.5 },
      // A Lobby
      { x: 62, y: 70, w: 26, h: 12, rx: 1 },
    ],
    covers: [
      // A Site boxes
      { x: 81, y: 31, w: 5, h: 5 },
      { x: 75, y: 36, w: 4, h: 4 },
      // B Center pillar / box
      { x: 47, y: 39, w: 6, h: 5 },
      // Mid doors wall
      { x: 45, y: 59, w: 4, h: 3 },
      // Garage crate
      { x: 29, y: 44, w: 4, h: 4 },
      // C Site default / logs
      { x: 14, y: 30, w: 5, h: 6 },
      { x: 10, y: 39, w: 4, h: 3 },
      // A Long sandbag
      { x: 85, y: 60, w: 3, h: 3 },
      // C Long cubby box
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
    subtitle: '3 Sites · Rotating Doors · Fast Flood Timings',
    floors: [
      // Defender Spawn
      { x: 36, y: 7, w: 28, h: 12, rx: 1.5 },
      // CT to A
      { x: 62, y: 11, w: 22, h: 10, rx: 1 },
      // CT to C
      { x: 16, y: 11, w: 22, h: 10, rx: 1 },
      // A Site
      { x: 72, y: 18, w: 21, h: 25, rx: 1.5 },
      // A Drop / Top
      { x: 62, y: 19, w: 12, h: 10, rx: 1 },
      // A Tree
      { x: 58, y: 30, w: 15, h: 14, rx: 1 },
      // A Main / Rubble
      { x: 72, y: 42, w: 17, h: 27, rx: 1 },
      // A Root / Stairs
      { x: 60, y: 52, w: 13, h: 14, rx: 1 },
      // B Site
      { x: 40, y: 32, w: 20, h: 22, rx: 1.5 },
      // B Main / Pillars
      { x: 41, y: 53, w: 18, h: 20, rx: 1 },
      // B Upper
      { x: 42, y: 21, w: 16, h: 12, rx: 1 },
      // Waterfall
      { x: 25, y: 20, w: 17, h: 14, rx: 1 },
      // C Bend / Link
      { x: 26, y: 34, w: 15, h: 18, rx: 1 },
      // C Site
      { x: 7, y: 20, w: 20, h: 26, rx: 1.5 },
      // C Mound / Main
      { x: 10, y: 45, w: 18, h: 25, rx: 1 },
      // C Lobby
      { x: 14, y: 69, w: 26, h: 12, rx: 1 },
      // A Lobby
      { x: 60, y: 68, w: 26, h: 13, rx: 1 },
      // Attacker Spawn
      { x: 34, y: 76, w: 32, h: 15, rx: 1.5 },
    ],
    covers: [
      // A Hut & Box
      { x: 79, y: 27, w: 6, h: 5 },
      { x: 75, y: 35, w: 4, h: 3 },
      // A Rubble rock
      { x: 78, y: 55, w: 4, h: 4 },
      // B Pillar
      { x: 47, y: 40, w: 6, h: 6 },
      // C Bend rock
      { x: 31, y: 41, w: 4, h: 4 },
      // C Site pillar & stairs box
      { x: 14, y: 31, w: 5, h: 5 },
      { x: 10, y: 38, w: 3, h: 4 },
      // C Mound box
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
      { x: 60, y: 39, r: 2.5, label: 'Spin Door' },
      { x: 40, y: 44, r: 2.5, label: 'Spin Door' },
    ],
  },
};
