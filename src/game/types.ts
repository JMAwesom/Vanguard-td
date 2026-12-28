import type { MusicTrack } from './audio';

export type MapId =
  | 'river_crossing'
  | 'desert_outpost'
  | 'military_base'
  | 'desert_insurgent_base'
  | 'harbor'
  | 'scrapyard_yard'
  | 'the_detour';

export type TowerType =
  | 'ranger'
  | 'gunboat'
  | 'barracks'
  | 'recon_sniper'
  | 'engineer'
  | 'mortar'
  | 'aa_gunner'
  | 'pmc_base'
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
  | 'contractor'
  | 'sonic_soldier'
  | 'first_responders'
  | 'marksman';

export type TargetPriority = 'first' | 'strongest' | 'closest';

export type DifficultyId = 'easy' | 'intermediate' | 'elite' | 'expert';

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
  | 'harbor_leviathan';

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
  | 'response_boat';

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
}

export interface TowerSnapshot {
  synergies?: { label: string; active: boolean }[];
  id: number;
  type: TowerType;
  name: string;
  topTier: number;
  bottomTier: number;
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
  trophyStacks?: number;
  trophyMaxStacks?: number;
  trophyDamageBonusPct?: number;
  shredPercent?: number;
  stripsAllResists?: boolean;
  killImmune?: boolean;
  headhunterCritCount?: number;
  headhunterSlowPercent?: number;
  leviathanMode?: 'water' | 'fire' | 'metal';
  leviathanSecondaryMode?: 'water' | 'fire' | 'metal';
  leviathanSplitTarget?: boolean;
  leviathanFreezePct?: number;
  voidEssence?: number;
  voidRoundHeal?: number;
  voidRoundCash?: number;
  voidBaseHpAdded?: number;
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

export const ONE_PATH_TOWERS: ReadonlySet<TowerType> =new Set<TowerType>(['cobalt_9', 'headhunter', 'leviathan', 'scrapyard', 'strike_team', 'void_miner', 'arbalist', 'meltdown', 'harvester', 'contractor', 'sonic_soldier', 'marksman']);

export function isOnePathTower(type: TowerType): boolean {
  return ONE_PATH_TOWERS.has(type);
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
    barracks: 880,
    recon_sniper: 390,
    engineer: 500,
    mortar: 560,
    aa_gunner: 480,
    pmc_base: 980,
    gunslinger: 440,
    assassin: 460,
    supply_truck: 680,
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
    contractor: 640,
    sonic_soldier: 520,
    first_responders: 760,
    marksman: 460,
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
    barracks: 'Digit3',
    recon_sniper: 'Digit4',
    engineer: 'Digit5',
    mortar: 'Digit6',
    aa_gunner: 'Digit7',
    pmc_base: 'Digit8',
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
    contractor: 'KeyC',
    sonic_soldier: 'KeyV',
    first_responders: 'KeyR',
    marksman: 'KeyX',
  },
  airstrike: 'KeyQ',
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
}

export const TIER6_UPGRADES: Record<TowerType, Tier6Info> = {
  ranger: {
    name: 'Vanguard Commando',
    cost: 38000,
    summary: 'Rapid LMG + micro-rockets + high-DPS DMR precision rounds + Hidden Detection',
    challengeId: 'bootcamp_endurance',
  },
  gunboat: {
    name: 'Dreadnought Cruiser',
    cost: 48000,
    summary: 'Simultaneous cannons, rocket salvos & Greek Fire AoE + Hidden & Flying Detection',
    challengeId: 'naval_blockade',
  },
  barracks: {
    name: 'Taskforce HQ',
    cost: 58000,
    summary: 'Deploys NVG 5-Burst Squads + Railtroopers + Quad Rockets + Shielders + Flamethrowers',
    challengeId: 'hold_the_line',
  },
  recon_sniper: {
    name: 'Ghost Marksman',
    cost: 46000,
    summary: 'Prone NVG Anti-Materiel piercing shots + Recon Tag/Reveal (+45% dmg, no fire)',
    challengeId: 'night_watch',
  },
  engineer: {
    name: 'Apex Robotics',
    cost: 50000,
    summary: '3 Rocket Sentries + Repair Drone + Napalm/Thermite clusters + 20% Reload Aura',
    challengeId: 'engineers_despair',
  },
  mortar: {
    name: 'Doomsday Battery',
    cost: 54000,
    summary: '12-Rocket Skyburst MLRS leaving Napalm fire pools, stun & Hidden Reveal',
    challengeId: 'danger_close',
  },
  aa_gunner: {
    name: 'Aegis Sky-Fortress',
    cost: 44000,
    summary: 'Homing SAM Missiles + Twin Rotary Dragon’s Breath Flak + Command Radar Aura',
    challengeId: 'no_fly_zone',
  },
  pmc_base: {
    name: 'Omega Legion',
    cost: 59500,
    summary: '8 Elite NVG Contractors + Shotgun/Rocket Specialists + Heavy Battle Tanks',
    challengeId: 'corporate_takeover',
  },
  gunslinger: {
    name: 'Legend of the West',
    cost: 40000,
    summary: 'High Noon draw + 50% Mark & Bounty Cash + Dual-Revolver & High-Caliber Precision',
    challengeId: 'high_noon_showdown',
  },
  assassin: {
    name: 'Apex Phantom',
    cost: 59000,
    summary: 'Permanently Cloaked Explosive Sniper + high Stealth Damage + Rifle, Sniper & Knife/Pistol squads (100% Loyal)',
    challengeId: 'silent_contract',
  },
  supply_truck: {
    name: 'Vanguard Dreadnought Convoy',
    cost: 56000,
    summary: 'Dual MG + Rocket Barrage + Hidden Radar + Rapid Repair + 100% Betrayal Immunity + +35% Reload/ROF & +30% HP Aura + Supply Cash Drops',
    challengeId: 'supply_line_siege',
  },
  jtac: {
    name: 'Sky-Marshal Command',
    cost: 58000,
    summary: 'Calls A-10 Warthog Gunships (Gatling + Rockets) AND Napalm Carpet Bombers + Illumination Flares + Hidden Detection sidearm',
    challengeId: 'danger_close_airspace',
  },
  drone_operator: {
    name: 'Swarm-Lord Command',
    cost: 58500,
    summary: 'Reaper Gunship + Heavy FPV Strike Drones + 3 Solaris Thermal/Incendiary Drones (Guided Rockets, Napalm Burn, +25% Mark & Hidden Aura)',
    challengeId: 'drone_blackout',
  },
  cobalt_9: {
    name: 'Apex Fabrication (Locked)',
    cost: 99999,
    summary: 'Fabricated tower — Tier 6 Apex blueprint coming in a future foundry expansion',
    challengeId: '',
  },
  headhunter: {
    name: 'Apex Fabrication (Locked)',
    cost: 99999,
    summary: 'Fabricated tower — Tier 6 Apex blueprint coming in a future foundry expansion',
    challengeId: '',
  },
  leviathan: {
    name: 'Abyssal Sovereign (Locked)',
    cost: 99999,
    summary: 'Challenge tower — Tier 6 blueprint coming in a future expansion',
    challengeId: '',
  },
  scrapyard: {
    name: 'Omega Foundry (Locked)',
    cost: 99999,
    summary: 'Unlockable Elite tower — Tier 6 blueprint coming in a future expansion',
    challengeId: '',
  },
  strike_team: {
    name: 'Vanguard Command (Locked)',
    cost: 99999,
    summary: 'Contract tower — Tier 6 blueprint coming in a future expansion',
    challengeId: '',
  },
  void_miner: {
    name: 'Void Singularity (Locked)',
    cost: 99999,
    summary: 'Expert tower — Tier 6 blueprint coming in a future expansion',
    challengeId: '',
  },
  arbalist: {
    name: 'Siege Ballista (Locked)',
    cost: 99999,
    summary: 'Contract tower — Tier 6 blueprint coming in a future expansion',
    challengeId: '',
  },
  meltdown: {
    name: 'Solar Cataclysm (Locked)',
    cost: 99999,
    summary: 'Event tower — Tier 6 blueprint coming in a future expansion',
    challengeId: '',
  },
  harvester: {
    name: 'Omnisiphon Array (Locked)',
    cost: 99999,
    summary: 'Expert tower — Tier 6 blueprint coming in a future expansion',
    challengeId: '',
  },
  contractor: {
    name: 'Black-Site Director (Locked)',
    cost: 99999,
    summary: 'Intermediate tower — Tier 6 blueprint coming in a future expansion',
    challengeId: '',
  },
  sonic_soldier: {
    name: 'Resonance Vanguard (Locked)',
    cost: 99999,
    summary: 'Advanced tower — Tier 6 blueprint coming in a future expansion',
    challengeId: '',
  },
  first_responders: {
    name: 'Federal Emergency Command (Locked)',
    cost: 99999,
    summary: 'Support spawner — Tier 6 blueprint coming in a future expansion',
    challengeId: '',
  },
  marksman: {
    name: 'Atom-Breaker Overwatch (Locked)',
    cost: 99999,
    summary: 'Project Mire reward — Tier 6 blueprint coming in a future expansion',
    challengeId: '',
  },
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
  speed: 1 | 2;
  paused: boolean;
  muted: boolean;
  musicMuted: boolean;
  musicTrack: MusicTrack | null;
  musicVolume?: number;
  sfxVolume?: number;
  musicPreviewTrack?: MusicTrack | null;
  musicLayer?: 'lobby' | 'build' | 'combat' | 'boss';
  effectsQuality?: 'low' | 'high';
  counts: Record<TowerType, number>;
  selectedBuild: TowerType | null;
  selectedTower: TowerSnapshot | null;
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
  bossScanner: {
    active: boolean;
    name: string;
    hp: number;
    maxHp: number;
    armor: number;
    isSiegeTitan: boolean;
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
    worldX: number;
    worldZ: number;
  };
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
  roadHalfWidth: number;
  cliffZones: CliffZone[];
  riverSegments?: { x1: number; z1: number; x2: number; z2: number; halfWidth: number }[];
  riverPoints?: Vec2[];
  riverHalfWidth?: number;
  cameraTarget: { x: number; z: number };
  cameraDistance: number;
  bounds: { minX: number; maxX: number; minZ: number; maxZ: number };
}

export const MAP_DEFINITIONS: Record<MapId, MapDefinition> = {
  the_detour: {
    id: 'the_detour',
    name: 'The Detour',
    terrainNote: 'Hot Planet · Crash Site',
    hasWater: true,
    skyColor: 0x3b170e,
    fogColor: 0x5c2212,
    fogDensity: 0.0105,
    groundColor: 0x612f1f,
    accentColor: 0x3a1a12,
    waterColor: 0x157f8c,
    roadColor: 0x2e2320,
    waypoints: [
      { x: -29, z: 0 },
      { x: 24, z: 0 },
    ],
    roadHalfWidth: 5.8,
    riverPoints: [
      { x: -22, z: 12.2 },
      { x: -6, z: 11.8 },
      { x: 8, z: 11.8 },
      { x: 18, z: 12.2 },
    ],
    riverHalfWidth: 4.1,
    cliffZones: [
      { x: -16, z: -11.5, width: 6.4, depth: 5.0, height: 2.5, shape: 'mesa' },
      { x: 4, z: -11.8, width: 6.8, depth: 5.0, height: 2.8, shape: 'mesa' },
    ],
    cameraTarget: { x: 0, z: 1 },
    cameraDistance: 46,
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
    summary: 'Magazine infantry · LMG or DMR',
    hotkey: '1',
  },
  gunboat: {
    type: 'gunboat',
    name: 'Gunboat',
    cost: 490,
    limit: 4,
    placement: 'water',
    range: 12.5,
    footprint: 1.85,
    summary: 'Water only · Rockets or Greek Fire',
    hotkey: '2',
  },
  barracks: {
    type: 'barracks',
    name: 'Barracks',
    cost: 420,
    limit: 4,
    placement: 'land',
    range: 5.5,
    footprint: 2.25,
    summary: 'Spawns squads marching down path',
    hotkey: '3',
  },
  recon_sniper: {
    type: 'recon_sniper',
    name: 'Recon Sniper',
    cost: 800,
    limit: 4,
    placement: 'cliff',
    range: 22.5,
    footprint: 1.4,
    summary: 'Cliff only · Piercing or Reveal Rounds',
    hotkey: '4',
  },
  engineer: {
    type: 'engineer',
    name: 'Engineer',
    cost: 390,
    limit: 4,
    placement: 'land',
    range: 9.5,
    footprint: 1.4,
    summary: 'Land · Sentries or Repair Drone & Thermite',
    hotkey: '5',
  },
  mortar: {
    type: 'mortar',
    name: 'Mortar Team',
    cost: 780,
    limit: 3,
    placement: 'land',
    range: 24.0,
    footprint: 1.85,
    summary: 'Land · Parabolic AoE, MLRS or Incendiary',
    hotkey: '6',
  },
  aa_gunner: {
    type: 'aa_gunner',
    name: 'AA Gunner',
    cost: 440,
    limit: 4,
    placement: 'land',
    range: 18.0,
    footprint: 1.5,
    summary: 'Land · Anti-Air priority, SAMs or Radar Flak',
    hotkey: '7',
  },
  pmc_base: {
    type: 'pmc_base',
    name: 'PMC Base',
    cost: 590,
    limit: 3,
    placement: 'land',
    range: 5.5,
    footprint: 2.35,
    summary: 'Land · Conscripts, Specialists & Battle Tanks',
    hotkey: '8',
  },
  gunslinger: {
    type: 'gunslinger',
    name: 'Gunslinger',
    cost: 360,
    limit: 4,
    placement: 'land',
    range: 16.5,
    footprint: 1.25,
    summary: 'Land · Bounty quick-draw or Frontier Arsenal',
    hotkey: '9',
  },
  assassin: {
    type: 'assassin',
    name: 'Assassin',
    cost: 560,
    limit: 4,
    placement: 'both',
    range: 15.0,
    footprint: 1.25,
    summary: 'Land & Cliff · Cloaked sniper/pistol + loyal stealth spawns',
    hotkey: '0',
  },
  supply_truck: {
    type: 'supply_truck',
    name: 'Supply Truck',
    cost: 520,
    limit: 2,
    placement: 'land',
    range: 13.5,
    footprint: 2.2,
    summary: 'Land · Reload, repair & morale aura convoy',
    hotkey: '-',
  },
  jtac: {
    type: 'jtac',
    name: 'JTAC',
    cost: 850,
    limit: 3,
    placement: 'both',
    range: 14.5,
    footprint: 1.25,
    summary: 'Land & Cliff · A-10 Warthog strikes or Napalm & Flares',
    hotkey: '=',
  },
  drone_operator: {
    type: 'drone_operator',
    name: 'Drone Operator',
    cost: 800,
    limit: 3,
    placement: 'both',
    range: 15.0,
    footprint: 1.25,
    summary: 'Land & Cliff · FPV Strike Gunships or Thermal Incendiary Drones',
    hotkey: '[',
  },
  cobalt_9: {
    type: 'cobalt_9',
    name: 'Cobalt-9',
    cost: 2600,
    limit: 4,
    placement: 'both',
    range: 24.0,
    footprint: 1.35,
    summary: 'Fabricated · Adaptive Minigun/Assault & Armor-Piercing Railgun',
    hotkey: ']',
  },
  headhunter: {
    type: 'headhunter',
    name: 'Headhunter',
    cost: 700,
    limit: 20,
    placement: 'land',
    range: 7.0,
    footprint: 1.25,
    summary: 'Void melee · Splash, x2 vs Defense, 5th Crit, 25% Slow & Kill Immune',
    hotkey: '\\',
  },
  leviathan: {
    type: 'leviathan',
    name: 'Leviathan',
    cost: 4950,
    limit: 8,
    placement: 'land',
    range: 30.0,
    footprint: 1.5,
    summary: 'Challenge · Switchable Water Freeze, Fire Melt & Metal Pure DPS Beam',
    hotkey: ';',
  },
  scrapyard: {
    type: 'scrapyard',
    name: 'Scrapyard',
    cost: 635,
    limit: 4,
    placement: 'land',
    range: 5.5,
    footprint: 2.35,
    summary: 'Spawns spare vehicles, trucks & mounted gunners',
    hotkey: "'",
  },
  strike_team: {
    type: 'strike_team',
    name: 'Strike Team',
    cost: 700,
    limit: 1,
    placement: 'land',
    range: 5.5,
    footprint: 2.55,
    summary: 'Contract · Deploys squads, turret vehicles & minigun/rocket Mechs',
    hotkey: '/',
  },
  void_miner: {
    type: 'void_miner',
    name: 'Voidminer',
    cost: 685,
    limit: 4,
    placement: 'land',
    range: 6.0,
    footprint: 1.3,
    summary: 'Melee drill · Extracts Void Essence to heal & overheal base max HP + cash',
    hotkey: ',',
  },
  arbalist: {
    type: 'arbalist',
    name: 'Arbalist',
    cost: 680,
    limit: 8,
    placement: 'both',
    range: 24.0,
    footprint: 1.25,
    summary: 'Contract · Land & Cliff · Embeds explosive bolts for chain detonation',
    hotkey: '.',
  },
  meltdown: {
    type: 'meltdown',
    name: 'Meltdown',
    cost: 5000,
    limit: 2,
    placement: 'land',
    range: 36.0,
    footprint: 1.55,
    summary: 'Event · Molten shells slow 20%, ignite, spawn cluster bombs & napalm strike',
    hotkey: 'M',
  },
  harvester: {
    type: 'harvester',
    name: 'Harvester',
    cost: 5000,
    limit: 4,
    placement: 'land',
    range: 23.0,
    footprint: 1.4,
    summary: 'Expert · Boosts nearby towers +25% DMG/Range & siphons their damage types',
    hotkey: 'H',
  },
  contractor: {
    type: 'contractor',
    name: 'Contractor',
    cost: 600,
    limit: 4,
    placement: 'land',
    range: 22.0,
    footprint: 1.35,
    summary: 'Intermediate · Spawns prisoners & trained killers while firing a rapid machine pistol',
    hotkey: 'C',
  },
  sonic_soldier: {
    type: 'sonic_soldier',
    name: 'Sonic Soldier',
    cost: 700,
    limit: 8,
    placement: 'land',
    range: 24.0,
    footprint: 1.25,
    summary: 'Advanced · Piercing slowing soundwaves & overcharged sticky Sonic Booms (cap 3/enemy)',
    hotkey: 'V',
  },
  first_responders: {
    type: 'first_responders',
    name: 'First Responders',
    cost: 650,
    limit: 4,
    placement: 'any',
    range: 22.0,
    footprint: 1.4,
    summary: 'Amphibious (Land/Water/Cliff) · Spawns Police, Riot, SWAT & Healer Boats · Rescues drowned units for $',
    hotkey: 'R',
  },
  marksman: {
    type: 'marksman',
    name: 'Marksman',
    cost: 750,
    limit: 4,
    placement: 'cliff',
    range: 26.0,
    footprint: 1.38,
    summary: 'Project Mire Reward · Cliff only · Sniper → Laser Sniper → Nuclear Sniper',
    hotkey: 'X',
  },
};

export const RANGER_TOP_UPGRADES: UpgradeInfo[] = [
  { name: 'Extended Mag', cost: 250, summary: '16 → 28 mag, faster base rifle fire rate' },
  { name: 'Rapid Receiver', cost: 550, summary: 'Base rifle stat boost · 45 mag & faster ROF' },
  { name: 'Rocket Gunner', cost: 1450, summary: 'LMG swap · Ballistic micro-rockets + 75 mag (No Hidden)' },
  { name: 'Barrage LMG', cost: 6600, summary: 'Twin drum MG + frequent AoE rockets, 110 mag' },
  { name: 'Aegis Vulcan', cost: 15200, summary: '160 mag rotary MG + heavy rocket salvos' },
];

export const RANGER_BOTTOM_UPGRADES: UpgradeInfo[] = [
  { name: 'Match Barrel', cost: 250, summary: 'Base rifle stat boost · Higher damage & range' },
  { name: 'Tactical Optic', cost: 560, summary: 'Base rifle stat boost · High damage, tighter mag' },
  { name: 'Marksman DMR', cost: 1550, summary: 'DMR swap · Hidden Detection + high ballistic damage', grantsHidden: true },
  { name: 'Heavy DMR', cost: 6900, summary: 'Armor-piercing single-target rounds + extended range', grantsHidden: true },
  { name: 'Ghost Sniper', cost: 15800, summary: 'Extreme range · Massive single-target ballistic shots', grantsHidden: true },
];

export const GUNBOAT_TOP_UPGRADES: UpgradeInfo[] = [
  { name: 'Twin Mounts', cost: 340, summary: 'Base deck gun · Faster bullet ROF & damage' },
  { name: 'Heavy Receiver', cost: 720, summary: 'Base deck gun · Higher damage, range & mag' },
  { name: 'Assault Craft', cost: 1950, summary: 'Unlocks AoE rocket salvos + rapid autocannon' },
  { name: 'Strike Corvette', cost: 8200, summary: 'Dual rocket salvos & wide splash (hits Flying)' },
  { name: 'Storm Frigate', cost: 18500, summary: 'Relentless bullet & missile barrage' },
];

export const GUNBOAT_BOTTOM_UPGRADES: UpgradeInfo[] = [
  { name: 'Deck Refit', cost: 320, summary: 'Base deck gun · Stronger bullets & longer range' },
  { name: 'Pressurized Feed', cost: 690, summary: 'Base deck gun · Faster ROF & larger magazine' },
  { name: 'Greek Fire Boat', cost: 1850, summary: 'Unlocks Greek Fire cone & Burn DoT (No Hidden/Air)' },
  { name: 'Inferno Barge', cost: 7900, summary: 'Intense continuous DoT & longer burn' },
  { name: 'Solar Pyre', cost: 17800, summary: 'Scorching naval fire melts armor' },
];

export const BARRACKS_TOP_UPGRADES: UpgradeInfo[] = [
  { name: 'Partner Up', cost: 310, summary: 'Spawns 2 Pistoleeros per cycle' },
  { name: 'Burst Rifles', cost: 690, summary: 'Replaces pistols with 3-round burst rifles' },
  { name: 'Rocket Fireteam', cost: 2100, summary: 'Spawns 4 burst soldiers with micro-rockets' },
  { name: 'NVG Squad', cost: 8800, summary: '5-round bursts + rockets · Hidden Detection', grantsHidden: true },
  { name: 'Railtroopers', cost: 21500, summary: 'Adds 2 Railtroopers / 60s (max 4 alive)', grantsHidden: true },
];

export const BARRACKS_BOTTOM_UPGRADES: UpgradeInfo[] = [
  { name: 'Quick Muster', cost: 290, summary: 'Reduces unit spawn interval (12s → 9.5s)' },
  { name: 'Forward Relay', cost: 620, summary: 'Faster deployment interval (9.5s → 7.5s)' },
  { name: 'Quad Rocket', cost: 1950, summary: '4-rocket AoE burst trooper + reload' },
  { name: 'Riot Shielder', cost: 8100, summary: 'Spawns Shielder / 25s (Enemy_HP / 30 collision)' },
  { name: 'Flamethrower', cost: 19200, summary: 'Spawns slow Flamethrower applying heavy Burn DoT' },
];

export const RECON_SNIPER_TOP_UPGRADES: UpgradeInfo[] = [
  { name: 'Match Ammo', cost: 360, summary: 'Base sniper stat boost · Higher damage & range' },
  { name: 'Padded Stock', cost: 720, summary: 'Base sniper stat boost · Faster reload & damage' },
  { name: 'Anti-Materiel Sniper', cost: 2100, summary: 'Heavy rifle · Pierces 2 · Unlocks Flare Gun ability (10s Hidden Reveal)' },
  { name: 'Heavy Ordnance Rounds', cost: 8600, summary: 'Armor-piercing, pierces 3 · Upgrades ability to Radar (30s Hidden Reveal)' },
  { name: 'NVG Elite Sniper', cost: 19800, summary: 'Equips NVG · Passive Hidden + 30s Radar ability, pierces 4', grantsHidden: true },
];

export const RECON_SNIPER_BOTTOM_UPGRADES: UpgradeInfo[] = [
  { name: 'Quick Bolt', cost: 340, summary: 'Base sniper stat boost · Slightly faster reload & damage' },
  { name: 'Tactical Sling', cost: 680, summary: 'Base sniper stat boost · Higher damage & tighter recoil' },
  { name: 'Recon Semi-Auto', cost: 1950, summary: 'Semi-auto +20% mark · Unlocks Flare Gun ability (10s Hidden Reveal)' },
  { name: 'Tactical Designator', cost: 7900, summary: '12 mag, +28% dmg mark · Upgrades ability to Radar (30s Hidden Reveal)' },
  { name: 'Spec-Ops Marksman', cost: 18400, summary: '16 mag, +38% dmg mark · Permanent Hidden + 30s Radar', grantsHidden: true },
];

export const ENGINEER_TOP_UPGRADES: UpgradeInfo[] = [
  { name: 'Calibrated Sidearm', cost: 260, summary: 'Base pistol stat boost · Higher damage & fire rate' },
  { name: 'Extended Clip', cost: 560, summary: 'Base pistol stat boost · Larger mag, range & faster reload' },
  { name: 'Sentry Deployment', cost: 1800, summary: 'SMG swap · Deploys automated Sentry Turret (max 1)' },
  { name: 'Rocket Sentry', cost: 7600, summary: 'Max 2 Sentries · Adds splash rockets (hits Flying)' },
  { name: 'Heavy Defense Network', cost: 17500, summary: 'Max 3 Heavy Sentries · Dual barrels, radar & Hidden Detection', grantsHidden: true },
];

export const ENGINEER_BOTTOM_UPGRADES: UpgradeInfo[] = [
  { name: 'Tactical Barrel', cost: 250, summary: 'Base pistol stat boost · Higher damage & range' },
  { name: 'Quick Loader', cost: 550, summary: 'Base pistol stat boost · Faster reload & pistol ROF' },
  { name: 'Combat Mechanic', cost: 1720, summary: 'Repair Drone heals squads & towers (Elite) + Thermite fire pools' },
  { name: 'Sapper Support', cost: 7400, summary: 'Faster Thermite, stronger Burn & +10% nearby reload speed' },
  { name: 'Master Combat Engineer', cost: 16900, summary: 'Thermite clusters, wide healing & +20% nearby reload speed' },
];

export const MORTAR_TOP_UPGRADES: UpgradeInfo[] = [
  { name: 'HE Warheads', cost: 340, summary: 'Base mortar stat boost · Higher shell damage & splash' },
  { name: 'Quick Traverse', cost: 690, summary: 'Base mortar stat boost · Longer range & faster reload' },
  { name: 'Rocket Pod', cost: 2350, summary: 'MLRS swap · 4-rocket homing salvo · 2.5s lock-in · Low AoE (No Stun / No Hidden)' },
  { name: 'Heavy Rocket Barrage', cost: 9800, summary: '8-rocket homing salvo · 2.5s lock-in · Armor bonus · Low AoE (No Stun)' },
  { name: 'Skyburst MLRS', cost: 23800, summary: '12-rocket homing salvo · 2.5s lock-in · Hits Flying · Precision low-AoE (No Stun)' },
];

export const MORTAR_BOTTOM_UPGRADES: UpgradeInfo[] = [
  { name: 'Refined Propellant', cost: 320, summary: 'Base mortar stat boost · Higher damage & shell range' },
  { name: 'Rapid Loader Crew', cost: 660, summary: 'Base mortar stat boost · Faster reload & wider blast' },
  { name: 'White Phosphorus', cost: 2200, summary: 'Shells leave 4s Fire/Burn zone applying Burn DoT' },
  { name: 'Thermobaric Mortar', cost: 9200, summary: 'Larger fire pool, stronger Burn & slows enemies inside' },
  { name: 'Hellfire Siege Battery', cost: 22400, summary: 'Dual incendiary shells, huge Napalm pools & reveals Hidden', grantsHidden: true },
];

export const PMC_BASE_TOP_UPGRADES: UpgradeInfo[] = [
  { name: 'Field Recruitment', cost: 390, summary: 'Base stat boost · Faster spawn & stronger PMC Rifleman' },
  { name: 'Fireteam Contract', cost: 780, summary: 'Base stat boost · Spawns 2 PMC Riflemen per cycle' },
  { name: 'Conscript Draft', cost: 2250, summary: 'Spawns 4 PMC Conscripts rapidly (alive limit: 12)' },
  { name: 'Assault Platoon', cost: 9800, summary: 'Spawns 6 Tactical Riflemen · Faster bursts & HP (limit: 14)' },
  { name: 'PMC Battalion', cost: 24800, summary: 'Spawns 8 Elite NVG Riflemen · Hidden Detection & DPS (limit: 18)', grantsHidden: true },
];

export const PMC_BASE_BOTTOM_UPGRADES: UpgradeInfo[] = [
  { name: 'Rapid Muster', cost: 360, summary: 'Base stat boost · Faster deployment interval (15s → 12.5s)' },
  { name: 'Reinforced Vest', cost: 740, summary: 'Base stat boost · Higher HP, damage & faster spawn (10.5s)' },
  { name: 'PMC Specialist', cost: 2400, summary: 'Dual-Weapon Specialists (Rocket far / Shotgun close, limit: 4)' },
  { name: 'Light Tank & Spec.', cost: 9900, summary: 'Adds Armored Light Tank / 35s (limit: 2) + Specialists' },
  { name: 'Heavy Battle Tank', cost: 25800, summary: 'Heavy Main Battle Tank (AoE + coax MG) + Elite Specialists' },
];

export interface PMCBaseConfig {
  spawnInterval: number;
  squadUnitType: UnitType;
  squadCount: number;
  maxSquadAlive: number;
  squadHpBonus: number;
  squadDmgBonus: number;
  hasSpecialists: boolean;
  specialistType: 'pmc_specialist' | 'pmc_elite_specialist';
  specialistInterval: number;
  maxSpecialists: number;
  hasTank: boolean;
  tankType: 'pmc_light_tank' | 'pmc_heavy_tank';
  tankInterval: number;
  maxTanks: number;
  hiddenDetection: boolean;
  branchLabel: string;
}

export function getPMCBaseConfig(top: number, bottom: number, tier6 = false): PMCBaseConfig {
  if (tier6) {
    return {
      spawnInterval: 7.4,
      squadUnitType: 'pmc_elite',
      squadCount: 8,
      maxSquadAlive: 18,
      squadHpBonus: 65,
      squadDmgBonus: 18,
      hasSpecialists: true,
      specialistType: 'pmc_elite_specialist',
      specialistInterval: 13.0,
      maxSpecialists: 4,
      hasTank: true,
      tankType: 'pmc_heavy_tank',
      tankInterval: 26.0,
      maxTanks: 2,
      hiddenDetection: true,
      branchLabel: 'APEX · Omega Legion',
    };
  }
  // Top Path Tiers 3–5: Conscript / Rifleman Spam
  if (top >= 3) {
    const interval = [15, 13, 12, 7.6, 8.2, 8.8][top] - bottom * 0.4;
    const count = [1, 1, 2, 4, 6, 8][top];
    const maxAlive = [6, 6, 6, 12, 14, 18][top];
    const uType: UnitType = top >= 5 ? 'pmc_elite' : top >= 4 ? 'pmc_rifleman' : 'pmc_conscript';
    return {
      spawnInterval: Math.max(5.5, interval),
      squadUnitType: uType,
      squadCount: count,
      maxSquadAlive: maxAlive,
      squadHpBonus: bottom * 14,
      squadDmgBonus: bottom * 3,
      hasSpecialists: false,
      specialistType: 'pmc_specialist',
      specialistInterval: 99,
      maxSpecialists: 0,
      hasTank: false,
      tankType: 'pmc_light_tank',
      tankInterval: 99,
      maxTanks: 0,
      hiddenDetection: top >= 5,
      branchLabel: top >= 5 ? 'PMC Battalion' : top >= 4 ? 'Assault Platoon' : 'Conscript Draft',
    };
  }

  // Bottom Path Tiers 3–5: Dual-Weapon Specialists & Tanks
  if (bottom >= 3) {
    return {
      spawnInterval: Math.max(8.5, 11.5 - top * 1.0),
      squadUnitType: 'pmc_rifleman',
      squadCount: top >= 2 ? 2 : 1,
      maxSquadAlive: 6,
      squadHpBonus: top * 18,
      squadDmgBonus: top * 4,
      hasSpecialists: true,
      specialistType: bottom >= 5 ? 'pmc_elite_specialist' : 'pmc_specialist',
      specialistInterval: bottom >= 5 ? 16.5 : 18.0,
      maxSpecialists: 4,
      hasTank: bottom >= 4,
      tankType: bottom >= 5 ? 'pmc_heavy_tank' : 'pmc_light_tank',
      tankInterval: 35.0,
      maxTanks: 2,
      hiddenDetection: bottom >= 5,
      branchLabel: bottom >= 5 ? 'Heavy MBT Wing' : bottom >= 4 ? 'Light Armor Wing' : 'Specialist Unit',
    };
  }

  // Base & Tiers 1–2: Base PMC Rifleman stat upgrades ONLY (alive limit 6)
  const intervalByBottom = [15.0, 12.5, 10.5];
  const interval = Math.max(8.5, intervalByBottom[bottom] - top * 1.2);
  return {
    spawnInterval: interval,
    squadUnitType: 'pmc_rifleman',
    squadCount: top >= 2 ? 2 : 1,
    maxSquadAlive: 6,
    squadHpBonus: top * 18 + bottom * 15,
    squadDmgBonus: top * 4 + bottom * 3,
    hasSpecialists: false,
    specialistType: 'pmc_specialist',
    specialistInterval: 99,
    maxSpecialists: 0,
    hasTank: false,
    tankType: 'pmc_light_tank',
    tankInterval: 99,
    maxTanks: 0,
    hiddenDetection: false,
    branchLabel: 'PMC FOB',
  };
}

export const AA_GUNNER_TOP_UPGRADES: UpgradeInfo[] = [
  { name: 'Flak Optics', cost: 290, summary: 'Base flak stat boost · Higher damage & range' },
  { name: 'Heavy Flak Tubes', cost: 610, summary: 'Base flak stat boost · Larger mag & faster reload' },
  { name: 'SAM Launcher', cost: 1950, summary: 'Dual-Tube SAM · Homing splash rockets, heavy Flying bonus' },
  { name: 'Quad SAM Pod', cost: 8500, summary: '4-Tube SAM Turret · 4-rocket bursts at extreme range' },
  { name: 'Aegis SAM Battery', cost: 21000, summary: 'Heavy homing salvos · Shreds Flying/Armor + Hidden Detection', grantsHidden: true },
];

export const AA_GUNNER_BOTTOM_UPGRADES: UpgradeInfo[] = [
  { name: 'Quick Feed', cost: 280, summary: 'Base flak stat boost · Faster fire rate & reload' },
  { name: 'Extended Drum', cost: 580, summary: 'Base flak stat boost · Higher damage & larger magazine' },
  { name: 'Radar Flak', cost: 1850, summary: 'Radar Dish · Nearby Hidden aura + Incendiary Burn DoT', grantsHidden: true },
  { name: 'Sky-Burner Flak', cost: 7900, summary: 'Faster rotary flak, wider Radar aura & stronger Burn DoT', grantsHidden: true },
  { name: 'Vulcan Sky-Sweeper', cost: 18800, summary: 'Twin rotary incendiary flak · Command Radar (+10% Range & Hidden)', grantsHidden: true },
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
  // Top Path Tiers 3–5: Homing SAM Missile Battery
  if (top >= 3) {
    const dmg = [0, 0, 0, 74, 112, 165];
    const range = [0, 0, 0, 23.5, 30.0, 35.0];
    const splash = [0, 0, 0, 3.0, 3.6, 4.2];
    const salvo = [0, 0, 0, 2, 4, 6];
    const reload = [0, 0, 0, 2.8, 3.1, 2.5];
    const flyMult = [0, 0, 0, 2.1, 2.3, 2.5];
    return {
      damage: dmg[top] + bottom * 14,
      fireRate: salvo[top] / Math.max(1.4, reload[top] - bottom * 0.18),
      range: range[top] + bottom * 1.4,
      maxAmmo: salvo[top],
      reloadTime: Math.max(1.6, reload[top] - bottom * 0.18),
      flyingBonusMult: flyMult[top],
      armorBonusMult: top >= 5 ? 1.45 : 1.0,
      splashRadius: splash[top] + bottom * 0.2,
      salvoCount: salvo[top],
      salvoDelay: top >= 5 ? 0.14 : top >= 4 ? 0.18 : 0.24,
      isSam: true,
      isQuadTurret: top >= 4,
      isRadarFlak: false,
      hasTwinRotary: false,
      hiddenDetection: top >= 5,
      flyingDetection: true,
      burnDps: 0,
      burnDuration: 0,
      radarAuraRadius: 0,
      radarRangeBonus: 0,
      branchLabel: top >= 5 ? 'Aegis SAM' : top >= 4 ? 'Quad SAM Pod' : 'SAM Launcher',
    };
  }

  // Bottom Path Tiers 3–5: Radar Flak & Dragon's Breath
  if (bottom >= 3) {
    const dmg = [0, 0, 0, 26, 36, 48];
    const rof = [0, 0, 0, 5.8, 7.8, 10.5];
    const range = [0, 0, 0, 19.8, 22.0, 24.5];
    const mag = [0, 0, 0, 24, 34, 48];
    const reload = [0, 0, 0, 1.9, 1.75, 1.6];
    const burnDps = [0, 0, 0, 32, 52, 82];
    const burnDur = [0, 0, 0, 3.5, 4.2, 5.0];
    const auraRad = [0, 0, 0, 12.5, 15.5, 18.5];
    const flyMult = [0, 0, 0, 1.65, 1.75, 1.85];
    return {
      damage: dmg[bottom] + top * 7,
      fireRate: rof[bottom] + top * 0.4,
      range: range[bottom] + top * 1.1,
      maxAmmo: mag[bottom] + top * 3,
      reloadTime: Math.max(1.15, reload[bottom] - top * 0.1),
      flyingBonusMult: flyMult[bottom],
      armorBonusMult: 1.0,
      splashRadius: 1.4,
      salvoCount: 1,
      salvoDelay: 0,
      isSam: false,
      isQuadTurret: false,
      isRadarFlak: true,
      hasTwinRotary: bottom >= 5,
      hiddenDetection: true,
      flyingDetection: true,
      burnDps: burnDps[bottom],
      burnDuration: burnDur[bottom],
      radarAuraRadius: auraRad[bottom],
      radarRangeBonus: bottom >= 5 ? 0.1 : 0,
      branchLabel: bottom >= 5 ? 'Vulcan Sky-Sweeper' : bottom >= 4 ? 'Sky-Burner Flak' : 'Radar Flak',
    };
  }

  // Base & Tiers 1–2 on BOTH paths: Shoulder-mounted Flak Launcher stat upgrades ONLY
  const baseDmg = [28, 38, 50];
  const baseRof = [1.85, 2.1, 2.35];
  const baseRange = [18.0, 19.6, 21.2];
  const baseMag = [8, 10, 14];
  const baseReload = [2.1, 1.95, 1.75];
  return {
    damage: baseDmg[top] + bottom * 8,
    fireRate: baseRof[top] + bottom * 0.32,
    range: baseRange[top] + bottom * 0.9,
    maxAmmo: baseMag[top] + bottom * 4,
    reloadTime: Math.max(1.25, baseReload[top] - bottom * 0.16),
    flyingBonusMult: 1.5, // +50% bonus damage vs Flying targets
    armorBonusMult: 1.0,
    splashRadius: 0,
    salvoCount: 1,
    salvoDelay: 0,
    isSam: false,
    isQuadTurret: false,
    isRadarFlak: false,
    hasTwinRotary: false,
    hiddenDetection: false,
    flyingDetection: true,
    burnDps: 0,
    burnDuration: 0,
    radarAuraRadius: 0,
    radarRangeBonus: 0,
    branchLabel: 'AA Gunner',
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

export function getMortarStats(top: number, bottom: number, tier6 = false): MortarStats {
  if (tier6) {
    return {
      damage: 215,
      fireRate: 0.35,
      range: 46.0,
      splashRadius: 3.8,
      maxAmmo: 12,
      reloadTime: 6.4,
      salvoCount: 12,
      salvoDelay: 0.1,
      isMlrs: true,
      isIncendiary: true,
      flyingDetection: true,
      hiddenDetection: true,
      armorBonusMult: 1.55,
      stunDuration: 0,
      firePoolDuration: 6.5,
      firePoolRadius: 5.2,
      firePoolDps: 105,
      burnDps: 120,
      burnDuration: 5.8,
      slowMult: 0.65,
      revealsHiddenOnHit: true,
      branchLabel: 'APEX · Doomsday Battery',
    };
  }
  // Top Path Tiers 3–5: Multi-tube MLRS Rocket Artillery
  if (top >= 3) {
    const dmg = [0, 0, 0, 76, 108, 138];
    const range = [0, 0, 0, 34.0, 38.0, 42.0];
    const splash = [0, 0, 0, 2.1, 2.5, 2.9];
    const salvo = [0, 0, 0, 4, 8, 12];
    const reload = [0, 0, 0, 6.2, 6.8, 7.6];
    return {
      damage: dmg[top] + bottom * 14,
      fireRate: 0.25,
      range: range[top] + bottom * 1.4,
      splashRadius: splash[top] + bottom * 0.18,
      maxAmmo: salvo[top],
      reloadTime: Math.max(4.8, reload[top] - bottom * 0.25),
      salvoCount: salvo[top],
      salvoDelay: top >= 5 ? 0.12 : top >= 4 ? 0.14 : 0.18,
      isMlrs: true,
      isIncendiary: false,
      flyingDetection: top >= 5,
      hiddenDetection: false, // MLRS has NO Hidden Detection
      armorBonusMult: top >= 4 ? 1.45 : 1.0,
      stunDuration: 0,
      firePoolDuration: 0,
      firePoolRadius: 0,
      firePoolDps: 0,
      burnDps: 0,
      burnDuration: 0,
      slowMult: 1.0,
      revealsHiddenOnHit: false,
      branchLabel: top >= 5 ? 'Skyburst MLRS' : top >= 4 ? 'Rocket Barrage' : 'MLRS Pod',
    };
  }

  // Bottom Path Tiers 3–5: Incendiary Siege Mortar
  if (bottom >= 3) {
    const dmg = [0, 0, 0, 125, 195, 240];
    const range = [0, 0, 0, 26.5, 28.5, 31.0];
    const splash = [0, 0, 0, 4.2, 5.2, 6.0];
    const reload = [0, 0, 0, 3.0, 2.75, 2.0];
    const poolDur = [0, 0, 0, 4.0, 5.0, 6.2];
    const poolRad = [0, 0, 0, 3.4, 4.4, 5.4];
    const poolDps = [0, 0, 0, 36, 58, 92];
    const burnDps = [0, 0, 0, 42, 68, 105];
    return {
      damage: dmg[bottom] + top * 28,
      fireRate: bottom >= 5 ? 0.9 : 0.36,
      range: range[bottom] + top * 1.5,
      splashRadius: splash[bottom] + top * 0.35,
      maxAmmo: bottom >= 5 ? 2 : 1,
      reloadTime: Math.max(1.4, reload[bottom] - top * 0.16),
      salvoCount: bottom >= 5 ? 2 : 1,
      salvoDelay: 0.24,
      isMlrs: false,
      isIncendiary: true,
      flyingDetection: false,
      hiddenDetection: bottom >= 5, // Hellfire spotter flare/scope reveals Hidden hit by blast
      armorBonusMult: 1.0,
      stunDuration: 0,
      firePoolDuration: poolDur[bottom],
      firePoolRadius: poolRad[bottom],
      firePoolDps: poolDps[bottom],
      burnDps: burnDps[bottom],
      burnDuration: bottom >= 5 ? 5.5 : 4.2,
      slowMult: bottom >= 4 ? 0.68 : 1.0,
      revealsHiddenOnHit: bottom >= 5,
      branchLabel: bottom >= 5 ? 'Hellfire Battery' : bottom >= 4 ? 'Thermobaric' : 'Phosphorus Mortar',
    };
  }

  // Base & Tiers 1–2 on BOTH paths: high-arc mortar shell stat upgrades ONLY (no rockets, no fire)
  const baseDmg = [88, 122, 164];
  const baseRange = [24.0, 25.8, 27.6];
  const baseSplash = [3.6, 4.2, 4.8];
  const baseReload = [3.4, 3.1, 2.75];
  return {
    damage: baseDmg[top] + bottom * 24,
    fireRate: 1 / Math.max(1.7, baseReload[top] - bottom * 0.26),
    range: baseRange[top] + bottom * 1.3,
    splashRadius: baseSplash[top] + bottom * 0.32,
    maxAmmo: 1,
    reloadTime: Math.max(1.7, baseReload[top] - bottom * 0.26),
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
  { name: 'Heavy Cylinders', cost: 260, summary: 'Base revolver stat boost · Higher damage & range' },
  { name: 'Hair Trigger', cost: 550, summary: 'Base revolver stat boost · Faster ROF & reload' },
  { name: 'Bounty Hunter', cost: 1650, summary: 'Holstered High Noon quick-draw · +$15 bounty · Mark +25% dmg' },
  { name: 'Outlaw Marshal', cost: 7200, summary: 'Faster draw & reload · +$25 bounty · Mark +35% dmg' },
  { name: 'Grand Bounty Hunter', cost: 16800, summary: 'Fan-the-hammer speed · +$40 bounty · Mark +50% dmg & Hidden', grantsHidden: true },
];

export const GUNSLINGER_BOTTOM_UPGRADES: UpgradeInfo[] = [
  { name: 'Polished Sight', cost: 250, summary: 'Base revolver stat boost · Extended range & damage' },
  { name: 'Speed Loader', cost: 550, summary: 'Base revolver stat boost · Quicker 6-round reload' },
  { name: 'Double-Barrel Shotgun', cost: 1600, summary: '2-shell two-handed shotgun · Heavy buckshot blast & break-action reload' },
  { name: 'Dual Revolvers', cost: 7400, summary: 'Dual-wield 12-round revolvers · High-speed alternating left-right fire' },
  { name: 'Antique Bolt-Action', cost: 17400, summary: 'Long-range precision rifle · 5-round stripper clip & Hidden', grantsHidden: true },
];

export const ASSASSIN_TOP_UPGRADES: UpgradeInfo[] = [
  { name: 'Subsonic Rounds', cost: 340, summary: 'Base pistol stat boost · Higher damage & range' },
  { name: 'Tuned Suppressor', cost: 680, summary: 'Base pistol stat boost · Faster fire rate & reload' },
  { name: 'Shadow Marksman', cost: 2250, summary: 'Two-handed Sniper + Hidden Detection · Spawns Stealthed Assault Rifle ops (100% Loyal)', grantsHidden: true },
  { name: 'Phantom Cell', cost: 9900, summary: 'Heavy AP sniper · Adds Stealthed Sniper Operative spawns (100% Loyal)', grantsHidden: true },
  { name: 'Explosive Sniper', cost: 25800, summary: 'Explosive AoE Sniper rounds · Frequent Stealth Rifle & Sniper squads (100% Loyal)', grantsHidden: true },
];

export const ASSASSIN_BOTTOM_UPGRADES: UpgradeInfo[] = [
  { name: 'Lightweight Slide', cost: 320, summary: 'Base pistol stat boost · Faster fire rate & reload' },
  { name: 'Carbon Grip', cost: 650, summary: 'Base pistol stat boost · Extended range & damage' },
  { name: 'Cloaked Operative', cost: 2150, summary: 'Tower turns Hidden (immune to Elite targeting) · Stealth bonus dmg · Fast Knife/Pistol spawns', grantsHidden: true },
  { name: 'Nightstalker', cost: 9400, summary: 'Higher Stealth bonus, 35% crit · Rapid Knife/Pistol Assassin spawns (100% Loyal)', grantsHidden: true },
  { name: 'Silent Reaper', cost: 24600, summary: 'Lethal Stealth Pistol (50% crit, x2.6 bonus) · Relentless Knife/Pistol Assassins', grantsHidden: true },
];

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

export function getAssassinStats(topTier: number, bottomTier: number, tier6 = false): AssassinStats {
  if (tier6) {
    return {
      damage: 460,
      fireRate: 1.55,
      range: 28.5,
      maxAmmo: 10,
      reloadTime: 1.45,
      weaponMode: 'apex',
      hiddenDetection: true,
      flyingDetection: true,
      isCloaked: true,
      armorPiercing: true,
      splashRadius: 5.2,
      stealthBonusMult: 2.6,
      critChance: 0.45,
      critMult: 2.1,
      hasRifleSpawns: true,
      rifleInterval: 11.5,
      maxRifleAlive: 4,
      hasSniperSpawns: true,
      sniperInterval: 16.5,
      maxSniperAlive: 2,
      hasBladeSpawns: true,
      bladeInterval: 5.8,
      maxBladeAlive: 6,
      branchLabel: 'Apex Phantom (T6)',
    };
  }
  if (topTier >= 3) {
    const damage = topTier === 5 ? 360 : topTier === 4 ? 215 : 130;
    const fireRate = topTier === 5 ? 1.05 : topTier === 4 ? 0.92 : 0.8;
    const range = topTier === 5 ? 27.0 : topTier === 4 ? 24.5 : 22.0;
    const maxAmmo = topTier === 5 ? 8 : topTier === 4 ? 6 : 5;
    const reloadTime = topTier === 5 ? 1.65 : topTier === 4 ? 1.85 : 2.05;
    return {
      damage,
      fireRate,
      range,
      maxAmmo,
      reloadTime,
      weaponMode: 'sniper',
      hiddenDetection: true,
      flyingDetection: true,
      isCloaked: false,
      armorPiercing: topTier >= 4,
      splashRadius: topTier >= 5 ? 4.8 : 0,
      stealthBonusMult: 1.0,
      critChance: topTier >= 4 ? 0.15 : 0,
      critMult: 1.75,
      hasRifleSpawns: true,
      rifleInterval: topTier === 5 ? 12.0 : topTier === 4 ? 14.0 : 16.0,
      maxRifleAlive: topTier === 5 ? 4 : topTier === 4 ? 3 : 2,
      hasSniperSpawns: topTier >= 4,
      sniperInterval: topTier === 5 ? 17.5 : 21.0,
      maxSniperAlive: topTier === 5 ? 2 : 1,
      hasBladeSpawns: false,
      bladeInterval: 99,
      maxBladeAlive: 0,
      branchLabel:
        topTier === 5
          ? 'Explosive Sniper'
          : topTier === 4
          ? 'Phantom Cell'
          : 'Shadow Marksman',
    };
  }
  if (bottomTier >= 3) {
    const damage = bottomTier === 5 ? 115 : bottomTier === 4 ? 76 : 52;
    const fireRate = bottomTier === 5 ? 4.2 : bottomTier === 4 ? 3.2 : 2.5;
    const range = bottomTier === 5 ? 19.0 : bottomTier === 4 ? 17.5 : 16.5;
    const maxAmmo = bottomTier === 5 ? 18 : bottomTier === 4 ? 14 : 12;
    const reloadTime = bottomTier === 5 ? 0.95 : bottomTier === 4 ? 1.15 : 1.3;
    return {
      damage,
      fireRate,
      range,
      maxAmmo,
      reloadTime,
      weaponMode: 'cloaked_pistol',
      hiddenDetection: true,
      flyingDetection: true,
      isCloaked: true,
      armorPiercing: bottomTier >= 4,
      splashRadius: 0,
      stealthBonusMult: bottomTier === 5 ? 2.6 : bottomTier === 4 ? 2.0 : 1.55,
      critChance: bottomTier === 5 ? 0.5 : bottomTier === 4 ? 0.35 : 0.2,
      critMult: bottomTier === 5 ? 2.0 : 1.75,
      hasRifleSpawns: false,
      rifleInterval: 99,
      maxRifleAlive: 0,
      hasSniperSpawns: false,
      sniperInterval: 99,
      maxSniperAlive: 0,
      hasBladeSpawns: true,
      bladeInterval: bottomTier === 5 ? 5.2 : bottomTier === 4 ? 6.8 : 8.5,
      maxBladeAlive: bottomTier === 5 ? 6 : bottomTier === 4 ? 5 : 4,
      branchLabel:
        bottomTier === 5
          ? 'Silent Reaper'
          : bottomTier === 4
          ? 'Nightstalker'
          : 'Cloaked Operative',
    };
  }
  // Base Tiers 0–2: suppressed pistol one-handed stat boosts ONLY
  const damage = 26 + topTier * 10 + bottomTier * 7;
  const fireRate = 1.65 + topTier * 0.2 + bottomTier * 0.32;
  const range = 15.0 + topTier * 1.1 + bottomTier * 0.85;
  const maxAmmo = 10 + Math.min(4, topTier + bottomTier);
  const reloadTime = Math.max(1.05, 1.55 - topTier * 0.08 - bottomTier * 0.14);
  return {
    damage,
    fireRate,
    range,
    maxAmmo,
    reloadTime,
    weaponMode: 'pistol',
    hiddenDetection: true, // Innate Hidden Detection from base level
    flyingDetection: true,
    isCloaked: false,
    armorPiercing: false,
    splashRadius: 0,
    stealthBonusMult: 1.0,
    critChance: 0,
    critMult: 1.5,
    hasRifleSpawns: false,
    rifleInterval: 99,
    maxRifleAlive: 0,
    hasSniperSpawns: false,
    sniperInterval: 99,
    maxSniperAlive: 0,
    hasBladeSpawns: false,
    bladeInterval: 99,
    maxBladeAlive: 0,
    branchLabel: topTier > 0 || bottomTier > 0 ? 'Suppressed Pistol +' : 'Assassin',
  };
}

export const SUPPLY_TRUCK_TOP_UPGRADES: UpgradeInfo[] = [
  { name: 'Extended Comms', cost: 340, summary: 'Base aura boost · Wider radius & +14% reload aura' },
  { name: 'Ammo Racks', cost: 690, summary: 'Base aura boost · +18% reload aura & faster field repair' },
  { name: 'Armed Convoy', cost: 1950, summary: 'Mounts automated Roof MG Turret (reloads ammo) to defend nearby towers' },
  { name: 'Rocket Support Truck', cost: 8200, summary: 'Adds splash Rocket Pod (hits Flying) + stronger +25% Reload Aura' },
  { name: 'Mobile Fortress', cost: 21500, summary: 'Heavy armor plating, dual MG + Rocket Barrage, Hidden Radar & +35% Reload/ROF Aura', grantsHidden: true },
];

export const SUPPLY_TRUCK_BOTTOM_UPGRADES: UpgradeInfo[] = [
  { name: 'Field Tools', cost: 360, summary: 'Base aura boost · Faster tower/unit repair & slightly wider radius' },
  { name: 'Morale Broadcast', cost: 720, summary: 'Base aura boost · Stronger morale aura (-45% betrayal chance) & +15% reload' },
  { name: 'Tactical Logistics', cost: 2100, summary: 'Faster Tower/Unit repair · Morale Shield (-75% betrayal) & +$350/wave Supply Cash' },
  { name: 'Hazard Convoy', cost: 8600, summary: 'Incendiary Defense Flares (burn AoE) vs close enemies · +20% Max HP to nearby towers' },
  { name: 'Grand Command Convoy', cost: 22800, summary: 'Massive aura · Rapid healing, 100% Betrayal Immunity, +30% Tower HP & DR, +$1,100/wave' },
];

export const JTAC_TOP_UPGRADES: UpgradeInfo[] = [
  { name: 'Calibrated Sidearm', cost: 320, summary: 'Base pistol stat boost · Higher damage & range' },
  { name: 'Fast Mag & Slide', cost: 660, summary: 'Base pistol stat boost · Faster fire rate & reload' },
  { name: 'Airstrike Designator', cost: 2150, summary: 'Calls in a fast blocky Strike Jet firing a cannon strafe along the path' },
  { name: 'Rocket Strike', cost: 7400, summary: 'Strike Jet fires Guided Air-to-Ground Rockets (splash, hits Flying)' },
  { name: 'A-10 Warthog', cost: 21800, summary: 'Heavy A-10 Warthog performs devastating gatling strafes + heavy rocket salvos' },
];

export const JTAC_BOTTOM_UPGRADES: UpgradeInfo[] = [
  { name: 'Extended Barrel', cost: 300, summary: 'Base pistol stat boost · Higher damage & range' },
  { name: 'Quick Loader', cost: 630, summary: 'Base pistol stat boost · Faster reload & larger mag' },
  { name: 'Napalm & Flares', cost: 2050, summary: 'Incendiary Plane drops Fire/Burn AoE + Hidden-revealing Illumination Flares', grantsHidden: true },
  { name: 'Heavy Napalm Bomber', cost: 7100, summary: 'Wider Napalm Fire carpet, stronger Burn DoT & faster strike cooldown', grantsHidden: true },
  { name: 'Stratofortress Carpet Bombing', cost: 20500, summary: 'Massive Bomber blankets road in heavy Napalm + continuous Hidden-revealing Flares', grantsHidden: true },
];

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
    const isA10 = topTier >= 5;
    const hasRockets = topTier >= 4;
    return {
      damage: 24 + topTier * 5 + bottomTier * 5,
      fireRate: 2.1 + topTier * 0.14 + bottomTier * 0.12,
      range: 15.5 + topTier * 0.65 + bottomTier * 0.6,
      maxAmmo: 12 + Math.min(4, bottomTier * 2),
      reloadTime: Math.max(0.95, 1.45 - topTier * 0.08 - bottomTier * 0.1),
      hiddenDetection: false,
      flyingDetection: true,
      hasJetStrike: true,
      jetKind: isA10 ? 'a10' : 'strike_jet',
      strikeCooldown: isA10 ? 7.8 : hasRockets ? 9.2 : 10.2,
      strafeShots: isA10 ? 12 : hasRockets ? 8 : 7,
      strafeDamage: isA10 ? 140 : hasRockets ? 68 : 42,
      rocketCount: isA10 ? 6 : hasRockets ? 4 : 0,
      rocketDamage: isA10 ? 285 : hasRockets ? 155 : 0,
      rocketSplash: isA10 ? 4.4 : 3.4,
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
      branchLabel: isA10 ? 'A-10 Warthog' : hasRockets ? 'Rocket Strike' : 'Airstrike Designator',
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
  // Tiers 0–2: Base sidearm stat upgrades ONLY (no planes, rockets, or napalm)
  return {
    damage: 20 + topTier * 7 + bottomTier * 6,
    fireRate: 1.9 + topTier * 0.25 + bottomTier * 0.18,
    range: 14.5 + topTier * 1.0 + bottomTier * 1.1,
    maxAmmo: 10 + bottomTier * 2 + Math.min(2, topTier),
    reloadTime: Math.max(0.95, 1.48 - topTier * 0.12 - bottomTier * 0.14),
    hiddenDetection: false,
    flyingDetection: true,
    hasJetStrike: false,
    jetKind: 'none',
    strikeCooldown: 99,
    strafeShots: 0,
    strafeDamage: 0,
    rocketCount: 0,
    rocketDamage: 0,
    rocketSplash: 0,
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
    branchLabel: topTier > 0 || bottomTier > 0 ? 'JTAC Sidearm +' : 'JTAC',
  };
}

export const DRONE_OPERATOR_TOP_UPGRADES: UpgradeInfo[] = [
  { name: 'High-RPM Motors', cost: 310, summary: 'Base Micro-Drone stat boost · Higher burst damage & fire rate' },
  { name: 'Extended Antenna', cost: 640, summary: 'Base Micro-Drone stat boost · Longer range & faster recharge' },
  { name: 'FPV Strike Drones', cost: 2100, summary: 'Periodically launches FPV Explosive Drones that dive-bomb strongest enemies for heavy splash' },
  { name: 'Hunter-Killer Swarm', cost: 7600, summary: 'Launches 2 FPV Drones per cycle + adds Armed Quadcopter Gunship (bullets + mini-rockets, hits Flying)' },
  { name: 'Reaper Gunship', cost: 22400, summary: 'Heavy Assault Gunship (twin gatling + guided rockets) + rapid Heavy FPV Strike Drones' },
];

export const DRONE_OPERATOR_BOTTOM_UPGRADES: UpgradeInfo[] = [
  { name: 'LiPo Battery Pack', cost: 295, summary: 'Base Micro-Drone stat boost · Larger mag & faster recharge' },
  { name: 'Optical Zoom Lens', cost: 610, summary: 'Base Micro-Drone stat boost · Wider range & higher burst damage' },
  { name: 'Thermal Recon Drone', cost: 2050, summary: 'Grants Hidden Detection Aura to nearby towers + drops Incendiary Thermite Bomblets (Burn AoE)', grantsHidden: true },
  { name: 'Pyro-Swarm Drones', cost: 7200, summary: '2 Incendiary-Drop Drones, stronger Burn DoT, wider Hidden Aura & +15% Thermal Damage Mark', grantsHidden: true },
  { name: 'Solaris Drone Swarm', cost: 21200, summary: '3 Heavy Thermal/Incendiary Drones with Napalm Burn DoT, +25% Damage Mark & wide Hidden Aura', grantsHidden: true },
];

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
  { name: 'Flux Accelerator', cost: 1250, summary: 'Boosts assault/minigun fire rate, +12 capacitor rounds, +1.0 range & Flying Detection' },
  { name: 'Thermal Optic Array', cost: 2150, summary: 'Grants Hidden Detection, +2.0 range, higher Railgun damage & faster mode lock', grantsHidden: true },
  { name: 'CS-9 Hyper-Rail', cost: 5400, summary: 'Overcharged Railgun pierces 4 targets & ignores ALL armor/radioactive resistance; Minigun adds electric splash' },
  { name: 'Cobalt Tempest', cost: 12800, summary: 'Heavy rotary plasma feed, 6-target piercing Railgun, +40% vs resistant targets & expanded capacitor' },
  { name: 'Singularity Storm', cost: 26500, summary: 'Twin-core storm cannon with heavy electric splash & 8-target piercing Railgun obliterating bosses & mutants' },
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
  let minigunDamage = 24;
  let minigunFireRate = 6.2;
  let railgunDamage = 120;
  let railgunFireRate = 1 / 1.4;
  let railgunPierceCount = 2;
  let railgunSplash = 0;
  let resistBonusMult = 1.0;
  let range = 24.0;
  let maxAmmo = 38;
  let reloadTime = 1.6;
  let branchLabel = 'Adaptive Dual-Mode';

  if (tier >= 1) {
    minigunFireRate += 1.8;
    railgunDamage += 45;
    maxAmmo += 12;
    range += 1.0;
    branchLabel = 'Flux Accelerator';
  }
  if (tier >= 2) {
    minigunDamage += 8;
    railgunDamage += 60;
    railgunFireRate += 0.1;
    range += 2.0;
    reloadTime -= 0.15;
    branchLabel = 'Thermal Optic Array';
  }
  if (tier >= 3) {
    minigunDamage += 14;
    minigunFireRate += 2.4;
    railgunDamage += 185;
    railgunFireRate += 0.14;
    railgunPierceCount = 4;
    railgunSplash = 1.8;
    resistBonusMult = 1.25;
    maxAmmo += 28;
    range += 1.5;
    branchLabel = 'CS-9 Hyper-Rail';
  }
  if (tier >= 4) {
    minigunDamage += 22;
    minigunFireRate += 3.0;
    railgunDamage += 310;
    railgunFireRate += 0.18;
    railgunPierceCount = 6;
    railgunSplash = 2.6;
    resistBonusMult = 1.4;
    maxAmmo += 40;
    reloadTime = Math.max(0.95, reloadTime - 0.2);
    range += 2.5;
    branchLabel = 'Cobalt Tempest';
  }
  if (tier >= 5) {
    minigunDamage += 36;
    minigunFireRate += 4.2;
    railgunDamage += 540;
    railgunFireRate += 0.24;
    railgunPierceCount = 8;
    railgunSplash = 3.4;
    resistBonusMult = 1.75;
    maxAmmo += 58;
    reloadTime = 0.85;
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
  { name: 'Void Edge', cost: 550, summary: 'Splash melee + x2 vs Defense · 12% slow · 25% resist shred' },
  { name: 'Serrated Cleaver', cost: 1250, summary: 'Wider splash · 16% slow · 40% resist shred · faster swings' },
  { name: 'Phantom Severance', cost: 3200, summary: 'Hidden & Flying Detection · 19% slow · Purges ALL resistances', grantsHidden: true },
  { name: 'Abyssal Executioner', cost: 8400, summary: '2.6× 5th-swing Crit · 22% slow · 85% shred & massive Void splash' },
  { name: 'Void Sovereign', cost: 21000, summary: '3× 5th-swing Crit · 25% slow · 100% Purge & Kill Immune' },
];

export const HEADHUNTER_TOP_UPGRADES: UpgradeInfo[] = HEADHUNTER_UPGRADES;
export const HEADHUNTER_BOTTOM_UPGRADES: UpgradeInfo[] = [];

export interface HeadhunterStats {
  damage: number;
  fireRate: number;
  range: number;
  splashRadius: number;
  cleaveCount: number;
  defenseBonusMult: number;
  critEvery: number;
  critMult: number;
  slowFraction: number;
  slowDuration: number;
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

export function getHeadhunterStats(tier: number, _bottomTier = 0): HeadhunterStats {
  let damage = 10;
  let fireRate = 1.25; // 0.8s cooldown (matches photo)
  let range = 7.0;
  let splashRadius = 2.2;
  let cleaveCount = 3;
  const defenseBonusMult = 2.0; // x2 damage to enemies with defense/resistance
  const critEvery = 5;
  let critMult = 2.2;
  let slowFraction = 0.08;
  let slowDuration = 2.2;
  let shredFraction = 0.15;
  let shredDuration = 3.5;
  let stripAllResists = false;
  let executeBonus = 0;
  let strippedBonusMult = 1.0;
  let maxTrophyStacks = 12;
  let stackDamageBonus = 0.02;
  const hiddenDetection = tier >= 3; // Hidden Detection LVL 3 (matches photo)
  const flyingDetection = tier >= 3;
  let branchLabel = 'Void Duelist';

  if (tier >= 1) {
    damage = 20;
    fireRate = 1.45;
    range = 7.6;
    splashRadius = 2.6;
    cleaveCount = 4;
    slowFraction = 0.12;
    shredFraction = 0.25;
    maxTrophyStacks = 20;
    branchLabel = 'Void Edge';
  }
  if (tier >= 2) {
    damage = 38;
    fireRate = 1.65;
    range = 8.2;
    splashRadius = 3.0;
    cleaveCount = 4;
    slowFraction = 0.16;
    slowDuration = 2.6;
    shredFraction = 0.4;
    executeBonus = 0.15;
    maxTrophyStacks = 30;
    branchLabel = 'Serrated Cleaver';
  }
  if (tier >= 3) {
    damage = 75;
    fireRate = 1.9;
    range = 9.2;
    splashRadius = 3.4;
    cleaveCount = 5;
    slowFraction = 0.19;
    slowDuration = 3.0;
    shredFraction = 0.65;
    shredDuration = 6.0;
    stripAllResists = true;
    maxTrophyStacks = 45;
    branchLabel = 'Phantom Severance';
  }
  if (tier >= 4) {
    damage = 145;
    fireRate = 2.25;
    range = 10.4;
    splashRadius = 3.8;
    cleaveCount = 6;
    critMult = 2.6;
    slowFraction = 0.22;
    slowDuration = 3.4;
    shredFraction = 0.85;
    shredDuration = 8.0;
    strippedBonusMult = 1.25;
    maxTrophyStacks = 65;
    stackDamageBonus = 0.025;
    branchLabel = 'Abyssal Executioner';
  }
  if (tier >= 5) {
    damage = 280;
    fireRate = 2.7;
    range = 11.8;
    splashRadius = 4.4;
    cleaveCount = 8;
    critMult = 3.0;
    slowFraction = 0.25; // 25% slow at max (matches photo!)
    slowDuration = 4.0;
    shredFraction = 1.0;
    shredDuration = 10.0;
    strippedBonusMult = 1.4;
    maxTrophyStacks = 90;
    stackDamageBonus = 0.03;
    branchLabel = 'Void Sovereign';
  }

  return {
    damage,
    fireRate,
    range,
    splashRadius,
    cleaveCount,
    defenseBonusMult,
    critEvery,
    critMult,
    slowFraction,
    slowDuration,
    shredFraction,
    shredDuration,
    stripAllResists,
    executeBonus,
    strippedBonusMult,
    maxTrophyStacks,
    stackDamageBonus,
    hiddenDetection,
    flyingDetection,
    killImmune: tier >= 5,
    branchLabel,
  };
}

// ---------- LEVIATHAN (One-Path Challenge Tower · Water/Fire/Metal Mode Switch) ----------
export const LEVIATHAN_TOP_UPGRADES: UpgradeInfo[] = [
  { name: 'Cryo Manifold', cost: 2400, summary: 'Water: 35% slow & faster freeze · Fire: +Burn DoT · Metal: +25% DPS' },
  { name: 'Sub-Zero Barrel', cost: 4800, summary: 'Hidden Detection · Water: 1.8s freeze · Fire: 30% def melt · +ROF', grantsHidden: true },
  { name: 'Permafrost Core', cost: 10200, summary: 'Water: splash chill (2.6s freeze, +25% brittle) · Fire: 55% melt · Metal: +75% DPS' },
  { name: 'Glacial Rail-Forge', cost: 21500, summary: 'Water: 60% slow (3.4s freeze) · Fire: PURGE resists · Metal: Armor Pierce' },
  { name: 'Absolute Zero Reactor', cost: 42000, summary: 'Water: 4.2s AoE freeze & 3× vs Fire · Fire: 100% melt · Metal: Max DPS beam' },
];

export const LEVIATHAN_BOTTOM_UPGRADES: UpgradeInfo[] = [];

export interface LeviathanStats {
  damage: number;
  fireRate: number;
  range: number;
  hiddenDetection: boolean;
  flyingDetection: boolean;
  // Water mode (freeze & slow)
  waterSlowFraction: number;
  freezeGainPerHit: number; // 0..1 progress added per hit
  freezeDuration: number;
  frozenBonusMult: number;
  waterSplashRadius: number;
  fireEnemyMult: number;
  // Fire mode (burn & defense melt)
  fireBurnDps: number;
  fireBurnDuration: number;
  fireShredFraction: number;
  fireStripAll: boolean;
  fireSplashRadius: number;
  // Metal mode (pure DPS)
  metalDamageMult: number;
  metalFireRateMult: number;
  metalArmorPierce: boolean;
  branchLabel: string;
}

export function getLeviathanStats(topTier: number, _bottomTier = 0): LeviathanStats {
  const tier = Math.min(5, Math.max(0, topTier));
  let damage = 32;
  let fireRate = 2.0; // 0.5s cooldown (matches photo)
  let range = 30.0;
  const hiddenDetection = tier >= 2;
  const flyingDetection = true;

  let waterSlowFraction = 0.25;
  let freezeGainPerHit = 0.22;
  let freezeDuration = 1.2;
  let frozenBonusMult = 1.0;
  let waterSplashRadius = 0;
  let fireEnemyMult = 2.0;

  let fireBurnDps = 18;
  let fireBurnDuration = 3.5;
  let fireShredFraction = 0.18;
  let fireStripAll = false;
  let fireSplashRadius = 1.8;

  let metalDamageMult = 1.45;
  let metalFireRateMult = 1.25;
  let metalArmorPierce = false;
  let branchLabel = 'Hydro-Beam Unit';

  if (tier >= 1) {
    waterSlowFraction = 0.35;
    freezeGainPerHit = 0.32;
    fireBurnDps = 34;
    metalDamageMult = 1.7;
    range = 32.0;
    damage = 50;
    branchLabel = 'Cryo Manifold';
  }
  if (tier >= 2) {
    waterSlowFraction = 0.45;
    freezeGainPerHit = 0.44;
    freezeDuration = 1.8;
    fireShredFraction = 0.3;
    fireBurnDps = 56;
    range = 34.0;
    damage = 80;
    fireRate = 2.35;
    branchLabel = 'Sub-Zero Barrel';
  }
  if (tier >= 3) {
    waterSlowFraction = 0.52;
    freezeGainPerHit = 0.6;
    freezeDuration = 2.6;
    frozenBonusMult = 1.25;
    waterSplashRadius = 3.2;
    metalDamageMult = 2.2;
    metalFireRateMult = 1.45;
    fireShredFraction = 0.55;
    fireBurnDps = 95;
    fireBurnDuration = 5.0;
    fireSplashRadius = 2.8;
    damage = 142;
    fireRate = 2.7;
    branchLabel = 'Permafrost Core';
  }
  if (tier >= 4) {
    waterSlowFraction = 0.6;
    freezeGainPerHit = 0.8;
    freezeDuration = 3.4;
    frozenBonusMult = 1.4;
    waterSplashRadius = 4.2;
    metalDamageMult = 2.7;
    metalFireRateMult = 1.6;
    metalArmorPierce = true;
    fireShredFraction = 0.8;
    fireStripAll = true;
    fireBurnDps = 165;
    fireSplashRadius = 3.6;
    damage = 262;
    fireRate = 3.2;
    branchLabel = 'Glacial Rail-Forge';
  }
  if (tier >= 5) {
    waterSlowFraction = 0.68;
    freezeGainPerHit = 1.0;
    freezeDuration = 4.2;
    frozenBonusMult = 1.6;
    waterSplashRadius = 5.4;
    fireEnemyMult = 3.0;
    metalDamageMult = 3.35;
    metalFireRateMult = 1.85;
    metalArmorPierce = true;
    fireShredFraction = 1.0;
    fireStripAll = true;
    fireBurnDps = 280;
    fireBurnDuration = 6.5;
    fireSplashRadius = 4.8;
    damage = 487;
    fireRate = 3.9;
    branchLabel = 'Absolute Zero Reactor';
  }

  return {
    damage,
    fireRate,
    range,
    hiddenDetection,
    flyingDetection,
    waterSlowFraction,
    freezeGainPerHit,
    freezeDuration,
    frozenBonusMult,
    waterSplashRadius,
    fireEnemyMult,
    fireBurnDps,
    fireBurnDuration,
    fireShredFraction,
    fireStripAll,
    fireSplashRadius,
    metalDamageMult,
    metalFireRateMult,
    metalArmorPierce,
    branchLabel,
  };
}

// ---------- SCRAPYARD (One-Path Vehicle Spawner · Unlocked on Elite Two-Lane Scrapyard) ----------
export const SCRAPYARD_TOP_UPGRADES: UpgradeInfo[] = [
  { name: 'Welded Bumpers', cost: 520, summary: 'Spare buggies gain +40% HP · faster dispatch (11.4s)' },
  { name: 'Pickup Frame', cost: 1250, summary: 'Upgrades spawns to Scrap Trucks · max 3 active (9.8s)' },
  { name: 'Mounted Gunners', cost: 3100, summary: 'Deploys 2× Scrap Gun-Trucks per cycle · max 4 active (8.2s)' },
  { name: 'Heavy Twin-Rig', cost: 7800, summary: 'Hidden Detection · Armored Gun-Truck convoy · max 6 active (6.8s)', grantsHidden: true },
  { name: 'War-Rig Juggernaut', cost: 17500, summary: 'Relentless War-Rig convoy (max 8 active, 5.4s cycle)' },
];

export const SCRAPYARD_BOTTOM_UPGRADES: UpgradeInfo[] = [];

export interface ScrapyardStats {
  spawnInterval: number;
  unitType: UnitType;
  batchCount: number;
  maxAlive: number;
  hpMult: number;
  hiddenDetection: boolean;
  branchLabel: string;
}

export function getScrapyardStats(topTier: number, _bottomTier = 0): ScrapyardStats {
  const tier = Math.min(5, Math.max(0, topTier));
  const unitByTier: UnitType[] = ['scrap_buggy', 'scrap_buggy', 'scrap_truck', 'scrap_guntruck', 'scrap_guntruck', 'scrap_warrig'];
  const intervalByTier = [13.5, 11.4, 9.8, 8.2, 6.8, 5.4];
  const maxByTier = [2, 2, 3, 4, 6, 8];
  const batchCount = tier >= 3 ? 2 : 1;
  const labels = ['Salvage Lot', 'Welded Bumpers', 'Pickup Frame', 'Mounted Gunners', 'Heavy Twin-Rig', 'War-Rig Juggernaut'];
  return {
    spawnInterval: intervalByTier[tier],
    unitType: unitByTier[tier],
    batchCount,
    maxAlive: maxByTier[tier],
    hpMult: 1 + tier * 0.22 + (tier >= 1 ? 0.18 : 0),
    hiddenDetection: tier >= 4,
    branchLabel: labels[tier],
  };
}

// ---------- STRIKE TEAM (One-Path Contract Tower · Limit 1 · Men -> Vehicles -> Mechs) ----------
export const STRIKE_TEAM_TOP_UPGRADES: UpgradeInfo[] = [
  { name: 'Recon Detail', cost: 680, summary: 'Hidden Detection · Better squad rifles & faster spawns (8.8s)', grantsHidden: true },
  { name: 'AA Support Team', cost: 1650, summary: 'Flying Detection · Deploys 2 troopers per cycle (7.6s)' },
  { name: 'Turret Vehicles', cost: 4200, summary: 'Deploys armored Strike Turret Trucks onto the lane (6.4s)' },
  { name: 'Mech Hangar', cost: 11200, summary: 'Unlocks Strike Mechs with miniguns & rockets · max 2 Trucks (5.2s)' },
  { name: 'Titan Strike Division', cost: 26500, summary: '3× NVG Squads + 3 Turret Trucks + 2 Strike Mechs (4.2s)' },
];

export const STRIKE_TEAM_BOTTOM_UPGRADES: UpgradeInfo[] = [];

export interface StrikeTeamStats {
  spawnInterval: number;
  squadUnitType: UnitType;
  squadCount: number;
  maxSquadAlive: number;
  hasTruck: boolean;
  truckInterval: number;
  maxTruckAlive: number;
  hasMech: boolean;
  mechInterval: number;
  maxMechAlive: number;
  hiddenDetection: boolean;
  flyingDetection: boolean;
  branchLabel: string;
}

export function getStrikeTeamStats(topTier: number, _bottomTier = 0): StrikeTeamStats {
  const tier = Math.min(5, Math.max(0, topTier));
  const intervalByTier = [10.5, 8.8, 7.6, 6.4, 5.2, 4.2];
  const squadCount = tier >= 5 ? 3 : tier >= 2 ? 2 : 1;
  const maxSquadAlive = 4 + tier;
  const hasTruck = tier >= 3;
  const hasMech = tier >= 4;
  const labels = ['Forward Camp', 'Recon Detail', 'AA Support Team', 'Turret Vehicles', 'Mech Hangar', 'Titan Strike Division'];
  return {
    spawnInterval: intervalByTier[tier],
    squadUnitType: 'strike_trooper',
    squadCount,
    maxSquadAlive,
    hasTruck,
    truckInterval: Math.max(11, 24 - tier * 2.2),
    maxTruckAlive: tier >= 5 ? 3 : tier >= 4 ? 2 : 1,
    hasMech,
    mechInterval: Math.max(18, 34 - tier * 2.6 - (tier >= 5 ? 6 : 0)),
    maxMechAlive: tier >= 5 ? 2 : 1,
    hiddenDetection: tier >= 1,
    flyingDetection: tier >= 2,
    branchLabel: labels[tier],
  };
}

// ---------- VOIDMINER (One-Path Melee/Void Drill · Essence Heal, Overheal Max HP & Cash) ----------
export const VOID_MINER_TOP_UPGRADES: UpgradeInfo[] = [
  { name: 'Phase Optics', cost: 650, summary: 'Innate Hidden boosted · +Essence yield & +18 base heal/round' },
  { name: 'Twin Auger Pods', cost: 1650, summary: 'Faster drill damage (8) · +45 base heal/round & +$120/round' },
  { name: 'Siphon Turbine', cost: 4200, summary: 'Heavy Void extraction · +95 base heal/round & +$280/round' },
  { name: 'Rift Borehead', cost: 10500, summary: 'High melee DPS · +175 base heal/round & +$540/round' },
  { name: 'Abyssal Overcore', cost: 24000, summary: 'Massive drill extraction · +320 base heal/round & +$1,050/round' },
];

export const VOID_MINER_BOTTOM_UPGRADES: UpgradeInfo[] = [];

export interface VoidMinerStats {
  damage: number;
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
  branchLabel: string;
}

export function getVoidMinerStats(topTier: number, _bottomTier = 0): VoidMinerStats {
  const tier = Math.min(5, Math.max(0, topTier));
  const damages = [3, 5, 8, 14, 24, 42];
  const ranges = [6.0, 6.3, 6.6, 6.9, 7.2, 7.6];
  const fireRates = [9.09, 9.5, 10.0, 10.5, 11.2, 12.0]; // 0.11s cd base (matches photo!)
  const essenceHit = [1, 1.4, 2.0, 2.8, 3.8, 5.5];
  const essenceKill = [2, 3, 5, 7, 10, 15];
  const healRound = [15, 33, 60, 110, 190, 335];
  const healPerEss = [0.6, 0.8, 1.0, 1.25, 1.55, 2.0];
  const cashRound = [45, 95, 165, 325, 585, 1095];
  const cashPerEss = [1.2, 1.6, 2.0, 2.5, 3.2, 4.2];
  const labels = ['Void Drill', 'Hidden Visor', 'Twin Auger Pods', 'Siphon Turbine', 'Rift Borehead', 'Abyssal Overcore'];
  return {
    damage: damages[tier],
    fireRate: fireRates[tier],
    range: ranges[tier],
    essencePerHit: essenceHit[tier],
    essencePerKill: essenceKill[tier],
    healPerRound: healRound[tier],
    healPerEssence: healPerEss[tier],
    cashPerRound: cashRound[tier],
    cashPerEssence: cashPerEss[tier],
    hiddenDetection: true, // Innate Hidden Detection from base level
    flyingDetection: false, // Melee ground drill
    branchLabel: labels[tier],
  };
}

// ---------- ARBALIST (One-Path Embedded Explosive Bolts · Death & Manual Chain Detonation) ----------
export const ARBALIST_TOP_UPGRADES: UpgradeInfo[] = [
  { name: 'Sky-Tracker Sight', cost: 520, summary: 'Flying Detection · Faster reload (2.5s) & bigger bolt blast' },
  { name: 'Thermite Barbs', cost: 1350, summary: 'Hidden Detection · 2× bolt blast dmg & wider chain radius', grantsHidden: true },
  { name: 'Repeating Loader', cost: 3400, summary: 'Fires 2 bolts per shot · heavy chain-reaction blasts' },
  { name: 'Volatile Quiver', cost: 8600, summary: 'Massive AoE blasts (6.2r) · huge stack bonus on detonation' },
  { name: 'Cataclysm Arbalest', cost: 20500, summary: '3-bolt volley · armor-shredding super-chain explosions' },
];

export const ARBALIST_BOTTOM_UPGRADES: UpgradeInfo[] = [];

export interface ArbalistStats {
  damage: number;
  fireRate: number;
  range: number;
  boltsPerShot: number;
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
  const fireRates = [1 / 3.0, 1 / 2.5, 1 / 2.15, 1 / 1.85, 1 / 1.6, 1 / 1.35]; // 3s cd base (matches photo!)
  const ranges = [24.0, 26.0, 28.0, 30.0, 32.5, 35.0];
  const bolts = [1, 1, 1, 2, 2, 3];
  const blastDmg = [55, 105, 195, 310, 520, 890];
  const blastRad = [3.8, 4.3, 4.9, 5.5, 6.2, 7.2];
  const stackPct = [0.25, 0.3, 0.35, 0.4, 0.48, 0.6];
  const labels = ['Crossbowman', 'Sky-Tracker Sight', 'Thermite Barbs', 'Repeating Loader', 'Volatile Quiver', 'Cataclysm Arbalest'];
  return {
    damage: damages[tier],
    fireRate: fireRates[tier],
    range: ranges[tier],
    boltsPerShot: bolts[tier],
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
  { name: 'Thermal Optics', cost: 2800, summary: 'Hidden Detection · +Molten blast radius & faster 4.4s reload', grantsHidden: true },
  { name: 'Slag Cluster Core', cost: 5800, summary: 'Splits into 4 cluster bombs on impact · stronger burn DoT' },
  { name: 'Foundry Pressure', cost: 11500, summary: '250 dmg · 24% slow · 5 heavy cluster bombs · wider AoE' },
  { name: 'Volcanic Chamber', cost: 22000, summary: '355 dmg · 3.3s CD · 6 superheated clusters & armor melt' },
  { name: 'Detour Cataclysm', cost: 38000, summary: '520 dmg · Unlocks controlled Napalm Airstrike ability!' },
];

export const MELTDOWN_BOTTOM_UPGRADES: UpgradeInfo[] = [];

export interface MeltdownStats {
  damage: number;
  fireRate: number;
  range: number;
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
  const fireRates = [1 / 5.0, 1 / 4.4, 1 / 4.0, 1 / 3.65, 1 / 3.3, 1 / 2.9];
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
  { name: 'Amplifier Conduits', cost: 2400, summary: 'Stronger siphon laser (18) · wider link reach & faster beam' },
  { name: 'Dual-Core Rig', cost: 5200, summary: 'Adds shoulder laser emitter (2 weapons) · higher siphon bonus' },
  { name: 'Omni-Relay', cost: 10800, summary: 'Siphons armor-piercing & splash energy · +28% nearby buff' },
  { name: 'Orbital Drone Pod', cost: 21000, summary: 'Deploys hovering drone cannon (3 weapons) · rapid 0.22s fire' },
  { name: 'Apex Synthesizer', cost: 36000, summary: 'Full 4-weapon array · +35% DMG/Range aura · massive siphon DPS' },
];

export const HARVESTER_BOTTOM_UPGRADES: UpgradeInfo[] = [];

export interface HarvesterStats {
  damage: number;
  fireRate: number;
  range: number;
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
  const buffDmg = [1.25, 1.25, 1.25, 1.28, 1.32, 1.35];
  const buffRange = [1.25, 1.25, 1.25, 1.28, 1.32, 1.35];
  const weapons = [1, 1, 2, 2, 3, 4];
  const siphonBonus = [0.22, 0.26, 0.3, 0.35, 0.42, 0.5];
  const labels = ['Siphon Scout', 'Amplifier Conduits', 'Dual-Core Rig', 'Omni-Relay', 'Orbital Drone Pod', 'Apex Synthesizer'];
  return {
    damage: damages[tier],
    fireRate: fireRates[tier],
    range: ranges[tier],
    buffDmgMult: buffDmg[tier],
    buffRangeMult: buffRange[tier],
    weaponCount: weapons[tier],
    siphonBonusPerType: siphonBonus[tier],
    hiddenDetection: true,
    flyingDetection: true,
    branchLabel: labels[tier],
  };
}

// ---------- CONTRACTOR (Intermediate · One-Path Spawner + Machine Pistol; Max Lv.5 = Machine Laser Pistol 48 DMG Burst) ----------
export const CONTRACTOR_TOP_UPGRADES: UpgradeInfo[] = [
  { name: 'Chain-Gang Quotas', cost: 850, summary: 'Deploys 2 prisoners every 10.5s · +pistol fire rate & range' },
  { name: 'Hardened Wardens', cost: 1850, summary: 'Adds Trained Killer escort · faster 9.5s spawn cycle' },
  { name: 'Tactical Visor', cost: 3600, summary: 'Hidden Detection · 2 Trained Killers + 2 Prisoners per wave', grantsHidden: true },
  { name: 'Black-Site Payroll', cost: 7400, summary: 'Stronger Trained Killers · higher alive cap & 8.2s cycle' },
  { name: 'Directorate Syndicate', cost: 15500, summary: 'Max prisoner wave & elite Trained Killer death squad' },
];

export const CONTRACTOR_BOTTOM_UPGRADES: UpgradeInfo[] = [];

export interface ContractorStats {
  damage: number;
  fireRate: number;
  range: number;
  burstCount: number;
  prisonerCount: number;
  maxPrisoners: number;
  killerCount: number;
  maxKillers: number;
  spawnInterval: number;
  hiddenDetection: boolean;
  flyingDetection: boolean;
  branchLabel: string;
}

export function getContractorStats(topTier: number, _bottomTier = 0, laserMastery = false): ContractorStats {
  const tier = Math.min(5, Math.max(0, topTier));
  const baseDmg = [6, 10, 16, 24, 34, 48];
  const baseRates = [1 / 0.21, 1 / 0.19, 1 / 0.17, 1 / 0.15, 1 / 0.135, 1 / 0.12];
  const ranges = [22.0, 23.5, 25.0, 27.0, 29.0, 31.5];
  const pCount = [1, 2, 2, 2, 3, 4];
  const pMax = [4, 6, 7, 8, 10, 12];
  const kCount = [0, 0, 1, 2, 2, 3];
  const kMax = [0, 0, 2, 4, 5, 7];
  const intervals = [12.0, 10.5, 9.5, 8.8, 8.2, 7.4];
  const labels = ['Contractor', 'Chain-Gang Quotas', 'Hardened Wardens', 'Tactical Visor', 'Black-Site Payroll', 'Directorate Syndicate'];
  return {
    damage: laserMastery ? 48 : baseDmg[tier],
    fireRate: laserMastery ? 1 / 0.42 : baseRates[tier],
    range: ranges[tier],
    burstCount: laserMastery ? 3 : 1,
    prisonerCount: pCount[tier],
    maxPrisoners: pMax[tier],
    killerCount: kCount[tier],
    maxKillers: kMax[tier],
    spawnInterval: intervals[tier],
    hiddenDetection: tier >= 3, // Hidden Detection LVL 3 (matches photo)
    flyingDetection: tier >= 3,
    branchLabel: labels[tier],
  };
}

// ---------- SONIC SOLDIER (Advanced · 5 Mastered Towers Gate + 5,000 CR · Piercing Slowing Soundwaves & Overcharged Sonic Boom) ----------
export const SONIC_SOLDIER_TOP_UPGRADES: UpgradeInfo[] = [
  { name: 'Focused Amplifier', cost: 1100, summary: '32 soundwave dmg · stronger 28% slow & wider sonic pierce' },
  { name: 'Harmonic Optics', cost: 2400, summary: 'Hidden Detection · faster 1.65s CD & stronger Sonic Boom', grantsHidden: true },
  { name: 'Resonance Capacitor', cost: 4900, summary: 'Charges Overcharge in 3 shots · massive 52% Sonic Boom slow' },
  { name: 'Sub-Bass Disruptor', cost: 9800, summary: '98 dmg · 60% slow on boom · wide 6.2r shockwave blast' },
  { name: 'Apex Sonic Core', cost: 19500, summary: '155 dmg · rapid 1.2s CD · Overcharge every 2 shots · 70% slow!' },
];

export const SONIC_SOLDIER_BOTTOM_UPGRADES: UpgradeInfo[] = [];

export interface SonicSoldierStats {
  damage: number;
  fireRate: number;
  range: number;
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
  const damages = [20, 32, 48, 70, 98, 155];
  const fireRates = [1 / 2.0, 1 / 1.85, 1 / 1.65, 1 / 1.5, 1 / 1.35, 1 / 1.2];
  const ranges = [24.0, 26.0, 28.0, 30.0, 32.5, 35.0];
  const pierce = [3, 4, 5, 6, 7, 9];
  const slowMult = [0.78, 0.72, 0.68, 0.64, 0.58, 0.52];
  const overchargeShots = [4, 4, 3, 3, 3, 2];
  const boomDmg = [65, 105, 165, 245, 360, 560];
  const boomRad = [4.0, 4.5, 5.0, 5.6, 6.2, 7.2];
  const boomSlowMult = [0.55, 0.52, 0.48, 0.45, 0.4, 0.3];
  const labels = ['Sonic Soldier', 'Focused Amplifier', 'Harmonic Optics', 'Resonance Capacitor', 'Sub-Bass Disruptor', 'Apex Sonic Core'];
  return {
    damage: damages[tier],
    fireRate: fireRates[tier],
    range: ranges[tier],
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
  { name: 'Thermal Optics', cost: 650, summary: 'Hidden Detection · +Range (29) & stronger sniper rounds', grantsHidden: true },
  { name: 'High-Velocity Rounds', cost: 1650, summary: 'Armor-Piercing · Pierces 2 targets, 320 DMG & 31 Rng' },
  { name: 'Laser Sniper', cost: 4400, summary: 'Swaps to Laser Sniper · Instant piercing cyan laser beams (pierce 4, 540 DMG)' },
  { name: 'Overcharged Laser', cost: 11200, summary: 'High-energy laser splash (3.2r) · 880 DMG, pierce 5, 37 Rng' },
  { name: 'Nuclear Sniper', cost: 26500, summary: 'Nuclear Bullets · 6.8r blast, 1,850 DMG, heavy Radiation DoT & 22% slow' },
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

export function getMarksmanStats(topTier: number, _bottomTier = 0): MarksmanStats {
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
  bottom: number,
  tier6 = false
): GunslingerWeaponChoice[] {
  if (tier6) return ['bounty', 'shotgun', 'dual', 'antique_rifle'];
  if (bottom >= 5) return ['shotgun', 'dual', 'antique_rifle'];
  if (bottom === 4) return ['revolver', 'shotgun', 'dual'];
  if (bottom === 3) return ['revolver', 'shotgun'];
  if (top >= 3) return ['bounty'];
  return ['revolver'];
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
      : unlocked[tier6 ? 0 : unlocked.length - 1];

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

  // Top Path Tiers 3–5: Bounty Hunter (Holster & High Noon)
  if (top >= 3) {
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

  // Base & Tiers 1–2: Single Revolver stat upgrades ONLY
  const dmgByTop = [34, 46, 58];
  const rofByTop = [1.35, 1.45, 1.85];
  const rangeByBottom = [16.5, 18.2, 19.6];
  const reloadByBottom = [1.85, 1.55, 1.25];
  return {
    damage: dmgByTop[top] + bottom * 7,
    fireRate: rofByTop[top] + bottom * 0.08,
    range: rangeByBottom[bottom] + top * 0.9,
    maxAmmo: 6,
    reloadTime: Math.max(0.95, reloadByBottom[bottom] - top * 0.12),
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
      hasRepairDrone: true,
      healRadius: healRadius[bottom],
      healPerSec: healPerSec[bottom],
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
  const maxTier = Math.max(top, bottom);
  const revealAbilityKind: 'none' | 'flare' | 'radar' =
    tier6 || maxTier >= 4 ? 'radar' : maxTier >= 3 ? 'flare' : 'none';
  const revealAbilityDuration = revealAbilityKind === 'radar' ? 30 : revealAbilityKind === 'flare' ? 10 : 0;
  const revealAbilityCooldown = revealAbilityKind === 'radar' ? 45 : revealAbilityKind === 'flare' ? 22 : 0;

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
  // Bottom Path Tiers 3–5: Controlled Semi-Auto Recon Rifle (~0.5s–0.6s between shots), reduced range & Recon Tag/Reveal (NO fire/burn!)
  if (bottom >= 3) {
    const dmgTable = [0, 0, 0, 72, 98, 134];
    const rateTable = [0, 0, 0, 1.65, 1.82, 2.0]; // 0.61s / 0.55s / 0.50s between shots
    const rangeTable = [0, 0, 0, 15.5, 16.2, 17.0];
    const magTable = [5, 5, 5, 10, 12, 16];
    const reloadTable = [2.4, 2.15, 1.95, 1.75, 1.65, 1.5];
    const revealDurTable = [0, 0, 0, 5.0, 7.0, 9.0];
    const tagBonusTable = [0, 0, 0, 0.2, 0.28, 0.38];
    const effRange = rangeTable[bottom] + top * 1.2;
    return {
      damage: dmgTable[bottom] + top * 18,
      fireRate: rateTable[bottom],
      range: effRange,
      maxAmmo: magTable[bottom],
      reloadTime: reloadTable[bottom],
      hiddenDetection: bottom >= 5, // Tiers 3-4 use active Flare (10s) / Radar (30s) ability!
      flyingDetection: true,
      pierceCount: 0,
      armorPiercing: false,
      revealDuration: revealDurTable[bottom],
      tagBonus: tagBonusTable[bottom],
      isAutoSniper: true,
      isAntiMateriel: false,
      hasNvg: false,
      revealAbilityKind,
      revealAbilityDuration,
      revealAbilityCooldown,
      revealAbilityRadius: revealAbilityKind === 'radar' ? Math.max(24, effRange + 6) : 13,
      branchLabel: 'Recon Semi-Auto',
    };
  }

  // Base + Tiers 1–2 on either path (no weapon swap / no gimmicks!) & Top Path Tiers 3–5 (Anti-Materiel)
  const topDmg = [95, 130, 175, 260, 440, 780];
  const topRate = [0.55, 0.58, 0.62, 0.52, 0.56, 0.62];
  const topRange = [22.5, 24.0, 25.5, 27.5, 30.5, 34.0];
  const topReload = [2.4, 2.2, 2.0, 2.35, 2.2, 2.05];
  const pierceTable = [0, 0, 0, 2, 3, 4];
  const bonusDmg = bottom * 24;
  const bonusRange = bottom * 1.0;
  const bonusReload = bottom * 0.16;
  const effRange = topRange[top] + bonusRange;

  return {
    damage: topDmg[top] + bonusDmg,
    fireRate: topRate[top] + bottom * 0.08,
    range: effRange,
    maxAmmo: 5,
    reloadTime: Math.max(1.4, topReload[top] - bonusReload),
    hiddenDetection: top >= 5, // Tiers 3-4 use active Flare (10s) / Radar (30s) ability!
    flyingDetection: true,
    pierceCount: pierceTable[top],
    armorPiercing: top >= 4,
    revealDuration: 0,
    tagBonus: 0,
    isAutoSniper: false,
    isAntiMateriel: top >= 3,
    hasNvg: top >= 5,
    revealAbilityKind,
    revealAbilityDuration,
    revealAbilityCooldown,
    revealAbilityRadius: revealAbilityKind === 'radar' ? Math.max(26, effRange) : 13,
    branchLabel: top >= 5 ? 'NVG Elite Sniper' : top >= 3 ? 'Anti-Materiel' : 'Recon Sniper',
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
  if (bottom >= 3 || (bottom > top && bottom >= 1)) {
    const damageTable = [18, 30, 48, 108, 185, 320];
    const rateTable = [2.4, 2.2, 1.9, 1.65, 1.45, 1.35];
    const rangeTable = [10.5, 12.0, 13.5, 15.8, 17.5, 19.8];
    const magTable = [16, 12, 10, 8, 6, 5];
    const reloadTable = [1.5, 1.45, 1.55, 1.65, 1.8, 1.7];
    const bonusDmg = top * 6;
    const bonusRate = top * 0.28;
    const bonusMag = top * 3;
    return {
      damage: damageTable[bottom] + bonusDmg,
      fireRate: rateTable[bottom] + bonusRate,
      range: rangeTable[bottom] + top * 0.5,
      maxAmmo: magTable[bottom] + bonusMag,
      reloadTime: reloadTable[bottom],
      hiddenDetection: bottom >= 3,
      flyingDetection: true,
      rocketChance: 0,
      rocketDamage: 0,
      rocketSplash: 0,
      burnDps: 0,
      burnDuration: 0,
      branchLabel: bottom >= 3 ? 'DMR Marksman' : 'Rifleman',
    };
  }

  const damageTable = [18, 22, 26, 33, 44, 60];
  const rateTable = [2.4, 3.6, 5.2, 7.2, 9.5, 12.5];
  const rangeTable = [10.5, 11.2, 12.0, 12.8, 13.6, 14.5];
  const magTable = [16, 28, 45, 75, 110, 160];
  const reloadTable = [1.5, 1.55, 1.65, 1.8, 1.95, 1.9];
  const rChanceTable = [0, 0, 0, 0.14, 0.20, 0.26];
  const rDmgTable = [0, 0, 0, 52, 85, 130];
  const rSplashTable = [0, 0, 0, 2.8, 3.3, 3.8];
  const bonusDmg = bottom * 10;
  const bonusRange = bottom * 1.1;
  return {
    damage: damageTable[top] + bonusDmg,
    fireRate: rateTable[top],
    range: rangeTable[top] + bonusRange,
    maxAmmo: magTable[top],
    reloadTime: reloadTable[top],
    hiddenDetection: false,
    flyingDetection: true,
    rocketChance: rChanceTable[top],
    rocketDamage: rDmgTable[top],
    rocketSplash: rSplashTable[top],
    burnDps: 0,
    burnDuration: 0,
    branchLabel: top >= 3 ? 'Rocket Gunner' : 'Rifleman',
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

export function getGunboatStats(top: number, bottom: number, tier6 = false): GunboatStats {
  if (tier6) {
    return {
      damage: 112,
      fireRate: 12.0,
      range: 21.5,
      maxAmmo: 120,
      reloadTime: 1.5,
      rocketChance: 0.5,
      rocketDamage: 245,
      rocketSplash: 5.5,
      rocketSalvo: 3,
      isGreekFire: true,
      burnDps: 130,
      burnDuration: 6.2,
      hiddenDetection: true,
      flyingDetection: true,
      hasDualWeapons: true,
      branchLabel: 'APEX · Dreadnought Cruiser',
    };
  }
  // Greek Fire cone & Burn DoT ONLY unlock starting at Tier 3 (0-3 to 0-5)
  if (bottom >= 3) {
    const dpsTable = [0, 0, 0, 84, 128, 195];
    const burnTable = [0, 0, 0, 48, 72, 108];
    const rangeTable = [12.5, 12.5, 12.5, 12.4, 13.2, 14.2];
    const durTable = [0, 0, 0, 4.5, 5.2, 6.0];
    const tankTable = [28, 36, 46, 50, 62, 78];
    return {
      damage: dpsTable[bottom] + top * 8,
      fireRate: 6.5,
      range: rangeTable[bottom] + top * 0.6,
      maxAmmo: tankTable[bottom],
      reloadTime: 2.1,
      rocketChance: 0,
      rocketDamage: 0,
      rocketSplash: 0,
      rocketSalvo: 0,
      isGreekFire: true,
      burnDps: burnTable[bottom] + top * 4,
      burnDuration: durTable[bottom],
      hiddenDetection: false,
      flyingDetection: false,
      branchLabel: 'Greek Fire Boat',
    };
  }

  // Tiers 0–2 on BOTH paths keep the base machine-gun bullet attack (NO rockets, NO fire AoE)
  const dmgTable = [22, 27, 34, 42, 54, 70];
  const rateTable = [3.6, 4.8, 5.8, 7.2, 8.8, 10.6];
  const rangeTable = [12.5, 13.6, 14.8, 16.0, 17.5, 19.2];
  const magTable = [28, 36, 46, 60, 78, 105];
  const rChance = [0, 0, 0, 0.28, 0.36, 0.44];
  const rDmg = [0, 0, 0, 95, 140, 210];
  const rSplash = [0, 0, 0, 3.8, 4.4, 5.2];
  const rSalvo = [0, 0, 0, 1, 2, 3];
  return {
    damage: dmgTable[top] + bottom * 8,
    fireRate: rateTable[top] + bottom * 0.55,
    range: rangeTable[top] + bottom * 0.6,
    maxAmmo: magTable[top] + bottom * 8,
    reloadTime: 1.9,
    rocketChance: rChance[top],
    rocketDamage: rDmg[top],
    rocketSplash: rSplash[top],
    rocketSalvo: rSalvo[top],
    isGreekFire: false,
    burnDps: 0,
    burnDuration: 0,
    hiddenDetection: false,
    flyingDetection: true,
    branchLabel: top >= 3 ? 'Assault Craft' : 'Patrol Boat',
  };
}

export interface BarracksConfig {
  spawnInterval: number;
  squadUnitType: 'pistoleero' | 'rifleman' | 'nvg';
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
  branchLabel: string;
}

export function getBarracksConfig(top: number, bottom: number, tier6 = false): BarracksConfig {
  if (tier6) {
    return {
      spawnInterval: 5.6,
      squadUnitType: 'nvg',
      squadCount: 5,
      maxSquadAlive: 12,
      hasRailtroopers: true,
      railInterval: 38.0,
      railCount: 2,
      maxRailAlive: 5,
      hasQuadRocket: true,
      quadInterval: 15.0,
      hasShielder: true,
      shieldInterval: 18.0,
      hasFlamethrower: true,
      flameInterval: 17.0,
      hiddenDetection: true,
      branchLabel: 'APEX · Taskforce HQ',
    };
  }
  const intervalByBottom = [12.0, 9.5, 7.5, 7.2, 7.0, 6.8];
  const squadUnitType: 'pistoleero' | 'rifleman' | 'nvg' =
    top >= 4 ? 'nvg' : top >= 2 ? 'rifleman' : 'pistoleero';
  const squadCount = top >= 3 ? 4 : top >= 1 ? 2 : 1;

  let branchLabel = 'Garrison';
  if (top >= 5) branchLabel = 'Rail Command';
  else if (top >= 4) branchLabel = 'NVG Squad';
  else if (bottom >= 5) branchLabel = 'Heavy Support';
  else if (bottom >= 4) branchLabel = 'Riot Support';
  else if (bottom >= 3) branchLabel = 'Rocket Squad';
  else if (top >= 2) branchLabel = 'Burst Infantry';

  return {
    spawnInterval: intervalByBottom[bottom],
    squadUnitType,
    squadCount,
    maxSquadAlive: 8,
    hasRailtroopers: top >= 5,
    railInterval: 60.0,
    railCount: 2,
    maxRailAlive: 4,
    hasQuadRocket: bottom >= 3,
    quadInterval: 22.0,
    hasShielder: bottom >= 4,
    shieldInterval: 25.0,
    hasFlamethrower: bottom >= 5,
    flameInterval: 24.0,
    hiddenDetection: top >= 4,
    branchLabel,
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
};

export const FIRST_RESPONDERS_TOP_UPGRADES: UpgradeInfo[] = [
  { name: 'Beat Patrol', cost: 450, summary: 'Deploys slow Police Officers with kevlar & air-capable pistols' },
  { name: 'Riot Responders', cost: 1100, summary: 'Adds Riot Shielders with 25% collision resist (takes Enemy HP ÷ 4 on collision)' },
  { name: 'Patrol Support Unit', cost: 2200, summary: 'Unlocks mid-map Police Car on roads (plus Patrol Boat on water maps)' },
  { name: 'SWAT Breach Team', cost: 5800, summary: 'Deploys armored SWAT Operatives with Air & Hidden detection' },
  { name: 'Military Task Force', cost: 12500, summary: 'Max Police/Riot/SWAT + deploys 2 Military Troopers (max 4) & heavy fire support' },
];

export const FIRST_RESPONDERS_BOTTOM_UPGRADES: UpgradeInfo[] = [
  { name: 'Field EMT', cost: 420, summary: 'Combat Medic heals damaged units & towers (Lvl 1 submerged rescue passive)' },
  { name: 'Trauma Laser', cost: 1050, summary: 'Stronger healing laser beams & faster medic response' },
  { name: 'Ambulance Support', cost: 2150, summary: 'Unlocks Ambulance on roads (plus Rescue Boat on water maps) to heal & stabilize' },
  { name: 'Cryo-Stabilizers', cost: 5600, summary: '2× laser heal output + double submerged flood rescue payout' },
  { name: 'Phoenix Protocol', cost: 12200, summary: 'Max Combat Medics & Ambulance — revives fallen units & towers ONCE!' },
];

export interface FirstRespondersStats {
  policeCount: number;
  maxPolice: number;
  riotCount: number;
  maxRiot: number;
  swatCount: number;
  maxSwat: number;
  militaryCount: number;
  maxMilitary: number;
  medicCount: number;
  maxMedic: number;
  hasBoat: boolean;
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

export function getFirstRespondersStats(topTier: number, bottomTier: number): FirstRespondersStats {
  const top = Math.min(5, Math.max(0, topTier));
  const bot = Math.min(5, Math.max(0, bottomTier));
  const policeCounts = [2, 3, 3, 3, 4, 4];
  const maxPoliceArr = [4, 6, 6, 6, 8, 8];
  const riotCounts = [0, 0, 2, 2, 2, 3];
  const maxRiotArr = [0, 0, 3, 4, 4, 6];
  const swatCounts = [0, 0, 0, 0, 1, 2];
  const maxSwatArr = [0, 0, 0, 0, 2, 4];
  const militaryCounts = [0, 0, 0, 0, 0, 2];
  const maxMilitaryArr = [0, 0, 0, 0, 0, 4];
  const medicCounts = [0, 1, 1, 2, 2, 3];
  const maxMedicArr = [0, 2, 3, 4, 5, 6];
  const hasBoat = top >= 3 || bot >= 3; // Unlocks Police Car / Ambulance (and Boat on water maps) at tier 3 on either path
  const boatHealerMode = bot >= 1;
  const healPerPulse = bot === 0 ? 0 : [0, 22, 40, 62, 105, 165][bot];
  const healInterval = bot === 0 ? 3.5 : [3.5, 2.8, 2.3, 1.9, 1.5, 1.2][bot];
  const spawnInterval =
    top > 0
      ? [11.5, 10.2, 9.4, 8.8, 8.2, 7.2][top]
      : [11.5, 10.4, 9.2, 8.6, 8.0, 7.0][bot];
  const branchLabel =
    top > 0
      ? ['First Responders', 'Beat Patrol', 'Riot Responders', 'Patrol Support Unit', 'SWAT Breach Team', 'Military Task Force'][top]
      : ['First Responders', 'Field EMT', 'Trauma Laser', 'Ambulance Support', 'Cryo-Stabilizers', 'Phoenix Protocol'][bot];
  return {
    policeCount: policeCounts[top],
    maxPolice: maxPoliceArr[top],
    riotCount: riotCounts[top],
    maxRiot: maxRiotArr[top],
    swatCount: swatCounts[top],
    maxSwat: maxSwatArr[top],
    militaryCount: militaryCounts[top],
    maxMilitary: maxMilitaryArr[top],
    medicCount: medicCounts[bot],
    maxMedic: maxMedicArr[bot],
    hasBoat,
    boatHealerMode,
    boatDamageMult: top > 0 ? [1.0, 1.2, 1.4, 1.85, 2.25, 3.0][top] : 1.0,
    healPerPulse,
    healInterval,
    hasRevive: bot >= 5,
    rescueValuePerUnit: bot >= 4 ? 240 : bot >= 2 ? 180 : 120,
    spawnInterval,
    range: 22 + Math.max(top, bot) * 2.0,
    hiddenDetection: top >= 4,
    flyingDetection: true,
    branchLabel,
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

// ---------- THE DETOUR (Event · Uncharted Hot Planet · 1 Wide Path · 3 Enemies at Once · Unlocks Meltdown) ----------
export const DETOUR_WAVES: WaveDefinition[] = [
  { wave: 1, bonus: 380, note: 'CRASH SITE BREACH! 3-WIDE SWARM INCOMING', groups: [{ type: 'infantry', count: 9, interval: 1.6, hpMult: 0.9 }, { type: 'scout', count: 6, interval: 1.4, hpMult: 0.85, delay: 5.0 }] },
  { wave: 2, bonus: 440, note: 'Maintain Oxygen & Vent Thermals!', groups: [{ type: 'scout', count: 12, interval: 1.25, hpMult: 0.95 }, { type: 'infantry', count: 9, interval: 1.4, hpMult: 1.05, delay: 4.0 }] },
  { wave: 3, bonus: 650, note: 'Thermal Spikes Rising!', groups: [{ type: 'mire_shambler', count: 9, interval: 1.6, hpMult: 0.78 }, { type: 'armored_truck', count: 3, interval: 3.6, hpMult: 0.85, delay: 4.5 }] },
  { wave: 4, bonus: 780, note: 'HEATWAVE DETECTED · Watch Thermals!', groups: [{ type: 'mire_stalker', count: 6, interval: 2.0, hpMult: 0.6 }, { type: 'stealth', count: 6, interval: 1.8, hpMult: 0.8, delay: 4.0 }] },
  { wave: 5, bonus: 900, note: 'Airborne Scavengers Inbound!', groups: [{ type: 'drone', count: 9, interval: 1.4, hpMult: 0.9 }, { type: 'mire_brute', count: 3, interval: 3.2, hpMult: 0.72, delay: 3.5 }] },
  { wave: 6, bonus: 920, note: 'Repair Ship Hull Between Surges!', groups: [{ type: 'pmc_breacher', count: 12, interval: 1.1, hpMult: 1.05 }, { type: 'pmc_apc', count: 3, interval: 3.2, hpMult: 0.95, delay: 4.0 }] },
  { wave: 7, bonus: 1120, note: 'SOLAR HEATWAVE SURGE!', groups: [{ type: 'mire_stalker', count: 12, interval: 1.3, hpMult: 0.85 }, { type: 'mire_spitter', count: 6, interval: 2.1, hpMult: 0.82, delay: 3.5 }] },
  { wave: 8, bonus: 1380, note: 'Heavy Armored Trio!', groups: [{ type: 'mire_brute', count: 6, interval: 2.7, hpMult: 0.85 }, { type: 'pmc_gunship', count: 6, interval: 1.5, hpMult: 0.9, delay: 3.0 }] },
  { wave: 9, bonus: 1680, note: 'O₂ Pressure Dropping Fast!', groups: [{ type: 'iron_shielder', count: 9, interval: 1.35, hpMult: 1.0 }, { type: 'pmc_exomech', count: 3, interval: 3.2, hpMult: 0.95, delay: 4.5 }] },
  { wave: 10, bonus: 2100, note: 'FINAL HEATWAVE · REPAIR SHIP TO 100%!', groups: [{ type: 'mire_brute', count: 6, interval: 2.3, hpMult: 0.92 }, { type: 'mire_spitter', count: 6, interval: 1.9, hpMult: 0.92, delay: 2.5 }, { type: 'vulture_gunship', count: 6, interval: 1.6, hpMult: 0.88, delay: 4.0 }] },
  {
    wave: 11,
    bonus: 2700,
    note: 'Escape Window Opening Soon!',
    groups: [
      { type: 'iron_mech', count: 3, interval: 3.0, hpMult: 0.88 },
      { type: 'mire_stalker', count: 12, interval: 1.2, hpMult: 0.95, delay: 1.5 },
      { type: 'globex_gunship', count: 6, interval: 1.6, hpMult: 0.85, delay: 4.0 },
    ],
  },
  {
    wave: 12,
    bonus: 4500,
    note: 'BOSS: SCORCHED LEVIATHAN · LAUNCH HOME!',
    groups: [
      { type: 'mire_leviathan', count: 1, interval: 1.0, hpMult: 0.58, delay: 1.5 },
      { type: 'mire_brute', count: 6, interval: 2.7, hpMult: 0.9, delay: 3.0 },
      { type: 'mire_stalker', count: 12, interval: 1.3, hpMult: 0.9, delay: 5.0 },
    ],
  },
];

export function getWavesForDifficulty(diff: DifficultyId): WaveDefinition[] {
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
