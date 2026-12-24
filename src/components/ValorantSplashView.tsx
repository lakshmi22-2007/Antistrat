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
 * Full-bleed high-resolution (1920x1080) editorial splash screen displayed on first load.
 * Uses /assets/aistudio/image_4db435bb.png directly on its native #ece7e1 bone-cream canvas
 * and masks out baked-in third-party marks in exact 1920x1080 coordinates.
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
      className="val-splash-canvas relative flex min-h-screen w-full flex-col overflow-hidden text-[#0F1923] lg:block lg:h-screen"
      data-testid="splash-screen"
    >
      {/* ── DESKTOP (lg+): Crisp 1920x1080 artwork anchored cleanly on #ece7e1 canvas ── */}
      <div className="pointer-events-none hidden lg:block lg:absolute lg:inset-0 lg:overflow-hidden">
        <div
          className="relative h-full w-auto aspect-[16/9] shrink-0 lg:translate-x-[-9%] xl:translate-x-[-5%] 2xl:translate-x-0"
          style={{
            background:
              'linear-gradient(115deg, #ece7e1 0%, #ece7e1 55%, #e5ded6 100%)',
          }}
        >
          <img
            src="/assets/aistudio/image_4db435bb.png"
            alt="High-resolution tactical agent collage on bone-cream backdrop with cyan rift"
            referrerPolicy="no-referrer"
            draggable={false}
            className="h-full w-full select-none object-cover object-left"
          />

          {/* Exact 1920x1080 masks seamlessly matching native #ece7e1 canvas */}
          <svg
            viewBox="0 0 1920 1080"
            className="pointer-events-none absolute inset-0 h-full w-full"
            aria-hidden="true"
          >
            {/* Cover right-side baked-in mark (measured bbox x:1536..1851, y:498..679) */}
            <rect x="1480" y="450" width="440" height="275" fill="#ece7e1" />
            {/* Cover tiny top-left protocol micro-text (measured bbox x:50..77, y:0..154) */}
            <rect x="52" y="34" width="38" height="132" fill="#ece7e1" />
            {/* Cover tiny top-right '01' red stamp so our React label renders crisply */}
            <rect x="1790" y="25" width="90" height="90" fill="#ece7e1" />
            {/* Subtle edge fade right of artwork x=1450 for seamless wide panels */}
            <rect x="1845" y="0" width="75" height="1080" fill="#ece7e1" />
          </svg>
        </div>

        {/* Continuous seamless bone-cream right edge for ultrawide monitors */}
        <div
          className="absolute inset-y-0 right-0 hidden w-[20%] bg-[#ece7e1] 2xl:block"
        />

        {/* Crisp coral registration markers echoing the poster's print aesthetic */}
        <div className="absolute right-7 top-7 flex items-center gap-2.5">
          <span className="font-mono text-[10px] font-bold uppercase tracking-[0.22em] text-[#FF4655]">
            26 · GRID
          </span>
          <span className="inline-block h-2 w-2 bg-[#FF4655]" />
        </div>
        <div className="absolute bottom-7 right-7 flex items-center gap-2">
          <span className="font-mono text-[9.5px] font-semibold uppercase tracking-[0.22em] text-[#0F1923]/45">
            VALORANT / GC
          </span>
          <span className="inline-block h-1.5 w-1.5 bg-[#0F1923]/35" />
        </div>
        <div className="absolute bottom-0 left-0 h-[3px] w-[18%] bg-[#FF4655]" />
      </div>

      {/* ── MOBILE (< lg): Full-width crisp squad hero on top ── */}
      <div className="relative h-[47vh] min-h-[300px] w-full shrink-0 lg:hidden">
        <div
          className="val-splash-mobile-art relative h-full w-full overflow-hidden"
          style={{
            background: '#ece7e1',
          }}
        >
          <img
            src="/assets/aistudio/image_4db435bb.png"
            alt="High-resolution tactical agent collage on bone-cream backdrop with cyan rift"
            referrerPolicy="no-referrer"
            draggable={false}
            className="h-full w-full select-none object-cover object-[42%_18%]"
          />
          <svg
            viewBox="0 0 1920 1080"
            preserveAspectRatio="xMidYMin slice"
            className="pointer-events-none absolute inset-0 h-full w-full"
            aria-hidden="true"
          >
            <rect x="1480" y="450" width="440" height="275" fill="#ece7e1" />
            <rect x="52" y="34" width="38" height="132" fill="#ece7e1" />
            <rect x="1790" y="25" width="90" height="90" fill="#ece7e1" />
            <rect x="1845" y="0" width="75" height="1080" fill="#ece7e1" />
          </svg>
        </div>
        {/* Crisp coral-red hairline accent along the diagonal cut */}
        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-0 h-full w-full"
          aria-hidden="true"
        >
          <line x1="0" y1="100" x2="100" y2="90" stroke="#FF4655" strokeWidth="0.9" />
        </svg>
        <div className="absolute right-4 top-3.5 flex items-center gap-1.5">
          <span className="font-mono text-[9.5px] font-bold uppercase tracking-[0.2em] text-[#FF4655]">
            26
          </span>
          <span className="inline-block h-1.5 w-1.5 bg-[#FF4655]" />
        </div>
      </div>

      {/* ── BRAND & ENTRY PANEL (Right cream canvas on desktop, bottom on mobile) ── */}
      <main className="val-splash-enter relative z-10 flex flex-1 flex-col items-center justify-center px-6 pb-10 pt-5 lg:ml-auto lg:h-full lg:w-[30%] lg:min-w-[350px] lg:max-w-[460px] lg:bg-transparent lg:pl-6 lg:pr-7 lg:pt-24 lg:pb-12">
        <div className="flex w-full max-w-[320px] flex-col items-center text-center">
          {/* Geometric AntiStrat Emblem in Obsidian + Coral-Red */}
          <div className="mb-4 flex items-center justify-center">
            <svg
              width="70"
              height="60"
              viewBox="0 0 88 76"
              fill="none"
              aria-hidden="true"
            >
              {/* Left wing chevron */}
              <polygon points="4,8 42,58 26,58 4,29" fill="#0F1923" />
              {/* Right wing chevron */}
              <polygon points="84,8 55,46 39,46 68,8" fill="#0F1923" />
              {/* Coral tactical crosshair apex */}
              <polygon points="44,14 52,25 44,36 36,25" fill="#FF4655" />
              {/* Subtle baseline bar */}
              <rect x="28" y="65" width="32" height="3" fill="#0F1923" fillOpacity="0.8" />
            </svg>
          </div>

          {/* Display Wordmark */}
          <h1 className="font-display text-[56px] font-black uppercase leading-[0.88] tracking-[0.12em] text-[#0F1923] sm:text-[64px] lg:text-[58px] xl:text-[64px]">
            ANTISTRAT
          </h1>

          {/* Subtitle */}
          <p className="mt-2.5 max-w-[290px] font-sans text-[13.5px] font-semibold leading-snug tracking-[0.01em] text-[#3B4452] sm:text-[14px]">
            Utility-Timing &amp; Operator Threat Engine
          </p>

          {/* Primary Double-Framed Coral CTA */}
          <button
            type="button"
            onClick={onEnterLobby}
            className="val-splash-cta-frame mt-7 w-full max-w-[260px] cursor-pointer"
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
            className="mt-4 inline-flex items-center gap-2 px-3 py-1.5 font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-[#0F1923]/75 transition-colors hover:text-[#FF4655]"
          >
            <Play className="h-3 w-3 fill-current" />
            Launch Timeline
          </button>

          {/* Minimal unboxed telemetry scope line */}
          <div className="mt-8 flex items-center gap-3 font-mono text-[10.5px] font-semibold uppercase tracking-[0.16em] text-[#5B6472]">
            <span>{mapsCount} Maps</span>
            <span className="text-[#FF4655]">·</span>
            <span>{totalMatches} Matches</span>
            <span className="text-[#FF4655]">·</span>
            <span>{totalRounds} Rounds</span>
          </div>
        </div>
      </main>
    </div>
  );
}
