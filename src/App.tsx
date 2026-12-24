import { useEffect, useMemo, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { SAMPLE_GRID_MATCHES } from './data/sampleMatches';
import { FilterState, GridMatch, GridRound, LayerVisibility, Side } from './types/grid';
import { computeAnalytics, getAvailablePlayers, getAvailableTeams } from './utils/analytics';
import { ValorantTopBar } from './components/ValorantTopBar';
import { ValorantRoundStrip } from './components/ValorantRoundStrip';
import { ValorantHomeView } from './components/ValorantHomeView';
import { ValorantSplashView } from './components/ValorantSplashView';
import { ValorantTimelineView } from './components/ValorantTimelineView';
import { AntiStratView, PerformanceView, ScoreboardView } from './components/ValorantSubViews';
import { UploadModal } from './components/UploadModal';
import { CoachBriefModal } from './components/CoachBriefModal';
import { ALL_MAPS } from './data/maps';
import { MapId } from './types/grid';

const STORAGE_KEY = 'antistrat_custom_matches_v1';

type MatchViewTab = 'SCOREBOARD' | 'PERFORMANCE' | 'ANTI-STRAT' | 'TIMELINE';
type NavTab = 'SPLASH' | 'HOME' | MatchViewTab;

function getInitialTab(): NavTab {
  if (typeof window === 'undefined') return 'SPLASH';
  try {
    const params = new URLSearchParams(window.location.search);
    if (params.get('autostart') === '1') return 'HOME';
  } catch {
    // Ignore malformed query string
  }
  return 'SPLASH';
}

const NAV_TABS: Array<{ id: MatchViewTab; label: string }> = [
  { id: 'SCOREBOARD', label: 'Scoreboard' },
  { id: 'PERFORMANCE', label: 'Performance' },
  { id: 'ANTI-STRAT', label: 'Anti-Strat' },
  { id: 'TIMELINE', label: 'Timeline' },
];

const DEFAULT_FILTERS: FilterState = {
  map: 'Haven',
  side: 'Defense',
  buyType: 'All',
  team: 'Opponent A (Sentinels)',
  player: 'All',
};

function loadSavedCustomMatches(): GridMatch[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export default function App() {
  const [customMatches, setCustomMatches] = useState<GridMatch[]>(() => loadSavedCustomMatches());
  const [filters, setFilters] = useState<FilterState>(DEFAULT_FILTERS);
  const [activeTab, setActiveTab] = useState<NavTab>(() => getInitialTab());
  const [layers, setLayers] = useState<LayerVisibility>({
    utility: true,
    opSightlines: true,
    killDeathVectors: true,
    gapZones: true,
  });

  // Round clock starts at 1:18 (78s) so initial paint immediately showcases live utility & duels
  const [clockSec, setClockSec] = useState<number>(78);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [speed, setSpeed] = useState<1 | 2>(1);
  const [highlightedRoundId, setHighlightedRoundId] = useState<string | null>(null);

  const [uploadOpen, setUploadOpen] = useState(false);
  const [briefOpen, setBriefOpen] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(customMatches));
    } catch {
      // Ignore storage quota restrictions
    }
  }, [customMatches]);

  const allMatches = useMemo(
    () => [...SAMPLE_GRID_MATCHES, ...customMatches],
    [customMatches]
  );

  const totalRounds = useMemo(
    () => allMatches.reduce((sum, match) => sum + match.rounds.length, 0),
    [allMatches]
  );

  const teams = useMemo(() => getAvailableTeams(allMatches), [allMatches]);
  const players = useMemo(
    () => getAvailablePlayers(allMatches, filters.map, filters.team),
    [allMatches, filters.map, filters.team]
  );

  // Full analytics for the active Map + Side + Buy + Team + Player
  const analytics = useMemo(() => computeAnalytics(allMatches, filters), [allMatches, filters]);

  // All rounds from the active match context (both Defense & Attack halves) for the Valorant Round Bar Strip
  const activeMatchContext = useMemo(() => {
    const match = allMatches.find(
      (m) => m.map === filters.map && (filters.team === 'All' || m.team === filters.team)
    );
    return match ?? allMatches[0];
  }, [allMatches, filters.map, filters.team]);

  const stripRounds = useMemo(() => {
    const rounds = activeMatchContext?.rounds ?? [];
    const byBuy =
      filters.buyType === 'All' ? rounds : rounds.filter((r) => r.buyType === filters.buyType);
    return {
      defense: byBuy.filter((r) => r.side === 'Defense'),
      attack: byBuy.filter((r) => r.side === 'Attack'),
    };
  }, [activeMatchContext, filters.buyType]);

  const focusedRound: GridRound | null = useMemo(() => {
    if (!highlightedRoundId) return null;
    return (
      analytics.rounds.find((r) => r.roundId === highlightedRoundId) ??
      activeMatchContext?.rounds.find((r) => r.roundId === highlightedRoundId) ??
      null
    );
  }, [highlightedRoundId, analytics.rounds, activeMatchContext]);

  const winsCount = useMemo(
    () => analytics.rounds.filter((r) => r.won).length,
    [analytics.rounds]
  );
  const lossesCount = analytics.rounds.length - winsCount;

  // Playback timer loop (1:40 -> 0:00)
  useEffect(() => {
    if (!isPlaying) return;
    const intervalMs = speed === 2 ? 250 : 500;
    const timer = window.setInterval(() => {
      setClockSec((prev) => {
        if (prev <= 0) {
          setIsPlaying(false);
          return 0;
        }
        return prev - 1;
      });
    }, intervalMs);
    return () => window.clearInterval(timer);
  }, [isPlaying, speed]);

  const handleFilterChange = (next: Partial<FilterState>) => {
    setFilters((prev) => ({ ...prev, ...next }));
    setHighlightedRoundId(null);
  };

  const handleResetFilters = () => {
    setFilters(DEFAULT_FILTERS);
    setHighlightedRoundId(null);
    setClockSec(78);
    setIsPlaying(false);
  };

  const handleSelectRoundFromStrip = (round: GridRound) => {
    setIsPlaying(false);
    setFilters((prev) => ({ ...prev, side: round.side }));
    setHighlightedRoundId(round.roundId);
    setClockSec(round.firstContactTimestamp);
    setActiveTab('TIMELINE');
  };

  const handleSelectAllSide = (side: Side) => {
    setHighlightedRoundId(null);
    setFilters((prev) => ({ ...prev, side }));
  };

  const handleJumpToRoundAndTimeline = (roundId: string, jumpToSec: number) => {
    setIsPlaying(false);
    setHighlightedRoundId(roundId);
    setClockSec(Math.max(0, Math.min(100, jumpToSec)));
    setActiveTab('TIMELINE');
  };

  const handleJumpToClockOnTimeline = (sec: number) => {
    setIsPlaying(false);
    setClockSec(Math.max(0, Math.min(100, sec)));
    setActiveTab('TIMELINE');
  };

  const handleOpenMatch = (match: GridMatch, targetTab: MatchViewTab = 'TIMELINE') => {
    setIsPlaying(false);
    setFilters({
      map: match.map,
      side: 'Defense',
      buyType: 'All',
      team: match.team,
      player: 'All',
    });
    setHighlightedRoundId(null);
    setClockSec(78);
    setActiveTab(targetTab);
  };

  const handleOpenMap = (
    mapId: MapId,
    targetTab: MatchViewTab = 'TIMELINE',
    player: string = 'All',
    team?: string
  ) => {
    setIsPlaying(false);
    setFilters((prev) => ({
      ...prev,
      map: mapId,
      team: team ?? prev.team,
      player,
    }));
    setHighlightedRoundId(null);
    setClockSec(78);
    setActiveTab(targetTab);
  };

  const handleSelectLobbyContext = (ctx: { map?: MapId; team?: string; side?: Side }) => {
    setFilters((prev) => ({
      ...prev,
      ...(ctx.map ? { map: ctx.map } : {}),
      ...(ctx.team ? { team: ctx.team } : {}),
      ...(ctx.side ? { side: ctx.side } : {}),
      player: 'All',
    }));
    setHighlightedRoundId(null);
  };

  const handleToggleLayer = (key: keyof LayerVisibility) => {
    setLayers((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleTogglePlay = () => {
    if (!isPlaying && clockSec <= 0) setClockSec(100);
    setIsPlaying((p) => !p);
  };

  const handleAddMatches = (matches: GridMatch[]) => {
    setCustomMatches((prev) => [...prev, ...matches]);
    const first = matches[0];
    if (first) {
      setIsPlaying(false);
      setFilters((prev) => ({
        ...prev,
        map: first.map,
        team: first.team,
        buyType: 'All',
        player: 'All',
      }));
      setHighlightedRoundId(null);
      setClockSec(78);
    }
  };

  const handleRemoveCustomMatch = (matchId: string) => {
    setCustomMatches((prev) => prev.filter((m) => m.matchId !== matchId));
  };

  if (activeTab === 'SPLASH') {
    return (
      <ValorantSplashView
        totalMatches={allMatches.length}
        totalRounds={totalRounds}
        mapsCount={ALL_MAPS.length}
        onEnterLobby={() => setActiveTab('HOME')}
        onLaunchTimeline={() => {
          setIsPlaying(false);
          setActiveTab('TIMELINE');
        }}
      />
    );
  }

  return (
    <div className="val-backdrop min-h-screen text-[#ECE8E1] flex flex-col">
      <ValorantTopBar
        isHome={activeTab === 'HOME'}
        filters={filters}
        teams={teams}
        players={players}
        totalLoadedMatches={allMatches.length}
        winsCount={winsCount}
        lossesCount={lossesCount}
        eventLabel={activeMatchContext?.event ?? 'VCT AMERICAS 2026'}
        dateLabel={activeMatchContext?.date ?? '2026-12-23'}
        onChange={handleFilterChange}
        onGoHome={() => {
          setIsPlaying(false);
          setActiveTab('HOME');
        }}
        onSelectSection={(tab) => setActiveTab(tab)}
        onOpenUpload={() => setUploadOpen(true)}
        onOpenBrief={() => setBriefOpen(true)}
      />

      {activeTab === 'HOME' ? (
        <main className="no-print flex-1">
          <ValorantHomeView
            allMatches={allMatches}
            teams={teams}
            activeMap={filters.map}
            activeTeam={filters.team}
            activeSide={filters.side}
            onSelectLobbyContext={handleSelectLobbyContext}
            onOpenMatch={handleOpenMatch}
            onOpenMap={handleOpenMap}
            onOpenUpload={() => setUploadOpen(true)}
          />
        </main>
      ) : (
        /* Match Details Infrastructure: Left Vertical Valorant Nav Rail + Right Content Canvas */
        <div className="no-print mx-auto flex w-full max-w-[1480px] flex-1 flex-col gap-4 px-4 pb-8 sm:px-6 lg:flex-row lg:gap-7">
          {/* Left Navigation Rail — exact Valorant Match Details sidebar */}
          <nav
            aria-label="Scouting sections"
            className="flex gap-1 overflow-x-auto border-b border-[#ECE8E1]/10 pb-2 lg:w-[196px] lg:shrink-0 lg:flex-col lg:border-b-0 lg:pb-0 lg:pt-6"
          >
            {NAV_TABS.map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  aria-current={active ? 'page' : undefined}
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-4 py-2.5 text-left font-display text-[17px] font-bold tracking-[0.09em] uppercase transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'val-nav-active'
                      : 'text-[#ECE8E1]/70 hover:bg-[#ECE8E1]/5 hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}

            {/* Subtle Side & Scope indicator at bottom of desktop sidebar */}
            <div className="mt-8 hidden border-t border-[#ECE8E1]/10 pt-4 px-4 lg:block">
              <div className="font-mono text-[9.5px] uppercase tracking-wider text-[#8B9BB4]">
                Active Scope
              </div>
              <div className="mt-1 font-display text-sm font-bold uppercase tracking-wider text-[#1EE0B2]">
                {filters.map} · {filters.side}
              </div>
              <div className="mt-0.5 font-mono text-[10px] text-[#8B9BB4]">
                {analytics.matchesCount} {analytics.matchesCount === 1 ? 'match' : 'matches'} ·{' '}
                {analytics.rounds.length} {analytics.rounds.length === 1 ? 'round' : 'rounds'}
              </div>
              {focusedRound && (
                <button
                  type="button"
                  onClick={() => setHighlightedRoundId(null)}
                  className="mt-2.5 border border-[#1EE0B2]/45 bg-[#1EE0B2]/10 px-2 py-1 font-mono text-[10px] font-semibold uppercase text-[#1EE0B2] hover:bg-[#1EE0B2]/20"
                >
                  Clear Round Focus
                </button>
              )}
            </div>
          </nav>

          {/* Right Main Content Column */}
          <main className="min-w-0 flex-1">
            {/* Round-by-Round Economy Bar Strip — shown ONLY on the Timeline tab */}
            {activeTab === 'TIMELINE' && (
              <ValorantRoundStrip
                defenseRounds={stripRounds.defense}
                attackRounds={stripRounds.attack}
                activeSide={filters.side}
                selectedRoundId={highlightedRoundId}
                onSelectAll={handleSelectAllSide}
                onSelectRound={handleSelectRoundFromStrip}
              />
            )}

          {analytics.rounds.length === 0 ? (
            <div className="mt-6 flex flex-col items-center justify-center border border-[#ECE8E1]/12 bg-[#15222F]/60 px-6 py-16 text-center">
              <h2 className="font-display text-2xl font-bold uppercase tracking-wide text-[#ECE8E1]">
                No Rounds Match Filter Slice
              </h2>
              <p className="mt-1.5 max-w-md text-xs text-[#8B9BB4]">
                Try broadening Buy Type, switching sides, or clearing the player filter to view telemetry on {filters.map}.
              </p>
              <button
                type="button"
                onClick={handleResetFilters}
                className="mt-4 inline-flex items-center gap-2 bg-[#1EE0B2] px-4 py-2 font-display text-sm font-bold uppercase tracking-wider text-[#0B131B] hover:bg-[#3CEBC3]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset Filters
              </button>
            </div>
          ) : activeTab === 'TIMELINE' ? (
            <ValorantTimelineView
              filters={filters}
              analytics={analytics}
              allMatches={allMatches}
              focusedRound={focusedRound}
              clockSec={clockSec}
              isPlaying={isPlaying}
              speed={speed}
              layers={layers}
              onClockChange={(sec) => {
                setIsPlaying(false);
                setClockSec(sec);
              }}
              onTogglePlay={handleTogglePlay}
              onToggleSpeed={() => setSpeed((s) => (s === 1 ? 2 : 1))}
              onResetClock={() => {
                setIsPlaying(false);
                setClockSec(100);
              }}
              onToggleLayer={handleToggleLayer}
              onOpenAntiStrat={() => setActiveTab('ANTI-STRAT')}
            />
          ) : activeTab === 'SCOREBOARD' ? (
            <ScoreboardView
              analytics={analytics}
              allMatches={allMatches}
              filters={filters}
              onInspectRound={handleJumpToRoundAndTimeline}
            />
          ) : activeTab === 'PERFORMANCE' ? (
            <PerformanceView
              analytics={analytics}
              clockSec={clockSec}
              onJumpToTime={handleJumpToClockOnTimeline}
            />
          ) : (
            <AntiStratView
              analytics={analytics}
              highlightedRoundId={highlightedRoundId}
              onSelectRoundId={handleJumpToRoundAndTimeline}
            />
            )}
          </main>
        </div>
      )}

      <footer className="no-print border-t border-[#ECE8E1]/8 bg-[#0B131B]/50">
        <div className="mx-auto flex max-w-[1480px] flex-wrap items-center justify-between gap-2 px-4 py-2.5 font-mono text-[10px] uppercase tracking-wider text-[#8B9BB4] sm:px-6">
          <span>AntiStrat.gg · Cloud9 x JetBrains Hackathon 2026</span>
          <span>100% Client-Side · GRID Telemetry Engine</span>
        </div>
      </footer>

      <UploadModal
        isOpen={uploadOpen}
        activeMap={filters.map}
        customMatches={customMatches}
        onClose={() => setUploadOpen(false)}
        onAddMatches={handleAddMatches}
        onRemoveCustomMatch={handleRemoveCustomMatch}
      />

      <CoachBriefModal
        isOpen={briefOpen}
        analytics={analytics}
        filters={filters}
        onClose={() => setBriefOpen(false)}
      />
    </div>
  );
}
