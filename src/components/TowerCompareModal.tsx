import React, { useMemo, useState } from 'react';
import { BarChart3, Eye, Plane, Shield, X } from 'lucide-react';
import { hasModBay } from '../game/mods';
import { getResolvedTowerDef } from '../game/towers';
import {
  AIRCRAFT_SPECS,
  GUNSHIP_RUNWAY_UPGRADES,
  HELICOPTER_BASE_UPGRADES,
  JET_AIR_BASE_UPGRADES,
  getHeliLevelSpec,
  isAviationTowerType,
  resolveAviationSlotModels,
} from '../game/aviationData';
import {
  AA_GUNNER_BOTTOM_UPGRADES,
  AA_GUNNER_TOP_UPGRADES,
  ARBALIST_BOTTOM_UPGRADES,
  ARBALIST_TOP_UPGRADES,
  ASSASSIN_BOTTOM_UPGRADES,
  ASSASSIN_TOP_UPGRADES,
  COBALT_9_BOTTOM_UPGRADES,
  COBALT_9_TOP_UPGRADES,
  HIDEOUT_BOTTOM_UPGRADES,
  HIDEOUT_TOP_UPGRADES,
  ENGINEER_BOTTOM_UPGRADES,
  ENGINEER_TOP_UPGRADES,
  FIRST_RESPONDERS_BOTTOM_UPGRADES,
  FIRST_RESPONDERS_TOP_UPGRADES,
  GUNBOAT_BOTTOM_UPGRADES,
  GUNBOAT_TOP_UPGRADES,
  GUNSLINGER_BOTTOM_UPGRADES,
  GUNSLINGER_TOP_UPGRADES,
  HARVESTER_BOTTOM_UPGRADES,
  HARVESTER_TOP_UPGRADES,
  DRONE_OPERATOR_BOTTOM_UPGRADES,
  DRONE_OPERATOR_TOP_UPGRADES,
  HEADHUNTER_BOTTOM_UPGRADES,
  HEADHUNTER_TOP_UPGRADES,
  JTAC_BOTTOM_UPGRADES,
  JTAC_TOP_UPGRADES,
  LEVIATHAN_BOTTOM_UPGRADES,
  LEVIATHAN_TOP_UPGRADES,
  MELTDOWN_BOTTOM_UPGRADES,
  MELTDOWN_TOP_UPGRADES,
  MORTAR_BOTTOM_UPGRADES,
  MORTAR_TOP_UPGRADES,
  VANGUARD_ASSAULT_SQUAD_BOTTOM_UPGRADES,
  VANGUARD_ASSAULT_SQUAD_TOP_UPGRADES,
  RANGER_BOTTOM_UPGRADES,
  RANGER_TOP_UPGRADES,
  RECON_SNIPER_BOTTOM_UPGRADES,
  RECON_SNIPER_TOP_UPGRADES,
  SCRAPYARD_BOTTOM_UPGRADES,
  SCRAPYARD_TOP_UPGRADES,
  SHOTGUNNER_BOTTOM_UPGRADES,
  SHOTGUNNER_TOP_UPGRADES,
  SONIC_SOLDIER_BOTTOM_UPGRADES,
  SONIC_SOLDIER_TOP_UPGRADES,
  STRIKE_TEAM_BOTTOM_UPGRADES,
  STRIKE_TEAM_TOP_UPGRADES,
  DROID_STATION_BOTTOM_UPGRADES,
  DROID_STATION_TOP_UPGRADES,
  getDroidStationSlots,
  SUPPLY_LINE_BOTTOM_UPGRADES,
  SUPPLY_LINE_TOP_UPGRADES,
  SUPPLY_TRUCK_BOTTOM_UPGRADES,
  SUPPLY_TRUCK_TOP_UPGRADES,
  TIER6_UPGRADES,
  TOWER_CONFIGS,
  TowerType,
  UNIT_STATS,
  UpgradeInfo,
  VOID_MINER_BOTTOM_UPGRADES,
  VOID_MINER_TOP_UPGRADES,
  getAAGunnerStats,
  getShotgunnerStats,
  getArbalistStats,
  getAssassinStats,
  getCobalt9Stats,
  getHideoutSlots,
  getHideoutStats,
  getEngineerStats,
  getFirstRespondersStats,
  getGunboatStats,
  getGunslingerStats,
  getHarvesterStats,
  getSonicSoldierStats,
  getDroneOperatorStats,
  getHeadhunterStats,
  getJTACStats,
  getLeviathanStats,
  getMeltdownStats,
  MARKSMAN_BOTTOM_UPGRADES,
  MARKSMAN_TOP_UPGRADES,
  getMarksmanStats,
  SCOUT_BOTTOM_UPGRADES,
  SCOUT_TOP_UPGRADES,
  getScoutStats,
  getMortarStats,
  getVanguardAssaultSquadSlots,
  getRangerStats,
  getReconSniperStats,
  getScrapyardStats,
  getStrikeTeamSlots,
  getStrikeTeamStats,
  getSupplyTruckStats,
  getTowerMaxHp,
  VANGUARD_MECH_BOTTOM_UPGRADES,
  VANGUARD_MECH_TOP_UPGRADES,
  getVanguardMechStats,
  getVoidMinerStats,
  isOnePathTower,
} from '../game/types';

type TierKey =
  | '0-0'
  | '1-0'
  | '2-0'
  | '3-0'
  | '4-0'
  | '5-0'
  | '0-1'
  | '0-2'
  | '0-3'
  | '0-4'
  | '0-5'
  | 'T6';

const ALL_TOWERS: TowerType[] = [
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
  'scout',
  'vanguard_mech',
  'shotgunner',
];

const TIER_OPTIONS: { key: TierKey; label: string; group: 'base' | 'top' | 'bot' | 'apex' }[] = [
  { key: '0-0', label: '0-0 Base', group: 'base' },
  { key: '1-0', label: '1-0', group: 'top' },
  { key: '2-0', label: '2-0', group: 'top' },
  { key: '3-0', label: '3-0', group: 'top' },
  { key: '4-0', label: '4-0', group: 'top' },
  { key: '5-0', label: '5-0', group: 'top' },
  { key: '0-1', label: '0-1', group: 'bot' },
  { key: '0-2', label: '0-2', group: 'bot' },
  { key: '0-3', label: '0-3', group: 'bot' },
  { key: '0-4', label: '0-4', group: 'bot' },
  { key: '0-5', label: '0-5', group: 'bot' },
  { key: 'T6', label: 'T6 APEX', group: 'apex' },
];

interface ResolvedTowerTierStats {
  tierLabel: string;
  tierName: string;
  totalCost: number;
  damage: number;
  range: number;
  fireRate: number;
  dps: number;
  maxHp: number;
  hidden: boolean;
  flying: boolean;
  note: string;
}

function getUpgradeList(type: TowerType, path: 'top' | 'bottom'): UpgradeInfo[] {
  switch (type) {
    case 'ranger':
      return path === 'top' ? RANGER_TOP_UPGRADES : RANGER_BOTTOM_UPGRADES;
    case 'gunboat':
      return path === 'top' ? GUNBOAT_TOP_UPGRADES : GUNBOAT_BOTTOM_UPGRADES;
    case 'hideout':
      return path === 'top' ? HIDEOUT_TOP_UPGRADES : HIDEOUT_BOTTOM_UPGRADES;
    case 'recon_sniper':
      return path === 'top' ? RECON_SNIPER_TOP_UPGRADES : RECON_SNIPER_BOTTOM_UPGRADES;
    case 'engineer':
      return path === 'top' ? ENGINEER_TOP_UPGRADES : ENGINEER_BOTTOM_UPGRADES;
    case 'mortar':
      return path === 'top' ? MORTAR_TOP_UPGRADES : MORTAR_BOTTOM_UPGRADES;
    case 'aa_gunner':
      return path === 'top' ? AA_GUNNER_TOP_UPGRADES : AA_GUNNER_BOTTOM_UPGRADES;
    case 'vanguard_assault_squad':
      return path === 'top' ? VANGUARD_ASSAULT_SQUAD_TOP_UPGRADES : VANGUARD_ASSAULT_SQUAD_BOTTOM_UPGRADES;
    case 'gunslinger':
      return path === 'top' ? GUNSLINGER_TOP_UPGRADES : GUNSLINGER_BOTTOM_UPGRADES;
    case 'assassin':
      return path === 'top' ? ASSASSIN_TOP_UPGRADES : ASSASSIN_BOTTOM_UPGRADES;
    case 'supply_truck':
      return path === 'top' ? SUPPLY_TRUCK_TOP_UPGRADES : SUPPLY_TRUCK_BOTTOM_UPGRADES;
    case 'jtac':
      return path === 'top' ? JTAC_TOP_UPGRADES : JTAC_BOTTOM_UPGRADES;
    case 'drone_operator':
      return path === 'top' ? DRONE_OPERATOR_TOP_UPGRADES : DRONE_OPERATOR_BOTTOM_UPGRADES;
    case 'cobalt_9':
      return path === 'top' ? COBALT_9_TOP_UPGRADES : COBALT_9_BOTTOM_UPGRADES;
    case 'starbreaker':
      return [];
    case 'headhunter':
      return path === 'top' ? HEADHUNTER_TOP_UPGRADES : HEADHUNTER_BOTTOM_UPGRADES;
    case 'leviathan':
      return path === 'top' ? LEVIATHAN_TOP_UPGRADES : LEVIATHAN_BOTTOM_UPGRADES;
    case 'scrapyard':
      return path === 'top' ? SCRAPYARD_TOP_UPGRADES : SCRAPYARD_BOTTOM_UPGRADES;
    case 'strike_team':
      return path === 'top' ? STRIKE_TEAM_TOP_UPGRADES : STRIKE_TEAM_BOTTOM_UPGRADES;
    case 'void_miner':
      return path === 'top' ? VOID_MINER_TOP_UPGRADES : VOID_MINER_BOTTOM_UPGRADES;
    case 'arbalist':
      return path === 'top' ? ARBALIST_TOP_UPGRADES : ARBALIST_BOTTOM_UPGRADES;
    case 'meltdown':
      return path === 'top' ? MELTDOWN_TOP_UPGRADES : MELTDOWN_BOTTOM_UPGRADES;
    case 'harvester':
      return path === 'top' ? HARVESTER_TOP_UPGRADES : HARVESTER_BOTTOM_UPGRADES;
    case 'sonic_soldier':
      return path === 'top' ? SONIC_SOLDIER_TOP_UPGRADES : SONIC_SOLDIER_BOTTOM_UPGRADES;
    case 'first_responders':
      return path === 'top' ? FIRST_RESPONDERS_TOP_UPGRADES : FIRST_RESPONDERS_BOTTOM_UPGRADES;
    case 'marksman':
      return path === 'top' ? MARKSMAN_TOP_UPGRADES : MARKSMAN_BOTTOM_UPGRADES;
    case 'scout':
      return path === 'top' ? SCOUT_TOP_UPGRADES : SCOUT_BOTTOM_UPGRADES;
    case 'vanguard_mech':
      return path === 'top' ? VANGUARD_MECH_TOP_UPGRADES : VANGUARD_MECH_BOTTOM_UPGRADES;
    case 'droid_station':
      return path === 'top' ? DROID_STATION_TOP_UPGRADES : DROID_STATION_BOTTOM_UPGRADES;
    case 'supply_line':
      return path === 'top' ? SUPPLY_LINE_TOP_UPGRADES : SUPPLY_LINE_BOTTOM_UPGRADES;
    case 'shotgunner':
      return path === 'top' ? SHOTGUNNER_TOP_UPGRADES : SHOTGUNNER_BOTTOM_UPGRADES;
    case 'helicopter_base':
      return HELICOPTER_BASE_UPGRADES;
    case 'gunship_runway':
      return GUNSHIP_RUNWAY_UPGRADES;
    case 'jet_air_base':
      return JET_AIR_BASE_UPGRADES;
  }
}

function resolveStats(type: TowerType, key: TierKey, modId?: string): ResolvedTowerTierStats {
  const cfg = getResolvedTowerDef(type, modId);
  const isT6 = key === 'T6';
  const onePath = isOnePathTower(type);
  const rawTop = isT6 ? 5 : Number(key.split('-')[0]);
  const rawBot = isT6 ? 0 : Number(key.split('-')[1]);
  const topTier = onePath ? Math.max(rawTop, rawBot) : rawTop;
  const bottomTier = onePath ? 0 : rawBot;

  let totalCost = cfg.cost;
  const topList = cfg.upgrades ?? getUpgradeList(type, 'top');
  const botList = getUpgradeList(type, 'bottom');
  for (let i = 0; i < topTier; i++) totalCost += topList[i]?.cost ?? 0;
  for (let i = 0; i < bottomTier; i++) totalCost += botList[i]?.cost ?? 0;
  if (isT6) totalCost += TIER6_UPGRADES[type].cost;

  const tierName = isT6
    ? TIER6_UPGRADES[type].name
    : topTier > 0
    ? topList[topTier - 1]?.name ?? 'Base'
    : bottomTier > 0
    ? botList[bottomTier - 1]?.name ?? 'Base'
    : 'Base Model';

  const maxHp = getTowerMaxHp(type, isT6 ? 5 : topTier, isT6 ? 5 : bottomTier, isT6);

  let damage = 0;
  let range = cfg.range;
  let fireRate = 0;
  let hidden = false;
  let flying = false;
  let note = '';

  if (type === 'ranger') {
    const st = getRangerStats(topTier, bottomTier, isT6);
    damage = st.damage;
    range = st.range;
    fireRate = st.fireRate;
    hidden = st.hiddenDetection;
    flying = st.flyingDetection;
    note = st.rocketChance > 0 ? `${Math.round(st.rocketChance * 100)}% rocket proc` : st.branchLabel;
  } else if (type === 'gunboat') {
    const st = getGunboatStats(topTier, bottomTier, isT6);
    damage = st.damage;
    range = st.range;
    fireRate = st.fireRate;
    hidden = st.hiddenDetection;
    flying = st.flyingDetection;
    note = st.branchLabel;
  } else if (type === 'hideout') {
    const st = getHideoutStats(topTier);
    const slots = getHideoutSlots(topTier);
    damage = st.damage;
    range = st.range;
    fireRate = st.fireRate;
    hidden = st.hiddenDetection;
    flying = st.flyingDetection;
    note = `Crime Boss Auto-9 · ${slots.map((s) => `${s.label} (${s.interval}s)`).join(' · ')}`;
  } else if (type === 'recon_sniper') {
    const st = getReconSniperStats(topTier, bottomTier, isT6);
    damage = st.damage;
    range = st.range;
    fireRate = st.fireRate;
    hidden = st.hiddenDetection;
    flying = st.flyingDetection;
    note = st.branchLabel;
  } else if (type === 'engineer') {
    const st = getEngineerStats(topTier, bottomTier, isT6);
    damage = st.damage;
    range = st.range;
    fireRate = st.fireRate;
    hidden = st.hiddenDetection;
    flying = st.flyingDetection;
    note = st.maxSentries > 0 ? `${st.maxSentries} Sentries · Repairs Supply Trucks` : `${st.branchLabel} · Repairs Supply Trucks`;
  } else if (type === 'mortar') {
    const st = getMortarStats(topTier, bottomTier, isT6);
    damage = st.damage;
    range = st.range;
    fireRate = st.fireRate;
    hidden = st.hiddenDetection;
    flying = st.flyingDetection;
    note = `Splash ${st.splashRadius.toFixed(1)} · ${st.salvoCount}x salvo`;
  } else if (type === 'aa_gunner') {
    const st = getAAGunnerStats(topTier, bottomTier, isT6);
    damage = st.damage;
    range = st.range;
    fireRate = st.fireRate;
    hidden = st.hiddenDetection;
    flying = st.flyingDetection;
    note = `${st.flyingBonusMult.toFixed(1)}x vs Air${st.radarAuraRadius > 0 ? ' · Radar Aura' : ''}`;
  } else if (type === 'vanguard_assault_squad') {
    const slots = getVanguardAssaultSquadSlots(topTier);
    damage = 0;
    range = cfg.range;
    fireRate = 0;
    hidden = topTier >= 1;
    flying = topTier >= 3;
    const latest = slots[slots.length - 1];
    note = `${slots.length} unit slots · Latest: ${latest.label} (${latest.interval}s)`;
  } else if (type === 'droid_station') {
    const slots = getDroidStationSlots(topTier);
    damage = 0;
    range = cfg.range;
    fireRate = 0;
    hidden = true;
    flying = topTier >= 1;
    const latest = slots[slots.length - 1];
    note = `${slots.length} unit slots · Latest: ${latest.label} (${latest.interval}s)`;
  } else if (type === 'gunslinger') {
    const st = getGunslingerStats(topTier, bottomTier, isT6);
    damage = st.damage;
    range = st.range;
    fireRate = st.fireRate;
    hidden = st.hiddenDetection;
    flying = st.flyingDetection;
    note = st.branchLabel;
  } else if (type === 'assassin') {
    const st = getAssassinStats(topTier, bottomTier, isT6);
    damage = Math.round(st.damage * st.stealthBonusMult);
    range = st.range;
    fireRate = st.fireRate;
    hidden = st.hiddenDetection;
    flying = st.flyingDetection;
    note = st.isCloaked ? 'Cloaked · Loyal Squads' : st.splashRadius > 0 ? 'Explosive Sniper · Loyal Squads' : st.branchLabel;
  } else if (type === 'supply_truck') {
    const st = getSupplyTruckStats(topTier, bottomTier, isT6);
    damage = st.hasMg ? (st.dualMg ? Math.round(st.mgDamage * 1.4) : st.mgDamage) : 0;
    range = st.range;
    fireRate = st.hasMg ? st.mgFireRate : 0;
    hidden = st.hiddenDetection;
    flying = st.flyingDetection;
    note = `+${Math.round(st.reloadAuraBonus * 100)}% Rld · -${Math.round(st.moraleBetrayalReduction * 100)}% Betrayal${st.supplyCashPerWave > 0 ? ` · +$${st.supplyCashPerWave}/w` : ''}`;
  } else if (type === 'drone_operator') {
    const st = getDroneOperatorStats(topTier, bottomTier, isT6);
    damage = st.damage;
    range = st.range;
    fireRate = st.fireRate;
    hidden = st.hiddenDetection;
    flying = st.flyingDetection;
    note = isT6
      ? 'Reaper + FPV + 3 Solaris Drones'
      : st.gunshipKind === 'reaper'
      ? 'Reaper Gunship + Heavy FPV'
      : st.hasGunship
      ? 'Quad Gunship + 2x FPV'
      : st.fpvCount > 0
      ? 'FPV Strike Drones'
      : st.tagBonus >= 0.25
      ? '3 Solaris Drones · +25% Mark'
      : st.tagBonus > 0
      ? '2 Pyro Drones · +15% Mark'
      : st.thermalDroneCount > 0
      ? 'Thermal Recon · Hidden Aura'
      : st.branchLabel;
  } else if (type === 'cobalt_9') {
    const st = getCobalt9Stats(topTier, bottomTier);
    damage = st.railgunDamage;
    range = st.range;
    fireRate = st.minigunFireRate;
    hidden = st.hiddenDetection;
    flying = st.flyingDetection;
    note = isT6
      ? 'Apex Fabrication — Coming Soon'
      : `Minigun ${st.minigunDamage} dmg (${st.minigunFireRate.toFixed(1)}/s) · Rail ${st.railgunDamage} AP (${st.railgunFireRate.toFixed(2)}/s)`;
  } else if (type === 'headhunter') {
    const st = getHeadhunterStats(topTier, 0);
    damage = st.damage;
    range = st.range;
    fireRate = st.fireRate;
    hidden = st.hiddenDetection;
    flying = st.flyingDetection;
    note = isT6
      ? 'Apex Fabrication — Coming Soon'
      : `Cleave Rng ${st.splashRadius.toFixed(0)} · 2× Armor/Shield/Bio · 5th Crit (4×)${st.slowAuraAffectsBoss ? ' · 25% Boss Slow Aura' : ''}${st.killImmune ? ' · Kill Immune' : ''}`;
  } else if (type === 'leviathan') {
    const st = getLeviathanStats(topTier, bottomTier);
    damage = st.shardsUnlocked ? st.shardsDamage : st.damage;
    range = st.range;
    fireRate = st.fireRate;
    hidden = st.hiddenDetection;
    flying = st.flyingDetection;
    note = isT6
      ? 'Tier 6 — Coming Soon'
      : `Water (+25% vs Fire) · Shards (${st.shardsDamage} dmg) / Freeze (30% slow, 1.2s) / Thermal (-25% Def)${st.tidalJudgementUnlocked ? ' · Tidal Judgement [F]' : ''}`;
  } else if (type === 'scrapyard') {
    const st = getScrapyardStats(topTier, bottomTier);
    const ust = UNIT_STATS[st.unitType];
    damage = ust.damage;
    range = ust.range;
    const cycleSec = Math.max(0.25, ust.cooldown + ust.burstCount * ust.burstDelay);
    fireRate = (ust.burstCount / cycleSec) * st.batchCount;
    hidden = st.hiddenDetection;
    flying = ust.flyingDetection;
    note = isT6
      ? 'Tier 6 — Coming Soon'
      : `${st.batchCount}× ${st.unitType.replace(/_/g, ' ')} every ${st.spawnInterval.toFixed(1)}s (max ${st.maxAlive})`;
  } else if (type === 'strike_team') {
    const slots = getStrikeTeamSlots(topTier);
    const st = getStrikeTeamStats(topTier, bottomTier);
    damage = 0;
    range = cfg.range;
    fireRate = 0;
    hidden = st.hiddenDetection;
    flying = st.flyingDetection;
    const latest = slots[slots.length - 1];
    note = isT6
      ? 'Tier 6 — Coming Soon'
      : `${slots.length} unit slots · Latest: ${latest.label} (${latest.interval}s)`;
  } else if (type === 'void_miner') {
    const st = getVoidMinerStats(topTier, 0);
    damage = st.damage;
    range = st.range;
    fireRate = st.fireRate;
    hidden = st.hiddenDetection;
    flying = st.flyingDetection;
    note = isT6
      ? 'Tier 6 — Coming Soon'
      : `Wave 1 Active · Ignore Max DMG · +$${st.cashPerRound.toLocaleString()}/wave · +${st.healPerRound} Overheal${st.killImmune ? ' · Kill Immune' : ''}`;
  } else if (type === 'arbalist') {
    const st = getArbalistStats(topTier, 0);
    damage = st.damage;
    range = st.range;
    fireRate = st.fireRate;
    hidden = st.hiddenDetection;
    flying = st.flyingDetection;
    note = isT6
      ? 'Tier 6 — Coming Soon'
      : `Embeds ${st.boltsPerShot} bolt(s) · ${st.boltExplosionDamage} AoE chain blast (${st.boltExplosionRadius.toFixed(1)}r)`;
  } else if (type === 'meltdown') {
    const st = getMeltdownStats(topTier, 0);
    damage = st.damage;
    range = st.range;
    fireRate = st.fireRate;
    hidden = st.hiddenDetection;
    flying = st.flyingDetection;
    note = isT6
      ? 'Tier 6 — Coming Soon'
      : `Molten AoE (${st.blastRadius.toFixed(1)}r) · ${Math.round((1 - st.slowMult) * 100)}% slow · ${st.burnDps} DPS burn · ${st.clusterCount} clusters${st.napalmUnlocked ? ' + Napalm Airstrike' : ''}`;
  } else if (type === 'harvester') {
    const st = getHarvesterStats(topTier, 0);
    damage = st.damage;
    range = st.range;
    fireRate = st.fireRate;
    hidden = st.hiddenDetection;
    flying = st.flyingDetection;
    note = isT6
      ? 'Tier 6 — Coming Soon'
      : `Siphon Laser · +${Math.round((st.buffDmgMult - 1) * 100)}% DMG/Range aura · ${st.weaponCount} weapon(s)`;
  } else if (type === 'sonic_soldier') {
    const st = getSonicSoldierStats(topTier, 0);
    damage = st.damage;
    range = st.range;
    fireRate = st.fireRate;
    hidden = st.hiddenDetection;
    flying = st.flyingDetection;
    note = isT6
      ? 'Tier 6 — Coming Soon'
      : `Pierces ${st.pierceCount} · ${Math.round((1 - st.slowMult) * 100)}% slow · Sonic Boom ${st.boomDamage} AoE (cap 3)`;
  } else if (type === 'first_responders') {
    const st = getFirstRespondersStats(topTier, bottomTier);
    damage = UNIT_STATS.police_officer.damage;
    range = st.range;
    fireRate = 1 / UNIT_STATS.police_officer.cooldown;
    hidden = st.hiddenDetection;
    flying = true;
    note = `Amphibious (Land/Water/Cliff) · ${st.policeCount} Police${st.riotCount > 0 ? ` + ${st.riotCount} Riot` : ''}${st.swatCount > 0 ? ` + ${st.swatCount} SWAT` : ''}${st.medicCount > 0 ? ` + ${st.medicCount} Laser Medic` : ''}${st.hasRevive ? ' · Revives 1×' : ''}`;
  } else if (type === 'scout') {
    const st = getScoutStats(topTier);
    damage = st.damage;
    range = st.range;
    fireRate = st.fireRate;
    hidden = st.hiddenDetection;
    flying = st.flyingDetection;
    note = st.branchLabel;
  } else if (type === 'marksman') {
    const st = getMarksmanStats(topTier, 0, isT6);
    damage = st.damage;
    range = st.range;
    fireRate = st.fireRate;
    hidden = st.hiddenDetection;
    flying = st.flyingDetection;
    note =
      st.weaponMode === 'nuclear'
        ? `Nuclear Bullets · ${st.splashRadius}r blast · ${st.radDps}/s Rad DoT & 22% Slow`
        : st.weaponMode === 'laser'
        ? `Laser Sniper · Pierces ${st.pierceCount}${st.splashRadius > 0 ? ` · ${st.splashRadius}r plasma splash` : ''}`
        : st.pierceCount > 0
        ? `Armor-Piercing Sniper · Pierces ${st.pierceCount}`
        : st.branchLabel;
  } else if (type === 'vanguard_mech') {
    const st = getVanguardMechStats(topTier, isT6);
    damage = st.damage;
    range = st.range;
    fireRate = st.fireRate;
    hidden = st.hiddenDetection;
    flying = st.flyingDetection;
    note = `${st.hasMiniguns ? 'Dual Rotary Miniguns' : 'Twin Autocannons'}${st.hasRockets ? ` · ${st.rocketCount}x Splash Rockets` : ''}${st.hasRailLaser ? ` · Rail-Laser (Pierce ${st.railPierce})` : ''}`;
  } else if (type === 'shotgunner') {
    const st = getShotgunnerStats(topTier, modId);
    damage = st.damage * st.pellets * st.burst;
    range = st.range;
    fireRate = 1 / st.cooldown;
    hidden = st.hidden;
    flying = st.air;
    note = `${st.pellets}×${st.damage} Heavy Bullet (${st.spreadDeg}° spread · Pierce ${st.pierce})${st.burst > 1 ? ` · ${st.burst}-round burst` : ''}${st.poisonDps > 0 ? ` · Poison ${st.poisonDps}/s (${st.poisonDuration}s)` : ''}${st.burnDps > 0 ? ` · Burn ${st.burnDps}/s (${st.burnDuration}s)` : ''}`;
  } else if (type === 'helicopter_base') {
    const hs = getHeliLevelSpec(topTier, 'usa');
    damage = hs.dps;
    range = hs.range;
    fireRate = Number((1 / hs.fireInterval).toFixed(1));
    hidden = hs.hidden;
    flying = true;
    note = `${hs.heliCount}× ${hs.unitLabel} · ${hs.hp.toLocaleString()} HP · ${hs.dps}/s (${hs.fireInterval}s)${hs.rocketCount > 0 ? ` · ${hs.rocketCount} Rockets` : ''} (Country Doctrine Lv.1–5)`;
  } else if (isAviationTowerType(type)) {
    const slots = resolveAviationSlotModels(type, topTier, 'usa', 'usa');
    const lead = AIRCRAFT_SPECS[slots[slots.length - 1].modelId];
    damage = slots.reduce((sum, s) => sum + AIRCRAFT_SPECS[s.modelId].damage, 0);
    range = Math.max(...slots.map((s) => AIRCRAFT_SPECS[s.modelId].range));
    fireRate = lead.fireRate;
    hidden = slots.some((s) => AIRCRAFT_SPECS[s.modelId].hidden);
    flying = slots.some((s) => AIRCRAFT_SPECS[s.modelId].fighter);
    note = `${slots.length}/3 Active Slots · ${slots.map((s) => AIRCRAFT_SPECS[s.modelId].short).join(' + ')} (Nation Pick Lv.1/6)`;
  } else {
    const st = getJTACStats(topTier, bottomTier, isT6);
    damage = st.damage;
    range = st.range;
    fireRate = st.fireRate;
    hidden = st.hiddenDetection;
    flying = st.flyingDetection;
    note =
      st.jetKind === 'apex'
        ? 'A-10 + Stratofortress + Flares'
        : st.jetKind === 'a10'
        ? 'A-10 Warthog · Rockets'
        : st.jetKind === 'stratofortress'
        ? 'Stratofortress Napalm'
        : st.rocketCount > 0
        ? 'Strike Jet + Rockets'
        : st.hasNapalm
        ? 'Napalm & Flares'
        : st.hasJetStrike
        ? 'Strike Jet Strafe'
        : st.branchLabel;
  }

  if (hasModBay(type) && (type === 'starbreaker' || cfg.modName) && cfg.levelRow) {
    const row = cfg.levelRow(topTier);
    damage = row.damage;
    range = row.range;
    fireRate = 1 / row.cooldown;
    hidden = row.hidden;
    flying = row.air;
    note = row.special ?? row.name;
  }

  return {
    tierLabel: isT6 ? 'T6 APEX' : onePath ? `Lv.${topTier}/5` : key,
    tierName,
    totalCost,
    damage,
    range,
    fireRate,
    dps: Math.round(damage * fireRate),
    maxHp,
    hidden,
    flying,
    note,
  };
}

interface TowerCompareModalProps {
  onClose: () => void;
  renderIcon: (type: TowerType) => React.ReactNode;
  equippedMods?: Partial<Record<TowerType, string>>;
}

export function TowerCompareModal({ onClose, renderIcon, equippedMods }: TowerCompareModalProps) {
  const [selected, setSelected] = useState<[TowerType, TowerType, TowerType | 'none']>([
    'ranger',
    'assassin',
    'supply_truck',
  ]);
  const [tierKey, setTierKey] = useState<TierKey>('0-0');

  const activeSlots = useMemo(() => {
    const list: TowerType[] = [selected[0], selected[1]];
    if (selected[2] !== 'none') list.push(selected[2]);
    return list;
  }, [selected]);

  const resolved = useMemo(
    () => activeSlots.map((t) => ({ type: t, cfg: getResolvedTowerDef(t, equippedMods?.[t]), st: resolveStats(t, tierKey, equippedMods?.[t]) })),
    [activeSlots, tierKey, equippedMods]
  );

  const maxDamage = Math.max(1, ...resolved.map((r) => r.st.damage));
  const maxRange = Math.max(1, ...resolved.map((r) => r.st.range));
  const maxFireRate = Math.max(0.1, ...resolved.map((r) => r.st.fireRate));
  const maxDps = Math.max(1, ...resolved.map((r) => r.st.dps));
  const maxHp = Math.max(1, ...resolved.map((r) => r.st.maxHp));

  const setSlot = (idx: 0 | 1 | 2, val: TowerType | 'none') => {
    setSelected((prev) => {
      if (idx === 2) return [prev[0], prev[1], val];
      if (val === 'none') return prev;
      return idx === 0 ? [val, prev[1], prev[2]] : [prev[0], val, prev[2]];
    });
  };

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/75 p-4 pointer-events-auto">
      <div className="w-full max-w-4xl max-h-[90vh] flex flex-col rounded-[2px] bg-[#1e231e] border border-[#4c564e]/90 shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 px-5 py-3.5 border-b border-[#343b35]">
          <div className="flex items-center gap-2.5">
            <BarChart3 className="w-5 h-5 text-[#f0ad42]" />
            <div>
              <h2 className="text-lg font-bold text-white leading-none">Tower Comparison Matrix</h2>
              <p className="text-[11px] text-[#9a927d] mt-0.5">
                Compare base damage, range, fire rate, DPS, and survivability across all tiers
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-[2px] bg-[#222822] border border-[#4c564e] text-[#c9c0a8] hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 overflow-y-auto space-y-4">
          {/* Slot selectors */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            {([0, 1, 2] as const).map((idx) => (
              <div key={idx} className="p-2.5 rounded-[2px] bg-[#161a15] border border-[#343b35]">
                <label className="block text-[10px] font-mono uppercase tracking-wider text-[#7d7868] mb-1">
                  Slot {idx + 1} {idx === 2 ? '(Optional)' : ''}
                </label>
                <select
                  value={selected[idx]}
                  onChange={(e) => setSlot(idx, e.target.value as TowerType | 'none')}
                  className="w-full px-2.5 py-1.5 rounded bg-[#222822] border border-[#4c564e] text-xs font-semibold text-white focus:outline-none focus:border-[#d99026] cursor-pointer"
                >
                  {idx === 2 && <option value="none">— None —</option>}
                  {ALL_TOWERS.map((t) => (
                    <option key={t} value={t}>
                      {TOWER_CONFIGS[t].name} (${getResolvedTowerDef(t, equippedMods?.[t]).cost})
                    </option>
                  ))}
                </select>
              </div>
            ))}
          </div>

          {/* Tier progression switcher */}
          <div className="flex flex-wrap items-center gap-1.5">
            {TIER_OPTIONS.map((opt) => {
              const active = tierKey === opt.key;
              return (
                <button
                  key={opt.key}
                  onClick={() => setTierKey(opt.key)}
                  className={`px-2.5 py-1 rounded text-[11px] font-mono font-semibold border transition-colors cursor-pointer ${
                    active
                      ? opt.group === 'apex'
                        ? 'bg-[#d99026]/25 border-[#d99026] text-[#e8c682]'
                        : opt.group === 'top'
                        ? 'bg-[#5f7863]/25 border-[#6f8672] text-[#b6c9b4]'
                        : opt.group === 'bot'
                        ? 'bg-[#5f7d43]/25 border-[#7c9e59] text-[#bfd9a0]'
                        : 'bg-slate-600/35 border-slate-300 text-white'
                      : 'bg-[#161a15] border-[#343b35] text-[#9a927d] hover:text-[#ede7d5] hover:border-[#5d685f]'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>

          {/* Side-by-side comparison cards */}
          <div className={`grid gap-3 ${resolved.length === 3 ? 'grid-cols-1 md:grid-cols-3' : 'grid-cols-1 md:grid-cols-2'}`}>
            {resolved.map(({ type, cfg, st }) => (
              <div
                key={`${type}-${tierKey}`}
                className="p-4 rounded-[2px] bg-[#222822] border border-[#4c564e]/80 space-y-3"
              >
                <div className="flex items-start justify-between gap-2 pb-2.5 border-b border-[#343b35]">
                  <div className="flex items-center gap-2 min-w-0">
                    {renderIcon(type)}
                    <div className="min-w-0">
                      <div className="text-sm font-bold text-white truncate">{cfg.name}</div>
                      <div className="text-[11px] font-mono text-[#f0ad42] truncate">
                        {st.tierLabel} · {st.tierName}
                      </div>
                    </div>
                  </div>
                  <div className="text-right shrink-0 tabular-nums">
                    <div className="text-xs font-mono font-bold text-[#9ec278]">
                      ${st.totalCost.toLocaleString()}
                    </div>
                    <div className="text-[10px] text-[#9a927d] capitalize">
                      {cfg.placement} · Lim {cfg.limit}
                    </div>
                  </div>
                </div>

                {/* Metric bars */}
                <div className="space-y-2.5 text-xs tabular-nums">
                  {[
                    { label: 'Damage', val: st.damage, max: maxDamage, disp: st.damage.toString(), color: 'bg-rose-400' },
                    { label: 'Range', val: st.range, max: maxRange, disp: st.range.toFixed(1), color: 'bg-[#7f9680]' },
                    { label: 'Fire Rate', val: st.fireRate, max: maxFireRate, disp: `${st.fireRate.toFixed(2)}/s`, color: 'bg-[#f0ad42]' },
                    { label: 'Est. DPS', val: st.dps, max: maxDps, disp: st.dps.toLocaleString(), color: 'bg-emerald-400' },
                    { label: 'Tower HP', val: st.maxHp, max: maxHp, disp: st.maxHp.toLocaleString(), color: 'bg-[#7c6848]' },
                  ].map((m) => (
                    <div key={m.label}>
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-[#9a927d]">{m.label}</span>
                        <span className={`font-mono font-semibold ${m.val > 0 && m.val === m.max ? 'text-white' : 'text-[#dfd8c4]'}`}>
                          {m.disp}
                        </span>
                      </div>
                      <div className="w-full h-1.5 bg-[#1a1f19] rounded-sm overflow-hidden">
                        <div
                          className={`h-full ${m.color} transition-all duration-200`}
                          style={{ width: `${Math.min(100, (m.val / m.max) * 100)}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>

                {/* Detection tags */}
                <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-[#343b35]/80 text-[10px] font-mono">
                  <span
                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded border ${
                      st.hidden
                        ? 'bg-[#5f7d43]/15 border-[#7c9e59]/50 text-[#9ec278]'
                        : 'bg-[#1a1f19] border-[#4c564e] text-[#7d7868]'
                    }`}
                  >
                    <Eye className="w-3 h-3" />
                    Hidden {st.hidden ? 'YES' : 'NO'}
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded border ${
                      st.flying
                        ? 'bg-[#5f7863]/15 border-[#6f8672]/50 text-[#b6c9b4]'
                        : 'bg-[#1a1f19] border-[#4c564e] text-[#7d7868]'
                    }`}
                  >
                    <Plane className="w-3 h-3" />
                    Flying {st.flying ? 'YES' : 'NO'}
                  </span>
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded border bg-[#1a1f19] border-[#4c564e] text-[#c9c0a8]">
                    <Shield className="w-3 h-3" />
                    {cfg.limit} Max
                  </span>
                </div>

                <div className="text-[11px] text-[#c9c0a8] bg-[#161a15] border border-[#343b35]/90 rounded px-2.5 py-1.5 leading-snug">
                  {st.note}
                </div>
              </div>
            ))}
          </div>

          {/* All-Tier Quick Table for Slot 1 */}
          <div className="rounded-[2px] bg-[#161a15] border border-[#343b35] overflow-hidden">
            <div className="px-3.5 py-2 border-b border-[#343b35] text-[11px] font-mono text-[#f0ad42]">
              Full Tier Breakdown · {TOWER_CONFIGS[selected[0]].name}
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-[11px] tabular-nums">
                <thead className="bg-[#141c27] text-[#9a927d] font-mono">
                  <tr>
                    <th className="px-3 py-1.5">Tier</th>
                    <th className="px-3 py-1.5">Name</th>
                    <th className="px-3 py-1.5">Total Cost</th>
                    <th className="px-3 py-1.5">Dmg</th>
                    <th className="px-3 py-1.5">Range</th>
                    <th className="px-3 py-1.5">ROF</th>
                    <th className="px-3 py-1.5">DPS</th>
                    <th className="px-3 py-1.5">HP</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/70">
                  {TIER_OPTIONS.filter((opt) =>
                    isOnePathTower(selected[0]) ? opt.group === 'base' || opt.group === 'top' : true
                  ).map((opt) => {
                    const row = resolveStats(selected[0], opt.key, equippedMods?.[selected[0]]);
                    return (
                      <tr
                        key={opt.key}
                        onClick={() => setTierKey(opt.key)}
                        className={`cursor-pointer transition-colors ${
                          tierKey === opt.key ? 'bg-[#d99026]/12 text-white' : 'hover:bg-[#282f28]/40 text-[#c9c0a8]'
                        }`}
                      >
                        <td className="px-3 py-1.5 font-mono font-semibold text-[#f0ad42]">{row.tierLabel}</td>
                        <td className="px-3 py-1.5 truncate max-w-[160px]">{row.tierName}</td>
                        <td className="px-3 py-1.5 font-mono text-[#9ec278]">${row.totalCost.toLocaleString()}</td>
                        <td className="px-3 py-1.5 font-mono">{row.damage}</td>
                        <td className="px-3 py-1.5 font-mono">{row.range.toFixed(1)}</td>
                        <td className="px-3 py-1.5 font-mono">{row.fireRate.toFixed(2)}/s</td>
                        <td className="px-3 py-1.5 font-mono text-[#b6c9b4]">{row.dps.toLocaleString()}</td>
                        <td className="px-3 py-1.5 font-mono">{row.maxHp.toLocaleString()}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
