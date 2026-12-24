import { useEffect } from 'react';
import { ArrowRight, Play } from 'lucide-react';

interface ValorantSplashViewProps {
  totalMatches: number;
  totalRounds: number;
  mapsCount: number;
  onEnterLobby: () => void;
  onLaunchTimeline: () => void;
}

/**
 * Full-bleed diagonal solar-amber / matte-obsidian splash screen displayed on first load.
 * References /assets/aistudio/image_5301a319.png directly and masks out third-party marks
 * in native 1200x675 artwork coordinates so AntiStrat.gg owns the brand canvas cleanly.
 */
export function ValorantSplashView({
  totalMatches,
  totalRounds,
  mapsCount,
  onEnterLobby,
  onLaunchTimeline,
}: ValorantSplashViewProps) {
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Enter' || event.key === ' ') {
        const tag = (event.target as HTMLElement | null)?.tagName;
        if (tag === 'BUTTON' || tag === 'A') return;
        event.preventDefault();
        onEnterLobby();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onEnterLobby]);

  return (
    <div
      className="val-splash-canvas relative flex min-h-screen w-full flex-col overflow-hidden text-[#ECE8E1] lg:block lg:h-screen"
      data-testid="splash-screen"
    >
      {/* ── DESKTOP (lg+): Full-bleed 16:9 artwork anchored left with exact SVG masks ── */}
      <div className="pointer-events-none hidden lg:block lg:absolute lg:inset-0 lg:overflow-hidden">
        {/* Styled fallback background sits directly behind the image */}
        <div
          className="relative h-full aspect-[16/9] min-w-full shrink-0"
          style={{
            background:
              'linear-gradient(122deg, #e66316 0%, #f77e1b 32%, #1c1f22 58%, #1c1f22 100%)',
          }}
        >
          <img
            src="/assets/aistudio/image_5301a319.png"
            alt="Tactical agent squad advancing across a solar amber diagonal backdrop"
            referrerPolicy="no-referrer"
            draggable={false}
            className="h-full w-full select-none object-cover object-left"
          />

          {/* Exact 1200x675 coordinate masks cleanly covering baked-in third-party logos */}
          <svg
            viewBox="0 0 1200 675"
            className="pointer-events-none absolute inset-0 h-full w-full"
            aria-hidden="true"
          >
            <defs>
              <radialGradient id="splash-bl-feather" cx="0.34" cy="0.68" r="0.68">
                <stop offset="0%" stopColor="#18120f" stopOpacity="1" />
                <stop offset="68%" stopColor="#1a1411" stopOpacity="0.98" />
                <stop offset="88%" stopColor="#1a1411" stopOpacity="0.52" />
                <stop offset="100%" stopColor="#1a1411" stopOpacity="0" />
              </radialGradient>
              <linearGradient id="splash-seam-amber" x1="1" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#ffbc73" stopOpacity="0.82" />
                <stop offset="52%" stopColor="#f4a259" stopOpacity="0.42" />
                <stop offset="100%" stopColor="#f4a259" stopOpacity="0.08" />
              </linearGradient>
            </defs>

            {/* Right obsidian canvas masking the baked-in right-side mark and wordmark cleanly */}
            <polygon points="926,0 1200,0 1200,675 612,675" fill="#1f2225" />
            {/* Secondary hairline diagonal amber seam echoing the artwork angle */}
            <line
              x1="926"
              y1="0"
              x2="612"
              y2="675"
              stroke="url(#splash-seam-amber)"
              strokeWidth="1.4"
            />
            <line
              x1="954"
              y1="0"
              x2="640"
              y2="675"
              stroke="#f4a259"
              strokeOpacity="0.16"
              strokeWidth="1"
            />

            {/* Top-left crisp charcoal wedge covering the entire reference vertical badge */}
            <polygon points="0,0 144,0 100,202 0,228" fill="#1f2225" />
            <line x1="144" y1="0" x2="100" y2="202" stroke="#f4a259" strokeOpacity="0.28" strokeWidth="1" />

            {/* Bottom-left soft elliptical shadow cleanly blending out only the tiny corner mark */}
            <ellipse cx="42" cy="648" rx="80" ry="46" fill="url(#splash-bl-feather)" />
          </svg>
        </div>

        {/* Continuous matte obsidian right backdrop solely for ultrawide viewports */}
        <div className="absolute inset-y-0 right-0 hidden w-[26%] bg-[#1f2225] 2xl:block" />
      </div>

      {/* ── Decorative corner dot-grids & fine diagonal amber circuit lines (desktop) ── */}
      <div className="pointer-events-none hidden lg:block">
        {/* Top-right dot matrix */}
        <div className="val-splash-dotgrid absolute right-6 top-0 h-[170px] w-[260px] opacity-65" />
        {/* Bottom-right dot matrix */}
        <div className="val-splash-dotgrid absolute bottom-0 right-0 h-[190px] w-[220px] opacity-55" />

        {/* Hairline diagonal circuit traces */}
        <svg
          viewBox="0 0 600 900"
          className="absolute inset-y-0 right-0 h-full w-[42%] opacity-70"
          preserveAspectRatio="xMaxYMid slice"
          aria-hidden="true"
        >
          <path
            d="M470 0 L355 170 L355 215 L290 310"
            fill="none"
            stroke="#f4a259"
            strokeOpacity="0.38"
            strokeWidth="1.2"
          />
          <circle cx="290" cy="310" r="3" fill="none" stroke="#f4a259" strokeOpacity="0.55" strokeWidth="1" />
          <path
            d="M600 220 L515 340 L515 385"
            fill="none"
            stroke="#f4a259"
            strokeOpacity="0.28"
            strokeWidth="1"
          />
          <path
            d="M600 590 L465 770 L465 900"
            fill="none"
            stroke="#f4a259"
            strokeOpacity="0.3"
            strokeWidth="1"
          />
          <path
            d="M250 900 L335 765 L395 765"
            fill="none"
            stroke="#ece8e1"
            strokeOpacity="0.14"
            strokeWidth="1"
          />
          {/* Floating warm amber square micro-accents */}
          <rect x="442" y="84" width="6" height="6" fill="#f4a259" fillOpacity="0.85" />
          <rect x="536" y="424" width="5" height="5" fill="#f4a259" fillOpacity="0.7" />
          <rect x="330" y="848" width="6" height="6" fill="#f4a259" fillOpacity="0.75" />
          <rect x="196" y="810" width="4" height="4" fill="#ece8e1" fillOpacity="0.45" />
        </svg>

        {/* Top-left vertical editorial badge replacing the reference V25 mark */}
        <div className="absolute left-6 top-6 flex flex-col items-start gap-3">
          <div className="flex flex-col items-center">
            <svg width="24" height="18" viewBox="0 0 28 20" fill="none" aria-hidden="true">
              <path d="M2 2L14 17L10.2 17L2 6.8V2Z" fill="#f4a259" />
              <path d="M26 2L18.4 11.4L14.6 11.4L22.2 2H26Z" fill="#f4a259" />
              <rect x="12.5" y="1.5" width="3" height="3" fill="#ffbc73" />
            </svg>
            <span className="mt-1 font-display text-[28px] font-black leading-none tracking-[0.06em] text-[#f4a259]">
              26
            </span>
          </div>
          <div className="h-px w-5 bg-[#f4a259]/45" />
          <div className="font-mono text-[8.5px] font-semibold uppercase leading-[1.55] tracking-[0.22em] text-[#ece8e1]/75">
            <div>Read</div>
            <div>The</div>
            <div>Timing</div>
          </div>
        </div>

        {/* Top-right vertical season marker */}
        <div className="absolute right-6 top-7 flex flex-col items-center gap-2.5">
          <span className="inline-block h-2.5 w-2.5 border border-[#ece8e1]/55 bg-[#f4a259]/80" />
          <span
            className="font-mono text-[9px] font-semibold uppercase tracking-[0.28em] text-[#ece8e1]/65"
            style={{ writingMode: 'vertical-rl' }}
          >
            SEASON 26 · GRID
          </span>
        </div>
      </div>

      {/* ── MOBILE (< lg): Stacked diagonal orange squad hero on top ── */}
      <div className="relative h-[44vh] min-h-[270px] w-full shrink-0 lg:hidden">
        <div
          className="val-splash-mobile-art relative h-full w-full overflow-hidden"
          style={{
            background:
              'linear-gradient(125deg, #e66316 0%, #f77e1b 52%, #2b1d17 100%)',
          }}
        >
          <img
            src="/assets/aistudio/image_5301a319.png"
            alt="Tactical agent squad advancing across a solar amber diagonal backdrop"
            referrerPolicy="no-referrer"
            draggable={false}
            className="h-full w-full select-none object-cover object-[24%_14%]"
          />
          {/* Compact corner triangle covering reference mark without clipping Brimstone's face */}
          <div
            className="pointer-events-none absolute left-0 top-0 h-20 w-16 bg-[#1f2225]"
            style={{ clipPath: 'polygon(0 0, 100% 0, 0 100%)' }}
          />
          {/* Tight bottom-left feathered shadow covering corner mark */}
          <div
            className="pointer-events-none absolute bottom-0 left-0 h-14 w-20"
            style={{
              background:
                'radial-gradient(ellipse at 18% 82%, #1a1310 0%, rgba(26,19,16,0) 72%)',
            }}
          />
          <div className="absolute left-3.5 top-3 font-display text-base font-black tracking-[0.1em] text-[#f4a259]">
            ’26
          </div>
        </div>
        {/* Crisp diagonal amber accent hairline matching the mobile clip angle */}
        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-0 h-full w-full"
          aria-hidden="true"
        >
          <line x1="0" y1="100" x2="100" y2="82" stroke="#f4a259" strokeOpacity="0.6" strokeWidth="0.6" />
        </svg>
      </div>

      {/* ── MAIN BRAND & ENTRY CANVAS (Right on desktop, bottom on mobile) ── */}
      <main className="val-splash-enter relative z-10 flex flex-1 flex-col items-center justify-center px-6 pb-10 pt-6 lg:ml-auto lg:h-full lg:w-[36%] lg:min-w-[390px] lg:max-w-[520px] lg:justify-end lg:pb-[13vh] lg:pl-2 lg:pr-10 lg:pt-12">
        {/* Fine corner dot-grid on mobile bottom panel */}
        <div className="val-splash-dotgrid pointer-events-none absolute bottom-0 right-0 h-28 w-36 opacity-45 lg:hidden" />

        <div className="flex w-full max-w-[360px] flex-col items-center text-center">
          {/* Geometric AntiStrat Emblem in Solar Amber-Peach */}
          <div className="mb-4 flex items-center justify-center">
            <svg
              width="74"
              height="64"
              viewBox="0 0 88 76"
              fill="none"
              aria-hidden="true"
              className="drop-shadow-[0_0_24px_rgba(244,162,89,0.22)]"
            >
              {/* Left wing chevron */}
              <polygon points="4,8 42,58 26,58 4,29" fill="#f4a259" />
              {/* Right wing chevron */}
              <polygon points="84,8 55,46 39,46 68,8" fill="#f4a259" />
              {/* Inner tactical crosshair apex */}
              <polygon points="44,14 52,25 44,36 36,25" fill="#ffbc73" />
              {/* Crisp bottom baseline bracket */}
              <rect x="28" y="65" width="32" height="3" fill="#f4a259" fillOpacity="0.65" />
            </svg>
          </div>

          {/* Display Wordmark */}
          <h1 className="font-display text-[56px] font-black uppercase leading-[0.88] tracking-[0.12em] text-[#f4a259] sm:text-[64px] lg:text-[60px] xl:text-[66px]">
            ANTISTRAT
          </h1>

          {/* Subtitle */}
          <p className="mt-3 max-w-[320px] font-sans text-[13.5px] font-medium leading-snug tracking-[0.02em] text-[#ece8e1]/80 sm:text-[14px]">
            Utility-Timing &amp; Operator Threat Engine
          </p>

          {/* Primary Double-Framed Amber CTA */}
          <button
            type="button"
            onClick={onEnterLobby}
            className="val-splash-cta-frame mt-8 w-full max-w-[268px] cursor-pointer"
          >
            <span className="val-splash-cta-btn flex h-[48px] w-full items-center justify-center gap-2.5 px-6 font-display text-[21px] font-extrabold uppercase tracking-[0.14em]">
              Enter Lobby
              <ArrowRight className="h-4.5 w-4.5 stroke-[2.5]" />
            </span>
          </button>

          {/* Quiet Secondary Action */}
          <button
            type="button"
            onClick={onLaunchTimeline}
            className="mt-4 inline-flex items-center gap-2 px-3 py-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-[#ece8e1]/72 transition-colors hover:text-[#f4a259]"
          >
            <Play className="h-3 w-3 fill-current" />
            Launch Timeline
          </button>

          {/* Minimal unboxed telemetry scope line (zero pill badges) */}
          <div className="mt-9 flex items-center gap-3 font-mono text-[10.5px] uppercase tracking-[0.18em] text-[#9aa4b2]">
            <span>{mapsCount} Maps</span>
            <span className="text-[#f4a259]/70">·</span>
            <span>{totalMatches} Matches</span>
            <span className="text-[#f4a259]/70">·</span>
            <span>{totalRounds} Rounds</span>
          </div>
        </div>
      </main>
    </div>
  );
}
