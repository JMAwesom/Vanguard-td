import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Crosshair, Radio, ShieldAlert, X } from 'lucide-react';
import type { OrbitalLaserTabletSnapshot } from '../game/engine';

interface OrbitalLaserTabletModalProps {
  towerId: number;
  getSnapshot: (towerId: number) => OrbitalLaserTabletSnapshot | null;
  onConfirmStrike: (towerId: number, targetPos: { x: number; z: number }) => void;
  onClose: () => void;
}

/**
 * Ruggedized handheld tactical tablet overlay for Meltdown's Orbital Laser.
 * Shows a live top-down battlefield feed with roads, towers, and enemy blips;
 * player moves and clicks the holographic reticle to pick exact strike coordinates.
 */
export const OrbitalLaserTabletModal: React.FC<OrbitalLaserTabletModalProps> = ({
  towerId,
  getSnapshot,
  onConfirmStrike,
  onClose,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [data, setData] = useState<OrbitalLaserTabletSnapshot | null>(() => getSnapshot(towerId));
  const [aim, setAim] = useState<{ x: number; z: number }>(() => {
    const s = getSnapshot(towerId);
    if (s && s.enemies.length > 0) {
      const boss = s.enemies.find((e) => e.isBoss);
      const pick = boss ?? s.enemies[0];
      return { x: pick.x, z: pick.z };
    }
    if (s && s.roadPoints.length > 0) {
      const mid = s.roadPoints[Math.floor(s.roadPoints.length * 0.5)];
      return { x: mid.x, z: mid.z };
    }
    return { x: 0, z: 0 };
  });
  const [lockedCount, setLockedCount] = useState(0);
  const [bossLocked, setBossLocked] = useState(false);

  // Poll live battlefield telemetry at ~12 Hz while tablet is open
  useEffect(() => {
    const refresh = () => {
      const s = getSnapshot(towerId);
      setData(s);
      if (s) {
        let count = 0;
        let hasBoss = false;
        for (const e of s.enemies) {
          if (Math.hypot(e.x - aim.x, e.z - aim.z) <= s.blastRadius) {
            count += 1;
            if (e.isBoss) hasBoss = true;
          }
        }
        setLockedCount(count);
        setBossLocked(hasBoss);
      }
    };
    refresh();
    const id = window.setInterval(refresh, 85);
    return () => window.clearInterval(id);
  }, [towerId, getSnapshot, aim.x, aim.z]);

  // ESC to close
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const screenToWorld = useCallback(
    (clientX: number, clientY: number) => {
      const canvas = canvasRef.current;
      if (!canvas || !data) return null;
      const rect = canvas.getBoundingClientRect();
      const nx = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
      const nz = Math.max(0, Math.min(1, (clientY - rect.top) / rect.height));
      return {
        x: (nx * 2 - 1) * data.halfW,
        z: (nz * 2 - 1) * data.halfD,
      };
    },
    [data]
  );

  // Draw crisp tactical top-down satellite optical feed + circular holographic reticle
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !data) return;
    const w = 680;
    const h = 420;
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const toPx = (wx: number, wz: number): [number, number] => [
      ((wx / data.halfW + 1) * 0.5) * w,
      ((wz / data.halfD + 1) * 0.5) * h,
    ];

    // Muted tactical olive-slate terrain feed (inspired by rugged field targeting display)
    const bg = ctx.createRadialGradient(w * 0.5, h * 0.5, 40, w * 0.5, h * 0.5, w * 0.65);
    bg.addColorStop(0, '#2a332d');
    bg.addColorStop(0.65, '#19211d');
    bg.addColorStop(1, '#0e1411');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Subtle tactical grid
    ctx.strokeStyle = 'rgba(110, 215, 200, 0.1)';
    ctx.lineWidth = 1;
    const step = 48;
    for (let x = step; x < w; x += step) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    for (let y = step; y < h; y += step) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    // Road lane polyline (clearly readable dirt/asphalt corridor)
    if (data.roadPoints.length > 1) {
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      data.roadPoints.forEach((p, idx) => {
        const [px, py] = toPx(p.x, p.z);
        if (idx === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      });
      ctx.strokeStyle = 'rgba(196, 178, 134, 0.24)';
      ctx.lineWidth = 26;
      ctx.stroke();

      ctx.strokeStyle = 'rgba(94, 234, 212, 0.42)';
      ctx.lineWidth = 2;
      ctx.setLineDash([8, 6]);
      ctx.stroke();
      ctx.setLineDash([]);

      // Entry / exit markers
      const [sx, sy] = toPx(data.roadPoints[0].x, data.roadPoints[0].z);
      const last = data.roadPoints[data.roadPoints.length - 1];
      const [ex, ey] = toPx(last.x, last.z);
      ctx.fillStyle = '#f87171';
      ctx.beginPath();
      ctx.arc(sx, sy, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#4ade80';
      ctx.fillRect(ex - 5, ey - 5, 10, 10);
    }

    // Allied towers
    for (const tw of data.towers) {
      const [px, py] = toPx(tw.x, tw.z);
      ctx.fillStyle = tw.isSource ? '#f59e0b' : 'rgba(96, 165, 250, 0.85)';
      ctx.beginPath();
      ctx.arc(px, py, tw.isSource ? 6 : 3.5, 0, Math.PI * 2);
      ctx.fill();
      if (tw.isSource) {
        ctx.strokeStyle = 'rgba(251, 191, 36, 0.8)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(px, py, 11, 0, Math.PI * 2);
        ctx.stroke();
      }
    }

    // Live enemy blips
    const [rx, ry] = toPx(aim.x, aim.z);
    const radiusPxX = (data.blastRadius / (data.halfW * 2)) * w;
    const radiusPxY = (data.blastRadius / (data.halfD * 2)) * h;
    const radPx = (radiusPxX + radiusPxY) * 0.5;
    const coreRadPx = radPx * 0.42;

    for (const e of data.enemies) {
      const [px, py] = toPx(e.x, e.z);
      const inside = Math.hypot(e.x - aim.x, e.z - aim.z) <= data.blastRadius;
      ctx.fillStyle = e.isBoss
        ? '#f43f5e'
        : inside
        ? '#fde047'
        : e.flying
        ? '#38bdf8'
        : '#fb923c';
      const r = e.isBoss ? 7.5 : inside ? 4.5 : 3.5;
      ctx.beginPath();
      ctx.arc(px, py, r, 0, Math.PI * 2);
      ctx.fill();
      if (e.isBoss || inside) {
        ctx.strokeStyle = e.isBoss ? '#fecdd3' : '#fef08a';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(px, py, r + 3.5, 0, Math.PI * 2);
        ctx.stroke();
      }
    }

    // Glowing Circular Holographic Orbital Reticle
    const grad = ctx.createRadialGradient(rx, ry, coreRadPx * 0.2, rx, ry, radPx * 1.1);
    grad.addColorStop(0, 'rgba(239, 68, 68, 0.28)');
    grad.addColorStop(0.45, 'rgba(45, 212, 191, 0.2)');
    grad.addColorStop(0.9, 'rgba(45, 212, 191, 0.08)');
    grad.addColorStop(1, 'rgba(45, 212, 191, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(rx, ry, radPx * 1.1, 0, Math.PI * 2);
    ctx.fill();

    // Outer segmented ring
    ctx.strokeStyle = 'rgba(94, 234, 212, 0.9)';
    ctx.lineWidth = 2.2;
    ctx.setLineDash([18, 8]);
    ctx.beginPath();
    ctx.arc(rx, ry, radPx, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    // Middle concentric optical ring
    ctx.strokeStyle = 'rgba(153, 246, 228, 0.55)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(rx, ry, radPx * 0.72, 0, Math.PI * 2);
    ctx.stroke();

    // Inner direct-hit ring (100% damage zone)
    ctx.strokeStyle = 'rgba(251, 146, 60, 0.85)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(rx, ry, coreRadPx, 0, Math.PI * 2);
    ctx.stroke();

    // Crosshair lines + glowing red laser designator dot
    ctx.strokeStyle = 'rgba(153, 246, 228, 0.65)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(rx - radPx - 14, ry);
    ctx.lineTo(rx - 10, ry);
    ctx.moveTo(rx + 10, ry);
    ctx.lineTo(rx + radPx + 14, ry);
    ctx.moveTo(rx, ry - radPx - 14);
    ctx.lineTo(rx, ry - 10);
    ctx.moveTo(rx, ry + 10);
    ctx.lineTo(rx, ry + radPx + 14);
    ctx.stroke();

    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.arc(rx, ry, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#fecaca';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(rx, ry, 8, 0, Math.PI * 2);
    ctx.stroke();

    // Subtle scanline overlay across optical feed
    ctx.fillStyle = 'rgba(0, 0, 0, 0.14)';
    for (let y = 0; y < h; y += 4) {
      ctx.fillRect(0, y, w, 1);
    }
  }, [data, aim]);

  const handleCanvasMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (e.buttons === 1) {
      const wpos = screenToWorld(e.clientX, e.clientY);
      if (wpos) setAim(wpos);
    }
  };

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const wpos = screenToWorld(e.clientX, e.clientY);
    if (wpos) setAim(wpos);
  };

  if (!data) return null;

  return (
    <div className="pointer-events-auto fixed inset-0 z-[85] flex items-center justify-center bg-black/78 p-3 backdrop-blur-[2px]">
      {/* Ruggedized Handheld Tactical Tablet Bezel */}
      <div className="relative w-full max-w-4xl rounded-[14px] border-[6px] border-[#252822] bg-[#171a16] shadow-[0_24px_64px_rgba(0,0,0,0.88),inset_0_0_0_2px_#495043] overflow-hidden">
        {/* Top Bezel Telemetry Bar */}
        <div className="flex items-center justify-between border-b border-[#2b544d] bg-[#0e1916] px-4 py-2 font-mono text-[10px] text-[#8eead9]">
          <div className="flex items-center gap-2">
            <Radio className="h-3.5 w-3.5 text-teal-400 animate-pulse" />
            <span className="font-bold uppercase tracking-[0.16em]">
              ORBITAL DESIGNATOR · {data.mapName.toUpperCase()}
            </span>
          </div>
          <div className="flex items-center gap-3">
            <span className="hidden sm:inline text-[#6fb8ac]">
              GRID X:{aim.x.toFixed(1)} · Z:{aim.z.toFixed(1)}
            </span>
            <button
              onClick={onClose}
              className="inline-flex items-center gap-1 border border-[#44544c] bg-[#1a241f] px-2 py-0.5 text-[10px] font-bold uppercase text-[#d8e3dc] hover:border-amber-400 cursor-pointer"
            >
              <X className="h-3 w-3" />
              Abort
            </button>
          </div>
        </div>

        {/* Main Optical Display + Side Telemetry Panels */}
        <div className="grid grid-cols-1 md:grid-cols-12 bg-[#0a1310]">
          {/* Left Side Telemetry Rail */}
          <div className="hidden md:flex md:col-span-2 flex-col justify-between border-r border-[#1f423c] bg-[#0b1613] p-2.5 font-mono text-[9px] text-[#78cfc1]">
            <div className="space-y-2">
              <div className="border border-[#24534b] bg-[#0d1f1a] p-1.5">
                <div className="text-[7px] text-[#5c9c91]">SATELLITE</div>
                <div className="font-bold text-emerald-300">HELIOS-4</div>
              </div>
              <div className="border border-[#24534b] bg-[#0d1f1a] p-1.5">
                <div className="text-[7px] text-[#5c9c91]">BLAST RAD</div>
                <div className="font-bold text-amber-300">{data.blastRadius.toFixed(1)}m</div>
              </div>
              <div className="border border-[#24534b] bg-[#0d1f1a] p-1.5">
                <div className="text-[7px] text-[#5c9c91]">PENETRATION</div>
                <div className="font-bold text-teal-200">NUCLEAR</div>
              </div>
            </div>
            <div className="space-y-1 text-[8px] text-[#5f9c92]">
              <div>● BOSS: RED</div>
              <div>● LOCKED: YEL</div>
              <div>● ALLY: BLU</div>
            </div>
          </div>

          {/* Center Interactive Battlefield Optical Canvas */}
          <div className="relative md:col-span-8 bg-[#0c1411] p-2">
            <canvas
              ref={canvasRef}
              onClick={handleCanvasClick}
              onPointerMove={handleCanvasMove}
              className="w-full h-auto cursor-crosshair border border-[#2d665d] block touch-none"
            />
            <div className="pointer-events-none absolute left-4 top-4 font-mono text-[9px] uppercase tracking-[0.14em] text-teal-200/80">
              Click or drag on map to designate target
            </div>
            {bossLocked && (
              <div className="pointer-events-none absolute right-4 top-4 inline-flex items-center gap-1 border border-rose-400/80 bg-rose-950/85 px-2 py-0.5 font-mono text-[9px] font-bold uppercase text-rose-200 animate-pulse">
                <ShieldAlert className="h-3 w-3" />
                BOSS LOCKED · 75% HP STRIKE
              </div>
            )}
          </div>

          {/* Right Side Fire Control Panel */}
          <div className="md:col-span-2 flex md:flex-col items-center md:items-stretch justify-between gap-2 border-t md:border-t-0 md:border-l border-[#1f423c] bg-[#0b1613] p-2.5 font-mono text-[10px]">
            <div className="flex md:flex-col gap-2">
              <div className="border border-[#24534b] bg-[#0d1f1a] px-2 py-1.5 text-center">
                <div className="text-[7px] text-[#5c9c91]">TARGETS</div>
                <div className={`text-sm font-extrabold ${lockedCount > 0 ? 'text-amber-300' : 'text-slate-400'}`}>
                  {lockedCount}
                </div>
              </div>
              <div className="border border-[#24534b] bg-[#0d1f1a] px-2 py-1.5 text-center">
                <div className="text-[7px] text-[#5c9c91]">STATUS</div>
                <div className={`text-[10px] font-bold ${data.ready ? 'text-emerald-300' : 'text-amber-400'}`}>
                  {data.ready ? 'ARMED' : `${data.cooldown.toFixed(0)}s`}
                </div>
              </div>
            </div>

            <button
              disabled={!data.ready}
              onClick={() => {
                onConfirmStrike(towerId, aim);
                onClose();
              }}
              className={`flex items-center justify-center gap-1.5 px-3 py-3 border font-stencil text-xs font-extrabold uppercase tracking-[0.1em] transition ${
                data.ready
                  ? 'border-amber-200 bg-[#f0ad42] text-[#14110b] hover:bg-amber-300 shadow-[0_0_20px_rgba(240,173,66,0.5)] cursor-pointer'
                  : 'border-[#3e4c46] bg-[#18211d] text-[#6d7c76] cursor-not-allowed'
              }`}
            >
              <Crosshair className="h-4 w-4 shrink-0" />
              <span>FIRE</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
