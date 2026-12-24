import React, { useRef, useState } from 'react';
import { AlertCircle, CheckCircle2, FileJson, Trash2, Upload, X } from 'lucide-react';
import { GridMatch, MapId } from '../types/grid';
import { createDemoGridMatch, parseGridLogContent } from '../utils/gridParser';

interface UploadModalProps {
  isOpen: boolean;
  activeMap: MapId;
  customMatches: GridMatch[];
  onClose: () => void;
  onAddMatches: (matches: GridMatch[]) => void;
  onRemoveCustomMatch: (matchId: string) => void;
}

export function UploadModal({
  isOpen,
  activeMap,
  customMatches,
  onClose,
  onAddMatches,
  onRemoveCustomMatch,
}: UploadModalProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [dragging, setDragging] = useState(false);
  const [status, setStatus] = useState<{ kind: 'idle' | 'error' | 'success'; message: string }>({
    kind: 'idle',
    message: '',
  });

  if (!isOpen) return null;

  const processText = (raw: string, filename: string) => {
    const result = parseGridLogContent(raw, filename);
    if (!result.ok) {
      setStatus({ kind: 'error', message: result.error || 'Could not parse file.' });
      return;
    }
    onAddMatches(result.matches);
    setStatus({
      kind: 'success',
      message: result.summary || `Added ${result.matches.length} match(es) to live state.`,
    });
  };

  const handleFiles = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const file = files[0];
    if (!/\.(json|jsonl)$/i.test(file.name)) {
      setStatus({
        kind: 'error',
        message: 'Unsupported file extension. Please upload a .json or .jsonl GRID log.',
      });
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      processText(String(reader.result ?? ''), file.name);
      if (fileInputRef.current) fileInputRef.current.value = '';
    };
    reader.onerror = () => {
      setStatus({ kind: 'error', message: 'Failed to read file from disk.' });
      if (fileInputRef.current) fileInputRef.current.value = '';
    };
    reader.readAsText(file);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragging(false);
    handleFiles(e.dataTransfer.files);
  };

  const handleLoadDemo = () => {
    const demo = createDemoGridMatch(customMatches.length, activeMap);
    onAddMatches([demo]);
    setStatus({
      kind: 'success',
      message: `Loaded and selected "${demo.team}" on ${demo.map} (${demo.rounds.length} rounds).`,
    });
  };

  const handleDownloadSampleSchema = () => {
    const demo = createDemoGridMatch(0, activeMap);
    const blob = new Blob([JSON.stringify(demo, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `antistrat-grid-sample-${activeMap.toLowerCase()}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="upload-modal-title"
      className="no-print fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-xl border border-[#ECE8E1]/20 bg-[#15222F] shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#ECE8E1]/10 bg-[#0F1923] px-5 py-4">
          <div className="flex items-center gap-2.5">
            <FileJson className="h-5 w-5 text-[#1EE0B2]" />
            <div>
              <h2 id="upload-modal-title" className="font-display text-xl font-bold tracking-wide uppercase text-[#ECE8E1]">
                Upload GRID Log
              </h2>
              <p className="text-xs text-[#8B9BB4]">
                Parse .json or .jsonl match telemetry entirely in-browser
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close upload modal"
            className="p-1.5 text-[#8B9BB4] transition-colors hover:bg-[#192836] hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="space-y-4 p-5">
          {/* Drag and drop zone */}
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={handleDrop}
            className={`flex flex-col items-center justify-center border-2 border-dashed px-6 py-8 text-center transition-colors ${
              dragging
                ? 'border-[#1EE0B2] bg-[#1EE0B2]/10'
                : 'border-[#ECE8E1]/20 bg-[#0F1923] hover:border-[#ECE8E1]/40'
            }`}
          >
            <div className="flex h-11 w-11 items-center justify-center border border-[#ECE8E1]/20 bg-[#15222F]">
              <Upload className="h-5 w-5 text-[#1EE0B2]" />
            </div>
            <p className="mt-3 text-sm font-semibold text-[#ECE8E1]">
              Drop a GRID .json or .jsonl telemetry file here
            </p>
            <p className="mt-1 text-xs text-[#8B9BB4]">
              Coordinates normalized 0–100 · Utility casts, duels &amp; Operator pickups supported
            </p>

            <input
              ref={fileInputRef}
              type="file"
              accept=".json,.jsonl,application/json"
              className="sr-only"
              onChange={(e) => handleFiles(e.target.files)}
            />

            <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="border border-[#ECE8E1]/25 bg-[#15222F] px-3.5 py-2 font-display text-xs font-bold uppercase tracking-wider text-[#ECE8E1] transition-colors hover:border-[#1EE0B2] hover:text-white"
              >
                Browse File
              </button>
              <button
                type="button"
                onClick={handleLoadDemo}
                className="bg-[#1EE0B2] px-4 py-2 font-display text-xs font-bold uppercase tracking-wider text-[#0B131B] transition-colors hover:bg-[#3CEBC3]"
              >
                Load Demo GRID Match
              </button>
            </div>
          </div>

          {/* Inline Status Message */}
          {status.kind !== 'idle' && (
            <div
              role="status"
              className={`flex items-start gap-2.5 border px-3.5 py-2.5 text-xs ${
                status.kind === 'error'
                  ? 'border-[#FF4655]/50 bg-[#FF4655]/10 text-[#FF8C96]'
                  : 'border-[#1EE0B2]/50 bg-[#1EE0B2]/10 text-[#1EE0B2]'
              }`}
            >
              {status.kind === 'error' ? (
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
              ) : (
                <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
              )}
              <span>{status.message}</span>
            </div>
          )}

          {/* Custom Uploaded Matches List */}
          {customMatches.length > 0 && (
            <div className="border-t border-[#ECE8E1]/10 pt-3.5">
              <div className="flex items-center justify-between font-mono text-[10.5px] font-semibold uppercase tracking-wider text-[#ECE8E1]/80">
                <span>Uploaded Matches in Session ({customMatches.length})</span>
              </div>
              <ul className="mt-2 max-h-36 space-y-1.5 overflow-y-auto">
                {customMatches.map((m) => (
                  <li
                    key={m.matchId}
                    className="flex items-center justify-between gap-2 border border-[#ECE8E1]/12 bg-[#0F1923] px-3 py-2 text-xs"
                  >
                    <div className="min-w-0">
                      <span className="font-semibold text-[#ECE8E1]">{m.team}</span>
                      <span className="mx-1.5 text-[#8B9BB4]/50">·</span>
                      <span className="font-mono text-[11px] text-[#1EE0B2]">{m.map}</span>
                      <span className="mx-1.5 text-[#8B9BB4]/50">·</span>
                      <span className="font-mono text-[11px] text-[#8B9BB4]">
                        {m.rounds.length} round{m.rounds.length === 1 ? '' : 's'}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => onRemoveCustomMatch(m.matchId)}
                      aria-label={`Remove uploaded match ${m.matchId}`}
                      className="p-1 text-[#8B9BB4] transition-colors hover:bg-[#192836] hover:text-[#FF4655]"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between border-t border-[#ECE8E1]/10 bg-[#0F1923] px-5 py-3">
          <button
            type="button"
            onClick={handleDownloadSampleSchema}
            className="font-mono text-[11px] font-medium text-[#8B9BB4] underline underline-offset-4 transition-colors hover:text-[#1EE0B2]"
          >
            Download Sample JSON Schema
          </button>
          <button
            type="button"
            onClick={onClose}
            className="border border-[#ECE8E1]/20 bg-[#15222F] px-4 py-1.5 font-display text-xs font-bold uppercase tracking-wider text-[#ECE8E1] transition-colors hover:border-[#1EE0B2] hover:text-white"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
