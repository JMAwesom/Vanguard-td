import type { TacticalDamageType } from './combatRules';
import type { TowerType, UpgradeInfo } from './types';

export type TowerModId =
  | 'default'
  | 'compact'
  | 'disruptor'
  | 'rotary_minigun'
  | 'heavy_laser_sniper';

export interface ModUnlockRequirement {
  accountLevel: number;
  kills: number;
  wins: number;
  credits: number;
}

export interface ModLevelRow {
  level: number;
  name: string;
  cost: number; // placement cost at level 0, upgrade cost thereafter
  damage: number;
  cooldown: number; // seconds per shot
  range: number;
  accuracy: number;
  damageType: TacticalDamageType;
  pierce: number;
  hidden: boolean;
  air: boolean;
  special?: string;
}

export interface TowerModDef {
  id: TowerModId;
  towerType: 'starbreaker' | 'cobalt_9';
  slot: 'default' | 'branch_a' | 'branch_b';
  name: string;
  shortLabel: string;
  tagline: string;
  summary: string;
  damageType: TacticalDamageType;
  unlimitedAmmo: boolean;
  placeCost: number;
  baseDamage: number;
  baseCooldown: number;
  baseRange: number;
  baseAccuracy: number;
  basePierce: number;
  unlock: ModUnlockRequirement;
  levels: ModLevelRow[];
  upgrades: UpgradeInfo[];
}

export const MOD_BAY_ENABLED_TOWERS: ReadonlySet<TowerType> = new Set<TowerType>([
  'starbreaker',
  'cobalt_9',
]);

export function hasModBay(type: TowerType): type is 'starbreaker' | 'cobalt_9' {
  return MOD_BAY_ENABLED_TOWERS.has(type);
}

// ---------------------------------------------------------------------------
// STARBREAKER (Default + Compact + Disruptor)
// ---------------------------------------------------------------------------

export const STARBREAKER_DEFAULT_LEVELS: ModLevelRow[] = [
  {
    level: 0,
    name: 'Standard Starbreaker',
    cost: 7500,
    damage: 800,
    cooldown: 9.0,
    range: 40,
    accuracy: 96,
    damageType: 'laser',
    pierce: 1,
    hidden: false,
    air: false,
    special: 'Heavy orbital rail-cannon shot',
  },
  {
    level: 1,
    name: 'Aerial Optic Link',
    cost: 4800,
    damage: 1120,
    cooldown: 8.2,
    range: 42,
    accuracy: 96,
    damageType: 'laser',
    pierce: 1,
    hidden: false,
    air: true,
    special: 'Grants [Air] detection',
  },
  {
    level: 2,
    name: 'Twin Capacitor Drums',
    cost: 9200,
    damage: 1650,
    cooldown: 7.4,
    range: 44,
    accuracy: 97,
    damageType: 'laser',
    pierce: 1,
    hidden: false,
    air: true,
    special: 'Faster charge cycle',
  },
  {
    level: 3,
    name: 'Orbital Telemetry Lock',
    cost: 15500,
    damage: 2450,
    cooldown: 6.4,
    range: 47,
    accuracy: 98,
    damageType: 'laser',
    pierce: 1,
    hidden: true,
    air: true,
    special: 'Grants Hidden detection',
  },
  {
    level: 4,
    name: 'Bio-Plasma Overcharge',
    cost: 28000,
    damage: 3800,
    cooldown: 5.5,
    range: 50,
    accuracy: 98,
    damageType: 'laser',
    pierce: 2,
    hidden: true,
    air: true,
    special: 'Pierces 2 targets',
  },
  {
    level: 5,
    name: 'Starbreaker Lance MK-V',
    cost: 52000,
    damage: 6200,
    cooldown: 4.6,
    range: 54,
    accuracy: 99,
    damageType: 'laser',
    pierce: 2,
    hidden: true,
    air: true,
    special: 'Orbital capital-class beam',
  },
];

export const STARBREAKER_COMPACT_LEVELS: ModLevelRow[] = [
  {
    level: 0,
    name: 'Compact Rail-Pistol',
    cost: 950,
    damage: 135,
    cooldown: 2.2,
    range: 22,
    accuracy: 95,
    damageType: 'laser',
    pierce: 1,
    hidden: false,
    air: true,
    special: 'Early-game compact rail-pistol',
  },
  {
    level: 1,
    name: 'Overcharged Coils',
    cost: 1200,
    damage: 195,
    cooldown: 1.9,
    range: 24,
    accuracy: 96,
    damageType: 'laser',
    pierce: 1,
    hidden: false,
    air: true,
  },
  {
    level: 2,
    name: 'Magnetic Rifling',
    cost: 2400,
    damage: 295,
    cooldown: 1.6,
    range: 27,
    accuracy: 97,
    damageType: 'laser',
    pierce: 1,
    hidden: true,
    air: true,
    special: 'Grants Hidden detection',
  },
  {
    level: 3,
    name: 'Dual-Cell Capacitor',
    cost: 4600,
    damage: 420,
    cooldown: 1.45,
    range: 30,
    accuracy: 98,
    damageType: 'laser',
    pierce: 2,
    hidden: true,
    air: true,
    special: 'High-rate piercing burst (HIDDEN tier)',
  },
  {
    level: 4,
    name: 'Supercooled Accelerator',
    cost: 4200,
    damage: 420,
    cooldown: 1.45,
    range: 32,
    accuracy: 98,
    damageType: 'laser',
    pierce: 2,
    hidden: false,
    air: true,
    special: 'Sustained fire with reduced heat buildup',
  },
  {
    level: 5,
    name: 'Orbital Sidearm Overdrive',
    cost: 9500,
    damage: 760,
    cooldown: 1.25,
    range: 35,
    accuracy: 99,
    damageType: 'laser',
    pierce: 3,
    hidden: false,
    air: true,
    special: 'Orbital-linked rail sidearm · MAX TIER (5/5)',
  },
];

export const STARBREAKER_DISRUPTOR_LEVELS: ModLevelRow[] = [
  {
    level: 0,
    name: 'Disruptor Rail-Carbine',
    cost: 4800,
    damage: 160,
    cooldown: 1.4,
    range: 32,
    accuracy: 96,
    damageType: 'laser',
    pierce: 1,
    hidden: false,
    air: true,
    special: 'Stuns Armored/Robotic & strips shields',
  },
  {
    level: 1,
    name: 'Overcharged Coils',
    cost: 3600,
    damage: 225,
    cooldown: 1.22,
    range: 34,
    accuracy: 97,
    damageType: 'laser',
    pierce: 1,
    hidden: false,
    air: true,
    special: '+25% stun duration & 30% shield strip',
  },
  {
    level: 2,
    name: 'Sync Pulse',
    cost: 6800,
    damage: 320,
    cooldown: 1.05,
    range: 36,
    accuracy: 98,
    damageType: 'laser',
    pierce: 1,
    hidden: true,
    air: true,
    special: 'Grants Hidden detection · 45% shield strip',
  },
  {
    level: 3,
    name: 'Shield-Breaker Harmonic',
    cost: 12500,
    damage: 380,
    cooldown: 1.05,
    range: 39,
    accuracy: 99,
    damageType: 'laser',
    pierce: 2,
    hidden: true,
    air: true,
    special: '2-target arc chain (HIDDEN tier)',
  },
  {
    level: 4,
    name: 'Arc-Chain Capacitor',
    cost: 8500,
    damage: 380,
    cooldown: 1.05,
    range: 41,
    accuracy: 99,
    damageType: 'laser',
    pierce: 2,
    hidden: false,
    air: true,
    special: 'Arc chain jumps to 2 nearby targets',
  },
  {
    level: 5,
    name: 'Kinetic Surge Overdrive',
    cost: 18500,
    damage: 640,
    cooldown: 0.85,
    range: 44,
    accuracy: 99,
    damageType: 'laser',
    pierce: 3,
    hidden: false,
    air: true,
    special: '0.45s stun + 35% shield strip · MAX TIER (5/5)',
  },
];

// ---------------------------------------------------------------------------
// COBALT-9 (Default + Rotary Plasma Minigun + Heavy Laser Sniper)
// ---------------------------------------------------------------------------

export const COBALT9_DEFAULT_LEVELS: ModLevelRow[] = [
  {
    level: 0,
    name: 'Standard Cobalt-9',
    cost: 5500,
    damage: 480,
    cooldown: 2.78,
    range: 26,
    accuracy: 96,
    damageType: 'laser',
    pierce: 1,
    hidden: false,
    air: false,
    special: 'Twin-mode plasma/railgun · ∞ ammo',
  },
  {
    level: 1,
    name: 'Flux Accelerator',
    cost: 4200,
    damage: 525,
    cooldown: 2.27,
    range: 27,
    accuracy: 96,
    damageType: 'laser',
    pierce: 1,
    hidden: false,
    air: true,
  },
  {
    level: 2,
    name: 'Thermal Optic Array',
    cost: 9800,
    damage: 585,
    cooldown: 1.92,
    range: 29,
    accuracy: 97,
    damageType: 'laser',
    pierce: 1,
    hidden: true,
    air: true,
  },
  {
    level: 3,
    name: 'CS-9 Hyper-Rail',
    cost: 24000,
    damage: 770,
    cooldown: 1.59,
    range: 30.5,
    accuracy: 97,
    damageType: 'laser',
    pierce: 4,
    hidden: true,
    air: true,
  },
  {
    level: 4,
    name: 'Cobalt Tempest',
    cost: 58000,
    damage: 1080,
    cooldown: 1.3,
    range: 33,
    accuracy: 98,
    damageType: 'laser',
    pierce: 6,
    hidden: true,
    air: true,
  },
  {
    level: 5,
    name: 'Singularity Storm',
    cost: 180000,
    damage: 1650,
    cooldown: 1.05,
    range: 36,
    accuracy: 99,
    damageType: 'laser',
    pierce: 6,
    hidden: true,
    air: true,
  },
];

export const COBALT9_ROTARY_MINIGUN_LEVELS: ModLevelRow[] = [
  {
    level: 0,
    name: 'Rotary Plasma Minigun',
    cost: 5500,
    damage: 42,
    cooldown: 0.18,
    range: 24,
    accuracy: 92,
    damageType: 'laser',
    pierce: 1,
    hidden: false,
    air: true,
    special: '6-barrel rapid-fire · NO PIERCE (1 target)',
  },
  {
    level: 1,
    name: 'Accelerated Spin-Motor',
    cost: 3800,
    damage: 56,
    cooldown: 0.16,
    range: 24.5,
    accuracy: 93,
    damageType: 'laser',
    pierce: 1,
    hidden: false,
    air: true,
  },
  {
    level: 2,
    name: 'Cryo-Cooled Barrels',
    cost: 8400,
    damage: 78,
    cooldown: 0.145,
    range: 25.5,
    accuracy: 94,
    damageType: 'laser',
    pierce: 1,
    hidden: true,
    air: true,
    special: 'Grants Hidden detection',
  },
  {
    level: 3,
    name: 'Overdrive Capacitor Feed',
    cost: 19500,
    damage: 112,
    cooldown: 0.13,
    range: 26.5,
    accuracy: 95,
    damageType: 'laser',
    pierce: 1,
    hidden: true,
    air: true,
  },
  {
    level: 4,
    name: 'Superheated Plasma Bolts',
    cost: 44000,
    damage: 165,
    cooldown: 0.115,
    range: 27.5,
    accuracy: 95,
    damageType: 'laser',
    pierce: 1,
    hidden: true,
    air: true,
  },
  {
    level: 5,
    name: 'Hyper-Rotary Barrage',
    cost: 96000,
    damage: 240,
    cooldown: 0.1,
    range: 29,
    accuracy: 96,
    damageType: 'laser',
    pierce: 1,
    hidden: true,
    air: true,
    special: 'Max suppression · Single-target only',
  },
];

export const COBALT9_HEAVY_LASER_SNIPER_LEVELS: ModLevelRow[] = [
  {
    level: 0,
    name: 'Heavy Laser Sniper',
    cost: 7800,
    damage: 1650,
    cooldown: 4.8,
    range: 44,
    accuracy: 99,
    damageType: 'heavy_laser',
    pierce: 1,
    hidden: true,
    air: true,
    special: 'HEAVY LASER · Innate Hidden + Air',
  },
  {
    level: 1,
    name: 'Extended Focal Lens',
    cost: 5250, // +25% vs default $4,200
    damage: 2250,
    cooldown: 4.5,
    range: 46.5,
    accuracy: 99,
    damageType: 'heavy_laser',
    pierce: 1,
    hidden: true,
    air: true,
  },
  {
    level: 2,
    name: 'High-Output Capacitor',
    cost: 12250, // +25% vs default $9,800
    damage: 3150,
    cooldown: 4.2,
    range: 49,
    accuracy: 99,
    damageType: 'heavy_laser',
    pierce: 1,
    hidden: true,
    air: true,
  },
  {
    level: 3,
    name: 'Thermal Target Acquisition',
    cost: 30000, // +25% vs default $24,000
    damage: 4450,
    cooldown: 3.9,
    range: 52,
    accuracy: 99,
    damageType: 'heavy_laser',
    pierce: 1,
    hidden: true,
    air: true,
  },
  {
    level: 4,
    name: 'Overcharged Beam Core',
    cost: 72500, // +25% vs default $58,000
    damage: 6400,
    cooldown: 3.6,
    range: 55,
    accuracy: 99,
    damageType: 'heavy_laser',
    pierce: 1,
    hidden: true,
    air: true,
  },
  {
    level: 5,
    name: 'Orbital Lance Amplifier',
    cost: 225000, // +25% vs default $180,000
    damage: 9800,
    cooldown: 3.3,
    range: 60,
    accuracy: 100,
    damageType: 'heavy_laser',
    pierce: 1,
    hidden: true,
    air: true,
    special: 'Melts [Armored] & cuts 50% shielding',
  },
];

function rowsToUpgrades(rows: ModLevelRow[]): UpgradeInfo[] {
  return rows.slice(1).map((r) => ({
    name: r.name,
    cost: r.cost,
    summary: r.special
      ? `${r.special} · ${r.damage} DMG / ${r.cooldown}s / ${r.range} RNG`
      : `${r.damage} DMG · ${r.cooldown}s CD · ${r.range} Range`,
    grantsHidden: r.hidden && !rows[r.level - 1]?.hidden,
  }));
}

export const TOWER_MODS: Record<'starbreaker' | 'cobalt_9', TowerModDef[]> = {
  starbreaker: [
    {
      id: 'default',
      towerType: 'starbreaker',
      slot: 'default',
      name: 'Standard Starbreaker',
      shortLabel: 'DEFAULT',
      tagline: 'Heavy Orbital Rail-Cannon',
      summary:
        'Standard white-and-charcoal orbital exo-suit carrying a massive underslung accelerator rail-cannon built for extreme range and boss deletion.',
      damageType: 'laser',
      unlimitedAmmo: true,
      placeCost: 7500,
      baseDamage: 800,
      baseCooldown: 9.0,
      baseRange: 40,
      baseAccuracy: 96,
      basePierce: 1,
      unlock: { accountLevel: 1, kills: 0, wins: 0, credits: 0 },
      levels: STARBREAKER_DEFAULT_LEVELS,
      upgrades: rowsToUpgrades(STARBREAKER_DEFAULT_LEVELS),
    },
    {
      id: 'compact',
      towerType: 'starbreaker',
      slot: 'branch_a',
      name: 'Compact',
      shortLabel: 'MOD A · COMPACT',
      tagline: 'Early-Game Rail-Pistol Conversion',
      summary:
        'Swaps the orbital cannon for a handheld white-and-gunmetal rail-pistol with glowing cyan vents—affordable early-game placement with brisk fire rate.',
      damageType: 'laser',
      unlimitedAmmo: true,
      placeCost: 950,
      baseDamage: 135,
      baseCooldown: 2.2,
      baseRange: 22,
      baseAccuracy: 95,
      basePierce: 1,
      unlock: { accountLevel: 125, kills: 1000, wins: 10, credits: 45000 },
      levels: STARBREAKER_COMPACT_LEVELS,
      upgrades: rowsToUpgrades(STARBREAKER_COMPACT_LEVELS),
    },
    {
      id: 'disruptor',
      towerType: 'starbreaker',
      slot: 'branch_b',
      name: 'Disruptor',
      shortLabel: 'MOD B · DISRUPTOR',
      tagline: 'High-Cadence Stun & Shield-Strip Rail-Carbine',
      summary:
        'Extended twin-prong arc carbine firing rapid violet-blue pulses that stun [Armored]/robotic foes and strip energy shield resistance.',
      damageType: 'laser',
      unlimitedAmmo: true,
      placeCost: 4800,
      baseDamage: 160,
      baseCooldown: 1.4,
      baseRange: 32,
      baseAccuracy: 96,
      basePierce: 1,
      unlock: { accountLevel: 175, kills: 2000, wins: 10, credits: 45000 },
      levels: STARBREAKER_DISRUPTOR_LEVELS,
      upgrades: rowsToUpgrades(STARBREAKER_DISRUPTOR_LEVELS),
    },
  ],
  cobalt_9: [
    {
      id: 'default',
      towerType: 'cobalt_9',
      slot: 'default',
      name: 'Standard Cobalt-9',
      shortLabel: 'DEFAULT',
      tagline: 'Twin-Rail Plasma / Railgun Rifle',
      summary:
        'Adaptive dual-mode plasma soldier with unlimited energy reserves and piercing railshots against armored and resistant threats.',
      damageType: 'laser',
      unlimitedAmmo: true,
      placeCost: 5500,
      baseDamage: 480,
      baseCooldown: 2.78,
      baseRange: 26,
      baseAccuracy: 96,
      basePierce: 1,
      unlock: { accountLevel: 1, kills: 0, wins: 0, credits: 0 },
      levels: COBALT9_DEFAULT_LEVELS,
      upgrades: rowsToUpgrades(COBALT9_DEFAULT_LEVELS),
    },
    {
      id: 'rotary_minigun',
      towerType: 'cobalt_9',
      slot: 'branch_a',
      name: 'Rotary Plasma Minigun',
      shortLabel: 'MOD A · ROTARY MINIGUN',
      tagline: 'Rapid-Fire Barrage (Pierce Removed)',
      summary:
        'Replaces the magnetic rail-barrel with a multi-barrel rotary plasma minigun—sacrificing all armor-piercing pass-through for relentless rapid-fire suppression.',
      damageType: 'laser',
      unlimitedAmmo: true,
      placeCost: 5500,
      baseDamage: 42,
      baseCooldown: 0.18,
      baseRange: 24,
      baseAccuracy: 92,
      basePierce: 1,
      unlock: { accountLevel: 110, kills: 1500, wins: 10, credits: 40000 },
      levels: COBALT9_ROTARY_MINIGUN_LEVELS,
      upgrades: rowsToUpgrades(COBALT9_ROTARY_MINIGUN_LEVELS),
    },
    {
      id: 'heavy_laser_sniper',
      towerType: 'cobalt_9',
      slot: 'branch_b',
      name: 'Heavy Laser Sniper',
      shortLabel: 'MOD B · HEAVY LASER SNIPER',
      tagline: 'Extreme Range · Heavy Laser Anti-Armor',
      summary:
        'Converts Cobalt-9 into a long-range heavy anti-armor laser sniper—much higher range and devastating Heavy Laser penetration at the cost of slower fire rate and higher deployment/upgrade costs.',
      damageType: 'heavy_laser',
      unlimitedAmmo: true,
      placeCost: 7800,
      baseDamage: 1650,
      baseCooldown: 4.8,
      baseRange: 44,
      baseAccuracy: 99,
      basePierce: 1,
      unlock: { accountLevel: 150, kills: 2500, wins: 12, credits: 50000 },
      levels: COBALT9_HEAVY_LASER_SNIPER_LEVELS,
      upgrades: rowsToUpgrades(COBALT9_HEAVY_LASER_SNIPER_LEVELS),
    },
  ],
};

export function getModDef(towerType: 'starbreaker' | 'cobalt_9', modId?: string | null): TowerModDef {
  const list = TOWER_MODS[towerType];
  return list.find((m) => m.id === modId) ?? list[0];
}

export function getModLevelRow(
  towerType: 'starbreaker' | 'cobalt_9',
  modId: string | undefined | null,
  tier: number
): ModLevelRow {
  const def = getModDef(towerType, modId);
  const clamped = Math.max(0, Math.min(def.levels.length - 1, Math.floor(tier)));
  return def.levels[clamped];
}
