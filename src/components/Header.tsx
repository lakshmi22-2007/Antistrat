import { FileText, Upload } from 'lucide-react';

interface HeaderProps {
  onOpenUpload: () => void;
  onOpenBrief: () => void;
}

export function Header({ onOpenUpload, onOpenBrief }: HeaderProps) {
  return (
    <header className="no-print sticky top-0 z-30 border-b border-slate-800/80 bg-[#0B0F17]/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-[1480px] items-center justify-between gap-4 px-4 py-3 sm:px-6">
        {/* Brand & Scope */}
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex items-center gap-2.5 whitespace-nowrap shrink-0">
            <svg
              width="28"
              height="28"
              viewBox="0 0 28 28"
              fill="none"
              aria-hidden="true"
              className="shrink-0"
            >
              <rect
                x="1"
                y="1"
                width="26"
                height="26"
                rx="6"
                fill="#111827"
                stroke="#00AEEF"
                strokeOpacity="0.45"
              />
              <circle cx="14" cy="14" r="6.5" stroke="#00AEEF" strokeWidth="1.6" />
              <path
                d="M14 4.5V9M14 19V23.5M4.5 14H9M19 14H23.5"
                stroke="#00AEEF"
                strokeWidth="1.6"
                strokeLinecap="round"
              />
              <circle cx="14" cy="14" r="2" fill="#00AEEF" />
            </svg>
            <span className="text-lg font-extrabold tracking-tight text-white">
              AntiStrat<span className="text-[#00AEEF]">.gg</span>
            </span>
          </div>

          <span className="hidden h-4 w-px bg-slate-800 sm:block" aria-hidden="true" />

          <span className="hidden truncate rounded border border-slate-700/80 bg-[#111827] px-2 py-0.5 font-mono text-[11px] font-medium tracking-wide text-slate-300 sm:inline-block">
            VAL / GC Tactical Scouting
          </span>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onOpenUpload}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-700/90 bg-[#111827] px-3 py-2 text-xs font-semibold text-slate-200 transition-colors hover:border-[#00AEEF]/60 hover:bg-[#161F30] hover:text-white whitespace-nowrap shrink-0 sm:px-3.5"
          >
            <Upload className="h-3.5 w-3.5 text-[#00AEEF]" />
            <span className="hidden sm:inline">Upload GRID Log</span>
            <span className="sm:hidden">Upload</span>
          </button>

          <button
            type="button"
            onClick={onOpenBrief}
            className="inline-flex items-center gap-2 rounded-lg bg-[#00AEEF] px-3 py-2 text-xs font-bold text-[#07111C] transition-colors hover:bg-[#22BEF7] whitespace-nowrap shrink-0 sm:px-4"
          >
            <FileText className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Export Coach Brief</span>
            <span className="sm:hidden">Brief</span>
          </button>
        </div>
      </div>
    </header>
  );
}
