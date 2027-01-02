import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Compass,
  Fuel,
  Lock,
  Play,
  Radio,
  RotateCcw,
  Shield,
  Sparkles,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { speakConvoyBanter, stopConvoyBanter } from '../game/audio';
import {
  CAMPAIGN_OPERATIONS,
  CampaignMapNode,
  SANDBOX_LEVEL_REQ,
  isCampaignNodeUnlocked,
  isDifficultyUnlocked,
  isSandboxUnlocked,
} from '../game/campaign';
import { HumveeConvoyScene } from '../game/convoyScene';
import type { DifficultyId } from '../game/types';
import { ConvoyTheaterMap } from './ConvoyTheaterMap';
import { ConvoyChallengeList, ConvoyEventList, type ConvoyEventId } from './ConvoyMissionBoard';
import { CHALLENGES, type PlayerProfile } from '../game/profile';

interface HumveeConvoyScreenProps {
  initialDifficulty: DifficultyId;
  initialSandbox: boolean;
  profile: PlayerProfile;
  onDeployChallenge: (challengeId: string) => void;
  accountLevel: number;
  completedCampaignNodes: readonly string[];
  onSelectNodeDeploy: (node: CampaignMapNode, isSandbox: boolean) => void;
  onReturnToBase: () => void;
  onEngineAudio: (level: number) => void;
  onSlapSfx: () => void;
  onIdroidBootSfx?: () => void;
  onPaperUnfoldSfx?: () => void;
  onRadioChirp?: () => void;
  muted?: boolean;
  onUiClick: () => void;
  onSelectEventDeploy: (eventId: ConvoyEventId) => void;
}

const ARRIVAL_STAGES = [
  { label: 'ARRIVING AT AO', detail: 'Convoy decelerating · Brakes locked · Perimeter clear', pct: 32 },
  { label: 'PREPPING RECON DRONE', detail: 'Spinning rotors · Gimbal calibration · RF uplink sync', pct: 68 },
  { label: 'DRONE AIRBORNE · UPLINK LIVE', detail: 'Visual feed locked · Transferring tactical command', pct: 100 },
] as const;

const WEATHER_LABELS: Record<CampaignMapNode['theme']['weather'], string> = {
  clear: 'CLEAR SKIES',
  rain: 'HEAVY RAIN',
  snow: 'ALPINE SNOW',
  dust: 'DUST HAZE',
  ember: 'VOLCANIC ASH',
};

export const HumveeConvoyScreen: React.FC<HumveeConvoyScreenProps> = ({
  initialDifficulty,
  initialSandbox,
  profile,
  onDeployChallenge,
  accountLevel,
  completedCampaignNodes,
  onSelectNodeDeploy,
  onReturnToBase,
  onEngineAudio,
  onSlapSfx,
  onIdroidBootSfx,
  onPaperUnfoldSfx,
  onRadioChirp,
  muted = false,
  onUiClick,
  onSelectEventDeploy,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const sceneRef = useRef<HumveeConvoyScene | null>(null);
  const slapSfxRef = useRef(onSlapSfx);
  slapSfxRef.current = onSlapSfx;
  const idroidSfxRef = useRef(onIdroidBootSfx);
  idroidSfxRef.current = onIdroidBootSfx;
  const paperSfxRef = useRef(onPaperUnfoldSfx);
  paperSfxRef.current = onPaperUnfoldSfx;

  // Difficulty is locked to what the Commander picked at the Command Post.
  const activeOp: DifficultyId = initialDifficulty;
  const sandboxMode: boolean = initialSandbox;
  const [selectedKey, setSelectedKey] = useState<string>(`${initialDifficulty}:map1`);
  const [mapReady, setMapReady] = useState(false);
  const [slapBubble, setSlapBubble] = useState(false);
  const [slapMessage, setSlapMessage] = useState(
    'ARE YOU KIDDING ME?! Pick a map already before I turn this rig around!'
  );
  const [slapFlash, setSlapFlash] = useState(false);
  const [tab, setTab] = useState<'sectors' | 'challenges' | 'events'>('sectors');
  const [voiceOn, setVoiceOn] = useState(true);
  const [fuelPct, setFuelPct] = useState(100);
  const [idleSec, setIdleSec] = useState(0);
  const voiceRef = useRef(true);
  voiceRef.current = voiceOn && !muted;
  const chirpRef = useRef(onRadioChirp);
  chirpRef.current = onRadioChirp;
  const fuelRef = useRef(100);
  const idleRef = useRef(0);
  const lastSlapRef = useRef(0);
  const turnBackRef = useRef(false);
  const returnRef = useRef(onReturnToBase);
  returnRef.current = onReturnToBase;
  const [arrivalStage, setArrivalStage] = useState<number | null>(null);
  const arrivalTimersRef = useRef<number[]>([]);

  const op = CAMPAIGN_OPERATIONS[activeOp];
  const isPaperMap = !sandboxMode && (activeOp === 'elite' || activeOp === 'expert' || activeOp === 'nightmare');
  const isNightmareConvoy = !sandboxMode && activeOp === 'nightmare';
  const opUnlocked = sandboxMode ? isSandboxUnlocked(accountLevel) : isDifficultyUnlocked(activeOp, accountLevel);

  const selectedNode = useMemo(() => {
    return op.nodes.find((n) => n.key === selectedKey) ?? op.nodes[0];
  }, [op, selectedKey]);

  const selectedUnlocked = sandboxMode
    ? isSandboxUnlocked(accountLevel)
    : isCampaignNodeUnlocked(selectedNode, completedCampaignNodes, accountLevel);

  // Mount isolated 3D Humvee Convoy scene & start twin-diesel rumble
  useEffect(() => {
    const el = mountRef.current;
    if (!el) return;

    const initialPaper =
      !initialSandbox &&
      (initialDifficulty === 'elite' || initialDifficulty === 'expert' || initialDifficulty === 'nightmare');
    const convoy = new HumveeConvoyScene(el, initialSandbox ? 'sandbox' : initialDifficulty, {
      onSlapImpact: () => {
        slapSfxRef.current();
        setSlapFlash(true);
        setSlapBubble(true);
        window.setTimeout(() => setSlapFlash(false), 180);
      },
      onSlapEnd: () => {
        if (!turnBackRef.current) {
          window.setTimeout(() => setSlapBubble(false), 2600);
        }
      },
      onMapAnimStart: (mode) => {
        setMapReady(false);
        if (mode === 'paper') paperSfxRef.current?.();
        else if (mode === 'idroid') idroidSfxRef.current?.();
      },
      onMapReady: () => {
        setMapReady(true);
      },
    });
    convoy.setEwJammed(initialPaper);
    convoy.setNightmareMode(!initialSandbox && initialDifficulty === 'nightmare');
    convoy.setMapMode(initialPaper ? 'paper' : 'idroid');
    sceneRef.current = convoy;
    onEngineAudio(0.85);

    return () => {
      for (const id of arrivalTimersRef.current) window.clearTimeout(id);
      arrivalTimersRef.current = [];
      stopConvoyBanter();
      onEngineAudio(0);
      convoy.dispose();
      sceneRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Update 3D windshield biome, EW globe state & rain live
  useEffect(() => {
    sceneRef.current?.setBiome(sandboxMode ? 'sandbox' : activeOp);
    sceneRef.current?.setEwJammed(isPaperMap);
    sceneRef.current?.setRainEnabled(selectedNode.theme.weather === 'rain');
    sceneRef.current?.setNightmareMode(isNightmareConvoy);
  }, [activeOp, sandboxMode, isPaperMap, selectedNode.theme.weather, isNightmareConvoy]);

  // Continuous fuel gauge (1.85x faster burn in Nightmare), idle smack across ALL tabs,
  // and furious turn-back at <= 10% fuel (fuel can dip all the way to 0% during turn-back).
  useEffect(() => {
    if (arrivalStage !== null) return;
    let sendHome = 0;
    const drainPerTick = ((100 / 45) * (isNightmareConvoy ? 1.85 : 1)) / 2; // 500ms tick
    const slapEverySec = isNightmareConvoy ? 9 : 14;

    const timer = window.setInterval(() => {
      idleRef.current += 0.5;
      setIdleSec(Math.floor(idleRef.current));

      const nextFuel = Math.max(0, fuelRef.current - drainPerTick);
      fuelRef.current = nextFuel;
      setFuelPct(Math.round(nextFuel));

      if (!turnBackRef.current && nextFuel <= 10) {
        turnBackRef.current = true;
        const msg = isNightmareConvoy
          ? '10% fuel with drones on our tail! Turning back to base!'
          : '10% fuel! That is it — turning back to base!';
        setSlapMessage(
          isNightmareConvoy
            ? '10% FUEL WITH DRONES ON OUR TAIL! THAT\'S IT — TURNING BACK TO BASE!'
            : '10% FUEL! THAT\'S IT — TURNING BACK TO BASE!'
        );
        chirpRef.current?.();
        if (voiceRef.current) speakConvoyBanter(msg, 'driver', false);
        sceneRef.current?.triggerDriverSlap();
        sceneRef.current?.triggerArrival();
        setSlapBubble(true);
        sendHome = window.setTimeout(() => {
          setSlapBubble(false);
          returnRef.current();
        }, 1850);
      } else if (!turnBackRef.current && idleRef.current - lastSlapRef.current >= slapEverySec) {
        lastSlapRef.current = idleRef.current;
        const text = isNightmareConvoy
          ? 'HEY! Drones are melting our hood — pick a sector or event RIGHT NOW!'
          : tab === 'sectors'
          ? 'HEY! Quit staring at the map and pick a sector!'
          : 'HEY! Pick an event or mission before we burn the tank!';
        setSlapMessage(text);
        chirpRef.current?.();
        if (voiceRef.current) {
          speakConvoyBanter(
            isNightmareConvoy
              ? 'Commander, drones are everywhere! Pick a drop zone now!'
              : tab === 'sectors'
              ? 'Quit staring at the map, Commander. Pick a sector!'
              : 'Radio check! Pick a mission before we run dry!',
            idleRef.current > 20 ? 'radio' : 'driver',
            false
          );
        }
        sceneRef.current?.triggerDriverSlap();
        setSlapBubble(true);
      }
    }, 500);
    return () => {
      window.clearInterval(timer);
      window.clearTimeout(sendHome);
    };
  }, [arrivalStage, isNightmareConvoy, tab]);

  const handleReplayMap = () => {
    if (arrivalStage !== null) return;
    onUiClick();
    setMapReady(false);
    sceneRef.current?.replayMapAnimation();
  };

  const handleDeployWithArrival = () => {
    if (!selectedUnlocked || arrivalStage !== null) return;
    onUiClick();
    setSlapBubble(false);
    setArrivalStage(0);
    sceneRef.current?.triggerArrival();
    onEngineAudio(0.32);

    const t1 = window.setTimeout(() => setArrivalStage(1), 820);
    const t2 = window.setTimeout(() => {
      setArrivalStage(2);
      onEngineAudio(0.08);
    }, 1680);
    const t3 = window.setTimeout(() => {
      onSelectNodeDeploy(selectedNode, sandboxMode);
    }, 2350);
    arrivalTimersRef.current = [t1, t2, t3];
  };

  return (
    <div className="pointer-events-auto fixed inset-0 z-[70] overflow-hidden bg-[#0a0d0b] select-none">
      {/* Full-viewport 3D Humvee Convoy Canvas */}
      <div ref={mountRef} className="absolute inset-0 h-full w-full" />

      {/* Brief comedy slap red flash */}
      {slapFlash && (
        <div className="pointer-events-none fixed inset-0 z-30 bg-red-500/35" />
      )}

      {/* Subtle cabin vignette */}
      <div
        className="pointer-events-none fixed inset-0 z-10"
        style={{
          background:
            'radial-gradient(circle at 46% 42%, transparent 48%, rgba(5,8,6,0.68) 100%)',
        }}
      />

      {/* Top HUD Bar */}
      <div className="fixed left-3 right-3 top-3 z-20 flex flex-wrap items-center justify-between gap-2">
        <button
          onClick={() => {
            onUiClick();
            onReturnToBase();
          }}
          className="inline-flex items-center gap-1.5 border border-[#4c564e] bg-[#141a15]/88 px-3 py-1.5 font-stencil text-xs font-bold tracking-[0.12em] text-[#ede7d5] hover:border-[#f0ad42] cursor-pointer"
        >
          <ArrowLeft className="h-3.5 w-3.5 text-[#f0ad42]" />
          RETURN TO BASE
        </button>

        <div className="flex items-center gap-2">
          <div className={`inline-flex items-center gap-1.5 border bg-[#141a15]/88 px-2.5 py-1 font-mono text-[10px] font-bold uppercase tracking-[0.14em] ${fuelPct <= 10 ? 'border-red-500 text-red-300' : isNightmareConvoy ? 'border-red-500/60 text-red-200' : 'border-[#4c564e] text-[#c2ac7c]'}`}>
            <Fuel className={`h-3.5 w-3.5 ${fuelPct <= 15 ? 'text-red-400 animate-pulse' : 'text-amber-400'}`} />
            <span>{fuelPct <= 0 ? 'FUEL EMPTY' : `FUEL ${fuelPct}%`}</span>
            {isNightmareConvoy && <span className="text-[9px] text-red-400">· 1.85×</span>}
          </div>
          <button
            type="button"
            onClick={() => {
              onUiClick();
              setVoiceOn((v) => {
                if (v) stopConvoyBanter();
                return !v;
              });
            }}
            className="inline-flex items-center gap-1 border border-[#4c564e] bg-[#141a15]/88 px-2 py-1 font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-[#ede7d5] hover:border-[#48d1e8] cursor-pointer"
            title="Toggle Convoy Radio Voice"
          >
            {voiceOn && !muted ? (
              <Volume2 className="h-3.5 w-3.5 text-[#48d1e8]" />
            ) : (
              <VolumeX className="h-3.5 w-3.5 text-[#8a948c]" />
            )}
            <span className="hidden sm:inline">{voiceOn && !muted ? 'VOICE' : 'SILENT'}</span>
          </button>
          <div className="hidden sm:inline-flex items-center gap-1.5 border border-[#2d5259] bg-[#0b181c]/88 px-2.5 py-1 font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[#48d1e8]">
            <span>{isNightmareConvoy ? 'UNDER ATTACK' : 'CONVOY EN ROUTE'}</span>
            <span className="text-[#6aa2ab]">· {idleSec}s</span>
          </div>
        </div>
      </div>

      {/* Impatient Driver Speech Bubble */}
      {slapBubble && (
        <div className="pointer-events-none fixed left-4 top-20 z-30 max-w-xs animate-bounce sm:left-10 sm:top-24" style={{ animationIterationCount: 2, animationDuration: '0.45s' }}>
          <div className={`relative rounded-[3px] border-2 px-4 py-2.5 shadow-[0_6px_24px_rgba(0,0,0,0.65)] ${fuelPct <= 10 ? 'border-red-500 bg-[#230e0d]/95' : 'border-amber-400 bg-[#1a120d]/95'}`}>
            <div className={`font-mono text-[10px] font-extrabold uppercase tracking-[0.18em] ${fuelPct <= 10 ? 'text-red-400' : 'text-amber-400'}`}>
              SMACK! · DRIVER
            </div>
            <div className="mt-1 text-sm font-bold leading-snug text-white">
              &ldquo;{slapMessage}&rdquo;
            </div>
            <div className={`absolute -bottom-2 left-8 h-3.5 w-3.5 rotate-45 border-b-2 border-r-2 ${fuelPct <= 10 ? 'border-red-500 bg-[#230e0d]' : 'border-amber-400 bg-[#1a120d]'}`} />
          </div>
        </div>
      )}

      {/* Passenger Mounted Tactical Map Frame (Digital Tablet vs Physical Field Clipboard) */}
      <div
        className={`fixed bottom-3 left-3 right-3 z-20 flex max-h-[64vh] flex-col overflow-hidden shadow-[0_12px_40px_rgba(0,0,0,0.72)] backdrop-blur-[2px] md:bottom-5 md:left-auto md:right-5 md:top-16 md:w-[465px] md:max-h-none lg:w-[505px] short:bottom-1 short:left-auto short:right-1 short:top-12 short:w-[390px] short:max-h-none ${
          isPaperMap
            ? 'border-2 border-[#6e5c3e] bg-[#2a2319]/92'
            : 'border border-[#2f6069] bg-[#0a161a]/90'
        }`}
      >
        <div
          className={`flex shrink-0 items-center justify-between border-b px-3.5 py-2 short:hidden ${
            isPaperMap
              ? 'border-[#5c4c34] bg-[#362c1e]/95'
              : 'border-[#254950] bg-[#0d1f24]/95'
          }`}
        >
          <div className="min-w-0">
            <div
              className={`font-mono text-[9px] font-bold uppercase tracking-[0.2em] ${
                isPaperMap ? 'text-[#e5c27b]' : 'text-[#48d1e8]'
              }`}
            >
              {isPaperMap ? 'Field Map Clipboard · GPS Jammed' : 'Tactical Sat-Link Map · GPS Online'}
            </div>
            <h2 className="truncate font-stencil text-base font-extrabold tracking-[0.12em] text-white">
              {sandboxMode ? 'SANDBOX WARGAME' : `${op.codename} · ${op.title}`}
            </h2>
          </div>
        </div>

        {/* Mission board tabs */}
        <div className="grid shrink-0 grid-cols-3 gap-1 border-b border-[#213e44] bg-[#081316] p-1.5">
          {(
            [
              ['sectors', 'Operations'],
              ['challenges', `Challenges ${profile.completedChallenges.length}/${CHALLENGES.length}`],
              ['events', 'Events'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              disabled={arrivalStage !== null}
              onClick={() => {
                onUiClick();
                setTab(id);
              }}
              className={`min-h-[34px] border font-stencil text-[11px] font-bold uppercase tracking-[0.1em] cursor-pointer ${
                tab === id
                  ? 'border-[#f0ad42] bg-[#302916] text-[#f5d590]'
                  : 'border-[#2b4950] bg-[#0e1f24] text-[#9ec2c9] hover:border-[#48d1e8]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {tab === 'challenges' && (
          <ConvoyChallengeList profile={profile} disabled={arrivalStage !== null} onDeploy={onDeployChallenge} />
        )}
        {tab === 'events' && <ConvoyEventList disabled={arrivalStage !== null} onDeploy={onSelectEventDeploy} />}

        {tab === 'sectors' && (
        <div className="flex min-h-0 flex-1 flex-col short:block short:overflow-y-auto">
        {/* Locked Mode Bar (Difficulty chosen at Command Post) + Replay Map Animation */}
        <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-[#213e44] bg-[#0a181c] px-2.5 py-1.5">
          <div className="flex items-center gap-2 min-w-0">
            <span
              className={`inline-flex items-center gap-1 border px-2 py-1 font-stencil text-[10px] font-bold uppercase tracking-[0.08em] ${
                isNightmareConvoy
                  ? 'border-red-500 bg-red-950/60 text-red-200'
                  : sandboxMode
                  ? 'border-[#48d1e8] bg-[#13323b] text-[#d6f5fb]'
                  : 'border-[#f0ad42] bg-[#302916] text-[#f5d590]'
              }`}
            >
              {sandboxMode ? (
                <Sparkles className="h-3 w-3 text-[#48d1e8]" />
              ) : (
                <Shield className="h-3 w-3" style={{ color: op.accentHex }} />
              )}
              <span>{sandboxMode ? 'SANDBOX' : activeOp}</span>
            </span>
            <button
              disabled={arrivalStage !== null}
              onClick={() => {
                onUiClick();
                onReturnToBase();
              }}
              className="font-mono text-[9px] font-bold uppercase tracking-[0.12em] text-[#9ec2c9] underline underline-offset-2 hover:text-[#f0ad42] cursor-pointer"
            >
              Change mode at base
            </button>
          </div>
          <button
            disabled={arrivalStage !== null}
            onClick={handleReplayMap}
            className="inline-flex items-center gap-1 border border-[#2b4950] bg-[#0e1f24] px-2 py-1 font-mono text-[9px] font-bold uppercase tracking-[0.1em] text-[#9ec2c9] hover:border-[#48d1e8] hover:text-white cursor-pointer"
            title={isPaperMap ? 'Replay physical paper map unfold' : 'Replay iDroid hologram boot-up'}
          >
            <RotateCcw className="h-3 w-3" />
            <span>{isPaperMap ? 'Refold Map' : 'Reboot iDroid'}</span>
          </button>
        </div>

        {/* Dual-Aesthetic Real Tactical Map (iDroid Dot-Matrix vs Physical Paper) */}
        <ConvoyTheaterMap
          op={op}
          selectedNode={selectedNode}
          sandboxMode={sandboxMode}
          isPaperMap={isPaperMap}
          isNightmare={isNightmareConvoy}
          interactive={mapReady}
          accountLevel={accountLevel}
          completedCampaignNodes={completedCampaignNodes}
          onSelectNode={(key) => {
            if (arrivalStage !== null || !mapReady) return;
            onUiClick();
            setSelectedKey(key);
          }}
        />

        {/* Selected Sector Briefing & Deploy CTA */}
        <div className="flex flex-1 flex-col justify-between gap-2.5 overflow-y-auto p-3.5 short:contents">
          <div className="space-y-1.5">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <div className="font-mono text-[9px] uppercase tracking-[0.16em] text-[#48d1e8]">
                  {selectedNode.region}
                </div>
                <h3 className="truncate font-stencil text-lg font-extrabold tracking-[0.06em] text-white">
                  {selectedNode.name}
                </h3>
              </div>
              <span className="shrink-0 border border-[#4c564e] bg-[#141f22] px-2 py-0.5 font-mono text-[9px] font-bold uppercase text-[#c2ac7c]">
                {WEATHER_LABELS[selectedNode.theme.weather]}
              </span>
            </div>

            <p className="text-xs leading-snug text-[#c8dce0]">
              {selectedNode.description}
            </p>

            <div className="grid grid-cols-3 gap-1.5 pt-1 font-mono text-[10px]">
              <div className="border border-[#25454b] bg-[#0d1c20] px-2 py-1">
                <div className="text-[8px] uppercase text-[#7aa3ab]">Waves</div>
                <div className="font-bold text-white">{op.maxWaves}</div>
              </div>
              <div className="border border-[#25454b] bg-[#0d1c20] px-2 py-1">
                <div className="text-[8px] uppercase text-[#7aa3ab]">Cash</div>
                <div className="font-bold text-[#f0ad42]">
                  {sandboxMode ? '$99,999' : `$${op.startCash.toLocaleString()}`}
                </div>
              </div>
              <div className="border border-[#25454b] bg-[#0d1c20] px-2 py-1">
                <div className="text-[8px] uppercase text-[#7aa3ab]">Reward</div>
                <div className="font-bold text-[#9ec278]">+{selectedNode.rewardCredits} CR</div>
              </div>
            </div>
          </div>

          <div className="space-y-1.5 short:sticky short:bottom-0 short:z-10 short:bg-[#0a161a] short:p-1.5">
            {!opUnlocked && (
              <div className="border border-[#9e2a24]/70 bg-[#2a1412] px-2.5 py-1.5 text-center font-mono text-[10px] text-[#f0b4b0]">
                LOCKED · Requires Level {sandboxMode ? SANDBOX_LEVEL_REQ : op.levelReq} (Current: Lv.{accountLevel})
              </div>
            )}
            {opUnlocked && !selectedUnlocked && (
              <div className="border border-[#9a8458]/70 bg-[#2a2315] px-2.5 py-1.5 text-center font-mono text-[10px] text-[#e8c682]">
                {selectedNode.order === 4
                  ? 'Clear Map 3 (Crossroads Hub) to unlock this theater front.'
                  : `Clear Map ${selectedNode.order - 1} first to advance.`}
              </div>
            )}
            <button
              disabled={!selectedUnlocked || arrivalStage !== null || !mapReady}
              onClick={handleDeployWithArrival}
              className={`flex min-h-[46px] w-full items-center justify-center gap-2 font-stencil text-sm font-extrabold uppercase tracking-[0.14em] transition ${
                selectedUnlocked && arrivalStage === null && mapReady
                  ? 'fob-btn-amber cursor-pointer'
                  : 'border border-[#3d4d52] bg-[#131e21] text-[#6d7e82] cursor-not-allowed'
              }`}
            >
              <Play className="h-4 w-4 fill-current" />
              {arrivalStage !== null
                ? 'Arriving at AO...'
                : !mapReady
                ? isPaperMap
                  ? 'Unfolding Map...'
                  : 'Booting iDroid...'
                : sandboxMode
                ? 'Deploy Sandbox'
                : 'Deploy'}
            </button>
          </div>
        </div>
        </div>
        )}
      </div>

      {/* Animated AO Arrival & Recon Drone Prep Sequence */}
      {arrivalStage !== null && (
        <div className="pointer-events-auto fixed inset-0 z-40 flex flex-col items-center justify-end pb-14 sm:justify-center sm:pb-0 bg-gradient-to-t from-[#050907]/90 via-[#050907]/45 to-transparent">
          <div className="mx-4 w-full max-w-md border border-[#f0ad42]/75 bg-[#0b120f]/92 px-5 py-4 shadow-[0_12px_42px_rgba(0,0,0,0.8)] backdrop-blur-sm">
            <div className="flex items-center gap-3.5">
              {/* Spinning Recon Quad-Rotor Emblem */}
              <div className="relative flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-[#48d1e8]/70 bg-[#0d1f26]">
                <Compass
                  className={`h-6 w-6 text-[#48d1e8] ${arrivalStage >= 1 ? 'animate-spin' : 'animate-pulse'}`}
                  style={{ animationDuration: arrivalStage >= 2 ? '0.45s' : '1.4s' }}
                />
                {arrivalStage >= 1 && (
                  <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full bg-emerald-400 animate-ping" />
                )}
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5 font-mono text-[9px] font-bold uppercase tracking-[0.18em] text-[#f0ad42]">
                  <Radio className="h-3 w-3" />
                  <span>{selectedNode.name} · {isPaperMap ? 'NO GPS' : 'SAT-LINK'}</span>
                </div>
                <div className="mt-0.5 font-stencil text-lg font-extrabold tracking-[0.12em] text-white">
                  {ARRIVAL_STAGES[arrivalStage].label}
                </div>
                <div className="font-mono text-[10px] text-[#b9c7c2]">
                  {ARRIVAL_STAGES[arrivalStage].detail}
                </div>
              </div>
            </div>

            {/* Stage progress bar */}
            <div className="mt-3.5 h-1.5 w-full overflow-hidden border border-[#3d4d44] bg-[#0e1511]">
              <div
                className="h-full transition-all duration-500 ease-out"
                style={{
                  width: `${ARRIVAL_STAGES[arrivalStage].pct}%`,
                  background: arrivalStage >= 2
                    ? 'linear-gradient(90deg, #34d399, #48d1e8)'
                    : 'linear-gradient(90deg, #f0ad42, #48d1e8)',
                }}
              />
            </div>

            <div className="mt-2 flex items-center justify-between font-mono text-[9px] uppercase tracking-[0.12em]">
              <span className={arrivalStage >= 0 ? 'text-emerald-300' : 'text-slate-500'}>
                [1] Brakes Set
              </span>
              <span className={arrivalStage >= 1 ? 'text-emerald-300' : 'text-slate-500'}>
                [2] Rotors &amp; Optics
              </span>
              <span className={arrivalStage >= 2 ? 'text-cyan-300 font-bold' : 'text-slate-500'}>
                [3] Airborne
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
