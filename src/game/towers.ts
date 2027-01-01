import { getTowerDamageType, type TacticalDamageType } from './combatRules';
import { getModDef, getModLevelRow, hasModBay, type ModLevelRow, type TowerModId } from './mods';
import { TOWER_CONFIGS, type TowerBaseConfig, type TowerType, type UpgradeInfo } from './types';

export interface ResolvedTowerDef extends TowerBaseConfig {
  modId?: TowerModId;
  /** Set only when a non-default Mod Bay variant is equipped. */
  modName?: string;
  damageType: TacticalDamageType;
  description: string;
  /** Mod Bay towers only: their own upgrade track and per-level stats. */
  upgrades?: UpgradeInfo[];
  levelRow?: (tier: number) => ModLevelRow;
}

/**
 * The tower as the player has it equipped. Use this wherever a price, summary or base stat is shown,
 * so the loadout, grid and deck agree with what placement charges.
 * The 3D weapon follows the same equipped mod inside the model builders.
 */
export function getResolvedTowerDef(towerId: TowerType, equippedModId?: string | null): ResolvedTowerDef {
  const cfg = TOWER_CONFIGS[towerId];
  if (!hasModBay(towerId)) {
    return { ...cfg, damageType: getTowerDamageType(towerId, 0, 0, false), description: cfg.summary };
  }
  const mod = getModDef(towerId as 'starbreaker' | 'cobalt_9' | 'vanguard_mech', equippedModId);
  const isDefault = mod.id === 'default';
  return {
    ...cfg,
    cost: mod.placeCost,
    range: mod.baseRange,
    summary: isDefault ? cfg.summary : `${mod.name} · ${mod.tagline}`,
    description: mod.summary,
    modId: mod.id,
    modName: isDefault ? undefined : mod.name,
    damageType: mod.damageType,
    upgrades: mod.upgrades,
    levelRow: (tier) => getModLevelRow(towerId as 'starbreaker' | 'cobalt_9' | 'vanguard_mech', mod.id, tier),
  };
}
