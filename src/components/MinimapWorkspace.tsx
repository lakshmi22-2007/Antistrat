import React, { useMemo, useState } from 'react';
import {
  Crosshair,
  Eye,
  Pause,
  Play,
  RotateCcw,
  ShieldAlert,
  Sparkles,
  X,
} from 'lucide-react';
import { MAP_GEOMETRIES } from '../data/mapGeometry';
import {
  AbilityType,
  AggregatedUtilityCluster,
  DuelVector,
  GridRound,
  LayerVisibility,
  MapId,
  OperatorStats,
  VulnerableWindow,
} from '../types/grid';
import { formatRoundTime } from '../utils/analytics';

interface MinimapWorkspaceProps {
  mapId: MapId;
  rounds: GridRound[];
  utilityClusters: AggregatedUtilityCluster[];
  operatorStats: OperatorStats;
  vulnerableWindows: VulnerableWindow[];
  clockSec: number;
  isPlaying: boolean;
  speed: 1 | 2;
  layers: LayerVisibility;
  highlightedRoundId: string | null;
  playerFilter: string;
  onClockChange: (sec: number) => void;
  onTogglePlay: () => void;
  onToggleSpeed: () => void;
  onResetClock: () => void;
  onToggleLayer: (key: keyof LayerVisibility) => void;
  onClearHighlight: () => void;
}

interface TooltipData {
  x: number;
  y: number;
  title: string;
  subtitle: string;
  details: Array<{ label: string; value: string }>;
  accent: string;
}

const ABILITY_META: Record<AbilityType, { color: string; bg: string; label: string }> = {
  Smoke: { color: '#38BDF8', bg: 'rgba(56, 189, 248, 0.22)', label: 'Smoke' },
  Recon: { color: '#A78BFA', bg: 'rgba(167, 139, 250, 0.22)', label: 'Recon' },
  Trap: { color: '#F59E0B', bg: 'rgba(245, 158, 11, 0.22)', label: 'Trap' },
  Flash: { color: '#FDE047', bg: 'rgba(253, 224, 71, 0.22)', label: 'Flash' },
};

/** Computes smooth fade opacity (0..1) for an event based on current round clock (100 -> 0) */
function eventVisibilityOpacity(eventSec: number, durationSec: number, clockSec: number, pinned: boolean): number {
  if (pinned) return 1;
  // Not cast yet
  if (clockSec > eventSec + 2) return 0;
  // Fading in (2s ramp)
  if (clockSec > eventSec) return (eventSec + 2 - clockSec) / 2;
  // Active window
  const endSec = eventSec - durationSec;
  if (clockSec >= endSec) return 1;
  // Fading out (8s lingering trail so coaches can read patterns)
  if (clockSec >= endSec - 8) {
    return Math.max(0.16, 0.16 + ((clockSec - (endSec - 8)) / 8) * 0.84);
  }
  return 0.14;
}

export function MinimapWorkspace({
  mapId,
  rounds,
  utilityClusters,
  operatorStats,
  vulnerableWindows,
  clockSec,
  isPlaying,
  speed,
  layers,
  highlightedRoundId,
  playerFilter,
  onClockChange,
  onTogglePlay,
  onToggleSpeed,
  onResetClock,
  onToggleLayer,
  onClearHighlight,
}: MinimapWorkspaceProps) {
  const [tooltip, setTooltip] = useState<TooltipData | null>(null);
  const geo = MAP_GEOMETRIES[mapId];

  const highlightedRound = useMemo(
    () => (highlightedRoundId ? rounds.find((r) => r.roundId === highlightedRoundId) ?? null : null),
    [rounds, highlightedRoundId]
  );

  // Collect duel vectors to display
  const displayedDuels = useMemo(() => {
    const sourceRounds = highlightedRound ? [highlightedRound] : rounds;
    const list: Array<{ duel: DuelVector; roundId: string }> = [];
    for (const r of sourceRounds) {
      for (const d of r.duels) {
        if (playerFilter !== 'All' && d.player !== playerFilter) continue;
        list.push({ duel: d, roundId: r.roundId });
      }
    }
    return list.slice(0, highlightedRound ? 12 : 28);
  }, [rounds, highlightedRound, playerFilter]);

  // Utility markers: raw round utility when a GRID Round ID is highlighted, otherwise aggregated clusters
  const displayedUtility = useMemo(() => {
    if (highlightedRound) {
      return highlightedRound.utility
        .filter((u) => playerFilter === 'All' || u.player === playerFilter)
        .map((u) => ({
          key: u.id,
          agent: u.agent,
          abilityName: u.abilityName,
          type: u.type,
          zone: u.zone,
          x: u.x,
          y: u.y,
          avgTimestamp: u.timestamp,
          avgDuration: u.duration,
          frequencyPct: 100,
          playerLabel: u.player,
        }));
    }
    return utilityClusters.slice(0, 22).map((c) => ({
      key: c.key,
      agent: c.agent,
      abilityName: c.abilityName,
      type: c.type,
      zone: c.zone,
      x: c.x,
      y: c.y,
      avgTimestamp: c.avgTimestamp,
      avgDuration: c.avgDuration,
      frequencyPct: c.frequencyPct,
      playerLabel: c.players.join(', '),
    }));
  }, [highlightedRound, utilityClusters, playerFilter]);

  // Sightlines: only highlighted round or aggregated sample
  const displayedSightlines = useMemo(() => {
    if (highlightedRound) {
      if (!highlightedRound.operatorPickup) return [];
      const op = highlightedRound.operatorPickup;
      return [
        {
          id: `${highlightedRound.roundId}-OP`,
          roundId: highlightedRound.roundId,
          player: op.player,
          agent: op.agent,
          x1: op.sightline.x1,
          y1: op.sightline.y1,
          x2: op.sightline.x2,
          y2: op.sightline.y2,
          label: op.sightline.label,
          holdStart: op.holdStart,
          aggressionScore: op.aggressionScore,
        },
      ];
    }
    return operatorStats.sightlines;
  }, [highlightedRound, operatorStats.sightlines]);

  // Timeline event tick positions (percentage from left where 0% = 1:40, 100% = 0:00)
  const timelineTicks = useMemo(() => {
    const ticks: Array<{ pct: number; color: string; type: string }> = [];
    for (const c of utilityClusters.slice(0, 12)) {
      ticks.push({
        pct: 100 - c.avgTimestamp,
        color: ABILITY_META[c.type].color,
        type: c.type,
      });
    }
    for (const item of displayedDuels.slice(0, 8)) {
      if (item.duel.isOperator) {
        ticks.push({
          pct: 100 - item.duel.timestamp,
          color: item.duel.outcome === 'kill' ? '#00AEEF' : '#EF4444',
          type: 'Op Duel',
        });
      }
    }
    return ticks;
  }, [utilityClusters, displayedDuels]);

  const scrubberProgress = 100 - clockSec;

  const layerChips: Array<{
    key: keyof LayerVisibility;
    label: string;
    icon: React.ReactNode;
    dotColor: string;
  }> = [
    { key: 'utility', label: 'Utility', icon: <Sparkles className="h-3 w-3" />, dotColor: '#38BDF8' },
    { key: 'opSightlines', label: 'Op Sightlines', icon: <Eye className="h-3 w-3" />, dotColor: '#00AEEF' },
    { key: 'killDeathVectors', label: 'Kill/Death Vectors', icon: <Crosshair className="h-3 w-3" />, dotColor: '#EF4444' },
    { key: 'gapZones', label: 'Gap Zones', icon: <ShieldAlert className="h-3 w-3" />, dotColor: '#F59E0B' },
  ];

  return (
    <div className="flex h-full flex-col rounded-xl border border-slate-800/90 bg-[#111827] overflow-hidden">
      {/* Workspace Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/80 px-4 py-2.5">
        <div className="min-w-0">
          <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
            <h2 className="text-sm font-bold tracking-tight text-white whitespace-nowrap">
              {mapId} Tactical Minimap
            </h2>
            <span className="font-mono text-[10.5px] text-slate-400 truncate">
              {geo.subtitle}
            </span>
          </div>
        </div>

        {/* Layer Toggle Chips */}
        <div className="flex flex-wrap items-center gap-1.5">
          {layerChips.map((chip) => {
            const active = layers[chip.key];
            return (
              <button
                key={chip.key}
                type="button"
                aria-pressed={active}
                onClick={() => onToggleLayer(chip.key)}
                className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-1 text-[11px] font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'border-[#00AEEF]/50 bg-[#00AEEF]/12 text-white'
                    : 'border-slate-800 bg-[#0B0F17] text-slate-400 hover:border-slate-700 hover:text-slate-200'
                }`}
              >
                <span
                  className="h-1.5 w-1.5 rounded-full"
                  style={{ backgroundColor: active ? chip.dotColor : '#475569' }}
                  aria-hidden="true"
                />
                {chip.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Highlighted Round Banner */}
      {highlightedRound && (
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#00AEEF]/35 bg-[#00AEEF]/10 px-4 py-2 text-xs">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono font-bold text-[#00AEEF]">
              Focusing {highlightedRound.roundId}
            </span>
            <span className="text-slate-400">·</span>
            <span className="text-slate-200">
              {highlightedRound.setupName} ({highlightedRound.buyType},{' '}
              {highlightedRound.won ? 'Round Won' : 'Round Lost'})
            </span>
          </div>
          <button
            type="button"
            onClick={onClearHighlight}
            className="inline-flex items-center gap-1 rounded border border-[#00AEEF]/40 bg-[#0B0F17]/70 px-2 py-0.5 text-[11px] font-semibold text-[#00AEEF] hover:bg-[#0B0F17]"
          >
            <X className="h-3 w-3" />
            Clear Focus
          </button>
        </div>
      )}

      {/* Interactive SVG Map Viewport */}
      <div
        className="relative flex-1 bg-[#0A0F1A] min-h-[360px] lg:min-h-[480px] flex items-center justify-center p-2 sm:p-3"
        onMouseLeave={() => setTooltip(null)}
      >
        {/* Subtle Tactical Grid Backdrop */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.16]"
          style={{
            backgroundImage:
              'linear-gradient(to right, #1e293b 1px, transparent 1px), linear-gradient(to bottom, #1e293b 1px, transparent 1px)',
            backgroundSize: '32px 32px',
          }}
        />

        <svg
          viewBox="3 4 94 91"
          role="img"
          aria-label={`${mapId} interactive tactical minimap`}
          data-testid="tactical-minimap-svg"
          className="relative h-full w-full max-h-[600px] max-w-[780px] select-none"
        >
          <defs>
            {/* Op Kill arrowhead */}
            <marker
              id="arrow-kill"
              markerWidth="3.2"
              markerHeight="3.2"
              refX="2.5"
              refY="1.6"
              orient="auto"
            >
              <path d="M0,0 L3.2,1.6 L0,3.2 Z" fill="#00AEEF" />
            </marker>
            {/* Op Death arrowhead */}
            <marker
              id="arrow-death"
              markerWidth="3.2"
              markerHeight="3.2"
              refX="2.5"
              refY="1.6"
              orient="auto"
            >
              <path d="M0,0 L3.2,1.6 L0,3.2 Z" fill="#EF4444" />
            </marker>
            {/* Regular Duel arrowhead */}
            <marker
              id="arrow-neutral"
              markerWidth="2.8"
              markerHeight="2.8"
              refX="2.2"
              refY="1.4"
              orient="auto"
            >
              <path d="M0,0 L2.8,1.4 L0,2.8 Z" fill="#94A3B8" />
            </marker>
            {/* Diagonal hatch for Gap Zones */}
            <pattern
              id="gap-hatch"
              width="3"
              height="3"
              patternTransform="rotate(45 0 0)"
              patternUnits="userSpaceOnUse"
            >
              <line x1="0" y1="0" x2="0" y2="3" stroke="#F59E0B" strokeWidth="0.6" strokeOpacity="0.45" />
            </pattern>
            {/* Radial glow for active smoke */}
            <radialGradient id="smoke-grad">
              <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.38" />
              <stop offset="75%" stopColor="#38BDF8" stopOpacity="0.14" />
              <stop offset="100%" stopColor="#38BDF8" stopOpacity="0" />
            </radialGradient>
            {/* Radial glow for recon scan */}
            <radialGradient id="recon-grad">
              <stop offset="0%" stopColor="#A78BFA" stopOpacity="0.34" />
              <stop offset="100%" stopColor="#A78BFA" stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* Outer playable silhouette border */}
          <g>
            {geo.floors.map((rect, i) => (
              <rect
                key={`floor-border-${i}`}
                x={rect.x - 0.8}
                y={rect.y - 0.8}
                width={rect.w + 1.6}
                height={rect.h + 1.6}
                rx={(rect.rx ?? 1) + 0.6}
                fill="#1E293B"
              />
            ))}
            {geo.floors.map((rect, i) => (
              <rect
                key={`floor-${i}`}
                x={rect.x}
                y={rect.y}
                width={rect.w}
                height={rect.h}
                rx={rect.rx ?? 1}
                fill="#131C2B"
              />
            ))}
          </g>

          {/* Plant Sites */}
          {geo.sites.map((site) => (
            <rect
              key={`site-${site.id}`}
              x={site.x}
              y={site.y}
              width={site.w}
              height={site.h}
              rx={1.2}
              fill="#00AEEF"
              fillOpacity="0.06"
              stroke="#00AEEF"
              strokeOpacity="0.35"
              strokeWidth="0.35"
              strokeDasharray="1.2 1"
            />
          ))}

          {/* Walls & Cover Boxes */}
          {geo.covers.map((c, i) => (
            <rect
              key={`cover-${i}`}
              x={c.x}
              y={c.y}
              width={c.w}
              height={c.h}
              rx={0.5}
              fill="#090D16"
              stroke="#283548"
              strokeWidth="0.3"
            />
          ))}

          {/* Choke Point Lines */}
          {geo.chokes.map((ch, i) => (
            <line
              key={`choke-${i}`}
              x1={ch.x1}
              y1={ch.y1}
              x2={ch.x2}
              y2={ch.y2}
              stroke="#F59E0B"
              strokeOpacity="0.35"
              strokeWidth="0.45"
              strokeDasharray="1 0.8"
            />
          ))}

          {/* Rotating Doors / Switches */}
          {geo.specials?.map((sp, i) => (
            <g key={`spec-${i}`}>
              <circle
                cx={sp.x}
                cy={sp.y}
                r={sp.r}
                fill="#1E293B"
                stroke="#64748B"
                strokeWidth="0.3"
                strokeDasharray="0.9 0.7"
              />
            </g>
          ))}

          {/* Callout Labels */}
          {geo.callouts.map((c, i) => (
            <text
              key={`lbl-${i}`}
              x={c.x}
              y={c.y}
              textAnchor="middle"
              dominantBaseline="middle"
              fill={
                c.kind === 'site'
                  ? '#00AEEF'
                  : c.kind === 'spawn'
                  ? '#475569'
                  : '#64748B'
              }
              fontSize={c.kind === 'site' ? 4.4 : c.kind === 'spawn' ? 2.1 : 2.15}
              fontWeight={c.kind === 'site' ? 800 : 600}
              fontFamily={c.kind === 'site' ? 'Plus Jakarta Sans, sans-serif' : 'JetBrains Mono, monospace'}
              opacity={c.kind === 'site' ? 0.78 : 0.85}
              pointerEvents="none"
            >
              {c.text}
            </text>
          ))}

          {/* Layer: Gap Zones */}
          {layers.gapZones &&
            vulnerableWindows.map((vw) => {
              const inWindow = clockSec <= vw.startSec + 4 && clockSec >= vw.endSec - 4;
              const op = highlightedRound ? 0.25 : inWindow ? 0.92 : 0.36;
              const strokeColor = vw.severity === 'critical' ? '#EF4444' : '#F59E0B';
              const tagY = Math.max(8, vw.centerY - vw.radius - 2.6);
              return (
                <g
                  key={vw.id}
                  style={{ opacity: op, transition: 'opacity 220ms ease' }}
                  onMouseEnter={() =>
                    setTooltip({
                      x: vw.centerX,
                      y: vw.centerY,
                      title: vw.title,
                      subtitle: `Exploit Window · ${vw.timeRangeLabel}`,
                      accent: strokeColor,
                      details: [
                        { label: 'WR Drop', value: `-${vw.winRateDropPct}%` },
                        { label: 'Zone', value: vw.zone },
                        { label: 'Action', value: vw.exploitPlay },
                      ],
                    })
                  }
                  onMouseLeave={() => setTooltip(null)}
                  className="cursor-pointer"
                >
                  <circle
                    cx={vw.centerX}
                    cy={vw.centerY}
                    r={vw.radius}
                    fill="url(#gap-hatch)"
                    stroke={strokeColor}
                    strokeWidth={inWindow ? 0.6 : 0.35}
                    strokeDasharray="1.8 1.2"
                  />
                  <rect
                    x={vw.centerX - 6.8}
                    y={tagY - 1.65}
                    width={13.6}
                    height={3.2}
                    rx={0.8}
                    fill="#0B0F17"
                    fillOpacity="0.9"
                    stroke={strokeColor}
                    strokeOpacity="0.55"
                    strokeWidth="0.25"
                    pointerEvents="none"
                  />
                  <text
                    x={vw.centerX}
                    y={tagY + 0.05}
                    textAnchor="middle"
                    dominantBaseline="middle"
                    fill={strokeColor}
                    fontSize="1.95"
                    fontWeight="700"
                    fontFamily="JetBrains Mono, monospace"
                    pointerEvents="none"
                  >
                    GAP -{vw.winRateDropPct}%
                  </text>
                </g>
              );
            })}

          {/* Layer: Operator Sightlines */}
          {layers.opSightlines &&
            displayedSightlines.map((sl) => {
              const op = eventVisibilityOpacity(sl.holdStart, 35, clockSec, Boolean(highlightedRound));
              if (op <= 0.01) return null;
              // Narrow cone polygon around sightline direction
              const dx = sl.x2 - sl.x1;
              const dy = sl.y2 - sl.y1;
              const len = Math.hypot(dx, dy) || 1;
              const nx = (-dy / len) * 2.8;
              const ny = (dx / len) * 2.8;
              const conePoints = `${sl.x1},${sl.y1} ${sl.x2 + nx},${sl.y2 + ny} ${sl.x2 - nx},${sl.y2 - ny}`;

              return (
                <g
                  key={sl.id}
                  style={{ opacity: highlightedRound ? 0.95 : op * 0.72, transition: 'opacity 200ms ease' }}
                  onMouseEnter={() =>
                    setTooltip({
                      x: (sl.x1 + sl.x2) / 2,
                      y: (sl.y1 + sl.y2) / 2,
                      title: `${sl.player} (${sl.agent}) — Op Angle`,
                      subtitle: sl.label,
                      accent: '#00AEEF',
                      details: [
                        { label: 'Hold Start', value: formatRoundTime(sl.holdStart) },
                        { label: 'Aggression', value: `${sl.aggressionScore}/100` },
                        { label: 'Round ID', value: sl.roundId },
                      ],
                    })
                  }
                  onMouseLeave={() => setTooltip(null)}
                  className="cursor-pointer"
                >
                  <polygon points={conePoints} fill="#00AEEF" fillOpacity="0.09" />
                  <line
                    x1={sl.x1}
                    y1={sl.y1}
                    x2={sl.x2}
                    y2={sl.y2}
                    stroke="#00AEEF"
                    strokeOpacity="0.45"
                    strokeWidth="0.35"
                    strokeDasharray="1.5 1.5"
                  />
                  <circle cx={sl.x1} cy={sl.y1} r={1.1} fill="#00AEEF" fillOpacity="0.9" />
                </g>
              );
            })}

          {/* Layer: Utility Markers */}
          {layers.utility &&
            displayedUtility.map((u) => {
              const meta = ABILITY_META[u.type];
              const op = eventVisibilityOpacity(
                u.avgTimestamp,
                u.avgDuration,
                clockSec,
                Boolean(highlightedRound)
              );
              if (op <= 0.01) return null;

              const isFresh = clockSec <= u.avgTimestamp && clockSec >= u.avgTimestamp - u.avgDuration;

              return (
                <g
                  key={u.key}
                  style={{ opacity: op, transition: 'opacity 220ms ease' }}
                  onMouseEnter={() =>
                    setTooltip({
                      x: u.x,
                      y: u.y,
                      title: `${u.agent} · ${u.abilityName}`,
                      subtitle: `${u.type} · ${u.zone}`,
                      accent: meta.color,
                      details: [
                        { label: 'Avg Cast', value: formatRoundTime(u.avgTimestamp) },
                        { label: 'Frequency', value: `${u.frequencyPct}%` },
                        { label: 'Player', value: u.playerLabel },
                      ],
                    })
                  }
                  onMouseLeave={() => setTooltip(null)}
                  className="cursor-pointer"
                >
                  {u.type === 'Smoke' && (
                    <>
                      <circle
                        cx={u.x}
                        cy={u.y}
                        r={isFresh ? 6.2 : 5.2}
                        fill="url(#smoke-grad)"
                        stroke={meta.color}
                        strokeOpacity={isFresh ? 0.85 : 0.45}
                        strokeWidth={isFresh ? 0.55 : 0.35}
                      />
                      <circle cx={u.x} cy={u.y} r={1.25} fill={meta.color} />
                    </>
                  )}
                  {u.type === 'Recon' && (
                    <>
                      <circle
                        cx={u.x}
                        cy={u.y}
                        r={isFresh ? 5.6 : 4.2}
                        fill="url(#recon-grad)"
                        stroke={meta.color}
                        strokeOpacity="0.6"
                        strokeWidth="0.35"
                        strokeDasharray="1.1 0.8"
                      />
                      <polygon
                        points={`${u.x},${u.y - 2} ${u.x + 2},${u.y} ${u.x},${u.y + 2} ${u.x - 2},${u.y}`}
                        fill={meta.color}
                        stroke="#0B0F17"
                        strokeWidth="0.35"
                      />
                    </>
                  )}
                  {u.type === 'Trap' && (
                    <g>
                      <circle cx={u.x} cy={u.y} r={3.2} fill={meta.bg} stroke={meta.color} strokeOpacity="0.55" strokeWidth="0.3" />
                      <rect
                        x={u.x - 1.5}
                        y={u.y - 1.5}
                        width={3}
                        height={3}
                        rx={0.5}
                        fill={meta.color}
                        stroke="#0B0F17"
                        strokeWidth="0.35"
                      />
                    </g>
                  )}
                  {u.type === 'Flash' && (
                    <g>
                      <circle cx={u.x} cy={u.y} r={isFresh ? 3.8 : 2.6} fill={meta.bg} />
                      <path
                        d={`M${u.x},${u.y - 2.3} L${u.x + 0.7},${u.y - 0.7} L${u.x + 2.3},${u.y} L${u.x + 0.7},${u.y + 0.7} L${u.x},${u.y + 2.3} L${u.x - 0.7},${u.y + 0.7} L${u.x - 2.3},${u.y} L${u.x - 0.7},${u.y - 0.7} Z`}
                        fill={meta.color}
                        stroke="#0B0F17"
                        strokeWidth="0.25"
                      />
                    </g>
                  )}
                </g>
              );
            })}

          {/* Layer: Kill / Death Duel Vectors */}
          {layers.killDeathVectors &&
            displayedDuels.map(({ duel, roundId }) => {
              const op = eventVisibilityOpacity(duel.timestamp, 10, clockSec, Boolean(highlightedRound));
              if (op <= 0.01) return null;

              const isOp = duel.isOperator;
              const isKill = duel.outcome === 'kill';
              const strokeColor = isOp
                ? isKill
                  ? '#00AEEF'
                  : '#EF4444'
                : isKill
                ? '#38BDF8'
                : '#F87171';
              const marker = isOp
                ? isKill
                  ? 'url(#arrow-kill)'
                  : 'url(#arrow-death)'
                : 'url(#arrow-neutral)';

              return (
                <g
                  key={duel.id}
                  style={{ opacity: op, transition: 'opacity 220ms ease' }}
                  onMouseEnter={() =>
                    setTooltip({
                      x: (duel.x1 + duel.x2) / 2,
                      y: (duel.y1 + duel.y2) / 2,
                      title: `${duel.player} (${duel.weapon}) — ${isKill ? 'Kill' : 'Death'}`,
                      subtitle: `${duel.zone} · vs ${duel.opponentPlayer}`,
                      accent: strokeColor,
                      details: [
                        { label: 'Timestamp', value: formatRoundTime(duel.timestamp) },
                        { label: 'Type', value: duel.isOpeningDuel ? 'Opening Duel' : 'Mid-Round Duel' },
                        { label: 'Round ID', value: roundId },
                      ],
                    })
                  }
                  onMouseLeave={() => setTooltip(null)}
                  className="cursor-pointer"
                >
                  <line
                    x1={duel.x1}
                    y1={duel.y1}
                    x2={duel.x2}
                    y2={duel.y2}
                    stroke={strokeColor}
                    strokeWidth={isOp ? 0.85 : 0.45}
                    strokeDasharray={isKill ? undefined : '1.4 1'}
                    markerEnd={marker}
                  />
                  {/* Shooter origin marker */}
                  <circle
                    cx={duel.x1}
                    cy={duel.y1}
                    r={isOp ? 1.45 : 0.95}
                    fill={strokeColor}
                    stroke="#0B0F17"
                    strokeWidth="0.3"
                  />
                  {/* Death X mark on Op death */}
                  {isOp && !isKill && (
                    <path
                      d={`M${duel.x2 - 1.3},${duel.y2 - 1.3} L${duel.x2 + 1.3},${duel.y2 + 1.3} M${duel.x2 + 1.3},${duel.y2 - 1.3} L${duel.x2 - 1.3},${duel.y2 + 1.3}`}
                      stroke="#EF4444"
                      strokeWidth="0.65"
                      strokeLinecap="round"
                    />
                  )}
                </g>
              );
            })}
        </svg>

        {/* Smart Positioned Hover Tooltip */}
        {tooltip && (
          <div
            role="tooltip"
            className="pointer-events-none absolute z-20 w-56 rounded-lg border border-slate-700 bg-[#0B0F17]/95 p-2.5 shadow-xl backdrop-blur"
            style={{
              left: `${Math.min(Math.max(tooltip.x, 18), 72)}%`,
              top: `${tooltip.y > 58 ? Math.max(tooltip.y - 26, 6) : Math.min(tooltip.y + 8, 72)}%`,
              transform: 'translate(-50%, 0)',
            }}
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-xs font-bold text-white leading-tight">{tooltip.title}</p>
                <p className="mt-0.5 font-mono text-[10px]" style={{ color: tooltip.accent }}>
                  {tooltip.subtitle}
                </p>
              </div>
            </div>
            <div className="mt-2 space-y-1 border-t border-slate-800 pt-1.5">
              {tooltip.details.map((d) => (
                <div key={d.label} className="flex items-start justify-between gap-2 text-[11px]">
                  <span className="text-slate-400 shrink-0">{d.label}</span>
                  <span className="text-right font-mono font-medium text-slate-100 tabular-nums">
                    {d.value}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Compact Legend pinned to bottom-left inside map canvas */}
        <div className="pointer-events-none absolute bottom-3 left-3 hidden flex-wrap items-center gap-x-3 gap-y-1 rounded-md border border-slate-800/80 bg-[#0B0F17]/85 px-2.5 py-1.5 font-mono text-[10px] text-slate-300 backdrop-blur sm:flex">
          <span className="inline-flex items-center gap-1">
            <span className="h-2 w-2 rounded-full bg-[#38BDF8]" /> Smoke
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="h-2 w-2 rotate-45 bg-[#A78BFA]" /> Recon
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="h-2 w-2 rounded-[2px] bg-[#F59E0B]" /> Trap
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="h-2 w-2 rounded-full bg-[#FDE047]" /> Flash
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="h-0.5 w-3 bg-[#00AEEF]" /> Op Kill
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="h-0.5 w-3 border-t border-dashed border-[#EF4444]" /> Op Death
          </span>
        </div>

        {/* Live Round Clock Watermark Chip */}
        <div className="pointer-events-none absolute top-3 right-3 rounded-md border border-slate-800 bg-[#0B0F17]/90 px-2.5 py-1 text-right backdrop-blur">
          <div className="font-mono text-[9px] uppercase tracking-wider text-slate-400">
            Round Clock
          </div>
          <div
            data-testid="map-clock-readout"
            className="font-mono text-lg font-bold leading-none text-[#00AEEF] tabular-nums"
          >
            {formatRoundTime(clockSec)}
          </div>
        </div>
      </div>

      {/* Round-Clock Scrubber Footer */}
      <div className="border-t border-slate-800/80 bg-[#0E1420] px-4 py-3">
        <div className="flex flex-wrap items-center gap-3">
          {/* Play/Pause + Speed + Reset */}
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={onTogglePlay}
              aria-label={isPlaying ? 'Pause round clock' : 'Play round clock'}
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#00AEEF] text-[#07111C] transition-colors hover:bg-[#22BEF7]"
            >
              {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5 ml-0.5" />}
            </button>

            <button
              type="button"
              onClick={onToggleSpeed}
              aria-label={`Playback speed ${speed}x`}
              className="inline-flex h-8 items-center justify-center rounded-lg border border-slate-700 bg-[#111827] px-2.5 font-mono text-[11px] font-bold text-slate-200 transition-colors hover:border-[#00AEEF]/60 hover:text-white"
            >
              {speed}x
            </button>

            <button
              type="button"
              onClick={onResetClock}
              aria-label="Reset round clock to 1:40"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-800 bg-[#111827] text-slate-400 transition-colors hover:border-slate-700 hover:text-white"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
          </div>

          {/* Interactive Scrubber Track */}
          <div className="relative flex flex-1 min-w-[200px] flex-col">
            <div className="relative flex items-center">
              {/* Visual progress fill */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute left-0 h-[6px] rounded-full bg-[#00AEEF]/70"
                style={{ width: `${scrubberProgress}%` }}
              />
              {/* Event density ticks beneath handle */}
              <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-[18px] h-1.5">
                {timelineTicks.map((t, i) => (
                  <span
                    key={i}
                    className="absolute top-0 h-1.5 w-1 -translate-x-1/2 rounded-full opacity-75"
                    style={{ left: `${t.pct}%`, backgroundColor: t.color }}
                  />
                ))}
              </div>
              <input
                type="range"
                aria-label="Round clock timeline scrubber"
                min={0}
                max={100}
                step={1}
                value={100 - clockSec}
                onChange={(e) => onClockChange(100 - Number(e.target.value))}
                className="scrubber relative z-10"
              />
            </div>

            <div className="mt-0.5 flex items-center justify-between font-mono text-[10px] text-slate-400 tabular-nums">
              <span>1:40</span>
              <span>1:20</span>
              <span>1:00</span>
              <span>0:40</span>
              <span>0:20</span>
              <span>0:00</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
