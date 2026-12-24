import { useMemo, useState } from 'react';
import { Pause, Play, RotateCcw } from 'lucide-react';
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

interface ValorantMinimapProps {
  mapId: MapId;
  rounds: GridRound[];
  utilityClusters: AggregatedUtilityCluster[];
  operatorStats: OperatorStats;
  vulnerableWindows: VulnerableWindow[];
  clockSec: number;
  isPlaying: boolean;
  speed: 1 | 2;
  layers: LayerVisibility;
  focusedRound: GridRound | null;
  playerFilter: string;
  onClockChange: (sec: number) => void;
  onTogglePlay: () => void;
  onToggleSpeed: () => void;
  onResetClock: () => void;
  onToggleLayer: (key: keyof LayerVisibility) => void;
}

interface TooltipData {
  x: number;
  y: number;
  title: string;
  subtitle: string;
  details: Array<{ label: string; value: string }>;
  accent: string;
}

const ABILITY_META: Record<AbilityType, { color: string; label: string }> = {
  Smoke: { color: '#1EE0B2', label: 'Smoke' },
  Recon: { color: '#60A5FA', label: 'Recon' },
  Trap: { color: '#E8C362', label: 'Trap' },
  Flash: { color: '#FDE047', label: 'Flash' },
};

function opacityAtClock(eventSec: number, durationSec: number, clockSec: number, isFocused: boolean): number {
  if (clockSec > eventSec + 2) return 0;
  if (clockSec > eventSec) return (eventSec + 2 - clockSec) / 2;
  const endSec = eventSec - durationSec;
  if (clockSec >= endSec) return 1;
  const minFloor = isFocused ? 0.28 : 0.18;
  if (clockSec >= endSec - 8) {
    return Math.max(minFloor, minFloor + ((clockSec - (endSec - 8)) / 8) * (1 - minFloor));
  }
  return minFloor;
}

export function ValorantMinimap({
  mapId,
  rounds,
  utilityClusters,
  operatorStats,
  vulnerableWindows,
  clockSec,
  isPlaying,
  speed,
  layers,
  focusedRound,
  playerFilter,
  onClockChange,
  onTogglePlay,
  onToggleSpeed,
  onResetClock,
  onToggleLayer,
}: ValorantMinimapProps) {
  const [tooltip, setTooltip] = useState<TooltipData | null>(null);
  const geo = MAP_GEOMETRIES[mapId];

  const displayedDuels = useMemo(() => {
    const source = focusedRound ? [focusedRound] : rounds;
    const out: Array<{ duel: DuelVector; roundId: string }> = [];
    for (const r of source) {
      for (const d of r.duels) {
        if (playerFilter !== 'All' && d.player !== playerFilter) continue;
        out.push({ duel: d, roundId: r.roundId });
      }
    }
    return out.slice(0, focusedRound ? 12 : 20);
  }, [focusedRound, rounds, playerFilter]);

  const displayedUtility = useMemo(() => {
    if (focusedRound) {
      return focusedRound.utility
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
    return utilityClusters.slice(0, 18).map((c) => ({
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
  }, [focusedRound, utilityClusters, playerFilter]);

  const displayedSightlines = useMemo(() => {
    if (focusedRound) {
      if (!focusedRound.operatorPickup) return [];
      const op = focusedRound.operatorPickup;
      return [
        {
          id: `${focusedRound.roundId}-OP`,
          roundId: focusedRound.roundId,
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
  }, [focusedRound, operatorStats.sightlines]);

  const layerChips: Array<{ key: keyof LayerVisibility; label: string; color: string }> = [
    { key: 'utility', label: 'Utility', color: '#1EE0B2' },
    { key: 'opSightlines', label: 'Op Lines', color: '#E8C362' },
    { key: 'killDeathVectors', label: 'Duels', color: '#FF4655' },
    { key: 'gapZones', label: 'Gaps', color: '#F59E0B' },
  ];

  const scrubberProgress = 100 - clockSec;

  return (
    <div className="flex flex-col items-center">
      {/* Unboxed Valorant-style Map Surface directly on the dark angular canvas */}
      <div
        className="relative flex w-full items-center justify-center min-h-[340px] sm:min-h-[410px]"
        onMouseLeave={() => setTooltip(null)}
      >
        {/* Minimal clock readout top-right */}
        <div className="pointer-events-none absolute top-0 right-1 text-right">
          <div className="font-mono text-[9px] tracking-[0.12em] uppercase text-[#8B9BB4]">
            Clock
          </div>
          <div
            data-testid="map-clock-readout"
            className="font-display text-2xl font-extrabold leading-none text-[#1EE0B2] tabular-nums"
          >
            {formatRoundTime(clockSec)}
          </div>
        </div>

        <svg
          viewBox="3 4 94 91"
          role="img"
          aria-label={`${mapId} Valorant-style tactical minimap`}
          data-testid="tactical-minimap-svg"
          className="h-full w-full max-h-[430px] max-w-[460px] select-none"
        >
          <defs>
            <marker id="val-arrow-kill" markerWidth="3.2" markerHeight="3.2" refX="2.5" refY="1.6" orient="auto">
              <path d="M0,0 L3.2,1.6 L0,3.2 Z" fill="#1EE0B2" />
            </marker>
            <marker id="val-arrow-death" markerWidth="3.2" markerHeight="3.2" refX="2.5" refY="1.6" orient="auto">
              <path d="M0,0 L3.2,1.6 L0,3.2 Z" fill="#FF4655" />
            </marker>
            <marker id="val-arrow-tp" markerWidth="3.4" markerHeight="3.4" refX="2.6" refY="1.7" orient="auto">
              <path d="M0,0 L3.4,1.7 L0,3.4 Z" fill="#38BDF8" />
            </marker>
            <pattern id="val-gap-hatch" width="3" height="3" patternTransform="rotate(45 0 0)" patternUnits="userSpaceOnUse">
              <line x1="0" y1="0" x2="0" y2="3" stroke="#E8C362" strokeWidth="0.6" strokeOpacity="0.55" />
            </pattern>
          </defs>

          {/* Outer Crisp Charcoal Border matching in-game Valorant minimap */}
          <g>
            {geo.floors.map((rect, i) => (
              <rect
                key={`b-${i}`}
                x={rect.x - 0.7}
                y={rect.y - 0.7}
                width={rect.w + 1.4}
                height={rect.h + 1.4}
                rx={0.5}
                fill="#18222C"
              />
            ))}
            {/* Iconic flat light-slate playable floorplan */}
            {geo.floors.map((rect, i) => (
              <rect
                key={`f-${i}`}
                x={rect.x}
                y={rect.y}
                width={rect.w}
                height={rect.h}
                rx={0.2}
                fill={i === 0 || i === geo.floors.length - 1 ? '#87896C' : '#737A80'}
              />
            ))}
          </g>

          {/* Subtle Olive-tinted Plant Site Zones like reference screenshot */}
          {geo.sites.map((site) => (
            <rect
              key={`site-${site.id}`}
              x={site.x}
              y={site.y}
              width={site.w}
              height={site.h}
              fill="#657D63"
              fillOpacity="0.38"
              stroke="#ECE8E1"
              strokeOpacity="0.3"
              strokeWidth="0.3"
              strokeDasharray="1.1 0.9"
            />
          ))}

          {/* Solid Dark Walls & Cover Boxes */}
          {geo.covers.map((c, i) => (
            <rect
              key={`cov-${i}`}
              x={c.x}
              y={c.y}
              width={c.w}
              height={c.h}
              fill="#3F4850"
              stroke="#1E2832"
              strokeWidth="0.28"
            />
          ))}

          {/* Directional Teleporters & Zipline Cables (Bind, Fracture, Icebox, Split) */}
          {geo.links?.map((link, i) => {
            const isTp = link.kind === 'teleporter';
            const color = isTp ? '#38BDF8' : '#CBD5E1';
            const mx = (link.x1 + link.x2) / 2;
            const my = (link.y1 + link.y2) / 2;
            return (
              <g
                key={`lnk-${i}`}
                className="cursor-pointer"
                onMouseEnter={() =>
                  setTooltip({
                    x: mx,
                    y: my,
                    title: link.label,
                    subtitle: isTp ? 'One-Way Teleporter' : 'Zipline / Ascender Cable',
                    accent: color,
                    details: [
                      { label: 'Mechanic', value: isTp ? 'Audio cue on exit' : 'Fast traverse' },
                      { label: 'Map', value: mapId },
                    ],
                  })
                }
                onMouseLeave={() => setTooltip(null)}
              >
                <line
                  x1={link.x1}
                  y1={link.y1}
                  x2={link.x2}
                  y2={link.y2}
                  stroke={color}
                  strokeWidth={isTp ? 0.6 : 0.48}
                  strokeOpacity={isTp ? 0.78 : 0.65}
                  strokeDasharray={isTp ? '1.6 1.0' : '0.8 0.8'}
                  markerEnd={isTp ? 'url(#val-arrow-tp)' : undefined}
                />
                <circle cx={link.x1} cy={link.y1} r={0.95} fill={color} stroke="#0F1923" strokeWidth="0.28" />
                {!isTp && (
                  <circle cx={link.x2} cy={link.y2} r={0.95} fill={color} stroke="#0F1923" strokeWidth="0.28" />
                )}
              </g>
            );
          })}

          {/* Differentiated Map Mechanics (doors, teleporters, droppable walls, ziplines, death drops) */}
          {geo.specials?.map((sp, i) => {
            const kind = sp.kind ?? 'door';
            const colorMap: Record<string, { stroke: string; fill: string; label: string }> = {
              teleporter: { stroke: '#38BDF8', fill: 'rgba(56,189,248,0.22)', label: 'One-Way Teleporter' },
              wall: { stroke: '#F59E0B', fill: 'rgba(245,158,11,0.22)', label: 'Droppable Wall' },
              zipline: { stroke: '#CBD5E1', fill: 'rgba(203,213,225,0.22)', label: 'Zipline / Rope' },
              drop: { stroke: '#FF4655', fill: 'rgba(255,70,85,0.22)', label: 'Outer Death Drop' },
              door: { stroke: '#ECE8E1', fill: 'rgba(85,95,103,0.55)', label: 'Interactive Door' },
            };
            const style = colorMap[kind] ?? colorMap.door;
            return (
              <g
                key={`sp-${i}`}
                className="cursor-pointer"
                onMouseEnter={() =>
                  setTooltip({
                    x: sp.x,
                    y: sp.y,
                    title: sp.label,
                    subtitle: style.label,
                    accent: style.stroke,
                    details: [{ label: 'Map', value: mapId }],
                  })
                }
                onMouseLeave={() => setTooltip(null)}
              >
                {kind === 'wall' ? (
                  <rect
                    x={sp.x - sp.r}
                    y={sp.y - sp.r * 0.55}
                    width={sp.r * 2}
                    height={sp.r * 1.1}
                    fill={style.fill}
                    stroke={style.stroke}
                    strokeWidth="0.4"
                    strokeDasharray="1.0 0.6"
                  />
                ) : kind === 'drop' ? (
                  <>
                    <circle
                      cx={sp.x}
                      cy={sp.y}
                      r={sp.r}
                      fill={style.fill}
                      stroke={style.stroke}
                      strokeWidth="0.4"
                      strokeDasharray="0.9 0.6"
                    />
                    <path
                      d={`M${sp.x - 0.9},${sp.y - 0.9} L${sp.x + 0.9},${sp.y + 0.9} M${sp.x + 0.9},${sp.y - 0.9} L${sp.x - 0.9},${sp.y + 0.9}`}
                      stroke="#FF4655"
                      strokeWidth="0.4"
                    />
                  </>
                ) : (
                  <circle
                    cx={sp.x}
                    cy={sp.y}
                    r={sp.r}
                    fill={style.fill}
                    stroke={style.stroke}
                    strokeOpacity="0.75"
                    strokeWidth="0.4"
                    strokeDasharray={kind === 'teleporter' ? undefined : '0.9 0.7'}
                  />
                )}
              </g>
            );
          })}

          {/* Clean Map Site Letters (bold condensed white/off-white) */}
          {geo.callouts
            .filter((c) => c.kind === 'site')
            .map((c, i) => (
              <text
                key={`site-lbl-${i}`}
                x={c.x}
                y={c.y}
                textAnchor="middle"
                dominantBaseline="middle"
                fill="#0F1923"
                fillOpacity="0.72"
                fontSize="5"
                fontWeight="800"
                fontFamily="Barlow Condensed, sans-serif"
                pointerEvents="none"
              >
                {c.text}
              </text>
            ))}

          {/* Subtle lane callouts */}
          {geo.callouts
            .filter((c) => c.kind === 'lane')
            .map((c, i) => (
              <text
                key={`lane-lbl-${i}`}
                x={c.x}
                y={c.y}
                textAnchor="middle"
                dominantBaseline="middle"
                fill="#0F1923"
                fillOpacity="0.58"
                fontSize="1.95"
                fontWeight="700"
                fontFamily="JetBrains Mono, monospace"
                pointerEvents="none"
              >
                {c.text}
              </text>
            ))}

          {/* Layer: Gap Zones */}
          {layers.gapZones &&
            !focusedRound &&
            vulnerableWindows.map((vw) => {
              const inWindow = clockSec <= vw.startSec + 4 && clockSec >= vw.endSec - 4;
              const stroke = vw.severity === 'critical' ? '#FF4655' : '#E8C362';
              return (
                <g
                  key={vw.id}
                  style={{ opacity: inWindow ? 0.92 : 0.42, transition: 'opacity 180ms ease' }}
                  className="cursor-pointer"
                  onMouseEnter={() =>
                    setTooltip({
                      x: vw.centerX,
                      y: vw.centerY,
                      title: vw.title,
                      subtitle: `Exploit Window · ${vw.timeRangeLabel}`,
                      accent: stroke,
                      details: [
                        { label: 'WR Drop', value: `-${vw.winRateDropPct}%` },
                        { label: 'Zone', value: vw.zone },
                      ],
                    })
                  }
                  onMouseLeave={() => setTooltip(null)}
                >
                  <circle
                    cx={vw.centerX}
                    cy={vw.centerY}
                    r={vw.radius - 1}
                    fill="url(#val-gap-hatch)"
                    stroke={stroke}
                    strokeWidth={inWindow ? 0.65 : 0.38}
                    strokeDasharray="1.6 1.1"
                  />
                </g>
              );
            })}

          {/* Layer: Op Sightlines */}
          {layers.opSightlines &&
            displayedSightlines.map((sl) => {
              const op = opacityAtClock(sl.holdStart, 35, clockSec, Boolean(focusedRound));
              if (op <= 0.01) return null;
              return (
                <g
                  key={sl.id}
                  style={{ opacity: focusedRound ? op : op * 0.82, transition: 'opacity 180ms ease' }}
                  className="cursor-pointer"
                  onMouseEnter={() =>
                    setTooltip({
                      x: (sl.x1 + sl.x2) / 2,
                      y: (sl.y1 + sl.y2) / 2,
                      title: `${sl.player} (${sl.agent}) — Op Sightline`,
                      subtitle: sl.label,
                      accent: '#E8C362',
                      details: [
                        { label: 'Hold Start', value: formatRoundTime(sl.holdStart) },
                        { label: 'Aggression', value: `${sl.aggressionScore}/100` },
                        { label: 'Op Pick Rate', value: `${operatorStats.fullBuyPickRatePct}%` },
                        { label: 'Round', value: sl.roundId },
                      ],
                    })
                  }
                  onMouseLeave={() => setTooltip(null)}
                >
                  <line
                    x1={sl.x1}
                    y1={sl.y1}
                    x2={sl.x2}
                    y2={sl.y2}
                    stroke="#E8C362"
                    strokeWidth="0.65"
                    strokeDasharray="1.8 1.2"
                  />
                  {/* Directional chevron like reference screenshot */}
                  <circle cx={sl.x1} cy={sl.y1} r={1.8} fill="#E8C362" stroke="#0F1923" strokeWidth="0.4" />
                </g>
              );
            })}

          {/* Layer: Utility Markers */}
          {layers.utility &&
            displayedUtility.map((u) => {
              const meta = ABILITY_META[u.type];
              const op = opacityAtClock(u.avgTimestamp, u.avgDuration, clockSec, Boolean(focusedRound));
              if (op <= 0.01) return null;
              const isFresh = clockSec <= u.avgTimestamp && clockSec >= u.avgTimestamp - u.avgDuration;

              return (
                <g
                  key={u.key}
                  style={{ opacity: op, transition: 'opacity 180ms ease' }}
                  className="cursor-pointer"
                  onMouseEnter={() =>
                    setTooltip({
                      x: u.x,
                      y: u.y,
                      title: `${u.agent} · ${u.abilityName}`,
                      subtitle: `${u.type} · ${u.zone}`,
                      accent: meta.color,
                      details: [
                        { label: 'Cast Time', value: formatRoundTime(u.avgTimestamp) },
                        { label: 'Frequency', value: `${u.frequencyPct}%` },
                        { label: 'Player', value: u.playerLabel },
                      ],
                    })
                  }
                  onMouseLeave={() => setTooltip(null)}
                >
                  {u.type === 'Smoke' && (
                    <>
                      <circle
                        cx={u.x}
                        cy={u.y}
                        r={isFresh ? 5.6 : 4.5}
                        fill="#1EE0B2"
                        fillOpacity={isFresh ? 0.28 : 0.14}
                        stroke="#1EE0B2"
                        strokeWidth={isFresh ? 0.5 : 0.3}
                      />
                      <circle cx={u.x} cy={u.y} r={1.2} fill="#1EE0B2" stroke="#0F1923" strokeWidth="0.3" />
                    </>
                  )}
                  {u.type === 'Recon' && (
                    <polygon
                      points={`${u.x},${u.y - 2} ${u.x + 2},${u.y} ${u.x},${u.y + 2} ${u.x - 2},${u.y}`}
                      fill={meta.color}
                      stroke="#0F1923"
                      strokeWidth="0.35"
                    />
                  )}
                  {u.type === 'Trap' && (
                    <rect
                      x={u.x - 1.5}
                      y={u.y - 1.5}
                      width={3}
                      height={3}
                      fill={meta.color}
                      stroke="#0F1923"
                      strokeWidth="0.35"
                    />
                  )}
                  {u.type === 'Flash' && (
                    <circle cx={u.x} cy={u.y} r={1.65} fill={meta.color} stroke="#0F1923" strokeWidth="0.35" />
                  )}
                </g>
              );
            })}

          {/* Layer: Kill / Death Vectors (bold directional chevron + teal/red vector) */}
          {layers.killDeathVectors &&
            displayedDuels.map(({ duel, roundId }) => {
              const op = opacityAtClock(duel.timestamp, 10, clockSec, Boolean(focusedRound));
              if (op <= 0.01) return null;
              const isKill = duel.outcome === 'kill';
              const stroke = isKill ? '#1EE0B2' : '#FF4655';

              return (
                <g
                  key={duel.id}
                  style={{ opacity: op, transition: 'opacity 180ms ease' }}
                  className="cursor-pointer"
                  onMouseEnter={() =>
                    setTooltip({
                      x: (duel.x1 + duel.x2) / 2,
                      y: (duel.y1 + duel.y2) / 2,
                      title: `${duel.player} (${duel.weapon}) · ${isKill ? 'Kill' : 'Death'}`,
                      subtitle: `${duel.zone} vs ${duel.opponentPlayer}`,
                      accent: stroke,
                      details: [
                        { label: 'Time', value: formatRoundTime(duel.timestamp) },
                        { label: 'Round', value: roundId },
                      ],
                    })
                  }
                  onMouseLeave={() => setTooltip(null)}
                >
                  <line
                    x1={duel.x1}
                    y1={duel.y1}
                    x2={duel.x2}
                    y2={duel.y2}
                    stroke={stroke}
                    strokeWidth={duel.isOperator ? 0.9 : 0.55}
                    strokeDasharray={isKill ? undefined : '1.4 0.9'}
                    markerEnd={isKill ? 'url(#val-arrow-kill)' : 'url(#val-arrow-death)'}
                  />
                  {/* Directional origin dot */}
                  <circle cx={duel.x1} cy={duel.y1} r={duel.isOperator ? 1.55 : 1.05} fill={stroke} stroke="#0F1923" strokeWidth="0.35" />
                  {/* Iconic red X marker for death like Valorant screenshot */}
                  {!isKill && (
                    <path
                      d={`M${duel.x2 - 1.5},${duel.y2 - 1.5} L${duel.x2 + 1.5},${duel.y2 + 1.5} M${duel.x2 + 1.5},${duel.y2 - 1.5} L${duel.x2 - 1.5},${duel.y2 + 1.5}`}
                      stroke="#FF4655"
                      strokeWidth="0.7"
                      strokeLinecap="round"
                    />
                  )}
                </g>
              );
            })}
        </svg>

        {/* Smart Hover Tooltip */}
        {tooltip && (
          <div
            role="tooltip"
            className="pointer-events-none absolute z-20 w-52 border border-[#ECE8E1]/20 bg-[#0B131B]/95 p-2.5 shadow-xl backdrop-blur"
            style={{
              left: `${Math.min(Math.max(tooltip.x, 20), 76)}%`,
              top: `${tooltip.y > 58 ? Math.max(tooltip.y - 24, 6) : Math.min(tooltip.y + 8, 70)}%`,
              transform: 'translate(-50%, 0)',
            }}
          >
            <p className="text-xs font-bold text-[#ECE8E1] leading-tight">{tooltip.title}</p>
            <p className="mt-0.5 font-mono text-[10px]" style={{ color: tooltip.accent }}>
              {tooltip.subtitle}
            </p>
            <div className="mt-1.5 space-y-0.5 border-t border-[#ECE8E1]/10 pt-1">
              {tooltip.details.map((d) => (
                <div key={d.label} className="flex justify-between gap-2 font-mono text-[10px]">
                  <span className="text-[#8B9BB4]">{d.label}</span>
                  <span className="text-[#ECE8E1] tabular-nums">{d.value}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Compact Timeline Scrubber & Layer Toggles underneath Minimap */}
      <div className="mt-2 w-full max-w-[460px] space-y-2 border-t border-[#ECE8E1]/10 pt-2.5">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onTogglePlay}
            aria-label={isPlaying ? 'Pause round clock' : 'Play round clock'}
            className="inline-flex h-7 w-7 shrink-0 items-center justify-center bg-[#1EE0B2] text-[#0B131B] transition-colors hover:bg-[#3CEBC3]"
          >
            {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5 ml-0.5" />}
          </button>

          <button
            type="button"
            onClick={onToggleSpeed}
            aria-label={`Playback speed ${speed}x`}
            className="h-7 shrink-0 border border-[#ECE8E1]/20 bg-[#15222F] px-2 font-mono text-[10px] font-bold text-[#ECE8E1] hover:border-[#1EE0B2]"
          >
            {speed}x
          </button>

          <button
            type="button"
            onClick={onResetClock}
            aria-label="Reset round clock to 1:40"
            className="inline-flex h-7 w-7 shrink-0 items-center justify-center border border-[#ECE8E1]/15 bg-[#15222F] text-[#8B9BB4] hover:border-[#ECE8E1]/35 hover:text-white"
          >
            <RotateCcw className="h-3 w-3" />
          </button>

          <div className="relative flex-1 flex items-center">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute left-0 h-[4px] bg-[#1EE0B2]/80"
              style={{ width: `${scrubberProgress}%` }}
            />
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
        </div>

        {/* Layer toggles row */}
        <div className="flex flex-wrap items-center justify-between gap-1.5">
          <div className="flex flex-wrap items-center gap-1">
            {layerChips.map((chip) => {
              const active = layers[chip.key];
              return (
                <button
                  key={chip.key}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onToggleLayer(chip.key)}
                  className={`inline-flex items-center gap-1.5 border px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider transition-colors ${
                    active
                      ? 'border-[#ECE8E1]/35 bg-[#192836] text-[#ECE8E1]'
                      : 'border-[#ECE8E1]/10 bg-transparent text-[#8B9BB4] hover:text-white'
                  }`}
                >
                  <span
                    className="h-1.5 w-1.5"
                    style={{ backgroundColor: active ? chip.color : '#475569' }}
                    aria-hidden="true"
                  />
                  {chip.label}
                </button>
              );
            })}
          </div>
          <span className="font-mono text-[9.5px] text-[#8B9BB4] tabular-nums">
            1:40 → 0:00
          </span>
        </div>
      </div>
    </div>
  );
}
