import { createVtolModel, type VtolRig } from './vehicleModels';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  AA_GUNNER_BOTTOM_UPGRADES,
  AA_GUNNER_TOP_UPGRADES,
  ASSASSIN_BOTTOM_UPGRADES,
  ASSASSIN_TOP_UPGRADES,
  AfterActionReport,
  AfterActionTowerRow,
  BARRACKS_BOTTOM_UPGRADES,
  BARRACKS_TOP_UPGRADES,
  DIFFICULTY_DEFINITIONS,
  DifficultyId,
  ENEMY_STATS,
  ENGINEER_BOTTOM_UPGRADES,
  ENGINEER_TOP_UPGRADES,
  GUNBOAT_BOTTOM_UPGRADES,
  GUNBOAT_TOP_UPGRADES,
  GUNSLINGER_BOTTOM_UPGRADES,
  GUNSLINGER_TOP_UPGRADES,
  GamePhase,
  GameSnapshot,
  COBALT_9_BOTTOM_UPGRADES,
  COBALT_9_TOP_UPGRADES,
  DRONE_OPERATOR_BOTTOM_UPGRADES,
  DRONE_OPERATOR_TOP_UPGRADES,
  HEADHUNTER_BOTTOM_UPGRADES,
  HEADHUNTER_TOP_UPGRADES,
  JTAC_BOTTOM_UPGRADES,
  JTAC_TOP_UPGRADES,
  MAP_DEFINITIONS,
  MapId,
  DETOUR_WAVES,
  STORM_SURGE_WAVES,
  PROJECT_MIRE_WAVES,
  MORTAR_BOTTOM_UPGRADES,
  MORTAR_TOP_UPGRADES,
  VANGUARD_ASSAULT_SQUAD_BOTTOM_UPGRADES,
  VANGUARD_ASSAULT_SQUAD_TOP_UPGRADES,
  RANGER_BOTTOM_UPGRADES,
  RANGER_TOP_UPGRADES,
  RECON_SNIPER_BOTTOM_UPGRADES,
  RECON_SNIPER_TOP_UPGRADES,
  TIER6_UPGRADES,
  TOWER_CONFIGS,
  TargetPriority,
  SpawnerSlotSnapshot,
  Ac130OpticMode,
  Ac130WeaponId,
  TowerSnapshot,
  TowerType,
  UNIT_STATS,
  UnitType,
  GunslingerWeaponChoice,
  getAAGunnerStats,
  getAssassinStats,
  getEngineerStats,
  getGunboatStats,
  getGunslingerStats,
  getGunslingerUnlockedWeapons,
  getCobalt9Stats,
  getDroneOperatorStats,
  getHeadhunterStats,
  getJTACStats,
  getLeviathanStats,
  getMortarStats,
  getVanguardAssaultSquadBranchLabel,
  getVanguardAssaultSquadSlots,
  getRangerStats,
  getReconSniperStats,
  getSpotterAuraRadius,
  LEVEL2_BRANCH_TOWERS,
  SPOTTER_ACCURACY_BONUS,
  SPOTTER_RANGE_BONUS,
  getScrapyardStats,
  getStrikeTeamSlots,
  getStrikeTeamStats,
  FIRST_RESPONDERS_BOTTOM_UPGRADES,
  FIRST_RESPONDERS_TOP_UPGRADES,
  getFirstRespondersStats,
  HARBOR_LEVIATHAN_WAVES,
  LEVIATHAN_BOTTOM_UPGRADES,
  LEVIATHAN_TOP_UPGRADES,
  SCRAPYARD_BOTTOM_UPGRADES,
  SCRAPYARD_TOP_UPGRADES,
  STRIKE_TEAM_BOTTOM_UPGRADES,
  STRIKE_TEAM_TOP_UPGRADES,
  SUPPLY_TRUCK_BOTTOM_UPGRADES,
  SUPPLY_TRUCK_TOP_UPGRADES,
  ARBALIST_BOTTOM_UPGRADES,
  ARBALIST_TOP_UPGRADES,
  getArbalistStats,
  getSupplyTruckStats,
  getTowerMaxHp,
  getVoidMinerStats,
  getWavesForDifficulty,
  isOnePathTower,
  VOID_MINER_BOTTOM_UPGRADES,
  VOID_MINER_TOP_UPGRADES,
  MELTDOWN_BOTTOM_UPGRADES,
  MELTDOWN_TOP_UPGRADES,
  getMeltdownStats,
  HARVESTER_BOTTOM_UPGRADES,
  HARVESTER_TOP_UPGRADES,
  getHarvesterStats,
  HIDEOUT_BOTTOM_UPGRADES,
  HIDEOUT_TOP_UPGRADES,
  getHideoutSlots,
  getHideoutStats,
  SONIC_SOLDIER_BOTTOM_UPGRADES,
  SONIC_SOLDIER_TOP_UPGRADES,
  getSonicSoldierStats,
  MARKSMAN_BOTTOM_UPGRADES,
  MARKSMAN_TOP_UPGRADES,
  getMarksmanStats,
  SCOUT_BOTTOM_UPGRADES,
  SCOUT_TOP_UPGRADES,
  getScoutStats,
  SHOTGUNNER_BOTTOM_UPGRADES,
  SHOTGUNNER_TOP_UPGRADES,
  getShotgunnerStats,
  VANGUARD_MECH_BOTTOM_UPGRADES,
  VANGUARD_MECH_TOP_UPGRADES,
  getVanguardMechStats,
  getMaxTowerLevel,
  getNightmareChapterWaves,
  TOWER_SYNERGIES,
  TowerSynergy,
  DROID_STATION_BOTTOM_UPGRADES,
  DROID_STATION_TOP_UPGRADES,
  getDroidStationSlots,
  SUPPLY_LINE_BOTTOM_UPGRADES,
  SUPPLY_LINE_TOP_UPGRADES,
  getSupplyLineStats,
} from './types';
import { createProceduralTextures, ProceduralTextures } from './textures';
import { materialKit, createExtrudedOutlineGeometry, mergeOutlineGeometries } from './materialKit';
import { RenderDebugOverlay } from './renderDebugOverlay';
import { DeploymentFx } from './deployFx';
import { RoleUpgradeAnimManager } from './roleUpgradeAnims';
import { applyTowerMotion } from './towerMotion';
import {
  applyCobaltSwapPose,
  applyEnemyLocomotion,
  applyReloadPose,
  DeathFxManager,
  DeathKind,
  EffectsQuality,
  loadEffectsQuality,
  ParticlePool,
  saveEffectsQuality,
  triggerHitFlinch,
  UpgradeFxManager,
} from './combatAnim';
import {
  applyCrowdUnitClipBlend,
  applyHeroIK,
  CrowdAnimState,
  HERO_IK_TOWERS,
  HeroIKState,
} from './hybridAnim';
import { isStanceSettled, rigMotionBegin, rigMotionEnd, solidStanceApply, stanceApply, stanceRestore, strideFreq, yawDelta } from './rigMotion';
import {
  AOE_CORE_RADIUS,
  applyBlastFalloff,
  canTowerChangeStance,
  canTowerProne,
  classifyEnemyArchetypes,
  computeEffectiveAccuracy,
  computeResistanceMultiplier,
  getTowerBaseAccuracy,
  getTowerDamageType,
  isFireOrThermalEnemy,
  STANCE_MODIFIERS,
  TacticalDamageType,
  TacticalStance,
} from './combatRules';
import { getModDef, getModLevelRow, hasModBay, type ModBayTowerType, type TowerModId } from './mods';
import { getSignatureBossForMap, resolveBossVariant } from './mapBosses';
import { buildMap, BuiltMap } from './maps';
import {
  computeForwardFollowState,
  computePairSeparation,
  FollowCandidate,
  getSpawnLateralStagger,
  getUnitCollisionRadius,
  OVERTAKE_MAX_LATERAL,
  ROAD_CURB_HALF_WIDTH,
  selectSpawnerLane,
} from './spawnerRouting';
import type { WeaponKind } from './weaponKit';
export { selectSpawnerLane };
import { buildThroneRoomScene, ThroneRoomScene } from './throneScene';
import { buildCommandLobbyScene, CommandLobbyScene, LobbyActivePrompt, LobbyStationId } from './commandLobbyScene';
import {
  GUNSHIP_RUNWAY_UPGRADES,
  HELICOPTER_BASE_UPGRADES,
  JET_AIR_BASE_UPGRADES,
  getHeliLevelSpec,
  getHeliUpgradeList,
  isAviationTowerType,
  type AirNation,
  type AviationTowerType,
} from './aviationData';
import { buildAviationBaseModel, buildRunwayCorridorGhost } from './aviationModels';
import {
  buildAviationPatrolBeacon,
  checkRunwayBlocked,
  createAviationRuntime,
  disposeAviationRuntime,
  setAviationPatrolPoint,
  stepAviationTower,
  syncAviationSlots,
  toAviationSnapshot,
  type AviationEnemyTarget,
  type AviationTowerRuntime,
} from './aviationRuntime';
import {
  CAMPAIGN_OPERATIONS,
  CampaignMapNode,
  CampaignThemeOverride,
  getForgeBlueprintProgress,
  isAllFrontsCleared,
  isCampaignNodeUnlocked,
  isSandboxUnlocked,
} from './campaign';
import { buildCampaignFx, CampaignFx } from './campaignFx';
import { buildForgeFactoryScene, ForgeFactoryScene } from './forgeScene';
import { BountyBackdrop, createBountyBackdrop } from './bountyScene';
import {
  AAGunnerRig,
  CommanderDroneRig,
  GunboatRig,
  GunslingerRig,
  MortarTeamRig,
  PMCBaseRig,
  R6Rig,
  RepairDroneRig,
  SNIPER_ARM_BASE_X,
  SNIPER_TORSO_X,
  SentryRig,
  SupplyTruckRig,
  createAAGunnerModel,
  createAirstrikeJetModel,
  createAssassinModel,
  createBountyCrosshair,
  createCommanderDroneModel,
  createEnemyModel,
  createEngineerModel,
  createGunboatModel,
  createGunslingerModel,
  ArbalistRig,
  Ac130Rig,
  Cobalt9Rig,
  DroneUnitRig,
  HeadhunterRig,
  LeviathanRig,
  ScrapyardRig,
  StrikeTeamRig,
  VoidMinerRig,
  createAc130Model,
  createArbalistModel,
  createCobalt9Model,
  createDroneOperatorModel,
  createDroneUnitModel,
  createHeadhunterModel,
  createJTACModel,
  createJTACPlaneModel,
  createLeviathanModel,
  createMortarTeamModel,
  createPMCBaseModel,
  createR6Rig,
  createRangerModel,
  createReconSniperModel,
  createRepairDroneModel,
  createScrapyardModel,
  createSentryModel,
  createStrikeTeamModel,
  createSupplyTruckModel,
  createUnitModel,
  createVoidMinerModel,
  HarvesterRig,
  MeltdownRig,
  HideoutRig,
  SonicSoldierRig,
  createHarvesterModel,
  createMeltdownModel,
  createHideoutModel,
  createDroidStationModel,
  createSupplyLineModel,
  createSupplyCargoPlaneModel,
  createSonicSoldierModel,
  FirstRespondersRig,
  createFirstRespondersModel,
  createMarksmanModel,
  createScoutModel,
  createShotgunnerModel,
  VanguardMechRig,
  createVanguardMechModel,
  StarbreakerRig,
  createStarbreakerModel,
  applyLowDetailVisibility,
  disposeObject3D,
} from './models';
import { applyTierVisualUpgrades } from './upgradeVisuals';
import { GameAudio, MusicTrack, type RadioSpeaker } from './audio';
import {
  BOSS_INTRO_SCRIPTS,
  DETOUR_COMMS,
  classifyMapBiome,
  HIDDEN_SPOTTED_SCRIPTS,
  MAP_INTRO_SCRIPTS,
  STRIKE_CALLOUTS,
  type RadioCommsEvent,
  type RadioCommsLine,
  type RadioPriority,
} from './radioComms';
import { getEventTrack } from './events';
import {
  ACHIEVEMENTS,
  CHALLENGES,
  CONTRACTS,
  ChallengeDefinition,
  ChallengeModifiers,
  DailyMissionMetric,
  HARBOR_LEVIATHAN_BADGE_ID,
  DETOUR_CLEAN_ESCAPE_BADGE_ID,
  DETOUR_DRAGGED_DOWN_BADGE_ID,
  DETOUR_SURVIVOR_BADGE_ID,
  SCRAPYARD_ELITE_BADGE_ID,
  STRIKE_TEAM_CONTRACTS_REQUIRED,
  MAX_EQUIPPED_TOWERS,
  PlayerProfile,
  TOWER_SHOP_ITEMS,
  cloneDefaultKeybinds,
  combineChallengeModifiers,
  CONTRACT_UNLOCK_TOWERS,
  ensureDailyMissionsFresh,
  getContractsForTower,
  getUnlockContractsForTower,
  CUSTOM_MODIFIERS,
  CUSTOM_CHALLENGE_PRESETS,
  getModifierBonusPct,
  TOWER_MASTERY_DEFS,
  NIGHTMARE_CHAPTERS,
  NightmareChapterDef,
  NIGHTMARE_CONQUEROR_BADGE_ID,
  getMasteredTowerCount,
  getMasteryTier,
  getUnlockedMasteryTier,
  getMasteryDamageBonusPct,
  getMasteryRangeBonusPct,
  getMasteryIncomeBonusPct,
  getMasterySpawnRateBonusPct,
  getMasteryUnitHpBonusPct,
  getMasteryBurstBonus,
  getMasteryDamageMult,
  getMasteryRangeMult,
  getMasteryIncomeMult,
  getMasterySpawnRateMult,
  getMasteryUnitHpMult,
  loadProfile,
  FABRICATION_MATERIALS,
  FABRICATION_RECIPES,
  FabricationMaterialId,
  ForgeBlueprintTower,
  CONTRACTS_UNLOCK_LEVEL,
  FORGE_UNLOCK_LEVEL,
  MIRE_PURIST_BADGE_ID,
  VOID_SAVIOR_BADGE_ID,
  getChallengeLoadoutStatus,
  resetProfile as wipeStoredProfile,
  saveProfile,
  getLevelFromXp,
  applyAdminUnlockAll,
  isAdminName,
} from './profile';

interface TowerEntity {
  id: number;
  type: TowerType;
  x: number;
  y: number;
  z: number;
  topTier: number;
  bottomTier: number;
  tier6?: boolean;
  auxCooldown?: number;
  auxCounter?: number;
  nextSpawnLane?: number;
  spawnStaggerSeq?: number;
  vasTimers?: Record<string, number>;
  vstTimers?: Record<string, number>;
  strikeBreacherTimer?: number;
  strikeMarksmanTimer?: number;
  contractorCrookTimer?: number;
  contractorEnforcerTimer?: number;
  stance?: TacticalStance;
  onCliff?: boolean;
  mechAlignLegsYaw?: number;
  totalInvested: number;
  priority: TargetPriority;
  kills: number;
  damageDealt: number;
  hp: number;
  maxHp: number;
  group: THREE.Group;
  rangerRig?: R6Rig;
  sniperRig?: R6Rig;
  engineerRig?: R6Rig;
  mortarRig?: MortarTeamRig;
  aaRig?: AAGunnerRig;
  gunslingerRig?: GunslingerRig;
  assassinRig?: R6Rig;
  assassinApprenticeRig?: R6Rig;
  assassinApprenticeCooldown?: number;
  assassinApprenticeRecoil?: number;
  assassinApprenticeFlashTimer?: number;
  assassinApprenticeAngleY?: number;
  jtacRig?: R6Rig;
  droneOpRig?: R6Rig;
  cobaltRig?: Cobalt9Rig;
  cobaltMode?: 'minigun' | 'railgun';
  starbreakerRig?: StarbreakerRig;
  starbreakerDropPlayed?: boolean;
  activeModId?: TowerModId;
  headhunterRig?: HeadhunterRig;
  trophyStacks?: number;
  slashAnimTimer?: number;
  slashSwingDir?: number;
  headhunterCritCount?: number;
  leviathanRig?: LeviathanRig;
  leviathanMode?: 'pressure_shards' | 'freezing_beam' | 'thermal_rupture';
  leviathanSecondaryMode?: 'pressure_shards' | 'freezing_beam' | 'thermal_rupture';
  leviathanSplitTarget?: boolean;
  tidalJudgementTimer?: number;
  tidalJudgementCooldown?: number;
  leviathanBeam1?: { group: THREE.Group; glowMat: THREE.MeshBasicMaterial; coreMat: THREE.MeshBasicMaterial; tipMat: THREE.MeshBasicMaterial; tip: THREE.Mesh };
  leviathanBeam2?: { group: THREE.Group; glowMat: THREE.MeshBasicMaterial; coreMat: THREE.MeshBasicMaterial; tipMat: THREE.MeshBasicMaterial; tip: THREE.Mesh };
  leviathanBeam3?: { group: THREE.Group; glowMat: THREE.MeshBasicMaterial; coreMat: THREE.MeshBasicMaterial; tipMat: THREE.MeshBasicMaterial; tip: THREE.Mesh };
  scrapyardRig?: ScrapyardRig;
  strikeTeamRig?: StrikeTeamRig;
  truckTimer?: number;
  mechTimer?: number;
  voidMinerRig?: VoidMinerRig;
  voidEssence?: number;
  voidBaseHpAdded?: number;
  killImmuneBufferTimer?: number;
  arbalistRig?: ArbalistRig;
  meltdownRig?: MeltdownRig;
  meltdownNapalmCooldown?: number;
  harvesterRig?: HarvesterRig;
  harvesterLinkedCount?: number;
  harvesterSiphonedTypes?: string[];
  harvesterMuzzleToggle?: number;
  hideoutRig?: HideoutRig;
  hideoutTimers?: Record<string, number>;
  hideoutHeavyToggle?: boolean;
  sonicSoldierRig?: SonicSoldierRig;
  sonicOverchargeCount?: number;
  firstRespondersRig?: FirstRespondersRig;
  frBoatTimer?: number;
  frHealTimer?: number;
  frReviveUsed?: boolean;
  frRescuedCount?: number;
  frSalvageEarned?: number;
  marksmanRig?: R6Rig;
  scoutRig?: R6Rig;
  shotgunnerRig?: R6Rig;
  shotgunBurstRemaining?: number;
  shotgunBurstTimer?: number;
  aaSelfRepairsLeft?: number;
  engTruckRepairTimer?: number;
  vanguardMechRig?: VanguardMechRig;
  mechRocketCooldown?: number;
  mechPodLCooldown?: number;
  mechPodRCooldown?: number;
  mechShieldBashCooldown?: number;
  mechShieldBashAnim?: number;
  mechKneelTimer?: number;
  mechLockOnTimer?: number;
  mechLockOnTargetIds?: number[];
  mechLockOnAim?: { x: number; y: number; z: number };
  mechRailCooldown?: number;
  mechAltMuzzle?: boolean;
  reconRevealActiveTimer?: number;
  reconRevealCooldown?: number;
  isMarksmanCaptain?: boolean;
  orbitalLaserCooldown?: number;
  droneSwarmCooldown?: number;
  vtolCooldown?: number;
  cobaltSwapTimer?: number;
  cobaltPendingMode?: 'minigun' | 'railgun';
  cobaltSwapSwapped?: boolean;
  cobaltSwapFlash?: number;
  /** Mastery-3 instant swap: seconds left of the visible barrel/rail morph (0.28s). */
  cobaltMorph?: number;
  upgradePop?: number;
  supplyTruckRig?: SupplyTruckRig;
  supplyDeckMesh?: THREE.Group;
  gunboatRig?: GunboatRig;
  pmcBaseRig?: PMCBaseRig;
  aviation?: AviationTowerRuntime;
  droidStationGroup?: THREE.Group;
  droidStationTimers?: Record<string, number>;
  supplyLineGroup?: THREE.Group;
  supplyLineBuffTimer?: number;
  supplyLineBuffPct?: number;
  droneWaypoint?: { x: number; z: number } | null;
  droneTaskMode?: 'recon' | 'fpv' | 'reaper';
  jtacWaypoint?: { x: number; z: number } | null;
  jtacSelectedStrike?: 'a10' | 'f16' | 'ac130' | 'vtol';
  shadowMesh: THREE.Mesh;
  shadowInstanceIdx: number;
  // Combat state
  angleY: number;
  cooldown: number;
  ammo: number;
  reloading: boolean;
  reloadTimer: number;
  recoil: number;
  flashTimer: number;
  bobPhase: number;
  // Gunslinger state
  gunslingerWeapon?: GunslingerWeaponChoice;
  highNoonReady: boolean;
  bountyMarkTimer: number;
  dualLeftNext: boolean;
  leftFlashTimer: number;
  leftRecoil: number;
  holstered: boolean;
  // Barracks & Vanguard Assault Squad timers
  spawnTimer: number;
  railTimer: number;
  quadTimer: number;
  shieldTimer: number;
  flameTimer: number;
  flameActiveTimer: number;
  specTimer: number;
  tankTimer: number;
  assRifleTimer?: number;
  repairTimer?: number;
  rocketCooldown?: number;
  flareCooldown?: number;
  assSniperTimer?: number;
  assBladeTimer?: number;
  strikeTimer?: number;
  flareTimer?: number;
  fpvTimer?: number;
  // Engineer timers
  sentryTimer: number;
  thermiteTimer: number;
  // Mortar salvo timer
  salvoRemaining: number;
  salvoTimer: number;
  stunTimer: number;
  stunDuration: number;
  masteryShotCount?: number;
  aimState: 'idle' | 'aiming' | 'ready';
  aimTimer: number;
  noTargetTimer: number;
  motionTorsoY?: number;
  ikState?: HeroIKState;
  hitProxy: THREE.Mesh;
}

interface SentryEntity {
  id: number;
  ownerId: number;
  tier: 3 | 4 | 5;
  x: number;
  z: number;
  angleY: number;
  rig: SentryRig;
  cooldown: number;
  ammo: number;
  reloading: boolean;
  reloadTimer: number;
  reloadDuration: number;
  recoil: number;
  flashTimer: number;
}

interface RepairDroneEntity {
  ownerId: number;
  rig: RepairDroneRig;
  x: number;
  y: number;
  z: number;
  beamLine: THREE.Line;
  healParticleTimer: number;
}

interface ThermiteChargeEntity {
  ownerId: number;
  mesh: THREE.Mesh;
  startX: number;
  startY: number;
  startZ: number;
  targetX: number;
  targetZ: number;
  elapsed: number;
  duration: number;
  poolRadius: number;
  poolDuration: number;
  poolDps: number;
  burnDps: number;
  burnDuration: number;
}

interface FirePoolEntity {
  ownerId: number;
  group: THREE.Group;
  x: number;
  z: number;
  radius: number;
  life: number;
  maxLife: number;
  tickTimer: number;
  particleTimer: number;
  poolDps: number;
  burnDps: number;
  burnDuration: number;
  slowMult?: number;
}

interface MortarShellEntity {
  ownerId: number;
  mesh: THREE.Mesh;
  startX: number;
  startY: number;
  startZ: number;
  targetX: number;
  targetY: number;
  targetZ: number;
  elapsed: number;
  duration: number;
  arcHeight: number;
  damage: number;
  splashRadius: number;
  isMlrs: boolean;
  armorBonusMult: number;
  hitFlying: boolean;
  stunDuration: number;
  firePoolDuration: number;
  firePoolRadius: number;
  firePoolDps: number;
  burnDps: number;
  burnDuration: number;
  slowMult: number;
  revealsHiddenOnHit: boolean;
  homing?: boolean;
  targetEnemyId?: number;
}

interface EnemyEntity {
  id: number;
  type: keyof typeof ENEMY_STATS;
  dist: number;
  lateralOffset: number;
  x: number;
  y: number;
  z: number;
  hp: number;
  maxHp: number;
  speed: number;
  reward: number;
  baseDamage: number;
  hidden: boolean;
  flying: boolean;
  hitRadius: number;
  rig: R6Rig;
  shadowMesh: THREE.Mesh;
  shadowInstanceIdx: number;
  walkPhase: number;
  shootCooldown: number;
  shootRecoil?: number;
  flashTimer: number;
  hitFlashTimer?: number;
  hitFlashApplied?: boolean;
  burnDps: number;
  burnTimer: number;
  burnTickTimer: number;
  burnParticleTimer: number;
  burnOwnerId?: number;
  poisonDps?: number;
  poisonTimer?: number;
  poisonTickTimer?: number;
  poisonParticleTimer?: number;
  poisonOwnerId?: number;
  empCooldown: number;
  revealedTimer: number;
  tagTimer: number;
  tagBonus: number;
  bountyTimer: number;
  bountyBonus: number;
  bountyCrosshair?: THREE.Group;
  stunTimer: number;
  slowTimer: number;
  slowMult: number;
  shredTimer?: number;
  shredAmount?: number;
  shredAllResists?: boolean;
  lane?: 0 | 1 | 2 | 3;
  freezeProgress?: number;
  freezeTimer?: number;
  embeddedBolts?: number;
  boltDamage?: number;
  boltRadius?: number;
  boltOwnerId?: number;
  boltStackPct?: number;
  boltAp?: boolean;
  sonicSticks?: number;
  sonicStickTimer?: number;
  sonicBoomDmg?: number;
  sonicBoomRadius?: number;
  sonicBoomSlowMult?: number;
  sonicBoomSlowDur?: number;
  sonicOwnerId?: number;
  isTraitor?: boolean;
  hitFlinch?: number;
  hitFromYaw?: number;
  lastYaw?: number;
  bankRoll?: number;
  entranceAge?: number;
  skipDeathAnim?: boolean;
  bossVariantLabel?: string;
  bossVariantColorHex?: string;
  bossAbilityNote?: string;
  bossOverdriveFlags?: { p75?: boolean; p50?: boolean; p25?: boolean; stealthDone?: boolean; escortDone?: boolean };
}

interface UnitEntity {
  id: number;
  ownerId: number;
  type: UnitType;
  lane?: number;
  dist: number; // distance from enemy spawn (starts at totalLength and marches down to 0)
  lateralOffset: number;
  x: number;
  y: number;
  z: number;
  angleY: number;
  hp: number;
  maxHp: number;
  speed: number;
  range: number;
  damage: number;
  rig: R6Rig;
  shadowMesh: THREE.Mesh;
  shadowInstanceIdx: number;
  walkPhase: number;
  attackCooldown: number;
  burstRemaining: number;
  burstTimer: number;
  ammo: number;
  maxAmmo: number;
  reloading: boolean;
  reloadTimer: number;
  reloadDuration: number;
  podLocked: boolean;
  recoil: number;
  flashTimer: number;
  leftFlashTimer?: number;
  altArmFlip?: boolean;
  // Railtrooper laser lock-on
  lockTargetId: number | null;
  lockTimer: number;
  laserLine?: THREE.Line;
  stopped: boolean;
  aimState: 'idle' | 'aiming' | 'ready';
  aimTimer: number;
  noTargetTimer: number;
  coaxCooldown?: number;
  category: 'squad' | 'rail' | 'special' | 'tank';
  hiddenDetection?: boolean;
  retreating?: boolean;
  frHealTimer?: number;
  frBoatHealerMode?: boolean;
  frBoatHealAmount?: number;
  frBoatDamageMult?: number;
  frBoatAnchored?: boolean;
  frResponseCar?: boolean;
  frSlot?: number; // parking slot along the road so several First Responders vehicles don't stack
  waterStationX?: number;
  waterStationZ?: number;
  waterPatrolAx?: number;
  waterPatrolAz?: number;
  waterPatrolBx?: number;
  waterPatrolBz?: number;
  waterPatrolDir?: 1 | -1;
  baseTorsoY?: number;
  revivedOnce?: boolean;
  infiniteRangeSwarm?: boolean;
  swarmLife?: number;
  betrayalCheckTimer?: number;
  betrayalRolled?: boolean;
  hitProxy: THREE.Mesh;
  hitFlinch?: number;
  animState?: CrowdAnimState;
  hitFromYaw?: number;
  skipDeathAnim?: boolean;
  collisionRadius?: number;
  spawnRoleTag?: string;
  unitLabel?: string;
}

interface ProjectileEntity {
  mesh: THREE.Mesh;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  speed: number;
  targetEnemyId: number | null;
  targetUnitId: number | null;
  targetTowerId?: number | null;
  targetX: number;
  targetY: number;
  targetZ: number;
  damage: number;
  splashRadius: number;
  ownerTowerId: number;
  isEnemyShot: boolean;
  isRocket: boolean;
  isHoming?: boolean;
  erraticPhase?: number;
  erraticAmp?: number;
  erraticFreq?: number;
  erraticDirX?: number;
  erraticDirZ?: number;
  erraticDriftX?: number;
  erraticDriftZ?: number;
  flyingBonusMult?: number;
  armorBonusMult?: number;
  trailTimer?: number;
  burnDps?: number;
  burnDuration?: number;
  armorPiercing?: boolean;
  revealDuration?: number;
  tagBonus?: number;
  life: number;
  maxLife: number;
}

interface BeamEffect {
  line: THREE.Line;
  life: number;
  maxLife: number;
}

interface EmpWaveEffect {
  mesh: THREE.Mesh;
  life: number;
  maxLife: number;
  maxRadius: number;
  isBlast?: boolean;
}

interface AirstrikeBomb {
  dropAt: number;
  x: number;
  z: number;
  dropped: boolean;
  detonated: boolean;
  mesh?: THREE.Mesh;
  fallY: number;
}

interface AirstrikeRun {
  jet: THREE.Group;
  centerX: number;
  centerZ: number;
  dirX: number;
  dirZ: number;
  elapsed: number;
  duration: number;
  bombs: AirstrikeBomb[];
}

interface JtacStrikeRun {
  ownerId: number;
  kind: 'strike_jet' | 'a10' | 'napalm_light' | 'napalm_heavy' | 'stratofortress';
  jet: THREE.Group;
  centerX: number;
  centerZ: number;
  dirX: number;
  dirZ: number;
  altitude: number;
  elapsed: number;
  duration: number;
  strafeAt: number[];
  strafeDmg: number;
  rocketsAt: number[];
  rocketDmg: number;
  rocketSplash: number;
  napalmAt: number[];
  napalmRadius: number;
  napalmDuration: number;
  napalmPoolDps: number;
  napalmBurnDps: number;
  napalmBurnDuration: number;
  hasFlares: boolean;
  flareRadius: number;
  flareDuration: number;
  flareDropped: boolean;
}

interface IlluminationFlare {
  group: THREE.Group;
  x: number;
  z: number;
  radius: number;
  life: number;
  maxLife: number;
}

interface Particle {
  mesh: THREE.Mesh;
  vx: number;
  vy: number;
  vz: number;
  gravity?: number;
  life: number;
  maxLife: number;
  startScale: number;
  endScale: number;
}

interface FireworkRocket {
  mesh: THREE.Mesh;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  fuse: number;
  color: number;
  trailTimer: number;
}

interface FloatingText {
  x: number;
  y: number;
  z: number;
  text: string;
  color: string;
  life: number;
  maxLife: number;
  scale: number;
}

interface SpawnQueueEntry {
  type: keyof typeof ENEMY_STATS;
  spawnAt: number;
  hpMult: number;
  forcedLat?: number;
}

const _vecA = new THREE.Vector3();
const _vecB = new THREE.Vector3();
const _vecC = new THREE.Vector3();
const _vecD = new THREE.Vector3();
const _upVec = new THREE.Vector3(0, 1, 0);
const _groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);

function detectSoftwareGl(): boolean {
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export interface OrbitalLaserTabletSnapshot {
  mapName: string;
  halfW: number;
  halfD: number;
  roadPoints: Array<{ x: number; z: number }>;
  towers: Array<{ id: number; x: number; z: number; type: string; isSource: boolean }>;
  enemies: Array<{ id: number; x: number; z: number; isBoss: boolean; flying: boolean; hpPct: number }>;
  blastRadius: number;
  ready: boolean;
  cooldown: number;
}

export class VanguardEngine {
  private container: HTMLElement;
  private overlayCanvas: HTMLCanvasElement;
  private overlayCtx: CanvasRenderingContext2D;
  private onSnapshot: (snap: GameSnapshot) => void;
  private onProfileChange?: (profile: PlayerProfile) => void;
  private profile: PlayerProfile = loadProfile();

  private isSoftwareGl: boolean;
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private textures: ProceduralTextures;
  private audio = new GameAudio();
  private builtMap: BuiltMap;

  // Shared particle/projectile geometries
  private bulletGeo = new THREE.SphereGeometry(0.14, 6, 6);
  private rocketGeo = new THREE.CylinderGeometry(0.11, 0.14, 0.62, 6);
  private mortarShellGeo = new THREE.SphereGeometry(0.24, 8, 8);
  private particleGeo = new THREE.BoxGeometry(0.26, 0.26, 0.26);
  private particleMatCache = new Map<number, THREE.MeshBasicMaterial>();
  private bulletMatFriendly = new THREE.MeshBasicMaterial({ color: 0xfde047 });
  private bulletMatEnemy = new THREE.MeshBasicMaterial({ color: 0xf87171 });
  private rocketMat = new THREE.MeshStandardMaterial({ color: 0xc9382e, emissive: 0xff6b00, emissiveIntensity: 0.7 });
  private shadowGeo = new THREE.PlaneGeometry(1, 1);

  // Checkpoint 1: Shared instanced contact-shadow decal system (1 draw call total)
  private shadowInstancedMesh: THREE.InstancedMesh | null = null;
  private shadowInstanceCapacity = 512;
  private shadowInstanceCount = 0;
  private shadowInstanceEntityMap = new Map<object, number>(); // entity -> instance index
  private shadowInstanceFreeList: number[] = [];
  private shadowDummy = new THREE.Object3D();
  private shadowScaleByEntity = new Map<object, number>();

  // Checkpoint 1: [F3] render debug overlay
  private debugOverlay: RenderDebugOverlay | null = null;

  // Camera state (Commander Drone observer with smooth inertia & banking)
  private camTarget = new THREE.Vector3(0, 0, 0);
  private camTargetGoal = new THREE.Vector3(0, 0, 0);
  private camVel = new THREE.Vector3(0, 0, 0);
  private camYaw = 0;
  private camYawGoal = 0;
  private camPitch = 0.76; // radians from horizontal
  private camPitchGoal = 0.76;
  private camDist = 44;
  private camDistGoal = 44;
  private camRoll = 0;
  private camStrafeTilt = 0;
  private keysPressed = new Set<string>();
  private isRightDragging = false;
  private lastDragX = 0;
  private lastDragY = 0;
  private touchActive = false;
  private touchStartX = 0;
  private touchStartY = 0;
  private touchLastX = 0;
  private touchLastY = 0;
  private touchMoved = false;
  private touchPinchDist = 0;

  // 3D Hovering Commander Drone observer + 3rd-Person Avatar mode (default)
  private commanderDrone: CommanderDroneRig;
  private dronePos = new THREE.Vector3(0, 11.5, 0);
  private cameraViewMode: 'third_person' | 'overview' = 'third_person';
  private fieldAvatar!: {
    root: THREE.Group;
    leftLeg: THREE.Group;
    rightLeg: THREE.Group;
    leftArm: THREE.Group;
    rightArm: THREE.Group;
  };
  private fieldAvatarYaw = 0;
  private fieldAvatarWalk = 0;

  // Placement ghost & selection rings
  private ghostGroup = new THREE.Group();
  private ghostMaterial = new THREE.MeshBasicMaterial({ color: 0x22c55e, transparent: true, opacity: 0.45 });
  private ghostRangeRing: THREE.Mesh;
  private ghostContactShadow: THREE.Mesh;
  private selectedRangeRing: THREE.Mesh;
  private radarAuraRing: THREE.Mesh;
  private unitHoverRangeGroup = new THREE.Group();
  private airstrikePreviewGroup = new THREE.Group();
  private airstrikeAngle = 0;
  private hoveredUnitId: number | null = null;
  private hoverWorld = new THREE.Vector3();
  private hasHoverWorld = false;
  private ghostType: TowerType | null = null;
  private ghostValid = false;

  // Entities
  private nextId = 1;
  private towers: TowerEntity[] = [];
  private effectsQuality: EffectsQuality = 'high';
  private deployFx = new DeploymentFx();
  private roleUpgradeAnims = new RoleUpgradeAnimManager();
  private deathFx = new DeathFxManager();
  private upgradeFx = new UpgradeFxManager();
  private particlePool!: ParticlePool;
  private sentries: SentryEntity[] = [];
  private repairDrones: RepairDroneEntity[] = [];
  private thermiteCharges: ThermiteChargeEntity[] = [];
  private firePools: FirePoolEntity[] = [];
  private mortarShells: MortarShellEntity[] = [];
  private enemies: EnemyEntity[] = [];
  private units: UnitEntity[] = [];
  private projectiles: ProjectileEntity[] = [];
  private beams: BeamEffect[] = [];
  private empWaves: EmpWaveEffect[] = [];
  private airstrikes: AirstrikeRun[] = [];
  private jtacStrikes: JtacStrikeRun[] = [];
  private illuminationFlares: IlluminationFlare[] = [];
  private operatorDrones: {
    ownerId: number;
    kind: 'micro' | 'gunship' | 'reaper' | 'thermal' | 'solaris';
    rig: DroneUnitRig;
    x: number;
    y: number;
    z: number;
    orbitAngle: number;
    cooldown: number;
    rocketTimer: number;
    dropTimer: number;
    flashTimer: number;
    ammo: number;
    reloading: boolean;
    reloadTimer: number;
  }[] = [];
  private fpvDrones: {
    ownerId: number;
    rig: DroneUnitRig;
    x: number;
    y: number;
    z: number;
    targetEnemyId: number | null;
    damage: number;
    splashRadius: number;
    speed: number;
    life: number;
  }[] = [];
  private fireworks: FireworkRocket[] = [];
  private fireworkSpawnTimer = 0;
  private particles: Particle[] = [];
  private floatingTexts: FloatingText[] = [];
  private towerHitProxies: THREE.Mesh[] = [];
  private unitHitProxies: THREE.Mesh[] = [];
  private camShake = 0;

  // Game state
  private phase: GamePhase = 'title';
  private lobbyBackdrop: 'map' | 'throne' | 'forge' | 'bounty' | 'command' = 'map';
  private commandLobby: CommandLobbyScene | null = null;
  private commandClock = 0;
  private lobbyInputPaused = false;
  private lobbyPointer: { x: number; y: number; moved: boolean; button: number } | null = null;
  private lobbyPromptCb: ((p: LobbyActivePrompt | null) => void) | null = null;
  private lobbyStationCb: ((id: LobbyStationId) => void) | null = null;
  private lobbyBlueprint: 'cobalt_9' | 'headhunter' | 'vanguard_mech' | 'starbreaker' = 'cobalt_9';
  private activeCampaignNode: CampaignMapNode | null = null;
  private campaignFx: CampaignFx | null = null;
  private campaignRestore: { mesh: THREE.Mesh; material: THREE.Material | THREE.Material[]; clone: THREE.Material }[] = [];
  private campaignSunColor: THREE.Color | null = null;
  private throneRoom: ThroneRoomScene | null = null;
  private forgeFactory: ForgeFactoryScene | null = null;
  private bountyBackdrop: BountyBackdrop | null = null;
  private forgeShowcaseType: 'cobalt_9' | 'headhunter' | 'starbreaker' = 'cobalt_9';
  private throneClock = 0;
  private forgeClock = 0;
  private bountyClock = 0;
  private isProjectMire = false;
  private isHarborLeviathan = false;
  private isStormSurge = false;
  // The Detour Event (Stranded Alien World · 13 Waves · On-Foot Commander · 2 Endings)
  private detourAllowedTowers: TowerType[] = ['ranger', 'gunboat', 'hideout'];
  private isDetour = false;
  private detourOxygen = 100;
  private detourHeat = 38;
  private detourRepairStage = 0;
  private readonly detourMaxRepairStages = 4;
  private readonly detourMaintCost = 80;
  private detourHeatwaveActive = false;
  private detourAwaitingLaunch = false;
  private detourO2DmgTimer = 0;
  private detourHeatDmgTimer = 0;
  private detourSmokeTimer = 0;
  private detourCutsceneActive = false;
  private detourCutsceneElapsed = 0;
  private readonly detourCutsceneDuration = 10.5;
  private detourMeltdownUnlocked = false;
  private detourCommanderRig: R6Rig | null = null;
  private detourCommanderPos = new THREE.Vector3(16, 0, 0);
  private detourCommanderMoveTarget: THREE.Vector3 | null = null;
  private detourCommanderWalkPhase = 0;
  private detourWeaponMode: 'rifle' | 'radio' = 'radio';
  private detourAmmo = 24;
  private readonly detourMaxAmmo = 24;
  private detourReloading = false;
  private detourReloadTimer = 0;
  private detourFireCooldown = 0;
  private detourScrapPickups: { id: number; x: number; z: number; mesh: THREE.Mesh; life: number }[] = [];
  private detourScrapCollected = 0;
  private detourScrapProgress = 0;
  private detourCannonCooldown = 0;
  private detourCannonTarget: 'body' | 'left_wing' | 'right_wing' = 'left_wing';
  private detourCannonHits = 0;
  private detourLeftWingHp = 100;
  private detourRightWingHp = 100;
  private detourMegaBeamActive = false;
  private detourMegaBeamTimer = 0;
  private readonly detourMegaBeamDuration = 5.0;
  private detourMegaBeamMesh: THREE.Mesh | null = null;
  private detourEnding: 'none' | 'good' | 'bad' | 'vaporized' = 'none';
  private detourWave13IntroPlayed = false;
  private detourRampMarker: THREE.Mesh | null = null;
  // Missing Cave Secret Challenge & Void Miner Savior Cutscene
  private voidCaveDiscovered = false;
  private voidCaveActivated = false;
  private voidCaveNear = false;
  private voidCaveChallengeHint = false;
  private voidCaveBreachActive = false;
  private voidCaveBreachCleared = false;
  private voidMinerCutsceneActive = false;
  // Vanguard Mech Manual Pilot Mode (Drone-Docking)
  private mechPilotTowerId: number | null = null;
  private mechPilotState: 'idle' | 'docking' | 'active' | 'undocking' = 'idle';
  private mechPilotDockTimer = 0;
  private mechPilotDroneGroup: THREE.Group | null = null;
  private mechPilotAim = new THREE.Vector3(0, 0, 0);
  private mechPilotFiring = false;
  private mechPilotWalkPhase = 0;
  private mechPilotStepDustTimer = 0;
  private mechPilotCamSavedPos = new THREE.Vector3();
  private mechPilotCamSavedTarget = new THREE.Vector3();
  private mechPilotCamPos = new THREE.Vector3();
  private mechPilotCamLook = new THREE.Vector3();
  // First-person cockpit camera mouse look (independent of chassis heading)
  private mechPilotCamYaw = 0;
  private mechPilotCamPitch = 0;
  private mechPilotEnemyMeshes: THREE.Object3D[] = [];
  private readonly mechPilotTempVecA = new THREE.Vector3();
  private readonly mechPilotTempVecB = new THREE.Vector3();
  private readonly mechPilotMoveScratch = new THREE.Vector2();
  private readonly mechPilotObstaclesScratch: Array<{ x: number; z: number; halfW: number; halfD: number }> = [];
  private readonly mechPilotRay = new THREE.Raycaster();
  private mechAirlifts: Array<{
    towerId: number;
    x: number;
    y: number;
    z: number;
    dirX: number;
    dirZ: number;
    elapsed: number;
    plane: THREE.Group;
    cableL: THREE.Mesh;
    cableR: THREE.Mesh;
    dustRing1: THREE.Mesh;
    dustRing2: THREE.Mesh;
    oldRoot: THREE.Group | null;
    oldDisposed: boolean;
    dropStarted: boolean;
    touchdownFired: boolean;
    cablesDetached: boolean;
    newRoot: THREE.Group;
  }> = [];
  private mechAirliftCableGeo: THREE.CylinderGeometry | null = null;
  private mechAirliftCableMat: THREE.MeshBasicMaterial | null = null;
  private mechAirliftDustGeo: THREE.RingGeometry | null = null;
  private mechAirliftDustMat: THREE.MeshBasicMaterial | null = null;
  private saviorCutsceneActive = false;
  private saviorCutsceneElapsed = 0;
  private readonly saviorCutsceneDuration = 11.8;
  private saviorMinerRig: VoidMinerRig | null = null;
  private saviorPortalRing: THREE.Mesh | null = null;
  private saviorBeam: THREE.Mesh | null = null;
  private saviorAnchor = new THREE.Vector3(0, 0, 0);
  private saviorRewardGranted = false;
  private saviorBaseCamPos = new THREE.Vector3();
  private saviorBaseCamTarget = new THREE.Vector3();
  private isSubmerged = false;
  private floodWarningActive = false;
  private floodWarningTimer = 0;
  private readonly floodWarningDuration = 3.5;
  private floodMesh: THREE.Mesh | null = null;
  private floodCurrentY = -2.2;
  // Golden Gate Bridge Convoy Escort state
  private convoyEscortActive = false;
  private convoyCheckpointIdx = 0;
  private convoyTotalCheckpoints = 3;
  private convoyState: 'driving' | 'repairing' | 'cleared' = 'driving';
  private convoyRepairTimer = 0;
  private convoyRepairDuration = 28;
  private convoyX = -26;
  private static readonly SUPPLY_TRUCK_DECK_RADIUS = 6.2;
  private static readonly SPAWNER_TOWER_TYPES = new Set<TowerType>([
    'hideout',
    'vanguard_assault_squad',
    'scrapyard',
    'strike_team',
    'droid_station',
  ]);
  private baseDefenseLevel = 0;
  private lastMaterialDrop: { id: number; label: string } | null = null;
  private materialDropSeq = 0;
  private mireUsedSniper = false;
  private mireOnlySniper = true;
  private mireBadgeAwarded = false;
  private hemiLight!: THREE.HemisphereLight;
  private sunLight!: THREE.DirectionalLight;
  private rimLight!: THREE.DirectionalLight;
  private mapId: MapId = 'river_crossing';
  private difficulty: DifficultyId = 'easy';
  private isSandbox = false;
  private sandboxAllowTier6 = true;
  private activeChallenge: ChallengeDefinition | null = null;
  private activeNightmareChapter: NightmareChapterDef | null = null;
  private nightmareHarvesterUnlockedNow = false;
  private activeNormalModifiers: string[] = [];
  private matchCreditsEarned = 0;
  private matchXpEarned = 0;
  private matchDamageByType: Partial<Record<TowerType, number>> = {};
  private matchKillsByType: Partial<Record<TowerType, number>> = {};
  private matchInvestedByType: Partial<Record<TowerType, number>> = {};
  private matchDestroyedByType: Partial<Record<TowerType, number>> = {};
  private matchAirstrikeDamage = 0;
  private matchTowersDestroyed = 0;
  private matchTraitorsTurned = 0;
  private matchTraitorsEliminated = 0;
  private wave = 0;
  private waveActive = false;
  private waveCountdown = 3;
  private autoWave = true;
  private autoSkip = false;
  private skipCooldown = 0;
  private skipBonusCounter = 0;
  private lastSkipBonus: { id: number; amount: number } | null = null;
  private waveClock = 0;
  private spawnQueue: SpawnQueueEntry[] = [];
  private droppedWeapons: { group: THREE.Group; materials: THREE.MeshStandardMaterial[]; life: number; maxLife: number }[] = [];
  // Strike Team Mastery III: Controllable AC-130 Gunship Operator Mode
  private ac130Rig!: Ac130Rig;
  private ac130Active = false;
  private ac130OwnerId: number | null = null;
  private ac130SortieRemaining = 0;
  private readonly ac130SortieDuration = 120;
  private ac130Cooldown = 0;
  private readonly ac130CooldownDuration = 45;
  private ac130OrbitAngle = 0;
  private ac130Center = new THREE.Vector3(0, 0, 0);
  private ac130Aim = new THREE.Vector3(0, 0, 0);
  private ac130AimScreenX = 0.5;
  private ac130AimScreenY = 0.5;
  private ac130Weapon: Ac130WeaponId = 'gatling_25';
  private droneTaskingTowerId: number | null = null;
  private jtacTaskingTowerId: number | null = null;
  private patrolTargetingTowerId: number | null = null;
  private placementYaw = 0;
  private runwayWarning: string | null = null;
  private runwayGhost: { group: THREE.Group; setBlocked: (blocked: boolean) => void } | null = null;
  private tabletWaypointRing: THREE.Mesh | null = null;
  private supplyDrops: {
    plane: THREE.Group;
    crate: THREE.Group;
    targetX: number;
    targetZ: number;
    startX: number;
    startZ: number;
    dirX: number;
    dirZ: number;
    elapsed: number;
    duration: number;
    dropped: boolean;
    landed: boolean;
    cash: number;
    buffPct: number;
    healPulse: number;
    repairs: boolean;
    range: number;
  }[] = [];
  private ac130Optic: Ac130OpticMode = 'whot';
  private ac130Firing = false;
  private ac130FireCooldown = 0;
  private ac130FlashTimer = 0;
  private ac130WeaponsState: Record<
    Ac130WeaponId,
    { label: string; ammo: number; maxAmmo: number; reloading: boolean; reloadTimer: number; reloadTime: number; fireCd: number; damage: number; splash: number; ap: boolean; shake: number; color: string; hex: number; width: number }
  > = {
    gatling_25: { label: '25mm Gatling', ammo: 100, maxAmmo: 100, reloading: false, reloadTimer: 0, reloadTime: 2.2, fireCd: 0.08, damage: 28, splash: 2.0, ap: false, shake: 0.14, color: '#fde047', hex: 0xfde047, width: 0.12 },
    bofors_40: { label: '40mm Bofors', ammo: 18, maxAmmo: 18, reloading: false, reloadTimer: 0, reloadTime: 2.8, fireCd: 0.42, damage: 145, splash: 3.8, ap: true, shake: 0.48, color: '#fb923c', hex: 0xf97316, width: 0.24 },
    howitzer_105: { label: '105mm Howitzer', ammo: 4, maxAmmo: 4, reloading: false, reloadTimer: 0, reloadTime: 3.8, fireCd: 1.85, damage: 680, splash: 7.4, ap: true, shake: 1.25, color: '#ef4444', hex: 0xfef08a, width: 0.42 },
  };
  // JTAC Mastery III: Controllable VTOL Gunship state
  private vtolActive = false;
  private vtolOwnerId: number | null = null;
  private vtolRemaining = 0;
  // Fly-in 2s, transition 1s, hover 20s, egress 1.5s
  private readonly vtolDuration = 24.5;
  private readonly vtolCooldownDuration = 40;
  private vtolPos = new THREE.Vector3(0, 12, 0);
  private vtolGunCd = 0;
  private vtolRocketCd = 0;
  private vtolRig: VtolRig | null = null;
  private vtolElapsed = 0;
  private vtolHover = new THREE.Vector3();
  private vtolHeading = new THREE.Vector3(1, 0, 0);
  private vtolBurst = 0;
  private vtolBombsDropped = 0;
  private vtolBombs: { mesh: THREE.Mesh; from: THREE.Vector3; to: THREE.Vector3; t: number }[] = [];
  // First-person gunner seat (AC-130 or VTOL)
  private gunnerView: 'ac130' | 'vtol' | null = null;
  private gunnerAim = new THREE.Vector3();
  private gunnerFiring = false;
  private gunnerLast: { x: number; y: number } | null = null;
  private gunnerBaseFov = 0;
  private cash = 750;
  private cashFraction = 0;
  private baseHp = 200;
  private maxBaseHp = 200;
  private baseOverheal = 0;
  private speed: 1 | 2 = 1;
  private paused = false;
  private selectedBuild: TowerType | null = null;
  private selectedTowerId: number | null = null;
  private totalKills = 0;
  private elapsedTime = 0;
  private simTime = 0;
  private airstrikeCharges = 1;
  private airstrikeTargeting = false;
  private airstrikeBonusEarned = 0;
  private readonly airstrikeRechargeWaves = 5;
  private readonly airstrikeUnusedBonus = 60;

  // Loop & throttling
  private frameId = 0;
  private bgWorker: Worker | null = null;
  private bgWorkerUrl: string | null = null;
  private bgFallbackTimer = 0;
  private isBgMode = false;
  private disposed = false;
  private lastFrameMs = 0;
  private lastSnapshotMs = 0;
  private lastHoverCastMs = 0;
  private raycaster = new THREE.Raycaster();
  private ndc = new THREE.Vector2();
  private waveBanner = '';
  private commsSeq = 0;
  private latestCommsEvent: RadioCommsEvent | null = null;
  private wave1CommsPlayed = false;
  private hiddenCommsPlayed = false;
  private hiddenCommsVariant = 0;
  private bossCommsPlayed = false;
  private lowHpCommsPlayed = false;
  private lastNukeCommsMs = 0;

  constructor(
    container: HTMLElement,
    onSnapshot: (snap: GameSnapshot) => void,
    onProfileChange?: (profile: PlayerProfile) => void
  ) {
    this.container = container;
    this.onSnapshot = onSnapshot;
    this.onProfileChange = onProfileChange;
    this.isSoftwareGl = detectSoftwareGl();
    this.effectsQuality = loadEffectsQuality(this.isSoftwareGl);
    if (isAdminName(this.profile.name)) {
      const nodeKeys = Object.values(CAMPAIGN_OPERATIONS).flatMap((op) => op.nodes.map((n) => n.key));
      applyAdminUnlockAll(this.profile, nodeKeys);
      this.sandboxAllowTier6 = true;
    }
    this.audio.setRadioCommsEnabled(this.profile.radioCommsEnabled !== false);

    // Rotate rocket geometry so +Z is nose
    this.rocketGeo.rotateX(Math.PI / 2);
    this.shadowGeo.rotateX(-Math.PI / 2);

    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl,
      powerPreference: 'high-performance',
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;
    this.renderer.setPixelRatio(this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = !this.isSoftwareGl && this.effectsQuality === 'high';
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.setSize(container.clientWidth, container.clientHeight);
    this.renderer.domElement.style.touchAction = 'none';
    container.appendChild(this.renderer.domElement);

    // 2D Overlay canvas for crisp HP bars, reload bars, floating damage numbers
    this.overlayCanvas = document.createElement('canvas');
    this.overlayCanvas.style.position = 'absolute';
    this.overlayCanvas.style.inset = '0';
    this.overlayCanvas.style.pointerEvents = 'none';
    this.overlayCanvas.width = container.clientWidth;
    this.overlayCanvas.height = container.clientHeight;
    container.appendChild(this.overlayCanvas);
    this.overlayCtx = this.overlayCanvas.getContext('2d')!;

    this.scene = new THREE.Scene();
    this.particlePool = new ParticlePool(this.scene, this.particleGeo, 260);
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();

    this.camera = new THREE.PerspectiveCamera(45, Math.max(1, container.clientWidth) / Math.max(1, container.clientHeight), 0.5, 220);

    // Checkpoint 1: Warm sun / cool shadow lighting & atmospheric haze
    const hemi = new THREE.HemisphereLight(0x7c93a8, 0x3a3f45, 0.85);
    hemi.position.set(0, 60, 0);
    this.scene.add(hemi);
    this.hemiLight = hemi;

    const sun = new THREE.DirectionalLight(0xfff0d6, 1.8);
    sun.position.set(28, 46, 26);
    sun.castShadow = !this.isSoftwareGl && this.effectsQuality === 'high';
    sun.shadow.mapSize.width = 2048;
    sun.shadow.mapSize.height = 2048;
    sun.shadow.camera.near = 10;
    sun.shadow.camera.far = 115;
    const d = 38;
    sun.shadow.camera.left = -d;
    sun.shadow.camera.right = d;
    sun.shadow.camera.top = d;
    sun.shadow.camera.bottom = -d;
    sun.shadow.bias = -0.0005;
    sun.shadow.normalBias = 0.04;
    this.scene.add(sun);
    this.sunLight = sun;

    const rim = new THREE.DirectionalLight(0x93c5fd, 0.55);
    rim.position.set(-28, 22, -26);
    this.scene.add(rim);
    this.rimLight = rim;

    // Checkpoint 1: Horizon fog matching the cool slate palette
    this.scene.fog = new THREE.FogExp2(0x7c8790, 0.0085);

    this.textures = createProceduralTextures(this.renderer);

    // Checkpoint 2: Shared instanced contact-shadow decal (Y = 0.02, opacity 0.24, wider falloff, 1 draw call)
    const shadowMat = new THREE.MeshBasicMaterial({
      map: this.textures.contactShadow,
      transparent: true,
      depthWrite: false,
      opacity: 0.24,
    });
    this.shadowInstancedMesh = new THREE.InstancedMesh(this.shadowGeo, shadowMat, this.shadowInstanceCapacity);
    this.shadowInstancedMesh.rotation.set(0, 0, 0);
    this.shadowInstancedMesh.position.set(0, 0, 0);
    this.shadowInstancedMesh.count = 0;
    this.shadowInstancedMesh.frustumCulled = false;
    this.shadowInstancedMesh.name = 'contact_shadow_instanced';
    this.scene.add(this.shadowInstancedMesh);

    // Checkpoint 1: [F3] render debug overlay
    this.debugOverlay = new RenderDebugOverlay(this.renderer, this.container);

    // Ghost & Range rings
    this.ghostGroup.visible = false;
    this.scene.add(this.ghostGroup);

    const ringGeo = new THREE.RingGeometry(0.95, 1.0, 48);
    ringGeo.rotateX(-Math.PI / 2);
    this.ghostRangeRing = new THREE.Mesh(
      ringGeo,
      new THREE.MeshBasicMaterial({ color: 0x22c55e, transparent: true, opacity: 0.48, side: THREE.DoubleSide, depthWrite: false })
    );
    this.ghostRangeRing.position.y = 0.16;
    this.ghostRangeRing.visible = false;
    this.scene.add(this.ghostRangeRing);

    this.ghostContactShadow = new THREE.Mesh(
      this.shadowGeo,
      new THREE.MeshBasicMaterial({
        map: this.textures.contactShadow,
        transparent: true,
        opacity: 0.34,
        depthWrite: false,
      })
    );
    this.ghostContactShadow.visible = false;
    this.scene.add(this.ghostContactShadow);

    this.selectedRangeRing = new THREE.Mesh(
      ringGeo.clone(),
      new THREE.MeshBasicMaterial({ color: 0xfbbf24, transparent: true, opacity: 0.52, side: THREE.DoubleSide, depthWrite: false })
    );
    this.selectedRangeRing.position.y = 0.16;
    this.selectedRangeRing.visible = false;
    this.scene.add(this.selectedRangeRing);

    this.radarAuraRing = new THREE.Mesh(
      ringGeo.clone(),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.45, side: THREE.DoubleSide, depthWrite: false })
    );
    this.radarAuraRing.position.y = 0.18;
    this.radarAuraRing.visible = false;
    this.scene.add(this.radarAuraRing);

    // Translucent 3D hover range ring + faint disc for spawned path units
    const unitRing = new THREE.Mesh(
      ringGeo.clone(),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.62, side: THREE.DoubleSide, depthWrite: false })
    );
    const unitFillGeo = new THREE.CircleGeometry(0.95, 48);
    unitFillGeo.rotateX(-Math.PI / 2);
    const unitFill = new THREE.Mesh(
      unitFillGeo,
      new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.12, side: THREE.DoubleSide, depthWrite: false })
    );
    this.unitHoverRangeGroup.add(unitFill, unitRing);
    this.unitHoverRangeGroup.position.y = 0.17;
    this.unitHoverRangeGroup.visible = false;
    this.scene.add(this.unitHoverRangeGroup);

    // Tactical Commander Airstrike carpet-bombing targeting preview
    const strikeStrip = new THREE.Mesh(
      new THREE.PlaneGeometry(5.8, 16.4),
      new THREE.MeshBasicMaterial({ color: 0xf97316, transparent: true, opacity: 0.18, side: THREE.DoubleSide, depthWrite: false })
    );
    strikeStrip.rotation.x = -Math.PI / 2;
    const strikeBorder = new THREE.LineLoop(
      new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(-2.9, 0.02, -8.2),
        new THREE.Vector3(2.9, 0.02, -8.2),
        new THREE.Vector3(2.9, 0.02, 8.2),
        new THREE.Vector3(-2.9, 0.02, 8.2),
      ]),
      new THREE.LineBasicMaterial({ color: 0xf97316, transparent: true, opacity: 0.9 })
    );
    const dotGeo = new THREE.RingGeometry(0.55, 0.78, 20);
    dotGeo.rotateX(-Math.PI / 2);
    const dotMat = new THREE.MeshBasicMaterial({ color: 0xef4444, transparent: true, opacity: 0.75, side: THREE.DoubleSide, depthWrite: false });
    this.airstrikePreviewGroup.add(strikeStrip, strikeBorder);
    for (let i = -3; i <= 3; i++) {
      const m = new THREE.Mesh(dotGeo, dotMat);
      m.position.set(0, 0.03, i * 2.15);
      this.airstrikePreviewGroup.add(m);
    }
    this.airstrikePreviewGroup.position.y = 0.22;
    this.airstrikePreviewGroup.visible = false;
    this.scene.add(this.airstrikePreviewGroup);

    // 3D Commander Drone observer model
    this.commanderDrone = createCommanderDroneModel();
    this.commanderDrone.rootPivot.position.copy(this.dronePos);
    this.commanderDrone.scanRing.position.set(0, 0.18, 0);
    this.scene.add(this.commanderDrone.rootPivot);
    this.scene.add(this.commanderDrone.scanRing);

    // 3rd-Person Grounded Commander Avatar (acts as the player's drone in default 3rd-person view)
    {
      const root = new THREE.Group();
      root.name = 'field_commander_avatar';
      const suitMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.72, metalness: 0.15 });
      const vestMat = new THREE.MeshStandardMaterial({ color: 0x0b5ed7, roughness: 0.52, metalness: 0.28 });
      const skinMat = new THREE.MeshStandardMaterial({ color: 0xd9ae89, roughness: 0.72 });
      const bootMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.8 });
      const visorMat = new THREE.MeshStandardMaterial({ color: 0xfbbf24, emissive: 0xd97706, emissiveIntensity: 0.9, roughness: 0.2 });

      const makeLimb = (w: number, h: number, d: number, x: number, y: number, mat: THREE.Material) => {
        const g = new THREE.Group();
        g.position.set(x, y, 0);
        const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
        m.position.y = -h / 2;
        m.castShadow = true;
        g.add(m);
        return g;
      };
      const leftLeg = makeLimb(0.28, 0.82, 0.3, -0.17, 0.84, suitMat);
      const rightLeg = makeLimb(0.28, 0.82, 0.3, 0.17, 0.84, suitMat);
      const torso = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.78, 0.38), vestMat);
      torso.position.y = 1.24;
      torso.castShadow = true;
      const pack = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.54, 0.24), bootMat);
      pack.position.set(0, 1.26, -0.28);
      const leftArm = makeLimb(0.22, 0.68, 0.24, -0.45, 1.56, suitMat);
      const rightArm = makeLimb(0.22, 0.68, 0.24, 0.45, 1.56, suitMat);
      const head = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.42, 0.42), skinMat);
      head.position.y = 1.88;
      head.castShadow = true;
      const helmet = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.26, 0.48), bootMat);
      helmet.position.set(0, 2.02, -0.02);
      const visor = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.11, 0.06), visorMat);
      visor.position.set(0, 1.88, 0.22);
      const shadowDisc = new THREE.Mesh(
        new THREE.CircleGeometry(0.68, 20),
        new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.38, depthWrite: false })
      );
      shadowDisc.rotation.x = -Math.PI / 2;
      shadowDisc.position.y = 0.04;
      root.add(leftLeg, rightLeg, torso, pack, leftArm, rightArm, head, helmet, visor, shadowDisc);
      root.scale.setScalar(1.22);
      root.visible = false;
      this.scene.add(root);
      this.fieldAvatar = { root, leftLeg, rightLeg, leftArm, rightArm };
    }

    // 3D AC-130 Gunship model (Strike Team Mastery III Passive)
    this.ac130Rig = createAc130Model();
    this.ac130Rig.rootPivot.visible = false;
    this.scene.add(this.ac130Rig.rootPivot);

    // Load initial map
    this.builtMap = buildMap(MAP_DEFINITIONS[this.mapId], this.textures);
    this.applyMapAtmosphere();
    this.scene.add(this.builtMap.group);
    this.resetCamera();

    if (!this.isSoftwareGl) {
      this.renderer.compile(this.scene, this.camera);
    }

    this.bindEvents();
    this.emitSnapshot(true);
    this.lastFrameMs = performance.now();
    this.scheduleNextFrame();
  }

  // ------------------------------------------------------------------
  // Checkpoint 1: Instanced contact-shadow management (1 draw call total)
  // ------------------------------------------------------------------

  private allocateShadowInstance(entity: object, scale: number): number {
    let idx: number;
    if (this.shadowInstanceFreeList.length > 0) {
      idx = this.shadowInstanceFreeList.pop()!;
    } else {
      idx = this.shadowInstanceCount;
      this.shadowInstanceCount += 1;
    }
    this.shadowInstanceEntityMap.set(entity, idx);
    this.shadowScaleByEntity.set(entity, scale);
    return idx;
  }

  private releaseShadowInstance(entity: object): void {
    const idx = this.shadowInstanceEntityMap.get(entity);
    if (idx === undefined) return;
    if (this.shadowInstancedMesh) {
      this.shadowDummy.position.set(0, -100, 0);
      this.shadowDummy.scale.setScalar(0);
      this.shadowDummy.rotation.set(0, 0, 0);
      this.shadowDummy.updateMatrix();
      this.shadowInstancedMesh.setMatrixAt(idx, this.shadowDummy.matrix);
    }
    this.shadowInstanceEntityMap.delete(entity);
    this.shadowScaleByEntity.delete(entity);
    this.shadowInstanceFreeList.push(idx);
  }

  private updateShadowInstanceMatrix(entity: object, x: number, z: number, y = 0): void {
    const mesh = this.shadowInstancedMesh;
    if (!mesh) return;
    const idx = this.shadowInstanceEntityMap.get(entity);
    if (idx === undefined) return;
    const scale = this.shadowScaleByEntity.get(entity) ?? 1;
    this.shadowDummy.position.set(x, y + 0.025, z);
    this.shadowDummy.scale.setScalar(scale);
    this.shadowDummy.rotation.set(0, 0, 0);
    this.shadowDummy.updateMatrix();
    mesh.setMatrixAt(idx, this.shadowDummy.matrix);
  }

  private updateAllShadowInstances(): void {
    const mesh = this.shadowInstancedMesh;
    if (!mesh) return;
    // Update towers (anchored to exact cliffTopY or live upgrade-anim position)
    for (const t of this.towers) {
      if (t.hp <= 0) continue;
      const animPos = this.roleUpgradeAnims.getLiveShadowPos(t.id);
      if (animPos) {
        this.updateShadowInstanceMatrix(t.group, animPos.x, animPos.z, animPos.y);
      } else {
        this.updateShadowInstanceMatrix(t.group, t.x, t.z, t.y);
      }
    }
    // Update units
    for (const u of this.units) {
      if (u.hp <= 0) continue;
      this.updateShadowInstanceMatrix(u.rig.rootPivot, u.x, u.z, u.y ?? 0);
    }
    // Update enemies
    for (const e of this.enemies) {
      if (e.hp <= 0) continue;
      this.updateShadowInstanceMatrix(e.rig.rootPivot, e.x, e.z, e.y ?? 0);
    }
    mesh.count = this.shadowInstanceCount;
    mesh.instanceMatrix.needsUpdate = true;
  }

  private applyMapAtmosphere() {
    const def = MAP_DEFINITIONS[this.mapId];
    this.scene.background = new THREE.Color(def.skyColor);
    this.scene.fog = new THREE.FogExp2(def.fogColor, def.fogDensity);
  }

  private resetCamera() {
    const def = MAP_DEFINITIONS[this.mapId];
    this.camTarget.set(def.cameraTarget.x, 0, def.cameraTarget.z);
    this.camTargetGoal.copy(this.camTarget);
    this.camYaw = 0;
    this.camYawGoal = 0;
    const is3p = this.cameraViewMode === 'third_person';
    this.camPitch = is3p ? 0.42 : 0.78;
    this.camPitchGoal = this.camPitch;
    this.camDist = is3p ? 18.5 : def.cameraDistance;
    this.camDistGoal = this.camDist;
    this.updateCameraTransform(1);
  }

  public toggleCameraViewMode() {
    if (this.phase !== 'playing') return;
    this.cameraViewMode = this.cameraViewMode === 'third_person' ? 'overview' : 'third_person';
    const def = MAP_DEFINITIONS[this.mapId];
    if (this.cameraViewMode === 'third_person') {
      this.camPitchGoal = 0.42;
      this.camDistGoal = 18.5;
    } else {
      this.camPitchGoal = 0.78;
      this.camDistGoal = def.cameraDistance;
    }
    this.audio.playUiClick?.();
    this.emitSnapshot(true);
  }

  private bindEvents() {
    window.addEventListener('resize', this.handleResize);
    window.addEventListener('keydown', this.handleKeyDown);
    window.addEventListener('keyup', this.handleKeyUp);
    const dom = this.renderer.domElement;
    dom.addEventListener('pointermove', this.handlePointerMove);
    dom.addEventListener('pointerdown', this.handlePointerDown);
    window.addEventListener('pointerup', this.handlePointerUp);
    dom.addEventListener('wheel', this.handleWheel, { passive: false });
    dom.addEventListener('touchstart', this.handleTouchStart, { passive: true });
    dom.addEventListener('touchmove', this.handleTouchMove, { passive: false });
    dom.addEventListener('touchend', this.handleTouchEnd, { passive: true });
    dom.addEventListener('touchcancel', this.handleTouchEnd, { passive: true });
    dom.addEventListener('contextmenu', this.handleContextMenu);
    dom.addEventListener('webglcontextlost', this.handleContextLost);
    document.addEventListener('visibilitychange', this.handleVisibilityChange);
  }

  private handleVisibilityChange = () => {
    if (this.disposed) return;
    if (document.hidden) {
      this.keysPressed.clear();
      this.ac130Firing = false;
      this.enterBackgroundLoop();
    } else {
      this.exitBackgroundLoop();
      if (this.phase === 'playing' || this.saviorCutsceneActive || this.detourCutsceneActive) {
        this.tick(false, true);
      } else {
        this.lastFrameMs = performance.now();
        this.scheduleNextFrame();
      }
    }
  };

  private ensureBgWorker() {
    if (this.bgWorker || typeof Worker === 'undefined') return;
    try {
      const code = `
        let timer = null;
        self.onmessage = (e) => {
          if (e.data === 'start') {
            if (timer === null) {
              timer = setInterval(() => self.postMessage('tick'), 33);
            }
          } else if (e.data === 'stop') {
            if (timer !== null) {
              clearInterval(timer);
              timer = null;
            }
          }
        };
      `;
      const blob = new Blob([code], { type: 'application/javascript' });
      this.bgWorkerUrl = URL.createObjectURL(blob);
      const worker = new Worker(this.bgWorkerUrl);
      worker.onmessage = () => {
        if (this.disposed || !document.hidden) return;
        this.tick(true);
      };
      this.bgWorker = worker;
    } catch {
      this.bgWorker = null;
    }
  }

  private externalRenderSuspended = false;

  public setExternalRenderSuspended(suspended: boolean) {
    if (this.externalRenderSuspended === suspended) return;
    this.externalRenderSuspended = suspended;
    if (suspended) {
      cancelAnimationFrame(this.frameId);
      clearTimeout(this.frameId);
      this.frameId = 0;
      this.audio.setVtolHum(0);
    } else if (!this.disposed) {
      this.lastFrameMs = performance.now();
      this.handleResize();
      this.tick();
    }
  }

  public setConvoyEngine(level: number) {
    this.audio.setConvoyEngine(level);
  }

  public playHeadSlap() {
    this.audio.playHeadSlap();
  }

  public playIdroidBoot() {
    this.audio.playIdroidBoot();
  }

  public playPaperUnfold() {
    this.audio.playPaperUnfold();
  }

  public syncLobbyDamageState(preferredDiff?: DifficultyId) {
    if (!this.commandLobby) return;
    const diff = preferredDiff ?? this.difficulty;
    if (diff === 'nightmare') {
      this.commandLobby.setDamageState('nightmare');
    } else if (diff === 'elite' || diff === 'expert' || (this.profile?.stats?.eliteVictories ?? 0) > 0) {
      this.commandLobby.setDamageState('elite');
    } else {
      this.commandLobby.setDamageState('normal');
    }
  }

  private enterBackgroundLoop() {
    if (this.isBgMode) return;
    this.isBgMode = true;
    cancelAnimationFrame(this.frameId);
    clearTimeout(this.frameId);
    this.frameId = 0;

    this.ensureBgWorker();
    if (this.bgWorker) {
      this.bgWorker.postMessage('start');
    } else if (!this.bgFallbackTimer) {
      this.bgFallbackTimer = window.setInterval(() => {
        if (this.disposed || !document.hidden) return;
        this.tick(true);
      }, 50);
    }
  }

  private exitBackgroundLoop() {
    if (!this.isBgMode) return;
    this.isBgMode = false;
    if (this.bgWorker) {
      this.bgWorker.postMessage('stop');
    }
    if (this.bgFallbackTimer) {
      clearInterval(this.bgFallbackTimer);
      this.bgFallbackTimer = 0;
    }
    cancelAnimationFrame(this.frameId);
    clearTimeout(this.frameId);
    this.frameId = 0;
  }

  private handleContextLost = (e: Event) => {
    e.preventDefault();
  };

  private handleContextMenu = (e: MouseEvent) => {
    e.preventDefault();
  };

  private handleResize = () => {
    const w = Math.max(1, this.container.clientWidth);
    const h = Math.max(1, this.container.clientHeight);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
    this.overlayCanvas.width = w;
    this.overlayCanvas.height = h;
  };

  private handleKeyDown = (e: KeyboardEvent) => {
    const target = e.target as HTMLElement | null;
    if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)) {
      return;
    }
    this.keysPressed.add(e.code);
    if (e.code === 'Backspace') {
      if (this.mechPilotTowerId !== null && this.mechPilotState !== 'undocking') {
        e.preventDefault();
        this.exitMechPilotMode();
        return;
      }
    }
    if (e.code === 'Escape') {
      if (this.gunnerView === 'vtol') {
        this.setGunnerView(null);
        return;
      }
      if (this.ac130Active) {
        this.exitAc130Mode(true);
        return;
      }
      this.setSelectedBuild(null);
      this.airstrikeTargeting = false;
      this.airstrikePreviewGroup.visible = false;
      this.selectedTowerId = null;
      this.updateSelectedRing();
      this.emitSnapshot(true);
      return;
    }
    if (this.phase !== 'playing') return;

    if (this.mechPilotTowerId !== null && this.mechPilotState === 'active') {
      if (e.code === 'KeyP') {
        this.togglePause();
      } else if (e.code === 'KeyF') {
        this.fireMechRocketSalvo();
      }
      return;
    }

    if (e.code === 'KeyV') {
      if (this.ac130Active || this.vtolActive) {
        this.cycleGunnerView();
        return;
      }
      if (this.phase === 'playing') {
        this.toggleCameraViewMode();
        return;
      }
    }
    if (this.gunnerView === 'vtol') {
      if (e.code === 'Space') {
        e.preventDefault();
        this.fireVtolMissile();
      } else if (e.code === 'KeyP') {
        this.togglePause();
      }
      return;
    }

    if (this.ac130Active) {
      if (e.code === 'Digit1') {
        this.setAc130Weapon('gatling_25');
      } else if (e.code === 'Digit2') {
        this.setAc130Weapon('bofors_40');
      } else if (e.code === 'Digit3') {
        this.setAc130Weapon('howitzer_105');
      } else if (e.code === 'KeyT') {
        this.cycleAc130Optic();
      } else if (e.code === 'KeyP') {
        this.togglePause();
      }
      return;
    }

    if (this.saviorCutsceneActive) {
      if (e.code === 'Space' || e.code === 'Enter' || e.code === 'Escape') {
        this.skipSaviorCutscene();
      }
      return;
    }

    if (this.detourCutsceneActive) {
      if (e.code === 'Space' || e.code === 'Enter' || e.code === 'Escape') {
        this.skipDetourCutscene();
      }
      return;
    }

    if (e.code === 'KeyF' && this.voidCaveNear && !this.voidCaveActivated && this.isVoidCaveRevealed()) {
      this.interactWithMissingCave();
      return;
    }

    if (e.code === 'KeyF' && this.selectedTowerId !== null) {
      const sel = this.towers.find((tw) => tw.id === this.selectedTowerId);
      if (sel && sel.type === 'leviathan' && getLeviathanStats(sel.topTier, sel.bottomTier).tidalJudgementUnlocked) {
        this.triggerLeviathanTidalJudgement(sel.id);
        return;
      }
    }

    // Detour on-foot Commander controls: [1] Combat Rifle, [2] Tactical Field Radio, [E] Fire Dropship Cannon when ready
    if (this.isDetour && this.phase === 'playing' && !this.detourCutsceneActive) {
      if (e.code === 'Digit1' && !this.selectedTowerId && !this.selectedBuild) {
        if (this.detourWeaponMode !== 'rifle') {
          this.setDetourWeaponMode('rifle');
          return;
        }
      } else if (e.code === 'Digit2' && !this.selectedTowerId && !this.selectedBuild) {
        if (this.detourWeaponMode !== 'radio') {
          this.setDetourWeaponMode('radio');
          return;
        }
      } else if (e.code === 'KeyE' && this.detourRepairStage >= this.detourMaxRepairStages && this.wave >= 13 && !this.detourMegaBeamActive) {
        this.fireDetourCannon();
        return;
      } else if (e.code === 'KeyR' && this.detourWeaponMode === 'rifle' && !this.selectedTowerId) {
        this.startDetourReload();
        return;
      }
    }

    // Core hotkeys: 1–5 (fixed equipped loadout slots), 6–7 empty, Q (cancel/deselect), E/R, X, Tab, Space.
    const digitMatch = /^Digit([1-5])$/.exec(e.code);
    if (digitMatch) {
      if (this.isDetour && this.detourWeaponMode === 'rifle') return;
      const slotIdx = parseInt(digitMatch[1], 10) - 1;
      const equipped = this.profile.equippedTowers;
      const towerType = equipped[slotIdx];
      if (towerType) {
        this.airstrikeTargeting = false;
        this.airstrikePreviewGroup.visible = false;
        this.droneTaskingTowerId = null;
        this.jtacTaskingTowerId = null;
        this.patrolTargetingTowerId = null;
        this.setSelectedBuild(this.selectedBuild === towerType ? null : towerType);
        return;
      }
    }

    if (/^Digit(6|7)$/.test(e.code)) {
      return;
    }

    if (e.code === 'KeyQ' || e.code === 'Escape') {
      this.droneTaskingTowerId = null;
      this.jtacTaskingTowerId = null;
      this.patrolTargetingTowerId = null;
      this.airstrikeTargeting = false;
      this.airstrikePreviewGroup.visible = false;
      this.setSelectedBuild(null);
      if (this.tabletWaypointRing) this.tabletWaypointRing.visible = false;
      return;
    }

    if (e.code === 'KeyR' && this.selectedBuild && isAviationTowerType(this.selectedBuild)) {
      e.preventDefault();
      this.placementYaw = (this.placementYaw + Math.PI / 4) % (Math.PI * 2);
      this.updateGhost();
      this.emitSnapshot(true);
      return;
    }

    if (e.code === 'KeyG' && this.selectedTowerId !== null) {
      const sel = this.towers.find((tw) => tw.id === this.selectedTowerId);
      if (sel && isAviationTowerType(sel.type)) {
        e.preventDefault();
        this.startPatrolTargeting(sel.id);
        return;
      }
    }

    if (e.code === 'Tab' && this.selectedTowerId !== null) {
      e.preventDefault();
      const sel = this.towers.find((tw) => tw.id === this.selectedTowerId);
      if (sel) {
        const order: TargetPriority[] = ['first', 'strongest', 'closest'];
        const next = order[(order.indexOf(sel.priority) + 1) % order.length];
        this.setTowerPriority(sel.id, next);
      }
      return;
    }

    if (e.code === 'KeyE' && this.selectedTowerId !== null) {
      const sel = this.towers.find((tw) => tw.id === this.selectedTowerId);
      const activePath: 'top' | 'bottom' =
        sel && LEVEL2_BRANCH_TOWERS.has(sel.type) && sel.bottomTier >= 3 ? 'bottom' : 'top';
      if (e.ctrlKey || e.metaKey) {
        e.preventDefault();
        if (!this.paused) this.autoMaxUpgradeTower(this.selectedTowerId, activePath);
      } else if (!this.paused) {
        this.upgradeTower(this.selectedTowerId, activePath);
      }
    } else if (e.code === 'KeyR' && this.selectedTowerId !== null) {
      const sel = this.towers.find((tw) => tw.id === this.selectedTowerId);
      if (sel && !isOnePathTower(sel.type)) {
        if (e.ctrlKey || e.metaKey) {
          e.preventDefault();
          if (!this.paused) this.autoMaxUpgradeTower(this.selectedTowerId, 'bottom');
        } else if (!this.paused) {
          this.upgradeTower(this.selectedTowerId, 'bottom');
        }
      }
    } else if (e.code === 'KeyX' && this.selectedTowerId !== null) {
      if (!this.paused) this.sellTower(this.selectedTowerId);
    } else if (e.code === 'Space') {
      e.preventDefault();
      this.togglePause();
    }
  };

  private handleKeyUp = (e: KeyboardEvent) => {
    this.keysPressed.delete(e.code);
  };

  private handleWheel = (e: WheelEvent) => {
    e.preventDefault();
    if (this.isCommandLobbyActive()) {
      if (!this.lobbyInputPaused) this.commandLobby?.addCameraZoom(e.deltaY * 0.01);
      return;
    }
    this.camDistGoal = THREE.MathUtils.clamp(this.camDistGoal + e.deltaY * 0.03, 9, 72);
  };

  private handleTouchStart = (e: TouchEvent) => {
    if (this.phase !== 'playing' || this.ac130Active || this.saviorCutsceneActive || this.detourCutsceneActive) return;
    if (e.touches.length === 1) {
      const t = e.touches[0];
      this.touchActive = true;
      this.touchMoved = false;
      this.touchStartX = t.clientX;
      this.touchStartY = t.clientY;
      this.touchLastX = t.clientX;
      this.touchLastY = t.clientY;
      this.touchPinchDist = 0;
    } else if (e.touches.length >= 2) {
      this.touchActive = false;
      this.touchMoved = true;
      const a = e.touches[0];
      const b = e.touches[1];
      this.touchPinchDist = Math.hypot(b.clientX - a.clientX, b.clientY - a.clientY);
    }
  };

  private handleTouchMove = (e: TouchEvent) => {
    if (this.phase !== 'playing' || this.ac130Active || this.saviorCutsceneActive || this.detourCutsceneActive) return;
    if (e.touches.length >= 2) {
      e.preventDefault();
      const a = e.touches[0];
      const b = e.touches[1];
      const dist = Math.hypot(b.clientX - a.clientX, b.clientY - a.clientY);
      if (this.touchPinchDist > 0 && dist > 0) {
        const delta = this.touchPinchDist - dist;
        this.camDistGoal = THREE.MathUtils.clamp(this.camDistGoal + delta * 0.11, 18, 72);
      }
      this.touchPinchDist = dist;
      this.touchMoved = true;
      return;
    }
    if (!this.touchActive || e.touches.length !== 1 || this.selectedBuild || this.airstrikeTargeting) return;
    const t = e.touches[0];
    if (!this.touchMoved && Math.hypot(t.clientX - this.touchStartX, t.clientY - this.touchStartY) < 8) {
      return;
    }
    this.touchMoved = true;
    e.preventDefault();
    const dx = t.clientX - this.touchLastX;
    const dy = t.clientY - this.touchLastY;
    this.touchLastX = t.clientX;
    this.touchLastY = t.clientY;
    const panScale = this.camDist * 0.00145;
    const sinY = Math.sin(this.camYaw);
    const cosY = Math.cos(this.camYaw);
    const moveX = -dx * panScale;
    const moveZ = -dy * panScale;
    const minCamX = this.mapId === 'military_base' ? -31 : -26;
    const maxCamX = this.mapId === 'military_base' ? 32 : 26;
    const minCamZ = this.mapId === 'military_base' ? -27 : -18;
    const maxCamZ = this.mapId === 'military_base' ? 23 : 18;
    this.camTargetGoal.x = THREE.MathUtils.clamp(this.camTargetGoal.x + moveX * cosY + moveZ * sinY, minCamX, maxCamX);
    this.camTargetGoal.z = THREE.MathUtils.clamp(this.camTargetGoal.z - moveX * sinY + moveZ * cosY, minCamZ, maxCamZ);
  };

  private handleTouchEnd = (e: TouchEvent) => {
    if (e.touches.length === 0) {
      this.touchActive = false;
      this.touchPinchDist = 0;
    } else if (e.touches.length === 1) {
      this.touchPinchDist = 0;
      const t = e.touches[0];
      this.touchLastX = t.clientX;
      this.touchLastY = t.clientY;
      this.touchActive = true;
      this.touchMoved = true;
    }
  };

  private updateNdc(e: PointerEvent) {
    const rect = this.renderer.domElement.getBoundingClientRect();
    this.ndc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    this.ndc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
  }

  private handlePointerMove = (e: PointerEvent) => {
    if (this.gunnerView) {
      this.moveGunnerAim(e);
      return;
    }
    if (this.lobbyPointer) {
      const lp = this.lobbyPointer;
      const dx = e.clientX - lp.x;
      const dy = e.clientY - lp.y;
      if (!lp.moved && Math.abs(dx) + Math.abs(dy) > 5) lp.moved = true;
      if (lp.moved && this.commandLobby && !this.lobbyInputPaused) {
        this.commandLobby.addCameraOrbit(-dx * 0.006, dy * 0.004);
        lp.x = e.clientX;
        lp.y = e.clientY;
      }
      return;
    }
    if (this.isRightDragging) {
      const dx = e.clientX - this.lastDragX;
      const dy = e.clientY - this.lastDragY;
      this.lastDragX = e.clientX;
      this.lastDragY = e.clientY;
      this.camYawGoal -= dx * 0.0065;
      this.camPitchGoal = THREE.MathUtils.clamp(this.camPitchGoal + dy * 0.0055, 0.22, 1.32);
      return;
    }

    const rect = this.renderer.domElement.getBoundingClientRect();
    this.ac130AimScreenX = THREE.MathUtils.clamp((e.clientX - rect.left) / Math.max(1, rect.width), 0, 1);
    this.ac130AimScreenY = THREE.MathUtils.clamp((e.clientY - rect.top) / Math.max(1, rect.height), 0, 1);
    if (this.mechPilotTowerId !== null && this.mechPilotState === 'active') {
      // Mouse look for first-person cockpit camera (when pointer locked)
      const isLocked = !!document.pointerLockElement;
      if (isLocked) {
        const dx = e.movementX * 0.004;
        const dy = e.movementY * 0.004;
        this.mechPilotCamYaw -= dx;
        this.mechPilotCamPitch = THREE.MathUtils.clamp(this.mechPilotCamPitch - dy, THREE.MathUtils.degToRad(-65), THREE.MathUtils.degToRad(55));
      }
      this.updateNdc(e);
      const t = this.towers.find((tw) => tw.id === this.mechPilotTowerId && tw.type === 'vanguard_mech');
      if (t) this.computeMechPilotAimWorld(t, !isLocked);
      return;
    }
    if (this.ac130Active) {
      this.updateNdc(e);
      this.raycaster.setFromCamera(this.ndc, this.camera);
      this.raycaster.ray.intersectPlane(_groundPlane, this.ac130Aim);
      return;
    }

    const now = performance.now();
    if (now - this.lastHoverCastMs < 24) return;
    this.lastHoverCastMs = now;

    this.updateNdc(e);
    this.raycaster.setFromCamera(this.ndc, this.camera);
    const hit = this.raycastBuildPoint(this.hoverWorld);
    this.hasHoverWorld = hit;
    if (this.airstrikeTargeting && hit) {
      this.hoveredUnitId = null;
      this.unitHoverRangeGroup.visible = false;
      this.updateAirstrikePreview();
    } else if (this.selectedBuild && hit) {
      this.hoveredUnitId = null;
      this.unitHoverRangeGroup.visible = false;
      this.updateGhost();
    } else if (this.phase === 'playing' && this.unitHitProxies.length > 0) {
      const uHits = this.raycaster.intersectObjects(this.unitHitProxies, false);
      this.hoveredUnitId = uHits.length > 0 ? (uHits[0].object.userData.unitId as number) : null;
      this.updateUnitHoverRing();
    } else {
      this.hoveredUnitId = null;
      this.unitHoverRangeGroup.visible = false;
    }
  };

  private isCliffEligible(type: TowerType): boolean {
    const p = TOWER_CONFIGS[type].placement;
    return p === 'cliff' || p === 'both' || p === 'any';
  }

  private raycastBuildPoint(out: THREE.Vector3): boolean {
    if (
      this.selectedBuild &&
      this.isCliffEligible(this.selectedBuild) &&
      this.builtMap.cliffTopMeshes.length > 0
    ) {
      const cliffHits = this.raycaster.intersectObjects(this.builtMap.cliffTopMeshes, false);
      if (cliffHits.length > 0) {
        out.copy(cliffHits[0].point);
        const exactTopY = cliffHits[0].object.userData?.cliffHeight;
        if (typeof exactTopY === 'number') {
          out.y = exactTopY;
        }
        return true;
      }
    }
    const hit = this.raycaster.ray.intersectPlane(_groundPlane, out);
    return !!hit;
  }

  private handlePointerDown = (e: PointerEvent) => {
    if (this.gunnerView && this.phase === 'playing') {
      if (e.button === 2) {
        this.fireVtolMissile();
        return;
      }
      if (e.pointerType === 'mouse' && !document.pointerLockElement) {
        this.renderer.domElement.requestPointerLock?.();
      }
      this.gunnerLast = { x: e.clientX, y: e.clientY };
      this.gunnerFiring = true;
      this.ac130Firing = this.gunnerView === 'ac130';
      return;
    }
    this.audio.unlock();
    if (this.isCommandLobbyActive()) {
      if (e.button === 0 || e.button === 2) {
        this.lobbyPointer = { x: e.clientX, y: e.clientY, moved: false, button: e.button };
      }
      return;
    }
    if (e.button === 2) {
      if (this.mechPilotTowerId !== null && this.mechPilotState === 'active') {
        // RMB is reserved/no-op in standard coupled FPS mode.
        return;
      }
      if (this.airstrikeTargeting) {
        this.airstrikeTargeting = false;
        this.airstrikePreviewGroup.visible = false;
        this.emitSnapshot(true);
        return;
      }
      if (this.isDetour && this.phase === 'playing' && !this.detourCutsceneActive) {
        this.updateNdc(e);
        this.raycaster.setFromCamera(this.ndc, this.camera);
        if (this.raycaster.ray.intersectPlane(_groundPlane, this.hoverWorld)) {
          this.detourCommanderMoveTarget = new THREE.Vector3(
            THREE.MathUtils.clamp(this.hoverWorld.x, -30, 30),
            0,
            THREE.MathUtils.clamp(this.hoverWorld.z, -20, 20),
          );
          return;
        }
      }
      this.isRightDragging = true;
      this.lastDragX = e.clientX;
      this.lastDragY = e.clientY;
      return;
    }
    if (e.button !== 0 || this.phase !== 'playing') return;

    this.updateNdc(e);
    this.raycaster.setFromCamera(this.ndc, this.camera);

    if (this.mechPilotTowerId !== null && this.mechPilotState === 'active') {
      const t = this.towers.find((tw) => tw.id === this.mechPilotTowerId && tw.type === 'vanguard_mech');
      if (t) this.computeMechPilotAimWorld(t, !document.pointerLockElement);
      this.mechPilotFiring = true;
      return;
    }
    if (this.ac130Active) {
      this.raycaster.ray.intersectPlane(_groundPlane, this.ac130Aim);
      this.ac130Firing = true;
      return;
    }

    if (!this.paused) {
      if (this.patrolTargetingTowerId !== null) {
        const hit = this.raycaster.ray.intersectPlane(_groundPlane, this.hoverWorld);
        if (hit) {
          const tw = this.towers.find((x) => x.id === this.patrolTargetingTowerId && x.aviation);
          if (tw && tw.aviation) {
            setAviationPatrolPoint(tw.aviation, this.hoverWorld.x, this.hoverWorld.z);
            this.addFloatingText(this.hoverWorld.x, 1.4, this.hoverWorld.z, 'PATROL ZONE SET', '#38bdf8', 0.95);
            this.audio.playRadioSquelch();
          }
          this.patrolTargetingTowerId = null;
          this.emitSnapshot(true);
        }
        return;
      }
      if (this.droneTaskingTowerId !== null) {
        const hit = this.raycaster.ray.intersectPlane(_groundPlane, this.hoverWorld);
        if (hit) {
          this.placeDroneWaypoint(this.droneTaskingTowerId, this.hoverWorld.x, this.hoverWorld.z);
        }
        return;
      }
      if (this.jtacTaskingTowerId !== null) {
        const hit = this.raycaster.ray.intersectPlane(_groundPlane, this.hoverWorld);
        if (hit) {
          this.placeJtacWaypoint(this.jtacTaskingTowerId, this.hoverWorld.x, this.hoverWorld.z);
        }
        return;
      }
      if (this.airstrikeTargeting) {
        const hit = this.raycaster.ray.intersectPlane(_groundPlane, this.hoverWorld);
        if (hit) {
          this.hasHoverWorld = true;
          this.callAirstrike(this.hoverWorld.x, this.hoverWorld.z);
        }
        return;
      }

      if (this.selectedBuild) {
        const hit = this.raycastBuildPoint(this.hoverWorld);
        if (hit) {
          this.hasHoverWorld = true;
          this.tryPlaceTower(this.selectedBuild, this.hoverWorld.x, this.hoverWorld.z);
        }
        return;
      }

      if (this.isDetour && !this.detourCutsceneActive && this.detourWeaponMode === 'rifle') {
        const hit = this.raycaster.ray.intersectPlane(_groundPlane, this.hoverWorld);
        if (hit) {
          this.fireDetourRifleAt(this.hoverWorld.x, this.hoverWorld.z);
        }
        return;
      }
    }

    if (this.saviorCutsceneActive) return;

    // Missing Cave secret landmark click interaction (only when revealed at Wave 11+ or Nightmare Ch1)
    if (this.builtMap.missingCave && !this.voidCaveActivated && this.isVoidCaveRevealed() && !this.selectedBuild && !this.airstrikeTargeting) {
      const caveHits = this.raycaster.intersectObject(this.builtMap.missingCave.hitMesh, false);
      if (caveHits.length > 0) {
        this.interactWithMissingCave();
        return;
      }
    }

    // Select placed tower
    const hits = this.raycaster.intersectObjects(this.towerHitProxies, false);
    if (hits.length > 0) {
      const towerId = hits[0].object.userData.towerId as number;
      this.selectedTowerId = towerId;
      this.updateSelectedRing();
      this.emitSnapshot(true);
    } else {
      this.selectedTowerId = null;
      this.updateSelectedRing();
      this.emitSnapshot(true);
    }
  };

  private handlePointerUp = (e: PointerEvent) => {
    this.gunnerFiring = false;
    if (this.gunnerView) {
      this.ac130Firing = false;
      return;
    }
    if (this.lobbyPointer) {
      const lp = this.lobbyPointer;
      this.lobbyPointer = null;
      if (!lp.moved && lp.button === 0 && this.commandLobby && this.isCommandLobbyActive() && !this.lobbyInputPaused) {
        this.updateNdc(e);
        this.raycaster.setFromCamera(this.ndc, this.camera);
        const hit = this.commandLobby.handlePointerClickWorld(this.raycaster);
        if (hit) this.lobbyStationCb?.(hit);
      }
      return;
    }
    if (e.button === 2) this.isRightDragging = false;
    if (e.button === 0) {
      this.ac130Firing = false;
      this.mechPilotFiring = false;
    }
  };

  // --- Public UI Controls & Profile ---

  public getProfile(): PlayerProfile {
    ensureDailyMissionsFresh(this.profile);
    return {
      ...this.profile,
      unlockedTowers: [...this.profile.unlockedTowers],
      equippedTowers: [...this.profile.equippedTowers],
      unlockedTier6: [...this.profile.unlockedTier6],
      completedChallenges: [...this.profile.completedChallenges],
      unlockedModifiers: [...this.profile.unlockedModifiers],
      claimedAchievements: [...this.profile.claimedAchievements],
      keybinds: {
        towers: { ...this.profile.keybinds.towers },
        airstrike: this.profile.keybinds.airstrike,
      },
      dailyMissions: this.profile.dailyMissions.map((m) => ({ ...m })),
      stats: { ...this.profile.stats },
    };
  }

  public resetProfile(): PlayerProfile {
    this.profile = wipeStoredProfile();
    this.activeNormalModifiers = [];
    this.onProfileChange?.(this.getProfile());
    this.emitSnapshot(true);
    return this.getProfile();
  }

  private persistProfile() {
    ensureDailyMissionsFresh(this.profile);
    saveProfile(this.profile);
    this.onProfileChange?.(this.getProfile());
  }

  private recordDailyMission(metric: DailyMissionMetric, amount = 1) {
    if (this.isSandbox) return;
    ensureDailyMissionsFresh(this.profile);
    let changed = false;
    for (const m of this.profile.dailyMissions) {
      if (m.claimed || m.metric !== metric || m.progress >= m.goal) continue;
      m.progress = Math.min(m.goal, m.progress + amount);
      changed = true;
    }
    if (changed) this.persistProfile();
  }

  public claimDailyMission(id: string): boolean {
    ensureDailyMissionsFresh(this.profile);
    const m = this.profile.dailyMissions.find((x) => x.id === id);
    if (!m || m.claimed || m.progress < m.goal) return false;
    m.claimed = true;
    this.profile.credits += m.rewardCredits;
    this.profile.xp += m.rewardXp;
    this.audio.playUpgrade();
    this.persistProfile();
    this.emitSnapshot(true);
    return true;
  }

  public updateProfileName(name: string) {
    const trimmed = name.trim().slice(0, 22);
    if (!trimmed) return;
    this.profile.name = trimmed;
    if (isAdminName(trimmed)) {
      const nodeKeys = Object.values(CAMPAIGN_OPERATIONS).flatMap((op) => op.nodes.map((n) => n.key));
      applyAdminUnlockAll(this.profile, nodeKeys);
      this.sandboxAllowTier6 = true;
      this.audio.playUpgrade();
    }
    this.persistProfile();
    this.emitSnapshot(true);
  }

  public claimAchievement(id: string): boolean {
    if (this.profile.claimedAchievements.includes(id)) return false;
    const def = ACHIEVEMENTS.find((a) => a.id === id);
    if (!def) return false;
    if (def.getValue(this.profile) < def.goal) return false;
    this.profile.claimedAchievements.push(id);
    this.profile.credits += def.reward;
    this.audio.playUpgrade();
    this.persistProfile();
    this.emitSnapshot(true);
    return true;
  }

  public purchaseTower(type: TowerType): boolean {
    if (this.profile.unlockedTowers.includes(type)) return true;
    const item = TOWER_SHOP_ITEMS.find((i) => i.type === type);
    if (!item || this.profile.credits < item.cost) return false;
    if (item.requiredLevel && getLevelFromXp(this.profile.xp).level < item.requiredLevel) return false;
    this.profile.credits -= item.cost;
    this.profile.unlockedTowers.push(type);
    this.audio.playUpgrade();
    this.persistProfile();
    this.emitSnapshot(true);
    return true;
  }

  public equipTower(type: TowerType): boolean {
    if (!this.profile.unlockedTowers.includes(type)) return false;
    if (this.profile.equippedTowers.includes(type)) return true;
    if (this.profile.equippedTowers.length >= MAX_EQUIPPED_TOWERS) return false;
    this.profile.equippedTowers.push(type);
    this.persistProfile();
    this.emitSnapshot(true);
    return true;
  }

  public unequipTower(type: TowerType) {
    if (!this.profile.equippedTowers.includes(type)) return;
    this.profile.equippedTowers = this.profile.equippedTowers.filter((t) => t !== type);
    this.persistProfile();
    this.emitSnapshot(true);
  }

  public buildForgePart(type: ForgeBlueprintTower, partIndex: number): boolean {
    if (getLevelFromXp(this.profile.xp).level < FORGE_UNLOCK_LEVEL) return false;
    const recipe = FABRICATION_RECIPES.find((r) => r.towerType === type);
    if (!recipe) return false;
    if (this.profile.unlockedTowers.includes(type)) return false;
    const builtMap = this.profile.forgeAssembledParts ?? (this.profile.forgeAssembledParts = {});
    const builtCount = builtMap[type] ?? 0;
    if (partIndex !== builtCount) return false;
    const part = recipe.parts[partIndex];
    if (!part) return false;
    if (this.profile.credits < part.creditsCost) return false;
    if ((this.profile.materials[part.materialId] ?? 0) < part.materialQty) return false;

    this.profile.credits -= part.creditsCost;
    this.profile.materials[part.materialId] = Math.max(0, (this.profile.materials[part.materialId] ?? 0) - part.materialQty);
    builtMap[type] = builtCount + 1;
    this.persistProfile();
    this.audio.playReloadLock();
    this.syncCommandLobbyProfile();
    this.emitSnapshot(true);
    return true;
  }

  public fabricateTower(type: TowerType): boolean {
    if (getLevelFromXp(this.profile.xp).level < FORGE_UNLOCK_LEVEL) return false;
    const recipe = FABRICATION_RECIPES.find((r) => r.towerType === type);
    if (!recipe) return false;
    if (this.profile.unlockedTowers.includes(type)) return true;
    const builtCount = this.profile.forgeAssembledParts?.[recipe.towerType] ?? 0;
    if (builtCount < recipe.parts.length) return false;
    if (this.profile.credits < recipe.finalCost) return false;
    this.profile.credits -= recipe.finalCost;
    this.profile.unlockedTowers.push(type);
    if (this.profile.equippedTowers.length < MAX_EQUIPPED_TOWERS && !this.profile.equippedTowers.includes(type)) {
      this.profile.equippedTowers.push(type);
    }
    this.persistProfile();
    this.audio.playVictoryFanfare();
    this.syncCommandLobbyProfile();
    this.emitSnapshot(true);
    return true;
  }

  public upgradeBaseDefense(): boolean {
    if (this.phase !== 'playing' || !this.isProjectMire) return false;
    const maxLvl = 3;
    if (this.baseDefenseLevel >= maxLvl) return false;
    const costs = [1200, 2400, 4200];
    const cost = costs[this.baseDefenseLevel];
    if (this.cash < cost) return false;
    this.cash -= cost;
    this.baseDefenseLevel += 1;
    const bonusHp = 80;
    this.maxBaseHp += bonusHp;
    this.baseHp = Math.min(this.maxBaseHp, this.baseHp + bonusHp);
    this.audio.playPlace();
    this.addFloatingText(0, 7.5, 0, `BASE SHIELD LV.${this.baseDefenseLevel} (+${this.baseDefenseLevel * 25}% RESIST)`, '#38bdf8', 1.2);
    this.emitSnapshot(true);
    return true;
  }

  public selectContractTower(towerType: TowerType) {
    if (!CONTRACT_UNLOCK_TOWERS.includes(towerType)) return;
    this.profile.selectedContractTower = towerType;
    this.persistProfile();
    this.emitSnapshot(true);
  }

  public claimContract(contractId: string, towerType?: TowerType): boolean {
    if (getLevelFromXp(this.profile.xp).level < CONTRACTS_UNLOCK_LEVEL) return false;
    const targetTower =
      towerType && CONTRACT_UNLOCK_TOWERS.includes(towerType)
        ? towerType
        : CONTRACT_UNLOCK_TOWERS.includes(this.profile.selectedContractTower)
        ? this.profile.selectedContractTower
        : 'strike_team';
    const list = getUnlockContractsForTower(targetTower);
    const def = list.find((c) => c.id === contractId) ?? CONTRACTS.find((c) => c.id === contractId);
    if (!def) return false;
    if (this.profile.claimedContracts.includes(contractId)) return false;
    if (def.getValue(this.profile) < def.goal) return false;
    this.profile.claimedContracts.push(contractId);
    this.profile.credits += def.rewardCredits;

    const claimedForTower = list.filter((c) => this.profile.claimedContracts.includes(c.id)).length;
    if (targetTower === 'void_miner') {
      if (claimedForTower >= STRIKE_TEAM_CONTRACTS_REQUIRED) {
        this.profile.voidMinerContractsDone = true;
        this.voidMinerCutsceneActive = true;
        this.audio.playHighNoonDraw();
      } else {
        this.audio.playPlace();
      }
    } else if (claimedForTower >= STRIKE_TEAM_CONTRACTS_REQUIRED && !this.profile.unlockedTowers.includes(targetTower)) {
      this.profile.unlockedTowers.push(targetTower);
      if (this.profile.equippedTowers.length < MAX_EQUIPPED_TOWERS) {
        this.profile.equippedTowers.push(targetTower);
      }
      this.audio.playVictoryFanfare();
    } else {
      this.audio.playPlace();
    }
    this.persistProfile();
    this.emitSnapshot(true);
    return true;
  }

  public completeVoidMinerCutscene() {
    this.voidMinerCutsceneActive = false;
    this.profile.voidMinerCutsceneSeen = true;
    this.persistProfile();
    this.emitSnapshot(true);
  }

  public openVoidMinerCutscene() {
    if (!this.profile.voidMinerContractsDone) return;
    this.voidMinerCutsceneActive = true;
    this.emitSnapshot(true);
  }

  public selectMasteryTower(towerType: TowerType) {
    this.profile.selectedMasteryTower = towerType;
    this.persistProfile();
    this.emitSnapshot(true);
  }

  public toggleMasteryEnabled(towerType: TowerType) {
    const nextDisabled = !this.profile.disabledMastery?.[towerType];
    this.profile.disabledMastery = { ...this.profile.disabledMastery, [towerType]: nextDisabled };
    if (towerType === 'gunboat') {
      const mTier = getMasteryTier(this.profile, 'gunboat');
      for (const tw of this.towers) {
        if (tw.type === 'gunboat' && tw.gunboatRig) {
          tw.gunboatRig.spotterGroup.visible = mTier >= 3;
        }
      }
    }
    this.persistProfile();
    this.updateSelectedRing();
    this.emitSnapshot(true);
  }

  public unlockMasteryTier(towerType: TowerType): boolean {
    if (!this.profile.unlockedTowers.includes(towerType)) return false;
    const def = TOWER_MASTERY_DEFS[towerType];
    const current = getUnlockedMasteryTier(this.profile, towerType);
    if (current >= 3) return false;
    const nextTier = current + 1;
    const dmg = Math.round(this.profile.towerDamageDealt?.[towerType] ?? 0);
    const kills = Math.round(this.profile.towerKills?.[towerType] ?? 0);
    if (nextTier === 1) {
      if (dmg < def.t1ReqDmg || this.profile.credits < def.t1Credits) return false;
      this.profile.credits -= def.t1Credits;
    } else if (nextTier === 2) {
      if (dmg < def.t2ReqDmg || kills < def.t2ReqKills || this.profile.credits < def.t2Credits) return false;
      this.profile.credits -= def.t2Credits;
    } else {
      if (def.passiveStatus !== 'live') return false;
      if (dmg < def.t3ReqDmg || kills < def.t3ReqKills || this.profile.credits < def.t3Credits) return false;
      this.profile.credits -= def.t3Credits;
    }
    this.profile.towerMastery = { ...this.profile.towerMastery, [towerType]: nextTier };
    if (towerType === 'gunboat' && nextTier >= 3) {
      for (const tw of this.towers) {
        if (tw.type === 'gunboat' && tw.gunboatRig) {
          tw.gunboatRig.spotterGroup.visible = true;
        }
      }
    }
    if (towerType === 'hideout' && nextTier >= 3) {
      for (const tw of this.towers) {
        if (tw.type === 'hideout') {
          this.applyTowerVisualUpgrade(tw);
        }
      }
    }
    this.audio.playVictoryFanfare();
    this.persistProfile();
    this.updateSelectedRing();
    this.emitSnapshot(true);
    return true;
  }

  public setGunnerView(view: 'ac130' | 'vtol' | null) {
    if (view === 'ac130' && !this.ac130Active) return;
    if (view === 'vtol' && (!this.vtolActive || this.vtolPhase() !== 'hover')) return;
    if (view === this.gunnerView) return;
    this.gunnerView = view;
    this.gunnerFiring = false;
    this.ac130Firing = false;
    this.gunnerLast = null;
    if (view) {
      if (!this.gunnerBaseFov) this.gunnerBaseFov = this.camera.fov;
      if (view === 'ac130') this.gunnerAim.copy(this.ac130Aim).setY(0);
      else {
        // Start on the nearest hostile, or looking in toward the middle of the map
        let aimX = 0;
        let aimZ = 0;
        let best = 22;
        for (const e of this.enemies) {
          const d = Math.hypot(e.x - this.vtolPos.x, e.z - this.vtolPos.z);
          if (e.hp > 0 && d < best) {
            best = d;
            aimX = e.x;
            aimZ = e.z;
          }
        }
        this.gunnerAim.set(aimX, 0, aimZ);
      }
    } else {
      if (this.gunnerBaseFov) {
        this.camera.fov = this.gunnerBaseFov;
        this.camera.updateProjectionMatrix();
        this.gunnerBaseFov = 0;
      }
      if (document.pointerLockElement) document.exitPointerLock();
    }
    this.emitSnapshot(true);
  }

  /** V key / HUD button: step through the seats that are available. */
  public cycleGunnerView() {
    const seats: ('ac130' | 'vtol' | null)[] = [null];
    if (this.ac130Active) seats.push('ac130');
    if (this.vtolActive && this.vtolPhase() === 'hover') seats.push('vtol');
    this.setGunnerView(seats[(seats.indexOf(this.gunnerView) + 1) % seats.length]);
  }

  private setGunnerFov(fov: number) {
    if (Math.abs(this.camera.fov - fov) < 0.01) return;
    this.camera.fov = fov;
    this.camera.updateProjectionMatrix();
  }

  /** Mouse or finger movement swings the sight across the ground. */
  private moveGunnerAim(e: PointerEvent) {
    const locked = !!document.pointerLockElement;
    const dx = locked ? e.movementX : this.gunnerLast ? e.clientX - this.gunnerLast.x : 0;
    const dy = locked ? e.movementY : this.gunnerLast ? e.clientY - this.gunnerLast.y : 0;
    this.gunnerLast = { x: e.clientX, y: e.clientY };
    const k = 0.0011 * this.camera.fov;
    const fwd = this.camera.getWorldDirection(_vecB).setY(0).normalize();
    this.gunnerAim.x = THREE.MathUtils.clamp(this.gunnerAim.x + (-fwd.z * dx - fwd.x * dy) * k, -42, 42);
    this.gunnerAim.z = THREE.MathUtils.clamp(this.gunnerAim.z + (fwd.x * dx - fwd.z * dy) * k, -28, 28);
  }

  public enterAc130Mode(towerId: number): boolean {
    if (this.phase !== 'playing') return false;
    const t = this.towers.find((tw) => tw.id === towerId && tw.type === 'jtac');
    if (!t || t.topTier < 5) return false;
    if (this.ac130Active || this.ac130Cooldown > 0) return false;
    this.ac130Active = true;
    this.ac130OwnerId = t.id;
    this.ac130SortieRemaining = this.ac130SortieDuration;
    const acCenter = t.jtacWaypoint ?? { x: t.x, z: t.z };
    this.ac130Center.set(acCenter.x, 0, acCenter.z);
    this.ac130Aim.set(acCenter.x, 0, acCenter.z);
    this.ac130OrbitAngle = 0;
    this.ac130Firing = false;
    this.ac130FireCooldown = 0;
    this.ac130Weapon = 'gatling_25';
    // Reset magazines fresh for sortie
    for (const key of Object.keys(this.ac130WeaponsState) as Ac130WeaponId[]) {
      const ws = this.ac130WeaponsState[key];
      ws.ammo = ws.maxAmmo;
      ws.reloading = false;
      ws.reloadTimer = 0;
    }
    this.setSelectedBuild(null);
    this.airstrikeTargeting = false;
    this.airstrikePreviewGroup.visible = false;
    this.ac130Rig.rootPivot.visible = true;
    this.audio.playVictoryFanfare();
    this.addFloatingText(t.x, t.y + 4.2, t.z, 'AC-130 SPECTRE ON STATION!', '#38bdf8', 1.3);
    this.emitComms('ac130_launch', STRIKE_CALLOUTS.ac130, 'critical');
    this.setGunnerView('ac130'); // straight into the gunner seat
    this.emitSnapshot(true);
    return true;
  }

  public exitAc130Mode(startCooldown = true) {
    if (!this.ac130Active) return;
    this.ac130Active = false;
    this.ac130Firing = false;
    this.ac130Rig.rootPivot.visible = false;
    if (this.gunnerView === 'ac130') this.setGunnerView(null);
    if (startCooldown) {
      this.ac130Cooldown = this.ac130CooldownDuration;
    }
    this.emitSnapshot(true);
  }

  public setAc130Weapon(weapon: Ac130WeaponId) {
    this.ac130Weapon = weapon;
    this.emitSnapshot(true);
  }

  public cycleAc130Optic() {
    const order: Ac130OpticMode[] = ['whot', 'nvg', 'color'];
    const idx = order.indexOf(this.ac130Optic);
    this.ac130Optic = order[(idx + 1) % order.length];
    this.emitSnapshot(true);
  }

  private updateAc130(rawDt: number, simDt: number) {
    if (this.ac130Cooldown > 0 && !this.ac130Active) {
      this.ac130Cooldown = Math.max(0, this.ac130Cooldown - simDt);
    }
    if (!this.ac130Active) return;

    this.ac130SortieRemaining -= simDt;
    if (this.ac130SortieRemaining <= 0) {
      this.exitAc130Mode(true);
      return;
    }

    // WASD steers the AC-130 orbit center across the battlefield!
    let mx = 0;
    let mz = 0;
    if (this.keysPressed.has('KeyW') || this.keysPressed.has('ArrowUp')) mz -= 1;
    if (this.keysPressed.has('KeyS') || this.keysPressed.has('ArrowDown')) mz += 1;
    if (this.keysPressed.has('KeyA') || this.keysPressed.has('ArrowLeft')) mx -= 1;
    if (this.keysPressed.has('KeyD') || this.keysPressed.has('ArrowRight')) mx += 1;
    if (mx !== 0 || mz !== 0) {
      const len = Math.hypot(mx, mz);
      mx /= len;
      mz /= len;
      const sinY = Math.sin(this.camYaw);
      const cosY = Math.cos(this.camYaw);
      const moveSpeed = 24;
      this.ac130Center.x = THREE.MathUtils.clamp(this.ac130Center.x + (mx * cosY + mz * sinY) * moveSpeed * rawDt, -30, 30);
      this.ac130Center.z = THREE.MathUtils.clamp(this.ac130Center.z + (-mx * sinY + mz * cosY) * moveSpeed * rawDt, -22, 22);
    }

    // Wide orbit at y=16.5, r=14; the VTOL hovers far below at y=7.5
    this.ac130OrbitAngle += rawDt * 0.28;
    const orbitR = 14;
    const px = this.ac130Center.x + Math.cos(this.ac130OrbitAngle) * orbitR;
    const pz = this.ac130Center.z + Math.sin(this.ac130OrbitAngle) * orbitR;
    const elapsedSortie = this.ac130SortieDuration - this.ac130SortieRemaining;
    const entryAltBoost = elapsedSortie < 1.8 ? (1 - elapsedSortie / 1.8) * 14 : 0;
    const exitAltBoost = this.ac130SortieRemaining < 1.8 ? (1 - this.ac130SortieRemaining / 1.8) * 14 : 0;
    const py = 16.5 + entryAltBoost + exitAltBoost;
    this.ac130Rig.rootPivot.position.set(px, py, pz);
    // Point tangent to the circle so port side (-X) faces inward toward orbit center
    const tangentYaw = Math.atan2(-Math.sin(this.ac130OrbitAngle), Math.cos(this.ac130OrbitAngle));
    this.ac130Rig.rootPivot.rotation.y = tangentYaw;
    const bankTarget = this.ac130SortieRemaining < 1.8 ? 0.08 : 0.28;
    this.ac130Rig.bodyPivot.rotation.z = THREE.MathUtils.lerp(this.ac130Rig.bodyPivot.rotation.z, bankTarget, 1 - Math.exp(-5 * rawDt));
    for (const p of this.ac130Rig.props) p.rotation.z += rawDt * 28;
    this.ac130FlashTimer = Math.max(0, this.ac130FlashTimer - rawDt);
    this.pulseMuzzleFlash(this.ac130Rig.muzzleFlash, this.ac130FlashTimer, 0.08, 1.8);

    const seat = this.gunnerView === 'ac130';
    this.ac130Rig.rootPivot.visible = this.gunnerView === 'vtol'; // otherwise the camera is aboard
    if (this.gunnerView !== 'vtol') {
      const shakeScale = this.effectsQuality === 'low' ? 0 : this.camShake;
      const shakeX = shakeScale > 0 ? (Math.random() - 0.5) * shakeScale * 0.85 : 0;
      const shakeY = shakeScale > 0 ? (Math.random() - 0.5) * shakeScale * 0.7 : 0;
      if (seat) {
        // Gunner seat: eye at the port gun bay, crosshair at screen centre
        this.ac130Aim.copy(this.gunnerAim);
        this.camera.position.set(px + shakeX, py + 1.5 + shakeY, pz);
        this.camera.lookAt(this.gunnerAim.x + shakeX, 0.5, this.gunnerAim.z);
        this.setGunnerFov(this.ac130Weapon === 'howitzer_105' ? 44 : this.ac130Weapon === 'bofors_40' ? 36 : 28);
      } else {
        const camGoalX = this.ac130Center.x + Math.cos(this.ac130OrbitAngle) * 14.5 + shakeX;
        const camGoalZ = this.ac130Center.z + Math.sin(this.ac130OrbitAngle) * 14.5;
        this.camera.position.lerp(_vecA.set(camGoalX, 23.0 + shakeY, camGoalZ), 1 - Math.exp(-6.5 * rawDt));
        this.camera.lookAt(this.ac130Center.x, 0.5, this.ac130Center.z);
        this.ndc.set(this.ac130AimScreenX * 2 - 1, -(this.ac130AimScreenY * 2 - 1));
        this.raycaster.setFromCamera(this.ndc, this.camera);
        this.raycaster.ray.intersectPlane(_groundPlane, this.ac130Aim);
      }
      this.camYaw = Math.atan2(this.camera.position.x - this.ac130Center.x, this.camera.position.z - this.ac130Center.z);
    }

    // Firing active weapon when holding Left Mouse Button
    this.ac130FireCooldown = Math.max(0, this.ac130FireCooldown - rawDt);
    if (this.ac130Firing && !this.paused && this.ac130FireCooldown <= 0) {
      const ws = this.ac130WeaponsState[this.ac130Weapon];
      {
        // Unlimited ammunition: no magazines, no reloads
        this.ac130FireCooldown = ws.fireCd;
        this.ac130FlashTimer = 0.08;
        this.camShake = Math.max(this.camShake, ws.shake);
        const ownerId = this.ac130OwnerId ?? -1;

        const muzzlePos = new THREE.Vector3();
        this.ac130Rig.muzzlePoint.getWorldPosition(muzzlePos);
        const jitter = this.ac130Weapon === 'gatling_25' ? 0.65 : this.ac130Weapon === 'bofors_40' ? 0.35 : 0.15;
        const tx = this.ac130Aim.x + (Math.random() - 0.5) * jitter;
        const tz = this.ac130Aim.z + (Math.random() - 0.5) * jitter;

        this.spawnBeam(muzzlePos.x, muzzlePos.y, muzzlePos.z, tx, 0.35, tz, ws.hex, ws.width);
        this.spawnBurstParticles(
          tx,
          0.6,
          tz,
          ws.hex,
          this.ac130Weapon === 'howitzer_105' ? 22 : this.ac130Weapon === 'bofors_40' ? 12 : 6,
          this.ac130Weapon === 'howitzer_105' ? 9.5 : 5.2
        );
        if (this.ac130Weapon === 'howitzer_105') {
          this.audio.playExplosion();
        } else if (this.ac130Weapon === 'bofors_40') {
          this.audio.playRocketLaunch();
        } else {
          this.audio.playGunshot();
        }

        const kind = this.ac130Weapon === 'gatling_25' ? 'bullet' : 'rocket';
        for (const e of this.enemies) {
          if (e.hp <= 0) continue;
          const d = Math.hypot(e.x - tx, e.z - tz);
          if (d <= ws.splash) {
            const falloff = d <= ws.splash * 0.45 ? 1 : 0.72;
            this.damageEnemy(e, Math.round(ws.damage * falloff), ownerId, ws.color, false, kind, ws.ap);
            if (this.ac130Weapon === 'howitzer_105' && !ENEMY_STATS[e.type].isBoss) {
              e.slowTimer = Math.max(e.slowTimer, 1.35);
              e.slowMult = Math.min(e.slowMult, 0.5);
            }
          }
        }
      }
    }
  }

  public setLeviathanMode(towerId: number, mode: 'pressure_shards' | 'freezing_beam' | 'thermal_rupture') {
    const t = this.towers.find((tw) => tw.id === towerId);
    if (!t || t.type !== 'leviathan') return;
    const st = getLeviathanStats(t.topTier, t.bottomTier);
    if ((mode === 'pressure_shards' || mode === 'freezing_beam') && !st.shardsUnlocked) return;
    if (mode === 'thermal_rupture' && !st.thermalUnlocked) return;
    t.leviathanMode = mode;
    if (t.leviathanRig) {
      const hex =
        mode === 'thermal_rupture'
          ? 0xf97316
          : mode === 'freezing_beam'
          ? 0x67e8f9
          : 0x0ea5e9;
      t.leviathanRig.glowMat.color.setHex(hex);
      t.leviathanRig.glowMat.emissive.setHex(hex);
    }
    this.emitSnapshot(true);
  }

  public triggerLeviathanTidalJudgement(towerId: number) {
    const t = this.towers.find((tw) => tw.id === towerId);
    if (!t || t.type !== 'leviathan') return;
    const st = getLeviathanStats(t.topTier, t.bottomTier);
    if (!st.tidalJudgementUnlocked) return;
    if ((t.tidalJudgementTimer ?? 0) > 0 || (t.tidalJudgementCooldown ?? 0) > 0) return;
    t.tidalJudgementTimer = st.tidalDuration;
    t.tidalJudgementCooldown = st.tidalCooldown + st.tidalDuration;
    this.spawnEmpWave(t.x, 0.35, t.z, 8.5, 0x38bdf8, true);
    this.spawnEmpWave(t.x, 0.55, t.z, 6.2, 0xf97316, false);
    this.spawnBurstParticles(t.x, t.y + 2.2, t.z, 0x67e8f9, 16, 6.0);
    this.camShake = Math.max(this.camShake, 0.32);
    this.addFloatingText(t.x, t.y + 4.4, t.z, 'TIDAL JUDGEMENT!', '#38bdf8', 1.35);
    this.emitSnapshot(true);
  }

  public setLeviathanSecondaryMode(towerId: number, mode: 'pressure_shards' | 'freezing_beam' | 'thermal_rupture') {
    const t = this.towers.find((tw) => tw.id === towerId);
    if (!t || t.type !== 'leviathan') return;
    t.leviathanSecondaryMode = mode;
    this.emitSnapshot(true);
  }

  public setLeviathanSplitTarget(towerId: number, split: boolean) {
    const t = this.towers.find((tw) => tw.id === towerId);
    if (!t || t.type !== 'leviathan') return;
    t.leviathanSplitTarget = split;
    this.emitSnapshot(true);
  }

  private triggerEnemyBoltBlast(e: EnemyEntity, fallbackOwnerId: number) {
    const bolts = e.embeddedBolts ?? 0;
    if (bolts <= 0) return;
    const ownerId = e.boltOwnerId ?? fallbackOwnerId;
    const baseDmg = e.boltDamage ?? 55;
    const radius = e.boltRadius ?? 3.8;
    const stackPct = e.boltStackPct ?? 0.25;
    const ap = !!e.boltAp;
    e.embeddedBolts = 0;

    const totalDmg = Math.round(baseDmg * bolts * (1 + Math.max(0, bolts - 1) * stackPct));
    this.audio.playExplosion();
    this.spawnBurstParticles(e.x, e.y + 1.1, e.z, 0xf59e0b, Math.min(28, 10 + bolts * 4), 6.2);
    this.addFloatingText(
      e.x,
      e.y + 3.4,
      e.z,
      bolts >= 2 ? `CHAIN x${bolts}! ${totalDmg}` : `BOOM ${totalDmg}`,
      '#fbbf24',
      bolts >= 2 ? 1.25 : 1.0
    );

    // Damage nearby enemies — if any die here with embedded bolts, they chain-detonate automatically via damageEnemy!
    const targets = [...this.enemies];
    for (const other of targets) {
      if (other.hp <= 0) continue;
      const d = Math.hypot(other.x - e.x, other.z - e.z);
      if (d <= radius) {
        const dmg = applyBlastFalloff(totalDmg, d, other.id === e.id);
        this.damageEnemy(other, dmg, ownerId, '#fb923c', false, 'rocket', ap, 'blast');
      }
    }
  }

  public detonateArbalistBolts(towerId?: number): number {
    const targets = this.enemies.filter((e) => e.hp > 0 && (e.embeddedBolts ?? 0) > 0);
    if (targets.length === 0) return 0;
    let count = 0;
    for (const e of targets) {
      if ((e.embeddedBolts ?? 0) <= 0) continue;
      count += e.embeddedBolts ?? 0;
      this.triggerEnemyBoltBlast(e, towerId ?? e.boltOwnerId ?? -1);
    }
    this.emitSnapshot(true);
    return count;
  }

  public startProjectMire() {
    this.setLobbyBackdrop('map');
    this.audio.unlock();
    this.activeChallenge = null;
    this.activeNightmareChapter = null;
    this.isProjectMire = true;
    this.isHarborLeviathan = false;
    this.isStormSurge = false;
    this.isDetour = false;
    this.difficulty = 'elite';
    this.isSandbox = false;
    const mireMap: MapId = 'desert_insurgent_base';
    if (this.mapId !== mireMap) {
      this.mapId = mireMap;
      this.clearEntities();
      this.scene.remove(this.builtMap.group);
      this.builtMap.dispose();
      this.builtMap = buildMap(MAP_DEFINITIONS[mireMap], this.textures);
      this.applyMapAtmosphere();
      this.scene.add(this.builtMap.group);
      this.resetCamera();
    } else {
      this.clearEntities();
    }
    this.resetMatchState();
    this.cash = 1150;
    this.baseHp = 260;
    this.maxBaseHp = 260;
    this.baseOverheal = 0;
    this.phase = 'playing';
    this.profile.stats.gamesPlayed += 1;
    this.persistProfile();
    this.emitSnapshot(true);
  }

  public startTheDetour() {
    this.setLobbyBackdrop('map');
    this.audio.unlock();
    this.activeChallenge = null;
    this.activeNightmareChapter = null;
    this.isProjectMire = false;
    this.isHarborLeviathan = false;
    this.isStormSurge = false;
    this.isDetour = true;
    this.detourAllowedTowers =
      this.profile.equippedTowers.length > 0
        ? this.profile.equippedTowers.slice(0, 3)
        : ['ranger'];
    this.difficulty = 'intermediate';
    this.isSandbox = false;
    const detourMap: MapId = 'the_detour';
    if (this.mapId !== detourMap) {
      this.mapId = detourMap;
      this.clearEntities();
      this.scene.remove(this.builtMap.group);
      this.builtMap.dispose();
      this.builtMap = buildMap(MAP_DEFINITIONS[detourMap], this.textures);
      this.applyMapAtmosphere();
      this.scene.add(this.builtMap.group);
      this.resetCamera();
    } else {
      this.clearEntities();
    }
    this.resetMatchState();
    this.cash = 1750;
    this.baseHp = 280;
    this.maxBaseHp = 280;
    this.baseOverheal = 0;
    this.detourOxygen = 100;
    this.detourHeat = 38;
    this.detourRepairStage = 0;
    this.detourHeatwaveActive = false;
    this.detourAwaitingLaunch = false;
    this.detourCutsceneActive = true;
    this.detourCutsceneElapsed = 0;
    this.detourMeltdownUnlocked = false;
    this.detourWeaponMode = 'radio';
    this.detourAmmo = this.detourMaxAmmo;
    this.detourReloading = false;
    this.detourReloadTimer = 0;
    this.detourFireCooldown = 0;
    this.detourScrapCollected = 0;
    this.detourScrapProgress = 0;
    this.detourCannonCooldown = 0;
    this.detourCannonTarget = 'left_wing';
    this.detourCannonHits = 0;
    this.detourLeftWingHp = 100;
    this.detourRightWingHp = 100;
    this.detourMegaBeamActive = false;
    this.detourMegaBeamTimer = 0;
    this.detourEnding = 'none';
    this.detourWave13IntroPlayed = false;
    this.spawnDetourCommander();
    this.paused = false;
    this.phase = 'playing';
    this.profile.stats.gamesPlayed += 1;
    this.persistProfile();
    this.audio.playExplosion();
    this.emitSnapshot(true);
  }

  public startStormSurge() {
    this.setLobbyBackdrop('map');
    this.audio.unlock();
    this.activeChallenge = null;
    this.activeNightmareChapter = null;
    this.isProjectMire = false;
    this.isHarborLeviathan = false;
    this.isStormSurge = true;
    this.isDetour = false;
    this.difficulty = 'elite';
    this.isSandbox = false;
    const surgeMap: MapId = 'river_crossing';
    if (this.mapId !== surgeMap) {
      this.mapId = surgeMap;
      this.clearEntities();
      this.scene.remove(this.builtMap.group);
      this.builtMap.dispose();
      this.builtMap = buildMap(MAP_DEFINITIONS[surgeMap], this.textures);
      this.applyMapAtmosphere();
      this.scene.add(this.builtMap.group);
      this.resetCamera();
    } else {
      this.clearEntities();
    }
    this.resetMatchState();
    this.cash = 1600;
    this.baseHp = 240;
    this.maxBaseHp = 240;
    this.baseOverheal = 0;
    this.phase = 'playing';
    this.profile.stats.gamesPlayed += 1;
    this.persistProfile();
    this.emitSnapshot(true);
  }

  private triggerFloodWarning(reasonLabel: string) {
    if (this.isSubmerged || this.floodWarningActive) return;
    this.floodWarningActive = true;
    this.floodWarningTimer = this.floodWarningDuration;
    this.addFloatingText(0, 8.8, 0, `FLOOD WARNING! ${reasonLabel}`, '#38bdf8', 1.45);
    this.camShake = Math.max(this.camShake, 0.35);
    this.emitSnapshot(true);
  }

  private executeSubmergedFlood() {
    if (this.isSubmerged) return;
    this.isSubmerged = true;
    this.floodWarningActive = false;
    this.floodWarningTimer = 0;
    if (!this.floodMesh) {
      const fGeo = new THREE.PlaneGeometry(120, 104, 1, 1);
      const fMat = new THREE.MeshStandardMaterial({
        color: this.isStormSurge ? 0x0284c7 : 0x0f766e,
        emissive: this.isStormSurge ? 0x0c4a6e : 0x064e3b,
        emissiveIntensity: 0.4,
        roughness: 0.2,
        metalness: 0.35,
        transparent: true,
        opacity: 0.7,
        side: THREE.DoubleSide,
      });
      this.floodMesh = new THREE.Mesh(fGeo, fMat);
      this.floodMesh.rotation.x = -Math.PI / 2;
      this.floodMesh.position.y = -2.2;
      this.scene.add(this.floodMesh);
    }
    this.floodMesh.visible = true;

    // Destroy low-ground Land towers while keeping elevated Cliff towers and Water towers completely safe!
    const keptTowers: TowerEntity[] = [];
    let destroyedCount = 0;
    for (const tw of this.towers) {
      const cfg = TOWER_CONFIGS[tw.type];
      const isSafe = !!tw.onCliff || tw.y > 0.6 || cfg.placement === 'cliff' || cfg.placement === 'water' || tw.type === 'supply_truck' || tw.type === 'first_responders';
      if (isSafe) {
        keptTowers.push(tw);
      } else {
        destroyedCount += 1;
        this.spawnBurstParticles(tw.x, 1.2, tw.z, 0x38bdf8, 14, 6.2);
        this.disposeLeviathanBeams(tw);
        this.scene.remove(tw.group);
        disposeObject3D(tw.group);
      }
    }
    this.towers = keptTowers;
    this.towerHitProxies = keptTowers.map((tw) => tw.hitProxy);
    if (this.selectedTowerId !== null && !this.towers.some((tw) => tw.id === this.selectedTowerId)) {
      this.selectedTowerId = null;
      this.updateSelectedRing();
    }

    // Check First Responders rescue before drowning ground units (Air & Water boats survive!)
    const frTowers = this.towers.filter((tw) => tw.type === 'first_responders' && tw.hp > 0);
    const drownedUnits = this.units.filter(
      (u) => u.hp > 0 && u.type !== 'response_boat'
    );
    let rescuedCashTotal = 0;
    if (frTowers.length > 0 && drownedUnits.length > 0) {
      let bestValue = 120;
      let primaryFr = frTowers[0];
      for (const fr of frTowers) {
        const val = getFirstRespondersStats(fr.topTier, fr.bottomTier).rescueValuePerUnit;
        if (val > bestValue) {
          bestValue = val;
          primaryFr = fr;
        }
      }
      rescuedCashTotal = drownedUnits.length * bestValue;
      this.cash += rescuedCashTotal;
      primaryFr.frRescuedCount = (primaryFr.frRescuedCount ?? 0) + drownedUnits.length;
      primaryFr.frSalvageEarned = (primaryFr.frSalvageEarned ?? 0) + rescuedCashTotal;
      this.addFloatingText(primaryFr.x, primaryFr.y + 4.8, primaryFr.z, `RESCUED ${drownedUnits.length} UNITS! +$${rescuedCashTotal}`, '#34d399', 1.3);
    }
    const survivingBoats: UnitEntity[] = [];
    for (const u of this.units) {
      if (u.type === 'response_boat' && u.hp > 0) {
        survivingBoats.push(u);
        continue;
      }
      this.spawnBurstParticles(u.x, 0.8, u.z, 0x38bdf8, 6, 3.5);
      this.scene.remove(u.rig.rootPivot);
      this.releaseShadowInstance(u);
      disposeObject3D(u.rig.rootPivot);
      if (u.laserLine) this.scene.remove(u.laserLine);
    }
    this.units = survivingBoats;
    this.unitHitProxies = survivingBoats.map((u) => u.hitProxy);
    this.camShake = Math.max(this.camShake, 0.8);
    this.addFloatingText(
      0,
      8.2,
      0,
      destroyedCount > 0
        ? `SUBMERGED! ${destroyedCount} LOW-GROUND TOWERS LOST · CLIFF & WATER SAFE`
        : 'SUBMERGED — SPAWNING DISABLED · CLIFF & WATER SAFE',
      '#38bdf8',
      1.35
    );
    this.emitSnapshot(true);
  }

  private updateFloodHazard(dt: number) {
    if (this.floodWarningActive) {
      this.floodWarningTimer = Math.max(0, this.floodWarningTimer - dt);
      if (this.floodWarningTimer <= 0) {
        this.executeSubmergedFlood();
      }
    }
    if (this.isSubmerged && this.floodMesh) {
      this.floodCurrentY = THREE.MathUtils.lerp(this.floodCurrentY, 1.65, 1 - Math.exp(-0.55 * dt));
      this.floodMesh.position.y = this.floodCurrentY + Math.sin(this.simTime * 1.9) * 0.04;
      this.syncSubmergedSupplyDecks();
    }
  }

  private spawnDetourCommander() {
    this.clearDetourCommanderAndPickups();
    const shipPos = this.builtMap.detourShip?.position ?? new THREE.Vector3(26, 0, 0);
    this.detourCommanderPos.set(shipPos.x - 9, 0, 0);
    this.detourCommanderMoveTarget = null;
    const rig = createR6Rig({
      skin: 0xdcb492,
      torso: 0x334155,
      legs: 0x1e293b,
      vest: 0x475569,
      helmet: 0x0f172a,
      visor: 0x38bdf8,
      visorEmissive: 0x0ea5e9,
      weapon: 'rifle',
      scale: 1.08,
    });
    rig.rootPivot.position.copy(this.detourCommanderPos);
    this.scene.add(rig.rootPivot);
    this.detourCommanderRig = rig;

    // Glowing boarding ramp ring in front of the downed dropship
    const rampGeo = new THREE.RingGeometry(4.4, 5.4, 36);
    const rampMat = new THREE.MeshBasicMaterial({
      color: 0x34d399,
      transparent: true,
      opacity: 0.72,
      side: THREE.DoubleSide,
    });
    const rampMesh = new THREE.Mesh(rampGeo, rampMat);
    rampMesh.rotation.x = -Math.PI / 2;
    rampMesh.position.set(shipPos.x - 5.5, 0.14, shipPos.z);
    this.scene.add(rampMesh);
    this.detourRampMarker = rampMesh;
  }

  private clearDetourCommanderAndPickups() {
    if (this.detourCommanderRig) {
      this.scene.remove(this.detourCommanderRig.rootPivot);
      disposeObject3D(this.detourCommanderRig.rootPivot);
      this.detourCommanderRig = null;
    }
    if (this.detourRampMarker) {
      this.scene.remove(this.detourRampMarker);
      this.detourRampMarker.geometry.dispose();
      (this.detourRampMarker.material as THREE.Material).dispose();
      this.detourRampMarker = null;
    }
    if (this.detourMegaBeamMesh) {
      this.scene.remove(this.detourMegaBeamMesh);
      this.detourMegaBeamMesh.geometry.dispose();
      (this.detourMegaBeamMesh.material as THREE.Material).dispose();
      this.detourMegaBeamMesh = null;
    }
    for (const s of this.detourScrapPickups) {
      this.scene.remove(s.mesh);
      s.mesh.geometry.dispose();
      (s.mesh.material as THREE.Material).dispose();
    }
    this.detourScrapPickups = [];
  }

  public setDetourWeaponMode(mode: 'rifle' | 'radio') {
    if (!this.isDetour) return;
    this.detourWeaponMode = mode;
    if (mode === 'rifle') {
      this.setSelectedBuild(null);
      this.selectedTowerId = null;
      this.updateSelectedRing();
    }
    this.emitSnapshot(true);
  }

  private startDetourReload() {
    if (this.detourReloading || this.detourAmmo >= this.detourMaxAmmo) return;
    this.detourReloading = true;
    this.detourReloadTimer = 1.45;
    this.emitSnapshot(true);
  }

  private fireDetourRifleAt(tx: number, tz: number) {
    if (this.detourFireCooldown > 0 || this.detourReloading) return;
    if (this.detourAmmo <= 0) {
      this.startDetourReload();
      return;
    }
    // Find nearest enemy close to click point (generous aim assist for smooth combat)
    let bestEnemy: EnemyEntity | null = null;
    let bestDist = 5.5;
    for (const e of this.enemies) {
      if (e.hp <= 0) continue;
      const d = Math.hypot(e.x - tx, e.z - tz);
      if (d < bestDist + e.hitRadius) {
        bestDist = d;
        bestEnemy = e;
      }
    }
    if (!bestEnemy) {
      // Ground click away from enemies moves the Commander!
      this.detourCommanderMoveTarget = new THREE.Vector3(
        THREE.MathUtils.clamp(tx, -30, 30),
        0,
        THREE.MathUtils.clamp(tz, -20, 20),
      );
      return;
    }
    this.detourAmmo -= 1;
    this.detourFireCooldown = 0.16;
    if (this.detourAmmo === 0) this.startDetourReload();
    const dx = bestEnemy.x - this.detourCommanderPos.x;
    const dz = bestEnemy.z - this.detourCommanderPos.z;
    if (this.detourCommanderRig) {
      this.detourCommanderRig.rootPivot.rotation.y = Math.atan2(dx, dz);
    }
    this.spawnBeam(
      this.detourCommanderPos.x,
      1.65,
      this.detourCommanderPos.z,
      bestEnemy.x,
      bestEnemy.y + 1.1,
      bestEnemy.z,
      0x38bdf8,
      0.08
    );
    this.spawnBurstParticles(bestEnemy.x, bestEnemy.y + 1.1, bestEnemy.z, 0xfbbf24, 5, 4.0);
    this.audio.playGunshot(false);
    this.damageEnemy(bestEnemy, 68, -1, '#38bdf8', false, 'bullet');
    this.emitSnapshot(true);
  }

  private spawnDetourScrap(x: number, z: number) {
    if (this.detourScrapPickups.length >= 18) return;
    const geo = new THREE.OctahedronGeometry(0.55, 0);
    const mat = new THREE.MeshStandardMaterial({
      color: 0xa855f7,
      emissive: 0xd946ef,
      emissiveIntensity: 1.4,
      roughness: 0.25,
      metalness: 0.5,
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(x, 0.75, z);
    this.scene.add(mesh);
    this.detourScrapPickups.push({
      id: this.nextId++,
      x,
      z,
      mesh,
      life: 26,
    });
  }

  public setDetourCannonTarget(target: 'body' | 'left_wing' | 'right_wing') {
    this.detourCannonTarget = target;
    this.emitSnapshot(true);
  }

  public fireDetourCannon() {
    if (!this.isDetour || this.phase !== 'playing' || this.detourCutsceneActive) return;
    if (this.detourRepairStage < this.detourMaxRepairStages || this.wave < 13) return;
    if (this.detourCannonCooldown > 0 || this.detourMegaBeamActive) return;
    const boss = this.enemies.find((e) => e.type === 'astral_sovereign' && e.hp > 0);
    if (!boss) return;

    this.detourCannonCooldown = 2.6;
    this.detourCannonHits += 1;
    const shipPos = this.builtMap.detourShip?.position ?? new THREE.Vector3(26, 0, 0);
    this.spawnBeam(shipPos.x - 2, 4.2, shipPos.z, boss.x, boss.y + 3.6, boss.z, 0xfbbf24, 0.45);
    this.spawnBurstParticles(boss.x, boss.y + 3.4, boss.z, 0xf97316, 28, 11);
    this.audio.playExplosion();
    this.triggerHeavyShake(0.65);

    if (this.detourCannonTarget === 'left_wing' && this.detourLeftWingHp > 0) {
      this.detourLeftWingHp = Math.max(0, this.detourLeftWingHp - 100);
      this.addFloatingText(boss.x - 2.5, boss.y + 6.5, boss.z, 'LEFT WING CRIPPLED!', '#fbbf24', 1.45);
      const lw = boss.rig.rootPivot.userData.leftWing as THREE.Object3D | undefined;
      if (lw) lw.visible = false;
    } else if (this.detourCannonTarget === 'right_wing' && this.detourRightWingHp > 0) {
      this.detourRightWingHp = Math.max(0, this.detourRightWingHp - 100);
      this.addFloatingText(boss.x + 2.5, boss.y + 6.5, boss.z, 'RIGHT WING CRIPPLED!', '#fbbf24', 1.45);
      const rw = boss.rig.rootPivot.userData.rightWing as THREE.Object3D | undefined;
      if (rw) rw.visible = false;
    } else {
      this.addFloatingText(boss.x, boss.y + 6.8, boss.z, 'BODY HIT — ARMOR ABSORBED!', '#f43f5e', 1.35);
    }

    // After 2 cannon blasts (or once both wings crippled), trigger the 5.0s Omega Mega-Beam finale!
    if ((this.detourLeftWingHp <= 0 && this.detourRightWingHp <= 0) || this.detourCannonHits >= 2) {
      this.detourMegaBeamActive = true;
      this.detourMegaBeamTimer = this.detourMegaBeamDuration;
      this.emitComms('detour_mega_beam', DETOUR_COMMS.mega_beam_warning, 'critical');
      this.addFloatingText(0, 9.5, 0, 'OMEGA MEGA-BEAM IN 5.0s! SPRINT TO DROPSHIP RAMP!', '#ef4444', 1.55);
      if (!this.detourMegaBeamMesh) {
        const bGeo = new THREE.CylinderGeometry(1.1, 3.2, 58, 16, 1, true);
        const bMat = new THREE.MeshBasicMaterial({
          color: 0xf43f5e,
          transparent: true,
          opacity: 0.45,
          side: THREE.DoubleSide,
        });
        const bm = new THREE.Mesh(bGeo, bMat);
        bm.rotation.z = Math.PI / 2;
        bm.position.set(boss.x + 18, 2.2, boss.z);
        this.scene.add(bm);
        this.detourMegaBeamMesh = bm;
      }
    }
    this.emitSnapshot(true);
  }

  private updateDetourCommander(dt: number) {
    if (!this.isDetour || this.phase !== 'playing' || this.detourCutsceneActive) return;
    if (this.detourFireCooldown > 0) this.detourFireCooldown = Math.max(0, this.detourFireCooldown - dt);
    if (this.detourCannonCooldown > 0) this.detourCannonCooldown = Math.max(0, this.detourCannonCooldown - dt);
    if (this.detourReloading) {
      this.detourReloadTimer -= dt;
      if (this.detourReloadTimer <= 0) {
        this.detourReloading = false;
        this.detourAmmo = this.detourMaxAmmo;
      }
    }

    // WASD / Arrow movement + Click-to-Move
    let mx = 0;
    let mz = 0;
    if (this.keysPressed.has('KeyW') || this.keysPressed.has('ArrowUp')) mz -= 1;
    if (this.keysPressed.has('KeyS') || this.keysPressed.has('ArrowDown')) mz += 1;
    if (this.keysPressed.has('KeyA') || this.keysPressed.has('ArrowLeft')) mx -= 1;
    if (this.keysPressed.has('KeyD') || this.keysPressed.has('ArrowRight')) mx += 1;

    const sprinting = this.keysPressed.has('ShiftLeft') || this.keysPressed.has('ShiftRight');
    const moveSpeed = sprinting ? 14.5 : 9.4;

    if (mx !== 0 || mz !== 0) {
      const len = Math.hypot(mx, mz);
      mx /= len;
      mz /= len;
      this.detourCommanderMoveTarget = null;
    } else if (this.detourCommanderMoveTarget) {
      const dx = this.detourCommanderMoveTarget.x - this.detourCommanderPos.x;
      const dz = this.detourCommanderMoveTarget.z - this.detourCommanderPos.z;
      const d = Math.hypot(dx, dz);
      if (d > 0.35) {
        mx = dx / d;
        mz = dz / d;
      } else {
        this.detourCommanderMoveTarget = null;
      }
    }

    if (mx !== 0 || mz !== 0) {
      this.detourCommanderPos.x = THREE.MathUtils.clamp(this.detourCommanderPos.x + mx * moveSpeed * dt, -30, 30);
      this.detourCommanderPos.z = THREE.MathUtils.clamp(this.detourCommanderPos.z + mz * moveSpeed * dt, -20, 20);
      this.detourCommanderWalkPhase += dt * (sprinting ? 14 : 9.5);
      if (this.detourCommanderRig) {
        this.detourCommanderRig.rootPivot.position.copy(this.detourCommanderPos);
        this.detourCommanderRig.rootPivot.rotation.y = Math.atan2(mx, mz);
        const swing = Math.sin(this.detourCommanderWalkPhase) * 0.55;
        this.detourCommanderRig.leftLegPivot.rotation.x = swing;
        this.detourCommanderRig.rightLegPivot.rotation.x = -swing;
        this.detourCommanderRig.leftArmPivot.rotation.x = -swing * 0.7;
        this.detourCommanderRig.rightArmPivot.rotation.x = swing * 0.7;
      }
    } else if (this.detourCommanderRig) {
      this.detourCommanderRig.leftLegPivot.rotation.x = THREE.MathUtils.lerp(this.detourCommanderRig.leftLegPivot.rotation.x, 0, 1 - Math.exp(-10 * dt));
      this.detourCommanderRig.rightLegPivot.rotation.x = THREE.MathUtils.lerp(this.detourCommanderRig.rightLegPivot.rotation.x, 0, 1 - Math.exp(-10 * dt));
    }

    // Pulse boarding ramp ring
    if (this.detourRampMarker) {
      const mat = this.detourRampMarker.material as THREE.MeshBasicMaterial;
      mat.color.setHex(this.detourMegaBeamActive ? 0xfbbf24 : 0x34d399);
      mat.opacity = this.detourMegaBeamActive ? 0.55 + Math.sin(this.simTime * 12) * 0.35 : 0.45 + Math.sin(this.simTime * 3.5) * 0.15;
      this.detourRampMarker.scale.setScalar(this.detourMegaBeamActive ? 1.0 + Math.sin(this.simTime * 10) * 0.08 : 1.0);
    }

    // Collect nearby glowing Alien/Hull Scrap pickups -> repair ship (0% -> 100%)
    for (let i = this.detourScrapPickups.length - 1; i >= 0; i--) {
      const s = this.detourScrapPickups[i];
      s.life -= dt;
      s.mesh.rotation.y += dt * 2.4;
      s.mesh.position.y = 0.75 + Math.sin(this.simTime * 4 + s.id) * 0.18;
      const dist = Math.hypot(s.x - this.detourCommanderPos.x, s.z - this.detourCommanderPos.z);
      if (dist <= 3.0) {
        this.detourScrapCollected += 1;
        this.detourScrapProgress += 1;
        this.cash += 55;
        this.addFloatingText(s.x, 2.2, s.z, '+1 SCRAP (+$55)', '#d946ef', 1.05);
        this.audio.playUpgrade();
        if (this.detourScrapProgress >= 3 && this.detourRepairStage < this.detourMaxRepairStages) {
          this.detourScrapProgress = 0;
          this.detourRepairStage += 1;
          const pct = Math.round((this.detourRepairStage / this.detourMaxRepairStages) * 100);
          const shipPos = this.builtMap.detourShip?.position ?? new THREE.Vector3(26, 0, 0);
          this.addFloatingText(shipPos.x, 6.8, shipPos.z, `SCRAP REPAIR · ${pct}%`, '#34d399', 1.35);
        }
        this.scene.remove(s.mesh);
        s.mesh.geometry.dispose();
        (s.mesh.material as THREE.Material).dispose();
        this.detourScrapPickups.splice(i, 1);
      } else if (s.life <= 0) {
        this.scene.remove(s.mesh);
        s.mesh.geometry.dispose();
        (s.mesh.material as THREE.Material).dispose();
        this.detourScrapPickups.splice(i, 1);
      }
    }

    // Omega Mega-Beam countdown & Two-Ending Resolution
    if (this.detourMegaBeamActive) {
      this.detourMegaBeamTimer = Math.max(0, this.detourMegaBeamTimer - dt);
      if (this.detourMegaBeamMesh) {
        const mat = this.detourMegaBeamMesh.material as THREE.MeshBasicMaterial;
        const pct = 1 - this.detourMegaBeamTimer / this.detourMegaBeamDuration;
        mat.opacity = 0.28 + pct * 0.65;
        this.detourMegaBeamMesh.scale.set(1 + pct * 0.5, 1, 1 + pct * 0.5);
      }
      if (this.detourMegaBeamTimer <= 0) {
        this.detourMegaBeamActive = false;
        const shipPos = this.builtMap.detourShip?.position ?? new THREE.Vector3(26, 0, 0);
        const distToRamp = Math.hypot(
          this.detourCommanderPos.x - (shipPos.x - 5.5),
          this.detourCommanderPos.z - shipPos.z
        );
        const inRamp = distToRamp <= 6.2;
        this.audio.playExplosion();
        this.triggerHeavyShake(1.0);
        if (!inRamp) {
          this.detourEnding = 'vaporized';
          this.phase = 'defeat';
          this.audio.playDefeatStinger();
          this.syncMusicTrack();
          this.emitSnapshot(true);
        } else if (this.detourLeftWingHp <= 0 && this.detourRightWingHp <= 0) {
          this.detourEnding = 'good';
          this.emitComms('detour_good_ending', DETOUR_COMMS.good_ending, 'critical');
          this.triggerVictoryCelebration(true);
        } else {
          this.detourEnding = 'bad';
          this.emitComms('detour_bad_ending', DETOUR_COMMS.bad_ending, 'critical');
          this.triggerVictoryCelebration(true);
        }
      }
    }
  }

  public skipDetourCutscene() {
    if (!this.detourCutsceneActive) return;
    this.detourCutsceneActive = false;
    this.detourCutsceneElapsed = this.detourCutsceneDuration;
    this.resetCamera();
    this.waveCountdown = 2.0;
    this.emitSnapshot(true);
  }

  private getDetourRepairCost(): number {
    return [450, 700, 1000, 1400][this.detourRepairStage] ?? 0;
  }

  public refillDetourOxygen() {
    if (!this.isDetour || this.phase !== 'playing' || this.detourCutsceneActive) return;
    const cost = this.detourMaintCost;
    if (this.cash < cost || this.detourOxygen >= 99) return;
    this.cash -= cost;
    this.detourOxygen = Math.min(100, this.detourOxygen + 38);
    this.audio.playUpgrade();
    const shipPos = this.builtMap.detourShip?.position ?? new THREE.Vector3(26, 0, 0);
    this.spawnBurstParticles(shipPos.x, 3.5, shipPos.z, 0x38bdf8, 16, 6);
    this.addFloatingText(shipPos.x, 6.2, shipPos.z, 'O₂ REFILLED +38%', '#38bdf8', 1.2);
    this.emitSnapshot(true);
  }

  public ventDetourThermals() {
    if (!this.isDetour || this.phase !== 'playing' || this.detourCutsceneActive) return;
    const cost = this.detourMaintCost;
    if (this.cash < cost || this.detourHeat <= 10) return;
    this.cash -= cost;
    this.detourHeat = Math.max(10, this.detourHeat - 40);
    this.audio.playUpgrade();
    const shipPos = this.builtMap.detourShip?.position ?? new THREE.Vector3(26, 0, 0);
    this.spawnBurstParticles(shipPos.x + 2, 3.8, shipPos.z, 0xe2e8f0, 18, 7);
    this.addFloatingText(shipPos.x, 6.2, shipPos.z, 'THERMALS VENTED -40%', '#fbbf24', 1.2);
    this.emitSnapshot(true);
  }

  public repairDetourShip() {
    if (!this.isDetour || this.phase !== 'playing' || this.detourCutsceneActive) return;
    if (this.detourRepairStage >= this.detourMaxRepairStages) return;
    const cost = this.getDetourRepairCost();
    if (this.cash < cost) return;
    this.cash -= cost;
    this.detourRepairStage += 1;
    const pct = Math.round((this.detourRepairStage / this.detourMaxRepairStages) * 100);
    this.baseHp = Math.min(this.maxBaseHp, this.baseHp + 35);
    this.audio.playUpgrade();
    const shipPos = this.builtMap.detourShip?.position ?? new THREE.Vector3(26, 0, 0);
    this.spawnBurstParticles(shipPos.x, 3.2, shipPos.z, 0x34d399, 24, 8);
    this.addFloatingText(shipPos.x, 6.8, shipPos.z, `SHIP REPAIRED · ${pct}%`, '#34d399', 1.35);

    if (this.detourRepairStage >= this.detourMaxRepairStages && this.detourAwaitingLaunch) {
      this.detourAwaitingLaunch = false;
      this.triggerVictoryCelebration(true);
    }
    this.emitSnapshot(true);
  }

  private updateDetourCutscene(dt: number) {
    this.detourCutsceneElapsed += dt;
    const t = this.detourCutsceneElapsed;
    const shipPos = this.builtMap.detourShip?.position ?? new THREE.Vector3(27, 0, 0);

    if (t < 2.8) {
      // Beat 1: Atmospheric crash entry sweeping down toward burning hull
      const p = t / 2.8;
      this.camera.position.set(
        THREE.MathUtils.lerp(-24, 6, p),
        THREE.MathUtils.lerp(24, 12, p),
        THREE.MathUtils.lerp(28, 22, p)
      );
      this.camera.lookAt(shipPos.x - 4, 2.5, 0);
      this.camShake = 0.25 * (1 - p * 0.5);
    } else if (t < 5.6) {
      // Beat 2: Close orbit around smoking crashed shipping hull breach
      const p = (t - 2.8) / 2.8;
      const ang = THREE.MathUtils.lerp(-0.4, 0.85, p);
      this.camera.position.set(
        shipPos.x - 6 + Math.cos(ang) * 16,
        9.5 + Math.sin(p * Math.PI) * 1.5,
        Math.sin(ang) * 15
      );
      this.camera.lookAt(shipPos.x - 2, 2.8, 0);
    } else if (t < 8.4) {
      // Beat 3: Whip-pan down the single giant corridor facing the breach spawn
      const p = (t - 5.6) / 2.8;
      this.camera.position.set(
        THREE.MathUtils.lerp(12, -8, p),
        THREE.MathUtils.lerp(11, 14, p),
        THREE.MathUtils.lerp(16, 20, p)
      );
      this.camera.lookAt(-20, 1.5, 0);
    } else {
      // Beat 4: Pull out to full command overview
      const p = Math.min(1, (t - 8.4) / 2.1);
      this.camera.position.set(
        THREE.MathUtils.lerp(-8, 0, p),
        THREE.MathUtils.lerp(14, 28, p),
        THREE.MathUtils.lerp(20, 34, p)
      );
      this.camera.lookAt(0, 0, 1);
    }

    if (Math.random() < dt * 7) {
      this.spawnBurstParticles(
        shipPos.x - 2 + (Math.random() - 0.5) * 6,
        2.5,
        (Math.random() - 0.5) * 5,
        0xf97316,
        3,
        4.5
      );
    }

    if (t >= this.detourCutsceneDuration) {
      this.skipDetourCutscene();
    }
  }

  private updateDetourSurvival(dt: number) {
    if (!this.isDetour || this.phase !== 'playing' || this.detourCutsceneActive) return;

    this.detourHeatwaveActive = this.wave === 4 || this.wave === 7 || this.wave >= 10;
    const waveScale = 1 + Math.min(12, this.wave) * 0.045;

    // Hot planet constantly heats up ship systems (+ faster during heatwaves)
    const heatRise = (1.24 * waveScale) * (this.detourHeatwaveActive ? 1.55 : 1) * (this.detourRepairStage >= 3 ? 0.8 : 1);
    this.detourHeat = Math.min(100, this.detourHeat + heatRise * dt);

    // Oxygen leaks steadily on the uncharted planet (+ faster during Overheat)
    const overheatMult = this.detourHeat >= 95 ? 1.75 : this.detourHeat >= 80 ? 1.25 : 1;
    const o2Drain = 1.16 * waveScale * overheatMult * (this.detourRepairStage >= 2 ? 0.8 : 1);
    this.detourOxygen = Math.max(0, this.detourOxygen - o2Drain * dt);

    // Suffocation damage when O2 hits 0%
    if (this.detourOxygen <= 0.1) {
      this.detourO2DmgTimer -= dt;
      if (this.detourO2DmgTimer <= 0) {
        this.detourO2DmgTimer = 1.4;
        this.baseHp = Math.max(0, this.baseHp - 6);
        const shipPos = this.builtMap.detourShip?.position ?? new THREE.Vector3(26, 0, 0);
        this.addFloatingText(shipPos.x, 6.2, shipPos.z, 'NO O₂! -6 HULL', '#38bdf8', 1.15);
        if (this.baseHp <= 0) {
          this.phase = 'defeat';
          this.audio.playDefeatStinger();
          this.syncMusicTrack();
          this.emitSnapshot(true);
          return;
        }
      }
    }

    // Overheat hull damage when Thermals reach 100%
    if (this.detourHeat >= 99.5) {
      this.detourHeatDmgTimer -= dt;
      if (this.detourHeatDmgTimer <= 0) {
        this.detourHeatDmgTimer = 1.6;
        this.baseHp = Math.max(0, this.baseHp - 5);
        const shipPos = this.builtMap.detourShip?.position ?? new THREE.Vector3(26, 0, 0);
        this.addFloatingText(shipPos.x, 6.8, shipPos.z, 'OVERHEAT! -5 HULL', '#fb923c', 1.15);
        if (this.baseHp <= 0) {
          this.phase = 'defeat';
          this.audio.playDefeatStinger();
          this.syncMusicTrack();
          this.emitSnapshot(true);
          return;
        }
      }
    }

    // Rising smoke/sparks from damaged ship (lessens as repair climbs to 4/4)
    this.detourSmokeTimer -= dt;
    if (this.detourSmokeTimer <= 0 && this.builtMap.detourShip) {
      this.detourSmokeTimer = 0.28 + this.detourRepairStage * 0.14;
      const p = this.builtMap.detourShip.position;
      if (this.detourRepairStage < this.detourMaxRepairStages) {
        this.spawnBurstParticles(
          p.x - 1.5 + (Math.random() - 0.5) * 3,
          3.4,
          (Math.random() - 0.5) * 4,
          this.detourHeat >= 85 ? 0xff4500 : 0x64748b,
          2,
          2.6
        );
      }
    }
  }

  public getVisibleHotbarTowers(): TowerType[] {
    const all: TowerType[] = [
      'ranger', 'gunboat', 'hideout', 'recon_sniper', 'engineer', 'mortar',
      'aa_gunner', 'vanguard_assault_squad', 'gunslinger', 'assassin', 'supply_truck', 'jtac',
      'drone_operator', 'cobalt_9', 'headhunter', 'leviathan', 'scrapyard',
      'strike_team', 'void_miner', 'arbalist', 'meltdown', 'harvester', 'sonic_soldier', 'first_responders', 'marksman',
    ];
    if (this.isDetour) {
      return [...this.detourAllowedTowers];
    }
    if (this.activeChallenge) {
      return all.filter((t) => this.activeChallenge!.allowedTowers.includes(t));
    }
    return all.filter((t) => this.profile.equippedTowers.includes(t));
  }

  public startVoidCaveChallenge() {
    this.startNightmareChapter(1);
    this.voidCaveChallengeHint = true;
    this.addFloatingText(0, 9.2, 0, 'SEARCH NORTH-EAST RIDGE FOR THE MISSING CAVE', '#e879f9', 1.35);
    this.emitSnapshot(true);
  }

  private isVoidCaveSignalActive(): boolean {
    return (
      this.phase === 'playing' &&
      !!this.builtMap.missingCave &&
      this.wave >= 10 &&
      (!!this.profile.voidMinerCutsceneSeen || this.voidCaveChallengeHint) &&
      !this.voidCaveActivated
    );
  }

  private isVoidCaveRevealed(): boolean {
    return (
      !!this.builtMap.missingCave &&
      ((this.voidCaveChallengeHint && this.wave >= 1) ||
        (!!this.profile.voidMinerCutsceneSeen && this.wave >= 11))
    );
  }

  public interactWithMissingCave() {
    const cave = this.builtMap.missingCave;
    if (!cave || this.voidCaveActivated || !this.isVoidCaveRevealed()) return;
    this.voidCaveDiscovered = true;
    this.voidCaveActivated = true;
    this.voidCaveBreachActive = true;
    cave.riftBeam.visible = true;
    cave.portalRing.visible = true;
    cave.glowMat.emissiveIntensity = 3.2;
    this.camShake = 1.65;
    this.audio.playExplosion();
    this.audio.playHighNoonDraw();
    this.spawnBurstParticles(cave.position.x, 2.2, cave.position.z, 0xe879f9, 44, 14);
    this.spawnBurstParticles(cave.position.x, 1.5, cave.position.z, 0xa855f7, 32, 10);

    // Shift atmosphere to ominous twilight violet
    this.scene.background = new THREE.Color(0x3a2a54);
    this.scene.fog = new THREE.FogExp2(0x3a2a54, 0.0115);

    // Spawn Void Miner Excavation Breach wave (crystalline raiders + Void Guardian mini-boss)
    for (let i = 0; i < 6; i++) {
      this.spawnEnemy(i % 2 === 0 ? 'armored_truck' : 'pmc_exomech', 1.45, (i - 2.5) * 0.45);
    }
    this.spawnEnemy('elite_warlord', 1.8, 0);

    this.addFloatingText(
      cave.position.x,
      7.2,
      cave.position.z,
      'EXCAVATION BREACH · DEFEAT THE VOID GUARDIAN!',
      '#f0abfc',
      1.6
    );
    this.waveBanner = 'VOID MINER EXCAVATION · DEFEAT VOID GUARDIAN';
    this.emitSnapshot(true);
  }

  public triggerMeltdownNapalm(towerId: number) {
    const t = this.towers.find((tw) => tw.id === towerId);
    if (!t || t.type !== 'meltdown' || t.topTier < 5) return;
    if ((t.meltdownNapalmCooldown ?? 0) > 0) return;
    t.meltdownNapalmCooldown = 26;

    // Aim at the leading enemy if any, else the nearest road point
    const target = this.enemies.find((e) => e.hp > 0);
    const center = target ? { x: target.x, z: target.z } : this.findNearestRoadPoint(t.x, t.z);
    this.audio.playJetFlyby();
    this.audio.playExplosion();
    this.emitComms('meltdown_napalm', STRIKE_CALLOUTS.jtac_napalm, 'critical');
    this.camShake = 0.85;

    for (let i = -2; i <= 2; i++) {
      const px = center.x + i * 2.6;
      const pz = center.z + Math.sin(i * 0.9) * 1.4;
      this.spawnBurstParticles(px, 0.9, pz, 0xf97316, 18, 9);
      this.spawnNapalmPool(t.id, px, pz, 3.6, 5.5, 115, 65, 3.5, 0.8);
      for (const e of this.enemies) {
        if (e.hp <= 0) continue;
        if (Math.hypot(e.x - px, e.z - pz) <= 4.4) {
          this.damageEnemy(e, 460, t.id, '#fb923c', false, 'airstrike', true);
          e.burnTimer = Math.max(e.burnTimer, 5.5);
          e.burnDps = Math.max(e.burnDps, 120);
          e.burnOwnerId = t.id;
          e.slowTimer = Math.max(e.slowTimer, 2.5);
          e.slowMult = Math.min(e.slowMult, 0.72);
        }
      }
    }
    this.addFloatingText(center.x, 5.6, center.z, 'NAPALM AIRSTRIKE!', '#fb923c', 1.4);
    this.emitSnapshot(true);
  }

  public triggerReconRevealAbility(towerId: number) {
    const t = this.towers.find((tw) => tw.id === towerId);
    if (!t || t.type !== 'recon_sniper' || t.hp <= 0) return;
    if (this.isTowerSubmerged(t)) return;
    const st = getReconSniperStats(t.topTier, t.bottomTier, !!t.tier6);
    if (st.revealAbilityKind === 'none') return;
    if ((t.reconRevealCooldown ?? 0) > 0) return;

    t.reconRevealActiveTimer = st.revealAbilityDuration;
    t.reconRevealCooldown = st.revealAbilityCooldown;

    if (st.revealAbilityKind === 'radar') {
      // Level 4+: Tactical Radar sweeps wide area around tower for 30s
      this.spawnIlluminationFlare(t.x, t.z, st.revealAbilityRadius, st.revealAbilityDuration, 0x22d3ee);
      this.spawnEmpWave(t.x, t.y + 0.5, t.z, st.revealAbilityRadius * 0.85, 0x22d3ee, false);
      for (const e of this.enemies) {
        if (e.hp > 0 && e.hidden && Math.hypot(e.x - t.x, e.z - t.z) <= st.revealAbilityRadius) {
          e.revealedTimer = Math.max(e.revealedTimer, 4.0);
        }
      }
      this.addFloatingText(t.x, t.y + 4.8, t.z, 'RADAR ACTIVE · 30s REVEAL', '#22d3ee', 1.25);
      this.audio.playPlace();
      if (!this.hiddenCommsPlayed && this.enemies.some((e) => e.hp > 0 && e.hidden && Math.hypot(e.x - t.x, e.z - t.z) <= st.revealAbilityRadius)) {
        this.triggerHiddenSpottedComms();
      }
    } else {
      // Level 3: Flare Gun fires illuminating flare onto nearest hidden enemy (or leading target) for 10s
      const hiddenTarget = this.enemies
        .filter((e) => e.hp > 0 && e.hidden && Math.hypot(e.x - t.x, e.z - t.z) <= st.range + 6)
        .sort((a, b) => b.dist - a.dist)[0];
      const fallback = this.enemies
        .filter((e) => e.hp > 0 && Math.hypot(e.x - t.x, e.z - t.z) <= st.range + 6)
        .sort((a, b) => b.dist - a.dist)[0];
      const pos = hiddenTarget
        ? { x: hiddenTarget.x, z: hiddenTarget.z }
        : fallback
        ? { x: fallback.x, z: fallback.z }
        : this.findNearestRoadPoint(t.x, t.z);
      this.spawnBeam(t.x, t.y + 2.4, t.z, pos.x, 3.6, pos.z, 0xf97316, 0.25);
      this.spawnIlluminationFlare(pos.x, pos.z, st.revealAbilityRadius, st.revealAbilityDuration, 0xf97316);
      this.spawnBurstParticles(pos.x, 3.6, pos.z, 0xfb923c, 16, 6);
      for (const e of this.enemies) {
        if (e.hp > 0 && e.hidden && Math.hypot(e.x - pos.x, e.z - pos.z) <= st.revealAbilityRadius) {
          e.revealedTimer = Math.max(e.revealedTimer, 4.0);
        }
      }
      this.addFloatingText(pos.x, 5.2, pos.z, 'FLARE GUN · 10s REVEAL', '#fb923c', 1.2);
      this.audio.playGunshot(true);
      if (!this.hiddenCommsPlayed && hiddenTarget) {
        this.triggerHiddenSpottedComms();
      }
    }
    this.emitSnapshot(true);
  }

  public getOrbitalLaserTabletSnapshot(towerId: number): OrbitalLaserTabletSnapshot | null {
    const t = this.towers.find((tw) => tw.id === towerId);
    if (!t || t.type !== 'meltdown') return null;
    const def = this.builtMap.definition;
    const halfW = Math.max(24, Math.abs(def.bounds.minX), Math.abs(def.bounds.maxX));
    const halfD = Math.max(24, Math.abs(def.bounds.minZ), Math.abs(def.bounds.maxZ));
    const roadPoints = this.builtMap.pathPoints.map((p) => ({ x: p.x, z: p.z }));
    const towers = this.towers
      .filter((tw) => tw.hp > 0)
      .map((tw) => ({
        id: tw.id,
        x: tw.x,
        z: tw.z,
        type: tw.type,
        isSource: tw.id === towerId,
      }));
    const enemies = this.enemies
      .filter((e) => e.hp > 0)
      .map((e) => ({
        id: e.id,
        x: e.x,
        z: e.z,
        isBoss: !!ENEMY_STATS[e.type].isBoss,
        flying: !!e.flying,
        hpPct: e.maxHp > 0 ? Math.max(0, Math.min(1, e.hp / e.maxHp)) : 0,
      }));
    const cooldown = Math.max(0, t.orbitalLaserCooldown ?? 0);
    return {
      mapName: def.name ?? this.mapId,
      halfW,
      halfD,
      roadPoints,
      towers,
      enemies,
      blastRadius: 11.5,
      ready: t.hp > 0 && cooldown <= 0,
      cooldown,
    };
  }

  public triggerMeltdownOrbitalLaser(towerId: number, targetPos?: { x: number; z: number }) {
    const t = this.towers.find((tw) => tw.id === towerId);
    if (!t || t.type !== 'meltdown' || t.hp <= 0) return;
    if ((t.orbitalLaserCooldown ?? 0) > 0) return;
    const isM3 = this.isSandbox || getMasteryTier(this.profile, 'meltdown') >= 3;

    let sx: number;
    let sz: number;
    if (targetPos && Number.isFinite(targetPos.x) && Number.isFinite(targetPos.z)) {
      sx = targetPos.x;
      sz = targetPos.z;
    } else {
      const target = this.enemies
        .filter((e) => e.hp > 0)
        .sort((a, b) => (ENEMY_STATS[b.type].isBoss ? 1 : 0) - (ENEMY_STATS[a.type].isBoss ? 1 : 0) || b.maxHp - a.maxHp)[0];
      if (target) {
        sx = target.x;
        sz = target.z;
      } else {
        const mid = this.builtMap.pathPoints[Math.floor(this.builtMap.pathPoints.length * 0.5)];
        sx = mid ? mid.x : t.x;
        sz = mid ? mid.z : t.z;
      }
    }

    t.orbitalLaserCooldown = isM3 ? 22 : 38;
    const innerRadius = 4.8;
    const outerRadius = 11.5;

    // Dramatic orbital column + core flash + shockwave rings + explosion SFX
    this.spawnBeam(sx, 48, sz, sx, 0.2, sz, 0xf97316, 1.35);
    this.spawnBeam(sx, 48, sz, sx, 0.2, sz, 0xfef08a, 0.58);
    this.spawnBeam(sx, 48, sz, sx, 0.2, sz, 0xffffff, 0.26);
    this.spawnEmpWave(sx, 0.45, sz, outerRadius, 0xf97316, true);
    this.spawnEmpWave(sx, 0.6, sz, innerRadius, 0xfef08a, false);
    this.spawnBurstParticles(sx, 1.4, sz, 0xfbbf24, 42, 13.5);
    this.spawnBurstParticles(sx, 2.2, sz, 0xf97316, 26, 9.5);
    this.camShake = Math.max(this.camShake, 1.1);
    this.audio.playExplosion();

    let hits = 0;
    let bossHit = false;
    for (const e of this.enemies) {
      if (e.hp <= 0) continue;
      const dist = Math.hypot(e.x - sx, e.z - sz);
      if (dist > outerRadius) continue;
      const est = ENEMY_STATS[e.type];
      const direct = dist <= innerRadius;
      const orbDmg = est.isBoss
        ? Math.round(e.maxHp * (direct ? 0.75 : 0.35))
        : direct
        ? Math.max(e.hp + 250, e.maxHp)
        : Math.max(Math.round(e.maxHp * 0.65), 1400);
      this.damageEnemy(e, orbDmg, t.id, '#fef08a', false, 'rail', true, 'nuclear');
      hits += 1;
      if (est.isBoss) bossHit = true;
    }

    this.addFloatingText(
      sx,
      6.4,
      sz,
      bossHit
        ? 'ORBITAL LASER · 75% BOSS HP!'
        : hits > 0
        ? `ORBITAL STRIKE · ${hits} HIT${hits > 1 ? 'S' : ''}!`
        : 'ORBITAL STRIKE · SECTOR CLEAR',
      '#fef08a',
      1.35
    );
    this.emitSnapshot(true);
  }

  public triggerDroneSwarmAbility(towerId: number) {
    const t = this.towers.find((tw) => tw.id === towerId);
    if (!t || t.type !== 'drone_operator' || t.hp <= 0) return;
    if (!(this.isSandbox || getMasteryTier(this.profile, 'drone_operator') >= 3)) return;
    if ((t.droneSwarmCooldown ?? 0) > 0) return;
    t.droneSwarmCooldown = 35;

    // Spawn 2 Robot Dogs (ground swarmers with infinite-range laser attacks) & 3 infinite-range attack drones
    for (let i = 0; i < 2; i++) {
      this.spawnBarracksUnit(t, 'strike_trooper', 'special', (i === 0 ? -1.0 : 1.0), i * 0.6, 0.6, 0.4);
      const dog = this.units[this.units.length - 1];
      if (dog) {
        dog.range = 999;
        dog.infiniteRangeSwarm = true;
        dog.swarmLife = 18;
      }
    }
    this.spawnEmpWave(t.x, t.y + 1.0, t.z, 7.5, 0x38bdf8, false);
    // Instant infinite-range drone swarm volley hitting ALL enemies (even Hidden & Flying!)
    let hits = 0;
    for (const e of this.enemies) {
      if (e.hp <= 0 || hits >= 18) continue;
      hits += 1;
      e.revealedTimer = Math.max(e.revealedTimer, 8.0);
      this.spawnBeam(t.x, t.y + 5.0, t.z, e.x, e.y + 1.2, e.z, 0x22d3ee, 0.22);
      this.damageEnemy(e, 240 + t.topTier * 90 + t.bottomTier * 70, t.id, '#22d3ee', false, 'rail', true);
    }
    this.addFloatingText(t.x, t.y + 5.2, t.z, 'ROBOT DOGS & DRONE SWARM!', '#22d3ee', 1.3);
    this.audio.playPlace();
    this.emitSnapshot(true);
  }

  public triggerJtacVtol(towerId: number) {
    const t = this.towers.find((tw) => tw.id === towerId);
    if (!t || t.type !== 'jtac' || t.hp <= 0) return;
    if (this.vtolActive) {
      this.stopVtol();
      this.emitSnapshot(true);
      return;
    }
    if (t.topTier < 5) return;
    if ((t.vtolCooldown ?? 0) > 0) return;
    this.vtolActive = true;
    this.vtolOwnerId = t.id;
    this.vtolRemaining = this.vtolDuration;
    this.vtolElapsed = 0;
    this.vtolBombsDropped = 0;
    this.vtolBurst = 0;
    this.vtolGunCd = 0;
    this.vtolRocketCd = 1;
    const wp = t.jtacWaypoint ?? { x: t.x, z: t.z };
    this.vtolHover.set(wp.x, 7.5, wp.z);
    // Attack run comes in from behind the JTAC, through the waypoint
    this.vtolHeading.set(wp.x - t.x, 0, wp.z - t.z);
    if (this.vtolHeading.lengthSq() < 1) this.vtolHeading.set(1, 0, 0);
    this.vtolHeading.normalize();
    if (!this.vtolRig) {
      this.vtolRig = createVtolModel();
      this.scene.add(this.vtolRig.rootPivot);
    }
    this.vtolRig.rootPivot.visible = true;
    this.vtolRig.rootPivot.rotation.y = Math.atan2(this.vtolHeading.x, this.vtolHeading.z);
    this.vtolPos.copy(this.vtolHover).addScaledVector(this.vtolHeading, -34).setY(11);
    this.vtolRig.rootPivot.position.copy(this.vtolPos);
    t.vtolCooldown = this.vtolCooldownDuration;
    this.audio.playJetFlyby();
    this.addFloatingText(t.x, t.y + 6.0, t.z, 'VTOL INBOUND!', '#38bdf8', 1.35);
    this.emitComms('vtol_launch', STRIKE_CALLOUTS.vtol, 'critical');
    this.emitSnapshot(true);
  }

  private vtolPhase(): 'inbound' | 'hover' | 'egress' {
    if (this.vtolElapsed < 3) return 'inbound';
    return this.vtolRemaining > 1.5 ? 'hover' : 'egress';
  }

  private stopVtol() {
    this.vtolActive = false;
    this.vtolOwnerId = null;
    this.vtolRemaining = 0;
    this.vtolElapsed = 0;
    if (this.vtolRig) this.vtolRig.rootPivot.visible = false;
    for (const b of this.vtolBombs) {
      this.scene.remove(b.mesh);
      disposeObject3D(b.mesh);
    }
    this.vtolBombs = [];
    this.audio.setVtolHum(0);
    if (this.gunnerView === 'vtol') this.setGunnerView(null);
  }

  public callJtacTacticalStrike(towerId: number): boolean {
    if (this.phase !== 'playing') return false;
    const t = this.towers.find((tw) => tw.id === towerId && tw.type === 'jtac');
    if (!t || t.hp <= 0) return false;
    if ((t.strikeTimer ?? 0) > 0) return false;
    const st = getJTACStats(t.topTier, t.bottomTier, !!t.tier6);
    const aura = this.getRadarAura(t.x, t.z, t.type);
    const effHidden = st.hiddenDetection || aura.hidden;
    let target = this.findTarget(t.x, t.z, st.range * aura.rangeMult, t.priority, effHidden, true);
    if (!target) {
      // Allow manual JTAC tactical strike to lock the lead visible hostile on the map if none is inside sidearm range
      let bestDist = -1;
      for (const e of this.enemies) {
        if (e.hp <= 0) continue;
        if (e.hidden && !effHidden && e.revealedTimer <= 0) continue;
        if (e.dist > bestDist) {
          bestDist = e.dist;
          target = e;
        }
      }
    }
    if (!target) {
      this.addFloatingText(t.x, t.y + 2.8, t.z, 'NO HOSTILES DESIGNATED', '#fbbf24', 0.95);
      return false;
    }
    this.spawnJtacStrike(t, st, target.x, target.z);
    t.strikeTimer = Math.max(6, st.strikeCooldown);
    this.emitSnapshot(true);
    return true;
  }

  public dismissVtol() {
    if (!this.vtolActive) return;
    this.stopVtol();
    this.emitSnapshot(true);
  }

  /** HUD button and Space / right click in the gunner seat. */
  public fireVtolMissile() {
    if (this.gunnerView !== 'vtol' || this.vtolRocketCd > 0 || this.paused) return;
    this.launchVtolMissile(this.gunnerAim.x, 0.4, this.gunnerAim.z);
  }

  private launchVtolMissile(x: number, y: number, z: number) {
    const ownerId = this.vtolOwnerId ?? -1;
    this.vtolRocketCd = 1.6;
    this.audio.playRocketLaunch();
    this.spawnBeam(this.vtolPos.x, this.vtolPos.y - 0.2, this.vtolPos.z, x, y, z, 0xf97316, 0.18);
    this.spawnBurstParticles(x, y + 0.5, z, 0xf97316, 14, 6.5);
    for (const e of this.enemies) {
      if (e.hp > 0 && Math.hypot(e.x - x, e.z - z) <= 3.5) {
        this.damageEnemy(e, 260, ownerId, '#fb923c', false, 'rocket', true, 'blast');
      }
    }
  }

  private fireVtolCannon(x: number, y: number, z: number, radius: number) {
    const ownerId = this.vtolOwnerId ?? -1;
    const muzzle = this.vtolRig!.muzzlePoint.getWorldPosition(_vecA);
    this.spawnBeam(muzzle.x, muzzle.y, muzzle.z, x, y, z, 0xfde047, 0.08);
    this.spawnBurstParticles(x, y, z, 0xfde047, 3, 3);
    this.audio.playGunshot(true);
    for (const e of this.enemies) {
      if (e.hp > 0 && Math.hypot(e.x - x, e.z - z) <= radius) {
        this.damageEnemy(e, 65, ownerId, '#fde047', false, 'bullet', true, 'bullet');
      }
    }
  }

  /** 3-4 bombs walked across the waypoint during the fly-in: full damage at the core, half in the splash. */
  private dropVtolBomb(index: number) {
    const mesh = new THREE.Mesh(new THREE.CapsuleGeometry(0.16, 0.5, 2, 8), new THREE.MeshStandardMaterial({ color: 0x2f3b2f, roughness: 0.6 }));
    const to = this.vtolHover.clone().addScaledVector(this.vtolHeading, (index - 1.5) * 3.6).setY(0.2);
    this.scene.add(mesh);
    this.vtolBombs.push({ mesh, from: this.vtolPos.clone(), to, t: 0 });
    this.audio.playBombWhistle();
  }

  private updateVtolBombs(dt: number) {
    for (let i = this.vtolBombs.length - 1; i >= 0; i--) {
      const b = this.vtolBombs[i];
      b.t += dt / 0.7;
      const k = Math.min(1, b.t);
      b.mesh.position.lerpVectors(b.from, b.to, k);
      b.mesh.position.y = b.from.y + (b.to.y - b.from.y) * k * k;
      b.mesh.rotation.z = Math.PI / 2 - k;
      if (k < 1) continue;
      this.spawnBurstParticles(b.to.x, 0.8, b.to.z, 0xf97316, 22, 8);
      this.spawnEmpWave(b.to.x, 0.25, b.to.z, 4.5, 0xfb923c, true);
      this.audio.playExplosion();
      this.camShake = Math.max(this.camShake, 0.35);
      for (const e of this.enemies) {
        if (e.hp <= 0 || e.flying) continue;
        const d = Math.hypot(e.x - b.to.x, e.z - b.to.z);
        if (d > 4.5) continue;
        this.damageEnemy(e, d <= 2 ? 900 : 450, this.vtolOwnerId ?? -1, '#fb923c', false, 'airstrike', true, 'blast');
      }
      this.scene.remove(b.mesh);
      disposeObject3D(b.mesh);
      this.vtolBombs.splice(i, 1);
    }
  }


  public toggleMarksmanCaptain(towerId: number) {
    const t = this.towers.find((tw) => tw.id === towerId);
    if (!t || t.type !== 'marksman' || t.hp <= 0) return;
    if (!(this.isSandbox || getMasteryTier(this.profile, 'marksman') >= 3)) return;
    const next = !t.isMarksmanCaptain;
    // Only one Captain at a time per squad for crisp tactical choice
    for (const tw of this.towers) {
      if (tw.type === 'marksman') tw.isMarksmanCaptain = false;
    }
    t.isMarksmanCaptain = next;
    this.addFloatingText(
      t.x,
      t.y + 4.4,
      t.z,
      next ? 'CAPTAIN DESIGNATED (+25% DMG / +20% RNG)' : 'CAPTAIN CLEARED',
      next ? '#fbbf24' : '#94a3b8',
      1.15
    );
    this.emitSnapshot(true);
  }

  private getMarksmanCaptainAura(t: TowerEntity): { dmgMult: number; rangeMult: number; buffed: boolean } {
    if (!(this.isSandbox || getMasteryTier(this.profile, 'marksman') >= 3)) {
      return { dmgMult: 1, rangeMult: 1, buffed: false };
    }
    for (const cap of this.towers) {
      if (cap.type !== 'marksman' || !cap.isMarksmanCaptain || cap.hp <= 0) continue;
      if (Math.hypot(cap.x - t.x, cap.z - t.z) <= 22) {
        return { dmgMult: 1.25, rangeMult: 1.2, buffed: true };
      }
    }
    return { dmgMult: 1, rangeMult: 1, buffed: false };
  }

  private getEngineerTeslaDomeAura(x: number, z: number): { dmgReduction: number; active: boolean } {
    for (const eng of this.towers) {
      if (eng.type !== 'engineer' || eng.hp <= 0) continue;
      if (!(this.isSandbox || getMasteryTier(this.profile, 'engineer') >= 3)) continue;
      if (Math.hypot(eng.x - x, eng.z - z) <= 14.5) {
        return { dmgReduction: 0.35, active: true };
      }
    }
    return { dmgReduction: 0, active: false };
  }

  private updateVtol(dt: number) {
    if (!this.vtolActive || !this.vtolRig) return;
    this.vtolRemaining -= dt;
    this.vtolElapsed += dt;
    if (this.vtolRemaining <= 0 || this.phase !== 'playing') {
      this.stopVtol();
      return;
    }
    const rig = this.vtolRig;
    const root = rig.rootPivot;
    const t = this.vtolElapsed;
    const phase = this.vtolPhase();
    this.vtolGunCd = Math.max(0, this.vtolGunCd - dt);
    this.vtolRocketCd = Math.max(0, this.vtolRocketCd - dt);

    // Nozzle swivel: 0 = jet flight, 1 = full hover
    let hover = 1;
    let pitch = 0;
    if (t < 2) {
      // Phase 1: fast, level attack run
      hover = 0;
      const k = t / 2;
      const ease = 1 - (1 - k) * (1 - k);
      this.vtolPos.copy(this.vtolHover).addScaledVector(this.vtolHeading, -34 * (1 - ease)).setY(11);
      while (this.vtolBombsDropped < 4 && t >= 0.55 + this.vtolBombsDropped * 0.22) this.dropVtolBomb(this.vtolBombsDropped++);
    } else if (t < 3) {
      // Nose up, nozzles swing down, settle to hover height
      const k = THREE.MathUtils.smoothstep(t - 2, 0, 1);
      hover = k;
      pitch = -Math.sin((t - 2) * Math.PI) * 0.38;
      this.vtolPos.copy(this.vtolHover).setY(11 - 3.5 * k);
    } else if (phase === 'hover') {
      // Stationary over the waypoint (moves only if the JTAC sets a new one)
      const a = 1 - Math.exp(-1.6 * dt);
      this.vtolPos.x += (this.vtolHover.x - this.vtolPos.x) * a;
      this.vtolPos.z += (this.vtolHover.z - this.vtolPos.z) * a;
      this.vtolPos.y = 7.5 + Math.sin(t * 2.1) * 0.12;
    } else {
      const k = 1 - this.vtolRemaining / 1.5;
      hover = 1 - k;
      if (this.gunnerView === 'vtol') this.setGunnerView(null);
      this.vtolPos.y = 7.5 + k * k * 8;
      this.vtolPos.addScaledVector(this.vtolHeading, k * 34 * dt);
    }
    root.position.copy(this.vtolPos);
    rig.bodyPivot.rotation.x = pitch;
    for (const n of rig.nozzles) n.rotation.x = -(Math.PI / 2) * hover;
    for (const f of rig.flames) {
      f.scale.set(1, (hover > 0.5 ? 0.55 : 1.35) + Math.random() * 0.25, 1);
    }
    for (const w of rig.washes) {
      w.visible = hover > 0.7;
      w.scale.setScalar(1 + Math.random() * 0.35);
    }
    this.updateVtolBombs(dt);

    const seat = this.gunnerView === 'vtol';
    rig.rootPivot.visible = !seat;
    if (phase !== 'hover') return;

    if (seat) {
      // Player is the gunner: nose follows the sight
      root.rotation.y = lerpAngle(root.rotation.y, Math.atan2(this.gunnerAim.x - this.vtolPos.x, this.gunnerAim.z - this.vtolPos.z), 1 - Math.exp(-8 * dt));
      const shake = this.effectsQuality === 'low' ? 0 : this.camShake;
      // Sensor just ahead of and above the nose: clear of the airframe and of rooftops
      const yaw = root.rotation.y;
      this.camera.position.set(this.vtolPos.x + Math.sin(yaw) * 2.4, this.vtolPos.y + 2.6, this.vtolPos.z + Math.cos(yaw) * 2.4);
      this.camera.lookAt(this.gunnerAim.x + (Math.random() - 0.5) * shake, 0.5, this.gunnerAim.z);
      this.setGunnerFov(46);
      root.updateMatrixWorld(true);
      if (this.gunnerFiring && this.vtolGunCd <= 0) {
        this.vtolGunCd = 0.1;
        this.camShake = Math.max(this.camShake, 0.12);
        this.fireVtolCannon(this.gunnerAim.x + (Math.random() - 0.5) * 0.5, 0.4, this.gunnerAim.z + (Math.random() - 0.5) * 0.5, 1.3);
      }
      return;
    }

    // Autopilot: nearest ground or air hostile
    let target: EnemyEntity | null = null;
    let best = 16;
    for (const e of this.enemies) {
      if (e.hp <= 0) continue;
      const d = Math.hypot(e.x - this.vtolPos.x, e.z - this.vtolPos.z);
      if (d < best) {
        best = d;
        target = e;
      }
    }
    if (!target) return;
    root.rotation.y = lerpAngle(root.rotation.y, Math.atan2(target.x - this.vtolPos.x, target.z - this.vtolPos.z), 1 - Math.exp(-7 * dt));
    root.updateMatrixWorld(true);
    const ty = target.flying ? target.y + 0.4 : 1.0;
    if (this.vtolGunCd <= 0) {
      this.vtolBurst = (this.vtolBurst + 1) % 6;
      this.vtolGunCd = this.vtolBurst === 0 ? 0.55 : 0.08; // six-round bursts
      this.fireVtolCannon(target.x, ty, target.z, 0.8);
    }
    if (this.vtolRocketCd <= 0) this.launchVtolMissile(target.x, ty, target.z);
  }

  private disposeSaviorCutsceneMeshes() {
    if (this.saviorMinerRig) {
      this.scene.remove(this.saviorMinerRig.rootPivot);
      disposeObject3D(this.saviorMinerRig.rootPivot);
      this.saviorMinerRig = null;
    }
    if (this.saviorPortalRing) {
      this.scene.remove(this.saviorPortalRing);
      this.saviorPortalRing.geometry.dispose();
      (this.saviorPortalRing.material as THREE.Material).dispose();
      this.saviorPortalRing = null;
    }
    if (this.saviorBeam) {
      this.scene.remove(this.saviorBeam);
      this.saviorBeam.geometry.dispose();
      (this.saviorBeam.material as THREE.Material).dispose();
      this.saviorBeam = null;
    }
  }

  public skipSaviorCutscene() {
    if (!this.saviorCutsceneActive) return;
    this.finishSaviorCutscene();
  }

  private startSaviorCutscene() {
    if (this.saviorCutsceneActive) return;
    this.ac130Active = false;
    this.ac130Firing = false;
    this.stopVtol();
    if (this.ac130Rig) this.ac130Rig.rootPivot.visible = false;
    this.paused = false;
    this.selectedTowerId = null;
    this.selectedBuild = null;
    this.updateSelectedRing();
    this.saviorCutsceneActive = true;
    this.saviorCutsceneElapsed = 0;
    this.saviorRewardGranted = false;

    // Anchor right beside the current drone view (clamped comfortably onto the base apron)
    this.saviorAnchor.set(
      THREE.MathUtils.clamp(this.dronePos.x, -16, 16),
      0,
      THREE.MathUtils.clamp(this.dronePos.z, -10, 10)
    );
    this.saviorBaseCamPos.copy(this.camera.position);
    this.saviorBaseCamTarget.copy(this.camTarget);

    this.disposeSaviorCutsceneMeshes();

    // Real 3D max-tier Void Miner model emerging from the Void rift!
    const miner = createVoidMinerModel(5);
    miner.rootPivot.position.set(this.saviorAnchor.x + 3.2, -3.5, this.saviorAnchor.z - 0.8);
    miner.rootPivot.rotation.y = Math.atan2(-3.2, 0.8);
    miner.rootPivot.visible = false;
    this.scene.add(miner.rootPivot);
    this.saviorMinerRig = miner;

    // Swirling fuchsia-violet Void Rift portal ring
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(1.1, 2.2, 32),
      new THREE.MeshBasicMaterial({
        color: 0xe879f9,
        transparent: true,
        opacity: 0.0,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(this.saviorAnchor.x + 3.2, 0.16, this.saviorAnchor.z - 0.8);
    ring.visible = false;
    this.scene.add(ring);
    this.saviorPortalRing = ring;

    // Healing Void Essence tether beam between drill and drone
    const beam = new THREE.Mesh(
      new THREE.CylinderGeometry(0.14, 0.24, 1, 10),
      new THREE.MeshBasicMaterial({
        color: 0xf0abfc,
        transparent: true,
        opacity: 0.85,
        depthWrite: false,
      })
    );
    beam.visible = false;
    this.scene.add(beam);
    this.saviorBeam = beam;

    this.audio.playExplosion();
    this.camShake = 0.7;
    this.emitSnapshot(true);
  }

  private updateSaviorCutscene(dt: number) {
    if (!this.saviorCutsceneActive) return;
    this.saviorCutsceneElapsed += dt;
    const t = this.saviorCutsceneElapsed;
    const ax = this.saviorAnchor.x;
    const az = this.saviorAnchor.z;

    // Beat 1 (0 - 2.8s): Drone loses power, cone flickers red & shuts off, crashes down
    if (t < 2.8) {
      const p = t / 2.8;
      const fallP = Math.max(0, (p - 0.32) / 0.68);
      const easeFall = fallP * fallP;
      this.dronePos.set(
        ax + Math.sin(t * 9) * (1 - fallP) * 0.6,
        THREE.MathUtils.lerp(7.5, 0.9, easeFall),
        az + Math.cos(t * 7) * (1 - fallP) * 0.4
      );
      this.commanderDrone.rootPivot.visible = true;
      this.commanderDrone.rootPivot.position.copy(this.dronePos);
      this.commanderDrone.bodyPivot.rotation.z = Math.sin(t * 14) * 0.35 + fallP * 0.42;
      this.commanderDrone.bodyPivot.rotation.x = fallP * 0.38;
      const spinSpeed = Math.max(0, 20 * (1 - p * 1.15));
      for (const r of this.commanderDrone.rotors) r.rotation.y += dt * spinSpeed;

      const flicker = Math.sin(t * 36) > -0.1 && p < 0.78;
      (this.commanderDrone.scanCone.material as THREE.MeshBasicMaterial).color.setHex(0xef4444);
      (this.commanderDrone.scanRing.material as THREE.MeshBasicMaterial).color.setHex(0xef4444);
      this.commanderDrone.scanCone.visible = flicker;
      this.commanderDrone.scanRing.visible = flicker;
      this.commanderDrone.scanRing.position.set(this.dronePos.x, 0.16, this.dronePos.z);

      if (Math.random() < dt * 10) {
        this.spawnBurstParticles(this.dronePos.x, this.dronePos.y, this.dronePos.z, 0xf97316, 4, 4.2);
      }
      if (fallP > 0.92 && Math.random() < dt * 8) {
        this.spawnBurstParticles(this.dronePos.x, 0.6, this.dronePos.z, 0x475569, 4, 3.0);
      }

      // Zoom camera smoothly toward the failing drone
      const desiredCam = new THREE.Vector3(ax - 7.5, 6.2, az + 9.5);
      this.camera.position.lerp(desiredCam, 1 - Math.exp(-3.2 * dt));
      this.camera.lookAt(this.dronePos.x, this.dronePos.y, this.dronePos.z);
    }
    // Beat 2 (2.8 - 5.8s): Void rift portal tears open & real 3D Void Miner emerges!
    else if (t < 5.8) {
      const p = (t - 2.8) / 3.0;
      const easeOut = 1 - Math.pow(1 - p, 3);
      this.dronePos.set(ax, 0.85, az);
      this.commanderDrone.rootPivot.position.copy(this.dronePos);
      this.commanderDrone.bodyPivot.rotation.set(0.36, 0, 0.42);
      this.commanderDrone.scanCone.visible = false;
      this.commanderDrone.scanRing.visible = false;

      if (this.saviorPortalRing) {
        this.saviorPortalRing.visible = true;
        this.saviorPortalRing.scale.setScalar(0.4 + easeOut * 1.1);
        this.saviorPortalRing.rotation.z += dt * 3.5;
        (this.saviorPortalRing.material as THREE.MeshBasicMaterial).opacity = Math.min(0.85, p * 1.6);
      }
      if (this.saviorMinerRig) {
        this.saviorMinerRig.rootPivot.visible = true;
        this.saviorMinerRig.drillCone.rotation.z += dt * 16;
        const emergeX = THREE.MathUtils.lerp(ax + 3.4, ax + 2.35, Math.max(0, (p - 0.35) / 0.65));
        const emergeY = THREE.MathUtils.lerp(-2.8, 0, Math.min(1, p * 1.45));
        this.saviorMinerRig.rootPivot.position.set(emergeX, emergeY, az - 0.5);
        this.saviorMinerRig.rootPivot.rotation.y = Math.atan2(ax - emergeX, az - (az - 0.5));
      }
      if (Math.random() < dt * 12) {
        this.spawnBurstParticles(ax + 3.2, 0.45, az - 0.8, 0xe879f9, 4, 4.8);
      }

      const desiredCam = new THREE.Vector3(ax - 2.2, 4.6, az + 9.2);
      this.camera.position.lerp(desiredCam, 1 - Math.exp(-3.0 * dt));
      this.camera.lookAt(ax + 1.2, 1.5, az - 0.3);
    }
    // Beat 3 (5.8 - 9.2s): Void Miner revs drill & channels Void Essence tether to revive the drone!
    else if (t < 9.2) {
      const p = (t - 5.8) / 3.4;
      const reviveEase = 1 - Math.pow(1 - p, 2);
      this.dronePos.set(ax, THREE.MathUtils.lerp(0.85, 3.8, Math.max(0, (p - 0.25) / 0.75)), az);
      this.commanderDrone.rootPivot.position.copy(this.dronePos);
      this.commanderDrone.bodyPivot.rotation.set(
        THREE.MathUtils.lerp(0.36, 0, reviveEase),
        0,
        THREE.MathUtils.lerp(0.42, 0, reviveEase)
      );
      for (const r of this.commanderDrone.rotors) r.rotation.y += dt * (4 + reviveEase * 24);

      const coneCol = p < 0.55 ? 0xe879f9 : 0x38bdf8;
      (this.commanderDrone.scanCone.material as THREE.MeshBasicMaterial).color.setHex(coneCol);
      (this.commanderDrone.scanRing.material as THREE.MeshBasicMaterial).color.setHex(coneCol);
      this.commanderDrone.scanCone.visible = p > 0.22;
      this.commanderDrone.scanRing.visible = p > 0.22;
      this.commanderDrone.scanRing.position.set(this.dronePos.x, 0.16, this.dronePos.z);

      if (this.saviorMinerRig) {
        this.saviorMinerRig.drillCone.rotation.z += dt * 36;
        const mPos = this.saviorMinerRig.rootPivot.position;
        if (this.saviorBeam) {
          this.saviorBeam.visible = true;
          const start = new THREE.Vector3(mPos.x - 0.55, mPos.y + 1.45, mPos.z + 0.15);
          const end = new THREE.Vector3(this.dronePos.x, this.dronePos.y, this.dronePos.z);
          const mid = start.clone().add(end).multiplyScalar(0.5);
          const len = Math.max(0.1, start.distanceTo(end));
          this.saviorBeam.position.copy(mid);
          this.saviorBeam.scale.set(1 + Math.sin(t * 28) * 0.25, len, 1 + Math.sin(t * 28) * 0.25);
          this.saviorBeam.quaternion.setFromUnitVectors(
            new THREE.Vector3(0, 1, 0),
            end.clone().sub(start).normalize()
          );
        }
      }
      if (Math.random() < dt * 16) {
        this.spawnBurstParticles(this.dronePos.x, this.dronePos.y, this.dronePos.z, p < 0.55 ? 0xe879f9 : 0x38bdf8, 5, 5.2);
      }

      const desiredCam = new THREE.Vector3(ax - 5.2, 4.4, az + 8.6);
      this.camera.position.lerp(desiredCam, 1 - Math.exp(-3.0 * dt));
      this.camera.lookAt(ax + 0.9, 2.2, az - 0.2);
    }
    // Beat 4 (9.2 - 11.8s): Hero pose, fireworks, and Void Miner Unlocked stamp!
    else {
      if (this.saviorBeam) this.saviorBeam.visible = false;
      if (this.saviorPortalRing) this.saviorPortalRing.visible = false;
      this.dronePos.set(ax + 0.4, 4.1 + Math.sin(t * 4) * 0.22, az + 0.2);
      this.commanderDrone.rootPivot.position.copy(this.dronePos);
      this.commanderDrone.bodyPivot.rotation.set(0, 0, Math.sin(t * 2.5) * 0.08);
      for (const r of this.commanderDrone.rotors) r.rotation.y += dt * 28;
      this.commanderDrone.scanCone.visible = true;
      this.commanderDrone.scanRing.visible = true;
      (this.commanderDrone.scanCone.material as THREE.MeshBasicMaterial).color.setHex(0x38bdf8);
      (this.commanderDrone.scanRing.material as THREE.MeshBasicMaterial).color.setHex(0x38bdf8);
      this.commanderDrone.scanRing.position.set(this.dronePos.x, 0.16, this.dronePos.z);

      if (this.saviorMinerRig) {
        this.saviorMinerRig.drillCone.rotation.z += dt * 18;
      }

      if (!this.saviorRewardGranted) {
        this.saviorRewardGranted = true;
        this.audio.playVictoryFanfare();
        for (let i = 0; i < 4; i++) this.spawnFireworkRocket();
      }
      if (Math.random() < dt * 2.5) this.spawnFireworkRocket();

      const orbitAng = (t - 9.2) * 0.55;
      const desiredCam = new THREE.Vector3(ax + Math.sin(orbitAng) * 8.5, 4.8, az + Math.cos(orbitAng) * 9.5);
      this.camera.position.lerp(desiredCam, 1 - Math.exp(-2.8 * dt));
      this.camera.lookAt(ax + 1.2, 2.1, az - 0.1);
    }

    if (t >= this.saviorCutsceneDuration) {
      this.finishSaviorCutscene();
    }
  }

  private finishSaviorCutscene() {
    this.saviorCutsceneActive = false;
    this.disposeSaviorCutsceneMeshes();
    this.applyMapAtmosphere();
    this.resetCamera();

    // Unlock Void Miner + award Savior badge & bonus Credits!
    if (!this.isSandbox) {
      if (!this.profile.unlockedTowers.includes('void_miner')) {
        this.profile.unlockedTowers.push('void_miner');
      }
      if (!this.profile.earnedBadges.includes(VOID_SAVIOR_BADGE_ID)) {
        this.profile.earnedBadges.push(VOID_SAVIOR_BADGE_ID);
      }
      this.profile.credits += 1000;
      this.matchCreditsEarned += 1000;
      this.persistProfile();
    }

    this.triggerVictoryCelebration(true);
  }

  public startHarborLeviathan() {
    this.setLobbyBackdrop('map');
    this.audio.unlock();
    this.activeChallenge = null;
    this.activeNightmareChapter = null;
    this.isProjectMire = false;
    this.isHarborLeviathan = true;
    this.isStormSurge = false;
    this.isDetour = false;
    this.difficulty = 'elite';
    this.isSandbox = false;
    const hMap: MapId = 'harbor';
    if (this.mapId !== hMap) {
      this.mapId = hMap;
      this.clearEntities();
      this.scene.remove(this.builtMap.group);
      this.builtMap.dispose();
      this.builtMap = buildMap(MAP_DEFINITIONS[hMap], this.textures);
      this.applyMapAtmosphere();
      this.scene.add(this.builtMap.group);
      this.resetCamera();
    } else {
      this.clearEntities();
    }
    this.resetMatchState();
    this.cash = 2200;
    this.baseHp = 280;
    this.maxBaseHp = 280;
    this.baseOverheal = 0;
    this.phase = 'playing';
    this.profile.stats.gamesPlayed += 1;
    this.persistProfile();
    this.emitSnapshot(true);
  }

  private getActiveWaves() {
    if (this.activeNightmareChapter) return getNightmareChapterWaves(this.activeNightmareChapter.chapter);
    if (this.isDetour) return DETOUR_WAVES;
    if (this.isStormSurge) return STORM_SURGE_WAVES;
    if (this.isProjectMire) return PROJECT_MIRE_WAVES;
    if (this.isHarborLeviathan) return HARBOR_LEVIATHAN_WAVES;
    return getWavesForDifficulty(this.difficulty);
  }

  public toggleNormalModifier(modifierId: string) {
    const isCustom = CUSTOM_MODIFIERS.some((m) => m.id === modifierId);
    if (!isCustom && !this.profile.unlockedModifiers.includes(modifierId)) return;
    if (this.activeNormalModifiers.includes(modifierId)) {
      this.activeNormalModifiers = this.activeNormalModifiers.filter((id) => id !== modifierId);
    } else {
      this.activeNormalModifiers.push(modifierId);
    }
    this.emitSnapshot(true);
  }

  public startCustomChallengePreset(presetId: string) {
    const preset = CUSTOM_CHALLENGE_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    this.isSandbox = false;
    this.activeChallenge = null;
    this.activeNormalModifiers = [...preset.modifierIds];
    this.startGame(preset.mapId, preset.difficulty, false);
  }

  private getEffectiveModifiers(): ChallengeModifiers | null {
    if (this.activeNightmareChapter) return this.activeNightmareChapter.modifiers;
    if (this.activeChallenge) return this.activeChallenge.modifiers;
    if (this.isSandbox || this.activeNormalModifiers.length === 0) return null;
    return combineChallengeModifiers(this.activeNormalModifiers);
  }

  private getModifierRewardMult(): number {
    if (this.activeNightmareChapter || this.activeChallenge || this.isSandbox) return 1;
    return 1 + getModifierBonusPct(this.activeNormalModifiers) / 100;
  }

  private getTowerCostMult(): number {
    return this.getEffectiveModifiers()?.towerCostMult ?? 1;
  }

  public setTowerKeybind(type: TowerType, code: string) {
    if (!code || code === 'Escape') return;
    const prev = this.profile.keybinds.towers[type];
    if (prev === code) return;
    // Swap if another tower or airstrike already uses this key
    const allTowers = Object.keys(this.profile.keybinds.towers) as TowerType[];
    for (const other of allTowers) {
      if (other !== type && this.profile.keybinds.towers[other] === code) {
        this.profile.keybinds.towers[other] = prev;
      }
    }
    if (this.profile.keybinds.airstrike === code) {
      this.profile.keybinds.airstrike = prev;
    }
    this.profile.keybinds.towers[type] = code;
    this.persistProfile();
    this.emitSnapshot(true);
  }

  public setAirstrikeKeybind(code: string) {
    if (!code || code === 'Escape') return;
    const prev = this.profile.keybinds.airstrike;
    if (prev === code) return;
    const allTowers = Object.keys(this.profile.keybinds.towers) as TowerType[];
    for (const other of allTowers) {
      if (this.profile.keybinds.towers[other] === code) {
        this.profile.keybinds.towers[other] = prev;
      }
    }
    this.profile.keybinds.airstrike = code;
    this.persistProfile();
    this.emitSnapshot(true);
  }

  public resetKeybinds() {
    this.profile.keybinds = cloneDefaultKeybinds();
    this.persistProfile();
    this.emitSnapshot(true);
  }

  public addSandboxCash(amount = 10000) {
    if (this.phase !== 'playing' || !this.isSandbox) return;
    this.cash += amount;
    this.addFloatingText(this.camTarget.x, 5.0, this.camTarget.z, `+$${amount.toLocaleString()}`, '#4ade80', 1.15);
    this.audio.playPlace();
    this.emitSnapshot(true);
  }

  public spawnSandboxWave() {
    if (this.phase !== 'playing' || !this.isSandbox) return;
    const waves = this.getActiveWaves();
    if (this.wave >= waves.length) return;
    this.enqueueWave(this.wave + 1, this.waveActive ? this.waveClock : 0);
  }

  public setLobbyBackdrop(mode: 'map' | 'throne' | 'forge' | 'bounty' | 'command') {
    if (this.lobbyBackdrop === mode) return;
    this.lobbyBackdrop = mode;
    if (mode === 'command' && this.phase === 'title') this.audio.startBaseAmbience();
    else this.audio.stopBaseAmbience();
    if (mode === 'throne' && this.phase === 'title') {
      if (!this.throneRoom) {
        this.throneRoom = buildThroneRoomScene();
        this.scene.add(this.throneRoom.group);
      }
      if (this.forgeFactory) this.forgeFactory.group.visible = false;
      if (this.bountyBackdrop) this.bountyBackdrop.group.visible = false;
      this.builtMap.group.visible = false;
      this.hemiLight.visible = false;
      this.sunLight.visible = false;
      this.rimLight.visible = false;
      this.throneRoom.group.visible = true;
      if (this.commandLobby) this.commandLobby.group.visible = false;
      this.scene.background = new THREE.Color(0x0c0812);
      this.scene.fog = new THREE.FogExp2(0x130c1d, 0.024);
    } else if (mode === 'forge' && this.phase === 'title') {
      if (!this.forgeFactory) {
        this.forgeFactory = buildForgeFactoryScene();
        this.scene.add(this.forgeFactory.group);
        this.mountForgeShowcaseModel(this.forgeShowcaseType);
      }
      if (this.throneRoom) this.throneRoom.group.visible = false;
      if (this.commandLobby) this.commandLobby.group.visible = false;
      if (this.bountyBackdrop) this.bountyBackdrop.group.visible = false;
      this.builtMap.group.visible = false;
      this.hemiLight.visible = false;
      this.sunLight.visible = false;
      this.rimLight.visible = false;
      this.forgeFactory.group.visible = true;
      this.scene.background = new THREE.Color(0x0a0d14);
      this.scene.fog = new THREE.FogExp2(0x10141e, 0.022);
    } else if (mode === 'bounty' && this.phase === 'title') {
      if (!this.bountyBackdrop) {
        this.bountyBackdrop = createBountyBackdrop();
        this.scene.add(this.bountyBackdrop.group);
      }
      if (this.throneRoom) this.throneRoom.group.visible = false;
      if (this.commandLobby) this.commandLobby.group.visible = false;
      if (this.forgeFactory) this.forgeFactory.group.visible = false;
      this.builtMap.group.visible = false;
      this.hemiLight.visible = false;
      this.sunLight.visible = false;
      this.rimLight.visible = false;
      this.bountyBackdrop.group.visible = true;
      this.scene.background = new THREE.Color(0x2d1812);
      this.scene.fog = new THREE.FogExp2(0x4a2618, 0.02);
    } else if (mode === 'command' && this.phase === 'title') {
      if (!this.commandLobby) {
        this.commandLobby = buildCommandLobbyScene({
          onFootstep: () => this.audio.playLobbyFootstep(this.keysPressed.has('ShiftLeft') || this.keysPressed.has('ShiftRight')),
          onPromptChange: (p) => this.lobbyPromptCb?.(p),
          onArriveStation: (id) => this.lobbyStationCb?.(id),
        });
        this.commandLobby.setKeys(this.keysPressed);
        this.commandLobby.setQuality(this.effectsQuality);
        this.scene.add(this.commandLobby.group);
      }
      if (this.throneRoom) this.throneRoom.group.visible = false;
      if (this.forgeFactory) this.forgeFactory.group.visible = false;
      if (this.bountyBackdrop) this.bountyBackdrop.group.visible = false;
      this.builtMap.group.visible = false;
      this.hemiLight.visible = false;
      this.sunLight.visible = false;
      this.rimLight.visible = false;
      this.commandLobby.group.visible = true;
      this.scene.background = new THREE.Color(0xd8dfe6);
      this.scene.fog = new THREE.FogExp2(0xe2e4df, 0.0024);
      this.syncCommandLobbyProfile();
      this.syncLobbyDamageState();
    } else {
      if (this.throneRoom) this.throneRoom.group.visible = false;
      if (this.commandLobby) this.commandLobby.group.visible = false;
      if (this.forgeFactory) this.forgeFactory.group.visible = false;
      if (this.bountyBackdrop) this.bountyBackdrop.group.visible = false;
      this.builtMap.group.visible = true;
      this.hemiLight.visible = true;
      this.sunLight.visible = true;
      this.rimLight.visible = true;
      this.applyMapAtmosphere();
      if (this.phase === 'title') {
        this.resetCamera();
      }
    }
  }

  private mountForgeShowcaseModel(type: 'cobalt_9' | 'headhunter' | 'starbreaker') {
    if (!this.forgeFactory) return;
    while (this.forgeFactory.showcaseAnchor.children.length > 0) {
      const child = this.forgeFactory.showcaseAnchor.children[0];
      this.forgeFactory.showcaseAnchor.remove(child);
      disposeObject3D(child);
    }
    const model =
      type === 'headhunter'
        ? createHeadhunterModel(3, 0).rootPivot
        : type === 'starbreaker'
        ? createStarbreakerModel(0, 0, this.getEquippedMod('starbreaker')).rootPivot
        : createCobalt9Model(0, 0, this.getEquippedMod('cobalt_9')).rootPivot;
    this.forgeFactory.showcaseAnchor.add(model);
  }

  public setForgeShowcaseTower(type: 'cobalt_9' | 'headhunter' | 'starbreaker') {
    if (this.forgeShowcaseType === type) return;
    this.forgeShowcaseType = type;
    if (this.forgeFactory) {
      this.mountForgeShowcaseModel(type);
    }
  }

  // ── Armory // Mod Bay (Starbreaker + Cobalt-9 + Vanguard Mech + Shotgunner) ──────────────

  public getEquippedMod(towerType: ModBayTowerType): TowerModId {
    return (this.profile.equippedMods?.[towerType] as TowerModId | undefined) ?? 'default';
  }

  public isModUnlocked(towerType: ModBayTowerType, modId: TowerModId): boolean {
    if (modId === 'default') return true;
    return !!(this.profile.unlockedMods?.[towerType] ?? []).includes(modId);
  }

  public unlockTowerMod(towerType: ModBayTowerType, modId: TowerModId): boolean {
    if (modId === 'default') return true;
    const def = getModDef(towerType, modId);
    if (this.isModUnlocked(towerType, modId)) return true;
    const lvl = getLevelFromXp(this.profile.xp).level;
    const kills = towerType === 'starbreaker'
      ? (this.profile.starbreakerKills ?? 0)
      : towerType === 'cobalt_9'
      ? (this.profile.cobalt9Kills ?? 0)
      : towerType === 'shotgunner'
      ? (this.profile.shotgunnerKills ?? 0)
      : (this.profile.vanguardMechKills ?? 0);
    const wins = towerType === 'starbreaker'
      ? (this.profile.starbreakerWins ?? 0)
      : towerType === 'cobalt_9'
      ? (this.profile.cobalt9Wins ?? 0)
      : towerType === 'shotgunner'
      ? (this.profile.shotgunnerWins ?? 0)
      : (this.profile.vanguardMechWins ?? 0);
    if (lvl < def.unlock.accountLevel || kills < def.unlock.kills || wins < def.unlock.wins || this.profile.credits < def.unlock.credits) {
      return false;
    }
    this.profile.credits -= def.unlock.credits;
    if (!this.profile.unlockedMods) {
      this.profile.unlockedMods = { starbreaker: ['default'], cobalt_9: ['default'], vanguard_mech: ['default'], shotgunner: ['default'] };
    }
    const list = this.profile.unlockedMods[towerType] ?? ['default'];
    if (!list.includes(modId)) list.push(modId);
    this.profile.unlockedMods[towerType] = list;
    this.persistProfile();
    this.emitSnapshot(true);
    return true;
  }

  public equipTowerMod(towerType: ModBayTowerType, modId: TowerModId): boolean {
    if (!this.isModUnlocked(towerType, modId)) return false;
    if (!this.profile.equippedMods) {
      this.profile.equippedMods = { starbreaker: 'default', cobalt_9: 'default', vanguard_mech: 'default', shotgunner: 'default' };
    }
    this.profile.equippedMods[towerType] = modId;
    this.persistProfile();
    if (this.forgeFactory && this.forgeShowcaseType === towerType) {
      this.mountForgeShowcaseModel(towerType);
    }
    this.emitSnapshot(true);
    return true;
  }

  private getEffectiveTowerPlaceCost(type: TowerType): number {
    if (hasModBay(type)) {
      const mod = getModDef(type, this.getEquippedMod(type));
      return Math.round(mod.placeCost * this.getTowerCostMult());
    }
    return Math.round(TOWER_CONFIGS[type].cost * this.getTowerCostMult());
  }

  // ── Walkable command lobby + Global Campaign ──────────────────────────────

  public setLobbyListeners(opts: {
    onPrompt?: (p: LobbyActivePrompt | null) => void;
    onStation?: (id: LobbyStationId) => void;
  }) {
    this.lobbyPromptCb = opts.onPrompt ?? null;
    this.lobbyStationCb = opts.onStation ?? null;
  }

  /** While a menu/modal is open the Commander stands still and key presses are ignored by the lobby. */
  /** Virtual move stick for touch: x/y in -1..1 (y>0 = pull back). Maps onto the same WASD path as the keyboard. */
  public setLobbyStick(x: number, y: number) {
    const set = (code: string, on: boolean) => (on ? this.keysPressed.add(code) : this.keysPressed.delete(code));
    set('KeyW', y < -0.3);
    set('KeyS', y > 0.3);
    set('KeyA', x < -0.3);
    set('KeyD', x > 0.3);
    set('ShiftLeft', Math.hypot(x, y) > 0.92);
  }

  public setLobbyInputPaused(paused: boolean) {
    this.lobbyInputPaused = paused;
    if (paused) this.keysPressed.clear();
  }

  public setLobbyBlueprint(target: 'cobalt_9' | 'headhunter' | 'vanguard_mech' | 'starbreaker') {
    if (this.lobbyBlueprint === target) return;
    this.lobbyBlueprint = target;
    this.syncCommandLobbyProfile();
  }

  public focusLobbyStation(id: LobbyStationId | null, autoInteract = false) {
    this.commandLobby?.focusStation(id, autoInteract);
  }

  public resetLobbyCommander() {
    this.commandLobby?.resetCommander();
  }

  public triggerLobbyDeployDriveOff(onDone: () => void) {
    if (this.commandLobby?.triggerDeployDriveOff) {
      this.lobbyInputPaused = true;
      this.keysPressed.clear();
      this.commandLobby.triggerDeployDriveOff(() => {
        onDone();
      });
    } else {
      onDone();
    }
  }

  /** Push level / loadout / blueprint progress into the 3D lobby (locks, turntables, forge pedestal). */
  public syncCommandLobbyProfile() {
    if (!this.commandLobby) return;
    const p = this.profile;
    this.commandLobby.syncProfileState({
      accountLevel: getLevelFromXp(p.xp).level,
      equippedTowers: p.equippedTowers,
      activeBlueprint: this.lobbyBlueprint,
      blueprintProgress: getForgeBlueprintProgress(
        p.materials as Parameters<typeof getForgeBlueprintProgress>[0],
        p.unlockedTowers,
        this.lobbyBlueprint,
        p.forgeAssembledParts
      ),
      createTowerPreview: (type) => {
        try {
          return this.createTowerPreviewRoot(type);
        } catch {
          return null;
        }
      },
    });
  }

  private isCommandLobbyActive() {
    return this.phase === 'title' && this.lobbyBackdrop === 'command' && !!this.commandLobby;
  }

  /** Launch a campaign map node (or a sandbox run on its map). Returns false if gated. */
  public startCampaignNode(node: CampaignMapNode, isSandbox = false): boolean {
    if (this.profile.equippedTowers.length === 0) return false;
    const level = getLevelFromXp(this.profile.xp).level;
    if (isSandbox) {
      if (!isSandboxUnlocked(level)) return false;
    } else if (!isCampaignNodeUnlocked(node, this.profile.completedCampaignNodes ?? [], level)) {
      return false;
    }
    this.startGame(node.baseMapId, node.difficulty, isSandbox);
    if (this.phase !== 'playing') return false;
    this.activeCampaignNode = node;
    this.applyCampaignTheme(node);
    this.emitSnapshot(true);
    return true;
  }

  public getActiveCampaignNode(): CampaignMapNode | null {
    return this.activeCampaignNode;
  }

  private clearCampaignVisuals() {
    const hadTheme = this.activeCampaignNode !== null || this.campaignRestore.length > 0;
    this.activeCampaignNode = null;
    for (const r of this.campaignRestore) {
      r.mesh.material = r.material;
      r.clone.dispose();
    }
    this.campaignRestore = [];
    if (this.campaignSunColor) {
      this.sunLight.color.copy(this.campaignSunColor);
      this.campaignSunColor = null;
    }
    if (hadTheme && this.phase !== 'title') this.applyMapAtmosphere();
    if (this.campaignFx) {
      this.scene.remove(this.campaignFx.group);
      this.campaignFx.dispose();
      this.campaignFx = null;
    }
  }

  /** Re-skin the underlying map for a campaign node: sky/fog, ground & water tint, weather and a themed perimeter. */
  private applyCampaignTheme(node: CampaignMapNode) {
    const t: CampaignThemeOverride = node.theme;
    this.scene.background = new THREE.Color(t.skyColor);
    this.scene.fog = new THREE.FogExp2(t.fogColor, t.fogDensity * 0.7); // lighter so the perimeter reads from the tactical camera
    const ground = this.builtMap.group.getObjectByName('ground') as THREE.Mesh | undefined;
    if (ground) {
      // Clone so the shared map material of other runs is not tinted permanently
      const orig = ground.material as THREE.MeshStandardMaterial;
      const mat = orig.clone();
      mat.color.setHex(t.groundColor);
      this.campaignRestore.push({ mesh: ground, material: orig, clone: mat });
      ground.material = mat;
    }
    for (const w of this.builtMap.waterMeshes) {
      const m = w.material as THREE.MeshStandardMaterial;
      if (m && m.color) {
        const clone = m.clone();
        clone.color.setHex(t.waterColor);
        this.campaignRestore.push({ mesh: w, material: m, clone });
        w.material = clone;
      }
    }
    if (!this.campaignSunColor) this.campaignSunColor = this.sunLight.color.clone();
    this.sunLight.color.lerp(new THREE.Color(t.accentColor), 0.22);
    if (this.campaignFx) {
      this.scene.remove(this.campaignFx.group);
      this.campaignFx.dispose();
    }
    this.campaignFx = buildCampaignFx(node, this.effectsQuality === 'low');
    this.scene.add(this.campaignFx.group);
  }

  private handleCampaignVictory() {
    const node = this.activeCampaignNode;
    if (!node || this.isSandbox) return;
    const done = this.profile.completedCampaignNodes ?? (this.profile.completedCampaignNodes = []);
    const firstClear = !done.includes(node.key);
    if (firstClear) {
      done.push(node.key);
      this.profile.credits += node.rewardCredits;
      this.matchCreditsEarned += node.rewardCredits;
      for (const [mat, amt] of Object.entries(node.rewardMaterials ?? {})) {
        const key = mat as keyof typeof this.profile.materials;
        this.profile.materials[key] = (this.profile.materials[key] ?? 0) + (amt ?? 0);
      }
      this.addFloatingText(0, 8.2, 0, `CAMPAIGN: ${node.name.toUpperCase()} SECURED · +${node.rewardCredits} CR`, '#f0ad42', 1.2);
    }
    const op = CAMPAIGN_OPERATIONS[node.difficulty];
    const claimed = this.profile.claimedOperationBonuses ?? (this.profile.claimedOperationBonuses = []);
    const bonusKey = `${node.difficulty}:all_fronts`;
    if (isAllFrontsCleared(node.difficulty, done) && !claimed.includes(bonusKey)) {
      claimed.push(bonusKey);
      this.profile.credits += op.allFrontsBonusCredits;
      this.matchCreditsEarned += op.allFrontsBonusCredits;
      for (const [mat, amt] of Object.entries(op.allFrontsBonusMaterials)) {
        const key = mat as keyof typeof this.profile.materials;
        this.profile.materials[key] = (this.profile.materials[key] ?? 0) + (amt ?? 0);
      }
      this.addFloatingText(0, 9.8, 0, `${op.codename}: ALL THREE FRONTS CLEARED · +${op.allFrontsBonusCredits} CR BONUS`, '#9ec278', 1.3);
    }
    this.persistProfile();
  }

  public startGame(mapId?: MapId, difficulty?: DifficultyId, isSandbox = false) {
    if (this.profile.equippedTowers.length === 0) return;
    this.setLobbyBackdrop('map');
    this.audio.unlock();
    this.activeChallenge = null;
    this.activeNightmareChapter = null;
    this.isProjectMire = false;
    this.isStormSurge = false;
    this.isDetour = false;
    if (difficulty) this.difficulty = difficulty;
    this.isSandbox = isSandbox;
    const targetMap = mapId ?? this.mapId;
    const mustStripNightmareCave = targetMap === 'desert_outpost' && !!this.builtMap.missingCave;
    if ((mapId && mapId !== this.mapId) || mustStripNightmareCave) {
      this.mapId = targetMap;
      this.clearEntities();
      this.scene.remove(this.builtMap.group);
      this.builtMap.dispose();
      this.builtMap = buildMap(MAP_DEFINITIONS[targetMap], this.textures, { includeVoidCave: false });
      this.applyMapAtmosphere();
      this.scene.add(this.builtMap.group);
      this.resetCamera();
      this.resetMatchState();
    } else {
      this.clearEntities();
      this.resetMatchState();
    }
    this.phase = 'playing';
    if (!this.isSandbox) {
      this.profile.stats.gamesPlayed += 1;
      this.persistProfile();
    }
    this.emitSnapshot(true);
  }

  public equipChallengeLoadout(challengeId: string): boolean {
    const ch = CHALLENGES.find((c) => c.id === challengeId);
    if (!ch) return false;
    const allUnlocked = ch.allowedTowers.every((t) => this.profile.unlockedTowers.includes(t));
    if (!allUnlocked) return false;
    this.profile.equippedTowers = [...ch.allowedTowers];
    this.persistProfile();
    this.emitSnapshot(true);
    return true;
  }

  public startChallenge(challengeId: string) {
    const ch = CHALLENGES.find((c) => c.id === challengeId);
    if (!ch) return;
    const status = getChallengeLoadoutStatus(ch, this.profile);
    if (status.lockedTowers.length > 0) {
      this.emitSnapshot(true);
      return;
    }
    // Auto-equip required towers when the player owns all of them
    if (status.missingTowers.length > 0 || status.restrictedTowers.length > 0) {
      this.profile.equippedTowers = [...ch.allowedTowers];
      this.persistProfile();
    }
    this.setLobbyBackdrop('map');
    this.audio.unlock();
    this.activeChallenge = ch;
    this.activeNightmareChapter = null;
    this.isProjectMire = false;
    this.isStormSurge = false;
    this.isDetour = false;
    this.difficulty = ch.difficulty;
    this.isSandbox = false;
    if (ch.mapId !== this.mapId) {
      this.mapId = ch.mapId;
      this.clearEntities();
      this.scene.remove(this.builtMap.group);
      this.builtMap.dispose();
      this.builtMap = buildMap(MAP_DEFINITIONS[ch.mapId], this.textures);
      this.applyMapAtmosphere();
      this.scene.add(this.builtMap.group);
      this.resetCamera();
      this.resetMatchState();
    } else {
      this.clearEntities();
      this.resetMatchState();
    }
    this.phase = 'playing';
    this.profile.stats.gamesPlayed += 1;
    this.persistProfile();
    this.emitSnapshot(true);
  }

  public startNightmareChapter(chapter: number) {
    if (this.profile.equippedTowers.length === 0) return;
    const ch = NIGHTMARE_CHAPTERS.find((c) => c.chapter === chapter);
    if (!ch) return;
    const cleared = this.profile.completedNightmareChapters ?? [];
    // Must complete chapters sequentially in order
    if (ch.chapter > 1 && !cleared.includes(ch.chapter - 1)) return;
    this.setLobbyBackdrop('map');
    this.audio.unlock();
    this.activeChallenge = null;
    this.activeNightmareChapter = ch;
    this.nightmareHarvesterUnlockedNow = false;
    this.isProjectMire = false;
    this.isHarborLeviathan = false;
    this.isStormSurge = false;
    this.isDetour = false;
    this.difficulty = 'expert';
    this.isSandbox = false;
    const wantCave = ch.chapter === 1;
    const hasCave = !!this.builtMap.missingCave;
    if (ch.mapId !== this.mapId || wantCave !== hasCave) {
      this.mapId = ch.mapId;
      this.clearEntities();
      this.scene.remove(this.builtMap.group);
      this.builtMap.dispose();
      this.builtMap = buildMap(MAP_DEFINITIONS[ch.mapId], this.textures, { includeVoidCave: wantCave });
      this.applyMapAtmosphere();
      this.scene.add(this.builtMap.group);
      this.resetCamera();
    } else {
      this.clearEntities();
    }
    this.resetMatchState();
    this.cash = ch.startCash;
    this.baseHp = ch.baseHp;
    this.maxBaseHp = ch.baseHp;
    this.baseOverheal = 0;
    this.phase = 'playing';
    this.profile.stats.gamesPlayed += 1;
    this.persistProfile();
    this.emitSnapshot(true);
  }

  public toggleSandboxTier6() {
    this.sandboxAllowTier6 = !this.sandboxAllowTier6;
    this.emitSnapshot(true);
  }

  public setDifficulty(difficulty: DifficultyId) {
    // Locked out during active gameplay
    if (this.phase === 'playing') return;
    this.difficulty = difficulty;
    this.syncLobbyDamageState(difficulty);
    this.emitSnapshot(true);
  }

  public toggleAirstrikeTargeting() {
    if (this.phase !== 'playing') return;
    if (this.getEffectiveModifiers()?.noAirstrike) {
      this.airstrikeTargeting = false;
      this.airstrikePreviewGroup.visible = false;
      this.emitSnapshot(true);
      return;
    }
    if (this.airstrikeTargeting) {
      this.airstrikeTargeting = false;
      this.airstrikePreviewGroup.visible = false;
    } else if (this.airstrikeCharges > 0) {
      this.setSelectedBuild(null);
      this.selectedTowerId = null;
      this.updateSelectedRing();
      this.airstrikeTargeting = true;
      this.updateAirstrikePreview();
    }
    this.emitSnapshot(true);
  }

  private getNearestRoadTangent(x: number, z: number): { dist: number; dirX: number; dirZ: number } {
    let bestD = Infinity;
    let bestDirX = 1;
    let bestDirZ = 0;
    const steps = 60;
    for (let i = 0; i <= steps; i++) {
      this.builtMap.getPointAtDistance((i / steps) * this.builtMap.totalLength, _vecA, _vecB);
      const d = Math.hypot(x - _vecA.x, z - _vecA.z);
      if (d < bestD) {
        bestD = d;
        bestDirX = _vecB.x;
        bestDirZ = _vecB.z;
      }
    }
    return { dist: bestD, dirX: bestDirX, dirZ: bestDirZ };
  }

  private updateAirstrikePreview() {
    if (!this.airstrikeTargeting || !this.hasHoverWorld) {
      this.airstrikePreviewGroup.visible = false;
      return;
    }
    const { x, z } = this.hoverWorld;
    const tan = this.getNearestRoadTangent(x, z);
    const dirX = tan.dist < 9 ? tan.dirX : Math.cos(this.camYaw);
    const dirZ = tan.dist < 9 ? tan.dirZ : -Math.sin(this.camYaw);
    this.airstrikeAngle = Math.atan2(dirX, dirZ);
    this.airstrikePreviewGroup.position.set(x, 0.24, z);
    this.airstrikePreviewGroup.rotation.y = this.airstrikeAngle;
    this.airstrikePreviewGroup.visible = true;
  }

  private callAirstrike(targetX: number, targetZ: number) {
    if (this.airstrikeCharges <= 0) return;
    this.airstrikeCharges -= 1;
    this.airstrikeTargeting = false;
    this.airstrikePreviewGroup.visible = false;

    const dirX = Math.sin(this.airstrikeAngle);
    const dirZ = Math.cos(this.airstrikeAngle);
    const jet = createAirstrikeJetModel();
    jet.position.set(targetX - dirX * 48, 12.5, targetZ - dirZ * 48);
    jet.rotation.y = this.airstrikeAngle;
    this.scene.add(jet);

    const bombs: AirstrikeBomb[] = [];
    for (let i = 0; i < 7; i++) {
      const along = (i - 3) * 2.15;
      bombs.push({
        dropAt: 0.48 + i * 0.085,
        x: targetX + dirX * along + (Math.random() - 0.5) * 0.9,
        z: targetZ + dirZ * along + (Math.random() - 0.5) * 0.9,
        dropped: false,
        detonated: false,
        fallY: 11.8,
      });
    }
    this.airstrikes.push({
      jet,
      centerX: targetX,
      centerZ: targetZ,
      dirX,
      dirZ,
      elapsed: 0,
      duration: 2.0,
      bombs,
    });
    this.audio.playJetFlyby();
    if (!this.isSandbox) this.profile.stats.airstrikesUsed += 1;
    this.recordDailyMission('airstrikes', 1);
    this.addFloatingText(targetX, 5.2, targetZ, 'AIRSTRIKE INBOUND', '#fb923c', 1.25);
    this.emitComms('airstrike', STRIKE_CALLOUTS.airstrike, 'critical');
    this.emitSnapshot(true);
  }

  public switchMap(mapId: MapId) {
    // Map switching is locked during active gameplay to prevent accidental resets
    if (this.phase === 'playing') return;
    if (mapId === this.mapId && this.phase === 'title') return;
    this.mapId = mapId;
    this.clearEntities();
    this.scene.remove(this.builtMap.group);
    this.builtMap.dispose();
    this.builtMap = buildMap(MAP_DEFINITIONS[mapId], this.textures);
    if (this.lobbyBackdrop === 'throne' && this.phase === 'title') {
      this.builtMap.group.visible = false;
    } else if ((this.lobbyBackdrop === 'forge' || this.lobbyBackdrop === 'bounty') && this.phase === 'title') {
      this.builtMap.group.visible = false;
    } else {
      this.applyMapAtmosphere();
    }
    this.scene.add(this.builtMap.group);
    if (this.lobbyBackdrop === 'map') {
      this.resetCamera();
    }
    this.resetMatchState();
    this.emitSnapshot(true);
  }

  public leaveActiveMatchWithLoss(): void {
    if (this.phase !== 'playing') {
      this.returnToMenu();
      return;
    }
    this.phase = 'defeat';
    this.profile.stats.gamesPlayed += 1;
    this.persistProfile();
    this.emitSnapshot(true);

    // 2.8s loss medevac/extraction: drone-down, sprint, knee-tending, humvee departure.
    this.startMedevacExtractionLoss();
  }

  private startMedevacExtractionLoss(): void {
    this.spawnBurstParticles(0, 6.5, 0, 0xef4444, 18, 7.5);
    this.addFloatingText(0, 8.2, 0, 'RECON DRONE DOWN! MEDEVAC INBOUND!', '#ef4444', 1.8);
    window.setTimeout(() => {
      this.addFloatingText(0, 7.0, 0, 'COMMANDER TENDING DRIVER — EXTRACTING', '#38bdf8', 1.6);
    }, 900);
    window.setTimeout(() => {
      this.returnToMenu();
    }, 2800);
  }

  public returnToMenu() {
    if (!this.isSandbox) {
      this.persistProfile();
    }
    this.builtMap.setCliffHighlightsVisible(false);
    this.clearEntities();
    this.activeChallenge = null;
    this.isProjectMire = false;
    this.isHarborLeviathan = false;
    this.resetMatchState();
    this.phase = 'title';
    if (this.lobbyBackdrop === 'throne') {
      if (this.throneRoom) this.throneRoom.group.visible = true;
      if (this.commandLobby) this.commandLobby.group.visible = false;
      if (this.forgeFactory) this.forgeFactory.group.visible = false;
      if (this.bountyBackdrop) this.bountyBackdrop.group.visible = false;
      this.builtMap.group.visible = false;
      this.hemiLight.visible = false;
      this.sunLight.visible = false;
      this.rimLight.visible = false;
      this.scene.background = new THREE.Color(0x0c0812);
      this.scene.fog = new THREE.FogExp2(0x130c1d, 0.024);
    } else if (this.lobbyBackdrop === 'forge') {
      if (this.forgeFactory) this.forgeFactory.group.visible = true;
      if (this.throneRoom) this.throneRoom.group.visible = false;
      if (this.commandLobby) this.commandLobby.group.visible = false;
      if (this.bountyBackdrop) this.bountyBackdrop.group.visible = false;
      this.builtMap.group.visible = false;
      this.hemiLight.visible = false;
      this.sunLight.visible = false;
      this.rimLight.visible = false;
      this.scene.background = new THREE.Color(0x0a0d14);
      this.scene.fog = new THREE.FogExp2(0x10141e, 0.022);
    } else if (this.lobbyBackdrop === 'bounty') {
      if (this.bountyBackdrop) this.bountyBackdrop.group.visible = true;
      if (this.throneRoom) this.throneRoom.group.visible = false;
      if (this.commandLobby) this.commandLobby.group.visible = false;
      if (this.forgeFactory) this.forgeFactory.group.visible = false;
      this.builtMap.group.visible = false;
      this.hemiLight.visible = false;
      this.sunLight.visible = false;
      this.rimLight.visible = false;
      this.scene.background = new THREE.Color(0x2d1812);
      this.scene.fog = new THREE.FogExp2(0x4a2618, 0.02);
    } else if (this.lobbyBackdrop === 'command') {
      // re-apply the walkable-lobby visuals (phase is now 'title')
      this.lobbyBackdrop = 'map';
      this.setLobbyBackdrop('command');
    } else {
      this.resetCamera();
    }
    this.emitSnapshot(true);
  }

  public restartCurrentMatch() {
    if (this.activeCampaignNode) {
      const node = this.activeCampaignNode;
      this.startCampaignNode(node, this.isSandbox);
      return;
    }
    if (this.activeNightmareChapter) {
      this.startNightmareChapter(this.activeNightmareChapter.chapter);
      return;
    }
    if (this.activeChallenge) {
      this.startChallenge(this.activeChallenge.id);
      return;
    }
    if (this.isProjectMire) {
      this.startProjectMire();
      return;
    }
    if (this.isDetour) {
      this.startTheDetour();
      return;
    }
    if (this.isHarborLeviathan) {
      this.startHarborLeviathan();
      return;
    }
    this.resetMatch();
  }

  public resetMatch() {
    this.clearEntities();
    this.resetMatchState();
    this.phase = 'playing';
    if (!this.isSandbox) {
      this.profile.stats.gamesPlayed += 1;
      this.persistProfile();
    }
    this.emitSnapshot(true);
  }

  private isSpawnerTowerType(type: TowerType): boolean {
    return VanguardEngine.SPAWNER_TOWER_TYPES.has(type);
  }

  private isOnSupplyTruckDeck(x: number, z: number, excludeTowerId?: number): boolean {
    for (const tw of this.towers) {
      if (tw.type !== 'supply_truck' || tw.hp <= 0 || tw.id === excludeTowerId) continue;
      if (Math.hypot(x - tw.x, z - tw.z) <= VanguardEngine.SUPPLY_TRUCK_DECK_RADIUS) {
        return true;
      }
    }
    return false;
  }

  private isTowerSubmerged(t: TowerEntity): boolean {
    if (!this.isSubmerged) return false;
    // Aviation bases keep operating during flood hazards unless deeply submerged
    if (isAviationTowerType(t.type)) return this.floodCurrentY > t.y + 0.5;
    // Spawner towers are always unusable once land is submerged
    if (this.isSpawnerTowerType(t.type)) return true;
    // Supply Truck becomes floating amphibious land during submersion; First Responders float on water & land
    if (t.type === 'supply_truck' || t.type === 'gunboat' || t.type === 'first_responders') return false;
    // Cliff towers and towers lifted onto a Supply Truck deck remain dry & active
    if (t.y >= 0.5 || this.isOnSupplyTruckDeck(t.x, t.z, t.id)) return false;
    return true;
  }

  private ensureSupplyTruckDeck(t: TowerEntity) {
    if (t.supplyDeckMesh) return;
    const deck = new THREE.Group();
    const radius = VanguardEngine.SUPPLY_TRUCK_DECK_RADIUS;
    const deckGeo = new THREE.CylinderGeometry(radius, radius + 0.35, 0.32, 24);
    const deckMat = new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      roughness: 0.55,
      metalness: 0.6,
    });
    const deckMesh = new THREE.Mesh(deckGeo, deckMat);
    deckMesh.position.y = -0.18;
    deckMesh.receiveShadow = true;
    deck.add(deckMesh);

    const rimGeo = new THREE.RingGeometry(radius - 0.25, radius + 0.08, 32);
    const rimMat = new THREE.MeshBasicMaterial({
      color: 0x2dd4bf,
      transparent: true,
      opacity: 0.85,
      side: THREE.DoubleSide,
    });
    const rim = new THREE.Mesh(rimGeo, rimMat);
    rim.rotation.x = -Math.PI / 2;
    rim.position.y = 0.02;
    deck.add(rim);

    // Subtle pontoon hazard floats around perimeter
    const floatGeo = new THREE.BoxGeometry(1.1, 0.28, 0.6);
    const floatMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.5, metalness: 0.2 });
    for (let i = 0; i < 6; i++) {
      const ang = (i / 6) * Math.PI * 2;
      const fl = new THREE.Mesh(floatGeo, floatMat);
      fl.position.set(Math.cos(ang) * (radius - 0.2), -0.12, Math.sin(ang) * (radius - 0.2));
      fl.rotation.y = -ang + Math.PI / 2;
      deck.add(fl);
    }

    deck.visible = false;
    t.group.add(deck);
    t.supplyDeckMesh = deck;
  }

  private syncSubmergedSupplyDecks() {
    if (!this.isSubmerged) return;
    const deckY = Math.max(0, this.floodCurrentY + 0.12);
    for (const t of this.towers) {
      if (t.hp <= 0) continue;
      if (t.type === 'supply_truck') {
        this.ensureSupplyTruckDeck(t);
        if (t.supplyDeckMesh) t.supplyDeckMesh.visible = true;
        t.y = Math.max(t.y, deckY);
        t.group.position.y = t.y;
      } else if (t.type === 'first_responders') {
        t.y = Math.max(t.y, deckY);
        t.group.position.y = t.y;
      } else if (
        !this.isSpawnerTowerType(t.type) &&
        t.type !== 'gunboat' &&
        t.y < 1.9 &&
        this.isOnSupplyTruckDeck(t.x, t.z, t.id)
      ) {
        t.y = Math.max(t.y, deckY);
        t.group.position.y = t.y;
      }
    }
  }

  private resetMatchState() {
    this.clearCampaignVisuals();
    this.ac130Active = false;
    this.ac130Firing = false;
    this.ac130Cooldown = 0;
    this.ac130OwnerId = null;
    this.stopVtol();
    if (this.ac130Rig) this.ac130Rig.rootPivot.visible = false;
    this.voidCaveDiscovered = false;
    this.voidCaveActivated = false;
    this.voidCaveNear = false;
    this.voidCaveChallengeHint = false;
    this.voidCaveBreachActive = false;
    this.voidCaveBreachCleared = false;
    this.cleanupMechPilotDrone();
    this.cleanupAllMechAirlifts();
    this.mechPilotTowerId = null;
    this.mechPilotState = 'idle';
    this.mechPilotFiring = false;
    this.saviorCutsceneActive = false;
    this.saviorCutsceneElapsed = 0;
    this.saviorRewardGranted = false;
    this.detourCutsceneActive = false;
    this.detourCutsceneElapsed = 0;
    this.detourAwaitingLaunch = false;
    this.detourHeatwaveActive = false;
    this.detourO2DmgTimer = 0;
    this.detourHeatDmgTimer = 0;
    this.detourSmokeTimer = 0;
    this.disposeSaviorCutsceneMeshes();
    if (this.builtMap.missingCave) {
      this.builtMap.missingCave.riftBeam.visible = false;
      this.builtMap.missingCave.glowMat.emissiveIntensity = 0.75;
    }
    const dDef = DIFFICULTY_DEFINITIONS[this.difficulty];
    const mods = this.getEffectiveModifiers();
    this.wave = 0;
    this.waveActive = false;
    this.waveCountdown = 3;
    this.skipCooldown = 0;
    this.lastSkipBonus = null;
    this.latestCommsEvent = null;
    this.wave1CommsPlayed = false;
    this.hiddenCommsPlayed = false;
    this.bossCommsPlayed = false;
    this.lowHpCommsPlayed = false;
    this.lastNukeCommsMs = 0;
    this.isSubmerged = false;
    this.floodWarningActive = false;
    this.floodWarningTimer = 0;
    this.floodCurrentY = -2.2;
    this.baseDefenseLevel = 0;
    this.lastMaterialDrop = null;
    this.mireUsedSniper = false;
    this.mireOnlySniper = true;
    this.mireBadgeAwarded = false;
    // Initialize Golden Gate Bridge Convoy Escort when playing san_francisco
    this.convoyEscortActive = this.mapId === 'san_francisco';
    this.convoyCheckpointIdx = 0;
    this.convoyTotalCheckpoints =
      this.difficulty === 'nightmare' || this.difficulty === 'expert'
        ? 5
        : this.difficulty === 'elite' || this.difficulty === 'intermediate'
        ? 4
        : 3;
    this.convoyRepairDuration =
      this.difficulty === 'nightmare'
        ? 35
        : this.difficulty === 'expert'
        ? 33
        : this.difficulty === 'elite'
        ? 32
        : this.difficulty === 'intermediate'
        ? 30
        : 28;
    this.convoyRepairTimer = 0;
    this.convoyState = 'driving';
    this.convoyX = -26;
    if (this.builtMap.convoyRig) {
      this.builtMap.convoyRig.update(
        this.convoyX,
        this.convoyCheckpointIdx,
        this.convoyTotalCheckpoints,
        false,
        false,
        0.016,
        0
      );
    }
    if (this.floodMesh) {
      this.floodMesh.visible = false;
      this.floodMesh.position.y = -2.2;
    }
    this.waveClock = 0;
    this.paused = false;
    this.spawnQueue = [];
    const baseStartCash = this.isSandbox ? 99999 : Math.round(dDef.startCash * (mods?.startCashMult ?? 1));
    const startHp = mods?.baseHpOverride ?? dDef.baseHp;
    this.cash = baseStartCash;
    this.cashFraction = 0;
    this.baseHp = startHp;
    this.maxBaseHp = startHp;
    this.baseOverheal = 0;
    this.selectedBuild = null;
    this.selectedTowerId = null;
    this.totalKills = 0;
    this.elapsedTime = 0;
    this.matchCreditsEarned = 0;
    this.matchXpEarned = 0;
    this.matchDamageByType = {};
    this.matchKillsByType = {};
    this.matchInvestedByType = {};
    this.matchDestroyedByType = {};
    this.matchAirstrikeDamage = 0;
    this.matchTowersDestroyed = 0;
    this.matchTraitorsTurned = 0;
    this.matchTraitorsEliminated = 0;
    this.airstrikeCharges = 1;
    this.airstrikeTargeting = false;
    this.airstrikeBonusEarned = 0;
    this.airstrikePreviewGroup.visible = false;
    this.camShake = 0;
    this.ghostGroup.visible = false;
    this.ghostRangeRing.visible = false;
    this.ghostContactShadow.visible = false;
    this.selectedRangeRing.visible = false;
    this.hoveredUnitId = null;
    this.unitHoverRangeGroup.visible = false;
    this.builtMap.setCliffHighlightsVisible(false);
  }

  public setSelectedBuild(type: TowerType | null) {
    // In Challenges, strictly allow ONLY the restricted loadout towers.
    // In Project Mire & Standard Modes, players can equip whatever they want from their 5-slot loadout.
    if (type && this.isDetour) {
      if (this.detourWeaponMode === 'rifle') return;
      if (!this.detourAllowedTowers.includes(type)) return;
    } else if (type && this.activeChallenge) {
      if (!this.activeChallenge.allowedTowers.includes(type)) return;
    } else if (type) {
      if (!this.profile.equippedTowers.includes(type)) return;
      if (!this.isSandbox && !this.profile.unlockedTowers.includes(type)) return;
    }
    this.selectedBuild = type;
    this.builtMap.setCliffHighlightsVisible(!!type && this.isCliffEligible(type));
    if (type) {
      this.airstrikeTargeting = false;
      this.airstrikePreviewGroup.visible = false;
      this.patrolTargetingTowerId = null;
      this.selectedTowerId = null;
      this.runwayWarning = null;
      this.updateSelectedRing();
      this.rebuildGhost(type);
      this.updateGhost();
    } else {
      this.ghostGroup.visible = false;
      this.ghostRangeRing.visible = false;
      this.ghostContactShadow.visible = false;
      this.ghostType = null;
      this.runwayWarning = null;
      if (this.runwayGhost) {
        this.scene.remove(this.runwayGhost.group);
        disposeObject3D(this.runwayGhost.group);
        this.runwayGhost = null;
      }
    }
    this.emitSnapshot(true);
  }

  public clearSelection() {
    this.selectedTowerId = null;
    this.updateSelectedRing();
    this.emitSnapshot(true);
  }

  public toggleSpeed() {
    this.speed = this.speed === 1 ? 2 : 1;
    this.emitSnapshot(true);
  }

  public togglePause() {
    if (this.phase !== 'playing') return;
    this.paused = !this.paused;
    this.emitSnapshot(true);
  }

  public setPaused(paused: boolean) {
    if (this.phase !== 'playing') return;
    if (this.paused === paused) return;
    this.paused = paused;
    this.emitSnapshot(true);
  }

  public toggleMute() {
    this.audio.muted = !this.audio.muted;
    if (this.audio.muted) {
      this.audio.stopMusicLoop();
    } else {
      this.syncMusicTrack();
    }
    this.emitSnapshot(true);
  }

  public toggleMusicMute() {
    this.audio.setMusicMuted(!this.audio.musicMuted);
    this.emitSnapshot(true);
  }

  public setMusicVolume(vol: number) {
    this.audio.setMusicVolume(vol);
    this.emitSnapshot(true);
  }

  public setSfxVolume(vol: number) {
    this.audio.setSfxVolume(vol);
    this.emitSnapshot(true);
  }

  public setRadioCommsEnabled(enabled: boolean) {
    this.profile.radioCommsEnabled = !!enabled;
    this.audio.setRadioCommsEnabled(!!enabled);
    this.persistProfile();
    this.emitSnapshot(true);
  }

  public playRadioOpen(speaker: RadioSpeaker) {
    this.audio.playRadioOpen(speaker);
  }

  public playRadioBlip(speaker: RadioSpeaker, charCode?: number) {
    this.audio.playRadioBlip(speaker, charCode);
  }

  public playRadioClose(speaker: RadioSpeaker) {
    this.audio.playRadioClose(speaker);
  }

  private emitComms(groupId: string, lines: RadioCommsLine[], priority: RadioPriority = 'ambient') {
    if (this.profile.radioCommsEnabled === false) return;
    if (!lines.length) return;
    this.latestCommsEvent = {
      seq: ++this.commsSeq,
      groupId,
      priority,
      lines,
    };
  }

  private hasAnyHiddenDetectionTower(): boolean {
    for (const t of this.towers) {
      if (t.hp <= 0) continue;
      if (this.buildTowerSnapshot(t).hiddenDetection) return true;
    }
    return false;
  }

  private triggerHiddenSpottedComms() {
    if (this.hiddenCommsPlayed) return;
    this.hiddenCommsPlayed = true;
    if (!this.hasAnyHiddenDetectionTower()) {
      this.emitComms('hidden_spotted_no_detect', HIDDEN_SPOTTED_SCRIPTS.setC_noDetect, 'critical');
      return;
    }
    const useA = this.hiddenCommsVariant % 2 === 0;
    this.hiddenCommsVariant += 1;
    this.emitComms(
      useA ? 'hidden_spotted_a' : 'hidden_spotted_b',
      useA ? HIDDEN_SPOTTED_SCRIPTS.setA : HIDDEN_SPOTTED_SCRIPTS.setB,
      'ambient',
    );
  }

  public previewMusicTrack(track: MusicTrack) {
    this.audio.previewTrack(track);
    this.emitSnapshot(true);
  }

  public stopMusicPreview() {
    this.audio.stopPreview();
    this.syncMusicTrack();
    this.emitSnapshot(true);
  }

  public playUiClick() {
    this.audio.playUiClick();
  }

  public playUiLatch() {
    this.audio.playUiLatch();
  }

  public playUiStamp() {
    this.audio.playUiStamp();
  }

  public playRadioSquelch() {
    this.audio.playRadioSquelch();
  }

  private triggerHeavyShake(amount: number) {
    if (this.effectsQuality === 'low') return;
    const clamped = Math.min(0.25, Math.max(0.08, amount));
    this.camShake = Math.max(this.camShake, clamped);
  }

  public setEffectsQuality(q: EffectsQuality) {
    this.effectsQuality = q;
    saveEffectsQuality(q);
    const allowShadows = !this.isSoftwareGl && q === 'high';
    this.renderer.shadowMap.enabled = allowShadows;
    if (this.sunLight) this.sunLight.castShadow = allowShadows;
    this.commandLobby?.setQuality(q);
    this.syncLowDetailVisibility();
    this.emitSnapshot(true);
  }

  private syncLowDetailVisibility() {
    const hideDetails = this.effectsQuality === 'low';
    for (const tw of this.towers) applyLowDetailVisibility(tw.group, hideDetails);
    for (const en of this.enemies) applyLowDetailVisibility(en.rig.rootPivot, hideDetails);
    for (const un of this.units) applyLowDetailVisibility(un.rig.rootPivot, hideDetails);
  }

  public toggleEffectsQuality() {
    this.setEffectsQuality(this.effectsQuality === 'high' ? 'low' : 'high');
  }

  private getMusicLayer(): 'lobby' | 'build' | 'combat' | 'boss' {
    if (this.phase === 'title' || this.phase === 'victory' || this.phase === 'defeat') return 'lobby';
    if (this.enemies.some((e) => e.hp > 0 && ENEMY_STATS[e.type].isBoss)) return 'boss';
    if (this.waveActive || this.enemies.length > 0 || this.spawnQueue.length > 0) return 'combat';
    return 'build';
  }

  private getDesiredMusicTrack(): MusicTrack | null {
    if (this.phase === 'victory' || this.phase === 'defeat') return null;
    if (this.phase === 'title') return 'command';
    const activeBoss = this.enemies.find((e) => e.hp > 0 && ENEMY_STATS[e.type].isBoss);
    if (activeBoss) {
      if (activeBoss.type === 'harbor_leviathan' || activeBoss.type === 'mire_leviathan') {
        return 'boss_leviathan';
      }
      if (activeBoss.type === 'globex_overlord') {
        return 'boss_overlord';
      }
      return 'boss_warlord';
    }
    if (this.activeNightmareChapter) return getEventTrack('nightmare_campaign');
    if (this.isDetour) return getEventTrack('the_detour');
    if (this.isStormSurge) return getEventTrack('harbor_leviathan');
    if (this.isProjectMire) return getEventTrack('project_mire');
    if (this.isHarborLeviathan) return getEventTrack('harbor_leviathan');
    if (this.voidCaveActivated) return getEventTrack('void_cave');
    return `map_${this.mapId}` as MusicTrack;
  }

  private syncMusicTrack() {
    const track = this.getDesiredMusicTrack();
    this.audio.setMusicTrack(track);
    const layer = this.getMusicLayer();
    this.audio.setCombatIntensity(layer === 'combat' || layer === 'boss');
  }

  public toggleAutoWave() {
    this.autoWave = !this.autoWave;
    this.emitSnapshot(true);
  }

  public toggleAutoSkip() {
    this.autoSkip = !this.autoSkip;
    if (this.autoSkip && this.phase === 'playing' && !this.paused) {
      const waves = this.getActiveWaves();
      if (this.wave < waves.length) {
        if (!this.waveActive) {
          this.sendNextWave();
        } else if (this.skipCooldown <= 0) {
          this.skipWave();
        }
      }
    }
    this.emitSnapshot(true);
  }

  private computeSkipBonus(currentWave: number): number {
    const waveCashMult = this.getEffectiveModifiers()?.waveCashMult ?? 1;
    return Math.round((150 + Math.max(1, currentWave) * 35) * waveCashMult);
  }

  public skipWave() {
    const waves = this.getActiveWaves();
    if (this.phase !== 'playing' || this.paused || this.wave >= waves.length) return;
    if (!this.waveActive) {
      this.sendNextWave();
      return;
    }
    if (this.skipCooldown > 0) return;
    const bonus = this.computeSkipBonus(this.wave);
    this.cash += bonus;
    this.lastSkipBonus = { id: ++this.skipBonusCounter, amount: bonus };
    this.audio.playBountyChime();
    this.addFloatingText(0, 7.0, 0, `+$${bonus} Skip Bonus!`, '#4ade80', 1.15);
    this.enqueueWave(this.wave + 1, this.waveClock);
  }

  private enqueueWave(nextWaveNum: number, baseTime: number) {
    const waves = this.getActiveWaves();
    if (nextWaveNum < 1 || nextWaveNum > waves.length) return;
    this.wave = nextWaveNum;
    const wDef = waves[nextWaveNum - 1];
    // Flood Warning (3.5s telegraph) for Project Mire Wave 18+ or Storm Surge Wave 3+
    if (
      ((this.isProjectMire && nextWaveNum >= 18) || (this.isStormSurge && nextWaveNum >= 3)) &&
      !this.isSubmerged &&
      !this.floodWarningActive
    ) {
      this.triggerFloodWarning(
        this.isStormSurge ? 'COASTAL STORM SURGE INBOUND!' : 'SUBMERGED LEVEL RISING!'
      );
    }
    if (!this.waveActive) {
      this.spawnQueue = [];
      this.waveClock = 0;
    }
    const isSpecialEvent = this.isDetour || this.isProjectMire || this.isHarborLeviathan || this.isStormSurge || !!this.activeNightmareChapter;
    const sigBoss = !isSpecialEvent ? getSignatureBossForMap(this.mapId, this.activeCampaignNode?.name) : null;
    for (const g of wDef.groups) {
      const startDelay = g.delay ?? 0;
      const isBoss = !!ENEMY_STATS[g.type].isBoss;
      // Guarantee every map spawns its own dedicated signature boss (never copy-paste difficulty boss)
      const resolvedType: keyof typeof ENEMY_STATS =
        isBoss && sigBoss && nextWaveNum >= waves.length - 1 ? sigBoss.enemyType : g.type;
      if (this.isDetour && !isBoss && g.count >= 3) {
        // Spawn 3 enemies simultaneously side-by-side down the giant crash corridor!
        const trioOffsets = [-3.3, 0, 3.3];
        for (let i = 0; i < g.count; i++) {
          const trioIdx = Math.floor(i / 3);
          this.spawnQueue.push({
            type: resolvedType,
            spawnAt: baseTime + startDelay + trioIdx * g.interval,
            hpMult: g.hpMult ?? 1,
            forcedLat: trioOffsets[i % 3],
          });
        }
      } else {
        for (let i = 0; i < g.count; i++) {
          this.spawnQueue.push({
            type: resolvedType,
            spawnAt: baseTime + startDelay + i * g.interval,
            hpMult: g.hpMult ?? 1,
          });
        }
      }
    }
    // Inject Challenge / Active Modifier bonus spawns (Stealth Ops / Sky & Steel / Aerial Assault / Air-Raid Turbulence)
    const mods = this.getEffectiveModifiers();
    if (mods?.extraHidden && nextWaveNum >= 2) {
      const hiddenType: keyof typeof ENEMY_STATS =
        this.difficulty === 'expert' || this.difficulty === 'nightmare'
          ? 'globex_stalker'
          : this.difficulty === 'elite'
          ? 'syn_assassin'
          : this.difficulty === 'intermediate'
          ? 'pmc_recon'
          : 'stealth';
      const extraCount = Math.min(8, 2 + Math.floor(nextWaveNum / 2));
      for (let i = 0; i < extraCount; i++) {
        this.spawnQueue.push({
          type: hiddenType,
          spawnAt: baseTime + 1.5 + i * 1.15,
          hpMult: 1,
        });
      }
    }
    if (mods?.extraFlying && nextWaveNum >= 2) {
      const airType: keyof typeof ENEMY_STATS =
        this.difficulty === 'expert' || this.difficulty === 'nightmare'
          ? 'globex_gunship'
          : this.difficulty === 'elite'
          ? 'vulture_gunship'
          : this.difficulty === 'intermediate'
          ? 'pmc_gunship'
          : 'drone';
      const extraCount = Math.min(10, 3 + Math.floor(nextWaveNum * 0.65));
      for (let i = 0; i < extraCount; i++) {
        this.spawnQueue.push({
          type: airType,
          spawnAt: baseTime + 0.9 + i * 0.95,
          hpMult: 1,
        });
      }
    }
    if (mods?.extraElite && nextWaveNum >= 3) {
      const pool: (keyof typeof ENEMY_STATS)[] =
        nextWaveNum >= 14
          ? ['syn_flanker', 'iron_shielder', 'iron_rocketeer', 'vulture_commander']
          : nextWaveNum >= 8
          ? ['syn_flanker', 'iron_shielder', 'vulture_gunship']
          : ['syn_flanker', 'syn_assassin'];
      const extraCount = Math.min(6, 1 + Math.floor(nextWaveNum / 4));
      for (let i = 0; i < extraCount; i++) {
        this.spawnQueue.push({
          type: pool[(nextWaveNum + i) % pool.length],
          spawnAt: baseTime + 2.2 + i * 2.1,
          hpMult: 1,
        });
      }
    }
    this.spawnQueue.sort((a, b) => a.spawnAt - b.spawnAt);
    this.waveActive = true;
    this.skipCooldown = 10.0;
    this.waveBanner = wDef.note ?? '';
    this.audio.playWaveStart();
    if (nextWaveNum === 1 && !this.wave1CommsPlayed) {
      this.wave1CommsPlayed = true;
      if (this.isDetour) {
        this.emitComms('detour_wave1', DETOUR_COMMS.wave1_intro, 'critical');
      } else {
        const mapDef = MAP_DEFINITIONS[this.mapId];
        const biome = classifyMapBiome(
          this.mapId,
          `${this.activeCampaignNode?.name ?? ''} ${this.activeCampaignNode?.region ?? ''}`,
          mapDef?.terrainNote,
        );
        this.emitComms('map_intro', MAP_INTRO_SCRIPTS[biome], 'ambient');
      }
    }
    if (wDef.note) {
      this.addFloatingText(0, 6, 0, wDef.note, '#fbbf24', 1.35);
    }
    this.emitSnapshot(true);
  }

  public sendNextWave() {
    const waves = this.getActiveWaves();
    if (this.phase !== 'playing' || this.paused || this.waveActive || this.wave >= waves.length) return;
    this.enqueueWave(this.wave + 1, 0);
  }

  public setTowerPriority(towerId: number, priority: TargetPriority) {
    const t = this.towers.find((x) => x.id === towerId);
    if (!t) return;
    t.priority = priority;
    this.emitSnapshot(true);
  }

  private tryBuyUpgradeStep(t: TowerEntity, path: 'top' | 'bottom'): number {
    const gated = LEVEL2_BRANCH_TOWERS.has(t.type);
    if (gated && path === 'bottom' && t.bottomTier === 0) {
      // Strict Level-2 gate: path B only becomes purchasable at shared Level 2.
      if (t.topTier < 2) return 0;
      const info = this.getUpgradeList(t.type, 'bottom')[2];
      const effCost = Math.round(info.cost * this.getTowerCostMult());
      if (this.cash < effCost) return 0;
      this.cash -= effCost;
      t.totalInvested += effCost;
      this.matchInvestedByType[t.type] = (this.matchInvestedByType[t.type] ?? 0) + effCost;
      t.topTier = 0;
      t.bottomTier = 3;
      return effCost;
    }
    if (gated && path === 'top' && t.bottomTier > 0) return 0;
    if (path === 'top') {
      const useModTrack = hasModBay(t.type) && !(t.type === 'vanguard_mech' && (!t.activeModId || t.activeModId === 'default'));
      const effMax = useModTrack
        ? Math.max(0, getModDef(t.type as ModBayTowerType, t.activeModId ?? 'default').levels.length - 1)
        : getMaxTowerLevel(t.type);
      if (t.topTier >= effMax) return 0;
      if (!isOnePathTower(t.type) && t.bottomTier > 2 && t.topTier >= 2) return 0;
      if (isAviationTowerType(t.type) && t.aviation) {
        if (t.topTier === 0 && t.aviation.slot2Nation === null) return 0;
        if (t.type !== 'helicopter_base' && t.topTier === 5 && t.aviation.slot3Nation === null) return 0;
      }
      const list = useModTrack
        ? getModDef(t.type as ModBayTowerType, t.activeModId ?? 'default').upgrades
        : t.type === 'helicopter_base'
        ? getHeliUpgradeList(t.aviation?.slot2Nation ?? null)
        : this.getUpgradeList(t.type, 'top');
      const info = list[t.topTier];
      if (!info) return 0;
      const effCost = Math.round(info.cost * this.getTowerCostMult());
      if (this.cash < effCost) return 0;
      this.cash -= effCost;
      t.totalInvested += effCost;
      this.matchInvestedByType[t.type] = (this.matchInvestedByType[t.type] ?? 0) + effCost;
      t.topTier += 1;
      return effCost;
    } else {
      if (isOnePathTower(t.type)) return 0;
      if (t.bottomTier >= 5) return 0;
      if (t.topTier > 2 && t.bottomTier >= 2) return 0;
      const list = this.getUpgradeList(t.type, 'bottom');
      const info = list[t.bottomTier];
      if (!info) return 0;
      const effCost = Math.round(info.cost * this.getTowerCostMult());
      if (this.cash < effCost) return 0;
      this.cash -= effCost;
      t.totalInvested += effCost;
      this.matchInvestedByType[t.type] = (this.matchInvestedByType[t.type] ?? 0) + effCost;
      t.bottomTier += 1;
      if (t.type === 'gunslinger') {
        if (t.bottomTier === 3) t.gunslingerWeapon = 'shotgun';
        else if (t.bottomTier === 4) t.gunslingerWeapon = 'dual';
        else if (t.bottomTier >= 5) t.gunslingerWeapon = 'antique_rifle';
      }
      return effCost;
    }
  }

  private finalizeTowerUpgrade(
    t: TowerEntity,
    stepsBought: number,
    primaryPath: 'top' | 'bottom',
    totalSpent = 0,
    prevTop = t.topTier,
    prevBot = t.bottomTier
  ) {
    const nextMaxHp = getTowerMaxHp(t.type, t.topTier, t.bottomTier, !!t.tier6);
    const gainedHp = Math.max(0, nextMaxHp - t.maxHp);
    t.maxHp = nextMaxHp;
    t.hp = Math.min(t.maxHp, t.hp + gainedHp);

    if (!this.isSandbox && t.type === 'engineer') {
      const peak = Math.max(t.topTier, t.bottomTier);
      if (peak > this.profile.stats.maxEngineerTier) {
        this.profile.stats.maxEngineerTier = peak;
        this.persistProfile();
      }
    }

    if (!this.isSandbox) this.profile.stats.totalUpgrades += stepsBought;
    this.recordDailyMission('upgrades', stepsBought);

    const isRoleAnimated =
      (t.type === 'ranger' && (t.topTier >= 3 || t.bottomTier >= 3)) ||
      (t.type === 'recon_sniper' && (t.topTier >= 3 || t.bottomTier >= 3)) ||
      (t.type === 'aa_gunner' && (t.topTier >= 3 || t.bottomTier >= 3));

    const makeCallbacks = () => ({
      onSwapRig: () => {
        this.applyTowerVisualUpgrade(t);
        this.updateSelectedRing();
      },
      onSound: (kind: 'equip_click' | 'crate_land' | 'weld_sparks') => {
        if (kind === 'equip_click') this.audio.playReloadLock();
        else if (kind === 'crate_land') this.audio.playCrateLandingThud();
        else this.audio.playUpgrade();
      },
      onSparks: (sx: number, sy: number, sz: number, col: number, count: number) => {
        this.spawnBurstParticles(sx, sy, sz, col, count, 4.6);
      },
      onDust: (dx: number, dy: number, dz: number) => {
        this.spawnBurstParticles(dx, dy, dz, 0xd6d3d1, 10, 2.8);
      },
      onBuilderCrew: (bx: number, by: number, bz: number, dur: number) => {
        this.deployFx.startBuilderConstruction(this.scene, bx, by, bz, dur, this.effectsQuality);
      },
    });

    if (t.type === 'ranger' && (t.topTier >= 3 || t.bottomTier >= 3)) {
      const rack = this.findNearestSupplyRackForRanger(t);
      this.roleUpgradeAnims.startRangerRackJog(this.scene, {
        towerId: t.id,
        towerGroup: t.group,
        getRig: () => t.rangerRig,
        postX: t.x,
        postY: t.y,
        postZ: t.z,
        postYaw: t.angleY,
        targetX: rack.x,
        targetY: rack.y,
        targetZ: rack.z,
        spawnTempCrate: rack.spawnCrate,
        callbacks: makeCallbacks(),
      });
    } else if (t.type === 'recon_sniper' && (t.topTier >= 3 || t.bottomTier >= 3)) {
      const spot = this.findSniperCarePackageSpot(t);
      this.roleUpgradeAnims.startSniperCarePackage(this.scene, {
        towerId: t.id,
        towerGroup: t.group,
        getRig: () => t.sniperRig,
        postX: t.x,
        postY: t.y,
        postZ: t.z,
        postYaw: t.angleY,
        crateX: spot.x,
        crateY: spot.y,
        crateZ: spot.z,
        callbacks: makeCallbacks(),
      });
    } else if (t.type === 'aa_gunner' && (t.topTier >= 3 || t.bottomTier >= 3)) {
      const wasManpads = prevTop < 3 && prevBot < 3;
      let oldActor: THREE.Object3D | null = null;
      if (wasManpads && t.aaRig) {
        oldActor = t.aaRig.rootPivot;
        t.group.remove(oldActor);
        t.aaRig = undefined;
      } else if (!wasManpads && t.aaRig?.weaponPivot) {
        oldActor = t.aaRig.weaponPivot;
        t.aaRig.weaponPivot.parent?.remove(oldActor);
      }
      this.applyTowerVisualUpgrade(t);
      this.roleUpgradeAnims.startAAModularSwap(this.scene, {
        mode: wasManpads ? 'build_base' : 'swap_module',
        towerId: t.id,
        towerGroup: t.group,
        getRig: () => t.aaRig,
        baseX: t.x,
        baseY: t.y,
        baseZ: t.z,
        baseYaw: t.angleY,
        oldActor,
        callbacks: makeCallbacks(),
      });
    } else {
      this.applyTowerVisualUpgrade(t);
    }

    this.spawnUpgradedUnitsImmediately(t);

    if (!isRoleAnimated && !(t.type === 'vanguard_mech' && this.effectsQuality === 'high')) {
      this.deployFx.startBuilderConstruction(this.scene, t.x, t.y, t.z, 1.5, this.effectsQuality);
    }
    this.updateSelectedRing();
    this.audio.playUpgrade();
    this.spawnBurstParticles(t.x, t.y + 2.2, t.z, 0xfbbf24, stepsBought > 1 ? 22 : 14, 5.2);
    const tierLabel = isOnePathTower(t.type) ? `LV.${t.topTier}` : `${t.topTier}-${t.bottomTier}`;
    this.addFloatingText(
      t.x,
      t.y + 3.4,
      t.z,
      stepsBought > 1 ? `▲ ${tierLabel} (-$${totalSpent.toLocaleString()})` : `▲ ${tierLabel}`,
      primaryPath === 'top' ? '#fde047' : '#38bdf8',
      stepsBought > 1 ? 1.25 : 1.15
    );
    this.emitSnapshot(true);
  }

  private findNearestSupplyRackForRanger(t: TowerEntity): { x: number; y: number; z: number; spawnCrate: boolean } {
    let bestD = Infinity;
    let best: { x: number; y: number; z: number; spawnCrate: boolean } | null = null;
    for (const tw of this.towers) {
      if (tw.type !== 'supply_truck' || tw.hp <= 0) continue;
      const d = Math.hypot(tw.x - t.x, tw.z - t.z);
      if (d < bestD && d <= 22) {
        bestD = d;
        const yaw = tw.group.rotation.y || 0;
        const sideX = Math.cos(yaw) * 2.05;
        const sideZ = -Math.sin(yaw) * 2.05;
        best = { x: tw.x + sideX, y: tw.y, z: tw.z + sideZ, spawnCrate: false };
      }
    }
    if (best) return best;
    // No Supply Truck nearby — place a temporary field weapon crate on valid ground nearby
    const candidates = [
      [3.1, 0.8],
      [-3.1, 0.8],
      [0.8, 3.1],
      [0.8, -3.1],
    ];
    for (const [ox, oz] of candidates) {
      const cx = t.x + ox;
      const cz = t.z + oz;
      if (this.builtMap.isLandPlaceable(cx, cz, 0.7)) {
        return { x: cx, y: 0, z: cz, spawnCrate: true };
      }
    }
    return { x: t.x + 2.8, y: t.y, z: t.z + 0.6, spawnCrate: true };
  }

  private findSniperCarePackageSpot(t: TowerEntity): { x: number; y: number; z: number } {
    const rad = 1.45;
    for (let i = 0; i < 8; i++) {
      const ang = (i / 8) * Math.PI * 2 + Math.PI * 0.25;
      const cx = t.x + Math.cos(ang) * rad;
      const cz = t.z + Math.sin(ang) * rad;
      if (t.onCliff) {
        const cliff = this.builtMap.isCliffPlaceable(cx, cz, 0.65);
        if (cliff.ok) return { x: cx, y: cliff.y, z: cz };
      } else if (this.builtMap.isLandPlaceable(cx, cz, 0.6)) {
        return { x: cx, y: t.y, z: cz };
      }
    }
    return { x: t.x + 1.1, y: t.y, z: t.z + 0.25 };
  }

  private spawnUpgradedUnitsImmediately(t: TowerEntity) {
    const allowFreshSpawn = this.waveActive || this.isSandbox;

    if (t.type === 'vanguard_assault_squad') {
      const slots = getVanguardAssaultSquadSlots(t.topTier);
      const isEliteTier = t.topTier >= 4; // Lv. 5 (topTier >= 4): Full Elite Squad Overhaul!
      if (!t.vasTimers) t.vasTimers = {};

      // Live in-place promotion at Level 5: Slots 1–4 immediately upgrade active road units with gold/cyan flash particles!
      const promoteMap: Partial<Record<UnitType, { to: UnitType; role: string; label: string }>> = {
        vas_enforcer: { to: 'vas_elite_enforcer', role: 'enforcer', label: 'Elite Enforcer' },
        vas_ranger: { to: 'vas_deadshot', role: 'ranger', label: 'Deadshot' },
        vas_stryker: { to: 'vas_minigun_stryker', role: 'stryker', label: 'Minigun Stryker' },
        vas_jet_trooper: { to: 'vas_elite_jet_trooper', role: 'jet', label: 'Elite Jet Trooper' },
      };
      if (isEliteTier) {
        const promoted: Array<{ to: UnitType; role: string; label: string; at: { lane: number; dist: number; lateralOffset: number } }> = [];
        for (const u of this.units) {
          if (u.ownerId !== t.id || u.hp <= 0) continue;
          const promo = promoteMap[u.type];
          if (!promo) continue;
          const at = { lane: u.lane ?? 0, dist: u.dist, lateralOffset: u.lateralOffset };
          promoted.push({ ...promo, at });
          this.spawnBurstParticles(u.x, u.y + 1.4, u.z, 0xfbbf24, 8, 3.8);
          this.spawnBurstParticles(u.x, u.y + 1.6, u.z, 0x22d3ee, 6, 3.2);
          this.promoteSpawnedUnitInPlace(u, promo.to, u.category);
        }
        for (const p of promoted) {
          const cat: 'squad' | 'rail' | 'tank' | 'special' =
            p.role === 'enforcer' ? 'squad' : p.role === 'ranger' ? 'rail' : p.role === 'stryker' ? 'tank' : 'special';
          this.spawnBarracksUnit(t, p.to, cat, p.at.lateralOffset, 0, 0, 0, {
            roleTag: p.role,
            label: p.label,
            at: p.at,
          });
        }
        if (promoted.length > 0) {
          this.addFloatingText(t.x, t.y + 4.4, t.z, 'ELITE SQUAD OVERHAUL!', '#4ade80', 1.3);
        }
      }

      // Immediately seed newly unlocked slot timer cleanly without destroying existing units
      for (const slot of slots) {
        if (t.vasTimers[slot.id] === undefined) {
          t.vasTimers[slot.id] = allowFreshSpawn ? 0.5 : slot.interval;
        }
      }
      return;
    }

    if (t.type === 'strike_team') {
      const slots = getStrikeTeamSlots(t.topTier);
      const isApexTier = t.topTier >= 5; // Lv. 6 (topTier 5): Full Vanguard Task Force Overhaul!
      if (!t.vstTimers) t.vstTimers = {};

      // Live in-place promotion at Level 6: ALL 6 active road units immediately promote with gold/cyan flash particles!
      const promoteMap: Partial<Record<UnitType, { to: UnitType; role: string; label: string; cat: 'squad' | 'rail' | 'tank' | 'special' }>> = {
        vst_assaulter: { to: 'vst_ghost', role: 'assaulter', label: 'Ghost Squad', cat: 'squad' },
        vst_breacher: { to: 'vst_murker_breacher', role: 'breacher', label: 'Murker Breacher', cat: 'special' },
        vst_marksman: { to: 'vst_silencer_sniper', role: 'marksman', label: 'Silencer Sniper', cat: 'rail' },
        vst_ram_truck: { to: 'vst_shredder_guntruck', role: 'truck', label: 'Shredder Guntruck', cat: 'tank' },
        vst_abrams_mbt: { to: 'vst_sepv3_mbt', role: 'tank', label: 'SEPv3 Hullbuster', cat: 'tank' },
        vst_goliath_mk1: { to: 'vst_goliath_mk2', role: 'goliath', label: 'Goliath Mk-II', cat: 'special' },
      };
      if (isApexTier) {
        const promoted: Array<{ to: UnitType; role: string; label: string; cat: 'squad' | 'rail' | 'tank' | 'special'; at: { lane: number; dist: number; lateralOffset: number } }> = [];
        for (const u of this.units) {
          if (u.ownerId !== t.id || u.hp <= 0) continue;
          const promo = promoteMap[u.type];
          if (!promo) continue;
          const at = { lane: u.lane ?? 0, dist: u.dist, lateralOffset: u.lateralOffset };
          promoted.push({ ...promo, at });
          this.spawnBurstParticles(u.x, u.y + 1.5, u.z, 0xfbbf24, 10, 4.2);
          this.spawnBurstParticles(u.x, u.y + 1.8, u.z, 0x22d3ee, 8, 3.6);
          this.promoteSpawnedUnitInPlace(u, promo.to, u.category);
        }
        for (const p of promoted) {
          this.spawnBarracksUnit(t, p.to, p.cat, p.at.lateralOffset, 0, 0, 0, {
            roleTag: p.role,
            label: p.label,
            at: p.at,
          });
        }
        if (promoted.length > 0) {
          this.addFloatingText(t.x, t.y + 4.8, t.z, 'TASK FORCE OVERHAUL!', '#fbbf24', 1.35);
        }
      }

      // Immediately seed newly unlocked slot timers cleanly without destroying existing units
      for (const slot of slots) {
        if (t.vstTimers[slot.id] === undefined) {
          t.vstTimers[slot.id] = allowFreshSpawn ? 0.5 : slot.interval;
        }
      }
      return;
    }

    if (t.type === 'hideout') {
      const slots = getHideoutSlots(t.topTier);
      const lvl = t.topTier + 1;
      if (!t.hideoutTimers) t.hideoutTimers = {};

      // Lv. 3 Hollow-Points: live buff active Street Thugs & Gang Gunmen in-place (+Hidden, higher HP/DMG)
      if (lvl === 3) {
        let buffed = false;
        for (const u of this.units) {
          if (u.ownerId !== t.id || u.hp <= 0) continue;
          if (u.type === 'hideout_thug') {
            const pct = u.hp / Math.max(1, u.maxHp);
            u.maxHp = 150;
            u.hp = Math.max(1, Math.round(150 * pct));
            u.damage = 48;
            u.hiddenDetection = true;
            this.spawnBurstParticles(u.x, u.y + 1.2, u.z, 0xef4444, 6, 3.2);
            buffed = true;
          } else if (u.type === 'hideout_gunman') {
            const pct = u.hp / Math.max(1, u.maxHp);
            u.maxHp = 190;
            u.hp = Math.max(1, Math.round(190 * pct));
            u.damage = 28;
            u.hiddenDetection = true;
            this.spawnBurstParticles(u.x, u.y + 1.2, u.z, 0xfbbf24, 6, 3.2);
            buffed = true;
          }
        }
        if (buffed) {
          this.addFloatingText(t.x, t.y + 4.2, t.z, 'HOLLOW-POINTS + HIDDEN!', '#f87171', 1.15);
        }
      }

      // Lv. 5 Syndicate Takeover: live in-place promotion of ALL 3 active road unit slots!
      if (lvl >= 5) {
        const promoMap: Partial<Record<UnitType, { to: UnitType; role: string; label: string; cat: 'squad' | 'rail' | 'tank' | 'special' }>> = {
          hideout_thug: { to: 'hideout_vet_thug', role: 'thug', label: 'Veteran Street Thug', cat: 'squad' },
          hideout_gunman: { to: 'hideout_syn_gunman', role: 'gunman', label: 'Syndicate Gunman', cat: 'squad' },
          hideout_enforcer: { to: 'hideout_boss_enforcer', role: 'heavy', label: 'Syndicate Boss Enforcer', cat: 'special' },
          hideout_interceptor: { to: 'hideout_super_interceptor', role: 'heavy', label: 'Supercharged Interceptor', cat: 'tank' },
        };
        const promoted: Array<{ to: UnitType; role: string; label: string; cat: 'squad' | 'rail' | 'tank' | 'special'; at: { lane: number; dist: number; lateralOffset: number } }> = [];
        for (const u of this.units) {
          if (u.ownerId !== t.id || u.hp <= 0) continue;
          const promo = promoMap[u.type];
          if (!promo) continue;
          const at = { lane: u.lane ?? 0, dist: u.dist, lateralOffset: u.lateralOffset };
          promoted.push({ ...promo, at });
          this.spawnBurstParticles(u.x, u.y + 1.4, u.z, 0xfbbf24, 8, 3.8);
          this.spawnBurstParticles(u.x, u.y + 1.6, u.z, 0xef4444, 7, 3.4);
          this.promoteSpawnedUnitInPlace(u, promo.to, u.category);
        }
        for (const p of promoted) {
          this.spawnBarracksUnit(t, p.to, p.cat, p.at.lateralOffset, 0, 0, 0, {
            roleTag: p.role,
            label: p.label,
            at: p.at,
          });
        }
        if (promoted.length > 0) {
          this.addFloatingText(t.x, t.y + 4.5, t.z, 'SYNDICATE TAKEOVER!', '#fbbf24', 1.3);
        }
      }

      for (const slot of slots) {
        if (t.hideoutTimers[slot.id] === undefined) {
          t.hideoutTimers[slot.id] = allowFreshSpawn ? 0.5 : slot.interval;
        }
      }
      return;
    }

    if (t.type === 'scrapyard') {
      const st = getScrapyardStats(t.topTier, t.bottomTier);
      const stale = this.units.filter((u) => u.ownerId === t.id && u.hp > 0 && u.type !== st.unitType);
      if (stale.length > 0) {
        for (const u of stale) {
          const at = { lane: u.lane ?? 0, dist: u.dist, lateralOffset: u.lateralOffset };
          u.skipDeathAnim = true;
          u.hp = 0;
          this.spawnBarracksUnit(t, st.unitType, st.unitType === 'scrap_warrig' ? 'tank' : 'squad', at.lateralOffset, 0, 0, 0, {
            overrideHp: st.overrideHp,
            at,
          });
        }
        t.spawnTimer = st.spawnInterval;
      } else if (allowFreshSpawn && this.units.filter((u) => u.ownerId === t.id && u.hp > 0).length === 0) {
        this.spawnBarracksUnit(t, st.unitType, st.unitType === 'scrap_warrig' ? 'tank' : 'squad', 0, 0, 0, 0, {
          overrideHp: st.overrideHp,
        });
        t.spawnTimer = st.spawnInterval;
      }
      return;
    }

    if (t.type === 'first_responders' && allowFreshSpawn && !this.isSubmerged) {
      const st = getFirstRespondersStats(t.topTier, t.bottomTier);
      const hpBonus = getMasteryUnitHpMult(this.profile, 'first_responders') - 1;
      let spawnedAny = false;
      if (st.swatCount > 0 && this.units.filter((u) => u.ownerId === t.id && u.hp > 0 && u.type === 'swat_operative').length === 0) {
        this.spawnBarracksUnit(t, 'swat_operative', 'special', 0, 1.0, hpBonus);
        spawnedAny = true;
      }
      if (st.militaryCount > 0 && this.units.filter((u) => u.ownerId === t.id && u.hp > 0 && u.type === 'military_trooper').length === 0) {
        this.spawnBarracksUnit(t, 'military_trooper', 'special', 0, 1.4, hpBonus);
        spawnedAny = true;
      }
      if (st.medicCount > 0 && this.units.filter((u) => u.ownerId === t.id && u.hp > 0 && u.type === 'medic_responder').length === 0) {
        this.spawnBarracksUnit(t, 'medic_responder', 'special', 0, 1.6, hpBonus);
        const med = this.units[this.units.length - 1];
        if (med && med.type === 'medic_responder') {
          med.frBoatHealAmount = st.healPerPulse;
          med.frHealTimer = st.healInterval;
        }
        spawnedAny = true;
      }
      if (st.hasBoat && this.units.filter((u) => u.ownerId === t.id && u.hp > 0 && (u.type === 'police_car' || u.type === 'ambulance' || u.frResponseCar)).length === 0) {
        const roadType: UnitType = st.boatHealerMode ? 'ambulance' : 'police_car';
        this.spawnBarracksUnit(t, roadType, 'tank', 0, 0.5, hpBonus, st.boatDamageMult - 1);
        const spawned = this.units[this.units.length - 1];
        if (spawned) {
          spawned.frBoatHealerMode = st.boatHealerMode;
          spawned.frBoatHealAmount = st.healPerPulse;
          spawned.frBoatDamageMult = st.boatDamageMult;
          spawned.frHealTimer = Math.max(1.0, st.healInterval);
          spawned.frBoatAnchored = false;
          spawned.frResponseCar = true;
        }
        t.frBoatTimer = 18.0;
      }
      if (spawnedAny) t.spawnTimer = st.spawnInterval;
    }
  }

  public isMechAirlifting(towerId: number): boolean {
    return this.mechAirlifts.some((a) => a.towerId === towerId);
  }

  public upgradeTower(towerId: number, path: 'top' | 'bottom') {
    const t = this.towers.find((x) => x.id === towerId);
    if (!t) return;
    if (t.type === 'vanguard_mech' && this.isMechAirlifting(t.id)) {
      this.addFloatingText(t.x, t.y + 3.6, t.z, 'AIRLIFT IN PROGRESS', '#fbbf24', 1.05);
      return;
    }
    const prevTop = t.topTier;
    const prevBot = t.bottomTier;
    const spent = this.tryBuyUpgradeStep(t, path);
    if (spent <= 0) return;
    this.finalizeTowerUpgrade(t, 1, path, spent, prevTop, prevBot);
  }

  public autoMaxUpgradeTower(towerId: number, primaryPath: 'top' | 'bottom') {
    const t = this.towers.find((x) => x.id === towerId);
    if (!t) return;
    if (t.type === 'vanguard_mech') {
      // Single-upgrade restriction per airlift cycle
      this.upgradeTower(towerId, primaryPath);
      return;
    }
    const prevTop = t.topTier;
    const prevBot = t.bottomTier;
    const oppositePath: 'top' | 'bottom' = primaryPath === 'top' ? 'bottom' : 'top';
    let steps = 0;
    let totalSpent = 0;
    // Max-buying path B below level 2 buys the shared levels first
    if (LEVEL2_BRANCH_TOWERS.has(t.type) && primaryPath === 'bottom') {
      while (t.bottomTier === 0 && t.topTier < 2) {
        const s = this.tryBuyUpgradeStep(t, 'top');
        if (s <= 0) break;
        steps += 1;
        totalSpent += s;
      }
    }
    while (true) {
      const s = this.tryBuyUpgradeStep(t, primaryPath);
      if (s <= 0) break;
      steps += 1;
      totalSpent += s;
    }
    if (!isOnePathTower(t.type) && !LEVEL2_BRANCH_TOWERS.has(t.type)) {
      while (true) {
        const s = this.tryBuyUpgradeStep(t, oppositePath);
        if (s <= 0) break;
        steps += 1;
        totalSpent += s;
      }
    }
    if (steps <= 0) return;
    this.finalizeTowerUpgrade(t, steps, primaryPath, totalSpent, prevTop, prevBot);
  }

  private hasApexOfType(type: TowerType, excludeId?: number): boolean {
    return this.towers.some((other) => other.id !== excludeId && other.type === type && !!other.tier6 && other.hp > 0);
  }

  public upgradeTowerTier6(towerId: number) {
    const t = this.towers.find((x) => x.id === towerId);
    if (!t || t.tier6) return;
    if (t.type === 'vanguard_mech' && this.isMechAirlifting(t.id)) {
      this.addFloatingText(t.x, t.y + 3.6, t.z, 'AIRLIFT IN PROGRESS', '#fbbf24', 1.05);
      return;
    }
    if (t.topTier < getMaxTowerLevel(t.type) && t.bottomTier < 5) return;
    if (this.hasApexOfType(t.type, t.id)) return;
    const info = TIER6_UPGRADES[t.type];
    if (!info || info.enabled === false) return;
    const unlocked = info.enabled === true ? true : (this.isSandbox ? this.sandboxAllowTier6 : this.profile.unlockedTier6.includes(t.type));
    if (!unlocked) return;
    if (this.cash < info.cost) return;

    this.cash -= info.cost;
    t.totalInvested += info.cost;
    this.matchInvestedByType[t.type] = (this.matchInvestedByType[t.type] ?? 0) + info.cost;
    t.tier6 = true;
    // Automatically include/max remaining Tier 1-2 crosspath stat upgrades on Tier 6 Apex
    t.topTier = Math.max(t.topTier, 2);
    t.bottomTier = Math.max(t.bottomTier, 2);
    const apexMaxHp = getTowerMaxHp(t.type, t.topTier, t.bottomTier, true);
    t.maxHp = apexMaxHp;
    t.hp = apexMaxHp;
    t.auxCooldown = 0.1;
    t.auxCounter = 0;
    if (t.type === 'gunslinger') {
      t.gunslingerWeapon = 'bounty';
    }

    if (!this.isSandbox) this.profile.stats.totalUpgrades += 1;
    this.recordDailyMission('upgrades', 1);
    this.applyTowerVisualUpgrade(t);
    this.updateSelectedRing();
    this.audio.playVictoryFanfare();
    this.spawnBurstParticles(t.x, t.y + 2.8, t.z, 0xfbbf24, 24, 6.5);
    this.addFloatingText(t.x, t.y + 4.4, t.z, `APEX: ${info.name.toUpperCase()}`, '#fde047', 1.25);
    this.emitSnapshot(true);
  }

  public setGunslingerWeapon(towerId: number, weapon: GunslingerWeaponChoice) {
    const t = this.towers.find((x) => x.id === towerId && x.type === 'gunslinger');
    if (!t) return;
    const unlocked = getGunslingerUnlockedWeapons(t.topTier, t.bottomTier, !!t.tier6);
    if (!unlocked.includes(weapon)) return;
    if (t.gunslingerWeapon === weapon) return;
    t.gunslingerWeapon = weapon;

    const vTop = t.tier6 ? 5 : t.topTier;
    const vBot = t.tier6 ? 5 : t.bottomTier;
    if (t.gunslingerRig) {
      t.group.remove(t.gunslingerRig.rootPivot);
      disposeObject3D(t.gunslingerRig.rootPivot);
    }
    const rig = createGunslingerModel(vTop, vBot, weapon, !!t.tier6);
    rig.torsoPivot.rotation.y = t.angleY;
    t.group.add(rig.rootPivot);
    t.gunslingerRig = rig;

    const st = getGunslingerStats(t.topTier, t.bottomTier, !!t.tier6, weapon);
    t.ammo = st.maxAmmo;
    t.reloading = true;
    t.reloadTimer = Math.min(0.42, st.reloadTime * 0.42);
    t.aimState = 'idle';
    t.aimTimer = 0;
    t.dualLeftNext = false;
    t.holstered = st.isBountyHunter && (st.weaponMode === 'bounty' || st.weaponMode === 'apex');
    if (weapon === 'bounty' && st.isBountyHunter) {
      this.audio.playHighNoonDraw();
    } else {
      this.audio.playReloadLock();
    }
    this.updateSelectedRing();
    this.emitSnapshot(true);
  }

  /** AA loses its stances once the soldier is replaced by a turret. */
  private towerCanStance(t: TowerEntity): boolean {
    return canTowerChangeStance(t.type) && !(t.type === 'aa_gunner' && Math.max(t.topTier, t.bottomTier) >= 3);
  }

  private getSpotterAccuracyBonus(t: TowerEntity): number {
    for (const sp of this.towers) {
      if (sp === t || sp.type !== 'recon_sniper' || sp.hp <= 0) continue;
      const r = getSpotterAuraRadius(sp.bottomTier);
      if (r > 0 && Math.hypot(t.x - sp.x, t.z - sp.z) <= r) return SPOTTER_ACCURACY_BONUS;
    }
    return 0;
  }

  public setTowerStance(towerId: number, stance: TacticalStance) {
    const t = this.towers.find((x) => x.id === towerId);
    if (!t || !this.towerCanStance(t)) return;
    if (stance === 'prone' && !canTowerProne(t.type)) return;
    t.stance = stance;
    this.updateSelectedRing();
    this.emitSnapshot(true);
  }

  private getTowerStanceInfo(t: TowerEntity) {
    const stance: TacticalStance = this.towerCanStance(t) ? t.stance ?? 'stand' : 'stand';
    const canStance = this.towerCanStance(t);
    const canProne = canTowerProne(t.type);
    const stanceReady = isStanceSettled(t, stance);
    const mods = STANCE_MODIFIERS[stance];
    const onCliff = !!t.onCliff || t.y > 0.6;
    const rangeMult = (stance === 'prone' && stanceReady ? mods.rangeMult : 1) * (onCliff ? 1.1 : 1);
    const fireRateMult = stance === 'crouch' ? mods.fireRateMult : 1;
    const turnSpeedMult = mods.turnSpeedMult;
    const damageType = getTowerDamageType(t.type, t.topTier, t.bottomTier, !!t.tier6);
    const baseAcc = getTowerBaseAccuracy(t.type, t.topTier, t.bottomTier, t.gunslingerWeapon);
    const spotterBonus = this.getSpotterAccuracyBonus(t);
    const accuracy = Math.min(100, computeEffectiveAccuracy(baseAcc, stance, stanceReady, onCliff, false, false) + spotterBonus);
    return { stance, canStance, canProne, stanceReady, spotterBonus, mods, onCliff, rangeMult, fireRateMult, turnSpeedMult, damageType, baseAcc, accuracy };
  }

  private rollBallisticHit(t: TowerEntity, target: EnemyEntity, mx: number, my: number, mz: number, color: number): boolean {
    const info = this.getTowerStanceInfo(t);
    if (info.baseAcc >= 100) return true;
    const est = ENEMY_STATS[target.type];
    const targetIsFast = est.speed >= 4.2 || target.type === 'scout';
    const spotterActive = target.tagTimer > 0 || target.revealedTimer > 0;
    const acc = computeEffectiveAccuracy(info.baseAcc, info.stance, info.stanceReady, info.onCliff, targetIsFast, spotterActive) + info.spotterBonus;
    if (Math.random() * 100 >= acc) {
      this.spawnStrayRound(mx, my, mz, target, color, true);
      return false;
    }
    return true;
  }

  public sellTower(towerId: number) {
    const idx = this.towers.findIndex((x) => x.id === towerId);
    if (idx === -1) return;
    const t = this.towers[idx];
    const refund = Math.floor(t.totalInvested * 0.5); // 50% salvage refund rule
    this.cash += refund;
    this.addFloatingText(t.x, t.y + 3.0, t.z, `+$${refund}`, '#4ade80', 1.1);
    this.disposeLeviathanBeams(t);
    disposeAviationRuntime(t.aviation, this.scene);
    this.deployFx.startSellExtraction(this.scene, t.group, t.type, t.x, t.y, t.z, this.effectsQuality, () => {
      this.scene.remove(t.group);
      disposeObject3D(t.group);
    });
    const pIdx = this.towerHitProxies.indexOf(t.hitProxy);
    if (pIdx !== -1) this.towerHitProxies.splice(pIdx, 1);
    // Clean up any Sentries & Repair Drone owned by this Engineer, or Drones owned by Drone Operator
    this.removeEngineerAssets(towerId);
    this.removeOperatorDrones(towerId);
    this.cleanupMechAirliftForTower(towerId, true);
    this.roleUpgradeAnims.cancelForTower(towerId, this.scene, false);
    this.releaseShadowInstance(t.group);
    if (this.mechPilotTowerId === towerId) {
      this.cleanupMechPilotDrone();
      this.mechPilotTowerId = null;
      this.mechPilotState = 'idle';
      this.mechPilotFiring = false;
    }
    this.towers.splice(idx, 1);
    if (this.patrolTargetingTowerId === towerId) {
      this.patrolTargetingTowerId = null;
    }
    if (this.droneTaskingTowerId === towerId) {
      this.droneTaskingTowerId = null;
      if (this.tabletWaypointRing) this.tabletWaypointRing.visible = false;
    }
    if (this.jtacTaskingTowerId === towerId) {
      this.jtacTaskingTowerId = null;
      if (this.tabletWaypointRing) this.tabletWaypointRing.visible = false;
    }
    if (this.selectedTowerId === towerId) {
      this.selectedTowerId = null;
      this.updateSelectedRing();
    }
    this.audio.playSell();
    this.emitSnapshot(true);
  }

  private getUpgradeList(type: TowerType, path: 'top' | 'bottom') {
    if (path === 'bottom' && isOnePathTower(type)) return [];
    if (type === 'ranger') return path === 'top' ? RANGER_TOP_UPGRADES : RANGER_BOTTOM_UPGRADES;
    if (type === 'recon_sniper') return path === 'top' ? RECON_SNIPER_TOP_UPGRADES : RECON_SNIPER_BOTTOM_UPGRADES;
    if (type === 'engineer') return path === 'top' ? ENGINEER_TOP_UPGRADES : ENGINEER_BOTTOM_UPGRADES;
    if (type === 'mortar') return path === 'top' ? MORTAR_TOP_UPGRADES : MORTAR_BOTTOM_UPGRADES;
    if (type === 'aa_gunner') return path === 'top' ? AA_GUNNER_TOP_UPGRADES : AA_GUNNER_BOTTOM_UPGRADES;
    if (type === 'vanguard_assault_squad') {
      return path === 'top' ? VANGUARD_ASSAULT_SQUAD_TOP_UPGRADES : VANGUARD_ASSAULT_SQUAD_BOTTOM_UPGRADES;
    }
    if (type === 'gunslinger') return path === 'top' ? GUNSLINGER_TOP_UPGRADES : GUNSLINGER_BOTTOM_UPGRADES;
    if (type === 'assassin') return path === 'top' ? ASSASSIN_TOP_UPGRADES : ASSASSIN_BOTTOM_UPGRADES;
    if (type === 'jtac') return path === 'top' ? JTAC_TOP_UPGRADES : JTAC_BOTTOM_UPGRADES;
    if (type === 'drone_operator') return path === 'top' ? DRONE_OPERATOR_TOP_UPGRADES : DRONE_OPERATOR_BOTTOM_UPGRADES;
    if (type === 'cobalt_9') {
      return path === 'top' ? getModDef('cobalt_9', this.getEquippedMod('cobalt_9')).upgrades : COBALT_9_BOTTOM_UPGRADES;
    }
    if (type === 'starbreaker') {
      return getModDef('starbreaker', this.getEquippedMod('starbreaker')).upgrades;
    }
    if (type === 'headhunter') return path === 'top' ? HEADHUNTER_TOP_UPGRADES : HEADHUNTER_BOTTOM_UPGRADES;
    if (type === 'leviathan') return path === 'top' ? LEVIATHAN_TOP_UPGRADES : LEVIATHAN_BOTTOM_UPGRADES;
    if (type === 'scrapyard') return path === 'top' ? SCRAPYARD_TOP_UPGRADES : SCRAPYARD_BOTTOM_UPGRADES;
    if (type === 'strike_team') return path === 'top' ? STRIKE_TEAM_TOP_UPGRADES : STRIKE_TEAM_BOTTOM_UPGRADES;
    if (type === 'void_miner') return path === 'top' ? VOID_MINER_TOP_UPGRADES : VOID_MINER_BOTTOM_UPGRADES;
    if (type === 'arbalist') return path === 'top' ? ARBALIST_TOP_UPGRADES : ARBALIST_BOTTOM_UPGRADES;
    if (type === 'meltdown') return path === 'top' ? MELTDOWN_TOP_UPGRADES : MELTDOWN_BOTTOM_UPGRADES;
    if (type === 'harvester') return path === 'top' ? HARVESTER_TOP_UPGRADES : HARVESTER_BOTTOM_UPGRADES;
    if (type === 'hideout') return path === 'top' ? HIDEOUT_TOP_UPGRADES : HIDEOUT_BOTTOM_UPGRADES;
    if (type === 'sonic_soldier') return path === 'top' ? SONIC_SOLDIER_TOP_UPGRADES : SONIC_SOLDIER_BOTTOM_UPGRADES;
    if (type === 'first_responders') return path === 'top' ? FIRST_RESPONDERS_TOP_UPGRADES : FIRST_RESPONDERS_BOTTOM_UPGRADES;
    if (type === 'marksman') return path === 'top' ? MARKSMAN_TOP_UPGRADES : MARKSMAN_BOTTOM_UPGRADES;
    if (type === 'scout') return path === 'top' ? SCOUT_TOP_UPGRADES : SCOUT_BOTTOM_UPGRADES;
    if (type === 'shotgunner') {
      return path === 'top' ? getModDef('shotgunner', this.getEquippedMod('shotgunner')).upgrades : SHOTGUNNER_BOTTOM_UPGRADES;
    }
    if (type === 'vanguard_mech') return path === 'top' ? VANGUARD_MECH_TOP_UPGRADES : VANGUARD_MECH_BOTTOM_UPGRADES;
    if (type === 'supply_truck') return path === 'top' ? SUPPLY_TRUCK_TOP_UPGRADES : SUPPLY_TRUCK_BOTTOM_UPGRADES;
    if (type === 'gunboat') return path === 'top' ? GUNBOAT_TOP_UPGRADES : GUNBOAT_BOTTOM_UPGRADES;
    if (type === 'droid_station') return path === 'top' ? DROID_STATION_TOP_UPGRADES : DROID_STATION_BOTTOM_UPGRADES;
    if (type === 'supply_line') return path === 'top' ? SUPPLY_LINE_TOP_UPGRADES : SUPPLY_LINE_BOTTOM_UPGRADES;
    if (type === 'helicopter_base') return HELICOPTER_BASE_UPGRADES;
    if (type === 'gunship_runway') return GUNSHIP_RUNWAY_UPGRADES;
    if (type === 'jet_air_base') return JET_AIR_BASE_UPGRADES;
    return path === 'top' ? HIDEOUT_TOP_UPGRADES : HIDEOUT_BOTTOM_UPGRADES;
  }

  // --- Ghost & Placement ---

  /** Un-upgraded tower model, used for placement ghosts and the lobby armory turntables. */
  private createTowerPreviewRoot(type: TowerType): THREE.Object3D {
    return (
      type === 'ranger'
        ? createRangerModel(0, 0).rootPivot
        : type === 'recon_sniper'
        ? createReconSniperModel(0, 0).rootPivot
        : type === 'engineer'
        ? createEngineerModel(0, 0).rootPivot
        : type === 'mortar'
        ? createMortarTeamModel(0, 0).rootPivot
        : type === 'aa_gunner'
        ? createAAGunnerModel(0, 0).rootPivot
        : type === 'gunslinger'
        ? createGunslingerModel(0, 0).rootPivot
        : type === 'assassin'
        ? createAssassinModel(0, 0).rootPivot
        : type === 'jtac'
        ? createJTACModel(0, 0).rootPivot
        : type === 'drone_operator'
        ? createDroneOperatorModel(0, 0).rootPivot
        : type === 'cobalt_9'
        ? createCobalt9Model(0, 0, this.getEquippedMod('cobalt_9')).rootPivot
        : type === 'starbreaker'
        ? createStarbreakerModel(0, 0, this.getEquippedMod('starbreaker')).rootPivot
        : type === 'headhunter'
        ? createHeadhunterModel(0, 0).rootPivot
        : type === 'leviathan'
        ? createLeviathanModel(0, 0).rootPivot
        : type === 'scrapyard'
        ? createScrapyardModel(0, 0).rootPivot
        : type === 'strike_team'
        ? createStrikeTeamModel(0, 0).rootPivot
        : type === 'void_miner'
        ? createVoidMinerModel(0).rootPivot
        : type === 'arbalist'
        ? createArbalistModel(0).rootPivot
        : type === 'meltdown'
        ? createMeltdownModel(0).rootPivot
        : type === 'harvester'
        ? createHarvesterModel(0).rootPivot
        : type === 'hideout'
        ? createHideoutModel(0).rootPivot
        : type === 'sonic_soldier'
        ? createSonicSoldierModel(0).rootPivot
        : type === 'first_responders'
        ? createFirstRespondersModel(0, 0).rootPivot
        : type === 'marksman'
        ? createMarksmanModel(0).rootPivot
        : type === 'scout'
        ? createScoutModel(0).rootPivot
        : type === 'shotgunner'
        ? createShotgunnerModel(0, this.getEquippedMod('shotgunner')).rootPivot
        : type === 'vanguard_mech'
        ? createVanguardMechModel(0, false).rootPivot
        : type === 'supply_truck'
        ? createSupplyTruckModel(0, 0).rootPivot
        : type === 'vanguard_assault_squad'
        ? createPMCBaseModel().rootPivot
        : type === 'gunboat'
        ? createGunboatModel(0, 0).rootPivot
        : type === 'droid_station'
        ? createDroidStationModel(0)
        : type === 'supply_line'
        ? createSupplyLineModel(0)
        : isAviationTowerType(type)
        ? buildAviationBaseModel(type).group
        : createHideoutModel(0).rootPivot
    );
  }

  private rebuildGhost(type: TowerType) {
    if (this.ghostType === type) return;
    this.ghostType = type;
    while (this.ghostGroup.children.length > 0) {
      const c = this.ghostGroup.children[0];
      this.ghostGroup.remove(c);
      disposeObject3D(c);
    }
    const cfg = TOWER_CONFIGS[type];
    const mesh = this.createTowerPreviewRoot(type);

    mesh.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        const m = child as THREE.Mesh;
        m.material = this.ghostMaterial;
        m.castShadow = false;
        m.receiveShadow = false;
      }
    });
    this.ghostGroup.add(mesh);
    if (this.runwayGhost) {
      this.scene.remove(this.runwayGhost.group);
      disposeObject3D(this.runwayGhost.group);
      this.runwayGhost = null;
    }
    if (isAviationTowerType(type)) {
      this.runwayGhost = buildRunwayCorridorGhost(type);
      this.scene.add(this.runwayGhost.group);
    }
    this.ghostRangeRing.scale.setScalar(cfg.range);
    this.ghostRangeRing.visible = true;
    const shScale = Math.max(1.2, cfg.footprint * 1.45);
    this.ghostContactShadow.scale.setScalar(shScale);
    this.ghostContactShadow.visible = true;
    this.ghostGroup.visible = true;
  }

  private getCliffPlacementRadius(type: TowerType): number {
    // Require the tower's full physical body/bipod/stance radius to fit inside the cliff top boundary
    if (type === 'recon_sniper') return Math.max(TOWER_CONFIGS.recon_sniper.footprint, 1.55);
    if (type === 'assassin') return Math.max(TOWER_CONFIGS.assassin.footprint, 1.48);
    if (type === 'jtac') return Math.max(TOWER_CONFIGS.jtac.footprint, 1.48);
    if (type === 'drone_operator') return Math.max(TOWER_CONFIGS.drone_operator.footprint, 1.48);
    if (type === 'cobalt_9') return Math.max(TOWER_CONFIGS.cobalt_9.footprint, 1.52);
    if (type === 'marksman') return Math.max(TOWER_CONFIGS.marksman.footprint, 1.48);
    if (type === 'starbreaker') return Math.max(TOWER_CONFIGS.starbreaker.footprint, 1.48);
    if (type === 'first_responders') return Math.max(TOWER_CONFIGS.first_responders.footprint, 1.55);
    return TOWER_CONFIGS[type].footprint;
  }

  private getPlacementCheck(type: TowerType, x: number, z: number): { ok: boolean; y: number } {
    const cfg = TOWER_CONFIGS[type];
    if (this.isDetour) {
      if (!this.detourAllowedTowers.includes(type)) return { ok: false, y: 0 };
    } else if (this.activeChallenge) {
      if (!this.activeChallenge.allowedTowers.includes(type)) return { ok: false, y: 0 };
    } else if (!this.profile.equippedTowers.includes(type) || (!this.isSandbox && !this.profile.unlockedTowers.includes(type))) {
      return { ok: false, y: 0 };
    }
    const count = this.towers.filter((t) => t.type === type).length;
    if (count >= cfg.limit) return { ok: false, y: 0 };
    const placeCost = this.getEffectiveTowerPlaceCost(type);
    if (this.cash < placeCost) return { ok: false, y: 0 };

    let placeY = 0;
    const cliffRadius = this.getCliffPlacementRadius(type);
    const deckY = Math.max(0, this.floodCurrentY + 0.12);
    // Spawner towers are unusable while land is submerged
    if (this.isSubmerged && this.isSpawnerTowerType(type)) {
      return { ok: false, y: 0 };
    }
    if (cfg.placement === 'any') {
      // First Responders: float on water, float on land (even flooded!), and sit on cliffs!
      const cliffRes = this.builtMap.isCliffPlaceable(x, z, cliffRadius);
      if (cliffRes.ok) {
        placeY = cliffRes.y;
      } else if (this.builtMap.isWaterPlaceable(x, z, cfg.footprint)) {
        placeY = this.isSubmerged ? deckY : 0;
      } else if (this.builtMap.isLandPlaceable(x, z, cfg.footprint)) {
        placeY = this.isSubmerged ? deckY : 0;
      } else {
        return { ok: false, y: 0 };
      }
    } else if (cfg.placement === 'water') {
      if (!this.builtMap.isWaterPlaceable(x, z, cfg.footprint)) return { ok: false, y: 0 };
    } else if (cfg.placement === 'cliff') {
      const res = this.builtMap.isCliffPlaceable(x, z, cliffRadius);
      if (!res.ok) return { ok: false, y: 0 };
      placeY = res.y;
    } else if (cfg.placement === 'both') {
      const cliffRes = this.builtMap.isCliffPlaceable(x, z, cliffRadius);
      if (cliffRes.ok) {
        placeY = cliffRes.y;
      } else if (this.isSubmerged) {
        if (this.isOnSupplyTruckDeck(x, z)) {
          placeY = deckY;
        } else {
          return { ok: false, y: 0 };
        }
      } else if (!this.builtMap.isLandPlaceable(x, z, cfg.footprint)) {
        return { ok: false, y: 0 };
      }
    } else if (this.isSubmerged) {
      // During submersion, Supply Trucks can still deploy onto flooded land to create floating decks;
      // other non-spawner land towers can be placed on top of a Supply Truck deck!
      if (type === 'supply_truck' && this.builtMap.isLandPlaceable(x, z, cfg.footprint)) {
        placeY = deckY;
      } else if (this.isOnSupplyTruckDeck(x, z)) {
        placeY = deckY;
      } else {
        return { ok: false, y: 0 };
      }
    } else {
      if (!this.builtMap.isLandPlaceable(x, z, cfg.footprint)) return { ok: false, y: 0 };
    }

    for (const t of this.towers) {
      const minD = cfg.footprint + TOWER_CONFIGS[t.type].footprint * 0.72;
      if (Math.hypot(x - t.x, z - t.z) < minD) return { ok: false, y: placeY };
    }
    return { ok: true, y: placeY };
  }

  private checkPlacementValid(type: TowerType, x: number, z: number): boolean {
    return this.getPlacementCheck(type, x, z).ok;
  }

  private clampVehicleTurretYaw(rig: R6Rig, hullYaw: number, targetYaw: number, dt: number, heavy = false): void {
    if (!rig.turretPivot) return;
    const maxStep = (heavy ? 0.90 : 1.25) * dt;
    const clampedTarget = hullYaw + THREE.MathUtils.clamp(yawDelta(targetYaw, hullYaw), -THREE.MathUtils.degToRad(175), THREE.MathUtils.degToRad(175));
    rig.turretPivot.rotation.y = lerpAngle(rig.turretPivot.rotation.y, clampedTarget, Math.min(1, maxStep));
  }

  private updateGhost() {
    if (!this.selectedBuild || !this.hasHoverWorld) return;
    const x = this.hoverWorld.x;
    const z = this.hoverWorld.z;
    const res = this.getPlacementCheck(this.selectedBuild, x, z);
    this.ghostValid = res.ok;
    const isCliff = this.isCliffEligible(this.selectedBuild);
    const cliffRadius = this.getCliffPlacementRadius(this.selectedBuild);
    const cliffAtPos = isCliff ? this.builtMap.isCliffPlaceable(x, z, cliffRadius) : { ok: false, y: 0 };
    const exactTopAtPos = isCliff ? this.builtMap.getCliffTopY(x, z, 0) : null;
    const displayY = res.ok && res.y > 0
      ? res.y
      : cliffAtPos.ok
      ? cliffAtPos.y
      : exactTopAtPos !== null
      ? exactTopAtPos
      : isCliff && this.hoverWorld.y > 0.05
      ? this.hoverWorld.y
      : 0;
    this.ghostGroup.position.set(x, displayY, z);
    this.ghostGroup.rotation.y = isAviationTowerType(this.selectedBuild) ? this.placementYaw : 0;
    this.ghostRangeRing.position.set(x, displayY + 0.08, z);
    this.ghostContactShadow.position.set(x, displayY + 0.03, z);
    this.ghostGroup.visible = true;
    this.ghostRangeRing.visible = true;
    this.ghostContactShadow.visible = true;
    if (isAviationTowerType(this.selectedBuild) && this.runwayGhost) {
      this.runwayGhost.group.position.set(x, displayY + 0.02, z);
      this.runwayGhost.group.rotation.y = this.placementYaw;
      this.runwayGhost.group.visible = true;
      const obstacles = this.towers.map((tw) => ({
        x: tw.x,
        z: tw.z,
        radius: TOWER_CONFIGS[tw.type].footprint,
      }));
      const blk = checkRunwayBlocked(
        this.selectedBuild,
        x,
        z,
        this.placementYaw,
        { minX: -32, maxX: 32, minZ: -22, maxZ: 22 },
        obstacles
      );
      this.runwayGhost.setBlocked(blk.blocked);
      this.runwayWarning = blk.reason;
    } else {
      this.runwayWarning = null;
      if (this.runwayGhost) this.runwayGhost.group.visible = false;
    }
    const col = this.ghostValid ? 0x22c55e : 0xef4444;
    this.ghostMaterial.color.setHex(col);
    (this.ghostRangeRing.material as THREE.MeshBasicMaterial).color.setHex(col);
  }

  private tryPlaceTower(type: TowerType, x: number, z: number) {
    const check = this.getPlacementCheck(type, x, z);
    if (!check.ok) return;
    const cfg = TOWER_CONFIGS[type];
    const basePlaceCost = hasModBay(type) ? getModDef(type as ModBayTowerType, this.getEquippedMod(type)).placeCost : cfg.cost;
    const placeCost = Math.round(basePlaceCost * this.getTowerCostMult());
    this.cash -= placeCost;

    const placeY = check.y;
    const group = new THREE.Group();
    group.position.set(x, placeY, z);

    // Checkpoint 1: Instanced contact shadow instead of per-tower mesh (1 draw call total)
    const shScale = type === 'hideout' ? 5.8 : type === 'vanguard_assault_squad' ? 6.0 : type === 'gunboat' ? 4.4 : 2.5;
    // Shadow is positioned at world (x, 0.02, z) by the instanced system; group position handles local offset
    const shadowInstanceIdx = this.allocateShadowInstance(group, shScale);

    const hitGeo = new THREE.BoxGeometry(cfg.footprint * 2.1, 3.6, cfg.footprint * 2.1);
    const hitProxy = new THREE.Mesh(hitGeo, new THREE.MeshBasicMaterial({ visible: false }));
    hitProxy.position.y = 1.6;
    const id = this.nextId++;
    hitProxy.userData.towerId = id;
    group.add(hitProxy);
    this.towerHitProxies.push(hitProxy);

    const initMaxHp = getTowerMaxHp(type, 0, 0, false);
    this.matchInvestedByType[type] = (this.matchInvestedByType[type] ?? 0) + basePlaceCost;
    const entity: TowerEntity = {
      id,
      type,
      x,
      y: placeY,
      z,
      topTier: 0,
      bottomTier: 0,
      stance: 'stand',
      onCliff: this.builtMap.isCliffPlaceable(x, z, this.getCliffPlacementRadius(type)).ok || placeY > 0.6,
      totalInvested: basePlaceCost,
      activeModId: hasModBay(type) ? this.getEquippedMod(type) : undefined,
      priority: 'first',
      kills: 0,
      damageDealt: 0,
      hp: initMaxHp,
      maxHp: initMaxHp,
      group,
      shadowMesh: null as unknown as THREE.Mesh,
      shadowInstanceIdx,
      angleY: 0,
      cooldown: 0,
      ammo:
        type === 'ranger'
          ? getRangerStats(0, 0).maxAmmo
          : type === 'recon_sniper'
          ? getReconSniperStats(0, 0).maxAmmo
          : type === 'marksman'
          ? getMarksmanStats(0).maxAmmo
          : type === 'scout'
          ? getScoutStats(0).maxAmmo
          : type === 'vanguard_mech'
          ? getVanguardMechStats(0, false).maxAmmo
          : type === 'engineer'
          ? getEngineerStats(0, 0).maxAmmo
          : type === 'mortar'
          ? getMortarStats(0, 0).maxAmmo
          : type === 'aa_gunner'
          ? getAAGunnerStats(0, 0).maxAmmo
          : type === 'gunslinger'
          ? getGunslingerStats(0, 0).maxAmmo
          : type === 'assassin'
          ? getAssassinStats(0, 0).maxAmmo
          : type === 'jtac'
          ? getJTACStats(0, 0).maxAmmo
          : type === 'drone_operator'
          ? getDroneOperatorStats(0, 0).maxAmmo
          : type === 'cobalt_9'
          ? 0
          : type === 'meltdown'
          ? getMeltdownStats(0, 0).maxAmmo
          : type === 'arbalist'
          ? getArbalistStats(0, 0).maxAmmo
          : type === 'harvester'
          ? getHarvesterStats(0, 0).maxAmmo
          : type === 'hideout'
          ? getHideoutStats(0).maxAmmo
          : type === 'sonic_soldier'
          ? getSonicSoldierStats(0, 0).maxAmmo
          : type === 'gunboat'
          ? getGunboatStats(0, 0).maxAmmo
          : 0,
      reloading: false,
      reloadTimer: 0,
      recoil: 0,
      flashTimer: 0,
      bobPhase: Math.random() * Math.PI * 2,
      highNoonReady: false,
      bountyMarkTimer: 1.5,
      dualLeftNext: false,
      leftFlashTimer: 0,
      leftRecoil: 0,
      holstered: false,
      spawnTimer: 1.5, // Quick first squad spawn!
      railTimer: 5.0,
      quadTimer: 3.0,
      shieldTimer: 4.0,
      flameTimer: 4.0,
      flameActiveTimer: 0,
      specTimer: 3.5,
      tankTimer: 5.0,
      assRifleTimer: 2.0,
      assSniperTimer: 4.5,
      assBladeTimer: 1.5,
      sentryTimer: 1.2,
      thermiteTimer: 2.2,
      salvoRemaining: 0,
      salvoTimer: 0,
      stunTimer: 0,
      stunDuration: 1,
      aimState: 'idle',
      aimTimer: 0,
      noTargetTimer: 0,
      hitProxy,
    };

    if (type === 'ranger') {
      const rig = createRangerModel(0, 0);
      group.add(rig.rootPivot);
      entity.rangerRig = rig;
    } else if (type === 'recon_sniper') {
      const rig = createReconSniperModel(0, 0);
      rig.rootPivot.position.y = rig.groundOffsetY ?? 0.025;
      group.add(rig.rootPivot);
      entity.sniperRig = rig;
      entity.reconRevealActiveTimer = 0;
      entity.reconRevealCooldown = 0;
    } else if (type === 'marksman') {
      const rig = createMarksmanModel(0);
      if (placeY > 0.05) rig.rootPivot.position.y = rig.groundOffsetY ?? 0.025;
      group.add(rig.rootPivot);
      entity.marksmanRig = rig;
    } else if (type === 'scout') {
      const rig = createScoutModel(0);
      if (placeY > 0.05) rig.rootPivot.position.y = rig.groundOffsetY ?? 0.025;
      group.add(rig.rootPivot);
      entity.scoutRig = rig;
    } else if (type === 'shotgunner') {
      const rig = createShotgunnerModel(0, entity.activeModId ?? 'default');
      group.add(rig.rootPivot);
      entity.shotgunnerRig = rig;
      entity.shotgunBurstRemaining = 0;
      entity.shotgunBurstTimer = 0;
    } else if (type === 'vanguard_mech') {
      const rig = createVanguardMechModel(0, false, entity.activeModId ?? 'default');
      group.add(rig.rootPivot);
      entity.vanguardMechRig = rig;
      entity.mechRocketCooldown = 1.5;
      entity.mechPodLCooldown = 0;
      entity.mechPodRCooldown = 0;
      entity.mechShieldBashCooldown = 0;
      entity.mechShieldBashAnim = 0;
      entity.mechKneelTimer = 0;
      entity.mechLockOnTimer = 0;
      entity.mechRailCooldown = 2.0;
      entity.mechAltMuzzle = false;
    } else if (type === 'engineer') {
      const rig = createEngineerModel(0, 0);
      group.add(rig.rootPivot);
      entity.engineerRig = rig;
    } else if (type === 'mortar') {
      const rig = createMortarTeamModel(0, 0);
      group.add(rig.rootPivot);
      entity.mortarRig = rig;
    } else if (type === 'aa_gunner') {
      const rig = createAAGunnerModel(0, 0);
      group.add(rig.rootPivot);
      entity.aaRig = rig;
      entity.aaSelfRepairsLeft = 3;
    } else if (type === 'gunslinger') {
      const rig = createGunslingerModel(0, 0);
      group.add(rig.rootPivot);
      entity.gunslingerRig = rig;
    } else if (type === 'assassin') {
      const rig = createAssassinModel(0, 0);
      rig.rootPivot.position.y = placeY > 0.05 ? (rig.groundOffsetY ?? 0.025) : 0;
      group.add(rig.rootPivot);
      entity.assassinRig = rig;
      if (getMasteryTier(this.profile, 'assassin') >= 3) {
        this.attachAssassinApprentice(entity, 0, 0);
      }
    } else if (type === 'jtac') {
      const rig = createJTACModel(0, 0);
      rig.rootPivot.position.y = placeY > 0.05 ? (rig.groundOffsetY ?? 0.025) : 0;
      group.add(rig.rootPivot);
      entity.jtacRig = rig;
      entity.strikeTimer = 2.0;
      entity.flareTimer = 0;
    } else if (type === 'drone_operator') {
      const rig = createDroneOperatorModel(0, 0);
      rig.rootPivot.position.y = placeY > 0.05 ? (rig.groundOffsetY ?? 0.025) : 0;
      group.add(rig.rootPivot);
      entity.droneOpRig = rig;
      entity.fpvTimer = 2.2;
    } else if (type === 'cobalt_9') {
      const modId = entity.activeModId ?? this.getEquippedMod('cobalt_9');
      const rig = createCobalt9Model(0, 0, modId);
      rig.rootPivot.position.y = placeY > 0.05 ? (rig.groundOffsetY ?? 0.025) : 0;
      group.add(rig.rootPivot);
      entity.cobaltRig = rig;
      entity.cobaltMode = modId === 'heavy_laser_sniper' ? 'railgun' : 'minigun';
    } else if (type === 'starbreaker') {
      const modId = entity.activeModId ?? this.getEquippedMod('starbreaker');
      const rig = createStarbreakerModel(0, 0, modId);
      rig.rootPivot.position.y = placeY > 0.05 ? (rig.groundOffsetY ?? 0.02) : 0;
      group.add(rig.rootPivot);
      entity.starbreakerRig = rig;
    } else if (type === 'headhunter') {
      const rig = createHeadhunterModel(0, 0);
      group.add(rig.rootPivot);
      entity.headhunterRig = rig;
      entity.trophyStacks = 0;
      entity.headhunterCritCount = 0;
      entity.slashAnimTimer = 0;
      entity.slashSwingDir = 1;
    } else if (type === 'leviathan') {
      const rig = createLeviathanModel(0, 0);
      group.add(rig.rootPivot);
      entity.leviathanRig = rig;
      entity.leviathanMode = 'pressure_shards';
      entity.leviathanSecondaryMode = 'freezing_beam';
      entity.leviathanSplitTarget = false;
      entity.tidalJudgementTimer = 0;
      entity.tidalJudgementCooldown = 0;
    } else if (type === 'scrapyard') {
      const rig = createScrapyardModel(0, 0);
      group.add(rig.rootPivot);
      entity.scrapyardRig = rig;
      entity.spawnTimer = 2.0;
      const nearest = this.findNearestRoadPoint(x, z);
      group.rotation.y = Math.atan2(nearest.x - x, nearest.z - z);
    } else if (type === 'strike_team') {
      const rig = createStrikeTeamModel(0, 0);
      group.add(rig.rootPivot);
      entity.strikeTeamRig = rig;
      entity.vstTimers = {};
      entity.spawnTimer = 1.5;
      const nearest = this.findNearestRoadPoint(x, z);
      group.rotation.y = Math.atan2(nearest.x - x, nearest.z - z);
    } else if (type === 'void_miner') {
      const rig = createVoidMinerModel(0);
      group.add(rig.rootPivot);
      entity.voidMinerRig = rig;
      entity.voidEssence = 0;
      entity.voidBaseHpAdded = 0;
    } else if (type === 'arbalist') {
      const rig = createArbalistModel(0);
      group.add(rig.rootPivot);
      entity.arbalistRig = rig;
    } else if (type === 'meltdown') {
      const rig = createMeltdownModel(0);
      group.add(rig.rootPivot);
      entity.meltdownRig = rig;
      entity.meltdownNapalmCooldown = 0;
    } else if (type === 'harvester') {
      const rig = createHarvesterModel(0);
      group.add(rig.rootPivot);
      entity.harvesterRig = rig;
      entity.harvesterLinkedCount = 0;
      entity.harvesterSiphonedTypes = [];
      entity.harvesterMuzzleToggle = 0;
    } else if (type === 'hideout') {
      const rig = createHideoutModel(0);
      group.add(rig.rootPivot);
      entity.hideoutRig = rig;
      entity.hideoutTimers = {};
      entity.hideoutHeavyToggle = false;
      entity.spawnTimer = 2.0;
      const nearest = this.findNearestRoadPoint(x, z);
      group.rotation.y = Math.atan2(nearest.x - x, nearest.z - z);
    } else if (type === 'sonic_soldier') {
      const rig = createSonicSoldierModel(0);
      group.add(rig.rootPivot);
      entity.sonicSoldierRig = rig;
      entity.sonicOverchargeCount = 0;
    } else if (type === 'first_responders') {
      const rig = createFirstRespondersModel(0, 0);
      group.add(rig.rootPivot);
      entity.firstRespondersRig = rig;
      entity.spawnTimer = 1.6;
      entity.frBoatTimer = 4.0;
      entity.frHealTimer = 2.0;
      entity.frReviveUsed = false;
      entity.frRescuedCount = 0;
      entity.frSalvageEarned = 0;
      const nearest = this.findNearestRoadPoint(x, z);
      group.rotation.y = Math.atan2(nearest.x - x, nearest.z - z);
    } else if (type === 'supply_truck') {
      const rig = createSupplyTruckModel(0, 0);
      group.add(rig.rootPivot);
      entity.supplyTruckRig = rig;
      entity.repairTimer = 2.0;
      entity.rocketCooldown = 2.5;
      entity.flareCooldown = 3.0;
      const nearest = this.findNearestRoadPoint(x, z);
      group.rotation.y = Math.atan2(nearest.x - x, nearest.z - z);
    } else if (type === 'gunboat') {
      const hasSpotter = getMasteryTier(this.profile, 'gunboat') >= 3;
      const rig = createGunboatModel(0, 0, hasSpotter);
      rig.rootPivot.position.y = 0.075;
      group.add(rig.rootPivot);
      entity.gunboatRig = rig;
    } else if (type === 'vanguard_assault_squad') {
      const rig = createPMCBaseModel();
      group.add(rig.rootPivot);
      entity.pmcBaseRig = rig;
      entity.vasTimers = {};
      const nearest = this.findNearestRoadPoint(x, z);
      group.rotation.y = Math.atan2(nearest.x - x, nearest.z - z);
    } else if (type === 'droid_station') {
      const dg = createDroidStationModel(0);
      group.add(dg);
      entity.droidStationGroup = dg;
      entity.droidStationTimers = {};
      const nearest = this.findNearestRoadPoint(x, z);
      group.rotation.y = Math.atan2(nearest.x - x, nearest.z - z);
    } else if (type === 'supply_line') {
      const sg = createSupplyLineModel(0);
      group.add(sg);
      entity.supplyLineGroup = sg;
      entity.supplyLineBuffTimer = 0;
    } else if (isAviationTowerType(type)) {
      const base = buildAviationBaseModel(type);
      group.add(base.group);
      group.rotation.y = this.placementYaw;
      const obstacles = this.towers.map((tw) => ({
        x: tw.x,
        z: tw.z,
        radius: TOWER_CONFIGS[tw.type].footprint,
      }));
      const blk = checkRunwayBlocked(
        type,
        x,
        placeY === 0 ? z : z,
        this.placementYaw,
        { minX: -32, maxX: 32, minZ: -22, maxZ: 22 },
        obstacles
      );
      const nearest = this.findNearestRoadPoint(x, z);
      const rt = createAviationRuntime(
        type,
        x,
        placeY,
        z,
        this.placementYaw,
        blk.blocked,
        nearest.x,
        nearest.z,
        base.radarDish
      );
      const beacon = buildAviationPatrolBeacon(rt.patrolRadius);
      beacon.position.set(rt.patrolX, 0.05, rt.patrolZ);
      beacon.visible = true;
      this.scene.add(beacon);
      rt.patrolRing = beacon;
      syncAviationSlots(rt, 0, this.scene);
      entity.aviation = rt;
      entity.angleY = this.placementYaw;
    } else {
      const rig = createHideoutModel(0);
      group.add(rig.rootPivot);
      entity.hideoutRig = rig;
      entity.hideoutTimers = {};
      entity.hideoutHeavyToggle = false;
      const nearest = this.findNearestRoadPoint(x, z);
      group.rotation.y = Math.atan2(nearest.x - x, nearest.z - z);
    }

    if (this.effectsQuality === 'low') applyLowDetailVisibility(group, true);
    this.scene.add(group);
    this.towers.push(entity);
    if (this.isProjectMire) {
      if (type === 'recon_sniper') {
        this.mireUsedSniper = true;
      } else {
        this.mireOnlySniper = false;
      }
    }
    if (type === 'drone_operator') {
      this.syncOperatorDrones(entity);
    }
    this.deployFx.start(this.scene, group, type, x, placeY, z, this.effectsQuality);
    this.deployFx.startBuilderConstruction(this.scene, x, placeY, z, 1.6, this.effectsQuality);
    this.audio.playPlace();
    this.spawnBurstParticles(
      x,
      placeY + 0.5,
      z,
      type === 'gunboat'
        ? 0x93c5fd
        : type === 'recon_sniper' || type === 'aa_gunner'
        ? 0x7dd3fc
        : type === 'engineer'
        ? 0xfacc15
        : type === 'mortar'
        ? 0xf97316
        : 0xd6d3d1,
      12,
      3.8
    );
    this.addFloatingText(x, placeY + 2.8, z, `DEPLOYED ${cfg.name.toUpperCase()}`, '#34d399', 1.0);

    // Keep selecting if player can place more, otherwise clear
    const count = this.towers.filter((t) => t.type === type).length;
    if (count >= cfg.limit) {
      this.setSelectedBuild(null);
      this.selectedTowerId = id;
      this.updateSelectedRing();
    } else {
      this.updateGhost();
    }
    this.emitSnapshot(true);
  }

  private applyTowerVisualUpgrade(t: TowerEntity) {
    const vTop = t.tier6 ? 5 : t.topTier;
    const vBot = t.tier6 ? 5 : t.bottomTier;

    if (t.type === 'ranger') {
      if (t.rangerRig) {
        t.group.remove(t.rangerRig.rootPivot);
        disposeObject3D(t.rangerRig.rootPivot);
      }
      const rig = createRangerModel(vTop, vBot);
      rig.torsoPivot.rotation.y = t.angleY;
      t.group.add(rig.rootPivot);
      t.rangerRig = rig;
      const st = getRangerStats(t.topTier, t.bottomTier, !!t.tier6);
      t.ammo = Math.min(t.ammo, st.maxAmmo);
      if (t.ammo <= 0) t.ammo = st.maxAmmo;
      t.reloading = false;
    } else if (t.type === 'recon_sniper') {
      if (t.sniperRig) {
        t.group.remove(t.sniperRig.rootPivot);
        disposeObject3D(t.sniperRig.rootPivot);
      }
      const rig = createReconSniperModel(vTop, vBot);
      rig.rootPivot.rotation.y = t.angleY;
      rig.rootPivot.position.y = rig.groundOffsetY ?? 0.025;
      t.group.add(rig.rootPivot);
      t.sniperRig = rig;
      const st = getReconSniperStats(t.topTier, t.bottomTier, !!t.tier6);
      t.ammo = Math.min(t.ammo, st.maxAmmo);
      if (t.ammo <= 0) t.ammo = st.maxAmmo;
      t.reloading = false;
    } else if (t.type === 'engineer') {
      if (t.engineerRig) {
        t.group.remove(t.engineerRig.rootPivot);
        disposeObject3D(t.engineerRig.rootPivot);
      }
      const rig = createEngineerModel(vTop, vBot);
      rig.torsoPivot.rotation.y = t.angleY;
      t.group.add(rig.rootPivot);
      t.engineerRig = rig;
      const st = getEngineerStats(t.topTier, t.bottomTier, !!t.tier6);
      t.ammo = Math.min(t.ammo, st.maxAmmo);
      if (t.ammo <= 0) t.ammo = st.maxAmmo;
      t.reloading = false;
      // Upgrade any already-deployed Sentries immediately when upgrading Top Path 4-0 / 5-0 / T6
      if (st.maxSentries > 0) {
        const tier: 3 | 4 | 5 = t.tier6 || t.topTier >= 5 ? 5 : t.topTier >= 4 ? 4 : 3;
        for (const s of this.sentries) {
          if (s.ownerId === t.id && s.tier !== tier) {
            this.scene.remove(s.rig.rootPivot);
            disposeObject3D(s.rig.rootPivot);
            const newRig = createSentryModel(tier);
            newRig.rootPivot.position.set(s.x, 0, s.z);
            newRig.turretPivot.rotation.y = s.angleY;
            this.scene.add(newRig.rootPivot);
            s.rig = newRig;
            s.tier = tier;
            s.reloadDuration = st.sentryReloadTime;
            s.ammo = Math.min(s.ammo || st.sentryMaxAmmo, st.sentryMaxAmmo);
          }
        }
        if (this.sentries.filter((s) => s.ownerId === t.id).length === 0) {
          t.sentryTimer = 0.6;
        }
      }
      if (st.hasRepairDrone && !this.repairDrones.some((d) => d.ownerId === t.id)) {
        this.spawnRepairDrone(t);
        t.thermiteTimer = 1.4;
      }
    } else if (t.type === 'mortar') {
      if (t.mortarRig) {
        t.group.remove(t.mortarRig.rootPivot);
        disposeObject3D(t.mortarRig.rootPivot);
      }
      const rig = createMortarTeamModel(vTop, vBot);
      rig.turretPivot.rotation.y = t.angleY;
      t.group.add(rig.rootPivot);
      t.mortarRig = rig;
      const st = getMortarStats(t.topTier, t.bottomTier, !!t.tier6);
      t.ammo = st.maxAmmo;
      t.reloading = false;
      t.salvoRemaining = 0;
    } else if (t.type === 'aa_gunner') {
      if (t.aaRig) {
        t.group.remove(t.aaRig.rootPivot);
        disposeObject3D(t.aaRig.rootPivot);
      }
      const rig = createAAGunnerModel(vTop, vBot);
      if (rig.turretPivot) rig.turretPivot.rotation.y = t.angleY;
      else rig.operatorRig.torsoPivot.rotation.y = t.angleY;
      t.group.add(rig.rootPivot);
      t.aaRig = rig;
      const st = getAAGunnerStats(t.topTier, t.bottomTier, !!t.tier6);
      t.ammo = st.maxAmmo;
      t.reloading = false;
      t.salvoRemaining = 0;
    } else if (t.type === 'gunslinger') {
      if (t.gunslingerRig) {
        t.group.remove(t.gunslingerRig.rootPivot);
        disposeObject3D(t.gunslingerRig.rootPivot);
      }
      const st = getGunslingerStats(t.topTier, t.bottomTier, !!t.tier6, t.gunslingerWeapon);
      t.gunslingerWeapon = st.activeChoice;
      const rig = createGunslingerModel(vTop, vBot, st.activeChoice, !!t.tier6);
      rig.torsoPivot.rotation.y = t.angleY;
      t.group.add(rig.rootPivot);
      t.gunslingerRig = rig;
      t.ammo = st.maxAmmo;
      t.reloading = false;
      t.dualLeftNext = false;
      t.holstered = st.isBountyHunter && (st.weaponMode === 'bounty' || st.weaponMode === 'apex');
      t.highNoonReady = st.isBountyHunter;
      t.bountyMarkTimer = 1.0;
    } else if (t.type === 'assassin') {
      if (t.assassinRig) {
        t.group.remove(t.assassinRig.rootPivot);
        disposeObject3D(t.assassinRig.rootPivot);
      }
      const st = getAssassinStats(t.topTier, t.bottomTier, !!t.tier6);
      const rig = createAssassinModel(vTop, vBot, !!t.tier6);
      rig.rootPivot.position.y = t.y > 0.05 ? (rig.groundOffsetY ?? 0.025) : 0;
      if (rig.weaponKind === 'two_handed') {
        rig.rootPivot.rotation.y = t.angleY;
        rig.torsoPivot.rotation.y = 0;
      } else {
        rig.rootPivot.rotation.y = 0;
        rig.torsoPivot.rotation.y = t.angleY;
      }
      t.group.add(rig.rootPivot);
      t.assassinRig = rig;
      t.ammo = st.maxAmmo;
      t.reloading = false;
      t.assRifleTimer = Math.min(t.assRifleTimer ?? 2.0, 2.0);
      t.assSniperTimer = Math.min(t.assSniperTimer ?? 4.0, 4.0);
      t.assBladeTimer = Math.min(t.assBladeTimer ?? 1.5, 1.5);
      if (getMasteryTier(this.profile, 'assassin') >= 3) {
        const { appTop, appBot } = this.getAssassinApprenticeTiers(t.topTier, t.bottomTier);
        this.attachAssassinApprentice(t, appTop, appBot);
      }
    } else if (t.type === 'jtac') {
      if (t.jtacRig) {
        t.group.remove(t.jtacRig.rootPivot);
        disposeObject3D(t.jtacRig.rootPivot);
      }
      const st = getJTACStats(t.topTier, t.bottomTier, !!t.tier6);
      const rig = createJTACModel(vTop, vBot, !!t.tier6);
      rig.rootPivot.position.y = t.y > 0.05 ? (rig.groundOffsetY ?? 0.025) : 0;
      rig.torsoPivot.rotation.y = t.angleY;
      t.group.add(rig.rootPivot);
      t.jtacRig = rig;
      t.ammo = st.maxAmmo;
      t.reloading = false;
      t.strikeTimer = Math.min(t.strikeTimer ?? 1.8, 1.8);
    } else if (t.type === 'drone_operator') {
      if (t.droneOpRig) {
        t.group.remove(t.droneOpRig.rootPivot);
        disposeObject3D(t.droneOpRig.rootPivot);
      }
      const st = getDroneOperatorStats(t.topTier, t.bottomTier, !!t.tier6);
      const rig = createDroneOperatorModel(vTop, vBot, !!t.tier6);
      rig.rootPivot.position.y = t.y > 0.05 ? (rig.groundOffsetY ?? 0.025) : 0;
      rig.torsoPivot.rotation.y = t.angleY;
      t.group.add(rig.rootPivot);
      t.droneOpRig = rig;
      t.ammo = st.maxAmmo;
      t.reloading = false;
      t.fpvTimer = Math.min(t.fpvTimer ?? 2.2, 2.2);
      this.syncOperatorDrones(t);
    } else if (t.type === 'cobalt_9') {
      if (t.cobaltRig) {
        t.group.remove(t.cobaltRig.rootPivot);
        disposeObject3D(t.cobaltRig.rootPivot);
      }
      const modId = t.activeModId ?? 'default';
      const rig = createCobalt9Model(vTop, vBot, modId);
      rig.rootPivot.position.y = t.y > 0.05 ? (rig.groundOffsetY ?? 0.025) : 0;
      rig.torsoPivot.rotation.y = t.angleY;
      t.group.add(rig.rootPivot);
      t.cobaltRig = rig;
      t.ammo = 0;
      t.reloading = false;
      t.reloadTimer = 0;
    } else if (t.type === 'starbreaker') {
      if (t.starbreakerRig) {
        t.group.remove(t.starbreakerRig.rootPivot);
        disposeObject3D(t.starbreakerRig.rootPivot);
      }
      const rig = createStarbreakerModel(vTop, vBot, t.activeModId ?? 'default');
      rig.rootPivot.position.y = t.y > 0.05 ? (rig.groundOffsetY ?? 0.02) : 0;
      rig.torsoPivot.rotation.y = t.angleY;
      t.group.add(rig.rootPivot);
      t.starbreakerRig = rig;
      t.ammo = 0;
      t.reloading = false;
      t.reloadTimer = 0;
      // Lv 5 orbital drop-pod heavy rail-core delivery visual FX (Default variant)
      if ((t.activeModId ?? 'default') === 'default' && t.topTier >= 4 && !t.starbreakerDropPlayed) {
        t.starbreakerDropPlayed = true;
        this.spawnBeam(t.x, t.y + 42, t.z, t.x, t.y + 0.4, t.z, 0x38bdf8, 1.35);
        this.spawnBeam(t.x, t.y + 42, t.z, t.x, t.y + 0.4, t.z, 0xfbbf24, 0.52);
        this.spawnEmpWave(t.x, t.y + 0.25, t.z, 9.5, 0x38bdf8, true);
        this.spawnEmpWave(t.x, t.y + 0.45, t.z, 6.0, 0xfbbf24, false);
        this.spawnBurstParticles(t.x, t.y + 1.4, t.z, 0x38bdf8, 22, 8.2);
        this.spawnBurstParticles(t.x, t.y + 1.8, t.z, 0xfbbf24, 14, 6.5);
        this.camShake = Math.max(this.camShake, 0.62);
        this.addFloatingText(t.x, t.y + 4.8, t.z, 'ORBITAL RAIL-CORE DELIVERED!', '#38bdf8', 1.4);
      }
    } else if (t.type === 'headhunter') {
      if (t.headhunterRig) {
        t.group.remove(t.headhunterRig.rootPivot);
        disposeObject3D(t.headhunterRig.rootPivot);
      }
      const rig = createHeadhunterModel(vTop, 0);
      rig.torsoPivot.rotation.y = t.angleY;
      t.group.add(rig.rootPivot);
      t.headhunterRig = rig;
      const st = getHeadhunterStats(t.topTier, 0);
      t.trophyStacks = Math.min(t.trophyStacks ?? 0, st.maxTrophyStacks);
      t.slashAnimTimer = 0;
    } else if (t.type === 'leviathan') {
      if (t.leviathanRig) {
        t.group.remove(t.leviathanRig.rootPivot);
        disposeObject3D(t.leviathanRig.rootPivot);
      }
      const rig = createLeviathanModel(vTop, vBot);
      rig.torsoPivot.rotation.y = t.angleY;
      const mode = t.leviathanMode ?? 'pressure_shards';
      const hex =
        mode === 'thermal_rupture'
          ? 0xf97316
          : mode === 'freezing_beam'
          ? 0x67e8f9
          : 0x0ea5e9;
      rig.glowMat.color.setHex(hex);
      rig.glowMat.emissive.setHex(hex);
      t.group.add(rig.rootPivot);
      t.leviathanRig = rig;
    } else if (t.type === 'scrapyard') {
      if (t.scrapyardRig) {
        t.group.remove(t.scrapyardRig.rootPivot);
        disposeObject3D(t.scrapyardRig.rootPivot);
      }
      const rig = createScrapyardModel(vTop, vBot);
      t.group.add(rig.rootPivot);
      t.scrapyardRig = rig;
    } else if (t.type === 'strike_team') {
      if (t.strikeTeamRig) {
        t.group.remove(t.strikeTeamRig.rootPivot);
        disposeObject3D(t.strikeTeamRig.rootPivot);
      }
      const rig = createStrikeTeamModel(vTop, vBot);
      t.group.add(rig.rootPivot);
      t.strikeTeamRig = rig;
    } else if (t.type === 'void_miner') {
      if (t.voidMinerRig) {
        t.group.remove(t.voidMinerRig.rootPivot);
        disposeObject3D(t.voidMinerRig.rootPivot);
      }
      const rig = createVoidMinerModel(vTop);
      rig.upperBody.rotation.y = t.angleY;
      t.group.add(rig.rootPivot);
      t.voidMinerRig = rig;
    } else if (t.type === 'arbalist') {
      if (t.arbalistRig) {
        t.group.remove(t.arbalistRig.rootPivot);
        disposeObject3D(t.arbalistRig.rootPivot);
      }
      const rig = createArbalistModel(vTop);
      rig.upperBody.rotation.y = t.angleY;
      t.group.add(rig.rootPivot);
      t.arbalistRig = rig;
      {
        const st = getArbalistStats(t.topTier, 0);
        t.ammo = st.maxAmmo;
        t.reloading = false;
        t.reloadTimer = 0;
      }
    } else if (t.type === 'meltdown') {
      if (t.meltdownRig) {
        t.group.remove(t.meltdownRig.rootPivot);
        disposeObject3D(t.meltdownRig.rootPivot);
      }
      const rig = createMeltdownModel(vTop);
      rig.upperBody.rotation.y = t.angleY;
      t.group.add(rig.rootPivot);
      t.meltdownRig = rig;
      {
        const st = getMeltdownStats(t.topTier, 0);
        t.ammo = st.maxAmmo;
        t.reloading = false;
        t.reloadTimer = 0;
      }
    } else if (t.type === 'harvester') {
      if (t.harvesterRig) {
        t.group.remove(t.harvesterRig.rootPivot);
        disposeObject3D(t.harvesterRig.rootPivot);
      }
      const rig = createHarvesterModel(vTop);
      rig.upperBody.rotation.y = t.angleY;
      t.group.add(rig.rootPivot);
      t.harvesterRig = rig;
      {
        const st = getHarvesterStats(t.topTier, 0);
        t.ammo = Math.min(t.ammo || st.maxAmmo, st.maxAmmo);
        if (t.ammo <= 0) t.ammo = st.maxAmmo;
        t.reloading = false;
        t.reloadTimer = 0;
      }
    } else if (t.type === 'hideout') {
      if (t.hideoutRig) {
        t.group.remove(t.hideoutRig.rootPivot);
        disposeObject3D(t.hideoutRig.rootPivot);
      }
      const rig = createHideoutModel(vTop);
      rig.upperBody.rotation.y = t.angleY;
      t.group.add(rig.rootPivot);
      t.hideoutRig = rig;
      {
        const st = getHideoutStats(t.topTier);
        t.ammo = Math.min(t.ammo || st.maxAmmo, st.maxAmmo);
        if (t.ammo <= 0) t.ammo = st.maxAmmo;
        t.reloading = false;
        t.reloadTimer = 0;
      }
    } else if (t.type === 'sonic_soldier') {
      if (t.sonicSoldierRig) {
        t.group.remove(t.sonicSoldierRig.rootPivot);
        disposeObject3D(t.sonicSoldierRig.rootPivot);
      }
      const rig = createSonicSoldierModel(vTop);
      rig.upperBody.rotation.y = t.angleY;
      t.group.add(rig.rootPivot);
      t.sonicSoldierRig = rig;
      {
        const st = getSonicSoldierStats(t.topTier, 0);
        t.ammo = Math.min(t.ammo || st.maxAmmo, st.maxAmmo);
        if (t.ammo <= 0) t.ammo = st.maxAmmo;
        t.reloading = false;
        t.reloadTimer = 0;
      }
    } else if (t.type === 'first_responders') {
      if (t.firstRespondersRig) {
        t.group.remove(t.firstRespondersRig.rootPivot);
        disposeObject3D(t.firstRespondersRig.rootPivot);
      }
      const rig = createFirstRespondersModel(vTop, vBot);
      t.group.add(rig.rootPivot);
      t.firstRespondersRig = rig;
    } else if (t.type === 'marksman') {
      if (t.marksmanRig) {
        t.group.remove(t.marksmanRig.rootPivot);
        disposeObject3D(t.marksmanRig.rootPivot);
      }
      const rig = createMarksmanModel(vTop);
      rig.rootPivot.rotation.y = t.angleY;
      t.group.add(rig.rootPivot);
      t.marksmanRig = rig;
      const st = getMarksmanStats(t.topTier, 0, !!t.tier6);
      t.ammo = Math.min(t.ammo || st.maxAmmo, st.maxAmmo);
      t.reloading = false;
    } else if (t.type === 'scout') {
      if (t.scoutRig) {
        t.group.remove(t.scoutRig.rootPivot);
        disposeObject3D(t.scoutRig.rootPivot);
      }
      const rig = createScoutModel(vTop);
      rig.torsoPivot.rotation.y = t.angleY;
      t.group.add(rig.rootPivot);
      t.scoutRig = rig;
      const st = getScoutStats(t.topTier);
      t.ammo = Math.min(t.ammo || st.maxAmmo, st.maxAmmo);
      t.reloading = false;
    } else if (t.type === 'shotgunner') {
      if (t.shotgunnerRig) {
        t.group.remove(t.shotgunnerRig.rootPivot);
        disposeObject3D(t.shotgunnerRig.rootPivot);
      }
      const rig = createShotgunnerModel(vTop, t.activeModId ?? 'default');
      rig.torsoPivot.rotation.y = t.angleY;
      t.group.add(rig.rootPivot);
      t.shotgunnerRig = rig;
      t.reloading = false;
    } else if (t.type === 'vanguard_mech') {
      // Preserve live world coordinates, chassis heading, and torso yaw during upgrades
      const prevTorsoYaw = t.vanguardMechRig?.torsoPivot.rotation.y ?? t.angleY;
      const prevRoot = t.vanguardMechRig?.rootPivot ?? null;
      t.group.position.set(t.x, t.y, t.z);
      t.hitProxy.position.set(0, 1.6, 0);

      const rig = createVanguardMechModel(vTop, !!t.tier6, t.activeModId ?? 'default');
      rig.torsoPivot.rotation.y = prevTorsoYaw;
      t.group.add(rig.rootPivot);
      t.vanguardMechRig = rig;
      const st = getVanguardMechStats(t.topTier, !!t.tier6);
      t.ammo = Math.min(t.ammo || st.maxAmmo, st.maxAmmo);
      if (t.ammo <= 0) t.ammo = st.maxAmmo;
      t.reloading = false;

      if (prevRoot) {
        t.group.remove(prevRoot);
        if (this.effectsQuality === 'high' && this.mechPilotTowerId !== t.id) {
          this.startMechAirliftUpgrade(t, prevRoot, rig.rootPivot);
        } else {
          disposeObject3D(prevRoot);
          this.spawnBurstParticles(t.x, t.y + 1.8, t.z, 0xfbbf24, 12, 4.5);
        }
      }
    } else if (t.type === 'supply_truck') {
      if (t.supplyTruckRig) {
        t.group.remove(t.supplyTruckRig.rootPivot);
        disposeObject3D(t.supplyTruckRig.rootPivot);
      }
      const rig = createSupplyTruckModel(t.topTier, t.bottomTier, !!t.tier6);
      rig.turretPivot.rotation.y = t.angleY;
      t.group.add(rig.rootPivot);
      t.supplyTruckRig = rig;
      const st = getSupplyTruckStats(t.topTier, t.bottomTier, !!t.tier6);
      if (st.hasMg) {
        t.ammo = Math.min(t.ammo || st.mgMaxAmmo, st.mgMaxAmmo);
      } else {
        t.ammo = 0;
      }
      t.reloading = false;
      t.repairTimer = Math.min(t.repairTimer ?? 1.5, 1.5);
      t.rocketCooldown = Math.min(t.rocketCooldown ?? 2.0, 2.0);
      t.flareCooldown = Math.min(t.flareCooldown ?? 2.5, 2.5);
    } else if (t.type === 'droid_station') {
      if (t.droidStationGroup) {
        t.group.remove(t.droidStationGroup);
        disposeObject3D(t.droidStationGroup);
      }
      const dg = createDroidStationModel(t.topTier);
      t.group.add(dg);
      t.droidStationGroup = dg;
    } else if (t.type === 'supply_line') {
      if (t.supplyLineGroup) {
        t.group.remove(t.supplyLineGroup);
        disposeObject3D(t.supplyLineGroup);
      }
      const sg = createSupplyLineModel(t.topTier);
      t.group.add(sg);
      t.supplyLineGroup = sg;
    } else if (isAviationTowerType(t.type) && t.aviation) {
      syncAviationSlots(t.aviation, t.topTier, this.scene, (fx, fy, fz, label, col) => {
        this.addFloatingText(fx, fy, fz, label, col, 1.05);
        this.spawnBurstParticles(fx, fy - 0.8, fz, 0xfacc15, 14, 5.2);
      });
    } else if (t.type === 'gunboat') {
      if (t.gunboatRig) {
        t.group.remove(t.gunboatRig.rootPivot);
        disposeObject3D(t.gunboatRig.rootPivot);
      }
      const hasSpotter = getMasteryTier(this.profile, 'gunboat') >= 3;
      const rig = createGunboatModel(vTop, vBot, hasSpotter);
      rig.turretPivot.rotation.y = t.angleY;
      t.group.add(rig.rootPivot);
      t.gunboatRig = rig;
      const gst = getGunboatStats(t.topTier, t.bottomTier, !!t.tier6);
      t.ammo = Math.min(t.ammo, gst.maxAmmo);
      if (t.ammo <= 0) t.ammo = gst.maxAmmo;
      t.reloading = false;
    } else if (t.pmcBaseRig) {
      // Vanguard Assault Squad uses one linear path (topTier 0..7 = Lv. 1..8)
      const p = t.pmcBaseRig.tierParts;
      p.top3.visible = t.tier6 || t.topTier >= 2;
      p.top4.visible = t.tier6 || t.topTier >= 4;
      p.top5.visible = t.tier6 || t.topTier >= 6;
      p.bot3.visible = t.tier6 || t.topTier >= 3;
      p.bot4.visible = t.tier6 || t.topTier >= 5;
      p.bot5.visible = t.tier6 || t.topTier >= 7;
    }

    // Apply visible military-realism addons for every tier 1–5 (both paths), mixed combos & Tier 6
    applyTierVisualUpgrades(t);

    // Golden APEX base halo ring when a tower reaches Tier 6
    if (t.tier6 && !t.group.children.some((c) => c.userData.isApexHalo)) {
      const haloRadius = t.type === 'hideout' || t.type === 'vanguard_assault_squad' ? 3.2 : t.type === 'gunboat' ? 2.6 : 1.7;
      const halo = new THREE.Mesh(
        new THREE.RingGeometry(haloRadius * 0.78, haloRadius, 36),
        new THREE.MeshBasicMaterial({
          color: 0xfbbf24,
          transparent: true,
          opacity: 0.78,
          side: THREE.DoubleSide,
          depthWrite: false,
        })
      );
      halo.rotation.x = -Math.PI / 2;
      halo.position.y = 0.14;
      halo.userData.isApexHalo = true;
      t.group.add(halo);
    }

    if (this.effectsQuality === 'low') applyLowDetailVisibility(t.group, true);
    // Visual gear-change settle pulse & expanding ground ring (bigger for Tier 5 / Tier 6 Apex)
    t.upgradePop = 1.0;
    const isMajorUpgrade = !!t.tier6 || t.topTier >= 5 || t.bottomTier >= 5;
    this.upgradeFx.trigger(this.scene, t.x, t.y, t.z, isMajorUpgrade, this.effectsQuality);
  }

  private findNearestRoadPoint(x: number, z: number): { x: number; z: number } {
    let bestD = Infinity;
    let best = { x: 0, z: 0 };
    const steps = 60;
    for (let i = 0; i <= steps; i++) {
      this.builtMap.getPointAtDistance((i / steps) * this.builtMap.totalLength, _vecA);
      const d = Math.hypot(x - _vecA.x, z - _vecA.z);
      if (d < bestD) {
        bestD = d;
        best = { x: _vecA.x, z: _vecA.z };
      }
    }
    return best;
  }

  private updateSelectedRing() {
    for (const tw of this.towers) {
      if (tw.aviation?.patrolRing) {
        tw.aviation.patrolRing.visible = tw.id === this.selectedTowerId;
      }
    }
    if (this.selectedTowerId === null) {
      this.selectedRangeRing.visible = false;
      this.radarAuraRing.visible = false;
      return;
    }
    const t = this.towers.find((x) => x.id === this.selectedTowerId);
    if (!t) {
      this.selectedRangeRing.visible = false;
      this.radarAuraRing.visible = false;
      return;
    }
    const aura = this.getRadarAura(t.x, t.z, t.type);
    const baseRange =
      t.type === 'ranger'
        ? getRangerStats(t.topTier, t.bottomTier, !!t.tier6).range
        : t.type === 'recon_sniper'
        ? getReconSniperStats(t.topTier, t.bottomTier, !!t.tier6).range
        : t.type === 'engineer'
        ? getEngineerStats(t.topTier, t.bottomTier, !!t.tier6).range
        : t.type === 'mortar'
        ? getMortarStats(t.topTier, t.bottomTier, !!t.tier6).range
        : t.type === 'aa_gunner'
        ? getAAGunnerStats(t.topTier, t.bottomTier, !!t.tier6).range
        : t.type === 'gunslinger'
        ? getGunslingerStats(t.topTier, t.bottomTier, !!t.tier6, t.gunslingerWeapon).range
        : t.type === 'assassin'
        ? getAssassinStats(t.topTier, t.bottomTier, !!t.tier6).range
        : t.type === 'jtac'
        ? getJTACStats(t.topTier, t.bottomTier, !!t.tier6).range
        : t.type === 'drone_operator'
        ? getDroneOperatorStats(t.topTier, t.bottomTier, !!t.tier6).range
        : t.type === 'cobalt_9'
        ? getModLevelRow('cobalt_9', t.activeModId ?? 'default', t.topTier).range
        : t.type === 'starbreaker'
        ? getModLevelRow('starbreaker', t.activeModId ?? 'default', t.topTier).range
        : t.type === 'headhunter'
        ? getHeadhunterStats(t.topTier, 0).range
        : t.type === 'leviathan'
        ? getLeviathanStats(t.topTier, t.bottomTier).range
        : t.type === 'scrapyard'
        ? TOWER_CONFIGS.scrapyard.range
        : t.type === 'strike_team'
        ? TOWER_CONFIGS.strike_team.range
        : t.type === 'void_miner'
        ? getVoidMinerStats(t.topTier, 0).range
        : t.type === 'arbalist'
        ? getArbalistStats(t.topTier, 0).range
        : t.type === 'meltdown'
        ? getMeltdownStats(t.topTier, 0).range
        : t.type === 'harvester'
        ? getHarvesterStats(t.topTier, 0).range
        : t.type === 'hideout'
        ? getHideoutStats(t.topTier).range
        : t.type === 'sonic_soldier'
        ? getSonicSoldierStats(t.topTier, 0).range
        : t.type === 'first_responders'
        ? getFirstRespondersStats(t.topTier, t.bottomTier).range
        : t.type === 'marksman'
        ? getMarksmanStats(t.topTier, 0, !!t.tier6).range
        : t.type === 'scout'
        ? getScoutStats(t.topTier).range
        : t.type === 'shotgunner'
        ? getShotgunnerStats(t.topTier, t.activeModId).range
        : t.type === 'vanguard_mech'
        ? getVanguardMechStats(t.topTier, !!t.tier6).range
        : t.type === 'supply_truck'
        ? getSupplyTruckStats(t.topTier, t.bottomTier, !!t.tier6).range
        : t.type === 'gunboat'
        ? getGunboatStats(t.topTier, t.bottomTier, !!t.tier6).range
        : t.type === 'vanguard_assault_squad'
        ? TOWER_CONFIGS.vanguard_assault_squad.range
        : TOWER_CONFIGS.hideout.range;
    const range = t.type === 'vanguard_assault_squad' || t.type === 'supply_truck' ? baseRange : baseRange * aura.rangeMult;
    this.selectedRangeRing.position.set(t.x, t.y + 0.16, t.z);
    this.selectedRangeRing.scale.setScalar(range);
    this.selectedRangeRing.visible = true;

    if (t.type === 'recon_sniper' && getSpotterAuraRadius(t.bottomTier) > 0) {
      this.radarAuraRing.position.set(t.x, t.y + 0.19, t.z);
      this.radarAuraRing.scale.setScalar(getSpotterAuraRadius(t.bottomTier));
      this.radarAuraRing.visible = true;
    } else if (t.type === 'aa_gunner' && t.tier6) {
      const aaSt = getAAGunnerStats(t.topTier, t.bottomTier, !!t.tier6);
      this.radarAuraRing.position.set(t.x, t.y + 0.19, t.z);
      this.radarAuraRing.scale.setScalar(aaSt.radarAuraRadius);
      this.radarAuraRing.visible = true;
    } else if (t.type === 'drone_operator' && (t.bottomTier >= 3 || t.tier6)) {
      const doSt = getDroneOperatorStats(t.topTier, t.bottomTier, !!t.tier6);
      this.radarAuraRing.position.set(t.x, t.y + 0.19, t.z);
      this.radarAuraRing.scale.setScalar(doSt.hiddenAuraRadius);
      this.radarAuraRing.visible = true;
    } else {
      this.radarAuraRing.visible = false;
    }
  }

  // --- Enemy & Unit Spawning ---

  private spawnEnemy(type: keyof typeof ENEMY_STATS, hpMult: number, forcedLat?: number) {
    const st = ENEMY_STATS[type];
    const rig = createEnemyModel(type);
    const isHeavyVehicle = type === 'armored_truck' || type === 'pmc_apc';
    const isBigBoss = !!st.isBoss;
    const isExo = type === 'pmc_exomech';
    const lat =
      forcedLat !== undefined
        ? forcedLat
        : isBigBoss || isHeavyVehicle || isExo
        ? 0
        : (Math.random() - 0.5) * 1.9;
    const lane: 0 | 1 | 2 | 3 = this.builtMap.quaternaryTotalLength
      ? ((this.nextId % 4) as 0 | 1 | 2 | 3)
      : this.builtMap.tertiaryTotalLength
      ? ((this.nextId % 3) as 0 | 1 | 2)
      : this.builtMap.secondaryTotalLength
      ? ((this.nextId % 2) as 0 | 1)
      : 0;
    this.builtMap.getPointAtDistanceLane(lane, 0, _vecA, _vecB);
    const rightX = -_vecB.z;
    const rightZ = _vecB.x;
    const x = _vecA.x + rightX * lat;
    const z = _vecA.z + rightZ * lat;
    rig.rootPivot.position.set(x, 0, z);
    rig.rootPivot.rotation.y = Math.atan2(_vecB.x, _vecB.z);
    this.scene.add(rig.rootPivot);

    // Checkpoint 1: Instanced contact shadow (1 draw call total)
    const shadowScale = isBigBoss ? 4.6 : type === 'pmc_apc' ? 4.5 : type === 'armored_truck' ? 3.8 : isExo ? 3.0 : 1.7;
    const shadowInstanceIdx = this.allocateShadowInstance(rig.rootPivot, shadowScale);

    const bossVariant = isBigBoss ? resolveBossVariant(this.difficulty) : null;
    const mods = this.getEffectiveModifiers();
    const isHeavyOrBoss = isBigBoss || isHeavyVehicle || isExo;
    const modHpMult = (mods?.enemyHpMult ?? 1) * (isHeavyOrBoss ? mods?.heavyBossHpMult ?? 1 : 1);
    const modSpeedMult = (mods?.enemySpeedMult ?? 1) * (st.flying ? mods?.flyingSpeedMult ?? 1 : 1);
    const voidCaveHpMult = this.voidCaveActivated ? 3 : 1;
    const maxHp = Math.round(st.hp * hpMult * modHpMult * voidCaveHpMult * (bossVariant?.hpMult ?? 1));
    if (bossVariant?.extraPlates) {
      // Visual difficulty-variant shoulder armor plates / overdrive halo
      const plateMat = new THREE.MeshStandardMaterial({
        color: bossVariant.tintHex,
        emissive: bossVariant.tintHex,
        emissiveIntensity: this.difficulty === 'expert' || this.difficulty === 'nightmare' ? 0.9 : 0.45,
        metalness: 0.72,
        roughness: 0.25,
      });
      const halo = new THREE.Mesh(new THREE.TorusGeometry(1.55, 0.08, 8, 24), plateMat);
      halo.position.set(0, 3.6, 0);
      halo.rotation.x = Math.PI / 2;
      rig.rootPivot.add(halo);
    }
    if (this.effectsQuality === 'low') applyLowDetailVisibility(rig.rootPivot, true);
    this.enemies.push({
      id: this.nextId++,
      type,
      dist: 0,
      lateralOffset: lat,
      lane,
      freezeProgress: 0,
      freezeTimer: 0,
      x,
      y: st.flying ? 3.6 : 0,
      z,
      hp: maxHp,
      maxHp,
      speed: st.speed * modSpeedMult * (bossVariant?.speedMult ?? 1),
      reward: st.reward,
      baseDamage: st.baseDamage,
      hidden: !!st.hidden,
      flying: !!st.flying,
      hitRadius: st.hitRadius,
      rig,
      shadowMesh: null as unknown as THREE.Mesh,
      shadowInstanceIdx,
      walkPhase: Math.random() * Math.PI * 2,
      shootCooldown: 0.6 + Math.random() * 0.5,
      flashTimer: 0,
      burnDps: 0,
      burnTimer: 0,
      burnTickTimer: 0,
      burnParticleTimer: 0,
      empCooldown: st.empCooldown ? st.empCooldown * 0.65 : 999,
      revealedTimer: 0,
      tagTimer: 0,
      tagBonus: 0,
      bountyTimer: 0,
      bountyBonus: 0,
      stunTimer: 0,
      slowTimer: 0,
      slowMult: 1.0,
      entranceAge: st.isBoss ? 0 : 2,
      bossVariantLabel: bossVariant?.tierLabel,
      bossVariantColorHex: bossVariant?.badgeHex,
      bossAbilityNote: bossVariant?.abilityNote,
      bossOverdriveFlags: isBigBoss ? {} : undefined,
    });
    if (type === 'astral_sovereign' && !this.detourWave13IntroPlayed) {
      this.detourWave13IntroPlayed = true;
      this.bossCommsPlayed = true;
      this.emitComms('detour_boss_w13', DETOUR_COMMS.wave13_boss_arrival, 'critical');
    } else if (type === 'harbor_leviathan') {
      this.bossCommsPlayed = true;
      this.emitComms('boss_typhoon', BOSS_INTRO_SCRIPTS.typhoon_dreadnought, 'critical');
      if (!this.isSubmerged && !this.floodWarningActive) {
        this.triggerFloodWarning('TYPHOON DREADNOUGHT SURGE!');
      }
    } else if (type === 'pmc_warlord') {
      this.bossCommsPlayed = true;
      this.emitComms('boss_vance', BOSS_INTRO_SCRIPTS.vance, 'critical');
    } else if (type === 'elite_warlord') {
      this.bossCommsPlayed = true;
      this.emitComms('boss_kaelen', BOSS_INTRO_SCRIPTS.kaelen, 'critical');
    } else if (type === 'globex_overlord') {
      this.bossCommsPlayed = true;
      this.emitComms('boss_kronos', BOSS_INTRO_SCRIPTS.kronos_rail, 'critical');
    } else if (type === 'mire_leviathan') {
      this.bossCommsPlayed = true;
      this.emitComms('boss_bio_leviathan', BOSS_INTRO_SCRIPTS.bio_leviathan, 'critical');
    } else if (st.isBoss && !this.bossCommsPlayed) {
      this.bossCommsPlayed = true;
      this.emitComms('boss_arrival', STRIKE_CALLOUTS.boss_arrival, 'critical');
    } else if (st.hidden && !this.hiddenCommsPlayed) {
      this.triggerHiddenSpottedComms();
    }
  }

  private promoteSpawnedUnitInPlace(u: UnitEntity, newType: UnitType, category: UnitEntity['category']): void {
    const oldMaxHp = Math.max(1, u.maxHp);
    const oldHp = Math.max(0, u.hp);
    const hpRatio = oldHp / oldMaxHp;
    const newStats = UNIT_STATS[newType];

    this.scene.remove(u.rig.rootPivot);
    disposeObject3D(u.rig.rootPivot);

    const newRig = createUnitModel(newType, {
      weaponOverride: undefined,
      withShield: category === 'special' ? !!u.rig.hasShield : undefined,
    });

    newRig.rootPivot.position.set(u.x, u.y, u.z);
    newRig.rootPivot.rotation.y = u.rig.rootPivot.rotation.y;
    this.scene.add(newRig.rootPivot);

    u.rig = newRig;
    u.type = newType;
    u.category = category;
    u.maxHp = Math.max(1, Math.round(newStats.hp));
    u.hp = Math.max(1, Math.round(hpRatio * u.maxHp));
    u.damage = newStats.damage;
    u.range = newStats.range;
    u.speed = newStats.speed;
    u.maxAmmo = newStats.maxAmmo;
    u.reloadDuration = newStats.reloadTime;
    u.baseTorsoY = newRig.torsoPivot.position.y;

    this.spawnBurstParticles(u.x, u.y + 1.2, u.z, 0xf0ad42, 18, 3.8);
    this.spawnBurstParticles(u.x, u.y + 1.2, u.z, 0x38bdf8, 18, 3.8);
    this.emitSnapshot(true);
  }

  private spawnBarracksUnit(
    owner: TowerEntity,
    type: UnitType,
    category: 'squad' | 'rail' | 'special' | 'tank',
    latOffset: number,
    longOffset: number,
    hpBonus = 0,
    dmgBonus = 0,
    opts?: {
      healerMode?: boolean;
      overrideHp?: number;
      weaponOverride?: WeaponKind;
      withShield?: boolean;
      variantTag?: string;
      roleTag?: string;
      label?: string;
      at?: { lane: number; dist: number; lateralOffset: number };
    }
  ) {
    const st = UNIT_STATS[type];
    const rig = createUnitModel(type, opts);
    const baseTorsoY = rig.torsoPivot.position.y;
    const isWaterBoat = type === 'response_boat';
    if (!isWaterBoat && opts?.at) {
      latOffset = opts.at.lateralOffset;
    } else if (!isWaterBoat && latOffset === 0) {
      const seq = owner.spawnStaggerSeq ?? 0;
      latOffset = getSpawnLateralStagger(seq);
      owner.spawnStaggerSeq = seq + 1;
    }
    if (!isWaterBoat) {
      latOffset = THREE.MathUtils.clamp(latOffset, -OVERTAKE_MAX_LATERAL, OVERTAKE_MAX_LATERAL);
    }
    const laneCount = !isWaterBoat && this.builtMap.secondaryTotalLength ? 2 : 1;
    const assignedLane = isWaterBoat ? 0 : opts?.at ? Math.min(opts.at.lane, laneCount - 1) : selectSpawnerLane(laneCount, owner);
    const laneTotal =
      assignedLane === 1 && this.builtMap.secondaryTotalLength
        ? this.builtMap.secondaryTotalLength
        : this.builtMap.totalLength;
    let x = 0;
    let z = 0;
    let y = 0;
    let startDist = opts?.at ? opts.at.dist : Math.max(2, laneTotal - 1.2 - longOffset);
    let faceAngle = 0;
    let waterStationX: number | undefined;
    let waterStationZ: number | undefined;
    let waterPatrolAx: number | undefined;
    let waterPatrolAz: number | undefined;
    let waterPatrolBx: number | undefined;
    let waterPatrolBz: number | undefined;

    if (isWaterBoat) {
      const floatY = this.isSubmerged ? Math.max(0, this.floodCurrentY + 0.14) : 0.08;
      y = floatY;
      if (this.builtMap.definition.hasWater) {
        const takenStations = this.units
          .filter((o) => o.type === 'response_boat' && o.hp > 0 && o.waterStationX !== undefined && o.waterStationZ !== undefined)
          .map((o) => ({ x: o.waterStationX as number, z: o.waterStationZ as number }));
        const station =
          this.builtMap.getWaterStationPoint(owner.x, owner.z, 2.2, takenStations) ??
          this.builtMap.getWaterStationPoint(owner.x, owner.z, 2.2);
        if (station) {
          waterStationX = station.x;
          waterStationZ = station.z;
          const [pA, pB] = this.builtMap.getWaterPatrolPoints(station, 2.2);
          waterPatrolAx = pA.x;
          waterPatrolAz = pA.z;
          waterPatrolBx = pB.x;
          waterPatrolBz = pB.z;
          // Start at one end of the open water patrol channel so it visibly moves on water
          x = pA.x;
          z = pA.z;
          faceAngle = Math.atan2(station.x - x, station.z - z);
        } else {
          // Safety fallback if a water map ever lacks a clear open cell
          x = owner.x;
          z = owner.z;
          waterStationX = x;
          waterStationZ = z;
        }
      } else {
        // Flooded land map (Project Mire W18+): boat floats right over the flood near the station
        const b = this.builtMap.definition.bounds;
        x = THREE.MathUtils.clamp(owner.x, b.minX + 3, b.maxX - 3);
        z = THREE.MathUtils.clamp(owner.z, b.minZ + 3, b.maxZ - 3);
        waterStationX = x;
        waterStationZ = z;
        waterPatrolAx = Math.max(b.minX + 4, x - 3.5);
        waterPatrolAz = z;
        waterPatrolBx = Math.min(b.maxX - 4, x + 3.5);
        waterPatrolBz = z;
      }
    } else {
      this.builtMap.getPointAtDistanceLane(assignedLane, startDist, _vecA, _vecB);
      const rightX = -_vecB.z;
      const rightZ = _vecB.x;
      x = _vecA.x + rightX * latOffset;
      z = _vecA.z + rightZ * latOffset;
      faceAngle = Math.atan2(-_vecB.x, -_vecB.z);
    }

    rig.rootPivot.position.set(x, y, z);
    rig.rootPivot.rotation.y = faceAngle;
    this.scene.add(rig.rootPivot);

    // Checkpoint 1: Instanced contact shadow (1 draw call total)
    const shScale =
      type === 'scrap_warrig' || type === 'vst_sepv3_mbt' ? 4.4 :
      type === 'pmc_heavy_tank' || type === 'vst_abrams_mbt' || type === 'vst_goliath_mk2' ? 3.8 :
      type === 'pmc_light_tank' || type === 'strike_turret_truck' || type === 'scrap_guntruck' || type === 'ambulance' || type === 'vst_ram_truck' || type === 'vst_shredder_guntruck' || type === 'vst_goliath_mk1' || type === 'hideout_interceptor' || type === 'hideout_super_interceptor' ? 3.2 :
      type === 'police_car' || type === 'scrap_truck' || type === 'response_boat' ? 2.8 :
      type === 'scrap_buggy' || type === 'strike_mech' ? 2.4 :
      type === 'railtrooper' ? 2.1 : 1.6;
    const shadowInstanceIdx = this.allocateShadowInstance(rig.rootPivot, shScale);

    let laserLine: THREE.Line | undefined;
    if (type === 'railtrooper') {
      const geo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]);
      const mat = new THREE.LineBasicMaterial({ color: 0xef4444, transparent: true, opacity: 0.9 });
      laserLine = new THREE.Line(geo, mat);
      laserLine.visible = false;
      this.scene.add(laserLine);
    }

    const unitId = this.nextId++;
    const isHeavyTank = type === 'pmc_heavy_tank' || type === 'vst_abrams_mbt' || type === 'vst_sepv3_mbt';
    const isLightTank = type === 'pmc_light_tank';
    const isWarRig = type === 'scrap_warrig';
    const isWheelVeh = !!rig.wheels?.length;
    const hitW = isHeavyTank || isWarRig ? 3.4 : isLightTank || isWheelVeh ? 2.6 : 1.5;
    const hitH = isHeavyTank || isWarRig ? 2.6 : type === 'ambulance' ? 2.4 : type === 'vst_goliath_mk1' || type === 'vst_goliath_mk2' ? 4.4 : isLightTank || isWheelVeh ? 2.3 : type === 'strike_mech' ? 3.6 : 2.8;
    const hitD = isWarRig ? 5.6 : isHeavyTank ? 4.6 : type === 'ambulance' || type === 'scrap_guntruck' || type === 'strike_turret_truck' || type === 'vst_ram_truck' || type === 'vst_shredder_guntruck' ? 4.2 : isLightTank || isWheelVeh || isWaterBoat ? 3.4 : 1.5;
    const hitProxy = new THREE.Mesh(
      new THREE.BoxGeometry(hitW, hitH, hitD),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    hitProxy.position.y = hitH * 0.5;
    hitProxy.userData.unitId = unitId;
    rig.rootPivot.add(hitProxy);
    this.unitHitProxies.push(hitProxy);

    const mHpMult = getMasteryUnitHpMult(this.profile, owner.type);
    const totalHp = opts?.overrideHp ? opts.overrideHp : Math.round((st.hp + hpBonus) * mHpMult);
    if (this.effectsQuality === 'low') applyLowDetailVisibility(rig.rootPivot, true);
    this.units.push({
      id: unitId,
      ownerId: owner.id,
      type,
      lane: assignedLane,
      dist: startDist,
      lateralOffset: latOffset,
      x,
      y,
      z,
      angleY: 0,
      hp: totalHp,
      maxHp: totalHp,
      speed: st.speed,
      range: st.range,
      damage: st.damage + dmgBonus,
      rig,
      shadowMesh: null as unknown as THREE.Mesh,
      shadowInstanceIdx,
      waterStationX,
      waterStationZ,
      waterPatrolAx,
      waterPatrolAz,
      waterPatrolBx,
      waterPatrolBz,
      waterPatrolDir: 1,
      baseTorsoY,
      walkPhase: Math.random() * Math.PI * 2,
      attackCooldown: 0.25,
      burstRemaining: 0,
      burstTimer: 0,
      ammo: st.maxAmmo,
      maxAmmo: st.maxAmmo,
      reloading: false,
      reloadTimer: 0,
      reloadDuration: st.reloadTime,
      podLocked: false,
      recoil: 0,
      flashTimer: 0,
      lockTargetId: null,
      lockTimer: 0,
      laserLine,
      stopped: false,
      aimState: 'idle',
      aimTimer: 0,
      noTargetTimer: 0,
      coaxCooldown: 0.3,
      category,
      betrayalCheckTimer: 4.5 + Math.random() * 3.5,
      betrayalRolled: false,
      frSlot: (type === 'police_car' || type === 'ambulance') ? this.units.filter((o) => (o.type === 'police_car' || o.type === 'ambulance') && o.hp > 0).length : 0,
      hitProxy,
      collisionRadius: getUnitCollisionRadius(type, rig.isTank, !!rig.wheels?.length),
      spawnRoleTag: opts?.roleTag,
      unitLabel: opts?.label,
    });
  }

  private updateUnitHoverRing() {
    if (this.phase !== 'playing' || this.selectedBuild || this.hoveredUnitId === null) {
      this.unitHoverRangeGroup.visible = false;
      return;
    }
    const u = this.units.find((x) => x.id === this.hoveredUnitId && x.hp > 0);
    if (!u) {
      this.hoveredUnitId = null;
      this.unitHoverRangeGroup.visible = false;
      return;
    }
    this.unitHoverRangeGroup.position.set(u.x, 0.17, u.z);
    this.unitHoverRangeGroup.scale.setScalar(u.range);
    this.unitHoverRangeGroup.visible = true;
  }

  // --- Targeting ---

  private findTarget(
    ox: number,
    oz: number,
    range: number,
    priority: TargetPriority,
    hiddenDetect: boolean,
    flyingDetect: boolean,
    prioritizeFlying = false,
    airOnly = false
  ): EnemyEntity | null {
    let best: EnemyEntity | null = null;
    let bestScore = -Infinity;
    for (const e of this.enemies) {
      if (e.hp <= 0) continue;
      if (airOnly && !e.flying) continue;
      if (e.hidden && !hiddenDetect && e.revealedTimer <= 0) continue;
      if (e.flying && !flyingDetect) continue;
      const dist = Math.hypot(e.x - ox, e.z - oz);
      if (dist > range) continue;
      let score = 0;
      if (priority === 'first') score = e.dist;
      else if (priority === 'strongest') score = e.hp + e.dist * 0.01;
      else score = -dist;
      if (prioritizeFlying && e.flying) score += 1_000_000;
      if (score > bestScore) {
        bestScore = score;
        best = e;
      }
    }
    return best;
  }

  private damageEnemy(
    e: EnemyEntity,
    dmg: number,
    ownerTowerId: number,
    color = '#fef08a',
    isBurn = false,
    kind: 'bullet' | 'rocket' | 'rail' | 'burn' | 'airstrike' | 'sniper' = isBurn ? 'burn' : 'bullet',
    armorPiercing = false,
    tacticalType?: TacticalDamageType
  ) {
    if (e.hp <= 0) return;
    const st = ENEMY_STATS[e.type];
    const owner = this.towers.find((t) => t.id === ownerTowerId);
    const effType: TacticalDamageType =
      tacticalType ??
      (isBurn
        ? 'blast'
        : owner
        ? getTowerDamageType(owner.type, owner.topTier, owner.bottomTier, !!owner.tier6, owner.activeModId)
        : kind === 'airstrike' || kind === 'rocket'
        ? 'blast'
        : kind === 'rail'
        ? 'laser'
        : 'bullet');
    let effective = dmg;
    const shredAmt = (e.shredTimer ?? 0) > 0 ? Math.min(1, e.shredAmount ?? 0) : 0;
    const allResistsStripped = (e.shredTimer ?? 0) > 0 && !!e.shredAllResists;

    // Tactical Damage Type & Enemy Archetype Resistance Matrix
    if (!isBurn) {
      const archetypes = classifyEnemyArchetypes(e.type, st);
      let resistMult = computeResistanceMultiplier(effType, archetypes);
      if (resistMult === 0) {
        // Air enemies are immune to ground Collision
        return;
      }
      if (resistMult < 1 && !armorPiercing && effType !== 'nuclear') {
        resistMult = allResistsStripped ? 1.0 : THREE.MathUtils.lerp(resistMult, 1.0, shredAmt);
      }
      effective *= resistMult;
    }

    // Legacy armor / modifier reductions (skipped for Nuclear which penetrates all non-nuclear resistances & shields)
    if (effType !== 'nuclear' && !armorPiercing && kind !== 'rail' && !allResistsStripped && st.armor > 0) {
      effective *= 1 - Math.min(0.25, st.armor / 360);
    }
    // Recon Tag / Bounty Hunter Mark damage bonus (takes the strongest active mark)
    const activeMarkBonus = Math.max(
      e.tagTimer > 0 ? e.tagBonus : 0,
      e.bountyTimer > 0 ? e.bountyBonus : 0
    );
    if (activeMarkBonus > 0) {
      effective *= 1 + activeMarkBonus;
    }
    // Derive Ignore Max Damage passive for Void Syphoner (all levels) and Starbreaker Default (Lv 5)
    const ignoreMaxDamage =
      !!owner &&
      (owner.type === 'void_miner'
        ? getVoidMinerStats(owner.topTier, 0).ignoreMaxDamage
        : owner.type === 'starbreaker'
        ? !!getModLevelRow('starbreaker', owner.activeModId ?? 'default', owner.topTier).ignoreMaxDamage
        : false);
    // Siege Titan burst / per-hit damage cap (bypassed by Ignore Max Damage, Nuclear, or purged resists)
    if (effType !== 'nuclear' && !ignoreMaxDamage && st.burstResist && !allResistsStripped) {
      if (kind === 'airstrike') effective *= THREE.MathUtils.lerp(0.55, 1.0, shredAmt);
      else if (effective > 900) {
        const capMult = THREE.MathUtils.lerp(0.4, 1.0, shredAmt);
        effective = 900 + (effective - 900) * capMult;
      }
    }
    // Custom Modifier: Hardened Plating (reduces non-AP damage)
    const modArmor = this.getEffectiveModifiers()?.enemyArmorBonus ?? 0;
    if (effType !== 'nuclear' && !armorPiercing && !allResistsStripped && modArmor > 0) {
      effective *= Math.max(0.4, 1 - modArmor);
    }
    let finalDmg = effective;
    if (owner) {
      const mDmgMult = getMasteryDamageMult(this.profile, owner.type);
      if (mDmgMult > 1) finalDmg *= mDmgMult;
      const harvesterDmgMult = this.getHarvesterAura(owner.x, owner.z, owner.id).dmgMult;
      if (harvesterDmgMult > 1) finalDmg *= harvesterDmgMult;
      // Prone stance crit bonus (+15% crit chance once settled)
      if (!isBurn && owner.stance === 'prone' && isStanceSettled(owner, 'prone') && Math.random() < STANCE_MODIFIERS.prone.critBonus) {
        finalDmg *= 1.5;
        color = '#fde047';
      }
      // Ranger Mastery III live passive: Overwatch Burst (every 5th non-burn hit +35% dmg)
      if (!isBurn && owner.type === 'ranger' && getMasteryTier(this.profile, 'ranger') >= 3) {
        owner.masteryShotCount = (owner.masteryShotCount ?? 0) + 1;
        if (owner.masteryShotCount % 5 === 0) {
          finalDmg *= 1.35;
          color = '#fbbf24';
        }
      }
      // Gunslinger Mastery III (High Noon): 2x damage against bounty-marked enemies!
      if (owner.type === 'gunslinger' && e.bountyTimer > 0 && getMasteryTier(this.profile, 'gunslinger') >= 3) {
        finalDmg *= 2.0;
        color = '#fbbf24';
      }
      // Sonic Soldier Mastery III: extra damage handled by profile.ts; Recon Sniper M3 laser bonus
      if (owner.type === 'recon_sniper' && getMasteryTier(this.profile, 'recon_sniper') >= 3) {
        finalDmg *= 1.2;
      }
    }
    const actual = Math.max(1, Math.round(finalDmg));
    const hpBefore = Math.max(0, e.hp);
    const dmgForCash = Math.min(actual, hpBefore);
    if (e.type === 'astral_sovereign') {
      // Unkillable by standard towers: HP locks at 1% until Dropship Cannon / Mega-Beam finale resolves
      e.hp = Math.max(Math.ceil(e.maxHp * 0.01), e.hp - actual);
    } else {
      e.hp -= actual;
    }
    e.flashTimer = 0.08;
    if (!isBurn) {
      const isSignificant = actual >= Math.max(25, e.maxHp * 0.04) || kind === 'sniper' || kind === 'rail' || kind === 'rocket' || kind === 'airstrike';
      const isHeavyHit = actual >= Math.max(40, e.maxHp * 0.06) || kind === 'sniper' || kind === 'rail' || kind === 'rocket' || kind === 'airstrike';
      if (isHeavyHit) {
        e.hitFlashTimer = 0.06;
      }
      if (kind === 'rail') {
        this.spawnBurstParticles(e.x, e.y + 1.15, e.z, 0x38bdf8, 4, 3.6);
      } else if (kind === 'bullet' || kind === 'sniper') {
        const hasArmor = st.armor > 0 || !!st.lightFireResist;
        this.spawnBurstParticles(
          e.x,
          e.y + 1.1,
          e.z,
          hasArmor ? 0xfbbf24 : 0x94a3b8,
          hasArmor ? 3 : 2,
          hasArmor ? 3.4 : 2.1
        );
      } else if ((kind === 'rocket' || kind === 'airstrike') && this.effectsQuality === 'high') {
        this.spawnBurstParticles(e.x, e.y + 0.9, e.z, 0x334155, 4, 2.8);
      }
      triggerHitFlinch(e, st.isBoss ? 0.45 : isSignificant ? 0.85 : 0.35);
      if (owner) e.hitFromYaw = Math.atan2(owner.x - e.x, owner.z - e.z);
    }
    // Strict Damage-Based Economy: $1 Cash per 1 HP of actual damage dealt (50% for traitor/non-cash enemies)
    if (dmgForCash > 0) {
      const isHalfCashEnemy = e.type === 'traitor_unit';
      const payout = Math.floor(Math.min(actual, hpBefore) * (isHalfCashEnemy ? 0.5 : 1.0));
      if (payout > 0) this.cash += payout;
    }
    if (owner?.type === 'recon_sniper' && owner.topTier >= 3 && hpBefore > 0 && e.hp <= 0) {
      const bounty = Math.floor(ENEMY_STATS[e.type].reward * 0.5);
      if (bounty > 0) {
        this.cash += bounty;
        this.addFloatingText(e.x, e.y + 2.6, e.z, `BOUNTY +$${bounty}`, '#4ade80', 1.0);
      }
    }
    if (owner) {
      owner.damageDealt += actual;
      this.matchDamageByType[owner.type] = (this.matchDamageByType[owner.type] ?? 0) + actual;
      if (!this.isSandbox) {
        this.profile.towerDamageDealt[owner.type] = (this.profile.towerDamageDealt[owner.type] ?? 0) + actual;
      }
    } else if (kind === 'airstrike') {
      this.matchAirstrikeDamage += actual;
    }
    if (!isBurn || Math.random() < 0.45) {
      this.addFloatingText(
        e.x + (Math.random() - 0.5) * 0.6,
        e.y + (st.isBoss ? 5.2 : e.type === 'pmc_exomech' || e.type === 'iron_mech' ? 3.8 : 2.3),
        e.z + (Math.random() - 0.5) * 0.4,
        `${actual}`,
        color,
        actual >= 150 ? 1.15 : 0.86
      );
    }
    // Boss Difficulty-Variant Overdrive Phases (75% / 50% / 25% HP thresholds)
    if (st.isBoss && e.hp > 0 && e.bossOverdriveFlags) {
      const ratio = e.hp / Math.max(1, e.maxHp);
      const bv = resolveBossVariant(this.difficulty);
      if (ratio <= 0.75 && !e.bossOverdriveFlags.p75) {
        e.bossOverdriveFlags.p75 = true;
        if (bv.shieldPlating) {
          this.spawnEmpWave(e.x, e.y + 1.8, e.z, 6.2, bv.tintHex, false);
          this.addFloatingText(e.x, e.y + 6.4, e.z, `${bv.titlePrefix}: SHIELD SURGE`, bv.badgeHex, 1.2);
        }
      }
      if (ratio <= 0.5 && !e.bossOverdriveFlags.p50) {
        e.bossOverdriveFlags.p50 = true;
        if (bv.stealthPhase) {
          e.hidden = true;
          e.revealedTimer = 0;
          this.addFloatingText(e.x, e.y + 6.6, e.z, 'STEALTH PHASE ENGAGED', bv.badgeHex, 1.2);
        }
        if (bv.escortSummon) {
          const escortType: keyof typeof ENEMY_STATS =
            this.difficulty === 'expert' || this.difficulty === 'nightmare' ? 'syn_flanker' : 'iron_shielder';
          const escortCount = this.difficulty === 'nightmare' ? 4 : this.difficulty === 'expert' ? 3 : 2;
          for (let i = 0; i < escortCount; i++) {
            this.spawnEnemy(escortType, 1.0, (i - 1) * 1.4);
          }
          this.addFloatingText(e.x, e.y + 7.2, e.z, 'ESCORT REINFORCEMENTS!', '#fb923c', 1.15);
        }
        if ((e.type === 'assault_sub' || e.type === 'zero_kelvin') && !this.isSubmerged && !this.floodWarningActive) {
          this.triggerFloodWarning('BOSS FLOOD SURGE INBOUND!');
        }
      }
      if (ratio <= 0.25 && !e.bossOverdriveFlags.p25 && (this.difficulty === 'expert' || this.difficulty === 'nightmare')) {
        e.bossOverdriveFlags.p25 = true;
        e.speed *= 1.18;
        this.spawnBurstParticles(e.x, e.y + 2.4, e.z, 0xf43f5e, 18, 7.5);
        this.addFloatingText(e.x, e.y + 6.8, e.z, 'APEX OVERDRIVE!', '#fb7185', 1.3);
      }
    }
    if (e.hp <= 0) {
      if (this.isDetour && !st.isBoss && this.wave <= 12 && Math.random() < 0.45) {
        this.spawnDetourScrap(e.x, e.z);
      }
      if (st.isBoss) {
        // Multi-explosion boss death sequence
        this.spawnBurstParticles(e.x, e.y + 2.8, e.z, 0xf97316, 36, 12);
        this.spawnBurstParticles(e.x + 1.8, e.y + 1.6, e.z - 1.2, 0xfbbf24, 24, 9);
        this.spawnBurstParticles(e.x - 1.8, e.y + 2.0, e.z + 1.2, 0xef4444, 24, 10);
      }
      this.totalKills += 1;
      if (e.isTraitor) {
        this.matchTraitorsEliminated += 1;
      }
      if (!this.isSandbox) {
        this.profile.stats.totalKills += 1;
        this.recordDailyMission('kills', 1);
        if (st.isBoss) {
          this.triggerHeavyShake(0.32);
          this.profile.stats.bossKills += 1;
          this.profile.bossKillsByType[e.type] = (this.profile.bossKillsByType[e.type] ?? 0) + 1;
          if (owner) {
            this.profile.towerBossKills[owner.type] = (this.profile.towerBossKills[owner.type] ?? 0) + 1;
          }
          this.recordDailyMission('boss_kills', 1);
          // Boss material drops for Fabrication Forge (all 10 boss materials)!
          const grantMat = (matId: FabricationMaterialId, amt: number) => {
            this.profile.materials[matId] = (this.profile.materials[matId] ?? 0) + amt;
            this.materialDropSeq += 1;
            const info = FABRICATION_MATERIALS[matId];
            this.lastMaterialDrop = { id: this.materialDropSeq, label: `+${amt} ${info.shortName}` };
            this.addFloatingText(e.x, e.y + 6.0, e.z, `+${amt} ${info.name.toUpperCase()}!`, '#38bdf8', 1.25);
          };
          grantMat('iron_core', 1);
          if (e.type === 'boss') {
            grantMat('tungsten_slag', 1);
            grantMat('recon_chip', 1);
          } else if (e.type === 'pmc_warlord') {
            grantMat('recon_chip', 1);
            grantMat('optical_sensor', 1);
            grantMat('tungsten_slag', 1);
          } else if (e.type === 'elite_warlord') {
            grantMat('coolant_cell', 1);
            grantMat('servo_strut', 1);
            grantMat('optical_sensor', 1);
          } else if (e.type === 'globex_overlord') {
            grantMat('arc_capacitor', 1);
            grantMat('quantum_relay', 1);
            grantMat('warhead_casing', 1);
          } else if (e.type === 'mire_leviathan') {
            grantMat('mutagen_core', 2);
            grantMat('recon_chip', 1);
          } else if (e.type === 'harbor_leviathan') {
            grantMat('coolant_cell', 1);
            grantMat('mutagen_core', 1);
          } else {
            grantMat('recon_chip', 1);
            if (this.difficulty === 'elite' || this.difficulty === 'expert' || this.difficulty === 'nightmare') {
              grantMat('arc_capacitor', 1);
              grantMat('warhead_casing', 1);
            } else {
              grantMat('tungsten_slag', 1);
            }
          }
          // Void Miner Excavation Breach clear check
          if (this.voidCaveBreachActive && !this.voidCaveBreachCleared && e.type === 'elite_warlord') {
            this.voidCaveBreachCleared = true;
            this.voidCaveBreachActive = false;
            this.profile.voidMinerUnlocked = true;
            if (!this.profile.unlockedTowers.includes('void_miner')) {
              this.profile.unlockedTowers.push('void_miner');
              if (this.profile.equippedTowers.length < MAX_EQUIPPED_TOWERS) {
                this.profile.equippedTowers.push('void_miner');
              }
            }
            this.audio.playVictoryFanfare();
            this.addFloatingText(e.x, e.y + 8.0, e.z, 'VOID GUARDIAN DEFEATED · VOID MINER UNLOCKED!', '#e879f9', 1.6);
            this.waveBanner = 'VOID MINER PERMANENTLY UNLOCKED';
            this.emitSnapshot(true);
          }
          // Contract tracking for bosses
          const cStats = this.profile.contractStats ?? (this.profile.contractStats = {
            modernOnlyHardWins: 0, spawnerDamageDealt: 0, noLeak30WaveHardWins: 0, combinedArmsMaxed: 0,
            explosiveTowerDamage: 0, armoredEnemiesDestroyed: 0, maxJtacKillsSingleMatch: 0, bioLeviathanHardKills: 0,
            maxEndlessOrEliteWave: 0, eliteNoEco15Waves: 0, lowHp10WavesWin: 0, bossKillsNoMarksmanNuke: 0,
            mireEliteNoLeak: 0, hardEliteWinStreak: 0, currentHardEliteStreak: 0,
          });
          if (e.type === 'mire_leviathan' && (this.difficulty === 'elite' || this.difficulty === 'expert' || this.difficulty === 'nightmare')) {
            cStats.bioLeviathanHardKills += 1;
          }
          if (!this.towers.some((tw) => tw.type === 'marksman' && tw.tier6)) {
            cStats.bossKillsNoMarksmanNuke += 1;
          }
          this.persistProfile();
        }
        if (owner?.type === 'recon_sniper') this.profile.stats.sniperKills += 1;
        if (owner?.type === 'mortar') this.profile.stats.mortarKills += 1;
        if (owner?.type === 'assassin') this.profile.stats.assassinKills += 1;
        if (owner?.type === 'gunslinger') {
          this.profile.stats.gunslingerKills += 1;
          this.recordDailyMission('bounty_kills', 1);
        }
      }
      if (owner) {
        owner.kills += 1;
        this.matchKillsByType[owner.type] = (this.matchKillsByType[owner.type] ?? 0) + 1;
        if (!this.isSandbox) {
          this.profile.towerKills[owner.type] = (this.profile.towerKills[owner.type] ?? 0) + 1;
          if (owner.type === 'starbreaker') {
            this.profile.starbreakerKills = (this.profile.starbreakerKills ?? 0) + 1;
          } else if (owner.type === 'cobalt_9') {
            this.profile.cobalt9Kills = (this.profile.cobalt9Kills ?? 0) + 1;
          } else if (owner.type === 'vanguard_mech') {
            this.profile.vanguardMechKills = (this.profile.vanguardMechKills ?? 0) + 1;
          } else if (owner.type === 'shotgunner') {
            this.profile.shotgunnerKills = (this.profile.shotgunnerKills ?? 0) + 1;
          }
        }
        if (owner.type === 'headhunter') {
          const hs = getHeadhunterStats(owner.topTier, 0);
          const curStacks = owner.trophyStacks ?? 0;
          if (curStacks < hs.maxTrophyStacks) {
            owner.trophyStacks = curStacks + 1;
            if (owner.trophyStacks % 5 === 0 || owner.trophyStacks === hs.maxTrophyStacks) {
              this.addFloatingText(
                owner.x,
                owner.y + 4.4,
                owner.z,
                `TROPHY x${owner.trophyStacks}`,
                '#fb7185',
                1.0
              );
            }
          }
        } else if (owner.type === 'void_miner') {
          const vs = getVoidMinerStats(owner.topTier, 0);
          owner.voidEssence = (owner.voidEssence ?? 0) + vs.essencePerKill;
        }
      }
      // Arbalist embedded bolts detonate on enemy death (sets off chain reactions!)
      if ((e.embeddedBolts ?? 0) > 0) {
        this.triggerEnemyBoltBlast(e, owner?.id ?? -1);
      }
      // Sonic Soldier unstable soundwave sticks detonate on death
      if ((e.sonicSticks ?? 0) > 0) {
        this.triggerSonicBoom(e);
      }
      // Bounty Hunter cash bonus on kills (50% efficiency ratio, boosted with Mastery III)
      if (owner?.type === 'gunslinger' && (owner.topTier >= 3 || owner.tier6)) {
        const gs = getGunslingerStats(owner.topTier, owner.bottomTier, !!owner.tier6, owner.gunslingerWeapon);
        if (gs.bountyCash > 0) {
          const bountyMult = getMasteryTier(this.profile, 'gunslinger') >= 3 ? 2 : 1;
          const totalBounty = Math.max(1, Math.floor(gs.bountyCash * 0.5 * bountyMult));
          this.cash += totalBounty;
          this.audio.playBountyChime();
          this.addFloatingText(e.x, e.y + 3.6, e.z, `BOUNTY +$${totalBounty}`, '#fbbf24', 1.05);
        }
      }
      const isVehicleOrAir =
        e.type === 'armored_truck' ||
        e.type === 'pmc_apc' ||
        e.type === 'pmc_exomech' ||
        e.type === 'iron_mech' ||
        e.type === 'drone' ||
        e.type === 'pmc_gunship' ||
        e.type === 'vulture_gunship' ||
        e.type === 'emp_drone' ||
        st.isBoss;
      this.spawnBurstParticles(
        e.x,
        e.y + 1.0,
        e.z,
        e.type === 'emp_drone' ? 0x38bdf8 : e.isTraitor ? 0xe11d48 : isVehicleOrAir ? 0xf97316 : 0xef4444,
        st.isBoss ? 32 : e.type === 'pmc_exomech' || e.type === 'iron_mech' || e.type === 'pmc_apc' ? 18 : e.type === 'emp_drone' ? 12 : 8,
        5.4
      );
      if (isVehicleOrAir) {
        this.audio.playExplosion();
      }
    }
  }

  private damageUnit(u: UnitEntity, dmg: number, color = '#f87171', label?: string) {
    if (u.hp <= 0) return;
    const actual = Math.max(1, Math.round(dmg));
    u.hp -= actual;
    u.flashTimer = 0.1;
    triggerHitFlinch(u, u.rig.isTank ? 0.35 : 0.75);
    {
      let bestD = 30 * 30;
      for (const en of this.enemies) {
        if (en.hp <= 0) continue;
        const d2 = (en.x - u.x) * (en.x - u.x) + (en.z - u.z) * (en.z - u.z);
        if (d2 < bestD) {
          bestD = d2;
          u.hitFromYaw = Math.atan2(en.x - u.x, en.z - u.z);
        }
      }
    }
    this.addFloatingText(
      u.x + (Math.random() - 0.5) * 0.4,
      2.2,
      u.z,
      label ?? `-${actual}`,
      color,
      0.85
    );
    if (u.hp <= 0) {
      // First Responders bottom-path Combat Medic / Ambulance revives fallen units ONCE!
      if (!u.revivedOnce) {
        const hasMedicReviver =
          this.units.some((m) => m.type === 'medic_responder' && m.hp > 0 && Math.hypot(m.x - u.x, m.z - u.z) <= 18) ||
          this.towers.some((tw) => tw.type === 'first_responders' && tw.hp > 0 && tw.bottomTier >= 3 && Math.hypot(tw.x - u.x, tw.z - u.z) <= 26);
        if (hasMedicReviver) {
          u.revivedOnce = true;
          u.hp = Math.max(1, Math.round(u.maxHp * 0.65));
          this.spawnBurstParticles(u.x, 1.2, u.z, 0x2dd4bf, 12, 4.2);
          this.addFloatingText(u.x, 3.0, u.z, 'REVIVED!', '#2dd4bf', 1.05);
          return;
        }
      }
      // Flamethrower death blast: fiery AoE explosion damaging nearby enemies
      if (u.type === 'flamethrower') {
        const uSt = UNIT_STATS.flamethrower;
        const blastR = uSt.deathBlastRadius ?? 3.8;
        const blastDmg = uSt.deathBlastDamage ?? 240;
        this.audio.playExplosion();
        this.spawnBurstParticles(u.x, 1.0, u.z, 0xf97316, 18, 6.2);
        this.spawnBurstParticles(u.x, 1.2, u.z, 0xfde047, 10, 4.4);
        this.addFloatingText(u.x, 2.8, u.z, 'FUEL BLAST!', '#fb923c', 1.1);
        for (const e of this.enemies) {
          if (e.hp <= 0) continue;
          if (Math.hypot(e.x - u.x, e.z - u.z) <= blastR) {
            this.damageEnemy(e, blastDmg, u.ownerId, '#fb923c', true);
            e.burnDps = Math.max(e.burnDps, 48);
            e.burnTimer = Math.max(e.burnTimer, 3.5);
          }
        }
      }
      // Legacy Ramming Truck drops 1 Conscript on death
      if (u.type === 'pmc_light_tank') {
        const owner = this.towers.find((tw) => tw.id === u.ownerId);
        if (owner) {
          this.spawnBarracksUnit(owner, 'pmc_conscript', 'squad', 0, Math.max(0, this.builtMap.totalLength - 1.2 - u.dist));
          this.addFloatingText(u.x, 2.6, u.z, 'CONSCRIPT DEPLOYED!', '#fbbf24', 0.95);
        }
      }
      this.spawnBurstParticles(u.x, 1.0, u.z, 0x94a3b8, 7, 3.6);
    }
  }

  private isTowerDeathEnabled(): boolean {
    if (this.isSandbox) return false;
    return (
      this.difficulty === 'elite' ||
      this.difficulty === 'expert' ||
      this.difficulty === 'nightmare' ||
      !!this.getEffectiveModifiers()?.aggressiveTowers
    );
  }

  private getSupplyTruckAura(x: number, z: number): {
    reloadBonus: number;
    fireRateBonus: number;
    moraleReduction: number;
    hpBonus: number;
    dmgReduction: number;
  } {
    let reloadBonus = 0;
    let fireRateBonus = 0;
    let moraleReduction = 0;
    let hpBonus = 0;
    let dmgReduction = 0;
    for (const tw of this.towers) {
      if (tw.type !== 'supply_truck' || tw.hp <= 0) continue;
      const st = getSupplyTruckStats(tw.topTier, tw.bottomTier, !!tw.tier6);
      if (Math.hypot(x - tw.x, z - tw.z) <= st.range) {
        if (st.reloadAuraBonus > reloadBonus) reloadBonus = st.reloadAuraBonus;
        if (st.fireRateAuraBonus > fireRateBonus) fireRateBonus = st.fireRateAuraBonus;
        if (st.moraleBetrayalReduction > moraleReduction) moraleReduction = st.moraleBetrayalReduction;
        if (st.hpAuraBonus > hpBonus) hpBonus = st.hpAuraBonus;
        if (st.dmgReductionAura > dmgReduction) dmgReduction = st.dmgReductionAura;
      }
    }
    return { reloadBonus, fireRateBonus, moraleReduction, hpBonus, dmgReduction };
  }

  private isTowerKillImmune(t: TowerEntity): boolean {
    if (t.type === 'headhunter') return getHeadhunterStats(t.topTier, 0).killImmune;
    if (t.type === 'void_miner') return getVoidMinerStats(t.topTier, 0).killImmune;
    if (t.type === 'starbreaker') {
      return !!getModLevelRow('starbreaker', t.activeModId ?? 'default', t.topTier).killImmune;
    }
    return false;
  }

  private damageTower(t: TowerEntity, dmg: number) {
    if (!this.isTowerDeathEnabled() || t.hp <= 0) return;
    if ((t.killImmuneBufferTimer ?? 0) > 0) {
      this.addFloatingText(t.x, t.y + 3.4, t.z, 'INVULN', '#38bdf8', 0.85);
      return;
    }
    const aura = this.getSupplyTruckAura(t.x, t.z);
    const tesla = this.getEngineerTeslaDomeAura(t.x, t.z);
    const combinedDr = Math.min(0.75, Math.max(aura.dmgReduction, tesla.dmgReduction));
    const actual = Math.max(1, Math.round(dmg * (1 - combinedDr)));
    if (t.hp - actual <= 0 && this.isTowerKillImmune(t)) {
      t.hp = 1;
      t.killImmuneBufferTimer = 4.0;
      this.spawnBurstParticles(t.x, t.y + 1.6, t.z, 0x38bdf8, 12, 4.5);
      this.addFloatingText(t.x, t.y + 3.7, t.z, 'KILL IMMUNE · 4s!', '#fbbf24', 1.1);
      return;
    }
    t.hp -= actual;
    this.addFloatingText(t.x, t.y + 3.4, t.z, tesla.active ? `SHIELD -${actual}` : `-${actual}`, tesla.active ? '#38bdf8' : '#fb7185', 0.85);
    this.spawnBurstParticles(t.x, t.y + 1.5, t.z, 0xf43f5e, 3, 2.8);
    if (t.hp <= 0) {
      this.destroyTower(t);
    }
  }

  private destroyTower(t: TowerEntity) {
    if (this.isTowerKillImmune(t)) {
      t.hp = Math.max(1, t.hp);
      t.killImmuneBufferTimer = Math.max(t.killImmuneBufferTimer ?? 0, 4.0);
      this.addFloatingText(t.x, t.y + 3.7, t.z, 'KILL IMMUNE · 4s!', '#fbbf24', 1.1);
      return;
    }
    // Phoenix Protocol: Max bottom-path First Responders revives a fallen tower ONCE!
    const saviorFr = this.towers.find(
      (tw) =>
        tw.type === 'first_responders' &&
        tw.hp > 0 &&
        tw.id !== t.id &&
        tw.bottomTier >= 5 &&
        !tw.frReviveUsed
    );
    if (saviorFr) {
      saviorFr.frReviveUsed = true;
      t.hp = Math.max(1, Math.round(t.maxHp * 0.65));
      this.spawnBeam(saviorFr.x, saviorFr.y + 1.7, saviorFr.z, t.x, t.y + 1.4, t.z, 0x2dd4bf, 0.28);
      this.spawnBurstParticles(t.x, t.y + 1.6, t.z, 0xfbbf24, 18, 5.2);
      this.addFloatingText(t.x, t.y + 4.2, t.z, 'REVIVED BY FIRST RESPONDERS!', '#fbbf24', 1.3);
      this.emitSnapshot(true);
      return;
    }
    const idx = this.towers.indexOf(t);
    if (idx === -1) return;
    const cfg = TOWER_CONFIGS[t.type];
    this.matchTowersDestroyed += 1;
    this.matchDestroyedByType[t.type] = (this.matchDestroyedByType[t.type] ?? 0) + 1;
    this.spawnBurstParticles(t.x, t.y + 1.8, t.z, 0xf97316, 22, 6.4);
    this.spawnBurstParticles(t.x, t.y + 1.2, t.z, 0x475569, 14, 4.8);
    this.audio.playExplosion();
    this.camShake = Math.max(this.camShake, 0.55);
    this.addFloatingText(t.x, t.y + 4.0, t.z, `${cfg.name.toUpperCase()} DESTROYED!`, '#f43f5e', 1.2);
    this.disposeLeviathanBeams(t);
    disposeAviationRuntime(t.aviation, this.scene);
    this.scene.remove(t.group);
    disposeObject3D(t.group);
    const pIdx = this.towerHitProxies.indexOf(t.hitProxy);
    if (pIdx !== -1) this.towerHitProxies.splice(pIdx, 1);
    this.removeEngineerAssets(t.id);
    this.removeOperatorDrones(t.id);
    this.towers.splice(idx, 1);
    if (this.selectedTowerId === t.id) {
      this.selectedTowerId = null;
      this.updateSelectedRing();
    }
    this.emitSnapshot(true);
  }

  private betrayUnit(u: UnitEntity) {
    const st = ENEMY_STATS.traitor_unit;
    const rig = createEnemyModel('traitor_unit');
    rig.rootPivot.position.set(u.x, 0, u.z);
    rig.rootPivot.rotation.y = u.rig.rootPivot.rotation.y + Math.PI;
    this.scene.add(rig.rootPivot);

    // Checkpoint 1: Instanced contact shadow (1 draw call total)
    const shadowInstanceIdx = this.allocateShadowInstance(rig.rootPivot, 1.7);

    const maxHp = Math.max(st.hp, Math.round(u.maxHp));
    const currentHp = Math.max(60, Math.round(u.hp));
    if (this.effectsQuality === 'low') applyLowDetailVisibility(rig.rootPivot, true);
    this.enemies.push({
      id: this.nextId++,
      type: 'traitor_unit',
      dist: u.dist,
      lateralOffset: u.lateralOffset,
      x: u.x,
      y: 0,
      z: u.z,
      hp: Math.min(maxHp, currentHp),
      maxHp,
      speed: st.speed,
      reward: st.reward,
      baseDamage: st.baseDamage,
      hidden: false,
      flying: false,
      hitRadius: st.hitRadius,
      rig,
      shadowMesh: null as unknown as THREE.Mesh,
      shadowInstanceIdx,
      walkPhase: u.walkPhase,
      shootCooldown: 0.45,
      flashTimer: 0,
      burnDps: 0,
      burnTimer: 0,
      burnTickTimer: 0,
      burnParticleTimer: 0,
      empCooldown: 999,
      revealedTimer: 0,
      tagTimer: 0,
      tagBonus: 0,
      bountyTimer: 0,
      bountyBonus: 0,
      stunTimer: 0,
      slowTimer: 0,
      slowMult: 1.0,
      isTraitor: true,
    });

    this.matchTraitorsTurned += 1;
    this.spawnBurstParticles(u.x, 1.5, u.z, 0xe11d48, 12, 4.2);
    this.addFloatingText(u.x, 3.6, u.z, 'TRAITOR!', '#fb7185', 1.25);
    this.audio.playWaveStart();
    u.skipDeathAnim = true;
    u.hp = 0;
  }

  // --- Effects ---

  private spawnProjectile(opts: {
    x: number;
    y: number;
    z: number;
    tx: number;
    ty: number;
    tz: number;
    speed: number;
    damage: number;
    splashRadius: number;
    targetEnemyId: number | null;
    targetUnitId: number | null;
    targetTowerId?: number | null;
    ownerTowerId: number;
    isEnemyShot: boolean;
    isRocket: boolean;
    isHoming?: boolean;
    erratic?: boolean;
    flyingBonusMult?: number;
    armorBonusMult?: number;
    burnDps?: number;
    burnDuration?: number;
    armorPiercing?: boolean;
    revealDuration?: number;
    tagBonus?: number;
  }) {
    const mesh = new THREE.Mesh(
      opts.isRocket ? this.rocketGeo : this.bulletGeo,
      opts.isRocket ? this.rocketMat : opts.isEnemyShot ? this.bulletMatEnemy : this.bulletMatFriendly
    );
    mesh.position.set(opts.x, opts.y, opts.z);
    if (opts.isRocket) {
      mesh.lookAt(opts.tx, opts.ty, opts.tz);
    }
    this.scene.add(mesh);
    const dx = opts.tx - opts.x;
    const dy = opts.ty - opts.y;
    const dz = opts.tz - opts.z;
    const len = Math.max(0.01, Math.hypot(dx, dy, dz));
    const useErratic = opts.isRocket && !opts.isHoming && opts.erratic !== false;
    const hLen = Math.max(0.01, Math.hypot(dx, dz));
    const perpX = -dz / hLen;
    const perpZ = dx / hLen;
    const scatterMag = useErratic ? (Math.random() - 0.5) * 4.4 : 0;
    const aimTx = opts.tx + perpX * scatterMag;
    const aimTz = opts.tz + perpZ * scatterMag;
    this.projectiles.push({
      mesh,
      x: opts.x,
      y: opts.y,
      z: opts.z,
      vx: (dx / len) * opts.speed,
      vy: (dy / len) * opts.speed,
      vz: (dz / len) * opts.speed,
      speed: opts.speed,
      targetEnemyId: opts.isHoming ? opts.targetEnemyId : useErratic ? null : opts.targetEnemyId,
      targetUnitId: opts.targetUnitId,
      targetTowerId: opts.targetTowerId ?? null,
      targetX: aimTx,
      targetY: opts.ty,
      targetZ: aimTz,
      damage: opts.damage,
      splashRadius: opts.splashRadius,
      ownerTowerId: opts.ownerTowerId,
      isEnemyShot: opts.isEnemyShot,
      isRocket: opts.isRocket,
      isHoming: opts.isHoming,
      erraticPhase: useErratic ? Math.random() * Math.PI * 2 : undefined,
      erraticAmp: useErratic ? 3.6 + Math.random() * 4.2 : undefined,
      erraticFreq: useErratic ? 9.5 + Math.random() * 7.5 : undefined,
      erraticDirX: useErratic ? perpX : undefined,
      erraticDirZ: useErratic ? perpZ : undefined,
      erraticDriftX: useErratic ? (Math.random() - 0.5) * 2.2 : undefined,
      erraticDriftZ: useErratic ? (Math.random() - 0.5) * 2.2 : undefined,
      flyingBonusMult: opts.flyingBonusMult,
      armorBonusMult: opts.armorBonusMult,
      trailTimer: 0,
      burnDps: opts.burnDps,
      burnDuration: opts.burnDuration,
      armorPiercing: opts.armorPiercing,
      revealDuration: opts.revealDuration,
      tagBonus: opts.tagBonus,
      life: 0,
      maxLife: Math.min(opts.isHoming ? 3.8 : 2.6, len / opts.speed + (opts.isHoming ? 1.4 : 0.7)),
    });
  }

  private spawnBeam(x1: number, y1: number, z1: number, x2: number, y2: number, z2: number, color: number, duration = 0.2) {
    const geo = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(x1, y1, z1),
      new THREE.Vector3(x2, y2, z2),
    ]);
    const mat = new THREE.LineBasicMaterial({ color, transparent: true, opacity: 1 });
    const line = new THREE.Line(geo, mat);
    this.scene.add(line);
    this.beams.push({ line, life: duration, maxLife: duration });
  }

  /**
   * Cosmetic stray round: deflects 0.45 wide and lands beside/behind the target with a spark and dust puff.
   * There is no miss roll in the game, so damage is unaffected. Set the chance to 0 to turn it off.
   */
  private spawnStrayRound(x: number, y: number, z: number, target: EnemyEntity, color: number, force = false) {
    const STRAY_ROUND_CHANCE = 0.14;
    if (!force && (target.flying || this.effectsQuality === 'low')) return;
    if (!force && Math.random() > STRAY_ROUND_CHANCE) return;
    const dx = target.x - x;
    const dz = target.z - z;
    const len = Math.hypot(dx, dz) || 1;
    const side = Math.random() < 0.5 ? -0.45 : 0.45;
    const past = 0.3 + Math.random() * 0.6;
    const hx = target.x + (-dz / len) * side + (dx / len) * past;
    const hz = target.z + (dx / len) * side + (dz / len) * past;
    this.spawnBeam(x, y, z, hx, 0.06, hz, color, 0.07);
    this.spawnBurstParticles(hx, 0.12, hz, 0xfde047, 1, 2.2); // spark
    this.spawnBurstParticles(hx, 0.1, hz, 0x9c8a6a, 3, 0.9); // dust
  }

  private spawnEmpWave(x: number, y: number, z: number, maxRadius: number, color = 0x38bdf8, isBlast = false) {
    const geo = new THREE.RingGeometry(isBlast ? 0.62 : 0.82, 1.0, 32);
    geo.rotateX(-Math.PI / 2);
    const mat = new THREE.MeshBasicMaterial({
      color,
      transparent: true,
      opacity: isBlast ? 0.9 : 0.85,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(x, y, z);
    mesh.scale.setScalar(0.5);
    this.scene.add(mesh);
    this.empWaves.push({ mesh, life: isBlast ? 0.55 : 0.65, maxLife: isBlast ? 0.55 : 0.65, maxRadius, isBlast });
  }

  private getParticleMat(color: number): THREE.MeshBasicMaterial {
    let mat = this.particleMatCache.get(color);
    if (!mat) {
      mat = new THREE.MeshBasicMaterial({ color });
      this.particleMatCache.set(color, mat);
    }
    return mat;
  }

  private pulseMuzzleFlash(flash: THREE.Object3D, timer: number, maxTimer = 0.07, baseScale = 1.0) {
    if (timer > 0) {
      flash.visible = true;
      const ratio = Math.min(1, timer / Math.max(0.01, maxTimer));
      const pop = baseScale * (0.55 + ratio * 0.78);
      flash.scale.setScalar(pop);
      flash.rotation.z = Math.sin(timer * 97 + flash.id) * 1.4;
    } else {
      flash.visible = false;
    }
  }

  private spawnMuzzleFlashParticles(
    x: number,
    y: number,
    z: number,
    dirX: number,
    dirY: number,
    dirZ: number,
    color = 0xfef08a,
    scale = 1.0,
    isHeavy = false
  ) {
    if (this.particles.length > 260) return;
    const len = Math.hypot(dirX, dirY, dirZ) || 1;
    const nx = dirX / len;
    const ny = dirY / len;
    const nz = dirZ / len;

    // Directional hot flash sparks shooting straight forward from the barrel
    const sparkCount = isHeavy ? 6 : 3;
    const sparkMat = this.getParticleMat(color);
    const coreMat = this.getParticleMat(0xffffff);
    for (let i = 0; i < sparkCount; i++) {
      const mesh = new THREE.Mesh(this.particleGeo, i === 0 ? coreMat : sparkMat);
      mesh.position.set(x, y, z);
      this.scene.add(mesh);
      const spread = (isHeavy ? 0.55 : 0.34) * scale;
      const spd = (isHeavy ? 6.5 : 4.6) + Math.random() * (isHeavy ? 5.5 : 3.2);
      this.particles.push({
        mesh,
        vx: nx * spd + (Math.random() - 0.5) * spread * spd,
        vy: ny * spd + (Math.random() - 0.35) * spread * spd + 0.35,
        vz: nz * spd + (Math.random() - 0.5) * spread * spd,
        gravity: 2.2,
        life: 0,
        maxLife: (isHeavy ? 0.14 : 0.09) + Math.random() * 0.07,
        startScale: (isHeavy ? 0.62 : 0.38) * scale * (0.85 + Math.random() * 0.35),
        endScale: 0.04,
      });
    }

    // Subtle rising gunsmoke wisps
    const smokeCount = isHeavy ? 2 : 1;
    const smokeMat = this.getParticleMat(isHeavy ? 0x64748b : 0xcbd5e1);
    for (let i = 0; i < smokeCount; i++) {
      const mesh = new THREE.Mesh(this.particleGeo, smokeMat);
      mesh.position.set(x + nx * 0.18, y + ny * 0.12, z + nz * 0.18);
      this.scene.add(mesh);
      const spd = (isHeavy ? 2.4 : 1.5) + Math.random() * 1.1;
      this.particles.push({
        mesh,
        vx: nx * spd + (Math.random() - 0.5) * 0.9,
        vy: ny * spd * 0.4 + 0.95 + Math.random() * 0.6,
        vz: nz * spd + (Math.random() - 0.5) * 0.9,
        gravity: -1.4,
        life: 0,
        maxLife: (isHeavy ? 0.44 : 0.28) + Math.random() * 0.14,
        startScale: (isHeavy ? 0.48 : 0.26) * scale,
        endScale: (isHeavy ? 1.15 : 0.62) * scale,
      });
    }
  }

  private spawnBurstParticles(x: number, y: number, z: number, color: number, count: number, speed: number) {
    this.particlePool.spawnBurst(x, y, z, color, count, speed, this.effectsQuality);
  }

  private addFloatingText(x: number, y: number, z: number, text: string, color: string, scale = 1.0) {
    if (this.floatingTexts.length > 70) this.floatingTexts.shift();
    this.floatingTexts.push({ x, y, z, text, color, life: 0, maxLife: 0.78, scale });
  }

  // --- Main Loop ---

  private scheduleNextFrame() {
    if (this.disposed) return;
    if (document.hidden) {
      this.enterBackgroundLoop();
      return;
    }
    if (this.isSoftwareGl) {
      const gl = this.renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (this.disposed || document.hidden) return;
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          this.frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          this.frameId = window.setTimeout(() => this.tick(), 60);
        }
      };
      this.frameId = window.setTimeout(poll, 5);
    } else {
      this.frameId = requestAnimationFrame(() => this.tick());
    }
  }

  private stepSimulation(rawDt: number, skipVisuals: boolean) {
    // Arrival effects run even while paused so a new tower never sits half-built.
    this.deployFx.update(rawDt);
    this.roleUpgradeAnims.update(rawDt, this.scene);
    this.updateMechAirlifts(rawDt);
    if (this.saviorCutsceneActive) {
      this.updateSaviorCutscene(rawDt);
      this.updateBeamsAndParticles(rawDt);
    } else if (this.detourCutsceneActive) {
      this.updateDetourCutscene(rawDt);
      this.updateBeamsAndParticles(rawDt);
    } else if (!skipVisuals && !this.ac130Active && this.gunnerView !== 'vtol' && !(this.phase === 'title' && (this.lobbyBackdrop === 'throne' || this.lobbyBackdrop === 'forge' || this.lobbyBackdrop === 'command'))) {
      if (this.mechPilotTowerId !== null && this.mechPilotState !== 'idle') {
        this.updateMechPilotCamera(rawDt);
      } else {
        this.updateCamera(rawDt);
      }
    }

    this.audio.setVtolHum(
      this.vtolActive && !this.paused && this.phase === 'playing' ? THREE.MathUtils.clamp(this.vtolElapsed - 1.6, 0, 1) : 0
    );
    if (this.phase === 'playing' && !this.saviorCutsceneActive && !this.detourCutsceneActive) {
      if (!this.paused) {
        if (!skipVisuals) this.animateEnvironment(rawDt);
        const dt = rawDt * this.speed;
        this.elapsedTime += dt;
        this.simTime += dt;
        this.camShake = Math.max(0, this.camShake - rawDt * 2.4);
        // Smooth floodwater rise & 3.5s warning telegraph
        this.updateFloodHazard(dt);
        this.updateDetourSurvival(dt);
        this.updateDetourCommander(dt);
        this.updateConvoyEscort(dt);
        this.updateWaveSpawner(dt);
        this.rigMotionBeginAll();
        this.updateTowers(dt);
        this.updateSentries(dt);
        this.updateRepairDrones(dt);
        this.updateThermiteAndPools(dt);
        this.updateMortarShells(dt);
        this.updateUnits(dt);
        this.rigMotionEndAll(dt);
        this.applyStances(dt);
        this.updateDroppedWeapons(dt);
        this.updateEnemies(dt);
        this.updateProjectiles(dt);
        this.updateAirstrikes(dt);
        this.updateJtacStrikes(dt);
        this.updateIlluminationFlares(dt);
        this.updateFpvDrones(dt);
        this.updateAc130(rawDt, dt);
        this.updateVtol(dt);
        this.cleanupDeadEntities();
        this.deathFx.update(dt, this.effectsQuality);
        this.upgradeFx.update(dt);
        this.updateBeamsAndParticles(dt);
      }
      if (!skipVisuals) this.updateUnitHoverRing();
    } else if (this.phase === 'victory') {
      if (!skipVisuals) {
        this.animateEnvironment(rawDt);
        this.camShake = Math.max(0, this.camShake - rawDt * 1.8);
        this.camYawGoal += rawDt * 0.14;
        this.updateVictoryFireworks(rawDt);
        this.updateBeamsAndParticles(rawDt);
      }
    } else if (this.phase === 'title') {
      if (!skipVisuals) {
        if (this.lobbyBackdrop === 'command' && this.commandLobby) {
          this.commandClock += rawDt;
          this.commandLobby.update(
            Math.min(rawDt, 0.05),
            this.commandClock,
            this.camera,
            Math.max(1, this.container.clientWidth),
            Math.max(1, this.container.clientHeight),
            this.lobbyInputPaused
          );
        } else if (this.lobbyBackdrop === 'throne' && this.throneRoom) {
          this.throneClock += rawDt;
          this.throneRoom.update(this.throneClock, rawDt);
          // Dramatic royal camera framing the obsidian throne & floating golden crown above the Challenges deck
          const swayX = Math.sin(this.throneClock * 0.28) * 1.6;
          const swayY = Math.cos(this.throneClock * 0.22) * 0.18;
          this.camera.position.set(swayX, 4.95 + swayY, 15.2);
          this.camera.lookAt(0, 2.65, -1.35);
        } else if (this.lobbyBackdrop === 'forge' && this.forgeFactory) {
          this.forgeClock += rawDt;
          this.forgeFactory.update(this.forgeClock, rawDt);
          // Industrial Forge showcase framing the rotating model & robotic welding arms
          const swayX = Math.sin(this.forgeClock * 0.34) * 2.1;
          const swayY = Math.cos(this.forgeClock * 0.25) * 0.16;
          this.camera.position.set(swayX, 4.45 + swayY, 11.4);
          this.camera.lookAt(0, 2.55, 0.2);
        } else if (this.lobbyBackdrop === 'bounty' && this.bountyBackdrop) {
          this.bountyClock += rawDt;
          this.bountyBackdrop.update(rawDt, this.bountyClock);
          const swayX = Math.sin(this.bountyClock * 0.24) * 1.3;
          const swayY = Math.cos(this.bountyClock * 0.2) * 0.14;
          this.camera.position.set(-0.6 + swayX, 3.6 + swayY, 10.6);
          this.camera.lookAt(0.2, 2.35, -1.8);
        } else {
          this.animateEnvironment(rawDt);
          // Gentle scenic orbit on title screen
          this.camYawGoal += rawDt * 0.09;
          this.updateBeamsAndParticles(rawDt);
        }
      }
    } else if (!skipVisuals) {
      this.animateEnvironment(rawDt);
      this.updateBeamsAndParticles(rawDt);
    }
  }

  private tick(fromBg = false, forceCatchUp = false) {
    if (this.disposed || this.externalRenderSuspended) return;
    const now = performance.now();
    const isHidden = document.hidden;
    const elapsedSec = Math.max(0.001, (now - this.lastFrameMs) / 1000);
    this.lastFrameMs = now;

    if (isHidden) {
      // Advance simulation in fixed substeps so the game plays at full real-time speed
      // even when the tab is unfocused or timers are heavily throttled.
      const MAX_STEP = 0.05;
      const shouldCatchUp =
        this.phase === 'playing' || this.saviorCutsceneActive || this.detourCutsceneActive;
      if (shouldCatchUp) {
        let remaining = Math.min(5.0, elapsedSec);
        while (remaining > 0.0001) {
          const step = Math.min(MAX_STEP, remaining);
          this.stepSimulation(step, true);
          remaining -= step;
          if (this.phase !== 'playing' && !this.saviorCutsceneActive && !this.detourCutsceneActive) {
            break;
          }
        }
      }
      if (this.saviorCutsceneActive || this.detourCutsceneActive || now - this.lastSnapshotMs > 200) {
        this.emitSnapshot(false);
      }
      if (!fromBg) {
        this.enterBackgroundLoop();
      }
      return;
    }

    if (forceCatchUp && elapsedSec > 0.05) {
      const MAX_STEP = 0.05;
      let remaining = Math.min(5.0, elapsedSec);
      while (remaining > MAX_STEP) {
        this.stepSimulation(MAX_STEP, true);
        remaining -= MAX_STEP;
        if (this.phase !== 'playing' && !this.saviorCutsceneActive && !this.detourCutsceneActive) {
          break;
        }
      }
      this.stepSimulation(Math.min(MAX_STEP, remaining), false);
    } else {
      const rawDt = Math.min(0.05, elapsedSec);
      this.stepSimulation(rawDt, false);
    }

    if (this.saviorCutsceneActive || this.detourCutsceneActive) {
      this.emitSnapshot(false);
    }

    this.renderer.render(this.scene, this.camera);
    this.updateAllShadowInstances();
    this.debugOverlay?.tick();
    this.renderOverlay();

    if (now - this.lastSnapshotMs > 120) {
      this.emitSnapshot(false);
    }

    this.scheduleNextFrame();
  }

  private updateCamera(dt: number) {
    // WASD / Arrow Commander Drone strafing with hover inertia & camera banking
    const maxSpeed = this.camDist * 0.72;
    const sinY = Math.sin(this.camYaw);
    const cosY = Math.cos(this.camYaw);
    let moveX = 0;
    let moveZ = 0;
    if (this.keysPressed.has('KeyW') || this.keysPressed.has('ArrowUp')) moveZ -= 1;
    if (this.keysPressed.has('KeyS') || this.keysPressed.has('ArrowDown')) moveZ += 1;
    if (this.keysPressed.has('KeyA') || this.keysPressed.has('ArrowLeft')) moveX -= 1;
    if (this.keysPressed.has('KeyD') || this.keysPressed.has('ArrowRight')) moveX += 1;
    if (moveX !== 0 || moveZ !== 0) {
      const len = Math.hypot(moveX, moveZ);
      moveX /= len;
      moveZ /= len;
    }

    if (this.isDetour && this.phase === 'playing' && !this.detourCutsceneActive) {
      // Smoothly follow on-foot Commander so WASD moves the Commander instead of panning camera away
      this.camTargetGoal.x = THREE.MathUtils.lerp(this.camTargetGoal.x, THREE.MathUtils.clamp(this.detourCommanderPos.x * 0.55, -20, 20), 1 - Math.exp(-5 * dt));
      this.camTargetGoal.z = THREE.MathUtils.lerp(this.camTargetGoal.z, THREE.MathUtils.clamp(this.detourCommanderPos.z * 0.55, -14, 14), 1 - Math.exp(-5 * dt));
    } else {
      const desiredVx = (moveX * cosY + moveZ * sinY) * maxSpeed;
      const desiredVz = (-moveX * sinY + moveZ * cosY) * maxSpeed;
      const velAlpha = 1 - Math.exp(-7.5 * dt);
      this.camVel.x = THREE.MathUtils.lerp(this.camVel.x, desiredVx, velAlpha);
      this.camVel.z = THREE.MathUtils.lerp(this.camVel.z, desiredVz, velAlpha);

      const minCamX = this.mapId === 'military_base' ? -31 : -26;
      const maxCamX = this.mapId === 'military_base' ? 32 : 26;
      const minCamZ = this.mapId === 'military_base' ? -27 : -18;
      const maxCamZ = this.mapId === 'military_base' ? 23 : 18;
      this.camTargetGoal.x = THREE.MathUtils.clamp(this.camTargetGoal.x + this.camVel.x * dt, minCamX, maxCamX);
      this.camTargetGoal.z = THREE.MathUtils.clamp(this.camTargetGoal.z + this.camVel.z * dt, minCamZ, maxCamZ);
    }

    // Track proximity to the hidden Missing Cave (only when revealed at Wave 11+ or Nightmare Ch1)
    if (this.phase === 'playing' && this.builtMap.missingCave && this.isVoidCaveRevealed()) {
      const cp = this.builtMap.missingCave.position;
      const distCave = Math.hypot(this.camTarget.x - cp.x, this.camTarget.z - cp.z);
      const nearNow = distCave <= 15.5;
      if (nearNow && !this.voidCaveDiscovered) {
        this.voidCaveDiscovered = true;
        this.addFloatingText(cp.x, 6.2, cp.z, 'MISSING CAVE OPENED — CLICK OR PRESS [F]', '#f0abfc', 1.25);
        this.emitSnapshot(true);
      }
      if (nearNow !== this.voidCaveNear) {
        this.voidCaveNear = nearNow;
        this.emitSnapshot(true);
      }
    } else if (this.voidCaveNear) {
      this.voidCaveNear = false;
    }

    // Subtle drone camera banking/tilt during strafing
    const tiltAlpha = 1 - Math.exp(-8 * dt);
    this.camRoll = THREE.MathUtils.lerp(this.camRoll, -moveX * 0.042, tiltAlpha);
    this.camStrafeTilt = THREE.MathUtils.lerp(this.camStrafeTilt, moveZ * 0.022, tiltAlpha);

    const alpha = 1 - Math.exp(-9 * dt);
    this.camTarget.lerp(this.camTargetGoal, alpha);
    this.camYaw = THREE.MathUtils.lerp(this.camYaw, this.camYawGoal, alpha);
    this.camPitch = THREE.MathUtils.lerp(this.camPitch, this.camPitchGoal, alpha);
    this.camDist = THREE.MathUtils.lerp(this.camDist, this.camDistGoal, alpha);
    this.updateCameraTransform(alpha);

    // Update 3D hovering Commander Drone observer model
    const droneGoalX = this.phase === 'playing' && this.selectedBuild && this.hasHoverWorld
      ? this.hoverWorld.x
      : this.camTarget.x;
    const droneGoalZ = this.phase === 'playing' && this.selectedBuild && this.hasHoverWorld
      ? this.hoverWorld.z
      : this.camTarget.z;
    const hoverBob = Math.sin(performance.now() * 0.0028) * 0.35;
    const droneAlpha = 1 - Math.exp(-6.5 * dt);
    const prevX = this.dronePos.x;
    const prevZ = this.dronePos.z;
    this.dronePos.x = THREE.MathUtils.lerp(this.dronePos.x, droneGoalX, droneAlpha);
    this.dronePos.z = THREE.MathUtils.lerp(this.dronePos.z, droneGoalZ, droneAlpha);
    this.dronePos.y = 11.4 + hoverBob;

    this.commanderDrone.rootPivot.position.copy(this.dronePos);
    const dvx = (this.dronePos.x - prevX) / Math.max(0.001, dt);
    const dvz = (this.dronePos.z - prevZ) / Math.max(0.001, dt);
    this.commanderDrone.bodyPivot.rotation.z = THREE.MathUtils.clamp(-dvx * 0.018, -0.25, 0.25);
    this.commanderDrone.bodyPivot.rotation.x = THREE.MathUtils.clamp(dvz * 0.018, -0.25, 0.25);
    for (const r of this.commanderDrone.rotors) r.rotation.y += dt * 22;

    this.commanderDrone.scanRing.position.set(this.dronePos.x, 0.19, this.dronePos.z);
    const scanColor = this.selectedBuild ? (this.ghostValid ? 0x22c55e : 0xef4444) : 0x38bdf8;
    (this.commanderDrone.scanCone.material as THREE.MeshBasicMaterial).color.setHex(scanColor);
    (this.commanderDrone.scanRing.material as THREE.MeshBasicMaterial).color.setHex(scanColor);
    const show3pAvatar = this.phase === 'playing' && this.cameraViewMode === 'third_person' && !this.isDetour;
    this.commanderDrone.scanCone.visible = this.phase === 'playing' && !show3pAvatar;
    this.commanderDrone.scanRing.visible = this.phase === 'playing' && !show3pAvatar;
    this.commanderDrone.rootPivot.visible = this.phase === 'playing' && !show3pAvatar;

    if (this.fieldAvatar) {
      this.fieldAvatar.root.visible = show3pAvatar;
      if (show3pAvatar) {
        const speed = Math.hypot(dvx, dvz);
        this.fieldAvatar.root.position.set(this.camTarget.x, 0, this.camTarget.z);
        if (speed > 0.35) {
          const targetYaw = Math.atan2(dvx, dvz);
          let diff = targetYaw - this.fieldAvatarYaw;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          this.fieldAvatarYaw += diff * Math.min(1, dt * 10);
          this.fieldAvatarWalk += dt * Math.min(14, speed * 1.4);
          const swing = Math.sin(this.fieldAvatarWalk) * 0.55;
          this.fieldAvatar.leftLeg.rotation.x = swing;
          this.fieldAvatar.rightLeg.rotation.x = -swing;
          this.fieldAvatar.leftArm.rotation.x = -swing * 0.7;
          this.fieldAvatar.rightArm.rotation.x = swing * 0.7;
          this.fieldAvatar.root.position.y = Math.abs(Math.sin(this.fieldAvatarWalk)) * 0.08;
        } else {
          this.fieldAvatar.leftLeg.rotation.x = THREE.MathUtils.damp(this.fieldAvatar.leftLeg.rotation.x, 0, 10, dt);
          this.fieldAvatar.rightLeg.rotation.x = THREE.MathUtils.damp(this.fieldAvatar.rightLeg.rotation.x, 0, 10, dt);
          this.fieldAvatar.leftArm.rotation.x = THREE.MathUtils.damp(this.fieldAvatar.leftArm.rotation.x, 0, 10, dt);
          this.fieldAvatar.rightArm.rotation.x = THREE.MathUtils.damp(this.fieldAvatar.rightArm.rotation.x, 0, 10, dt);
          this.fieldAvatar.root.position.y = THREE.MathUtils.damp(this.fieldAvatar.root.position.y, 0, 10, dt);
        }
        this.fieldAvatar.root.rotation.y = this.fieldAvatarYaw;
      }
    }
  }

  private updateCameraTransform(_alpha: number) {
    const horiz = Math.cos(this.camPitch) * this.camDist;
    const y = Math.sin(this.camPitch) * this.camDist;
    const shakeScale = this.effectsQuality === 'low' ? 0 : this.camShake;
    const shakeX = shakeScale > 0 ? (Math.random() - 0.5) * shakeScale * 0.9 : 0;
    const shakeY = shakeScale > 0 ? (Math.random() - 0.5) * shakeScale * 0.65 : 0;
    const lookY = this.phase === 'playing' && this.cameraViewMode === 'third_person' && !this.isDetour ? 2.15 : 0;
    this.camera.position.set(
      this.camTarget.x + Math.sin(this.camYaw) * horiz + shakeX,
      this.camTarget.y + lookY + y + shakeY,
      this.camTarget.z + Math.cos(this.camYaw) * horiz
    );
    this.camera.lookAt(this.camTarget.x, this.camTarget.y + lookY, this.camTarget.z);
    // Apply subtle Commander Drone strafe roll/tilt
    if (this.phase === 'playing') {
      this.camera.rotateZ(this.camRoll);
      this.camera.rotateX(this.camStrafeTilt);
    }
  }

  private animateEnvironment(dt: number) {
    if (this.campaignFx) this.campaignFx.update(dt, this.camTarget);
    this.builtMap.animateAmbient(dt);
    const t = performance.now() * 0.001;
    // Scroll river water texture smoothly with gentle cross-current sway
    this.textures.water.offset.x += dt * 0.09;
    this.textures.water.offset.y = Math.sin(t * 0.6) * 0.035;

    // Gentle animated sine-wave water ripples on River Crossing segments
    for (const water of this.builtMap.waterMeshes) {
      const base = water.userData.basePositions as Float32Array | undefined;
      if (!base) continue;
      const phase = (water.userData.phaseOffset as number) ?? 0;
      const pos = water.geometry.attributes.position as THREE.BufferAttribute;
      const arr = pos.array as Float32Array;
      for (let i = 0; i < arr.length; i += 3) {
        const bx = base[i];
        const bz = base[i + 2];
        arr[i + 1] = Math.sin(bx * 0.45 + t * 2.1 + phase) * 0.022 + Math.cos(bz * 0.9 - t * 1.6) * 0.014;
      }
      pos.needsUpdate = true;
    }

    // Subtle shoreline foam breathing pulse
    this.builtMap.group.traverse((obj) => {
      if (obj.userData?.isFoam) {
        const baseZ = obj.userData.baseZ as number;
        const p = obj.userData.phase as number;
        obj.position.z = baseZ + Math.sin(t * 1.8 + p) * 0.06;
      }
    });

    for (const r of this.builtMap.radarDishes) {
      r.rotation.y += dt * 1.15;
    }

    // Update Detour crashed shipping vessel lights & fire glow based on repair progress
    if (this.builtMap.detourShip) {
      const ship = this.builtMap.detourShip;
      const ratio = this.isDetour ? this.detourRepairStage / this.detourMaxRepairStages : 0;
      const pulse = 0.55 + Math.sin(t * (ratio >= 1 ? 3.2 : 5.5)) * 0.45;
      ship.beaconMat.color.setHex(ratio >= 1 ? 0x34d399 : ratio >= 0.5 ? 0xfbbf24 : 0xef4444);
      ship.beaconMat.emissive.setHex(ratio >= 1 ? 0x10b981 : ratio >= 0.5 ? 0xf59e0b : 0xef4444);
      ship.beaconMat.emissiveIntensity = 0.8 + pulse * 0.9;
      ship.thrusterMat.color.setHex(ratio >= 1 ? 0x38bdf8 : ratio >= 0.5 ? 0xfbbf24 : 0xf97316);
      ship.thrusterMat.emissive.setHex(ratio >= 1 ? 0x0ea5e9 : ratio >= 0.5 ? 0xd97706 : 0xea580c);
      ship.thrusterMat.emissiveIntensity = 0.45 + ratio * 1.6 + pulse * 0.25;
      ship.hullLightMat.emissive.setHex(ratio >= 1 ? 0x34d399 : 0xf59e0b);
      (ship.shieldRing.material as THREE.MeshBasicMaterial).opacity = ratio >= 1 ? 0.55 + pulse * 0.25 : ratio * 0.2;
      ship.fireGlows.forEach((m, idx) => {
        const fm = m.material as THREE.MeshBasicMaterial;
        fm.opacity = Math.max(0, (1 - ratio) * (0.45 + Math.sin(t * 7 + idx) * 0.25));
        m.scale.setScalar(Math.max(0.1, (1 - ratio * 0.85) * (0.9 + Math.sin(t * 9 + idx * 1.7) * 0.18)));
      });
    }

    if (this.builtMap.missingCave) {
      const mc = this.builtMap.missingCave;
      const revealed = this.isVoidCaveRevealed();
      mc.portalRing.visible = revealed;
      mc.hitMesh.visible = revealed;
      if (!revealed) {
        mc.riftBeam.visible = false;
      } else {
        mc.portalRing.rotation.z += dt * (this.voidCaveActivated ? 2.4 : 0.7);
        const pulse = this.voidCaveActivated ? 2.6 + Math.sin(t * 6.5) * 0.8 : 0.9 + Math.sin(t * 2.8) * 0.45;
        mc.glowMat.emissiveIntensity = pulse;
        if (this.voidCaveActivated) {
          mc.riftBeam.rotation.y += dt * 1.2;
        }
      }
    }
  }

  private awardWaveRewards(waveNum: number, isVictory: boolean) {
    if (this.isSandbox) return;
    // Rebalanced Tower Shop Economy: Easy ~210 CR, Intermediate ~436 CR, Elite ~850 CR, Expert ~1,420 CR
    const modMult = this.getModifierRewardMult();
    const waveCreds = Math.round(
      (this.difficulty === 'nightmare'
        ? 32
        : this.difficulty === 'expert'
        ? 22
        : this.difficulty === 'elite'
        ? 15
        : this.difficulty === 'intermediate'
        ? 9
        : 5) * modMult
    );
    const waveXp = Math.round(
      (this.difficulty === 'nightmare'
        ? 130
        : this.difficulty === 'expert'
        ? 95
        : this.difficulty === 'elite'
        ? 70
        : this.difficulty === 'intermediate'
        ? 50
        : 30) * modMult
    );
    this.profile.credits += waveCreds;
    this.profile.xp += waveXp;
    this.profile.stats.wavesCleared += 1;
    this.recordDailyMission('waves', 1);
    this.matchCreditsEarned += waveCreds;
    this.matchXpEarned += waveXp;
    if (isVictory) {
      const vicCreds = Math.round(
        (this.difficulty === 'nightmare'
          ? 1100
          : this.difficulty === 'expert'
          ? 650
          : this.difficulty === 'elite'
          ? 400
          : this.difficulty === 'intermediate'
          ? 220
          : 120) * modMult
      );
      const vicXp = Math.round(
        (this.difficulty === 'nightmare'
          ? 1400
          : this.difficulty === 'expert'
          ? 900
          : this.difficulty === 'elite'
          ? 600
          : this.difficulty === 'intermediate'
          ? 360
          : 200) * modMult
      );
      this.profile.credits += vicCreds;
      this.profile.xp += vicXp;
      this.profile.stats.victories += 1;
      this.recordDailyMission('victories', 1);
      if (
        this.difficulty === 'intermediate' ||
        this.difficulty === 'elite' ||
        this.difficulty === 'expert' ||
        this.difficulty === 'nightmare'
      ) {
        this.profile.stats.intermediateVictories += 1;
      }
      if (this.difficulty === 'elite') {
        this.profile.stats.eliteVictories += 1;
      } else if (this.difficulty === 'expert' || this.difficulty === 'nightmare') {
        this.profile.stats.expertVictories += 1;
      }
      this.matchCreditsEarned += vicCreds;
      this.matchXpEarned += vicXp;
    }
    if (!this.isSandbox) {
      if (!this.profile.mapRecords) this.profile.mapRecords = {};
      if (!this.profile.mapRecords[this.mapId]) this.profile.mapRecords[this.mapId] = {};
      const prevRec = this.profile.mapRecords[this.mapId]![this.difficulty] ?? { wins: 0, bestWave: 0 };
      this.profile.mapRecords[this.mapId]![this.difficulty] = {
        wins: prevRec.wins + (isVictory ? 1 : 0),
        bestWave: Math.max(prevRec.bestWave, this.wave),
      };
    }
    this.persistProfile();
    this.addFloatingText(0, 8.8, 0, `+${waveCreds} CR · +${waveXp} XP`, '#38bdf8', 1.0);
  }

  private updateConvoyEscort(dt: number) {
    if (!this.convoyEscortActive) return;
    const rig = this.builtMap.convoyRig;
    const stops = rig ? rig.checkpointXs : [-18, -9, 0, 9, 18];
    const activeStops =
      this.convoyTotalCheckpoints === 3
        ? [stops[0], stops[2], stops[4]]
        : this.convoyTotalCheckpoints === 4
        ? [stops[0], stops[1], stops[3], stops[4]]
        : stops;

    if (this.convoyState === 'driving') {
      const targetX =
        this.convoyCheckpointIdx < activeStops.length
          ? activeStops[this.convoyCheckpointIdx]
          : 30;
      const driveSpeed = 3.2;
      if (this.convoyX < targetX) {
        this.convoyX = Math.min(targetX, this.convoyX + driveSpeed * dt);
      } else {
        if (this.convoyCheckpointIdx < activeStops.length) {
          this.convoyState = 'repairing';
          this.convoyRepairTimer = this.convoyRepairDuration;
          this.addFloatingText(
            this.convoyX,
            4.5,
            0,
            `CHECKPOINT ${this.convoyCheckpointIdx + 1}/${this.convoyTotalCheckpoints} · HOLD & REPAIR`,
            '#fbbf24',
            1.45
          );
          // Immediately trigger a hostile wave pressure if idle
          if (!this.waveActive && this.wave < this.getActiveWaves().length) {
            this.sendNextWave();
          }
        } else {
          this.convoyState = 'cleared';
          this.addFloatingText(this.convoyX, 4.8, 0, 'CONVOY CLEARED GOLDEN GATE!', '#38bdf8', 1.6);
          this.triggerVictoryCelebration();
        }
      }
    } else if (this.convoyState === 'repairing') {
      this.convoyRepairTimer = Math.max(0, this.convoyRepairTimer - dt);
      if (this.convoyRepairTimer <= 0) {
        this.convoyCheckpointIdx += 1;
        this.convoyState = 'driving';
        this.addFloatingText(
          this.convoyX,
          4.5,
          0,
          this.convoyCheckpointIdx < this.convoyTotalCheckpoints
            ? 'REPAIRS COMPLETE · CONVOY ADVANCING'
            : 'FINAL CHECKPOINT CLEARED · ROLLING OUT!',
          '#4ade80',
          1.45
        );
      }
    }

    if (rig) {
      const barIdx =
        this.convoyTotalCheckpoints === 3
          ? this.convoyCheckpointIdx === 0
            ? 0
            : this.convoyCheckpointIdx === 1
            ? 2
            : this.convoyCheckpointIdx === 2
            ? 4
            : 5
          : this.convoyCheckpointIdx;
      rig.update(
        this.convoyX,
        barIdx,
        stops.length,
        this.convoyState === 'repairing',
        this.convoyState === 'cleared',
        dt,
        this.simTime
      );
    }
  }

  private updateWaveSpawner(dt: number) {
    const waves = this.getActiveWaves();
    if (!this.waveActive) {
      if (this.wave >= waves.length) {
        if (this.enemies.length === 0) {
          this.triggerVictoryCelebration();
          if (!this.isSandbox) this.persistProfile();
          this.emitSnapshot(true);
        }
        return;
      }
      if (this.autoSkip) {
        this.sendNextWave();
        return;
      }
      if (this.autoWave && !this.isSandbox) {
        this.waveCountdown -= dt;
        if (this.waveCountdown <= 0) {
          this.sendNextWave();
        }
      }
      return;
    }

    this.waveClock += dt;
    if (this.skipCooldown > 0) {
      this.skipCooldown = Math.max(0, this.skipCooldown - dt);
    }
    if (this.autoSkip && this.skipCooldown <= 0 && this.wave < waves.length) {
      this.skipWave();
    }

    while (this.spawnQueue.length > 0 && this.spawnQueue[0].spawnAt <= this.waveClock) {
      const entry = this.spawnQueue.shift()!;
      this.spawnEnemy(entry.type, entry.hpMult, entry.forcedLat);
    }

    if (this.spawnQueue.length === 0 && this.enemies.length === 0) {
      const finished = waves[this.wave - 1];
      const waveCash = Math.round(finished.bonus * (this.getEffectiveModifiers()?.waveCashMult ?? 1));
      this.cash += waveCash;
      this.addFloatingText(0, 4.5, 0, `Wave ${this.wave} Cleared · +$${waveCash}`, '#4ade80', 1.25);

      // Supply Truck end-of-wave Supply Cash Drops (50% support economy scaling)
      for (const tw of this.towers) {
        if (tw.type !== 'supply_truck' || tw.hp <= 0) continue;
        const st = getSupplyTruckStats(tw.topTier, tw.bottomTier, !!tw.tier6);
        if (st.supplyCashPerWave > 0) {
          const scaledCash = Math.floor(st.supplyCashPerWave * 0.5);
          this.cash += scaledCash;
          this.addFloatingText(tw.x, tw.y + 3.8, tw.z, `SUPPLY +$${scaledCash}`, '#34d399', 1.0);
        }
      }

      // Supply Line end-of-wave Cargo Plane Airdrop & crate drop
      for (const tw of this.towers) {
        if (tw.type !== 'supply_line' || tw.hp <= 0) continue;
        const sl = getSupplyLineStats(tw.topTier);
        this.spawnSupplyLineDrop(tw, sl);
      }

      // Void Syphoner end-of-wave Cash Gain & Base Overheal (active from Wave 1!)
      for (const tw of this.towers) {
        if (tw.type !== 'void_miner' || tw.hp <= 0) continue;
        const vs = getVoidMinerStats(tw.topTier, 0);
        const vmIncomeMult = getMasteryIncomeMult(this.profile, 'void_miner');
        const roundCash = Math.round(vs.cashPerRound * vmIncomeMult);
        const overhealAmt = vs.healPerRound;
        tw.voidEssence = 0;

        this.cash += roundCash;
        this.baseOverheal += overhealAmt;
        tw.voidBaseHpAdded = (tw.voidBaseHpAdded ?? 0) + overhealAmt;
        this.addFloatingText(
          tw.x,
          tw.y + 4.3,
          tw.z,
          `SYPHON +$${roundCash.toLocaleString()} · +${overhealAmt} OVERHEAL`,
          '#e879f9',
          1.15
        );
      }

      // Bonus cash earned for holding unused Commander Airstrike charges
      if (this.airstrikeCharges > 0) {
        const holdBonus = this.airstrikeCharges * this.airstrikeUnusedBonus;
        this.cash += holdBonus;
        this.airstrikeBonusEarned += holdBonus;
        this.addFloatingText(0, 6.2, 0, `+$${holdBonus} Airstrike Reserve (${this.airstrikeCharges}x)`, '#fbbf24', 1.05);
      }

      // Recharge +1 Airstrike charge every 5 waves cleared (stacks when unused!)
      if (this.wave % this.airstrikeRechargeWaves === 0 && this.wave < waves.length) {
        this.airstrikeCharges += 1;
        this.addFloatingText(0, 7.6, 0, `AIRSTRIKE READY (+1 Charge)`, '#fb923c', 1.2);
        this.audio.playUpgrade();
      }

      const isVictory = this.wave >= waves.length;
      if (this.isDetour && isVictory && this.detourRepairStage < this.detourMaxRepairStages) {
        this.detourAwaitingLaunch = true;
        this.waveActive = false;
        this.skipCooldown = 0;
        this.addFloatingText(0, 7.6, 0, 'BOSS DEFEATED! REPAIR SHIP TO 100% TO ESCAPE!', '#38bdf8', 1.35);
        this.emitSnapshot(true);
        return;
      }
      this.awardWaveRewards(this.wave, isVictory);

      this.waveActive = false;
      this.skipCooldown = 0;
      this.waveCountdown = 3.0;
      if (isVictory) {
        this.triggerVictoryCelebration();
      }
      this.emitSnapshot(true);
    }
  }

  private triggerVictoryCelebration(skipCutscene = false) {
    if (this.phase === 'victory') return;
    if (this.voidCaveActivated && !skipCutscene && !this.saviorCutsceneActive) {
      this.startSaviorCutscene();
      return;
    }
    this.phase = 'victory';
    // Track Mod Bay match wins for unlock milestones
    if (!this.isSandbox) {
      const usedStarbreaker = this.towers.some((t) => t.type === 'starbreaker') || this.profile.equippedTowers.includes('starbreaker');
      const usedCobalt9 = this.towers.some((t) => t.type === 'cobalt_9') || this.profile.equippedTowers.includes('cobalt_9');
      const usedVanguard = this.towers.some((t) => t.type === 'vanguard_mech') || this.profile.equippedTowers.includes('vanguard_mech');
      const usedShotgunner = this.towers.some((t) => t.type === 'shotgunner') || this.profile.equippedTowers.includes('shotgunner');
      if (usedStarbreaker) this.profile.starbreakerWins = (this.profile.starbreakerWins ?? 0) + 1;
      if (usedCobalt9) this.profile.cobalt9Wins = (this.profile.cobalt9Wins ?? 0) + 1;
      if (usedVanguard) this.profile.vanguardMechWins = (this.profile.vanguardMechWins ?? 0) + 1;
      if (usedShotgunner) this.profile.shotgunnerWins = (this.profile.shotgunnerWins ?? 0) + 1;
      if (usedStarbreaker || usedCobalt9 || usedVanguard || usedShotgunner) this.persistProfile();
    }
    this.handleCampaignVictory();
    this.camShake = 0.9;
    this.fireworkSpawnTimer = 0.35;
    this.audio.playVictoryFanfare();
    for (let i = 0; i < 3; i++) {
      this.spawnFireworkRocket();
    }
    if (this.isProjectMire) {
      this.profile.credits += 750;
      this.matchCreditsEarned += 750;
      const usedSniper = this.mireUsedSniper;
      const soloSniperBadge = usedSniper && this.mireOnlySniper;
      this.profile.materials.mutagen_core = (this.profile.materials.mutagen_core ?? 0) + 1;
      if (!this.profile.unlockedTier6.includes('recon_sniper')) {
        this.profile.unlockedTier6.push('recon_sniper');
      }
      const marksmanNewlyUnlocked = !this.profile.unlockedTowers.includes('marksman');
      if (marksmanNewlyUnlocked) {
        this.profile.unlockedTowers.push('marksman');
      }
      if (soloSniperBadge) {
        this.mireBadgeAwarded = true;
        if (!this.profile.earnedBadges.includes(MIRE_PURIST_BADGE_ID)) {
          this.profile.earnedBadges.push(MIRE_PURIST_BADGE_ID);
        }
      }
      this.persistProfile();
      this.addFloatingText(
        0,
        9.6,
        0,
        soloSniperBadge
          ? 'HIDDEN BADGE: MIRE PURIST · MARKSMAN UNLOCKED · +750 CR'
          : marksmanNewlyUnlocked
          ? 'PROJECT MIRE CLEARED · MARKSMAN TOWER UNLOCKED · +750 CR'
          : 'PROJECT MIRE CLEARED · +1 MUTAGEN CORE · +750 CR',
        soloSniperBadge ? '#fbbf24' : '#34d399',
        1.3
      );
    } else if (this.activeChallenge) {
      const ch = this.activeChallenge;
      const firstTime = !this.profile.completedChallenges.includes(ch.id);
      if (firstTime) {
        this.profile.completedChallenges.push(ch.id);
        this.profile.credits += ch.rewardCredits;
        this.matchCreditsEarned += ch.rewardCredits;
      }
      if (!this.profile.unlockedTier6.includes(ch.unlocksTower)) {
        this.profile.unlockedTier6.push(ch.unlocksTower);
      }
      if (!this.profile.unlockedModifiers.includes(ch.id)) {
        this.profile.unlockedModifiers.push(ch.id);
      }
      this.persistProfile();
      this.addFloatingText(
        0,
        9.4,
        0,
        `TIER 6 & MODIFIER UNLOCKED: ${TOWER_CONFIGS[ch.unlocksTower].name}${firstTime ? ` · +${ch.rewardCredits} CR` : ''}`,
        '#fde047',
        1.25
      );
    } else if (this.activeNightmareChapter) {
      const nm = this.activeNightmareChapter;
      const cleared = this.profile.completedNightmareChapters ?? [];
      const firstTime = !cleared.includes(nm.chapter);
      if (firstTime) {
        this.profile.completedNightmareChapters = [...cleared, nm.chapter].sort((a, b) => a - b);
      }
      const reward = firstTime ? nm.rewardCredits : Math.round(nm.rewardCredits * 0.4);
      this.profile.credits += reward;
      this.matchCreditsEarned += reward;
      if (nm.unlocksHarvester) {
        if (!this.profile.unlockedTowers.includes('harvester')) {
          this.profile.unlockedTowers.push('harvester');
          this.nightmareHarvesterUnlockedNow = true;
        }
        if (!this.profile.earnedBadges.includes(NIGHTMARE_CONQUEROR_BADGE_ID)) {
          this.profile.earnedBadges.push(NIGHTMARE_CONQUEROR_BADGE_ID);
        }
      }
      this.persistProfile();
      this.addFloatingText(
        0,
        9.6,
        0,
        nm.unlocksHarvester
          ? `NIGHTMARE COMPLETE · HARVESTER UNLOCKED! +${reward} CR`
          : `NIGHTMARE CH. ${nm.roman} CLEARED! CH. ${nm.chapter + 1} UNLOCKED · +${reward} CR`,
        nm.unlocksHarvester ? '#f43f5e' : '#fb7185',
        1.35
      );
    } else if (this.isDetour) {
      if (this.detourEnding === 'good') {
        this.profile.credits += 1200;
        this.matchCreditsEarned += 1200;
        if (!this.profile.unlockedTowers.includes('meltdown')) {
          this.profile.unlockedTowers.push('meltdown');
        }
        this.detourMeltdownUnlocked = true;
        if (!this.profile.earnedBadges.includes(DETOUR_CLEAN_ESCAPE_BADGE_ID)) {
          this.profile.earnedBadges.push(DETOUR_CLEAN_ESCAPE_BADGE_ID);
        }
        if (!this.profile.earnedBadges.includes(DETOUR_SURVIVOR_BADGE_ID)) {
          this.profile.earnedBadges.push(DETOUR_SURVIVOR_BADGE_ID);
        }
        this.persistProfile();
        this.addFloatingText(0, 9.6, 0, 'CLEAN ESCAPE · MELTDOWN UNLOCKED! +1,200 CR', '#34d399', 1.45);
      } else {
        // Bad Ending: Dragged Down — grants ONLY the badge, does NOT unlock Meltdown
        this.detourMeltdownUnlocked = false;
        if (!this.profile.earnedBadges.includes(DETOUR_DRAGGED_DOWN_BADGE_ID)) {
          this.profile.earnedBadges.push(DETOUR_DRAGGED_DOWN_BADGE_ID);
        }
        this.persistProfile();
        this.addFloatingText(0, 9.6, 0, 'DRAGGED DOWN · BADGE EARNED (TARGET WINGS FOR MELTDOWN)', '#fb923c', 1.35);
      }
    } else if (this.isHarborLeviathan) {
      this.profile.credits += 1200;
      this.matchCreditsEarned += 1200;
      if (!this.profile.unlockedTowers.includes('leviathan')) {
        this.profile.unlockedTowers.push('leviathan');
        if (this.profile.equippedTowers.length < MAX_EQUIPPED_TOWERS) {
          this.profile.equippedTowers.push('leviathan');
        }
      }
      if (!this.profile.earnedBadges.includes(HARBOR_LEVIATHAN_BADGE_ID)) {
        this.profile.earnedBadges.push(HARBOR_LEVIATHAN_BADGE_ID);
      }
      this.persistProfile();
      this.addFloatingText(0, 9.6, 0, 'LEVIATHAN UNLOCKED! +1200 CR', '#38bdf8', 1.35);
    } else if (
      this.mapId === 'scrapyard_yard' &&
      (this.difficulty === 'elite' || this.difficulty === 'expert' || this.difficulty === 'nightmare') &&
      !this.isSandbox
    ) {
      if (!this.profile.unlockedTowers.includes('scrapyard')) {
        this.profile.unlockedTowers.push('scrapyard');
        if (this.profile.equippedTowers.length < MAX_EQUIPPED_TOWERS) {
          this.profile.equippedTowers.push('scrapyard');
        }
        this.addFloatingText(0, 9.6, 0, 'SCRAPYARD UNLOCKED!', '#fbbf24', 1.35);
      }
      if (!this.profile.earnedBadges.includes(SCRAPYARD_ELITE_BADGE_ID)) {
        this.profile.earnedBadges.push(SCRAPYARD_ELITE_BADGE_ID);
      }
      this.persistProfile();
    }
  }

  private spawnFireworkRocket() {
    const palette = [0xfbbf24, 0x38bdf8, 0xf43f5e, 0x34d399, 0xa855f7, 0xf97316, 0xfef08a];
    const color = palette[Math.floor(Math.random() * palette.length)];
    const mesh = new THREE.Mesh(
      this.particleGeo,
      new THREE.MeshBasicMaterial({ color })
    );
    const x = (Math.random() - 0.5) * 34;
    const z = (Math.random() - 0.5) * 24;
    const y = 1.2;
    mesh.scale.setScalar(1.35);
    mesh.position.set(x, y, z);
    this.scene.add(mesh);
    this.fireworks.push({
      mesh,
      x,
      y,
      z,
      vx: (Math.random() - 0.5) * 2.5,
      vy: 15 + Math.random() * 6,
      vz: (Math.random() - 0.5) * 2.5,
      fuse: 0.72 + Math.random() * 0.42,
      color,
      trailTimer: 0,
    });
  }

  private updateVictoryFireworks(dt: number) {
    this.fireworkSpawnTimer -= dt;
    if (this.fireworkSpawnTimer <= 0 && this.fireworks.length < 7) {
      this.spawnFireworkRocket();
      if (Math.random() < 0.45) this.spawnFireworkRocket();
      this.fireworkSpawnTimer = 0.55 + Math.random() * 0.45;
    }

    for (let i = this.fireworks.length - 1; i >= 0; i--) {
      const fw = this.fireworks[i];
      fw.fuse -= dt;
      fw.x += fw.vx * dt;
      fw.y += fw.vy * dt;
      fw.z += fw.vz * dt;
      fw.vy -= 3.2 * dt;
      fw.mesh.position.set(fw.x, fw.y, fw.z);

      fw.trailTimer -= dt;
      if (fw.trailTimer <= 0 && this.particles.length < 320) {
        fw.trailTimer = 0.045;
        const spark = new THREE.Mesh(this.particleGeo, new THREE.MeshBasicMaterial({ color: 0xfef3c7 }));
        spark.position.set(fw.x, fw.y, fw.z);
        this.scene.add(spark);
        this.particles.push({
          mesh: spark,
          vx: (Math.random() - 0.5) * 0.8,
          vy: -1.2 - Math.random() * 1.2,
          vz: (Math.random() - 0.5) * 0.8,
          gravity: 1.5,
          life: 0,
          maxLife: 0.34,
          startScale: 0.5,
          endScale: 0.05,
        });
      }

      if (fw.fuse <= 0) {
        // Spherical celebratory burst + subtle screen shake & crackle
        this.camShake = Math.max(this.camShake, 0.32);
        this.audio.playFireworkBurst();
        const burstMat = new THREE.MeshBasicMaterial({ color: fw.color });
        const coreMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
        const count = this.particles.length < 280 ? 28 : 16;
        for (let k = 0; k < count; k++) {
          const theta = Math.random() * Math.PI * 2;
          const phi = Math.acos(2 * Math.random() - 1);
          const spd = 5.5 + Math.random() * 6.5;
          const mesh = new THREE.Mesh(this.particleGeo, k % 5 === 0 ? coreMat : burstMat);
          mesh.position.set(fw.x, fw.y, fw.z);
          this.scene.add(mesh);
          this.particles.push({
            mesh,
            vx: Math.sin(phi) * Math.cos(theta) * spd,
            vy: Math.cos(phi) * spd,
            vz: Math.sin(phi) * Math.sin(theta) * spd,
            gravity: 3.4,
            life: 0,
            maxLife: 0.78 + Math.random() * 0.55,
            startScale: k % 5 === 0 ? 1.15 : 0.95,
            endScale: 0.06,
          });
        }
        this.scene.remove(fw.mesh);
        (fw.mesh.material as THREE.Material).dispose();
        this.fireworks.splice(i, 1);
      }
    }
  }

  private updateAirstrikes(dt: number) {
    for (let i = this.airstrikes.length - 1; i >= 0; i--) {
      const run = this.airstrikes[i];
      run.elapsed += dt;
      const t = run.elapsed / run.duration;
      const along = THREE.MathUtils.lerp(-48, 56, t);
      run.jet.position.set(
        run.centerX + run.dirX * along,
        12.5 + Math.sin(t * Math.PI) * 0.6,
        run.centerZ + run.dirZ * along
      );

      for (const b of run.bombs) {
        if (!b.dropped && run.elapsed >= b.dropAt) {
          b.dropped = true;
          const mesh = new THREE.Mesh(
            new THREE.CylinderGeometry(0.18, 0.24, 0.9, 6),
            new THREE.MeshStandardMaterial({ color: 0x1e293b, emissive: 0xf97316, emissiveIntensity: 0.45 })
          );
          mesh.position.set(b.x, b.fallY, b.z);
          this.scene.add(mesh);
          b.mesh = mesh;
        }
        if (b.dropped && !b.detonated) {
          b.fallY -= dt * 36;
          if (b.mesh) {
            b.mesh.position.y = Math.max(0.2, b.fallY);
            b.mesh.rotation.x += dt * 4.5;
          }
          if (b.fallY <= 0.35) {
            b.detonated = true;
            if (b.mesh) {
              this.scene.remove(b.mesh);
              b.mesh.geometry.dispose();
              (b.mesh.material as THREE.Material).dispose();
              b.mesh = undefined;
            }
            this.audio.playExplosion();
            this.camShake = Math.min(1.35, this.camShake + 0.55);
            this.spawnBurstParticles(b.x, 0.6, b.z, 0xf97316, 14, 7.2);
            this.spawnBurstParticles(b.x, 0.9, b.z, 0xfde047, 7, 5.2);
            this.spawnEmpWave(b.x, 0.28, b.z, 5.6, 0xf97316, true);
            for (const e of this.enemies) {
              if (e.hp <= 0) continue;
              const d = Math.hypot(e.x - b.x, e.z - b.z);
              if (d <= 5.4) {
                const dmg = applyBlastFalloff(290, d);
                this.damageEnemy(e, dmg, -1, '#fb923c', false, 'airstrike', false, 'blast');
              }
            }
          }
        }
      }

      if (run.elapsed >= run.duration && run.bombs.every((b) => b.detonated)) {
        this.scene.remove(run.jet);
        disposeObject3D(run.jet);
        this.airstrikes.splice(i, 1);
      }
    }
  }

  private updateTowers(dt: number) {
    for (const t of this.towers) {
      t.flashTimer = Math.max(0, t.flashTimer - dt);
      t.recoil = THREE.MathUtils.damp(t.recoil, 0, 12.5, dt);
      if (t.recoil < 0.004) t.recoil = 0;
      if ((t.orbitalLaserCooldown ?? 0) > 0) t.orbitalLaserCooldown = Math.max(0, (t.orbitalLaserCooldown ?? 0) - dt);
      if ((t.droneSwarmCooldown ?? 0) > 0) t.droneSwarmCooldown = Math.max(0, (t.droneSwarmCooldown ?? 0) - dt);
      if ((t.vtolCooldown ?? 0) > 0 && !this.vtolActive) t.vtolCooldown = Math.max(0, (t.vtolCooldown ?? 0) - dt);
      if (t.type === 'jtac' && (t.strikeTimer ?? 0) > 0) t.strikeTimer = Math.max(0, (t.strikeTimer ?? 0) - dt);

      if (t.stunTimer > 0) {
        t.stunTimer = Math.max(0, t.stunTimer - dt);
        if (t.type === 'gunboat' && t.gunboatRig) {
          t.bobPhase += dt * 1.85;
          t.gunboatRig.hullPivot.rotation.x = Math.sin(t.bobPhase) * 0.045;
          t.gunboatRig.hullPivot.rotation.z = Math.cos(t.bobPhase * 0.8) * 0.055;
          t.gunboatRig.flameCone.visible = false;
          t.gunboatRig.muzzleFlash.visible = false;
        } else if (t.type === 'ranger' && t.rangerRig) {
          t.rangerRig.muzzleFlash.visible = false;
          t.rangerRig.weaponPivot.rotation.set(Math.PI / 2 + 0.35, 0, 0.22);
        } else if (t.type === 'recon_sniper' && t.sniperRig) {
          t.sniperRig.muzzleFlash.visible = false;
          t.sniperRig.weaponPivot.rotation.set(Math.PI / 2 - 0.01, 0, 0.34);
        } else if (t.type === 'engineer' && t.engineerRig) {
          t.engineerRig.muzzleFlash.visible = false;
          const isSmg = t.topTier >= 3;
          t.engineerRig.weaponPivot.rotation.set(Math.PI / 2 + (isSmg ? 0.35 : 0.42), 0, isSmg ? 0.22 : 0);
        } else if (t.type === 'mortar' && t.mortarRig) {
          t.mortarRig.muzzleFlash.visible = false;
        } else if (t.type === 'aa_gunner' && t.aaRig) {
          t.aaRig.muzzleFlash.visible = false;
        } else if (t.type === 'gunslinger' && t.gunslingerRig) {
          t.gunslingerRig.muzzleFlash.visible = false;
          if (t.gunslingerRig.leftMuzzleFlash) t.gunslingerRig.leftMuzzleFlash.visible = false;
        } else if (t.type === 'assassin' && t.assassinRig) {
          t.assassinRig.muzzleFlash.visible = false;
          if (t.assassinApprenticeRig) t.assassinApprenticeRig.muzzleFlash.visible = false;
        } else if (t.type === 'jtac' && t.jtacRig) {
          t.jtacRig.muzzleFlash.visible = false;
        } else if (t.type === 'supply_truck' && t.supplyTruckRig) {
          t.supplyTruckRig.muzzleFlash.visible = false;
        } else if (t.type === 'leviathan') {
          this.hideLeviathanBeams(t);
        }
        if (t.type !== 'hideout' && t.type !== 'vanguard_assault_squad' && t.type !== 'assassin' && t.type !== 'strike_team' && t.type !== 'droid_station' && t.type !== 'scrapyard') continue;
      }

      if ((t.killImmuneBufferTimer ?? 0) > 0) {
        t.killImmuneBufferTimer = Math.max(0, (t.killImmuneBufferTimer ?? 0) - dt);
      }

      // Apply Supply Truck Fire Rate Aura (Mobile Fortress / Tier 6) universally
      if (t.type !== 'supply_truck' && t.cooldown > 0) {
        const sAura = this.getSupplyTruckAura(t.x, t.z);
        if (sAura.fireRateBonus > 0) {
          t.cooldown = Math.max(0, t.cooldown - dt * sAura.fireRateBonus);
        }
      }

      // Complementary tower synergies (e.g. Engineer + Supply Truck in range)
      if (t.cooldown > 0) {
        const synergyBonus = this.getSynergyBonus(t.type, t.x, t.z, 'fireRate');
        if (synergyBonus > 0) {
          t.cooldown = Math.max(0, t.cooldown - dt * synergyBonus);
        }
      }

      // Ground towers & spawners are submerged & offline once Wave 18 floods the sector (Supply Trucks float as dry land decks!)
      if (this.isTowerSubmerged(t)) {
        if (t.sniperRig) t.sniperRig.muzzleFlash.visible = false;
        if (t.cobaltRig) t.cobaltRig.muzzleFlash.visible = false;
        this.hideLeviathanBeams(t);
        continue;
      }

      if (this.roleUpgradeAnims.isAnimating(t.id)) {
        continue;
      }
      if (t.type === 'ranger' && t.rangerRig) {
        this.updateRangerTower(t, t.rangerRig, dt);
      } else if (t.type === 'recon_sniper' && t.sniperRig) {
        this.updateReconSniperTower(t, t.sniperRig, dt);
      } else if (t.type === 'engineer' && t.engineerRig) {
        this.updateEngineerTower(t, t.engineerRig, dt);
      } else if (t.type === 'mortar' && t.mortarRig) {
        this.updateMortarTower(t, t.mortarRig, dt);
      } else if (t.type === 'aa_gunner' && t.aaRig) {
        this.updateAAGunnerTower(t, t.aaRig, dt);
      } else if (t.type === 'gunslinger' && t.gunslingerRig) {
        this.updateGunslingerTower(t, t.gunslingerRig, dt);
      } else if (t.type === 'assassin' && t.assassinRig) {
        this.updateAssassinTower(t, t.assassinRig, dt);
      } else if (t.type === 'jtac' && t.jtacRig) {
        this.updateJtacTower(t, t.jtacRig, dt);
      } else if (t.type === 'drone_operator' && t.droneOpRig) {
        this.updateDroneOperatorTower(t, t.droneOpRig, dt);
      } else if (t.type === 'cobalt_9' && t.cobaltRig) {
        this.updateCobalt9Tower(t, t.cobaltRig, dt);
      } else if (t.type === 'starbreaker' && t.starbreakerRig) {
        this.updateStarbreakerTower(t, t.starbreakerRig, dt);
      } else if (t.type === 'headhunter' && t.headhunterRig) {
        this.updateHeadhunterTower(t, t.headhunterRig, dt);
      } else if (t.type === 'leviathan' && t.leviathanRig) {
        this.updateLeviathanTower(t, t.leviathanRig, dt);
      } else if (t.type === 'scrapyard' && t.scrapyardRig) {
        this.updateScrapyardTower(t, dt);
      } else if (t.type === 'strike_team' && t.strikeTeamRig) {
        this.updateStrikeTeamTower(t, dt);
      } else if (t.type === 'void_miner' && t.voidMinerRig) {
        this.updateVoidMinerTower(t, t.voidMinerRig, dt);
      } else if (t.type === 'arbalist' && t.arbalistRig) {
        this.updateArbalistTower(t, t.arbalistRig, dt);
      } else if (t.type === 'meltdown' && t.meltdownRig) {
        this.updateMeltdownTower(t, t.meltdownRig, dt);
      } else if (t.type === 'harvester' && t.harvesterRig) {
        this.updateHarvesterTower(t, t.harvesterRig, dt);
      } else if (t.type === 'hideout' && t.hideoutRig) {
        this.updateHideoutTower(t, t.hideoutRig, dt);
      } else if (t.type === 'sonic_soldier' && t.sonicSoldierRig) {
        this.updateSonicSoldierTower(t, t.sonicSoldierRig, dt);
      } else if (t.type === 'first_responders' && t.firstRespondersRig) {
        this.updateFirstRespondersTower(t, t.firstRespondersRig, dt);
      } else if (t.type === 'marksman' && t.marksmanRig) {
        this.updateMarksmanTower(t, t.marksmanRig, dt);
      } else if (t.type === 'scout' && t.scoutRig) {
        this.updateScoutTower(t, t.scoutRig, dt);
      } else if (t.type === 'shotgunner' && t.shotgunnerRig) {
        this.updateShotgunnerTower(t, t.shotgunnerRig, dt);
      } else if (t.type === 'vanguard_mech' && t.vanguardMechRig) {
        this.updateVanguardMechTower(t, t.vanguardMechRig, dt);
      } else if (t.type === 'supply_truck' && t.supplyTruckRig) {
        this.updateSupplyTruckTower(t, t.supplyTruckRig, dt);
      } else if (t.type === 'gunboat' && t.gunboatRig) {
        this.updateGunboatTower(t, t.gunboatRig, dt);
      } else if (t.type === 'vanguard_assault_squad' && t.pmcBaseRig) {
        this.updateVanguardAssaultSquadTower(t, t.pmcBaseRig, dt);
      } else if (t.type === 'droid_station') {
        this.updateDroidStationTower(t, dt);
      } else if (t.type === 'supply_line') {
        if ((t.supplyLineBuffTimer ?? 0) > 0) {
          t.supplyLineBuffTimer = Math.max(0, (t.supplyLineBuffTimer ?? 0) - dt);
        }
      } else if (isAviationTowerType(t.type) && t.aviation) {
        const avTargets: AviationEnemyTarget[] = this.enemies.map((e) => ({
          id: e.id,
          x: e.x,
          y: e.y,
          z: e.z,
          hp: e.hp,
          flying: !!ENEMY_STATS[e.type].flying,
          hidden: !!ENEMY_STATS[e.type].hidden && (e.revealedTimer ?? 0) <= 0,
          progress: e.dist,
          speed: e.speed,
        }));
        stepAviationTower(t.aviation, t.topTier, dt, this.elapsedTime, avTargets, {
          onFire: (sx, sy, sz, targetId, dmg, splash, nationCol, _hd, cat, meta) => {
            const target = this.enemies.find((en) => en.id === targetId && en.hp > 0);
            if (!target) return;
            this.spawnBeam(
              sx, sy, sz,
              target.x, target.y + 0.9, target.z,
              nationCol,
              meta?.isRocket ? 0.13 : meta?.isDrone ? 0.05 : cat === 'gunship' ? 0.14 : 0.08
            );
            const tacType: TacticalDamageType =
              meta?.damageType === 'blast' || meta?.damageType === 'heavy_blast' || cat === 'jet'
                ? 'blast'
                : meta?.damageType === 'heavy_bullet' || cat === 'gunship'
                ? 'heavy_bullet'
                : 'bullet';
            const isAp = !!meta?.piercing || cat === 'gunship';
            const applyMetaDebuffs = (en: EnemyEntity) => {
              if (meta?.burnDuration && meta.burnDuration > 0 && meta.burnDps && meta.burnDps > 0) {
                en.burnTimer = Math.max(en.burnTimer, meta.burnDuration);
                en.burnDps = Math.max(en.burnDps, meta.burnDps);
              }
              if (meta?.laserMarkBonus && meta.laserMarkBonus > 0) {
                en.tagTimer = Math.max(en.tagTimer, 4.0);
                en.tagBonus = Math.max(en.tagBonus, meta.laserMarkBonus);
              }
            };
            if (splash > 1.2 || meta?.explodingRounds) {
              this.spawnBurstParticles(
                target.x, target.y + 0.6, target.z,
                meta?.burnDuration ? 0xf97316 : nationCol,
                meta?.isRocket ? 8 : cat === 'jet' ? 10 : 5,
                4.2
              );
              for (const en of this.enemies) {
                if (en.hp <= 0) continue;
                const d = Math.hypot(en.x - target.x, en.z - target.z);
                if (d <= splash) {
                  applyMetaDebuffs(en);
                  this.damageEnemy(
                    en,
                    en.id === target.id ? dmg : Math.round(dmg * 0.55),
                    t.id,
                    meta?.laserMarkBonus ? '#6ee7b7' : meta?.burnDuration ? '#fdba74' : '#e0f2fe',
                    false,
                    meta?.isRocket || cat === 'jet' ? 'rocket' : 'bullet',
                    isAp,
                    tacType
                  );
                }
              }
            } else {
              applyMetaDebuffs(target);
              this.damageEnemy(target, dmg, t.id, meta?.laserMarkBonus ? '#6ee7b7' : '#e0f2fe', false, 'bullet', isAp, tacType);
            }
          },
          onPromoteFlash: (fx, fy, fz, label, col) => {
            this.addFloatingText(fx, fy, fz, label, col, 1.0);
          },
        });
      }
    }
    this.updateSupplyLineDrops(dt);
    this.updateTowerMotion(dt);
  }

  private towerRigOf(t: TowerEntity): R6Rig | undefined {
    return (
      t.rangerRig ??
      t.sniperRig ??
      t.engineerRig ??
      t.gunslingerRig ??
      t.assassinRig ??
      t.jtacRig ??
      t.droneOpRig ??
      t.marksmanRig ??
      t.headhunterRig
    );
  }

  /** Every humanoid rig a tower owns (vehicle and turret rigs are filtered out inside the stance layer). */
  private stanceRigsOf(t: TowerEntity): R6Rig[] {
    const rigs = [
      this.towerRigOf(t), t.scoutRig, t.shotgunnerRig, t.cobaltRig, t.assassinApprenticeRig,
      t.aaRig && !t.aaRig.turretPivot ? t.aaRig.operatorRig : undefined,
    ] as (R6Rig | undefined)[];
    return rigs.filter((r): r is R6Rig => !!r);
  }

  /** Stand <-> Crouch <-> Prone for tower crews and infantry. Visual only. */
  private applyStances(dt: number) {
    for (const t of this.towers) {
      if (t.hp <= 0 || this.deployFx.isDeploying(t.group) || this.roleUpgradeAnims.isAnimating(t.id)) continue;
      const engaged = t.aimState !== 'idle' || !!t.reloading;
      const allowProne = canTowerProne(t.type);
      const targetStance: TacticalStance | undefined = this.towerCanStance(t)
        ? (t.stance ?? 'stand')
        : undefined;
      const solid = t.arbalistRig ?? t.sonicSoldierRig ?? t.meltdownRig;
      if (solid && targetStance) {
        const stance = targetStance === 'prone' && !allowProne ? 'crouch' : targetStance;
        solidStanceApply(t, solid.rootPivot, solid.upperBody, stance, [], dt);
      }
      for (const rig of this.stanceRigsOf(t)) {
        stanceApply(
          rig === t.assassinApprenticeRig ? rig : t,
          rig,
          { engaged, moving: false, targetStance, allowProne },
          dt
        );
      }
    }
    for (const u of this.units) {
      if (u.hp <= 0) continue;
      const last = this.stanceUnitPos.get(u);
      const moving = !!u.retreating || !last || Math.hypot(u.x - last.x, u.z - last.y) > dt * 0.25;
      if (last) last.set(u.x, u.z);
      else this.stanceUnitPos.set(u, new THREE.Vector2(u.x, u.z));
      stanceApply(u, u.rig, { engaged: u.aimState !== 'idle' || !!u.reloading, moving }, dt);
    }
  }

  private stanceUnitPos = new WeakMap<UnitEntity, THREE.Vector2>();

  /** Hybrid motion layer: restore each hero rig's raw animated pose before the animation code runs. */
  private rigMotionBeginAll() {
    // Stance was applied last, so it is undone first
    for (const t of this.towers) for (const rig of this.stanceRigsOf(t)) stanceRestore(rig);
    for (const u of this.units) stanceRestore(u.rig);
    // Hero towers listed in HERO_IK_TOWERS are owned by hybridAnim (Studio); don't double-update them.
    for (const t of this.towers) if (!HERO_IK_TOWERS.has(t.type)) rigMotionBegin(this.towerRigOf(t));
    for (const u of this.units) if (!u.rig.isTank && !u.rig.wheels) rigMotionBegin(u.rig);
  }

  /** ...then add hand-plant IK, recoil follow-through, head lag and directional flinch on top. */
  private rigMotionEndAll(dt: number) {
    const q = this.effectsQuality === 'low' ? 'low' : 'high';
    for (const t of this.towers) {
      if (t.hp <= 0 || this.deployFx.isDeploying(t.group) || this.roleUpgradeAnims.isAnimating(t.id) || HERO_IK_TOWERS.has(t.type)) continue;
      const rig = this.towerRigOf(t);
      if (!rig) continue;
      rigMotionEnd(rig, { id: t.id, recoil: t.recoil, aimState: t.aimState, reloading: t.reloading }, t.angleY, dt, q);
    }
    for (const u of this.units) {
      if (u.hp <= 0 || u.rig.isTank || u.rig.wheels || u.retreating) continue;
      const distant = Math.hypot(u.x - this.camera.position.x, u.z - this.camera.position.z) > 55;
      rigMotionEnd(
        u.rig,
        { id: u.id, recoil: u.recoil, aimState: u.aimState, reloading: u.reloading, hitFlinch: u.hitFlinch, hitFromYaw: u.hitFromYaw },
        u.rig.rootPivot.rotation.y,
        dt,
        q,
        distant,
        false
      );
    }
  }

  private updateTowerMotion(dt: number) {
    for (const t of this.towers) {
      // Arrival effects own the transform until they finish.
      if (t.hp <= 0 || this.deployFx.isDeploying(t.group) || this.roleUpgradeAnims.isAnimating(t.id)) continue;
      const rig =
        t.rangerRig ??
        t.sniperRig ??
        t.engineerRig ??
        t.gunslingerRig ??
        t.assassinRig ??
        t.jtacRig ??
        t.droneOpRig ??
        t.cobaltRig ??
        t.headhunterRig ??
        t.marksmanRig ??
        t.scoutRig ??
        t.shotgunnerRig ??
        t.leviathanRig;
      if (rig && HERO_IK_TOWERS.has(t.type)) {
        applyTowerMotion(t, undefined, this.simTime, dt, this.effectsQuality === 'low', true);
        applyHeroIK(t, rig, this.simTime, dt, this.effectsQuality === 'low');
      } else {
        applyTowerMotion(t, rig, this.simTime, dt, this.effectsQuality === 'low');
      }
    }
  }

  private updateFirstRespondersTower(t: TowerEntity, rig: FirstRespondersRig, dt: number) {
    const st = getFirstRespondersStats(t.topTier, t.bottomTier);
    rig.radar.rotation.y += dt * 2.2;
    const flash = Math.sin(this.simTime * 11 + t.id) > 0;
    (rig.beaconRed.material as THREE.MeshBasicMaterial).color.setHex(flash ? 0xff4d4d : 0x5c1111);
    (rig.beaconBlue.material as THREE.MeshBasicMaterial).color.setHex(flash ? 0x0c4a6e : 0x38bdf8);

    // Station heals nearby towers & allies with laser beam (Bottom path!)
    if (st.healPerPulse > 0) {
      t.frHealTimer = (t.frHealTimer ?? st.healInterval) - dt;
      if (t.frHealTimer <= 0) {
        t.frHealTimer = st.healInterval;
        const dmgTower = this.towers.find(
          (tw) => tw.hp > 0 && tw.hp < tw.maxHp && Math.hypot(tw.x - t.x, tw.z - t.z) <= st.range
        );
        if (dmgTower) {
          dmgTower.hp = Math.min(dmgTower.maxHp, dmgTower.hp + st.healPerPulse);
          this.spawnBeam(t.x, t.y + 1.65, t.z, dmgTower.x, dmgTower.y + 1.2, dmgTower.z, 0x2dd4bf, 0.16);
          this.addFloatingText(dmgTower.x, dmgTower.y + 3.0, dmgTower.z, `+${st.healPerPulse}`, '#2dd4bf', 0.85);
        } else {
          const dmgUnit = this.units.find(
            (u) => u.hp > 0 && u.hp < u.maxHp && Math.hypot(u.x - t.x, u.z - t.z) <= st.range
          );
          if (dmgUnit) {
            dmgUnit.hp = Math.min(dmgUnit.maxHp, dmgUnit.hp + st.healPerPulse);
            this.spawnBeam(t.x, t.y + 1.65, t.z, dmgUnit.x, dmgUnit.y + 1.2, dmgUnit.z, 0x34d399, 0.14);
          }
        }
      }
    }

    const spawnRateMult = getMasterySpawnRateMult(this.profile, 'first_responders');
    const hpBonus = getMasteryUnitHpMult(this.profile, 'first_responders') - 1;

    // 1) Support Vehicle spawn (unlocked at Tier 3 on either path: Patrol Support Unit / Ambulance Support):
    //    - On land / non-flooded maps: ALWAYS spawns Police Car (top/base) or Ambulance (healing path) on the ROAD.
    //    - On water maps (or during flood): ALSO spawns Response Boat strictly on WATER (never replacing the road car!).
    const mapHasWater = !!MAP_DEFINITIONS[this.mapId].hasWater || this.isSubmerged;
    const isFrM3 = getMasteryTier(this.profile, 'first_responders') >= 3;
    const frHealMult = isFrM3 ? 1.65 : 1.0;
    const effectiveHeal = Math.round(st.healPerPulse * frHealMult);

    if (st.hasBoat) {
      t.frBoatTimer = (t.frBoatTimer ?? 2.0) - dt * spawnRateMult;
      if (t.frBoatTimer <= 0) {
        let spawnedSupport = false;
        // Road vehicle (Police Car or Ambulance) whenever not submerged
        if (!this.isSubmerged) {
          const aliveRoad = this.units.filter(
            (u) => u.ownerId === t.id && (u.type === 'police_car' || u.type === 'ambulance' || u.frResponseCar) && u.hp > 0
          ).length;
          if (aliveRoad < 1) {
            const roadType: UnitType = st.boatHealerMode ? 'ambulance' : 'police_car';
            this.spawnBarracksUnit(t, roadType, 'tank', 0, 0.5, hpBonus, st.boatDamageMult - 1);
            const spawned = this.units[this.units.length - 1];
            if (spawned) {
              spawned.frBoatHealerMode = st.boatHealerMode;
              spawned.frBoatHealAmount = effectiveHeal;
              spawned.frBoatDamageMult = st.boatDamageMult;
              spawned.frHealTimer = Math.max(1.0, st.healInterval * (isFrM3 ? 0.72 : 1.0));
              spawned.frBoatAnchored = false;
              spawned.frResponseCar = true;
            }
            spawnedSupport = true;
          }
        }
        // Water Patrol / Rescue Boat on water maps (or during flood)
        if (mapHasWater) {
          const aliveBoat = this.units.filter(
            (u) => u.ownerId === t.id && u.type === 'response_boat' && u.hp > 0
          ).length;
          if (aliveBoat < 1) {
            this.spawnBarracksUnit(t, 'response_boat', 'tank', 0, 0.5, hpBonus, st.boatDamageMult - 1, {
              healerMode: st.boatHealerMode,
            });
            const spawned = this.units[this.units.length - 1];
            if (spawned) {
              spawned.frBoatHealerMode = st.boatHealerMode;
              spawned.frBoatHealAmount = effectiveHeal;
              spawned.frBoatDamageMult = st.boatDamageMult;
              spawned.frHealTimer = Math.max(1.0, st.healInterval * (isFrM3 ? 0.72 : 1.0));
              spawned.frBoatAnchored = false;
              spawned.frResponseCar = false;
            }
            spawnedSupport = true;
          }
        }
        t.frBoatTimer = spawnedSupport ? 18.0 : 2.0;
      }
    }

    // 2) Ground squad spawn (skipped while submerged except boats above; still spawns boats!)
    if (this.isSubmerged) return;

    t.spawnTimer -= dt * spawnRateMult;
    if (t.spawnTimer <= 0) {
      let spawnedAny = false;
      const aliveP = this.units.filter((u) => u.ownerId === t.id && u.type === 'police_officer' && u.hp > 0).length;
      if (aliveP < st.maxPolice) {
        this.spawnBarracksUnit(t, 'police_officer', 'squad', 0, 0, hpBonus);
        spawnedAny = true;
      }
      if (st.riotCount > 0) {
        const aliveR = this.units.filter((u) => u.ownerId === t.id && u.type === 'riot_shielder' && u.hp > 0).length;
        if (aliveR < st.maxRiot) {
          const toSpawn = Math.min(st.riotCount, st.maxRiot - aliveR);
          for (let i = 0; i < toSpawn; i++) {
            this.spawnBarracksUnit(t, 'riot_shielder', 'special', (i % 2 === 0 ? -0.85 : 0.85), 0.3 + i * 0.7, hpBonus);
          }
          spawnedAny = true;
        }
      }
      if (st.swatCount > 0) {
        const aliveS = this.units.filter((u) => u.ownerId === t.id && u.type === 'swat_operative' && u.hp > 0).length;
        if (aliveS < st.maxSwat) {
          const toSpawn = Math.min(st.swatCount, st.maxSwat - aliveS);
          for (let i = 0; i < toSpawn; i++) {
            this.spawnBarracksUnit(t, 'swat_operative', 'special', (i % 2 === 0 ? -0.9 : 0.9), 1.2 + i * 0.9, hpBonus);
          }
          spawnedAny = true;
        }
      }
      if (st.militaryCount > 0) {
        const aliveMil = this.units.filter((u) => u.ownerId === t.id && u.type === 'military_trooper' && u.hp > 0).length;
        if (aliveMil < st.maxMilitary) {
          const toSpawn = Math.min(st.militaryCount, st.maxMilitary - aliveMil);
          for (let i = 0; i < toSpawn; i++) {
            this.spawnBarracksUnit(t, 'military_trooper', 'special', (i % 2 === 0 ? -1.1 : 1.1), 1.6 + i * 0.95, hpBonus);
          }
          spawnedAny = true;
        }
      }
      if (st.medicCount > 0) {
        const aliveM = this.units.filter((u) => u.ownerId === t.id && u.type === 'medic_responder' && u.hp > 0).length;
        if (aliveM < st.maxMedic) {
          const toSpawn = Math.min(st.medicCount, st.maxMedic - aliveM);
          for (let i = 0; i < toSpawn; i++) {
            this.spawnBarracksUnit(t, 'medic_responder', 'special', (i - (toSpawn - 1) / 2) * 0.8, 1.8 + i * 0.85, hpBonus);
            const med = this.units[this.units.length - 1];
            if (med && med.type === 'medic_responder') {
              med.frBoatHealAmount = st.healPerPulse;
              med.frHealTimer = st.healInterval;
            }
          }
          spawnedAny = true;
        }
      }
      t.spawnTimer = spawnedAny ? st.spawnInterval : 1.0;
    }
  }

  private updateSupplyTruckTower(t: TowerEntity, rig: SupplyTruckRig, dt: number) {
    const st = getSupplyTruckStats(t.topTier, t.bottomTier, !!t.tier6);
    t.bobPhase += dt * 3.0;
    const pulse = 0.55 + Math.sin(t.bobPhase) * 0.25;
    (rig.auraRing.material as THREE.MeshBasicMaterial).opacity = pulse * 0.8;

    const isSupM3 = getMasteryTier(this.profile, 'supply_truck') >= 3;
    const supRange = st.range * (isSupM3 ? 1.28 : 1.0);
    const supHealMult = isSupM3 ? 1.6 : 1.0;
    const supInterval = st.repairInterval * (isSupM3 ? 0.65 : 1.0);

    // Keep nearby towers' Max HP synced with Supply Truck HP Aura (Bottom 0-4+ / Tier 6)
    if (st.hpAuraBonus > 0) {
      for (const tw of this.towers) {
        if (tw.id === t.id || tw.hp <= 0) continue;
        if (Math.hypot(tw.x - t.x, tw.z - t.z) <= supRange) {
          const boosted = Math.round(getTowerMaxHp(tw.type, tw.topTier, tw.bottomTier, !!tw.tier6) * (1 + st.hpAuraBonus * supHealMult));
          if (tw.maxHp < boosted) {
            tw.hp += boosted - tw.maxHp;
            tw.maxHp = boosted;
          }
        }
      }
    }

    // Periodic Field Repair: damaged towers (Elite/Expert) & damaged spawner units
    t.repairTimer = (t.repairTimer ?? supInterval) - dt;
    if (t.repairTimer <= 0) {
      t.repairTimer = supInterval;
      let healedAny = false;
      if (this.isTowerDeathEnabled()) {
        for (const tw of this.towers) {
          if (tw.hp <= 0 || tw.hp >= tw.maxHp) continue;
          if (Math.hypot(tw.x - t.x, tw.z - t.z) <= supRange) {
            const amt = Math.min(tw.maxHp - tw.hp, st.towerRepairAmount * supHealMult);
            tw.hp += amt;
            this.spawnBeam(t.x, t.y + 2.6, t.z, tw.x, tw.y + 1.5, tw.z, 0x34d399, 0.28);
            this.addFloatingText(tw.x, tw.y + 3.2, tw.z, `+${Math.round(amt)}`, '#34d399', 0.78);
            healedAny = true;
          }
        }
      }
      for (const u of this.units) {
        if (u.hp <= 0 || u.hp >= u.maxHp) continue;
        if (Math.hypot(u.x - t.x, u.z - t.z) <= supRange) {
          const amt = Math.min(u.maxHp - u.hp, st.unitRepairAmount * supHealMult);
          u.hp += amt;
          if (!healedAny) {
            this.spawnBeam(t.x, t.y + 2.6, t.z, u.x, 1.2, u.z, 0x4ade80, 0.22);
          }
        }
      }
    }

    // Incendiary Defense Flares (Bottom 0-4+ / Tier 6) when enemies close in
    if (st.hasFlares) {
      t.flareCooldown = Math.max(0, (t.flareCooldown ?? 0) - dt);
      if (t.flareCooldown <= 0) {
        const closeEnemy = this.enemies.find(
          (e) => e.hp > 0 && !e.flying && Math.hypot(e.x - t.x, e.z - t.z) <= st.flareRadius + 1.5
        );
        if (closeEnemy) {
          t.flareCooldown = st.flareInterval;
          this.audio.playExplosion();
          this.spawnEmpWave(t.x, 0.35, t.z, st.flareRadius, 0xf97316, true);
          this.spawnBurstParticles(t.x, 1.4, t.z, 0xf97316, 14, 5.0);
          for (const e of this.enemies) {
            if (e.hp <= 0 || e.flying) continue;
            if (Math.hypot(e.x - t.x, e.z - t.z) <= st.flareRadius) {
              this.damageEnemy(e, st.flareBurnDps * 2.2, t.id, '#fdba74', false, 'burn');
              e.burnDps = Math.max(e.burnDps, st.flareBurnDps);
              e.burnTimer = Math.max(e.burnTimer, 4.0);
            }
          }
        }
      }
    }

    // Automated Roof MG Turret & Rocket Pod (Top 3+ / Tier 6)
    if (!st.hasMg) return;
    this.pulseMuzzleFlash(rig.muzzleFlash, t.flashTimer, 0.065, st.dualMg ? 1.2 : 0.95);
    rig.weaponPivot.position.z = -t.recoil * 0.24;
    if (t.reloading) {
      t.reloadTimer -= dt * this.getReloadSpeedMultiplier(t.x, t.z);
      if (t.reloadTimer <= 0) {
        t.reloading = false;
        t.ammo = st.mgMaxAmmo;
      }
      return;
    }

    t.rocketCooldown = Math.max(0, (t.rocketCooldown ?? 0) - dt);
    const target = this.findTarget(t.x, t.z, st.range + 2.5, t.priority, st.hiddenDetection, st.flyingDetection);
    if (!target) return;

    const desiredYaw = Math.atan2(target.x - t.x, target.z - t.z) - t.group.rotation.y;
    let diff = desiredYaw - t.angleY;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    t.angleY += diff * (1 - Math.exp(-12 * dt));
    rig.turretPivot.rotation.y = t.angleY;

    if (st.hasRockets && t.rocketCooldown <= 0) {
      t.rocketCooldown = st.rocketInterval;
      t.recoil = 1.0;
      t.flashTimer = 0.08;
      rig.muzzlePoint.getWorldPosition(_vecA);
      this.audio.playRocketLaunch();
      this.spawnMuzzleFlashParticles(
        _vecA.x,
        _vecA.y + 0.35,
        _vecA.z,
        target.x - _vecA.x,
        target.y - _vecA.y,
        target.z - _vecA.z,
        0xf97316,
        1.15,
        true
      );
      for (let i = 0; i < st.rocketCount; i++) {
        this.spawnProjectile({
          x: _vecA.x + (i - (st.rocketCount - 1) / 2) * 0.25,
          y: _vecA.y + 0.35,
          z: _vecA.z,
          tx: target.x,
          ty: target.y + (target.flying ? 0 : 1.0),
          tz: target.z,
          speed: 32,
          damage: st.rocketDamage,
          splashRadius: st.rocketSplash,
          targetEnemyId: target.id,
          targetUnitId: null,
          ownerTowerId: t.id,
          isEnemyShot: false,
          isRocket: true,
        });
      }
    }

    t.cooldown = Math.max(0, t.cooldown - dt);
    if (t.cooldown <= 0) {
      t.cooldown = 1 / st.mgFireRate;
      t.ammo = Math.max(0, t.ammo - 1);
      t.recoil = st.dualMg ? 0.72 : 0.55;
      t.flashTimer = 0.06;
      rig.muzzlePoint.getWorldPosition(_vecA);
      this.audio.playGunshot(false);
      this.spawnMuzzleFlashParticles(
        _vecA.x,
        _vecA.y,
        _vecA.z,
        target.x - _vecA.x,
        target.y + (target.flying ? 0 : 1.15) - _vecA.y,
        target.z - _vecA.z,
        0xfef08a,
        st.dualMg ? 0.95 : 0.78,
        false
      );
      this.spawnProjectile({
        x: _vecA.x,
        y: _vecA.y,
        z: _vecA.z,
        tx: target.x,
        ty: target.y + (target.flying ? 0 : 1.15),
        tz: target.z,
        speed: 48,
        damage: st.dualMg ? Math.round(st.mgDamage * 1.4) : st.mgDamage,
        splashRadius: 0,
        targetEnemyId: target.id,
        targetUnitId: null,
        ownerTowerId: t.id,
        isEnemyShot: false,
        isRocket: false,
      });
      if (t.ammo <= 0) {
        t.reloading = true;
        t.reloadTimer = st.mgReloadTime;
      }
    }
  }

  private updateJtacTower(t: TowerEntity, rig: R6Rig, dt: number) {
    const st = getJTACStats(t.topTier, t.bottomTier, !!t.tier6);
    const aura = this.getRadarAura(t.x, t.z, t.type);
    const stanceInfo = this.getTowerStanceInfo(t);
    const effRange = st.range * aura.rangeMult * stanceInfo.rangeMult;
    const effHidden = st.hiddenDetection || aura.hidden;

    // Manual Tactical Tablet control only (AC-130 & VTOL) — no automatic random airstrikes.
    void st.hasJetStrike;

    this.pulseMuzzleFlash(rig.muzzleFlash, t.flashTimer, 0.055, 0.68);
    const lerpRot = (obj: THREE.Object3D, tx: number, ty: number, tz: number, alpha: number) => {
      obj.rotation.x = THREE.MathUtils.lerp(obj.rotation.x, tx, alpha);
      obj.rotation.y = THREE.MathUtils.lerp(obj.rotation.y, ty, alpha);
      obj.rotation.z = THREE.MathUtils.lerp(obj.rotation.z, tz, alpha);
    };

    // Smoothly blended 4-stage one-handed pistol reload animation
    if (t.reloading) {
      t.reloadTimer -= dt * this.getReloadSpeedMultiplier(t.x, t.z);
      const prog = 1 - Math.max(0, t.reloadTimer / Math.max(0.1, st.reloadTime));
      applyReloadPose(rig, 'pistol', prog, 1 - Math.exp(-12 * dt));
      if (t.reloadTimer <= 0) {
        t.reloading = false;
        t.ammo = st.maxAmmo;
        this.audio.playReloadLock();
      }
      return;
    }

    const target = this.findTarget(t.x, t.z, effRange, t.priority, effHidden, st.flyingDetection);
    if (!target) {
      t.noTargetTimer += dt;
      if (t.noTargetTimer > 0.35) {
        t.aimState = 'idle';
        t.aimTimer = 0;
      }
      const a = 1 - Math.exp(-8 * dt);
      // Low-ready trigger discipline: right arm down-angle, left arm across chest
      lerpRot(rig.rightArmPivot, -Math.PI / 2 + 0.74, 0, 0, a);
      lerpRot(rig.leftArmPivot, -0.78, 0.42, 0.78, a);
      lerpRot(rig.weaponPivot, Math.PI / 2 - 0.08, 0, 0, a);
      return;
    }

    t.noTargetTimer = 0;
    const desiredYaw = Math.atan2(target.x - t.x, target.z - t.z);
    t.angleY = lerpAngle(t.angleY, desiredYaw, 1 - Math.exp(-14 * stanceInfo.turnSpeedMult * dt));
    rig.rootPivot.rotation.y = 0;
    rig.torsoPivot.rotation.y = t.angleY;

    // 0.5-second aim-up transition before firing
    if (t.aimState !== 'ready') {
      t.aimState = 'aiming';
      t.aimTimer += dt;
      const p = Math.min(1, t.aimTimer / 0.5);
      const a = 1 - Math.exp(-14 * dt);
      lerpRot(rig.rightArmPivot, -Math.PI / 2 + 0.74 - 0.66 * p, 0, 0, a);
      lerpRot(rig.leftArmPivot, -0.78, 0.42, 0.78, a);
      lerpRot(rig.weaponPivot, Math.PI / 2 - 0.08, 0, 0, a);
      if (t.aimTimer >= 0.5) t.aimState = 'ready';
      return;
    }

    const a = 1 - Math.exp(-18 * dt);
    lerpRot(rig.rightArmPivot, -Math.PI / 2 + 0.08 + t.recoil * 0.28, 0, 0, a);
    lerpRot(rig.leftArmPivot, -0.78, 0.42, 0.78, a);
    lerpRot(rig.weaponPivot, Math.PI / 2 - 0.08 - t.recoil * 0.22, 0, 0, a);

    t.cooldown -= dt;
    if (t.cooldown <= 0) {
      t.cooldown = 1 / (st.fireRate * stanceInfo.fireRateMult);
      t.ammo = Math.max(0, t.ammo - 1);
      t.recoil = 0.68;
      t.flashTimer = 0.055;
      rig.muzzlePoint.getWorldPosition(_vecA);
      this.spawnMuzzleFlashParticles(
        _vecA.x,
        _vecA.y,
        _vecA.z,
        target.x - _vecA.x,
        target.y + (target.flying ? 0 : 1.2) - _vecA.y,
        target.z - _vecA.z,
        t.tier6 ? 0xfde047 : 0xfef08a,
        0.52,
        false
      );
      this.audio.playGunshot(false);
      this.spawnProjectile({
        x: _vecA.x,
        y: _vecA.y,
        z: _vecA.z,
        tx: target.x,
        ty: target.y + (target.flying ? 0 : 1.2),
        tz: target.z,
        speed: 52,
        damage: st.damage,
        splashRadius: 0,
        targetEnemyId: target.id,
        targetUnitId: null,
        ownerTowerId: t.id,
        isEnemyShot: false,
        isRocket: false,
      });
      if (t.ammo <= 0) {
        t.reloading = true;
        t.reloadTimer = st.reloadTime;
      }
    }
  }

  private removeOperatorDrones(ownerId: number) {
    for (let i = this.operatorDrones.length - 1; i >= 0; i--) {
      const d = this.operatorDrones[i];
      if (d.ownerId === ownerId) {
        this.scene.remove(d.rig.rootPivot);
        disposeObject3D(d.rig.rootPivot);
        this.operatorDrones.splice(i, 1);
      }
    }
    for (let i = this.fpvDrones.length - 1; i >= 0; i--) {
      const d = this.fpvDrones[i];
      if (d.ownerId === ownerId) {
        this.scene.remove(d.rig.rootPivot);
        disposeObject3D(d.rig.rootPivot);
        this.fpvDrones.splice(i, 1);
      }
    }
  }

  private syncOperatorDrones(t: TowerEntity) {
    this.removeOperatorDrones(t.id);
    const st = getDroneOperatorStats(t.topTier, t.bottomTier, !!t.tier6);
    const kinds: Array<'micro' | 'gunship' | 'reaper' | 'thermal' | 'solaris'> = [];
    for (let i = 0; i < st.attackDroneCount; i++) kinds.push('micro');
    if (st.hasGunship) {
      kinds.push(st.gunshipKind === 'reaper' ? 'reaper' : 'gunship');
    }
    for (let i = 0; i < st.thermalDroneCount; i++) {
      kinds.push(t.bottomTier >= 5 || t.tier6 ? 'solaris' : 'thermal');
    }
    const baseY = t.y + 4.4;
    kinds.forEach((kind, idx) => {
      const rig = createDroneUnitModel(kind);
      const angle = (idx / Math.max(1, kinds.length)) * Math.PI * 2;
      const dx = t.x + Math.cos(angle) * 2.1;
      const dz = t.z + Math.sin(angle) * 2.1;
      const dy = baseY + (kind === 'reaper' || kind === 'gunship' ? 1.55 : kind === 'solaris' || kind === 'thermal' ? 0.85 : 0);
      rig.rootPivot.position.set(dx, dy, dz);
      this.scene.add(rig.rootPivot);
      this.operatorDrones.push({
        ownerId: t.id,
        kind,
        rig,
        x: dx,
        y: dy,
        z: dz,
        orbitAngle: angle,
        cooldown: 0.25 + idx * 0.12,
        rocketTimer: Math.max(0.8, st.gunshipRocketInterval * 0.6),
        dropTimer: Math.max(0.9, st.dropInterval * (0.4 + idx * 0.25)),
        flashTimer: 0,
        ammo: st.maxAmmo,
        reloading: false,
        reloadTimer: 0,
      });
    });
  }

  private updateDroneOperatorTower(t: TowerEntity, rig: R6Rig, dt: number) {
    const st = getDroneOperatorStats(t.topTier, t.bottomTier, !!t.tier6);
    const aura = this.getRadarAura(t.x, t.z, t.type);
    const stanceInfo = this.getTowerStanceInfo(t);
    const effRange = st.range * aura.rangeMult * stanceInfo.rangeMult;
    const effHidden = st.hiddenDetection || aura.hidden;

    const myDrones = this.operatorDrones.filter((d) => d.ownerId === t.id);
    if (myDrones.length === 0) {
      this.syncOperatorDrones(t);
    }

    const activeTarget = this.findTarget(t.x, t.z, effRange, t.priority, effHidden, st.flyingDetection);
    const nearestRoad = this.findNearestRoadPoint(t.x, t.z);
    const anchorX = t.droneWaypoint ? t.droneWaypoint.x : activeTarget ? activeTarget.x : nearestRoad.x;
    const anchorZ = t.droneWaypoint ? t.droneWaypoint.z : activeTarget ? activeTarget.z : nearestRoad.z;

    // Recon Quadcopter mode reveals Hidden enemies around waypoint or anchor
    if (t.droneWaypoint && (t.droneTaskMode === 'recon' || !t.droneTaskMode)) {
      for (const e of this.enemies) {
        if (e.hp > 0 && Math.hypot(e.x - anchorX, e.z - anchorZ) <= 9.5) {
          e.revealedTimer = Math.max(e.revealedTimer, 0.8);
        }
      }
    }

    // Operator tablet controller animation: low-ready when idle, raised when commanding active target
    const lerpRot = (obj: THREE.Object3D, tx: number, ty: number, tz: number, alpha: number) => {
      obj.rotation.x = THREE.MathUtils.lerp(obj.rotation.x, tx, alpha);
      obj.rotation.y = THREE.MathUtils.lerp(obj.rotation.y, ty, alpha);
      obj.rotation.z = THREE.MathUtils.lerp(obj.rotation.z, tz, alpha);
    };
    const desiredYaw = activeTarget
      ? Math.atan2(activeTarget.x - t.x, activeTarget.z - t.z)
      : Math.atan2(nearestRoad.x - t.x, nearestRoad.z - t.z);
    t.angleY = lerpAngle(t.angleY, desiredYaw, 1 - Math.exp(-8 * stanceInfo.turnSpeedMult * dt));
    rig.rootPivot.rotation.y = 0;
    rig.torsoPivot.rotation.y = t.angleY;

    const a = 1 - Math.exp(-9 * dt);
    if (activeTarget) {
      lerpRot(rig.rightArmPivot, -1.08, -0.18, 0.08, a);
      lerpRot(rig.leftArmPivot, -1.08, 0.24, -0.1, a);
      lerpRot(rig.weaponPivot, 1.15, 0, 0, a);
    } else {
      lerpRot(rig.rightArmPivot, -0.52, -0.14, 0.06, a);
      lerpRot(rig.leftArmPivot, -0.52, 0.22, -0.08, a);
      lerpRot(rig.weaponPivot, 1.48, 0, 0, a);
    }

    // FPV Strike Drone launches (Top 3-0+, Tier 6)
    if (st.fpvCount > 0 && this.phase === 'playing') {
      t.fpvTimer = Math.max(0, (t.fpvTimer ?? st.fpvCooldown) - dt);
      if (t.fpvTimer <= 0) {
        const candidates = this.enemies
          .filter(
            (e) =>
              e.hp > 0 &&
              Math.hypot(e.x - t.x, e.z - t.z) <= effRange + 6 &&
              (!ENEMY_STATS[e.type].hidden || effHidden || e.revealedTimer > 0)
          )
          .sort((aE, bE) => bE.hp - aE.hp);
        if (candidates.length > 0) {
          for (let i = 0; i < st.fpvCount; i++) {
            const tgt = candidates[i % candidates.length];
            const fpvRig = createDroneUnitModel('fpv');
            const sx = t.x + (i - (st.fpvCount - 1) / 2) * 0.9;
            const sy = t.y + 3.1;
            const sz = t.z;
            fpvRig.rootPivot.position.set(sx, sy, sz);
            this.scene.add(fpvRig.rootPivot);
            this.fpvDrones.push({
              ownerId: t.id,
              rig: fpvRig,
              x: sx,
              y: sy,
              z: sz,
              targetEnemyId: tgt.id,
              damage: st.fpvDamage,
              splashRadius: st.fpvSplash,
              speed: t.tier6 || t.topTier >= 5 ? 25 : 21,
              life: 5.0,
            });
          }
          this.audio.playGunshot(false);
          t.fpvTimer = st.fpvCooldown;
        }
      }
    }

    // Update each orbiting drone belonging to this operator
    let microRef: (typeof this.operatorDrones)[number] | undefined;
    for (const d of this.operatorDrones) {
      if (d.ownerId !== t.id) continue;
      if (d.kind === 'micro') microRef = d;
      for (const r of d.rig.rotors) r.rotation.y += dt * (d.kind === 'reaper' ? 28 : 34);
      d.flashTimer = Math.max(0, d.flashTimer - dt);
      this.pulseMuzzleFlash(d.rig.muzzleFlash, d.flashTimer, 0.055, d.kind === 'reaper' ? 0.85 : 0.52);

      d.orbitAngle += dt * (d.kind === 'reaper' ? 1.1 : d.kind === 'gunship' ? 1.35 : 1.75);
      const orbitR = d.kind === 'reaper' || d.kind === 'gunship' ? 3.2 : d.kind === 'thermal' || d.kind === 'solaris' ? 3.6 : 2.35;
      const hoverH = d.kind === 'reaper' ? 6.2 : d.kind === 'gunship' ? 5.6 : d.kind === 'thermal' || d.kind === 'solaris' ? 5.1 : 4.2;
      const desiredX = anchorX + Math.cos(d.orbitAngle) * orbitR;
      const desiredZ = anchorZ + Math.sin(d.orbitAngle) * orbitR;
      const clampedDist = Math.hypot(desiredX - t.x, desiredZ - t.z);
      const tx = clampedDist > effRange * 0.92 ? t.x + ((desiredX - t.x) / clampedDist) * effRange * 0.92 : desiredX;
      const tz = clampedDist > effRange * 0.92 ? t.z + ((desiredZ - t.z) / clampedDist) * effRange * 0.92 : desiredZ;
      const ty = Math.max(t.y, 0) + hoverH + Math.sin(this.simTime * 3.1 + d.orbitAngle) * 0.22;

      const follow = 1 - Math.exp(-3.6 * dt);
      d.x = THREE.MathUtils.lerp(d.x, tx, follow);
      d.y = THREE.MathUtils.lerp(d.y, ty, follow);
      d.z = THREE.MathUtils.lerp(d.z, tz, follow);
      d.rig.rootPivot.position.set(d.x, d.y, d.z);

      if (d.kind === 'micro') {
        if (d.reloading) {
          d.reloadTimer -= dt * this.getReloadSpeedMultiplier(t.x, t.z);
          if (d.reloadTimer <= 0) {
            d.reloading = false;
            d.ammo = st.maxAmmo;
          }
          continue;
        }
        const tgt = this.findTarget(t.x, t.z, effRange, t.priority, effHidden, st.flyingDetection);
        if (tgt) {
          d.rig.rootPivot.rotation.y = lerpAngle(d.rig.rootPivot.rotation.y, Math.atan2(tgt.x - d.x, tgt.z - d.z), 1 - Math.exp(-12 * dt));
          d.cooldown -= dt;
          if (d.cooldown <= 0) {
            d.cooldown = 1 / st.fireRate;
            d.ammo = Math.max(0, d.ammo - 1);
            d.flashTimer = 0.05;
            d.rig.muzzlePoint.getWorldPosition(_vecA);
            this.spawnMuzzleFlashParticles(_vecA.x, _vecA.y, _vecA.z, tgt.x - _vecA.x, tgt.y + 1.0 - _vecA.y, tgt.z - _vecA.z, 0x38bdf8, 0.35, false);
            this.audio.playGunshot(false);
            this.spawnProjectile({
              x: _vecA.x,
              y: _vecA.y,
              z: _vecA.z,
              tx: tgt.x,
              ty: tgt.y + (tgt.flying ? 0 : 1.0),
              tz: tgt.z,
              speed: 58,
              damage: st.damage,
              splashRadius: 0,
              targetEnemyId: tgt.id,
              targetUnitId: null,
              ownerTowerId: t.id,
              isEnemyShot: false,
              isRocket: false,
            });
            if (d.ammo <= 0) {
              d.reloading = true;
              d.reloadTimer = st.reloadTime;
            }
          }
        }
      } else if (d.kind === 'gunship' || d.kind === 'reaper') {
        const tgt = this.findTarget(t.x, t.z, effRange + 2, t.priority, effHidden, true);
        if (tgt) {
          d.rig.rootPivot.rotation.y = lerpAngle(d.rig.rootPivot.rotation.y, Math.atan2(tgt.x - d.x, tgt.z - d.z), 1 - Math.exp(-10 * dt));
          d.cooldown -= dt;
          if (d.cooldown <= 0) {
            d.cooldown = 1 / Math.max(1, st.gunshipFireRate);
            d.flashTimer = 0.05;
            d.rig.muzzlePoint.getWorldPosition(_vecA);
            this.spawnProjectile({
              x: _vecA.x,
              y: _vecA.y,
              z: _vecA.z,
              tx: tgt.x,
              ty: tgt.y + (tgt.flying ? 0 : 1.1),
              tz: tgt.z,
              speed: 62,
              damage: st.gunshipBulletDamage,
              splashRadius: 0,
              targetEnemyId: tgt.id,
              targetUnitId: null,
              ownerTowerId: t.id,
              isEnemyShot: false,
              isRocket: false,
              armorPiercing: d.kind === 'reaper',
            });
          }
          d.rocketTimer -= dt;
          if (d.rocketTimer <= 0 && st.gunshipRocketCount > 0) {
            d.rocketTimer = st.gunshipRocketInterval;
            d.rig.muzzlePoint.getWorldPosition(_vecA);
            for (let rIdx = 0; rIdx < st.gunshipRocketCount; rIdx++) {
              const offset = (rIdx - (st.gunshipRocketCount - 1) / 2) * 0.55;
              this.spawnProjectile({
                x: _vecA.x + offset,
                y: _vecA.y - 0.15,
                z: _vecA.z,
                tx: tgt.x,
                ty: tgt.y + (tgt.flying ? 0 : 0.9),
                tz: tgt.z,
                speed: 38,
                damage: st.gunshipRocketDamage,
                splashRadius: d.kind === 'reaper' ? 3.8 : 2.9,
                targetEnemyId: tgt.id,
                targetUnitId: null,
                ownerTowerId: t.id,
                isEnemyShot: false,
                isRocket: true,
                isHoming: true,
                armorPiercing: true,
              });
            }
          }
        }
      } else if (d.kind === 'thermal' || d.kind === 'solaris') {
        const tgt = this.findTarget(t.x, t.z, effRange + 2, 'strongest', true, false);
        if (tgt) {
          d.rig.rootPivot.rotation.y = lerpAngle(d.rig.rootPivot.rotation.y, Math.atan2(tgt.x - d.x, tgt.z - d.z), 1 - Math.exp(-9 * dt));
          d.dropTimer -= dt;
          if (d.dropTimer <= 0) {
            d.dropTimer = st.dropInterval;
            this.spawnNapalmPool(
              t.id,
              tgt.x,
              tgt.z,
              st.dropRadius,
              st.dropDuration,
              st.dropPoolDps,
              st.burnDps,
              st.burnDuration
            );
            this.spawnBurstParticles(tgt.x, 0.5, tgt.z, d.kind === 'solaris' ? 0xfbbf24 : 0xf97316, 10, 4.2);
            if (st.tagBonus > 0) {
              for (const e of this.enemies) {
                if (e.hp > 0 && Math.hypot(e.x - tgt.x, e.z - tgt.z) <= st.dropRadius + 1.2) {
                  e.tagBonus = Math.max(e.tagBonus, st.tagBonus);
                  e.tagTimer = Math.max(e.tagTimer, st.burnDuration + 1.5);
                }
              }
            }
          }
        }
      }
    }

    if (microRef) {
      t.ammo = microRef.ammo;
      t.reloading = microRef.reloading;
      t.reloadTimer = microRef.reloadTimer;
    }
  }

  private updateFpvDrones(dt: number) {
    for (let i = this.fpvDrones.length - 1; i >= 0; i--) {
      const d = this.fpvDrones[i];
      d.life -= dt;
      for (const r of d.rig.rotors) r.rotation.y += dt * 42;
      let target = d.targetEnemyId !== null ? this.enemies.find((e) => e.id === d.targetEnemyId && e.hp > 0) : undefined;
      if (!target) {
        target = this.enemies
          .filter((e) => e.hp > 0)
          .sort((aE, bE) => Math.hypot(aE.x - d.x, aE.z - d.z) - Math.hypot(bE.x - d.x, bE.z - d.z))[0];
        d.targetEnemyId = target ? target.id : null;
      }

      if (!target || d.life <= 0) {
        this.scene.remove(d.rig.rootPivot);
        disposeObject3D(d.rig.rootPivot);
        this.fpvDrones.splice(i, 1);
        continue;
      }

      const tx = target.x;
      const ty = target.y + (target.flying ? 0.2 : 1.0);
      const tz = target.z;
      const dx = tx - d.x;
      const dy = ty - d.y;
      const dz = tz - d.z;
      const dist = Math.max(0.001, Math.hypot(dx, dy, dz));
      const step = d.speed * dt;
      d.x += (dx / dist) * Math.min(step, dist);
      d.y += (dy / dist) * Math.min(step, dist);
      d.z += (dz / dist) * Math.min(step, dist);
      d.rig.rootPivot.position.set(d.x, d.y, d.z);
      d.rig.rootPivot.lookAt(tx, ty, tz);

      if (dist <= 1.2) {
        this.audio.playExplosion();
        this.spawnBurstParticles(d.x, d.y, d.z, 0xf97316, 16, 6.0);
        this.spawnBurstParticles(d.x, d.y + 0.3, d.z, 0xfef08a, 8, 4.2);
        this.camShake = Math.max(this.camShake, 0.22);
        for (const e of this.enemies) {
          if (e.hp > 0) {
            const ed = Math.hypot(e.x - d.x, e.z - d.z);
            if (ed <= d.splashRadius) {
              const dmg = applyBlastFalloff(d.damage, ed, ed <= AOE_CORE_RADIUS);
              this.damageEnemy(e, dmg, d.ownerId, '#fb923c', false, 'rocket', true, 'blast');
            }
          }
        }
        this.scene.remove(d.rig.rootPivot);
        disposeObject3D(d.rig.rootPivot);
        this.fpvDrones.splice(i, 1);
      }
    }
  }

  private updateHeadhunterTower(t: TowerEntity, rig: HeadhunterRig, dt: number) {
    const st = getHeadhunterStats(t.topTier, 0);
    const aura = this.getRadarAura(t.x, t.z, t.type);
    const stanceInfo = this.getTowerStanceInfo(t);
    const effRange = st.range * aura.rangeMult * stanceInfo.rangeMult;
    const effHidden = st.hiddenDetection || aura.hidden;
    const stacks = Math.min(t.trophyStacks ?? 0, st.maxTrophyStacks);
    const stackMult = 1 + stacks * st.stackDamageBonus;

    // Advance attack cooldown & tattered mantle flutter every frame (even between targets)
    t.cooldown = Math.max(0, t.cooldown - dt);
    t.bobPhase += dt;
    rig.capePivot.rotation.x = 0.08 + Math.sin(t.bobPhase * 2.2) * 0.08;
    const baseGlow = t.topTier >= 5 ? 2.4 : t.topTier >= 3 ? 1.9 : t.topTier >= 1 ? 1.5 : 1.3;
    (rig.bladeGlowMat as THREE.MeshToonMaterial).emissiveIntensity = baseGlow + Math.min(1.4, stacks * 0.03);

    // Animate weighty two-handed horizontal/diagonal cleave swing & dual-tone crescent slash arc
    const arcMat = rig.slashArc.material as THREE.MeshBasicMaterial;
    const innerArc = rig.slashArc.children[0] as THREE.Mesh | undefined;
    const innerArcMat = innerArc?.material as THREE.MeshBasicMaterial | undefined;
    const swingDur = 0.34;
    if ((t.slashAnimTimer ?? 0) > 0) {
      t.slashAnimTimer = Math.max(0, (t.slashAnimTimer ?? 0) - dt);
      const prog = 1 - (t.slashAnimTimer ?? 0) / swingDur; // 0 -> 1 over cleave
      const fade = Math.max(0, 1 - prog);
      const dir = t.slashSwingDir ?? 1;
      arcMat.opacity = Math.min(1, fade * 1.15) * 0.88;
      if (innerArcMat) innerArcMat.opacity = Math.min(1, fade * 1.25) * 0.72;
      rig.slashArc.rotation.z = (-0.55 + prog * 1.85) * dir;
      rig.slashArc.scale.setScalar(0.95 + prog * 0.32);

      // Eased torso twist + both arms driving the heavy two-handed cleaver across the body
      const swingCurve = Math.sin(Math.min(1, prog * 1.25) * Math.PI * 0.5);
      const followYaw = (-0.55 + swingCurve * 1.18) * dir;
      const swingK = 1 - Math.exp(-26 * dt);
      rig.torsoPivot.rotation.y = THREE.MathUtils.lerp(rig.torsoPivot.rotation.y, t.angleY + followYaw, swingK);
      rig.torsoPivot.rotation.x = THREE.MathUtils.lerp(rig.torsoPivot.rotation.x, 0.22 * fade, swingK);
      rig.rightArmPivot.rotation.set(
        THREE.MathUtils.lerp(rig.rightArmPivot.rotation.x, -1.06 + prog * 0.28, swingK),
        THREE.MathUtils.lerp(rig.rightArmPivot.rotation.y, -0.68 * dir + swingCurve * 0.92 * dir, swingK),
        THREE.MathUtils.lerp(rig.rightArmPivot.rotation.z, -0.44 * dir, swingK)
      );
      rig.leftArmPivot.rotation.set(
        THREE.MathUtils.lerp(rig.leftArmPivot.rotation.x, -1.16 + prog * 0.24, swingK),
        THREE.MathUtils.lerp(rig.leftArmPivot.rotation.y, 0.52 * dir - swingCurve * 0.42 * dir, swingK),
        THREE.MathUtils.lerp(rig.leftArmPivot.rotation.z, 0.28 * dir, swingK)
      );
      rig.weaponPivot.rotation.set(
        THREE.MathUtils.lerp(rig.weaponPivot.rotation.x, 0.48, swingK),
        THREE.MathUtils.lerp(rig.weaponPivot.rotation.y, 0.28 * dir, swingK),
        THREE.MathUtils.lerp(rig.weaponPivot.rotation.z, 0.16 * dir, swingK)
      );
    } else {
      arcMat.opacity = 0;
      if (innerArcMat) innerArcMat.opacity = 0;
      const rec = 1 - Math.exp(-10 * dt);
      rig.rightArmPivot.rotation.x = THREE.MathUtils.lerp(rig.rightArmPivot.rotation.x, -0.88, rec);
      rig.rightArmPivot.rotation.y = THREE.MathUtils.lerp(rig.rightArmPivot.rotation.y, -0.34, rec);
      rig.rightArmPivot.rotation.z = THREE.MathUtils.lerp(rig.rightArmPivot.rotation.z, -0.18, rec);
      rig.leftArmPivot.rotation.x = THREE.MathUtils.lerp(rig.leftArmPivot.rotation.x, -1.02, rec);
      rig.leftArmPivot.rotation.y = THREE.MathUtils.lerp(rig.leftArmPivot.rotation.y, 0.58, rec);
      rig.leftArmPivot.rotation.z = THREE.MathUtils.lerp(rig.leftArmPivot.rotation.z, 0.24, rec);
      rig.weaponPivot.rotation.x = THREE.MathUtils.lerp(rig.weaponPivot.rotation.x, 0.32, rec);
      rig.weaponPivot.rotation.y = THREE.MathUtils.lerp(rig.weaponPivot.rotation.y, 0.14, rec);
      rig.weaponPivot.rotation.z = THREE.MathUtils.lerp(rig.weaponPivot.rotation.z, 0.06, rec);
      rig.torsoPivot.rotation.x = THREE.MathUtils.lerp(rig.torsoPivot.rotation.x, 0, rec);
    }

    // LV 5 Apex Passive: Continuous 25% Slow Aura across Range 7 affecting ALL enemies INCLUDING Major Bosses
    if (st.slowAuraAffectsBoss && st.slowFraction > 0) {
      for (const e of this.enemies) {
        if (e.hp <= 0) continue;
        if (Math.hypot(e.x - t.x, e.z - t.z) <= effRange) {
          e.slowTimer = Math.max(e.slowTimer, st.slowDuration);
          e.slowMult = Math.min(e.slowMult, 1 - st.slowFraction);
        }
      }
    }

    const target = this.findTarget(t.x, t.z, effRange, t.priority, effHidden, st.flyingDetection);
    if (!target) return;

    const desiredAngle = Math.atan2(target.x - t.x, target.z - t.z);
    const angleDiff = Math.atan2(Math.sin(desiredAngle - t.angleY), Math.cos(desiredAngle - t.angleY));
    t.angleY += angleDiff * Math.min(1, dt * 14 * stanceInfo.turnSpeedMult);
    if ((t.slashAnimTimer ?? 0) <= 0) {
      rig.torsoPivot.rotation.y = t.angleY;
    }

    if (t.cooldown > 0) return;

    const isHhM3 = getMasteryTier(this.profile, 'headhunter') >= 3;
    t.cooldown = Math.max(0.18, st.cooldown / Math.max(0.2, stanceInfo.fireRateMult * (isHhM3 ? 1.2 : 1.0)));
    t.slashAnimTimer = swingDur;
    t.slashSwingDir = -(t.slashSwingDir ?? 1);
    const swingCount = (t.headhunterCritCount ?? 0) + 1;
    const isCrit = swingCount >= st.critEvery;
    t.headhunterCritCount = isCrit ? 0 : swingCount;
    // Flash crisp cryo-cyan/crimson on regular cleaves, radiant violet-crimson on 5th-swing Crit
    arcMat.color.setHex(isCrit ? 0xc084fc : 0x22d3ee);
    if (innerArcMat) innerArcMat.color.setHex(isCrit ? 0xf43f5e : 0xef4444);
    this.audio.playHeadhunterSlash(1);
    this.spawnBurstParticles(
      target.x,
      target.y + 1.25,
      target.z,
      isCrit ? 0xf43f5e : 0x67e8f9,
      this.effectsQuality === 'high' ? 8 : 3,
      4.4
    );

    // Wide sweeping cleave arc centered on Headhunter — hits ALL enemies inside Range 7
    const cleaveHalfAngle = Math.PI * 0.62;
    const targets: EnemyEntity[] = [target];
    for (const e of this.enemies) {
      if (e.id === target.id || e.hp <= 0) continue;
      if (e.hidden && !effHidden && e.revealedTimer <= 0) continue;
      if (e.flying && !st.flyingDetection) continue;
      const dist = Math.hypot(e.x - t.x, e.z - t.z);
      if (dist > effRange) continue;
      const eAng = Math.atan2(e.x - t.x, e.z - t.z);
      const relAng = Math.abs(Math.atan2(Math.sin(eAng - desiredAngle), Math.cos(eAng - desiredAngle)));
      if (relAng <= cleaveHalfAngle) {
        targets.push(e);
      }
    }

    for (const enemy of targets) {
      const est = ENEMY_STATS[enemy.type];
      const archetypes = classifyEnemyArchetypes(enemy.type, est);
      const hasArmoredOrShielded =
        archetypes.includes('armored') ||
        archetypes.includes('shielded') ||
        archetypes.includes('bio') ||
        est.armor > 0 ||
        !!est.lightFireResist ||
        !!est.radioactiveResist ||
        !!est.burstResist;

      if (isCrit && enemy.id === target.id) {
        this.addFloatingText(enemy.x, enemy.y + 4.5, enemy.z, 'CRIT!', '#f43f5e', 1.2);
      }

      let strikeDmg = st.damage;
      if (hasArmoredOrShielded) {
        strikeDmg *= st.defenseBonusMult; // 2.0x vs Armored, Shielded & Bio-Juggernaut
      }
      if (isCrit) {
        strikeDmg *= st.critMult; // Stacks to 4.0x vs Armored/Defense (1,600 DMG at LV 5)
      }

      // Use collision damage type while bypassing ground collision penalty vs armored/bio for Headhunter's 2x execution rule
      this.damageEnemy(
        enemy,
        Math.round(strikeDmg),
        t.id,
        isCrit ? '#f43f5e' : hasArmoredOrShielded ? '#22d3ee' : '#7dd3fc',
        false,
        'bullet',
        true,
        'collision'
      );
      this.spawnBurstParticles(
        enemy.x,
        enemy.y + 1.6,
        enemy.z,
        isCrit ? 0xf43f5e : 0x22d3ee,
        isCrit ? 10 : 6,
        isCrit ? 5.6 : 4.2
      );
    }
  }

  private createLeviathanBeamObj() {
    const group = new THREE.Group();
    const outerGeo = new THREE.CylinderGeometry(0.15, 0.15, 1, 8, 1, true);
    const glowMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.45,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const outer = new THREE.Mesh(outerGeo, glowMat);
    const innerGeo = new THREE.CylinderGeometry(0.055, 0.055, 1, 6, 1, true);
    const coreMat = new THREE.MeshBasicMaterial({
      color: 0xe0f2fe,
      transparent: true,
      opacity: 0.96,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const inner = new THREE.Mesh(innerGeo, coreMat);
    group.add(outer, inner);
    group.visible = false;
    this.scene.add(group);

    const tipGeo = new THREE.SphereGeometry(0.28, 8, 8);
    const tipMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const tip = new THREE.Mesh(tipGeo, tipMat);
    tip.visible = false;
    this.scene.add(tip);

    return { group, glowMat, coreMat, tipMat, tip };
  }

  private positionLeviathanBeam(
    beam: NonNullable<TowerEntity['leviathanBeam1']>,
    x1: number,
    y1: number,
    z1: number,
    x2: number,
    y2: number,
    z2: number,
    hex: number,
    coreHex: number,
    pulseScale: number
  ) {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const dz = z2 - z1;
    const len = Math.max(0.05, Math.hypot(dx, dy, dz));
    beam.group.visible = true;
    beam.group.position.set((x1 + x2) * 0.5, (y1 + y2) * 0.5, (z1 + z2) * 0.5);
    _vecD.set(dx / len, dy / len, dz / len);
    beam.group.quaternion.setFromUnitVectors(_upVec, _vecD);
    beam.group.scale.set(pulseScale, len, pulseScale);
    beam.glowMat.color.setHex(hex);
    beam.coreMat.color.setHex(coreHex);
    beam.tip.visible = true;
    beam.tip.position.set(x2, y2, z2);
    beam.tip.scale.setScalar(0.85 + pulseScale * 0.35);
    beam.tipMat.color.setHex(hex);
  }

  private hideLeviathanBeams(t: TowerEntity) {
    for (const b of [t.leviathanBeam1, t.leviathanBeam2, t.leviathanBeam3]) {
      if (b) {
        b.group.visible = false;
        b.tip.visible = false;
      }
    }
  }

  private disposeLeviathanBeams(t: TowerEntity) {
    for (const b of [t.leviathanBeam1, t.leviathanBeam2, t.leviathanBeam3]) {
      if (!b) continue;
      this.scene.remove(b.group);
      this.scene.remove(b.tip);
      disposeObject3D(b.group);
      b.tip.geometry.dispose();
      b.tipMat.dispose();
    }
    t.leviathanBeam1 = undefined;
    t.leviathanBeam2 = undefined;
    t.leviathanBeam3 = undefined;
  }

  private updateLeviathanTower(t: TowerEntity, rig: LeviathanRig, dt: number) {
    const st = getLeviathanStats(t.topTier, t.bottomTier);
    const aura = this.getRadarAura(t.x, t.z, t.type);
    const effRange = st.range * aura.rangeMult;
    const effHidden = st.hiddenDetection || aura.hidden;
    const rawMode = t.leviathanMode ?? 'pressure_shards';
    const mode: 'pressure_shards' | 'freezing_beam' | 'thermal_rupture' =
      rawMode === 'thermal_rupture' && !st.thermalUnlocked
        ? 'pressure_shards'
        : rawMode === 'freezing_beam' && !st.freezingUnlocked
        ? 'pressure_shards'
        : rawMode;

    if ((t.tidalJudgementTimer ?? 0) > 0) {
      t.tidalJudgementTimer = Math.max(0, (t.tidalJudgementTimer ?? 0) - dt);
    }
    if ((t.tidalJudgementCooldown ?? 0) > 0) {
      t.tidalJudgementCooldown = Math.max(0, (t.tidalJudgementCooldown ?? 0) - dt);
    }
    const tidalActive = (t.tidalJudgementTimer ?? 0) > 0;

    const modeColor = (m: 'pressure_shards' | 'freezing_beam' | 'thermal_rupture') =>
      m === 'thermal_rupture' ? 0xf97316 : m === 'freezing_beam' ? 0x67e8f9 : 0x0ea5e9;
    const modeCore = (m: 'pressure_shards' | 'freezing_beam' | 'thermal_rupture') =>
      m === 'thermal_rupture' ? 0xfef08a : m === 'freezing_beam' ? 0xffffff : 0xbae6fd;

    const glowHex = tidalActive ? 0x38bdf8 : modeColor(mode);
    rig.glowMat.color.setHex(glowHex);
    rig.glowMat.emissive.setHex(glowHex);
    rig.glowMat.emissiveIntensity = tidalActive ? 3.8 : 2.3;
    rig.rotaryBarrel.rotation.z += dt * (tidalActive ? 24 : mode === 'pressure_shards' ? 14 : 9.5);
    t.cooldown = Math.max(0, t.cooldown - dt);

    const target = this.findTarget(t.x, t.z, effRange, t.priority, effHidden, st.flyingDetection);
    if (!target) {
      rig.muzzleFlash.visible = false;
      this.hideLeviathanBeams(t);
      return;
    }

    const desiredAngle = Math.atan2(target.x - t.x, target.z - t.z);
    t.angleY = lerpAngle(t.angleY, desiredAngle, 1 - Math.exp(-12 * dt));
    rig.torsoPivot.rotation.y = t.angleY;

    // Continuous pressurized hydro-lance beam shifting color by mode (wide tricolor vortex during Tidal Judgement!)
    rig.muzzlePoint.getWorldPosition(_vecA);
    if (!t.leviathanBeam1) t.leviathanBeam1 = this.createLeviathanBeamObj();
    const pulse = 0.88 + Math.sin(this.simTime * 30 + t.id) * 0.22;
    rig.muzzleFlash.visible = true;

    if (tidalActive) {
      const spin = this.simTime * 11 + t.id;
      const spread = 0.26;
      this.positionLeviathanBeam(
        t.leviathanBeam1,
        _vecA.x + Math.cos(spin) * spread,
        _vecA.y + Math.sin(spin) * spread,
        _vecA.z,
        target.x,
        target.y + 1.4,
        target.z,
        0x0ea5e9,
        0xe0f2fe,
        pulse * 1.45
      );
      if (!t.leviathanBeam2) t.leviathanBeam2 = this.createLeviathanBeamObj();
      this.positionLeviathanBeam(
        t.leviathanBeam2,
        _vecA.x + Math.cos(spin + 2.094) * spread,
        _vecA.y + Math.sin(spin + 2.094) * spread,
        _vecA.z,
        target.x,
        target.y + 1.4,
        target.z,
        0x67e8f9,
        0xffffff,
        pulse * 1.25
      );
      if (!t.leviathanBeam3) t.leviathanBeam3 = this.createLeviathanBeamObj();
      this.positionLeviathanBeam(
        t.leviathanBeam3,
        _vecA.x + Math.cos(spin + 4.188) * spread,
        _vecA.y + Math.sin(spin + 4.188) * spread,
        _vecA.z,
        target.x,
        target.y + 1.4,
        target.z,
        0xf97316,
        0xfef08a,
        pulse * 1.32
      );
    } else {
      this.positionLeviathanBeam(
        t.leviathanBeam1,
        _vecA.x,
        _vecA.y,
        _vecA.z,
        target.x,
        target.y + 1.4,
        target.z,
        modeColor(mode),
        modeCore(mode),
        mode === 'thermal_rupture' ? pulse * 1.15 : mode === 'freezing_beam' ? pulse * 1.05 : pulse * 0.96
      );
      if (t.leviathanBeam2) {
        t.leviathanBeam2.group.visible = false;
        t.leviathanBeam2.tip.visible = false;
      }
      if (t.leviathanBeam3) {
        t.leviathanBeam3.group.visible = false;
        t.leviathanBeam3.tip.visible = false;
      }
    }

    if (t.cooldown > 0) return;
    t.cooldown = st.cooldown;

    const est = ENEMY_STATS[target.type];
    const isThermalFoe = isFireOrThermalEnemy(target.type, est, target.burnTimer);
    const useShards = tidalActive || (st.shardsUnlocked && mode === 'pressure_shards');
    const useFreeze = tidalActive || (st.freezingUnlocked && mode === 'freezing_beam');
    const useThermal = tidalActive || (st.thermalUnlocked && mode === 'thermal_rupture');

    let dmg = useShards ? st.shardsDamage : st.damage;
    // Water damage type: +25% bonus dmg & extra 20% cooling slow vs burning/thermal Fire enemies
    if (isThermalFoe) {
      dmg = Math.round(dmg * st.fireBonusMult);
    }

    if (useFreeze) {
      const slowPct = Math.min(0.75, st.freezeSlowFraction + (isThermalFoe ? st.fireExtraSlow : 0));
      target.slowTimer = Math.max(target.slowTimer, 2.2);
      target.slowMult = Math.min(target.slowMult, 1 - slowPct);
      if (!est.isBoss) {
        target.freezeProgress = (target.freezeProgress ?? 0) + 1 / st.freezeStacksToSolid;
        if (target.freezeProgress >= 1.0) {
          target.freezeProgress = 0;
          target.freezeTimer = Math.max(target.freezeTimer ?? 0, st.freezeDuration);
          this.addFloatingText(target.x, target.y + 3.8, target.z, 'FROZEN!', '#67e8f9', 0.95);
        }
      }
    } else if (isThermalFoe) {
      target.slowTimer = Math.max(target.slowTimer, 1.8);
      target.slowMult = Math.min(target.slowMult, 1 - st.fireExtraSlow);
    }

    if (useThermal) {
      target.shredTimer = Math.max(target.shredTimer ?? 0, 4.0);
      target.shredAmount = Math.max(target.shredAmount ?? 0, st.thermalDefShred);
      target.burnTimer = Math.max(target.burnTimer, 2.2);
      target.burnDps = Math.max(target.burnDps, Math.round(st.damage * 0.45));
    }

    const hitColor = tidalActive
      ? '#38bdf8'
      : mode === 'thermal_rupture'
      ? '#fb923c'
      : mode === 'freezing_beam'
      ? '#67e8f9'
      : '#38bdf8';

    this.damageEnemy(target, Math.round(dmg), t.id, hitColor, false, 'bullet', false, 'water');
    if (Math.random() < 0.65 || tidalActive) {
      this.spawnBurstParticles(
        target.x,
        target.y + 1.3,
        target.z,
        tidalActive ? 0x67e8f9 : modeColor(mode),
        tidalActive ? 6 : 3,
        tidalActive ? 4.4 : 3.2
      );
    }
  }

  private updateScrapyardTower(t: TowerEntity, dt: number) {
    const st = getScrapyardStats(t.topTier, t.bottomTier);
    const spawnRateMult = getMasterySpawnRateMult(this.profile, 'scrapyard');
    t.spawnTimer -= dt * spawnRateMult;
    if (t.spawnTimer <= 0) {
      const alive = this.units.filter((u) => u.ownerId === t.id).length;
      if (alive < st.maxAlive) {
        // Single-unit sequential spawner rule
        this.spawnBarracksUnit(
          t,
          st.unitType,
          st.unitType === 'scrap_warrig' ? 'tank' : 'squad',
          0,
          0,
          0,
          0,
          { overrideHp: st.overrideHp }
        );
        t.spawnTimer = st.spawnInterval;
      } else {
        t.spawnTimer = 1.0;
      }
    }
  }

  private updateStrikeTeamTower(t: TowerEntity, dt: number) {
    if (this.phase !== 'playing' || t.hp <= 0) return;
    const slots = getStrikeTeamSlots(t.topTier);
    if (!t.vstTimers) t.vstTimers = {};
    const spawnRateMult = getMasterySpawnRateMult(this.profile, 'strike_team');
    const effDt = dt * spawnRateMult;
    let spawnedThisTick = false;
    for (let i = 0; i < slots.length; i++) {
      const slot = slots[i];
      if (t.vstTimers[slot.id] === undefined) {
        t.vstTimers[slot.id] = 1.0 + i * 0.85;
      }
      const alive = this.units.filter((u) => {
        if (u.ownerId !== t.id || u.hp <= 0) return false;
        if (slot.id === 'assaulter') return u.type === 'vst_assaulter' || u.type === 'vst_ghost';
        if (slot.id === 'breacher') return u.type === 'vst_breacher' || u.type === 'vst_murker_breacher';
        if (slot.id === 'marksman') return u.type === 'vst_marksman' || u.type === 'vst_silencer_sniper';
        if (slot.id === 'truck') return u.type === 'vst_ram_truck' || u.type === 'vst_shredder_guntruck';
        if (slot.id === 'tank') return u.type === 'vst_abrams_mbt' || u.type === 'vst_sepv3_mbt';
        if (slot.id === 'goliath') return u.type === 'vst_goliath_mk1' || u.type === 'vst_goliath_mk2';
        return u.type === slot.unitType;
      }).length;
      if (alive >= slot.maxAlive) {
        t.vstTimers[slot.id] = Math.min(t.vstTimers[slot.id], 0.8);
        continue;
      }
      t.vstTimers[slot.id] = Math.max(0, t.vstTimers[slot.id] - effDt);
      if (t.vstTimers[slot.id] <= 0 && !spawnedThisTick) {
        const cat: 'squad' | 'rail' | 'tank' | 'special' =
          slot.id === 'assaulter' ? 'squad' : slot.id === 'marksman' ? 'rail' : slot.id === 'truck' || slot.id === 'tank' ? 'tank' : 'special';
        this.spawnBarracksUnit(t, slot.unitType, cat, 0, (i % 3) * 0.45, 0, 0, {
          roleTag: slot.id,
          label: slot.label,
        });
        t.vstTimers[slot.id] = slot.interval;
        spawnedThisTick = true;
      }
    }
  }

  private updateVoidMinerTower(t: TowerEntity, rig: VoidMinerRig, dt: number) {
    // Active immediately from Wave 1 (old Wave 11 restriction removed)
    rig.rootPivot.visible = true;
    const st = getVoidMinerStats(t.topTier, 0);
    const aura = this.getRadarAura(t.x, t.z, t.type);
    const effRange = st.range * aura.rangeMult;
    const effHidden = st.hiddenDetection || aura.hidden;

    // Subtle idle spin, blazing fast spin while drilling an enemy!
    const target = this.findTarget(t.x, t.z, effRange, t.priority, effHidden, st.flyingDetection);
    rig.drillCone.rotation.z += dt * (target ? 30.0 : 4.5);
    t.cooldown = Math.max(0, t.cooldown - dt);

    if (!target) {
      t.noTargetTimer = (t.noTargetTimer ?? 0) + dt;
      return;
    }
    t.noTargetTimer = 0;

    const desiredAngle = Math.atan2(target.x - t.x, target.z - t.z);
    t.angleY = lerpAngle(t.angleY, desiredAngle, Math.min(1, dt * 14));
    rig.upperBody.rotation.y = t.angleY;

    if (t.cooldown > 0) return;
    t.cooldown = st.cooldown;
    t.voidEssence = (t.voidEssence ?? 0) + st.essencePerHit;

    // Rapid melee void drill hit — Ignore Max Damage enforced inside damageEnemy
    this.damageEnemy(target, st.damage, t.id, '#e879f9', false, 'bullet', true, 'collision');
    if (Math.random() < 0.45) {
      this.spawnBurstParticles(target.x, target.y + 1.0, target.z, 0xd946ef, 3, 3.2);
    }
  }

  private updateArbalistTower(t: TowerEntity, rig: ArbalistRig, dt: number) {
    const st = getArbalistStats(t.topTier, 0);
    const aura = this.getRadarAura(t.x, t.z, t.type);
    const stanceInfo = this.getTowerStanceInfo(t);
    const effRange = st.range * aura.rangeMult * stanceInfo.rangeMult;
    const effHidden = st.hiddenDetection || aura.hidden;

    if (t.reloading) {
      t.reloadTimer -= dt * this.getReloadSpeedMultiplier(t.x, t.z);
      rig.loadedBolt.visible = t.reloadTimer <= 0.35;
      if (t.reloadTimer <= 0) {
        t.reloading = false;
        t.ammo = st.maxAmmo;
        t.cooldown = 0;
        this.audio.playReloadLock();
      }
      return;
    }

    if (t.ammo <= 0 && !t.reloading) {
      t.ammo = st.maxAmmo;
    }

    t.cooldown = Math.max(0, t.cooldown - dt);
    rig.loadedBolt.visible = t.ammo > 0 && t.cooldown <= 0.35;

    const target = this.findTarget(t.x, t.z, effRange, t.priority, effHidden, st.flyingDetection);
    if (!target) return;

    const desiredAngle = Math.atan2(target.x - t.x, target.z - t.z);
    t.angleY = lerpAngle(t.angleY, desiredAngle, Math.min(1, dt * 11 * stanceInfo.turnSpeedMult));
    rig.upperBody.rotation.y = t.angleY;

    if (t.cooldown > 0) return;
    t.ammo = Math.max(0, t.ammo - 1);
    rig.loadedBolt.visible = false;

    rig.muzzlePoint.getWorldPosition(_vecA);
    this.audio.playArbalistTwang();
    this.spawnBeam(_vecA.x, _vecA.y, _vecA.z, target.x, target.y + 1.2, target.z, 0xf59e0b, 0.14);
    this.spawnBurstParticles(target.x, target.y + 1.2, target.z, 0xfbbf24, 5, 3.5);

    // Embed 1 explosive bolt per shot (3-bolt rapid burst at Max Level = 3/3 ammo)
    const addedBolts = 1 + getMasteryBurstBonus(this.profile, 'arbalist');
    const curBolts = target.embeddedBolts ?? 0;
    const added = Math.min(addedBolts, Math.max(0, st.maxStacksPerEnemy - curBolts));
    if (added > 0) {
      target.embeddedBolts = curBolts + added;
      target.boltDamage = Math.max(target.boltDamage ?? 0, st.boltExplosionDamage);
      target.boltRadius = Math.max(target.boltRadius ?? 0, st.boltExplosionRadius);
      target.boltStackPct = Math.max(target.boltStackPct ?? 0, st.stackBonusPct);
      target.boltOwnerId = t.id;
      target.boltAp = target.boltAp || st.armorPiercingBlast;
      this.addFloatingText(target.x, target.y + 2.8, target.z, `BOLT x${target.embeddedBolts}`, '#fcd34d', 0.9);
    }

    this.damageEnemy(target, st.damage * addedBolts, t.id, '#fbbf24', false, 'bullet', false);

    if (t.ammo <= 0) {
      t.reloading = true;
      t.reloadTimer = st.reloadTime;
    } else {
      t.cooldown = 1 / (st.fireRate * stanceInfo.fireRateMult);
    }
  }

  private triggerSonicBoom(e: EnemyEntity) {
    const sticks = e.sonicSticks ?? 0;
    if (sticks <= 0) return;
    const dmg = (e.sonicBoomDmg ?? 65) * (1 + (sticks - 1) * 0.55);
    const rad = e.sonicBoomRadius ?? 4.0;
    const slowMult = e.sonicBoomSlowMult ?? 0.5;
    const slowDur = e.sonicBoomSlowDur ?? 3.8;
    const ownerId = e.sonicOwnerId ?? -1;
    e.sonicSticks = 0;
    e.sonicStickTimer = 0;

    this.spawnBurstParticles(e.x, e.y + 1.0, e.z, 0x38bdf8, 16, 7.6);
    this.spawnBurstParticles(e.x, e.y + 1.0, e.z, 0xfde047, 10, 5.8);
    this.audio.playExplosion();
    this.addFloatingText(e.x, e.y + 3.1, e.z, `SONIC BOOM x${sticks}!`, '#38bdf8', 1.12);

    for (const other of this.enemies) {
      if (other.hp <= 0) continue;
      if (Math.hypot(other.x - e.x, other.z - e.z) <= rad) {
        // Slow debuff always applies at full strength even on Sonic-resilient enemies
        other.slowTimer = Math.max(other.slowTimer, slowDur);
        other.slowMult = Math.min(other.slowMult, slowMult);
        this.damageEnemy(other, dmg, ownerId, '#7dd3fc', false, 'bullet', false, 'sonic');
      }
    }
  }

  private updateHideoutTower(t: TowerEntity, rig: HideoutRig, dt: number) {
    const st = getHideoutStats(t.topTier);
    const lvl = t.topTier + 1;
    const aura = this.getRadarAura(t.x, t.z, t.type);
    const effRange = st.range * aura.rangeMult;
    const effHidden = st.hiddenDetection || aura.hidden;

    // 1) 3 Simultaneous Street Syndicate Spawner Slots — tick continuously during Pre-Wave & Intermission!
    let garageOpenWant = 0;
    if (this.phase === 'playing' && t.hp > 0) {
      const slots = getHideoutSlots(t.topTier);
      if (!t.hideoutTimers) t.hideoutTimers = {};
      const spawnRateMult = getMasterySpawnRateMult(this.profile, 'hideout');
      const hpBonusPct = getMasteryTier(this.profile, 'hideout') >= 3 ? 20 : 0;
      const effDt = dt * spawnRateMult;
      let spawnedThisTick = false;

      for (let i = 0; i < slots.length; i++) {
        const slot = slots[i];
        if (t.hideoutTimers[slot.id] === undefined) {
          t.hideoutTimers[slot.id] = 1.0 + i * 0.7;
        }
        if (t.hideoutTimers[slot.id] < 0.85) garageOpenWant = 1.0;

        const alive = this.units.filter((u) => {
          if (u.ownerId !== t.id || u.hp <= 0) return false;
          if (slot.id === 'thug') return u.type === 'hideout_thug' || u.type === 'hideout_vet_thug';
          if (slot.id === 'gunman') return u.type === 'hideout_gunman' || u.type === 'hideout_syn_gunman';
          if (slot.id === 'heavy') {
            return (
              u.type === 'hideout_enforcer' ||
              u.type === 'hideout_boss_enforcer' ||
              u.type === 'hideout_interceptor' ||
              u.type === 'hideout_super_interceptor'
            );
          }
          return u.type === slot.unitType;
        }).length;

        if (alive >= slot.maxAlive) {
          t.hideoutTimers[slot.id] = Math.min(t.hideoutTimers[slot.id], 0.8);
          continue;
        }

        t.hideoutTimers[slot.id] = Math.max(0, t.hideoutTimers[slot.id] - effDt);
        if (t.hideoutTimers[slot.id] <= 0 && !spawnedThisTick) {
          let spawnType: UnitType = slot.unitType;
          let spawnLabel = slot.label;
          let cat: 'squad' | 'rail' | 'tank' | 'special' = 'squad';
          if (slot.id === 'heavy' && slot.altUnitType) {
            const useCar = !!t.hideoutHeavyToggle;
            t.hideoutHeavyToggle = !useCar;
            spawnType = useCar ? slot.altUnitType : slot.unitType;
            spawnLabel = useCar ? (slot.altLabel ?? 'Armored Interceptor') : lvl >= 5 ? 'Syndicate Boss Enforcer' : 'Mob Enforcer';
            cat = useCar ? 'tank' : 'special';
          }
          // Apply Lv. 3 Hollow-Points upgrade to newly spawned Thugs & Gunmen
          const overrideHp =
            lvl >= 3 && lvl < 5 && spawnType === 'hideout_thug'
              ? 150
              : lvl >= 3 && lvl < 5 && spawnType === 'hideout_gunman'
              ? 190
              : undefined;
          const dmgBonus =
            lvl >= 3 && lvl < 5 && spawnType === 'hideout_thug'
              ? 20
              : lvl >= 3 && lvl < 5 && spawnType === 'hideout_gunman'
              ? 12
              : 0;
          this.spawnBarracksUnit(t, spawnType, cat, (i - 1) * 0.45, i * 0.4, hpBonusPct, dmgBonus, {
            roleTag: slot.id,
            label: spawnLabel,
            overrideHp,
          });
          // Ensure Lv. 3+ spawned Thug/Gunman have Hidden Detection immediately
          if (lvl >= 3 && (spawnType === 'hideout_thug' || spawnType === 'hideout_gunman')) {
            const spawned = this.units[this.units.length - 1];
            if (spawned && spawned.ownerId === t.id && spawned.type === spawnType) {
              spawned.hiddenDetection = true;
            }
          }
          t.hideoutTimers[slot.id] = slot.interval;
          spawnedThisTick = true;
          garageOpenWant = 1.0;
        }
      }
      t.spawnTimer = t.hideoutTimers.thug ?? st.slots[0].interval;
    }

    // Rolling steel garage shutter smoothly opens on spawn and closes after
    const targetShutterY = garageOpenWant > 0.5 ? 1.48 : 0.14;
    rig.garageShutter.position.y += (targetShutterY - rig.garageShutter.position.y) * (1 - Math.exp(-6.5 * dt));

    // 2) Crime Boss Guard combat (Auto-9 SMG with live magazine & reload cycle)
    t.cooldown = Math.max(0, t.cooldown - dt);
    t.flashTimer = Math.max(0, t.flashTimer - dt);
    this.pulseMuzzleFlash(rig.muzzleFlash, t.flashTimer, 0.08, st.heavyBullet ? 0.78 : 0.55);

    if (t.reloading) {
      t.reloadTimer -= dt * this.getReloadSpeedMultiplier(t.x, t.z);
      if (t.reloadTimer <= 0) {
        t.reloading = false;
        t.ammo = st.maxAmmo;
        this.audio.playReloadLock();
      }
      return;
    }
    if (t.ammo <= 0) t.ammo = st.maxAmmo;

    const target = this.findTarget(t.x, t.z, effRange, t.priority, effHidden, st.flyingDetection);
    if (!target) return;

    const desiredAngle = Math.atan2(target.x - t.x, target.z - t.z) - t.group.rotation.y;
    t.angleY = lerpAngle(t.angleY, desiredAngle, Math.min(1, dt * 14));
    rig.bossPivot.rotation.y = t.angleY;

    if (t.cooldown > 0 || t.reloading) return;
    t.cooldown = 1 / st.fireRate;
    rig.muzzlePoint.getWorldPosition(_vecA);
    const beamCol = st.heavyBullet ? 0xf97316 : 0xfbbf24;
    this.spawnBeam(_vecA.x, _vecA.y, _vecA.z, target.x, target.y + 1.15, target.z, beamCol, st.heavyBullet ? 0.1 : 0.065);
    this.audio.playPistolPop(st.heavyBullet);
    if (this.rollBallisticHit(t, target, _vecA.x, _vecA.y, _vecA.z, beamCol)) {
      this.damageEnemy(target, st.damage, t.id, st.heavyBullet ? '#fb923c' : '#fde68a', false, 'bullet', st.heavyBullet, 'bullet');
    }
    t.flashTimer = 0.065;
    t.ammo = Math.max(0, t.ammo - 1);
    if (t.ammo <= 0) {
      t.reloading = true;
      t.reloadTimer = st.reloadTime;
    }
  }

  private updateSonicSoldierTower(t: TowerEntity, rig: SonicSoldierRig, dt: number) {
    const st = getSonicSoldierStats(t.topTier, 0);
    const aura = this.getRadarAura(t.x, t.z, t.type);
    const stanceInfo = this.getTowerStanceInfo(t);
    const effRange = st.range * aura.rangeMult * stanceInfo.rangeMult;
    const effHidden = st.hiddenDetection || aura.hidden;

    const curCharge = t.sonicOverchargeCount ?? 0;
    const chargeRatio = Math.min(1, curCharge / st.overchargeShots);
    rig.ringMat.emissiveIntensity = 1.3 + chargeRatio * 2.4;
    rig.emitterRing.rotation.z += dt * (2.5 + chargeRatio * 6.5);

    t.cooldown = Math.max(0, t.cooldown - dt);
    t.flashTimer = Math.max(0, t.flashTimer - dt);
    this.pulseMuzzleFlash(rig.muzzleFlash, t.flashTimer, 0.12, 1.0);

    if (t.reloading) {
      t.reloadTimer -= dt * this.getReloadSpeedMultiplier(t.x, t.z);
      if (t.reloadTimer <= 0) {
        t.reloading = false;
        t.ammo = st.maxAmmo;
        this.audio.playReloadLock();
      }
      return;
    }

    if (t.ammo <= 0 && !t.reloading) {
      t.ammo = st.maxAmmo;
    }

    const target = this.findTarget(t.x, t.z, effRange, t.priority, effHidden, st.flyingDetection);
    if (!target) return;

    const desiredAngle = Math.atan2(target.x - t.x, target.z - t.z);
    t.angleY = lerpAngle(t.angleY, desiredAngle, Math.min(1, dt * 11 * stanceInfo.turnSpeedMult));
    rig.upperBody.rotation.y = t.angleY;

    if (t.cooldown > 0) return;
    const isSonicM3 = getMasteryTier(this.profile, 'sonic_soldier') >= 3;
    t.cooldown = 1 / (st.fireRate * stanceInfo.fireRateMult * (isSonicM3 ? 1.25 : 1.0));
    t.flashTimer = 0.12;
    t.ammo = Math.max(0, t.ammo - 1);

    rig.muzzlePoint.getWorldPosition(_vecA);
    const isOvercharged = curCharge >= st.overchargeShots;

    if (isOvercharged) {
      // Unstable sticky soundwave (cap 3 per enemy) -> detonates in massive Sonic Boom!
      t.sonicOverchargeCount = 0;
      this.audio.playSonicPulse();
      this.spawnBeam(_vecA.x, _vecA.y, _vecA.z, target.x, target.y + 1.2, target.z, 0xfde047, 0.24);
      this.spawnBurstParticles(target.x, target.y + 1.2, target.z, 0xfde047, 8, 4.5);
      target.sonicSticks = Math.min(st.maxSticksPerEnemy, (target.sonicSticks ?? 0) + 1);
      target.sonicStickTimer = 2.6;
      target.sonicBoomDmg = Math.max(target.sonicBoomDmg ?? 0, st.boomDamage);
      target.sonicBoomRadius = Math.max(target.sonicBoomRadius ?? 0, st.boomRadius);
      target.sonicBoomSlowMult = Math.min(target.sonicBoomSlowMult ?? 1, st.boomSlowMult);
      target.sonicBoomSlowDur = Math.max(target.sonicBoomSlowDur ?? 0, st.boomSlowDuration);
      target.sonicOwnerId = t.id;
      target.slowTimer = Math.max(target.slowTimer, st.slowDuration);
      target.slowMult = Math.min(target.slowMult, st.slowMult);
      this.damageEnemy(target, st.damage, t.id, '#fde047', false, 'bullet', false, 'sonic');
      this.addFloatingText(target.x, target.y + 2.7, target.z, `WAVE x${target.sonicSticks}`, '#fde047', 0.92);
      if (target.sonicSticks >= st.maxSticksPerEnemy && target.hp > 0) {
        this.triggerSonicBoom(target);
      }
      if (t.ammo <= 0) {
        t.reloading = true;
        t.reloadTimer = st.reloadTime;
      }
      return;
    }

    // Standard piercing, slowing soundwave down the firing line
    t.sonicOverchargeCount = curCharge + 1;
    const dx = target.x - t.x;
    const dz = target.z - t.z;
    const len = Math.max(0.01, Math.hypot(dx, dz));
    const nx = dx / len;
    const nz = dz / len;
    const endX = t.x + nx * effRange;
    const endZ = t.z + nz * effRange;
    this.audio.playSonicPulse();
    this.spawnBeam(_vecA.x, _vecA.y, _vecA.z, endX, target.y + 1.15, endZ, 0x38bdf8, 0.16);

    const pierced: { e: EnemyEntity; proj: number }[] = [];
    for (const e of this.enemies) {
      if (e.hp <= 0) continue;
      if (e.hidden && !effHidden) continue;
      if (e.flying && !st.flyingDetection) continue;
      const ex = e.x - t.x;
      const ez = e.z - t.z;
      const proj = ex * nx + ez * nz;
      if (proj < 0 || proj > effRange + 1.5) continue;
      const perp = Math.abs(ex * -nz + ez * nx);
      if (perp <= 2.1 + e.hitRadius) {
        pierced.push({ e, proj });
      }
    }
    pierced.sort((a, b) => a.proj - b.proj);
    for (let i = 0; i < Math.min(st.pierceCount, pierced.length); i++) {
      const hit = pierced[i].e;
      hit.slowTimer = Math.max(hit.slowTimer, st.slowDuration);
      hit.slowMult = Math.min(hit.slowMult, st.slowMult);
      this.damageEnemy(hit, st.damage, t.id, '#38bdf8', false, 'bullet', false, 'sonic');
      if (i < 2) {
        this.spawnBurstParticles(hit.x, hit.y + 1.1, hit.z, 0x7dd3fc, 3, 2.8);
      }
    }

    if (t.ammo <= 0) {
      t.reloading = true;
      t.reloadTimer = st.reloadTime;
    }
  }

  private updateMeltdownTower(t: TowerEntity, rig: MeltdownRig, dt: number) {
    const st = getMeltdownStats(t.topTier, 0);
    const aura = this.getRadarAura(t.x, t.z, t.type);
    const stanceInfo = this.getTowerStanceInfo(t);
    const effRange = st.range * aura.rangeMult * stanceInfo.rangeMult;
    const effHidden = st.hiddenDetection || aura.hidden;

    t.cooldown = Math.max(0, t.cooldown - dt);
    t.flashTimer = Math.max(0, t.flashTimer - dt);
    t.meltdownNapalmCooldown = Math.max(0, (t.meltdownNapalmCooldown ?? 0) - dt);
    this.pulseMuzzleFlash(rig.muzzleFlash, t.flashTimer, 0.14, 1.35);

    if (t.reloading) {
      t.reloadTimer -= dt * this.getReloadSpeedMultiplier(t.x, t.z);
      if (t.reloadTimer <= 0) {
        t.reloading = false;
        t.ammo = st.maxAmmo;
        this.audio.playReloadLock();
      }
      return;
    }

    if (t.ammo <= 0 && !t.reloading) {
      t.ammo = st.maxAmmo;
    }

    const target = this.findTarget(t.x, t.z, effRange, t.priority, effHidden, st.flyingDetection);
    if (!target) return;

    const desiredAngle = Math.atan2(target.x - t.x, target.z - t.z);
    t.angleY = lerpAngle(t.angleY, desiredAngle, Math.min(1, dt * 7.5 * stanceInfo.turnSpeedMult));
    rig.upperBody.rotation.y = t.angleY;

    if (t.cooldown > 0) return;
    t.ammo = 0; // 1-round heavy cluster mortar tube -> reload after each shot
    t.reloading = true;
    t.reloadTimer = st.reloadTime / Math.max(0.5, stanceInfo.fireRateMult);
    t.cooldown = 0.25;
    t.flashTimer = 0.14;

    rig.muzzlePoint.getWorldPosition(_vecA);
    this.spawnBeam(_vecA.x, _vecA.y, _vecA.z, target.x, target.y + 0.9, target.z, 0xff6a00, 0.3);
    this.spawnBurstParticles(target.x, target.y + 0.8, target.z, 0xff8c1a, 18, 8.2);
    if (this.effectsQuality === 'high') {
      this.spawnBurstParticles(target.x, target.y + 1.2, target.z, 0x334155, 8, 3.6);
    }
    this.audio.playMortarThump();
    this.audio.playClusterPops(Math.min(4, Math.max(2, st.clusterCount)));

    const projCount = 1; // Always fires 1 heavy cluster mortar shell that splits on impact

    // Main molten shell impact (3 projectiles with Meltdown Mastery III!)
    for (let s = 0; s < projCount; s++) {
      const spreadX = s === 0 ? 0 : (s === 1 ? -2.4 : 2.4);
      const spreadZ = s === 0 ? 0 : (s === 1 ? 1.5 : -1.5);
      const ix = target.x + spreadX;
      const iz = target.z + spreadZ;
      if (s > 0) {
        this.spawnBeam(_vecA.x, _vecA.y, _vecA.z, ix, target.y + 0.9, iz, 0xfb923c, 0.22);
        this.spawnBurstParticles(ix, target.y + 0.8, iz, 0xfbbf24, 10, 5.5);
      }
      for (const e of this.enemies) {
        if (e.hp <= 0) continue;
        const d = Math.hypot(e.x - ix, e.z - iz);
        if (d <= st.blastRadius) {
          const base = s === 0 ? st.damage : Math.round(st.damage * 0.65);
          const falloffDmg = applyBlastFalloff(base, d, e.id === target.id && s === 0);
          this.damageEnemy(e, falloffDmg, t.id, '#fb923c', false, 'rocket', t.topTier >= 4, 'blast');
          e.slowTimer = Math.max(e.slowTimer, 3.2);
          e.slowMult = Math.min(e.slowMult, st.slowMult);
          e.burnTimer = Math.max(e.burnTimer, st.burnDuration);
          e.burnDps = Math.max(e.burnDps, st.burnDps);
          e.burnOwnerId = t.id;
        }
      }
    }

    // Burst into smaller molten cluster bombs around impact point!
    for (let i = 0; i < st.clusterCount; i++) {
      const ang = (i / st.clusterCount) * Math.PI * 2 + Math.random() * 0.45;
      const dist = 1.6 + Math.random() * (st.blastRadius * 0.72);
      const bx = target.x + Math.cos(ang) * dist;
      const bz = target.z + Math.sin(ang) * dist;
      this.spawnBurstParticles(bx, 0.55, bz, 0xfbbf24, 6, 4.5);
      for (const e of this.enemies) {
        if (e.hp <= 0) continue;
        const d = Math.hypot(e.x - bx, e.z - bz);
        if (d <= 2.6) {
          this.damageEnemy(e, applyBlastFalloff(st.clusterDamage, d), t.id, '#f97316', false, 'rocket', false, 'blast');
          e.burnTimer = Math.max(e.burnTimer, 2.5);
          e.burnDps = Math.max(e.burnDps, Math.round(st.burnDps * 0.5));
          e.burnOwnerId = t.id;
        }
      }
    }
  }

  private getHarvesterAura(x: number, z: number, excludeId?: number): { dmgMult: number; rangeMult: number } {
    let bestDmg = 1;
    let bestRange = 1;
    for (const h of this.towers) {
      if (h.type !== 'harvester' || h.id === excludeId) continue;
      const st = getHarvesterStats(h.topTier, 0);
      if (Math.hypot(x - h.x, z - h.z) <= st.range) {
        if (st.buffDmgMult > bestDmg) bestDmg = st.buffDmgMult;
        if (st.buffRangeMult > bestRange) bestRange = st.buffRangeMult;
      }
    }
    return { dmgMult: bestDmg, rangeMult: bestRange };
  }

  private updateHarvesterTower(t: TowerEntity, rig: HarvesterRig, dt: number) {
    const st = getHarvesterStats(t.topTier, 0);
    const aura = this.getRadarAura(t.x, t.z, t.type);
    const effRange = st.range * aura.rangeMult;

    // Hovering mini siphon drone animation
    rig.dronePivot.position.y = 3.65 + Math.sin(performance.now() * 0.004 + t.bobPhase) * 0.22;
    rig.dronePivot.rotation.y += dt * 1.4;

    // Siphon damage types from nearby allied towers inside range!
    const types = new Set<string>();
    let linkedCount = 0;
    for (const ally of this.towers) {
      if (ally.id === t.id || ally.type === 'harvester') continue;
      if (Math.hypot(ally.x - t.x, ally.z - t.z) <= st.range) {
        linkedCount++;
        if (ally.type === 'mortar' || ally.type === 'meltdown' || ally.type === 'arbalist') types.add('Explosion');
        if (ally.type === 'meltdown' || ally.type === 'jtac') types.add('Fire');
        if (ally.type === 'recon_sniper' || ally.type === 'headhunter' || ally.type === 'cobalt_9') types.add('AP');
        if (ally.type === 'void_miner' || ally.type === 'leviathan') types.add('Void');
        if (ally.type === 'ranger' || ally.type === 'gunslinger' || ally.type === 'gunboat') types.add('Ballistic');
      }
    }
    t.harvesterLinkedCount = linkedCount;
    t.harvesterSiphonedTypes = Array.from(types);

    t.cooldown = Math.max(0, t.cooldown - dt);
    t.flashTimer = Math.max(0, t.flashTimer - dt);
    this.pulseMuzzleFlash(rig.muzzleFlash, t.flashTimer, 0.08, 0.78);

    if (t.reloading) {
      t.reloadTimer -= dt * this.getReloadSpeedMultiplier(t.x, t.z);
      if (t.reloadTimer <= 0) {
        t.reloading = false;
        t.ammo = st.maxAmmo;
        this.audio.playReloadLock();
      }
      return;
    }

    if (t.ammo <= 0 && !t.reloading) {
      t.ammo = st.maxAmmo;
    }

    const target = this.findTarget(t.x, t.z, effRange, t.priority, st.hiddenDetection, st.flyingDetection);
    if (!target) return;

    const desiredAngle = Math.atan2(target.x - t.x, target.z - t.z);
    t.angleY = lerpAngle(t.angleY, desiredAngle, Math.min(1, dt * 13));
    rig.upperBody.rotation.y = t.angleY;

    if (t.cooldown > 0) return;
    t.cooldown = 1 / st.fireRate;
    t.flashTimer = 0.08;
    t.ammo = Math.max(0, t.ammo - 1);

    const hasFire = types.has('Fire');
    const hasAp = types.has('AP') || types.has('Void');
    const hasSplash = types.has('Explosion');
    const siphonMult = 1 + types.size * st.siphonBonusPerType;
    const beamHex = hasFire ? 0xf97316 : types.has('Void') ? 0xd946ef : 0x38bdf8;
    const dmgCol = hasFire ? '#fb923c' : types.has('Void') ? '#e879f9' : '#38bdf8';

    // Fire from multiple weapons as Harvester upgrades!
    for (let w = 0; w < st.weaponCount; w++) {
      const origin = w === 1 ? rig.secondaryMuzzle : w >= 2 ? rig.dronePivot : rig.muzzlePoint;
      origin.getWorldPosition(_vecA);
      this.spawnBeam(_vecA.x, _vecA.y, _vecA.z, target.x, target.y + 1.15, target.z, beamHex, w === 0 ? 0.14 : 0.1);
      const dmg = Math.round(st.damage * siphonMult * (w === 0 ? 1 : 0.65));
      this.damageEnemy(target, dmg, t.id, dmgCol, false, 'rail', hasAp);
      if (hasFire) {
        target.burnTimer = Math.max(target.burnTimer, 2.5);
        target.burnDps = Math.max(target.burnDps, 20 + t.topTier * 14);
        target.burnOwnerId = t.id;
      }
      if (hasSplash && w === 0) {
        this.spawnBurstParticles(target.x, target.y + 1.0, target.z, beamHex, 5, 4.0);
        for (const e of this.enemies) {
          if (e.id === target.id || e.hp <= 0) continue;
          const d = Math.hypot(e.x - target.x, e.z - target.z);
          if (d <= 2.9) {
            this.damageEnemy(e, applyBlastFalloff(dmg, d, false), t.id, dmgCol, false, 'rocket', hasAp, 'blast');
          }
        }
      }
    }

    if (t.ammo <= 0) {
      t.reloading = true;
      t.reloadTimer = st.reloadTime;
    }
  }

  private updateStarbreakerTower(t: TowerEntity, rig: StarbreakerRig, dt: number) {
    const modId = t.activeModId ?? 'default';
    const row = getModLevelRow('starbreaker', modId, t.topTier);
    const aura = this.getRadarAura(t.x, t.z, t.type);
    const effRange = row.range * aura.rangeMult;
    const effHidden = row.hidden || aura.hidden;

    this.pulseMuzzleFlash(rig.muzzleFlash, t.flashTimer, 0.08, modId === 'default' ? 1.45 : 0.8);
    t.reloading = false;
    t.reloadTimer = 0;

    const target = this.findTarget(t.x, t.z, effRange, t.priority, effHidden, row.air);
    if (!target) {
      t.noTargetTimer += dt;
      return;
    }
    t.noTargetTimer = 0;
    const desiredYaw = Math.atan2(target.x - t.x, target.z - t.z);
    t.angleY = lerpAngle(t.angleY, desiredYaw, 1 - Math.exp(-13 * dt));
    rig.rootPivot.rotation.y = 0;
    rig.torsoPivot.rotation.y = t.angleY;

    t.cooldown -= dt;
    if (t.cooldown <= 0) {
      t.cooldown = row.cooldown;
      t.recoil = modId === 'default' ? 1.0 : 0.55;
      t.flashTimer = modId === 'default' ? 0.1 : 0.06;
      rig.muzzlePoint.getWorldPosition(_vecA);
      const beamHex =
        modId === 'disruptor'
          ? 0x818cf8
          : row.damageType === 'heavy_railshot'
          ? 0xfbbf24
          : 0x22d3ee;
      const beamWidth =
        row.damageType === 'heavy_railshot' ? 0.62 : modId === 'default' ? 0.34 : 0.16;
      this.audio.playCobaltRailgun();
      this.spawnBeam(
        _vecA.x,
        _vecA.y,
        _vecA.z,
        target.x,
        target.y + (target.flying ? 0 : 1.15),
        target.z,
        beamHex,
        beamWidth
      );
      if (row.damageType === 'heavy_railshot') {
        this.spawnBeam(
          _vecA.x,
          _vecA.y,
          _vecA.z,
          target.x,
          target.y + (target.flying ? 0 : 1.15),
          target.z,
          0x38bdf8,
          0.26
        );
        this.camShake = Math.max(this.camShake, 0.28);
      }
      this.spawnBurstParticles(
        target.x,
        target.y + 1.15,
        target.z,
        beamHex,
        row.damageType === 'heavy_railshot' ? 20 : modId === 'default' ? 14 : 6,
        row.damageType === 'heavy_railshot' ? 7.2 : 5.2
      );

      // Disruptor Mod: stuns Armored/Robotic enemies & strips shield resistance
      if (modId === 'disruptor') {
        const archetypes = classifyEnemyArchetypes(target.type, ENEMY_STATS[target.type]);
        const isArmoredOrBot = archetypes.includes('armored') || archetypes.includes('shielded');
        if (isArmoredOrBot && !ENEMY_STATS[target.type].isBoss) {
          target.stunTimer = Math.max(target.stunTimer, t.topTier >= 3 ? 1.1 : t.topTier >= 1 ? 0.85 : 0.65);
        }
        target.shredTimer = Math.max(target.shredTimer ?? 0, 3.5);
        target.shredAmount = Math.max(target.shredAmount ?? 0, t.topTier >= 3 ? 0.6 : t.topTier >= 2 ? 0.45 : t.topTier >= 1 ? 0.3 : 0.2);
      }

      const dmgColor =
        modId === 'disruptor'
          ? '#a5b4fc'
          : row.damageType === 'heavy_railshot'
          ? '#fbbf24'
          : '#22d3ee';
      const isHeavyRail = row.damageType === 'heavy_railshot';
      // Default Starbreaker is strictly single-target (pierce: 1, 0 splash). Compact/Disruptor preserve pierce if > 1.
      this.damageEnemy(
        target,
        row.damage,
        t.id,
        dmgColor,
        false,
        'rail',
        isHeavyRail,
        row.damageType
      );

      if (modId !== 'default' && row.pierce > 1) {
        let hit = 1;
        for (const e of this.enemies) {
          if (hit >= row.pierce || e.hp <= 0 || e.id === target.id) continue;
          if (Math.hypot(e.x - target.x, e.z - target.z) <= 3.6) {
            this.damageEnemy(e, Math.round(row.damage * 0.82), t.id, '#7dd3fc', false, 'rail', true, 'laser');
            hit += 1;
          }
        }
      }
    }
  }

  private updateCobalt9Tower(t: TowerEntity, rig: Cobalt9Rig, dt: number) {
    const modId = t.activeModId ?? 'default';
    if (modId === 'rotary_minigun' || modId === 'heavy_laser_sniper') {
      const row = getModLevelRow('cobalt_9', modId, t.topTier);
      const aura = this.getRadarAura(t.x, t.z, t.type);
      const effRange = row.range * aura.rangeMult;
      const effHidden = row.hidden || aura.hidden;
      t.reloading = false;
      t.reloadTimer = 0;
      const isSniper = modId === 'heavy_laser_sniper';
      this.pulseMuzzleFlash(rig.muzzleFlash, t.flashTimer, isSniper ? 0.09 : 0.04, isSniper ? 1.35 : 0.65);
      const target = this.findTarget(t.x, t.z, effRange, t.priority, effHidden, row.air);
      if (!target) {
        t.noTargetTimer += dt;
        return;
      }
      t.noTargetTimer = 0;
      const desiredYaw = Math.atan2(target.x - t.x, target.z - t.z);
      t.angleY = lerpAngle(t.angleY, desiredYaw, 1 - Math.exp(-15 * dt));
      rig.rootPivot.rotation.y = 0;
      rig.torsoPivot.rotation.y = t.angleY;
      if (!isSniper) {
        rig.rotaryBarrel.rotation.z += dt * 36;
      }
      t.cooldown -= dt;
      if (t.cooldown <= 0) {
        t.cooldown = row.cooldown;
        t.recoil = isSniper ? 1.0 : 0.3;
        t.flashTimer = isSniper ? 0.09 : 0.04;
        rig.muzzlePoint.getWorldPosition(_vecA);
        if (isSniper) {
          // Heavy Laser Sniper: extreme range, anti-armor heavy_laser beam, innate Hidden+Air
          this.audio.playCobaltRailgun();
          this.spawnBeam(_vecA.x, _vecA.y, _vecA.z, target.x, target.y + (target.flying ? 0 : 1.15), target.z, 0xfbbf24, 0.32);
          this.spawnBurstParticles(target.x, target.y + 1.15, target.z, 0xfbbf24, 12, 5.5);
          this.damageEnemy(target, row.damage, t.id, '#fde047', false, 'rail', true, 'heavy_laser');
        } else {
          // Rotary Plasma Minigun: relentless single-target rapid fire (NO PIERCE!)
          this.audio.playGunshot(false);
          this.spawnBeam(_vecA.x, _vecA.y, _vecA.z, target.x, target.y + (target.flying ? 0 : 1.1), target.z, 0x38bdf8, 0.09);
          this.damageEnemy(target, row.damage, t.id, '#60a5fa', false, 'bullet', false, 'laser');
        }
      }
      return;
    }

    const st = getCobalt9Stats(t.topTier, t.bottomTier);
    const aura = this.getRadarAura(t.x, t.z, t.type);
    const stanceInfo = this.getTowerStanceInfo(t);
    const effRange = st.range * aura.rangeMult * stanceInfo.rangeMult;
    const effHidden = st.hiddenDetection || aura.hidden;

    this.pulseMuzzleFlash(rig.muzzleFlash, t.flashTimer, 0.06, t.cobaltMode === 'railgun' ? 1.25 : 0.72);
    const lerpRot = (obj: THREE.Object3D, tx: number, ty: number, tz: number, alpha: number) => {
      obj.rotation.x = THREE.MathUtils.lerp(obj.rotation.x, tx, alpha);
      obj.rotation.y = THREE.MathUtils.lerp(obj.rotation.y, ty, alpha);
      obj.rotation.z = THREE.MathUtils.lerp(obj.rotation.z, tz, alpha);
    };

    // Unlimited energy / railgun — never reloads
    t.reloading = false;
    t.reloadTimer = 0;

    const target = this.findTarget(t.x, t.z, effRange, t.priority, effHidden, st.flyingDetection);
    if (!target) {
      t.noTargetTimer += dt;
      if (t.noTargetTimer > 0.35) {
        t.aimState = 'idle';
        t.aimTimer = 0;
      }
      const a = 1 - Math.exp(-8 * dt);
      lerpRot(rig.rightArmPivot, -Math.PI / 2 + 0.56, -0.06, 0, a);
      lerpRot(rig.leftArmPivot, -Math.PI / 2 + 0.58, 0.44, -0.14, a);
      lerpRot(rig.weaponPivot, Math.PI / 2 - 0.08, 0, 0, a);
      return;
    }

    t.noTargetTimer = 0;
    const desiredYaw = Math.atan2(target.x - t.x, target.z - t.z);
    t.angleY = lerpAngle(t.angleY, desiredYaw, 1 - Math.exp(-15 * stanceInfo.turnSpeedMult * dt));
    rig.rootPivot.rotation.y = 0;
    rig.torsoPivot.rotation.y = t.angleY;

    // Adaptive weapon mode switching:
    // NO resistance -> Minigun / Assault Rifle rapid burst mode
    // ANY resistance (lightFireResist, radioactiveResist, burstResist, or heavy armor >= 20) -> Piercing Railgun Mode!
    const tSt = ENEMY_STATS[target.type];
    const hasResistance =
      !!tSt.lightFireResist || !!tSt.radioactiveResist || !!tSt.burstResist || tSt.armor >= 20;
    const desiredMode: 'minigun' | 'railgun' = hasResistance ? 'railgun' : 'minigun';
    const isCobM3 = getMasteryTier(this.profile, 'cobalt_9') >= 3;
    if ((t.cobaltSwapTimer ?? 0) > 0) {
      t.cobaltSwapTimer = Math.max(0, (t.cobaltSwapTimer ?? 0) - dt);
      const swapProg = 1 - t.cobaltSwapTimer / 1.8;
      applyCobaltSwapPose(rig, swapProg, 1 - Math.exp(-12 * dt));
      // Swap visible weapon model while stowed away from sight (~midpoint)
      if (!t.cobaltSwapSwapped && swapProg >= 0.48 && t.cobaltPendingMode) {
        t.cobaltSwapSwapped = true;
        t.cobaltMode = t.cobaltPendingMode;
        rig.minigunModeGroup.visible = t.cobaltMode === 'minigun';
        rig.railModeGroup.visible = t.cobaltMode === 'railgun';
        this.audio.playReloadLock();
        this.spawnBurstParticles(
          t.x,
          t.y + 2.0,
          t.z,
          t.cobaltMode === 'railgun' ? 0x38bdf8 : 0x60a5fa,
          6,
          2.6
        );
      }
      if (t.cobaltSwapTimer <= 0) {
        if (t.cobaltPendingMode) {
          t.cobaltMode = t.cobaltPendingMode;
          rig.minigunModeGroup.visible = t.cobaltMode === 'minigun';
          rig.railModeGroup.visible = t.cobaltMode === 'railgun';
        }
        t.cobaltPendingMode = undefined;
        t.cobaltSwapSwapped = false;
      }
      return;
    }
    rig.torsoPivot.rotation.z = THREE.MathUtils.lerp(rig.torsoPivot.rotation.z, 0, 1 - Math.exp(-12 * dt));

    if (t.cobaltMode !== desiredMode) {
      if (!isCobM3) {
        // Non-Mastery 3 weapon swap: lower -> stow -> swap hidden model -> draw -> lock-in (1.8s)
        t.cobaltPendingMode = desiredMode;
        t.cobaltSwapSwapped = false;
        t.cobaltSwapTimer = 1.8;
        this.addFloatingText(
          t.x,
          t.y + 3.4,
          t.z,
          desiredMode === 'railgun' ? 'SWAPPING: RAILGUN...' : 'SWAPPING: MINIGUN...',
          '#38bdf8',
          0.88
        );
        return;
      } else {
        // Mastery 3 (Instant Swap): zero firing delay, brief snap + flash
        t.cobaltMode = desiredMode;
        // Both barrels stay visible while the incoming one extends and the outgoing one retracts
        rig.minigunModeGroup.visible = true;
        rig.railModeGroup.visible = true;
        t.cobaltMorph = 0.28;
        this.audio.playReloadLock();
        t.cobaltSwapFlash = 0.16;
        this.spawnBurstParticles(
          t.x,
          t.y + 2.2,
          t.z,
          desiredMode === 'railgun' ? 0x38bdf8 : 0x60a5fa,
          5,
          2.8
        );
      }
    }

    if ((t.cobaltSwapFlash ?? 0) > 0) {
      t.cobaltSwapFlash = Math.max(0, (t.cobaltSwapFlash ?? 0) - dt);
    }
    const swapSnap = (t.cobaltSwapFlash ?? 0) > 0 ? (t.cobaltSwapFlash ?? 0) / 0.16 : 0;

    if ((t.cobaltMorph ?? 0) > 0) {
      t.cobaltMorph = Math.max(0, (t.cobaltMorph ?? 0) - dt);
      const p = 1 - (t.cobaltMorph ?? 0) / 0.28;
      const toRail = t.cobaltMode === 'railgun';
      const inc = toRail ? rig.railModeGroup : rig.minigunModeGroup;
      const out = toRail ? rig.minigunModeGroup : rig.railModeGroup;
      inc.visible = true;
      inc.scale.z = 0.35 + 0.65 * p;
      inc.position.z = -(1 - p) * 0.5;
      out.visible = p < 0.5;
      out.scale.z = 1 - p * 0.65;
      out.position.z = -p * 0.5;
      if ((t.cobaltMorph ?? 0) <= 0) {
        for (const g of [rig.minigunModeGroup, rig.railModeGroup]) {
          g.scale.z = 1;
          g.position.z = 0;
        }
        rig.minigunModeGroup.visible = t.cobaltMode === 'minigun';
        rig.railModeGroup.visible = t.cobaltMode === 'railgun';
      }
    }

    if (desiredMode === 'minigun') {
      rig.rotaryBarrel.rotation.z += dt * 22;
    }

    const a = 1 - Math.exp(-16 * dt);
    lerpRot(rig.rightArmPivot, -Math.PI / 2 + 0.1 + t.recoil * 0.24 - swapSnap * 0.18, -0.06, 0, a);
    lerpRot(rig.leftArmPivot, -Math.PI / 2 + 0.16 + t.recoil * 0.18 - swapSnap * 0.14, 0.44, -0.14, a);
    lerpRot(rig.weaponPivot, Math.PI / 2 - 0.1 - t.recoil * 0.18 + swapSnap * 0.12, 0, 0, a);

    t.cooldown -= dt;
    if (t.cooldown <= 0) {
      rig.muzzlePoint.getWorldPosition(_vecA);
      if (desiredMode === 'railgun') {
        t.cooldown = 1 / (st.railgunFireRate * stanceInfo.fireRateMult);
        t.recoil = 1.0;
        t.flashTimer = 0.08;
        this.audio.playCobaltRailgun();
        this.spawnEmpWave(target.x, Math.max(0.25, target.y + 0.15), target.z, Math.max(2.6, st.railgunSplash + 1.4), 0x38bdf8, false);
        this.spawnBurstParticles(target.x, target.y + 1.15, target.z, 0x38bdf8, this.effectsQuality === 'high' ? 10 : 4, 5.2);
        this.spawnBeam(
          _vecA.x,
          _vecA.y,
          _vecA.z,
          target.x,
          target.y + (target.flying ? 0 : 1.15),
          target.z,
          0x38bdf8,
          0.22
        );
        this.spawnMuzzleFlashParticles(
          _vecA.x,
          _vecA.y,
          _vecA.z,
          target.x - _vecA.x,
          target.y + 1.1 - _vecA.y,
          target.z - _vecA.z,
          0x7dd3fc,
          0.95,
          false
        );
        const railDmg = Math.round(st.railgunDamage * st.resistBonusMult);
        // Primary piercing hit bypasses ALL armor & radioactive resistance!
        this.damageEnemy(target, railDmg, t.id, '#38bdf8', false, 'rail', true);

        // Pierce additional enemies along the beam line
        let pierced = 1;
        const maxPierce = st.railgunPierceCount;
        if (maxPierce > 1) {
          for (const e of this.enemies) {
            if (pierced >= maxPierce || e.hp <= 0 || e.id === target.id) continue;
            const dFromLine = Math.hypot(e.x - target.x, e.z - target.z);
            if (dFromLine <= (st.railgunSplash > 0 ? st.railgunSplash + 1.5 : 3.2)) {
              this.damageEnemy(e, Math.round(railDmg * 0.78), t.id, '#7dd3fc', false, 'rail', true);
              pierced += 1;
            }
          }
        }
      } else {
        t.cooldown = 1 / (st.minigunFireRate * stanceInfo.fireRateMult);
        t.recoil = 0.48;
        t.flashTimer = 0.045;
        this.audio.playGunshot(false);
        this.spawnMuzzleFlashParticles(
          _vecA.x,
          _vecA.y,
          _vecA.z,
          target.x - _vecA.x,
          target.y + 1.1 - _vecA.y,
          target.z - _vecA.z,
          0x60a5fa,
          0.52,
          false
        );
        this.spawnProjectile({
          x: _vecA.x,
          y: _vecA.y,
          z: _vecA.z,
          tx: target.x,
          ty: target.y + (target.flying ? 0 : 1.1),
          tz: target.z,
          speed: 68,
          damage: st.minigunDamage,
          splashRadius: t.topTier >= 3 ? 1.4 : 0,
          targetEnemyId: target.id,
          targetUnitId: null,
          ownerTowerId: t.id,
          isEnemyShot: false,
          isRocket: false,
        });
      }
    }
  }

  private spawnJtacStrike(t: TowerEntity, st: ReturnType<typeof getJTACStats>, centerX: number, centerZ: number) {
    let bestD = Infinity;
    let bestDist = 0;
    const steps = 60;
    for (let i = 0; i <= steps; i++) {
      const dist = (i / steps) * this.builtMap.totalLength;
      this.builtMap.getPointAtDistance(dist, _vecA);
      const d = Math.hypot(centerX - _vecA.x, centerZ - _vecA.z);
      if (d < bestD) {
        bestD = d;
        bestDist = dist;
      }
    }
    const d0 = Math.max(0, bestDist - 1.5);
    const d1 = Math.min(this.builtMap.totalLength, bestDist + 1.5);
    this.builtMap.getPointAtDistance(d0, _vecA);
    this.builtMap.getPointAtDistance(d1, _vecB);
    const tdx = _vecB.x - _vecA.x;
    const tdz = _vecB.z - _vecA.z;
    const tlen = Math.max(0.01, Math.hypot(tdx, tdz));
    const dirX = tdx / tlen;
    const dirZ = tdz / tlen;
    const yaw = Math.atan2(dirX, dirZ);

    const launchPlane = (
      kind: 'strike_jet' | 'a10' | 'napalm_light' | 'napalm_heavy' | 'stratofortress',
      altitude: number,
      duration: number,
      isGunship: boolean,
      isBomber: boolean,
      sideOffset = 0
    ) => {
      const rightX = -dirZ;
      const rightZ = dirX;
      const cx = centerX + rightX * sideOffset;
      const cz = centerZ + rightZ * sideOffset;
      const jet = createJTACPlaneModel(kind);
      jet.position.set(cx - dirX * 52, altitude, cz - dirZ * 52);
      jet.rotation.y = yaw;
      this.scene.add(jet);

      const strafeAt: number[] = [];
      if (isGunship && st.strafeShots > 0) {
        for (let i = 0; i < st.strafeShots; i++) strafeAt.push(0.45 + i * (0.95 / Math.max(1, st.strafeShots)));
      }
      const rocketsAt: number[] = [];
      if (isGunship && st.rocketCount > 0) {
        for (let i = 0; i < st.rocketCount; i++) rocketsAt.push(0.55 + i * (0.85 / Math.max(1, st.rocketCount)));
      }
      const napalmAt: number[] = [];
      if (isBomber && st.napalmDrops > 0) {
        for (let i = 0; i < st.napalmDrops; i++) napalmAt.push(0.42 + i * (1.05 / Math.max(1, st.napalmDrops)));
      }

      this.jtacStrikes.push({
        ownerId: t.id,
        kind,
        jet,
        centerX: cx,
        centerZ: cz,
        dirX,
        dirZ,
        altitude,
        elapsed: 0,
        duration,
        strafeAt,
        strafeDmg: st.strafeDamage,
        rocketsAt,
        rocketDmg: st.rocketDamage,
        rocketSplash: st.rocketSplash,
        napalmAt,
        napalmRadius: st.napalmRadius,
        napalmDuration: st.napalmDuration,
        napalmPoolDps: st.napalmPoolDps,
        napalmBurnDps: st.napalmBurnDps,
        napalmBurnDuration: st.napalmBurnDuration,
        hasFlares: isBomber && st.hasFlares,
        flareRadius: st.flareRadius,
        flareDuration: st.flareDuration,
        flareDropped: false,
      });
    };

    // Laser designator beam from JTAC to target point
    this.spawnBeam(t.x, t.y + 1.8, t.z, centerX, 0.35, centerZ, st.hasNapalm ? 0xf97316 : 0x38bdf8, 0.55);
    this.audio.playJetFlyby();

    if (st.jetKind === 'apex') {
      launchPlane('a10', 11.2, 2.0, true, false, -1.6);
      launchPlane('stratofortress', 14.5, 2.45, false, true, 1.6);
      this.addFloatingText(centerX, 6.2, centerZ, 'SKY-MARSHAL INBOUND!', '#fde047', 1.25);
      this.emitComms('jtac_apex', STRIKE_CALLOUTS.jtac_apex, 'critical');
    } else if (st.jetKind === 'a10') {
      launchPlane('a10', 11.4, 2.05, true, false);
      this.addFloatingText(centerX, 5.8, centerZ, 'A-10 BRRRT!', '#fbbf24', 1.2);
      this.emitComms('jtac_a10', STRIKE_CALLOUTS.jtac_a10, 'critical');
    } else if (st.jetKind === 'strike_jet') {
      launchPlane('strike_jet', 11.8, 1.85, true, false);
      this.addFloatingText(centerX, 5.4, centerZ, 'CLOSE AIR SUPPORT', '#38bdf8', 1.1);
      this.emitComms('jtac_strike_jet', STRIKE_CALLOUTS.jtac_strike_jet, 'critical');
    } else if (st.jetKind === 'stratofortress') {
      launchPlane('stratofortress', 14.2, 2.5, false, true);
      this.addFloatingText(centerX, 6.0, centerZ, 'CARPET BOMBING!', '#fb923c', 1.2);
      this.emitComms('jtac_bomber', STRIKE_CALLOUTS.jtac_bomber, 'critical');
    } else if (st.jetKind === 'napalm_heavy' || st.jetKind === 'napalm_light') {
      launchPlane(st.jetKind, 12.6, 2.1, false, true);
      this.addFloatingText(centerX, 5.4, centerZ, 'NAPALM & FLARES', '#fb923c', 1.1);
      this.emitComms('jtac_napalm', STRIKE_CALLOUTS.jtac_napalm, 'critical');
    }
  }

  private spawnNapalmPool(
    ownerId: number,
    x: number,
    z: number,
    radius: number,
    duration: number,
    poolDps: number,
    burnDps: number,
    burnDuration: number,
    slowMult?: number
  ) {
    const group = new THREE.Group();
    group.position.set(x, 0.08, z);
    const disc = new THREE.Mesh(
      new THREE.CircleGeometry(radius, 18),
      new THREE.MeshBasicMaterial({ color: 0xf97316, transparent: true, opacity: 0.42, depthWrite: false })
    );
    disc.rotation.x = -Math.PI / 2;
    const inner = new THREE.Mesh(
      new THREE.CircleGeometry(radius * 0.56, 14),
      new THREE.MeshBasicMaterial({ color: 0xfef08a, transparent: true, opacity: 0.5, depthWrite: false })
    );
    inner.rotation.x = -Math.PI / 2;
    inner.position.y = 0.02;
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(radius * 0.88, radius, 20),
      new THREE.MeshBasicMaterial({ color: 0xea580c, transparent: true, opacity: 0.65, side: THREE.DoubleSide, depthWrite: false })
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.01;
    group.add(disc, inner, ring);
    this.scene.add(group);
    this.firePools.push({
      ownerId,
      group,
      x,
      z,
      radius,
      life: duration,
      maxLife: duration,
      tickTimer: 0.05,
      particleTimer: 0,
      poolDps,
      burnDps,
      burnDuration,
      slowMult,
    });
  }

  private spawnIlluminationFlare(x: number, z: number, radius: number, duration: number, colorHex = 0xfde047) {
    const group = new THREE.Group();
    group.position.set(x, 0.14, z);
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(Math.max(0.5, radius - 0.35), radius, 40),
      new THREE.MeshBasicMaterial({ color: colorHex, transparent: true, opacity: 0.45, side: THREE.DoubleSide, depthWrite: false })
    );
    ring.rotation.x = -Math.PI / 2;
    const orb = new THREE.Mesh(
      new THREE.SphereGeometry(0.45, 8, 8),
      new THREE.MeshBasicMaterial({ color: colorHex })
    );
    orb.position.y = 3.2;
    group.add(ring, orb);
    this.scene.add(group);
    this.illuminationFlares.push({ group, x, z, radius, life: duration, maxLife: duration });
  }

  private updateIlluminationFlares(dt: number) {
    for (let i = this.illuminationFlares.length - 1; i >= 0; i--) {
      const f = this.illuminationFlares[i];
      f.life -= dt;
      for (const e of this.enemies) {
        if (e.hp <= 0 || !e.hidden) continue;
        if (Math.hypot(e.x - f.x, e.z - f.z) <= f.radius) {
          e.revealedTimer = Math.max(e.revealedTimer, 1.5);
        }
      }
      const orb = f.group.children[1];
      if (orb) {
        orb.position.y = 2.6 + Math.max(0, f.life / f.maxLife) * 2.2 + Math.sin(this.simTime * 5 + i) * 0.25;
      }
      if (f.life <= 0) {
        this.scene.remove(f.group);
        disposeObject3D(f.group);
        this.illuminationFlares.splice(i, 1);
      }
    }
  }

  private updateJtacStrikes(dt: number) {
    for (let i = this.jtacStrikes.length - 1; i >= 0; i--) {
      const r = this.jtacStrikes[i];
      r.elapsed += dt;
      const p = Math.min(1, r.elapsed / r.duration);
      const along = THREE.MathUtils.lerp(-52, 58, p);
      const jx = r.centerX + r.dirX * along;
      const jy = r.altitude + Math.sin(p * Math.PI) * 0.55;
      const jz = r.centerZ + r.dirZ * along;
      r.jet.position.set(jx, jy, jz);

      // Cannon strafe pulses along the path
      while (r.strafeAt.length > 0 && r.elapsed >= r.strafeAt[0]) {
        r.strafeAt.shift();
        const hitX = jx + r.dirX * 4.5 + (Math.random() - 0.5) * 1.4;
        const hitZ = jz + r.dirZ * 4.5 + (Math.random() - 0.5) * 1.4;
        this.spawnBeam(jx, jy - 0.4, jz, hitX, 0.4, hitZ, r.kind === 'a10' ? 0xfbbf24 : 0x38bdf8, 0.14);
        this.spawnBurstParticles(hitX, 0.5, hitZ, 0xfbbf24, 5, 4.2);
        this.audio.playGunshot(r.kind === 'a10');
        for (const e of this.enemies) {
          if (e.hp <= 0) continue;
          if (Math.hypot(e.x - hitX, e.z - hitZ) <= (r.kind === 'a10' ? 4.2 : 3.2)) {
            this.damageEnemy(e, r.strafeDmg, r.ownerId, '#fde047', false, 'bullet', r.kind === 'a10');
          }
        }
      }

      // Guided Air-to-Ground Rockets (splash, hits Flying enemies)
      while (r.rocketsAt.length > 0 && r.elapsed >= r.rocketsAt[0]) {
        r.rocketsAt.shift();
        const target = this.enemies.find((e) => e.hp > 0 && Math.hypot(e.x - r.centerX, e.z - r.centerZ) <= 22) ?? null;
        const rx = target ? target.x : jx + r.dirX * 6;
        const rz = target ? target.z : jz + r.dirZ * 6;
        const ry = target ? target.y + (target.flying ? 0 : 0.8) : 0.5;
        this.spawnBeam(jx, jy - 0.6, jz, rx, ry, rz, 0xf97316, 0.22);
        this.spawnBurstParticles(rx, ry, rz, 0xf97316, 12, 6.2);
        this.spawnEmpWave(rx, Math.max(0.3, ry), rz, r.rocketSplash, 0xf97316, true);
        this.audio.playExplosion();
        for (const e of this.enemies) {
          if (e.hp <= 0) continue;
          if (Math.hypot(e.x - rx, e.z - rz) <= r.rocketSplash) {
            this.damageEnemy(e, r.rocketDmg, r.ownerId, '#fdba74', false, 'rocket', true);
          }
        }
      }

      // Napalm Carpet Bombing Fire Pools
      while (r.napalmAt.length > 0 && r.elapsed >= r.napalmAt[0]) {
        r.napalmAt.shift();
        const nx = jx + (Math.random() - 0.5) * 1.6;
        const nz = jz + (Math.random() - 0.5) * 1.6;
        this.spawnNapalmPool(
          r.ownerId,
          nx,
          nz,
          r.napalmRadius,
          r.napalmDuration,
          r.napalmPoolDps,
          r.napalmBurnDps,
          r.napalmBurnDuration
        );
        this.spawnBurstParticles(nx, 0.6, nz, 0xf97316, 10, 5.4);
        this.audio.playExplosion();
      }

      // Hidden-Revealing Illumination Flare
      if (r.hasFlares && !r.flareDropped && p >= 0.42) {
        r.flareDropped = true;
        this.spawnIlluminationFlare(r.centerX, r.centerZ, r.flareRadius, r.flareDuration);
      }

      if (r.elapsed >= r.duration) {
        this.scene.remove(r.jet);
        disposeObject3D(r.jet);
        this.jtacStrikes.splice(i, 1);
      }
    }
  }

  private getAssassinApprenticeTiers(topTier: number, bottomTier: number): { appTop: number; appBot: number } {
    if (topTier > bottomTier) return { appTop: 0, appBot: Math.min(5, topTier) };
    if (bottomTier > topTier) return { appTop: Math.min(5, bottomTier), appBot: 0 };
    return { appTop: 0, appBot: 0 };
  }

  private attachAssassinApprentice(t: TowerEntity, appTop: number, appBot: number) {
    if (t.assassinApprenticeRig) {
      t.group.remove(t.assassinApprenticeRig.rootPivot);
      disposeObject3D(t.assassinApprenticeRig.rootPivot);
      t.assassinApprenticeRig = undefined;
    }
    const appRig = createAssassinModel(appTop, appBot, false);
    appRig.rootPivot.scale.setScalar(0.86);
    appRig.rootPivot.position.set(1.22, t.y > 0.05 ? (appRig.groundOffsetY ?? 0.025) : 0, -0.52);
    // Keep apprentice faintly cloaked so it reads as the Shadow Apprentice flanking the Master
    appRig.rootPivot.traverse((obj) => {
      const m = obj as THREE.Mesh;
      if (m.isMesh && m.material && !Array.isArray(m.material)) {
        const std = m.material as THREE.MeshStandardMaterial;
        if ('transparent' in std) {
          std.transparent = true;
          std.opacity = Math.min(std.opacity ?? 1, 0.72);
        }
      }
    });
    t.group.add(appRig.rootPivot);
    t.assassinApprenticeRig = appRig;
    t.assassinApprenticeCooldown = t.assassinApprenticeCooldown ?? 0.6;
    t.assassinApprenticeRecoil = 0;
    t.assassinApprenticeFlashTimer = 0;
    t.assassinApprenticeAngleY = t.angleY;
  }

  private updateAssassinApprentice(t: TowerEntity, dt: number, auraRangeMult: number) {
    const appRig = t.assassinApprenticeRig;
    if (!appRig) return;
    const { appTop, appBot } = this.getAssassinApprenticeTiers(t.topTier, t.bottomTier);
    const appSt = getAssassinStats(appTop, appBot, false);
    const isSniper = appRig.weaponKind === 'two_handed';
    const ax = t.x + 1.22;
    const az = t.z - 0.52;

    t.assassinApprenticeFlashTimer = Math.max(0, (t.assassinApprenticeFlashTimer ?? 0) - dt);
    t.assassinApprenticeRecoil = Math.max(0, (t.assassinApprenticeRecoil ?? 0) - dt * 5.2);
    this.pulseMuzzleFlash(appRig.muzzleFlash, t.assassinApprenticeFlashTimer, 0.06, isSniper ? 0.9 : 0.6);

    const effRange = appSt.range * auraRangeMult;
    const target = this.findTarget(ax, az, effRange, t.priority, true, appSt.flyingDetection);
    if (!target) {
      appRig.rightArmPivot.rotation.set(-Math.PI / 2 + (isSniper ? 0.44 : 0.74), 0, isSniper ? -0.22 : 0);
      appRig.leftArmPivot.rotation.set(isSniper ? -Math.PI / 2 + 0.56 : -0.78, isSniper ? 0 : 0.42, isSniper ? 0.62 : 0.78);
      appRig.weaponPivot.rotation.set(Math.PI / 2 - (isSniper ? 0.14 : 0.08), 0, isSniper ? 0.22 : 0);
      return;
    }

    const yaw = Math.atan2(target.x - ax, target.z - az);
    const nextYaw = lerpAngle(t.assassinApprenticeAngleY ?? yaw, yaw, 1 - Math.exp(-14 * dt));
    t.assassinApprenticeAngleY = nextYaw;
    if (isSniper) {
      appRig.rootPivot.rotation.y = nextYaw;
      appRig.torsoPivot.rotation.y = 0;
    } else {
      appRig.rootPivot.rotation.y = 0;
      appRig.torsoPivot.rotation.y = nextYaw;
    }
    const rec = t.assassinApprenticeRecoil ?? 0;
    if (isSniper) {
      appRig.rightArmPivot.rotation.set(-Math.PI / 2 + rec * 0.22, 0, -0.22);
      appRig.leftArmPivot.rotation.set(-Math.PI / 2 + 0.1 + rec * 0.2, 0, 0.62);
      appRig.weaponPivot.rotation.set(Math.PI / 2 - 0.14 - rec * 0.28, 0, 0.22);
    } else {
      appRig.rightArmPivot.rotation.set(-Math.PI / 2 + 0.08 + rec * 0.24, 0, 0);
      appRig.leftArmPivot.rotation.set(-0.78, 0.42, 0.78);
      appRig.weaponPivot.rotation.set(Math.PI / 2 - 0.08 - rec * 0.2, 0, 0);
    }

    t.assassinApprenticeCooldown = (t.assassinApprenticeCooldown ?? 0.5) - dt;
    if (t.assassinApprenticeCooldown <= 0) {
      t.assassinApprenticeCooldown = 1 / Math.max(0.2, appSt.fireRate);
      t.assassinApprenticeRecoil = isSniper ? 0.95 : 0.6;
      t.assassinApprenticeFlashTimer = isSniper ? 0.065 : 0.05;
      appRig.muzzlePoint.getWorldPosition(_vecB);
      // Lower damage since it's the apprentice (55% of opposite path stats!)
      const appDmg = Math.max(1, Math.round(appSt.damage * appSt.stealthBonusMult * 0.55));
      if (isSniper) {
        this.audio.playGunshot(true);
        this.spawnBeam(_vecB.x, _vecB.y, _vecB.z, target.x, target.y + (target.flying ? 0 : 1.2), target.z, 0xa855f7, 0.12);
        this.damageEnemy(target, appDmg, t.id, '#d8b4fe', false, 'sniper', appSt.armorPiercing);
      } else {
        this.audio.playGunshot(false);
        this.spawnProjectile({
          x: _vecB.x,
          y: _vecB.y,
          z: _vecB.z,
          tx: target.x,
          ty: target.y + (target.flying ? 0 : 1.2),
          tz: target.z,
          speed: 52,
          damage: appDmg,
          splashRadius: 0,
          targetEnemyId: target.id,
          targetUnitId: null,
          ownerTowerId: t.id,
          isEnemyShot: false,
          isRocket: false,
          armorPiercing: appSt.armorPiercing,
        });
      }
    }
  }

  private updateAssassinTower(t: TowerEntity, rig: R6Rig, dt: number) {
    const st = getAssassinStats(t.topTier, t.bottomTier, !!t.tier6);
    const hasM3 = getMasteryTier(this.profile, 'assassin') >= 3;
    const aura = this.getRadarAura(t.x, t.z, t.type);
    const stanceInfo = this.getTowerStanceInfo(t);
    const effRange = st.range * aura.rangeMult * stanceInfo.rangeMult;
    const effHidden = st.hiddenDetection || aura.hidden || hasM3;

    // Ensure Apprentice rig exists when Mastery III is active
    if (hasM3 && !t.assassinApprenticeRig) {
      const { appTop, appBot } = this.getAssassinApprenticeTiers(t.topTier, t.bottomTier);
      this.attachAssassinApprentice(t, appTop, appBot);
    }

    // Subtle cloak shimmer pulse for Bottom Path (0-3+), Tier 6 Apex Phantom, OR Mastery III permanent hidden
    if ((st.isCloaked || hasM3) && rig.cloakMaterials) {
      const shimmer = 0.36 + Math.sin(this.simTime * 4.2 + t.id) * 0.1;
      for (const m of rig.cloakMaterials) m.opacity = shimmer;
    }

    // Update Shadow Apprentice flanking the Master
    if (hasM3 && t.assassinApprenticeRig && t.stunTimer <= 0) {
      this.updateAssassinApprentice(t, dt, aura.rangeMult);
    }

    // Loyal Stealth Unit Spawns (100% LOYAL — NEVER betray in Elite!)
    if (this.phase === 'playing') {
      if (st.hasRifleSpawns) {
        t.assRifleTimer = (t.assRifleTimer ?? 2.0) - dt;
        if (t.assRifleTimer <= 0) {
          const aliveRifle = this.units.filter((u) => u.ownerId === t.id && u.type === 'assassin_rifle' && u.hp > 0).length;
          if (aliveRifle < st.maxRifleAlive) {
            this.spawnBarracksUnit(t, 'assassin_rifle', 'squad', aliveRifle % 2 === 0 ? -0.75 : 0.75, 0.5);
            t.assRifleTimer = st.rifleInterval;
          } else {
            t.assRifleTimer = 1.2;
          }
        }
      }
      if (st.hasSniperSpawns) {
        t.assSniperTimer = (t.assSniperTimer ?? 4.0) - dt;
        if (t.assSniperTimer <= 0) {
          const aliveSniper = this.units.filter((u) => u.ownerId === t.id && u.type === 'assassin_sniper' && u.hp > 0).length;
          if (aliveSniper < st.maxSniperAlive) {
            this.spawnBarracksUnit(t, 'assassin_sniper', 'rail', aliveSniper % 2 === 0 ? -0.9 : 0.9, 1.8);
            t.assSniperTimer = st.sniperInterval;
          } else {
            t.assSniperTimer = 1.4;
          }
        }
      }
      if (st.hasBladeSpawns) {
        t.assBladeTimer = (t.assBladeTimer ?? 1.5) - dt;
        if (t.assBladeTimer <= 0) {
          const aliveBlade = this.units.filter((u) => u.ownerId === t.id && u.type === 'assassin_blade' && u.hp > 0).length;
          if (aliveBlade < st.maxBladeAlive) {
            this.spawnBarracksUnit(t, 'assassin_blade', 'special', (aliveBlade % 3 - 1) * 0.65, 0.25);
            t.assBladeTimer = st.bladeInterval;
          } else {
            t.assBladeTimer = 1.0;
          }
        }
      }
    }

    if (t.stunTimer > 0) return;

    this.pulseMuzzleFlash(rig.muzzleFlash, t.flashTimer, 0.065, rig.weaponKind === 'two_handed' ? 1.15 : 0.72);
    const isSniper = rig.weaponKind === 'two_handed';
    const reloadDur = st.reloadTime;
    // Keep Sniper kneeling stance anchored flush on cliff/land and aligned with torso lean
    if (isSniper) {
      rig.rootPivot.position.y = t.y > 0.05 ? (rig.groundOffsetY ?? 0.025) : 0;
      rig.torsoPivot.position.y = 0.90;
      rig.torsoPivot.rotation.x = 0.14 - t.recoil * 0.06;
      rig.headPivot.rotation.x = -0.10 + t.recoil * 0.04;
      rig.torsoPivot.rotation.y = 0;
      rig.rootPivot.rotation.y = t.angleY;
    }

    // Smoothly blended 4-stage reload animation (eliminates single-frame arm/weapon snap)
    if (t.reloading) {
      t.reloadTimer -= dt * this.getReloadSpeedMultiplier(t.x, t.z);
      const prog = 1 - Math.max(0, t.reloadTimer / Math.max(0.1, reloadDur));
      applyReloadPose(rig, isSniper ? 'two_handed' : 'pistol', prog, 1 - Math.exp(-12 * dt), isSniper);
      if (t.reloadTimer <= 0) {
        t.reloading = false;
        t.ammo = st.maxAmmo;
        this.audio.playReloadLock();
      }
      return;
    }

    const target = this.findTarget(t.x, t.z, effRange, t.priority, effHidden, st.flyingDetection);
    const lerpRot = (obj: THREE.Object3D, tx: number, ty: number, tz: number, alpha: number) => {
      obj.rotation.x = THREE.MathUtils.lerp(obj.rotation.x, tx, alpha);
      obj.rotation.y = THREE.MathUtils.lerp(obj.rotation.y, ty, alpha);
      obj.rotation.z = THREE.MathUtils.lerp(obj.rotation.z, tz, alpha);
    };

    if (!target) {
      t.noTargetTimer += dt;
      if (t.noTargetTimer > 0.35) {
        t.aimState = 'idle';
        t.aimTimer = 0;
      }
      // Low-ready trigger discipline pose (leftArmPivot across chest for pistol!)
      const a = 1 - Math.exp(-8 * dt);
      if (isSniper) {
        // Counter-pitch by torso lean (-0.14) so sniper barrel clears kneeling legs and cliff
        lerpRot(rig.rightArmPivot, -Math.PI / 2 + 0.44, 0, -0.22, a);
        lerpRot(rig.leftArmPivot, -Math.PI / 2 + 0.56, 0, 0.62, a);
        lerpRot(rig.weaponPivot, Math.PI / 2 - 0.14, 0, 0.22, a);
      } else {
        lerpRot(rig.rightArmPivot, -Math.PI / 2 + 0.74, 0, 0, a);
        lerpRot(rig.leftArmPivot, -0.78, 0.42, 0.78, a);
        lerpRot(rig.weaponPivot, Math.PI / 2 - 0.08, 0, 0, a);
      }
      return;
    }

    t.noTargetTimer = 0;
    const desiredYaw = Math.atan2(target.x - t.x, target.z - t.z);
    t.angleY = lerpAngle(t.angleY, desiredYaw, 1 - Math.exp(-14 * stanceInfo.turnSpeedMult * dt));
    if (isSniper) {
      rig.rootPivot.rotation.y = t.angleY;
      rig.torsoPivot.rotation.y = 0;
    } else {
      rig.rootPivot.rotation.y = 0;
      rig.torsoPivot.rotation.y = t.angleY;
    }

    // Mandatory 0.5-second aim-up transition before firing
    if (t.aimState !== 'ready') {
      t.aimState = 'aiming';
      t.aimTimer += dt;
      const p = Math.min(1, t.aimTimer / 0.5);
      const a = 1 - Math.exp(-14 * dt);
      if (isSniper) {
        // Smooth rise from kneeling low-ready to level scope aim
        lerpRot(rig.rightArmPivot, -Math.PI / 2 + 0.44 - 0.44 * p, 0, -0.22, a);
        lerpRot(rig.leftArmPivot, -Math.PI / 2 + 0.56 - 0.46 * p, 0, 0.62, a);
        lerpRot(rig.weaponPivot, Math.PI / 2 - 0.14, 0, 0.22, a);
      } else {
        lerpRot(rig.rightArmPivot, -Math.PI / 2 + 0.74 - 0.66 * p, 0, 0, a);
        lerpRot(rig.leftArmPivot, -0.78, 0.42, 0.78, a);
        lerpRot(rig.weaponPivot, Math.PI / 2 - 0.08, 0, 0, a);
      }
      if (t.aimTimer >= 0.5) t.aimState = 'ready';
      return;
    }

    const a = 1 - Math.exp(-18 * dt);
    if (isSniper) {
      lerpRot(rig.rightArmPivot, -Math.PI / 2 + 0.0 + t.recoil * 0.26, 0, -0.22, a);
      lerpRot(rig.leftArmPivot, -Math.PI / 2 + 0.10 + t.recoil * 0.24, 0, 0.62, a);
      lerpRot(rig.weaponPivot, Math.PI / 2 - 0.14 - t.recoil * 0.34, 0, 0.22, a);
    } else {
      // One-handed suppressed pistol: right arm aims forward, left arm across chest
      lerpRot(rig.rightArmPivot, -Math.PI / 2 + 0.08 + t.recoil * 0.28, 0, 0, a);
      lerpRot(rig.leftArmPivot, -0.78, 0.42, 0.78, a);
      lerpRot(rig.weaponPivot, Math.PI / 2 - 0.08 - t.recoil * 0.22, 0, 0, a);
    }

    t.cooldown -= dt;
    if (t.cooldown <= 0) {
      t.cooldown = 1 / (st.fireRate * stanceInfo.fireRateMult);
      t.ammo = Math.max(0, t.ammo - 1);
      t.recoil = isSniper ? 1.18 : 0.72;
      t.flashTimer = isSniper ? 0.075 : 0.055;
      rig.muzzlePoint.getWorldPosition(_vecA);
      this.spawnMuzzleFlashParticles(
        _vecA.x,
        _vecA.y,
        _vecA.z,
        target.x - _vecA.x,
        target.y + (target.flying ? 0 : 1.2) - _vecA.y,
        target.z - _vecA.z,
        t.tier6 ? 0xd946ef : isSniper ? 0xfb923c : 0xbae6fd,
        isSniper ? 1.05 : 0.52,
        isSniper && st.splashRadius > 0
      );

      // Compute Stealth Bonus Damage & Critical Hit
      const isCrit = st.critChance > 0 && Math.random() < st.critChance;
      const dmg = Math.round(st.damage * st.stealthBonusMult * (isCrit ? st.critMult : 1));
      if (st.splashRadius > 0) {
        // Explosive Sniper Round (5-0 & Tier 6 Apex Phantom)
        this.audio.playExplosion();
        this.spawnBeam(_vecA.x, _vecA.y, _vecA.z, target.x, target.y + (target.flying ? 0 : 1.2), target.z, t.tier6 ? 0xc084fc : 0xf97316, 0.2);
        this.spawnBurstParticles(target.x, target.y + 1.1, target.z, t.tier6 ? 0xd946ef : 0xf97316, 12, 5.2);
        this.spawnEmpWave(target.x, 0.35, target.z, st.splashRadius, t.tier6 ? 0xc084fc : 0xf97316, true);
        for (const e of this.enemies) {
          if (e.hp <= 0) continue;
          const d = Math.hypot(e.x - target.x, e.z - target.z);
          if (d <= st.splashRadius) {
            this.damageEnemy(
              e,
              applyBlastFalloff(dmg, d, e.id === target.id),
              t.id,
              isCrit ? '#e879f9' : '#fdba74',
              false,
              'sniper',
              st.armorPiercing,
              'blast'
            );
          }
        }
      } else if (isSniper) {
        this.audio.playGunshot(true);
        this.spawnBeam(_vecA.x, _vecA.y, _vecA.z, target.x, target.y + (target.flying ? 0 : 1.2), target.z, 0xfbbf24, 0.14);
        if (this.rollBallisticHit(t, target, _vecA.x, _vecA.y, _vecA.z, 0xfbbf24)) {
          this.damageEnemy(target, dmg, t.id, isCrit ? '#fde047' : '#fef08a', false, 'sniper', st.armorPiercing, 'bullet');
        }
      } else {
        this.audio.playGunshot(false);
        this.spawnProjectile({
          x: _vecA.x,
          y: _vecA.y,
          z: _vecA.z,
          tx: target.x,
          ty: target.y + (target.flying ? 0 : 1.2),
          tz: target.z,
          speed: 54,
          damage: dmg,
          splashRadius: 0,
          targetEnemyId: target.id,
          targetUnitId: null,
          ownerTowerId: t.id,
          isEnemyShot: false,
          isRocket: false,
          armorPiercing: st.armorPiercing,
        });
        if (isCrit) {
          this.addFloatingText(target.x, target.y + 3.0, target.z, 'STEALTH CRIT!', '#22d3ee', 0.9);
        }
      }

      if (t.ammo <= 0) {
        t.reloading = true;
        t.reloadTimer = reloadDur;
      }
    }
  }

  private updateGunslingerTower(t: TowerEntity, rig: GunslingerRig, dt: number) {
    const st = getGunslingerStats(t.topTier, t.bottomTier, !!t.tier6, t.gunslingerWeapon);
    const aura = this.getRadarAura(t.x, t.z, t.type);
    const stanceInfo = this.getTowerStanceInfo(t);
    const effectiveRange = st.range * aura.rangeMult * stanceInfo.rangeMult;
    const effectiveHidden = st.hiddenDetection || aura.hidden;

    t.leftFlashTimer = Math.max(0, t.leftFlashTimer - dt);
    t.leftRecoil = THREE.MathUtils.damp(t.leftRecoil, 0, 14.0, dt);
    if (t.leftRecoil < 0.004) t.leftRecoil = 0;
    this.pulseMuzzleFlash(rig.muzzleFlash, t.flashTimer, 0.075, 1.1);
    if (rig.leftMuzzleFlash) this.pulseMuzzleFlash(rig.leftMuzzleFlash, t.leftFlashTimer, 0.065, 1.0);

    const lerpRot = (obj: THREE.Object3D, tx: number, ty: number, tz: number, alpha: number) => {
      obj.rotation.x = THREE.MathUtils.lerp(obj.rotation.x, tx, alpha);
      obj.rotation.y = THREE.MathUtils.lerp(obj.rotation.y, ty, alpha);
      obj.rotation.z = THREE.MathUtils.lerp(obj.rotation.z, tz, alpha);
    };

    const showBountyHalo = st.isBountyHunter && t.highNoonReady && !t.reloading;
    if (rig.bountyHalo) {
      rig.bountyHalo.visible = showBountyHalo;
      if (showBountyHalo) rig.bountyHalo.rotation.z += dt * 1.4;
    }

    // Bounty Hunter Strong-Target Mark passive (3-0..5-0)
    if (st.isBountyHunter && st.markBonus > 0) {
      t.bountyMarkTimer -= dt;
      if (t.bountyMarkTimer <= 0) {
        const markTarget = this.findTarget(t.x, t.z, effectiveRange, 'strongest', effectiveHidden, true);
        if (markTarget) {
          markTarget.bountyTimer = Math.max(markTarget.bountyTimer, st.markDuration);
          markTarget.bountyBonus = Math.max(markTarget.bountyBonus, st.markBonus);
          if (!markTarget.bountyCrosshair) {
            const ch = createBountyCrosshair();
            const est = ENEMY_STATS[markTarget.type];
            ch.position.set(0, est.isBoss ? 5.8 : markTarget.type === 'pmc_exomech' ? 3.8 : 2.95, 0);
            markTarget.rig.rootPivot.add(ch);
            markTarget.bountyCrosshair = ch;
          }
          this.audio.playBountyChime();
          this.addFloatingText(markTarget.x, markTarget.y + 3.4, markTarget.z, `MARKED +${Math.round(st.markBonus * 100)}%`, '#fbbf24', 0.96);
          t.bountyMarkTimer = st.markCooldown;
        } else {
          t.bountyMarkTimer = 0.8;
        }
      }
    }

    // High Noon Mastery III: Passive adaptive weapon switching based on the situation!
    if (getMasteryTier(this.profile, 'gunslinger') >= 3 && (t.topTier >= 3 || t.bottomTier >= 3)) {
      const hasHeavy = this.enemies.some(
        (e) => e.hp > 0 && Math.hypot(e.x - t.x, e.z - t.z) <= effectiveRange && (ENEMY_STATS[e.type].isBoss || e.bountyTimer > 0 || ENEMY_STATS[e.type].armor >= 20)
      );
      const desiredW: GunslingerWeaponChoice = hasHeavy ? 'bounty' : 'dual';
      if (t.gunslingerWeapon !== desiredW) {
        t.gunslingerWeapon = desiredW;
      }
    }

    // Reload animations synced to magazine progress
    if (t.reloading) {
      t.reloadTimer -= dt;
      const prog = 1 - Math.max(0, t.reloadTimer / Math.max(0.1, st.reloadTime));
      if (rig.holsterRevolver) rig.holsterRevolver.visible = false;
      if (rig.handRevolver) rig.handRevolver.visible = true;

      if (st.weaponMode === 'shotgun' && rig.shotgunBreakPivot) {
        // Double-Barrel break-action open, drop fresh shells, snap shut
        const openAmt = prog < 0.25 ? prog / 0.25 : prog > 0.78 ? (1 - prog) / 0.22 : 1;
        rig.shotgunBreakPivot.rotation.x = openAmt * 0.72;
        lerpRot(rig.rightArmPivot, -Math.PI / 2 + 0.34, 0, -0.18, 1 - Math.exp(-12 * dt));
        lerpRot(rig.leftArmPivot, -1.05 + Math.sin(prog * Math.PI * 2) * 0.22, 0, 0.56, 1 - Math.exp(-12 * dt));
        lerpRot(rig.weaponPivot, Math.PI / 2 + 0.14, 0, 0.2, 1 - Math.exp(-12 * dt));
      } else if (st.weaponMode === 'antique_rifle' && rig.stripperClip) {
        // 5-round brass stripper clip descending from above into receiver
        rig.stripperClip.visible = prog >= 0.22 && prog <= 0.76;
        const drop = Math.max(0, Math.min(1, (prog - 0.28) / 0.38));
        rig.stripperClip.position.y = THREE.MathUtils.lerp(0.56, 0.18, drop);
        lerpRot(rig.rightArmPivot, -Math.PI / 2 + 0.3, 0, -0.2, 1 - Math.exp(-12 * dt));
        lerpRot(rig.leftArmPivot, -1.35 + (prog > 0.35 && prog < 0.7 ? 0.22 : 0), 0.1, 0.55, 1 - Math.exp(-10 * dt));
        lerpRot(rig.weaponPivot, Math.PI / 2 - 0.12, 0, 0.18, 1 - Math.exp(-12 * dt));
      } else if (st.weaponMode === 'dual') {
        const spin = Math.sin(prog * Math.PI * 2) * 0.45;
        lerpRot(rig.rightArmPivot, -Math.PI / 2 + 0.5, 0, -0.16, 1 - Math.exp(-12 * dt));
        lerpRot(rig.leftArmPivot, -Math.PI / 2 + 0.5, 0, 0.16, 1 - Math.exp(-12 * dt));
        lerpRot(rig.weaponPivot, Math.PI / 2 + 0.22 + spin, 0, 0.22, 1 - Math.exp(-12 * dt));
        if (rig.leftWeaponPivot) {
          lerpRot(rig.leftWeaponPivot, Math.PI / 2 + 0.22 - spin, 0, -0.22, 1 - Math.exp(-12 * dt));
        }
      } else {
        // Revolver cylinder reload: tilt revolver open, off-hand taps fresh speed-loader
        const bob = Math.sin(prog * Math.PI) * 0.26;
        lerpRot(rig.rightArmPivot, -Math.PI / 2 + 0.34, 0, -0.14, 1 - Math.exp(-12 * dt));
        lerpRot(rig.weaponPivot, Math.PI / 2 + 0.18, 0, -0.45, 1 - Math.exp(-12 * dt));
        lerpRot(rig.leftArmPivot, -1.16 + bob, 0, 0.72, 1 - Math.exp(-12 * dt));
      }

      if (t.reloadTimer <= 0) {
        t.reloading = false;
        t.ammo = st.maxAmmo;
        if (rig.shotgunBreakPivot) rig.shotgunBreakPivot.rotation.x = 0;
        if (rig.stripperClip) rig.stripperClip.visible = false;
        this.audio.playReloadLock();
      }
      return;
    }

    if (rig.shotgunBreakPivot) rig.shotgunBreakPivot.rotation.x = 0;
    if (rig.stripperClip) rig.stripperClip.visible = false;

    const target = this.findTarget(t.x, t.z, effectiveRange, t.priority, effectiveHidden, st.flyingDetection);
    if (!target) {
      if (t.aimState !== 'idle') {
        t.noTargetTimer += dt;
        if (t.noTargetTimer >= 1.0) {
          t.aimState = 'idle';
          t.aimTimer = 0;
          if (st.isBountyHunter) {
            t.holstered = st.weaponMode === 'bounty' || st.weaponMode === 'apex';
            t.highNoonReady = true;
          }
        }
      }
      const a = 1 - Math.exp(-9 * dt);
      const isSingleBountyRevolver = st.isBountyHunter && (st.weaponMode === 'bounty' || st.weaponMode === 'apex');
      if (isSingleBountyRevolver && t.holstered) {
        // Western Holstered Idle: revolver tucked in leather hip holster, right hand poised above grip
        if (rig.holsterRevolver) rig.holsterRevolver.visible = true;
        if (rig.handRevolver) rig.handRevolver.visible = false;
        lerpRot(rig.rightArmPivot, -0.12, 0, -0.22, a);
        lerpRot(rig.leftArmPivot, -1.1, 0, 0.82, a);
        lerpRot(rig.weaponPivot, Math.PI / 2, 0, 0, a);
      } else if (st.weaponMode === 'dual') {
        lerpRot(rig.rightArmPivot, -Math.PI / 2 + 0.68, 0, -0.12, a);
        lerpRot(rig.leftArmPivot, -Math.PI / 2 + 0.68, 0, 0.12, a);
        lerpRot(rig.weaponPivot, Math.PI / 2 - 0.08, 0, 0, a);
        if (rig.leftWeaponPivot) lerpRot(rig.leftWeaponPivot, Math.PI / 2 - 0.08, 0, 0, a);
      } else if (st.weaponMode === 'shotgun' || st.weaponMode === 'antique_rifle') {
        lerpRot(rig.rightArmPivot, -Math.PI / 2 + 0.66, 0, -0.2, a);
        lerpRot(rig.leftArmPivot, -Math.PI / 2 + 0.74, 0, 0.58, a);
        lerpRot(rig.weaponPivot, Math.PI / 2 - 0.12, 0, 0.2, a);
      } else {
        // Base Revolver low-ready trigger discipline, left arm across chest
        lerpRot(rig.rightArmPivot, -Math.PI / 2 + 0.72, 0, 0, a);
        lerpRot(rig.weaponPivot, Math.PI / 2 - 0.08, 0, 0, a);
        lerpRot(rig.leftArmPivot, -1.1, 0, 0.82, a);
      }
      return;
    }

    // Target acquired: handle High Noon Quick-Draw & 0.5s aim-up window
    t.noTargetTimer = 0;
    if (t.aimState === 'idle') {
      t.aimState = 'aiming';
      t.aimTimer = 0.5;
      if (st.isBountyHunter) {
        t.holstered = false;
        t.highNoonReady = true;
        if (st.weaponMode === 'bounty' || st.weaponMode === 'apex') {
          this.audio.playHighNoonDraw();
        }
      }
    } else if (t.aimState === 'aiming') {
      t.aimTimer -= dt;
      if (t.aimTimer <= 0) {
        t.aimState = 'ready';
        t.aimTimer = 0;
      }
    }

    if (rig.holsterRevolver) rig.holsterRevolver.visible = false;
    if (rig.handRevolver) rig.handRevolver.visible = true;

    const targetYaw = Math.atan2(target.x - t.x, target.z - t.z);
    t.angleY = lerpAngle(t.angleY, targetYaw, 1 - Math.exp(-15 * stanceInfo.turnSpeedMult * dt));
    rig.torsoPivot.rotation.y = t.angleY;

    const aimAlpha = tAlpha(t.aimState, dt);
    if (st.weaponMode === 'dual') {
      lerpRot(rig.rightArmPivot, -Math.PI / 2 + 0.08 + t.recoil * 0.28, 0, -0.06, aimAlpha);
      lerpRot(rig.leftArmPivot, -Math.PI / 2 + 0.08 + t.leftRecoil * 0.28, 0, 0.06, aimAlpha);
      lerpRot(rig.weaponPivot, Math.PI / 2 - 0.08 - t.recoil * 0.36, 0, 0, aimAlpha);
      if (rig.leftWeaponPivot) {
        lerpRot(rig.leftWeaponPivot, Math.PI / 2 - 0.08 - t.leftRecoil * 0.36, 0, 0, aimAlpha);
      }
    } else if (st.weaponMode === 'shotgun' || st.weaponMode === 'antique_rifle') {
      lerpRot(rig.rightArmPivot, -Math.PI / 2 + 0.14 + t.recoil * 0.22, 0, -0.2, aimAlpha);
      lerpRot(rig.leftArmPivot, -Math.PI / 2 + 0.22 + t.recoil * 0.18, 0, 0.58, aimAlpha);
      lerpRot(rig.weaponPivot, Math.PI / 2 - 0.14 - t.recoil * 0.34, 0, 0.2, aimAlpha);
    } else {
      lerpRot(rig.rightArmPivot, -Math.PI / 2 + 0.08 + t.recoil * 0.32, 0, 0, aimAlpha);
      lerpRot(rig.weaponPivot, Math.PI / 2 - 0.08 - t.recoil * 0.38, 0, 0, aimAlpha);
      lerpRot(rig.leftArmPivot, -1.1, 0, 0.82, aimAlpha);
    }

    if (t.aimState !== 'ready') return;

    t.cooldown -= dt;
    if (t.cooldown > 0) return;

    t.cooldown = 1 / (st.fireRate * stanceInfo.fireRateMult);
    t.ammo -= 1;

    if (st.weaponMode === 'shotgun') {
      t.recoil = 1.25;
      t.flashTimer = 0.08;
      rig.muzzlePoint.getWorldPosition(_vecA);
      this.spawnMuzzleFlashParticles(
        _vecA.x,
        _vecA.y,
        _vecA.z,
        target.x - _vecA.x,
        target.y + (target.flying ? 0 : 1.15) - _vecA.y,
        target.z - _vecA.z,
        0xfb923c,
        1.15,
        true
      );
      this.audio.playShotgunBlast();
      for (let i = 0; i < st.pelletCount; i++) {
        const sx = (Math.random() - 0.5) * st.spread;
        const sz = (Math.random() - 0.5) * st.spread;
        this.spawnProjectile({
          x: _vecA.x,
          y: _vecA.y,
          z: _vecA.z,
          tx: target.x + sx,
          ty: target.y + (target.flying ? 0 : 1.15 + (Math.random() - 0.5) * 0.4),
          tz: target.z + sz,
          speed: 48,
          damage: st.damage,
          splashRadius: 0,
          targetEnemyId: target.id,
          targetUnitId: null,
          ownerTowerId: t.id,
          isEnemyShot: false,
          isRocket: false,
        });
      }
    } else if (st.weaponMode === 'dual') {
      const useLeft = t.dualLeftNext;
      t.dualLeftNext = !t.dualLeftNext;
      if (useLeft && rig.leftMuzzlePoint) {
        t.leftRecoil = 0.95;
        t.leftFlashTimer = 0.06;
        rig.leftMuzzlePoint.getWorldPosition(_vecA);
      } else {
        t.recoil = 0.95;
        t.flashTimer = 0.06;
        rig.muzzlePoint.getWorldPosition(_vecA);
      }
      this.spawnMuzzleFlashParticles(
        _vecA.x,
        _vecA.y,
        _vecA.z,
        target.x - _vecA.x,
        target.y + (target.flying ? 0 : 1.2) - _vecA.y,
        target.z - _vecA.z,
        0xfef08a,
        0.78,
        false
      );
      this.audio.playPistolPop(false);
      this.spawnProjectile({
        x: _vecA.x,
        y: _vecA.y,
        z: _vecA.z,
        tx: target.x,
        ty: target.y + (target.flying ? 0 : 1.2),
        tz: target.z,
        speed: 52,
        damage: st.damage,
        splashRadius: 0,
        targetEnemyId: target.id,
        targetUnitId: null,
        ownerTowerId: t.id,
        isEnemyShot: false,
        isRocket: false,
      });
    } else if (st.weaponMode === 'antique_rifle') {
      t.recoil = 1.35;
      t.flashTimer = 0.1;
      rig.muzzlePoint.getWorldPosition(_vecA);
      this.spawnMuzzleFlashParticles(
        _vecA.x,
        _vecA.y,
        _vecA.z,
        target.x - _vecA.x,
        target.y + (target.flying ? 0 : 1.25) - _vecA.y,
        target.z - _vecA.z,
        0xfde047,
        1.15,
        true
      );
      this.audio.playGunshot(true);
      this.spawnBeam(_vecA.x, _vecA.y, _vecA.z, target.x, target.y + (target.flying ? 0 : 1.25), target.z, 0xfef08a, 0.18);
      if (this.rollBallisticHit(t, target, _vecA.x, _vecA.y, _vecA.z, 0xfef08a)) {
        this.damageEnemy(target, st.damage, t.id, '#fef08a', false, 'sniper', true, 'bullet');
      }
    } else {
      // Base Revolver, Bounty Hunter Quick-Draw / Fan-the-Hammer, or APEX Legend of the West
      t.recoil = 1.05;
      t.flashTimer = 0.07;
      rig.muzzlePoint.getWorldPosition(_vecA);
      this.spawnMuzzleFlashParticles(
        _vecA.x,
        _vecA.y,
        _vecA.z,
        target.x - _vecA.x,
        target.y + (target.flying ? 0 : 1.25) - _vecA.y,
        target.z - _vecA.z,
        0xfbbf24,
        0.88,
        false
      );
      const isHighNoonShot = st.isBountyHunter && t.highNoonReady;
      t.auxCounter = (t.auxCounter ?? 0) + 1;
      const isApexPrecision = st.weaponMode === 'apex' && t.auxCounter % 3 === 0;
      let shotDmg = st.damage;
      if (isHighNoonShot) {
        t.highNoonReady = false;
        const markExtra = target.bountyTimer > 0 ? 1.35 : 1.0;
        shotDmg = Math.round(st.damage * st.highNoonMult * markExtra);
        this.audio.playGunshot(true);
        this.spawnBeam(_vecA.x, _vecA.y, _vecA.z, target.x, target.y + (target.flying ? 0 : 1.25), target.z, 0xfbbf24, 0.24);
        this.damageEnemy(target, shotDmg, t.id, '#fbbf24', false, 'sniper', true, 'bullet');
        this.addFloatingText(target.x, target.y + 3.8, target.z, 'HIGH NOON!', '#fde047', 1.2);
      } else if (isApexPrecision) {
        this.audio.playGunshot(true);
        this.spawnBeam(_vecA.x, _vecA.y, _vecA.z, target.x, target.y + (target.flying ? 0 : 1.25), target.z, 0xfde047, 0.16);
        if (this.rollBallisticHit(t, target, _vecA.x, _vecA.y, _vecA.z, 0xfde047)) {
          this.damageEnemy(target, Math.round(st.damage * 4.2), t.id, '#fde047', false, 'sniper', true, 'bullet');
        }
      } else {
        this.audio.playPistolPop(false);
        if (st.weaponMode === 'apex') {
          t.dualLeftNext = !t.dualLeftNext;
          t.leftRecoil = t.dualLeftNext ? 0.95 : t.leftRecoil;
        }
        this.spawnProjectile({
          x: _vecA.x,
          y: _vecA.y,
          z: _vecA.z,
          tx: target.x,
          ty: target.y + (target.flying ? 0 : 1.2),
          tz: target.z,
          speed: 54,
          damage: shotDmg,
          splashRadius: 0,
          targetEnemyId: target.id,
          targetUnitId: null,
          ownerTowerId: t.id,
          isEnemyShot: false,
          isRocket: false,
        });
      }
    }

    if (t.ammo <= 0) {
      t.reloading = true;
      t.reloadTimer = st.reloadTime;
    }
  }

  private updateAAGunnerTower(t: TowerEntity, rig: AAGunnerRig, dt: number) {
    const st = getAAGunnerStats(t.topTier, t.bottomTier, !!t.tier6);
    // Unmanned AA Turret self-repairs up to 3x when heavily damaged
    if (t.hp > 0 && t.hp < t.maxHp * 0.4 && (t.aaSelfRepairsLeft ?? 0) > 0) {
      t.aaSelfRepairsLeft = (t.aaSelfRepairsLeft ?? 0) - 1;
      t.hp = Math.min(t.maxHp, t.hp + Math.round(t.maxHp * 0.45));
      this.spawnBurstParticles(t.x, t.y + 1.8, t.z, 0x38bdf8, 12, 4.2);
      this.addFloatingText(t.x, t.y + 3.6, t.z, `SELF-REPAIR (${t.aaSelfRepairsLeft} left)`, '#38bdf8', 1.0);
    }
    const aura = this.getRadarAura(t.x, t.z, t.type);
    const stanceInfo = this.getTowerStanceInfo(t);
    const effectiveRange = st.range * aura.rangeMult * stanceInfo.rangeMult;
    const effectiveHidden = st.hiddenDetection || aura.hidden;

    this.pulseMuzzleFlash(rig.muzzleFlash, t.flashTimer, 0.08, 1.25);
    if (rig.spinner && t.recoil > 0.02) rig.spinner.rotation.z += dt * 34 * Math.min(1, t.recoil * 2);

    const a = 1 - Math.exp(-9.5 * dt);
    const lerpRot = (obj: THREE.Object3D, tx: number, ty: number, tz: number, alpha = a) => {
      obj.rotation.x = THREE.MathUtils.lerp(obj.rotation.x, tx, alpha);
      obj.rotation.y = THREE.MathUtils.lerp(obj.rotation.y, ty, alpha);
      obj.rotation.z = THREE.MathUtils.lerp(obj.rotation.z, tz, alpha);
    };

    // Reload phase (handheld tube/mag reload OR turret dip reload)
    if (t.reloading) {
      t.reloadTimer -= dt * this.getReloadSpeedMultiplier(t.x, t.z);
      const prog = 1 - Math.max(0, t.reloadTimer / st.reloadTime);
      if (rig.turretPivot && rig.weaponPivot) {
        lerpRot(rig.weaponPivot, 0.28 + Math.sin(prog * Math.PI) * 0.14, 0, 0, 0.22);
      } else {
        const op = rig.operatorRig;
        const bob = Math.sin(prog * Math.PI) * 0.28;
        op.rightArmPivot.rotation.set(-Math.PI / 2 + 0.44, 0, -0.22);
        op.weaponPivot.rotation.set(Math.PI / 2 + 0.36, 0, -0.26);
        op.leftArmPivot.rotation.set(-1.3 + bob, 0, 0.54);
      }
      if (t.reloadTimer <= 0) {
        t.reloading = false;
        t.ammo = st.maxAmmo;
        t.salvoRemaining = 0;
      }
      return;
    }

    // AA Turret is strictly AIR-ONLY
    const target = this.findTarget(
      t.x,
      t.z,
      effectiveRange,
      t.priority,
      effectiveHidden,
      st.flyingDetection,
      true,
      true
    );

    if (!target) {
      if (t.aimState !== 'idle') {
        t.noTargetTimer += dt;
        if (t.noTargetTimer >= 1.0) {
          t.aimState = 'idle';
          t.aimTimer = 0;
        }
      }
      if (rig.turretPivot && rig.weaponPivot) {
        // Slightly depressed idle turret stance
        lerpRot(rig.weaponPivot, t.aimState === 'idle' ? 0.16 : -0.18 + t.recoil * 0.22, 0, 0);
      } else {
        const op = rig.operatorRig;
        if (t.aimState === 'idle') {
          // Low-ready trigger-discipline pose (~38° downward)
          lerpRot(op.rightArmPivot, -Math.PI / 2 + 0.68, 0, -0.22);
          lerpRot(op.leftArmPivot, -Math.PI / 2 + 0.78, 0, 0.62);
          lerpRot(op.weaponPivot, Math.PI / 2 - 0.14, 0, 0.22);
        } else {
          lerpRot(op.rightArmPivot, -Math.PI / 2 + 0.14 + t.recoil * 0.22, 0, -0.22);
          lerpRot(op.leftArmPivot, -Math.PI / 2 + 0.24 + t.recoil * 0.2, 0, 0.62);
          lerpRot(op.weaponPivot, Math.PI / 2 - 0.14 - t.recoil * 0.28, 0, 0.22);
        }
      }
      return;
    }

    t.noTargetTimer = 0;
    if (t.aimState === 'idle') {
      t.aimState = 'aiming';
      t.aimTimer = 0.5;
    } else if (t.aimState === 'aiming') {
      t.aimTimer -= dt;
      if (t.aimTimer <= 0) {
        t.aimState = 'ready';
        t.aimTimer = 0;
      }
    }

    const desiredYaw = Math.atan2(target.x - t.x, target.z - t.z);
    t.angleY = lerpAngle(t.angleY, desiredYaw, 1 - Math.exp(-14 * stanceInfo.turnSpeedMult * dt));
    const pitchUp = target.flying ? -0.34 : 0; // visibly elevate toward airborne targets

    if (rig.turretPivot && rig.weaponPivot) {
      rig.turretPivot.rotation.y = t.angleY;
      const aimAlpha = t.aimState === 'aiming' ? 1 - Math.exp(-8 * dt) : 1 - Math.exp(-18 * dt);
      lerpRot(rig.weaponPivot, (target.flying ? -0.45 : -0.14) + t.recoil * 0.18, 0, 0, aimAlpha);
    } else {
      const op = rig.operatorRig;
      op.torsoPivot.rotation.y = t.angleY;
      const aimAlpha = t.aimState === 'aiming' ? 1 - Math.exp(-8.5 * dt) : 1 - Math.exp(-20 * dt);
      lerpRot(op.rightArmPivot, -Math.PI / 2 + 0.14 + pitchUp + t.recoil * 0.24, 0, -0.22, aimAlpha);
      lerpRot(op.leftArmPivot, -Math.PI / 2 + 0.24 + pitchUp + t.recoil * 0.22, 0, 0.62, aimAlpha);
      lerpRot(op.weaponPivot, Math.PI / 2 - 0.14 - t.recoil * 0.3, 0, 0.22, aimAlpha);
    }

    if (t.aimState !== 'ready') return;

    const isAaM3 = getMasteryTier(this.profile, 'aa_gunner') >= 3;
    const aaFlyingMult = isAaM3 ? (t.topTier >= 5 || t.bottomTier >= 5 ? 3.0 : 2.0) : st.flyingBonusMult;

    // APEX Tier 6: Fires Twin Rotary Dragon's Breath Flak simultaneously alongside Homing SAM salvos!
    if (t.tier6) {
      t.auxCooldown = (t.auxCooldown ?? 0) - dt;
      if (t.auxCooldown <= 0) {
        t.auxCooldown = 0.14;
        rig.muzzlePoint.getWorldPosition(_vecA);
        for (let i = 0; i < 2; i++) {
          const offset = i === 0 ? -0.24 : 0.24;
          this.spawnProjectile({
            x: _vecA.x + offset,
            y: _vecA.y - 0.12,
            z: _vecA.z,
            tx: target.x,
            ty: target.y + (target.flying ? 0 : 1.2),
            tz: target.z,
            speed: 54,
            damage: 42,
            splashRadius: 1.8,
            targetEnemyId: target.id,
            targetUnitId: null,
            ownerTowerId: t.id,
            isEnemyShot: false,
            isRocket: false,
            flyingBonusMult: aaFlyingMult,
            burnDps: st.burnDps,
            burnDuration: st.burnDuration,
          });
        }
      }
    }
    // Top Path SAM Salvo firing
    if (st.isSam) {
      if (t.salvoRemaining > 0) {
        t.salvoTimer -= dt;
        if (t.salvoTimer <= 0) {
          t.salvoRemaining -= 1;
          t.salvoTimer = st.salvoDelay;
          t.ammo = Math.max(0, t.ammo - 1);
          t.recoil = 1.0;
          t.flashTimer = 0.08;
          rig.muzzlePoint.getWorldPosition(_vecA);
          this.spawnMuzzleFlashParticles(
            _vecA.x,
            _vecA.y,
            _vecA.z,
            target.x - _vecA.x,
            target.y + 0.5 - _vecA.y,
            target.z - _vecA.z,
            0xf97316,
            1.15,
            true
          );
          const jitterX = (Math.random() - 0.5) * 0.55;
          const jitterZ = (Math.random() - 0.5) * 0.55;
          this.spawnProjectile({
            x: _vecA.x + jitterX,
            y: _vecA.y + (Math.random() - 0.5) * 0.25,
            z: _vecA.z + jitterZ,
            tx: target.x,
            ty: target.y + (target.flying ? 0 : 1.15),
            tz: target.z,
            speed: t.bottomTier >= 5 ? 36 : 30,
            damage: st.damage,
            splashRadius: st.splashRadius,
            targetEnemyId: target.id,
            targetUnitId: null,
            ownerTowerId: t.id,
            isEnemyShot: false,
            isRocket: true,
            isHoming: true,
            flyingBonusMult: aaFlyingMult,
            armorBonusMult: st.armorBonusMult,
          });
          this.audio.playRocketLaunch();
          if (t.salvoRemaining <= 0 || t.ammo <= 0) {
            t.reloading = true;
            t.reloadTimer = st.reloadTime;
          }
        }
        return;
      }
      t.salvoRemaining = st.salvoCount;
      t.salvoTimer = 0;
      return;
    }

    // Base Flak Launcher & Bottom Path Radar Flak / Twin Vulcan
    t.cooldown -= dt;
    if (t.cooldown <= 0) {
      t.cooldown = 1 / (st.fireRate * stanceInfo.fireRateMult);
      t.ammo -= 1;
      t.recoil = 0.65;
      t.flashTimer = 0.055;
      rig.muzzlePoint.getWorldPosition(_vecA);
      this.spawnMuzzleFlashParticles(
        _vecA.x,
        _vecA.y,
        _vecA.z,
        target.x - _vecA.x,
        target.y + (target.flying ? 0 : 1.2) - _vecA.y,
        target.z - _vecA.z,
        0xfef08a,
        st.hasTwinRotary ? 1.05 : 0.9,
        !st.isRadarFlak
      );

      const shots = st.hasTwinRotary ? 2 : 1;
      for (let i = 0; i < shots; i++) {
        const offset = shots === 2 ? (i === 0 ? -0.18 : 0.18) : 0;
        this.spawnProjectile({
          x: _vecA.x + offset,
          y: _vecA.y,
          z: _vecA.z,
          tx: target.x,
          ty: target.y + (target.flying ? 0 : 1.2),
          tz: target.z,
          speed: 52,
          damage: shots === 2 ? Math.round(st.damage * 0.65) : st.damage,
          splashRadius: st.splashRadius,
          targetEnemyId: target.id,
          targetUnitId: null,
          ownerTowerId: t.id,
          isEnemyShot: false,
          isRocket: false,
          flyingBonusMult: aaFlyingMult,
          burnDps: st.burnDps > 0 ? st.burnDps : undefined,
          burnDuration: st.burnDuration > 0 ? st.burnDuration : undefined,
        });
      }
      this.audio.playGunshot(!st.isRadarFlak);

      if (t.ammo <= 0) {
        t.reloading = true;
        t.reloadTimer = st.reloadTime;
      }
    }
  }

  private updateMortarTower(t: TowerEntity, rig: MortarTeamRig, dt: number) {
    const st = getMortarStats(t.topTier, t.bottomTier, !!t.tier6);
    this.pulseMuzzleFlash(rig.muzzleFlash, t.flashTimer, 0.09, 1.45);
    if (rig.radar) rig.radar.rotation.y += dt * 3.2;

    const baseElev = st.isMlrs ? -0.58 : -0.95;
    const idleElev = st.isMlrs ? -0.44 : -0.78;
    const lerpRot = (obj: THREE.Object3D, tx: number, ty: number, tz: number, alpha: number) => {
      obj.rotation.x = THREE.MathUtils.lerp(obj.rotation.x, tx, alpha);
      obj.rotation.y = THREE.MathUtils.lerp(obj.rotation.y, ty, alpha);
      obj.rotation.z = THREE.MathUtils.lerp(obj.rotation.z, tz, alpha);
    };

    const a = 1 - Math.exp(-8.5 * dt);

    // Reloading state: Loader reaches down for shell, raises 3D shell mesh, drops into tube!
    if (t.reloading) {
      t.reloadTimer -= dt * this.getReloadSpeedMultiplier(t.x, t.z);
      const prog = 1 - Math.max(0, t.reloadTimer / st.reloadTime);
      rig.barrelPivot.rotation.x = THREE.MathUtils.lerp(rig.barrelPivot.rotation.x, baseElev + 0.08 * Math.sin(prog * Math.PI), a);

      if (!st.isMlrs) {
        // Phase 1 (0..0.35): reach down for fresh shell
        // Phase 2 (0.35..0.8): carry visible shell up over mortar tube
        // Phase 3 (0.8..1.0): drop shell in & recoil back
        rig.shellMesh.visible = prog >= 0.18 && prog <= 0.84;
        if (prog < 0.35) {
          const u = prog / 0.35;
          lerpRot(rig.loaderRig.rightArmPivot, -0.3 + u * 0.6, 0, 0.25, 0.22);
          lerpRot(rig.loaderRig.leftArmPivot, -0.25 + u * 0.5, 0, -0.2, 0.22);
        } else if (prog < 0.78) {
          const u = (prog - 0.35) / 0.43;
          lerpRot(rig.loaderRig.rightArmPivot, 0.3 - u * 2.75, 0, 0.28 + u * 0.18, 0.25);
          lerpRot(rig.loaderRig.leftArmPivot, 0.25 - u * 2.55, 0, -0.2 - u * 0.25, 0.25);
        } else {
          lerpRot(rig.loaderRig.rightArmPivot, -0.85, 0, 0.15, 0.25);
          lerpRot(rig.loaderRig.leftArmPivot, -0.75, 0, -0.15, 0.25);
        }
        lerpRot(rig.gunnerRig.rightArmPivot, -1.0, 0, -0.25, a);
        lerpRot(rig.gunnerRig.leftArmPivot, -0.95, 0, 0.3, a);
      } else {
        // MLRS reload: crew checks pod rack while launcher depresses slightly
        rig.shellMesh.visible = false;
        rig.barrelPivot.rotation.x = THREE.MathUtils.lerp(rig.barrelPivot.rotation.x, -0.32, a);
        lerpRot(rig.loaderRig.rightArmPivot, -1.25 + Math.sin(prog * Math.PI * 2) * 0.2, 0, 0.3, a);
        lerpRot(rig.loaderRig.leftArmPivot, -1.15, 0, -0.2, a);
      }

      if (t.reloadTimer <= 0) {
        t.reloading = false;
        t.ammo = st.maxAmmo;
        rig.shellMesh.visible = false;
        if (st.isMlrs) {
          // Re-acquire a full 2.5s missile lock-in after every reload
          t.aimState = 'idle';
          t.aimTimer = 0;
        }
      }
      return;
    }

    rig.shellMesh.visible = false;

    const mortarAura = this.getRadarAura(t.x, t.z, t.type);
    const target = this.findTarget(
      t.x,
      t.z,
      st.range * mortarAura.rangeMult,
      t.priority,
      st.hiddenDetection || mortarAura.hidden,
      st.flyingDetection
    );
    if (!target) {
      if (t.aimState !== 'idle') {
        t.noTargetTimer += dt;
        if (t.noTargetTimer >= 1.0) {
          t.aimState = 'idle';
          t.aimTimer = 0;
        }
      }
      // Braced / low-ready idle stance for crew & tube
      lerpRot(rig.barrelPivot, t.aimState === 'idle' ? idleElev : baseElev, 0, 0, a);
      lerpRot(rig.gunnerRig.rightArmPivot, -0.42, 0, -0.15, a);
      lerpRot(rig.gunnerRig.leftArmPivot, -0.42, 0, 0.15, a);
      lerpRot(rig.loaderRig.rightArmPivot, -0.38, 0, 0.12, a);
      lerpRot(rig.loaderRig.leftArmPivot, -0.38, 0, -0.12, a);
      return;
    }

    t.noTargetTimer = 0;
    if (t.aimState === 'idle') {
      t.aimState = 'aiming';
      t.aimTimer = st.isMlrs ? 2.5 : 0.5;
      if (st.isMlrs) {
        this.addFloatingText(t.x, t.y + 3.4, t.z, 'LOCKING 2.5s...', '#fbbf24', 0.9);
      }
    } else if (t.aimState === 'aiming') {
      t.aimTimer -= dt;
      if (t.aimTimer <= 0) {
        t.aimState = 'ready';
        t.aimTimer = 0;
      }
    }

    const desiredYaw = Math.atan2(target.x - t.x, target.z - t.z);
    t.angleY = lerpAngle(t.angleY, desiredYaw, 1 - Math.exp(-8.5 * dt));
    rig.turretPivot.rotation.y = t.angleY;

    const aimAlpha = t.aimState === 'aiming' ? 1 - Math.exp(-7.5 * dt) : 1 - Math.exp(-15 * dt);
    lerpRot(rig.barrelPivot, baseElev - t.recoil * 0.18, 0, 0, aimAlpha);
    lerpRot(rig.gunnerRig.rightArmPivot, -1.05, 0, -0.22, aimAlpha);
    lerpRot(rig.gunnerRig.leftArmPivot, -0.95, 0, 0.25, aimAlpha);
    lerpRot(rig.loaderRig.rightArmPivot, -0.82, 0, 0.18, aimAlpha);
    lerpRot(rig.loaderRig.leftArmPivot, -0.78, 0, -0.18, aimAlpha);

    if (t.aimState !== 'ready') return;

    const fireOneShell = () => {
      rig.muzzlePoint.getWorldPosition(_vecA);
      const scatter = st.isMlrs ? 0.35 : st.salvoCount > 1 ? 1.4 : 0.4;
      const tx = target.x + (Math.random() - 0.5) * scatter * 2;
      const tz = target.z + (Math.random() - 0.5) * scatter * 2;
      const ty = target.flying && st.flyingDetection ? target.y : 0.2;

      const shellMesh = new THREE.Mesh(
        st.isMlrs ? this.rocketGeo : this.mortarShellGeo,
        st.isMlrs
          ? this.rocketMat
          : new THREE.MeshBasicMaterial({ color: st.isIncendiary ? 0xff6b00 : 0xfde047 })
      );
      shellMesh.position.copy(_vecA);
      this.scene.add(shellMesh);

      const dist = Math.hypot(tx - _vecA.x, tz - _vecA.z);
      const duration = st.isMlrs ? Math.max(0.32, Math.min(0.72, dist / 46)) : Math.max(0.68, Math.min(1.25, dist / 20));
      const arcHeight = st.isMlrs ? Math.max(2.2, dist * 0.11) : Math.max(8.5, dist * 0.44);

      const isMortarM3 = getMasteryTier(this.profile, 'mortar') >= 3;
      const wpMult = isMortarM3 && st.isIncendiary ? 2.0 : 1.0;

      this.mortarShells.push({
        ownerId: t.id,
        mesh: shellMesh,
        startX: _vecA.x,
        startY: _vecA.y,
        startZ: _vecA.z,
        targetX: tx,
        targetY: ty,
        targetZ: tz,
        elapsed: 0,
        duration,
        arcHeight,
        damage: st.damage,
        splashRadius: st.splashRadius,
        isMlrs: st.isMlrs,
        armorBonusMult: st.armorBonusMult,
        hitFlying: st.flyingDetection,
        stunDuration: st.isMlrs ? 0 : st.stunDuration,
        firePoolDuration: st.firePoolDuration,
        firePoolRadius: st.firePoolRadius,
        firePoolDps: st.firePoolDps * wpMult,
        burnDps: st.burnDps * wpMult,
        burnDuration: st.burnDuration,
        slowMult: st.slowMult,
        revealsHiddenOnHit: st.revealsHiddenOnHit,
        homing: st.isMlrs,
        targetEnemyId: st.isMlrs ? target.id : undefined,
      });

      t.ammo = Math.max(0, t.ammo - 1);
      t.recoil = st.isMlrs ? 0.65 : 1.3;
      t.flashTimer = 0.08;
      this.spawnMuzzleFlashParticles(
        _vecA.x,
        _vecA.y,
        _vecA.z,
        tx - _vecA.x,
        Math.max(4, arcHeight) * 0.85,
        tz - _vecA.z,
        st.isIncendiary ? 0xf97316 : 0xfde047,
        st.isMlrs ? 1.1 : 1.45,
        true
      );
      if (st.isMlrs) this.audio.playRocketLaunch();
      else this.audio.playGunshot(true);
    };

    if (t.salvoRemaining > 0) {
      t.salvoTimer -= dt;
      if (t.salvoTimer <= 0) {
        fireOneShell();
        t.salvoRemaining -= 1;
        t.salvoTimer = st.salvoDelay;
        if (t.salvoRemaining <= 0 || t.ammo <= 0) {
          t.salvoRemaining = 0;
          t.reloading = true;
          t.reloadTimer = st.reloadTime;
        }
      }
      return;
    }

    t.cooldown -= dt;
    if (t.cooldown <= 0) {
      fireOneShell();
      if (st.salvoCount > 1 && t.ammo > 0) {
        t.salvoRemaining = st.salvoCount - 1;
        t.salvoTimer = st.salvoDelay;
      } else {
        t.reloading = true;
        t.reloadTimer = st.reloadTime;
      }
      t.cooldown = 0.1;
    }
  }

  private updateMortarShells(dt: number) {
    for (let i = this.mortarShells.length - 1; i >= 0; i--) {
      const sh = this.mortarShells[i];
      // MLRS guided rockets smoothly track their live target (and re-acquire if target dies mid-flight)
      if (sh.homing) {
        let tgt = sh.targetEnemyId !== undefined
          ? this.enemies.find((e) => e.id === sh.targetEnemyId && e.hp > 0 && (!e.flying || sh.hitFlying))
          : undefined;
        if (!tgt) {
          tgt = this.enemies
            .filter((e) => e.hp > 0 && (!e.flying || sh.hitFlying) && (!e.hidden || sh.revealsHiddenOnHit))
            .sort(
              (a, b) =>
                Math.hypot(a.x - sh.targetX, a.z - sh.targetZ) -
                Math.hypot(b.x - sh.targetX, b.z - sh.targetZ)
            )[0];
          if (tgt) sh.targetEnemyId = tgt.id;
        }
        if (tgt) {
          const trackRate = Math.min(1, dt * 16);
          sh.targetX = THREE.MathUtils.lerp(sh.targetX, tgt.x, trackRate);
          sh.targetZ = THREE.MathUtils.lerp(sh.targetZ, tgt.z, trackRate);
          sh.targetY = THREE.MathUtils.lerp(sh.targetY, tgt.flying ? tgt.y : 0.25, trackRate);
        }
      }
      sh.elapsed += dt;
      const u = Math.min(1, sh.elapsed / sh.duration);
      const px = THREE.MathUtils.lerp(sh.startX, sh.targetX, u);
      const pz = THREE.MathUtils.lerp(sh.startZ, sh.targetZ, u);
      const py = THREE.MathUtils.lerp(sh.startY, sh.targetY, u) + Math.sin(u * Math.PI) * sh.arcHeight;
      sh.mesh.position.set(px, py, pz);
      if (sh.isMlrs && u < 0.99) {
        const nextU = Math.min(1, u + 0.04);
        const nx = THREE.MathUtils.lerp(sh.startX, sh.targetX, nextU);
        const nz = THREE.MathUtils.lerp(sh.startZ, sh.targetZ, nextU);
        const ny = THREE.MathUtils.lerp(sh.startY, sh.targetY, nextU) + Math.sin(nextU * Math.PI) * sh.arcHeight;
        sh.mesh.lookAt(nx, ny, nz);
      }

      if (u >= 1) {
        this.scene.remove(sh.mesh);
        if (!sh.isMlrs) {
          (sh.mesh.material as THREE.Material).dispose();
        }
        this.detonateMortarShell(sh);
        this.mortarShells.splice(i, 1);
      }
    }
  }

  private detonateMortarShell(sh: MortarShellEntity) {
    this.audio.playExplosion();
    this.spawnBurstParticles(
      sh.targetX,
      sh.targetY + 0.4,
      sh.targetZ,
      sh.firePoolDuration > 0 ? 0xff6b00 : sh.hitFlying ? 0x38bdf8 : 0xfbbf24,
      sh.isMlrs ? 12 : 16,
      5.8
    );

    for (const e of this.enemies) {
      if (e.hp <= 0) continue;
      if (e.flying && !sh.hitFlying) continue;
      const d = Math.hypot(e.x - sh.targetX, e.z - sh.targetZ);
      if (d <= sh.splashRadius + e.hitRadius * 0.5) {
        const est = ENEMY_STATS[e.type];
        const isHeavy = est.armor >= 25 || !!est.lightFireResist;
        const baseDmg = sh.damage * (isHeavy ? sh.armorBonusMult : 1);
        const dmg = applyBlastFalloff(baseDmg, d);
        this.damageEnemy(e, dmg, sh.ownerId, sh.firePoolDuration > 0 ? '#fb923c' : sh.hitFlying ? '#7dd3fc' : '#fde047', false, 'rocket', isHeavy && sh.armorBonusMult > 1, 'blast');
        if (sh.stunDuration > 0 && !est.isBoss) {
          e.stunTimer = Math.max(e.stunTimer, sh.stunDuration);
        }
        if (sh.revealsHiddenOnHit && e.hidden) {
          e.revealedTimer = Math.max(e.revealedTimer, 6.0);
        }
        if (sh.burnDps > 0 && sh.burnDuration > 0 && !e.flying) {
          e.burnDps = Math.max(e.burnDps, sh.burnDps);
          e.burnTimer = Math.max(e.burnTimer, sh.burnDuration);
        }
      }
    }

    if (sh.firePoolDuration > 0 && sh.firePoolRadius > 0) {
      const group = new THREE.Group();
      group.position.set(sh.targetX, 0.09, sh.targetZ);
      const disc = new THREE.Mesh(
        new THREE.CircleGeometry(sh.firePoolRadius, 22),
        new THREE.MeshBasicMaterial({ color: 0xf97316, transparent: true, opacity: 0.44, depthWrite: false })
      );
      disc.rotation.x = -Math.PI / 2;
      const inner = new THREE.Mesh(
        new THREE.CircleGeometry(sh.firePoolRadius * 0.56, 16),
        new THREE.MeshBasicMaterial({ color: 0xfef08a, transparent: true, opacity: 0.54, depthWrite: false })
      );
      inner.rotation.x = -Math.PI / 2;
      inner.position.y = 0.02;
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(sh.firePoolRadius * 0.9, sh.firePoolRadius, 24),
        new THREE.MeshBasicMaterial({ color: 0xea580c, transparent: true, opacity: 0.7, side: THREE.DoubleSide, depthWrite: false })
      );
      ring.rotation.x = -Math.PI / 2;
      ring.position.y = 0.01;
      group.add(disc, inner, ring);
      this.scene.add(group);
      this.firePools.push({
        ownerId: sh.ownerId,
        group,
        x: sh.targetX,
        z: sh.targetZ,
        radius: sh.firePoolRadius,
        life: sh.firePoolDuration,
        maxLife: sh.firePoolDuration,
        tickTimer: 0.05,
        particleTimer: 0,
        poolDps: sh.firePoolDps,
        burnDps: sh.burnDps,
        burnDuration: sh.burnDuration,
        slowMult: sh.slowMult,
      });
    }
  }

  private hasSynergyPartner(syn: TowerSynergy, x: number, z: number): boolean {
    return this.towers.some((p) => p.type === syn.partner && p.hp > 0 && Math.hypot(x - p.x, z - p.z) <= syn.radius);
  }

  /** Best bonus for `stat` from a complementary partner tower within range of (x, z). */
  private getSynergyBonus(type: TowerType, x: number, z: number, stat: TowerSynergy['stat']): number {
    let best = 0;
    for (const syn of TOWER_SYNERGIES[type] ?? []) {
      if (syn.stat === stat && syn.bonus > best && this.hasSynergyPartner(syn, x, z)) best = syn.bonus;
    }
    return best;
  }

  private getReloadSpeedMultiplier(x: number, z: number): number {
    let bestBonus = 0;
    for (const eng of this.towers) {
      if (eng.type !== 'engineer' || (eng.bottomTier < 4 && !eng.tier6)) continue;
      const st = getEngineerStats(eng.topTier, eng.bottomTier, !!eng.tier6);
      if (st.reloadAuraBonus > bestBonus && Math.hypot(x - eng.x, z - eng.z) <= st.reloadAuraRadius) {
        bestBonus = st.reloadAuraBonus;
      }
    }
    const supply = this.getSupplyTruckAura(x, z);
    if (supply.reloadBonus > bestBonus) bestBonus = supply.reloadBonus;
    for (const sl of this.towers) {
      if (sl.type !== 'supply_line' || (sl.supplyLineBuffTimer ?? 0) <= 0 || !sl.supplyLineBuffPct) continue;
      const stats = getSupplyLineStats(sl.topTier);
      if (Math.hypot(x - sl.x, z - sl.z) <= stats.range) {
        const b = sl.supplyLineBuffPct / 100;
        if (b > bestBonus) bestBonus = b;
      }
    }
    const empMult = this.getEffectiveModifiers()?.empInterference ? 1 / 1.2 : 1;
    return (1 + bestBonus) * empMult;
  }

  private getRadarAura(x: number, z: number, towerType?: TowerType): { hidden: boolean; rangeMult: number } {
    let hidden = false;
    let bestRangeBonus = 0;
    // Spotter (Recon path B): +15% range to nearby towers
    let spotterRange = 0;
    for (const sp of this.towers) {
      if (sp.type !== 'recon_sniper' || sp.hp <= 0) continue;
      const r = getSpotterAuraRadius(sp.bottomTier);
      const d = Math.hypot(x - sp.x, z - sp.z);
      if (r > 0 && d > 0.1 && d <= r) spotterRange = SPOTTER_RANGE_BONUS;
    }
    for (const aa of this.towers) {
      if (aa.type !== 'aa_gunner' || !aa.tier6) continue;
      const st = getAAGunnerStats(aa.topTier, aa.bottomTier, !!aa.tier6);
      if (Math.hypot(x - aa.x, z - aa.z) <= st.radarAuraRadius) {
        hidden = true;
        if (st.radarRangeBonus > bestRangeBonus) bestRangeBonus = st.radarRangeBonus;
      }
    }
    for (const dr of this.towers) {
      if (dr.type !== 'drone_operator' || (dr.bottomTier < 3 && !dr.tier6)) continue;
      const st = getDroneOperatorStats(dr.topTier, dr.bottomTier, !!dr.tier6);
      if (Math.hypot(x - dr.x, z - dr.z) <= st.hiddenAuraRadius) {
        hidden = true;
      }
    }
    const empRangeMult = this.getEffectiveModifiers()?.empInterference ? 0.8 : 1;
    const masteryRangeMult = towerType ? getMasteryRangeMult(this.profile, towerType) : 1;
    const harvesterRangeMult = towerType !== 'harvester' ? this.getHarvesterAura(x, z).rangeMult : 1;
    const synergyRangeMult = towerType ? 1 + this.getSynergyBonus(towerType, x, z, 'range') : 1;
    return { hidden, rangeMult: (1 + spotterRange) * (1 + bestRangeBonus) * empRangeMult * masteryRangeMult * harvesterRangeMult * synergyRangeMult };
  }

  private removeEngineerAssets(ownerId: number) {
    for (let i = this.sentries.length - 1; i >= 0; i--) {
      const s = this.sentries[i];
      if (s.ownerId === ownerId) {
        this.scene.remove(s.rig.rootPivot);
        disposeObject3D(s.rig.rootPivot);
        this.sentries.splice(i, 1);
      }
    }
    for (let i = this.repairDrones.length - 1; i >= 0; i--) {
      const d = this.repairDrones[i];
      if (d.ownerId === ownerId) {
        this.scene.remove(d.rig.rootPivot);
        disposeObject3D(d.rig.rootPivot);
        this.scene.remove(d.beamLine);
        d.beamLine.geometry.dispose();
        (d.beamLine.material as THREE.Material).dispose();
        this.repairDrones.splice(i, 1);
      }
    }
  }

  private findSentrySpot(eng: TowerEntity): { x: number; z: number } | null {
    const existing = this.sentries.filter((s) => s.ownerId === eng.id);
    const radii = [2.6, 3.6, 4.6, 5.6];
    for (const r of radii) {
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2 + existing.length * 0.9;
        const px = eng.x + Math.cos(a) * r;
        const pz = eng.z + Math.sin(a) * r;
        if (!this.builtMap.isLandPlaceable(px, pz, 0.85)) continue;
        const hitTower = this.towers.some((t) => Math.hypot(t.x - px, t.z - pz) < 1.9);
        const hitSentry = this.sentries.some((s) => Math.hypot(s.x - px, s.z - pz) < 1.6);
        if (!hitTower && !hitSentry) return { x: px, z: pz };
      }
    }
    // Fallback right beside the Engineer
    const a = existing.length * 2.1 + 0.5;
    return { x: eng.x + Math.cos(a) * 1.9, z: eng.z + Math.sin(a) * 1.9 };
  }

  private spawnSentry(eng: TowerEntity) {
    const st = getEngineerStats(eng.topTier, eng.bottomTier, !!eng.tier6);
    const spot = this.findSentrySpot(eng);
    if (!spot) return;
    const tier: 3 | 4 | 5 = eng.tier6 || eng.topTier >= 5 ? 5 : eng.topTier >= 4 ? 4 : 3;
    const rig = createSentryModel(tier);
    rig.rootPivot.position.set(spot.x, 0, spot.z);
    this.scene.add(rig.rootPivot);
    this.sentries.push({
      id: this.nextId++,
      ownerId: eng.id,
      tier,
      x: spot.x,
      z: spot.z,
      angleY: 0,
      rig,
      cooldown: 0.3,
      ammo: st.sentryMaxAmmo,
      reloading: false,
      reloadTimer: 0,
      reloadDuration: st.sentryReloadTime,
      recoil: 0,
      flashTimer: 0,
    });
    this.spawnBurstParticles(spot.x, 0.5, spot.z, 0xfacc15, 7, 2.8);
    this.audio.playPlace();
  }

  private spawnRepairDrone(eng: TowerEntity) {
    const rig = createRepairDroneModel();
    rig.rootPivot.position.set(eng.x, 3.3, eng.z);
    this.scene.add(rig.rootPivot);
    const geo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]);
    const beamMat = new THREE.LineBasicMaterial({ color: 0x34d399, transparent: true, opacity: 0.85 });
    const beamLine = new THREE.Line(geo, beamMat);
    beamLine.visible = false;
    this.scene.add(beamLine);
    this.repairDrones.push({
      ownerId: eng.id,
      rig,
      x: eng.x,
      y: 3.3,
      z: eng.z,
      beamLine,
      healParticleTimer: 0,
    });
  }

  private tossThermiteCharges(eng: TowerEntity) {
    const st = getEngineerStats(eng.topTier, eng.bottomTier, !!eng.tier6);
    // Aim near first ground enemy in range, or nearest road point if no enemy yet
    let targetPt: { x: number; z: number } | null = null;
    const groundTarget = this.findTarget(eng.x, eng.z, st.range + 2.5, eng.priority, false, false);
    if (groundTarget) {
      targetPt = { x: groundTarget.x, z: groundTarget.z };
    } else {
      return;
    }

    const count = st.thermiteClusterCount;
    for (let i = 0; i < count; i++) {
      const spreadX = count > 1 ? (i - (count - 1) / 2) * 2.5 + (Math.random() - 0.5) * 0.9 : 0;
      const spreadZ = count > 1 ? (Math.random() - 0.5) * 1.8 : 0;
      const tx = targetPt.x + spreadX;
      const tz = targetPt.z + spreadZ;
      const mesh = new THREE.Mesh(
        new THREE.BoxGeometry(0.32, 0.24, 0.32),
        new THREE.MeshBasicMaterial({ color: 0xff6b00 })
      );
      mesh.position.set(eng.x, 1.8, eng.z);
      this.scene.add(mesh);
      this.thermiteCharges.push({
        ownerId: eng.id,
        mesh,
        startX: eng.x,
        startY: 1.8,
        startZ: eng.z,
        targetX: tx,
        targetZ: tz,
        elapsed: 0,
        duration: 0.48 + i * 0.09,
        poolRadius: st.thermitePoolRadius,
        poolDuration: st.thermitePoolDuration,
        poolDps: st.thermitePoolDps,
        burnDps: st.thermiteBurnDps,
        burnDuration: st.thermiteBurnDuration,
      });
    }
    this.audio.playRocketLaunch();
  }

  private spawnFirePool(c: ThermiteChargeEntity) {
    const group = new THREE.Group();
    group.position.set(c.targetX, 0.09, c.targetZ);

    const disc = new THREE.Mesh(
      new THREE.CircleGeometry(c.poolRadius, 20),
      new THREE.MeshBasicMaterial({ color: 0xf97316, transparent: true, opacity: 0.42, depthWrite: false })
    );
    disc.rotation.x = -Math.PI / 2;
    const inner = new THREE.Mesh(
      new THREE.CircleGeometry(c.poolRadius * 0.58, 16),
      new THREE.MeshBasicMaterial({ color: 0xfef08a, transparent: true, opacity: 0.52, depthWrite: false })
    );
    inner.rotation.x = -Math.PI / 2;
    inner.position.y = 0.02;
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(c.poolRadius * 0.9, c.poolRadius, 22),
      new THREE.MeshBasicMaterial({ color: 0xea580c, transparent: true, opacity: 0.65, side: THREE.DoubleSide, depthWrite: false })
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.01;
    group.add(disc, inner, ring);
    this.scene.add(group);

    this.firePools.push({
      ownerId: c.ownerId,
      group,
      x: c.targetX,
      z: c.targetZ,
      radius: c.poolRadius,
      life: c.poolDuration,
      maxLife: c.poolDuration,
      tickTimer: 0.05,
      particleTimer: 0,
      poolDps: c.poolDps,
      burnDps: c.burnDps,
      burnDuration: c.burnDuration,
    });
    this.spawnBurstParticles(c.targetX, 0.4, c.targetZ, 0xff6b00, 12, 4.6);
    this.audio.playExplosion();
  }

  private updateEngineerTower(t: TowerEntity, rig: R6Rig, dt: number) {
    const st = getEngineerStats(t.topTier, t.bottomTier, !!t.tier6);
    this.pulseMuzzleFlash(rig.muzzleFlash, t.flashTimer, 0.06, 0.85);

    // Top Path (3-0..5-0): Periodically deploy automated Sentries
    if (st.maxSentries > 0) {
      const alive = this.sentries.filter((s) => s.ownerId === t.id).length;
      if (alive < st.maxSentries) {
        t.sentryTimer -= dt;
        if (t.sentryTimer <= 0) {
          this.spawnSentry(t);
          t.sentryTimer = st.sentryInterval;
        }
      } else {
        t.sentryTimer = st.sentryInterval;
      }
    }

    // Standalone Engineer repairs damaged friendly Supply Trucks in range (no healing drone)
    t.engTruckRepairTimer = (t.engTruckRepairTimer ?? 3.5) - dt;
    if (t.engTruckRepairTimer <= 0) {
      const damagedTruck = this.towers.find(
        (tw) => tw.type === 'supply_truck' && tw.hp > 0 && tw.hp < tw.maxHp && Math.hypot(tw.x - t.x, tw.z - t.z) <= st.range + 4
      );
      if (damagedTruck) {
        const healAmt = 180 + t.topTier * 45;
        damagedTruck.hp = Math.min(damagedTruck.maxHp, damagedTruck.hp + healAmt);
        this.spawnBeam(t.x, t.y + 1.5, t.z, damagedTruck.x, damagedTruck.y + 1.3, damagedTruck.z, 0x38bdf8, 0.2);
        this.addFloatingText(damagedTruck.x, damagedTruck.y + 3.0, damagedTruck.z, `REPAIR +${healAmt}`, '#38bdf8', 0.9);
      }
      t.engTruckRepairTimer = 3.5;
    }
    if (st.hasThermite) {
      t.thermiteTimer -= dt;
      if (t.thermiteTimer <= 0) {
        const hasGround = !!this.findTarget(t.x, t.z, st.range + 2.5, t.priority, false, false);
        if (hasGround) {
          this.tossThermiteCharges(t);
          t.thermiteTimer = st.thermiteCooldown;
        } else {
          t.thermiteTimer = 0.5;
        }
      }
    }

    const a = 1 - Math.exp(-9.5 * dt);
    const lerpRot = (obj: THREE.Object3D, tx: number, ty: number, tz: number, alpha = a) => {
      obj.rotation.x = THREE.MathUtils.lerp(obj.rotation.x, tx, alpha);
      obj.rotation.y = THREE.MathUtils.lerp(obj.rotation.y, ty, alpha);
      obj.rotation.z = THREE.MathUtils.lerp(obj.rotation.z, tz, alpha);
    };

    if (t.reloading) {
      t.reloadTimer -= dt * this.getReloadSpeedMultiplier(t.x, t.z);
      const prog = 1 - Math.max(0, t.reloadTimer / Math.max(0.1, st.reloadTime));
      applyReloadPose(rig, st.isSmg ? 'two_handed' : 'pistol', prog, 1 - Math.exp(-12 * dt));
      if (t.reloadTimer <= 0) {
        t.reloading = false;
        t.ammo = st.maxAmmo;
        this.audio.playReloadLock();
      }
      return;
    }

    const engAura = this.getRadarAura(t.x, t.z, t.type);
    const stanceInfo = this.getTowerStanceInfo(t);
    const target = this.findTarget(
      t.x,
      t.z,
      st.range * engAura.rangeMult * stanceInfo.rangeMult,
      t.priority,
      st.hiddenDetection || engAura.hidden,
      st.flyingDetection
    );
    if (!target) {
      if (t.aimState !== 'idle') {
        t.noTargetTimer += dt;
        if (t.noTargetTimer >= 1.0) {
          t.aimState = 'idle';
          t.aimTimer = 0;
        }
      }
      if (st.isSmg) {
        if (t.aimState === 'idle') {
          lerpRot(rig.rightArmPivot, -Math.PI / 2 + 0.68, 0, -0.22);
          lerpRot(rig.leftArmPivot, -Math.PI / 2 + 0.78, 0, 0.62);
          lerpRot(rig.weaponPivot, Math.PI / 2 - 0.14, 0, 0.22);
        } else {
          lerpRot(rig.rightArmPivot, -Math.PI / 2 + 0.14 + t.recoil * 0.24, 0, -0.22);
          lerpRot(rig.leftArmPivot, -Math.PI / 2 + 0.24 + t.recoil * 0.22, 0, 0.62);
          lerpRot(rig.weaponPivot, Math.PI / 2 - 0.14 - t.recoil * 0.32, 0, 0.22);
        }
      } else {
        // Pistol: low-ready trigger discipline (~40° down) with left arm across chest
        const rightX = t.aimState === 'idle' ? -Math.PI / 2 + 0.72 : -Math.PI / 2 + 0.08 + t.recoil * 0.28;
        lerpRot(rig.rightArmPivot, rightX, 0, 0);
        lerpRot(rig.weaponPivot, Math.PI / 2 - 0.08 - t.recoil * 0.22, 0, 0);
        lerpRot(rig.leftArmPivot, -1.12, 0, 0.82);
      }
      return;
    }

    t.noTargetTimer = 0;
    if (t.aimState === 'idle') {
      t.aimState = 'aiming';
      t.aimTimer = 0.5;
    } else if (t.aimState === 'aiming') {
      t.aimTimer -= dt;
      if (t.aimTimer <= 0) {
        t.aimState = 'ready';
        t.aimTimer = 0;
      }
    }

    const desiredYaw = Math.atan2(target.x - t.x, target.z - t.z);
    t.angleY = lerpAngle(t.angleY, desiredYaw, 1 - Math.exp(-14 * stanceInfo.turnSpeedMult * dt));
    rig.torsoPivot.rotation.y = t.angleY;

    const aimAlpha = t.aimState === 'aiming' ? 1 - Math.exp(-8.5 * dt) : 1 - Math.exp(-20 * dt);
    if (st.isSmg) {
      lerpRot(rig.rightArmPivot, -Math.PI / 2 + 0.14 + t.recoil * 0.24, 0, -0.22, aimAlpha);
      lerpRot(rig.leftArmPivot, -Math.PI / 2 + 0.24 + t.recoil * 0.22, 0, 0.62, aimAlpha);
      lerpRot(rig.weaponPivot, Math.PI / 2 - 0.14 - t.recoil * 0.32, 0, 0.22, aimAlpha);
    } else {
      lerpRot(rig.rightArmPivot, -Math.PI / 2 + 0.08 + t.recoil * 0.28, 0, 0, aimAlpha);
      lerpRot(rig.weaponPivot, Math.PI / 2 - 0.08 - t.recoil * 0.22, 0, 0, aimAlpha);
      lerpRot(rig.leftArmPivot, -1.12, 0, 0.82, aimAlpha);
    }

    if (t.aimState !== 'ready') return;

    t.cooldown -= dt;
    if (t.cooldown <= 0) {
      t.cooldown = 1 / (st.fireRate * stanceInfo.fireRateMult);
      t.ammo -= 1;
      t.recoil = st.isSmg ? 0.85 : 1.0;
      t.flashTimer = 0.055;
      rig.muzzlePoint.getWorldPosition(_vecA);
      this.spawnMuzzleFlashParticles(
        _vecA.x,
        _vecA.y,
        _vecA.z,
        target.x - _vecA.x,
        target.y + (target.flying ? 0 : 1.2) - _vecA.y,
        target.z - _vecA.z,
        0xfef08a,
        st.isSmg ? 0.72 : 0.65,
        false
      );
      this.spawnProjectile({
        x: _vecA.x,
        y: _vecA.y,
        z: _vecA.z,
        tx: target.x,
        ty: target.y + (target.flying ? 0 : 1.2),
        tz: target.z,
        speed: 48,
        damage: st.damage,
        splashRadius: 0,
        targetEnemyId: target.id,
        targetUnitId: null,
        ownerTowerId: t.id,
        isEnemyShot: false,
        isRocket: false,
      });
      this.audio.playGunshot(false);

      if (t.ammo <= 0) {
        t.reloading = true;
        t.reloadTimer = st.reloadTime;
      }
    }
  }

  private updateSentries(dt: number) {
    for (const s of this.sentries) {
      const owner = this.towers.find((t) => t.id === s.ownerId);
      if (!owner) continue;
      const st = getEngineerStats(owner.topTier, owner.bottomTier, !!owner.tier6);
      s.flashTimer = Math.max(0, s.flashTimer - dt);
      s.recoil = THREE.MathUtils.damp(s.recoil, 0, 14.0, dt);
      if (s.recoil < 0.004) s.recoil = 0;
      this.pulseMuzzleFlash(s.rig.muzzleFlash, s.flashTimer, 0.055, 0.85);
      if (s.rig.radar) s.rig.radar.rotation.y += dt * 3.4;

      if (s.reloading) {
        s.reloadTimer -= dt * this.getReloadSpeedMultiplier(s.x, s.z);
        s.rig.weaponPivot.rotation.x = THREE.MathUtils.lerp(s.rig.weaponPivot.rotation.x, 0.34, 1 - Math.exp(-8 * dt));
        if (s.reloadTimer <= 0) {
          s.reloading = false;
          s.ammo = st.sentryMaxAmmo;
        }
        continue;
      }

      const senAura = this.getRadarAura(s.x, s.z);
      const target = this.findTarget(
        s.x,
        s.z,
        st.sentryRange * senAura.rangeMult,
        owner.priority,
        st.sentryHidden || senAura.hidden,
        true
      );
      if (!target) {
        s.rig.weaponPivot.rotation.x = THREE.MathUtils.lerp(s.rig.weaponPivot.rotation.x, 0.16, 1 - Math.exp(-7 * dt));
        continue;
      }

      const desiredYaw = Math.atan2(target.x - s.x, target.z - s.z);
      s.angleY = lerpAngle(s.angleY, desiredYaw, 1 - Math.exp(-13 * dt));
      s.rig.turretPivot.rotation.y = s.angleY;
      s.rig.weaponPivot.rotation.x = THREE.MathUtils.lerp(s.rig.weaponPivot.rotation.x, -s.recoil * 0.16, 1 - Math.exp(-14 * dt));

      s.cooldown -= dt;
      if (s.cooldown <= 0) {
        s.cooldown = 1 / st.sentryFireRate;
        s.ammo -= 1;
        s.recoil = 0.85;
        s.flashTimer = 0.05;
        s.rig.muzzlePoint.getWorldPosition(_vecA);
        this.spawnMuzzleFlashParticles(
          _vecA.x,
          _vecA.y,
          _vecA.z,
          target.x - _vecA.x,
          target.y + (target.flying ? 0 : 1.2) - _vecA.y,
          target.z - _vecA.z,
          0xfef08a,
          0.72,
          false
        );
        const ty = target.y + (target.flying ? 0 : 1.2);
        const isEngM3 = getMasteryTier(this.profile, 'engineer') >= 3;
        const teslaDmg = isEngM3 ? Math.round(st.sentryDamage * 1.3) : st.sentryDamage;
        this.spawnProjectile({
          x: _vecA.x,
          y: _vecA.y,
          z: _vecA.z,
          tx: target.x,
          ty,
          tz: target.z,
          speed: 48,
          damage: teslaDmg,
          splashRadius: 0,
          targetEnemyId: target.id,
          targetUnitId: null,
          ownerTowerId: owner.id,
          isEnemyShot: false,
          isRocket: false,
        });
        if (isEngM3) {
          this.spawnBeam(_vecA.x, _vecA.y, _vecA.z, target.x, ty, target.z, 0x38bdf8, 0.12);
          const arcTarget = this.enemies.find((e) => e.id !== target.id && e.hp > 0 && Math.hypot(e.x - target.x, e.z - target.z) <= 5.5);
          if (arcTarget) {
            this.spawnBeam(target.x, ty, target.z, arcTarget.x, arcTarget.y + 1.0, arcTarget.z, 0x22d3ee, 0.14);
            this.damageEnemy(arcTarget, Math.round(st.sentryDamage * 0.35), owner.id, '#38bdf8', false, 'rail', true);
          }
        }
        this.audio.playGunshot(false);

        if (st.sentryHasRockets && Math.random() < st.sentryRocketChance) {
          this.audio.playRocketLaunch();
          this.spawnProjectile({
            x: _vecA.x,
            y: _vecA.y + 0.25,
            z: _vecA.z,
            tx: target.x,
            ty,
            tz: target.z,
            speed: 32,
            damage: st.sentryRocketDamage,
            splashRadius: st.sentryRocketSplash,
            targetEnemyId: target.id,
            targetUnitId: null,
            ownerTowerId: owner.id,
            isEnemyShot: false,
            isRocket: true,
          });
        }

        if (s.ammo <= 0) {
          s.reloading = true;
          s.reloadDuration = st.sentryReloadTime;
          s.reloadTimer = st.sentryReloadTime;
        }
      }
    }
  }

  private updateRepairDrones(dt: number) {
    const t = this.simTime;
    for (const d of this.repairDrones) {
      const owner = this.towers.find((tw) => tw.id === d.ownerId);
      if (!owner) continue;
      const st = getEngineerStats(owner.topTier, owner.bottomTier, !!owner.tier6);
      for (const r of d.rig.rotors) r.rotation.y += dt * 24;

      // Find most injured Barracks/PMC unit within Engineer heal radius
      let bestUnit: UnitEntity | null = null;
      let bestRatio = 1;
      for (const u of this.units) {
        if (u.hp <= 0 || u.hp >= u.maxHp) continue;
        if (Math.hypot(u.x - owner.x, u.z - owner.z) <= st.healRadius) {
          const ratio = u.hp / u.maxHp;
          if (ratio < bestRatio) {
            bestRatio = ratio;
            bestUnit = u;
          }
        }
      }

      // In Elite/Expert mode, Engineer Repair Drones also repair damaged placed towers
      let bestTower: TowerEntity | null = null;
      if (this.isTowerDeathEnabled()) {
        let bestTowerRatio = 1;
        for (const tw of this.towers) {
          if (tw.hp <= 0 || tw.hp >= tw.maxHp) continue;
          if (Math.hypot(tw.x - owner.x, tw.z - owner.z) <= st.healRadius * 1.15) {
            const ratio = tw.hp / tw.maxHp;
            if (ratio < bestTowerRatio) {
              bestTowerRatio = ratio;
              bestTower = tw;
            }
          }
        }
        if (bestTower && bestUnit && bestTower.hp / bestTower.maxHp < 0.72) {
          bestUnit = null;
        }
      }

      const targetX = bestUnit ? bestUnit.x : bestTower ? bestTower.x : owner.x + Math.cos(t * 1.4 + d.ownerId) * 1.6;
      const targetZ = bestUnit ? bestUnit.z : bestTower ? bestTower.z : owner.z + Math.sin(t * 1.4 + d.ownerId) * 1.6;
      const goalY = (bestUnit || bestTower ? 3.2 : 3.6) + Math.sin(t * 3.5 + d.ownerId) * 0.2;
      const alpha = 1 - Math.exp(-4.5 * dt);
      d.x = THREE.MathUtils.lerp(d.x, targetX, alpha);
      d.y = THREE.MathUtils.lerp(d.y, goalY, alpha);
      d.z = THREE.MathUtils.lerp(d.z, targetZ, alpha);
      d.rig.rootPivot.position.set(d.x, d.y, d.z);

      if (bestUnit) {
        bestUnit.hp = Math.min(bestUnit.maxHp, bestUnit.hp + st.healPerSec * dt);
        const pos = d.beamLine.geometry.attributes.position as THREE.BufferAttribute;
        pos.setXYZ(0, d.x, d.y - 0.18, d.z);
        pos.setXYZ(1, bestUnit.x, bestUnit.y + 1.25, bestUnit.z);
        pos.needsUpdate = true;
        d.beamLine.visible = true;
        d.healParticleTimer -= dt;
        if (d.healParticleTimer <= 0) {
          d.healParticleTimer = 0.28;
          this.spawnBurstParticles(bestUnit.x, 1.4, bestUnit.z, 0x34d399, 2, 1.6);
        }
      } else if (bestTower) {
        bestTower.hp = Math.min(bestTower.maxHp, bestTower.hp + st.healPerSec * 1.35 * dt);
        const pos = d.beamLine.geometry.attributes.position as THREE.BufferAttribute;
        pos.setXYZ(0, d.x, d.y - 0.18, d.z);
        pos.setXYZ(1, bestTower.x, bestTower.y + 1.5, bestTower.z);
        pos.needsUpdate = true;
        d.beamLine.visible = true;
        d.healParticleTimer -= dt;
        if (d.healParticleTimer <= 0) {
          d.healParticleTimer = 0.3;
          this.spawnBurstParticles(bestTower.x, bestTower.y + 1.6, bestTower.z, 0x34d399, 2, 1.8);
        }
      } else {
        d.beamLine.visible = false;
      }
    }
  }

  private updateThermiteAndPools(dt: number) {
    for (let i = this.thermiteCharges.length - 1; i >= 0; i--) {
      const c = this.thermiteCharges[i];
      c.elapsed += dt;
      const u = Math.min(1, c.elapsed / c.duration);
      const px = THREE.MathUtils.lerp(c.startX, c.targetX, u);
      const pz = THREE.MathUtils.lerp(c.startZ, c.targetZ, u);
      const py = THREE.MathUtils.lerp(c.startY, 0.2, u) + Math.sin(u * Math.PI) * 3.8;
      c.mesh.position.set(px, py, pz);
      c.mesh.rotation.x += dt * 10;
      c.mesh.rotation.z += dt * 8;
      if (u >= 1) {
        this.scene.remove(c.mesh);
        c.mesh.geometry.dispose();
        (c.mesh.material as THREE.Material).dispose();
        this.spawnFirePool(c);
        this.thermiteCharges.splice(i, 1);
      }
    }

    for (let i = this.firePools.length - 1; i >= 0; i--) {
      const p = this.firePools[i];
      p.life -= dt;
      const fade = Math.max(0, Math.min(1, p.life / 1.1));
      const pulse = 0.94 + Math.sin(this.simTime * 10 + i) * 0.06;
      p.group.scale.setScalar(pulse);
      p.group.children.forEach((child, idx) => {
        const m = (child as THREE.Mesh).material as THREE.MeshBasicMaterial;
        m.opacity = (idx === 0 ? 0.42 : idx === 1 ? 0.52 : 0.65) * fade;
      });

      p.particleTimer -= dt;
      if (p.particleTimer <= 0) {
        p.particleTimer = 0.14;
        const a = Math.random() * Math.PI * 2;
        const r = Math.random() * p.radius * 0.85;
        this.spawnBurstParticles(p.x + Math.cos(a) * r, 0.25, p.z + Math.sin(a) * r, 0xf97316, 1, 2.2);
      }

      p.tickTimer -= dt;
      if (p.tickTimer <= 0) {
        p.tickTimer = 0.35;
        for (const e of this.enemies) {
          if (e.hp <= 0 || e.flying) continue;
          if (Math.hypot(e.x - p.x, e.z - p.z) <= p.radius + e.hitRadius * 0.5) {
            this.damageEnemy(e, p.poolDps * 0.35, p.ownerId, '#fb923c', true, 'burn');
            e.burnDps = Math.max(e.burnDps, p.burnDps);
            e.burnTimer = Math.max(e.burnTimer, p.burnDuration);
            if (p.slowMult && p.slowMult < 1) {
              e.slowTimer = Math.max(e.slowTimer, 0.75);
              e.slowMult = Math.min(e.slowMult, p.slowMult);
            }
          }
        }
      }

      if (p.life <= 0) {
        this.scene.remove(p.group);
        disposeObject3D(p.group);
        this.firePools.splice(i, 1);
      }
    }
  }

  private updateMarksmanTower(t: TowerEntity, rig: R6Rig, dt: number) {
    const st = getMarksmanStats(t.topTier, 0, !!t.tier6);
    const dmgMult = 1 + getMasteryDamageBonusPct(this.profile, 'marksman') / 100;
    const rangeMult = 1 + getMasteryRangeBonusPct(this.profile, 'marksman') / 100;
    this.pulseMuzzleFlash(rig.muzzleFlash, t.flashTimer, 0.09, st.weaponMode === 'nuclear' ? 1.8 : 1.3);

    const a = 1 - Math.exp(-9.5 * dt);
    const lerpRot = (obj: THREE.Object3D, tx: number, ty: number, tz: number, alpha = a) => {
      obj.rotation.x = THREE.MathUtils.lerp(obj.rotation.x, tx, alpha);
      obj.rotation.y = THREE.MathUtils.lerp(obj.rotation.y, ty, alpha);
      obj.rotation.z = THREE.MathUtils.lerp(obj.rotation.z, tz, alpha);
    };

    // Smoothly blended 4-stage marksman rifle reload
    if (t.reloading) {
      t.reloadTimer -= dt * this.getReloadSpeedMultiplier(t.x, t.z);
      const prog = 1 - Math.max(0, t.reloadTimer / Math.max(0.1, st.reloadTime));
      applyReloadPose(rig, 'two_handed', prog, 1 - Math.exp(-12 * dt));
      if (t.reloadTimer <= 0) {
        t.reloading = false;
        t.ammo = st.maxAmmo;
        this.audio.playReloadLock();
      }
      return;
    }

    const capAura = this.getMarksmanCaptainAura(t);
    const aura = this.getRadarAura(t.x, t.z, t.type);
    const stanceInfo = this.getTowerStanceInfo(t);
    const effRange = st.range * rangeMult * aura.rangeMult * capAura.rangeMult * stanceInfo.rangeMult;
    const effHidden = st.hiddenDetection || aura.hidden;
    const target = this.findTarget(t.x, t.z, effRange, t.priority, effHidden, st.flyingDetection);
    if (!target) {
      if (t.aimState !== 'idle') {
        t.noTargetTimer += dt;
        if (t.noTargetTimer >= 1.0) {
          t.aimState = 'idle';
          t.aimTimer = 0;
        }
      }
      if (t.aimState === 'idle') {
        // Low-ready trigger-discipline pose (~38° downward, both hands on weapon)
        lerpRot(rig.rightArmPivot, -Math.PI / 2 + 0.68, 0, -0.22);
        lerpRot(rig.leftArmPivot, -Math.PI / 2 + 0.78, 0, 0.62);
        lerpRot(rig.weaponPivot, Math.PI / 2 - 0.14, 0, 0.22);
      } else {
        lerpRot(rig.rightArmPivot, -Math.PI / 2 + 0.14 + t.recoil * 0.24, 0, -0.22);
        lerpRot(rig.leftArmPivot, -Math.PI / 2 + 0.24 + t.recoil * 0.22, 0, 0.62);
        lerpRot(rig.weaponPivot, Math.PI / 2 - 0.14 - t.recoil * 0.34, 0, 0.22);
      }
      return;
    }

    t.noTargetTimer = 0;
    if (t.aimState === 'idle') {
      t.aimState = 'aiming';
      t.aimTimer = 0.5;
    } else if (t.aimState === 'aiming') {
      t.aimTimer -= dt;
      if (t.aimTimer <= 0) {
        t.aimState = 'ready';
        t.aimTimer = 0;
      }
    }

    const desiredYaw = Math.atan2(target.x - t.x, target.z - t.z);
    t.angleY = lerpAngle(t.angleY, desiredYaw, 1 - Math.exp(-14 * stanceInfo.turnSpeedMult * dt));
    rig.rootPivot.rotation.y = t.angleY;

    // Raise smoothly from low-ready during aim-up, then track sharp recoil kick & recovery
    const aimAlpha = t.aimState === 'aiming' ? 1 - Math.exp(-8.5 * dt) : 1 - Math.exp(-20 * dt);
    lerpRot(rig.rightArmPivot, -Math.PI / 2 + 0.14 + t.recoil * 0.26, 0, -0.22, aimAlpha);
    lerpRot(rig.leftArmPivot, -Math.PI / 2 + 0.24 + t.recoil * 0.22, 0, 0.62, aimAlpha);
    lerpRot(rig.weaponPivot, Math.PI / 2 - 0.14 - t.recoil * 0.36, 0, 0.22, aimAlpha);

    if (t.aimState !== 'ready') return;

    t.cooldown -= dt;
    if (t.cooldown > 0) return;

    t.cooldown = 1 / (st.fireRate * stanceInfo.fireRateMult);
    t.ammo -= 1;
    t.recoil = st.weaponMode === 'nuclear' ? 1.55 : st.weaponMode === 'laser' ? 0.85 : 1.15;
    t.flashTimer = st.weaponMode === 'nuclear' ? 0.14 : 0.09;

    rig.muzzlePoint.getWorldPosition(_vecA);
    const ty = target.y + (target.flying ? 0 : 1.25);
    const hitDmg = Math.round(st.damage * dmgMult * capAura.dmgMult);

    if (st.weaponMode === 'nuclear') {
      // Nuclear Sniper shoots glowing radioactive nuclear bullets!
      this.spawnBeam(_vecA.x, _vecA.y, _vecA.z, target.x, ty, target.z, 0xa3e635, 0.34);
      this.spawnMuzzleFlashParticles(_vecA.x, _vecA.y, _vecA.z, target.x - _vecA.x, ty - _vecA.y, target.z - _vecA.z, 0x84cc16, 1.55, true);
      this.spawnBurstParticles(target.x, ty, target.z, 0x84cc16, 22, 9.5);
      this.spawnBurstParticles(target.x, ty + 1.2, target.z, 0xfacc15, 10, 6.5);
      if (this.effectsQuality === 'high') {
        this.spawnBurstParticles(target.x, ty + 2.8, target.z, 0x4b5563, 14, 4.2);
      }
      this.spawnEmpWave(target.x, 0.35, target.z, st.splashRadius, 0x84cc16, false);
      this.triggerHeavyShake(0.24);
      this.audio.playNuclearDetonation();
      const nowMs = Date.now();
      if (nowMs - this.lastNukeCommsMs > 16000) {
        this.lastNukeCommsMs = nowMs;
        this.emitComms('marksman_nuke', STRIKE_CALLOUTS.nuke, 'critical');
      }
      this.damageEnemy(target, hitDmg, t.id, '#a3e635', false, 'sniper', true, 'nuclear');
      for (const e of this.enemies) {
        if (e.hp <= 0) continue;
        const d = Math.hypot(e.x - target.x, e.z - target.z);
        if (d <= st.splashRadius) {
          if (e.id !== target.id) {
            this.damageEnemy(e, applyBlastFalloff(hitDmg, d, false), t.id, '#bef264', false, 'sniper', true, 'nuclear');
          }
          e.burnTimer = Math.max(e.burnTimer, st.radDuration);
          e.burnDps = Math.max(e.burnDps, st.radDps);
          e.burnOwnerId = t.id;
          e.slowTimer = Math.max(e.slowTimer, 3.2);
          e.slowMult = Math.min(e.slowMult, st.slowMult);
        }
      }
    } else if (st.weaponMode === 'laser') {
      // Laser Sniper: high-energy piercing cyan beam (+ splash on Tier 4)
      this.spawnBeam(_vecA.x, _vecA.y, _vecA.z, target.x, ty, target.z, 0x22d3ee, 0.24);
      this.spawnMuzzleFlashParticles(_vecA.x, _vecA.y, _vecA.z, target.x - _vecA.x, ty - _vecA.y, target.z - _vecA.z, 0x22d3ee, 1.2, false);
      this.damageEnemy(target, hitDmg, t.id, '#22d3ee', false, 'sniper', true, 'laser');
      if (st.splashRadius > 0) {
        this.spawnBurstParticles(target.x, ty, target.z, 0x38bdf8, 12, 5.5);
        for (const e of this.enemies) {
          if (e.id === target.id || e.hp <= 0) continue;
          const d = Math.hypot(e.x - target.x, e.z - target.z);
          if (d <= st.splashRadius) {
            this.damageEnemy(e, applyBlastFalloff(hitDmg, d, false), t.id, '#67e8f9', false, 'sniper', true, 'laser');
          }
        }
      }
      if (st.pierceCount > 0) {
        const dx = target.x - t.x;
        const dz = target.z - t.z;
        const len = Math.max(0.01, Math.hypot(dx, dz));
        const dirX = dx / len;
        const dirZ = dz / len;
        const pierced = this.enemies
          .filter((e) => {
            if (e.id === target.id || e.hp <= 0) return false;
            if (e.hidden && !effHidden && e.revealedTimer <= 0) return false;
            const along = (e.x - target.x) * dirX + (e.z - target.z) * dirZ;
            if (along < -0.2 || along > 18) return false;
            return Math.abs((e.x - target.x) * -dirZ + (e.z - target.z) * dirX) <= e.hitRadius + 1.2;
          })
          .sort((aE, bE) => Math.hypot(aE.x - t.x, aE.z - t.z) - Math.hypot(bE.x - t.x, bE.z - t.z))
          .slice(0, st.pierceCount);
        for (const pe of pierced) {
          this.damageEnemy(pe, Math.round(hitDmg * 0.8), t.id, '#38bdf8', false, 'sniper', true);
        }
      }
      this.audio.playGunshot(true);
    } else {
      // Base Sniper (Tiers 0–2): crisp high-velocity ballistic tracer + pierce at T2
      this.spawnBeam(_vecA.x, _vecA.y, _vecA.z, target.x, ty, target.z, 0xfef08a, 0.2);
      this.spawnStrayRound(_vecA.x, _vecA.y, _vecA.z, target, 0xfef08a);
      this.spawnMuzzleFlashParticles(_vecA.x, _vecA.y, _vecA.z, target.x - _vecA.x, ty - _vecA.y, target.z - _vecA.z, 0xfde047, 1.15, true);
      this.damageEnemy(target, hitDmg, t.id, '#fef08a', false, 'sniper', st.armorPiercing);
      if (st.pierceCount > 0) {
        const dx = target.x - t.x;
        const dz = target.z - t.z;
        const len = Math.max(0.01, Math.hypot(dx, dz));
        const dirX = dx / len;
        const dirZ = dz / len;
        const pierced = this.enemies
          .filter((e) => {
            if (e.id === target.id || e.hp <= 0) return false;
            if (e.hidden && !effHidden && e.revealedTimer <= 0) return false;
            const along = (e.x - target.x) * dirX + (e.z - target.z) * dirZ;
            if (along < -0.2 || along > 14) return false;
            return Math.abs((e.x - target.x) * -dirZ + (e.z - target.z) * dirX) <= e.hitRadius + 1.15;
          })
          .slice(0, st.pierceCount);
        for (const pe of pierced) {
          this.damageEnemy(pe, Math.round(hitDmg * 0.75), t.id, '#fde047', false, 'sniper', st.armorPiercing);
        }
      }
      this.audio.playGunshot(true);
    }

    if (t.ammo <= 0) {
      t.reloading = true;
      t.reloadTimer = st.reloadTime;
    }
  }

  private updateReconSniperTower(t: TowerEntity, rig: R6Rig, dt: number) {
    const st = getReconSniperStats(t.topTier, t.bottomTier, !!t.tier6);
    if ((t.reconRevealCooldown ?? 0) > 0) {
      t.reconRevealCooldown = Math.max(0, (t.reconRevealCooldown ?? 0) - dt);
    }
    if ((t.reconRevealActiveTimer ?? 0) > 0) {
      t.reconRevealActiveTimer = Math.max(0, (t.reconRevealActiveTimer ?? 0) - dt);
    }
    const abilityActive = (t.reconRevealActiveTimer ?? 0) > 0;
    const auraRadius = getSpotterAuraRadius(t.bottomTier);
    if (auraRadius > 0) {
      for (const e of this.enemies) {
        if (e.hp > 0 && e.hidden && Math.hypot(e.x - t.x, e.z - t.z) <= auraRadius) {
          e.revealedTimer = Math.max(e.revealedTimer, 0.5);
        }
      }
    }
    this.pulseMuzzleFlash(rig.muzzleFlash, t.flashTimer, 0.09, 1.25);

    const a = 1 - Math.exp(-9.5 * dt);
    const lerpRot = (obj: THREE.Object3D, tx: number, ty: number, tz: number, alpha = a) => {
      obj.rotation.x = THREE.MathUtils.lerp(obj.rotation.x, tx, alpha);
      obj.rotation.y = THREE.MathUtils.lerp(obj.rotation.y, ty, alpha);
      obj.rotation.z = THREE.MathUtils.lerp(obj.rotation.z, tz, alpha);
    };

    // Kneeling stance for Tiers 0–4; Prone stance for Max Level (Tier 5 / Tier 6)
    const isKneelingSniper = rig.torsoPivot.userData.stance !== 'prone'; // upright arm poses; the stance layer adds crouch and prone
    rig.rootPivot.position.y = rig.groundOffsetY ?? 0.025;

    // Bolt-action / magazine reload animation synced cleanly in kneeling or prone pose
    if (t.reloading) {
      t.reloadTimer -= dt * this.getReloadSpeedMultiplier(t.x, t.z);
      const prog = 1 - Math.max(0, t.reloadTimer / st.reloadTime);
      if (isKneelingSniper) {
        applyReloadPose(rig, 'two_handed', prog, 1 - Math.exp(-12 * dt));
      } else {
        const bob = Math.sin(prog * Math.PI) * 0.24;
        lerpRot(rig.headPivot, -SNIPER_TORSO_X + 0.18, 0, 0, 1 - Math.exp(-10 * dt));
        lerpRot(rig.rightArmPivot, SNIPER_ARM_BASE_X + 0.14, 0, -0.34, 1 - Math.exp(-10 * dt));
        lerpRot(rig.weaponPivot, Math.PI / 2 - 0.18, 0, -0.06, 1 - Math.exp(-10 * dt));
        lerpRot(rig.leftArmPivot, SNIPER_ARM_BASE_X + 0.34 - bob, 0, 0.44 + bob * 0.4, 1 - Math.exp(-12 * dt));
        rig.weaponPivot.position.y = THREE.MathUtils.lerp(rig.weaponPivot.position.y, -0.62, 0.25);
      }
      if (t.reloadTimer <= 0) {
        t.reloading = false;
        t.ammo = st.maxAmmo;
      }
      return;
    }

    const snAura = this.getRadarAura(t.x, t.z, t.type);
    const stanceInfo = this.getTowerStanceInfo(t);
    const effHidden = st.hiddenDetection || snAura.hidden || abilityActive;
    const target = this.findTarget(
      t.x,
      t.z,
      st.range * snAura.rangeMult * stanceInfo.rangeMult,
      t.priority,
      effHidden,
      st.flyingDetection
    );
    if (!target) {
      if (t.aimState !== 'idle') {
        t.noTargetTimer += dt;
        if (t.noTargetTimer >= 1.0) {
          t.aimState = 'idle';
          t.aimTimer = 0;
        }
      }
      if (isKneelingSniper) {
        lerpRot(rig.headPivot, -0.1, 0, 0);
        if (t.aimState === 'idle') {
          // Low-ready trigger discipline (~35° down) in kneeling stance
          lerpRot(rig.rightArmPivot, -Math.PI / 2 + 0.48, 0, -0.22);
          lerpRot(rig.leftArmPivot, -Math.PI / 2 + 0.58, 0, 0.62);
          lerpRot(rig.weaponPivot, Math.PI / 2 - 0.14, 0, 0.22);
        } else {
          lerpRot(rig.rightArmPivot, -Math.PI / 2 + 0.04 + t.recoil * 0.24, 0, -0.22);
          lerpRot(rig.leftArmPivot, -Math.PI / 2 + 0.14 + t.recoil * 0.2, 0, 0.62);
          lerpRot(rig.weaponPivot, Math.PI / 2 - 0.14 - t.recoil * 0.26, 0, 0.22);
        }
      } else {
        // Keep prone body flat; lower rifle barrel onto bipod in low-ready idle
        lerpRot(rig.headPivot, -SNIPER_TORSO_X + 0.08, 0, 0);
        lerpRot(rig.rightArmPivot, SNIPER_ARM_BASE_X + 0.12, 0, -0.34);
        lerpRot(rig.leftArmPivot, SNIPER_ARM_BASE_X + 0.18, 0, 0.58);
        if (t.aimState === 'idle') {
          lerpRot(rig.weaponPivot, Math.PI / 2 + 0.04, 0, 0.34);
        } else {
          lerpRot(rig.weaponPivot, Math.PI / 2 - 0.12 - t.recoil * 0.16, 0, 0.34);
        }
      }
      rig.weaponPivot.position.y = -0.62 + t.recoil * 0.1;
      return;
    }

    t.noTargetTimer = 0;
    if (t.aimState === 'idle') {
      t.aimState = 'aiming';
      t.aimTimer = 0.5;
    } else if (t.aimState === 'aiming') {
      t.aimTimer -= dt;
      if (t.aimTimer <= 0) {
        t.aimState = 'ready';
        t.aimTimer = 0;
      }
    }

    // Rotate the entire sniper horizontally around Y-axis to track target
    const desiredYaw = Math.atan2(target.x - t.x, target.z - t.z);
    t.angleY = lerpAngle(t.angleY, desiredYaw, 1 - Math.exp(-15 * stanceInfo.turnSpeedMult * dt));
    rig.rootPivot.rotation.y = t.angleY;

    // Smoothly raise rifle barrel from low-ready over 0.5s aim-up time
    const aimAlpha = t.aimState === 'aiming' ? 1 - Math.exp(-7.5 * dt) : 1 - Math.exp(-20 * dt);
    if (isKneelingSniper) {
      lerpRot(rig.headPivot, -0.1, 0, 0, aimAlpha);
      lerpRot(rig.rightArmPivot, -Math.PI / 2 + 0.04 + t.recoil * 0.24, 0, -0.22, aimAlpha);
      lerpRot(rig.leftArmPivot, -Math.PI / 2 + 0.14 + t.recoil * 0.2, 0, 0.62, aimAlpha);
      lerpRot(rig.weaponPivot, Math.PI / 2 - 0.14 - t.recoil * 0.26, 0, 0.22, aimAlpha);
    } else {
      lerpRot(rig.headPivot, -SNIPER_TORSO_X + 0.06, 0, 0, aimAlpha);
      lerpRot(rig.rightArmPivot, SNIPER_ARM_BASE_X + 0.12 + t.recoil * 0.08, 0, -0.34, aimAlpha);
      lerpRot(rig.leftArmPivot, SNIPER_ARM_BASE_X + 0.18 + t.recoil * 0.06, 0, 0.58, aimAlpha);
      lerpRot(rig.weaponPivot, Math.PI / 2 - 0.13 - t.recoil * 0.16, 0, 0.34, aimAlpha);
    }
    rig.weaponPivot.position.y = -0.62 + t.recoil * 0.12;

    if (t.aimState !== 'ready') return;

    t.cooldown -= dt;
    if (t.cooldown <= 0) {
      t.cooldown = 1 / (st.fireRate * stanceInfo.fireRateMult);
      t.ammo -= 1;
      t.recoil = st.isAutoSniper ? 0.65 : 1.25;
      t.flashTimer = st.isAutoSniper ? 0.05 : 0.09;
      rig.muzzlePoint.getWorldPosition(_vecA);
      this.spawnMuzzleFlashParticles(
        _vecA.x,
        _vecA.y,
        _vecA.z,
        target.x - _vecA.x,
        target.y + (target.flying ? 0 : 1.25) - _vecA.y,
        target.z - _vecA.z,
        st.isAutoSniper ? 0xbae6fd : 0xfde047,
        st.isAutoSniper ? 0.8 : 1.18,
        !st.isAutoSniper
      );
      const ty = target.y + (target.flying ? 0 : 1.25);

      if (st.isAutoSniper) {
        // Bottom Path (0-3..0-5): Purely ballistic rapid Recon Tag / Reveal rounds (NO fire/burn!)
        this.spawnProjectile({
          x: _vecA.x,
          y: _vecA.y,
          z: _vecA.z,
          tx: target.x,
          ty,
          tz: target.z,
          speed: 56,
          damage: st.damage,
          splashRadius: 0,
          targetEnemyId: target.id,
          targetUnitId: null,
          ownerTowerId: t.id,
          isEnemyShot: false,
          isRocket: false,
          revealDuration: st.revealDuration,
          tagBonus: st.tagBonus,
        });
        this.audio.playGunshot(true);
      } else {
        // Base & Top Path (3-0..5-0): High-velocity sniper tracer (+ Laser Conversion at Mastery III!)
        const isReconM3 = getMasteryTier(this.profile, 'recon_sniper') >= 3;
        const beamColor = isReconM3 ? 0x22d3ee : st.isAntiMateriel ? 0xbae6fd : 0xfef08a;
        this.spawnBeam(_vecA.x, _vecA.y, _vecA.z, target.x, ty, target.z, beamColor, isReconM3 ? 0.28 : 0.22);
        if (this.rollBallisticHit(t, target, _vecA.x, _vecA.y, _vecA.z, beamColor)) {
          this.damageEnemy(
            target,
            st.damage,
            t.id,
            isReconM3 ? '#22d3ee' : st.armorPiercing ? '#7dd3fc' : '#fef08a',
            false,
            isReconM3 ? 'rail' : 'sniper',
            isReconM3 || st.armorPiercing,
            isReconM3 ? 'laser' : 'bullet'
          );
        }
        // APEX Ghost Marksman: Recon Tag/Reveal passive (NO fire DPS)
        if (st.revealDuration > 0) {
          target.revealedTimer = Math.max(target.revealedTimer, st.revealDuration);
          target.tagTimer = Math.max(target.tagTimer, st.revealDuration);
          target.tagBonus = Math.max(target.tagBonus, st.tagBonus);
        }

        // Pierce additional enemies along the firing line on Anti-Materiel Top Path / APEX
        if (st.pierceCount > 0) {
          const dx = target.x - t.x;
          const dz = target.z - t.z;
          const baseLen = Math.max(0.01, Math.hypot(dx, dz));
          const dirX = dx / baseLen;
          const dirZ = dz / baseLen;
          const candidates = this.enemies
            .filter((e) => {
              if (e.id === target.id || e.hp <= 0) return false;
              if (e.hidden && !effHidden && e.revealedTimer <= 0) return false;
              const rx = e.x - target.x;
              const rz = e.z - target.z;
              const along = rx * dirX + rz * dirZ;
              if (along < -0.2 || along > 14) return false;
              const perp = Math.abs(rx * -dirZ + rz * dirX);
              return perp <= e.hitRadius + 1.15;
            })
            .sort((e1, e2) => Math.hypot(e1.x - t.x, e1.z - t.z) - Math.hypot(e2.x - t.x, e2.z - t.z))
            .slice(0, st.pierceCount);
          for (const pe of candidates) {
            this.damageEnemy(
              pe,
              Math.round(st.damage * 0.78),
              t.id,
              '#7dd3fc',
              false,
              'sniper',
              st.armorPiercing
            );
          }
        }
        this.audio.playGunshot(true);
      }

      if (t.ammo <= 0) {
        t.reloading = true;
        t.reloadTimer = st.reloadTime;
      }
    }
  }

  private updateScoutTower(t: TowerEntity, rig: R6Rig, dt: number) {
    const st = getScoutStats(t.topTier);
    this.pulseMuzzleFlash(rig.muzzleFlash, t.flashTimer, 0.05, 0.75);
    const a = 1 - Math.exp(-10 * dt);
    const lerpRot = (obj: THREE.Object3D, tx: number, ty: number, tz: number, alpha = a) => {
      obj.rotation.x = THREE.MathUtils.lerp(obj.rotation.x, tx, alpha);
      obj.rotation.y = THREE.MathUtils.lerp(obj.rotation.y, ty, alpha);
      obj.rotation.z = THREE.MathUtils.lerp(obj.rotation.z, tz, alpha);
    };

    if (t.reloading) {
      t.reloadTimer -= dt * this.getReloadSpeedMultiplier(t.x, t.z);
      const prog = 1 - Math.max(0, t.reloadTimer / Math.max(0.1, st.reloadTime));
      applyReloadPose(rig, 'two_handed', prog, 1 - Math.exp(-12 * dt));
      if (t.reloadTimer <= 0) {
        t.reloading = false;
        t.ammo = st.maxAmmo;
        this.audio.playReloadLock();
      }
      return;
    }

    const rAura = this.getRadarAura(t.x, t.z, t.type);
    const target = this.findTarget(
      t.x,
      t.z,
      st.range * rAura.rangeMult,
      t.priority,
      st.hiddenDetection || rAura.hidden,
      st.flyingDetection
    );
    if (!target) {
      if (t.aimState !== 'idle') {
        t.noTargetTimer += dt;
        if (t.noTargetTimer >= 1.0) {
          t.aimState = 'idle';
          t.aimTimer = 0;
        }
      }
      lerpRot(rig.rightArmPivot, t.aimState === 'idle' ? -Math.PI / 2 + 0.68 : -Math.PI / 2 + 0.14 + t.recoil * 0.2, 0, -0.22);
      lerpRot(rig.leftArmPivot, t.aimState === 'idle' ? -Math.PI / 2 + 0.78 : -Math.PI / 2 + 0.24 + t.recoil * 0.18, 0, 0.62);
      lerpRot(rig.weaponPivot, Math.PI / 2 - 0.14 - t.recoil * 0.26, 0, 0.22);
      return;
    }

    t.noTargetTimer = 0;
    if (t.aimState === 'idle') {
      t.aimState = 'aiming';
      t.aimTimer = 0.4;
    } else if (t.aimState === 'aiming') {
      t.aimTimer -= dt;
      if (t.aimTimer <= 0) {
        t.aimState = 'ready';
        t.aimTimer = 0;
      }
    }

    const stanceInfo = this.getTowerStanceInfo(t);
    const desiredYaw = Math.atan2(target.x - t.x, target.z - t.z);
    t.angleY = lerpAngle(t.angleY, desiredYaw, 1 - Math.exp(-16 * stanceInfo.turnSpeedMult * dt));
    rig.torsoPivot.rotation.y = t.angleY;
    const aimAlpha = t.aimState === 'aiming' ? 1 - Math.exp(-9 * dt) : 1 - Math.exp(-20 * dt);
    lerpRot(rig.rightArmPivot, -Math.PI / 2 + 0.14 + t.recoil * 0.2, 0, -0.22, aimAlpha);
    lerpRot(rig.leftArmPivot, -Math.PI / 2 + 0.24 + t.recoil * 0.18, 0, 0.62, aimAlpha);
    lerpRot(rig.weaponPivot, Math.PI / 2 - 0.14 - t.recoil * 0.26, 0, 0.22, aimAlpha);
    if (t.aimState !== 'ready') return;

    t.cooldown -= dt;
    if (t.cooldown <= 0) {
      t.cooldown = 1 / (st.fireRate * stanceInfo.fireRateMult);
      t.ammo -= 1;
      t.recoil = 0.72;
      t.flashTimer = 0.05;
      rig.muzzlePoint.getWorldPosition(_vecA);
      if (this.rollBallisticHit(t, target, _vecA.x, _vecA.y, _vecA.z, 0xfef08a)) {
        this.spawnProjectile({
          x: _vecA.x,
          y: _vecA.y,
          z: _vecA.z,
          tx: target.x,
          ty: target.y + (target.flying ? 0 : 1.15),
          tz: target.z,
          speed: 52,
          damage: st.damage,
          splashRadius: 0,
          targetEnemyId: target.id,
          targetUnitId: null,
          ownerTowerId: t.id,
          isEnemyShot: false,
          isRocket: false,
        });
      }
      this.audio.playGunshot(false);
      if (t.ammo <= 0) {
        t.reloading = true;
        t.reloadTimer = st.reloadTime;
      }
    }
  }

  private fireShotgunnerBlast(
    t: TowerEntity,
    rig: R6Rig,
    target: EnemyEntity,
    st: ReturnType<typeof getShotgunnerStats>,
    range: number,
    canHidden: boolean
  ) {
    rig.muzzlePoint.getWorldPosition(_vecA);
    const originX = _vecA.x;
    const originY = _vecA.y;
    const originZ = _vecA.z;
    const baseYaw = Math.atan2(target.x - originX, target.z - originZ);
    const halfSpreadRad = THREE.MathUtils.degToRad(st.spreadDeg * 0.5);
    const isViper = t.activeModId === 'viper_choke';
    const isDragon = st.burnDps > 0;
    const tracerHex = isViper ? 0x84cc16 : isDragon ? 0xf97316 : 0xf59e0b;
    const dmgColor = isViper ? '#a3e635' : isDragon ? '#fb923c' : '#fcd34d';

    t.recoil = 1.0;
    t.flashTimer = 0.08;
    this.audio.playGunshot(true);

    // Build candidate list once per blast (avoiding allocations per pellet)
    const candidates: EnemyEntity[] = [];
    for (const e of this.enemies) {
      if (e.hp <= 0) continue;
      if (e.hidden && !canHidden && e.revealedTimer <= 0) continue;
      if (e.flying && !st.air) continue;
      const dx = e.x - originX;
      const dz = e.z - originZ;
      if (dx * dx + dz * dz <= (range + 1.5) * (range + 1.5)) {
        candidates.push(e);
      }
    }

    const pelletCount = Math.max(1, st.pellets);
    const maxPierce = Math.max(1, st.pierce);
    const hitCorridor = 0.95;

    for (let p = 0; p < pelletCount; p++) {
      // Fan pellets evenly across the spread cone with slight micro-jitter
      const frac = pelletCount > 1 ? p / (pelletCount - 1) - 0.5 : 0;
      const jitter = (Math.random() - 0.5) * halfSpreadRad * 0.28;
      const yaw = baseYaw + frac * 2 * halfSpreadRad + jitter;
      const dirX = Math.sin(yaw);
      const dirZ = Math.cos(yaw);
      const endX = originX + dirX * range;
      const endZ = originZ + dirZ * range;
      const endY = Math.max(0.5, target.y + (target.flying ? 0 : 1.05));

      this.spawnBeam(originX, originY, originZ, endX, endY, endZ, tracerHex, 0.11);

      // Sort intersecting enemies by forward distance along pellet ray
      const hitList: { e: EnemyEntity; dist: number }[] = [];
      for (const e of candidates) {
        if (e.hp <= 0) continue;
        const rx = e.x - originX;
        const rz = e.z - originZ;
        const proj = rx * dirX + rz * dirZ;
        if (proj < -0.5 || proj > range + 0.8) continue;
        const perp = Math.abs(rx * -dirZ + rz * dirX);
        if (perp <= (e.hitRadius || 0.7) + hitCorridor) {
          hitList.push({ e, dist: proj });
        }
      }
      hitList.sort((a, b) => a.dist - b.dist);

      let hits = 0;
      for (const h of hitList) {
        if (hits >= maxPierce) break;
        const e = h.e;
        if (e.hp <= 0) continue;
        this.damageEnemy(e, st.damage, t.id, dmgColor, false, 'bullet', false, 'heavy_bullet');
        if (e.hp > 0) {
          if (st.burnDps > 0 && st.burnDuration > 0) {
            e.burnDps = Math.max(e.burnDps, st.burnDps);
            e.burnTimer = Math.max(e.burnTimer, st.burnDuration);
            e.burnOwnerId = t.id;
          }
          if (st.poisonDps > 0 && st.poisonDuration > 0) {
            e.poisonDps = Math.max(e.poisonDps ?? 0, st.poisonDps);
            e.poisonTimer = Math.max(e.poisonTimer ?? 0, st.poisonDuration);
            e.poisonOwnerId = t.id;
          }
        }
        hits++;
      }
    }
  }

  private updateShotgunnerTower(t: TowerEntity, rig: R6Rig, dt: number) {
    const st = getShotgunnerStats(t.topTier, t.activeModId);
    this.pulseMuzzleFlash(rig.muzzleFlash, t.flashTimer, 0.08, 1.35);
    const a = 1 - Math.exp(-10 * dt);
    const lerpRot = (obj: THREE.Object3D, tx: number, ty: number, tz: number, alpha = a) => {
      obj.rotation.x = THREE.MathUtils.lerp(obj.rotation.x, tx, alpha);
      obj.rotation.y = THREE.MathUtils.lerp(obj.rotation.y, ty, alpha);
      obj.rotation.z = THREE.MathUtils.lerp(obj.rotation.z, tz, alpha);
    };

    const rAura = this.getRadarAura(t.x, t.z, t.type);
    const stanceRangeInfo = this.getTowerStanceInfo(t);
    const effRange = st.range * rAura.rangeMult * stanceRangeInfo.rangeMult;
    const canHidden = st.hidden || rAura.hidden;
    const target = this.findTarget(t.x, t.z, effRange, t.priority, canHidden, st.air);

    // Handle queued burst shots (Buck-Breaker 2-round rapid burst)
    if ((t.shotgunBurstRemaining ?? 0) > 0) {
      t.shotgunBurstTimer = (t.shotgunBurstTimer ?? 0) - dt;
      if (t.shotgunBurstTimer <= 0) {
        t.shotgunBurstRemaining = (t.shotgunBurstRemaining ?? 1) - 1;
        t.shotgunBurstTimer = 0.16;
        if (target) {
          this.fireShotgunnerBlast(t, rig, target, st, effRange, canHidden);
        }
      }
    }

    if (!target) {
      if (t.aimState !== 'idle') {
        t.noTargetTimer += dt;
        if (t.noTargetTimer >= 1.0) {
          t.aimState = 'idle';
          t.aimTimer = 0;
        }
      }
      lerpRot(rig.rightArmPivot, t.aimState === 'idle' ? -Math.PI / 2 + 0.62 : -Math.PI / 2 + 0.18 + t.recoil * 0.24, 0, -0.18);
      lerpRot(rig.leftArmPivot, t.aimState === 'idle' ? -Math.PI / 2 + 0.72 : -Math.PI / 2 + 0.28 + t.recoil * 0.22, 0, 0.42);
      lerpRot(rig.weaponPivot, Math.PI / 2 - 0.18 - t.recoil * 0.28, 0, 0.18);
      return;
    }

    t.noTargetTimer = 0;
    if (t.aimState === 'idle') {
      t.aimState = 'aiming';
      t.aimTimer = 0.35;
    } else if (t.aimState === 'aiming') {
      t.aimTimer -= dt;
      if (t.aimTimer <= 0) {
        t.aimState = 'ready';
        t.aimTimer = 0;
      }
    }

    const stanceInfo = this.getTowerStanceInfo(t);
    const desiredYaw = Math.atan2(target.x - t.x, target.z - t.z);
    t.angleY = lerpAngle(t.angleY, desiredYaw, 1 - Math.exp(-15 * stanceInfo.turnSpeedMult * dt));
    rig.torsoPivot.rotation.y = t.angleY;
    const aimAlpha = t.aimState === 'aiming' ? 1 - Math.exp(-9 * dt) : 1 - Math.exp(-20 * dt);
    lerpRot(rig.rightArmPivot, -Math.PI / 2 + 0.18 + t.recoil * 0.28, 0, -0.18, aimAlpha);
    lerpRot(rig.leftArmPivot, -Math.PI / 2 + 0.28 + t.recoil * 0.24, 0, 0.42, aimAlpha);
    lerpRot(rig.weaponPivot, Math.PI / 2 - 0.18 - t.recoil * 0.32, 0, 0.18, aimAlpha);
    if (t.aimState !== 'ready') return;

    t.cooldown -= dt;
    if (t.cooldown <= 0 && (t.shotgunBurstRemaining ?? 0) <= 0) {
      t.cooldown = st.cooldown / Math.max(0.25, stanceInfo.fireRateMult);
      this.fireShotgunnerBlast(t, rig, target, st, effRange, canHidden);
      if (st.burst > 1) {
        t.shotgunBurstRemaining = st.burst - 1;
        t.shotgunBurstTimer = 0.16;
      }
    }
  }

  private updateRangerTower(t: TowerEntity, rig: R6Rig, dt: number) {
    const st = getRangerStats(t.topTier, t.bottomTier, !!t.tier6);
    this.pulseMuzzleFlash(rig.muzzleFlash, t.flashTimer, 0.065, 1.0);

    const a = 1 - Math.exp(-9.5 * dt);
    const lerpRot = (obj: THREE.Object3D, tx: number, ty: number, tz: number, alpha = a) => {
      obj.rotation.x = THREE.MathUtils.lerp(obj.rotation.x, tx, alpha);
      obj.rotation.y = THREE.MathUtils.lerp(obj.rotation.y, ty, alpha);
      obj.rotation.z = THREE.MathUtils.lerp(obj.rotation.z, tz, alpha);
    };

    // Smoothly blended 4-stage two-handed rifle reload
    if (t.reloading) {
      t.reloadTimer -= dt * this.getReloadSpeedMultiplier(t.x, t.z);
      const prog = 1 - Math.max(0, t.reloadTimer / Math.max(0.1, st.reloadTime));
      applyReloadPose(rig, 'two_handed', prog, 1 - Math.exp(-12 * dt));
      if (t.reloadTimer <= 0) {
        t.reloading = false;
        t.ammo = st.maxAmmo;
        this.audio.playReloadLock();
      }
      return;
    }

    const rAura = this.getRadarAura(t.x, t.z, t.type);
    const stanceInfo = this.getTowerStanceInfo(t);
    const target = this.findTarget(
      t.x,
      t.z,
      st.range * rAura.rangeMult * stanceInfo.rangeMult,
      t.priority,
      st.hiddenDetection || rAura.hidden,
      st.flyingDetection
    );
    if (!target) {
      if (t.aimState !== 'idle') {
        t.noTargetTimer += dt;
        if (t.noTargetTimer >= 1.0) {
          t.aimState = 'idle';
          t.aimTimer = 0;
        }
      }
      if (t.aimState === 'idle') {
        // Low-ready trigger-discipline pose (~38° downward, both hands on weapon)
        lerpRot(rig.rightArmPivot, -Math.PI / 2 + 0.68, 0, -0.22);
        lerpRot(rig.leftArmPivot, -Math.PI / 2 + 0.78, 0, 0.62);
        lerpRot(rig.weaponPivot, Math.PI / 2 - 0.14, 0, 0.22);
      } else {
        lerpRot(rig.rightArmPivot, -Math.PI / 2 + 0.14 + t.recoil * 0.24, 0, -0.22);
        lerpRot(rig.leftArmPivot, -Math.PI / 2 + 0.24 + t.recoil * 0.22, 0, 0.62);
        lerpRot(rig.weaponPivot, Math.PI / 2 - 0.14 - t.recoil * 0.32, 0, 0.22);
      }
      return;
    }

    t.noTargetTimer = 0;
    if (t.aimState === 'idle') {
      t.aimState = 'aiming';
      t.aimTimer = 0.5;
    } else if (t.aimState === 'aiming') {
      t.aimTimer -= dt;
      if (t.aimTimer <= 0) {
        t.aimState = 'ready';
        t.aimTimer = 0;
      }
    }

    const desiredYaw = Math.atan2(target.x - t.x, target.z - t.z);
    t.angleY = lerpAngle(t.angleY, desiredYaw, 1 - Math.exp(-14 * stanceInfo.turnSpeedMult * dt));
    rig.torsoPivot.rotation.y = t.angleY;

    // Smoothly raise from low-ready during 0.5s aim-up, then track recoil once ready
    const aimAlpha = t.aimState === 'aiming' ? 1 - Math.exp(-8.5 * dt) : 1 - Math.exp(-20 * dt);
    lerpRot(rig.rightArmPivot, -Math.PI / 2 + 0.14 + t.recoil * 0.24, 0, -0.22, aimAlpha);
    lerpRot(rig.leftArmPivot, -Math.PI / 2 + 0.24 + t.recoil * 0.22, 0, 0.62, aimAlpha);
    lerpRot(rig.weaponPivot, Math.PI / 2 - 0.14 - t.recoil * 0.32, 0, 0.22, aimAlpha);

    if (t.aimState !== 'ready') return;

    t.cooldown -= dt;
    if (t.cooldown <= 0) {
      t.cooldown = 1 / (st.fireRate * stanceInfo.fireRateMult);
      t.ammo -= 1;
      t.recoil = 1.0;
      t.flashTimer = 0.06;

      rig.muzzlePoint.getWorldPosition(_vecA);
      this.spawnMuzzleFlashParticles(
        _vecA.x,
        _vecA.y,
        _vecA.z,
        target.x - _vecA.x,
        target.y + (target.flying ? 0 : 1.2) - _vecA.y,
        target.z - _vecA.z,
        0xfef08a,
        t.topTier >= 3 ? 0.95 : 0.78,
        false
      );
      if (this.rollBallisticHit(t, target, _vecA.x, _vecA.y, _vecA.z, 0xfef08a)) {
        this.spawnProjectile({
          x: _vecA.x,
          y: _vecA.y,
          z: _vecA.z,
          tx: target.x,
          ty: target.y + (target.flying ? 0 : 1.2),
          tz: target.z,
          speed: 48,
          damage: st.damage,
          splashRadius: 0,
          targetEnemyId: target.id,
          targetUnitId: null,
          ownerTowerId: t.id,
          isEnemyShot: false,
          isRocket: false,
        });
      }
      this.audio.playGunshot(t.topTier >= 3);

      // Top Path Tiers 3–5: Ballistic micro-rockets alongside LMG rounds
      if (st.rocketChance > 0 && Math.random() < st.rocketChance) {
        this.audio.playRocketLaunch();
        this.spawnProjectile({
          x: _vecA.x,
          y: _vecA.y + 0.18,
          z: _vecA.z,
          tx: target.x,
          ty: target.y + (target.flying ? 0 : 1.15),
          tz: target.z,
          speed: 30,
          damage: st.rocketDamage,
          splashRadius: st.rocketSplash,
          targetEnemyId: target.id,
          targetUnitId: null,
          ownerTowerId: t.id,
          isEnemyShot: false,
          isRocket: true,
        });
      }

      // APEX Tier 6 Vanguard Commando: bonus piercing DMR precision round every 5th shot
      if (st.hasDmrRounds && st.dmrDamage) {
        t.auxCounter = (t.auxCounter ?? 0) + 1;
        if (t.auxCounter % 5 === 0) {
          this.spawnBeam(_vecA.x, _vecA.y, _vecA.z, target.x, target.y + (target.flying ? 0 : 1.25), target.z, 0x38bdf8, 0.14);
          this.damageEnemy(target, st.dmrDamage, t.id, '#7dd3fc', false, 'sniper', true);
        }
      }

      if (t.ammo <= 0) {
        t.reloading = true;
        t.reloadTimer = st.reloadTime;
      }
    }
  }

  private updateGunboatTower(t: TowerEntity, rig: GunboatRig, dt: number) {
    const st = getGunboatStats(t.topTier, t.bottomTier, !!t.tier6);
    // Gentle sine-wave water bobbing
    t.bobPhase += dt * 1.85;
    rig.hullPivot.rotation.x = Math.sin(t.bobPhase) * 0.045;
    rig.hullPivot.rotation.z = Math.cos(t.bobPhase * 0.8) * 0.055;
    rig.hullPivot.position.y = Math.sin(t.bobPhase * 1.2) * 0.07;
    rig.radar.rotation.y += dt * 2.2;
    const gunboatHasSpotter = getMasteryTier(this.profile, 'gunboat') >= 3;
    rig.spotterGroup.visible = gunboatHasSpotter;
    if (gunboatHasSpotter) {
      rig.spotterGroup.rotation.y = Math.sin(t.bobPhase * 0.7) * 0.42;
    }
    this.pulseMuzzleFlash(rig.muzzleFlash, t.flashTimer, 0.065, 1.2);

    // Global Reload system on Gunboat (mag reload for Assault, pressurized fuel refill for Greek Fire)
    if (t.reloading) {
      t.reloadTimer -= dt * this.getReloadSpeedMultiplier(t.x, t.z);
      rig.flameCone.visible = false;
      rig.weaponPivot.rotation.x = 0.25;
      if (t.reloadTimer <= 0) {
        t.reloading = false;
        t.ammo = st.maxAmmo;
      }
      return;
    }

    const gAura = this.getRadarAura(t.x, t.z, t.type);
    const target = this.findTarget(
      t.x,
      t.z,
      st.range * gAura.rangeMult,
      t.priority,
      st.hiddenDetection || gunboatHasSpotter || gAura.hidden,
      st.flyingDetection
    );
    if (!target) {
      t.flameActiveTimer = Math.max(0, t.flameActiveTimer - dt);
      rig.flameCone.visible = t.flameActiveTimer > 0;
      if (t.aimState !== 'idle') {
        t.noTargetTimer += dt;
        if (t.noTargetTimer >= 1.0) {
          t.aimState = 'idle';
          t.aimTimer = 0;
        }
      }
      const targetPitch = t.aimState === 'idle' ? 0.28 : 0;
      rig.weaponPivot.rotation.x = THREE.MathUtils.lerp(rig.weaponPivot.rotation.x, targetPitch, 1 - Math.exp(-7 * dt));
      return;
    }

    t.noTargetTimer = 0;
    if (t.aimState === 'idle') {
      t.aimState = 'aiming';
      t.aimTimer = 0.5;
    } else if (t.aimState === 'aiming') {
      t.aimTimer -= dt;
      if (t.aimTimer <= 0) {
        t.aimState = 'ready';
        t.aimTimer = 0;
      }
    }

    const desiredYaw = Math.atan2(target.x - t.x, target.z - t.z);
    t.angleY = lerpAngle(t.angleY, desiredYaw, 1 - Math.exp(-10 * dt));
    rig.turretPivot.rotation.y = t.angleY;
    rig.weaponPivot.rotation.x = THREE.MathUtils.lerp(
      rig.weaponPivot.rotation.x,
      -t.recoil * 0.25,
      1 - Math.exp(-(t.aimState === 'aiming' ? 8 : 18) * dt)
    );

    if (t.aimState !== 'ready') {
      rig.flameCone.visible = false;
      return;
    }

    t.cooldown -= dt;
    if (st.isGreekFire && !st.hasDualWeapons) {
      t.flameActiveTimer = 0.22;
      rig.flameCone.visible = true;
      rig.flameCone.scale.set(
        0.92 + Math.sin(this.simTime * 28) * 0.14,
        0.92 + Math.cos(this.simTime * 24) * 0.14,
        (st.range / 11.2)
      );
      if (t.cooldown <= 0) {
        t.cooldown = 1 / st.fireRate;
        t.ammo -= 1;
        t.flashTimer = 0.09;
        this.audio.playFlame();
        // Cone damage & Burn DoT to grounded non-hidden enemies inside cone
        const dirX = Math.sin(t.angleY);
        const dirZ = Math.cos(t.angleY);
        for (const e of this.enemies) {
          if (e.hp <= 0 || e.hidden || e.flying) continue;
          const dx = e.x - t.x;
          const dz = e.z - t.z;
          const dist = Math.hypot(dx, dz);
          if (dist > st.range || dist < 0.01) continue;
          const dot = (dx * dirX + dz * dirZ) / dist;
          if (dot > 0.72) {
            this.damageEnemy(e, st.damage / st.fireRate, t.id, '#fb923c', true);
            e.burnDps = Math.max(e.burnDps, st.burnDps);
            e.burnTimer = Math.max(e.burnTimer, st.burnDuration);
          }
        }
        rig.muzzlePoint.getWorldPosition(_vecA);
        this.spawnBurstParticles(_vecA.x + dirX * 2.5, _vecA.y, _vecA.z + dirZ * 2.5, 0xff6b00, 2, 4.0);
        if (t.ammo <= 0) {
          t.reloading = true;
          t.reloadTimer = st.reloadTime;
          rig.flameCone.visible = false;
        }
      }
      return;
    }

    // APEX Dreadnought Cruiser: simultaneous Greek Fire cone alongside cannons & rockets
    if (st.hasDualWeapons) {
      t.flameActiveTimer = 0.25;
      rig.flameCone.visible = true;
      rig.flameCone.scale.set(
        0.95 + Math.sin(this.simTime * 28) * 0.14,
        0.95 + Math.cos(this.simTime * 24) * 0.14,
        st.range / 11.2
      );
      t.auxCooldown = (t.auxCooldown ?? 0) - dt;
      if (t.auxCooldown <= 0) {
        t.auxCooldown = 0.22;
        const dirX = Math.sin(t.angleY);
        const dirZ = Math.cos(t.angleY);
        for (const e of this.enemies) {
          if (e.hp <= 0) continue;
          const dx = e.x - t.x;
          const dz = e.z - t.z;
          const dist = Math.hypot(dx, dz);
          if (dist > st.range || dist < 0.01) continue;
          if ((dx * dirX + dz * dirZ) / dist > 0.68) {
            this.damageEnemy(e, 28, t.id, '#fb923c', true);
            e.burnDps = Math.max(e.burnDps, st.burnDps);
            e.burnTimer = Math.max(e.burnTimer, st.burnDuration);
          }
        }
      }
    } else {
      rig.flameCone.visible = false;
    }
    if (t.cooldown <= 0) {
      t.cooldown = 1 / st.fireRate;
      t.ammo -= 1;
      t.recoil = 0.85;
      t.flashTimer = 0.055;
      rig.muzzlePoint.getWorldPosition(_vecA);
      this.spawnMuzzleFlashParticles(
        _vecA.x,
        _vecA.y,
        _vecA.z,
        target.x - _vecA.x,
        target.y + (target.flying ? 0 : 1.2) - _vecA.y,
        target.z - _vecA.z,
        0xfde047,
        1.1,
        false
      );
      this.spawnProjectile({
        x: _vecA.x,
        y: _vecA.y,
        z: _vecA.z,
        tx: target.x,
        ty: target.y + (target.flying ? 0 : 1.2),
        tz: target.z,
        speed: 44,
        damage: st.damage,
        splashRadius: 0,
        targetEnemyId: target.id,
        targetUnitId: null,
        ownerTowerId: t.id,
        isEnemyShot: false,
        isRocket: false,
      });
      this.audio.playGunshot(false);

      // Random rocket volley alongside machine-gun bullets on Assault Craft
      if (st.rocketChance > 0 && Math.random() < st.rocketChance) {
        this.audio.playRocketLaunch();
        for (let i = 0; i < st.rocketSalvo; i++) {
          this.spawnProjectile({
            x: _vecA.x + (Math.random() - 0.5) * 0.8,
            y: _vecA.y + 0.3,
            z: _vecA.z + (Math.random() - 0.5) * 0.8,
            tx: target.x + (Math.random() - 0.5) * 0.9,
            ty: target.y + (target.flying ? 0 : 1.1),
            tz: target.z + (Math.random() - 0.5) * 0.9,
            speed: 28,
            damage: st.rocketDamage,
            splashRadius: st.rocketSplash,
            targetEnemyId: target.id,
            targetUnitId: null,
            ownerTowerId: t.id,
            isEnemyShot: false,
            isRocket: true,
          });
        }
      }

      if (t.ammo <= 0) {
        t.reloading = true;
        t.reloadTimer = st.reloadTime;
      }
    }
  }

  public enterMechPilotMode(towerId: number): boolean {
    if (this.phase !== 'playing') return false;
    const t = this.towers.find((tw) => tw.id === towerId && tw.type === 'vanguard_mech');
    if (!t || !t.vanguardMechRig) return false;
    if (this.mechPilotTowerId !== null && this.mechPilotTowerId !== towerId) {
      this.cleanupMechPilotDrone();
    }
    this.setSelectedBuild(null);
    this.airstrikeTargeting = false;
    this.airstrikePreviewGroup.visible = false;
    this.selectedTowerId = towerId;
    this.mechPilotTowerId = towerId;
    this.mechPilotState = 'docking';
    this.mechPilotDockTimer = 0;
    this.mechPilotFiring = false;
    this.mechPilotWalkPhase = 0;
    this.mechPilotCamSavedPos.copy(this.camera.position);
    this.mechPilotCamSavedTarget.copy(this.camTarget);
    this.mechPilotCamPos.copy(this.camera.position);
    // First-person cockpit camera: y +2.6 above ground, slightly forward of torso
    this.mechPilotCamLook.set(t.x, t.y + 2.6, t.z + 0.3);
    this.mechPilotCamPos.set(t.x, t.y + 2.6, t.z + 0.3);
    this.mechPilotCamYaw = t.angleY + Math.PI;
    this.mechPilotCamPitch = 0;
    this.mechPilotAim.set(t.x + Math.sin(t.angleY) * 28, t.y + 1.2, t.z + Math.cos(t.angleY) * 28);
    this.createMechPilotDrone(t.x, t.y + 11.5, t.z);
    this.audio.playPlace();
    this.emitSnapshot(true);
    // Request pointer lock for first-person mouse look
    this.renderer.domElement.requestPointerLock?.();
    return true;
  }

  public exitMechPilotMode() {
    if (this.mechPilotTowerId === null) return;
    if (this.mechPilotState === 'undocking') return;
    this.mechPilotState = 'undocking';
    this.mechPilotDockTimer = 0;
    this.mechPilotFiring = false;
    // Release pointer lock if active
    if (document.pointerLockElement) {
      document.exitPointerLock();
    }
    this.emitSnapshot(true);
  }

  public fireMechShieldBash(towerId: number) {
    const t = this.towers.find((tw) => tw.id === towerId && tw.type === 'vanguard_mech');
    if (!t || !t.vanguardMechRig || this.isMechAirlifting(t.id)) return;
    if ((t.mechShieldBashCooldown ?? 0) > 0) return;
    const yaw = t.vanguardMechRig.torsoPivot.rotation.y;
    const fwdX = Math.sin(yaw);
    const fwdZ = Math.cos(yaw);
    t.mechShieldBashCooldown = 6.0;
    t.mechShieldBashAnim = 0.58;
    const impactX = t.x + fwdX * 2.5;
    const impactZ = t.z + fwdZ * 2.5;
    this.audio.playShieldBash();
    this.spawnEmpWave(impactX, t.y + 0.35, impactZ, 6.8, 0xfbbf24, true);
    this.spawnBurstParticles(impactX, t.y + 1.15, impactZ, 0xfde047, 18, 6.2);
    this.camShake = Math.max(this.camShake, 0.38);

    let hitCount = 0;
    for (const e of this.enemies) {
      if (e.hp <= 0) continue;
      const dx = e.x - t.x;
      const dz = e.z - t.z;
      const dist = Math.hypot(dx, dz);
      if (dist > 6.8) continue;
      // Forward hemisphere or point-blank contact
      const dot = dist > 0.01 ? (dx * fwdX + dz * fwdZ) / dist : 1;
      if (dot > -0.1 || dist < 3.0) {
        this.damageEnemy(e, 500, t.id, '#fbbf24', false, 'bullet', true, 'blast');
        e.stunTimer = Math.max(e.stunTimer, 2.2);
        hitCount++;
      }
    }
    this.addFloatingText(
      impactX,
      t.y + 3.2,
      impactZ,
      hitCount > 0 ? `SHIELD BASH! (${hitCount} STUNNED)` : 'SHIELD BASH!',
      '#fbbf24',
      1.15
    );
    this.emitSnapshot(true);
  }

  public fireTitanPodSalvo(towerId: number, pod: 'left' | 'right' | 'auto' = 'auto') {
    const t = this.towers.find((tw) => tw.id === towerId && tw.type === 'vanguard_mech');
    if (!t || !t.vanguardMechRig || this.isMechAirlifting(t.id)) return;
    if ((t.activeModId ?? 'default') !== 'titan') return;
    const readyL = (t.mechPodLCooldown ?? 0) <= 0;
    const readyR = (t.mechPodRCooldown ?? 0) <= 0;
    const chosen: 'left' | 'right' | null =
      pod === 'left' ? (readyL ? 'left' : null)
      : pod === 'right' ? (readyR ? 'right' : null)
      : readyL ? 'left' : readyR ? 'right' : null;
    if (!chosen) return;

    const st = getVanguardMechStats(t.topTier, !!t.tier6);
    const dmgMult = 1 + getMasteryDamageBonusPct(this.profile, 'vanguard_mech') / 100;
    const podCooldown = Math.max(4.4, st.rocketCooldown + 0.6);
    if (chosen === 'left') t.mechPodLCooldown = podCooldown;
    else t.mechPodRCooldown = podCooldown;

    const muzzleObj = chosen === 'left'
      ? (t.vanguardMechRig.muzzlePodL ?? t.vanguardMechRig.rocketMuzzle)
      : (t.vanguardMechRig.muzzlePodR ?? t.vanguardMechRig.rocketMuzzle);
    muzzleObj.getWorldPosition(_vecB);

    const aimPos = this.mechPilotTowerId === t.id && this.mechPilotState === 'active'
      ? this.mechPilotAim
      : (() => {
          const foe = this.findTarget(t.x, t.z, st.range * 1.15, t.priority, st.hiddenDetection, st.flyingDetection);
          if (foe) return { x: foe.x, y: foe.y + (foe.flying ? 0 : 1.1), z: foe.z };
          const yaw = t.vanguardMechRig.torsoPivot.rotation.y;
          return { x: t.x + Math.sin(yaw) * 18, y: 0.8, z: t.z + Math.cos(yaw) * 18 };
        })();

    this.audio.playRocketLaunch();
    const count = 5;
    for (let i = 0; i < count; i++) {
      const spread = (i - (count - 1) / 2) * 1.15;
      this.spawnProjectile({
        x: _vecB.x + (Math.random() - 0.5) * 0.45,
        y: _vecB.y + (Math.random() - 0.5) * 0.3,
        z: _vecB.z + (Math.random() - 0.5) * 0.45,
        tx: aimPos.x + spread,
        ty: Math.max(0.4, aimPos.y),
        tz: aimPos.z + (Math.random() - 0.5) * 2.2,
        speed: 25 + Math.random() * 5,
        damage: Math.round(st.rocketDamage * dmgMult * 0.95),
        splashRadius: Math.max(3.4, st.rocketSplash),
        targetEnemyId: null,
        targetUnitId: null,
        ownerTowerId: t.id,
        isEnemyShot: false,
        isRocket: true,
        isHoming: false,
        erratic: true,
      });
    }
    this.addFloatingText(_vecB.x, _vecB.y + 1.0, _vecB.z, chosen === 'left' ? 'POD L SALVO' : 'POD R SALVO', '#38bdf8', 0.95);
    this.camShake = Math.max(this.camShake, 0.24);
    this.emitSnapshot(true);
  }

  public startMechLockOnSalvo(towerId: number) {
    const t = this.towers.find((tw) => tw.id === towerId && tw.type === 'vanguard_mech');
    if (!t || !t.vanguardMechRig || this.isMechAirlifting(t.id)) return;
    if ((t.activeModId ?? 'default') !== 'rail_mech') return;
    if ((t.mechRocketCooldown ?? 0) > 0 || (t.mechLockOnTimer ?? 0) > 0) return;

    const liveTargets = this.enemies
      .filter((e) => e.hp > 0 && Math.hypot(e.x - t.x, e.z - t.z) <= 48)
      .sort((a, b) => Math.hypot(a.x - t.x, a.z - t.z) - Math.hypot(b.x - t.x, b.z - t.z))
      .slice(0, 4)
      .map((e) => e.id);

    t.mechLockOnTimer = 0.52;
    t.mechKneelTimer = 2.0;
    t.mechLockOnTargetIds = liveTargets;
    t.mechLockOnAim = { x: this.mechPilotAim.x, y: Math.max(0.5, this.mechPilotAim.y), z: this.mechPilotAim.z };
    this.audio.playLockOnBeep();
    this.addFloatingText(t.x, t.y + 4.1, t.z, 'TARGET LOCK...', '#34d399', 1.05);
    this.emitSnapshot(true);
  }

  public fireMechRocketSalvo() {
    if (this.mechPilotTowerId === null || this.mechPilotState !== 'active') return;
    const t = this.towers.find((tw) => tw.id === this.mechPilotTowerId && tw.type === 'vanguard_mech');
    if (!t || !t.vanguardMechRig || this.isMechAirlifting(t.id)) return;
    const variant = t.activeModId ?? 'default';
    if (variant === 'default') {
      this.fireMechShieldBash(t.id);
      return;
    }
    if (variant === 'titan') {
      this.fireTitanPodSalvo(t.id, 'auto');
      return;
    }
    this.startMechLockOnSalvo(t.id);
  }

  private getMechBarrelTipWorld(t: TowerEntity, side: 'left' | 'right', heightOffset: number, out: THREE.Vector3) {
    const yaw = t.vanguardMechRig?.torsoPivot.rotation.y ?? t.angleY;
    const fwdX = Math.sin(yaw);
    const fwdZ = Math.cos(yaw);
    // Lateral offset orthogonal to torso forward (+1.35 left, -1.35 right in Y-up facing +Z)
    const lat = side === 'left' ? 1.35 : -1.35;
    const rightX = Math.cos(yaw);
    const rightZ = -Math.sin(yaw);
    out.set(
      t.x + fwdX * 2.2 + rightX * lat,
      t.y + heightOffset,
      t.z + fwdZ * 2.2 + rightZ * lat
    );
  }

  private isDescendantOf(obj: THREE.Object3D, ancestor: THREE.Object3D): boolean {
    let cur: THREE.Object3D | null = obj;
    while (cur) {
      if (cur === ancestor) return true;
      cur = cur.parent;
    }
    return false;
  }

  private computeMechPilotAimWorld(t: TowerEntity, useCursor: boolean) {
    if (useCursor) {
      this.mechPilotRay.setFromCamera(this.ndc, this.camera);
    } else {
      const origin = this.camera.position;
      this.camera.getWorldDirection(this.mechPilotTempVecA);
      this.mechPilotRay.set(origin, this.mechPilotTempVecA);
    }

    // Populate enemy mesh list without allocating a new array each frame
    this.mechPilotEnemyMeshes.length = 0;
    for (let i = 0; i < this.enemies.length; i++) {
      const e = this.enemies[i];
      if (e.hp > 0 && e.rig?.rootPivot) {
        this.mechPilotEnemyMeshes.push(e.rig.rootPivot);
      }
    }

    const hits = this.mechPilotRay.intersectObjects(this.mechPilotEnemyMeshes, true);
    for (let i = 0; i < hits.length; i++) {
      const hit = hits[i];
      if (hit.distance < 1.5) continue;
      if (this.isDescendantOf(hit.object, t.group) || hit.object === t.hitProxy) continue;
      this.mechPilotAim.copy(hit.point);
      return;
    }

    // Fallback to ground plane intersection if ray points downward past the mech
    const hitGround = this.mechPilotRay.ray.intersectPlane(_groundPlane, this.mechPilotTempVecB);
    if (hitGround && this.mechPilotTempVecB.distanceTo(this.mechPilotRay.ray.origin) > 1.5 && this.mechPilotTempVecB.distanceTo(this.mechPilotRay.ray.origin) < 200) {
      this.mechPilotAim.copy(this.mechPilotTempVecB);
      return;
    }

    // Horizon / sky fallback: converge 60m straight ahead of cockpit crosshair
    this.mechPilotAim.copy(this.mechPilotRay.ray.origin).addScaledVector(this.mechPilotRay.ray.direction, 60);
  }

  private ensureMechAirliftAssets() {
    if (!this.mechAirliftCableGeo) {
      this.mechAirliftCableGeo = new THREE.CylinderGeometry(0.045, 0.045, 1, 6);
    }
    if (!this.mechAirliftCableMat) {
      this.mechAirliftCableMat = new THREE.MeshBasicMaterial({ color: 0xf59e0b });
    }
    if (!this.mechAirliftDustGeo) {
      this.mechAirliftDustGeo = new THREE.RingGeometry(1.1, 2.2, 24);
      this.mechAirliftDustGeo.rotateX(-Math.PI / 2);
    }
    if (!this.mechAirliftDustMat) {
      this.mechAirliftDustMat = new THREE.MeshBasicMaterial({
        color: 0xd6d3d1,
        transparent: true,
        opacity: 0.42,
        side: THREE.DoubleSide,
        depthWrite: false,
      });
    }
  }

  private startMechAirliftUpgrade(t: TowerEntity, oldRoot: THREE.Group, newRoot: THREE.Group) {
    this.cleanupMechAirliftForTower(t.id, false);
    this.ensureMechAirliftAssets();

    const dirX = Math.sin(t.angleY);
    const dirZ = Math.cos(t.angleY);
    const plane = createSupplyCargoPlaneModel();
    plane.position.set(t.x - dirX * 18, t.y + 13.0, t.z - dirZ * 18);
    plane.rotation.y = Math.atan2(dirX, dirZ);
    this.scene.add(plane);
    this.audio.playSupplyPlaneFlyover();

    const cableL = new THREE.Mesh(this.mechAirliftCableGeo!, this.mechAirliftCableMat!);
    const cableR = new THREE.Mesh(this.mechAirliftCableGeo!, this.mechAirliftCableMat!);
    cableL.visible = false;
    cableR.visible = false;
    this.scene.add(cableL, cableR);

    const dustRing1 = new THREE.Mesh(this.mechAirliftDustGeo!, this.mechAirliftDustMat!.clone());
    const dustRing2 = new THREE.Mesh(this.mechAirliftDustGeo!, this.mechAirliftDustMat!.clone());
    dustRing1.position.set(t.x, t.y + 0.08, t.z);
    dustRing2.position.set(t.x, t.y + 0.14, t.z);
    this.scene.add(dustRing1, dustRing2);

    // Detach old rig to world space at exact current mech coordinates for hoist
    oldRoot.position.set(t.x, t.y, t.z);
    oldRoot.scale.set(1, 1, 1);
    this.scene.add(oldRoot);

    // Keep new rig hidden until phase 2 drop
    newRoot.visible = false;
    newRoot.position.set(0, 10.4, 0);
    newRoot.scale.set(1, 1, 1);

    this.mechAirlifts.push({
      towerId: t.id,
      x: t.x,
      y: t.y,
      z: t.z,
      dirX,
      dirZ,
      elapsed: 0,
      plane,
      cableL,
      cableR,
      dustRing1,
      dustRing2,
      oldRoot,
      oldDisposed: false,
      dropStarted: false,
      touchdownFired: false,
      cablesDetached: false,
      newRoot,
    });
  }

  private disposeMechAirliftEntry(fx: (typeof this.mechAirlifts)[number], disposeOld = true) {
    this.scene.remove(fx.plane);
    disposeObject3D(fx.plane);
    this.scene.remove(fx.cableL, fx.cableR);
    this.scene.remove(fx.dustRing1, fx.dustRing2);
    (fx.dustRing1.material as THREE.Material).dispose();
    (fx.dustRing2.material as THREE.Material).dispose();
    if (disposeOld && fx.oldRoot && !fx.oldDisposed) {
      this.scene.remove(fx.oldRoot);
      disposeObject3D(fx.oldRoot);
      fx.oldDisposed = true;
    }
    fx.newRoot.visible = true;
    fx.newRoot.position.set(0, 0, 0);
    fx.newRoot.scale.set(1, 1, 1);
  }

  private cleanupMechAirliftForTower(towerId: number, disposeAll: boolean) {
    for (let i = this.mechAirlifts.length - 1; i >= 0; i--) {
      if (this.mechAirlifts[i].towerId === towerId) {
        this.disposeMechAirliftEntry(this.mechAirlifts[i], true);
        if (!disposeAll) this.mechAirlifts[i].newRoot.visible = true;
        this.mechAirlifts.splice(i, 1);
      }
    }
  }

  private cleanupAllMechAirlifts() {
    for (let i = this.mechAirlifts.length - 1; i >= 0; i--) {
      this.disposeMechAirliftEntry(this.mechAirlifts[i], true);
    }
    this.mechAirlifts.length = 0;
  }

  private updateMechAirlifts(dt: number) {
    for (let i = this.mechAirlifts.length - 1; i >= 0; i--) {
      const fx = this.mechAirlifts[i];
      fx.elapsed += dt;
      const t = fx.elapsed;

      // Slower, dramatic 4.5s cargo airlift sequence:
      // 0.00–0.85s approach | 0.85–2.05s hoist old mech | 2.05–2.45s swap | 2.45–3.75s heavy drop | 3.75–4.10s settle | 4.10–4.50s depart
      const dustCycle1 = (t * 1.65) % 1;
      const dustCycle2 = (t * 1.65 + 0.5) % 1;
      const washActive = t < 3.95 ? 1 : Math.max(0, 1 - (t - 3.95) / 0.55);
      fx.dustRing1.scale.setScalar(0.85 + dustCycle1 * 2.5);
      fx.dustRing2.scale.setScalar(0.85 + dustCycle2 * 2.5);
      fx.dustRing1.rotation.y += dt * 2.8;
      fx.dustRing2.rotation.y -= dt * 2.4;
      (fx.dustRing1.material as THREE.MeshBasicMaterial).opacity = (1 - dustCycle1) * 0.44 * washActive;
      (fx.dustRing2.material as THREE.MeshBasicMaterial).opacity = (1 - dustCycle2) * 0.36 * washActive;

      const hoverY = fx.y + 13.6;
      if (t < 0.85) {
        const p = t / 0.85;
        const ease = 1 - Math.pow(1 - p, 3);
        fx.plane.position.set(
          fx.x - fx.dirX * 28 * (1 - ease),
          hoverY + (1 - ease) * 3.4,
          fx.z - fx.dirZ * 28 * (1 - ease)
        );
      } else if (t < 3.85) {
        fx.plane.position.set(
          fx.x + Math.sin(t * 1.9) * 0.14,
          hoverY + Math.sin(t * 4.2) * 0.18,
          fx.z + Math.cos(t * 1.6) * 0.12
        );
      } else {
        const p = Math.min(1, (t - 3.85) / 0.65);
        const ease = p * p;
        fx.plane.position.set(
          fx.x + fx.dirX * 48 * ease,
          hoverY + ease * 9.0,
          fx.z + fx.dirZ * 48 * ease
        );
      }

      const planeBellyY = fx.plane.position.y - 1.15;
      const rightX = Math.cos(Math.atan2(fx.dirX, fx.dirZ));
      const rightZ = -Math.sin(Math.atan2(fx.dirX, fx.dirZ));

      if (t < 2.15) {
        // PHASE 1: Slow heavy winch hoist of old mech into cargo bay
        if (fx.oldRoot && !fx.oldDisposed) {
          const hoistP = t < 0.78 ? 0 : Math.min(1, (t - 0.78) / 1.32);
          const hoistEase = hoistP < 0.5 ? 2 * hoistP * hoistP : 1 - Math.pow(-2 * hoistP + 2, 2) / 2;
          const oldY = fx.y + hoistEase * 11.0;
          fx.oldRoot.position.set(fx.x, oldY, fx.z);

          const attachY = oldY + 3.0;
          const cableLen = Math.max(0.1, planeBellyY - attachY);
          const midY = (planeBellyY + attachY) * 0.5;
          fx.cableL.visible = t > 0.52;
          fx.cableR.visible = t > 0.52;
          fx.cableL.position.set(fx.x + rightX * 0.72, midY, fx.z + rightZ * 0.72);
          fx.cableR.position.set(fx.x - rightX * 0.72, midY, fx.z - rightZ * 0.72);
          fx.cableL.scale.set(1, cableLen, 1);
          fx.cableR.scale.set(1, cableLen, 1);
        }
      } else if (t < 4.1) {
        // PHASE 2: Heavy controlled descent of upgraded mech to exact pad with hydraulic bounce
        if (!fx.dropStarted) {
          fx.dropStarted = true;
          if (fx.oldRoot && !fx.oldDisposed) {
            this.scene.remove(fx.oldRoot);
            disposeObject3D(fx.oldRoot);
            fx.oldDisposed = true;
          }
          fx.newRoot.visible = true;
          fx.newRoot.position.set(0, 11.2, 0);
        }

        if (t < 3.72) {
          const dropP = t < 2.42 ? 0 : Math.min(1, (t - 2.42) / 1.3);
          const dropEase = 1 - Math.pow(1 - dropP, 3);
          const localY = (1 - dropEase) * 11.2;
          fx.newRoot.position.set(0, localY, 0);
          fx.newRoot.scale.set(1, 1, 1);

          const attachY = fx.y + localY + 3.0;
          const cableLen = Math.max(0.1, planeBellyY - attachY);
          const midY = (planeBellyY + attachY) * 0.5;
          fx.cableL.visible = true;
          fx.cableR.visible = true;
          fx.cableL.position.set(fx.x + rightX * 0.72, midY, fx.z + rightZ * 0.72);
          fx.cableR.position.set(fx.x - rightX * 0.72, midY, fx.z - rightZ * 0.72);
          fx.cableL.scale.set(1, cableLen, 1);
          fx.cableR.scale.set(1, cableLen, 1);
        } else {
          if (!fx.cablesDetached) {
            fx.cablesDetached = true;
            fx.cableL.visible = false;
            fx.cableR.visible = false;
          }
          if (!fx.touchdownFired) {
            fx.touchdownFired = true;
            this.spawnBurstParticles(fx.x, fx.y + 0.28, fx.z, 0xf59e0b, 18, 5.2);
            this.spawnBurstParticles(fx.x, fx.y + 0.16, fx.z, 0xd6d3d1, 16, 4.0);
            this.camShake = Math.max(this.camShake, 0.28);
          }
          const settleP = Math.min(1, (t - 3.72) / 0.38);
          const compress = Math.sin(settleP * Math.PI) * 0.14;
          fx.newRoot.position.set(0, 0, 0);
          fx.newRoot.scale.set(1 + compress * 0.35, 1 - compress, 1 + compress * 0.35);
        }
      } else {
        fx.newRoot.position.set(0, 0, 0);
        fx.newRoot.scale.set(1, 1, 1);
        fx.cableL.visible = false;
        fx.cableR.visible = false;
        if (t >= 4.5) {
          this.disposeMechAirliftEntry(fx, true);
          this.mechAirlifts.splice(i, 1);
          this.emitSnapshot(true);
        }
      }
    }
  }

  private createMechPilotDrone(x: number, y: number, z: number) {
    this.cleanupMechPilotDrone();
    const g = new THREE.Group();
    const hullMat = new THREE.MeshStandardMaterial({ color: 0x3b4854, metalness: 0.65, roughness: 0.35 });
    const glowMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0ea5e9, emissiveIntensity: 2.2, roughness: 0.2 });
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.38, 0.9), hullMat);
    const visor = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.14, 0.14), glowMat);
    visor.position.set(0, 0.02, 0.44);
    const wingL = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.08, 0.3), hullMat);
    wingL.position.set(-0.62, 0.06, 0);
    const wingR = wingL.clone();
    wingR.position.x = 0.62;
    g.add(body, visor, wingL, wingR);
    g.position.set(x, y, z);
    this.scene.add(g);
    this.mechPilotDroneGroup = g;
  }

  private cleanupMechPilotDrone() {
    if (this.mechPilotDroneGroup) {
      this.scene.remove(this.mechPilotDroneGroup);
      disposeObject3D(this.mechPilotDroneGroup);
      this.mechPilotDroneGroup = null;
    }
  }

  private updateMechPilotCamera(dt: number) {
    const t = this.towers.find((tw) => tw.id === this.mechPilotTowerId);
    if (!t) {
      this.cleanupMechPilotDrone();
      this.mechPilotTowerId = null;
      this.mechPilotState = 'idle';
      this.updateCamera(dt);
      return;
    }
    const alpha = 1 - Math.exp(-7.5 * dt);
    if (this.mechPilotState === 'undocking') {
      this.mechPilotCamPos.lerp(this.mechPilotCamSavedPos, alpha);
      this.mechPilotCamLook.lerp(this.mechPilotCamSavedTarget, alpha);
    } else {
      // First-person cockpit camera: flush in front of visor slit so flanking arms remain visible
      const rig = t.vanguardMechRig;
      if (rig?.headPivot) rig.headPivot.visible = false;
      if (rig?.cockpitCanopy) rig.cockpitCanopy.visible = false;
      if (rig?.torsoPivot) rig.torsoPivot.visible = true;

      const yaw = this.mechPilotCamYaw;
      const pitch = this.mechPilotCamPitch;
      const forwardX = -Math.sin(yaw);
      const forwardZ = -Math.cos(yaw);
      const desiredCamX = t.x + forwardX * 1.35;
      const desiredCamY = t.y + 2.65;
      const desiredCamZ = t.z + forwardZ * 1.35;

      _vecA.set(
        -Math.sin(yaw) * Math.cos(pitch),
        Math.sin(pitch),
        -Math.cos(yaw) * Math.cos(pitch)
      );
      this.mechPilotCamPos.set(desiredCamX, desiredCamY, desiredCamZ);
      _vecB.copy(this.mechPilotCamPos).addScaledVector(_vecA, 20);
      this.mechPilotCamLook.copy(_vecB);
      this.camera.position.copy(this.mechPilotCamPos);
      this.camera.lookAt(this.mechPilotCamLook);
      this.computeMechPilotAimWorld(t, !document.pointerLockElement);
      return;
    }
    this.camera.position.copy(this.mechPilotCamPos);
    this.camera.lookAt(this.mechPilotCamLook);
  }

  private updateVanguardMechPiloted(t: TowerEntity, rig: VanguardMechRig, dt: number) {
    const st = getVanguardMechStats(t.topTier, !!t.tier6);
    const dmgMult = 1 + getMasteryDamageBonusPct(this.profile, 'vanguard_mech') / 100;

    if (this.mechPilotState === 'docking') {
      this.mechPilotDockTimer += dt;
      const p = Math.min(1, this.mechPilotDockTimer / 0.72);
      const ease = 1 - Math.pow(1 - p, 3);
      if (this.mechPilotDroneGroup) {
        this.mechPilotDroneGroup.position.set(t.x, t.y + 11.5 - ease * 7.45, t.z);
        this.mechPilotDroneGroup.rotation.y = t.angleY + (1 - ease) * 1.4;
      }
      if (p >= 1) {
        this.mechPilotState = 'active';
        rig.visorMat.emissiveIntensity = 3.2;
        this.audio.playReloadLock();
        this.spawnBurstParticles(t.x, t.y + 4.1, t.z, 0x38bdf8, 12, 5.0);
        this.emitSnapshot(true);
      }
      return;
    }

    if (this.mechPilotState === 'undocking') {
      this.mechPilotDockTimer += dt;
      const p = Math.min(1, this.mechPilotDockTimer / 0.55);
      const ease = p * p;
      if (this.mechPilotDroneGroup) {
        this.mechPilotDroneGroup.position.set(t.x, t.y + 4.05 + ease * 8.5, t.z);
      }
      rig.visorMat.emissiveIntensity = THREE.MathUtils.lerp(3.2, 1.5, p);
      if (p >= 1) {
        // Restore cockpit/head/torso/canopy visibility after exiting pilot mode
        if (rig?.headPivot) rig.headPivot.visible = true;
        if (rig?.torsoPivot) rig.torsoPivot.visible = true;
        if (rig?.cockpitCanopy) rig.cockpitCanopy.visible = true;
        this.cleanupMechPilotDrone();
        this.mechPilotTowerId = null;
        this.mechPilotState = 'idle';
        this.camTargetGoal.set(t.x, 0, t.z);
        this.updateSelectedRing();
        this.emitSnapshot(true);
      }
      return;
    }

    // Active Pilot Mode: keep drone locked onto dorsal hatch
    if (this.mechPilotDroneGroup) {
      this.mechPilotDroneGroup.position.set(t.x, t.y + 4.05, t.z);
      this.mechPilotDroneGroup.rotation.y = t.angleY;
    }

    // Standard FPS movement: camera-relative W/A/S/D, zero per-frame allocations, smooth 2D XZ wall sliding.
    this.camera.getWorldDirection(this.mechPilotTempVecA);
    this.mechPilotTempVecA.y = 0;
    if (this.mechPilotTempVecA.lengthSq() > 1e-6) {
      this.mechPilotTempVecA.normalize();
    } else {
      this.mechPilotTempVecA.set(0, 0, -1);
    }
    this.mechPilotTempVecB.set(-this.mechPilotTempVecA.z, 0, this.mechPilotTempVecA.x);

    let moveForward = 0;
    let moveRight = 0;
    if (this.keysPressed.has('KeyW') || this.keysPressed.has('ArrowUp')) moveForward += 1;
    if (this.keysPressed.has('KeyS') || this.keysPressed.has('ArrowDown')) moveForward -= 1;
    if (this.keysPressed.has('KeyA') || this.keysPressed.has('ArrowLeft')) moveRight -= 1;
    if (this.keysPressed.has('KeyD') || this.keysPressed.has('ArrowRight')) moveRight += 1;

    if (moveForward !== 0 || moveRight !== 0) {
      const mag = Math.hypot(moveForward, moveRight);
      const mf = moveForward / mag;
      const mr = moveRight / mag;
      const speed = 6.8;
      const worldVx = this.mechPilotTempVecA.x * mf * speed + this.mechPilotTempVecB.x * mr * speed;
      const worldVz = this.mechPilotTempVecA.z * mf * speed + this.mechPilotTempVecB.z * mr * speed;
      const desiredYaw = Math.atan2(this.mechPilotTempVecA.x, this.mechPilotTempVecA.z);
      t.angleY = lerpAngle(t.angleY, desiredYaw, 1 - Math.exp(-12 * dt));

      // Populate reusable obstacle list for non-walkable structure towers (zero allocation)
      this.mechPilotObstaclesScratch.length = 0;
      for (let i = 0; i < this.towers.length; i++) {
        const ot = this.towers[i];
        if (ot.id === t.id || ot.hp <= 0) continue;
        if (
          ot.type === 'hideout' ||
          ot.type === 'vanguard_assault_squad' ||
          ot.type === 'scrapyard' ||
          ot.type === 'strike_team' ||
          ot.type === 'first_responders' ||
          ot.type === 'droid_station'
        ) {
          const fp = TOWER_CONFIGS[ot.type].footprint;
          this.mechPilotObstaclesScratch.push({ x: ot.x, z: ot.z, halfW: fp * 0.9, halfD: fp * 0.9 });
        }
      }

      this.builtMap.resolveCircleMove(
        t.x + worldVx * dt,
        t.z + worldVz * dt,
        1.18,
        this.mechPilotMoveScratch,
        this.mechPilotObstaclesScratch
      );
      const movedDist = Math.hypot(this.mechPilotMoveScratch.x - t.x, this.mechPilotMoveScratch.y - t.z);
      t.x = this.mechPilotMoveScratch.x;
      t.z = this.mechPilotMoveScratch.y;
      t.group.position.set(t.x, t.y, t.z);
      t.hitProxy.position.set(0, 1.6, 0);
      this.updateSelectedRing();
      this.mechPilotWalkPhase += dt * (movedDist > 1e-4 ? 7.8 : 2.6);
      rig.leftLegPivot.rotation.x = Math.sin(this.mechPilotWalkPhase) * 0.48;
      rig.rightLegPivot.rotation.x = -Math.sin(this.mechPilotWalkPhase) * 0.48;
      rig.torsoPivot.rotation.z = 0;
      this.mechPilotStepDustTimer -= dt;
      if (this.mechPilotStepDustTimer <= 0) {
        this.mechPilotStepDustTimer = 0.28;
        this.spawnBurstParticles(t.x, 0.15, t.z, 0x9ca3af, 4, 2.2);
      }
    } else {
      rig.leftLegPivot.rotation.x = THREE.MathUtils.lerp(rig.leftLegPivot.rotation.x, 0, 1 - Math.exp(-10 * dt));
      rig.rightLegPivot.rotation.x = THREE.MathUtils.lerp(rig.rightLegPivot.rotation.x, 0, 1 - Math.exp(-10 * dt));
      rig.torsoPivot.rotation.z = THREE.MathUtils.lerp(rig.torsoPivot.rotation.z, 0, 1 - Math.exp(-10 * dt));
    }

    // Couple head/torso/legs together with camera look yaw for standard FPS movement.
    rig.torsoPivot.rotation.y = lerpAngle(rig.torsoPivot.rotation.y, t.angleY, 1 - Math.exp(-12 * dt));
    if (rig.headPivot) rig.headPivot.rotation.y = lerpAngle(rig.headPivot.rotation.y, 0, 1 - Math.exp(-12 * dt));
    rig.leftArmPivot.rotation.x = -0.05;
    rig.rightArmPivot.rotation.x = -0.05;

    // Reload logic
    if (t.reloading) {
      t.reloadTimer -= dt * this.getReloadSpeedMultiplier(t.x, t.z);
      if (t.reloadTimer <= 0) {
        t.reloading = false;
        t.ammo = st.maxAmmo;
        this.audio.playReloadLock();
      }
      return;
    }

    // LMB Manual Twin Rotary Autocannons
    t.cooldown -= dt;
    if (this.mechPilotFiring && t.cooldown <= 0) {
      if (st.hasMiniguns) {
        rig.minigunSpinL.rotation.z += dt * 28;
        rig.minigunSpinR.rotation.z -= dt * 28;
      }
      const fireLeft = !!t.mechAltMuzzle;
      t.mechAltMuzzle = !fireLeft;
      this.getMechBarrelTipWorld(t, fireLeft ? 'left' : 'right', 2.48, this.mechPilotTempVecA);
      if (fireLeft) rig.recoilL.position.z = 0.2;
      else rig.recoilR.position.z = 0.2;
      t.flashTimer = 0.06;
      t.cooldown = 1 / (st.fireRate * 1.15);
      t.ammo = Math.max(0, t.ammo - 1);
      this.audio.playGunshot(st.hasMiniguns);
      this.spawnProjectile({
        x: this.mechPilotTempVecA.x,
        y: this.mechPilotTempVecA.y,
        z: this.mechPilotTempVecA.z,
        tx: this.mechPilotAim.x + (Math.random() - 0.5) * 0.35,
        ty: Math.max(0.4, this.mechPilotAim.y),
        tz: this.mechPilotAim.z + (Math.random() - 0.5) * 0.35,
        speed: 58,
        damage: Math.round(st.damage * dmgMult),
        splashRadius: 0.75,
        targetEnemyId: null,
        targetUnitId: null,
        ownerTowerId: t.id,
        isEnemyShot: false,
        isRocket: false,
      });
      if (t.ammo <= 0) {
        t.reloading = true;
        t.reloadTimer = st.reloadTime;
      }
    }
  }

  private updateVanguardMechTower(t: TowerEntity, rig: VanguardMechRig, dt: number) {
    const st = getVanguardMechStats(t.topTier, !!t.tier6);
    const variant: 'default' | 'titan' | 'rail_mech' =
      (t.activeModId ?? 'default') === 'titan' ? 'titan' : (t.activeModId ?? 'default') === 'rail_mech' ? 'rail_mech' : 'default';
    const dmgMult = 1 + getMasteryDamageBonusPct(this.profile, 'vanguard_mech') / 100;
    const rangeMult = 1 + getMasteryRangeBonusPct(this.profile, 'vanguard_mech') / 100;
    const mTier = getMasteryTier(this.profile, 'vanguard_mech');
    const cdMult = mTier >= 3 ? 0.85 : 1.0;

    // Cooldowns tick even during airlift or piloting
    t.mechRocketCooldown = Math.max(0, (t.mechRocketCooldown ?? 0) - dt);
    t.mechPodLCooldown = Math.max(0, (t.mechPodLCooldown ?? 0) - dt);
    t.mechPodRCooldown = Math.max(0, (t.mechPodRCooldown ?? 0) - dt);
    t.mechShieldBashCooldown = Math.max(0, (t.mechShieldBashCooldown ?? 0) - dt);
    t.mechRailCooldown = Math.max(0, (t.mechRailCooldown ?? 0) - dt);
    t.mechShieldBashAnim = Math.max(0, (t.mechShieldBashAnim ?? 0) - dt);
    t.mechKneelTimer = Math.max(0, (t.mechKneelTimer ?? 0) - dt);

    // Shield bash slam animation (Vanguard default)
    if (rig.shieldPivot && variant === 'default') {
      const bashP = (t.mechShieldBashAnim ?? 0) / 0.58;
      const slam = bashP > 0 ? Math.sin(bashP * Math.PI) : 0;
      rig.shieldPivot.position.z = 0.46 + slam * 0.92;
      rig.shieldPivot.rotation.y = -slam * 0.35;
      rig.leftArmPivot.rotation.x = THREE.MathUtils.lerp(rig.leftArmPivot.rotation.x, slam > 0 ? -0.55 * slam : 0.08, 1 - Math.exp(-16 * dt));
    }

    // Kneeling brace animation (Rail Mech during lock-on salvo)
    if (rig.kneelHipPivot && variant === 'rail_mech') {
      const kneelTarget = (t.mechKneelTimer ?? 0) > 0 ? 1 : 0;
      const kLerp = 1 - Math.exp(-8.5 * dt);
      rig.kneelHipPivot.position.y = THREE.MathUtils.lerp(rig.kneelHipPivot.position.y, -0.54 * kneelTarget, kLerp);
      if (rig.thighL && rig.thighR && rig.shinL && rig.shinR) {
        rig.thighL.rotation.x = THREE.MathUtils.lerp(rig.thighL.rotation.x, -0.58 * kneelTarget, kLerp);
        rig.thighR.rotation.x = THREE.MathUtils.lerp(rig.thighR.rotation.x, -0.32 * kneelTarget, kLerp);
        rig.shinL.rotation.x = THREE.MathUtils.lerp(rig.shinL.rotation.x, 0.88 * kneelTarget, kLerp);
        rig.shinR.rotation.x = THREE.MathUtils.lerp(rig.shinR.rotation.x, 0.62 * kneelTarget, kLerp);
      }
      rig.torsoPivot.rotation.x = THREE.MathUtils.lerp(rig.torsoPivot.rotation.x, 0.14 * kneelTarget, kLerp);
    }

    // Finish pending Rail Mech lock-on homing salvo after beep telegraph
    if ((t.mechLockOnTimer ?? 0) > 0) {
      t.mechLockOnTimer = Math.max(0, (t.mechLockOnTimer ?? 0) - dt);
      if ((t.mechLockOnTimer ?? 0) <= 0) {
        t.mechRocketCooldown = Math.max(4.6, st.rocketCooldown) * cdMult;
        rig.rocketMuzzle.getWorldPosition(_vecB);
        this.audio.playRocketLaunch();
        const ids = t.mechLockOnTargetIds ?? [];
        const missileCount = 4;
        for (let i = 0; i < missileCount; i++) {
          const lockId = ids.length > 0 ? ids[i % ids.length] : null;
          const lockEnemy = lockId !== null ? this.enemies.find((e) => e.id === lockId && e.hp > 0) : undefined;
          const tx = lockEnemy ? lockEnemy.x : (t.mechLockOnAim?.x ?? t.x + Math.sin(rig.torsoPivot.rotation.y) * 20);
          const ty = lockEnemy ? lockEnemy.y + (lockEnemy.flying ? 0 : 1.1) : (t.mechLockOnAim?.y ?? 1.0);
          const tz = lockEnemy ? lockEnemy.z : (t.mechLockOnAim?.z ?? t.z + Math.cos(rig.torsoPivot.rotation.y) * 20);
          const lat = (i - (missileCount - 1) / 2) * 0.42;
          this.spawnProjectile({
            x: _vecB.x + lat,
            y: _vecB.y + 0.2,
            z: _vecB.z,
            tx,
            ty,
            tz,
            speed: 34,
            damage: Math.round(st.rocketDamage * dmgMult * 1.15),
            splashRadius: Math.max(3.2, st.rocketSplash),
            targetEnemyId: lockEnemy ? lockEnemy.id : null,
            targetUnitId: null,
            ownerTowerId: t.id,
            isEnemyShot: false,
            isRocket: true,
            isHoming: true,
            erratic: false,
          });
        }
        this.camShake = Math.max(this.camShake, 0.22);
      }
    }

    // Do not fire while suspended/upgrading via cargo plane airlift
    if (this.isMechAirlifting(t.id)) return;

    if (this.mechPilotTowerId === t.id && this.mechPilotState !== 'idle') {
      rig.recoilL.position.z = THREE.MathUtils.lerp(rig.recoilL.position.z, 0.42, 1 - Math.exp(-14 * dt));
      rig.recoilR.position.z = THREE.MathUtils.lerp(rig.recoilR.position.z, 0.42, 1 - Math.exp(-14 * dt));
      this.pulseMuzzleFlash(rig.muzzleFlash, t.flashTimer, 0.08, t.tier6 ? 1.5 : 1.15);
      this.updateVanguardMechPiloted(t, rig, dt);
      return;
    }

    // Pulse overdrive core & thermal visor glow
    if (t.tier6) {
      const pulse = 2.0 + Math.sin(this.simTime * 5.2 + t.id) * 0.7;
      rig.coreMat.emissiveIntensity = pulse;
      rig.tier6CoreGroup.children.forEach((c, idx) => {
        if (idx === 1) c.rotation.y += dt * 1.9;
      });
    }

    // Recover recoil offsets smoothly
    rig.recoilL.position.z = THREE.MathUtils.lerp(rig.recoilL.position.z, 0.42, 1 - Math.exp(-14 * dt));
    rig.recoilR.position.z = THREE.MathUtils.lerp(rig.recoilR.position.z, 0.42, 1 - Math.exp(-14 * dt));
    rig.recoilRail.position.z = THREE.MathUtils.lerp(rig.recoilRail.position.z, variant === 'rail_mech' ? 0.55 : 0, 1 - Math.exp(-10 * dt));
    this.pulseMuzzleFlash(rig.muzzleFlash, t.flashTimer, 0.08, t.tier6 ? 1.5 : 1.15);

    if (t.reloading && variant !== 'rail_mech') {
      t.reloadTimer -= dt * this.getReloadSpeedMultiplier(t.x, t.z);
      rig.leftArmPivot.rotation.x = THREE.MathUtils.lerp(rig.leftArmPivot.rotation.x, 0.36, 1 - Math.exp(-8 * dt));
      rig.rightArmPivot.rotation.x = THREE.MathUtils.lerp(rig.rightArmPivot.rotation.x, 0.36, 1 - Math.exp(-8 * dt));
      if (t.reloadTimer <= 0) {
        t.reloading = false;
        t.ammo = st.maxAmmo;
        this.audio.playReloadLock();
      }
      return;
    }

    const aura = this.getRadarAura(t.x, t.z, t.type);
    const baseRange = variant === 'rail_mech' ? Math.max(st.range, 44) : variant === 'titan' ? Math.min(st.range, 24) : st.range;
    const effRange = baseRange * rangeMult * aura.rangeMult;
    const effHidden = st.hiddenDetection || aura.hidden || variant === 'rail_mech';
    const target = this.findTarget(t.x, t.z, effRange, t.priority, effHidden, st.flyingDetection || variant === 'rail_mech');
    if (!target) {
      if ((t.mechShieldBashAnim ?? 0) <= 0) {
        rig.leftArmPivot.rotation.x = THREE.MathUtils.lerp(rig.leftArmPivot.rotation.x, 0.2, 1 - Math.exp(-5 * dt));
      }
      rig.rightArmPivot.rotation.x = THREE.MathUtils.lerp(rig.rightArmPivot.rotation.x, 0.2, 1 - Math.exp(-5 * dt));
      if ((t.mechKneelTimer ?? 0) <= 0) {
        rig.torsoPivot.rotation.x = THREE.MathUtils.lerp(rig.torsoPivot.rotation.x, 0, 1 - Math.exp(-5 * dt));
      }
      return;
    }

    const desiredYaw = Math.atan2(target.x - t.x, target.z - t.z);
    t.angleY = lerpAngle(t.angleY, desiredYaw, 1 - Math.exp(-9.5 * dt));
    rig.torsoPivot.rotation.y = t.angleY;
    if ((t.mechShieldBashAnim ?? 0) <= 0) {
      rig.leftArmPivot.rotation.x = THREE.MathUtils.lerp(rig.leftArmPivot.rotation.x, -0.04, 1 - Math.exp(-12 * dt));
    }
    rig.rightArmPivot.rotation.x = THREE.MathUtils.lerp(rig.rightArmPivot.rotation.x, -0.04, 1 - Math.exp(-12 * dt));

    const truckAura = this.getSupplyTruckAura(t.x, t.z);
    const fireRateMult = 1 + truckAura.fireRateBonus + this.getSynergyBonus(t.type, t.x, t.z, 'fireRate');

    // ── VARIANT: RAIL MECH (Single infinite-pierce heavy railgun + kneeling lock-on homing salvo) ──
    if (variant === 'rail_mech') {
      if ((t.mechRailCooldown ?? 0) <= 0) {
        const railCd = Math.max(2.3, 3.2 - t.topTier * 0.16) * cdMult;
        t.mechRailCooldown = railCd / fireRateMult;
        rig.railMuzzle.getWorldPosition(_vecA);
        rig.recoilRail.position.z = 0.05;
        this.audio.playRailShot();
        const tx = target.x;
        const ty = target.y + (target.flying ? 0 : 1.25);
        const tz = target.z;
        // Extend beam all the way through range to visually communicate infinite pierce
        const dx = tx - _vecA.x;
        const dz = tz - _vecA.z;
        const len = Math.max(0.01, Math.hypot(dx, dz));
        const nx = dx / len;
        const nz = dz / len;
        const beamEndX = _vecA.x + nx * (effRange + 14);
        const beamEndZ = _vecA.z + nz * (effRange + 14);
        this.spawnBeam(_vecA.x, _vecA.y, _vecA.z, beamEndX, ty, beamEndZ, t.tier6 ? 0xfbbf24 : 0x34d399, 0.36);
        this.spawnMuzzleFlashParticles(_vecA.x, _vecA.y, _vecA.z, nx, 0, nz, 0x34d399, 1.15, false);

        // INFINITE PIERCE: hit EVERY enemy along the entire beam corridor (zero pierce cap!)
        const railDmg = Math.round((640 + t.topTier * 145) * dmgMult);
        for (const e of this.enemies) {
          if (e.hp <= 0) continue;
          if (!effHidden && e.hidden && e.revealedTimer <= 0) continue;
          const px = e.x - _vecA.x;
          const pz = e.z - _vecA.z;
          const proj = px * nx + pz * nz;
          if (proj < -0.5 || proj > effRange + 16) continue;
          const perp = Math.abs(px * -nz + pz * nx);
          if (perp <= 2.05 || e.id === target.id) {
            this.damageEnemy(e, railDmg, t.id, '#6ee7b7', false, 'rail', true, 'heavy_laser');
          }
        }
      }

      // Kneeling lock-on homing salvo
      if ((t.mechRocketCooldown ?? 0) <= 0 && (t.mechLockOnTimer ?? 0) <= 0) {
        this.startMechLockOnSalvo(t.id);
      }
      return;
    }

    // ── TITAN: Spin dual quad-barrel miniguns + 4-barrel volleys + 2 independent salvo pods ──
    if (variant === 'titan') {
      rig.minigunSpinL.rotation.z += dt * 26;
      rig.minigunSpinR.rotation.z -= dt * 26;

      t.cooldown -= dt;
      if (t.cooldown <= 0) {
        const fireLeft = !!t.mechAltMuzzle;
        t.mechAltMuzzle = !fireLeft;
        const muz = fireLeft ? rig.muzzleLeft : rig.muzzleRight;
        muz.getWorldPosition(_vecA);
        if (fireLeft) rig.recoilL.position.z = 0.22;
        else rig.recoilR.position.z = 0.22;
        t.flashTimer = 0.06;
        t.cooldown = 1 / ((st.fireRate * 1.15) * fireRateMult);
        t.ammo = Math.max(0, t.ammo - 1);
        this.audio.playGunshot(true);
        // 4 minigun barrels firing per hand!
        for (let b = 0; b < 4; b++) {
          const sx = (b % 2 === 0 ? -1 : 1) * 0.14;
          const sy = (b < 2 ? -1 : 1) * 0.12;
          this.spawnProjectile({
            x: _vecA.x + sx,
            y: _vecA.y + sy,
            z: _vecA.z,
            tx: target.x + (Math.random() - 0.5) * 1.1,
            ty: target.y + (target.flying ? 0 : 1.15) + (Math.random() - 0.5) * 0.35,
            tz: target.z + (Math.random() - 0.5) * 1.1,
            speed: 48,
            damage: Math.round(st.damage * 0.55 * dmgMult),
            splashRadius: 0,
            targetEnemyId: target.id,
            targetUnitId: null,
            ownerTowerId: t.id,
            isEnemyShot: false,
            isRocket: false,
          });
        }
        this.spawnMuzzleFlashParticles(
          _vecA.x, _vecA.y, _vecA.z,
          target.x - _vecA.x, target.y + (target.flying ? 0 : 1.2) - _vecA.y, target.z - _vecA.z,
          0xf97316, 0.98, false
        );
        if (t.ammo <= 0) {
          t.reloading = true;
          t.reloadTimer = st.reloadTime;
        }
      }

      // 2 independent honeycomb missile salvo pods (L and R reload separately!)
      if ((t.mechPodLCooldown ?? 0) <= 0) {
        this.fireTitanPodSalvo(t.id, 'left');
      } else if ((t.mechPodRCooldown ?? 0) <= 0) {
        this.fireTitanPodSalvo(t.id, 'right');
      }
      return;
    }

    // ── VANGUARD (default): Right-arm bullpup assault cannon + Shield Bash (500 dmg + stun) ──
    if (st.hasMiniguns) {
      rig.minigunSpinR.rotation.z -= dt * 22;
    }
    t.cooldown -= dt;
    if (t.cooldown <= 0) {
      rig.muzzleRight.getWorldPosition(_vecA);
      rig.recoilR.position.z = 0.2;
      t.flashTimer = 0.06;
      t.cooldown = 1 / (st.fireRate * fireRateMult);
      t.ammo = Math.max(0, t.ammo - 1);
      this.audio.playGunshot(st.hasMiniguns);
      this.spawnMuzzleFlashParticles(
        _vecA.x, _vecA.y, _vecA.z,
        target.x - _vecA.x, target.y + (target.flying ? 0 : 1.2) - _vecA.y, target.z - _vecA.z,
        t.tier6 ? 0xfbbf24 : 0xfef08a, st.hasMiniguns ? 0.9 : 0.78, false
      );
      this.spawnProjectile({
        x: _vecA.x,
        y: _vecA.y,
        z: _vecA.z,
        tx: target.x,
        ty: target.y + (target.flying ? 0 : 1.2),
        tz: target.z,
        speed: 48,
        damage: Math.round(st.damage * dmgMult),
        splashRadius: 0,
        targetEnemyId: target.id,
        targetUnitId: null,
        ownerTowerId: t.id,
        isEnemyShot: false,
        isRocket: false,
      });
      if (t.ammo <= 0) {
        t.reloading = true;
        t.reloadTimer = st.reloadTime;
      }
    }

    // Shield Bash replaces Vanguard's missile salvo (500 DMG + 2.2s stun!)
    if ((t.mechShieldBashCooldown ?? 0) <= 0 && Math.hypot(target.x - t.x, target.z - t.z) <= 6.8) {
      this.fireMechShieldBash(t.id);
    }

    // Lvl 5+ Shoulder Rail-Laser Cannon on Vanguard default
    if (st.hasRailLaser && (t.mechRailCooldown ?? 0) <= 0) {
      t.mechRailCooldown = st.railCooldown * cdMult;
      rig.railMuzzle.getWorldPosition(_vecA);
      rig.recoilRail.position.z = -0.38;
      this.audio.playRailShot();
      const tx = target.x;
      const ty = target.y + (target.flying ? 0 : 1.25);
      const tz = target.z;
      const beamCol = t.tier6 ? 0xf59e0b : 0x22d3ee;
      this.spawnBeam(_vecA.x, _vecA.y, _vecA.z, tx, ty, tz, beamCol, t.tier6 ? 0.34 : 0.26);
      const dx = tx - _vecA.x;
      const dz = tz - _vecA.z;
      const len = Math.max(0.01, Math.hypot(dx, dz));
      const nx = dx / len;
      const nz = dz / len;
      let hits = 0;
      const railDmg = Math.round(st.railDamage * dmgMult);
      for (const e of this.enemies) {
        if (e.hp <= 0 || hits >= st.railPierce) continue;
        if (!effHidden && e.hidden && e.revealedTimer <= 0) continue;
        const px = e.x - _vecA.x;
        const pz = e.z - _vecA.z;
        const proj = px * nx + pz * nz;
        if (proj < -0.5 || proj > effRange + 2.5) continue;
        const perp = Math.abs(px * -nz + pz * nx);
        if (perp <= 1.85 || e.id === target.id) {
          this.damageEnemy(e, railDmg, t.id, t.tier6 ? '#fbbf24' : '#22d3ee', false, 'rail');
          hits++;
        }
      }
    }
  }

  private updateVanguardAssaultSquadTower(t: TowerEntity, rig: PMCBaseRig, dt: number) {
    rig.radar.rotation.y += dt * 1.3;
    rig.flag.rotation.y = Math.sin(this.simTime * 3.1 + t.id) * 0.16;
    if (this.phase !== 'playing' || t.hp <= 0) return;
    const slots = getVanguardAssaultSquadSlots(t.topTier);
    if (!t.vasTimers) t.vasTimers = {};
    const spawnRateMult = getMasterySpawnRateMult(this.profile, 'vanguard_assault_squad');
    const effDt = dt * spawnRateMult;
    let spawnedThisTick = false;
    for (let i = 0; i < slots.length; i++) {
      const slot = slots[i];
      if (t.vasTimers[slot.id] === undefined) {
        t.vasTimers[slot.id] = 1.1 + i * 0.9;
      }
      const alive = this.units.filter((u) => {
        if (u.ownerId !== t.id || u.hp <= 0) return false;
        if (slot.id === 'enforcer') return u.type === 'vas_enforcer' || u.type === 'vas_elite_enforcer';
        if (slot.id === 'ranger') return u.type === 'vas_ranger' || u.type === 'vas_deadshot';
        if (slot.id === 'stryker') return u.type === 'vas_stryker' || u.type === 'vas_minigun_stryker';
        if (slot.id === 'jet') return u.type === 'vas_jet_trooper' || u.type === 'vas_elite_jet_trooper';
        return u.type === slot.unitType;
      }).length;
      if (alive >= slot.maxAlive) {
        t.vasTimers[slot.id] = Math.min(t.vasTimers[slot.id], 0.8);
        continue;
      }
      t.vasTimers[slot.id] = Math.max(0, t.vasTimers[slot.id] - effDt);
      if (t.vasTimers[slot.id] <= 0 && !spawnedThisTick) {
        const cat: 'squad' | 'rail' | 'tank' | 'special' =
          slot.id === 'enforcer' ? 'squad' : slot.id === 'ranger' ? 'rail' : slot.id === 'stryker' ? 'tank' : 'special';
        this.spawnBarracksUnit(t, slot.unitType, cat, 0, (i % 3) * 0.45, 0, 0, {
          roleTag: slot.id,
          label: slot.label,
        });
        t.vasTimers[slot.id] = slot.interval;
        spawnedThisTick = true;
      }
    }
  }

  private updateDroidStationTower(t: TowerEntity, dt: number) {
    if (this.phase !== 'playing' || t.hp <= 0) return;
    const slots = getDroidStationSlots(t.topTier);
    if (!t.droidStationTimers) t.droidStationTimers = {};
    const rateMult = getMasterySpawnRateMult(this.profile, 'droid_station');
    const effDt = dt * rateMult;
    let spawnedThisTick = false;
    for (let i = 0; i < slots.length; i++) {
      const slot = slots[i];
      if (t.droidStationTimers[slot.id] === undefined) {
        t.droidStationTimers[slot.id] = 1.6 + i * 1.35;
      }
      t.droidStationTimers[slot.id] = Math.max(0, t.droidStationTimers[slot.id] - effDt);
      if (t.droidStationTimers[slot.id] <= 0 && !spawnedThisTick) {
        const alive = this.units.filter((u) => u.ownerId === t.id && u.type === slot.unitType && u.hp > 0).length;
        if (alive < slot.maxAlive) {
          const cat: 'squad' | 'rail' | 'special' | 'tank' =
            slot.unitType === 'chainwalker' || slot.unitType === 'destroyer_x'
              ? 'tank'
              : slot.unitType === 'railshot_commando'
              ? 'rail'
              : slot.unitType === 'rocket_bot'
              ? 'special'
              : 'squad';
          this.spawnBarracksUnit(t, slot.unitType, cat, (i % 2 === 0 ? -1 : 1) * 0.45, i * 0.65);
          t.droidStationTimers[slot.id] = slot.interval;
          spawnedThisTick = true;
        } else {
          t.droidStationTimers[slot.id] = 1.35;
        }
      }
    }
  }

  private spawnSupplyLineDrop(t: TowerEntity, sl: ReturnType<typeof getSupplyLineStats>) {
    const plane = createSupplyCargoPlaneModel();
    const angle = (t.id * 0.9) % (Math.PI * 2);
    const dirX = Math.cos(angle);
    const dirZ = Math.sin(angle);
    const startX = t.x - dirX * 42;
    const startZ = t.z - dirZ * 42;
    plane.position.set(startX, 15.5, startZ);
    plane.rotation.y = Math.atan2(dirX, dirZ);
    this.scene.add(plane);
    this.audio.playSupplyPlaneFlyover();

    const crate = new THREE.Group();
    const boxMesh = new THREE.Mesh(
      new THREE.BoxGeometry(1.15, 0.85, 1.15),
      new THREE.MeshStandardMaterial({ color: 0x3f6212, roughness: 0.72, metalness: 0.18 })
    );
    boxMesh.castShadow = true;
    crate.add(boxMesh);
    const band = new THREE.Mesh(
      new THREE.BoxGeometry(1.2, 0.18, 1.2),
      new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.45, metalness: 0.3 })
    );
    crate.add(band);
    const chute = new THREE.Mesh(
      new THREE.SphereGeometry(1.35, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.55),
      new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.85, side: THREE.DoubleSide })
    );
    chute.name = 'chute';
    chute.position.y = 2.0;
    crate.add(chute);
    crate.visible = false;
    crate.position.set(t.x, 15.0, t.z);
    this.scene.add(crate);

    this.supplyDrops.push({
      plane,
      crate,
      targetX: t.x,
      targetZ: t.z,
      startX,
      startZ,
      dirX,
      dirZ,
      elapsed: 0,
      duration: 4.8,
      dropped: false,
      landed: false,
      cash: sl.cashPerWave,
      buffPct: sl.reloadBuffPct,
      healPulse: sl.healPulse,
      repairs: sl.repairsStructures,
      range: sl.range,
    });
  }

  private updateSupplyLineDrops(dt: number) {
    for (let i = this.supplyDrops.length - 1; i >= 0; i--) {
      const sd = this.supplyDrops[i];
      sd.elapsed += dt;
      const p = Math.min(1, sd.elapsed / sd.duration);
      const dist = p * 84;
      sd.plane.position.set(sd.startX + sd.dirX * dist, 15.5, sd.startZ + sd.dirZ * dist);

      if (!sd.dropped && p >= 0.48) {
        sd.dropped = true;
        sd.crate.visible = true;
        sd.crate.position.set(sd.targetX, 14.8, sd.targetZ);
      }

      if (sd.dropped && !sd.landed) {
        sd.crate.position.y = Math.max(0.45, sd.crate.position.y - dt * 5.2);
        sd.crate.rotation.y += dt * 0.8;
        if (sd.crate.position.y <= 0.46) {
          sd.landed = true;
          const chute = sd.crate.getObjectByName('chute');
          if (chute) chute.visible = false;
          this.cash += sd.cash;
          this.spawnBurstParticles(sd.targetX, 0.9, sd.targetZ, 0x34d399, 14, 5.5);
          this.audio.playCrateLandingThud();
          this.addFloatingText(sd.targetX, 3.6, sd.targetZ, `AIRDROP +$${sd.cash}`, '#34d399', 1.15);
          if (sd.healPulse > 0) {
            for (const u of this.units) {
              if (u.hp > 0 && Math.hypot(u.x - sd.targetX, u.z - sd.targetZ) <= sd.range) {
                u.hp = Math.min(u.maxHp, u.hp + sd.healPulse);
              }
            }
          }
          if (sd.buffPct > 0 || sd.repairs) {
            const owner = this.towers.find((tw) => Math.hypot(tw.x - sd.targetX, tw.z - sd.targetZ) < 0.8 && tw.type === 'supply_line');
            if (owner && sd.buffPct > 0) {
              owner.supplyLineBuffTimer = 22;
              owner.supplyLineBuffPct = sd.buffPct;
            }
            if (sd.repairs) {
              for (const tw of this.towers) {
                if (tw.hp > 0 && tw.hp < tw.maxHp && Math.hypot(tw.x - sd.targetX, tw.z - sd.targetZ) <= sd.range) {
                  tw.hp = Math.min(tw.maxHp, tw.hp + Math.max(80, Math.round(tw.maxHp * 0.25)));
                }
              }
            }
          }
        }
      }

      if (p >= 1 && (sd.landed || !sd.dropped)) {
        this.scene.remove(sd.plane);
        disposeObject3D(sd.plane);
        this.scene.remove(sd.crate);
        disposeObject3D(sd.crate);
        this.supplyDrops.splice(i, 1);
      }
    }
  }

  private ensureTabletWaypointRing(): THREE.Mesh {
    if (!this.tabletWaypointRing) {
      const geo = new THREE.RingGeometry(1.4, 2.0, 32);
      geo.rotateX(-Math.PI / 2);
      const mat = new THREE.MeshBasicMaterial({
        color: 0x38bdf8,
        transparent: true,
        opacity: 0.72,
        side: THREE.DoubleSide,
        depthWrite: false,
      });
      this.tabletWaypointRing = new THREE.Mesh(geo, mat);
      this.tabletWaypointRing.position.y = 0.22;
      this.tabletWaypointRing.visible = false;
      this.scene.add(this.tabletWaypointRing);
    }
    return this.tabletWaypointRing;
  }

  public setDroneTasking(towerId: number, active: boolean) {
    this.droneTaskingTowerId = active ? towerId : null;
    if (active) this.audio.playRadioSquelch();
    if (active) {
      this.jtacTaskingTowerId = null;
      this.setSelectedBuild(null);
      const tw = this.towers.find((x) => x.id === towerId);
      if (tw?.droneWaypoint) {
        const ring = this.ensureTabletWaypointRing();
        ring.position.set(tw.droneWaypoint.x, 0.22, tw.droneWaypoint.z);
        (ring.material as THREE.MeshBasicMaterial).color.setHex(0x38bdf8);
        ring.visible = true;
      }
    } else if (this.tabletWaypointRing) {
      this.tabletWaypointRing.visible = false;
    }
    this.emitSnapshot(true);
  }

  public setAviationNationPick(towerId: number, slot: 2 | 3, nation: AirNation) {
    const t = this.towers.find((x) => x.id === towerId && isAviationTowerType(x.type) && x.aviation);
    if (!t || !t.aviation) return;
    if (slot === 2 && t.topTier !== 0) return;
    if (slot === 3 && (t.type === 'helicopter_base' || t.topTier !== 5)) return;
    const list = t.type === 'helicopter_base' ? getHeliUpgradeList(nation) : this.getUpgradeList(t.type, 'top');
    const info = list[t.topTier];
    if (!info) return;
    const effCost = Math.round(info.cost * this.getTowerCostMult());
    if (this.cash < effCost) return;
    if (slot === 2) t.aviation.slot2Nation = nation;
    else t.aviation.slot3Nation = nation;
    this.cash -= effCost;
    t.totalInvested += effCost;
    this.matchInvestedByType[t.type] = (this.matchInvestedByType[t.type] ?? 0) + effCost;
    t.topTier += 1;
    this.finalizeTowerUpgrade(t, 1, 'top', effCost, t.topTier - 1, t.bottomTier);
    this.audio.playUpgrade();
    this.emitSnapshot(true);
  }

  public startPatrolTargeting(towerId: number) {
    const t = this.towers.find((x) => x.id === towerId && isAviationTowerType(x.type) && x.aviation);
    if (!t) return;
    this.patrolTargetingTowerId = this.patrolTargetingTowerId === towerId ? null : towerId;
    if (this.patrolTargetingTowerId !== null) {
      this.droneTaskingTowerId = null;
      this.jtacTaskingTowerId = null;
      this.setSelectedBuild(null);
      this.audio.playRadioSquelch();
    }
    this.emitSnapshot(true);
  }

  public playRadioChirp() {
    this.audio.playRadioChirp();
  }

  public setDroneTabletMode(towerId: number, mode: 'recon' | 'fpv' | 'reaper') {
    const tw = this.towers.find((x) => x.id === towerId && x.type === 'drone_operator');
    if (!tw) return;
    tw.droneTaskMode = mode;
    this.emitSnapshot(true);
  }

  public placeDroneWaypoint(towerId: number, x: number, z: number) {
    const tw = this.towers.find((xTw) => xTw.id === towerId && xTw.type === 'drone_operator');
    if (!tw) return;
    tw.droneWaypoint = { x, z };
    this.audio.playRadioSquelch();
    this.droneTaskingTowerId = null;
    const ring = this.ensureTabletWaypointRing();
    ring.position.set(x, 0.22, z);
    (ring.material as THREE.MeshBasicMaterial).color.setHex(0x38bdf8);
    ring.visible = true;
    const mode = tw.droneTaskMode ?? 'recon';
    if (mode === 'fpv' && tw.topTier >= 2) {
      const fpvRig = createDroneUnitModel('fpv');
      fpvRig.rootPivot.position.set(tw.x, tw.y + 3.2, tw.z);
      this.scene.add(fpvRig.rootPivot);
      const nearest = this.enemies
        .filter((e) => e.hp > 0)
        .sort((a, b) => Math.hypot(a.x - x, a.z - z) - Math.hypot(b.x - x, b.z - z))[0];
      const st = getDroneOperatorStats(tw.topTier, tw.bottomTier, !!tw.tier6);
      if (nearest) {
        this.fpvDrones.push({
          ownerId: tw.id,
          rig: fpvRig,
          x: tw.x,
          y: tw.y + 3.2,
          z: tw.z,
          targetEnemyId: nearest.id,
          damage: Math.max(120, st.fpvDamage),
          splashRadius: Math.max(3.2, st.fpvSplash),
          speed: 24,
          life: 5.5,
        });
      } else {
        this.scene.remove(fpvRig.rootPivot);
        disposeObject3D(fpvRig.rootPivot);
      }
    }
    this.addFloatingText(x, 2.4, z, `DRONE WP SET (${mode.toUpperCase()})`, '#38bdf8', 0.95);
    this.emitSnapshot(true);
  }

  public setJtacTasking(towerId: number, active: boolean) {
    this.jtacTaskingTowerId = active ? towerId : null;
    if (active) this.audio.playRadioSquelch();
    if (active) {
      this.droneTaskingTowerId = null;
      this.setSelectedBuild(null);
      const tw = this.towers.find((x) => x.id === towerId);
      if (tw?.jtacWaypoint) {
        const ring = this.ensureTabletWaypointRing();
        ring.position.set(tw.jtacWaypoint.x, 0.22, tw.jtacWaypoint.z);
        (ring.material as THREE.MeshBasicMaterial).color.setHex(0xf97316);
        ring.visible = true;
      }
    } else if (this.tabletWaypointRing) {
      this.tabletWaypointRing.visible = false;
    }
    this.emitSnapshot(true);
  }

  public setJtacTabletStrike(towerId: number, strike: 'a10' | 'f16' | 'ac130' | 'vtol') {
    const tw = this.towers.find((x) => x.id === towerId && x.type === 'jtac');
    if (!tw) return;
    tw.jtacSelectedStrike = strike;
    this.emitSnapshot(true);
  }

  public placeJtacWaypoint(towerId: number, x: number, z: number) {
    const tw = this.towers.find((xTw) => xTw.id === towerId && xTw.type === 'jtac');
    if (!tw) return;
    tw.jtacWaypoint = { x, z };
    this.audio.playRadioSquelch();
    this.jtacTaskingTowerId = null;
    const ring = this.ensureTabletWaypointRing();
    ring.position.set(x, 0.22, z);
    (ring.material as THREE.MeshBasicMaterial).color.setHex(0xf97316);
    ring.visible = true;
    const strike = tw.jtacSelectedStrike ?? 'a10';
    const st = getJTACStats(tw.topTier, tw.bottomTier, !!tw.tier6);
    if ((strike === 'a10' || strike === 'f16') && (tw.strikeTimer ?? 0) <= 0 && this.phase === 'playing') {
      this.spawnJtacStrike(tw, st, x, z);
      tw.strikeTimer = Math.max(6, st.strikeCooldown);
      this.addFloatingText(x, 2.8, z, `${strike.toUpperCase()} STRIKE INBOUND`, '#fb923c', 1.15);
    } else if (strike === 'ac130' && tw.topTier >= 5) {
      this.ac130Center.set(x, 0, z);
      if (!this.ac130Active && this.ac130Cooldown <= 0) this.enterAc130Mode(tw.id);
      this.addFloatingText(x, 2.8, z, 'AC-130 ORBIT UPDATED', '#38bdf8', 1.05);
    } else if (strike === 'vtol' && tw.topTier >= 5) {
      this.vtolHover.set(x, 7.5, z);
      if (!this.vtolActive && (tw.vtolCooldown ?? 0) <= 0) this.triggerJtacVtol(tw.id);
      this.addFloatingText(x, 2.8, z, 'VTOL LOITER UPDATED', '#38bdf8', 1.05);
    } else {
      this.addFloatingText(x, 2.5, z, `JTAC WP: ${strike.toUpperCase()}`, '#fbbf24', 0.95);
    }
    this.emitSnapshot(true);
  }

  private dropUnitWeapon(u: UnitEntity) {
    u.rig.weaponPivot.visible = false;
    u.rig.muzzleFlash.visible = false;
    if (u.rig.reloadPod) u.rig.reloadPod.visible = false;
    if (u.rig.primaryWeaponMesh) u.rig.primaryWeaponMesh.visible = false;
    if (u.rig.altWeaponMesh) u.rig.altWeaponMesh.visible = false;

    const group = new THREE.Group();
    const metalMat = new THREE.MeshStandardMaterial({
      color: 0x2a2f38,
      roughness: 0.55,
      metalness: 0.55,
      transparent: true,
      opacity: 1,
    });
    const trimMat = new THREE.MeshStandardMaterial({
      color: u.rig.weaponKind === 'pistol' ? 0x5c4028 : 0x3b424c,
      roughness: 0.72,
      metalness: 0.25,
      transparent: true,
      opacity: 1,
    });
    const isPistol = u.rig.weaponKind === 'pistol';
    const body = new THREE.Mesh(
      new THREE.BoxGeometry(isPistol ? 0.1 : 0.12, isPistol ? 0.08 : 0.14, isPistol ? 0.44 : 0.96),
      metalMat
    );
    body.castShadow = true;
    group.add(body);
    const stock = new THREE.Mesh(
      new THREE.BoxGeometry(0.1, isPistol ? 0.16 : 0.12, isPistol ? 0.14 : 0.36),
      trimMat
    );
    stock.position.set(0, isPistol ? -0.05 : -0.02, isPistol ? -0.14 : -0.34);
    group.add(stock);

    group.position.set(
      u.x + (Math.random() - 0.5) * 0.45,
      0.09,
      u.z + (Math.random() - 0.5) * 0.45
    );
    group.rotation.set(0, Math.random() * Math.PI * 2, Math.PI * 0.48);
    this.scene.add(group);
    this.droppedWeapons.push({
      group,
      materials: [metalMat, trimMat],
      life: 0,
      maxLife: 4.5,
    });
  }

  private updateDroppedWeapons(dt: number) {
    for (let i = this.droppedWeapons.length - 1; i >= 0; i--) {
      const dw = this.droppedWeapons[i];
      dw.life += dt;
      const t = dw.life / dw.maxLife;
      const alpha = Math.max(0, 1 - Math.max(0, (t - 0.45) / 0.55));
      for (const m of dw.materials) m.opacity = alpha;
      if (dw.life >= dw.maxLife) {
        this.scene.remove(dw.group);
        disposeObject3D(dw.group);
        this.droppedWeapons.splice(i, 1);
      }
    }
  }

  // Slide toward the lane point instead of snapping: at sharp road corners the lateral
  // offset swings across the new heading and used to teleport units up to ~2.4 world units in one frame.
  private followLaneSmooth(u: UnitEntity, tx: number, tz: number, dt: number) {
    const dx = tx - u.x;
    const dz = tz - u.z;
    const d = Math.hypot(dx, dz);
    const maxStep = Math.max(u.speed * dt * 1.6, d * (1 - Math.exp(-14 * dt)));
    if (d <= maxStep || d < 1e-5) {
      u.x = tx;
      u.z = tz;
    } else {
      u.x += (dx / d) * maxStep;
      u.z += (dz / d) * maxStep;
    }
  }

  private updateUnits(dt: number) {
    // Snapshot active lane units for forward following distance & lateral overtaking
    const followCandidates: FollowCandidate[] = [];
    for (const o of this.units) {
      if (o.hp <= 0 || o.retreating || o.type === 'response_boat') continue;
      followCandidates.push({
        id: o.id,
        lane: o.lane ?? 0,
        dist: o.dist,
        lateralOffset: o.lateralOffset,
        radius: o.collisionRadius ?? getUnitCollisionRadius(o.type, o.rig.isTank, !!o.rig.wheels?.length),
        speed: o.speed,
        isFlying: !!UNIT_STATS[o.type].isFlying,
      });
    }

    for (const u of this.units) {
      if (u.hp <= 0) continue;
      if (u.swarmLife !== undefined) {
        u.swarmLife -= dt;
        if (u.swarmLife <= 0) {
          u.skipDeathAnim = true;
          u.hp = 0;
          continue;
        }
      }
      const st = UNIT_STATS[u.type];
      u.flashTimer = Math.max(0, u.flashTimer - dt);
      u.leftFlashTimer = Math.max(0, (u.leftFlashTimer ?? 0) - dt);
      u.recoil = THREE.MathUtils.damp(u.recoil, 0, 12.5, dt);
      if (u.recoil < 0.004) u.recoil = 0;
      if (!u.retreating) this.pulseMuzzleFlash(u.rig.muzzleFlash, u.flashTimer, 0.08, u.type === 'pmc_heavy_tank' ? 1.45 : 0.95);
      else u.rig.muzzleFlash.visible = false;
      if (u.rig.leftMuzzleFlash) {
        if (!u.retreating) this.pulseMuzzleFlash(u.rig.leftMuzzleFlash, u.leftFlashTimer, 0.08, u.type === 'destroyer_x' ? 1.45 : 0.95);
        else u.rig.leftMuzzleFlash.visible = false;
      }
      if (u.rig.recoilSleeve) {
        u.rig.recoilSleeve.position.y = -0.26 + u.recoil * 0.14;
      }
      if (u.rig.armSpinners && (u.aimState === 'ready' || u.recoil > 0.02 || ((u.type === 'vas_minigun_stryker' || u.type === 'vst_shredder_guntruck') && u.stopped))) {
        const spin = dt * (u.recoil > 0.02 ? 26 : 12);
        const spinAlongZ =
          u.type === 'vas_juggernaut' ||
          u.type === 'vas_minigun_stryker' ||
          u.type === 'vst_shredder_guntruck' ||
          u.type === 'vst_goliath_mk1' ||
          u.type === 'vst_goliath_mk2';
        for (let si = 0; si < u.rig.armSpinners.length; si++) {
          if (spinAlongZ) {
            u.rig.armSpinners[si].rotation.z += spin;
          } else {
            u.rig.armSpinners[si].rotation.y += si % 2 === 0 ? spin : -spin;
          }
        }
      }

      // Armored Tank AI (no R6 leg/arm sway; rotating turret + recoil + optional coaxial MG)
      if (u.rig.isTank) {
        if (!u.retreating && u.dist <= 2.6) {
          u.retreating = true;
          u.stopped = false;
          this.addFloatingText(u.x, 3.0, u.z, 'RETREATING', '#94a3b8', 0.85);
        }
        if (u.retreating) {
          const tankLane = u.lane ?? 0;
          const tankLaneTotal =
            tankLane === 1 && this.builtMap.secondaryTotalLength
              ? this.builtMap.secondaryTotalLength
              : this.builtMap.totalLength;
          u.dist += u.speed * 1.08 * dt;
          if (u.dist >= tankLaneTotal - 1.0) {
            u.skipDeathAnim = true;
            u.hp = 0;
            continue;
          }
          this.builtMap.getPointAtDistanceLane(tankLane, u.dist, _vecA, _vecB);
          u.lateralOffset = THREE.MathUtils.lerp(u.lateralOffset, 0, 1 - Math.exp(-4 * dt));
          u.x = _vecA.x + -_vecB.z * u.lateralOffset;
          u.z = _vecA.z + _vecB.x * u.lateralOffset;
          u.rig.rootPivot.position.set(u.x, 0, u.z);
          const retreatAngle = Math.atan2(_vecB.x, _vecB.z);
          u.rig.rootPivot.rotation.y = lerpAngle(u.rig.rootPivot.rotation.y, retreatAngle, 1 - Math.exp(-7 * dt));
          if (u.rig.turretPivot) {
            u.rig.turretPivot.rotation.y = lerpAngle(u.rig.turretPivot.rotation.y, 0, 1 - Math.exp(-5 * dt));
          }
          u.rig.torsoPivot.position.y = 0.55 + Math.sin(this.simTime * 22 + u.id) * 0.015;
    
          continue;
        }
        const isStryker = u.type === 'vas_stryker' || u.type === 'vas_minigun_stryker';
        const isShredder = u.type === 'vst_shredder_guntruck';
        const isAbrams = u.type === 'vst_abrams_mbt' || u.type === 'vst_sepv3_mbt';
        const turretBaseY = isShredder ? 2.08 : isStryker ? 1.36 : isAbrams ? 0.6 : 0.55;
        const weaponBaseZ =
          isShredder
            ? 0.5
            : isAbrams
            ? 1.22
            : u.type === 'vas_minigun_stryker'
            ? 0.92
            : u.type === 'vas_stryker'
            ? 0.28
            : u.type === 'pmc_heavy_tank'
            ? 0.97
            : 0.76;
        const target = this.findTarget(u.x, u.z, u.range, 'first', st.hiddenDetection || !!u.hiddenDetection, st.flyingDetection);
        u.stopped = !!target;
        u.rig.weaponPivot.position.z = THREE.MathUtils.lerp(
          u.rig.weaponPivot.position.z,
          weaponBaseZ - u.recoil * Math.min(0.12, Math.max(0.05, 0.34 * 0.25)),
          1 - Math.exp(-10 * dt)
        );
        u.rig.weaponPivot.rotation.y = 0;
        u.rig.weaponPivot.rotation.x = THREE.MathUtils.clamp(u.rig.weaponPivot.rotation.x, THREE.MathUtils.degToRad(-8), THREE.MathUtils.degToRad(18));

        if (!u.stopped) {
          const tankRadius = u.collisionRadius ?? getUnitCollisionRadius(u.type, true, !!u.rig.wheels?.length);
          const follow = computeForwardFollowState(
            {
              id: u.id,
              lane: u.lane ?? 0,
              dist: u.dist,
              lateralOffset: u.lateralOffset,
              radius: tankRadius,
              speed: u.speed,
              isFlying: false,
            },
            followCandidates
          );
          const moveSpeed = follow.blocked ? 0 : follow.speedCap !== null ? Math.min(u.speed, follow.speedCap) : u.speed;
          if (moveSpeed > 0) {
            u.dist = Math.max(0, u.dist - moveSpeed * dt);
            if (u.rig.wheels) {
              for (const wh of u.rig.wheels) {
                wh.rotation.x += moveSpeed * dt * 2.4;
              }
            }
          }
          const targetLat = follow.overtakeOffset !== null ? follow.overtakeOffset : u.lateralOffset * 0.92;
          u.lateralOffset = THREE.MathUtils.clamp(
            THREE.MathUtils.lerp(u.lateralOffset, targetLat, 1 - Math.exp(-3.8 * dt)),
            -ROAD_CURB_HALF_WIDTH,
            ROAD_CURB_HALF_WIDTH
          );
          this.builtMap.getPointAtDistanceLane(u.lane ?? 0, u.dist, _vecA, _vecB);
          u.x = _vecA.x + -_vecB.z * u.lateralOffset;
          u.z = _vecA.z + _vecB.x * u.lateralOffset;
          u.rig.rootPivot.position.set(u.x, 0, u.z);
          const moveAngle = Math.atan2(-_vecB.x, -_vecB.z);
          u.rig.rootPivot.rotation.y = lerpAngle(u.rig.rootPivot.rotation.y, moveAngle, 1 - Math.exp(-7 * dt));
          if (u.rig.turretPivot) {
            u.rig.turretPivot.rotation.y = lerpAngle(u.rig.turretPivot.rotation.y, 0, 1 - Math.exp(-5 * dt));
          }
          // Subtle diesel rumble bob
          u.rig.torsoPivot.position.y = turretBaseY + Math.sin(this.simTime * 22 + u.id) * 0.015;
        } else if (target) {
          const desiredWorldYaw = Math.atan2(target.x - u.x, target.z - u.z);
          const relYaw = desiredWorldYaw - u.rig.rootPivot.rotation.y;
          if (u.rig.turretPivot) {
            this.clampVehicleTurretYaw(u.rig, u.rig.rootPivot.rotation.y, u.rig.rootPivot.rotation.y + relYaw, dt, u.type.includes('heavy'));
            u.rig.weaponPivot.rotation.y = 0;
            u.rig.weaponPivot.rotation.x = THREE.MathUtils.clamp(u.rig.weaponPivot.rotation.x, THREE.MathUtils.degToRad(-8), THREE.MathUtils.degToRad(18));
          }
          u.rig.torsoPivot.position.y = turretBaseY;

          // Main Weapon: Stryker fires rapid autocannon/rotary bullets; MBTs fire AoE shells
          u.attackCooldown -= dt;
          if (u.attackCooldown <= 0) {
            u.attackCooldown = st.cooldown;
            u.recoil = isStryker || isShredder ? 0.45 : 1.1;
            u.flashTimer = isStryker || isShredder ? 0.06 : 0.1;
            u.rig.muzzlePoint.getWorldPosition(_vecA);
            if (isStryker || isShredder) {
              const tracerCol = u.type === 'vas_minigun_stryker' ? 0x86efac : 0xfef08a;
              this.spawnMuzzleFlashParticles(
                _vecA.x, _vecA.y, _vecA.z,
                target.x - _vecA.x, target.y + (target.flying ? 0 : 1.1) - _vecA.y, target.z - _vecA.z,
                tracerCol, isShredder ? 0.9 : 0.72, false
              );
              this.spawnBeam(_vecA.x, _vecA.y, _vecA.z, target.x, target.y + (target.flying ? 0 : 1.15), target.z, tracerCol, isShredder ? 0.1 : 0.08);
              this.audio.playGunshot(false);
              this.spawnProjectile({
                x: _vecA.x, y: _vecA.y, z: _vecA.z,
                tx: target.x, ty: target.y + (target.flying ? 0 : 1.1), tz: target.z,
                speed: 52, damage: u.damage, splashRadius: 0,
                targetEnemyId: target.id, targetUnitId: null,
                ownerTowerId: u.ownerId, isEnemyShot: false, isRocket: false,
              });
            } else if (isAbrams) {
              // Exact 100% core damage to direct target + 50% splash to nearby enemies!
              const splashR = st.rocketSplash ?? 4.4;
              this.spawnMuzzleFlashParticles(
                _vecA.x, _vecA.y, _vecA.z,
                target.x - _vecA.x, target.y + (target.flying ? 0 : 1.1) - _vecA.y, target.z - _vecA.z,
                0xf97316, u.type === 'vst_sepv3_mbt' ? 1.8 : 1.45, true
              );
              this.spawnBurstParticles(target.x, target.y + 1.1, target.z, 0xfbbf24, 10, 4.8);
              this.audio.playRocketLaunch();
              this.damageEnemy(target, u.damage, u.ownerId, '#fde047', false, 'rocket', true, 'blast');
              for (const e of this.enemies) {
                if (e.id === target.id || e.hp <= 0) continue;
                if (e.flying && !st.flyingDetection) continue;
                if (Math.hypot(e.x - target.x, e.z - target.z) <= splashR + e.hitRadius * 0.5) {
                  this.damageEnemy(e, u.damage * 0.5, u.ownerId, '#fb923c', false, 'rocket', false, 'blast');
                }
              }
            } else {
              this.spawnMuzzleFlashParticles(
                _vecA.x, _vecA.y, _vecA.z,
                target.x - _vecA.x, target.y + (target.flying ? 0 : 1.1) - _vecA.y, target.z - _vecA.z,
                0xf97316, u.type === 'pmc_heavy_tank' ? 1.45 : 1.2, true
              );
              this.audio.playRocketLaunch();
              this.spawnProjectile({
                x: _vecA.x, y: _vecA.y, z: _vecA.z,
                tx: target.x, ty: target.y + (target.flying ? 0 : 1.1), tz: target.z,
                speed: 30, damage: u.damage, splashRadius: st.rocketSplash ?? 3.6,
                targetEnemyId: target.id, targetUnitId: null,
                ownerTowerId: u.ownerId, isEnemyShot: false, isRocket: true,
              });
            }
          }

          // Heavy Main Battle Tank coaxial MG
          if (st.coaxDamage && st.coaxCooldown) {
            u.coaxCooldown = (u.coaxCooldown ?? 0.25) - dt;
            if (u.coaxCooldown <= 0) {
              u.coaxCooldown = st.coaxCooldown;
              if (u.rig.coaxMuzzle) u.rig.coaxMuzzle.getWorldPosition(_vecC);
              else u.rig.muzzlePoint.getWorldPosition(_vecC);
              this.audio.playGunshot(false);
              this.spawnProjectile({
                x: _vecC.x,
                y: _vecC.y,
                z: _vecC.z,
                tx: target.x,
                ty: target.y + (target.flying ? 0 : 1.15),
                tz: target.z,
                speed: 48,
                damage: st.coaxDamage,
                splashRadius: 0,
                targetEnemyId: target.id,
                targetUnitId: null,
                ownerTowerId: u.ownerId,
                isEnemyShot: false,
                isRocket: false,
              });
            }
          }
        }
  
        continue;
      }

      // Non-tank distance LOD check (zero allocations)
      _vecC.set(u.x, u.y, u.z);
      const isDistantUnit =
        this.camera.position.distanceToSquared(_vecC) > (this.effectsQuality === 'low' ? 900 : 1600);

      // Retreat & weapon drop when a humanoid unit reaches the enemy spawn gate
      if (!u.retreating && u.dist <= 2.4) {
        this.dropUnitWeapon(u);
        u.retreating = true;
        u.reloading = false;
        u.stopped = false;
        u.lockTargetId = null;
        u.lockTimer = 0;
        if (u.laserLine) u.laserLine.visible = false;
        this.addFloatingText(u.x, 3.0, u.z, 'RETREATING', '#94a3b8', 0.85);
      }

      if (u.retreating) {
        const uLane = u.lane ?? 0;
        const uLaneTotal =
          uLane === 1 && this.builtMap.secondaryTotalLength
            ? this.builtMap.secondaryTotalLength
            : this.builtMap.totalLength;
        u.dist += u.speed * 1.08 * dt;
        if (u.dist >= uLaneTotal - 1.0) {
          u.skipDeathAnim = true;
          u.hp = 0;
          continue;
        }
        this.builtMap.getPointAtDistanceLane(uLane, u.dist, _vecA, _vecB);
        const rightX = -_vecB.z;
        const rightZ = _vecB.x;
        let sepLat = 0;
        const uFlying = !!UNIT_STATS[u.type].isFlying;
        for (const other of this.units) {
          if (other.id === u.id || other.hp <= 0 || other.type === 'response_boat') continue;
          if (!!UNIT_STATS[other.type].isFlying !== uFlying) continue;
          const d = Math.hypot(other.x - u.x, other.z - u.z);
          if (d > 0 && d < 0.95) {
            sepLat += (u.lateralOffset >= other.lateralOffset ? 1 : -1) * 0.45;
          }
        }
        u.lateralOffset = THREE.MathUtils.clamp(u.lateralOffset + sepLat * dt, -ROAD_CURB_HALF_WIDTH, ROAD_CURB_HALF_WIDTH);
        this.followLaneSmooth(u, _vecA.x + rightX * u.lateralOffset, _vecA.z + rightZ * u.lateralOffset, dt);
        u.rig.rootPivot.position.set(u.x, 0, u.z);
        const retreatAngle = Math.atan2(_vecB.x, _vecB.z);
        u.rig.rootPivot.rotation.y = lerpAngle(u.rig.rootPivot.rotation.y, retreatAngle, 1 - Math.exp(-10 * dt));

        // Smoothly blended R6 retreat jog OR rolling wheels for vehicles
        applyCrowdUnitClipBlend(u, dt, this.effectsQuality, isDistantUnit);
  
        continue;
      }

      // Response Boat (water-only!) OR Land Police Car / Ambulance (road-only!) AI
      if (u.type === 'response_boat' || u.type === 'police_car' || u.type === 'ambulance' || u.frResponseCar) {
        const isBoat = u.type === 'response_boat';
        const floatY = isBoat ? (this.isSubmerged ? Math.max(0, this.floodCurrentY + 0.14) : 0.08) : 0;

        if (isBoat) {
          // Stay strictly on open water — patrol gently between river/harbor water points!
          const pAx = u.waterPatrolAx ?? u.waterStationX ?? u.x;
          const pAz = u.waterPatrolAz ?? u.waterStationZ ?? u.z;
          const pBx = u.waterPatrolBx ?? u.waterStationX ?? u.x;
          const pBz = u.waterPatrolBz ?? u.waterStationZ ?? u.z;
          const patrolDir = u.waterPatrolDir ?? 1;
          const destX = u.frBoatAnchored ? (patrolDir === 1 ? pBx : pAx) : (u.waterStationX ?? u.x);
          const destZ = u.frBoatAnchored ? (patrolDir === 1 ? pBz : pAz) : (u.waterStationZ ?? u.z);
          const dx = destX - u.x;
          const dz = destZ - u.z;
          const dLen = Math.hypot(dx, dz);
          const moveSpd = u.frBoatAnchored ? u.speed * 0.34 : u.speed * 0.85;
          if (dLen > 0.25) {
            const step = Math.min(dLen, moveSpd * dt);
            u.x += (dx / dLen) * step;
            u.z += (dz / dLen) * step;
            const moveAngle = Math.atan2(dx, dz);
            u.rig.rootPivot.rotation.y = lerpAngle(u.rig.rootPivot.rotation.y, moveAngle, 1 - Math.exp(-5 * dt));
          } else if (!u.frBoatAnchored) {
            u.frBoatAnchored = true;
            this.addFloatingText(
              u.x,
              floatY + 3.0,
              u.z,
              u.frBoatHealerMode ? 'RESCUE BOAT ON STATION' : 'PATROL BOAT ON STATION',
              u.frBoatHealerMode ? '#2dd4bf' : '#38bdf8',
              0.9
            );
          } else if (Math.hypot(pBx - pAx, pBz - pAz) > 1.0) {
            u.waterPatrolDir = patrolDir === 1 ? -1 : 1;
          }
          u.y = floatY;
          u.rig.rootPivot.position.set(u.x, floatY + Math.sin(this.simTime * 3.0 + u.id) * 0.08, u.z);
          u.rig.torsoPivot.rotation.z = Math.sin(this.simTime * 2.2 + u.id) * 0.04;
    
        } else {
          // Road vehicle (Police Car / Ambulance): drives on the road to mid-map, stays flat, spins wheels!
          const vehLane = u.lane ?? 0;
          const vehLaneTotal =
            vehLane === 1 && this.builtMap.secondaryTotalLength
              ? this.builtMap.secondaryTotalLength
              : this.builtMap.totalLength;
          const midDist = Math.min(vehLaneTotal - 8, vehLaneTotal * 0.5 + (u.frSlot ?? 0) * 3.8);
          if (!u.frBoatAnchored && u.dist > midDist) {
            u.dist = Math.max(midDist, u.dist - u.speed * dt);
            this.builtMap.getPointAtDistanceLane(vehLane, u.dist, _vecA, _vecB);
            u.x = _vecA.x;
            u.z = _vecA.z;
            u.y = 0;
            u.rig.rootPivot.position.set(u.x, 0, u.z);
            const moveAngle = Math.atan2(-_vecB.x, -_vecB.z);
            u.rig.rootPivot.rotation.y = lerpAngle(u.rig.rootPivot.rotation.y, moveAngle, 1 - Math.exp(-7 * dt));
            if (u.rig.turretPivot) u.rig.turretPivot.rotation.y = u.rig.rootPivot.rotation.y;
            if (u.rig.weaponPivot) {
              u.rig.weaponPivot.rotation.y = 0;
              u.rig.weaponPivot.position.z = THREE.MathUtils.lerp(u.rig.weaponPivot.position.z, 0.36, 1 - Math.exp(-10 * dt));
            }
            if (u.rig.wheels?.length) {
              for (const w of u.rig.wheels) w.rotation.x += dt * u.speed * 2.4;
            }
            if (u.dist <= midDist + 0.25) {
              u.frBoatAnchored = true;
              this.addFloatingText(
                u.x,
                3.0,
                u.z,
                u.frBoatHealerMode ? 'AMBULANCE ON STATION' : 'POLICE CAR ON STATION',
                u.frBoatHealerMode ? '#2dd4bf' : '#38bdf8',
                0.9
              );
            }
          } else {
            u.y = 0;
            u.rig.rootPivot.position.set(u.x, 0, u.z);
          }

        }

        // Mid-map boat heals damaged towers & allies if on Healer path!
        if (u.frBoatHealerMode && (u.frBoatHealAmount ?? 0) > 0) {
          u.frHealTimer = (u.frHealTimer ?? 2.0) - dt;
          if (u.frHealTimer <= 0) {
            u.frHealTimer = 1.8;
            const healAmt = u.frBoatHealAmount ?? 40;
            const dmgTower = this.towers.find(
              (tw) => tw.hp > 0 && tw.hp < tw.maxHp && Math.hypot(tw.x - u.x, tw.z - u.z) <= u.range + 6
            );
            if (dmgTower) {
              dmgTower.hp = Math.min(dmgTower.maxHp, dmgTower.hp + healAmt);
              this.spawnBeam(u.x, floatY + 1.15, u.z, dmgTower.x, dmgTower.y + 1.2, dmgTower.z, 0x2dd4bf, 0.16);
              this.addFloatingText(dmgTower.x, dmgTower.y + 3.0, dmgTower.z, `+${healAmt}`, '#2dd4bf', 0.85);
            } else {
              const dmgUnit = this.units.find(
                (other) => other.id !== u.id && other.hp > 0 && other.hp < other.maxHp && Math.hypot(other.x - u.x, other.z - u.z) <= u.range
              );
              if (dmgUnit) {
                dmgUnit.hp = Math.min(dmgUnit.maxHp, dmgUnit.hp + healAmt);
                this.spawnBeam(u.x, floatY + 1.15, u.z, dmgUnit.x, dmgUnit.y + 1.1, dmgUnit.z, 0x34d399, 0.14);
              }
            }
          }
        }

        // Boat deck gun defends the path (air + ground)
        const target = this.findTarget(u.x, u.z, u.range, 'first', st.hiddenDetection || !!u.hiddenDetection, st.flyingDetection);
        if (target) {
          const desiredWorldYaw = Math.atan2(target.x - u.x, target.z - u.z);
          if (u.rig.turretPivot) {
            u.rig.turretPivot.rotation.y = lerpAngle(
              u.rig.turretPivot.rotation.y,
              desiredWorldYaw - u.rig.rootPivot.rotation.y,
              1 - Math.exp(-8 * dt)
            );
          }
          u.attackCooldown -= dt;
          if (u.attackCooldown <= 0) {
            u.attackCooldown = st.cooldown;
            const dmg = Math.round(st.damage * (u.frBoatDamageMult ?? 1.0));
            u.rig.muzzlePoint.getWorldPosition(_vecA);
            this.spawnBeam(_vecA.x, _vecA.y, _vecA.z, target.x, target.y + 1.15, target.z, 0x38bdf8, 0.11);
            this.spawnStrayRound(_vecA.x, _vecA.y, _vecA.z, target, 0x38bdf8);
            this.damageEnemy(target, dmg, u.ownerId, '#38bdf8', false, 'bullet');
            u.flashTimer = 0.08;
          }
        }
        continue;
      }

      // Laser-gun Medic Responder heals damaged allies & towers as it advances!
      if (u.type === 'medic_responder' && (u.frBoatHealAmount ?? 0) > 0) {
        u.frHealTimer = (u.frHealTimer ?? 2.2) - dt;
        if (u.frHealTimer <= 0) {
          u.frHealTimer = 2.0;
          const healAmt = u.frBoatHealAmount ?? 22;
          const dmgUnit = this.units.find(
            (other) => other.id !== u.id && other.hp > 0 && other.hp < other.maxHp && Math.hypot(other.x - u.x, other.z - u.z) <= u.range
          );
          if (dmgUnit) {
            dmgUnit.hp = Math.min(dmgUnit.maxHp, dmgUnit.hp + healAmt);
            this.spawnBeam(u.x, u.y + 1.3, u.z, dmgUnit.x, dmgUnit.y + 1.2, dmgUnit.z, 0x2dd4bf, 0.14);
          } else {
            const dmgTower = this.towers.find(
              (tw) => tw.hp > 0 && tw.hp < tw.maxHp && Math.hypot(tw.x - u.x, tw.z - u.z) <= u.range + 4
            );
            if (dmgTower) {
              dmgTower.hp = Math.min(dmgTower.maxHp, dmgTower.hp + healAmt);
              this.spawnBeam(u.x, u.y + 1.3, u.z, dmgTower.x, dmgTower.y + 1.2, dmgTower.z, 0x2dd4bf, 0.14);
              this.addFloatingText(dmgTower.x, dmgTower.y + 2.8, dmgTower.z, `+${healAmt}`, '#2dd4bf', 0.8);
            }
          }
        }
      }

      // Elite Difficulty: Spawner Unit Betrayal (Barracks & Vanguard Assault Squad — Assassin & First Responders are 100% Loyal!)
      const isAssassinUnit =
        u.type === 'assassin_rifle' ||
        u.type === 'assassin_sniper' ||
        u.type === 'assassin_blade' ||
        u.type === 'police_officer' ||
        u.type === 'riot_shielder' ||
        u.type === 'swat_operative' ||
        u.type === 'military_trooper' ||
        u.type === 'medic_responder' ||
        this.towers.find((tw) => tw.id === u.ownerId)?.type === 'assassin';
      if (u.rig.cloakMaterials) {
        const shimmer = 0.4 + Math.sin(this.simTime * 4.5 + u.id) * 0.1;
        for (const m of u.rig.cloakMaterials) m.opacity = shimmer;
      }
      if (this.isTowerDeathEnabled() && !isAssassinUnit && !u.betrayalRolled && u.category !== 'tank') {
        u.betrayalCheckTimer = (u.betrayalCheckTimer ?? 5.5) - dt;
        if (u.betrayalCheckTimer <= 0) {
          u.betrayalRolled = true;
          const moraleAura = this.getSupplyTruckAura(u.x, u.z);
          if (moraleAura.moraleReduction < 1.0) {
            const nearEliteMerc = this.enemies.some((e) => {
              if (e.hp <= 0 || e.isTraitor) return false;
              const est = ENEMY_STATS[e.type];
              return (
                (est.faction === 'syndicate' || est.faction === 'ironclad' || est.faction === 'vultures' || est.faction === 'globex') &&
                Math.hypot(e.x - u.x, e.z - u.z) <= 13
              );
            });
            const baseChance =
              this.difficulty === 'nightmare'
                ? nearEliteMerc
                  ? 0.28
                  : 0.2
                : this.difficulty === 'expert'
                ? nearEliteMerc
                  ? 0.22
                  : 0.16
                : nearEliteMerc
                ? 0.16
                : 0.12;
            const chance = baseChance * (1 - moraleAura.moraleReduction);
            if (Math.random() < chance) {
              this.betrayUnit(u);
              continue;
            }
          }
        }
      }

      // Global Reload system for all ranged units (boosted by Supply Truck / Engineer Reload Aura)
      if (u.reloading) {
        u.reloadTimer -= dt * this.getReloadSpeedMultiplier(u.x, u.z);
        u.stopped = true;
        u.rig.leftLegPivot.rotation.x = THREE.MathUtils.lerp(u.rig.leftLegPivot.rotation.x, 0, 1 - Math.exp(-12 * dt));
        u.rig.rightLegPivot.rotation.x = THREE.MathUtils.lerp(u.rig.rightLegPivot.rotation.x, 0, 1 - Math.exp(-12 * dt));
        const prog = 1 - Math.max(0, u.reloadTimer / Math.max(0.1, u.reloadDuration));

        if (u.type === 'quad_rocket') {
          // 4-phase synced pivot reload sequence for Quad Rocket
          const a = 1 - Math.exp(-11 * dt);
          const lerpRot = (obj: THREE.Object3D, tx: number, ty: number, tz: number, alpha = a) => {
            obj.rotation.x = THREE.MathUtils.lerp(obj.rotation.x, tx, alpha);
            obj.rotation.y = THREE.MathUtils.lerp(obj.rotation.y, ty, alpha);
            obj.rotation.z = THREE.MathUtils.lerp(obj.rotation.z, tz, alpha);
          };

          if (prog < 0.22) {
            // 1. Brace & Tilt launcher upward/sideways (~39°) so rear/side tubes are accessible
            lerpRot(u.rig.torsoPivot, 0.16, -0.14, 0);
            lerpRot(u.rig.headPivot, 0.26, 0.12, 0);
            lerpRot(u.rig.rightArmPivot, -Math.PI / 2 + 0.34, 0, -0.12);
            lerpRot(u.rig.weaponPivot, Math.PI / 2 - 0.68, 0, -0.58);
            lerpRot(u.rig.leftArmPivot, -0.55, 0, 0.25);
            if (u.rig.reloadPod) u.rig.reloadPod.visible = false;
          } else if (prog < 0.38) {
            // 2a. Left arm reaches down to hip/backpack to grab fresh 4-rocket ammo pod
            lerpRot(u.rig.torsoPivot, 0.18, -0.2, 0);
            lerpRot(u.rig.headPivot, 0.32, 0.18, 0);
            lerpRot(u.rig.rightArmPivot, -Math.PI / 2 + 0.34, 0, -0.12);
            lerpRot(u.rig.weaponPivot, Math.PI / 2 - 0.68, 0, -0.58);
            lerpRot(u.rig.leftArmPivot, 0.42, 0, 0.34);
            if (u.rig.reloadPod) u.rig.reloadPod.visible = prog >= 0.32;
          } else if (prog < 0.66) {
            // 2b. Left arm swings smoothly upward carrying the visible ammo pod to the launcher
            lerpRot(u.rig.torsoPivot, 0.14, -0.06, 0);
            lerpRot(u.rig.headPivot, 0.28, 0.16, 0);
            lerpRot(u.rig.rightArmPivot, -Math.PI / 2 + 0.3, 0, -0.16);
            lerpRot(u.rig.weaponPivot, Math.PI / 2 - 0.64, 0, -0.52);
            lerpRot(u.rig.leftArmPivot, -1.32, 0.18, 0.68, 1 - Math.exp(-8.5 * dt));
            if (u.rig.reloadPod) u.rig.reloadPod.visible = true;
          } else if (prog < 0.8) {
            // 3. Insert & Lock-In: hide hand pod, trigger weapon snap/kick + mechanical lock SFX
            if (u.rig.reloadPod) u.rig.reloadPod.visible = false;
            if (!u.podLocked) {
              u.podLocked = true;
              u.recoil = 0.9;
              this.audio.playReloadLock();
            }
            lerpRot(u.rig.torsoPivot, 0.1, -0.02, 0);
            lerpRot(u.rig.headPivot, 0.2, 0.08, 0);
            lerpRot(u.rig.rightArmPivot, -Math.PI / 2 + 0.24 + u.recoil * 0.18, 0, -0.18);
            lerpRot(u.rig.weaponPivot, Math.PI / 2 - 0.56 - u.recoil * 0.32, 0, -0.34 + u.recoil * 0.18);
            lerpRot(u.rig.leftArmPivot, -1.42, 0.08, 0.56);
          } else {
            // 4. Smoothly return torso, head, arms, and launcher back to two-handed aiming pose
            if (u.rig.reloadPod) u.rig.reloadPod.visible = false;
            lerpRot(u.rig.torsoPivot, 0, 0, 0);
            lerpRot(u.rig.headPivot, 0, 0, 0);
            lerpRot(u.rig.rightArmPivot, -Math.PI / 2 + 0.14, 0, -0.22);
            lerpRot(u.rig.leftArmPivot, -Math.PI / 2 + 0.24, 0, 0.62);
            lerpRot(u.rig.weaponPivot, Math.PI / 2 - 0.14, 0, 0.22);
          }
        } else {
          applyCrowdUnitClipBlend(u, dt, this.effectsQuality, isDistantUnit);
        }
        if (u.laserLine) u.laserLine.visible = false;
        if (u.reloadTimer <= 0) {
          u.reloading = false;
          u.podLocked = false;
          u.ammo = st.maxAmmo;
          if (u.rig.reloadPod) u.rig.reloadPod.visible = false;
          u.rig.torsoPivot.rotation.set(0, 0, 0);
          u.rig.headPivot.rotation.set(0, 0, 0);
        }
        continue;
      }

      if (u.rig.reloadPod) u.rig.reloadPod.visible = false;

      const target = this.findTarget(
        u.x,
        u.z,
        u.infiniteRangeSwarm ? 999 : u.range,
        'first',
        u.infiniteRangeSwarm ? true : st.hiddenDetection || !!u.hiddenDetection,
        u.infiniteRangeSwarm ? true : st.flyingDetection
      );
      // Non-elite Jet Trooper & Armored Gangster Interceptors KEEP MOVING while firing drive-by bursts!
      const keepsMovingWhileFiring =
        u.type === 'vas_jet_trooper' ||
        u.type === 'jet_trooper' ||
        u.type === 'hideout_interceptor' ||
        u.type === 'hideout_super_interceptor';
      u.stopped = !!target && (!keepsMovingWhileFiring || !!st.stopToFire);

      // Authentic Jet Trooper hovering flight pose (tilted forward, tucked legs, dual thruster exhaust)
      const baseHover = u.type === 'vas_jet_trooper' || u.type === 'vas_elite_jet_trooper' ? 3.2 : 2.0;
      const hoverY = st.isFlying ? baseHover + Math.sin(this.simTime * 4.2 + u.id) * 0.14 : 0;
      if (st.isFlying) {
        u.rig.torsoPivot.rotation.x = THREE.MathUtils.lerp(u.rig.torsoPivot.rotation.x, u.stopped ? 0.16 : 0.32, Math.min(1, dt * 8));
        u.rig.leftLegPivot.rotation.x = THREE.MathUtils.lerp(u.rig.leftLegPivot.rotation.x, 0.42, Math.min(1, dt * 8));
        u.rig.rightLegPivot.rotation.x = THREE.MathUtils.lerp(u.rig.rightLegPivot.rotation.x, 0.58, Math.min(1, dt * 8));
        if (Math.random() < Math.min(1, dt * 24)) {
          const exhaustColor =
            u.type === 'vas_elite_jet_trooper'
              ? 0x84cc16
              : u.type === 'vas_jet_trooper'
              ? 0xbae6fd
              : u.type === 'laser_jet_trooper'
              ? 0x38bdf8
              : 0xf97316;
          this.spawnBurstParticles(u.x, hoverY - 0.1, u.z, exhaustColor, 1, 1.8);
        }
      }
      if (!u.stopped) {
        if (u.laserLine) u.laserLine.visible = false;
        u.lockTargetId = null;
        u.lockTimer = 0;

        if (u.aimState !== 'idle') {
          u.noTargetTimer += dt;
          if (u.noTargetTimer >= 1.0) {
            u.aimState = 'idle';
            u.aimTimer = 0;
          }
        }

        // Physical following distance + smooth lateral overtaking (separate ground vs air planes)
        const uRadius = u.collisionRadius ?? getUnitCollisionRadius(u.type, u.rig.isTank, !!u.rig.wheels?.length);
        const follow = computeForwardFollowState(
          {
            id: u.id,
            lane: u.lane ?? 0,
            dist: u.dist,
            lateralOffset: u.lateralOffset,
            radius: uRadius,
            speed: u.speed,
            isFlying: !!st.isFlying,
          },
          followCandidates
        );
        const moveSpeed = follow.blocked ? 0 : follow.speedCap !== null ? Math.min(u.speed, follow.speedCap) : u.speed;
        if (moveSpeed > 0) {
          u.dist = Math.max(0, u.dist - moveSpeed * dt);
        }
        if (follow.overtakeOffset !== null) {
          u.lateralOffset = THREE.MathUtils.lerp(
            u.lateralOffset,
            THREE.MathUtils.clamp(follow.overtakeOffset, -OVERTAKE_MAX_LATERAL, OVERTAKE_MAX_LATERAL),
            1 - Math.exp(-5.0 * dt)
          );
        }
        u.lateralOffset = THREE.MathUtils.clamp(u.lateralOffset, -ROAD_CURB_HALF_WIDTH, ROAD_CURB_HALF_WIDTH);
        this.builtMap.getPointAtDistanceLane(u.lane ?? 0, u.dist, _vecA, _vecB);
        const rightX = -_vecB.z;
        const rightZ = _vecB.x;
        this.followLaneSmooth(u, _vecA.x + rightX * u.lateralOffset, _vecA.z + rightZ * u.lateralOffset, dt);
        u.y = hoverY;
        u.rig.rootPivot.position.set(u.x, hoverY, u.z);
  

        const moveAngle = Math.atan2(-_vecB.x, -_vecB.z);
        u.rig.rootPivot.rotation.y = lerpAngle(u.rig.rootPivot.rotation.y, moveAngle, 1 - Math.exp(-10 * dt));

        // Smoothly blended crowd locomotion + Armored Interceptor wheel spin & spring-damper suspension
        if (u.type === 'hideout_interceptor' || u.type === 'hideout_super_interceptor') {
          if (u.rig.wheels?.length) {
            for (const w of u.rig.wheels) w.rotation.x += dt * moveSpeed * 2.5;
          }
          const suspTravel = moveSpeed > 0.25 ? Math.sin(this.simTime * 11 + u.id) * 0.045 : 0;
          u.rig.torsoPivot.position.y += (0.44 + suspTravel - u.rig.torsoPivot.position.y) * (1 - Math.exp(-8.0 * dt));
        } else if (!st.isFlying) {
          applyCrowdUnitClipBlend(u, dt, this.effectsQuality, isDistantUnit);
        }
        // Non-elite Jet Trooper fires continuously on the fly without stopping!
        if (target && keepsMovingWhileFiring) {
          u.noTargetTimer = 0;
          u.aimState = 'ready';
          u.attackCooldown -= dt;
          if (u.attackCooldown <= 0) {
            this.fireUnitShot(u, target, st);
            u.attackCooldown = st.cooldown;
          }
        }
      } else if (target) {
        u.y = hoverY;
        u.rig.rootPivot.position.set(u.x, hoverY, u.z);
  
        u.noTargetTimer = 0;
        if (u.aimState === 'idle') {
          u.aimState = 'aiming';
          u.aimTimer = 0.5;
        } else if (u.aimState === 'aiming') {
          u.aimTimer -= dt;
          if (u.aimTimer <= 0) {
            u.aimState = 'ready';
            u.aimTimer = 0;
          }
        }

        const targetAngle = Math.atan2(target.x - u.x, target.z - u.z);
        u.rig.rootPivot.rotation.y = lerpAngle(u.rig.rootPivot.rotation.y, targetAngle, 1 - Math.exp(-12 * dt));

        // Smoothly blend from walking into braced aim + recoil + non-accumulating flinch
        applyCrowdUnitClipBlend(u, dt, this.effectsQuality, isDistantUnit);

        if (u.aimState !== 'ready') {
          if (u.laserLine) u.laserLine.visible = false;
    
          continue;
        }

        // Railtrooper lock-on laser beam system (single-shot heavy railgun)
        if (u.type === 'railtrooper' && st.lockOnTime) {
          u.attackCooldown -= dt;
          if (u.attackCooldown <= 0) {
            if (u.lockTargetId !== target.id) {
              u.lockTargetId = target.id;
              u.lockTimer = 0;
            }
            u.lockTimer += dt;
            if (u.laserLine) {
              u.rig.muzzlePoint.getWorldPosition(_vecA);
              const posAttr = u.laserLine.geometry.getAttribute('position') as THREE.BufferAttribute;
              posAttr.setXYZ(0, _vecA.x, _vecA.y, _vecA.z);
              posAttr.setXYZ(1, target.x, target.y + (target.flying ? 0 : 1.25), target.z);
              posAttr.needsUpdate = true;
              u.laserLine.visible = true;
            }
            if (u.lockTimer >= st.lockOnTime) {
              u.rig.muzzlePoint.getWorldPosition(_vecA);
              this.spawnMuzzleFlashParticles(
                _vecA.x,
                _vecA.y,
                _vecA.z,
                target.x - _vecA.x,
                target.y + (target.flying ? 0 : 1.25) - _vecA.y,
                target.z - _vecA.z,
                0x38bdf8,
                1.18,
                true
              );
              this.spawnBeam(_vecA.x, _vecA.y, _vecA.z, target.x, target.y + (target.flying ? 0 : 1.25), target.z, 0x38bdf8, 0.28);
              this.damageEnemy(target, u.damage, u.ownerId, '#38bdf8', false, 'rail');
              this.audio.playRailShot();
              u.recoil = 1.25;
              u.flashTimer = 0.12;
              u.attackCooldown = st.cooldown;
              u.lockTargetId = null;
              u.lockTimer = 0;
              if (u.laserLine) u.laserLine.visible = false;
            }
          } else if (u.laserLine) {
            u.laserLine.visible = false;
          }
        } else if (u.burstRemaining > 0) {
          u.burstTimer -= dt;
          if (u.burstTimer <= 0) {
            this.fireUnitShot(u, target, st);
            u.burstRemaining -= 1;
            u.burstTimer = st.burstDelay;
            if (st.maxAmmo > 0 && u.ammo <= 0) {
              u.burstRemaining = 0;
              u.reloading = true;
              u.podLocked = false;
              u.reloadTimer = st.reloadTime;
              u.reloadDuration = st.reloadTime;
            }
          }
        } else {
          u.attackCooldown -= dt;
          if (u.attackCooldown <= 0) {
            // Bottom Path Knife & Pistol Assassin: melee tactical knife slash when close (NO reload!)
            if (
              u.type === 'assassin_blade' &&
              st.swapRange &&
              Math.hypot(target.x - u.x, target.z - u.z) <= st.swapRange
            ) {
              u.rig.leftArmPivot.rotation.set(-1.75, 0.25, 0.35);
              this.damageEnemy(target, Math.round(u.damage * 1.45), u.ownerId, '#22d3ee', false, 'bullet', true);
              this.spawnBurstParticles(target.x, 1.3, target.z, 0x38bdf8, 5, 3.2);
              this.audio.playGunshot(false);
              u.attackCooldown = 0.38;
            } else {
              this.fireUnitShot(u, target, st);
              if (st.maxAmmo > 0 && u.ammo <= 0) {
                u.burstRemaining = 0;
                u.reloading = true;
                u.podLocked = false;
                u.reloadTimer = st.reloadTime;
                u.reloadDuration = st.reloadTime;
              } else if (st.burstCount > 1) {
                u.burstRemaining = st.burstCount - 1;
                u.burstTimer = st.burstDelay;
              }
              u.attackCooldown = st.cooldown;
            }
          }
        }
      }


    }

    // Pairwise 2D circle separation pass (separately for ground vs air planes), clamped to road curbs
    const activeCount = this.units.length;
    for (let i = 0; i < activeCount; i++) {
      const a = this.units[i];
      if (a.hp <= 0 || a.retreating || a.type === 'response_boat') continue;
      const aFly = !!UNIT_STATS[a.type].isFlying;
      const ra = a.collisionRadius ?? getUnitCollisionRadius(a.type, a.rig.isTank, !!a.rig.wheels?.length);
      for (let j = i + 1; j < activeCount; j++) {
        const b = this.units[j];
        if (b.hp <= 0 || b.retreating || b.type === 'response_boat') continue;
        if (!!UNIT_STATS[b.type].isFlying !== aFly) continue;
        const rb = b.collisionRadius ?? getUnitCollisionRadius(b.type, b.rig.isTank, !!b.rig.wheels?.length);
        const sep = computePairSeparation(a.x, a.z, ra, b.x, b.z, rb);
        if (!sep) continue;
        // Mass-weight inversely by radius so infantry never shove heavy tanks
        const invSum = 1 / (ra + rb);
        const wA = rb * invSum;
        const wB = ra * invSum;
        const blend = Math.min(1, dt * 10);
        const dxA = sep.pushX * wA * blend;
        const dzA = sep.pushZ * wA * blend;
        const dxB = -sep.pushX * wB * blend;
        const dzB = -sep.pushZ * wB * blend;

        a.x += dxA;
        a.z += dzA;
        b.x += dxB;
        b.z += dzB;

        // Clamp both units inside road curbs (±ROAD_CURB_HALF_WIDTH from centerline)
        this.builtMap.getPointAtDistanceLane(a.lane ?? 0, a.dist, _vecA, _vecB);
        const aRightX = -_vecB.z;
        const aRightZ = _vecB.x;
        const aLat = THREE.MathUtils.clamp(
          (a.x - _vecA.x) * aRightX + (a.z - _vecA.z) * aRightZ,
          -ROAD_CURB_HALF_WIDTH,
          ROAD_CURB_HALF_WIDTH
        );
        a.lateralOffset = aLat;
        a.x = _vecA.x + aRightX * aLat;
        a.z = _vecA.z + aRightZ * aLat;
        a.rig.rootPivot.position.x = a.x;
        a.rig.rootPivot.position.z = a.z;


        this.builtMap.getPointAtDistanceLane(b.lane ?? 0, b.dist, _vecA, _vecB);
        const bRightX = -_vecB.z;
        const bRightZ = _vecB.x;
        const bLat = THREE.MathUtils.clamp(
          (b.x - _vecA.x) * bRightX + (b.z - _vecA.z) * bRightZ,
          -ROAD_CURB_HALF_WIDTH,
          ROAD_CURB_HALF_WIDTH
        );
        b.lateralOffset = bLat;
        b.x = _vecA.x + bRightX * bLat;
        b.z = _vecA.z + bRightZ * bLat;
        b.rig.rootPivot.position.x = b.x;
        b.rig.rootPivot.position.z = b.z;

      }
    }
  }

  private fireUnitShot(u: UnitEntity, target: EnemyEntity, st: (typeof UNIT_STATS)[UnitType]) {
    u.recoil = 0.9;
    const useLeftArm =
      !!u.rig.leftMuzzlePoint &&
      (u.type === 'chainwalker' || u.type === 'destroyer_x') &&
      !!u.altArmFlip;
    if (u.rig.leftMuzzlePoint && (u.type === 'chainwalker' || u.type === 'destroyer_x')) {
      u.altArmFlip = !u.altArmFlip;
    }
    if (useLeftArm) {
      u.leftFlashTimer = 0.06;
      u.rig.leftMuzzlePoint!.getWorldPosition(_vecA);
    } else {
      u.flashTimer = 0.06;
      u.rig.muzzlePoint.getWorldPosition(_vecA);
    }
    if (st.maxAmmo > 0) {
      u.ammo = Math.max(0, u.ammo - 1);
    }
    if (u.type !== 'flamethrower') {
      const isHeavyUnit =
        u.type === 'quad_rocket' ||
        u.type === 'rocket_bot' ||
        u.type === 'destroyer_x' ||
        u.type === 'pmc_specialist' ||
        u.type === 'pmc_elite_specialist' ||
        u.type === 'assassin_sniper';
      this.spawnMuzzleFlashParticles(
        _vecA.x,
        _vecA.y,
        _vecA.z,
        target.x - _vecA.x,
        target.y + (target.flying ? 0 : 1.2) - _vecA.y,
        target.z - _vecA.z,
        u.type === 'assassin_sniper' ? 0xc084fc : isHeavyUnit ? 0xf97316 : 0xfef08a,
        isHeavyUnit ? 1.0 : 0.72,
        isHeavyUnit
      );
    }

    if (u.type === 'flamethrower') {
      this.audio.playFlame();
      this.damageEnemy(target, u.damage, u.ownerId, '#fb923c', true);
      if (st.burnDps && st.burnDuration) {
        target.burnDps = Math.max(target.burnDps, st.burnDps);
        target.burnTimer = Math.max(target.burnTimer, st.burnDuration);
      }
      this.spawnBurstParticles(
        (_vecA.x + target.x) * 0.5,
        1.15,
        (_vecA.z + target.z) * 0.5,
        0xff6b00,
        3,
        3.2
      );
      return;
    }

    // Dual-Weapon PMC Specialist / Elite Specialist: Rocket far, Shotgun pellet burst close
    if ((u.type === 'pmc_specialist' || u.type === 'pmc_elite_specialist') && st.swapRange) {
      const dist = Math.hypot(target.x - u.x, target.z - u.z);
      const useRocket = dist > st.swapRange;
      if (u.rig.altWeaponMesh) u.rig.altWeaponMesh.visible = useRocket;
      if (u.rig.primaryWeaponMesh) u.rig.primaryWeaponMesh.visible = !useRocket;
      if (useRocket) {
        this.audio.playRocketLaunch();
        this.spawnProjectile({
          x: _vecA.x,
          y: _vecA.y,
          z: _vecA.z,
          tx: target.x,
          ty: target.y + (target.flying ? 0 : 1.2),
          tz: target.z,
          speed: 27,
          damage: st.rocketDamage ?? 92,
          splashRadius: st.rocketSplash ?? 3.1,
          targetEnemyId: target.id,
          targetUnitId: null,
          ownerTowerId: u.ownerId,
          isEnemyShot: false,
          isRocket: true,
        });
      } else {
        this.audio.playGunshot(true);
        const pellets = st.shotgunPellets ?? 5;
        for (let i = 0; i < pellets; i++) {
          const spreadX = (Math.random() - 0.5) * 1.15;
          const spreadZ = (Math.random() - 0.5) * 1.15;
          this.spawnProjectile({
            x: _vecA.x,
            y: _vecA.y,
            z: _vecA.z,
            tx: target.x + spreadX,
            ty: target.y + (target.flying ? 0 : 1.1 + (Math.random() - 0.5) * 0.45),
            tz: target.z + spreadZ,
            speed: 46,
            damage: u.damage,
            splashRadius: 0,
            targetEnemyId: target.id,
            targetUnitId: null,
            ownerTowerId: u.ownerId,
            isEnemyShot: false,
            isRocket: false,
          });
        }
      }
      return;
    }

    if (st.damageKind === 'laser') {
      const ty = target.y + (target.flying ? 0 : 1.25);
      const isRail = u.type === 'railshot_commando';
      const isGreenLaser = u.type === 'vas_elite_jet_trooper' || u.type === 'vas_arsonist';
      const beamCol = isRail ? 0x38bdf8 : u.type === 'vas_arsonist' ? 0xa3e635 : u.type === 'vas_elite_jet_trooper' ? 0x84cc16 : 0x22d3ee;
      const textCol = isRail ? '#38bdf8' : u.type === 'vas_arsonist' ? '#a3e635' : u.type === 'vas_elite_jet_trooper' ? '#84cc16' : '#22d3ee';
      this.spawnBeam(_vecA.x, _vecA.y, _vecA.z, target.x, ty, target.z, beamCol, isRail ? 0.24 : u.type === 'vas_arsonist' ? 0.22 : 0.14);
      this.damageEnemy(target, u.damage, u.ownerId, textCol, isGreenLaser && u.type === 'vas_arsonist', isRail ? 'rail' : 'bullet');
      if (u.type === 'vas_arsonist' && st.burnDps && st.burnDuration) {
        target.burnDps = Math.max(target.burnDps, st.burnDps);
        target.burnTimer = Math.max(target.burnTimer, st.burnDuration);
        this.spawnBurstParticles((_vecA.x + target.x) * 0.5, 1.2, (_vecA.z + target.z) * 0.5, 0xa3e635, 3, 3.0);
        this.audio.playFlame();
      } else if (isRail) {
        this.audio.playRailShot();
      } else {
        this.audio.playGunshot(false);
      }
      return;
    }

    if (u.type === 'assault_droid') {
      const ty = target.y + (target.flying ? 0 : 1.2);
      this.spawnBeam(_vecA.x, _vecA.y, _vecA.z, target.x, ty, target.z, 0xf43f5e, 0.09);
    } else if (u.type === 'vas_elite_enforcer' || u.type === 'vas_deadshot' || u.type === 'vas_juggernaut') {
      const ty = target.y + (target.flying ? 0 : 1.2);
      this.spawnBeam(_vecA.x, _vecA.y, _vecA.z, target.x, ty, target.z, 0x86efac, u.type === 'vas_deadshot' ? 0.12 : 0.08);
    } else if (u.type === 'vas_jet_trooper') {
      const ty = target.y + (target.flying ? 0 : 1.2);
      this.spawnBeam(_vecA.x, _vecA.y, _vecA.z, target.x, ty, target.z, 0xe0f2fe, 0.08);
    }

    const isSmgUnit =
      u.type === 'rusher' ||
      u.type === 'gangster' ||
      u.type === 'swat_operative';
    const isSuppressedSmg =
      u.type === 'gangster' || u.type === 'swat_operative';
    const isRocket = u.type === 'quad_rocket' || u.type === 'javelin' || u.type === 'vas_javelin' || st.damageKind === 'rocket';
    if (isRocket) {
      this.audio.playRocketLaunch();
      if (u.type === 'vas_javelin') {
        // Rear backblast smoke puff behind shoulder launcher
        const yaw = u.rig.rootPivot.rotation.y;
        this.spawnBurstParticles(u.x - Math.sin(yaw) * 1.15, u.y + 1.55, u.z - Math.cos(yaw) * 1.15, 0xcbd5e1, 4, 2.8);
      }
    } else if (isSuppressedSmg) {
      this.audio.playPistolPop(true);
    } else {
      this.audio.playGunshot(false);
    }

    if (isSmgUnit) {
      let mx = _vecA.x;
      let my = _vecA.y;
      let mz = _vecA.z;
      // Dual-wield rusher alternates right KRISS Vector muzzle and left MP7A1 muzzle
      if (u.type === 'rusher' && u.ammo % 2 === 1) {
        const yaw = u.rig.rootPivot.rotation.y;
        mx -= Math.cos(yaw) * 0.52;
        mz += Math.sin(yaw) * 0.52;
      }
      const tracerColor =
        u.type === 'rusher'
          ? u.ammo % 2 === 1
            ? 0xfef08a
            : 0xfb923c
          : 0xdbeafe;
      this.spawnBeam(mx, my, mz, target.x, target.y + (target.flying ? 0 : 1.18), target.z, tracerColor, 0.08);
      this.spawnStrayRound(mx, my, mz, target, tracerColor);
    }

    this.spawnProjectile({
      x: _vecA.x,
      y: _vecA.y,
      z: _vecA.z,
      tx: target.x,
      ty: target.y + (target.flying ? 0 : 1.2),
      tz: target.z,
      speed: isRocket ? (u.type === 'javelin' ? 32 : 26) : isSmgUnit ? 52 : 44,
      damage: u.damage,
      splashRadius: isRocket ? (st.rocketSplash ?? 3.2) : 0,
      targetEnemyId: target.id,
      targetUnitId: null,
      ownerTowerId: u.ownerId,
      isEnemyShot: false,
      isRocket,
    });

    // Top Path Tier 3+ Rocket Fireteam / Tier 4+ NVG Squad / Vanguard Strike Team shoulder rockets & 40mm GL
    const owner = this.towers.find((tw) => tw.id === u.ownerId);
    const hasTier3Rockets =
      u.type === 'nvg' ||
      u.type === 'vst_ghost' ||
      u.type === 'vst_goliath_mk1' ||
      u.type === 'vst_goliath_mk2' ||
      (u.type === 'rifleman' && !!owner && owner.topTier >= 3);
    if (hasTier3Rockets && Math.random() < (st.rocketChance ?? 0.18)) {
      this.audio.playRocketLaunch();
      this.spawnProjectile({
        x: _vecA.x,
        y: _vecA.y + 0.15,
        z: _vecA.z,
        tx: target.x,
        ty: target.y + (target.flying ? 0 : 1.2),
        tz: target.z,
        speed: 30,
        damage: st.rocketDamage ?? 42,
        splashRadius: st.rocketSplash ?? 2.6,
        targetEnemyId: target.id,
        targetUnitId: null,
        ownerTowerId: u.ownerId,
        isEnemyShot: false,
        isRocket: true,
      });
    }
  }

  private updateEnemies(dt: number) {
    for (const e of this.enemies) {
      if (e.hp <= 0) continue;
      const st = ENEMY_STATS[e.type];
      e.flashTimer = Math.max(0, e.flashTimer - dt);
      e.rig.muzzleFlash.visible = e.flashTimer > 0;
      if ((e.hitFlashTimer ?? 0) > 0) {
        e.hitFlashTimer = Math.max(0, (e.hitFlashTimer ?? 0) - dt);
        if (!e.hitFlashApplied) {
          e.hitFlashApplied = true;
          e.rig.torsoPivot.traverse((obj) => {
            const m = (obj as THREE.Mesh).material;
            if (m && 'emissive' in m && m instanceof THREE.MeshStandardMaterial) {
              if (m.userData._origEmissive === undefined) m.userData._origEmissive = m.emissive.getHex();
              if (m.userData._origEmissiveInt === undefined) m.userData._origEmissiveInt = m.emissiveIntensity;
              m.emissive.setHex(0xffeedd);
              m.emissiveIntensity = 0.85;
            }
          });
        }
      } else if (e.hitFlashApplied) {
        e.hitFlashApplied = false;
        e.rig.torsoPivot.traverse((obj) => {
          const m = (obj as THREE.Mesh).material;
          if (m && 'emissive' in m && m instanceof THREE.MeshStandardMaterial) {
            if (m.userData._origEmissive !== undefined) m.emissive.setHex(m.userData._origEmissive);
            if (m.userData._origEmissiveInt !== undefined) m.emissiveIntensity = m.userData._origEmissiveInt;
          }
        });
      }
      if (e.revealedTimer > 0) e.revealedTimer = Math.max(0, e.revealedTimer - dt);
      if ((e.shredTimer ?? 0) > 0) {
        e.shredTimer = Math.max(0, (e.shredTimer ?? 0) - dt);
        if (e.shredTimer <= 0) {
          e.shredAmount = 0;
          e.shredAllResists = false;
        }
      }
      if (e.tagTimer > 0) {
        e.tagTimer = Math.max(0, e.tagTimer - dt);
        if (e.tagTimer <= 0) e.tagBonus = 0;
      }
      if (e.bountyTimer > 0) {
        e.bountyTimer = Math.max(0, e.bountyTimer - dt);
        if (e.bountyCrosshair) {
          e.bountyCrosshair.rotation.y += dt * 3.2;
          e.bountyCrosshair.visible = true;
        }
        if (e.bountyTimer <= 0) {
          e.bountyBonus = 0;
          if (e.bountyCrosshair) {
            e.rig.rootPivot.remove(e.bountyCrosshair);
            disposeObject3D(e.bountyCrosshair);
            e.bountyCrosshair = undefined;
          }
        }
      }

      // Burn DoT & fire particles
      if (e.burnTimer > 0) {
        e.burnTimer -= dt;
        e.burnTickTimer += dt;
        e.burnParticleTimer += dt;
        if (e.burnTickTimer >= 0.45) {
          e.burnTickTimer = 0;
          this.damageEnemy(e, e.burnDps * 0.45, -1, '#fb923c', true);
          if (e.hp <= 0) continue;
        }
        if (e.burnParticleTimer >= 0.14) {
          e.burnParticleTimer = 0;
          this.spawnBurstParticles(e.x, e.y + 1.2, e.z, Math.random() > 0.4 ? 0xf97316 : 0xfacc15, 1, 1.8);
        }
      }

      // Poison DoT (Viper-Choke Shotgunner) & toxic particles
      if ((e.poisonTimer ?? 0) > 0) {
        e.poisonTimer = Math.max(0, (e.poisonTimer ?? 0) - dt);
        e.poisonTickTimer = (e.poisonTickTimer ?? 0) + dt;
        e.poisonParticleTimer = (e.poisonParticleTimer ?? 0) + dt;
        if (e.poisonTickTimer >= 0.45) {
          e.poisonTickTimer = 0;
          this.damageEnemy(e, (e.poisonDps ?? 0) * 0.45, e.poisonOwnerId ?? -1, '#a3e635', true);
          if (e.hp <= 0) continue;
        }
        if (e.poisonParticleTimer >= 0.18) {
          e.poisonParticleTimer = 0;
          this.spawnBurstParticles(e.x, e.y + 1.1, e.z, 0x84cc16, 1, 1.3);
        }
      }

      if (e.stunTimer > 0) e.stunTimer = Math.max(0, e.stunTimer - dt);
      if ((e.freezeTimer ?? 0) > 0) {
        e.freezeTimer = Math.max(0, (e.freezeTimer ?? 0) - dt);
      } else if ((e.freezeProgress ?? 0) > 0) {
        e.freezeProgress = Math.max(0, (e.freezeProgress ?? 0) - dt * 0.08);
      }
      if (e.slowTimer > 0) {
        e.slowTimer = Math.max(0, e.slowTimer - dt);
        if (e.slowTimer <= 0) e.slowMult = 1.0;
      }
      if ((e.sonicSticks ?? 0) > 0 && (e.sonicStickTimer ?? 0) > 0) {
        e.sonicStickTimer = (e.sonicStickTimer ?? 0) - dt;
        if (e.sonicStickTimer <= 0) {
          this.triggerSonicBoom(e);
          if (e.hp <= 0) continue;
        }
      }

      // Movement along assigned lane path (stun or solid freeze stops non-boss)
      const lane = e.lane ?? 0;
      const laneLen =
        lane === 3 && this.builtMap.quaternaryTotalLength
          ? this.builtMap.quaternaryTotalLength
          : lane === 2 && this.builtMap.tertiaryTotalLength
          ? this.builtMap.tertiaryTotalLength
          : lane === 1 && this.builtMap.secondaryTotalLength
          ? this.builtMap.secondaryTotalLength
          : this.builtMap.totalLength;
      const speedMult = e.stunTimer > 0 || (e.freezeTimer ?? 0) > 0 ? 0 : e.slowMult;
      e.dist += e.speed * speedMult * dt;
      if (e.dist >= laneLen) {
        const absorb = Math.min(this.baseOverheal, e.baseDamage);
        this.baseOverheal -= absorb;
        const hpDmg = e.baseDamage - absorb;
        this.baseHp = Math.max(0, this.baseHp - hpDmg);
        if (!this.lowHpCommsPlayed && this.baseHp > 0 && this.baseHp / this.maxBaseHp < 0.35) {
          this.lowHpCommsPlayed = true;
          this.emitComms('low_hp', STRIKE_CALLOUTS.low_hp, 'critical');
        }
        this.addFloatingText(e.x, 3.6, e.z, `-${e.baseDamage} HQ`, '#ef4444', 1.2);
        e.skipDeathAnim = true;
        e.hp = 0;
        if (this.baseHp <= 0) {
          this.phase = 'defeat';
          this.audio.playDefeatStinger();
          this.syncMusicTrack();
          if (!this.isSandbox) this.persistProfile();
          this.emitSnapshot(true);
        }
        continue;
      }

      this.builtMap.getPointAtDistanceLane(lane, e.dist, _vecA, _vecB);
      const rightX = -_vecB.z;
      const rightZ = _vecB.x;
      e.x = _vecA.x + rightX * e.lateralOffset;
      e.z = _vecA.z + rightZ * e.lateralOffset;
      e.rig.rootPivot.position.set(e.x, 0, e.z);


      const moveYaw = Math.atan2(_vecB.x, _vecB.z);
      e.rig.rootPivot.rotation.y = lerpAngle(e.rig.rootPivot.rotation.y, moveYaw, 1 - Math.exp(-10 * dt));

      // Distinct gaits, vehicle suspension shake, aircraft pitch/banking, hit flinch & boss entrance settle (zero allocations)
      _vecC.set(e.x, e.y, e.z);
      const isDistant = this.camera.position.distanceToSquared(_vecC) > (this.effectsQuality === 'low' ? 900 : 1600);
      applyEnemyLocomotion(e, e.speed * speedMult, moveYaw, this.simTime, dt, isDistant, this.effectsQuality, !!st.isBoss);
      // Boss HP threshold (75% / 50% / 25%) overdrive phase vent glow
      const vents = e.rig.rootPivot.userData.phaseVents as THREE.Mesh[] | undefined;
      if (vents && vents.length > 0 && e.maxHp > 0) {
        const hpRatio = e.hp / e.maxHp;
        const intensity = hpRatio <= 0.25 ? 2.8 : hpRatio <= 0.5 ? 1.85 : hpRatio <= 0.75 ? 1.15 : 0.45;
        const pulse = intensity + Math.sin(this.simTime * (hpRatio <= 0.25 ? 11 : 5)) * 0.35;
        for (const v of vents) {
          const m = v.material as THREE.MeshStandardMaterial;
          if (m && 'emissiveIntensity' in m) {
            m.emissiveIntensity = pulse;
          }
        }
      }

      // EMP Drone periodic disruption pulse against nearby Ranger & Gunboat towers
      if (st.empPulse && st.empRadius && st.empCooldown && st.empStunDuration) {
        e.empCooldown -= dt;
        if (e.empCooldown <= 0) {
          let hitAny = false;
          for (const t of this.towers) {
            if (t.type === 'hideout' || t.type === 'vanguard_assault_squad') continue;
            if (Math.hypot(t.x - e.x, t.z - e.z) <= st.empRadius) {
              let dur = t.topTier >= 4 || t.bottomTier >= 4 ? st.empStunDuration * 0.65 : st.empStunDuration;
              if (t.stance === 'crouch') dur *= 1 - STANCE_MODIFIERS.crouch.stunReduction;
              t.stunTimer = Math.max(t.stunTimer, dur);
              t.stunDuration = Math.max(t.stunDuration, dur);
              this.addFloatingText(t.x, 3.6, t.z, 'EMP', '#38bdf8', 0.95);
              hitAny = true;
            }
          }
          if (hitAny) {
            this.spawnEmpWave(e.x, 0.35, e.z, st.empRadius);
            this.spawnBurstParticles(e.x, e.y - 0.3, e.z, 0x38bdf8, 8, 4.2);
            e.empCooldown = st.empCooldown;
          } else {
            e.empCooldown = 0.65;
          }
        }
      }

      // Collision damage with ground Barracks units
      if (!e.flying) {
        for (const u of this.units) {
          if (u.hp <= 0) continue;
          const dist = Math.hypot(u.x - e.x, u.z - e.z);
          if (dist < e.hitRadius + 0.62) {
            const uStats = UNIT_STATS[u.type];
            const enemyRemainingHp = e.hp;
            const unitRemainingHp = u.hp;
            if (u.type === 'hideout_interceptor' || u.type === 'hideout_super_interceptor') {
              const ramDmg = uStats.rocketDamage ?? 650;
              const reducedDmg = Math.max(1, enemyRemainingHp / (uStats.collisionResistDivisor ?? 22));
              this.damageUnit(u, reducedDmg, '#ef4444', `RAM -${Math.round(reducedDmg)}`);
              this.damageEnemy(e, ramDmg, u.ownerId, '#f97316', false, 'bullet', true);
              this.spawnBurstParticles(e.x, e.y + 0.8, e.z, 0xfbbf24, 8, 4.2);
            } else if (uStats.collisionResistDivisor) {
              const reducedDmg = Math.max(1, enemyRemainingHp / uStats.collisionResistDivisor);
              this.damageUnit(u, reducedDmg, '#38bdf8', `ARMOR -${Math.round(reducedDmg)}`);
              this.damageEnemy(e, unitRemainingHp * 0.6, u.ownerId, '#fde047');
            } else if (uStats.collisionResistance30) {
              // Exact requested rule: Shielder only takes Enemy_HP / 30 damage on collision!
              const shieldDmg = Math.max(1, enemyRemainingHp / 30);
              this.damageUnit(u, shieldDmg, '#38bdf8', `BLOCK -${Math.round(shieldDmg)}`);
              this.damageEnemy(e, unitRemainingHp * 0.85, u.ownerId, '#fde047');
            } else {
              this.damageUnit(u, enemyRemainingHp, '#ef4444');
              this.damageEnemy(e, unitRemainingHp, u.ownerId, '#fde047');
            }
            if (e.hp <= 0) break;
          }
        }
        if (e.hp <= 0) continue;
      }

      // Swamp Spitters & Bio-Leviathan bombard the Base from range unless Base Shield is upgraded!
      if (st.canShootBase && st.baseShootDamage && this.phase === 'playing') {
        e.shootCooldown -= dt;
        if (e.shootCooldown <= 0) {
          e.shootCooldown = st.baseShootCooldown ?? 4.0;
          e.shootRecoil = 1.0;
          const resist = Math.min(0.75, this.baseDefenseLevel * 0.25);
          const actualDmg = Math.max(1, Math.round(st.baseShootDamage * (1 - resist)));
          const absorb = Math.min(this.baseOverheal, actualDmg);
          this.baseOverheal -= absorb;
          this.baseHp = Math.max(0, this.baseHp - (actualDmg - absorb));
          if (!this.lowHpCommsPlayed && this.baseHp > 0 && this.baseHp / this.maxBaseHp < 0.35) {
            this.lowHpCommsPlayed = true;
            this.emitComms('low_hp', STRIKE_CALLOUTS.low_hp, 'critical');
          }
          this.spawnBeam(e.x, e.y + 2.4, e.z, 28, 3.0, -13, 0x4ade80, 0.28);
          this.addFloatingText(e.x, e.y + 4.4, e.z, `BASE -${actualDmg}`, '#4ade80', 1.0);
          this.camShake = Math.max(this.camShake, e.type === 'mire_leviathan' ? 0.36 : 0.14);
          if (this.baseHp <= 0) {
            this.phase = 'defeat';
            this.audio.playDefeatStinger();
            this.syncMusicTrack();
            this.emitSnapshot(true);
            return;
          }
        }
      }

      // Enemies shooting back at spawned units AND (in Elite/Expert/Aggressive mode) placed towers
      const isExpertAggro =
        this.difficulty === 'expert' ||
        this.difficulty === 'nightmare' ||
        !!this.getEffectiveModifiers()?.aggressiveTowers;
      const canShootTowersNow = this.isTowerDeathEnabled() && (!!st.canShootTowers || isExpertAggro);
      if (st.canShootUnits || canShootTowersNow) {
        e.shootCooldown -= dt;
        if (e.shootCooldown <= 0) {
          let targetUnit: UnitEntity | null = null;
          let bestD = st.shootRange;
          if (st.canShootUnits) {
            for (const u of this.units) {
              if (u.hp <= 0) continue;
              const d = Math.hypot(u.x - e.x, u.z - e.z);
              if (d <= bestD) {
                bestD = d;
                targetUnit = u;
              }
            }
          }
          let targetTower: TowerEntity | null = null;
          if (canShootTowersNow && (!targetUnit || Math.random() < (isExpertAggro ? 0.85 : 0.6))) {
            let bestTD = st.shootRange + (isExpertAggro ? 4.5 : 2.5);
            for (const tw of this.towers) {
              if (tw.hp <= 0) continue;
              // Cloaked Assassin (0-3+, Tier 6, OR Mastery III permanent hidden) is IMMUNE to enemy tower-targeting!
              if (
                tw.type === 'assassin' &&
                (getAssassinStats(tw.topTier, tw.bottomTier, !!tw.tier6).isCloaked ||
                  getMasteryTier(this.profile, 'assassin') >= 3)
              ) {
                continue;
              }
              // Kill Immunity towers survive enemy execution/instant-kill targeting
              if (this.isTowerKillImmune(tw)) {
                continue;
              }
              const d = Math.hypot(tw.x - e.x, tw.z - e.z);
              if (d <= bestTD) {
                bestTD = d;
                targetTower = tw;
              }
            }
          }
          if (targetTower) {
            e.shootCooldown = st.shootCooldown * (isExpertAggro ? 0.85 : 1);
            e.shootRecoil = 1.0;
            e.flashTimer = 0.08;
            e.rig.muzzlePoint.getWorldPosition(_vecC);
            const rawTowerDmg = st.towerShootDamage ?? Math.max(10, st.shootDamage);
            this.spawnProjectile({
              x: _vecC.x,
              y: _vecC.y,
              z: _vecC.z,
              tx: targetTower.x,
              ty: targetTower.y + 1.5,
              tz: targetTower.z,
              speed: 32,
              damage: Math.round(rawTowerDmg * (isExpertAggro ? 1.32 : 1)),
              splashRadius: 0,
              targetEnemyId: null,
              targetUnitId: null,
              targetTowerId: targetTower.id,
              ownerTowerId: -1,
              isEnemyShot: true,
              isRocket: e.type === 'iron_rocketeer',
            });
          } else if (targetUnit) {
            e.shootCooldown = st.shootCooldown;
            e.shootRecoil = 1.0;
            e.flashTimer = 0.08;
            e.rig.muzzlePoint.getWorldPosition(_vecC);
            this.spawnProjectile({
              x: _vecC.x,
              y: _vecC.y,
              z: _vecC.z,
              tx: targetUnit.x,
              ty: 1.2,
              tz: targetUnit.z,
              speed: 32,
              damage: st.shootDamage,
              splashRadius: 0,
              targetEnemyId: null,
              targetUnitId: targetUnit.id,
              ownerTowerId: -1,
              isEnemyShot: true,
              isRocket: false,
            });
          } else {
            e.shootCooldown = 0.25;
          }
        }
      }
    }
  }

  private updateProjectiles(dt: number) {
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const p = this.projectiles[i];
      p.life += dt;

      // Homing SAM rockets re-acquire closest live airborne/ground target if original died
      if (p.isHoming) {
        let te = p.targetEnemyId !== null ? this.enemies.find((e) => e.id === p.targetEnemyId && e.hp > 0) : undefined;
        if (!te) {
          te = this.findTarget(p.x, p.z, 18, 'closest', true, true, true) ?? undefined;
          if (te) p.targetEnemyId = te.id;
        }
        if (te) {
          p.targetX = te.x;
          p.targetY = te.y + (te.flying ? 0 : 1.15);
          p.targetZ = te.z;
        }
        p.trailTimer = (p.trailTimer ?? 0) - dt;
        if (p.trailTimer <= 0 && this.particles.length < 210) {
          p.trailTimer = 0.045;
          const puff = new THREE.Mesh(this.particleGeo, new THREE.MeshBasicMaterial({ color: 0xe2e8f0 }));
          puff.position.set(p.x, p.y, p.z);
          this.scene.add(puff);
          this.particles.push({
            mesh: puff,
            vx: (Math.random() - 0.5) * 0.4,
            vy: (Math.random() - 0.5) * 0.4,
            vz: (Math.random() - 0.5) * 0.4,
            gravity: 0,
            life: 0,
            maxLife: 0.25,
            startScale: 0.55,
            endScale: 0.08,
          });
        }
      } else if (p.targetEnemyId !== null) {
        // Mild homing toward live target
        const te = this.enemies.find((e) => e.id === p.targetEnemyId && e.hp > 0);
        if (te) {
          p.targetX = te.x;
          p.targetY = te.y + (te.flying ? 0 : 1.2);
          p.targetZ = te.z;
        }
      } else if (p.targetUnitId !== null) {
        const tu = this.units.find((u) => u.id === p.targetUnitId && u.hp > 0);
        if (tu) {
          p.targetX = tu.x;
          p.targetY = 1.2;
          p.targetZ = tu.z;
        }
      }

      const dx = p.targetX - p.x;
      const dy = p.targetY - p.y;
      const dz = p.targetZ - p.z;
      const dist = Math.hypot(dx, dy, dz);
      const step = p.speed * dt;

      if (dist <= step + 0.35 || p.life >= p.maxLife) {
        // Impact
        if (p.isEnemyShot && p.targetTowerId != null) {
          const tt = this.towers.find((tw) => tw.id === p.targetTowerId && tw.hp > 0);
          if (tt) this.damageTower(tt, p.damage);
        } else if (p.isEnemyShot && p.targetUnitId !== null) {
          const tu = this.units.find((u) => u.id === p.targetUnitId && u.hp > 0);
          if (tu) this.damageUnit(tu, p.damage);
        } else if (p.splashRadius > 0) {
          this.spawnBurstParticles(p.targetX, p.targetY, p.targetZ, p.isHoming ? 0x38bdf8 : 0xf97316, 9, 4.8);
          this.audio.playExplosion();
          for (const e of this.enemies) {
            if (e.hp <= 0) continue;
            const d = Math.hypot(e.x - p.targetX, e.z - p.targetZ);
            if (d <= p.splashRadius) {
              let dmg = p.damage;
              if (e.flying && p.flyingBonusMult) dmg *= p.flyingBonusMult;
              if (!e.flying && ENEMY_STATS[e.type].armor >= 25 && p.armorBonusMult) dmg *= p.armorBonusMult;
              dmg = applyBlastFalloff(dmg, d, e.id === p.targetEnemyId);
              this.damageEnemy(
                e,
                dmg,
                p.ownerTowerId,
                e.flying && p.flyingBonusMult ? '#7dd3fc' : '#fdba74',
                false,
                p.isRocket ? 'rocket' : 'bullet',
                (p.armorBonusMult ?? 1) > 1,
                'blast'
              );
              if (p.burnDps && p.burnDuration) {
                e.burnDps = Math.max(e.burnDps, p.burnDps);
                e.burnTimer = Math.max(e.burnTimer, p.burnDuration);
              }
            }
          }
        } else if (p.targetEnemyId !== null) {
          const te = this.enemies.find((e) => e.id === p.targetEnemyId && e.hp > 0);
          if (te) {
            let dmg = p.damage;
            if (te.flying && p.flyingBonusMult) dmg *= p.flyingBonusMult;
            if (!te.flying && ENEMY_STATS[te.type].armor >= 25 && p.armorBonusMult) dmg *= p.armorBonusMult;
            this.damageEnemy(
              te,
              dmg,
              p.ownerTowerId,
              te.flying && p.flyingBonusMult ? '#7dd3fc' : p.revealDuration ? '#7dd3fc' : '#fef08a',
              false,
              p.isRocket ? 'rocket' : 'bullet',
              p.armorPiercing
            );
            if (p.burnDps && p.burnDuration) {
              te.burnDps = Math.max(te.burnDps, p.burnDps);
              te.burnTimer = Math.max(te.burnTimer, p.burnDuration);
            }
            if (p.revealDuration && p.revealDuration > 0) {
              te.revealedTimer = Math.max(te.revealedTimer, p.revealDuration);
            }
            if (p.tagBonus && p.tagBonus > 0 && p.revealDuration) {
              te.tagBonus = Math.max(te.tagBonus, p.tagBonus);
              te.tagTimer = Math.max(te.tagTimer, p.revealDuration);
            }
          }
        }
        this.scene.remove(p.mesh);
        this.projectiles.splice(i, 1);
      } else {
        let moveX = (dx / dist) * step;
        let moveY = (dy / dist) * step;
        let moveZ = (dz / dist) * step;

        if (p.isHoming) {
          // Smooth active steering curve so lock-on missiles truly arc and pursue their target
          const targetDirX = dx / Math.max(0.01, dist);
          const targetDirY = dy / Math.max(0.01, dist);
          const targetDirZ = dz / Math.max(0.01, dist);
          const curSpeed = Math.max(0.01, Math.hypot(p.vx, p.vy, p.vz));
          const turnRate = 1 - Math.exp(-10.5 * dt);
          const nx = THREE.MathUtils.lerp(p.vx / curSpeed, targetDirX, turnRate);
          const ny = THREE.MathUtils.lerp(p.vy / curSpeed, targetDirY, turnRate);
          const nz = THREE.MathUtils.lerp(p.vz / curSpeed, targetDirZ, turnRate);
          const nLen = Math.max(0.01, Math.hypot(nx, ny, nz));
          p.vx = (nx / nLen) * p.speed;
          p.vy = (ny / nLen) * p.speed;
          p.vz = (nz / nLen) * p.speed;
          moveX = p.vx * dt;
          moveY = p.vy * dt;
          moveZ = p.vz * dt;
        } else if (p.isRocket && p.erraticAmp && p.erraticFreq) {
          // Erratic weaving & drift for unguided rockets so they curve and hit randomly around target
          const wave = Math.sin(p.life * p.erraticFreq + (p.erraticPhase ?? 0)) * p.erraticAmp;
          const vWave = Math.cos(p.life * p.erraticFreq * 0.8 + (p.erraticPhase ?? 0)) * (p.erraticAmp * 0.55);
          moveX += ((p.erraticDirX ?? 1) * wave + (p.erraticDriftX ?? 0)) * dt;
          moveZ += ((p.erraticDirZ ?? 0) * wave + (p.erraticDriftZ ?? 0)) * dt;
          moveY += vWave * dt;
        }

        const prevX = p.x;
        const prevY = p.y;
        const prevZ = p.z;
        p.x += moveX;
        p.y += moveY;
        p.z += moveZ;
        p.mesh.position.set(p.x, p.y, p.z);
        if (p.isRocket) {
          p.mesh.lookAt(p.x + (p.x - prevX), p.y + (p.y - prevY), p.z + (p.z - prevZ));
        }
      }
    }
  }

  private updateBeamsAndParticles(dt: number) {
    for (let i = this.beams.length - 1; i >= 0; i--) {
      const b = this.beams[i];
      b.life -= dt;
      if (b.life <= 0) {
        this.scene.remove(b.line);
        b.line.geometry.dispose();
        (b.line.material as THREE.Material).dispose();
        this.beams.splice(i, 1);
      } else {
        (b.line.material as THREE.LineBasicMaterial).opacity = b.life / b.maxLife;
      }
    }

    for (let i = this.empWaves.length - 1; i >= 0; i--) {
      const ew = this.empWaves[i];
      ew.life -= dt;
      if (ew.life <= 0) {
        this.scene.remove(ew.mesh);
        ew.mesh.geometry.dispose();
        (ew.mesh.material as THREE.Material).dispose();
        this.empWaves.splice(i, 1);
      } else {
        const prog = 1 - ew.life / ew.maxLife;
        ew.mesh.scale.setScalar(0.5 + prog * ew.maxRadius);
        (ew.mesh.material as THREE.MeshBasicMaterial).opacity = (1 - prog) * 0.72;
      }
    }

    this.particlePool.update(dt);
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const pt = this.particles[i];
      pt.life += dt;
      if (pt.life >= pt.maxLife) {
        this.scene.remove(pt.mesh);
        this.particles.splice(i, 1);
      } else {
        pt.vy -= (pt.gravity ?? 9.5) * dt;
        pt.mesh.position.x += pt.vx * dt;
        pt.mesh.position.y = Math.max(0.1, pt.mesh.position.y + pt.vy * dt);
        pt.mesh.position.z += pt.vz * dt;
        const t = pt.life / pt.maxLife;
        pt.mesh.scale.setScalar(THREE.MathUtils.lerp(pt.startScale, pt.endScale, t));
      }
    }

    for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
      const ft = this.floatingTexts[i];
      ft.life += dt;
      ft.y += dt * 1.45;
      if (ft.life >= ft.maxLife) {
        this.floatingTexts.splice(i, 1);
      }
    }
  }

  private cleanupDeadEntities() {
    for (let i = this.enemies.length - 1; i >= 0; i--) {
      const e = this.enemies[i];
      if (e.hp <= 0) {
        if (e.bountyCrosshair) {
          e.rig.rootPivot.remove(e.bountyCrosshair);
          disposeObject3D(e.bountyCrosshair);
          e.bountyCrosshair = undefined;
        }
        if (e.skipDeathAnim) {
          this.scene.remove(e.rig.rootPivot);
          this.releaseShadowInstance(e);
          disposeObject3D(e.rig.rootPivot);
        } else {
          const kind: DeathKind = e.rig.rotors ? 'aircraft' : e.rig.wheels ? 'vehicle' : 'soldier';
          this.releaseShadowInstance(e);
          this.deathFx.spawn(this.scene, e.rig.rootPivot, null, kind, this.effectsQuality, e.rig, e.hitFromYaw);
        }
        this.enemies.splice(i, 1);
      }
    }
    for (let i = this.units.length - 1; i >= 0; i--) {
      const u = this.units[i];
      if (u.hp <= 0) {
        const hpIdx = this.unitHitProxies.indexOf(u.hitProxy);
        if (hpIdx !== -1) this.unitHitProxies.splice(hpIdx, 1);
        if (this.hoveredUnitId === u.id) {
          this.hoveredUnitId = null;
          this.unitHoverRangeGroup.visible = false;
        }
        if (u.laserLine) {
          this.scene.remove(u.laserLine);
          u.laserLine.geometry.dispose();
          (u.laserLine.material as THREE.Material).dispose();
        }
        if (u.skipDeathAnim) {
          this.scene.remove(u.rig.rootPivot);
          this.releaseShadowInstance(u);
          disposeObject3D(u.rig.rootPivot);
        } else {
          const kind: DeathKind = u.rig.isTank || u.rig.wheels ? 'vehicle' : u.rig.rotors ? 'aircraft' : 'soldier';
          this.releaseShadowInstance(u);
          this.deathFx.spawn(this.scene, u.rig.rootPivot, null, kind, this.effectsQuality, u.rig, u.hitFromYaw);
        }
        this.units.splice(i, 1);
      }
    }
  }

  private clearEntities() {
    this.clearDetourCommanderAndPickups();
    this.deployFx.clear();
    this.roleUpgradeAnims.clear(this.scene);
    this.deathFx.clear();
    this.upgradeFx.clear();
    this.particlePool.clear();
    for (const t of this.towers) {
      this.disposeLeviathanBeams(t);
      disposeAviationRuntime(t.aviation, this.scene);
      this.scene.remove(t.group);
      disposeObject3D(t.group);
    }
    this.towers = [];
    this.towerHitProxies = [];
    this.patrolTargetingTowerId = null;

    for (const s of this.sentries) {
      this.scene.remove(s.rig.rootPivot);
      disposeObject3D(s.rig.rootPivot);
    }
    this.sentries = [];

    for (const d of this.repairDrones) {
      this.scene.remove(d.rig.rootPivot);
      disposeObject3D(d.rig.rootPivot);
      this.scene.remove(d.beamLine);
      d.beamLine.geometry.dispose();
      (d.beamLine.material as THREE.Material).dispose();
    }
    this.repairDrones = [];

    for (const c of this.thermiteCharges) {
      this.scene.remove(c.mesh);
      c.mesh.geometry.dispose();
      (c.mesh.material as THREE.Material).dispose();
    }
    this.thermiteCharges = [];

    for (const p of this.firePools) {
      this.scene.remove(p.group);
      disposeObject3D(p.group);
    }
    this.firePools = [];

    for (const run of this.jtacStrikes) {
      this.scene.remove(run.jet);
      disposeObject3D(run.jet);
    }
    this.jtacStrikes = [];

    for (const fl of this.illuminationFlares) {
      this.scene.remove(fl.group);
      disposeObject3D(fl.group);
    }
    this.illuminationFlares = [];

    for (const d of this.operatorDrones) {
      this.scene.remove(d.rig.rootPivot);
      disposeObject3D(d.rig.rootPivot);
    }
    this.operatorDrones = [];

    for (const d of this.fpvDrones) {
      this.scene.remove(d.rig.rootPivot);
      disposeObject3D(d.rig.rootPivot);
    }
    this.fpvDrones = [];

    for (const sd of this.supplyDrops) {
      this.scene.remove(sd.plane);
      disposeObject3D(sd.plane);
      this.scene.remove(sd.crate);
      disposeObject3D(sd.crate);
    }
    this.supplyDrops = [];
    this.droneTaskingTowerId = null;
    this.jtacTaskingTowerId = null;
    if (this.tabletWaypointRing) this.tabletWaypointRing.visible = false;

    for (const sh of this.mortarShells) {
      this.scene.remove(sh.mesh);
      if (!sh.isMlrs) {
        (sh.mesh.material as THREE.Material).dispose();
      }
    }
    this.mortarShells = [];

    for (const e of this.enemies) {
      this.scene.remove(e.rig.rootPivot);
      this.releaseShadowInstance(e);
      disposeObject3D(e.rig.rootPivot);
    }
    this.enemies = [];

    for (const u of this.units) {
      this.scene.remove(u.rig.rootPivot);
      this.releaseShadowInstance(u);
      disposeObject3D(u.rig.rootPivot);
      if (u.laserLine) this.scene.remove(u.laserLine);
    }
    this.units = [];
    this.unitHitProxies = [];
    this.hoveredUnitId = null;
    this.unitHoverRangeGroup.visible = false;

    for (const dw of this.droppedWeapons) {
      this.scene.remove(dw.group);
      disposeObject3D(dw.group);
    }
    this.droppedWeapons = [];

    for (const p of this.projectiles) this.scene.remove(p.mesh);
    this.projectiles = [];

    for (const fw of this.fireworks) {
      this.scene.remove(fw.mesh);
      (fw.mesh.material as THREE.Material).dispose();
    }
    this.fireworks = [];
    this.radarAuraRing.visible = false;

    for (const b of this.beams) this.scene.remove(b.line);
    this.beams = [];

    for (const ew of this.empWaves) {
      this.scene.remove(ew.mesh);
      ew.mesh.geometry.dispose();
      (ew.mesh.material as THREE.Material).dispose();
    }
    this.empWaves = [];

    for (const run of this.airstrikes) {
      this.scene.remove(run.jet);
      disposeObject3D(run.jet);
      for (const b of run.bombs) {
        if (b.mesh) {
          this.scene.remove(b.mesh);
          b.mesh.geometry.dispose();
          (b.mesh.material as THREE.Material).dispose();
        }
      }
    }
    this.airstrikes = [];

    for (const pt of this.particles) this.scene.remove(pt.mesh);
    this.particles = [];

    this.floatingTexts = [];
  }

  // --- 2D Overlay Projection (HP Bars, Reload Bars, Floating Damage Numbers) ---

  private projectToScreen(x: number, y: number, z: number): { x: number; y: number; visible: boolean } {
    _vecA.set(x, y, z).project(this.camera);
    const w = this.overlayCanvas.width;
    const h = this.overlayCanvas.height;
    return {
      x: ((_vecA.x + 1) / 2) * w,
      y: ((-_vecA.y + 1) / 2) * h,
      visible: _vecA.z >= -1 && _vecA.z <= 1,
    };
  }

  private renderOverlay() {
    const ctx = this.overlayCtx;
    const w = this.overlayCanvas.width;
    const h = this.overlayCanvas.height;
    ctx.clearRect(0, 0, w, h);

    // Reload & EMP disruption progress bars for Ranger, Recon Sniper & Gunboat
    for (const t of this.towers) {
      if (t.stunTimer > 0 && t.type !== 'hideout' && t.type !== 'vanguard_assault_squad') {
        const prog = Math.max(0, t.stunTimer / Math.max(0.1, t.stunDuration));
        const sc = this.projectToScreen(t.x, t.y + 3.25, t.z);
        if (sc.visible) {
          this.drawProgressBar(ctx, sc.x, sc.y, 46, 6, prog, '#38bdf8', 'EMP');
        }
      } else if (t.type === 'ranger' && t.reloading) {
        const st = getRangerStats(t.topTier, t.bottomTier, !!t.tier6);
        const prog = 1 - Math.max(0, t.reloadTimer / st.reloadTime);
        const sc = this.projectToScreen(t.x, t.y + 3.0, t.z);
        if (sc.visible) {
          this.drawProgressBar(ctx, sc.x, sc.y, 44, 6, prog, '#fbbf24', 'RELOAD');
        }
      } else if (t.type === 'recon_sniper' && t.reloading) {
        const st = getReconSniperStats(t.topTier, t.bottomTier, !!t.tier6);
        const prog = 1 - Math.max(0, t.reloadTimer / st.reloadTime);
        const sc = this.projectToScreen(t.x, t.y + 1.95, t.z);
        if (sc.visible) {
          this.drawProgressBar(ctx, sc.x, sc.y, 46, 6, prog, '#38bdf8', 'RELOAD');
        }
      } else if (t.type === 'engineer' && t.reloading) {
        const st = getEngineerStats(t.topTier, t.bottomTier, !!t.tier6);
        const prog = 1 - Math.max(0, t.reloadTimer / st.reloadTime);
        const sc = this.projectToScreen(t.x, t.y + 3.0, t.z);
        if (sc.visible) {
          this.drawProgressBar(ctx, sc.x, sc.y, 44, 6, prog, '#facc15', 'RELOAD');
        }
      } else if (t.type === 'mortar' && t.reloading) {
        const st = getMortarStats(t.topTier, t.bottomTier, !!t.tier6);
        const prog = 1 - Math.max(0, t.reloadTimer / st.reloadTime);
        const sc = this.projectToScreen(t.x, t.y + 3.2, t.z);
        if (sc.visible) {
          this.drawProgressBar(ctx, sc.x, sc.y, 48, 6, prog, st.isIncendiary ? '#f97316' : '#fbbf24', 'RELOAD');
        }
      } else if (t.type === 'aa_gunner' && t.reloading) {
        const st = getAAGunnerStats(t.topTier, t.bottomTier, !!t.tier6);
        const prog = 1 - Math.max(0, t.reloadTimer / st.reloadTime);
        const sc = this.projectToScreen(t.x, t.y + (st.isQuadTurret ? 3.5 : 3.0), t.z);
        if (sc.visible) {
          this.drawProgressBar(ctx, sc.x, sc.y, 46, 6, prog, st.isRadarFlak ? '#f97316' : '#38bdf8', 'RELOAD');
        }
      } else if (t.type === 'assassin' && t.reloading) {
        const st = getAssassinStats(t.topTier, t.bottomTier, !!t.tier6);
        const prog = 1 - Math.max(0, t.reloadTimer / st.reloadTime);
        const sc = this.projectToScreen(t.x, t.y + 3.1, t.z);
        if (sc.visible) {
          this.drawProgressBar(ctx, sc.x, sc.y, 46, 6, prog, st.isCloaked ? '#22d3ee' : '#c084fc', 'RELOAD');
        }
      } else if (t.type === 'supply_truck' && t.reloading) {
        const st = getSupplyTruckStats(t.topTier, t.bottomTier, !!t.tier6);
        const prog = 1 - Math.max(0, t.reloadTimer / Math.max(0.1, st.mgReloadTime));
        const sc = this.projectToScreen(t.x, t.y + 3.3, t.z);
        if (sc.visible) {
          this.drawProgressBar(ctx, sc.x, sc.y, 48, 6, prog, '#fbbf24', 'RELOAD');
        }
      } else if (t.type === 'gunboat' && t.reloading) {
        const st = getGunboatStats(t.topTier, t.bottomTier, !!t.tier6);
        const prog = 1 - Math.max(0, t.reloadTimer / st.reloadTime);
        const sc = this.projectToScreen(t.x, 2.8, t.z);
        if (sc.visible) {
          this.drawProgressBar(ctx, sc.x, sc.y, 48, 6, prog, st.isGreekFire ? '#f97316' : '#fbbf24', st.isGreekFire ? 'REFUEL' : 'RELOAD');
        }
      } else if (t.type === 'scout' && t.reloading) {
        const st = getScoutStats(t.topTier);
        const prog = 1 - Math.max(0, t.reloadTimer / Math.max(0.1, st.reloadTime));
        const sc = this.projectToScreen(t.x, t.y + 3.0, t.z);
        if (sc.visible) this.drawProgressBar(ctx, sc.x, sc.y, 44, 6, prog, '#fbbf24', 'RELOAD');
      } else if (t.type === 'marksman' && t.reloading) {
        const st = getMarksmanStats(t.topTier, 0, !!t.tier6);
        const prog = 1 - Math.max(0, t.reloadTimer / Math.max(0.1, st.reloadTime));
        const sc = this.projectToScreen(t.x, t.y + 3.1, t.z);
        if (sc.visible) this.drawProgressBar(ctx, sc.x, sc.y, 46, 6, prog, st.weaponMode === 'nuclear' ? '#a3e635' : '#38bdf8', 'RELOAD');
      } else if (t.type === 'vanguard_mech' && t.reloading) {
        const st = getVanguardMechStats(t.topTier, !!t.tier6);
        const prog = 1 - Math.max(0, t.reloadTimer / Math.max(0.1, st.reloadTime));
        const sc = this.projectToScreen(t.x, t.y + 4.4, t.z);
        if (sc.visible) this.drawProgressBar(ctx, sc.x, sc.y, 50, 6, prog, '#fbbf24', 'RELOAD');
      } else if (t.type === 'gunslinger' && t.reloading) {
        const st = getGunslingerStats(t.topTier, t.bottomTier, !!t.tier6, t.gunslingerWeapon);
        const prog = 1 - Math.max(0, t.reloadTimer / Math.max(0.1, st.reloadTime));
        const sc = this.projectToScreen(t.x, t.y + 3.0, t.z);
        if (sc.visible) this.drawProgressBar(ctx, sc.x, sc.y, 44, 6, prog, '#fb923c', 'RELOAD');
      } else if (t.type === 'sonic_soldier' && t.reloading) {
        const st = getSonicSoldierStats(t.topTier, 0);
        const prog = 1 - Math.max(0, t.reloadTimer / Math.max(0.1, st.reloadTime));
        const sc = this.projectToScreen(t.x, t.y + 3.0, t.z);
        if (sc.visible) this.drawProgressBar(ctx, sc.x, sc.y, 46, 6, prog, '#38bdf8', 'RECHARGE');
      } else if (t.type === 'hideout' && t.reloading) {
        const st = getHideoutStats(t.topTier);
        const prog = 1 - Math.max(0, t.reloadTimer / Math.max(0.1, st.reloadTime));
        const sc = this.projectToScreen(t.x, t.y + 3.1, t.z);
        if (sc.visible) this.drawProgressBar(ctx, sc.x, sc.y, 44, 6, prog, '#ef4444', 'RELOAD');
      } else if (t.type === 'harvester' && t.reloading) {
        const st = getHarvesterStats(t.topTier, 0);
        const prog = 1 - Math.max(0, t.reloadTimer / Math.max(0.1, st.reloadTime));
        const sc = this.projectToScreen(t.x, t.y + 3.5, t.z);
        if (sc.visible) this.drawProgressBar(ctx, sc.x, sc.y, 46, 6, prog, '#38bdf8', 'RECHARGE');
      } else if (t.type === 'meltdown' && t.reloading) {
        const st = getMeltdownStats(t.topTier, 0);
        const prog = 1 - Math.max(0, t.reloadTimer / Math.max(0.1, st.reloadTime));
        const sc = this.projectToScreen(t.x, t.y + 3.4, t.z);
        if (sc.visible) this.drawProgressBar(ctx, sc.x, sc.y, 48, 6, prog, '#f97316', 'RELOAD');
      } else if (t.type === 'arbalist' && t.reloading) {
        const st = getArbalistStats(t.topTier, 0);
        const prog = 1 - Math.max(0, t.reloadTimer / Math.max(0.1, st.reloadTime));
        const sc = this.projectToScreen(t.x, t.y + 3.0, t.z);
        if (sc.visible) this.drawProgressBar(ctx, sc.x, sc.y, 46, 6, prog, '#fbbf24', 'RELOAD');
      }
    }

    // Active Engineer Sentry reload bars
    for (const s of this.sentries) {
      if (s.reloading) {
        const prog = 1 - Math.max(0, s.reloadTimer / Math.max(0.1, s.reloadDuration));
        const sc = this.projectToScreen(s.x, 2.1, s.z);
        if (sc.visible) {
          this.drawProgressBar(ctx, sc.x, sc.y, 38, 5, prog, '#facc15', 'RELOAD');
        }
      }
    }

    // Spawned Unit HP & Reload bars
    for (const u of this.units) {
      if (u.hp < u.maxHp || u.reloading || u.type === 'railtrooper' || u.type === 'shielder' || u.rig.isTank) {
        const sc = this.projectToScreen(u.x, u.type === 'railtrooper' ? 3.2 : u.rig.isTank ? 2.8 : 2.65, u.z);
        if (!sc.visible) continue;
        if (u.reloading) {
          const prog = 1 - Math.max(0, u.reloadTimer / Math.max(0.1, u.reloadDuration));
          this.drawProgressBar(ctx, sc.x, sc.y - 8, 38, 5, prog, '#f59e0b', 'RELOAD');
        }
        if (u.hp < u.maxHp) {
          this.drawProgressBar(ctx, sc.x, sc.y, 30, 4, u.hp / u.maxHp, '#38bdf8');
        }
      }
    }

    // Damaged Tower HP bars (Elite/Expert/Aggressive mode)
    if (this.isTowerDeathEnabled()) {
      for (const t of this.towers) {
        if (t.hp > 0 && t.hp < t.maxHp) {
          const sc = this.projectToScreen(t.x, t.y + (t.type === 'hideout' || t.type === 'vanguard_assault_squad' ? 3.8 : 3.25), t.z);
          if (!sc.visible) continue;
          const r = t.hp / t.maxHp;
          const fill = r > 0.55 ? '#22c55e' : r > 0.28 ? '#f59e0b' : '#ef4444';
          this.drawProgressBar(ctx, sc.x, sc.y, 42, 5, r, fill);
        }
      }
    }

    // Enemy HP bars & Recon Tag / Reveal / Traitor indicators
    for (const e of this.enemies) {
      const est = ENEMY_STATS[e.type];
      const tagged = e.revealedTimer > 0 || e.tagTimer > 0 || e.bountyTimer > 0;
      const isHeavyMech = e.type === 'pmc_exomech' || e.type === 'iron_mech';
      if (e.hp < e.maxHp || est.isBoss || isHeavyMech || e.type === 'pmc_apc' || tagged || e.isTraitor) {
        const sc = this.projectToScreen(
          e.x,
          est.isBoss ? 6.6 : isHeavyMech ? 4.4 : e.flying ? 4.8 : e.type === 'pmc_apc' ? 3.2 : 2.65,
          e.z
        );
        if (!sc.visible) continue;
        if (e.hp < e.maxHp || est.isBoss || isHeavyMech || e.type === 'pmc_apc') {
          const barW = est.isBoss ? 98 : isHeavyMech || e.type === 'pmc_apc' ? 54 : 34;
          const barH = est.isBoss ? 8 : isHeavyMech || e.type === 'pmc_apc' ? 5 : 4;
          this.drawProgressBar(ctx, sc.x, sc.y, barW, barH, e.hp / e.maxHp, e.burnTimer > 0 ? '#f97316' : est.isBoss ? '#f43f5e' : '#ef4444');
        }
        if (e.isTraitor) {
          ctx.font = '700 9px "JetBrains Mono", monospace';
          ctx.textAlign = 'center';
          ctx.strokeStyle = 'rgba(0,0,0,0.85)';
          ctx.lineWidth = 2.5;
          ctx.strokeText('TRAITOR!', sc.x, sc.y - (tagged ? 20 : 10));
          ctx.fillStyle = '#fb7185';
          ctx.fillText('TRAITOR!', sc.x, sc.y - (tagged ? 20 : 10));
        }
        if (tagged) {
          ctx.font = '700 9px "JetBrains Mono", monospace';
          ctx.textAlign = 'center';
          const isBounty = e.bountyTimer > 0 && e.bountyBonus >= e.tagBonus;
          ctx.fillStyle = isBounty ? '#fbbf24' : '#38bdf8';
          const pct = Math.round(Math.max(e.tagBonus, e.bountyBonus) * 100);
          const tagLabel = isBounty ? `BOUNTY +${pct}%` : e.hidden ? `REVEALED +${pct}%` : `TAG +${pct}%`;
          ctx.fillText(tagLabel, sc.x, sc.y - 9);
        }
      }
    }

    // Floating Damage Numbers
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (const ft of this.floatingTexts) {
      const sc = this.projectToScreen(ft.x, ft.y, ft.z);
      if (!sc.visible) continue;
      const alpha = 1 - ft.life / ft.maxLife;
      ctx.globalAlpha = Math.max(0, alpha);
      ctx.font = `700 ${Math.round(13 * ft.scale)}px "JetBrains Mono", monospace`;
      ctx.strokeStyle = 'rgba(0,0,0,0.85)';
      ctx.lineWidth = 3;
      ctx.strokeText(ft.text, sc.x, sc.y);
      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, sc.x, sc.y);
    }
    ctx.globalAlpha = 1;
  }

  private drawProgressBar(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    w: number,
    h: number,
    ratio: number,
    fill: string,
    label?: string
  ) {
    const x = cx - w / 2;
    const y = cy - h / 2;
    ctx.fillStyle = 'rgba(13,17,23,0.85)';
    ctx.fillRect(x - 1, y - 1, w + 2, h + 2);
    ctx.fillStyle = fill;
    ctx.fillRect(x, y, Math.max(0, Math.min(1, ratio)) * w, h);
    if (label) {
      ctx.font = '700 9px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#fde68a';
      ctx.fillText(label, cx, y - 6);
    }
  }

  // --- Snapshot Emission ---

  private formatUnitLabel(unitType: string): string {
    const map: Record<string, string> = {
      pistoleero: 'Pistoleero',
      rifleman: 'Burst Rifleman',
      nvg: 'NVG Trooper',
      railtrooper: 'Railtrooper',
      quad_rocket: 'Quad Rocket',
      shielder: 'Riot Shielder',
      flamethrower: 'Flamethrower',
      pmc_rifleman: 'Striker',
      pmc_conscript: 'Conscript',
      pmc_elite: 'Phantom Operative',
      pmc_specialist: 'Marksman (SSG 08)',
      pmc_elite_specialist: 'Eagle 1',
      pmc_light_tank: 'Assault Ramming Truck',
      pmc_heavy_tank: 'M1A2 Abrams MBT',
      scrap_buggy: 'Fast Scrap Car',
      scrap_truck: 'Gunner Scrap Car',
      scrap_guntruck: 'Scrap Pickup Truck',
      scrap_warrig: 'Silver Armored Semi-Truck',
      strike_trooper: 'Assaulter',
      strike_turret_truck: 'Combat UGV',
      strike_mech: 'M1A2 SEPv3 Abrams',
      assault_droid: 'Droid',
      rocket_bot: 'Rocket Bot',
      railshot_commando: 'Railshot Commando',
      chainwalker: 'Chainwalker',
      destroyer_x: 'Destroyer X',
      vas_enforcer: 'Enforcer',
      vas_ranger: 'Ranger',
      vas_stryker: 'Stryker',
      vas_jet_trooper: 'Jet Trooper',
      vas_elite_enforcer: 'Elite Enforcer',
      vas_deadshot: 'Deadshot',
      vas_minigun_stryker: 'Minigun Stryker',
      vas_elite_jet_trooper: 'Elite Jet Trooper',
      vas_juggernaut: 'Juggernaut',
      vas_arsonist: 'Arsonist',
      vas_javelin: 'Javelin',
      vst_assaulter: 'Strike Assaulter',
      vst_breacher: 'Heavy Breacher',
      vst_marksman: 'Strike Marksman',
      vst_ram_truck: 'Assault Ram Truck',
      vst_abrams_mbt: 'M1A2 Abrams MBT',
      vst_goliath_mk1: 'Goliath Mk-I',
      vst_ghost: 'Ghost Squad',
      vst_murker_breacher: 'Murker Breacher',
      vst_silencer_sniper: 'Silencer Sniper',
      vst_shredder_guntruck: 'Shredder Guntruck',
      vst_sepv3_mbt: 'SEPv3 Hullbuster',
      vst_goliath_mk2: 'Goliath Mk-II',
      assassin_rifle: 'Stealth Rifle',
      assassin_sniper: 'Stealth Sniper',
      assassin_blade: 'Blade Phantom',
      prisoner: 'Crowbar Inmate',
      trained_killer: 'Elite Mercenary',
      police_officer: 'Patrol Officer',
      riot_shielder: 'Riot Shielder',
      swat_operative: 'SWAT',
      military_trooper: 'Military Trooper',
      medic_responder: 'Combat Medic',
      police_car: 'Police Car',
      ambulance: 'Ambulance',
      response_boat: 'Marine Patrol Boat',
      hideout_thug: 'Street Thug',
      hideout_gunman: 'Gang Gunman',
      hideout_enforcer: 'Mob Enforcer',
      hideout_interceptor: 'Armored Interceptor',
      hideout_vet_thug: 'Veteran Street Thug',
      hideout_syn_gunman: 'Syndicate Gunman',
      hideout_boss_enforcer: 'Boss Enforcer',
      hideout_super_interceptor: 'Supercharged Interceptor',
    };
    return map[unitType] ?? unitType.replace(/_/g, ' ');
  }

  private buildSpawnerSlots(t: TowerEntity): SpawnerSlotSnapshot[] | undefined {
    const slots: SpawnerSlotSnapshot[] = [];
    const aliveOf = (pred: (u: UnitEntity) => boolean) =>
      this.units.filter((u) => u.ownerId === t.id && u.hp > 0 && pred(u)).length;

    if (t.type === 'vanguard_assault_squad') {
      const slotDefs = getVanguardAssaultSquadSlots(t.topTier);
      const rateMult = getMasterySpawnRateMult(this.profile, 'vanguard_assault_squad');
      const timers = t.vasTimers ?? {};
      for (const slot of slotDefs) {
        const alive = aliveOf((u) => {
          if (slot.id === 'enforcer') return u.type === 'vas_enforcer' || u.type === 'vas_elite_enforcer';
          if (slot.id === 'ranger') return u.type === 'vas_ranger' || u.type === 'vas_deadshot';
          if (slot.id === 'stryker') return u.type === 'vas_stryker' || u.type === 'vas_minigun_stryker';
          if (slot.id === 'jet') return u.type === 'vas_jet_trooper' || u.type === 'vas_elite_jet_trooper';
          return u.type === slot.unitType;
        });
        slots.push({
          id: slot.id,
          label: slot.label,
          unitType: slot.unitType,
          countPerCycle: 1,
          alive,
          maxAlive: slot.maxAlive,
          timer: Math.max(0, (timers[slot.id] ?? slot.interval) / rateMult),
          interval: slot.interval / rateMult,
          status: alive >= slot.maxAlive ? 'capped' : 'spawning',
          accent: slot.accent,
          traits: slot.traits,
        });
      }
      return slots;
    }

    if (t.type === 'scrapyard') {
      const st = getScrapyardStats(t.topTier, t.bottomTier);
      const rateMult = getMasterySpawnRateMult(this.profile, 'scrapyard');
      const alive = aliveOf(() => true);
      slots.push({
        id: 'scrap_veh',
        label: this.formatUnitLabel(st.unitType),
        unitType: st.unitType,
        countPerCycle: st.batchCount,
        alive,
        maxAlive: st.maxAlive,
        timer: Math.max(0, t.spawnTimer / rateMult),
        interval: st.spawnInterval / rateMult,
        status: this.paused || this.isSubmerged ? 'paused' : alive >= st.maxAlive ? 'capped' : 'spawning',
        accent: 'amber',
      });
      return slots;
    }

    if (t.type === 'hideout') {
      const slotDefs = getHideoutSlots(t.topTier);
      const rateMult = getMasterySpawnRateMult(this.profile, 'hideout');
      const timers = t.hideoutTimers ?? {};
      for (const slot of slotDefs) {
        const alive = aliveOf((u) => {
          if (slot.id === 'thug') return u.type === 'hideout_thug' || u.type === 'hideout_vet_thug';
          if (slot.id === 'gunman') return u.type === 'hideout_gunman' || u.type === 'hideout_syn_gunman';
          return (
            u.type === 'hideout_enforcer' ||
            u.type === 'hideout_boss_enforcer' ||
            u.type === 'hideout_interceptor' ||
            u.type === 'hideout_super_interceptor'
          );
        });
        slots.push({
          id: slot.id,
          label: slot.label,
          unitType: slot.unitType,
          countPerCycle: 1,
          alive,
          maxAlive: slot.maxAlive,
          timer: Math.max(0, (timers[slot.id] ?? slot.interval) / rateMult),
          interval: slot.interval / rateMult,
          status: this.paused || this.isSubmerged ? 'paused' : alive >= slot.maxAlive ? 'capped' : 'spawning',
          accent: slot.accent,
          traits: [slot.traits],
        });
      }
      return slots;
    }

    if (t.type === 'first_responders') {
      const st = getFirstRespondersStats(t.topTier, t.bottomTier);
      const rateMult = getMasterySpawnRateMult(this.profile, 'first_responders');
      const aliveP = aliveOf((u) => u.type === 'police_officer');
      slots.push({
        id: 'fr_police',
        label: 'Police Officer',
        unitType: 'police_officer',
        countPerCycle: st.policeCount,
        alive: aliveP,
        maxAlive: st.maxPolice,
        timer: Math.max(0, t.spawnTimer / rateMult),
        interval: st.spawnInterval / rateMult,
        status: this.paused || this.isSubmerged ? 'paused' : aliveP >= st.maxPolice ? 'capped' : 'spawning',
        accent: 'sky',
      });
      if (st.riotCount > 0) {
        const aliveR = aliveOf((u) => u.type === 'riot_shielder');
        slots.push({
          id: 'fr_riot',
          label: 'Riot Shielder',
          unitType: 'riot_shielder',
          countPerCycle: st.riotCount,
          alive: aliveR,
          maxAlive: st.maxRiot,
          timer: Math.max(0, t.spawnTimer / rateMult),
          interval: st.spawnInterval / rateMult,
          status: this.paused || this.isSubmerged ? 'paused' : aliveR >= st.maxRiot ? 'capped' : 'spawning',
          accent: 'amber',
        });
      }
      if (st.swatCount > 0) {
        const aliveS = aliveOf((u) => u.type === 'swat_operative');
        slots.push({
          id: 'fr_swat',
          label: 'SWAT Operative',
          unitType: 'swat_operative',
          countPerCycle: st.swatCount,
          alive: aliveS,
          maxAlive: st.maxSwat,
          timer: Math.max(0, t.spawnTimer / rateMult),
          interval: st.spawnInterval / rateMult,
          status: this.paused || this.isSubmerged ? 'paused' : aliveS >= st.maxSwat ? 'capped' : 'spawning',
          accent: 'violet',
        });
      }
      if (st.militaryCount > 0) {
        const aliveMil = aliveOf((u) => u.type === 'military_trooper');
        slots.push({
          id: 'fr_military',
          label: 'Military Trooper',
          unitType: 'military_trooper',
          countPerCycle: st.militaryCount,
          alive: aliveMil,
          maxAlive: st.maxMilitary,
          timer: Math.max(0, t.spawnTimer / rateMult),
          interval: st.spawnInterval / rateMult,
          status: this.paused || this.isSubmerged ? 'paused' : aliveMil >= st.maxMilitary ? 'capped' : 'spawning',
          accent: 'amber',
        });
      }
      if (st.medicCount > 0) {
        const aliveM = aliveOf((u) => u.type === 'medic_responder');
        slots.push({
          id: 'fr_medic',
          label: 'Laser Medic',
          unitType: 'medic_responder',
          countPerCycle: st.medicCount,
          alive: aliveM,
          maxAlive: st.maxMedic,
          timer: Math.max(0, t.spawnTimer / rateMult),
          interval: st.spawnInterval / rateMult,
          status: this.paused || this.isSubmerged ? 'paused' : aliveM >= st.maxMedic ? 'capped' : 'spawning',
          accent: 'emerald',
        });
      }
      const mapHasWater = !!MAP_DEFINITIONS[this.mapId].hasWater || this.isSubmerged;
      if (st.hasBoat) {
        if (!this.isSubmerged) {
          const aliveCar = aliveOf((u) => u.type === 'police_car' || u.type === 'ambulance' || !!u.frResponseCar);
          slots.push({
            id: 'fr_car',
            label: st.boatHealerMode ? 'Ambulance' : 'Police Car',
            unitType: st.boatHealerMode ? 'ambulance' : 'police_car',
            countPerCycle: 1,
            alive: aliveCar,
            maxAlive: 1,
            timer: Math.max(0, (t.frBoatTimer ?? 0) / rateMult),
            interval: 18 / rateMult,
            status: this.paused ? 'paused' : aliveCar >= 1 ? 'capped' : 'spawning',
            accent: st.boatHealerMode ? 'emerald' : 'sky',
          });
        }
        if (mapHasWater) {
          const aliveBoat = aliveOf((u) => u.type === 'response_boat');
          slots.push({
            id: 'fr_boat',
            label: st.boatHealerMode ? 'Rescue Boat' : 'Patrol Boat',
            unitType: 'response_boat',
            countPerCycle: 1,
            alive: aliveBoat,
            maxAlive: 1,
            timer: Math.max(0, (t.frBoatTimer ?? 0) / rateMult),
            interval: 18 / rateMult,
            status: this.paused ? 'paused' : aliveBoat >= 1 ? 'capped' : 'spawning',
            accent: st.boatHealerMode ? 'emerald' : 'sky',
          });
        }
      }
      return slots;
    }

    if (t.type === 'strike_team') {
      const defSlots = getStrikeTeamSlots(t.topTier);
      const timers = t.vstTimers ?? {};
      for (const slot of defSlots) {
        const alive = aliveOf((u) => {
          if (slot.id === 'assaulter') return u.type === 'vst_assaulter' || u.type === 'vst_ghost';
          if (slot.id === 'breacher') return u.type === 'vst_breacher' || u.type === 'vst_murker_breacher';
          if (slot.id === 'marksman') return u.type === 'vst_marksman' || u.type === 'vst_silencer_sniper';
          if (slot.id === 'truck') return u.type === 'vst_ram_truck' || u.type === 'vst_shredder_guntruck';
          if (slot.id === 'tank') return u.type === 'vst_abrams_mbt' || u.type === 'vst_sepv3_mbt';
          if (slot.id === 'goliath') return u.type === 'vst_goliath_mk1' || u.type === 'vst_goliath_mk2';
          return u.type === slot.unitType;
        });
        slots.push({
          id: `vst_${slot.id}`,
          label: slot.label,
          unitType: slot.unitType,
          countPerCycle: 1,
          alive,
          maxAlive: slot.maxAlive,
          timer: Math.max(0, timers[slot.id] ?? slot.interval),
          interval: slot.interval,
          status: this.paused || this.isSubmerged ? 'paused' : alive >= slot.maxAlive ? 'capped' : 'spawning',
          accent: slot.accent,
        });
      }
      return slots;
    }

    if (t.type === 'assassin') {
      const st = getAssassinStats(t.topTier, t.bottomTier, !!t.tier6);
      if (st.hasRifleSpawns) {
        const aliveR = aliveOf((u) => u.type === 'assassin_rifle');
        slots.push({
          id: 'ass_rifle',
          label: 'Stealth Rifle',
          unitType: 'assassin_rifle',
          countPerCycle: 1,
          alive: aliveR,
          maxAlive: st.maxRifleAlive,
          timer: Math.max(0, t.assRifleTimer ?? 2.0),
          interval: st.rifleInterval,
          status: this.phase !== 'playing' ? 'paused' : aliveR >= st.maxRifleAlive ? 'capped' : 'spawning',
          accent: 'violet',
        });
      }
      if (st.hasSniperSpawns) {
        const aliveS = aliveOf((u) => u.type === 'assassin_sniper');
        slots.push({
          id: 'ass_sniper',
          label: 'Stealth Sniper',
          unitType: 'assassin_sniper',
          countPerCycle: 1,
          alive: aliveS,
          maxAlive: st.maxSniperAlive,
          timer: Math.max(0, t.assSniperTimer ?? 4.0),
          interval: st.sniperInterval,
          status: this.phase !== 'playing' ? 'paused' : aliveS >= st.maxSniperAlive ? 'capped' : 'spawning',
          accent: 'sky',
        });
      }
      if (st.hasBladeSpawns) {
        const aliveB = aliveOf((u) => u.type === 'assassin_blade');
        slots.push({
          id: 'ass_blade',
          label: 'Blade Phantom',
          unitType: 'assassin_blade',
          countPerCycle: 1,
          alive: aliveB,
          maxAlive: st.maxBladeAlive,
          timer: Math.max(0, t.assBladeTimer ?? 1.5),
          interval: st.bladeInterval,
          status: this.phase !== 'playing' ? 'paused' : aliveB >= st.maxBladeAlive ? 'capped' : 'spawning',
          accent: 'rose',
        });
      }
      return slots.length > 0 ? slots : undefined;
    }

    if (t.type === 'droid_station') {
      const dsSlots = getDroidStationSlots(t.topTier);
      const rateMult = getMasterySpawnRateMult(this.profile, 'droid_station');
      const timers = t.droidStationTimers ?? {};
      for (const ds of dsSlots) {
        const alive = aliveOf((u) => u.type === ds.unitType);
        slots.push({
          id: ds.id,
          label: ds.label,
          unitType: ds.unitType,
          countPerCycle: 1,
          alive,
          maxAlive: ds.maxAlive,
          timer: Math.max(0, (timers[ds.id] ?? ds.interval) / rateMult),
          interval: ds.interval / rateMult,
          status: this.paused || this.isSubmerged ? 'paused' : alive >= ds.maxAlive ? 'capped' : 'spawning',
          accent: ds.accent,
          traits: ds.traits.split(' · ').map((s) => s.trim()).filter(Boolean),
        });
      }
      return slots;
    }

    return undefined;
  }

  private buildTowerSnapshot(t: TowerEntity): TowerSnapshot {
    const cfg = TOWER_CONFIGS[t.type];
    const isTier6 = !!t.tier6;
    const t6Info = TIER6_UPGRADES[t.type];
    const tier6Unlocked = t6Info?.enabled === true
      ? true
      : t6Info?.enabled === false
      ? false
      : (this.isSandbox ? this.sandboxAllowTier6 : this.profile.unlockedTier6.includes(t.type));
    const apexLimitReached = !isTier6 && this.hasApexOfType(t.type, t.id);
    const useModTrack = hasModBay(t.type) && !(t.type === 'vanguard_mech' && (!t.activeModId || t.activeModId === 'default'));
    const maxTier = useModTrack
      ? Math.max(0, getModDef(t.type as ModBayTowerType, t.activeModId ?? 'default').levels.length - 1)
      : getMaxTowerLevel(t.type);
    const nextTier6 = null;
    const isOnePath = isOnePathTower(t.type);
    const gated = LEVEL2_BRANCH_TOWERS.has(t.type);
    const topLocked = isTier6 || (gated ? t.bottomTier > 0 : !isOnePath && t.bottomTier > 2 && t.topTier >= 2);
    const bottomLocked =
      isTier6 || isOnePath ||
      (gated ? t.bottomTier === 0 && t.topTier !== 2 : t.topTier > 2 && t.bottomTier >= 2);
    // Which cards the HUD shows: one linear card, both branches, or only the chosen one
    const branchState: 'linear' | 'choice' | 'a' | 'b' | undefined = !gated
      ? undefined
      : t.bottomTier >= 3 ? 'b' : t.topTier >= 3 ? 'a' : t.topTier >= 2 ? 'choice' : 'linear';
    const topList = useModTrack
      ? getModDef(t.type as ModBayTowerType, t.activeModId ?? 'default').upgrades
      : this.getUpgradeList(t.type, 'top');
    const bottomList = this.getUpgradeList(t.type, 'bottom');
    const costMult = this.getTowerCostMult();
    const rawNextTop = !topLocked && t.topTier < maxTier ? topList[t.topTier] : null;
    const rawNextBottom = !bottomLocked && t.bottomTier < 5 ? bottomList[branchState === 'choice' ? 2 : t.bottomTier] : null;
    const nextTop = rawNextTop ? { ...rawNextTop, cost: Math.round(rawNextTop.cost * costMult) } : null;
    const nextBottom = rawNextBottom ? { ...rawNextBottom, cost: Math.round(rawNextBottom.cost * costMult) } : null;
    const mTier = getMasteryTier(this.profile, t.type);
    const mDef = TOWER_MASTERY_DEFS[t.type];
    const apexFields = {
      maxTier,
      synergies: (TOWER_SYNERGIES[t.type] ?? []).map((syn) => ({
        label: `${TOWER_CONFIGS[syn.partner].name}: +${Math.round(syn.bonus * 100)}% ${syn.stat === 'range' ? 'range' : 'fire rate'}`,
        active: this.hasSynergyPartner(syn, t.x, t.z),
      })),
      isTier6,
      tier6Unlocked,
      apexLimitReached,
      nextTier6,
      isOnePath,
      branchState,
      masteryTier: mTier,
      masteryDmgBonusPct: getMasteryDamageBonusPct(this.profile, t.type),
      masteryRangeBonusPct: getMasteryRangeBonusPct(this.profile, t.type),
      masteryIncomeBonusPct: getMasteryIncomeBonusPct(this.profile, t.type),
      masterySpawnRateBonusPct: getMasterySpawnRateBonusPct(this.profile, t.type),
      masteryUnitHpBonusPct: getMasteryUnitHpBonusPct(this.profile, t.type),
      masteryBurstBonus: getMasteryBurstBonus(this.profile, t.type),
      masteryPassiveName: mTier >= 3 && mDef.passiveStatus === 'live' ? mDef.passiveName : undefined,
      hp: Math.ceil(Math.max(0, t.hp)),
      maxHp: t.maxHp,
      isMarksmanCaptain: t.type === 'marksman' ? !!t.isMarksmanCaptain : undefined,
      marksmanBuffed: t.type === 'marksman' ? this.getMarksmanCaptainAura(t).buffed : undefined,
      orbitalLaserReady: t.type === 'meltdown' ? (t.orbitalLaserCooldown ?? 0) <= 0 : undefined,
      orbitalLaserCooldown: t.type === 'meltdown' ? Math.max(0, t.orbitalLaserCooldown ?? 0) : undefined,
      droneSwarmReady: t.type === 'drone_operator' ? (this.isSandbox || mTier >= 3) && (t.droneSwarmCooldown ?? 0) <= 0 : undefined,
      droneSwarmCooldown: t.type === 'drone_operator' ? Math.max(0, t.droneSwarmCooldown ?? 0) : undefined,
      vtolReady: t.type === 'jtac' ? t.topTier >= 5 && !this.vtolActive && (t.vtolCooldown ?? 0) <= 0 : undefined,
      vtolCooldown: t.type === 'jtac' ? Math.max(0, t.vtolCooldown ?? 0) : undefined,
      vtolActive: t.type === 'jtac' ? this.vtolActive : undefined,
      ac130Unlocked: t.type === 'jtac' ? t.topTier >= 5 : undefined,
      ac130Ready: t.type === 'jtac' ? t.topTier >= 5 && !this.ac130Active && this.ac130Cooldown <= 0 : undefined,
      ac130Active: t.type === 'jtac' ? this.ac130Active : undefined,
      ac130Cooldown: t.type === 'jtac' ? Math.max(0, this.ac130Cooldown) : undefined,
      cobaltSwapTimer: t.type === 'cobalt_9' ? Math.max(0, t.cobaltSwapTimer ?? 0) : undefined,
      hasTeslaDome: t.type === 'engineer' ? (this.isSandbox || mTier >= 3) : undefined,
    };

    if (t.type === 'ranger') {
      const st = getRangerStats(t.topTier, t.bottomTier, isTier6);
      const aura = this.getRadarAura(t.x, t.z, t.type);
      return {
        id: t.id,
        type: t.type,
        name: cfg.name,
        topTier: t.topTier,
        bottomTier: t.bottomTier,
        totalInvested: t.totalInvested,
        sellValue: Math.floor(t.totalInvested * 0.5),
        range: st.range * aura.rangeMult,
        damage: st.damage,
        fireRate: st.fireRate,
        priority: t.priority,
        hiddenDetection: st.hiddenDetection || aura.hidden,
        flyingDetection: st.flyingDetection,
        ammo: t.ammo,
        maxAmmo: st.maxAmmo,
        reloading: t.reloading,
        reloadProgress: t.reloading ? 1 - Math.max(0, t.reloadTimer / st.reloadTime) : 1,
        spawnTimer: 0,
        spawnInterval: 0,
        railTimer: 0,
        shieldTimer: 0,
        aliveSquad: 0,
        maxSquad: 0,
        aliveRail: 0,
        maxRail: 0,
        aliveSpecial: 0,
        kills: t.kills,
        damageDealt: t.damageDealt,
        branchLabel: st.branchLabel,
        topLocked,
        bottomLocked,
        nextTop,
        nextBottom,
        ...apexFields,
      };
    }

    if (t.type === 'recon_sniper') {
      const st = getReconSniperStats(t.topTier, t.bottomTier, isTier6);
      const aura = this.getRadarAura(t.x, t.z, t.type);
      const abilityActive = (t.reconRevealActiveTimer ?? 0) > 0;
      return {
        id: t.id,
        type: t.type,
        name: cfg.name,
        topTier: t.topTier,
        bottomTier: t.bottomTier,
        totalInvested: t.totalInvested,
        sellValue: Math.floor(t.totalInvested * 0.5),
        range: st.range * aura.rangeMult,
        damage: st.damage,
        fireRate: st.fireRate,
        priority: t.priority,
        hiddenDetection: st.hiddenDetection || aura.hidden || abilityActive,
        flyingDetection: st.flyingDetection,
        ammo: t.ammo,
        maxAmmo: st.maxAmmo,
        reloading: t.reloading,
        reloadProgress: t.reloading ? 1 - Math.max(0, t.reloadTimer / st.reloadTime) : 1,
        spawnTimer: 0,
        spawnInterval: 0,
        railTimer: 0,
        shieldTimer: 0,
        aliveSquad: 0,
        maxSquad: 0,
        aliveRail: 0,
        maxRail: 0,
        aliveSpecial: 0,
        kills: t.kills,
        damageDealt: t.damageDealt,
        branchLabel: st.branchLabel,
        reconAbilityKind: st.revealAbilityKind,
        reconAbilityReady: st.revealAbilityKind !== 'none' && (t.reconRevealCooldown ?? 0) <= 0,
        reconAbilityCooldown: Math.max(0, t.reconRevealCooldown ?? 0),
        reconAbilityActiveTimer: Math.max(0, t.reconRevealActiveTimer ?? 0),
        reconAbilityDuration: st.revealAbilityDuration,
        topLocked,
        bottomLocked,
        nextTop,
        nextBottom,
        ...apexFields,
      };
    }

    if (t.type === 'vanguard_mech') {
      const st = getVanguardMechStats(t.topTier, isTier6);
      const aura = this.getRadarAura(t.x, t.z, t.type);
      const dmgMult = 1 + getMasteryDamageBonusPct(this.profile, 'vanguard_mech') / 100;
      const rangeMult = 1 + getMasteryRangeBonusPct(this.profile, 'vanguard_mech') / 100;
      return {
        id: t.id,
        type: t.type,
        name: cfg.name,
        topTier: t.topTier,
        bottomTier: t.bottomTier,
        totalInvested: t.totalInvested,
        sellValue: Math.floor(t.totalInvested * 0.5),
        range: st.range * rangeMult * aura.rangeMult,
        damage: Math.round(st.damage * dmgMult),
        fireRate: st.fireRate,
        priority: t.priority,
        hiddenDetection: st.hiddenDetection || aura.hidden,
        flyingDetection: st.flyingDetection,
        ammo: t.ammo,
        maxAmmo: st.maxAmmo,
        reloading: t.reloading,
        reloadProgress: t.reloading ? 1 - Math.max(0, t.reloadTimer / st.reloadTime) : 1,
        spawnTimer: 0,
        spawnInterval: 0,
        railTimer: 0,
        shieldTimer: 0,
        aliveSquad: 0,
        maxSquad: 0,
        aliveRail: 0,
        maxRail: 0,
        aliveSpecial: 0,
        kills: t.kills,
        damageDealt: t.damageDealt,
        branchLabel: st.branchLabel,
        topLocked,
        bottomLocked,
        mechVariant: ((t.activeModId ?? 'default') === 'titan' ? 'titan' : (t.activeModId ?? 'default') === 'rail_mech' ? 'rail_mech' : 'default'),
        mechAirlifting: this.isMechAirlifting(t.id),
        mechShieldBashReady: (t.mechShieldBashCooldown ?? 0) <= 0,
        mechShieldBashCooldown: Math.max(0, t.mechShieldBashCooldown ?? 0),
        mechPodLReady: (t.mechPodLCooldown ?? 0) <= 0,
        mechPodLCooldown: Math.max(0, t.mechPodLCooldown ?? 0),
        mechPodRReady: (t.mechPodRCooldown ?? 0) <= 0,
        mechPodRCooldown: Math.max(0, t.mechPodRCooldown ?? 0),
        mechLockingOn: (t.mechLockOnTimer ?? 0) > 0,
        nextTop,
        nextBottom,
        ...apexFields,
      };
    }

    if (t.type === 'scout') {
      const st = getScoutStats(t.topTier);
      const aura = this.getRadarAura(t.x, t.z, t.type);
      return {
        id: t.id,
        type: t.type,
        name: cfg.name,
        topTier: t.topTier,
        bottomTier: 0,
        totalInvested: t.totalInvested,
        sellValue: Math.floor(t.totalInvested * 0.5),
        range: st.range * aura.rangeMult,
        damage: st.damage,
        fireRate: st.fireRate,
        priority: t.priority,
        hiddenDetection: st.hiddenDetection || aura.hidden,
        flyingDetection: st.flyingDetection,
        ammo: t.ammo,
        maxAmmo: st.maxAmmo,
        reloading: t.reloading,
        reloadProgress: t.reloading ? 1 - Math.max(0, t.reloadTimer / st.reloadTime) : 1,
        spawnTimer: 0,
        spawnInterval: 0,
        railTimer: 0,
        shieldTimer: 0,
        aliveSquad: 0,
        maxSquad: 0,
        aliveRail: 0,
        maxRail: 0,
        aliveSpecial: 0,
        kills: t.kills,
        damageDealt: t.damageDealt,
        branchLabel: st.branchLabel,
        topLocked,
        bottomLocked,
        nextTop,
        nextBottom,
        ...apexFields,
      };
    }

    if (t.type === 'shotgunner') {
      const st = getShotgunnerStats(t.topTier, t.activeModId);
      const aura = this.getRadarAura(t.x, t.z, t.type);
      const modDef = getModDef('shotgunner', t.activeModId ?? 'default');
      return {
        id: t.id,
        type: t.type,
        name: cfg.name,
        topTier: t.topTier,
        bottomTier: 0,
        totalInvested: t.totalInvested,
        sellValue: Math.floor(t.totalInvested * 0.5),
        range: st.range * aura.rangeMult,
        damage: st.damage * st.pellets * st.burst,
        fireRate: 1 / st.cooldown,
        priority: t.priority,
        hiddenDetection: st.hidden || aura.hidden,
        flyingDetection: st.air,
        ammo: 0,
        maxAmmo: 0,
        reloading: false,
        reloadProgress: 1,
        spawnTimer: 0,
        spawnInterval: 0,
        railTimer: 0,
        shieldTimer: 0,
        aliveSquad: 0,
        maxSquad: 0,
        aliveRail: 0,
        maxRail: 0,
        aliveSpecial: 0,
        kills: t.kills,
        damageDealt: t.damageDealt,
        branchLabel: st.branchLabel,
        modLabel: modDef.id === 'default' ? undefined : modDef.name,
        topLocked,
        bottomLocked,
        nextTop,
        nextBottom,
        ...apexFields,
      };
    }

    if (t.type === 'marksman') {
      const st = getMarksmanStats(t.topTier, 0, !!t.tier6);
      const aura = this.getRadarAura(t.x, t.z, t.type);
      const dmgMult = 1 + getMasteryDamageBonusPct(this.profile, 'marksman') / 100;
      const rangeMult = 1 + getMasteryRangeBonusPct(this.profile, 'marksman') / 100;
      return {
        id: t.id,
        type: t.type,
        name: cfg.name,
        topTier: t.topTier,
        bottomTier: t.bottomTier,
        totalInvested: t.totalInvested,
        sellValue: Math.floor(t.totalInvested * 0.5),
        range: st.range * rangeMult * aura.rangeMult,
        damage: Math.round(st.damage * dmgMult),
        fireRate: st.fireRate,
        priority: t.priority,
        hiddenDetection: st.hiddenDetection || aura.hidden,
        flyingDetection: st.flyingDetection,
        ammo: t.ammo,
        maxAmmo: st.maxAmmo,
        reloading: t.reloading,
        reloadProgress: t.reloading ? 1 - Math.max(0, t.reloadTimer / st.reloadTime) : 1,
        spawnTimer: 0,
        spawnInterval: 0,
        railTimer: 0,
        shieldTimer: 0,
        aliveSquad: 0,
        maxSquad: 0,
        aliveRail: 0,
        maxRail: 0,
        aliveSpecial: 0,
        kills: t.kills,
        damageDealt: t.damageDealt,
        branchLabel: st.branchLabel,
        marksmanWeaponMode: st.weaponMode,
        topLocked,
        bottomLocked,
        nextTop,
        nextBottom,
        ...apexFields,
      };
    }

    if (t.type === 'engineer') {
      const st = getEngineerStats(t.topTier, t.bottomTier, isTier6);
      const aura = this.getRadarAura(t.x, t.z, t.type);
      const activeSentries = this.sentries.filter((s) => s.ownerId === t.id).length;
      return {
        id: t.id,
        type: t.type,
        name: cfg.name,
        topTier: t.topTier,
        bottomTier: t.bottomTier,
        totalInvested: t.totalInvested,
        sellValue: Math.floor(t.totalInvested * 0.5),
        range: st.range * aura.rangeMult,
        damage: st.damage,
        fireRate: st.fireRate,
        priority: t.priority,
        hiddenDetection: st.hiddenDetection || aura.hidden,
        flyingDetection: st.flyingDetection,
        ammo: t.ammo,
        maxAmmo: st.maxAmmo,
        reloading: t.reloading,
        reloadProgress: t.reloading ? 1 - Math.max(0, t.reloadTimer / st.reloadTime) : 1,
        spawnTimer: 0,
        spawnInterval: 0,
        railTimer: 0,
        shieldTimer: 0,
        aliveSquad: 0,
        maxSquad: 0,
        aliveRail: 0,
        maxRail: 0,
        aliveSpecial: 0,
        activeSentries,
        maxSentries: st.maxSentries,
        sentryTimer: Math.max(0, t.sentryTimer),
        thermiteTimer: Math.max(0, t.thermiteTimer),
        hasRepairDrone: st.hasRepairDrone,
        reloadAuraBonus: st.reloadAuraBonus,
        kills: t.kills,
        damageDealt: t.damageDealt,
        branchLabel: st.branchLabel,
        topLocked,
        bottomLocked,
        nextTop,
        nextBottom,
        ...apexFields,
      };
    }

    if (t.type === 'mortar') {
      const st = getMortarStats(t.topTier, t.bottomTier, isTier6);
      const aura = this.getRadarAura(t.x, t.z, t.type);
      return {
        id: t.id,
        type: t.type,
        name: cfg.name,
        topTier: t.topTier,
        bottomTier: t.bottomTier,
        totalInvested: t.totalInvested,
        sellValue: Math.floor(t.totalInvested * 0.5),
        range: st.range * aura.rangeMult,
        damage: st.damage,
        fireRate: st.isMlrs ? st.salvoCount / Math.max(1, st.reloadTime) : st.fireRate,
        priority: t.priority,
        hiddenDetection: st.hiddenDetection || aura.hidden,
        flyingDetection: st.flyingDetection,
        ammo: t.ammo,
        maxAmmo: st.maxAmmo,
        reloading: t.reloading,
        reloadProgress: t.reloading ? 1 - Math.max(0, t.reloadTimer / st.reloadTime) : 1,
        spawnTimer: 0,
        spawnInterval: 0,
        railTimer: 0,
        shieldTimer: 0,
        aliveSquad: 0,
        maxSquad: 0,
        aliveRail: 0,
        maxRail: 0,
        aliveSpecial: 0,
        kills: t.kills,
        damageDealt: t.damageDealt,
        branchLabel: st.branchLabel,
        topLocked,
        bottomLocked,
        nextTop,
        nextBottom,
        ...apexFields,
      };
    }

    if (t.type === 'aa_gunner') {
      const st = getAAGunnerStats(t.topTier, t.bottomTier, isTier6);
      const aura = this.getRadarAura(t.x, t.z, t.type);
      return {
        id: t.id,
        type: t.type,
        name: cfg.name,
        topTier: t.topTier,
        bottomTier: t.bottomTier,
        totalInvested: t.totalInvested,
        sellValue: Math.floor(t.totalInvested * 0.5),
        range: st.range * aura.rangeMult,
        damage: st.damage,
        fireRate: st.fireRate,
        priority: t.priority,
        hiddenDetection: st.hiddenDetection || aura.hidden,
        flyingDetection: st.flyingDetection,
        ammo: t.ammo,
        maxAmmo: st.maxAmmo,
        reloading: t.reloading,
        reloadProgress: t.reloading ? 1 - Math.max(0, t.reloadTimer / st.reloadTime) : 1,
        spawnTimer: 0,
        spawnInterval: 0,
        railTimer: 0,
        shieldTimer: 0,
        aliveSquad: 0,
        maxSquad: 0,
        aliveRail: 0,
        maxRail: 0,
        aliveSpecial: 0,
        radarAuraBonus: st.radarRangeBonus,
        radarAuraRadius: st.radarAuraRadius,
        aaSelfRepairsLeft: t.aaSelfRepairsLeft ?? 0,
        aaSelfRepairsMax: 3,
        kills: t.kills,
        damageDealt: t.damageDealt,
        branchLabel: st.branchLabel,
        topLocked,
        bottomLocked,
        nextTop,
        nextBottom,
        ...apexFields,
      };
    }

    if (t.type === 'gunboat') {
      const st = getGunboatStats(t.topTier, t.bottomTier, isTier6);
      const aura = this.getRadarAura(t.x, t.z, t.type);
      return {
        id: t.id,
        type: t.type,
        name: cfg.name,
        topTier: t.topTier,
        bottomTier: t.bottomTier,
        totalInvested: t.totalInvested,
        sellValue: Math.floor(t.totalInvested * 0.5),
        range: st.range * aura.rangeMult,
        damage: st.damage,
        fireRate: st.fireRate,
        priority: t.priority,
        hiddenDetection: st.hiddenDetection || getMasteryTier(this.profile, 'gunboat') >= 3 || aura.hidden,
        flyingDetection: st.flyingDetection,
        ammo: t.ammo,
        maxAmmo: st.maxAmmo,
        reloading: t.reloading,
        reloadProgress: t.reloading ? 1 - Math.max(0, t.reloadTimer / st.reloadTime) : 1,
        spawnTimer: 0,
        spawnInterval: 0,
        railTimer: 0,
        shieldTimer: 0,
        aliveSquad: 0,
        maxSquad: 0,
        aliveRail: 0,
        maxRail: 0,
        aliveSpecial: 0,
        kills: t.kills,
        damageDealt: t.damageDealt,
        branchLabel: st.branchLabel,
        topLocked,
        bottomLocked,
        nextTop,
        nextBottom,
        ...apexFields,
      };
    }

    if (t.type === 'vanguard_assault_squad') {
      const slotDefs = getVanguardAssaultSquadSlots(t.topTier);
      const rateMult = getMasterySpawnRateMult(this.profile, 'vanguard_assault_squad');
      const aliveSquad = this.units.filter((u) => u.ownerId === t.id && u.category === 'squad').length;
      const aliveSpecial = this.units.filter((u) => u.ownerId === t.id && u.category === 'special').length;
      const aliveTank = this.units.filter((u) => u.ownerId === t.id && u.category === 'tank').length;
      return {
        id: t.id,
        type: t.type,
        name: cfg.name,
        topTier: t.topTier,
        bottomTier: t.bottomTier,
        totalInvested: t.totalInvested,
        sellValue: Math.floor(t.totalInvested * 0.5),
        range: cfg.range,
        damage: 0,
        fireRate: slotDefs.length,
        priority: t.priority,
        hiddenDetection: t.topTier >= 1,
        flyingDetection: t.topTier >= 3,
        ammo: 0,
        maxAmmo: 0,
        reloading: false,
        reloadProgress: 1,
        spawnTimer: t.vasTimers?.enforcer ?? 25,
        spawnInterval: 25 / rateMult,
        railTimer: 0,
        shieldTimer: 0,
        aliveSquad,
        maxSquad: 3,
        aliveRail: 0,
        maxRail: 0,
        aliveSpecial,
        aliveTank,
        maxTank: t.topTier >= 2 ? 2 : 0,
        tankTimer: t.topTier >= 2 ? (t.vasTimers?.stryker ?? 45) : 0,
        kills: t.kills,
        damageDealt: t.damageDealt,
        branchLabel: getVanguardAssaultSquadBranchLabel(t.topTier),
        topLocked,
        bottomLocked,
        nextTop,
        nextBottom,
        spawnerSlots: this.buildSpawnerSlots(t),
        ...apexFields,
      };
    }

    if (t.type === 'gunslinger') {
      const st = getGunslingerStats(t.topTier, t.bottomTier, isTier6, t.gunslingerWeapon);
      const unlockedWeapons = getGunslingerUnlockedWeapons(t.topTier, t.bottomTier, isTier6);
      const aura = this.getRadarAura(t.x, t.z, t.type);
      return {
        id: t.id,
        type: t.type,
        name: cfg.name,
        topTier: t.topTier,
        bottomTier: t.bottomTier,
        totalInvested: t.totalInvested,
        sellValue: Math.floor(t.totalInvested * 0.5),
        range: st.range * aura.rangeMult,
        damage: st.damage,
        fireRate: st.fireRate,
        priority: t.priority,
        hiddenDetection: st.hiddenDetection || aura.hidden,
        flyingDetection: st.flyingDetection,
        ammo: t.ammo,
        maxAmmo: st.maxAmmo,
        reloading: t.reloading,
        reloadProgress: t.reloading ? 1 - Math.max(0, t.reloadTimer / st.reloadTime) : 1,
        spawnTimer: 0,
        spawnInterval: 0,
        railTimer: 0,
        shieldTimer: 0,
        aliveSquad: 0,
        maxSquad: 0,
        aliveRail: 0,
        maxRail: 0,
        aliveSpecial: 0,
        bountyCashBonus: st.bountyCash,
        bountyMarkBonus: st.markBonus,
        bountyMarkTimer: Math.max(0, t.bountyMarkTimer),
        highNoonReady: t.highNoonReady,
        gunslingerWeapon: st.activeChoice,
        gunslingerWeapons: unlockedWeapons,
        kills: t.kills,
        damageDealt: t.damageDealt,
        branchLabel: st.branchLabel,
        topLocked,
        bottomLocked,
        nextTop,
        nextBottom,
        ...apexFields,
      };
    }

    if (t.type === 'assassin') {
      const st = getAssassinStats(t.topTier, t.bottomTier, isTier6);
      const aura = this.getRadarAura(t.x, t.z, t.type);
      const reloadDur = st.reloadTime;
      return {
        id: t.id,
        type: t.type,
        name: cfg.name,
        topTier: t.topTier,
        bottomTier: t.bottomTier,
        totalInvested: t.totalInvested,
        sellValue: Math.floor(t.totalInvested * 0.5),
        range: st.range * aura.rangeMult,
        damage: Math.round(st.damage * st.stealthBonusMult),
        fireRate: st.fireRate,
        priority: t.priority,
        hiddenDetection: st.hiddenDetection || aura.hidden || getMasteryTier(this.profile, 'assassin') >= 3,
        flyingDetection: st.flyingDetection,
        ammo: t.ammo,
        maxAmmo: st.maxAmmo,
        reloading: t.reloading,
        reloadProgress: t.reloading ? 1 - Math.max(0, t.reloadTimer / Math.max(0.1, reloadDur)) : 1,
        spawnTimer: 0,
        spawnInterval: st.hasBladeSpawns ? st.bladeInterval : st.hasRifleSpawns ? st.rifleInterval : 0,
        railTimer: 0,
        shieldTimer: 0,
        aliveSquad: 0,
        maxSquad: 0,
        aliveRail: 0,
        maxRail: 0,
        aliveSpecial: 0,
        isCloaked: st.isCloaked || getMasteryTier(this.profile, 'assassin') >= 3,
        stealthBonusPct: st.stealthBonusMult > 1 ? Math.round((st.stealthBonusMult - 1) * 100) : 0,
        critChancePct: Math.round(st.critChance * 100),
        aliveAssRifle: this.units.filter((u) => u.ownerId === t.id && u.type === 'assassin_rifle' && u.hp > 0).length,
        maxAssRifle: st.maxRifleAlive,
        aliveAssSniper: this.units.filter((u) => u.ownerId === t.id && u.type === 'assassin_sniper' && u.hp > 0).length,
        maxAssSniper: st.maxSniperAlive,
        aliveAssBlade: this.units.filter((u) => u.ownerId === t.id && u.type === 'assassin_blade' && u.hp > 0).length,
        maxAssBlade: st.maxBladeAlive,
        assassinApprenticeActive: getMasteryTier(this.profile, 'assassin') >= 3,
        assassinApprenticePath: (() => {
          const { appTop, appBot } = this.getAssassinApprenticeTiers(t.topTier, t.bottomTier);
          return `${appTop}-${appBot}`;
        })(),
        assassinApprenticeDmgPct: 55,
        kills: t.kills,
        damageDealt: t.damageDealt,
        branchLabel: st.branchLabel,
        topLocked,
        bottomLocked,
        nextTop,
        nextBottom,
        spawnerSlots: this.buildSpawnerSlots(t),
        ...apexFields,
      };
    }

    if (t.type === 'supply_truck') {
      const st = getSupplyTruckStats(t.topTier, t.bottomTier, isTier6);
      return {
        id: t.id,
        type: t.type,
        name: cfg.name,
        topTier: t.topTier,
        bottomTier: t.bottomTier,
        totalInvested: t.totalInvested,
        sellValue: Math.floor(t.totalInvested * 0.5),
        range: st.range,
        damage: st.hasMg ? st.mgDamage : 0,
        fireRate: st.hasMg ? st.mgFireRate : 0,
        priority: t.priority,
        hiddenDetection: st.hiddenDetection,
        flyingDetection: st.flyingDetection,
        ammo: st.hasMg ? t.ammo : 0,
        maxAmmo: st.hasMg ? st.mgMaxAmmo : 0,
        reloading: t.reloading,
        reloadProgress: t.reloading ? 1 - Math.max(0, t.reloadTimer / Math.max(0.1, st.mgReloadTime)) : 1,
        spawnTimer: t.repairTimer ?? 0,
        spawnInterval: st.repairInterval,
        railTimer: 0,
        shieldTimer: 0,
        aliveSquad: 0,
        maxSquad: 0,
        aliveRail: 0,
        maxRail: 0,
        aliveSpecial: 0,
        reloadAuraBonus: st.reloadAuraBonus,
        fireRateAuraBonus: st.fireRateAuraBonus,
        moraleBetrayalReduction: st.moraleBetrayalReduction,
        hpAuraBonus: st.hpAuraBonus,
        dmgReductionAura: st.dmgReductionAura,
        repairPerTick: st.towerRepairAmount,
        supplyCashPerWave: st.supplyCashPerWave,
        rocketReady: st.hasRockets && (t.rocketCooldown ?? 0) <= 0,
        flareReady: st.hasFlares && (t.flareCooldown ?? 0) <= 0,
        kills: t.kills,
        damageDealt: t.damageDealt,
        branchLabel: st.branchLabel,
        topLocked,
        bottomLocked,
        nextTop,
        nextBottom,
        ...apexFields,
      };
    }

    if (t.type === 'jtac') {
      const st = getJTACStats(t.topTier, t.bottomTier, isTier6);
      const aura = this.getRadarAura(t.x, t.z, t.type);
      return {
        id: t.id,
        type: t.type,
        name: cfg.name,
        topTier: t.topTier,
        bottomTier: t.bottomTier,
        totalInvested: t.totalInvested,
        sellValue: Math.floor(t.totalInvested * 0.5),
        range: st.range * aura.rangeMult,
        damage: st.damage,
        fireRate: st.fireRate,
        priority: t.priority,
        hiddenDetection: st.hiddenDetection || aura.hidden,
        flyingDetection: st.flyingDetection,
        ammo: t.ammo,
        maxAmmo: st.maxAmmo,
        reloading: t.reloading,
        reloadProgress: t.reloading ? 1 - Math.max(0, t.reloadTimer / st.reloadTime) : 1,
        spawnTimer: 0,
        spawnInterval: 0,
        railTimer: 0,
        shieldTimer: 0,
        aliveSquad: 0,
        maxSquad: 0,
        aliveRail: 0,
        maxRail: 0,
        aliveSpecial: 0,
        strikeTimer: st.hasJetStrike ? Math.max(0, t.strikeTimer ?? 0) : undefined,
        strikeCooldown: st.hasJetStrike ? st.strikeCooldown : undefined,
        jtacWaypoint: t.jtacWaypoint ?? null,
        jtacSelectedStrike: t.jtacSelectedStrike ?? 'a10',
        jtacTaskingActive: this.jtacTaskingTowerId === t.id,
        kills: t.kills,
        damageDealt: t.damageDealt,
        branchLabel: st.branchLabel,
        topLocked,
        bottomLocked,
        nextTop,
        nextBottom,
        ...apexFields,
      };
    }

    if (t.type === 'drone_operator') {
      const st = getDroneOperatorStats(t.topTier, t.bottomTier, isTier6);
      const aura = this.getRadarAura(t.x, t.z, t.type);
      const activeDrones = this.operatorDrones.filter((d) => d.ownerId === t.id).length;
      return {
        id: t.id,
        type: t.type,
        name: cfg.name,
        topTier: t.topTier,
        bottomTier: t.bottomTier,
        totalInvested: t.totalInvested,
        sellValue: Math.floor(t.totalInvested * 0.5),
        range: st.range * aura.rangeMult,
        damage: st.damage,
        fireRate: st.fireRate,
        priority: t.priority,
        hiddenDetection: st.hiddenDetection || aura.hidden,
        flyingDetection: st.flyingDetection,
        ammo: t.ammo,
        maxAmmo: st.maxAmmo,
        reloading: t.reloading,
        reloadProgress: t.reloading ? 1 - Math.max(0, t.reloadTimer / st.reloadTime) : 1,
        spawnTimer: 0,
        spawnInterval: 0,
        railTimer: 0,
        shieldTimer: 0,
        aliveSquad: 0,
        maxSquad: 0,
        aliveRail: 0,
        maxRail: 0,
        aliveSpecial: 0,
        fpvTimer: st.fpvCount > 0 ? Math.max(0, t.fpvTimer ?? 0) : undefined,
        fpvCooldown: st.fpvCount > 0 ? st.fpvCooldown : undefined,
        activeDrones,
        droneAuraRadius: st.hiddenAuraRadius > 0 ? st.hiddenAuraRadius : undefined,
        droneTagBonusPct: st.tagBonus > 0 ? Math.round(st.tagBonus * 100) : undefined,
        gunshipActive: st.hasGunship,
        droneWaypoint: t.droneWaypoint ?? null,
        droneTaskMode: t.droneTaskMode ?? 'recon',
        droneTaskingActive: this.droneTaskingTowerId === t.id,
        kills: t.kills,
        damageDealt: t.damageDealt,
        branchLabel: st.branchLabel,
        topLocked,
        bottomLocked,
        nextTop,
        nextBottom,
        ...apexFields,
      };
    }

    if (t.type === 'cobalt_9') {
      const modId = t.activeModId ?? 'default';
      const modDef = getModDef('cobalt_9', modId);
      const row = getModLevelRow('cobalt_9', modId, t.topTier);
      const st = getCobalt9Stats(t.topTier, t.bottomTier);
      const aura = this.getRadarAura(t.x, t.z, t.type);
      const isRail = modId === 'heavy_laser_sniper' || (modId === 'default' && t.cobaltMode === 'railgun');
      return {
        id: t.id,
        type: t.type,
        name: cfg.name,
        topTier: t.topTier,
        bottomTier: t.bottomTier,
        totalInvested: t.totalInvested,
        sellValue: Math.floor(t.totalInvested * 0.5),
        range: (modId === 'default' ? st.range : row.range) * aura.rangeMult,
        damage: modId === 'default' ? (isRail ? st.railgunDamage : st.minigunDamage) : row.damage,
        fireRate: modId === 'default' ? (isRail ? st.railgunFireRate : st.minigunFireRate) : Number((1 / row.cooldown).toFixed(2)),
        priority: t.priority,
        hiddenDetection: (modId === 'default' ? st.hiddenDetection : row.hidden) || aura.hidden,
        flyingDetection: modId === 'default' ? st.flyingDetection : row.air,
        ammo: 0,
        maxAmmo: 0,
        reloading: false,
        reloadProgress: 1,
        unlimitedAmmo: true,
        spawnTimer: 0,
        spawnInterval: 0,
        railTimer: 0,
        shieldTimer: 0,
        aliveSquad: 0,
        maxSquad: 0,
        aliveRail: 0,
        maxRail: 0,
        aliveSpecial: 0,
        cobaltMode: modId === 'heavy_laser_sniper' ? 'railgun' : modId === 'rotary_minigun' ? 'minigun' : t.cobaltMode ?? 'minigun',
        submerged: this.isTowerSubmerged(t),
        kills: t.kills,
        damageDealt: t.damageDealt,
        branchLabel: modId === 'default' ? st.branchLabel : modDef.name,
        activeModId: modId,
        modLabel: modDef.shortLabel,
        topLocked,
        bottomLocked,
        nextTop,
        nextBottom: null,
        ...apexFields,
      };
    }

    if (t.type === 'starbreaker') {
      const modId = t.activeModId ?? 'default';
      const modDef = getModDef('starbreaker', modId);
      const row = getModLevelRow('starbreaker', modId, t.topTier);
      const aura = this.getRadarAura(t.x, t.z, t.type);
      return {
        id: t.id,
        type: t.type,
        name: cfg.name,
        topTier: t.topTier,
        bottomTier: t.bottomTier,
        totalInvested: t.totalInvested,
        sellValue: Math.floor(t.totalInvested * 0.5),
        range: row.range * aura.rangeMult,
        damage: row.damage,
        fireRate: Number((1 / row.cooldown).toFixed(2)),
        priority: t.priority,
        hiddenDetection: row.hidden || aura.hidden,
        flyingDetection: row.air,
        ammo: 0,
        maxAmmo: 0,
        reloading: false,
        reloadProgress: 1,
        unlimitedAmmo: true,
        spawnTimer: 0,
        spawnInterval: 0,
        railTimer: 0,
        shieldTimer: 0,
        aliveSquad: 0,
        maxSquad: 0,
        aliveRail: 0,
        maxRail: 0,
        aliveSpecial: 0,
        submerged: this.isTowerSubmerged(t),
        kills: t.kills,
        damageDealt: t.damageDealt,
        branchLabel: modDef.name,
        activeModId: modId,
        modLabel: modDef.shortLabel,
        damageType: row.damageType,
        killImmune: !!row.killImmune,
        ignoreMaxDamage: !!row.ignoreMaxDamage,
        topLocked,
        bottomLocked,
        nextTop,
        nextBottom: null,
        ...apexFields,
      };
    }

    if (t.type === 'meltdown') {
      const st = getMeltdownStats(t.topTier, 0);
      const aura = this.getRadarAura(t.x, t.z, t.type);
      return {
        ...apexFields,
        id: t.id,
        type: t.type,
        name: cfg.name,
        topTier: t.topTier,
        bottomTier: 0,
        totalInvested: t.totalInvested,
        sellValue: Math.floor(t.totalInvested * 0.5),
        range: st.range * aura.rangeMult,
        damage: st.damage,
        fireRate: st.fireRate,
        priority: t.priority,
        hiddenDetection: st.hiddenDetection || aura.hidden,
        flyingDetection: st.flyingDetection,
        ammo: t.ammo,
        maxAmmo: st.maxAmmo,
        reloading: t.reloading,
        reloadProgress: t.reloading ? 1 - Math.max(0, t.reloadTimer / Math.max(0.1, st.reloadTime)) : 1,
        spawnTimer: 0,
        spawnInterval: 0,
        railTimer: 0,
        shieldTimer: 0,
        aliveSquad: 0,
        maxSquad: 0,
        aliveRail: 0,
        maxRail: 0,
        aliveSpecial: 0,
        submerged: this.isTowerSubmerged(t),
        meltdownMaxed: t.topTier >= 5,
        meltdownNapalmReady: t.topTier >= 5 && (t.meltdownNapalmCooldown ?? 0) <= 0,
        meltdownNapalmCooldown: Math.max(0, t.meltdownNapalmCooldown ?? 0),
        kills: t.kills,
        damageDealt: t.damageDealt,
        branchLabel: st.branchLabel,
        topLocked,
        bottomLocked,
        nextTop,
        nextBottom,
      };
    }

    if (t.type === 'harvester') {
      const st = getHarvesterStats(t.topTier, 0);
      const aura = this.getRadarAura(t.x, t.z, t.type);
      return {
        ...apexFields,
        id: t.id,
        type: t.type,
        name: cfg.name,
        topTier: t.topTier,
        bottomTier: 0,
        totalInvested: t.totalInvested,
        sellValue: Math.floor(t.totalInvested * 0.5),
        range: st.range * aura.rangeMult,
        damage: st.damage,
        fireRate: st.fireRate,
        priority: t.priority,
        hiddenDetection: st.hiddenDetection || aura.hidden,
        flyingDetection: st.flyingDetection,
        ammo: t.ammo,
        maxAmmo: st.maxAmmo,
        reloading: t.reloading,
        reloadProgress: t.reloading ? 1 - Math.max(0, t.reloadTimer / Math.max(0.1, st.reloadTime)) : 1,
        spawnTimer: 0,
        spawnInterval: 0,
        railTimer: 0,
        shieldTimer: 0,
        aliveSquad: 0,
        maxSquad: 0,
        aliveRail: 0,
        maxRail: 0,
        aliveSpecial: 0,
        submerged: this.isTowerSubmerged(t),
        harvesterLinkedCount: t.harvesterLinkedCount ?? 0,
        harvesterSiphonedTypes: t.harvesterSiphonedTypes ?? [],
        harvesterWeaponCount: st.weaponCount,
        kills: t.kills,
        damageDealt: t.damageDealt,
        branchLabel: st.branchLabel,
        topLocked,
        bottomLocked,
        nextTop,
        nextBottom,
      };
    }

    if (t.type === 'hideout') {
      const st = getHideoutStats(t.topTier);
      const aura = this.getRadarAura(t.x, t.z, t.type);
      const aliveThug = this.units.filter((u) => u.ownerId === t.id && u.hp > 0 && (u.type === 'hideout_thug' || u.type === 'hideout_vet_thug')).length;
      const aliveGunman = this.units.filter((u) => u.ownerId === t.id && u.hp > 0 && (u.type === 'hideout_gunman' || u.type === 'hideout_syn_gunman')).length;
      const aliveHeavy = this.units.filter(
        (u) =>
          u.ownerId === t.id &&
          u.hp > 0 &&
          (u.type === 'hideout_enforcer' ||
            u.type === 'hideout_boss_enforcer' ||
            u.type === 'hideout_interceptor' ||
            u.type === 'hideout_super_interceptor')
      ).length;
      const rateMult = getMasterySpawnRateMult(this.profile, 'hideout');
      return {
        ...apexFields,
        id: t.id,
        type: t.type,
        name: cfg.name,
        topTier: t.topTier,
        bottomTier: 0,
        totalInvested: t.totalInvested,
        sellValue: Math.floor(t.totalInvested * 0.5),
        range: st.range * aura.rangeMult,
        damage: st.damage,
        fireRate: st.fireRate,
        priority: t.priority,
        hiddenDetection: st.hiddenDetection || aura.hidden,
        flyingDetection: st.flyingDetection,
        ammo: t.ammo,
        maxAmmo: st.maxAmmo,
        reloading: t.reloading,
        reloadProgress: t.reloading ? 1 - Math.max(0, t.reloadTimer / Math.max(0.1, st.reloadTime)) : 1,
        spawnTimer: Math.max(0, (t.hideoutTimers?.thug ?? st.slots[0].interval) / rateMult),
        spawnInterval: st.slots[0].interval / rateMult,
        railTimer: 0,
        shieldTimer: 0,
        aliveSquad: aliveThug + aliveGunman,
        maxSquad: t.topTier >= 1 ? 9 : 5,
        aliveRail: 0,
        maxRail: 0,
        aliveSpecial: aliveHeavy,
        submerged: this.isTowerSubmerged(t),
        spawnerSlots: this.buildSpawnerSlots(t),
        kills: t.kills,
        damageDealt: t.damageDealt,
        branchLabel: st.branchLabel,
        topLocked,
        bottomLocked,
        nextTop,
        nextBottom,
      };
    }

    if (t.type === 'first_responders') {
      const st = getFirstRespondersStats(t.topTier, t.bottomTier);
      const mapHasWater = !!MAP_DEFINITIONS[this.mapId].hasWater || this.isSubmerged;
      const aliveBoat = this.units.some((u) => u.ownerId === t.id && u.type === 'response_boat' && u.hp > 0);
      const aliveCar = this.units.some((u) => u.ownerId === t.id && (u.type === 'police_car' || u.type === 'ambulance' || !!u.frResponseCar) && u.hp > 0);
      return {
        id: t.id,
        type: t.type,
        name: TOWER_CONFIGS.first_responders.name,
        topTier: t.topTier,
        bottomTier: t.bottomTier,
        totalInvested: t.totalInvested,
        sellValue: Math.round(t.totalInvested * 0.5),
        range: st.range,
        damage: UNIT_STATS.police_officer.damage,
        fireRate: 1 / UNIT_STATS.police_officer.cooldown,
        priority: t.priority,
        hiddenDetection: st.hiddenDetection,
        flyingDetection: true,
        ammo: 0,
        maxAmmo: 0,
        reloading: false,
        reloadProgress: 0,
        spawnTimer: t.spawnTimer,
        spawnInterval: st.spawnInterval,
        railTimer: 0,
        shieldTimer: 0,
        aliveSquad: this.units.filter((u) => u.ownerId === t.id && u.type === 'police_officer' && u.hp > 0).length,
        maxSquad: st.maxPolice,
        aliveRail: 0,
        maxRail: 0,
        aliveSpecial: this.units.filter((u) => u.ownerId === t.id && u.category === 'special' && u.hp > 0).length,
        submerged: false,
        frBoatActive: aliveBoat,
        frCarActive: aliveCar,
        frHasWater: mapHasWater,
        frBoatHealerMode: st.boatHealerMode,
        frReviveAvailable: st.hasRevive && !t.frReviveUsed,
        frRescuedCount: t.frRescuedCount ?? 0,
        frSalvageEarned: t.frSalvageEarned ?? 0,
        spawnerSlots: this.buildSpawnerSlots(t),
        kills: t.kills,
        damageDealt: t.damageDealt,
        branchLabel: st.branchLabel,
        topLocked,
        bottomLocked,
        nextTop,
        nextBottom,
        maxTier: apexFields.maxTier,
        isOnePath: apexFields.isOnePath,
        branchState: apexFields.branchState,
      };
    }

    if (t.type === 'sonic_soldier') {
      const st = getSonicSoldierStats(t.topTier, 0);
      const aura = this.getRadarAura(t.x, t.z, t.type);
      let activeSticks = 0;
      for (const e of this.enemies) {
        if (e.hp > 0) activeSticks += e.sonicSticks ?? 0;
      }
      return {
        ...apexFields,
        id: t.id,
        type: t.type,
        name: cfg.name,
        topTier: t.topTier,
        bottomTier: 0,
        totalInvested: t.totalInvested,
        sellValue: Math.floor(t.totalInvested * 0.5),
        range: st.range * aura.rangeMult,
        damage: st.damage,
        fireRate: st.fireRate,
        priority: t.priority,
        hiddenDetection: st.hiddenDetection || aura.hidden,
        flyingDetection: st.flyingDetection,
        ammo: t.ammo,
        maxAmmo: st.maxAmmo,
        reloading: t.reloading,
        reloadProgress: t.reloading ? 1 - Math.max(0, t.reloadTimer / Math.max(0.1, st.reloadTime)) : 1,
        spawnTimer: 0,
        spawnInterval: 0,
        railTimer: 0,
        shieldTimer: 0,
        aliveSquad: 0,
        maxSquad: 0,
        aliveRail: 0,
        maxRail: 0,
        aliveSpecial: 0,
        submerged: this.isTowerSubmerged(t),
        sonicOvercharge: t.sonicOverchargeCount ?? 0,
        sonicOverchargeMax: st.overchargeShots,
        sonicActiveSticks: activeSticks,
        kills: t.kills,
        damageDealt: t.damageDealt,
        branchLabel: st.branchLabel,
        topLocked,
        bottomLocked,
        nextTop,
        nextBottom,
      };
    }

    if (t.type === 'headhunter') {
      const st = getHeadhunterStats(t.topTier, 0);
      const aura = this.getRadarAura(t.x, t.z, t.type);
      const stacks = Math.min(t.trophyStacks ?? 0, st.maxTrophyStacks);
      const bonusPct = Math.round(stacks * st.stackDamageBonus * 100);
      return {
        id: t.id,
        type: t.type,
        name: cfg.name,
        topTier: t.topTier,
        bottomTier: 0,
        totalInvested: t.totalInvested,
        sellValue: Math.floor(t.totalInvested * 0.5),
        range: st.range * aura.rangeMult,
        damage: Math.round(st.damage * (1 + stacks * st.stackDamageBonus)),
        fireRate: st.fireRate,
        priority: t.priority,
        hiddenDetection: st.hiddenDetection || aura.hidden,
        flyingDetection: st.flyingDetection,
        ammo: 0,
        maxAmmo: 0,
        reloading: false,
        reloadProgress: 1,
        isMelee: true,
        spawnTimer: 0,
        spawnInterval: 0,
        railTimer: 0,
        shieldTimer: 0,
        aliveSquad: 0,
        maxSquad: 0,
        aliveRail: 0,
        maxRail: 0,
        aliveSpecial: 0,
        submerged: this.isTowerSubmerged(t),
        trophyStacks: stacks,
        trophyMaxStacks: st.maxTrophyStacks,
        trophyDamageBonusPct: bonusPct,
        shredPercent: Math.round(st.shredFraction * 100),
        stripsAllResists: st.stripAllResists,
        killImmune: st.killImmune,
        headhunterCritCount: t.headhunterCritCount ?? 0,
        headhunterSlowPercent: Math.round(st.slowFraction * 100),
        headhunterSlowAura: st.slowAuraAffectsBoss,
        kills: t.kills,
        damageDealt: t.damageDealt,
        branchLabel: st.branchLabel,
        topLocked,
        bottomLocked: true,
        nextTop,
        nextBottom: null,
        maxTier: apexFields.maxTier,
        isOnePath: true,
        isTier6: false,
        tier6Unlocked: false,
        apexLimitReached: false,
        nextTier6: null,
      };
    }

    if (t.type === 'leviathan') {
      const st = getLeviathanStats(t.topTier, t.bottomTier);
      const aura = this.getRadarAura(t.x, t.z, t.type);
      const rawMode = t.leviathanMode ?? 'pressure_shards';
      const mode: 'pressure_shards' | 'freezing_beam' | 'thermal_rupture' =
        rawMode === 'thermal_rupture' && !st.thermalUnlocked
          ? 'pressure_shards'
          : rawMode === 'freezing_beam' && !st.freezingUnlocked
          ? 'pressure_shards'
          : rawMode;
      const tidalActive = (t.tidalJudgementTimer ?? 0) > 0;
      const dispDmg =
        tidalActive || (st.shardsUnlocked && mode === 'pressure_shards')
          ? st.shardsDamage
          : st.damage;
      return {
        ...apexFields,
        id: t.id,
        type: t.type,
        name: cfg.name,
        topTier: t.topTier,
        bottomTier: t.bottomTier,
        totalInvested: t.totalInvested,
        sellValue: Math.floor(t.totalInvested * 0.5),
        range: st.range * aura.rangeMult,
        damage: dispDmg,
        fireRate: st.fireRate,
        damageType: 'water',
        priority: t.priority,
        hiddenDetection: st.hiddenDetection || aura.hidden,
        flyingDetection: st.flyingDetection,
        ammo: 0,
        maxAmmo: 0,
        reloading: false,
        reloadProgress: 1,
        spawnTimer: 0,
        spawnInterval: 0,
        railTimer: 0,
        shieldTimer: 0,
        aliveSquad: 0,
        maxSquad: 0,
        aliveRail: 0,
        maxRail: 0,
        aliveSpecial: 0,
        submerged: this.isTowerSubmerged(t),
        leviathanMode: mode,
        leviathanSecondaryMode: t.leviathanSecondaryMode ?? 'freezing_beam',
        leviathanSplitTarget: t.leviathanSplitTarget !== false,
        leviathanFreezePct: Math.round(st.freezeSlowFraction * 100),
        leviathanShardsUnlocked: st.shardsUnlocked,
        leviathanThermalUnlocked: st.thermalUnlocked,
        tidalJudgementUnlocked: st.tidalJudgementUnlocked,
        tidalJudgementActive: tidalActive,
        tidalJudgementTimer: Math.max(0, t.tidalJudgementTimer ?? 0),
        tidalJudgementCooldown: Math.max(0, t.tidalJudgementCooldown ?? 0),
        tidalJudgementReady: st.tidalJudgementUnlocked && !tidalActive && (t.tidalJudgementCooldown ?? 0) <= 0,
        kills: t.kills,
        damageDealt: t.damageDealt,
        branchLabel: st.branchLabel,
        topLocked,
        bottomLocked,
        nextTop,
        nextBottom,
        isOnePath: true,
        isTier6: false,
        tier6Unlocked: false,
        apexLimitReached: false,
        nextTier6: null,
      };
    }

    if (t.type === 'scrapyard') {
      const st = getScrapyardStats(t.topTier, t.bottomTier);
      const alive = this.units.filter((u) => u.ownerId === t.id).length;
      return {
        id: t.id,
        type: t.type,
        name: cfg.name,
        topTier: t.topTier,
        bottomTier: t.bottomTier,
        totalInvested: t.totalInvested,
        sellValue: Math.floor(t.totalInvested * 0.5),
        range: cfg.range,
        damage: UNIT_STATS[st.unitType].damage,
        fireRate: 0,
        priority: t.priority,
        hiddenDetection: st.hiddenDetection,
        flyingDetection: true,
        ammo: 0,
        maxAmmo: 0,
        reloading: false,
        reloadProgress: 1,
        spawnTimer: Math.max(0, t.spawnTimer),
        spawnInterval: st.spawnInterval,
        railTimer: 0,
        shieldTimer: 0,
        aliveSquad: alive,
        maxSquad: st.maxAlive,
        aliveRail: 0,
        maxRail: 0,
        aliveSpecial: 0,
        submerged: this.isTowerSubmerged(t),
        kills: t.kills,
        damageDealt: t.damageDealt,
        branchLabel: st.branchLabel,
        topLocked,
        bottomLocked,
        nextTop,
        nextBottom,
        maxTier: apexFields.maxTier,
        isOnePath: true,
        isTier6: false,
        tier6Unlocked: false,
        apexLimitReached: false,
        nextTier6: null,
        masteryTier: mTier,
        masteryDmgBonusPct: getMasteryDamageBonusPct(this.profile, t.type),
        masteryRangeBonusPct: getMasteryRangeBonusPct(this.profile, t.type),
        masterySpawnRateBonusPct: getMasterySpawnRateBonusPct(this.profile, t.type),
        masteryPassiveName: mTier >= 3 && mDef.passiveStatus === 'live' ? mDef.passiveName : undefined,
        spawnerSlots: this.buildSpawnerSlots(t),
      };
    }

    if (t.type === 'strike_team') {
      const st = getStrikeTeamStats(t.topTier, t.bottomTier);
      const aliveSquad = this.units.filter((u) => u.ownerId === t.id && (u.type === 'vst_assaulter' || u.type === 'vst_ghost')).length;
      const aliveTruck = this.units.filter((u) => u.ownerId === t.id && (u.type === 'vst_ram_truck' || u.type === 'vst_shredder_guntruck')).length;
      const aliveTank = this.units.filter((u) => u.ownerId === t.id && (u.type === 'vst_abrams_mbt' || u.type === 'vst_sepv3_mbt')).length;
      const aliveMech = this.units.filter((u) => u.ownerId === t.id && (u.type === 'vst_goliath_mk1' || u.type === 'vst_goliath_mk2')).length;
      return {
        id: t.id,
        type: t.type,
        name: cfg.name,
        topTier: t.topTier,
        bottomTier: t.bottomTier,
        totalInvested: t.totalInvested,
        sellValue: Math.floor(t.totalInvested * 0.5),
        range: cfg.range,
        damage: 0,
        fireRate: 0,
        priority: t.priority,
        hiddenDetection: st.hiddenDetection,
        flyingDetection: st.flyingDetection,
        ammo: 0,
        maxAmmo: 0,
        reloading: false,
        reloadProgress: 1,
        spawnTimer: Math.max(0, t.vstTimers?.assaulter ?? st.spawnInterval),
        spawnInterval: st.spawnInterval,
        railTimer: st.hasTruck ? Math.max(0, t.vstTimers?.truck ?? st.truckInterval) : 0,
        tankTimer: st.hasTank ? Math.max(0, t.vstTimers?.tank ?? st.tankInterval) : 0,
        shieldTimer: st.hasMech ? Math.max(0, t.vstTimers?.goliath ?? st.mechInterval) : 0,
        aliveSquad,
        maxSquad: st.maxSquadAlive,
        aliveRail: aliveTruck,
        maxRail: st.hasTruck ? st.maxTruckAlive : 0,
        aliveTank,
        maxTank: st.hasTank ? st.maxTankAlive : 0,
        aliveSpecial: aliveMech,
        submerged: this.isTowerSubmerged(t),
        kills: t.kills,
        damageDealt: t.damageDealt,
        branchLabel: st.branchLabel,
        topLocked,
        bottomLocked,
        nextTop,
        nextBottom,
        maxTier: apexFields.maxTier,
        isOnePath: true,
        isTier6: false,
        tier6Unlocked: false,
        apexLimitReached: false,
        nextTier6: null,
        masteryTier: mTier,
        masteryDmgBonusPct: getMasteryDamageBonusPct(this.profile, t.type),
        masteryRangeBonusPct: getMasteryRangeBonusPct(this.profile, t.type),
        masteryPassiveName: mTier >= 3 ? 'AC-130 Gunship' : undefined,
        ac130Unlocked: false,
        ac130Ready: false,
        ac130Active: false,
        ac130Cooldown: 0,
        spawnerSlots: this.buildSpawnerSlots(t),
      };
    }

    if (t.type === 'void_miner') {
      const st = getVoidMinerStats(t.topTier, 0);
      const aura = this.getRadarAura(t.x, t.z, t.type);
      const ess = Math.round(t.voidEssence ?? 0);
      return {
        id: t.id,
        type: t.type,
        name: cfg.name,
        topTier: t.topTier,
        bottomTier: 0,
        totalInvested: t.totalInvested,
        sellValue: Math.floor(t.totalInvested * 0.5),
        range: st.range * aura.rangeMult,
        damage: st.damage,
        fireRate: st.fireRate,
        priority: t.priority,
        hiddenDetection: st.hiddenDetection || aura.hidden,
        flyingDetection: false,
        ammo: 0,
        maxAmmo: 0,
        reloading: false,
        reloadProgress: 1,
        spawnTimer: 0,
        spawnInterval: 0,
        railTimer: 0,
        shieldTimer: 0,
        aliveSquad: 0,
        maxSquad: 0,
        aliveRail: 0,
        maxRail: 0,
        aliveSpecial: 0,
        submerged: this.isTowerSubmerged(t),
        voidEssence: ess,
        voidRoundHeal: st.healPerRound,
        voidRoundCash: Math.round(st.cashPerRound * getMasteryIncomeMult(this.profile, 'void_miner')),
        voidOverhealPerWave: st.healPerRound,
        voidBaseHpAdded: t.voidBaseHpAdded ?? 0,
        voidMinerDormant: false,
        ignoreMaxDamage: st.ignoreMaxDamage,
        killImmune: st.killImmune,
        damageType: 'collision',
        isMelee: true,
        kills: t.kills,
        damageDealt: t.damageDealt,
        branchLabel: st.branchLabel,
        topLocked,
        bottomLocked,
        nextTop,
        nextBottom,
        ...apexFields,
        isOnePath: true,
        isTier6: false,
        tier6Unlocked: false,
        apexLimitReached: false,
        nextTier6: null,
      };
    }

    if (t.type === 'arbalist') {
      const st = getArbalistStats(t.topTier, 0);
      const aura = this.getRadarAura(t.x, t.z, t.type);
      const burstBonus = getMasteryBurstBonus(this.profile, 'arbalist');
      let totalEmbedded = 0;
      for (const e of this.enemies) {
        if (e.hp > 0) totalEmbedded += e.embeddedBolts ?? 0;
      }
      return {
        id: t.id,
        type: t.type,
        name: cfg.name,
        topTier: t.topTier,
        bottomTier: 0,
        totalInvested: t.totalInvested,
        sellValue: Math.floor(t.totalInvested * 0.5),
        range: st.range * aura.rangeMult,
        damage: st.damage,
        fireRate: st.fireRate,
        priority: t.priority,
        hiddenDetection: st.hiddenDetection || aura.hidden,
        flyingDetection: st.flyingDetection,
        ammo: t.ammo,
        maxAmmo: st.maxAmmo,
        reloading: t.reloading,
        reloadProgress: t.reloading ? 1 - Math.max(0, t.reloadTimer / Math.max(0.1, st.reloadTime)) : 1,
        spawnTimer: 0,
        spawnInterval: 0,
        railTimer: 0,
        shieldTimer: 0,
        aliveSquad: 0,
        maxSquad: 0,
        aliveRail: 0,
        maxRail: 0,
        aliveSpecial: 0,
        submerged: this.isTowerSubmerged(t),
        arbalistEmbeddedCount: totalEmbedded,
        arbalistBoltDamage: st.boltExplosionDamage,
        arbalistBoltsPerShot: st.boltsPerShot + burstBonus,
        kills: t.kills,
        damageDealt: t.damageDealt,
        branchLabel: st.branchLabel,
        topLocked,
        bottomLocked,
        nextTop,
        nextBottom,
        ...apexFields,
        isOnePath: true,
        isTier6: false,
        tier6Unlocked: false,
        apexLimitReached: false,
        nextTier6: null,
      };
    }

    if (t.type === 'droid_station') {
      const dsSlots = getDroidStationSlots(t.topTier);
      return {
        id: t.id,
        type: t.type,
        name: cfg.name,
        topTier: t.topTier,
        bottomTier: t.bottomTier,
        totalInvested: t.totalInvested,
        sellValue: Math.floor(t.totalInvested * 0.5),
        range: cfg.range,
        damage: 0,
        fireRate: dsSlots.length,
        priority: t.priority,
        hiddenDetection: true,
        flyingDetection: t.topTier >= 1,
        ammo: 0,
        maxAmmo: 0,
        reloading: false,
        reloadProgress: 1,
        spawnTimer: 0,
        spawnInterval: dsSlots[0].interval,
        railTimer: 0,
        shieldTimer: 0,
        aliveSquad: this.units.filter((u) => u.ownerId === t.id && u.hp > 0).length,
        maxSquad: dsSlots.reduce((acc, s) => acc + s.maxAlive, 0),
        aliveRail: 0,
        maxRail: 0,
        aliveSpecial: 0,
        kills: t.kills,
        damageDealt: t.damageDealt,
        branchLabel: `L${t.topTier + 1} · ${dsSlots.map((s) => s.label).join(' / ')}`,
        topLocked,
        bottomLocked,
        nextTop,
        nextBottom,
        spawnerSlots: this.buildSpawnerSlots(t),
        ...apexFields,
      };
    }

    if (isAviationTowerType(t.type) && t.aviation) {
      const av = toAviationSnapshot(t.aviation, t.topTier);
      const isHeli = t.type === 'helicopter_base';
      const hSpec = isHeli ? getHeliLevelSpec(t.topTier, t.aviation.slot2Nation) : null;
      const heliList = isHeli ? getHeliUpgradeList(t.aviation.slot2Nation) : null;
      const effNextTop =
        isHeli && heliList
          ? heliList[t.topTier]
            ? {
                ...heliList[t.topTier],
                cost: Math.round(heliList[t.topTier].cost * this.getTowerCostMult()),
              }
            : null
          : nextTop;
      return {
        id: t.id,
        type: t.type,
        name: cfg.name,
        topTier: t.topTier,
        bottomTier: t.bottomTier,
        totalInvested: t.totalInvested,
        sellValue: Math.floor(t.totalInvested * 0.5),
        range: hSpec ? hSpec.range : av.patrolRadius,
        damage: hSpec ? hSpec.dps : 0,
        fireRate: hSpec ? Number((1 / hSpec.fireInterval).toFixed(1)) : av.slots.filter((s) => s.active).length,
        priority: t.priority,
        hiddenDetection: av.slots.some((s) => s.active && s.hidden),
        flyingDetection: av.slots.some((s) => s.active && s.fighter),
        ammo: 0,
        maxAmmo: 0,
        reloading: false,
        reloadProgress: 1,
        spawnTimer: 0,
        spawnInterval: 0,
        railTimer: 0,
        shieldTimer: 0,
        aliveSquad: av.slots.filter((s) => s.phase === 'patrol' || s.phase === 'takeoff').length,
        maxSquad: av.slots.filter((s) => s.active).length,
        aliveRail: 0,
        maxRail: 0,
        aliveSpecial: 0,
        kills: t.kills,
        damageDealt: t.damageDealt,
        branchLabel: hSpec
          ? `LV ${t.topTier}/5 · ${hSpec.heliCount}× ${hSpec.unitLabel}`
          : `L${t.topTier} · ${av.slots.filter((s) => s.active).map((s) => s.short).join(' / ')}`,
        topLocked: topLocked || av.awaitingNationSlot !== null,
        bottomLocked: true,
        nextTop: effNextTop,
        nextBottom: null,
        aviation: av,
        ...apexFields,
      };
    }

    if (t.type === 'supply_line') {
      const sl = getSupplyLineStats(t.topTier);
      return {
        id: t.id,
        type: t.type,
        name: cfg.name,
        topTier: t.topTier,
        bottomTier: t.bottomTier,
        totalInvested: t.totalInvested,
        sellValue: Math.floor(t.totalInvested * 0.5),
        range: sl.range,
        damage: 0,
        fireRate: 0,
        priority: t.priority,
        hiddenDetection: false,
        flyingDetection: false,
        ammo: 0,
        maxAmmo: 0,
        reloading: false,
        reloadProgress: 1,
        spawnTimer: 0,
        spawnInterval: 0,
        railTimer: 0,
        shieldTimer: 0,
        aliveSquad: 0,
        maxSquad: 0,
        aliveRail: 0,
        maxRail: 0,
        aliveSpecial: 0,
        supplyLineCash: sl.cashPerWave,
        supplyLineBuffPct: sl.reloadBuffPct,
        kills: t.kills,
        damageDealt: t.damageDealt,
        branchLabel: sl.branchLabel,
        topLocked,
        bottomLocked,
        nextTop,
        nextBottom,
        ...apexFields,
      };
    }

    const hs = getHideoutStats(t.topTier);
    const rateMult = getMasterySpawnRateMult(this.profile, 'hideout');
    return {
      id: t.id,
      type: t.type,
      name: cfg.name,
      topTier: t.topTier,
      bottomTier: t.bottomTier,
      totalInvested: t.totalInvested,
      sellValue: Math.floor(t.totalInvested * 0.5),
      range: hs.range,
      damage: hs.damage,
      fireRate: hs.fireRate,
      priority: t.priority,
      hiddenDetection: hs.hiddenDetection,
      flyingDetection: hs.flyingDetection,
      ammo: t.ammo,
      maxAmmo: hs.maxAmmo,
      reloading: t.reloading,
      reloadProgress: t.reloading ? 1 - Math.max(0, t.reloadTimer / Math.max(0.1, hs.reloadTime)) : 1,
      spawnTimer: Math.max(0, (t.hideoutTimers?.thug ?? hs.slots[0].interval) / rateMult),
      spawnInterval: hs.slots[0].interval / rateMult,
      railTimer: 0,
      shieldTimer: 0,
      aliveSquad: 0,
      maxSquad: t.topTier >= 1 ? 9 : 5,
      aliveRail: 0,
      maxRail: 0,
      aliveSpecial: 0,
      kills: t.kills,
      damageDealt: t.damageDealt,
      branchLabel: hs.branchLabel,
      topLocked,
      bottomLocked,
      nextTop,
      nextBottom,
      spawnerSlots: this.buildSpawnerSlots(t),
      ...apexFields,
    };
  }

  private emitSnapshot(force: boolean) {
    const now = performance.now();
    if (!force && now - this.lastSnapshotMs < 110) return;
    this.lastSnapshotMs = now;
    this.syncMusicTrack();

    const waves = this.getActiveWaves();
    const rem = this.airstrikeRechargeWaves - (this.wave % this.airstrikeRechargeWaves);
    const sel = this.selectedTowerId !== null ? this.towers.find((t) => t.id === this.selectedTowerId) ?? null : null;
    this.onSnapshot({
      phase: this.phase,
      mapId: this.mapId,
      difficulty: this.difficulty,
      isSandbox: this.isSandbox,
      sandboxAllowTier6: this.sandboxAllowTier6,
      unlockedTier6: [...this.profile.unlockedTier6],
      equippedTowers: [...this.profile.equippedTowers],
      unlockedModifiers: [...this.profile.unlockedModifiers],
      activeModifiers: [...this.activeNormalModifiers],
      modifierBonusPct: getModifierBonusPct(this.activeNormalModifiers),
      towerCostMult: this.getTowerCostMult(),
      airstrikeDisabled: !!this.getEffectiveModifiers()?.noAirstrike,
      ac130: {
        active: this.ac130Active,
        sortieRemaining: Math.max(0, this.ac130SortieRemaining),
        sortieDuration: this.ac130SortieDuration,
        cooldownRemaining: Math.max(0, this.ac130Cooldown),
        cooldownDuration: this.ac130CooldownDuration,
        weapon: this.ac130Weapon,
        optic: this.ac130Optic,
        aimX: this.gunnerView === 'ac130' ? 0.5 : this.ac130AimScreenX,
        aimY: this.gunnerView === 'ac130' ? 0.5 : this.ac130AimScreenY,
        gunner: this.gunnerView === 'ac130',
        orbitX: this.ac130Center.x,
        orbitZ: this.ac130Center.z,
        headingDeg: Math.round(((((this.ac130OrbitAngle * 180) / Math.PI) % 360) + 360) % 360),
        weapons: (['gatling_25', 'bofors_40', 'howitzer_105'] as Ac130WeaponId[]).map((id) => {
          const ws = this.ac130WeaponsState[id];
          return {
            id,
            label: ws.label,
            ammo: ws.ammo,
            maxAmmo: ws.maxAmmo,
            reloading: ws.reloading,
            reloadProgress: ws.reloading ? 1 - Math.max(0, ws.reloadTimer / ws.reloadTime) : 1,
          };
        }),
      },
      vtol: {
        active: this.vtolActive,
        remaining: Math.max(0, this.vtolRemaining),
        duration: this.vtolDuration,
        x: this.vtolPos.x,
        z: this.vtolPos.z,
        gunCd: this.vtolGunCd,
        rocketCd: this.vtolRocketCd,
        phase: this.vtolPhase(),
        gunner: this.gunnerView === 'vtol',
      },
      keybinds: {
        towers: { ...this.profile.keybinds.towers },
        airstrike: this.profile.keybinds.airstrike,
      },
      isProjectMire: this.isProjectMire,
      isHarborLeviathan: this.isHarborLeviathan,
      voidCave: this.builtMap.missingCave
        ? {
            present: this.isVoidCaveRevealed(),
            discovered: this.voidCaveDiscovered || this.voidCaveChallengeHint,
            activated: this.voidCaveActivated,
            near: this.voidCaveNear,
            signalActive: this.isVoidCaveSignalActive(),
            revealed: this.isVoidCaveRevealed(),
            breachCleared: this.voidCaveBreachCleared,
            worldX: this.builtMap.missingCave.position.x,
            worldZ: this.builtMap.missingCave.position.z,
          }
        : undefined,
      voidMinerCutsceneActive: this.voidMinerCutsceneActive,
      mechPilot:
        this.mechPilotTowerId !== null && this.mechPilotState !== 'idle'
          ? (() => {
              const tw = this.towers.find((x) => x.id === this.mechPilotTowerId);
              if (!tw) return null;
              const st = getVanguardMechStats(tw.topTier, !!tw.tier6);
              return {
                active: this.mechPilotState === 'active',
                towerId: tw.id,
                ammo: tw.ammo,
                maxAmmo: st.maxAmmo,
                reloading: tw.reloading,
                reloadProgress: tw.reloading ? 1 - Math.max(0, tw.reloadTimer / Math.max(0.01, st.reloadTime)) : 1,
                rocketCooldown: tw.mechRocketCooldown ?? 0,
                rocketMaxCooldown: st.rocketCooldown,
                hasRockets: st.hasRockets,
                docking: this.mechPilotState === 'docking',
                undocking: this.mechPilotState === 'undocking',
                variant: ((tw.activeModId ?? 'default') === 'titan' ? 'titan' : (tw.activeModId ?? 'default') === 'rail_mech' ? 'rail_mech' : 'default'),
                shieldBashCooldown: tw.mechShieldBashCooldown ?? 0,
                podLCooldown: tw.mechPodLCooldown ?? 0,
                podRCooldown: tw.mechPodRCooldown ?? 0,
                lockingOn: (tw.mechLockOnTimer ?? 0) > 0,
              };
            })()
          : null,
      saviorCutscene: this.saviorCutsceneActive
        ? (() => {
            const t = this.saviorCutsceneElapsed;
            const beat: 'power_loss' | 'rift_open' | 'revive' | 'hero' =
              t < 2.8 ? 'power_loss' : t < 5.8 ? 'rift_open' : t < 9.2 ? 'revive' : 'hero';
            const captionTitle =
              beat === 'power_loss'
                ? 'WARNING · DRONE OFFLINE'
                : beat === 'rift_open'
                ? 'ANOMALY BREACH DETECTED'
                : beat === 'revive'
                ? 'VOID MINER · CORE RESTORATION'
                : 'VOID MINER UNLOCKED';
            const captionBody =
              beat === 'power_loss'
                ? 'Void surge feedback ruptured rotor relays. Commander Drone going dark...'
                : beat === 'rift_open'
                ? 'A lone Voidminer tears out of the cave rift before the drone hits the ground.'
                : beat === 'revive'
                ? '"Stay online, Commander. I am channeling raw Void Essence back into your core."'
                : 'Signal restored at 100%. The Savior of the Drone now joins your roster (+1,000 CR).';
            return {
              active: true,
              elapsed: t,
              duration: this.saviorCutsceneDuration,
              beat,
              captionTitle,
              captionBody,
              droneOnline: t >= 7.6,
              unlockedReward: t >= 9.2,
            };
          })()
        : undefined,
      isSubmerged: this.isSubmerged,
      isStormSurge: this.isStormSurge,
      floodWarning: this.floodWarningActive
        ? {
            active: true,
            remaining: Number(this.floodWarningTimer.toFixed(1)),
            duration: this.floodWarningDuration,
          }
        : undefined,
      detour: this.isDetour
        ? (() => {
            const t = this.detourCutsceneElapsed;
            const beat: 'crash' | 'breach' | 'swarm' | 'orders' =
              t < 2.8 ? 'crash' : t < 5.6 ? 'breach' : t < 8.4 ? 'swarm' : 'orders';
            const cutsceneTitle =
              beat === 'crash'
                ? 'DETOUR · STRANDED WORLD'
                : beat === 'breach'
                ? 'HULL BREACH · CRITICAL'
                : beat === 'swarm'
                ? 'THREE CONVERGING PATHS'
                : 'SCAVENGE, FIGHT & ESCAPE';
            const cutsceneBody =
              beat === 'crash'
                ? 'Emergency thrusters failed over an uncharted alien world. Dropship downed!'
                : beat === 'breach'
                ? 'Switch [1] COMBAT RIFLE to shoot hostiles & grab Alien Scrap, [2] FIELD RADIO for towers.'
                : beat === 'swarm'
                ? 'Hostiles converge along 3 flat alien paths. Zero cliffs, zero water.'
                : 'Repair hull to 100%, cripple the Winged Astral Sovereign wings on Wave 13, and board before the Mega-Beam!';
            const shipPos = this.builtMap.detourShip?.position ?? new THREE.Vector3(26, 0, 0);
            const inRamp = Math.hypot(
              this.detourCommanderPos.x - (shipPos.x - 5.5),
              this.detourCommanderPos.z - shipPos.z
            ) <= 6.2;
            return {
              active: true,
              oxygen: Math.round(this.detourOxygen),
              heat: Math.round(this.detourHeat),
              repairStage: this.detourRepairStage,
              maxRepairStages: this.detourMaxRepairStages,
              repairPct: Math.round((this.detourRepairStage / this.detourMaxRepairStages) * 100),
              repairCost: this.getDetourRepairCost(),
              refillO2Cost: this.detourMaintCost,
              ventHeatCost: this.detourMaintCost,
              heatwaveActive: this.detourHeatwaveActive,
              awaitingLaunch: this.detourAwaitingLaunch,
              cutsceneActive: this.detourCutsceneActive,
              cutsceneElapsed: t,
              cutsceneDuration: this.detourCutsceneDuration,
              cutsceneBeat: beat,
              cutsceneTitle,
              cutsceneBody,
              meltdownUnlocked: this.detourMeltdownUnlocked,
              weaponMode: this.detourWeaponMode,
              ammo: this.detourAmmo,
              maxAmmo: this.detourMaxAmmo,
              reloading: this.detourReloading,
              scrapCollected: this.detourScrapCollected,
              cannonReady: this.detourRepairStage >= this.detourMaxRepairStages && this.wave >= 13 && !this.detourMegaBeamActive,
              cannonCooldown: Number(this.detourCannonCooldown.toFixed(1)),
              cannonTarget: this.detourCannonTarget,
              cannonHits: this.detourCannonHits,
              leftWingPct: Math.round(this.detourLeftWingHp),
              rightWingPct: Math.round(this.detourRightWingHp),
              wingsCrippled: this.detourLeftWingHp <= 0 && this.detourRightWingHp <= 0,
              megaBeamActive: this.detourMegaBeamActive,
              megaBeamTimer: Number(this.detourMegaBeamTimer.toFixed(1)),
              megaBeamDuration: this.detourMegaBeamDuration,
              commanderInRamp: inRamp,
              ending: this.detourEnding,
            };
          })()
        : undefined,
      floodWave: 18,
      baseDefenseLevel: this.baseDefenseLevel,
      baseDefenseMaxLevel: 3,
      baseDefenseCost: [1200, 2400, 4200][this.baseDefenseLevel] ?? 0,
      lastMaterialDrop: this.lastMaterialDrop,
      mireUsedSniper: this.mireUsedSniper,
      mireOnlySniper: this.mireOnlySniper,
      mireBadgeAwarded: this.mireBadgeAwarded,
      activeChallenge: this.activeChallenge
        ? {
            id: this.activeChallenge.id,
            name: this.activeChallenge.name,
            unlocksTower: this.activeChallenge.unlocksTower,
            allowedTowers: [...this.activeChallenge.allowedTowers],
            modifierName: this.activeChallenge.modifierName,
            modifierSummary: this.activeChallenge.modifierSummary,
            rewardCredits: this.activeChallenge.rewardCredits,
          }
        : null,
      activeNightmareChapter: this.activeNightmareChapter
        ? {
            chapter: this.activeNightmareChapter.chapter,
            roman: this.activeNightmareChapter.roman,
            title: this.activeNightmareChapter.title,
            modifierName: this.activeNightmareChapter.modifierName,
            modifierSummary: this.activeNightmareChapter.modifierSummary,
            rewardCredits: this.activeNightmareChapter.rewardCredits,
            unlocksHarvester: this.activeNightmareChapter.unlocksHarvester,
            harvesterUnlockedNow: this.nightmareHarvesterUnlockedNow,
          }
        : null,
      unlockedTowers: this.isDetour
        ? [...this.detourAllowedTowers]
        : this.activeChallenge
        ? [...this.activeChallenge.allowedTowers]
        : this.isSandbox
        ? ['ranger', 'gunboat', 'hideout', 'recon_sniper', 'engineer', 'mortar', 'aa_gunner', 'vanguard_assault_squad', 'gunslinger', 'assassin', 'supply_truck', 'jtac', 'drone_operator', 'cobalt_9', 'starbreaker', 'headhunter', 'leviathan', 'scrapyard', 'strike_team', 'void_miner', 'arbalist', 'meltdown', 'harvester', 'sonic_soldier', 'first_responders', 'marksman', 'droid_station', 'supply_line', 'helicopter_base', 'gunship_runway', 'jet_air_base']
        : [...this.profile.unlockedTowers],
      wave: this.wave,
      maxWaves: waves.length,
      waveActive: this.waveActive,
      waveCountdown: Math.max(0, this.waveCountdown),
      autoWave: this.autoWave,
      autoSkip: this.autoSkip,
      skipCooldown: Math.max(0, this.skipCooldown),
      canSkipWave: this.wave < waves.length && (!this.waveActive || this.skipCooldown <= 0),
      nextSkipBonus: this.computeSkipBonus(this.wave),
      lastSkipBonus: this.lastSkipBonus,
      enemiesRemaining: this.enemies.length + this.spawnQueue.length,
      cash: this.cash,
      baseHp: this.baseHp,
      maxBaseHp: this.maxBaseHp,
      baseOverheal: this.baseOverheal,
      speed: this.speed,
      paused: this.paused,
      muted: this.audio.muted,
      musicMuted: this.audio.musicMuted,
      musicTrack: this.audio.getActiveTrack(),
      musicVolume: this.audio.musicVolume,
      sfxVolume: this.audio.sfxVolume,
      radioCommsEnabled: this.profile.radioCommsEnabled !== false,
      commsEvent: this.latestCommsEvent,
      musicPreviewTrack: this.audio.getPreviewTrack(),
      musicLayer: this.getMusicLayer(),
      effectsQuality: this.effectsQuality,
      counts: {
        ranger: this.towers.filter((t) => t.type === 'ranger').length,
        gunboat: this.towers.filter((t) => t.type === 'gunboat').length,
        hideout: this.towers.filter((t) => t.type === 'hideout').length,
        recon_sniper: this.towers.filter((t) => t.type === 'recon_sniper').length,
        engineer: this.towers.filter((t) => t.type === 'engineer').length,
        mortar: this.towers.filter((t) => t.type === 'mortar').length,
        aa_gunner: this.towers.filter((t) => t.type === 'aa_gunner').length,
        vanguard_assault_squad: this.towers.filter((t) => t.type === 'vanguard_assault_squad').length,
        gunslinger: this.towers.filter((t) => t.type === 'gunslinger').length,
        assassin: this.towers.filter((t) => t.type === 'assassin').length,
        supply_truck: this.towers.filter((t) => t.type === 'supply_truck').length,
        jtac: this.towers.filter((t) => t.type === 'jtac').length,
        drone_operator: this.towers.filter((t) => t.type === 'drone_operator').length,
        cobalt_9: this.towers.filter((t) => t.type === 'cobalt_9').length,
        starbreaker: this.towers.filter((t) => t.type === 'starbreaker').length,
        headhunter: this.towers.filter((t) => t.type === 'headhunter').length,
        leviathan: this.towers.filter((t) => t.type === 'leviathan').length,
        scrapyard: this.towers.filter((t) => t.type === 'scrapyard').length,
        strike_team: this.towers.filter((t) => t.type === 'strike_team').length,
        void_miner: this.towers.filter((t) => t.type === 'void_miner').length,
        arbalist: this.towers.filter((t) => t.type === 'arbalist').length,
        meltdown: this.towers.filter((t) => t.type === 'meltdown').length,
        harvester: this.towers.filter((t) => t.type === 'harvester').length,
        sonic_soldier: this.towers.filter((t) => t.type === 'sonic_soldier').length,
        first_responders: this.towers.filter((t) => t.type === 'first_responders').length,
        marksman: this.towers.filter((t) => t.type === 'marksman').length,
        scout: this.towers.filter((t) => t.type === 'scout').length,
        shotgunner: this.towers.filter((t) => t.type === 'shotgunner').length,
        vanguard_mech: this.towers.filter((t) => t.type === 'vanguard_mech').length,
        droid_station: this.towers.filter((t) => t.type === 'droid_station').length,
        supply_line: this.towers.filter((t) => t.type === 'supply_line').length,
        helicopter_base: this.towers.filter((t) => t.type === 'helicopter_base').length,
        gunship_runway: this.towers.filter((t) => t.type === 'gunship_runway').length,
        jet_air_base: this.towers.filter((t) => t.type === 'jet_air_base').length,
      },
      selectedBuild: this.selectedBuild,
      selectedTower: sel ? (() => {
        const snap = this.buildTowerSnapshot(sel);
        const info = this.getTowerStanceInfo(sel);
        return {
          ...snap,
          range: snap.range * info.rangeMult,
          fireRate: snap.fireRate * info.fireRateMult,
          damageType: info.damageType,
          stance: info.stance,
          canStance: info.canStance,
          canProne: info.canProne,
          stanceReady: info.stanceReady,
          accuracy: info.accuracy,
          onCliff: info.onCliff,
        };
      })() : null,
      totalKills: this.totalKills,
      elapsedTime: this.elapsedTime,
      waveNote: this.waveActive ? this.waveBanner : '',
      matchCreditsEarned: this.matchCreditsEarned,
      matchXpEarned: this.matchXpEarned,
      bossScanner: (() => {
        const boss = this.enemies.find((e) => e.hp > 0 && ENEMY_STATS[e.type].isBoss);
        if (!boss) return null;
        const bst = ENEMY_STATS[boss.type];
        return {
          active: true,
          name: bst.name,
          hp: Math.max(0, Math.round(boss.hp)),
          maxHp: boss.maxHp,
          armor: bst.armor + resolveBossVariant(this.difficulty).armorAdd,
          isSiegeTitan: boss.type === 'pmc_warlord' || boss.type === 'elite_warlord' || boss.type === 'globex_overlord',
          variantLabel: boss.bossVariantLabel,
          variantColorHex: boss.bossVariantColorHex,
          abilityNote: boss.bossAbilityNote,
        };
      })(),
      airstrike: {
        charges: this.airstrikeCharges,
        targeting: this.airstrikeTargeting,
        nextChargeInWaves: rem,
        unusedBonusPerWave: this.airstrikeUnusedBonus,
        totalBonusEarned: this.airstrikeBonusEarned,
      },
      afterAction:
        this.phase === 'victory' || this.phase === 'defeat' ? this.buildAfterActionReport() : undefined,
      drone: {
        x: Math.round(this.dronePos.x * 10) / 10,
        y: Math.round(this.camDist * Math.sin(this.camPitch)),
        z: Math.round(this.dronePos.z * 10) / 10,
        yawDeg: Math.round((((this.camYaw * 180) / Math.PI) % 360 + 360) % 360),
      },
      cameraViewMode: this.cameraViewMode,
      patrolTargetingTowerId: this.patrolTargetingTowerId,
      runwayWarning: this.runwayWarning,
      convoyEscort: this.convoyEscortActive
        ? {
            active: true,
            checkpointIndex: this.convoyCheckpointIdx,
            totalCheckpoints: this.convoyTotalCheckpoints,
            state: this.convoyState,
            repairTimer: this.convoyRepairTimer,
            repairDuration: this.convoyRepairDuration,
            progress:
              this.convoyState === 'repairing'
                ? Math.max(0, Math.min(1, 1 - this.convoyRepairTimer / Math.max(1, this.convoyRepairDuration)))
                : this.convoyState === 'cleared'
                ? 1
                : 0,
            convoyX: Math.round(this.convoyX * 10) / 10,
            convoyZ: 0,
          }
        : undefined,
    });
  }

  private buildAfterActionReport(): AfterActionReport {
    const towerTypes = Object.keys(TOWER_CONFIGS) as TowerType[];
    const rawRows: AfterActionTowerRow[] = [];
    let totalDamage = this.matchAirstrikeDamage;
    let totalInvested = 0;

    for (const type of towerTypes) {
      const damage = Math.round(this.matchDamageByType[type] ?? 0);
      const kills = this.matchKillsByType[type] ?? 0;
      const invested = Math.round(this.matchInvestedByType[type] ?? 0);
      const destroyed = this.matchDestroyedByType[type] ?? 0;
      if (damage === 0 && kills === 0 && invested === 0 && destroyed === 0) continue;
      totalDamage += damage;
      totalInvested += invested;
      rawRows.push({
        type,
        name: TOWER_CONFIGS[type].name,
        damage,
        kills,
        invested,
        efficiency: invested > 0 ? Math.round((damage / invested) * 100) : 0,
        sharePct: 0,
        destroyed,
      });
    }

    const rows = rawRows
      .map((r) => ({
        ...r,
        sharePct: totalDamage > 0 ? Math.round((r.damage / totalDamage) * 1000) / 10 : 0,
      }))
      .sort((a, b) => b.damage - a.damage);

    const mvpTowerType = rows.length > 0 && rows[0].damage > 0 ? rows[0].type : null;
    const mvpDamage = mvpTowerType ? rows[0].damage : 0;

    return {
      totalDamage: Math.round(totalDamage),
      totalInvested,
      overallEfficiency: totalInvested > 0 ? Math.round((totalDamage / totalInvested) * 100) : 0,
      airstrikeDamage: Math.round(this.matchAirstrikeDamage),
      towersDestroyed: this.matchTowersDestroyed,
      traitorsTurned: this.matchTraitorsTurned,
      traitorsEliminated: this.matchTraitorsEliminated,
      mvpTowerType,
      mvpDamage,
      rows,
    };
  }

  public dispose() {
    this.disposed = true;
    this.exitBackgroundLoop();
    if (this.bgWorker) {
      this.bgWorker.terminate();
      this.bgWorker = null;
    }
    if (this.bgWorkerUrl) {
      URL.revokeObjectURL(this.bgWorkerUrl);
      this.bgWorkerUrl = null;
    }
    cancelAnimationFrame(this.frameId);
    clearTimeout(this.frameId);
    document.removeEventListener('visibilitychange', this.handleVisibilityChange);
    window.removeEventListener('resize', this.handleResize);
    window.removeEventListener('keydown', this.handleKeyDown);
    window.removeEventListener('keyup', this.handleKeyUp);
    window.removeEventListener('pointerup', this.handlePointerUp);
    const dom = this.renderer.domElement;
    dom.removeEventListener('pointermove', this.handlePointerMove);
    dom.removeEventListener('pointerdown', this.handlePointerDown);
    dom.removeEventListener('wheel', this.handleWheel);
    dom.removeEventListener('touchstart', this.handleTouchStart);
    dom.removeEventListener('touchmove', this.handleTouchMove);
    dom.removeEventListener('touchend', this.handleTouchEnd);
    dom.removeEventListener('touchcancel', this.handleTouchEnd);
    dom.removeEventListener('contextmenu', this.handleContextMenu);
    dom.removeEventListener('webglcontextlost', this.handleContextLost);

    this.clearEntities();
    disposeObject3D(this.commanderDrone.rootPivot);
    disposeObject3D(this.commanderDrone.scanRing);
    disposeObject3D(this.unitHoverRangeGroup);
    disposeObject3D(this.airstrikePreviewGroup);
    this.builtMap.dispose();
    this.audio.stopBaseAmbience();
    this.clearCampaignVisuals();
    if (this.commandLobby) {
      this.scene.remove(this.commandLobby.group);
      this.commandLobby.dispose();
      this.commandLobby = null;
    }
    if (this.throneRoom) {
      this.scene.remove(this.throneRoom.group);
      this.throneRoom.dispose();
      this.throneRoom = null;
    }
    if (this.forgeFactory) {
      this.scene.remove(this.forgeFactory.group);
      this.forgeFactory.dispose();
      this.forgeFactory = null;
    }
    if (this.floodMesh) {
      this.scene.remove(this.floodMesh);
      this.floodMesh.geometry.dispose();
      (this.floodMesh.material as THREE.Material).dispose();
      this.floodMesh = null;
    }
    this.roleUpgradeAnims.clear(this.scene);
    this.deathFx.clear();
    this.upgradeFx.dispose();
    this.particlePool.dispose();
    this.textures.dispose();
    this.bulletGeo.dispose();
    this.rocketGeo.dispose();
    this.mortarShellGeo.dispose();
    this.particleGeo.dispose();
    this.shadowGeo.dispose();
    this.scene.remove(this.ghostContactShadow);
    (this.ghostContactShadow.material as THREE.Material).dispose();
    if (this.shadowInstancedMesh) {
      this.scene.remove(this.shadowInstancedMesh);
      (this.shadowInstancedMesh.material as THREE.Material).dispose();
      this.shadowInstancedMesh = null;
    }
    this.debugOverlay?.dispose();
    this.debugOverlay = null;
    this.bulletMatFriendly.dispose();
    this.bulletMatEnemy.dispose();
    this.rocketMat.dispose();
    this.audio.dispose();
    this.renderer.dispose();
    if (this.renderer.domElement.parentNode === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
    if (this.overlayCanvas.parentNode === this.container) {
      this.container.removeChild(this.overlayCanvas);
    }
  }
}

function lerpAngle(a: number, b: number, t: number): number {
  let diff = ((b - a + Math.PI) % (Math.PI * 2)) - Math.PI;
  if (diff < -Math.PI) diff += Math.PI * 2;
  return a + diff * t;
}

function tAlpha(aimState: 'idle' | 'aiming' | 'ready', dt: number): number {
  return 1 - Math.exp(-(aimState === 'aiming' ? 8.5 : 20) * dt);
}
