import React from 'react';
import { Lock } from 'lucide-react';

export interface InlinePickerOption {
  id: string;
  label: string;
  cost: number;
  summary?: string;
  deltas?: string;
  hotkey?: string;
  accent?: 'amber' | 'sky' | 'emerald' | 'rose' | 'crimson';
  grantsHidden?: boolean;
  onSelect: () => void;
}

export interface InlineSpecializationPickerProps {
  title: string;
  tier: number;
  maxTier: number;
  cash: number;
  options: InlinePickerOption[];
  columns?: 2 | 4;
  disabledReason?: string;
}

const ACCENT_STYLES: Record<NonNullable<InlinePickerOption['accent']>, string> = {
  amber: 'border-amber-400/80 bg-slate-800/95 hover:bg-slate-700 hover:border-amber-300 text-amber-200',
  sky: 'border-sky-400/80 bg-slate-800/95 hover:bg-slate-700 hover:border-sky-300 text-sky-200',
  emerald: 'border-emerald-400/80 bg-slate-800/95 hover:bg-slate-700 hover:border-emerald-300 text-emerald-200',
  rose: 'border-rose-400/80 bg-slate-800/95 hover:bg-slate-700 hover:border-rose-300 text-rose-200',
  crimson: 'border-red-500/80 bg-slate-800/95 hover:bg-slate-700 hover:border-red-400 text-red-200',
};

/**
 * Unified inline picker card used inside the Tower Inspector for:
 * - 2-button Specialization picks at Lv. 2 -> 3 (Ranger, Recon Sniper, AA Turret)
 * - 4-button Doctrine picks (USA, Russia, China, Europe) in Phase 2
 *
 * Replaces split-branch trees and locked-path banners with clean inline choice
 * buttons embedded inside the single linear upgrade card header.
 */
export function InlineSpecializationPicker({
  title,
  tier,
  maxTier,
  cash,
  options,
  columns,
  disabledReason,
}: InlineSpecializationPickerProps) {
  const safeMax = Math.max(1, maxTier);
  const safeTier = Math.max(0, Math.min(tier, safeMax));
  const cols = columns ?? (options.length >= 4 ? 4 : 2);
  const gridClass = cols === 4 ? 'grid-cols-2' : 'grid-cols-2';

  return (
    <div className="w-full rounded-[3px] border border-red-500/60 bg-slate-900/95 p-2.5 shadow-sm short:p-2">
      <div className="mb-2 flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 font-stencil text-[11px] font-bold text-white">
          <span>{title}</span>
        </span>
        <div className="flex items-center gap-1.5 min-w-0">
          <span className="shrink-0 font-mono text-[9px] font-bold text-slate-200 tabular-nums">
            LV {safeTier} / {safeMax}
          </span>
          <div className={`flex flex-nowrap items-center ${safeMax > 6 ? 'gap-0.5' : 'gap-1'}`}>
            {Array.from({ length: safeMax }, (_, i) => (
              <span
                key={`${i}-${i < safeTier ? 'on' : 'off'}`}
                className={`h-1.5 shrink-0 ${safeMax >= 8 ? 'w-1.5' : safeMax > 5 ? 'w-2' : 'w-2.5'} rounded-[1px] ${
                  i < safeTier
                    ? 'bg-red-500 shadow-[0_0_6px_rgba(239,68,68,0.75)] tier-pip-pop'
                    : 'bg-slate-800'
                }`}
              />
            ))}
          </div>
        </div>
      </div>

      {disabledReason ? (
        <div className="flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase text-amber-300">
          <Lock className="h-3 w-3" />
          {disabledReason}
        </div>
      ) : (
        <div className={`grid ${gridClass} gap-1.5`}>
          {options.map((opt) => {
            const affordable = cash >= opt.cost;
            const accent = opt.accent ?? 'amber';
            return (
              <button
                key={opt.id}
                onClick={opt.onSelect}
                disabled={!affordable}
                className={`flex flex-col justify-between gap-1 rounded-[3px] border px-2 py-2 text-left transition-colors min-h-[54px] ${
                  affordable
                    ? `cursor-pointer shadow-sm ${ACCENT_STYLES[accent]}`
                    : 'cursor-not-allowed border-slate-700 bg-slate-900/70 opacity-65 text-slate-400'
                }`}
              >
                <div className="flex items-start justify-between gap-1 w-full">
                  <span className="font-stencil text-[11px] font-bold leading-tight text-white">
                    {opt.label}
                  </span>
                  {opt.hotkey && (
                    <span className="shrink-0 font-mono text-[9px] text-slate-300/90">
                      [{opt.hotkey}]
                    </span>
                  )}
                </div>
                <div className="flex items-center justify-between gap-1 w-full">
                  {opt.deltas ? (
                    <span className="truncate font-mono text-[9px] text-emerald-300">
                      {opt.deltas}
                    </span>
                  ) : opt.grantsHidden ? (
                    <span className="font-mono text-[9px] font-bold text-emerald-300">
                      +HIDDEN
                    </span>
                  ) : (
                    <span className="truncate font-mono text-[9px] text-slate-300">
                      SPEC
                    </span>
                  )}
                  <span
                    className={`shrink-0 font-mono text-[10px] font-bold tabular-nums ${
                      affordable ? 'text-amber-300' : 'text-rose-400'
                    }`}
                  >
                    ${opt.cost.toLocaleString()}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
