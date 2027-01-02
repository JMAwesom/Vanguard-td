import type { MusicTrack } from './audio';
import type { RadioCommsEvent } from './radioComms';
import type { TacticalDamageType, TacticalStance } from './combatRules';
export type { TacticalDamageType, TacticalStance };

export type MapId =
  | 'river_crossing'
  | 'desert_outpost'
  | 'military_base'
  | 'desert_insurgent_base'
  | 'harbor'
  | 'scrapyard_yard'
  | 'the_detour'
  | 'mactan_strait'
  | 'gotthard_alpine'
  | 'ironfall_gorge'
  | 'kowloon_labyrinth'
  | 'blacksite_cryo_dam'
  | 'orbital_spaceport'
  | 'highway_tollbooth'
  | 'subway_concourse'
  | 'rooftop_helipad'
  | 'reactor_core'
  | 'san_francisco'
  | 'paris'
  | 'new_york'
  | 'stonehenge'
  | 'rome'
  | 'rio_de_janeiro'
  | 'matterhorn'
  | 'cairo';

export type TowerType =
  | 'ranger'
  | 'gunboat'
  | 'hideout'
  | 'recon_sniper'
  | 'engineer'
  | 'mortar'
  | 'aa_gunner'
  | 'vanguard_assault_squad'
  | 'gunslinger'
  | 'assassin'
  | 'supply_truck'
  | 'jtac'
  | 'drone_operator'
  | 'cobalt_9'
  | 'headhunter'
  | 'leviathan'
  | 'scrapyard'
  | 'strike_team'
  | 'void_miner'
  | 'arbalist'
  | 'meltdown'
  | 'harvester'
  | 'sonic_soldier'
  | 'first_responders'
  | 'marksman'
  | 'vanguard_mech'
  | 'scout'
  | 'droid_station'
  | 'supply_line'
  | 'starbreaker'
  | 'shotgunner'
  | 'helicopter_base'
  | 'gunship_runway'
  | 'jet_air_base';

export type TargetPriority = 'first' | 'strongest' | 'closest';

export type DifficultyId = 'easy' | 'intermediate' | 'elite' | 'expert' | 'nightmare';

export type EnemyType =
  | 'infantry'
  | 'scout'
  | 'armored_truck'
  | 'stealth'
  | 'drone'
  | 'emp_drone'
  | 'boss'
  | 'pmc_contractor'
  | 'pmc_recon'
  | 'pmc_breacher'
  | 'pmc_gunship'
  | 'pmc_apc'
  | 'pmc_exomech'
  | 'pmc_warlord'
  | 'syn_assassin'
  | 'syn_flanker'
  | 'iron_shielder'
  | 'iron_rocketeer'
  | 'iron_mech'
  | 'vulture_gunship'
  | 'vulture_commander'
  | 'elite_warlord'
  | 'traitor_unit'
  | 'globex_shock'
  | 'globex_stalker'
  | 'globex_gunship'
  | 'globex_tank'
  | 'globex_overlord'
  | 'mire_shambler'
  | 'mire_stalker'
  | 'mire_brute'
  | 'mire_spitter'
  | 'mire_leviathan'
  | 'harbor_leviathan'
  | 'astral_sovereign'
  | 'ironfall_warden'
  | 'iron_crane'
  | 'zero_kelvin'
  | 'orbital_harbinger'
  | 'war_rig_krag'
  | 'assault_sub'
  | 'overmind_juggernaut';

export interface DifficultyDefinition {
  id: DifficultyId;
  name: string;
  faction: string;
  maxWaves: number;
  startCash: number;
  baseHp: number;
  lore: string;
  accent: 'amber' | 'rose' | 'violet' | 'crimson';
}

export const DIFFICULTY_DEFINITIONS: Record<DifficultyId, DifficultyDefinition> = {
  easy: {
    id: 'easy',
    name: 'Easy',
    faction: 'Insurgent Uprising',
    maxWaves: 18,
    startCash: 750,
    baseHp: 200,
    lore: 'Local insurgent cells are pushing toward the perimeter using scavenged vehicles, light infantry, and makeshift stealth scouts. Hold the line, Commander.',
    accent: 'amber',
  },
  intermediate: {
    id: 'intermediate',
    name: 'Intermediate',
    faction: 'Rogue PMC Invasion',
    maxWaves: 24,
    startCash: 750,
    baseHp: 220,
    lore: 'A heavily funded Private Military Company has been contracted to overrun our sector. Expect disciplined mercenary squads, cloaked recon operatives, armored gunships, and heavy tactical armor.',
    accent: 'rose',
  },
  elite: {
    id: 'elite',
    name: 'Elite',
    faction: 'Syndicate Triumvirate',
    maxWaves: 30,
    startCash: 950,
    baseHp: 250,
    lore: 'Multiple rival mercenary companies have closed in around the perimeter. Supplies are thinning, unit morale is sinking fast, and betrayal feels nigh. Hold your ground before the line breaks.',
    accent: 'violet',
  },
  expert: {
    id: 'expert',
    name: 'Expert',
    faction: 'Globex Coalition',
    maxWaves: 35,
    startCash: 950,
    baseHp: 260,
    lore: 'All surviving factions—Insurgents, Rogue PMCs, and the Mercenary Syndicates—have been absorbed into Globex, a ruthless megacorporate war machine. Globex forces are hyper-aggressive, targeting your towers and squads without mercy. Without a Supply Truck, your defenses will crumble.',
    accent: 'crimson',
  },
  nightmare: {
    id: 'nightmare',
    name: 'Nightmare',
    faction: 'Ashen Swarm Protocol',
    maxWaves: 40,
    startCash: 1100,
    baseHp: 240,
    lore: 'Hostile drone swarms darken the sky over HQ and supply lines are burning. Fuel runs dry fast, morale is fractured, and every convoy run is an active ambush. Hold the perimeter at all costs.',
    accent: 'crimson',
  },
};

export type UnitType =
  | 'pistoleero'
  | 'rifleman'
  | 'nvg'
  | 'railtrooper'
  | 'quad_rocket'
  | 'shielder'
  | 'flamethrower'
  | 'pmc_conscript'
  | 'pmc_rifleman'
  | 'pmc_elite'
  | 'pmc_specialist'
  | 'pmc_elite_specialist'
  | 'pmc_light_tank'
  | 'pmc_heavy_tank'
  | 'assassin_rifle'
  | 'assassin_sniper'
  | 'assassin_blade'
  | 'scrap_buggy'
  | 'scrap_truck'
  | 'scrap_guntruck'
  | 'scrap_warrig'
  | 'strike_trooper'
  | 'strike_turret_truck'
  | 'strike_mech'
  | 'prisoner'
  | 'trained_killer'
  | 'police_officer'
  | 'riot_shielder'
  | 'swat_operative'
  | 'military_trooper'
  | 'medic_responder'
  | 'police_car'
  | 'ambulance'
  | 'response_boat'
  | 'gangster'
  | 'rusher'
  | 'cheytac_ranger'
  | 'barrett_ranger'
  | 'apc'
  | 'improved_apc'
  | 'jet_trooper'
  | 'laser_jet_trooper'
  | 'juggernaut'
  | 'javelin'
  | 'assault_droid'
  | 'rocket_bot'
  | 'railshot_commando'
  | 'chainwalker'
  | 'destroyer_x'
  | 'vas_enforcer'
  | 'vas_ranger'
  | 'vas_stryker'
  | 'vas_jet_trooper'
  | 'vas_elite_enforcer'
  | 'vas_deadshot'
  | 'vas_minigun_stryker'
  | 'vas_elite_jet_trooper'
  | 'vas_juggernaut'
  | 'vas_arsonist'
  | 'vas_javelin'
  | 'vst_assaulter'
  | 'vst_breacher'
  | 'vst_marksman'
  | 'vst_ram_truck'
  | 'vst_abrams_mbt'
  | 'vst_goliath_mk1'
  | 'vst_ghost'
  | 'vst_murker_breacher'
  | 'vst_silencer_sniper'
  | 'vst_shredder_guntruck'
  | 'vst_sepv3_mbt'
  | 'vst_goliath_mk2'
  | 'hideout_thug'
  | 'hideout_gunman'
  | 'hideout_enforcer'
  | 'hideout_interceptor'
  | 'hideout_vet_thug'
  | 'hideout_syn_gunman'
  | 'hideout_boss_enforcer'
  | 'hideout_super_interceptor';

export type GamePhase = 'title' | 'playing' | 'victory' | 'defeat';

export interface Vec2 {
  x: number;
  z: number;
}

export interface CliffZone {
  x: number;
  z: number;
  width: number;
  depth: number;
  height: number;
  shape: 'rock' | 'mesa' | 'bunker' | 'watchtower';
  rotationY?: number;
}

export interface TowerBaseConfig {
  type: TowerType;
  name: string;
  cost: number;
  limit: number;
  placement: 'land' | 'water' | 'cliff' | 'both' | 'any';
  range: number;
  footprint: number;
  summary: string;
  hotkey: string;
}

export interface UpgradeInfo {
  name: string;
  cost: number;
  summary: string;
  grantsHidden?: boolean;
  deltas?: string;
}

export interface TowerSnapshot {
  synergies?: { label: string; active: boolean }[];
  id: number;
  type: TowerType;
  name: string;
  topTier: number;
  bottomTier: number;
  maxTier?: number;
  totalInvested: number;
  sellValue: number;
  range: number;
  damage: number;
  fireRate: number;
  priority: TargetPriority;
  hiddenDetection: boolean;
  flyingDetection: boolean;
  ammo: number;
  maxAmmo: number;
  reloading: boolean;
  reloadProgress: number;
  spawnTimer: number;
  spawnInterval: number;
  railTimer: number;
  shieldTimer: number;
  aliveSquad: number;
  maxSquad: number;
  aliveRail: number;
  maxRail: number;
  aliveSpecial: number;
  aliveTank?: number;
  maxTank?: number;
  tankTimer?: number;
  activeSentries?: number;
  maxSentries?: number;
  sentryTimer?: number;
  thermiteTimer?: number;
  hasRepairDrone?: boolean;
  reloadAuraBonus?: number;
  radarAuraBonus?: number;
  radarAuraRadius?: number;
  bountyCashBonus?: number;
  bountyMarkBonus?: number;
  bountyMarkTimer?: number;
  highNoonReady?: boolean;
  gunslingerWeapon?: GunslingerWeaponChoice;
  gunslingerWeapons?: GunslingerWeaponChoice[];
  kills: number;
  damageDealt: number;
  branchLabel: string;
  topLocked: boolean;
  bottomLocked: boolean;
  nextTop: UpgradeInfo | null;
  nextBottom: UpgradeInfo | null;
  isTier6?: boolean;
  tier6Unlocked?: boolean;
  apexLimitReached?: boolean;
  nextTier6?: Tier6Info | null;
  strikeTimer?: number;
  strikeCooldown?: number;
  flareTimer?: number;
  fpvTimer?: number;
  fpvCooldown?: number;
  activeDrones?: number;
  droneAuraRadius?: number;
  droneTagBonusPct?: number;
  gunshipActive?: boolean;
  hp?: number;
  maxHp?: number;
  isCloaked?: boolean;
  stealthBonusPct?: number;
  critChancePct?: number;
  aliveAssRifle?: number;
  maxAssRifle?: number;
  aliveAssSniper?: number;
  maxAssSniper?: number;
  aliveAssBlade?: number;
  maxAssBlade?: number;
  aviation?: import('./aviationData').AviationTowerSnapshot;
  fireRateAuraBonus?: number;
  moraleBetrayalReduction?: number;
  hpAuraBonus?: number;
  dmgReductionAura?: number;
  repairPerTick?: number;
  supplyCashPerWave?: number;
  rocketReady?: boolean;
  flareReady?: boolean;
  cobaltMode?: 'minigun' | 'railgun';
  submerged?: boolean;
  isOnePath?: boolean;
  branchState?: 'linear' | 'choice' | 'a' | 'b';
  trophyStacks?: number;
  trophyMaxStacks?: number;
  trophyDamageBonusPct?: number;
  shredPercent?: number;
  stripsAllResists?: boolean;
  killImmune?: boolean;
  headhunterCritCount?: number;
  headhunterSlowPercent?: number;
  headhunterSlowAura?: boolean;
  ignoreMaxDamage?: boolean;
  leviathanMode?: 'pressure_shards' | 'freezing_beam' | 'thermal_rupture';
  leviathanSecondaryMode?: 'pressure_shards' | 'freezing_beam' | 'thermal_rupture';
  leviathanSplitTarget?: boolean;
  leviathanFreezePct?: number;
  leviathanShardsUnlocked?: boolean;
  leviathanThermalUnlocked?: boolean;
  tidalJudgementUnlocked?: boolean;
  tidalJudgementReady?: boolean;
  tidalJudgementActive?: boolean;
  tidalJudgementTimer?: number;
  tidalJudgementCooldown?: number;
  voidEssence?: number;
  voidRoundHeal?: number;
  voidRoundCash?: number;
  voidBaseHpAdded?: number;
  voidOverhealPerWave?: number;
  arbalistEmbeddedCount?: number;
  arbalistBoltDamage?: number;
  spawnerSlots?: SpawnerSlotSnapshot[];
  masteryTier?: number;
  masteryDmgBonusPct?: number;
  masteryRangeBonusPct?: number;
  masteryIncomeBonusPct?: number;
  masterySpawnRateBonusPct?: number;
  masteryUnitHpBonusPct?: number;
  masteryBurstBonus?: number;
  masteryPassiveName?: string;
  ac130Unlocked?: boolean;
  ac130Ready?: boolean;
  ac130Active?: boolean;
  ac130Cooldown?: number;
  meltdownMaxed?: boolean;
  meltdownNapalmReady?: boolean;
  meltdownNapalmCooldown?: number;
  harvesterLinkedCount?: number;
  harvesterSiphonedTypes?: string[];
  harvesterWeaponCount?: number;
  assassinApprenticeActive?: boolean;
  assassinApprenticePath?: string;
  assassinApprenticeDmgPct?: number;
  arbalistBoltsPerShot?: number;
  contractorLaserActive?: boolean;
  sonicOvercharge?: number;
  sonicOverchargeMax?: number;
  sonicActiveSticks?: number;
  frBoatActive?: boolean;
  frCarActive?: boolean;
  frHasWater?: boolean;
  frBoatHealerMode?: boolean;
  frReviveAvailable?: boolean;
  frRescuedCount?: number;
  frSalvageEarned?: number;
  reconAbilityKind?: 'none' | 'flare' | 'radar';
  reconAbilityReady?: boolean;
  reconAbilityCooldown?: number;
  reconAbilityActiveTimer?: number;
  reconAbilityDuration?: number;
  marksmanWeaponMode?: 'sniper' | 'laser' | 'nuclear';
  isMarksmanCaptain?: boolean;
  marksmanBuffed?: boolean;
  orbitalLaserReady?: boolean;
  orbitalLaserCooldown?: number;
  droneSwarmReady?: boolean;
  droneSwarmCooldown?: number;
  vtolReady?: boolean;
  vtolCooldown?: number;
  vtolActive?: boolean;
  cobaltSwapTimer?: number;
  hasTeslaDome?: boolean;
  isMelee?: boolean;
  unlimitedAmmo?: boolean;
  aaSelfRepairsLeft?: number;
  aaSelfRepairsMax?: number;
  assassinMarkedActive?: boolean;
  voidMinerDormant?: boolean;
  droneWaypoint?: Vec2 | null;
  droneTaskMode?: 'recon' | 'fpv' | 'reaper';
  droneTaskingActive?: boolean;
  jtacWaypoint?: Vec2 | null;
  jtacSelectedStrike?: 'a10' | 'f16' | 'ac130' | 'vtol';
  jtacTaskingActive?: boolean;
  supplyLineCash?: number;
  supplyLineBuffPct?: number;
  damageType?: TacticalDamageType;
  stance?: TacticalStance;
  canStance?: boolean;
  canProne?: boolean;
  stanceReady?: boolean;
  accuracy?: number;
  onCliff?: boolean;
  activeModId?: string;
  modLabel?: string;
  mechVariant?: 'default' | 'titan' | 'rail_mech';
  mechAirlifting?: boolean;
  mechShieldBashReady?: boolean;
  mechShieldBashCooldown?: number;
  mechPodLReady?: boolean;
  mechPodLCooldown?: number;
  mechPodRReady?: boolean;
  mechPodRCooldown?: number;
  mechLockingOn?: boolean;
}

export interface SpawnerSlotSnapshot {
  id: string;
  label: string;
  unitType: string;
  countPerCycle: number;
  alive: number;
  maxAlive: number;
  timer: number;
  interval: number;
  status: 'spawning' | 'capped' | 'paused';
  accent: 'emerald' | 'sky' | 'amber' | 'rose' | 'violet';
  traits?: string[];
}

export type Ac130WeaponId = 'gatling_25' | 'bofors_40' | 'howitzer_105';
export type Ac130OpticMode = 'whot' | 'nvg' | 'color';

export interface Ac130WeaponSnapshot {
  id: Ac130WeaponId;
  label: string;
  ammo: number;
  maxAmmo: number;
  reloading: boolean;
  reloadProgress: number;
}

export interface Ac130Snapshot {
  active: boolean;
  sortieRemaining: number;
  sortieDuration: number;
  cooldownRemaining: number;
  cooldownDuration: number;
  weapon: Ac130WeaponId;
  optic: Ac130OpticMode;
  aimX: number;
  aimY: number;
  orbitX: number;
  orbitZ: number;
  headingDeg: number;
  /** First-person gunner view (crosshair at screen centre). */
  gunner: boolean;
  weapons: Ac130WeaponSnapshot[];
}

/**
 * One-path towers use a single linear 5-tier upgrade path instead of 2 branching paths.
 */
export interface TowerSynergy {
  partner: TowerType;
  stat: 'fireRate' | 'range';
  /** Bonus as a fraction, granted while the partner is alive and within radius. */
  bonus: number;
  /** World-unit radius within which the partner must sit. */
  radius: number;
}

/**
 * Complementary tower pairs, keyed by the tower that receives the buff.
 * Fire-rate bonuses only apply to towers that shoot (ones that use a cooldown).
 */
export const TOWER_SYNERGIES: Partial<Record<TowerType, TowerSynergy[]>> = {
  // Field repairs and ammo resupply
  engineer: [{ partner: 'supply_truck', stat: 'fireRate', bonus: 0.12, radius: 10.5 }],
  supply_truck: [{ partner: 'engineer', stat: 'fireRate', bonus: 0.12, radius: 10.5 }],
  // Crossfire
  ranger: [{ partner: 'gunslinger', stat: 'fireRate', bonus: 0.08, radius: 9 }],
  gunslinger: [{ partner: 'ranger', stat: 'fireRate', bonus: 0.08, radius: 9 }],
  // Drone spotter feeds targets
  recon_sniper: [{ partner: 'drone_operator', stat: 'range', bonus: 0.1, radius: 12 }],
  aa_gunner: [{ partner: 'drone_operator', stat: 'fireRate', bonus: 0.1, radius: 11 }],
  // Forward observer calls in fire
  mortar: [{ partner: 'jtac', stat: 'range', bonus: 0.1, radius: 12 }],
  // Harbor support crew
  gunboat: [{ partner: 'first_responders', stat: 'fireRate', bonus: 0.1, radius: 12 }],
};

export const ONE_PATH_TOWERS: ReadonlySet<TowerType> = new Set<TowerType>([
  'hideout',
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
  'marksman',
  'vanguard_mech',
  'vanguard_assault_squad',
  'first_responders',
  'gunslinger',
  'gunboat',
  'mortar',
  'assassin',
  'supply_truck',
  'engineer',
  'jtac',
  'drone_operator',
  'scout',
  'droid_station',
  'supply_line',
  'starbreaker',
  'shotgunner',
  'helicopter_base',
  'gunship_runway',
  'jet_air_base',
]);

/** Linear through level 2, then the player picks path A (topTier 3-5) or path B (bottomTier 3-5). */
export const LEVEL2_BRANCH_TOWERS: ReadonlySet<TowerType> = new Set<TowerType>(['ranger', 'recon_sniper', 'aa_gunner']);

/** Spotter (Recon Sniper path B) support aura. 0 for every other build. */
export function getSpotterAuraRadius(bottom: number): number {
  return bottom >= 3 ? [13, 15, 17][Math.min(2, bottom - 3)] : 0;
}
export const SPOTTER_RANGE_BONUS = 0.15;
export const SPOTTER_ACCURACY_BONUS = 12;

export function isOnePathTower(type: TowerType): boolean {
  return ONE_PATH_TOWERS.has(type);
}

export function getMaxTowerLevel(type: TowerType): number {
  if (type === 'strike_team') return 5; // Base L1 + 5 upgrades (Lv.1/6 → Lv.6/6)
  if (type === 'hideout') return 4; // Base L1 + 4 upgrades (Lv.1/5 → Lv.5/5)
  if (type === 'vanguard_assault_squad') return 7; // Base L1 + 7 upgrades (Lv.1/8 → Lv.8/8)
  if (type === 'marksman') return 6;
  if (type === 'droid_station' || type === 'supply_line') return 4; // Base L1 + 4 upgrades (Lv.1/5 → Lv.5/5)
  if (type === 'void_miner' || type === 'headhunter' || type === 'leviathan' || type === 'starbreaker') {
    return 4; // Base L1 + 4 upgrades (Lv.1/5 → Lv.5/5)
  }
  if (type === 'helicopter_base') {
    return 5; // Base Lv.0 starter (UH-1 Hueys) + 5 single-country doctrine levels (Lv.1/5 -> Lv.5/5)
  }
  if (type === 'gunship_runway' || type === 'jet_air_base') {
    return 10; // Base Lv.0 + 10 upgrades (Slot 2 pick 0->1, Slot 3 pick 5->6)
  }
  return 5;
}

export interface AfterActionTowerRow {
  type: TowerType;
  name: string;
  damage: number;
  kills: number;
  invested: number;
  destroyed: number;
  efficiency: number; // damage per $100 spent
  sharePct: number;
}

export interface AfterActionReport {
  totalDamage: number;
  airstrikeDamage: number;
  totalInvested: number;
  overallEfficiency: number;
  towersDestroyed: number;
  traitorsTurned: number;
  traitorsEliminated: number;
  mvpTowerType: TowerType | null;
  mvpDamage: number;
  rows: AfterActionTowerRow[];
}

export function getTowerMaxHp(type: TowerType, topTier: number, bottomTier: number, tier6: boolean): number {
  const baseByType: Record<TowerType, number> = {
    ranger: 420,
    gunboat: 780,
    hideout: 900,
    recon_sniper: 390,
    engineer: 500,
    mortar: 560,
    aa_gunner: 480,
    vanguard_assault_squad: 1050,
    gunslinger: 440,
    assassin: 460,
    supply_truck: 2800,
    jtac: 470,
    drone_operator: 460,
    cobalt_9: 720,
    headhunter: 640,
    leviathan: 880,
    scrapyard: 840,
    strike_team: 960,
    void_miner: 780,
    arbalist: 520,
    meltdown: 1120,
    harvester: 980,
    sonic_soldier: 520,
    first_responders: 760,
    marksman: 460,
    vanguard_mech: 1250,
    scout: 340,
    droid_station: 1150,
    supply_line: 680,
    starbreaker: 1350,
    shotgunner: 540,
    helicopter_base: 1450,
    gunship_runway: 1850,
    jet_air_base: 2250,
  };
  const tierSum = topTier + bottomTier;
  const armorBonus = type === 'supply_truck' && (tier6 || topTier >= 5) ? 1.55 : 1.0;
  const mult = (tier6 ? 3.2 : 1 + tierSum * 0.28) * armorBonus;
  return Math.round(baseByType[type] * mult);
}

export type GunslingerWeaponChoice = 'revolver' | 'bounty' | 'shotgun' | 'dual' | 'antique_rifle';

export interface KeybindConfig {
  towers: Record<TowerType, string>;
  airstrike: string;
}

export const DEFAULT_KEYBINDS: KeybindConfig = {
  towers: {
    ranger: 'Digit1',
    gunboat: 'Digit2',
    hideout: 'Digit3',
    recon_sniper: 'Digit4',
    engineer: 'Digit5',
    mortar: 'Digit6',
    aa_gunner: 'Digit7',
    vanguard_assault_squad: 'Digit8',
    gunslinger: 'Digit9',
    assassin: 'Digit0',
    supply_truck: 'Minus',
    jtac: 'Equal',
    drone_operator: 'BracketLeft',
    cobalt_9: 'BracketRight',
    headhunter: 'Backslash',
    leviathan: 'Semicolon',
    scrapyard: 'Quote',
    strike_team: 'Slash',
    void_miner: 'Comma',
    arbalist: 'Period',
    meltdown: 'KeyM',
    harvester: 'KeyH',
    sonic_soldier: 'KeyV',
    first_responders: 'KeyR',
    marksman: 'KeyX',
    vanguard_mech: 'KeyZ',
    scout: '',
    droid_station: '',
    supply_line: '',
    starbreaker: '',
    shotgunner: '',
    helicopter_base: '',
    gunship_runway: '',
    jet_air_base: '',
  },
  airstrike: '',
};

export function formatKeyCode(code: string): string {
  if (!code) return '?';
  if (code.startsWith('Digit')) return code.slice(5);
  if (code.startsWith('Key')) return code.slice(3);
  if (code.startsWith('Numpad')) return `N${code.slice(6)}`;
  if (code === 'Space') return 'SPC';
  if (code === 'Backquote') return '`';
  if (code === 'Minus') return '-';
  if (code === 'Equal') return '=';
  if (code === 'BracketLeft') return '[';
  if (code === 'BracketRight') return ']';
  if (code.startsWith('Arrow')) return code.slice(5).slice(0, 3).toUpperCase();
  return code.toUpperCase().slice(0, 5);
}

export interface Tier6Info {
  name: string;
  cost: number;
  summary: string;
  challengeId: string;
  enabled?: boolean;
}

export const TIER6_UPGRADES: Record<TowerType, Tier6Info> = {
  ranger: {
    name: 'Level 6 Disabled',
    cost: 99999,
    summary: 'Temporarily disabled for balance — only Marksman Level 6 is active this patch.',
    challengeId: '',
    enabled: false,
  },
  gunboat: {
    name: 'Level 6 Disabled',
    cost: 99999,
    summary: 'Temporarily disabled for balance — only Marksman Level 6 is active this patch.',
    challengeId: '',
    enabled: false,
  },
  hideout: {
    name: 'Level 6 Disabled',
    cost: 99999,
    summary: 'Hideout uses a 5-level street syndicate progression.',
    challengeId: '',
    enabled: false,
  },
  recon_sniper: {
    name: 'Level 6 Disabled',
    cost: 99999,
    summary: 'Temporarily disabled for balance — only Marksman Level 6 is active this patch.',
    challengeId: '',
    enabled: false,
  },
  engineer: {
    name: 'Level 6 Disabled',
    cost: 99999,
    summary: 'Temporarily disabled for balance — only Marksman Level 6 is active this patch.',
    challengeId: '',
    enabled: false,
  },
  mortar: {
    name: 'Level 6 Disabled',
    cost: 99999,
    summary: 'Temporarily disabled for balance — only Marksman Level 6 is active this patch.',
    challengeId: '',
    enabled: false,
  },
  aa_gunner: {
    name: 'Level 6 Disabled',
    cost: 99999,
    summary: 'Temporarily disabled for balance — only Marksman Level 6 is active this patch.',
    challengeId: '',
    enabled: false,
  },
  vanguard_assault_squad: {
    name: 'Level 6 Disabled',
    cost: 99999,
    summary: 'Uses 8-level linear progression instead of Tier 6.',
    challengeId: '',
    enabled: false,
  },
  gunslinger: {
    name: 'Level 6 Disabled',
    cost: 99999,
    summary: 'Temporarily disabled for balance — only Marksman Level 6 is active this patch.',
    challengeId: '',
    enabled: false,
  },
  assassin: {
    name: 'Level 6 Disabled',
    cost: 99999,
    summary: 'Temporarily disabled for balance — only Marksman Level 6 is active this patch.',
    challengeId: '',
    enabled: false,
  },
  supply_truck: {
    name: 'Level 6 Disabled',
    cost: 99999,
    summary: 'Temporarily disabled for balance — only Marksman Level 6 is active this patch.',
    challengeId: '',
    enabled: false,
  },
  jtac: {
    name: 'Level 6 Disabled',
    cost: 99999,
    summary: 'Temporarily disabled for balance — only Marksman Level 6 is active this patch.',
    challengeId: '',
    enabled: false,
  },
  drone_operator: {
    name: 'Level 6 Disabled',
    cost: 99999,
    summary: 'Temporarily disabled for balance — only Marksman Level 6 is active this patch.',
    challengeId: '',
    enabled: false,
  },
  cobalt_9: {
    name: 'Level 6 Disabled',
    cost: 99999,
    summary: 'Temporarily disabled for balance — only Marksman Level 6 is active this patch.',
    challengeId: '',
    enabled: false,
  },
  headhunter: {
    name: 'Level 6 Disabled',
    cost: 99999,
    summary: 'Temporarily disabled for balance — only Marksman Level 6 is active this patch.',
    challengeId: '',
    enabled: false,
  },
  leviathan: {
    name: 'Level 6 Disabled',
    cost: 99999,
    summary: 'Temporarily disabled for balance — only Marksman Level 6 is active this patch.',
    challengeId: '',
    enabled: false,
  },
  scrapyard: {
    name: 'Level 6 Disabled',
    cost: 99999,
    summary: 'Temporarily disabled for balance — only Marksman Level 6 is active this patch.',
    challengeId: '',
    enabled: false,
  },
  strike_team: {
    name: 'Level 6 Disabled',
    cost: 99999,
    summary: 'Vanguard Strike Team uses a 6-level linear progression.',
    challengeId: '',
    enabled: false,
  },
  void_miner: {
    name: 'Level 6 Disabled',
    cost: 99999,
    summary: 'Temporarily disabled for balance — only Marksman Level 6 is active this patch.',
    challengeId: '',
    enabled: false,
  },
  arbalist: {
    name: 'Level 6 Disabled',
    cost: 99999,
    summary: 'Temporarily disabled for balance — only Marksman Level 6 is active this patch.',
    challengeId: '',
    enabled: false,
  },
  meltdown: {
    name: 'Level 6 Disabled',
    cost: 99999,
    summary: 'Temporarily disabled for balance — only Marksman Level 6 is active this patch.',
    challengeId: '',
    enabled: false,
  },
  harvester: {
    name: 'Level 6 Disabled',
    cost: 99999,
    summary: 'Temporarily disabled for balance — only Marksman Level 6 is active this patch.',
    challengeId: '',
    enabled: false,
  },
  sonic_soldier: {
    name: 'Level 6 Disabled',
    cost: 99999,
    summary: 'Temporarily disabled for balance — only Marksman Level 6 is active this patch.',
    challengeId: '',
    enabled: false,
  },
  first_responders: {
    name: 'Level 6 Disabled',
    cost: 99999,
    summary: 'Temporarily disabled for balance — only Marksman Level 6 is active this patch.',
    challengeId: '',
    enabled: false,
  },
  marksman: {
    name: 'Nuclear Payload Shot',
    cost: 85000,
    summary: 'Integrated directly into Marksman Level 6 upgrade track.',
    challengeId: '',
    enabled: false,
  },
  vanguard_mech: {
    name: 'Level 6 Disabled',
    cost: 99999,
    summary: 'Temporarily disabled for balance — only Marksman Level 6 is active this patch.',
    challengeId: '',
    enabled: false,
  },
  scout: {
    name: 'Level 6 Disabled',
    cost: 99999,
    summary: 'Temporarily disabled for balance — only Marksman Level 6 is active this patch.',
    challengeId: '',
    enabled: false,
  },
  droid_station: {
    name: 'Level 6 Disabled',
    cost: 99999,
    summary: 'Droid Station uses a 5-level linear progression.',
    challengeId: '',
    enabled: false,
  },
  supply_line: {
    name: 'Level 6 Disabled',
    cost: 99999,
    summary: 'Supply Line uses a 5-level linear progression.',
    challengeId: '',
    enabled: false,
  },
  starbreaker: {
    name: 'Level 6 Disabled',
    cost: 99999,
    summary: 'Use the Armory // Mod Bay to equip Compact or Disruptor weapon conversions.',
    challengeId: '',
    enabled: false,
  },
  shotgunner: {
    name: 'Level 6 Disabled',
    cost: 99999,
    summary: 'Use the Armory // Mod Bay to equip Buck-Breaker or Viper-Choke conversions.',
    challengeId: '',
    enabled: false,
  },
  helicopter_base: { name: 'Level 6 Disabled', cost: 99999, summary: 'Use the 5-level country doctrine track.', challengeId: '', enabled: false },
  gunship_runway: { name: 'Level 6 Disabled', cost: 99999, summary: 'Use the 10-level cumulative Air Wing track.', challengeId: '', enabled: false },
  jet_air_base: { name: 'Level 6 Disabled', cost: 99999, summary: 'Use the 10-level cumulative Air Wing track.', challengeId: '', enabled: false },
};

export interface GameSnapshot {
  phase: GamePhase;
  mapId: MapId;
  difficulty: DifficultyId;
  isSandbox: boolean;
  unlockedTowers: TowerType[];
  wave: number;
  maxWaves: number;
  waveActive: boolean;
  waveCountdown: number;
  autoWave: boolean;
  autoSkip: boolean;
  skipCooldown: number;
  canSkipWave: boolean;
  nextSkipBonus: number;
  lastSkipBonus: { id: number; amount: number } | null;
  enemiesRemaining: number;
  cash: number;
  baseHp: number;
  maxBaseHp: number;
  baseOverheal?: number;
  speed: 1 | 2;
  paused: boolean;
  muted: boolean;
  musicMuted: boolean;
  musicTrack: MusicTrack | null;
  musicVolume?: number;
  sfxVolume?: number;
  radioCommsEnabled?: boolean;
  commsEvent?: RadioCommsEvent | null;
  musicPreviewTrack?: MusicTrack | null;
  musicLayer?: 'lobby' | 'build' | 'combat' | 'boss';
  effectsQuality?: 'low' | 'high';
  counts: Record<TowerType, number>;
  selectedBuild: TowerType | null;
  selectedTower: TowerSnapshot | null;
  patrolTargetingTowerId?: number | null;
  runwayWarning?: string | null;
  totalKills: number;
  elapsedTime: number;
  waveNote: string;
  matchCreditsEarned: number;
  matchXpEarned: number;
  airstrike: {
    charges: number;
    targeting: boolean;
    nextChargeInWaves: number;
    unusedBonusPerWave: number;
    totalBonusEarned: number;
  };
  drone: {
    x: number;
    y: number;
    z: number;
    yawDeg: number;
  };
  cameraViewMode?: 'third_person' | 'overview';
  bossScanner: {
    active: boolean;
    name: string;
    hp: number;
    maxHp: number;
    armor: number;
    isSiegeTitan: boolean;
    variantLabel?: string;
    variantColorHex?: string;
    abilityNote?: string;
  } | null;
  unlockedTier6?: TowerType[];
  equippedTowers?: TowerType[];
  unlockedModifiers?: string[];
  activeModifiers?: string[];
  modifierBonusPct?: number;
  towerCostMult?: number;
  airstrikeDisabled?: boolean;
  ac130?: Ac130Snapshot;
  vtol?: {
    active: boolean;
    remaining: number;
    duration: number;
    x: number;
    z: number;
    gunCd: number;
    rocketCd: number;
    phase: 'inbound' | 'hover' | 'egress';
    /** Player is in the first-person gunner seat. */
    gunner: boolean;
  };
  keybinds?: KeybindConfig;
  sandboxAllowTier6?: boolean;
  afterAction?: AfterActionReport;
  activeChallenge?: {
    id: string;
    name: string;
    unlocksTower: TowerType;
    allowedTowers: TowerType[];
    modifierName: string;
    modifierSummary: string;
    rewardCredits: number;
  } | null;
  activeNightmareChapter?: {
    chapter: number;
    roman: string;
    title: string;
    modifierName: string;
    modifierSummary: string;
    rewardCredits: number;
    unlocksHarvester?: boolean;
    harvesterUnlockedNow?: boolean;
  } | null;
  isProjectMire?: boolean;
  isSubmerged?: boolean;
  floodWave?: number;
  baseDefenseLevel?: number;
  baseDefenseMaxLevel?: number;
  baseDefenseCost?: number;
  lastMaterialDrop?: { id: number; label: string } | null;
  mireUsedSniper?: boolean;
  mireOnlySniper?: boolean;
  mireBadgeAwarded?: boolean;
  isHarborLeviathan?: boolean;
  voidCave?: {
    present: boolean;
    discovered: boolean;
    activated: boolean;
    near: boolean;
    signalActive?: boolean;
    revealed?: boolean;
    breachCleared?: boolean;
    worldX: number;
    worldZ: number;
  };
  voidMinerCutsceneActive?: boolean;
  mechPilot?: {
    active: boolean;
    towerId: number;
    ammo: number;
    maxAmmo: number;
    reloading: boolean;
    reloadProgress: number;
    rocketCooldown: number;
    rocketMaxCooldown: number;
    hasRockets: boolean;
    docking: boolean;
    undocking: boolean;
    variant?: 'default' | 'titan' | 'rail_mech';
    shieldBashCooldown?: number;
    podLCooldown?: number;
    podRCooldown?: number;
    lockingOn?: boolean;
  } | null;
  saviorCutscene?: {
    active: boolean;
    elapsed: number;
    duration: number;
    beat: 'power_loss' | 'rift_open' | 'revive' | 'hero';
    captionTitle: string;
    captionBody: string;
    droneOnline: boolean;
    unlockedReward: boolean;
  };
  detour?: {
    active: boolean;
    oxygen: number;
    heat: number;
    repairStage: number;
    maxRepairStages: number;
    repairPct: number;
    repairCost: number;
    refillO2Cost: number;
    ventHeatCost: number;
    heatwaveActive: boolean;
    awaitingLaunch: boolean;
    cutsceneActive: boolean;
    cutsceneElapsed: number;
    cutsceneDuration: number;
    cutsceneBeat: 'crash' | 'breach' | 'swarm' | 'orders';
    cutsceneTitle: string;
    cutsceneBody: string;
    meltdownUnlocked: boolean;
    // On-foot Commander & Wave 13 finale fields
    weaponMode: 'rifle' | 'radio';
    ammo: number;
    maxAmmo: number;
    reloading: boolean;
    scrapCollected: number;
    cannonReady: boolean;
    cannonCooldown: number;
    cannonTarget: 'body' | 'left_wing' | 'right_wing';
    cannonHits: number;
    leftWingPct: number;
    rightWingPct: number;
    wingsCrippled: boolean;
    megaBeamActive: boolean;
    megaBeamTimer: number;
    megaBeamDuration: number;
    commanderInRamp: boolean;
    ending: 'none' | 'good' | 'bad' | 'vaporized';
  };
  isStormSurge?: boolean;
  floodWarning?: {
    active: boolean;
    remaining: number;
    duration: number;
  };
  convoyEscort?: {
    active: boolean;
    checkpointIndex: number;
    totalCheckpoints: number;
    state: 'driving' | 'repairing' | 'cleared';
    repairTimer: number;
    repairDuration: number;
    progress: number;
    convoyX: number;
    convoyZ: number;
  };
}

export interface MapDefinition {
  id: MapId;
  name: string;
  terrainNote: string;
  hasWater: boolean;
  skyColor: number;
  fogColor: number;
  fogDensity: number;
  groundColor: number;
  accentColor: number;
  waterColor: number;
  roadColor: number;
  waypoints: Vec2[];
  secondaryWaypoints?: Vec2[];
  tertiaryWaypoints?: Vec2[];
  quaternaryWaypoints?: Vec2[];
  roadHalfWidth: number;
  cliffZones: CliffZone[];
  riverSegments?: { x1: number; z1: number; x2: number; z2: number; halfWidth: number }[];
  riverPoints?: Vec2[];
  riverHalfWidth?: number;
  cameraTarget: { x: number; z: number };
  cameraDistance: number;
  bounds: { minX: number; maxX: number; minZ: number; maxZ: number };
  mapTier?: 'beginner' | 'intermediate' | 'advanced' | 'expert';
  pathCount?: 1 | 2 | 3 | 4;
  briefing?: string;
  convoyEscort?: boolean;
  /** Y level of the bay/water surface (negative for suspended bridge decks like Golden Gate). */
  waterSurfaceY?: number;
  /** If true, map represents a high landmark deck (Golden Gate) with abyssal fog/bay below. */
  isElevatedBridgeDeck?: boolean;
}

export const MAP_DEFINITIONS: Record<MapId, MapDefinition> = {
  the_detour: {
    id: 'the_detour',
    name: 'Detour: Stranded World',
    terrainNote: 'Alien World · 3 Flat Paths · NO Water / NO Cliffs',
    hasWater: false,
    skyColor: 0x241232,
    fogColor: 0x3b1b3e,
    fogDensity: 0.0095,
    groundColor: 0x2c1e38,
    accentColor: 0x4c2b59,
    waterColor: 0x157f8c,
    roadColor: 0x1f1726,
    waypoints: [
      { x: -29, z: 0 },
      { x: 24, z: 0 },
    ],
    secondaryWaypoints: [
      { x: -28, z: -14.5 },
      { x: -4, z: -11.5 },
      { x: 14, z: -4.2 },
      { x: 24, z: 0 },
    ],
    tertiaryWaypoints: [
      { x: -28, z: 14.5 },
      { x: -4, z: 11.5 },
      { x: 14, z: 4.2 },
      { x: 24, z: 0 },
    ],
    roadHalfWidth: 2.35,
    cliffZones: [],
    cameraTarget: { x: 0, z: 0 },
    cameraDistance: 48,
    bounds: { minX: -28, maxX: 28, minZ: -20, maxZ: 20 },
  },
  river_crossing: {
    id: 'river_crossing',
    name: 'River Crossing',
    terrainNote: 'Land & Water',
    hasWater: true,
    skyColor: 0x9ec5e5,
    fogColor: 0xaed0e8,
    fogDensity: 0.0085,
    groundColor: 0x4f7d42,
    accentColor: 0x3b6331,
    waterColor: 0x1c7fa8,
    roadColor: 0x474c54,
    waypoints: [
      { x: -30, z: -14 },
      { x: -16, z: -14 },
      { x: -16, z: 12 },
      { x: -2, z: 12 },
      { x: 2, z: -10 },
      { x: 16, z: -10 },
      { x: 16, z: 14 },
      { x: 30, z: 14 },
    ],
    roadHalfWidth: 2.35,
    riverPoints: [
      { x: -38, z: 2 },
      { x: -10, z: 1 },
      { x: 0, z: 1 },
      { x: 10, z: 2 },
      { x: 38, z: 1 },
    ],
    riverHalfWidth: 4.1,
    cliffZones: [
      { x: -24, z: -6.5, width: 6.4, depth: 5.0, height: 2.3, shape: 'rock' },
      { x: -8.5, z: -7.5, width: 7.0, depth: 5.2, height: 2.6, shape: 'rock' },
      { x: 8.5, z: 10.5, width: 7.0, depth: 5.0, height: 2.4, shape: 'rock' },
      { x: 24, z: -7.5, width: 6.2, depth: 5.0, height: 2.5, shape: 'rock' },
    ],
    cameraTarget: { x: 0, z: 0 },
    cameraDistance: 44,
    bounds: { minX: -28, maxX: 28, minZ: -20, maxZ: 20 },
  },
  desert_outpost: {
    id: 'desert_outpost',
    name: 'Desert Outpost',
    terrainNote: 'Land Only',
    hasWater: false,
    skyColor: 0xe6c89a,
    fogColor: 0xe2c396,
    fogDensity: 0.009,
    groundColor: 0xc99c63,
    accentColor: 0xa97643,
    waterColor: 0x1c7fa8,
    roadColor: 0x7d654b,
    waypoints: [
      { x: -30, z: 14 },
      { x: -18, z: 14 },
      { x: -18, z: -14 },
      { x: -4, z: -14 },
      { x: -4, z: 4 },
      { x: 10, z: 4 },
      { x: 10, z: -14 },
      { x: 22, z: -14 },
      { x: 22, z: 12 },
      { x: 30, z: 12 },
    ],
    roadHalfWidth: 2.35,
    cliffZones: [
      { x: -11, z: -3.5, width: 6.6, depth: 8.5, height: 2.6, shape: 'mesa' },
      { x: 3, z: -6.5, width: 6.6, depth: 7.5, height: 2.9, shape: 'mesa' },
      { x: 3, z: 13.5, width: 9.0, depth: 5.8, height: 2.4, shape: 'mesa' },
      { x: 16, z: -1.5, width: 5.4, depth: 9.0, height: 2.7, shape: 'mesa' },
    ],
    cameraTarget: { x: 0, z: 0 },
    cameraDistance: 45,
    bounds: { minX: -28, maxX: 28, minZ: -20, maxZ: 20 },
  },
  military_base: {
    id: 'military_base',
    name: 'Military Base',
    terrainNote: 'Land Only',
    hasWater: false,
    skyColor: 0xa9bac9,
    fogColor: 0xa9bac9,
    fogDensity: 0.0085,
    groundColor: 0x627358,
    accentColor: 0x7b8287,
    waterColor: 0x1c7fa8,
    roadColor: 0x3b4048,
    waypoints: [
      { x: -30, z: -16 },
      { x: -8, z: -16 },
      { x: -8, z: 14 },
      { x: -20, z: 14 },
      { x: -20, z: 0 },
      { x: 16, z: 0 },
      { x: 16, z: -14 },
      { x: 24, z: -14 },
      { x: 24, z: 16 },
      { x: 30, z: 16 },
    ],
    roadHalfWidth: 2.35,
    cliffZones: [
      { x: -24, z: -8, width: 6.6, depth: 6.2, height: 2.5, shape: 'bunker' },
      { x: 4, z: -8.5, width: 6.6, depth: 6.2, height: 2.7, shape: 'watchtower' },
      { x: 8, z: 10.5, width: 8.0, depth: 6.2, height: 2.4, shape: 'bunker' },
      { x: -14, z: 7, width: 4.8, depth: 5.8, height: 2.8, shape: 'watchtower' },
    ],
    cameraTarget: { x: 0, z: 0 },
    cameraDistance: 46,
    bounds: { minX: -28, maxX: 28, minZ: -20, maxZ: 20 },
  },
  desert_insurgent_base: {
    id: 'desert_insurgent_base',
    name: 'Desert Insurgent Base',
    terrainNote: 'Land & Many Cliffs',
    hasWater: false,
    skyColor: 0xddb888,
    fogColor: 0xd7ad79,
    fogDensity: 0.0082,
    groundColor: 0xc89558,
    accentColor: 0x9b5a34,
    waterColor: 0x1c7fa8,
    roadColor: 0x7a5c3f,
    waypoints: [
      { x: -30, z: -14 },
      { x: -16, z: -14 },
      { x: -16, z: 13 },
      { x: -3, z: 13 },
      { x: -3, z: -12 },
      { x: 10, z: -12 },
      { x: 10, z: 13 },
      { x: 22, z: 13 },
      { x: 22, z: -13 },
      { x: 30, z: -13 },
    ],
    roadHalfWidth: 2.25,
    cliffZones: [
      { x: -23, z: -5.5, width: 6.4, depth: 8.6, height: 2.9, shape: 'mesa' },
      { x: -23, z: 6.5, width: 6.2, depth: 8.0, height: 2.5, shape: 'bunker' },
      { x: -9.5, z: -6.5, width: 6.4, depth: 8.6, height: 3.1, shape: 'mesa' },
      { x: -9.5, z: 4.5, width: 6.4, depth: 7.4, height: 2.6, shape: 'bunker' },
      { x: 3.5, z: -3.5, width: 6.4, depth: 8.2, height: 2.8, shape: 'bunker' },
      { x: 3.5, z: 6.8, width: 6.4, depth: 7.0, height: 3.2, shape: 'mesa' },
      { x: 16, z: -4.5, width: 5.8, depth: 9.0, height: 3.0, shape: 'mesa' },
      { x: 16, z: 5.5, width: 5.8, depth: 7.4, height: 2.6, shape: 'bunker' },
      { x: 3.5, z: -18.4, width: 7.2, depth: 4.8, height: 3.4, shape: 'mesa' },
      { x: -9.5, z: 18.4, width: 7.6, depth: 4.6, height: 3.1, shape: 'mesa' },
    ],
    cameraTarget: { x: 0, z: 0 },
    cameraDistance: 49,
    bounds: { minX: -28, maxX: 28, minZ: -21, maxZ: 21 },
  },
  harbor: {
    id: 'harbor',
    name: 'Harbor Dock',
    terrainNote: 'Pier, Cranes & Deep Sea',
    hasWater: true,
    skyColor: 0x7eaac8,
    fogColor: 0x89b3ce,
    fogDensity: 0.008,
    groundColor: 0x5c6670,
    accentColor: 0x3b444d,
    waterColor: 0x0d5c82,
    roadColor: 0x383f47,
    waypoints: [
      { x: -30, z: -12 },
      { x: -12, z: -12 },
      { x: -12, z: -2 },
      { x: 10, z: -2 },
      { x: 10, z: -13 },
      { x: 22, z: -13 },
      { x: 22, z: 10 },
      { x: 30, z: 10 },
    ],
    roadHalfWidth: 2.3,
    riverPoints: [
      { x: -38, z: 13 },
      { x: -10, z: 13 },
      { x: 10, z: 14 },
      { x: 38, z: 14 },
    ],
    riverHalfWidth: 6.2,
    cliffZones: [
      { x: -22, z: -3.5, width: 6.4, depth: 5.2, height: 2.4, shape: 'bunker' },
      { x: -1, z: -11.5, width: 6.6, depth: 5.4, height: 2.7, shape: 'watchtower' },
      { x: 16, z: -4.5, width: 5.6, depth: 6.0, height: 2.5, shape: 'bunker' },
    ],
    cameraTarget: { x: 0, z: 1 },
    cameraDistance: 46,
    bounds: { minX: -28, maxX: 28, minZ: -20, maxZ: 20 },
  },
  scrapyard_yard: {
    id: 'scrapyard_yard',
    name: 'Scrapyard Junction',
    terrainNote: 'Two-Lane · Tight Clearance',
    hasWater: false,
    skyColor: 0x9b9282,
    fogColor: 0xa29785,
    fogDensity: 0.0095,
    groundColor: 0x5d574c,
    accentColor: 0x453e34,
    waterColor: 0x1c7fa8,
    roadColor: 0x38342e,
    waypoints: [
      { x: -30, z: -11 },
      { x: -14, z: -11 },
      { x: -14, z: -4.5 },
      { x: 4, z: -4.5 },
      { x: 4, z: 0 },
      { x: 30, z: 0 },
    ],
    secondaryWaypoints: [
      { x: -30, z: 11 },
      { x: -14, z: 11 },
      { x: -14, z: 4.5 },
      { x: 4, z: 4.5 },
      { x: 4, z: 0 },
      { x: 30, z: 0 },
    ],
    roadHalfWidth: 2.45,
    cliffZones: [
      { x: -4.5, z: -12.5, width: 5.0, depth: 4.2, height: 2.2, shape: 'bunker' },
      { x: -4.5, z: 12.5, width: 5.0, depth: 4.2, height: 2.2, shape: 'bunker' },
    ],
    cameraTarget: { x: 0, z: 0 },
    cameraDistance: 46,
    bounds: { minX: -28, maxX: 28, minZ: -18, maxZ: 18 },
  },

  // 6 Extra-Long Custom Maps
  mactan_strait: {
    id: 'mactan_strait', name: 'Mactan Strait Archipelago', terrainNote: '135 Units · Islands, Bridges & Naval Channels',
    hasWater: true, skyColor: 0x87b8d1, fogColor: 0xa8c4d2, fogDensity: 0.008, groundColor: 0x6a8051, accentColor: 0x4a6a42, waterColor: 0x147ca3, roadColor: 0x3d4648,
    waypoints: [{x:-30,z:-14},{x:-20,z:-14},{x:-20,z:-8},{x:-12,z:-8},{x:-12,z:14},{x:-2,z:14},{x:-2,z:-10},{x:8,z:-10},{x:8,z:11},{x:18,z:11},{x:18,z:-12},{x:30,z:-12}],
    roadHalfWidth: 2.35, riverPoints:[{x:-38,z:2},{x:-10,z:2},{x:10,z:2},{x:38,z:2}], riverHalfWidth:5.2,
    cliffZones:[{x:-18,z:-16,width:6,depth:5,height:2.4,shape:'rock'},{x:2,z:16,width:7,depth:5,height:2.6,shape:'rock'},{x:22,z:-14,width:6,depth:5,height:2.5,shape:'bunker'}],
    cameraTarget:{x:0,z:0},cameraDistance:50,bounds:{minX:-28,maxX:28,minZ:-22,maxZ:22},
  },
  gotthard_alpine: {
    id:'gotthard_alpine',name:'Gotthard Alpine Switchbacks',terrainNote:'145 Units · Snow, Viaducts & Switchbacks',
    hasWater:false,skyColor:0xa9c3d8,fogColor:0xb6c8d5,fogDensity:0.009,groundColor:0x6e7f82,accentColor:0x526a6d,waterColor:0x1c7fa8,roadColor:0x596064,
    waypoints:[{x:-30,z:-18},{x:-20,z:-18},{x:-20,z:-4},{x:-10,z:-4},{x:-10,z:14},{x:0,z:14},{x:0,z:-12},{x:10,z:-12},{x:10,z:10},{x:20,z:10},{x:20,z:-16},{x:30,z:-16}],
    roadHalfWidth:2.25,cliffZones:[{x:-22,z:-8,width:7,depth:7,height:3.4,shape:'rock'},{x:-4,z:8,width:8,depth:6,height:3.8,shape:'rock'},{x:12,z:-8,width:7,depth:7,height:3.5,shape:'rock'},{x:24,z:12,width:6,depth:6,height:3.2,shape:'rock'}],
    cameraTarget:{x:0,z:0},cameraDistance:52,bounds:{minX:-28,maxX:28,minZ:-22,maxZ:22},
  },
  ironfall_gorge: {
    id:'ironfall_gorge',name:'Ironfall Slag Gorge',terrainNote:'140 Units · Volcanic Steel Gorge',
    hasWater:false,skyColor:0x4d3028,fogColor:0x5a3328,fogDensity:0.011,groundColor:0x4b3a32,accentColor:0x6b3a2c,waterColor:0x1c7fa8,roadColor:0x2d2928,
    waypoints:[{x:-30,z:-10},{x:-18,z:-10},{x:-18,z:12},{x:-8,z:12},{x:-8,z:-14},{x:2,z:-14},{x:2,z:10},{x:12,z:10},{x:12,z:-12},{x:22,z:-12},{x:22,z:14},{x:30,z:14}],
    roadHalfWidth:2.35,cliffZones:[{x:-20,z:-2,width:8,depth:9,height:3.2,shape:'mesa'},{x:-6,z:14,width:7,depth:5,height:3.5,shape:'mesa'},{x:8,z:-14,width:8,depth:5,height:3.6,shape:'bunker'},{x:20,z:4,width:7,depth:8,height:3.4,shape:'mesa'}],
    cameraTarget:{x:0,z:0},cameraDistance:50,bounds:{minX:-28,maxX:28,minZ:-22,maxZ:22},
  },
  kowloon_labyrinth: {
    id:'kowloon_labyrinth',name:'Kowloon Container Labyrinth',terrainNote:'130 Units · Urban Container Maze',
    hasWater:false,skyColor:0x7b8796,fogColor:0x89939b,fogDensity:0.012,groundColor:0x5c6062,accentColor:0x46505a,waterColor:0x1c7fa8,roadColor:0x34383a,
    waypoints:[{x:-30,z:-14},{x:-22,z:-14},{x:-22,z:10},{x:-12,z:10},{x:-12,z:-12},{x:-2,z:-12},{x:-2,z:14},{x:8,z:14},{x:8,z:-10},{x:18,z:-10},{x:18,z:12},{x:30,z:12}],
    roadHalfWidth:2.2,cliffZones:[{x:-20,z:-5,width:6,depth:7,height:3,shape:'bunker'},{x:-8,z:10,width:6,depth:6,height:3.1,shape:'bunker'},{x:5,z:-10,width:7,depth:6,height:3.2,shape:'bunker'},{x:18,z:8,width:6,depth:7,height:3,shape:'watchtower'}],
    cameraTarget:{x:0,z:0},cameraDistance:48,bounds:{minX:-28,maxX:28,minZ:-22,maxZ:22},
  },
  blacksite_cryo_dam: {
    id:'blacksite_cryo_dam',name:'Blacksite Cryo-Dam',terrainNote:'145 Units · Cryo Dam & Frozen Spillways',
    hasWater:true,skyColor:0x9fb8c9,fogColor:0xb2c5cf,fogDensity:0.011,groundColor:0x73858a,accentColor:0x526b73,waterColor:0x1f879d,roadColor:0x4d565a,
    waypoints:[{x:-30,z:-16},{x:-18,z:-16},{x:-18,z:-6},{x:-8,z:-6},{x:-8,z:12},{x:2,z:12},{x:2,z:-14},{x:12,z:-14},{x:12,z:8},{x:22,z:8},{x:22,z:-12},{x:30,z:-12}],
    roadHalfWidth:2.35,riverPoints:[{x:-38,z:16},{x:-10,z:16},{x:10,z:16},{x:38,z:16}],riverHalfWidth:5.0,
    cliffZones:[{x:-20,z:-6,width:7,depth:7,height:3.2,shape:'bunker'},{x:-5,z:14,width:7,depth:5,height:3.4,shape:'rock'},{x:10,z:-14,width:7,depth:6,height:3.3,shape:'bunker'},{x:22,z:8,width:6,depth:7,height:3.1,shape:'watchtower'}],
    cameraTarget:{x:0,z:0},cameraDistance:52,bounds:{minX:-28,maxX:28,minZ:-22,maxZ:22},
  },
  orbital_spaceport: {
    id:'orbital_spaceport',name:'Vanguard Orbital Spaceport',terrainNote:'150 Units · Launch Pad & Orbital Runways',
    hasWater:false,skyColor:0x9db1c2,fogColor:0xb0bcc5,fogDensity:0.0075,groundColor:0x6a7074,accentColor:0x48545d,waterColor:0x1c7fa8,roadColor:0x2f3438,
    waypoints:[{x:-30,z:-12},{x:-20,z:-12},{x:-20,z:14},{x:-10,z:14},{x:-10,z:-14},{x:0,z:-14},{x:0,z:12},{x:10,z:12},{x:10,z:-12},{x:20,z:-12},{x:20,z:14},{x:30,z:14}],
    roadHalfWidth:2.5,cliffZones:[{x:-22,z:-6,width:7,depth:7,height:2.8,shape:'bunker'},{x:-6,z:12,width:8,depth:5,height:3,shape:'watchtower'},{x:8,z:-14,width:8,depth:5,height:3,shape:'bunker'},{x:22,z:8,width:7,depth:7,height:3,shape:'watchtower'}],
    cameraTarget:{x:0,z:0},cameraDistance:54,bounds:{minX:-28,maxX:28,minZ:-22,maxZ:22},
  },

  // 4 Short Optional Spec-Ops Maps
  highway_tollbooth: {
    id:'highway_tollbooth',name:'Highway Tollbooth Ambush',terrainNote:'55 Units · Easy Tollway Ambush',
    hasWater:false,skyColor:0x9bb4c6,fogColor:0xb1c1c9,fogDensity:0.008,groundColor:0x65704f,accentColor:0x6d6a56,waterColor:0x1c7fa8,roadColor:0x3b3d3e,
    waypoints:[{x:-30,z:-4},{x:-18,z:-4},{x:-18,z:4},{x:-6,z:4},{x:-6,z:-4},{x:6,z:-4},{x:6,z:4},{x:30,z:4}],roadHalfWidth:2.3,
    cliffZones:[{x:-12,z:12,width:5,depth:4,height:1.8,shape:'bunker'},{x:12,z:-12,width:5,depth:4,height:1.8,shape:'watchtower'}],cameraTarget:{x:0,z:0},cameraDistance:44,bounds:{minX:-28,maxX:28,minZ:-18,maxZ:18},
  },
  subway_concourse: {
    id:'subway_concourse',name:'Subway Station Concourse',terrainNote:'60 Units · Underground Platform Maze',
    hasWater:false,skyColor:0x4d5964,fogColor:0x596368,fogDensity:0.014,groundColor:0x4c5052,accentColor:0x383d40,waterColor:0x1c7fa8,roadColor:0x272a2b,
    waypoints:[{x:-30,z:-8},{x:-18,z:-8},{x:-18,z:8},{x:-8,z:8},{x:-8,z:-8},{x:4,z:-8},{x:4,z:8},{x:16,z:8},{x:16,z:-8},{x:30,z:-8}],roadHalfWidth:2.1,
    cliffZones:[{x:-18,z:14,width:5,depth:4,height:1.8,shape:'bunker'},{x:8,z:-14,width:6,depth:4,height:1.8,shape:'watchtower'}],cameraTarget:{x:0,z:0},cameraDistance:42,bounds:{minX:-28,maxX:28,minZ:-18,maxZ:18},
  },
  rooftop_helipad: {
    id:'rooftop_helipad',name:'Rooftop Helipad Siege',terrainNote:'62 Units · Rooftop Extraction Zone',
    hasWater:false,skyColor:0x91a8ba,fogColor:0x9fb0ba,fogDensity:0.009,groundColor:0x565d60,accentColor:0x3f4649,waterColor:0x1c7fa8,roadColor:0x3a3d3f,
    waypoints:[{x:-30,z:-10},{x:-16,z:-10},{x:-16,z:6},{x:-4,z:6},{x:-4,z:-10},{x:8,z:-10},{x:8,z:8},{x:20,z:8},{x:20,z:-8},{x:30,z:-8}],roadHalfWidth:2.15,
    cliffZones:[{x:-20,z:12,width:6,depth:5,height:2.4,shape:'bunker'},{x:4,z:-12,width:7,depth:5,height:2.5,shape:'watchtower'},{x:20,z:12,width:6,depth:5,height:2.3,shape:'bunker'}],cameraTarget:{x:0,z:0},cameraDistance:44,bounds:{minX:-28,maxX:28,minZ:-18,maxZ:18},
  },
  reactor_core: {
    id:'reactor_core',name:'Reactor Core Breach Chamber',terrainNote:'68 Units · Expert Reactor Sector',
    hasWater:false,skyColor:0x4d352f,fogColor:0x5f4038,fogDensity:0.012,groundColor:0x4a3a34,accentColor:0x7a4636,waterColor:0x1c7fa8,roadColor:0x2d2928,
    waypoints:[{x:-30,z:-12},{x:-18,z:-12},{x:-18,z:12},{x:-8,z:12},{x:-8,z:-14},{x:4,z:-14},{x:4,z:12},{x:16,z:12},{x:16,z:-10},{x:30,z:-10}],roadHalfWidth:2.25,
    cliffZones:[{x:-20,z:-4,width:7,depth:7,height:3.0,shape:'bunker'},{x:-4,z:14,width:7,depth:5,height:3.2,shape:'watchtower'},{x:10,z:-14,width:7,depth:5,height:3.3,shape:'bunker'},{x:22,z:8,width:6,depth:7,height:3.1,shape:'mesa'}],cameraTarget:{x:0,z:0},cameraDistance:46,bounds:{minX:-28,maxX:28,minZ:-20,maxZ:20},
  },
  // === 8 WORLD LANDMARK MAPS ===
  san_francisco: {
    id: 'san_francisco',
    name: 'San Francisco: Golden Gate',
    terrainNote: 'Bridge Deck Escort · 3–5 Repair Checkpoints · Bay Water',
    mapTier: 'expert',
    pathCount: 2,
    briefing: 'Escort the Armored Vanguard Convoy directly atop the Golden Gate Bridge upper deck.\nHold 3 (Easy) to 5 (Nightmare) repair checkpoints while hostiles storm the steel lanes.',
    convoyEscort: true,
    isElevatedBridgeDeck: true,
    waterSurfaceY: -4.2,
    hasWater: true,
    skyColor: 0x9fc2db,
    fogColor: 0xd9dfe6,
    fogDensity: 0.0082,
    groundColor: 0x61676e,
    accentColor: 0xc0392b,
    waterColor: 0x1a5678,
    roadColor: 0x343940,
    // Dual parallel bridge lanes sweeping eastbound across the upper deck
    waypoints: [
      { x: -34, z: -2.8 },
      { x: 34, z: -2.8 },
    ],
    secondaryWaypoints: [
      { x: -34, z: 2.8 },
      { x: 34, z: 2.8 },
    ],
    roadHalfWidth: 2.1,
    riverPoints: [
      { x: -42, z: -18.5 },
      { x: 42, z: -18.5 },
    ],
    riverHalfWidth: 5.5,
    cliffZones: [
      { x: -16, z: -9.6, width: 8.5, depth: 3.2, height: 1.9, shape: 'bunker' },
      { x: 16, z: -9.6, width: 8.5, depth: 3.2, height: 1.9, shape: 'bunker' },
      { x: -16, z: 9.6, width: 8.5, depth: 3.2, height: 1.9, shape: 'bunker' },
      { x: 16, z: 9.6, width: 8.5, depth: 3.2, height: 1.9, shape: 'bunker' },
    ],
    cameraTarget: { x: 0, z: 0 },
    cameraDistance: 50,
    bounds: { minX: -32, maxX: 32, minZ: -12, maxZ: 12 },
  },
  paris: {
    id: 'paris',
    name: 'Paris',
    terrainNote: 'Haussmann Blocks · Seine River · Eiffel Tower',
    mapTier: 'beginner',
    pathCount: 1,
    briefing: 'Hold the tree-lined boulevard from the Metro stairs across the Seine canal.\nReinforce the stone bridges guarding the eastern Eiffel Tower plaza.',
    hasWater: true,
    skyColor: 0x9ac3e8,
    fogColor: 0xc2d8eb,
    fogDensity: 0.0072,
    groundColor: 0x678350,
    accentColor: 0xd9cfb8,
    waterColor: 0x267ca1,
    roadColor: 0x525257,
    // ~126 units single winding boulevard from Metro station stairs to Eiffel plaza
    waypoints: [
      { x: -30, z: -14 },
      { x: -18, z: -14 },
      { x: -18, z: 12 },
      { x: -4, z: 12 },
      { x: -4, z: -12 },
      { x: 10, z: -12 },
      { x: 10, z: 10 },
      { x: 24, z: 10 },
      { x: 28, z: -2 },
    ],
    roadHalfWidth: 2.35,
    riverPoints: [
      { x: -40, z: 0.5 },
      { x: -10, z: 0 },
      { x: 4, z: -0.5 },
      { x: 18, z: 1.0 },
      { x: 40, z: 0.5 },
    ],
    riverHalfWidth: 3.6,
    cliffZones: [
      { x: -25, z: -6.5, width: 5.5, depth: 4.5, height: 2.0, shape: 'bunker' },
      { x: 3, z: 10.5, width: 5.2, depth: 4.2, height: 2.1, shape: 'bunker' },
      { x: 17.5, z: -7.5, width: 5.6, depth: 4.6, height: 2.2, shape: 'bunker' },
    ],
    cameraTarget: { x: 0, z: 0 },
    cameraDistance: 46,
    bounds: { minX: -30, maxX: 30, minZ: -20, maxZ: 20 },
  },
  new_york: {
    id: 'new_york',
    name: 'New York',
    terrainNote: 'Manhattan Avenue · 2 Paths · Brooklyn Bridge',
    mapTier: 'beginner',
    pathCount: 2,
    briefing: 'Dual parallel avenues drive straight between Midtown skyscrapers toward the East River.\nKeep both lanes covered before hostiles breach the Brooklyn Bridge arches.',
    hasWater: false,
    skyColor: 0x8db6d8,
    fogColor: 0xb7cadc,
    fogDensity: 0.008,
    groundColor: 0x585f66,
    accentColor: 0x3b4148,
    waterColor: 0x1d5f80,
    roadColor: 0x2f3338,
    // 2 parallel winding avenues converging on Brooklyn Bridge arches
    waypoints: [
      { x: -30, z: -10 },
      { x: -14, z: -10 },
      { x: -10, z: -15 },
      { x: 8, z: -15 },
      { x: 12, z: -6 },
      { x: 28, z: -2 },
    ],
    secondaryWaypoints: [
      { x: -30, z: 10 },
      { x: -14, z: 10 },
      { x: -10, z: 15 },
      { x: 8, z: 15 },
      { x: 12, z: 6 },
      { x: 28, z: 2 },
    ],
    roadHalfWidth: 2.15,
    cliffZones: [
      { x: -20, z: 0, width: 6.4, depth: 8.5, height: 2.4, shape: 'bunker' },
      { x: 0, z: 0, width: 7.4, depth: 9.2, height: 2.8, shape: 'watchtower' },
      { x: 20, z: -11, width: 5.8, depth: 4.8, height: 2.2, shape: 'bunker' },
      { x: 20, z: 11, width: 5.8, depth: 4.8, height: 2.2, shape: 'bunker' },
    ],
    cameraTarget: { x: 0, z: 0 },
    cameraDistance: 47,
    bounds: { minX: -30, maxX: 30, minZ: -20, maxZ: 20 },
  },
  stonehenge: {
    id: 'stonehenge',
    name: 'Stonehenge',
    terrainNote: 'Salisbury Plain · 2 Paths · Burial Mound Cliffs',
    mapTier: 'intermediate',
    pathCount: 2,
    briefing: 'Rolling Salisbury grass circles the ancient megalithic ring and nearby RAF perimeter.\nStation snipers atop the earthen burial mounds to cover both sweeping approaches.',
    hasWater: false,
    skyColor: 0xa0b9c8,
    fogColor: 0xbecbd3,
    fogDensity: 0.0085,
    groundColor: 0x5c7d42,
    accentColor: 0x456031,
    waterColor: 0x266d85,
    roadColor: 0x6b604e,
    waypoints: [
      { x: -30, z: -13 },
      { x: -16, z: -13 },
      { x: -12, z: -4 },
      { x: 0, z: -10 },
      { x: 12, z: -4 },
      { x: 16, z: -13 },
      { x: 28, z: -1 },
    ],
    secondaryWaypoints: [
      { x: -30, z: 13 },
      { x: -16, z: 13 },
      { x: -12, z: 4 },
      { x: 0, z: 10 },
      { x: 12, z: 4 },
      { x: 16, z: 13 },
      { x: 28, z: 1 },
    ],
    roadHalfWidth: 2.2,
    cliffZones: [
      { x: -22, z: 0, width: 6.0, depth: 5.5, height: 2.2, shape: 'rock' },
      { x: 0, z: -16.5, width: 7.0, depth: 4.5, height: 2.3, shape: 'rock' },
      { x: 0, z: 16.5, width: 7.0, depth: 4.5, height: 2.3, shape: 'rock' },
      { x: 21, z: 0, width: 6.0, depth: 5.2, height: 2.1, shape: 'rock' },
    ],
    cameraTarget: { x: 0, z: 0 },
    cameraDistance: 46,
    bounds: { minX: -30, maxX: 30, minZ: -20, maxZ: 20 },
  },
  rome: {
    id: 'rome',
    name: 'Rome',
    terrainNote: 'Colosseum Plaza · 4 Converging Paths · Aqueducts',
    mapTier: 'intermediate',
    pathCount: 4,
    briefing: 'Four ancient cobbled avenues converge directly beneath the tiered Roman Colosseum.\nAnchor crossfire at the central arena ring to stop simultaneous multi-gate breaches.',
    hasWater: false,
    skyColor: 0x99c6e8,
    fogColor: 0xd9cdb8,
    fogDensity: 0.0074,
    groundColor: 0x9e8c67,
    accentColor: 0x7d6c4d,
    waterColor: 0x26748c,
    roadColor: 0x6e6456,
    // 4 avenues converging from the compass gates into the eastern Colosseum HQ
    waypoints: [
      { x: -30, z: -14 },
      { x: -12, z: -10 },
      { x: 2, z: -4 },
      { x: 16, z: -2 },
      { x: 26, z: 0 },
    ],
    secondaryWaypoints: [
      { x: -30, z: 14 },
      { x: -12, z: 10 },
      { x: 2, z: 4 },
      { x: 16, z: 2 },
      { x: 26, z: 0 },
    ],
    tertiaryWaypoints: [
      { x: -4, z: -20 },
      { x: -4, z: -10 },
      { x: 4, z: -4 },
      { x: 16, z: -2 },
      { x: 26, z: 0 },
    ],
    quaternaryWaypoints: [
      { x: -4, z: 20 },
      { x: -4, z: 10 },
      { x: 4, z: 4 },
      { x: 16, z: 2 },
      { x: 26, z: 0 },
    ],
    roadHalfWidth: 2.0,
    cliffZones: [
      { x: -18, z: 0, width: 6.2, depth: 5.2, height: 2.2, shape: 'bunker' },
      { x: 10, z: -13, width: 6.4, depth: 4.5, height: 2.5, shape: 'watchtower' },
      { x: 10, z: 13, width: 6.4, depth: 4.5, height: 2.5, shape: 'watchtower' },
    ],
    cameraTarget: { x: 0, z: 0 },
    cameraDistance: 48,
    bounds: { minX: -30, maxX: 30, minZ: -20, maxZ: 20 },
  },
  rio_de_janeiro: {
    id: 'rio_de_janeiro',
    name: 'Rio de Janeiro',
    terrainNote: '3 Staircases → Chokepoint · Copacabana Harbor',
    mapTier: 'advanced',
    pathCount: 3,
    briefing: 'Three steep hillside staircases descend from the favela ridge into one central avenue.\nConcentrate AoE at the chokepoint and deploy Gunboats along Copacabana pier.',
    hasWater: true,
    skyColor: 0x73b8f0,
    fogColor: 0xbae0f5,
    fogDensity: 0.0068,
    groundColor: 0x4c8a47,
    accentColor: 0xc2b280,
    waterColor: 0x118ab2,
    roadColor: 0x5c5b57,
    // 3 Hillside Staircase lanes merging directly into ONE wide central avenue chokepoint (-4..8, z:0) before splitting to shore pier
    waypoints: [
      { x: -30, z: -14 },
      { x: -18, z: -11 },
      { x: -6, z: 0 },
      { x: 6, z: 0 },
      { x: 16, z: -6 },
      { x: 26, z: -4 },
    ],
    secondaryWaypoints: [
      { x: -30, z: 0 },
      { x: -18, z: 0 },
      { x: -6, z: 0 },
      { x: 6, z: 0 },
      { x: 16, z: 0 },
      { x: 26, z: 0 },
    ],
    tertiaryWaypoints: [
      { x: -30, z: 14 },
      { x: -18, z: 11 },
      { x: -6, z: 0 },
      { x: 6, z: 0 },
      { x: 16, z: 6 },
      { x: 26, z: 2 },
    ],
    roadHalfWidth: 2.05,
    riverPoints: [
      { x: -24, z: 17.5 },
      { x: 4, z: 17.5 },
      { x: 22, z: 16.5 },
      { x: 38, z: 14.5 },
    ],
    riverHalfWidth: 4.5,
    cliffZones: [
      { x: -22, z: -6, width: 5.5, depth: 4.2, height: 2.8, shape: 'rock' },
      { x: -22, z: 6, width: 5.5, depth: 4.2, height: 2.6, shape: 'rock' },
      { x: 0, z: -11.5, width: 8.0, depth: 5.2, height: 3.4, shape: 'rock' },
      { x: 0, z: 10.2, width: 7.4, depth: 4.2, height: 2.9, shape: 'rock' },
    ],
    cameraTarget: { x: 0, z: 0 },
    cameraDistance: 49,
    bounds: { minX: -30, maxX: 30, minZ: -20, maxZ: 20 },
  },
  matterhorn: {
    id: 'matterhorn',
    name: 'Matterhorn',
    terrainNote: 'Alpine Slopes · 4 Paths · Glacial Ice Caves',
    mapTier: 'advanced',
    pathCount: 4,
    briefing: 'Four glacial passes spiral down from ice caves beneath the jagged Matterhorn peak.\nDefend the mountain railway trestle and alpine village station from all angles.',
    hasWater: false,
    skyColor: 0x8fb8de,
    fogColor: 0xd4e4f2,
    fogDensity: 0.0085,
    groundColor: 0xd4dee6,
    accentColor: 0x8b9eb0,
    waterColor: 0x2c6e8f,
    roadColor: 0x4b535e,
    waypoints: [
      { x: -30, z: -14 },
      { x: -16, z: -14 },
      { x: -10, z: -5 },
      { x: 8, z: -5 },
      { x: 26, z: -2 },
    ],
    secondaryWaypoints: [
      { x: -30, z: 14 },
      { x: -16, z: 14 },
      { x: -10, z: 5 },
      { x: 8, z: 5 },
      { x: 26, z: 2 },
    ],
    tertiaryWaypoints: [
      { x: -18, z: -20 },
      { x: -2, z: -13 },
      { x: 10, z: -10 },
      { x: 18, z: -4 },
      { x: 26, z: -2 },
    ],
    quaternaryWaypoints: [
      { x: -18, z: 20 },
      { x: -2, z: 13 },
      { x: 10, z: 10 },
      { x: 18, z: 4 },
      { x: 26, z: 2 },
    ],
    roadHalfWidth: 1.95,
    cliffZones: [
      { x: -20, z: 0, width: 6.5, depth: 5.5, height: 3.1, shape: 'rock' },
      { x: 0, z: 0, width: 6.0, depth: 4.5, height: 2.6, shape: 'rock' },
      { x: 14, z: -15, width: 6.2, depth: 4.4, height: 3.2, shape: 'rock' },
      { x: 14, z: 15, width: 6.2, depth: 4.4, height: 3.2, shape: 'rock' },
    ],
    cameraTarget: { x: 0, z: 0 },
    cameraDistance: 49,
    bounds: { minX: -30, maxX: 30, minZ: -20, maxZ: 20 },
  },
  cairo: {
    id: 'cairo',
    name: 'Cairo',
    terrainNote: 'Giza Pyramids · 3 Paths · Nile River Docks',
    mapTier: 'expert',
    pathCount: 3,
    briefing: 'Three sun-baked avenues wind out of Old Cairo past the Great Pyramids and Sphinx.\nHold the dune cliffs and Nile river docks with heavy armor and naval Gunboats.',
    hasWater: true,
    skyColor: 0xe6c38d,
    fogColor: 0xe8cc9e,
    fogDensity: 0.0085,
    groundColor: 0xc99c5e,
    accentColor: 0xa3783d,
    waterColor: 0x1d6f8a,
    roadColor: 0x6b583e,
    waypoints: [
      { x: -30, z: -14 },
      { x: -12, z: -14 },
      { x: -6, z: -6 },
      { x: 12, z: -8 },
      { x: 26, z: -2 },
    ],
    secondaryWaypoints: [
      { x: -30, z: 0 },
      { x: -14, z: 0 },
      { x: 0, z: 2 },
      { x: 14, z: 0 },
      { x: 26, z: 0 },
    ],
    tertiaryWaypoints: [
      { x: -30, z: 12 },
      { x: -14, z: 10 },
      { x: 2, z: 10 },
      { x: 14, z: 8 },
      { x: 26, z: 2 },
    ],
    roadHalfWidth: 2.05,
    riverPoints: [
      { x: -32, z: 17.5 },
      { x: 0, z: 17.8 },
      { x: 34, z: 17.0 },
    ],
    riverHalfWidth: 4.0,
    cliffZones: [
      { x: -20, z: -7.5, width: 6.2, depth: 4.8, height: 2.8, shape: 'mesa' },
      { x: 2, z: -13.5, width: 7.4, depth: 5.2, height: 3.3, shape: 'mesa' },
      { x: 6, z: 6.5, width: 5.8, depth: 4.2, height: 2.5, shape: 'mesa' },
      { x: 20, z: -11.5, width: 6.0, depth: 4.5, height: 2.9, shape: 'mesa' },
    ],
    cameraTarget: { x: 0, z: 0 },
    cameraDistance: 49,
    bounds: { minX: -30, maxX: 30, minZ: -20, maxZ: 20 },
  },
};

export const TOWER_CONFIGS: Record<TowerType, TowerBaseConfig> = {
  ranger: {
    type: 'ranger',
    name: 'Ranger',
    cost: 380,
    limit: 8,
    placement: 'land',
    range: 10.5,
    footprint: 1.35,
    summary: 'Standard-issue infantry rifleman built for versatile fire support. Branches at Level 3 into a precision DMR Marksman or suppressing Machine Gunner.',
    hotkey: '1',
  },
  gunboat: {
    type: 'gunboat',
    name: 'Gunboat',
    cost: 1750,
    limit: 4,
    placement: 'water',
    range: 13.5,
    footprint: 1.85,
    summary: 'Armored riverine patrol craft deployed on water channels. Delivers sustained twin-turret fire support along coastal and canal chokepoints.',
    hotkey: '2',
  },
  hideout: {
    type: 'hideout',
    name: 'Hideout',
    cost: 600,
    limit: 3,
    placement: 'land',
    range: 18,
    footprint: 2.65,
    summary: 'Gritty back-alley syndicate safehouse guarded by a Crime Boss with an Auto-9 SMG, flooding the streets with crowbar thugs, drive-by gunmen, Tommy-gun mobsters, and an armored muscle interceptor.',
    hotkey: '3',
  },
  recon_sniper: {
    type: 'recon_sniper',
    name: 'Recon Sniper',
    cost: 1100,
    limit: 4,
    placement: 'cliff',
    range: 22.5,
    footprint: 1.4,
    summary: 'Long-range overwatch specialist operating from concealed positions. Specializes into a Spotter recon post or heavy Contract Killer sniper.',
    hotkey: '4',
  },
  engineer: {
    type: 'engineer',
    name: 'Engineer',
    cost: 1250,
    limit: 4,
    placement: 'land',
    range: 10.0,
    footprint: 1.4,
    summary: 'Combat field mechanic maintaining frontline vehicles and defensive emplacements while engaging light threats with a service carbine.',
    hotkey: '5',
  },
  mortar: {
    type: 'mortar',
    name: 'Mortar Team',
    cost: 2500,
    limit: 3,
    placement: 'land',
    range: 34.0,
    footprint: 1.85,
    summary: 'Indirect-fire artillery crew lobbing high-explosive shells over cover. Upgrades into a multi-tube armored MLRS rocket battery.',
    hotkey: '6',
  },
  aa_gunner: {
    type: 'aa_gunner',
    name: 'AA Turret',
    cost: 2200,
    limit: 4,
    placement: 'land',
    range: 20.0,
    footprint: 1.5,
    summary: 'Air-defense specialist starting with a shoulder-fired MANPADS launcher before branching into an automated CIWS dome or SAM rocket pod.',
    hotkey: '7',
  },
  vanguard_assault_squad: {
    type: 'vanguard_assault_squad',
    name: 'Vanguard Assault Squad',
    cost: 500,
    limit: 2,
    placement: 'land',
    range: 5.5,
    footprint: 2.35,
    summary: 'Rapid-deployment tactical assault company field-spawning fast burst infantry, Stryker IFVs, airborne Jet Troopers, and heavy endgame specialists. Dominates early-to-mid waves.',
    hotkey: '8',
  },
  gunslinger: {
    type: 'gunslinger',
    name: 'Gunslinger',
    cost: 750,
    limit: 4,
    placement: 'land',
    range: 16.5,
    footprint: 1.25,
    summary: 'Veteran frontier sharpshooter rotating between Dual Revolvers, Coach Shotgun, and Antique Lever-Sniper from a hitched warhorse.',
    hotkey: '9',
  },
  assassin: {
    type: 'assassin',
    name: 'Assassin',
    cost: 450,
    limit: 4,
    placement: 'both',
    range: 15.0,
    footprint: 1.25,
    summary: 'Clandestine black-ops infiltrator firing target-amplifying mark darts from afar while executing close threats with a serrated combat blade.',
    hotkey: '0',
  },
  supply_truck: {
    type: 'supply_truck',
    name: 'Supply Truck',
    cost: 1600,
    limit: 2,
    placement: 'land',
    range: 13.5,
    footprint: 2.2,
    summary: 'Armored logistics transport hauling munitions and field supplies to boost frontline reload cadence and generate wave dividends.',
    hotkey: '-',
  },
  jtac: {
    type: 'jtac',
    name: 'JTAC',
    cost: 3600,
    limit: 3,
    placement: 'both',
    range: 14.5,
    footprint: 1.25,
    summary: 'Joint Terminal Attack Controller directing tactical airstrikes via field tablet—escalating to manual AC-130 and VTOL gunship loiter support.',
    hotkey: '=',
  },
  drone_operator: {
    type: 'drone_operator',
    name: 'Drone Operator',
    cost: 2850,
    limit: 3,
    placement: 'both',
    range: 15.0,
    footprint: 1.25,
    summary: 'Unmanned systems specialist tasking Recon Quadcopters, FPV strike drones, and Reaper gunships directly via tactical command tablet.',
    hotkey: '[',
  },
  cobalt_9: {
    type: 'cobalt_9',
    name: 'Cobalt-9',
    cost: 5500,
    limit: 4,
    placement: 'both',
    range: 26.0,
    footprint: 1.35,
    summary: 'Prototype magnetic railgun operator firing high-velocity plasma slugs that punch cleanly through heavy armor plating.',
    hotkey: ']',
  },
  headhunter: {
    type: 'headhunter',
    name: 'Headhunter',
    cost: 925,
    limit: 20,
    placement: 'land',
    range: 7.0,
    footprint: 1.25,
    summary: 'Cloaked close-quarters executioner wielding a cryo-void cleaver. Sweeps all foes in range, deals 2× vs armored/shielded/bio targets, crits every 5th swing, and radiates a boss-affecting 25% slow aura at LV 5.',
    hotkey: '\\',
  },
  leviathan: {
    type: 'leviathan',
    name: 'Leviathan',
    cost: 2000,
    limit: 8,
    placement: 'land',
    range: 25.0,
    footprint: 1.5,
    summary: 'Heavy hydro-siege juggernaut projecting a pressurized water lance with switchable Pressure Shards, Freezing Beam, and Thermal Rupture modes plus Tidal Judgement [F] at LV 5.',
    hotkey: ';',
  },
  scrapyard: {
    type: 'scrapyard',
    name: 'Scrapyard',
    cost: 637,
    limit: 4,
    placement: 'land',
    range: 5.5,
    footprint: 2.35,
    summary: 'Improvised wasteland motor pool welding armor plates onto scrap cars, AK-47 technicals, and a heavy M60 semi-truck.',
    hotkey: "'",
  },
  strike_team: {
    type: 'strike_team',
    name: 'Vanguard Strike Team',
    cost: 700,
    limit: 2,
    placement: 'land',
    range: 5.5,
    footprint: 2.55,
    summary: 'Late-game heavy combined-arms task force fielding 6 simultaneous slots: Assaulters, Breachers, Marksmen, Ramming Trucks/Minigun Guntrucks, M1A2 Abrams MBTs, and 45,000 HP Goliath Mechs.',
    hotkey: '/',
  },
  void_miner: {
    type: 'void_miner',
    name: 'Void Syphoner',
    cost: 685,
    limit: 4,
    placement: 'land',
    range: 6.0,
    footprint: 1.3,
    summary: 'Close-quarters seismic void-drill harvester active from Wave 1. Ignores enemy max damage caps, reveals Hidden targets at LV 1+, harvests wave cash, and grants Base Overheal.',
    hotkey: ',',
  },
  arbalist: {
    type: 'arbalist',
    name: 'Arbalist',
    cost: 8500,
    limit: 8,
    placement: 'both',
    range: 24.0,
    footprint: 1.25,
    summary: 'Heavy tactical marksman operating a high-tension compound rail-crossbow loaded with explosive warhead bolts and 3-round max bursts.',
    hotkey: '.',
  },
  meltdown: {
    type: 'meltdown',
    name: 'Meltdown',
    cost: 7200,
    limit: 2,
    placement: 'land',
    range: 36.0,
    footprint: 1.55,
    summary: 'Armored demolition trooper carrying a shoulder-mounted cluster mortar launcher that blankets chokepoints in secondary sub-munitions.',
    hotkey: 'M',
  },
  harvester: {
    type: 'harvester',
    name: 'Harvester',
    cost: 9500,
    limit: 4,
    placement: 'land',
    range: 23.0,
    footprint: 1.4,
    summary: 'Experimental energy pylon harvesting ambient battlefield signatures to power four orbiting autonomous laser-turret pods.',
    hotkey: 'H',
  },
  sonic_soldier: {
    type: 'sonic_soldier',
    name: 'Sonic Soldier',
    cost: 550,
    limit: 8,
    placement: 'land',
    range: 24.0,
    footprint: 1.25,
    summary: 'Acoustic warfare specialist projecting low-frequency shockwaves that stagger and heavily slow advancing enemy columns.',
    hotkey: 'V',
  },
  first_responders: {
    type: 'first_responders',
    name: 'First Responders',
    cost: 950,
    limit: 4,
    placement: 'any',
    range: 22.0,
    footprint: 1.4,
    summary: 'Municipal emergency response precinct deploying Combat Medics, Patrol Officers, SWAT teams, and waterborne Marine Patrol Boats.',
    hotkey: 'R',
  },
  marksman: {
    type: 'marksman',
    name: 'Marksman',
    cost: 3200,
    limit: 4,
    placement: 'cliff',
    range: 26.0,
    footprint: 1.38,
    summary: 'High-ground long-range sharpshooter armed with a heavy caliber rifle—authorized at Level 6 to deploy tactical nuclear payload rounds.',
    hotkey: 'X',
  },
  vanguard_mech: {
    type: 'vanguard_mech',
    name: 'Vanguard Mech',
    cost: 10000,
    limit: 2,
    placement: 'land',
    range: 17.5,
    footprint: 1.75,
    summary: 'Bipedal heavy assault walker armed with twin rotary autocannons and Shield Bash—supports direct First-Person Neural Pilot control.',
    hotkey: 'Z',
  },
  scout: {
    type: 'scout',
    name: 'Scout',
    cost: 250,
    limit: 10,
    placement: 'both',
    range: 11.5,
    footprint: 1.15,
    summary: 'Forward recon rifleman trained for rapid perimeter security. Equips standard-issue NVGs and high-ground optics to spot cloaked hostiles.',
    hotkey: '',
  },
  droid_station: {
    type: 'droid_station',
    name: 'Droid Station',
    cost: 4250,
    limit: 1,
    placement: 'land',
    range: 10.5,
    footprint: 2.35,
    summary: 'Automated robotics foundry deploying Droids, Rocket Bots, Railshot Commandos, Chainwalkers, and Destroyer X. Building DMG: 0 | Hidden Detection: True.',
    hotkey: '',
  },
  supply_line: {
    type: 'supply_line',
    name: 'Supply Line',
    cost: 500,
    limit: 4,
    placement: 'land',
    range: 12.5,
    footprint: 1.85,
    summary: 'Forward tactical drop-zone coordinating end-of-wave cargo plane flyovers that parachute supply crates and reload buffs onto the flare.',
    hotkey: '',
  },
  starbreaker: {
    type: 'starbreaker',
    name: 'Starbreaker',
    cost: 7500,
    limit: 4,
    placement: 'land',
    range: 40.0,
    footprint: 1.48,
    summary: 'Single-target orbital rail-cannon specialist firing electromagnetic Railshots (+AIR). Upgrades to a drop-pod Heavy Railshot core at LV 5 that ignores shields and per-hit damage caps; customizable in the Armory Mod Bay.',
    hotkey: '',
  },
  shotgunner: {
    type: 'shotgunner',
    name: 'Shotgunner',
    cost: 1500,
    limit: 10,
    placement: 'land',
    range: 15.0,
    footprint: 1.05,
    summary: 'Close-quarters breacher armed with a heavy-gauge tactical shotgun. Fires armor-piercing buckshot that ignites targets at max tier.',
    hotkey: '',
  },
  helicopter_base: {
    type: 'helicopter_base',
    name: 'Helicopter Base',
    cost: 5000,
    limit: 2,
    placement: 'land',
    range: 14.0,
    footprint: 2.8,
    summary: '5-Level single-country rotary-wing helipad (Lv. 0–5). Launches 2 UH-1 Hueys, then choose USA, Russia, China, or Europe at Lv. 1 (scales to 3 gunships at Lv. 5).',
    hotkey: '',
  },
  gunship_runway: {
    type: 'gunship_runway',
    name: 'Gunship Runway',
    cost: 3400,
    limit: 2,
    placement: 'land',
    range: 20.0,
    footprint: 3.1,
    summary: '3-Slot cumulative heavy airstrip (Lv. 0–10). Launches AC-47 Spooky plus mix-and-match AC-130, An-12, Tu-95, Y-9 & A400M gunships orbiting your Patrol Beacon.',
    hotkey: '',
  },
  jet_air_base: {
    type: 'jet_air_base',
    name: 'Jet Air Base',
    cost: 4800,
    limit: 2,
    placement: 'land',
    range: 22.0,
    footprint: 3.3,
    summary: '3-Slot cumulative supersonic air base (Lv. 0–10). Launches F-4 Phantom plus mix-and-match A-10, F-16, F-22, B-2, MiG-29, Su-57, J-20 & Typhoon CAP sweeps.',
    hotkey: '',
  },
};

export const RANGER_TOP_UPGRADES: UpgradeInfo[] = [
  { name: 'Extended Mag', cost: 250, summary: '16 → 24 mag, faster rifle fire rate' },
  { name: 'Match Barrel', cost: 560, summary: 'Higher rifle damage and range · 30 mag' },
  { name: 'DMR Marksman', cost: 1550, summary: 'Path A · Scoped semi-auto DMR · +Range · +Hidden', grantsHidden: true },
  { name: 'Heavy DMR', cost: 6900, summary: 'Path A · Armor-piercing rounds, longer range', grantsHidden: true },
  { name: 'Ghost DMR', cost: 15800, summary: 'Path A · Extreme range, massive single shots', grantsHidden: true },
];

export const RANGER_BOTTOM_UPGRADES: UpgradeInfo[] = [
  { name: 'Extended Mag', cost: 250, summary: '16 → 24 mag, faster rifle fire rate' },
  { name: 'Match Barrel', cost: 560, summary: 'Higher rifle damage and range · 30 mag' },
  { name: 'Machine Gunner', cost: 1450, summary: 'Path B · Box-fed SAW on a bipod · high rate of fire' },
  { name: 'Heavy SAW', cost: 6600, summary: 'Path B · 150-round box, faster fire' },
  { name: 'Suppression LMG', cost: 15200, summary: 'Path B · 200-round box, extreme rate of fire' },
];

export const GUNBOAT_TOP_UPGRADES: UpgradeInfo[] = [
  { name: 'Twin Mounts', cost: 1200, summary: 'Linear refit · Twin deck cannons & faster patrol fire' },
  { name: 'Heavy Receiver', cost: 2750, summary: 'Higher caliber rounds & extended waterway range' },
  { name: 'Assault Craft', cost: 6000, summary: 'Adds splash rocket salvos (No Hidden / No Greek Fire)' },
  { name: 'Strike Corvette', cost: 13000, summary: 'Dual rocket salvos & wide splash (hits Flying)' },
  { name: 'Storm Frigate', cost: 27500, summary: 'Relentless bullet & missile naval barrage (No Hidden / No Greek Fire)' },
];

export const GUNBOAT_BOTTOM_UPGRADES: UpgradeInfo[] = [];

export const BARRACKS_TOP_UPGRADES: UpgradeInfo[] = [
  { name: 'Rusher', cost: 420, summary: 'Upgrades Gangster → Escaped Prisoner Rusher with Dual SMGs (20s, Hidden only)', deltas: '+Dual SMGs · +HP · Hidden' },
  { name: 'CheyTac Ranger', cost: 950, summary: 'Adds CheyTac Ranger long-range sniper (28s, hits Air + Ground, 0.5s aim-up)', deltas: '+Sniper Slot · +Air · +Range' },
  { name: 'APC Carrier', cost: 2200, summary: 'Adds armored APC (34s) with mounted autocannon turret & collision resistance', deltas: '+APC Slot · +Armor · +Turret' },
  { name: 'Airborne & Heavy Refit', cost: 5400, summary: 'Adds flying Jet Trooper (32s) · Upgrades CheyTac → Barrett & APC → Improved APC', deltas: '+Jet Trooper · +Barrett · +Imp. APC' },
  { name: 'Laser Jet Trooper', cost: 9800, summary: 'Upgrades Jet Trooper → Laser Jet Trooper (28s, stops when firing, Laser beam)', deltas: '+Laser Beam · +DMG · -4s Timer' },
  { name: 'Flamethrower', cost: 15200, summary: 'Adds slow Flamethrower (28s, Burn DoT) that explodes in a fiery AoE blast on death', deltas: '+Flame Slot · +Burn · +Death Blast' },
  { name: 'Juggernaut', cost: 22500, summary: 'Adds heavy Juggernaut (40s) with two-handed Minigun, long range & big ammo drum', deltas: '+Juggernaut · +Minigun · +High HP' },
  { name: 'Javelin Rocketeer', cost: 32000, summary: 'Adds Javelin Rocketeer (38s) firing high-damage rockets with tight focused splash', deltas: '+Javelin Slot · +Rocket · +Tight AoE' },
];

export const BARRACKS_BOTTOM_UPGRADES: UpgradeInfo[] = [];

export const RECON_SNIPER_TOP_UPGRADES: UpgradeInfo[] = [
  { name: 'Match Ammo', cost: 750, summary: 'Higher bolt-action damage and range' },
  { name: 'Padded Stock', cost: 1700, summary: 'Faster bolt cycle and reload' },
  { name: 'Contract Killer', cost: 3800, summary: 'Path A · Suppressed, 4.0s cycle, 99% accuracy, kill bounty', grantsHidden: true },
  { name: 'Black Contract', cost: 8500, summary: 'Path A · Double the damage per shot', grantsHidden: true },
  { name: 'Final Notice', cost: 19000, summary: 'Path A · Devastating single-target shot', grantsHidden: true },
];

export const RECON_SNIPER_BOTTOM_UPGRADES: UpgradeInfo[] = [
  { name: 'Match Ammo', cost: 750, summary: 'Higher bolt-action damage and range' },
  { name: 'Padded Stock', cost: 1700, summary: 'Faster bolt cycle and reload' },
  { name: 'Spotter', cost: 3800, summary: 'Path B · Aura strips Hidden · +15% range & +12% accuracy · semi-auto DMR', grantsHidden: true },
  { name: 'Laser Designator', cost: 8500, summary: 'Path B · Wider aura, stronger DMR', grantsHidden: true },
  { name: 'Overwatch Lead', cost: 19000, summary: 'Path B · Widest aura, strongest DMR', grantsHidden: true },
];

export const ENGINEER_TOP_UPGRADES: UpgradeInfo[] = [
  { name: 'Calibrated Sidearm', cost: 850, summary: 'Standalone DPS · Higher sidearm damage & repairs Supply Trucks in range' },
  { name: 'Extended Clip', cost: 1950, summary: 'Larger mag, range & periodic self-only stealth detection pulse' },
  { name: 'Sentry Deployment', cost: 4200, summary: 'SMG swap · Deploys automated DPS Sentry Turret (max 1)' },
  { name: 'Rocket Sentry', cost: 9200, summary: 'Max 2 DPS Sentries · Adds splash rockets (hits Flying)' },
  { name: 'Heavy Defense Network', cost: 20500, summary: 'Max 3 Heavy DPS Sentries · Self-only periodic stealth detection (no shared aura)' },
];

export const ENGINEER_BOTTOM_UPGRADES: UpgradeInfo[] = [];

export const MORTAR_TOP_UPGRADES: UpgradeInfo[] = [
  { name: 'HE Warheads', cost: 1750, summary: 'Linear · Lower ROF, massive range (34+) & higher shell damage' },
  { name: 'Long-Barrel Tube', cost: 3900, summary: 'Linear · Extended range (38) & tighter heavy blast' },
  { name: 'Heavy Siege Mortar', cost: 8400, summary: 'Linear · Range 42 · Massive single-shell impact (No White Phosphorus)' },
  { name: 'Ordnance Battery', cost: 18000, summary: 'Linear · Range 46 · High-arc precision bombardment' },
  { name: 'MLRS Battery', cost: 38500, summary: 'Converts to 12-Rocket MLRS · Range 52 · Hits Flying (No White Phosphorus)' },
];

export const MORTAR_BOTTOM_UPGRADES: UpgradeInfo[] = [];

export const VANGUARD_ASSAULT_SQUAD_TOP_UPGRADES: UpgradeInfo[] = [
  { name: 'Recon Marksman Support', cost: 1200, summary: 'L2 · Total $1,700 · Adds Ranger (30s, Max 2) — 95 HP · 36 DMG · 1.1s · RNG 45 · +HIDDEN', grantsHidden: true },
  { name: 'Mechanized Infantry Support', cost: 4000, summary: 'L3 · Total $5,700 · Adds Stryker 8x8 IFV (45s, Max 2) — 850 HP · 12 DMG · 0.2s · RNG 35' },
  { name: 'Airborne Jump-Jet Wing', cost: 9000, summary: 'L4 · Total $14,700 · Adds Jet Trooper [Air] (60s, Max 2) — 95 HP · 23 DMG · 0.1s · RNG 40 · Moves while firing' },
  { name: 'Full Elite Squad Overhaul', cost: 35000, summary: 'L5 · Total $49,700 · Promotes Slots 1–4 LIVE: Elite Enforcer · Deadshot · Minigun Stryker · Elite Jet Trooper (stops to fire)', grantsHidden: true },
  { name: 'Heavy Assault Juggernaut', cost: 50000, summary: 'L6 · Total $99,700 · Adds Juggernaut (60s, Max 1) — 2,500 HP · 90 DMG · 0.08s · RNG 40 · +HIDDEN' },
  { name: 'Close-Quarters Thermal Melter', cost: 75000, summary: 'L7 · Total $174,700 · Adds Arsonist (120s, Max 1) — 3,000 HP · 400 DMG · 0.1s · RNG 11 · Incendiary +Burn' },
  { name: 'Heavy Guided-Missile Specialist', cost: 150000, summary: 'L8 MAX · Total $324,700 · Adds Javelin (120s, Max 1) — 2,000 HP · 480×4 Blast · 1.0s · RNG 42 · +HIDDEN & +AIR' },
];

export const VANGUARD_ASSAULT_SQUAD_BOTTOM_UPGRADES: UpgradeInfo[] = [];

export interface VanguardAssaultSlotDef {
  id: 'enforcer' | 'ranger' | 'stryker' | 'jet' | 'juggernaut' | 'arsonist' | 'javelin';
  label: string;
  unitType: UnitType;
  interval: number;
  maxAlive: number;
  accent: 'sky' | 'amber' | 'rose' | 'violet' | 'emerald';
  traits: string[];
  elite?: boolean;
}

export function getVanguardAssaultSquadSlots(topTier: number): VanguardAssaultSlotDef[] {
  const lvl = Math.max(1, Math.min(8, topTier + 1));
  const elite = lvl >= 5;
  const slots: VanguardAssaultSlotDef[] = [
    {
      id: 'enforcer',
      label: elite ? 'Elite Enforcer' : 'Enforcer',
      unitType: elite ? 'vas_elite_enforcer' : 'vas_enforcer',
      interval: 25,
      maxAlive: 3,
      accent: elite ? 'emerald' : 'amber',
      traits: elite ? ['HIDDEN', '5-BURST'] : ['3-BURST'],
      elite,
    },
  ];
  if (lvl >= 2) {
    slots.push({
      id: 'ranger',
      label: elite ? 'Deadshot' : 'Ranger',
      unitType: elite ? 'vas_deadshot' : 'vas_ranger',
      interval: 30,
      maxAlive: 2,
      accent: elite ? 'emerald' : 'sky',
      traits: elite ? ['HIDDEN', 'AIR'] : ['HIDDEN'],
      elite,
    });
  }
  if (lvl >= 3) {
    slots.push({
      id: 'stryker',
      label: elite ? 'Minigun Stryker' : 'Stryker',
      unitType: elite ? 'vas_minigun_stryker' : 'vas_stryker',
      interval: 45,
      maxAlive: 2,
      accent: 'amber',
      traits: elite ? ['8x8 IFV', 'HIDDEN'] : ['8x8 IFV'],
      elite,
    });
  }
  if (lvl >= 4) {
    slots.push({
      id: 'jet',
      label: elite ? 'Elite Jet Trooper' : 'Jet Trooper',
      unitType: elite ? 'vas_elite_jet_trooper' : 'vas_jet_trooper',
      interval: 60,
      maxAlive: 2,
      accent: elite ? 'emerald' : 'sky',
      traits: elite ? ['AIR', 'LASER', 'HIDDEN'] : ['AIR', 'HIDDEN'],
      elite,
    });
  }
  if (lvl >= 6) {
    slots.push({
      id: 'juggernaut',
      label: 'Juggernaut',
      unitType: 'vas_juggernaut',
      interval: 60,
      maxAlive: 1,
      accent: 'rose',
      traits: ['HIDDEN', 'ROTARY'],
      elite: true,
    });
  }
  if (lvl >= 7) {
    slots.push({
      id: 'arsonist',
      label: 'Arsonist',
      unitType: 'vas_arsonist',
      interval: 120,
      maxAlive: 1,
      accent: 'rose',
      traits: ['HIDDEN', 'BURN'],
      elite: true,
    });
  }
  if (lvl >= 8) {
    slots.push({
      id: 'javelin',
      label: 'Javelin',
      unitType: 'vas_javelin',
      interval: 120,
      maxAlive: 1,
      accent: 'violet',
      traits: ['HIDDEN', 'AIR', 'BLAST'],
      elite: true,
    });
  }
  return slots;
}

export function getVanguardAssaultSquadBranchLabel(topTier: number): string {
  const lvl = Math.max(1, Math.min(8, topTier + 1));
  if (lvl >= 8) return 'L8 MAX · Javelin Guided-Missile Specialist';
  if (lvl === 7) return 'L7 · Arsonist Thermal Melter';
  if (lvl === 6) return 'L6 · Heavy Assault Juggernaut';
  if (lvl === 5) return 'L5 · Full Elite Squad Overhaul';
  if (lvl === 4) return 'L4 · Airborne Jump-Jet Wing';
  if (lvl === 3) return 'L3 · Mechanized Stryker IFV';
  if (lvl === 2) return 'L2 · Recon Marksman Support';
  return 'L1 · Enforcer Squad';
}

export const AA_GUNNER_TOP_UPGRADES: UpgradeInfo[] = [
  { name: 'Servo Calibration', cost: 1500, summary: 'MANPADS soldier · heavier Stinger warhead' },
  { name: 'Seeker Upgrade', cost: 3400, summary: 'Longer lock range, faster reload' },
  { name: 'CIWS Mount', cost: 7200, summary: 'Path A · Automated rotary cannon (Air only)' },
  { name: 'Phalanx Drum', cost: 15500, summary: 'Path A · Higher rotary RPM' },
  { name: 'Aegis CIWS', cost: 32000, summary: 'Path A · Maximum RPM + Hidden radar', grantsHidden: true },
];

export const AA_GUNNER_BOTTOM_UPGRADES: UpgradeInfo[] = [
  { name: 'Servo Calibration', cost: 1500, summary: 'MANPADS soldier · heavier Stinger warhead' },
  { name: 'Seeker Upgrade', cost: 3400, summary: 'Longer lock range, faster reload' },
  { name: 'Quad SAM', cost: 7200, summary: 'Path B · Hydraulic 4-missile launcher, heavy blast (Air only)' },
  { name: 'Warhead Refit', cost: 15500, summary: 'Path B · Heavier warheads, longer range' },
  { name: 'Octo SAM Barrage', cost: 32000, summary: 'Path B · 8-missile barrage + Hidden', grantsHidden: true },
];

export interface AAGunnerStats {
  damage: number;
  fireRate: number;
  range: number;
  maxAmmo: number;
  reloadTime: number;
  flyingBonusMult: number;
  armorBonusMult: number;
  splashRadius: number;
  salvoCount: number;
  salvoDelay: number;
  isSam: boolean;
  isQuadTurret: boolean;
  isRadarFlak: boolean;
  hasTwinRotary: boolean;
  hiddenDetection: boolean;
  flyingDetection: boolean;
  burnDps: number;
  burnDuration: number;
  radarAuraRadius: number;
  radarRangeBonus: number;
  branchLabel: string;
}

export function getAAGunnerStats(top: number, bottom: number, tier6 = false): AAGunnerStats {
  if (tier6) {
    return {
      damage: 195,
      fireRate: 11.5,
      range: 37.5,
      maxAmmo: 48,
      reloadTime: 1.75,
      flyingBonusMult: 2.6,
      armorBonusMult: 1.5,
      splashRadius: 4.4,
      salvoCount: 6,
      salvoDelay: 0.14,
      isSam: true,
      isQuadTurret: true,
      isRadarFlak: true,
      hasTwinRotary: true,
      hiddenDetection: true,
      flyingDetection: true,
      burnDps: 96,
      burnDuration: 5.5,
      radarAuraRadius: 21.0,
      radarRangeBonus: 0.14,
      branchLabel: 'APEX · Aegis Sky-Fortress',
    };
  }
  const base: AAGunnerStats = {
    damage: 0, fireRate: 1, range: 0, maxAmmo: 1, reloadTime: 2, flyingBonusMult: 1.5, armorBonusMult: 1,
    splashRadius: 0, salvoCount: 1, salvoDelay: 0, isSam: false, isQuadTurret: false, isRadarFlak: false,
    hasTwinRotary: false, hiddenDetection: false, flyingDetection: true, burnDps: 0, burnDuration: 0,
    radarAuraRadius: 0, radarRangeBonus: 0, branchLabel: 'AA Soldier',
  };
  // Path A: automated CIWS rotary cannon
  if (top >= 3) {
    const i = Math.min(2, top - 3);
    return {
      ...base,
      damage: [22, 30, 40][i], fireRate: [8, 11, 14][i], range: [22, 24, 27][i],
      maxAmmo: [60, 90, 120][i], reloadTime: 2.2, flyingBonusMult: [1.65, 1.75, 1.85][i],
      hiddenDetection: top >= 5, branchLabel: ['CIWS', 'Phalanx CIWS', 'Aegis CIWS'][i],
    };
  }
  // Path B: pure rocket barrage
  if (bottom >= 3) {
    const i = Math.min(2, bottom - 3);
    const salvo = [4, 4, 8][i];
    const reload = [3.4, 3.1, 3.0][i];
    return {
      ...base,
      damage: [74, 112, 140][i], fireRate: salvo / reload, range: [23.5, 30, 35][i], maxAmmo: salvo,
      reloadTime: reload, flyingBonusMult: [2.1, 2.3, 2.5][i], armorBonusMult: bottom >= 5 ? 1.45 : 1,
      splashRadius: [3.0, 3.6, 4.2][i], salvoCount: salvo, salvoDelay: [0.22, 0.18, 0.12][i],
      isSam: true, isQuadTurret: true, hiddenDetection: bottom >= 5,
      branchLabel: ['Quad SAM', 'Heavy Quad SAM', 'Octo SAM'][i],
    };
  }
  // Levels 0-2: shoulder-fired MANPADS, one homing missile per tube
  const i = Math.max(0, Math.min(2, Math.max(top, bottom)));
  const reload = [1.9, 1.75, 1.6][i];
  return {
    ...base,
    damage: [110, 150, 200][i], fireRate: 1 / reload, range: [18, 19.6, 21.2][i], maxAmmo: 1,
    reloadTime: reload, isSam: true,
  };
}

export interface MortarStats {
  damage: number;
  fireRate: number;
  range: number;
  splashRadius: number;
  maxAmmo: number;
  reloadTime: number;
  salvoCount: number;
  salvoDelay: number;
  isMlrs: boolean;
  isIncendiary: boolean;
  flyingDetection: boolean;
  hiddenDetection: boolean;
  armorBonusMult: number;
  stunDuration: number;
  firePoolDuration: number;
  firePoolRadius: number;
  firePoolDps: number;
  burnDps: number;
  burnDuration: number;
  slowMult: number;
  revealsHiddenOnHit: boolean;
  branchLabel: string;
}

export function getMortarStats(top: number, _bottom: number, _tier6 = false): MortarStats {
  const lvl = Math.max(0, Math.min(5, top));
  if (lvl >= 5) {
    return {
      damage: 210,
      fireRate: 0.2,
      range: 52.0,
      splashRadius: 3.6,
      maxAmmo: 12,
      reloadTime: 7.8,
      salvoCount: 12,
      salvoDelay: 0.12,
      isMlrs: true,
      isIncendiary: false, // White Phosphorus removed
      flyingDetection: true,
      hiddenDetection: false,
      armorBonusMult: 1.5,
      stunDuration: 0,
      firePoolDuration: 0,
      firePoolRadius: 0,
      firePoolDps: 0,
      burnDps: 0,
      burnDuration: 0,
      slowMult: 1.0,
      revealsHiddenOnHit: false,
      branchLabel: 'MLRS Battery',
    };
  }
  const baseDmg = [110, 165, 240, 340, 480];
  const baseRange = [34.0, 38.0, 42.0, 46.0, 49.0];
  const baseSplash = [3.8, 4.4, 4.9, 5.5, 6.2];
  const baseReload = [4.6, 4.4, 4.2, 4.0, 3.8]; // Lower ROF, massive range
  return {
    damage: baseDmg[lvl],
    fireRate: 1 / baseReload[lvl],
    range: baseRange[lvl],
    splashRadius: baseSplash[lvl],
    maxAmmo: 1,
    reloadTime: baseReload[lvl],
    salvoCount: 1,
    salvoDelay: 0,
    isMlrs: false,
    isIncendiary: false,
    flyingDetection: false,
    hiddenDetection: false,
    armorBonusMult: 1.0,
    stunDuration: 0,
    firePoolDuration: 0,
    firePoolRadius: 0,
    firePoolDps: 0,
    burnDps: 0,
    burnDuration: 0,
    slowMult: 1.0,
    revealsHiddenOnHit: false,
    branchLabel: 'Mortar Team',
  };
}

export const GUNSLINGER_TOP_UPGRADES: UpgradeInfo[] = [
  { name: 'Hair Trigger', cost: 500, summary: 'Linear · Weapon-swap unlocked at L0 · Faster quick-draw' },
  { name: 'Speed Loader', cost: 1150, summary: 'Linear · Faster reload & extended revolver range' },
  { name: 'Bounty Contract', cost: 2600, summary: 'L3 · Unlocks Bounty-generation cash per kill + Mark +25% dmg' },
  { name: 'Outlaw Marshal', cost: 5500, summary: 'L4 · Higher Bounty cash + dual-revolver speed & +35% Mark' },
  { name: 'Grand Bounty Hunter', cost: 11500, summary: 'L5 · Max Bounty cash + +50% Mark & Hidden Detection', grantsHidden: true },
];

export const GUNSLINGER_BOTTOM_UPGRADES: UpgradeInfo[] = [];

export const ASSASSIN_TOP_UPGRADES: UpgradeInfo[] = [
  { name: 'Subsonic Darts', cost: 320, summary: 'Linear (No Spawns) · Marking dart on Strongest enemy (+18% incoming DMG)' },
  { name: 'Tuned Suppressor', cost: 750, summary: 'Faster dart ROF, longer range & +24% damage amplification mark' },
  { name: 'Cloaked Spotter', cost: 1650, summary: 'Hidden Detection · Permanent cloak · +32% Strongest target mark', grantsHidden: true },
  { name: 'Shadow Executioner', cost: 3400, summary: 'High crit dart · +42% incoming DMG amplification mark on Strongest', grantsHidden: true },
  { name: 'Silent Reaper', cost: 6800, summary: 'Apex stealth killer · +55% team DMG amplification mark on Strongest', grantsHidden: true },
];

export const ASSASSIN_BOTTOM_UPGRADES: UpgradeInfo[] = [];

export interface AssassinStats {
  damage: number;
  fireRate: number;
  range: number;
  maxAmmo: number;
  reloadTime: number;
  weaponMode: 'pistol' | 'sniper' | 'cloaked_pistol' | 'apex';
  hiddenDetection: boolean;
  flyingDetection: boolean;
  isCloaked: boolean;
  armorPiercing: boolean;
  splashRadius: number;
  stealthBonusMult: number;
  critChance: number;
  critMult: number;
  // Spawner configs (100% Loyal — NEVER betray in Elite!)
  hasRifleSpawns: boolean;
  rifleInterval: number;
  maxRifleAlive: number;
  hasSniperSpawns: boolean;
  sniperInterval: number;
  maxSniperAlive: number;
  hasBladeSpawns: boolean;
  bladeInterval: number;
  maxBladeAlive: number;
  branchLabel: string;
}

export function getAssassinStats(topTier: number, _bottomTier: number, _tier6 = false): AssassinStats {
  const lvl = Math.max(0, Math.min(5, topTier));
  const damages = [28, 46, 72, 110, 175, 265];
  const rates = [1.4, 1.55, 1.7, 1.9, 2.1, 2.4];
  const ranges = [16.5, 18.5, 21.0, 23.5, 26.0, 29.0];
  const mags = [8, 9, 10, 12, 14, 16];
  const reloads = [1.55, 1.45, 1.35, 1.25, 1.15, 1.0];
  const markMults = [1.12, 1.18, 1.24, 1.32, 1.42, 1.55];
  const labels = ['Marking Operative', 'Subsonic Darts', 'Tuned Suppressor', 'Cloaked Spotter', 'Shadow Executioner', 'Silent Reaper'];
  return {
    damage: damages[lvl],
    fireRate: rates[lvl],
    range: ranges[lvl],
    maxAmmo: mags[lvl],
    reloadTime: reloads[lvl],
    weaponMode: lvl >= 3 ? 'cloaked_pistol' : 'pistol',
    hiddenDetection: true,
    flyingDetection: true,
    isCloaked: lvl >= 3,
    armorPiercing: lvl >= 3,
    splashRadius: 0,
    stealthBonusMult: markMults[lvl], // Incoming damage amp on marked Strongest target
    critChance: lvl >= 4 ? 0.35 : lvl >= 2 ? 0.15 : 0,
    critMult: lvl >= 5 ? 2.2 : 1.75,
    // Spawning removed across all levels per Master Rework
    hasRifleSpawns: false,
    rifleInterval: 99,
    maxRifleAlive: 0,
    hasSniperSpawns: false,
    sniperInterval: 99,
    maxSniperAlive: 0,
    hasBladeSpawns: false,
    bladeInterval: 99,
    maxBladeAlive: 0,
    branchLabel: labels[lvl],
  };
}

export const SUPPLY_TRUCK_TOP_UPGRADES: UpgradeInfo[] = [
  { name: 'Reinforced Chassis', cost: 1100, summary: 'Linear · Heavy HP armor plating (repairable by Engineers) & wider supply aura' },
  { name: 'Ammo Racks', cost: 2500, summary: 'Linear · +18% reload aura & faster field supply pulses' },
  { name: 'Armed Logistics', cost: 5400, summary: 'Linear · Roof MG defense turret + +$350/wave Supply Cash' },
  { name: 'Armored Rocket Convoy', cost: 11500, summary: 'Linear · High HP + splash Rocket Pod + +25% Reload Aura' },
  { name: 'Grand Command Convoy', cost: 24000, summary: 'Linear · Massive HP, betrayal immunity, Hidden Radar & +35% Reload/ROF Aura', grantsHidden: true },
];

export const SUPPLY_TRUCK_BOTTOM_UPGRADES: UpgradeInfo[] = [];

export const JTAC_TOP_UPGRADES: UpgradeInfo[] = [
  { name: 'A-10 Strafe Link', cost: 2500, summary: 'L1 · Tactical Tablet calls manual A-10 Warthog gun runs (AC-130/VTOL at L5)' },
  { name: 'F-16 Precision Bombs', cost: 5600, summary: 'L2 · Upgrades manual tablet strike with F-16 precision bombs & faster CD' },
  { name: 'Precision Optics', cost: 12000, summary: 'L3 · Enhanced strike accuracy, blast radius & Hidden lock', grantsHidden: true },
  { name: 'Heavy Air-Support Net', cost: 26000, summary: 'L4 · Boosted A-10/F-16 payloads & tighter airspace turnaround' },
  { name: 'AC-130 & VTOL Uplink', cost: 55000, summary: 'L5 MAX ($104,700 total) · Unlocks manual AC-130 Spectre & VTOL Gunships!', grantsHidden: true },
];

export const JTAC_BOTTOM_UPGRADES: UpgradeInfo[] = [];

export interface JTACStats {
  // Sidearm (close self-defense)
  damage: number;
  fireRate: number;
  range: number;
  maxAmmo: number;
  reloadTime: number;
  hiddenDetection: boolean;
  flyingDetection: boolean;
  // Air support strikes (unlock at 3-0 or 0-3)
  hasJetStrike: boolean;
  jetKind: 'none' | 'strike_jet' | 'a10' | 'napalm_light' | 'napalm_heavy' | 'stratofortress' | 'apex';
  strikeCooldown: number;
  strafeShots: number;
  strafeDamage: number;
  rocketCount: number;
  rocketDamage: number;
  rocketSplash: number;
  hasNapalm: boolean;
  napalmDrops: number;
  napalmRadius: number;
  napalmDuration: number;
  napalmPoolDps: number;
  napalmBurnDps: number;
  napalmBurnDuration: number;
  hasFlares: boolean;
  flareRadius: number;
  flareDuration: number;
  branchLabel: string;
}

export function getJTACStats(topTier: number, bottomTier: number, tier6 = false): JTACStats {
  if (tier6) {
    return {
      damage: 88,
      fireRate: 3.4,
      range: 20.5,
      maxAmmo: 18,
      reloadTime: 1.0,
      hiddenDetection: true,
      flyingDetection: true,
      hasJetStrike: true,
      jetKind: 'apex',
      strikeCooldown: 6.2,
      strafeShots: 14,
      strafeDamage: 165,
      rocketCount: 8,
      rocketDamage: 320,
      rocketSplash: 4.8,
      hasNapalm: true,
      napalmDrops: 9,
      napalmRadius: 4.2,
      napalmDuration: 7.5,
      napalmPoolDps: 98,
      napalmBurnDps: 64,
      napalmBurnDuration: 5.5,
      hasFlares: true,
      flareRadius: 15.0,
      flareDuration: 9.0,
      branchLabel: 'APEX · Sky-Marshal Command',
    };
  }
  if (topTier >= 3) {
    const isMax = topTier >= 5;
    const isL4 = topTier >= 4;
    return {
      damage: 24 + topTier * 5 + bottomTier * 5,
      fireRate: 2.1 + topTier * 0.14 + bottomTier * 0.12,
      range: 15.5 + topTier * 0.65 + bottomTier * 0.6,
      maxAmmo: 12 + Math.min(4, bottomTier * 2),
      reloadTime: Math.max(0.95, 1.45 - topTier * 0.08 - bottomTier * 0.1),
      hiddenDetection: true,
      flyingDetection: true,
      hasJetStrike: true,
      jetKind: isMax || isL4 ? 'a10' : 'strike_jet',
      strikeCooldown: isMax ? 7.2 : isL4 ? 8.5 : 9.5,
      strafeShots: isMax ? 12 : isL4 ? 10 : 8,
      strafeDamage: isMax ? 140 : isL4 ? 90 : 58,
      rocketCount: isMax ? 6 : isL4 ? 4 : 3,
      rocketDamage: isMax ? 285 : isL4 ? 195 : 135,
      rocketSplash: isMax ? 4.4 : isL4 ? 3.8 : 3.4,
      hasNapalm: false,
      napalmDrops: 0,
      napalmRadius: 0,
      napalmDuration: 0,
      napalmPoolDps: 0,
      napalmBurnDps: 0,
      napalmBurnDuration: 0,
      hasFlares: false,
      flareRadius: 0,
      flareDuration: 0,
      branchLabel: isMax ? 'AC-130 & VTOL Command' : isL4 ? 'Heavy Air-Support Net' : 'Precision Optics',
    };
  }
  if (bottomTier >= 3) {
    const isStrato = bottomTier >= 5;
    const isHeavy = bottomTier >= 4;
    return {
      damage: 22 + bottomTier * 5 + topTier * 5,
      fireRate: 2.0 + bottomTier * 0.12 + topTier * 0.18,
      range: 15.5 + bottomTier * 0.65 + topTier * 0.6,
      maxAmmo: 14 + Math.min(4, bottomTier),
      reloadTime: Math.max(0.95, 1.45 - bottomTier * 0.1 - topTier * 0.08),
      hiddenDetection: true,
      flyingDetection: true,
      hasJetStrike: true,
      jetKind: isStrato ? 'stratofortress' : isHeavy ? 'napalm_heavy' : 'napalm_light',
      strikeCooldown: isStrato ? 8.2 : isHeavy ? 9.2 : 11.2,
      strafeShots: 0,
      strafeDamage: 0,
      rocketCount: 0,
      rocketDamage: 0,
      rocketSplash: 0,
      hasNapalm: true,
      napalmDrops: isStrato ? 9 : isHeavy ? 6 : 4,
      napalmRadius: isStrato ? 4.0 : isHeavy ? 3.2 : 2.5,
      napalmDuration: isStrato ? 7.5 : isHeavy ? 5.8 : 4.2,
      napalmPoolDps: isStrato ? 88 : isHeavy ? 52 : 28,
      napalmBurnDps: isStrato ? 56 : isHeavy ? 34 : 18,
      napalmBurnDuration: isStrato ? 5.2 : isHeavy ? 4.2 : 3.2,
      hasFlares: true,
      flareRadius: isStrato ? 14.5 : isHeavy ? 11.5 : 9.0,
      flareDuration: isStrato ? 9.0 : isHeavy ? 7.0 : 5.5,
      branchLabel: isStrato ? 'Stratofortress' : isHeavy ? 'Heavy Napalm Bomber' : 'Napalm & Flares',
    };
  }
  // Tiers 0–2: Manual Tactical Tablet calls lighter A-10 strafes (L0–L1) or F-16 precision bombs (L2).
  // AC-130 & VTOL strictly unlock at Max Level (L5).
  const isF16 = topTier >= 2;
  const isL1 = topTier >= 1;
  return {
    damage: 20 + topTier * 7 + bottomTier * 6,
    fireRate: 1.9 + topTier * 0.25 + bottomTier * 0.18,
    range: 14.5 + topTier * 1.0 + bottomTier * 1.1,
    maxAmmo: 10 + bottomTier * 2 + Math.min(2, topTier),
    reloadTime: Math.max(0.95, 1.48 - topTier * 0.12 - bottomTier * 0.14),
    hiddenDetection: false,
    flyingDetection: true,
    hasJetStrike: true,
    jetKind: isF16 ? 'strike_jet' : 'a10',
    strikeCooldown: isF16 ? 10.5 : isL1 ? 12.0 : 14.0,
    strafeShots: isF16 ? 6 : isL1 ? 6 : 5,
    strafeDamage: isF16 ? 40 : isL1 ? 30 : 22,
    rocketCount: isF16 ? 2 : 0,
    rocketDamage: isF16 ? 95 : 0,
    rocketSplash: isF16 ? 3.0 : 0,
    hasNapalm: false,
    napalmDrops: 0,
    napalmRadius: 0,
    napalmDuration: 0,
    napalmPoolDps: 0,
    napalmBurnDps: 0,
    napalmBurnDuration: 0,
    hasFlares: false,
    flareRadius: 0,
    flareDuration: 0,
    branchLabel: isF16 ? 'F-16 Precision Bombs' : isL1 ? 'A-10 Strafe Link' : 'JTAC',
  };
}

export const DRONE_OPERATOR_TOP_UPGRADES: UpgradeInfo[] = [
  { name: 'High-RPM Motors', cost: 2000, summary: 'Linear · Tactical Tablet unlocked for manual drone type & target assignment' },
  { name: 'Extended Antenna', cost: 4500, summary: 'Linear · Longer manual drone command range & faster recharge' },
  { name: 'FPV Strike Drones', cost: 9500, summary: 'Linear · Unlocks manual FPV explosive strike drone assignment' },
  { name: 'Thermal Recon Drones', cost: 20500, summary: 'Linear · Unlocks Thermal Recon drones with Hidden Detection aura', grantsHidden: true },
  { name: 'Reaper Swarm Link', cost: 44000, summary: 'Linear · Full Reaper Gunship + manual FPV/Thermal target assignment', grantsHidden: true },
];

export const DRONE_OPERATOR_BOTTOM_UPGRADES: UpgradeInfo[] = [];

export interface DroneOperatorStats {
  damage: number;
  fireRate: number;
  range: number;
  maxAmmo: number;
  reloadTime: number;
  hiddenDetection: boolean;
  flyingDetection: boolean;
  // Base / hovering attack drone count
  attackDroneCount: number;
  // Top path FPV & Gunship
  fpvCount: number;
  fpvCooldown: number;
  fpvDamage: number;
  fpvSplash: number;
  hasGunship: boolean;
  gunshipKind: 'none' | 'quad' | 'reaper';
  gunshipBulletDamage: number;
  gunshipFireRate: number;
  gunshipRocketCount: number;
  gunshipRocketDamage: number;
  gunshipRocketInterval: number;
  // Bottom path Thermal Recon & Incendiary
  thermalDroneCount: number;
  hiddenAuraRadius: number;
  dropInterval: number;
  dropRadius: number;
  dropPoolDps: number;
  dropDuration: number;
  burnDps: number;
  burnDuration: number;
  tagBonus: number;
  branchLabel: string;
}

export const COBALT_9_UPGRADES: UpgradeInfo[] = [
  { name: 'Flux Accelerator', cost: 4200, summary: 'Low attack speed · Massive single-target rail-plasma hits & Flying Detection' },
  { name: 'Thermal Optic Array', cost: 9800, summary: 'Grants Hidden Detection, +2.0 range & heavier single-target slugs', grantsHidden: true },
  { name: 'CS-9 Hyper-Rail', cost: 24000, summary: 'Ignores ALL armor/radioactive resistance · Huge single-target burst' },
  { name: 'Cobalt Tempest', cost: 58000, summary: 'Overcharged heavy capacitor · Massive single-target DPS vs bosses' },
  { name: 'Singularity Storm', cost: 180000, summary: 'MAX ($180,000) · Catastrophic single-target plasma beams obliterating bosses' },
];

export const COBALT_9_TOP_UPGRADES: UpgradeInfo[] = COBALT_9_UPGRADES;
export const COBALT_9_BOTTOM_UPGRADES: UpgradeInfo[] = [];

export interface Cobalt9Stats {
  minigunDamage: number;
  minigunFireRate: number;
  railgunDamage: number;
  railgunFireRate: number;
  railgunPierceCount: number;
  railgunSplash: number;
  resistBonusMult: number;
  range: number;
  maxAmmo: number;
  reloadTime: number;
  hiddenDetection: boolean;
  flyingDetection: boolean;
  branchLabel: string;
}

export function getCobalt9Stats(tier: number, _bottomTier = 0): Cobalt9Stats {
  const hidden = tier >= 2;
  const flying = tier >= 1;
  let minigunDamage = 95;
  let minigunFireRate = 0.72; // Unlimited energy rail/pulse weapon, slightly slower fire rate
  let railgunDamage = 480;
  let railgunFireRate = 0.36;
  let railgunPierceCount = 1;
  let railgunSplash = 0;
  let resistBonusMult = 1.0;
  let range = 26.0;
  const maxAmmo = 0; // Unlimited energy — no magazine reload cycle
  const reloadTime = 0;
  let branchLabel = 'Single-Target Rail';

  if (tier >= 1) {
    minigunFireRate += 1.45;
    railgunDamage += 45;
    range += 1.0;
    branchLabel = 'Flux Accelerator';
  }
  if (tier >= 2) {
    minigunDamage += 8;
    railgunDamage += 60;
    railgunFireRate += 0.08;
    range += 2.0;
    branchLabel = 'Thermal Optic Array';
  }
  if (tier >= 3) {
    minigunDamage += 14;
    minigunFireRate += 1.9;
    railgunDamage += 185;
    railgunFireRate += 0.11;
    railgunPierceCount = 4;
    railgunSplash = 1.8;
    resistBonusMult = 1.25;
    range += 1.5;
    branchLabel = 'CS-9 Hyper-Rail';
  }
  if (tier >= 4) {
    minigunDamage += 22;
    minigunFireRate += 2.3;
    railgunDamage += 310;
    railgunFireRate += 0.14;
    railgunPierceCount = 6;
    railgunSplash = 2.6;
    resistBonusMult = 1.4;
    range += 2.5;
    branchLabel = 'Cobalt Tempest';
  }
  if (tier >= 5) {
    minigunDamage += 36;
    minigunFireRate += 3.2;
    railgunDamage += 540;
    railgunFireRate += 0.18;
    railgunPierceCount = 8;
    railgunSplash = 3.4;
    resistBonusMult = 1.75;
    range += 4.0;
    branchLabel = 'Singularity Storm';
  }

  return {
    minigunDamage,
    minigunFireRate,
    railgunDamage,
    railgunFireRate,
    railgunPierceCount,
    railgunSplash,
    resistBonusMult,
    range,
    maxAmmo,
    reloadTime,
    hiddenDetection: hidden,
    flyingDetection: flying,
    branchLabel,
  };
}

export const HEADHUNTER_UPGRADES: UpgradeInfo[] = [
  { name: 'Void Edge', cost: 1200, summary: 'DMG 15 (30 Armor / 60 Crit) · 0.80s CD · 2× vs Armor/Shield/Bio', deltas: '15 DMG · 0.80s CD · 2× ARMOR' },
  { name: 'Phantom Severance', cost: 5000, summary: 'DMG 40 (80 Armor / 160 Crit) · +HIDDEN detection · 0.80s CD', grantsHidden: true, deltas: '40 DMG · +HIDDEN · 0.80s CD' },
  { name: 'Abyssal Executioner', cost: 6000, summary: 'DMG 75 (150 Armor / 300 Crit) · 0.70s CD · +HIDDEN', grantsHidden: true, deltas: '75 DMG · 0.70s CD · +HIDDEN' },
  { name: 'Void Sovereign', cost: 39000, summary: 'DMG 400 (800 Armor / 1,600 Crit) · 0.65s CD · 25% Boss Slow Aura · Mild Kill Immunity', grantsHidden: true, deltas: '400 DMG · 0.65s CD · 25% BOSS SLOW · KILL IMMUNE' },
];

export const HEADHUNTER_TOP_UPGRADES: UpgradeInfo[] = HEADHUNTER_UPGRADES;
export const HEADHUNTER_BOTTOM_UPGRADES: UpgradeInfo[] = [];

export interface HeadhunterStats {
  damage: number;
  fireRate: number;
  cooldown: number;
  range: number;
  splashRadius: number;
  cleaveCount: number;
  defenseBonusMult: number;
  critEvery: number;
  critMult: number;
  slowFraction: number;
  slowDuration: number;
  slowAuraAffectsBoss: boolean;
  shredFraction: number;
  shredDuration: number;
  stripAllResists: boolean;
  executeBonus: number;
  strippedBonusMult: number;
  maxTrophyStacks: number;
  stackDamageBonus: number;
  hiddenDetection: boolean;
  flyingDetection: boolean;
  killImmune: boolean;
  branchLabel: string;
}

export function getHeadhunterStats(topTier: number, _bottomTier = 0): HeadhunterStats {
  const tier = Math.min(4, Math.max(0, topTier));
  const damages = [10, 15, 40, 75, 400];
  const cooldowns = [0.8, 0.8, 0.8, 0.7, 0.65];
  const labels = ['Cryo-Void Duelist', 'Void Edge', 'Phantom Severance', 'Abyssal Executioner', 'Void Sovereign'];
  const cd = cooldowns[tier];
  const isApex = tier >= 4;

  return {
    damage: damages[tier],
    fireRate: Number((1 / cd).toFixed(3)),
    cooldown: cd,
    range: 7.0,
    splashRadius: 7.0,
    cleaveCount: 999,
    defenseBonusMult: 2.0,
    critEvery: 5,
    critMult: 2.0, // Stacks with 2× vs Armor/Shield/Bio -> 4× total (1,600 DMG at LV 5)
    slowFraction: isApex ? 0.25 : 0,
    slowDuration: isApex ? 0.5 : 0,
    slowAuraAffectsBoss: isApex,
    shredFraction: tier >= 4 ? 0.45 : tier >= 2 ? 0.25 : 0.1,
    shredDuration: 3.5,
    stripAllResists: false,
    executeBonus: 0,
    strippedBonusMult: 1.0,
    maxTrophyStacks: 0,
    stackDamageBonus: 0,
    hiddenDetection: tier >= 2, // +HIDDEN at LV 3+
    flyingDetection: false, // Ground-only melee cleaver
    killImmune: isApex, // Mild Kill Immunity at LV 5
    branchLabel: labels[tier],
  };
}

// ---------- LEVIATHAN (One-Path Hydro-Siege Juggernaut · Pressure Shards / Freezing Beam / Thermal Rupture / Tidal Judgement) ----------
export const LEVIATHAN_TOP_UPGRADES: UpgradeInfo[] = [
  { name: 'Optic Hydro-Lance', cost: 6200, summary: 'LV 2 · DMG 15 · Rng 27 · 0.20s CD · +HIDDEN detection', grantsHidden: true, deltas: '15 DMG · 27 RNG · +HIDDEN' },
  { name: 'Dual-Core Manifold', cost: 11000, summary: 'LV 3 · DMG 20 (30 Shards) · Rng 27 · 0.14s CD · Unlocks Pressure Shards & Freezing Beam', grantsHidden: true, deltas: '20/30 DMG · 0.14s CD · SHARDS · FREEZE' },
  { name: 'Thermal Rupture Valve', cost: 27000, summary: 'LV 4 · DMG 46 (69 Shards) · Rng 33 · 0.14s CD · Unlocks Thermal Rupture (-25% Def)', grantsHidden: true, deltas: '46/69 DMG · 33 RNG · THERMAL -25% DEF' },
  { name: 'Tidal Judgement Core', cost: 86800, summary: 'LV 5 · Total $133,000 · DMG 95 (143 Shards) · Rng 44 · 0.07s CD · Active Tidal Judgement [F]', grantsHidden: true, deltas: '95/143 DMG · 44 RNG · 0.07s CD · TIDAL [F]' },
];

export const LEVIATHAN_BOTTOM_UPGRADES: UpgradeInfo[] = [];

export type LeviathanModeId = 'pressure_shards' | 'freezing_beam' | 'thermal_rupture';

export interface LeviathanStats {
  damage: number;
  shardsDamage: number;
  cooldown: number;
  fireRate: number;
  range: number;
  hiddenDetection: boolean;
  flyingDetection: boolean;
  shardsUnlocked: boolean;
  freezingUnlocked: boolean;
  thermalUnlocked: boolean;
  tidalJudgementUnlocked: boolean;
  shardsMult: number;
  freezeSlowFraction: number;
  freezeDuration: number;
  freezeStacksToSolid: number;
  thermalDefShred: number;
  tidalDuration: number;
  tidalCooldown: number;
  fireBonusMult: number;
  fireExtraSlow: number;
  branchLabel: string;
}

export function getLeviathanStats(topTier: number, _bottomTier = 0): LeviathanStats {
  const tier = Math.min(4, Math.max(0, topTier));
  const damages = [5, 15, 20, 46, 95];
  const shardsDamages = [5, 15, 30, 69, 143];
  const cooldowns = [0.2, 0.2, 0.14, 0.14, 0.07];
  const ranges = [25, 27, 27, 33, 44];
  const labels = [
    'Hydro-Lance MK-I',
    'Optic Hydro-Lance',
    'Dual-Core Manifold',
    'Thermal Rupture Valve',
    'Tidal Judgement Core',
  ];
  const cd = cooldowns[tier];

  return {
    damage: damages[tier],
    shardsDamage: shardsDamages[tier],
    cooldown: cd,
    fireRate: Number((1 / cd).toFixed(2)),
    range: ranges[tier],
    hiddenDetection: tier >= 1, // +HIDDEN at LV 2+
    flyingDetection: true,
    shardsUnlocked: tier >= 2, // LV 3+
    freezingUnlocked: tier >= 2, // LV 3+
    thermalUnlocked: tier >= 3, // LV 4+
    tidalJudgementUnlocked: tier >= 4, // LV 5
    shardsMult: 1.5,
    freezeSlowFraction: 0.3,
    freezeDuration: 1.2,
    freezeStacksToSolid: 4,
    thermalDefShred: 0.25,
    tidalDuration: 5.0,
    tidalCooldown: 8.0,
    fireBonusMult: 1.25,
    fireExtraSlow: 0.2,
    branchLabel: labels[tier],
  };
}

// ---------- SCRAPYARD (One-Path Single-Vehicle Spawner) ----------
export const SCRAPYARD_TOP_UPGRADES: UpgradeInfo[] = [
  { name: 'Upgraded Fast Scrap Car', cost: 600, summary: 'L1 · Faster ram speed & HP (no gunner) · 14s · Max 2' },
  { name: 'Gunner Scrap Car', cost: 4500, summary: 'L2 · Fast Scrap Car + passenger shooter · 18s · Max 2' },
  { name: 'Scrap Pickup Truck', cost: 9000, summary: 'L3 · Side-hanging AK-47 gunner (Hidden ONLY) · 22s · Max 2', grantsHidden: true },
  { name: 'Reinforced Scrap Pickup', cost: 18500, summary: 'L4 · Reinforced armor (HP 4,500 → 12,500) · 22s · Max 2', grantsHidden: true },
  { name: 'Silver Armored Semi-Truck', cost: 45000, summary: 'L5 · White plate armor gunner w/ M60 LMG · 35s · Max 1' },
];

export const SCRAPYARD_BOTTOM_UPGRADES: UpgradeInfo[] = [];

export interface ScrapyardStats {
  spawnInterval: number;
  unitType: UnitType;
  batchCount: number;
  maxAlive: number;
  hpMult: number;
  overrideHp?: number;
  hiddenDetection: boolean;
  flyingDetection?: boolean;
  branchLabel: string;
}

export function getScrapyardStats(topTier: number, _bottomTier = 0): ScrapyardStats {
  const tier = Math.min(5, Math.max(0, topTier));
  const unitByTier: UnitType[] = ['scrap_buggy', 'scrap_buggy', 'scrap_truck', 'scrap_guntruck', 'scrap_guntruck', 'scrap_warrig'];
  const intervalByTier = [16, 14, 18, 22, 22, 35];
  const maxByTier = [2, 2, 2, 2, 2, 1];
  const labels = [
    'L0 · Unarmed Fast Scrap Car',
    'L1 · Upgraded Fast Scrap Car',
    'L2 · Gunner Scrap Car',
    'L3 · Scrap Pickup Truck',
    'L4 · Reinforced Scrap Pickup',
    'L5 · Silver Armored Semi-Truck',
  ];
  const overrideHp = tier === 4 ? 12500 : tier === 3 ? 4500 : tier === 5 ? 28000 : undefined;
  return {
    spawnInterval: intervalByTier[tier],
    unitType: unitByTier[tier],
    batchCount: 1, // Single-unit rule strictly enforced
    maxAlive: maxByTier[tier],
    hpMult: tier === 1 ? 1.45 : tier === 2 ? 1.9 : 1.0,
    overrideHp,
    hiddenDetection: tier === 3 || tier === 4,
    flyingDetection: tier >= 5,
    branchLabel: labels[tier],
  };
}

// ---------- VANGUARD STRIKE TEAM (6-Level Late-Game Juggernaut Spawner · Limit 2 · Base $700 · Total $405,050) ----------
export const STRIKE_TEAM_TOP_UPGRADES: UpgradeInfo[] = [
  { name: 'Recon & Breach Fireteam', cost: 2000, summary: 'L2 · Total $2,700 · Unlocks Slot 2 Heavy Breacher (30s, Max 3) & Slot 3 Strike Marksman (30s, Max 2) · +HIDDEN', grantsHidden: true },
  { name: 'Armored Assault Transport', cost: 4000, summary: 'L3 · Total $6,700 · Unlocks Slot 4 Assault Ramming Truck (675 HP Collision · 45s, Max 2)' },
  { name: 'Main Battle Armor', cost: 33350, summary: 'L4 · Total $40,050 · Unlocks Slot 5 M1A2 Abrams MBT (7,500 HP · 1,000 AoE DMG · 2.5s · RNG 40 · 60s, Max 1)' },
  { name: 'Heavy Bipedal War-Mech', cost: 80000, summary: 'L5 · Total $120,050 · Unlocks Slot 6 Vanguard Goliath Mk-I (15,000 HP · 67 DMG · 0.06s · +HIDDEN & +AIR · 120s, Max 1)' },
  { name: 'Vanguard Task Force Overhaul', cost: 285000, summary: 'L6 MAX · Total $405,050 · Promotes ALL 6 Slots live: Ghost Squad, Murker Breacher, Silencer Sniper, Shredder Guntruck, SEPv3 Hullbuster & 45,000 HP Goliath Mk-II (+HIDDEN & +AIR)' },
];

export const STRIKE_TEAM_BOTTOM_UPGRADES: UpgradeInfo[] = [];

export interface StrikeTeamSlotDef {
  id: 'assaulter' | 'breacher' | 'marksman' | 'truck' | 'tank' | 'goliath';
  label: string;
  unitType: UnitType;
  interval: number;
  maxAlive: number;
  accent: 'sky' | 'amber' | 'rose' | 'emerald' | 'violet';
  traits: string;
}

export function getStrikeTeamSlots(topTier: number): StrikeTeamSlotDef[] {
  const isApex = topTier >= 5; // Lv. 6 (topTier 5)
  const slots: StrikeTeamSlotDef[] = [
    isApex
      ? { id: 'assaulter', label: 'Ghost Squad', unitType: 'vst_ghost', interval: 25, maxAlive: 4, accent: 'emerald', traits: '3,000 HP · 33 DMG · 0.3s · HID+AIR' }
      : { id: 'assaulter', label: 'Strike Assaulter', unitType: 'vst_assaulter', interval: 25, maxAlive: 4, accent: 'rose', traits: '20 HP · 8 DMG · 0.6s' },
  ];
  if (topTier >= 1) {
    slots.push(
      isApex
        ? { id: 'breacher', label: 'Murker Breacher', unitType: 'vst_murker_breacher', interval: 30, maxAlive: 3, accent: 'violet', traits: '3,000 HP · 29 DMG · 0.125s · HID+AIR' }
        : { id: 'breacher', label: 'Heavy Breacher', unitType: 'vst_breacher', interval: 30, maxAlive: 3, accent: 'violet', traits: '75 HP · 6 DMG · 0.2s · HID' }
    );
    slots.push(
      isApex
        ? { id: 'marksman', label: 'Silencer Sniper', unitType: 'vst_silencer_sniper', interval: 30, maxAlive: 2, accent: 'emerald', traits: '3,000 HP · 450 DMG · 1.4s · HID+AIR' }
        : { id: 'marksman', label: 'Strike Marksman', unitType: 'vst_marksman', interval: 30, maxAlive: 2, accent: 'emerald', traits: '75 HP · 36 DMG · 1.1s · HID' }
    );
  }
  if (topTier >= 2) {
    slots.push(
      isApex
        ? { id: 'truck', label: 'Shredder Guntruck', unitType: 'vst_shredder_guntruck', interval: 45, maxAlive: 2, accent: 'amber', traits: '5,000 HP · 60 DMG · 0.1s · HID+AIR' }
        : { id: 'truck', label: 'Assault Ram Truck', unitType: 'vst_ram_truck', interval: 45, maxAlive: 2, accent: 'amber', traits: '675 HP · Collision Ram' }
    );
  }
  if (topTier >= 3) {
    slots.push(
      isApex
        ? { id: 'tank', label: 'SEPv3 Hullbuster', unitType: 'vst_sepv3_mbt', interval: 60, maxAlive: 1, accent: 'sky', traits: '27,500 HP · 4,000 AoE · 2.5s · HID+AIR' }
        : { id: 'tank', label: 'M1A2 Abrams MBT', unitType: 'vst_abrams_mbt', interval: 60, maxAlive: 1, accent: 'sky', traits: '7,500 HP · 1,000 AoE · 2.5s' }
    );
  }
  if (topTier >= 4) {
    slots.push(
      isApex
        ? { id: 'goliath', label: 'Goliath Mk-II', unitType: 'vst_goliath_mk2', interval: 120, maxAlive: 1, accent: 'rose', traits: '45,000 HP · 106 DMG · 0.06s · HID+AIR' }
        : { id: 'goliath', label: 'Goliath Mk-I', unitType: 'vst_goliath_mk1', interval: 120, maxAlive: 1, accent: 'rose', traits: '15,000 HP · 67 DMG · 0.06s · HID+AIR' }
    );
  }
  return slots;
}

export interface StrikeTeamStats {
  spawnInterval: number;
  squadUnitType: UnitType;
  squadLabel: string;
  squadCount: number;
  maxSquadAlive: number;
  hasBreacher: boolean;
  breacherLabel: string;
  breacherInterval: number;
  maxBreacherAlive: number;
  hasMarksman: boolean;
  marksmanLabel: string;
  marksmanInterval: number;
  maxMarksmanAlive: number;
  hasTruck: boolean;
  truckLabel: string;
  truckInterval: number;
  maxTruckAlive: number;
  hasTank: boolean;
  tankLabel: string;
  tankInterval: number;
  maxTankAlive: number;
  hasMech: boolean;
  mechLabel: string;
  mechInterval: number;
  maxMechAlive: number;
  hiddenDetection: boolean;
  flyingDetection: boolean;
  branchLabel: string;
}

export function getStrikeTeamStats(topTier: number, _bottomTier = 0): StrikeTeamStats {
  const tier = Math.min(6, Math.max(1, topTier + 1));
  const isApex = tier >= 6;
  const labels = [
    'L1 · Strike Assaulter',
    'L2 · Recon & Breach Fireteam',
    'L3 · Armored Assault Transport',
    'L4 · Main Battle Armor (M1A2 Abrams)',
    'L5 · Heavy War-Mech (Goliath Mk-I)',
    'L6 · Vanguard Task Force Overhaul',
  ];
  return {
    spawnInterval: 25,
    squadUnitType: isApex ? 'vst_ghost' : 'vst_assaulter',
    squadLabel: isApex ? 'Ghost Squad' : 'Strike Assaulter',
    squadCount: 1,
    maxSquadAlive: 4,
    hasBreacher: tier >= 2,
    breacherLabel: isApex ? 'Murker Breacher' : 'Heavy Breacher',
    breacherInterval: 30,
    maxBreacherAlive: 3,
    hasMarksman: tier >= 2,
    marksmanLabel: isApex ? 'Silencer Sniper' : 'Strike Marksman',
    marksmanInterval: 30,
    maxMarksmanAlive: 2,
    hasTruck: tier >= 3,
    truckLabel: isApex ? 'Shredder Guntruck' : 'Assault Ram Truck',
    truckInterval: 45,
    maxTruckAlive: 2,
    hasTank: tier >= 4,
    tankLabel: isApex ? 'SEPv3 Hullbuster' : 'M1A2 Abrams MBT',
    tankInterval: 60,
    maxTankAlive: 1,
    hasMech: tier >= 5,
    mechLabel: isApex ? 'Goliath Mk-II' : 'Goliath Mk-I',
    mechInterval: 120,
    maxMechAlive: 1,
    hiddenDetection: tier >= 2,
    flyingDetection: tier >= 5,
    branchLabel: labels[tier - 1],
  };
}

// ---------- VOID SYPHONER (One-Path Seismic Void-Drill · Economy, Base Overheal, Ignore Max DMG & Kill Immunity) ----------
export const VOID_MINER_TOP_UPGRADES: UpgradeInfo[] = [
  { name: 'Phase Auger Array', cost: 465, summary: 'LV 2 · DMG 4 · +$400/wave · +50 Overheal · +HIDDEN', grantsHidden: true, deltas: '4 DMG · +$400/w · +50 OVERHEAL · +HIDDEN' },
  { name: 'Siphon Turbine', cost: 2535, summary: 'LV 3 · DMG 11 · +$750/wave · +120 Overheal · Kill Immunity', grantsHidden: true, deltas: '11 DMG · +$750/w · +120 OVERHEAL · KILL IMMUNE' },
  { name: 'Rift Borehead', cost: 7007, summary: 'LV 4 · DMG 37 · +$3,000/wave · +200 Overheal · Kill Immunity', grantsHidden: true, deltas: '37 DMG · +$3,000/w · +200 OVERHEAL · KILL IMMUNE' },
  { name: 'Abyssal Overcore', cost: 33750, summary: 'LV 5 · Total $44,442 · DMG 165 · 0.07s CD · Rng 7 · +$7,500/wave · +300 Overheal · Kill Immune', grantsHidden: true, deltas: '165 DMG · 0.07s CD · +$7,500/w · +300 OVERHEAL' },
];

export const VOID_MINER_BOTTOM_UPGRADES: UpgradeInfo[] = [];

export interface VoidMinerStats {
  damage: number;
  cooldown: number;
  fireRate: number;
  range: number;
  essencePerHit: number;
  essencePerKill: number;
  healPerRound: number;
  healPerEssence: number;
  cashPerRound: number;
  cashPerEssence: number;
  hiddenDetection: boolean;
  flyingDetection: boolean;
  ignoreMaxDamage: boolean;
  killImmune: boolean;
  branchLabel: string;
}

export function getVoidMinerStats(topTier: number, _bottomTier = 0): VoidMinerStats {
  const tier = Math.min(4, Math.max(0, topTier));
  const damages = [3, 4, 11, 37, 165];
  const ranges = [6.0, 6.0, 6.0, 6.0, 7.0];
  const cooldowns = [0.11, 0.11, 0.11, 0.11, 0.07];
  const cashRound = [135, 400, 750, 3000, 7500];
  const overheal = [20, 50, 120, 200, 300];
  const essenceHit = [1, 1.5, 2.2, 3.2, 5.0];
  const essenceKill = [2, 3, 5, 8, 14];
  const labels = ['Void Drill', 'Phase Auger Array', 'Siphon Turbine', 'Rift Borehead', 'Abyssal Overcore'];
  const cd = cooldowns[tier];
  return {
    damage: damages[tier],
    cooldown: cd,
    fireRate: Number((1 / cd).toFixed(2)),
    range: ranges[tier],
    essencePerHit: essenceHit[tier],
    essencePerKill: essenceKill[tier],
    healPerRound: overheal[tier],
    healPerEssence: 0,
    cashPerRound: cashRound[tier],
    cashPerEssence: 0,
    hiddenDetection: true, // Innate +HIDDEN from LV 1+
    flyingDetection: false, // Close-quarters ground drill
    ignoreMaxDamage: true, // Bypasses per-hit damage caps at ALL levels
    killImmune: tier >= 2, // Kill Immunity LV 3-5
    branchLabel: labels[tier],
  };
}

// ---------- ARBALIST (One-Path Embedded Explosive Bolts · Death & Manual Chain Detonation) ----------
export const ARBALIST_TOP_UPGRADES: UpgradeInfo[] = [
  { name: 'Sky-Tracker Sight', cost: 6500, summary: 'Flying Detection · Faster reload (2.5s) & bigger bolt blast' },
  { name: 'Thermite Barbs', cost: 15000, summary: 'Hidden Detection · 2× bolt blast dmg & wider chain radius', grantsHidden: true },
  { name: 'Repeating Loader', cost: 31000, summary: 'Heavy explosive bolts (1/1) · faster 1.85s reload & stronger blasts' },
  { name: 'Volatile Quiver', cost: 62000, summary: 'Massive AoE blasts (6.2r) · faster 1.6s reload & huge stack bonus' },
  { name: 'Cataclysm Arbalest', cost: 115000, summary: '3-bolt rapid burst (3/3 ammo) · armor-shredding super-chain explosions' },
];

export const ARBALIST_BOTTOM_UPGRADES: UpgradeInfo[] = [];

export interface ArbalistStats {
  damage: number;
  fireRate: number;
  range: number;
  boltsPerShot: number;
  maxAmmo: number;
  reloadTime: number;
  boltExplosionDamage: number;
  boltExplosionRadius: number;
  stackBonusPct: number; // extra % per additional bolt embedded on target
  maxStacksPerEnemy: number;
  hiddenDetection: boolean;
  flyingDetection: boolean;
  armorPiercingBlast: boolean;
  branchLabel: string;
}

export function getArbalistStats(topTier: number, _bottomTier = 0): ArbalistStats {
  const tier = Math.min(5, Math.max(0, topTier));
  const damages = [5, 10, 18, 28, 48, 82];
  const fireRates = [1 / 3.0, 1 / 2.5, 1 / 2.15, 1 / 1.85, 1 / 1.6, 1 / 0.22]; // 3-bolt rapid burst at max!
  const ranges = [24.0, 26.0, 28.0, 30.0, 32.5, 35.0];
  const bolts = [1, 1, 1, 1, 1, 3]; // 1/1 early, 3/3 rapid burst at Max Level
  const reloads = [3.0, 2.5, 2.15, 1.85, 1.6, 1.65];
  const blastDmg = [55, 105, 195, 310, 520, 890];
  const blastRad = [3.8, 4.3, 4.9, 5.5, 6.2, 7.2];
  const stackPct = [0.25, 0.3, 0.35, 0.4, 0.48, 0.6];
  const labels = ['Crossbowman', 'Sky-Tracker Sight', 'Thermite Barbs', 'Repeating Loader', 'Volatile Quiver', 'Cataclysm Arbalest'];
  return {
    damage: damages[tier],
    fireRate: fireRates[tier],
    range: ranges[tier],
    boltsPerShot: bolts[tier],
    maxAmmo: bolts[tier],
    reloadTime: reloads[tier],
    boltExplosionDamage: blastDmg[tier],
    boltExplosionRadius: blastRad[tier],
    stackBonusPct: stackPct[tier],
    maxStacksPerEnemy: 8 + tier * 2,
    hiddenDetection: tier >= 2, // Hidden Detection LVL 2 (matches photo)
    flyingDetection: tier >= 1, // Flying Detection LVL 1 (matches photo)
    armorPiercingBlast: tier >= 5,
    branchLabel: labels[tier],
  };
}

// ---------- MELTDOWN (Event · One-Path Molten Metal Artillery · Slow, Ignite, Cluster Bombs, Napalm Airstrike) ----------
export const MELTDOWN_TOP_UPGRADES: UpgradeInfo[] = [
  { name: 'Thermal Optics', cost: 5500, summary: 'Hidden Detection · +Molten blast radius & faster 4.4s reload', grantsHidden: true },
  { name: 'Slag Cluster Core', cost: 12800, summary: 'Splits into 4 cluster bombs on impact · stronger burn DoT' },
  { name: 'Foundry Pressure', cost: 26500, summary: '250 dmg · 24% slow · 5 heavy cluster bombs · wider AoE' },
  { name: 'Volcanic Chamber', cost: 52000, summary: '355 dmg · 3.3s CD · 6 superheated clusters & armor melt' },
  { name: 'Detour Cataclysm', cost: 98000, summary: '520 dmg · Unlocks controlled Napalm Airstrike ability!' },
];

export const MELTDOWN_BOTTOM_UPGRADES: UpgradeInfo[] = [];

export interface MeltdownStats {
  damage: number;
  fireRate: number;
  range: number;
  maxAmmo: number;
  reloadTime: number;
  blastRadius: number;
  slowMult: number;
  burnDps: number;
  burnDuration: number;
  clusterCount: number;
  clusterDamage: number;
  hiddenDetection: boolean;
  flyingDetection: boolean;
  napalmUnlocked: boolean;
  branchLabel: string;
}

export function getMeltdownStats(topTier: number, _bottomTier = 0): MeltdownStats {
  const tier = Math.min(5, Math.max(0, topTier));
  const damages = [120, 155, 195, 250, 355, 520];
  const reloads = [5.0, 4.4, 4.0, 3.65, 3.3, 2.9];
  const fireRates = reloads.map((r) => 1 / r);
  const ranges = [36.0, 38.0, 40.0, 42.5, 45.5, 50.0];
  const radii = [4.4, 5.0, 5.5, 6.2, 7.0, 7.8];
  const slows = [0.8, 0.8, 0.76, 0.72, 0.68, 0.65];
  const burnDps = [18, 28, 42, 62, 92, 145];
  const clusters = [3, 3, 4, 5, 6, 8];
  const clusterDmg = [38, 52, 72, 98, 138, 210];
  const labels = ['Molten Loader', 'Thermal Optics', 'Slag Cluster Core', 'Foundry Pressure', 'Volcanic Chamber', 'Detour Cataclysm'];
  return {
    damage: damages[tier],
    fireRate: fireRates[tier],
    range: ranges[tier],
    maxAmmo: 1, // 1-round heavy cluster mortar tube
    reloadTime: reloads[tier],
    blastRadius: radii[tier],
    slowMult: slows[tier],
    burnDps: burnDps[tier],
    burnDuration: 4.5 + tier * 0.5,
    clusterCount: clusters[tier],
    clusterDamage: clusterDmg[tier],
    hiddenDetection: tier >= 1,
    flyingDetection: tier >= 3,
    napalmUnlocked: tier >= 5,
    branchLabel: labels[tier],
  };
}

// ---------- HARVESTER (Expert · One-Path Siphon Laser Support · +25% Buff & Multi-Weapon Scaling) ----------
export const HARVESTER_TOP_UPGRADES: UpgradeInfo[] = [
  { name: 'Amplifier Conduits', cost: 7200, summary: 'Stronger siphon laser (18) · wider link reach & faster beam' },
  { name: 'Dual-Core Rig', cost: 16500, summary: 'Adds shoulder laser emitter (2 weapons) · higher siphon bonus' },
  { name: 'Omni-Relay', cost: 34000, summary: 'Siphons armor-piercing & splash energy · +28% nearby buff' },
  { name: 'Orbital Drone Pod', cost: 68000, summary: 'Deploys hovering drone cannon (3 weapons) · rapid 0.22s fire' },
  { name: 'Apex Synthesizer', cost: 125000, summary: '4 floating laser turrets · +35% DMG/Range aura · massive siphon DPS' },
];

export const HARVESTER_BOTTOM_UPGRADES: UpgradeInfo[] = [];

export interface HarvesterStats {
  damage: number;
  fireRate: number;
  range: number;
  maxAmmo: number;
  reloadTime: number;
  buffDmgMult: number;
  buffRangeMult: number;
  weaponCount: number;
  siphonBonusPerType: number;
  hiddenDetection: boolean;
  flyingDetection: boolean;
  branchLabel: string;
}

export function getHarvesterStats(topTier: number, _bottomTier = 0): HarvesterStats {
  const tier = Math.min(5, Math.max(0, topTier));
  const damages = [10, 18, 28, 42, 64, 96];
  const fireRates = [1 / 0.35, 1 / 0.31, 1 / 0.28, 1 / 0.25, 1 / 0.22, 1 / 0.18];
  const ranges = [23.0, 25.0, 27.0, 29.0, 31.5, 34.0];
  const mags = [12, 16, 20, 26, 34, 44];
  const reloads = [1.8, 1.65, 1.55, 1.4, 1.25, 1.1];
  const buffDmg = [1.25, 1.25, 1.25, 1.28, 1.32, 1.35];
  const buffRange = [1.25, 1.25, 1.25, 1.28, 1.32, 1.35];
  const weapons = [1, 1, 2, 2, 3, 4];
  const siphonBonus = [0.22, 0.26, 0.3, 0.35, 0.42, 0.5];
  const labels = ['Siphon Scout', 'Amplifier Conduits', 'Dual-Core Rig', 'Omni-Relay', 'Orbital Drone Pod', 'Apex Synthesizer'];
  return {
    damage: damages[tier],
    fireRate: fireRates[tier],
    range: ranges[tier],
    maxAmmo: mags[tier],
    reloadTime: reloads[tier],
    buffDmgMult: buffDmg[tier],
    buffRangeMult: buffRange[tier],
    weaponCount: weapons[tier],
    siphonBonusPerType: siphonBonus[tier],
    hiddenDetection: true,
    flyingDetection: true,
    branchLabel: labels[tier],
  };
}

// ---------- HIDEOUT (5-Level Street Syndicate Spawner · $600 Base / $31,200 Total · Limit 3 · Crime Boss + 3 Simultaneous Slots) ----------
export const HIDEOUT_TOP_UPGRADES: UpgradeInfo[] = [
  { name: 'Street Corner Shooters', cost: 1400, summary: 'L2 · Total $2,000 · Boss 22 DMG (0.22s, RNG 20) · Slot 2: Gang Gunman (110 HP · 16×2 burst · 14s · Max 4)' },
  { name: 'Alley Lookout & Hollow-Points', cost: 3200, summary: 'L3 · Total $5,200 · +HIDDEN · Boss 34 DMG (0.20s, RNG 22) · Thug 150 HP/48 DMG · Gunman 190 HP/28×2', grantsHidden: true },
  { name: 'Mob Enforcers & Armored Muscle Car', cost: 8500, summary: 'L4 · Total $13,700 · Boss 52 DMG (0.18s, RNG 24) · Slot 3: Mob Enforcer (420 HP, Tommy Gun) & Armored Interceptor (1,650 HP, 650 ram) · 22s · Max 2' },
  { name: 'Syndicate Takeover', cost: 17500, summary: 'L5 MAX · Total $31,200 · Boss 85 DMG (0.15s, RNG 26, Heavy) · Promotes ALL 3 slots to Syndicate Elite in-place!' },
];

export const HIDEOUT_BOTTOM_UPGRADES: UpgradeInfo[] = [];

export interface HideoutSlotDef {
  id: 'thug' | 'gunman' | 'heavy';
  label: string;
  unitType: UnitType;
  altUnitType?: UnitType;
  altLabel?: string;
  interval: number;
  maxAlive: number;
  accent: 'rose' | 'amber' | 'violet';
  traits: string;
}

export function getHideoutSlots(topTier: number): HideoutSlotDef[] {
  const lvl = Math.min(5, Math.max(1, topTier + 1));
  const slots: HideoutSlotDef[] = [
    {
      id: 'thug',
      label: lvl >= 5 ? 'Veteran Street Thug' : 'Street Thug',
      unitType: lvl >= 5 ? 'hideout_vet_thug' : 'hideout_thug',
      interval: lvl >= 5 ? 8.5 : 10,
      maxAlive: 5,
      accent: 'rose',
      traits: lvl >= 3 ? 'Melee · Hidden' : 'Crowbar Melee',
    },
  ];
  if (lvl >= 2) {
    slots.push({
      id: 'gunman',
      label: lvl >= 5 ? 'Syndicate Gunman' : 'Gang Gunman',
      unitType: lvl >= 5 ? 'hideout_syn_gunman' : 'hideout_gunman',
      interval: lvl >= 5 ? 12 : 14,
      maxAlive: 4,
      accent: 'amber',
      traits: lvl >= 5 ? '3-Burst · Hidden' : lvl >= 3 ? '2-Burst · Hidden' : '2-Burst SMG',
    });
  }
  if (lvl >= 4) {
    slots.push({
      id: 'heavy',
      label: lvl >= 5 ? 'Boss Enforcer / Super Car' : 'Enforcer / Interceptor',
      unitType: lvl >= 5 ? 'hideout_boss_enforcer' : 'hideout_enforcer',
      altUnitType: lvl >= 5 ? 'hideout_super_interceptor' : 'hideout_interceptor',
      altLabel: lvl >= 5 ? 'Supercharged Interceptor' : 'Armored Interceptor',
      interval: lvl >= 5 ? 18 : 22,
      maxAlive: 2,
      accent: 'violet',
      traits: lvl >= 5 ? 'Tommy · 1.2k Ram' : 'Tommy · 650 Ram',
    });
  }
  return slots;
}

export interface HideoutStats {
  damage: number;
  fireRate: number;
  range: number;
  maxAmmo: number;
  reloadTime: number;
  burstCount: number;
  hiddenDetection: boolean;
  flyingDetection: boolean;
  heavyBullet: boolean;
  thugHp: number;
  thugDmg: number;
  gunmanHp: number;
  gunmanDmg: number;
  gunmanBurst: number;
  branchLabel: string;
  slots: HideoutSlotDef[];
}

export function getHideoutStats(topTier: number): HideoutStats {
  const tier = Math.min(4, Math.max(0, topTier));
  const lvl = tier + 1;
  const dmg = [14, 22, 34, 52, 85][tier];
  const cd = [0.25, 0.22, 0.2, 0.18, 0.15][tier];
  const rng = [18, 20, 22, 24, 26][tier];
  const mags = [24, 28, 32, 36, 45][tier];
  const reloads = [1.45, 1.4, 1.32, 1.24, 1.12][tier];
  const labels = [
    'L1 · Street Safehouse',
    'L2 · Corner Shooters',
    'L3 · Hollow-Points (+Hidden)',
    'L4 · Heavy Syndicate',
    'L5 · Syndicate Takeover',
  ];
  return {
    damage: dmg,
    fireRate: 1 / cd,
    range: rng,
    maxAmmo: mags,
    reloadTime: reloads,
    burstCount: 1,
    hiddenDetection: lvl >= 3,
    flyingDetection: false,
    heavyBullet: lvl >= 5,
    thugHp: lvl >= 5 ? 260 : lvl >= 3 ? 150 : 85,
    thugDmg: lvl >= 5 ? 85 : lvl >= 3 ? 48 : 28,
    gunmanHp: lvl >= 5 ? 340 : lvl >= 3 ? 190 : 110,
    gunmanDmg: lvl >= 5 ? 46 : lvl >= 3 ? 28 : 16,
    gunmanBurst: lvl >= 5 ? 3 : 2,
    branchLabel: labels[tier],
    slots: getHideoutSlots(tier),
  };
}

// ---------- SONIC SOLDIER (Advanced · 5 Mastered Towers Gate + 5,000 CR · Piercing Slowing Soundwaves & Overcharged Sonic Boom) ----------
export const SONIC_SOLDIER_TOP_UPGRADES: UpgradeInfo[] = [
  { name: 'Focused Amplifier', cost: 400, summary: 'Infinite-pierce sonic waves · stronger slow & wider wave' },
  { name: 'Harmonic Optics', cost: 900, summary: 'Hidden Detection · faster CD & stronger Sonic Boom', grantsHidden: true },
  { name: 'Resonance Capacitor', cost: 1900, summary: 'Charges Overcharge in 3 shots · massive Sonic Boom slow' },
  { name: 'Sub-Bass Disruptor', cost: 3800, summary: 'Low DPS, premier control · 60% slow on boom · wide shockwave' },
  { name: 'Apex Sonic Core', cost: 7500, summary: 'Infinite-pierce control · Overcharge every 2 shots · 70% slow!' },
];

export const SONIC_SOLDIER_BOTTOM_UPGRADES: UpgradeInfo[] = [];

export interface SonicSoldierStats {
  damage: number;
  fireRate: number;
  range: number;
  maxAmmo: number;
  reloadTime: number;
  pierceCount: number;
  slowMult: number;
  slowDuration: number;
  overchargeShots: number;
  boomDamage: number;
  boomRadius: number;
  boomSlowMult: number;
  boomSlowDuration: number;
  maxSticksPerEnemy: number;
  hiddenDetection: boolean;
  flyingDetection: boolean;
  branchLabel: string;
}

export function getSonicSoldierStats(topTier: number, _bottomTier = 0): SonicSoldierStats {
  const tier = Math.min(5, Math.max(0, topTier));
  const damages = [14, 22, 34, 48, 66, 95]; // Low DPS, premier early-game slow/control
  const fireRates = [1 / 2.6, 1 / 2.45, 1 / 2.3, 1 / 2.15, 1 / 2.0, 1 / 1.85];
  const ranges = [24.0, 26.0, 28.0, 30.0, 32.5, 35.0];
  const mags = [4, 5, 6, 7, 8, 10];
  const reloads = [2.2, 2.05, 1.9, 1.75, 1.6, 1.45];
  const pierce = [999, 999, 999, 999, 999, 999]; // Infinite-pierce sonic waves
  const slowMult = [0.62, 0.56, 0.52, 0.48, 0.42, 0.36]; // Heavy slow
  const overchargeShots = [4, 4, 3, 3, 3, 2];
  const boomDmg = [55, 85, 130, 195, 290, 440];
  const boomRad = [4.0, 4.5, 5.0, 5.6, 6.2, 7.2];
  const boomSlowMult = [0.48, 0.44, 0.4, 0.36, 0.32, 0.28];
  const labels = ['Sonic Soldier', 'Focused Amplifier', 'Harmonic Optics', 'Resonance Capacitor', 'Sub-Bass Disruptor', 'Apex Sonic Core'];
  return {
    damage: damages[tier],
    fireRate: fireRates[tier],
    range: ranges[tier],
    maxAmmo: mags[tier],
    reloadTime: reloads[tier],
    pierceCount: pierce[tier],
    slowMult: slowMult[tier],
    slowDuration: 2.6 + tier * 0.35,
    overchargeShots: overchargeShots[tier],
    boomDamage: boomDmg[tier],
    boomRadius: boomRad[tier],
    boomSlowMult: boomSlowMult[tier],
    boomSlowDuration: 3.8 + tier * 0.45,
    maxSticksPerEnemy: 3, // Cap of 3 unstable soundwaves per enemy (matches photo)
    hiddenDetection: tier >= 2, // Hidden Detection LVL 2 (matches photo)
    flyingDetection: tier >= 1,
    branchLabel: labels[tier],
  };
}

// ---------- MARKSMAN (Project Mire Reward · One-Path Sniper -> Laser Sniper -> Nuclear Sniper) ----------
export const MARKSMAN_TOP_UPGRADES: UpgradeInfo[] = [
  { name: 'Thermal Optics', cost: 2100, summary: 'Hidden Detection · +Range (29) & stronger sniper rounds', grantsHidden: true },
  { name: 'High-Velocity Rounds', cost: 4600, summary: 'Armor-Piercing · Pierces 2 targets, 320 DMG & 31 Rng' },
  { name: 'Laser Sniper', cost: 9800, summary: 'Swaps to Laser Sniper · Instant piercing cyan laser beams (pierce 4, 540 DMG)' },
  { name: 'Overcharged Laser', cost: 21000, summary: 'High-energy laser splash (3.2r) · 880 DMG, pierce 5, 37 Rng' },
  { name: 'Nuclear Sniper', cost: 42000, summary: 'Nuclear Bullets · 6.8r blast, 1,850 DMG, heavy Radiation DoT & 22% slow' },
  { name: 'Nuclear Payload Shot', cost: 85000, summary: 'Fires 1 devastating Nuclear Payload round every 7s · 18,500 DMG, 9.5r blast, 420 Rad/s & 35% slow' },
];

export const MARKSMAN_BOTTOM_UPGRADES: UpgradeInfo[] = [];

export interface MarksmanStats {
  damage: number;
  fireRate: number;
  range: number;
  maxAmmo: number;
  reloadTime: number;
  weaponMode: 'sniper' | 'laser' | 'nuclear';
  hiddenDetection: boolean;
  flyingDetection: boolean;
  pierceCount: number;
  armorPiercing: boolean;
  splashRadius: number;
  radDps: number;
  radDuration: number;
  slowMult: number;
  branchLabel: string;
}

export function getMarksmanStats(topTier: number, _bottomTier = 0, tier6 = false): MarksmanStats {
  if (tier6 || topTier >= 6) {
    return {
      damage: 18500,
      fireRate: 0.14, // 1 Nuclear Payload round every 7 seconds
      range: 50,
      maxAmmo: 1,
      reloadTime: 7.0,
      weaponMode: 'nuclear',
      hiddenDetection: true,
      flyingDetection: true,
      pierceCount: 0,
      armorPiercing: true,
      splashRadius: 9.5,
      radDps: 420,
      radDuration: 7.0,
      slowMult: 0.65,
      branchLabel: 'L6 · Nuclear Payload Shot',
    };
  }
  const tier = Math.min(5, Math.max(0, topTier));
  const damages = [140, 210, 320, 540, 880, 1850];
  const rates = [0.55, 0.6, 0.65, 0.78, 0.9, 0.85];
  const ranges = [26, 29, 31, 34, 37, 42];
  const mags = [6, 6, 7, 8, 9, 6];
  const reloads = [2.0, 1.85, 1.75, 1.65, 1.55, 1.8];
  const pierce = [0, 0, 2, 4, 5, 0];
  const splash = [0, 0, 0, 0, 3.2, 6.8];
  const radDps = [0, 0, 0, 0, 0, 180];
  const radDur = [0, 0, 0, 0, 0, 5.0];
  const slowMult = [1.0, 1.0, 1.0, 1.0, 1.0, 0.78];
  const labels = [
    'Sniper',
    'Thermal Optics',
    'High-Velocity Rounds',
    'Laser Sniper',
    'Overcharged Laser',
    'Nuclear Sniper',
  ];
  const weaponMode: 'sniper' | 'laser' | 'nuclear' =
    tier >= 5 ? 'nuclear' : tier >= 3 ? 'laser' : 'sniper';
  return {
    damage: damages[tier],
    fireRate: rates[tier],
    range: ranges[tier],
    maxAmmo: mags[tier],
    reloadTime: reloads[tier],
    weaponMode,
    hiddenDetection: tier >= 1,
    flyingDetection: true,
    pierceCount: pierce[tier],
    armorPiercing: tier >= 2,
    splashRadius: splash[tier],
    radDps: radDps[tier],
    radDuration: radDur[tier],
    slowMult: slowMult[tier],
    branchLabel: labels[tier],
  };
}

// ---------- VANGUARD MECH (One-Path Heavy Mech · Land · Limit 2 · PlaneDrop) ----------
export const VANGUARD_MECH_TOP_UPGRADES: UpgradeInfo[] = [
  { name: 'Reinforced Armor Plating', cost: 7500, summary: 'Heavy chest & shoulder plates · Stronger twin autocannons & bigger mag', deltas: '+18 DMG · +2.0 Rng · +8 Mag' },
  { name: 'Thermal Visor', cost: 17500, summary: 'Glowing thermal cockpit optics · Unlocks Hidden Detection + faster fire rate', grantsHidden: true, deltas: '+Hidden · +22 DMG · +2.5 Rng' },
  { name: 'Shoulder Rocket Pod', cost: 36000, summary: 'Mounted missile pod · Splash rockets + Flying enemy engagement', deltas: '+Rockets · +Air · +3.0 Rng' },
  { name: 'Dual Rotary Miniguns', cost: 72000, summary: 'Replaces twin autocannons with dual rotary miniguns for massive sustained DPS', deltas: '+Miniguns · +4.3 ROF · +50 Mag' },
  { name: 'Shoulder Rail-Laser Cannon', cost: 135000, summary: 'Heavy piercing shoulder rail-laser + faster rocket salvo cooldown', deltas: '+Rail-Laser · +Pierce 4 · +140 DMG' },
];

export const VANGUARD_MECH_BOTTOM_UPGRADES: UpgradeInfo[] = [];

export interface VanguardMechStats {
  damage: number;
  fireRate: number;
  range: number;
  maxAmmo: number;
  reloadTime: number;
  hiddenDetection: boolean;
  flyingDetection: boolean;
  hasMiniguns: boolean;
  hasRockets: boolean;
  rocketCount: number;
  rocketDamage: number;
  rocketSplash: number;
  rocketCooldown: number;
  hasRailLaser: boolean;
  railDamage: number;
  railPierce: number;
  railCooldown: number;
  branchLabel: string;
}

export function getVanguardMechStats(topTier: number, tier6 = false): VanguardMechStats {
  if (tier6) {
    return {
      damage: 78,
      fireRate: 11.2,
      range: 31.0,
      maxAmmo: 140,
      reloadTime: 1.8,
      hiddenDetection: true,
      flyingDetection: true,
      hasMiniguns: true,
      hasRockets: true,
      rocketCount: 4,
      rocketDamage: 340,
      rocketSplash: 3.8,
      rocketCooldown: 3.2,
      hasRailLaser: true,
      railDamage: 950,
      railPierce: 6,
      railCooldown: 4.0,
      branchLabel: 'APEX · Titan Overdrive',
    };
  }
  const t = Math.max(0, Math.min(5, topTier));
  const labels = [
    'Autocannon Frame',
    'Reinforced Plating',
    'Thermal Recon',
    'Rocket Support',
    'Rotary Vanguard',
    'Rail-Laser Titan',
  ];
  const damages = [34, 52, 74, 98, 56, 66];
  const rates = [4.2, 4.6, 5.1, 5.5, 9.2, 10.0];
  const ranges = [17.5, 19.5, 22.0, 25.0, 26.5, 29.0];
  const mags = [32, 40, 48, 56, 96, 115];
  const reloads = [1.85, 1.8, 1.75, 1.7, 2.1, 2.0];
  return {
    damage: damages[t],
    fireRate: rates[t],
    range: ranges[t],
    maxAmmo: mags[t],
    reloadTime: reloads[t],
    hiddenDetection: t >= 2,
    flyingDetection: t >= 3,
    hasMiniguns: t >= 4,
    hasRockets: t >= 3,
    rocketCount: t >= 5 ? 2 : 1,
    rocketDamage: t >= 5 ? 260 : t >= 4 ? 210 : 165,
    rocketSplash: t >= 5 ? 3.4 : 2.9,
    rocketCooldown: t >= 5 ? 4.2 : t >= 4 ? 4.8 : 5.5,
    hasRailLaser: t >= 5,
    railDamage: t >= 5 ? 520 : 0,
    railPierce: t >= 5 ? 4 : 0,
    railCooldown: 5.2,
    branchLabel: labels[t],
  };
}

// ---------- SCOUT (NEW Early-Game Tower · Linear 5-Level Fast Low-Cost Rifleman) ----------
export const SCOUT_TOP_UPGRADES: UpgradeInfo[] = [
  { name: 'Light Carbine', cost: 180, summary: 'Faster cyclic fire rate & +2 damage', deltas: '+2 DMG · +0.8 ROF' },
  { name: 'Binocular Sight', cost: 420, summary: 'Unlocks Hidden Detection & +2.0 range', grantsHidden: true, deltas: '+Hidden · +2.0 Rng' },
  { name: 'Quick-Reload Rig', cost: 950, summary: 'Bigger 28-round magazine & rapid reload', deltas: '+10 Mag · -0.35s Rld' },
  { name: 'Marksman Carbine', cost: 2100, summary: 'High-velocity rounds & Flying engagement', deltas: '+8 DMG · +Air' },
  { name: 'Vanguard Recon Scout', cost: 4500, summary: 'Apex early-game rapid carbine with strong sustained DPS', deltas: '+12 DMG · +1.5 ROF · +3.0 Rng' },
];

export const SCOUT_BOTTOM_UPGRADES: UpgradeInfo[] = [];

export interface ScoutStats {
  damage: number;
  fireRate: number;
  range: number;
  maxAmmo: number;
  reloadTime: number;
  hiddenDetection: boolean;
  flyingDetection: boolean;
  branchLabel: string;
}

export function getScoutStats(topTier: number): ScoutStats {
  const t = Math.max(0, Math.min(5, topTier));
  const damages = [5, 7, 10, 14, 22, 34];
  const rates = [3.2, 4.0, 4.6, 5.2, 6.2, 7.7];
  const ranges = [11.5, 12.5, 14.5, 15.5, 17.5, 20.5];
  const mags = [14, 18, 18, 28, 32, 40];
  const reloads = [1.45, 1.35, 1.25, 0.9, 0.85, 0.75];
  const labels = ['Scout', 'Light Carbine', 'Binocular Sight', 'Quick-Reload Rig', 'Marksman Carbine', 'Vanguard Recon Scout'];
  return {
    damage: damages[t],
    fireRate: rates[t],
    range: ranges[t],
    maxAmmo: mags[t],
    reloadTime: reloads[t],
    hiddenDetection: t >= 2,
    flyingDetection: t >= 4,
    branchLabel: labels[t],
  };
}

export function getDroneOperatorStats(topTier: number, bottomTier: number, tier6 = false): DroneOperatorStats {
  if (tier6) {
    return {
      damage: 42,
      fireRate: 6.2,
      range: 20.5,
      maxAmmo: 44,
      reloadTime: 1.05,
      hiddenDetection: true,
      flyingDetection: true,
      attackDroneCount: 1,
      fpvCount: 3,
      fpvCooldown: 4.4,
      fpvDamage: 560,
      fpvSplash: 4.8,
      hasGunship: true,
      gunshipKind: 'reaper',
      gunshipBulletDamage: 48,
      gunshipFireRate: 9.8,
      gunshipRocketCount: 2,
      gunshipRocketDamage: 245,
      gunshipRocketInterval: 2.6,
      thermalDroneCount: 3,
      hiddenAuraRadius: 19.5,
      dropInterval: 3.1,
      dropRadius: 3.8,
      dropPoolDps: 84,
      dropDuration: 6.0,
      burnDps: 56,
      burnDuration: 5.0,
      tagBonus: 0.25,
      branchLabel: 'APEX · Swarm-Lord Command',
    };
  }
  if (topTier >= 3) {
    const is5 = topTier >= 5;
    const is4 = topTier >= 4;
    return {
      damage: 19 + topTier * 5 + bottomTier * 4,
      fireRate: 3.8 + topTier * 0.45 + bottomTier * 0.3,
      range: 16.0 + topTier * 0.8 + bottomTier * 0.65,
      maxAmmo: 22 + bottomTier * 4 + (is5 ? 16 : is4 ? 10 : 4),
      reloadTime: Math.max(0.95, 1.55 - topTier * 0.08 - bottomTier * 0.14),
      hiddenDetection: false,
      flyingDetection: is4,
      attackDroneCount: 1,
      fpvCount: is5 ? 2 : is4 ? 2 : 1,
      fpvCooldown: is5 ? 4.6 : is4 ? 5.8 : 6.4,
      fpvDamage: is5 ? 520 : is4 ? 290 : 210,
      fpvSplash: is5 ? 4.5 : is4 ? 3.8 : 3.3,
      hasGunship: is4,
      gunshipKind: is5 ? 'reaper' : is4 ? 'quad' : 'none',
      gunshipBulletDamage: is5 ? 44 : 24,
      gunshipFireRate: is5 ? 9.2 : 6.0,
      gunshipRocketCount: is5 ? 2 : is4 ? 1 : 0,
      gunshipRocketDamage: is5 ? 225 : 115,
      gunshipRocketInterval: is5 ? 2.8 : 3.9,
      thermalDroneCount: 0,
      hiddenAuraRadius: 0,
      dropInterval: 99,
      dropRadius: 0,
      dropPoolDps: 0,
      dropDuration: 0,
      burnDps: 0,
      burnDuration: 0,
      tagBonus: 0,
      branchLabel: is5 ? 'Reaper Gunship' : is4 ? 'Hunter-Killer Swarm' : 'FPV Strike Drones',
    };
  }
  if (bottomTier >= 3) {
    const is5 = bottomTier >= 5;
    const is4 = bottomTier >= 4;
    return {
      damage: 17 + bottomTier * 4 + topTier * 4,
      fireRate: 3.4 + bottomTier * 0.35 + topTier * 0.35,
      range: 16.0 + bottomTier * 0.8 + topTier * 0.65,
      maxAmmo: 24 + bottomTier * 4 + topTier * 2,
      reloadTime: Math.max(0.95, 1.5 - bottomTier * 0.12 - topTier * 0.08),
      hiddenDetection: true,
      flyingDetection: true,
      attackDroneCount: 1,
      fpvCount: 0,
      fpvCooldown: 99,
      fpvDamage: 0,
      fpvSplash: 0,
      hasGunship: false,
      gunshipKind: 'none',
      gunshipBulletDamage: 0,
      gunshipFireRate: 0,
      gunshipRocketCount: 0,
      gunshipRocketDamage: 0,
      gunshipRocketInterval: 99,
      thermalDroneCount: is5 ? 3 : is4 ? 2 : 1,
      hiddenAuraRadius: is5 ? 18.5 : is4 ? 15.0 : 12.0,
      dropInterval: is5 ? 3.2 : is4 ? 4.0 : 4.8,
      dropRadius: is5 ? 3.6 : is4 ? 2.9 : 2.3,
      dropPoolDps: is5 ? 78 : is4 ? 44 : 24,
      dropDuration: is5 ? 5.8 : is4 ? 4.5 : 3.6,
      burnDps: is5 ? 54 : is4 ? 32 : 18,
      burnDuration: is5 ? 5.0 : is4 ? 4.0 : 3.0,
      tagBonus: is5 ? 0.25 : is4 ? 0.15 : 0,
      branchLabel: is5 ? 'Solaris Drone Swarm' : is4 ? 'Pyro-Swarm Drones' : 'Thermal Recon Drone',
    };
  }
  // Tiers 0–2: Base Micro-Drone stat upgrades ONLY
  return {
    damage: 14 + topTier * 5 + bottomTier * 3,
    fireRate: 3.1 + topTier * 0.6 + bottomTier * 0.3,
    range: 15.0 + topTier * 1.1 + bottomTier * 1.25,
    maxAmmo: 16 + bottomTier * 6 + topTier * 2,
    reloadTime: Math.max(0.95, 1.6 - topTier * 0.14 - bottomTier * 0.18),
    hiddenDetection: false,
    flyingDetection: false,
    attackDroneCount: 1,
    fpvCount: 0,
    fpvCooldown: 99,
    fpvDamage: 0,
    fpvSplash: 0,
    hasGunship: false,
    gunshipKind: 'none',
    gunshipBulletDamage: 0,
    gunshipFireRate: 0,
    gunshipRocketCount: 0,
    gunshipRocketDamage: 0,
    gunshipRocketInterval: 99,
    thermalDroneCount: 0,
    hiddenAuraRadius: 0,
    dropInterval: 99,
    dropRadius: 0,
    dropPoolDps: 0,
    dropDuration: 0,
    burnDps: 0,
    burnDuration: 0,
    tagBonus: 0,
    branchLabel: topTier > 0 || bottomTier > 0 ? 'Micro-Drone +' : 'Drone Operator',
  };
}

export interface SupplyTruckStats {
  range: number;
  reloadAuraBonus: number;
  fireRateAuraBonus: number;
  repairInterval: number;
  towerRepairAmount: number;
  unitRepairAmount: number;
  moraleBetrayalReduction: number; // 0..1 (1 = 100% immune)
  hpAuraBonus: number; // e.g. 0.2 = +20% Max HP
  dmgReductionAura: number; // e.g. 0.2 = 20% DR
  supplyCashPerWave: number;
  // Armed turret stats (Top 3+ / T6)
  hasMg: boolean;
  mgDamage: number;
  mgFireRate: number;
  mgMaxAmmo: number;
  mgReloadTime: number;
  dualMg: boolean;
  hasRockets: boolean;
  rocketDamage: number;
  rocketInterval: number;
  rocketCount: number;
  rocketSplash: number;
  hiddenDetection: boolean;
  flyingDetection: boolean;
  // Defense flares (Bottom 4+ / T6)
  hasFlares: boolean;
  flareRadius: number;
  flareInterval: number;
  flareBurnDps: number;
  branchLabel: string;
}

export function getSupplyTruckStats(topTier: number, bottomTier: number, tier6 = false): SupplyTruckStats {
  if (tier6) {
    return {
      range: 24.0,
      reloadAuraBonus: 0.35,
      fireRateAuraBonus: 0.35,
      repairInterval: 1.65,
      towerRepairAmount: 190,
      unitRepairAmount: 120,
      moraleBetrayalReduction: 1.0,
      hpAuraBonus: 0.3,
      dmgReductionAura: 0.22,
      supplyCashPerWave: 1400,
      hasMg: true,
      mgDamage: 48,
      mgFireRate: 9.5,
      mgMaxAmmo: 90,
      mgReloadTime: 1.5,
      dualMg: true,
      hasRockets: true,
      rocketDamage: 185,
      rocketInterval: 2.8,
      rocketCount: 4,
      rocketSplash: 4.8,
      hiddenDetection: true,
      flyingDetection: true,
      hasFlares: true,
      flareRadius: 8.5,
      flareInterval: 5.5,
      flareBurnDps: 45,
      branchLabel: 'Vanguard Dreadnought (T6)',
    };
  }
  if (topTier >= 3) {
    const is5 = topTier === 5;
    const is4 = topTier >= 4;
    return {
      range: is5 ? 20.0 : is4 ? 17.5 : 15.8,
      reloadAuraBonus: is5 ? 0.35 : is4 ? 0.25 : 0.2,
      fireRateAuraBonus: is5 ? 0.35 : 0,
      repairInterval: is5 ? 2.6 : 3.1,
      towerRepairAmount: is5 ? 85 : is4 ? 62 : 48,
      unitRepairAmount: is5 ? 55 : is4 ? 42 : 34,
      moraleBetrayalReduction: 0.42,
      hpAuraBonus: 0,
      dmgReductionAura: 0,
      supplyCashPerWave: 0,
      hasMg: true,
      mgDamage: is5 ? 42 : is4 ? 28 : 19,
      mgFireRate: is5 ? 8.8 : is4 ? 6.5 : 5.2,
      mgMaxAmmo: is5 ? 80 : is4 ? 50 : 36,
      mgReloadTime: is5 ? 1.65 : is4 ? 1.9 : 2.1,
      dualMg: is5,
      hasRockets: is4,
      rocketDamage: is5 ? 155 : 95,
      rocketInterval: is5 ? 3.2 : 4.8,
      rocketCount: is5 ? 3 : 1,
      rocketSplash: is5 ? 4.4 : 3.6,
      hiddenDetection: is5,
      flyingDetection: is4,
      hasFlares: false,
      flareRadius: 0,
      flareInterval: 99,
      flareBurnDps: 0,
      branchLabel: is5 ? 'Mobile Fortress' : is4 ? 'Rocket Support Truck' : 'Armed Convoy',
    };
  }
  if (bottomTier >= 3) {
    const is5 = bottomTier === 5;
    const is4 = bottomTier >= 4;
    return {
      range: is5 ? 23.0 : is4 ? 18.8 : 16.5,
      reloadAuraBonus: is5 ? 0.28 : is4 ? 0.22 : 0.18,
      fireRateAuraBonus: 0,
      repairInterval: is5 ? 1.7 : is4 ? 2.1 : 2.4,
      towerRepairAmount: is5 ? 180 : is4 ? 115 : 85,
      unitRepairAmount: is5 ? 110 : is4 ? 72 : 55,
      moraleBetrayalReduction: is5 ? 1.0 : is4 ? 0.85 : 0.75,
      hpAuraBonus: is5 ? 0.3 : is4 ? 0.2 : 0,
      dmgReductionAura: is5 ? 0.2 : 0,
      supplyCashPerWave: is5 ? 1100 : is4 ? 650 : 350,
      hasMg: false,
      mgDamage: 0,
      mgFireRate: 0,
      mgMaxAmmo: 0,
      mgReloadTime: 0,
      dualMg: false,
      hasRockets: false,
      rocketDamage: 0,
      rocketInterval: 99,
      rocketCount: 0,
      rocketSplash: 0,
      hiddenDetection: false,
      flyingDetection: false,
      hasFlares: is4,
      flareRadius: is5 ? 8.2 : 7.0,
      flareInterval: is5 ? 5.8 : 7.2,
      flareBurnDps: is5 ? 42 : 28,
      branchLabel: is5 ? 'Grand Command Convoy' : is4 ? 'Hazard Convoy' : 'Tactical Logistics',
    };
  }
  // Base Tiers 0–2: pure aura & support upgrades ONLY
  return {
    range: 13.5 + topTier * 1.1 + bottomTier * 1.0,
    reloadAuraBonus: 0.1 + topTier * 0.04 + bottomTier * 0.025,
    fireRateAuraBonus: 0,
    repairInterval: Math.max(2.9, 4.2 - topTier * 0.25 - bottomTier * 0.45),
    towerRepairAmount: 28 + topTier * 8 + bottomTier * 12,
    unitRepairAmount: 22 + topTier * 5 + bottomTier * 10,
    moraleBetrayalReduction: 0.25 + bottomTier * 0.1,
    hpAuraBonus: 0,
    dmgReductionAura: 0,
    supplyCashPerWave: 0,
    hasMg: false,
    mgDamage: 0,
    mgFireRate: 0,
    mgMaxAmmo: 0,
    mgReloadTime: 0,
    dualMg: false,
    hasRockets: false,
    rocketDamage: 0,
    rocketInterval: 99,
    rocketCount: 0,
    rocketSplash: 0,
    hiddenDetection: false,
    flyingDetection: false,
    hasFlares: false,
    flareRadius: 0,
    flareInterval: 99,
    flareBurnDps: 0,
    branchLabel: topTier > 0 || bottomTier > 0 ? 'Supply Truck +' : 'Supply Truck',
  };
}

export interface GunslingerStats {
  damage: number;
  fireRate: number;
  range: number;
  maxAmmo: number;
  reloadTime: number;
  weaponMode: 'revolver' | 'bounty' | 'shotgun' | 'dual' | 'antique_rifle' | 'apex';
  activeChoice: GunslingerWeaponChoice;
  hiddenDetection: boolean;
  flyingDetection: boolean;
  // Top path Bounty Hunter
  isBountyHunter: boolean;
  highNoonMult: number;
  bountyCash: number;
  markBonus: number;
  markCooldown: number;
  markDuration: number;
  // Bottom path Frontier Arsenal
  pelletCount: number;
  spread: number;
  branchLabel: string;
}

export function getGunslingerUnlockedWeapons(
  top: number,
  _bottom: number,
  tier6 = false
): GunslingerWeaponChoice[] {
  // All 3 core weapons unlocked immediately at Level 0; Bounty revolver unlocks at Level 3
  if (tier6) return ['bounty', 'shotgun', 'dual', 'antique_rifle'];
  if (top >= 3) return ['bounty', 'shotgun', 'dual', 'antique_rifle'];
  return ['shotgun', 'dual', 'antique_rifle'];
}

export function getGunslingerStats(
  top: number,
  bottom: number,
  tier6 = false,
  weaponOverride?: GunslingerWeaponChoice | null
): GunslingerStats {
  const unlocked = getGunslingerUnlockedWeapons(top, bottom, tier6);
  const chosen: GunslingerWeaponChoice =
    weaponOverride && unlocked.includes(weaponOverride)
      ? weaponOverride
      : unlocked[0];

  if (tier6) {
    const shared = {
      hiddenDetection: true,
      flyingDetection: true,
      isBountyHunter: true,
      highNoonMult: 3.8,
      bountyCash: 55,
      markBonus: 0.5,
      markCooldown: 3.4,
      markDuration: 8.5,
    };
    if (chosen === 'shotgun') {
      return {
        ...shared,
        damage: 105,
        fireRate: 2.3,
        range: 20.5,
        maxAmmo: 2,
        reloadTime: 0.92,
        weaponMode: 'shotgun',
        activeChoice: 'shotgun',
        pelletCount: 7,
        spread: 1.25,
        branchLabel: 'APEX · Double-Barrel Shotgun',
      };
    }
    if (chosen === 'dual') {
      return {
        ...shared,
        damage: 135,
        fireRate: 7.4,
        range: 28.5,
        maxAmmo: 12,
        reloadTime: 1.02,
        weaponMode: 'dual',
        activeChoice: 'dual',
        pelletCount: 1,
        spread: 0,
        branchLabel: 'APEX · Dual Revolvers',
      };
    }
    if (chosen === 'antique_rifle') {
      return {
        ...shared,
        damage: 1680,
        fireRate: 1.22,
        range: 44.0,
        maxAmmo: 5,
        reloadTime: 1.38,
        weaponMode: 'antique_rifle',
        activeChoice: 'antique_rifle',
        pelletCount: 1,
        spread: 0,
        branchLabel: 'APEX · Antique Sniper',
      };
    }
    return {
      ...shared,
      damage: 165,
      fireRate: 5.8,
      range: 38.0,
      maxAmmo: 12,
      reloadTime: 1.05,
      weaponMode: 'apex',
      activeChoice: 'bounty',
      pelletCount: 1,
      spread: 0,
      branchLabel: 'APEX · Legend of the West',
    };
  }

  // Top Path Tiers 3–5: Bounty Hunter (honors manual weapon swap between bounty, shotgun, dual, antique_rifle)
  if (top >= 3 && chosen === 'bounty') {
    const baseDmg = [34, 46, 56, 78, 108, 138][top];
    const baseRof = [1.35, 1.45, 1.85, 2.05, 2.55, 4.4][top];
    const baseRange = [16.5, 18.5, 19.5, 21.5, 23.0, 25.0][top];
    const baseReload = [1.85, 1.8, 1.45, 1.35, 1.15, 0.95][top];
    return {
      damage: baseDmg + bottom * 10,
      fireRate: baseRof + bottom * 0.14,
      range: baseRange + bottom * 1.4,
      maxAmmo: 6,
      reloadTime: Math.max(0.75, baseReload - bottom * 0.14),
      weaponMode: 'bounty',
      activeChoice: 'bounty',
      hiddenDetection: top >= 5,
      flyingDetection: true,
      isBountyHunter: true,
      highNoonMult: top >= 5 ? 3.4 : top >= 4 ? 2.8 : 2.4,
      bountyCash: top >= 5 ? 40 : top >= 4 ? 25 : 15,
      markBonus: top >= 5 ? 0.5 : top >= 4 ? 0.35 : 0.25,
      markCooldown: top >= 5 ? 4.2 : top >= 4 ? 5.5 : 7.0,
      markDuration: top >= 5 ? 7.5 : top >= 4 ? 6.5 : 6.0,
      pelletCount: 1,
      spread: 0,
      branchLabel: top >= 5 ? 'Grand Bounty Hunter' : top >= 4 ? 'Outlaw Marshal' : 'Bounty Hunter',
    };
  }

  // Bottom Path Tiers 3–5: Frontier Arsenal (supports manual switching)
  if (bottom >= 3) {
    if (chosen === 'shotgun') {
      const t5Bonus = bottom >= 5 ? 12 : 0;
      return {
        damage: 42 + top * 8 + t5Bonus,
        fireRate: 1.55 + top * 0.12 + (bottom >= 5 ? 0.18 : 0),
        range: 13.5 + top * 1.2 + (bottom >= 5 ? 1.5 : 0),
        maxAmmo: 2,
        reloadTime: Math.max(0.95, 1.65 - top * 0.14 - (bottom >= 5 ? 0.14 : 0)),
        weaponMode: 'shotgun',
        activeChoice: 'shotgun',
        hiddenDetection: false,
        flyingDetection: true,
        isBountyHunter: false,
        highNoonMult: 1,
        bountyCash: 0,
        markBonus: 0,
        markCooldown: 99,
        markDuration: 0,
        pelletCount: 7,
        spread: 1.35,
        branchLabel: 'Double-Barrel Shotgun',
      };
    }
    if (chosen === 'dual') {
      const t5Bonus = bottom >= 5 ? 16 : 0;
      return {
        damage: 64 + top * 10 + t5Bonus,
        fireRate: 4.8 + top * 0.45 + (bottom >= 5 ? 0.55 : 0),
        range: 19.5 + top * 1.5 + (bottom >= 5 ? 2.0 : 0),
        maxAmmo: 12,
        reloadTime: Math.max(1.05, 1.95 - top * 0.16 - (bottom >= 5 ? 0.15 : 0)),
        weaponMode: 'dual',
        activeChoice: 'dual',
        hiddenDetection: false,
        flyingDetection: true,
        isBountyHunter: false,
        highNoonMult: 1,
        bountyCash: 0,
        markBonus: 0,
        markCooldown: 99,
        markDuration: 0,
        pelletCount: 1,
        spread: 0,
        branchLabel: 'Dual Revolvers',
      };
    }
    if (chosen === 'antique_rifle') {
      return {
        damage: 940 + top * 120,
        fireRate: 0.92 + top * 0.08,
        range: 36.0 + top * 2.5,
        maxAmmo: 5,
        reloadTime: Math.max(1.5, 2.35 - top * 0.16),
        weaponMode: 'antique_rifle',
        activeChoice: 'antique_rifle',
        hiddenDetection: true,
        flyingDetection: true,
        isBountyHunter: false,
        highNoonMult: 1,
        bountyCash: 0,
        markBonus: 0,
        markCooldown: 99,
        markDuration: 0,
        pelletCount: 1,
        spread: 0,
        branchLabel: 'Antique Bolt-Action',
      };
    }
    // Switching back to upgraded Revolver at 0-3 or 0-4
    const dmgByTop = [34, 46, 58];
    const rofByTop = [1.35, 1.45, 1.85];
    return {
      damage: dmgByTop[top] + 2 * 7,
      fireRate: rofByTop[top] + 2 * 0.08,
      range: 19.6 + top * 0.9,
      maxAmmo: 6,
      reloadTime: Math.max(0.95, 1.25 - top * 0.12),
      weaponMode: 'revolver',
      activeChoice: 'revolver',
      hiddenDetection: false,
      flyingDetection: true,
      isBountyHunter: false,
      highNoonMult: 1,
      bountyCash: 0,
      markBonus: 0,
      markCooldown: 99,
      markDuration: 0,
      pelletCount: 1,
      spread: 0,
      branchLabel: 'Revolver (Sidearm)',
    };
  }

  // Base & Tiers 0–5: Direct 3-Weapon Swap (Bounty cash stays locked until Level 3!)
  if (chosen === 'shotgun') {
    const scale = 1 + top * 0.24;
    return {
      damage: Math.round(30 * scale),
      fireRate: 1.35 + top * 0.14,
      range: 13.5 + top * 1.1,
      maxAmmo: 2,
      reloadTime: Math.max(0.9, 1.65 - top * 0.12),
      weaponMode: 'shotgun',
      activeChoice: 'shotgun',
      hiddenDetection: top >= 5,
      flyingDetection: true,
      isBountyHunter: top >= 3,
      highNoonMult: 1,
      bountyCash: top >= 3 ? (top >= 5 ? 20 : top >= 4 ? 13 : 8) : 0, // 50% efficiency
      markBonus: top >= 3 ? 0.25 : 0,
      markCooldown: 7.0,
      markDuration: 6.0,
      pelletCount: 7,
      spread: 1.35,
      branchLabel: 'Double-Barrel Shotgun',
    };
  }
  if (chosen === 'dual') {
    const scale = 1 + top * 0.24;
    return {
      damage: Math.round(28 * scale),
      fireRate: 4.1 + top * 0.35,
      range: 18.5 + top * 1.4,
      maxAmmo: 12,
      reloadTime: Math.max(1.0, 1.9 - top * 0.15),
      weaponMode: 'dual',
      activeChoice: 'dual',
      hiddenDetection: top >= 5,
      flyingDetection: true,
      isBountyHunter: top >= 3,
      highNoonMult: 1,
      bountyCash: top >= 3 ? (top >= 5 ? 20 : top >= 4 ? 13 : 8) : 0,
      markBonus: top >= 3 ? 0.25 : 0,
      markCooldown: 7.0,
      markDuration: 6.0,
      pelletCount: 1,
      spread: 0,
      branchLabel: 'Dual Revolvers',
    };
  }
  if (chosen === 'antique_rifle') {
    const scale = 1 + top * 0.32;
    return {
      damage: Math.round(210 * scale),
      fireRate: 0.78 + top * 0.08,
      range: 31.0 + top * 2.2,
      maxAmmo: 5,
      reloadTime: Math.max(1.35, 2.3 - top * 0.15),
      weaponMode: 'antique_rifle',
      activeChoice: 'antique_rifle',
      hiddenDetection: true,
      flyingDetection: true,
      isBountyHunter: top >= 3,
      highNoonMult: 1,
      bountyCash: top >= 3 ? (top >= 5 ? 20 : top >= 4 ? 13 : 8) : 0,
      markBonus: top >= 3 ? 0.25 : 0,
      markCooldown: 7.0,
      markDuration: 6.0,
      pelletCount: 1,
      spread: 0,
      branchLabel: 'Antique Bolt-Action',
    };
  }
  // Fallback (Revolver)
  const dmgByTop = [34, 46, 58];
  const rofByTop = [1.35, 1.45, 1.85];
  const rangeByBottom = [16.5, 18.2, 19.6];
  const reloadByBottom = [1.85, 1.55, 1.25];
  return {
    damage: dmgByTop[Math.min(2, top)] + bottom * 7,
    fireRate: rofByTop[Math.min(2, top)] + bottom * 0.08,
    range: rangeByBottom[Math.min(2, bottom)] + top * 0.9,
    maxAmmo: 6,
    reloadTime: Math.max(0.95, reloadByBottom[Math.min(2, bottom)] - top * 0.12),
    weaponMode: 'revolver',
    activeChoice: 'revolver',
    hiddenDetection: false,
    flyingDetection: true,
    isBountyHunter: false,
    highNoonMult: 1,
    bountyCash: 0,
    markBonus: 0,
    markCooldown: 99,
    markDuration: 0,
    pelletCount: 1,
    spread: 0,
    branchLabel: 'Gunslinger',
  };
}

export interface EngineerStats {
  damage: number;
  fireRate: number;
  range: number;
  maxAmmo: number;
  reloadTime: number;
  isSmg: boolean;
  hiddenDetection: boolean;
  flyingDetection: boolean;
  maxSentries: number;
  sentryInterval: number;
  sentryDamage: number;
  sentryFireRate: number;
  sentryRange: number;
  sentryMaxAmmo: number;
  sentryReloadTime: number;
  sentryHasRockets: boolean;
  sentryRocketChance: number;
  sentryRocketDamage: number;
  sentryRocketSplash: number;
  sentryHidden: boolean;
  sentryDualBarrels: boolean;
  hasRepairDrone: boolean;
  healRadius: number;
  healPerSec: number;
  hasThermite: boolean;
  thermiteCooldown: number;
  thermiteClusterCount: number;
  thermitePoolRadius: number;
  thermitePoolDuration: number;
  thermitePoolDps: number;
  thermiteBurnDps: number;
  thermiteBurnDuration: number;
  reloadAuraRadius: number;
  reloadAuraBonus: number;
  branchLabel: string;
}

export function getEngineerStats(top: number, bottom: number, tier6 = false): EngineerStats {
  if (tier6) {
    return {
      damage: 48,
      fireRate: 8.8,
      range: 17.5,
      maxAmmo: 48,
      reloadTime: 1.0,
      isSmg: true,
      hiddenDetection: true,
      flyingDetection: true,
      maxSentries: 3,
      sentryInterval: 7.0,
      sentryDamage: 42,
      sentryFireRate: 8.6,
      sentryRange: 17.0,
      sentryMaxAmmo: 48,
      sentryReloadTime: 1.2,
      sentryHasRockets: true,
      sentryRocketChance: 0.36,
      sentryRocketDamage: 145,
      sentryRocketSplash: 4.1,
      sentryHidden: true,
      sentryDualBarrels: true,
      hasRepairDrone: true,
      healRadius: 18.0,
      healPerSec: 75,
      hasThermite: true,
      thermiteCooldown: 3.8,
      thermiteClusterCount: 4,
      thermitePoolRadius: 3.7,
      thermitePoolDuration: 7.4,
      thermitePoolDps: 88,
      thermiteBurnDps: 98,
      thermiteBurnDuration: 5.8,
      reloadAuraRadius: 16.5,
      reloadAuraBonus: 0.2,
      branchLabel: 'APEX · Apex Robotics',
    };
  }
  // Top Path Tiers 3–5: SMG swap + automated Sentry & Rocket Turrets
  if (top >= 3) {
    const smgDmg = [0, 0, 0, 14, 19, 26];
    const smgRate = [0, 0, 0, 5.6, 6.4, 7.2];
    const smgRange = [0, 0, 0, 11.2, 12.0, 12.8];
    const smgMag = [0, 0, 0, 28, 32, 36];
    const sentryMax = [0, 0, 0, 1, 2, 3];
    const sentryInterval = [0, 0, 0, 11.0, 9.8, 8.8];
    const sentryDmg = [0, 0, 0, 16, 22, 30];
    const sentryRate = [0, 0, 0, 4.6, 5.6, 7.2];
    const sentryRange = [0, 0, 0, 11.5, 12.6, 14.2];
    const sentryMag = [0, 0, 0, 24, 30, 40];
    const sentryReload = [0, 0, 0, 1.8, 1.65, 1.45];
    return {
      damage: smgDmg[top] + bottom * 4,
      fireRate: smgRate[top] + bottom * 0.35,
      range: smgRange[top] + bottom * 0.6,
      maxAmmo: smgMag[top],
      reloadTime: Math.max(1.1, 1.55 - bottom * 0.1),
      isSmg: true,
      hiddenDetection: top >= 5,
      flyingDetection: true,
      maxSentries: sentryMax[top],
      sentryInterval: sentryInterval[top],
      sentryDamage: sentryDmg[top] + bottom * 3,
      sentryFireRate: sentryRate[top],
      sentryRange: sentryRange[top],
      sentryMaxAmmo: sentryMag[top],
      sentryReloadTime: sentryReload[top],
      sentryHasRockets: top >= 4,
      sentryRocketChance: top >= 5 ? 0.3 : top >= 4 ? 0.2 : 0,
      sentryRocketDamage: top >= 5 ? 115 : top >= 4 ? 68 : 0,
      sentryRocketSplash: top >= 5 ? 3.7 : top >= 4 ? 3.0 : 0,
      sentryHidden: top >= 5,
      sentryDualBarrels: top >= 5,
      hasRepairDrone: false,
      healRadius: 0,
      healPerSec: 0,
      hasThermite: false,
      thermiteCooldown: 99,
      thermiteClusterCount: 0,
      thermitePoolRadius: 0,
      thermitePoolDuration: 0,
      thermitePoolDps: 0,
      thermiteBurnDps: 0,
      thermiteBurnDuration: 0,
      reloadAuraRadius: 0,
      reloadAuraBonus: 0,
      branchLabel: top >= 5 ? 'Defense Network' : top >= 4 ? 'Rocket Sentry' : 'Sentry Engineer',
    };
  }

  // Bottom Path Tiers 3–5: Field Repair Drone + Thermite Fire Pools + Reload Speed Aura
  if (bottom >= 3) {
    const pDmg = [0, 0, 0, 26, 34, 44];
    const pRate = [0, 0, 0, 2.7, 3.0, 3.4];
    const pRange = [0, 0, 0, 11.2, 12.2, 13.8];
    const pMag = [0, 0, 0, 14, 16, 18];
    const healRadius = [0, 0, 0, 11.8, 13.5, 16.5];
    const healPerSec = [0, 0, 0, 24, 38, 58];
    const thermCd = [0, 0, 0, 8.2, 6.0, 4.6];
    const cluster = [0, 0, 0, 1, 1, 3];
    const poolRadius = [0, 0, 0, 2.6, 3.0, 3.3];
    const poolDur = [0, 0, 0, 5.5, 6.2, 7.0];
    const poolDps = [0, 0, 0, 28, 44, 66];
    const burnDps = [0, 0, 0, 30, 48, 72];
    const burnDur = [0, 0, 0, 3.6, 4.4, 5.2];
    return {
      damage: pDmg[bottom] + top * 5,
      fireRate: pRate[bottom] + top * 0.25,
      range: pRange[bottom] + top * 0.6,
      maxAmmo: pMag[bottom] + top * 2,
      reloadTime: Math.max(1.0, 1.35 - top * 0.08),
      isSmg: false,
      hiddenDetection: false,
      flyingDetection: true,
      maxSentries: 0,
      sentryInterval: 99,
      sentryDamage: 0,
      sentryFireRate: 0,
      sentryRange: 0,
      sentryMaxAmmo: 0,
      sentryReloadTime: 0,
      sentryHasRockets: false,
      sentryRocketChance: 0,
      sentryRocketDamage: 0,
      sentryRocketSplash: 0,
      sentryHidden: false,
      sentryDualBarrels: false,
      hasRepairDrone: false,
      healRadius: 0,
      healPerSec: 0,
      hasThermite: true,
      thermiteCooldown: thermCd[bottom],
      thermiteClusterCount: cluster[bottom],
      thermitePoolRadius: poolRadius[bottom],
      thermitePoolDuration: poolDur[bottom],
      thermitePoolDps: poolDps[bottom],
      thermiteBurnDps: burnDps[bottom],
      thermiteBurnDuration: burnDur[bottom],
      reloadAuraRadius: bottom >= 5 ? 14.0 : 12.0,
      reloadAuraBonus: bottom >= 5 ? 0.2 : bottom >= 4 ? 0.1 : 0,
      branchLabel: bottom >= 5 ? 'Master Engineer' : bottom >= 4 ? 'Sapper Support' : 'Combat Mechanic',
    };
  }

  // Base & Tiers 1–2 on BOTH paths: pistol stat upgrades only (no sentries, no rockets, no fire)
  const baseDmg = [15, 20, 26];
  const baseRate = [2.2, 2.55, 2.9];
  const baseRange = [9.5, 10.2, 11.0];
  const baseMag = [10, 12, 15];
  const baseReload = [1.48, 1.38, 1.25];
  return {
    damage: baseDmg[top] + bottom * 4,
    fireRate: baseRate[top] + bottom * 0.22,
    range: baseRange[top] + bottom * 0.55,
    maxAmmo: baseMag[top] + bottom * 2,
    reloadTime: Math.max(0.95, baseReload[top] - bottom * 0.12),
    isSmg: false,
    hiddenDetection: false,
    flyingDetection: true,
    maxSentries: 0,
    sentryInterval: 99,
    sentryDamage: 0,
    sentryFireRate: 0,
    sentryRange: 0,
    sentryMaxAmmo: 0,
    sentryReloadTime: 0,
    sentryHasRockets: false,
    sentryRocketChance: 0,
    sentryRocketDamage: 0,
    sentryRocketSplash: 0,
    sentryHidden: false,
    sentryDualBarrels: false,
    hasRepairDrone: false,
    healRadius: 0,
    healPerSec: 0,
    hasThermite: false,
    thermiteCooldown: 99,
    thermiteClusterCount: 0,
    thermitePoolRadius: 0,
    thermitePoolDuration: 0,
    thermitePoolDps: 0,
    thermiteBurnDps: 0,
    thermiteBurnDuration: 0,
    reloadAuraRadius: 0,
    reloadAuraBonus: 0,
    branchLabel: 'Engineer',
  };
}

export interface ReconSniperStats {
  damage: number;
  fireRate: number;
  range: number;
  maxAmmo: number;
  reloadTime: number;
  hiddenDetection: boolean;
  flyingDetection: boolean;
  pierceCount: number;
  armorPiercing: boolean;
  revealDuration: number;
  tagBonus: number;
  isAutoSniper: boolean;
  isAntiMateriel: boolean;
  hasNvg: boolean;
  revealAbilityKind: 'none' | 'flare' | 'radar';
  revealAbilityDuration: number;
  revealAbilityCooldown: number;
  revealAbilityRadius: number;
  branchLabel: string;
}

export function getReconSniperStats(top: number, bottom: number, tier6 = false): ReconSniperStats {
  const base: ReconSniperStats = {
    damage: 0, fireRate: 0.55, range: 22.5, maxAmmo: 5, reloadTime: 2.4, hiddenDetection: true,
    flyingDetection: true, pierceCount: 0, armorPiercing: false, revealDuration: 0, tagBonus: 0,
    isAutoSniper: false, isAntiMateriel: false, hasNvg: false, revealAbilityKind: 'none',
    revealAbilityDuration: 0, revealAbilityCooldown: 0, revealAbilityRadius: 0, branchLabel: 'Recon Sniper',
  };
  if (tier6) {
    return {
      damage: 1180,
      fireRate: 1.25,
      range: 39.0,
      maxAmmo: 8,
      reloadTime: 1.55,
      hiddenDetection: true,
      flyingDetection: true,
      pierceCount: 5,
      armorPiercing: true,
      revealDuration: 10.0,
      tagBonus: 0.45,
      isAutoSniper: false,
      isAntiMateriel: true,
      hasNvg: true,
      revealAbilityKind: 'radar',
      revealAbilityDuration: 30,
      revealAbilityCooldown: 40,
      revealAbilityRadius: 39.0,
      branchLabel: 'APEX · Ghost Marksman',
    };
  }
  // Path A: Contract Killer, one slow and very heavy suppressed shot
  if (top >= 3) {
    const i = Math.min(2, top - 3);
    return {
      ...base,
      damage: [900, 1800, 3400][i], fireRate: 0.25, range: [30, 33, 36][i], reloadTime: [2.3, 2.15, 2.0][i],
      armorPiercing: true, isAntiMateriel: true, hasNvg: top >= 5, branchLabel: 'Contract Killer',
    };
  }
  // Path B: Spotter, semi-auto DMR plus a support aura (see getSpotterAuraRadius)
  if (bottom >= 3) {
    const i = Math.min(2, bottom - 3);
    return {
      ...base,
      damage: [72, 98, 134][i], fireRate: [1.65, 1.82, 2.0][i], range: [20, 22, 24][i], maxAmmo: [10, 12, 16][i],
      reloadTime: [1.75, 1.65, 1.5][i], revealDuration: [5, 7, 9][i], tagBonus: [0.2, 0.28, 0.38][i],
      isAutoSniper: true, branchLabel: 'Spotter',
    };
  }
  // Levels 0-2: bolt action with innate Hidden detection
  const i = Math.max(0, Math.min(2, Math.max(top, bottom)));
  return {
    ...base,
    damage: [95, 130, 175][i], fireRate: [0.55, 0.58, 0.62][i], range: [22.5, 24, 25.5][i], reloadTime: [2.4, 2.2, 2.0][i],
  };
}

export interface RangerStats {
  damage: number;
  fireRate: number; // shots per sec
  range: number;
  maxAmmo: number;
  reloadTime: number;
  hiddenDetection: boolean;
  flyingDetection: boolean;
  rocketChance: number;
  rocketDamage: number;
  rocketSplash: number;
  burnDps: number;
  burnDuration: number;
  hasDmrRounds?: boolean;
  dmrDamage?: number;
  branchLabel: string;
}

export function getRangerStats(top: number, bottom: number, tier6 = false): RangerStats {
  if (tier6) {
    return {
      damage: 88,
      fireRate: 14.0,
      range: 22.5,
      maxAmmo: 180,
      reloadTime: 1.35,
      hiddenDetection: true,
      flyingDetection: true,
      rocketChance: 0.3,
      rocketDamage: 165,
      rocketSplash: 4.2,
      burnDps: 0,
      burnDuration: 0,
      hasDmrRounds: true,
      dmrDamage: 380,
      branchLabel: 'APEX · Vanguard Commando',
    };
  }
  const base: RangerStats = {
    damage: 18, fireRate: 2.4, range: 10.5, maxAmmo: 16, reloadTime: 1.5, hiddenDetection: false,
    flyingDetection: true, rocketChance: 0, rocketDamage: 0, rocketSplash: 0, burnDps: 0, burnDuration: 0,
    branchLabel: 'Rifleman',
  };
  // Path A: DMR Marksman
  if (top >= 3) {
    const i = Math.min(2, top - 3);
    return {
      ...base,
      damage: [108, 185, 320][i], fireRate: [1.65, 1.45, 1.35][i], range: [15.8, 17.5, 19.8][i],
      maxAmmo: [8, 6, 5][i], reloadTime: [1.65, 1.8, 1.7][i], hiddenDetection: true, branchLabel: 'DMR Marksman',
    };
  }
  // Path B: Machine Gunner
  if (bottom >= 3) {
    const i = Math.min(2, bottom - 3);
    return {
      ...base,
      damage: [38, 52, 72][i], fireRate: [8.5, 11, 14][i], range: [12.8, 13.6, 14.5][i],
      maxAmmo: [100, 150, 200][i], reloadTime: [1.8, 1.95, 1.9][i], branchLabel: 'Machine Gunner',
    };
  }
  const i = Math.max(0, Math.min(2, Math.max(top, bottom)));
  return {
    ...base,
    damage: [18, 24, 32][i], fireRate: [2.4, 3.0, 3.6][i], range: [10.5, 11.5, 12.5][i],
    maxAmmo: [16, 24, 30][i], reloadTime: [1.5, 1.5, 1.55][i],
  };
}

export interface GunboatStats {
  damage: number;
  fireRate: number;
  range: number;
  maxAmmo: number;
  reloadTime: number;
  rocketChance: number;
  rocketDamage: number;
  rocketSplash: number;
  rocketSalvo: number;
  isGreekFire: boolean;
  burnDps: number;
  burnDuration: number;
  hiddenDetection: boolean;
  flyingDetection: boolean;
  hasDualWeapons?: boolean;
  branchLabel: string;
}

export function getGunboatStats(top: number, _bottom: number, _tier6 = false): GunboatStats {
  // Linear waterway patrol vessel — Greek Fire and Hidden Detection removed per Master Rework

  // Tiers 0–2 on BOTH paths keep the base machine-gun bullet attack (NO rockets, NO fire AoE)
  const dmgTable = [22, 27, 34, 42, 54, 70];
  const rateTable = [3.6, 4.8, 5.8, 7.2, 8.8, 10.6];
  const rangeTable = [12.5, 13.6, 14.8, 16.0, 17.5, 19.2];
  const magTable = [28, 36, 46, 60, 78, 105];
  const rChance = [0, 0, 0, 0.28, 0.36, 0.44];
  const rDmg = [0, 0, 0, 95, 140, 210];
  const rSplash = [0, 0, 0, 3.8, 4.4, 5.2];
  const rSalvo = [0, 0, 0, 1, 2, 3];
  const lvl = Math.max(0, Math.min(5, top));
  return {
    damage: dmgTable[lvl],
    fireRate: rateTable[lvl],
    range: rangeTable[lvl],
    maxAmmo: magTable[lvl],
    reloadTime: 1.9,
    rocketChance: rChance[lvl],
    rocketDamage: rDmg[lvl],
    rocketSplash: rSplash[lvl],
    rocketSalvo: rSalvo[lvl],
    isGreekFire: false,
    burnDps: 0,
    burnDuration: 0,
    hiddenDetection: false,
    flyingDetection: true,
    branchLabel: lvl >= 3 ? 'Assault Craft' : 'Patrol Boat',
  };
}

export interface BarracksUnitSlotConfig {
  id: string;
  label: string;
  unitType: UnitType;
  interval: number;
  maxAlive: number;
  accent: 'emerald' | 'sky' | 'amber' | 'rose' | 'violet';
  traits: string[];
}

export interface BarracksConfig {
  spawnInterval: number;
  squadUnitType: UnitType;
  squadCount: number;
  maxSquadAlive: number;
  hasRailtroopers: boolean;
  railInterval: number;
  railCount: number;
  maxRailAlive: number;
  hasQuadRocket: boolean;
  quadInterval: number;
  hasShielder: boolean;
  shieldInterval: number;
  hasFlamethrower: boolean;
  flameInterval: number;
  hiddenDetection: boolean;
  flyingDetection: boolean;
  branchLabel: string;
  slots: BarracksUnitSlotConfig[];
}

export function getBarracksConfig(top: number, _bottom = 0, tier6 = false): BarracksConfig {
  const lvl = tier6 ? 8 : Math.max(0, Math.min(8, top));
  const smgUnit: UnitType = lvl >= 1 ? 'rusher' : 'gangster';
  const smgLabel = lvl >= 1 ? 'Rusher (Dual SMG)' : 'Gangster (MAC-10)';
  const smgInterval = tier6 ? 14.0 : 20.0;
  const slots: BarracksUnitSlotConfig[] = [
    {
      id: 'smg',
      label: smgLabel,
      unitType: smgUnit,
      interval: smgInterval,
      maxAlive: tier6 ? 3 : 2,
      accent: 'emerald',
      traits: ['Hidden', 'Ground'],
    },
  ];
  if (lvl >= 2) {
    slots.push({
      id: 'sniper',
      label: lvl >= 4 ? 'Barrett Ranger' : 'CheyTac Ranger',
      unitType: lvl >= 4 ? 'barrett_ranger' : 'cheytac_ranger',
      interval: tier6 ? 19.0 : lvl >= 4 ? 26.0 : 28.0,
      maxAlive: tier6 ? 2 : 1,
      accent: 'sky',
      traits: ['Air', 'Ground', 'Long Range'],
    });
  }
  if (lvl >= 3) {
    slots.push({
      id: 'apc',
      label: lvl >= 4 ? 'Improved APC' : 'APC Carrier',
      unitType: lvl >= 4 ? 'improved_apc' : 'apc',
      interval: tier6 ? 22.0 : lvl >= 4 ? 30.0 : 34.0,
      maxAlive: tier6 ? 2 : 1,
      accent: 'amber',
      traits: ['Armor', 'Turret', 'Ground'],
    });
  }
  if (lvl >= 4) {
    slots.push({
      id: 'jet',
      label: lvl >= 5 ? 'Laser Jet Trooper' : 'Jet Trooper',
      unitType: lvl >= 5 ? 'laser_jet_trooper' : 'jet_trooper',
      interval: tier6 ? 20.0 : lvl >= 5 ? 28.0 : 32.0,
      maxAlive: tier6 ? 2 : 1,
      accent: 'violet',
      traits: lvl >= 5 ? ['Flying', 'Laser', 'Stop-Fire'] : ['Flying', 'Air', 'Ground'],
    });
  }
  if (lvl >= 6) {
    slots.push({
      id: 'flamer',
      label: 'Flamethrower',
      unitType: 'flamethrower',
      interval: tier6 ? 21.0 : 28.0,
      maxAlive: 1,
      accent: 'rose',
      traits: ['Burn DoT', 'Death Blast'],
    });
  }
  if (lvl >= 7) {
    slots.push({
      id: 'juggernaut',
      label: 'Juggernaut',
      unitType: 'juggernaut',
      interval: tier6 ? 28.0 : 40.0,
      maxAlive: 1,
      accent: 'amber',
      traits: ['Minigun', 'High HP', 'Hidden'],
    });
  }
  if (lvl >= 8) {
    slots.push({
      id: 'javelin',
      label: 'Javelin Rocketeer',
      unitType: 'javelin',
      interval: tier6 ? 26.0 : 38.0,
      maxAlive: 1,
      accent: 'rose',
      traits: ['Rocket', 'Tight AoE', 'Path'],
    });
  }

  const branchLabels = [
    'Gangster Outpost',
    'Rusher Barracks',
    'Ranger Garrison',
    'Mechanized Depot',
    'Airborne Command',
    'Laser Wing',
    'Pyro Detachment',
    'Heavy Bastion',
    'Javelin Battery',
  ];

  return {
    spawnInterval: smgInterval,
    squadUnitType: smgUnit,
    squadCount: 1, // Strict single-spawn rule per slot
    maxSquadAlive: slots.reduce((s, slot) => s + slot.maxAlive, 0),
    hasRailtroopers: false,
    railInterval: 60.0,
    railCount: 0,
    maxRailAlive: 0,
    hasQuadRocket: false,
    quadInterval: 22.0,
    hasShielder: false,
    shieldInterval: 25.0,
    hasFlamethrower: lvl >= 6,
    flameInterval: tier6 ? 21.0 : 28.0,
    hiddenDetection: true,
    flyingDetection: lvl >= 2,
    branchLabel: tier6 ? 'APEX · Taskforce HQ' : branchLabels[lvl],
    slots,
  };
}

export interface UnitStats {
  type: UnitType;
  hp: number;
  speed: number;
  range: number;
  damage: number;
  burstCount: number;
  burstDelay: number;
  cooldown: number;
  maxAmmo: number; // 0 = no magazine reload (e.g. one-shot railgun)
  reloadTime: number;
  hiddenDetection: boolean;
  flyingDetection: boolean;
  collisionResistance30?: boolean; // takes Enemy_HP / 30 on collision
  collisionResistDivisor?: number; // custom divisor on collision (e.g. 55 on Heavy Tank)
  lockOnTime?: number;
  burnDps?: number;
  burnDuration?: number;
  rocketSplash?: number;
  rocketChance?: number;
  rocketDamage?: number;
  shotgunPellets?: number;
  swapRange?: number; // Dual-weapon AI distance threshold (Specialist)
  isTank?: boolean;
  isFlying?: boolean;
  stopToFire?: boolean;
  damageKind?: 'bullet' | 'laser' | 'rocket' | 'flame' | 'rail';
  deathBlastRadius?: number;
  deathBlastDamage?: number;
  coaxDamage?: number;
  coaxCooldown?: number;
  scale: number;
}

export const UNIT_STATS: Record<UnitType, UnitStats> = {
  pistoleero: {
    type: 'pistoleero',
    hp: 65,
    speed: 3.1,
    range: 7.2,
    damage: 11,
    burstCount: 1,
    burstDelay: 0.1,
    cooldown: 0.65,
    maxAmmo: 6,
    reloadTime: 1.35,
    hiddenDetection: false,
    flyingDetection: true,
    scale: 1.0,
  },
  rifleman: {
    type: 'rifleman',
    hp: 95,
    speed: 3.0,
    range: 9.0,
    damage: 14,
    burstCount: 3,
    burstDelay: 0.09,
    cooldown: 0.92,
    maxAmmo: 12,
    reloadTime: 1.55,
    hiddenDetection: false,
    flyingDetection: true,
    scale: 1.03,
  },
  nvg: {
    type: 'nvg',
    hp: 155,
    speed: 3.2,
    range: 10.6,
    damage: 20,
    burstCount: 5,
    burstDelay: 0.075,
    cooldown: 0.88,
    maxAmmo: 20,
    reloadTime: 1.45,
    hiddenDetection: true,
    flyingDetection: true,
    rocketChance: 0.22,
    rocketSplash: 2.6,
    scale: 1.06,
  },
  railtrooper: {
    type: 'railtrooper',
    hp: 260,
    speed: 1.45,
    range: 30.0,
    damage: 420,
    burstCount: 1,
    burstDelay: 0,
    cooldown: 3.8,
    maxAmmo: 0, // heavy single-shot railgun uses capacitor cooldown
    reloadTime: 0,
    hiddenDetection: true,
    flyingDetection: true,
    lockOnTime: 1.35,
    scale: 1.24,
  },
  quad_rocket: {
    type: 'quad_rocket',
    hp: 185,
    speed: 1.85,
    range: 15.0,
    damage: 85,
    burstCount: 4,
    burstDelay: 0.24,
    cooldown: 0.5,
    maxAmmo: 4,
    reloadTime: 2.8,
    hiddenDetection: false,
    flyingDetection: true,
    rocketSplash: 3.2,
    scale: 1.14,
  },
  shielder: {
    type: 'shielder',
    hp: 280,
    speed: 2.45,
    range: 7.4,
    damage: 22,
    burstCount: 1,
    burstDelay: 0,
    cooldown: 0.55,
    maxAmmo: 8,
    reloadTime: 1.4,
    hiddenDetection: true,
    flyingDetection: true,
    collisionResistance30: true,
    scale: 1.08,
  },
  flamethrower: {
    type: 'flamethrower',
    hp: 240,
    speed: 1.35,
    range: 7.0,
    damage: 24,
    burstCount: 1,
    burstDelay: 0,
    cooldown: 0.22,
    maxAmmo: 22,
    reloadTime: 2.2,
    hiddenDetection: false,
    flyingDetection: false,
    burnDps: 42,
    burnDuration: 4.0,
    deathBlastRadius: 3.8,
    deathBlastDamage: 240,
    scale: 1.15,
  },
  pmc_conscript: {
    type: 'pmc_conscript',
    hp: 78,
    speed: 3.3,
    range: 8.5,
    damage: 11,
    burstCount: 2,
    burstDelay: 0.1,
    cooldown: 0.78,
    maxAmmo: 10,
    reloadTime: 1.4,
    hiddenDetection: false,
    flyingDetection: true,
    scale: 0.98,
  },
  pmc_rifleman: {
    type: 'pmc_rifleman',
    hp: 120,
    speed: 3.05,
    range: 10.2,
    damage: 17,
    burstCount: 3,
    burstDelay: 0.08,
    cooldown: 0.85,
    maxAmmo: 15,
    reloadTime: 1.45,
    hiddenDetection: false,
    flyingDetection: true,
    scale: 1.02,
  },
  pmc_elite: {
    type: 'pmc_elite',
    hp: 215,
    speed: 3.25,
    range: 12.2,
    damage: 26,
    burstCount: 4,
    burstDelay: 0.065,
    cooldown: 0.62,
    maxAmmo: 24,
    reloadTime: 1.05,
    hiddenDetection: true,
    flyingDetection: true,
    scale: 1.06,
  },
  pmc_specialist: {
    type: 'pmc_specialist',
    hp: 220,
    speed: 2.55,
    range: 15.5,
    damage: 18, // Shotgun pellet damage (5 pellets close range)
    burstCount: 1,
    burstDelay: 0.12,
    cooldown: 1.15,
    maxAmmo: 6,
    reloadTime: 2.0,
    hiddenDetection: false,
    flyingDetection: true,
    rocketDamage: 92,
    rocketSplash: 3.1,
    shotgunPellets: 5,
    swapRange: 8.2,
    scale: 1.1,
  },
  pmc_elite_specialist: {
    type: 'pmc_elite_specialist',
    hp: 340,
    speed: 2.65,
    range: 17.5,
    damage: 26, // Elite Shotgun pellet damage (6 pellets close range)
    burstCount: 1,
    burstDelay: 0.1,
    cooldown: 0.95,
    maxAmmo: 8,
    reloadTime: 1.7,
    hiddenDetection: true,
    flyingDetection: true,
    rocketDamage: 145,
    rocketSplash: 3.8,
    shotgunPellets: 6,
    swapRange: 8.8,
    scale: 1.15,
  },
  pmc_light_tank: {
    type: 'pmc_light_tank',
    hp: 1050,
    speed: 1.55,
    range: 18.0,
    damage: 165,
    burstCount: 1,
    burstDelay: 0,
    cooldown: 2.35,
    maxAmmo: 0,
    reloadTime: 0,
    hiddenDetection: false,
    flyingDetection: false,
    collisionResistDivisor: 30,
    rocketSplash: 3.4,
    isTank: true,
    scale: 1.25,
  },
  pmc_heavy_tank: {
    type: 'pmc_heavy_tank',
    hp: 2350,
    speed: 1.25,
    range: 22.0,
    damage: 320,
    burstCount: 1,
    burstDelay: 0,
    cooldown: 2.1,
    maxAmmo: 0,
    reloadTime: 0,
    hiddenDetection: true,
    flyingDetection: true,
    collisionResistDivisor: 55,
    rocketSplash: 4.5,
    isTank: true,
    coaxDamage: 24,
    coaxCooldown: 0.22,
    scale: 1.48,
  },
  assassin_rifle: {
    type: 'assassin_rifle',
    hp: 175,
    speed: 3.35,
    range: 13.0,
    damage: 24,
    burstCount: 3,
    burstDelay: 0.08,
    cooldown: 0.72,
    maxAmmo: 18,
    reloadTime: 1.35,
    hiddenDetection: true,
    flyingDetection: true,
    scale: 1.03,
  },
  assassin_sniper: {
    type: 'assassin_sniper',
    hp: 160,
    speed: 2.65,
    range: 24.5,
    damage: 195,
    burstCount: 1,
    burstDelay: 0,
    cooldown: 2.15,
    maxAmmo: 5,
    reloadTime: 1.9,
    hiddenDetection: true,
    flyingDetection: true,
    scale: 1.05,
  },
  assassin_blade: {
    type: 'assassin_blade',
    hp: 185,
    speed: 3.95,
    range: 11.2,
    damage: 34, // Mid-range suppressed pistol damage
    burstCount: 1,
    burstDelay: 0.09,
    cooldown: 0.56,
    maxAmmo: 10,
    reloadTime: 1.15,
    hiddenDetection: true,
    flyingDetection: true,
    swapRange: 3.2, // Within 3.2 units: rapid tactical combat knife slash (no reload!)
    scale: 1.0,
  },
  scrap_buggy: {
    type: 'scrap_buggy',
    hp: 95,
    speed: 4.1,
    range: 7.5,
    damage: 14,
    burstCount: 1,
    burstDelay: 0.1,
    cooldown: 0.72,
    maxAmmo: 10,
    reloadTime: 1.2,
    hiddenDetection: false,
    flyingDetection: true,
    scale: 0.92,
  },
  scrap_truck: {
    type: 'scrap_truck',
    hp: 260,
    speed: 2.8,
    range: 10.5,
    damage: 24,
    burstCount: 2,
    burstDelay: 0.1,
    cooldown: 0.85,
    maxAmmo: 16,
    reloadTime: 1.45,
    hiddenDetection: false,
    flyingDetection: true,
    collisionResistance30: true,
    scale: 1.15,
  },
  scrap_guntruck: {
    type: 'scrap_guntruck',
    hp: 540,
    speed: 2.4,
    range: 14.5,
    damage: 34,
    burstCount: 4,
    burstDelay: 0.065,
    cooldown: 0.68,
    maxAmmo: 28,
    reloadTime: 1.35,
    hiddenDetection: true,
    flyingDetection: true,
    isTank: true,
    coaxDamage: 18,
    coaxCooldown: 0.35,
    scale: 1.25,
  },
  scrap_warrig: {
    type: 'scrap_warrig',
    hp: 1550,
    speed: 1.85,
    range: 17.5,
    damage: 98,
    burstCount: 3,
    burstDelay: 0.12,
    cooldown: 0.95,
    maxAmmo: 24,
    reloadTime: 1.6,
    hiddenDetection: true,
    flyingDetection: true,
    isTank: true,
    rocketDamage: 120,
    rocketSplash: 3.5,
    rocketChance: 0.45,
    collisionResistDivisor: 50,
    scale: 1.45,
  },
  strike_trooper: {
    type: 'strike_trooper',
    hp: 145,
    speed: 3.2,
    range: 11.5,
    damage: 20,
    burstCount: 3,
    burstDelay: 0.07,
    cooldown: 0.72,
    maxAmmo: 18,
    reloadTime: 1.25,
    hiddenDetection: true,
    flyingDetection: true,
    scale: 1.05,
  },
  strike_turret_truck: {
    type: 'strike_turret_truck',
    hp: 680,
    speed: 2.2,
    range: 16.5,
    damage: 38,
    burstCount: 4,
    burstDelay: 0.06,
    cooldown: 0.58,
    maxAmmo: 32,
    reloadTime: 1.35,
    hiddenDetection: true,
    flyingDetection: true,
    isTank: true,
    coaxDamage: 22,
    coaxCooldown: 0.28,
    scale: 1.28,
  },
  strike_mech: {
    type: 'strike_mech',
    hp: 1950,
    speed: 1.65,
    range: 19.5,
    damage: 62,
    burstCount: 5,
    burstDelay: 0.055,
    cooldown: 0.5,
    maxAmmo: 50,
    reloadTime: 1.5,
    hiddenDetection: true,
    flyingDetection: true,
    rocketDamage: 185,
    rocketSplash: 4.2,
    rocketChance: 0.55,
    collisionResistDivisor: 60,
    scale: 1.55,
  },
  prisoner: {
    type: 'prisoner',
    hp: 95,
    speed: 3.4,
    range: 9.0,
    damage: 14,
    burstCount: 1,
    burstDelay: 0.08,
    cooldown: 0.58,
    maxAmmo: 10,
    reloadTime: 1.15,
    hiddenDetection: false,
    flyingDetection: false,
    scale: 0.96,
  },
  trained_killer: {
    type: 'trained_killer',
    hp: 215,
    speed: 3.55,
    range: 14.5,
    damage: 32,
    burstCount: 3,
    burstDelay: 0.065,
    cooldown: 0.68,
    maxAmmo: 21,
    reloadTime: 1.25,
    hiddenDetection: true,
    flyingDetection: true,
    scale: 1.06,
  },
  police_officer: {
    type: 'police_officer',
    hp: 115,
    speed: 2.35,
    range: 11.5,
    damage: 14,
    burstCount: 1,
    burstDelay: 0.08,
    cooldown: 0.62,
    maxAmmo: 12,
    reloadTime: 1.1,
    hiddenDetection: false,
    flyingDetection: true,
    scale: 0.98,
  },
  riot_shielder: {
    type: 'riot_shielder',
    hp: 280,
    speed: 4.95,
    range: 8.5,
    damage: 18,
    burstCount: 1,
    burstDelay: 0.08,
    cooldown: 0.56,
    maxAmmo: 10,
    reloadTime: 1.05,
    hiddenDetection: false,
    flyingDetection: true,
    collisionResistDivisor: 4, // 25% collision resist: divides incoming enemy HP damage to 25%
    scale: 1.05,
  },
  swat_operative: {
    type: 'swat_operative',
    hp: 245,
    speed: 3.15,
    range: 16.0,
    damage: 34,
    burstCount: 3,
    burstDelay: 0.065,
    cooldown: 0.65,
    maxAmmo: 24,
    reloadTime: 1.2,
    hiddenDetection: true,
    flyingDetection: true,
    scale: 1.08,
  },
  military_trooper: {
    type: 'military_trooper',
    hp: 360,
    speed: 3.3,
    range: 19.0,
    damage: 44,
    burstCount: 4,
    burstDelay: 0.06,
    cooldown: 0.62,
    maxAmmo: 32,
    reloadTime: 1.25,
    hiddenDetection: true,
    flyingDetection: true,
    collisionResistDivisor: 6,
    scale: 1.14,
  },
  medic_responder: {
    type: 'medic_responder',
    hp: 145,
    speed: 3.25,
    range: 13.5,
    damage: 10,
    burstCount: 1,
    burstDelay: 0.08,
    cooldown: 0.72,
    maxAmmo: 16,
    reloadTime: 1.1,
    hiddenDetection: false,
    flyingDetection: true,
    scale: 1.0,
  },
  police_car: {
    type: 'police_car',
    hp: 520,
    speed: 4.6,
    range: 18.5,
    damage: 26,
    burstCount: 2,
    burstDelay: 0.08,
    cooldown: 0.62,
    maxAmmo: 20,
    reloadTime: 1.2,
    hiddenDetection: true,
    flyingDetection: true,
    scale: 1.0,
  },
  ambulance: {
    type: 'ambulance',
    hp: 520,
    speed: 4.6,
    range: 18.5,
    damage: 26,
    burstCount: 2,
    burstDelay: 0.08,
    cooldown: 0.62,
    maxAmmo: 20,
    reloadTime: 1.2,
    hiddenDetection: true,
    flyingDetection: true,
    scale: 1.0,
  },
  response_boat: {
    type: 'response_boat',
    hp: 520,
    speed: 4.6,
    range: 18.5,
    damage: 26,
    burstCount: 2,
    burstDelay: 0.08,
    cooldown: 0.62,
    maxAmmo: 20,
    reloadTime: 1.2,
    hiddenDetection: true,
    flyingDetection: true,
    scale: 1.28,
  },
  gangster: {
    type: 'gangster',
    hp: 85,
    speed: 3.25,
    range: 8.5,
    damage: 11,
    burstCount: 3,
    burstDelay: 0.085,
    cooldown: 0.72,
    maxAmmo: 18,
    reloadTime: 1.35,
    hiddenDetection: true,
    flyingDetection: false,
    scale: 1.0,
  },
  rusher: {
    type: 'rusher',
    hp: 135,
    speed: 3.85,
    range: 9.2,
    damage: 15,
    burstCount: 4,
    burstDelay: 0.055,
    cooldown: 0.56,
    maxAmmo: 32,
    reloadTime: 1.25,
    hiddenDetection: true,
    flyingDetection: false,
    scale: 1.02,
  },
  cheytac_ranger: {
    type: 'cheytac_ranger',
    hp: 130,
    speed: 2.35,
    range: 24.5,
    damage: 135,
    burstCount: 1,
    burstDelay: 0,
    cooldown: 1.75,
    maxAmmo: 5,
    reloadTime: 2.25,
    hiddenDetection: true,
    flyingDetection: true,
    lockOnTime: 0.5,
    scale: 1.04,
  },
  barrett_ranger: {
    type: 'barrett_ranger',
    hp: 185,
    speed: 2.25,
    range: 28.0,
    damage: 255,
    burstCount: 1,
    burstDelay: 0,
    cooldown: 1.6,
    maxAmmo: 6,
    reloadTime: 2.15,
    hiddenDetection: true,
    flyingDetection: true,
    lockOnTime: 0.5,
    scale: 1.08,
  },
  apc: {
    type: 'apc',
    hp: 620,
    speed: 2.5,
    range: 14.5,
    damage: 28,
    burstCount: 2,
    burstDelay: 0.1,
    cooldown: 0.68,
    maxAmmo: 24,
    reloadTime: 1.7,
    hiddenDetection: false,
    flyingDetection: true,
    collisionResistDivisor: 16,
    isTank: true,
    scale: 1.08,
  },
  improved_apc: {
    type: 'improved_apc',
    hp: 960,
    speed: 2.65,
    range: 17.5,
    damage: 42,
    burstCount: 3,
    burstDelay: 0.085,
    cooldown: 0.58,
    maxAmmo: 36,
    reloadTime: 1.55,
    hiddenDetection: true,
    flyingDetection: true,
    collisionResistDivisor: 24,
    isTank: true,
    scale: 1.15,
  },
  jet_trooper: {
    type: 'jet_trooper',
    hp: 210,
    speed: 3.65,
    range: 14.0,
    damage: 22,
    burstCount: 3,
    burstDelay: 0.075,
    cooldown: 0.62,
    maxAmmo: 24,
    reloadTime: 1.4,
    hiddenDetection: true,
    flyingDetection: true,
    isFlying: true,
    scale: 1.05,
  },
  laser_jet_trooper: {
    type: 'laser_jet_trooper',
    hp: 270,
    speed: 3.85,
    range: 16.5,
    damage: 44,
    burstCount: 2,
    burstDelay: 0.09,
    cooldown: 0.52,
    maxAmmo: 20,
    reloadTime: 1.35,
    hiddenDetection: true,
    flyingDetection: true,
    isFlying: true,
    stopToFire: true,
    damageKind: 'laser',
    scale: 1.08,
  },
  juggernaut: {
    type: 'juggernaut',
    hp: 1180,
    speed: 1.45,
    range: 20.5,
    damage: 28,
    burstCount: 4,
    burstDelay: 0.055,
    cooldown: 0.22,
    maxAmmo: 100,
    reloadTime: 2.6,
    hiddenDetection: true,
    flyingDetection: true,
    collisionResistDivisor: 28,
    scale: 1.28,
  },
  javelin: {
    type: 'javelin',
    hp: 340,
    speed: 1.7,
    range: 24.0,
    damage: 540,
    burstCount: 1,
    burstDelay: 0,
    cooldown: 2.8,
    maxAmmo: 2,
    reloadTime: 3.1,
    hiddenDetection: true,
    flyingDetection: true,
    damageKind: 'rocket',
    rocketSplash: 1.65,
    lockOnTime: 0.5,
    scale: 1.15,
  },
  assault_droid: {
    type: 'assault_droid',
    hp: 150,
    speed: 2.55,
    range: 20,
    damage: 60,
    burstCount: 1,
    burstDelay: 0,
    cooldown: 0.6,
    maxAmmo: 0,
    reloadTime: 0,
    hiddenDetection: false,
    flyingDetection: false,
    scale: 1.04,
  },
  rocket_bot: {
    type: 'rocket_bot',
    hp: 400,
    speed: 2.05,
    range: 23,
    damage: 140,
    burstCount: 1,
    burstDelay: 0,
    cooldown: 1.2,
    maxAmmo: 0,
    reloadTime: 0,
    hiddenDetection: false,
    flyingDetection: true,
    damageKind: 'rocket',
    rocketSplash: 2.8,
    scale: 1.18,
  },
  railshot_commando: {
    type: 'railshot_commando',
    hp: 150,
    speed: 2.35,
    range: 70,
    damage: 800,
    burstCount: 1,
    burstDelay: 0,
    cooldown: 5.0,
    maxAmmo: 0,
    reloadTime: 0,
    hiddenDetection: true,
    flyingDetection: true,
    damageKind: 'laser',
    scale: 1.14,
  },
  chainwalker: {
    type: 'chainwalker',
    hp: 1250,
    speed: 1.55,
    range: 28,
    damage: 40,
    burstCount: 1,
    burstDelay: 0,
    cooldown: 0.1,
    maxAmmo: 0,
    reloadTime: 0,
    hiddenDetection: false,
    flyingDetection: false,
    collisionResistDivisor: 32,
    scale: 1.48,
  },
  destroyer_x: {
    type: 'destroyer_x',
    hp: 25000,
    speed: 1.32,
    range: 11,
    damage: 3000,
    burstCount: 1,
    burstDelay: 0,
    cooldown: 2.0,
    maxAmmo: 0,
    reloadTime: 0,
    hiddenDetection: true,
    flyingDetection: true,
    damageKind: 'rocket',
    rocketSplash: 4.0,
    collisionResistDivisor: 48,
    scale: 1.75,
  },
  // ---------- VANGUARD ASSAULT SQUAD (11 exact unit variants) ----------
  vas_enforcer: {
    type: 'vas_enforcer',
    hp: 65,
    speed: 3.15,
    range: 20,
    damage: 1,
    burstCount: 3,
    burstDelay: 0.08,
    cooldown: 1.0,
    maxAmmo: 0,
    reloadTime: 0,
    hiddenDetection: false,
    flyingDetection: false,
    damageKind: 'bullet',
    scale: 1.0,
  },
  vas_ranger: {
    type: 'vas_ranger',
    hp: 95,
    speed: 2.85,
    range: 45,
    damage: 36,
    burstCount: 1,
    burstDelay: 0,
    cooldown: 1.1,
    maxAmmo: 0,
    reloadTime: 0,
    hiddenDetection: true,
    flyingDetection: false,
    damageKind: 'bullet',
    scale: 1.04,
  },
  vas_stryker: {
    type: 'vas_stryker',
    hp: 850,
    speed: 2.65,
    range: 35,
    damage: 12,
    burstCount: 1,
    burstDelay: 0,
    cooldown: 0.2,
    maxAmmo: 0,
    reloadTime: 0,
    hiddenDetection: false,
    flyingDetection: false,
    isTank: true,
    collisionResistDivisor: 36,
    damageKind: 'bullet',
    scale: 1.05,
  },
  vas_jet_trooper: {
    type: 'vas_jet_trooper',
    hp: 95,
    speed: 3.85,
    range: 40,
    damage: 23,
    burstCount: 1,
    burstDelay: 0,
    cooldown: 0.1,
    maxAmmo: 0,
    reloadTime: 0,
    hiddenDetection: true,
    flyingDetection: true,
    isFlying: true,
    stopToFire: false,
    damageKind: 'bullet',
    scale: 1.04,
  },
  vas_elite_enforcer: {
    type: 'vas_elite_enforcer',
    hp: 300,
    speed: 3.3,
    range: 30,
    damage: 67,
    burstCount: 5,
    burstDelay: 0.085,
    cooldown: 1.0,
    maxAmmo: 0,
    reloadTime: 0,
    hiddenDetection: true,
    flyingDetection: false,
    damageKind: 'bullet',
    scale: 1.08,
  },
  vas_deadshot: {
    type: 'vas_deadshot',
    hp: 600,
    speed: 2.95,
    range: 50,
    damage: 186,
    burstCount: 1,
    burstDelay: 0,
    cooldown: 0.9,
    maxAmmo: 0,
    reloadTime: 0,
    hiddenDetection: true,
    flyingDetection: true,
    damageKind: 'bullet',
    scale: 1.08,
  },
  vas_minigun_stryker: {
    type: 'vas_minigun_stryker',
    hp: 3000,
    speed: 2.55,
    range: 35,
    damage: 30,
    burstCount: 1,
    burstDelay: 0,
    cooldown: 0.1,
    maxAmmo: 0,
    reloadTime: 0,
    hiddenDetection: true,
    flyingDetection: false,
    isTank: true,
    collisionResistDivisor: 48,
    damageKind: 'bullet',
    scale: 1.12,
  },
  vas_elite_jet_trooper: {
    type: 'vas_elite_jet_trooper',
    hp: 670,
    speed: 3.9,
    range: 40,
    damage: 40,
    burstCount: 1,
    burstDelay: 0,
    cooldown: 0.1,
    maxAmmo: 0,
    reloadTime: 0,
    hiddenDetection: true,
    flyingDetection: true,
    isFlying: true,
    stopToFire: true,
    damageKind: 'laser',
    scale: 1.1,
  },
  vas_juggernaut: {
    type: 'vas_juggernaut',
    hp: 2500,
    speed: 1.65,
    range: 40,
    damage: 90,
    burstCount: 1,
    burstDelay: 0,
    cooldown: 0.08,
    maxAmmo: 0,
    reloadTime: 0,
    hiddenDetection: true,
    flyingDetection: false,
    collisionResistDivisor: 42,
    damageKind: 'bullet',
    scale: 1.32,
  },
  vas_arsonist: {
    type: 'vas_arsonist',
    hp: 3000,
    speed: 2.15,
    range: 11,
    damage: 400,
    burstCount: 1,
    burstDelay: 0,
    cooldown: 0.1,
    maxAmmo: 0,
    reloadTime: 0,
    hiddenDetection: true,
    flyingDetection: false,
    damageKind: 'laser',
    burnDps: 85,
    burnDuration: 3.5,
    collisionResistDivisor: 40,
    scale: 1.24,
  },
  vas_javelin: {
    type: 'vas_javelin',
    hp: 2000,
    speed: 1.9,
    range: 42,
    damage: 480,
    burstCount: 4,
    burstDelay: 0.16,
    cooldown: 1.0,
    maxAmmo: 0,
    reloadTime: 0,
    hiddenDetection: true,
    flyingDetection: true,
    damageKind: 'rocket',
    rocketSplash: 3.6,
    collisionResistDivisor: 36,
    scale: 1.2,
  },
  // ---------- VANGUARD STRIKE TEAM (12 Dedicated Unit Variants) ----------
  vst_assaulter: {
    type: 'vst_assaulter',
    hp: 20,
    speed: 3.25,
    range: 16,
    damage: 8,
    burstCount: 1,
    burstDelay: 0,
    cooldown: 0.6,
    maxAmmo: 0,
    reloadTime: 0,
    hiddenDetection: false,
    flyingDetection: false,
    damageKind: 'bullet',
    scale: 1.0,
  },
  vst_breacher: {
    type: 'vst_breacher',
    hp: 75,
    speed: 2.75,
    range: 25,
    damage: 6,
    burstCount: 1,
    burstDelay: 0,
    cooldown: 0.2,
    maxAmmo: 0,
    reloadTime: 0,
    hiddenDetection: true,
    flyingDetection: false,
    damageKind: 'bullet',
    collisionResistDivisor: 14,
    scale: 1.06,
  },
  vst_marksman: {
    type: 'vst_marksman',
    hp: 75,
    speed: 2.85,
    range: 45,
    damage: 36,
    burstCount: 1,
    burstDelay: 0,
    cooldown: 1.1,
    maxAmmo: 0,
    reloadTime: 0,
    hiddenDetection: true,
    flyingDetection: false,
    damageKind: 'bullet',
    scale: 1.02,
  },
  vst_ram_truck: {
    type: 'vst_ram_truck',
    hp: 675,
    speed: 4.3,
    range: 0,
    damage: 0,
    burstCount: 1,
    burstDelay: 0,
    cooldown: 99,
    maxAmmo: 0,
    reloadTime: 0,
    hiddenDetection: false,
    flyingDetection: false,
    collisionResistDivisor: 1,
    scale: 1.18,
  },
  vst_abrams_mbt: {
    type: 'vst_abrams_mbt',
    hp: 7500,
    speed: 1.75,
    range: 40,
    damage: 1000,
    burstCount: 1,
    burstDelay: 0,
    cooldown: 2.5,
    maxAmmo: 0,
    reloadTime: 0,
    hiddenDetection: false,
    flyingDetection: false,
    isTank: true,
    rocketSplash: 4.4,
    coaxDamage: 28,
    coaxCooldown: 0.3,
    collisionResistDivisor: 45,
    scale: 1.2,
  },
  vst_goliath_mk1: {
    type: 'vst_goliath_mk1',
    hp: 15000,
    speed: 1.55,
    range: 35,
    damage: 67,
    burstCount: 1,
    burstDelay: 0,
    cooldown: 0.06,
    maxAmmo: 0,
    reloadTime: 0,
    hiddenDetection: true,
    flyingDetection: true,
    damageKind: 'bullet',
    rocketDamage: 240,
    rocketSplash: 4.0,
    rocketChance: 0.25,
    collisionResistDivisor: 55,
    scale: 1.38,
  },
  vst_ghost: {
    type: 'vst_ghost',
    hp: 3000,
    speed: 3.1,
    range: 22,
    damage: 33,
    burstCount: 1,
    burstDelay: 0,
    cooldown: 0.3,
    maxAmmo: 0,
    reloadTime: 0,
    hiddenDetection: true,
    flyingDetection: true,
    damageKind: 'bullet',
    rocketDamage: 95,
    rocketSplash: 2.8,
    rocketChance: 0.14,
    collisionResistDivisor: 30,
    scale: 1.08,
  },
  vst_murker_breacher: {
    type: 'vst_murker_breacher',
    hp: 3000,
    speed: 2.75,
    range: 30,
    damage: 29,
    burstCount: 1,
    burstDelay: 0,
    cooldown: 0.125,
    maxAmmo: 0,
    reloadTime: 0,
    hiddenDetection: true,
    flyingDetection: true,
    damageKind: 'bullet',
    collisionResistDivisor: 36,
    scale: 1.12,
  },
  vst_silencer_sniper: {
    type: 'vst_silencer_sniper',
    hp: 3000,
    speed: 2.8,
    range: 50,
    damage: 450,
    burstCount: 1,
    burstDelay: 0,
    cooldown: 1.4,
    maxAmmo: 0,
    reloadTime: 0,
    hiddenDetection: true,
    flyingDetection: true,
    damageKind: 'bullet',
    collisionResistDivisor: 28,
    scale: 1.08,
  },
  vst_shredder_guntruck: {
    type: 'vst_shredder_guntruck',
    hp: 5000,
    speed: 2.65,
    range: 35,
    damage: 60,
    burstCount: 1,
    burstDelay: 0,
    cooldown: 0.1,
    maxAmmo: 0,
    reloadTime: 0,
    hiddenDetection: true,
    flyingDetection: true,
    isTank: true,
    damageKind: 'bullet',
    collisionResistDivisor: 38,
    scale: 1.18,
  },
  vst_sepv3_mbt: {
    type: 'vst_sepv3_mbt',
    hp: 27500,
    speed: 1.65,
    range: 50,
    damage: 4000,
    burstCount: 1,
    burstDelay: 0,
    cooldown: 2.5,
    maxAmmo: 0,
    reloadTime: 0,
    hiddenDetection: true,
    flyingDetection: true,
    isTank: true,
    rocketSplash: 5.0,
    coaxDamage: 65,
    coaxCooldown: 0.2,
    collisionResistDivisor: 60,
    scale: 1.28,
  },
  vst_goliath_mk2: {
    type: 'vst_goliath_mk2',
    hp: 45000,
    speed: 1.5,
    range: 40,
    damage: 106,
    burstCount: 1,
    burstDelay: 0,
    cooldown: 0.06,
    maxAmmo: 0,
    reloadTime: 0,
    hiddenDetection: true,
    flyingDetection: true,
    damageKind: 'bullet',
    rocketDamage: 480,
    rocketSplash: 4.8,
    rocketChance: 0.28,
    collisionResistDivisor: 75,
    scale: 1.5,
  },
  hideout_thug: {
    type: 'hideout_thug',
    hp: 85,
    speed: 3.7,
    range: 2.3,
    damage: 28,
    burstCount: 1,
    burstDelay: 0,
    cooldown: 0.8,
    maxAmmo: 0,
    reloadTime: 0,
    hiddenDetection: false,
    flyingDetection: false,
    damageKind: 'bullet',
    scale: 1.0,
  },
  hideout_gunman: {
    type: 'hideout_gunman',
    hp: 110,
    speed: 3.1,
    range: 20,
    damage: 16,
    burstCount: 2,
    burstDelay: 0.08,
    cooldown: 0.7,
    maxAmmo: 0,
    reloadTime: 0,
    hiddenDetection: false,
    flyingDetection: false,
    damageKind: 'bullet',
    scale: 1.02,
  },
  hideout_enforcer: {
    type: 'hideout_enforcer',
    hp: 420,
    speed: 2.65,
    range: 24,
    damage: 24,
    burstCount: 1,
    burstDelay: 0,
    cooldown: 0.12,
    maxAmmo: 0,
    reloadTime: 0,
    hiddenDetection: true,
    flyingDetection: false,
    damageKind: 'bullet',
    collisionResistDivisor: 4,
    scale: 1.08,
  },
  hideout_interceptor: {
    type: 'hideout_interceptor',
    hp: 1650,
    speed: 4.5,
    range: 22,
    damage: 35,
    burstCount: 1,
    burstDelay: 0,
    cooldown: 0.2,
    maxAmmo: 0,
    reloadTime: 0,
    hiddenDetection: true,
    flyingDetection: false,
    damageKind: 'bullet',
    collisionResistDivisor: 22,
    rocketDamage: 650, // Ramming collision impact damage
    scale: 1.15,
  },
  hideout_vet_thug: {
    type: 'hideout_vet_thug',
    hp: 260,
    speed: 4.0,
    range: 2.4,
    damage: 85,
    burstCount: 1,
    burstDelay: 0,
    cooldown: 0.8,
    maxAmmo: 0,
    reloadTime: 0,
    hiddenDetection: true,
    flyingDetection: false,
    damageKind: 'bullet',
    collisionResistDivisor: 3,
    scale: 1.06,
  },
  hideout_syn_gunman: {
    type: 'hideout_syn_gunman',
    hp: 340,
    speed: 3.35,
    range: 20,
    damage: 46,
    burstCount: 3,
    burstDelay: 0.075,
    cooldown: 0.7,
    maxAmmo: 0,
    reloadTime: 0,
    hiddenDetection: true,
    flyingDetection: false,
    damageKind: 'bullet',
    collisionResistDivisor: 4,
    scale: 1.06,
  },
  hideout_boss_enforcer: {
    type: 'hideout_boss_enforcer',
    hp: 780,
    speed: 2.75,
    range: 24,
    damage: 40,
    burstCount: 1,
    burstDelay: 0,
    cooldown: 0.1,
    maxAmmo: 0,
    reloadTime: 0,
    hiddenDetection: true,
    flyingDetection: false,
    damageKind: 'bullet',
    collisionResistDivisor: 6,
    scale: 1.14,
  },
  hideout_super_interceptor: {
    type: 'hideout_super_interceptor',
    hp: 3200,
    speed: 5.0,
    range: 22,
    damage: 60,
    burstCount: 1,
    burstDelay: 0,
    cooldown: 0.15,
    maxAmmo: 0,
    reloadTime: 0,
    hiddenDetection: true,
    flyingDetection: false,
    damageKind: 'bullet',
    collisionResistDivisor: 35,
    rocketDamage: 1200, // Supercharged ramming collision impact damage
    scale: 1.22,
  },
};

// ---------- DROID STATION (5-Level Linear Late-Game Robotics Spawner · Limit 1 · Base $4,250 · Building DMG: 0 | Hidden: True) ----------
export const DROID_STATION_TOP_UPGRADES: UpgradeInfo[] = [
  { name: 'Rocket Bot', cost: 8500, summary: 'L2 · Total $12,750 · Adds Rocket Bot (40s) — 400 HP · 140 AoE DMG · 1.2s · RNG 23' },
  { name: 'Railshot Commando', cost: 10000, summary: 'L3 · Total $22,750 · Adds Railshot Commando (90s) — 150 HP · 800 DMG · 5.0s · RNG 70 · Hidden', grantsHidden: true },
  { name: 'Chainwalker', cost: 22500, summary: 'L4 · Total $45,250 · Adds Chainwalker (60s) — 1,250 HP · 40 DMG · 0.1s · RNG 28' },
  { name: 'Destroyer X', cost: 150000, summary: 'L5 MAX · Total $195,250 · Adds Destroyer X (120s) — 25,000 HP · 3,000 AoE DMG · 2.0s · RNG 11 · Hidden + Flying', grantsHidden: true },
];
export const DROID_STATION_BOTTOM_UPGRADES: UpgradeInfo[] = [];

export interface DroidStationSlotDef {
  id: string;
  label: string;
  unitType: UnitType;
  interval: number;
  maxAlive: number;
  accent: 'sky' | 'amber' | 'rose' | 'emerald' | 'violet';
  traits: string;
}

export function getDroidStationSlots(topTier: number): DroidStationSlotDef[] {
  const lvl = Math.min(5, Math.max(1, topTier + 1));
  const slots: DroidStationSlotDef[] = [
    { id: 'ds_assault', label: 'Droid', unitType: 'assault_droid', interval: 30, maxAlive: 3, accent: 'sky', traits: 'Hand-Cannon' },
  ];
  if (lvl >= 2) {
    slots.push({ id: 'ds_rocket', label: 'Rocket Bot', unitType: 'rocket_bot', interval: 40, maxAlive: 2, accent: 'amber', traits: 'AoE Rockets · Air' });
  }
  if (lvl >= 3) {
    slots.push({ id: 'ds_rail', label: 'Railshot Commando', unitType: 'railshot_commando', interval: 90, maxAlive: 2, accent: 'emerald', traits: 'Hidden · Rail' });
  }
  if (lvl >= 4) {
    slots.push({ id: 'ds_chain', label: 'Chainwalker', unitType: 'chainwalker', interval: 60, maxAlive: 1, accent: 'rose', traits: 'Twin Rotary' });
  }
  if (lvl >= 5) {
    slots.push({ id: 'ds_destroyer', label: 'Destroyer X', unitType: 'destroyer_x', interval: 120, maxAlive: 1, accent: 'violet', traits: 'AoE · Air + Hidden' });
  }
  return slots;
}

// ---------- SUPPLY LINE (5-Level Linear Airdrop Economy · Limit 4 · Base $500) ----------
export const SUPPLY_LINE_TOP_UPGRADES: UpgradeInfo[] = [
  { name: 'Reinforced Crate', cost: 950, summary: 'L2 · +$475 wave-end airdrop cash + local heal/resupply pulse' },
  { name: 'Munitions Airdrop', cost: 2100, summary: 'L3 · +$950 wave-end cash + +10% reload speed buff on nearby towers' },
  { name: 'Heavy Logistics Drop', cost: 4800, summary: 'L4 · +$1,900 wave-end cash + +15% reload/fire buff pulse' },
  { name: 'Strategic Command Drop', cost: 11500, summary: 'L5 MAX · +$3,800 wave-end cash + +20% reload/fire buff + repairs towers & units' },
];
export const SUPPLY_LINE_BOTTOM_UPGRADES: UpgradeInfo[] = [];

export interface SupplyLineStats {
  cashPerWave: number;
  reloadBuffPct: number;
  fireBuffPct: number;
  healPulse: number;
  repairsStructures: boolean;
  range: number;
  branchLabel: string;
}

export function getSupplyLineStats(topTier: number): SupplyLineStats {
  const tier = Math.min(4, Math.max(0, topTier));
  const cash = [250, 475, 950, 1900, 3800][tier];
  const reloadBuffPct = [0, 0, 10, 15, 20][tier];
  const fireBuffPct = [0, 0, 0, 15, 20][tier];
  const healPulse = [0, 90, 150, 260, 480][tier];
  const labels = [
    'L1 · Basic Air-Drop Crate',
    'L2 · Reinforced Crate',
    'L3 · Munitions Airdrop',
    'L4 · Heavy Logistics Drop',
    'L5 · Strategic Command Drop',
  ];
  return {
    cashPerWave: cash,
    reloadBuffPct,
    fireBuffPct,
    healPulse,
    repairsStructures: tier >= 4,
    range: 12.5 + tier * 1.4,
    branchLabel: labels[tier],
  };
}

// ---------- SHOTGUNNER (5-Level Linear Heavy Bullet Breacher · Mod Bay Enabled · Limit 10 · Base $1,500) ----------
export const SHOTGUNNER_TOP_UPGRADES: UpgradeInfo[] = [
  {
    name: 'Wrist Sleight',
    cost: 750,
    summary: 'Polished bolt track and taped forend cut critical shell-cycling time.',
    deltas: '+4 Dmg · -0.25s CD',
  },
  {
    name: 'Bunker Buster',
    cost: 1600,
    summary: 'Heavy high-brass breaching shells punch cleanly through packed ranks.',
    deltas: '+6 Dmg · +2 Pierce · +2.0 Rng',
  },
  {
    name: 'Agile Hands & NVG',
    cost: 3100,
    summary: 'Flip-down NVG optic locks onto stealth runners pushing the wire.',
    deltas: '+HIDDEN · -0.30s CD · +6 Dmg',
    grantsHidden: true,
  },
  {
    name: 'Choked Barrel & Flechette',
    cost: 6400,
    summary: 'Choked tactical barrel condenses flechette spread into a brutal wall.',
    deltas: '6° Spread · +8 Dmg · +2.0 Rng',
    grantsHidden: true,
  },
  {
    name: "Dragon's Breath Incendiary Shells",
    cost: 13500,
    summary: "Dragon's Breath magnesium loads light the entire corridor ablaze.",
    deltas: '+12 Dmg · +BURN DoT [15/s for 4s] · +2 Pellets',
    grantsHidden: true,
  },
];
export const SHOTGUNNER_BOTTOM_UPGRADES: UpgradeInfo[] = [];

export interface ShotgunnerStats {
  damage: number;
  cooldown: number;
  range: number;
  pellets: number;
  spreadDeg: number;
  pierce: number;
  burst: number;
  accuracy: number;
  hidden: boolean;
  air: boolean;
  burnDps: number;
  burnDuration: number;
  poisonDps: number;
  poisonDuration: number;
  branchLabel: string;
}

export function getShotgunnerStats(topTier: number, modId?: string | null): ShotgunnerStats {
  const t = Math.min(5, Math.max(0, Math.floor(topTier)));
  if (modId === 'buck_breaker') {
    const damage = [6, 9, 13, 17, 23, 32][t];
    const cooldown = [2.0, 1.8, 1.8, 1.55, 1.45, 1.35][t];
    const range = [17, 17, 19, 19, 21, 21][t];
    const pellets = [5, 5, 5, 5, 6, 7][t];
    const spreadDeg = [8, 8, 8, 8, 7, 6][t];
    const pierce = [8, 8, 10, 10, 12, 12][t];
    const hidden = t >= 3;
    const burnDps = t >= 5 ? 18 : 0;
    const burnDuration = t >= 5 ? 4 : 0;
    const labels = [
      'Placed · Buck-Breaker',
      'Lv.1 · Wrist Sleight',
      'Lv.2 · Bunker Buster',
      'Lv.3 · Agile Hands',
      'Lv.4 · Twin-Mag Overdrive',
      'Lv.5 · Hellfire Double-Tap',
    ];
    return {
      damage,
      cooldown,
      range,
      pellets,
      spreadDeg,
      pierce,
      burst: 2,
      accuracy: 86,
      hidden,
      air: false,
      burnDps,
      burnDuration,
      poisonDps: 0,
      poisonDuration: 0,
      branchLabel: labels[t],
    };
  }
  if (modId === 'viper_choke') {
    const damage = [8, 11, 15, 20, 26, 36][t];
    const cooldown = [1.65, 1.45, 1.45, 1.25, 1.15, 1.05][t];
    const range = [20, 20, 22, 24, 25, 26][t];
    const pellets = [5, 5, 5, 5, 6, 7][t];
    const spreadDeg = [2, 2, 2, 1.5, 1.5, 1.0][t];
    const pierce = [8, 8, 10, 10, 12, 14][t];
    const hidden = t >= 3;
    const poisonDps = [10, 10, 18, 22, 30, 45][t];
    const poisonDuration = [5, 5, 6, 6, 7, 8][t];
    const labels = [
      'Placed · Viper-Choke',
      'Lv.1 · Wrist Sleight',
      'Lv.2 · Venom Pressurizer',
      'Lv.3 · Long-Choke Rifling',
      'Lv.4 · Bio-Muzzle Suppressor',
      'Lv.5 · Apex Neurotoxin',
    ];
    return {
      damage,
      cooldown,
      range,
      pellets,
      spreadDeg,
      pierce,
      burst: 1,
      accuracy: 86,
      hidden,
      air: true,
      burnDps: 0,
      burnDuration: 0,
      poisonDps,
      poisonDuration,
      branchLabel: labels[t],
    };
  }
  // Default Shotgunner
  const damage = [10, 14, 20, 26, 34, 46][t];
  const cooldown = [2.15, 1.9, 1.9, 1.6, 1.6, 1.6][t];
  const range = [15, 15, 17, 17, 19, 19][t];
  const pellets = [5, 5, 5, 5, 5, 7][t];
  const spreadDeg = [8, 8, 8, 8, 6, 6][t];
  const pierce = [8, 8, 10, 10, 10, 10][t];
  const hidden = t >= 3;
  const burnDps = t >= 5 ? 15 : 0;
  const burnDuration = t >= 5 ? 4 : 0;
  const labels = [
    'Placed · Shotgunner',
    'Lv.1 · Wrist Sleight',
    'Lv.2 · Bunker Buster',
    'Lv.3 · Agile Hands & NVG',
    'Lv.4 · Choked Barrel & Flechette',
    "Lv.5 · Dragon's Breath",
  ];
  return {
    damage,
    cooldown,
    range,
    pellets,
    spreadDeg,
    pierce,
    burst: 1,
    accuracy: 86,
    hidden,
    air: false,
    burnDps,
    burnDuration,
    poisonDps: 0,
    poisonDuration: 0,
    branchLabel: labels[t],
  };
}

export const FIRST_RESPONDERS_TOP_UPGRADES: UpgradeInfo[] = [
  { name: 'Beat Patrol', cost: 700, summary: 'Linear · Patrol Officer (Pistol/Shotgun) · 14s · Max 4 · Sequential 1/cycle' },
  { name: 'Field Medic', cost: 1600, summary: 'Linear · Adds Combat Medic · 16s · Max 2 (heals friendly units & towers)' },
  { name: 'Marine Patrol Boat', cost: 3500, summary: 'Linear · Adds Marine Patrol Boat (water tiles ONLY) · 25s · Max 2' },
  { name: 'SWAT Tactical Unit', cost: 7800, summary: 'Linear · Adds SWAT / Heavy Tactical Unit · 24s · Max 2 · Air + Hidden', grantsHidden: true },
  { name: 'Federal Emergency Command', cost: 16500, summary: 'Linear · Boosted Medic, Patrol Officer, SWAT & water-only Marine Patrol Boat', grantsHidden: true },
];

export const FIRST_RESPONDERS_BOTTOM_UPGRADES: UpgradeInfo[] = [];

export interface FirstRespondersStats {
  policeCount: number;
  maxPolice: number;
  policeInterval?: number;
  riotCount: number;
  maxRiot: number;
  swatCount: number;
  maxSwat: number;
  swatInterval?: number;
  militaryCount: number;
  maxMilitary: number;
  medicCount: number;
  maxMedic: number;
  medicInterval?: number;
  hasBoat: boolean;
  boatInterval?: number;
  maxBoats?: number;
  boatHealerMode: boolean;
  boatDamageMult: number;
  healPerPulse: number;
  healInterval: number;
  hasRevive: boolean;
  rescueValuePerUnit: number;
  spawnInterval: number;
  range: number;
  hiddenDetection: boolean;
  flyingDetection: boolean;
  branchLabel: string;
}

export function getFirstRespondersStats(topTier: number, _bottomTier = 0): FirstRespondersStats {
  const top = Math.min(5, Math.max(0, topTier));
  const labels = [
    'L0 · Emergency Desk',
    'L1 · Beat Patrol',
    'L2 · Field Medic',
    'L3 · Marine Patrol Boat',
    'L4 · SWAT Tactical Unit',
    'L5 · Federal Command',
  ];
  return {
    policeCount: 1, // Strictly 1 sequential unit per cycle
    maxPolice: 4,
    policeInterval: 14,
    riotCount: 0,
    maxRiot: 0,
    swatCount: top >= 4 ? 1 : 0,
    maxSwat: top >= 4 ? 2 : 0,
    swatInterval: 24,
    militaryCount: 0,
    maxMilitary: 0,
    medicCount: top >= 2 ? 1 : 0,
    maxMedic: top >= 2 ? 2 : 0,
    medicInterval: 16,
    hasBoat: top >= 3,
    boatInterval: 25,
    maxBoats: top >= 3 ? 2 : 0,
    boatHealerMode: top >= 3,
    boatDamageMult: [1.0, 1.15, 1.3, 1.65, 2.0, 2.5][top],
    healPerPulse: [0, 0, 38, 56, 85, 130][top],
    healInterval: top >= 5 ? 1.5 : 2.2,
    hasRevive: top >= 5,
    rescueValuePerUnit: top >= 4 ? 240 : top >= 2 ? 180 : 120,
    spawnInterval: 14,
    range: 22 + top * 2.0,
    hiddenDetection: top >= 4,
    flyingDetection: true,
    branchLabel: labels[top],
  };
}

export interface EnemyStats {
  type: EnemyType;
  faction: 'insurgent' | 'pmc' | 'syndicate' | 'ironclad' | 'vultures' | 'traitor' | 'globex' | 'swamp';
  name: string;
  role: string;
  hp: number;
  armor: number;
  speed: number;
  reward: number;
  noCash?: boolean;
  baseDamage: number;
  firstWave: number;
  ability: string;
  hidden?: boolean;
  flying?: boolean;
  isBoss?: boolean;
  lightFireResist?: number; // multiplier on bullet hits below 38 dmg
  explosiveResist?: number; // multiplier on rocket and airstrike hits
  radioactiveResist?: number; // multiplier on non-rail hits against radioactive mutants
  burstResist?: boolean; // caps single burst hits and mitigates airstrike burst
  empPulse?: boolean;
  empRadius?: number;
  empCooldown?: number;
  empStunDuration?: number;
  canShootUnits: boolean;
  canShootTowers?: boolean;
  towerShootDamage?: number;
  canShootBase?: boolean;
  baseShootDamage?: number;
  baseShootCooldown?: number;
  shootRange: number;
  shootDamage: number;
  shootCooldown: number;
  scale: number;
  hitRadius: number;
}

export const ENEMY_STATS: Record<EnemyType, EnemyStats> = {
  infantry: {
    type: 'infantry',
    faction: 'insurgent',
    name: 'Raider',
    role: 'Line Infantry',
    hp: 55,
    armor: 0,
    speed: 2.65,
    reward: 22,
    baseDamage: 4,
    firstWave: 1,
    ability: 'Fires light pistol rounds at spawned Barracks units.',
    canShootUnits: true,
    shootRange: 6.5,
    shootDamage: 7,
    shootCooldown: 1.15,
    scale: 1.0,
    hitRadius: 0.65,
  },
  scout: {
    type: 'scout',
    faction: 'insurgent',
    name: 'Scout',
    role: 'Fast Rusher',
    hp: 36,
    armor: 0,
    speed: 4.45,
    reward: 25,
    baseDamage: 3,
    firstWave: 3,
    ability: 'High-speed sprinter that overwhelms gaps through collision.',
    canShootUnits: false,
    shootRange: 0,
    shootDamage: 0,
    shootCooldown: 99,
    scale: 0.92,
    hitRadius: 0.58,
  },
  armored_truck: {
    type: 'armored_truck',
    faction: 'insurgent',
    name: 'Armored Truck',
    role: 'Heavy Vehicle',
    hp: 340,
    armor: 25,
    speed: 1.85,
    reward: 65,
    baseDamage: 14,
    firstWave: 5,
    ability: 'Roof-mounted cannon suppresses advancing Barracks squads.',
    canShootUnits: true,
    shootRange: 8.5,
    shootDamage: 18,
    shootCooldown: 1.1,
    scale: 1.28,
    hitRadius: 1.15,
  },
  stealth: {
    type: 'stealth',
    faction: 'insurgent',
    name: 'Stealth Operative',
    role: 'Hidden Infiltrator',
    hp: 155,
    armor: 10,
    speed: 3.3,
    reward: 38,
    baseDamage: 8,
    firstWave: 7,
    ability: 'Invisible to towers without Hidden Detection (requires DMR 0-3+, NVG 4-0+, Shielder, or Railtrooper).',
    hidden: true,
    canShootUnits: true,
    shootRange: 6.8,
    shootDamage: 12,
    shootCooldown: 1.0,
    scale: 1.0,
    hitRadius: 0.65,
  },
  drone: {
    type: 'drone',
    faction: 'insurgent',
    name: 'Recon Drone',
    role: 'Air Support',
    hp: 210,
    armor: 15,
    speed: 3.65,
    reward: 48,
    baseDamage: 10,
    firstWave: 10,
    ability: 'Airborne rotorcraft immune to ground-only Greek Fire and Flamethrower attacks.',
    flying: true,
    canShootUnits: true,
    shootRange: 9.0,
    shootDamage: 14,
    shootCooldown: 1.2,
    scale: 1.1,
    hitRadius: 0.85,
  },
  emp_drone: {
    type: 'emp_drone',
    faction: 'insurgent',
    name: 'EMP Drone',
    role: 'Disruptor Air Unit',
    hp: 460,
    armor: 30,
    speed: 2.85,
    reward: 68,
    baseDamage: 18,
    firstWave: 13,
    ability: 'Emits a cyan EMP pulse every 6.2s that stuns nearby Rangers and Gunboats for 2s (1.3s on Tier 4–5).',
    flying: true,
    empPulse: true,
    empRadius: 9.5,
    empCooldown: 6.2,
    empStunDuration: 2.0,
    canShootUnits: true,
    shootRange: 9.5,
    shootDamage: 16,
    shootCooldown: 1.35,
    scale: 1.25,
    hitRadius: 1.0,
  },
  boss: {
    type: 'boss',
    faction: 'insurgent',
    name: 'Iron Juggernaut',
    role: 'Final Boss',
    hp: 9500,
    armor: 50,
    speed: 1.05,
    reward: 850,
    baseDamage: 100,
    firstWave: 18,
    isBoss: true,
    ability: 'Colossal armored boss armed with a heavy cannon that shreds squads from long range.',
    canShootUnits: true,
    shootRange: 12.0,
    shootDamage: 48,
    shootCooldown: 0.9,
    scale: 2.35,
    hitRadius: 1.85,
  },
  // --- Rogue PMC Invasion Roster ---
  pmc_contractor: {
    type: 'pmc_contractor',
    faction: 'pmc',
    name: 'PMC Contractor',
    role: 'Tactical Rifleman',
    hp: 95,
    armor: 10,
    speed: 3.05,
    reward: 30,
    baseDamage: 5,
    firstWave: 1,
    ability: 'Disciplined mercenary wearing a plate carrier; returns accurate rifle fire at Barracks units.',
    canShootUnits: true,
    shootRange: 7.8,
    shootDamage: 11,
    shootCooldown: 0.95,
    scale: 1.02,
    hitRadius: 0.65,
  },
  pmc_recon: {
    type: 'pmc_recon',
    faction: 'pmc',
    name: 'PMC Recon',
    role: 'Hidden Spec-Ops',
    hp: 215,
    armor: 18,
    speed: 3.65,
    reward: 48,
    baseDamage: 10,
    firstWave: 5,
    ability: 'Cloaked special ops operative with thermal camo. Requires Hidden Detection to target.',
    hidden: true,
    canShootUnits: true,
    shootRange: 8.2,
    shootDamage: 15,
    shootCooldown: 0.92,
    scale: 1.02,
    hitRadius: 0.65,
  },
  pmc_breacher: {
    type: 'pmc_breacher',
    faction: 'pmc',
    name: 'PMC Riot Breacher',
    role: 'Armored Infantry',
    hp: 390,
    armor: 40,
    speed: 2.15,
    reward: 54,
    baseDamage: 12,
    firstWave: 4,
    lightFireResist: 0.55,
    ability: 'Heavy ballistic plating reduces incoming light gunfire damage under 38 dmg by 45%.',
    canShootUnits: true,
    shootRange: 6.4,
    shootDamage: 16,
    shootCooldown: 1.05,
    scale: 1.12,
    hitRadius: 0.78,
  },
  pmc_gunship: {
    type: 'pmc_gunship',
    faction: 'pmc',
    name: 'PMC Assault Gunship',
    role: 'Armored Air Unit',
    hp: 520,
    armor: 32,
    speed: 3.85,
    reward: 86,
    baseDamage: 16,
    firstWave: 9,
    flying: true,
    ability: 'Fast armored attack rotorcraft immune to ground-only fire; shreds squads from above.',
    canShootUnits: true,
    shootRange: 10.5,
    shootDamage: 20,
    shootCooldown: 0.85,
    scale: 1.24,
    hitRadius: 1.0,
  },
  pmc_apc: {
    type: 'pmc_apc',
    faction: 'pmc',
    name: 'PMC Heavy APC',
    role: 'Mini-Boss Vehicle',
    hp: 1550,
    armor: 55,
    speed: 1.55,
    reward: 175,
    baseDamage: 28,
    firstWave: 12,
    lightFireResist: 0.68,
    explosiveResist: 0.78,
    ability: '8-wheel armored personnel carrier resists explosives and fields a turret autocannon.',
    canShootUnits: true,
    shootRange: 10.0,
    shootDamage: 28,
    shootCooldown: 0.95,
    scale: 1.38,
    hitRadius: 1.32,
  },
  pmc_exomech: {
    type: 'pmc_exomech',
    faction: 'pmc',
    name: 'PMC Exo-Mech',
    role: 'Heavy Mini-Boss',
    hp: 2650,
    armor: 65,
    speed: 1.35,
    reward: 260,
    baseDamage: 38,
    firstWave: 16,
    lightFireResist: 0.6,
    ability: 'Reinforced tactical mech frame with heavy armor plating and dual-barrel cannon.',
    canShootUnits: true,
    shootRange: 11.2,
    shootDamage: 36,
    shootCooldown: 0.82,
    scale: 1.65,
    hitRadius: 1.35,
  },
  pmc_warlord: {
    type: 'pmc_warlord',
    faction: 'pmc',
    name: 'Siege Titan',
    role: 'Wave 24 Final Boss',
    hp: 24000,
    armor: 80,
    speed: 0.92,
    reward: 1800,
    baseDamage: 150,
    firstWave: 24,
    isBoss: true,
    lightFireResist: 0.68,
    explosiveResist: 0.72,
    burstResist: true,
    ability: 'PMC Warlord mech with reinforced armor, explosive and burst resistance, and a heavy cannon.',
    canShootUnits: true,
    shootRange: 13.5,
    shootDamage: 62,
    shootCooldown: 0.78,
    scale: 2.55,
    hitRadius: 2.0,
  },
  syn_assassin: {
    type: 'syn_assassin',
    faction: 'syndicate',
    name: 'Syndicate Assassin',
    role: 'Black-Ops Hidden Stealth',
    hp: 320,
    armor: 15,
    speed: 3.15,
    reward: 65,
    baseDamage: 14,
    firstWave: 2,
    hidden: true,
    ability: 'Black-Ops Syndicate cloaked operative. Requires Hidden Detection.',
    canShootUnits: true,
    canShootTowers: false,
    shootRange: 9.0,
    shootDamage: 18,
    shootCooldown: 0.9,
    scale: 1.0,
    hitRadius: 0.65,
  },
  syn_flanker: {
    type: 'syn_flanker',
    faction: 'syndicate',
    name: 'Syndicate Flanker',
    role: 'Suppressed-SMG Raider',
    hp: 460,
    armor: 22,
    speed: 2.45,
    reward: 76,
    baseDamage: 12,
    firstWave: 1,
    ability: 'Sprays suppressed SMG fire at loyal squads and nearby placed towers.',
    canShootUnits: true,
    canShootTowers: true,
    towerShootDamage: 16,
    shootRange: 13.5,
    shootDamage: 20,
    shootCooldown: 0.78,
    scale: 1.04,
    hitRadius: 0.7,
  },
  iron_shielder: {
    type: 'iron_shielder',
    faction: 'ironclad',
    name: 'Ironclad Shielder',
    role: 'Heavy Armored Frontline',
    hp: 1050,
    armor: 55,
    speed: 1.55,
    reward: 78,
    baseDamage: 22,
    firstWave: 4,
    lightFireResist: 0.42,
    ability: 'Ironclad Corp heavy ballistic shield resists light gunfire.',
    canShootUnits: true,
    canShootTowers: true,
    towerShootDamage: 20,
    shootRange: 11.0,
    shootDamage: 26,
    shootCooldown: 1.15,
    scale: 1.16,
    hitRadius: 0.85,
  },
  iron_rocketeer: {
    type: 'iron_rocketeer',
    faction: 'ironclad',
    name: 'Ironclad Rocketeer',
    role: 'Anti-Tower Heavy',
    hp: 860,
    armor: 38,
    speed: 1.65,
    reward: 92,
    baseDamage: 20,
    firstWave: 7,
    ability: 'Fires heavy armor-piercing rockets straight at placed towers.',
    canShootUnits: true,
    canShootTowers: true,
    towerShootDamage: 48,
    shootRange: 17.5,
    shootDamage: 42,
    shootCooldown: 1.85,
    scale: 1.12,
    hitRadius: 0.8,
  },
  iron_mech: {
    type: 'iron_mech',
    faction: 'ironclad',
    name: 'Armored Siege Mech',
    role: 'Ironclad Mini-Boss',
    hp: 6200,
    armor: 75,
    speed: 1.12,
    reward: 340,
    baseDamage: 55,
    firstWave: 15,
    lightFireResist: 0.48,
    explosiveResist: 0.72,
    burstResist: true,
    ability: 'Colossal siege walker resists explosives and delivers heavy tower-shredding cannon fire.',
    canShootUnits: true,
    canShootTowers: true,
    towerShootDamage: 68,
    shootRange: 17.0,
    shootDamage: 65,
    shootCooldown: 1.05,
    scale: 1.72,
    hitRadius: 1.4,
  },
  vulture_gunship: {
    type: 'vulture_gunship',
    faction: 'vultures',
    name: 'Vulture Gunship',
    role: 'Flying Tower Hunter',
    hp: 1180,
    armor: 35,
    speed: 2.35,
    reward: 82,
    baseDamage: 22,
    firstWave: 8,
    flying: true,
    ability: 'Crimson Vultures high-speed airship that strafes placed towers.',
    canShootUnits: true,
    canShootTowers: true,
    towerShootDamage: 32,
    shootRange: 16.5,
    shootDamage: 28,
    shootCooldown: 0.95,
    scale: 1.32,
    hitRadius: 1.05,
  },
  vulture_commander: {
    type: 'vulture_commander',
    faction: 'vultures',
    name: 'Vulture Commander',
    role: 'Elite Merc Officer',
    hp: 1850,
    armor: 45,
    speed: 1.95,
    reward: 115,
    baseDamage: 28,
    firstWave: 11,
    lightFireResist: 0.6,
    ability: 'Calls precision bursts against your strongest placed towers.',
    canShootUnits: true,
    canShootTowers: true,
    towerShootDamage: 44,
    shootRange: 18.0,
    shootDamage: 40,
    shootCooldown: 0.85,
    scale: 1.26,
    hitRadius: 0.92,
  },
  elite_warlord: {
    type: 'elite_warlord',
    faction: 'vultures',
    name: 'Apex Warlord',
    role: 'Wave 30 Triumvirate Boss',
    hp: 58000,
    armor: 90,
    speed: 0.88,
    reward: 3500,
    baseDamage: 200,
    firstWave: 30,
    isBoss: true,
    lightFireResist: 0.55,
    explosiveResist: 0.72,
    burstResist: true,
    ability: 'Syndicate Triumvirate supreme boss resists explosives and unleashes a devastating tower-targeting barrage.',
    canShootUnits: true,
    canShootTowers: true,
    towerShootDamage: 120,
    shootRange: 20.0,
    shootDamage: 95,
    shootCooldown: 0.72,
    scale: 2.8,
    hitRadius: 2.15,
  },
  traitor_unit: {
    type: 'traitor_unit',
    faction: 'traitor',
    name: 'Turncoat Traitor',
    role: 'Betrayed Squad Member',
    hp: 360,
    armor: 15,
    speed: 2.0,
    reward: 0,
    noCash: true,
    baseDamage: 14,
    firstWave: 1,
    ability: 'Flipped hostile unit (75% Cash on damage) that shoots loyal squads, towers, and your Base.',
    canShootUnits: true,
    canShootTowers: true,
    towerShootDamage: 20,
    shootRange: 13.0,
    shootDamage: 24,
    shootCooldown: 0.88,
    scale: 1.04,
    hitRadius: 0.7,
  },
  globex_shock: {
    type: 'globex_shock',
    faction: 'globex',
    name: 'Globex Shock Trooper',
    role: 'Aggressive Assault',
    hp: 420,
    armor: 22,
    speed: 2.35,
    reward: 44,
    baseDamage: 14,
    firstWave: 1,
    ability: 'Hyper-aggressive megacorp rifleman that prioritizes your towers and squads.',
    canShootUnits: true,
    canShootTowers: true,
    towerShootDamage: 24,
    shootRange: 14.5,
    shootDamage: 22,
    shootCooldown: 0.72,
    scale: 1.08,
    hitRadius: 0.72,
  },
  globex_stalker: {
    type: 'globex_stalker',
    faction: 'globex',
    name: 'Globex Cloaked Stalker',
    role: 'Stealth Tower Hunter',
    hp: 520,
    armor: 12,
    speed: 3.1,
    reward: 58,
    baseDamage: 18,
    firstWave: 3,
    ability: 'Hidden operative that shreds exposed towers and spawner squads.',
    hidden: true,
    canShootUnits: true,
    canShootTowers: true,
    towerShootDamage: 30,
    shootRange: 13.5,
    shootDamage: 28,
    shootCooldown: 0.65,
    scale: 1.02,
    hitRadius: 0.68,
  },
  globex_gunship: {
    type: 'globex_gunship',
    faction: 'globex',
    name: 'Globex Assault Gunship',
    role: 'Airborne Suppression',
    hp: 1180,
    armor: 30,
    speed: 2.45,
    reward: 105,
    baseDamage: 26,
    firstWave: 7,
    ability: 'Flying hunter-killer gunship hammering towers with rapid autocannon bursts.',
    flying: true,
    canShootUnits: true,
    canShootTowers: true,
    towerShootDamage: 38,
    shootRange: 18.0,
    shootDamage: 32,
    shootCooldown: 0.7,
    scale: 1.25,
    hitRadius: 1.15,
  },
  globex_tank: {
    type: 'globex_tank',
    faction: 'globex',
    name: 'Globex Siege Tank',
    role: 'Heavy Armor Crusher',
    hp: 6400,
    armor: 58,
    speed: 1.08,
    reward: 240,
    baseDamage: 65,
    firstWave: 14,
    ability: 'Heavily plated main battle tank firing punishing shells at placed towers.',
    lightFireResist: 0.5,
    explosiveResist: 0.72,
    canShootUnits: true,
    canShootTowers: true,
    towerShootDamage: 72,
    shootRange: 19.5,
    shootDamage: 56,
    shootCooldown: 1.35,
    scale: 1.4,
    hitRadius: 1.65,
  },
  globex_overlord: {
    type: 'globex_overlord',
    faction: 'globex',
    name: 'Globex Overlord',
    role: 'Coalition Apex Boss',
    hp: 115000,
    armor: 68,
    speed: 0.68,
    reward: 5000,
    baseDamage: 260,
    firstWave: 35,
    ability: 'Wave 35 Boss · Relentless hyper-armored warlord resists explosives and unleashes tower-targeting barrages & EMP pulses.',
    isBoss: true,
    burstResist: true,
    lightFireResist: 0.45,
    explosiveResist: 0.68,
    empPulse: true,
    empRadius: 11.5,
    empCooldown: 9.0,
    empStunDuration: 2.2,
    canShootUnits: true,
    canShootTowers: true,
    towerShootDamage: 120,
    shootRange: 22.0,
    shootDamage: 88,
    shootCooldown: 0.6,
    scale: 3.1,
    hitRadius: 2.35,
  },
  mire_shambler: {
    type: 'mire_shambler',
    faction: 'swamp',
    name: 'Mire Shambler',
    role: 'Failed Bio-Experiment',
    hp: 260,
    armor: 14,
    speed: 3.35,
    reward: 0,
    noCash: true,
    baseDamage: 14,
    firstWave: 1,
    ability: '75% Cash · Radioactive Resist (35%) · Fast high-HP mutant specimen.',
    radioactiveResist: 0.65,
    canShootUnits: false,
    shootRange: 0,
    shootDamage: 0,
    shootCooldown: 2,
    scale: 1.15,
    hitRadius: 0.9,
  },
  mire_stalker: {
    type: 'mire_stalker',
    faction: 'swamp',
    name: 'Mire Stalker',
    role: 'Cloaked Amphibious Hunter',
    hp: 340,
    armor: 12,
    speed: 4.55,
    reward: 48,
    baseDamage: 18,
    firstWave: 6,
    ability: 'Hidden · Radioactive Resist (40%) · Extremely fast amphibious crawler.',
    hidden: true,
    radioactiveResist: 0.6,
    canShootUnits: false,
    shootRange: 0,
    shootDamage: 0,
    shootCooldown: 2,
    scale: 1.05,
    hitRadius: 0.85,
  },
  mire_brute: {
    type: 'mire_brute',
    faction: 'swamp',
    name: 'Toxic Hulker',
    role: 'Irradiated Heavy Mutant',
    hp: 1550,
    armor: 34,
    speed: 2.35,
    reward: 115,
    baseDamage: 40,
    firstWave: 9,
    ability: 'Radioactive Resist (50%) · Armored skin shrugs off non-piercing fire.',
    radioactiveResist: 0.5,
    lightFireResist: 0.55,
    canShootUnits: false,
    shootRange: 0,
    shootDamage: 0,
    shootCooldown: 2,
    scale: 1.65,
    hitRadius: 1.35,
  },
  mire_spitter: {
    type: 'mire_spitter',
    faction: 'swamp',
    name: 'Acid Spitter',
    role: 'Siege Bio-Artillery',
    hp: 780,
    armor: 18,
    speed: 2.8,
    reward: 85,
    baseDamage: 24,
    firstWave: 12,
    ability: 'Radioactive Resist (40%) · Launches toxic bile bolts at your Base from afar.',
    radioactiveResist: 0.6,
    canShootUnits: false,
    canShootBase: true,
    baseShootDamage: 5,
    baseShootCooldown: 4.5,
    shootRange: 26,
    shootDamage: 0,
    shootCooldown: 4.5,
    scale: 1.25,
    hitRadius: 1.05,
  },
  mire_leviathan: {
    type: 'mire_leviathan',
    faction: 'swamp',
    name: 'Subject-09: Bio-Leviathan',
    role: 'Project Mire Apex Boss',
    hp: 68000,
    armor: 46,
    speed: 1.15,
    reward: 4200,
    baseDamage: 280,
    firstWave: 25,
    ability: 'Radioactive Resist (55%) · Ranged Base Bombardment! Upgrade Base Defenses to survive its barrage. Drops Mutagen Core & Recon Chip.',
    isBoss: true,
    burstResist: true,
    radioactiveResist: 0.45,
    lightFireResist: 0.5,
    canShootUnits: false,
    canShootBase: true,
    baseShootDamage: 18,
    baseShootCooldown: 3.4,
    shootRange: 999,
    shootDamage: 0,
    shootCooldown: 3.4,
    scale: 2.95,
    hitRadius: 2.25,
  },
  harbor_leviathan: {
    type: 'harbor_leviathan',
    faction: 'swamp',
    name: 'Abyssal Leviathan',
    role: 'Harbor Challenge Boss',
    hp: 26000,
    armor: 34,
    speed: 1.25,
    reward: 3800,
    baseDamage: 250,
    firstWave: 10,
    ability: 'Armored Sea Dreadnought · Defeat it in Harbor Dock to unlock the LEVIATHAN tower!',
    isBoss: true,
    burstResist: true,
    lightFireResist: 0.35,
    canShootUnits: true,
    canShootTowers: true,
    shootRange: 18,
    shootDamage: 28,
    towerShootDamage: 22,
    shootCooldown: 2.6,
    scale: 3.1,
    hitRadius: 2.4,
  },
  astral_sovereign: {
    type: 'astral_sovereign',
    faction: 'swamp',
    name: 'The Winged Astral Sovereign',
    role: 'Detour Wave 13 Unkillable Titan',
    hp: 95000,
    armor: 52,
    speed: 0.72,
    reward: 6500,
    baseDamage: 400,
    firstWave: 13,
    ability: 'IMMORTAL vs standard towers (locks at 1% HP)! Fire the Dropship Cannon [E] to cripple its LEFT & RIGHT WINGS, then sprint into the ramp before the Omega Mega-Beam fires!',
    isBoss: true,
    burstResist: true,
    lightFireResist: 0.4,
    canShootUnits: false,
    canShootBase: false,
    shootRange: 999,
    shootDamage: 0,
    shootCooldown: 5.0,
    scale: 3.4,
    hitRadius: 2.85,
  },
  ironfall_warden: {
    type: 'ironfall_warden',
    faction: 'globex',
    name: 'Ignis Core-Warden',
    role: 'Thermal Fusion Siege Titan',
    hp: 34000,
    armor: 60,
    speed: 0.78,
    reward: 3400,
    baseDamage: 180,
    firstWave: 18,
    ability: 'Ironfall Slag Gorge Boss · Superheated aura overdrive, EMP reload shockwave & Mutagen Brute summons.',
    isBoss: true,
    burstResist: true,
    lightFireResist: 0.45,
    empPulse: true,
    empRadius: 10.5,
    empCooldown: 8.5,
    empStunDuration: 2.0,
    canShootUnits: true,
    canShootTowers: true,
    shootRange: 19,
    shootDamage: 48,
    towerShootDamage: 56,
    shootCooldown: 1.4,
    scale: 3.0,
    hitRadius: 2.25,
  },
  iron_crane: {
    type: 'iron_crane',
    faction: 'syndicate',
    name: 'Syndicate Harbor Master "Iron Crane"',
    role: 'Heavy Gantry Walker',
    hp: 30000,
    armor: 50,
    speed: 0.74,
    reward: 3000,
    baseDamage: 165,
    firstWave: 18,
    ability: 'Kowloon Boss · Throws cargo containers to stun towers and deploys shielded breachers.',
    isBoss: true,
    burstResist: true,
    lightFireResist: 0.35,
    canShootUnits: true,
    canShootTowers: true,
    shootRange: 20,
    shootDamage: 42,
    towerShootDamage: 62,
    shootCooldown: 2.4,
    scale: 2.95,
    hitRadius: 2.3,
  },
  zero_kelvin: {
    type: 'zero_kelvin',
    faction: 'syndicate',
    name: 'Cryogenic Arch-Warden "Zero-Kelvin"',
    role: 'Sub-Zero Siege Mech',
    hp: 33000,
    armor: 62,
    speed: 0.76,
    reward: 3300,
    baseDamage: 175,
    firstWave: 18,
    ability: 'Cryo-Dam Boss · Projects frontal cryo shield, freezes nearby towers & triggers localized flash-flood surges.',
    isBoss: true,
    burstResist: true,
    lightFireResist: 0.4,
    empPulse: true,
    empRadius: 9.5,
    empCooldown: 9.0,
    empStunDuration: 2.3,
    canShootUnits: true,
    canShootTowers: true,
    shootRange: 19,
    shootDamage: 44,
    towerShootDamage: 50,
    shootCooldown: 1.8,
    scale: 3.05,
    hitRadius: 2.3,
  },
  orbital_harbinger: {
    type: 'orbital_harbinger',
    faction: 'globex',
    name: 'Orbital Harbinger MK-IX',
    role: 'Heavy Orbital Drop-Colossus',
    hp: 38000,
    armor: 68,
    speed: 0.82,
    reward: 4200,
    baseDamage: 210,
    firstWave: 18,
    ability: 'Spaceport Boss · Calls orbital laser strikes onto high-DPS towers and deploys Jetpack Vanguards.',
    isBoss: true,
    burstResist: true,
    lightFireResist: 0.45,
    canShootUnits: true,
    canShootTowers: true,
    shootRange: 24,
    shootDamage: 54,
    towerShootDamage: 74,
    shootCooldown: 1.5,
    scale: 3.15,
    hitRadius: 2.4,
  },
  war_rig_krag: {
    type: 'war_rig_krag',
    faction: 'pmc',
    name: "Warlord Krag's Armored War-Rig",
    role: 'Multi-Turret Highway Dreadnought',
    hp: 29000,
    armor: 52,
    speed: 0.96,
    reward: 2900,
    baseDamage: 155,
    firstWave: 18,
    ability: 'Convoy Canyon Boss · Multi-turret highway dreadnought that drops armored technical escorts at 50% HP.',
    isBoss: true,
    burstResist: true,
    lightFireResist: 0.4,
    canShootUnits: true,
    canShootTowers: true,
    shootRange: 20,
    shootDamage: 40,
    towerShootDamage: 45,
    shootCooldown: 0.9,
    scale: 2.8,
    hitRadius: 2.35,
  },
  assault_sub: {
    type: 'assault_sub',
    faction: 'globex',
    name: 'Leviathan-Class Assault Submersible',
    role: 'Submersible Dreadnought',
    hp: 35000,
    armor: 64,
    speed: 0.72,
    reward: 3600,
    baseDamage: 190,
    firstWave: 18,
    ability: 'Naval Drydock Boss · Surfaces mid-channel with deck missile batteries and triggers brief dock flooding.',
    isBoss: true,
    burstResist: true,
    lightFireResist: 0.42,
    canShootUnits: true,
    canShootTowers: true,
    shootRange: 22,
    shootDamage: 50,
    towerShootDamage: 60,
    shootCooldown: 1.6,
    scale: 3.1,
    hitRadius: 2.45,
  },
  overmind_juggernaut: {
    type: 'overmind_juggernaut',
    faction: 'globex',
    name: 'Overmind Mainframe Juggernaut',
    role: 'Cybernetic Dual-Core Walker',
    hp: 37000,
    armor: 66,
    speed: 0.84,
    reward: 3900,
    baseDamage: 200,
    firstWave: 18,
    ability: 'Server Vault Boss · Alternates between Laser-Immune Firewall Shield and High-Speed Overclock.',
    isBoss: true,
    burstResist: true,
    lightFireResist: 0.48,
    empPulse: true,
    empRadius: 11,
    empCooldown: 8.0,
    empStunDuration: 2.0,
    canShootUnits: true,
    canShootTowers: true,
    shootRange: 21,
    shootDamage: 52,
    towerShootDamage: 66,
    shootCooldown: 1.25,
    scale: 3.1,
    hitRadius: 2.35,
  },
};

export interface WaveGroup {
  type: EnemyType;
  count: number;
  interval: number;
  delay?: number;
  hpMult?: number;
}

export interface WaveDefinition {
  wave: number;
  bonus: number;
  note?: string;
  groups: WaveGroup[];
}

export const WAVES: WaveDefinition[] = [
  { wave: 1, bonus: 150, groups: [{ type: 'infantry', count: 7, interval: 1.15 }] },
  { wave: 2, bonus: 170, groups: [{ type: 'infantry', count: 10, interval: 0.95 }] },
  { wave: 3, bonus: 190, note: 'Scouts Incoming', groups: [{ type: 'infantry', count: 6, interval: 0.9 }, { type: 'scout', count: 6, interval: 0.65, delay: 2.0 }] },
  { wave: 4, bonus: 220, groups: [{ type: 'infantry', count: 12, interval: 0.78 }, { type: 'scout', count: 6, interval: 0.6, delay: 4.0 }] },
  { wave: 5, bonus: 265, note: 'Armored Truck', groups: [{ type: 'infantry', count: 8, interval: 0.85 }, { type: 'armored_truck', count: 2, interval: 3.4, delay: 3.0 }] },
  { wave: 6, bonus: 300, groups: [{ type: 'scout', count: 12, interval: 0.55 }, { type: 'armored_truck', count: 3, interval: 3.0, delay: 2.0 }] },
  { wave: 7, bonus: 350, note: 'Hidden Enemies Detected', groups: [{ type: 'stealth', count: 6, interval: 1.1 }, { type: 'infantry', count: 10, interval: 0.8, delay: 2.5 }] },
  { wave: 8, bonus: 390, groups: [{ type: 'stealth', count: 8, interval: 0.95 }, { type: 'armored_truck', count: 3, interval: 2.6, delay: 1.5 }] },
  { wave: 9, bonus: 440, groups: [{ type: 'scout', count: 14, interval: 0.45 }, { type: 'stealth', count: 8, interval: 0.9, delay: 2.0 }, { type: 'armored_truck', count: 4, interval: 2.4, delay: 3.0 }] },
  { wave: 10, bonus: 510, note: 'Flying Drones Inbound', groups: [{ type: 'drone', count: 5, interval: 1.4 }, { type: 'infantry', count: 12, interval: 0.65, delay: 1.5 }] },
  { wave: 11, bonus: 565, groups: [{ type: 'drone', count: 7, interval: 1.15 }, { type: 'stealth', count: 8, interval: 0.85, delay: 2.0 }, { type: 'armored_truck', count: 4, interval: 2.4, delay: 1.0 }] },
  { wave: 12, bonus: 620, groups: [{ type: 'armored_truck', count: 6, interval: 2.0, hpMult: 1.2 }, { type: 'scout', count: 16, interval: 0.42, delay: 1.5 }, { type: 'drone', count: 6, interval: 1.2, delay: 3.0 }] },
  { wave: 13, bonus: 510, note: 'EMP Drones Disrupt Towers!', groups: [{ type: 'stealth', count: 14, interval: 0.72, hpMult: 1.25 }, { type: 'drone', count: 7, interval: 1.0, delay: 2.0 }, { type: 'emp_drone', count: 2, interval: 4.5, delay: 4.0 }] },
  { wave: 14, bonus: 560, groups: [{ type: 'infantry', count: 18, interval: 0.48, hpMult: 1.4 }, { type: 'armored_truck', count: 7, interval: 1.9, hpMult: 1.3, delay: 1.0 }, { type: 'drone', count: 8, interval: 0.95, delay: 4.0 }] },
  { wave: 15, bonus: 640, note: 'EMP Drone Escort', groups: [{ type: 'stealth', count: 16, interval: 0.62, hpMult: 1.45 }, { type: 'emp_drone', count: 3, interval: 4.0, hpMult: 1.15, delay: 2.0 }, { type: 'armored_truck', count: 6, interval: 2.0, hpMult: 1.4, delay: 3.0 }] },
  { wave: 16, bonus: 720, groups: [{ type: 'scout', count: 24, interval: 0.32, hpMult: 1.5 }, { type: 'armored_truck', count: 8, interval: 1.7, hpMult: 1.5, delay: 1.5 }, { type: 'stealth', count: 12, interval: 0.65, hpMult: 1.5, delay: 3.0 }] },
  { wave: 17, bonus: 820, note: 'Heavy EMP Assault', groups: [{ type: 'drone', count: 12, interval: 0.7, hpMult: 1.45 }, { type: 'emp_drone', count: 4, interval: 3.6, hpMult: 1.25, delay: 2.5 }, { type: 'armored_truck', count: 10, interval: 1.5, hpMult: 1.65, delay: 1.0 }, { type: 'stealth', count: 16, interval: 0.55, hpMult: 1.6, delay: 2.0 }] },
  {
    wave: 18,
    bonus: 1500,
    note: 'Boss Incoming: Iron Juggernaut',
    groups: [
      { type: 'stealth', count: 10, interval: 0.75, hpMult: 1.5 },
      { type: 'emp_drone', count: 3, interval: 5.0, hpMult: 1.35, delay: 2.0 },
      { type: 'boss', count: 1, interval: 1.0, delay: 3.5 },
      { type: 'armored_truck', count: 6, interval: 2.2, hpMult: 1.6, delay: 7.0 },
    ],
  },
];

export const PMC_WAVES: WaveDefinition[] = [
  { wave: 1, bonus: 175, note: 'PMC Vanguard Detected', groups: [{ type: 'pmc_contractor', count: 7, interval: 1.15 }] },
  { wave: 2, bonus: 195, groups: [{ type: 'pmc_contractor', count: 10, interval: 0.95 }] },
  { wave: 3, bonus: 225, groups: [{ type: 'pmc_contractor', count: 13, interval: 0.82, hpMult: 1.05 }] },
  { wave: 4, bonus: 270, note: 'Riot Breachers Deployed', groups: [{ type: 'pmc_contractor', count: 9, interval: 0.85 }, { type: 'pmc_breacher', count: 3, interval: 2.3, delay: 2.5 }] },
  { wave: 5, bonus: 325, note: 'Cloaked PMC Recon Inbound', groups: [{ type: 'pmc_recon', count: 5, interval: 1.2 }, { type: 'pmc_contractor', count: 10, interval: 0.78, delay: 2.0 }] },
  { wave: 6, bonus: 365, groups: [{ type: 'pmc_breacher', count: 6, interval: 1.85 }, { type: 'pmc_recon', count: 6, interval: 1.0, delay: 3.0 }] },
  { wave: 7, bonus: 405, groups: [{ type: 'pmc_contractor', count: 16, interval: 0.62, hpMult: 1.15 }, { type: 'pmc_breacher', count: 5, interval: 1.9, delay: 2.0 }] },
  { wave: 8, bonus: 455, groups: [{ type: 'pmc_recon', count: 10, interval: 0.82, hpMult: 1.1 }, { type: 'pmc_breacher', count: 6, interval: 1.7, delay: 1.5 }] },
  { wave: 9, bonus: 525, note: 'PMC Assault Gunships!', groups: [{ type: 'pmc_gunship', count: 4, interval: 1.8 }, { type: 'pmc_contractor', count: 14, interval: 0.6, delay: 1.5 }] },
  { wave: 10, bonus: 580, groups: [{ type: 'pmc_gunship', count: 6, interval: 1.45 }, { type: 'pmc_recon', count: 10, interval: 0.8, hpMult: 1.2, delay: 2.0 }] },
  { wave: 11, bonus: 635, groups: [{ type: 'pmc_breacher', count: 10, interval: 1.35, hpMult: 1.2 }, { type: 'pmc_gunship', count: 6, interval: 1.4, delay: 2.5 }] },
  { wave: 12, bonus: 730, note: 'Mini-Boss: PMC Heavy APC', groups: [{ type: 'pmc_contractor', count: 12, interval: 0.65, hpMult: 1.25 }, { type: 'pmc_apc', count: 1, interval: 1.0, delay: 3.0 }, { type: 'pmc_breacher', count: 5, interval: 1.6, delay: 4.5 }] },
  { wave: 13, bonus: 590, groups: [{ type: 'pmc_recon', count: 14, interval: 0.68, hpMult: 1.3 }, { type: 'pmc_gunship', count: 8, interval: 1.1, hpMult: 1.15, delay: 2.0 }] },
  { wave: 14, bonus: 640, groups: [{ type: 'pmc_apc', count: 2, interval: 5.2, hpMult: 1.1 }, { type: 'pmc_breacher', count: 10, interval: 1.25, hpMult: 1.3, delay: 1.5 }] },
  { wave: 15, bonus: 710, note: 'Airborne EMP + Gunship Wing', groups: [{ type: 'pmc_gunship', count: 8, interval: 1.05, hpMult: 1.2 }, { type: 'emp_drone', count: 3, interval: 4.2, hpMult: 1.25, delay: 2.0 }, { type: 'pmc_recon', count: 12, interval: 0.62, hpMult: 1.35, delay: 2.5 }] },
  { wave: 16, bonus: 800, note: 'Mini-Boss: PMC Exo-Mech', groups: [{ type: 'pmc_exomech', count: 1, interval: 1.0, delay: 2.5 }, { type: 'pmc_contractor', count: 16, interval: 0.52, hpMult: 1.45 }, { type: 'pmc_breacher', count: 8, interval: 1.2, hpMult: 1.35, delay: 4.0 }] },
  { wave: 17, bonus: 860, groups: [{ type: 'pmc_apc', count: 3, interval: 4.0, hpMult: 1.25 }, { type: 'pmc_gunship', count: 10, interval: 0.9, hpMult: 1.3, delay: 2.0 }] },
  { wave: 18, bonus: 930, groups: [{ type: 'pmc_exomech', count: 2, interval: 6.2, hpMult: 1.05 }, { type: 'pmc_recon', count: 16, interval: 0.55, hpMult: 1.5, delay: 1.5 }] },
  { wave: 19, bonus: 1020, groups: [{ type: 'pmc_breacher', count: 16, interval: 0.9, hpMult: 1.55 }, { type: 'pmc_gunship', count: 12, interval: 0.78, hpMult: 1.35, delay: 2.0 }, { type: 'emp_drone', count: 3, interval: 4.0, hpMult: 1.35, delay: 4.0 }] },
  { wave: 20, bonus: 1120, note: 'Heavy Armor Column', groups: [{ type: 'pmc_apc', count: 4, interval: 3.4, hpMult: 1.4 }, { type: 'pmc_exomech', count: 2, interval: 5.5, hpMult: 1.2, delay: 3.0 }, { type: 'pmc_recon', count: 14, interval: 0.52, hpMult: 1.55, delay: 1.5 }] },
  { wave: 21, bonus: 1240, groups: [{ type: 'pmc_gunship', count: 14, interval: 0.65, hpMult: 1.5 }, { type: 'pmc_breacher', count: 18, interval: 0.78, hpMult: 1.65, delay: 1.0 }, { type: 'emp_drone', count: 4, interval: 3.8, hpMult: 1.45, delay: 3.0 }] },
  { wave: 22, bonus: 1380, groups: [{ type: 'pmc_exomech', count: 3, interval: 4.6, hpMult: 1.35 }, { type: 'pmc_apc', count: 4, interval: 3.2, hpMult: 1.5, delay: 2.0 }, { type: 'pmc_recon', count: 18, interval: 0.48, hpMult: 1.65, delay: 1.0 }] },
  { wave: 23, bonus: 1550, note: 'PMC Elite Guard', groups: [{ type: 'pmc_exomech', count: 3, interval: 4.2, hpMult: 1.5 }, { type: 'pmc_gunship', count: 16, interval: 0.6, hpMult: 1.6, delay: 1.5 }, { type: 'pmc_breacher', count: 16, interval: 0.7, hpMult: 1.75, delay: 2.5 }, { type: 'emp_drone', count: 4, interval: 3.6, hpMult: 1.5, delay: 4.0 }] },
  {
    wave: 24,
    bonus: 2800,
    note: 'FINAL BOSS: PMC Siege Titan',
    groups: [
      { type: 'pmc_recon', count: 12, interval: 0.65, hpMult: 1.6 },
      { type: 'emp_drone', count: 3, interval: 5.0, hpMult: 1.45, delay: 2.0 },
      { type: 'pmc_warlord', count: 1, interval: 1.0, delay: 3.5 },
      { type: 'pmc_apc', count: 3, interval: 4.8, hpMult: 1.5, delay: 7.5 },
      { type: 'pmc_exomech', count: 2, interval: 6.8, hpMult: 1.35, delay: 11.0 },
    ],
  },
];

export const ELITE_WAVES: WaveDefinition[] = [
  { wave: 1, bonus: 295, note: 'Black-Ops Syndicate Incursion!', groups: [{ type: 'syn_flanker', count: 6, interval: 1.2 }] },
  { wave: 2, bonus: 350, note: 'Hidden Syndicate Assassins!', groups: [{ type: 'syn_assassin', count: 5, interval: 1.3 }, { type: 'syn_flanker', count: 6, interval: 1.0, delay: 2.0 }] },
  { wave: 3, bonus: 405, groups: [{ type: 'syn_flanker', count: 10, interval: 0.85 }, { type: 'syn_assassin', count: 5, interval: 1.1, delay: 2.2 }] },
  { wave: 4, bonus: 475, note: 'Ironclad Corp Shielders Deployed!', groups: [{ type: 'iron_shielder', count: 4, interval: 2.1 }, { type: 'syn_flanker', count: 8, interval: 0.8, delay: 1.8 }] },
  { wave: 5, bonus: 555, groups: [{ type: 'syn_assassin', count: 9, interval: 0.85 }, { type: 'iron_shielder', count: 5, interval: 1.8, delay: 2.0 }] },
  { wave: 6, bonus: 620, groups: [{ type: 'syn_flanker', count: 14, interval: 0.65, hpMult: 1.1 }, { type: 'iron_shielder', count: 6, interval: 1.65, delay: 2.2 }] },
  { wave: 7, bonus: 715, note: 'Ironclad Rocketeers Target Towers!', groups: [{ type: 'iron_rocketeer', count: 4, interval: 2.2 }, { type: 'iron_shielder', count: 6, interval: 1.6, delay: 1.5 }] },
  { wave: 8, bonus: 825, note: 'Crimson Vultures Gunships Inbound!', groups: [{ type: 'vulture_gunship', count: 4, interval: 1.9 }, { type: 'syn_assassin', count: 8, interval: 0.8, delay: 1.8 }] },
  { wave: 9, bonus: 920, groups: [{ type: 'iron_rocketeer', count: 6, interval: 1.8 }, { type: 'vulture_gunship', count: 5, interval: 1.6, delay: 2.0 }, { type: 'syn_flanker', count: 12, interval: 0.6, delay: 1.0 }] },
  { wave: 10, bonus: 1025, note: 'Coordinated Triumvirate Probe', groups: [{ type: 'iron_shielder', count: 8, interval: 1.4, hpMult: 1.15 }, { type: 'syn_assassin', count: 10, interval: 0.72, delay: 1.5 }, { type: 'vulture_gunship', count: 6, interval: 1.4, delay: 2.5 }] },
  { wave: 11, bonus: 1160, note: 'Crimson Vulture Commander!', groups: [{ type: 'vulture_commander', count: 2, interval: 4.5 }, { type: 'syn_flanker', count: 14, interval: 0.55, hpMult: 1.2 }, { type: 'iron_rocketeer', count: 6, interval: 1.6, delay: 2.0 }] },
  { wave: 12, bonus: 1295, groups: [{ type: 'vulture_gunship', count: 8, interval: 1.15, hpMult: 1.15 }, { type: 'iron_shielder', count: 10, interval: 1.25, hpMult: 1.2, delay: 1.0 }, { type: 'vulture_commander', count: 2, interval: 4.2, delay: 3.0 }] },
  { wave: 13, bonus: 1060, groups: [{ type: 'syn_assassin', count: 16, interval: 0.55, hpMult: 1.25 }, { type: 'emp_drone', count: 3, interval: 4.2, hpMult: 1.35, delay: 2.0 }, { type: 'iron_rocketeer', count: 8, interval: 1.4, hpMult: 1.2, delay: 1.5 }] },
  { wave: 14, bonus: 1180, groups: [{ type: 'vulture_commander', count: 4, interval: 3.2, hpMult: 1.15 }, { type: 'vulture_gunship', count: 10, interval: 0.95, hpMult: 1.25, delay: 1.5 }, { type: 'iron_shielder', count: 12, interval: 1.05, hpMult: 1.3, delay: 1.0 }] },
  { wave: 15, bonus: 1400, note: 'Mini-Boss: Ironclad Siege Mech!', groups: [{ type: 'iron_mech', count: 1, interval: 1.0, delay: 2.0 }, { type: 'syn_flanker', count: 16, interval: 0.5, hpMult: 1.3 }, { type: 'iron_rocketeer', count: 8, interval: 1.35, hpMult: 1.25, delay: 3.5 }] },
  { wave: 16, bonus: 1540, groups: [{ type: 'syn_assassin', count: 18, interval: 0.48, hpMult: 1.4 }, { type: 'vulture_gunship', count: 12, interval: 0.85, hpMult: 1.35, delay: 1.5 }, { type: 'vulture_commander', count: 3, interval: 3.5, delay: 2.5 }] },
  { wave: 17, bonus: 1680, groups: [{ type: 'iron_shielder', count: 14, interval: 0.9, hpMult: 1.45 }, { type: 'iron_rocketeer', count: 10, interval: 1.2, hpMult: 1.35, delay: 1.0 }, { type: 'emp_drone', count: 4, interval: 3.8, hpMult: 1.5, delay: 2.5 }] },
  { wave: 18, bonus: 1850, groups: [{ type: 'iron_mech', count: 2, interval: 5.5, hpMult: 1.1 }, { type: 'vulture_gunship', count: 12, interval: 0.8, hpMult: 1.4, delay: 2.0 }, { type: 'syn_assassin', count: 14, interval: 0.5, hpMult: 1.45, delay: 3.0 }] },
  { wave: 19, bonus: 2050, groups: [{ type: 'vulture_commander', count: 6, interval: 2.6, hpMult: 1.3 }, { type: 'syn_flanker', count: 22, interval: 0.38, hpMult: 1.5, delay: 1.0 }, { type: 'iron_rocketeer', count: 12, interval: 1.05, hpMult: 1.45, delay: 2.0 }] },
  { wave: 20, bonus: 2300, note: 'Triumvirate Armored Surge', groups: [{ type: 'iron_mech', count: 3, interval: 4.8, hpMult: 1.2 }, { type: 'iron_shielder', count: 16, interval: 0.8, hpMult: 1.55, delay: 1.0 }, { type: 'emp_drone', count: 5, interval: 3.2, hpMult: 1.6, delay: 2.5 }] },
  { wave: 21, bonus: 2550, groups: [{ type: 'vulture_gunship', count: 16, interval: 0.65, hpMult: 1.55 }, { type: 'syn_assassin', count: 22, interval: 0.42, hpMult: 1.6, delay: 1.5 }, { type: 'vulture_commander', count: 5, interval: 2.6, hpMult: 1.4, delay: 2.5 }] },
  { wave: 22, bonus: 2800, groups: [{ type: 'iron_rocketeer', count: 16, interval: 0.82, hpMult: 1.6 }, { type: 'iron_mech', count: 3, interval: 4.2, hpMult: 1.35, delay: 2.0 }, { type: 'syn_flanker', count: 24, interval: 0.35, hpMult: 1.65, delay: 1.0 }] },
  { wave: 23, bonus: 3100, groups: [{ type: 'vulture_gunship', count: 18, interval: 0.58, hpMult: 1.65 }, { type: 'emp_drone', count: 5, interval: 3.2, hpMult: 1.7, delay: 1.5 }, { type: 'iron_shielder', count: 18, interval: 0.72, hpMult: 1.7, delay: 1.0 }] },
  { wave: 24, bonus: 3400, note: 'Black-Ops Shadow Blitz', groups: [{ type: 'syn_assassin', count: 28, interval: 0.34, hpMult: 1.75 }, { type: 'vulture_commander', count: 8, interval: 2.0, hpMult: 1.55, delay: 2.0 }, { type: 'iron_mech', count: 3, interval: 4.2, hpMult: 1.5, delay: 3.5 }] },
  { wave: 25, bonus: 3800, note: 'Heavy Mech Column', groups: [{ type: 'iron_mech', count: 5, interval: 3.4, hpMult: 1.55 }, { type: 'iron_rocketeer', count: 18, interval: 0.72, hpMult: 1.75, delay: 1.5 }, { type: 'vulture_gunship', count: 14, interval: 0.65, hpMult: 1.7, delay: 3.0 }] },
  { wave: 26, bonus: 4200, groups: [{ type: 'syn_flanker', count: 30, interval: 0.28, hpMult: 1.8 }, { type: 'vulture_commander', count: 10, interval: 1.7, hpMult: 1.7, delay: 1.5 }, { type: 'emp_drone', count: 6, interval: 3.0, hpMult: 1.8, delay: 3.0 }] },
  { wave: 27, bonus: 4700, groups: [{ type: 'vulture_gunship', count: 22, interval: 0.48, hpMult: 1.85 }, { type: 'iron_mech', count: 5, interval: 3.2, hpMult: 1.7, delay: 1.5 }, { type: 'syn_assassin', count: 24, interval: 0.36, hpMult: 1.9, delay: 2.5 }] },
  { wave: 28, bonus: 5200, groups: [{ type: 'iron_shielder', count: 24, interval: 0.55, hpMult: 1.95 }, { type: 'iron_rocketeer', count: 20, interval: 0.65, hpMult: 1.9, delay: 1.0 }, { type: 'vulture_commander', count: 10, interval: 1.6, hpMult: 1.8, delay: 2.5 }] },
  { wave: 29, bonus: 6000, note: 'Triumvirate Vanguard!', groups: [{ type: 'iron_mech', count: 6, interval: 2.8, hpMult: 1.85 }, { type: 'vulture_gunship', count: 20, interval: 0.48, hpMult: 2.0, delay: 1.0 }, { type: 'syn_assassin', count: 26, interval: 0.32, hpMult: 2.0, delay: 2.0 }, { type: 'emp_drone', count: 6, interval: 2.8, hpMult: 2.0, delay: 3.5 }] },
  {
    wave: 30,
    bonus: 9500,
    note: 'FINAL BOSS: Syndicate Triumvirate — Apex Warlord',
    groups: [
      { type: 'syn_assassin', count: 16, interval: 0.5, hpMult: 1.9 },
      { type: 'emp_drone', count: 4, interval: 4.5, hpMult: 1.8, delay: 2.0 },
      { type: 'elite_warlord', count: 1, interval: 1.0, delay: 3.5 },
      { type: 'vulture_commander', count: 6, interval: 2.6, hpMult: 1.8, delay: 6.5 },
      { type: 'vulture_gunship', count: 12, interval: 0.75, hpMult: 1.9, delay: 8.5 },
      { type: 'iron_mech', count: 3, interval: 5.5, hpMult: 1.8, delay: 11.0 },
    ],
  },
];

export const EXPERT_WAVES: WaveDefinition[] = [
  { wave: 1, bonus: 380, note: 'Globex Coalition Vanguard!', groups: [{ type: 'globex_shock', count: 6, interval: 1.15 }] },
  { wave: 2, bonus: 430, groups: [{ type: 'globex_shock', count: 8, interval: 0.95 }, { type: 'pmc_contractor', count: 6, interval: 0.8, delay: 2.0 }] },
  { wave: 3, bonus: 500, note: 'Globex Cloaked Stalkers Detected!', groups: [{ type: 'globex_stalker', count: 5, interval: 1.25 }, { type: 'globex_shock', count: 8, interval: 0.9, delay: 1.8 }] },
  { wave: 4, bonus: 580, groups: [{ type: 'iron_shielder', count: 5, interval: 1.85 }, { type: 'syn_flanker', count: 10, interval: 0.7, delay: 1.5 }] },
  { wave: 5, bonus: 660, groups: [{ type: 'globex_stalker', count: 8, interval: 0.9 }, { type: 'pmc_breacher', count: 6, interval: 1.35, delay: 2.0 }] },
  { wave: 6, bonus: 740, groups: [{ type: 'globex_shock', count: 12, interval: 0.65, hpMult: 1.1 }, { type: 'iron_rocketeer', count: 5, interval: 1.85, delay: 1.5 }] },
  { wave: 7, bonus: 865, note: 'Globex Assault Gunships Inbound!', groups: [{ type: 'globex_gunship', count: 4, interval: 1.85 }, { type: 'globex_shock', count: 10, interval: 0.7, delay: 1.8 }] },
  { wave: 8, bonus: 970, groups: [{ type: 'syn_assassin', count: 10, interval: 0.78 }, { type: 'vulture_gunship', count: 5, interval: 1.5, delay: 2.0 }, { type: 'globex_stalker', count: 6, interval: 1.0, delay: 2.8 }] },
  { wave: 9, bonus: 1080, groups: [{ type: 'pmc_apc', count: 2, interval: 4.6 }, { type: 'globex_shock', count: 14, interval: 0.58, hpMult: 1.15, delay: 1.0 }] },
  { wave: 10, bonus: 1240, note: 'Coalition Joint Strike!', groups: [{ type: 'globex_gunship', count: 6, interval: 1.3 }, { type: 'iron_rocketeer', count: 7, interval: 1.5, delay: 1.2 }, { type: 'vulture_commander', count: 2, interval: 4.0, delay: 3.0 }] },
  { wave: 11, bonus: 1405, groups: [{ type: 'globex_stalker', count: 12, interval: 0.62, hpMult: 1.2 }, { type: 'iron_shielder', count: 10, interval: 1.15, delay: 1.2 }] },
  { wave: 12, bonus: 1595, groups: [{ type: 'pmc_exomech', count: 2, interval: 5.5 }, { type: 'globex_gunship', count: 7, interval: 1.15, delay: 1.5 }, { type: 'globex_shock', count: 14, interval: 0.55, hpMult: 1.2, delay: 2.0 }] },
  { wave: 13, bonus: 1320, groups: [{ type: 'emp_drone', count: 3, interval: 4.0, hpMult: 1.3 }, { type: 'syn_assassin', count: 14, interval: 0.52, hpMult: 1.25, delay: 1.2 }, { type: 'globex_stalker', count: 10, interval: 0.65, hpMult: 1.2, delay: 2.5 }] },
  { wave: 14, bonus: 1550, note: 'Heavy Armor: Globex Siege Tank!', groups: [{ type: 'globex_tank', count: 1, interval: 1.0, delay: 2.0 }, { type: 'globex_shock', count: 16, interval: 0.48, hpMult: 1.25 }, { type: 'iron_rocketeer', count: 8, interval: 1.3, delay: 3.0 }] },
  { wave: 15, bonus: 1750, groups: [{ type: 'vulture_commander', count: 4, interval: 3.0, hpMult: 1.2 }, { type: 'globex_gunship', count: 9, interval: 0.95, hpMult: 1.2, delay: 1.0 }, { type: 'globex_stalker', count: 12, interval: 0.58, hpMult: 1.25, delay: 2.0 }] },
  { wave: 16, bonus: 1920, groups: [{ type: 'iron_mech', count: 2, interval: 5.2, hpMult: 1.15 }, { type: 'pmc_breacher', count: 14, interval: 0.78, hpMult: 1.35, delay: 1.2 }, { type: 'globex_tank', count: 1, interval: 1.0, delay: 4.5 }] },
  { wave: 17, bonus: 2100, groups: [{ type: 'emp_drone', count: 4, interval: 3.6, hpMult: 1.4 }, { type: 'globex_gunship', count: 11, interval: 0.85, hpMult: 1.28, delay: 1.5 }, { type: 'vulture_gunship', count: 8, interval: 0.9, hpMult: 1.3, delay: 2.5 }] },
  { wave: 18, bonus: 2350, note: 'Legacy Bosses Under Globex!', groups: [{ type: 'boss', count: 1, interval: 1.0, hpMult: 2.2 }, { type: 'globex_tank', count: 2, interval: 5.5, delay: 3.0 }, { type: 'globex_shock', count: 18, interval: 0.42, hpMult: 1.35, delay: 1.5 }] },
  { wave: 19, bonus: 2600, groups: [{ type: 'globex_stalker', count: 18, interval: 0.44, hpMult: 1.38 }, { type: 'syn_assassin', count: 16, interval: 0.46, hpMult: 1.4, delay: 1.5 }, { type: 'iron_rocketeer', count: 12, interval: 1.0, hpMult: 1.4, delay: 2.0 }] },
  { wave: 20, bonus: 2950, note: 'Globex Armored Division!', groups: [{ type: 'globex_tank', count: 3, interval: 4.4, hpMult: 1.15 }, { type: 'iron_mech', count: 2, interval: 5.0, hpMult: 1.25, delay: 2.0 }, { type: 'globex_gunship', count: 12, interval: 0.72, hpMult: 1.35, delay: 2.5 }] },
  { wave: 21, bonus: 3250, groups: [{ type: 'vulture_commander', count: 6, interval: 2.3, hpMult: 1.35 }, { type: 'globex_shock', count: 22, interval: 0.36, hpMult: 1.45, delay: 1.0 }, { type: 'emp_drone', count: 5, interval: 3.2, hpMult: 1.5, delay: 2.5 }] },
  { wave: 22, bonus: 3600, groups: [{ type: 'globex_gunship', count: 14, interval: 0.62, hpMult: 1.45 }, { type: 'pmc_exomech', count: 3, interval: 4.5, hpMult: 1.35, delay: 1.5 }, { type: 'globex_stalker', count: 18, interval: 0.4, hpMult: 1.48, delay: 2.0 }] },
  { wave: 23, bonus: 3950, groups: [{ type: 'iron_shielder', count: 20, interval: 0.62, hpMult: 1.6 }, { type: 'iron_rocketeer', count: 16, interval: 0.8, hpMult: 1.55, delay: 1.0 }, { type: 'globex_tank', count: 3, interval: 4.2, hpMult: 1.3, delay: 3.0 }] },
  { wave: 24, bonus: 4400, note: 'Mini-Boss: PMC Siege Titan!', groups: [{ type: 'pmc_warlord', count: 1, interval: 1.0, hpMult: 1.35, delay: 2.5 }, { type: 'globex_gunship', count: 14, interval: 0.6, hpMult: 1.55 }, { type: 'globex_stalker', count: 16, interval: 0.42, hpMult: 1.55, delay: 2.0 }] },
  { wave: 25, bonus: 4900, groups: [{ type: 'globex_tank', count: 4, interval: 3.6, hpMult: 1.4 }, { type: 'vulture_commander', count: 8, interval: 1.9, hpMult: 1.5, delay: 1.5 }, { type: 'emp_drone', count: 5, interval: 3.0, hpMult: 1.65, delay: 2.5 }] },
  { wave: 26, bonus: 5400, groups: [{ type: 'syn_assassin', count: 24, interval: 0.34, hpMult: 1.7 }, { type: 'globex_stalker', count: 22, interval: 0.35, hpMult: 1.65, delay: 1.0 }, { type: 'globex_gunship', count: 16, interval: 0.52, hpMult: 1.65, delay: 2.0 }] },
  { wave: 27, bonus: 6000, groups: [{ type: 'iron_mech', count: 5, interval: 3.3, hpMult: 1.55 }, { type: 'globex_tank', count: 4, interval: 3.6, hpMult: 1.5, delay: 2.0 }, { type: 'iron_rocketeer', count: 18, interval: 0.68, hpMult: 1.75, delay: 1.5 }] },
  { wave: 28, bonus: 6600, groups: [{ type: 'vulture_gunship', count: 20, interval: 0.48, hpMult: 1.8 }, { type: 'globex_gunship', count: 18, interval: 0.46, hpMult: 1.75, delay: 1.5 }, { type: 'emp_drone', count: 6, interval: 2.8, hpMult: 1.75, delay: 3.0 }] },
  { wave: 29, bonus: 7300, groups: [{ type: 'globex_shock', count: 30, interval: 0.28, hpMult: 1.85 }, { type: 'vulture_commander', count: 10, interval: 1.6, hpMult: 1.75, delay: 1.0 }, { type: 'globex_tank', count: 5, interval: 3.2, hpMult: 1.6, delay: 2.5 }] },
  { wave: 30, bonus: 8500, note: 'Triumvirate Warlord Escort!', groups: [{ type: 'elite_warlord', count: 1, interval: 1.0, hpMult: 1.05, delay: 2.5 }, { type: 'globex_gunship', count: 14, interval: 0.6, hpMult: 1.85, delay: 1.5 }, { type: 'globex_stalker', count: 18, interval: 0.38, hpMult: 1.85, delay: 3.0 }] },
  { wave: 31, bonus: 9200, groups: [{ type: 'globex_tank', count: 6, interval: 2.9, hpMult: 1.75 }, { type: 'iron_mech', count: 6, interval: 2.8, hpMult: 1.75, delay: 2.0 }, { type: 'emp_drone', count: 6, interval: 2.6, hpMult: 1.85, delay: 3.0 }] },
  { wave: 32, bonus: 10200, groups: [{ type: 'globex_gunship', count: 22, interval: 0.42, hpMult: 1.95 }, { type: 'vulture_commander', count: 12, interval: 1.4, hpMult: 1.9, delay: 1.0 }, { type: 'globex_stalker', count: 24, interval: 0.32, hpMult: 1.95, delay: 2.0 }] },
  { wave: 33, bonus: 11500, groups: [{ type: 'iron_rocketeer', count: 24, interval: 0.52, hpMult: 2.0 }, { type: 'globex_tank', count: 7, interval: 2.6, hpMult: 1.85, delay: 1.5 }, { type: 'iron_shielder', count: 24, interval: 0.48, hpMult: 2.05, delay: 1.0 }] },
  { wave: 34, bonus: 13200, note: 'Globex Extinction Wave!', groups: [{ type: 'globex_shock', count: 32, interval: 0.25, hpMult: 2.1 }, { type: 'globex_gunship', count: 22, interval: 0.4, hpMult: 2.1, delay: 1.0 }, { type: 'globex_tank', count: 7, interval: 2.5, hpMult: 2.0, delay: 2.0 }, { type: 'emp_drone', count: 7, interval: 2.5, hpMult: 2.0, delay: 3.5 }] },
  {
    wave: 35,
    bonus: 18500,
    note: 'FINAL BOSS: GLOBEX OVERLORD',
    groups: [
      { type: 'globex_stalker', count: 16, interval: 0.48, hpMult: 2.1 },
      { type: 'emp_drone', count: 5, interval: 4.0, hpMult: 2.0, delay: 2.0 },
      { type: 'globex_overlord', count: 1, interval: 1.0, delay: 3.5 },
      { type: 'globex_gunship', count: 14, interval: 0.68, hpMult: 2.1, delay: 6.5 },
      { type: 'globex_tank', count: 4, interval: 4.6, hpMult: 2.0, delay: 9.0 },
      { type: 'vulture_commander', count: 6, interval: 2.4, hpMult: 2.0, delay: 12.0 },
    ],
  },
];

export const PROJECT_MIRE_WAVES: WaveDefinition[] = [
  { wave: 1, bonus: 320, note: 'Project Mire · Recon Sniper Only!', groups: [{ type: 'mire_shambler', count: 6, interval: 1.1, hpMult: 0.75 }] },
  { wave: 2, bonus: 360, groups: [{ type: 'mire_shambler', count: 9, interval: 0.95, hpMult: 0.85 }] },
  { wave: 3, bonus: 420, groups: [{ type: 'mire_shambler', count: 12, interval: 0.82, hpMult: 0.95 }] },
  { wave: 4, bonus: 480, groups: [{ type: 'mire_shambler', count: 14, interval: 0.75, hpMult: 1.05 }] },
  { wave: 5, bonus: 560, note: 'Toxic Specimen Surge!', groups: [{ type: 'mire_shambler', count: 16, interval: 0.65, hpMult: 1.15 }] },
  { wave: 6, bonus: 650, note: 'Hidden Mire Stalkers!', groups: [{ type: 'mire_stalker', count: 6, interval: 1.15, hpMult: 0.9 }, { type: 'mire_shambler', count: 10, interval: 0.75, hpMult: 1.1, delay: 2.0 }] },
  { wave: 7, bonus: 740, groups: [{ type: 'mire_stalker', count: 8, interval: 0.95, hpMult: 1.0 }, { type: 'mire_shambler', count: 12, interval: 0.68, hpMult: 1.2, delay: 1.5 }] },
  { wave: 8, bonus: 850, groups: [{ type: 'mire_stalker', count: 11, interval: 0.82, hpMult: 1.1 }, { type: 'mire_shambler', count: 14, interval: 0.62, hpMult: 1.3, delay: 1.5 }] },
  { wave: 9, bonus: 960, note: 'Irradiated Brutes Inbound!', groups: [{ type: 'mire_brute', count: 2, interval: 3.4, hpMult: 0.9 }, { type: 'mire_stalker', count: 10, interval: 0.8, hpMult: 1.15, delay: 1.5 }] },
  { wave: 10, bonus: 1120, groups: [{ type: 'mire_brute', count: 3, interval: 3.0, hpMult: 1.0 }, { type: 'mire_shambler', count: 16, interval: 0.55, hpMult: 1.4, delay: 1.0 }] },
  { wave: 11, bonus: 1260, groups: [{ type: 'mire_stalker', count: 14, interval: 0.68, hpMult: 1.25 }, { type: 'mire_brute', count: 3, interval: 2.8, hpMult: 1.1, delay: 2.0 }] },
  { wave: 12, bonus: 1420, note: 'Acid Spitters Attack Base!', groups: [{ type: 'mire_spitter', count: 3, interval: 2.5, hpMult: 1.0 }, { type: 'mire_brute', count: 3, interval: 2.6, hpMult: 1.15, delay: 1.5 }, { type: 'mire_stalker', count: 10, interval: 0.7, hpMult: 1.25, delay: 2.0 }] },
  { wave: 13, bonus: 1600, groups: [{ type: 'mire_spitter', count: 4, interval: 2.1, hpMult: 1.1 }, { type: 'mire_shambler', count: 18, interval: 0.48, hpMult: 1.55, delay: 1.0 }] },
  { wave: 14, bonus: 1820, groups: [{ type: 'mire_brute', count: 5, interval: 2.4, hpMult: 1.25 }, { type: 'mire_stalker', count: 15, interval: 0.56, hpMult: 1.35, delay: 1.5 }] },
  { wave: 15, bonus: 2100, groups: [{ type: 'mire_spitter', count: 5, interval: 1.8, hpMult: 1.25 }, { type: 'mire_brute', count: 5, interval: 2.2, hpMult: 1.35, delay: 1.5 }, { type: 'mire_stalker', count: 14, interval: 0.55, hpMult: 1.4, delay: 2.5 }] },
  { wave: 16, bonus: 2400, note: 'Warning: Containment Flood Rising!', groups: [{ type: 'mire_brute', count: 6, interval: 2.0, hpMult: 1.45 }, { type: 'mire_spitter', count: 6, interval: 1.6, hpMult: 1.35, delay: 1.5 }] },
  { wave: 17, bonus: 2750, note: 'Move Defenses to High Ground!', groups: [{ type: 'mire_stalker', count: 18, interval: 0.46, hpMult: 1.55 }, { type: 'mire_brute', count: 6, interval: 1.9, hpMult: 1.5, delay: 1.5 }, { type: 'mire_spitter', count: 6, interval: 1.5, hpMult: 1.45, delay: 2.0 }] },
  { wave: 18, bonus: 3200, note: 'SECTOR SUBMERGED! CLIFF TOWERS ONLY!', groups: [{ type: 'mire_brute', count: 7, interval: 1.9, hpMult: 1.55 }, { type: 'mire_stalker', count: 18, interval: 0.48, hpMult: 1.6, delay: 1.2 }, { type: 'mire_spitter', count: 7, interval: 1.5, hpMult: 1.5, delay: 2.0 }] },
  { wave: 19, bonus: 3600, groups: [{ type: 'mire_stalker', count: 22, interval: 0.4, hpMult: 1.7 }, { type: 'mire_spitter', count: 8, interval: 1.4, hpMult: 1.6, delay: 1.5 }] },
  { wave: 20, bonus: 4100, groups: [{ type: 'mire_brute', count: 9, interval: 1.65, hpMult: 1.7 }, { type: 'mire_spitter', count: 8, interval: 1.3, hpMult: 1.65, delay: 1.5 }] },
  { wave: 21, bonus: 4650, groups: [{ type: 'mire_stalker', count: 24, interval: 0.36, hpMult: 1.8 }, { type: 'mire_brute', count: 8, interval: 1.6, hpMult: 1.78, delay: 1.0 }] },
  { wave: 22, bonus: 5250, groups: [{ type: 'mire_spitter', count: 10, interval: 1.2, hpMult: 1.8 }, { type: 'mire_brute', count: 10, interval: 1.5, hpMult: 1.85, delay: 1.5 }] },
  { wave: 23, bonus: 5950, groups: [{ type: 'mire_stalker', count: 26, interval: 0.34, hpMult: 1.9 }, { type: 'mire_spitter', count: 10, interval: 1.15, hpMult: 1.9, delay: 1.0 }, { type: 'mire_brute', count: 10, interval: 1.45, hpMult: 1.95, delay: 2.0 }] },
  { wave: 24, bonus: 6800, note: 'Upgrade Base Shield Before Wave 25!', groups: [{ type: 'mire_brute', count: 12, interval: 1.35, hpMult: 2.05 }, { type: 'mire_spitter', count: 12, interval: 1.1, hpMult: 2.0, delay: 1.5 }, { type: 'mire_stalker', count: 22, interval: 0.36, hpMult: 2.0, delay: 2.5 }] },
  {
    wave: 25,
    bonus: 12000,
    note: 'FINAL BOSS: SUBJECT-09 BIO-LEVIATHAN',
    groups: [
      { type: 'mire_leviathan', count: 1, interval: 1.0, delay: 2.5 },
      { type: 'mire_stalker', count: 16, interval: 0.48, hpMult: 2.0, delay: 1.0 },
      { type: 'mire_spitter', count: 8, interval: 1.8, hpMult: 1.95, delay: 5.0 },
      { type: 'mire_brute', count: 6, interval: 2.6, hpMult: 2.05, delay: 8.0 },
    ],
  },
];

export const HARBOR_LEVIATHAN_WAVES: WaveDefinition[] = [
  { wave: 1, bonus: 420, note: 'Harbor Dock · Defeat the Leviathan Boss!', groups: [{ type: 'infantry', count: 8, interval: 0.9, hpMult: 1.25 }, { type: 'scout', count: 4, interval: 0.75, hpMult: 1.2, delay: 2.5 }] },
  { wave: 2, bonus: 480, groups: [{ type: 'pmc_contractor', count: 8, interval: 0.85, hpMult: 1.15 }, { type: 'armored_truck', count: 2, interval: 3.2, hpMult: 1.2, delay: 2.0 }] },
  { wave: 3, bonus: 560, note: 'Stealth Raiders Inbound!', groups: [{ type: 'stealth', count: 8, interval: 0.95, hpMult: 1.35 }, { type: 'pmc_breacher', count: 6, interval: 0.9, hpMult: 1.2, delay: 1.5 }] },
  { wave: 4, bonus: 680, note: 'Air & Armor Pier Assault', groups: [{ type: 'drone', count: 8, interval: 0.9, hpMult: 1.3 }, { type: 'pmc_apc', count: 2, interval: 3.6, hpMult: 1.25, delay: 1.5 }] },
  { wave: 5, bonus: 820, groups: [{ type: 'iron_shielder', count: 6, interval: 1.2, hpMult: 1.15 }, { type: 'pmc_recon', count: 10, interval: 0.75, hpMult: 1.35, delay: 1.0 }] },
  { wave: 6, bonus: 980, groups: [{ type: 'pmc_gunship', count: 6, interval: 1.15, hpMult: 1.2 }, { type: 'iron_rocketeer', count: 5, interval: 1.6, hpMult: 1.2, delay: 1.5 }] },
  { wave: 7, bonus: 1180, note: 'Heavy Mech Escort!', groups: [{ type: 'pmc_exomech', count: 3, interval: 3.2, hpMult: 1.15 }, { type: 'syn_assassin', count: 10, interval: 0.7, hpMult: 1.2, delay: 1.2 }] },
  { wave: 8, bonus: 1450, groups: [{ type: 'iron_mech', count: 3, interval: 3.0, hpMult: 1.2 }, { type: 'vulture_gunship', count: 6, interval: 1.1, hpMult: 1.15, delay: 1.5 }] },
  { wave: 9, bonus: 1800, note: 'Abyssal Leviathan Surfacing Next Wave!', groups: [{ type: 'mire_brute', count: 6, interval: 2.0, hpMult: 1.15 }, { type: 'mire_stalker', count: 14, interval: 0.55, hpMult: 1.15, delay: 1.0 }] },
  {
    wave: 10,
    bonus: 5000,
    note: 'BOSS: ABYSSAL LEVIATHAN',
    groups: [
      { type: 'harbor_leviathan', count: 1, interval: 1.0, delay: 2.0 },
      { type: 'mire_stalker', count: 10, interval: 0.65, hpMult: 1.2, delay: 1.5 },
      { type: 'pmc_gunship', count: 4, interval: 1.8, hpMult: 1.25, delay: 5.0 },
    ],
  },
];

// ---------- DETOUR: STRANDED WORLD (Standalone Event · 13 Waves · 3 Alien Paths · Two Endings) ----------
export const DETOUR_WAVES: WaveDefinition[] = [
  { wave: 1, bonus: 380, note: 'CRASH SITE BREACH! 3 CONVERGING ALIEN PATHS', groups: [{ type: 'infantry', count: 9, interval: 1.5, hpMult: 0.85 }, { type: 'scout', count: 6, interval: 1.35, hpMult: 0.85, delay: 4.5 }] },
  { wave: 2, bonus: 440, note: 'Collect Dropped Scrap & Repair Dropship!', groups: [{ type: 'scout', count: 12, interval: 1.2, hpMult: 0.95 }, { type: 'mire_shambler', count: 6, interval: 1.4, hpMult: 0.75, delay: 3.5 }] },
  { wave: 3, bonus: 650, note: 'Carapace Skitterers Advancing!', groups: [{ type: 'mire_shambler', count: 9, interval: 1.45, hpMult: 0.82 }, { type: 'armored_truck', count: 3, interval: 3.5, hpMult: 0.85, delay: 4.0 }] },
  { wave: 4, bonus: 780, note: 'HEATWAVE SURGE · Stealth Stalkers Inbound!', groups: [{ type: 'mire_stalker', count: 6, interval: 1.9, hpMult: 0.65 }, { type: 'stealth', count: 6, interval: 1.75, hpMult: 0.8, delay: 3.5 }] },
  { wave: 5, bonus: 900, note: 'Airborne Scavengers Converging!', groups: [{ type: 'drone', count: 9, interval: 1.3, hpMult: 0.9 }, { type: 'mire_brute', count: 3, interval: 3.0, hpMult: 0.75, delay: 3.5 }] },
  { wave: 6, bonus: 920, note: 'Keep Repairing Ship Cannon & Thrusters!', groups: [{ type: 'pmc_breacher', count: 12, interval: 1.1, hpMult: 1.0 }, { type: 'pmc_apc', count: 3, interval: 3.1, hpMult: 0.95, delay: 4.0 }] },
  { wave: 7, bonus: 1120, note: 'ALIEN SURGE · Spitter Barrage!', groups: [{ type: 'mire_stalker', count: 12, interval: 1.25, hpMult: 0.85 }, { type: 'mire_spitter', count: 6, interval: 2.0, hpMult: 0.82, delay: 3.0 }] },
  { wave: 8, bonus: 1380, note: 'Heavy Armored Columns!', groups: [{ type: 'mire_brute', count: 6, interval: 2.6, hpMult: 0.85 }, { type: 'pmc_gunship', count: 6, interval: 1.45, hpMult: 0.9, delay: 3.0 }] },
  { wave: 9, bonus: 1680, note: 'Shielded Phalanx Incoming!', groups: [{ type: 'iron_shielder', count: 9, interval: 1.3, hpMult: 1.0 }, { type: 'pmc_exomech', count: 3, interval: 3.1, hpMult: 0.95, delay: 4.0 }] },
  { wave: 10, bonus: 2100, note: 'HEATWAVE PEAK · Finish Hull Repairs!', groups: [{ type: 'mire_brute', count: 6, interval: 2.2, hpMult: 0.92 }, { type: 'mire_spitter', count: 6, interval: 1.85, hpMult: 0.92, delay: 2.5 }, { type: 'vulture_gunship', count: 6, interval: 1.55, hpMult: 0.88, delay: 3.5 }] },
  {
    wave: 11,
    bonus: 2700,
    note: 'Escape Window Closing — Hold All 3 Lanes!',
    groups: [
      { type: 'iron_mech', count: 3, interval: 2.9, hpMult: 0.88 },
      { type: 'mire_stalker', count: 12, interval: 1.15, hpMult: 0.95, delay: 1.5 },
      { type: 'globex_gunship', count: 6, interval: 1.55, hpMult: 0.85, delay: 3.5 },
    ],
  },
  {
    wave: 12,
    bonus: 3600,
    note: 'PRE-FINALE: Finish 100% Ship Cannon Repair Before Wave 13!',
    groups: [
      { type: 'mire_brute', count: 6, interval: 2.2, hpMult: 0.95 },
      { type: 'iron_mech', count: 3, interval: 2.7, hpMult: 0.92, delay: 2.5 },
      { type: 'mire_stalker', count: 12, interval: 1.2, hpMult: 0.95, delay: 4.5 },
    ],
  },
  {
    wave: 13,
    bonus: 6500,
    note: 'WAVE 13 FINALE: THE WINGED ASTRAL SOVEREIGN · FIRE SHIP CANNON [E] AT ITS WINGS!',
    groups: [
      { type: 'astral_sovereign', count: 1, interval: 1.0, hpMult: 1.0, delay: 0.8 },
      { type: 'mire_stalker', count: 9, interval: 1.8, hpMult: 0.85, delay: 4.0 },
    ],
  },
];

// ---------- STORM SURGE / SUBMERGED (Separate Coastal Flood Event · 12 Waves) ----------
export const STORM_SURGE_WAVES: WaveDefinition[] = [
  { wave: 1, bonus: 320, note: 'COASTAL BAROMETER DROPPING — BUILD HIGH!', groups: [{ type: 'infantry', count: 8, interval: 1.4 }, { type: 'scout', count: 5, interval: 1.2, delay: 4.0 }] },
  { wave: 2, bonus: 380, note: 'Scout Patrols Along the Bridgehead!', groups: [{ type: 'scout', count: 10, interval: 1.1 }, { type: 'armored_truck', count: 2, interval: 3.2, delay: 4.5 }] },
  { wave: 3, bonus: 460, note: 'STORM SURGE WARNING · FLOODING IMMINENT!', groups: [{ type: 'pmc_breacher', count: 10, interval: 1.0 }, { type: 'drone', count: 6, interval: 1.3, delay: 3.0 }] },
  { wave: 4, bonus: 580, note: 'TIDE RISING — Protect Cliff & Boat Units!', groups: [{ type: 'pmc_apc', count: 3, interval: 3.0 }, { type: 'pmc_recon', count: 6, interval: 1.5, delay: 3.5 }] },
  { wave: 5, bonus: 720, note: 'Airborne Storm Raiders!', groups: [{ type: 'pmc_gunship', count: 8, interval: 1.2 }, { type: 'iron_shielder', count: 6, interval: 1.5, delay: 3.0 }] },
  { wave: 6, bonus: 860, note: 'Low-Ground Flooded — Hold the High Cliffs!', groups: [{ type: 'pmc_exomech', count: 3, interval: 3.0 }, { type: 'vulture_gunship', count: 6, interval: 1.4, delay: 3.5 }] },
  { wave: 7, bonus: 1020, note: 'Amphibious Assault Wave!', groups: [{ type: 'mire_brute', count: 5, interval: 2.2 }, { type: 'mire_stalker', count: 10, interval: 1.1, delay: 3.0 }] },
  { wave: 8, bonus: 1240, note: 'Stormwall Intensifying!', groups: [{ type: 'iron_mech', count: 3, interval: 2.8 }, { type: 'globex_gunship', count: 8, interval: 1.3, delay: 3.0 }] },
  { wave: 9, bonus: 1480, note: 'Heavy Naval Armor Inbound!', groups: [{ type: 'globex_tank', count: 4, interval: 2.8 }, { type: 'vulture_commander', count: 4, interval: 2.2, delay: 3.5 }] },
  { wave: 10, bonus: 1850, note: 'SECOND SURGE · TYPHOON DREADNOUGHT ESCORT!', groups: [{ type: 'iron_mech', count: 4, interval: 2.5 }, { type: 'mire_spitter', count: 6, interval: 1.7, delay: 3.0 }] },
  { wave: 11, bonus: 2200, note: 'Eye of the Storm Passing!', groups: [{ type: 'globex_tank', count: 5, interval: 2.4 }, { type: 'globex_gunship', count: 10, interval: 1.1, delay: 2.5 }] },
  { wave: 12, bonus: 4200, note: 'BOSS: TYPHOON DREADNOUGHT!', groups: [{ type: 'harbor_leviathan', count: 1, interval: 1.0, hpMult: 1.0, delay: 1.2 }, { type: 'pmc_gunship', count: 8, interval: 1.5, delay: 4.0 }] },
];

export const NIGHTMARE_WAVES: WaveDefinition[] = [
  ...EXPERT_WAVES.map((w) => ({
    ...w,
    bonus: Math.round(w.bonus * 1.18),
    groups: w.groups.map((g) => ({
      ...g,
      count: Math.max(1, Math.round(g.count * 1.15)),
      hpMult: (g.hpMult ?? 1) * 1.25,
    })),
  })),
  {
    wave: 36,
    bonus: 20500,
    note: 'NIGHTMARE: Drone Storm Escalation!',
    groups: [
      { type: 'globex_gunship', count: 24, interval: 0.36, hpMult: 2.35 },
      { type: 'emp_drone', count: 8, interval: 2.2, hpMult: 2.2, delay: 1.0 },
      { type: 'globex_tank', count: 8, interval: 2.2, hpMult: 2.15, delay: 2.0 },
    ],
  },
  {
    wave: 37,
    bonus: 22500,
    note: 'NIGHTMARE: Stalker Blackout Wave!',
    groups: [
      { type: 'globex_stalker', count: 28, interval: 0.28, hpMult: 2.45 },
      { type: 'syn_assassin', count: 26, interval: 0.3, hpMult: 2.4, delay: 1.0 },
      { type: 'iron_mech', count: 8, interval: 2.3, hpMult: 2.25, delay: 2.0 },
    ],
  },
  {
    wave: 38,
    bonus: 25000,
    note: 'NIGHTMARE: Twin Warlord Vanguard!',
    groups: [
      { type: 'elite_warlord', count: 2, interval: 7.5, hpMult: 1.3 },
      { type: 'vulture_commander', count: 14, interval: 1.2, hpMult: 2.35, delay: 1.5 },
      { type: 'globex_tank', count: 9, interval: 2.1, hpMult: 2.3, delay: 3.0 },
    ],
  },
  {
    wave: 39,
    bonus: 28500,
    note: 'NIGHTMARE: Final Perimeter Collapse!',
    groups: [
      { type: 'globex_shock', count: 36, interval: 0.22, hpMult: 2.6 },
      { type: 'globex_gunship', count: 26, interval: 0.34, hpMult: 2.55, delay: 1.0 },
      { type: 'pmc_warlord', count: 2, interval: 6.5, hpMult: 1.5, delay: 2.5 },
      { type: 'emp_drone', count: 9, interval: 2.0, hpMult: 2.5, delay: 3.5 },
    ],
  },
  {
    wave: 40,
    bonus: 36000,
    note: 'NIGHTMARE FINALE: ASHEN OVERLORD ARMADA',
    groups: [
      { type: 'globex_overlord', count: 1, interval: 1.0, hpMult: 1.45 },
      { type: 'elite_warlord', count: 1, interval: 1.0, hpMult: 1.35, delay: 5.0 },
      { type: 'globex_gunship', count: 22, interval: 0.45, hpMult: 2.6, delay: 2.5 },
      { type: 'globex_tank', count: 6, interval: 3.5, hpMult: 2.5, delay: 7.0 },
      { type: 'emp_drone', count: 6, interval: 2.8, hpMult: 2.5, delay: 9.0 },
    ],
  },
];

export function getWavesForDifficulty(diff: DifficultyId): WaveDefinition[] {
  if (diff === 'nightmare') return NIGHTMARE_WAVES;
  if (diff === 'expert') return EXPERT_WAVES;
  if (diff === 'elite') return ELITE_WAVES;
  return diff === 'intermediate' ? PMC_WAVES : WAVES;
}

export function getNightmareChapterWaves(chapter: number): WaveDefinition[] {
  const base = chapter <= 1 ? ELITE_WAVES : EXPERT_WAVES;
  const counts: Record<number, number> = { 1: 14, 2: 16, 3: 18, 4: 20 };
  const targetLen = counts[chapter] ?? 14;
  const hpScale = chapter === 1 ? 0.95 : chapter === 2 ? 1.05 : chapter === 3 ? 1.15 : 1.25;
  const result: WaveDefinition[] = [];
  for (let i = 0; i < targetLen; i++) {
    const srcIdx = Math.min(base.length - 1, Math.round((i / Math.max(1, targetLen - 1)) * (base.length - 1)));
    const src = base[srcIdx];
    const isFinal = i === targetLen - 1;
    result.push({
      wave: i + 1,
      bonus: Math.round(src.bonus * (1.05 + chapter * 0.12)),
      note: isFinal
        ? `NIGHTMARE CHAPTER ${chapter} FINAL BOSS!`
        : i === 0
        ? `NIGHTMARE CHAPTER ${chapter} BEGINS`
        : src.note,
      groups: src.groups.map((g) => ({
        ...g,
        count: Math.max(1, Math.round(g.count * (isFinal ? 1.15 : 1 + chapter * 0.05))),
        hpMult: (g.hpMult ?? 1) * hpScale,
      })),
    });
  }
  return result;
}
