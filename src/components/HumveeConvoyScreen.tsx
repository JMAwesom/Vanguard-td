import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Compass,
  Fuel,
  Lock,
  Play,
  Radio,
  Shield,
  Sparkles,
} from 'lucide-react';
import {
  CAMPAIGN_OPERATIONS,
  CAMPAIGN_OPERATION_LIST,
  CampaignMapNode,
  SANDBOX_LEVEL_REQ,
  isCampaignNodeUnlocked,
  getSideOps,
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
  onUiClick,
  onSelectEventDeploy,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const sceneRef = useRef<HumveeConvoyScene | null>(null);
  const slapSfxRef = useRef(onSlapSfx);
  slapSfxRef.current = onSlapSfx;

  const [activeOp, setActiveOp] = useState<DifficultyId>(initialDifficulty);
  const [sandboxMode, setSandboxMode] = useState<boolean>(initialSandbox);
  const [selectedKey, setSelectedKey] = useState<string>(`${initialDifficulty}:map1`);
  const [slapBubble, setSlapBubble] = useState(false);
  const [slapFlash, setSlapFlash] = useState(false);
  const [tab, setTab] = useState<'sectors' | 'challenges' | 'events'>('sectors');
  const [idleSec, setIdleSec] = useState(0);
  const fuelPct = Math.max(0, Math.round(100 - (idleSec * 100) / 45));
  const idleRef = useRef(0);
  const returnRef = useRef(onReturnToBase);
  returnRef.current = onReturnToBase;
  const [arrivalStage, setArrivalStage] = useState<number | null>(null);
  const arrivalTimersRef = useRef<number[]>([]);

  const op = CAMPAIGN_OPERATIONS[activeOp];
  const isPaperMap = !sandboxMode && (activeOp === 'elite' || activeOp === 'expert');
  const isNightmareConvoy = false;
  const opUnlocked = sandboxMode ? isSandboxUnlocked(accountLevel) : isDifficultyUnlocked(activeOp, accountLevel);

  const sideOps = useMemo(() => getSideOps(activeOp), [activeOp]);
  const selectedNode = useMemo(() => {
    return [...op.nodes, ...sideOps].find((n) => n.key === selectedKey) ?? op.nodes[0];
  }, [op, sideOps, selectedKey]);

  const selectedUnlocked = sandboxMode
    ? isSandboxUnlocked(accountLevel)
    : isCampaignNodeUnlocked(selectedNode, completedCampaignNodes, accountLevel);

  // Mount isolated 3D Humvee Convoy scene & start twin-diesel rumble
  useEffect(() => {
    const el = mountRef.current;
    if (!el) return;

    const convoy = new HumveeConvoyScene(el, initialSandbox ? 'sandbox' : initialDifficulty, {
      onSlapImpact: () => {
        slapSfxRef.current();
        setSlapFlash(true);
        setSlapBubble(true);
        window.setTimeout(() => setSlapFlash(false), 180);
      },
      onSlapEnd: () => {
        // Keep comic speech bubble visible a couple extra seconds after arm returns
        window.setTimeout(() => setSlapBubble(false), 2600);
      },
    });
    convoy.setEwJammed(!initialSandbox && (initialDifficulty === 'elite' || initialDifficulty === 'expert'));
    sceneRef.current = convoy;
    onEngineAudio(0.85);

    return () => {
      for (const id of arrivalTimersRef.current) window.clearTimeout(id);
      arrivalTimersRef.current = [];
      onEngineAudio(0);
      convoy.dispose();
      sceneRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Update 3D windshield biome & EW globe state live when difficulty/sandbox changes
  useEffect(() => {
    sceneRef.current?.setBiome(sandboxMode ? 'sandbox' : activeOp);
    sceneRef.current?.setEwJammed(isPaperMap);
    sceneRef.current?.setRainEnabled(selectedNode.theme.weather === 'rain');
    sceneRef.current?.setNightmareMode(isNightmareConvoy);
  }, [activeOp, sandboxMode, isPaperMap, selectedNode.theme.weather, isNightmareConvoy]);

  // 45s fuel cycle: 100% -> 0%. Head-slap reminder at 25s, then every 20s.
  // The clock stops while the player is reading Challenges or Events.
  useEffect(() => {
    if (arrivalStage !== null || tab !== 'sectors') return;
    let sendHome = 0;
    const timer = window.setInterval(() => {
      const elapsed = ++idleRef.current;
      setIdleSec(elapsed);
      if (elapsed >= 45) {
        window.clearInterval(timer);
        sceneRef.current?.triggerDriverSlap();
        sceneRef.current?.triggerArrival();
        setSlapBubble(true);
        sendHome = window.setTimeout(() => {
          setSlapBubble(false);
          returnRef.current();
        }, 4000);
      } else if (elapsed >= 25 && (elapsed - 25) % 20 === 0) {
        sceneRef.current?.triggerDriverSlap();
      }
    }, 1000);
    return () => {
      window.clearInterval(timer);
      window.clearTimeout(sendHome);
    };
  }, [arrivalStage, tab]);

  const handleSelectOp = (diff: DifficultyId) => {
    if (arrivalStage !== null) return;
    onUiClick();
    setSandboxMode(false);
    setActiveOp(diff);
    setSelectedKey(`${diff}:map1`);
  };

  const handleToggleSandbox = () => {
    if (arrivalStage !== null) return;
    onUiClick();
    setSandboxMode((v) => !v);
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
          <div className="inline-flex items-center gap-1.5 border border-[#4c564e] bg-[#141a15]/88 px-2.5 py-1 font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[#c2ac7c]">
            <Fuel className={`h-3.5 w-3.5 ${fuelPct <= 14 ? 'text-red-400 animate-pulse' : 'text-amber-400'}`} />
            <span>FUEL {fuelPct}%</span>
          </div>
          <div className="hidden sm:inline-flex items-center gap-1.5 border border-[#2d5259] bg-[#0b181c]/88 px-2.5 py-1 font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[#48d1e8]">
            <span>CONVOY EN ROUTE</span>
            <span className="text-[#6aa2ab]">· {idleSec}s</span>
          </div>
        </div>
      </div>

      {/* Impatient Driver Speech Bubble ("Out of Fuel" Easter Egg) */}
      {slapBubble && (
        <div className="pointer-events-none fixed left-4 top-20 z-30 max-w-xs animate-bounce sm:left-10 sm:top-24" style={{ animationIterationCount: 2, animationDuration: '0.45s' }}>
          <div className="relative rounded-[3px] border-2 border-amber-400 bg-[#1a120d]/95 px-4 py-2.5 shadow-[0_6px_24px_rgba(0,0,0,0.65)]">
            <div className="font-mono text-[10px] font-extrabold uppercase tracking-[0.18em] text-amber-400">
              SMACK! · DRIVER
            </div>
            <div className="mt-1 text-sm font-bold leading-snug text-white">
              &ldquo;ARE YOU KIDDING ME?! We burned the whole tank sitting here! Turning back to base—zero penalty!&rdquo;
            </div>
            <div className="absolute -bottom-2 left-8 h-3.5 w-3.5 rotate-45 border-b-2 border-r-2 border-amber-400 bg-[#1a120d]" />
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
        {/* Difficulty Switcher Strip */}
        <div className="flex shrink-0 flex-wrap items-center gap-1 border-b border-[#213e44] bg-[#0a181c] px-2.5 py-1.5">
          {CAMPAIGN_OPERATION_LIST.map((def) => {
            const unlocked = isDifficultyUnlocked(def.id, accountLevel);
            const active = !sandboxMode && activeOp === def.id;
            return (
              <button
                key={def.id}
                onClick={() => handleSelectOp(def.id)}
                className={`inline-flex items-center gap-1 border px-2 py-1 font-stencil text-[10px] font-bold uppercase tracking-[0.08em] transition cursor-pointer ${
                  active
                    ? 'border-[#f0ad42] bg-[#302916] text-[#f5d590]'
                    : 'border-[#2b4950] bg-[#0e1f24] text-[#9ec2c9] hover:border-[#48d1e8]'
                }`}
              >
                {unlocked ? (
                  <Shield className="h-3 w-3" style={{ color: def.accentHex }} />
                ) : (
                  <Lock className="h-2.5 w-2.5 text-[#8a8370]" />
                )}
                <span>{def.id}</span>
              </button>
            );
          })}
          <button
            onClick={handleToggleSandbox}
            className={`ml-auto inline-flex items-center gap-1 border px-2 py-1 font-stencil text-[10px] font-bold uppercase tracking-[0.08em] transition cursor-pointer ${
              sandboxMode
                ? 'border-[#48d1e8] bg-[#13323b] text-[#d6f5fb]'
                : 'border-[#2b4950] bg-[#0e1f24] text-[#9ec2c9] hover:border-[#48d1e8]'
            }`}
          >
            {isSandboxUnlocked(accountLevel) ? (
              <Sparkles className="h-3 w-3 text-[#48d1e8]" />
            ) : (
              <Lock className="h-2.5 w-2.5 text-[#8a8370]" />
            )}
            <span>Sandbox</span>
          </button>
        </div>

        {/* Dual-Aesthetic Real Tactical Map (Digital Dot-Matrix vs Folded Physical Paper) */}
        <ConvoyTheaterMap
          op={op}
          selectedNode={selectedNode}
          sandboxMode={sandboxMode}
          isPaperMap={isPaperMap}
          accountLevel={accountLevel}
          completedCampaignNodes={completedCampaignNodes}
          onSelectNode={(key) => {
            if (arrivalStage !== null) return;
            onUiClick();
            setSelectedKey(key);
          }}
        />

        {/* Optional side operations */}
        <div className="flex shrink-0 items-center gap-1 overflow-x-auto border-t border-[#213e44] bg-[#081316] px-2.5 py-1.5">
          <span className="shrink-0 font-mono text-[9px] font-bold uppercase tracking-[0.14em] text-[#7aa3ab]">Side Ops</span>
          {sideOps.map((node) => {
            const done = completedCampaignNodes.includes(node.key);
            return (
              <button
                key={node.key}
                disabled={arrivalStage !== null}
                onClick={() => {
                  onUiClick();
                  setSelectedKey(node.key);
                }}
                className={`min-h-[30px] shrink-0 border px-2 font-stencil text-[10px] font-bold uppercase tracking-[0.06em] cursor-pointer ${
                  selectedNode.key === node.key
                    ? 'border-[#f0ad42] bg-[#302916] text-[#f5d590]'
                    : 'border-[#2b4950] bg-[#0e1f24] text-[#9ec2c9] hover:border-[#48d1e8]'
                }`}
              >
                {done ? '✓ ' : ''}
                {node.name}
              </button>
            );
          })}
        </div>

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
              disabled={!selectedUnlocked || arrivalStage !== null}
              onClick={handleDeployWithArrival}
              className={`flex min-h-[46px] w-full items-center justify-center gap-2 font-stencil text-sm font-extrabold uppercase tracking-[0.14em] transition ${
                selectedUnlocked && arrivalStage === null
                  ? 'fob-btn-amber cursor-pointer'
                  : 'border border-[#3d4d52] bg-[#131e21] text-[#6d7e82] cursor-not-allowed'
              }`}
            >
              <Play className="h-4 w-4 fill-current" />
              {arrivalStage !== null
                ? 'Arriving at AO...'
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
