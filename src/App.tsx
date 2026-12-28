import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  Anchor,
  Award,
  BarChart3,
  Bomb,
  BookOpen,
  Building2,
  Check,
  ChevronRight,
  Clock,
  Coins,
  Cpu,
  Crosshair,
  Crown,
  DollarSign,
  Droplets,
  EyeOff,
  FastForward,
  Flame,
  FlaskConical,
  Heart,
  Home,
  Keyboard,
  Layers,
  Lock,
  Music,
  Music2,
  Pause,
  Plane,
  Play,
  Plus,
  Radar,
  Radio,
  RotateCcw,
  ScrollText,
  Shield,
  ShieldAlert,
  ShieldCheck,
  ShoppingBag,
  SkipForward,
  Skull,
  Sparkles,
  Star,
  Swords,
  Target,
  Trash2,
  Trophy,
  Truck,
  User,
  Volume2,
  VolumeX,
  Waves,
  Wrench,
  X,
  Zap,
} from 'lucide-react';
import { TowerCompareModal } from './components/TowerCompareModal';
import { VanguardEngine } from './game/engine';
import {
  DEFAULT_KEYBINDS,
  DIFFICULTY_DEFINITIONS,
  DifficultyId,
  ENEMY_STATS,
  EnemyType,
  GameSnapshot,
  GunslingerWeaponChoice,
  MAP_DEFINITIONS,
  MapId,
  TIER6_UPGRADES,
  TOWER_CONFIGS,
  TargetPriority,
  TowerType,
  formatKeyCode,
} from './game/types';
import {
  ACHIEVEMENTS,
  CHALLENGES,
  CONTRACTS,
  FABRICATION_MATERIALS,
  FABRICATION_RECIPES,
  FabricationMaterialId,
  HARBOR_LEVIATHAN_BADGE_ID,
  MAX_EQUIPPED_TOWERS,
  MIRE_PURIST_BADGE_ID,
  PlayerProfile,
  SCRAPYARD_ELITE_BADGE_ID,
  VOID_SAVIOR_BADGE_ID,
  DETOUR_SURVIVOR_BADGE_ID,
  NIGHTMARE_CHAPTERS,
  NIGHTMARE_CONQUEROR_BADGE_ID,
  STRIKE_TEAM_CONTRACTS_REQUIRED,
  CONTRACT_UNLOCK_TOWERS,
  CUSTOM_MODIFIERS,
  CUSTOM_CHALLENGE_PRESETS,
  getModifierBonusPct,
  getChallengeLoadoutStatus,
  TOWER_SHOP_ITEMS,
  UNOBTAINABLE_TOWERS,
  MASTERY_TOWER_ORDER,
  TOWER_MASTERY_DEFS,
  getMasteredTowerCount,
  getMasteryTier,
  getUnlockedMasteryTier,
  isMasteryDisabled,
  getMasteryDamageBonusPct,
  getMasteryRangeBonusPct,
  getMasteryIncomeBonusPct,
  getMasterySpawnRateBonusPct,
  getMasteryUnitHpBonusPct,
  getMasteryBurstBonus,
  getContractsForTower,
  getUnlockContractsForTower,
  getLevelFromXp,
  loadProfile,
} from './game/profile';

type LobbyTab = 'deploy' | 'loadout' | 'shop' | 'mastery' | 'fabrication' | 'profile';
type DeploySubTab = 'operations' | 'challenges' | 'events';
type MasterySubTab = 'mastery' | 'contracts';
type ShopFilter = 'all' | 'locked' | 'owned';

const PROJECT_MIRE_ENEMIES: EnemyType[] = [
  'mire_shambler',
  'mire_stalker',
  'mire_brute',
  'mire_spitter',
  'mire_leviathan',
];

const MAP_LIST: MapId[] = ['river_crossing', 'desert_outpost', 'military_base', 'desert_insurgent_base', 'harbor', 'scrapyard_yard'];
const DIFFICULTY_LIST: DifficultyId[] = ['easy', 'intermediate', 'elite', 'expert'];
const TOWER_LIST: TowerType[] = ['ranger', 'gunboat', 'barracks', 'recon_sniper', 'engineer', 'mortar', 'aa_gunner', 'pmc_base', 'gunslinger', 'assassin', 'supply_truck', 'jtac', 'drone_operator', 'cobalt_9', 'headhunter', 'leviathan', 'scrapyard', 'strike_team', 'void_miner', 'arbalist', 'meltdown', 'harvester', 'contractor', 'sonic_soldier', 'first_responders', 'marksman'];
const INSURGENT_ENEMIES: EnemyType[] = [
  'infantry',
  'scout',
  'armored_truck',
  'stealth',
  'drone',
  'emp_drone',
  'boss',
];
const PMC_ENEMIES: EnemyType[] = [
  'pmc_contractor',
  'pmc_breacher',
  'pmc_recon',
  'pmc_gunship',
  'pmc_apc',
  'emp_drone',
  'pmc_exomech',
  'pmc_warlord',
];
const ELITE_ENEMIES: EnemyType[] = [
  'syn_assassin',
  'syn_flanker',
  'iron_shielder',
  'iron_rocketeer',
  'iron_mech',
  'vulture_gunship',
  'vulture_commander',
  'traitor_unit',
  'elite_warlord',
];
const GLOBEX_ENEMIES: EnemyType[] = [
  'globex_shock',
  'globex_stalker',
  'globex_gunship',
  'globex_tank',
  'globex_overlord',
];

function formatTime(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s < 10 ? '0' : ''}${s}`;
}

function formatResetCountdown(resetAt: number): string {
  const remMs = Math.max(0, resetAt - Date.now());
  const totalMin = Math.floor(remMs / 60000);
  const h = Math.floor(totalMin / 60);
  const m = totalMin % 60;
  return `${h}h ${String(m).padStart(2, '0')}m`;
}

export default function App() {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<VanguardEngine | null>(null);
  const [snap, setSnap] = useState<GameSnapshot | null>(null);
  const [profile, setProfile] = useState<PlayerProfile>(() => loadProfile());
  const [nameDraft, setNameDraft] = useState<string>(() => loadProfile().name);
  const [lobbyTab, setLobbyTab] = useState<LobbyTab>('deploy');
  const [lobbyPanelOpen, setLobbyPanelOpen] = useState(false);
  const [deploySubTab, setDeploySubTab] = useState<DeploySubTab>('operations');
  const [masterySubTab, setMasterySubTab] = useState<MasterySubTab>('mastery');
  const [shopFilter, setShopFilter] = useState<ShopFilter>('all');
  const [titleMap, setTitleMap] = useState<MapId>('river_crossing');
  const [titleDiff, setTitleDiff] = useState<DifficultyId>('easy');
  const [titleSandbox, setTitleSandbox] = useState(false);
  const [codexTab, setCodexTab] = useState<DifficultyId>('easy');
  const [showCodex, setShowCodex] = useState(false);
  const [loadoutNotice, setLoadoutNotice] = useState<string>('');
  const [rebindingTarget, setRebindingTarget] = useState<'airstrike' | TowerType | null>(null);
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [showCompare, setShowCompare] = useState(false);
  const [skipToast, setSkipToast] = useState<{ id: number; amount: number } | null>(null);
  const lastSkipIdRef = useRef<number>(0);
  const [matToast, setMatToast] = useState<{ id: number; label: string } | null>(null);
  const lastMatIdRef = useRef<number>(0);
  const [fabNotice, setFabNotice] = useState<string>('');
  const [selectedFab, setSelectedFab] = useState<'cobalt_9' | 'headhunter'>('cobalt_9');

  useEffect(() => {
    const el = mountRef.current;
    if (!el) return;
    const engine = new VanguardEngine(
      el,
      (nextSnap) => setSnap(nextSnap),
      (nextProfile) => {
        setProfile(nextProfile);
        setNameDraft(nextProfile.name);
      }
    );
    engineRef.current = engine;
    const initialProfile = engine.getProfile();
    setProfile(initialProfile);
    setNameDraft(initialProfile.name);
    return () => {
      engine.dispose();
      engineRef.current = null;
    };
  }, []);

  useEffect(() => {
    const engine = engineRef.current;
    if (!engine) return;
    if (snap?.phase !== 'title' || !lobbyPanelOpen) {
      engine.setLobbyBackdrop('map');
      return;
    }
    if (lobbyTab === 'fabrication') {
      engine.setLobbyBackdrop('forge');
      engine.setForgeShowcaseTower(selectedFab);
    } else if (lobbyTab === 'deploy' && deploySubTab === 'challenges') {
      engine.setLobbyBackdrop('throne');
    } else if (lobbyTab === 'mastery' && masterySubTab === 'contracts') {
      engine.setLobbyBackdrop('bounty');
    } else {
      engine.setLobbyBackdrop('map');
    }
  }, [snap?.phase, lobbyPanelOpen, lobbyTab, deploySubTab, masterySubTab, selectedFab]);

  useEffect(() => {
    if (!snap || snap.phase !== 'playing') {
      setSkipToast(null);
      setMatToast(null);
      return;
    }
    const bonus = snap.lastSkipBonus;
    if (bonus && bonus.id !== lastSkipIdRef.current) {
      lastSkipIdRef.current = bonus.id;
      setSkipToast(bonus);
      const timer = window.setTimeout(() => {
        setSkipToast((cur) => (cur && cur.id === bonus.id ? null : cur));
      }, 2200);
      return () => window.clearTimeout(timer);
    }
  }, [snap?.phase, snap?.lastSkipBonus?.id]);

  useEffect(() => {
    if (!snap || snap.phase !== 'playing') return;
    const drop = snap.lastMaterialDrop;
    if (drop && drop.id !== lastMatIdRef.current) {
      lastMatIdRef.current = drop.id;
      setMatToast(drop);
      const timer = window.setTimeout(() => {
        setMatToast((cur) => (cur && cur.id === drop.id ? null : cur));
      }, 3000);
      return () => window.clearTimeout(timer);
    }
  }, [snap?.phase, snap?.lastMaterialDrop?.id]);

  useEffect(() => {
    if (!rebindingTarget) return;
    const onKeyDown = (e: KeyboardEvent) => {
      e.preventDefault();
      e.stopPropagation();
      if (e.code === 'Escape') {
        setRebindingTarget(null);
        return;
      }
      if (
        e.code.startsWith('Shift') ||
        e.code.startsWith('Control') ||
        e.code.startsWith('Alt') ||
        e.code.startsWith('Meta')
      ) {
        return;
      }
      if (rebindingTarget === 'airstrike') {
        engineRef.current?.setAirstrikeKeybind(e.code);
      } else {
        engineRef.current?.setTowerKeybind(rebindingTarget, e.code);
      }
      setRebindingTarget(null);
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [rebindingTarget]);

  const handleEquipToggle = (type: TowerType) => {
    const isEquipped = profile.equippedTowers.includes(type);
    if (isEquipped) {
      engineRef.current?.unequipTower(type);
      setLoadoutNotice('');
      return;
    }
    if (profile.equippedTowers.length >= MAX_EQUIPPED_TOWERS) {
      setLoadoutNotice('Loadout Full (5/5) — Unequip a tower first');
      return;
    }
    const ok = engineRef.current?.equipTower(type);
    if (!ok) {
      setLoadoutNotice('Loadout Full (5/5) — Unequip a tower first');
    } else {
      setLoadoutNotice('');
    }
  };

  const activeKeybinds = snap?.keybinds ?? profile.keybinds ?? DEFAULT_KEYBINDS;

  const currentMap = snap ? MAP_DEFINITIONS[snap.mapId] : MAP_DEFINITIONS[titleMap];
  const currentDiff = snap ? DIFFICULTY_DEFINITIONS[snap.difficulty] : DIFFICULTY_DEFINITIONS[titleDiff];
  const titleDiffDef = DIFFICULTY_DEFINITIONS[titleDiff];
  const codexDiffDef = DIFFICULTY_DEFINITIONS[codexTab];
  const codexEnemies =
    codexTab === 'expert'
      ? GLOBEX_ENEMIES
      : codexTab === 'elite'
      ? ELITE_ENEMIES
      : codexTab === 'intermediate'
      ? PMC_ENEMIES
      : INSURGENT_ENEMIES;
  const hpRatio = snap ? Math.max(0, Math.min(1, snap.baseHp / snap.maxBaseHp)) : 1;
  const levelInfo = getLevelFromXp(profile.xp);
  const claimableCount =
    ACHIEVEMENTS.filter(
      (a) => !profile.claimedAchievements.includes(a.id) && a.getValue(profile) >= a.goal
    ).length +
    (profile.dailyMissions ?? []).filter((m) => !m.claimed && m.progress >= m.goal).length;

  const handleSelectTitleMap = (id: MapId) => {
    setTitleMap(id);
    engineRef.current?.switchMap(id);
  };

  const handleSelectTitleDiff = (id: DifficultyId) => {
    setTitleDiff(id);
    setCodexTab(id);
    engineRef.current?.setDifficulty(id);
  };

  const handleReturnToMenu = () => {
    if (snap) {
      setTitleMap(snap.mapId);
      setTitleDiff(snap.difficulty);
      setTitleSandbox(snap.isSandbox);
    }
    engineRef.current?.returnToMenu();
  };

  const handleSaveName = () => {
    const cleaned = nameDraft.trim();
    if (!cleaned) {
      setNameDraft(profile.name);
      return;
    }
    engineRef.current?.updateProfileName(cleaned);
  };

  const towerIcon = (type: TowerType) => {
    if (type === 'ranger') return <Crosshair className="w-4 h-4 text-amber-400" />;
    if (type === 'recon_sniper') return <Target className="w-4 h-4 text-cyan-300" />;
    if (type === 'engineer') return <Wrench className="w-4 h-4 text-yellow-400" />;
    if (type === 'mortar') return <Bomb className="w-4 h-4 text-orange-400" />;
    if (type === 'aa_gunner') return <Radar className="w-4 h-4 text-sky-300" />;
    if (type === 'pmc_base') return <Building2 className="w-4 h-4 text-rose-400" />;
    if (type === 'gunslinger') return <Sparkles className="w-4 h-4 text-orange-300" />;
    if (type === 'assassin') return <EyeOff className="w-4 h-4 text-violet-300" />;
    if (type === 'supply_truck') return <Truck className="w-4 h-4 text-emerald-300" />;
    if (type === 'jtac') return <Radio className="w-4 h-4 text-cyan-300" />;
    if (type === 'drone_operator') return <Cpu className="w-4 h-4 text-sky-300" />;
    if (type === 'cobalt_9') return <Zap className="w-4 h-4 text-blue-400" />;
    if (type === 'headhunter') return <Swords className="w-4 h-4 text-cyan-400" />;
    if (type === 'leviathan') return <Waves className="w-4 h-4 text-sky-300" />;
    if (type === 'scrapyard') return <Wrench className="w-4 h-4 text-amber-300" />;
    if (type === 'strike_team') return <Shield className="w-4 h-4 text-rose-400" />;
    if (type === 'void_miner') return <Zap className="w-4 h-4 text-fuchsia-400" />;
    if (type === 'arbalist') return <Bomb className="w-4 h-4 text-amber-400" />;
    if (type === 'meltdown') return <Flame className="w-4 h-4 text-orange-400" />;
    if (type === 'harvester') return <Cpu className="w-4 h-4 text-sky-400" />;
    if (type === 'contractor') return <Shield className="w-4 h-4 text-indigo-300" />;
    if (type === 'sonic_soldier') return <Waves className="w-4 h-4 text-yellow-300" />;
    if (type === 'first_responders') return <ShieldCheck className="w-4 h-4 text-cyan-300" />;
    if (type === 'marksman') return <Target className="w-4 h-4 text-lime-400" />;
    if (type === 'gunboat') return <Anchor className="w-4 h-4 text-sky-400" />;
    return <Shield className="w-4 h-4 text-emerald-400" />;
  };

  const sel = snap?.selectedTower ?? null;

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-[#0d1117] text-slate-100 select-none">
      {/* Dedicated isolated WebGL canvas mount */}
      <div ref={mountRef} className="absolute inset-0 w-full h-full" />

      {/* Lobby / Title Overlay — Always same background & Sci-Fi Chrome HUD */}
      {snap && snap.phase === 'title' && (
        <div className="absolute inset-0 z-20 flex flex-col items-center justify-center p-4 md:p-6 bg-[#06090e]/32 pointer-events-auto overflow-hidden">
          {/* Persistent Top-Center Beveled Metallic YOUR STATISTICS Bar */}
          <>
              <div className="fixed top-2.5 left-1/2 -translate-x-1/2 z-30 w-[min(460px,82vw)] pointer-events-auto">
                <div className="rounded-md border-2 border-[#d4e2ec] bg-gradient-to-b from-[#1a222b]/95 via-[#0f151c]/96 to-[#0a0f14]/97 px-4 pt-1.5 pb-2 shadow-[0_0_24px_rgba(34,229,255,0.28)]">
                  <div className="text-center text-[11px] font-bold tracking-[0.22em] text-[#22e5ff] uppercase mb-1 drop-shadow-[0_0_8px_rgba(34,229,255,0.65)]">
                    Your Statistics
                  </div>
                  <div className="relative h-4 w-full rounded-full border border-[#7fa8b8]/70 bg-[#05090e] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#0891b2] via-[#22e5ff] to-[#67e8f9] transition-all duration-300"
                      style={{ width: `${Math.max(4, Math.min(100, levelInfo.progress * 100))}%` }}
                    />
                    <div className="absolute inset-0 flex items-center justify-center font-mono text-[10px] font-bold text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.95)] tabular-nums">
                      {levelInfo.currentXp} / {levelInfo.nextLevelXp}
                    </div>
                  </div>
                  <div className="mt-1 flex items-center justify-between text-[10px] font-mono font-semibold tracking-wider text-slate-200 tabular-nums px-1">
                    <span>LEVEL: <strong className="text-white">{levelInfo.level}</strong></span>
                    <span>WINS: <strong className="text-white">{profile.stats.victories}</strong></span>
                    <span>MONEY: <strong className="text-[#fde047]">${profile.credits.toLocaleString()}</strong></span>
                  </div>
                </div>
              </div>

              {/* Top-Right Compact Tactical Chips (matches reference Priority Funding / Unlimited Power) */}
              <div className="fixed top-2.5 right-3 z-30 flex items-center gap-1.5 pointer-events-auto">
                <button
                  onClick={() => engineRef.current?.toggleMusicMute()}
                  className={`px-2.5 py-1.5 rounded border text-[10px] font-bold uppercase tracking-wider cursor-pointer transition-colors ${
                    snap.musicMuted
                      ? 'border-slate-500/70 bg-[#0b1016]/90 text-slate-400'
                      : 'border-[#c8d8e4]/80 bg-[#0b141a]/92 text-[#22e5ff] shadow-[0_0_10px_rgba(34,229,255,0.2)]'
                  }`}
                  title={snap.musicMuted ? 'Unmute Soundtrack' : 'Mute Soundtrack'}
                >
                  {snap.musicMuted ? <Music2 className="w-3.5 h-3.5" /> : <Music className="w-3.5 h-3.5" />}
                </button>
                <button
                  onClick={() => setTitleSandbox((v) => !v)}
                  className={`hidden sm:inline-flex items-center px-2.5 py-1 rounded border text-[10px] font-bold leading-tight text-center cursor-pointer transition-colors ${
                    titleSandbox
                      ? 'border-lime-400/90 bg-[#14230e]/92 text-lime-300 shadow-[0_0_10px_rgba(163,230,53,0.25)]'
                      : 'border-[#c8d8e4]/70 bg-[#0b1016]/90 text-slate-200 hover:border-[#22e5ff]'
                  }`}
                >
                  {titleSandbox ? 'Sandbox ON' : 'Sandbox'}
                </button>
              </div>

              {/* Left Floating Glowing Cyan Icon Rail */}
              <nav className="fixed left-3 top-1/2 -translate-y-1/2 z-30 hidden md:flex flex-col items-center gap-3 pointer-events-auto">
                {([
                  { id: 'shop', label: 'SHOP', icon: <ShoppingBag className="w-7 h-7" /> },
                  { id: 'loadout', label: 'INVENTORY', icon: <Layers className="w-7 h-7" /> },
                  { id: 'profile', label: 'BADGES', icon: <Trophy className="w-7 h-7" />, badge: claimableCount > 0 ? claimableCount : undefined },
                ] as { id: LobbyTab; label: string; icon: React.ReactNode; badge?: number }[]).map((item) => {
                  const active = lobbyPanelOpen && lobbyTab === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => {
                        if (lobbyPanelOpen && lobbyTab === item.id) {
                          setLobbyPanelOpen(false);
                        } else {
                          setLobbyTab(item.id);
                          setLobbyPanelOpen(true);
                        }
                      }}
                      className={`group relative flex flex-col items-center cursor-pointer transition-transform hover:scale-110 ${
                        active ? 'text-white scale-105' : 'text-[#22e5ff]'
                      }`}
                    >
                      <span className={`p-1 drop-shadow-[0_0_10px_rgba(34,229,255,0.75)] ${active ? 'drop-shadow-[0_0_14px_rgba(255,255,255,0.85)]' : ''}`}>
                        {item.icon}
                      </span>
                      <span className="text-[10px] font-extrabold tracking-widest uppercase drop-shadow-[0_2px_4px_rgba(0,0,0,0.95)] -mt-0.5">
                        {item.label}
                      </span>
                      {item.badge !== undefined && (
                        <span className="absolute -top-0.5 right-0 w-4 h-4 rounded-full bg-amber-400 text-slate-950 font-mono text-[9px] font-bold flex items-center justify-center">
                          {item.badge}
                        </span>
                      )}
                    </button>
                  );
                })}
                <button
                  onClick={() => {
                    setCodexTab(titleDiff);
                    setShowCodex(true);
                  }}
                  className="flex flex-col items-center text-[#22e5ff] cursor-pointer transition-transform hover:scale-110"
                >
                  <span className="p-1 drop-shadow-[0_0_10px_rgba(34,229,255,0.75)]">
                    <BookOpen className="w-7 h-7" />
                  </span>
                  <span className="text-[10px] font-extrabold tracking-widest uppercase drop-shadow-[0_2px_4px_rgba(0,0,0,0.95)] -mt-0.5">
                    CODEX
                  </span>
                </button>
              </nav>

              {/* Right Floating Glowing Cyan Icon Rail */}
              <nav className="fixed right-3 top-1/2 -translate-y-1/2 z-30 hidden md:flex flex-col items-center gap-3 pointer-events-auto">
                {([
                  { id: 'deploy', label: 'DEPLOY', icon: <Play className="w-7 h-7" /> },
                  { id: 'mastery', label: 'MASTERY', icon: <Star className="w-7 h-7" /> },
                  { id: 'fabrication', label: 'FORGE', icon: <Flame className="w-7 h-7" /> },
                ] as { id: LobbyTab; label: string; icon: React.ReactNode }[]).map((item) => {
                  const active = lobbyPanelOpen && lobbyTab === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => {
                        if (lobbyPanelOpen && lobbyTab === item.id) {
                          setLobbyPanelOpen(false);
                        } else {
                          setLobbyTab(item.id);
                          setLobbyPanelOpen(true);
                        }
                      }}
                      className={`flex flex-col items-center cursor-pointer transition-transform hover:scale-110 ${
                        active ? 'text-white scale-105' : 'text-[#22e5ff]'
                      }`}
                    >
                      <span className={`p-1 drop-shadow-[0_0_10px_rgba(34,229,255,0.75)] ${active ? 'drop-shadow-[0_0_14px_rgba(255,255,255,0.85)]' : ''}`}>
                        {item.icon}
                      </span>
                      <span className="text-[10px] font-extrabold tracking-widest uppercase drop-shadow-[0_2px_4px_rgba(0,0,0,0.95)] -mt-0.5">
                        {item.label}
                      </span>
                    </button>
                  );
                })}
                <button
                  onClick={() => setShowCompare(true)}
                  className="flex flex-col items-center text-[#22e5ff] cursor-pointer transition-transform hover:scale-110"
                >
                  <span className="p-1 drop-shadow-[0_0_10px_rgba(34,229,255,0.75)]">
                    <BarChart3 className="w-7 h-7" />
                  </span>
                  <span className="text-[10px] font-extrabold tracking-widest uppercase drop-shadow-[0_2px_4px_rgba(0,0,0,0.95)] -mt-0.5">
                    COMPARE
                  </span>
                </button>
              </nav>

              {/* Bottom-Right Beveled Metallic "YOUR TOWERS" Dock with Circular Cyan Slots */}
              <div className="fixed bottom-3 right-3 z-30 hidden sm:block pointer-events-auto">
                <button
                  onClick={() => {
                    if (lobbyPanelOpen && lobbyTab === 'loadout') {
                      setLobbyPanelOpen(false);
                    } else {
                      setLobbyTab('loadout');
                      setLobbyPanelOpen(true);
                    }
                  }}
                  className="block text-left rounded-lg border-2 border-[#d4e2ec] bg-gradient-to-b from-[#172029]/95 to-[#090d12]/97 px-3 pt-1.5 pb-2 shadow-[0_0_24px_rgba(0,0,0,0.65)] hover:border-[#22e5ff] transition-colors cursor-pointer"
                >
                  <div className="flex items-center justify-between gap-6 text-[9px] font-mono font-bold tracking-[0.14em] text-slate-200 uppercase mb-1.5">
                    <span>Your Towers</span>
                    <span>Towers Equipped: {profile.equippedTowers.length}/{MAX_EQUIPPED_TOWERS}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    {Array.from({ length: MAX_EQUIPPED_TOWERS }).map((_, idx) => {
                      const tType = profile.equippedTowers[idx];
                      const cfg = tType ? TOWER_CONFIGS[tType] : null;
                      return (
                        <div key={idx} className="flex flex-col items-center">
                          <div
                            className={`w-11 h-11 rounded-full border-2 flex flex-col items-center justify-center relative ${
                              cfg
                                ? 'border-[#22e5ff] bg-[#061821] shadow-[0_0_12px_rgba(34,229,255,0.4)]'
                                : 'border-slate-600/70 bg-[#0b1015]'
                            }`}
                          >
                            {cfg ? (
                              <>
                                <div className="scale-90">{towerIcon(tType)}</div>
                                <span className="font-mono text-[8px] font-bold text-white leading-none mt-0.5 tabular-nums">
                                  {cfg.cost}
                                </span>
                              </>
                            ) : (
                              <Plus className="w-3.5 h-3.5 text-slate-600" />
                            )}
                          </div>
                          <span className="font-mono text-[8px] font-bold text-rose-400 leading-none mt-0.5 tabular-nums">
                            {cfg ? cfg.limit : '—'}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </button>
              </div>
              {/* Mobile Lobby Bottom Navigation Dock (replaces side rails below md) */}
              <nav className="fixed bottom-2 left-2 right-2 z-30 flex md:hidden items-center gap-1.5 px-2 py-1.5 overflow-x-auto touch-pan-x bg-[#090f17]/96 border border-cyan-500/45 rounded-xl shadow-[0_0_24px_rgba(0,0,0,0.75)] pointer-events-auto">
                {([
                  { id: 'deploy', label: 'DEPLOY', icon: <Play className="w-5 h-5" /> },
                  { id: 'shop', label: 'SHOP', icon: <ShoppingBag className="w-5 h-5" /> },
                  { id: 'loadout', label: 'INVENTORY', icon: <Layers className="w-5 h-5" /> },
                  { id: 'mastery', label: 'MASTERY', icon: <Star className="w-5 h-5" /> },
                  { id: 'fabrication', label: 'FORGE', icon: <Flame className="w-5 h-5" /> },
                  { id: 'profile', label: 'BADGES', icon: <Trophy className="w-5 h-5" />, badge: claimableCount > 0 ? claimableCount : undefined },
                ] as { id: LobbyTab; label: string; icon: React.ReactNode; badge?: number }[]).map((item) => {
                  const active = lobbyPanelOpen && lobbyTab === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => {
                        if (lobbyPanelOpen && lobbyTab === item.id) {
                          setLobbyPanelOpen(false);
                        } else {
                          setLobbyTab(item.id);
                          setLobbyPanelOpen(true);
                        }
                      }}
                      className={`relative shrink-0 min-w-[60px] flex flex-col items-center gap-0.5 px-2 py-1 rounded-lg transition-colors cursor-pointer ${
                        active ? 'bg-cyan-500/20 text-white' : 'text-[#22e5ff]'
                      }`}
                    >
                      {item.icon}
                      <span className="text-[9px] font-extrabold tracking-wider uppercase leading-none whitespace-nowrap">
                        {item.label}
                      </span>
                      {item.badge !== undefined && (
                        <span className="absolute top-0 right-1 w-4 h-4 rounded-full bg-amber-400 text-slate-950 font-mono text-[9px] font-bold flex items-center justify-center">
                          {item.badge}
                        </span>
                      )}
                    </button>
                  );
                })}
                <button
                  onClick={() => {
                    setCodexTab(titleDiff);
                    setShowCodex(true);
                  }}
                  className="shrink-0 min-w-[60px] flex flex-col items-center gap-0.5 px-2 py-1 rounded-lg text-[#22e5ff] cursor-pointer"
                >
                  <BookOpen className="w-5 h-5" />
                  <span className="text-[9px] font-extrabold tracking-wider uppercase leading-none whitespace-nowrap">
                    CODEX
                  </span>
                </button>
                <button
                  onClick={() => setShowCompare(true)}
                  className="shrink-0 min-w-[60px] flex flex-col items-center gap-0.5 px-2 py-1 rounded-lg text-[#22e5ff] cursor-pointer"
                >
                  <BarChart3 className="w-5 h-5" />
                  <span className="text-[9px] font-extrabold tracking-wider uppercase leading-none whitespace-nowrap">
                    COMPARE
                  </span>
                </button>
              </nav>
            </>

          {/* Unified File-Folder Chrome Modal Deck — opens ONLY when a side icon is clicked */}
          {lobbyPanelOpen && (
            <div className="lobby-tab-enter relative z-25 w-full max-w-4xl max-h-[calc(100vh-148px)] mt-14 mb-16 md:max-h-[72vh] md:mb-20 flex flex-col pointer-events-auto">
              {/* File-Folder Raised Metallic Header Tab + Non-overlapping Cyan Close Button */}
              <div className="flex items-end justify-between">
                <div
                  className="px-6 py-1.5 bg-gradient-to-b from-[#eef3f7] to-[#cbd5e1] text-[#0b1117] font-extrabold text-sm md:text-base tracking-wider uppercase rounded-tl-lg border-t-2 border-l-2 border-[#e2e8f0] select-none"
                  style={{ clipPath: 'polygon(0 0, calc(100% - 18px) 0, 100% 100%, 0 100%)' }}
                >
                  {lobbyTab === 'deploy'
                    ? 'DEPLOY'
                    : lobbyTab === 'loadout'
                    ? 'INVENTORY'
                    : lobbyTab === 'shop'
                    ? 'SHOP'
                    : lobbyTab === 'mastery'
                    ? 'MASTERY'
                    : lobbyTab === 'fabrication'
                    ? 'FABRICATION'
                    : 'PROFILE'}
                </div>
              </div>

              {/* Chrome-Bordered Dark Glass Deck Body with dedicated top close bar */}
              <div className="relative flex flex-col w-full max-h-[65vh] bg-gradient-to-b from-[#111820]/96 via-[#0a0f14]/97 to-[#06090c]/98 border-2 border-[#d4e2ec] rounded-b-xl rounded-tr-xl shadow-[0_14px_48px_rgba(0,0,0,0.78),0_0_24px_rgba(34,229,255,0.16)] overflow-hidden">
                <div className="shrink-0 flex items-center justify-between gap-2 px-4 py-1.5 border-b border-slate-700/60 bg-[#0d131a]/90">
                  <span className="text-[10px] font-mono uppercase tracking-[0.18em] text-[#22e5ff]/85">
                    {lobbyTab === 'fabrication'
                      ? 'Prototype Forge Blueprints'
                      : lobbyTab === 'deploy'
                      ? deploySubTab === 'challenges'
                        ? `${profile.completedChallenges.length} / ${CHALLENGES.length} Challenges Cleared`
                        : deploySubTab === 'events'
                        ? 'Limited Operations & Events'
                        : 'Select Sector & Operation'
                      : lobbyTab === 'loadout'
                      ? `Equipped Towers · ${profile.equippedTowers.length}/${MAX_EQUIPPED_TOWERS}`
                      : lobbyTab === 'shop'
                      ? `Credits: $${profile.credits.toLocaleString()}`
                      : lobbyTab === 'mastery'
                      ? masterySubTab === 'contracts'
                        ? `Frontier Bounty Contracts · ${STRIKE_TEAM_CONTRACTS_REQUIRED} Required`
                        : 'Tower Mastery Progression'
                      : `Commander Profile · Lv.${levelInfo.level}`}
                  </span>
                  <button
                    onClick={() => setLobbyPanelOpen(false)}
                    className="p-0.5 rounded hover:bg-cyan-500/15 text-[#22e5ff] hover:text-white transition-colors cursor-pointer shrink-0"
                    title="Close Panel"
                    aria-label="Close Panel"
                  >
                    <X className="w-5 h-5 stroke-[3]" />
                  </button>
                </div>

                {/* Merged Sub-Tab Switcher for Deploy (Operations / Challenges / Events) */}
                {lobbyTab === 'deploy' && (
                  <div className="shrink-0 flex items-center gap-1.5 px-4 py-2 border-b border-slate-700/50 bg-[#0b1017]/95 overflow-x-auto">
                    {([
                      { id: 'operations', label: 'Operations', icon: <Play className="w-3.5 h-3.5" /> },
                      {
                        id: 'challenges',
                        label: `Challenges (${profile.completedChallenges.length}/${CHALLENGES.length})`,
                        icon: <Crown className="w-3.5 h-3.5" />,
                      },
                      { id: 'events', label: 'Special Events', icon: <Droplets className="w-3.5 h-3.5" /> },
                    ] as { id: DeploySubTab; label: string; icon: React.ReactNode }[]).map((sub) => {
                      const active = deploySubTab === sub.id;
                      return (
                        <button
                          key={sub.id}
                          onClick={() => setDeploySubTab(sub.id)}
                          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                            active
                              ? sub.id === 'challenges'
                                ? 'bg-amber-500/20 border-amber-400 text-amber-200'
                                : sub.id === 'events'
                                ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200'
                                : 'bg-cyan-500/20 border-[#22e5ff] text-white'
                              : 'bg-[#121922] border-slate-700/70 text-slate-400 hover:text-slate-100 hover:border-slate-500'
                          }`}
                        >
                          {sub.icon}
                          {sub.label}
                        </button>
                      );
                    })}
                  </div>
                )}

                {/* Merged Sub-Tab Switcher for Mastery (Tower Mastery / Contracts) */}
                {lobbyTab === 'mastery' && (
                  <div className="shrink-0 flex items-center gap-1.5 px-4 py-2 border-b border-slate-700/50 bg-[#0b1017]/95 overflow-x-auto">
                    {([
                      { id: 'mastery', label: 'Tower Mastery', icon: <Star className="w-3.5 h-3.5" /> },
                      { id: 'contracts', label: 'Contracts', icon: <ScrollText className="w-3.5 h-3.5" /> },
                    ] as { id: MasterySubTab; label: string; icon: React.ReactNode }[]).map((sub) => {
                      const active = masterySubTab === sub.id;
                      return (
                        <button
                          key={sub.id}
                          onClick={() => setMasterySubTab(sub.id)}
                          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                            active
                              ? sub.id === 'contracts'
                                ? 'bg-amber-500/20 border-amber-400 text-amber-200'
                                : 'bg-cyan-500/20 border-[#22e5ff] text-white'
                              : 'bg-[#121922] border-slate-700/70 text-slate-400 hover:text-slate-100 hover:border-slate-500'
                          }`}
                        >
                          {sub.icon}
                          {sub.label}
                        </button>
                      );
                    })}
                  </div>
                )}

                <div className="flex-1 min-h-0 overflow-y-auto p-4 md:p-5">
                  {/* TAB: DEPLOY -> CHALLENGES */}
                  {lobbyTab === 'deploy' && deploySubTab === 'challenges' && (
                    <div key="challenges" className="lobby-tab-enter">
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {CHALLENGES.map((ch) => {
                    const completed =
                      profile.completedChallenges.includes(ch.id) ||
                      profile.unlockedTier6.includes(ch.unlocksTower);
                    const apexInfo = TIER6_UPGRADES[ch.unlocksTower];
                    const mapInfo = MAP_DEFINITIONS[ch.mapId];
                    const diffInfo = DIFFICULTY_DEFINITIONS[ch.difficulty];
                    const loadoutStatus = getChallengeLoadoutStatus(ch, profile);
                    const canAutoEquip =
                      !loadoutStatus.canStart && loadoutStatus.lockedTowers.length === 0;

                    return (
                      <div
                        key={ch.id}
                        className={`p-3.5 rounded-lg border flex flex-col justify-between gap-2.5 transition-colors ${
                          completed
                            ? 'bg-[#1a130b]/88 border-amber-400/60'
                            : 'bg-[#120d1a]/86 border-amber-500/20 hover:border-amber-400/50'
                        }`}
                      >
                        <div className="space-y-2">
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <div className="text-sm font-bold text-white leading-tight truncate">
                                {ch.name}
                              </div>
                              <div className="text-[11px] text-slate-400 mt-0.5">
                                {mapInfo.name} ·{' '}
                                <span
                                  className={
                                    ch.difficulty === 'intermediate'
                                      ? 'text-rose-300'
                                      : 'text-emerald-300'
                                  }
                                >
                                  {diffInfo.name}
                                </span>
                              </div>
                            </div>
                            <span
                              className={`shrink-0 font-mono text-[11px] font-semibold tabular-nums ${
                                completed ? 'text-amber-300' : 'text-amber-200/90'
                              }`}
                            >
                              {completed ? 'Cleared' : `+${ch.rewardCredits} CR`}
                            </span>
                          </div>

                          <div className="text-[11px] text-amber-200/95 truncate">
                            Unlocks <strong>{TOWER_CONFIGS[ch.unlocksTower].name}</strong> T6 · {apexInfo.name}
                          </div>

                          <div className="flex flex-wrap items-center gap-1.5 text-[10px]">
                            {ch.allowedTowers.map((tType) => {
                              const isLocked = loadoutStatus.lockedTowers.includes(tType);
                              const isEquipped = profile.equippedTowers.includes(tType);
                              return (
                                <span
                                  key={tType}
                                  className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded border ${
                                    isLocked
                                      ? 'bg-rose-950/40 border-rose-500/45 text-rose-200'
                                      : isEquipped
                                      ? 'bg-emerald-950/40 border-emerald-500/50 text-emerald-200'
                                      : 'bg-amber-950/35 border-amber-500/40 text-amber-200'
                                  }`}
                                >
                                  {towerIcon(tType)}
                                  {TOWER_CONFIGS[tType].name}
                                  {isLocked ? (
                                    <Lock className="w-2.5 h-2.5 text-rose-300" />
                                  ) : isEquipped ? (
                                    <Check className="w-2.5 h-2.5 text-emerald-300" />
                                  ) : null}
                                </span>
                              );
                            })}
                          </div>

                          {loadoutStatus.restrictedTowers.length > 0 && (
                            <div className="text-[10px] font-mono text-rose-300 leading-snug bg-rose-950/35 border border-rose-500/35 rounded px-2 py-1">
                              Restricted equipped:{' '}
                              {loadoutStatus.restrictedTowers
                                .map((t) => TOWER_CONFIGS[t].name)
                                .join(', ')}
                            </div>
                          )}

                          <div className="text-[11px] text-rose-200/90 leading-snug">
                            <span className="font-semibold text-rose-300">{ch.modifierName}:</span>{' '}
                            {ch.modifierSummary}
                          </div>
                        </div>

                        <div className="space-y-1.5">
                          {canAutoEquip && (
                            <button
                              onClick={() => engineRef.current?.equipChallengeLoadout(ch.id)}
                              className="w-full inline-flex items-center justify-center gap-1.5 py-1.5 rounded-md bg-sky-500/20 hover:bg-sky-500/30 border border-sky-400/50 text-sky-200 text-[11px] font-semibold transition-colors cursor-pointer"
                            >
                              <ShieldCheck className="w-3.5 h-3.5" />
                              Equip Required Loadout
                            </button>
                          )}
                          <button
                            onClick={() => engineRef.current?.startChallenge(ch.id)}
                            disabled={!loadoutStatus.canStart}
                            className={`w-full inline-flex items-center justify-center gap-1.5 py-2 rounded-md text-xs font-semibold transition-colors ${
                              !loadoutStatus.canStart
                                ? 'bg-slate-800/90 border border-slate-700 text-slate-400 cursor-not-allowed'
                                : completed
                                ? 'bg-[#1c1526] hover:bg-[#271d35] border border-amber-500/45 text-amber-200 cursor-pointer'
                                : 'bg-amber-500 hover:bg-amber-400 text-slate-950 cursor-pointer'
                            }`}
                          >
                            {!loadoutStatus.canStart ? (
                              <>
                                <Lock className="w-3.5 h-3.5" />
                                {loadoutStatus.lockedTowers.length > 0
                                  ? `Unlock ${TOWER_CONFIGS[loadoutStatus.lockedTowers[0]].name} First`
                                  : loadoutStatus.restrictedTowers.length > 0
                                  ? 'Restricted Towers Equipped'
                                  : 'Equip Required Towers'}
                              </>
                            ) : (
                              <>
                                <Swords className="w-3.5 h-3.5" />
                                {completed ? 'Replay Challenge' : 'Start Challenge'}
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Custom Challenge Modes (Preset Tactical Operations) */}
                <div className="max-w-6xl mx-auto mt-5 pt-4 border-t border-amber-500/20">
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                    <div>
                      <h3
                        className="text-lg font-bold text-white leading-none"
                        style={{ fontFamily: 'var(--font-display)' }}
                      >
                        Custom Challenge Modes
                      </h3>
                      <p className="text-[11px] text-slate-400 mt-0.5">
                        One-click tactical modifier stacks — full loadout allowed with bonus CR &amp; XP rewards
                      </p>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    {CUSTOM_CHALLENGE_PRESETS.map((preset) => (
                      <div
                        key={preset.id}
                        className="p-3.5 rounded-lg bg-[#140e1f]/90 border border-violet-500/35 hover:border-violet-400/70 flex flex-col justify-between gap-2.5 transition-all duration-150 ease-out hover:-translate-y-0.5"
                      >
                        <div className="space-y-1">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-sm font-bold text-white">{preset.name}</span>
                            <span className="font-mono text-[11px] font-bold text-emerald-300 tabular-nums">
                              +{preset.bonusPct}% CR/XP
                            </span>
                          </div>
                          <div className="text-[11px] text-slate-400">
                            {MAP_DEFINITIONS[preset.mapId].name} · {DIFFICULTY_DEFINITIONS[preset.difficulty].name}
                          </div>
                          <div className="text-[11px] text-violet-200/90 leading-snug">
                            {preset.subtitle}
                          </div>
                        </div>
                        <button
                          onClick={() => engineRef.current?.startCustomChallengePreset(preset.id)}
                          className="w-full py-2 rounded-md bg-violet-500/25 hover:bg-violet-500/35 border border-violet-400/60 text-violet-100 text-xs font-semibold transition-all duration-150 active:scale-[0.98] cursor-pointer"
                        >
                          Launch Custom Mode
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
                    </div>
                  )}

                  {/* TAB: FABRICATION */}
                  {lobbyTab === 'fabrication' && (
                    <div key="fabrication" className="lobby-tab-enter space-y-3">
                  {/* Blueprint Selector Strip (swaps live 3D rotating showcase on Forge turntable) */}
                  <div className="flex flex-wrap items-center gap-2">
                    {FABRICATION_RECIPES.map((r) => {
                      const active = selectedFab === r.towerType;
                      const owned = profile.unlockedTowers.includes(r.towerType);
                      const isHH = r.towerType === 'headhunter';
                      return (
                        <button
                          key={r.towerType}
                          onClick={() => {
                            const key = r.towerType === 'headhunter' ? 'headhunter' : 'cobalt_9';
                            setSelectedFab(key);
                            setFabNotice('');
                            engineRef.current?.setForgeShowcaseTower(key);
                          }}
                          className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border text-xs font-semibold cursor-pointer transition-colors ${
                            active
                              ? isHH
                                ? 'bg-rose-500/20 border-rose-400 text-rose-100'
                                : 'bg-sky-500/20 border-sky-400 text-sky-100'
                              : 'bg-[#111622]/90 border-slate-700/80 text-slate-300 hover:text-white hover:border-slate-500'
                          }`}
                        >
                          {isHH ? <Swords className="w-3.5 h-3.5 text-rose-400" /> : <Zap className="w-3.5 h-3.5 text-sky-400" />}
                          {r.name}
                          <span className="font-mono text-[10px] opacity-80">
                            {owned ? 'OWNED' : `${r.creditsCost.toLocaleString()} CR`}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Active Blueprint Forge Card */}
                  {FABRICATION_RECIPES.filter((r) => r.towerType === selectedFab).map((recipe) => {
                    const owned = profile.unlockedTowers.includes(recipe.towerType);
                    const matEntries = Object.entries(recipe.materials) as [FabricationMaterialId, number][];
                    const hasAllMats = matEntries.every(
                      ([id, qty]) => (profile.materials?.[id] ?? 0) >= qty
                    );
                    const hasCredits = profile.credits >= recipe.creditsCost;
                    const canCraft = !owned && hasAllMats && hasCredits;
                    const isHH = recipe.towerType === 'headhunter';

                    return (
                      <div
                        key={recipe.towerType}
                        className={`p-4 md:p-5 rounded-xl bg-[#111622]/92 border flex flex-col justify-between gap-3.5 ${
                          isHH ? 'border-rose-500/45' : 'border-sky-500/40'
                        }`}
                      >
                        <div className="space-y-3">
                          <div className="flex items-start justify-between gap-3">
                            <div>
                              <div className="flex items-center gap-2">
                                {isHH ? (
                                  <Swords className="w-5 h-5 text-rose-400" />
                                ) : (
                                  <Zap className="w-5 h-5 text-sky-400" />
                                )}
                                <h3
                                  className="text-2xl font-bold text-white leading-none"
                                  style={{ fontFamily: 'var(--font-display)' }}
                                >
                                  {recipe.name}
                                </h3>
                                <span
                                  className={`px-2 py-0.5 rounded border font-mono text-[10px] font-semibold ${
                                    isHH
                                      ? 'bg-rose-500/15 border-rose-400/45 text-rose-200'
                                      : 'bg-sky-500/15 border-sky-400/45 text-sky-200'
                                  }`}
                                >
                                  {owned ? 'FABRICATED' : 'PROTOTYPE'}
                                </span>
                              </div>
                              <p className="text-xs text-slate-300 mt-1.5 leading-snug max-w-2xl">
                                {recipe.tagline}
                              </p>
                            </div>
                            <div className="text-right shrink-0 font-mono text-xs tabular-nums">
                              <div className={hasCredits || owned ? 'text-amber-300 font-bold' : 'text-rose-400 font-bold'}>
                                {recipe.creditsCost.toLocaleString()} CR
                              </div>
                              <div className="text-[10px] text-slate-400 mt-0.5">
                                {isHH ? '1-Path · 5 Tiers · Melee · Land · Lim 4' : '1-Path · 5 Tiers · Land & Cliff · Lim 4'}
                              </div>
                            </div>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                            {matEntries.map(([matId, needed]) => {
                              const info = FABRICATION_MATERIALS[matId];
                              const have = profile.materials?.[matId] ?? 0;
                              const ok = have >= needed;
                              return (
                                <div
                                  key={matId}
                                  className={`p-2.5 rounded-lg border ${
                                    ok
                                      ? 'bg-emerald-950/30 border-emerald-500/45'
                                      : 'bg-[#0b0e15]/90 border-slate-700/80'
                                  }`}
                                >
                                  <div className="flex items-center justify-between gap-2 text-xs font-semibold">
                                    <span
                                      className={
                                        info.color === 'emerald'
                                          ? 'text-emerald-300'
                                          : info.color === 'sky'
                                          ? 'text-sky-300'
                                          : 'text-amber-300'
                                      }
                                    >
                                      {info.name}
                                    </span>
                                    <span className={`font-mono tabular-nums ${ok ? 'text-emerald-300' : 'text-slate-300'}`}>
                                      {have} / {needed}
                                    </span>
                                  </div>
                                  <div className="text-[10px] text-slate-300/90 mt-1 leading-snug">
                                    {info.source}
                                  </div>
                                </div>
                              );
                            })}
                          </div>

                          <div className="text-[11px] font-mono text-slate-400">
                            {recipe.tier6Note}
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-2.5 pt-1">
                          <div className="flex flex-wrap items-center gap-2.5">
                            {owned ? (
                              <button
                                onClick={() => setLobbyTab('loadout')}
                                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/60 text-emerald-200 text-xs font-bold cursor-pointer transition-colors"
                              >
                                <Check className="w-4 h-4" />
                                Owned — Equip in Loadout
                              </button>
                            ) : (
                              <button
                                disabled={!canCraft}
                                onClick={() => {
                                  const ok = engineRef.current?.fabricateTower(recipe.towerType);
                                  if (ok) {
                                    setFabNotice(`${recipe.name} fabricated and unlocked!`);
                                  } else {
                                    setFabNotice('Missing required materials or credits.');
                                  }
                                }}
                                className={`inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg text-xs font-bold transition-colors ${
                                  canCraft
                                    ? 'bg-sky-500 hover:bg-sky-400 text-slate-950 cursor-pointer'
                                    : 'bg-[#171d2a] border border-slate-700 text-slate-500 cursor-not-allowed'
                                }`}
                              >
                                <Flame className="w-4 h-4" />
                                Fabricate {recipe.name}
                              </button>
                            )}
                            {fabNotice && (
                              <span className="text-xs font-mono text-sky-300">{fabNotice}</span>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                    </div>
                  )}

                  {/* TAB: MASTERY -> CONTRACTS */}
                  {lobbyTab === 'mastery' && masterySubTab === 'contracts' && (
                    <div key="contracts" className="lobby-tab-enter space-y-3">
                  {(() => {
                    const activeTarget: TowerType = CONTRACT_UNLOCK_TOWERS.includes(profile.selectedContractTower)
                      ? profile.selectedContractTower
                      : 'strike_team';
                    const activeContracts = getUnlockContractsForTower(activeTarget);
                    const claimedCount = activeContracts.filter((c) => profile.claimedContracts?.includes(c.id)).length;
                    const unlocked = profile.unlockedTowers.includes(activeTarget);
                    const pct = Math.min(100, (claimedCount / STRIKE_TEAM_CONTRACTS_REQUIRED) * 100);
                    return (
                      <>
                        {/* Choose Which Contract Tower to Unlock */}
                        <div className="space-y-1.5">
                          <div className="text-[11px] font-mono uppercase tracking-wider text-amber-300/90">
                            Choose Tower to Unlock via Contract
                          </div>
                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                            {CONTRACT_UNLOCK_TOWERS.map((tType) => {
                              const isSelected = activeTarget === tType;
                              const isOwned = profile.unlockedTowers.includes(tType);
                              const cList = getUnlockContractsForTower(tType);
                              const cDone = cList.filter((c) => profile.claimedContracts?.includes(c.id)).length;
                              return (
                                <button
                                  key={`unlock-pick-${tType}`}
                                  onClick={() => engineRef.current?.selectContractTower(tType)}
                                  className={`flex items-center justify-between gap-2 px-3 py-2.5 rounded-lg border text-left cursor-pointer transition-colors ${
                                    isSelected
                                      ? 'bg-amber-500/20 border-amber-400 text-white'
                                      : 'bg-[#1b120b]/92 border-amber-500/25 text-slate-300 hover:border-amber-400/60'
                                  }`}
                                >
                                  <div className="flex items-center gap-2 min-w-0">
                                    {towerIcon(tType)}
                                    <div className="min-w-0">
                                      <div className="font-bold text-xs text-white truncate">
                                        {TOWER_CONFIGS[tType].name.toUpperCase()}
                                      </div>
                                      <div className="text-[10px] font-mono text-amber-200/80">
                                        1-PATH · {isOwned ? 'UNLOCKED ✓' : `${cDone}/${STRIKE_TEAM_CONTRACTS_REQUIRED} Contracts`}
                                      </div>
                                    </div>
                                  </div>
                                  {isOwned ? (
                                    <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                                  ) : (
                                    <Lock className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                                  )}
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        {/* Active Target Tower Unlock Progress Banner */}
                        <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 rounded-lg bg-[#1d120a]/95 border border-amber-500/40">
                          <div className="flex items-center gap-3 min-w-0">
                            <div className="p-2 rounded-lg bg-rose-500/15 border border-rose-400/40">
                              {towerIcon(activeTarget)}
                            </div>
                            <div>
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="font-bold text-sm text-white">
                                  {TOWER_CONFIGS[activeTarget].name.toUpperCase()}
                                </span>
                                <span className="px-2 py-0.5 rounded bg-rose-500/20 border border-rose-400/45 text-rose-200 font-mono text-[10px] font-semibold">
                                  ACTIVE CONTRACT · 1-PATH
                                </span>
                                {unlocked && (
                                  <span className="px-2 py-0.5 rounded bg-emerald-500/20 border border-emerald-400/50 text-emerald-300 font-mono text-[10px] font-semibold">
                                    UNLOCKED ✓
                                  </span>
                                )}
                              </div>
                              <div className="text-[11px] text-amber-100/80 mt-0.5">
                                {TOWER_CONFIGS[activeTarget].summary}
                              </div>
                            </div>
                          </div>
                          <div className="w-48 shrink-0">
                            <div className="flex items-center justify-between text-[11px] font-mono mb-1">
                              <span className="text-slate-300">Unlock Progress</span>
                              <span className={unlocked ? 'text-emerald-300 font-bold' : 'text-amber-300 font-bold'}>
                                {claimedCount} / {STRIKE_TEAM_CONTRACTS_REQUIRED}
                              </span>
                            </div>
                            <div className="w-full h-2 bg-black/60 rounded overflow-hidden border border-amber-500/25">
                              <div
                                className={`h-full transition-all duration-300 ${unlocked ? 'bg-emerald-400' : 'bg-amber-400'}`}
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                          </div>
                        </div>

                        {/* 3 Bounty Contracts Required to Unlock the Selected Tower */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
                          {activeContracts.map((c) => {
                            const val = Math.min(c.goal, c.getValue(profile));
                            const done = val >= c.goal;
                            const claimed = profile.claimedContracts?.includes(c.id) ?? false;
                            const cPct = Math.min(100, (val / Math.max(1, c.goal)) * 100);
                            return (
                              <div
                                key={c.id}
                                className={`p-3.5 rounded-lg border flex flex-col justify-between gap-2.5 ${
                                  claimed
                                    ? 'bg-[#131814]/90 border-emerald-500/35'
                                    : done
                                    ? 'bg-[#26180c]/95 border-amber-400/75 shadow-lg'
                                    : 'bg-[#1b120b]/92 border-amber-500/20'
                                }`}
                              >
                                <div className="space-y-1">
                                  <div className="flex items-start justify-between gap-2">
                                    <div>
                                      <div className="font-bold text-sm text-amber-50 leading-tight">{c.title}</div>
                                      <div className="text-[10px] font-mono text-amber-400/85 uppercase tracking-wider">
                                        Posted by {c.issuer}
                                      </div>
                                    </div>
                                    <span className="font-mono text-xs font-bold text-emerald-300 shrink-0">
                                      +{c.rewardCredits} CR
                                    </span>
                                  </div>
                                  <p className="text-[11px] text-slate-300 leading-snug">{c.description}</p>
                                </div>

                                <div className="space-y-2">
                                  <div>
                                    <div className="flex justify-between text-[10px] font-mono text-slate-400 mb-1 tabular-nums">
                                      <span>Progress</span>
                                      <span className={done ? 'text-amber-300 font-semibold' : 'text-slate-300'}>
                                        {val.toLocaleString()} / {c.goal.toLocaleString()}
                                      </span>
                                    </div>
                                    <div className="w-full h-1.5 bg-black/50 rounded overflow-hidden">
                                      <div
                                        className={`h-full transition-all duration-200 ${claimed ? 'bg-emerald-400' : done ? 'bg-amber-400' : 'bg-amber-600/80'}`}
                                        style={{ width: `${cPct}%` }}
                                      />
                                    </div>
                                  </div>

                                  {claimed ? (
                                    <div className="w-full py-1.5 rounded bg-emerald-500/15 border border-emerald-500/35 text-emerald-300 text-[11px] font-mono font-semibold text-center inline-flex items-center justify-center gap-1">
                                      <Check className="w-3.5 h-3.5" />
                                      Bounty Claimed
                                    </div>
                                  ) : (
                                    <button
                                      disabled={!done}
                                      onClick={() => engineRef.current?.claimContract(c.id, activeTarget)}
                                      className={`w-full py-1.5 rounded text-[11px] font-semibold transition-colors ${
                                        done
                                          ? 'bg-amber-500 hover:bg-amber-400 text-slate-950 cursor-pointer'
                                          : 'bg-black/35 border border-slate-700/70 text-slate-500 cursor-not-allowed'
                                      }`}
                                    >
                                      {done ? 'Claim Bounty' : 'In Progress'}
                                    </button>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </>
                    );
                  })()}
                    </div>
                  )}

                  {/* Compact Mobile Tab Strip (desktop uses the floating cyan side rails) */}
                  <header className="flex md:hidden flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-700/70 mb-4">
                  <nav className="flex flex-wrap items-center gap-1">
                    {([
                      { id: 'deploy', label: 'Deploy', icon: <Play className="w-3.5 h-3.5" /> },
                      { id: 'loadout', label: 'Inv', icon: <Layers className="w-3.5 h-3.5" /> },
                      { id: 'shop', label: 'Shop', icon: <ShoppingBag className="w-3.5 h-3.5" /> },
                      { id: 'mastery', label: 'Mastery', icon: <Star className="w-3.5 h-3.5" /> },
                      { id: 'fabrication', label: 'Forge', icon: <Flame className="w-3.5 h-3.5" /> },
                      { id: 'profile', label: 'Prof', icon: <User className="w-3.5 h-3.5" /> },
                    ] as { id: LobbyTab; label: string; icon: React.ReactNode }[]).map((tab) => {
                      const active = lobbyTab === tab.id;
                    return (
                      <button
                        key={tab.id}
                        onClick={() => setLobbyTab(tab.id)}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs md:text-sm font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer border-b-2 ${
                          active
                            ? 'text-amber-300 border-amber-400'
                            : 'text-slate-400 border-transparent hover:text-slate-100'
                        }`}
                      >
                        {tab.icon}
                        {tab.label}
                        {tab.id === 'loadout' && (
                          <span className="font-mono text-[11px] text-slate-400 tabular-nums">
                            {profile.equippedTowers.length}/{MAX_EQUIPPED_TOWERS}
                          </span>
                        )}
                        {tab.id === 'profile' && claimableCount > 0 && (
                          <span className="font-mono text-[11px] text-amber-300 font-bold tabular-nums">
                            ({claimableCount})
                          </span>
                        )}
                      </button>
                    );
                  })}
                  </nav>
                </header>

              {/* TAB: DEPLOY -> OPERATIONS (2-column layout with Loadout & Shop access) */}
              {lobbyTab === 'deploy' && deploySubTab === 'operations' && (
                <div key="deploy" className="lobby-tab-enter grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
                  {/* Left: Map, Mode, Lore, Modifiers */}
                  <div className="lg:col-span-8 space-y-5">
                    <div>
                      <div className="text-xs font-semibold text-slate-300 mb-2.5">
                        Sector Map
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        {MAP_LIST.map((id) => {
                          const m = MAP_DEFINITIONS[id];
                          const active = titleMap === id;
                          const cliffCount = m.cliffZones.length;
                          return (
                            <button
                              key={id}
                              onClick={() => handleSelectTitleMap(id)}
                              className={`text-left p-3.5 rounded-lg border transition-colors cursor-pointer ${
                                active
                                  ? 'bg-amber-500/14 border-amber-400 text-white'
                                  : 'bg-[#171f2b] border-slate-700/80 text-slate-300 hover:border-slate-500'
                              }`}
                            >
                              <div className="flex items-center justify-between gap-1.5 mb-0.5">
                                <span className="font-semibold text-sm text-white">{m.name}</span>
                                {id === 'scrapyard_yard' && (
                                  <span className="px-1.5 py-0.5 rounded bg-amber-500/20 border border-amber-400/50 text-amber-200 font-mono text-[9px] font-semibold">
                                    2-LANE · TIGHT
                                  </span>
                                )}
                                {id === 'harbor' && (
                                  <span className="px-1.5 py-0.5 rounded bg-sky-500/20 border border-sky-400/50 text-sky-200 font-mono text-[9px] font-semibold">
                                    HARBOR
                                  </span>
                                )}
                              </div>
                              <div className="text-xs text-slate-400">
                                {id === 'scrapyard_yard'
                                  ? `Elite+ unlocks SCRAPYARD · ${cliffCount} cliffs`
                                  : id === 'desert_insurgent_base'
                                  ? `Canyon · ${cliffCount} cliffs`
                                  : `${m.terrainNote} · ${cliffCount} cliffs`}
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div>
                      <div className="text-xs font-semibold text-slate-300 mb-2.5">
                        Operation Mode &amp; Enemy Faction
                      </div>
                      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                        {DIFFICULTY_LIST.map((id) => {
                          const d = DIFFICULTY_DEFINITIONS[id];
                          const active = !titleSandbox && titleDiff === id;
                          const activeCls =
                            id === 'expert'
                              ? 'bg-red-600/22 border-red-500 text-white'
                              : id === 'elite'
                              ? 'bg-violet-500/20 border-violet-400 text-white'
                              : id === 'intermediate'
                              ? 'bg-rose-500/16 border-rose-400 text-white'
                              : 'bg-amber-500/16 border-amber-400 text-white';
                          const tagCls =
                            id === 'expert'
                              ? 'text-red-300'
                              : id === 'elite'
                              ? 'text-violet-300'
                              : id === 'intermediate'
                              ? 'text-rose-300'
                              : 'text-amber-300';
                          return (
                            <button
                              key={id}
                              onClick={() => {
                                setTitleSandbox(false);
                                handleSelectTitleDiff(id);
                              }}
                              className={`text-left p-2.5 rounded-lg border transition-colors cursor-pointer ${
                                active
                                  ? activeCls
                                  : 'bg-[#171f2b] border-slate-700/80 text-slate-300 hover:border-slate-500'
                              }`}
                            >
                              <div className="flex items-center justify-between gap-1 mb-0.5">
                                <span className="font-semibold text-xs text-white truncate">{d.name}</span>
                                <span className={`text-[11px] font-mono tabular-nums ${tagCls}`}>{d.maxWaves}w</span>
                              </div>
                              <div className="text-[11px] text-slate-400 truncate">{d.faction}</div>
                            </button>
                          );
                        })}

                        <button
                          onClick={() => setTitleSandbox(true)}
                          className={`text-left p-2.5 rounded-lg border transition-colors cursor-pointer ${
                            titleSandbox
                              ? 'bg-cyan-500/16 border-cyan-400 text-white'
                              : 'bg-[#171f2b] border-slate-700/80 text-slate-300 hover:border-slate-500'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-1 mb-0.5">
                            <span className="font-semibold text-xs text-white truncate">Sandbox</span>
                            <span className="text-[11px] font-mono text-cyan-300">All</span>
                          </div>
                          <div className="text-[11px] text-slate-400 truncate">$99,999 · Test</div>
                        </button>
                      </div>

                      {titleSandbox ? (
                        <div className="mt-3 p-3 rounded-lg bg-[#0c1118] border border-cyan-500/35 flex flex-wrap items-center justify-between gap-2">
                          <span className="text-xs text-cyan-200">Sandbox Test Roster</span>
                          <div className="flex flex-wrap items-center gap-1.5">
                            {DIFFICULTY_LIST.map((id) => {
                              const d = DIFFICULTY_DEFINITIONS[id];
                              const active = titleDiff === id;
                              return (
                                <button
                                  key={id}
                                  onClick={() => handleSelectTitleDiff(id)}
                                  className={`px-2.5 py-1 rounded border text-[11px] font-medium cursor-pointer transition-colors ${
                                    active
                                      ? 'bg-cyan-500/20 border-cyan-400 text-cyan-100'
                                      : 'bg-[#171f2b] border-slate-700 text-slate-400 hover:text-slate-100'
                                  }`}
                                >
                                  {id === 'easy'
                                    ? 'Insurgents'
                                    : id === 'intermediate'
                                    ? 'PMC'
                                    : id === 'elite'
                                    ? 'Elite'
                                    : 'Globex'}{' '}
                                  ({d.maxWaves}w)
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      ) : (
                        <div className="mt-3 p-3 rounded-lg bg-[#0c1118] border border-slate-800 text-xs text-slate-300 leading-relaxed">
                          <p className="italic">&ldquo;{titleDiffDef.lore}&rdquo;</p>
                          {(titleDiff === 'elite' || titleDiff === 'expert') && (
                            <div className="mt-2 text-[11px] font-mono text-slate-400">
                              {titleDiff === 'elite'
                                ? 'Tower death enabled · Morale critical · Repair drones & Supply Trucks recommended'
                                : 'Hyper-aggressive tower targeting · Highest Credit rewards · Supply Truck essential'}
                            </div>
                          )}
                        </div>
                      )}
                    </div>

                    {/* Tactical Difficulty Modifiers Panel (Custom + Unlocked Challenge Modifiers) */}
                    {!titleSandbox && (() => {
                      const unlockedIds = profile.unlockedModifiers ?? [];
                      const unlockedChallenges = CHALLENGES.filter((c) => unlockedIds.includes(c.id));
                      const activeModIds = snap.activeModifiers ?? [];
                      const bonusPct = getModifierBonusPct(activeModIds);
                      return (
                        <div className="pt-3 border-t border-slate-800/80 space-y-2.5">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="text-xs font-semibold text-slate-300">
                              Difficulty Modifiers (Custom Stack)
                            </span>
                            <span className={`text-xs font-mono tabular-nums ${bonusPct > 0 ? 'text-emerald-300 font-semibold' : 'text-slate-500'}`}>
                              {bonusPct > 0 ? `+${bonusPct}% CR & XP active` : 'Stack modifiers for bonus CR & XP'}
                            </span>
                          </div>
                          <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                            {CUSTOM_MODIFIERS.map((mod) => {
                              const active = activeModIds.includes(mod.id);
                              const activeCls =
                                mod.accent === 'rose'
                                  ? 'bg-rose-500/20 border-rose-400 text-rose-100'
                                  : mod.accent === 'sky'
                                  ? 'bg-sky-500/20 border-sky-400 text-sky-100'
                                  : mod.accent === 'violet'
                                  ? 'bg-violet-500/20 border-violet-400 text-violet-100'
                                  : 'bg-amber-500/20 border-amber-400 text-amber-100';
                              return (
                                <button
                                  key={mod.id}
                                  onClick={() => engineRef.current?.toggleNormalModifier(mod.id)}
                                  title={mod.description}
                                  className={`px-2.5 py-2 rounded-md border text-left transition-all duration-150 ease-out active:scale-[0.97] cursor-pointer ${
                                    active
                                      ? `${activeCls} -translate-y-0.5`
                                      : 'bg-[#121822] border-slate-800 text-slate-300 hover:border-slate-600'
                                  }`}
                                >
                                  <div className="flex items-center justify-between gap-1">
                                    <span className="text-[11px] font-bold truncate">{mod.name}</span>
                                    <span className="text-[9px] font-mono text-emerald-300 shrink-0">+{mod.bonusPct}%</span>
                                  </div>
                                  <div className="text-[10px] font-mono text-slate-400 mt-0.5">{mod.shortTag}</div>
                                </button>
                              );
                            })}
                          </div>
                          {unlockedChallenges.length > 0 && (
                            <div className="pt-1">
                              <div className="text-[10px] font-mono uppercase tracking-wider text-slate-500 mb-1.5">
                                Trial Modifiers (+15% each)
                              </div>
                              <div className="flex flex-wrap gap-1.5">
                                {unlockedChallenges.map((ch) => {
                                  const active = activeModIds.includes(ch.id);
                                  return (
                                    <button
                                      key={ch.id}
                                      onClick={() => engineRef.current?.toggleNormalModifier(ch.id)}
                                      className={`px-2.5 py-1 rounded-md border text-[11px] font-medium transition-all duration-150 active:scale-[0.97] cursor-pointer ${
                                        active
                                          ? 'bg-amber-500/20 border-amber-400 text-amber-100'
                                          : 'bg-[#171f2b] border-slate-700 text-slate-300 hover:border-slate-500'
                                      }`}
                                      title={ch.modifierSummary}
                                    >
                                      {ch.modifierName} (+15%)
                                    </button>
                                  );
                                })}
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })()}
                  </div>

                  {/* Right: Active Loadout Preview + Quick Armory Actions + Launch CTA */}
                  <div className="lg:col-span-4 flex flex-col justify-between gap-4 lg:border-l lg:border-slate-800/80 lg:pl-6">
                    <div className="space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-slate-300">Active Loadout</span>
                        <span className="text-xs font-mono text-slate-400 tabular-nums">
                          {profile.equippedTowers.length} / {MAX_EQUIPPED_TOWERS}
                        </span>
                      </div>

                      <div className="space-y-1.5">
                        {Array.from({ length: MAX_EQUIPPED_TOWERS }).map((_, slotIdx) => {
                          const tType = profile.equippedTowers[slotIdx];
                          if (!tType) {
                            return (
                              <button
                                key={`dep-empty-${slotIdx}`}
                                onClick={() => setLobbyTab('loadout')}
                                className="w-full px-3 py-2 rounded-md border border-dashed border-slate-700/80 bg-[#0c1118]/70 hover:border-amber-400/50 text-left flex items-center justify-between text-xs text-slate-500 hover:text-slate-300 transition-colors cursor-pointer"
                              >
                                <span>Slot {slotIdx + 1} · Empty</span>
                                <span className="text-[11px]">Assign</span>
                              </button>
                            );
                          }
                          const cfg = TOWER_CONFIGS[tType];
                          return (
                            <div
                              key={`dep-${tType}`}
                              className="w-full px-3 py-2 rounded-md bg-[#171f2b] border border-slate-700/80 flex items-center justify-between gap-2 text-xs"
                            >
                              <span className="inline-flex items-center gap-2 font-semibold text-white min-w-0">
                                {towerIcon(tType)}
                                <span className="truncate">{cfg.name}</span>
                              </span>
                              <span className="font-mono text-[11px] text-slate-400 shrink-0">
                                ${cfg.cost} · [{formatKeyCode(activeKeybinds.towers[tType])}]
                              </span>
                            </div>
                          );
                        })}
                      </div>

                      <div className="grid grid-cols-2 gap-2 pt-1">
                        <button
                          onClick={() => setLobbyTab('loadout')}
                          className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-md bg-[#171f2b] hover:bg-slate-700 border border-slate-700 text-xs font-semibold text-slate-200 transition-colors cursor-pointer whitespace-nowrap"
                        >
                          <Layers className="w-3.5 h-3.5 text-amber-400" />
                          Edit Loadout
                        </button>
                        <button
                          onClick={() => setLobbyTab('shop')}
                          className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-md bg-[#171f2b] hover:bg-slate-700 border border-slate-700 text-xs font-semibold text-slate-200 transition-colors cursor-pointer whitespace-nowrap"
                        >
                          <ShoppingBag className="w-3.5 h-3.5 text-emerald-400" />
                          Tower Shop
                        </button>
                      </div>
                    </div>

                    <div className="space-y-2.5 pt-4 border-t border-slate-800/80">
                      <div className="text-xs text-slate-400 tabular-nums">
                        {titleSandbox
                          ? `Sandbox · ${titleDiff === 'expert' ? 'Globex' : titleDiff === 'elite' ? 'Elite' : titleDiff === 'intermediate' ? 'PMC' : 'Insurgents'} ${titleDiffDef.maxWaves}w · Equipped Loadout`
                          : `${titleDiffDef.maxWaves} Waves · ${titleDiffDef.name} · Start $${titleDiffDef.startCash}`}
                      </div>
                      {profile.equippedTowers.length === 0 && (
                        <div className="text-xs text-rose-400">
                          Equip at least 1 tower in Loadout to start.
                        </div>
                      )}
                      <button
                        disabled={profile.equippedTowers.length === 0}
                        onClick={() => {
                          if (profile.equippedTowers.length === 0) return;
                          setShowCodex(false);
                          engineRef.current?.startGame(titleMap, titleDiff, titleSandbox);
                        }}
                        className={`w-full inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg font-bold text-sm transition-colors whitespace-nowrap ${
                          profile.equippedTowers.length === 0
                            ? 'bg-slate-800 text-slate-500 cursor-not-allowed'
                            : titleSandbox
                            ? 'bg-cyan-400 hover:bg-cyan-300 text-slate-950 cursor-pointer'
                            : 'bg-amber-500 hover:bg-amber-400 text-slate-950 cursor-pointer'
                        }`}
                      >
                        <Play className="w-4 h-4 fill-current" />
                        {titleSandbox ? 'Launch Sandbox' : 'Start Battle'}
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB: DEDICATED LOADOUT */}
              {lobbyTab === 'loadout' && (
                <div key="loadout" className="lobby-tab-enter space-y-5">
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
                      <div>
                        <h2 className="text-base font-bold text-white">Active Battle Loadout</h2>
                        <p className="text-xs text-slate-400">
                          Select up to {MAX_EQUIPPED_TOWERS} owned towers to bring into standard matches.
                        </p>
                      </div>
                      <div className="flex items-center gap-3 text-xs">
                        <span
                          className={`font-mono font-bold tabular-nums ${
                            profile.equippedTowers.length === 0 ? 'text-rose-400' : 'text-amber-300'
                          }`}
                        >
                          {profile.equippedTowers.length} / {MAX_EQUIPPED_TOWERS} Equipped
                        </span>
                        <button
                          onClick={() => setLobbyTab('shop')}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[#171f2b] hover:bg-slate-700 border border-slate-700 text-slate-200 font-semibold cursor-pointer whitespace-nowrap"
                        >
                          <ShoppingBag className="w-3.5 h-3.5 text-amber-400" />
                          Open Shop
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
                      {Array.from({ length: MAX_EQUIPPED_TOWERS }).map((_, slotIdx) => {
                        const tType = profile.equippedTowers[slotIdx];
                        if (!tType) {
                          return (
                            <div
                              key={`loadout-empty-${slotIdx}`}
                              className="p-3 rounded-lg border border-dashed border-slate-700 bg-[#0c1118] flex flex-col justify-center items-center min-h-[78px] text-center"
                            >
                              <span className="text-[11px] font-mono text-slate-500">Slot {slotIdx + 1}</span>
                              <span className="text-xs text-slate-500 mt-0.5">Empty</span>
                            </div>
                          );
                        }
                        const cfg = TOWER_CONFIGS[tType];
                        return (
                          <button
                            key={`loadout-${tType}`}
                            onClick={() => handleEquipToggle(tType)}
                            title={`Click to unequip ${cfg.name}`}
                            className="group p-3 rounded-lg border border-amber-400/65 bg-amber-500/12 hover:bg-rose-500/16 hover:border-rose-400/70 transition-colors text-left cursor-pointer flex flex-col justify-between min-h-[78px]"
                          >
                            <div className="flex items-center justify-between gap-1 text-[11px] font-mono text-slate-400">
                              <span>Slot {slotIdx + 1} · [{formatKeyCode(activeKeybinds.towers[tType])}]</span>
                              <X className="w-3.5 h-3.5 text-slate-500 group-hover:text-rose-300" />
                            </div>
                            <div className="inline-flex items-center gap-2 text-sm font-bold text-white truncate">
                              {towerIcon(tType)}
                              <span className="truncate">{cfg.name}</span>
                            </div>
                            <div className="text-[11px] font-mono text-slate-400">
                              ${cfg.cost} · Limit {cfg.limit}
                            </div>
                          </button>
                        );
                      })}
                    </div>

                    {loadoutNotice && (
                      <div className="mt-2.5 px-3 py-2 rounded-md bg-rose-500/15 border border-rose-500/50 text-rose-200 text-xs font-medium flex items-center justify-between gap-2">
                        <span>{loadoutNotice}</span>
                        <button
                          onClick={() => setLoadoutNotice('')}
                          className="text-rose-300 hover:text-white cursor-pointer"
                          aria-label="Dismiss notice"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}
                  </div>

                  <div className="pt-4 border-t border-slate-800/80">
                    <div className="flex items-center justify-between mb-3">
                      <h3 className="text-sm font-semibold text-slate-200">
                        Owned Towers ({profile.unlockedTowers.length} / {TOWER_LIST.length})
                      </h3>
                      <span className="text-xs text-slate-400">Click any tower to equip or remove</span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 max-h-[45vh] overflow-y-auto pr-1">
                      {TOWER_LIST.filter((t) => profile.unlockedTowers.includes(t)).map((tType) => {
                        const cfg = TOWER_CONFIGS[tType];
                        const shopMeta = TOWER_SHOP_ITEMS.find((i) => i.type === tType);
                        const equipped = profile.equippedTowers.includes(tType);
                        const loadoutFull = profile.equippedTowers.length >= MAX_EQUIPPED_TOWERS;
                        const placementLabel =
                          cfg.placement === 'cliff'
                            ? 'Cliff Only'
                            : cfg.placement === 'water'
                            ? 'Water Only'
                            : cfg.placement === 'both'
                            ? 'Land & Cliff'
                            : 'Land';
                        return (
                          <button
                            key={`owned-${tType}`}
                            onClick={() => handleEquipToggle(tType)}
                            className={`text-left p-3.5 rounded-lg border flex flex-col gap-2 transition-colors cursor-pointer ${
                              equipped
                                ? 'bg-[#1a2219] border-amber-400/65'
                                : 'bg-[#171f2b] border-slate-700/80 hover:border-emerald-400/60'
                            }`}
                          >
                            <div className="flex items-start justify-between gap-2">
                              <div className="flex items-center gap-2 min-w-0">
                                {towerIcon(tType)}
                                <div className="min-w-0">
                                  <div className="font-semibold text-sm text-white truncate">{cfg.name}</div>
                                  <div className="text-[11px] font-mono text-slate-400">
                                    {placementLabel} · Limit {cfg.limit} · ${cfg.cost}
                                  </div>
                                </div>
                              </div>
                              <span
                                className={`text-[11px] font-mono font-semibold shrink-0 ${
                                  equipped ? 'text-amber-300' : loadoutFull ? 'text-slate-500' : 'text-emerald-300'
                                }`}
                              >
                                {equipped ? 'Equipped' : loadoutFull ? 'Full' : 'Equip'}
                              </span>
                            </div>
                            {shopMeta && (
                              <p className="text-xs text-slate-400 leading-snug line-clamp-2">
                                {shopMeta.tagline}
                              </p>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}

              {/* TAB: DEDICATED TOWER SHOP */}
              {lobbyTab === 'shop' && (
                <div key="shop" className="lobby-tab-enter space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-1 p-1 rounded-lg bg-[#0c1118] border border-slate-800">
                      {([
                        { id: 'all', label: 'All Towers' },
                        { id: 'locked', label: 'Unowned' },
                        { id: 'owned', label: 'Owned' },
                      ] as { id: ShopFilter; label: string }[]).map((f) => (
                        <button
                          key={f.id}
                          onClick={() => setShopFilter(f.id)}
                          className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                            shopFilter === f.id
                              ? 'bg-[#1f2937] text-white'
                              : 'text-slate-400 hover:text-slate-200'
                          }`}
                        >
                          {f.label}
                        </button>
                      ))}
                    </div>

                    <div className="flex items-center gap-3 text-xs tabular-nums">
                      <span className="font-mono text-amber-300 font-semibold">
                        Balance: {profile.credits.toLocaleString()} CR
                      </span>
                      <button
                        onClick={() => setLobbyTab('loadout')}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[#171f2b] hover:bg-slate-700 border border-slate-700 text-slate-200 font-semibold cursor-pointer whitespace-nowrap"
                      >
                        <Layers className="w-3.5 h-3.5 text-amber-400" />
                        Loadout ({profile.equippedTowers.length}/{MAX_EQUIPPED_TOWERS})
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 max-h-[56vh] overflow-y-auto pr-1">
                    {TOWER_SHOP_ITEMS.filter((item) => {
                      const owned = profile.unlockedTowers.includes(item.type);
                      if (shopFilter === 'locked') return !owned;
                      if (shopFilter === 'owned') return owned;
                      return true;
                    }).map((item) => {
                      const owned = profile.unlockedTowers.includes(item.type);
                      const equipped = profile.equippedTowers.includes(item.type);
                      const loadoutFull = profile.equippedTowers.length >= MAX_EQUIPPED_TOWERS;
                      const canAfford = profile.credits >= item.cost;
                      const reqMasteries = item.requiredMasteredTowers ?? 0;
                      const curMasteries = reqMasteries > 0 ? getMasteredTowerCount(profile) : 0;
                      const meetsMasteryGate = reqMasteries === 0 || curMasteries >= reqMasteries;
                      const canUnlock = canAfford && meetsMasteryGate;
                      const cfg = TOWER_CONFIGS[item.type];
                      const placementLabel =
                        cfg.placement === 'cliff'
                          ? 'Cliff Only'
                          : cfg.placement === 'water'
                          ? 'Water Only'
                          : cfg.placement === 'both'
                          ? 'Land & Cliff'
                          : 'Land';
                      return (
                        <div
                          key={item.type}
                          className={`p-3.5 rounded-lg border flex flex-col gap-2 ${
                            equipped
                              ? 'bg-[#1a2219] border-amber-400/65'
                              : owned
                              ? 'bg-[#141e27] border-emerald-500/40'
                              : 'bg-[#171f2b] border-slate-700/80'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex items-center gap-2 min-w-0">
                              {towerIcon(item.type)}
                              <div className="min-w-0">
                                <div className="font-semibold text-sm text-white leading-tight truncate">
                                  {cfg.name}
                                </div>
                                <div className="text-[11px] font-mono text-slate-400">
                                  {placementLabel} · Limit {cfg.limit} · ${cfg.cost}
                                </div>
                              </div>
                            </div>
                            {owned ? (
                              <span
                                className={`text-[11px] font-mono font-semibold shrink-0 ${
                                  equipped ? 'text-amber-300' : 'text-emerald-400'
                                }`}
                              >
                                {equipped ? 'Equipped' : 'Owned'}
                              </span>
                            ) : (
                              <span className="text-xs font-mono font-semibold text-amber-300 tabular-nums shrink-0">
                                {item.cost.toLocaleString()} CR
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-slate-300 leading-relaxed flex-1">
                            {item.tagline}
                          </p>
                          {!owned && reqMasteries > 0 && (
                            <div
                              className={`text-[11px] font-mono px-2 py-1 rounded border ${
                                meetsMasteryGate
                                  ? 'bg-emerald-500/12 border-emerald-400/45 text-emerald-300'
                                  : 'bg-rose-500/12 border-rose-500/45 text-rose-200'
                              }`}
                            >
                              Mastered Towers Required: {Math.min(curMasteries, reqMasteries)} / {reqMasteries}
                            </div>
                          )}
                          {owned ? (
                            <button
                              onClick={() => handleEquipToggle(item.type)}
                              className={`mt-1 w-full py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                                equipped
                                  ? 'bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/40 text-rose-200'
                                  : loadoutFull
                                  ? 'bg-slate-800 hover:bg-slate-700 border border-slate-600 text-slate-300'
                                  : 'bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/60 text-emerald-200'
                              }`}
                            >
                              {equipped ? 'Unequip' : loadoutFull ? 'Loadout Full (5/5)' : 'Equip'}
                            </button>
                          ) : (
                            <button
                              onClick={() => engineRef.current?.purchaseTower(item.type)}
                              disabled={!canUnlock}
                              className={`mt-1 w-full py-1.5 rounded-md text-xs font-semibold transition-colors ${
                                canUnlock
                                  ? 'bg-amber-500 hover:bg-amber-400 text-slate-950 cursor-pointer'
                                  : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                              }`}
                            >
                              {!meetsMasteryGate
                                ? `Locked · Need ${reqMasteries} Mastered (${curMasteries}/${reqMasteries})`
                                : canAfford
                                ? `Unlock for ${item.cost.toLocaleString()} CR`
                                : `Need ${(item.cost - profile.credits).toLocaleString()} More CR`}
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  {/* Unobtainable Special Towers */}
                  {shopFilter !== 'owned' && UNOBTAINABLE_TOWERS.length > 0 && (
                    <div className="pt-3 border-t border-slate-800/80 space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="text-xs font-mono uppercase tracking-wider text-slate-400">
                          Special &amp; Unobtainable Towers
                        </h3>
                        <span className="text-[11px] font-mono text-rose-300/90">
                          Not purchasable
                        </span>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {UNOBTAINABLE_TOWERS.map((entry) => {
                          const cfg = TOWER_CONFIGS[entry.type];
                          const placementLabel =
                            cfg.placement === 'cliff'
                              ? 'Cliff Only'
                              : cfg.placement === 'water'
                              ? 'Water Only'
                              : cfg.placement === 'both'
                              ? 'Land & Cliff'
                              : 'Land';
                          const isAmber = entry.accent === 'amber';
                          return (
                            <div
                              key={entry.type}
                              className={`p-3.5 rounded-lg border flex flex-col gap-2 opacity-90 ${
                                isAmber
                                  ? 'bg-[#17130e] border-amber-500/35'
                                  : 'bg-[#191014] border-rose-500/35'
                              }`}
                            >
                              <div className="flex items-start justify-between gap-2">
                                <div className="flex items-center gap-2 min-w-0">
                                  {towerIcon(entry.type)}
                                  <div className="min-w-0">
                                    <div className="font-semibold text-sm text-white leading-tight truncate">
                                      {cfg.name}
                                    </div>
                                    <div className="text-[11px] font-mono text-slate-400">
                                      {placementLabel} · Limit {cfg.limit} · ${cfg.cost}
                                    </div>
                                  </div>
                                </div>
                                <span
                                  className={`px-1.5 py-0.5 rounded border font-mono text-[10px] font-semibold shrink-0 ${
                                    isAmber
                                      ? 'bg-amber-500/15 border-amber-400/45 text-amber-200'
                                      : 'bg-rose-500/15 border-rose-400/45 text-rose-200'
                                  }`}
                                >
                                  {entry.badge}
                                </span>
                              </div>
                              <p className="text-xs text-slate-300 leading-relaxed flex-1">
                                {entry.tagline}
                              </p>
                              <div className="w-full py-1.5 px-2.5 rounded-md bg-slate-900/90 border border-slate-700/80 text-center text-[11px] font-mono text-slate-300">
                                {entry.unlockRequirement}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              )}

            {/* TAB: DEPLOY -> SPECIAL EVENTS */}
            {lobbyTab === 'deploy' && deploySubTab === 'events' && (
              <div key="events" className="lobby-tab-enter space-y-5">
                <div className="flex flex-wrap items-end justify-between gap-3">
                  <div>
                    <h2
                      className="text-2xl md:text-3xl font-bold tracking-tight text-white leading-none"
                      style={{ fontFamily: 'var(--font-display)' }}
                    >
                      Special Events
                    </h2>
                    <p className="text-xs text-slate-400 mt-1">
                      Unlisted bio-hazard operations outside the official Challenge ladder · Farm rare fabrication materials
                    </p>
                  </div>
                  <button
                    onClick={() => setLobbyTab('fabrication')}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-sky-500/15 hover:bg-sky-500/25 border border-sky-400/45 text-sky-200 text-xs font-semibold cursor-pointer transition-colors"
                  >
                    <Flame className="w-3.5 h-3.5 text-sky-400" />
                    Open Fabrication Forge
                  </button>
                </div>

                {/* Nightmare Campaign: 4 Sequential Chapters (Unlocks Harvester) */}
                {(() => {
                  const clearedChapters = profile.completedNightmareChapters ?? [];
                  const clearedCount = NIGHTMARE_CHAPTERS.filter((c) => clearedChapters.includes(c.chapter)).length;
                  const harvesterEarned =
                    profile.earnedBadges?.includes(NIGHTMARE_CONQUEROR_BADGE_ID) ||
                    profile.unlockedTowers.includes('harvester');
                  return (
                    <div className="rounded-xl bg-gradient-to-br from-[#1d0b10] via-[#140e12] to-[#0d0e13] border border-rose-500/55 p-5 md:p-6 shadow-xl space-y-4">
                      <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                        <div className="space-y-1.5 max-w-2xl">
                          <div className="flex flex-wrap items-center gap-2.5">
                            <Skull className="w-6 h-6 text-rose-400 shrink-0" />
                            <h3
                              className="text-2xl md:text-3xl font-bold tracking-tight text-white leading-none"
                              style={{ fontFamily: 'var(--font-display)' }}
                            >
                              Nightmare Campaign
                            </h3>
                            <span className="px-2 py-0.5 rounded bg-rose-500/20 border border-rose-400/55 text-rose-200 font-mono text-[10px] font-semibold">
                              4 CHAPTERS · SEQUENTIAL
                            </span>
                            <span className="px-2 py-0.5 rounded bg-amber-500/15 border border-amber-400/45 text-amber-200 font-mono text-[10px] font-semibold">
                              UNLOCKS HARVESTER
                            </span>
                            {harvesterEarned && (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-500/20 border border-emerald-400/60 text-emerald-200 font-mono text-[10px] font-semibold">
                                <Check className="w-3 h-3" />
                                HARVESTER UNLOCKED
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-slate-300 leading-relaxed">
                            Conquer all four Nightmare chapters in order — each operation stacks harsher enemy modifiers and fewer supplies. Clear Chapter IV to claim the <span className="text-amber-200 font-semibold">Harvester</span> tower and the Nightmare Conqueror badge.
                          </p>
                        </div>
                        <div className="shrink-0 min-w-[170px] rounded-lg bg-[#0d0e13]/90 border border-rose-500/35 px-3.5 py-2.5 space-y-1.5">
                          <div className="flex items-center justify-between text-[11px] font-mono">
                            <span className="text-slate-400">Progress</span>
                            <span className="text-rose-200 font-semibold">{clearedCount} / 4 Cleared</span>
                          </div>
                          <div className="h-2 rounded-full bg-slate-900 border border-slate-700/80 overflow-hidden">
                            <div
                              className="h-full bg-gradient-to-r from-rose-500 to-amber-400 transition-all duration-300"
                              style={{ width: `${(clearedCount / 4) * 100}%` }}
                            />
                          </div>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3">
                        {NIGHTMARE_CHAPTERS.map((ch) => {
                          const isCleared = clearedChapters.includes(ch.chapter);
                          const isUnlocked = ch.chapter === 1 || clearedChapters.includes(ch.chapter - 1);
                          const mapName = MAP_DEFINITIONS[ch.mapId]?.name ?? ch.mapId;
                          return (
                            <div
                              key={`nm-ch-${ch.chapter}`}
                              className={`rounded-lg border p-3.5 flex flex-col gap-2.5 transition-colors ${
                                isCleared
                                  ? 'bg-[#101815] border-emerald-500/45'
                                  : isUnlocked
                                  ? 'bg-[#181014] border-rose-500/50'
                                  : 'bg-[#101116] border-slate-800/90 opacity-75'
                              }`}
                            >
                              <div className="flex items-start justify-between gap-2">
                                <div>
                                  <div className="text-[10px] font-mono uppercase tracking-wider text-rose-300/90">
                                    Chapter {ch.roman}
                                  </div>
                                  <div className="text-sm font-bold text-white leading-tight mt-0.5">
                                    {ch.title}
                                  </div>
                                </div>
                                {isCleared ? (
                                  <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-emerald-500/20 border border-emerald-400/50 text-emerald-200 font-mono text-[10px] font-semibold shrink-0">
                                    <Check className="w-3 h-3" />
                                    Cleared
                                  </span>
                                ) : isUnlocked ? (
                                  <span className="px-1.5 py-0.5 rounded bg-rose-500/20 border border-rose-400/50 text-rose-200 font-mono text-[10px] font-semibold shrink-0">
                                    Active
                                  </span>
                                ) : (
                                  <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-slate-800 border border-slate-700 text-slate-400 font-mono text-[10px] font-semibold shrink-0">
                                    <Lock className="w-2.5 h-2.5" />
                                    Locked
                                  </span>
                                )}
                              </div>

                              <p className="text-[11px] text-slate-300 leading-relaxed flex-1">
                                {ch.subtitle}
                              </p>

                              <div className="rounded bg-[#0b0d12]/90 border border-slate-800/90 px-2.5 py-1.5 space-y-1 text-[10px] font-mono">
                                <div className="flex items-center justify-between text-slate-300">
                                  <span>{mapName}</span>
                                  <span className="text-slate-400">{ch.waveCount} Waves</span>
                                </div>
                                <div className="text-rose-300 font-semibold">{ch.modifierName}</div>
                                <div className="text-slate-400 leading-snug">{ch.modifierSummary}</div>
                                <div className="flex items-center justify-between pt-0.5 border-t border-slate-800/80 text-amber-200">
                                  <span>+{ch.rewardCredits.toLocaleString()} CR</span>
                                  {ch.unlocksHarvester ? (
                                    <span className="text-amber-300 font-semibold">+ HARVESTER</span>
                                  ) : (
                                    <span className="text-slate-500">HP {ch.baseHp} · ${ch.startCash}</span>
                                  )}
                                </div>
                              </div>

                              <button
                                onClick={() => engineRef.current?.startNightmareChapter(ch.chapter)}
                                disabled={!isUnlocked}
                                className={`w-full py-1.5 px-3 rounded-md text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors ${
                                  !isUnlocked
                                    ? 'bg-slate-800/90 border border-slate-700 text-slate-500 cursor-not-allowed'
                                    : isCleared
                                    ? 'bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/50 text-emerald-200 cursor-pointer'
                                    : 'bg-rose-600 hover:bg-rose-500 text-white cursor-pointer'
                                }`}
                              >
                                {!isUnlocked ? (
                                  <>
                                    <Lock className="w-3 h-3" />
                                    Clear Ch. {NIGHTMARE_CHAPTERS[ch.chapter - 2]?.roman ?? ch.chapter - 1} First
                                  </>
                                ) : (
                                  <>
                                    <Play className="w-3 h-3 fill-current" />
                                    {isCleared ? `Replay Ch. ${ch.roman}` : `Play Ch. ${ch.roman}`}
                                  </>
                                )}
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })()}

                {/* Featured Special Event: The Detour (Unlocks Meltdown) */}
                <div className="rounded-xl bg-gradient-to-br from-[#23100b] via-[#19110e] to-[#0f1014] border border-orange-500/55 p-5 md:p-6 shadow-xl space-y-5">
                  <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                    <div className="space-y-2 max-w-2xl">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <Flame className="w-6 h-6 text-orange-400 shrink-0" />
                        <h3
                          className="text-3xl font-bold tracking-tight text-white leading-none"
                          style={{ fontFamily: 'var(--font-display)' }}
                        >
                          The Detour
                        </h3>
                        <span className="px-2 py-0.5 rounded bg-orange-500/20 border border-orange-400/55 text-orange-200 font-mono text-[10px] font-semibold">
                          12 WAVES · HOT PLANET
                        </span>
                        <span className="px-2 py-0.5 rounded bg-cyan-500/15 border border-cyan-400/45 text-cyan-200 font-mono text-[10px] font-semibold">
                          UNLOCKS MELTDOWN
                        </span>
                        {profile.earnedBadges?.includes(DETOUR_SURVIVOR_BADGE_ID) && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-500/20 border border-emerald-400/60 text-emerald-200 font-mono text-[10px] font-semibold">
                            <Award className="w-3 h-3 text-emerald-300" />
                            MELTDOWN UNLOCKED
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-slate-200 leading-relaxed">
                        Crash-landed on an uncharted volcanic world with monsters charging down <strong className="text-orange-200">one giant corridor three at a time</strong>.
                        Only your <strong className="text-amber-300">first 3 equipped towers</strong> ({profile.equippedTowers.slice(0, 3).map((t) => TOWER_CONFIGS[t].name).join(', ')}) are available. Maintain <strong className="text-cyan-300">Oxygen</strong> &amp; <strong className="text-orange-300">Thermals</strong> while repairing the shipping vessel to 100% to launch home and unlock <strong className="text-amber-300">MELTDOWN</strong>.
                      </p>
                    </div>

                    <div className="flex flex-col items-stretch sm:items-end gap-2 shrink-0">
                      <button
                        onClick={() => engineRef.current?.startTheDetour()}
                        className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-orange-500 hover:bg-orange-400 text-slate-950 text-sm font-bold cursor-pointer transition-colors shadow-lg"
                      >
                        <Flame className="w-4 h-4" />
                        Launch The Detour
                      </button>
                      <span className="text-[11px] font-mono text-orange-300/90 text-center sm:text-right">
                        Includes Crash Cutscene · +1,200 CR
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 text-xs">
                    <div className="p-3 rounded-lg bg-[#140b08]/90 border border-orange-500/25">
                      <div className="text-[10px] font-mono uppercase tracking-wider text-slate-400 mb-1">
                        Allowed Loadout
                      </div>
                      <div className="font-semibold text-white">First 3 Equipped</div>
                      <div className="text-[11px] text-slate-400 mt-0.5 truncate">
                        {profile.equippedTowers.slice(0, 3).map((t) => TOWER_CONFIGS[t].name).join(', ')}
                      </div>
                    </div>
                    <div className="p-3 rounded-lg bg-[#140b08]/90 border border-cyan-500/30">
                      <div className="text-[10px] font-mono uppercase tracking-wider text-cyan-300/80 mb-1">
                        Survival Systems
                      </div>
                      <div className="font-semibold text-cyan-200">Oxygen &amp; Thermals</div>
                      <div className="text-[11px] text-slate-400 mt-0.5">Refill O₂ &amp; vent heat surges</div>
                    </div>
                    <div className="p-3 rounded-lg bg-[#140b08]/90 border border-rose-500/30">
                      <div className="text-[10px] font-mono uppercase tracking-wider text-rose-300/80 mb-1">
                        Crash Corridor
                      </div>
                      <div className="font-semibold text-rose-200">3 Enemies at Once</div>
                      <div className="text-[11px] text-slate-400 mt-0.5">1 giant breach path + coolant pool</div>
                    </div>
                    <div className="p-3 rounded-lg bg-[#140b08]/90 border border-amber-500/30">
                      <div className="text-[10px] font-mono uppercase tracking-wider text-amber-300/80 mb-1">
                        Event Reward
                      </div>
                      <div className="font-semibold text-amber-200">MELTDOWN Tower</div>
                      <div className="text-[11px] text-slate-400 mt-0.5">Repair ship to 100% &amp; clear boss</div>
                    </div>
                  </div>
                </div>

                {/* Featured Special Event: Project Mire */}
                <div className="rounded-xl bg-gradient-to-br from-[#0c1a15] via-[#0e1513] to-[#0a1216] border border-emerald-500/50 p-5 md:p-6 shadow-xl space-y-5">
                  <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                    <div className="space-y-2 max-w-2xl">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <Droplets className="w-6 h-6 text-emerald-400 shrink-0" />
                        <h3
                          className="text-3xl font-bold tracking-tight text-white leading-none"
                          style={{ fontFamily: 'var(--font-display)' }}
                        >
                          Project Mire
                        </h3>
                        <span className="px-2 py-0.5 rounded bg-emerald-500/20 border border-emerald-400/50 text-emerald-200 font-mono text-[10px] font-semibold">
                          25 WAVES
                        </span>
                        <span className="px-2 py-0.5 rounded bg-cyan-500/15 border border-cyan-400/45 text-cyan-200 font-mono text-[10px] font-semibold">
                          SUBMERSION EVENT
                        </span>
                        {profile.earnedBadges?.includes(MIRE_PURIST_BADGE_ID) && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-amber-500/20 border border-amber-400/60 text-amber-200 font-mono text-[10px] font-semibold">
                            <Award className="w-3 h-3 text-amber-300" />
                            MIRE PURIST BADGE
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-slate-200 leading-relaxed">
                        A failed containment experiment unleashed fast, high-HP radioactive swamp monsters across the canyon.
                        Deploy <strong className="text-white">any towers in your loadout</strong> to survive the flood and collect fabrication drops from fallen bosses — check each material inside the <strong className="text-sky-300">Fabrication Forge</strong> for drop details.
                      </p>
                    </div>

                    <div className="flex flex-col items-stretch sm:items-end gap-2 shrink-0">
                      <button
                        onClick={() => engineRef.current?.startProjectMire()}
                        className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-sm font-bold cursor-pointer transition-colors shadow-lg"
                      >
                        <Waves className="w-4 h-4" />
                        Deploy Project Mire
                      </button>
                      <span className="text-[11px] font-mono text-emerald-300/90 text-center sm:text-right">
                        Desert Insurgent Base · High Cliff Density
                      </span>
                    </div>
                  </div>

                  {/* Key Event Rules */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 text-xs">
                    <div className="p-3 rounded-lg bg-[#080f0d]/90 border border-lime-500/40">
                      <div className="text-[10px] font-mono uppercase tracking-wider text-lime-300/90 mb-1">
                        Completion Reward
                      </div>
                      <div className="font-semibold text-lime-200">
                        {profile.unlockedTowers.includes('marksman') ? 'Marksman Unlocked ✓' : 'Marksman Tower'}
                      </div>
                      <div className="text-[11px] text-slate-400 mt-0.5">Sniper → Laser → Nuclear Sniper</div>
                    </div>
                    <div className="p-3 rounded-lg bg-[#080f0d]/90 border border-cyan-500/30">
                      <div className="text-[10px] font-mono uppercase tracking-wider text-cyan-300/80 mb-1">
                        Wave 18 Hazard
                      </div>
                      <div className="font-semibold text-cyan-200">Full Map Submersion</div>
                      <div className="text-[11px] text-slate-400 mt-0.5">Cliff-only defenses online</div>
                    </div>
                    <div className="p-3 rounded-lg bg-[#080f0d]/90 border border-rose-500/30">
                      <div className="text-[10px] font-mono uppercase tracking-wider text-rose-300/80 mb-1">
                        Boss Threat
                      </div>
                      <div className="font-semibold text-rose-200">Ranged Base Siege</div>
                      <div className="text-[11px] text-slate-400 mt-0.5">Buy Base Shields (Lv.1–3)</div>
                    </div>
                    <div className="p-3 rounded-lg bg-[#080f0d]/90 border border-amber-500/30">
                      <div className="text-[10px] font-mono uppercase tracking-wider text-amber-300/80 mb-1">
                        Hidden Challenge
                      </div>
                      <div className="font-semibold text-amber-200">
                        {profile.earnedBadges?.includes(MIRE_PURIST_BADGE_ID) ? 'Mire Purist Earned ✓' : 'Classified Commendation'}
                      </div>
                      <div className="text-[11px] text-slate-400 mt-0.5">
                        {profile.earnedBadges?.includes(MIRE_PURIST_BADGE_ID)
                          ? 'Recon Sniper solo clear'
                          : 'Rumor: a lone sharpshooter leaves no trace'}
                      </div>
                    </div>
                  </div>

                  {/* Bio-Experiment Enemy Roster */}
                  <div>
                    <div className="text-[11px] font-mono uppercase tracking-wider text-emerald-300/90 mb-2">
                      Hostile Bio-Experiment Specimens
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2">
                      {PROJECT_MIRE_ENEMIES.map((eId) => {
                        const st = ENEMY_STATS[eId];
                        return (
                          <div
                            key={eId}
                            className={`p-2.5 rounded-lg border text-xs ${
                              st.isBoss
                                ? 'bg-rose-950/30 border-rose-500/45'
                                : 'bg-[#080f0d]/85 border-slate-800'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-1 mb-1">
                              <span className={`font-semibold truncate ${st.isBoss ? 'text-rose-200' : 'text-white'}`}>
                                {st.name}
                              </span>
                              {st.isBoss && (
                                <Skull className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                              )}
                            </div>
                            <div className="font-mono text-[10px] text-slate-300 tabular-nums space-y-0.5">
                              <div>HP {st.hp.toLocaleString()} · SPD {st.speed.toFixed(1)}</div>
                              <div className="flex flex-wrap gap-x-2 text-emerald-300/90">
                                {st.radioactiveResist ? <span>Rad Resist</span> : null}
                                {st.canShootBase ? <span className="text-rose-300">Base Siege</span> : null}
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Material Drops Inventory Strip */}
                  <div className="pt-3 border-t border-emerald-500/20 flex flex-wrap items-center justify-between gap-3 text-xs">
                    <div className="flex flex-wrap items-center gap-3 font-mono tabular-nums">
                      <span className="text-slate-400">Your Materials:</span>
                      <span className="text-emerald-300">
                        Mutagen: {profile.materials?.mutagen_core ?? 0}
                      </span>
                      <span className="text-sky-300">
                        Recon Chip: {profile.materials?.recon_chip ?? 0}
                      </span>
                      <span className="text-amber-300">
                        Iron Alloy: {profile.materials?.iron_core ?? 0}
                      </span>
                    </div>
                    <button
                      onClick={() => setLobbyTab('fabrication')}
                      className="text-[11px] font-semibold text-sky-300 hover:text-sky-200 underline underline-offset-2 cursor-pointer"
                    >
                      Inspect sources in Fabrication Forge
                    </button>
                  </div>
                </div>

                {/* Featured Challenge Event: Harbor Leviathan */}
                <div className="rounded-xl bg-gradient-to-br from-[#081524] via-[#0c1420] to-[#0a1a28] border border-sky-500/50 p-5 md:p-6 shadow-xl space-y-4">
                  <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                    <div className="space-y-2 max-w-2xl">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <Waves className="w-6 h-6 text-sky-400 shrink-0" />
                        <h3
                          className="text-3xl font-bold tracking-tight text-white leading-none"
                          style={{ fontFamily: 'var(--font-display)' }}
                        >
                          Harbor Leviathan
                        </h3>
                        <span className="px-2 py-0.5 rounded bg-sky-500/20 border border-sky-400/50 text-sky-200 font-mono text-[10px] font-semibold">
                          10 WAVES
                        </span>
                        <span className="px-2 py-0.5 rounded bg-amber-500/20 border border-amber-400/50 text-amber-200 font-mono text-[10px] font-semibold">
                          CHALLENGE BOSS
                        </span>
                        {profile.earnedBadges?.includes(HARBOR_LEVIATHAN_BADGE_ID) && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-500/20 border border-emerald-400/60 text-emerald-200 font-mono text-[10px] font-semibold">
                            <Award className="w-3 h-3 text-emerald-300" />
                            LEVIATHAN UNLOCKED
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-slate-200 leading-relaxed">
                        Defend the shipping dock and defeat the <strong className="text-sky-300">Abyssal Leviathan</strong> dreadnought boss.
                        Clearing this event permanently unlocks the one-path <strong className="text-amber-300">LEVIATHAN</strong> tower — switchable between{' '}
                        <strong className="text-cyan-300">Water</strong> (freeze &amp; 2× vs fire), <strong className="text-orange-300">Fire</strong> (burn &amp; defense melt), and <strong className="text-slate-200">Metal</strong> (pure DPS) modes.
                      </p>
                    </div>
                    <div className="flex flex-col items-stretch sm:items-end gap-2 shrink-0">
                      <button
                        onClick={() => engineRef.current?.startHarborLeviathan()}
                        className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-sky-500 hover:bg-sky-400 text-slate-950 text-sm font-bold cursor-pointer transition-colors shadow-lg"
                      >
                        <Anchor className="w-4 h-4" />
                        Deploy Harbor Leviathan
                      </button>
                      <span className="text-[11px] font-mono text-sky-300/90 text-center sm:text-right">
                        Harbor Dock · +1,200 CR Clear Bonus
                      </span>
                    </div>
                  </div>
                </div>

                {/* Secret Challenge: The Missing Cave (Void Miner Unlock + Savior Cutscene) */}
                <div className="rounded-xl bg-[#160f1e] border border-fuchsia-500/45 p-4 md:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <Zap className="w-5 h-5 text-fuchsia-400" />
                      <span className="text-lg font-bold text-white">Missing Cave Anomaly</span>
                      <span className="px-2 py-0.5 rounded bg-fuchsia-500/20 border border-fuchsia-400/50 text-fuchsia-200 font-mono text-[10px] font-semibold">
                        NIGHTMARE CH. I · 3× ENEMIES
                      </span>
                      {profile.earnedBadges?.includes(VOID_SAVIOR_BADGE_ID) && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-500/20 border border-emerald-400/60 text-emerald-200 font-mono text-[10px] font-semibold">
                          <Award className="w-3 h-3 text-emerald-300" />
                          VOID MINER UNLOCKED
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-slate-200 leading-relaxed max-w-2xl">
                      Deploy to <strong className="text-amber-200">Nightmare Chapter I</strong> (Desert Outpost) and search the north-east ridge to locate the hidden <strong className="text-fuchsia-300">Missing Cave</strong>.
                      Interact with it to make all enemies <strong className="text-rose-300">3× stronger</strong> — defeat the final boss to witness the <strong className="text-fuchsia-200">Void Miner Savior Cutscene</strong> and unlock <strong className="text-fuchsia-300">VOIDMINER</strong>.
                    </p>
                  </div>
                  <div className="flex flex-col items-stretch sm:items-end gap-2 shrink-0">
                    <button
                      onClick={() => engineRef.current?.startVoidCaveChallenge()}
                      className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-fuchsia-500 hover:bg-fuchsia-400 text-slate-950 text-sm font-bold cursor-pointer transition-colors shadow-lg"
                    >
                      <Radar className="w-4 h-4" />
                      Hunt the Missing Cave
                    </button>
                    <span className="text-[11px] font-mono text-fuchsia-300/90 text-center sm:text-right">
                      Nightmare Chapter I · +1,000 CR &amp; Void Savior Badge
                    </span>
                  </div>
                </div>

                {/* Scrapyard Unlock Callout */}
                <div className="rounded-xl bg-[#18150f] border border-amber-500/40 p-4 md:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <Wrench className="w-5 h-5 text-amber-400" />
                      <span className="text-lg font-bold text-white">Scrapyard Unlock Operation</span>
                      <span className="px-2 py-0.5 rounded bg-amber-500/20 border border-amber-400/50 text-amber-200 font-mono text-[10px] font-semibold">
                        TWO-LANE · TIGHT CLEARANCE
                      </span>
                      {profile.earnedBadges?.includes(SCRAPYARD_ELITE_BADGE_ID) && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-500/20 border border-emerald-400/60 text-emerald-200 font-mono text-[10px] font-semibold">
                          <Award className="w-3 h-3 text-emerald-300" />
                          SCRAPYARD UNLOCKED
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-300">
                      Beat <strong className="text-violet-300">Elite</strong> (or Expert) difficulty on <strong className="text-white">Scrapyard Junction</strong> — a cramped two-lane map with little to no placement clearance — to unlock the one-path <strong className="text-amber-300">SCRAPYARD</strong> vehicle spawner tower.
                    </p>
                  </div>
                  <button
                    onClick={() => {
                      handleSelectTitleMap('scrapyard_yard');
                      handleSelectTitleDiff('elite');
                      setLobbyTab('deploy');
                      setDeploySubTab('operations');
                    }}
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/60 text-amber-200 text-xs font-semibold cursor-pointer shrink-0 transition-colors"
                  >
                    Go to Scrapyard Junction
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Nightmare Campaign Callout (Unlocks Harvester) */}
                <div className="rounded-xl bg-gradient-to-r from-[#1d0b10] via-[#150e13] to-[#0e1015] border border-rose-500/45 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <Skull className="w-4 h-4 text-rose-400 shrink-0" />
                      <span className="text-sm font-bold text-white">Nightmare Campaign · 4 Sequential Chapters</span>
                      <span className="px-2 py-0.5 rounded bg-amber-500/15 border border-amber-400/45 text-amber-200 font-mono text-[10px] font-semibold">
                        UNLOCKS HARVESTER
                      </span>
                    </div>
                    <p className="text-xs text-slate-300">
                      Clear Chapters I → IV in order ({(profile.completedNightmareChapters ?? []).length}/4 cleared) to unlock the <span className="text-amber-200 font-semibold">Harvester</span> tower.
                    </p>
                  </div>
                  <button
                    onClick={() => {
                      setLobbyTab('deploy');
                      setDeploySubTab('events');
                    }}
                    className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-md bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold transition-colors cursor-pointer shrink-0"
                  >
                    Open Nightmare Chapters
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Unobtainable Special Towers Teasers */}
                {UNOBTAINABLE_TOWERS.length > 0 && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {UNOBTAINABLE_TOWERS.map((entry) => {
                    const cfg = TOWER_CONFIGS[entry.type];
                    const isAmber = entry.accent === 'amber';
                    return (
                      <div
                        key={`challenge-locked-${entry.type}`}
                        className={`rounded-xl border p-4 flex flex-col gap-2 opacity-90 ${
                          isAmber
                            ? 'bg-[#17130e] border-amber-500/35'
                            : 'bg-[#191014] border-rose-500/35'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            {towerIcon(entry.type)}
                            <span className="text-base font-bold text-white">{cfg.name}</span>
                          </div>
                          <span
                            className={`px-2 py-0.5 rounded border font-mono text-[10px] font-semibold ${
                              isAmber
                                ? 'bg-amber-500/15 border-amber-400/45 text-amber-200'
                                : 'bg-rose-500/15 border-rose-400/45 text-rose-200'
                            }`}
                          >
                            UNOBTAINABLE
                          </span>
                        </div>
                        <div className="text-xs font-semibold text-slate-200">
                          {entry.badge} · {entry.unlockTitle}
                        </div>
                        <p className="text-xs text-slate-400 leading-relaxed">
                          {entry.unlockRequirement}
                        </p>
                      </div>
                    );
                  })}
                </div>
                )}
              </div>
            )}

            {/* TAB: MASTERY -> TOWER MASTERY */}
            {lobbyTab === 'mastery' && masterySubTab === 'mastery' && (() => {
              const selectedM: TowerType = MASTERY_TOWER_ORDER.includes(profile.selectedMasteryTower)
                ? profile.selectedMasteryTower
                : 'ranger';
              const def = TOWER_MASTERY_DEFS[selectedM];
              const mCfg = TOWER_CONFIGS[selectedM];
              const mUnlocked = profile.unlockedTowers.includes(selectedM);
              const mTier = getUnlockedMasteryTier(profile, selectedM);
              const mDisabled = isMasteryDisabled(profile, selectedM);
              const mDmg = Math.round(profile.towerDamageDealt?.[selectedM] ?? 0);
              const mKills = Math.round(profile.towerKills?.[selectedM] ?? 0);
              const activeDmgPct = getMasteryDamageBonusPct(profile, selectedM);
              const activeRngPct = getMasteryRangeBonusPct(profile, selectedM);
              const activeIncPct = getMasteryIncomeBonusPct(profile, selectedM);
              const activeSpdPct = getMasterySpawnRateBonusPct(profile, selectedM);
              const activeHpPct = getMasteryUnitHpBonusPct(profile, selectedM);
              const activeBurst = getMasteryBurstBonus(profile, selectedM);
              const liveCount = MASTERY_TOWER_ORDER.filter((tt) => TOWER_MASTERY_DEFS[tt].passiveStatus === 'live').length;

              const t1Parts: string[] = [];
              if (def.t1DmgPct > 0) t1Parts.push(`+${def.t1DmgPct}% Damage`);
              if ((def.t1IncomePct ?? 0) > 0) t1Parts.push(`+${def.t1IncomePct}% Income`);
              if ((def.t1UnitHpPct ?? 0) > 0) t1Parts.push(`+${def.t1UnitHpPct}% Unit HP`);

              const t2Parts: string[] = [];
              if (def.t2DmgPct > 0) t2Parts.push(`+${def.t2DmgPct}% Damage`);
              if (def.t2RangePct > 0) t2Parts.push(`+${def.t2RangePct}% Range`);
              if ((def.t2IncomePct ?? 0) > 0) t2Parts.push(`+${def.t2IncomePct}% Income`);
              if ((def.t2UnitHpPct ?? 0) > 0) t2Parts.push(`+${def.t2UnitHpPct}% Unit HP`);
              if ((def.t2SpawnRatePct ?? 0) > 0) t2Parts.push(`+${def.t2SpawnRatePct}% Spawnrate`);

              const t3Parts: string[] = [];
              if ((def.t3RangeBonusPct ?? 0) > 0) t3Parts.push(`+${def.t3RangeBonusPct}% Range`);
              if ((def.t3IncomePct ?? 0) > 0) t3Parts.push(`+${def.t3IncomePct}% Income`);
              if ((def.t3SpawnRatePct ?? 0) > 0) t3Parts.push(`+${def.t3SpawnRatePct}% Spawnrate`);
              if ((def.t3BurstBonus ?? 0) > 0) t3Parts.push(`+${def.t3BurstBonus} Burst`);

              const activeParts: string[] = [];
              if (activeDmgPct > 0) activeParts.push(`+${activeDmgPct}% DMG`);
              if (activeRngPct > 0) activeParts.push(`+${activeRngPct}% RNG`);
              if (activeIncPct > 0) activeParts.push(`+${activeIncPct}% INC`);
              if (activeSpdPct > 0) activeParts.push(`+${activeSpdPct}% SPAWNRATE`);
              if (activeHpPct > 0) activeParts.push(`+${activeHpPct}% UNIT HP`);
              if (activeBurst > 0) activeParts.push(`+${activeBurst} BURST`);
              if (!mDisabled && mTier >= 3 && def.passiveStatus === 'live') activeParts.push(def.passiveName);

              const tiers = [
                {
                  tier: 1,
                  title: 'Mastery I — Operator',
                  bonusLabel: t1Parts.join(' · ') || 'Rank I Bonus',
                  desc: `Permanent ${t1Parts.join(' & ')} bonus for ${mCfg.name}.`,
                  reqDmg: def.t1ReqDmg,
                  reqKills: 0,
                  credits: def.t1Credits,
                  status: 'live' as const,
                },
                {
                  tier: 2,
                  title: 'Mastery II — Veteran',
                  bonusLabel: t2Parts.join(' · ') || 'Rank II Bonus',
                  desc: `Upgrades total Mastery bonus to ${t2Parts.join(' & ')}.`,
                  reqDmg: def.t2ReqDmg,
                  reqKills: def.t2ReqKills,
                  credits: def.t2Credits,
                  status: 'live' as const,
                },
                {
                  tier: 3,
                  title: `Mastery III — ${def.passiveName}`,
                  bonusLabel:
                    def.passiveStatus === 'live'
                      ? t3Parts.length > 0
                        ? t3Parts.join(' · ')
                        : 'Unique Passive LIVE'
                      : 'Pending Design',
                  desc: def.passiveDesc,
                  reqDmg: def.t3ReqDmg,
                  reqKills: def.t3ReqKills,
                  credits: def.t3Credits,
                  status: def.passiveStatus,
                },
              ];

              return (
                <div key="mastery" className="lobby-tab-enter space-y-4">
                  <div className="flex flex-wrap items-end justify-between gap-3">
                    <div>
                      <h2
                        className="text-2xl md:text-3xl font-bold tracking-tight text-white leading-none"
                        style={{ fontFamily: 'var(--font-display)' }}
                      >
                        Tower Mastery
                      </h2>
                      <p className="text-xs text-slate-400 mt-1">
                        Rank I boosts Damage · Rank II boosts Damage &amp; Range · Rank III unlocks a unique Special Passive ({liveCount}/{MASTERY_TOWER_ORDER.length} passives tuned so far)
                      </p>
                    </div>
                    <div className="text-xs font-mono text-amber-300 tabular-nums">
                      Credits: {profile.credits.toLocaleString()} CR
                    </div>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                    {/* Left: Tower Mastery Roster */}
                    <div className="lg:col-span-4 max-h-[54vh] overflow-y-auto pr-1 space-y-1.5">
                      {MASTERY_TOWER_ORDER.map((tType) => {
                        const tCfg = TOWER_CONFIGS[tType];
                        const tDef = TOWER_MASTERY_DEFS[tType];
                        const rank = getUnlockedMasteryTier(profile, tType);
                        const tDisabled = isMasteryDisabled(profile, tType);
                        const isSel = selectedM === tType;
                        const owned = profile.unlockedTowers.includes(tType);
                        return (
                          <button
                            key={tType}
                            onClick={() => engineRef.current?.selectMasteryTower(tType)}
                            className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-lg border text-left transition-colors cursor-pointer ${
                              isSel
                                ? 'bg-amber-500/15 border-amber-400/70 text-white'
                                : 'bg-[#0c1118] border-slate-800 hover:border-slate-700 text-slate-200'
                            }`}
                          >
                            <div className="flex items-center gap-2 min-w-0">
                              {towerIcon(tType)}
                              <div className="min-w-0">
                                <div className="text-xs font-bold truncate flex items-center gap-1.5">
                                  <span>{tCfg.name}</span>
                                  {!owned && <Lock className="w-3 h-3 text-slate-500 shrink-0" />}
                                </div>
                                <div className="text-[10px] font-mono text-slate-400">
                                  {tDef.passiveStatus === 'live' ? (
                                    <span className="text-emerald-400">Passive Live</span>
                                  ) : (
                                    <span>T1–T2 Live · T3 Next</span>
                                  )}
                                </div>
                              </div>
                            </div>
                            <div className="flex items-center gap-1 shrink-0">
                              {rank > 0 && tDisabled && (
                                <span className="text-[9px] font-mono font-bold text-rose-400 mr-0.5">OFF</span>
                              )}
                              {[1, 2, 3].map((s) => (
                                <Star
                                  key={s}
                                  className={`w-3.5 h-3.5 ${
                                    rank >= s
                                      ? tDisabled
                                        ? 'text-slate-500 fill-slate-500/40'
                                        : 'text-amber-400 fill-amber-400'
                                      : 'text-slate-700'
                                  }`}
                                />
                              ))}
                            </div>
                          </button>
                        );
                      })}
                    </div>

                    {/* Right: Selected Tower Mastery Panel */}
                    <div className="lg:col-span-8 space-y-3">
                      <div className="p-4 rounded-xl bg-[#0c1118] border border-slate-800 flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <div className="p-2.5 rounded-lg bg-[#161e2a] border border-slate-700">
                            {towerIcon(selectedM)}
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <h3
                                className="text-xl font-bold text-white leading-none"
                                style={{ fontFamily: 'var(--font-display)' }}
                              >
                                {mCfg.name}
                              </h3>
                              <span className="text-[11px] font-mono font-bold text-amber-300">
                                RANK {mTier}/3
                              </span>
                              {mUnlocked && mTier > 0 && (
                                <button
                                  onClick={() => engineRef.current?.toggleMasteryEnabled(selectedM)}
                                  className={`px-2 py-0.5 rounded border text-[10px] font-mono font-bold uppercase cursor-pointer transition-colors ${
                                    mDisabled
                                      ? 'bg-rose-500/15 border-rose-400/60 text-rose-300 hover:bg-rose-500/25'
                                      : 'bg-emerald-500/15 border-emerald-400/60 text-emerald-300 hover:bg-emerald-500/25'
                                  }`}
                                >
                                  {mDisabled ? 'Disabled · Enable' : 'Enabled · Disable'}
                                </button>
                              )}
                            </div>
                            <div className="text-xs text-slate-400 mt-1">
                              {mUnlocked ? (
                                mTier > 0 ? (
                                  mDisabled ? (
                                    <span className="text-rose-300">
                                      Mastery disabled — bonuses &amp; passive turned off
                                    </span>
                                  ) : (
                                    <span className="text-emerald-300">
                                      Active: {activeParts.join(' · ')}
                                    </span>
                                  )
                                ) : (
                                  'No Mastery unlocked yet'
                                )
                              ) : (
                                'Unlock this tower first to purchase Mastery ranks'
                              )}
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-4 text-xs font-mono tabular-nums">
                          <div>
                            <div className="text-[10px] text-slate-400 uppercase">Damage</div>
                            <div className="text-white font-semibold">{mDmg.toLocaleString()}</div>
                          </div>
                          <div>
                            <div className="text-[10px] text-slate-400 uppercase">Kills</div>
                            <div className="text-white font-semibold">{mKills.toLocaleString()}</div>
                          </div>
                        </div>
                      </div>

                      <div className="space-y-2.5">
                        {tiers.map((row) => {
                          const unlockedRank = mTier >= row.tier;
                          const isNext = mTier + 1 === row.tier;
                          const dmgPct = Math.min(100, Math.round((mDmg / Math.max(1, row.reqDmg)) * 100));
                          const killPct = row.reqKills > 0 ? Math.min(100, Math.round((mKills / row.reqKills) * 100)) : 100;
                          const meetsReqs = mDmg >= row.reqDmg && (row.reqKills <= 0 || mKills >= row.reqKills);
                          const canAfford = profile.credits >= row.credits;
                          const canBuy = mUnlocked && isNext && row.status === 'live' && meetsReqs && canAfford;

                          return (
                            <div
                              key={row.tier}
                              className={`p-4 rounded-xl border ${
                                unlockedRank
                                  ? 'bg-emerald-950/20 border-emerald-500/45'
                                  : isNext
                                  ? 'bg-[#101620] border-amber-500/40'
                                  : 'bg-[#0b1017] border-slate-800/90 opacity-85'
                              }`}
                            >
                              <div className="flex flex-wrap items-start justify-between gap-3">
                                <div className="space-y-1 flex-1 min-w-[200px]">
                                  <div className="flex items-center gap-2">
                                    <Star
                                      className={`w-4 h-4 shrink-0 ${
                                        unlockedRank
                                          ? 'text-emerald-400 fill-emerald-400'
                                          : isNext
                                          ? 'text-amber-400'
                                          : 'text-slate-600'
                                      }`}
                                    />
                                    <span className="text-sm font-bold text-white">{row.title}</span>
                                    <span
                                      className={`text-[10px] font-mono font-bold px-1.5 py-0.5 rounded border ${
                                        row.status === 'pending'
                                          ? 'bg-slate-900 border-slate-700 text-slate-400'
                                          : unlockedRank
                                          ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                                          : 'bg-amber-500/15 border-amber-500/40 text-amber-300'
                                      }`}
                                    >
                                      {row.bonusLabel}
                                    </span>
                                  </div>
                                  <p className="text-xs text-slate-400">{row.desc}</p>
                                </div>

                                <div className="shrink-0">
                                  {unlockedRank ? (
                                    <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-500/15 border border-emerald-500/40 text-emerald-300 text-xs font-bold">
                                      <Check className="w-3.5 h-3.5" />
                                      UNLOCKED
                                    </span>
                                  ) : row.status === 'pending' ? (
                                    <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-slate-400 text-xs font-semibold">
                                      Next Up
                                    </span>
                                  ) : (
                                    <button
                                      disabled={!canBuy}
                                      onClick={() => engineRef.current?.unlockMasteryTier(selectedM)}
                                      className={`px-3.5 py-1.5 rounded-lg border text-xs font-bold transition-colors ${
                                        canBuy
                                          ? 'bg-amber-500 hover:bg-amber-400 border-amber-300 text-slate-950 cursor-pointer'
                                          : 'bg-[#0b1016] border-slate-800 text-slate-500 cursor-not-allowed'
                                      }`}
                                    >
                                      {!mUnlocked
                                        ? 'Tower Locked'
                                        : !isNext
                                        ? `Requires Rank ${row.tier - 1}`
                                        : !meetsReqs
                                        ? 'Finish Milestones'
                                        : `Unlock · ${row.credits.toLocaleString()} CR`}
                                    </button>
                                  )}
                                </div>
                              </div>

                              {/* Milestone Bars */}
                              {!unlockedRank && row.status === 'live' && (
                                <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-3 text-[11px] font-mono tabular-nums">
                                  <div>
                                    <div className="flex justify-between text-slate-400 mb-1">
                                      <span>Damage Dealt</span>
                                      <span className={mDmg >= row.reqDmg ? 'text-emerald-300' : 'text-slate-200'}>
                                        {Math.min(mDmg, row.reqDmg).toLocaleString()} / {row.reqDmg.toLocaleString()}
                                      </span>
                                    </div>
                                    <div className="h-1.5 rounded bg-slate-900 overflow-hidden">
                                      <div
                                        className={`h-full ${mDmg >= row.reqDmg ? 'bg-emerald-400' : 'bg-amber-400'}`}
                                        style={{ width: `${dmgPct}%` }}
                                      />
                                    </div>
                                  </div>
                                  {row.reqKills > 0 && (
                                    <div>
                                      <div className="flex justify-between text-slate-400 mb-1">
                                        <span>Eliminations</span>
                                        <span className={mKills >= row.reqKills ? 'text-emerald-300' : 'text-slate-200'}>
                                          {Math.min(mKills, row.reqKills)} / {row.reqKills}
                                        </span>
                                      </div>
                                      <div className="h-1.5 rounded bg-slate-900 overflow-hidden">
                                        <div
                                          className={`h-full ${mKills >= row.reqKills ? 'bg-emerald-400' : 'bg-sky-400'}`}
                                          style={{ width: `${killPct}%` }}
                                        />
                                      </div>
                                    </div>
                                  )}
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })()}

            {/* TAB: COMMANDER PROFILE */}
            {lobbyTab === 'profile' && (
              <div key="profile" className="lobby-tab-enter space-y-4">
                <div className="p-4 rounded-lg bg-[#0c1118] border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <label className="block text-[11px] font-mono tracking-wider text-slate-400 mb-1.5">
                      Commander Callsign
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        value={nameDraft}
                        maxLength={22}
                        onChange={(e) => setNameDraft(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') handleSaveName();
                        }}
                        className="flex-1 min-w-0 px-3 py-1.5 rounded-md bg-[#171f2b] border border-slate-700 text-sm text-white focus:outline-none focus:border-amber-400"
                      />
                      <button
                        onClick={handleSaveName}
                        className="px-3.5 py-1.5 rounded-md bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-semibold cursor-pointer"
                      >
                        Save
                      </button>
                    </div>
                  </div>
                  <div className="sm:w-52 shrink-0">
                    <div className="flex items-center justify-between text-xs mb-1 tabular-nums">
                      <span className="font-semibold text-white">Level {levelInfo.level}</span>
                      <span className="font-mono text-sky-300">
                        {levelInfo.currentXp} / {levelInfo.nextLevelXp} XP
                      </span>
                    </div>
                    <div className="w-full h-2 bg-slate-800 rounded-sm overflow-hidden">
                      <div
                        className="h-full bg-sky-400 transition-all duration-200"
                        style={{
                          width: `${Math.min(100, levelInfo.progress * 100)}%`,
                        }}
                      />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 tabular-nums">
                  <div className="p-3.5 rounded-lg bg-[#171f2b] border border-slate-800">
                    <div className="text-[11px] text-slate-400 mb-1">Games Played</div>
                    <div className="text-2xl font-mono font-bold text-white">{profile.stats.gamesPlayed}</div>
                  </div>
                  <div className="p-3.5 rounded-lg bg-[#171f2b] border border-slate-800">
                    <div className="text-[11px] text-slate-400 mb-1">Victories</div>
                    <div className="text-2xl font-mono font-bold text-emerald-300">{profile.stats.victories}</div>
                  </div>
                  <div className="p-3.5 rounded-lg bg-[#171f2b] border border-slate-800">
                    <div className="text-[11px] text-slate-400 mb-1">Waves Cleared</div>
                    <div className="text-2xl font-mono font-bold text-sky-300">{profile.stats.wavesCleared}</div>
                  </div>
                  <div className="p-3.5 rounded-lg bg-[#171f2b] border border-slate-800">
                    <div className="text-[11px] text-slate-400 mb-1">Eliminations</div>
                    <div className="text-2xl font-mono font-bold text-amber-300">{profile.stats.totalKills.toLocaleString()}</div>
                  </div>
                  <div className="p-3 rounded-lg bg-[#171f2b] border border-slate-800">
                    <div className="text-[11px] text-slate-400 mb-0.5">Bosses Slain</div>
                    <div className="text-xl font-mono font-bold text-rose-300">{profile.stats.bossKills}</div>
                  </div>
                  <div className="p-3 rounded-lg bg-[#171f2b] border border-slate-800">
                    <div className="text-[11px] text-slate-400 mb-0.5">Elite Wins</div>
                    <div className="text-xl font-mono font-bold text-violet-300">{profile.stats.eliteVictories}</div>
                  </div>
                  <div className="p-3 rounded-lg bg-[#171f2b] border border-slate-800">
                    <div className="text-[11px] text-slate-400 mb-0.5">Expert Wins</div>
                    <div className="text-xl font-mono font-bold text-red-400">{profile.stats.expertVictories}</div>
                  </div>
                  <div className="p-3 rounded-lg bg-[#171f2b] border border-slate-800">
                    <div className="text-[11px] text-slate-400 mb-0.5">Upgrades Built</div>
                    <div className="text-xl font-mono font-bold text-cyan-300">{profile.stats.totalUpgrades}</div>
                  </div>
                </div>

                {/* Daily Missions (24h Reset) */}
                <div className="pt-1">
                  <div className="flex items-center justify-between mb-2">
                    <div className="inline-flex items-center gap-1.5 text-[11px] font-mono tracking-wider text-sky-400/95">
                      <Clock className="w-3.5 h-3.5" />
                      Daily Missions
                    </div>
                    <span className="text-[11px] font-mono text-slate-400 tabular-nums">
                      Resets in {formatResetCountdown(profile.dailyResetAt)}
                    </span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    {(profile.dailyMissions ?? []).map((m) => {
                      const clamped = Math.min(m.progress, m.goal);
                      const pct = Math.min(100, (clamped / Math.max(1, m.goal)) * 100);
                      const ready = !m.claimed && m.progress >= m.goal;
                      return (
                        <div
                          key={m.id}
                          className={`p-3 rounded-lg border flex flex-col gap-1.5 ${
                            m.claimed
                              ? 'bg-[#121c22] border-emerald-500/35'
                              : ready
                              ? 'bg-sky-500/12 border-sky-400/75'
                              : 'bg-[#171f2b] border-slate-800'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <div className="text-xs font-semibold text-white truncate">{m.title}</div>
                              <div className="text-[11px] text-slate-400 leading-snug">{m.description}</div>
                            </div>
                          </div>
                          <div className="flex items-center justify-between text-[10px] font-mono tabular-nums mt-0.5">
                            <span className={m.claimed ? 'text-emerald-400' : 'text-amber-300'}>
                              +{m.rewardCredits} CR
                            </span>
                            <span className={m.claimed ? 'text-emerald-400' : 'text-sky-300'}>
                              +{m.rewardXp} XP
                            </span>
                          </div>
                          <div className="flex items-center gap-2 mt-auto pt-0.5">
                            <div className="flex-1 h-1.5 bg-slate-800 rounded-sm overflow-hidden">
                              <div
                                className={`h-full transition-all duration-200 ${
                                  m.claimed ? 'bg-emerald-400' : ready ? 'bg-sky-400' : 'bg-amber-400'
                                }`}
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                            {m.claimed ? (
                              <span className="inline-flex items-center gap-0.5 text-[10px] font-mono font-semibold text-emerald-400 shrink-0">
                                <Check className="w-3 h-3" />
                                Done
                              </span>
                            ) : ready ? (
                              <button
                                onClick={() => engineRef.current?.claimDailyMission(m.id)}
                                className="px-2 py-0.5 rounded bg-sky-400 hover:bg-sky-300 text-slate-950 text-[10px] font-semibold cursor-pointer shrink-0"
                              >
                                Claim
                              </button>
                            ) : (
                              <span className="text-[10px] font-mono text-slate-400 shrink-0 tabular-nums">
                                {clamped}/{m.goal}
                              </span>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Commander Achievements */}
                <div className="pt-1">
                  <div className="flex items-center justify-between mb-2">
                    <div className="inline-flex items-center gap-1.5 text-[11px] font-mono tracking-wider text-amber-400/90">
                      <Trophy className="w-3.5 h-3.5" />
                      Commander Achievements
                    </div>
                    <span className="text-[11px] font-mono text-slate-400 tabular-nums">
                      {profile.claimedAchievements.length} / {ACHIEVEMENTS.length} Claimed
                    </span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-72 overflow-y-auto pr-1">
                    {ACHIEVEMENTS.map((ach) => {
                      const val = ach.getValue(profile);
                      const clamped = Math.min(val, ach.goal);
                      const pct = Math.min(100, (clamped / Math.max(1, ach.goal)) * 100);
                      const claimed = profile.claimedAchievements.includes(ach.id);
                      const ready = !claimed && val >= ach.goal;
                      return (
                        <div
                          key={ach.id}
                          className={`p-3 rounded-lg border flex flex-col gap-1.5 ${
                            claimed
                              ? 'bg-[#121c22] border-emerald-500/35'
                              : ready
                              ? 'bg-amber-500/10 border-amber-400/70'
                              : 'bg-[#171f2b] border-slate-800'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <div className="text-xs font-semibold text-white truncate">{ach.title}</div>
                              <div className="text-[11px] text-slate-400 leading-snug">{ach.description}</div>
                            </div>
                            <span
                              className={`text-[11px] font-mono font-semibold shrink-0 tabular-nums ${
                                claimed ? 'text-emerald-400' : 'text-amber-300'
                              }`}
                            >
                              +{ach.reward} CR
                            </span>
                          </div>
                          <div className="flex items-center gap-2 mt-auto pt-1">
                            <div className="flex-1 h-1.5 bg-slate-800 rounded-sm overflow-hidden">
                              <div
                                className={`h-full transition-all duration-200 ${
                                  claimed ? 'bg-emerald-400' : ready ? 'bg-amber-400' : 'bg-sky-400'
                                }`}
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                            {claimed ? (
                              <span className="inline-flex items-center gap-1 text-[10px] font-mono font-semibold text-emerald-400 shrink-0">
                                <Check className="w-3 h-3" />
                                Claimed
                              </span>
                            ) : ready ? (
                              <button
                                onClick={() => engineRef.current?.claimAchievement(ach.id)}
                                className="px-2 py-0.5 rounded bg-amber-500 hover:bg-amber-400 text-slate-950 text-[10px] font-semibold cursor-pointer shrink-0 tabular-nums"
                              >
                                Claim +{ach.reward}
                              </button>
                            ) : (
                              <span className="text-[10px] font-mono text-slate-400 shrink-0 tabular-nums">
                                {clamped}/{ach.goal}
                              </span>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Controls Customization / Keybinds */}
                <div className="pt-2 border-t border-slate-800/80">
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                    <div className="inline-flex items-center gap-1.5 text-[11px] font-mono tracking-wider text-amber-300/95">
                      <Keyboard className="w-3.5 h-3.5" />
                      Controls &amp; Hotkeys
                    </div>
                    <button
                      onClick={() => {
                        setRebindingTarget(null);
                        engineRef.current?.resetKeybinds();
                      }}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#171f2b] hover:bg-slate-700 border border-slate-700 text-[11px] font-medium text-slate-300 cursor-pointer"
                    >
                      <RotateCcw className="w-3 h-3" />
                      Reset Defaults
                    </button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                    {TOWER_LIST.map((tType) => {
                      const listening = rebindingTarget === tType;
                      const keyLabel = formatKeyCode(activeKeybinds.towers[tType]);
                      return (
                        <div
                          key={`bind-${tType}`}
                          className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg bg-[#0c1118] border border-slate-800"
                        >
                          <span className="inline-flex items-center gap-1.5 text-xs text-slate-200 truncate">
                            {towerIcon(tType)}
                            <span className="truncate">{TOWER_CONFIGS[tType].name}</span>
                          </span>
                          <button
                            onClick={() => setRebindingTarget(listening ? null : tType)}
                            className={`px-2.5 py-1 rounded font-mono text-[11px] font-bold border transition-colors cursor-pointer shrink-0 ${
                              listening
                                ? 'bg-amber-500/25 border-amber-400 text-amber-200 animate-pulse'
                                : 'bg-[#171f2b] border-slate-600 text-slate-100 hover:border-amber-400'
                            }`}
                          >
                            {listening ? 'Press Key...' : keyLabel}
                          </button>
                        </div>
                      );
                    })}
                    <div className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg bg-[#141010] border border-orange-500/35">
                      <span className="inline-flex items-center gap-1.5 text-xs text-orange-200 truncate">
                        <Plane className="w-3.5 h-3.5 text-orange-400 shrink-0" />
                        <span className="truncate">Commander Airstrike</span>
                      </span>
                      <button
                        onClick={() =>
                          setRebindingTarget(rebindingTarget === 'airstrike' ? null : 'airstrike')
                        }
                        className={`px-2.5 py-1 rounded font-mono text-[11px] font-bold border transition-colors cursor-pointer shrink-0 ${
                          rebindingTarget === 'airstrike'
                            ? 'bg-orange-500/25 border-orange-400 text-orange-100 animate-pulse'
                            : 'bg-[#171f2b] border-orange-500/50 text-orange-200 hover:border-orange-300'
                        }`}
                      >
                        {rebindingTarget === 'airstrike'
                          ? 'Press Key...'
                          : formatKeyCode(activeKeybinds.airstrike)}
                      </button>
                    </div>
                  </div>
                  <p className="text-[11px] text-slate-400 mt-1.5">
                    Click any hotkey button and press a new key to rebind (duplicates automatically swap; press Esc to cancel).
                  </p>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-800/80">
                  <div className="flex flex-col gap-0.5 text-xs text-slate-400">
                    <span>
                      Active Balance:{' '}
                      <span className="font-mono font-semibold text-amber-300">
                        {profile.credits.toLocaleString()} CR
                      </span>
                    </span>
                    <span className="text-[11px] text-slate-500">
                      Progress saved locally in browser
                    </span>
                  </div>
                  <button
                    onClick={() => setShowResetConfirm(true)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-rose-600/20 hover:bg-rose-600/35 border border-rose-500/70 text-rose-200 hover:text-white text-xs font-semibold transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Delete / Reset Profile
                  </button>
                </div>
              </div>
            )}
                </div>
              </div>
            </div>
          )}

          {/* Delete / Reset Profile Confirmation Modal */}
          {showResetConfirm && (
            <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/70 p-4 pointer-events-auto">
              <div className="w-full max-w-md rounded-xl bg-[#111720] border border-rose-500/60 p-5 shadow-2xl">
                <div className="flex items-start gap-3 mb-4">
                  <div className="p-2 rounded-lg bg-rose-500/15 border border-rose-500/40 shrink-0">
                    <AlertTriangle className="w-5 h-5 text-rose-400" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-white mb-1.5">
                      Delete / Reset Profile
                    </h3>
                    <p className="text-xs text-slate-300 leading-relaxed">
                      Are you sure you want to delete your profile? This will permanently reset your Credits, XP, Career Stats, Unlocked Towers, Loadout, and Tier 6 Challenges.
                    </p>
                  </div>
                </div>
                <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-800/80">
                  <button
                    onClick={() => setShowResetConfirm(false)}
                    className="px-3.5 py-1.5 rounded-md bg-[#171f2b] hover:bg-slate-700 border border-slate-600 text-slate-200 text-xs font-semibold transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={() => {
                      engineRef.current?.resetProfile();
                      setLoadoutNotice('');
                      setRebindingTarget(null);
                      setShowResetConfirm(false);
                    }}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-md bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Confirm Delete
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Enemy Intel Codex Modal */}
          {showCodex && (
            <div
              className="fixed inset-0 z-40 flex items-center justify-center bg-[#0d1117]/80 p-4"
              onClick={() => setShowCodex(false)}
            >
              <div
                className="w-full max-w-4xl max-h-[86vh] flex flex-col bg-[#111720] border border-slate-700 rounded-xl shadow-2xl overflow-hidden"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="flex items-start justify-between gap-4 px-6 py-4 border-b border-slate-800">
                  <div>
                    <p className="text-[11px] font-mono tracking-wider text-sky-400">
                      Tactical Dossier
                    </p>
                    <h2
                      className="text-3xl font-bold text-white leading-tight"
                      style={{ fontFamily: 'var(--font-display)' }}
                    >
                      Enemy Intel Codex
                    </h2>
                  </div>
                  <button
                    onClick={() => setShowCodex(false)}
                    className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
                    aria-label="Close Enemy Intel"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                {/* Active Difficulty & Faction Lore Banner + Faction Tabs */}
                <div className="px-6 py-3.5 bg-[#0e141d] border-b border-slate-800 flex flex-col gap-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-2">
                      {DIFFICULTY_LIST.map((id) => {
                        const d = DIFFICULTY_DEFINITIONS[id];
                        const selected = codexTab === id;
                        const isActiveOp = titleDiff === id;
                        return (
                          <button
                            key={id}
                            onClick={() => setCodexTab(id)}
                            className={`px-3 py-1.5 rounded-md border text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                              selected
                                ? id === 'expert'
                                  ? 'bg-red-600/25 border-red-500 text-red-100'
                                  : id === 'elite'
                                  ? 'bg-violet-500/25 border-violet-400 text-violet-100'
                                  : id === 'intermediate'
                                  ? 'bg-rose-500/20 border-rose-400 text-rose-100'
                                  : 'bg-amber-500/20 border-amber-400 text-amber-100'
                                : 'bg-[#171f2b] border-slate-700 text-slate-400 hover:text-slate-200'
                            }`}
                          >
                            {d.name}: {d.faction}
                            {isActiveOp ? ' (Selected)' : ''}
                          </button>
                        );
                      })}
                    </div>
                    <span className="text-xs font-mono text-slate-400 tabular-nums">
                      {codexDiffDef.maxWaves} Waves
                    </span>
                  </div>
                  <p
                    className={`pl-3 border-l-2 text-xs text-slate-300 leading-relaxed italic ${
                      codexTab === 'expert'
                        ? 'border-red-500'
                        : codexTab === 'elite'
                        ? 'border-violet-400'
                        : codexTab === 'intermediate'
                        ? 'border-rose-400'
                        : 'border-amber-400'
                    }`}
                  >
                    &ldquo;{codexDiffDef.lore}&rdquo;
                  </p>
                </div>

                <div className="p-5 overflow-y-auto grid grid-cols-1 md:grid-cols-2 gap-3.5">
                  {codexEnemies.map((type) => {
                    const e = ENEMY_STATS[type];
                    const accentText = e.isBoss
                      ? 'text-rose-400'
                      : type === 'emp_drone'
                      ? 'text-sky-400'
                      : e.flying
                      ? 'text-cyan-300'
                      : e.hidden
                      ? 'text-purple-300'
                      : e.armor >= 35
                      ? 'text-amber-300'
                      : 'text-slate-300';
                    const cardBorder = e.isBoss
                      ? 'border-rose-500/50'
                      : type === 'emp_drone'
                      ? 'border-sky-500/45'
                      : type === 'pmc_exomech' || type === 'pmc_apc'
                      ? 'border-amber-500/45'
                      : 'border-slate-700/80';

                    return (
                      <div
                        key={type}
                        className={`bg-[#171f2b] border ${cardBorder} rounded-lg p-4 flex flex-col gap-2.5`}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <div className="flex items-center gap-2">
                              <h3
                                className="text-xl font-bold text-white leading-none"
                                style={{ fontFamily: 'var(--font-display)' }}
                              >
                                {e.name}
                              </h3>
                              <span className={`text-[11px] font-mono ${accentText}`}>
                                W{e.firstWave}+
                              </span>
                            </div>
                            <div className="text-xs text-slate-400 mt-0.5">
                              {e.role}
                              {e.hidden ? ' · Hidden' : ''}
                              {e.flying ? ' · Flying' : ''}
                              {e.empPulse ? ' · EMP Pulse' : ''}
                              {e.burstResist ? ' · Burst Resist' : ''}
                            </div>
                          </div>
                          <span className="text-xs font-mono text-emerald-300 tabular-nums">
                            +${e.reward}
                          </span>
                        </div>

                        <div className="grid grid-cols-4 gap-2 py-2 border-y border-slate-800/90 text-center tabular-nums">
                          <div>
                            <div className="text-[10px] text-slate-400">HP</div>
                            <div className="text-xs font-mono font-semibold text-white">{e.hp}</div>
                          </div>
                          <div>
                            <div className="text-[10px] text-slate-400">Armor</div>
                            <div className="text-xs font-mono font-semibold text-sky-300">{e.armor}</div>
                          </div>
                          <div>
                            <div className="text-[10px] text-slate-400">Speed</div>
                            <div className="text-xs font-mono font-semibold text-white">{e.speed.toFixed(1)}</div>
                          </div>
                          <div>
                            <div className="text-[10px] text-slate-400">HQ Dmg</div>
                            <div className="text-xs font-mono font-semibold text-rose-300">{e.baseDamage}</div>
                          </div>
                        </div>

                        <p className="text-xs text-slate-300 leading-relaxed">{e.ability}</p>

                        <div className="flex items-center justify-between text-[11px] text-slate-400 font-mono tabular-nums mt-auto pt-1">
                          <span>
                            {e.canShootUnits
                              ? `Attack: ${e.shootDamage} dmg · ${e.shootRange.toFixed(1)} rng`
                              : 'Attack: Collision only'}
                          </span>
                          <span>{e.flying ? 'Airborne' : 'Ground'}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* Tower Comparison Modal */}
          {showCompare && (
            <TowerCompareModal
              onClose={() => setShowCompare(false)}
              renderIcon={(t) => towerIcon(t)}
            />
          )}
        </div>
      )}

      {/* Playing HUD */}
      {snap && snap.phase === 'playing' && (
        <>
          {/* Subtle Commander Drone HUD Overlay */}
          {!snap.ac130?.active && !snap.saviorCutscene?.active && !snap.detour?.cutsceneActive && (
          <div className="pointer-events-none absolute inset-0 z-[5]">
            {/* Center reticle */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-10 h-10 opacity-40">
              <span className="absolute top-1/2 left-0 w-2.5 h-px bg-cyan-300/80 -translate-y-1/2" />
              <span className="absolute top-1/2 right-0 w-2.5 h-px bg-cyan-300/80 -translate-y-1/2" />
              <span className="absolute left-1/2 top-0 h-2.5 w-px bg-cyan-300/80 -translate-x-1/2" />
              <span className="absolute left-1/2 bottom-0 h-2.5 w-px bg-cyan-300/80 -translate-x-1/2" />
              <span className="absolute top-1/2 left-1/2 w-1 h-1 -translate-x-1/2 -translate-y-1/2 border border-cyan-300/70" />
            </div>

            {/* Subtle frame brackets */}
            <div className="absolute top-[68px] left-5 w-5 h-5 border-t border-l border-cyan-300/30" />
            <div className="absolute top-[68px] right-5 w-5 h-5 border-t border-r border-cyan-300/30" />
            <div className="absolute bottom-5 left-5 w-5 h-5 border-b border-l border-cyan-300/30" />
            <div className="absolute bottom-5 right-5 w-5 h-5 border-b border-r border-cyan-300/30" />

            {/* Quiet drone telemetry readout */}
            <div className="hidden md:flex items-center gap-3 absolute bottom-5 left-7 text-[10px] font-mono tracking-wider text-cyan-200/70 tabular-nums">
              <span>ALT {snap.drone.y.toFixed(0)}m</span>
              <span>X {snap.drone.x.toFixed(1)}</span>
              <span>Z {snap.drone.z.toFixed(1)}</span>
              <span>HDG {String(snap.drone.yawDeg).padStart(3, '0')}°</span>
            </div>
          </div>
          )}

          {/* Top Command Bar */}
          <header className={`${snap.ac130?.active || snap.saviorCutscene?.active || snap.detour?.cutsceneActive ? 'hidden ' : ''}hud-slide-down absolute top-2 sm:top-3 left-2 sm:left-3 right-2 sm:right-3 z-10 flex flex-wrap sm:flex-nowrap items-center justify-between gap-2 sm:gap-3 px-2.5 sm:px-4 py-1.5 sm:py-2 bg-[#111720]/94 border border-slate-700/80 rounded-lg shadow-lg pointer-events-auto`}>
            {/* Brand + Wave & Core Stats */}
            <div className="flex items-center gap-3 sm:gap-5 min-w-0">
              <span
                className="hidden sm:inline text-2xl font-bold tracking-tight text-white whitespace-nowrap shrink-0 leading-none"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                Vanguard TD
              </span>

              <div className="flex items-center gap-2.5 sm:gap-4 text-xs sm:text-sm tabular-nums whitespace-nowrap">
                <div className="flex items-center gap-1.5 sm:gap-2">
                  <span className="text-slate-400 text-[10px] sm:text-xs">Wave</span>
                  <span className="font-mono font-semibold text-white">
                    {snap.wave} / {snap.maxWaves}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <Heart className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                  <span className="font-mono font-semibold text-rose-200">{snap.baseHp}</span>
                  <div className="hidden sm:block w-16 h-1.5 bg-slate-800 rounded-sm overflow-hidden">
                    <div
                      className="h-full bg-rose-500 transition-all duration-150"
                      style={{ width: `${hpRatio * 100}%` }}
                    />
                  </div>
                </div>

                <div className="relative flex items-center gap-1">
                  <DollarSign className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  <span className="font-mono font-semibold text-emerald-300">{snap.cash}</span>
                  {skipToast && (
                    <span
                      key={skipToast.id}
                      className="skip-bonus-pop pointer-events-none absolute left-0 top-full mt-1.5 z-30 px-2 py-0.5 rounded bg-emerald-950/95 border border-emerald-400/70 text-emerald-300 font-mono text-[11px] font-bold whitespace-nowrap shadow-lg"
                    >
                      +${skipToast.amount} Skip Bonus!
                    </span>
                  )}
                  {matToast && (
                    <span
                      key={matToast.id}
                      className="skip-bonus-pop pointer-events-none absolute left-0 top-full mt-8 z-30 px-2.5 py-0.5 rounded bg-sky-950/95 border border-sky-400/75 text-sky-200 font-mono text-[11px] font-bold whitespace-nowrap shadow-lg"
                    >
                      {matToast.label} Recovered!
                    </span>
                  )}
                </div>

                {snap.waveActive && (
                  <span className="hidden md:inline text-xs text-slate-400">
                    {snap.enemiesRemaining} hostiles
                  </span>
                )}
              </div>
            </div>

            {/* Locked Map & Difficulty/Sandbox Label + Wave / Speed / Audio / Menu Controls */}
            <div className="flex items-center gap-2 shrink-0">
              <span className="hidden lg:inline text-xs font-medium text-slate-400 pr-2 border-r border-slate-700/80 whitespace-nowrap shrink-0">
                {currentMap.name} ·{' '}
                {snap.isSandbox ? (
                  <span className="text-cyan-300">Sandbox</span>
                ) : (
                  <span
                    className={
                      snap.difficulty === 'expert'
                        ? 'text-red-400'
                        : snap.difficulty === 'elite'
                        ? 'text-violet-300'
                        : snap.difficulty === 'intermediate'
                        ? 'text-rose-300'
                        : 'text-amber-300'
                    }
                  >
                    {currentDiff.name}
                  </span>
                )}
                {(snap.modifierBonusPct ?? 0) > 0 && !snap.isSandbox && !snap.activeChallenge && (
                  <span className="ml-2 px-1.5 py-0.5 rounded bg-amber-500/20 border border-amber-400/50 text-amber-200 font-mono text-[10px]">
                    +{snap.modifierBonusPct}% Mods
                  </span>
                )}
              </span>

              {!snap.isSandbox && !snap.waveActive && snap.wave < snap.maxWaves && (
                <button
                  onClick={() => engineRef.current?.sendNextWave()}
                  disabled={snap.paused}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md font-semibold text-xs transition-colors whitespace-nowrap shrink-0 tabular-nums ${
                    snap.paused
                      ? 'bg-slate-700/60 text-slate-400 cursor-not-allowed'
                      : 'bg-amber-500 hover:bg-amber-400 text-slate-950 cursor-pointer'
                  }`}
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  {snap.wave === 0
                    ? `Start (${Math.ceil(snap.waveCountdown)}s)`
                    : `Next Wave in ${Math.max(1, Math.ceil(snap.waveCountdown))}...`}
                </button>
              )}

              {snap.wave < snap.maxWaves && (
                <div className="flex items-center gap-1.5">
                  {snap.waveActive && (
                    <button
                      onClick={() => engineRef.current?.skipWave()}
                      disabled={!snap.canSkipWave || snap.paused}
                      className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border text-xs font-semibold transition-colors whitespace-nowrap shrink-0 tabular-nums ${
                        snap.canSkipWave && !snap.paused
                          ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200 hover:bg-emerald-500/30 cursor-pointer'
                          : 'bg-[#151b24] border-slate-800 text-slate-500 cursor-not-allowed'
                      }`}
                      title={`Immediately send the next wave for +$${snap.nextSkipBonus} Skip Bonus (10s cooldown)`}
                    >
                      <SkipForward className="w-3.5 h-3.5" />
                      {snap.canSkipWave ? `Skip (+$${snap.nextSkipBonus})` : `Skip (${Math.ceil(snap.skipCooldown)}s)`}
                    </button>
                  )}

                  <button
                    onClick={() => engineRef.current?.toggleAutoSkip()}
                    className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      snap.autoSkip
                        ? 'bg-sky-500/25 border-sky-400 text-sky-100'
                        : 'bg-[#171f2b] border-slate-700 text-slate-400 hover:text-slate-100 hover:border-slate-500'
                    }`}
                    title={`Automatically skip waves when ready (+$${snap.nextSkipBonus} Skip Bonus)`}
                  >
                    Auto-Skip {snap.autoSkip ? 'ON' : 'OFF'}
                  </button>
                </div>
              )}

              <button
                onClick={() => engineRef.current?.togglePause()}
                className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  snap.paused
                    ? 'bg-amber-500/25 border-amber-400 text-amber-200 hover:bg-amber-500/35'
                    : 'bg-[#171f2b] border-slate-700 text-slate-200 hover:border-slate-500'
                }`}
                title="Pause / Resume Battle (P)"
              >
                {snap.paused ? <Play className="w-3.5 h-3.5 fill-current" /> : <Pause className="w-3.5 h-3.5" />}
                <span className="hidden sm:inline">{snap.paused ? 'Resume' : 'Pause'}</span>
                <span className="hidden sm:inline font-mono text-[10px] opacity-75">P</span>
              </button>

              <button
                onClick={() => engineRef.current?.toggleSpeed()}
                className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border text-xs font-mono font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  snap.speed === 2
                    ? 'bg-amber-500/20 border-amber-400 text-amber-300'
                    : 'bg-[#171f2b] border-slate-700 text-slate-200 hover:border-slate-500'
                }`}
                title="Toggle Game Speed"
              >
                <FastForward className="w-3.5 h-3.5" />
                {snap.speed}x
              </button>

              <button
                onClick={() => engineRef.current?.restartCurrentMatch()}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border bg-[#171f2b] border-slate-700 text-slate-200 hover:text-white hover:border-amber-400/70 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
                title="Quick Restart (Replay current map & difficulty)"
              >
                <RotateCcw className="w-3.5 h-3.5 text-amber-300" />
                <span className="hidden md:inline">Restart</span>
              </button>

              <button
                onClick={() => engineRef.current?.toggleMusicMute()}
                className={`p-1.5 rounded-md border transition-colors cursor-pointer ${
                  snap.musicMuted
                    ? 'bg-[#171f2b] border-slate-700 text-slate-500 hover:text-slate-200'
                    : 'bg-sky-500/15 border-sky-500/50 text-sky-300 hover:bg-sky-500/25'
                }`}
                title={snap.musicMuted ? 'Unmute Soundtrack' : `Mute Soundtrack (${snap.musicTrack ?? 'command'})`}
              >
                {snap.musicMuted ? <Music2 className="w-4 h-4" /> : <Music className="w-4 h-4" />}
              </button>

              <button
                onClick={() => engineRef.current?.toggleMute()}
                className="p-1.5 rounded-md bg-[#171f2b] border border-slate-700 text-slate-300 hover:text-white hover:border-slate-500 transition-colors cursor-pointer"
                title={snap.muted ? 'Unmute Audio' : 'Mute Audio'}
              >
                {snap.muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
              </button>

              <button
                onClick={handleReturnToMenu}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md bg-[#171f2b] border border-slate-700 text-slate-300 hover:text-white hover:border-slate-500 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0"
                title="Return to Main Menu"
              >
                <Home className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Menu</span>
              </button>
            </div>
          </header>

          {/* Non-blocking Tactical Pause Banner (allows panning & tower inspection) */}
          {snap.paused && (
            <div className="hud-slide-down absolute top-[62px] left-1/2 -translate-x-1/2 z-10 flex items-center gap-3 px-4 py-1.5 rounded-lg bg-[#111720]/95 border border-amber-400/75 shadow-xl pointer-events-auto">
              <div className="flex items-center gap-2 text-xs">
                <Pause className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                <span className="font-mono font-bold tracking-wider text-amber-300">PAUSED</span>
                <span className="hidden sm:inline text-slate-300">
                  · Pan camera or click towers to inspect
                </span>
              </div>
              <button
                onClick={() => engineRef.current?.setPaused(false)}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-amber-500 hover:bg-amber-400 text-slate-950 text-[11px] font-semibold transition-colors cursor-pointer"
              >
                <Play className="w-3 h-3 fill-current" />
                Resume
              </button>
            </div>
          )}

          {/* Active Challenge Modifier HUD Badge */}
          {snap.activeChallenge && (
            <div className="hud-slide-down absolute top-[60px] left-3 z-10 flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#191114]/95 border border-rose-500/60 shadow-lg pointer-events-none">
              <ShieldAlert className="w-3.5 h-3.5 text-rose-400 shrink-0" />
              <div className="text-xs leading-tight">
                <span className="font-semibold text-amber-200">{snap.activeChallenge.name}</span>
                <span className="text-slate-400 mx-1.5">·</span>
                <span className="font-semibold text-rose-300">{snap.activeChallenge.modifierName}</span>
                <span className="text-rose-200/80 text-[11px] ml-1.5 hidden sm:inline">
                  ({snap.activeChallenge.modifierSummary})
                </span>
              </div>
            </div>
          )}

          {/* Active Nightmare Chapter HUD Badge */}
          {snap.activeNightmareChapter && (
            <div className="hud-slide-down absolute top-[60px] left-3 z-10 flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#1c0c12]/95 border border-rose-500/70 shadow-lg pointer-events-none">
              <Skull className="w-3.5 h-3.5 text-rose-400 shrink-0" />
              <div className="text-xs leading-tight">
                <span className="font-semibold text-rose-200">
                  Nightmare Ch. {snap.activeNightmareChapter.roman}/4
                </span>
                <span className="text-slate-400 mx-1.5">·</span>
                <span className="font-semibold text-white">{snap.activeNightmareChapter.title}</span>
                <span className="text-slate-400 mx-1.5">·</span>
                <span className="font-semibold text-amber-300">
                  {snap.activeNightmareChapter.modifierName}
                </span>
                <span className="text-rose-200/80 text-[11px] ml-1.5 hidden md:inline">
                  ({snap.activeNightmareChapter.modifierSummary})
                </span>
              </div>
            </div>
          )}

          {/* Project Mire Flood Status & Base Shield Upgrade HUD */}
          {snap.isProjectMire && (
            <div className="hud-slide-down absolute top-[60px] left-3 z-10 flex flex-wrap items-center gap-2 px-3 py-1.5 rounded-lg bg-[#0c1714]/95 border border-emerald-500/55 shadow-lg pointer-events-auto">
              <div className="flex items-center gap-1.5 text-xs">
                {snap.isSubmerged ? (
                  <>
                    <Waves className="w-3.5 h-3.5 text-cyan-300 animate-pulse shrink-0" />
                    <span className="font-mono font-bold text-cyan-300">
                      SUBMERGED · SPAWNERS OFFLINE · SUPPLY TRUCK = LAND
                    </span>
                  </>
                ) : (
                  <>
                    <Droplets className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    <span className="font-semibold text-emerald-200">Project Mire</span>
                    <span className="text-slate-400 font-mono text-[11px]">
                      · Flood Wave {snap.floodWave ?? 18}
                    </span>
                  </>
                )}
              </div>

              <button
                onClick={() => engineRef.current?.upgradeBaseDefense()}
                disabled={
                  (snap.baseDefenseLevel ?? 0) >= (snap.baseDefenseMaxLevel ?? 3) ||
                  snap.cash < (snap.baseDefenseCost ?? 1200)
                }
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded border text-[11px] font-mono font-semibold transition-colors tabular-nums ${
                  (snap.baseDefenseLevel ?? 0) >= (snap.baseDefenseMaxLevel ?? 3)
                    ? 'bg-sky-500/20 border-sky-400/60 text-sky-200 cursor-default'
                    : snap.cash >= (snap.baseDefenseCost ?? 1200)
                    ? 'bg-sky-500/25 hover:bg-sky-500/35 border-sky-400 text-sky-100 cursor-pointer'
                    : 'bg-[#121922] border-slate-700 text-slate-400 cursor-not-allowed'
                }`}
                title="Upgrade Base Shielding to reduce ranged acid bombardment damage and add +80 Max Base HP"
              >
                <Shield className="w-3 h-3" />
                {(snap.baseDefenseLevel ?? 0) >= (snap.baseDefenseMaxLevel ?? 3)
                  ? `Base Shield MAX (-75%)`
                  : `Base Shield Lv.${snap.baseDefenseLevel ?? 0}/${snap.baseDefenseMaxLevel ?? 3} ($${(snap.baseDefenseCost ?? 1200).toLocaleString()})`}
              </button>

              {profile.earnedBadges?.includes(MIRE_PURIST_BADGE_ID) && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded border text-[10px] font-mono font-semibold bg-amber-500/15 border-amber-400/50 text-amber-200">
                  <Award className="w-3 h-3" />
                  Mire Purist Earned
                </span>
              )}
            </div>
          )}

          {/* Sandbox Controls Bar */}
          {snap.isSandbox && (
            <div className="hud-slide-down absolute top-[60px] left-3 z-10 flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#0c131c]/95 border border-cyan-500/50 shadow-lg pointer-events-auto">
              <FlaskConical className="w-3.5 h-3.5 text-cyan-300 mr-0.5" />
              <span className="text-[11px] font-mono text-cyan-300 mr-1 hidden sm:inline">SANDBOX</span>
              <button
                onClick={() => engineRef.current?.addSandboxCash(10000)}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/50 text-emerald-200 text-xs font-mono font-semibold cursor-pointer"
              >
                <Plus className="w-3 h-3" />
                $10k
              </button>
              <button
                onClick={() => engineRef.current?.spawnSandboxWave()}
                disabled={snap.wave >= snap.maxWaves}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/50 text-amber-200 text-xs font-semibold cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
              >
                <Play className="w-3 h-3 fill-current" />
                {snap.wave >= snap.maxWaves ? 'Max Wave' : `Spawn W${snap.wave + 1}`}
              </button>
              <button
                onClick={() => engineRef.current?.toggleSandboxTier6()}
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded border text-xs font-mono font-semibold cursor-pointer transition-colors ${
                  snap.sandboxAllowTier6
                    ? 'bg-amber-500/25 border-amber-400 text-amber-200'
                    : 'bg-slate-800 border-slate-600 text-slate-400 hover:text-slate-200'
                }`}
                title="Allow testing Tier 6 APEX upgrades freely in Sandbox Mode"
              >
                <Crown className="w-3 h-3" />
                T6 {snap.sandboxAllowTier6 ? 'ON' : 'OFF'}
              </button>
              <button
                onClick={() => engineRef.current?.resetMatch()}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 border border-slate-600 text-slate-200 text-xs font-medium cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
                Reset
              </button>
            </div>
          )}

          {/* Subtle active wave or airstrike targeting alert */}
          {snap.airstrike.targeting ? (
            <div className="pointer-events-none absolute top-[62px] left-1/2 -translate-x-1/2 z-10 px-3.5 py-1 rounded-md bg-orange-950/95 border border-orange-400 text-orange-200 text-xs font-semibold tracking-wide shadow whitespace-nowrap">
              AIRSTRIKE TARGETING · Click battlefield to drop carpet explosives · Right-Click / Esc to cancel
            </div>
          ) : (
            snap.waveNote && !snap.bossScanner?.active && (
              <div className="pointer-events-none absolute top-[62px] left-1/2 -translate-x-1/2 z-10 px-3 py-1 rounded-md bg-[#111720]/90 border border-amber-500/50 text-amber-300 text-xs font-medium tracking-wide shadow">
                {snap.waveNote}
              </div>
            )
          )}

          {/* Glitching Drone Optics Boss Scanner Overlay */}
          {snap.bossScanner?.active && (
            <div className="pointer-events-none absolute top-[62px] left-1/2 -translate-x-1/2 z-10 w-[min(460px,92vw)] overflow-hidden rounded-lg border border-rose-500/75 bg-[#0d1117]/92 shadow-[0_0_24px_rgba(244,63,94,0.28)]">
              <div className="drone-scanlines pointer-events-none absolute inset-0 opacity-70" />
              <div className="relative px-3.5 py-2 drone-glitch">
                <div className="flex items-center justify-between gap-2 text-[10px] font-mono uppercase tracking-wider mb-1">
                  <span className="inline-flex items-center gap-1.5 text-rose-400 font-semibold">
                    <AlertTriangle className="w-3 h-3 animate-pulse" />
                    Drone Optics · Signal Interference
                  </span>
                  <span className="text-sky-300/90 tabular-nums">
                    ARMOR {snap.bossScanner.armor}
                  </span>
                </div>
                <div className="flex items-baseline justify-between gap-2 mb-1.5">
                  <span
                    className={`text-lg font-bold tracking-wide leading-none uppercase ${
                      snap.bossScanner.isSiegeTitan ? 'text-rose-200' : 'text-amber-200'
                    }`}
                    style={{ fontFamily: 'var(--font-display)' }}
                  >
                    {snap.bossScanner.name}
                  </span>
                  <span className="font-mono text-xs font-semibold text-white tabular-nums">
                    {snap.bossScanner.hp.toLocaleString()} / {snap.bossScanner.maxHp.toLocaleString()}
                  </span>
                </div>
                <div className="h-2.5 w-full rounded-sm bg-slate-900/95 border border-rose-500/40 overflow-hidden">
                  <div
                    className={`h-full transition-all duration-100 ${
                      snap.bossScanner.isSiegeTitan
                        ? 'bg-gradient-to-r from-rose-600 via-rose-400 to-orange-400'
                        : 'bg-gradient-to-r from-red-600 via-rose-500 to-amber-400'
                    }`}
                    style={{
                      width: `${Math.max(0, Math.min(100, (snap.bossScanner.hp / Math.max(1, snap.bossScanner.maxHp)) * 100))}%`,
                    }}
                  />
                </div>
              </div>
            </div>
          )}

          {/* Tower Inspector Panel (right edge, clear of center battlefield) */}
          {sel && !snap.ac130?.active && !snap.saviorCutscene?.active && !snap.detour?.cutsceneActive && (
            <aside
              key={sel.id}
              className={`inspector-slide-in absolute bottom-20 left-2 right-2 md:left-auto md:bottom-24 md:right-3 z-10 md:w-80 max-h-[48vh] md:max-h-[calc(100vh-130px)] overflow-y-auto bg-[#111720]/96 border rounded-xl shadow-2xl p-3 sm:p-4 pointer-events-auto ${
                sel.isTier6 ? 'border-amber-400/80' : 'border-slate-700/90'
              }`}
            >
              <div className="flex items-start justify-between gap-2 mb-2.5">
                <div>
                  <div className="flex items-center gap-2">
                    {towerIcon(sel.type)}
                    <h2
                      className="text-xl font-bold text-white leading-none"
                      style={{ fontFamily: 'var(--font-display)' }}
                    >
                      {sel.name}
                    </h2>
                    <span className={`text-xs font-mono tabular-nums ${sel.isTier6 ? 'text-amber-300 font-bold' : 'text-amber-400'}`}>
                      {sel.isTier6 ? 'T6 APEX' : sel.isOnePath ? `Lv.${sel.topTier}/5` : `${sel.topTier}-${sel.bottomTier}`}
                    </span>
                  </div>
                  <div className="text-xs text-slate-400 mt-1">
                    {sel.branchLabel} · {sel.hiddenDetection ? 'Hidden OK' : 'No Hidden'} ·{' '}
                    {sel.flyingDetection ? 'Hits Air' : 'Ground Only'}
                  </div>
                  {sel.synergies?.map((syn) => (
                    <div
                      key={syn.label}
                      className={`mt-1 text-[10px] font-mono ${syn.active ? 'font-bold text-emerald-300' : 'text-slate-500'}`}
                    >
                      {syn.active ? 'Synergy active' : 'Pairs with'} · {syn.label}
                    </div>
                  ))}
                  {(sel.masteryTier ?? 0) > 0 && (
                    <div className="mt-1 inline-flex items-center gap-1 text-[10px] font-mono font-bold text-amber-300">
                      <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                      <span>
                        M{sel.masteryTier}
                        {(sel.masteryDmgBonusPct ?? 0) > 0 ? ` · +${sel.masteryDmgBonusPct}% DMG` : ''}
                        {(sel.masteryRangeBonusPct ?? 0) > 0 ? ` · +${sel.masteryRangeBonusPct}% RNG` : ''}
                        {(sel.masteryIncomeBonusPct ?? 0) > 0 ? ` · +${sel.masteryIncomeBonusPct}% INC` : ''}
                        {(sel.masterySpawnRateBonusPct ?? 0) > 0 ? ` · +${sel.masterySpawnRateBonusPct}% SPD` : ''}
                        {(sel.masteryUnitHpBonusPct ?? 0) > 0 ? ` · +${sel.masteryUnitHpBonusPct}% HP` : ''}
                        {(sel.masteryBurstBonus ?? 0) > 0 ? ` · +${sel.masteryBurstBonus} BURST` : ''}
                        {sel.masteryPassiveName ? ` · ${sel.masteryPassiveName}` : ''}
                      </span>
                    </div>
                  )}
                </div>
                <button
                  onClick={() => engineRef.current?.clearSelection()}
                  className="p-1 text-slate-400 hover:text-white cursor-pointer"
                  aria-label="Close inspector"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div
                key={`${sel.id}-${sel.topTier}-${sel.bottomTier}-${sel.isTier6 ? 'apex' : 'std'}-${sel.gunslingerWeapon ?? ''}`}
                className="inspector-update-flash"
              >
                {(sel.topTier > 0 || sel.bottomTier > 0 || sel.isTier6) && (
                  <div className="upgrade-banner-flash pointer-events-none mb-2 px-2.5 py-1 rounded bg-amber-500/18 border border-amber-400/45 flex items-center justify-between text-[10px] font-mono font-bold text-amber-200">
                    <span>{sel.isTier6 ? 'APEX TIER 6 ONLINE' : sel.isOnePath ? `UPGRADED · LV.${sel.topTier}/5` : `UPGRADED · ${sel.topTier}-${sel.bottomTier}`}</span>
                    <span className="text-emerald-300">READY</span>
                  </div>
                )}
              {/* Quick numeric stats */}
              <div className="grid grid-cols-4 gap-2 py-2 border-y border-slate-800 text-center tabular-nums mb-3">
                <div>
                  <div className="text-[10px] text-slate-400">Dmg</div>
                  <div className="text-xs font-mono font-semibold text-white">{sel.damage}</div>
                </div>
                <div>
                  <div className="text-[10px] text-slate-400">
                    {sel.type === 'barracks' || sel.type === 'pmc_base' ? 'Squad' : 'ROF'}
                  </div>
                  <div className="text-xs font-mono font-semibold text-white">
                    {sel.type === 'barracks' || sel.type === 'pmc_base' ? `${sel.fireRate}x` : `${sel.fireRate.toFixed(1)}/s`}
                  </div>
                </div>
                <div>
                  <div className="text-[10px] text-slate-400">Range</div>
                  <div className="text-xs font-mono font-semibold text-white">{sel.range.toFixed(1)}</div>
                </div>
                <div>
                  <div className="text-[10px] text-slate-400">Kills</div>
                  <div className="text-xs font-mono font-semibold text-amber-300">{sel.kills}</div>
                </div>
              </div>

              {/* Elite / Expert Structure HP Bar */}
              {(snap.difficulty === 'elite' || snap.difficulty === 'expert') && !snap.isSandbox && sel.maxHp && sel.maxHp > 0 && (
                <div className="mb-3">
                  <div className="flex items-center justify-between text-[11px] mb-1 tabular-nums">
                    <span className="inline-flex items-center gap-1 text-slate-400">
                      <Heart className="w-3 h-3 text-rose-400" />
                      Structure HP
                    </span>
                    <span
                      className={`font-mono font-semibold ${
                        sel.killImmune
                          ? 'text-amber-300'
                          : (sel.hp ?? sel.maxHp) / sel.maxHp > 0.55
                          ? 'text-emerald-300'
                          : (sel.hp ?? sel.maxHp) / sel.maxHp > 0.28
                          ? 'text-amber-300'
                          : 'text-rose-400'
                      }`}
                    >
                      {sel.killImmune ? 'IMMUNE' : `${Math.max(0, sel.hp ?? sel.maxHp)} / ${sel.maxHp}`}
                    </span>
                  </div>
                  <div className="w-full h-1.5 bg-slate-800 rounded-sm overflow-hidden">
                    <div
                      className={`h-full transition-all duration-150 ${
                        sel.killImmune
                          ? 'bg-gradient-to-r from-amber-400 to-rose-400'
                          : (sel.hp ?? sel.maxHp) / sel.maxHp > 0.55
                          ? 'bg-emerald-500'
                          : (sel.hp ?? sel.maxHp) / sel.maxHp > 0.28
                          ? 'bg-amber-500'
                          : 'bg-rose-500'
                      }`}
                      style={{
                        width: sel.killImmune
                          ? '100%'
                          : `${Math.max(0, Math.min(100, ((sel.hp ?? sel.maxHp) / sel.maxHp) * 100))}%`,
                      }}
                    />
                  </div>
                </div>
              )}

              {/* Ranger, Recon Sniper, Engineer, Mortar Team, AA Gunner, Gunslinger, Assassin, Supply Truck & Gunboat Magazine / Fuel & Reload Bar */}
              {(sel.type === 'ranger' ||
                sel.type === 'recon_sniper' ||
                sel.type === 'engineer' ||
                sel.type === 'mortar' ||
                sel.type === 'aa_gunner' ||
                sel.type === 'gunslinger' ||
                sel.type === 'assassin' ||
                sel.type === 'supply_truck' ||
                sel.type === 'jtac' ||
                sel.type === 'drone_operator' ||
                sel.type === 'cobalt_9' ||
                sel.type === 'gunboat') &&
                sel.maxAmmo > 0 && (
                <div className="mb-3">
                  <div className="flex items-center justify-between text-xs mb-1 tabular-nums">
                    <span className="text-slate-400">
                      {sel.type === 'gunboat' && sel.bottomTier >= 3
                        ? sel.reloading
                          ? 'Refueling'
                          : 'Fuel'
                        : sel.reloading
                        ? 'Reloading'
                        : 'Magazine'}
                    </span>
                    <span className="font-mono text-amber-300">
                      {sel.reloading
                        ? `${Math.round(sel.reloadProgress * 100)}%`
                        : `${sel.ammo} / ${sel.maxAmmo}`}
                    </span>
                  </div>
                  <div className="w-full h-1.5 bg-slate-800 rounded-sm overflow-hidden">
                    <div
                      className={`h-full transition-all duration-100 ${
                        sel.reloading
                          ? 'bg-amber-400'
                          : sel.type === 'gunboat' && sel.bottomTier >= 3
                          ? 'bg-orange-400'
                          : 'bg-emerald-400'
                      }`}
                      style={{
                        width: `${
                          sel.reloading
                            ? sel.reloadProgress * 100
                            : (sel.ammo / Math.max(1, sel.maxAmmo)) * 100
                        }%`,
                      }}
                    />
                  </div>
                </div>
              )}

              {/* Engineer Sentry / Repair Drone / Thermite Status */}
              {sel.type === 'engineer' && (sel.topTier >= 3 || sel.bottomTier >= 3) && (
                <div className="mb-3 space-y-1 text-xs tabular-nums">
                  {(sel.maxSentries ?? 0) > 0 && (
                    <>
                      <div className="flex justify-between">
                        <span className="text-slate-400">Active Sentries</span>
                        <span className="font-mono text-yellow-300">
                          {sel.activeSentries ?? 0} / {sel.maxSentries}
                        </span>
                      </div>
                      {(sel.activeSentries ?? 0) < (sel.maxSentries ?? 0) && (
                        <div className="flex justify-between">
                          <span className="text-slate-400">Next Sentry</span>
                          <span className="font-mono text-white">{(sel.sentryTimer ?? 0).toFixed(1)}s</span>
                        </div>
                      )}
                    </>
                  )}
                  {sel.hasRepairDrone && (
                    <>
                      <div className="flex justify-between">
                        <span className="text-emerald-300">Repair Drone</span>
                        <span className="font-mono text-emerald-300">Active</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-orange-300">Next Thermite</span>
                        <span className="font-mono text-orange-300">{(sel.thermiteTimer ?? 0).toFixed(1)}s</span>
                      </div>
                    </>
                  )}
                  {(sel.reloadAuraBonus ?? 0) > 0 && (
                    <div className="flex justify-between">
                      <span className="text-sky-300">Reload Aura</span>
                      <span className="font-mono text-sky-300">+{Math.round((sel.reloadAuraBonus ?? 0) * 100)}%</span>
                    </div>
                  )}
                </div>
              )}
              {sel.type === 'engineer' && sel.hasTeslaDome && (
                <div className="mb-3 px-2.5 py-1.5 rounded bg-cyan-950/60 border border-cyan-400/50 flex items-center justify-between text-xs">
                  <span className="inline-flex items-center gap-1.5 font-mono font-semibold text-cyan-300">
                    <Zap className="w-3.5 h-3.5 text-cyan-300" />
                    TESLA DOME
                  </span>
                  <span className="font-mono text-[10px] text-cyan-100">-35% DMG · +30% Arc</span>
                </div>
              )}

              {/* AA Gunner Anti-Air & Radar Aura Readout */}
              {sel.type === 'aa_gunner' && (
                <div className="mb-3 space-y-1 text-xs tabular-nums">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Air Priority</span>
                    <span className="font-mono text-sky-300">
                      {sel.topTier >= 5 ? '2.5x' : sel.topTier >= 4 ? '2.3x' : sel.topTier >= 3 ? '2.1x' : sel.bottomTier >= 5 ? '1.85x' : sel.bottomTier >= 4 ? '1.75x' : sel.bottomTier >= 3 ? '1.65x' : '1.5x'} vs Flying
                    </span>
                  </div>
                  {(sel.radarAuraRadius ?? 0) > 0 && (
                    <div className="flex justify-between">
                      <span className="text-sky-300">Radar Aura ({sel.radarAuraRadius?.toFixed(1)})</span>
                      <span className="font-mono text-sky-300">
                        Hidden{(sel.radarAuraBonus ?? 0) > 0 ? ` +${Math.round((sel.radarAuraBonus ?? 0) * 100)}% Rng` : ''}
                      </span>
                    </div>
                  )}
                </div>
              )}

              {/* Gunslinger Weapon Switcher & Bounty Readout */}
              {sel.type === 'gunslinger' && (
                <div className="mb-3 space-y-1.5 text-xs tabular-nums">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Active Weapon</span>
                    <span className="font-mono text-orange-300">
                      {sel.gunslingerWeapon === 'bounty'
                        ? sel.isTier6
                          ? 'High-Noon Bounty'
                          : 'Bounty Revolver'
                        : sel.gunslingerWeapon === 'shotgun'
                        ? 'Double-Barrel (7x)'
                        : sel.gunslingerWeapon === 'dual'
                        ? 'Dual Revolvers'
                        : sel.gunslingerWeapon === 'antique_rifle'
                        ? 'Antique Sniper'
                        : 'Revolver'}
                    </span>
                  </div>
                  {(sel.gunslingerWeapons?.length ?? 0) > 1 && (
                    <div className="pt-0.5">
                      <div className="text-[10px] font-mono uppercase tracking-wider text-slate-500 mb-1">
                        Switch Weapon
                      </div>
                      <div className="grid grid-cols-2 gap-1">
                        {(sel.gunslingerWeapons as GunslingerWeaponChoice[]).map((w) => {
                          const active = sel.gunslingerWeapon === w;
                          const label =
                            w === 'bounty'
                              ? sel.isTier6
                                ? 'High-Noon'
                                : 'Bounty Rev.'
                              : w === 'shotgun'
                              ? 'Shotgun'
                              : w === 'dual'
                              ? 'Dual Rev.'
                              : w === 'antique_rifle'
                              ? 'Antique Sniper'
                              : 'Revolver';
                          return (
                            <button
                              key={w}
                              onClick={() => engineRef.current?.setGunslingerWeapon(sel.id, w)}
                              className={`px-2 py-1 rounded border text-[11px] font-semibold transition-colors cursor-pointer truncate ${
                                active
                                  ? 'bg-orange-500/25 border-orange-400 text-orange-100'
                                  : 'bg-[#0c1118] border-slate-700 text-slate-400 hover:text-slate-100 hover:border-slate-500'
                              }`}
                            >
                              {label}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                  {(sel.topTier >= 3 || sel.isTier6) && (
                    <>
                      <div className="flex justify-between">
                        <span className="text-slate-400">High Noon Draw</span>
                        <span className={`font-mono ${sel.highNoonReady ? 'text-amber-300' : 'text-slate-400'}`}>
                          {sel.highNoonReady ? 'READY' : 'Active'}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">Bounty Cash</span>
                        <span className="font-mono text-emerald-300">+${sel.bountyCashBonus ?? 0}/kill</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">Mark Bonus</span>
                        <span className="font-mono text-rose-300">
                          +{Math.round((sel.bountyMarkBonus ?? 0) * 100)}%
                          {(sel.bountyMarkTimer ?? 0) > 0 ? ` (${(sel.bountyMarkTimer ?? 0).toFixed(1)}s)` : ''}
                        </span>
                      </div>
                    </>
                  )}
                </div>
              )}

              {/* Assassin Cloak, Stealth Bonus & 100% Loyal Operative Readout */}
              {sel.type === 'assassin' && (
                <div className="mb-3 space-y-1 text-xs tabular-nums">
                  {sel.isCloaked && (
                    <div className="flex items-center justify-between px-2 py-1 rounded bg-violet-500/15 border border-violet-400/40 text-violet-200 mb-1">
                      <span className="flex items-center gap-1.5 font-semibold text-[11px]">
                        <EyeOff className="w-3.5 h-3.5 text-violet-300" />
                        {sel.assassinApprenticeActive ? 'Permanent Cloak & Hidden' : 'Cloaked'}
                      </span>
                      <span className="font-mono text-[10px] text-violet-300">Untargetable</span>
                    </div>
                  )}
                  {sel.assassinApprenticeActive && (
                    <div className="flex items-center justify-between px-2 py-1 rounded bg-fuchsia-500/15 border border-fuchsia-400/40 text-fuchsia-200 mb-1">
                      <span className="font-semibold text-[11px]">Shadow Apprentice</span>
                      <span className="font-mono text-[10px] text-fuchsia-300">
                        {sel.assassinApprenticePath ?? '0-0'} Mirror · {sel.assassinApprenticeDmgPct ?? 55}% DMG
                      </span>
                    </div>
                  )}
                  {(sel.stealthBonusPct ?? 0) > 0 && (
                    <div className="flex justify-between">
                      <span className="text-slate-400">Stealth Bonus</span>
                      <span className="font-mono text-violet-300">+{sel.stealthBonusPct}%</span>
                    </div>
                  )}
                  {(sel.critChancePct ?? 0) > 0 && (
                    <div className="flex justify-between">
                      <span className="text-slate-400">Crit Chance</span>
                      <span className="font-mono text-amber-300">{sel.critChancePct}%</span>
                    </div>
                  )}
                  {(sel.topTier >= 5 || sel.isTier6) && (
                    <div className="flex justify-between">
                      <span className="text-slate-400">Sniper Ammo</span>
                      <span className="font-mono text-orange-300">Explosive AoE</span>
                    </div>
                  )}
                  {((sel.maxAssRifle ?? 0) > 0 || (sel.maxAssSniper ?? 0) > 0 || (sel.maxAssBlade ?? 0) > 0) && (
                    <div className="pt-1 mt-1 border-t border-slate-800/80 space-y-1">
                      <div className="flex items-center justify-between text-[10px] font-mono text-emerald-300">
                        <span className="flex items-center gap-1">
                          <ShieldCheck className="w-3 h-3" />
                          100% Loyal Squad
                        </span>
                        <span className="text-slate-500">No Betrayal</span>
                      </div>
                      {(sel.maxAssRifle ?? 0) > 0 && (
                        <div className="flex justify-between">
                          <span className="text-slate-400">Stealth Rifle</span>
                          <span className="font-mono text-violet-200">
                            {sel.aliveAssRifle ?? 0} / {sel.maxAssRifle}
                          </span>
                        </div>
                      )}
                      {(sel.maxAssSniper ?? 0) > 0 && (
                        <div className="flex justify-between">
                          <span className="text-slate-400">Stealth Sniper</span>
                          <span className="font-mono text-cyan-200">
                            {sel.aliveAssSniper ?? 0} / {sel.maxAssSniper}
                          </span>
                        </div>
                      )}
                      {(sel.maxAssBlade ?? 0) > 0 && (
                        <div className="flex justify-between">
                          <span className="text-slate-400">Knife & Pistol</span>
                          <span className="font-mono text-fuchsia-200">
                            {sel.aliveAssBlade ?? 0} / {sel.maxAssBlade}
                          </span>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* Supply Truck Aura, Repair & Morale Readout */}
              {sel.type === 'supply_truck' && (
                <div className="mb-3 space-y-1 text-xs tabular-nums">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Reload Aura</span>
                    <span className="font-mono text-sky-300">
                      +{Math.round((sel.reloadAuraBonus ?? 0) * 100)}%
                    </span>
                  </div>
                  {(sel.fireRateAuraBonus ?? 0) > 0 && (
                    <div className="flex justify-between">
                      <span className="text-slate-400">Fire Rate Aura</span>
                      <span className="font-mono text-amber-300">
                        +{Math.round((sel.fireRateAuraBonus ?? 0) * 100)}%
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span className="text-slate-400">Morale Shield</span>
                    <span className="font-mono text-emerald-300">
                      {(sel.moraleBetrayalReduction ?? 0) >= 1
                        ? '100% Immune'
                        : `-${Math.round((sel.moraleBetrayalReduction ?? 0) * 100)}% Risk`}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Field Repair</span>
                    <span className="font-mono text-emerald-200">
                      +{sel.repairPerTick ?? 0} HP / {sel.spawnInterval.toFixed(1)}s
                    </span>
                  </div>
                  {(sel.hpAuraBonus ?? 0) > 0 && (
                    <div className="flex justify-between">
                      <span className="text-slate-400">Tower HP Aura</span>
                      <span className="font-mono text-violet-300">
                        +{Math.round((sel.hpAuraBonus ?? 0) * 100)}%
                        {(sel.dmgReductionAura ?? 0) > 0
                          ? ` · -${Math.round((sel.dmgReductionAura ?? 0) * 100)}% Dmg`
                          : ''}
                      </span>
                    </div>
                  )}
                  {(sel.supplyCashPerWave ?? 0) > 0 && (
                    <div className="flex justify-between">
                      <span className="text-slate-400">Supply Drop</span>
                      <span className="font-mono text-emerald-300">
                        +${sel.supplyCashPerWave?.toLocaleString()}/wave
                      </span>
                    </div>
                  )}
                  {sel.topTier >= 4 && (
                    <div className="flex justify-between">
                      <span className="text-slate-400">Rocket Pod</span>
                      <span className={`font-mono ${sel.rocketReady ? 'text-orange-300' : 'text-slate-500'}`}>
                        {sel.rocketReady ? 'READY' : 'Cycling'}
                      </span>
                    </div>
                  )}
                  {(sel.bottomTier >= 4 || sel.isTier6) && (
                    <div className="flex justify-between">
                      <span className="text-slate-400">Defense Flares</span>
                      <span className={`font-mono ${sel.flareReady ? 'text-orange-300' : 'text-slate-500'}`}>
                        {sel.flareReady ? 'ARMED' : 'Recharging'}
                      </span>
                    </div>
                  )}
                </div>
              )}

              {/* JTAC Air-Support Readout */}
              {sel.type === 'jtac' && (sel.topTier >= 3 || sel.bottomTier >= 3 || sel.isTier6) && (
                <div className="mb-3 space-y-1 text-xs tabular-nums">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Air Support</span>
                    <span className="font-mono text-cyan-300">
                      {sel.isTier6
                        ? 'A-10 + Stratofortress'
                        : sel.topTier >= 5
                        ? 'A-10 Warthog'
                        : sel.topTier >= 4
                        ? 'Strike Jet + Rockets'
                        : sel.topTier >= 3
                        ? 'Strike Jet Strafe'
                        : sel.bottomTier >= 5
                        ? 'Stratofortress Napalm'
                        : sel.bottomTier >= 4
                        ? 'Heavy Napalm Bomber'
                        : 'Napalm + Flares'}
                    </span>
                  </div>
                  {(sel.strikeCooldown ?? 0) > 0 && (
                    <div className="flex justify-between">
                      <span className="text-slate-400">Next Air Strike</span>
                      <span className="font-mono text-amber-300">
                        {(sel.strikeTimer ?? 0).toFixed(1)}s
                      </span>
                    </div>
                  )}
                  {(sel.bottomTier >= 3 || sel.isTier6) && (
                    <div className="flex justify-between">
                      <span className="text-slate-400">Illumination Flare</span>
                      <span className="font-mono text-emerald-300">
                        {(sel.flareTimer ?? 0) <= 0 ? 'READY' : `${(sel.flareTimer ?? 0).toFixed(1)}s`}
                      </span>
                    </div>
                  )}
                </div>
              )}
              {sel.type === 'jtac' && ((sel.masteryTier ?? 0) >= 3 || snap.isSandbox) && (
                <div className="mb-3">
                  <button
                    disabled={!sel.vtolReady && !sel.vtolActive}
                    onClick={() => engineRef.current?.triggerJtacVtol(sel.id)}
                    className={`w-full py-2 rounded border font-bold text-[11px] tracking-wider uppercase flex items-center justify-center gap-1.5 transition-colors ${
                      sel.vtolActive
                        ? 'bg-cyan-500 hover:bg-cyan-400 border-cyan-300 text-slate-950 cursor-pointer'
                        : sel.vtolReady
                        ? 'bg-sky-500 hover:bg-sky-400 border-sky-300 text-slate-950 cursor-pointer'
                        : 'bg-slate-900/70 border-slate-700 text-amber-300 cursor-not-allowed'
                    }`}
                  >
                    <Plane className="w-3.5 h-3.5" />
                    {sel.vtolActive
                      ? `Dismiss VTOL (${(snap.vtol?.remaining ?? 0).toFixed(0)}s)`
                      : sel.vtolReady
                      ? 'Call Controllable VTOL'
                      : `VTOL Rearming · ${(sel.vtolCooldown ?? 0).toFixed(0)}s`}
                  </button>
                </div>
              ) }

              {/* Drone Operator Command Readout */}
              {sel.type === 'drone_operator' && (
                <div className="mb-3 space-y-1 text-xs tabular-nums">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Active Drones</span>
                    <span className="font-mono text-sky-300">{sel.activeDrones ?? 1}</span>
                  </div>
                  {(sel.fpvCooldown ?? 0) > 0 && (
                    <div className="flex justify-between">
                      <span className="text-slate-400">Next FPV Launch</span>
                      <span className="font-mono text-amber-300">
                        {(sel.fpvTimer ?? 0).toFixed(1)}s
                      </span>
                    </div>
                  )}
                  {sel.gunshipActive && (
                    <div className="flex justify-between">
                      <span className="text-slate-400">Gunship</span>
                      <span className="font-mono text-emerald-300">
                        {sel.isTier6 || sel.topTier >= 5 ? 'Reaper Online' : 'Quad Gunship'}
                      </span>
                    </div>
                  )}
                  {(sel.droneAuraRadius ?? 0) > 0 && (
                    <div className="flex justify-between">
                      <span className="text-slate-400">Hidden Aura</span>
                      <span className="font-mono text-cyan-300">
                        {sel.droneAuraRadius?.toFixed(1)}m
                      </span>
                    </div>
                  )}
                  {(sel.droneTagBonusPct ?? 0) > 0 && (
                    <div className="flex justify-between">
                      <span className="text-slate-400">Thermal Mark</span>
                      <span className="font-mono text-orange-300">
                        +{sel.droneTagBonusPct}% Dmg
                      </span>
                    </div>
                  )}
                </div>
              )}
              {sel.type === 'drone_operator' && ((sel.masteryTier ?? 0) >= 3 || snap.isSandbox) && (
                <div className="mb-3">
                  <button
                    disabled={!sel.droneSwarmReady}
                    onClick={() => engineRef.current?.triggerDroneSwarmAbility(sel.id)}
                    className={`w-full py-2 rounded border font-bold text-[11px] tracking-wider uppercase flex items-center justify-center gap-1.5 transition-colors ${
                      sel.droneSwarmReady
                        ? 'bg-cyan-500 hover:bg-cyan-400 border-cyan-300 text-slate-950 cursor-pointer'
                        : 'bg-slate-900/70 border-slate-700 text-amber-300 cursor-not-allowed'
                    }`}
                  >
                    <Cpu className="w-3.5 h-3.5" />
                    {sel.droneSwarmReady
                      ? 'Deploy Robot Dogs & Swarm'
                      : `Swarm Recharging · ${(sel.droneSwarmCooldown ?? 0).toFixed(0)}s`}
                  </button>
                </div>
              )}

              {/* Submerged Offline Warning / Supply Truck Floating Deck Badge */}
              {sel.submerged && (
                <div className="mb-3 px-2.5 py-1.5 rounded bg-cyan-950/60 border border-cyan-400/60 flex items-center gap-2 text-xs text-cyan-200 font-semibold">
                  <Waves className="w-3.5 h-3.5 text-cyan-300 shrink-0" />
                  {sel.type === 'barracks' ||
                  sel.type === 'pmc_base' ||
                  sel.type === 'scrapyard' ||
                  sel.type === 'strike_team' ||
                  sel.type === 'contractor'
                    ? 'Submerged — Spawners Offline'
                    : 'Submerged — Offline (Use Cliffs or Supply Truck Deck)'}
                </div>
              )}
              {snap.isSubmerged && sel.type === 'supply_truck' && !sel.submerged && (
                <div className="mb-3 px-2.5 py-1.5 rounded bg-emerald-950/60 border border-emerald-400/60 flex items-center gap-2 text-xs text-emerald-200 font-semibold">
                  <Truck className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
                  Floating Land Deck Active (Place non-spawner towers here)
                </div>
              )}

              {/* COBALT-9 Adaptive Dual-Mode Readout */}
              {sel.type === 'cobalt_9' && (
                <div className="mb-3 space-y-1 text-xs tabular-nums">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">Active Mode</span>
                    <span
                      className={`font-mono font-semibold ${
                        sel.cobaltMode === 'railgun' ? 'text-sky-300' : 'text-amber-300'
                      }`}
                    >
                      {sel.cobaltMode === 'railgun' ? 'RAILGUN (ARMOR PIERCE)' : 'MINIGUN / ASSAULT'}
                    </span>
                  </div>
                  <div className="text-[10px] text-slate-400 leading-snug">
                    {(sel.cobaltSwapTimer ?? 0) > 0 ? (
                      <span className="font-mono font-semibold text-amber-300 uppercase">
                        Swapping weapon... {(sel.cobaltSwapTimer ?? 0).toFixed(1)}s
                      </span>
                    ) : (sel.masteryTier ?? 0) >= 3 ? (
                      'Mastery III: Instant adaptive switching between Minigun and Railgun.'
                    ) : (
                      'Auto-shifts to piercing Railgun Mode against armored or radioactive enemies.'
                    )}
                  </div>
                </div>
              )}

              {/* Headhunter Void Executioner Readout */}
              {sel.type === 'headhunter' && (
                <div className="mb-3 space-y-1.5 text-xs tabular-nums">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">Crit Swing (5th)</span>
                    <span className="font-mono font-semibold text-cyan-300">
                      {sel.headhunterCritCount ?? 0} / 5
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">Trophy Stacks</span>
                    <span className="font-mono font-semibold text-sky-300">
                      {sel.trophyStacks ?? 0} / {sel.trophyMaxStacks ?? 12} (+{sel.trophyDamageBonusPct ?? 0}% Dmg)
                    </span>
                  </div>
                  <div className="w-full h-1.5 bg-slate-800 rounded-sm overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-cyan-500 to-blue-400 transition-all duration-150"
                      style={{
                        width: `${Math.min(100, ((sel.trophyStacks ?? 0) / Math.max(1, sel.trophyMaxStacks ?? 12)) * 100)}%`,
                      }}
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">vs Defense</span>
                    <span className="font-mono font-semibold text-emerald-300">2× Damage · Splash</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">Slow Applied</span>
                    <span className="font-mono font-semibold text-cyan-200">
                      {sel.headhunterSlowPercent ?? 8}%
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">Resistance Shred</span>
                    <span className="font-mono font-semibold text-amber-300">
                      {sel.stripsAllResists
                        ? `PURGE ALL (${sel.shredPercent ?? 65}%)`
                        : `${sel.shredPercent ?? 15}% Shred`}
                    </span>
                  </div>
                  {sel.killImmune && (
                    <div className="flex items-center justify-between">
                      <span className="text-slate-400">Kill Immunity</span>
                      <span className="font-mono font-semibold text-amber-300">IMMUNE</span>
                    </div>
                  )}
                </div>
              )}

              {/* Leviathan Bullet / Beam Mode Switcher */}
              {sel.type === 'leviathan' && (
                <div className="mb-3 space-y-1.5 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">Beam Mode</span>
                    <span className="font-mono font-semibold uppercase text-sky-300">
                      {sel.leviathanMode ?? 'water'}
                    </span>
                  </div>
                  <div className="grid grid-cols-3 gap-1">
                    {([
                      { id: 'water', label: 'Water', hint: `${sel.leviathanFreezePct ?? 25}% Slow · 2× Fire`, cls: 'bg-sky-500/25 border-sky-400 text-sky-200' },
                      { id: 'fire', label: 'Fire', hint: 'Burn · Melt Def', cls: 'bg-orange-500/25 border-orange-400 text-orange-200' },
                      { id: 'metal', label: 'Metal', hint: 'Pure DPS', cls: 'bg-slate-400/25 border-slate-300 text-white' },
                    ] as const).map((m) => {
                      const active = (sel.leviathanMode ?? 'water') === m.id;
                      return (
                        <button
                          key={m.id}
                          onClick={() => engineRef.current?.setLeviathanMode(sel.id, m.id)}
                          className={`px-2 py-1.5 rounded border text-[11px] font-semibold cursor-pointer transition-colors ${
                            active
                              ? m.cls
                              : 'bg-[#0b1016] border-slate-800 text-slate-400 hover:text-slate-100 hover:border-slate-600'
                          }`}
                        >
                          {m.label}
                        </button>
                      );
                    })}
                  </div>
                  <div className="text-[10px] text-slate-400 leading-snug">
                    {(sel.leviathanMode ?? 'water') === 'water'
                      ? `Slows (${sel.leviathanFreezePct ?? 25}%) & gradually freezes solid · 2× dmg vs fire foes.`
                      : (sel.leviathanMode ?? 'water') === 'fire'
                      ? 'Applies burning DoT and melts enemy defenses & resistances.'
                      : 'Concentrated high-velocity metal beam for pure single-target DPS.'}
                  </div>
                  {((sel.masteryTier ?? 0) >= 3 || snap.isSandbox) && (
                    <div className="pt-2 mt-1 border-t border-slate-800 space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span className="text-slate-400">Split Laser · 2nd Element</span>
                        <span className="font-mono font-semibold uppercase text-cyan-300">
                          {sel.leviathanSecondaryMode ?? 'fire'}
                        </span>
                      </div>
                      <div className="grid grid-cols-3 gap-1">
                        {([
                          { id: 'water', label: 'Water', cls: 'bg-sky-500/25 border-sky-400 text-sky-200' },
                          { id: 'fire', label: 'Fire', cls: 'bg-orange-500/25 border-orange-400 text-orange-200' },
                          { id: 'metal', label: 'Metal', cls: 'bg-slate-400/25 border-slate-300 text-white' },
                        ] as const).map((m) => {
                          const active = (sel.leviathanSecondaryMode ?? 'fire') === m.id;
                          return (
                            <button
                              key={m.id}
                              onClick={() => engineRef.current?.setLeviathanSecondaryMode(sel.id, m.id)}
                              className={`px-2 py-1 rounded border text-[11px] font-semibold cursor-pointer transition-colors ${
                                active
                                  ? m.cls
                                  : 'bg-[#0b1016] border-slate-800 text-slate-400 hover:text-slate-100 hover:border-slate-600'
                              }`}
                            >
                              {m.label}
                            </button>
                          );
                        })}
                      </div>
                      <div className="grid grid-cols-2 gap-1">
                        <button
                          onClick={() => engineRef.current?.setLeviathanSplitTarget(sel.id, true)}
                          className={`px-2 py-1 rounded border text-[10px] font-bold uppercase cursor-pointer transition-colors ${
                            sel.leviathanSplitTarget !== false
                              ? 'bg-cyan-500/25 border-cyan-400 text-cyan-200'
                              : 'bg-[#0b1016] border-slate-800 text-slate-400 hover:text-slate-100'
                          }`}
                        >
                          Split (2 Enemies)
                        </button>
                        <button
                          onClick={() => engineRef.current?.setLeviathanSplitTarget(sel.id, false)}
                          className={`px-2 py-1 rounded border text-[10px] font-bold uppercase cursor-pointer transition-colors ${
                            sel.leviathanSplitTarget === false
                              ? 'bg-amber-500/25 border-amber-400 text-amber-200'
                              : 'bg-[#0b1016] border-slate-800 text-slate-400 hover:text-slate-100'
                          }`}
                        >
                          Focus (1 Enemy)
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Unified Spawner Unit Slots (Barracks, PMC Base, Scrapyard, Strike Team, Assassin) */}
              {sel.spawnerSlots && sel.spawnerSlots.length > 0 && (
                <div className="mb-3 space-y-1.5">
                  <div className="flex items-center justify-between text-[10px] font-mono tracking-wider text-slate-400 uppercase">
                    <span>Spawner Slots</span>
                    <span>{sel.spawnerSlots.length} Active</span>
                  </div>
                  <div className="space-y-1.5">
                    {sel.spawnerSlots.map((slot) => {
                      const pct =
                        slot.status === 'capped'
                          ? 100
                          : slot.interval > 0
                          ? Math.max(0, Math.min(100, ((slot.interval - slot.timer) / slot.interval) * 100))
                          : 0;
                      const barCls =
                        slot.status === 'capped'
                          ? 'bg-emerald-400'
                          : slot.status === 'paused'
                          ? 'bg-slate-600'
                          : slot.accent === 'sky'
                          ? 'bg-sky-400'
                          : slot.accent === 'amber'
                          ? 'bg-amber-400'
                          : slot.accent === 'rose'
                          ? 'bg-rose-400'
                          : slot.accent === 'violet'
                          ? 'bg-violet-400'
                          : 'bg-emerald-400';
                      const textCls =
                        slot.accent === 'sky'
                          ? 'text-sky-300'
                          : slot.accent === 'amber'
                          ? 'text-amber-300'
                          : slot.accent === 'rose'
                          ? 'text-rose-300'
                          : slot.accent === 'violet'
                          ? 'text-violet-300'
                          : 'text-emerald-300';
                      return (
                        <div
                          key={slot.id}
                          className="p-2 rounded-lg bg-[#0b1016] border border-slate-800 text-[11px] tabular-nums"
                        >
                          <div className="flex items-center justify-between gap-2 mb-1">
                            <div className="flex items-center gap-1.5 min-w-0">
                              <span className={`font-semibold truncate ${textCls}`}>{slot.label}</span>
                              {slot.countPerCycle > 1 && (
                                <span className="font-mono text-[10px] text-slate-400">×{slot.countPerCycle}</span>
                              )}
                            </div>
                            <div className="flex items-center gap-2 shrink-0 font-mono">
                              <span className="text-slate-200">
                                {slot.alive}/{slot.maxAlive}
                              </span>
                              <span
                                className={
                                  slot.status === 'capped'
                                    ? 'text-emerald-400 font-bold text-[10px]'
                                    : slot.status === 'paused'
                                    ? 'text-slate-500 text-[10px]'
                                    : 'text-amber-300 text-[10px]'
                                }
                              >
                                {slot.status === 'capped'
                                  ? 'CAP'
                                  : slot.status === 'paused'
                                  ? 'WAIT'
                                  : `${slot.timer.toFixed(1)}s`}
                              </span>
                            </div>
                          </div>
                          <div className="h-1.5 w-full rounded-sm bg-slate-900 overflow-hidden">
                            <div className={`h-full transition-all duration-100 ${barCls}`} style={{ width: `${pct}%` }} />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Strike Team Mastery III — AC-130 Gunship Call-in */}
              {sel.type === 'strike_team' && (
                <div className="mb-3 p-2.5 rounded-lg bg-[#0b1016] border border-rose-500/35 space-y-2 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-rose-300 font-bold">
                      <Plane className="w-3.5 h-3.5 text-rose-400" />
                      AC-130 Spectre Gunship
                    </span>
                    <span className="font-mono text-[10px] text-slate-400">Mastery III</span>
                  </div>
                  {!sel.ac130Unlocked ? (
                    <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
                      <Lock className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                      <span>Unlock Strike Team Mastery III to pilot the gunship.</span>
                    </div>
                  ) : sel.ac130Active ? (
                    <div className="w-full py-1.5 rounded border border-emerald-400/60 bg-emerald-500/15 text-emerald-300 text-center font-mono text-[11px] font-bold tracking-wide">
                      SORTIE ACTIVE · {(snap.ac130?.sortieRemaining ?? 0).toFixed(1)}s
                    </div>
                  ) : sel.ac130Ready ? (
                    <button
                      onClick={() => engineRef.current?.enterAc130Mode(sel.id)}
                      className="w-full py-2 rounded border border-rose-400 bg-rose-500 hover:bg-rose-400 text-slate-950 font-bold text-[11px] tracking-wider uppercase flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <Crosshair className="w-3.5 h-3.5" />
                      Man AC-130 Gunship
                    </button>
                  ) : (
                    <div className="w-full py-1.5 rounded border border-slate-700 bg-slate-900/70 text-amber-300 text-center font-mono text-[11px] tabular-nums">
                      REARMING · {(sel.ac130Cooldown ?? 0).toFixed(0)}s
                    </div>
                  )}
                </div>
              )}

              {/* Voidminer Essence Extraction & Overheal Readout */}
              {sel.type === 'void_miner' && (
                <div className="mb-3 space-y-1.5 text-xs tabular-nums">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Void Essence (Round)</span>
                    <span className="font-mono font-semibold text-fuchsia-300">{sel.voidEssence ?? 0}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">End-of-Round Heal</span>
                    <span className="font-mono font-semibold text-emerald-300">
                      +{sel.voidRoundHeal ?? 15} HP (Overheals Max)
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">End-of-Round Cash</span>
                    <span className="font-mono font-semibold text-amber-300">
                      +${sel.voidRoundCash ?? 45}
                    </span>
                  </div>
                  {(sel.voidBaseHpAdded ?? 0) > 0 && (
                    <div className="flex justify-between">
                      <span className="text-slate-400">Base Max HP Added</span>
                      <span className="font-mono font-semibold text-fuchsia-200">+{sel.voidBaseHpAdded} HP</span>
                    </div>
                  )}
                </div>
              )}

              {/* Arbalist Embedded Bolts & Manual Chain-Detonate */}
              {sel.type === 'arbalist' && (
                <div className="mb-3 space-y-1.5 text-xs tabular-nums">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Embedded Bolts</span>
                    <span className="font-mono font-semibold text-amber-300">
                      {sel.arbalistEmbeddedCount ?? 0} Active
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Blast Damage / Bolt</span>
                    <span className="font-mono font-semibold text-orange-300">
                      {sel.arbalistBoltDamage ?? 55} AoE
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Bolts / Volley</span>
                    <span className="font-mono font-semibold text-amber-200">
                      {sel.arbalistBoltsPerShot ?? 1}
                    </span>
                  </div>
                  <button
                    disabled={(sel.arbalistEmbeddedCount ?? 0) <= 0}
                    onClick={() => engineRef.current?.detonateArbalistBolts(sel.id)}
                    className={`w-full py-1.5 rounded border text-[11px] font-bold tracking-wide transition-colors ${
                      (sel.arbalistEmbeddedCount ?? 0) > 0
                        ? 'bg-amber-500 hover:bg-amber-400 border-amber-300 text-slate-950 cursor-pointer'
                        : 'bg-[#0b1016] border-slate-800 text-slate-500 cursor-not-allowed'
                    }`}
                  >
                    {(sel.arbalistEmbeddedCount ?? 0) > 0
                      ? `DETONATE ALL BOLTS (${sel.arbalistEmbeddedCount})`
                      : 'No Bolts Embedded'}
                  </button>
                </div>
              )}

              {/* Recon Sniper Active Stealth Reveal Abilities (Lvl 3 Flare Gun 10s / Lvl 4 Radar 30s) */}
              {sel.type === 'recon_sniper' && (
                <div className="mb-3 p-2.5 rounded-lg bg-[#0b1016] border border-cyan-500/40 space-y-2 text-xs tabular-nums">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Stealth Detection</span>
                    <span className="font-mono font-semibold text-cyan-300">
                      {sel.reconAbilityKind === 'radar'
                        ? 'Radar (30s)'
                        : sel.reconAbilityKind === 'flare'
                        ? 'Flare Gun (10s)'
                        : 'Unlock at Lv. 3'}
                    </span>
                  </div>
                  {(sel.reconAbilityActiveTimer ?? 0) > 0 && (
                    <div className="space-y-1">
                      <div className="flex justify-between text-[10px] font-mono text-emerald-300">
                        <span>{sel.reconAbilityKind === 'radar' ? 'RADAR ACTIVE' : 'FLARE ACTIVE'}</span>
                        <span>{(sel.reconAbilityActiveTimer ?? 0).toFixed(1)}s</span>
                      </div>
                      <div className="h-1.5 w-full rounded bg-slate-900 overflow-hidden">
                        <div
                          className="h-full bg-cyan-400 transition-all"
                          style={{
                            width: `${Math.min(
                              100,
                              ((sel.reconAbilityActiveTimer ?? 0) / Math.max(1, sel.reconAbilityDuration ?? 10)) * 100
                            )}%`,
                          }}
                        />
                      </div>
                    </div>
                  )}
                  {sel.reconAbilityKind && sel.reconAbilityKind !== 'none' && (
                    <button
                      disabled={!sel.reconAbilityReady}
                      onClick={() => engineRef.current?.triggerReconRevealAbility(sel.id)}
                      className={`w-full py-1.5 rounded border font-bold text-[11px] tracking-wider uppercase flex items-center justify-center gap-1.5 transition-colors ${
                        sel.reconAbilityReady
                          ? sel.reconAbilityKind === 'radar'
                            ? 'bg-cyan-500 hover:bg-cyan-400 border-cyan-300 text-slate-950 cursor-pointer'
                            : 'bg-orange-500 hover:bg-orange-400 border-orange-300 text-slate-950 cursor-pointer'
                          : 'bg-slate-900/70 border-slate-700 text-slate-400 cursor-not-allowed'
                      }`}
                    >
                      {sel.reconAbilityKind === 'radar' ? <Radar className="w-3.5 h-3.5" /> : <Flame className="w-3.5 h-3.5" />}
                      {sel.reconAbilityReady
                        ? sel.reconAbilityKind === 'radar'
                          ? 'Activate Radar (30s)'
                          : 'Fire Flare Gun (10s)'
                        : `Recharging · ${(sel.reconAbilityCooldown ?? 0).toFixed(0)}s`}
                    </button>
                  )}
                </div>
              )}

              {/* Marksman Weapon Stage Readout */}
              {sel.type === 'marksman' && (
                <div className="mb-3 p-2.5 rounded-lg bg-[#0b1016] border border-lime-500/40 space-y-1 text-xs tabular-nums">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Rifle Stage</span>
                    <span
                      className={`font-mono font-bold uppercase ${
                        sel.marksmanWeaponMode === 'nuclear'
                          ? 'text-lime-400'
                          : sel.marksmanWeaponMode === 'laser'
                          ? 'text-cyan-300'
                          : 'text-amber-300'
                      }`}
                    >
                      {sel.marksmanWeaponMode === 'nuclear'
                        ? 'Nuclear Sniper'
                        : sel.marksmanWeaponMode === 'laser'
                        ? 'Laser Sniper'
                        : 'Sniper'}
                    </span>
                  </div>
                  <div className="flex justify-between text-[11px]">
                    <span className="text-slate-400">Ordnance</span>
                    <span className="font-mono text-slate-200">
                      {sel.marksmanWeaponMode === 'nuclear'
                        ? 'Nuclear Bullets (6.8r + Rad)'
                        : sel.marksmanWeaponMode === 'laser'
                        ? 'Piercing Laser Beam'
                        : 'Ballistic Round'}
                    </span>
                  </div>
                  {(sel.isMarksmanCaptain || sel.marksmanBuffed) && (
                    <div className="flex items-center justify-between pt-1 text-[10px] font-mono">
                      <span className="text-slate-400">Squad Role</span>
                      <span className={sel.isMarksmanCaptain ? 'text-amber-300 font-bold' : 'text-emerald-300 font-semibold'}>
                        {sel.isMarksmanCaptain ? 'CAPTAIN (+25% DMG / +20% RNG AURA)' : 'CAPTAIN BUFFED'}
                      </span>
                    </div>
                  )}
                  {((sel.masteryTier ?? 0) >= 3 || snap.isSandbox) && (
                    <button
                      onClick={() => engineRef.current?.toggleMarksmanCaptain(sel.id)}
                      className={`mt-1 w-full py-1.5 rounded border font-bold text-[11px] tracking-wider uppercase flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                        sel.isMarksmanCaptain
                          ? 'bg-amber-500/20 hover:bg-amber-500/30 border-amber-400 text-amber-300'
                          : 'bg-lime-500 hover:bg-lime-400 border-lime-300 text-slate-950'
                      }`}
                    >
                      <Crown className="w-3.5 h-3.5" />
                      {sel.isMarksmanCaptain ? 'Stand Down Captain' : 'Designate Captain'}
                    </button>
                  )}
                </div>
              )}

              {/* Meltdown Molten Artillery & Napalm Airstrike */}
              {sel.type === 'meltdown' && (
                <div className="mb-3 p-2.5 rounded-lg bg-[#0b1016] border border-orange-500/40 space-y-2 text-xs tabular-nums">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Molten Effects</span>
                    <span className="font-mono font-semibold text-orange-300">Slow · Burn · Clusters</span>
                  </div>
                  {sel.meltdownMaxed ? (
                    <button
                      disabled={!sel.meltdownNapalmReady}
                      onClick={() => engineRef.current?.triggerMeltdownNapalm(sel.id)}
                      className={`w-full py-2 rounded border font-bold text-[11px] tracking-wider uppercase flex items-center justify-center gap-1.5 transition-colors ${
                        sel.meltdownNapalmReady
                          ? 'bg-orange-500 hover:bg-orange-400 border-orange-300 text-slate-950 cursor-pointer'
                          : 'bg-slate-900/70 border-slate-700 text-amber-300 cursor-not-allowed'
                      }`}
                    >
                      <Flame className="w-3.5 h-3.5" />
                      {sel.meltdownNapalmReady
                        ? 'Deploy Napalm Airstrike'
                        : `Napalm Rearming · ${(sel.meltdownNapalmCooldown ?? 0).toFixed(0)}s`}
                    </button>
                  ) : (
                    <div className="text-[11px] text-slate-400">
                      Upgrade to Lv. 5 (<strong className="text-orange-300">Detour Cataclysm</strong>) to unlock Napalm Airstrike.
                    </div>
                  )}
                  <button
                    disabled={!sel.orbitalLaserReady}
                    onClick={() => engineRef.current?.triggerMeltdownOrbitalLaser(sel.id)}
                    className={`w-full py-2 rounded border font-bold text-[11px] tracking-wider uppercase flex items-center justify-center gap-1.5 transition-colors ${
                      sel.orbitalLaserReady
                        ? 'bg-amber-400 hover:bg-amber-300 border-yellow-200 text-slate-950 cursor-pointer'
                        : 'bg-slate-900/70 border-slate-700 text-amber-300 cursor-not-allowed'
                    }`}
                  >
                    <Crosshair className="w-3.5 h-3.5" />
                    {sel.orbitalLaserReady
                      ? 'Fire Orbital Laser'
                      : `Orbital Laser · ${(sel.orbitalLaserCooldown ?? 0).toFixed(0)}s`}
                  </button>
                </div>
              )}

              {/* Harvester Siphon & Buff Readout */}
              {sel.type === 'harvester' && (
                <div className="mb-3 p-2.5 rounded-lg bg-[#0b1016] border border-sky-500/40 space-y-1.5 text-xs tabular-nums">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Boosted Towers</span>
                    <span className="font-mono font-semibold text-sky-300">
                      {sel.harvesterLinkedCount ?? 0} (+{sel.topTier >= 5 ? 35 : sel.topTier >= 4 ? 32 : sel.topTier >= 3 ? 28 : 25}% DMG/RNG)
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Active Weapons</span>
                    <span className="font-mono font-semibold text-amber-300">
                      {sel.harvesterWeaponCount ?? 1} Array{(sel.harvesterWeaponCount ?? 1) > 1 ? 's' : ''}
                    </span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-slate-400 shrink-0">Siphoned Types</span>
                    <span className="font-mono text-[11px] text-cyan-200 text-right truncate">
                      {sel.harvesterSiphonedTypes && sel.harvesterSiphonedTypes.length > 0
                        ? sel.harvesterSiphonedTypes.join(', ')
                        : 'None nearby'}
                    </span>
                  </div>
                </div>
              )}

              {/* Contractor Sidearm & Mastery Laser Readout */}
              {sel.type === 'contractor' && (
                <div className="mb-3 p-2.5 rounded-lg bg-[#0b1016] border border-indigo-500/40 space-y-1.5 text-xs tabular-nums">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Sidearm</span>
                    <span className={`font-mono font-semibold ${sel.contractorLaserActive ? 'text-sky-300' : 'text-slate-200'}`}>
                      {sel.contractorLaserActive ? 'Machine Laser Pistol (Lv. 5)' : 'Machine Pistol'}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Hardened Bonus</span>
                    <span className="font-mono font-semibold text-emerald-300">
                      +{(sel.masteryUnitHpBonusPct ?? 0)}% HP · +{(sel.masterySpawnRateBonusPct ?? 0)}% Spawn
                    </span>
                  </div>
                </div>
              )}

              {/* Sonic Soldier Overcharge & Sticky Sonic Booms */}
              {sel.type === 'sonic_soldier' && (
                <div className="mb-3 p-2.5 rounded-lg bg-[#0b1016] border border-sky-500/40 space-y-1.5 text-xs tabular-nums">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Overcharge</span>
                    <span className="font-mono font-semibold text-yellow-300">
                      {sel.sonicOvercharge ?? 0} / {sel.sonicOverchargeMax ?? 4} Shots
                    </span>
                  </div>
                  <div className="h-1.5 rounded bg-slate-900 overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-sky-400 to-yellow-300 transition-all"
                      style={{
                        width: `${Math.min(100, Math.round(((sel.sonicOvercharge ?? 0) / Math.max(1, sel.sonicOverchargeMax ?? 4)) * 100))}%`,
                      }}
                    />
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Unstable Waves Stuck</span>
                    <span className="font-mono font-semibold text-sky-300">
                      {sel.sonicActiveSticks ?? 0} (Cap 3/Enemy)
                    </span>
                  </div>
                </div>
              )}

              {sel.type === 'first_responders' && (
                <div className="mb-3 space-y-1.5 text-xs tabular-nums">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Placement</span>
                    <span className="font-mono font-semibold text-cyan-300">Land · Water · Cliff</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Support Unit</span>
                    <span className={`font-mono font-semibold ${sel.frBoatActive ? 'text-emerald-300' : 'text-slate-400'}`}>
                      {sel.frBoatActive
                        ? sel.frBoatHealerMode
                          ? 'Active (Healing)'
                          : 'Active (Defense)'
                        : 'Deploying...'}
                    </span>
                  </div>
                  {sel.bottomTier >= 5 && (
                    <div className="flex justify-between">
                      <span className="text-slate-400">Phoenix Revive</span>
                      <span className={`font-mono font-semibold ${sel.frReviveAvailable ? 'text-amber-300' : 'text-slate-500'}`}>
                        {sel.frReviveAvailable ? 'Ready (1 Charge)' : 'Used'}
                      </span>
                    </div>
                  )}
                  {(sel.frRescuedCount ?? 0) > 0 && (
                    <div className="flex justify-between">
                      <span className="text-slate-400">Flood Rescues</span>
                      <span className="font-mono font-semibold text-emerald-300">
                        {sel.frRescuedCount} (+${sel.frSalvageEarned ?? 0})
                      </span>
                    </div>
                  )}
                </div>
              )}

              {/* (Barracks & PMC Base spawn timers now displayed in unified Spawner Slots above) */}

              {/* Target Priority Selector (non-spawner towers) */}
              {sel.type !== 'barracks' && sel.type !== 'pmc_base' && sel.type !== 'scrapyard' && sel.type !== 'strike_team' && sel.type !== 'first_responders' && (
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="text-xs text-slate-400">Target</span>
                  <div className="flex items-center bg-[#0b1016] border border-slate-800 rounded p-0.5">
                    {(['first', 'strongest', 'closest'] as TargetPriority[]).map((p) => (
                      <button
                        key={p}
                        onClick={() => engineRef.current?.setTowerPriority(sel.id, p)}
                        className={`px-2 py-0.5 text-[11px] font-medium capitalize rounded cursor-pointer transition-colors ${
                          sel.priority === p
                            ? 'bg-amber-500 text-slate-950'
                            : 'text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        {p}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* 2-Path Upgrades / Converged Tier 6 APEX Upgrade */}
              {sel.isTier6 ? (
                <div className="mb-3 px-3 py-2.5 rounded-lg bg-gradient-to-r from-amber-500/20 via-yellow-500/18 to-amber-500/20 border border-amber-400/75 text-center apex-glow">
                  <div className="inline-flex items-center justify-center gap-1.5 text-xs font-bold tracking-wide text-amber-200 uppercase">
                    <Crown className="w-4 h-4 text-amber-300" />
                    APEX · Tier 6 Active
                  </div>
                  <div className="text-[11px] text-amber-100/85 mt-0.5">
                    {TIER6_UPGRADES[sel.type].name} — Both Paths Merged
                  </div>
                </div>
              ) : (
                <div className="space-y-2 mb-3">
                  {sel.nextTier6 && (
                    <div>
                      {sel.apexLimitReached ? (
                        <button
                          disabled
                          className="w-full px-3 py-2.5 rounded-lg bg-[#141922] border border-rose-500/45 text-center cursor-not-allowed"
                        >
                          <div className="inline-flex items-center justify-center gap-1.5 text-xs font-bold text-rose-300">
                            <Lock className="w-3.5 h-3.5" />
                            Apex Limit Reached (1/1)
                          </div>
                          <div className="text-[10px] font-mono text-slate-400 mt-0.5">
                            Only 1 Apex {TOWER_CONFIGS[sel.type].name} allowed on field
                          </div>
                        </button>
                      ) : sel.tier6Unlocked ? (
                        <button
                          onClick={() => engineRef.current?.upgradeTowerTier6(sel.id)}
                          disabled={snap.cash < sel.nextTier6.cost}
                          className={`w-full px-3 py-2.5 rounded-lg border text-center transition-colors ${
                            snap.cash >= sel.nextTier6.cost
                              ? 'apex-glow bg-gradient-to-r from-amber-500/28 via-yellow-500/22 to-amber-500/28 border-amber-400 hover:border-yellow-200 text-amber-100 cursor-pointer'
                              : 'bg-[#171d24] border-amber-500/35 text-slate-400 cursor-not-allowed'
                          }`}
                        >
                          <div className="inline-flex items-center justify-center gap-1.5 text-xs font-bold tracking-wide uppercase">
                            <Crown className="w-3.5 h-3.5 text-amber-300" />
                            APEX · {sel.nextTier6.name}
                          </div>
                          <div className="text-[11px] text-slate-200/85 mt-0.5 leading-snug">
                            {sel.nextTier6.summary}
                          </div>
                          <div
                            className={`mt-1.5 font-mono text-xs font-bold tabular-nums ${
                              snap.cash >= sel.nextTier6.cost ? 'text-emerald-300' : 'text-rose-400'
                            }`}
                          >
                            ${sel.nextTier6.cost.toLocaleString()}
                          </div>
                        </button>
                      ) : sel.type === 'cobalt_9' || sel.type === 'headhunter' ? (
                        <div className="w-full px-3 py-2.5 rounded-lg bg-[#101622] border border-sky-500/40 text-center">
                          <div className="inline-flex items-center justify-center gap-1.5 text-xs font-semibold text-sky-200">
                            <Flame className="w-3.5 h-3.5 text-sky-400" />
                            Tier 6 Apex Fabrication — Coming Soon
                          </div>
                          <div className="text-[10px] font-mono text-slate-400 mt-1">
                            Future blueprint will require rare foundry materials
                          </div>
                        </div>
                      ) : sel.type === 'leviathan' || sel.type === 'scrapyard' || sel.type === 'strike_team' || sel.type === 'void_miner' || sel.type === 'arbalist' || sel.type === 'meltdown' || sel.type === 'harvester' ? (
                        <div className="w-full px-3 py-2.5 rounded-lg bg-[#101622] border border-slate-600/50 text-center">
                          <div className="inline-flex items-center justify-center gap-1.5 text-xs font-semibold text-slate-200">
                            <Lock className="w-3.5 h-3.5 text-sky-400" />
                            Tier 6 Apex — Coming Soon
                          </div>
                          <div className="text-[10px] font-mono text-slate-400 mt-1">
                            Mastery challenge pending future release
                          </div>
                        </div>
                      ) : (
                        <div className="w-full px-3 py-2.5 rounded-lg bg-[#141922] border border-slate-700 text-center">
                          <div className="inline-flex items-center justify-center gap-1.5 text-xs font-semibold text-slate-300">
                            <Lock className="w-3.5 h-3.5 text-amber-400" />
                            Complete {TOWER_CONFIGS[sel.type].name} Challenge to Unlock
                          </div>
                          <div className="text-[10px] font-mono text-slate-400 mt-1">
                            {CHALLENGES.find((c) => c.id === sel.nextTier6!.challengeId)?.name ?? 'Mastery Challenge'} ·{' '}
                            ${sel.nextTier6.cost.toLocaleString()} APEX
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {sel.isOnePath ? (
                    <UpgradeButton
                      label="Upgrade Path"
                      hotkey="E / Ctrl+E Max"
                      tier={sel.topTier}
                      locked={sel.topLocked}
                      upgrade={sel.nextTop}
                      cash={snap.cash}
                      accent="sky"
                      onBuy={() => engineRef.current?.upgradeTower(sel.id, 'top')}
                    />
                  ) : (
                    <>
                      {/* Top Path (keep visible when opposite path is T5 so 1-5 / 2-5 remain buyable) */}
                      {(!sel.nextTier6 || sel.topTier < 5) && (
                        <UpgradeButton
                          label="Top Path"
                          hotkey="E / Ctrl+E Max"
                          tier={sel.topTier}
                          locked={sel.topLocked}
                          upgrade={sel.nextTop}
                          cash={snap.cash}
                          accent="amber"
                          onBuy={() => engineRef.current?.upgradeTower(sel.id, 'top')}
                        />
                      )}
                      {/* Bottom Path (keep visible when opposite path is T5 so 5-1 / 5-2 remain buyable) */}
                      {(!sel.nextTier6 || sel.bottomTier < 5) && (
                        <UpgradeButton
                          label="Bottom Path"
                          hotkey="R / Ctrl+R Max"
                          tier={sel.bottomTier}
                          locked={sel.bottomLocked}
                          upgrade={sel.nextBottom}
                          cash={snap.cash}
                          accent="sky"
                          onBuy={() => engineRef.current?.upgradeTower(sel.id, 'bottom')}
                        />
                      )}
                    </>
                  )}
                </div>
              )}
              </div>

              {/* Sell Button */}
              <button
                onClick={() => engineRef.current?.sellTower(sel.id)}
                className="w-full flex items-center justify-between px-3 py-2 rounded-md bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/40 text-rose-200 text-xs font-semibold transition-colors cursor-pointer tabular-nums"
              >
                <span className="inline-flex items-center gap-1.5">
                  <span>Sell Tower</span>
                  <span className="font-mono text-[10px] text-rose-300/80">[X]</span>
                </span>
                <span className="font-mono">+${sel.sellValue}</span>
              </button>
            </aside>
          )}

          {/* Bottom Hotbar Dock */}
          <div className={`${snap.ac130?.active || snap.saviorCutscene?.active || snap.detour?.cutsceneActive ? 'hidden ' : ''}absolute bottom-2 sm:bottom-3 left-1/2 -translate-x-1/2 z-10 flex flex-col items-center gap-1.5 pointer-events-none max-w-[98vw] sm:max-w-[97vw]`}>
            <div className="flex items-stretch gap-1 sm:gap-1.5 p-1 sm:p-1.5 bg-[#111720]/95 border border-slate-700/85 rounded-xl shadow-2xl pointer-events-auto overflow-x-auto touch-pan-x max-w-full">
              {(snap.detour?.active
                ? snap.unlockedTowers
                : snap.activeChallenge
                ? TOWER_LIST.filter((t) => snap.activeChallenge!.allowedTowers.includes(t))
                : TOWER_LIST.filter((t) => (snap.equippedTowers ?? profile.equippedTowers).includes(t))
              ).map((type, idx) => {
                const cfg = TOWER_CONFIGS[type];
                const placed = snap.counts[type];
                const unlocked = snap.detour?.active
                  ? snap.unlockedTowers.includes(type)
                  : snap.activeChallenge
                  ? snap.activeChallenge.allowedTowers.includes(type)
                  : (snap.equippedTowers ?? profile.equippedTowers).includes(type) &&
                    (snap.isSandbox || snap.unlockedTowers.includes(type));
                const atLimit = placed >= cfg.limit;
                const noWater = cfg.placement === 'water' && !currentMap.hasWater;
                const effectiveCost = Math.round(cfg.cost * (snap.towerCostMult ?? 1));
                const cantAfford = snap.cash < effectiveCost;
                const selected = snap.selectedBuild === type;
                const disabled = !unlocked || atLimit || noWater;
                const slotKeyLabel = idx < 9 ? String(idx + 1) : formatKeyCode(activeKeybinds.towers[type]);
                const placementTag =
                  cfg.placement === 'cliff' ? 'CLIFF' : cfg.placement === 'both' ? 'L/C' : cfg.placement === 'water' ? 'WATER' : null;

                return (
                  <button
                    key={type}
                    onClick={() => {
                      if (disabled) return;
                      engineRef.current?.setSelectedBuild(selected ? null : type);
                    }}
                    disabled={disabled}
                    className={`min-w-[104px] sm:min-w-[144px] max-w-[140px] sm:max-w-[168px] shrink-0 text-left px-2 sm:px-2.5 py-1.5 sm:py-2 rounded-lg border transition-all duration-150 ease-out flex flex-col justify-between gap-1 ${
                      selected
                        ? 'bg-amber-500/22 border-amber-400 -translate-y-1 deploy-slot-active cursor-pointer'
                        : disabled
                        ? 'bg-[#151b24] border-slate-800 opacity-50 cursor-not-allowed'
                        : cantAfford
                        ? 'bg-[#171f2b] border-slate-700 opacity-80 hover:border-slate-500 cursor-pointer'
                        : 'bg-[#171f2b] border-slate-700 hover:border-amber-400/75 hover:-translate-y-0.5 active:scale-[0.97] cursor-pointer'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 font-semibold text-xs sm:text-[13px] text-white whitespace-nowrap">
                        {unlocked ? towerIcon(type) : <Lock className="w-3.5 h-3.5 text-slate-500 shrink-0" />}
                        <span>{cfg.name}</span>
                      </span>
                      <span className={`font-mono text-[10px] shrink-0 px-1 rounded bg-slate-900/75 ${selected ? 'text-amber-300 font-bold' : 'text-slate-300'}`}>
                        {slotKeyLabel}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2 text-xs tabular-nums whitespace-nowrap">
                      <span className={`font-mono font-semibold ${!unlocked ? 'text-slate-500' : cantAfford ? 'text-rose-400' : 'text-emerald-300'}`}>
                        {!unlocked ? 'Locked' : `$${effectiveCost}`}
                      </span>
                      <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-slate-300 shrink-0">
                        {placementTag && unlocked && !noWater && (
                          <span className="text-[9px] font-bold tracking-wider text-sky-300/90 uppercase">
                            {placementTag}
                          </span>
                        )}
                        <span>
                          {!unlocked ? '—' : noWater ? 'No Water' : `${placed}/${cfg.limit}`}
                        </span>
                      </span>
                    </div>
                  </button>
                );
              })}

              {/* Divider before Commander Ability */}
              <div className="w-px bg-slate-700/80 my-1" />

              {/* Rechargeable Commander Airstrike Ability Button */}
              <button
                onClick={() => engineRef.current?.toggleAirstrikeTargeting()}
                disabled={!!snap.airstrikeDisabled || (snap.airstrike.charges <= 0 && !snap.airstrike.targeting)}
                title={
                  snap.airstrikeDisabled
                    ? 'Airstrike disabled by Jammed Comms modifier'
                    : `Carpet-bomb a target zone. Recharges +1 charge every 5 waves (stacks). Holding unused charges grants +$${snap.airstrike.unusedBonusPerWave}/wave per charge. Earned: $${snap.airstrike.totalBonusEarned}`
                }
                className={`w-28 sm:w-36 shrink-0 text-left px-2.5 py-2 rounded-lg border transition-all duration-150 ease-out flex flex-col justify-between ${
                  snap.airstrikeDisabled
                    ? 'bg-[#15151d] border-rose-900/60 opacity-55 cursor-not-allowed'
                    : snap.airstrike.targeting
                    ? 'bg-orange-500/25 border-orange-400 -translate-y-1 cursor-pointer'
                    : snap.airstrike.charges > 0
                    ? 'bg-orange-950/35 border-orange-500/60 hover:border-orange-400 hover:-translate-y-0.5 active:scale-[0.97] cursor-pointer'
                    : 'bg-[#151b24] border-slate-800 opacity-55 cursor-not-allowed'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-xs sm:text-sm text-white">
                    <Plane className={`w-4 h-4 ${snap.airstrikeDisabled ? 'text-rose-500' : 'text-orange-400'}`} />
                    Airstrike
                  </span>
                  <span className="font-mono text-[10px] text-slate-400">
                    {snap.airstrikeDisabled ? 'OFF' : formatKeyCode(activeKeybinds.airstrike)}
                  </span>
                </div>
                <div className="flex items-center justify-between text-[11px] tabular-nums">
                  {snap.airstrikeDisabled ? (
                    <span className="font-mono font-semibold text-rose-400">JAMMED</span>
                  ) : (
                    <>
                      <span
                        className={`font-mono font-semibold ${
                          snap.airstrike.charges > 0 ? 'text-orange-300' : 'text-slate-400'
                        }`}
                      >
                        {snap.airstrike.charges}x
                        {snap.airstrike.charges > 0
                          ? ` (+$${snap.airstrike.charges * snap.airstrike.unusedBonusPerWave}/w)`
                          : ''}
                      </span>
                      <span className="font-mono text-slate-400">
                        {snap.wave < snap.maxWaves ? `+1/${snap.airstrike.nextChargeInWaves}w` : 'Max'}
                      </span>
                    </>
                  )}
                </div>
              </button>

              {(snap.selectedBuild || snap.airstrike.targeting) && (
                <button
                  onClick={() => {
                    engineRef.current?.setSelectedBuild(null);
                    if (snap.airstrike.targeting) engineRef.current?.toggleAirstrikeTargeting();
                  }}
                  className="px-3 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium cursor-pointer"
                >
                  Cancel
                </button>
              )}
            </div>

            <div className="text-[11px] text-slate-300/85 bg-[#0d1117]/75 px-3 py-0.5 rounded whitespace-nowrap">
              WASD Fly · Scroll Zoom · Right-Drag Orbit · Hotkeys Place · {formatKeyCode(activeKeybinds.airstrike)} Airstrike · E/R Upgrade · X Sell · Esc Cancel
            </div>
          </div>

          {/* JTAC Controllable VTOL Top HUD Strip */}
          {snap.vtol?.active && (
            <div className="absolute top-16 left-1/2 -translate-x-1/2 z-20 flex items-center gap-3 px-4 py-2 rounded-lg bg-[#091522]/94 border border-cyan-400/70 shadow-lg pointer-events-auto">
              <Plane className="w-4 h-4 text-cyan-300" />
              <span className="font-mono text-xs font-bold tracking-wider uppercase text-cyan-200 tabular-nums">
                VTOL ACTIVE · WASD TO FLY · {snap.vtol.remaining.toFixed(1)}s
              </span>
              <button
                onClick={() => engineRef.current?.dismissVtol()}
                className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 border border-slate-600 text-[11px] font-bold uppercase text-slate-100 flex items-center gap-1 cursor-pointer"
              >
                <X className="w-3 h-3" />
                Exit
              </button>
            </div>
          )}

          {/* AC-130 Gun-Operator Fullscreen HUD */}
          {snap.ac130?.active && (() => {
            const ac = snap.ac130!;
            const optic = ac.optic;
            const tintClass =
              optic === 'nvg'
                ? 'bg-emerald-950/32 shadow-[inset_0_0_160px_rgba(2,24,12,0.82)]'
                : optic === 'whot'
                ? 'bg-slate-950/24 shadow-[inset_0_0_170px_rgba(0,0,0,0.84)]'
                : 'shadow-[inset_0_0_140px_rgba(0,0,0,0.68)]';
            const lineColor =
              optic === 'nvg'
                ? 'border-emerald-300 text-emerald-200'
                : optic === 'whot'
                ? 'border-slate-100 text-slate-100'
                : 'border-amber-300 text-amber-200';
            const barAccent =
              optic === 'nvg'
                ? 'bg-emerald-400'
                : optic === 'whot'
                ? 'bg-slate-100'
                : 'bg-amber-400';
            const sortiePct = ac.sortieDuration > 0
              ? Math.max(0, Math.min(100, (ac.sortieRemaining / ac.sortieDuration) * 100))
              : 0;
            const opticLabel = optic === 'whot' ? 'WHOT IR' : optic === 'nvg' ? 'NVG' : 'OPTICAL';

            return (
              <div className="absolute inset-0 z-20 pointer-events-none overflow-hidden select-none">
                {/* Optic Tint & Vignette (no backdrop-blur over WebGL) */}
                <div className={`absolute inset-0 transition-colors duration-150 ${tintClass}`} />
                {optic === 'whot' && (
                  <div
                    className="absolute inset-0 opacity-12"
                    style={{
                      backgroundImage:
                        'repeating-linear-gradient(0deg, rgba(255,255,255,0.18) 0px, rgba(255,255,255,0.18) 1px, transparent 1px, transparent 4px)',
                    }}
                  />
                )}
                {optic === 'nvg' && (
                  <div
                    className="absolute inset-0 opacity-15"
                    style={{
                      backgroundImage:
                        'repeating-linear-gradient(0deg, rgba(74,222,128,0.22) 0px, rgba(74,222,128,0.22) 1px, transparent 1px, transparent 4px)',
                    }}
                  />
                )}

                {/* Corner Sensor Frame Brackets */}
                <div className={`absolute top-16 left-6 w-10 h-10 border-t-2 border-l-2 opacity-75 ${lineColor}`} />
                <div className={`absolute top-16 right-6 w-10 h-10 border-t-2 border-r-2 opacity-75 ${lineColor}`} />
                <div className={`absolute bottom-28 left-6 w-10 h-10 border-b-2 border-l-2 opacity-75 ${lineColor}`} />
                <div className={`absolute bottom-28 right-6 w-10 h-10 border-b-2 border-r-2 opacity-75 ${lineColor}`} />

                {/* Top Telemetry & Controls Bar */}
                <div className="absolute top-3 left-3 right-3 flex flex-wrap items-center justify-between gap-2 px-4 py-2 rounded-lg bg-[#090d12]/90 border border-slate-700/80 shadow-xl pointer-events-auto">
                  <div className="flex items-center gap-4 text-xs font-mono tabular-nums">
                    <span className={`inline-flex items-center gap-1.5 font-bold tracking-wider uppercase ${optic === 'nvg' ? 'text-emerald-300' : optic === 'whot' ? 'text-white' : 'text-amber-300'}`}>
                      <Plane className="w-4 h-4" />
                      AC-130 Spectre
                    </span>
                    <span className="text-slate-300 hidden sm:inline">
                      HDG {String(ac.headingDeg).padStart(3, '0')}°
                    </span>
                    <span className="text-slate-400 hidden md:inline">
                      ORB {ac.orbitX.toFixed(0)}, {ac.orbitZ.toFixed(0)}
                    </span>
                  </div>

                  {/* Sortie Fuel / Time Remaining */}
                  <div className="flex items-center gap-2.5 min-w-[160px]">
                    <span className="font-mono text-[10px] uppercase tracking-wider text-slate-400">Sortie</span>
                    <div className="w-24 sm:w-32 h-2 rounded-sm bg-slate-800 overflow-hidden">
                      <div
                        className={`h-full transition-all duration-100 ${ac.sortieRemaining < 6 ? 'bg-rose-400' : barAccent}`}
                        style={{ width: `${sortiePct}%` }}
                      />
                    </div>
                    <span className={`font-mono text-xs font-bold tabular-nums w-9 text-right ${ac.sortieRemaining < 6 ? 'text-rose-300' : 'text-white'}`}>
                      {ac.sortieRemaining.toFixed(1)}s
                    </span>
                  </div>

                  {/* Optic & Exit Controls */}
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => engineRef.current?.cycleAc130Optic()}
                      className="px-2.5 py-1 rounded border border-slate-600 bg-slate-900/90 hover:bg-slate-800 text-slate-100 font-mono text-[11px] font-semibold tracking-wide cursor-pointer transition-colors"
                    >
                      Optic: {opticLabel} <span className="text-slate-400">[T]</span>
                    </button>
                    <button
                      onClick={() => engineRef.current?.exitAc130Mode(true)}
                      className="px-2.5 py-1 rounded border border-rose-500/70 bg-rose-500/20 hover:bg-rose-500/35 text-rose-200 font-mono text-[11px] font-semibold tracking-wide cursor-pointer transition-colors"
                    >
                      Exit <span className="text-rose-300/80">[ESC]</span>
                    </button>
                  </div>
                </div>

                {/* Mouse-Tracking Dynamic Weapon Reticle */}
                <div
                  className="absolute -translate-x-1/2 -translate-y-1/2"
                  style={{ left: `${ac.aimX * 100}%`, top: `${ac.aimY * 100}%` }}
                >
                  {ac.weapon === 'gatling_25' && (
                    <div className="relative w-12 h-12">
                      <span className={`absolute top-1/2 left-0 w-3.5 border-t-2 -translate-y-1/2 ${lineColor}`} />
                      <span className={`absolute top-1/2 right-0 w-3.5 border-t-2 -translate-y-1/2 ${lineColor}`} />
                      <span className={`absolute left-1/2 top-0 h-3.5 border-l-2 -translate-x-1/2 ${lineColor}`} />
                      <span className={`absolute left-1/2 bottom-0 h-3.5 border-l-2 -translate-x-1/2 ${lineColor}`} />
                      <span className={`absolute top-1/2 left-1/2 w-1.5 h-1.5 rounded-full -translate-x-1/2 -translate-y-1/2 ${barAccent}`} />
                      <span className={`absolute top-full left-1/2 -translate-x-1/2 mt-1 font-mono text-[9px] tracking-widest uppercase whitespace-nowrap ${lineColor}`}>
                        25mm
                      </span>
                    </div>
                  )}
                  {ac.weapon === 'bofors_40' && (
                    <div className="relative w-20 h-20">
                      <span className={`absolute top-0 left-0 w-4 h-4 border-t-2 border-l-2 ${lineColor}`} />
                      <span className={`absolute top-0 right-0 w-4 h-4 border-t-2 border-r-2 ${lineColor}`} />
                      <span className={`absolute bottom-0 left-0 w-4 h-4 border-b-2 border-l-2 ${lineColor}`} />
                      <span className={`absolute bottom-0 right-0 w-4 h-4 border-b-2 border-r-2 ${lineColor}`} />
                      <span className={`absolute top-1/2 left-1/2 w-5 border-t -translate-x-1/2 -translate-y-1/2 ${lineColor}`} />
                      <span className={`absolute top-1/2 left-1/2 h-5 border-l -translate-x-1/2 -translate-y-1/2 ${lineColor}`} />
                      <span className={`absolute top-full left-1/2 -translate-x-1/2 mt-1 font-mono text-[9px] tracking-widest uppercase whitespace-nowrap ${lineColor}`}>
                        40mm AP
                      </span>
                    </div>
                  )}
                  {ac.weapon === 'howitzer_105' && (
                    <div className={`relative w-32 h-32 rounded-full border-2 border-dashed ${lineColor}`}>
                      <span className={`absolute top-1/2 left-1/2 w-8 h-8 rounded-full border -translate-x-1/2 -translate-y-1/2 ${lineColor}`} />
                      <span className={`absolute top-1/2 left-1/2 w-2 h-2 rounded-full -translate-x-1/2 -translate-y-1/2 ${barAccent}`} />
                      <span className={`absolute top-1/2 -left-3 w-3 border-t-2 -translate-y-1/2 ${lineColor}`} />
                      <span className={`absolute top-1/2 -right-3 w-3 border-t-2 -translate-y-1/2 ${lineColor}`} />
                      <span className={`absolute -top-3 left-1/2 h-3 border-l-2 -translate-x-1/2 ${lineColor}`} />
                      <span className={`absolute -bottom-3 left-1/2 h-3 border-l-2 -translate-x-1/2 ${lineColor}`} />
                      <span className={`absolute top-full left-1/2 -translate-x-1/2 mt-2 font-mono text-[9px] tracking-widest uppercase whitespace-nowrap ${lineColor}`}>
                        105mm HE
                      </span>
                    </div>
                  )}
                </div>

                {/* Bottom 3-Weapon Bay Dock */}
                <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex flex-col items-center gap-1.5 max-w-[96vw]">
                  <div className="flex items-stretch gap-2 p-1.5 rounded-xl bg-[#090d12]/92 border border-slate-700/85 shadow-2xl pointer-events-auto">
                    {ac.weapons.map((w, idx) => {
                      const active = ac.weapon === w.id;
                      const ammoPct = w.reloading
                        ? Math.max(0, Math.min(100, w.reloadProgress * 100))
                        : w.maxAmmo > 0
                        ? Math.max(0, Math.min(100, (w.ammo / w.maxAmmo) * 100))
                        : 0;
                      return (
                        <button
                          key={w.id}
                          onClick={() => engineRef.current?.setAc130Weapon(w.id)}
                          className={`w-[120px] sm:w-[152px] px-3 py-2 rounded-lg border text-left transition-all cursor-pointer ${
                            active
                              ? optic === 'nvg'
                                ? 'bg-emerald-500/20 border-emerald-400'
                                : optic === 'whot'
                                ? 'bg-slate-200/18 border-white'
                                : 'bg-amber-500/20 border-amber-400'
                              : 'bg-slate-900/75 border-slate-700 hover:border-slate-500'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-1 mb-1">
                            <span className={`font-mono text-[11px] font-bold truncate ${active ? 'text-white' : 'text-slate-300'}`}>
                              {w.label}
                            </span>
                            <span className="font-mono text-[10px] text-slate-400 shrink-0">[{idx + 1}]</span>
                          </div>
                          <div className="flex items-center justify-between text-[10px] font-mono tabular-nums mb-1">
                            <span className={w.reloading ? 'text-amber-300 font-bold' : 'text-slate-200'}>
                              {w.reloading ? 'RELOAD' : `${w.ammo}/${w.maxAmmo}`}
                            </span>
                            <span className="text-slate-400">
                              {w.id === 'gatling_25' ? 'FAST' : w.id === 'bofors_40' ? 'AP' : 'SPLASH'}
                            </span>
                          </div>
                          <div className="h-1.5 w-full rounded-sm bg-slate-800 overflow-hidden">
                            <div
                              className={`h-full transition-all duration-75 ${w.reloading ? 'bg-amber-400' : barAccent}`}
                              style={{ width: `${ammoPct}%` }}
                            />
                          </div>
                        </button>
                      );
                    })}
                  </div>
                  <div className="text-[11px] font-mono text-slate-200/85 bg-[#090d12]/80 px-3 py-0.5 rounded whitespace-nowrap">
                    WASD Fly Orbit · Mouse Aim · Hold LMB Fire · 1/2/3 Weapon · T Optic · Esc Exit
                  </div>
                </div>
              </div>
            );
          })()}

          {/* Missing Cave Proximity / Active Anomaly HUD Prompts */}
          {!snap.saviorCutscene?.active && !snap.ac130?.active && snap.voidCave?.present && (
            <>
              {snap.voidCave.activated && (
                <div className="absolute top-[60px] right-3 z-10 px-3 py-1.5 rounded-lg bg-[#1d0f28]/95 border border-fuchsia-400/70 shadow-lg flex items-center gap-2 text-xs font-mono pointer-events-none">
                  <Zap className="w-3.5 h-3.5 text-fuchsia-300" />
                  <span className="font-bold text-fuchsia-200 tracking-wide">VOID ANOMALY · ENEMIES 3× HP</span>
                </div>
              )}
              {!snap.voidCave.activated && snap.voidCave.near && (
                <div className="absolute top-24 left-1/2 -translate-x-1/2 z-20 flex items-center gap-3 px-4 py-2.5 rounded-xl bg-[#160e20]/96 border border-fuchsia-400/80 shadow-2xl pointer-events-auto">
                  <div className="text-xs">
                    <div className="font-mono font-bold tracking-wider text-fuchsia-300 uppercase">
                      Missing Cave Discovered
                    </div>
                    <div className="text-slate-200 text-[11px]">
                      Unsealing the cave makes all enemies <strong className="text-rose-300">3× stronger</strong>. Defeat the boss to unlock Voidminer!
                    </div>
                  </div>
                  <button
                    onClick={() => engineRef.current?.interactWithMissingCave()}
                    className="px-3.5 py-2 rounded-lg bg-fuchsia-500 hover:bg-fuchsia-400 text-slate-950 font-mono text-xs font-bold uppercase tracking-wide cursor-pointer shrink-0 transition-colors"
                  >
                    Unseal Cave [F]
                  </button>
                </div>
              )}
            </>
          )}

          {/* The Detour: Life-Support & Ship Repair HUD Bar */}
          {snap.detour?.active && !snap.detour.cutsceneActive && !snap.ac130?.active && (() => {
            const dt = snap.detour!;
            const o2Low = dt.oxygen <= 28;
            const heatHigh = dt.heat >= 78;
            const canO2 = snap.cash >= dt.refillO2Cost && dt.oxygen < 99;
            const canVent = snap.cash >= dt.ventHeatCost && dt.heat > 10;
            const canRepair = dt.repairStage < dt.maxRepairStages && snap.cash >= dt.repairCost;
            return (
              <div className="pointer-events-auto absolute top-[62px] left-1/2 -translate-x-1/2 z-10 flex flex-wrap items-center justify-center gap-2 px-3 py-1.5 bg-[#15100e]/95 border border-orange-500/45 rounded-xl shadow-xl max-w-[96vw]">
                {/* Oxygen Gauge */}
                <div className="flex items-center gap-2">
                  <div className="w-24 sm:w-28">
                    <div className="flex justify-between text-[10px] font-mono leading-none mb-1">
                      <span className={o2Low ? 'text-rose-300 font-bold' : 'text-cyan-300'}>O₂</span>
                      <span className={`tabular-nums ${o2Low ? 'text-rose-300 font-bold' : 'text-slate-200'}`}>{dt.oxygen}%</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-slate-800 overflow-hidden">
                      <div
                        className={`h-full transition-all duration-150 ${o2Low ? 'bg-rose-400' : 'bg-cyan-400'}`}
                        style={{ width: `${dt.oxygen}%` }}
                      />
                    </div>
                  </div>
                  <button
                    disabled={!canO2}
                    onClick={() => engineRef.current?.refillDetourOxygen()}
                    className={`px-2 py-1 rounded text-[10px] font-mono font-bold border transition-colors whitespace-nowrap ${
                      canO2
                        ? 'bg-cyan-500/20 hover:bg-cyan-500/35 border-cyan-400/70 text-cyan-200 cursor-pointer'
                        : 'bg-slate-900 border-slate-700 text-slate-500 cursor-not-allowed'
                    }`}
                  >
                    +O₂ ${dt.refillO2Cost}
                  </button>
                </div>

                <div className="w-px h-6 bg-slate-700/80 hidden sm:block" />

                {/* Thermal / Heat Gauge */}
                <div className="flex items-center gap-2">
                  <div className="w-24 sm:w-28">
                    <div className="flex justify-between text-[10px] font-mono leading-none mb-1">
                      <span className={heatHigh ? 'text-orange-300 font-bold' : 'text-amber-300'}>
                        {dt.heatwaveActive ? 'HEATWAVE' : 'THERMALS'}
                      </span>
                      <span className={`tabular-nums ${heatHigh ? 'text-rose-300 font-bold' : 'text-slate-200'}`}>{dt.heat}%</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-slate-800 overflow-hidden">
                      <div
                        className={`h-full transition-all duration-150 ${dt.heat >= 90 ? 'bg-rose-500' : heatHigh ? 'bg-orange-400' : 'bg-amber-400'}`}
                        style={{ width: `${dt.heat}%` }}
                      />
                    </div>
                  </div>
                  <button
                    disabled={!canVent}
                    onClick={() => engineRef.current?.ventDetourThermals()}
                    className={`px-2 py-1 rounded text-[10px] font-mono font-bold border transition-colors whitespace-nowrap ${
                      canVent
                        ? 'bg-amber-500/20 hover:bg-amber-500/35 border-amber-400/70 text-amber-200 cursor-pointer'
                        : 'bg-slate-900 border-slate-700 text-slate-500 cursor-not-allowed'
                    }`}
                  >
                    Vent ${dt.ventHeatCost}
                  </button>
                </div>

                <div className="w-px h-6 bg-slate-700/80 hidden sm:block" />

                {/* Ship Repair Progress */}
                <div className="flex items-center gap-2">
                  <div className="w-24 sm:w-28">
                    <div className="flex justify-between text-[10px] font-mono leading-none mb-1">
                      <span className="text-emerald-300">SHIP</span>
                      <span className="tabular-nums text-emerald-200">{dt.repairPct}%</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-slate-800 overflow-hidden">
                      <div
                        className="h-full bg-emerald-400 transition-all duration-200"
                        style={{ width: `${dt.repairPct}%` }}
                      />
                    </div>
                  </div>
                  <button
                    disabled={!canRepair}
                    onClick={() => engineRef.current?.repairDetourShip()}
                    className={`px-2.5 py-1 rounded text-[10px] font-mono font-bold border transition-colors whitespace-nowrap ${
                      dt.repairStage >= dt.maxRepairStages
                        ? 'bg-emerald-500/20 border-emerald-400/60 text-emerald-200 cursor-default'
                        : canRepair
                        ? dt.awaitingLaunch
                          ? 'bg-emerald-400 hover:bg-emerald-300 border-emerald-200 text-slate-950 animate-pulse cursor-pointer'
                          : 'bg-emerald-500/25 hover:bg-emerald-500/40 border-emerald-400/75 text-emerald-200 cursor-pointer'
                        : 'bg-slate-900 border-slate-700 text-slate-500 cursor-not-allowed'
                    }`}
                  >
                    {dt.repairStage >= dt.maxRepairStages
                      ? 'LAUNCH READY'
                      : `Repair $${dt.repairCost}`}
                  </button>
                </div>
              </div>
            );
          })()}

          {/* The Detour Crash-Landing Cutscene Overlay */}
          {snap.detour?.cutsceneActive && (() => {
            const dt = snap.detour!;
            const pct = dt.cutsceneDuration > 0 ? Math.max(0, Math.min(100, (dt.cutsceneElapsed / dt.cutsceneDuration) * 100)) : 0;
            const accent =
              dt.cutsceneBeat === 'crash'
                ? 'text-orange-300 border-orange-500/70'
                : dt.cutsceneBeat === 'breach'
                ? 'text-rose-300 border-rose-500/70'
                : dt.cutsceneBeat === 'swarm'
                ? 'text-amber-300 border-amber-400/70'
                : 'text-emerald-300 border-emerald-400/70';
            return (
              <div className="pointer-events-auto fixed inset-0 z-30 flex flex-col justify-between">
                <div className="bg-black/92 px-6 py-4 flex items-center justify-between border-b border-orange-500/35">
                  <div className="flex items-center gap-3">
                    <span className="px-2 py-0.5 rounded bg-orange-500/20 border border-orange-400/60 text-orange-200 font-mono text-[10px] font-bold tracking-widest uppercase">
                      Event · The Detour
                    </span>
                    <span className="text-xs font-mono text-slate-300 uppercase tracking-wider">
                      Uncharted Volcanic Planet · Crash Landing
                    </span>
                  </div>
                  <button
                    onClick={() => engineRef.current?.skipDetourCutscene()}
                    className="px-3.5 py-1.5 rounded-md bg-slate-800 hover:bg-slate-700 border border-slate-600 text-xs font-mono font-semibold text-slate-100 cursor-pointer transition-colors"
                  >
                    Skip Cutscene [Space]
                  </button>
                </div>

                <div className="bg-black/92 px-6 py-5 border-t border-orange-500/35 flex flex-col items-center gap-2.5 text-center">
                  <div className={`px-3 py-0.5 rounded border font-mono text-[11px] font-bold tracking-widest uppercase ${accent}`}>
                    {dt.cutsceneTitle}
                  </div>
                  <p className="text-sm sm:text-base text-slate-100 max-w-2xl leading-relaxed">
                    {dt.cutsceneBody}
                  </p>
                  <div className="w-full max-w-xl h-1 rounded-full bg-slate-800 overflow-hidden mt-1">
                    <div className="h-full bg-orange-400 transition-all duration-100" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              </div>
            );
          })()}

          {/* Void Miner Savior Cutscene Cinematic Overlay */}
          {snap.saviorCutscene?.active && (() => {
            const sc = snap.saviorCutscene!;
            const pct = sc.duration > 0 ? Math.max(0, Math.min(100, (sc.elapsed / sc.duration) * 100)) : 0;
            const accent =
              sc.beat === 'power_loss'
                ? 'text-rose-400 border-rose-500/70'
                : sc.beat === 'rift_open'
                ? 'text-fuchsia-300 border-fuchsia-400/70'
                : sc.beat === 'revive'
                ? 'text-cyan-300 border-cyan-400/70'
                : 'text-amber-300 border-amber-400/80';
            return (
              <div className="absolute inset-0 z-30 pointer-events-none flex flex-col justify-between overflow-hidden select-none">
                {/* Cinematic Top Letterbox Bar */}
                <div className="w-full h-14 sm:h-16 bg-black/95 border-b border-slate-800/80 flex items-center justify-between px-5 pointer-events-auto">
                  <div className="flex items-center gap-3 font-mono text-xs tracking-widest uppercase">
                    <span className={`font-bold ${sc.droneOnline ? 'text-emerald-400' : 'text-rose-400'}`}>
                      {sc.droneOnline ? 'DRONE ONLINE · 100%' : 'DRONE STATUS · OFFLINE'}
                    </span>
                    <span className="text-slate-500 hidden sm:inline">·</span>
                    <span className="text-fuchsia-300/90 hidden sm:inline">MISSING CAVE FINALE</span>
                  </div>
                  <button
                    onClick={() => engineRef.current?.skipSaviorCutscene()}
                    className="px-3 py-1 rounded border border-slate-600 bg-slate-900 hover:bg-slate-800 text-slate-200 font-mono text-[11px] font-semibold tracking-wider uppercase cursor-pointer transition-colors"
                  >
                    Skip [Space]
                  </button>
                </div>

                {/* Power-loss scanline flicker overlay (no backdrop-blur over WebGL) */}
                {sc.beat === 'power_loss' && (
                  <div
                    className="absolute inset-0 opacity-20 pointer-events-none"
                    style={{
                      backgroundImage:
                        'repeating-linear-gradient(0deg, rgba(244,63,94,0.35) 0px, rgba(244,63,94,0.35) 2px, transparent 2px, transparent 6px)',
                    }}
                  />
                )}

                {/* Center Hero Unlock Stamp */}
                {sc.unlockedReward && (
                  <div className="mx-auto my-auto px-7 py-4 rounded-xl bg-[#0d0714]/92 border-2 border-fuchsia-400/90 text-center shadow-2xl">
                    <div className="font-mono text-[11px] tracking-[0.28em] text-amber-300 uppercase mb-1">
                      Savior of the Drone
                    </div>
                    <div
                      className="text-3xl sm:text-5xl font-bold text-white tracking-tight"
                      style={{ fontFamily: 'var(--font-display)' }}
                    >
                      VOIDMINER UNLOCKED
                    </div>
                    <div className="font-mono text-xs text-emerald-300 mt-1.5">
                      +1,000 CR · Void Savior Badge Earned
                    </div>
                  </div>
                )}

                {/* Cinematic Bottom Letterbox Caption Bar */}
                <div className="w-full bg-black/95 border-t border-slate-800/80 px-5 sm:px-8 py-4 space-y-2.5">
                  <div className="max-w-3xl mx-auto text-center">
                    <div className={`inline-block font-mono text-xs font-bold tracking-[0.2em] uppercase border-b pb-0.5 mb-1 ${accent}`}>
                      {sc.captionTitle}
                    </div>
                    <p className="text-sm sm:text-base text-slate-100 leading-snug">
                      {sc.captionBody}
                    </p>
                  </div>
                  <div className="max-w-xl mx-auto h-1.5 rounded-sm bg-slate-800 overflow-hidden">
                    <div
                      className={`h-full transition-all duration-100 ${
                        sc.beat === 'power_loss'
                          ? 'bg-rose-500'
                          : sc.beat === 'rift_open'
                          ? 'bg-fuchsia-400'
                          : sc.beat === 'revive'
                          ? 'bg-cyan-400'
                          : 'bg-amber-400'
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              </div>
            );
          })()}
        </>
      )}

      {/* Victory / Defeat — After-Action Report (AAR) Summary Screen */}
      {snap && (snap.phase === 'victory' || snap.phase === 'defeat') && (() => {
        const aar = snap.afterAction;
        const maxBarDmg = aar
          ? Math.max(1, aar.airstrikeDamage, ...aar.rows.map((r) => r.damage))
          : 1;
        const airstrikeShare =
          aar && aar.totalDamage > 0
            ? Math.round((aar.airstrikeDamage / aar.totalDamage) * 1000) / 10
            : 0;
        return (
          <div className="absolute inset-0 z-30 flex items-center justify-center bg-[#0d1117]/78 p-4 sm:p-6 pointer-events-auto">
            <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-[#111720] border border-slate-700 rounded-xl p-5 sm:p-6 shadow-2xl">
              {/* Header */}
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-800 mb-4">
                <div>
                  <p
                    className={`text-[11px] font-mono uppercase tracking-wider mb-0.5 ${
                      snap.phase === 'victory' ? 'text-emerald-400' : 'text-rose-400'
                    }`}
                  >
                    After-Action Report · {snap.phase === 'victory' ? 'Sector Secured' : 'Base Overrun'}
                  </p>
                  <h2
                    className="text-4xl font-bold text-white leading-none"
                    style={{ fontFamily: 'var(--font-display)' }}
                  >
                    {snap.phase === 'victory' ? 'Victory' : 'Defeat'}
                  </h2>
                </div>
                <div className="text-right text-xs font-mono tabular-nums space-y-1">
                  <div className="text-slate-300">
                    {DIFFICULTY_DEFINITIONS[snap.difficulty].name} · {MAP_DEFINITIONS[snap.mapId].name}
                  </div>
                  {snap.isSandbox ? (
                    <span className="text-cyan-300">Sandbox — No Rewards</span>
                  ) : (
                    <div className="text-emerald-300 font-semibold">
                      +{snap.matchCreditsEarned} CR · +{snap.matchXpEarned} XP
                    </div>
                  )}
                </div>
              </div>

              {snap.phase === 'victory' && snap.activeChallenge && (
                <div className="mb-4 px-3 py-2 rounded-lg bg-amber-500/15 border border-amber-400/50 text-amber-200 text-xs font-mono font-semibold flex flex-col items-center justify-center gap-0.5 text-center">
                  <div className="flex items-center gap-2">
                    <Crown className="w-4 h-4 text-amber-300 shrink-0" />
                    Tier 6 Unlocked: {TOWER_CONFIGS[snap.activeChallenge.unlocksTower].name} (
                    {TIER6_UPGRADES[snap.activeChallenge.unlocksTower].name})
                  </div>
                  <div className="text-[11px] text-emerald-300 font-normal">
                    Modifier Unlocked: {snap.activeChallenge.modifierName} (+15% CR &amp; XP in Normal Matches)
                  </div>
                </div>
              )}

              {snap.phase === 'victory' && snap.isProjectMire && (
                <div className="mb-4 px-3 py-2 rounded-lg bg-emerald-500/15 border border-emerald-400/50 text-emerald-200 text-xs font-mono font-semibold flex flex-col items-center justify-center gap-1 text-center">
                  <div className="flex items-center gap-2">
                    <Droplets className="w-4 h-4 text-emerald-300 shrink-0" />
                    Project Mire Cleared · MARKSMAN Tower, +1 Mutagen Core &amp; Recon Sniper Tier 6 Unlocked
                  </div>
                  {snap.mireBadgeAwarded && (
                    <div className="inline-flex items-center gap-1.5 text-[11px] text-amber-300">
                      <Award className="w-3.5 h-3.5 text-amber-300" />
                      Hidden Challenge Complete: MIRE PURIST Badge Earned
                    </div>
                  )}
                </div>
              )}

              {snap.phase === 'victory' && snap.detour?.active && (
                <div className="mb-4 px-3 py-2 rounded-lg bg-orange-500/15 border border-orange-400/55 text-orange-200 text-xs font-mono font-semibold flex flex-col items-center justify-center gap-1 text-center">
                  <div className="flex items-center gap-2">
                    <Flame className="w-4 h-4 text-orange-300 shrink-0" />
                    The Detour Cleared · Ship Launched Home · MELTDOWN Unlocked &amp; +1,200 CR
                  </div>
                </div>
              )}

              {snap.phase === 'victory' && snap.isHarborLeviathan && (
                <div className="mb-4 px-3 py-2 rounded-lg bg-sky-500/15 border border-sky-400/50 text-sky-200 text-xs font-mono font-semibold flex flex-col items-center justify-center gap-1 text-center">
                  <div className="flex items-center gap-2">
                    <Waves className="w-4 h-4 text-sky-300 shrink-0" />
                    Harbor Leviathan Cleared · LEVIATHAN Tower Unlocked &amp; +1,200 CR
                  </div>
                </div>
              )}

              {snap.phase === 'victory' && snap.activeNightmareChapter && (() => {
                const nm = snap.activeNightmareChapter;
                const nextChapter = nm.chapter < 4 ? NIGHTMARE_CHAPTERS.find((c) => c.chapter === nm.chapter + 1) : null;
                return (
                  <div className="mb-4 px-3.5 py-2.5 rounded-lg bg-rose-500/15 border border-rose-400/60 text-rose-100 text-xs font-mono font-semibold flex flex-col items-center justify-center gap-2 text-center">
                    <div className="flex flex-wrap items-center justify-center gap-2">
                      <Skull className="w-4 h-4 text-rose-300 shrink-0" />
                      <span>
                        Nightmare Chapter {nm.roman} Cleared · {nm.title}
                      </span>
                    </div>
                    {nm.unlocksHarvester ? (
                      <div className="inline-flex items-center gap-1.5 text-[11px] text-amber-300">
                        <Crown className="w-3.5 h-3.5 text-amber-300" />
                        {nm.harvesterUnlockedNow
                          ? 'HARVESTER Tower & Nightmare Conqueror Badge Unlocked!'
                          : 'HARVESTER Tower Already Unlocked · Nightmare Campaign Complete'}
                      </div>
                    ) : nextChapter ? (
                      <div className="flex flex-wrap items-center justify-center gap-2">
                        <span className="text-[11px] text-emerald-300 font-normal">
                          Chapter {nextChapter.roman} ({nextChapter.title}) Unlocked
                        </span>
                        <button
                          onClick={() => engineRef.current?.startNightmareChapter(nextChapter.chapter)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-rose-600 hover:bg-rose-500 text-white text-[11px] font-sans font-semibold transition-colors cursor-pointer"
                        >
                          <Play className="w-3 h-3 fill-current" />
                          Play Chapter {nextChapter.roman}
                        </button>
                      </div>
                    ) : null}
                  </div>
                );
              })()}

              {/* Summary KPIs */}
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 mb-4 tabular-nums">
                <div className="bg-[#0c1118] border border-slate-800 rounded-lg px-3 py-2 text-center">
                  <div className="text-[10px] text-slate-400">Waves</div>
                  <div className="font-mono font-semibold text-sm text-white">
                    {snap.wave} / {snap.maxWaves}
                  </div>
                </div>
                <div className="bg-[#0c1118] border border-slate-800 rounded-lg px-3 py-2 text-center">
                  <div className="text-[10px] text-slate-400">Kills</div>
                  <div className="font-mono font-semibold text-sm text-amber-300">{snap.totalKills}</div>
                </div>
                <div className="bg-[#0c1118] border border-slate-800 rounded-lg px-3 py-2 text-center">
                  <div className="text-[10px] text-slate-400">Time</div>
                  <div className="font-mono font-semibold text-sm text-white">{formatTime(snap.elapsedTime)}</div>
                </div>
                <div className="bg-[#0c1118] border border-slate-800 rounded-lg px-3 py-2 text-center">
                  <div className="text-[10px] text-slate-400">Total Dmg</div>
                  <div className="font-mono font-semibold text-sm text-sky-300">
                    {(aar?.totalDamage ?? 0).toLocaleString()}
                  </div>
                </div>
                <div className="col-span-2 sm:col-span-1 bg-[#0c1118] border border-slate-800 rounded-lg px-3 py-2 text-center">
                  <div className="text-[10px] text-slate-400">DMG / $100</div>
                  <div className="font-mono font-semibold text-sm text-emerald-300">
                    {aar?.overallEfficiency ?? 0}
                  </div>
                </div>
              </div>

              {/* Elite Mode Incident Badges */}
              {aar && (snap.difficulty === 'elite' || snap.difficulty === 'expert' || aar.towersDestroyed > 0 || aar.traitorsTurned > 0) && (
                <div className="flex flex-wrap items-center gap-2 mb-4 text-xs font-mono tabular-nums">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-rose-500/15 border border-rose-400/40 text-rose-200">
                    <ShieldAlert className="w-3.5 h-3.5 text-rose-400" />
                    Towers Lost: {aar.towersDestroyed}
                  </span>
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-violet-500/15 border border-violet-400/40 text-violet-200">
                    <Skull className="w-3.5 h-3.5 text-violet-300" />
                    Traitors: {aar.traitorsEliminated} / {aar.traitorsTurned} Neutralized
                  </span>
                </div>
              )}

              {/* Damage Contribution Bar Graph */}
              {aar && (aar.rows.length > 0 || aar.airstrikeDamage > 0) && (
                <div className="bg-[#0c1118] border border-slate-800 rounded-lg p-3.5 mb-4">
                  <div className="flex items-center justify-between mb-2.5">
                    <h3 className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-200">
                      <BarChart3 className="w-3.5 h-3.5 text-amber-400" />
                      Damage Contribution Graph
                    </h3>
                    {aar.mvpTowerType && (
                      <span className="inline-flex items-center gap-1 text-[10px] font-mono text-amber-300">
                        <Crown className="w-3 h-3" />
                        MVP: {TOWER_CONFIGS[aar.mvpTowerType].name}
                      </span>
                    )}
                  </div>
                  <div className="space-y-2">
                    {aar.rows.map((row) => {
                      const isMvp = row.type === aar.mvpTowerType;
                      const widthPct = Math.max(2, (row.damage / maxBarDmg) * 100);
                      return (
                        <div key={row.type} className="text-[11px] font-mono tabular-nums">
                          <div className="flex items-center justify-between mb-0.5">
                            <span className={isMvp ? 'text-amber-300 font-semibold' : 'text-slate-300'}>
                              {row.name}
                              {isMvp ? ' · MVP' : ''}
                            </span>
                            <span className="text-slate-400">
                              <span className="text-white">{row.damage.toLocaleString()}</span> ({row.sharePct}%)
                            </span>
                          </div>
                          <div className="w-full h-2.5 bg-slate-800/90 rounded-sm overflow-hidden">
                            <div
                              className={`h-full rounded-sm transition-all duration-300 ${
                                isMvp ? 'bg-amber-400' : 'bg-sky-400'
                              }`}
                              style={{ width: `${widthPct}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                    {aar.airstrikeDamage > 0 && (
                      <div className="text-[11px] font-mono tabular-nums">
                        <div className="flex items-center justify-between mb-0.5">
                          <span className="text-orange-300">Commander Airstrike</span>
                          <span className="text-slate-400">
                            <span className="text-white">{aar.airstrikeDamage.toLocaleString()}</span> (
                            {airstrikeShare}%)
                          </span>
                        </div>
                        <div className="w-full h-2.5 bg-slate-800/90 rounded-sm overflow-hidden">
                          <div
                            className="h-full rounded-sm bg-orange-400"
                            style={{ width: `${Math.max(2, (aar.airstrikeDamage / maxBarDmg) * 100)}%` }}
                          />
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Tower Efficiency Stats Table */}
              {aar && aar.rows.length > 0 && (
                <div className="bg-[#0c1118] border border-slate-800 rounded-lg overflow-hidden mb-5">
                  <div className="max-h-44 overflow-y-auto">
                    <table className="w-full text-left text-[11px] font-mono tabular-nums">
                      <thead className="sticky top-0 bg-[#151c27] text-slate-400 border-b border-slate-800">
                        <tr>
                          <th className="py-2 px-3 font-medium">Tower</th>
                          <th className="py-2 px-2 font-medium text-right">Dmg</th>
                          <th className="py-2 px-2 font-medium text-right">Kills</th>
                          <th className="py-2 px-2 font-medium text-right">Spent</th>
                          <th className="py-2 px-2 font-medium text-right">DMG/$100</th>
                          <th className="py-2 px-3 font-medium text-right">Lost</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800/70">
                        {aar.rows.map((row) => (
                          <tr key={row.type} className={row.type === aar.mvpTowerType ? 'bg-amber-500/8' : ''}>
                            <td className="py-1.5 px-3 text-slate-200 font-medium">{row.name}</td>
                            <td className="py-1.5 px-2 text-right text-white">{row.damage.toLocaleString()}</td>
                            <td className="py-1.5 px-2 text-right text-amber-300">{row.kills}</td>
                            <td className="py-1.5 px-2 text-right text-slate-300">
                              ${row.invested.toLocaleString()}
                            </td>
                            <td className="py-1.5 px-2 text-right text-emerald-300">{row.efficiency}</td>
                            <td className="py-1.5 px-3 text-right text-rose-300">
                              {row.destroyed > 0 ? row.destroyed : '—'}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center justify-center gap-2.5">
                <button
                  onClick={() => engineRef.current?.restartCurrentMatch()}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-sm transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                  Quick Restart
                </button>
                <button
                  onClick={handleReturnToMenu}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-white font-medium text-sm transition-colors cursor-pointer"
                >
                  <Home className="w-4 h-4" />
                  Menu
                </button>
                <button
                  onClick={() => {
                    const next = MAP_LIST[(MAP_LIST.indexOf(snap.mapId) + 1) % MAP_LIST.length];
                    engineRef.current?.startGame(next, snap.difficulty, snap.isSandbox);
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-white font-medium text-sm transition-colors cursor-pointer"
                >
                  Next Map
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
}

interface UpgradeButtonProps {
  label: string;
  hotkey: string;
  tier: number;
  locked: boolean;
  upgrade: { name: string; cost: number; summary: string; grantsHidden?: boolean } | null;
  cash: number;
  accent: 'amber' | 'sky';
  onBuy: () => void;
}

function UpgradeButton({ label, hotkey, tier, locked, upgrade, cash, accent, onBuy }: UpgradeButtonProps) {
  const canBuy = !!upgrade && !locked && cash >= upgrade.cost;
  const pipActive = accent === 'amber' ? 'bg-amber-400' : 'bg-sky-400';

  return (
    <button
      onClick={onBuy}
      disabled={!canBuy}
      className={`w-full text-left p-2.5 rounded-lg border transition-all duration-150 ease-out ${
        locked
          ? 'bg-[#151a22] border-slate-800 opacity-55 cursor-not-allowed'
          : !upgrade
          ? 'bg-[#151b24] border-slate-800 cursor-default'
          : canBuy
          ? accent === 'amber'
            ? 'upgrade-btn-ready bg-amber-500/14 border-amber-500/60 hover:bg-amber-500/24 hover:border-amber-300 hover:-translate-y-0.5 active:scale-[0.985] cursor-pointer shadow-sm'
            : 'upgrade-btn-ready bg-sky-500/14 border-sky-500/60 hover:bg-sky-500/24 hover:border-sky-300 hover:-translate-y-0.5 active:scale-[0.985] cursor-pointer shadow-sm'
          : 'bg-[#171f2b] border-slate-800 opacity-75 cursor-not-allowed'
      }`}
    >
      <div className="flex items-center justify-between gap-2 mb-1">
        <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-300">
          <span>{label}</span>
          <span className="font-mono text-[10px] text-slate-400">[{hotkey}]</span>
        </span>
        <div className="flex items-center gap-1">
          {[0, 1, 2, 3, 4].map((i) => (
            <span
              key={`${i}-${i < tier ? 'on' : 'off'}`}
              className={`w-2.5 h-1.5 rounded-xs transition-colors duration-200 ${i < tier ? `${pipActive} tier-pip-pop` : 'bg-slate-700'}`}
            />
          ))}
        </div>
      </div>

      {locked ? (
        <div className="flex items-center gap-1.5 text-xs text-slate-400">
          <Lock className="w-3 h-3" />
          {tier >= 2 ? 'Capped at Tier 2' : 'Locked by branching path'}
        </div>
      ) : !upgrade ? (
        <div className="text-xs font-mono text-emerald-400">Max Tier</div>
      ) : (
        <>
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-white truncate">{upgrade.name}</span>
            <span
              className={`text-xs font-mono font-semibold tabular-nums shrink-0 ${
                cash >= upgrade.cost ? 'text-emerald-300' : 'text-rose-400'
              }`}
            >
              ${upgrade.cost}
            </span>
          </div>
          <div className="text-[11px] text-slate-400 leading-snug mt-0.5">{upgrade.summary}</div>
        </>
      )}
    </button>
  );
}
