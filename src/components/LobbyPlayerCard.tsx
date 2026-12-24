import { Crosshair } from 'lucide-react';
import opCardArt from '../assets/images/lobby_op_card_1798036795690.jpg';
import exploitCardArt from '../assets/images/lobby_exploit_card_1798036804001.jpg';
import modeBannerArt from '../assets/images/lobby_mode_banner_1798036796883.jpg';
import { formatRoundTime } from '../utils/analytics';

export interface LobbyCardMember {
  player: string;
  agent: string;
  role: string;
  util: number;
  kills: number;
  deaths: number;
  isCenter: boolean;
  slotIdx: number;
}

interface LobbyPlayerCardProps {
  member: LobbyCardMember;
  activeMap: string;
  opPickRatePct: number;
  opStyleLabel: string;
  avgFirstContactSec: number;
  onSelect: () => void;
}

interface SlotTheme {
  image: string;
  objectPosition: string;
  topAccent: string;
  scrimClass: string;
  frameStroke: string;
  tintOverlay?: string;
}

/**
 * Distinct full-bleed card artworks echoing the 5-card VALORANT party lobby lineup.
 * Outer cards stay visually cohesive via matched top borders, bottom scrims, and wireframe wings.
 */
const FLANK_SLOT_THEMES: Record<number, SlotTheme> = {
  0: {
    // Cool bone-white / cyan editorial card (mirrors far-left Sentinel card)
    image: '/assets/aistudio/image_4db435bb.png',
    objectPosition: '42% 20%',
    topAccent: '#ECE8E1',
    scrimClass: 'from-[#091119] via-[#091119]/40 to-[#091119]/10',
    frameStroke: 'rgba(236, 232, 225, 0.65)',
  },
  1: {
    // Blazing solar-amber tactical squad card (mirrors inner-left fiery split card)
    image: '/assets/aistudio/image_5301a319.png',
    objectPosition: '28% 22%',
    topAccent: '#F59E0B',
    scrimClass: 'from-[#120D0A] via-[#120D0A]/36 to-transparent',
    frameStroke: 'rgba(245, 198, 130, 0.62)',
  },
  3: {
    // Bold crimson / black graphic sniper rifle card (mirrors inner-right red X graphic card)
    image: exploitCardArt,
    objectPosition: '50% 42%',
    topAccent: '#FF4655',
    scrimClass: 'from-[#12090D] via-[#12090D]/32 to-transparent',
    frameStroke: 'rgba(255, 108, 120, 0.62)',
  },
  4: {
    // Moody obsidian / cyan fortress card (mirrors far-right dark silhouette card)
    image: modeBannerArt,
    objectPosition: '52% 48%',
    topAccent: '#6366F1',
    scrimClass: 'from-[#090D18] via-[#090D18]/36 to-transparent',
    frameStroke: 'rgba(180, 196, 235, 0.58)',
    tintOverlay: 'linear-gradient(180deg, rgba(67, 56, 202, 0.22) 0%, rgba(15, 23, 42, 0.08) 55%, rgba(9, 13, 24, 0.65) 100%)',
  },
};

function CardWireframeWings({ accent, isCenter }: { accent: string; isCenter: boolean }) {
  return (
    <svg
      viewBox="0 0 180 48"
      className="pointer-events-none absolute -bottom-3.5 left-1/2 z-20 h-11 w-[116%] -translate-x-1/2 transition-opacity duration-200 group-hover:opacity-100"
      style={{ opacity: isCenter ? 0.98 : 0.72 }}
      aria-hidden="true"
    >
      {/* Left angular wing bracket */}
      <path
        d="M14 4 L48 30 L80 40"
        fill="none"
        stroke={accent}
        strokeWidth={isCenter ? '1.8' : '1.15'}
      />
      <path
        d="M32 4 L60 25 L82 32"
        fill="none"
        stroke={accent}
        strokeOpacity="0.45"
        strokeWidth="0.9"
      />
      {/* Right angular wing bracket */}
      <path
        d="M166 4 L132 30 L100 40"
        fill="none"
        stroke={accent}
        strokeWidth={isCenter ? '1.8' : '1.15'}
      />
      <path
        d="M148 4 L120 25 L98 32"
        fill="none"
        stroke={accent}
        strokeOpacity="0.45"
        strokeWidth="0.9"
      />
      {/* Tiny corner diamonds */}
      <rect
        x="11.5"
        y="1.5"
        width="5"
        height="5"
        transform="rotate(45 14 4)"
        fill={isCenter ? accent : 'none'}
        stroke={accent}
        strokeWidth="1"
      />
      <rect
        x="163.5"
        y="1.5"
        width="5"
        height="5"
        transform="rotate(45 166 4)"
        fill={isCenter ? accent : 'none'}
        stroke={accent}
        strokeWidth="1"
      />
    </svg>
  );
}

export function LobbyPlayerCard({
  member,
  activeMap,
  opPickRatePct,
  opStyleLabel,
  avgFirstContactSec,
  onSelect,
}: LobbyPlayerCardProps) {
  const isOuter = member.slotIdx === 0 || member.slotIdx === 4;
  const isInner = member.slotIdx === 1 || member.slotIdx === 3;

  if (member.isCenter) {
    return (
      <button
        type="button"
        onClick={onSelect}
        className="group relative flex h-[356px] w-[166px] shrink-0 flex-col items-center transition-transform duration-200 hover:-translate-y-1.5 sm:h-[432px] sm:w-[196px]"
        title={`Focus Operator ${member.player} on ${activeMap} Timeline`}
      >
        {/* Top OP Pick Badge */}
        <span className="z-20 -mb-2.5 border border-[#EFE28E]/85 bg-[#0C1219] px-3 py-0.5 font-mono text-[10px] font-bold tracking-wider text-[#EFE28E] tabular-nums shadow-md">
          OP {opPickRatePct}%
        </span>

        {/* Main Full-Bleed Art Vertical Banner */}
        <div
          className="val-banner-clip relative flex h-full w-full flex-col overflow-hidden border-t-2 border-[#EFE28E] bg-[#0F1923] shadow-[0_22px_54px_rgba(0,0,0,0.72)]"
        >
          <img
            src={opCardArt}
            alt={`${member.player} Operator threat banner`}
            className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#091018]/92 via-[#091018]/18 to-transparent" />

          {/* Crisp subtle inner frame */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-1.5 top-1.5 bottom-12 border-x border-t border-[#EFE28E]/30"
          />

          {/* Glowing gold side accents echoing the VALORANT party leader wings */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute bottom-12 left-2.5 h-8 w-1.5 skew-y-12 bg-[#EFE28E]"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute bottom-12 right-2.5 h-8 w-1.5 -skew-y-12 bg-[#EFE28E]"
          />

          {/* Frosted Gold Nameplate Band matching reference center card */}
          <div className="absolute inset-x-0 bottom-7 text-center">
            <div className="font-mono text-[9px] font-bold uppercase tracking-[0.2em] text-[#ECE8E1]/90 drop-shadow">
              {opStyleLabel}
            </div>
            <div className="mt-1 flex items-center justify-center gap-1.5 border-y border-[#FFF3B0] bg-[#EAE19A]/95 py-1 text-[#0C1219] shadow-sm">
              <Crosshair className="h-3 w-3 shrink-0" />
              <span className="truncate font-display text-[20px] font-black uppercase leading-none tracking-[0.06em]">
                {member.player}
              </span>
            </div>
            <div className="mt-1.5 font-mono text-[9.5px] font-bold uppercase tracking-[0.14em] text-[#ECE8E1]">
              {member.agent} · {member.role}
            </div>
            <div className="mt-0.5 font-mono text-[9px] text-[#EFE28E]/90 tabular-nums">
              {member.kills}K / {member.deaths}D · {formatRoundTime(avgFirstContactSec)}
            </div>
          </div>
        </div>

        {/* Ornate Wireframe Wings & Bottom Diamond Rank Crest */}
        <CardWireframeWings accent="#EFE28E" isCenter />
        <span
          aria-hidden="true"
          className="z-30 -mt-5 flex h-8 w-8 items-center justify-center"
        >
          <span className="val-diamond flex h-6 w-6 items-center justify-center border-2 border-[#EFE28E] bg-[#0B1117]">
            <Crosshair className="h-3 w-3 -rotate-45 text-[#EFE28E]" />
          </span>
        </span>
      </button>
    );
  }

  const theme = FLANK_SLOT_THEMES[member.slotIdx] ?? FLANK_SLOT_THEMES[4];

  return (
    <button
      type="button"
      onClick={onSelect}
      className={`group relative shrink-0 flex-col items-center transition-transform duration-200 hover:-translate-y-1.5 ${
        isOuter
          ? 'hidden h-[320px] w-[128px] md:flex lg:h-[346px] lg:w-[144px]'
          : isInner
          ? 'flex h-[292px] w-[96px] sm:h-[374px] sm:w-[154px]'
          : 'flex h-[340px] w-[144px]'
      }`}
      title={`Inspect ${member.player} (${member.agent}) on ${activeMap} Timeline`}
    >
      {/* Subtle Top Border Bar + Full-Bleed Stylized Player Card */}
      <div
        className="val-banner-clip relative flex h-full w-full flex-col overflow-hidden bg-[#0F1923] shadow-[0_16px_42px_rgba(0,0,0,0.58)]"
        style={{ borderTop: `2px solid ${theme.topAccent}` }}
      >
        <img
          src={theme.image}
          alt={`${member.player} ${member.agent} card`}
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          style={{ objectPosition: theme.objectPosition }}
        />

        {/* Optional role color harmony tint */}
        {theme.tintOverlay && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{ background: theme.tintOverlay }}
          />
        )}

        {/* Balanced dark gradient scrim strictly for bottom nameplate legibility */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 bg-gradient-to-t ${theme.scrimClass}`}
        />

        {/* Delicate inner frame line echoing VALORANT card styling */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-1.5 top-1.5 bottom-11 border-x border-t border-white/22 transition-colors group-hover:border-[#1EE0B2]/60"
        />

        {/* Frosted Translucent Nameplate Band matching reference party banners */}
        <div className="absolute inset-x-0 bottom-7 text-center">
          <div className="font-mono text-[8.5px] font-bold uppercase tracking-[0.2em] text-[#ECE8E1]/90 drop-shadow sm:text-[9px]">
            {member.role}
          </div>
          <div className="mt-1 border-y border-white/35 bg-[#0C141E]/68 px-1 py-1 backdrop-blur-[2px] transition-colors group-hover:border-[#1EE0B2]/75 group-hover:bg-[#0C141E]/82">
            <div className="truncate font-display text-[15px] font-extrabold uppercase leading-none tracking-[0.06em] text-[#FFFFFF] sm:text-[18px]">
              {member.player}
            </div>
          </div>
          <div className="mt-1 font-mono text-[8.5px] font-semibold uppercase tracking-[0.12em] text-[#ECE8E1]/85 sm:text-[9px]">
            {member.agent}
          </div>
          <div className="mt-0.5 hidden font-mono text-[8.5px] text-[#1EE0B2] tabular-nums sm:block">
            {member.util} util · {member.kills}K
          </div>
        </div>
      </div>

      {/* Ornate Fine Wireframe Wings & Bottom Mini Diamond Crest */}
      <CardWireframeWings accent={theme.frameStroke} isCenter={false} />
      <span
        aria-hidden="true"
        className="z-30 -mt-4 flex h-6 w-6 items-center justify-center"
      >
        <span
          className="val-diamond flex h-4 w-4 items-center justify-center border bg-[#0B1117] transition-colors group-hover:border-[#1EE0B2]"
          style={{ borderColor: theme.frameStroke }}
        >
          <span
            className="h-1.5 w-1.5"
            style={{ backgroundColor: theme.topAccent }}
          />
        </span>
      </span>
    </button>
  );
}
