import React, { useMemo, useState } from 'react';
import {
  Check,
  Crosshair,
  Crown,
  Globe2,
  Lock,
  Play,
  Shield,
  Sparkles,
  X,
} from 'lucide-react';
import {
  CAMPAIGN_OPERATIONS,
  CAMPAIGN_OPERATION_LIST,
  CampaignMapNode,
  SANDBOX_LEVEL_REQ,
  getCountFrontsCleared,
  isAllFrontsCleared,
  isCampaignNodeUnlocked,
  isDifficultyUnlocked,
  isOperationComplete,
  isSandboxUnlocked,
} from '../game/campaign';
import {
  CHALLENGES,
  PlayerProfile,
  getChallengeLoadoutStatus,
} from '../game/profile';
import { DIFFICULTY_DEFINITIONS, DifficultyId, MAP_DEFINITIONS, TIER6_UPGRADES, TOWER_CONFIGS } from '../game/types';

interface GlobalCampaignModalProps {
  open: boolean;
  onClose: () => void;
  accountLevel: number;
  completedCampaignNodes: readonly string[];
  profile: PlayerProfile;
  onLaunchNode: (node: CampaignMapNode, isSandbox: boolean) => void;
  onLaunchChallenge: (challengeId: string) => void;
  onLaunchEvent?: (eventId: 'detour' | 'mire' | 'harbor' | 'storm_surge') => void;
  onPlayClick: () => void;
}

const NODE_LAYOUT: Record<CampaignMapNode['slot'], { x: number; y: number }> = {
  map1: { x: 14, y: 50 },
  map2: { x: 34, y: 50 },
  map3: { x: 54, y: 50 },
  front_a: { x: 82, y: 20 },
  front_b: { x: 82, y: 50 },
  front_c: { x: 82, y: 80 },
};

const WEATHER_LABELS: Record<CampaignMapNode['theme']['weather'], string> = {
  clear: 'CLEAR SKIES',
  rain: 'HEAVY RAIN',
  snow: 'ALPINE SNOW',
  dust: 'DUST HAZE',
  ember: 'VOLCANIC ASH',
};

export const GlobalCampaignModal: React.FC<GlobalCampaignModalProps> = ({
  open,
  onClose,
  accountLevel,
  completedCampaignNodes,
  profile,
  onLaunchNode,
  onLaunchChallenge,
  onLaunchEvent,
  onPlayClick,
}) => {
  const [mode, setMode] = useState<'operations' | 'challenges' | 'events'>('operations');
  const [activeOp, setActiveOp] = useState<DifficultyId>('easy');
  const [sandboxMode, setSandboxMode] = useState(false);
  const [selectedKey, setSelectedKey] = useState<string>('easy:map1');

  const op = CAMPAIGN_OPERATIONS[activeOp];
  const opUnlocked = sandboxMode ? isSandboxUnlocked(accountLevel) : isDifficultyUnlocked(activeOp, accountLevel);
  const frontsCleared = getCountFrontsCleared(activeOp, completedCampaignNodes);
  const opComplete = isOperationComplete(activeOp, completedCampaignNodes);
  const allCleared = isAllFrontsCleared(activeOp, completedCampaignNodes);

  const selectedNode = useMemo(() => {
    const found = op.nodes.find((n) => n.key === selectedKey);
    return found ?? op.nodes[0];
  }, [op, selectedKey]);

  const selectedUnlocked = sandboxMode
    ? isSandboxUnlocked(accountLevel)
    : isCampaignNodeUnlocked(selectedNode, completedCampaignNodes, accountLevel);

  if (!open) return null;

  const handleSelectOp = (diff: DifficultyId) => {
    onPlayClick();
    setMode('operations');
    setSandboxMode(false);
    setActiveOp(diff);
    setSelectedKey(`${diff}:map1`);
  };

  return (
    <div className="pointer-events-auto fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-3 md:p-6 short:p-1">
      <div className="fob-panel relative flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden border border-[#9a8458] short:max-h-full">
        <div className="fob-hazard-muted h-1.5 w-full shrink-0" />

        {/* Header */}
        <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-b border-[#4c564e] bg-[#171c16] px-4 py-3 short:gap-1 short:px-2 short:py-1">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center border border-[#48d1e8]/60 bg-[#0d2228] text-[#48d1e8] short:hidden">
              {mode === 'challenges' ? <Crown className="h-5 w-5 text-[#f0ad42]" /> : <Globe2 className="h-5 w-5" />}
            </div>
            <div>
              <h2 className="font-stencil text-lg font-extrabold tracking-[0.14em] text-[#ede7d5] md:text-xl short:text-sm">
                {mode === 'challenges'
                  ? 'GLOBAL OPS · CHALLENGES'
                  : mode === 'events'
                  ? 'GLOBAL OPS · SPECIAL EVENTS'
                  : 'GLOBAL OPERATIONS MAP'}
              </h2>
              <div className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#c2ac7c] short:hidden">
                {mode === 'challenges'
                  ? `${profile.completedChallenges.length} / ${CHALLENGES.length} Challenges Cleared · Owned towers auto-equip on deploy`
                  : mode === 'events'
                  ? 'Limited-Operation Scenarios · Unique Bosses & Rewards'
                  : sandboxMode
                  ? `Tactical Simulation · Sandbox (Lv.${SANDBOX_LEVEL_REQ}+ · $99,999 Cash)`
                  : `${op.codename} · ${op.title} · Threat ${op.threatRating}`}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Operations vs Challenges Picker */}
            <div className="flex border border-[#4c564e] bg-[#111612] p-0.5">
              <button
                onClick={() => {
                  onPlayClick();
                  setMode('operations');
                }}
                className={`flex items-center gap-1.5 px-3 py-1.5 font-stencil text-[11px] font-bold tracking-[0.1em] transition cursor-pointer ${
                  mode === 'operations'
                    ? 'bg-[#2a382c] text-[#48d1e8] border border-[#48d1e8]/60'
                    : 'text-[#c9c0a8] hover:text-white border border-transparent'
                }`}
              >
                <Globe2 className="h-3.5 w-3.5" />
                OPERATIONS
              </button>
              <button
                onClick={() => {
                  onPlayClick();
                  setMode('challenges');
                }}
                className={`flex items-center gap-1.5 px-3 py-1.5 font-stencil text-[11px] font-bold tracking-[0.1em] transition cursor-pointer ${
                  mode === 'challenges'
                    ? 'bg-[#362c17] text-[#f0ad42] border border-[#f0ad42]/70'
                    : 'text-[#c9c0a8] hover:text-white border border-transparent'
                }`}
              >
                <Crown className="h-3.5 w-3.5" />
                CHALLENGES ({profile.completedChallenges.length}/{CHALLENGES.length})
              </button>
              <button
                onClick={() => {
                  onPlayClick();
                  setMode('events');
                }}
                className={`flex items-center gap-1.5 px-3 py-1.5 font-stencil text-[11px] font-bold tracking-[0.1em] transition cursor-pointer ${
                  mode === 'events'
                    ? 'bg-[#172836] text-[#38bdf8] border border-[#38bdf8]/70'
                    : 'text-[#c9c0a8] hover:text-white border border-transparent'
                }`}
              >
                <Sparkles className="h-3.5 w-3.5" />
                EVENTS
              </button>
            </div>

            <button
              onClick={() => {
                onPlayClick();
                onClose();
              }}
              className="fob-btn-steel flex h-9 w-9 items-center justify-center text-[#ede7d5] hover:border-[#f0ad42]"
              title="Close Global Map"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {mode === 'challenges' ? (
          <div className="flex-1 overflow-y-auto bg-[#121713] p-4">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {CHALLENGES.map((ch) => {
                const completed =
                  profile.completedChallenges.includes(ch.id) ||
                  profile.unlockedTier6.includes(ch.unlocksTower);
                const apexInfo = TIER6_UPGRADES[ch.unlocksTower];
                const loadout = getChallengeLoadoutStatus(ch, profile);
                const diffCfg = DIFFICULTY_DEFINITIONS[ch.difficulty];
                const mapCfg = MAP_DEFINITIONS[ch.mapId];
                return (
                  <div
                    key={ch.id}
                    className={`flex flex-col justify-between gap-3 border p-3.5 ${
                      completed
                        ? 'border-[#7c9e59]/60 bg-[#162016]'
                        : 'border-[#4c564e] bg-[#1a2019]'
                    }`}
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="font-mono text-[9px] uppercase tracking-[0.14em] text-[#f0ad42]">
                            {diffCfg.name} · {mapCfg.name}
                          </div>
                          <h3 className="font-stencil text-base font-extrabold tracking-[0.06em] text-[#ede7d5]">
                            {ch.name}
                          </h3>
                        </div>
                        {completed && (
                          <span className="inline-flex items-center gap-1 border border-[#7c9e59]/60 bg-[#1d2e1b] px-2 py-0.5 font-mono text-[9px] font-bold text-[#9ec278]">
                            <Check className="h-3 w-3" /> CLEARED
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] leading-snug text-[#cfc6ae]">
                        Allowed: {ch.allowedTowers.map((t) => TOWER_CONFIGS[t].name).join(', ')}
                      </p>
                      <div className="border border-[#9a8458]/40 bg-[#232016] px-2 py-1 font-mono text-[10px] text-[#e8c682]">
                        <span className="font-bold">{ch.modifierName}:</span> {ch.modifierSummary}
                      </div>
                      <div className="font-mono text-[10px] text-[#9a927d]">
                        Reward: <span className="font-bold text-[#9ec278]">+{ch.rewardCredits} CR</span>
                        {apexInfo?.enabled ? ` · ${TOWER_CONFIGS[ch.unlocksTower].name} Apex` : ''}
                      </div>
                      {loadout.lockedTowers.length > 0 ? (
                        <div className="border border-[#9e2a24]/60 bg-[#2a1412] px-2 py-1 font-mono text-[10px] text-[#f0b4b0]">
                          {`Unlock required: ${loadout.lockedTowers.map((t) => TOWER_CONFIGS[t].name).join(', ')}`}
                        </div>
                      ) : loadout.missingTowers.length > 0 || loadout.restrictedTowers.length > 0 ? (
                        <div className="border border-[#f0ad42]/50 bg-[#2a2212] px-2 py-1 font-mono text-[10px] text-[#f5d08a]">
                          Owned · Will auto-equip required squad on deploy
                        </div>
                      ) : null}
                    </div>
                    {(() => {
                      const canLaunch = loadout.lockedTowers.length === 0;
                      const willAutoEquip =
                        canLaunch && (loadout.missingTowers.length > 0 || loadout.restrictedTowers.length > 0);
                      return (
                        <button
                          disabled={!canLaunch}
                          onClick={() => {
                            onPlayClick();
                            onLaunchChallenge(ch.id);
                          }}
                          className={`flex min-h-[40px] w-full items-center justify-center gap-2 font-stencil text-xs font-extrabold tracking-[0.12em] uppercase transition ${
                            canLaunch
                              ? 'fob-btn-amber cursor-pointer'
                              : 'border border-[#454d45] bg-[#1e231e] text-[#6d736d] cursor-not-allowed'
                          }`}
                        >
                          <Play className="h-3.5 w-3.5 fill-current" />
                          {willAutoEquip
                            ? 'AUTO-EQUIP & DEPLOY'
                            : completed
                            ? 'Replay Challenge'
                            : 'Deploy Challenge'}
                        </button>
                      );
                    })()}
                  </div>
                );
              })}
            </div>
          </div>
        ) : mode === 'events' ? (
          <div className="flex-1 overflow-y-auto bg-[#121713] p-4">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {[
                {
                  id: 'detour' as const,
                  title: 'DETOUR: STRANDED WORLD',
                  tag: '13 WAVES · TWO ENDINGS',
                  boss: 'ASTRAL SOVEREIGN (WING-TARGETABLE)',
                  reward: 'Clean Escape unlocks MELTDOWN + 1,200 CR · Bad Ending badge only',
                  desc: 'On-foot crash-landing survival event with Oxygen/Heat systems and Dropship repair stages.',
                  accent: 'border-fuchsia-500/50 bg-[#1a1324]',
                  tagColor: 'text-fuchsia-300',
                },
                {
                  id: 'mire' as const,
                  title: 'PROJECT MIRE',
                  tag: 'TOXIC FLOOD EVENT',
                  boss: 'MIRE LEVIATHAN',
                  reward: 'Unlocks MARKSMAN + Mutagen Core + 750 CR',
                  desc: 'Endure toxic rising water levels across flooded lowlands. Hidden badge awarded for Sniper-only clears.',
                  accent: 'border-lime-500/45 bg-[#151e14]',
                  tagColor: 'text-lime-300',
                },
                {
                  id: 'harbor' as const,
                  title: 'HARBOR LEVIATHAN',
                  tag: 'NAVAL SIEGE EVENT',
                  boss: 'TYPHOON DREADNOUGHT',
                  reward: 'Unlocks LEVIATHAN + 1,200 CR + Badge',
                  desc: 'Defend the naval drydock against an amphibious hover-battleship with storm squalls.',
                  accent: 'border-sky-500/50 bg-[#111b24]',
                  tagColor: 'text-sky-300',
                },
                {
                  id: 'storm_surge' as const,
                  title: 'STORM SURGE / SUBMERGED',
                  tag: 'FLASH FLOOD SURVIVAL',
                  boss: 'SUBMERGED ASSAULT WAVE',
                  reward: 'Bonus Credits & XP + Flood Tactics Mastery',
                  desc: 'Rapidly rising coastal flood submerges ground lanes—deploy on cliffs, water, or Supply Truck decks.',
                  accent: 'border-cyan-500/50 bg-[#101c22]',
                  tagColor: 'text-cyan-300',
                },
              ].map((ev) => (
                <div
                  key={ev.id}
                  className={`flex flex-col justify-between gap-3 border p-4 ${ev.accent}`}
                >
                  <div className="space-y-1.5">
                    <div className={`font-mono text-[10px] font-bold tracking-[0.16em] uppercase ${ev.tagColor}`}>
                      {ev.tag}
                    </div>
                    <h3 className="font-stencil text-base font-extrabold tracking-[0.08em] text-[#ede7d5]">
                      {ev.title}
                    </h3>
                    <p className="text-xs leading-relaxed text-[#cfc6ae]">{ev.desc}</p>
                    <div className="border border-white/10 bg-black/30 px-2.5 py-1.5 font-mono text-[10px] text-amber-200">
                      BOSS: {ev.boss}
                    </div>
                    <div className="font-mono text-[10px] text-emerald-300">{ev.reward}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      onPlayClick();
                      onLaunchEvent?.(ev.id);
                    }}
                    className="fob-btn-amber flex min-h-[40px] w-full items-center justify-center gap-2 font-stencil text-xs font-extrabold tracking-[0.12em] uppercase cursor-pointer"
                  >
                    <Play className="h-3.5 w-3.5 fill-current" />
                    DEPLOY EVENT
                  </button>
                </div>
              ))}
            </div>
          </div>
        ) : (
        <>
        {/* Operation Difficulty Tabs (Level-Gated) */}
        <div className="flex shrink-0 flex-wrap items-center gap-1.5 border-b border-[#404a42] bg-[#1d231c] px-4 py-2">
          {CAMPAIGN_OPERATION_LIST.map((def) => {
            const unlocked = isDifficultyUnlocked(def.id, accountLevel);
            const active = !sandboxMode && activeOp === def.id;
            const done = isOperationComplete(def.id, completedCampaignNodes);
            return (
              <button
                key={def.id}
                onClick={() => handleSelectOp(def.id)}
                className={`flex items-center gap-2 border px-3 py-1.5 text-left transition cursor-pointer ${
                  active
                    ? 'border-[#f0ad42] bg-[#36301f] text-[#ede7d5]'
                    : 'border-[#3f4940] bg-[#161b15] text-[#c9c0a8] hover:border-[#9a8458]'
                }`}
              >
                {unlocked ? (
                  done ? (
                    <Check className="h-3.5 w-3.5 text-[#9ec278]" />
                  ) : (
                    <Shield className="h-3.5 w-3.5" style={{ color: def.accentHex }} />
                  )
                ) : (
                  <Lock className="h-3.5 w-3.5 text-[#9a927d]" />
                )}
                <div className="leading-none">
                  <div className="font-stencil text-[11px] font-bold tracking-[0.1em] uppercase">
                    {def.id}
                  </div>
                  <div className="mt-0.5 font-mono text-[9px] text-[#9a927d]">
                    {def.maxWaves}w · Lv.{def.levelReq}
                  </div>
                </div>
              </button>
            );
          })}

          <button
            onClick={() => {
              onPlayClick();
              setSandboxMode((v) => !v);
            }}
            className={`ml-auto flex items-center gap-2 border px-3 py-1.5 transition cursor-pointer ${
              sandboxMode
                ? 'border-[#48d1e8] bg-[#102830] text-[#d6f5fb]'
                : 'border-[#3f4940] bg-[#161b15] text-[#c9c0a8] hover:border-[#48d1e8]'
            }`}
          >
            {isSandboxUnlocked(accountLevel) ? (
              <Sparkles className="h-3.5 w-3.5 text-[#48d1e8]" />
            ) : (
              <Lock className="h-3.5 w-3.5 text-[#9a927d]" />
            )}
            <div className="text-left leading-none">
              <div className="font-stencil text-[11px] font-bold tracking-[0.1em]">SANDBOX</div>
              <div className="mt-0.5 font-mono text-[9px] text-[#9a927d]">
                Lv.{SANDBOX_LEVEL_REQ} · $99,999
              </div>
            </div>
          </button>
        </div>

        {/* Main Content: Holographic 3-Front Crossroads + Node Briefing */}
        <div className="grid flex-1 grid-cols-1 gap-4 overflow-y-auto bg-[#121713] p-4 lg:grid-cols-12">
          {/* Left: Interactive Holographic Globe & 3-Front Crossroads Network */}
          <div className="flex flex-col gap-3 lg:col-span-8">
            <div className="fob-panel-olive border border-[#4c564e] bg-[#171d17] px-3.5 py-2.5 text-xs leading-relaxed text-[#d5ccb4]">
              <div className="mb-1 flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-[0.12em]">
                <span style={{ color: sandboxMode ? '#48d1e8' : op.accentHex }} className="font-bold">
                  {sandboxMode ? 'CLASSIFIED WARGAME SIMULATOR' : `${op.title} · ${op.faction}`}
                </span>
                <span className="text-[#9a927d]">
                  Fronts Cleared: {frontsCleared}/3
                  {allCleared ? ' · FULL BONUS EARNED' : opComplete ? ' · OP COMPLETE' : ''}
                </span>
              </div>
              <p className="italic text-[#cfc6ae]">
                &ldquo;
                {sandboxMode
                  ? 'Classified holographic wargame simulator allowing senior Commanders to test any tower loadout against any enemy wave across all unlocked maps.'
                  : op.lore}
                &rdquo;
              </p>
            </div>

            {/* Holographic Node Map Canvas */}
            <div className="relative h-[300px] w-full overflow-hidden border border-[#2d5259] bg-[#091519] sm:h-[340px]">
              {/* Subtle topographic graticule lines */}
              <svg className="absolute inset-0 h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="none">
                <defs>
                  <radialGradient id="holoGlobeGlow" cx="50%" cy="50%" r="46%">
                    <stop offset="0%" stopColor="#48d1e8" stopOpacity="0.22" />
                    <stop offset="70%" stopColor="#1c4a57" stopOpacity="0.08" />
                    <stop offset="100%" stopColor="#091519" stopOpacity="0" />
                  </radialGradient>
                </defs>
                <rect x="0" y="0" width="100" height="100" fill="url(#holoGlobeGlow)" />
                {/* Stylized Globe Circles */}
                <circle cx="50" cy="50" r="42" fill="none" stroke="#48d1e8" strokeOpacity="0.16" strokeWidth="0.35" />
                <ellipse cx="50" cy="50" rx="42" ry="18" fill="none" stroke="#48d1e8" strokeOpacity="0.12" strokeWidth="0.25" />
                <ellipse cx="50" cy="50" rx="22" ry="42" fill="none" stroke="#48d1e8" strokeOpacity="0.12" strokeWidth="0.25" />
                <line x1="8" y1="50" x2="92" y2="50" stroke="#48d1e8" strokeOpacity="0.12" strokeWidth="0.25" />
                <line x1="50" y1="8" x2="50" y2="92" stroke="#48d1e8" strokeOpacity="0.12" strokeWidth="0.25" />

                {/* Connection Links: Map 1 -> Map 2 -> Map 3 -> 3 Fronts */}
                {[
                  ['map1', 'map2'],
                  ['map2', 'map3'],
                  ['map3', 'front_a'],
                  ['map3', 'front_b'],
                  ['map3', 'front_c'],
                ].map(([a, b]) => {
                  const pA = NODE_LAYOUT[a as CampaignMapNode['slot']];
                  const pB = NODE_LAYOUT[b as CampaignMapNode['slot']];
                  const nodeB = op.nodes.find((n) => n.slot === b)!;
                  const unlocked = sandboxMode
                    ? isSandboxUnlocked(accountLevel)
                    : isCampaignNodeUnlocked(nodeB, completedCampaignNodes, accountLevel);
                  return (
                    <line
                      key={`${a}-${b}`}
                      x1={pA.x}
                      y1={pA.y}
                      x2={pB.x}
                      y2={pB.y}
                      stroke={unlocked ? '#48d1e8' : '#3d5257'}
                      strokeOpacity={unlocked ? 0.78 : 0.45}
                      strokeWidth={unlocked ? 0.65 : 0.4}
                      strokeDasharray={unlocked ? undefined : '1.4 1.4'}
                    />
                  );
                })}
              </svg>

              {/* Theater Region Headers */}
              <div className="pointer-events-none absolute left-3 top-2 font-mono text-[9px] uppercase tracking-[0.16em] text-[#48d1e8]/80">
                Linear Staging · Map 1 → 2 → 3 Crossroads
              </div>
              <div className="pointer-events-none absolute right-3 top-2 font-mono text-[9px] uppercase tracking-[0.16em] text-[#f0ad42]/90">
                3-Front Global Crossroads
              </div>

              {/* Interactive Map Nodes */}
              {op.nodes.map((node) => {
                const pos = NODE_LAYOUT[node.slot];
                const completed = completedCampaignNodes.includes(node.key);
                const unlocked = sandboxMode
                  ? isSandboxUnlocked(accountLevel)
                  : isCampaignNodeUnlocked(node, completedCampaignNodes, accountLevel);
                const active = selectedNode.key === node.key;
                return (
                  <button
                    key={node.key}
                    onClick={() => {
                      onPlayClick();
                      setSelectedKey(node.key);
                    }}
                    style={{ left: `${pos.x}%`, top: `${pos.y}%` }}
                    className={`absolute -translate-x-1/2 -translate-y-1/2 border px-2.5 py-2 text-left transition cursor-pointer w-[112px] sm:w-[138px] ${
                      active
                        ? 'z-20 border-[#f0ad42] bg-[#2a2719] text-[#ede7d5]'
                        : completed
                        ? 'z-10 border-[#7c9e59] bg-[#162417] text-[#dce8cf] hover:border-[#f0ad42]'
                        : unlocked
                        ? 'z-10 border-[#48d1e8]/70 bg-[#11262d] text-[#d6f5fb] hover:border-[#f0ad42]'
                        : 'z-10 border-[#364447] bg-[#121718]/90 text-[#7d8585] hover:border-[#5e6e70]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1 font-mono text-[8px] uppercase tracking-wider">
                      <span
                        className={
                          node.isCrossroads
                            ? 'text-[#f0ad42] font-bold'
                            : node.order === 4
                            ? 'text-[#48d1e8]'
                            : 'text-[#9a927d]'
                        }
                      >
                        {node.isCrossroads
                          ? 'Crossroads'
                          : node.slot === 'front_a'
                          ? 'Front A · EU'
                          : node.slot === 'front_b'
                          ? 'Front B · APAC'
                          : node.slot === 'front_c'
                          ? 'Front C · HL'
                          : `Map ${node.order}`}
                      </span>
                      {completed ? (
                        <Check className="h-3 w-3 text-[#9ec278]" />
                      ) : unlocked ? (
                        <Crosshair className="h-2.5 w-2.5 text-[#48d1e8]" />
                      ) : (
                        <Lock className="h-2.5 w-2.5 text-[#7d8585]" />
                      )}
                    </div>
                    <div className="mt-0.5 truncate text-[11px] font-bold leading-tight text-white">
                      {node.name}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right: Selected Node Tactical Briefing & Deploy */}
          <div className="flex flex-col justify-between gap-3 border border-[#4c564e] bg-[#1a2019] p-4 lg:col-span-4">
            <div className="space-y-3">
              <div>
                <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#48d1e8]">
                  {selectedNode.theaterLabel}
                </div>
                <h3 className="font-stencil text-xl font-extrabold tracking-[0.08em] text-[#ede7d5]">
                  {selectedNode.name}
                </h3>
                <div className="font-mono text-[10px] text-[#9a927d]">{selectedNode.region}</div>
              </div>

              <div className="border border-[#3f4840] bg-[#141813] p-3 text-xs leading-relaxed text-[#cfc6ae]">
                {selectedNode.description}
              </div>

              <div className="space-y-1.5 font-mono text-[11px]">
                <div className="flex justify-between border-b border-[#2e362f] pb-1">
                  <span className="text-[#9a927d]">Waves</span>
                  <span className="font-bold text-[#ede7d5]">{op.maxWaves} Waves</span>
                </div>
                <div className="flex justify-between border-b border-[#2e362f] pb-1">
                  <span className="text-[#9a927d]">Atmosphere</span>
                  <span className="text-[#c2ac7c]">{WEATHER_LABELS[selectedNode.theme.weather]}</span>
                </div>
                <div className="flex justify-between border-b border-[#2e362f] pb-1">
                  <span className="text-[#9a927d]">Starting Cash</span>
                  <span className="font-bold text-[#f0ad42]">
                    {sandboxMode ? '$99,999' : `$${op.startCash.toLocaleString()}`}
                  </span>
                </div>
                <div className="flex justify-between pb-1">
                  <span className="text-[#9a927d]">First-Clear Reward</span>
                  <span className="font-bold text-[#9ec278]">+{selectedNode.rewardCredits} CR</span>
                </div>
              </div>

              <div className="border border-[#9a8458]/50 bg-[#232016] p-2.5 text-[10px] font-mono text-[#e3d3ab]">
                <div className="font-bold uppercase tracking-wider text-[#f0ad42]">
                  3-Front Full Sweep Bonus
                </div>
                <div className="mt-0.5 text-[#c9c0a8]">
                  Clear Europe, Asia-Pacific &amp; Heartland for +{op.allFrontsBonusCredits} CR and rare Forge materials.
                </div>
              </div>
            </div>

            <div className="space-y-2">
              {!opUnlocked && (
                <div className="border border-[#9e2a24]/70 bg-[#2a1412] px-3 py-2 text-center font-mono text-[10px] text-[#f0b4b0]">
                  LOCKED · Requires Account Level {sandboxMode ? SANDBOX_LEVEL_REQ : op.levelReq} (Current: Lv.{accountLevel})
                </div>
              )}
              {opUnlocked && !selectedUnlocked && (
                <div className="border border-[#9a8458]/70 bg-[#2a2315] px-3 py-2 text-center font-mono text-[10px] text-[#e8c682]">
                  {selectedNode.order === 4
                    ? 'Clear Map 3 (Crossroads Hub) to unlock this theater front.'
                    : `Clear Map ${selectedNode.order - 1} first to advance.`}
                </div>
              )}
              <button
                disabled={!selectedUnlocked}
                onClick={() => {
                  onPlayClick();
                  onLaunchNode(selectedNode, sandboxMode);
                }}
                className={`flex min-h-[48px] w-full items-center justify-center gap-2 font-stencil text-base font-extrabold tracking-[0.14em] uppercase transition ${
                  selectedUnlocked
                    ? 'fob-btn-amber cursor-pointer'
                    : 'border border-[#454d45] bg-[#1e231e] text-[#6d736d] cursor-not-allowed'
                }`}
              >
                <Play className="h-4 w-4 fill-current" />
                {sandboxMode ? 'Launch Sandbox' : 'Deploy to Sector'}
              </button>
            </div>
          </div>
        </div>
        </>
        )}
      </div>
    </div>
  );
};
