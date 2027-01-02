import type { DifficultyId, EnemyType, MapId } from './types';

export interface SignatureBossDef {
  id: string;
  enemyType: EnemyType;
  displayName: string;
  mapLabel: string;
  archetype: string;
  primaryAbility: string;
  secondaryAbility: string;
  expertOverdrive: string;
  baseHp: number;
  baseArmor: number;
  accentHex: string;
}

export interface BossDifficultyVariant {
  difficulty: DifficultyId;
  titlePrefix: string;
  tierLabel: string;
  hpMult: number;
  armorAdd: number;
  speedMult: number;
  extraPlates: boolean;
  stealthPhase: boolean;
  shieldPlating: boolean;
  escortSummon: boolean;
  cooldownMult: number;
  extraMaterialDrop: number;
  tintHex: number;
  badgeHex: string;
  abilityNote: string;
}

export const SIGNATURE_BOSSES: Record<string, SignatureBossDef> = {
  mactan_strait: {
    id: 'mactan_strait',
    enemyType: 'harbor_leviathan',
    displayName: 'TYPHOON DREADNOUGHT',
    mapLabel: 'Mactan Strait Archipelago',
    archetype: 'Amphibious Hover-Battleship',
    primaryAbility: 'Monsoon Squall (-20% tower range)',
    secondaryAbility: 'Deck Drone Launch',
    expertOverdrive: 'Coastal Flash-Flood Surge',
    baseHp: 32000,
    baseArmor: 55,
    accentHex: '#38bdf8',
  },
  gotthard_alpine: {
    id: 'gotthard_alpine',
    enemyType: 'globex_overlord',
    displayName: 'OBERST KRONOS: EISENBAHN RAIL-CANNON',
    mapLabel: 'Gotthard Alpine Switchbacks',
    archetype: 'Armored Siege Train',
    primaryAbility: '3-Shell Artillery Stun Salvo',
    secondaryAbility: 'Cryo-Vent Exhaust Slow',
    expertOverdrive: 'High-Ballistic Armor Lock',
    baseHp: 36000,
    baseArmor: 75,
    accentHex: '#e2e8f0',
  },
  ironfall_gorge: {
    id: 'ironfall_gorge',
    enemyType: 'ironfall_warden',
    displayName: 'IGNIS CORE-WARDEN',
    mapLabel: 'Ironfall Slag Gorge',
    archetype: 'Thermal Fusion Siege Titan',
    primaryAbility: 'Superheated Aura Overdrive',
    secondaryAbility: 'EMP Reload Shockwave',
    expertOverdrive: 'Summons Mutagen Brutes',
    baseHp: 34000,
    baseArmor: 60,
    accentHex: '#f97316',
  },
  kowloon_labyrinth: {
    id: 'kowloon_labyrinth',
    enemyType: 'iron_crane',
    displayName: 'SYNDICATE HARBOR MASTER "IRON CRANE"',
    mapLabel: 'Kowloon Container Labyrinth',
    archetype: 'Modified Heavy Gantry Walker',
    primaryAbility: 'Cargo Container Toss (Tower Stun)',
    secondaryAbility: 'Deploys Shielded Breachers',
    expertOverdrive: 'Twin-Grapple Barrage',
    baseHp: 30000,
    baseArmor: 50,
    accentHex: '#fbbf24',
  },
  blacksite_cryo_dam: {
    id: 'blacksite_cryo_dam',
    enemyType: 'zero_kelvin',
    displayName: 'CRYOGENIC ARCH-WARDEN "ZERO-KELVIN"',
    mapLabel: 'Blacksite Cryo-Dam',
    archetype: 'Sub-Zero Siege Mech',
    primaryAbility: 'Frontal Cryo Shield',
    secondaryAbility: 'Tower Freeze Nova',
    expertOverdrive: 'Localized Flash-Flood Surge',
    baseHp: 33000,
    baseArmor: 62,
    accentHex: '#67e8f9',
  },
  orbital_spaceport: {
    id: 'orbital_spaceport',
    enemyType: 'orbital_harbinger',
    displayName: 'ORBITAL HARBINGER MK-IX',
    mapLabel: 'Vanguard Orbital Spaceport',
    archetype: 'Heavy Orbital Drop-Colossus',
    primaryAbility: 'Orbital Laser Strike (High-DPS Towers)',
    secondaryAbility: 'Deploys Jetpack Vanguards',
    expertOverdrive: 'Twin Orbital Spear Sweep',
    baseHp: 38000,
    baseArmor: 68,
    accentHex: '#a78bfa',
  },
  convoy_canyon: {
    id: 'convoy_canyon',
    enemyType: 'war_rig_krag',
    displayName: "WARLORD KRAG'S ARMORED WAR-RIG",
    mapLabel: 'Convoy Ambush Canyon',
    archetype: 'Multi-Turret Highway Dreadnought',
    primaryAbility: 'Dual Turret Suppression',
    secondaryAbility: 'Drops Armored Escorts at 50% HP',
    expertOverdrive: 'Full Ramming Overdrive',
    baseHp: 29000,
    baseArmor: 52,
    accentHex: '#ef4444',
  },
  naval_drydock: {
    id: 'naval_drydock',
    enemyType: 'assault_sub',
    displayName: 'LEVIATHAN-CLASS ASSAULT SUBMERSIBLE',
    mapLabel: 'Coastal Naval Drydock',
    archetype: 'Submersible Dreadnought',
    primaryAbility: 'Deck Missile Battery Salvo',
    secondaryAbility: 'Brief Dock Flooding',
    expertOverdrive: 'Depth-Charge EMP Pulse',
    baseHp: 35000,
    baseArmor: 64,
    accentHex: '#0ea5e9',
  },
  cryo_server_vault: {
    id: 'cryo_server_vault',
    enemyType: 'overmind_juggernaut',
    displayName: 'OVERMIND MAINFRAME JUGGERNAUT',
    mapLabel: 'Blacksite Cryo-Server Vault',
    archetype: 'Cybernetic Dual-Core Walker',
    primaryAbility: 'Laser-Immune Firewall Shield',
    secondaryAbility: 'High-Speed Overclock Phase',
    expertOverdrive: 'Alternating Core Overdrive',
    baseHp: 37000,
    baseArmor: 66,
    accentHex: '#22d3ee',
  },
};

export const BOSS_DIFFICULTY_VARIANTS: Record<DifficultyId, BossDifficultyVariant> = {
  easy: {
    difficulty: 'easy',
    titlePrefix: 'STANDARD',
    tierLabel: 'STANDARD',
    hpMult: 0.72,
    armorAdd: 0,
    speedMult: 0.94,
    extraPlates: false,
    stealthPhase: false,
    shieldPlating: false,
    escortSummon: false,
    cooldownMult: 1.15,
    extraMaterialDrop: 0,
    tintHex: 0x94a3b8,
    badgeHex: '#fbbf24',
    abilityNote: '1 primary telegraphed ability',
  },
  intermediate: {
    difficulty: 'intermediate',
    titlePrefix: 'VETERAN',
    tierLabel: 'VETERAN / REINFORCED',
    hpMult: 1.0,
    armorAdd: 25,
    speedMult: 1.0,
    extraPlates: true,
    stealthPhase: false,
    shieldPlating: false,
    escortSummon: true,
    cooldownMult: 0.92,
    extraMaterialDrop: 1,
    tintHex: 0xf59e0b,
    badgeHex: '#f59e0b',
    abilityNote: 'Reinforced armor + secondary attack & escort summon',
  },
  elite: {
    difficulty: 'elite',
    titlePrefix: 'SYNDICATE-AUGMENTED',
    tierLabel: 'SYNDICATE-AUGMENTED',
    hpMult: 1.38,
    armorAdd: 45,
    speedMult: 1.08,
    extraPlates: true,
    stealthPhase: true,
    shieldPlating: true,
    escortSummon: true,
    cooldownMult: 0.72,
    extraMaterialDrop: 1,
    tintHex: 0xa855f7,
    badgeHex: '#c084fc',
    abilityNote: 'Stealth phase + energy shield plating + faster abilities',
  },
  expert: {
    difficulty: 'expert',
    titlePrefix: 'APEX OVERDRIVE',
    tierLabel: 'APEX / GLOBEX OVERDRIVE',
    hpMult: 1.85,
    armorAdd: 70,
    speedMult: 1.18,
    extraPlates: true,
    stealthPhase: true,
    shieldPlating: true,
    escortSummon: true,
    cooldownMult: 0.55,
    extraMaterialDrop: 2,
    tintHex: 0xf43f5e,
    badgeHex: '#fb7185',
    abilityNote: 'Full Apex Overdrive (75/50/25% phases) + bonus Forge drops',
  },
  nightmare: {
    difficulty: 'nightmare',
    titlePrefix: 'NIGHTMARE OMEGA',
    tierLabel: 'NIGHTMARE / ASHEN SWARM',
    hpMult: 2.35,
    armorAdd: 90,
    speedMult: 1.24,
    extraPlates: true,
    stealthPhase: true,
    shieldPlating: true,
    escortSummon: true,
    cooldownMult: 0.45,
    extraMaterialDrop: 3,
    tintHex: 0xdc2626,
    badgeHex: '#ef4444',
    abilityNote: 'Relentless Nightmare Overdrive + drone escorts + max Forge drops',
  },
};

export function resolveBossVariant(difficulty: DifficultyId): BossDifficultyVariant {
  return BOSS_DIFFICULTY_VARIANTS[difficulty] ?? BOSS_DIFFICULTY_VARIANTS.easy;
}

/**
 * Resolves the unique signature boss for any campaign node name or custom MapId.
 * Guarantees each named theater/map spawns its own signature boss rather than
 * repeating the same difficulty boss across every map.
 */
export function getSignatureBossForMap(mapId: MapId, nodeName?: string): SignatureBossDef | null {
  const n = (nodeName ?? '').toLowerCase();
  if (n.includes('mactan') || n.includes('strait') || n.includes('archipelago') || n.includes('mekong')) {
    return SIGNATURE_BOSSES.mactan_strait;
  }
  if (n.includes('gotthard') || n.includes('alpine') || n.includes('viaduct') || n.includes('switchback')) {
    return SIGNATURE_BOSSES.gotthard_alpine;
  }
  if (n.includes('ironfall') || n.includes('slag') || n.includes('refinery') || n.includes('foundry') || n.includes('citadel')) {
    return SIGNATURE_BOSSES.ironfall_gorge;
  }
  if (n.includes('kowloon') || n.includes('container') || n.includes('freight') || n.includes('rail junction')) {
    return SIGNATURE_BOSSES.kowloon_labyrinth;
  }
  if (n.includes('cryo-dam') || n.includes('blackout dam') || n.includes('rhine') || n.includes('river lock')) {
    return SIGNATURE_BOSSES.blacksite_cryo_dam;
  }
  if (n.includes('orbital') || n.includes('spaceport') || n.includes('airfield') || n.includes('meridian') || n.includes('relay')) {
    return SIGNATURE_BOSSES.orbital_spaceport;
  }
  if (n.includes('convoy') || n.includes('canyon') || n.includes('overpass') || n.includes('dustbowl') || n.includes('border checkpoint')) {
    return SIGNATURE_BOSSES.convoy_canyon;
  }
  if (n.includes('drydock') || n.includes('harbor pier') || n.includes('naval') || n.includes('adriatic')) {
    return SIGNATURE_BOSSES.naval_drydock;
  }
  if (n.includes('vault') || n.includes('server') || n.includes('mainframe') || n.includes('subterranean')) {
    return SIGNATURE_BOSSES.cryo_server_vault;
  }

  // Fallback by base MapId so every skirmish map still gets a distinct signature boss
  switch (mapId) {
    case 'harbor':
      return SIGNATURE_BOSSES.naval_drydock;
    case 'scrapyard_yard':
      return SIGNATURE_BOSSES.kowloon_labyrinth;
    case 'desert_outpost':
      return SIGNATURE_BOSSES.convoy_canyon;
    case 'desert_insurgent_base':
      return SIGNATURE_BOSSES.cryo_server_vault;
    case 'military_base':
      return SIGNATURE_BOSSES.orbital_spaceport;
    case 'river_crossing':
      return SIGNATURE_BOSSES.blacksite_cryo_dam;
    default:
      return null;
  }
}
