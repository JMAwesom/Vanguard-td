import React, { useCallback, useEffect, useRef, useState } from 'react';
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
  Eye,
  EyeOff,
  FastForward,
  Flame,
  FlaskConical,
  Globe2,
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
import { GlobalCampaignModal } from './components/GlobalCampaignModal';
import { ArmoryModBayModal } from './components/ArmoryModBayModal';
import { TacticalLoadingScreen } from './components/TacticalLoadingScreen';
import { HumveeConvoyScreen } from './components/HumveeConvoyScreen';
import { OrbitalLaserTabletModal } from './components/OrbitalLaserTabletModal';
import { hasModBay, type ModBayTowerType, type TowerModId } from './game/mods';
import { getResolvedTowerDef } from './game/towers';
import { CAMPAIGN_OPERATIONS, CONTRACTS_LEVEL_REQ, FORGE_LEVEL_REQ } from './game/campaign';
import type { LobbyActivePrompt, LobbyStationId } from './game/commandLobbyScene';
import { TowerCompareModal } from './components/TowerCompareModal';
import { InlineSpecializationPicker, type InlinePickerOption } from './components/InlineSpecializationPicker';
import {
  AIR_NATIONS,
  AIR_NATION_META,
  AVIATION_NATION_SUMMARIES,
  HELI_DOCTRINE_SPECS,
  isAviationTowerType,
  type AirNation,
} from './game/aviationData';
import {
  AudioRadioModal,
  DogTagCard,
  RadioWaveBanner,
  StampedReportBadge,
} from './components/MilitaryUI';
import { TacticalCommsFeed } from './components/TacticalCommsFeed';
import { GameEventDef } from './game/events';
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
  DAMAGE_TYPE_META,
  TacticalStance,
  getUpgradePillsAndLore,
} from './game/combatRules';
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
  DETOUR_CLEAN_ESCAPE_BADGE_ID,
  DETOUR_DRAGGED_DOWN_BADGE_ID,
  DETOUR_SURVIVOR_BADGE_ID,
  NIGHTMARE_CHAPTERS,
  NIGHTMARE_CONQUEROR_BADGE_ID,
  STRIKE_TEAM_CONTRACTS_REQUIRED,
  CONTRACT_UNLOCK_TOWERS,
  CONTRACT_TOWER_META,
  CONTRACTS_UNLOCK_LEVEL,
  FORGE_UNLOCK_LEVEL,
  ForgeBlueprintTower,
  CUSTOM_MODIFIERS,
  CUSTOM_CHALLENGE_PRESETS,
  getModifierBonusPct,
  getChallengeLoadoutStatus,
  TOWER_SHOP_ITEMS,
  UNOBTAINABLE_TOWERS,
  MASTERY_SYSTEM_ENABLED,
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

type LobbyTab = 'deploy' | 'loadout' | 'shop' | 'mastery' | 'fabrication' | 'achievements' | 'profile';
type DeploySubTab = 'operations' | 'challenges' | 'events';
type MasterySubTab = 'mastery' | 'contracts' | 'challenges';
type ShopFilter = 'all' | 'locked' | 'owned';

const PROJECT_MIRE_ENEMIES: EnemyType[] = [
  'mire_shambler',
  'mire_stalker',
  'mire_brute',
  'mire_spitter',
  'mire_leviathan',
];

const MAP_LIST: MapId[] = [
  'river_crossing',
  'desert_outpost',
  'military_base',
  'desert_insurgent_base',
  'harbor',
  'scrapyard_yard',
  'san_francisco',
  'paris',
  'new_york',
  'stonehenge',
  'rome',
  'rio_de_janeiro',
  'matterhorn',
  'cairo',
];
const DIFFICULTY_LIST: DifficultyId[] = ['easy', 'intermediate', 'elite', 'expert', 'nightmare'];
const TOWER_LIST: TowerType[] = ['scout', 'ranger', 'shotgunner', 'gunboat', 'hideout', 'recon_sniper', 'engineer', 'mortar', 'aa_gunner', 'vanguard_assault_squad', 'gunslinger', 'assassin', 'supply_truck', 'jtac', 'drone_operator', 'cobalt_9', 'starbreaker', 'headhunter', 'leviathan', 'scrapyard', 'strike_team', 'void_miner', 'arbalist', 'meltdown', 'harvester', 'sonic_soldier', 'first_responders', 'marksman', 'vanguard_mech', 'droid_station', 'supply_line', 'helicopter_base', 'gunship_runway', 'jet_air_base'];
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


/** On-screen move stick for touch / narrow viewports (lobby only). */
function LobbyMoveStick({ onMove }: { onMove: (x: number, y: number) => void }) {
  const baseRef = useRef<HTMLDivElement>(null);
  const [knob, setKnob] = useState({ x: 0, y: 0 });
  const activeId = useRef<number | null>(null);
  const R = 44;
  const update = (cx: number, cy: number) => {
    const r = baseRef.current?.getBoundingClientRect();
    if (!r) return;
    let dx = cx - (r.left + r.width / 2);
    let dy = cy - (r.top + r.height / 2);
    const len = Math.hypot(dx, dy);
    if (len > R) {
      dx = (dx / len) * R;
      dy = (dy / len) * R;
    }
    setKnob({ x: dx, y: dy });
    onMove(dx / R, dy / R);
  };
  const end = () => {
    activeId.current = null;
    setKnob({ x: 0, y: 0 });
    onMove(0, 0);
  };
  useEffect(() => () => onMove(0, 0), []); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div
      ref={baseRef}
      onPointerDown={(e) => {
        activeId.current = e.pointerId;
        (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
        update(e.clientX, e.clientY);
      }}
      onPointerMove={(e) => {
        if (activeId.current === e.pointerId) update(e.clientX, e.clientY);
      }}
      onPointerUp={end}
      onPointerCancel={end}
      className="pointer-events-auto fixed bottom-[158px] left-4 z-30 h-[112px] w-[112px] touch-none select-none rounded-full border border-[#9a8458]/70 bg-[#12160f]/55 backdrop-blur-sm sm:bottom-[142px] lg:hidden"
      aria-label="Move stick"
    >
      <div
        className="absolute left-1/2 top-1/2 h-[52px] w-[52px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#f0ad42] bg-[#2a3022]/90"
        style={{ transform: `translate(calc(-50% + ${knob.x}px), calc(-50% + ${knob.y}px))` }}
      />
    </div>
  );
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
  const [masterySubTab, setMasterySubTab] = useState<MasterySubTab>('contracts');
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
  const [showCampaign, setShowCampaign] = useState(false);
  const [lobbyPrompt, setLobbyPrompt] = useState<LobbyActivePrompt | null>(null);
  const lobbyPromptRef = useRef<LobbyActivePrompt | null>(null);
  const [lobbyNotice, setLobbyNotice] = useState<string>('');
  const handleStationRef = useRef<(id: LobbyStationId) => void>(() => {});
  const [skipToast, setSkipToast] = useState<{ id: number; amount: number } | null>(null);
  const lastSkipIdRef = useRef<number>(0);
  const [matToast, setMatToast] = useState<{ id: number; label: string } | null>(null);
  const lastMatIdRef = useRef<number>(0);
  const [fabNotice, setFabNotice] = useState<string>('');
  const [selectedFab, setSelectedFab] = useState<'cobalt_9' | 'headhunter' | 'vanguard_mech' | 'starbreaker'>('cobalt_9');
  const [modBayTower, setModBayTower] = useState<ModBayTowerType | null>(null);
  const [showAudioModal, setShowAudioModal] = useState(false);
  const [openTablet, setOpenTablet] = useState<'drone' | 'jtac' | null>(null);
  const [orbitalTabletTowerId, setOrbitalTabletTowerId] = useState<number | null>(null);
  const [bootLoading, setBootLoading] = useState(true);
  const [eventIdx, setEventIdx] = useState(0);
  const [hpFlash, setHpFlash] = useState(false);
  const lastHpRef = useRef<number>(999999);
  const [displayCash, setDisplayCash] = useState<number>(0);
  const [cashPop, setCashPop] = useState(false);
  const cashAnimRef = useRef<number | null>(null);
  const displayCashRef = useRef<number>(0);
  const [waveRadio, setWaveRadio] = useState<{ id: number; message: string; isBoss: boolean } | null>(null);
  const lastWaveRadioRef = useRef<number>(0);
  const [eventLoading, setEventLoading] = useState<string | null>(null);
  const [convoyState, setConvoyState] = useState<{ difficulty: DifficultyId; isSandbox: boolean } | null>(null);
  const [loadingScreen, setLoadingScreen] = useState<{
    title: string;
    subtitle: string;
    intelBadge: string;
    detailLine?: string;
    accentHex?: string;
  } | null>(null);

  const transitionScene = useCallback(
    (
      meta: { title: string; subtitle: string; intelBadge: string; detailLine?: string; accentHex?: string },
      swapFn: () => void,
      durationMs = 820
    ) => {
      setLoadingScreen(meta);
      window.setTimeout(() => {
        try {
          swapFn();
        } finally {
          window.setTimeout(() => setLoadingScreen(null), 280);
        }
      }, durationMs);
    },
    []
  );

  const launchEventWithTransition = useCallback((label: string, fn: () => void) => {
    setConvoyState(null);
    engineRef.current?.setExternalRenderSuspended(false);
    setLoadingScreen({
      title: label,
      subtitle: 'SPECIAL OPERATION DEPLOYMENT',
      intelBadge: 'ISOLATED MAP',
      accentHex: '#a855f7',
    });
    window.setTimeout(() => {
      try {
        fn();
      } finally {
        window.setTimeout(() => setLoadingScreen(null), 320);
      }
    }, 640);
  }, []);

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
    engine.setLobbyListeners({
      onPrompt: (p) => {
        lobbyPromptRef.current = p;
        setLobbyPrompt(p);
      },
      onStation: (id) => handleStationRef.current(id),
    });
    const initialProfile = engine.getProfile();
    setProfile(initialProfile);
    setNameDraft(initialProfile.name);
    // Dismiss initial boot loading screen once 3D lobby finishes warming up
    const bootTimer = window.setTimeout(() => {
      setBootLoading(false);
    }, 1050);
    return () => {
      window.clearTimeout(bootTimer);
      engine.dispose();
      engineRef.current = null;
    };
  }, []);

  useEffect(() => {
    const engine = engineRef.current;
    if (!engine) return;
    if (snap?.phase !== 'title') {
      engine.setLobbyBackdrop('map');
      return;
    }
    if (!lobbyPanelOpen) {
      engine.setLobbyBackdrop('command');
    } else if (lobbyTab === 'fabrication') {
      engine.setLobbyBackdrop('forge');
      if (selectedFab === 'cobalt_9' || selectedFab === 'headhunter' || selectedFab === 'starbreaker') {
        engine.setForgeShowcaseTower(selectedFab);
      }
    } else if ((lobbyTab === 'deploy' && deploySubTab === 'challenges') || (lobbyTab === 'mastery' && masterySubTab === 'challenges')) {
      engine.setLobbyBackdrop('throne');
    } else if (lobbyTab === 'mastery' && masterySubTab === 'contracts') {
      engine.setLobbyBackdrop('bounty');
    } else if (lobbyTab === 'deploy' && deploySubTab === 'operations') {
      engine.setLobbyBackdrop('map');
    } else {
      engine.setLobbyBackdrop('command');
    }
  }, [snap?.phase, lobbyPanelOpen, lobbyTab, deploySubTab, masterySubTab, selectedFab]);

  // Walkable lobby: freeze the Commander while any panel/modal is open, keep the 3D lobby in sync with the profile
  const lobbyWalking =
    !lobbyPanelOpen && !showCodex && !showCompare && !showAudioModal && !showResetConfirm && !showCampaign;
  useEffect(() => {
    engineRef.current?.setLobbyInputPaused(!lobbyWalking);
  }, [lobbyWalking, snap?.phase]);
  useEffect(() => {
    engineRef.current?.setLobbyBlueprint(selectedFab);
    engineRef.current?.syncCommandLobbyProfile();
  }, [profile, selectedFab, snap?.phase, lobbyPanelOpen]);

  const showLobbyNotice = useCallback((msg: string) => {
    setLobbyNotice(msg);
    window.setTimeout(() => setLobbyNotice((cur) => (cur === msg ? '' : cur)), 3200);
  }, []);

  const pendingArmoryTabRef = useRef<'loadout' | 'shop' | null>(null);
  const goToStation = useCallback(
    (id: LobbyStationId, qmTab?: 'loadout' | 'shop') => {
      const engine = engineRef.current;
      if (!engine || snap?.phase !== 'title') return;
      engine.playUiClick();
      if (id === 'armory' && qmTab) {
        pendingArmoryTabRef.current = qmTab;
      }
      // If player is already standing in that bay, open immediately!
      if (lobbyPromptRef.current?.id === id) {
        handleStationRef.current(id);
        return;
      }
      setLobbyPanelOpen(false);
      setShowCampaign(false);
      engine.focusLobbyStation(id, true);
      const labels: Record<LobbyStationId, string> = {
        command_post: 'GLOBAL OPS PIT',
        armory: 'QUARTERMASTER SHOWROOM',
        contracts: 'COMMS & INTEL BAY',
        server_room: 'INTEL VAULT',
        forge: 'PROTOTYPE FORGE',
        motor_pool: 'FLIGHT DECK',
      };
      showLobbyNotice(`HEADING TO ${labels[id]}...`);
    },
    [snap?.phase, showLobbyNotice]
  );

  handleStationRef.current = (id: LobbyStationId) => {
    const engine = engineRef.current;
    if (!engine || snap?.phase !== 'title') return;
    engine.playUiLatch();
    if (id === 'command_post') {
      setShowCampaign(true);
    } else if (id === 'armory') {
      const targetTab = pendingArmoryTabRef.current ?? 'loadout';
      pendingArmoryTabRef.current = null;
      setLobbyTab(targetTab);
      setLobbyPanelOpen(true);
    } else if (id === 'contracts') {
      setMasterySubTab('contracts');
      setLobbyTab('mastery');
      setLobbyPanelOpen(true);
    } else if (id === 'server_room') {
      setLobbyTab('profile');
      setLobbyPanelOpen(true);
    } else if (id === 'forge') {
      setLobbyTab('fabrication');
      setLobbyPanelOpen(true);
    } else if (id === 'motor_pool') {
      if (profile.equippedTowers.length === 0) {
        showLobbyNotice('EQUIP AT LEAST ONE TOWER AT THE QUARTERMASTER BEFORE DEPLOYING');
        return;
      }
      setLobbyPanelOpen(false);
      setShowCampaign(false);
      const opDef = CAMPAIGN_OPERATIONS[titleDiff];
      engine.triggerLobbyDeployDriveOff(() => {
        transitionScene(
          {
            title: `${opDef.codename} CONVOY`,
            subtitle: 'FLIGHT DECK → ARMORED LAUNCH',
            intelBadge: opDef.id.toUpperCase(),
            detailLine: `${opDef.title} · ${opDef.maxWaves} Waves · Pick Sector Inside Humvee`,
            accentHex: opDef.accentHex,
          },
          () => {
            engineRef.current?.setExternalRenderSuspended(true);
            setConvoyState({ difficulty: titleDiff, isSandbox: false });
          }
        );
      });
    }
  };

  // [E] to interact with bay, [F] to open deployment from anywhere in carrier lobby
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.repeat) return;
      const t = e.target as HTMLElement | null;
      if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable)) return;
      if (snap?.phase === 'title' && lobbyWalking) {
        if (e.code === 'KeyE') {
          const p = lobbyPromptRef.current;
          if (p) handleStationRef.current(p.id);
        } else if (e.code === 'KeyF') {
          engineRef.current?.playUiClick();
          setLobbyPanelOpen(false);
          setShowCampaign(true);
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [snap?.phase, lobbyWalking]);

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

  // Base HP hit flash
  useEffect(() => {
    if (!snap || snap.phase !== 'playing') {
      lastHpRef.current = snap?.baseHp ?? 999999;
      setHpFlash(false);
      return;
    }
    if (snap.baseHp < lastHpRef.current) {
      setHpFlash(true);
      const t = window.setTimeout(() => setHpFlash(false), 480);
      lastHpRef.current = snap.baseHp;
      return () => window.clearTimeout(t);
    }
    lastHpRef.current = snap.baseHp;
  }, [snap?.phase, snap?.baseHp]);

  // Animated cash tick-up when earned
  useEffect(() => {
    if (!snap) return;
    if (snap.phase !== 'playing') {
      displayCashRef.current = snap.cash;
      setDisplayCash(snap.cash);
      return;
    }
    const startVal = displayCashRef.current;
    const targetVal = snap.cash;
    if (targetVal === startVal) return;
    if (targetVal > startVal) {
      setCashPop(true);
      const popTimer = window.setTimeout(() => setCashPop(false), 300);
      const startTime = performance.now();
      const duration = Math.min(360, Math.max(160, (targetVal - startVal) * 1.4));
      const tick = (now: number) => {
        const p = Math.min(1, (now - startTime) / duration);
        const eased = 1 - Math.pow(1 - p, 2);
        const cur = Math.round(startVal + (targetVal - startVal) * eased);
        displayCashRef.current = cur;
        setDisplayCash(cur);
        if (p < 1) {
          cashAnimRef.current = requestAnimationFrame(tick);
        }
      };
      if (cashAnimRef.current) cancelAnimationFrame(cashAnimRef.current);
      cashAnimRef.current = requestAnimationFrame(tick);
      return () => {
        window.clearTimeout(popTimer);
        if (cashAnimRef.current) cancelAnimationFrame(cashAnimRef.current);
      };
    }
    displayCashRef.current = targetVal;
    setDisplayCash(targetVal);
  }, [snap?.phase, snap?.cash]);

  // Radio wave warning banner on new wave or boss wave
  useEffect(() => {
    if (!snap || snap.phase !== 'playing') {
      lastWaveRadioRef.current = 0;
      setWaveRadio(null);
      return;
    }
    if (snap.wave > 0 && snap.wave !== lastWaveRadioRef.current) {
      lastWaveRadioRef.current = snap.wave;
      const isBoss = snap.musicLayer === 'boss' || /boss|warlord|leviathan|overlord/i.test(snap.waveNote || '');
      const msg = snap.waveNote
        ? `WAVE ${snap.wave} — ${snap.waveNote}`
        : `WAVE ${snap.wave} INBOUND`;
      const id = Date.now();
      setWaveRadio({ id, message: msg, isBoss });
      const t = window.setTimeout(() => {
        setWaveRadio((cur) => (cur && cur.id === id ? null : cur));
      }, isBoss ? 4800 : 3400);
      return () => window.clearTimeout(t);
    }
  }, [snap?.phase, snap?.wave, snap?.waveNote, snap?.musicLayer]);

  const handleSelectEvent = (ev: GameEventDef) => {
    engineRef.current?.playUiLatch();
    setLobbyTab('deploy');
    setDeploySubTab('events');
    setLobbyPanelOpen(true);
    if (ev.action === 'detour') {
      setTitleMap('the_detour');
    } else if (ev.action === 'storm_surge') {
      setTitleMap('river_crossing');
    } else if (ev.action === 'harbor') {
      setTitleMap('harbor');
    }
  };

  const openLobbyTab = (tab: LobbyTab) => {
    engineRef.current?.playUiClick();
    if (lobbyPanelOpen && lobbyTab === tab) {
      setLobbyPanelOpen(false);
    } else {
      setLobbyTab(tab);
      setLobbyPanelOpen(true);
    }
  };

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
    codexTab === 'expert' || codexTab === 'nightmare'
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

  const radioCommsEnabled = snap?.radioCommsEnabled ?? (profile.radioCommsEnabled !== false);
  const handleToggleRadioComms = () => {
    const next = !radioCommsEnabled;
    engineRef.current?.setRadioCommsEnabled(next);
  };

  const towerIcon = (type: TowerType) => {
    if (type === 'ranger') return <Crosshair className="w-4 h-4 text-[#f0ad42]" />;
    if (type === 'recon_sniper') return <Target className="w-4 h-4 text-[#c2ac7c]" />;
    if (type === 'engineer') return <Wrench className="w-4 h-4 text-yellow-400" />;
    if (type === 'mortar') return <Bomb className="w-4 h-4 text-orange-400" />;
    if (type === 'aa_gunner') return <Radar className="w-4 h-4 text-[#b6c9b4]" />;
    if (type === 'vanguard_assault_squad') return <Building2 className="w-4 h-4 text-emerald-400" />;
    if (type === 'gunslinger') return <Sparkles className="w-4 h-4 text-orange-300" />;
    if (type === 'assassin') return <EyeOff className="w-4 h-4 text-[#d4be94]" />;
    if (type === 'supply_truck') return <Truck className="w-4 h-4 text-[#9ec278]" />;
    if (type === 'jtac') return <Radio className="w-4 h-4 text-[#c2ac7c]" />;
    if (type === 'drone_operator') return <Cpu className="w-4 h-4 text-[#b6c9b4]" />;
    if (type === 'cobalt_9') return <Zap className="w-4 h-4 text-blue-400" />;
    if (type === 'headhunter') return <Swords className="w-4 h-4 text-[#c2ac7c]" />;
    if (type === 'leviathan') return <Waves className="w-4 h-4 text-[#b6c9b4]" />;
    if (type === 'scrapyard') return <Wrench className="w-4 h-4 text-[#f0ad42]" />;
    if (type === 'strike_team') return <Shield className="w-4 h-4 text-[#d96963]" />;
    if (type === 'void_miner') return <Zap className="w-4 h-4 text-[#d4be94]" />;
    if (type === 'arbalist') return <Bomb className="w-4 h-4 text-[#f0ad42]" />;
    if (type === 'meltdown') return <Flame className="w-4 h-4 text-orange-400" />;
    if (type === 'harvester') return <Cpu className="w-4 h-4 text-[#b6c9b4]" />;
    if (type === 'hideout') return <Shield className="w-4 h-4 text-red-400" />;
    if (type === 'sonic_soldier') return <Waves className="w-4 h-4 text-yellow-300" />;
    if (type === 'first_responders') return <ShieldCheck className="w-4 h-4 text-[#c2ac7c]" />;
    if (type === 'scout') return <Crosshair className="w-4 h-4 text-emerald-300" />;
    if (type === 'marksman') return <Target className="w-4 h-4 text-lime-400" />;
    if (type === 'vanguard_mech') return <Cpu className="w-4 h-4 text-cyan-300" />;
    if (type === 'droid_station') return <Cpu className="w-4 h-4 text-sky-300" />;
    if (type === 'supply_line') return <Plane className="w-4 h-4 text-emerald-300" />;
    if (type === 'shotgunner') return <Crosshair className="w-4 h-4 text-amber-400" />;
    if (type === 'gunboat') return <Anchor className="w-4 h-4 text-[#b6c9b4]" />;
    if (type === 'helicopter_base') return <Plane className="w-4 h-4 text-amber-300 -rotate-45" />;
    if (type === 'gunship_runway') return <Plane className="w-4 h-4 text-sky-300" />;
    if (type === 'jet_air_base') return <Plane className="w-4 h-4 text-rose-400 rotate-45" />;
    return <Shield className="w-4 h-4 text-[#9ec278]" />;
  };

  const sel = snap?.selectedTower ?? null;

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-[#141812] text-[#ede7d5] select-none">
      {/* Dedicated isolated WebGL canvas mount */}
      <div ref={mountRef} className="absolute inset-0 w-full h-full" />

      {/* Lobby / Title Overlay — Forward Operating Base (FOB) Command Screen */}
      {snap && snap.phase === 'title' && (
        <div
          className={`absolute inset-0 z-20 flex flex-col items-center justify-center overflow-hidden p-3 md:p-5 ${
            lobbyWalking ? 'pointer-events-none' : 'pointer-events-auto bg-[#0e120c]/26'
          }`}
        >
          {/* Top-Left: Game Masthead, Fictional Unit Crest & Waving Pennant */}
          <div className={`pointer-events-auto fixed left-3 top-3 z-30 flex items-start gap-2.5 ${lobbyPanelOpen ? 'short:hidden' : ''}`}>
            <div className="fob-panel-olive flex items-center gap-3 px-3.5 py-2">
              {/* Fictional 47th Tactical Defense pennant */}
              <div className="flex flex-col items-center">
                <div className="h-9 w-0.5 bg-[#9a8458]" />
                <div className="fob-flag-wave -mt-9 ml-0.5 h-5 w-7 border border-[#f0ad42]/70 bg-[#3d4732] flex items-center justify-center" style={{ clipPath: 'polygon(0 0, 100% 25%, 82% 50%, 100% 75%, 0 100%)' }}>
                  <span className="h-1.5 w-1.5 bg-[#f0ad42]" />
                </div>
              </div>
              <div>
                <h1 className="font-stencil text-2xl leading-none font-extrabold tracking-[0.12em] text-[#ede7d5] sm:text-3xl">
                  VANGUARD TD
                </h1>
                <div className="mt-0.5 flex items-center gap-2 font-mono text-[9px] uppercase tracking-[0.16em] text-[#c2ac7c]">
                  <span>47TH TACTICAL DEFENSE</span>
                  <span className="hidden text-[#9a927d] sm:inline">· FOB HQ</span>
                </div>
              </div>
            </div>
          </div>

          {/* Top-Right: Dog Tag Profile Card & Audio/Sandbox Controls */}
          <div className={`pointer-events-auto fixed right-3 top-3 z-30 flex flex-col items-end gap-2 ${lobbyPanelOpen ? 'short:hidden' : ''}`}>
            <DogTagCard
              level={levelInfo.level}
              xp={levelInfo.currentXp}
              xpToNext={levelInfo.nextLevelXp}
              credits={profile.credits}
              wins={profile.stats.victories}
              onOpenSettings={() => {
                engineRef.current?.playUiClick();
                setShowAudioModal(true);
              }}
            />
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => {
                  engineRef.current?.playUiClick();
                  engineRef.current?.toggleMusicMute();
                }}
                className={`flex min-h-[38px] items-center gap-1.5 px-2.5 font-mono text-[10px] font-bold uppercase ${
                  snap.musicMuted ? 'fob-btn-steel text-[#9a927d]' : 'fob-btn-steel border-[#c2ac7c] text-[#f0ad42]'
                }`}
                title={snap.musicMuted ? 'Unmute Music' : 'Mute Music'}
              >
                {snap.musicMuted ? <Music2 className="h-3.5 w-3.5" /> : <Music className="h-3.5 w-3.5" />}
                <span className="hidden sm:inline">{snap.musicMuted ? 'MUSIC OFF' : 'MUSIC ON'}</span>
              </button>
            </div>
          </div>


          {/* Left Rail: Clean Skewed Carrier Actions (walks you to Quartermaster / Carrier Bays) */}
          {!lobbyPanelOpen && !showCampaign && (
            <div className="pointer-events-auto fixed left-3 top-24 z-30 flex flex-col items-start gap-2 sm:top-28">
              <button
                onClick={() => goToStation('armory', 'loadout')}
                className="flex min-w-[148px] -skew-x-12 items-center gap-2.5 border border-[#7dd3fc]/80 bg-gradient-to-r from-[#1d4ed8] to-[#2563eb] px-4 py-2 text-left text-white shadow-lg transition hover:brightness-110 active:translate-y-0.5 cursor-pointer"
                title="Walk to Quartermaster Showroom to manage Inventory & Loadout"
              >
                <span className="skew-x-12 flex items-center gap-2">
                  <Layers className="h-4 w-4 text-[#e0f2fe]" />
                  <span className="font-stencil text-sm font-extrabold tracking-[0.1em]">Inventory</span>
                </span>
              </button>

              <button
                onClick={() => goToStation('armory', 'shop')}
                className="flex min-w-[148px] -skew-x-12 items-center gap-2.5 border border-[#fde68a]/80 bg-gradient-to-r from-[#b45309] to-[#d97706] px-4 py-2 text-left text-white shadow-lg transition hover:brightness-110 active:translate-y-0.5 cursor-pointer"
                title="Walk to Quartermaster Showroom to open Shop"
              >
                <span className="skew-x-12 flex items-center gap-2">
                  <ShoppingBag className="h-4 w-4 text-[#fef3c7]" />
                  <span className="font-stencil text-sm font-extrabold tracking-[0.1em]">Shop</span>
                </span>
              </button>

              <div className="flex min-w-[126px] -skew-x-12 items-center gap-2 border border-[#f59e0b]/60 bg-[#0f172a]/90 px-3.5 py-1.5 shadow">
                <span className="skew-x-12 flex items-center gap-1.5 font-mono text-xs font-extrabold tabular-nums text-[#fcd34d]">
                  <Coins className="h-3.5 w-3.5 text-[#f59e0b]" />
                  {profile.credits.toLocaleString()}
                </span>
              </div>

              <div className="mt-1 flex flex-col gap-1.5">
                <button
                  onClick={() => goToStation('contracts')}
                  className="flex min-w-[116px] -skew-x-12 items-center gap-2 border border-[#475569] bg-[#0f172a]/85 px-3 py-1 text-[#cbd5e1] transition hover:border-[#f59e0b] hover:text-white cursor-pointer"
                >
                  <span className="skew-x-12 flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-[0.12em]">
                    <ScrollText className="h-3 w-3 text-[#f59e0b]" />
                    Comms
                  </span>
                </button>
                <button
                  onClick={() => goToStation('server_room')}
                  className="flex min-w-[116px] -skew-x-12 items-center gap-2 border border-[#475569] bg-[#0f172a]/85 px-3 py-1 text-[#cbd5e1] transition hover:border-[#38bdf8] hover:text-white cursor-pointer"
                >
                  <span className="skew-x-12 flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-[0.12em]">
                    <BookOpen className="h-3 w-3 text-[#38bdf8]" />
                    Intel Vault
                    {claimableCount > 0 && (
                      <span className="ml-0.5 text-[#fbbf24]">({claimableCount})</span>
                    )}
                  </span>
                </button>
                <button
                  onClick={() => goToStation('forge')}
                  className="flex min-w-[116px] -skew-x-12 items-center gap-2 border border-[#475569] bg-[#0f172a]/85 px-3 py-1 text-[#cbd5e1] transition hover:border-[#e07a5f] hover:text-white cursor-pointer"
                >
                  <span className="skew-x-12 flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-[0.12em]">
                    <Flame className="h-3 w-3 text-[#e07a5f]" />
                    Forge
                  </span>
                </button>
              </div>
            </div>
          )}

          {/* Bottom-Center Carrier HUD: Skewed Sky-Blue PLAY [F] + Loadout Cards + XP Bar */}
          {!lobbyPanelOpen && !showCampaign && (
            <div className="pointer-events-auto fixed bottom-3 left-1/2 z-30 flex -translate-x-1/2 flex-col items-center gap-2">
              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    engineRef.current?.playUiClick();
                    setLobbyPanelOpen(false);
                    setShowCampaign(true);
                  }}
                  className="flex min-h-[46px] min-w-[210px] -skew-x-12 items-center justify-center gap-3 border border-[#bae6fd]/80 bg-gradient-to-b from-[#60a5fa] to-[#3b82f6] px-8 text-white shadow-[0_6px_22px_rgba(37,99,235,0.45)] transition hover:brightness-110 active:translate-y-0.5 cursor-pointer"
                >
                  <span className="skew-x-12 flex items-center gap-3">
                    <span className="font-stencil text-2xl font-extrabold tracking-[0.14em]">PLAY</span>
                    <span className="border border-white/50 bg-[#1e3a8a]/60 px-1.5 py-0.5 font-mono text-[11px] font-bold leading-none">
                      F
                    </span>
                  </span>
                </button>
                <button
                  onClick={() => goToStation('motor_pool')}
                  className="hidden min-h-[40px] -skew-x-12 items-center gap-1.5 border border-[#86efac]/70 bg-gradient-to-b from-[#22c55e] to-[#15803d] px-4 text-white shadow transition hover:brightness-110 sm:flex cursor-pointer"
                  title="Walk to Flight Deck for Quick Launch"
                >
                  <span className="skew-x-12 flex items-center gap-1.5 font-stencil text-xs font-extrabold tracking-[0.12em]">
                    <Plane className="h-3.5 w-3.5" />
                    DECK
                  </span>
                </button>
              </div>

              {/* Skewed 5-slot Tactical Loadout Strip */}
              <div className="flex items-end gap-1.5">
                {Array.from({ length: MAX_EQUIPPED_TOWERS }).map((_, idx) => {
                  const tType = profile.equippedTowers[idx];
                  const cfg = tType ? getResolvedTowerDef(tType, profile.equippedMods?.[tType]) : null;
                  return (
                    <button
                      key={idx}
                      onClick={() => goToStation('armory', 'loadout')}
                      title={cfg ? `${cfg.name} — Visit Quartermaster to swap` : 'Empty slot — Visit Quartermaster'}
                      className={`group relative flex h-[62px] w-[58px] -skew-x-6 flex-col items-center justify-between overflow-hidden border p-1 transition hover:-translate-y-0.5 cursor-pointer sm:h-[68px] sm:w-[66px] ${
                        cfg
                          ? 'border-[#38bdf8]/80 bg-gradient-to-b from-[#1e3a5f] to-[#0f172a]'
                          : 'border-[#334155] bg-[#0f172a]/80 hover:border-[#64748b]'
                      }`}
                    >
                      <span className="skew-x-6 self-start font-mono text-[9px] font-bold leading-none text-[#cbd5e1]">
                        {idx + 1}
                      </span>
                      <span className="skew-x-6 flex flex-1 items-center justify-center">
                        {cfg ? (
                          <div className="scale-110">{towerIcon(tType)}</div>
                        ) : (
                          <Plus className="h-4 w-4 text-[#475569]" />
                        )}
                      </span>
                      <span className="skew-x-6 w-full bg-[#020617]/80 py-0.5 text-center font-mono text-[9px] font-bold leading-none tabular-nums text-[#f8fafc]">
                        {cfg ? `$${cfg.cost}` : '—'}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Compact Skewed Level & XP Progress Bar */}
              <div className="relative h-5 w-[310px] -skew-x-12 overflow-hidden border border-[#475569] bg-[#0f172a]/92 sm:w-[354px]">
                <div
                  className="h-full bg-gradient-to-r from-[#7c3aed] to-[#a855f7] transition-all duration-300"
                  style={{
                    width: `${Math.min(100, Math.max(4, Math.round((levelInfo.currentXp / Math.max(1, levelInfo.nextLevelXp)) * 100)))}%`,
                  }}
                />
                <div className="absolute inset-0 flex skew-x-12 items-center justify-between px-3 font-mono text-[10px] font-bold tabular-nums text-white drop-shadow">
                  <span>LV {levelInfo.level}</span>
                  <span>
                    {levelInfo.currentXp.toLocaleString()} / {levelInfo.nextLevelXp.toLocaleString()} XP
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Walkable lobby: diegetic [E] prompt, controls hint, locked-station notice */}
          {lobbyWalking && lobbyPrompt && lobbyPrompt.visible && (
            <button
              onClick={() => handleStationRef.current(lobbyPrompt.id)}
              className={`pointer-events-auto fixed z-30 -translate-x-1/2 -translate-y-full border px-3 py-1.5 text-left font-mono text-[11px] font-bold uppercase tracking-[0.12em] shadow-lg backdrop-blur-sm transition hover:brightness-125 ${
                lobbyPrompt.locked
                  ? 'border-[#b05a3c] bg-[#2a1a14]/90 text-[#e8b9a4]'
                  : 'border-[#f0ad42] bg-[#1b2016]/90 text-[#f6dfa8]'
              }`}
              style={{ left: lobbyPrompt.screenX, top: lobbyPrompt.screenY }}
            >
              <span className="mr-2 inline-flex h-5 min-w-[20px] items-center justify-center border border-current px-1 text-[10px]">
                E
              </span>
              {lobbyPrompt.label}
              {lobbyPrompt.reqLevel !== undefined && (
                <span className="ml-2 inline-flex items-center gap-1 text-[10px] opacity-90">
                  {lobbyPrompt.locked && <Lock className="h-3 w-3" />}LV.{lobbyPrompt.reqLevel}
                </span>
              )}
            </button>
          )}
          {lobbyWalking && (
            <LobbyMoveStick onMove={(x, y) => engineRef.current?.setLobbyStick(x, y)} />
          )}
          {lobbyWalking && (
            <button
              onClick={() => lobbyPrompt && lobbyPrompt.visible && handleStationRef.current(lobbyPrompt.id)}
              aria-label="Interact"
              className={`pointer-events-auto fixed bottom-[158px] right-4 z-30 flex h-[72px] w-[72px] flex-col items-center justify-center rounded-full border font-mono text-[10px] font-bold uppercase tracking-[0.1em] backdrop-blur-sm sm:bottom-[142px] lg:hidden ${
                lobbyPrompt && lobbyPrompt.visible
                  ? lobbyPrompt.locked
                    ? 'border-[#b05a3c] bg-[#2a1a14]/85 text-[#e8b9a4]'
                    : 'border-[#f0ad42] bg-[#1b2016]/90 text-[#f6dfa8]'
                  : 'border-[#3d463e] bg-[#12160f]/55 text-[#6f7566]'
              }`}
            >
              <span className="text-lg leading-none">E</span>
              <span>USE</span>
            </button>
          )}
          {lobbyWalking && !lobbyPanelOpen && !showCampaign && (
            <div className="pointer-events-none fixed bottom-[184px] left-1/2 z-20 hidden -translate-x-1/2 whitespace-nowrap border border-[#334155] bg-[#0f172a]/75 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-[#cbd5e1] lg:block">
              WASD MOVE · SHIFT SPRINT · E INTERACT · F PLAY · DRAG ORBIT
            </div>
          )}
          {lobbyNotice && (
            <div className="pointer-events-none fixed left-1/2 top-24 z-40 -translate-x-1/2 border border-[#b05a3c] bg-[#2a1a14]/95 px-4 py-2 font-mono text-xs font-bold uppercase tracking-[0.14em] text-[#f0c9b4]">
              {lobbyNotice}
            </div>
          )}
          <GlobalCampaignModal
            open={showCampaign}
            onClose={() => setShowCampaign(false)}
            accountLevel={levelInfo.level}
            completedCampaignNodes={profile.completedCampaignNodes ?? []}
            profile={profile}
            onPlayClick={() => engineRef.current?.playUiClick()}
            onLaunchMap={(mapId, difficulty, isSandbox) => {
              if (profile.equippedTowers.length === 0) {
                showLobbyNotice('EQUIP AT LEAST ONE TOWER AT THE ARMORY BEFORE DEPLOYING');
                return;
              }
              const mapDef = MAP_DEFINITIONS[mapId];
              setShowCampaign(false);
              setLobbyPanelOpen(false);
              transitionScene(
                {
                  title: mapDef.id === 'san_francisco' ? 'GOLDEN GATE CONVOY' : mapDef.name.toUpperCase(),
                  subtitle: `${mapDef.pathCount ?? 1} ${(mapDef.pathCount ?? 1) === 1 ? 'PATH' : 'PATHS'} · ${(mapDef.mapTier ?? 'intermediate').toUpperCase()}`,
                  intelBadge: difficulty.toUpperCase(),
                  detailLine: mapDef.convoyEscort
                    ? 'Escort & Repair Armored Convoy Across the Upper Bridge Deck'
                    : mapDef.terrainNote,
                  accentHex: mapDef.id === 'san_francisco' ? '#f59e0b' : '#38e4ff',
                },
                () => {
                  engineRef.current?.startGame(mapId, difficulty, isSandbox);
                }
              );
            }}
            onLaunchConvoy={(difficulty, isSandbox) => {
              if (profile.equippedTowers.length === 0) {
                showLobbyNotice('EQUIP AT LEAST ONE TOWER AT THE ARMORY BEFORE DEPLOYING');
                return;
              }
              const opDef = CAMPAIGN_OPERATIONS[difficulty];
              setShowCampaign(false);
              setLobbyPanelOpen(false);
              const launchTransition = () => {
                transitionScene(
                  {
                    title: isSandbox ? 'SANDBOX CONVOY EN ROUTE' : `${opDef.codename} CONVOY`,
                    subtitle: 'COMMAND BASE → ARMORED HUMVEE',
                    intelBadge: isSandbox ? 'SANDBOX' : opDef.id.toUpperCase(),
                    detailLine: isSandbox
                      ? 'Wargame Proving Ground · $99,999 Starting Cash'
                      : `${opDef.title} · ${opDef.maxWaves} Waves · Pick Sector Inside Humvee`,
                    accentHex: isSandbox ? '#48d1e8' : opDef.accentHex,
                  },
                  () => {
                    engineRef.current?.setExternalRenderSuspended(true);
                    setConvoyState({ difficulty, isSandbox });
                  }
                );
              };
              if (engineRef.current) {
                engineRef.current.triggerLobbyDeployDriveOff(launchTransition);
              } else {
                launchTransition();
              }
            }}
            onLaunchNode={(node, isSandbox) => {
              if (profile.equippedTowers.length === 0) {
                showLobbyNotice('EQUIP AT LEAST ONE TOWER AT THE ARMORY BEFORE DEPLOYING');
                return;
              }
              setShowCampaign(false);
              setLobbyPanelOpen(false);
              transitionScene(
                {
                  title: node.name,
                  subtitle: 'DIRECT SECTOR INSERTION',
                  intelBadge: isSandbox ? 'SANDBOX' : node.difficulty.toUpperCase(),
                  detailLine: `${node.region} · ${node.theme.terrainNote}`,
                  accentHex: isSandbox ? '#48d1e8' : '#f0ad42',
                },
                () => {
                  engineRef.current?.setExternalRenderSuspended(false);
                  const ok = engineRef.current?.startCampaignNode(node, isSandbox);
                  if (!ok) {
                    showLobbyNotice('OPERATION LOCKED — CHECK LEVEL AND PREVIOUS MAP CLEARS');
                  }
                }
              );
            }}
          />

          {modBayTower && (
            <ArmoryModBayModal
              towerType={modBayTower}
              accountLevel={levelInfo.level}
              credits={profile.credits}
              towerKills={
                modBayTower === 'starbreaker'
                  ? (profile.starbreakerKills ?? 0)
                  : modBayTower === 'cobalt_9'
                  ? (profile.cobalt9Kills ?? 0)
                  : modBayTower === 'shotgunner'
                  ? (profile.shotgunnerKills ?? 0)
                  : (profile.vanguardMechKills ?? 0)
              }
              towerWins={
                modBayTower === 'starbreaker'
                  ? (profile.starbreakerWins ?? 0)
                  : modBayTower === 'cobalt_9'
                  ? (profile.cobalt9Wins ?? 0)
                  : modBayTower === 'shotgunner'
                  ? (profile.shotgunnerWins ?? 0)
                  : (profile.vanguardMechWins ?? 0)
              }
              unlockedMods={profile.unlockedMods?.[modBayTower] ?? ['default']}
              equippedModId={profile.equippedMods?.[modBayTower] ?? 'default'}
              onUnlockMod={(tower: ModBayTowerType, modId: TowerModId) => {
                const ok = engineRef.current?.unlockTowerMod(tower, modId) ?? false;
                if (ok) engineRef.current?.playUiClick();
                return ok;
              }}
              onEquipMod={(tower: ModBayTowerType, modId: TowerModId) => {
                const ok = engineRef.current?.equipTowerMod(tower, modId) ?? false;
                if (ok) engineRef.current?.playUiClick();
                return ok;
              }}
              onClose={() => setModBayTower(null)}
            />
          )}

          {/* Unified FOB Steel Dossier Deck — opens when a nav button is clicked */}
          {lobbyPanelOpen && (
            <div className="lobby-tab-enter relative z-25 mb-24 mt-20 flex max-h-[calc(100vh-170px)] w-full max-w-4xl flex-col pointer-events-auto md:mb-20 md:mt-14 md:max-h-[73vh] short:mt-1 short:mb-[68px] short:max-h-[calc(100vh-74px)]">
              {/* Stencilled Folder Header Tab */}
              <div className="flex items-end justify-between">
                <div
                  className="font-stencil select-none border-l border-t border-[#9a8458] bg-[#3d4732] px-5 py-1.5 text-sm font-extrabold tracking-[0.14em] text-[#ede7d5] md:text-base"
                  style={{ clipPath: 'polygon(0 0, calc(100% - 16px) 0, 100% 100%, 0 100%)' }}
                >
                  {lobbyTab === 'deploy'
                    ? 'OPERATIONS'
                    : lobbyTab === 'loadout'
                    ? 'LOADOUT / INVENTORY'
                    : lobbyTab === 'shop'
                    ? 'ARMORY / SHOP'
                    : lobbyTab === 'mastery'
                    ? 'CONTRACTS & CHALLENGES'
                    : lobbyTab === 'fabrication'
                    ? 'PROTOTYPE FORGE'
                    : 'SERVICE RECORD'}
                </div>
              </div>

              {/* Matte Painted Steel Body */}
              <div className="fob-panel relative flex max-h-[65vh] w-full flex-col overflow-hidden short:max-h-none short:min-h-0 short:flex-1">
                <div className="fob-hazard-muted h-1 w-full shrink-0" />
                <div className="flex shrink-0 items-center justify-between gap-2 border-b border-[#4c564e] bg-[#1a1f19] px-4 py-1.5">
                  <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#c2ac7c]">
                    {lobbyTab === 'fabrication'
                      ? 'PROTOTYPE FORGE BLUEPRINTS'
                      : lobbyTab === 'deploy'
                      ? deploySubTab === 'challenges'
                        ? `${profile.completedChallenges.length} / ${CHALLENGES.length} CHALLENGES CLEARED`
                        : deploySubTab === 'events'
                        ? 'LIMITED OPERATIONS & EVENTS'
                        : 'SELECT SECTOR & BRIEFING'
                      : lobbyTab === 'loadout'
                      ? `EQUIPPED SQUAD · ${profile.equippedTowers.length}/${MAX_EQUIPPED_TOWERS}`
                      : lobbyTab === 'shop'
                      ? `FUNDS: $${profile.credits.toLocaleString()}`
                      : lobbyTab === 'mastery'
                      ? masterySubTab === 'challenges'
                        ? `${profile.completedChallenges.length} / ${CHALLENGES.length} CHALLENGES CLEARED`
                        : `FRONTIER BOUNTY CONTRACTS · ${STRIKE_TEAM_CONTRACTS_REQUIRED} REQUIRED`
                      : lobbyTab === 'achievements'
                      ? `ACHIEVEMENTS · ${profile.claimedAchievements.length}/${ACHIEVEMENTS.length} CLAIMED`
                      : `COMMANDER PROFILE · LV.${levelInfo.level}`}
                  </span>
                  <button
                    onClick={() => {
                      engineRef.current?.playUiLatch();
                      setLobbyPanelOpen(false);
                    }}
                    className="fob-btn-steel flex min-h-[36px] min-w-[36px] shrink-0 items-center justify-center text-[#ede7d5]"
                    title="Close Panel"
                    aria-label="Close Panel"
                  >
                    <X className="h-4 w-4 stroke-[2.5]" />
                  </button>
                </div>

                {/* Area-scoped quick-switch tabs inside each carrier bay */}
                {(lobbyTab === 'loadout' || lobbyTab === 'shop') && (
                  <div className="flex shrink-0 items-center gap-1.5 border-b border-[#3e473f] bg-[#141a22] px-4 py-1.5">
                    <button
                      onClick={() => { engineRef.current?.playUiClick(); setLobbyTab('loadout'); }}
                      className={`px-3 py-1 font-stencil text-xs font-bold tracking-[0.12em] cursor-pointer ${lobbyTab === 'loadout' ? 'border border-[#38bdf8] bg-[#1d4ed8]/40 text-white' : 'border border-transparent text-[#94a3b8] hover:text-white'}`}
                    >
                      Inventory / Loadout
                    </button>
                    <button
                      onClick={() => { engineRef.current?.playUiClick(); setLobbyTab('shop'); }}
                      className={`px-3 py-1 font-stencil text-xs font-bold tracking-[0.12em] cursor-pointer ${lobbyTab === 'shop' ? 'border border-[#f59e0b] bg-[#b45309]/40 text-white' : 'border border-transparent text-[#94a3b8] hover:text-white'}`}
                    >
                      Quartermaster Shop
                    </button>
                  </div>
                )}
                {lobbyTab === 'mastery' && (
                  <div className="flex shrink-0 items-center gap-1.5 border-b border-[#3e473f] bg-[#141a22] px-4 py-1.5">
                    <button
                      onClick={() => { engineRef.current?.playUiClick(); setMasterySubTab('contracts'); }}
                      className={`px-3 py-1 font-stencil text-xs font-bold tracking-[0.12em] cursor-pointer border border-[#f59e0b] bg-[#b45309]/30 text-white`}
                    >
                      Contracts
                    </button>
                    <button
                      onClick={() => { engineRef.current?.playUiClick(); setShowCompare(true); }}
                      className="px-3 py-1 font-stencil text-xs font-bold tracking-[0.12em] cursor-pointer border border-[#475569] text-[#cbd5e1] hover:border-[#f59e0b] hover:text-white"
                    >
                      Unit Compare
                    </button>
                  </div>
                )}
                {(lobbyTab === 'profile' || lobbyTab === 'achievements') && (
                  <div className="flex shrink-0 items-center gap-1.5 border-b border-[#3e473f] bg-[#141a22] px-4 py-1.5">
                    <button
                      onClick={() => { engineRef.current?.playUiClick(); setLobbyTab('profile'); }}
                      className={`px-3 py-1 font-stencil text-xs font-bold tracking-[0.12em] cursor-pointer ${lobbyTab === 'profile' ? 'border border-[#38bdf8] bg-[#0284c7]/35 text-white' : 'border border-transparent text-[#94a3b8] hover:text-white'}`}
                    >
                      Profile
                    </button>
                    <button
                      onClick={() => { engineRef.current?.playUiClick(); setLobbyTab('achievements'); }}
                      className={`px-3 py-1 font-stencil text-xs font-bold tracking-[0.12em] cursor-pointer ${lobbyTab === 'achievements' ? 'border border-[#f59e0b] bg-[#b45309]/35 text-white' : 'border border-transparent text-[#94a3b8] hover:text-white'}`}
                    >
                      Achievements{claimableCount > 0 ? ` (${claimableCount})` : ''}
                    </button>
                    <button
                      onClick={() => { engineRef.current?.playUiClick(); setCodexTab(titleDiff); setShowCodex(true); }}
                      className="px-3 py-1 font-stencil text-xs font-bold tracking-[0.12em] cursor-pointer border border-[#475569] text-[#cbd5e1] hover:border-[#38bdf8] hover:text-white"
                    >
                      Tactical Codex
                    </button>
                  </div>
                )}

                {/* Merged Sub-Tab Switcher for Deploy (Operations / Challenges / Events) */}
                {lobbyTab === 'deploy' && (
                  <div className="flex shrink-0 items-center gap-1.5 overflow-x-auto border-b border-[#3e473f] bg-[#181c16] px-4 py-2">
                    {([
                      { id: 'operations', label: 'Operations', icon: <Play className="h-3.5 w-3.5" /> },
                      {
                        id: 'challenges',
                        label: `Challenges (${profile.completedChallenges.length}/${CHALLENGES.length})`,
                        icon: <Crown className="h-3.5 w-3.5" />,
                      },
                      { id: 'events', label: 'Special Events', icon: <Droplets className="h-3.5 w-3.5" /> },
                    ] as { id: DeploySubTab; label: string; icon: React.ReactNode }[]).map((sub) => {
                      const active = deploySubTab === sub.id;
                      return (
                        <button
                          key={sub.id}
                          onClick={() => {
                            engineRef.current?.playUiClick();
                            setDeploySubTab(sub.id);
                          }}
                          className={`inline-flex min-h-[38px] shrink-0 items-center gap-1.5 whitespace-nowrap px-3 font-stencil text-xs font-bold cursor-pointer ${
                            active
                              ? sub.id === 'challenges'
                                ? 'border border-[#f0ad42] bg-[#3b301b] text-[#f0ad42]'
                                : sub.id === 'events'
                                ? 'border border-[#9bb56c] bg-[#28331e] text-[#cfe4a3]'
                                : 'border border-[#c2ac7c] bg-[#343c2c] text-[#ede7d5]'
                              : 'fob-btn-steel text-[#c9c0a8]'
                          }`}
                        >
                          {sub.icon}
                          {sub.label}
                        </button>
                      );
                    })}
                  </div>
                )}

                {/* Sub-Tab Switcher for Contracts & Challenges (Mastery tab removed) */}
                {lobbyTab === 'mastery' && (
                  <div className="shrink-0 flex items-center gap-1.5 px-4 py-2 border-b border-[#4c564e]/50 bg-[#151a14]/95 overflow-x-auto">
                    {([
                      { id: 'contracts', label: 'Contracts', icon: <ScrollText className="w-3.5 h-3.5" /> },
                      { id: 'challenges', label: `Challenges (${profile.completedChallenges.length}/${CHALLENGES.length})`, icon: <Trophy className="w-3.5 h-3.5" /> },
                    ] as { id: MasterySubTab; label: string; icon: React.ReactNode }[]).map((sub) => {
                      const active = masterySubTab === sub.id;
                      return (
                        <button
                          key={sub.id}
                          onClick={() => setMasterySubTab(sub.id)}
                          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[2px] border text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                            active
                              ? sub.id === 'contracts' || sub.id === 'challenges'
                                ? 'bg-[#d99026]/20 border-[#d99026] text-[#e8c682]'
                                : 'bg-[#c2ac7c]/20 border-[#c2ac7c] text-white'
                              : 'bg-[#1a1f19] border-[#4c564e]/70 text-[#9a927d] hover:text-[#ede7d5] hover:border-[#7d7762]'
                          }`}
                        >
                          {sub.icon}
                          {sub.label}
                        </button>
                      );
                    })}
                    <button
                      onClick={() => {
                        engineRef.current?.playUiClick();
                        setShowCompare(true);
                      }}
                      className="ml-auto inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[2px] border border-[#8d966c]/70 bg-[#1f261e] hover:border-[#f0ad42] hover:text-[#ede7d5] text-xs font-bold text-[#c9c0a8] whitespace-nowrap shrink-0 cursor-pointer transition-colors"
                    >
                      <BarChart3 className="w-3.5 h-3.5 text-[#8d966c]" />
                      Compare Units
                    </button>
                  </div>
                )}

                <div className="flex-1 min-h-0 overflow-y-auto p-4 md:p-5">
                  {/* TAB: DEPLOY -> CHALLENGES */}
                  {((lobbyTab === 'deploy' && deploySubTab === 'challenges') || (lobbyTab === 'mastery' && masterySubTab === 'challenges')) && (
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
                        className={`p-3.5 rounded-[2px] border flex flex-col justify-between gap-2.5 transition-colors ${
                          completed
                            ? 'bg-[#1a130b]/88 border-[#d99026]/60'
                            : 'bg-[#120d1a]/86 border-[#d99026]/20 hover:border-[#d99026]/50'
                        }`}
                      >
                        <div className="space-y-2">
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <div className="text-sm font-bold text-white leading-tight truncate">
                                {ch.name}
                              </div>
                              <div className="text-[11px] text-[#9a927d] mt-0.5">
                                {mapInfo.name} ·{' '}
                                <span
                                  className={
                                    ch.difficulty === 'intermediate'
                                      ? 'text-[#d96963]'
                                      : 'text-[#9ec278]'
                                  }
                                >
                                  {diffInfo.name}
                                </span>
                              </div>
                            </div>
                            <span
                              className={`shrink-0 font-mono text-[11px] font-semibold tabular-nums ${
                                completed ? 'text-[#f0ad42]' : 'text-[#e8c682]/90'
                              }`}
                            >
                              {completed ? 'Cleared' : `+${ch.rewardCredits} CR`}
                            </span>
                          </div>

                          <div className="text-[11px] text-[#e8c682]/95 truncate">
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
                                      ? 'bg-[#261413]/40 border-[#9e2a24]/45 text-[#e8b0ac]'
                                      : isEquipped
                                      ? 'bg-[#1e2618]/40 border-[#7c9e59]/50 text-[#bfd9a0]'
                                      : 'bg-amber-950/35 border-[#d99026]/40 text-[#e8c682]'
                                  }`}
                                >
                                  {towerIcon(tType)}
                                  {TOWER_CONFIGS[tType].name}
                                  {isLocked ? (
                                    <Lock className="w-2.5 h-2.5 text-[#d96963]" />
                                  ) : isEquipped ? (
                                    <Check className="w-2.5 h-2.5 text-[#9ec278]" />
                                  ) : null}
                                </span>
                              );
                            })}
                          </div>

                          {loadoutStatus.restrictedTowers.length > 0 && (
                            <div className="text-[10px] font-mono text-[#d96963] leading-snug bg-[#261413]/35 border border-[#9e2a24]/35 rounded px-2 py-1">
                              Restricted equipped:{' '}
                              {loadoutStatus.restrictedTowers
                                .map((t) => TOWER_CONFIGS[t].name)
                                .join(', ')}
                            </div>
                          )}

                          <div className="text-[11px] text-[#e8b0ac]/90 leading-snug">
                            <span className="font-semibold text-[#d96963]">{ch.modifierName}:</span>{' '}
                            {ch.modifierSummary}
                          </div>
                        </div>

                        <div className="space-y-1.5">
                          {canAutoEquip && (
                            <button
                              onClick={() => engineRef.current?.equipChallengeLoadout(ch.id)}
                              className="w-full inline-flex items-center justify-center gap-1.5 py-1.5 rounded-[2px] bg-[#5f7863]/20 hover:bg-[#5f7863]/30 border border-[#6f8672]/50 text-[#b6c9b4] text-[11px] font-semibold transition-colors cursor-pointer"
                            >
                              <ShieldCheck className="w-3.5 h-3.5" />
                              Equip Required Loadout
                            </button>
                          )}
                          <button
                            onClick={() => engineRef.current?.startChallenge(ch.id)}
                            disabled={!loadoutStatus.canStart}
                            className={`w-full inline-flex items-center justify-center gap-1.5 py-2 rounded-[2px] text-xs font-semibold transition-colors ${
                              !loadoutStatus.canStart
                                ? 'bg-[#282f28]/90 border border-[#4c564e] text-[#9a927d] cursor-not-allowed'
                                : completed
                                ? 'bg-[#1c1526] hover:bg-[#271d35] border border-[#d99026]/45 text-[#e8c682] cursor-pointer'
                                : 'bg-[#d99026] hover:bg-[#f0ad42] text-[#16140f] cursor-pointer'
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
                <div className="max-w-6xl mx-auto mt-5 pt-4 border-t border-[#d99026]/20">
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                    <div>
                      <h3
                        className="text-lg font-bold text-white leading-none"
                        style={{ fontFamily: 'var(--font-display)' }}
                      >
                        Custom Challenge Modes
                      </h3>
                      <p className="text-[11px] text-[#9a927d] mt-0.5">
                        One-click tactical modifier stacks — full loadout allowed with bonus CR &amp; XP rewards
                      </p>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    {CUSTOM_CHALLENGE_PRESETS.map((preset) => (
                      <div
                        key={preset.id}
                        className="p-3.5 rounded-[2px] bg-[#140e1f]/90 border border-[#8a7654]/35 hover:border-[#8a7654]/70 flex flex-col justify-between gap-2.5 transition-all duration-150 ease-out hover:-translate-y-0.5"
                      >
                        <div className="space-y-1">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-sm font-bold text-white">{preset.name}</span>
                            <span className="font-mono text-[11px] font-bold text-[#9ec278] tabular-nums">
                              +{preset.bonusPct}% CR/XP
                            </span>
                          </div>
                          <div className="text-[11px] text-[#9a927d]">
                            {MAP_DEFINITIONS[preset.mapId].name} · {DIFFICULTY_DEFINITIONS[preset.difficulty].name}
                          </div>
                          <div className="text-[11px] text-[#d4be94]/90 leading-snug">
                            {preset.subtitle}
                          </div>
                        </div>
                        <button
                          onClick={() => engineRef.current?.startCustomChallengePreset(preset.id)}
                          className="w-full py-2 rounded-[2px] bg-[#7c6848]/25 hover:bg-[#7c6848]/35 border border-[#8a7654]/60 text-[#d4be94] text-xs font-semibold transition-all duration-150 active:scale-[0.98] cursor-pointer"
                        >
                          Launch Custom Mode
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
                    </div>
                  )}

                  {/* TAB: FABRICATION (Unlocks Account Level 75 · Sequential Single-Material Assembly) */}
                  {lobbyTab === 'fabrication' && (
                    <div key="fabrication" className="lobby-tab-enter space-y-3">
                      {levelInfo.level < FORGE_UNLOCK_LEVEL ? (
                        <div className="p-6 border border-[#b05a3c]/70 bg-[#1a1311] text-center space-y-3">
                          <div className="mx-auto flex h-12 w-12 items-center justify-center border border-[#b05a3c]/60 bg-[#2a1712] text-[#e08b6a]">
                            <Lock className="h-6 w-6" />
                          </div>
                          <div className="font-stencil text-lg font-extrabold tracking-[0.14em] text-[#f0d0c2]">
                            FOUNDRY LOCKED — REQUIRES ACCOUNT LEVEL {FORGE_UNLOCK_LEVEL}
                          </div>
                          <div className="font-mono text-xs text-[#c9c0a8]">
                            Level {levelInfo.level} / {FORGE_UNLOCK_LEVEL}
                          </div>
                          <div className="mx-auto h-2.5 max-w-md overflow-hidden border border-[#4c564e] bg-black/60">
                            <div
                              className="h-full bg-[#b05a3c] transition-all duration-300"
                              style={{ width: `${Math.min(100, (levelInfo.level / FORGE_UNLOCK_LEVEL) * 100)}%` }}
                            />
                          </div>
                        </div>
                      ) : (
                      <>
                        {/* Blueprint Selector Strip */}
                        <div className="flex flex-wrap items-center gap-2">
                          {FABRICATION_RECIPES.map((r) => {
                            const active = selectedFab === r.towerType;
                            const owned = profile.unlockedTowers.includes(r.towerType);
                            const built = profile.forgeAssembledParts?.[r.towerType] ?? 0;
                            const isHH = r.towerType === 'headhunter';
                            return (
                              <button
                                key={r.towerType}
                                onClick={() => {
                                  const key = r.towerType as ForgeBlueprintTower;
                                  setSelectedFab(key);
                                  setFabNotice('');
                                  if (key === 'cobalt_9' || key === 'headhunter' || key === 'starbreaker') {
                                    engineRef.current?.setForgeShowcaseTower(key);
                                  }
                                }}
                                className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-[2px] border text-xs font-semibold cursor-pointer transition-colors ${
                                  active
                                    ? isHH
                                      ? 'bg-[#9e2a24]/20 border-[#9e2a24] text-[#f0d0ce]'
                                      : 'bg-[#5f7863]/20 border-[#6f8672] text-[#e1e8dc]'
                                    : 'bg-[#111622]/90 border-[#4c564e]/80 text-[#c9c0a8] hover:text-white hover:border-[#7d7762]'
                                }`}
                              >
                                {isHH ? <Swords className="w-3.5 h-3.5 text-[#d96963]" /> : r.towerType === 'vanguard_mech' ? <Cpu className="w-3.5 h-3.5 text-cyan-300" /> : <Zap className="w-3.5 h-3.5 text-[#b6c9b4]" />}
                                {r.name}
                                <span className="font-mono text-[10px] opacity-85">
                                  {owned ? 'OWNED' : `${built}/${r.parts.length} · ${r.creditsCost.toLocaleString()} CR`}
                                </span>
                              </button>
                            );
                          })}
                        </div>

                        {/* Active Blueprint Sequential Assembly Card */}
                        {FABRICATION_RECIPES.filter((r) => r.towerType === selectedFab).map((recipe) => {
                          const owned = profile.unlockedTowers.includes(recipe.towerType);
                          const builtCount = owned ? recipe.parts.length : (profile.forgeAssembledParts?.[recipe.towerType] ?? 0);
                          const allPartsBuilt = builtCount >= recipe.parts.length;
                          const canFinalize = !owned && allPartsBuilt && profile.credits >= recipe.finalCost;
                          const isHH = recipe.towerType === 'headhunter';

                          return (
                            <div
                              key={recipe.towerType}
                              className={`p-4 md:p-5 rounded-[2px] bg-[#111622]/92 border flex flex-col gap-3.5 ${
                                isHH ? 'border-[#9e2a24]/45' : 'border-[#6f8672]/40'
                              }`}
                            >
                              <div className="flex flex-wrap items-start justify-between gap-3">
                                <div>
                                  <div className="flex items-center gap-2">
                                    {isHH ? <Swords className="w-5 h-5 text-[#d96963]" /> : recipe.towerType === 'vanguard_mech' ? <Cpu className="w-5 h-5 text-cyan-300" /> : <Zap className="w-5 h-5 text-[#b6c9b4]" />}
                                    <h3 className="text-2xl font-bold text-white leading-none" style={{ fontFamily: 'var(--font-display)' }}>
                                      {recipe.name}
                                    </h3>
                                    <span className="px-2 py-0.5 rounded border border-[#6f8672]/45 bg-[#5f7863]/15 text-[#b6c9b4] font-mono text-[10px] font-semibold">
                                      {owned ? 'FABRICATED' : `STAGE ${Math.min(recipe.parts.length + 1, builtCount + 1)} / ${recipe.parts.length + 1}`}
                                    </span>
                                  </div>
                                  <p className="text-xs text-[#c9c0a8] mt-1.5 leading-snug max-w-2xl">
                                    {recipe.tagline}
                                  </p>
                                </div>
                                <div className="text-right shrink-0 font-mono text-xs tabular-nums">
                                  <div className="text-[#f0ad42] font-bold">
                                    Total {recipe.creditsCost.toLocaleString()} CR
                                  </div>
                                  <div className="text-[10px] text-[#9a927d] mt-0.5">{recipe.metaLabel}</div>
                                </div>
                              </div>

                              {/* Strict Sequential Part-by-Part Assembly List */}
                              <div className="space-y-2">
                                {recipe.parts.map((part, idx) => {
                                  const isBuilt = idx < builtCount;
                                  const isCurrent = !owned && idx === builtCount;
                                  const isLocked = !owned && idx > builtCount;
                                  const matInfo = FABRICATION_MATERIALS[part.materialId];
                                  const have = profile.materials?.[part.materialId] ?? 0;
                                  const hasMat = have >= part.materialQty;
                                  const hasCr = profile.credits >= part.creditsCost;
                                  const canBuildPart = isCurrent && hasMat && hasCr;
                                  return (
                                    <div
                                      key={part.id}
                                      className={`flex flex-wrap items-center justify-between gap-2.5 p-2.5 border rounded-[2px] ${
                                        isBuilt
                                          ? 'bg-[#1a2617]/65 border-[#7c9e59]/55'
                                          : isCurrent
                                          ? 'bg-[#261f12]/90 border-[#f0ad42]/80'
                                          : 'bg-[#0b0e15]/80 border-[#38403a]/70 opacity-65'
                                      }`}
                                    >
                                      <div className="flex items-center gap-2.5 min-w-0">
                                        <span className="font-mono text-[10px] font-bold px-1.5 py-0.5 border border-[#4c564e] bg-black/40 text-[#c9c0a8]">
                                          P{idx + 1}
                                        </span>
                                        <div className="min-w-0">
                                          <div className="text-xs font-bold text-white truncate">{part.name}</div>
                                          <div className="font-mono text-[10px] text-[#c9c0a8] tabular-nums">
                                            <span className={hasMat || isBuilt ? 'text-[#9ec278]' : 'text-[#e8c682]'}>
                                              {matInfo.name}: {have} / {part.materialQty}
                                            </span>
                                            {' · '}
                                            <span className={hasCr || isBuilt ? 'text-[#f0ad42]' : 'text-[#d96963]'}>
                                              {part.creditsCost.toLocaleString()} CR
                                            </span>
                                          </div>
                                        </div>
                                      </div>

                                      {isBuilt ? (
                                        <span className="inline-flex items-center gap-1 font-mono text-[10px] font-bold text-[#9ec278]">
                                          <Check className="w-3.5 h-3.5" /> ASSEMBLED
                                        </span>
                                      ) : isLocked ? (
                                        <span className="inline-flex items-center gap-1 font-mono text-[10px] text-[#9a927d]">
                                          <Lock className="w-3 h-3" /> Complete P{idx} First
                                        </span>
                                      ) : (
                                        <button
                                          disabled={!canBuildPart}
                                          onClick={() => {
                                            const ok = engineRef.current?.buildForgePart(recipe.towerType, idx);
                                            setFabNotice(ok ? `Part ${idx + 1}: ${part.name} assembled!` : 'Need required boss material or credits.');
                                          }}
                                          className={`px-3.5 py-1.5 rounded-[2px] font-mono text-[11px] font-bold transition ${
                                            canBuildPart
                                              ? 'bg-[#d99026] hover:bg-[#f0ad42] text-[#16140f] cursor-pointer'
                                              : 'bg-[#171d2a] border border-[#4c564e] text-[#7d7868] cursor-not-allowed'
                                          }`}
                                        >
                                          Build Part {idx + 1}
                                        </button>
                                      )}
                                    </div>
                                  );
                                })}
                              </div>

                              <div className="flex flex-wrap items-center justify-between gap-2.5 pt-1 border-t border-[#343b35]">
                                <div className="flex flex-wrap items-center gap-2.5">
                                  {owned ? (
                                    <button
                                      onClick={() => setLobbyTab('loadout')}
                                      className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-[2px] bg-[#5f7d43]/20 hover:bg-[#5f7d43]/30 border border-[#7c9e59]/60 text-[#bfd9a0] text-xs font-bold cursor-pointer transition-colors"
                                    >
                                      <Check className="w-4 h-4" />
                                      Owned — Equip in Loadout
                                    </button>
                                  ) : (
                                    <button
                                      disabled={!canFinalize}
                                      onClick={() => {
                                        const ok = engineRef.current?.fabricateTower(recipe.towerType);
                                        if (ok) {
                                          setFabNotice(`${recipe.name} fabricated and unlocked!`);
                                        } else {
                                          setFabNotice('Assemble all parts and hold the final CR fee first.');
                                        }
                                      }}
                                      className={`inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-[2px] text-xs font-bold transition-colors ${
                                        canFinalize
                                          ? 'bg-[#5f7863] hover:bg-[#7f9680] text-[#16140f] cursor-pointer'
                                          : 'bg-[#171d2a] border border-[#4c564e] text-[#7d7868] cursor-not-allowed'
                                      }`}
                                    >
                                      <Flame className="w-4 h-4" />
                                      Fabricate {recipe.name} ({recipe.finalCost.toLocaleString()} CR)
                                    </button>
                                  )}
                                  {fabNotice && (
                                    <span className="text-xs font-mono text-[#b6c9b4]">{fabNotice}</span>
                                  )}
                                </div>
                                <div className="text-[10px] font-mono text-[#9a927d]">{recipe.tier6Note}</div>
                              </div>
                            </div>
                          );
                        })}
                      </>
                      )}
                    </div>
                  )}

                  {/* TAB: MASTERY -> CONTRACTS (Unlocks Account Level 50 · 5 Hard Contracts per Tower) */}
                  {lobbyTab === 'mastery' && masterySubTab === 'contracts' && (
                    <div key="contracts" className="lobby-tab-enter space-y-3">
                      {levelInfo.level < CONTRACTS_UNLOCK_LEVEL ? (
                        <div className="p-6 border border-[#d99026]/65 bg-[#1b150e] text-center space-y-3">
                          <div className="mx-auto flex h-12 w-12 items-center justify-center border border-[#d99026]/60 bg-[#2a1f12] text-[#f0ad42]">
                            <Lock className="h-6 w-6" />
                          </div>
                          <div className="font-stencil text-lg font-extrabold tracking-[0.14em] text-[#f0ad42]">
                            UNAVAILABLE — REQUIRES ACCOUNT LEVEL {CONTRACTS_UNLOCK_LEVEL}
                          </div>
                          <div className="font-mono text-xs text-[#dfd8c4]">
                            Level {levelInfo.level} / {CONTRACTS_UNLOCK_LEVEL}
                          </div>
                          <div className="mx-auto h-2.5 max-w-md overflow-hidden border border-[#4c564e] bg-black/60">
                            <div
                              className="h-full bg-[#d99026] transition-all duration-300"
                              style={{ width: `${Math.min(100, (levelInfo.level / CONTRACTS_UNLOCK_LEVEL) * 100)}%` }}
                            />
                          </div>
                        </div>
                      ) : (() => {
                        const activeTarget: TowerType = CONTRACT_UNLOCK_TOWERS.includes(profile.selectedContractTower)
                          ? profile.selectedContractTower
                          : 'strike_team';
                        const activeContracts = getUnlockContractsForTower(activeTarget);
                        const meta = CONTRACT_TOWER_META[activeTarget];
                        const claimedCount = activeContracts.filter((c) => profile.claimedContracts?.includes(c.id)).length;
                        const unlocked = profile.unlockedTowers.includes(activeTarget);
                        const pct = Math.min(100, (claimedCount / STRIKE_TEAM_CONTRACTS_REQUIRED) * 100);
                        return (
                          <>
                            {/* Choose Which Contract Tower to Unlock */}
                            <div className="space-y-1.5">
                              <div className="text-[11px] font-mono uppercase tracking-wider text-[#f0ad42]/90">
                                Choose Tower to Unlock via Hard Contracts (5 Required)
                              </div>
                              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                                {CONTRACT_UNLOCK_TOWERS.map((tType) => {
                                  const isSelected = activeTarget === tType;
                                  const isOwned = profile.unlockedTowers.includes(tType);
                                  const cList = getUnlockContractsForTower(tType);
                                  const cDone = cList.filter((c) => profile.claimedContracts?.includes(c.id)).length;
                                  const tMeta = CONTRACT_TOWER_META[tType];
                                  return (
                                    <button
                                      key={`unlock-pick-${tType}`}
                                      onClick={() => engineRef.current?.selectContractTower(tType)}
                                      className={`flex items-center justify-between gap-2 px-3 py-2.5 rounded-[2px] border text-left cursor-pointer transition-colors ${
                                        isSelected
                                          ? 'bg-[#d99026]/20 border-[#d99026] text-white'
                                          : 'bg-[#1b120b]/92 border-[#d99026]/25 text-[#c9c0a8] hover:border-[#d99026]/60'
                                      }`}
                                    >
                                      <div className="flex items-center gap-2 min-w-0">
                                        {towerIcon(tType)}
                                        <div className="min-w-0">
                                          <div className="font-bold text-xs text-white truncate">
                                            {tMeta?.title ?? TOWER_CONFIGS[tType].name.toUpperCase()}
                                          </div>
                                          <div className="text-[10px] font-mono text-[#e8c682]/80">
                                            {isOwned ? 'UNLOCKED ✓' : `${cDone}/${STRIKE_TEAM_CONTRACTS_REQUIRED} Contracts`}
                                          </div>
                                        </div>
                                      </div>
                                      {isOwned ? (
                                        <Check className="w-4 h-4 text-[#9ec278] shrink-0" />
                                      ) : (
                                        <Lock className="w-3.5 h-3.5 text-[#f0ad42] shrink-0" />
                                      )}
                                    </button>
                                  );
                                })}
                              </div>
                            </div>

                            {/* Active Target Tower Unlock Progress Banner */}
                            <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 rounded-[2px] bg-[#1d120a]/95 border border-[#d99026]/40">
                              <div className="flex items-center gap-3 min-w-0">
                                <div className="p-2 rounded-[2px] bg-[#9e2a24]/15 border border-[#9e2a24]/40">
                                  {towerIcon(activeTarget)}
                                </div>
                                <div>
                                  <div className="flex flex-wrap items-center gap-2">
                                    <span className="font-bold text-sm text-white">
                                      {meta?.title ?? TOWER_CONFIGS[activeTarget].name.toUpperCase()}
                                    </span>
                                    <span className="px-2 py-0.5 rounded bg-[#9e2a24]/20 border border-[#9e2a24]/45 text-[#e8b0ac] font-mono text-[10px] font-semibold">
                                      {meta?.badge ?? 'ACTIVE CONTRACT'}
                                    </span>
                                    {unlocked && (
                                      <span className="px-2 py-0.5 rounded bg-[#5f7d43]/20 border border-[#7c9e59]/50 text-[#9ec278] font-mono text-[10px] font-semibold">
                                        UNLOCKED ✓
                                      </span>
                                    )}
                                  </div>
                                  <div className="text-[11px] text-amber-100/80 mt-0.5">
                                    {meta?.subtitle ?? TOWER_CONFIGS[activeTarget].summary}
                                  </div>
                                </div>
                              </div>
                              <div className="w-48 shrink-0">
                                <div className="flex items-center justify-between text-[11px] font-mono mb-1">
                                  <span className="text-[#c9c0a8]">Unlock Progress</span>
                                  <span className={unlocked ? 'text-[#9ec278] font-bold' : 'text-[#f0ad42] font-bold'}>
                                    {claimedCount} / {STRIKE_TEAM_CONTRACTS_REQUIRED}
                                  </span>
                                </div>
                                <div className="w-full h-2 bg-black/60 rounded overflow-hidden border border-[#d99026]/25">
                                  <div
                                    className={`h-full transition-all duration-300 ${unlocked ? 'bg-emerald-400' : 'bg-[#f0ad42]'}`}
                                    style={{ width: `${pct}%` }}
                                  />
                                </div>
                              </div>
                            </div>

                            {/* Void Syphoner 3-Step Secret Questline Tracker */}
                            {activeTarget === 'void_miner' && (
                              <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 border border-purple-500/50 bg-[#1a1124] font-mono text-[11px]">
                                <div className="flex flex-wrap items-center gap-3 text-purple-200">
                                  <span className={profile.voidMinerContractsDone ? 'text-[#9ec278]' : 'text-[#f0ad42]'}>
                                    1. 5 Extreme Contracts {profile.voidMinerContractsDone ? '✓' : `(${claimedCount}/5)`}
                                  </span>
                                  <span>→</span>
                                  <span className={profile.voidMinerCutsceneSeen ? 'text-[#9ec278]' : 'text-purple-300'}>
                                    2. Discovery Cutscene {profile.voidMinerCutsceneSeen ? '✓' : 'Pending'}
                                  </span>
                                  <span>→</span>
                                  <span className={unlocked ? 'text-[#9ec278]' : 'text-purple-300'}>
                                    3. Wave 11+ Cave Breach {unlocked ? '✓' : 'Hidden'}
                                  </span>
                                </div>
                                {profile.voidMinerContractsDone && (
                                  <button
                                    onClick={() => engineRef.current?.openVoidMinerCutscene()}
                                    className="px-2.5 py-1 border border-purple-400/70 bg-purple-900/50 text-purple-100 hover:bg-purple-800/60 cursor-pointer text-[10px] font-bold"
                                  >
                                    Watch Discovery Cutscene
                                  </button>
                                )}
                              </div>
                            )}

                            {/* 5 Hard Bounty Contracts Grid */}
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5">
                              {activeContracts.map((c) => {
                                const val = Math.min(c.goal, c.getValue(profile));
                                const done = val >= c.goal;
                                const claimed = profile.claimedContracts?.includes(c.id) ?? false;
                                const cPct = Math.min(100, (val / Math.max(1, c.goal)) * 100);
                                return (
                                  <div
                                    key={c.id}
                                    className={`p-3.5 rounded-[2px] border flex flex-col justify-between gap-2.5 ${
                                      claimed
                                        ? 'bg-[#131814]/90 border-[#7c9e59]/35'
                                        : done
                                        ? 'bg-[#26180c]/95 border-[#d99026]/75 shadow-lg'
                                        : 'bg-[#1b120b]/92 border-[#d99026]/20'
                                    }`}
                                  >
                                    <div className="space-y-1">
                                      <div className="flex items-start justify-between gap-2">
                                        <div>
                                          <div className="font-bold text-sm text-amber-50 leading-tight">{c.title}</div>
                                          <div className="text-[10px] font-mono text-[#f0ad42]/85 uppercase tracking-wider">
                                            Posted by {c.issuer}
                                          </div>
                                        </div>
                                        <span className="font-mono text-xs font-bold text-[#9ec278] shrink-0">
                                          +{c.rewardCredits.toLocaleString()} CR
                                        </span>
                                      </div>
                                      <p className="text-[11px] text-[#c9c0a8] leading-snug">{c.description}</p>
                                    </div>

                                    <div className="space-y-2">
                                      <div>
                                        <div className="flex justify-between text-[10px] font-mono text-[#9a927d] mb-1 tabular-nums">
                                          <span>Progress</span>
                                          <span className={done ? 'text-[#f0ad42] font-semibold' : 'text-[#c9c0a8]'}>
                                            {val.toLocaleString()} / {c.goal.toLocaleString()}
                                          </span>
                                        </div>
                                        <div className="w-full h-1.5 bg-black/50 rounded overflow-hidden">
                                          <div
                                            className={`h-full transition-all duration-200 ${claimed ? 'bg-emerald-400' : done ? 'bg-[#f0ad42]' : 'bg-amber-600/80'}`}
                                            style={{ width: `${cPct}%` }}
                                          />
                                        </div>
                                      </div>

                                      {claimed ? (
                                        <div className="w-full py-1.5 rounded bg-[#5f7d43]/15 border border-[#7c9e59]/35 text-[#9ec278] text-[11px] font-mono font-semibold text-center inline-flex items-center justify-center gap-1">
                                          <Check className="w-3.5 h-3.5" />
                                          Bounty Claimed
                                        </div>
                                      ) : (
                                        <button
                                          disabled={!done}
                                          onClick={() => engineRef.current?.claimContract(c.id, activeTarget)}
                                          className={`w-full py-1.5 rounded text-[11px] font-semibold transition-colors ${
                                            done
                                              ? 'bg-[#d99026] hover:bg-[#f0ad42] text-[#16140f] cursor-pointer'
                                              : 'bg-black/35 border border-[#4c564e]/70 text-[#7d7868] cursor-not-allowed'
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
                  <header className="flex md:hidden flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#4c564e]/70 mb-4">
                  <nav className="flex flex-wrap items-center gap-1">
                    {([
                      { id: 'deploy', label: 'Deploy', icon: <Play className="w-3.5 h-3.5" /> },
                      { id: 'loadout', label: 'Inv', icon: <Layers className="w-3.5 h-3.5" /> },
                      { id: 'shop', label: 'Shop', icon: <ShoppingBag className="w-3.5 h-3.5" /> },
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
                            ? 'text-[#f0ad42] border-[#d99026]'
                            : 'text-[#9a927d] border-transparent hover:text-[#ede7d5]'
                        }`}
                      >
                        {tab.icon}
                        {tab.label}
                        {tab.id === 'loadout' && (
                          <span className="font-mono text-[11px] text-[#9a927d] tabular-nums">
                            {profile.equippedTowers.length}/{MAX_EQUIPPED_TOWERS}
                          </span>
                        )}
                        {tab.id === 'profile' && claimableCount > 0 && (
                          <span className="font-mono text-[11px] text-[#f0ad42] font-bold tabular-nums">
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
                <div key="deploy" className="lobby-tab-enter grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
                  {/* Left: Topographic Sector Map, Mode, Briefing, Modifiers */}
                  <div className="lg:col-span-8 space-y-4">
                    <div className="fob-topo border border-[#536146] p-3">
                      <div className="mb-2.5 flex items-center justify-between">
                        <span className="font-stencil text-xs font-bold tracking-[0.14em] text-[#c2ac7c]">
                          TOPOGRAPHIC SECTOR MAP
                        </span>
                        <span className="font-mono text-[9px] uppercase tracking-widest text-[#9a927d]">
                          GRID 47-ALPHA
                        </span>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {MAP_LIST.map((id) => {
                          const m = MAP_DEFINITIONS[id];
                          const active = titleMap === id;
                          const cliffCount = m.cliffZones.length;
                          return (
                            <button
                              key={id}
                              onClick={() => {
                                engineRef.current?.playUiClick();
                                handleSelectTitleMap(id);
                              }}
                              className={`text-left p-3 border transition-colors cursor-pointer ${
                                active
                                  ? 'bg-[#36301f] border-[#f0ad42] text-[#ede7d5]'
                                  : 'bg-[#1c2219]/92 border-[#48543f] text-[#d5ccb4] hover:border-[#c2ac7c]'
                              }`}
                            >
                              <div className="flex items-center justify-between gap-1.5 mb-0.5">
                                <span className="font-semibold text-sm text-white">{m.name}</span>
                                {id === 'scrapyard_yard' && (
                                  <span className="px-1.5 py-0.5 rounded bg-[#d99026]/20 border border-[#d99026]/50 text-[#e8c682] font-mono text-[9px] font-semibold">
                                    2-LANE · TIGHT
                                  </span>
                                )}
                                {id === 'harbor' && (
                                  <span className="px-1.5 py-0.5 rounded bg-[#5f7863]/20 border border-[#6f8672]/50 text-[#b6c9b4] font-mono text-[9px] font-semibold">
                                    HARBOR
                                  </span>
                                )}
                              </div>
                              <div className="text-xs text-[#9a927d]">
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
                      <div className="text-xs font-semibold text-[#c9c0a8] mb-2.5">
                        Operation Mode &amp; Enemy Faction
                      </div>
                      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
                        {DIFFICULTY_LIST.map((id) => {
                          const d = DIFFICULTY_DEFINITIONS[id];
                          const active = !titleSandbox && titleDiff === id;
                          const activeCls =
                            id === 'nightmare'
                              ? 'bg-rose-950/65 border-rose-500 text-rose-50 shadow-[0_0_12px_rgba(244,63,94,0.3)]'
                              : id === 'expert'
                              ? 'bg-red-600/22 border-red-500 text-white'
                              : id === 'elite'
                              ? 'bg-[#7c6848]/20 border-[#8a7654] text-white'
                              : id === 'intermediate'
                              ? 'bg-[#9e2a24]/16 border-[#9e2a24] text-white'
                              : 'bg-[#d99026]/16 border-[#d99026] text-white';
                          const tagCls =
                            id === 'nightmare'
                              ? 'text-rose-300'
                              : id === 'expert'
                              ? 'text-red-300'
                              : id === 'elite'
                              ? 'text-[#d4be94]'
                              : id === 'intermediate'
                              ? 'text-[#d96963]'
                              : 'text-[#f0ad42]';
                          return (
                            <button
                              key={id}
                              onClick={() => {
                                setTitleSandbox(false);
                                handleSelectTitleDiff(id);
                              }}
                              className={`text-left p-2.5 rounded-[2px] border transition-colors cursor-pointer ${
                                active
                                  ? activeCls
                                  : 'bg-[#222822] border-[#4c564e]/80 text-[#c9c0a8] hover:border-[#7d7762]'
                              }`}
                            >
                              <div className="flex items-center justify-between gap-1 mb-0.5">
                                <span className="font-semibold text-xs text-white truncate">{d.name}</span>
                                <span className={`text-[11px] font-mono tabular-nums ${tagCls}`}>{d.maxWaves}w</span>
                              </div>
                              <div className="text-[11px] text-[#9a927d] truncate">{d.faction}</div>
                            </button>
                          );
                        })}

                        <button
                          onClick={() => setTitleSandbox(true)}
                          className={`text-left p-2.5 rounded-[2px] border transition-colors cursor-pointer ${
                            titleSandbox
                              ? 'bg-[#c2ac7c]/16 border-[#9a8458] text-white'
                              : 'bg-[#222822] border-[#4c564e]/80 text-[#c9c0a8] hover:border-[#7d7762]'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-1 mb-0.5">
                            <span className="font-semibold text-xs text-white truncate">Sandbox</span>
                            <span className="text-[11px] font-mono text-[#c2ac7c]">All</span>
                          </div>
                          <div className="text-[11px] text-[#9a927d] truncate">$99,999 · Test</div>
                        </button>
                      </div>

                      {titleSandbox ? (
                        <div className="mt-3 p-3 rounded-[2px] bg-[#161a15] border border-[#9a8458]/35 flex flex-wrap items-center justify-between gap-2">
                          <span className="text-xs text-[#c2ac7c]">Sandbox Test Roster</span>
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
                                      ? 'bg-[#c2ac7c]/20 border-[#9a8458] text-[#ede7d5]'
                                      : 'bg-[#222822] border-[#4c564e] text-[#9a927d] hover:text-[#ede7d5]'
                                  }`}
                                >
                                  {id === 'easy'
                                    ? 'Insurgents'
                                    : id === 'intermediate'
                                    ? 'PMC'
                                    : id === 'elite'
                                    ? 'Elite'
                                    : id === 'nightmare'
                                    ? 'Nightmare'
                                    : 'Globex'}{' '}
                                  ({d.maxWaves}w)
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      ) : (
                        <div className="mt-3 p-3 rounded-[2px] bg-[#161a15] border border-[#343b35] text-xs text-[#c9c0a8] leading-relaxed">
                          <p className="italic">&ldquo;{titleDiffDef.lore}&rdquo;</p>
                          {(titleDiff === 'elite' || titleDiff === 'expert' || titleDiff === 'nightmare') && (
                            <div className="mt-2 text-[11px] font-mono text-[#9a927d]">
                              {titleDiff === 'nightmare'
                                ? 'Drone ambush convoy · Burning escort truck · Injured Command Post · 1.85× fuel drain · Paper Map'
                                : titleDiff === 'elite'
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
                        <div className="pt-3 border-t border-[#343b35]/80 space-y-2.5">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="text-xs font-semibold text-[#c9c0a8]">
                              Difficulty Modifiers (Custom Stack)
                            </span>
                            <span className={`text-xs font-mono tabular-nums ${bonusPct > 0 ? 'text-[#9ec278] font-semibold' : 'text-[#7d7868]'}`}>
                              {bonusPct > 0 ? `+${bonusPct}% CR & XP active` : 'Stack modifiers for bonus CR & XP'}
                            </span>
                          </div>
                          <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                            {CUSTOM_MODIFIERS.map((mod) => {
                              const active = activeModIds.includes(mod.id);
                              const activeCls =
                                mod.accent === 'rose'
                                  ? 'bg-[#9e2a24]/20 border-[#9e2a24] text-[#f0d0ce]'
                                  : mod.accent === 'sky'
                                  ? 'bg-[#5f7863]/20 border-[#6f8672] text-[#e1e8dc]'
                                  : mod.accent === 'violet'
                                  ? 'bg-[#7c6848]/20 border-[#8a7654] text-[#d4be94]'
                                  : 'bg-[#d99026]/20 border-[#d99026] text-amber-100';
                              return (
                                <button
                                  key={mod.id}
                                  onClick={() => engineRef.current?.toggleNormalModifier(mod.id)}
                                  title={mod.description}
                                  className={`px-2.5 py-2 rounded-[2px] border text-left transition-all duration-150 ease-out active:scale-[0.97] cursor-pointer ${
                                    active
                                      ? `${activeCls} -translate-y-0.5`
                                      : 'bg-[#121822] border-[#343b35] text-[#c9c0a8] hover:border-[#5d685f]'
                                  }`}
                                >
                                  <div className="flex items-center justify-between gap-1">
                                    <span className="text-[11px] font-bold truncate">{mod.name}</span>
                                    <span className="text-[9px] font-mono text-[#9ec278] shrink-0">+{mod.bonusPct}%</span>
                                  </div>
                                  <div className="text-[10px] font-mono text-[#9a927d] mt-0.5">{mod.shortTag}</div>
                                </button>
                              );
                            })}
                          </div>
                          {unlockedChallenges.length > 0 && (
                            <div className="pt-1">
                              <div className="text-[10px] font-mono uppercase tracking-wider text-[#7d7868] mb-1.5">
                                Trial Modifiers (+15% each)
                              </div>
                              <div className="flex flex-wrap gap-1.5">
                                {unlockedChallenges.map((ch) => {
                                  const active = activeModIds.includes(ch.id);
                                  return (
                                    <button
                                      key={ch.id}
                                      onClick={() => engineRef.current?.toggleNormalModifier(ch.id)}
                                      className={`px-2.5 py-1 rounded-[2px] border text-[11px] font-medium transition-all duration-150 active:scale-[0.97] cursor-pointer ${
                                        active
                                          ? 'bg-[#d99026]/20 border-[#d99026] text-amber-100'
                                          : 'bg-[#222822] border-[#4c564e] text-[#c9c0a8] hover:border-[#7d7762]'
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
                  <div className="lg:col-span-4 flex flex-col justify-between gap-4 lg:border-l lg:border-[#343b35]/80 lg:pl-6">
                    <div className="space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-[#c9c0a8]">Active Loadout</span>
                        <span className="text-xs font-mono text-[#9a927d] tabular-nums">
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
                                className="w-full px-3 py-2 rounded-[2px] border border-dashed border-[#4c564e]/80 bg-[#161a15]/70 hover:border-[#d99026]/50 text-left flex items-center justify-between text-xs text-[#7d7868] hover:text-[#c9c0a8] transition-colors cursor-pointer"
                              >
                                <span>Slot {slotIdx + 1} · Empty</span>
                                <span className="text-[11px]">Assign</span>
                              </button>
                            );
                          }
                          const cfg = getResolvedTowerDef(tType, profile.equippedMods?.[tType]);
                          return (
                            <div
                              key={`dep-${tType}`}
                              className="w-full px-3 py-2 rounded-[2px] bg-[#222822] border border-[#4c564e]/80 flex items-center justify-between gap-2 text-xs"
                            >
                              <span className="inline-flex items-center gap-2 font-semibold text-white min-w-0">
                                {towerIcon(tType)}
                                <span className="truncate">{cfg.name}</span>
                              </span>
                              <span className="font-mono text-[11px] text-[#9a927d] shrink-0">
                                ${cfg.cost} · [{slotIdx + 1}]
                              </span>
                            </div>
                          );
                        })}
                      </div>

                      <div className="grid grid-cols-2 gap-2 pt-1">
                        <button
                          onClick={() => setLobbyTab('loadout')}
                          className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-[2px] bg-[#222822] hover:bg-[#374037] border border-[#4c564e] text-xs font-semibold text-[#dfd8c4] transition-colors cursor-pointer whitespace-nowrap"
                        >
                          <Layers className="w-3.5 h-3.5 text-[#f0ad42]" />
                          Edit Loadout
                        </button>
                        <button
                          onClick={() => setLobbyTab('shop')}
                          className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-[2px] bg-[#222822] hover:bg-[#374037] border border-[#4c564e] text-xs font-semibold text-[#dfd8c4] transition-colors cursor-pointer whitespace-nowrap"
                        >
                          <ShoppingBag className="w-3.5 h-3.5 text-[#9ec278]" />
                          Tower Shop
                        </button>
                      </div>
                    </div>

                    <div className="space-y-2.5 pt-4 border-t border-[#343b35]/80">
                      <div className="text-xs text-[#9a927d] tabular-nums">
                        {titleSandbox
                          ? `Sandbox · ${titleDiff === 'nightmare' ? 'Nightmare' : titleDiff === 'expert' ? 'Globex' : titleDiff === 'elite' ? 'Elite' : titleDiff === 'intermediate' ? 'PMC' : 'Insurgents'} ${titleDiffDef.maxWaves}w · Equipped Loadout`
                          : `${titleDiffDef.maxWaves} Waves · ${titleDiffDef.name} · Start $${titleDiffDef.startCash}`}
                      </div>
                      {profile.equippedTowers.length === 0 && (
                        <div className="text-xs text-[#d96963]">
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
                        className={`w-full inline-flex items-center justify-center gap-2 px-6 py-3 rounded-[2px] font-bold text-sm transition-colors whitespace-nowrap ${
                          profile.equippedTowers.length === 0
                            ? 'bg-[#282f28] text-[#7d7868] cursor-not-allowed'
                            : titleSandbox
                            ? 'bg-[#c2ac7c] hover:bg-cyan-300 text-[#16140f] cursor-pointer'
                            : 'bg-[#d99026] hover:bg-[#f0ad42] text-[#16140f] cursor-pointer'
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
                        <p className="text-xs text-[#9a927d]">
                          Select up to {MAX_EQUIPPED_TOWERS} owned towers to bring into standard matches.
                        </p>
                      </div>
                      <div className="flex items-center gap-3 text-xs">
                        <span
                          className={`font-mono font-bold tabular-nums ${
                            profile.equippedTowers.length === 0 ? 'text-[#d96963]' : 'text-[#f0ad42]'
                          }`}
                        >
                          {profile.equippedTowers.length} / {MAX_EQUIPPED_TOWERS} Equipped
                        </span>
                        <button
                          onClick={() => setLobbyTab('shop')}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[2px] bg-[#222822] hover:bg-[#374037] border border-[#4c564e] text-[#dfd8c4] font-semibold cursor-pointer whitespace-nowrap"
                        >
                          <ShoppingBag className="w-3.5 h-3.5 text-[#f0ad42]" />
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
                              className="p-3 rounded-[2px] border border-dashed border-[#4c564e] bg-[#161a15] flex flex-col justify-center items-center min-h-[78px] text-center"
                            >
                              <span className="text-[11px] font-mono text-[#7d7868]">Slot {slotIdx + 1}</span>
                              <span className="text-xs text-[#7d7868] mt-0.5">Empty</span>
                            </div>
                          );
                        }
                        const cfg = getResolvedTowerDef(tType, profile.equippedMods?.[tType]);
                        return (
                          <button
                            key={`loadout-${tType}`}
                            onClick={() => handleEquipToggle(tType)}
                            title={`Click to unequip ${cfg.name}`}
                            className="group p-3 rounded-[2px] border border-[#d99026]/65 bg-[#d99026]/12 hover:bg-[#9e2a24]/16 hover:border-[#9e2a24]/70 transition-colors text-left cursor-pointer flex flex-col justify-between min-h-[78px]"
                          >
                            <div className="flex items-center justify-between gap-1 text-[11px] font-mono text-[#9a927d]">
                              <span>Slot {slotIdx + 1} · [{slotIdx + 1}]</span>
                              <X className="w-3.5 h-3.5 text-[#7d7868] group-hover:text-[#d96963]" />
                            </div>
                            <div className="inline-flex items-center gap-2 text-sm font-bold text-white truncate">
                              {towerIcon(tType)}
                              <span className="truncate">{cfg.name}</span>
                            </div>
                            <div className="text-[11px] font-mono text-[#9a927d]">
                              ${cfg.cost} · Limit {cfg.limit}
                            </div>
                          </button>
                        );
                      })}
                    </div>

                    {loadoutNotice && (
                      <div className="mt-2.5 px-3 py-2 rounded-[2px] bg-[#9e2a24]/15 border border-[#9e2a24]/50 text-[#e8b0ac] text-xs font-medium flex items-center justify-between gap-2">
                        <span>{loadoutNotice}</span>
                        <button
                          onClick={() => setLoadoutNotice('')}
                          className="text-[#d96963] hover:text-white cursor-pointer"
                          aria-label="Dismiss notice"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}
                  </div>

                  <div className="pt-4 border-t border-[#343b35]/80">
                    <div className="flex items-center justify-between mb-3">
                      <h3 className="text-sm font-semibold text-[#dfd8c4]">
                        Owned Towers ({profile.unlockedTowers.length} / {TOWER_LIST.length})
                      </h3>
                      <span className="text-xs text-[#9a927d]">Click any tower to equip or remove</span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 max-h-[45vh] overflow-y-auto pr-1">
                      {TOWER_LIST.filter((t) => profile.unlockedTowers.includes(t)).map((tType) => {
                        const cfg = getResolvedTowerDef(tType, profile.equippedMods?.[tType]);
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
                        const modBayReady = hasModBay(tType);
                        return (
                          <div
                            key={`owned-${tType}`}
                            role="button"
                            tabIndex={0}
                            onClick={() => handleEquipToggle(tType)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter' || e.key === ' ') {
                                e.preventDefault();
                                handleEquipToggle(tType);
                              }
                            }}
                            className={`text-left p-3.5 rounded-[2px] border flex flex-col gap-2 transition-colors cursor-pointer ${
                              equipped
                                ? 'bg-[#1a2219] border-[#d99026]/65'
                                : 'bg-[#222822] border-[#4c564e]/80 hover:border-[#7c9e59]/60'
                            }`}
                          >
                            <div className="flex items-start justify-between gap-2">
                              <div className="flex items-center gap-2 min-w-0">
                                {towerIcon(tType)}
                                <div className="min-w-0">
                                  <div className="font-semibold text-sm text-white truncate">{cfg.name}</div>
                                  <div className="text-[11px] font-mono text-[#9a927d]">
                                    {placementLabel} · Limit {cfg.limit} · ${cfg.cost}
                                  </div>
                                </div>
                              </div>
                              <span
                                className={`text-[11px] font-mono font-semibold shrink-0 ${
                                  equipped ? 'text-[#f0ad42]' : loadoutFull ? 'text-[#7d7868]' : 'text-[#9ec278]'
                                }`}
                              >
                                {equipped ? 'Equipped' : loadoutFull ? 'Full' : 'Equip'}
                              </span>
                            </div>
                            <p className="text-xs text-[#9a927d] leading-snug line-clamp-2">
                              {cfg.description || shopMeta?.tagline || cfg.summary}
                            </p>
                            <div className="mt-auto pt-1 flex items-center justify-between border-t border-white/5">
                              {modBayReady ? (
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    engineRef.current?.playUiClick();
                                    setModBayTower(tType);
                                  }}
                                  className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[10px] font-mono font-bold tracking-wider uppercase border border-sky-400/70 bg-sky-500/20 text-sky-200 hover:bg-sky-400 hover:text-slate-950 transition cursor-pointer"
                                >
                                  <Wrench className="w-3 h-3" />
                                  MODS
                                </button>
                              ) : (
                                <span className="text-[9px] font-mono uppercase tracking-wider text-zinc-600">
                                  MODS · COMING SOON
                                </span>
                              )}
                              {modBayReady && (
                                <span className="text-[10px] font-mono text-emerald-300/90 uppercase">
                                  {(profile.equippedMods?.[tType] ?? 'default').replace(/_/g, ' ')}
                                </span>
                              )}
                            </div>
                          </div>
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
                    <div className="flex items-center gap-1 p-1 rounded-[2px] bg-[#161a15] border border-[#343b35]">
                      {([
                        { id: 'all', label: 'All Towers' },
                        { id: 'locked', label: 'Unowned' },
                        { id: 'owned', label: 'Owned' },
                      ] as { id: ShopFilter; label: string }[]).map((f) => (
                        <button
                          key={f.id}
                          onClick={() => setShopFilter(f.id)}
                          className={`px-3 py-1.5 rounded-[2px] text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                            shopFilter === f.id
                              ? 'bg-[#1f2937] text-white'
                              : 'text-[#9a927d] hover:text-[#dfd8c4]'
                          }`}
                        >
                          {f.label}
                        </button>
                      ))}
                    </div>

                    <div className="flex items-center gap-3 text-xs tabular-nums">
                      <span className="font-mono text-[#f0ad42] font-semibold">
                        Balance: {profile.credits.toLocaleString()} CR
                      </span>
                      <button
                        onClick={() => setLobbyTab('loadout')}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[2px] bg-[#222822] hover:bg-[#374037] border border-[#4c564e] text-[#dfd8c4] font-semibold cursor-pointer whitespace-nowrap"
                      >
                        <Layers className="w-3.5 h-3.5 text-[#f0ad42]" />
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
                      const canUnlock = canAfford;
                      const cfg = getResolvedTowerDef(item.type, profile.equippedMods?.[item.type]);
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
                          className={`p-3.5 rounded-[2px] border flex flex-col gap-2 ${
                            equipped
                              ? 'bg-[#1a2219] border-[#d99026]/65'
                              : owned
                              ? 'bg-[#141e27] border-[#7c9e59]/40'
                              : 'bg-[#222822] border-[#4c564e]/80'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex items-center gap-2 min-w-0">
                              {towerIcon(item.type)}
                              <div className="min-w-0">
                                <div className="font-semibold text-sm text-white leading-tight truncate">
                                  {cfg.name}
                                </div>
                                <div className="text-[11px] font-mono text-[#9a927d]">
                                  {placementLabel} · Limit {cfg.limit} · ${cfg.cost}
                                </div>
                              </div>
                            </div>
                            {owned ? (
                              <span
                                className={`text-[11px] font-mono font-semibold shrink-0 ${
                                  equipped ? 'text-[#f0ad42]' : 'text-[#9ec278]'
                                }`}
                              >
                                {equipped ? 'Equipped' : 'Owned'}
                              </span>
                            ) : (
                              <span className="text-xs font-mono font-semibold text-[#f0ad42] tabular-nums shrink-0">
                                {item.cost.toLocaleString()} CR
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-[#c9c0a8] leading-relaxed flex-1">
                            {cfg.description || item.tagline || cfg.summary}
                          </p>
                          {owned ? (
                            <button
                              onClick={() => handleEquipToggle(item.type)}
                              className={`mt-1 w-full py-1.5 rounded-[2px] text-xs font-semibold transition-colors cursor-pointer ${
                                equipped
                                  ? 'bg-[#9e2a24]/15 hover:bg-[#9e2a24]/25 border border-[#9e2a24]/40 text-[#e8b0ac]'
                                  : loadoutFull
                                  ? 'bg-[#282f28] hover:bg-[#374037] border border-[#5d685f] text-[#c9c0a8]'
                                  : 'bg-[#5f7d43]/20 hover:bg-[#5f7d43]/30 border border-[#7c9e59]/60 text-[#bfd9a0]'
                              }`}
                            >
                              {equipped ? 'Unequip' : loadoutFull ? 'Loadout Full (5/5)' : 'Equip'}
                            </button>
                          ) : (
                            <button
                              onClick={() => engineRef.current?.purchaseTower(item.type)}
                              disabled={!canUnlock}
                              className={`mt-1 w-full py-1.5 rounded-[2px] text-xs font-semibold transition-colors ${
                                canUnlock
                                  ? 'bg-[#d99026] hover:bg-[#f0ad42] text-[#16140f] cursor-pointer'
                                  : 'bg-[#282f28] text-[#7d7868] cursor-not-allowed'
                              }`}
                            >
                              {canAfford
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
                    <div className="pt-3 border-t border-[#343b35]/80 space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="text-xs font-mono uppercase tracking-wider text-[#9a927d]">
                          Special &amp; Unobtainable Towers
                        </h3>
                        <span className="text-[11px] font-mono text-[#d96963]/90">
                          Not purchasable
                        </span>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {UNOBTAINABLE_TOWERS.map((entry) => {
                          const cfg = getResolvedTowerDef(entry.type, profile.equippedMods?.[entry.type]);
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
                              className={`p-3.5 rounded-[2px] border flex flex-col gap-2 opacity-90 ${
                                isAmber
                                  ? 'bg-[#17130e] border-[#d99026]/35'
                                  : 'bg-[#191014] border-[#9e2a24]/35'
                              }`}
                            >
                              <div className="flex items-start justify-between gap-2">
                                <div className="flex items-center gap-2 min-w-0">
                                  {towerIcon(entry.type)}
                                  <div className="min-w-0">
                                    <div className="font-semibold text-sm text-white leading-tight truncate">
                                      {cfg.name}
                                    </div>
                                    <div className="text-[11px] font-mono text-[#9a927d]">
                                      {placementLabel} · Limit {cfg.limit} · ${cfg.cost}
                                    </div>
                                  </div>
                                </div>
                                <span
                                  className={`px-1.5 py-0.5 rounded border font-mono text-[10px] font-semibold shrink-0 ${
                                    isAmber
                                      ? 'bg-[#d99026]/15 border-[#d99026]/45 text-[#e8c682]'
                                      : 'bg-[#9e2a24]/15 border-[#9e2a24]/45 text-[#e8b0ac]'
                                  }`}
                                >
                                  {entry.badge}
                                </span>
                              </div>
                              <p className="text-xs text-[#c9c0a8] leading-relaxed flex-1">
                                {entry.tagline}
                              </p>
                              <div className="w-full py-1.5 px-2.5 rounded-[2px] bg-[#1a1f19]/90 border border-[#4c564e]/80 text-center text-[11px] font-mono text-[#c9c0a8]">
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
                    <p className="text-xs text-[#9a927d] mt-1">
                      Unlisted bio-hazard operations outside the official Challenge ladder · Farm rare fabrication materials
                    </p>
                  </div>
                  <button
                    onClick={() => setLobbyTab('fabrication')}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[2px] bg-[#5f7863]/15 hover:bg-[#5f7863]/25 border border-[#6f8672]/45 text-[#b6c9b4] text-xs font-semibold cursor-pointer transition-colors"
                  >
                    <Flame className="w-3.5 h-3.5 text-[#b6c9b4]" />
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
                    <div className="rounded-[2px] bg-gradient-to-br from-[#2a1917] via-[#1f1916] to-[#161613] border border-[#9e2a24]/55 p-5 md:p-6 shadow-xl space-y-4">
                      <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                        <div className="space-y-1.5 max-w-2xl">
                          <div className="flex flex-wrap items-center gap-2.5">
                            <Skull className="w-6 h-6 text-[#d96963] shrink-0" />
                            <h3
                              className="text-2xl md:text-3xl font-bold tracking-tight text-white leading-none"
                              style={{ fontFamily: 'var(--font-display)' }}
                            >
                              Nightmare Campaign
                            </h3>
                            <span className="px-2 py-0.5 rounded bg-[#9e2a24]/20 border border-[#9e2a24]/55 text-[#e8b0ac] font-mono text-[10px] font-semibold">
                              4 CHAPTERS · SEQUENTIAL
                            </span>
                            <span className="px-2 py-0.5 rounded bg-[#d99026]/15 border border-[#d99026]/45 text-[#e8c682] font-mono text-[10px] font-semibold">
                              UNLOCKS HARVESTER
                            </span>
                            {harvesterEarned && (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#5f7d43]/20 border border-[#7c9e59]/60 text-[#bfd9a0] font-mono text-[10px] font-semibold">
                                <Check className="w-3 h-3" />
                                HARVESTER UNLOCKED
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-[#c9c0a8] leading-relaxed">
                            Conquer all four Nightmare chapters in order — each operation stacks harsher enemy modifiers and fewer supplies. Clear Chapter IV to claim the <span className="text-[#e8c682] font-semibold">Harvester</span> tower and the Nightmare Conqueror badge.
                          </p>
                        </div>
                        <div className="shrink-0 min-w-[170px] rounded-[2px] bg-[#161814]/90 border border-[#9e2a24]/35 px-3.5 py-2.5 space-y-1.5">
                          <div className="flex items-center justify-between text-[11px] font-mono">
                            <span className="text-[#9a927d]">Progress</span>
                            <span className="text-[#e8b0ac] font-semibold">{clearedCount} / 4 Cleared</span>
                          </div>
                          <div className="h-2 rounded-full bg-[#1a1f19] border border-[#4c564e]/80 overflow-hidden">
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
                              className={`rounded-[2px] border p-3.5 flex flex-col gap-2.5 transition-colors ${
                                isCleared
                                  ? 'bg-[#101815] border-[#7c9e59]/45'
                                  : isUnlocked
                                  ? 'bg-[#181014] border-[#9e2a24]/50'
                                  : 'bg-[#101116] border-[#343b35]/90 opacity-75'
                              }`}
                            >
                              <div className="flex items-start justify-between gap-2">
                                <div>
                                  <div className="text-[10px] font-mono uppercase tracking-wider text-[#d96963]/90">
                                    Chapter {ch.roman}
                                  </div>
                                  <div className="text-sm font-bold text-white leading-tight mt-0.5">
                                    {ch.title}
                                  </div>
                                </div>
                                {isCleared ? (
                                  <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-[#5f7d43]/20 border border-[#7c9e59]/50 text-[#bfd9a0] font-mono text-[10px] font-semibold shrink-0">
                                    <Check className="w-3 h-3" />
                                    Cleared
                                  </span>
                                ) : isUnlocked ? (
                                  <span className="px-1.5 py-0.5 rounded bg-[#9e2a24]/20 border border-[#9e2a24]/50 text-[#e8b0ac] font-mono text-[10px] font-semibold shrink-0">
                                    Active
                                  </span>
                                ) : (
                                  <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-[#282f28] border border-[#4c564e] text-[#9a927d] font-mono text-[10px] font-semibold shrink-0">
                                    <Lock className="w-2.5 h-2.5" />
                                    Locked
                                  </span>
                                )}
                              </div>

                              <p className="text-[11px] text-[#c9c0a8] leading-relaxed flex-1">
                                {ch.subtitle}
                              </p>

                              <div className="rounded bg-[#141612]/90 border border-[#343b35]/90 px-2.5 py-1.5 space-y-1 text-[10px] font-mono">
                                <div className="flex items-center justify-between text-[#c9c0a8]">
                                  <span>{mapName}</span>
                                  <span className="text-[#9a927d]">{ch.waveCount} Waves</span>
                                </div>
                                <div className="text-[#d96963] font-semibold">{ch.modifierName}</div>
                                <div className="text-[#9a927d] leading-snug">{ch.modifierSummary}</div>
                                <div className="flex items-center justify-between pt-0.5 border-t border-[#343b35]/80 text-[#e8c682]">
                                  <span>+{ch.rewardCredits.toLocaleString()} CR</span>
                                  {ch.unlocksHarvester ? (
                                    <span className="text-[#f0ad42] font-semibold">+ HARVESTER</span>
                                  ) : (
                                    <span className="text-[#7d7868]">HP {ch.baseHp} · ${ch.startCash}</span>
                                  )}
                                </div>
                              </div>

                              <button
                                onClick={() => { setConvoyState({ difficulty: 'nightmare', isSandbox: false }); }}
                                disabled={!isUnlocked}
                                className={`w-full py-1.5 px-3 rounded-[2px] text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors ${
                                  !isUnlocked
                                    ? 'bg-[#282f28]/90 border border-[#4c564e] text-[#7d7868] cursor-not-allowed'
                                    : isCleared
                                    ? 'bg-[#5f7d43]/20 hover:bg-[#5f7d43]/30 border border-[#7c9e59]/50 text-[#bfd9a0] cursor-pointer'
                                    : 'bg-[#9e2a24] hover:bg-[#9e2a24] text-white cursor-pointer'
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

                {/* Events are selected inside the Humvee convoy map only; removed from deployment tab. */}
                <div className="rounded-[2px] border border-[#48d1e8]/40 bg-[#0b181c]/90 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="space-y-1">
                    <div className="font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-[#48d1e8]">
                      Special Events · Convoy Dispatch Only
                    </div>
                    <p className="text-xs text-[#c8dce0]">
                      <strong className="text-white">Detour</strong>, <strong className="text-white">Project Mire</strong>, <strong className="text-white">Harbor Leviathan</strong>, and <strong className="text-white">Storm Surge</strong> are launched from the <strong className="text-[#f0ad42]">Events</strong> tab aboard the Humvee Convoy.
                    </p>
                  </div>
                  <button
                    onClick={() => setConvoyState({ difficulty: titleDiff, isSandbox: false })}
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-[2px] bg-[#f0ad42] hover:bg-[#f5c064] text-[#14120c] text-xs font-bold cursor-pointer shrink-0 transition-colors"
                  >
                    Board Humvee Convoy
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
                {false && (
                <>{/* Featured Special Event: Detour: Stranded World (13 Waves · 2 Endings) */}
                <div className="rounded-[2px] bg-gradient-to-br from-[#231032] via-[#171122] to-[#0f1014] border border-purple-500/55 p-5 md:p-6 shadow-xl space-y-5">
                  <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                    <div className="space-y-2 max-w-2xl">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <Flame className="w-6 h-6 text-purple-300 shrink-0" />
                        <h3
                          className="text-3xl font-bold tracking-tight text-white leading-none"
                          style={{ fontFamily: 'var(--font-display)' }}
                        >
                          Detour: Stranded World
                        </h3>
                        <span className="px-2 py-0.5 rounded bg-purple-500/20 border border-purple-400/55 text-purple-200 font-mono text-[10px] font-semibold">
                          13 WAVES · 2 ENDINGS
                        </span>
                        <span className="px-2 py-0.5 rounded bg-[#c2ac7c]/15 border border-[#9a8458]/45 text-[#c2ac7c] font-mono text-[10px] font-semibold">
                          GOOD ENDING: MELTDOWN
                        </span>
                        {(profile.earnedBadges?.includes(DETOUR_CLEAN_ESCAPE_BADGE_ID) || profile.earnedBadges?.includes(DETOUR_SURVIVOR_BADGE_ID)) && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#5f7d43]/20 border border-[#7c9e59]/60 text-[#bfd9a0] font-mono text-[10px] font-semibold">
                            <Award className="w-3 h-3 text-[#9ec278]" />
                            CLEAN ESCAPE
                          </span>
                        )}
                        {profile.earnedBadges?.includes(DETOUR_DRAGGED_DOWN_BADGE_ID) && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-orange-500/20 border border-orange-400/60 text-orange-200 font-mono text-[10px] font-semibold">
                            <Award className="w-3 h-3 text-orange-300" />
                            DRAGGED DOWN
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-[#dfd8c4] leading-relaxed">
                        Crash-landed on a flat purple alien world with <strong className="text-purple-200">3 converging paths</strong> (zero water, zero cliffs).
                        Play on-foot with <strong className="text-sky-300">[1] Combat Rifle</strong> &amp; <strong className="text-amber-300">[2] Field Radio</strong> ({profile.equippedTowers.slice(0, 3).map((t) => TOWER_CONFIGS[t].name).join(', ')}). Collect Alien Scrap to repair the dropship, then cripple the <strong className="text-fuchsia-300">Winged Astral Sovereign&apos;s</strong> wings on Wave 13 before the Mega-Beam!
                      </p>
                    </div>

                    <div className="flex flex-col items-stretch sm:items-end gap-2 shrink-0">
                      <button
                        onClick={() => setConvoyState({ difficulty: 'intermediate', isSandbox: false })}
                        className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-[2px] bg-purple-500 hover:bg-purple-400 text-[#120b18] text-sm font-bold cursor-pointer transition-colors shadow-lg"
                      >
                        <Flame className="w-4 h-4" />
                        Deploy Detour
                      </button>
                      <span className="text-[11px] font-mono text-purple-300/90 text-center sm:text-right">
                        Good Ending: Meltdown + 1,200 CR
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 text-xs">
                    <div className="p-3 rounded-[2px] bg-[#120b18]/90 border border-purple-500/25">
                      <div className="text-[10px] font-mono uppercase tracking-wider text-[#9a927d] mb-1">
                        On-Foot Controls
                      </div>
                      <div className="font-semibold text-white">WASD + [1] Rifle / [2] Radio</div>
                      <div className="text-[11px] text-[#9a927d] mt-0.5 truncate">
                        First 3 equipped towers only
                      </div>
                    </div>
                    <div className="p-3 rounded-[2px] bg-[#120b18]/90 border border-[#9a8458]/30">
                      <div className="text-[10px] font-mono uppercase tracking-wider text-[#c2ac7c]/80 mb-1">
                        Scrap &amp; Repair
                      </div>
                      <div className="font-semibold text-[#c2ac7c]">Scavenge Dropship Parts</div>
                      <div className="text-[11px] text-[#9a927d] mt-0.5">Collect scrap or pay to hit 100%</div>
                    </div>
                    <div className="p-3 rounded-[2px] bg-[#120b18]/90 border border-fuchsia-500/30">
                      <div className="text-[10px] font-mono uppercase tracking-wider text-fuchsia-300/80 mb-1">
                        Wave 13 Finale
                      </div>
                      <div className="font-semibold text-fuchsia-200">Astral Sovereign</div>
                      <div className="text-[11px] text-[#9a927d] mt-0.5">Cripple wings &amp; board ramp</div>
                    </div>
                    <div className="p-3 rounded-[2px] bg-[#120b18]/90 border border-[#d99026]/30">
                      <div className="text-[10px] font-mono uppercase tracking-wider text-[#f0ad42]/80 mb-1">
                        Two Endings
                      </div>
                      <div className="font-semibold text-[#e8c682]">Clean Escape / Dragged Down</div>
                      <div className="text-[11px] text-[#9a927d] mt-0.5">Bad ending grants badge only</div>
                    </div>
                  </div>
                </div>
                </>)}

                {/* Featured Special Event: Project Mire */}
                {false && (
                <>
                <div className="rounded-[2px] bg-gradient-to-br from-[#0c1a15] via-[#0e1513] to-[#0a1216] border border-[#7c9e59]/50 p-5 md:p-6 shadow-xl space-y-5">
                  <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                    <div className="space-y-2 max-w-2xl">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <Droplets className="w-6 h-6 text-[#9ec278] shrink-0" />
                        <h3
                          className="text-3xl font-bold tracking-tight text-white leading-none"
                          style={{ fontFamily: 'var(--font-display)' }}
                        >
                          Project Mire
                        </h3>
                        <span className="px-2 py-0.5 rounded bg-[#5f7d43]/20 border border-[#7c9e59]/50 text-[#bfd9a0] font-mono text-[10px] font-semibold">
                          25 WAVES
                        </span>
                        <span className="px-2 py-0.5 rounded bg-[#c2ac7c]/15 border border-[#9a8458]/45 text-[#c2ac7c] font-mono text-[10px] font-semibold">
                          SUBMERSION EVENT
                        </span>
                        {profile.earnedBadges?.includes(MIRE_PURIST_BADGE_ID) && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#d99026]/20 border border-[#d99026]/60 text-[#e8c682] font-mono text-[10px] font-semibold">
                            <Award className="w-3 h-3 text-[#f0ad42]" />
                            MIRE PURIST BADGE
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-[#dfd8c4] leading-relaxed">
                        A failed containment experiment unleashed fast, high-HP radioactive swamp monsters across the canyon.
                        Deploy <strong className="text-white">any towers in your loadout</strong> to survive the flood and collect fabrication drops from fallen bosses — check each material inside the <strong className="text-[#b6c9b4]">Fabrication Forge</strong> for drop details.
                      </p>
                    </div>

                    <div className="flex flex-col items-stretch sm:items-end gap-2 shrink-0">
                      <button
                        onClick={() => launchEventWithTransition('PROJECT MIRE', () => engineRef.current?.startProjectMire())}
                        className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-[2px] bg-[#5f7d43] hover:bg-emerald-400 text-[#16140f] text-sm font-bold cursor-pointer transition-colors shadow-lg"
                      >
                        <Waves className="w-4 h-4" />
                        Deploy Project Mire
                      </button>
                      <span className="text-[11px] font-mono text-[#9ec278]/90 text-center sm:text-right">
                        Desert Insurgent Base · High Cliff Density
                      </span>
                    </div>
                  </div>

                  {/* Key Event Rules */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 text-xs">
                    <div className="p-3 rounded-[2px] bg-[#080f0d]/90 border border-lime-500/40">
                      <div className="text-[10px] font-mono uppercase tracking-wider text-lime-300/90 mb-1">
                        Completion Reward
                      </div>
                      <div className="font-semibold text-lime-200">
                        {profile.unlockedTowers.includes('marksman') ? 'Marksman Unlocked ✓' : 'Marksman Tower'}
                      </div>
                      <div className="text-[11px] text-[#9a927d] mt-0.5">Sniper → Laser → Nuclear Sniper</div>
                    </div>
                    <div className="p-3 rounded-[2px] bg-[#080f0d]/90 border border-[#9a8458]/30">
                      <div className="text-[10px] font-mono uppercase tracking-wider text-[#c2ac7c]/80 mb-1">
                        Wave 18 Hazard
                      </div>
                      <div className="font-semibold text-[#c2ac7c]">Full Map Submersion</div>
                      <div className="text-[11px] text-[#9a927d] mt-0.5">Cliff-only defenses online</div>
                    </div>
                    <div className="p-3 rounded-[2px] bg-[#080f0d]/90 border border-[#9e2a24]/30">
                      <div className="text-[10px] font-mono uppercase tracking-wider text-[#d96963]/80 mb-1">
                        Boss Threat
                      </div>
                      <div className="font-semibold text-[#e8b0ac]">Ranged Base Siege</div>
                      <div className="text-[11px] text-[#9a927d] mt-0.5">Buy Base Shields (Lv.1–3)</div>
                    </div>
                    <div className="p-3 rounded-[2px] bg-[#080f0d]/90 border border-[#d99026]/30">
                      <div className="text-[10px] font-mono uppercase tracking-wider text-[#f0ad42]/80 mb-1">
                        Hidden Challenge
                      </div>
                      <div className="font-semibold text-[#e8c682]">
                        {profile.earnedBadges?.includes(MIRE_PURIST_BADGE_ID) ? 'Mire Purist Earned ✓' : 'Classified Commendation'}
                      </div>
                      <div className="text-[11px] text-[#9a927d] mt-0.5">
                        {profile.earnedBadges?.includes(MIRE_PURIST_BADGE_ID)
                          ? 'Recon Sniper solo clear'
                          : 'Rumor: a lone sharpshooter leaves no trace'}
                      </div>
                    </div>
                  </div>

                  {/* Bio-Experiment Enemy Roster */}
                  <div>
                    <div className="text-[11px] font-mono uppercase tracking-wider text-[#9ec278]/90 mb-2">
                      Hostile Bio-Experiment Specimens
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2">
                      {PROJECT_MIRE_ENEMIES.map((eId) => {
                        const st = ENEMY_STATS[eId];
                        return (
                          <div
                            key={eId}
                            className={`p-2.5 rounded-[2px] border text-xs ${
                              st.isBoss
                                ? 'bg-[#261413]/30 border-[#9e2a24]/45'
                                : 'bg-[#080f0d]/85 border-[#343b35]'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-1 mb-1">
                              <span className={`font-semibold truncate ${st.isBoss ? 'text-[#e8b0ac]' : 'text-white'}`}>
                                {st.name}
                              </span>
                              {st.isBoss && (
                                <Skull className="w-3.5 h-3.5 text-[#d96963] shrink-0" />
                              )}
                            </div>
                            <div className="font-mono text-[10px] text-[#c9c0a8] tabular-nums space-y-0.5">
                              <div>HP {st.hp.toLocaleString()} · SPD {st.speed.toFixed(1)}</div>
                              <div className="flex flex-wrap gap-x-2 text-[#9ec278]/90">
                                {st.radioactiveResist ? <span>Rad Resist</span> : null}
                                {st.canShootBase ? <span className="text-[#d96963]">Base Siege</span> : null}
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Material Drops Inventory Strip */}
                  <div className="pt-3 border-t border-[#7c9e59]/20 flex flex-wrap items-center justify-between gap-3 text-xs">
                    <div className="flex flex-wrap items-center gap-3 font-mono tabular-nums">
                      <span className="text-[#9a927d]">Your Materials:</span>
                      <span className="text-[#9ec278]">
                        Mutagen: {profile.materials?.mutagen_core ?? 0}
                      </span>
                      <span className="text-[#b6c9b4]">
                        Recon Chip: {profile.materials?.recon_chip ?? 0}
                      </span>
                      <span className="text-[#f0ad42]">
                        Iron Alloy: {profile.materials?.iron_core ?? 0}
                      </span>
                    </div>
                    <button
                      onClick={() => setLobbyTab('fabrication')}
                      className="text-[11px] font-semibold text-[#b6c9b4] hover:text-[#b6c9b4] underline underline-offset-2 cursor-pointer"
                    >
                      Inspect sources in Fabrication Forge
                    </button>
                  </div>
                </div>
                </>)}

                {/* Featured Challenge Event: Harbor Leviathan */}
                {false && (
                <>
                <div className="rounded-[2px] bg-gradient-to-br from-[#081524] via-[#0c1420] to-[#0a1a28] border border-[#6f8672]/50 p-5 md:p-6 shadow-xl space-y-4">
                  <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                    <div className="space-y-2 max-w-2xl">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <Waves className="w-6 h-6 text-[#b6c9b4] shrink-0" />
                        <h3
                          className="text-3xl font-bold tracking-tight text-white leading-none"
                          style={{ fontFamily: 'var(--font-display)' }}
                        >
                          Harbor Leviathan
                        </h3>
                        <span className="px-2 py-0.5 rounded bg-[#5f7863]/20 border border-[#6f8672]/50 text-[#b6c9b4] font-mono text-[10px] font-semibold">
                          10 WAVES
                        </span>
                        <span className="px-2 py-0.5 rounded bg-[#d99026]/20 border border-[#d99026]/50 text-[#e8c682] font-mono text-[10px] font-semibold">
                          CHALLENGE BOSS
                        </span>
                        {profile.earnedBadges?.includes(HARBOR_LEVIATHAN_BADGE_ID) && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#5f7d43]/20 border border-[#7c9e59]/60 text-[#bfd9a0] font-mono text-[10px] font-semibold">
                            <Award className="w-3 h-3 text-[#9ec278]" />
                            LEVIATHAN UNLOCKED
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-[#dfd8c4] leading-relaxed">
                        Defend the shipping dock and defeat the <strong className="text-[#b6c9b4]">Abyssal Leviathan</strong> dreadnought boss.
                        Clearing this event permanently unlocks the one-path <strong className="text-[#f0ad42]">LEVIATHAN</strong> tower — switchable between{' '}
                        <strong className="text-[#c2ac7c]">Water</strong> (freeze &amp; 2× vs fire), <strong className="text-orange-300">Fire</strong> (burn &amp; defense melt), and <strong className="text-[#dfd8c4]">Metal</strong> (pure DPS) modes.
                      </p>
                    </div>
                    <div className="flex flex-col items-stretch sm:items-end gap-2 shrink-0">
                      <button
                        onClick={() => launchEventWithTransition('HARBOR LEVIATHAN', () => engineRef.current?.startHarborLeviathan())}
                        className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-[2px] bg-[#5f7863] hover:bg-[#7f9680] text-[#16140f] text-sm font-bold cursor-pointer transition-colors shadow-lg"
                      >
                        <Anchor className="w-4 h-4" />
                        Deploy Harbor Leviathan
                      </button>
                      <span className="text-[11px] font-mono text-[#b6c9b4]/90 text-center sm:text-right">
                        Harbor Dock · +1,200 CR Clear Bonus
                      </span>
                    </div>
                  </div>
                </div>
                </>)}

                {/* Standalone Event: Storm Surge / Submerged (Coastal Flood Hazard) */}
                {false && (
                <>
                <div className="rounded-[2px] bg-gradient-to-br from-[#071828] via-[#0c1522] to-[#081018] border border-sky-500/55 p-5 md:p-6 shadow-xl">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="space-y-2 max-w-2xl">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <Waves className="w-6 h-6 text-sky-400 shrink-0" />
                        <h3
                          className="text-2xl font-bold tracking-tight text-white leading-none"
                          style={{ fontFamily: 'var(--font-display)' }}
                        >
                          Storm Surge / Submerged
                        </h3>
                        <span className="px-2 py-0.5 rounded bg-sky-500/20 border border-sky-400/55 text-sky-200 font-mono text-[10px] font-semibold">
                          12 WAVES · COASTAL FLOOD
                        </span>
                      </div>
                      <p className="text-sm text-[#dfd8c4] leading-relaxed">
                        A rising tidal surge floods the valley after a <strong className="text-sky-300">3.5s Flood Warning</strong>. Low-ground Land towers and ground units are swept away while <strong className="text-amber-300">Cliff ledges</strong> and <strong className="text-sky-300">Water vessels</strong> stay operational. Hold the high ground against the Typhoon Dreadnought!
                      </p>
                    </div>
                    <div className="flex flex-col items-stretch sm:items-end gap-2 shrink-0">
                      <button
                        onClick={() => setConvoyState({ difficulty: 'elite', isSandbox: false })}
                        className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-[2px] bg-sky-500 hover:bg-sky-400 text-[#071828] text-sm font-bold cursor-pointer transition-colors shadow-lg"
                      >
                        <Waves className="w-4 h-4" />
                        Deploy Storm Surge
                      </button>
                      <span className="text-[11px] font-mono text-sky-300/90 text-center sm:text-right">
                        River Crossing · Rising Floodwater
                      </span>
                    </div>
                  </div>
                </div>
                </>)}

                {/* Secret Challenge: The Missing Cave (Void Syphoner Unlock + Savior Cutscene) */}
                <div className="rounded-[2px] bg-[#160f1e] border border-[#8a7654]/45 p-4 md:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <Zap className="w-5 h-5 text-[#d4be94]" />
                      <span className="text-lg font-bold text-white">Missing Cave Anomaly</span>
                      <span className="px-2 py-0.5 rounded bg-[#7c6848]/20 border border-[#8a7654]/50 text-[#d4be94] font-mono text-[10px] font-semibold">
                        NIGHTMARE CH. I · 3× ENEMIES
                      </span>
                      {profile.earnedBadges?.includes(VOID_SAVIOR_BADGE_ID) && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#5f7d43]/20 border border-[#7c9e59]/60 text-[#bfd9a0] font-mono text-[10px] font-semibold">
                          <Award className="w-3 h-3 text-[#9ec278]" />
                          VOID MINER UNLOCKED
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-[#dfd8c4] leading-relaxed max-w-2xl">
                      Deploy to <strong className="text-[#e8c682]">Nightmare Chapter I</strong> (Desert Outpost) and search the north-east ridge to locate the hidden <strong className="text-[#d4be94]">Missing Cave</strong>.
                      Interact with it to make all enemies <strong className="text-[#d96963]">3× stronger</strong> — defeat the final boss to witness the <strong className="text-[#d4be94]">Void Syphoner Savior Cutscene</strong> and unlock <strong className="text-[#d4be94]">VOID SYPHONER</strong>.
                    </p>
                  </div>
                  <div className="flex flex-col items-stretch sm:items-end gap-2 shrink-0">
                    <button
                      onClick={() => engineRef.current?.startVoidCaveChallenge()}
                      className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-[2px] bg-[#7c6848] hover:bg-[#7c6848] text-[#16140f] text-sm font-bold cursor-pointer transition-colors shadow-lg"
                    >
                      <Radar className="w-4 h-4" />
                      Hunt the Missing Cave
                    </button>
                    <span className="text-[11px] font-mono text-[#d4be94]/90 text-center sm:text-right">
                      Nightmare Chapter I · +1,000 CR &amp; Void Savior Badge
                    </span>
                  </div>
                </div>

                {/* Scrapyard Unlock Callout */}
                <div className="rounded-[2px] bg-[#18150f] border border-[#d99026]/40 p-4 md:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <Wrench className="w-5 h-5 text-[#f0ad42]" />
                      <span className="text-lg font-bold text-white">Scrapyard Unlock Operation</span>
                      <span className="px-2 py-0.5 rounded bg-[#d99026]/20 border border-[#d99026]/50 text-[#e8c682] font-mono text-[10px] font-semibold">
                        TWO-LANE · TIGHT CLEARANCE
                      </span>
                      {profile.earnedBadges?.includes(SCRAPYARD_ELITE_BADGE_ID) && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#5f7d43]/20 border border-[#7c9e59]/60 text-[#bfd9a0] font-mono text-[10px] font-semibold">
                          <Award className="w-3 h-3 text-[#9ec278]" />
                          SCRAPYARD UNLOCKED
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-[#c9c0a8]">
                      Beat <strong className="text-[#d4be94]">Elite</strong> (or Expert) difficulty on <strong className="text-white">Scrapyard Junction</strong> — a cramped two-lane map with little to no placement clearance — to unlock the one-path <strong className="text-[#f0ad42]">SCRAPYARD</strong> vehicle spawner tower.
                    </p>
                  </div>
                  <button
                    onClick={() => {
                      handleSelectTitleMap('scrapyard_yard');
                      handleSelectTitleDiff('elite');
                      setLobbyTab('deploy');
                      setDeploySubTab('operations');
                    }}
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-[2px] bg-[#d99026]/20 hover:bg-[#d99026]/30 border border-[#d99026]/60 text-[#e8c682] text-xs font-semibold cursor-pointer shrink-0 transition-colors"
                  >
                    Go to Scrapyard Junction
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Nightmare Campaign Callout (Unlocks Harvester) */}
                <div className="rounded-[2px] bg-gradient-to-r from-[#1d0b10] via-[#150e13] to-[#0e1015] border border-[#9e2a24]/45 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <Skull className="w-4 h-4 text-[#d96963] shrink-0" />
                      <span className="text-sm font-bold text-white">Nightmare Campaign · 4 Sequential Chapters</span>
                      <span className="px-2 py-0.5 rounded bg-[#d99026]/15 border border-[#d99026]/45 text-[#e8c682] font-mono text-[10px] font-semibold">
                        UNLOCKS HARVESTER
                      </span>
                    </div>
                    <p className="text-xs text-[#c9c0a8]">
                      Clear Chapters I → IV in order ({(profile.completedNightmareChapters ?? []).length}/4 cleared) to unlock the <span className="text-[#e8c682] font-semibold">Harvester</span> tower.
                    </p>
                  </div>
                  <button
                    onClick={() => {
                      setLobbyTab('deploy');
                      setDeploySubTab('events');
                    }}
                    className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-[2px] bg-[#9e2a24] hover:bg-[#9e2a24] text-white text-xs font-semibold transition-colors cursor-pointer shrink-0"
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
                        className={`rounded-[2px] border p-4 flex flex-col gap-2 opacity-90 ${
                          isAmber
                            ? 'bg-[#17130e] border-[#d99026]/35'
                            : 'bg-[#191014] border-[#9e2a24]/35'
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
                                ? 'bg-[#d99026]/15 border-[#d99026]/45 text-[#e8c682]'
                                : 'bg-[#9e2a24]/15 border-[#9e2a24]/45 text-[#e8b0ac]'
                            }`}
                          >
                            UNOBTAINABLE
                          </span>
                        </div>
                        <div className="text-xs font-semibold text-[#dfd8c4]">
                          {entry.badge} · {entry.unlockTitle}
                        </div>
                        <p className="text-xs text-[#9a927d] leading-relaxed">
                          {entry.unlockRequirement}
                        </p>
                      </div>
                    );
                  })}
                </div>
                )}
              </div>
            )}

            {/* Tower Mastery tab panel removed */}
            {false && lobbyTab === 'mastery' && masterySubTab === 'mastery' && (() => {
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
                      <p className="text-xs text-[#9a927d] mt-1">
                        Rank I boosts Damage · Rank II boosts Damage &amp; Range · Rank III unlocks a unique Special Passive ({liveCount}/{MASTERY_TOWER_ORDER.length} passives tuned so far)
                      </p>
                    </div>
                    <div className="text-xs font-mono text-[#f0ad42] tabular-nums">
                      Credits: {profile.credits.toLocaleString()} CR
                    </div>
                  </div>
                  {!MASTERY_SYSTEM_ENABLED && (
                    <div className="px-4 py-3 rounded-[2px] bg-[#2c2116] border border-[#d99026]/80 text-[#f0ad42] text-xs font-mono font-bold tracking-[0.1em] uppercase flex items-center gap-2">
                      <Lock className="w-4 h-4 shrink-0" />
                      TOWER MASTERY DISABLED — UNDERGOING BALANCE REWORK
                    </div>
                  )}

                  <div className={`grid grid-cols-1 lg:grid-cols-12 gap-4 ${!MASTERY_SYSTEM_ENABLED ? 'pointer-events-none opacity-45 select-none' : ''}`}>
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
                            className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-[2px] border text-left transition-colors cursor-pointer ${
                              isSel
                                ? 'bg-[#d99026]/15 border-[#d99026]/70 text-white'
                                : 'bg-[#161a15] border-[#343b35] hover:border-[#4c564e] text-[#dfd8c4]'
                            }`}
                          >
                            <div className="flex items-center gap-2 min-w-0">
                              {towerIcon(tType)}
                              <div className="min-w-0">
                                <div className="text-xs font-bold truncate flex items-center gap-1.5">
                                  <span>{tCfg.name}</span>
                                  {!owned && <Lock className="w-3 h-3 text-[#7d7868] shrink-0" />}
                                </div>
                                <div className="text-[10px] font-mono text-[#9a927d]">
                                  {tDef.passiveStatus === 'live' ? (
                                    <span className="text-[#9ec278]">Passive Live</span>
                                  ) : (
                                    <span>T1–T2 Live · T3 Next</span>
                                  )}
                                </div>
                              </div>
                            </div>
                            <div className="flex items-center gap-1 shrink-0">
                              {rank > 0 && tDisabled && (
                                <span className="text-[9px] font-mono font-bold text-[#d96963] mr-0.5">OFF</span>
                              )}
                              {[1, 2, 3].map((s) => (
                                <Star
                                  key={s}
                                  className={`w-3.5 h-3.5 ${
                                    rank >= s
                                      ? tDisabled
                                        ? 'text-[#7d7868] fill-slate-500/40'
                                        : 'text-[#f0ad42] fill-amber-400'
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
                      <div className="p-4 rounded-[2px] bg-[#161a15] border border-[#343b35] flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <div className="p-2.5 rounded-[2px] bg-[#161e2a] border border-[#4c564e]">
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
                              <span className="text-[11px] font-mono font-bold text-[#f0ad42]">
                                RANK {mTier}/3
                              </span>
                              {mUnlocked && mTier > 0 && (
                                <button
                                  onClick={() => engineRef.current?.toggleMasteryEnabled(selectedM)}
                                  className={`px-2 py-0.5 rounded border text-[10px] font-mono font-bold uppercase cursor-pointer transition-colors ${
                                    mDisabled
                                      ? 'bg-[#9e2a24]/15 border-[#9e2a24]/60 text-[#d96963] hover:bg-[#9e2a24]/25'
                                      : 'bg-[#5f7d43]/15 border-[#7c9e59]/60 text-[#9ec278] hover:bg-[#5f7d43]/25'
                                  }`}
                                >
                                  {mDisabled ? 'Disabled · Enable' : 'Enabled · Disable'}
                                </button>
                              )}
                            </div>
                            <div className="text-xs text-[#9a927d] mt-1">
                              {mUnlocked ? (
                                mTier > 0 ? (
                                  mDisabled ? (
                                    <span className="text-[#d96963]">
                                      Mastery disabled — bonuses &amp; passive turned off
                                    </span>
                                  ) : (
                                    <span className="text-[#9ec278]">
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
                            <div className="text-[10px] text-[#9a927d] uppercase">Damage</div>
                            <div className="text-white font-semibold">{mDmg.toLocaleString()}</div>
                          </div>
                          <div>
                            <div className="text-[10px] text-[#9a927d] uppercase">Kills</div>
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
                              className={`p-4 rounded-[2px] border ${
                                unlockedRank
                                  ? 'bg-[#1e2618]/20 border-[#7c9e59]/45'
                                  : isNext
                                  ? 'bg-[#101620] border-[#d99026]/40'
                                  : 'bg-[#151a14] border-[#343b35]/90 opacity-85'
                              }`}
                            >
                              <div className="flex flex-wrap items-start justify-between gap-3">
                                <div className="space-y-1 flex-1 min-w-[200px]">
                                  <div className="flex items-center gap-2">
                                    <Star
                                      className={`w-4 h-4 shrink-0 ${
                                        unlockedRank
                                          ? 'text-[#9ec278] fill-emerald-400'
                                          : isNext
                                          ? 'text-[#f0ad42]'
                                          : 'text-slate-600'
                                      }`}
                                    />
                                    <span className="text-sm font-bold text-white">{row.title}</span>
                                    <span
                                      className={`text-[10px] font-mono font-bold px-1.5 py-0.5 rounded border ${
                                        row.status === 'pending'
                                          ? 'bg-[#1a1f19] border-[#4c564e] text-[#9a927d]'
                                          : unlockedRank
                                          ? 'bg-[#5f7d43]/15 border-[#7c9e59]/40 text-[#9ec278]'
                                          : 'bg-[#d99026]/15 border-[#d99026]/40 text-[#f0ad42]'
                                      }`}
                                    >
                                      {row.bonusLabel}
                                    </span>
                                  </div>
                                  <p className="text-xs text-[#9a927d]">{row.desc}</p>
                                </div>

                                <div className="shrink-0">
                                  {unlockedRank ? (
                                    <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-[2px] bg-[#5f7d43]/15 border border-[#7c9e59]/40 text-[#9ec278] text-xs font-bold">
                                      <Check className="w-3.5 h-3.5" />
                                      UNLOCKED
                                    </span>
                                  ) : row.status === 'pending' ? (
                                    <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-[2px] bg-[#1a1f19] border border-[#4c564e] text-[#9a927d] text-xs font-semibold">
                                      Next Up
                                    </span>
                                  ) : (
                                    <button
                                      disabled={!canBuy}
                                      onClick={() => engineRef.current?.unlockMasteryTier(selectedM)}
                                      className={`px-3.5 py-1.5 rounded-[2px] border text-xs font-bold transition-colors ${
                                        canBuy
                                          ? 'bg-[#d99026] hover:bg-[#f0ad42] border-amber-300 text-[#16140f] cursor-pointer'
                                          : 'bg-[#0b1016] border-[#343b35] text-[#7d7868] cursor-not-allowed'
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
                                    <div className="flex justify-between text-[#9a927d] mb-1">
                                      <span>Damage Dealt</span>
                                      <span className={mDmg >= row.reqDmg ? 'text-[#9ec278]' : 'text-[#dfd8c4]'}>
                                        {Math.min(mDmg, row.reqDmg).toLocaleString()} / {row.reqDmg.toLocaleString()}
                                      </span>
                                    </div>
                                    <div className="h-1.5 rounded bg-[#1a1f19] overflow-hidden">
                                      <div
                                        className={`h-full ${mDmg >= row.reqDmg ? 'bg-emerald-400' : 'bg-[#f0ad42]'}`}
                                        style={{ width: `${dmgPct}%` }}
                                      />
                                    </div>
                                  </div>
                                  {row.reqKills > 0 && (
                                    <div>
                                      <div className="flex justify-between text-[#9a927d] mb-1">
                                        <span>Eliminations</span>
                                        <span className={mKills >= row.reqKills ? 'text-[#9ec278]' : 'text-[#dfd8c4]'}>
                                          {Math.min(mKills, row.reqKills)} / {row.reqKills}
                                        </span>
                                      </div>
                                      <div className="h-1.5 rounded bg-[#1a1f19] overflow-hidden">
                                        <div
                                          className={`h-full ${mKills >= row.reqKills ? 'bg-emerald-400' : 'bg-[#7f9680]'}`}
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
                <div className="p-4 rounded-[2px] bg-[#161a15] border border-[#343b35] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <label className="block text-[11px] font-mono tracking-wider text-[#9a927d] mb-1.5">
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
                        className="flex-1 min-w-0 px-3 py-1.5 rounded-[2px] bg-[#222822] border border-[#4c564e] text-sm text-white focus:outline-none focus:border-[#d99026]"
                      />
                      <button
                        onClick={handleSaveName}
                        className="px-3.5 py-1.5 rounded-[2px] bg-[#d99026] hover:bg-[#f0ad42] text-[#16140f] text-xs font-semibold cursor-pointer"
                      >
                        Save
                      </button>
                    </div>
                  </div>
                  <div className="sm:w-52 shrink-0">
                    <div className="flex items-center justify-between text-xs mb-1 tabular-nums">
                      <span className="font-semibold text-white">Level {levelInfo.level}</span>
                      <span className="font-mono text-[#b6c9b4]">
                        {levelInfo.currentXp} / {levelInfo.nextLevelXp} XP
                      </span>
                    </div>
                    <div className="w-full h-2 bg-[#282f28] rounded-sm overflow-hidden">
                      <div
                        className="h-full bg-[#7f9680] transition-all duration-200"
                        style={{
                          width: `${Math.min(100, levelInfo.progress * 100)}%`,
                        }}
                      />
                    </div>
                  </div>
                </div>

                {/* Radio Dialogue / Banter Setting */}
                <div className="p-3.5 rounded-[2px] bg-[#161a15] border border-[#343b35] flex items-center justify-between gap-4">
                  <div>
                    <div className="font-mono text-xs font-bold tracking-wider text-[#ede7d5]">
                      RADIO DIALOGUE / BANTER
                    </div>
                    <div className="mt-0.5 font-mono text-[11px] text-[#9a927d]">
                      Show tactical comms callouts and play procedural voice-synth radio tones.
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleToggleRadioComms}
                    className={`shrink-0 min-w-[72px] px-3.5 py-1.5 rounded-[2px] border font-mono text-xs font-bold cursor-pointer ${
                      radioCommsEnabled
                        ? 'border-[#f0ad42] bg-[#d99026] text-[#16140f] hover:bg-[#f0ad42]'
                        : 'border-[#4c564e] bg-[#222822] text-[#9a927d] hover:border-[#7f9680] hover:text-[#ede7d5]'
                    }`}
                  >
                    {radioCommsEnabled ? 'ON' : 'OFF'}
                  </button>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 tabular-nums">
                  <div className="p-3.5 rounded-[2px] bg-[#222822] border border-[#343b35]">
                    <div className="text-[11px] text-[#9a927d] mb-1">Games Played</div>
                    <div className="text-2xl font-mono font-bold text-white">{profile.stats.gamesPlayed}</div>
                  </div>
                  <div className="p-3.5 rounded-[2px] bg-[#222822] border border-[#343b35]">
                    <div className="text-[11px] text-[#9a927d] mb-1">Victories</div>
                    <div className="text-2xl font-mono font-bold text-[#9ec278]">{profile.stats.victories}</div>
                  </div>
                  <div className="p-3.5 rounded-[2px] bg-[#222822] border border-[#343b35]">
                    <div className="text-[11px] text-[#9a927d] mb-1">Waves Cleared</div>
                    <div className="text-2xl font-mono font-bold text-[#b6c9b4]">{profile.stats.wavesCleared}</div>
                  </div>
                  <div className="p-3.5 rounded-[2px] bg-[#222822] border border-[#343b35]">
                    <div className="text-[11px] text-[#9a927d] mb-1">Eliminations</div>
                    <div className="text-2xl font-mono font-bold text-[#f0ad42]">{profile.stats.totalKills.toLocaleString()}</div>
                  </div>
                  <div className="p-3 rounded-[2px] bg-[#222822] border border-[#343b35]">
                    <div className="text-[11px] text-[#9a927d] mb-0.5">Bosses Slain</div>
                    <div className="text-xl font-mono font-bold text-[#d96963]">{profile.stats.bossKills}</div>
                  </div>
                  <div className="p-3 rounded-[2px] bg-[#222822] border border-[#343b35]">
                    <div className="text-[11px] text-[#9a927d] mb-0.5">Elite Wins</div>
                    <div className="text-xl font-mono font-bold text-[#d4be94]">{profile.stats.eliteVictories}</div>
                  </div>
                  <div className="p-3 rounded-[2px] bg-[#222822] border border-[#343b35]">
                    <div className="text-[11px] text-[#9a927d] mb-0.5">Expert Wins</div>
                    <div className="text-xl font-mono font-bold text-red-400">{profile.stats.expertVictories}</div>
                  </div>
                  <div className="p-3 rounded-[2px] bg-[#222822] border border-[#343b35]">
                    <div className="text-[11px] text-[#9a927d] mb-0.5">Upgrades Built</div>
                    <div className="text-xl font-mono font-bold text-[#c2ac7c]">{profile.stats.totalUpgrades}</div>
                  </div>
                </div>

                {/* Daily Missions (24h Reset) */}
                <div className="pt-1">
                  <div className="flex items-center justify-between mb-2">
                    <div className="inline-flex items-center gap-1.5 text-[11px] font-mono tracking-wider text-[#b6c9b4]/95">
                      <Clock className="w-3.5 h-3.5" />
                      Daily Missions
                    </div>
                    <span className="text-[11px] font-mono text-[#9a927d] tabular-nums">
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
                          className={`p-3 rounded-[2px] border flex flex-col gap-1.5 ${
                            m.claimed
                              ? 'bg-[#121c22] border-[#7c9e59]/35'
                              : ready
                              ? 'bg-[#5f7863]/12 border-[#6f8672]/75'
                              : 'bg-[#222822] border-[#343b35]'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <div className="text-xs font-semibold text-white truncate">{m.title}</div>
                              <div className="text-[11px] text-[#9a927d] leading-snug">{m.description}</div>
                            </div>
                          </div>
                          <div className="flex items-center justify-between text-[10px] font-mono tabular-nums mt-0.5">
                            <span className={m.claimed ? 'text-[#9ec278]' : 'text-[#f0ad42]'}>
                              +{m.rewardCredits} CR
                            </span>
                            <span className={m.claimed ? 'text-[#9ec278]' : 'text-[#b6c9b4]'}>
                              +{m.rewardXp} XP
                            </span>
                          </div>
                          <div className="flex items-center gap-2 mt-auto pt-0.5">
                            <div className="flex-1 h-1.5 bg-[#282f28] rounded-sm overflow-hidden">
                              <div
                                className={`h-full transition-all duration-200 ${
                                  m.claimed ? 'bg-emerald-400' : ready ? 'bg-[#7f9680]' : 'bg-[#f0ad42]'
                                }`}
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                            {m.claimed ? (
                              <span className="inline-flex items-center gap-0.5 text-[10px] font-mono font-semibold text-[#9ec278] shrink-0">
                                <Check className="w-3 h-3" />
                                Done
                              </span>
                            ) : ready ? (
                              <button
                                onClick={() => engineRef.current?.claimDailyMission(m.id)}
                                className="px-2 py-0.5 rounded bg-[#7f9680] hover:bg-sky-300 text-[#16140f] text-[10px] font-semibold cursor-pointer shrink-0"
                              >
                                Claim
                              </button>
                            ) : (
                              <span className="text-[10px] font-mono text-[#9a927d] shrink-0 tabular-nums">
                                {clamped}/{m.goal}
                              </span>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Achievements live in their own standalone ACHIEVEMENTS tab */}

                {/* Controls & Hotkeys (Core Keys Only) */}
                <div className="pt-2 border-t border-[#343b35]/80">
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                    <div className="inline-flex items-center gap-1.5 text-[11px] font-mono tracking-wider text-[#f0ad42]/95">
                      <Keyboard className="w-3.5 h-3.5" />
                      Controls &amp; Hotkeys
                    </div>
                  </div>
                  <div className="space-y-2.5">
                    <div>
                      <div className="text-[10px] font-mono uppercase tracking-wider text-[#9a927d] mb-1.5">
                        Loadout Slots (1–5) · 6–7 Empty
                      </div>
                      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-1.5">
                        {Array.from({ length: 7 }, (_, i) => {
                          const tType = profile.equippedTowers[i];
                          return (
                            <div
                              key={`slot-key-${i}`}
                              className="flex items-center justify-between gap-1.5 px-2.5 py-2 rounded-[2px] bg-[#161a15] border border-[#343b35]"
                            >
                              <span className="text-[11px] text-[#dfd8c4] truncate">
                                {tType && i < 5 ? TOWER_CONFIGS[tType].name : i >= 5 ? 'Empty' : `Slot ${i + 1}`}
                              </span>
                              <span className="px-1.5 py-0.5 rounded bg-[#222822] border border-[#5d685f] font-mono text-[10px] font-bold text-[#ede7d5] shrink-0">
                                {i + 1}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                    <div>
                      <div className="text-[10px] font-mono uppercase tracking-wider text-[#9a927d] mb-1.5">
                        Core Action Keys
                      </div>
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                        {[
                          { label: 'Upgrade Tower', key: 'E' },
                          { label: 'Alt Upgrade Path', key: 'R' },
                          { label: 'Sell Tower', key: 'X' },
                          { label: 'Cycle Target', key: 'Tab' },
                          { label: 'Pause / Resume', key: 'Space' },
                          { label: 'Cancel / Deselect', key: 'Q' },
                        ].map((act) => (
                          <div
                            key={act.label}
                            className="flex items-center justify-between gap-2 px-3 py-2 rounded-[2px] bg-[#161a15] border border-[#343b35]"
                          >
                            <span className="text-xs text-[#dfd8c4] truncate">{act.label}</span>
                            <span className="px-2 py-0.5 rounded bg-[#222822] border border-[#5d685f] font-mono text-[11px] font-bold text-[#f0ad42] shrink-0">
                              {act.key}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                  <p className="text-[11px] text-[#9a927d] mt-1.5">
                    Per-tower ability keys and Airstrike hotkeys are disabled; activate tactical abilities directly in the Tower Inspector or Tactical Tablet.
                  </p>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#343b35]/80">
                  <div className="flex flex-col gap-0.5 text-xs text-[#9a927d]">
                    <span>
                      Active Balance:{' '}
                      <span className="font-mono font-semibold text-[#f0ad42]">
                        {profile.credits.toLocaleString()} CR
                      </span>
                    </span>
                    <span className="text-[11px] text-[#7d7868]">
                      Progress saved locally in browser
                    </span>
                  </div>
                  <button
                    onClick={() => setShowResetConfirm(true)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[2px] bg-[#9e2a24]/20 hover:bg-[#9e2a24]/35 border border-[#9e2a24]/70 text-[#e8b0ac] hover:text-white text-xs font-semibold transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Delete / Reset Profile
                  </button>
                </div>
              </div>
            )}

            {/* TAB: STANDALONE ACHIEVEMENTS */}
            {lobbyTab === 'achievements' && (
              <div key="achievements" className="lobby-tab-enter space-y-3">
                <div className="flex items-center justify-between border-b border-[#343b35] pb-2">
                  <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[#f0ad42]">
                    <Trophy className="w-4 h-4" />
                    Commander Achievements
                  </div>
                  <span className="text-xs font-mono text-[#c9c0a8] tabular-nums">
                    {profile.claimedAchievements.length} / {ACHIEVEMENTS.length} Claimed
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-[60vh] overflow-y-auto pr-1">
                  {ACHIEVEMENTS.map((ach) => {
                    const val = ach.getValue(profile);
                    const clamped = Math.min(val, ach.goal);
                    const pct = Math.min(100, (clamped / Math.max(1, ach.goal)) * 100);
                    const claimed = profile.claimedAchievements.includes(ach.id);
                    const ready = !claimed && val >= ach.goal;
                    return (
                      <div
                        key={ach.id}
                        className={`p-3 rounded-[2px] border flex flex-col gap-1.5 ${
                          claimed
                            ? 'bg-[#121c22] border-[#7c9e59]/35'
                            : ready
                            ? 'bg-[#d99026]/10 border-[#d99026]/70'
                            : 'bg-[#222822] border-[#343b35]'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <div className="text-xs font-semibold text-white truncate">{ach.title}</div>
                            <div className="text-[11px] text-[#9a927d] leading-snug">{ach.description}</div>
                          </div>
                          <span
                            className={`text-[11px] font-mono font-semibold shrink-0 tabular-nums ${
                              claimed ? 'text-[#9ec278]' : 'text-[#f0ad42]'
                            }`}
                          >
                            +{ach.reward} CR
                          </span>
                        </div>
                        <div className="flex items-center gap-2 mt-auto pt-1">
                          <div className="flex-1 h-1.5 bg-[#282f28] rounded-sm overflow-hidden">
                            <div
                              className={`h-full transition-all duration-200 ${
                                claimed ? 'bg-emerald-400' : ready ? 'bg-[#f0ad42]' : 'bg-[#7f9680]'
                              }`}
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                          {claimed ? (
                            <span className="inline-flex items-center gap-1 text-[10px] font-mono font-semibold text-[#9ec278] shrink-0">
                              <Check className="w-3 h-3" />
                              Claimed
                            </span>
                          ) : ready ? (
                            <button
                              onClick={() => engineRef.current?.claimAchievement(ach.id)}
                              className="px-2 py-0.5 rounded bg-[#d99026] hover:bg-[#f0ad42] text-[#16140f] text-[10px] font-semibold cursor-pointer shrink-0 tabular-nums"
                            >
                              Claim +{ach.reward}
                            </button>
                          ) : (
                            <span className="text-[10px] font-mono text-[#9a927d] shrink-0 tabular-nums">
                              {clamped}/{ach.goal}
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}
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
              <div className="w-full max-w-md rounded-[2px] bg-[#1e231e] border border-[#9e2a24]/60 p-5 shadow-2xl">
                <div className="flex items-start gap-3 mb-4">
                  <div className="p-2 rounded-[2px] bg-[#9e2a24]/15 border border-[#9e2a24]/40 shrink-0">
                    <AlertTriangle className="w-5 h-5 text-[#d96963]" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-white mb-1.5">
                      Delete / Reset Profile
                    </h3>
                    <p className="text-xs text-[#c9c0a8] leading-relaxed">
                      Are you sure you want to delete your profile? This will permanently reset your Credits, XP, Career Stats, Unlocked Towers, Loadout, and Tier 6 Challenges.
                    </p>
                  </div>
                </div>
                <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#343b35]/80">
                  <button
                    onClick={() => setShowResetConfirm(false)}
                    className="px-3.5 py-1.5 rounded-[2px] bg-[#222822] hover:bg-[#374037] border border-[#5d685f] text-[#dfd8c4] text-xs font-semibold transition-colors cursor-pointer"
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
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-[2px] bg-[#9e2a24] hover:bg-[#9e2a24] text-white text-xs font-semibold transition-colors cursor-pointer"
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
              className="fixed inset-0 z-40 flex items-center justify-center bg-[#141812]/80 p-4"
              onClick={() => setShowCodex(false)}
            >
              <div
                className="w-full max-w-4xl max-h-[86vh] flex flex-col bg-[#1e231e] border border-[#4c564e] rounded-[2px] shadow-2xl overflow-hidden"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="flex items-start justify-between gap-4 px-6 py-4 border-b border-[#343b35]">
                  <div>
                    <p className="text-[11px] font-mono tracking-wider text-[#b6c9b4]">
                      Tactical Dossier
                    </p>
                    <h2
                      className="text-3xl font-bold text-white leading-tight"
                      style={{ fontFamily: 'var(--font-display)' }}
                    >
                      Enemy Intel Codex
                    </h2>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => {
                        engineRef.current?.playUiClick();
                        setShowCodex(false);
                        setLobbyTab('profile');
                        setLobbyPanelOpen(true);
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[2px] border border-[#b88c4a]/60 bg-[#232018] hover:border-[#f0ad42] text-xs font-bold text-[#e8c682] transition-colors cursor-pointer"
                    >
                      <ShieldCheck className="w-3.5 h-3.5" />
                      Profile
                    </button>
                    <button
                      onClick={() => setShowCodex(false)}
                      className="p-2 rounded-[2px] text-[#9a927d] hover:text-white hover:bg-[#282f28] transition-colors cursor-pointer"
                      aria-label="Close Enemy Intel"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>
                </div>

                {/* Active Difficulty & Faction Lore Banner + Faction Tabs */}
                <div className="px-6 py-3.5 bg-[#0e141d] border-b border-[#343b35] flex flex-col gap-2.5">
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
                            className={`px-3 py-1.5 rounded-[2px] border text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                              selected
                                ? id === 'nightmare'
                                  ? 'bg-rose-950/70 border-rose-500 text-rose-100'
                                  : id === 'expert'
                                  ? 'bg-red-600/25 border-red-500 text-red-100'
                                  : id === 'elite'
                                  ? 'bg-[#7c6848]/25 border-[#8a7654] text-[#d4be94]'
                                  : id === 'intermediate'
                                  ? 'bg-[#9e2a24]/20 border-[#9e2a24] text-[#f0d0ce]'
                                  : 'bg-[#d99026]/20 border-[#d99026] text-amber-100'
                                : 'bg-[#222822] border-[#4c564e] text-[#9a927d] hover:text-[#dfd8c4]'
                            }`}
                          >
                            {d.name}: {d.faction}
                            {isActiveOp ? ' (Selected)' : ''}
                          </button>
                        );
                      })}
                    </div>
                    <span className="text-xs font-mono text-[#9a927d] tabular-nums">
                      {codexDiffDef.maxWaves} Waves
                    </span>
                  </div>
                  <p
                    className={`pl-3 border-l-2 text-xs text-[#c9c0a8] leading-relaxed italic ${
                      codexTab === 'nightmare'
                        ? 'border-rose-500'
                        : codexTab === 'expert'
                        ? 'border-red-500'
                        : codexTab === 'elite'
                        ? 'border-[#8a7654]'
                        : codexTab === 'intermediate'
                        ? 'border-[#9e2a24]'
                        : 'border-[#d99026]'
                    }`}
                  >
                    &ldquo;{codexDiffDef.lore}&rdquo;
                  </p>
                </div>

                <div className="p-5 overflow-y-auto grid grid-cols-1 md:grid-cols-2 gap-3.5">
                  {codexEnemies.map((type) => {
                    const e = ENEMY_STATS[type];
                    const accentText = e.isBoss
                      ? 'text-[#d96963]'
                      : type === 'emp_drone'
                      ? 'text-[#b6c9b4]'
                      : e.flying
                      ? 'text-[#c2ac7c]'
                      : e.hidden
                      ? 'text-[#d4be94]'
                      : e.armor >= 35
                      ? 'text-[#f0ad42]'
                      : 'text-[#c9c0a8]';
                    const cardBorder = e.isBoss
                      ? 'border-[#9e2a24]/50'
                      : type === 'emp_drone'
                      ? 'border-[#6f8672]/45'
                      : type === 'pmc_exomech' || type === 'pmc_apc'
                      ? 'border-[#d99026]/45'
                      : 'border-[#4c564e]/80';

                    return (
                      <div
                        key={type}
                        className={`bg-[#222822] border ${cardBorder} rounded-[2px] p-4 flex flex-col gap-2.5`}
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
                            <div className="text-xs text-[#9a927d] mt-0.5">
                              {e.role}
                              {e.hidden ? ' · Hidden' : ''}
                              {e.flying ? ' · Flying' : ''}
                              {e.empPulse ? ' · EMP Pulse' : ''}
                              {e.burstResist ? ' · Burst Resist' : ''}
                            </div>
                          </div>
                          <span className="text-xs font-mono text-[#9ec278] tabular-nums">
                            +${e.reward}
                          </span>
                        </div>

                        <div className="grid grid-cols-4 gap-2 py-2 border-y border-[#343b35]/90 text-center tabular-nums">
                          <div>
                            <div className="text-[10px] text-[#9a927d]">HP</div>
                            <div className="text-xs font-mono font-semibold text-white">{e.hp}</div>
                          </div>
                          <div>
                            <div className="text-[10px] text-[#9a927d]">Armor</div>
                            <div className="text-xs font-mono font-semibold text-[#b6c9b4]">{e.armor}</div>
                          </div>
                          <div>
                            <div className="text-[10px] text-[#9a927d]">Speed</div>
                            <div className="text-xs font-mono font-semibold text-white">{e.speed.toFixed(1)}</div>
                          </div>
                          <div>
                            <div className="text-[10px] text-[#9a927d]">HQ Dmg</div>
                            <div className="text-xs font-mono font-semibold text-[#d96963]">{e.baseDamage}</div>
                          </div>
                        </div>

                        <p className="text-xs text-[#c9c0a8] leading-relaxed">{e.ability}</p>

                        <div className="flex items-center justify-between text-[11px] text-[#9a927d] font-mono tabular-nums mt-auto pt-1">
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
              equippedMods={profile.equippedMods}
              onClose={() => setShowCompare(false)}
              renderIcon={(t) => towerIcon(t)}
            />
          )}
        </div>
      )}

      {/* Playing HUD */}
      {snap && snap.phase === 'playing' && (
        <>
          {/* Subtle Tactical Drone Sight Overlay (matte coyote/cream, no neon cyan) */}
          {!snap.ac130?.active && !snap.vtol?.gunner && !snap.saviorCutscene?.active && !snap.detour?.cutsceneActive && (
          <div className="pointer-events-none absolute inset-0 z-[5]">
            <div className="absolute left-1/2 top-1/2 h-9 w-9 -translate-x-1/2 -translate-y-1/2 opacity-35">
              <span className="absolute left-0 top-1/2 h-px w-2.5 -translate-y-1/2 bg-[#c2ac7c]" />
              <span className="absolute right-0 top-1/2 h-px w-2.5 -translate-y-1/2 bg-[#c2ac7c]" />
              <span className="absolute left-1/2 top-0 h-2.5 w-px -translate-x-1/2 bg-[#c2ac7c]" />
              <span className="absolute bottom-0 left-1/2 h-2.5 w-px -translate-x-1/2 bg-[#c2ac7c]" />
            </div>

            <div className="absolute left-5 top-[72px] h-4 w-4 border-l border-t border-[#c2ac7c]/30" />
            <div className="absolute right-5 top-[72px] h-4 w-4 border-r border-t border-[#c2ac7c]/30" />
            <div className="absolute bottom-5 left-5 h-4 w-4 border-b border-l border-[#c2ac7c]/30" />
            <div className="absolute bottom-5 right-5 h-4 w-4 border-b border-r border-[#c2ac7c]/30" />

            <div className="absolute bottom-5 left-7 hidden items-center gap-3 font-mono text-[10px] tabular-nums tracking-wider text-[#c9c0a8]/70 md:flex">
              <span>ALT {snap.drone.y.toFixed(0)}m</span>
              <span>X {snap.drone.x.toFixed(1)}</span>
              <span>Z {snap.drone.z.toFixed(1)}</span>
              <span>HDG {String(snap.drone.yawDeg).padStart(3, '0')}°</span>
            </div>
          </div>
          )}

          {/* Top FOB Command Bar — Grouped Wave / Segmented Base HP / Amber Cash + Full Controls */}
          <header className={`${snap.ac130?.active || snap.vtol?.gunner || snap.saviorCutscene?.active || snap.detour?.cutsceneActive ? 'hidden ' : ''}fob-panel hud-slide-down pointer-events-auto absolute left-2 right-2 top-2 z-20 flex flex-wrap items-center justify-between gap-1.5 px-2.5 py-1.5 sm:left-3 sm:right-3 sm:top-2.5 sm:gap-2 xl:flex-nowrap xl:gap-3 xl:px-3.5`}>
            {/* Grouped Combat Status Block */}
            <div className="flex min-w-0 flex-1 items-center gap-2 sm:gap-3">
              <span className="font-stencil hidden shrink-0 whitespace-nowrap text-xl leading-none font-extrabold text-[#ede7d5] xl:inline">
                VANGUARD
              </span>

              <div className="flex shrink-0 items-center gap-2 border border-[#4c564e] bg-[#161a15] px-2 py-1 text-xs tabular-nums whitespace-nowrap sm:gap-3 sm:px-2.5 sm:text-sm">
                {/* Wave */}
                <div className="flex shrink-0 items-center gap-1">
                  <span className="font-mono text-[9px] uppercase tracking-wider text-[#c2ac7c]">WAVE</span>
                  <span className="font-mono font-bold text-[#ede7d5]">
                    {snap.wave}/{snap.maxWaves}
                  </span>
                </div>

                <span className="h-4 w-px shrink-0 bg-[#40493e]" />

                {/* Base Health — segmented bar + Base Overheal + hit flash */}
                <div className={`flex shrink-0 items-center gap-1 border border-transparent px-0.5 py-0.5 transition-colors ${hpFlash ? 'hp-hit-flash' : ''}`}>
                  <Heart className="h-3.5 w-3.5 shrink-0 text-[#c83e37]" />
                  <span className="font-mono font-bold text-[#ede7d5]">{snap.baseHp}</span>
                  {(snap.baseOverheal ?? 0) > 0 && (
                    <span
                      className="rounded-[2px] border border-fuchsia-400/70 bg-fuchsia-950/85 px-1 py-0.5 font-mono text-[9px] font-bold text-fuchsia-200 tabular-nums"
                      title={`Overheal Pool: +${snap.baseOverheal} HP (${snap.baseHp + (snap.baseOverheal ?? 0)} / ${snap.maxBaseHp} effective)`}
                    >
                      +{snap.baseOverheal} OH
                    </span>
                  )}
                  <div className="hidden items-center gap-[2px] md:flex" aria-label={`Base health ${snap.baseHp} of ${snap.maxBaseHp}${(snap.baseOverheal ?? 0) > 0 ? ` plus ${snap.baseOverheal} overheal` : ''}`}>
                    {Array.from({ length: 10 }).map((_, i) => {
                      const filled = hpRatio > i / 10;
                      const color = hpRatio <= 0.3 ? 'bg-[#c83e37]' : hpRatio <= 0.6 ? 'bg-[#d99026]' : 'bg-[#8ea868]';
                      return <span key={i} className={`h-2.5 w-1.5 ${filled ? color : 'bg-[#2a2f29]'}`} />;
                    })}
                    {(snap.baseOverheal ?? 0) > 0 && (
                      <span className="ml-0.5 h-2.5 w-2 rounded-[1px] bg-fuchsia-400 shadow-[0_0_6px_rgba(232,121,249,0.75)]" />
                    )}
                  </div>
                </div>

                <span className="h-4 w-px shrink-0 bg-[#40493e]" />

                {/* Money — amber, ticks up when earned */}
                <div className="flex shrink-0 items-center gap-0.5">
                  <DollarSign className="h-3.5 w-3.5 shrink-0 text-[#f0ad42]" />
                  <span className={`font-mono font-bold text-[#f0ad42] ${cashPop ? 'cash-tick-pop' : ''}`}>
                    {displayCash.toLocaleString()}
                  </span>
                </div>

                {(snap.modifierBonusPct ?? 0) > 0 && !snap.isSandbox && !snap.activeChallenge && (
                  <>
                    <span className="h-4 w-px shrink-0 bg-[#40493e]" />
                    <span className="shrink-0 border border-[#d99026] bg-[#362814] px-1 py-0.5 font-mono text-[9px] font-bold text-[#f0ad42]">
                      +{snap.modifierBonusPct}%
                    </span>
                  </>
                )}

                {snap.waveActive && (
                  <span className="hidden shrink-0 font-mono text-[10px] uppercase tracking-wider text-[#d97069] xl:inline">
                    {snap.enemiesRemaining} HOSTILES
                  </span>
                )}
              </div>

              <span className="hidden min-w-0 truncate border-l border-[#4c564e] pl-2 font-mono text-[10px] uppercase text-[#c9c0a8] sm:inline">
                {currentMap.name} ·{' '}
                {snap.isSandbox ? (
                  <span className="text-[#c2ac7c]">SANDBOX</span>
                ) : (
                  <span
                    className={
                      snap.difficulty === 'nightmare'
                        ? 'text-rose-400 font-bold'
                        : snap.difficulty === 'expert'
                        ? 'text-[#e0564f]'
                        : snap.difficulty === 'elite'
                        ? 'text-[#d99026]'
                        : 'text-[#b6cf8a]'
                    }
                  >
                    {currentDiff.name}
                  </span>
                )}
              </span>
            </div>

            {/* Right Control Cluster — Prominent Wave Button + All Battle Controls */}
            <div className="flex shrink-0 flex-wrap items-center justify-end gap-1 sm:flex-nowrap sm:gap-1.5">
              {!snap.isSandbox && !snap.waveActive && snap.wave < snap.maxWaves && (
                <button
                  onClick={() => {
                    engineRef.current?.playUiLatch();
                    engineRef.current?.sendNextWave();
                  }}
                  disabled={snap.paused}
                  className={`inline-flex min-h-[38px] shrink-0 items-center gap-1.5 whitespace-nowrap px-3 text-xs tabular-nums ${
                    snap.paused ? 'fob-btn-steel cursor-not-allowed opacity-50' : 'fob-btn-amber cursor-pointer'
                  }`}
                >
                  <Play className="h-3.5 w-3.5 fill-current" />
                  {snap.wave === 0
                    ? `SEND (${Math.ceil(snap.waveCountdown)}s)`
                    : `W${snap.wave + 1} (${Math.max(1, Math.ceil(snap.waveCountdown))}s)`}
                </button>
              )}

              {snap.wave < snap.maxWaves && (
                <div className="flex shrink-0 items-center gap-1">
                  {snap.waveActive && (
                    <button
                      onClick={() => {
                        engineRef.current?.playUiLatch();
                        engineRef.current?.skipWave();
                      }}
                      disabled={!snap.canSkipWave || snap.paused}
                      className={`inline-flex min-h-[36px] shrink-0 items-center gap-1 whitespace-nowrap px-2 font-mono text-[11px] font-bold tabular-nums ${
                        snap.canSkipWave && !snap.paused
                          ? 'fob-btn-amber cursor-pointer'
                          : 'fob-btn-steel cursor-not-allowed opacity-50'
                      }`}
                    >
                      <SkipForward className="h-3.5 w-3.5" />
                      {snap.canSkipWave ? `+$${snap.nextSkipBonus}` : `${Math.ceil(snap.skipCooldown)}s`}
                    </button>
                  )}

                  <button
                    onClick={() => {
                      engineRef.current?.playUiClick();
                      engineRef.current?.toggleAutoSkip();
                    }}
                    className={`inline-flex min-h-[36px] shrink-0 items-center whitespace-nowrap px-2 font-mono text-[10px] font-bold uppercase cursor-pointer ${
                      snap.autoSkip
                        ? 'border border-[#9bb56c] bg-[#2a3820] text-[#cfe4a3]'
                        : 'fob-btn-steel text-[#c9c0a8]'
                    }`}
                  >
                    AUTO {snap.autoSkip ? 'ON' : 'OFF'}
                  </button>
                </div>
              )}

              <button
                onClick={() => {
                  engineRef.current?.playUiClick();
                  engineRef.current?.togglePause();
                }}
                className={`inline-flex min-h-[36px] shrink-0 items-center gap-1 whitespace-nowrap px-2 font-mono text-[10px] font-bold uppercase cursor-pointer ${
                  snap.paused ? 'fob-btn-amber' : 'fob-btn-steel text-[#ede7d5]'
                }`}
                aria-label={snap.paused ? 'Resume' : 'Pause'}
              >
                {snap.paused ? <Play className="h-3.5 w-3.5 fill-current" /> : <Pause className="h-3.5 w-3.5" />}
                <span className="hidden xl:inline">{snap.paused ? 'RESUME' : 'PAUSE'}</span>
              </button>

              <button
                onClick={() => {
                  engineRef.current?.playUiClick();
                  engineRef.current?.toggleSpeed();
                }}
                className={`inline-flex min-h-[36px] shrink-0 items-center gap-1 whitespace-nowrap px-2 font-mono text-[11px] font-bold cursor-pointer ${
                  snap.speed === 2 ? 'border border-[#f0ad42] bg-[#3b301b] text-[#f0ad42]' : 'fob-btn-steel text-[#ede7d5]'
                }`}
                aria-label="Toggle Speed"
              >
                <FastForward className="h-3.5 w-3.5" />
                {snap.speed}x
              </button>

              <button
                onClick={() => {
                  engineRef.current?.toggleCameraViewMode();
                }}
                title={
                  snap.cameraViewMode === 'overview'
                    ? 'Switch to 3rd-Person Avatar View [V]'
                    : 'Switch to Eagle-Eye Overview [V]'
                }
                aria-label="Toggle Camera View"
                className={`inline-flex min-h-[36px] shrink-0 items-center gap-1 whitespace-nowrap border px-2 font-mono text-[11px] font-bold uppercase cursor-pointer transition ${
                  snap.cameraViewMode === 'overview'
                    ? 'border-[#c084fc] bg-[#581c87] text-white'
                    : 'border-[#a855f7]/80 bg-[#6b21a8]/85 text-[#f3e8ff] hover:bg-[#7e22ce]'
                }`}
              >
                <Eye className="h-3.5 w-3.5" />
                <span className="border border-white/40 bg-black/25 px-1 text-[9px] leading-none">V</span>
              </button>

              <button
                onClick={() => {
                  engineRef.current?.playUiLatch();
                  engineRef.current?.restartCurrentMatch();
                }}
                className="fob-btn-steel inline-flex min-h-[36px] shrink-0 items-center gap-1 whitespace-nowrap px-2 font-mono text-[10px] font-bold uppercase text-[#ede7d5] cursor-pointer"
                aria-label="Quick Restart"
              >
                <RotateCcw className="h-3.5 w-3.5 text-[#f0ad42]" />
                <span className="hidden xl:inline">RESTART</span>
              </button>

              <button
                onClick={() => {
                  engineRef.current?.playUiClick();
                  engineRef.current?.toggleEffectsQuality();
                }}
                className={`inline-flex min-h-[36px] shrink-0 items-center gap-1 whitespace-nowrap px-2 font-mono text-[10px] font-bold uppercase cursor-pointer ${
                  (snap.effectsQuality ?? 'high') === 'low'
                    ? 'border border-[#c2ac7c] bg-[#2e2b1f] text-[#ede7d5]'
                    : 'fob-btn-steel text-[#b6cf8a]'
                }`}
                aria-label="Toggle Effects Quality"
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span className="hidden xl:inline">{(snap.effectsQuality ?? 'high') === 'low' ? 'FX LOW' : 'FX HIGH'}</span>
              </button>

              <button
                onClick={() => {
                  engineRef.current?.playUiClick();
                  setShowAudioModal(true);
                }}
                className="fob-btn-steel flex min-h-[36px] min-w-[36px] shrink-0 items-center justify-center text-[#f0ad42] cursor-pointer"
                aria-label="Radio and Audio Settings"
              >
                <Radio className="h-4 w-4" />
              </button>

              <button
                onClick={() => {
                  engineRef.current?.playUiClick();
                  engineRef.current?.toggleMute();
                }}
                className="fob-btn-steel flex min-h-[36px] min-w-[36px] shrink-0 items-center justify-center text-[#ede7d5] cursor-pointer"
                aria-label={snap.muted ? 'Unmute Audio' : 'Mute Audio'}
              >
                {snap.muted ? <VolumeX className="h-4 w-4 text-[#c83e37]" /> : <Volume2 className="h-4 w-4" />}
              </button>

              <button
                onClick={() => {
                  engineRef.current?.playUiLatch();
                  if (snap.phase === 'playing') {
                    engineRef.current?.leaveActiveMatchWithLoss();
                  } else {
                    handleReturnToMenu();
                  }
                }}
                className="fob-btn-steel inline-flex min-h-[36px] shrink-0 items-center gap-1 whitespace-nowrap px-2 font-mono text-[10px] font-bold uppercase text-[#ede7d5] cursor-pointer"
                aria-label="Return to Main Menu"
              >
                <Home className="h-3.5 w-3.5" />
                <span className="hidden xl:inline">MENU</span>
              </button>
            </div>
          </header>

          {/* Radio-style wave & boss warning message (cleanly offset below top HUD) */}
          {waveRadio && !snap.ac130?.active && !snap.vtol?.gunner && !snap.saviorCutscene?.active && !snap.detour?.cutsceneActive && (
            <div className="pointer-events-none absolute inset-x-0 top-[106px] z-20 px-3 sm:top-[68px]">
              <RadioWaveBanner
                message={waveRadio.message}
                isBoss={waveRadio.isBoss}
                onDismiss={() => setWaveRadio(null)}
              />
            </div>
          )}

          {/* Skip Bonus & Material Recovery Toasts — stacked cleanly below COMMS banner */}
          {(skipToast || matToast) && !snap.ac130?.active && !snap.vtol?.gunner && !snap.saviorCutscene?.active && !snap.detour?.cutsceneActive && (
            <div className="pointer-events-none absolute left-1/2 top-[158px] z-20 flex -translate-x-1/2 flex-col items-center gap-1 sm:top-[116px]">
              {skipToast && (
                <span
                  key={skipToast.id}
                  className="skip-bonus-pop whitespace-nowrap border border-[#f0ad42] bg-[#2a2414]/95 px-2.5 py-0.5 font-mono text-[11px] font-bold text-[#f0ad42]"
                >
                  +${skipToast.amount} SKIP BONUS
                </span>
              )}
              {matToast && (
                <span
                  key={matToast.id}
                  className="skip-bonus-pop whitespace-nowrap border border-[#c2ac7c] bg-[#21261f]/95 px-2.5 py-0.5 font-mono text-[11px] font-bold text-[#ede7d5]"
                >
                  {matToast.label} RECOVERED
                </span>
              )}
            </div>
          )}

          {/* Non-blocking FOB Tactical Pause Strip */}
          {snap.paused && (
            <div className="fob-panel hud-slide-down pointer-events-auto absolute left-1/2 top-[68px] z-20 flex -translate-x-1/2 items-center gap-3 border-[#f0ad42] px-4 py-1.5">
              <div className="flex items-center gap-2 text-xs">
                <Pause className="h-3.5 w-3.5 shrink-0 text-[#f0ad42]" />
                <span className="font-stencil text-sm font-bold tracking-[0.14em] text-[#f0ad42]">PAUSED</span>
                <span className="hidden font-mono text-[10px] uppercase text-[#c9c0a8] sm:inline">
                  · Pan camera or click towers
                </span>
              </div>
              <button
                onClick={() => {
                  engineRef.current?.playUiLatch();
                  engineRef.current?.setPaused(false);
                }}
                className="fob-btn-amber inline-flex min-h-[32px] items-center gap-1 px-3 text-[11px] cursor-pointer"
              >
                <Play className="h-3 w-3 fill-current" />
                RESUME
              </button>
            </div>
          )}

          {/* Active Challenge Modifier HUD Badge */}
          {snap.activeChallenge && (
            <div className="fob-panel hud-slide-down pointer-events-none absolute left-3 top-[66px] z-10 flex items-center gap-2 border-[#c83e37] px-3 py-1.5">
              <ShieldAlert className="h-3.5 w-3.5 shrink-0 text-[#e0564f]" />
              <div className="text-xs leading-tight">
                <span className="font-stencil font-bold text-[#f0ad42]">{snap.activeChallenge.name}</span>
                <span className="mx-1.5 text-[#9a927d]">·</span>
                <span className="font-semibold text-[#d96963]">{snap.activeChallenge.modifierName}</span>
                <span className="text-[#e8b0ac]/80 text-[11px] ml-1.5 hidden sm:inline">
                  ({snap.activeChallenge.modifierSummary})
                </span>
              </div>
            </div>
          )}

          {/* Active Nightmare Chapter HUD Badge */}
          {snap.activeNightmareChapter && (
            <div className="hud-slide-down absolute top-[60px] left-3 z-10 flex items-center gap-2 px-3 py-1.5 rounded-[2px] bg-[#1c0c12]/95 border border-[#9e2a24]/70 shadow-lg pointer-events-none">
              <Skull className="w-3.5 h-3.5 text-[#d96963] shrink-0" />
              <div className="text-xs leading-tight">
                <span className="font-semibold text-[#e8b0ac]">
                  Nightmare Ch. {snap.activeNightmareChapter.roman}/4
                </span>
                <span className="text-[#9a927d] mx-1.5">·</span>
                <span className="font-semibold text-white">{snap.activeNightmareChapter.title}</span>
                <span className="text-[#9a927d] mx-1.5">·</span>
                <span className="font-semibold text-[#f0ad42]">
                  {snap.activeNightmareChapter.modifierName}
                </span>
                <span className="text-[#e8b0ac]/80 text-[11px] ml-1.5 hidden md:inline">
                  ({snap.activeNightmareChapter.modifierSummary})
                </span>
              </div>
            </div>
          )}

          {/* Project Mire Flood Status & Base Shield Upgrade HUD */}
          {snap.isProjectMire && (
            <div className="hud-slide-down absolute top-[60px] left-3 z-10 flex flex-wrap items-center gap-2 px-3 py-1.5 rounded-[2px] bg-[#0c1714]/95 border border-[#7c9e59]/55 shadow-lg pointer-events-auto">
              <div className="flex items-center gap-1.5 text-xs">
                {snap.isSubmerged ? (
                  <>
                    <Waves className="w-3.5 h-3.5 text-[#c2ac7c] animate-pulse shrink-0" />
                    <span className="font-mono font-bold text-[#c2ac7c]">
                      SUBMERGED · SPAWNERS OFFLINE · SUPPLY TRUCK = LAND
                    </span>
                  </>
                ) : (
                  <>
                    <Droplets className="w-3.5 h-3.5 text-[#9ec278] shrink-0" />
                    <span className="font-semibold text-[#bfd9a0]">Project Mire</span>
                    <span className="text-[#9a927d] font-mono text-[11px]">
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
                    ? 'bg-[#5f7863]/20 border-[#6f8672]/60 text-[#b6c9b4] cursor-default'
                    : snap.cash >= (snap.baseDefenseCost ?? 1200)
                    ? 'bg-[#5f7863]/25 hover:bg-[#5f7863]/35 border-[#6f8672] text-[#e1e8dc] cursor-pointer'
                    : 'bg-[#1a1f19] border-[#4c564e] text-[#9a927d] cursor-not-allowed'
                }`}
                title="Upgrade Base Shielding to reduce ranged acid bombardment damage and add +80 Max Base HP"
              >
                <Shield className="w-3 h-3" />
                {(snap.baseDefenseLevel ?? 0) >= (snap.baseDefenseMaxLevel ?? 3)
                  ? `Base Shield MAX (-75%)`
                  : `Base Shield Lv.${snap.baseDefenseLevel ?? 0}/${snap.baseDefenseMaxLevel ?? 3} ($${(snap.baseDefenseCost ?? 1200).toLocaleString()})`}
              </button>

              {profile.earnedBadges?.includes(MIRE_PURIST_BADGE_ID) && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded border text-[10px] font-mono font-semibold bg-[#d99026]/15 border-[#d99026]/50 text-[#e8c682]">
                  <Award className="w-3 h-3" />
                  Mire Purist Earned
                </span>
              )}
            </div>
          )}

          {/* Sandbox Controls Bar */}
          {snap.isSandbox && !snap.ac130?.active && !snap.vtol?.gunner && (
            <div className="hud-slide-down absolute top-[60px] left-3 z-10 flex items-center gap-1.5 px-2.5 py-1.5 rounded-[2px] bg-[#0c131c]/95 border border-[#9a8458]/50 shadow-lg pointer-events-auto">
              <FlaskConical className="w-3.5 h-3.5 text-[#c2ac7c] mr-0.5" />
              <span className="text-[11px] font-mono text-[#c2ac7c] mr-1 hidden sm:inline">SANDBOX</span>
              <button
                onClick={() => engineRef.current?.addSandboxCash(10000)}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#5f7d43]/20 hover:bg-[#5f7d43]/30 border border-[#7c9e59]/50 text-[#bfd9a0] text-xs font-mono font-semibold cursor-pointer"
              >
                <Plus className="w-3 h-3" />
                $10k
              </button>
              <button
                onClick={() => engineRef.current?.spawnSandboxWave()}
                disabled={snap.wave >= snap.maxWaves}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#d99026]/20 hover:bg-[#d99026]/30 border border-[#d99026]/50 text-[#e8c682] text-xs font-semibold cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
              >
                <Play className="w-3 h-3 fill-current" />
                {snap.wave >= snap.maxWaves ? 'Max Wave' : `Spawn W${snap.wave + 1}`}
              </button>
              <button
                onClick={() => engineRef.current?.resetMatch()}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#282f28] hover:bg-[#374037] border border-[#5d685f] text-[#dfd8c4] text-xs font-medium cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
                Reset
              </button>
            </div>
          )}

          {/* Subtle active wave or airstrike targeting alert */}
          {snap.airstrike.targeting ? (
            <div className="pointer-events-none absolute top-[62px] left-1/2 -translate-x-1/2 z-10 px-3.5 py-1 rounded-[2px] bg-orange-950/95 border border-orange-400 text-orange-200 text-xs font-semibold tracking-wide shadow whitespace-nowrap">
              AIRSTRIKE TARGETING · Click battlefield to drop carpet explosives · Right-Click / Esc to cancel
            </div>
          ) : (
            snap.waveNote && !snap.bossScanner?.active && (
              <div className="pointer-events-none absolute top-[62px] left-1/2 -translate-x-1/2 z-10 px-3 py-1 rounded-[2px] bg-[#1e231e]/90 border border-[#d99026]/50 text-[#f0ad42] text-xs font-medium tracking-wide shadow">
                {snap.waveNote}
              </div>
            )
          )}

          {/* Glitching Drone Optics Boss Scanner Overlay */}
          {snap.bossScanner?.active && (
            <div className="pointer-events-none absolute top-[62px] left-1/2 -translate-x-1/2 z-10 w-[min(460px,92vw)] overflow-hidden border border-[#c83e37] bg-[#1e1413]/96">
              <div className="drone-scanlines pointer-events-none absolute inset-0 opacity-70" />
              <div className="relative px-3.5 py-2 drone-glitch">
                <div className="flex items-center justify-between gap-2 text-[10px] font-mono uppercase tracking-wider mb-1">
                  <span className="inline-flex items-center gap-1.5 text-[#d96963] font-semibold">
                    <AlertTriangle className="w-3 h-3 animate-pulse" />
                    Drone Optics · Signal Interference
                  </span>
                  <div className="flex items-center gap-2">
                    {snap.bossScanner.variantLabel && (
                      <span
                        className="px-1.5 py-0.5 border text-[9px] font-black tracking-wider"
                        style={{
                          color: snap.bossScanner.variantColorHex ?? '#fbbf24',
                          borderColor: `${snap.bossScanner.variantColorHex ?? '#fbbf24'}66`,
                        }}
                      >
                        {snap.bossScanner.variantLabel}
                      </span>
                    )}
                    <span className="text-[#b6c9b4]/90 tabular-nums">
                      ARMOR {snap.bossScanner.armor}
                    </span>
                  </div>
                </div>
                <div className="flex items-baseline justify-between gap-2 mb-1.5">
                  <span
                    className={`text-lg font-bold tracking-wide leading-none uppercase ${
                      snap.bossScanner.isSiegeTitan ? 'text-[#e8b0ac]' : 'text-[#e8c682]'
                    }`}
                    style={{ fontFamily: 'var(--font-display)' }}
                  >
                    {snap.bossScanner.name}
                  </span>
                  <span className="font-mono text-xs font-semibold text-white tabular-nums">
                    {snap.bossScanner.hp.toLocaleString()} / {snap.bossScanner.maxHp.toLocaleString()}
                  </span>
                </div>
                <div className="h-2.5 w-full rounded-sm bg-[#1a1f19]/95 border border-[#9e2a24]/40 overflow-hidden">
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
          {sel && !snap.ac130?.active && !snap.vtol?.gunner && !snap.saviorCutscene?.active && !snap.detour?.cutsceneActive && (
            <aside
              key={sel.id}
              className={`inspector-slide-in absolute bottom-24 left-2 right-2 md:left-auto md:bottom-24 md:right-3 z-20 md:w-80 max-h-[calc(100vh-145px)] overflow-y-auto bg-slate-900/95 border rounded-[3px] shadow-2xl p-2.5 sm:p-3.5 pointer-events-auto short:left-auto short:right-1 short:top-1 short:bottom-1 short:z-30 short:w-72 short:max-h-none short:p-2 ${
                sel.isTier6 ? 'border-amber-400/90' : 'border-slate-500/75'
              }`}
            >
              <div className="flex items-start justify-between gap-2 mb-2.5">
                <div>
                  <div className="flex items-center gap-2">
                    {towerIcon(sel.type)}
                    <h2
                      className="text-xl font-bold text-white leading-none tracking-wide"
                      style={{ fontFamily: 'var(--font-display)' }}
                    >
                      {sel.name}
                    </h2>
                    <span className="px-1.5 py-0.5 rounded-[2px] bg-slate-800 border border-slate-600 text-xs font-mono font-bold tabular-nums text-red-400">
                      {sel.isOnePath || sel.branchState === 'linear'
                        ? sel.type === 'strike_team'
                          ? `LV ${Math.min(sel.topTier + 1, 6)} / 6`
                          : sel.type === 'hideout' ||
                            sel.type === 'void_miner' ||
                            sel.type === 'headhunter' ||
                            sel.type === 'leviathan' ||
                            (sel.type === 'starbreaker' && (!sel.activeModId || sel.activeModId === 'default'))
                          ? `LV ${Math.min(sel.topTier + 1, 5)} / 5`
                          : `LV ${Math.min(sel.topTier, sel.maxTier ?? 5)} / ${sel.maxTier ?? 5}`
                        : sel.branchState
                        ? `LV ${Math.min(Math.max(sel.topTier, sel.bottomTier), 5)} / 5`
                        : `${sel.topTier}-${sel.bottomTier}`}
                    </span>
                  </div>
                  <div className="text-[11px] font-medium text-slate-300 mt-1.5 flex flex-wrap items-center gap-1.5">
                    <span>{sel.branchLabel}</span>
                    <span
                      className={`px-1.5 py-0.5 rounded-[2px] text-[10px] font-mono font-bold border ${
                        sel.hiddenDetection
                          ? 'bg-emerald-950/90 border-emerald-400/70 text-emerald-300'
                          : 'bg-rose-950/90 border-rose-400/70 text-rose-300'
                      }`}
                    >
                      {sel.hiddenDetection ? 'HIDDEN OK' : 'NO HIDDEN'}
                    </span>
                    <span
                      className={`px-1.5 py-0.5 rounded-[2px] text-[10px] font-mono font-bold border ${
                        sel.flyingDetection
                          ? 'bg-sky-950/90 border-sky-400/70 text-sky-300'
                          : 'bg-slate-800 border-slate-600 text-slate-300'
                      }`}
                    >
                      {sel.flyingDetection ? 'HITS AIR' : 'GROUND'}
                    </span>
                    {sel.damageType && DAMAGE_TYPE_META[sel.damageType] && (
                      <span
                        className={`px-1.5 py-0.5 rounded-[2px] text-[10px] font-mono font-bold border ${DAMAGE_TYPE_META[sel.damageType].badgeClass}`}
                      >
                        {DAMAGE_TYPE_META[sel.damageType].label}
                      </span>
                    )}
                    {sel.ignoreMaxDamage && (
                      <span className="px-1.5 py-0.5 rounded-[2px] text-[10px] font-mono font-bold border bg-fuchsia-950/90 border-fuchsia-400/75 text-fuchsia-200">
                        IGNORE MAX DMG
                      </span>
                    )}
                    {sel.killImmune && (
                      <span className="px-1.5 py-0.5 rounded-[2px] text-[10px] font-mono font-bold border bg-amber-950/90 border-amber-400/75 text-amber-200">
                        KILL IMMUNE
                      </span>
                    )}
                    {sel.type === 'starbreaker' && (!sel.activeModId || sel.activeModId === 'default') && (
                      <span className="px-1.5 py-0.5 rounded-[2px] text-[10px] font-mono font-bold border bg-slate-800 border-cyan-500/60 text-cyan-200">
                        SINGLE-TARGET
                      </span>
                    )}
                    {(sel.voidOverhealPerWave ?? 0) > 0 && (
                      <span className="px-1.5 py-0.5 rounded-[2px] text-[10px] font-mono font-bold border bg-emerald-950/90 border-emerald-400/70 text-emerald-200">
                        +{sel.voidOverhealPerWave} OVERHEAL
                      </span>
                    )}
                    {sel.onCliff && (
                      <span className="px-1.5 py-0.5 rounded-[2px] text-[10px] font-mono font-bold border bg-emerald-950/80 border-emerald-400/60 text-emerald-200">
                        CLIFF +8% ACC
                      </span>
                    )}
                  </div>
                  {sel.synergies?.map((syn) => (
                    <div
                      key={syn.label}
                      className={`mt-1 text-[10px] font-mono ${syn.active ? 'font-bold text-[#9ec278]' : 'text-[#7d7868]'}`}
                    >
                      {syn.active ? 'Synergy active' : 'Pairs with'} · {syn.label}
                    </div>
                  ))}
                </div>
                <button
                  onClick={() => engineRef.current?.clearSelection()}
                  className="p-1 text-[#9a927d] hover:text-white cursor-pointer"
                  aria-label="Close inspector"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div
                key={`${sel.id}-${sel.topTier}-${sel.bottomTier}-${sel.isTier6 ? 'apex' : 'std'}-${sel.gunslingerWeapon ?? ''}`}
                className="inspector-update-flash short:flex short:flex-col"
              >
                {(sel.topTier > 0 || sel.bottomTier > 0) && (
                  <div className="upgrade-banner-flash pointer-events-none mb-2 px-2.5 py-1 rounded-[2px] bg-red-950/60 border border-red-500/50 flex items-center justify-between text-[10px] font-mono font-bold text-red-200">
                    <span>
                      {sel.isOnePath || sel.branchState === 'linear'
                        ? sel.type === 'strike_team'
                          ? `UPGRADED · LV ${Math.min(sel.topTier + 1, 6)} / 6`
                          : sel.type === 'hideout'
                          ? `UPGRADED · LV ${Math.min(sel.topTier + 1, 5)} / 5`
                          : `UPGRADED · LV ${Math.min(sel.topTier, sel.maxTier ?? 5)} / ${sel.maxTier ?? 5}`
                        : sel.branchState
                        ? `UPGRADED · LV ${Math.min(Math.max(sel.topTier, sel.bottomTier), 5)} / 5`
                        : `UPGRADED · ${sel.topTier}-${sel.bottomTier}`}
                    </span>
                    <span className="text-emerald-300">READY</span>
                  </div>
                )}
              {/* High-contrast tactical stat cards (hide DAMAGE / FIRE RATE on pure spawner buildings) */}
              {sel.type === 'vanguard_assault_squad' ||
              sel.type === 'strike_team' ||
              sel.type === 'scrapyard' ||
              sel.type === 'droid_station' ||
              sel.type === 'first_responders' ? (
                <div className="grid grid-cols-3 gap-1.5 py-2 border-y border-slate-700 text-center tabular-nums mb-3">
                  <div className="rounded-[2px] bg-slate-800/95 border border-slate-600/80 py-1.5 px-1">
                    <div className="text-[9px] font-mono uppercase tracking-wider text-slate-400">Slots</div>
                    <div className="text-xs font-mono font-bold text-cyan-300">
                      {sel.spawnerSlots?.length ?? 1}
                    </div>
                  </div>
                  <div className="rounded-[2px] bg-slate-800/95 border border-slate-600/80 py-1.5 px-1">
                    <div className="text-[9px] font-mono uppercase tracking-wider text-slate-400">Active</div>
                    <div className="text-xs font-mono font-bold text-emerald-300">
                      {(sel.spawnerSlots ?? []).reduce((sum, s) => sum + s.alive, 0)} /{' '}
                      {(sel.spawnerSlots ?? []).reduce((sum, s) => sum + s.maxAlive, 0)}
                    </div>
                  </div>
                  <div className="rounded-[2px] bg-slate-800/95 border border-slate-600/80 py-1.5 px-1">
                    <div className="text-[9px] font-mono uppercase tracking-wider text-slate-400">Kills</div>
                    <div className="text-xs font-mono font-bold text-amber-300">{sel.kills}</div>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-5 gap-1 py-2 border-y border-slate-700 text-center tabular-nums mb-3">
                  <div className="rounded-[2px] bg-slate-800/95 border border-slate-600/80 py-1.5 px-1">
                    <div className="text-[9px] font-mono uppercase tracking-wider text-slate-400">Dmg</div>
                    <div className="text-xs font-mono font-bold text-white">{sel.damage}</div>
                  </div>
                  <div className="rounded-[2px] bg-slate-800/95 border border-slate-600/80 py-1.5 px-1">
                    <div className="text-[9px] font-mono uppercase tracking-wider text-slate-400">
                      {sel.type === 'headhunter' ? 'Swing' : 'ROF'}
                    </div>
                    <div className="text-xs font-mono font-bold text-cyan-300">
                      {sel.fireRate.toFixed(1)}/s
                    </div>
                  </div>
                  <div className="rounded-[2px] bg-slate-800/95 border border-slate-600/80 py-1.5 px-1">
                    <div className="text-[9px] font-mono uppercase tracking-wider text-slate-400">Range</div>
                    <div className="text-xs font-mono font-bold text-emerald-300">{sel.range.toFixed(1)}</div>
                  </div>
                  <div className="rounded-[2px] bg-slate-800/95 border border-slate-600/80 py-1.5 px-1">
                    <div className="text-[9px] font-mono uppercase tracking-wider text-slate-400">Acc</div>
                    <div className="text-xs font-mono font-bold text-sky-300">{sel.accuracy ?? 100}%</div>
                  </div>
                  <div className="rounded-[2px] bg-slate-800/95 border border-slate-600/80 py-1.5 px-1">
                    <div className="text-[9px] font-mono uppercase tracking-wider text-slate-400">Kills</div>
                    <div className="text-xs font-mono font-bold text-amber-300">{sel.kills}</div>
                  </div>
                </div>
              )}

              {/* Clickable 3-Button Tactical Stance Selector (STAND / CROUCH / PRONE) */}
              {sel.canStance && (
                <div className="mb-3 p-2 rounded-[2px] bg-slate-900/85 border border-slate-700/90">
                  <div className="flex items-center justify-between text-[9px] font-mono uppercase tracking-wider text-slate-400 mb-1.5">
                    <span>Tactical Stance</span>
                    <span className={sel.stanceReady ? 'text-emerald-300' : 'text-amber-300'}>
                      {sel.stanceReady ? 'LOCKED IN' : 'TRANSITIONING'}
                    </span>
                  </div>
                  <div className="grid grid-cols-3 gap-1">
                    {(['stand', 'crouch', 'prone'] as TacticalStance[]).map((st) => {
                      const active = (sel.stance ?? 'stand') === st;
                      const locked = st === 'prone' && !sel.canProne;
                      const bonus =
                        st === 'stand'
                          ? '+20% Turn'
                          : st === 'crouch'
                          ? '+10% Acc · +12% ROF'
                          : '+22% Acc · +15% Rng';
                      return (
                        <button
                          key={st}
                          type="button"
                          disabled={locked}
                          onClick={() => engineRef.current?.setTowerStance(sel.id, st)}
                          className={`px-1.5 py-1.5 rounded-[2px] border text-center transition-colors ${
                            locked
                              ? 'bg-slate-950/60 border-slate-800 text-slate-600 cursor-not-allowed'
                              : active
                              ? 'bg-amber-400/20 border-amber-400 text-amber-200 cursor-pointer'
                              : 'bg-slate-800 border-slate-600 text-slate-300 hover:border-amber-300/60 cursor-pointer'
                          }`}
                        >
                          <div className="text-[10px] font-mono font-bold uppercase">
                            {locked ? 'NO PRONE' : st}
                          </div>
                          <div className="text-[8px] font-mono text-slate-400 truncate mt-0.5">
                            {locked ? 'Locked' : bonus}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                  <div className="mt-1.5 flex items-center justify-between border-t border-slate-700/70 pt-1 font-mono text-[9px]">
                    <span className="text-slate-400">Active Effect</span>
                    <span className="font-semibold text-amber-200">
                      {(sel.stance ?? 'stand') === 'stand'
                        ? '+20% Turn Speed'
                        : (sel.stance ?? 'stand') === 'crouch'
                        ? '+10% Acc · +12% ROF · -25% Stun'
                        : sel.stanceReady
                        ? '+22% Acc · +15% Rng · +15% Crit'
                        : 'Settling Bipod...'}
                    </span>
                  </div>
                </div>
              )}

              {/* Elite / Expert / Nightmare Structure HP Bar */}
              {(snap.difficulty === 'elite' || snap.difficulty === 'expert' || snap.difficulty === 'nightmare') && !snap.isSandbox && sel.maxHp && sel.maxHp > 0 && (
                <div className="mb-3">
                  <div className="flex items-center justify-between text-[11px] mb-1 tabular-nums">
                    <span className="inline-flex items-center gap-1 text-[#9a927d]">
                      <Heart className="w-3 h-3 text-[#d96963]" />
                      Structure HP
                    </span>
                    <span
                      className={`font-mono font-semibold ${
                        sel.killImmune
                          ? 'text-[#f0ad42]'
                          : (sel.hp ?? sel.maxHp) / sel.maxHp > 0.55
                          ? 'text-[#9ec278]'
                          : (sel.hp ?? sel.maxHp) / sel.maxHp > 0.28
                          ? 'text-[#f0ad42]'
                          : 'text-[#d96963]'
                      }`}
                    >
                      {sel.killImmune ? 'IMMUNE' : `${Math.max(0, sel.hp ?? sel.maxHp)} / ${sel.maxHp}`}
                    </span>
                  </div>
                  <div className="w-full h-1.5 bg-[#282f28] rounded-sm overflow-hidden">
                    <div
                      className={`h-full transition-all duration-150 ${
                        sel.killImmune
                          ? 'bg-gradient-to-r from-amber-400 to-rose-400'
                          : (sel.hp ?? sel.maxHp) / sel.maxHp > 0.55
                          ? 'bg-[#5f7d43]'
                          : (sel.hp ?? sel.maxHp) / sel.maxHp > 0.28
                          ? 'bg-[#d99026]'
                          : 'bg-[#9e2a24]'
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

              {/* Weapon Ammo Slot: MELEE badge, Unlimited Energy (∞), or Live Magazine / Reload Bar */}
              {sel.isMelee || sel.type === 'headhunter' ? (
                <div className="mb-3 p-2 rounded-[2px] bg-slate-800/90 border border-slate-600/80 flex items-center justify-between text-[11px] font-mono">
                  <span className="text-slate-300 uppercase font-semibold">Weapon</span>
                  <span className="px-2 py-0.5 rounded-[2px] bg-violet-950/90 border border-violet-400/70 text-violet-200 font-bold tracking-wider">
                    MELEE
                  </span>
                </div>
              ) : sel.unlimitedAmmo || sel.type === 'cobalt_9' ? (
                <div className="mb-3 p-2 rounded-[2px] bg-slate-800/90 border border-slate-600/80 flex items-center justify-between text-[11px] font-mono">
                  <span className="text-slate-300 uppercase font-semibold">Ammo</span>
                  <span className="px-2 py-0.5 rounded-[2px] bg-sky-950/90 border border-sky-400/70 text-sky-200 font-bold tracking-wider">
                    ∞ UNLIMITED
                  </span>
                </div>
              ) : sel.maxAmmo > 0 ? (
                <div className="mb-3 p-2 rounded-[2px] bg-slate-800/90 border border-slate-600/80">
                  <div className="flex items-center justify-between text-[11px] font-mono mb-1 tabular-nums">
                    <span className="text-slate-300 uppercase font-semibold">
                      {sel.type === 'gunboat' && sel.bottomTier >= 3
                        ? sel.reloading
                          ? 'Refueling'
                          : 'Fuel'
                        : sel.type === 'sonic_soldier' || sel.type === 'harvester'
                        ? sel.reloading
                          ? 'Recharging'
                          : 'Charge'
                        : sel.reloading
                        ? 'Reloading'
                        : 'Ammo'}
                    </span>
                    <span className={sel.reloading ? 'font-bold text-amber-300' : 'font-bold text-emerald-300'}>
                      {sel.reloading
                        ? `${Math.round(sel.reloadProgress * 100)}%`
                        : `${sel.ammo} / ${sel.maxAmmo}`}
                    </span>
                  </div>
                  <div className="w-full h-2 bg-slate-950 rounded-[2px] overflow-hidden border border-slate-700">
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
              ) : null}

              {/* Vanguard Mech Manual Pilot Mode & Variant Signature Controls */}
              {sel.type === 'vanguard_mech' && (
                <div className="mb-3 space-y-2">
                  {sel.mechAirlifting && (
                    <div className="px-2.5 py-1.5 rounded-[2px] border border-amber-400/60 bg-amber-950/50 text-amber-200 font-mono text-[10px] font-bold uppercase tracking-wider text-center animate-pulse">
                      CARGO AIRLIFT IN PROGRESS · UPGRADES LOCKED
                    </div>
                  )}
                  {snap.mechPilot?.towerId === sel.id ? (
                    <button
                      onClick={() => engineRef.current?.exitMechPilotMode()}
                      className="w-full min-h-[38px] py-2 px-3 rounded-[2px] bg-[#9e2a24]/85 hover:bg-[#b5332c] border border-[#f0b4b0]/50 text-white font-stencil text-xs font-bold tracking-[0.12em] uppercase cursor-pointer transition-colors"
                    >
                      [EXIT PILOT MODE]
                    </button>
                  ) : (
                    <button
                      disabled={!!sel.mechAirlifting}
                      onClick={() => engineRef.current?.enterMechPilotMode(sel.id)}
                      className={`w-full min-h-[38px] py-2 px-3 rounded-[2px] border font-stencil text-xs font-bold tracking-[0.12em] uppercase transition-colors ${
                        sel.mechAirlifting
                          ? 'bg-slate-900/70 border-slate-700 text-slate-500 cursor-not-allowed'
                          : 'bg-[#0e3f52] hover:bg-[#14556e] border-[#38bdf8]/70 text-[#e0f2fe] cursor-pointer'
                      }`}
                    >
                      [ENTER PILOT MODE]
                    </button>
                  )}

                  {/* Variant Signature Active Abilities */}
                  {(sel.mechVariant ?? 'default') === 'default' && (
                    <button
                      disabled={!!sel.mechAirlifting || !sel.mechShieldBashReady}
                      onClick={() => engineRef.current?.fireMechShieldBash(sel.id)}
                      className={`w-full py-2 px-3 rounded-[2px] border font-mono text-[11px] font-bold uppercase tracking-wider transition-colors ${
                        !sel.mechAirlifting && sel.mechShieldBashReady
                          ? 'border-amber-400 bg-amber-950/60 hover:bg-amber-900/70 text-amber-200 cursor-pointer'
                          : 'border-slate-700 bg-slate-900/60 text-slate-400 cursor-not-allowed'
                      }`}
                    >
                      {sel.mechShieldBashReady
                        ? 'SHIELD BASH · 500 DMG + STUN'
                        : `SHIELD BASH RECHARGING · ${(sel.mechShieldBashCooldown ?? 0).toFixed(1)}s`}
                    </button>
                  )}

                  {sel.mechVariant === 'titan' && (
                    <div className="grid grid-cols-2 gap-1.5 font-mono text-[10px] font-bold uppercase">
                      <button
                        disabled={!!sel.mechAirlifting || !sel.mechPodLReady}
                        onClick={() => engineRef.current?.fireTitanPodSalvo(sel.id, 'left')}
                        className={`py-2 px-2 rounded-[2px] border transition-colors ${
                          !sel.mechAirlifting && sel.mechPodLReady
                            ? 'border-sky-400 bg-sky-950/60 hover:bg-sky-900/70 text-sky-200 cursor-pointer'
                            : 'border-slate-700 bg-slate-900/60 text-slate-400 cursor-not-allowed'
                        }`}
                      >
                        {sel.mechPodLReady ? 'POD L · READY' : `POD L · ${(sel.mechPodLCooldown ?? 0).toFixed(1)}s`}
                      </button>
                      <button
                        disabled={!!sel.mechAirlifting || !sel.mechPodRReady}
                        onClick={() => engineRef.current?.fireTitanPodSalvo(sel.id, 'right')}
                        className={`py-2 px-2 rounded-[2px] border transition-colors ${
                          !sel.mechAirlifting && sel.mechPodRReady
                            ? 'border-sky-400 bg-sky-950/60 hover:bg-sky-900/70 text-sky-200 cursor-pointer'
                            : 'border-slate-700 bg-slate-900/60 text-slate-400 cursor-not-allowed'
                        }`}
                      >
                        {sel.mechPodRReady ? 'POD R · READY' : `POD R · ${(sel.mechPodRCooldown ?? 0).toFixed(1)}s`}
                      </button>
                    </div>
                  )}

                  {sel.mechVariant === 'rail_mech' && (
                    <button
                      disabled={!!sel.mechAirlifting || !!sel.mechLockingOn}
                      onClick={() => engineRef.current?.startMechLockOnSalvo(sel.id)}
                      className={`w-full py-2 px-3 rounded-[2px] border font-mono text-[11px] font-bold uppercase tracking-wider transition-colors ${
                        sel.mechLockingOn
                          ? 'border-emerald-300 bg-emerald-950/70 text-emerald-200 animate-pulse cursor-wait'
                          : !sel.mechAirlifting
                          ? 'border-emerald-400 bg-emerald-950/50 hover:bg-emerald-900/60 text-emerald-200 cursor-pointer'
                          : 'border-slate-700 bg-slate-900/60 text-slate-400 cursor-not-allowed'
                      }`}
                    >
                      {sel.mechLockingOn
                        ? 'LOCKING TARGETS... (KNEELING)'
                        : 'HOMING SALVO · ∞ PIERCE RAIL'}
                    </button>
                  )}
                </div>
              )}

              {/* Engineer Sentry / Repair Drone / Thermite Status */}
              {sel.type === 'engineer' && (sel.topTier >= 3 || sel.bottomTier >= 3) && (
                <div className="mb-3 space-y-1 text-xs tabular-nums">
                  {(sel.maxSentries ?? 0) > 0 && (
                    <>
                      <div className="flex justify-between">
                        <span className="text-[#9a927d]">Active Sentries</span>
                        <span className="font-mono text-yellow-300">
                          {sel.activeSentries ?? 0} / {sel.maxSentries}
                        </span>
                      </div>
                      {(sel.activeSentries ?? 0) < (sel.maxSentries ?? 0) && (
                        <div className="flex justify-between">
                          <span className="text-[#9a927d]">Next Sentry</span>
                          <span className="font-mono text-white">{(sel.sentryTimer ?? 0).toFixed(1)}s</span>
                        </div>
                      )}
                    </>
                  )}
                  {sel.hasRepairDrone && (
                    <>
                      <div className="flex justify-between">
                        <span className="text-[#9ec278]">Repair Drone</span>
                        <span className="font-mono text-[#9ec278]">Active</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-orange-300">Next Thermite</span>
                        <span className="font-mono text-orange-300">{(sel.thermiteTimer ?? 0).toFixed(1)}s</span>
                      </div>
                    </>
                  )}
                  {(sel.reloadAuraBonus ?? 0) > 0 && (
                    <div className="flex justify-between">
                      <span className="text-[#b6c9b4]">Reload Aura</span>
                      <span className="font-mono text-[#b6c9b4]">+{Math.round((sel.reloadAuraBonus ?? 0) * 100)}%</span>
                    </div>
                  )}
                </div>
              )}
              {sel.type === 'engineer' && sel.hasTeslaDome && (
                <div className="mb-3 px-2.5 py-1.5 rounded bg-[#23261d]/60 border border-[#9a8458]/50 flex items-center justify-between text-xs">
                  <span className="inline-flex items-center gap-1.5 font-mono font-semibold text-[#c2ac7c]">
                    <Zap className="w-3.5 h-3.5 text-[#c2ac7c]" />
                    TESLA DOME
                  </span>
                  <span className="font-mono text-[10px] text-[#ede7d5]">-35% DMG · +30% Arc</span>
                </div>
              )}

              {/* AA Gunner Anti-Air, Self-Repairs & Radar Aura Readout */}
              {sel.type === 'aa_gunner' && (
                <div className="mb-3 space-y-1 text-xs tabular-nums">
                  <div className="flex justify-between">
                    <span className="text-[#9a927d]">Air Priority</span>
                    <span className="font-mono text-[#b6c9b4]">
                      {sel.topTier >= 5 ? '2.5x' : sel.topTier >= 4 ? '2.3x' : sel.topTier >= 3 ? '2.1x' : sel.bottomTier >= 5 ? '1.85x' : sel.bottomTier >= 4 ? '1.75x' : sel.bottomTier >= 3 ? '1.65x' : '1.5x'} vs Flying
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#9a927d]">Self-Repairs</span>
                    <span
                      className={`font-mono font-semibold ${
                        (sel.aaSelfRepairsLeft ?? 0) > 0 ? 'text-sky-300' : 'text-rose-400'
                      }`}
                    >
                      {sel.aaSelfRepairsLeft ?? 0}/{sel.aaSelfRepairsMax ?? 3}
                    </span>
                  </div>
                  {(sel.radarAuraRadius ?? 0) > 0 && (
                    <div className="flex justify-between">
                      <span className="text-[#b6c9b4]">Radar Aura ({sel.radarAuraRadius?.toFixed(1)})</span>
                      <span className="font-mono text-[#b6c9b4]">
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
                    <span className="text-[#9a927d]">Active Weapon</span>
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
                      <div className="text-[10px] font-mono uppercase tracking-wider text-[#7d7868] mb-1">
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
                              className={`min-h-[38px] px-2 py-1.5 rounded border text-[11px] font-semibold transition-colors cursor-pointer truncate ${
                                active
                                  ? 'bg-orange-500/25 border-orange-400 text-orange-100'
                                  : 'bg-[#161a15] border-[#4c564e] text-[#9a927d] hover:text-[#ede7d5] hover:border-[#7d7762]'
                              }`}
                            >
                              {label}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                  {(sel.topTier >= 3 || sel.isTier6) ? (
                    <>
                      <div className="flex justify-between">
                        <span className="text-[#9a927d]">High Noon Draw</span>
                        <span className={`font-mono ${sel.highNoonReady ? 'text-[#f0ad42]' : 'text-[#9a927d]'}`}>
                          {sel.highNoonReady ? 'READY' : 'Active'}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-[#9a927d]">Bounty Cash</span>
                        <span className="font-mono text-[#9ec278]">+${sel.bountyCashBonus ?? 0}/kill</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-[#9a927d]">Mark Bonus</span>
                        <span className="font-mono text-[#d96963]">
                          +{Math.round((sel.bountyMarkBonus ?? 0) * 100)}%
                          {(sel.bountyMarkTimer ?? 0) > 0 ? ` (${(sel.bountyMarkTimer ?? 0).toFixed(1)}s)` : ''}
                        </span>
                      </div>
                    </>
                  ) : (
                    <div className="text-[10px] font-mono text-[#9a927d]">
                      Bounty unlocks at Lv. 3 (50% efficiency). All 3 weapons unlocked at Lv. 0.
                    </div>
                  )}
                </div>
              )}

              {/* Assassin Cloak, Stealth Bonus & 100% Loyal Operative Readout */}
              {sel.type === 'assassin' && (
                <div className="mb-3 space-y-1 text-xs tabular-nums">
                  {sel.isCloaked && (
                    <div className="flex items-center justify-between px-2 py-1 rounded bg-[#7c6848]/15 border border-[#8a7654]/40 text-[#d4be94] mb-1">
                      <span className="flex items-center gap-1.5 font-semibold text-[11px]">
                        <EyeOff className="w-3.5 h-3.5 text-[#d4be94]" />
                        {sel.assassinApprenticeActive ? 'Permanent Cloak & Hidden' : 'Cloaked'}
                      </span>
                      <span className="font-mono text-[10px] text-[#d4be94]">Untargetable</span>
                    </div>
                  )}
                  {sel.assassinApprenticeActive && (
                    <div className="flex items-center justify-between px-2 py-1 rounded bg-[#7c6848]/15 border border-[#8a7654]/40 text-[#d4be94] mb-1">
                      <span className="font-semibold text-[11px]">Shadow Apprentice</span>
                      <span className="font-mono text-[10px] text-[#d4be94]">
                        {sel.assassinApprenticePath ?? '0-0'} Mirror · {sel.assassinApprenticeDmgPct ?? 55}% DMG
                      </span>
                    </div>
                  )}
                  {(sel.stealthBonusPct ?? 0) > 0 && (
                    <div className="flex justify-between">
                      <span className="text-[#9a927d]">Stealth Bonus</span>
                      <span className="font-mono text-[#d4be94]">+{sel.stealthBonusPct}%</span>
                    </div>
                  )}
                  {(sel.critChancePct ?? 0) > 0 && (
                    <div className="flex justify-between">
                      <span className="text-[#9a927d]">Crit Chance</span>
                      <span className="font-mono text-[#f0ad42]">{sel.critChancePct}%</span>
                    </div>
                  )}
                  {(sel.topTier >= 5 || sel.isTier6) && (
                    <div className="flex justify-between">
                      <span className="text-[#9a927d]">Sniper Ammo</span>
                      <span className="font-mono text-orange-300">Explosive AoE</span>
                    </div>
                  )}
                  {((sel.maxAssRifle ?? 0) > 0 || (sel.maxAssSniper ?? 0) > 0 || (sel.maxAssBlade ?? 0) > 0) && (
                    <div className="pt-1 mt-1 border-t border-[#343b35]/80 space-y-1">
                      <div className="flex items-center justify-between text-[10px] font-mono text-[#9ec278]">
                        <span className="flex items-center gap-1">
                          <ShieldCheck className="w-3 h-3" />
                          100% Loyal Squad
                        </span>
                        <span className="text-[#7d7868]">No Betrayal</span>
                      </div>
                      {(sel.maxAssRifle ?? 0) > 0 && (
                        <div className="flex justify-between">
                          <span className="text-[#9a927d]">Stealth Rifle</span>
                          <span className="font-mono text-[#d4be94]">
                            {sel.aliveAssRifle ?? 0} / {sel.maxAssRifle}
                          </span>
                        </div>
                      )}
                      {(sel.maxAssSniper ?? 0) > 0 && (
                        <div className="flex justify-between">
                          <span className="text-[#9a927d]">Stealth Sniper</span>
                          <span className="font-mono text-[#c2ac7c]">
                            {sel.aliveAssSniper ?? 0} / {sel.maxAssSniper}
                          </span>
                        </div>
                      )}
                      {(sel.maxAssBlade ?? 0) > 0 && (
                        <div className="flex justify-between">
                          <span className="text-[#9a927d]">Knife & Pistol</span>
                          <span className="font-mono text-[#d4be94]">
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
                    <span className="text-[#9a927d]">Reload Aura</span>
                    <span className="font-mono text-[#b6c9b4]">
                      +{Math.round((sel.reloadAuraBonus ?? 0) * 100)}%
                    </span>
                  </div>
                  {(sel.fireRateAuraBonus ?? 0) > 0 && (
                    <div className="flex justify-between">
                      <span className="text-[#9a927d]">Fire Rate Aura</span>
                      <span className="font-mono text-[#f0ad42]">
                        +{Math.round((sel.fireRateAuraBonus ?? 0) * 100)}%
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span className="text-[#9a927d]">Morale Shield</span>
                    <span className="font-mono text-[#9ec278]">
                      {(sel.moraleBetrayalReduction ?? 0) >= 1
                        ? '100% Immune'
                        : `-${Math.round((sel.moraleBetrayalReduction ?? 0) * 100)}% Risk`}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#9a927d]">Field Repair</span>
                    <span className="font-mono text-[#bfd9a0]">
                      +{sel.repairPerTick ?? 0} HP / {sel.spawnInterval.toFixed(1)}s
                    </span>
                  </div>
                  {(sel.hpAuraBonus ?? 0) > 0 && (
                    <div className="flex justify-between">
                      <span className="text-[#9a927d]">Tower HP Aura</span>
                      <span className="font-mono text-[#d4be94]">
                        +{Math.round((sel.hpAuraBonus ?? 0) * 100)}%
                        {(sel.dmgReductionAura ?? 0) > 0
                          ? ` · -${Math.round((sel.dmgReductionAura ?? 0) * 100)}% Dmg`
                          : ''}
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span className="text-[#9a927d]">Wave Cash Payout</span>
                    <span
                      className={`font-mono font-semibold ${
                        (sel.supplyCashPerWave ?? 0) > 0 ? 'text-[#9ec278]' : 'text-[#7d7868]'
                      }`}
                    >
                      {(sel.supplyCashPerWave ?? 0) > 0
                        ? `+$${sel.supplyCashPerWave?.toLocaleString()} / wave`
                        : '$0 / wave'}
                    </span>
                  </div>
                  {sel.topTier >= 4 && (
                    <div className="flex justify-between">
                      <span className="text-[#9a927d]">Rocket Pod</span>
                      <span className={`font-mono ${sel.rocketReady ? 'text-orange-300' : 'text-[#7d7868]'}`}>
                        {sel.rocketReady ? 'READY' : 'Cycling'}
                      </span>
                    </div>
                  )}
                  {(sel.bottomTier >= 4 || sel.isTier6) && (
                    <div className="flex justify-between">
                      <span className="text-[#9a927d]">Defense Flares</span>
                      <span className={`font-mono ${sel.flareReady ? 'text-orange-300' : 'text-[#7d7868]'}`}>
                        {sel.flareReady ? 'ARMED' : 'Recharging'}
                      </span>
                    </div>
                  )}
                </div>
              )}

              {/* JTAC Air-Support Readout */}
              {sel.type === 'jtac' && (
                <div className="mb-3 space-y-1 text-xs tabular-nums">
                  <div className="flex justify-between">
                    <span className="text-[#9a927d]">Air Support</span>
                    <span className="font-mono text-[#c2ac7c]">
                      {sel.topTier >= 5
                        ? 'AC-130 & VTOL + A-10'
                        : sel.topTier >= 4
                        ? 'Heavy A-10 / F-16'
                        : sel.topTier >= 2
                        ? 'F-16 Precision Bombs'
                        : 'A-10 Strafe Link'}
                    </span>
                  </div>
                  {(sel.strikeCooldown ?? 0) > 0 && (
                    <div className="flex justify-between">
                      <span className="text-[#9a927d]">Tactical Strike CD</span>
                      <span className="font-mono text-[#f0ad42]">
                        {(sel.strikeTimer ?? 0) <= 0 ? 'READY' : `${(sel.strikeTimer ?? 0).toFixed(1)}s`}
                      </span>
                    </div>
                  )}
                </div>
              )}
              {sel.type === 'supply_line' && (
                <div className="mb-3 p-2.5 rounded-[2px] bg-[#161a15] border border-emerald-500/40 space-y-1 text-xs tabular-nums">
                  <div className="text-[10px] font-mono uppercase tracking-wider text-emerald-300 font-bold">
                    Cargo Plane Airdrop
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#9a927d]">Wave-End Airdrop</span>
                    <span className="font-mono text-emerald-300">+${(sel.supplyLineCash ?? 250).toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#9a927d]">Reload / Fire Buff</span>
                    <span className="font-mono text-amber-300">+{sel.supplyLineBuffPct ?? 0}%</span>
                  </div>
                </div>
              )}
              {sel.type === 'jtac' && (
                <div className="mb-3 p-2.5 rounded-[2px] bg-[#161a15] border border-[#4c564e] space-y-2">
                  <div className="text-[10px] font-mono uppercase tracking-wider text-[#f0ad42] font-bold">
                    JTAC Air Support · Manual Control
                  </div>
                  <button
                    onClick={() => {
                      engineRef.current?.playRadioSquelch();
                      setOpenTablet(openTablet === 'jtac' ? null : 'jtac');
                    }}
                    className="w-full min-h-[38px] py-2 rounded border border-[#c2ac7c] bg-[#2a271c] hover:bg-[#3a3423] text-[#f0ad42] font-mono text-[11px] font-bold uppercase tracking-wider cursor-pointer"
                  >
                    {openTablet === 'jtac' ? 'CLOSE TACTICAL TABLET' : '[OPEN TACTICAL TABLET]'}
                  </button>
                  {sel.jtacTaskingActive && (
                    <div className="text-[10px] font-mono text-orange-300 text-center">
                      Click the 3D map to designate strike / loiter waypoint...
                    </div>
                  )}
                </div>
              )}

              {/* Drone Operator Command Readout */}
              {sel.type === 'drone_operator' && (
                <div className="mb-3 space-y-1 text-xs tabular-nums">
                  <div className="flex justify-between">
                    <span className="text-[#9a927d]">Active Drones</span>
                    <span className="font-mono text-[#b6c9b4]">{sel.activeDrones ?? 1}</span>
                  </div>
                  {(sel.fpvCooldown ?? 0) > 0 && (
                    <div className="flex justify-between">
                      <span className="text-[#9a927d]">Next FPV Launch</span>
                      <span className="font-mono text-[#f0ad42]">
                        {(sel.fpvTimer ?? 0).toFixed(1)}s
                      </span>
                    </div>
                  )}
                  {sel.gunshipActive && (
                    <div className="flex justify-between">
                      <span className="text-[#9a927d]">Gunship</span>
                      <span className="font-mono text-[#9ec278]">
                        {sel.isTier6 || sel.topTier >= 5 ? 'Reaper Online' : 'Quad Gunship'}
                      </span>
                    </div>
                  )}
                  {(sel.droneAuraRadius ?? 0) > 0 && (
                    <div className="flex justify-between">
                      <span className="text-[#9a927d]">Hidden Aura</span>
                      <span className="font-mono text-[#c2ac7c]">
                        {sel.droneAuraRadius?.toFixed(1)}m
                      </span>
                    </div>
                  )}
                  {(sel.droneTagBonusPct ?? 0) > 0 && (
                    <div className="flex justify-between">
                      <span className="text-[#9a927d]">Thermal Mark</span>
                      <span className="font-mono text-orange-300">
                        +{sel.droneTagBonusPct}% Dmg
                      </span>
                    </div>
                  )}
                </div>
              )}
              {sel.type === 'drone_operator' && (
                <div className="mb-3 p-2.5 rounded-[2px] bg-[#161a15] border border-[#4c564e] space-y-1.5">
                  <div className="text-[10px] font-mono uppercase tracking-wider text-sky-300 font-bold">
                    Drone Operator · Tactical Link
                  </div>
                  <button
                    onClick={() => {
                      engineRef.current?.playRadioSquelch();
                      setOpenTablet(openTablet === 'drone' ? null : 'drone');
                    }}
                    className="w-full min-h-[38px] py-2 rounded border border-sky-400/70 bg-sky-950/50 hover:bg-sky-900/60 text-sky-200 font-mono text-[11px] font-bold uppercase tracking-wider cursor-pointer"
                  >
                    {openTablet === 'drone' ? 'CLOSE TACTICAL TABLET' : '[OPEN TACTICAL TABLET]'}
                  </button>
                  {sel.droneTaskingActive && (
                    <div className="text-[10px] font-mono text-sky-300 text-center">
                      Click the 3D map to place drone orbit waypoint...
                    </div>
                  )}
                </div>
              )}

              {/* Submerged Offline Warning / Supply Truck Floating Deck Badge */}
              {sel.submerged && (
                <div className="mb-3 px-2.5 py-1.5 rounded bg-[#23261d]/60 border border-[#9a8458]/60 flex items-center gap-2 text-xs text-[#c2ac7c] font-semibold">
                  <Waves className="w-3.5 h-3.5 text-[#c2ac7c] shrink-0" />
                  {sel.type === 'hideout' ||
                  sel.type === 'vanguard_assault_squad' ||
                  sel.type === 'scrapyard' ||
                  sel.type === 'strike_team'
                    ? 'Submerged — Spawners Offline'
                    : 'Submerged — Offline (Use Cliffs or Supply Truck Deck)'}
                </div>
              )}
              {snap.isSubmerged && sel.type === 'supply_truck' && !sel.submerged && (
                <div className="mb-3 px-2.5 py-1.5 rounded bg-[#1e2618]/60 border border-[#7c9e59]/60 flex items-center gap-2 text-xs text-[#bfd9a0] font-semibold">
                  <Truck className="w-3.5 h-3.5 text-[#9ec278] shrink-0" />
                  Floating Land Deck Active (Place non-spawner towers here)
                </div>
              )}

              {/* Active Armory Mod Readout (Cobalt-9 / Starbreaker / Shotgunner / Vanguard Mech) */}
              {(sel.type === 'cobalt_9' || sel.type === 'starbreaker' || sel.type === 'shotgunner' || sel.type === 'vanguard_mech') && sel.modLabel && (
                <div className="mb-2 flex items-center justify-between px-2.5 py-1 border border-sky-500/40 bg-sky-950/35 text-[10px] font-mono">
                  <span className="text-sky-300 uppercase tracking-wider">ARMORY MOD</span>
                  <span className="font-bold text-white uppercase">{sel.modLabel}</span>
                </div>
              )}

              {/* COBALT-9 Adaptive Dual-Mode Readout */}
              {sel.type === 'cobalt_9' && (
                <div className="mb-3 space-y-1 text-xs tabular-nums">
                  <div className="flex items-center justify-between">
                    <span className="text-[#9a927d]">Active Mode</span>
                    <span
                      className={`font-mono font-semibold ${
                        sel.cobaltMode === 'railgun' ? 'text-[#b6c9b4]' : 'text-[#f0ad42]'
                      }`}
                    >
                      {sel.cobaltMode === 'railgun' ? 'RAILGUN (ARMOR PIERCE)' : 'MINIGUN / ASSAULT'}
                    </span>
                  </div>
                  <div className="text-[10px] text-[#9a927d] leading-snug">
                    {(sel.cobaltSwapTimer ?? 0) > 0 ? (
                      <span className="font-mono font-semibold text-[#f0ad42] uppercase">
                        Swapping weapon... {(sel.cobaltSwapTimer ?? 0).toFixed(1)}s
                      </span>
                    ) : (
                      'Unlimited energy railgun · Auto-shifts mode against armored or radioactive enemies.'
                    )}
                  </div>
                </div>
              )}

              {/* Headhunter Cryo-Void Executioner Readout */}
              {sel.type === 'headhunter' && (
                <div className="mb-3 space-y-1.5 text-xs tabular-nums">
                  <div className="flex flex-wrap gap-1 mb-1">
                    <span className="px-1.5 py-0.5 rounded-[2px] border border-cyan-400/70 bg-cyan-950/80 text-[9.5px] font-mono font-bold text-cyan-200">
                      2× ARMOR/SHIELD/BIO
                    </span>
                    <span className="px-1.5 py-0.5 rounded-[2px] border border-rose-400/70 bg-rose-950/80 text-[9.5px] font-mono font-bold text-rose-200">
                      5TH CRIT (4×)
                    </span>
                    {sel.headhunterSlowAura && (
                      <span className="px-1.5 py-0.5 rounded-[2px] border border-sky-400/70 bg-sky-950/80 text-[9.5px] font-mono font-bold text-sky-200">
                        25% BOSS SLOW AURA
                      </span>
                    )}
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[#9a927d]">Crit Swing (5th)</span>
                    <span className="font-mono font-semibold text-[#c2ac7c]">
                      {sel.headhunterCritCount ?? 0} / 5
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[#9a927d]">Cleave Arc</span>
                    <span className="font-mono font-semibold text-[#9ec278]">Sweeping Collision · Rng 7</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[#9a927d]">Armor / Crit Peak</span>
                    <span className="font-mono font-semibold text-[#22d3ee]">
                      {(sel.damage * 2).toLocaleString()} / {(sel.damage * 4).toLocaleString()} DMG
                    </span>
                  </div>
                  {sel.headhunterSlowAura && (
                    <div className="flex items-center justify-between">
                      <span className="text-[#9a927d]">Apex Slow Aura</span>
                      <span className="font-mono font-semibold text-sky-300">
                        {sel.headhunterSlowPercent ?? 25}% (Incl. Bosses)
                      </span>
                    </div>
                  )}
                </div>
              )}

              {/* Leviathan Hydro-Lance Mode Switcher & Tidal Judgement [F] */}
              {sel.type === 'leviathan' && (
                <div className="mb-3 space-y-1.5 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-[#9a927d]">Hydro-Lance Mode</span>
                    <span className="font-mono font-semibold uppercase text-sky-300">
                      {sel.tidalJudgementActive
                        ? 'TIDAL JUDGEMENT'
                        : (sel.leviathanMode ?? 'pressure_shards').replace(/_/g, ' ')}
                    </span>
                  </div>
                  <div className="grid grid-cols-3 gap-1">
                    {([
                      {
                        id: 'pressure_shards',
                        label: 'Shards',
                        unlocked: !!sel.leviathanShardsUnlocked,
                        lockHint: 'LV 3',
                        cls: 'bg-sky-500/30 border-sky-400 text-sky-100',
                      },
                      {
                        id: 'freezing_beam',
                        label: 'Freeze',
                        unlocked: !!sel.leviathanShardsUnlocked,
                        lockHint: 'LV 3',
                        cls: 'bg-cyan-500/30 border-cyan-300 text-cyan-100',
                      },
                      {
                        id: 'thermal_rupture',
                        label: 'Thermal',
                        unlocked: !!sel.leviathanThermalUnlocked,
                        lockHint: 'LV 4',
                        cls: 'bg-orange-500/30 border-orange-400 text-orange-100',
                      },
                    ] as const).map((m) => {
                      const active = (sel.leviathanMode ?? 'pressure_shards') === m.id && m.unlocked;
                      return (
                        <button
                          key={m.id}
                          disabled={!m.unlocked}
                          onClick={() => engineRef.current?.setLeviathanMode(sel.id, m.id)}
                          className={`px-1.5 py-1.5 rounded-[2px] border text-[10.5px] font-mono font-bold transition-colors ${
                            !m.unlocked
                              ? 'bg-[#0b1016]/70 border-[#283039] text-slate-500 cursor-not-allowed'
                              : active
                              ? `${m.cls} cursor-pointer`
                              : 'bg-[#0b1016] border-[#343b35] text-[#9a927d] hover:text-[#ede7d5] hover:border-[#5d685f] cursor-pointer'
                          }`}
                        >
                          {m.label}{!m.unlocked ? ` (${m.lockHint})` : ''}
                        </button>
                      );
                    })}
                  </div>
                  <div className="text-[10px] text-[#9a927d] leading-snug">
                    {sel.tidalJudgementActive
                      ? 'ALL 3 MODES MERGED: +50% Shards DMG + Frost Freeze + 25% Defense Shred!'
                      : !sel.leviathanShardsUnlocked
                      ? 'Base Hydro-Lance (+25% DMG & +20% cooling slow vs Fire enemies). Reach LV 3 to unlock modes.'
                      : (sel.leviathanMode ?? 'pressure_shards') === 'pressure_shards'
                      ? 'Pressure Shards: +50% base Hydro-Lance damage.'
                      : (sel.leviathanMode ?? 'pressure_shards') === 'freezing_beam'
                      ? 'Freezing Beam: 30% chill slow, stacks frost to freeze solid (1.2s).'
                      : 'Thermal Rupture: Superheated steam beam shreds 25% defense/armor.'}
                  </div>
                  {sel.tidalJudgementUnlocked && (
                    <button
                      disabled={!sel.tidalJudgementReady}
                      onClick={() => engineRef.current?.triggerLeviathanTidalJudgement(sel.id)}
                      className={`w-full py-1.5 rounded-[2px] border font-mono text-[11px] font-bold tracking-wider uppercase transition-colors ${
                        sel.tidalJudgementActive
                          ? 'bg-gradient-to-r from-sky-600/45 via-cyan-500/45 to-orange-500/45 border-cyan-300 text-white cursor-default'
                          : sel.tidalJudgementReady
                          ? 'bg-gradient-to-r from-sky-600/35 via-cyan-500/35 to-orange-500/35 border-sky-300 text-sky-100 hover:brightness-125 cursor-pointer'
                          : 'bg-slate-900/80 border-slate-700 text-slate-400 cursor-not-allowed'
                      }`}
                    >
                      {sel.tidalJudgementActive
                        ? `TIDAL JUDGEMENT ACTIVE · ${(sel.tidalJudgementTimer ?? 0).toFixed(1)}s`
                        : sel.tidalJudgementReady
                        ? 'TIDAL JUDGEMENT [F] · FREE'
                        : `TIDAL JUDGEMENT · ${(sel.tidalJudgementCooldown ?? 0).toFixed(1)}s CD`}
                    </button>
                  )}
                </div>
              )}

              {/* Unified Spawner Unit Slots (Clean 3-in-a-row EoE grid) */}
              {sel.spawnerSlots && sel.spawnerSlots.length > 0 && (
                <div className="mb-3 space-y-1.5">
                  <div className="flex items-center justify-between text-[10px] font-mono tracking-wider text-slate-300 uppercase">
                    <span>Spawner Slots</span>
                    <span className="text-amber-300">{sel.spawnerSlots.length} Active</span>
                  </div>
                  <div className="grid grid-cols-3 gap-1 w-full">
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
                          ? 'bg-slate-500'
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
                      const fillOpacity = slot.status === 'capped' ? 'opacity-50' : 'opacity-30';
                      return (
                        <div
                          key={slot.id}
                          className="relative h-6 min-w-0 rounded bg-slate-900/90 border border-slate-700/70 overflow-hidden"
                        >
                          <div
                            className={`absolute inset-y-0 left-0 ${barCls} ${fillOpacity} ${slot.status === 'capped' ? 'animate-pulse' : ''} transition-all duration-100`}
                            style={{ width: `${pct}%` }}
                          />
                          <div className="relative z-10 h-full px-1.5 flex items-center justify-between gap-1 text-[9.5px] font-mono font-bold leading-none tabular-nums">
                            <span className={`min-w-0 truncate ${textCls}`}>
                              {slot.label} {slot.alive}/{slot.maxAlive}
                            </span>
                            <span className="shrink-0 ml-1 text-[9.5px] text-white">
                              {slot.status === 'capped'
                                ? 'CAP'
                                : slot.status === 'paused'
                                ? 'WAIT'
                                : `${slot.timer.toFixed(1)}s`}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                    {Array.from({ length: Math.ceil(sel.spawnerSlots.length / 3) * 3 - sel.spawnerSlots.length }).map((_, i) => (
                      <div
                        key={`spawner-empty-${i}`}
                        className="h-6 rounded bg-slate-950/40 border border-slate-800/40"
                        aria-hidden="true"
                      />
                    ))}
                  </div>
                </div>
              )}

              {/* Aviation Air Wing Inspector (grid-cols-3 EoE Sortie/RTB/Reload bars + SET PATROL [G]) */}
              {isAviationTowerType(sel.type) && sel.aviation && (() => {
                const av = sel.aviation;
                const patrolTargeting = snap.patrolTargetingTowerId === sel.id;
                return (
                  <div className="mb-3 space-y-2">
                    {av.runwayBlocked && (
                      <div className="flex items-center gap-1.5 rounded-[2px] border border-red-500/80 bg-red-950/85 px-2.5 py-1.5 font-mono text-[10px] font-bold uppercase tracking-wide text-red-200">
                        <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-red-400" />
                        <span>Runway Approach Blocked — Clear Obstacles</span>
                      </div>
                    )}

                    <div className="space-y-1">
                      <div className="flex items-center justify-between text-[10px] font-mono tracking-wider text-slate-300 uppercase">
                        <span>Air Wing Slots</span>
                        <span className="text-sky-300">RTB · RELOAD</span>
                      </div>
                      <div className="grid grid-cols-3 gap-1 w-full">
                        {av.slots.map((slot) => {
                          const nationAccent =
                            slot.nation && slot.nation !== 'starter'
                              ? AIR_NATION_META[slot.nation].accent
                              : 'amber';
                          const pct =
                            slot.phase === 'locked'
                              ? 0
                              : slot.phase === 'blocked'
                              ? 100
                              : slot.phase === 'takeoff'
                              ? 100
                              : slot.maxTimer > 0
                              ? Math.max(0, Math.min(100, ((slot.maxTimer - slot.timer) / slot.maxTimer) * 100))
                              : 0;
                          const barCls =
                            slot.phase === 'locked'
                              ? 'bg-slate-700'
                              : slot.phase === 'blocked'
                              ? 'bg-red-500 animate-pulse'
                              : slot.phase === 'reloading'
                              ? 'bg-amber-400'
                              : slot.phase === 'rtb'
                              ? 'bg-orange-400'
                              : slot.phase === 'takeoff'
                              ? 'bg-cyan-400'
                              : nationAccent === 'sky'
                              ? 'bg-sky-400'
                              : nationAccent === 'crimson'
                              ? 'bg-red-400'
                              : nationAccent === 'emerald'
                              ? 'bg-emerald-400'
                              : 'bg-amber-400';
                          const textCls =
                            slot.phase === 'locked'
                              ? 'text-slate-500'
                              : slot.phase === 'blocked'
                              ? 'text-red-300'
                              : nationAccent === 'sky'
                              ? 'text-sky-300'
                              : nationAccent === 'crimson'
                              ? 'text-red-300'
                              : nationAccent === 'emerald'
                              ? 'text-emerald-300'
                              : 'text-amber-300';
                          const statusLabel =
                            slot.phase === 'locked'
                              ? sel.type === 'helicopter_base'
                                ? 'LV.5'
                                : slot.slot === 2
                                ? 'LV.1'
                                : 'LV.6'
                              : slot.phase === 'blocked'
                              ? 'BLK'
                              : slot.phase === 'takeoff'
                              ? 'T/O'
                              : slot.phase === 'rtb'
                              ? 'RTB'
                              : slot.phase === 'reloading'
                              ? `${slot.timer.toFixed(1)}s`
                              : `${slot.timer.toFixed(0)}s`;
                          return (
                            <div
                              key={`av-slot-${slot.slot}`}
                              title={slot.active ? `${slot.name} (${slot.phase.toUpperCase()})` : `Slot ${slot.slot} locked`}
                              className="relative h-6 min-w-0 rounded bg-slate-900/90 border border-slate-700/70 overflow-hidden"
                            >
                              <div
                                className={`absolute inset-y-0 left-0 ${barCls} ${slot.phase === 'patrol' ? 'opacity-35' : 'opacity-45'} transition-all duration-100`}
                                style={{ width: `${pct}%` }}
                              />
                              <div className="relative z-10 h-full px-1.5 flex items-center justify-between gap-1 text-[9.5px] font-mono font-bold leading-none tabular-nums">
                                <span className={`min-w-0 truncate ${textCls}`}>
                                  {slot.active ? slot.short : `S${slot.slot}`}
                                </span>
                                <span className="shrink-0 text-[9px] text-white">
                                  {statusLabel}
                                </span>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                      {av.heliStats && (
                        <div className="flex flex-wrap items-center gap-1 pt-0.5 font-mono text-[9px] text-slate-300">
                          <span className="border border-slate-600/80 bg-slate-900/90 px-1.5 py-0.5 text-amber-200 font-bold">
                            {av.heliStats.heliCount}× {av.heliStats.unitLabel}
                          </span>
                          <span className="border border-slate-600/80 bg-slate-900/90 px-1.5 py-0.5">
                            {av.heliStats.hp.toLocaleString()} HP
                          </span>
                          <span className="border border-slate-600/80 bg-slate-900/90 px-1.5 py-0.5">
                            {av.heliStats.dps}/s · {av.heliStats.fireInterval.toFixed(2)}s
                          </span>
                          {av.heliStats.rocketCount > 0 && (
                            <span className="border border-orange-500/50 bg-orange-950/60 px-1.5 py-0.5 text-orange-200">
                              {av.heliStats.rocketCount} Rockets
                            </span>
                          )}
                          {av.heliStats.droneCount > 0 && (
                            <span className="border border-amber-500/50 bg-amber-950/60 px-1.5 py-0.5 text-amber-200">
                              {av.heliStats.droneCount * av.heliStats.heliCount} Drones
                            </span>
                          )}
                          {av.heliStats.burnDuration > 0 && (
                            <span className="border border-red-500/50 bg-red-950/60 px-1.5 py-0.5 text-red-200">
                              {av.heliStats.burnDuration.toFixed(1)}s Burn
                            </span>
                          )}
                          {av.heliStats.laserMarkBonus > 0 && (
                            <span className="border border-emerald-500/50 bg-emerald-950/60 px-1.5 py-0.5 text-emerald-200">
                              +{Math.round(av.heliStats.laserMarkBonus * 100)}% Mark
                            </span>
                          )}
                        </div>
                      )}
                    </div>

                    <button
                      onClick={() => engineRef.current?.startPatrolTargeting(sel.id)}
                      className={`w-full min-h-[34px] flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-[2px] border font-mono text-[11px] font-bold uppercase tracking-wider transition-colors cursor-pointer ${
                        patrolTargeting
                          ? 'bg-sky-500/25 border-sky-300 text-sky-100 animate-pulse'
                          : 'bg-[#0b1016] hover:bg-slate-800 border-sky-500/60 text-sky-300'
                      }`}
                    >
                      <span className="inline-flex items-center gap-1.5">
                        <Radar className="h-3.5 w-3.5" />
                        <span>{patrolTargeting ? 'Click Map to Set Patrol [G]' : 'Set Patrol [G]'}</span>
                      </span>
                      <span className="text-[10px] text-slate-300 tabular-nums">
                        R{Math.round(av.patrolRadius)}m
                      </span>
                    </button>
                  </div>
                );
              })()}

              {/* AC-130 moved to JTAC Tactical Tablet */}

              {/* Void Syphoner Cash Gain & Base Overheal Readout */}
              {sel.type === 'void_miner' && (
                <div className="mb-3 space-y-1.5 text-xs tabular-nums">
                  <div className="flex justify-between">
                    <span className="text-[#9a927d]">Wave Cash Gain</span>
                    <span className="font-mono font-semibold text-[#f0ad42]">
                      +${(sel.voidRoundCash ?? 135).toLocaleString()} / wave
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#9a927d]">Base Overheal</span>
                    <span className="font-mono font-semibold text-fuchsia-300">
                      +{sel.voidOverhealPerWave ?? sel.voidRoundHeal ?? 20} HP / wave
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#9a927d]">Damage Cap</span>
                    <span className="font-mono font-semibold text-[#9ec278]">Ignored (100% Raw)</span>
                  </div>
                  {(sel.voidBaseHpAdded ?? 0) > 0 && (
                    <div className="flex justify-between">
                      <span className="text-[#9a927d]">Total Overheal Granted</span>
                      <span className="font-mono font-semibold text-[#d4be94]">+{sel.voidBaseHpAdded} HP</span>
                    </div>
                  )}
                </div>
              )}

              {/* Arbalist Embedded Bolts & Manual Chain-Detonate */}
              {sel.type === 'arbalist' && (
                <div className="mb-3 space-y-1.5 text-xs tabular-nums">
                  <div className="flex justify-between">
                    <span className="text-[#9a927d]">Embedded Bolts</span>
                    <span className="font-mono font-semibold text-[#f0ad42]">
                      {sel.arbalistEmbeddedCount ?? 0} Active
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#9a927d]">Blast Damage / Bolt</span>
                    <span className="font-mono font-semibold text-orange-300">
                      {sel.arbalistBoltDamage ?? 55} AoE
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#9a927d]">Bolts / Volley</span>
                    <span className="font-mono font-semibold text-[#e8c682]">
                      {sel.arbalistBoltsPerShot ?? 1}
                    </span>
                  </div>
                  <button
                    disabled={(sel.arbalistEmbeddedCount ?? 0) <= 0}
                    onClick={() => engineRef.current?.detonateArbalistBolts(sel.id)}
                    className={`w-full py-1.5 rounded border text-[11px] font-bold tracking-wide transition-colors ${
                      (sel.arbalistEmbeddedCount ?? 0) > 0
                        ? 'bg-[#d99026] hover:bg-[#f0ad42] border-amber-300 text-[#16140f] cursor-pointer'
                        : 'bg-[#0b1016] border-[#343b35] text-[#7d7868] cursor-not-allowed'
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
                <div className="mb-3 p-2.5 rounded-[2px] bg-[#0b1016] border border-[#9a8458]/40 space-y-2 text-xs tabular-nums">
                  <div className="flex justify-between">
                    <span className="text-[#9a927d]">Stealth Detection</span>
                    <span className="font-mono font-semibold text-[#c2ac7c]">
                      {sel.reconAbilityKind === 'radar'
                        ? 'Radar (30s)'
                        : sel.reconAbilityKind === 'flare'
                        ? 'Flare Gun (10s)'
                        : 'Unlock at Lv. 3'}
                    </span>
                  </div>
                  {(sel.reconAbilityActiveTimer ?? 0) > 0 && (
                    <div className="space-y-1">
                      <div className="flex justify-between text-[10px] font-mono text-[#9ec278]">
                        <span>{sel.reconAbilityKind === 'radar' ? 'RADAR ACTIVE' : 'FLARE ACTIVE'}</span>
                        <span>{(sel.reconAbilityActiveTimer ?? 0).toFixed(1)}s</span>
                      </div>
                      <div className="h-1.5 w-full rounded bg-[#1a1f19] overflow-hidden">
                        <div
                          className="h-full bg-[#c2ac7c] transition-all"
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
                            ? 'bg-[#c2ac7c] hover:bg-[#c2ac7c] border-[#9a8458] text-[#16140f] cursor-pointer'
                            : 'bg-orange-500 hover:bg-orange-400 border-orange-300 text-[#16140f] cursor-pointer'
                          : 'bg-[#1a1f19]/70 border-[#4c564e] text-[#9a927d] cursor-not-allowed'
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
                <div className="mb-3 p-2.5 rounded-[2px] bg-[#0b1016] border border-lime-500/40 space-y-1 text-xs tabular-nums">
                  <div className="flex justify-between">
                    <span className="text-[#9a927d]">Rifle Stage</span>
                    <span
                      className={`font-mono font-bold uppercase ${
                        sel.marksmanWeaponMode === 'nuclear'
                          ? 'text-lime-400'
                          : sel.marksmanWeaponMode === 'laser'
                          ? 'text-[#c2ac7c]'
                          : 'text-[#f0ad42]'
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
                    <span className="text-[#9a927d]">Ordnance</span>
                    <span className="font-mono text-[#dfd8c4]">
                      {sel.marksmanWeaponMode === 'nuclear'
                        ? 'Nuclear Bullets (6.8r + Rad)'
                        : sel.marksmanWeaponMode === 'laser'
                        ? 'Piercing Laser Beam'
                        : 'Ballistic Round'}
                    </span>
                  </div>
                  {(sel.isMarksmanCaptain || sel.marksmanBuffed) && (
                    <div className="flex items-center justify-between pt-1 text-[10px] font-mono">
                      <span className="text-[#9a927d]">Squad Role</span>
                      <span className={sel.isMarksmanCaptain ? 'text-[#f0ad42] font-bold' : 'text-[#9ec278] font-semibold'}>
                        {sel.isMarksmanCaptain ? 'CAPTAIN (+25% DMG / +20% RNG AURA)' : 'CAPTAIN BUFFED'}
                      </span>
                    </div>
                  )}
                </div>
              )}

              {/* Meltdown Molten Artillery & Napalm Airstrike */}
              {sel.type === 'meltdown' && (
                <div className="mb-3 p-2.5 rounded-[2px] bg-[#0b1016] border border-orange-500/40 space-y-2 text-xs tabular-nums">
                  <div className="flex justify-between">
                    <span className="text-[#9a927d]">Molten Effects</span>
                    <span className="font-mono font-semibold text-orange-300">Slow · Burn · Clusters</span>
                  </div>
                  {sel.meltdownMaxed ? (
                    <button
                      disabled={!sel.meltdownNapalmReady}
                      onClick={() => engineRef.current?.triggerMeltdownNapalm(sel.id)}
                      className={`w-full py-2 rounded border font-bold text-[11px] tracking-wider uppercase flex items-center justify-center gap-1.5 transition-colors ${
                        sel.meltdownNapalmReady
                          ? 'bg-orange-500 hover:bg-orange-400 border-orange-300 text-[#16140f] cursor-pointer'
                          : 'bg-[#1a1f19]/70 border-[#4c564e] text-[#f0ad42] cursor-not-allowed'
                      }`}
                    >
                      <Flame className="w-3.5 h-3.5" />
                      {sel.meltdownNapalmReady
                        ? 'Deploy Napalm Airstrike'
                        : `Napalm Rearming · ${(sel.meltdownNapalmCooldown ?? 0).toFixed(0)}s`}
                    </button>
                  ) : (
                    <div className="text-[11px] text-[#9a927d]">
                      Upgrade to Lv. 5 (<strong className="text-orange-300">Detour Cataclysm</strong>) to unlock Napalm Airstrike.
                    </div>
                  )}
                  <button
                    disabled={!sel.orbitalLaserReady}
                    onClick={() => {
                      engineRef.current?.playUiClick();
                      setOrbitalTabletTowerId(sel.id);
                    }}
                    className={`w-full py-2 rounded border font-bold text-[11px] tracking-wider uppercase flex items-center justify-center gap-1.5 transition-colors ${
                      sel.orbitalLaserReady
                        ? 'bg-[#f0ad42] hover:bg-amber-300 border-yellow-200 text-[#16140f] cursor-pointer'
                        : 'bg-[#1a1f19]/70 border-[#4c564e] text-[#f0ad42] cursor-not-allowed'
                    }`}
                  >
                    <Crosshair className="w-3.5 h-3.5" />
                    {sel.orbitalLaserReady
                      ? 'Open Orbital Targeting Tablet'
                      : `Orbital Laser · ${(sel.orbitalLaserCooldown ?? 0).toFixed(0)}s`}
                  </button>
                </div>
              )}

              {/* Harvester Siphon & Buff Readout */}
              {sel.type === 'harvester' && (
                <div className="mb-3 p-2.5 rounded-[2px] bg-[#0b1016] border border-[#6f8672]/40 space-y-1.5 text-xs tabular-nums">
                  <div className="flex justify-between">
                    <span className="text-[#9a927d]">Boosted Towers</span>
                    <span className="font-mono font-semibold text-[#b6c9b4]">
                      {sel.harvesterLinkedCount ?? 0} (+{sel.topTier >= 5 ? 35 : sel.topTier >= 4 ? 32 : sel.topTier >= 3 ? 28 : 25}% DMG/RNG)
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#9a927d]">Active Weapons</span>
                    <span className="font-mono font-semibold text-[#f0ad42]">
                      {sel.harvesterWeaponCount ?? 1} Array{(sel.harvesterWeaponCount ?? 1) > 1 ? 's' : ''}
                    </span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-[#9a927d] shrink-0">Mimicked Damage</span>
                    <span className="font-mono text-[11px] text-sky-300 text-right truncate">
                      {sel.harvesterSiphonedTypes && sel.harvesterSiphonedTypes.length > 0
                        ? sel.harvesterSiphonedTypes.join(', ')
                        : 'Pure Siphon'}
                    </span>
                  </div>
                </div>
              )}

              {/* Hideout Crime Boss Guard Readout */}
              {sel.type === 'hideout' && (
                <div className="mb-3 p-2.5 rounded-[2px] bg-[#0b1016] border border-red-500/40 space-y-1.5 text-xs tabular-nums">
                  <div className="flex justify-between">
                    <span className="text-[#9a927d]">Crime Boss Guard</span>
                    <span className="font-mono font-semibold text-red-300">
                      {sel.topTier >= 4 ? 'Auto-9 SMG (Heavy Bullet)' : 'Auto-9 SMG'}
                    </span>
                  </div>
                </div>
              )}

              {/* Sonic Soldier Overcharge & Sticky Sonic Booms */}
              {sel.type === 'sonic_soldier' && (
                <div className="mb-3 p-2.5 rounded-[2px] bg-[#0b1016] border border-[#6f8672]/40 space-y-1.5 text-xs tabular-nums">
                  <div className="flex justify-between">
                    <span className="text-[#9a927d]">Overcharge</span>
                    <span className="font-mono font-semibold text-yellow-300">
                      {sel.sonicOvercharge ?? 0} / {sel.sonicOverchargeMax ?? 4} Shots
                    </span>
                  </div>
                  <div className="h-1.5 rounded bg-[#1a1f19] overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-sky-400 to-yellow-300 transition-all"
                      style={{
                        width: `${Math.min(100, Math.round(((sel.sonicOvercharge ?? 0) / Math.max(1, sel.sonicOverchargeMax ?? 4)) * 100))}%`,
                      }}
                    />
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#9a927d]">Unstable Waves Stuck</span>
                    <span className="font-mono font-semibold text-[#b6c9b4]">
                      {sel.sonicActiveSticks ?? 0} (Cap 3/Enemy)
                    </span>
                  </div>
                </div>
              )}

              {sel.type === 'first_responders' && (
                <div className="mb-3 space-y-1.5 text-xs tabular-nums">
                  <div className="flex justify-between">
                    <span className="text-[#9a927d]">Placement</span>
                    <span className="font-mono font-semibold text-[#c2ac7c]">Land · Water · Cliff</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#9a927d]">{sel.frBoatHealerMode ? 'Ambulance' : 'Police Car'}</span>
                    <span className={`font-mono font-semibold ${sel.topTier < 3 && sel.bottomTier < 3 ? 'text-[#7d7868]' : sel.frCarActive ? 'text-[#9ec278]' : 'text-[#9a927d]'}`}>
                      {sel.topTier < 3 && sel.bottomTier < 3
                        ? 'Locked (Tier 3)'
                        : sel.frCarActive
                          ? sel.frBoatHealerMode
                            ? 'Active (Healing)'
                            : 'Active (Road)'
                          : 'Deploying...'}
                    </span>
                  </div>
                  {sel.frHasWater && (
                    <div className="flex justify-between">
                      <span className="text-[#9a927d]">{sel.frBoatHealerMode ? 'Rescue Boat' : 'Patrol Boat'}</span>
                      <span className={`font-mono font-semibold ${sel.topTier < 3 && sel.bottomTier < 3 ? 'text-[#7d7868]' : sel.frBoatActive ? 'text-[#9ec278]' : 'text-[#9a927d]'}`}>
                        {sel.topTier < 3 && sel.bottomTier < 3
                          ? 'Locked (Tier 3)'
                          : sel.frBoatActive
                            ? sel.frBoatHealerMode
                              ? 'Active (Healing)'
                              : 'Active (Water)'
                            : 'Deploying...'}
                      </span>
                    </div>
                  )}
                  {sel.bottomTier >= 5 && (
                    <div className="flex justify-between">
                      <span className="text-[#9a927d]">Phoenix Revive</span>
                      <span className={`font-mono font-semibold ${sel.frReviveAvailable ? 'text-[#f0ad42]' : 'text-[#7d7868]'}`}>
                        {sel.frReviveAvailable ? 'Ready (1 Charge)' : 'Used'}
                      </span>
                    </div>
                  )}
                  {(sel.frRescuedCount ?? 0) > 0 && (
                    <div className="flex justify-between">
                      <span className="text-[#9a927d]">Flood Rescues</span>
                      <span className="font-mono font-semibold text-[#9ec278]">
                        {sel.frRescuedCount} (+${sel.frSalvageEarned ?? 0})
                      </span>
                    </div>
                  )}
                </div>
              )}

              {/* (Spawner timers now displayed in unified Spawner Slots above) */}

              {/* Target Priority Selector (non-spawner towers + Hideout Crime Boss) */}
              {sel.type !== 'vanguard_assault_squad' && sel.type !== 'scrapyard' && sel.type !== 'strike_team' && sel.type !== 'first_responders' && (
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="text-xs text-[#9a927d]">Target</span>
                  <div className="flex items-center bg-[#0b1016] border border-[#343b35] rounded p-0.5">
                    {(['first', 'strongest', 'closest'] as TargetPriority[]).map((p) => (
                      <button
                        key={p}
                        onClick={() => engineRef.current?.setTowerPriority(sel.id, p)}
                        className={`px-2 py-0.5 text-[11px] font-medium capitalize rounded cursor-pointer transition-colors ${
                          sel.priority === p
                            ? 'bg-[#d99026] text-[#16140f]'
                            : 'text-[#9a927d] hover:text-[#dfd8c4]'
                        }`}
                      >
                        {p}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Integrated Linear / Branching Upgrades (Standalone Tier 6 card removed) */}
              <div className="short:-order-1">
                <div className="space-y-2 mb-3">
                  {isAviationTowerType(sel.type) && sel.aviation && sel.aviation.awaitingNationSlot !== null ? (
                    (() => {
                      const isHeliBase = sel.type === 'helicopter_base';
                      const slotNum = sel.aviation.awaitingNationSlot;
                      const summaryMap =
                        AVIATION_NATION_SUMMARIES[sel.type][slotNum === 2 ? 'slot2Summary' : 'slot3Summary'];
                      const fallbackCost = sel.nextTop?.cost ?? 0;
                      const nationOptions: InlinePickerOption[] = AIR_NATIONS.map((n: AirNation) => {
                        const meta = AIR_NATION_META[n];
                        const optCost = isHeliBase ? HELI_DOCTRINE_SPECS[n][0].cost : fallbackCost;
                        return {
                          id: n,
                          label: meta.label,
                          cost: optCost,
                          deltas: summaryMap[n],
                          accent: meta.accent,
                          onSelect: () => engineRef.current?.setAviationNationPick(sel.id, slotNum, n),
                        };
                      });
                      return (
                        <InlineSpecializationPicker
                          title={isHeliBase ? 'Select Country Doctrine' : `Select Slot ${slotNum} Nation Doctrine`}
                          tier={sel.topTier}
                          maxTier={isHeliBase ? 5 : sel.maxTier ?? 10}
                          cash={snap.cash}
                          options={nationOptions}
                          columns={4}
                        />
                      );
                    })()
                  ) : sel.isOnePath || sel.branchState === 'linear' ? (
                    <UpgradeButton
                      towerType={sel.type}
                      label={sel.type === 'hideout' ? 'Hideout Level' : sel.branchState ? 'Upgrade' : 'Upgrade Path'}
                      hotkey="E"
                      tier={sel.topTier}
                      maxTier={sel.maxTier ?? 5}
                      displayOffset={
                        sel.type === 'strike_team' ||
                        sel.type === 'hideout' ||
                        sel.type === 'void_miner' ||
                        sel.type === 'headhunter' ||
                        sel.type === 'leviathan' ||
                        (sel.type === 'starbreaker' && (!sel.activeModId || sel.activeModId === 'default'))
                          ? 1
                          : 0
                      }
                      locked={sel.topLocked}
                      disabledReason={sel.mechAirlifting ? 'AIRLIFT IN PROGRESS' : undefined}
                      upgrade={sel.nextTop}
                      cash={snap.cash}
                      accent="sky"
                      onBuy={() => engineRef.current?.upgradeTower(sel.id, 'top')}
                    />
                  ) : sel.branchState === 'choice' ? (
                    (() => {
                      const topOpt = sel.nextTop;
                      const botOpt = sel.nextBottom;
                      const specLabels: Partial<Record<TowerType, { top: string; bottom: string; topDelta?: string; botDelta?: string }>> = {
                        ranger: {
                          top: 'DMR Marksman',
                          bottom: 'Machine Gunner',
                          topDelta: '+Range · +Hidden',
                          botDelta: 'Box-Fed SAW · High ROF',
                        },
                        recon_sniper: {
                          top: 'Contract Killer',
                          bottom: 'Spotter',
                          topDelta: 'Suppressed AM + Bipod',
                          botDelta: 'Reveal Aura · +Acc',
                        },
                        aa_gunner: {
                          top: 'CIWS',
                          bottom: 'Pure Rocket Barrage',
                          topDelta: 'Rotary Cannon · Air',
                          botDelta: 'Quad SAM · Splash',
                        },
                      };
                      const meta = specLabels[sel.type];
                      const options: InlinePickerOption[] = [];
                      if (sel.type === 'recon_sniper') {
                        // Show [Spotter] | [Contract Killer] in requested order
                        if (botOpt) {
                          options.push({
                            id: 'bottom',
                            label: meta?.bottom ?? botOpt.name,
                            cost: botOpt.cost,
                            deltas: meta?.botDelta,
                            hotkey: 'R',
                            accent: 'sky',
                            grantsHidden: botOpt.grantsHidden,
                            onSelect: () => engineRef.current?.upgradeTower(sel.id, 'bottom'),
                          });
                        }
                        if (topOpt) {
                          options.push({
                            id: 'top',
                            label: meta?.top ?? topOpt.name,
                            cost: topOpt.cost,
                            deltas: meta?.topDelta,
                            hotkey: 'E',
                            accent: 'amber',
                            grantsHidden: topOpt.grantsHidden,
                            onSelect: () => engineRef.current?.upgradeTower(sel.id, 'top'),
                          });
                        }
                      } else {
                        if (topOpt) {
                          options.push({
                            id: 'top',
                            label: meta?.top ?? topOpt.name,
                            cost: topOpt.cost,
                            deltas: meta?.topDelta,
                            hotkey: 'E',
                            accent: 'amber',
                            grantsHidden: topOpt.grantsHidden,
                            onSelect: () => engineRef.current?.upgradeTower(sel.id, 'top'),
                          });
                        }
                        if (botOpt) {
                          options.push({
                            id: 'bottom',
                            label: meta?.bottom ?? botOpt.name,
                            cost: botOpt.cost,
                            deltas: meta?.botDelta,
                            hotkey: 'R',
                            accent: 'sky',
                            grantsHidden: botOpt.grantsHidden,
                            onSelect: () => engineRef.current?.upgradeTower(sel.id, 'bottom'),
                          });
                        }
                      }
                      return (
                        <InlineSpecializationPicker
                          title="Choose Specialization"
                          tier={sel.topTier}
                          maxTier={sel.maxTier ?? 5}
                          cash={snap.cash}
                          options={options}
                          columns={2}
                        />
                      );
                    })()
                  ) : sel.branchState === 'a' ? (
                    <UpgradeButton
                      towerType={sel.type}
                      label="Upgrade"
                      hotkey="E"
                      tier={sel.topTier}
                      maxTier={sel.maxTier ?? 5}
                      locked={sel.topLocked}
                      upgrade={sel.nextTop}
                      cash={snap.cash}
                      accent="amber"
                      onBuy={() => engineRef.current?.upgradeTower(sel.id, 'top')}
                    />
                  ) : sel.branchState === 'b' ? (
                    <UpgradeButton
                      towerType={sel.type}
                      label="Upgrade"
                      hotkey="E"
                      tier={sel.bottomTier}
                      maxTier={sel.maxTier ?? 5}
                      locked={sel.bottomLocked}
                      upgrade={sel.nextBottom}
                      cash={snap.cash}
                      accent="sky"
                      onBuy={() => engineRef.current?.upgradeTower(sel.id, 'bottom')}
                    />
                  ) : null}
                </div>
              </div>
              </div>

              {/* Sell Button */}
              <button
                onClick={() => engineRef.current?.sellTower(sel.id)}
                className="w-full min-h-[38px] flex items-center justify-between px-3 py-2 rounded-[2px] bg-[#9e2a24]/15 hover:bg-[#9e2a24]/25 border border-[#9e2a24]/40 text-[#e8b0ac] text-xs font-semibold transition-colors cursor-pointer tabular-nums"
              >
                <span className="inline-flex items-center gap-1.5">
                  <span>Sell Tower</span>
                  <span className="font-mono text-[10px] text-[#d96963]/80">[X]</span>
                </span>
                <span className="font-mono">+${sel.sellValue}</span>
              </button>
            </aside>
          )}

          {/* Bottom Hotbar Dock */}
          <div className={`${snap.ac130?.active || snap.vtol?.gunner || snap.saviorCutscene?.active || snap.detour?.cutsceneActive ? 'hidden ' : ''}absolute bottom-2 sm:bottom-3 left-1/2 -translate-x-1/2 z-10 flex flex-col items-center gap-1.5 pointer-events-none max-w-[98vw] sm:max-w-[97vw]`}>
            {(snap.runwayWarning || snap.patrolTargetingTowerId != null) && (
              <div className="pointer-events-none flex items-center gap-2 rounded-[2px] border px-3 py-1 font-mono text-[11px] font-bold uppercase tracking-wider shadow-lg bg-[#111619]/95 border-amber-400/80 text-amber-200">
                {snap.runwayWarning ? (
                  <>
                    <AlertTriangle className="h-3.5 w-3.5 text-red-400 shrink-0" />
                    <span className="text-red-200">{snap.runwayWarning}</span>
                  </>
                ) : (
                  <>
                    <Radar className="h-3.5 w-3.5 text-sky-400 shrink-0 animate-pulse" />
                    <span className="text-sky-200">Click Ground to Place Aviation Patrol Beacon · [G / ESC] Cancel</span>
                  </>
                )}
              </div>
            )}
            <div className="fob-panel pointer-events-auto flex max-w-full items-stretch gap-1 overflow-x-auto p-1.5 touch-pan-x sm:gap-1.5">
              {(snap.detour?.active
                ? snap.unlockedTowers
                : snap.activeChallenge
                ? TOWER_LIST.filter((t) => snap.activeChallenge!.allowedTowers.includes(t))
                : TOWER_LIST.filter((t) => (snap.equippedTowers ?? profile.equippedTowers).includes(t))
              ).map((type, idx) => {
                const cfg = getResolvedTowerDef(type, profile.equippedMods?.[type]);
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
                const rifleLocked = !!snap.detour?.active && snap.detour.weaponMode === 'rifle';
                const disabled = !unlocked || atLimit || noWater || rifleLocked;
                const slotKeyLabel = idx < 5 ? String(idx + 1) : '';
                const placementTag =
                  cfg.placement === 'cliff' ? 'CLIFF' : cfg.placement === 'both' ? 'L/C' : cfg.placement === 'water' ? 'WATER' : null;

                return (
                  <button
                    key={type}
                    onClick={() => {
                      if (disabled) return;
                      engineRef.current?.playUiClick();
                      engineRef.current?.setSelectedBuild(selected ? null : type);
                    }}
                    disabled={disabled}
                    className={`flex min-h-[62px] min-w-[116px] max-w-[152px] shrink-0 flex-col justify-between gap-1 border px-2.5 py-2 text-left transition-transform duration-100 sm:min-w-[152px] sm:max-w-[176px] ${
                      selected
                        ? 'deploy-slot-active -translate-y-0.5 border-[#f0ad42] bg-[#36301f] cursor-pointer'
                        : disabled
                        ? 'border-[#333a33] bg-[#161a15] opacity-55 cursor-not-allowed'
                        : cantAfford
                        ? 'border-[#54403e] bg-[#211d1c] opacity-85 hover:border-[#8e5652] cursor-pointer'
                        : 'border-[#525d54] bg-[#242a24] hover:border-[#c2ac7c] active:translate-y-px cursor-pointer'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex min-w-0 items-center gap-1.5 font-stencil text-xs font-bold leading-none text-[#ede7d5] sm:text-sm">
                        {unlocked ? towerIcon(type) : <Lock className="h-3.5 w-3.5 shrink-0 text-[#9a927d]" />}
                        <span className="truncate">{cfg.name}</span>
                      </span>
                      <span className={`shrink-0 border px-1 font-mono text-[10px] font-bold ${selected ? 'border-[#f0ad42] bg-[#1e1a10] text-[#f0ad42]' : 'border-[#40493e] bg-[#141812] text-[#c9c0a8]'}`}>
                        {slotKeyLabel}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2 font-mono text-xs tabular-nums whitespace-nowrap">
                      <span className={`font-bold ${!unlocked ? 'text-[#9a927d]' : cantAfford ? 'text-[#e0564f]' : 'text-[#f0ad42]'}`}>
                        {!unlocked ? 'LOCKED' : `$${effectiveCost}`}
                      </span>
                      <span className="inline-flex shrink-0 items-center gap-1 font-mono text-[10px] text-[#c9c0a8]">
                        {placementTag && unlocked && !noWater && (
                          <span className="bg-[#2c3428] px-1 text-[8px] font-bold uppercase text-[#c2ac7c]">
                            {placementTag}
                          </span>
                        )}
                        <span className={atLimit ? 'text-[#e0564f] font-bold' : ''}>
                          {!unlocked ? '—' : noWater ? 'NO H2O' : atLimit ? `MAX ${placed}/${cfg.limit}` : `${placed}/${cfg.limit}`}
                        </span>
                      </span>
                    </div>
                  </button>
                );
              })}

              {/* Divider before Commander Ability */}
              <div className="my-1 w-px bg-[#4c564e]" />

              {/* Rechargeable Commander Airstrike Ability Button */}
              <button
                onClick={() => {
                  engineRef.current?.playUiLatch();
                  engineRef.current?.toggleAirstrikeTargeting();
                }}
                disabled={!!snap.airstrikeDisabled || (snap.airstrike.charges <= 0 && !snap.airstrike.targeting)}
                title={
                  snap.airstrikeDisabled
                    ? 'Airstrike disabled by Jammed Comms modifier'
                    : `Carpet-bomb target zone. +1 charge every 5 waves. Holding grants +$${snap.airstrike.unusedBonusPerWave}/wave per charge.`
                }
                className={`flex min-h-[62px] w-32 shrink-0 flex-col justify-between border px-2.5 py-2 text-left transition-transform duration-100 sm:w-40 ${
                  snap.airstrikeDisabled
                    ? 'border-[#631814] bg-[#211514] opacity-60 cursor-not-allowed'
                    : snap.airstrike.targeting
                    ? 'border-[#f0ad42] bg-[#3f2c12] -translate-y-0.5 cursor-pointer'
                    : snap.airstrike.charges > 0
                    ? 'border-[#c27b26] bg-[#2e2416] hover:border-[#f0ad42] cursor-pointer'
                    : 'border-[#333a33] bg-[#161a15] opacity-55 cursor-not-allowed'
                }`}
              >
                <div className="mb-1 flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 font-stencil text-xs font-bold text-[#ede7d5] sm:text-sm">
                    <Plane className={`h-4 w-4 ${snap.airstrikeDisabled ? 'text-[#c83e37]' : 'text-[#f0ad42]'}`} />
                    AIRSTRIKE
                  </span>
                  <span className="font-mono text-[10px] text-[#c2ac7c]">
                    {snap.airstrikeDisabled ? 'OFF' : ''}
                  </span>
                </div>
                <div className="flex items-center justify-between font-mono text-[10px] tabular-nums">
                  {snap.airstrikeDisabled ? (
                    <span className="font-bold text-[#e0564f]">JAMMED</span>
                  ) : (
                    <>
                      <span className={`font-bold ${snap.airstrike.charges > 0 ? 'text-[#f0ad42]' : 'text-[#9a927d]'}`}>
                        {snap.airstrike.charges}x{snap.airstrike.charges > 0 ? ` +$${snap.airstrike.charges * snap.airstrike.unusedBonusPerWave}/w` : ''}
                      </span>
                      <span className="text-[#c9c0a8]">
                        {snap.wave < snap.maxWaves ? `+1/${snap.airstrike.nextChargeInWaves}w` : 'MAX'}
                      </span>
                    </>
                  )}
                </div>
              </button>

              {(snap.selectedBuild || snap.airstrike.targeting) && (
                <button
                  onClick={() => {
                    engineRef.current?.playUiClick();
                    engineRef.current?.setSelectedBuild(null);
                    if (snap.airstrike.targeting) engineRef.current?.toggleAirstrikeTargeting();
                  }}
                  className="fob-btn-danger min-h-[62px] shrink-0 px-3 font-stencil text-xs font-bold cursor-pointer"
                >
                  CANCEL
                </button>
              )}
            </div>

            <div className="block bg-[#141812]/85 px-3 py-0.5 font-mono text-[10px] tracking-wide text-[#c9c0a8] whitespace-nowrap lg:hidden">
              Drag to Pan · Pinch to Zoom · Tap Pad to Place · Tap Tower to Upgrade
            </div>
            <div className="hidden bg-[#141812]/85 px-3 py-0.5 font-mono text-[10px] tracking-wide text-[#c9c0a8] whitespace-nowrap lg:block">
              WASD Pan · Scroll Zoom · 1-5 Place · 6-7 Empty · E/R Upgrade · G Patrol · X Sell · Tab Priority · Space Pause · Q Cancel
            </div>
          </div>

          {/* Interactive Tactical Tablet Overlay (Drone Operator & JTAC) */}
          {sel && openTablet === 'drone' && sel.type === 'drone_operator' && (
            <div className="absolute left-1/2 top-20 -translate-x-1/2 z-30 w-[340px] max-w-[92vw] rounded-[3px] border border-sky-400/70 bg-[#0d161b]/95 p-3 shadow-2xl pointer-events-auto space-y-2.5">
              <div className="flex items-center justify-between border-b border-sky-500/30 pb-1.5">
                <span className="font-mono text-xs font-bold uppercase tracking-wider text-sky-300">
                  Drone Tactical Tablet
                </span>
                <button
                  onClick={() => setOpenTablet(null)}
                  className="text-slate-400 hover:text-white cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="grid grid-cols-1 gap-1.5">
                {([
                  { id: 'recon', label: 'Recon Quadcopter', minTier: 0, note: 'Reveals Hidden enemies in waypoint radius' },
                  { id: 'fpv', label: 'FPV Strike Drone', minTier: 2, note: 'High-speed dive strike toward waypoint' },
                  { id: 'reaper', label: 'Reaper Gunship Drone', minTier: 4, note: 'Heavy loitering autocannon & rockets' },
                ] as const).map((d) => {
                  const locked = sel.topTier < d.minTier;
                  const active = (sel.droneTaskMode ?? 'recon') === d.id;
                  return (
                    <button
                      key={d.id}
                      disabled={locked}
                      onClick={() => engineRef.current?.setDroneTabletMode(sel.id, d.id)}
                      className={`p-2 rounded border text-left transition-colors ${
                        locked
                          ? 'border-slate-700 bg-slate-900/60 opacity-50 cursor-not-allowed'
                          : active
                          ? 'border-sky-400 bg-sky-900/50 text-white cursor-pointer'
                          : 'border-slate-700 bg-slate-800/70 text-slate-200 hover:border-sky-500/60 cursor-pointer'
                      }`}
                    >
                      <div className="flex items-center justify-between text-xs font-bold">
                        <span>{d.label}</span>
                        <span className="font-mono text-[10px] text-sky-300">{locked ? `Lv.${d.minTier + 1}` : active ? 'ACTIVE' : 'SELECT'}</span>
                      </div>
                      <div className="text-[10px] text-slate-400 mt-0.5">{d.note}</div>
                    </button>
                  );
                })}
              </div>
              <button
                onClick={() => engineRef.current?.setDroneTasking(sel.id, !sel.droneTaskingActive)}
                className={`w-full py-2 rounded border font-mono text-xs font-bold uppercase tracking-wider cursor-pointer ${
                  sel.droneTaskingActive
                    ? 'border-amber-400 bg-amber-950/70 text-amber-200'
                    : 'border-sky-400 bg-sky-600/30 hover:bg-sky-600/45 text-sky-100'
                }`}
              >
                {sel.droneTaskingActive ? 'CANCEL WAYPOINT MODE' : 'TASK 3D WAYPOINT'}
              </button>
            </div>
          )}

          {sel && openTablet === 'jtac' && sel.type === 'jtac' && (
            <div className="absolute left-1/2 top-20 -translate-x-1/2 z-30 w-[350px] max-w-[92vw] rounded-[3px] border border-amber-400/70 bg-[#18150f]/95 p-3 shadow-2xl pointer-events-auto space-y-2.5">
              <div className="flex items-center justify-between border-b border-amber-500/30 pb-1.5">
                <span className="font-mono text-xs font-bold uppercase tracking-wider text-amber-300">
                  JTAC Air Support Tablet
                </span>
                <button
                  onClick={() => setOpenTablet(null)}
                  className="text-slate-400 hover:text-white cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                {([
                  { id: 'a10', label: 'A-10 Strafe', minTier: 0 },
                  { id: 'f16', label: 'F-16 Bomb', minTier: 0 },
                  { id: 'ac130', label: 'AC-130 Spectre', minTier: 5 },
                  { id: 'vtol', label: 'VTOL Gunship', minTier: 5 },
                ] as const).map((s) => {
                  const locked = sel.topTier < s.minTier;
                  const active = (sel.jtacSelectedStrike ?? 'a10') === s.id;
                  return (
                    <button
                      key={s.id}
                      disabled={locked}
                      onClick={() => engineRef.current?.setJtacTabletStrike(sel.id, s.id)}
                      className={`p-2 rounded border text-left transition-colors ${
                        locked
                          ? 'border-slate-700 bg-slate-900/60 opacity-50 cursor-not-allowed'
                          : active
                          ? 'border-amber-400 bg-amber-900/45 text-white cursor-pointer'
                          : 'border-slate-700 bg-slate-800/70 text-slate-200 hover:border-amber-500/60 cursor-pointer'
                      }`}
                    >
                      <div className="text-[11px] font-bold">{s.label}</div>
                      <div className="font-mono text-[9px] text-amber-300">{locked ? 'LOCKED (L5)' : active ? 'SELECTED' : 'READY'}</div>
                    </button>
                  );
                })}
              </div>
              <button
                onClick={() => engineRef.current?.setJtacTasking(sel.id, !sel.jtacTaskingActive)}
                className={`w-full py-2 rounded border font-mono text-xs font-bold uppercase tracking-wider cursor-pointer ${
                  sel.jtacTaskingActive
                    ? 'border-rose-400 bg-rose-950/70 text-rose-200'
                    : 'border-amber-400 bg-amber-600/30 hover:bg-amber-600/45 text-amber-100'
                }`}
              >
                {sel.jtacTaskingActive ? 'CANCEL TARGETING' : 'SET STRIKE / LOITER WAYPOINT'}
              </button>
              {sel.topTier >= 5 && (
                <div className="grid grid-cols-2 gap-1.5 pt-1 border-t border-amber-500/20">
                  <button
                    disabled={!sel.ac130Ready}
                    onClick={() => engineRef.current?.enterAc130Mode(sel.id)}
                    className={`py-1.5 rounded border font-mono text-[10px] font-bold uppercase ${
                      sel.ac130Ready
                        ? 'border-rose-500 bg-rose-900/50 text-rose-100 cursor-pointer'
                        : 'border-slate-700 bg-slate-900/60 text-slate-500 cursor-not-allowed'
                    }`}
                  >
                    {sel.ac130Active ? 'AC-130 ACTIVE' : sel.ac130Ready ? 'CONTROL AC-130' : `AC-130 ${(sel.ac130Cooldown ?? 0).toFixed(0)}s`}
                  </button>
                  <button
                    disabled={!sel.vtolReady && !sel.vtolActive}
                    onClick={() => engineRef.current?.triggerJtacVtol(sel.id)}
                    className={`py-1.5 rounded border font-mono text-[10px] font-bold uppercase ${
                      sel.vtolReady || sel.vtolActive
                        ? 'border-emerald-400 bg-emerald-900/50 text-emerald-100 cursor-pointer'
                        : 'border-slate-700 bg-slate-900/60 text-slate-500 cursor-not-allowed'
                    }`}
                  >
                    {sel.vtolActive ? 'EXIT VTOL' : sel.vtolReady ? 'LAUNCH VTOL' : `VTOL ${(sel.vtolCooldown ?? 0).toFixed(0)}s`}
                  </button>
                </div>
              )}
            </div>
          )}

          {/* VTOL: status strip, plus the first-person gunner sight */}
          {snap.vtol?.active && (
            <>
              {snap.vtol.gunner && (
                <div className="absolute inset-0 z-10 pointer-events-none select-none shadow-[inset_0_0_170px_rgba(0,0,0,0.82)]">
                  <div className="absolute left-1/2 top-1/2 h-16 w-16 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[#bfd9a0]/90">
                    <span className="absolute left-1/2 top-1/2 h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#bfd9a0]" />
                    <span className="absolute -left-4 top-1/2 w-4 border-t-2 border-[#bfd9a0]" />
                    <span className="absolute -right-4 top-1/2 w-4 border-t-2 border-[#bfd9a0]" />
                    <span className="absolute -bottom-4 left-1/2 h-4 border-l-2 border-[#bfd9a0]" />
                  </div>
                  <div className="absolute bottom-4 left-1/2 flex -translate-x-1/2 flex-col items-center gap-2">
                    <button
                      onPointerDown={() => engineRef.current?.fireVtolMissile()}
                      disabled={snap.vtol.rocketCd > 0}
                      className="pointer-events-auto min-h-[48px] rounded-[2px] border border-[#d99026] bg-[#2a2216]/95 px-6 font-mono text-xs font-bold uppercase tracking-widest text-[#f0ad42] disabled:opacity-45 cursor-pointer"
                    >
                      {snap.vtol.rocketCd > 0 ? `Missile ${snap.vtol.rocketCd.toFixed(1)}s` : 'Fire missile'}
                    </button>
                    <div className="rounded bg-[#090d12]/80 px-3 py-0.5 font-mono text-[11px] text-[#dfd8c4]/85 whitespace-nowrap">
                      Move to aim · Hold to fire 25mm · Space / Right-click missile · V leave seat
                    </div>
                  </div>
                </div>
              )}
              <div className="absolute top-16 left-1/2 -translate-x-1/2 short:left-2 short:top-[98px] short:translate-x-0 short:gap-2 short:px-2 short:py-1 z-20 flex items-center gap-3 px-4 py-2 rounded-[2px] bg-[#1a1f19]/94 border border-[#9a8458]/70 shadow-lg pointer-events-auto whitespace-nowrap">
                <Plane className="w-4 h-4 text-[#c2ac7c]" />
                <span className="font-mono text-xs font-bold tracking-wider uppercase text-[#c2ac7c] tabular-nums">
                  VTOL {snap.vtol.phase === 'inbound' ? 'attack run' : snap.vtol.phase === 'hover' ? 'on station' : 'egress'} · {snap.vtol.remaining.toFixed(0)}s
                </span>
                {snap.vtol.phase === 'hover' && (
                  <button
                    onClick={() => engineRef.current?.setGunnerView(snap.vtol?.gunner ? null : 'vtol')}
                    className="px-2.5 py-1 rounded-[2px] bg-[#3a4a2c] hover:bg-[#48602f] border border-[#7c9e59] text-[11px] font-bold uppercase text-[#ede7d5] cursor-pointer"
                  >
                    {snap.vtol.gunner ? 'Leave seat' : 'Gunner view [V]'}
                  </button>
                )}
                <button
                  onClick={() => engineRef.current?.dismissVtol()}
                  className="px-2.5 py-1 rounded-[2px] bg-[#282f28] hover:bg-[#374037] border border-[#5d685f] text-[11px] font-bold uppercase text-[#ede7d5] flex items-center gap-1 cursor-pointer"
                >
                  <X className="w-3 h-3" />
                  Dismiss
                </button>
              </div>
            </>
          )}

          {/* AC-130 Gun-Operator Fullscreen HUD */}
          {snap.ac130?.active && !snap.vtol?.gunner && (() => {
            const ac = snap.ac130!;
            const optic = ac.optic;
            const tintClass =
              optic === 'nvg'
                ? 'bg-[#1e2618]/32 shadow-[inset_0_0_160px_rgba(2,24,12,0.82)]'
                : optic === 'whot'
                ? 'bg-[#121512]/24 shadow-[inset_0_0_170px_rgba(0,0,0,0.84)]'
                : 'shadow-[inset_0_0_140px_rgba(0,0,0,0.68)]';
            const lineColor =
              optic === 'nvg'
                ? 'border-emerald-300 text-[#bfd9a0]'
                : optic === 'whot'
                ? 'border-slate-100 text-[#ede7d5]'
                : 'border-amber-300 text-[#e8c682]';
            const barAccent =
              optic === 'nvg'
                ? 'bg-emerald-400'
                : optic === 'whot'
                ? 'bg-slate-100'
                : 'bg-[#f0ad42]';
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
                <div className="absolute top-3 left-3 right-3 flex flex-wrap items-center justify-between gap-2 px-4 py-2 rounded-[2px] bg-[#090d12]/90 border border-[#4c564e]/80 shadow-xl pointer-events-auto">
                  <div className="flex items-center gap-4 text-xs font-mono tabular-nums">
                    <span className={`inline-flex items-center gap-1.5 font-bold tracking-wider uppercase ${optic === 'nvg' ? 'text-[#9ec278]' : optic === 'whot' ? 'text-white' : 'text-[#f0ad42]'}`}>
                      <Plane className="w-4 h-4" />
                      AC-130 Spectre
                    </span>
                    <span className="text-[#c9c0a8] hidden sm:inline">
                      HDG {String(ac.headingDeg).padStart(3, '0')}°
                    </span>
                    <span className="text-[#9a927d] hidden md:inline">
                      ORB {ac.orbitX.toFixed(0)}, {ac.orbitZ.toFixed(0)}
                    </span>
                  </div>

                  {/* Sortie Fuel / Time Remaining */}
                  <div className="flex items-center gap-2.5 min-w-[160px]">
                    <span className="font-mono text-[10px] uppercase tracking-wider text-[#9a927d]">Sortie</span>
                    <div className="w-24 sm:w-32 h-2 rounded-sm bg-[#282f28] overflow-hidden">
                      <div
                        className={`h-full transition-all duration-100 ${ac.sortieRemaining < 6 ? 'bg-rose-400' : barAccent}`}
                        style={{ width: `${sortiePct}%` }}
                      />
                    </div>
                    <span className={`font-mono text-xs font-bold tabular-nums w-9 text-right ${ac.sortieRemaining < 6 ? 'text-[#d96963]' : 'text-white'}`}>
                      {Math.floor(ac.sortieRemaining / 60)}:{String(Math.floor(ac.sortieRemaining % 60)).padStart(2, '0')}
                    </span>
                  </div>

                  {/* Optic & Exit Controls */}
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => engineRef.current?.setGunnerView(ac.gunner ? null : 'ac130')}
                      className="px-2.5 py-1 rounded border border-[#7c9e59] bg-[#3a4a2c]/90 hover:bg-[#48602f] text-[#ede7d5] font-mono text-[11px] font-semibold tracking-wide cursor-pointer transition-colors"
                    >
                      {ac.gunner ? 'Tactical view' : 'Gunner view'} <span className="text-[#9a927d]">[V]</span>
                    </button>
                    <button
                      onClick={() => engineRef.current?.cycleAc130Optic()}
                      className="px-2.5 py-1 rounded border border-[#5d685f] bg-[#1a1f19]/90 hover:bg-[#282f28] text-[#ede7d5] font-mono text-[11px] font-semibold tracking-wide cursor-pointer transition-colors"
                    >
                      Optic: {opticLabel} <span className="text-[#9a927d]">[T]</span>
                    </button>
                    <button
                      onClick={() => engineRef.current?.exitAc130Mode(true)}
                      className="px-2.5 py-1 rounded border border-[#9e2a24]/70 bg-[#9e2a24]/20 hover:bg-[#9e2a24]/35 text-[#e8b0ac] font-mono text-[11px] font-semibold tracking-wide cursor-pointer transition-colors"
                    >
                      Exit <span className="text-[#d96963]/80">[ESC]</span>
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
                  <div className="flex items-stretch gap-2 p-1.5 rounded-[2px] bg-[#090d12]/92 border border-[#4c564e]/85 shadow-2xl pointer-events-auto">
                    {ac.weapons.map((w, idx) => {
                      const active = ac.weapon === w.id;
                      return (
                        <button
                          key={w.id}
                          onClick={() => engineRef.current?.setAc130Weapon(w.id)}
                          className={`w-[120px] sm:w-[152px] px-3 py-2 rounded-[2px] border text-left transition-all cursor-pointer ${
                            active
                              ? optic === 'nvg'
                                ? 'bg-[#5f7d43]/20 border-[#7c9e59]'
                                : optic === 'whot'
                                ? 'bg-slate-200/18 border-white'
                                : 'bg-[#d99026]/20 border-[#d99026]'
                              : 'bg-[#1a1f19]/75 border-[#4c564e] hover:border-[#7d7762]'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-1 mb-1">
                            <span className={`font-mono text-[11px] font-bold truncate ${active ? 'text-white' : 'text-[#c9c0a8]'}`}>
                              {w.label}
                            </span>
                            <span className="font-mono text-[10px] text-[#9a927d] shrink-0">[{idx + 1}]</span>
                          </div>
                          <div className="flex items-center justify-between text-[10px] font-mono tabular-nums mb-1">
                            <span className="text-[#dfd8c4]">∞ AMMO</span>
                            <span className="text-[#9a927d]">
                              {w.id === 'gatling_25' ? 'FAST' : w.id === 'bofors_40' ? 'AP' : 'SPLASH'}
                            </span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                  <div className="text-[11px] font-mono text-[#dfd8c4]/85 bg-[#090d12]/80 px-3 py-0.5 rounded whitespace-nowrap">
                    WASD Fly Orbit · Move to aim · Hold to fire · 1/2/3 Weapon · V View · T Optic · Esc Exit
                  </div>
                </div>
              </div>
            );
          })()}

          {/* Subtle Pulsing Purple Perimeter Glow (Wave 10+ hidden Void Syphoner cave signal) */}
          {snap.voidCave?.signalActive && !snap.ac130?.active && (
            <div
              className="pointer-events-none fixed inset-0 z-10 animate-pulse"
              style={{
                boxShadow: 'inset 0 0 90px 18px rgba(168, 85, 247, 0.38)',
              }}
            />
          )}

          {/* Vanguard Mech Manual Pilot HUD */}
          {snap.mechPilot && (
            <>
              {/* Persistent Exit Pilot Mode button pinned top-center */}
              <div className="pointer-events-auto fixed top-1/4 left-1/2 -translate-x-1/2 z-50">
                <button
                  onClick={() => engineRef.current?.exitMechPilotMode()}
                  className="px-4 py-2 border border-[#f0b4b0]/60 bg-[#9e2a24]/90 text-white font-stencil text-xs font-bold uppercase tracking-[0.14em] cursor-pointer shadow-[0_0_20px_rgba(158,42,36,0.6)] hover:bg-[#b5332c] transition-colors"
                >
                  [EXIT PILOT MODE (BACKSPACE)]
                </button>
              </div>
              <div className="pointer-events-auto fixed bottom-20 left-1/2 -translate-x-1/2 z-30 w-[94vw] max-w-md bg-transparent border-0 p-3">
              <div className="flex items-center justify-between gap-2 mb-2">
                <div className="flex items-center gap-2">
                  <Cpu className="w-4 h-4 text-[#38bdf8]" />
                  <span className="font-stencil text-xs font-extrabold tracking-[0.14em] text-[#e0f2fe]">
                    {snap.mechPilot.docking
                      ? 'CONTROL DRONE DOCKING...'
                      : snap.mechPilot.undocking
                      ? 'CONTROL DRONE UNDOCKING...'
                      : 'VANGUARD MECH PILOT ACTIVE'}
                  </span>
                </div>
                <button
                  onClick={() => engineRef.current?.exitMechPilotMode()}
                  className="px-2.5 py-1 border border-[#f0b4b0]/50 bg-[#9e2a24]/85 text-white font-mono text-[10px] font-bold uppercase cursor-pointer"
                >
                  Exit [Backspace]
                </button>
              </div>
              <div className="grid grid-cols-2 gap-2 mb-2 font-mono text-[10px] tabular-nums">
                <div className="border border-[#2b4c5e] bg-black/40 p-2">
                  <div className="flex justify-between text-[#b8d8e8] mb-1">
                    <span>{snap.mechPilot.reloading ? 'RELOADING' : 'AUTOCANNONS'}</span>
                    <span>{snap.mechPilot.reloading ? `${Math.round(snap.mechPilot.reloadProgress * 100)}%` : `${snap.mechPilot.ammo}/${snap.mechPilot.maxAmmo}`}</span>
                  </div>
                  <div className="h-1.5 bg-slate-900 overflow-hidden">
                    <div
                      className={`h-full ${snap.mechPilot.reloading ? 'bg-amber-400' : 'bg-[#38bdf8]'}`}
                      style={{
                        width: `${snap.mechPilot.reloading ? snap.mechPilot.reloadProgress * 100 : (snap.mechPilot.ammo / Math.max(1, snap.mechPilot.maxAmmo)) * 100}%`,
                      }}
                    />
                  </div>
                </div>
                <button
                  disabled={
                    !snap.mechPilot.active ||
                    ((snap.mechPilot.variant ?? 'default') === 'default'
                      ? (snap.mechPilot.shieldBashCooldown ?? 0) > 0
                      : snap.mechPilot.variant === 'titan'
                      ? (snap.mechPilot.podLCooldown ?? 0) > 0 && (snap.mechPilot.podRCooldown ?? 0) > 0
                      : !!snap.mechPilot.lockingOn || snap.mechPilot.rocketCooldown > 0)
                  }
                  onClick={() => engineRef.current?.fireMechRocketSalvo()}
                  className={`border p-2 font-bold uppercase transition ${
                    snap.mechPilot.active &&
                    ((snap.mechPilot.variant ?? 'default') === 'default'
                      ? (snap.mechPilot.shieldBashCooldown ?? 0) <= 0
                      : snap.mechPilot.variant === 'titan'
                      ? (snap.mechPilot.podLCooldown ?? 0) <= 0 || (snap.mechPilot.podRCooldown ?? 0) <= 0
                      : !snap.mechPilot.lockingOn && snap.mechPilot.rocketCooldown <= 0)
                      ? 'border-[#f0ad42] bg-[#362813] text-[#f0ad42] cursor-pointer hover:bg-[#4a371b]'
                      : 'border-[#334155] bg-black/40 text-[#64748b] cursor-not-allowed'
                  }`}
                >
                  {(snap.mechPilot.variant ?? 'default') === 'default'
                    ? (snap.mechPilot.shieldBashCooldown ?? 0) > 0
                      ? `BASH ${(snap.mechPilot.shieldBashCooldown ?? 0).toFixed(1)}s`
                      : 'SHIELD BASH [F]'
                    : snap.mechPilot.variant === 'titan'
                    ? (snap.mechPilot.podLCooldown ?? 0) <= 0 && (snap.mechPilot.podRCooldown ?? 0) <= 0
                      ? 'POD L+R READY [F]'
                      : (snap.mechPilot.podLCooldown ?? 0) <= 0
                      ? `POD L READY · R ${(snap.mechPilot.podRCooldown ?? 0).toFixed(0)}s`
                      : (snap.mechPilot.podRCooldown ?? 0) <= 0
                      ? `POD R READY · L ${(snap.mechPilot.podLCooldown ?? 0).toFixed(0)}s`
                      : `PODS ${Math.min(snap.mechPilot.podLCooldown ?? 0, snap.mechPilot.podRCooldown ?? 0).toFixed(1)}s`
                    : snap.mechPilot.lockingOn
                    ? 'LOCKING...'
                    : snap.mechPilot.rocketCooldown > 0
                    ? `HOMING ${snap.mechPilot.rocketCooldown.toFixed(1)}s`
                    : 'HOMING SALVO [F]'}
                </button>
              </div>
              <div className="mt-2 flex items-center justify-center gap-2 text-[9px] font-mono uppercase tracking-wider text-cyan-200">
                <span>LEG</span>
                <div className="relative h-1 w-28 overflow-hidden border border-cyan-400/60 bg-transparent">
                  <div className="absolute left-1/2 top-0 h-full w-px bg-amber-300" />
                  <div className="absolute left-[46%] top-0 h-full w-[8%] bg-cyan-300" />
                </div>
                <span>CAMERA</span>
              </div>
              <div className="text-center font-mono text-[9px] text-[#94b4c4] uppercase tracking-wider">
                WASD · A/S Back/Forward · A/D Strafe · Mouse Look · LMB Fire · F / FIRE SALVO · Backspace Exit
              </div>
            </div>
          </>
          )}

          {/* Missing Cave Proximity / Active Anomaly HUD Prompts */}
          {!snap.saviorCutscene?.active && !snap.ac130?.active && snap.voidCave?.present && (
            <>
              {snap.voidCave.activated && (
                <div className="absolute top-[60px] right-3 z-10 px-3 py-1.5 rounded-[2px] bg-[#1d0f28]/95 border border-[#8a7654]/70 shadow-lg flex items-center gap-2 text-xs font-mono pointer-events-none">
                  <Zap className="w-3.5 h-3.5 text-[#d4be94]" />
                  <span className="font-bold text-[#d4be94] tracking-wide">VOID ANOMALY · ENEMIES 3× HP</span>
                </div>
              )}
              {!snap.voidCave.activated && snap.voidCave.near && (
                <div className="absolute top-24 left-1/2 -translate-x-1/2 z-20 flex items-center gap-3 px-4 py-2.5 rounded-[2px] bg-[#160e20]/96 border border-[#8a7654]/80 shadow-2xl pointer-events-auto">
                  <div className="text-xs">
                    <div className="font-mono font-bold tracking-wider text-[#d4be94] uppercase">
                      Missing Cave Discovered
                    </div>
                    <div className="text-[#dfd8c4] text-[11px]">
                      Unsealing the cave makes all enemies <strong className="text-[#d96963]">3× stronger</strong>. Defeat the boss to unlock Void Syphoner!
                    </div>
                  </div>
                  <button
                    onClick={() => engineRef.current?.interactWithMissingCave()}
                    className="px-3.5 py-2 rounded-[2px] bg-[#7c6848] hover:bg-[#7c6848] text-[#16140f] font-mono text-xs font-bold uppercase tracking-wide cursor-pointer shrink-0 transition-colors"
                  >
                    Unseal Cave [F]
                  </button>
                </div>
              )}
            </>
          )}

          {/* Flood Warning 3.5s Telegraph Banner */}
          {snap.floodWarning?.active && (
            <div className="pointer-events-none absolute top-[118px] left-1/2 -translate-x-1/2 z-30 flex items-center gap-3 px-5 py-2.5 bg-sky-950/95 border-2 border-sky-400 rounded-[2px] shadow-2xl animate-pulse">
              <Waves className="w-5 h-5 text-sky-300 shrink-0" />
              <div className="font-mono text-xs sm:text-sm font-bold tracking-wider text-sky-100 uppercase">
                FLOOD WARNING · LOW GROUND SUBMERGES IN {snap.floodWarning.remaining.toFixed(1)}s — CLIFF &amp; WATER SAFE
              </div>
            </div>
          )}

          {/* Golden Gate Bridge Convoy Escort Progress HUD */}
          {snap.convoyEscort?.active && (() => {
            const ce = snap.convoyEscort;
            return (
              <div className="pointer-events-none absolute top-[62px] left-1/2 -translate-x-1/2 z-20 flex flex-wrap items-center justify-center gap-3 border border-amber-400/70 bg-[#1a1610]/92 px-3.5 py-1.5 shadow-xl">
                <div className="font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-amber-300">
                  {ce.state === 'cleared'
                    ? 'CONVOY CLEARED'
                    : ce.state === 'repairing'
                    ? `HOLD & REPAIR · CP ${ce.checkpointIndex + 1}/${ce.totalCheckpoints}`
                    : `CONVOY ADVANCING · CP ${Math.min(ce.totalCheckpoints, ce.checkpointIndex + 1)}/${ce.totalCheckpoints}`}
                </div>
                <div className="flex items-center gap-1">
                  {Array.from({ length: ce.totalCheckpoints }).map((_, i) => (
                    <div
                      key={i}
                      className={`h-2.5 w-4 border ${
                        i < ce.checkpointIndex || ce.state === 'cleared'
                          ? 'border-emerald-400 bg-emerald-500/80'
                          : i === ce.checkpointIndex && ce.state === 'repairing'
                          ? 'border-amber-300 bg-amber-400/70 animate-pulse'
                          : 'border-[#5a503f] bg-[#2a241b]'
                      }`}
                    />
                  ))}
                </div>
                {ce.state === 'repairing' && (
                  <div className="flex items-center gap-2">
                    <div className="h-2 w-24 overflow-hidden border border-amber-400/60 bg-[#2b2214]">
                      <div
                        className="h-full bg-gradient-to-r from-amber-500 to-yellow-300 transition-[width] duration-150"
                        style={{ width: `${Math.round(ce.progress * 100)}%` }}
                      />
                    </div>
                    <span className="font-mono text-[10px] font-bold text-amber-100">
                      {ce.repairTimer.toFixed(1)}s
                    </span>
                  </div>
                )}
              </div>
            );
          })()}

          {/* Detour: Stranded World — On-Foot Commander, Scrap, Ship Repair & Wave 13 Cannon HUD */}
          {snap.detour?.active && !snap.detour.cutsceneActive && !snap.ac130?.active && (() => {
            const dt = snap.detour!;
            const o2Low = dt.oxygen <= 28;
            const heatHigh = dt.heat >= 78;
            const canO2 = snap.cash >= dt.refillO2Cost && dt.oxygen < 99;
            const canVent = snap.cash >= dt.ventHeatCost && dt.heat > 10;
            const canRepair = dt.repairStage < dt.maxRepairStages && snap.cash >= dt.repairCost;
            return (
              <>
                <div className="pointer-events-auto absolute top-[62px] left-1/2 -translate-x-1/2 z-10 flex flex-wrap items-center justify-center gap-2 px-3 py-1.5 bg-[#150d1e]/95 border border-purple-500/50 rounded-[2px] shadow-xl max-w-[96vw]">
                  {/* Weapon Toggle: [1] Combat Rifle vs [2] Tactical Field Radio */}
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => engineRef.current?.setDetourWeaponMode('rifle')}
                      className={`px-2 py-1 rounded text-[10px] font-mono font-bold border cursor-pointer transition-colors ${
                        dt.weaponMode === 'rifle'
                          ? 'bg-sky-500/30 border-sky-400 text-sky-100'
                          : 'bg-[#1b1326] border-[#4c3e5e] text-[#b4a7c4] hover:text-white'
                      }`}
                    >
                      [1] RIFLE {dt.reloading ? 'RELOAD…' : `${dt.ammo}/${dt.maxAmmo}`}
                    </button>
                    <button
                      onClick={() => engineRef.current?.setDetourWeaponMode('radio')}
                      className={`px-2 py-1 rounded text-[10px] font-mono font-bold border cursor-pointer transition-colors ${
                        dt.weaponMode === 'radio'
                          ? 'bg-amber-500/30 border-amber-400 text-amber-100'
                          : 'bg-[#1b1326] border-[#4c3e5e] text-[#b4a7c4] hover:text-white'
                      }`}
                    >
                      [2] RADIO
                    </button>
                  </div>

                  <div className="w-px h-6 bg-purple-500/30 hidden sm:block" />

                  {/* Scrap Counter */}
                  <div className="text-[10px] font-mono text-fuchsia-300 font-bold px-1.5 whitespace-nowrap">
                    SCRAP: {dt.scrapCollected}
                  </div>

                  <div className="w-px h-6 bg-purple-500/30 hidden sm:block" />

                  {/* Oxygen Gauge */}
                  <div className="flex items-center gap-1.5">
                    <div className="w-16 sm:w-20">
                      <div className="flex justify-between text-[9px] font-mono leading-none mb-0.5">
                        <span className={o2Low ? 'text-[#d96963] font-bold' : 'text-[#c2ac7c]'}>O₂</span>
                        <span className={`tabular-nums ${o2Low ? 'text-[#d96963] font-bold' : 'text-[#dfd8c4]'}`}>{dt.oxygen}%</span>
                      </div>
                      <div className="h-1.5 rounded-full bg-[#282f28] overflow-hidden">
                        <div className={`h-full ${o2Low ? 'bg-rose-400' : 'bg-[#c2ac7c]'}`} style={{ width: `${dt.oxygen}%` }} />
                      </div>
                    </div>
                    <button
                      disabled={!canO2}
                      onClick={() => engineRef.current?.refillDetourOxygen()}
                      className={`px-1.5 py-0.5 rounded text-[9px] font-mono font-bold border whitespace-nowrap ${
                        canO2 ? 'bg-[#c2ac7c]/20 border-[#9a8458]/70 text-[#c2ac7c] cursor-pointer' : 'bg-[#1a1f19] border-[#4c564e] text-[#7d7868] cursor-not-allowed'
                      }`}
                    >
                      +${dt.refillO2Cost}
                    </button>
                  </div>

                  {/* Thermal Gauge */}
                  <div className="flex items-center gap-1.5">
                    <div className="w-16 sm:w-20">
                      <div className="flex justify-between text-[9px] font-mono leading-none mb-0.5">
                        <span className={heatHigh ? 'text-orange-300 font-bold' : 'text-[#f0ad42]'}>HEAT</span>
                        <span className={`tabular-nums ${heatHigh ? 'text-[#d96963] font-bold' : 'text-[#dfd8c4]'}`}>{dt.heat}%</span>
                      </div>
                      <div className="h-1.5 rounded-full bg-[#282f28] overflow-hidden">
                        <div className={`h-full ${dt.heat >= 90 ? 'bg-[#9e2a24]' : heatHigh ? 'bg-orange-400' : 'bg-[#f0ad42]'}`} style={{ width: `${dt.heat}%` }} />
                      </div>
                    </div>
                    <button
                      disabled={!canVent}
                      onClick={() => engineRef.current?.ventDetourThermals()}
                      className={`px-1.5 py-0.5 rounded text-[9px] font-mono font-bold border whitespace-nowrap ${
                        canVent ? 'bg-[#d99026]/20 border-[#d99026]/70 text-[#e8c682] cursor-pointer' : 'bg-[#1a1f19] border-[#4c564e] text-[#7d7868] cursor-not-allowed'
                      }`}
                    >
                      -${dt.ventHeatCost}
                    </button>
                  </div>

                  {/* Ship Repair Progress */}
                  <div className="flex items-center gap-1.5">
                    <div className="w-20">
                      <div className="flex justify-between text-[9px] font-mono leading-none mb-0.5">
                        <span className="text-[#9ec278]">SHIP</span>
                        <span className="tabular-nums text-[#bfd9a0]">{dt.repairPct}%</span>
                      </div>
                      <div className="h-1.5 rounded-full bg-[#282f28] overflow-hidden">
                        <div className="h-full bg-emerald-400" style={{ width: `${dt.repairPct}%` }} />
                      </div>
                    </div>
                    <button
                      disabled={!canRepair}
                      onClick={() => engineRef.current?.repairDetourShip()}
                      className={`px-2 py-0.5 rounded text-[9px] font-mono font-bold border whitespace-nowrap ${
                        dt.repairStage >= dt.maxRepairStages
                          ? 'bg-[#5f7d43]/25 border-[#7c9e59]/70 text-[#bfd9a0]'
                          : canRepair
                          ? 'bg-[#5f7d43]/30 hover:bg-[#5f7d43]/45 border-[#7c9e59]/75 text-[#bfd9a0] cursor-pointer'
                          : 'bg-[#1a1f19] border-[#4c564e] text-[#7d7868] cursor-not-allowed'
                      }`}
                    >
                      {dt.repairStage >= dt.maxRepairStages ? 'REPAIRED' : `Repair $${dt.repairCost}`}
                    </button>
                  </div>
                </div>

                {/* Wave 13 Dropship Cannon & Wing Integrity Panel */}
                {dt.repairStage >= dt.maxRepairStages && snap.wave >= 13 && !dt.megaBeamActive && (
                  <div className="pointer-events-auto absolute top-[116px] left-1/2 -translate-x-1/2 z-20 flex flex-wrap items-center justify-center gap-2 px-4 py-2 bg-[#1e0b1f]/95 border-2 border-amber-400/80 rounded-[2px] shadow-2xl">
                    <span className="font-mono text-[10px] font-bold text-amber-300 uppercase">
                      DROPSHIP CANNON
                    </span>
                    {(['left_wing', 'body', 'right_wing'] as const).map((tgt) => (
                      <button
                        key={tgt}
                        onClick={() => engineRef.current?.setDetourCannonTarget(tgt)}
                        className={`px-2 py-1 rounded text-[10px] font-mono font-bold border cursor-pointer ${
                          dt.cannonTarget === tgt
                            ? 'bg-amber-400 text-[#120b18] border-amber-200'
                            : 'bg-[#2a152b] text-amber-100 border-amber-500/40'
                        }`}
                      >
                        {tgt === 'left_wing' ? `L-WING ${dt.leftWingPct}%` : tgt === 'right_wing' ? `R-WING ${dt.rightWingPct}%` : 'BODY'}
                      </button>
                    ))}
                    <button
                      disabled={!dt.cannonReady || dt.cannonCooldown > 0}
                      onClick={() => engineRef.current?.fireDetourCannon()}
                      className={`px-3 py-1 rounded text-[10px] font-mono font-bold border whitespace-nowrap ${
                        dt.cannonReady && dt.cannonCooldown <= 0
                          ? 'bg-rose-500 hover:bg-rose-400 border-rose-200 text-white cursor-pointer animate-pulse'
                          : 'bg-[#231823] border-[#5c485c] text-[#9a869a] cursor-not-allowed'
                      }`}
                    >
                      {dt.cannonCooldown > 0 ? `RELOAD ${dt.cannonCooldown.toFixed(1)}s` : 'FIRE CANNON [E]'}
                    </button>
                  </div>
                )}

                {/* 5.0s Omega Mega-Beam Sprint Alert */}
                {dt.megaBeamActive && (
                  <div className="pointer-events-none absolute top-[120px] left-1/2 -translate-x-1/2 z-30 flex flex-col items-center gap-1 px-6 py-3 bg-rose-950/95 border-2 border-rose-400 rounded-[2px] shadow-2xl animate-pulse">
                    <div className="font-mono text-sm font-bold text-rose-100 tracking-wider uppercase">
                      OMEGA MEGA-BEAM IN {dt.megaBeamTimer.toFixed(1)}s — {dt.commanderInRamp ? 'SAFE INSIDE RAMP!' : 'SPRINT TO DROPSHIP RAMP!'}
                    </div>
                    <div className="font-mono text-[10px] text-amber-200">
                      {dt.wingsCrippled ? 'WINGS CRIPPLED · CLEAN ESCAPE READY' : 'WINGS INTACT · RISK OF DRAGGED DOWN'}
                    </div>
                  </div>
                )}
              </>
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
                ? 'text-[#d96963] border-[#9e2a24]/70'
                : dt.cutsceneBeat === 'swarm'
                ? 'text-[#f0ad42] border-[#d99026]/70'
                : 'text-[#9ec278] border-[#7c9e59]/70';
            return (
              <div className="pointer-events-auto fixed inset-0 z-30 flex flex-col justify-between">
                <div className="bg-black/92 px-6 py-4 flex items-center justify-between border-b border-orange-500/35">
                  <div className="flex items-center gap-3">
                    <span className="px-2 py-0.5 rounded bg-purple-500/20 border border-purple-400/60 text-purple-200 font-mono text-[10px] font-bold tracking-widest uppercase">
                      Event · Detour: Stranded World
                    </span>
                    <span className="text-xs font-mono text-[#c9c0a8] uppercase tracking-wider">
                      Flat Alien World · 3 Converging Paths
                    </span>
                  </div>
                  <button
                    onClick={() => engineRef.current?.skipDetourCutscene()}
                    className="px-3.5 py-1.5 rounded-[2px] bg-[#282f28] hover:bg-[#374037] border border-[#5d685f] text-xs font-mono font-semibold text-[#ede7d5] cursor-pointer transition-colors"
                  >
                    Skip Cutscene [Space]
                  </button>
                </div>

                <div className="bg-black/92 px-6 py-5 border-t border-orange-500/35 flex flex-col items-center gap-2.5 text-center">
                  <div className={`px-3 py-0.5 rounded border font-mono text-[11px] font-bold tracking-widest uppercase ${accent}`}>
                    {dt.cutsceneTitle}
                  </div>
                  <p className="text-sm sm:text-base text-[#ede7d5] max-w-2xl leading-relaxed">
                    {dt.cutsceneBody}
                  </p>
                  <div className="w-full max-w-xl h-1 rounded-full bg-[#282f28] overflow-hidden mt-1">
                    <div className="h-full bg-orange-400 transition-all duration-100" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              </div>
            );
          })()}

          {/* Void Syphoner Savior Cutscene Cinematic Overlay */}
          {snap.saviorCutscene?.active && (() => {
            const sc = snap.saviorCutscene!;
            const pct = sc.duration > 0 ? Math.max(0, Math.min(100, (sc.elapsed / sc.duration) * 100)) : 0;
            const accent =
              sc.beat === 'power_loss'
                ? 'text-[#d96963] border-[#9e2a24]/70'
                : sc.beat === 'rift_open'
                ? 'text-[#d4be94] border-[#8a7654]/70'
                : sc.beat === 'revive'
                ? 'text-[#c2ac7c] border-[#9a8458]/70'
                : 'text-[#f0ad42] border-[#d99026]/80';
            return (
              <div className="absolute inset-0 z-30 pointer-events-none flex flex-col justify-between overflow-hidden select-none">
                {/* Cinematic Top Letterbox Bar */}
                <div className="w-full h-14 sm:h-16 bg-black/95 border-b border-[#343b35]/80 flex items-center justify-between px-5 pointer-events-auto">
                  <div className="flex items-center gap-3 font-mono text-xs tracking-widest uppercase">
                    <span className={`font-bold ${sc.droneOnline ? 'text-[#9ec278]' : 'text-[#d96963]'}`}>
                      {sc.droneOnline ? 'DRONE ONLINE · 100%' : 'DRONE STATUS · OFFLINE'}
                    </span>
                    <span className="text-[#7d7868] hidden sm:inline">·</span>
                    <span className="text-[#d4be94]/90 hidden sm:inline">MISSING CAVE FINALE</span>
                  </div>
                  <button
                    onClick={() => engineRef.current?.skipSaviorCutscene()}
                    className="px-3 py-1 rounded border border-[#5d685f] bg-[#1a1f19] hover:bg-[#282f28] text-[#dfd8c4] font-mono text-[11px] font-semibold tracking-wider uppercase cursor-pointer transition-colors"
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
                  <div className="mx-auto my-auto px-7 py-4 rounded-[2px] bg-[#0d0714]/92 border-2 border-[#8a7654]/90 text-center shadow-2xl">
                    <div className="font-mono text-[11px] tracking-[0.28em] text-[#f0ad42] uppercase mb-1">
                      Savior of the Drone
                    </div>
                    <div
                      className="text-3xl sm:text-5xl font-bold text-white tracking-tight"
                      style={{ fontFamily: 'var(--font-display)' }}
                    >
                      VOID SYPHONER UNLOCKED
                    </div>
                    <div className="font-mono text-xs text-[#9ec278] mt-1.5">
                      +1,000 CR · Void Savior Badge Earned
                    </div>
                  </div>
                )}

                {/* Cinematic Bottom Letterbox Caption Bar */}
                <div className="w-full bg-black/95 border-t border-[#343b35]/80 px-5 sm:px-8 py-4 space-y-2.5">
                  <div className="max-w-3xl mx-auto text-center">
                    <div className={`inline-block font-mono text-xs font-bold tracking-[0.2em] uppercase border-b pb-0.5 mb-1 ${accent}`}>
                      {sc.captionTitle}
                    </div>
                    <p className="text-sm sm:text-base text-[#ede7d5] leading-snug">
                      {sc.captionBody}
                    </p>
                  </div>
                  <div className="max-w-xl mx-auto h-1.5 rounded-sm bg-[#282f28] overflow-hidden">
                    <div
                      className={`h-full transition-all duration-100 ${
                        sc.beat === 'power_loss'
                          ? 'bg-[#9e2a24]'
                          : sc.beat === 'rift_open'
                          ? 'bg-[#7c6848]'
                          : sc.beat === 'revive'
                          ? 'bg-[#c2ac7c]'
                          : 'bg-[#f0ad42]'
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
          <div className="pointer-events-auto absolute inset-0 z-30 flex items-center justify-center bg-[#0c0f0b]/82 p-4 sm:p-6">
            <div className="fob-panel max-h-[90vh] w-full max-w-2xl overflow-y-auto p-0">
              <div className={`h-2 w-full ${snap.phase === 'victory' ? 'fob-hazard' : 'fob-hazard-red'}`} />
              <div className="p-5 sm:p-6">
              {/* Header with Stamped Report Badge */}
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-[#4c564e] pb-3">
                <div>
                  <p className="mb-0.5 font-mono text-[10px] uppercase tracking-[0.18em] text-[#c2ac7c]">
                    AFTER-ACTION REPORT · {snap.phase === 'victory' ? 'SECTOR SECURED' : 'BASE OVERRUN'}
                  </p>
                  <div className="flex flex-wrap items-center gap-3">
                    <h2 className="font-stencil text-4xl font-extrabold leading-none text-[#ede7d5]">
                      {snap.phase === 'victory' ? 'VICTORY' : 'DEFEAT'}
                    </h2>
                    <StampedReportBadge
                      label={snap.phase === 'victory' ? 'SECTOR SECURED' : 'BASE OVERRUN'}
                      tone={snap.phase === 'victory' ? 'victory' : 'defeat'}
                    />
                  </div>
                </div>
                <div className="space-y-1 text-right font-mono text-xs tabular-nums">
                  <div className="text-[#c9c0a8]">
                    {DIFFICULTY_DEFINITIONS[snap.difficulty].name} · {MAP_DEFINITIONS[snap.mapId].name}
                  </div>
                  {snap.isSandbox ? (
                    <span className="text-[#c2ac7c]">SANDBOX — NO REWARDS</span>
                  ) : (
                    <div className="font-bold text-[#f0ad42]">
                      +{snap.matchCreditsEarned} CR · +{snap.matchXpEarned} XP
                    </div>
                  )}
                </div>
              </div>

              {snap.phase === 'victory' && snap.activeChallenge && (
                <div className="mb-4 px-3 py-2 rounded-[2px] bg-[#d99026]/15 border border-[#d99026]/50 text-[#e8c682] text-xs font-mono font-semibold flex flex-col items-center justify-center gap-0.5 text-center">
                  <div className="flex items-center gap-2">
                    <Crown className="w-4 h-4 text-[#f0ad42] shrink-0" />
                    Tier 6 Unlocked: {TOWER_CONFIGS[snap.activeChallenge.unlocksTower].name} (
                    {TIER6_UPGRADES[snap.activeChallenge.unlocksTower].name})
                  </div>
                  <div className="text-[11px] text-[#9ec278] font-normal">
                    Modifier Unlocked: {snap.activeChallenge.modifierName} (+15% CR &amp; XP in Normal Matches)
                  </div>
                </div>
              )}

              {snap.phase === 'victory' && snap.isProjectMire && (
                <div className="mb-4 px-3 py-2 rounded-[2px] bg-[#5f7d43]/15 border border-[#7c9e59]/50 text-[#bfd9a0] text-xs font-mono font-semibold flex flex-col items-center justify-center gap-1 text-center">
                  <div className="flex items-center gap-2">
                    <Droplets className="w-4 h-4 text-[#9ec278] shrink-0" />
                    Project Mire Cleared · MARKSMAN Tower, +1 Mutagen Core &amp; Recon Sniper Tier 6 Unlocked
                  </div>
                  {snap.mireBadgeAwarded && (
                    <div className="inline-flex items-center gap-1.5 text-[11px] text-[#f0ad42]">
                      <Award className="w-3.5 h-3.5 text-[#f0ad42]" />
                      Hidden Challenge Complete: MIRE PURIST Badge Earned
                    </div>
                  )}
                </div>
              )}

              {snap.phase === 'victory' && snap.detour?.active && snap.detour.ending === 'good' && (
                <div className="mb-4 px-3 py-2 rounded-[2px] bg-emerald-500/15 border border-emerald-400/55 text-emerald-200 text-xs font-mono font-semibold flex flex-col items-center justify-center gap-1 text-center">
                  <div className="flex items-center gap-2">
                    <Award className="w-4 h-4 text-emerald-300 shrink-0" />
                    CLEAN ESCAPE · Wings Crippled · MELTDOWN Tower Unlocked, Clean Escape Badge &amp; +1,200 CR
                  </div>
                </div>
              )}

              {snap.phase === 'victory' && snap.detour?.active && snap.detour.ending !== 'good' && (
                <div className="mb-4 px-3 py-2 rounded-[2px] bg-orange-500/15 border border-orange-400/55 text-orange-200 text-xs font-mono font-semibold flex flex-col items-center justify-center gap-1 text-center">
                  <div className="flex items-center gap-2">
                    <Flame className="w-4 h-4 text-orange-300 shrink-0" />
                    DRAGGED DOWN · Bad Ending Badge Earned Only (Cripple both wings on Wave 13 to unlock Meltdown)
                  </div>
                </div>
              )}

              {snap.phase === 'defeat' && snap.detour?.active && snap.detour.ending === 'vaporized' && (
                <div className="mb-4 px-3 py-2 rounded-[2px] bg-rose-500/15 border border-rose-400/55 text-rose-200 text-xs font-mono font-semibold flex flex-col items-center justify-center gap-1 text-center">
                  <div className="flex items-center gap-2">
                    <Skull className="w-4 h-4 text-rose-300 shrink-0" />
                    VAPORIZED · Failed to reach the Dropship Boarding Ramp before the Omega Mega-Beam!
                  </div>
                </div>
              )}

              {snap.phase === 'victory' && snap.isHarborLeviathan && (
                <div className="mb-4 px-3 py-2 rounded-[2px] bg-[#5f7863]/15 border border-[#6f8672]/50 text-[#b6c9b4] text-xs font-mono font-semibold flex flex-col items-center justify-center gap-1 text-center">
                  <div className="flex items-center gap-2">
                    <Waves className="w-4 h-4 text-[#b6c9b4] shrink-0" />
                    Harbor Leviathan Cleared · LEVIATHAN Tower Unlocked &amp; +1,200 CR
                  </div>
                </div>
              )}

              {snap.phase === 'victory' && snap.activeNightmareChapter && (() => {
                const nm = snap.activeNightmareChapter;
                const nextChapter = nm.chapter < 4 ? NIGHTMARE_CHAPTERS.find((c) => c.chapter === nm.chapter + 1) : null;
                return (
                  <div className="mb-4 px-3.5 py-2.5 rounded-[2px] bg-[#9e2a24]/15 border border-[#9e2a24]/60 text-[#f0d0ce] text-xs font-mono font-semibold flex flex-col items-center justify-center gap-2 text-center">
                    <div className="flex flex-wrap items-center justify-center gap-2">
                      <Skull className="w-4 h-4 text-[#d96963] shrink-0" />
                      <span>
                        Nightmare Chapter {nm.roman} Cleared · {nm.title}
                      </span>
                    </div>
                    {nm.unlocksHarvester ? (
                      <div className="inline-flex items-center gap-1.5 text-[11px] text-[#f0ad42]">
                        <Crown className="w-3.5 h-3.5 text-[#f0ad42]" />
                        {nm.harvesterUnlockedNow
                          ? 'HARVESTER Tower & Nightmare Conqueror Badge Unlocked!'
                          : 'HARVESTER Tower Already Unlocked · Nightmare Campaign Complete'}
                      </div>
                    ) : nextChapter ? (
                      <div className="flex flex-wrap items-center justify-center gap-2">
                        <span className="text-[11px] text-[#9ec278] font-normal">
                          Chapter {nextChapter.roman} ({nextChapter.title}) Unlocked
                        </span>
                        <button
                          onClick={() => setConvoyState({ difficulty: 'expert', isSandbox: false })}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#9e2a24] hover:bg-[#9e2a24] text-white text-[11px] font-sans font-semibold transition-colors cursor-pointer"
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
                <div className="bg-[#161a15] border border-[#343b35] rounded-[2px] px-3 py-2 text-center">
                  <div className="text-[10px] text-[#9a927d]">Waves</div>
                  <div className="font-mono font-semibold text-sm text-white">
                    {snap.wave} / {snap.maxWaves}
                  </div>
                </div>
                <div className="bg-[#161a15] border border-[#343b35] rounded-[2px] px-3 py-2 text-center">
                  <div className="text-[10px] text-[#9a927d]">Kills</div>
                  <div className="font-mono font-semibold text-sm text-[#f0ad42]">{snap.totalKills}</div>
                </div>
                <div className="bg-[#161a15] border border-[#343b35] rounded-[2px] px-3 py-2 text-center">
                  <div className="text-[10px] text-[#9a927d]">Time</div>
                  <div className="font-mono font-semibold text-sm text-white">{formatTime(snap.elapsedTime)}</div>
                </div>
                <div className="bg-[#161a15] border border-[#343b35] rounded-[2px] px-3 py-2 text-center">
                  <div className="text-[10px] text-[#9a927d]">Total Dmg</div>
                  <div className="font-mono font-semibold text-sm text-[#b6c9b4]">
                    {(aar?.totalDamage ?? 0).toLocaleString()}
                  </div>
                </div>
                <div className="col-span-2 sm:col-span-1 bg-[#161a15] border border-[#343b35] rounded-[2px] px-3 py-2 text-center">
                  <div className="text-[10px] text-[#9a927d]">DMG / $100</div>
                  <div className="font-mono font-semibold text-sm text-[#9ec278]">
                    {aar?.overallEfficiency ?? 0}
                  </div>
                </div>
              </div>

              {/* Elite Mode Incident Badges */}
              {aar && (snap.difficulty === 'elite' || snap.difficulty === 'expert' || snap.difficulty === 'nightmare' || aar.towersDestroyed > 0 || aar.traitorsTurned > 0) && (
                <div className="flex flex-wrap items-center gap-2 mb-4 text-xs font-mono tabular-nums">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-[#9e2a24]/15 border border-[#9e2a24]/40 text-[#e8b0ac]">
                    <ShieldAlert className="w-3.5 h-3.5 text-[#d96963]" />
                    Towers Lost: {aar.towersDestroyed}
                  </span>
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-[#7c6848]/15 border border-[#8a7654]/40 text-[#d4be94]">
                    <Skull className="w-3.5 h-3.5 text-[#d4be94]" />
                    Traitors: {aar.traitorsEliminated} / {aar.traitorsTurned} Neutralized
                  </span>
                </div>
              )}

              {/* Damage Contribution Bar Graph */}
              {aar && (aar.rows.length > 0 || aar.airstrikeDamage > 0) && (
                <div className="bg-[#161a15] border border-[#343b35] rounded-[2px] p-3.5 mb-4">
                  <div className="flex items-center justify-between mb-2.5">
                    <h3 className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#dfd8c4]">
                      <BarChart3 className="w-3.5 h-3.5 text-[#f0ad42]" />
                      Damage Contribution Graph
                    </h3>
                    {aar.mvpTowerType && (
                      <span className="inline-flex items-center gap-1 text-[10px] font-mono text-[#f0ad42]">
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
                            <span className={isMvp ? 'text-[#f0ad42] font-semibold' : 'text-[#c9c0a8]'}>
                              {row.name}
                              {isMvp ? ' · MVP' : ''}
                            </span>
                            <span className="text-[#9a927d]">
                              <span className="text-white">{row.damage.toLocaleString()}</span> ({row.sharePct}%)
                            </span>
                          </div>
                          <div className="w-full h-2.5 bg-[#282f28]/90 rounded-sm overflow-hidden">
                            <div
                              className={`h-full rounded-sm transition-all duration-300 ${
                                isMvp ? 'bg-[#f0ad42]' : 'bg-[#7f9680]'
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
                          <span className="text-[#9a927d]">
                            <span className="text-white">{aar.airstrikeDamage.toLocaleString()}</span> (
                            {airstrikeShare}%)
                          </span>
                        </div>
                        <div className="w-full h-2.5 bg-[#282f28]/90 rounded-sm overflow-hidden">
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
                <div className="bg-[#161a15] border border-[#343b35] rounded-[2px] overflow-hidden mb-5">
                  <div className="max-h-44 overflow-y-auto">
                    <table className="w-full text-left text-[11px] font-mono tabular-nums">
                      <thead className="sticky top-0 bg-[#151c27] text-[#9a927d] border-b border-[#343b35]">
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
                          <tr key={row.type} className={row.type === aar.mvpTowerType ? 'bg-[#d99026]/8' : ''}>
                            <td className="py-1.5 px-3 text-[#dfd8c4] font-medium">{row.name}</td>
                            <td className="py-1.5 px-2 text-right text-white">{row.damage.toLocaleString()}</td>
                            <td className="py-1.5 px-2 text-right text-[#f0ad42]">{row.kills}</td>
                            <td className="py-1.5 px-2 text-right text-[#c9c0a8]">
                              ${row.invested.toLocaleString()}
                            </td>
                            <td className="py-1.5 px-2 text-right text-[#9ec278]">{row.efficiency}</td>
                            <td className="py-1.5 px-3 text-right text-[#d96963]">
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
                  onClick={() => {
                    engineRef.current?.playUiLatch();
                    engineRef.current?.restartCurrentMatch();
                  }}
                  className="fob-btn-amber inline-flex min-h-[44px] items-center gap-2 px-5 text-sm cursor-pointer"
                >
                  <RotateCcw className="h-4 w-4" />
                  QUICK RESTART
                </button>
                <button
                  onClick={() => {
                    engineRef.current?.playUiLatch();
                    handleReturnToMenu();
                  }}
                  className="fob-btn-steel inline-flex min-h-[44px] items-center gap-1.5 px-4 font-stencil text-sm font-bold text-[#ede7d5] cursor-pointer"
                >
                  <Home className="h-4 w-4" />
                  BASE MENU
                </button>
                <button
                  onClick={() => {
                    engineRef.current?.playUiLatch();
                    const next = MAP_LIST[(MAP_LIST.indexOf(snap.mapId) + 1) % MAP_LIST.length];
                    engineRef.current?.startGame(next, snap.difficulty, snap.isSandbox);
                  }}
                  className="fob-btn-steel inline-flex min-h-[44px] items-center gap-1.5 px-4 font-stencil text-sm font-bold text-[#ede7d5] cursor-pointer"
                >
                  NEXT SECTOR
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
              </div>
            </div>
          </div>
        );
      })()}

      {/* Void Syphoner Commander Discovery Cutscene (Step 2 of 3-Stage Unlock) */}
      {snap?.voidMinerCutsceneActive && (
        <div className="pointer-events-auto fixed inset-0 z-50 flex items-center justify-center bg-black/88 p-4">
          <div className="w-full max-w-2xl border border-purple-500/80 bg-[#120b1a] shadow-2xl overflow-hidden">
            <div className="h-1.5 w-full bg-gradient-to-r from-purple-700 via-fuchsia-400 to-purple-700" />
            <div className="p-6 space-y-4">
              <div className="flex items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-fuchsia-300">
                <span>CLASSIFIED SEISMIC LOG · SECTOR PERIMETER</span>
                <span>STAGE 2 / 3</span>
              </div>
              <h2 className="font-stencil text-2xl font-extrabold tracking-[0.12em] text-white">
                ANOMALOUS SUBTERRANEAN CAVERN DISCOVERED
              </h2>
              <div className="border border-purple-500/40 bg-[#1b1028] p-4 space-y-3 text-sm leading-relaxed text-[#e6dcf2]">
                <p className="italic">
                  &ldquo;Commander, seismic sensors spiked off-grid along the map perimeter. Visual recon confirms a sealed crystalline cavern pulsing with faint Void resonance.&rdquo;
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 font-mono text-[10px]">
                  <div className="border border-purple-400/35 bg-black/40 p-2">
                    <div className="text-fuchsia-300 font-bold">WAVES 1–9</div>
                    <div className="text-purple-100/80 mt-0.5">Cavern stays sealed &amp; hidden.</div>
                  </div>
                  <div className="border border-purple-400/35 bg-black/40 p-2">
                    <div className="text-fuchsia-300 font-bold">WAVE 10</div>
                    <div className="text-purple-100/80 mt-0.5">Purple hue pulses on the perimeter edge.</div>
                  </div>
                  <div className="border border-purple-400/35 bg-black/40 p-2">
                    <div className="text-fuchsia-300 font-bold">WAVE 11+</div>
                    <div className="text-purple-100/80 mt-0.5">Interact to defeat the Void Guardian.</div>
                  </div>
                </div>
              </div>
              <div className="flex justify-end">
                <button
                  onClick={() => {
                    engineRef.current?.playUiLatch();
                    engineRef.current?.completeVoidMinerCutscene();
                  }}
                  className="px-6 py-2.5 bg-purple-600 hover:bg-purple-500 border border-fuchsia-300/60 text-white font-stencil text-xs font-extrabold tracking-[0.14em] uppercase cursor-pointer transition-colors"
                >
                  Acknowledge &amp; Continue
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tactical Radio Comms Dialogue HUD (gameplay only, non-blocking) */}
      {snap?.phase === 'playing' && (
        <TacticalCommsFeed
          event={snap.commsEvent ?? null}
          enabled={radioCommsEnabled}
          onToggleEnabled={handleToggleRadioComms}
          onRadioOpen={(speaker) => engineRef.current?.playRadioOpen(speaker)}
          onRadioBlip={(speaker, charCode) => engineRef.current?.playRadioBlip(speaker, charCode)}
          onRadioClose={(speaker) => engineRef.current?.playRadioClose(speaker)}
        />
      )}

      {/* Field Radio & Soundtrack Console Modal (available from Lobby & Battle) */}
      <AudioRadioModal
        open={showAudioModal}
        onClose={() => {
          engineRef.current?.playUiLatch();
          setShowAudioModal(false);
        }}
        musicVolume={snap?.musicVolume ?? 0.65}
        sfxVolume={snap?.sfxVolume ?? 0.8}
        musicMuted={!!snap?.musicMuted}
        sfxMuted={!!snap?.muted}
        activeTrack={snap?.musicTrack ?? null}
        previewTrack={snap?.musicPreviewTrack ?? null}
        effectsQuality={snap?.effectsQuality ?? 'high'}
        onMusicVolume={(v) => engineRef.current?.setMusicVolume(v)}
        onSfxVolume={(v) => engineRef.current?.setSfxVolume(v)}
        onToggleMusicMute={() => engineRef.current?.toggleMusicMute()}
        onToggleSfxMute={() => engineRef.current?.toggleMute()}
        onPreviewTrack={(t) => engineRef.current?.previewMusicTrack(t)}
        onStopPreview={() => engineRef.current?.stopMusicPreview()}
        onToggleEffectsQuality={() => engineRef.current?.toggleEffectsQuality()}
        radioCommsEnabled={radioCommsEnabled}
        onToggleRadioComms={handleToggleRadioComms}
        onTestClick={() => engineRef.current?.playUiClick()}
      />

      {/* Isolated 3D Humvee Convoy Deployment Experience (renders over Lobby/Battle with base engine suspended) */}
      {convoyState && (
        <HumveeConvoyScreen
          initialDifficulty={convoyState.difficulty}
          initialSandbox={convoyState.isSandbox}
          accountLevel={levelInfo.level}
          completedCampaignNodes={profile.completedCampaignNodes ?? []}
          onUiClick={() => engineRef.current?.playUiClick()}
          onEngineAudio={(lvl) => engineRef.current?.setConvoyEngine(lvl)}
          onSlapSfx={() => engineRef.current?.playHeadSlap()}
          onIdroidBootSfx={() => engineRef.current?.playIdroidBoot()}
          onPaperUnfoldSfx={() => engineRef.current?.playPaperUnfold()}
          profile={profile}
          onDeployChallenge={(challengeId) => {
            engineRef.current?.playUiLatch();
            setConvoyState(null);
            engineRef.current?.setExternalRenderSuspended(false);
            engineRef.current?.startChallenge(challengeId);
          }}
          onSelectEventDeploy={(eventId) => {
            setConvoyState(null);
            engineRef.current?.setExternalRenderSuspended(false);
            transitionScene(
              {
                title: 'EVENT DEPLOYMENT',
                subtitle: 'CONVOY ARRIVAL → ACTIVE OPERATION',
                intelBadge: 'SPEC-OPS',
                accentHex: '#38bdf8',
              },
              () => {
                if (eventId === 'detour') engineRef.current?.startTheDetour();
                else if (eventId === 'project_mire') engineRef.current?.startProjectMire();
                else if (eventId === 'harbor') engineRef.current?.startHarborLeviathan();
                else engineRef.current?.startStormSurge();
              },
              650
            );
          }}
          onReturnToBase={() => {
            transitionScene(
              {
                title: 'COMMAND BASE LOBBY',
                subtitle: 'HUMVEE CONVOY → HEADQUARTERS',
                intelBadge: 'STANDBY',
                accentHex: '#f0ad42',
              },
              () => {
                setConvoyState(null);
                engineRef.current?.setExternalRenderSuspended(false);
              },
              650
            );
          }}
          onSelectNodeDeploy={(node, isSandbox) => {
            transitionScene(
              {
                title: node.name,
                subtitle: 'HUMVEE CONVOY → BATTLEFIELD',
                intelBadge: isSandbox ? 'SANDBOX' : node.difficulty.toUpperCase(),
                detailLine: `${node.region} · ${node.theme.terrainNote}`,
                accentHex: isSandbox ? '#48d1e8' : '#f0ad42',
              },
              () => {
                setConvoyState(null);
                engineRef.current?.setExternalRenderSuspended(false);
                const ok = engineRef.current?.startCampaignNode(node, isSandbox);
                if (!ok) {
                  showLobbyNotice('OPERATION LOCKED — CHECK LEVEL AND PREVIOUS MAP CLEARS');
                }
              },
              860
            );
          }}
        />
      )}

      {/* COD-Style Ruggedized Tactical Tablet for Meltdown Orbital Laser Targeting */}
      {orbitalTabletTowerId !== null && (
        <OrbitalLaserTabletModal
          towerId={orbitalTabletTowerId}
          getSnapshot={(id) => engineRef.current?.getOrbitalLaserTabletSnapshot(id) ?? null}
          onConfirmStrike={(id, pos) => engineRef.current?.triggerMeltdownOrbitalLaser(id, pos)}
          onClose={() => setOrbitalTabletTowerId(null)}
        />
      )}

      {/* Military Tactical Loading Screen for Boot & Isolated Scene Transitions */}
      <TacticalLoadingScreen
        visible={bootLoading || !!(loadingScreen || eventLoading)}
        title={
          bootLoading && !loadingScreen && !eventLoading
            ? 'VANGUARD COMMAND BASE'
            : loadingScreen?.title ?? eventLoading ?? 'DEPLOYING'
        }
        subtitle={
          bootLoading && !loadingScreen && !eventLoading
            ? 'INITIALIZING TACTICAL THEATER'
            : loadingScreen?.subtitle
        }
        intelBadge={
          bootLoading && !loadingScreen && !eventLoading
            ? 'UPLINK INIT'
            : loadingScreen?.intelBadge
        }
        detailLine={
          bootLoading && !loadingScreen && !eventLoading
            ? 'Preparing 3D Headquarters, Armory & Satellite Comms'
            : loadingScreen?.detailLine
        }
        accentHex={loadingScreen?.accentHex ?? '#f0ad42'}
      />
    </div>
  );
}

interface UpgradeButtonProps {
  towerType?: TowerType;
  label: string;
  hotkey: string;
  tier: number;
  maxTier?: number;
  displayOffset?: number;
  locked: boolean;
  disabledReason?: string;
  upgrade: { name: string; cost: number; summary: string; grantsHidden?: boolean; deltas?: string } | null;
  cash: number;
  accent: 'amber' | 'sky';
  onBuy: () => void;
}

function UpgradeButton({ towerType, label, hotkey, tier, maxTier = 5, displayOffset = 0, locked, disabledReason, upgrade, cash, accent, onBuy }: UpgradeButtonProps) {
  const canBuy = !!upgrade && !locked && !disabledReason && cash >= upgrade.cost;
  const safeMax = Math.max(1, maxTier);
  const safeTier = Math.max(0, Math.min(tier, safeMax));
  const dispMax = safeMax + displayOffset;
  const dispTier = safeTier + displayOffset;
  const parsed = upgrade && towerType ? getUpgradePillsAndLore(towerType, safeTier, upgrade) : null;

  return (
    <button
      onClick={onBuy}
      disabled={!canBuy}
      className={`w-full min-h-[38px] rounded-[3px] border p-2.5 text-left transition-colors short:p-2 ${
        locked || disabledReason
          ? 'border-amber-500/40 bg-slate-900/75 opacity-75 cursor-not-allowed'
          : !upgrade
          ? 'border-red-500/60 bg-slate-800/80 cursor-default'
          : canBuy
          ? accent === 'amber'
            ? 'upgrade-btn-ready border-amber-400 bg-slate-800 hover:bg-slate-700 hover:border-amber-300 cursor-pointer shadow-sm'
            : 'upgrade-btn-ready border-cyan-400 bg-slate-800 hover:bg-slate-700 hover:border-cyan-300 cursor-pointer shadow-sm'
          : 'border-rose-500/50 bg-slate-800/90 opacity-85 cursor-not-allowed'
      }`}
    >
      <div className="mb-1.5 flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 font-stencil text-[11px] font-bold text-white">
          <span>{label}</span>
          <span className="font-mono text-[10px] text-slate-300">[{hotkey}]</span>
        </span>
        <div className="flex items-center gap-1.5 min-w-0">
          <span className="shrink-0 font-mono text-[9px] font-bold text-slate-200 tabular-nums">
            LV {dispTier} / {dispMax}
          </span>
          <div className={`flex flex-nowrap items-center ${dispMax > 6 ? 'gap-0.5' : 'gap-1'}`}>
            {Array.from({ length: dispMax }, (_, i) => (
              <span
                key={`${i}-${i < dispTier ? 'on' : 'off'}`}
                className={`h-1.5 shrink-0 ${dispMax >= 8 ? 'w-1.5' : dispMax > 5 ? 'w-2' : 'w-2.5'} rounded-[1px] ${
                  i < dispTier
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
      ) : locked ? (
        <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase text-slate-400">
          <Lock className="h-3 w-3" />
          Locked by branch selection
        </div>
      ) : !upgrade ? (
        <div className="font-mono text-xs font-bold uppercase text-red-400">MAX TIER ({dispMax} / {dispMax})</div>
      ) : (
        <>
          <div className="flex items-center justify-between gap-2">
            <span className="truncate text-xs font-bold text-white">{upgrade.name}</span>
            <span className={`shrink-0 font-mono text-xs font-bold tabular-nums ${cash >= upgrade.cost ? 'text-amber-300' : 'text-rose-400'}`}>
              ${upgrade.cost.toLocaleString()}
            </span>
          </div>
          {parsed && parsed.pills.length > 0 && (
            <div className="mt-1 flex flex-wrap gap-1">
              {parsed.pills.map((pill) => (
                <span
                  key={pill}
                  className={`px-1.5 py-0.5 rounded-[2px] border text-[9px] font-mono font-bold ${
                    /hidden/i.test(pill)
                      ? 'bg-emerald-950 border-emerald-400/70 text-emerald-300'
                      : /air/i.test(pill)
                      ? 'bg-sky-950 border-sky-400/70 text-sky-300'
                      : 'bg-slate-900 border-slate-600 text-emerald-300'
                  }`}
                >
                  {pill}
                </span>
              ))}
            </div>
          )}
          <div className="mt-1 text-[11px] leading-snug text-slate-300 italic short:hidden">
            {parsed ? parsed.lore : upgrade.summary}
          </div>
        </>
      )}
    </button>
  );
}
