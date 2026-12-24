import { useMemo, useState } from 'react';
import {
  ArrowRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Crosshair,
  Map as MapIcon,
  Plus,
  Users,
} from 'lucide-react';
import { MAP_GEOMETRIES } from '../data/mapGeometry';
import {
  ACTIVE_POOL_MAPS,
  ALL_MAPS,
  CLASSIC_MAPS,
  getMapPoolLabel,
  isActivePool,
} from '../data/maps';
import { GridMatch, MapId, Side } from '../types/grid';
import { computeAnalytics, formatRoundTime } from '../utils/analytics';
import { getAgentColor, getAgentInitials } from '../utils/timeline';

type MatchViewTab = 'SCOREBOARD' | 'PERFORMANCE' | 'ANTI-STRAT' | 'TIMELINE';

interface ValorantHomeViewProps {
  allMatches: GridMatch[];
  teams: string[];
  activeMap: MapId;
  activeTeam: string;
  activeSide: Side;
  onSelectLobbyContext: (ctx: { map?: MapId; team?: string; side?: Side }) => void;
  onOpenMatch: (match: GridMatch, targetTab?: MatchViewTab) => void;
  onOpenMap: (mapId: MapId, targetTab?: MatchViewTab, player?: string, team?: string) => void;
  onOpenUpload: () => void;
}

const OP_BANNER_ART = '/src/assets/images/lobby_op_card_1798036795690.jpg';
const MODE_BANNER_ART = '/src/assets/images/lobby_mode_banner_1798036796883.jpg';

const TEAM_COLORS: Record<string, string> = {
  'Opponent A (Sentinels)': '#FF4655',
  'Opponent B (NRG)': '#F59E0B',
  'Opponent C (Fnatic)': '#FB923C',
  Cloud9: '#00AEEF',
};

function getTeamShortCode(team: string): string {
  if (team.includes('Sentinels')) return 'SEN';
  if (team.includes('NRG')) return 'NRG';
  if (team.includes('Fnatic')) return 'FNC';
  if (team.includes('Cloud9')) return 'C9';
  return team.slice(0, 3).toUpperCase();
}

function getTeamDisplayName(team: string): string {
  return team.replace(/^Opponent [A-D] \(|\)$/g, '');
}

function MiniMapBlueprint({ mapId }: { mapId: MapId }) {
  const geo = MAP_GEOMETRIES[mapId];
  return (
    <svg
      viewBox="3 4 94 91"
      className="h-full w-full"
      aria-hidden="true"
    >
      {geo.floors.map((r, i) => (
        <rect
          key={`fl-${i}`}
          x={r.x}
          y={r.y}
          width={r.w}
          height={r.h}
          rx={r.rx ?? 1}
          fill="#636D77"
          stroke="#0D1219"
          strokeWidth="0.6"
        />
      ))}
      {geo.sites.map((s) => (
        <rect
          key={s.id}
          x={s.x}
          y={s.y}
          width={s.w}
          height={s.h}
          rx="1"
          fill="rgba(30, 224, 178, 0.28)"
          stroke="#1EE0B2"
          strokeWidth="0.55"
        />
      ))}
      {geo.covers.map((c, i) => (
        <rect
          key={`cv-${i}`}
          x={c.x}
          y={c.y}
          width={c.w}
          height={c.h}
          rx={c.rx ?? 0.5}
          fill="#2B343E"
        />
      ))}
      {geo.callouts
        .filter((c) => c.kind === 'site')
        .map((c) => (
          <text
            key={c.text}
            x={c.x}
            y={c.y}
            textAnchor="middle"
            dominantBaseline="central"
            fill="#ECE8E1"
            fontSize="7"
            fontWeight="800"
            className="font-display"
          >
            {c.text}
          </text>
        ))}
    </svg>
  );
}

export function ValorantHomeView({
  allMatches,
  teams,
  activeMap,
  activeTeam,
  activeSide,
  onSelectLobbyContext,
  onOpenMatch,
  onOpenMap,
  onOpenUpload,
}: ValorantHomeViewProps) {
  const [archiveMapFilter, setArchiveMapFilter] = useState<'All' | 'Active Pool' | 'Classic' | MapId>('All');
  const [archiveTeamFilter, setArchiveTeamFilter] = useState<string>('All');
  const [poolScope, setPoolScope] = useState<'Active' | 'All'>('All');

  // Resolve the active lobby team (never 'All' so 5 roster banners are always populated)
  const lobbyTeam = activeTeam === 'All' ? teams[0] ?? 'Opponent A (Sentinels)' : activeTeam;

  const lobbyMatch = useMemo(() => {
    return (
      allMatches.find((m) => m.map === activeMap && m.team === lobbyTeam) ??
      allMatches.find((m) => m.team === lobbyTeam) ??
      allMatches[0]
    );
  }, [allMatches, activeMap, lobbyTeam]);

  const lobbyAnalytics = useMemo(
    () =>
      computeAnalytics(allMatches, {
        map: activeMap,
        side: activeSide,
        buyType: 'All',
        team: lobbyTeam,
        player: 'All',
      }),
    [allMatches, activeMap, activeSide, lobbyTeam]
  );

  // Order the 5 roster banners so Primary Operator sits dead-center (index 2)
  const orderedRoster = useMemo(() => {
    const roster = lobbyMatch?.roster ?? [];
    if (roster.length === 0) return [];
    const primaryName = lobbyAnalytics.operatorStats.primaryOpPlayer;
    const opIdx = roster.findIndex((r) => r.player === primaryName);
    const centerPlayer = opIdx >= 0 ? roster[opIdx] : roster[0];
    const others = roster.filter((r) => r.player !== centerPlayer.player).slice(0, 4);

    // Count casts & kills per player in active slice
    const counts = new Map<string, { util: number; kills: number; deaths: number }>();
    for (const r of lobbyAnalytics.rounds) {
      for (const u of r.utility) {
        const cur = counts.get(u.player) ?? { util: 0, kills: 0, deaths: 0 };
        cur.util += 1;
        counts.set(u.player, cur);
      }
      for (const d of r.duels) {
        const cur = counts.get(d.player) ?? { util: 0, kills: 0, deaths: 0 };
        if (d.outcome === 'kill') cur.kills += 1;
        else cur.deaths += 1;
        counts.set(d.player, cur);
      }
    }

    const slots = [others[0], others[1], centerPlayer, others[2], others[3]].filter(Boolean);
    return slots.map((member, slotIdx) => {
      const stats = counts.get(member.player) ?? { util: 0, kills: 0, deaths: 0 };
      return {
        ...member,
        ...stats,
        isCenter: slotIdx === 2 || member.player === centerPlayer.player,
        slotIdx,
      };
    });
  }, [lobbyMatch, lobbyAnalytics]);

  const poolMaps = poolScope === 'Active' ? ACTIVE_POOL_MAPS : ALL_MAPS;
  const activePoolIndex = poolMaps.indexOf(activeMap);
  const totalRounds = useMemo(
    () => allMatches.reduce((sum, m) => sum + m.rounds.length, 0),
    [allMatches]
  );

  const cycleMap = (dir: -1 | 1) => {
    const baseIdx = activePoolIndex >= 0 ? activePoolIndex : 0;
    const nextIdx = (baseIdx + dir + poolMaps.length) % poolMaps.length;
    onSelectLobbyContext({ map: poolMaps[nextIdx] });
  };

  const filteredMatches = useMemo(() => {
    return allMatches.filter((m) => {
      if (archiveMapFilter === 'Active Pool' && !isActivePool(m.map)) return false;
      if (archiveMapFilter === 'Classic' && isActivePool(m.map)) return false;
      if (
        archiveMapFilter !== 'All' &&
        archiveMapFilter !== 'Active Pool' &&
        archiveMapFilter !== 'Classic' &&
        m.map !== archiveMapFilter
      ) {
        return false;
      }
      if (archiveTeamFilter !== 'All' && m.team !== archiveTeamFilter) return false;
      return true;
    });
  }, [allMatches, archiveMapFilter, archiveTeamFilter]);

  const getMatchOpRate = (m: GridMatch) => {
    const fullBuyRounds = m.rounds.filter((r) => r.buyType === 'Full Buy');
    if (fullBuyRounds.length === 0) return 0;
    const opRounds = fullBuyRounds.filter((r) => Boolean(r.operatorPickup)).length;
    return Math.round((opRounds / fullBuyRounds.length) * 100);
  };

  const scrollToArchive = () => {
    document.getElementById('match-archive')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="flex flex-col">
      {/* FULL-STAGE VALORANT PLAY LOBBY */}
      <section
        aria-label="Tactical Scouting Lobby"
        className="val-lobby-backdrop relative overflow-hidden border-b border-[#ECE8E1]/10"
      >
        <div className="relative mx-auto flex w-full max-w-[1480px] flex-col gap-5 lg:flex-row lg:items-stretch lg:gap-6 px-4 py-5 sm:px-6 lg:min-h-[calc(100vh-58px)] lg:max-h-[820px] lg:py-6">
          {/* LEFT COMMAND RAIL — mirrors COMPETITIVE / MAP POOL / LEADERBOARD / ENTER RANGE */}
          <aside className="flex flex-col gap-2 lg:w-[228px] lg:shrink-0 lg:justify-center">
            {/* Mode / Lobby Art Card */}
            <button
              type="button"
              onClick={() => onOpenMap(activeMap, 'TIMELINE', 'All', lobbyTeam)}
              className="group relative h-[106px] w-full overflow-hidden border border-[#ECE8E1]/20 text-left"
            >
              <img
                src={MODE_BANNER_ART}
                alt={`${activeMap} scouting arena`}
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0B1117]/95 via-[#0B1117]/40 to-transparent" />
              <div className="absolute inset-x-3 bottom-2.5">
                <div className="font-mono text-[9.5px] font-bold uppercase tracking-[0.14em] text-[#1EE0B2]">
                  {getTeamShortCode(lobbyTeam)} · {activeSide}
                </div>
                <div className="flex items-center gap-1.5 font-display text-2xl font-extrabold uppercase leading-none tracking-[0.06em] text-[#ECE8E1]">
                  <Crosshair className="h-4 w-4 text-[#ECE8E1]" />
                  {activeMap}
                </div>
              </div>
            </button>

            {/* Grouped 13-Map Selector + Pool Badge */}
            <div className="border border-[#ECE8E1]/18 bg-[#0C1219]/88 p-2 space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <label htmlFor="lobby-map-select" className="font-mono text-[9.5px] uppercase tracking-wider text-[#8B9BB4]">
                  Map ({ALL_MAPS.length})
                </label>
                <span
                  className={`px-1.5 py-0.5 font-mono text-[8.5px] font-bold uppercase tracking-wider border ${
                    isActivePool(activeMap)
                      ? 'border-[#1EE0B2]/50 bg-[#1EE0B2]/12 text-[#1EE0B2]'
                      : 'border-[#E8C362]/45 bg-[#E8C362]/10 text-[#E8C362]'
                  }`}
                >
                  {getMapPoolLabel(activeMap)}
                </span>
              </div>
              <select
                id="lobby-map-select"
                aria-label="Lobby map selection"
                value={activeMap}
                onChange={(e) => onSelectLobbyContext({ map: e.target.value as MapId })}
                className="w-full h-[30px] border border-[#ECE8E1]/20 bg-[#0F1923] px-2 font-display text-sm font-bold uppercase tracking-[0.06em] text-[#ECE8E1] focus:border-[#1EE0B2]"
              >
                <optgroup label={`Active Competitive Pool (${ACTIVE_POOL_MAPS.length})`}>
                  {ACTIVE_POOL_MAPS.map((mapId) => (
                    <option key={mapId} value={mapId}>
                      {mapId}
                    </option>
                  ))}
                </optgroup>
                <optgroup label={`Classic / Out of Rotation (${CLASSIC_MAPS.length})`}>
                  {CLASSIC_MAPS.map((mapId) => (
                    <option key={mapId} value={mapId}>
                      {mapId}
                    </option>
                  ))}
                </optgroup>
              </select>
            </div>

            {/* Essential non-duplicate lobby controls */}
            <button
              type="button"
              onClick={scrollToArchive}
              className="flex w-full items-center justify-between border border-[#ECE8E1]/18 bg-[#0E1620]/82 px-3 py-2 font-display text-[13px] font-bold uppercase tracking-[0.1em] text-[#ECE8E1] transition-colors hover:border-[#1EE0B2] hover:bg-[#15222F]"
            >
              <span>Match Archive</span>
              <MapIcon className="h-3.5 w-3.5 text-[#ECE8E1]/80" />
            </button>

            {/* Side Toggle styled like Valorant's PARTY CLOSED toggle */}
            <button
              type="button"
              onClick={() =>
                onSelectLobbyContext({ side: activeSide === 'Defense' ? 'Attack' : 'Defense' })
              }
              aria-label={`Switch scouted side (currently ${activeSide})`}
              className="flex w-full items-center justify-between border border-[#ECE8E1]/18 bg-[#0E1620]/85 px-3 py-2 font-display text-[13px] font-bold uppercase tracking-[0.1em] text-[#ECE8E1] hover:border-[#1EE0B2]"
            >
              <span>Side: {activeSide}</span>
              <span className="relative flex h-4 w-9 items-center border border-[#ECE8E1]/40 bg-[#15222F] p-0.5">
                <span
                  className={`h-2.5 w-3.5 transition-transform duration-200 ${
                    activeSide === 'Defense'
                      ? 'translate-x-0 bg-[#1EE0B2]'
                      : 'translate-x-4 bg-[#FF4655]'
                  }`}
                />
              </span>
            </button>
          </aside>

          {/* CENTER STAGE: 5 STAGGERED VERTICAL CHEVRON ROSTER BANNERS + FIND MATCH CTA */}
          <div className="flex min-w-0 flex-1 flex-col items-center justify-between py-2 lg:py-3">
            {/* Top Diamond Progress Strip — mirrors DAILIES 4/4 ◇ MISSIONS 2/3 */}
            <div className="flex items-center gap-4 sm:gap-6">
              <div className="text-right font-mono leading-tight">
                <div className="text-[9.5px] font-bold uppercase tracking-[0.14em] text-[#8B9BB4]">
                  Matches
                </div>
                <div className="text-xs font-bold text-[#ECE8E1] tabular-nums">
                  {allMatches.length} / {totalRounds}r
                </div>
              </div>

              <div className="relative flex h-10 w-10 items-center justify-center">
                <span className="absolute inset-1 val-diamond border-2 border-[#1EE0B2] bg-[#0D1620]" />
                <Check className="relative h-4 w-4 text-[#1EE0B2]" />
              </div>

              <div className="text-left font-mono leading-tight">
                <div className="text-[9.5px] font-bold uppercase tracking-[0.14em] text-[#8B9BB4]">
                  Exploits
                </div>
                <div className="flex items-center gap-1.5 text-xs font-bold text-[#1EE0B2] tabular-nums">
                  <span>{lobbyAnalytics.vulnerableWindows.length}/3</span>
                  <span className="flex gap-0.5" aria-hidden="true">
                    <span className="h-1.5 w-3 bg-[#1EE0B2]" />
                    <span className="h-1.5 w-3 bg-[#1EE0B2]" />
                    <span className="h-1.5 w-3 bg-[#1EE0B2]" />
                  </span>
                </div>
              </div>
            </div>

            {/* 5 Staggered Vertical Lobby Banners */}
            <div className="my-5 flex w-full max-w-[820px] items-center justify-center gap-2 sm:gap-3 lg:my-4">
              {orderedRoster.map((member) => {
                const isOuter = member.slotIdx === 0 || member.slotIdx === 4;
                const isInner = member.slotIdx === 1 || member.slotIdx === 3;

                if (member.isCenter) {
                  return (
                    <button
                      key={member.player}
                      type="button"
                      onClick={() =>
                        onOpenMap(activeMap, 'TIMELINE', member.player, lobbyTeam)
                      }
                      className="group relative flex h-[340px] w-[158px] shrink-0 flex-col items-center sm:h-[430px] sm:w-[196px] transition-transform duration-200 hover:-translate-y-1.5"
                      title={`Focus Operator ${member.player} on Timeline`}
                    >
                      {/* Top Level / Op Pick Badge */}
                      <span className="z-20 -mb-2.5 border border-[#E8C362]/80 bg-[#0D141D] px-3 py-0.5 font-mono text-[10px] font-bold tracking-wider text-[#E8C362] tabular-nums">
                        OP {lobbyAnalytics.operatorStats.fullBuyPickRatePct}%
                      </span>

                      {/* Main Full-Bleed Art Vertical Banner */}
                      <div className="val-banner-clip relative flex h-full w-full flex-col overflow-hidden border-t-2 border-[#1EE0B2] bg-[#0F1923] shadow-[0_18px_50px_rgba(0,0,0,0.65)]">
                        <img
                          src={OP_BANNER_ART}
                          alt={`${member.player} Operator threat banner`}
                          className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#091018] via-[#091018]/25 to-transparent" />

                        {/* Glowing Gold Side Chevrons near bottom */}
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute bottom-12 left-2.5 h-7 w-1.5 bg-[#E8C362] skew-y-12"
                        />
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute bottom-12 right-2.5 h-7 w-1.5 bg-[#E8C362] -skew-y-12"
                        />

                        {/* Bottom Nameplate */}
                        <div className="absolute inset-x-0 bottom-8 text-center">
                          <div className="border-y border-[#1EE0B2]/75 bg-[#0C161F]/88 py-0.5 font-mono text-[9.5px] font-bold uppercase tracking-[0.2em] text-[#1EE0B2]">
                            {lobbyAnalytics.operatorStats.styleLabel}
                          </div>
                          <div className="mt-2 font-display text-2xl font-extrabold uppercase tracking-[0.06em] text-[#ECE8E1] leading-none">
                            {member.player}
                          </div>
                          <div className="mt-0.5 font-mono text-[10px] uppercase tracking-wider text-[#E8C362]">
                            {member.agent} · {member.role}
                          </div>
                          <div className="mt-1 font-mono text-[9.5px] text-[#ECE8E1]/75 tabular-nums">
                            {member.kills}K / {member.deaths}D · {formatRoundTime(lobbyAnalytics.operatorStats.avgFirstContactSec)}
                          </div>
                        </div>
                      </div>

                      {/* Bottom Diamond Rank Crest */}
                      <span
                        aria-hidden="true"
                        className="z-20 -mt-5 flex h-8 w-8 items-center justify-center"
                      >
                        <span className="h-6 w-6 val-diamond border-2 border-[#E8C362] bg-[#0B1117] flex items-center justify-center">
                          <Crosshair className="h-3 w-3 -rotate-45 text-[#E8C362]" />
                        </span>
                      </span>
                    </button>
                  );
                }

                // Flanking translucent Valorant glass banners
                return (
                  <button
                    key={member.player}
                    type="button"
                    onClick={() =>
                      onOpenMap(activeMap, 'TIMELINE', member.player, lobbyTeam)
                    }
                    className={`val-banner-clip val-banner-glass group relative flex-col items-center justify-between pt-6 sm:pt-8 pb-10 sm:pb-12 px-1.5 sm:px-2 text-center transition-all duration-200 hover:-translate-y-1.5 ${
                      isOuter
                        ? 'hidden md:flex h-[325px] w-[124px] lg:w-[132px] opacity-85 hover:opacity-100'
                        : isInner
                        ? 'flex h-[280px] w-[86px] sm:h-[365px] sm:w-[144px]'
                        : 'flex h-[340px] w-[132px]'
                    }`}
                    title={`Inspect ${member.player} (${member.agent}) on Timeline`}
                  >
                    <span className="font-mono text-[9.5px] uppercase tracking-widest text-[#8B9BB4] group-hover:text-[#1EE0B2]">
                      {member.role}
                    </span>

                    {/* Center Stylized Agent Emblem matching the "+" focal point */}
                    <div className="flex flex-col items-center">
                      <div
                        className="flex h-12 w-12 items-center justify-center font-display text-lg font-extrabold text-[#0B1219] shadow-lg transition-transform duration-200 group-hover:scale-110"
                        style={{ backgroundColor: getAgentColor(member.agent) }}
                      >
                        {getAgentInitials(member.agent)}
                      </div>
                      <span className="mt-3 flex h-6 w-6 items-center justify-center border border-[#ECE8E1]/25 text-[#ECE8E1]/70 transition-colors group-hover:border-[#1EE0B2] group-hover:text-[#1EE0B2]">
                        <Plus className="h-3.5 w-3.5" />
                      </span>
                    </div>

                    <div className="w-full">
                      <div className="truncate font-display text-lg font-bold uppercase tracking-[0.05em] text-[#ECE8E1] leading-tight">
                        {member.player}
                      </div>
                      <div className="font-mono text-[9.5px] uppercase text-[#8B9BB4]">
                        {member.agent}
                      </div>
                      <div className="mt-1 font-mono text-[9.5px] text-[#1EE0B2] tabular-nums">
                        {member.util} util · {member.kills}K
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Iconic Double-Framed Coral Red CTA (matches FIND MATCH) */}
            <div className="flex flex-col items-center gap-2 pt-2">
              <button
                type="button"
                onClick={() => onOpenMap(activeMap, 'TIMELINE', 'All', lobbyTeam)}
                className="val-find-frame cursor-pointer"
              >
                <span className="val-find-btn flex min-w-[230px] items-center justify-center gap-2 px-10 py-2.5 font-display text-xl font-extrabold uppercase tracking-[0.14em] text-white">
                  Launch Timeline
                </span>
              </button>
              <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#8B9BB4]">
                {getTeamDisplayName(lobbyTeam)} · {activeMap} · {activeSide}
              </span>
            </div>
          </div>

          {/* RIGHT COMPACT CONTEXT COLUMN: Map Pool Rotator + Latest GRID Match */}
          <div className="flex flex-col gap-3 lg:w-[244px] lg:shrink-0 lg:justify-center">
            {/* Interactive Map Pool Rotator Card */}
            <div className="border border-[#ECE8E1]/18 bg-[#0E1722]/90 p-3">
              <div className="flex items-center justify-between">
                <span className="font-display text-base font-extrabold uppercase tracking-[0.06em] text-[#ECE8E1]">
                  Map Pool: {activeMap}
                </span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => cycleMap(-1)}
                    aria-label="Previous map"
                    className="p-0.5 text-[#8B9BB4] hover:text-white"
                  >
                    <ChevronLeft className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => cycleMap(1)}
                    aria-label="Next map"
                    className="p-0.5 text-[#8B9BB4] hover:text-white"
                  >
                    <ChevronRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              <div className="mt-2 flex items-center gap-3">
                <div className="h-16 w-16 shrink-0 border border-[#ECE8E1]/10 bg-[#080D14] p-1">
                  <MiniMapBlueprint mapId={activeMap} />
                </div>
                <div className="space-y-1 font-mono text-[10.5px] tabular-nums">
                  <div className="text-[#8B9BB4]">
                    {activeSide === 'Defense' ? 'Def WR:' : 'Atk WR:'}{' '}
                    <span className="font-bold text-[#1EE0B2]">
                      {lobbyAnalytics.overallWinRatePct}%
                    </span>
                  </div>
                  <div className="text-[#8B9BB4]">
                    Op Pick:{' '}
                    <span className="font-bold text-[#E8C362]">
                      {lobbyAnalytics.operatorStats.fullBuyPickRatePct}%
                    </span>
                  </div>
                  <div className="text-[#8B9BB4]">
                    Rounds:{' '}
                    <span className="font-bold text-[#ECE8E1]">
                      {lobbyAnalytics.rounds.length}
                    </span>
                  </div>
                </div>
              </div>

              <div className="mt-2.5 flex items-center justify-between gap-2 border-t border-[#ECE8E1]/10 pt-2">
                <div className="inline-flex border border-[#ECE8E1]/15 bg-[#080D14]">
                  <button
                    type="button"
                    aria-pressed={poolScope === 'Active'}
                    onClick={() => {
                      setPoolScope('Active');
                      if (!isActivePool(activeMap)) {
                        onSelectLobbyContext({ map: ACTIVE_POOL_MAPS[0] });
                      }
                    }}
                    className={`px-2 py-0.5 font-mono text-[9.5px] uppercase transition-colors ${
                      poolScope === 'Active' ? 'bg-[#1EE0B2] font-bold text-[#0B131B]' : 'text-[#8B9BB4] hover:text-white'
                    }`}
                  >
                    Active ({ACTIVE_POOL_MAPS.length})
                  </button>
                  <button
                    type="button"
                    aria-pressed={poolScope === 'All'}
                    onClick={() => setPoolScope('All')}
                    className={`px-2 py-0.5 font-mono text-[9.5px] uppercase transition-colors ${
                      poolScope === 'All' ? 'bg-[#ECE8E1] font-bold text-[#0B131B]' : 'text-[#8B9BB4] hover:text-white'
                    }`}
                  >
                    All ({ALL_MAPS.length})
                  </button>
                </div>
                <span className="font-mono text-[10px] text-[#8B9BB4] tabular-nums">
                  {activePoolIndex >= 0 ? activePoolIndex + 1 : 1} / {poolMaps.length}
                </span>
              </div>
            </div>

            {/* Bottom Latest Match Card (mirrors PATCH NOTES) */}
            {lobbyMatch && (
              <button
                type="button"
                onClick={() => onOpenMatch(lobbyMatch, 'TIMELINE')}
                className="flex items-center justify-between gap-2 border border-[#ECE8E1]/18 bg-[#0E1722]/90 px-3 py-2.5 text-left transition-colors hover:border-[#1EE0B2]"
              >
                <div className="min-w-0">
                  <div className="font-display text-sm font-extrabold uppercase tracking-[0.06em] text-[#ECE8E1]">
                    Latest GRID Log
                  </div>
                  <div className="truncate font-mono text-[10px] text-[#8B9BB4]">
                    {lobbyMatch.matchId} · {lobbyMatch.score}
                  </div>
                </div>
                <ArrowRight className="h-4 w-4 shrink-0 text-[#1EE0B2]" />
              </button>
            )}
          </div>

          {/* FAR-RIGHT VERTICAL TEAM SWITCHER STRIP — mirrors social avatar column */}
          <div className="flex flex-row items-center justify-center gap-2 border-t border-[#ECE8E1]/10 pt-3 lg:w-[54px] lg:shrink-0 lg:flex-col lg:justify-start lg:border-l lg:border-t-0 lg:pl-3 lg:pt-2">
            <span
              className="hidden h-9 w-9 items-center justify-center bg-[#15222F] text-[#ECE8E1]/80 lg:flex"
              title="Switch Scouted Team"
            >
              <Users className="h-4 w-4" />
            </span>

            {teams.map((t) => {
              const active = t === lobbyTeam;
              const accent = TEAM_COLORS[t] ?? '#1EE0B2';
              return (
                <button
                  key={t}
                  type="button"
                  onClick={() => onSelectLobbyContext({ team: t })}
                  aria-pressed={active}
                  title={`Scout ${t}`}
                  className={`relative flex h-10 w-10 items-center justify-center border font-display text-xs font-extrabold tracking-wider transition-all ${
                    active
                      ? 'border-[#1EE0B2] bg-[#1EE0B2]/20 text-white scale-105 shadow-[0_0_14px_rgba(30,224,178,0.35)]'
                      : 'border-[#ECE8E1]/18 bg-[#0E1620] text-[#8B9BB4] hover:border-[#ECE8E1]/50 hover:text-white'
                  }`}
                >
                  <span
                    className="absolute inset-x-0 top-0 h-0.5"
                    style={{ backgroundColor: accent }}
                    aria-hidden="true"
                  />
                  {getTeamShortCode(t)}
                </button>
              );
            })}

            <button
              type="button"
              onClick={onOpenUpload}
              title="Upload custom GRID match log"
              aria-label="Upload custom GRID match log"
              className="flex h-10 w-10 items-center justify-center border border-dashed border-[#ECE8E1]/30 bg-[#0E1620]/60 text-[#ECE8E1]/75 transition-colors hover:border-[#1EE0B2] hover:text-[#1EE0B2]"
            >
              <Plus className="h-4 w-4" />
            </button>
          </div>
        </div>
      </section>

      {/* BELOW-THE-FOLD: FULL SCOUTED MATCH ARCHIVE */}
      <section
        id="match-archive"
        aria-label="Scouted Match Archive"
        className="val-backdrop mx-auto w-full max-w-[1480px] px-4 py-8 sm:px-6"
      >
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-2xl font-bold uppercase tracking-[0.07em] text-[#ECE8E1]">
              Scouted Match Archive
            </h2>
            <p className="font-mono text-[10px] uppercase tracking-wider text-[#8B9BB4]">
              Click any GRID match row to open full Match Details &amp; Timeline
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Filter matches by map"
              value={archiveMapFilter}
              onChange={(e) => setArchiveMapFilter(e.target.value as 'All' | 'Active Pool' | 'Classic' | MapId)}
              className="h-[28px] border border-[#1EE0B2]/35 bg-[#0F1923] px-2 font-mono text-[11px] text-[#ECE8E1]"
            >
              <option value="All">All Maps ({ALL_MAPS.length})</option>
              <option value="Active Pool">Active Pool Only ({ACTIVE_POOL_MAPS.length})</option>
              <option value="Classic">Classic Maps Only ({CLASSIC_MAPS.length})</option>
              <optgroup label={`Active Competitive Pool (${ACTIVE_POOL_MAPS.length})`}>
                {ACTIVE_POOL_MAPS.map((mId) => (
                  <option key={mId} value={mId}>
                    {mId}
                  </option>
                ))}
              </optgroup>
              <optgroup label={`Classic / Out of Rotation (${CLASSIC_MAPS.length})`}>
                {CLASSIC_MAPS.map((mId) => (
                  <option key={mId} value={mId}>
                    {mId}
                  </option>
                ))}
              </optgroup>
            </select>

            <select
              aria-label="Filter matches by team"
              value={archiveTeamFilter}
              onChange={(e) => setArchiveTeamFilter(e.target.value)}
              className="h-[28px] border border-[#ECE8E1]/15 bg-[#0F1923] px-2 font-mono text-[11px] text-[#ECE8E1]"
            >
              <option value="All">All Teams</option>
              {teams.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="overflow-x-auto border border-[#ECE8E1]/12 bg-[#15222F]/45">
          <table className="w-full min-w-[700px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-[#ECE8E1]/12 bg-[#0B131B]/70 font-mono text-[10px] uppercase tracking-wider text-[#8B9BB4]">
                <th className="py-2.5 px-3">Map</th>
                <th className="py-2.5 px-3">Scouted Team vs. Opponent</th>
                <th className="py-2.5 px-3">Event / Date</th>
                <th className="py-2.5 px-3 text-center">Score</th>
                <th className="py-2.5 px-3 text-right">Full Buy Op</th>
                <th className="py-2.5 px-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#ECE8E1]/8">
              {filteredMatches.map((m) => {
                const opPct = getMatchOpRate(m);
                const [leftScore, rightScore] = m.score.split(/\s*[–—-]\s*/).map((s) => s.trim());
                return (
                  <tr
                    key={m.matchId}
                    onClick={() => onOpenMatch(m, 'TIMELINE')}
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        onOpenMatch(m, 'TIMELINE');
                      }
                    }}
                    className="cursor-pointer transition-colors hover:bg-[#1EE0B2]/10"
                  >
                    <td className="py-2.5 px-3">
                      <div className="flex items-center gap-1.5">
                        <span className="font-display text-sm font-bold uppercase tracking-wider text-[#1EE0B2]">
                          {m.map}
                        </span>
                        <span
                          className={`px-1 py-0.5 font-mono text-[8.5px] uppercase tracking-wider border ${
                            isActivePool(m.map)
                              ? 'border-[#1EE0B2]/35 text-[#1EE0B2]/90'
                              : 'border-[#E8C362]/35 text-[#E8C362]/90'
                          }`}
                        >
                          {isActivePool(m.map) ? 'Active' : 'Classic'}
                        </span>
                        {m.isCustomUpload && (
                          <span className="border border-[#E8C362]/50 bg-[#E8C362]/10 px-1 py-0.5 font-mono text-[8.5px] uppercase text-[#E8C362]">
                            Uploaded
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="py-2.5 px-3">
                      <div className="font-semibold text-[#ECE8E1]">
                        {getTeamDisplayName(m.team)}{' '}
                        <span className="font-normal text-[#8B9BB4]">
                          vs. {getTeamDisplayName(m.opponent)}
                        </span>
                      </div>
                      <div className="font-mono text-[9.5px] text-[#8B9BB4]">{m.matchId}</div>
                    </td>
                    <td className="py-2.5 px-3 font-mono text-[10.5px] text-[#8B9BB4]">
                      <div className="text-[#ECE8E1]/85">{m.event}</div>
                      <div>{m.date}</div>
                    </td>
                    <td className="py-2.5 px-3 text-center font-mono text-xs font-bold tabular-nums whitespace-nowrap">
                      <span className="text-[#1EE0B2]">{leftScore ?? m.score}</span>
                      {rightScore && (
                        <>
                          <span className="mx-1 text-[#8B9BB4]">–</span>
                          <span className="text-[#FF4655]">{rightScore}</span>
                        </>
                      )}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono text-xs font-bold text-[#E8C362] tabular-nums">
                      {opPct}%
                    </td>
                    <td className="py-2.5 px-3 text-right">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onOpenMatch(m, 'TIMELINE');
                        }}
                        className="inline-flex items-center gap-1 border border-[#1EE0B2]/45 bg-[#1EE0B2]/10 px-2.5 py-1 font-display text-xs font-bold uppercase tracking-wider text-[#1EE0B2] hover:bg-[#1EE0B2] hover:text-[#0B131B] transition-colors"
                      >
                        Inspect
                        <ArrowRight className="h-3 w-3" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
