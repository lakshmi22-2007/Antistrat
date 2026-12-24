import { MapId, MapPoolCategory } from '../types/grid';

export interface MapZoneAnchor {
  zone: string;
  x: number;
  y: number;
}

export interface MapMetadata {
  id: MapId;
  pool: MapPoolCategory;
  sitesCount: 2 | 3;
  hasMid: boolean;
  code: string;
  tagline: string;
  anchors: [MapZoneAnchor, MapZoneAnchor, MapZoneAnchor];
}

export const ACTIVE_POOL_MAPS: MapId[] = [
  'Abyss',
  'Bind',
  'Corrode',
  'Haven',
  'Lotus',
  'Summit',
  'Sunset',
];

export const CLASSIC_MAPS: MapId[] = [
  'Ascent',
  'Breeze',
  'Fracture',
  'Icebox',
  'Pearl',
  'Split',
];

export const ALL_MAPS: MapId[] = [...ACTIVE_POOL_MAPS, ...CLASSIC_MAPS];

export const MAP_METADATA: Record<MapId, MapMetadata> = {
  // Active Competitive Pool (7)
  Abyss: {
    id: 'Abyss',
    pool: 'Active Pool',
    sitesCount: 2,
    hasMid: true,
    code: 'ABY',
    tagline: '2 Sites · Outer Death Drops · A Tunnel & Mid',
    anchors: [
      { zone: 'A Main', x: 78, y: 49 },
      { zone: 'Mid Bridge', x: 50, y: 48 },
      { zone: 'B Main', x: 20, y: 50 },
    ],
  },
  Bind: {
    id: 'Bind',
    pool: 'Active Pool',
    sitesCount: 2,
    hasMid: false,
    code: 'BND',
    tagline: '2 Sites · No Mid · One-Way Teleporters',
    anchors: [
      { zone: 'A Short', x: 70, y: 50 },
      { zone: 'Showers / TP', x: 84, y: 42 },
      { zone: 'Hookah', x: 26, y: 52 },
    ],
  },
  Corrode: {
    id: 'Corrode',
    pool: 'Active Pool',
    sitesCount: 2,
    hasMid: true,
    code: 'COR',
    tagline: '2 Sites · 3-Lane Salt Fortress · Mid → A Link',
    anchors: [
      { zone: 'A Main', x: 80, y: 48 },
      { zone: 'Mid Link', x: 51, y: 44 },
      { zone: 'B Main', x: 18, y: 49 },
    ],
  },
  Haven: {
    id: 'Haven',
    pool: 'Active Pool',
    sitesCount: 3,
    hasMid: true,
    code: 'HAV',
    tagline: '3 Sites · Spread Rotations · C Garage',
    anchors: [
      { zone: 'A Long', x: 85, y: 52 },
      { zone: 'Mid Window', x: 50, y: 55 },
      { zone: 'C Long', x: 14, y: 52 },
    ],
  },
  Lotus: {
    id: 'Lotus',
    pool: 'Active Pool',
    sitesCount: 3,
    hasMid: false,
    code: 'LOT',
    tagline: '3 Sites · Rotating Stone Doors · Flood Timings',
    anchors: [
      { zone: 'A Rubble', x: 80, y: 49 },
      { zone: 'B Main', x: 50, y: 54 },
      { zone: 'C Mound', x: 19, y: 50 },
    ],
  },
  Summit: {
    id: 'Summit',
    pool: 'Active Pool',
    sitesCount: 2,
    hasMid: true,
    code: 'SUM',
    tagline: '2 Sites · 3 Droppable Walls · Vertical Ridge',
    anchors: [
      { zone: 'A Ridge', x: 78, y: 46 },
      { zone: 'Mid Drop Wall', x: 50, y: 47 },
      { zone: 'B Ramp', x: 20, y: 47 },
    ],
  },
  Sunset: {
    id: 'Sunset',
    pool: 'Active Pool',
    sitesCount: 2,
    hasMid: true,
    code: 'SUN',
    tagline: '2 Sites · Mid Courtyard · Market Door to B',
    anchors: [
      { zone: 'A Main', x: 78, y: 48 },
      { zone: 'Mid Courtyard', x: 49, y: 52 },
      { zone: 'B Main', x: 20, y: 50 },
    ],
  },
  // Out of Rotation / Classic Maps (6)
  Ascent: {
    id: 'Ascent',
    pool: 'Classic',
    sitesCount: 2,
    hasMid: true,
    code: 'ASC',
    tagline: '2 Sites · Open Mid Courtyard · Sealable Doors',
    anchors: [
      { zone: 'A Main', x: 78, y: 46 },
      { zone: 'Mid Courtyard', x: 48, y: 50 },
      { zone: 'B Main', x: 20, y: 46 },
    ],
  },
  Breeze: {
    id: 'Breeze',
    pool: 'Classic',
    sitesCount: 2,
    hasMid: true,
    code: 'BRZ',
    tagline: '2 Sites · Wide Long-Range Lanes · Op Haven',
    anchors: [
      { zone: 'A Main', x: 79, y: 49 },
      { zone: 'Mid Wood Doors', x: 50, y: 47 },
      { zone: 'B Main', x: 18, y: 48 },
    ],
  },
  Fracture: {
    id: 'Fracture',
    pool: 'Classic',
    sitesCount: 2,
    hasMid: false,
    code: 'FRC',
    tagline: '2 Sites · H-Shape Dual Spawns · Cross Ziplines',
    anchors: [
      { zone: 'A Dish / Drop', x: 80, y: 46 },
      { zone: 'A Hall / Rope', x: 64, y: 50 },
      { zone: 'B Arcade', x: 20, y: 48 },
    ],
  },
  Icebox: {
    id: 'Icebox',
    pool: 'Classic',
    sitesCount: 2,
    hasMid: true,
    code: 'ICE',
    tagline: '2 Sites · Vertical Containers · A Zipline',
    anchors: [
      { zone: 'A Belt', x: 79, y: 48 },
      { zone: 'Mid Tube', x: 50, y: 48 },
      { zone: 'B Yellow', x: 19, y: 46 },
    ],
  },
  Pearl: {
    id: 'Pearl',
    pool: 'Classic',
    sitesCount: 2,
    hasMid: true,
    code: 'PRL',
    tagline: '2 Sites · Compact Mid · Long B Ramp',
    anchors: [
      { zone: 'A Main', x: 78, y: 49 },
      { zone: 'Mid Plaza', x: 50, y: 46 },
      { zone: 'B Long', x: 18, y: 52 },
    ],
  },
  Split: {
    id: 'Split',
    pool: 'Classic',
    sitesCount: 2,
    hasMid: true,
    code: 'SPL',
    tagline: '2 Sites · Mid Vent & Ropes · Choke Heavy',
    anchors: [
      { zone: 'A Main', x: 79, y: 48 },
      { zone: 'Mid Vent', x: 50, y: 44 },
      { zone: 'B Garage', x: 20, y: 50 },
    ],
  },
};

export function isActivePool(mapId: MapId): boolean {
  return MAP_METADATA[mapId]?.pool === 'Active Pool';
}

export function getMapPoolLabel(mapId: MapId): MapPoolCategory {
  return MAP_METADATA[mapId]?.pool ?? 'Classic';
}
