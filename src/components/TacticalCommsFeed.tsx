import React, { useEffect, useRef, useState } from 'react';
import { Volume2, VolumeX, X } from 'lucide-react';
import {
  SPEAKER_META,
  getSpeakerCadenceMs,
  type RadioCommsEvent,
  type RadioCommsLine,
  type RadioSpeaker,
} from '../game/radioComms';

interface ActiveTransmission {
  groupId: string;
  speaker: RadioSpeaker;
  fullText: string;
  visibleText: string;
  typingDone: boolean;
}

interface QueuedLine extends RadioCommsLine {
  groupId: string;
  priority: 'critical' | 'ambient';
}

interface TacticalCommsFeedProps {
  event: RadioCommsEvent | null;
  enabled: boolean;
  onToggleEnabled: () => void;
  onRadioOpen: (speaker: RadioSpeaker) => void;
  onRadioBlip: (speaker: RadioSpeaker, charCode: number) => void;
  onRadioClose: (speaker: RadioSpeaker) => void;
}

const AMBIENT_COOLDOWN_MS = 13500; // 12s–18s anti-spam gap between ambient banter groups
const AUTO_FADE_MS = 4800; // 4.5s–5.5s after line finishes typing
const BETWEEN_LINE_DELAY_MS = 1150;

function SpeakerPortrait({ speaker, accent }: { speaker: RadioSpeaker; accent: string }) {
  return (
    <svg viewBox="0 0 36 36" className="h-7 w-7 shrink-0" aria-hidden="true">
      {speaker === 'commander' && (
        <>
          <rect x="6" y="10" width="24" height="6" rx="1" fill={accent} opacity="0.28" stroke={accent} strokeWidth="1.5" />
          <path d="M10 16h16l-2 11a4 4 0 0 1-4 3h-4a4 4 0 0 1-4-3l-2-11Z" fill="#181c17" stroke={accent} strokeWidth="1.4" />
          <path d="M18 11l1.2 2.4h2.5l-2 1.4.8 2.4-2.5-1.4-2.5 1.4.8-2.4-2-1.4h2.5Z" fill={accent} />
        </>
      )}
      {speaker === 'scout' && (
        <>
          <circle cx="18" cy="18" r="11" fill="none" stroke={accent} strokeWidth="1.5" opacity="0.55" />
          <circle cx="18" cy="18" r="5" fill={accent} opacity="0.22" stroke={accent} strokeWidth="1.4" />
          <path d="M18 4v6M18 26v6M4 18h6M26 18h6" stroke={accent} strokeWidth="1.6" strokeLinecap="round" />
        </>
      )}
      {speaker === 'drone_op' && (
        <>
          <rect x="7" y="12" width="22" height="10" rx="2" fill={accent} opacity="0.2" stroke={accent} strokeWidth="1.5" />
          <circle cx="13" cy="17" r="2.2" fill={accent} />
          <circle cx="23" cy="17" r="2.2" fill={accent} />
          <path d="M14 26h8M18 22v4M12 8l6 4 6-4" stroke={accent} strokeWidth="1.4" strokeLinecap="round" fill="none" />
        </>
      )}
      {(speaker === 'jtac' || speaker === 'ac130' || speaker === 'vtol') && (
        <>
          <path d="M7 22l11-11 11 11" fill="none" stroke={accent} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M18 6v21" stroke={accent} strokeWidth="1.6" strokeLinecap="round" />
          <path d="M11 26h14" stroke={accent} strokeWidth="1.6" strokeLinecap="round" />
          {speaker === 'ac130' && (
            <circle cx="18" cy="18" r="12" fill="none" stroke={accent} strokeWidth="1.2" strokeDasharray="3 2.5" opacity="0.7" />
          )}
          {speaker === 'vtol' && (
            <path d="M6 14h5M25 14h5" stroke={accent} strokeWidth="2.2" strokeLinecap="round" />
          )}
        </>
      )}
      {(speaker === 'vance' || speaker === 'kaelen') && (
        <>
          <polygon points="18,4 30,11 28,26 18,32 8,26 6,11" fill={accent} opacity="0.18" stroke={accent} strokeWidth="1.6" />
          <path d="M11 16h14M13 21l5 4 5-4" stroke={accent} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          {speaker === 'kaelen' && <path d="M12 10h12" stroke={accent} strokeWidth="2" strokeLinecap="round" />}
        </>
      )}
    </svg>
  );
}

export const TacticalCommsFeed: React.FC<TacticalCommsFeedProps> = ({
  event,
  enabled,
  onToggleEnabled,
  onRadioOpen,
  onRadioBlip,
  onRadioClose,
}) => {
  const [active, setActive] = useState<ActiveTransmission | null>(null);
  const [waveTick, setWaveTick] = useState(0);
  const queueRef = useRef<QueuedLine[]>([]);
  const lastSeqRef = useRef<number>(0);
  const lastAmbientAtRef = useRef<number>(0);
  const typingTimerRef = useRef<number | null>(null);
  const fadeTimerRef = useRef<number | null>(null);
  const activeRef = useRef<ActiveTransmission | null>(null);

  const openCbRef = useRef(onRadioOpen);
  const blipCbRef = useRef(onRadioBlip);
  const closeCbRef = useRef(onRadioClose);
  openCbRef.current = onRadioOpen;
  blipCbRef.current = onRadioBlip;
  closeCbRef.current = onRadioClose;
  activeRef.current = active;

  const clearTimers = () => {
    if (typingTimerRef.current !== null) {
      window.clearTimeout(typingTimerRef.current);
      typingTimerRef.current = null;
    }
    if (fadeTimerRef.current !== null) {
      window.clearTimeout(fadeTimerRef.current);
      fadeTimerRef.current = null;
    }
  };

  const startNextLine = () => {
    clearTimers();
    const next = queueRef.current.shift();
    if (!next) {
      setActive(null);
      return;
    }
    const initial: ActiveTransmission = {
      groupId: next.groupId,
      speaker: next.speaker,
      fullText: next.text,
      visibleText: '',
      typingDone: false,
    };
    setActive(initial);
    setWaveTick((t) => t + 1);
    openCbRef.current(next.speaker);

    const cadence = getSpeakerCadenceMs(next.speaker);
    let idx = 0;

    const step = () => {
      if (idx >= next.text.length) {
        setActive((prev) => (prev ? { ...prev, typingDone: true, visibleText: next.text } : null));
        closeCbRef.current(next.speaker);
        const hasMoreInQueue = queueRef.current.length > 0;
        const delay = hasMoreInQueue ? BETWEEN_LINE_DELAY_MS : AUTO_FADE_MS;
        fadeTimerRef.current = window.setTimeout(() => {
          startNextLine();
        }, delay);
        return;
      }
      idx += 1;
      const ch = next.text[idx - 1];
      setActive((prev) =>
        prev ? { ...prev, visibleText: next.text.slice(0, idx), typingDone: false } : null,
      );
      if (ch && /[A-Za-z0-9]/.test(ch)) {
        // Play voice-synth blip roughly every 2nd alphanumeric char for authentic radio cadence
        if (idx % 2 === 1) {
          blipCbRef.current(next.speaker, ch.charCodeAt(0));
          setWaveTick((t) => t + 1);
        }
      }
      const pauseBoost = ch === '.' || ch === '!' || ch === '?' ? 140 : ch === ',' || ch === '—' ? 85 : 0;
      typingTimerRef.current = window.setTimeout(step, cadence + pauseBoost);
    };

    typingTimerRef.current = window.setTimeout(step, 90);
  };

  // Clear immediately if disabled
  useEffect(() => {
    if (!enabled) {
      clearTimers();
      queueRef.current = [];
      setActive(null);
    }
  }, [enabled]);

  // Handle incoming comms events from engine
  useEffect(() => {
    if (!event || event.seq <= lastSeqRef.current) return;
    lastSeqRef.current = event.seq;
    if (!enabled || !event.lines.length) return;

    const now = Date.now();
    if (event.priority === 'ambient') {
      if (now - lastAmbientAtRef.current < AMBIENT_COOLDOWN_MS && activeRef.current) {
        return;
      }
      if (now - lastAmbientAtRef.current < AMBIENT_COOLDOWN_MS && event.groupId !== 'map_intro') {
        return;
      }
      lastAmbientAtRef.current = now;
    }

    const mapped: QueuedLine[] = event.lines.map((line) => ({
      ...line,
      groupId: event.groupId,
      priority: event.priority,
    }));

    if (event.priority === 'critical') {
      // Critical callouts preempt ambient banter cleanly
      queueRef.current = [...mapped];
      startNextLine();
    } else {
      queueRef.current.push(...mapped);
      if (!activeRef.current) {
        startNextLine();
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [event, enabled]);

  useEffect(() => {
    return () => clearTimers();
  }, []);

  if (!enabled || !active) return null;

  const meta = SPEAKER_META[active.speaker];
  const barHeights = [0.35, 0.72, 1.0, 0.62, 0.85, 0.45];

  return (
    <div
      className="pointer-events-none fixed bottom-[118px] left-3 z-30 w-[min(360px,calc(100vw-24px))] sm:bottom-[108px] sm:left-4 short:bottom-auto short:top-[140px] short:left-2 short:w-60"
      role="status"
      aria-live="polite"
    >
      <div
        className="overflow-hidden rounded-[2px] border bg-[#10140f]/92 shadow-2xl backdrop-blur-sm transition-opacity duration-300"
        style={{ borderColor: meta.border }}
      >
        {/* Header bar */}
        <div
          className="flex items-center justify-between gap-2 border-b px-2.5 py-1.5"
          style={{ borderColor: `${meta.border}66`, backgroundColor: meta.badgeBg }}
        >
          <div className="flex min-w-0 items-center gap-2">
            <span
              className="h-2 w-2 shrink-0 rounded-full animate-pulse"
              style={{ backgroundColor: meta.accent }}
            />
            <span
              className="truncate font-stencil text-[11px] font-bold tracking-[0.08em]"
              style={{ color: meta.accent }}
            >
              {meta.callsign}
            </span>
            <span className="hidden truncate font-mono text-[9px] uppercase tracking-wider text-[#b5ae9a] sm:inline">
              {meta.role}
            </span>
          </div>

          <div className="pointer-events-auto flex shrink-0 items-center gap-1">
            <button
              type="button"
              onClick={onToggleEnabled}
              title="Disable radio comms dialogue"
              className="flex items-center gap-1 rounded-[2px] border border-[#4c564e] bg-[#1a2019] px-1.5 py-0.5 font-mono text-[9px] font-bold uppercase tracking-wider text-[#c9c0a8] hover:border-[#f0ad42] hover:text-[#f0ad42]"
            >
              {enabled ? <Volume2 className="h-2.5 w-2.5" /> : <VolumeX className="h-2.5 w-2.5" />}
              MUTE COMMS
            </button>
            <button
              type="button"
              onClick={() => {
                clearTimers();
                queueRef.current = [];
                setActive(null);
              }}
              aria-label="Dismiss radio message"
              className="flex h-5 w-5 items-center justify-center rounded-[2px] border border-[#4c564e] bg-[#1a2019] text-[#c9c0a8] hover:border-[#f0ad42] hover:text-white"
            >
              <X className="h-3 w-3" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex items-start gap-2.5 px-2.5 py-2">
          <div
            className="flex flex-col items-center gap-1 rounded-[2px] border px-1.5 py-1.5 short:hidden"
            style={{ borderColor: `${meta.border}55`, backgroundColor: '#161b15' }}
          >
            <SpeakerPortrait speaker={active.speaker} accent={meta.accent} />
            {/* Live animated waveform bars synced to voice-synth blips */}
            <div className="flex h-3 items-end gap-[2px]" aria-hidden="true">
              {barHeights.map((base, i) => {
                const phase = ((waveTick + i * 2) % 5) / 4;
                const hPct = active.typingDone
                  ? 18
                  : Math.max(22, Math.round((0.35 + phase * 0.65) * base * 100));
                return (
                  <span
                    key={i}
                    className="w-[2px] rounded-[1px] transition-all duration-75"
                    style={{
                      height: `${hPct}%`,
                      backgroundColor: active.typingDone ? `${meta.accent}55` : meta.accent,
                    }}
                  />
                );
              })}
            </div>
          </div>

          <p className="min-h-[38px] flex-1 font-mono text-[11px] leading-[1.45] text-[#ede7d5] short:min-h-0 short:text-[10px]">
            {active.visibleText}
            {!active.typingDone && (
              <span
                className="ml-0.5 inline-block h-3 w-1.5 align-middle animate-pulse"
                style={{ backgroundColor: meta.accent }}
              />
            )}
          </p>
        </div>
      </div>
    </div>
  );
};
