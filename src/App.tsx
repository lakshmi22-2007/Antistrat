import { useEffect, useMemo, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { SAMPLE_GRID_MATCHES } from './data/sampleMatches';
import { DefaultSetupRow, FilterState, GridMatch, LayerVisibility } from './types/grid';
import { computeAnalytics, getAvailablePlayers, getAvailableTeams } from './utils/analytics';
import { Header } from './components/Header';
import { FilterBar } from './components/FilterBar';
import { MinimapWorkspace } from './components/MinimapWorkspace';
import { RightPanel } from './components/RightPanel';
import { BottomAnalytics } from './components/BottomAnalytics';
import { UploadModal } from './components/UploadModal';
import { CoachBriefModal } from './components/CoachBriefModal';

const STORAGE_KEY = 'antistrat_custom_matches_v1';

const DEFAULT_FILTERS: FilterState = {
  map: 'Ascent',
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
  const [layers, setLayers] = useState<LayerVisibility>({
    utility: true,
    opSightlines: true,
    killDeathVectors: true,
    gapZones: true,
  });

  // Round clock starts at 1:18 (78s) so initial paint immediately displays rich utility + Op overlays
  const [clockSec, setClockSec] = useState<number>(78);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [speed, setSpeed] = useState<1 | 2>(1);
  const [highlightedRoundId, setHighlightedRoundId] = useState<string | null>(null);

  const [uploadOpen, setUploadOpen] = useState(false);
  const [briefOpen, setBriefOpen] = useState(false);

  // Persist custom uploaded matches to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(customMatches));
    } catch {
      // Ignore quota errors in restricted browsing contexts
    }
  }, [customMatches]);

  // Combined live dataset
  const allMatches = useMemo(
    () => [...SAMPLE_GRID_MATCHES, ...customMatches],
    [customMatches]
  );

  const teams = useMemo(() => getAvailableTeams(allMatches), [allMatches]);
  const players = useMemo(
    () => getAvailablePlayers(allMatches, filters.map, filters.team),
    [allMatches, filters.map, filters.team]
  );

  const analytics = useMemo(() => computeAnalytics(allMatches, filters), [allMatches, filters]);

  // Playback loop for the round-clock scrubber (1:40 -> 0:00)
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

  // Clear round focus if filtered out
  useEffect(() => {
    if (
      highlightedRoundId &&
      !analytics.rounds.some((r) => r.roundId === highlightedRoundId)
    ) {
      setHighlightedRoundId(null);
    }
  }, [analytics.rounds, highlightedRoundId]);

  const handleFilterChange = (next: Partial<FilterState>) => {
    setFilters((prev) => ({ ...prev, ...next }));
  };

  const handleResetFilters = () => {
    setFilters(DEFAULT_FILTERS);
    setHighlightedRoundId(null);
  };

  const handleToggleLayer = (key: keyof LayerVisibility) => {
    setLayers((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleTogglePlay = () => {
    if (!isPlaying && clockSec <= 0) {
      setClockSec(100);
    }
    setIsPlaying((p) => !p);
  };

  const handleSelectRoundId = (roundId: string, jumpToSec: number) => {
    setIsPlaying(false);
    setHighlightedRoundId((prev) => (prev === roundId ? null : roundId));
    setClockSec(Math.max(0, Math.min(100, jumpToSec)));
  };

  const handleSelectSetup = (setup: DefaultSetupRow) => {
    const firstRid = setup.sampleRoundIds[0];
    if (!firstRid) return;
    setIsPlaying(false);
    setHighlightedRoundId(firstRid);
    setClockSec(Math.max(0, Math.min(100, setup.avgCastSec)));
  };

  const handleAddMatches = (matches: GridMatch[]) => {
    setCustomMatches((prev) => [...prev, ...matches]);
  };

  const handleRemoveCustomMatch = (matchId: string) => {
    setCustomMatches((prev) => prev.filter((m) => m.matchId !== matchId));
  };

  return (
    <div className="min-h-screen bg-[#0B0F17] text-slate-100 flex flex-col">
      <Header
        onOpenUpload={() => setUploadOpen(true)}
        onOpenBrief={() => setBriefOpen(true)}
      />

      <FilterBar
        filters={filters}
        teams={teams}
        players={players}
        matchesCount={analytics.matchesCount}
        roundsCount={analytics.rounds.length}
        totalLoadedMatches={allMatches.length}
        onChange={handleFilterChange}
        onReset={handleResetFilters}
      />

      <main className="no-print mx-auto w-full max-w-[1480px] flex-1 space-y-4 px-4 py-4 sm:px-6">
        {analytics.rounds.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-xl border border-slate-800 bg-[#111827] px-6 py-16 text-center">
            <h2 className="text-base font-bold text-white">No rounds match this filter slice</h2>
            <p className="mt-1.5 max-w-md text-xs text-slate-400">
              Try widening your Buy Type, switching Side, or selecting &ldquo;All Players&rdquo; to inspect
              utility timings and Operator threats for {filters.map}.
            </p>
            <button
              type="button"
              onClick={handleResetFilters}
              className="mt-4 inline-flex items-center gap-2 rounded-lg bg-[#00AEEF] px-4 py-2 text-xs font-bold text-[#07111C] hover:bg-[#22BEF7]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset Filters
            </button>
          </div>
        ) : (
          <>
            {/* Hero Split: Left 65% Minimap / Right 35% Operator Profiler & Vulnerable Windows */}
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,65%)_minmax(0,35%)] items-stretch">
              <MinimapWorkspace
                mapId={filters.map}
                rounds={analytics.rounds}
                utilityClusters={analytics.utilityClusters}
                operatorStats={analytics.operatorStats}
                vulnerableWindows={analytics.vulnerableWindows}
                clockSec={clockSec}
                isPlaying={isPlaying}
                speed={speed}
                layers={layers}
                highlightedRoundId={highlightedRoundId}
                playerFilter={filters.player}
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
                onClearHighlight={() => setHighlightedRoundId(null)}
              />

              <RightPanel
                operatorStats={analytics.operatorStats}
                vulnerableWindows={analytics.vulnerableWindows}
                overallWinRatePct={analytics.overallWinRatePct}
                highlightedRoundId={highlightedRoundId}
                onSelectRoundId={handleSelectRoundId}
              />
            </div>

            {/* Bottom Strip: Quick Analytics */}
            <BottomAnalytics
              coverageBuckets={analytics.coverageBuckets}
              topSetups={analytics.topSetups}
              clockSec={clockSec}
              onJumpToTime={(sec) => {
                setIsPlaying(false);
                setClockSec(sec);
              }}
              onSelectSetup={handleSelectSetup}
            />
          </>
        )}
      </main>

      <footer className="no-print border-t border-slate-800/70 bg-[#0B0F17]">
        <div className="mx-auto flex max-w-[1480px] flex-wrap items-center justify-between gap-2 px-4 py-3 text-[11px] text-slate-500 sm:px-6">
          <span>AntiStrat.gg · Cloud9 x JetBrains Hackathon 2026 (Category 1 — VAL/GC)</span>
          <span className="font-mono">100% Client-Side · GRID Telemetry Schema</span>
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
