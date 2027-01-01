import React, { useMemo, useState } from 'react';
import {
  Volume2,
  VolumeX,
  Music,
  Play,
  Square,
  X,
  Radio,
  ChevronLeft,
  ChevronRight,
  SlidersHorizontal,
} from 'lucide-react';
import { MUSIC_LIBRARY, MusicCategory, MusicTrack } from '../game/audio';
import { GAME_EVENTS, GameEventDef } from '../game/events';

/* ---------------- Fictional Rank Insignia (chevrón / bar / star) ---------------- */
function getRankTitle(level: number): { code: string; name: string; chevrons: number; bars: number; stars: number } {
  if (level >= 40) return { code: 'CMD', name: 'Field Marshal', chevrons: 0, bars: 0, stars: 3 };
  if (level >= 30) return { code: 'GEN', name: 'Brigadier', chevrons: 0, bars: 0, stars: 2 };
  if (level >= 22) return { code: 'COL', name: 'Commandant', chevrons: 0, bars: 0, stars: 1 };
  if (level >= 15) return { code: 'MAJ', name: 'Major', chevrons: 0, bars: 2, stars: 0 };
  if (level >= 10) return { code: 'CPT', name: 'Captain', chevrons: 0, bars: 1, stars: 0 };
  if (level >= 6) return { code: 'SGT', name: 'Sergeant', chevrons: 3, bars: 0, stars: 0 };
  if (level >= 3) return { code: 'CPL', name: 'Corporal', chevrons: 2, bars: 0, stars: 0 };
  return { code: 'PVT', name: 'Trooper', chevrons: 1, bars: 0, stars: 0 };
}

export const RankInsignia: React.FC<{ level: number; size?: number }> = ({ level, size = 34 }) => {
  const rank = getRankTitle(level);
  return (
    <div
      className="flex shrink-0 items-center justify-center border border-[#6b5b3c] bg-[#1a1f16]"
      style={{ width: size, height: size }}
      title={`${rank.name} (LV ${level})`}
    >
      <svg width={size * 0.72} height={size * 0.72} viewBox="0 0 24 24" fill="none" aria-hidden="true">
        {rank.stars > 0 && (
          <>
            {Array.from({ length: rank.stars }).map((_, idx) => {
              const cx = rank.stars === 1 ? 12 : rank.stars === 2 ? 7 + idx * 10 : 4.5 + idx * 7.5;
              const cy = 12;
              return (
                <polygon
                  key={idx}
                  points={`${cx},${cy - 4.2} ${cx + 1.2},${cy - 1.3} ${cx + 4.3},${cy - 1.3} ${cx + 1.8},${cy + 0.6} ${cx + 2.7},${cy + 3.6} ${cx},${cy + 1.8} ${cx - 2.7},${cy + 3.6} ${cx - 1.8},${cy + 0.6} ${cx - 4.3},${cy - 1.3} ${cx - 1.2},${cy - 1.3}`}
                  fill="#f0ad42"
                  stroke="#5e3a07"
                  strokeWidth="0.6"
                />
              );
            })}
          </>
        )}
        {rank.bars > 0 &&
          Array.from({ length: rank.bars }).map((_, idx) => {
            const x = rank.bars === 1 ? 9 : 6 + idx * 7;
            return <rect key={idx} x={x} y={4} width={5} height={16} fill="#f0ad42" stroke="#5e3a07" strokeWidth="0.8" />;
          })}
        {rank.chevrons > 0 &&
          Array.from({ length: rank.chevrons }).map((_, idx) => {
            const base = rank.chevrons === 1 ? 14 : rank.chevrons === 2 ? 11 + idx * 5.2 : 8 + idx * 4.5;
            return (
              <path
                key={idx}
                d={`M4 ${base + 2.5} L12 ${base - 3} L20 ${base + 2.5}`}
                stroke="#d99026"
                strokeWidth="2.6"
                strokeLinecap="square"
              />
            );
          })}
      </svg>
    </div>
  );
};

/* ---------------- Dog Tag Profile Card ---------------- */
export const DogTagCard: React.FC<{
  level: number;
  xp: number;
  xpToNext: number;
  credits: number;
  wins: number;
  onOpenSettings?: () => void;
}> = ({ level, xp, xpToNext, credits, wins, onOpenSettings }) => {
  const rank = getRankTitle(level);
  const pct = Math.max(0, Math.min(100, xpToNext > 0 ? Math.round((xp / xpToNext) * 100) : 100));
  const serial = `VG-${String(level).padStart(2, '0')}${String(wins).padStart(3, '0')}-47`;

  return (
    <div className="fob-panel-olive flex min-w-[248px] max-w-[330px] items-center gap-3 px-3 py-2.5">
      {/* Dog-tag notch & chain hole */}
      <div className="hidden h-10 w-1.5 flex-col items-center justify-between py-0.5 sm:flex">
        <span className="h-2.5 w-2.5 rounded-full border border-[#6b5b3c] bg-[#121610]" />
        <span className="h-3 w-0.5 bg-[#536146]" />
      </div>

      <RankInsignia level={level} size={40} />

      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <div className="font-stencil truncate text-[15px] leading-none font-extrabold text-[#ede7d5]">
              {rank.code} · {rank.name}
            </div>
            <div className="mt-0.5 font-mono text-[10px] tracking-wider text-[#9a927d]">
              ID {serial} · LV {level}
            </div>
          </div>
          <div className="text-right">
            <div className="font-mono text-sm font-bold tabular-nums text-[#f0ad42]">
              ${credits.toLocaleString()}
            </div>
            <div className="font-mono text-[9px] uppercase tracking-wider text-[#c9c0a8]">
              {wins} {wins === 1 ? 'WIN' : 'WINS'}
            </div>
          </div>
        </div>

        <div className="mt-1.5 flex items-center gap-2">
          <div className="h-2 flex-1 border border-[#4c564e] bg-[#121610] p-[1px]">
            <div
              className="h-full bg-[#c2ac7c] transition-all duration-300"
              style={{ width: `${pct}%` }}
            />
          </div>
          <span className="font-mono text-[9px] tabular-nums text-[#c9c0a8]">
            {xp}/{xpToNext}
          </span>
        </div>
      </div>

      {onOpenSettings && (
        <button
          onClick={onOpenSettings}
          title="Radio & Audio Settings"
          aria-label="Open Radio and Audio Settings"
          className="fob-btn-steel flex min-h-[44px] min-w-[44px] items-center justify-center text-[#c2ac7c] hover:text-[#ede7d5] sm:min-h-[38px] sm:min-w-[38px]"
        >
          <SlidersHorizontal className="h-4 w-4" />
        </button>
      )}
    </div>
  );
};

/* ---------------- Event Banner (driven solely from GAME_EVENTS) ---------------- */
export const EventBanner: React.FC<{
  index: number;
  onPrev: () => void;
  onNext: () => void;
  onSelectEvent: (ev: GameEventDef) => void;
}> = ({ index, onPrev, onNext, onSelectEvent }) => {
  const safeIdx = ((index % GAME_EVENTS.length) + GAME_EVENTS.length) % GAME_EVENTS.length;
  const ev = GAME_EVENTS[safeIdx];

  return (
    <div
      className="fob-panel relative w-full max-w-[340px] overflow-hidden"
      style={{ borderColor: ev.colors.border }}
    >
      <div className="h-1.5 w-full" style={{ backgroundColor: ev.colors.accent }} />
      <div className="px-3 py-2.5">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span
                className="px-1.5 py-0.5 font-mono text-[9px] font-bold uppercase tracking-widest"
                style={{ backgroundColor: ev.colors.ctaBg, color: ev.colors.ctaText }}
              >
                {ev.classification}
              </span>
              <span className="font-mono text-[9px] uppercase tracking-wider text-[#9a927d]">
                {ev.dates}
              </span>
            </div>
            <button
              onClick={() => onSelectEvent(ev)}
              className="mt-1 text-left transition hover:opacity-90"
            >
              <div className="font-stencil text-lg leading-tight font-extrabold text-[#ede7d5]">
                {ev.name}
              </div>
              <div className="mt-0.5 line-clamp-2 text-[11px] leading-snug text-[#c9c0a8]">
                {ev.subtitle}
              </div>
            </button>
          </div>
        </div>

        <div className="mt-2 flex items-center justify-between gap-2 border-t border-[#343b35] pt-2">
          <span className="font-mono text-[10px] uppercase tracking-wider text-[#c2ac7c]">
            {ev.waveLabel}
          </span>
          <div className="flex items-center gap-1">
            <button
              onClick={onPrev}
              aria-label="Previous operation"
              className="fob-btn-steel flex h-8 w-8 items-center justify-center text-[#c9c0a8] hover:text-[#ede7d5]"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <span className="font-mono text-[10px] tabular-nums text-[#9a927d]">
              {safeIdx + 1}/{GAME_EVENTS.length}
            </span>
            <button
              onClick={onNext}
              aria-label="Next operation"
              className="fob-btn-steel flex h-8 w-8 items-center justify-center text-[#c9c0a8] hover:text-[#ede7d5]"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
            <button
              onClick={() => onSelectEvent(ev)}
              className="fob-btn-amber ml-1 px-2.5 py-1 text-[11px]"
            >
              OPEN
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

/* ---------------- Stamped Report Badge (Victory / Defeat) ---------------- */
export const StampedReportBadge: React.FC<{
  label: string;
  tone: 'victory' | 'defeat' | 'amber';
  className?: string;
}> = ({ label, tone, className = '' }) => {
  const color =
    tone === 'victory'
      ? 'text-[#b6cf8a] border-[#9bb56c]'
      : tone === 'defeat'
        ? 'text-[#d9534b] border-[#c83e37]'
        : 'text-[#f0ad42] border-[#d99026]';
  return <span className={`fob-stamp text-sm sm:text-base ${color} ${className}`}>{label}</span>;
};

/* ---------------- Radio Wave Warning Toast ---------------- */
export const RadioWaveBanner: React.FC<{
  message: string;
  isBoss?: boolean;
  onDismiss?: () => void;
}> = ({ message, isBoss = false, onDismiss }) => {
  return (
    <div
      className={`radio-slide-in pointer-events-auto mx-auto flex max-w-md items-center gap-2.5 border px-3 py-1.5 ${
        isBoss
          ? 'border-[#c83e37] bg-[#2a1514] text-[#f3d4d2]'
          : 'border-[#9a8458] bg-[#1e241b] text-[#ede7d5]'
      }`}
    >
      <Radio className={`h-4 w-4 shrink-0 ${isBoss ? 'text-[#e0564f]' : 'text-[#f0ad42]'}`} />
      <div className="min-w-0 flex-1">
        <span className="font-mono text-[9px] font-bold uppercase tracking-widest text-[#c2ac7c]">
          {isBoss ? 'FLASH PRIORITY // ' : 'COMMS // '}
        </span>
        <span className="font-stencil text-xs tracking-wider">{message}</span>
      </div>
      {onDismiss && (
        <button
          onClick={onDismiss}
          aria-label="Dismiss radio alert"
          className="text-[#c9c0a8] hover:text-[#ede7d5]"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      )}
    </div>
  );
};

/* ---------------- Audio & Soundtrack Radio Console Modal ---------------- */
const CATEGORY_ORDER: MusicCategory[] = ['Lobby', 'Maps', 'Bosses', 'Events', 'Seasonal'];

export const AudioRadioModal: React.FC<{
  open: boolean;
  onClose: () => void;
  musicVolume: number;
  sfxVolume: number;
  musicMuted: boolean;
  sfxMuted: boolean;
  activeTrack: MusicTrack | null;
  previewTrack: MusicTrack | null;
  effectsQuality: 'low' | 'high';
  onMusicVolume: (v: number) => void;
  onSfxVolume: (v: number) => void;
  onToggleMusicMute: () => void;
  onToggleSfxMute: () => void;
  onPreviewTrack: (track: MusicTrack) => void;
  onStopPreview: () => void;
  onToggleEffectsQuality: () => void;
  radioCommsEnabled?: boolean;
  onToggleRadioComms?: () => void;
  onTestClick?: () => void;
}> = ({
  open,
  onClose,
  musicVolume,
  sfxVolume,
  musicMuted,
  sfxMuted,
  activeTrack,
  previewTrack,
  effectsQuality,
  onMusicVolume,
  onSfxVolume,
  onToggleMusicMute,
  onToggleSfxMute,
  onPreviewTrack,
  onStopPreview,
  onToggleEffectsQuality,
  radioCommsEnabled = true,
  onToggleRadioComms,
  onTestClick,
}) => {
  const [cat, setCat] = useState<MusicCategory>('Maps');

  const tracks = useMemo(
    () => MUSIC_LIBRARY.filter((t) => t.category === cat),
    [cat],
  );

  if (!open) return null;

  const currentMeta = MUSIC_LIBRARY.find((t) => t.id === (previewTrack ?? activeTrack));

  return (
    <div className="fixed inset-0 z-[90] flex items-center justify-center bg-[#0b0e0b]/85 p-3">
      <div className="fob-panel flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden">
        <div className="fob-hazard h-1.5 w-full" />
        <div className="flex items-center justify-between border-b border-[#4c564e] bg-[#1a1f19] px-4 py-3">
          <div className="flex items-center gap-2.5">
            <Radio className="h-5 w-5 text-[#f0ad42]" />
            <div>
              <h2 className="font-stencil text-xl font-extrabold leading-none text-[#ede7d5]">
                FIELD RADIO &amp; AUDIO CONSOLE
              </h2>
              <div className="mt-0.5 font-mono text-[10px] uppercase tracking-wider text-[#9a927d]">
                OFFLINE SYNTHESIZED SCORE · 19 ORIGINAL TRACKS
              </div>
            </div>
          </div>
          <button
            onClick={onClose}
            aria-label="Close radio settings"
            className="fob-btn-steel flex min-h-[44px] min-w-[44px] items-center justify-center sm:min-h-[38px] sm:min-w-[38px]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4">
          {/* Separate Music & SFX Volume Sliders */}
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="fob-panel-canvas p-3">
              <div className="mb-2 flex items-center justify-between">
                <span className="flex items-center gap-1.5 font-stencil text-sm font-bold text-[#ede7d5]">
                  <Music className="h-4 w-4 text-[#f0ad42]" /> MUSIC LEVEL
                </span>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs tabular-nums text-[#f0ad42]">
                    {musicMuted ? 'MUTED' : `${Math.round(musicVolume * 100)}%`}
                  </span>
                  <button
                    onClick={onToggleMusicMute}
                    className="fob-btn-steel px-2 py-1 font-mono text-[10px] uppercase"
                  >
                    {musicMuted ? 'UNMUTE' : 'MUTE'}
                  </button>
                </div>
              </div>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={musicMuted ? 0 : musicVolume}
                onChange={(e) => {
                  const v = parseFloat(e.target.value);
                  onMusicVolume(v);
                  if (musicMuted && v > 0) onToggleMusicMute();
                }}
                aria-label="Music volume"
                className="fob-slider w-full"
              />
            </div>

            <div className="fob-panel-canvas p-3">
              <div className="mb-2 flex items-center justify-between">
                <span className="flex items-center gap-1.5 font-stencil text-sm font-bold text-[#ede7d5]">
                  {sfxMuted ? (
                    <VolumeX className="h-4 w-4 text-[#c83e37]" />
                  ) : (
                    <Volume2 className="h-4 w-4 text-[#c2ac7c]" />
                  )}
                  EFFECTS LEVEL
                </span>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs tabular-nums text-[#c2ac7c]">
                    {sfxMuted ? 'MUTED' : `${Math.round(sfxVolume * 100)}%`}
                  </span>
                  <button
                    onClick={onToggleSfxMute}
                    className="fob-btn-steel px-2 py-1 font-mono text-[10px] uppercase"
                  >
                    {sfxMuted ? 'UNMUTE' : 'MUTE'}
                  </button>
                </div>
              </div>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={sfxMuted ? 0 : sfxVolume}
                onChange={(e) => {
                  const v = parseFloat(e.target.value);
                  onSfxVolume(v);
                  if (sfxMuted && v > 0) onToggleSfxMute();
                }}
                aria-label="Effects volume"
                className="fob-slider w-full"
              />
              {onTestClick && (
                <button
                  onClick={onTestClick}
                  className="fob-btn-steel mt-2 px-2.5 py-1 font-mono text-[10px] uppercase text-[#c2ac7c]"
                >
                  TEST RADIO CLICK
                </button>
              )}
            </div>
          </div>

          {/* Graphics / Performance toggle */}
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border border-[#4c564e] bg-[#1a1f19] px-3 py-2">
            <div>
              <div className="font-stencil text-sm font-bold text-[#ede7d5]">VISUAL DETAIL &amp; EFFECTS</div>
              <div className="font-mono text-[10px] text-[#9a927d]">
                LOW disables shadows &amp; extra mesh props for phones and older PCs.
              </div>
            </div>
            <button
              onClick={onToggleEffectsQuality}
              className={`min-h-[40px] px-3 font-stencil text-xs font-bold ${
                effectsQuality === 'low' ? 'fob-btn-amber' : 'fob-btn-steel text-[#ede7d5]'
              }`}
            >
              FX: {effectsQuality === 'low' ? 'LOW (FAST)' : 'HIGH'}
            </button>
          </div>

          {onToggleRadioComms && (
            <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 border border-[#4c564e] bg-[#1a1f19] px-3 py-2">
              <div>
                <div className="font-stencil text-sm font-bold text-[#ede7d5]">RADIO DIALOGUE / BANTER</div>
                <div className="font-mono text-[10px] text-[#9a927d]">
                  Tactical radio popups, character callouts, and voice-synth tones.
                </div>
              </div>
              <button
                type="button"
                onClick={onToggleRadioComms}
                className={`min-h-[40px] min-w-[84px] px-3 font-stencil text-xs font-bold ${
                  radioCommsEnabled ? 'fob-btn-amber' : 'fob-btn-steel text-[#9a927d]'
                }`}
              >
                {radioCommsEnabled ? 'ON' : 'OFF'}
              </button>
            </div>
          )}

          {/* Music Preview Player */}
          <div className="mt-4">
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <div className="font-stencil text-base font-bold text-[#ede7d5]">
                SOUNDTRACK PLAYER
              </div>
              <div className="flex items-center gap-2 font-mono text-[10px] text-[#c2ac7c]">
                <span>
                  {previewTrack ? 'PREVIEWING: ' : 'NOW PLAYING: '}
                  <strong className="text-[#f0ad42]">{currentMeta?.title ?? 'SILENT'}</strong>
                </span>
                {previewTrack && (
                  <button
                    onClick={onStopPreview}
                    className="fob-btn-danger flex items-center gap-1 px-2 py-1 font-mono text-[10px]"
                  >
                    <Square className="h-3 w-3" /> STOP
                  </button>
                )}
              </div>
            </div>

            {/* Category tabs */}
            <div className="mb-2 flex flex-wrap gap-1">
              {CATEGORY_ORDER.map((c) => {
                const count = MUSIC_LIBRARY.filter((t) => t.category === c).length;
                const active = cat === c;
                return (
                  <button
                    key={c}
                    onClick={() => setCat(c)}
                    className={`min-h-[38px] px-3 font-stencil text-xs font-bold ${
                      active
                        ? 'border border-[#f0ad42] bg-[#3d3420] text-[#f0ad42]'
                        : 'fob-btn-steel text-[#c9c0a8]'
                    }`}
                  >
                    {c === 'Maps' ? 'Sectors' : c} ({count})
                  </button>
                );
              })}
            </div>

            <div className="grid gap-1.5 sm:grid-cols-2">
              {tracks.map((track) => {
                const isPreviewing = previewTrack === track.id;
                const isActive = activeTrack === track.id && !previewTrack;
                return (
                  <div
                    key={track.id}
                    className={`flex items-center justify-between gap-2 border px-2.5 py-2 ${
                      isPreviewing || isActive
                        ? 'border-[#f0ad42] bg-[#2c2a1e]'
                        : 'border-[#3e473f] bg-[#1a1f19]'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="font-stencil truncate text-sm font-bold text-[#ede7d5]">
                          {track.title}
                        </span>
                        {isActive && (
                          <span className="bg-[#3d4732] px-1 font-mono text-[8px] font-bold text-[#d5ccb4]">
                            LIVE
                          </span>
                        )}
                      </div>
                      <div className="truncate font-mono text-[9px] text-[#9a927d]">
                        {track.mood} · {track.bpm} BPM · {track.keyLabel}
                      </div>
                    </div>
                    <button
                      onClick={() => (isPreviewing ? onStopPreview() : onPreviewTrack(track.id))}
                      aria-label={isPreviewing ? `Stop ${track.title}` : `Play ${track.title}`}
                      className={`flex min-h-[38px] min-w-[38px] shrink-0 items-center justify-center ${
                        isPreviewing ? 'fob-btn-danger' : 'fob-btn-steel text-[#f0ad42]'
                      }`}
                    >
                      {isPreviewing ? <Square className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
