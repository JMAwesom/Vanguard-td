import React, { useEffect, useMemo, useState } from 'react';
import { Shield, Compass, Radio } from 'lucide-react';

export interface TacticalLoadingProps {
  visible: boolean;
  title: string;
  subtitle?: string;
  intelBadge?: string;
  detailLine?: string;
  accentHex?: string;
  progress?: number; // 0..100; if omitted auto-animates smoothly
}

const TACTICAL_TIPS = [
  'Some towers break the standard tier mold — Vanguard Assault Squad reaches LV 8, Strike Team reaches LV 6, and Hideout deploys 3 syndicate slots across LV 5.',
  'Heavy Bullet rounds punch straight through light armored targets with reduced penalty.',
  'AoE explosions deal 100% damage on direct impact and 50% falloff on splash targets.',
  'Upgrade the Vanguard Mech in place — a heavy-lift cargo aircraft swaps it right where it stands.',
  'Place Marksman and Recon Snipers on elevated cliffs for bonus accuracy and extended sightlines.',
  'Press [E] near Command Base stations to inspect loadouts, Forge blueprints, and Contracts.',
];

export const TacticalLoadingScreen: React.FC<TacticalLoadingProps> = ({
  visible,
  title,
  subtitle = 'TRANSFERRING THEATER ASSET',
  intelBadge = 'SCENE ISOLATED',
  detailLine,
  accentHex = '#48d1e8',
  progress,
}) => {
  const [autoPct, setAutoPct] = useState(8);
  const [tipIndex, setTipIndex] = useState(0);

  useEffect(() => {
    if (!visible) {
      setAutoPct(8);
      return;
    }
    setTipIndex(Math.floor(Math.random() * TACTICAL_TIPS.length));
    setAutoPct(14);
    const t1 = window.setTimeout(() => setAutoPct(48), 160);
    const t2 = window.setTimeout(() => setAutoPct(76), 420);
    const t3 = window.setTimeout(() => setAutoPct(94), 680);
    const tipTimer = window.setInterval(() => {
      setTipIndex((i) => (i + 1) % TACTICAL_TIPS.length);
    }, 2800);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
      window.clearInterval(tipTimer);
    };
  }, [visible, title]);

  const pct = useMemo(() => {
    const raw = progress ?? autoPct;
    return Math.max(0, Math.min(100, Math.round(raw)));
  }, [progress, autoPct]);

  if (!visible) return null;

  return (
    <div className="pointer-events-auto fixed inset-0 z-[95] flex flex-col items-center justify-center bg-[#090d0b] text-[#ede7d5] select-none overflow-hidden">
      {/* Subtle tactical grid backdrop */}
      <div
        className="pointer-events-none absolute inset-0 opacity-25"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(72,209,232,0.12) 1px, transparent 1px), linear-gradient(to bottom, rgba(72,209,232,0.12) 1px, transparent 1px)',
          backgroundSize: '44px 44px',
        }}
      />
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 45%, rgba(16,32,28,0.25) 0%, rgba(7,10,9,0.92) 72%)',
        }}
      />

      {/* Corner tactical brackets */}
      <div className="pointer-events-none absolute left-5 top-5 h-7 w-7 border-l-2 border-t-2 border-[#c2ac7c]/60" />
      <div className="pointer-events-none absolute right-5 top-5 h-7 w-7 border-r-2 border-t-2 border-[#c2ac7c]/60" />
      <div className="pointer-events-none absolute bottom-5 left-5 h-7 w-7 border-b-2 border-l-2 border-[#c2ac7c]/60" />
      <div className="pointer-events-none absolute bottom-5 right-5 h-7 w-7 border-b-2 border-r-2 border-[#c2ac7c]/60" />

      <div className="relative z-10 flex w-full max-w-lg flex-col items-center px-6 text-center">
        {/* Spinning radar sweep emblem */}
        <div className="relative mb-6 flex h-24 w-24 items-center justify-center">
          <div
            className="absolute inset-0 rounded-full border border-dashed opacity-45"
            style={{ borderColor: accentHex }}
          />
          <div
            className="absolute inset-2 rounded-full border opacity-60"
            style={{ borderColor: accentHex }}
          />
          <div
            className="absolute inset-2 rounded-full animate-spin"
            style={{
              animationDuration: '2.1s',
              background: `conic-gradient(from 0deg, transparent 0deg, transparent 275deg, ${accentHex}66 345deg, ${accentHex} 360deg)`,
              WebkitMaskImage: 'radial-gradient(circle, transparent 12%, black 14%)',
              maskImage: 'radial-gradient(circle, transparent 12%, black 14%)',
            }}
          />
          <div
            className="relative flex h-11 w-11 items-center justify-center rounded-full border bg-[#0d1512]"
            style={{ borderColor: accentHex }}
          >
            <Compass className="h-5 w-5" style={{ color: accentHex }} />
          </div>
          <span
            className="absolute right-4 top-6 h-1.5 w-1.5 rounded-full animate-ping"
            style={{ backgroundColor: '#f0ad42' }}
          />
        </div>

        {/* Status badge */}
        <div className="mb-2 inline-flex items-center gap-2 border border-[#4c564e] bg-[#141c17]/90 px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[#c2ac7c]">
          <Radio className="h-3 w-3" style={{ color: accentHex }} />
          <span>{subtitle}</span>
          <span className="text-[#5d685f]">|</span>
          <span style={{ color: accentHex }}>{intelBadge}</span>
        </div>

        {/* Title */}
        <h1
          className="font-stencil text-2xl font-extrabold uppercase tracking-[0.14em] text-white sm:text-3xl"
        >
          {title}
        </h1>

        {detailLine && (
          <div className="mt-1.5 font-mono text-xs uppercase tracking-[0.14em] text-[#d5ccb4]/85">
            {detailLine}
          </div>
        )}

        {/* Progress Bar */}
        <div className="mt-7 w-full">
          <div className="mb-1.5 flex items-center justify-between font-mono text-[10px] font-bold uppercase tracking-[0.16em]">
            <span className="text-[#9a927d]">Disposing previous sector &amp; loading assets</span>
            <span className="tabular-nums" style={{ color: accentHex }}>
              {pct}%
            </span>
          </div>
          <div className="h-2 w-full overflow-hidden border border-[#4c564e] bg-[#111713]">
            <div
              className="h-full transition-all duration-300 ease-out"
              style={{
                width: `${pct}%`,
                background: `linear-gradient(90deg, ${accentHex}aa 0%, ${accentHex} 100%)`,
                boxShadow: `0 0 10px ${accentHex}88`,
              }}
            />
          </div>
        </div>

        {/* Tactical Tip Card */}
        <div className="mt-7 flex w-full items-start gap-2.5 border border-[#4c564e]/75 bg-[#121915]/85 px-3.5 py-2.5 text-left">
          <Shield className="mt-0.5 h-4 w-4 shrink-0 text-[#f0ad42]" />
          <div className="min-w-0">
            <div className="font-mono text-[9px] font-bold uppercase tracking-[0.18em] text-[#f0ad42]">
              Tactical Tip
            </div>
            <div className="mt-0.5 text-xs leading-relaxed text-[#cfc6ae]">
              {TACTICAL_TIPS[tipIndex]}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
