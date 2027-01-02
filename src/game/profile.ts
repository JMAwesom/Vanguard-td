import { DEFAULT_KEYBINDS, DifficultyId, KeybindConfig, MapId, TowerType } from './types';

export const PROFILE_STORAGE_KEY = 'vanguard_td_profile_v1';
export const MAX_EQUIPPED_TOWERS = 5;

export function cloneDefaultKeybinds(): KeybindConfig {
  return {
    towers: { ...DEFAULT_KEYBINDS.towers },
    airstrike: DEFAULT_KEYBINDS.airstrike,
  };
}

export interface CareerStats {
  gamesPlayed: number;
  victories: number;
  intermediateVictories: number;
  eliteVictories: number;
  expertVictories: number;
  wavesCleared: number;
  totalKills: number;
  bossKills: number;
  sniperKills: number;
  mortarKills: number;
  gunslingerKills: number;
  assassinKills: number;
  airstrikesUsed: number;
  totalUpgrades: number;
  maxEngineerTier: number;
}

export type DailyMissionMetric = 'kills' | 'waves' | 'victories' | 'boss_kills' | 'bounty_kills' | 'airstrikes' | 'upgrades';

export interface DailyMissionState {
  id: string;
  title: string;
  description: string;
  metric: DailyMissionMetric;
  goal: number;
  progress: number;
  rewardCredits: number;
  rewardXp: number;
  claimed: boolean;
}

export type FabricationMaterialId =
  | 'iron_core'
  | 'tungsten_slag'
  | 'coolant_cell'
  | 'recon_chip'
  | 'optical_sensor'
  | 'mutagen_core'
  | 'arc_capacitor'
  | 'quantum_relay'
  | 'servo_strut'
  | 'warhead_casing';

export const ALL_FABRICATION_MATERIAL_IDS: FabricationMaterialId[] = [
  'iron_core',
  'tungsten_slag',
  'coolant_cell',
  'recon_chip',
  'optical_sensor',
  'mutagen_core',
  'arc_capacitor',
  'quantum_relay',
  'servo_strut',
  'warhead_casing',
];

export function createEmptyMaterials(): Record<FabricationMaterialId, number> {
  return {
    iron_core: 0,
    tungsten_slag: 0,
    coolant_cell: 0,
    recon_chip: 0,
    optical_sensor: 0,
    mutagen_core: 0,
    arc_capacitor: 0,
    quantum_relay: 0,
    servo_strut: 0,
    warhead_casing: 0,
  };
}

export interface FabricationMaterialInfo {
  id: FabricationMaterialId;
  name: string;
  shortName: string;
  source: string;
  color: string;
}

export const FABRICATION_MATERIALS: Record<FabricationMaterialId, FabricationMaterialInfo> = {
  iron_core: {
    id: 'iron_core',
    name: 'Iron Core Alloy',
    shortName: 'Iron Alloy',
    source: 'Defeat any Major Boss in standard, challenge, or special ops',
    color: 'amber',
  },
  tungsten_slag: {
    id: 'tungsten_slag',
    name: 'Tungsten Slag',
    shortName: 'Tungsten',
    source: 'Drops from Juggernaut Bosses, Armored Siege Bosses & Intermediate+ bosses',
    color: 'amber',
  },
  coolant_cell: {
    id: 'coolant_cell',
    name: 'Sub-Zero Coolant Cell',
    shortName: 'Coolant Cell',
    source: 'Drops from Elite Warlords, Abyssal Leviathans & Alpine/Fjord bosses',
    color: 'sky',
  },
  recon_chip: {
    id: 'recon_chip',
    name: 'Recon Ballistic Chip',
    shortName: 'Recon Chip',
    source: 'Drops from Major Bosses in Project Mire, PMC Warlords & Special Ops',
    color: 'sky',
  },
  optical_sensor: {
    id: 'optical_sensor',
    name: 'Optical Sensor Array',
    shortName: 'Optical Array',
    source: 'Drops from PMC Warlords, Elite Warlords & recon-tier bosses',
    color: 'sky',
  },
  mutagen_core: {
    id: 'mutagen_core',
    name: 'Mutagen Core',
    shortName: 'Mutagen',
    source: 'Clear Project Mire or defeat Subject-09: Bio-Leviathan',
    color: 'emerald',
  },
  arc_capacitor: {
    id: 'arc_capacitor',
    name: 'Arc-Capacitor Coil',
    shortName: 'Arc Coil',
    source: 'Drops from Globex Overlords, Elite+ bosses & energy-tier titans',
    color: 'sky',
  },
  quantum_relay: {
    id: 'quantum_relay',
    name: 'Quantum Telemetry Relay',
    shortName: 'Quantum Relay',
    source: 'Drops from Globex Overlords & Expert/Elite final bosses',
    color: 'emerald',
  },
  servo_strut: {
    id: 'servo_strut',
    name: 'Titanium Servo Strut',
    shortName: 'Servo Strut',
    source: 'Drops from heavy mechanical bosses & Elite Warlords',
    color: 'amber',
  },
  warhead_casing: {
    id: 'warhead_casing',
    name: 'High-Explosive Warhead Casing',
    shortName: 'HE Casing',
    source: 'Drops from Globex Overlords, Siege Titans & Expert bosses',
    color: 'amber',
  },
};

export interface FabricationPartDef {
  id: string;
  name: string;
  materialId: FabricationMaterialId;
  materialQty: number;
  creditsCost: number;
}

export type ForgeBlueprintTower = 'headhunter' | 'cobalt_9' | 'vanguard_mech' | 'starbreaker';

export interface FabricationRecipe {
  towerType: ForgeBlueprintTower;
  name: string;
  creditsCost: number;
  finalCost: number;
  parts: FabricationPartDef[];
  tagline: string;
  metaLabel: string;
  tier6Note: string;
}

export const FABRICATION_RECIPES: FabricationRecipe[] = [
  {
    towerType: 'headhunter',
    name: 'HEADHUNTER',
    creditsCost: 6500,
    finalCost: 1000,
    parts: [
      { id: 'hh_p1', name: 'Reinforced Hilt & Crossguard', materialId: 'iron_core', materialQty: 5, creditsCost: 1000 },
      { id: 'hh_p2', name: 'Heavy Tungsten Cleaver Core', materialId: 'tungsten_slag', materialQty: 4, creditsCost: 1100 },
      { id: 'hh_p3', name: 'Cryo-Kinetic Edge Emitter', materialId: 'coolant_cell', materialQty: 4, creditsCost: 1200 },
      { id: 'hh_p4', name: 'Gyroscopic Swing Stabilizer', materialId: 'recon_chip', materialQty: 4, creditsCost: 1100 },
      { id: 'hh_p5', name: 'Thermal Visor Mask', materialId: 'optical_sensor', materialQty: 3, creditsCost: 1100 },
    ],
    tagline:
      'Close-quarters executioner wielding a cryo-kinetic cleaver with uncapped cleave targets and heavy slow debuffs.',
    metaLabel: '5 Parts + Final · 1-Path · Melee · Land · Lim 4',
    tier6Note: 'Tier 6 disabled for balance this patch.',
  },
  {
    towerType: 'cobalt_9',
    name: 'COBALT-9',
    creditsCost: 8500,
    finalCost: 1200,
    parts: [
      { id: 'c9_p1', name: 'Exo-Plated Combat Chassis', materialId: 'iron_core', materialQty: 6, creditsCost: 1000 },
      { id: 'c9_p2', name: 'Magnetic Railgun Barrel', materialId: 'tungsten_slag', materialQty: 5, creditsCost: 1200 },
      { id: 'c9_p3', name: 'Plasma Containment Core', materialId: 'mutagen_core', materialQty: 4, creditsCost: 1400 },
      { id: 'c9_p4', name: 'High-Voltage Capacitor Bank', materialId: 'arc_capacitor', materialQty: 4, creditsCost: 1200 },
      { id: 'c9_p5', name: 'Ballistic Fire-Control Chip', materialId: 'recon_chip', materialQty: 5, creditsCost: 1200 },
      { id: 'c9_p6', name: 'Quantum Targeting Matrix', materialId: 'quantum_relay', materialQty: 3, creditsCost: 1300 },
    ],
    tagline:
      'Dual-mode plasma soldier. Rapid Assault/Minigun bursts vs. unarmored targets, auto-switching to piercing Railgun Mode against armor.',
    metaLabel: '6 Parts + Final · 1-Path · Land & Cliff · Lim 4',
    tier6Note: 'Tier 6 Apex fabrication blueprint reserved for future foundry expansion.',
  },
  {
    towerType: 'vanguard_mech',
    name: 'VANGUARD MECH',
    creditsCost: 12000,
    finalCost: 1000,
    parts: [
      { id: 'vm_p1', name: 'Heavy Bipedal Frame & Torso Hull', materialId: 'iron_core', materialQty: 10, creditsCost: 1800 },
      { id: 'vm_p2', name: 'Hydraulic Leg Actuators', materialId: 'servo_strut', materialQty: 6, creditsCost: 1800 },
      { id: 'vm_p3', name: 'Twin Rotary Autocannon Arms', materialId: 'recon_chip', materialQty: 6, creditsCost: 2000 },
      { id: 'vm_p4', name: 'Shoulder-Mounted Rocket Pods', materialId: 'warhead_casing', materialQty: 5, creditsCost: 2000 },
      { id: 'vm_p5', name: 'Bio-Fusion Reactor Core', materialId: 'mutagen_core', materialQty: 5, creditsCost: 2200 },
      { id: 'vm_p6', name: 'Neural Pilot Cockpit & HUD', materialId: 'quantum_relay', materialQty: 4, creditsCost: 1200 },
    ],
    tagline:
      'Heavy pilotable combat mech with dorsal drone docking. Twin autocannons, shoulder rocket salvo, dual miniguns, and rail-laser.',
    metaLabel: '6 Parts + Final · Manual Pilot Capable · Land',
    tier6Note: 'Tier 6 disabled for balance this patch.',
  },
  {
    towerType: 'starbreaker',
    name: 'STARBREAKER',
    creditsCost: 14000,
    finalCost: 1500,
    parts: [
      { id: 'sb_p1', name: 'White-Ceramic Orbital Exo-Chassis', materialId: 'iron_core', materialQty: 8, creditsCost: 2000 },
      { id: 'sb_p2', name: 'Gold-Trimmed Ballistic Visor Helmet', materialId: 'optical_sensor', materialQty: 4, creditsCost: 2000 },
      { id: 'sb_p3', name: 'Underslung Heavy Accelerator Barrel', materialId: 'tungsten_slag', materialQty: 6, creditsCost: 2400 },
      { id: 'sb_p4', name: 'Dual Orbital Capacitor Drums', materialId: 'arc_capacitor', materialQty: 5, creditsCost: 2400 },
      { id: 'sb_p5', name: 'Long-Range Telemetry Fire-Control', materialId: 'quantum_relay', materialQty: 4, creditsCost: 2200 },
      { id: 'sb_p6', name: 'Bio-Plasma Power Core', materialId: 'mutagen_core', materialQty: 4, creditsCost: 1500 },
    ],
    tagline:
      'Late-game heavy orbital rail-cannon trooper in white-and-charcoal exo-armor. Mod Bay unlocks Compact Rail-Pistol and Disruptor Rail-Carbine conversions.',
    metaLabel: '6 Parts + Final · 14,000 CR Total · Lv.75 · Land · Lim 4',
    tier6Note: 'Mod Bay enabled: Default / Compact / Disruptor variants.',
  },
];

export interface ContractProgressStats {
  modernOnlyHardWins: number;
  spawnerDamageDealt: number;
  noLeak30WaveHardWins: number;
  combinedArmsMaxed: number;
  explosiveTowerDamage: number;
  armoredEnemiesDestroyed: number;
  maxJtacKillsSingleMatch: number;
  bioLeviathanHardKills: number;
  maxEndlessOrEliteWave: number;
  eliteNoEco15Waves: number;
  lowHp10WavesWin: number;
  bossKillsNoMarksmanNuke: number;
  mireEliteNoLeak: number;
  hardEliteWinStreak: number;
  currentHardEliteStreak: number;
}

export function createEmptyContractStats(): ContractProgressStats {
  return {
    modernOnlyHardWins: 0,
    spawnerDamageDealt: 0,
    noLeak30WaveHardWins: 0,
    combinedArmsMaxed: 0,
    explosiveTowerDamage: 0,
    armoredEnemiesDestroyed: 0,
    maxJtacKillsSingleMatch: 0,
    bioLeviathanHardKills: 0,
    maxEndlessOrEliteWave: 0,
    eliteNoEco15Waves: 0,
    lowHp10WavesWin: 0,
    bossKillsNoMarksmanNuke: 0,
    mireEliteNoLeak: 0,
    hardEliteWinStreak: 0,
    currentHardEliteStreak: 0,
  };
}

export interface PlayerProfile {
  name: string;
  xp: number;
  credits: number;
  unlockedTowers: TowerType[];
  equippedTowers: TowerType[];
  unlockedTier6: TowerType[];
  completedChallenges: string[];
  completedNightmareChapters: number[];
  completedCampaignNodes?: string[];
  claimedOperationBonuses?: string[];
  mapRecords?: Partial<Record<MapId, Partial<Record<DifficultyId, { wins: number; bestWave: number }>>>>;
  unlockedModifiers: string[];
  claimedAchievements: string[];
  claimedContracts: string[];
  selectedContractTower: TowerType;
  bossKillsByType: Record<string, number>;
  towerDamageDealt: Partial<Record<TowerType, number>>;
  towerKills: Partial<Record<TowerType, number>>;
  towerBossKills: Partial<Record<TowerType, number>>;
  towerMastery: Partial<Record<TowerType, number>>;
  disabledMastery?: Partial<Record<TowerType, boolean>>;
  selectedMasteryTower: TowerType;
  earnedBadges: string[];
  materials: Record<FabricationMaterialId, number>;
  forgeAssembledParts?: Partial<Record<ForgeBlueprintTower, number>>;
  starbreakerKills?: number;
  starbreakerWins?: number;
  cobalt9Kills?: number;
  cobalt9Wins?: number;
  vanguardMechKills?: number;
  vanguardMechWins?: number;
  shotgunnerKills?: number;
  shotgunnerWins?: number;
  unlockedMods?: Partial<Record<TowerType, string[]>>;
  equippedMods?: Partial<Record<TowerType, string>>;
  voidMinerContractsDone?: boolean;
  voidMinerCutsceneSeen?: boolean;
  voidMinerUnlocked?: boolean;
  contractStats?: ContractProgressStats;
  keybinds: KeybindConfig;
  dailyMissions: DailyMissionState[];
  dailyResetAt: number;
  radioCommsEnabled?: boolean;
  stats: CareerStats;
}

export const MIRE_PURIST_BADGE_ID = 'project_mire_sniper_solo';
export const HARBOR_LEVIATHAN_BADGE_ID = 'harbor_leviathan_slayer';
export const SCRAPYARD_ELITE_BADGE_ID = 'scrapyard_elite_cleared';
export const VOID_SAVIOR_BADGE_ID = 'void_miner_missing_cave_savior';
export const DETOUR_SURVIVOR_BADGE_ID = 'the_detour_meltdown_unlocked';
export const DETOUR_CLEAN_ESCAPE_BADGE_ID = 'detour_clean_escape';
export const DETOUR_DRAGGED_DOWN_BADGE_ID = 'detour_dragged_down';
export const NIGHTMARE_CONQUEROR_BADGE_ID = 'nightmare_chapter_4_harvester_unlocked';
export const STRIKE_TEAM_CONTRACTS_REQUIRED = 5;
export const CONTRACTS_UNLOCK_LEVEL = 50;
export const FORGE_UNLOCK_LEVEL = 75;

export interface NightmareChapterDef {
  chapter: 1 | 2 | 3 | 4;
  roman: string;
  title: string;
  subtitle: string;
  mapId: MapId;
  waveCount: number;
  startCash: number;
  baseHp: number;
  rewardCredits: number;
  modifierName: string;
  modifierSummary: string;
  modifiers: ChallengeModifiers;
  unlocksHarvester?: boolean;
}

export const NIGHTMARE_CHAPTERS: NightmareChapterDef[] = [
  {
    chapter: 1,
    roman: 'I',
    title: 'Blackout Perimeter',
    subtitle: 'EMP storms cripple optics as fast vanguard units rush the desert outpost.',
    mapId: 'desert_outpost',
    waveCount: 14,
    startCash: 1100,
    baseHp: 220,
    rewardCredits: 600,
    modifierName: 'Blackout Surge',
    modifierSummary: '+15% Enemy HP · +20% Speed · -20% Tower Range (EMP)',
    modifiers: {
      enemyHpMult: 1.15,
      enemySpeedMult: 1.2,
      empInterference: true,
    },
  },
  {
    chapter: 2,
    roman: 'II',
    title: 'Red Harbor Siege',
    subtitle: 'Heavy armored columns push the docks under tight supply funding.',
    mapId: 'harbor',
    waveCount: 16,
    startCash: 1200,
    baseHp: 200,
    rewardCredits: 900,
    modifierName: 'Armored Armada',
    modifierSummary: '+35% Enemy HP · +15% Armor Plating · -15% Wave Cash',
    modifiers: {
      enemyHpMult: 1.35,
      enemyArmorBonus: 0.15,
      waveCashMult: 0.85,
    },
  },
  {
    chapter: 3,
    roman: 'III',
    title: 'Ironclad Crossing',
    subtitle: 'Relentless elite waves storm the military base while logistics costs surge.',
    mapId: 'military_base',
    waveCount: 18,
    startCash: 1300,
    baseHp: 180,
    rewardCredits: 1250,
    modifierName: 'Relentless Assault',
    modifierSummary: '+55% Enemy HP · +25% Speed · +20% Tower Cost',
    modifiers: {
      enemyHpMult: 1.55,
      enemySpeedMult: 1.25,
      towerCostMult: 1.2,
    },
  },
  {
    chapter: 4,
    roman: 'IV',
    title: 'Harvester Protocol',
    subtitle: 'Final nightmare incursion. No airstrikes. Clear it to claim HARVESTER.',
    mapId: 'desert_insurgent_base',
    waveCount: 20,
    startCash: 1500,
    baseHp: 160,
    rewardCredits: 2000,
    modifierName: 'Apex Nightmare',
    modifierSummary: '+80% Enemy HP · +25% Speed · +20% Armor · +20% Cost · No Airstrikes',
    modifiers: {
      enemyHpMult: 1.8,
      enemySpeedMult: 1.25,
      enemyArmorBonus: 0.2,
      towerCostMult: 1.2,
      noAirstrike: true,
    },
    unlocksHarvester: true,
  },
];

export interface TowerMasteryDef {
  towerType: TowerType;
  /** Cumulative damage bonus at Mastery I (%) */
  t1DmgPct: number;
  /** Cumulative damage bonus at Mastery II (%) */
  t2DmgPct: number;
  /** Cumulative range bonus at Mastery II (%) */
  t2RangePct: number;
  /** Optional cumulative range bonus at Mastery III (%) */
  t3RangeBonusPct?: number;
  /** Optional cumulative income bonus at Mastery I / II / III (%) */
  t1IncomePct?: number;
  t2IncomePct?: number;
  t3IncomePct?: number;
  /** Optional cumulative unit HP bonus at Mastery I / II / III (%) */
  t1UnitHpPct?: number;
  t2UnitHpPct?: number;
  t3UnitHpPct?: number;
  /** Optional cumulative spawn rate bonus at Mastery II / III (%) */
  t2SpawnRatePct?: number;
  t3SpawnRatePct?: number;
  /** Optional extra burst shots/bolts unlocked at Mastery III */
  t3BurstBonus?: number;
  t1ReqDmg: number;
  t1Credits: number;
  t2ReqDmg: number;
  t2ReqKills: number;
  t2Credits: number;
  t3ReqDmg: number;
  t3ReqKills: number;
  t3Credits: number;
  passiveName: string;
  passiveDesc: string;
  /** 'live' = active in combat now; 'pending' = reserved for one-by-one tuning */
  passiveStatus: 'live' | 'pending';
}

export const SONIC_SOLDIER_REQUIRED_MASTERIES = 5;

export function getMasteredTowerCount(profile: PlayerProfile): number {
  let count = 0;
  for (const val of Object.values(profile.towerMastery ?? {})) {
    if ((val ?? 0) >= 3) count += 1;
  }
  return count;
}

export const MASTERY_TOWER_ORDER: TowerType[] = [
  'ranger',
  'gunboat',
  'hideout',
  'recon_sniper',
  'engineer',
  'mortar',
  'aa_gunner',
  'vanguard_assault_squad',
  'gunslinger',
  'assassin',
  'supply_truck',
  'jtac',
  'drone_operator',
  'cobalt_9',
  'headhunter',
  'leviathan',
  'scrapyard',
  'strike_team',
  'void_miner',
  'arbalist',
  'meltdown',
  'harvester',
  'sonic_soldier',
  'first_responders',
  'marksman',
  'vanguard_mech',
  'scout',
  'droid_station',
  'supply_line',
];

function makePendingMastery(
  towerType: TowerType,
  t1DmgPct = 12,
  t2DmgPct = 22,
  t2RangePct = 12,
  scale = 1
): TowerMasteryDef {
  return {
    towerType,
    t1DmgPct,
    t2DmgPct,
    t2RangePct,
    t1ReqDmg: Math.round(6000 * scale),
    t1Credits: Math.round(350 * scale),
    t2ReqDmg: Math.round(18000 * scale),
    t2ReqKills: Math.round(60 * scale),
    t2Credits: Math.round(700 * scale),
    t3ReqDmg: Math.round(40000 * scale),
    t3ReqKills: Math.round(140 * scale),
    t3Credits: Math.round(1200 * scale),
    passiveName: 'Special Passive (Pending)',
    passiveDesc: 'Reserved slot — we will design and balance this tower\'s unique Mastery III passive next.',
    passiveStatus: 'pending',
  };
}

export const TOWER_MASTERY_DEFS: Record<TowerType, TowerMasteryDef> = {
  ranger: {
    towerType: 'ranger',
    t1DmgPct: 12,
    t2DmgPct: 22,
    t2RangePct: 12,
    t1ReqDmg: 5000,
    t1Credits: 300,
    t2ReqDmg: 15000,
    t2ReqKills: 50,
    t2Credits: 650,
    t3ReqDmg: 35000,
    t3ReqKills: 120,
    t3Credits: 1100,
    passiveName: 'Overwatch Burst',
    passiveDesc: 'Every 5th shot fired by Ranger lands a precision strike dealing +35% bonus damage.',
    passiveStatus: 'live',
  },
  gunboat: {
    towerType: 'gunboat',
    t1DmgPct: 12,
    t2DmgPct: 22,
    t2RangePct: 12,
    t1ReqDmg: 6000,
    t1Credits: 380,
    t2ReqDmg: 18000,
    t2ReqKills: 60,
    t2Credits: 720,
    t3ReqDmg: 42000,
    t3ReqKills: 140,
    t3Credits: 1250,
    passiveName: 'Deck Spotter',
    passiveDesc: 'A human spotter with binoculars stands on the bridge, granting innate Hidden Detection starting at Level 1 (0-0).',
    passiveStatus: 'live',
  },
  hideout: {
    ...makePendingMastery('hideout', 12, 22, 10, 1.0),
    t3SpawnRatePct: 15,
    t3UnitHpPct: 20,
    passiveName: 'Syndicate Surge',
    passiveDesc: 'Street thugs, gunmen, enforcers, and Armored Interceptors spawn +15% faster with +20% max HP.',
    passiveStatus: 'live',
  },
  recon_sniper: {
    ...makePendingMastery('recon_sniper', 15, 28, 14, 1.25),
    passiveName: 'Laser Conversion',
    passiveDesc: 'Grants +20% extra damage and converts shots into armor-piercing Laser beams.',
    passiveStatus: 'live',
  },
  engineer: {
    ...makePendingMastery('engineer', 12, 22, 12, 1.05),
    passiveName: 'Tesla Dome',
    passiveDesc: 'Projects a Tesla Dome that shields nearby towers (35% DMG reduction) and gives turrets +30% chain Tesla arc damage.',
    passiveStatus: 'live',
  },
  mortar: {
    ...makePendingMastery('mortar', 14, 24, 12, 1.2),
    passiveName: 'Smart Ordnance',
    passiveDesc: 'MLRS rockets gain mid-flight homing guidance. White Phosphorus fire pools & burn deal 2× damage.',
    passiveStatus: 'live',
  },
  aa_gunner: {
    ...makePendingMastery('aa_gunner', 12, 22, 18, 1.1),
    t3RangeBonusPct: 24,
    passiveName: 'Skybreaker',
    passiveDesc: 'Deals 2× damage to air targets (3× at max Tier 5 on both paths) and increases range.',
    passiveStatus: 'live',
  },
  vanguard_assault_squad: {
    ...makePendingMastery('vanguard_assault_squad', 12, 22, 10, 1.2),
    t3SpawnRatePct: 15,
    passiveName: 'Rapid Deployment',
    passiveDesc: 'Assault squads, Stryker IFVs, Jet Troopers, and heavy specialists deploy +15% faster across all spawner slots.',
    passiveStatus: 'live',
  },
  gunslinger: {
    ...makePendingMastery('gunslinger', 14, 24, 12, 1.0),
    passiveName: 'High Noon',
    passiveDesc: 'Doubles bounty payouts (2×), deals 2× damage to bounty-marked enemies, and passively switches weapons to match the situation.',
    passiveStatus: 'live',
  },
  assassin: {
    towerType: 'assassin',
    t1DmgPct: 14,
    t2DmgPct: 24,
    t2RangePct: 12,
    t1ReqDmg: 6900,
    t1Credits: 400,
    t2ReqDmg: 20700,
    t2ReqKills: 69,
    t2Credits: 805,
    t3ReqDmg: 46000,
    t3ReqKills: 161,
    t3Credits: 1380,
    passiveName: 'Shadow Apprentice',
    passiveDesc: 'Grants permanent Hidden Detection & Cloak (untargetable). Spawns a second Apprentice Assassin beside it that mirrors the opposite upgrade path at 55% damage.',
    passiveStatus: 'live',
  },
  supply_truck: {
    ...makePendingMastery('supply_truck', 10, 18, 22, 0.9),
    t3RangeBonusPct: 28,
    passiveName: 'Mobile Depot',
    passiveDesc: 'Increases range (+28%), boosts healing & shields (+60%), and heals 35% faster.',
    passiveStatus: 'live',
  },
  jtac: {
    ...makePendingMastery('jtac', 14, 24, 12, 1.2),
    passiveName: 'VTOL Gunship',
    passiveDesc: 'Active ability: Call in a controllable VTOL (25s sortie, 40s CD). Fly with WASD and fire twin autocannons + guided rockets.',
    passiveStatus: 'live',
  },
  drone_operator: {
    ...makePendingMastery('drone_operator', 12, 22, 12, 1.15),
    passiveName: 'Tactical Drone Uplink',
    passiveDesc: 'Command drones via the Tactical Tablet: Recon Quadcopter, FPV Strike Drone, and Reaper Gunship Drone.',
    passiveStatus: 'pending',
  },
  cobalt_9: {
    ...makePendingMastery('cobalt_9', 15, 26, 12, 1.5),
    passiveName: 'Instant Swap',
    passiveDesc: 'Eliminates weapon-switching animation delay so Cobalt-9 instantly toggles between Minigun and Railgun modes.',
    passiveStatus: 'live',
  },
  starbreaker: {
    ...makePendingMastery('starbreaker', 18, 30, 14, 2.0),
    passiveName: 'Orbital Capacitor',
    passiveDesc: 'Precision orbital rail shots gain bonus shield penetration and charge recovery.',
    passiveStatus: 'live',
  },
  headhunter: {
    ...makePendingMastery('headhunter', 14, 24, 10, 1.25),
    passiveName: 'Crippling Blade',
    passiveDesc: 'Stronger slow (45%) and +30% faster melee swing speed.',
    passiveStatus: 'live',
  },
  leviathan: {
    ...makePendingMastery('leviathan', 15, 26, 14, 1.75),
    passiveName: 'Split Laser',
    passiveDesc: 'Pick two elements to fire dual beams — split across two enemies or focused onto one target.',
    passiveStatus: 'live',
  },
  scrapyard: {
    ...makePendingMastery('scrapyard', 12, 22, 10, 1.15),
    t3SpawnRatePct: 15,
    passiveName: 'Rapid Deployment',
    passiveDesc: 'Salvaged vehicles roll out +15% faster from the Scrapyard garage.',
    passiveStatus: 'live',
  },
  strike_team: {
    towerType: 'strike_team',
    t1DmgPct: 12,
    t2DmgPct: 22,
    t2RangePct: 10,
    t1ReqDmg: 8000,
    t1Credits: 480,
    t2ReqDmg: 24000,
    t2ReqKills: 80,
    t2Credits: 950,
    t3ReqDmg: 52000,
    t3ReqKills: 160,
    t3Credits: 1600,
    passiveName: 'AC-130 Gunship',
    passiveDesc: 'Call in a controllable AC-130 Gunship (30s sortie, 45s CD). Fly overhead with WASD, aim with your mouse, and fire 25mm Gatling [1], 40mm Bofors [2], and 105mm Howitzer [3] shells like a real gun operator.',
    passiveStatus: 'live',
  },
  void_miner: {
    ...makePendingMastery('void_miner', 5, 5, 0, 1.15),
    t1IncomePct: 5,
    t2IncomePct: 5,
    t3RangeBonusPct: 13,
    t3IncomePct: 10,
    passiveName: 'Void Extraction',
    passiveDesc: 'Grants +13% range and boosts Void Syphoner end-of-round income & essence cash to +10% total.',
    passiveStatus: 'live',
  },
  arbalist: {
    ...makePendingMastery('arbalist', 5, 5, 0, 1.15),
    t3RangeBonusPct: 7,
    t3BurstBonus: 1,
    passiveName: 'Repeating Volley',
    passiveDesc: 'Grants +7% range and fires +1 extra bolt per volley (+1 Burst).',
    passiveStatus: 'live',
  },
  meltdown: {
    ...makePendingMastery('meltdown', 15, 25, 12, 1.35),
    passiveName: 'Salvo & Orbital Overclock',
    passiveDesc: '1-path tower fires 3 molten projectiles per salvo and lowers Orbital Laser cooldown (75% max HP on Bosses / instakill below Boss).',
    passiveStatus: 'live',
  },
  harvester: {
    ...makePendingMastery('harvester', 14, 34, 14, 1.3),
    t3RangeBonusPct: 24,
    passiveName: 'Apex Siphon',
    passiveDesc: '1-path tower gains massive bonus damage (+34%) and range (+24%).',
    passiveStatus: 'live',
  },
  sonic_soldier: {
    ...makePendingMastery('sonic_soldier', 12, 26, 12, 1.2),
    t3RangeBonusPct: 20,
    passiveName: 'Harmonic Overdrive',
    passiveDesc: '1-path tower gains +20% range, +25% fire rate, and +26% damage.',
    passiveStatus: 'live',
  },
  first_responders: {
    ...makePendingMastery('first_responders', 0, 0, 10, 1.15),
    t1UnitHpPct: 20,
    t2UnitHpPct: 45,
    passiveName: 'Hardened Response',
    passiveDesc: 'Massive boost to unit HP (+45%) and healing (+65%) with zero damage increase. Boat spawns only on water maps (Car on land).',
    passiveStatus: 'live',
  },
  marksman: {
    ...makePendingMastery('marksman', 14, 26, 12, 1.3),
    passiveName: "Captain's Overwatch",
    passiveDesc: 'Designate any Marksman as Captain to buff surrounding Marksmen with +25% damage and +20% range.',
    passiveStatus: 'live',
  },
  vanguard_mech: {
    ...makePendingMastery('vanguard_mech', 14, 25, 12, 1.35),
    passiveName: 'Overdrive Servos',
    passiveDesc: 'Mastery Rework — Coming Soon / Disabled for Balance.',
    passiveStatus: 'pending',
  },
  scout: {
    ...makePendingMastery('scout', 10, 18, 10, 0.9),
    passiveName: 'Rapid Recon',
    passiveDesc: 'Mastery Rework — Coming Soon / Disabled for Balance.',
    passiveStatus: 'pending',
  },
  droid_station: {
    ...makePendingMastery('droid_station', 12, 20, 10, 1.4),
    passiveName: 'Automated Assembly',
    passiveDesc: 'Mastery Rework — Coming Soon / Disabled for Balance.',
    passiveStatus: 'pending',
  },
  supply_line: {
    ...makePendingMastery('supply_line', 0, 0, 10, 1.0),
    passiveName: 'Priority Airlift',
    passiveDesc: 'Mastery Rework — Coming Soon / Disabled for Balance.',
    passiveStatus: 'pending',
  },
  shotgunner: {
    ...makePendingMastery('shotgunner', 14, 24, 12, 1.3),
    passiveName: 'High-Brass Choke',
    passiveDesc: 'Heavy Bullet shells pierce packed armor and unlock Buck-Breaker / Viper-Choke in the Mod Bay.',
    passiveStatus: 'live',
  },
  helicopter_base: {
    ...makePendingMastery('helicopter_base', 14, 26, 12, 1.35),
    passiveName: 'Rotor Wing Doctrine',
    passiveDesc: 'Mastery Rework — Coming Soon / Disabled for Balance.',
    passiveStatus: 'pending',
  },
  gunship_runway: {
    ...makePendingMastery('gunship_runway', 16, 28, 12, 1.4),
    passiveName: 'Pylon Saturation',
    passiveDesc: 'Mastery Rework — Coming Soon / Disabled for Balance.',
    passiveStatus: 'pending',
  },
  jet_air_base: {
    ...makePendingMastery('jet_air_base', 18, 30, 14, 1.45),
    passiveName: 'Supersonic CAP',
    passiveDesc: 'Mastery Rework — Coming Soon / Disabled for Balance.',
    passiveStatus: 'pending',
  },
};

export const MASTERY_SYSTEM_ENABLED = false;

export function getUnlockedMasteryTier(profile: PlayerProfile, towerType: TowerType): number {
  return Math.max(0, Math.min(3, Math.floor(profile.towerMastery?.[towerType] ?? 0)));
}

export function isMasteryDisabled(profile: PlayerProfile, towerType: TowerType): boolean {
  if (!MASTERY_SYSTEM_ENABLED) return true;
  return Boolean(profile.disabledMastery?.[towerType]);
}

export function getMasteryTier(profile: PlayerProfile, towerType: TowerType): number {
  if (!MASTERY_SYSTEM_ENABLED) return 0;
  if (isMasteryDisabled(profile, towerType)) return 0;
  return getUnlockedMasteryTier(profile, towerType);
}

export function getMasteryDamageBonusPct(profile: PlayerProfile, towerType: TowerType): number {
  const tier = getMasteryTier(profile, towerType);
  if (tier <= 0) return 0;
  const def = TOWER_MASTERY_DEFS[towerType];
  return tier >= 2 ? def.t2DmgPct : def.t1DmgPct;
}

export function getMasteryRangeBonusPct(profile: PlayerProfile, towerType: TowerType): number {
  const tier = getMasteryTier(profile, towerType);
  if (tier < 2) return 0;
  const def = TOWER_MASTERY_DEFS[towerType];
  if (tier >= 3 && (def.t3RangeBonusPct ?? 0) > 0) return def.t3RangeBonusPct!;
  return def.t2RangePct;
}

export function getMasteryIncomeBonusPct(profile: PlayerProfile, towerType: TowerType): number {
  const tier = getMasteryTier(profile, towerType);
  if (tier <= 0) return 0;
  const def = TOWER_MASTERY_DEFS[towerType];
  if (tier >= 3 && def.t3IncomePct != null) return def.t3IncomePct;
  if (tier >= 2 && def.t2IncomePct != null) return def.t2IncomePct;
  return def.t1IncomePct ?? 0;
}

export function getMasterySpawnRateBonusPct(profile: PlayerProfile, towerType: TowerType): number {
  const tier = getMasteryTier(profile, towerType);
  if (tier < 2) return 0;
  const def = TOWER_MASTERY_DEFS[towerType];
  if (tier >= 3 && def.t3SpawnRatePct != null) return def.t3SpawnRatePct;
  return def.t2SpawnRatePct ?? 0;
}

export function getMasteryUnitHpBonusPct(profile: PlayerProfile, towerType: TowerType): number {
  const tier = getMasteryTier(profile, towerType);
  if (tier <= 0) return 0;
  const def = TOWER_MASTERY_DEFS[towerType];
  if (tier >= 3 && def.t3UnitHpPct != null) return def.t3UnitHpPct;
  return tier >= 2 ? (def.t2UnitHpPct ?? 0) : (def.t1UnitHpPct ?? 0);
}

export function getMasteryBurstBonus(profile: PlayerProfile, towerType: TowerType): number {
  const tier = getMasteryTier(profile, towerType);
  if (tier < 3) return 0;
  return TOWER_MASTERY_DEFS[towerType].t3BurstBonus ?? 0;
}

export function getMasteryDamageMult(profile: PlayerProfile, towerType: TowerType): number {
  return 1 + getMasteryDamageBonusPct(profile, towerType) / 100;
}

export function getMasteryRangeMult(profile: PlayerProfile, towerType: TowerType): number {
  return 1 + getMasteryRangeBonusPct(profile, towerType) / 100;
}

export function getMasteryIncomeMult(profile: PlayerProfile, towerType: TowerType): number {
  return 1 + getMasteryIncomeBonusPct(profile, towerType) / 100;
}

export function getMasterySpawnRateMult(profile: PlayerProfile, towerType: TowerType): number {
  return 1 + getMasterySpawnRateBonusPct(profile, towerType) / 100;
}

export function getMasteryUnitHpMult(profile: PlayerProfile, towerType: TowerType): number {
  return 1 + getMasteryUnitHpBonusPct(profile, towerType) / 100;
}

export interface ContractDefinition {
  id: string;
  title: string;
  issuer: string;
  description: string;
  goal: number;
  rewardCredits: number;
  getValue: (p: PlayerProfile) => number;
}

export const CONTRACTS: ContractDefinition[] = [
  {
    id: 'bounty_headcount',
    title: 'Dead or Alive',
    issuer: 'Marshal Boone',
    description: 'Eliminate 120 hostiles across any operation.',
    goal: 120,
    rewardCredits: 320,
    getValue: (p) => p.stats.totalKills,
  },
  {
    id: 'bounty_gunslinger',
    title: 'Quick-Draw Justice',
    issuer: 'The Gunslinger',
    description: 'Score 45 eliminations using the Gunslinger tower.',
    goal: 45,
    rewardCredits: 420,
    getValue: (p) => p.stats.gunslingerKills,
  },
  {
    id: 'bounty_boss_hunt',
    title: 'Big Game Bounty',
    issuer: 'Syndicate Broker',
    description: 'Take down 3 Boss enemies in live combat.',
    goal: 3,
    rewardCredits: 520,
    getValue: (p) => p.stats.bossKills,
  },
  {
    id: 'bounty_waves',
    title: 'Hold the Frontier',
    issuer: 'HQ Dispatch',
    description: 'Clear 30 waves in standard matches.',
    goal: 30,
    rewardCredits: 400,
    getValue: (p) => p.stats.wavesCleared,
  },
  {
    id: 'bounty_upgrades',
    title: 'Field Armory',
    issuer: 'Chief Mechanic',
    description: 'Purchase 35 tower upgrades during matches.',
    goal: 35,
    rewardCredits: 380,
    getValue: (p) => p.stats.totalUpgrades,
  },
  {
    id: 'bounty_elite',
    title: 'High-Value Contract',
    issuer: 'Black-Ops Desk',
    description: 'Achieve 1 victory on Elite difficulty or higher.',
    goal: 1,
    rewardCredits: 750,
    getValue: (p) => p.stats.eliteVictories + p.stats.expertVictories,
  },
];

const BOSS_CONTRACT_ROTATION: { id: string; label: string; goal: number; reward: number }[] = [
  { id: 'boss', label: 'Juggernaut Boss', goal: 2, reward: 360 },
  { id: 'pmc_warlord', label: 'PMC Warlord', goal: 2, reward: 460 },
  { id: 'elite_warlord', label: 'Elite Warlord', goal: 1, reward: 620 },
  { id: 'globex_overlord', label: 'Globex Overlord', goal: 1, reward: 750 },
  { id: 'mire_leviathan', label: 'Mire Leviathan', goal: 1, reward: 680 },
  { id: 'harbor_leviathan', label: 'Abyssal Leviathan', goal: 1, reward: 720 },
];

export const CONTRACT_UNLOCK_TOWERS: TowerType[] = ['strike_team', 'arbalist', 'void_miner'];

export const CONTRACT_TOWER_META: Partial<Record<TowerType, { title: string; subtitle: string; badge: string }>> = {
  strike_team: {
    title: 'VANGUARD STRIKE TEAM',
    subtitle: '6-level late-game juggernaut spawner fielding 6 simultaneous slots: Ghosts, Murkers, Silencers, Guntrucks, SEPv3 Hullbuster MBTs & 45,000 HP Goliath Mechs.',
    badge: '6-LEVEL LATE-GAME JUGGERNAUT SPAWNER · $405,050',
  },
  arbalist: {
    title: 'ARBALIST',
    subtitle: 'Endgame explosive bolt artillery tower for crushing armor formations.',
    badge: '1-PATH · LAND & CLIFF · EXPLOSIVE',
  },
  void_miner: {
    title: 'VOID MINER',
    subtitle: 'Secret multi-step excavation unlock. Complete all 5 contracts, witness the discovery cutscene, then clear the Wave 11+ cave breach.',
    badge: 'SECRET QUESTLINE · 3-STAGE UNLOCK',
  },
};

export function getUnlockContractsForTower(targetTower: TowerType): ContractDefinition[] {
  if (targetTower === 'void_miner') {
    return [
      {
        id: 'unlock_void_miner_1',
        title: 'Subterranean Survival',
        issuer: 'Seismic Ops',
        description: 'Survive the first 15 waves of Elite difficulty without placing any economy/supply towers.',
        goal: 1,
        rewardCredits: 1500,
        getValue: (p) => p.contractStats?.eliteNoEco15Waves ?? 0,
      },
      {
        id: 'unlock_void_miner_2',
        title: 'Deep Core Defense',
        issuer: 'Vanguard Command',
        description: 'Hold base at 1 HP (or under 10% HP) for 10 consecutive waves and win.',
        goal: 1,
        rewardCredits: 1800,
        getValue: (p) => p.contractStats?.lowHp10WavesWin ?? 0,
      },
      {
        id: 'unlock_void_miner_3',
        title: 'Abyssal Hunter',
        issuer: 'The Gunslinger',
        description: "Defeat 25 Major Bosses without using Marksman's Level 6 Nuclear Shot.",
        goal: 25,
        rewardCredits: 2000,
        getValue: (p) => p.contractStats?.bossKillsNoMarksmanNuke ?? 0,
      },
      {
        id: 'unlock_void_miner_4',
        title: 'Untouchable Fortress',
        issuer: 'Marshal Boone',
        description: 'Clear Project Mire on Elite difficulty with zero leaks.',
        goal: 1,
        rewardCredits: 2200,
        getValue: (p) => p.contractStats?.mireEliteNoLeak ?? 0,
      },
      {
        id: 'unlock_void_miner_5',
        title: 'Grandmaster Tactician',
        issuer: 'High Command',
        description: 'Win 5 consecutive matches on Hard or Elite difficulty.',
        goal: 5,
        rewardCredits: 2500,
        getValue: (p) => p.contractStats?.hardEliteWinStreak ?? 0,
      },
    ];
  }
  if (targetTower === 'arbalist') {
    return [
      {
        id: 'unlock_arbalist_1',
        title: 'Heavy Ordinance',
        issuer: 'Ordnance Corps',
        description: 'Deal 1,000,000 cumulative splash/explosive damage with Mortar Team or Meltdown.',
        goal: 1000000,
        rewardCredits: 1200,
        getValue: (p) => Math.round(p.contractStats?.explosiveTowerDamage ?? ((p.towerDamageDealt?.mortar ?? 0) + (p.towerDamageDealt?.meltdown ?? 0))),
      },
      {
        id: 'unlock_arbalist_2',
        title: 'Siege Breaker',
        issuer: 'Marshal Boone',
        description: 'Destroy 250 heavily armored enemies using high-caliber or explosive towers.',
        goal: 250,
        rewardCredits: 1400,
        getValue: (p) => p.contractStats?.armoredEnemiesDestroyed ?? 0,
      },
      {
        id: 'unlock_arbalist_3',
        title: 'Precision Demolition',
        issuer: 'JTAC Control',
        description: 'Land 50 manual JTAC airstrike kills in a single match.',
        goal: 50,
        rewardCredits: 1500,
        getValue: (p) => p.contractStats?.maxJtacKillsSingleMatch ?? 0,
      },
      {
        id: 'unlock_arbalist_4',
        title: 'Boss Annihilation',
        issuer: 'The Gunslinger',
        description: 'Eliminate Subject-09: Bio-Leviathan 5 times on Hard or higher.',
        goal: 5,
        rewardCredits: 1800,
        getValue: (p) => p.contractStats?.bioLeviathanHardKills ?? 0,
      },
      {
        id: 'unlock_arbalist_5',
        title: 'Endgame Endurance',
        issuer: 'High Command',
        description: 'Survive to Wave 40+ in Endless or Elite mode.',
        goal: 40,
        rewardCredits: 2000,
        getValue: (p) => p.contractStats?.maxEndlessOrEliteWave ?? 0,
      },
    ];
  }
  // Default: VANGUARD STRIKE TEAM (strike_team)
  return [
    {
      id: 'unlock_omega_1',
      title: 'Operation Iron Curtain',
      issuer: 'Vanguard Command',
      description: 'Beat Hard or Elite difficulty using only modern/military towers (no sci-fi/energy towers).',
      goal: 1,
      rewardCredits: 1200,
      getValue: (p) => p.contractStats?.modernOnlyHardWins ?? 0,
    },
    {
      id: 'unlock_omega_2',
      title: 'Armor Supremacy',
      issuer: 'Chief Mechanic',
      description: 'Deal 750,000 total damage using spawner units (Vanguard Assault Squad, Scrapyard, or First Responders).',
      goal: 750000,
      rewardCredits: 1500,
      getValue: (p) =>
        Math.round(
          p.contractStats?.spawnerDamageDealt ??
            ((p.towerDamageDealt?.vanguard_assault_squad ?? 0) +
              (p.towerDamageDealt?.scrapyard ?? 0) +
              (p.towerDamageDealt?.first_responders ?? 0))
        ),
    },
    {
      id: 'unlock_omega_3',
      title: 'Juggernaut Executioner',
      issuer: 'The Gunslinger',
      description: 'Defeat 15 Major Bosses across Standard or Challenge modes.',
      goal: 15,
      rewardCredits: 1500,
      getValue: (p) => p.stats.bossKills ?? 0,
    },
    {
      id: 'unlock_omega_4',
      title: 'No-Leak Perimeter',
      issuer: 'Marshal Boone',
      description: 'Complete a 30+ wave match on Hard+ without losing a single base HP.',
      goal: 1,
      rewardCredits: 1800,
      getValue: (p) => p.contractStats?.noLeak30WaveHardWins ?? 0,
    },
    {
      id: 'unlock_omega_5',
      title: 'Combined-Arms Mastery',
      issuer: 'High Command',
      description: 'Deploy and maintain max-level Vanguard Assault Squad, Supply Truck, and AA Turret simultaneously in one match.',
      goal: 1,
      rewardCredits: 2000,
      getValue: (p) => p.contractStats?.combinedArmsMaxed ?? 0,
    },
  ];
}

export function getContractsForTower(towerType: TowerType, towerName: string): ContractDefinition[] {
  if (CONTRACT_UNLOCK_TOWERS.includes(towerType)) {
    return getUnlockContractsForTower(towerType);
  }
  let hash = 0;
  for (let i = 0; i < towerType.length; i++) hash = (hash * 31 + towerType.charCodeAt(i)) >>> 0;
  const bossSpec = BOSS_CONTRACT_ROTATION[hash % BOSS_CONTRACT_ROTATION.length];
  const dmgGoal =
    towerType === 'void_miner'
      ? 12000
      : towerType === 'supply_truck'
      ? 8000
      : 35000;
  const killGoal = towerType === 'void_miner' ? 40 : 85;
  return [
    {
      id: `${towerType}_boss_${bossSpec.id}`,
      title: `Hunt: ${bossSpec.label}`,
      issuer: 'The Gunslinger',
      description: `Defeat ${bossSpec.label} ${bossSpec.goal}× in live combat (any map).`,
      goal: bossSpec.goal,
      rewardCredits: bossSpec.reward,
      getValue: (p) => p.bossKillsByType?.[bossSpec.id] ?? 0,
    },
    {
      id: `${towerType}_dmg`,
      title: `${towerName} Firepower`,
      issuer: 'Marshal Boone',
      description: `Deal ${dmgGoal.toLocaleString()} total damage using ${towerName}.`,
      goal: dmgGoal,
      rewardCredits: 420,
      getValue: (p) => Math.round(p.towerDamageDealt?.[towerType] ?? 0),
    },
    {
      id: `${towerType}_kills`,
      title: `${towerName} Bounty`,
      issuer: 'Syndicate Broker',
      description: `Score ${killGoal} eliminations using ${towerName}.`,
      goal: killGoal,
      rewardCredits: 380,
      getValue: (p) => p.towerKills?.[towerType] ?? 0,
    },
  ];
}

export interface ChallengeModifiers {
  enemyHpMult?: number;
  heavyBossHpMult?: number;
  enemySpeedMult?: number;
  flyingSpeedMult?: number;
  startCashMult?: number;
  waveCashMult?: number;
  baseHpOverride?: number;
  extraHidden?: boolean;
  extraFlying?: boolean;
  extraElite?: boolean;
  aggressiveTowers?: boolean;
  empInterference?: boolean;
  towerCostMult?: number;
  enemyArmorBonus?: number;
  noAirstrike?: boolean;
}

export interface CustomModifierDef {
  id: string;
  name: string;
  shortTag: string;
  description: string;
  bonusPct: number;
  accent: 'amber' | 'rose' | 'sky' | 'violet' | 'emerald';
  modifiers: ChallengeModifiers;
}

export const CUSTOM_MODIFIERS: CustomModifierDef[] = [
  {
    id: 'custom_reinforced',
    name: 'Reinforced Hulls',
    shortTag: '+35% HP',
    description: 'All enemies spawn with +35% maximum health.',
    bonusPct: 15,
    accent: 'rose',
    modifiers: { enemyHpMult: 1.35 },
  },
  {
    id: 'custom_forced_march',
    name: 'Forced March',
    shortTag: '+25% SPD',
    description: 'Hostiles advance 25% faster down every lane.',
    bonusPct: 15,
    accent: 'amber',
    modifiers: { enemySpeedMult: 1.25 },
  },
  {
    id: 'custom_nightfall',
    name: 'Nightfall Ops',
    shortTag: 'HIDDEN+',
    description: 'Deploys additional Hidden stealth units across waves.',
    bonusPct: 15,
    accent: 'violet',
    modifiers: { extraHidden: true },
  },
  {
    id: 'custom_air_superiority',
    name: 'Air Superiority',
    shortTag: 'AIR+',
    description: 'Extra flying raids moving 25% faster.',
    bonusPct: 15,
    accent: 'sky',
    modifiers: { extraFlying: true, flyingSpeedMult: 1.25 },
  },
  {
    id: 'custom_war_inflation',
    name: 'War Inflation',
    shortTag: '+20% COST',
    description: 'Tower placements and upgrades cost 20% more cash.',
    bonusPct: 20,
    accent: 'amber',
    modifiers: { towerCostMult: 1.2 },
  },
  {
    id: 'custom_jammed_comms',
    name: 'Jammed Comms',
    shortTag: 'NO AIR',
    description: 'Disables Commander Airstrikes for the entire operation.',
    bonusPct: 15,
    accent: 'rose',
    modifiers: { noAirstrike: true },
  },
  {
    id: 'custom_hardened_plating',
    name: 'Hardened Plating',
    shortTag: '-18% DMG',
    description: 'Enemies reduce non-armor-piercing damage by 18%.',
    bonusPct: 20,
    accent: 'violet',
    modifiers: { enemyArmorBonus: 0.18 },
  },
  {
    id: 'custom_glass_base',
    name: 'Glass Base',
    shortTag: '50 HP',
    description: 'Caps starting Base HP at 50 for zero-error defense.',
    bonusPct: 25,
    accent: 'rose',
    modifiers: { baseHpOverride: 50 },
  },
  {
    id: 'custom_heavy_ordnance',
    name: 'Heavy Ordnance',
    shortTag: 'ARMOR+',
    description: 'Heavy & Boss units deploy with +45% HP and reinforced +15% armor plating.',
    bonusPct: 20,
    accent: 'amber',
    modifiers: { heavyBossHpMult: 1.45, enemyArmorBonus: 0.15 },
  },
];

export interface CustomChallengePreset {
  id: string;
  name: string;
  subtitle: string;
  mapId: 'river_crossing' | 'desert_outpost' | 'military_base' | 'desert_insurgent_base' | 'harbor' | 'scrapyard_yard';
  difficulty: 'easy' | 'intermediate' | 'elite' | 'expert';
  modifierIds: string[];
  bonusPct: number;
}

export const CUSTOM_CHALLENGE_PRESETS: CustomChallengePreset[] = [
  {
    id: 'preset_blackout_ironman',
    name: 'Blackout Ironman',
    subtitle: 'Nightfall Ops + Jammed Comms + Glass Base',
    mapId: 'military_base',
    difficulty: 'intermediate',
    modifierIds: ['custom_nightfall', 'custom_jammed_comms', 'custom_glass_base'],
    bonusPct: 55,
  },
  {
    id: 'preset_sky_siege',
    name: 'Sky Siege',
    subtitle: 'Air Superiority + Forced March + Reinforced Hulls',
    mapId: 'desert_insurgent_base',
    difficulty: 'intermediate',
    modifierIds: ['custom_air_superiority', 'custom_forced_march', 'custom_reinforced'],
    bonusPct: 45,
  },
  {
    id: 'preset_economic_crunch',
    name: 'Economic Crunch',
    subtitle: 'War Inflation + Hardened Plating + Reinforced Hulls',
    mapId: 'river_crossing',
    difficulty: 'elite',
    modifierIds: ['custom_war_inflation', 'custom_hardened_plating', 'custom_reinforced'],
    bonusPct: 55,
  },
];

export interface ChallengeDefinition {
  id: string;
  name: string;
  unlocksTower: TowerType;
  allowedTowers: TowerType[];
  mapId: 'river_crossing' | 'desert_outpost' | 'military_base' | 'desert_insurgent_base' | 'harbor' | 'scrapyard_yard';
  difficulty: 'easy' | 'intermediate' | 'elite' | 'expert';
  modifierName: string;
  modifierSummary: string;
  rewardCredits: number;
  modifiers: ChallengeModifiers;
}

export interface ChallengeLoadoutStatus {
  canStart: boolean;
  missingTowers: TowerType[];
  restrictedTowers: TowerType[];
  lockedTowers: TowerType[];
}

export function getChallengeLoadoutStatus(
  challenge: ChallengeDefinition,
  profile: PlayerProfile
): ChallengeLoadoutStatus {
  const allowed = new Set(challenge.allowedTowers);
  const equipped = profile.equippedTowers ?? [];
  const unlocked = new Set(profile.unlockedTowers ?? []);
  const lockedTowers = challenge.allowedTowers.filter((t) => !unlocked.has(t));
  const missingTowers = challenge.allowedTowers.filter((t) => !equipped.includes(t));
  const restrictedTowers = equipped.filter((t) => !allowed.has(t));
  return {
    canStart:
      lockedTowers.length === 0 &&
      missingTowers.length === 0 &&
      restrictedTowers.length === 0,
    missingTowers,
    restrictedTowers,
    lockedTowers,
  };
}

export const CHALLENGES: ChallengeDefinition[] = [
  {
    id: 'bootcamp_endurance',
    name: 'Bootcamp Endurance',
    unlocksTower: 'ranger',
    allowedTowers: ['ranger', 'mortar'],
    mapId: 'military_base',
    difficulty: 'easy',
    modifierName: 'Armored Swarm',
    modifierSummary: '+40% Enemy HP',
    rewardCredits: 450,
    modifiers: { enemyHpMult: 1.4 },
  },
  {
    id: 'naval_blockade',
    name: 'Naval Blockade',
    unlocksTower: 'gunboat',
    allowedTowers: ['gunboat', 'recon_sniper'],
    mapId: 'river_crossing',
    difficulty: 'easy',
    modifierName: 'Swift Surge',
    modifierSummary: '+25% Enemy Speed · River Crossing',
    rewardCredits: 500,
    modifiers: { enemySpeedMult: 1.25 },
  },
  {
    id: 'hold_the_line',
    name: 'Hold the Line',
    unlocksTower: 'hideout',
    allowedTowers: ['hideout', 'engineer'],
    mapId: 'desert_outpost',
    difficulty: 'easy',
    modifierName: 'Tight Budget',
    modifierSummary: '-30% Wave Cash',
    rewardCredits: 550,
    modifiers: { waveCashMult: 0.7 },
  },
  {
    id: 'night_watch',
    name: 'Night Watch',
    unlocksTower: 'recon_sniper',
    allowedTowers: ['marksman'],
    mapId: 'military_base',
    difficulty: 'intermediate',
    modifierName: 'Stealth Ops',
    modifierSummary: 'Marksman ONLY · Extra Hidden Enemies · -15% Starting Cash',
    rewardCredits: 540,
    modifiers: { extraHidden: true, startCashMult: 0.85 },
  },
  {
    id: 'engineers_despair',
    name: "Engineer's Despair",
    unlocksTower: 'engineer',
    allowedTowers: ['engineer', 'aa_gunner'],
    mapId: 'desert_outpost',
    difficulty: 'intermediate',
    modifierName: 'Sky & Steel',
    modifierSummary: 'Extra Flying Waves · +50% Heavy & Boss HP',
    rewardCredits: 580,
    modifiers: { extraFlying: true, heavyBossHpMult: 1.5 },
  },
  {
    id: 'danger_close',
    name: 'Danger Close',
    unlocksTower: 'mortar',
    allowedTowers: ['mortar', 'hideout'],
    mapId: 'river_crossing',
    difficulty: 'intermediate',
    modifierName: 'Relentless Pace',
    modifierSummary: '+25% Enemy Speed & HP',
    rewardCredits: 560,
    modifiers: { enemySpeedMult: 1.25, enemyHpMult: 1.25 },
  },
  {
    id: 'no_fly_zone',
    name: 'No-Fly Zone',
    unlocksTower: 'aa_gunner',
    allowedTowers: ['aa_gunner', 'gunslinger'],
    mapId: 'military_base',
    difficulty: 'intermediate',
    modifierName: 'Aerial Assault',
    modifierSummary: 'Heavy Flying Swarms · Faster Air Units',
    rewardCredits: 540,
    modifiers: { extraFlying: true, flyingSpeedMult: 1.28 },
  },
  {
    id: 'corporate_takeover',
    name: 'Corporate Takeover',
    unlocksTower: 'vanguard_assault_squad',
    allowedTowers: ['vanguard_assault_squad', 'mortar'],
    mapId: 'desert_outpost',
    difficulty: 'intermediate',
    modifierName: 'Ironman',
    modifierSummary: 'Base HP = 50 · +30% Enemy HP',
    rewardCredits: 650,
    modifiers: { baseHpOverride: 50, enemyHpMult: 1.3 },
  },
  {
    id: 'high_noon_showdown',
    name: 'High Noon Showdown',
    unlocksTower: 'gunslinger',
    allowedTowers: ['gunslinger', 'recon_sniper'],
    mapId: 'desert_outpost',
    difficulty: 'intermediate',
    modifierName: 'High Stakes',
    modifierSummary: '-20% Starting Cash · +35% Enemy HP',
    rewardCredits: 420,
    modifiers: { startCashMult: 0.8, enemyHpMult: 1.35 },
  },
  {
    id: 'silent_contract',
    name: 'Silent Contract',
    unlocksTower: 'assassin',
    allowedTowers: ['assassin', 'gunslinger'],
    mapId: 'military_base',
    difficulty: 'intermediate',
    modifierName: 'Stealth Ops',
    modifierSummary: 'Extra Hidden & Elite Enemies',
    rewardCredits: 550,
    modifiers: { extraHidden: true, extraElite: true },
  },
  {
    id: 'supply_line_siege',
    name: 'Supply Line Siege',
    unlocksTower: 'supply_truck',
    allowedTowers: ['supply_truck', 'ranger', 'hideout'],
    mapId: 'military_base',
    difficulty: 'elite',
    modifierName: 'Globex Vanguard',
    modifierSummary: 'Aggressive Tower-Targeting · Extra Heavy Armor',
    rewardCredits: 750,
    modifiers: { aggressiveTowers: true, heavyBossHpMult: 1.45, extraElite: true },
  },
  {
    id: 'danger_close_airspace',
    name: 'Danger Close Airspace',
    unlocksTower: 'jtac',
    allowedTowers: ['jtac', 'aa_gunner', 'ranger'],
    mapId: 'desert_insurgent_base',
    difficulty: 'intermediate',
    modifierName: 'Air-Raid Turbulence',
    modifierSummary: '+25% Enemy Speed · Extra Flying Waves',
    rewardCredits: 620,
    modifiers: { enemySpeedMult: 1.25, extraFlying: true },
  },
  {
    id: 'drone_blackout',
    name: 'Drone Blackout',
    unlocksTower: 'drone_operator',
    allowedTowers: ['drone_operator', 'engineer', 'supply_truck'],
    mapId: 'military_base',
    difficulty: 'intermediate',
    modifierName: 'EMP Interference',
    modifierSummary: '-20% Tower Range · +20% Reload Time',
    rewardCredits: 660,
    modifiers: { empInterference: true },
  },
  {
    id: 'steel_rain',
    name: 'Steel Rain',
    unlocksTower: 'vanguard_mech',
    allowedTowers: ['vanguard_mech', 'engineer', 'aa_gunner'],
    mapId: 'desert_outpost',
    difficulty: 'elite',
    modifierName: 'Heavy Ordnance',
    modifierSummary: '+45% Heavy & Boss HP · +15% Enemy Armor Plating',
    rewardCredits: 820,
    modifiers: { heavyBossHpMult: 1.45, enemyArmorBonus: 0.15 },
  },
];

export function getModifierBonusPct(modifierIds: string[]): number {
  let total = 0;
  for (const id of modifierIds) {
    const custom = CUSTOM_MODIFIERS.find((c) => c.id === id);
    if (custom) total += custom.bonusPct;
    else if (CHALLENGES.some((c) => c.id === id)) total += 15;
  }
  return total;
}

export function combineChallengeModifiers(modifierIds: string[]): ChallengeModifiers | null {
  const sources: ChallengeModifiers[] = [
    ...CHALLENGES.filter((c) => modifierIds.includes(c.id)).map((c) => c.modifiers),
    ...CUSTOM_MODIFIERS.filter((c) => modifierIds.includes(c.id)).map((c) => c.modifiers),
  ];
  if (sources.length === 0) return null;
  const merged: ChallengeModifiers = {};
  for (const m of sources) {
    if (m.enemyHpMult) merged.enemyHpMult = (merged.enemyHpMult ?? 1) * m.enemyHpMult;
    if (m.heavyBossHpMult) merged.heavyBossHpMult = (merged.heavyBossHpMult ?? 1) * m.heavyBossHpMult;
    if (m.enemySpeedMult) merged.enemySpeedMult = (merged.enemySpeedMult ?? 1) * m.enemySpeedMult;
    if (m.flyingSpeedMult) merged.flyingSpeedMult = (merged.flyingSpeedMult ?? 1) * m.flyingSpeedMult;
    if (m.startCashMult) merged.startCashMult = (merged.startCashMult ?? 1) * m.startCashMult;
    if (m.waveCashMult) merged.waveCashMult = (merged.waveCashMult ?? 1) * m.waveCashMult;
    if (m.towerCostMult) merged.towerCostMult = (merged.towerCostMult ?? 1) * m.towerCostMult;
    if (m.enemyArmorBonus) merged.enemyArmorBonus = Math.min(0.45, (merged.enemyArmorBonus ?? 0) + m.enemyArmorBonus);
    if (m.baseHpOverride !== undefined) {
      merged.baseHpOverride = merged.baseHpOverride !== undefined ? Math.min(merged.baseHpOverride, m.baseHpOverride) : m.baseHpOverride;
    }
    if (m.extraHidden) merged.extraHidden = true;
    if (m.extraFlying) merged.extraFlying = true;
    if (m.extraElite) merged.extraElite = true;
    if (m.aggressiveTowers) merged.aggressiveTowers = true;
    if (m.empInterference) merged.empInterference = true;
    if (m.noAirstrike) merged.noAirstrike = true;
  }
  return merged;
}

export interface ShopItem {
  type: TowerType;
  cost: number;
  tagline: string;
  requiredLevel?: number;
  requiredMasteredTowers?: number;
}

export interface AchievementDefinition {
  id: string;
  title: string;
  description: string;
  reward: number;
  goal: number;
  getValue: (profile: PlayerProfile) => number;
}

export const ACHIEVEMENTS: AchievementDefinition[] = [
  {
    id: 'first_blood',
    title: 'First Blood',
    description: 'Eliminate 25 hostiles across standard matches.',
    reward: 60,
    goal: 25,
    getValue: (p) => p.stats.totalKills,
  },
  {
    id: 'first_victory',
    title: 'First Victory',
    description: 'Win a standard match on any map.',
    reward: 150,
    goal: 1,
    getValue: (p) => p.stats.victories,
  },
  {
    id: 'sniper_elite',
    title: 'Sniper Elite',
    description: 'Score 100 eliminations with the Recon Sniper.',
    reward: 180,
    goal: 100,
    getValue: (p) => p.stats.sniperKills,
  },
  {
    id: 'master_engineer',
    title: 'Master Engineer',
    description: 'Upgrade an Engineer tower to Tier 5 in a standard match.',
    reward: 180,
    goal: 5,
    getValue: (p) => p.stats.maxEngineerTier,
  },
  {
    id: 'artillery_commander',
    title: 'Artillery Commander',
    description: 'Score 75 eliminations with the Mortar Team.',
    reward: 180,
    goal: 75,
    getValue: (p) => p.stats.mortarKills,
  },
  {
    id: 'pmc_breaker',
    title: 'PMC Breaker',
    description: 'Defeat the Rogue PMC Invasion on Intermediate difficulty.',
    reward: 260,
    goal: 1,
    getValue: (p) => p.stats.intermediateVictories,
  },
  {
    id: 'veteran_commander',
    title: 'Veteran Commander',
    description: 'Clear 50 total waves across standard matches.',
    reward: 220,
    goal: 50,
    getValue: (p) => p.stats.wavesCleared,
  },
  {
    id: 'full_arsenal',
    title: 'Full Arsenal',
    description: 'Unlock all 11 towers in the Tower Shop.',
    reward: 400,
    goal: 11,
    getValue: (p) => p.unlockedTowers.length,
  },
  {
    id: 'apex_marksman',
    title: 'Apex Marksman',
    description: 'Score 350 eliminations with the Recon Sniper.',
    reward: 320,
    goal: 350,
    getValue: (p) => p.stats.sniperKills,
  },
  {
    id: 'gunslinger_ace',
    title: 'Frontier Legend',
    description: 'Score 120 eliminations with the Gunslinger.',
    reward: 200,
    goal: 120,
    getValue: (p) => p.stats.gunslingerKills,
  },
  {
    id: 'silent_blade',
    title: 'Silent Blade',
    description: 'Score 150 eliminations with the Assassin.',
    reward: 280,
    goal: 150,
    getValue: (p) => p.stats.assassinKills,
  },
  {
    id: 'boss_hunter',
    title: 'Boss Hunter',
    description: 'Eliminate 10 Boss hostiles across standard matches.',
    reward: 250,
    goal: 10,
    getValue: (p) => p.stats.bossKills,
  },
  {
    id: 'field_logistician',
    title: 'Field Logistician',
    description: 'Purchase 50 tower upgrades in standard matches.',
    reward: 160,
    goal: 50,
    getValue: (p) => p.stats.totalUpgrades,
  },
  {
    id: 'air_superiority',
    title: 'Air Superiority',
    description: 'Call in 10 Commander Airstrikes.',
    reward: 180,
    goal: 10,
    getValue: (p) => p.stats.airstrikesUsed,
  },
  {
    id: 'apex_warlord',
    title: 'Thousand Strong',
    description: 'Eliminate 1,000 hostiles across standard matches.',
    reward: 350,
    goal: 1000,
    getValue: (p) => p.stats.totalKills,
  },
  {
    id: 'juggernaut_slayer',
    title: 'War Machine Breaker',
    description: 'Eliminate 3,000 hostiles across standard matches.',
    reward: 600,
    goal: 3000,
    getValue: (p) => p.stats.totalKills,
  },
  {
    id: 'frontline_legend',
    title: 'Frontline Legend',
    description: 'Clear 150 total waves across standard matches.',
    reward: 400,
    goal: 150,
    getValue: (p) => p.stats.wavesCleared,
  },
  {
    id: 'apex_ascendant',
    title: 'Apex Ascendant',
    description: 'Unlock your first Tier 6 Apex Upgrade.',
    reward: 300,
    goal: 1,
    getValue: (p) => p.unlockedTier6.length,
  },
  {
    id: 'challenge_master',
    title: 'Challenge Master',
    description: 'Complete 4 Tier 6 Mastery Challenges.',
    reward: 450,
    goal: 4,
    getValue: (p) => p.completedChallenges.length,
  },
  {
    id: 'elite_survivor',
    title: 'Elite Survivor',
    description: 'Survive and win on Elite difficulty.',
    reward: 500,
    goal: 1,
    getValue: (p) => p.stats.eliteVictories,
  },
  {
    id: 'globex_vanquisher',
    title: 'Globex Vanquisher',
    description: 'Defeat the Globex Coalition on Expert difficulty.',
    reward: 850,
    goal: 1,
    getValue: (p) => p.stats.expertVictories,
  },
  {
    id: 'grand_marshal',
    title: 'Grand Marshal',
    description: 'Reach Commander Level 10.',
    reward: 500,
    goal: 10,
    getValue: (p) => getLevelFromXp(p.xp).level,
  },
];

export const DAILY_RESET_MS = 24 * 60 * 60 * 1000;

interface DailyMissionTemplate {
  id: string;
  title: string;
  description: string;
  metric: DailyMissionMetric;
  goal: number;
  rewardCredits: number;
  rewardXp: number;
}

const DAILY_MISSION_POOL: DailyMissionTemplate[] = [
  {
    id: 'daily_elim_60',
    title: 'Sector Sweep',
    description: 'Eliminate 60 hostiles in standard matches.',
    metric: 'kills',
    goal: 60,
    rewardCredits: 85,
    rewardXp: 110,
  },
  {
    id: 'daily_elim_120',
    title: 'Heavy Attrition',
    description: 'Eliminate 120 hostiles across standard matches.',
    metric: 'kills',
    goal: 120,
    rewardCredits: 135,
    rewardXp: 165,
  },
  {
    id: 'daily_waves_10',
    title: 'Hold the Line',
    description: 'Clear 10 waves in standard matches.',
    metric: 'waves',
    goal: 10,
    rewardCredits: 90,
    rewardXp: 120,
  },
  {
    id: 'daily_waves_18',
    title: 'Sustained Defense',
    description: 'Clear 18 waves in standard matches.',
    metric: 'waves',
    goal: 18,
    rewardCredits: 145,
    rewardXp: 180,
  },
  {
    id: 'daily_upgrades_8',
    title: 'Field Logistics',
    description: 'Purchase 8 tower upgrades in standard matches.',
    metric: 'upgrades',
    goal: 8,
    rewardCredits: 75,
    rewardXp: 95,
  },
  {
    id: 'daily_airstrike_2',
    title: 'Close Air Support',
    description: 'Call in 2 Commander Airstrikes.',
    metric: 'airstrikes',
    goal: 2,
    rewardCredits: 80,
    rewardXp: 100,
  },
  {
    id: 'daily_bounty_12',
    title: 'Frontier Justice',
    description: 'Score 12 eliminations with the Gunslinger.',
    metric: 'bounty_kills',
    goal: 12,
    rewardCredits: 115,
    rewardXp: 140,
  },
  {
    id: 'daily_victory_1',
    title: 'Operation Complete',
    description: 'Win 1 standard match on any map.',
    metric: 'victories',
    goal: 1,
    rewardCredits: 150,
    rewardXp: 200,
  },
  {
    id: 'daily_boss_1',
    title: 'High-Value Target',
    description: 'Eliminate 1 Boss hostile in a standard match.',
    metric: 'boss_kills',
    goal: 1,
    rewardCredits: 140,
    rewardXp: 175,
  },
];

export function generateDailyMissions(now = Date.now()): { missions: DailyMissionState[]; resetAt: number } {
  const daySeed = Math.floor(now / DAILY_RESET_MS);
  const picked: DailyMissionTemplate[] = [];
  const pool = [...DAILY_MISSION_POOL];
  let seed = daySeed * 2654435761;
  while (picked.length < 3 && pool.length > 0) {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    const idx = seed % pool.length;
    picked.push(pool.splice(idx, 1)[0]);
  }
  const resetAt = (daySeed + 1) * DAILY_RESET_MS;
  return {
    missions: picked.map((t) => ({
      ...t,
      progress: 0,
      claimed: false,
    })),
    resetAt,
  };
}

export function ensureDailyMissionsFresh(profile: PlayerProfile, now = Date.now()): boolean {
  if (!Array.isArray(profile.dailyMissions) || profile.dailyMissions.length === 0 || now >= (profile.dailyResetAt || 0)) {
    const fresh = generateDailyMissions(now);
    profile.dailyMissions = fresh.missions;
    profile.dailyResetAt = fresh.resetAt;
    return true;
  }
  return false;
}

export const TOWER_SHOP_ITEMS: ShopItem[] = [
  {
    type: 'scout',
    cost: 150,
    tagline: 'Early Tier · Linear 5-level rapid-fire scout rifleman. Low cost, fast cadence for opening waves.',
  },
  {
    type: 'ranger',
    cost: 0,
    tagline: 'Starter infantry tower. Learn magazine ammo, reloads, and branching upgrades.',
  },
  {
    type: 'hideout',
    cost: 2400,
    requiredLevel: 8,
    tagline: 'Early-to-Mid Street Syndicate Spawner · Crime Boss (Auto-9 SMG) + Thugs, Gunmen, Tommy-gun Enforcers & Armored Muscle Interceptor.',
  },
  {
    type: 'recon_sniper',
    cost: 620,
    tagline: 'Early Tier · Cliff / Elevated only. Branching: Spotter (hidden reveal + aura) or Contract Killer (suppressed anti-materiel sniper + bipod).',
  },
  {
    type: 'gunslinger',
    cost: 700,
    tagline: 'Early Tier · Linear. Weapon-swap unlocked immediately at L0; Bounty generation unlocks at L3.',
  },
  {
    type: 'engineer',
    cost: 1100,
    tagline: 'Mid Tier · Standalone DPS turret builder with periodic self-only stealth detection & Supply Truck repair.',
  },
  {
    type: 'gunboat',
    cost: 1350,
    tagline: 'Mid Tier · Linear water-only river patrol vessel. No hidden detection or Greek Fire.',
  },
  {
    type: 'aa_gunner',
    cost: 1550,
    tagline: 'Mid Tier · Unmanned automated AA Turret. Air-only, 3× self-repair. Branching: CIWS or Rocket Barrage.',
  },
  {
    type: 'mortar',
    cost: 2250,
    tagline: 'High Tier · Linear long-range artillery. Lower ROF, massive range, upgrades into MLRS.',
  },
  {
    type: 'vanguard_assault_squad',
    cost: 7500,
    requiredLevel: 28,
    tagline: 'Rapid-deployment tactical assault company field-spawning fast burst infantry, Stryker IFVs, airborne Jet Troopers, and heavy endgame specialists. Dominates early-to-mid waves.',
  },
  {
    type: 'assassin',
    cost: 3400,
    tagline: 'Linear Stealth Killer · Fires marking darts at the Strongest hostile, amplifying all incoming damage on that target.',
  },
  {
    type: 'supply_truck',
    cost: 1850,
    tagline: 'Linear Support Convoy · High-HP armored supply aura vehicle. Repairable by Engineers.',
  },
  {
    type: 'jtac',
    cost: 2450,
    tagline: 'Linear Air Support · Opens the JTAC Tactical Tablet for manual AC-130 & VTOL loiter and fire control.',
  },
  {
    type: 'drone_operator',
    cost: 2300,
    tagline: 'Linear Drone Command · Opens Tactical Tablet to manually assign drone types and targets.',
  },
  {
    type: 'sonic_soldier',
    cost: 5000,
    tagline: 'Linear Early Defender · Slow, infinite-pierce sonic waves with heavy enemy slow.',
    requiredMasteredTowers: 0,
  },
  {
    type: 'shotgunner',
    cost: 3200,
    requiredLevel: 16,
    tagline: 'Close-Quarters Breacher · Heavy Bullet pellets pierce ranks, ignites at Max Lv · Mod Bay enabled.',
  },
  {
    type: 'first_responders',
    cost: 1200,
    tagline: 'Linear Sequential Spawner · Medic, Patrol Officer, SWAT & water-only Marine Patrol Boat.',
  },
  {
    type: 'vanguard_mech',
    cost: 3200,
    tagline: 'Fabrication Heavy Mech · PlaneDrop deploy. Autocannons, Thermal Visor, Rocket Pod, Dual Miniguns & Rail-Laser.',
  },
  {
    type: 'helicopter_base',
    cost: 9500,
    requiredLevel: 38,
    tagline: 'Phase 2 Air Wing · 3-Slot cumulative Helipad (10 levels). UH-1 Huey starter + mix-and-match USA / Russia / China / Europe attack choppers.',
  },
  {
    type: 'gunship_runway',
    cost: 12000,
    requiredLevel: 46,
    tagline: 'Phase 2 Air Wing · 3-Slot cumulative Gunship Airstrip (10 levels). AC-47 Spooky starter + AC-130, An-12, Tu-95, Y-9 & A400M pylon batteries.',
  },
  {
    type: 'jet_air_base',
    cost: 14500,
    requiredLevel: 54,
    tagline: 'Phase 2 Air Wing · 3-Slot cumulative Jet Air Base (10 levels). F-4 Phantom starter + A-10, F-16, F-22, B-2, MiG-29, Su-57, J-20 & Typhoon CAP.',
  },
];

export interface UnobtainableTowerInfo {
  type: TowerType;
  badge: string;
  unlockTitle: string;
  unlockRequirement: string;
  tagline: string;
  accent: 'amber' | 'rose';
}

export const UNOBTAINABLE_TOWERS: UnobtainableTowerInfo[] = [];

export const UNOBTAINABLE_TOWER_TYPES: ReadonlySet<TowerType> = new Set<TowerType>(
  UNOBTAINABLE_TOWERS.map((t) => t.type)
);

export function createDefaultProfile(): PlayerProfile {
  const fresh = generateDailyMissions();
  return {
    name: 'Commander',
    xp: 0,
    credits: 0,
    unlockedTowers: ['ranger'],
    equippedTowers: ['ranger'],
    unlockedTier6: [],
    completedChallenges: [],
    completedNightmareChapters: [],
    completedCampaignNodes: [],
    claimedOperationBonuses: [],
    mapRecords: {},
    unlockedModifiers: [],
    claimedAchievements: [],
    claimedContracts: [],
    selectedContractTower: 'strike_team',
    bossKillsByType: {},
    towerDamageDealt: {},
    towerKills: {},
    towerBossKills: {},
    towerMastery: {},
    disabledMastery: {},
    selectedMasteryTower: 'ranger',
    earnedBadges: [],
    materials: createEmptyMaterials(),
    forgeAssembledParts: {},
    starbreakerKills: 0,
    starbreakerWins: 0,
    cobalt9Kills: 0,
    cobalt9Wins: 0,
    vanguardMechKills: 0,
    vanguardMechWins: 0,
    shotgunnerKills: 0,
    shotgunnerWins: 0,
    unlockedMods: { starbreaker: ['default'], cobalt_9: ['default'], vanguard_mech: ['default'], shotgunner: ['default'] },
    equippedMods: { starbreaker: 'default', cobalt_9: 'default', vanguard_mech: 'default', shotgunner: 'default' },
    voidMinerContractsDone: false,
    voidMinerCutsceneSeen: false,
    voidMinerUnlocked: false,
    contractStats: createEmptyContractStats(),
    keybinds: cloneDefaultKeybinds(),
    dailyMissions: fresh.missions,
    dailyResetAt: fresh.resetAt,
    radioCommsEnabled: true,
    stats: {
      gamesPlayed: 0,
      victories: 0,
      intermediateVictories: 0,
      eliteVictories: 0,
      expertVictories: 0,
      wavesCleared: 0,
      totalKills: 0,
      bossKills: 0,
      sniperKills: 0,
      mortarKills: 0,
      gunslingerKills: 0,
      assassinKills: 0,
      airstrikesUsed: 0,
      totalUpgrades: 0,
      maxEngineerTier: 0,
    },
  };
}

export const MAX_ACCOUNT_LEVEL = 225;

export function getLevelFromXp(xp: number): { level: number; currentXp: number; nextLevelXp: number; progress: number } {  let level = 1;
  let remaining = Math.max(0, Math.floor(xp));
  let needed = 200;
  while (level < 225 && remaining >= needed) {
    remaining -= needed;
    level += 1;
    needed = level >= 225 ? 0 : Math.round(200 + (level - 1) * 90);
  }
  const capped = level >= 225;
  return {
    level,
    currentXp: capped ? 0 : remaining,
    nextLevelXp: capped ? 0 : needed,
    progress: capped ? 1 : Math.max(0, Math.min(1, remaining / needed)),
  };
}

export const ADMIN_UNLOCK_NAME = 'Admin-141';

export const ALL_TOWER_TYPES: TowerType[] = [
  'ranger', 'gunboat', 'hideout', 'recon_sniper', 'engineer', 'mortar', 'aa_gunner',
  'vanguard_assault_squad', 'gunslinger', 'assassin', 'supply_truck', 'jtac', 'drone_operator',
  'cobalt_9', 'headhunter', 'leviathan', 'scrapyard', 'strike_team', 'void_miner',
  'arbalist', 'meltdown', 'harvester', 'sonic_soldier',
  'first_responders', 'marksman', 'vanguard_mech', 'scout', 'droid_station', 'supply_line', 'starbreaker', 'shotgunner',
  'helicopter_base', 'gunship_runway', 'jet_air_base',
];

export function isAdminName(name: string): boolean {
  return name.trim().toLowerCase() === ADMIN_UNLOCK_NAME.toLowerCase();
}

export function getXpForLevel(targetLevel: number): number {
  let total = 0;
  for (let lvl = 1; lvl < targetLevel; lvl++) {
    total += Math.round(200 + (lvl - 1) * 90);
  }
  return total;
}

export function applyAdminUnlockAll(profile: PlayerProfile, extraCampaignNodeKeys?: string[]): void {
  const minAdminXp = getXpForLevel(225);
  if (profile.xp < minAdminXp) profile.xp = minAdminXp;
  if (profile.credits < 999999) profile.credits = 999999;

  profile.unlockedTowers = [...ALL_TOWER_TYPES];
  profile.unlockedTier6 = [...ALL_TOWER_TYPES];
  profile.completedChallenges = CHALLENGES.map((c) => c.id);
  profile.unlockedModifiers = Array.from(
    new Set([...CHALLENGES.map((c) => c.id), ...CUSTOM_MODIFIERS.map((m) => m.id)])
  );
  profile.completedNightmareChapters = [1, 2, 3, 4];

  const defaultCampaignNodes = (['easy', 'intermediate', 'elite', 'expert'] as const).flatMap((d) =>
    (['map1', 'map2', 'map3', 'front_a', 'front_b', 'front_c'] as const).map((s) => `${d}:${s}`)
  );
  profile.completedCampaignNodes = Array.from(
    new Set([...(profile.completedCampaignNodes ?? []), ...defaultCampaignNodes, ...(extraCampaignNodeKeys ?? [])])
  );

  profile.earnedBadges = Array.from(
    new Set([
      ...profile.earnedBadges,
      MIRE_PURIST_BADGE_ID,
      HARBOR_LEVIATHAN_BADGE_ID,
      SCRAPYARD_ELITE_BADGE_ID,
      VOID_SAVIOR_BADGE_ID,
      DETOUR_SURVIVOR_BADGE_ID,
      NIGHTMARE_CONQUEROR_BADGE_ID,
    ])
  );
  profile.voidMinerUnlocked = true;
  profile.voidMinerContractsDone = true;
  profile.voidMinerCutsceneSeen = true;
  profile.starbreakerKills = Math.max(profile.starbreakerKills ?? 0, 5000);
  profile.starbreakerWins = Math.max(profile.starbreakerWins ?? 0, 20);
  profile.cobalt9Kills = Math.max(profile.cobalt9Kills ?? 0, 5000);
  profile.cobalt9Wins = Math.max(profile.cobalt9Wins ?? 0, 20);
  profile.vanguardMechKills = Math.max(profile.vanguardMechKills ?? 0, 5000);
  profile.vanguardMechWins = Math.max(profile.vanguardMechWins ?? 0, 20);
  profile.shotgunnerKills = Math.max(profile.shotgunnerKills ?? 0, 5000);
  profile.shotgunnerWins = Math.max(profile.shotgunnerWins ?? 0, 20);
  profile.unlockedMods = {
    ...(profile.unlockedMods ?? {}),
    starbreaker: ['default', 'compact', 'disruptor'],
    cobalt_9: ['default', 'rotary_minigun', 'heavy_laser_sniper'],
    vanguard_mech: ['default', 'titan', 'rail_mech'],
    shotgunner: ['default', 'buck_breaker', 'viper_choke'],
  };
  if (!profile.equippedMods) profile.equippedMods = {};
  if (!profile.equippedMods.starbreaker) profile.equippedMods.starbreaker = 'default';
  if (!profile.equippedMods.cobalt_9) profile.equippedMods.cobalt_9 = 'default';
  if (!profile.equippedMods.vanguard_mech) profile.equippedMods.vanguard_mech = 'default';
  if (!profile.equippedMods.shotgunner) profile.equippedMods.shotgunner = 'default';

  for (const id of ALL_FABRICATION_MATERIAL_IDS) {
    profile.materials[id] = Math.max(profile.materials[id] ?? 0, 999);
  }
}

export function loadProfile(): PlayerProfile {
  try {
    const raw = window.localStorage.getItem(PROFILE_STORAGE_KEY);
    if (!raw) return createDefaultProfile();
    const parsed = JSON.parse(raw) as Partial<PlayerProfile>;
    const remapTowerId = (id: string): string =>
      id === 'pmc_base'
        ? 'vanguard_assault_squad'
        : id === 'omega_team'
        ? 'strike_team'
        : id === 'barracks' || id === 'contractor'
        ? 'hideout'
        : id === 'voidminer' || id === 'void_syphoner'
        ? 'void_miner'
        : id;
    const remapRecord = <T,>(rec: Record<string, T> | undefined): Record<string, T> => {
      if (!rec || typeof rec !== 'object') return {};
      const out: Record<string, T> = {};
      for (const [k, v] of Object.entries(rec)) {
        const nk = remapTowerId(k);
        if (nk !== k && nk in out) continue;
        out[nk] = v;
      }
      return out;
    };
    const validTowers: TowerType[] = ALL_TOWER_TYPES;
    const unlocked = Array.isArray(parsed.unlockedTowers)
      ? Array.from(
          new Set([
            'ranger',
            ...parsed.unlockedTowers
              .map((t) => remapTowerId(String(t)))
              .filter(
                (t): t is TowerType => validTowers.includes(t as TowerType) && !UNOBTAINABLE_TOWER_TYPES.has(t as TowerType)
              ),
          ])
        )
      : ['ranger'];
    const equippedTowers = Array.isArray(parsed.equippedTowers)
      ? Array.from(
          new Set(
            parsed.equippedTowers
              .map((t) => remapTowerId(String(t)))
              .filter(
                (t): t is TowerType => validTowers.includes(t as TowerType) && (unlocked as TowerType[]).includes(t as TowerType)
              )
          )
        ).slice(0, MAX_EQUIPPED_TOWERS)
      : (unlocked as TowerType[]).slice(0, MAX_EQUIPPED_TOWERS);
    const keybinds = cloneDefaultKeybinds();
    if (parsed.keybinds && typeof parsed.keybinds === 'object') {
      const kb = parsed.keybinds as Partial<KeybindConfig>;
      if (kb.towers && typeof kb.towers === 'object') {
        const rawKb = kb.towers as Record<string, string>;
        for (const t of validTowers) {
          const val =
            rawKb[t] ??
            (t === 'vanguard_assault_squad' ? rawKb.pmc_base : undefined) ??
            (t === 'strike_team' ? rawKb.omega_team : undefined) ??
            (t === 'hideout' ? rawKb.barracks ?? rawKb.contractor : undefined);
          if (typeof val === 'string' && val.trim()) {
            keybinds.towers[t] = val;
          }
        }
      }
      if (typeof kb.airstrike === 'string' && kb.airstrike.trim()) {
        keybinds.airstrike = kb.airstrike;
      }
    }
    const unlockedTier6 = Array.isArray(parsed.unlockedTier6)
      ? Array.from(
          new Set(
            parsed.unlockedTier6
              .map((t) => remapTowerId(String(t)))
              .filter((t): t is TowerType => validTowers.includes(t as TowerType))
          )
        )
      : [];
    const completedChallenges = Array.isArray(parsed.completedChallenges)
      ? Array.from(new Set(parsed.completedChallenges.filter((id): id is string => typeof id === 'string')))
      : [];
    const unlockedModifiers = Array.from(
      new Set([
        ...completedChallenges,
        ...(Array.isArray(parsed.unlockedModifiers)
          ? parsed.unlockedModifiers.filter((id): id is string => typeof id === 'string')
          : []),
      ])
    );
    const claimed = Array.isArray(parsed.claimedAchievements)
      ? Array.from(new Set(parsed.claimedAchievements.filter((id): id is string => typeof id === 'string')))
      : [];
    const now = Date.now();
    const hasValidDaily =
      Array.isArray(parsed.dailyMissions) &&
      parsed.dailyMissions.length > 0 &&
      typeof parsed.dailyResetAt === 'number' &&
      now < parsed.dailyResetAt;
    const daily = hasValidDaily
      ? { missions: parsed.dailyMissions as DailyMissionState[], resetAt: parsed.dailyResetAt as number }
      : generateDailyMissions(now);
    const profile: PlayerProfile = {
      name: typeof parsed.name === 'string' && parsed.name.trim() ? parsed.name.trim().slice(0, 20) : 'Commander',
      xp: typeof parsed.xp === 'number' && Number.isFinite(parsed.xp) ? Math.max(0, Math.floor(parsed.xp)) : 0,
      credits: typeof parsed.credits === 'number' && Number.isFinite(parsed.credits) ? Math.max(0, Math.floor(parsed.credits)) : 0,
      unlockedTowers: unlocked as TowerType[],
      equippedTowers,
      unlockedTier6,
      completedChallenges,
      completedNightmareChapters: Array.isArray(parsed.completedNightmareChapters)
        ? Array.from(
            new Set(
              parsed.completedNightmareChapters.filter(
                (n): n is number => typeof n === 'number' && Number.isInteger(n) && n >= 1 && n <= 4
              )
            )
          ).sort((a, b) => a - b)
        : [],
      completedCampaignNodes: Array.isArray(parsed.completedCampaignNodes)
        ? Array.from(new Set(parsed.completedCampaignNodes.filter((id): id is string => typeof id === 'string')))
        : [],
      claimedOperationBonuses: Array.isArray(parsed.claimedOperationBonuses)
        ? Array.from(new Set(parsed.claimedOperationBonuses.filter((id): id is string => typeof id === 'string')))
        : [],
      mapRecords:
        parsed.mapRecords && typeof parsed.mapRecords === 'object' ? parsed.mapRecords : {},
      unlockedModifiers,
      claimedAchievements: claimed,
      claimedContracts: Array.isArray(parsed.claimedContracts)
        ? Array.from(new Set(parsed.claimedContracts.filter((id): id is string => typeof id === 'string')))
        : [],
      selectedContractTower:
        typeof parsed.selectedContractTower === 'string' && CONTRACT_UNLOCK_TOWERS.includes(parsed.selectedContractTower as TowerType)
          ? (parsed.selectedContractTower as TowerType)
          : 'strike_team',
      bossKillsByType:
        parsed.bossKillsByType && typeof parsed.bossKillsByType === 'object' ? parsed.bossKillsByType : {},
      towerDamageDealt: remapRecord(parsed.towerDamageDealt as Record<string, number> | undefined),
      towerKills: remapRecord(parsed.towerKills as Record<string, number> | undefined),
      towerBossKills: remapRecord(parsed.towerBossKills as Record<string, number> | undefined),
      towerMastery: remapRecord(parsed.towerMastery as Record<string, number> | undefined),
      disabledMastery: remapRecord(parsed.disabledMastery as Record<string, boolean> | undefined),
      selectedMasteryTower: (() => {
        const mapped = typeof parsed.selectedMasteryTower === 'string' ? remapTowerId(parsed.selectedMasteryTower) : '';
        return validTowers.includes(mapped as TowerType) ? (mapped as TowerType) : 'ranger';
      })(),
      earnedBadges: Array.isArray(parsed.earnedBadges)
        ? parsed.earnedBadges.filter((id): id is string => typeof id === 'string')
        : [],
      materials: (() => {
        const m = createEmptyMaterials();
        for (const id of ALL_FABRICATION_MATERIAL_IDS) {
          m[id] = Math.max(0, Math.floor(parsed.materials?.[id] ?? 0));
        }
        return m;
      })(),
      forgeAssembledParts: {
        headhunter: Math.max(0, Math.floor(parsed.forgeAssembledParts?.headhunter ?? 0)),
        cobalt_9: Math.max(0, Math.floor(parsed.forgeAssembledParts?.cobalt_9 ?? 0)),
        vanguard_mech: Math.max(0, Math.floor(parsed.forgeAssembledParts?.vanguard_mech ?? 0)),
        starbreaker: Math.max(0, Math.floor(parsed.forgeAssembledParts?.starbreaker ?? 0)),
      },
      starbreakerKills: Math.max(0, Math.floor(parsed.starbreakerKills ?? parsed.towerKills?.starbreaker ?? 0)),
      starbreakerWins: Math.max(0, Math.floor(parsed.starbreakerWins ?? 0)),
      cobalt9Kills: Math.max(0, Math.floor(parsed.cobalt9Kills ?? parsed.towerKills?.cobalt_9 ?? 0)),
      cobalt9Wins: Math.max(0, Math.floor(parsed.cobalt9Wins ?? 0)),
      vanguardMechKills: Math.max(0, Math.floor(parsed.vanguardMechKills ?? parsed.towerKills?.vanguard_mech ?? 0)),
      vanguardMechWins: Math.max(0, Math.floor(parsed.vanguardMechWins ?? 0)),
      shotgunnerKills: Math.max(0, Math.floor(parsed.shotgunnerKills ?? parsed.towerKills?.shotgunner ?? 0)),
      shotgunnerWins: Math.max(0, Math.floor(parsed.shotgunnerWins ?? 0)),
      unlockedMods: {
        starbreaker: Array.from(new Set(['default', ...(parsed.unlockedMods?.starbreaker ?? [])])),
        cobalt_9: Array.from(new Set(['default', ...(parsed.unlockedMods?.cobalt_9 ?? [])])),
        vanguard_mech: Array.from(new Set(['default', ...(parsed.unlockedMods?.vanguard_mech ?? [])])),
        shotgunner: Array.from(new Set(['default', ...(parsed.unlockedMods?.shotgunner ?? [])])),
      },
      equippedMods: {
        starbreaker: parsed.equippedMods?.starbreaker ?? 'default',
        cobalt_9: parsed.equippedMods?.cobalt_9 ?? 'default',
        vanguard_mech: parsed.equippedMods?.vanguard_mech ?? 'default',
        shotgunner: parsed.equippedMods?.shotgunner ?? 'default',
      },
      voidMinerContractsDone: !!parsed.voidMinerContractsDone,
      voidMinerCutsceneSeen: !!parsed.voidMinerCutsceneSeen,
      voidMinerUnlocked: !!parsed.voidMinerUnlocked || (unlocked as TowerType[]).includes('void_miner'),
      contractStats: {
        ...createEmptyContractStats(),
        ...(parsed.contractStats && typeof parsed.contractStats === 'object' ? parsed.contractStats : {}),
      },
      keybinds,
      dailyMissions: daily.missions.map((m) => ({
        ...m,
        progress: Math.max(0, Math.min(m.goal, Math.floor(m.progress ?? 0))),
        claimed: !!m.claimed,
      })),
      dailyResetAt: daily.resetAt,
      radioCommsEnabled: typeof parsed.radioCommsEnabled === 'boolean' ? parsed.radioCommsEnabled : true,
      stats: {
        gamesPlayed: Math.max(0, Math.floor(parsed.stats?.gamesPlayed ?? 0)),
        victories: Math.max(0, Math.floor(parsed.stats?.victories ?? 0)),
        intermediateVictories: Math.max(0, Math.floor(parsed.stats?.intermediateVictories ?? 0)),
        eliteVictories: Math.max(0, Math.floor(parsed.stats?.eliteVictories ?? 0)),
        expertVictories: Math.max(0, Math.floor(parsed.stats?.expertVictories ?? 0)),
        wavesCleared: Math.max(0, Math.floor(parsed.stats?.wavesCleared ?? 0)),
        totalKills: Math.max(0, Math.floor(parsed.stats?.totalKills ?? 0)),
        bossKills: Math.max(0, Math.floor(parsed.stats?.bossKills ?? 0)),
        sniperKills: Math.max(0, Math.floor(parsed.stats?.sniperKills ?? 0)),
        mortarKills: Math.max(0, Math.floor(parsed.stats?.mortarKills ?? 0)),
        gunslingerKills: Math.max(0, Math.floor(parsed.stats?.gunslingerKills ?? 0)),
        assassinKills: Math.max(0, Math.floor(parsed.stats?.assassinKills ?? 0)),
        airstrikesUsed: Math.max(0, Math.floor(parsed.stats?.airstrikesUsed ?? 0)),
        totalUpgrades: Math.max(0, Math.floor(parsed.stats?.totalUpgrades ?? 0)),
        maxEngineerTier: Math.max(0, Math.floor(parsed.stats?.maxEngineerTier ?? 0)),
      },
    };
    if (isAdminName(profile.name)) {
      applyAdminUnlockAll(profile);
    }
    return profile;
  } catch {
    return createDefaultProfile();
  }
}

export function saveProfile(profile: PlayerProfile): void {
  try {
    window.localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(profile));
  } catch {
    // Ignore storage quota errors
  }
}

export function resetProfile(): PlayerProfile {
  try {
    window.localStorage.removeItem(PROFILE_STORAGE_KEY);
  } catch {
    // Ignore storage access errors
  }
  return createDefaultProfile();
}

export function getMapDifficultyStars(
  profile: PlayerProfile,
  mapId: MapId,
  difficulty: DifficultyId,
  maxWaves: number
): 0 | 1 | 2 | 3 {
  const rec = profile.mapRecords?.[mapId]?.[difficulty];
  if (!rec) return 0;
  if (rec.wins > 0) return 3;
  const pct = maxWaves > 0 ? rec.bestWave / maxWaves : 0;
  if (pct >= 0.75) return 2;
  if (pct >= 0.45) return 1;
  return 0;
}
