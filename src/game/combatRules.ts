import type { EnemyStats, EnemyType, GunslingerWeaponChoice, TowerType, UnitType, UpgradeInfo } from './types';

export type TacticalDamageType = 'bullet' | 'heavy_bullet' | 'laser' | 'heavy_laser' | 'railshot' | 'heavy_railshot' | 'water' | 'collision' | 'blast' | 'nuclear' | 'sonic';
export type TacticalStance = 'stand' | 'crouch' | 'prone';

export const AOE_CORE_RADIUS = 0.6;
export const AOE_SPLASH_MULT = 0.5;

/**
 * Computes AoE explosion damage falloff:
 * - Primary / direct-hit target or enemies within <= 0.6 tiles of blast center take 100%.
 * - Surrounding enemies (> 0.6 tiles up to blastRadius) take 50%.
 */
export function applyBlastFalloff(baseDamage: number, distTiles: number, isDirectHit = false): number {
  if (isDirectHit || distTiles <= AOE_CORE_RADIUS) {
    return Math.round(baseDamage);
  }
  return Math.max(1, Math.round(baseDamage * AOE_SPLASH_MULT));
}

export const DAMAGE_TYPE_META: Record<
  TacticalDamageType,
  { label: string; short: string; badgeClass: string; hex: string }
> = {
  bullet: {
    label: 'BULLET',
    short: 'BLT',
    badgeClass: 'bg-amber-500/20 text-amber-200 border-amber-400/50',
    hex: '#fbbf24',
  },
  heavy_bullet: {
    label: 'HEAVY BULLET',
    short: 'HBLT',
    badgeClass: 'bg-gradient-to-r from-amber-500/30 to-yellow-500/25 text-amber-200 border-amber-400/75',
    hex: '#f59e0b',
  },
  laser: {
    label: 'LASER',
    short: 'LSR',
    badgeClass: 'bg-cyan-500/20 text-cyan-200 border-cyan-400/50',
    hex: '#22d3ee',
  },
  heavy_laser: {
    label: 'HEAVY LASER',
    short: 'HLSR',
    badgeClass: 'bg-gradient-to-r from-amber-500/25 to-sky-500/25 text-amber-200 border-amber-400/60',
    hex: '#f59e0b',
  },
  railshot: {
    label: 'RAILSHOT',
    short: 'RAIL',
    badgeClass: 'bg-cyan-500/25 text-cyan-200 border-cyan-300/75 shadow-[0_0_8px_rgba(34,211,238,0.28)]',
    hex: '#22d3ee',
  },
  heavy_railshot: {
    label: 'HEAVY RAILSHOT',
    short: 'HRAIL',
    badgeClass: 'bg-gradient-to-r from-amber-500/35 to-cyan-500/30 text-amber-100 border-amber-300/80 shadow-[0_0_10px_rgba(56,189,248,0.35)]',
    hex: '#38bdf8',
  },
  water: {
    label: 'WATER',
    short: 'WTR',
    badgeClass: 'bg-sky-500/25 text-sky-200 border-sky-400/70',
    hex: '#38bdf8',
  },
  collision: {
    label: 'COLLISION',
    short: 'COL',
    badgeClass: 'bg-orange-500/20 text-orange-200 border-orange-400/50',
    hex: '#fb923c',
  },
  blast: {
    label: 'BLAST',
    short: 'BLS',
    badgeClass: 'bg-rose-500/20 text-rose-200 border-rose-400/50',
    hex: '#f43f5e',
  },
  nuclear: {
    label: 'NUCLEAR',
    short: 'NUK',
    badgeClass: 'bg-lime-500/25 text-lime-200 border-lime-400/60',
    hex: '#a3e635',
  },
  sonic: {
    label: 'SONIC',
    short: 'SNC',
    badgeClass: 'bg-violet-500/20 text-violet-200 border-violet-400/50',
    hex: '#a78bfa',
  },
};

export function getTowerDamageType(
  type: TowerType,
  topTier = 0,
  bottomTier = 0,
  tier6 = false,
  modId?: string | null
): TacticalDamageType {
  if (type === 'shotgunner') {
    return 'heavy_bullet';
  }
  if (type === 'marksman') {
    if (tier6 || topTier >= 5) return 'nuclear';
    if (topTier >= 3) return 'laser';
    return 'bullet';
  }
  if (type === 'cobalt_9') {
    return modId === 'heavy_laser_sniper' ? 'heavy_laser' : 'laser';
  }
  if (type === 'starbreaker') {
    if (!modId || modId === 'default') {
      return topTier >= 4 ? 'heavy_railshot' : 'railshot';
    }
    return 'laser';
  }
  if (type === 'leviathan') {
    return 'water';
  }
  if (type === 'harvester' || type === 'droid_station') {
    return 'laser';
  }
  if (type === 'headhunter' || type === 'void_miner' || type === 'scrapyard') {
    return 'collision';
  }
  if (type === 'mortar' || type === 'meltdown' || type === 'arbalist' || type === 'jtac' || type === 'drone_operator') {
    return 'blast';
  }
  if (type === 'aa_gunner') {
    return topTier >= 3 ? 'bullet' : 'blast';
  }
  if (type === 'sonic_soldier') {
    return 'sonic';
  }
  if (type === 'vanguard_mech') {
    if (topTier >= 5) return 'laser';
    if (topTier >= 3) return 'blast';
    return 'bullet';
  }
  return 'bullet';
}

export function getUnitDamageType(unitType: UnitType): TacticalDamageType {
  if (
    unitType === 'laser_jet_trooper' ||
    unitType === 'assault_droid' ||
    unitType === 'railshot_commando' ||
    unitType === 'railtrooper' ||
    unitType === 'medic_responder'
  ) {
    return 'laser';
  }
  if (
    unitType === 'scrap_buggy' ||
    unitType === 'scrap_truck' ||
    unitType === 'scrap_warrig' ||
    unitType === 'prisoner' ||
    unitType === 'assassin_blade' ||
    unitType === 'riot_shielder'
  ) {
    return 'collision';
  }
  if (
    unitType === 'quad_rocket' ||
    unitType === 'javelin' ||
    unitType === 'rocket_bot' ||
    unitType === 'destroyer_x' ||
    unitType === 'pmc_light_tank' ||
    unitType === 'pmc_heavy_tank'
  ) {
    return 'blast';
  }
  return 'bullet';
}

export type EnemyArchetype =
  | 'light'
  | 'armored'
  | 'shielded'
  | 'bio'
  | 'nuclear'
  | 'sonic_resilient'
  | 'air';

/** Resistance percentages: positive = reduction, negative = bonus vulnerability damage. */
export const ENEMY_ARCHETYPE_RESISTS: Record<
  EnemyArchetype,
  Partial<Record<TacticalDamageType, number>>
> = {
  light: { bullet: 0, heavy_bullet: 0, laser: 0, heavy_laser: -10, railshot: 0, heavy_railshot: 0, water: 0, collision: -25, blast: -15, nuclear: 0, sonic: 0 },
  armored: { bullet: 45, heavy_bullet: 20, laser: -20, heavy_laser: -30, railshot: -25, heavy_railshot: -35, water: 0, collision: 25, blast: -25, nuclear: 0, sonic: 0 },
  shielded: { bullet: 20, heavy_bullet: 0, laser: 45, heavy_laser: 22, railshot: 20, heavy_railshot: 0, water: 0, collision: -30, blast: 0, nuclear: 0, sonic: 0 },
  bio: { bullet: 50, heavy_bullet: 25, laser: -15, heavy_laser: -30, railshot: -25, heavy_railshot: -35, water: 0, collision: 60, blast: 20, nuclear: 0, sonic: 0 },
  nuclear: { nuclear: 45 }, // Never immune
  sonic_resilient: { sonic: 50 }, // Slow debuff still applies at full strength
  air: { bullet: 0, heavy_bullet: 0, laser: -15, heavy_laser: -25, railshot: 0, heavy_railshot: 0, water: 0, collision: 100, blast: -25, nuclear: 0, sonic: 0 },
};

export function isFireOrThermalEnemy(enemyType: EnemyType, stats: EnemyStats, burnTimer = 0): boolean {
  if (burnTimer > 0 || !!stats.lightFireResist) return true;
  const t = enemyType.toLowerCase();
  const n = (stats.name ?? '').toLowerCase();
  return (
    t.includes('fire') ||
    t.includes('flame') ||
    t.includes('pyro') ||
    t.includes('magma') ||
    t.includes('inferno') ||
    t.includes('thermal') ||
    t.includes('burn') ||
    n.includes('fire') ||
    n.includes('flame') ||
    n.includes('pyro') ||
    n.includes('magma') ||
    n.includes('inferno') ||
    n.includes('thermal')
  );
}

export function classifyEnemyArchetypes(enemyType: EnemyType, stats: EnemyStats): EnemyArchetype[] {
  const tags: EnemyArchetype[] = [];
  const t = enemyType.toLowerCase();
  const n = (stats.name ?? '').toLowerCase();

  if (stats.flying) {
    tags.push('air');
  }
  if (
    t.includes('radioactive') ||
    t.includes('nuclear') ||
    t.includes('irrad') ||
    t.includes('reactor') ||
    n.includes('radioactive') ||
    n.includes('nuclear') ||
    n.includes('irradiated') ||
    (stats.radioactiveResist !== undefined && stats.radioactiveResist < 1)
  ) {
    tags.push('nuclear');
  }
  if (
    t.includes('aegis') ||
    t.includes('cryo') ||
    t.includes('cyber') ||
    t.includes('shield') ||
    t.includes('syn_') ||
    n.includes('shield') ||
    n.includes('aegis') ||
    n.includes('cyber')
  ) {
    tags.push('shielded');
  }
  if (
    t.includes('mutant') ||
    t.includes('mutagen') ||
    t.includes('bio') ||
    t.includes('leviathan') ||
    t.includes('subject') ||
    t.includes('brute') ||
    t.includes('jugg') ||
    n.includes('mutant') ||
    n.includes('bio') ||
    n.includes('juggernaut') ||
    n.includes('brute')
  ) {
    tags.push('bio');
  }
  if (
    stats.isBoss ||
    t.includes('chitin') ||
    t.includes('heavy') ||
    t.includes('titan') ||
    t.includes('overlord') ||
    t.includes('jugg') ||
    n.includes('chitin') ||
    n.includes('titan')
  ) {
    tags.push('sonic_resilient');
  }
  if (
    stats.armor >= 30 ||
    !!stats.lightFireResist ||
    t.includes('tank') ||
    t.includes('mech') ||
    t.includes('armored') ||
    t.includes('riot') ||
    t.includes('apc') ||
    t.includes('ifv') ||
    n.includes('tank') ||
    n.includes('mech') ||
    n.includes('armored') ||
    n.includes('riot')
  ) {
    tags.push('armored');
  }
  if (tags.length === 0 || (tags.length === 1 && tags[0] === 'sonic_resilient')) {
    tags.unshift('light');
  }
  return Array.from(new Set(tags));
}

/**
 * Returns the damage multiplier for a tactical damage type against an enemy.
 * - Nuclear penetrates all standard armor/shields at 1.0x except Nuclear-resilient enemies (0.55x, never 0).
 * - Air enemies are immune to ground Collision (0x).
 * - Sonic slow debuffs are always applied at full strength externally.
 */
export function computeResistanceMultiplier(
  damageType: TacticalDamageType,
  archetypes: readonly EnemyArchetype[]
): number {
  if (damageType === 'nuclear') {
    if (archetypes.includes('nuclear')) {
      return 1 - (ENEMY_ARCHETYPE_RESISTS.nuclear.nuclear ?? 45) / 100; // 0.55
    }
    return 1.0; // Full penetration against all non-nuclear resistances & shields
  }
  if (damageType === 'sonic') {
    return archetypes.includes('sonic_resilient')
      ? 1 - (ENEMY_ARCHETYPE_RESISTS.sonic_resilient.sonic ?? 50) / 100
      : 1.0;
  }
  if (damageType === 'collision' && archetypes.includes('air')) {
    return 0; // Ground ramming/melee cannot hit air
  }
  if (damageType === 'heavy_railshot') {
    // Ignores 100% of energy/laser shielding; deals +35% bonus vs Armored & Bio-Juggernaut
    if (archetypes.includes('armored') || archetypes.includes('bio')) return 1.35;
    return 1.0;
  }
  if (damageType === 'railshot') {
    // 20% resisted by energy shields; +25% bonus vs Armored & Bio-Juggernaut
    if (archetypes.includes('shielded')) return 0.8;
    if (archetypes.includes('armored') || archetypes.includes('bio')) return 1.25;
    return 1.0;
  }
  if (damageType === 'water') {
    // Neutral vs standard armor; +25% vs burning/thermal enemies handled in engine hit logic
    return 1.0;
  }

  // Pick the most prominent primary resistance archetype (air -> shielded -> bio -> armored -> light)
  let pct = 0;
  if (archetypes.includes('air')) pct = ENEMY_ARCHETYPE_RESISTS.air[damageType] ?? 0;
  else if (archetypes.includes('shielded')) pct = ENEMY_ARCHETYPE_RESISTS.shielded[damageType] ?? 0;
  else if (archetypes.includes('bio')) pct = ENEMY_ARCHETYPE_RESISTS.bio[damageType] ?? 0;
  else if (archetypes.includes('armored')) pct = ENEMY_ARCHETYPE_RESISTS.armored[damageType] ?? 0;
  else pct = ENEMY_ARCHETYPE_RESISTS.light[damageType] ?? 0;

  return Math.max(0.15, 1 - pct / 100);
}

export interface StanceModifiers {
  accuracyBonus: number;
  rangeMult: number;
  fireRateMult: number;
  turnSpeedMult: number;
  critBonus: number;
  stunReduction: number;
  moveSpeedMult: number;
}

export const STANCE_MODIFIERS: Record<TacticalStance, StanceModifiers> = {
  stand: {
    accuracyBonus: 0,
    rangeMult: 1.0,
    fireRateMult: 1.0,
    turnSpeedMult: 1.2,
    critBonus: 0,
    stunReduction: 0,
    moveSpeedMult: 1.0,
  },
  crouch: {
    accuracyBonus: 10,
    rangeMult: 1.0,
    fireRateMult: 1.12,
    turnSpeedMult: 0.85,
    critBonus: 0,
    stunReduction: 0.25,
    moveSpeedMult: 0.5,
  },
  prone: {
    accuracyBonus: 22,
    rangeMult: 1.15,
    fireRateMult: 1.0,
    turnSpeedMult: 0.6,
    critBonus: 0.15,
    stunReduction: 0,
    moveSpeedMult: 0,
  },
};

const FULL_STANCE_TOWERS: ReadonlySet<TowerType> = new Set<TowerType>([
  'scout',
  'ranger',
  'recon_sniper',
  'engineer',
  'gunslinger',
  'assassin',
  'marksman',
  'cobalt_9',
  'arbalist',
  'sonic_soldier',
  'jtac',
  'drone_operator',
  'shotgunner',
]);

const CROUCH_ONLY_TOWERS: ReadonlySet<TowerType> = new Set<TowerType>([
  'headhunter',
  'meltdown',
  'aa_gunner', // MANPADS soldier only; the level 3+ turrets have no crew to pose
]);

export function canTowerChangeStance(type: TowerType): boolean {
  return FULL_STANCE_TOWERS.has(type) || CROUCH_ONLY_TOWERS.has(type);
}

export function canTowerProne(type: TowerType): boolean {
  return FULL_STANCE_TOWERS.has(type);
}

export function getTowerBaseAccuracy(
  type: TowerType,
  topTier = 0,
  bottomTier = 0,
  gunslingerWeapon?: GunslingerWeaponChoice
): number {
  if (type === 'recon_sniper') return topTier >= 3 ? 99 : 97;
  if (type === 'marksman') return 97;
  if (type === 'cobalt_9' || type === 'harvester' || type === 'void_miner') return 96;
  if (type === 'arbalist') return 92;
  if (type === 'ranger') {
    if (topTier >= 3) return 93; // DMR
    if (bottomTier >= 3) return 82; // LMG
    return 90;
  }
  if (type === 'scout') return 88;
  if (type === 'gunslinger') {
    if (gunslingerWeapon === 'shotgun') return 75;
    if (gunslingerWeapon === 'antique_rifle') return 95;
    if (gunslingerWeapon === 'dual') return 84;
    return 89;
  }
  if (type === 'assassin') return 94;
  if (type === 'hideout') return 88;
  if (type === 'shotgunner') return 86;
  if (type === 'engineer') return 86;
  if (type === 'sonic_soldier' || type === 'headhunter' || type === 'mortar' || type === 'meltdown') return 100;
  if (type === 'aa_gunner') return topTier >= 3 ? 88 : 100; // homing missiles never miss
  return 88;
}

export function computeEffectiveAccuracy(
  baseAccuracy: number,
  stance: TacticalStance,
  stanceReady: boolean,
  onCliff: boolean,
  targetIsFast = false,
  spotterActive = false
): number {
  let acc = baseAccuracy;
  if (stance === 'crouch') acc += STANCE_MODIFIERS.crouch.accuracyBonus;
  else if (stance === 'prone' && stanceReady) acc += STANCE_MODIFIERS.prone.accuracyBonus;
  if (onCliff) acc += 8;
  if (targetIsFast && !spotterActive && stance !== 'prone') acc -= 10;
  return Math.max(25, Math.min(100, Math.round(acc)));
}

const MILITARY_FLAVOR_BY_TOWER: Partial<Record<TowerType, string[]>> = {
  scout: [
    'Standard-issue rifle drills tighten his first-shot grouping.',
    'He receives his standard-issue NVG—it looks old, but reliable.',
    'Field-stripped receiver and extended mags keep him firing longer.',
    'Surplus thermal mount cuts straight through smoke and dusk.',
    'Battle-proven carbine loadout built for forward perimeter holds.',
  ],
  ranger: [
    'Quartermaster issues fresh stamped mags and oiled recoil springs.',
    'Weighted handguard steadies sustained bursts downrange.',
    'Specialized field kit refits the squad for fire-support doctrine.',
    'Reinforced barrel shroud shrugs off prolonged suppression.',
    'Top-shelf marksman or rotary gun configuration—earned in the field.',
  ],
  recon_sniper: [
    'Hand-loaded match rounds cut cleanly across crosswinds.',
    'Cheek riser and padded stock settle the shooter into the ledge.',
    'Long-range optics paired with command-net target designation.',
    'Anti-materiel chassis built to punch straight through plating.',
    'A single whispered callout seals the fate of high-value armor.',
  ],
  mortar: [
    'High-explosive charges calibrated to bracket the road curve.',
    'Extended steel tube adds elevation and tighter impact dispersion.',
    'Heavy baseplate anchors the crew through punishing siege salvos.',
    'Forward-spotter ballistic charts tighten every high-arc drop.',
    'Full MLRS rack replaces the tube with rolling thunder.',
  ],
  aa_gunner: [
    'Radar-linked gimbal snaps smoothly onto incoming rotors.',
    'Hardened servo drives keep the mount tracking hard maneuvers.',
    'Doctrine split: blistering CIWS rotary fire or pure AA rockets.',
    'Liquid-cooled feed chutes built to clear entire air wings.',
    'Airspace belongs to Vanguard within this sensor envelope.',
  ],
  gunslinger: [
    'Polished hammer sear shaves precious tenths off every draw.',
    'Spring-loaded speed strips keep the cylinder turning non-stop.',
    'Bounty contract paperwork stamped and pinned to her coat.',
    'Twin-holster rig tuned for relentless outlaw sweeps.',
    'Her name alone keeps high-value targets looking over their shoulder.',
  ],
  hideout: [
    'Back-alley garage rolls up — crowbar thugs hit the corner on the double.',
    'Black-leather gunmen join the turf with twin-tap bursts down the avenue.',
    'Crimson hollow-points and rooftop lookouts spot cloaked targets instantly.',
    'Drum-fed Tommy gunners and an armored muscle interceptor roll into the street.',
    'Full Syndicate Takeover promotes every crew member and supercharges the fleet.',
  ],
  shotgunner: [
    'Polished bolt track and taped forend cut critical shell-cycling time.',
    'Heavy high-brass breaching shells punch cleanly through packed ranks.',
    'Flip-down NVG optic locks onto stealth runners pushing the wire.',
    'Choked tactical barrel condenses flechette spread into a brutal wall.',
    'Dragon\'s Breath magnesium loads light the entire corridor ablaze.',
  ],
};

/**
 * Generates crisp stat-delta pill badges and grounded military lore for any upgrade card.
 */
export function getUpgradePillsAndLore(
  towerType: TowerType,
  tierIndex: number,
  upgrade: UpgradeInfo
): { pills: string[]; lore: string } {
  const pills: string[] = [];
  if (upgrade.deltas) {
    for (const part of upgrade.deltas.split('·')) {
      const clean = part.trim();
      if (clean) pills.push(clean);
    }
  } else {
    const s = upgrade.summary;
    const patterns: RegExp[] = [
      /\+\d+%?\s*(?:DMG|Dmg|damage|Rng|Range|Acc|Accuracy|HP|ROF|Slow|Mark|Crit|Reload|Cash)/gi,
      /\+\$[\d,]+\/w(?:ave|eek|ound)?/gi,
      /\d+\s*(?:-|\s)?burst/gi,
      /Max\s*\d+/gi,
      /\d+\s*mag/gi,
      /\d+%\s*(?:slow|mark|crit|reload|range)/gi,
    ];
    for (const re of patterns) {
      const matches = s.match(re);
      if (matches) {
        for (const m of matches) {
          const t = m.trim();
          if (t && !pills.includes(t)) pills.push(t);
        }
      }
    }
    if (upgrade.grantsHidden || /hidden/i.test(s)) {
      if (!pills.some((p) => /hidden/i.test(p))) pills.push('+HIDDEN');
    }
    if (/flying|hits air|\+air|air\s*\+/i.test(s)) {
      if (!pills.some((p) => /air/i.test(p))) pills.push('+AIR');
    }
    if (pills.length === 0) {
      const firstSeg = s.split('·')[0].trim();
      if (firstSeg.length <= 26) pills.push(firstSeg);
    }
  }

  const flavorList = MILITARY_FLAVOR_BY_TOWER[towerType];
  const lore =
    flavorList && flavorList[tierIndex]
      ? flavorList[tierIndex]
      : upgrade.summary.includes('·')
      ? upgrade.summary.split('·').slice(1).join(' · ').trim()
      : upgrade.summary;

  return { pills: pills.slice(0, 5), lore };
}
