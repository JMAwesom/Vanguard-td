import React, { useMemo, useState } from 'react';
import {
  Check,
  Crosshair,
  Globe2,
  Lock,
  MapPin,
  Play,
  Shield,
  Sparkles,
  Star,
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
import { getMapDifficultyStars, type PlayerProfile } from '../game/profile';
import { getSignatureBossForMap } from '../game/mapBosses';
import {
  DIFFICULTY_DEFINITIONS,
  DifficultyId,
  MAP_DEFINITIONS,
  MapId,
} from '../game/types';
import { HoloMapPreview } from './HoloMapPreview';

const WORLD_LANDMARK_IDS: MapId[] = [
  'san_francisco',
  'paris',
  'new_york',
  'stonehenge',
  'rome',
  'rio_de_janeiro',
  'matterhorn',
  'cairo',
];

const LANDMARK_DIFFS: DifficultyId[] = ['easy', 'intermediate', 'elite', 'nightmare'];

const FINAL_BOSS_BY_DIFF: Record<DifficultyId, string> = {
  easy: 'Insurgent Warlord',
  intermediate: 'PMC Warlord',
  elite: 'Elite Warlord',
  expert: 'Globex Overlord',
  nightmare: 'Ashen Sovereign',
};

const TIER_BADGE_STYLE: Record<'beginner' | 'intermediate' | 'advanced' | 'expert', { label: string; cls: string }> = {
  beginner: { label: 'BEGINNER MAP', cls: 'border-emerald-500/70 bg-emerald-950/75 text-emerald-300' },
  intermediate: { label: 'INTERMEDIATE MAP', cls: 'border-amber-400/70 bg-amber-950/75 text-amber-300' },
  advanced: { label: 'ADVANCED MAP', cls: 'border-orange-500/70 bg-orange-950/75 text-orange-300' },
  expert: { label: 'EXPERT MAP', cls: 'border-purple-400/70 bg-purple-950/75 text-purple-300' },
};

interface GlobalCampaignModalProps {
  open: boolean;
  onClose: () => void;
  accountLevel: number;
  completedCampaignNodes: readonly string[];
  profile: PlayerProfile;
  onLaunchNode: (node: CampaignMapNode, isSandbox: boolean) => void;
  onLaunchConvoy?: (difficulty: DifficultyId, isSandbox: boolean) => void;
  onLaunchMap?: (mapId: MapId, difficulty: DifficultyId, isSandbox: boolean) => void;
  onPlayClick: () => void;
}

const SECTOR_SLOT_LABEL: Record<CampaignMapNode['slot'], string> = {
  map1: 'MAP 1',
  map2: 'MAP 2',
  map3: 'CROSSROADS',
  front_a: 'FRONT A · EU',
  front_b: 'FRONT B · APAC',
  front_c: 'FRONT C · HL',
};

export const GlobalCampaignModal: React.FC<GlobalCampaignModalProps> = ({
  open,
  onClose,
  accountLevel,
  completedCampaignNodes,
  profile,
  onLaunchNode,
  onLaunchConvoy,
  onLaunchMap,
  onPlayClick,
}) => {
  const [viewMode, setViewMode] = useState<'landmarks' | 'campaign'>('landmarks');
  const [selectedLandmarkId, setSelectedLandmarkId] = useState<MapId>('san_francisco');
  const [landmarkDiff, setLandmarkDiff] = useState<DifficultyId>('easy');
  const [activeOp, setActiveOp] = useState<DifficultyId>('easy');
  const [sandboxMode, setSandboxMode] = useState(false);
  const [selectedKey, setSelectedKey] = useState<string>('easy:map1');

  const selectedLandmark = MAP_DEFINITIONS[selectedLandmarkId];
  const landmarkDiffDef = DIFFICULTY_DEFINITIONS[landmarkDiff];
  const landmarkTier = TIER_BADGE_STYLE[selectedLandmark.mapTier ?? 'intermediate'];
  const landmarkBoss =
    getSignatureBossForMap(selectedLandmarkId, selectedLandmark.name)?.displayName ?? FINAL_BOSS_BY_DIFF[landmarkDiff];
  const checkpointCount =
    landmarkDiff === 'nightmare' ? 5 : landmarkDiff === 'elite' || landmarkDiff === 'intermediate' ? 4 : 3;
  const landmarkStars = getMapDifficultyStars(profile, selectedLandmarkId, landmarkDiff, landmarkDiffDef.maxWaves);

  const op = CAMPAIGN_OPERATIONS[activeOp];
  const opUnlocked = sandboxMode ? isSandboxUnlocked(accountLevel) : isDifficultyUnlocked(activeOp, accountLevel);
  const frontsCleared = getCountFrontsCleared(activeOp, completedCampaignNodes);
  const opComplete = isOperationComplete(activeOp, completedCampaignNodes);
  const allCleared = isAllFrontsCleared(activeOp, completedCampaignNodes);
  const usesPaperMap = !sandboxMode && (activeOp === 'elite' || activeOp === 'expert' || activeOp === 'nightmare');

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
              <Globe2 className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-stencil text-lg font-extrabold tracking-[0.14em] text-[#ede7d5] md:text-xl short:text-sm">
                GLOBAL OPERATIONS MAP
              </h2>
              <div className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#c2ac7c] short:hidden">
                {sandboxMode
                  ? `Tactical Simulation · Sandbox (Lv.${SANDBOX_LEVEL_REQ}+ · $99,999 Cash)`
                  : `${op.codename} · ${op.title} · Threat ${op.threatRating}`}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex border border-[#3f4940] bg-[#121611] p-0.5">
              <button
                onClick={() => {
                  onPlayClick();
                  setViewMode('landmarks');
                }}
                className={`flex items-center gap-1.5 px-2.5 py-1 font-stencil text-[10px] font-bold tracking-[0.12em] uppercase transition cursor-pointer ${
                  viewMode === 'landmarks'
                    ? 'bg-[#0e3240] text-[#7dd3fc] border border-[#38e4ff]/70'
                    : 'text-[#9a927d] hover:text-[#ede7d5]'
                }`}
              >
                <MapPin className="h-3 w-3" />
                World Landmarks
              </button>
              <button
                onClick={() => {
                  onPlayClick();
                  setViewMode('campaign');
                }}
                className={`flex items-center gap-1.5 px-2.5 py-1 font-stencil text-[10px] font-bold tracking-[0.12em] uppercase transition cursor-pointer ${
                  viewMode === 'campaign'
                    ? 'bg-[#36301f] text-[#f0ad42] border border-[#f0ad42]/70'
                    : 'text-[#9a927d] hover:text-[#ede7d5]'
                }`}
              >
                <Globe2 className="h-3 w-3" />
                Campaign Ops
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

        {viewMode === 'landmarks' ? (
          <div className="grid flex-1 grid-cols-1 gap-4 overflow-y-auto bg-[#0f1514] p-4 lg:grid-cols-12">
            {/* Left: 3D Holographic Preview Table + 8 Map Cards */}
            <div className="flex flex-col gap-3 lg:col-span-7">
              <HoloMapPreview mapDef={selectedLandmark} className="h-[260px] w-full shrink-0 sm:h-[300px]" />

              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {WORLD_LANDMARK_IDS.map((mId) => {
                  const def = MAP_DEFINITIONS[mId];
                  const tier = TIER_BADGE_STYLE[def.mapTier ?? 'intermediate'];
                  const isSel = selectedLandmarkId === mId;
                  const stars = getMapDifficultyStars(profile, mId, landmarkDiff, landmarkDiffDef.maxWaves);
                  return (
                    <button
                      key={mId}
                      onClick={() => {
                        onPlayClick();
                        setSelectedLandmarkId(mId);
                      }}
                      className={`flex flex-col gap-1 border p-2 text-left transition cursor-pointer ${
                        isSel
                          ? 'border-[#38e4ff] bg-[#0d2630] shadow-[0_0_12px_rgba(56,228,255,0.22)]'
                          : 'border-[#35423f] bg-[#141a18] hover:border-[#6fa8b5]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span className={`border px-1 py-0.5 font-mono text-[7px] font-bold uppercase leading-none ${tier.cls}`}>
                          {def.mapTier === 'beginner'
                            ? 'BEG'
                            : def.mapTier === 'intermediate'
                            ? 'INT'
                            : def.mapTier === 'advanced'
                            ? 'ADV'
                            : 'EXP'}
                        </span>
                        <span className="font-mono text-[8px] font-bold text-[#9ec4ce]">
                          {def.pathCount ?? 1}P
                        </span>
                      </div>
                      <div className="truncate font-stencil text-[11px] font-bold tracking-[0.06em] text-[#ede7d5]">
                        {def.id === 'san_francisco' ? 'Golden Gate' : def.name}
                      </div>
                      <div className="flex items-center gap-0.5">
                        {[0, 1, 2].map((s) => (
                          <Star
                            key={s}
                            className={`h-2.5 w-2.5 ${
                              s < stars ? 'fill-[#fbbf24] text-[#fbbf24]' : 'text-[#394542]'
                            }`}
                          />
                        ))}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Right: Clean Map Intel Card + Difficulty Selector + Deploy */}
            <div className="flex flex-col justify-between gap-3 border border-[#38e4ff]/45 bg-[#121a1d] p-4 lg:col-span-5">
              <div className="space-y-3">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className={`border px-2 py-0.5 font-mono text-[9px] font-bold uppercase tracking-[0.12em] ${landmarkTier.cls}`}>
                    {landmarkTier.label}
                  </span>
                  <span className="border border-[#38e4ff]/60 bg-[#0b232c] px-2 py-0.5 font-mono text-[9px] font-bold uppercase tracking-[0.12em] text-[#7dd3fc]">
                    {selectedLandmark.pathCount ?? 1} {(selectedLandmark.pathCount ?? 1) === 1 ? 'PATH' : 'PATHS'}
                  </span>
                  {selectedLandmark.convoyEscort && (
                    <span className="border border-amber-400/70 bg-amber-950/75 px-2 py-0.5 font-mono text-[9px] font-bold uppercase tracking-[0.1em] text-amber-300">
                      CONVOY ESCORT
                    </span>
                  )}
                </div>

                <div>
                  <h3 className="font-stencil text-2xl font-extrabold tracking-[0.08em] text-[#ede7d5]">
                    {selectedLandmark.name}
                  </h3>
                  <p className="mt-1 whitespace-pre-line font-mono text-[10px] leading-relaxed text-[#b9c9cd]">
                    {selectedLandmark.briefing ?? selectedLandmark.terrainNote}
                  </p>
                </div>

                {/* Difficulty Selector */}
                <div>
                  <div className="mb-1.5 font-mono text-[9px] uppercase tracking-[0.14em] text-[#83a3ac]">
                    Select Difficulty
                  </div>
                  <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
                    {LANDMARK_DIFFS.map((diff) => {
                      const active = landmarkDiff === diff;
                      const dStars = getMapDifficultyStars(
                        profile,
                        selectedLandmarkId,
                        diff,
                        DIFFICULTY_DEFINITIONS[diff].maxWaves
                      );
                      return (
                        <button
                          key={diff}
                          onClick={() => {
                            onPlayClick();
                            setLandmarkDiff(diff);
                          }}
                          className={`border px-2 py-1.5 text-center transition cursor-pointer ${
                            active
                              ? 'border-[#f0ad42] bg-[#362c19] text-[#fde68a]'
                              : 'border-[#334449] bg-[#151e22] text-[#a3b7bd] hover:border-[#6da8b8]'
                          }`}
                        >
                          <div className="font-stencil text-[9px] font-bold uppercase tracking-[0.08em]">
                            {diff === 'intermediate' ? 'INTERM.' : diff}
                          </div>
                          <div className="mt-0.5 flex items-center justify-center gap-0.5">
                            {[0, 1, 2].map((s) => (
                              <Star
                                key={s}
                                className={`h-2.5 w-2.5 ${
                                  s < dStars ? 'fill-[#fbbf24] text-[#fbbf24]' : 'text-[#394542]'
                                }`}
                              />
                            ))}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Mission Specs */}
                <div className="space-y-1.5 border border-[#2a3b40] bg-[#0e1518] p-3 font-mono text-[11px]">
                  <div className="flex justify-between border-b border-[#223034] pb-1">
                    <span className="text-[#83a3ac]">Final Boss</span>
                    <span className="font-bold text-[#fca5a5]">{landmarkBoss}</span>
                  </div>
                  <div className="flex justify-between border-b border-[#223034] pb-1">
                    <span className="text-[#83a3ac]">Wave Count</span>
                    <span className="font-bold text-[#ede7d5]">{landmarkDiffDef.maxWaves} Waves</span>
                  </div>
                  {selectedLandmark.convoyEscort && (
                    <div className="flex justify-between border-b border-[#223034] pb-1">
                      <span className="text-[#83a3ac]">Repair Checkpoints</span>
                      <span className="font-bold text-[#fbbf24]">{checkpointCount} Stops (25–35s Hold)</span>
                    </div>
                  )}
                  <div className="flex justify-between border-b border-[#223034] pb-1">
                    <span className="text-[#83a3ac]">Terrain</span>
                    <span className="font-bold text-[#7dd3fc]">
                      {selectedLandmark.hasWater ? 'Land · Cliff · Water' : 'Land · Cliff'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between pt-0.5">
                    <span className="text-[#83a3ac]">Difficulty Stars</span>
                    <div className="flex items-center gap-1">
                      {[0, 1, 2].map((s) => (
                        <Star
                          key={s}
                          className={`h-3.5 w-3.5 ${
                            s < landmarkStars ? 'fill-[#fbbf24] text-[#fbbf24]' : 'text-[#394542]'
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <button
                  onClick={() => {
                    onPlayClick();
                    if (onLaunchMap) {
                      onLaunchMap(selectedLandmarkId, landmarkDiff, sandboxMode);
                    } else if (onLaunchConvoy) {
                      onLaunchConvoy(landmarkDiff, sandboxMode);
                    }
                  }}
                  className="fob-btn-amber flex min-h-[50px] w-full items-center justify-center gap-2 font-stencil text-base font-extrabold tracking-[0.16em] uppercase cursor-pointer"
                >
                  <Play className="h-4 w-4 fill-current" />
                  Deploy to {selectedLandmark.id === 'san_francisco' ? 'Golden Gate' : selectedLandmark.name}
                </button>
              </div>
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

        {/* Main Content: Streamlined Operation Briefing (Sector Selection Happens Inside Convoy) */}
        <div className="grid flex-1 grid-cols-1 gap-4 overflow-y-auto bg-[#121713] p-4 lg:grid-cols-12">
          {/* Left: Operation Intel & Theater Status Ledger */}
          <div className="flex flex-col gap-3 lg:col-span-7">
            <div className="fob-panel-olive border border-[#4c564e] bg-[#171d17] px-4 py-3 text-xs leading-relaxed text-[#d5ccb4]">
              <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-[0.12em]">
                <span style={{ color: sandboxMode ? '#48d1e8' : op.accentHex }} className="font-bold">
                  {sandboxMode ? 'CLASSIFIED WARGAME SIMULATOR' : `${op.codename} · ${op.title}`}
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

            {/* Convoy Navigation & GPS Status Banner */}
            <div
              className={`border px-3.5 py-2.5 font-mono text-[11px] flex flex-wrap items-center justify-between gap-2 ${
                usesPaperMap
                  ? 'border-[#b59460]/70 bg-[#241c12] text-[#e8cf9b]'
                  : 'border-[#2d6270] bg-[#0d1f26] text-[#8be0f0]'
              }`}
            >
              <div className="flex items-center gap-2">
                <Crosshair className="h-3.5 w-3.5 shrink-0" />
                <span className="font-bold uppercase tracking-[0.12em]">
                  {usesPaperMap ? 'GPS DENIED · ENEMY EW ACTIVE' : 'GPS ONLINE · SATELLITE UPLINK'}
                </span>
              </div>
              <span className="text-[10px] uppercase tracking-[0.1em] opacity-85">
                {!sandboxMode && activeOp === 'nightmare'
                  ? 'Drone Ambush · Burning Escort Truck · Paper Map'
                  : usesPaperMap
                  ? 'Physical Folded Field Map in Convoy'
                  : 'iDroid 3D Hologram Map in Convoy'}
              </span>
            </div>

            {/* Compact Sector Progress Ledger (selection happens inside Humvee Convoy) */}
            <div className="border border-[#3a433c] bg-[#141914] p-3">
              <div className="mb-2 flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.14em] text-[#9a927d]">
                <span>Operation Sector Ledger</span>
                <span>{op.nodes.filter((n) => completedCampaignNodes.includes(n.key)).length}/{op.nodes.length} Cleared</span>
              </div>
              <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3">
                {op.nodes.map((node) => {
                  const completed = completedCampaignNodes.includes(node.key);
                  const unlocked = sandboxMode
                    ? isSandboxUnlocked(accountLevel)
                    : isCampaignNodeUnlocked(node, completedCampaignNodes, accountLevel);
                  return (
                    <div
                      key={node.key}
                      className={`border px-2.5 py-2 font-mono ${
                        completed
                          ? 'border-[#6d8e4e]/80 bg-[#172318] text-[#dce8cf]'
                          : unlocked
                          ? 'border-[#4c564e] bg-[#1a201b] text-[#ede7d5]'
                          : 'border-[#2d352e] bg-[#111512] text-[#6d756e]'
                      }`}
                    >
                      <div className="flex items-center justify-between text-[8px] uppercase tracking-wider">
                        <span className={completed ? 'text-[#9ec278]' : unlocked ? 'text-[#f0ad42]' : 'text-[#626a63]'}>
                          {SECTOR_SLOT_LABEL[node.slot]}
                        </span>
                        {completed ? (
                          <Check className="h-3 w-3 text-[#9ec278]" />
                        ) : !unlocked ? (
                          <Lock className="h-2.5 w-2.5 text-[#626a63]" />
                        ) : null}
                      </div>
                      <div className="mt-0.5 truncate text-[11px] font-bold">{node.name}</div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right: Operation Specs & Single Primary DEPLOY Button */}
          <div className="flex flex-col justify-between gap-3 border border-[#4c564e] bg-[#1a2019] p-4 lg:col-span-5">
            <div className="space-y-3">
              <div>
                <div className="font-mono text-[10px] uppercase tracking-[0.14em]" style={{ color: sandboxMode ? '#48d1e8' : op.accentHex }}>
                  {sandboxMode ? 'FREEPLAY TESTING' : op.threatRating}
                </div>
                <h3 className="font-stencil text-2xl font-extrabold tracking-[0.08em] text-[#ede7d5]">
                  {sandboxMode ? 'SANDBOX WARGAME' : op.title}
                </h3>
                <div className="font-mono text-[10px] text-[#9a927d]">
                  {sandboxMode ? 'All unlocked sectors · Unlimited testing' : op.faction}
                </div>
              </div>

              <div className="space-y-1.5 font-mono text-[11px]">
                <div className="flex justify-between border-b border-[#2e362f] pb-1">
                  <span className="text-[#9a927d]">Waves</span>
                  <span className="font-bold text-[#ede7d5]">{op.maxWaves} Waves</span>
                </div>
                <div className="flex justify-between border-b border-[#2e362f] pb-1">
                  <span className="text-[#9a927d]">Starting Cash</span>
                  <span className="font-bold text-[#f0ad42]">
                    {sandboxMode ? '$99,999' : `$${op.startCash.toLocaleString()}`}
                  </span>
                </div>
                <div className="flex justify-between border-b border-[#2e362f] pb-1">
                  <span className="text-[#9a927d]">Convoy Navigation</span>
                  <span className={usesPaperMap ? 'font-bold text-[#e2c280]' : 'font-bold text-[#48d1e8]'}>
                    {usesPaperMap ? 'Physical Map (No GPS)' : 'Digital Sat-Map'}
                  </span>
                </div>
                <div className="flex justify-between pb-1">
                  <span className="text-[#9a927d]">Sectors</span>
                  <span className="font-bold text-[#9ec278]">{op.nodes.length} Theater Zones</span>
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
              <button
                disabled={onLaunchConvoy ? !opUnlocked : !selectedUnlocked}
                onClick={() => {
                  onPlayClick();
                  if (onLaunchConvoy) {
                    onLaunchConvoy(activeOp, sandboxMode);
                  } else {
                    onLaunchNode(selectedNode, sandboxMode);
                  }
                }}
                className={`flex min-h-[50px] w-full items-center justify-center gap-2 font-stencil text-base font-extrabold tracking-[0.16em] uppercase transition ${
                  (onLaunchConvoy ? opUnlocked : selectedUnlocked)
                    ? 'fob-btn-amber cursor-pointer'
                    : 'border border-[#454d45] bg-[#1e231e] text-[#6d736d] cursor-not-allowed'
                }`}
              >
                <Play className="h-4 w-4 fill-current" />
                Deploy
              </button>
              <div className="text-center font-mono text-[9px] uppercase tracking-[0.12em] text-[#8d9689]">
                Pick your exact sector inside the armored Humvee convoy
              </div>
            </div>
          </div>
        </div>
        </>
        )}
      </div>
    </div>
  );
};
